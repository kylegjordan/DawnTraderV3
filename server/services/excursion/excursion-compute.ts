/**
 * B-EXCURSION-RECORD (row 104) P2 — the ONE pure excursion computation, used by both lanes (VTS and paper).
 *
 * Scope:     Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_SCOPE.md
 * Pre-audit: Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_PRE_AUDIT.md (P2; findings A2, A3, A5, A6, A11,
 *            A14, A15, A16, A17; Langston's Step-2 rulings 4(b), 5 and 6)
 *
 * WHAT IT IS: an ESTIMATE of how far a closed trade's price travelled, built from 1-minute LAST-TRADE bars — never the
 * venue's book. Every row says so (`basis = 'last_trade_bar_estimate'`). Two families of fields:
 *   - WITHIN-LIFE: the best and worst prices while the trade was open, over the whole bars inside [fill, exit] (A6).
 *   - FIRST PASSAGE: from the fill forward up to `EXCURSION_HORIZON_HOURS`, regardless of when the trade actually
 *     exited, how far price went before it first touched the stop written when the trade opened, and when each level of
 *     the R grid was first reached. This is what the target-geometry rows (129/130) read: reachability, not outcome.
 *
 * RAW vs SIDED (System Manual §18.0.1): the raw figures are the print. The `*_sided` figures are the recorded figure the
 * rule requires: the whole bar path is shifted DOWN by the symbol's p90 spread over the trade's life, in price
 * (pre-audit §5 condition 4), so a sided favourable is a LOWER BOUND on reachability and a sided stop touch can only
 * come earlier. A sided favourable below zero is refused (`bound_exceeds_signal`), never stored negative.
 *
 * ADVERSE FIRST (A11, Langston condition 2): when one bar touches the stop AND a favourable level, the stop is taken as
 * first. That bar's high is NOT credited to `mfe_before_stop`; it is kept apart in `mfe_if_favourable_first`, and each
 * level the bar would have reached is flagged `decided_in_ambiguous_bar`. b63's two sites credited the high before the
 * stop check (`b63_counterfactual_audit.py:149-153`, `:182-184`); test T4 pins this.
 *
 * Pure: no database, no clock (the caller passes `nowMs`), no I/O. Never throws on a data problem — it returns a refusal.
 */

export const EXCURSION_BASIS = 'last_trade_bar_estimate' as const;
export const EXCURSION_CODE_VERSION = 'b-excursion-record/v1';
/** Collection parameters, versioned on every row (pre-audit P2: "the horizon and grid are versioned collection
 *  parameters", not decision constants). Changing either means a new version string. */
export const EXCURSION_R_GRID_VERSION = 'r104-v1';
export const EXCURSION_R_GRID: readonly number[] = Object.freeze([
  ...Array.from({ length: 20 }, (_, i) => (i + 1) * 0.25),
  6, 8, 10,
]);
export const EXCURSION_HORIZON_HOURS = 168;
/**
 * Pre-audit §4.2 / §5 item 1: "stop never touched" is qualified by print coverage. Below the class's p10 coverage
 * (measured on paper 12-22: crypto 0.20, xStock 0.12) the row sets `stop_untouched_low_coverage`, so a thin-tape
 * "never touched" is not read as a clean one. A starting cut — a LABEL, not a decision constant; stored on every row
 * (`low_coverage_cut`) and re-set per lane from the first run at Step 7.
 */
export const EXCURSION_LOW_COVERAGE_CUT = { crypto_spot: 0.20, xstock_spot: 0.12 } as const;

export const BAR_MS = 60_000;
const HOUR_MS = 3_600_000;

