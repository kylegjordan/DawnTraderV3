/**
 * B-COST-ENV-CAPTURE (KD-142) Step 3 — unit proof of the cost-environment writer's row builder and its wiring.
 *
 * What is proved here, and the mutation each test would catch:
 *   - mode resolution: exactly one active engine names the mode; a read throw, a missing context, both active and
 *     neither active each give NULL with its OWN reason (collapse two reasons ⇒ fails); class_active is NULL whenever
 *     the mode is unknown (read it regardless ⇒ fails the CHECK-shaped assertion);
 *   - crypto spread: nearest-rank p50/p95 over finite, non-negative crypto entries only (include an xStock entry, a
 *     NaN or a negative ⇒ fails); no samples ⇒ NULL + NO_SAMPLES with count 0, never 0 (`?? 0` ⇒ fails);
 *   - xStock spread: OK is converted percent → fraction (drop the /100 ⇒ fails); every other status is NULL with the
 *     status kind as the reason, LOW_VOLUME_THIN keeps its count; a non-finite OK value is SPREAD_NOT_FINITE;
 *   - fees: signed (a negative maker rebate survives — an abs() or a `> 0` filter ⇒ fails); a throw is FEE_READ_FAILED (fees) / FRICTION_READ_FAILED (slippage)
 *     on fee AND slippage; non-finite values give FEE_NOT_FINITE / SLIPPAGE_NOT_FINITE;
 *   - one class failing never blocks the other class's row;
 *   - every NULL value carries its reason (the table's pairing CHECKs, asserted over every scenario);
 *   - resolveWriterBuild: only a 40-hex value passes, from the process's build define (B-MEASUREMENT-BUILD-STAMP P-4);
 *   - the writer never names the cache-WRITING read or the default-cost read (structural, by source text);
 *   - the wiring: ALERT_ACTORS carries the machine actor; B75 registers the table archive-not-delete; index.ts starts it;
 *     the migration is in the MANIFEST and the rollback is not.
 */
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { SystemContext } from '@shared/schema';
import type { AssetClassFrictionModel } from '../../asset_classes/types.js';
import type { XstockFrictionSampleRead, XstockFrictionSampleStatus } from '../../asset_classes/xstock_spot/friction-sample-store.js';
import {
  buildSnapshotRows,
  nearestRank,
  resolveWriterBuild,
  resolveMode,
  COST_ENV_ACTOR,
  type CostEnvDeps,
  type CostEnvRow,
} from '../../services/cost-environment-writer.js';

const SHA = 'a'.repeat(40);
const AT = new Date('2026-12-03T12:00:00Z');

const ctx = (isEngineActive: boolean): SystemContext => ({ isEngineActive } as unknown as SystemContext);
const friction = (feeRateTaker: number, feeRateMaker: number, slippageRateDefault: number): AssetClassFrictionModel =>
  ({ feeRateTaker, feeRateMaker, slippageRateDefault } as unknown as AssetClassFrictionModel);
const xRead = (status: XstockFrictionSampleStatus, p50: number | null = null, p95: number | null = null): XstockFrictionSampleRead =>
  ({ status, samples: new Map(), p50SpreadPct: p50, p95SpreadPct: p95, lastCycleAt: null });

function deps(over: Partial<CostEnvDeps> = {}): CostEnvDeps {
  const spreads: Record<string, number> = { BTC: 0.001, ETH: 0.002, SOL: 0.004 };
  return {
    getSystemContext: async (m) => ctx(m === 'paper'),
    isAssetClassActiveInContext: (_c, cls) => cls === 'crypto_spot',
    getAllCachedEntries: () => Object.keys(spreads).map((symbol) => ({ assetClass: 'crypto_spot' as const, symbol })),
    getCostMetrics: (_cls, sym) => (sym in spreads ? { spread: spreads[sym], slippage: 0.0005 } : null),
    getXstockFrictionSample: () => xRead({ kind: 'OK', sampleCount: 12 }, 0.4, 2.5),
    getFrictionForAssetClass: (cls) => (cls === 'crypto_spot' ? friction(0.008, 0.004, 0.001) : friction(0.001, -0.0002, 0.0015)),
    ...over,
  };
}

const byClass = (rows: CostEnvRow[], cls: string) => {
  const r = rows.find((x) => x.assetClass === cls);
  if (!r) throw new Error(`no ${cls} row`);
  return r;
};

