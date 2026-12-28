/**
 * T-W20C-SCALAR-LEG (row 107) pre-audit P4/P6/P7 + OBJ-2/OBJ-3 — the offline xStock detect replay.
 *
 * One sampled decision row in, one outcome out. The replay rebuilds the bars the engine saw (the retired harness's
 * guards, `H:237-266`), resets every piece of per-row state the detect path carries, then makes the live xStock call
 * sequence (`eval-cycle.ts`: DBS → `computeContext` → detect indicators → `scanPatterns` → per-strategy pattern input →
 * `resetNullReason` → `callStrategyDetect(…, 'xstock_spot', 'tag')`), and compares the decision with the one archived.
 *
 * Every engine function is reached through `ReplayDeps`, so the driver is tested with fakes in the main suite and wired
 * to the real engine only by `realReplayDeps()` under `vitest.w20c.config.ts` (the throwing database). Nothing here
 * copies an engine recipe: the DBS, pattern-input and detect-indicator builds are the engine's own exports.
 *
 * Classes an outcome can land in, in the order the funnel removes them (pre-audit P8 (c)):
 *   assembly-dropped (no settled reference / look-ahead / history unavailable / under the bar floor)
 *   → bar-hash mismatch (OBJ-1: the bars replayed are not the bars captured)
 *   → input-divergent or input-unknown (P6: the context the replay computed is not the context archived)
 *   → settings-differ or settings-unknown (P7: the strategy's resolved constants are not the snapshot's)
 *   → the parity cell, where agree / disagree is counted.
 * A row is never counted as agreeing because a comparison could not be made.
 */
import type { ReplayBar } from './hash-leg';
import { classifyHash, type HashStatus } from './hash-leg';
import { gradeCell, type CellResult } from './parity-stats';
import { MAX_BARS, MIN_BARS } from './bar-limits';

// ─────────────────────────────────────────────── the sampled row ───────────────────────────────────────────────

/** The six decision-time scalars the archiver records from the exact object detect consumed (`eval-cycle.ts`, `_provBase`). */
export interface ArchivedScalars {
  vwap: number | null;
  atr: number | null;
  sma: number | null;
  high24h: number | null;
  low24h: number | null;
  currentVolume: number | null;
}
export type ScalarName = keyof ArchivedScalars;

/** Which detect-indicator field each archived scalar was read from (`eval-cycle.ts`, the `buildBarProvenance` call). */
export const SCALAR_TO_INDICATOR: Readonly<Record<ScalarName, string>> = Object.freeze({
  vwap: 'vwap',
  atr: 'atr',
  sma: 'sma',
  high24h: 'high24h',
  low24h: 'low24h',
  currentVolume: 'volume',
});

/** The pair_scan_archive row in force at the decision (extract P6 join), or null when none was in the window. */
export interface ArchivedScan {
  capturedAtMs: number;
  regimeLabel: string | null;
  regimeConfidence: number | null;
  dbsScore: number | null;
  dbsCategory: string | null;
  atrPct: number | null;
  features: Record<string, unknown>;
  modulators: Record<string, unknown>;
}

export interface SampleRow {
  arm: 'fired' | 'no_fire';
  lane: string;
  archiveId: string;
  capturedAtMs: number;
  symbol: string;
  strategy: string;
  assetClass: string;
  rejectStage: string;
  reason: string | null;
  regimeLabel: string | null;
  sourcePool: string | null;
  forming: ReplayBar | null;
  settledBucketMs: number | null;
  settledBarCount: number | null;
  constantsHash: string | null;
  scalars: ArchivedScalars;
  settledWindowHash: string | null;
  scan: ArchivedScan | null;
}

type Rec = Record<string, string | null | undefined>;

function req(r: Rec, k: string): string {
  const v = r[k];
  if (v === null || v === undefined || v === '') throw new Error(`sample row: required column ${k} is empty`);
  return v;
}
function num(r: Rec, k: string): number | null {
  const v = r[k];
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`sample row: column ${k} is not a finite number: ${JSON.stringify(v)}`);
  return n;
}
function str(r: Rec, k: string): string | null {
  const v = r[k];
  return v === null || v === undefined || v === '' ? null : v;
}
function ts(r: Rec, k: string): number | null {
  const v = str(r, k);
  if (v === null) return null;
  // Postgres prints timestamptz as `2026-12-01 22:05:00.123+00`; ISO wants the `T` and a `±HH:MM` offset.
  const iso = v.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) throw new Error(`sample row: column ${k} is not a timestamp: ${JSON.stringify(v)}`);
  return ms;
}
function json(r: Rec, k: string): Record<string, unknown> {
  const v = str(r, k);
  if (v === null) return {};
  const o = JSON.parse(v);
  if (o === null || typeof o !== 'object' || Array.isArray(o)) throw new Error(`sample row: column ${k} is not a JSON object`);
  return o as Record<string, unknown>;
}

