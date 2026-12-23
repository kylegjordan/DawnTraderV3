/**
 * B-PAPER-LANE-PROVENANCE (row 106, #1059) — P6 tests for the paper decision-provenance record.
 *
 * What a paper signal's archive rows must carry: the bars and indicator scalars its detect received, copied by value
 * at birth, linked 1:1 to the A0 / A1 / admitted archive rows by the app-supplied archive id; and the silent drops
 * counted (P5). Pre-audit: `Claude Comms and Packages/Scope Files/B_PAPER_LANE_PROVENANCE_PRE_AUDIT.md` (P1-P6).
 *
 * Runtime here: the archiver helpers and `archiveSignalEval` (enqueue spied), the refusal-capture passthrough, the
 * hybrid carry. Source fences here: the signal orchestrator's birth and write sites, which a unit test cannot reach
 * without the whole market path (the same split `p19-b5a-reject-capture.test.ts` declares). The xStock dispatch and
 * the RTB / re-issue legs are in `b-paper-lane-provenance-xstock.test.ts` and `b-paper-lane-provenance-rtb.test.ts`.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const h = vi.hoisted(() => ({
  enqueue: vi.fn((_table: string, _row: Record<string, unknown>) => true),
  flagOn: true,
  ids: [] as number[],
}));

vi.mock('../../db.js', () => ({ db: { execute: vi.fn().mockResolvedValue({ rows: [] }) } }));
vi.mock('../../services/data-archive/archive-batch-writer.js', () => ({
  enqueueArchiveRow: (table: string, row: Record<string, unknown>) => h.enqueue(table, row),
  registerArchiveTable: vi.fn(),
  registerArchiveOutcomeListener: vi.fn(),
  getArchiveStats: () => ({}),
}));
vi.mock('../../services/data-archive/archive-config.js', () => ({
  getArchiveConfig: () => ({ signalEvalEnabled: true, signalEvalPreFilterEnabled: true }),
  provenanceCaptureEnabled: () => h.flagOn,
}));
vi.mock('../../services/data-archive/archive-id-allocator.js', () => ({
  takeArchiveId: () => h.ids.shift(),
}));
vi.mock('../../services/data-archive/decision-provenance.js', () => ({
  resolveConstantsProvenance: () => null,
  recordConstantsVersion: vi.fn(),
}));

import {
  archiveSignalEval,
  attachDecisionProvenance,
  buildBarProvenance,
  cacheCandlesToProvenanceBars,
  getProvenanceDropStats,
  patternProvenanceFor,
  provenanceForWrite,
  _resetProvenanceDropStatsForTest,
  type SignalEvalProvenanceInput,
} from '../../services/data-archive/signal-eval-archiver';
import { captureArchivedRefusal } from '../../services/data-archive/refusal-capture';
import { getHybridIntegration, type QuantSignal } from '../../services/hybrid-integration';

const ROOT = resolve(__dirname, '../../..');
const src = (rel: string) => readFileSync(resolve(ROOT, rel), 'utf-8');

/** Crypto OHLC cache candles: `time` in SECONDS, string prices — the shape `ohlcCache.getOHLCData` returns. */
const cacheCandles = () => [
  { time: 1_766_480_400, open: '100.0', high: '101.5', low: '99.5', close: '101.0', volume: '12.5' },
  { time: 1_766_484_000, open: '101.0', high: '102.0', low: '100.5', close: '101.8', volume: '9.25' },
  { time: 1_766_487_600, open: '101.8', high: '103.2', low: '101.6', close: '102.9', volume: '15' },
];
const cryptoIndicators = { vwap: 101.4, atr: 1.2, sma: 101.1, high24h: 103.2, low24h: 99.5, volume: 36.75 };

/** xStock eval-cycle bars: numeric, `timestamp` already in ms, 15-minute spacing. */
const xstockBars = () => [
  { open: 250, high: 251, low: 249.5, close: 250.5, volume: 1000, timestamp: 1_766_487_600_000 },
  { open: 250.5, high: 252, low: 250.1, close: 251.7, volume: 1400, timestamp: 1_766_488_500_000 },
  { open: 251.7, high: 252.4, low: 251.2, close: 252.2, volume: 900, timestamp: 1_766_489_400_000 },
];

const provRows = () => h.enqueue.mock.calls.filter(([t]) => t === 'signal_eval_provenance').map(([, r]) => r);
const archRows = () => h.enqueue.mock.calls.filter(([t]) => t === 'signal_eval_archive').map(([, r]) => r);