/** Every refusal reason the record can carry. T13 pins this list equal to the migration's CHECK list. */
export const EXCURSION_REFUSALS = [
  // row-level: the trade gets no excursion at all
  'never_filled',
  'no_exit_price',
  'outcome_record_absent',
  'restored_record',
  'side_not_long',
  'shorter_than_one_bar',
  'no_bars_in_window',
  'instrument_not_recorded',
  'window_not_hot',
  'fill_time_unrecoverable',
  'stop_not_below_entry',
  'compute_error',
  // block-level: one family of fields refuses, the rest stand
  'atr_at_open_absent',
  'bound_exceeds_signal',
  'no_snaps_for_symbol',
  'snaps_not_retained',
] as const;
export type ExcursionRefusal = (typeof EXCURSION_REFUSALS)[number];
export type RowRefusal = Extract<ExcursionRefusal,
  'never_filled' | 'no_exit_price' | 'outcome_record_absent' | 'restored_record' | 'side_not_long'
  | 'shorter_than_one_bar' | 'no_bars_in_window' | 'instrument_not_recorded' | 'window_not_hot' | 'fill_time_unrecoverable' | 'stop_not_below_entry'
  | 'compute_error'>;
export type SpreadRefusal = Extract<ExcursionRefusal, 'no_snaps_for_symbol' | 'snaps_not_retained'>;
export type SidedRefusal = SpreadRefusal | 'bound_exceeds_signal';

export type FillTimeBasis = 'recorded_fill' | 'taker_open' | 'bar_through_limit';
export type AtrSource = 'trade_row' | 'not_captured_pre_row103' | 'absent';

export interface ExcursionBar {
  /** interval_begin, epoch ms, on a minute boundary. */
  t: number;
  open: number;
  high: number;
  low: number;
  close: number;
  /** xStock only. */
  projectionGeneration?: number | null;
  winningRevisionId?: string | null;
}

export interface SnapStats {
  /** False when the trade's window is older than the snap table's hot retention (A16). */
  retained: boolean;
  count: number;
  spreadP50Frac: number | null;
  spreadP90Frac: number | null;
  bidMin: number | null;
  bidMinAtMs: number | null;
  /** First snap time in [fill, exit] whose bid was at or below the stop; null when none. */
  bidCrossedStopAtMs: number | null;
}

/** What the caller has already resolved from the trade row(s). The row-level gates that need no bars (never filled,
 *  shadow, restored, side, …) are decided by the caller and passed as `preRefusal`. */
export interface ExcursionTradeInput {
  entryPrice: number;
  stopPrice: number;
  fillAtMs: number;
  exitAtMs: number;
  atrAtOpen: number | null;
  /** False ⇒ the bar window is not wholly inside the bar table's hot horizon. */
  windowHot: boolean;
}

export interface FirstPassage {
  stopTouchAtMs: number | null;
  /** max(high) − entry over the bars strictly before the stop-touching bar (may be ≤ 0). */
  mfeBeforeStopDiff: number;
  /** Same, but also crediting the stop bar's high (the favourable-first reading). Equals mfeBeforeStopDiff when the stop
   *  was never touched. */
  mfeIfFavourableFirstDiff: number;
  /** grid level → first bar time (ms) the level was reached, null when not reached before the stop / horizon. */
  firstReachAtMs: Record<string, number | null>;
  decidedInAmbiguousBar: Record<string, boolean>;
  ambiguousBarCount: number;
}

export interface ExcursionFigures {
  price: number | null;
  r: number | null;
  atr: number | null;
}