/** Parse one CSV record of the extract's sample (column names from `sampleSql`). Malformed input throws; it is never guessed. */
export function parseSampleRow(r: Rec): SampleRow {
  const arm = req(r, 'arm');
  if (arm !== 'fired' && arm !== 'no_fire') throw new Error(`sample row: unknown arm ${JSON.stringify(arm)}`);
  const capturedAtMs = ts(r, 'captured_at');
  if (capturedAtMs === null) throw new Error('sample row: required column captured_at is empty');
  const formingClose = num(r, 'forming_close');
  const formingTs = num(r, 'forming_bar_ts');
  const forming: ReplayBar | null = formingClose !== null && formingTs !== null
    ? {
        open: num(r, 'forming_open') ?? NaN,
        high: num(r, 'forming_high') ?? NaN,
        low: num(r, 'forming_low') ?? NaN,
        close: formingClose,
        volume: num(r, 'forming_volume') ?? 0,
        timestamp: formingTs,
      }
    : null;
  if (forming && ![forming.open, forming.high, forming.low].every(Number.isFinite)) {
    throw new Error(`sample row ${r.archive_id}: forming bar carries a close but not a full OHLC`);
  }
  const scanAt = ts(r, 'scan_captured_at');
  const scan: ArchivedScan | null = scanAt === null ? null : {
    capturedAtMs: scanAt,
    regimeLabel: str(r, 'scan_regime_label'),
    regimeConfidence: num(r, 'scan_regime_confidence'),
    dbsScore: num(r, 'scan_dbs_score'),
    dbsCategory: str(r, 'scan_dbs_category'),
    atrPct: num(r, 'scan_atr_pct'),
    features: json(r, 'scan_features'),
    modulators: json(r, 'scan_modulators'),
  };
  return {
    arm,
    lane: req(r, 'lane'),
    archiveId: req(r, 'archive_id'),
    capturedAtMs,
    symbol: req(r, 'symbol'),
    strategy: req(r, 'strategy'),
    assetClass: req(r, 'asset_class'),
    rejectStage: req(r, 'reject_stage'),
    reason: str(r, 'reason'),
    regimeLabel: str(r, 'regime_label'),
    sourcePool: str(r, 'source_pool'),
    forming,
    settledBucketMs: ts(r, 'settled_bucket_ts'),
    settledBarCount: num(r, 'settled_bar_count'),
    constantsHash: str(r, 'constants_hash'),
    scalars: {
      vwap: num(r, 'ind_vwap'),
      atr: num(r, 'ind_atr'),
      sma: num(r, 'ind_sma'),
      high24h: num(r, 'ind_high24h'),
      low24h: num(r, 'ind_low24h'),
      currentVolume: num(r, 'ind_current_volume'),
    },
    settledWindowHash: str(r, 'settled_window_hash'),
    scan,
  };
}

// ─────────────────────────────────────────────── bar assembly ───────────────────────────────────────────────

/** The bar cap and floor live in `bar-limits.ts`, shared with the extract's warm-up. */
export { MAX_BARS, MIN_BARS };

export type AssemblyDrop = 'no_settled_ref' | 'look_ahead' | 'history_unavailable' | 'thin';
export type Assembly =
  | { ok: true; bars: ReplayBar[]; settled: ReplayBar[]; forming: ReplayBar | null; hash: HashStatus }
  | { ok: false; drop: AssemblyDrop; detail: string };

/**
 * Rebuild the bars the engine saw: the stored bars up to the captured settled bucket, exactly the captured count (capped),
 * then the captured forming bar, which must sit strictly after the settled set (not contiguity: the 24/5 week leaves a gap).
 * `symbolBars` must be the symbol's stored bars in ascending time order.
 */