function write(provenance: SignalEvalProvenanceInput | undefined, assetClass = 'crypto_spot', mode: 'paper_sim' | 'vts' = 'paper_sim') {
  return archiveSignalEval({
    mode, symbol: assetClass === 'crypto_spot' ? 'BTC/USD' : 'TSLAx/USD', exchange: 'kraken', assetClass,
    source: 'signal-orchestrator', strategy: 'vwap_pullback', rejectStage: 'admitted', provenance,
  });
}

beforeEach(() => {
  h.enqueue.mockClear();
  h.flagOn = true;
  h.ids = [];
  _resetProvenanceDropStatsForTest();
});

describe('P1 — the crypto cache bars are converted by value, time in ms', () => {
  it('turns seconds into milliseconds and string prices into numbers', () => {
    const bars = cacheCandlesToProvenanceBars(cacheCandles())!;
    expect(bars[2]).toEqual({ open: 101.8, high: 103.2, low: 101.6, close: 102.9, volume: 15, timestamp: 1_766_487_600_000 });
  });

  it('a seconds timestamp reaching the record would fail this: the forming bar carries ms and a 3600 s interval', () => {
    const base = buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles()))!;
    expect(base.formingBar!.timestamp).toBe(1_766_487_600_000);
    expect(base.barIntervalSec).toBe(3600);
    // Control: the unconverted seconds value is three orders of magnitude off.
    expect(base.formingBar!.timestamp).not.toBe(1_766_487_600);
  });

  it('no candles ⇒ no bars ⇒ no base', () => {
    expect(cacheCandlesToProvenanceBars([])).toBeUndefined();
    expect(cacheCandlesToProvenanceBars(undefined)).toBeUndefined();
  });
});

describe('P1/P2 — the stamp is a copy, never a shared reference, and never named ohlcData', () => {
  it('a change to the source bars or the base after birth does not reach the signal\'s record', () => {
    const candles = cacheCandles();
    const base = buildBarProvenance(cacheCandlesToProvenanceBars(candles), undefined, undefined, { atr: 1.2 })!;
    const signal: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    attachDecisionProvenance(signal, base);
    candles[2].close = '999';
    base.formingBar!.close = 999;
    base.indicators!.atr = 99;
    expect(signal.decisionProvenance!.formingBar!.close).toBe(102.9);
    expect(signal.decisionProvenance!.indicators!.atr).toBe(1.2);
  });

  it('two signals from one base do not share nested objects', () => {
    const base = buildBarProvenance(xstockBars(), undefined, undefined, { vwap: 251 })!;
    const a: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    const b: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    attachDecisionProvenance(a, base);
    attachDecisionProvenance(b, base);
    a.decisionProvenance!.formingBar!.close = 1;
    expect(b.decisionProvenance!.formingBar!.close).toBe(252.2);
  });

  it('the carrier key is decisionProvenance; no ohlcData key appears (F-3: it would wake four modulators)', () => {
    const signal: Record<string, unknown> = {};
    attachDecisionProvenance(signal, buildBarProvenance(xstockBars())!);
    expect(Object.keys(signal)).toEqual(['decisionProvenance']);
    expect(JSON.stringify(signal)).not.toContain('ohlcData');
  });

  it('no base ⇒ the signal is left unstamped', () => {
    const signal: Record<string, unknown> = {};
    attachDecisionProvenance(signal, undefined);
    expect(signal).toEqual({});
  });
});

