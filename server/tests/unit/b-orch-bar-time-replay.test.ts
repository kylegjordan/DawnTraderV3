/**
 * B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — the replay (pre-audit §7.3, P7).
 *
 * Captured Kraken 1h cache bars (`fixtures/b-orch-bar-time/kraken-ohlc-1h.json`, three pairs) are fed to every crypto
 * detect the signal orchestrator dispatches (S:3199-3670) twice: RAW, as the old `ohlcAsAny` cast handed them (string
 * prices, `time` in seconds, no `timestamp`), and CONVERTED, as `ohlcSeriesAsDetectBars(toOHLCSeries(...))` hands them
 * now. Same indicators, same pattern input, same settings on both arms. Claim: every detect's output (signal or decline
 * reason or thrown error) is identical, EXCEPT `abcd_long`, which compares bar times (F-1) and is the batch's intended
 * change. Also: the row 106 provenance record is identical (F-10).
 *
 * ORB is not replayed: the orchestrator calls it only for `xstock_spot` (S:3693), whose bars never pass this converter.
 * Settings come from the CI database (`prefetchModule`, the b63 precedent), so this file needs CI's Postgres.
 */
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../services/system-alerts.js', () => ({ addAlert: async () => ({}) }));
vi.mock('../../core/calculations/expectancy.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../core/calculations/expectancy.js')>();
  return { ...actual, getPerClassTargetGate: () => ({ minRR: 0, reachAtrMax: 1e9 }) };
});

import { StrategyEngine, type TechnicalIndicators } from '../../services/strategy-engine';
import { prefetchModule } from '../../services/module-constants-service.js';
import { getNullReason, resetNullReason } from '../../utils/null-reason-tracker.js';
import { toOHLCSeries, ohlcSeriesAsDetectBars } from '../../services/ohlc-bars.js';
import type { KrakenCacheBar } from '../../services/ohlc-cache.js';
import { buildBarProvenance, cacheCandlesToProvenanceBars } from '../../services/data-archive/signal-eval-archiver.js';
import type { OHLCData } from '../../types/market-regime.types.js';
import type { PatternInput } from '../../strategies/strategy-helpers.js';
import type { PriceData, TradingSettings } from '@shared/schema';

const MODULES = [
  'strategy.abcd_long', 'strategy.adaptive_flow', 'strategy.breakout', 'strategy.defensive_hedge', 'strategy.dhma',
  'strategy.inside_bar_reversal', 'strategy.mean_reversion', 'strategy.morning_star', 'strategy.pivot_shift',
  'strategy.range_trade', 'strategy.reverse_impulse', 'strategy.sma_trend_ride', 'strategy.strong_bull_trend',
  'strategy.support_bounce', 'strategy.volatility_edge', 'strategy.vwap_bounce', 'strategy.vwap_pullback',
  'strategy_dbs_routing_guards', 'directional_integrity', 'expectancy_gates', 'expectancy_kernel', 'roi_gating',
];
beforeAll(async () => {
  for (const m of MODULES) await prefetchModule(m);
}, 60_000);

const fixture = JSON.parse(readFileSync(join(__dirname, '../fixtures/b-orch-bar-time/kraken-ohlc-1h.json'), 'utf8'));
const PAIRS = Object.keys(fixture.bars) as string[];
const settings = {} as TradingSettings;

// STRATEGY_PATTERN_MAP (S:3435), so each pattern detect sees the pattern it is routed in production.
const PATTERN_OF: Record<string, string> = {
  morning_star: 'MORNING_STAR', inside_bar_reversal: 'INSIDE_BAR', support_bounce: 'PINBAR', pivot_shift: 'MORNING_STAR',
  reverse_impulse: 'PINBAR', defensive_hedge: 'ENGULFING', adaptive_flow: 'MORNING_STAR', volatility_edge: 'ABCD',
  strong_bull_trend: 'MORNING_STAR',
};