export function assembleBars(row: SampleRow, symbolBars: ReadonlyArray<ReplayBar>, maxBars = MAX_BARS, minBars = MIN_BARS): Assembly {
  if (row.settledBucketMs === null) return { ok: false, drop: 'no_settled_ref', detail: 'no settled bucket captured' };
  if (row.forming && row.settledBucketMs >= row.forming.timestamp) {
    return { ok: false, drop: 'look_ahead', detail: `settled ${row.settledBucketMs} is not before forming ${row.forming.timestamp}` };
  }
  for (let i = 1; i < symbolBars.length; i++) {
    if (symbolBars[i].timestamp <= symbolBars[i - 1].timestamp) throw new Error(`bars for ${row.symbol} are not strictly ascending at index ${i}`);
  }
  const upTo = symbolBars.filter((b) => b.timestamp <= row.settledBucketMs!);
  const expected = row.settledBarCount !== null && row.settledBarCount >= 0 ? Math.min(row.settledBarCount, maxBars) : null;
  const settled = upTo.slice(-(expected ?? maxBars));
  if (expected !== null && settled.length !== expected) {
    return { ok: false, drop: 'history_unavailable', detail: `captured ${expected} settled bars, stored ${settled.length}` };
  }
  const bars = row.forming ? [...settled, row.forming].slice(-maxBars) : settled.slice(-maxBars);
  if (bars.length < minBars) return { ok: false, drop: 'thin', detail: `${bars.length} bars, floor ${minBars}` };
  return { ok: true, bars, settled, forming: row.forming, hash: classifyHash(row.settledWindowHash, settled, row.forming) };
}

// ─────────────────────────────────────────────── the decision ───────────────────────────────────────────────

export interface Decision {
  arm: 'fired' | 'no_fire';
  /** The decline reason for a no-fire; null for a fire (the compared set, `SYSTEM_MANUAL` `strategy_internal`). */
  reason: string | null;
}

export function liveDecision(row: SampleRow): Decision {
  return row.arm === 'no_fire' ? { arm: 'no_fire', reason: row.reason } : { arm: 'fired', reason: null };
}

/** Agreement is the arm, and for a no-fire the decline reason too. A no-fire with no archived reason cannot agree. */
export function decisionsAgree(live: Decision, replay: Decision): boolean {
  if (live.arm !== replay.arm) return false;
  if (live.arm === 'fired') return true;
  return live.reason !== null && live.reason === replay.reason;
}

// ─────────────────────────────────────────────── P6: input agreement ───────────────────────────────────────────────

/** What the replay computed, in the archived row's own shape (the `archivePairScan` input, `market-context-engine.ts`). */
export interface ReplayedScan {
  regimeLabel: string;
  regimeConfidence: number;
  dbsScore: number;
  dbsCategory: string;
  atrPct: number | undefined;
  features: Record<string, unknown>;
  modulators: Record<string, unknown>;
}

/**
 * The archived fields that reach the detect call, and so decide whether a disagreement is the detector's or its input's.
 * Detect receives `buildXstockDetectIndicators(mceContext.indicators, propagatedDbs)`: the ten indicator fields plus the
 * DBS score, category and slope; the regime label picks the strategy definition (its pattern type). Regime confidence,
 * phase, phase age and the macro modifier are archived but do not reach detect: compared and reported, never gating.
 * Step 3 found the archived row carries two modulators, not the seven `SYSTEM_MANUAL.md:12361` names (writer
 * `market-context-engine.ts`, `archivePairScan`); this list is drawn from the writer, not from that line.
 */
export const GATING_FEATURES = ['vwap', 'sma', 'currentPrice', 'volatility', 'momentum', 'adx', 'high24h', 'low24h', 'volume24h', 'ohlcLen'] as const;
export const REPORTED_FEATURES = ['phase', 'phaseAgeSeconds'] as const;

export type InputStatus = 'input-agree' | 'input-divergent' | 'input-unknown';
export interface InputComparison {
  status: InputStatus;
  /** Gating fields that differ (or are missing on one side). */
  diverged: string[];
  /** Non-gating fields that differ, reported only. */
  reportedDiffs: string[];
}

/** Round to a numeric(p,s) column's scale, the way Postgres stores it (half away from zero). */
export function roundToScale(x: number, scale: number): number {
  const f = 10 ** scale;
  return Math.sign(x) * Math.round(Math.abs(x) * f) / f;
}

function sameNumber(stored: unknown, replayed: unknown, scale?: number): boolean {
  if (typeof stored !== 'number' || typeof replayed !== 'number' || !Number.isFinite(stored) || !Number.isFinite(replayed)) return false;
  return scale === undefined ? stored === replayed : stored === roundToScale(replayed, scale);
}
function sameValue(stored: unknown, replayed: unknown): boolean {
  if (typeof stored === 'number' || typeof replayed === 'number') return sameNumber(stored, replayed);
  return stored !== undefined && stored !== null && stored === replayed;
}

