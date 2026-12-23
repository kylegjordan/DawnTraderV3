import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  BAR_MS, EXCURSION_BASIS, EXCURSION_HORIZON_HOURS, EXCURSION_REFUSALS, EXCURSION_R_GRID, barThroughLimitFillMs,
  computeExcursion, enumPopulation, firstPassage, gridKey, inUsRegularSession,
  type ComputeInput, type ExcursionBar, type SnapStats,
} from '../../services/excursion/excursion-compute.js';

// B-EXCURSION-RECORD (row 104) P9 — tests T1-T15 of pre-audit §13 that the pure computation owns. T8 (generation
// mismatch on re-read) and T14 (no exit price) are the job's, in b-excursion-record-job.test.ts.

const T0 = Date.parse('2026-12-10T15:00:00Z'); // a Thursday, 10:00 New York (inside the regular session)
const M = BAR_MS;
const bar = (i: number, o: number, h: number, l: number, c: number, extra: Partial<ExcursionBar> = {}): ExcursionBar =>
  ({ t: T0 + i * M, open: o, high: h, low: l, close: c, ...extra });
const flat = (from: number, to: number, px: number): ExcursionBar[] =>
  Array.from({ length: to - from }, (_, k) => bar(from + k, px, px, px, px));
const SNAPS: SnapStats = {
  retained: true, count: 50, spreadP50Frac: 0.001, spreadP90Frac: 0.002, bidMin: 99, bidMinAtMs: T0, bidCrossedStopAtMs: null,
};
const HORIZON_MS = EXCURSION_HORIZON_HOURS * 3_600_000;
const input = (over: Partial<ComputeInput> & { bars: ExcursionBar[] }): ComputeInput => ({
  trade: { entryPrice: 100, stopPrice: 98, fillAtMs: T0, exitAtMs: T0 + 30 * M, atrAtOpen: 1, windowHot: true },
  snaps: SNAPS,
  observedThroughMs: T0 + HORIZON_MS + M,
  isXstock: false,
  ...over,
});