export interface ExcursionResult {
  status: 'pending_horizon' | 'complete' | 'refused';
  refusalReason: RowRefusal | null;
  riskPerUnit: number | null;
  // coverage
  barsInLife: number | null;
  minutesInLife: number | null;
  coverageRatio: number | null;
  regularSessionBars: number | null;
  regularSessionMinutes: number | null;
  edgeMinutesUnobserved: number | null;
  // within life
  lifeMaxHigh: number | null;
  lifeMaxHighAtMs: number | null;
  lifeMinLow: number | null;
  lifeMinLowAtMs: number | null;
  mfe: ExcursionFigures;
  mae: ExcursionFigures;
  mfeSided: ExcursionFigures;
  maeSided: ExcursionFigures;
  mfeSidedRefusal: SidedRefusal | null;
  atrRefusal: 'atr_at_open_absent' | null;
  // spread
  spreadRefusal: SpreadRefusal | null;
  spreadP90: ExcursionFigures;
  stopTouchDisagreement: boolean | null;
  /** the bars say the stop was untouched over the life AND coverage is below the class cut; null when refused */
  stopUntouchedLowCoverage: boolean | null;
  lowCoverageCut: number | null;
  // the snap stats as read (null when the snaps were not retained)
  snapCount: number | null;
  spreadP50Frac: number | null;
  spreadP90Frac: number | null;
  snapBidMin: number | null;
  snapBidMinAtMs: number | null;
  snapBidCrossedStopAtMs: number | null;
  // first passage (null fields while pending)
  firstPassageThroughMs: number | null;
  censoredAtHorizon: boolean | null;
  stopTouchAtMs: number | null;
  stopTouchSidedAtMs: number | null;
  mfeBeforeStop: ExcursionFigures;
  mfeBeforeStopSided: ExcursionFigures;
  mfeBeforeStopSidedRefusal: SidedRefusal | null;
  mfeIfFavourableFirst: ExcursionFigures;
  mfeIfFavourableFirstSided: ExcursionFigures;
  mfeIfFavourableFirstSidedRefusal: SidedRefusal | null;
  firstReachAt: Record<string, number | null> | null;
  firstReachAtSided: Record<string, number | null> | null;
  decidedInAmbiguousBar: Record<string, boolean> | null;
  ambiguousBarCount: number | null;
  // xStock provenance
  projectionGenerationMin: number | null;
  projectionGenerationMax: number | null;
  revisionDigestInput: string | null;
}

const NULL_FIG: ExcursionFigures = Object.freeze({ price: null, r: null, atr: null }) as ExcursionFigures;

export function gridKey(level: number): string {
  return level.toFixed(2);
}

function figures(price: number | null, risk: number, atr: number | null): ExcursionFigures {
  if (price === null) return NULL_FIG;
  return { price, r: price / risk, atr: atr === null ? null : price / atr };
}

/** The refusal-only result (every excursion field null). */
export function refusedResult(reason: RowRefusal): ExcursionResult {
  return {
    status: 'refused', refusalReason: reason, riskPerUnit: null,
    barsInLife: null, minutesInLife: null, coverageRatio: null, regularSessionBars: null, regularSessionMinutes: null,
    edgeMinutesUnobserved: null,
    lifeMaxHigh: null, lifeMaxHighAtMs: null, lifeMinLow: null, lifeMinLowAtMs: null,
    mfe: NULL_FIG, mae: NULL_FIG, mfeSided: NULL_FIG, maeSided: NULL_FIG, mfeSidedRefusal: null, atrRefusal: null,
    spreadRefusal: null, spreadP90: NULL_FIG, stopTouchDisagreement: null,
    stopUntouchedLowCoverage: null, lowCoverageCut: null,
    snapCount: null, spreadP50Frac: null, spreadP90Frac: null, snapBidMin: null, snapBidMinAtMs: null,
    snapBidCrossedStopAtMs: null,
    firstPassageThroughMs: null, censoredAtHorizon: null, stopTouchAtMs: null, stopTouchSidedAtMs: null,
    mfeBeforeStop: NULL_FIG, mfeBeforeStopSided: NULL_FIG, mfeBeforeStopSidedRefusal: null,
    mfeIfFavourableFirst: NULL_FIG, mfeIfFavourableFirstSided: NULL_FIG, mfeIfFavourableFirstSidedRefusal: null,
    firstReachAt: null, firstReachAtSided: null, decidedInAmbiguousBar: null, ambiguousBarCount: null,
    projectionGenerationMin: null, projectionGenerationMax: null, revisionDigestInput: null,
  };
}