/**
 * Compare the replay's context with the archived one. Columns stored as numeric(p,s) are compared at their scale
 * (regime_confidence and dbs_score 6, atr_pct 8, from the table definition); jsonb numbers round-trip exactly and are
 * compared exactly. No archived row ⇒ input-unknown, which is never counted as agreement.
 */
export function compareScan(archived: ArchivedScan | null, replayed: ReplayedScan): InputComparison {
  if (archived === null) return { status: 'input-unknown', diverged: [], reportedDiffs: [] };
  const diverged: string[] = [];
  const reportedDiffs: string[] = [];
  if (archived.regimeLabel === null || archived.regimeLabel !== replayed.regimeLabel) diverged.push('regime_label');
  if (!sameNumber(archived.dbsScore, replayed.dbsScore, 6)) diverged.push('dbs_score');
  if (archived.dbsCategory === null || archived.dbsCategory !== replayed.dbsCategory) diverged.push('dbs_category');
  if (!sameValue(archived.modulators.dbs_slope, replayed.modulators.dbs_slope)) diverged.push('modulators.dbs_slope');
  for (const f of GATING_FEATURES) if (!sameValue(archived.features[f], replayed.features[f])) diverged.push(`features.${f}`);
  if (archived.atrPct !== null && !sameNumber(archived.atrPct, replayed.atrPct, 8)) diverged.push('atr_pct');
  if (!sameNumber(archived.regimeConfidence, replayed.regimeConfidence, 6)) reportedDiffs.push('regime_confidence');
  for (const f of REPORTED_FEATURES) if (!sameValue(archived.features[f], replayed.features[f])) reportedDiffs.push(`features.${f}`);
  if (!sameValue(archived.modulators.macro_modifier_value, replayed.modulators.macro_modifier_value)) reportedDiffs.push('modulators.macro_modifier_value');
  return { status: diverged.length === 0 ? 'input-agree' : 'input-divergent', diverged, reportedDiffs };
}

// ─────────────────────────────────────────────── P7: settings era ───────────────────────────────────────────────

export type SettingsEra = 'settings-same' | 'settings-differ' | 'settings-unknown';

/** `snapshotHash` is the live `resolveConstantsProvenance(strategy, class)` hash over the seeded snapshot. */
export function settingsEra(rowHash: string | null, snapshotHash: string | null | undefined): SettingsEra {
  if (!rowHash || !snapshotHash) return 'settings-unknown';
  return rowHash === snapshotHash ? 'settings-same' : 'settings-differ';
}

// ─────────────────────────────────────────────── OBJ-2: fed scalars ───────────────────────────────────────────────

export interface Perturbation {
  scalar: ScalarName;
  factor: number;
}

export type ReplayMode =
  | { kind: 'recomputed' }
  | { kind: 'fed'; perturb?: Perturbation };

/**
 * Fed mode: overwrite the detect indicators' six bar scalars with the archived values (OBJ-2), so a detect disagreement
 * cannot come from a recomputed indicator. A perturbation multiplies one archived scalar (the discriminating control).
 * Any archived scalar missing ⇒ the row cannot be fed.
 */
export function feedScalars<T extends Record<string, unknown>>(
  indicators: T,
  scalars: ArchivedScalars,
  perturb?: Perturbation,
): { ok: true; indicators: T } | { ok: false; missing: ScalarName[] } {
  const missing = (Object.keys(SCALAR_TO_INDICATOR) as ScalarName[]).filter((k) => scalars[k] === null);
  if (missing.length > 0) return { ok: false, missing };
  if (perturb && !(Number.isFinite(perturb.factor) && perturb.factor !== 1)) throw new Error('a perturbation factor must be finite and not 1');
  const out: Record<string, unknown> = { ...indicators };
  for (const k of Object.keys(SCALAR_TO_INDICATOR) as ScalarName[]) {
    const v = scalars[k] as number;
    out[SCALAR_TO_INDICATOR[k]] = perturb && perturb.scalar === k ? v * perturb.factor : v;
  }
  return { ok: true, indicators: out as T };
}

// ─────────────────────────────────────────────── the driver ───────────────────────────────────────────────

export interface PairDbs { score: number; category: string; slope: number }

export interface ReplayContext {
  regime: string;
  indicators: Record<string, unknown>;
}

