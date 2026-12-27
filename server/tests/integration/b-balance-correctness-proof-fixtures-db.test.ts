import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import pg from 'pg';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildLogCheckSql } from '../../../scripts/analysis/balance_proof/money_held_log_check.mjs';

// B-BALANCE-CORRECTNESS-PROOF OBJ-1 (pre-audit P2) — every fixture the scope names, run on real PostgreSQL against the
// proof file (balance_proof_reconstruction.sql) and the generated log query (money_held_log_check.mjs), BEFORE the
// staging PASS is read. The proof reads four tables by unqualified name; this suite shadows each with a TEMP table of
// the same name (pg_temp is searched first), so nothing real is read or written, and everything rolls back.
// POSITIVE CONTROL: the clean world passes every clause, so a fixture's FAIL is the fixture's doing, not a broken query.
// DRIFT GUARD: every column a temp table defines must exist on the real table of that name, so a column the proof reads
// and staging lacks fails here rather than on staging.
// Without a database this suite skips locally; an unreachable CI database is a hard failure.

const url = process.env.DATABASE_URL ?? '';
async function reachable(): Promise<boolean> {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await client.connect(); await client.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-BALANCE-CORRECTNESS-PROOF integration: the CI database at DATABASE_URL is unreachable');
}

const PROOF = readFileSync(resolve(__dirname, '../../../scripts/analysis/balance_proof/balance_proof_reconstruction.sql'), 'utf8');

const TEMP_TABLES: Record<string, string> = {
  portfolio_anchor_events: `id text, mode text, anchor_version int, old_balance numeric(20,2), new_balance numeric(20,2), reason text,
    divergence_bps numeric(12,4), min_notional_delta int, note text, mirror_snapshot jsonb, occurred_at timestamptz`,
  portfolio_state: 'mode text, global_context_id text, balance numeric(20,2), anchor_version int',
  closed_trades: `id text, mode text, opened_at timestamptz, closed_at timestamptz, close_reason text, quantity numeric(20,8),
    entry_price numeric(20,8), actual_entry_price numeric(20,8), actual_exit_price numeric(20,8), entry_fee numeric(20,8),
    exit_fee numeric(20,8), pnl numeric(20,8), reconstructed_net_pnl numeric(20,8)`,
  module_constants: 'module_name text, constant_name text, asset_class text, value jsonb',
};

const MH = (stamp: string, closes: number, realized: string, moneyHeld: string) =>
  `${stamp} +00:00: [B-BALANCE-SESSION-PAIRING][MONEY_HELD] mode=paper anchorVersion=2 reason=auto_divergence `
  + `anchorAt=2026-11-02T00:00:00.000Z anchor=1200.00 straddlers=1 straddleEntryCost=200.00 realizedPnl=${realized} `
  + `closes=${closes} moneyHeld=${moneyHeld}`;
// Money held at v2: anchor 1200 + straddler A's entry cost 200 + realized since the anchor (A 19.16, then B -4.392).
const CLEAN_LOG = [
  MH('2026-11-02 01:00:00', 0, '0.00', '1400.00'),
  MH('2026-11-02 02:00:00', 0, '0.00', '1400.00'),
  MH('2026-11-02 07:00:00', 1, '19.16', '1419.16'),
  MH('2026-11-02 11:00:00', 2, '14.77', '1414.77'),
].join('\n');
const alert = (v: number, nb: number) => JSON.stringify({ id: `a${v}`, title: 'Balance re-anchored (x)', metadata: { mode: 'paper', reason: 'x', anchorVersion: v, newBalance: nb } });
const CLEAN_ALERTS = [alert(1, 1000), alert(2, 1200)].join('\n');

type Verdicts = Map<string, { verdict: string; detail: string }>;

