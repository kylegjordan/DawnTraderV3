/**
 * B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — the two decisions the bar-time fault changed, proved DB-free.
 *
 * OBJ-2 (pre-audit §5.5, §7.3): ABCD Long on cache-shaped bars, converted, reaches C and emits; its A, B and C times
 *   are the venue times × 1000. Negatives land under their own reasons (A, B, C, then price_position). The raw cache
 *   bars (the old `ohlcAsAny` input: no `timestamp`) decline at B — the F-1 reproduction.
 * OBJ-4 (§7.4): a first regime-phase observation fed converted history derives its age from the bars (boundary-found
 *   or window-cap, never `0 (history-cap)`); positive control: the same bars stamped "now" reproduce the signature.
 * The hybrid clock (§7.3, S:3734): pinned at source — the pattern candles are the converted series and the clock reads
 *   their last timestamp; the converter test pins that value as the last bar's time × 1000.
 *
 * ABCD's levers are the seeded `strategy.abcd_long` rows (2026-04-22b seed + b72-2 sweep), loaded with the test-only
 * cache seed so this file needs no database.
 */
import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../services/system-alerts.js', () => ({ addAlert: async () => ({}) }));
// The shared reward-to-risk guard reads a per-class gate from the database; neutralise it (the b63 precedent) so this
// file tests the structure points, not the guard.
vi.mock('../../core/calculations/expectancy.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../core/calculations/expectancy.js')>();
  return { ...actual, getPerClassTargetGate: () => ({ minRR: 0, reachAtrMax: 1e9 }) };
});

import { StrategyEngine } from '../../services/strategy-engine';
import { _seedModuleCacheForTests } from '../../services/module-constants-service.js';
import { getNullReason, resetNullReason } from '../../utils/null-reason-tracker.js';
import { toOHLCSeries, ohlcSeriesAsDetectBars } from '../../services/ohlc-bars.js';
import type { KrakenCacheBar } from '../../services/ohlc-cache.js';
import { regimePhaseStore, type BackfillContext } from '../../core/metrics/regime-phase';
import { calculatePairRegime, DEFAULT_REGIME_CONFIG } from '../../core/metrics/market-regime';
import type { PriceData, TradingSettings } from '@shared/schema';

const ABCD_SEED: Array<[string, number | string]> = [
  ['min_consolidation_bars_default', 10], ['breakout_threshold_pct_default', 1.5], ['volume_multiplier_default', 1.5],
  ['exit_type_default', 'target'], ['target_percent_default', 3.0], ['trailing_stop_pct_default', 2.0],
  ['a_point_search_window', 10], ['b_point_search_start', 5], ['b_point_search_end', 15],
  ['entry_atr_buffer', 0.3], ['stop_atr_buffer', 0.5], ['trailing_target_r_multiple', 2], ['base_confidence', 0.75],
];
beforeAll(() => {
  _seedModuleCacheForTests('strategy.abcd_long', ABCD_SEED.map(([constantName, value]) => ({
    moduleName: 'strategy.abcd_long', constantName, exchange: '*', assetClass: '*', strategy: 'abcd_long', regime: '*',
    value, updatedAt: new Date(), updatedBy: null,
  })) as any);
});

const T0 = 1_766_448_000; // epoch SECONDS
const settings = {} as TradingSettings;

/** 20 calm cache bars (strings, `time` in seconds), then the caller shapes the structure points. */
function calm(n = 20): KrakenCacheBar[] {
  return Array.from({ length: n }, (_, i) => ({
    time: T0 + i * 3600, open: '100', high: '100.5', low: '99.5', close: '100.2', vwap: '100', volume: '1000', count: 10,
  }));
}
/** A complete A-B-C-D: A = max volume at r2, B = lowest low at r7, C = first higher low after B (r10), D = breakout. */
function abcdBars(): KrakenCacheBar[] {
  const b = calm();
  b[2] = { ...b[2], volume: '5000', high: '103' };
  b[7] = { ...b[7], low: '97' };
  b[19] = { ...b[19], open: '101', high: '103.3', low: '100.8', close: '103', volume: '6000' };
  return b;
}
function convert(bars: KrakenCacheBar[]): PriceData[] {
  const r = toOHLCSeries(bars, { site: 'orchestrator_quant_loop', symbol: 'TEST/USD', interval: 60 });
  if (!r.ok) throw new Error('unexpected refusal');
  return ohlcSeriesAsDetectBars(r.series);
}
function runABCD(bars: PriceData[]) {
  resetNullReason();
  const sig = new StrategyEngine().detectABCDLong(bars, settings, 'crypto_spot');
  return { sig, reason: sig ? null : getNullReason() };
}