/** The engine surface the driver calls. `realReplayDeps()` wires the real engine; tests pass fakes. */
export interface ReplayDeps {
  /** Per-row state reset: MCE cache, regime-phase store (pointed at a temp file), clock set to `atMs`. */
  resetRow(atMs: number): void;
  /** `computeXstockPairDbs(bars, atrPeriod, config)`; null = the scanner would have skipped the symbol. */
  pairDbs(bars: ReplayBar[]): PairDbs | null;
  /** `mce.computeContext(symbol, bars, lastPrice, volume24h, undefined, dbs, 'xstock_spot')`. */
  computeContext(symbol: string, bars: ReplayBar[], lastPrice: number, volume24h: number, dbs: PairDbs): ReplayContext;
  /** The `archivePairScan` input the context build produced (the MCE writes one on every cache miss). */
  takeScan(): Promise<ReplayedScan | null>;
  /** `buildXstockDetectIndicators(indicators, dbs)`. */
  detectIndicators(indicators: Record<string, unknown>, dbs: PairDbs): Record<string, unknown>;
  /** The strategy's pattern type in this regime, or undefined when the regime does not map the strategy. */
  patternTypeFor(regime: string, strategy: string): string | null | undefined;
  /** `scanPatterns(candles, symbol, 'xstock_spot')` then `buildXstockStrategyPatternInput(patterns, patternType, candles)`. */
  patternInput(bars: ReplayBar[], symbol: string, patternType: string | null): unknown;
  /** The tracker's `resetNullReason`, injected (real-deps maps it). */
  resetReason(): void;
  /** The tracker's `getNullReason`, injected. */
  readReason(): string;
  /** `callStrategyDetect(strategy, indicators, bars, patternInput, symbol, 'xstock_spot', 'tag')`. */
  detect(strategy: string, indicators: Record<string, unknown>, bars: ReplayBar[], patternInput: unknown, symbol: string): unknown;
  /** `resolveConstantsProvenance(strategy, 'xstock_spot')?.hash` over the seeded snapshot. */
  snapshotConstantsHash(strategy: string): string | null;
}

export type NotReplayed = 'dbs_null' | 'volume_absent' | 'context_error' | 'strategy_not_in_regime' | 'scalars_absent' | 'detect_error';

export interface RowOutcome {
  archiveId: string;
  lane: string;
  sourcePool: string | null;
  strategy: string;
  mode: ReplayMode['kind'];
  perturbed: Perturbation | null;
  hash: HashStatus;
  input: InputComparison;
  era: SettingsEra;
  live: Decision;
  /** null when the row could not be replayed; `notReplayed` says why. */
  replay: Decision | null;
  notReplayed: NotReplayed | null;
  detail: string | null;
  agree: boolean | null;
}

/**
 * Replay one assembled row. The order mirrors `eval-cycle.ts` for one (pair, strategy). The clock is set to the archived
 * scan's capture time when there is one (the moment the context was computed), else to the decision time.
 */
