import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { buildSnapshotRows, type CostEnvDeps, type CostEnvRow } from '../../services/cost-environment-writer.js';

// B-COST-ENV-CAPTURE (KD-142) Step 3: the table's CHECKs on real PostgreSQL, against the MIGRATED table (CI runs
// db:migrate before the suite). Every case runs inside one transaction that is rolled back, each insert under its
// own savepoint, so nothing is left behind. Without a database this suite skips locally; an unreachable CI database
// is a hard failure.
//
// What each case would catch: the writer's own rows must be ACCEPTED (a CHECK stricter than the writer ⇒ fails);
// NaN / Infinity must be REFUSED (a `col = col` finiteness test passes NaN in Postgres, pre-audit §9 Q4); a NULL value
// without its reason, a NULL mode without its reason, a class_active beside an unknown mode, a short build sha and a
// negative sample count must each be REFUSED; the seed row must exist once at scope '*' as the number 30.

const url = process.env.DATABASE_URL ?? '';
async function reachable(): Promise<boolean> {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await client.connect(); await client.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-COST-ENV-CAPTURE integration: the CI database at DATABASE_URL is unreachable');
}

const SHA = 'b'.repeat(40);
const COLS = [
  'captured_at', 'asset_class', 'trading_mode', 'mode_reason', 'class_active',
  'fee_taker_frac', 'fee_maker_frac', 'fee_provenance', 'fee_reason',
  'spread_p50_frac', 'spread_p95_frac', 'spread_sample_count', 'spread_provenance', 'spread_reason',
  'slippage_frac', 'slippage_provenance', 'slippage_reason', 'build_sha',
] as const;

type DbRow = Record<(typeof COLS)[number], unknown>;
const numStr = (v: number | null) => (v === null ? null : String(v));
const toDb = (r: CostEnvRow): DbRow => ({
  captured_at: r.capturedAt, asset_class: r.assetClass, trading_mode: r.tradingMode, mode_reason: r.modeReason,
  class_active: r.classActive, fee_taker_frac: numStr(r.feeTakerFrac), fee_maker_frac: numStr(r.feeMakerFrac),
  fee_provenance: r.feeProvenance, fee_reason: r.feeReason, spread_p50_frac: numStr(r.spreadP50Frac),
  spread_p95_frac: numStr(r.spreadP95Frac), spread_sample_count: r.spreadSampleCount,
  spread_provenance: r.spreadProvenance, spread_reason: r.spreadReason, slippage_frac: numStr(r.slippageFrac),
  slippage_provenance: r.slippageProvenance, slippage_reason: r.slippageReason, build_sha: r.buildSha,
});

const deps: CostEnvDeps = {
  getSystemContext: async (m) => ({ isEngineActive: m === 'paper' } as never),
  isAssetClassActiveInContext: (_c, cls) => cls === 'crypto_spot',
  getAllCachedEntries: () => [{ assetClass: 'crypto_spot', symbol: 'BTC' } as never],
  getCostMetrics: () => ({ spread: 0.002, slippage: 0.0005 } as never),
  getXstockFrictionSample: () => ({ status: { kind: 'MARKET_CLOSED' }, samples: new Map(), p50SpreadPct: null, p95SpreadPct: null, lastCycleAt: null } as never),
  getFrictionForAssetClass: (cls) => (cls === 'crypto_spot'
    ? { feeRateTaker: 0.008, feeRateMaker: 0.004, slippageRateDefault: 0.001 }
    : { feeRateTaker: 0.001, feeRateMaker: -0.0002, slippageRateDefault: 0.0015 }) as never,
};

