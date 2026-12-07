/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) — the post-deploy half of the R-4 lookup index.
 *
 * The migration 2026-12-06-b-netev-refusal-instrument.sql creates `signal_eval_archive_signal_id` ON ONLY the
 * partitioned parent. That is instant, and it leaves the parent index INVALID while any existing partition lacks its
 * own. This script gives every existing partition its index without ever blocking the archive writer:
 *
 *   for each partition (pg_inherits of signal_eval_archive, oldest first)
 *     already has an index attached to the parent index  -> skip
 *     has <partition>_signal_id_idx, VALID               -> attach it
 *     has <partition>_signal_id_idx, INVALID             -> DROP INDEX CONCURRENTLY, then build it again
 *     has none                                           -> CREATE INDEX CONCURRENTLY, then attach it
 *   then report whether the parent index is now valid (it is once every partition has an attached index).
 *
 * CREATE INDEX CONCURRENTLY takes SHARE UPDATE EXCLUSIVE on the one partition: inserts and reads continue. ALTER
 * INDEX ... ATTACH PARTITION is a catalogue change. A partition created after the migration (b74 daily creator,
 * passive-archive bootstrap: CREATE TABLE ... PARTITION OF) gets its index automatically and is skipped here.
 * The name <partition>_signal_id_idx is the one the rollback file sweeps for an index built but never attached.
 *
 * IDEMPOTENT: re-run after any interruption; it finishes what is missing and touches nothing already attached.
 *
 * ⛔ RUN IT ONLY THROUGH `npm run netev:refusal-index-attach`. The launcher holds the B75 retention sweep's kernel
 * lock for the whole run, so the sweep (which DROPs the oldest partition with no lock timeout, holding the parent's
 * lock while it waits) can never start while a partition is being indexed. If this run crosses 02:15 UTC the sweep
 * skips that night and runs the next; if the sweep is already running, the launcher refuses.
 *
 * CONNECTION: the shared application pool from server/db (no second login). This process owns its own pool, so the
 * session settings below affect only it, and the connection is destroyed (release(true)), never returned to the pool.
 * The pool's statement-before-client timeout order (B-DB-POOL-GUARD P3) is kept: the server cancels a statement at
 * STATEMENT_CEILING_MS, before the client gives up at QUERY_CEILING_MS. pg 8.13.1 reads a per-query `query_timeout`
 * from the query config (client.js:521); a value of 0 would fall back to the pool's 30 s, hence the explicit ceiling.
 */
// dotenv FIRST (before ../db) - the #438 lesson: db.ts throws at module load on a missing DATABASE_URL, and the
// deploy login shell (su - deploy) does not export it. Step-7 found both row-152 scripts dying at load without this.
import 'dotenv/config';
import type pg from 'pg';
import { pathToFileURL } from 'node:url';
import { pool } from '../db';

const PARENT_TABLE = 'signal_eval_archive';
const PARENT_INDEX = 'signal_eval_archive_signal_id';
const LEAF_INDEX_SUFFIX = '_signal_id_idx';
const APPLICATION_NAME = 'b-netev-refusal-index-attach';
const STATEMENT_CEILING_MS = 110 * 60 * 1000;
const QUERY_CEILING_MS = 120 * 60 * 1000;
const BUILD_LOCK_TIMEOUT = '10min';
const ATTACH_LOCK_TIMEOUT = '5s';
const MAX_IDENTIFIER_BYTES = 63;

interface LeafState {
  leaf: string;
  attachedIndex: string | null;
  namedIndex: string | null;
  namedIndexValid: boolean | null;
}

export type LeafAction = 'skip_attached' | 'attach' | 'rebuild_then_attach' | 'build_then_attach';

/** The decision for one partition, from its catalogue state alone. Pure, so the matrix is tested without a database. */
export function decideLeafAction(state: LeafState): LeafAction {
  if (state.attachedIndex !== null) return 'skip_attached';
  if (state.namedIndex === null) return 'build_then_attach';
  return state.namedIndexValid ? 'attach' : 'rebuild_then_attach';
}

export function leafIndexName(leaf: string): string {
  const name = `${leaf}${LEAF_INDEX_SUFFIX}`;
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) {
    throw new Error(`[NETEV_INDEX_ATTACH] refused: index name ${JSON.stringify(name)} is not a plain identifier`);
  }
  if (Buffer.byteLength(name) > MAX_IDENTIFIER_BYTES) {
    throw new Error(`[NETEV_INDEX_ATTACH] refused: index name ${name} exceeds ${MAX_IDENTIFIER_BYTES} bytes and would be truncated`);
  }
  return name;
}

async function run(client: pg.PoolClient, text: string, values: unknown[] = []) {
  return client.query({ text, values, query_timeout: QUERY_CEILING_MS } as pg.QueryConfig);
}