export async function replayRow(row: SampleRow, assembled: Extract<Assembly, { ok: true }>, deps: ReplayDeps, mode: ReplayMode): Promise<RowOutcome> {
  const base = {
    archiveId: row.archiveId,
    lane: row.lane,
    sourcePool: row.sourcePool,
    strategy: row.strategy,
    mode: mode.kind,
    perturbed: mode.kind === 'fed' ? mode.perturb ?? null : null,
    hash: assembled.hash,
    era: settingsEra(row.constantsHash, deps.snapshotConstantsHash(row.strategy)),
    live: liveDecision(row),
  };
  const notReplayed = (why: NotReplayed, detail: string, input: InputComparison = { status: 'input-unknown', diverged: [], reportedDiffs: [] }): RowOutcome =>
    ({ ...base, input, replay: null, notReplayed: why, detail, agree: null });

  deps.resetRow(row.scan?.capturedAtMs ?? row.capturedAtMs);
  const bars = assembled.bars;

  const dbs = deps.pairDbs(bars);
  // The scanner skips a symbol with no usable ATR before its eval, so a live row for it contradicts the replay's bars.
  if (dbs === null) return notReplayed('dbs_null', 'the scanner would have skipped this symbol', { status: 'input-divergent', diverged: ['dbs_null'], reportedDiffs: [] });

  // The scanner's price is the newest bar's close; its 24h volume comes from the ticker, which the bars cannot rebuild,
  // so both modes take the archived figure (it is what detect read as `volume`).
  const lastPrice = bars[bars.length - 1].close;
  const volume24h = row.scalars.currentVolume;
  if (volume24h === null) return notReplayed('volume_absent', 'no archived 24h volume');

  let ctx: ReplayContext;
  try {
    ctx = deps.computeContext(row.symbol, bars, lastPrice, volume24h, dbs);
  } catch (e) {
    return notReplayed('context_error', e instanceof Error ? e.message : String(e));
  }
  const scan = await deps.takeScan();
  const input: InputComparison = scan === null
    ? { status: 'input-unknown', diverged: ['replay_scan_not_captured'], reportedDiffs: [] }
    : compareScan(row.scan, scan);

  let indicators = deps.detectIndicators(ctx.indicators, dbs);
  if (mode.kind === 'fed') {
    const fed = feedScalars(indicators, row.scalars, mode.perturb);
    if (!fed.ok) return notReplayed('scalars_absent', `missing ${fed.missing.join(', ')}`, input);
    indicators = fed.indicators;
  }

  const patternType = deps.patternTypeFor(ctx.regime, row.strategy);
  if (patternType === undefined) return notReplayed('strategy_not_in_regime', `regime ${ctx.regime} does not map ${row.strategy}`, input);
  const patternInput = deps.patternInput(bars, row.symbol, patternType);

  deps.resetReason();
  let signal: unknown;
  try {
    signal = deps.detect(row.strategy, indicators, bars, patternInput, row.symbol);
  } catch (e) {
    return notReplayed('detect_error', e instanceof Error ? e.message : String(e), input);
  }
  const replay: Decision = signal ? { arm: 'fired', reason: null } : { arm: 'no_fire', reason: deps.readReason() };
  return { ...base, input, replay, notReplayed: null, detail: null, agree: decisionsAgree(base.live, replay) };
}

// ──────────────────────────────────── why a hash mismatched (gate 2, item 5) ────────────────────────────────────

/**
 * The revision columns' ONE job (Langston gate 2, `1585473386455244811`): on a hash-mismatch, say whether revision churn
 * explains it. They never enter the agreement split, which is `classifyHash`'s three arms.
 *   revised-after-decision   a settled bar's current revision was first seen AFTER the decision: the stored content is
 *                            not what the decision saw, so churn explains the mismatch.
 *   revision-unknown         no settled bar was revised after the decision, but at least one carries no first-seen time
 *                            (legacy, or absent from the bar read): churn can be neither shown nor excluded.
 *   unexplained-by-revision  every settled bar's revision was first seen at or before the decision.
 * WHAT `unexplained-by-revision` SHOWS (corrected at Step 9; ANALYST `1585507318504628247`): a certified row's content
 * cannot change under an unchanged revision — the trigger `guard_xstock_snapshot_revision_link`
 * (`2026-10-14-b-xstock-bar-availability-aggregate.sql`, its UPDATE branch) refuses it — and a legacy row carries no
 * first-seen time at all (the snapshot shape CHECK ties read_observed_at to aggregate_revision_id), so it lands in
 * `revision-unknown`. So `unexplained-by-revision` does mean the settled bars' stored content is the content their
 * revision held at the decision; the mismatch is then not revision churn. It holds only while that trigger is in place.
 * Two limits, read rather than assumed (Step 9 plan read, 2026-12-24 05:11Z): the trigger is enabled (`tgenabled = 'O'`)
 * on BOTH the 15m and 60m snapshot tables; and the shape CHECK was added `NOT VALID` (that migration, both tables), so
 * it binds every row written or updated since and was never checked against rows already there. A pre-existing row
 * that carries a first-seen time without a revision would be classed by that time as though certified; the replay
 * does not re-check it.
 */
export type MismatchCause = 'revised-after-decision' | 'revision-unknown' | 'unexplained-by-revision';

export function explainMismatch(settled: ReadonlyArray<ReplayBar>, readObservedMs: (timestamp: number) => number | null | undefined, decisionMs: number): MismatchCause {
  let unknown = false;
  for (const b of settled) {
    const seen = readObservedMs(b.timestamp);
    if (seen === null || seen === undefined) { unknown = true; continue; }
    if (seen > decisionMs) return 'revised-after-decision';
  }
  return unknown ? 'revision-unknown' : 'unexplained-by-revision';
}

// ─────────────────────────────────────────────── the funnel ───────────────────────────────────────────────