/** The table's pairing CHECKs, applied to a built row (drizzle/migrations/2026-12-03-b-cost-env-capture.sql). */
function assertTableRules(r: CostEnvRow): void {
  if (r.tradingMode === null) {
    expect(r.modeReason, 'a NULL mode carries its reason').not.toBeNull();
    expect(r.classActive, 'class_active is NULL whenever the mode is unknown').toBeNull();
  } else {
    expect(['paper', 'live']).toContain(r.tradingMode);
  }
  if (r.feeTakerFrac === null || r.feeMakerFrac === null) expect(r.feeReason).not.toBeNull();
  if (r.spreadP50Frac === null || r.spreadP95Frac === null) expect(r.spreadReason).not.toBeNull();
  if (r.slippageFrac === null) expect(r.slippageReason).not.toBeNull();
  for (const v of [r.feeTakerFrac, r.feeMakerFrac, r.spreadP50Frac, r.spreadP95Frac, r.slippageFrac]) {
    if (v !== null) expect(Number.isFinite(v)).toBe(true);
  }
  if (r.spreadSampleCount !== null) expect(r.spreadSampleCount).toBeGreaterThanOrEqual(0);
  expect(r.buildSha).toMatch(/^[0-9a-f]{40}$/);
}

describe('nearestRank', () => {
  it('takes element min(n-1, floor(p·n))', () => {
    expect(nearestRank([1, 2, 3, 4], 0.5)).toBe(3);
    expect(nearestRank([1, 2, 3, 4], 0.95)).toBe(4);
    expect(nearestRank([7], 0.95)).toBe(7);
  });
});

describe('resolveMode — exactly one active engine names the mode; everything else is NULL with its own reason', () => {
  it('paper only ⇒ paper', async () => {
    expect((await resolveMode(deps())).mode).toBe('paper');
  });
  it('live only ⇒ live', async () => {
    expect((await resolveMode(deps({ getSystemContext: async (m) => ctx(m === 'live') }))).mode).toBe('live');
  });
  it.each([
    ['MODE_READ_FAILED', async () => { throw new Error('db down'); }],
    ['MODE_CONTEXT_MISSING', async (m: 'live' | 'paper') => (m === 'live' ? undefined : ctx(true))],
    ['BOTH_ENGINES_ACTIVE', async () => ctx(true)],
    ['NO_ENGINE_ACTIVE', async () => ctx(false)],
  ])('%s', async (reason, getSystemContext) => {
    const m = await resolveMode(deps({ getSystemContext: getSystemContext as CostEnvDeps['getSystemContext'] }));
    expect(m.mode).toBeNull();
    expect(m.reason).toBe(reason);
  });
  it('an unknown mode never reads class_active', async () => {
    let read = 0;
    const rows = await buildSnapshotRows(
      deps({ getSystemContext: async () => ctx(false), isAssetClassActiveInContext: () => { read++; return true; } }),
      AT, SHA,
    );
    expect(read).toBe(0);
    for (const r of rows) { expect(r.classActive).toBeNull(); assertTableRules(r); }
  });
});

describe('the happy path — two rows, one per class, with the right provenance', () => {
  it('builds crypto_spot and xstock_spot rows', async () => {
    const rows = await buildSnapshotRows(deps(), AT, SHA);
    expect(rows.map((r) => r.assetClass)).toEqual(['crypto_spot', 'xstock_spot']);
    const c = byClass(rows, 'crypto_spot');
    expect(c).toMatchObject({
      capturedAt: AT, tradingMode: 'paper', modeReason: null, classActive: true,
      feeTakerFrac: 0.008, feeMakerFrac: 0.004, feeProvenance: 'configured', feeReason: null,
      spreadP50Frac: 0.002, spreadP95Frac: 0.004, spreadSampleCount: 3, spreadProvenance: 'cache_unmarked', spreadReason: null,
      slippageFrac: 0.001, slippageProvenance: 'modeled_default', slippageReason: null, buildSha: SHA,
    });
    const x = byClass(rows, 'xstock_spot');
    expect(x).toMatchObject({
      classActive: false, feeTakerFrac: 0.001, spreadProvenance: 'measured', spreadSampleCount: 12, spreadReason: null,
    });
    expect(x.spreadP50Frac).toBeCloseTo(0.004, 12);
    expect(x.spreadP95Frac).toBeCloseTo(0.025, 12);
    rows.forEach(assertTableRules);
  });
  it('keeps a NEGATIVE maker fee (an xStock rebate) as signed', async () => {
    expect(byClass(await buildSnapshotRows(deps(), AT, SHA), 'xstock_spot').feeMakerFrac).toBe(-0.0002);
  });
});