describe('P3 — each stage writes the decision inputs with its own levels; equal to the detect inputs, per class', () => {
  it.each([
    ['crypto_spot', () => cacheCandlesToProvenanceBars(cacheCandles())!, cryptoIndicators, 3600],
    ['xstock_spot', () => xstockBars(), { vwap: 251, atr: 0.8, sma: 250.9, high24h: 252.4, low24h: 249.5, volume: 3300 }, 900],
  ] as const)('%s: the provenance row equals the bars and indicators the detect received', (cls, bars, ind, interval) => {
    const detectBars = bars();
    const base = buildBarProvenance(detectBars, undefined, undefined, {
      vwap: ind.vwap, atr: ind.atr, sma: ind.sma, high24h: ind.high24h, low24h: ind.low24h, currentVolume: ind.volume,
    });
    const signal: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    attachDecisionProvenance(signal, base);
    h.ids = [777];
    expect(write(provenanceForWrite(signal.decisionProvenance, 'paper_sim', cls, 95, 110), cls)).toBe('enqueued');
    const [arch] = archRows();
    const [row] = provRows();
    expect(arch.id).toBe(777);
    expect(row.archive_id).toBe(777);
    const last = detectBars[detectBars.length - 1];
    expect(row).toMatchObject({
      forming_open: last.open, forming_high: last.high, forming_low: last.low, forming_close: last.close,
      forming_volume: last.volume, forming_bar_ts: last.timestamp, bar_interval_sec: interval,
      settled_bar_count: detectBars.length - 1,
      ind_vwap: ind.vwap, ind_atr: ind.atr, ind_sma: ind.sma, ind_high24h: ind.high24h, ind_low24h: ind.low24h,
      ind_current_volume: ind.volume,
      resolved_stop_price: 95, resolved_target_price: 110,
    });
    // The settled-window hash covers the settled bars only, and changes if a settled bar changes.
    expect(row.settled_window_hash).toBe(base!.settledWindowHash);
    const altered = bars();
    altered[0].close += 0.01;
    expect(buildBarProvenance(altered)!.settledWindowHash).not.toBe(row.settled_window_hash);
  });

  it('the write adds the stage\'s levels without changing the signal\'s own record', () => {
    const signal: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    attachDecisionProvenance(signal, buildBarProvenance(xstockBars()));
    const w = provenanceForWrite(signal.decisionProvenance, 'paper_sim', 'xstock_spot', 1, 2)!;
    expect(w.resolvedStopPrice).toBe(1);
    expect(signal.decisionProvenance!.resolvedStopPrice).toBeUndefined();
  });
});

describe('P5 — the silent drops are counted, keyed by run mode and asset class', () => {
  it('no provenance at a paper write site counts no_bars', () => {
    expect(provenanceForWrite(undefined, 'paper_sim', 'crypto_spot', 1, 2)).toBeUndefined();
    expect(getProvenanceDropStats()['paper_sim/crypto_spot'].no_bars).toBe(1);
  });

  it('flag off (or config not loaded — it fails closed) counts flag_off_or_unloaded and writes no provenance row', () => {
    h.flagOn = false;
    h.ids = [1];
    write(buildBarProvenance(xstockBars()), 'xstock_spot');
    expect(provRows()).toHaveLength(0);
    expect(getProvenanceDropStats()['paper_sim/xstock_spot'].flag_off_or_unloaded).toBe(1);
    // Positive control: the same write with the flag on writes the row and counts nothing.
    h.flagOn = true;
    h.ids = [2];
    write(buildBarProvenance(xstockBars()), 'xstock_spot');
    expect(provRows()).toHaveLength(1);
    expect(getProvenanceDropStats()['paper_sim/xstock_spot'].flag_off_or_unloaded).toBe(1);
  });

  it('an empty id block counts allocator_empty; the base row is still written', () => {
    h.ids = [];
    write(buildBarProvenance(xstockBars()), 'xstock_spot');
    expect(archRows()).toHaveLength(1);
    expect(archRows()[0].id).toBeUndefined();
    expect(provRows()).toHaveLength(0);
    expect(getProvenanceDropStats()['paper_sim/xstock_spot'].allocator_empty).toBe(1);
  });

  it('a row that never offered provenance is not a drop', () => {
    write(undefined);
    expect(getProvenanceDropStats()).toEqual({});
  });

  it('VTS drops land under vts/, never inside the paper figures', () => {
    h.flagOn = false;
    write(buildBarProvenance(xstockBars()), 'crypto_spot', 'vts');
    const stats = getProvenanceDropStats();
    expect(stats['vts/crypto_spot'].flag_off_or_unloaded).toBe(1);
    expect(stats['paper_sim/crypto_spot']).toBeUndefined();
  });
});