describe('OBJ-2 — ABCD Long on converted cache bars', () => {
  beforeEach(() => { vi.spyOn(console, 'log').mockImplementation(() => {}); });

  it('reaches C and emits; A, B and C times are the venue times × 1000 and increase in ms', () => {
    const src = abcdBars();
    const { sig, reason } = runABCD(convert(src));
    expect(reason).toBeNull();
    expect(sig?.strategy).toBe('abcd_long');
    const m = sig!.metadata as any;
    expect(m.aPoint.time).toBe(src[2].time * 1000);
    expect(m.bPoint.time).toBe(src[7].time * 1000);
    expect(m.cPoint.time).toBe(src[10].time * 1000);
    expect(m.aPoint.time).toBeLessThan(m.bPoint.time);
    expect(m.bPoint.time).toBeLessThan(m.cPoint.time);
  });

  it('F-1 reproduction: the same bars RAW (the old cast, no `timestamp`) decline at B', () => {
    expect(runABCD(abcdBars() as unknown as PriceData[]).reason).toBe('abcd_b_point_not_found');
  });

  it('negative at A: no bar in the A window carries volume → abcd_a_point_not_found', () => {
    const b = abcdBars().map((x, i) => (i < 10 ? { ...x, volume: '0' } : x));
    expect(runABCD(convert(b)).reason).toBe('abcd_a_point_not_found');
  });

  it('negative at B: every bar at one readable time (nothing after A) → abcd_b_point_not_found', () => {
    const b = abcdBars().map((x) => ({ ...x, time: T0 }));
    expect(runABCD(convert(b)).reason).toBe('abcd_b_point_not_found');
  });

  it('negative at C: no higher low after B → abcd_c_point_not_found', () => {
    const b = abcdBars();
    b[7] = { ...b[7], low: '99.5' };
    b[14] = { ...b[14], low: '97' }; // B moves to r14
    for (let i = 15; i < 20; i++) b[i] = { ...b[i], low: '96' }; // nothing after B is higher
    expect(runABCD(convert(b)).reason).toBe('abcd_c_point_not_found');
  });

  it('price_position: a zero vwap is now absent (F-9 behaviour change), so ABCD declines at the VWAP test', () => {
    const b = abcdBars();
    b[19] = { ...b[19], vwap: '0.0' };
    expect(runABCD(convert(b)).reason).toBe('price_position');
  });
});

describe('OBJ-4 — the regime-phase backfill on converted history (720 captured BTC 1h bars)', () => {
  const fixture = JSON.parse(readFileSync(join(__dirname, '../fixtures/b-orch-bar-time/kraken-ohlc-1h.json'), 'utf8'));
  const raw: KrakenCacheBar[] = fixture.bars.XXBTZUSD;
  const r = toOHLCSeries(raw, { site: 'orchestrator_quant_loop', symbol: 'XXBTZUSD', interval: 60 });
  if (!r.ok) throw new Error('fixture refused');
  const series = r.series;
  const now = series[series.length - 1].timestamp + 30 * 60 * 1000; // half an hour after the last bar opened
  const currentRegime = calculatePairRegime(series, 0.5, 0, 1.0, DEFAULT_REGIME_CONFIG, 'crypto_spot').regime;

  function backfillLine(ohlcData: typeof series): string {
    regimePhaseStore.clear();
    const lines: string[] = [];
    const spy = vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { lines.push(a.join(' ')); });
    const ctx: BackfillContext = { ohlcData, dbsScore: 0.5, regimeConfig: DEFAULT_REGIME_CONFIG };
    regimePhaseStore.tick('crypto_spot', 'BTC/USD', currentRegime, now, ctx);
    spy.mockRestore();
    const hit = lines.filter((l) => l.includes('[regime-phase][backfill] applied'));
    expect(hit).toHaveLength(1);
    return hit[0];
  }

  it('the fixture is the cache shape: 720 bars, integer epoch-second times', () => {
    expect(raw).toHaveLength(720);
    expect(raw.every((b) => Number.isInteger(b.time) && b.time > 1e9 && b.time < 1e10)).toBe(true);
  });

  it('a first observation derives its age from the bars — boundary-found or window-cap, never 0 (history-cap)', () => {
    const line = backfillLine(series);
    expect(line).toMatch(/\((boundary-found|window-cap)\)/);
    expect(line).not.toMatch(/age_minutes=0 \(history-cap\)/);
  });

  it('POSITIVE CONTROL: the same bars stamped "now" (the deleted Date.now() map) reproduce age_minutes=0 (history-cap)', () => {
    const line = backfillLine(series.map((b) => ({ ...b, timestamp: now })));
    expect(line).toMatch(/age_minutes=0 \(history-cap\)/);
  });
});

describe('the hybrid clock reads the converted series (S:3374-3383, S:3734)', () => {
  const src = readFileSync(join(__dirname, '../../services/signal-orchestrator.ts'), 'utf8');
  it('the quant loop converts once at the fetch, and the pattern candles take the series time unchanged', () => {
    expect(src).toMatch(/const ohlcConverted = toOHLCSeries\(ohlcResponse\.ohlc \?\? \[\], \{ site: 'orchestrator_quant_loop'/);
    expect(src).toMatch(/const candles: Candle\[\] = ohlcData\.map\(\(b\) => \(\{\s*timestamp: b\.timestamp,/);
    expect(src).toMatch(/const latestCandleTimestamp = candles\.length > 0 \? candles\[candles\.length - 1\]\.timestamp : Date\.now\(\);/);
  });
  it('no orchestrator path still reads the absent cache-bar `timestamp` or casts the raw cache bars', () => {
    expect(src).not.toMatch(/ohlcAsAny/);
    expect(src).not.toMatch(/c\.timestamp \|\| Date\.now\(\)/);
  });
});