describe('crypto spread', () => {
  it('uses only finite, non-negative crypto_spot entries', async () => {
    const rows = await buildSnapshotRows(deps({
      getAllCachedEntries: () => [
        { assetClass: 'crypto_spot', symbol: 'A' }, { assetClass: 'crypto_spot', symbol: 'B' },
        { assetClass: 'crypto_spot', symbol: 'C' }, { assetClass: 'crypto_spot', symbol: 'D' },
        { assetClass: 'xstock_spot', symbol: 'X' },
      ],
      getCostMetrics: (_c, s) => ({ A: { spread: 0.003, slippage: 0 }, B: { spread: Number.NaN, slippage: 0 },
        C: { spread: -1, slippage: 0 }, D: null, X: { spread: 9, slippage: 0 } } as Record<string, { spread: number; slippage: number } | null>)[s],
    }), AT, SHA);
    const c = byClass(rows, 'crypto_spot');
    expect(c.spreadSampleCount).toBe(1);
    expect(c.spreadP50Frac).toBe(0.003);
    expect(c.spreadP95Frac).toBe(0.003);
  });
  it('no samples ⇒ NULL with NO_SAMPLES and a count of 0 — never a zero spread', async () => {
    const c = byClass(await buildSnapshotRows(deps({ getAllCachedEntries: () => [] }), AT, SHA), 'crypto_spot');
    expect(c).toMatchObject({ spreadP50Frac: null, spreadP95Frac: null, spreadSampleCount: 0, spreadReason: 'NO_SAMPLES' });
    assertTableRules(c);
  });
  it('a throwing read ⇒ SPREAD_READ_FAILED, and the xStock row is unaffected', async () => {
    const rows = await buildSnapshotRows(deps({ getAllCachedEntries: () => { throw new Error('boom'); } }), AT, SHA);
    expect(byClass(rows, 'crypto_spot')).toMatchObject({ spreadP50Frac: null, spreadSampleCount: null, spreadReason: 'SPREAD_READ_FAILED' });
    expect(byClass(rows, 'xstock_spot').spreadReason).toBeNull();
    rows.forEach(assertTableRules);
  });
});

describe('xStock spread — every status', () => {
  it.each([
    [{ kind: 'NO_SOURCE' } as const, 'NO_SOURCE', null],
    [{ kind: 'MARKET_CLOSED' } as const, 'MARKET_CLOSED', null],
    [{ kind: 'WARMING', cyclesSeen: 1, cyclesRequired: 3 } as const, 'WARMING', null],
    [{ kind: 'LOW_VOLUME_THIN', sampleCount: 4, minRequired: 10 } as const, 'LOW_VOLUME_THIN', 4],
  ])('%o ⇒ NULL with reason %s', async (status, reason, count) => {
    const x = byClass(await buildSnapshotRows(deps({ getXstockFrictionSample: () => xRead(status) }), AT, SHA), 'xstock_spot');
    expect(x).toMatchObject({ spreadP50Frac: null, spreadP95Frac: null, spreadSampleCount: count, spreadReason: reason, spreadProvenance: 'measured' });
    assertTableRules(x);
  });
  it('OK with a non-finite percentile ⇒ SPREAD_NOT_FINITE', async () => {
    const x = byClass(await buildSnapshotRows(deps({
      getXstockFrictionSample: () => xRead({ kind: 'OK', sampleCount: 5 }, Number.POSITIVE_INFINITY, 1),
    }), AT, SHA), 'xstock_spot');
    expect(x).toMatchObject({ spreadP50Frac: null, spreadReason: 'SPREAD_NOT_FINITE', spreadSampleCount: 5 });
  });
  it('a throwing read ⇒ SPREAD_READ_FAILED, and the crypto row is unaffected', async () => {
    const rows = await buildSnapshotRows(deps({ getXstockFrictionSample: () => { throw new Error('boom'); } }), AT, SHA);
    expect(byClass(rows, 'xstock_spot').spreadReason).toBe('SPREAD_READ_FAILED');
    expect(byClass(rows, 'crypto_spot').spreadP50Frac).toBe(0.002);
  });
  it('is read at the snapshot time', async () => {
    let seen = -1;
    await buildSnapshotRows(deps({ getXstockFrictionSample: (now) => { seen = now; return xRead({ kind: 'NO_SOURCE' }); } }), AT, SHA);
    expect(seen).toBe(AT.getTime());
  });
});