describe('P1 — the pattern input is recorded on the archive row, and a pattern on other bars is counted', () => {
  it('a 1h pattern on a 1h record: bars captured, written to features.provenance_pattern', () => {
    const signal: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    const base = buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles()))!;
    attachDecisionProvenance(signal, base, patternProvenanceFor(
      { pattern: 'MORNING_STAR', strength: 0.8, metadata: { timeframe: '1h' } }, base));
    h.ids = [5];
    write(provenanceForWrite(signal.decisionProvenance, 'paper_sim', 'crypto_spot', 1, 2));
    expect((archRows()[0].features as any).provenance_pattern).toEqual(
      { timeframe: '1h', type: 'MORNING_STAR', strength: 0.8, barsCaptured: true });
    expect(getProvenanceDropStats()['paper_sim/crypto_spot']).toBeUndefined();
  });

  it('a 15m cascade pattern on a 1h record: not captured, counted pattern_bars_not_captured', () => {
    const base = buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles()))!;
    const p = patternProvenanceFor({ pattern: 'PINBAR', strength: 0.7, metadata: { timeframe: '15m' } }, base)!;
    expect(p.barsCaptured).toBe(false);
    const signal: { decisionProvenance?: SignalEvalProvenanceInput } = {};
    attachDecisionProvenance(signal, base, p);
    h.ids = [6];
    write(provenanceForWrite(signal.decisionProvenance, 'paper_sim', 'crypto_spot', 1, 2));
    expect(getProvenanceDropStats()['paper_sim/crypto_spot'].pattern_bars_not_captured).toBe(1);
  });

  it('an untagged timeframe cannot be shown to match, so it reads not captured — unless found on these very bars', () => {
    expect(patternProvenanceFor({ pattern: 'X', strength: 0.5 }, { barIntervalSec: 3600, barIntervalDerived: true })!.barsCaptured).toBe(false);
    expect(patternProvenanceFor({ pattern: 'X', strength: 0.5 }, { barIntervalSec: 3600, barIntervalDerived: true }, true)!.barsCaptured).toBe(true);
  });

  it('a FALLBACK interval (bar times missing) never shows a pattern captured, though 900 equals 15m (Step-4 C-1)', () => {
    const untimed = cacheCandlesToProvenanceBars(cacheCandles()).map(b => ({ ...b, timestamp: NaN }));
    const base = buildBarProvenance(untimed)!;
    expect(base.barIntervalSec).toBe(900);
    expect(base.barIntervalDerived).toBe(false);
    expect(patternProvenanceFor({ pattern: 'PINBAR', strength: 0.7, metadata: { timeframe: '15m' } }, base)!.barsCaptured).toBe(false);
    // Control: the same 15m tag against a DERIVED 900 s interval is captured.
    expect(patternProvenanceFor({ pattern: 'PINBAR', strength: 0.7, metadata: { timeframe: '15m' } },
      { barIntervalSec: 900, barIntervalDerived: true })!.barsCaptured).toBe(true);
    // And a record with derived times says so.
    expect(buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles()))!.barIntervalDerived).toBe(true);
  });

  it('no pattern written ⇒ no provenance_pattern key', () => {
    h.ids = [7];
    write(buildBarProvenance(xstockBars()), 'xstock_spot');
    expect(archRows()[0].features).not.toHaveProperty('provenance_pattern');
  });
});

describe('P3 — A0/A1 go through refusal capture, which passes the provenance through unchanged', () => {
  it('a refusal with provenance writes its linked provenance row; the refusal record is unchanged', () => {
    h.ids = [900];
    const status = captureArchivedRefusal({
      site: 'A1', signalId: 'BTCUSD-vwap-1', mode: 'paper_sim', symbol: 'BTC/USD', exchange: 'kraken',
      assetClass: 'crypto_spot', source: 'signal-orchestrator', strategy: 'vwap_pullback', rejectStage: 'sqe',
      reason: 'below floor',
      provenance: provenanceForWrite(
        buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles())), 'paper_sim', 'crypto_spot', 98, 104),
    });
    expect(status).toBe('enqueued');
    expect((archRows()[0].gate_decision as any).signalId).toBe('BTCUSD-vwap-1');
    expect(provRows()[0]).toMatchObject({ archive_id: 900, resolved_stop_price: 98, resolved_target_price: 104 });
  });
});

describe('P1 — the hybrid carries its quant parent\'s record and returns the matched pattern\'s timeframe', () => {
  it('detectConfluence returns patternTimeframe and the parent decisionProvenance via ...q', () => {
    const decisionProvenance = buildBarProvenance(cacheCandlesToProvenanceBars(cacheCandles()))!;
    const q: QuantSignal = {
      symbol: 'BTC/USD', strategy: 'vwap_pullback', entryPrice: 100, stopPrice: 98, targetPrice: 104,
      confidence: 0.95, direction: 'BUY', timestamp: 1_766_487_600_000, expectancy: 0.95, decisionProvenance,
    };
    const [hybrid] = getHybridIntegration().detectConfluence([q], [{
      symbol: 'BTC/USD', direction: 'BUY', pattern: 'ENGULFING', strength: 0.95, predictiveConfidence: 0.95,
      timestamp: 1_766_487_600_000, metadata: { timeframe: '1h' },
    } as any]);
    expect(hybrid, 'the fixture must clear the confluence floor').toBeDefined();
    expect(hybrid.patternTimeframe).toBe('1h');
    expect(hybrid.decisionProvenance).toBe(decisionProvenance);
  });
});