let seq = 0;
describe.skipIf(!DB)('B-COST-ENV-CAPTURE cost_environment_snapshots CHECKs on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });
  let good: DbRow;

  async function tryInsert(row: DbRow): Promise<string | null> {
    const sp = `sp_${++seq}`;
    // A distinct captured_at per attempt so the UNIQUE never masks the CHECK under test.
    const r = { ...row, captured_at: new Date(Date.UTC(2020, 0, 1) + seq * 1000) };
    await client.query(`SAVEPOINT ${sp}`);
    try {
      await client.query(
        `INSERT INTO cost_environment_snapshots (${COLS.join(', ')}) VALUES (${COLS.map((_, i) => `$${i + 1}`).join(', ')})`,
        COLS.map((c) => r[c]),
      );
      await client.query(`RELEASE SAVEPOINT ${sp}`);
      return null;
    } catch (err) {
      await client.query(`ROLLBACK TO SAVEPOINT ${sp}`);
      return (err as { constraint?: string }).constraint ?? (err as Error).message;
    }
  }

  beforeAll(async () => {
    await client.connect();
    await client.query('BEGIN');
    const rows = await buildSnapshotRows(deps, new Date(), SHA);
    good = toDb(rows[0]);
    // control: the writer's own rows, including the xStock row with a NULL spread and its reason, are accepted
    for (const r of rows) expect(await tryInsert(toDb(r))).toBeNull();
  });

  afterAll(async () => {
    try { await client.query('ROLLBACK'); } finally { await client.end(); }
  });

  it("accepts the writer's rows and a signed (negative) maker fee", async () => {
    expect(await tryInsert({ ...good, fee_maker_frac: '-0.0002' })).toBeNull();
  });

  it.each(['NaN', 'Infinity', '-Infinity'])('refuses %s in every numeric value column', async (bad) => {
    expect(await tryInsert({ ...good, fee_taker_frac: bad })).toBe('cost_env_fee_taker_finite_chk');
    expect(await tryInsert({ ...good, fee_maker_frac: bad })).toBe('cost_env_fee_maker_finite_chk');
    expect(await tryInsert({ ...good, spread_p50_frac: bad })).toBe('cost_env_spread_p50_finite_chk');
    expect(await tryInsert({ ...good, spread_p95_frac: bad })).toBe('cost_env_spread_p95_finite_chk');
    expect(await tryInsert({ ...good, slippage_frac: bad })).toBe('cost_env_slippage_finite_chk');
  });

  it('refuses a NULL value without its reason, and accepts it with one', async () => {
    expect(await tryInsert({ ...good, fee_taker_frac: null, fee_reason: null })).toBe('cost_env_fee_reason_chk');
    expect(await tryInsert({ ...good, spread_p50_frac: null, spread_reason: null })).toBe('cost_env_spread_reason_chk');
    expect(await tryInsert({ ...good, spread_p95_frac: null, spread_reason: null })).toBe('cost_env_spread_reason_chk');
    expect(await tryInsert({ ...good, fee_maker_frac: null, fee_reason: null })).toBe('cost_env_fee_reason_chk');
    expect(await tryInsert({ ...good, slippage_frac: null, slippage_reason: null })).toBe('cost_env_slippage_reason_chk');
    expect(await tryInsert({ ...good, fee_taker_frac: null, fee_reason: 'FEE_NOT_FINITE' })).toBeNull();
  });

  it('refuses an unknown mode without a reason, and class_active beside an unknown mode', async () => {
    expect(await tryInsert({ ...good, trading_mode: null, mode_reason: null, class_active: null })).toBe('cost_env_mode_chk');
    expect(await tryInsert({ ...good, trading_mode: 'demo' })).toBe('cost_env_mode_chk');
    expect(await tryInsert({ ...good, trading_mode: null, mode_reason: 'NO_ENGINE_ACTIVE', class_active: true })).toBe('cost_env_class_active_chk');
    expect(await tryInsert({ ...good, trading_mode: null, mode_reason: 'NO_ENGINE_ACTIVE', class_active: null })).toBeNull();
  });

  it('refuses a bad build sha, a negative sample count, an unknown class or provenance', async () => {
    expect(await tryInsert({ ...good, build_sha: 'abc123' })).toBe('cost_env_build_sha_chk');
    expect(await tryInsert({ ...good, build_sha: 'B'.repeat(40) })).toBe('cost_env_build_sha_chk');
    expect(await tryInsert({ ...good, spread_sample_count: -1 })).toBe('cost_env_sample_count_chk');
    expect(await tryInsert({ ...good, asset_class: 'forex_spot' })).toBe('cost_env_asset_class_chk');
    expect(await tryInsert({ ...good, fee_provenance: 'measured' })).toBe('cost_env_fee_provenance_chk');
    expect(await tryInsert({ ...good, spread_provenance: 'guessed' })).toBe('cost_env_spread_provenance_chk');
    expect(await tryInsert({ ...good, slippage_provenance: 'measured' })).toBe('cost_env_slip_provenance_chk');
  });

  it('refuses a second row for the same class at the same moment', async () => {
    const sp = `sp_${++seq}`;
    const at = new Date(Date.UTC(2019, 0, 1));
    const vals = (r: DbRow) => COLS.map((c) => (c === 'captured_at' ? at : r[c]));
    const sql = `INSERT INTO cost_environment_snapshots (${COLS.join(', ')}) VALUES (${COLS.map((_, i) => `$${i + 1}`).join(', ')})`;
    await client.query(sql, vals(good));
    await client.query(`SAVEPOINT ${sp}`);
    let constraint: string | undefined;
    try { await client.query(sql, vals(good)); } catch (err) { constraint = (err as { constraint?: string }).constraint; }
    await client.query(`ROLLBACK TO SAVEPOINT ${sp}`);
    expect(constraint).toBe('cost_env_class_captured_uniq');
  });

  it('carries exactly the 17 named CHECK/UNIQUE constraints — the SET, not only the count', async () => {
    const { rows } = await client.query(
      `SELECT conname FROM pg_constraint
        WHERE conrelid = 'public.cost_environment_snapshots'::regclass AND contype IN ('c', 'u')
        ORDER BY conname COLLATE "C"`,
    );
    expect(rows.map((r: { conname: string }) => r.conname)).toEqual([
      'cost_env_asset_class_chk',
      'cost_env_build_sha_chk',
      'cost_env_class_active_chk',
      'cost_env_class_captured_uniq',
      'cost_env_fee_maker_finite_chk',
      'cost_env_fee_provenance_chk',
      'cost_env_fee_reason_chk',
      'cost_env_fee_taker_finite_chk',
      'cost_env_mode_chk',
      'cost_env_sample_count_chk',
      'cost_env_slip_provenance_chk',
      'cost_env_slippage_finite_chk',
      'cost_env_slippage_reason_chk',
      'cost_env_spread_p50_finite_chk',
      'cost_env_spread_p95_finite_chk',
      'cost_env_spread_provenance_chk',
      'cost_env_spread_reason_chk',
    ]);
  });

  it('seeds the retention constant the B75 sweep reads: one row, scope *, the jsonb number 30', async () => {
    const { rows } = await client.query(
      `SELECT exchange, asset_class, strategy, regime, jsonb_typeof(value) AS t, (value #>> '{}')::numeric AS v
         FROM module_constants
        WHERE module_name = 'data_lifecycle' AND constant_name = 'cost_environment_snapshots.hot_retention_days'`,
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ exchange: '*', asset_class: '*', strategy: '*', regime: '*', t: 'number' });
    expect(Number(rows[0].v)).toBe(30);
  });
});
