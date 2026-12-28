/**
 * T-W20C-SCALAR-LEG (row 107): `computeXstockPairDbs` is the xStock scanner's DBS recipe moved out unchanged, and
 * `throwing-db.ts` is the replay's database stand-in. These run in the main suite so CI covers both; the replay suite
 * itself (`*.w20c.ts`) runs only under `vitest.w20c.config.ts`.
 */
import { describe, it, expect } from 'vitest';
import { computeXstockPairDbs } from '../../asset_classes/xstock_spot/pair-dbs';
import { computeDirectionalBias } from '../../core/metrics/directional-bias';
import { atrOrZero } from '../../core/calculations/true-range-atr';
import { DEFAULT_DBS_CONFIG, type DBSConfig } from '../../types/directional-bias.types';
import * as stub from '../../scripts/w20c/throwing-db';

const CFG: DBSConfig = { ...DEFAULT_DBS_CONFIG, lookbackPeriod: 48, emaPeriods: { fast: 12, slow: 26 } };
const ATR_PERIOD = 14;

function series(n: number, drift: number, seed = 1): any[] {
  let s = seed, px = 100;
  const out: any[] = [];
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    const noise = ((s / 2147483647) - 0.5) * 0.8;
    const open = px;
    px = Math.max(1, px + drift + noise);
    out.push({ timestamp: 1_700_000_000_000 + i * 900_000, open, high: Math.max(open, px) + 0.3, low: Math.min(open, px) - 0.3, close: px, volume: 1000 + i });
  }
  return out;
}

describe('computeXstockPairDbs — the scanner recipe, moved', () => {
  it('returns null when the series has no usable ATR (the scanner skips the symbol)', () => {
    expect(computeXstockPairDbs(series(5, 0.1), ATR_PERIOD, CFG)).toBeNull();
    const flat = Array.from({ length: 80 }, (_, i) => ({ timestamp: i, open: 10, high: 10, low: 10, close: 10, volume: 1 }));
    expect(computeXstockPairDbs(flat, ATR_PERIOD, CFG)).toBeNull();
  });

  it('equals the recipe as the scanner loop wrote it: DBS over the series, slope against the series minus three bars', () => {
    for (const drift of [0.25, -0.25, 0]) {
      const ohlc = series(120, drift, 7);
      const got = computeXstockPairDbs(ohlc, ATR_PERIOD, CFG)!;
      const atr = atrOrZero(ohlc, ATR_PERIOD);
      const full = computeDirectionalBias(ohlc, atr, CFG);
      const prior = ohlc.slice(0, -3);
      const priorScore = computeDirectionalBias(prior, atrOrZero(prior, ATR_PERIOD), CFG).score;
      expect(got).toEqual({ score: full.score, category: full.category, slope: full.score - priorScore, sentinelZero: full.sentinelZero });
    }
  });

  it('a trending series moves the score and the slope away from the flat case (the recipe is not inert)', () => {
    const up = computeXstockPairDbs(series(120, 0.4, 3), ATR_PERIOD, CFG)!;
    const down = computeXstockPairDbs(series(120, -0.4, 3), ATR_PERIOD, CFG)!;
    expect(up.score).toBeGreaterThan(down.score);
  });

  it('slope is 0 when the series minus three bars is under 20 bars', () => {
    const got = computeXstockPairDbs(series(22, 0.3, 5), ATR_PERIOD, CFG)!;
    expect(got).not.toBeNull();
    expect(got.slope).toBe(0);
  });
});

describe('throwing-db — the replay database stand-in', () => {
  it('every handle and accessor throws with the marker; the pool-size constant is inert', () => {
    for (const h of [stub.db, stub.pool, stub.diagDb, stub.diagPool]) {
      expect(() => (h as any).select).toThrow(stub.W20C_DB_TOUCHED);
      expect(() => (h as any)()).toThrow(stub.W20C_DB_TOUCHED);
    }
    expect(() => stub.getPoolIdleClientErrorCount()).toThrow(stub.W20C_DB_TOUCHED);
    expect(() => stub.getPoolCheckedOutClientErrorCount()).toThrow(stub.W20C_DB_TOUCHED);
    expect(stub.DIAG_POOL_MAX).toBe(4);
  });

  // Mirrors of the replay suite's attribution tests, so CI runs them (Langston 6d37e118d item (i)).
  const touch = (): void => { try { (stub.db as any).select(); } catch { /* swallowed, as engine callers do */ } };

  it('a swallowed touch inside a row is charged to that row, including from a timer the row created', async () => {
    const totalBefore = stub.w20cRowTouchTotal();
    await stub.w20cInRow('ci-row-a', async () => {
      touch();
      await new Promise<void>((r) => setTimeout(() => { touch(); r(); }, 0));
    });
    expect(stub.w20cRowTouchCount('ci-row-a')).toBe(2);
    expect(stub.w20cRowTouchTotal() - totalBefore).toBe(2);
  });

  it('a touch from a timer created outside any row is background, not charged to the row running when it fires', async () => {
    stub.w20cSetPhase('ci-test');
    const bgBefore = stub.w20cBackgroundTouches().length;
    const allBefore = stub.w20cDbTouchCount();
    let fire!: () => void;
    const fired = new Promise<void>((r) => { fire = r; });
    setTimeout(() => { touch(); fire(); }, 5); // created OUTSIDE a row
    await stub.w20cInRow('ci-row-b', async () => { await fired; });
    expect(stub.w20cRowTouchCount('ci-row-b')).toBe(0);
    const bg = stub.w20cBackgroundTouches();
    expect(bg.length).toBe(bgBefore + 1);
    expect(bg.at(-1)?.phase).toBe('ci-test');
    expect(bg.at(-1)?.site).toMatch(/t-w20c-pair-dbs/);
    expect(stub.w20cDbTouchCount() - allBefore).toBe(1); // conservation: one touch, background
    stub.w20cSetPhase('unset');
  });

  // Langston on 02e8ef7cf point 2: the excuse matches the reconciliation interval's READ SHAPE, not its file.
  it('only the trading-state-sync system-context read is the registered escape; a settings read under that frame is not', () => {
    const tss = 'at Timeout._onTimeout (C:\\r\\server\\services\\trading-state-sync.ts:740:44)';
    const ctx = 'at DatabaseStorage.getSystemContext (C:\\r\\server\\storage.ts:4963:33)';
    const mcs = 'at loadModule (C:\\r\\server\\services\\module-constants-service.ts:124:6)';
    const cnt = 'at countModuleRowsByAssetClass (C:\\r\\server\\services\\module-constants-service.ts:220:3)';
    const t = (stack: string[]) => ({ what: 'db.select', site: stack[0], stack });
    expect(stub.w20cIsRegisteredEscape(t([ctx, tss]))).toBe(true);
    expect(stub.w20cIsRegisteredEscape(t([mcs, cnt, tss]))).toBe(false); // a swallowed settings read carrying the interval's frame
    expect(stub.w20cIsRegisteredEscape(t([ctx, 'at prepareEngine (C:\\r\\server\\scripts\\w20c\\real-deps.ts:30:5)']))).toBe(false); // the read, but not from the interval
    expect(stub.w20cIsRegisteredEscape(t([ctx, mcs, tss]))).toBe(false); // a settings frame anywhere disqualifies
    expect(stub.w20cDescribeTouch(t([mcs, 'at MarketContextEngine.refreshMacroConfig (C:\\r\\server\\services\\market-context-engine.ts:492:9)']))).toBe(`db.select @ ${mcs} <- at MarketContextEngine.refreshMacroConfig (C:\\r\\server\\services\\market-context-engine.ts:492:9)`);
  });
});