describe('B-EXCURSION-RECORD computeExcursion', () => {
  it('T1 target touched then reversed: the excursion is kept even though the trade exited lower', () => {
    const bars = [...flat(0, 5, 100), bar(5, 100, 103, 100, 102.5), bar(6, 102.5, 102.5, 99, 99), ...flat(7, 30, 99)];
    const r = computeExcursion(input({ bars, trade: { ...input({ bars }).trade, exitAtMs: T0 + 30 * M } }));
    expect(r.status).toBe('complete');
    expect(r.mfe.price).toBeCloseTo(3);
    expect(r.mfe.r).toBeCloseTo(1.5);
    expect(r.mfe.atr).toBeCloseTo(3);
    expect(r.lifeMaxHighAtMs).toBe(T0 + 5 * M);
    expect(r.firstReachAt?.[gridKey(1.5)]).toBe(T0 + 5 * M);
    expect(r.firstReachAt?.[gridKey(1.75)]).toBeNull();
  });

  it('T2 never moved: zero excursion is a real zero, and the sided favourable refuses rather than going negative', () => {
    const bars = flat(0, 30 * 24 * 60, 100);
    const r = computeExcursion(input({ bars }));
    expect(r.mfe.price).toBe(0);
    expect(r.mae.price).toBe(0);
    expect(r.mfeSided.price).toBeNull();
    expect(r.mfeSidedRefusal).toBe('bound_exceeds_signal');
  });

  it('T3 gap through the stop: the stop bar is not ambiguous, nothing from it is credited before the stop', () => {
    const bars = [...flat(0, 3, 100), bar(3, 97, 101, 96, 97), ...flat(4, 30, 97)];
    const r = computeExcursion(input({ bars }));
    expect(r.stopTouchAtMs).toBe(T0 + 3 * M);
    expect(r.mfeBeforeStop.price).toBe(0);
    expect(r.ambiguousBarCount).toBe(0);
    expect(Object.values(r.decidedInAmbiguousBar ?? {}).some(Boolean)).toBe(false);
  });

  it('T4 stop and a favourable level in one bar: adverse first; the high goes only to mfe_if_favourable_first', () => {
    const bars = [...flat(0, 3, 100), bar(3, 100.5, 102, 97.5, 98), ...flat(4, 30, 98)];
    const r = computeExcursion(input({ bars }));
    expect(r.stopTouchAtMs).toBe(T0 + 3 * M);
    expect(r.mfeBeforeStop.price).toBe(0);             // b63 :149-153 / :182-184 mutant would credit 2.0 here
    expect(r.mfeIfFavourableFirst.price).toBeCloseTo(2);
    expect(r.firstReachAt?.[gridKey(1)]).toBeNull();
    expect(r.decidedInAmbiguousBar?.[gridKey(1)]).toBe(true);
    expect(r.decidedInAmbiguousBar?.[gridKey(0.25)]).toBe(true);
    expect(r.decidedInAmbiguousBar?.[gridKey(1.25)]).toBe(false);
    expect(r.ambiguousBarCount).toBe(1);
  });

  it('T5 stop never touched: censored at the 168 h horizon; pending until the horizon has settled', () => {
    const bars = flat(0, EXCURSION_HORIZON_HOURS * 60 + 10, 100.2);
    const done = computeExcursion(input({ bars }));
    expect(done.status).toBe('complete');
    expect(done.censoredAtHorizon).toBe(true);
    expect(done.stopTouchAtMs).toBeNull();
    expect(done.firstPassageThroughMs).toBe(T0 + HORIZON_MS);
    const early = computeExcursion(input({ bars, observedThroughMs: T0 + 48 * 3_600_000 }));
    expect(early.status).toBe('pending_horizon');
    expect(early.censoredAtHorizon).toBeNull();
    expect(early.firstReachAt).toBeNull();
    expect(early.mfe.price).toBeCloseTo(0.2);           // within-life fields are written at the first pass
  });

  it('T6 no bars at all: a refusal, never 0/0', () => {
    const r = computeExcursion(input({ bars: [] }));
    expect(r.status).toBe('refused');
    expect(r.refusalReason).toBe('no_bars_in_window');
    expect(r.mfe.price).toBeNull();
  });

  it('T7 shorter than one whole bar: a refusal', () => {
    const t = { entryPrice: 100, stopPrice: 98, fillAtMs: T0 + 10_000, exitAtMs: T0 + 70_000, atrAtOpen: 1, windowHot: true };
    const r = computeExcursion(input({ bars: flat(0, 5, 100), trade: t }));
    expect(r.refusalReason).toBe('shorter_than_one_bar');
  });

  it('A6 edges: the partial fill and exit minutes are excluded and counted as unobserved', () => {
    const t = { entryPrice: 100, stopPrice: 98, fillAtMs: T0 + 30_000, exitAtMs: T0 + 5 * M + 15_000, atrAtOpen: 1, windowHot: true };
    const bars = [bar(0, 100, 150, 100, 100), ...flat(1, 5, 100), bar(5, 100, 150, 100, 100)];
    const r = computeExcursion(input({ bars, trade: t }));
    expect(r.minutesInLife).toBe(4);
    expect(r.barsInLife).toBe(4);
    expect(r.mfe.price).toBe(0);                        // neither edge bar's 150 is credited
    expect(r.edgeMinutesUnobserved).toBeCloseTo(0.75);
  });

  it('T9 sided favourable below zero: bound_exceeds_signal, never a negative number; raw still stands', () => {
    const bars = [...flat(0, 5, 100), bar(5, 100, 100.1, 100, 100), ...flat(6, 30, 100)];
    const r = computeExcursion(input({ bars }));     // p90 spread 0.2 % of 100 = 0.2 > 0.1
    expect(r.mfe.price).toBeCloseTo(0.1);
    expect(r.mfeSided.price).toBeNull();
    expect(r.mfeSidedRefusal).toBe('bound_exceeds_signal');
    expect(r.spreadP90.price).toBeCloseTo(0.2);
  });

  it('sided is the path shifted down by the p90 spread: smaller favourable, larger adverse, earlier stop', () => {
    const bars = [...flat(0, 3, 100), bar(3, 100, 101, 99.5, 100), bar(4, 100, 100, 98.1, 98.5), ...flat(5, 30, 98.5)];
    const r = computeExcursion(input({ bars }));
    expect(r.mfeSided.price).toBeCloseTo(0.8);
    expect(r.maeSided.price).toBeCloseTo(2.1);
    expect(r.stopTouchAtMs).toBeNull();
    expect(r.stopTouchSidedAtMs).toBe(T0 + 4 * M);    // 98.1 - 0.2 = 97.9 <= 98
  });

  it('T10 ATR absent or not positive: ATR fields refuse, R fields present', () => {
    const bars = [...flat(0, 5, 100), bar(5, 100, 102, 100, 101), ...flat(6, 30, 101)];
    for (const atrAtOpen of [null, 0, -1]) {
      const r = computeExcursion(input({ bars, trade: { ...input({ bars }).trade, atrAtOpen } }));
      expect(r.atrRefusal).toBe('atr_at_open_absent');
      expect(r.mfe.atr).toBeNull();
      expect(r.mfe.r).toBeCloseTo(1);
    }
  });

  it('T11 snaps say crossed, bars say untouched: stop_touch_disagreement', () => {
    const bars = flat(0, 30, 100);
    const r = computeExcursion(input({ bars, snaps: { ...SNAPS, bidCrossedStopAtMs: T0 + 7 * M } }));
    expect(r.stopTouchDisagreement).toBe(true);
    const agree = computeExcursion(input({ bars }));
    expect(agree.stopTouchDisagreement).toBe(false);
    const none = computeExcursion(input({ bars, snaps: { ...SNAPS, count: 0, spreadP90Frac: null } }));
    expect(none.stopTouchDisagreement).toBeNull();
  });

  it('T12 window not wholly hot: window_not_hot, not no_bars', () => {
    const r = computeExcursion(input({ bars: [], trade: { ...input({ bars: [] }).trade, windowHot: false } }));
    expect(r.refusalReason).toBe('window_not_hot');
  });

  it('T15 snaps no longer retained: spread and sided fields refuse snaps_not_retained, bar fields present', () => {
    const bars = [...flat(0, 5, 100), bar(5, 100, 102, 100, 101), ...flat(6, 30, 101)];
    const r = computeExcursion(input({ bars, snaps: { ...SNAPS, retained: false, count: 0, spreadP90Frac: null } }));
    expect(r.spreadRefusal).toBe('snaps_not_retained');
    expect(r.mfeSidedRefusal).toBe('snaps_not_retained');
    expect(r.mfeBeforeStopSidedRefusal).toBe('snaps_not_retained');
    expect(r.maeSided.price).toBeNull();
    expect(r.mfe.price).toBeCloseTo(2);
    expect(r.stopTouchDisagreement).toBeNull();
    const noSnaps = computeExcursion(input({ bars, snaps: { ...SNAPS, count: 0, spreadP90Frac: null } }));
    expect(noSnaps.spreadRefusal).toBe('no_snaps_for_symbol');
  });

  it('refuses a stop at or above entry instead of dividing by a non-positive risk', () => {
    const bars = flat(0, 30, 100);
    expect(computeExcursion(input({ bars, trade: { ...input({ bars }).trade, stopPrice: 100 } })).refusalReason)
      .toBe('stop_not_below_entry');
  });

  it('first passage ignores bars before the fill and stops at the horizon', () => {
    const bars = [bar(-5, 100, 200, 50, 100), ...flat(0, 10, 100)];
    const fp = firstPassage(bars.filter((b) => b.t >= T0), 100, 98, 2, 0);
    expect(fp.stopTouchAtMs).toBeNull();
    expect(fp.mfeBeforeStopDiff).toBe(0);
  });

  it('xStock rows carry the session split and the projection generation range', () => {
    const t0 = Date.parse('2026-12-10T14:25:00Z');   // 09:25 New York: five minutes before the open
    const bars = Array.from({ length: 10 }, (_, k) => ({
      t: t0 + k * M, open: 100, high: 100, low: 100, close: 100,
      projectionGeneration: k < 5 ? 3 : 4, winningRevisionId: `r${k}`,
    }));
    const r = computeExcursion(input({
      bars, isXstock: true,
      trade: { entryPrice: 100, stopPrice: 98, fillAtMs: t0, exitAtMs: t0 + 10 * M, atrAtOpen: 1, windowHot: true },
    }));
    expect(r.regularSessionMinutes).toBe(5);
    expect(r.regularSessionBars).toBe(5);
    expect(r.projectionGenerationMin).toBe(3);
    expect(r.projectionGenerationMax).toBe(4);
    expect(r.revisionDigestInput).toContain('r9:4');
  });

  it('the regular session follows New York daylight time', () => {
    expect(inUsRegularSession(Date.parse('2026-07-09T13:30:00Z'))).toBe(true);   // EDT 09:30
    expect(inUsRegularSession(Date.parse('2026-12-10T13:30:00Z'))).toBe(false);  // EST 08:30
    expect(inUsRegularSession(Date.parse('2026-12-12T15:00:00Z'))).toBe(false);  // Saturday
  });

  it('bar_through_limit fill: the END of the first whole bar after placement that traded through the limit', () => {
    const bars = [bar(0, 101, 101, 99, 100), ...flat(1, 3, 101), bar(3, 101, 101, 100, 100.5), ...flat(4, 10, 101)];
    expect(barThroughLimitFillMs(bars, T0 + 20_000, 100, T0 + 10 * M)).toBe(T0 + 4 * M);
    expect(barThroughLimitFillMs(bars, T0 + 20_000, 99, T0 + 10 * M)).toBeNull();
  });

  it('the grid is 23 versioned levels and the basis is the estimate label', () => {
    expect(EXCURSION_R_GRID).toHaveLength(23);
    expect(EXCURSION_R_GRID.slice(-4)).toEqual([5, 6, 8, 10]);
    expect(EXCURSION_BASIS).toBe('last_trade_bar_estimate');
  });

  it('enum population cuts at the instant staging applied the ABCD migration', () => {
    expect(enumPopulation(Date.parse('2026-10-06T15:44:53.000Z'))).toBe('pre_enum');
    expect(enumPopulation(Date.parse('2026-10-06T15:44:54.000Z'))).toBe('post_enum');
  });

  it('T13 the refusal union equals the migration CHECK list', () => {
    const sql = fs.readFileSync(path.resolve('drizzle/migrations/2026-12-23-b-excursion-record.sql'), 'utf8');
    const m = sql.match(/CONSTRAINT trade_excursion_record_refusal_chk CHECK \(refusal_reason IN \(([^)]*)\)\)/);
    expect(m).not.toBeNull();
    const listed = [...m![1].matchAll(/'([a-z_0-9]+)'/g)].map((x) => x[1]).sort();
    expect(listed).toEqual([...EXCURSION_REFUSALS].sort());
  });
});
