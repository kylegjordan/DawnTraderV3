/**
 * B-XSTOCK-BAR-AVAILABILITY Step 9 (RUNNING_ISSUES #707, 2026-12-24 item) - real PostgreSQL proof of how the two
 * kinds of snapshot writer collide on one (symbol, bucket_ts) row, in each write order, against the migrated
 * `guard_xstock_snapshot_revision_link` trigger.
 *
 * Every statement executed here comes from the builders production uses (server/services/xstock-snapshot-upsert.ts).
 * The control arms strip only the legacy statement's final `WHERE cur.aggregate_revision_id IS NULL` line, which
 * is the statement both legacy writers ran before this change: they show the guard refusing it and taking every
 * other row of the statement with it, so the skip is what makes the difference.
 *
 * Each case runs inside a transaction that is rolled back: the revision table is append-only, so nothing is left
 * behind. CI supplies the migrated test database; locally, without one, the suite skips.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { createHash, randomUUID } from 'node:crypto';
import {
  buildCertifiedSnapshotUpsertSql,
  buildLegacySnapshotUpsertSql,
} from '../../services/xstock-snapshot-upsert.js';

const RAW_DB_URL = process.env.DATABASE_URL ?? '';
const isTestDb = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1|postgres)(:\d+)?\/test(\?|$)/.test(RAW_DB_URL);
const IS_CI = !!process.env.CI;
const TAG = 'B-XSTOCK-SNAPSHOT-UPSERT-COLLISION';
const CONTRACT = 'xstock-bar-availability/v1';
const PRIMARY = `${TAG}-primary`;
const SKIP_LINE = '\nWHERE cur.aggregate_revision_id IS NULL';
const HOUR = 3_600_000;

let client: pg.Client | null = null;

beforeAll(async () => {
  if (!isTestDb) return;
  const candidate = new pg.Client({ connectionString: RAW_DB_URL, connectionTimeoutMillis: 5_000 });
  try {
    await candidate.connect();
    client = candidate;
  } catch (error) {
    if (IS_CI) {
      throw new Error(`[${TAG}] PostgreSQL unreachable in CI: ${error instanceof Error ? error.message : error}`);
    }
  }
});

afterAll(async () => {
  await client?.end();
});

interface Bar { open: number; high: number; low: number; close: number; volume: number; count: number }
interface Revision { id: string; aggregateHash: string; sourceSetHash: string; maxVisibleBy: string; maxVisibleSeq: number }
interface SnapshotRow {
  close: string;
  source_bar_count: number;
  aggregate_revision_id: string | null;
  read_observed_at: Date | null;
  read_observed_seq: string | null;
  eligibility_state: string | null;
}

const BAR: Bar = { open: 10, high: 11, low: 9, close: 10.5, volume: 100, count: 3 };
const hex = (seed: string) => createHash('sha256').update(seed).digest('hex');
const testSymbol = () => `T707${randomUUID().slice(0, 8).toUpperCase()}/USD`;

function unguarded(text: string): string {
  expect(text.endsWith(SKIP_LINE)).toBe(true);
  return text.slice(0, -SKIP_LINE.length);
}

async function inRolledBackTransaction(run: (c: pg.Client) => Promise<void>): Promise<void> {
  const c = client!;
  await c.query('BEGIN');
  try {
    await run(c);
  } finally {
    await c.query('ROLLBACK');
  }
}

async function insertRevision(c: pg.Client, interval: 15 | 60, symbol: string, bucket: string, bar: Bar): Promise<Revision> {
  const aggregateHash = hex(randomUUID());
  const sourceSetHash = hex(randomUUID());
  const maxVisibleBy = new Date(Date.parse(bucket) + interval * 60_000 + 5_000).toISOString();
  const maxVisibleSeq = 41;
  const result = await c.query<{ aggregate_revision_id: string }>(
    `INSERT INTO xstock_bar_aggregate_revision (
       bucket_ts, symbol, interval_minutes, open, high, low, close, volume, source_bar_count,
       source_revision_ids, source_revision_set_hash, source_max_visible_by, source_max_visible_seq,
       certificate_primary_identity, aggregate_hash, canonical_payload, contract_version
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::uuid[], $11, $12, $13, $14, $15, $16::jsonb, $17)
     RETURNING aggregate_revision_id`,
    [
      bucket, symbol, interval, bar.open, bar.high, bar.low, bar.close, bar.volume, bar.count,
      Array.from({ length: bar.count }, () => randomUUID()), sourceSetHash, maxVisibleBy, maxVisibleSeq,
      PRIMARY, aggregateHash, JSON.stringify({ test: TAG }), CONTRACT,
    ],
  );
  return { id: result.rows[0].aggregate_revision_id, aggregateHash, sourceSetHash, maxVisibleBy, maxVisibleSeq };
}

function certifiedTuple(symbol: string, bucket: string, bar: Bar, rev: Revision, readObservedAt: string, readSeq: number): string {
  return `('${symbol}', '${bucket}', ${bar.open}, ${bar.high}, ${bar.low}, ${bar.close}, ${bar.volume}, ${bar.count}, `
    + `'${rev.id}'::uuid, '${rev.aggregateHash}', '${rev.sourceSetHash}', '${rev.maxVisibleBy}', ${rev.maxVisibleSeq}, `
    + `'${readObservedAt}', ${readSeq}, '${PRIMARY}', '${CONTRACT}', 'eligible_certified')`;
}

function legacyTuple(symbol: string, bucket: string, bar: Bar, sourceBarCount: number): string {
  return `('${symbol}', '${bucket}', ${bar.open}, ${bar.high}, ${bar.low}, ${bar.close}, ${bar.volume}, ${sourceBarCount})`;
}

async function readRow(c: pg.Client, table: string, symbol: string, bucket: string): Promise<SnapshotRow | undefined> {
  const result = await c.query<SnapshotRow>(
    `SELECT close::text AS close, source_bar_count, aggregate_revision_id, read_observed_at,
            read_observed_seq::text AS read_observed_seq, eligibility_state
       FROM ${table} WHERE symbol = $1 AND bucket_ts = $2`,
    [symbol, bucket],
  );
  return result.rows[0];
}

/** Certify one bucket: an aggregate revision plus the certified snapshot write that cites it. */
async function certify(c: pg.Client, table: string, interval: 15 | 60, symbol: string, bucket: string, bar: Bar, readObservedAt: string, readSeq = 7): Promise<Revision> {
  const rev = await insertRevision(c, interval, symbol, bucket, bar);
  await c.query(buildCertifiedSnapshotUpsertSql(table, certifiedTuple(symbol, bucket, bar, rev, readObservedAt, readSeq)));
  return rev;
}