function indicatorsFrom(s: OHLCData[]): TechnicalIndicators {
  const last = s[s.length - 1];
  const tail24 = s.slice(-24), tail20 = s.slice(-20), tail14 = s.slice(-15);
  let tr = 0;
  for (let i = 1; i < tail14.length; i++) {
    const p = tail14[i - 1].close, b = tail14[i];
    tr += Math.max(b.high - b.low, Math.abs(b.high - p), Math.abs(b.low - p));
  }
  return {
    vwap: last.vwap ?? last.close,
    sma: tail20.reduce((a, b) => a + b.close, 0) / tail20.length,
    currentPrice: last.close,
    volume: last.volume,
    high24h: Math.max(...tail24.map((b) => b.high)),
    low24h: Math.min(...tail24.map((b) => b.low)),
    atr: tr / (tail14.length - 1),
    dbsScore: 0.4, dbsCategory: 'UP_MODERATE', dbsSlope: 0.05,
  };
}
function patternFor(key: string, s: OHLCData[]): PatternInput | null {
  const p = PATTERN_OF[key];
  if (!p) return null;
  const prev = s[s.length - 2], last = s[s.length - 1];
  return { pattern: p, direction: 'BUY', strength: 0.8, metadata: {
    parentHigh: prev.high, parentLow: prev.low, compressionRatio: 0.5, pinbarLow: last.low, engulfingLow: last.low,
  } };
}

type Detect = (bars: PriceData[], ind: TechnicalIndicators, pat: (k: string) => PatternInput | null, btc: PriceData[]) => unknown;
const E = () => new StrategyEngine();
const DETECTS: Array<[string, Detect]> = [
  ['vwap_pullback', (b, i) => E().detectVWAPPullback(i, settings, b, 'crypto_spot')],
  ['abcd_long', (b) => E().detectABCDLong(b, settings, 'crypto_spot')],
  ['sma_trend_ride', (b, i) => E().detectSMATrendRide(i, b, settings, 'crypto_spot')],
  ['breakout', (b) => E().detectBreakout(b, {}, 'crypto_spot')],
  ['mean_reversion', (b, i) => E().detectMeanReversion(i, b, {}, 'crypto_spot')],
  ['range_trade', (b) => E().detectRangeTrading(b, {}, 'crypto_spot')],
  ['vwap_bounce', (b, i) => E().detectVWAPBounce(i, b, {}, 'crypto_spot')],
  ['dhma', (b, i) => E().detectDHMA(i, b, {}, 'crypto_spot')],
  ['morning_star', (b, i, p) => E().detectMorningStar(i, b, p('morning_star'), 'crypto_spot')],
  ['inside_bar_reversal', (b, i, p) => E().detectInsideBarReversal(i, b, p('inside_bar_reversal'), 'crypto_spot')],
  ['support_bounce', (b, i, p) => E().detectSupportBounce(i, b, p('support_bounce'), 'crypto_spot')],
  ['pivot_shift', (b, i, p) => E().detectPivotShift(i, b, p('pivot_shift'), 'crypto_spot')],
  ['reverse_impulse', (b, i, p) => E().detectReverseImpulse(i, b, p('reverse_impulse'), 'crypto_spot')],
  ['defensive_hedge', (b, i, p, btc) => E().detectDefensiveHedge(i, b, p('defensive_hedge'), btc, 'crypto_spot')],
  ['adaptive_flow', (b, i, p) => E().detectAdaptiveFlow(i, b, p('adaptive_flow'), 'crypto_spot')],
  ['volatility_edge', (b, i, p) => E().detectVolatilityEdge(i, b, p('volatility_edge'), 'crypto_spot')],
  ['strong_bull_trend', (b, i, p) => E().detectStrongBullTrend(i, b, p('strong_bull_trend'), 'crypto_spot')],
];

function outcome(run: () => unknown): string {
  resetNullReason();
  try {
    const sig = run();
    return JSON.stringify(sig ? { sig } : { reason: getNullReason() });
  } catch (e) {
    return JSON.stringify({ threw: (e as Error).message });
  }
}