export interface Funnel {
  drawn: number;
  assemblyDropped: Record<AssemblyDrop, number>;
  /**
   * The rows `classifyHash` did not put in hash-match, its two other arms kept APART (gate 2: never blended). Only
   * hash-match rows go on to be graded. `mismatchCause` splits the mismatch arm by `explainMismatch`, or is null when
   * the caller supplied no causes.
   */
  hashExcluded: { mismatch: number; absent: number; mismatchCause: Record<MismatchCause, number> | null };
  notReplayed: Record<string, number>;
  inputExcluded: { divergent: number; unknown: number };
  settingsExcluded: { differ: number; unknown: number };
  n: number;
  k: number;
  grade: CellResult | null;
}

/**
 * The P8 funnel for one cell (one lane, one mode, no perturbation). `drops` are the rows assembly refused. Rows leave in
 * the order the header states, each counted once, and the remainder must equal n — the arithmetic is checked, not trusted.
 */
export function funnel(drops: ReadonlyArray<AssemblyDrop>, outcomes: ReadonlyArray<RowOutcome>, mismatchCauses?: ReadonlyMap<string, MismatchCause>): Funnel {
  const assemblyDropped: Record<AssemblyDrop, number> = { no_settled_ref: 0, look_ahead: 0, history_unavailable: 0, thin: 0 };
  for (const d of drops) assemblyDropped[d]++;
  const f: Funnel = {
    drawn: drops.length + outcomes.length,
    assemblyDropped,
    hashExcluded: {
      mismatch: 0,
      absent: 0,
      mismatchCause: mismatchCauses ? { 'revised-after-decision': 0, 'revision-unknown': 0, 'unexplained-by-revision': 0 } : null,
    },
    notReplayed: {},
    inputExcluded: { divergent: 0, unknown: 0 },
    settingsExcluded: { differ: 0, unknown: 0 },
    n: 0,
    k: 0,
    grade: null,
  };
  for (const o of outcomes) {
    if (o.hash === 'hash-absent') { f.hashExcluded.absent++; continue; }
    if (o.hash === 'hash-mismatch') {
      f.hashExcluded.mismatch++;
      if (mismatchCauses) {
        const cause = mismatchCauses.get(o.archiveId);
        if (!cause) throw new Error(`hash-mismatch row ${o.archiveId} has no mismatch cause`);
        f.hashExcluded.mismatchCause![cause]++;
      }
      continue;
    }
    if (o.input.status === 'input-divergent') { f.inputExcluded.divergent++; continue; }
    if (o.input.status === 'input-unknown') { f.inputExcluded.unknown++; continue; }
    if (o.notReplayed !== null) { f.notReplayed[o.notReplayed] = (f.notReplayed[o.notReplayed] ?? 0) + 1; continue; }
    if (o.era === 'settings-differ') { f.settingsExcluded.differ++; continue; }
    if (o.era === 'settings-unknown') { f.settingsExcluded.unknown++; continue; }
    f.n++;
    if (o.agree !== true) f.k++;
  }
  const removed = Object.values(f.assemblyDropped).reduce((a, b) => a + b, 0) + f.hashExcluded.mismatch + f.hashExcluded.absent
    + f.inputExcluded.divergent + f.inputExcluded.unknown + Object.values(f.notReplayed).reduce((a, b) => a + b, 0)
    + f.settingsExcluded.differ + f.settingsExcluded.unknown;
  if (removed + f.n !== f.drawn) throw new Error(`funnel does not sum: removed ${removed} + n ${f.n} != drawn ${f.drawn}`);
  const c = f.hashExcluded.mismatchCause;
  if (c && c['revised-after-decision'] + c['revision-unknown'] + c['unexplained-by-revision'] !== f.hashExcluded.mismatch) {
    throw new Error(`mismatch causes do not sum to the mismatch arm: ${JSON.stringify(c)} vs ${f.hashExcluded.mismatch}`);
  }
  f.grade = f.n > 0 ? gradeCell(f.n, f.k) : null;
  return f;
}

/**
 * The rows `funnel` counts in `n`: hash-match, input-agree, replayed, settings-same — the same order, so a caller can
 * assert the two agree. Used by the comparator control below, never in place of the funnel.
 */
export function gradedOutcomes(outcomes: ReadonlyArray<RowOutcome>): RowOutcome[] {
  return outcomes.filter((o) => o.hash === 'hash-match' && o.input.status === 'input-agree' && o.notReplayed === null && o.era === 'settings-same');
}

export interface ComparatorControlArm { n: number; replayed: number; moved: number; disagree: number }
export interface ComparatorControl { graded: number; replayed: number; moved: number; disagree: number; movedButAgree: number; byArm: Record<Decision['arm'], ComparatorControlArm> }