describe(TAG, () => {
  it('runs only against the isolated test database', () => {
    if (IS_CI) expect(isTestDb).toBe(true);
  });

  for (const [interval, table] of [[15, 'xstock_spot_ohlc_15m_snapshot'], [60, 'xstock_spot_ohlc_60m_snapshot']] as const) {
    const base = Math.floor((Date.now() - 2 * HOUR) / HOUR) * HOUR;
    const bucket = new Date(base).toISOString();
    const previous = new Date(base - interval * 60_000).toISOString();
    const readAt = new Date(base + 2 * interval * 60_000).toISOString();

    it(`${interval}m: certified, then the live write-back with changed prices - the certified row is untouched and the rest of the statement lands`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt);
        const text = buildLegacySnapshotUpsertSql(
          table,
          [legacyTuple(symbol, bucket, { ...BAR, close: 12.25 }, 0), legacyTuple(symbol, previous, BAR, 0)].join(','),
          { writesSourceBarCount: false },
        );
        const result = await c.query(text);
        expect(result.rowCount).toBe(1);
        expect(await readRow(c, table, symbol, bucket)).toMatchObject({
          close: '10.50000000', source_bar_count: 3, aggregate_revision_id: rev.id, eligibility_state: 'eligible_certified',
        });
        expect(await readRow(c, table, symbol, previous)).toMatchObject({
          close: '10.50000000', source_bar_count: 0, aggregate_revision_id: null, eligibility_state: null,
        });
      });
    });

    it(`${interval}m: control - the same live statement without the skip is refused by the guard and loses every row`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt);
        const text = buildLegacySnapshotUpsertSql(
          table,
          [legacyTuple(symbol, bucket, { ...BAR, close: 12.25 }, 0), legacyTuple(symbol, previous, BAR, 0)].join(','),
          { writesSourceBarCount: false },
        );
        await c.query('SAVEPOINT control');
        await expect(c.query(unguarded(text))).rejects.toThrow(/without rotating aggregate revision/);
        await c.query('ROLLBACK TO SAVEPOINT control');
        expect(await readRow(c, table, symbol, previous)).toBeUndefined();
        expect((await readRow(c, table, symbol, bucket))?.aggregate_revision_id).toBe(rev.id);
      });
    });

    it(`${interval}m: certified, then the prewarm with only the bar count changed - skipped, and its control is refused`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt);
        const text = buildLegacySnapshotUpsertSql(table, '($1, $2, $3, $4, $5, $6, $7, $8)', { writesSourceBarCount: true });
        const params = [symbol, bucket, BAR.open, BAR.high, BAR.low, BAR.close, BAR.volume, 4];
        const result = await c.query(text, params);
        expect(result.rowCount).toBe(0);
        expect(await readRow(c, table, symbol, bucket)).toMatchObject({ source_bar_count: 3, aggregate_revision_id: rev.id });
        await c.query('SAVEPOINT control');
        await expect(c.query(unguarded(text), params)).rejects.toThrow(/without rotating aggregate revision/);
        await c.query('ROLLBACK TO SAVEPOINT control');
      });
    });

    it(`${interval}m: an identical legacy rewrite of a certified row whose revision was archived - skipped, and its control is refused`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt);
        await c.query(`SELECT set_config('dawntrader.archive_mode', 'on', true)`);
        await c.query('DELETE FROM xstock_bar_aggregate_revision WHERE aggregate_revision_id = $1', [rev.id]);
        const text = buildLegacySnapshotUpsertSql(table, legacyTuple(symbol, bucket, BAR, 0), { writesSourceBarCount: false });
        expect((await c.query(text)).rowCount).toBe(0);
        await c.query('SAVEPOINT control');
        await expect(c.query(unguarded(text))).rejects.toThrow(/aggregate revision does not exist/);
        await c.query('ROLLBACK TO SAVEPOINT control');
      });
    });

    it(`${interval}m: legacy first, then certified - the certified writer takes the row with its evidence`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        await c.query(buildLegacySnapshotUpsertSql(table, legacyTuple(symbol, bucket, { ...BAR, close: 12.25 }, 0), { writesSourceBarCount: false }));
        expect((await readRow(c, table, symbol, bucket))?.aggregate_revision_id).toBeNull();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt);
        const row = await readRow(c, table, symbol, bucket);
        expect(row).toMatchObject({
          close: '10.50000000', source_bar_count: 3, aggregate_revision_id: rev.id,
          read_observed_seq: '7', eligibility_state: 'eligible_certified',
        });
        expect(row?.read_observed_at?.toISOString()).toBe(readAt);
      });
    });

    it(`${interval}m: certified twice under one revision keeps the first read observation; a new revision replaces it`, async (ctx) => {
      if (!client) ctx.skip();
      await inRolledBackTransaction(async (c) => {
        const symbol = testSymbol();
        const rev = await certify(c, table, interval, symbol, bucket, BAR, readAt, 7);
        const laterRead = new Date(Date.parse(readAt) + 60_000).toISOString();
        await c.query(buildCertifiedSnapshotUpsertSql(table, certifiedTuple(symbol, bucket, BAR, rev, laterRead, 8)));
        let row = await readRow(c, table, symbol, bucket);
        expect(row?.read_observed_seq).toBe('7');
        expect(row?.read_observed_at?.toISOString()).toBe(readAt);

        const revised: Bar = { ...BAR, close: 11, high: 11.5, count: 4 };
        const rev2 = await certify(c, table, interval, symbol, bucket, revised, laterRead, 9);
        row = await readRow(c, table, symbol, bucket);
        expect(row).toMatchObject({ close: '11.00000000', source_bar_count: 4, aggregate_revision_id: rev2.id, read_observed_seq: '9' });
        expect(row?.read_observed_at?.toISOString()).toBe(laterRead);
      });
    });
  }
});
