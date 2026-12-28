/**
 * B-PROVENANCE-LOSS-CENSUS P5 — the cost cache's per-field provenance mark (P3) and its readers (P4).
 *
 * Pre-audit §2: before P3 an entry was `{ v, t }` and no reader could tell a measured spread from a
 * scanner fallback, a seeded default, a crossed-book retain, or a clamp. These tests pin one case per
 * source, that a retain keeps the source and age it already had, and that VALUES are unchanged.
 */
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import {
  setCostMetrics,
  getCostMetrics,
  getCostProvenance,
  getOrSetCostMetrics,
  getOrSetCostProvenance,
  getSpreadSourceCounts,
  clearCostCache,
  MAX_COST_BOUND,
} from '../../core/cache/cost-cache.js';
import { DEFAULT_SLIPPAGE, DEFAULT_SPREAD } from '../../config/exchange-defaults.js';
import { resolveFx5Spread, marketScannerSpreadSource, FX5_SPREAD_FALLBACK } from '../../core/cache/scanner-spread.js';

const MEASURED = { spread: 'measured', slippage: 'default' } as const;

describe('B-PROVENANCE-LOSS-CENSUS P3 — cost-cache provenance mark', () => {
  beforeEach(() => {
    clearCostCache();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('an entry carries a mark (fails on the pre-P3 entry, which had none)', () => {
    setCostMetrics('crypto_spot', 'MARK/USD', { spread: 0.002 }, MEASURED);
    const p = getCostProvenance('crypto_spot', 'MARK/USD');
    expect(p).not.toBeNull();
    expect(p!.src).toEqual({ spread: 'measured', slippage: 'default' });
  });

  it('measured: spreadMeasuredAt is the write time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    setCostMetrics('crypto_spot', 'MEAS/USD', { spread: 0.002 }, MEASURED);
    expect(getCostProvenance('crypto_spot', 'MEAS/USD')!.spreadMeasuredAt).toBe(1_000_000);
  });

  it('retained-of-measured: a crossed book reads `retained` and keeps the ORIGINAL measurement time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000_000);
    setCostMetrics('crypto_spot', 'RET/USD', { spread: 0.002 }, MEASURED);
    vi.setSystemTime(1_060_000);
    const out = setCostMetrics('crypto_spot', 'RET/USD', { spread: -0.001 }, MEASURED);
    expect(out!.spread).toBe(0.002); // B-5.1 value behaviour unchanged
    const p = getCostProvenance('crypto_spot', 'RET/USD')!;
    expect(p.src.spread).toBe('retained');
    expect(p.spreadMeasuredAt).toBe(1_000_000); // not the retain's own time
  });

  it('retained-of-seed stays `seed_default` with no measurement time', () => {
    getOrSetCostMetrics('crypto_spot', 'RSEED/USD');
    setCostMetrics('crypto_spot', 'RSEED/USD', { spread: -0.001 }, MEASURED);
    const p = getCostProvenance('crypto_spot', 'RSEED/USD')!;
    expect(p.src.spread).toBe('seed_default');
    expect(p.spreadMeasuredAt).toBeNull();
  });

  it('retained-of-scanner-default stays `scanner_default`', () => {
    setCostMetrics('crypto_spot', 'RSCAN/USD', { spread: 0.001 }, { spread: 'scanner_default', slippage: 'default' });
    setCostMetrics('crypto_spot', 'RSCAN/USD', { spread: -0.001 }, MEASURED);
    expect(getCostProvenance('crypto_spot', 'RSCAN/USD')!.src.spread).toBe('scanner_default');
  });

  it('a retain of a retain stays `retained` with the first measurement time', () => {
    vi.useFakeTimers();
    vi.setSystemTime(2_000_000);
    setCostMetrics('crypto_spot', 'RR/USD', { spread: 0.003 }, MEASURED);
    vi.setSystemTime(2_010_000);
    setCostMetrics('crypto_spot', 'RR/USD', { spread: -0.001 }, MEASURED);
    vi.setSystemTime(2_020_000);
    setCostMetrics('crypto_spot', 'RR/USD', { spread: -0.002 }, MEASURED);
    const p = getCostProvenance('crypto_spot', 'RR/USD')!;
    expect(p.src.spread).toBe('retained');
    expect(p.spreadMeasuredAt).toBe(2_000_000);
  });

  it('seed: getOrSetCostMetrics on a miss writes `seed_default` for both fields', () => {
    const m = getOrSetCostMetrics('crypto_spot', 'SEED/USD');
    expect(m).toEqual({ slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD });
    const p = getCostProvenance('crypto_spot', 'SEED/USD')!;
    expect(p.src).toEqual({ spread: 'seed_default', slippage: 'default' });
    expect(p.spreadMeasuredAt).toBeNull();
  });

  it('an absent spread is a seed whatever the writer stated (the value falls to DEFAULT_SPREAD)', () => {
    setCostMetrics('crypto_spot', 'NOSPREAD/USD', { slippage: 0.001 }, MEASURED);
    expect(getCostMetrics('crypto_spot', 'NOSPREAD/USD')!.spread).toBe(DEFAULT_SPREAD);
    expect(getCostProvenance('crypto_spot', 'NOSPREAD/USD')!.src.spread).toBe('seed_default');
  });

  it('slippage reads `measured` only when the writer states it AND supplies a value', () => {
    setCostMetrics('crypto_spot', 'SLIP1/USD', { spread: 0.001, slippage: 0.0007 }, { spread: 'measured', slippage: 'measured' });
    expect(getCostProvenance('crypto_spot', 'SLIP1/USD')!.src.slippage).toBe('measured');
    setCostMetrics('crypto_spot', 'SLIP2/USD', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
    expect(getCostProvenance('crypto_spot', 'SLIP2/USD')!.src.slippage).toBe('default');
  });

  it('clamp flags record a value that hit MAX_COST_BOUND, per field', () => {
    const out = setCostMetrics('crypto_spot', 'CLAMP/USD', { spread: 0.5, slippage: 0.001 }, { spread: 'measured', slippage: 'measured' });
    expect(out!.spread).toBe(MAX_COST_BOUND);
    expect(getCostProvenance('crypto_spot', 'CLAMP/USD')!.clamped).toEqual({ spread: true, slippage: false });
  });

  it('uncached path (unkeyable symbol): getOrSetCostProvenance answers seed_default, cached:false', () => {
    const r = getOrSetCostProvenance('crypto_spot', 'BAD|PAIR');
    expect(r.cached).toBe(false);
    expect(r.metrics).toEqual({ slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD });
    expect(r.provenance.src).toEqual({ spread: 'seed_default', slippage: 'default' });
  });

  it('a refused (non-crypto) write leaves no mark', () => {
    expect(setCostMetrics('xstock_spot', 'AAPLx/USD', { spread: 0.001 }, MEASURED)).toBeNull();
    expect(getCostProvenance('xstock_spot', 'AAPLx/USD')).toBeNull();
  });

  it('values are unchanged by the mark: the same writes return the same CostMetrics as before', () => {
    // Positive control for "the mark changes no trading input": every value-bearing path the
    // pre-P3 tests pinned (cost_cache.test.ts, b5-amr-body.test.ts:500-514) returns the same number.
    expect(setCostMetrics('crypto_spot', 'V/USD', { spread: 0.002 }, MEASURED)).toEqual({ slippage: DEFAULT_SLIPPAGE, spread: 0.002 });
    expect(setCostMetrics('crypto_spot', 'V0/USD', { spread: 0 }, MEASURED)!.spread).toBe(0);
    expect(setCostMetrics('crypto_spot', 'VNEG/USD', { spread: -0.001 }, MEASURED)).toBeNull();
    expect(getCostMetrics('crypto_spot', 'V/USD')).toEqual({ slippage: DEFAULT_SLIPPAGE, spread: 0.002 });
  });

  it('getSpreadSourceCounts counts live entries by spread source', () => {
    setCostMetrics('crypto_spot', 'C1/USD', { spread: 0.002 }, MEASURED);
    setCostMetrics('crypto_spot', 'C2/USD', { spread: 0.001 }, { spread: 'scanner_default', slippage: 'default' });
    getOrSetCostMetrics('crypto_spot', 'C3/USD');
    setCostMetrics('crypto_spot', 'C1/USD', { spread: -0.001 }, MEASURED);
    expect(getSpreadSourceCounts()).toEqual({ measured: 0, retained: 1, scanner_default: 1, seed_default: 1 });
  });
});

describe('B-PROVENANCE-LOSS-CENSUS P3 — what each scanner states', () => {
  it('fx5: a quote with ask and bid is measured, same value as before', () => {
    expect(resolveFx5Spread({ ask: 101, bid: 100 })).toEqual({ spread: 0.01, source: 'measured' });
    expect(resolveFx5Spread({ askPrice: 101, bidPrice: 100 })).toEqual({ spread: 0.01, source: 'measured' });
  });

  it('fx5: a provided spread is measured (percentage form converted)', () => {
    expect(resolveFx5Spread({ spread: 0.002 })).toEqual({ spread: 0.002, source: 'measured' });
    expect(resolveFx5Spread({ spread: 2 })).toEqual({ spread: 0.02, source: 'measured' });
  });

  it('fx5: bidAskSpread (percent) is converted and marked measured', () => {
    expect(resolveFx5Spread({ bidAskSpread: 0.1 })).toEqual({ spread: 0.001, source: 'measured' });
  });

  it('fx5: no quote falls to its own fallback and says so', () => {
    expect(resolveFx5Spread({})).toEqual({ spread: FX5_SPREAD_FALLBACK, source: 'scanner_default' });
  });

  it('fx5: a genuine zero spread is treated as missing (#976 C-3, RECORDED not repaired — value unchanged)', () => {
    expect(resolveFx5Spread({ spread: 0 })).toEqual({ spread: FX5_SPREAD_FALLBACK, source: 'scanner_default' });
  });

  it('market-scanner: no bid ⇒ its 0 is a fallback, a bid ⇒ measured', () => {
    expect(marketScannerSpreadSource(0)).toBe('scanner_default');
    expect(marketScannerSpreadSource(-1)).toBe('scanner_default');
    expect(marketScannerSpreadSource(100)).toBe('measured');
  });
});