/**
 * The positive control for `decisionsAgree` on the graded rows (Langston, row 107 Step 9, 2026-12-27): `perturbationMoved`
 * compares replay to replay, so it proves the detector is sensitive to a scalar, not that `agree` can come out false. Here,
 * for the rows the BASE run graded, the perturbed replay is compared to the LIVE decision through `decisionsAgree` (the
 * `agree` the perturbed run already carries). `moved` counts rows whose perturbed decision differs from the base replay;
 * `disagree` counts rows whose perturbed decision the comparator calls different from live. moved > 0 with disagree 0 would
 * mean the comparator cannot return false; disagree > 0 shows the false branch on these rows. A fire compares the arm
 * only (`decisionsAgree`: reason is null for a fire), so the split is reported per live arm.
 */
export function comparatorControl(baseRun: ReadonlyArray<RowOutcome>, perturbedRun: ReadonlyArray<RowOutcome>): ComparatorControl {
  const graded = gradedOutcomes(baseRun);
  const base = new Map(graded.map((o) => [o.archiveId, o]));
  // The published `graded` is the Map's size, so a repeated archive id would shrink it silently (Langston F-2).
  if (base.size !== graded.length) throw new Error(`comparatorControl: ${graded.length - base.size} repeated archive id(s) among the ${graded.length} graded rows`);
  const arm = (): ComparatorControlArm => ({ n: 0, replayed: 0, moved: 0, disagree: 0 });
  const out: ComparatorControl = { graded: base.size, replayed: 0, moved: 0, disagree: 0, movedButAgree: 0, byArm: { fired: arm(), no_fire: arm() } };
  for (const b of base.values()) out.byArm[b.live.arm].n++;
  for (const p of perturbedRun) {
    const b = base.get(p.archiveId);
    if (!b || p.replay === null || b.replay === null) continue;
    const a = out.byArm[b.live.arm];
    out.replayed++; a.replayed++;
    const moved = b.replay.arm !== p.replay.arm || b.replay.reason !== p.replay.reason;
    const disagree = !decisionsAgree(b.live, p.replay);
    if (moved) { out.moved++; a.moved++; }
    if (disagree) { out.disagree++; a.disagree++; }
    if (moved && !disagree) out.movedButAgree++;
  }
  return out;
}

export interface ComparatorPair { archiveId: string; live: Decision; baseReplay: Decision; perturbedReplay: Decision; moved: boolean; disagree: boolean }

/**
 * The explicit live-vs-replay pairs behind `comparatorControl` (Langston, row 107 Step 9 on 90a75ce8d): per live arm, the
 * first `limit` base-graded rows the perturbation moved, each with the LIVE decision, the base replay and the perturbed
 * replay side by side, so a reader can see that `disagree` was judged against live and not against the base replay.
 */
export function comparatorPairs(baseRun: ReadonlyArray<RowOutcome>, perturbedRun: ReadonlyArray<RowOutcome>, limit = 1): Record<Decision['arm'], ComparatorPair[]> {
  const base = new Map(gradedOutcomes(baseRun).map((o) => [o.archiveId, o]));
  const out: Record<Decision['arm'], ComparatorPair[]> = { fired: [], no_fire: [] };
  for (const p of perturbedRun) {
    const b = base.get(p.archiveId);
    if (!b || p.replay === null || b.replay === null) continue;
    const moved = b.replay.arm !== p.replay.arm || b.replay.reason !== p.replay.reason;
    if (!moved || out[b.live.arm].length >= limit) continue;
    out[b.live.arm].push({ archiveId: p.archiveId, live: b.live, baseReplay: b.replay, perturbedReplay: p.replay, moved, disagree: !decisionsAgree(b.live, p.replay) });
  }
  return out;
}

/** OBJ-2's discriminating control: did perturbing one scalar change the decision on at least one row the base run replayed? */
export function perturbationMoved(baseRun: ReadonlyArray<RowOutcome>, perturbedRun: ReadonlyArray<RowOutcome>): { compared: number; moved: number } {
  const byId = new Map(baseRun.filter((o) => o.replay !== null).map((o) => [o.archiveId, o.replay!]));
  let compared = 0;
  let moved = 0;
  for (const o of perturbedRun) {
    const b = byId.get(o.archiveId);
    if (!b || o.replay === null) continue;
    compared++;
    if (b.arm !== o.replay.arm || b.reason !== o.replay.reason) moved++;
  }
  return { compared, moved };
}