describe('replay: every crypto detect, raw cache bars versus converted, over captured history', () => {
  const differs: Record<string, number> = {};
  const signals: Record<string, number> = {};
  const threw: Record<string, number> = {};
  const abcdRawPastB: string[] = [];
  let abcdConvPastB = 0, windows = 0;

  beforeAll(() => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const btcRaw: KrakenCacheBar[] = fixture.bars.XXBTZUSD;
    for (const pair of PAIRS) {
      const all: KrakenCacheBar[] = fixture.bars[pair];
      for (let end = 120; end <= all.length; end += 6) {
        const raw = all.slice(Math.max(0, end - 300), end);
        const btcSlice = btcRaw.slice(0, btcRaw.length - (all.length - end));
        const conv = toOHLCSeries(raw, { site: 'orchestrator_quant_loop', symbol: pair, interval: 60 });
        const btcConv = toOHLCSeries(btcSlice, { site: 'vts_btc_reference', symbol: 'XXBTZUSD', interval: 60 });
        if (!conv.ok || !btcConv.ok) throw new Error(`fixture refused at ${pair}:${end}`);
        windows++;
        const ind = indicatorsFrom(conv.series);
        const pat = (k: string) => patternFor(k, conv.series);
        const rawBars = raw as unknown as PriceData[];
        const convBars = ohlcSeriesAsDetectBars(conv.series);
        const btcRawBars = btcSlice as unknown as PriceData[];
        const btcConvBars = ohlcSeriesAsDetectBars(btcConv.series);
        for (const [key, fn] of DETECTS) {
          const a = outcome(() => fn(rawBars, ind, pat, btcRawBars));
          const b = outcome(() => fn(convBars, ind, pat, btcConvBars));
          if (a !== b) differs[key] = (differs[key] ?? 0) + 1;
          if (b.startsWith('{"sig"')) signals[key] = (signals[key] ?? 0) + 1;
          if (b.startsWith('{"threw"')) threw[key] = (threw[key] ?? 0) + 1;
          if (key === 'abcd_long') {
            const ra = JSON.parse(a).reason, rb = JSON.parse(b).reason;
            if (!['abcd_a_point_not_found', 'abcd_b_point_not_found', 'insufficient_data'].includes(ra)) abcdRawPastB.push(`${pair}:${end}:${a}`);
            if (!['abcd_a_point_not_found', 'abcd_b_point_not_found', 'insufficient_data'].includes(rb)) abcdConvPastB++;
          }
        }
      }
    }
    logSpy.mockRestore();
    warnSpy.mockRestore();
    // eslint-disable-next-line no-console
    console.info('[B-ORCH-BAR-TIME][replay]', JSON.stringify({ windows, differs, signals, threw, abcdConvPastB }));
  }, 300_000);

  it('CONTROL: the replay ran over many windows and did not merely compare thrown errors', () => {
    expect(windows).toBeGreaterThan(100);
    // no detect threw on the converted arm: an outcome that is an error on both arms would compare equal and prove nothing
    expect(threw).toEqual({});
    // at least three different detects emitted a signal on the converted arm, so equality covers emitting paths too
    expect(Object.keys(signals).length).toBeGreaterThanOrEqual(3);
  });

  it('every detect except abcd_long returns the identical outcome on raw and converted bars', () => {
    const { abcd_long: _abcd, ...rest } = differs;
    expect(rest).toEqual({});
  });

  it('abcd_long: the raw cast never gets past B (F-1); the converted series does', () => {
    expect(abcdRawPastB).toEqual([]);
    expect(abcdConvPastB).toBeGreaterThan(0);
  });
});

describe('the row 106 provenance record is identical on raw and converted bars (F-10)', () => {
  it('buildBarProvenance over cacheCandlesToProvenanceBars gives the same record for both inputs', () => {
    for (const pair of PAIRS) {
      const raw: KrakenCacheBar[] = fixture.bars[pair];
      const conv = toOHLCSeries(raw, { site: 'orchestrator_quant_loop', symbol: pair, interval: 60 });
      if (!conv.ok) throw new Error('fixture refused');
      const a = buildBarProvenance(cacheCandlesToProvenanceBars(raw), 100, 110);
      const b = buildBarProvenance(cacheCandlesToProvenanceBars(conv.series), 100, 110);
      expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    }
  });
});