describe('fees and slippage', () => {
  it('a throwing friction read ⇒ FEE_READ_FAILED on fee, FRICTION_READ_FAILED on slippage, and the other class is unaffected', async () => {
    const rows = await buildSnapshotRows(deps({
      getFrictionForAssetClass: (cls) => { if (cls === 'xstock_spot') throw new Error('no model'); return friction(0.008, 0.004, 0.001); },
    }), AT, SHA);
    expect(byClass(rows, 'xstock_spot')).toMatchObject({
      feeTakerFrac: null, feeMakerFrac: null, feeReason: 'FEE_READ_FAILED', slippageFrac: null, slippageReason: 'FRICTION_READ_FAILED',
    });
    expect(byClass(rows, 'crypto_spot')).toMatchObject({ feeTakerFrac: 0.008, feeReason: null });
    rows.forEach(assertTableRules);
  });
  it('non-finite values ⇒ FEE_NOT_FINITE / SLIPPAGE_NOT_FINITE', async () => {
    const c = byClass(await buildSnapshotRows(deps({ getFrictionForAssetClass: () => friction(Number.NaN, 0.004, Number.NaN) }), AT, SHA), 'crypto_spot');
    expect(c).toMatchObject({ feeTakerFrac: null, feeMakerFrac: 0.004, feeReason: 'FEE_NOT_FINITE', slippageFrac: null, slippageReason: 'SLIPPAGE_NOT_FINITE' });
    assertTableRules(c);
  });
});

describe('resolveWriterBuild — only a full 40-hex commit passes (B-MEASUREMENT-BUILD-STAMP P-4)', () => {
  it('accepts a 40-hex value', () => {
    expect(resolveWriterBuild(SHA).sha).toBe(SHA);
  });
  it.each(['abc123', 'A'.repeat(40), `${SHA}0`, 'g'.repeat(40), `${SHA}\n`])('refuses %j', (v) => {
    const r = resolveWriterBuild(v);
    expect(r.sha).toBeNull();
    expect(r.detail).toMatch(/^malformed/);
  });
  it('refuses when the process carries no build (vitest runs unbundled, so the default is the real refusal)', () => {
    const r = resolveWriterBuild();
    expect(r.sha).toBeNull();
    expect(r.detail).toMatch(/missing or malformed/);
  });
  it('no longer reads the build file (structural)', () => {
    const code = fs.readFileSync(path.resolve('server/services/cost-environment-writer.ts'), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/BUILD_SHA['"]/);
    expect(code).not.toMatch(/readFileSync/);
  });
});

const repo = (...p: string[]) => fs.readFileSync(path.resolve(...p), 'utf8');

describe('structure and wiring (source text)', () => {
  const src = repo('server/services/cost-environment-writer.ts');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  it('the writer never calls the cache-WRITING read or the default-cost read', () => {
    expect(code).not.toMatch(/getOrSetCostMetrics/);
    expect(code).not.toMatch(/getDefaultCostComponentsForAssetClass/);
    expect(code).toMatch(/getCostMetrics/); // control: the read-only accessor IS named, so the regex can fire
  });
  it('never defaults a value to zero', () => {
    expect(code).not.toMatch(/\?\?\s*0\b/);
    expect(code).not.toMatch(/\|\|\s*0\b/);
    // control: both patterns DO fire on the shapes they guard against, so a pass is not a dead regex
    expect('const x = y ?? 0;').toMatch(/\?\?\s*0\b/);
    expect('const x = y || 0;').toMatch(/\|\|\s*0\b/);
  });
  it('ALERT_ACTORS carries the writer as a machine actor', async () => {
    const { ALERT_ACTORS } = await import('../../services/system-alerts.js');
    const a = ALERT_ACTORS.find((x) => x.value === COST_ENV_ACTOR);
    expect(a?.tag).toBe('machine');
  });
  it('B75 registers the table archive-then-remove, keyed on captured_at and the seeded constant', () => {
    const line = repo('server/scripts/b75-retention-sweep.ts').split('\n').find((l) => l.includes("table: 'cost_environment_snapshots'"));
    expect(line).toBeDefined();
    expect(line).toMatch(/timestampColumn: 'captured_at'/);
    expect(line).toMatch(/retentionConstantName: 'cost_environment_snapshots\.hot_retention_days'/);
    expect(line).toMatch(/archive: true/);
  });
  it('server/index.ts starts the writer', () => {
    expect(repo('server/index.ts')).toMatch(/startCostEnvironmentWriter\(\)/);
  });
  it('the forward migration is in the MANIFEST; the rollback is not', () => {
    const lines = repo('drizzle/migrations/MANIFEST.txt').split(/\r?\n/).map((l) => l.trim());
    expect(lines).toContain('2026-12-03-b-cost-env-capture.sql');
    expect(lines).not.toContain('2026-12-03-b-cost-env-capture-rollback.sql');
  });
  it('the migration seeds the constant the B75 registration reads, as a jsonb number', () => {
    const sql = repo('drizzle/migrations/2026-12-03-b-cost-env-capture.sql');
    expect(sql).toMatch(/'cost_environment_snapshots\.hot_retention_days', '30'::jsonb/);
    expect(sql).toMatch(/ON CONFLICT \(module_name, exchange, asset_class, strategy, regime, constant_name\) DO NOTHING/);
  });
});