async function readLeafStates(client: pg.PoolClient): Promise<LeafState[]> {
  const r = await run(
    client,
    `SELECT c.relname AS leaf,
            (SELECT ci.relname
               FROM pg_index i
               JOIN pg_class ci     ON ci.oid = i.indexrelid
               JOIN pg_inherits ii  ON ii.inhrelid = i.indexrelid
              WHERE i.indrelid = c.oid
                AND ii.inhparent = to_regclass('public.' || $2)) AS attached_index,
            (SELECT ci.relname
               FROM pg_class ci
               JOIN pg_index i ON i.indexrelid = ci.oid
              WHERE i.indrelid = c.oid AND ci.relname = c.relname || $3) AS named_index,
            (SELECT i.indisvalid
               FROM pg_class ci
               JOIN pg_index i ON i.indexrelid = ci.oid
              WHERE i.indrelid = c.oid AND ci.relname = c.relname || $3) AS named_index_valid
       FROM pg_inherits inh
       JOIN pg_class c ON c.oid = inh.inhrelid
      WHERE inh.inhparent = to_regclass('public.' || $1)
        AND c.relkind = 'r'
      ORDER BY c.relname`,
    [PARENT_TABLE, PARENT_INDEX, LEAF_INDEX_SUFFIX],
  );
  return r.rows.map((row) => ({
    leaf: row.leaf as string,
    attachedIndex: (row.attached_index as string | null) ?? null,
    namedIndex: (row.named_index as string | null) ?? null,
    namedIndexValid: (row.named_index_valid as boolean | null) ?? null,
  }));
}

async function parentIndexValid(client: pg.PoolClient): Promise<boolean | null> {
  const r = await run(
    client,
    `SELECT i.indisvalid FROM pg_index i WHERE i.indexrelid = to_regclass('public.' || $1)`,
    [PARENT_INDEX],
  );
  return r.rows.length === 0 ? null : (r.rows[0].indisvalid as boolean);
}

async function buildLeafIndex(client: pg.PoolClient, leaf: string, idx: string): Promise<void> {
  await run(client, `SET lock_timeout = '${BUILD_LOCK_TIMEOUT}'`);
  await run(
    client,
    `CREATE INDEX CONCURRENTLY ${idx} ON public.${leaf} ((gate_decision ->> 'signalId')) WHERE gate_decision ? 'signalId'`,
  );
  const r = await run(
    client,
    `SELECT i.indisvalid FROM pg_index i WHERE i.indexrelid = to_regclass('public.' || $1)`,
    [idx],
  );
  if (r.rows.length !== 1 || r.rows[0].indisvalid !== true) {
    throw new Error(`[NETEV_INDEX_ATTACH] refused: ${idx} on ${leaf} was built but is not valid; re-run to rebuild it`);
  }
}

async function attachLeafIndex(client: pg.PoolClient, idx: string): Promise<void> {
  await run(client, `SET lock_timeout = '${ATTACH_LOCK_TIMEOUT}'`);
  await run(client, `ALTER INDEX public.${PARENT_INDEX} ATTACH PARTITION public.${idx}`);
}

export async function attachAll(client: pg.PoolClient, log: (line: string) => void): Promise<boolean> {
  await run(client, `SET application_name = '${APPLICATION_NAME}'`);
  await run(client, `SET statement_timeout = ${STATEMENT_CEILING_MS}`);

  const initial = await parentIndexValid(client);
  if (initial === null) {
    throw new Error(`[NETEV_INDEX_ATTACH] refused: parent index ${PARENT_INDEX} does not exist; run the migration first`);
  }

  const states = await readLeafStates(client);
  log(`[NETEV_INDEX_ATTACH] parent ${PARENT_INDEX} valid=${initial}; ${states.length} partition(s) of ${PARENT_TABLE}`);

  for (const state of states) {
    const action = decideLeafAction(state);
    const idx = leafIndexName(state.leaf);
    const started = Date.now();
    if (action === 'skip_attached') {
      log(`[NETEV_INDEX_ATTACH] ${state.leaf}: already attached (${state.attachedIndex})`);
      continue;
    }
    if (action === 'rebuild_then_attach') {
      await run(client, `SET lock_timeout = '${BUILD_LOCK_TIMEOUT}'`);
      await run(client, `DROP INDEX CONCURRENTLY IF EXISTS public.${idx}`);
    }
    if (action === 'build_then_attach' || action === 'rebuild_then_attach') {
      await buildLeafIndex(client, state.leaf, idx);
    }
    await attachLeafIndex(client, idx);
    log(`[NETEV_INDEX_ATTACH] ${state.leaf}: ${action} ${idx} in ${Date.now() - started} ms`);
  }

  const final = await parentIndexValid(client);
  log(`[NETEV_INDEX_ATTACH] done: parent ${PARENT_INDEX} valid=${final}`);
  return final === true;
}

async function main(): Promise<void> {
  if (process.env.B75_SWEEP_LOCK_HELD !== '1') {
    throw new Error('[NETEV_INDEX_ATTACH] refused: run through `npm run netev:refusal-index-attach`, which holds the B75 sweep lock');
  }
  const client = await pool.connect();
  try {
    const valid = await attachAll(client, (line) => console.log(line));
    if (!valid) {
      console.error('[NETEV_INDEX_ATTACH] the parent index is still not valid; re-run to finish');
      process.exitCode = 1;
    }
  } finally {
    client.release(true);
    await pool.end();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