/**
 * First passage over `bars` (ascending, already limited to the passage window). The path is shifted down by `shift`
 * (0 for raw, the p90 spread in price for sided). Adverse first: a bar whose low reaches the stop ends the passage; its
 * high is credited only to the favourable-first reading.
 */
export function firstPassage(
  bars: readonly ExcursionBar[],
  entry: number,
  stop: number,
  risk: number,
  shift: number,
): FirstPassage {
  const firstReachAtMs: Record<string, number | null> = {};
  const decidedInAmbiguousBar: Record<string, boolean> = {};
  for (const level of EXCURSION_R_GRID) {
    firstReachAtMs[gridKey(level)] = null;
    decidedInAmbiguousBar[gridKey(level)] = false;
  }
  let maxHigh = -Infinity;
  let stopTouchAtMs: number | null = null;
  let mfeIfFavourableFirstDiff = -Infinity;
  let ambiguousBarCount = 0;
  for (const bar of bars) {
    const high = bar.high - shift;
    const low = bar.low - shift;
    const open = bar.open - shift;
    if (low <= stop) {
      // ADVERSE FIRST. Nothing from this bar is credited before the stop.
      stopTouchAtMs = bar.t;
      mfeIfFavourableFirstDiff = Math.max(maxHigh, high) - entry;
      // A gap through the stop (the bar opened at or below it) is not ambiguous: the stop came first by construction.
      if (open > stop) {
        let ambiguous = false;
        for (const level of EXCURSION_R_GRID) {
          const k = gridKey(level);
          if (firstReachAtMs[k] === null && high >= entry + level * risk) {
            decidedInAmbiguousBar[k] = true;
            ambiguous = true;
          }
        }
        if (ambiguous) ambiguousBarCount += 1;
      }
      break;
    }
    maxHigh = Math.max(maxHigh, high);
    for (const level of EXCURSION_R_GRID) {
      const k = gridKey(level);
      if (firstReachAtMs[k] === null && high >= entry + level * risk) firstReachAtMs[k] = bar.t;
    }
  }
  const mfeBeforeStopDiff = (maxHigh === -Infinity ? entry : maxHigh) - entry;
  return {
    stopTouchAtMs,
    mfeBeforeStopDiff,
    mfeIfFavourableFirstDiff: stopTouchAtMs === null ? mfeBeforeStopDiff : mfeIfFavourableFirstDiff,
    firstReachAtMs,
    decidedInAmbiguousBar,
    ambiguousBarCount,
  };
}

/** Minute-of-day in New York and whether it is a weekday, cached per UTC hour (DST moves on the hour). */
const nyHourCache = new Map<number, { offsetMin: number; weekday: boolean }>();
const NY_FMT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', hourCycle: 'h23', weekday: 'short', hour: '2-digit', minute: '2-digit',
});
function nyClock(ms: number): { minuteOfDay: number; weekday: boolean } {
  const hourKey = Math.floor(ms / HOUR_MS);
  let cached = nyHourCache.get(hourKey);
  if (!cached) {
    const parts = NY_FMT.formatToParts(new Date(hourKey * HOUR_MS));
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    const nyMinute = Number(get('hour')) * 60 + Number(get('minute'));
    const utcMinute = new Date(hourKey * HOUR_MS).getUTCHours() * 60;
    cached = { offsetMin: nyMinute - utcMinute, weekday: !['Sat', 'Sun'].includes(get('weekday')) };
    if (nyHourCache.size > 50_000) nyHourCache.clear();
    nyHourCache.set(hourKey, cached);
  }
  const utcMinuteOfDay = Math.floor((ms % 86_400_000) / BAR_MS);
  const minuteOfDay = (((utcMinuteOfDay + cached.offsetMin) % 1440) + 1440) % 1440;
  return { minuteOfDay, weekday: cached.weekday };
}