describe.skipIf(!DB)('B-BALANCE-CORRECTNESS-PROOF OBJ-1 — the proof and its fixtures on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });

  const verdicts = (results: pg.QueryResult | pg.QueryResult[]): Verdicts => {
    const out: Verdicts = new Map();
    for (const r of Array.isArray(results) ? results : [results]) {
      for (const row of r.rows ?? []) {
        if (row.invariant === undefined) continue;
        out.set(`${row.invariant} ${String(row.clause).slice(0, 2)}`, { verdict: row.verdict, detail: row.detail });
      }
    }
    return out;
  };
  const proof = async () => verdicts(await client.query(PROOF) as unknown as pg.QueryResult[]);
  const logCheck = async (moneyHeldText = CLEAN_LOG, alertsText = CLEAN_ALERTS) =>
    verdicts(await client.query(buildLogCheckSql({ moneyHeldText, alertsText })));
  const all = async () => new Map([...(await proof()), ...(await logCheck())]);
  const passing = (v: Verdicts) => [...v].filter(([, x]) => x.verdict !== 'PASS').map(([k, x]) => `${k}=${x.verdict} ${x.detail}`);

  beforeAll(async () => {
    await client.connect();
    await client.query('BEGIN');
    for (const [name, cols] of Object.entries(TEMP_TABLES)) {
      await client.query(`CREATE TEMP TABLE ${name} (${cols}) ON COMMIT DROP`);
    }
  });
  afterAll(async () => { await client.query('ROLLBACK'); await client.end(); });

  beforeEach(async () => {
    await client.query('SAVEPOINT fixture');
    await client.query(`INSERT INTO portfolio_anchor_events VALUES
      ('e1', 'paper', 1, NULL, 1000.00, 'start_new', NULL, NULL, NULL, '{"mirrorBalanceUsd": 1000}', '2026-11-01T00:00:00Z'),
      ('e2', 'paper', 2, 1000.00, 1200.00, 'auto_divergence', 80, 0, NULL, '{"mirrorBalanceUsd": 1200}', '2026-11-02T00:00:00Z')`);
    await client.query(`INSERT INTO portfolio_state VALUES ('paper', 'default', 1200.00, 2)`);
    await client.query(`INSERT INTO module_constants VALUES
      ('friction_divergence', 'max_divergence_bps', 'crypto', '50'), ('friction_divergence', 'max_divergence_bps', 'xstock_spot', '50'),
      ('friction_divergence', 'min_notional_delta_max', 'crypto', '3'), ('friction_divergence', 'min_notional_delta_max', 'xstock_spot', '3')`);
    // C closes between the anchors; A straddles v2; B opens and closes after v2; N never filled (excluded everywhere).
    await client.query(`INSERT INTO closed_trades VALUES
      ('C', 'paper', '2026-11-01T06:00:00Z', '2026-11-01T12:00:00Z', 'target_hit', 1, 50, 50, 55, 0.2, 0.22, 4.58, NULL),
      ('A', 'paper', '2026-11-01T18:00:00Z', '2026-11-02T06:00:00Z', 'target_hit', 2, 100, 100, 110, 0.4, 0.44, 19.16, NULL),
      ('B', 'paper', '2026-11-02T08:00:00Z', '2026-11-02T10:00:00Z', 'stop_hit', 4, 25, 25, 24, 0.2, 0.192, -4.392, NULL),
      ('N', 'paper', '2026-11-02T09:00:00Z', '2026-11-02T09:30:00Z', 'never_filled', 3, 10, NULL, NULL, NULL, NULL, 0, NULL)`);
  });
  afterEach(async () => { await client.query('ROLLBACK TO SAVEPOINT fixture'); });

  it('drift guard: every column the temp tables define exists on the real table', async () => {
    const missing: string[] = [];
    for (const [name, cols] of Object.entries(TEMP_TABLES)) {
      const { rows } = await client.query(
        `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1`, [name]);
      const real = new Set(rows.map((r) => r.column_name));
      expect(real.size, `public.${name} has columns`).toBeGreaterThan(0); // the catalogue read can see the table
      for (const col of cols.split(/,\s*(?=[a-z_]+\s)/).map((c) => c.trim().split(/\s+/)[0])) if (!real.has(col)) missing.push(`${name}.${col}`);
    }
    expect(missing).toEqual([]);
  });

  it('positive control: the clean world passes every clause of the proof and the log query', async () => {
    const v = await all();
    expect(v.size).toBe(17); // I1 a-d, I2 a-c, I4 b-c, I3 a-e, I4 d-f
    expect(passing(v)).toEqual([]);
  });

  it('I1 fixture: an out-of-band portfolio_state.balance write fails clause d', async () => {
    await client.query(`UPDATE portfolio_state SET balance = 1250.00`);
    const v = await proof();
    expect(v.get('I1 d.')?.verdict).toBe('FAIL');
    expect(['I1 a.', 'I1 b.', 'I1 c.'].map((k) => v.get(k)?.verdict)).toEqual(['PASS', 'PASS', 'PASS']);
  });

  it('I1 fixture: a deleted mid-ledger row fails clauses b and c', async () => {
    await client.query(`INSERT INTO portfolio_anchor_events VALUES
      ('e3', 'paper', 3, 1200.00, 1300.00, 'start_new', NULL, NULL, NULL, '{"mirrorBalanceUsd": 1300}', '2026-11-03T00:00:00Z')`);
    await client.query(`UPDATE portfolio_state SET balance = 1300.00, anchor_version = 3`);
    expect((await proof()).get('I1 b.')?.verdict).toBe('PASS'); // control: three contiguous versions pass
    await client.query(`DELETE FROM portfolio_anchor_events WHERE anchor_version = 2`);
    const v = await proof();
    expect(v.get('I1 b.')?.verdict).toBe('FAIL');
    expect(v.get('I1 c.')?.verdict).toBe('FAIL');
  });

  it('I1 fixture: a non-NULL v1 old_balance (a version-0 state row before the ledger) reads PARTIAL and names the figure', async () => {
    // executeReanchor writes the existing state balance as old_balance; the ledger cannot check a version-0 row (Langston C-b).
    await client.query(`UPDATE portfolio_anchor_events SET old_balance = 900.00 WHERE anchor_version = 1`);
    const a = (await proof()).get('I1 a.');
    expect(a?.verdict).toBe('PARTIAL');
    expect(a?.detail).toContain('v1 old=900.00');
  });

  it('I1 fixture: a first ledger row that is not version 1 fails clause a', async () => {
    await client.query(`DELETE FROM portfolio_anchor_events WHERE anchor_version = 1`);
    const a = (await proof()).get('I1 a.');
    expect(a?.verdict).toBe('FAIL');
    expect(a?.detail).toContain('v2');
  });

  it('I2 fixture: one mis-persisted pnl fails clause a and names the row', async () => {
    await client.query(`UPDATE closed_trades SET pnl = -4.30 WHERE id = 'B'`);
    const v = await proof();
    expect(v.get('I2 a.')?.verdict).toBe('FAIL');
    expect(v.get('I2 a.')?.detail).toContain('B stop_hit');
  });

  it('I2 fixture: a row with reconstructed_net_pnl set reads clause b PARTIAL and is left out of clause a', async () => {
    // Red arm for b (Langston 29(b)): the clean world holds none, so a clean PASS on b controlled nothing until this ran.
    await client.query(`UPDATE closed_trades SET reconstructed_net_pnl = -4.10 WHERE id = 'B'`);
    const v = await proof();
    expect(v.get('I2 b.')?.verdict).toBe('PARTIAL');
    expect(v.get('I2 b.')?.detail).toContain('B');
    expect(v.get('I2 a.')?.verdict).toBe('PASS'); // counted, not compared
  });

  it('I2 fixture: a row missing a fill column reads clause c PARTIAL and is left out of clause a', async () => {
    // Red arm for c (Langston 29(b)).
    await client.query(`UPDATE closed_trades SET actual_exit_price = NULL WHERE id = 'B'`);
    const v = await proof();
    expect(v.get('I2 c.')?.verdict).toBe('PARTIAL');
    expect(v.get('I2 c.')?.detail).toContain('B stop_hit');
    expect(v.get('I2 a.')?.verdict).toBe('PASS');
  });

  it('I2 boundary: an error inside column rounding is not a failure (tolerance is not zero)', async () => {
    await client.query(`UPDATE closed_trades SET pnl = -4.39200001 WHERE id = 'B'`);
    expect((await proof()).get('I2 a.')?.verdict).toBe('PASS');
  });

  it('I3 fixture: one straddler dropped fails clause b', async () => {
    await client.query(`DELETE FROM closed_trades WHERE id = 'A'`);
    const v = await logCheck();
    expect(v.get('I3 b.')?.verdict).toBe('FAIL');
  });

  it('I4 fixture: a ledger rebased by a wrong number passes I1-I3 and fails I4 (stored snapshot)', async () => {
    await client.query(`UPDATE portfolio_anchor_events SET mirror_snapshot = '{"mirrorBalanceUsd": 1100}' WHERE anchor_version = 2`);
    const v = await all();
    const notI4 = [...v].filter(([k]) => !k.startsWith('I4')).filter(([, x]) => x.verdict !== 'PASS');
    expect(notI4).toEqual([]);
    expect(v.get('I4 b.')?.verdict).toBe('FAIL');
    expect(v.get('I4 f.')?.verdict).toBe('FAIL');
  });

  it('I4 fixture: the same wrong rebase with no snapshot is caught by the alert copy check', async () => {
    await client.query(`UPDATE portfolio_anchor_events SET mirror_snapshot = NULL WHERE anchor_version = 2`);
    expect((await proof()).get('I4 b.')?.verdict).toBe('PARTIAL'); // no snapshot: undecidable from the ledger alone
    expect((await logCheck()).get('I4 f.')?.verdict).toBe('PASS'); // control: the alert agrees with the ledger
    const v = await logCheck(CLEAN_LOG, [alert(1, 1000), alert(2, 1100)].join('\n'));
    expect(v.get('I4 f.')?.verdict).toBe('FAIL');
    const none = await logCheck(CLEAN_LOG, alert(1, 1000));
    expect(none.get('I4 f.')?.verdict).toBe('PARTIAL'); // (iii): no snapshot and no alert is a weak negative, never a pass
  });

  it('I4 fixture: an intra-epoch jump with no close fails clause e', async () => {
    const v = await logCheck(`${CLEAN_LOG}\n${MH('2026-11-02 08:00:00', 1, '19.16', '1450.00')}`);
    expect(v.get('I4 e.')?.verdict).toBe('FAIL');
  });

  it('I4 (ii): an auto_divergence row that breaches no arm fails clause c', async () => {
    await client.query(`UPDATE portfolio_anchor_events SET divergence_bps = 10, min_notional_delta = 0 WHERE anchor_version = 2`);
    expect((await proof()).get('I4 c.')?.verdict).toBe('FAIL');
  });

  it('no data is never a pass: an empty ledger reads NO DATA', async () => {
    await client.query('DELETE FROM portfolio_anchor_events');
    await client.query('DELETE FROM portfolio_state');
    const v = await proof();
    expect(v.get('I1 a.')?.verdict).toBe('NO DATA');
    expect(v.get('I4 b.')?.verdict).toBe('NO DATA');
    expect(v.get('I4 c.')?.verdict).toBe('NO DATA'); // Gate D C-1: no auto_divergence row is nothing checked, not a pass
  });

  it('Gate D C-2: a MISSING portfolio_state row fails I1 clause d (the failure is not masked as NO DATA)', async () => {
    await client.query('DELETE FROM portfolio_state');
    const d = (await proof()).get('I1 d.');
    expect(d?.verdict).toBe('FAIL');
    expect(d?.detail).toContain('state rows 0');
  });

  it('Gate D C-3: per-class thresholds that differ never yield a pass on the looser one', async () => {
    // v2 records 80 bps. crypto ceiling 50 is breached, xStock ceiling 100 is not; the row stores no class.
    await client.query(`UPDATE module_constants SET value = '100' WHERE constant_name = 'max_divergence_bps' AND asset_class = 'xstock_spot'`);
    expect((await proof()).get('I4 c.')?.verdict).toBe('PARTIAL');
    // breaching under EVERY candidate threshold is a pass (positive control)
    await client.query(`UPDATE portfolio_anchor_events SET divergence_bps = 120 WHERE anchor_version = 2`);
    expect((await proof()).get('I4 c.')?.verdict).toBe('PASS');
    // C-3(b): differing classes must not kill the FAIL arm — 10 bps breaches neither class's ceiling
    await client.query(`UPDATE portfolio_anchor_events SET divergence_bps = 10, min_notional_delta = 0 WHERE anchor_version = 2`);
    expect((await proof()).get('I4 c.')?.verdict).toBe('FAIL');
  });
});
