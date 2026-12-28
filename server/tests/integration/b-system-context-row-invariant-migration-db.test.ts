// B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) Step 3 P-1 / P-8 — the migration and its rollback on REAL PostgreSQL.
//
// CI builds its database from drizzle/migrations/MANIFEST.txt, so by the time this runs the forward file has already been
// applied once to an empty system_context (seeding both rows). Every case below runs inside ONE transaction that is
// ROLLED BACK, so the shared CI database is left exactly as the manifest built it. The file's own BEGIN/COMMIT lines are
// stripped so it runs inside that transaction; its SET LOCAL and LOCK then bind the test transaction.
//
//   D-0  after the manifest run: exactly one paper and one live row, the constraint is UNIQUE (trading_mode), the plain
//        trading_mode index is gone.
//   D-1  (C-1) re-running the file on a database already in the target state SUCCEEDS — db-migrate writes its ledger
//        row after the file's COMMIT, so a commit-then-ledger failure re-runs it.
//   D-2  a duplicate row for a mode ⇒ REFUSES, naming the mode, and changes nothing.
//   D-3  from the pre-batch state (plain index, live row missing) ⇒ seeds live with the engine OFF, adds the key, drops
//        the plain index.
//   D-4  any other non-primary unique rule on the table ⇒ REFUSES.
//   D-5  with the key in place a second row for a mode is a unique violation (23505).
//   D-6  the rollback file drops the key and restores the plain index, leaving the rows.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const url = process.env.DATABASE_URL ?? '';
const isTestDb = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1|postgres)(:\d+)?\/test(\?|$)/.test(url);
async function reachable(): Promise<boolean> {
  if (!isTestDb) return false;
  const c = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await c.connect(); await c.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-SYSTEM-CONTEXT-ROW-INVARIANT integration: the CI database at DATABASE_URL is unreachable or not the local test database');
}

const body = (file: string) => fs.readFileSync(path.resolve(process.cwd(), 'drizzle/migrations', file), 'utf8')
  .replace(/\r\n/g, '\n').replace(/^BEGIN;$/m, '').replace(/^COMMIT;$/m, '');
const FORWARD = body('2026-12-26-b-system-context-row-invariant.sql');
const ROLLBACK = body('2026-12-26-b-system-context-row-invariant-rollback.sql');

describe.skipIf(!DB)('B-SYSTEM-CONTEXT-ROW-INVARIANT migration on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });

  beforeAll(async () => { await client.connect(); });
  afterAll(async () => { await client.query('ROLLBACK').catch(() => {}); await client.end(); });

  const inTx = async (fn: () => Promise<void>) => {
    await client.query('BEGIN');
    try { await fn(); } finally { await client.query('ROLLBACK'); }
  };
  const counts = async () => (await client.query(
    "SELECT count(*) FILTER (WHERE trading_mode = 'paper')::int AS paper, count(*) FILTER (WHERE trading_mode = 'live')::int AS live FROM system_context",
  )).rows[0];
  const uniqueRules = async () => (await client.query(`
    SELECT ic.relname::text AS name FROM pg_index i JOIN pg_class ic ON ic.oid = i.indexrelid
     WHERE i.indrelid = 'public.system_context'::regclass AND i.indisunique AND NOT i.indisprimary ORDER BY 1`)).rows.map((r) => r.name);
  const keyDef = async () => (await client.query(`
    SELECT pg_get_constraintdef(c.oid) AS def FROM pg_constraint c
     WHERE c.conrelid = 'public.system_context'::regclass AND c.conname = 'system_context_trading_mode_key'`)).rows[0]?.def;
  const plainIndex = async () => (await client.query(
    "SELECT count(*)::int AS n FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'system_context_trading_mode_idx'",
  )).rows[0].n;

  it('D-0 the manifest run left one row per mode, the key, and no plain index', async () => {
    expect(await counts()).toEqual({ paper: 1, live: 1 });
    expect(await uniqueRules()).toEqual(['system_context_trading_mode_key']);
    expect(await keyDef()).toBe('UNIQUE (trading_mode)');
    expect(await plainIndex()).toBe(0);
  });

  it('D-1 (C-1) re-running on the target state succeeds and changes nothing', async () => {
    await inTx(async () => {
      await client.query(FORWARD);
      expect(await counts()).toEqual({ paper: 1, live: 1 });
      expect(await uniqueRules()).toEqual(['system_context_trading_mode_key']);
    });
  });

  it('D-2 a duplicate row for a mode ⇒ refuses, naming it', async () => {
    await inTx(async () => {
      await client.query('ALTER TABLE system_context DROP CONSTRAINT system_context_trading_mode_key');
      await client.query("INSERT INTO system_context (trading_mode) VALUES ('paper')");
      await expect(client.query(FORWARD)).rejects.toThrow(/more than one row for a mode \(paper=2\)/);
    });
  });

  it('D-3 from the pre-batch state: seeds the missing mode engine-OFF, adds the key, drops the plain index', async () => {
    await inTx(async () => {
      await client.query('ALTER TABLE system_context DROP CONSTRAINT system_context_trading_mode_key');
      await client.query('CREATE INDEX system_context_trading_mode_idx ON system_context USING btree (trading_mode)');
      await client.query("DELETE FROM system_context WHERE trading_mode = 'live'");
      expect(await counts()).toEqual({ paper: 1, live: 0 });
      await client.query(FORWARD);
      expect(await counts()).toEqual({ paper: 1, live: 1 });
      const live = (await client.query("SELECT is_engine_active, active_asset_classes FROM system_context WHERE trading_mode = 'live'")).rows[0];
      expect(live.is_engine_active).toBe(false);
      expect(live.active_asset_classes).toEqual({});
      expect(await keyDef()).toBe('UNIQUE (trading_mode)');
      expect(await plainIndex()).toBe(0);
    });
  });

  it('D-4 any other non-primary unique rule ⇒ refuses', async () => {
    await inTx(async () => {
      await client.query('CREATE UNIQUE INDEX system_context_d4_probe ON system_context (trading_mode, id)');
      await expect(client.query(FORWARD)).rejects.toThrow(/expected no non-primary unique rule on system_context, or exactly system_context_trading_mode_key/);
    });
  });

  it('D-5 with the key in place, a second row for a mode is a unique violation', async () => {
    await inTx(async () => {
      const err = await client.query("INSERT INTO system_context (trading_mode) VALUES ('live')").catch((e) => e);
      expect(err?.code).toBe('23505');
      expect(err?.constraint).toBe('system_context_trading_mode_key');
    });
  });

  it('D-6 the rollback drops the key, restores the plain index, keeps the rows', async () => {
    await inTx(async () => {
      await client.query(ROLLBACK);
      expect(await uniqueRules()).toEqual([]);
      expect(await plainIndex()).toBe(1);
      expect(await counts()).toEqual({ paper: 1, live: 1 });
    });
  });
});