/** US regular session 09:30–16:00 New York, weekdays. Exchange holidays are NOT excluded (labelled in the System
 *  Manual text); the count is a clock-session split, not a venue calendar. */
export function inUsRegularSession(ms: number): boolean {
  const { minuteOfDay, weekday } = nyClock(ms);
  return weekday && minuteOfDay >= 570 && minuteOfDay < 960;
}

export interface ComputeInput {
  trade: ExcursionTradeInput;
  /** Ascending minute bars covering at least [fill, min(fill + horizon, observedThrough)]. Extra bars are ignored. */
  bars: readonly ExcursionBar[];
  snaps: SnapStats;
  /** Bars ending at or before this instant are settled and may be read (now − settle delay). */
  observedThroughMs: number;
  /** xStock rows get the regular-session split and the generation/revision provenance. */
  isXstock: boolean;
}

/**
 * The computation. Row-level refusals that need the bars are decided here; the caller decides the ones that do not.
 */
export function computeExcursion(input: ComputeInput): ExcursionResult {
  const { trade, snaps, observedThroughMs, isXstock } = input;
  const { entryPrice: entry, stopPrice: stop, fillAtMs, exitAtMs } = trade;
  if (!(Number.isFinite(entry) && entry > 0 && Number.isFinite(stop) && Number.isFinite(fillAtMs)
    && Number.isFinite(exitAtMs))) {
    return refusedResult('compute_error');
  }
  if (!(stop < entry)) return refusedResult('stop_not_below_entry');
  if (!trade.windowHot) return refusedResult('window_not_hot');

  // A6: the life window is the WHOLE bars inside [fill, exit]; the two partial edge minutes are unobserved.
  const firstWholeMinute = Math.ceil(fillAtMs / BAR_MS) * BAR_MS;
  const lastWholeMinuteEnd = Math.floor(exitAtMs / BAR_MS) * BAR_MS;
  const minutesInLife = Math.max(0, (lastWholeMinuteEnd - firstWholeMinute) / BAR_MS);
  if (minutesInLife < 1) return refusedResult('shorter_than_one_bar');
  const lifeBars = input.bars.filter((b) => b.t >= firstWholeMinute && b.t + BAR_MS <= lastWholeMinuteEnd);
  if (lifeBars.length === 0) return refusedResult('no_bars_in_window');

  const risk = entry - stop;
  const atr = trade.atrAtOpen !== null && Number.isFinite(trade.atrAtOpen) && trade.atrAtOpen > 0 ? trade.atrAtOpen : null;
  const atrRefusal = atr === null ? 'atr_at_open_absent' as const : null;

  // Within life (raw).
  let maxHigh = -Infinity; let maxHighAt = 0; let minLow = Infinity; let minLowAt = 0;
  let regularSessionBars = 0;
  for (const b of lifeBars) {
    if (b.high > maxHigh) { maxHigh = b.high; maxHighAt = b.t; }
    if (b.low < minLow) { minLow = b.low; minLowAt = b.t; }
    if (isXstock && inUsRegularSession(b.t)) regularSessionBars += 1;
  }
  let regularSessionMinutes = 0;
  if (isXstock) {
    for (let t = firstWholeMinute; t < lastWholeMinuteEnd; t += BAR_MS) if (inUsRegularSession(t)) regularSessionMinutes += 1;
  }
  const mfePrice = Math.max(0, maxHigh - entry);
  const maePrice = Math.max(0, entry - minLow);

  // Spread (per symbol over the life, Langston's fix 2). The sided figures need it.
  let spreadRefusal: SpreadRefusal | null = null;
  if (!snaps.retained) spreadRefusal = 'snaps_not_retained';
  else if (snaps.count === 0 || snaps.spreadP90Frac === null || !Number.isFinite(snaps.spreadP90Frac)) {
    spreadRefusal = 'no_snaps_for_symbol';
  }
  const shift = spreadRefusal === null ? (snaps.spreadP90Frac as number) * entry : null;

  const sidedFavourable = (diff: number | null): { fig: ExcursionFigures; refusal: SidedRefusal | null } => {
    if (spreadRefusal !== null) return { fig: NULL_FIG, refusal: spreadRefusal };
    if (diff === null) return { fig: NULL_FIG, refusal: null };
    if (diff < 0) return { fig: NULL_FIG, refusal: 'bound_exceeds_signal' };
    return { fig: figures(diff, risk, atr), refusal: null };
  };
  const lifeSided = sidedFavourable(shift === null ? null : maxHigh - shift - entry);
  const maeSided = shift === null ? NULL_FIG : figures(Math.max(0, entry - (minLow - shift)), risk, atr);

  // Condition 1: the bars say the stop was untouched over the life, the snap bids say it was crossed.
  // No retained snaps, or none for the symbol, means the bids cannot speak: null, never false.
  const stopTouchDisagreement = !snaps.retained || snaps.count === 0
    ? null
    : (minLow > stop && snaps.bidCrossedStopAtMs !== null);

  const lowCoverageCut = isXstock ? EXCURSION_LOW_COVERAGE_CUT.xstock_spot : EXCURSION_LOW_COVERAGE_CUT.crypto_spot;

  // First passage: whole bars from the fill, up to the horizon or what has settled, whichever is earlier.
  const horizonEndMs = firstWholeMinute + EXCURSION_HORIZON_HOURS * HOUR_MS;
  const passageEnd = Math.min(horizonEndMs, Math.floor(observedThroughMs / BAR_MS) * BAR_MS);
  const passageBars = input.bars.filter((b) => b.t >= firstWholeMinute && b.t + BAR_MS <= passageEnd);
  const raw = firstPassage(passageBars, entry, stop, risk, 0);
  const horizonReached = passageEnd >= horizonEndMs;
  const complete = raw.stopTouchAtMs !== null || horizonReached;

  // xStock provenance over every bar read for this trade (life + passage).
  let genMin: number | null = null; let genMax: number | null = null; let digestInput: string | null = null;
  if (isXstock) {
    const used = passageBars.length >= lifeBars.length ? passageBars : lifeBars;
    const parts: string[] = [];
    for (const b of used) {
      const g = b.projectionGeneration ?? null;
      if (g !== null) { genMin = genMin === null ? g : Math.min(genMin, g); genMax = genMax === null ? g : Math.max(genMax, g); }
      parts.push(`${b.t}:${b.winningRevisionId ?? 'null'}:${g ?? 'null'}`);
    }
    digestInput = parts.join('|');
  }

  const base: ExcursionResult = {
    ...refusedResult('compute_error'),
    status: complete ? 'complete' : 'pending_horizon',
    refusalReason: null,
    riskPerUnit: risk,
    barsInLife: lifeBars.length,
    minutesInLife,
    coverageRatio: lifeBars.length / minutesInLife,
    regularSessionBars: isXstock ? regularSessionBars : null,
    regularSessionMinutes: isXstock ? regularSessionMinutes : null,
    edgeMinutesUnobserved: ((firstWholeMinute - fillAtMs) + (exitAtMs - lastWholeMinuteEnd)) / BAR_MS,
    lifeMaxHigh: maxHigh,
    lifeMaxHighAtMs: maxHighAt,
    lifeMinLow: minLow,
    lifeMinLowAtMs: minLowAt,
    mfe: figures(mfePrice, risk, atr),
    mae: figures(maePrice, risk, atr),
    mfeSided: lifeSided.fig,
    maeSided,
    mfeSidedRefusal: lifeSided.refusal,
    atrRefusal,
    spreadRefusal,
    spreadP90: shift === null ? NULL_FIG : figures(shift, risk, atr),
    stopTouchDisagreement,
    stopUntouchedLowCoverage: minLow > stop && lifeBars.length / minutesInLife < lowCoverageCut,
    lowCoverageCut,
    snapCount: snaps.retained ? snaps.count : null,
    spreadP50Frac: snaps.retained ? snaps.spreadP50Frac : null,
    spreadP90Frac: snaps.retained ? snaps.spreadP90Frac : null,
    snapBidMin: snaps.retained ? snaps.bidMin : null,
    snapBidMinAtMs: snaps.retained ? snaps.bidMinAtMs : null,
    snapBidCrossedStopAtMs: snaps.retained ? snaps.bidCrossedStopAtMs : null,
    projectionGenerationMin: genMin,
    projectionGenerationMax: genMax,
    revisionDigestInput: digestInput,
  };
  if (!complete) return base; // first-passage fields stay null until the stop is touched or the horizon has passed

  const sided = shift === null ? null : firstPassage(passageBars, entry, stop, risk, shift);
  const beforeStopSided = sided === null ? sidedFavourable(null) : sidedFavourable(sided.mfeBeforeStopDiff);
  const ifFirstSided = sided === null ? sidedFavourable(null) : sidedFavourable(sided.mfeIfFavourableFirstDiff);
  return {
    ...base,
    firstPassageThroughMs: raw.stopTouchAtMs !== null ? raw.stopTouchAtMs + BAR_MS : horizonEndMs,
    censoredAtHorizon: raw.stopTouchAtMs === null,
    stopTouchAtMs: raw.stopTouchAtMs,
    stopTouchSidedAtMs: sided === null ? null : sided.stopTouchAtMs,
    mfeBeforeStop: figures(Math.max(0, raw.mfeBeforeStopDiff), risk, atr),
    mfeBeforeStopSided: beforeStopSided.fig,
    mfeBeforeStopSidedRefusal: beforeStopSided.refusal,
    mfeIfFavourableFirst: figures(Math.max(0, raw.mfeIfFavourableFirstDiff), risk, atr),
    mfeIfFavourableFirstSided: ifFirstSided.fig,
    mfeIfFavourableFirstSidedRefusal: ifFirstSided.refusal,
    firstReachAt: raw.firstReachAtMs,
    firstReachAtSided: sided === null ? null : sided.firstReachAtMs,
    decidedInAmbiguousBar: raw.decidedInAmbiguousBar,
    ambiguousBarCount: raw.ambiguousBarCount,
  };
}