describe('source fences — the signal orchestrator birth and write sites (a unit test cannot drive the market path)', () => {
  const orch = src('server/services/signal-orchestrator.ts');
  const strip = (s: string) => s.replace(/^\s*\/\/.*$/gm, '');

  it('every quant/pattern detect birth in evaluateSymbol is stamped on the next line', () => {
    // B-ORCH-BAR-TIME (row 99c): the detect block now opens at the converted-series line that replaced the `ohlcAsAny` cast.
    const start = orch.indexOf('const detectBars = ohlcSeriesAsDetectBars(ohlcData);');
    expect(start).toBeGreaterThan(0);
    const end = orch.indexOf('console.log(`[12.3.2][EVAL]', start);
    const block = orch.slice(start, end).split('\n');
    const births = block.map((l, i) => [l.trim(), i] as const).filter(([l]) => l === 'rawSignal.symbol = symbol;');
    expect(births.length).toBe(18);
    for (const [, i] of births) expect(block[i + 1].trim()).toMatch(/^stampProvenance\(rawSignal(, '\w+')?\);$/);
  });

  it('every pattern-input detector records the pattern it took (keys derived from the callers, Step-4 C-2)', () => {
    // Derived from the source, not listed: a new or unmapped caller (strong_bull_trend has no STRATEGY_PATTERN_MAP entry)
    // cannot drop out of the fence by being left off a hand-kept list.
    const keys = [...orch.matchAll(/buildPatternInputForStrategy\('(\w+)'\)/g)].map(m => m[1]);
    expect(keys).toHaveLength(9);
    expect(keys).toContain('strong_bull_trend');
    for (const k of keys) expect(orch).toContain(`stampProvenance(rawSignal, '${k}');`);
  });

  it('A0 and A1 write the native levels; admitted writes the gated target', () => {
    const code = strip(orch);
    expect(code).toContain("provenanceForWrite(rawSignal.decisionProvenance, tradingModeToRunMode(this.mode), sizingContext.assetClass, rawSignal.stopPrice, rawSignal.targetPrice)");
    expect(code).toContain("provenanceForWrite(rawSignal.decisionProvenance, tradingModeToRunMode(this.mode), sqeAssetClass, rawSignal.stopPrice, rawSignal.targetPrice)");
    expect(code).toContain("provenanceForWrite(rawSignal.decisionProvenance, tradingModeToRunMode(this.mode), sizingContext.assetClass, rawSignal.stopPrice, _b2Target)");
    expect(code.match(/provenanceForWrite\(/g)).toHaveLength(3);
  });

  it('the orchestrator admitted row carries this birth\'s id at the top of gateDecision', () => {
    const at = strip(orch).indexOf("gate: 'admitted',");
    expect(strip(orch).slice(at, at + 400)).toMatch(/path: 'active-signal-orchestrator',\s*signalId,/);
  });

  it('nothing in the orchestrator writes an ohlcData field onto a signal (F-3)', () => {
    const code = strip(orch);
    expect(code).not.toMatch(/rawSignal\)?\.ohlcData\s*=/);
    expect(code).not.toMatch(/\(rawSignal as any\)\.ohlcData\s*=/);
    // The one `ohlcData:` key is the higher-timeframe call's argument object inside a modulator, not a signal.
    expect(code.match(/\bohlcData:/g) ?? []).toHaveLength(1);
  });

  it('the pattern-pool birth and the hybrid are stamped', () => {
    expect(orch).toContain('attachDecisionProvenance(rawSignal, poolProvBase, patternProvenanceFor(patternSig, poolProvBase, true));');
    expect(orch).toContain('decisionProvenance: s.decisionProvenance,');
    expect(orch).toMatch(/attachDecisionProvenance\(\s*rawHybridSignal,\s*hybrid\.decisionProvenance,/);
  });
});