/**
 * The fill time, read from the row's maker fields — never inferred from a null fill stamp (Langston ruling 4(b)).
 * `barThroughLimit` scans whole bars after placement for the first whose low reached the resting limit and returns that
 * bar's END (the fill happened somewhere inside it; starting the life after it is the conservative choice).
 */
export function barThroughLimitFillMs(bars: readonly ExcursionBar[], placedAtMs: number, limit: number, exitAtMs: number): number | null {
  const from = Math.ceil(placedAtMs / BAR_MS) * BAR_MS;
  for (const b of bars) {
    if (b.t < from) continue;
    if (b.t + BAR_MS > exitAtMs) break;
    if (b.low <= limit) return b.t + BAR_MS;
  }
  return null;
}

/** enum_population (PHASE_19_PLAN row 2.4g-3; pre-audit section 6): the B-PATTERN-ENUM-DRIFT deploy. The cut is the instant
 *  staging applied `2026-10-02-b-pattern-enum-drift-abcd.sql` (`_migrations.applied_at` 2026-10-06 15:44:53.743819+00,
 *  read 2026-12-23). The rejection was the database refusing the `ABCD` label at the insert, so from that instant any process
 *  could save it; the restart that followed does not move the boundary. */
export const ENUM_DEPLOY_AT_MS = Date.parse('2026-10-06T15:44:53.743Z');
export function enumPopulation(openedAtMs: number): 'pre_enum' | 'post_enum' {
  return openedAtMs < ENUM_DEPLOY_AT_MS ? 'pre_enum' : 'post_enum';
}
