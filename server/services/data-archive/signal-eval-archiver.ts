/**
 * B70 Step 3.6 — Signal Eval Archiver
 *
 * Captures per-strategy × per-pair signal evaluations (admit + reject) with
 * full feature inputs + gate decision. Highest-cadence archiver — protected
 * by the kill-switch `b70_signal_eval_pre_filter_capture` (default `true`).
 *
 * Hook sites:
 *  - vts-runner.ts (next to existing emitAblationRecord at L~1374) → source='vts-runner'
 *  - signal-orchestrator.ts (next to existing emit at L~638) → source='signal-orchestrator'
 *
 * reject_stage values:
 *  - 'admitted'           — passed all gates; this is a real opportunity
 *  - 'pre_filter'         — pair didn't make filter pool (spread/volume/etc.)
 *  - 'sqe'                — failed SQE FinalScore floor
 *  - 'rtb'                — RTB queue stale / TTL expired before promotion
 *  - 'tcl'                — TCL cooldown / dedup
 *  - 'entry_fill'         — the active taker fill sat at or through the signal's own stop or target (B-ENTRY-DISTANCE-GUARD,
 *                           sprint row 59) — kept apart from 'tcl' so the per-strategy attrition tally does not pool it into dedup
 *  - 'strategy_internal'  — strategy detect() returned null
 *  - 'rtb_price'          — source 'rtb-refresh': a QUEUED signal retired because its live ask was at or through its own stop
 *                           or target (B-RTB-REFRESH-LIVE-PRICE, sprint row 59e)
 *  - 'rtb_price_shadow'   — source 'rtb-refresh': the refresh's sampled price measurement; never a refusal
 *  - 'fill_policy'        — source 'signal-orchestrator': refused by the class entry fill policy BEFORE the SQE (site A0,
 *                           B-NETEV-REFUSAL-INSTRUMENT, sprint row 152)
 *  - 'rtb_revalidate'     — source 'rtb-refresh': a QUEUED signal evicted because the refresh's SQE re-evaluation failed it
 *                           (site B1, B-NETEV-REFUSAL-INSTRUMENT); carries the refreshed final_score and the SQE reason
 *
 * B-NETEV-REFUSAL-INSTRUMENT (row 152): the four Net-EV refusal sites (A0 fill_policy, A1 sqe, B1 rtb_revalidate here;
 * C1 in switch_on_shadow_evidence) write through `server/services/data-archive/refusal-capture.ts`, which puts the
 * attempt id at `gate_decision.signalId` and counts every capture per minute per site in `refusal_capture_ledger`.
 */

import { createHash } from 'node:crypto'; // P19-B8.5b: STATIC import — the server bundles as ESM (esbuild --format=esm), where require() throws at runtime (caught + silently nulled every hash until fixed 2026-07-13)
import { enqueueArchiveRow, registerArchiveTable } from './archive-batch-writer.js';
import { getArchiveConfig, provenanceCaptureEnabled } from './archive-config.js';
import type { RunMode } from '../run-mode-controller.js'; // ITEM-4 step 2: carried tag — getCurrentMode() write-time lookup DELETED (D1)
import { takeArchiveId } from './archive-id-allocator.js';
import { getPaperFinalScoreMinSync } from './would-admit-cache.js'; // ITEM-4 step-2b: the B.3 bridge
import { resolveConstantsProvenance, recordConstantsVersion } from './decision-provenance.js';

const TABLE = 'signal_eval_archive';
// B-NEW-53: `id` is now app-supplyable (for the 1:1 provenance link). It is a
// DEFAULT-on-undefined column — rows that don't supply an id fall back to the
// DB sequence, so the base archive can never lose a row.
const COLUMNS = [
  'id',
  'captured_at',
  'symbol',
  'exchange',
  'asset_class',
  'mode',
  'source',
  'strategy',
  'regime_label',
  'reject_stage',
  'final_score',
  'confidence_modulated',
  'features',
  'modulators',
  'gate_decision',
];

// B-NEW-53: 1:1 provenance sibling. Fixed typed columns (no JSONB) — the
// variable resolved-constant set lives once-per-version in module_constants_version.
const PROVENANCE_TABLE = 'signal_eval_provenance';
const PROVENANCE_COLUMNS = [
  'captured_at',
  'archive_id',
  'symbol',
  'strategy',
  'asset_class',
  'forming_open',
  'forming_high',
  'forming_low',
  'forming_close',
  'forming_volume',
  'forming_bar_ts',
  'settled_bucket_ts',
  'settled_bar_count',
  'bar_interval_sec',
  'constants_hash',
  'resolved_stop_price',
  'resolved_target_price',
  // P19-B8.5b (OBJ-1, #206/B-NEW-53.3): the five decision-time indicator scalars the
  // strategies actually READ (per the 19-strategy read-surface enumeration: vwap ×5
  // consumers, atr universal via the reachability guard, sma ×1, high/low24h ×2) +
  // CURRENT volume (what the volume-confirm compares read — avg-volume deliberately
  // NOT persisted: zero scalar consumers, always recomputed from candles) + the
  // settled-window hash (the byte-parity oracle for every ARRAY read — volume walks,
  // patterns, ORB structure — per B_NEW_53 findings §4.0: scalars alone are not
  // strategy-complete). Lifts decision-replay fidelity from the measured 70.73%.
  'ind_vwap',
  'ind_atr',
  'ind_sma',
  'ind_high24h',
  'ind_low24h',
  'ind_current_volume',
  'settled_window_hash',
];

let registered = false;

export function ensureSignalEvalArchiverRegistered(): void {
  if (registered) return;
  registerArchiveTable(TABLE, COLUMNS, ['id']); // 'id' emits SQL DEFAULT when undefined
  registerArchiveTable(PROVENANCE_TABLE, PROVENANCE_COLUMNS);
  registered = true;
}

export type SignalEvalSource =
  | 'vts-runner'
  | 'signal-orchestrator'
  | 'active-execution-engine'
  // P19-B5a: active-path scanner pre_filter capture sources (crypto path).
  | 'market-scanner'
  | 'fx5-scanner'
  // P19-B5a: active-path reject source — RTB confidence-drop (reject_stage='rtb').
  | 'ready-to-buy'
  // `B-RTB-REFRESH-LIVE-PRICE` (row 59e): the RTB REFRESH's price check — a retirement (`rtb_price`) and the sampled shadow
  // (`rtb_price_shadow`). Its own source so a reader grouping by source keeps it apart from the confidence-drop rows
  // above. (The reader that motivated it, `stage-attrition-cache.ts`, was deleted in B-DB-POOL-GUARD P5 — it had no
  // page consumer since 2026-08-07; see DELETED_COMPONENTS_LOG.md.)
  | 'rtb-refresh';
export type RejectStage =
  | 'admitted'
  | 'pre_filter'
  | 'sqe'
  | 'rtb'
  | 'tcl'
  | 'entry_fill'
  | 'strategy_internal'
  // `B-RTB-REFRESH-LIVE-PRICE` (row 59e), source `rtb-refresh` only: a queued signal RETIRED by the refresh because its live
  // ask was at or through its own stop or target (`rtb_price`), and the SAMPLED shadow measurement — reward-to-risk at the
  // live ask, the adverse move, stop room against the spread — one row per signal per hour or on a verdict change
  // (`rtb_price_shadow`). TS-only: `reject_stage` is free text.
  | 'rtb_price'
  | 'rtb_price_shadow'
  // B-NETEV-REFUSAL-INSTRUMENT (row 152): site A0, the entry fill-policy refusal before the SQE (source
  // `signal-orchestrator`), and site B1, the refresh's SQE re-evaluation failure (source `rtb-refresh`). TS-only, as above.
  | 'fill_policy'
  | 'rtb_revalidate';

/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, P-4): what became of one `archiveSignalEval` call, so a caller that must ACCOUNT
 * for its captures (the refusal capture ledger) can tell a written-to-buffer row from a deliberately skipped one. Every
 * pre-existing caller ignores the return, which stays compatible.
 *  - 'enqueued'        — the row is in the batch writer's buffer (its later write or loss is reported by the writer's
 *                        outcome listener, `registerArchiveOutcomeListener`)
 *  - 'kill_switch_off' — `signalEvalEnabled` is off; nothing was captured
 *  - 'pre_filter_off'  — the pre-filter kill-switch suppressed a pre_filter / strategy_internal row
 *  - 'not_enqueued'    — the writer refused the row (table not registered); nothing was captured
 */
export type ArchiveSignalEvalStatus = 'enqueued' | 'kill_switch_off' | 'pre_filter_off' | 'not_enqueued';

/**
 * B-NEW-53: the EXACT decision-time replay inputs not derivable from the base
 * archive row. Captured BY VALUE at the hook (the forming bar is destructured to
 * scalars at the detect site — never a live reference). Present only when the
 * hook can supply it; capture is additionally gated per-asset-class at write time.
 */
export interface SignalEvalProvenanceInput {
  /** The in-progress (forming) 15m bar the engine evaluated — the irreducible gap. */
  formingBar?: {
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    timestamp?: number; // forming bucket epoch (ms); omitted/null if the bar carried no usable time
  };
  /** Reference to the settled bar-set already persisted in *_ohlc_15m_snapshot. */
  settledBucketTs?: Date | number;
  settledBarCount?: number;
  barIntervalSec?: number;
  /** B-PAPER-LANE-PROVENANCE (row 106, Step-4 C-1): true only when `barIntervalSec` was DERIVED from the forming and
   *  settled bar times; false when it is the 900 s fallback. A fallback interval cannot show a pattern's bars captured. */
  barIntervalDerived?: boolean;
  /** RI-a checksum: the resolved stop/target LEVELS the engine produced. */
  resolvedStopPrice?: number;
  resolvedTargetPrice?: number;
  /** P19-B8.5b (OBJ-1): the decision-time indicator scalars the strategies read
   *  (BY VALUE at the hook — the exact numbers the detect saw, for a detect that takes `indicators`; for the
   *  crypto detects that do not — abcd_long, breakout, range_trading — they are the symbol's decision-time MCE
   *  state, not detect inputs: B-PAPER-LANE-PROVENANCE Step-4 C-1). Absent → honest NULL. */
  indicators?: {
    vwap?: number;
    atr?: number;
    sma?: number;
    high24h?: number;
    low24h?: number;
    /** CURRENT volume (indicators.volume — on the VTS lane this is volume24h). */
    currentVolume?: number;
  };
  /** P19-B8.5b (OBJ-1): versioned deterministic hash of the SETTLED bar window —
   *  the byte-parity oracle for every array-fed read at replay. See settledWindowHash(). */
  settledWindowHash?: string;
  /** B-PAPER-LANE-PROVENANCE (row 106, P1): the pattern a pattern-consuming detect took as input. Written to the archive
   *  row's `features.provenance_pattern` (the provenance table's columns are fixed and typed; this batch adds no
   *  migration). `barsCaptured` false ⇒ the pattern was found on bars this record does not hold (a 15m/5m cascade
   *  pattern on a 1H record) — a declared limit, counted as `pattern_bars_not_captured`. */
  pattern?: DecisionPatternProvenance;
}

/** B-PAPER-LANE-PROVENANCE (row 106, P1): the pattern input behind a signal, as the detect received it. */
export interface DecisionPatternProvenance {
  timeframe?: string;
  type?: string;
  strength?: number;
  barsCaptured: boolean;
}

const PATTERN_TIMEFRAME_SEC: Record<string, number> = { '1h': 3600, '15m': 900, '5m': 300 };

/**
 * B-PAPER-LANE-PROVENANCE (row 106, P1): describe a pattern input against the bars the provenance record holds. The
 * bars are captured only when the pattern's timeframe is the record's bar interval; an unknown timeframe cannot be
 * shown to match, so it reads as not captured (counted, never assumed).
 */
export function patternProvenanceFor(
  pattern: { pattern?: string; strength?: number; metadata?: { timeframe?: unknown } } | null | undefined,
  /** The provenance record the pattern is described against. Its interval counts only when it was derived from the bar
   *  times (Step-4 C-1): the 900 s fallback equals the 15m timeframe and would otherwise read a pattern as captured. */
  record: Pick<SignalEvalProvenanceInput, 'barIntervalSec' | 'barIntervalDerived'> | undefined,
  /** True only where the caller scanned THESE bars for this pattern on the line before (the crypto pattern pool):
   *  the bars are the record's by construction, whatever the timeframe tag says. */
  foundOnRecordBars = false,
): DecisionPatternProvenance | undefined {
  if (!pattern) return undefined;
  const timeframe = typeof pattern.metadata?.timeframe === 'string' ? pattern.metadata.timeframe : undefined;
  const sec = timeframe !== undefined ? PATTERN_TIMEFRAME_SEC[timeframe] : undefined;
  const barIntervalSec = record?.barIntervalDerived === true ? record.barIntervalSec : undefined;
  return {
    timeframe,
    type: pattern.pattern,
    strength: typeof pattern.strength === 'number' && Number.isFinite(pattern.strength) ? pattern.strength : undefined,
    barsCaptured: foundOnRecordBars || (sec !== undefined && barIntervalSec !== undefined && sec === barIntervalSec),
  };
}

/**
 * B-PAPER-LANE-PROVENANCE (row 106, P1/P2): stamp a signal with its decision provenance — a COPY of the per-symbol
 * base (the bars and indicator scalars its detect received), plus the pattern input where there was one. The field is
 * `decisionProvenance`, never `ohlcData`: a signal carrying `ohlcData` wakes four dormant modulators in the signal
 * orchestrator's sizing path (pre-audit F-3). Nested objects are copied so no two signals share one, and a later
 * change to one signal's record cannot reach another's. No base (no bars) ⇒ the signal is left unstamped, and the
 * archive write site counts it as `no_bars`.
 */
export function attachDecisionProvenance(
  signal: { decisionProvenance?: SignalEvalProvenanceInput },
  base: SignalEvalProvenanceInput | undefined,
  pattern?: DecisionPatternProvenance,
): void {
  if (!base) return;
  signal.decisionProvenance = {
    ...base,
    formingBar: base.formingBar ? { ...base.formingBar } : undefined,
    indicators: base.indicators ? { ...base.indicators } : undefined,
    pattern: pattern ? { ...pattern } : undefined,
  };
}

/**
 * B-PAPER-LANE-PROVENANCE (row 106, P3): the provenance object one archive write passes — the signal's decision
 * provenance with THAT stage's resolved levels. Undefined provenance ⇒ undefined, and the miss is counted `no_bars`
 * against the class, so a birth path that never stamps shows up as a count rather than as silence.
 */
export function provenanceForWrite(
  decisionProvenance: SignalEvalProvenanceInput | undefined,
  mode: RunMode,
  assetClass: string,
  resolvedStopPrice: number | undefined,
  resolvedTargetPrice: number | undefined,
): SignalEvalProvenanceInput | undefined {
  if (!decisionProvenance) {
    noteProvenanceNoBars(mode, assetClass);
    return undefined;
  }
  return { ...decisionProvenance, resolvedStopPrice, resolvedTargetPrice };
}

/**
 * B-PAPER-LANE-PROVENANCE (row 106, P1): the crypto OHLC cache's candles carry `time` in SECONDS and string prices, and
 * no `timestamp`. Convert them for `buildBarProvenance` with `timestamp = time * 1000` — the conversion the crypto VTS
 * uses (`vts-runner.ts`, the B-NEW-53 OHLCCandle.time-is-SECONDS fix). A bar with no usable time keeps NaN, which
 * `buildBarProvenance` already turns into a null column. Copies by value, so a later change to the cache array cannot
 * reach the record.
 */
export function cacheCandlesToProvenanceBars(
  candles: ReadonlyArray<any> | undefined,
): Array<{ open: number; high: number; low: number; close: number; volume: number; timestamp: number }> | undefined {
  if (!Array.isArray(candles) || candles.length === 0) return undefined;
  return candles.map((c: any) => ({
    open: parseFloat(c.open),
    high: parseFloat(c.high),
    low: parseFloat(c.low),
    close: parseFloat(c.close),
    volume: parseFloat(c.volume ?? '0'),
    timestamp:
      c.timestamp != null ? Number(c.timestamp)
      : c.time != null ? Number(c.time) * 1000
      : NaN,
  }));
}

/**
 * B-PAPER-LANE-PROVENANCE (row 106, P5 / OBJ-3): the silent provenance drops, counted. Per run mode AND asset class —
 * the VTS writes through this same function, so a class-only key would pool VTS drops into the paper figures — since
 * boot (in process memory; Step 7 reads them per boot). Overflow is NOT here: the batch writer ledgers it per table.
 *   flag_off_or_unloaded — a provenance object was supplied but the class flag read false; `provenanceCaptureEnabled`
 *                          fails closed, so a cold config cache or an unknown class reads the same and is named so;
 *   allocator_empty      — the id block was momentarily empty, so the row got no app-supplied id to link;
 *   no_bars              — counted at the paper call sites: a signal reached an archive write with no provenance object;
 *   pattern_bars_not_captured — a provenance row was written whose pattern was found on bars it does not hold.
 */
export type ProvenanceDropCause = 'flag_off_or_unloaded' | 'allocator_empty' | 'no_bars' | 'pattern_bars_not_captured';
const provenanceDrops = new Map<string, Record<ProvenanceDropCause, number>>();

function countProvenanceDrop(mode: RunMode, assetClass: string, cause: ProvenanceDropCause): void {
  const key = `${mode || 'unknown_mode'}/${assetClass || 'unstamped'}`;
  let c = provenanceDrops.get(key);
  if (!c) {
    c = { flag_off_or_unloaded: 0, allocator_empty: 0, no_bars: 0, pattern_bars_not_captured: 0 };
    provenanceDrops.set(key, c);
  }
  c[cause]++;
}

/** P5: a paper call site reached an archive write with no provenance object (no bars in scope). Never throws. */
export function noteProvenanceNoBars(mode: RunMode, assetClass: string): void {
  try { countProvenanceDrop(mode, assetClass, 'no_bars'); } catch { /* telemetry never throws */ }
}

/** P5: the drop counters, keyed `<mode>/<asset class>`, since boot. A copy — the caller cannot change the counts. */
export function getProvenanceDropStats(): Record<string, Record<ProvenanceDropCause, number>> {
  const out: Record<string, Record<ProvenanceDropCause, number>> = {};
  for (const [k, v] of provenanceDrops) out[k] = { ...v };
  return out;
}

/** Test-only: reset the drop counters. */
export function _resetProvenanceDropStatsForTest(): void {
  provenanceDrops.clear();
}

/**
 * B-NEW-53: build a provenance input by snapshotting the in-progress (forming)
 * bar of `bars` BY VALUE — the last element — plus a settled-bar-set reference.
 * Shared by every archive hook (xStock `eval-cycle.ts`, crypto `vts-runner.ts`)
 * so the forming-bar snapshot logic lives in exactly one place. The bar interval
 * is derived from the spacing of the last two bars (15m → 900, 60m → 3600), so
 * it stays faithful across asset classes and any future cadence change. Returns
 * undefined for an empty bar array. Pass the resolved stop/target when known.
 */
// P19-B8.5b (OBJ-1): versioned deterministic hash of the SETTLED bar window — the
// byte-parity oracle for array-fed reads at replay (volume walks, patterns, ORB).
// RECIPE (v1, the replay harness MUST use the identical recipe): the sha256
// PREIMAGE is the settled bars ONLY — each as `${ts}|${o}|${h}|${l}|${c}|${v}`
// (fields via String(Number(x)) — NaN serializes as "NaN", honest), bars joined
// by `;`. `swh1:` is a VERSION LABEL prepended to the hex digest AFTER hashing —
// it is NOT part of the hashed input (a harness that salts the preimage with it
// will never match a stored hash). The caller passes an ALREADY-settled window
// (buildBarProvenance slices off the forming bar); the harness must hash its
// settled window as-is, NOT re-slice — the byte-parity oracle holds only if
// capture and replay slice identically. The version prefix makes any future
// recipe change distinguishable in-data.
function settledWindowHash(
  settledBars: ReadonlyArray<{ open: number; high: number; low: number; close: number; volume: number; timestamp: number }>,
): string | undefined {
  if (settledBars.length === 0) return undefined;
  try {
    const body = settledBars
      .map((b) => `${String(Number(b.timestamp))}|${String(Number(b.open))}|${String(Number(b.high))}|${String(Number(b.low))}|${String(Number(b.close))}|${String(Number(b.volume))}`)
      .join(';');
    return 'swh1:' + createHash('sha256').update(body).digest('hex');
  } catch { return undefined; } // hashing must never break a telemetry write
}

export function buildBarProvenance(
  bars: ReadonlyArray<{ open: number; high: number; low: number; close: number; volume: number; timestamp: number }> | undefined,
  stopPrice?: number,
  targetPrice?: number,
  // P19-B8.5b (OBJ-1): the decision-time indicator scalars, snapshotted BY VALUE at the
  // hook (the exact numbers the detect saw, where the detect takes `indicators`; see the field doc above for the
  // three crypto detects that do not). Optional — reject-capture hooks without an
  // indicators object in scope pass nothing (honest NULL columns).
  indicators?: { vwap?: number; atr?: number; sma?: number; high24h?: number; low24h?: number; currentVolume?: number },
): SignalEvalProvenanceInput | undefined {
  const n = Array.isArray(bars) ? bars.length : 0;
  if (n === 0) return undefined;
  const fb: any = bars![n - 1];
  const settled: any = n >= 2 ? bars![n - 2] : undefined;
  // Guard non-finite timestamps: a bar may carry a NaN/undefined time (some feeds
  // populate OHLCV but not the time field). NEVER emit NaN — `forming_bar_ts` and
  // `settled_bucket_ts` are bigint/timestamptz and reject NaN, which would drop the
  // whole row at flush. Non-finite → null/undefined; the OHLCV + constants + levels
  // still persist. Interval falls back to 900 when it can't be derived.
  const fbTs = Number(fb.timestamp);
  const settledTs = settled ? Number(settled.timestamp) : NaN;
  const intervalDerived = Number.isFinite(fbTs) && Number.isFinite(settledTs) && fbTs > settledTs;
  const intervalSec = intervalDerived ? Math.round((fbTs - settledTs) / 1000) : 900;
  return {
    formingBar: {
      open: Number(fb.open),
      high: Number(fb.high),
      low: Number(fb.low),
      close: Number(fb.close),
      volume: Number(fb.volume),
      timestamp: Number.isFinite(fbTs) ? fbTs : undefined,
    },
    settledBucketTs: Number.isFinite(settledTs) ? settledTs : undefined,
    settledBarCount: Math.max(0, n - 1),
    barIntervalSec: intervalSec,
    barIntervalDerived: intervalDerived,
    resolvedStopPrice: stopPrice,
    resolvedTargetPrice: targetPrice,
    // P19-B8.5b (OBJ-1): pass-through scalars + the settled-window byte-parity hash
    // (over bars[0..n-2] — the settled set, excluding the forming bar).
    indicators,
    settledWindowHash: settledWindowHash(bars!.slice(0, n - 1)),
  };
}

export interface SignalEvalArchiveInput {
  /** ITEM-4 step 2 (D1): REQUIRED — the producer's carried mode tag ('vts' | 'paper_sim' | 'live'). */
  mode: RunMode;
  capturedAt?: Date | number;
  symbol: string;
  exchange: string;
  assetClass: string;
  source: SignalEvalSource;
  strategy: string;
  regimeLabel?: string;
  rejectStage: RejectStage;
  finalScore?: number;
  confidenceModulated?: number;
  features?: Record<string, unknown>;
  modulators?: Record<string, unknown>;
  gateDecision?: Record<string, unknown>;
  /** B-NEW-53: decision-provenance for exact future replay (telemetry-only). */
  provenance?: SignalEvalProvenanceInput;
}

/**
 * P19-B5a: thin wrapper for ACTIVE-PATH pre_filter reject capture from the
 * crypto scanners (market-scanner global filters + fx5-scanner family/pattern
 * IMF). Centralizes the fixed pre_filter row shape so the scanner call-sites
 * stay one-liners and the semantics live in exactly one place:
 *   - rejectStage = 'pre_filter' (the pair was evaluated against a quality/
 *     liquidity bar and FAILED — not an eligibility exclusion);
 *   - the row's score columns stay NULL: no score is written at this stage (Langston
 *     rule). That is a statement about THIS ROW, not about the pair — the same pair can
 *     fail one family here and still be scored by the signal orchestrator in the same
 *     scan pass (B-TRADE-RECORD-JOINABILITY OBJ-2, C-8);
 *   - `scanPassId` (B-TRADE-RECORD-JOINABILITY P4a, row 114) names the FX5 scan pass that
 *     evaluated the pair, written at gate_decision.scanPassId. The same id is stamped on the
 *     pool entry that pass creates and copied onto the orchestrator's `sqe` / `admitted`
 *     rows, so a pair's "filtered out" and "scored" records of one pass join on it. It is
 *     REQUIRED here so no call site can drop it silently; `null` means the caller had no
 *     scan pass (never written by the FX5 path), and it is written last so a gateDetail
 *     key cannot overwrite it;
 *   - strategy defaults to 'none'; family-IMF rows pass the FAMILY name here, so
 *     at pre_filter the `strategy` column carries a family, NOT a strategy
 *     (query convention: reject_stage='pre_filter' AND label LIKE 'family_imf%');
 *   - the failing gate label + observed/threshold detail go in gate_decision.
 * Fire-and-forget + try/catch: a telemetry write must NEVER throw into the scan
 * path (B11/§11 — telemetry degrades silently, never backpressures the cycle).
 * The CALLER gates on the canonical active-mode SoT (isEngineActive /
 * !isPassiveLearning), so NOTHING is written while the engine is in VTS/passive
 * learning — these are the active-pipeline reject sites, dormant until paper-
 * active turns on (the gate_decision table is expected EMPTY mid-Phase-19-build).
 */
export function capturePreFilterReject(args: {
  mode: RunMode;
  symbol: string;
  exchange: string;
  assetClass: string;
  source: SignalEvalSource;
  label: string;
  strategy?: string;
  gateDetail?: Record<string, unknown>;
  scanPassId: string | null;
}): void {
  try {
    archiveSignalEval({
      mode: args.mode,
      symbol: args.symbol,
      exchange: args.exchange,
      assetClass: args.assetClass,
      source: args.source,
      strategy: args.strategy ?? 'none',
      rejectStage: 'pre_filter',
      // the row's score columns stay null — no score is written at this stage (C-8).
      // Both named keys are written AFTER the detail spread, so a detail key cannot overwrite either (row 114 C-11).
      gateDecision: { ...(args.gateDetail ?? {}), label: args.label, scanPassId: args.scanPassId },
    });
  } catch {
    /* B5a: telemetry must never throw into the scan path (Langston Step-4 (c)). */
  }
}

export function archiveSignalEval(input: SignalEvalArchiveInput): ArchiveSignalEvalStatus {
  const cfg = getArchiveConfig();
  if (!cfg.signalEvalEnabled) return 'kill_switch_off';
  // Kill-switch: when pre-filter capture is OFF, only admitted + post-SQE rows
  // make it through. This is the D.2 escape valve for volume worst-case.
  if (
    !cfg.signalEvalPreFilterEnabled &&
    (input.rejectStage === 'pre_filter' || input.rejectStage === 'strategy_internal')
  ) {
    return 'pre_filter_off';
  }

  ensureSignalEvalArchiverRegistered();

  const capturedAt =
    input.capturedAt instanceof Date
      ? input.capturedAt
      : input.capturedAt !== undefined
      ? new Date(input.capturedAt)
      : new Date();

  // B-NEW-53: decision-provenance. Capture only when the hook supplied it AND
  // capture is enabled for this asset class — read per class from `module_constants`,
  // `data_archive.b_new_53_provenance_capture_enabled` (never stated here: a live value).
  // The link id is drawn from signal_eval_archive_id_seq via an amortized
  // block allocator (no hot-path DB round-trip). If the block is momentarily
  // empty, `archiveId` is undefined → the base row uses the DB DEFAULT and this
  // decision simply gets no provenance row (coverage < 100%, allowed by C1).
  const wantProvenance =
    input.provenance !== undefined && provenanceCaptureEnabled(input.assetClass);
  const archiveId: number | undefined = wantProvenance ? takeArchiveId() : undefined;
  // B-PAPER-LANE-PROVENANCE (row 106, P5): both silent drops are now counted — only when a provenance object was
  // actually supplied, so a writer that never offers one (e.g. a pre_filter row) does not read as a drop.
  if (input.provenance !== undefined) {
    if (!wantProvenance) countProvenanceDrop(input.mode, input.assetClass, 'flag_off_or_unloaded');
    else if (archiveId === undefined) countProvenanceDrop(input.mode, input.assetClass, 'allocator_empty');
  }
  const provenancePattern = wantProvenance && archiveId !== undefined ? input.provenance!.pattern : undefined;

  const enqueued = enqueueArchiveRow(TABLE, {
    // undefined → SQL DEFAULT (sequence); a number → app-supplied (links to provenance)
    id: archiveId,
    captured_at: capturedAt,
    symbol: input.symbol,
    exchange: input.exchange,
    asset_class: input.assetClass,
    mode: input.mode, // ITEM-4 step 2 (D1): the CALLER's carried tag — never a global lookup
    source: input.source,
    strategy: input.strategy,
    regime_label: input.regimeLabel ?? null,
    reject_stage: input.rejectStage,
    final_score: input.finalScore ?? null,
    confidence_modulated: input.confidenceModulated ?? null,
    // ITEM-4 step-2b (2026-06-10) — the B.3 would_admit bridge, v0:
    // VTS rows get tagged with the single-check verdict "vts finalScore >=
    // PAPER-mode SQE finalScoreMin (this asset class)". Basis + threshold are
    // stamped so consumers know exactly what v0 means (see would-admit-cache
    // header + #211 — VTS finalScore is a different implementation than the
    // orchestrator's). null + 'thresholds_not_warm' while the TTL cache fills.
    features: {
      schema_version: 1,
      ...(input.features ?? {}),
      // B-PAPER-LANE-PROVENANCE (row 106, P1): the pattern input, on the row whose id links the provenance sibling.
      ...(provenancePattern !== undefined ? { provenance_pattern: provenancePattern } : {}),
      ...(input.mode === 'vts'
        ? (() => {
            // N1 (Langston): EVERY post-deploy VTS row carries a basis —
            // rows without a finite finalScore are distinguishable from
            // pre-deploy rows in Phase-25 slicing.
            if (!Number.isFinite(input.finalScore)) {
              return { would_admit_v0: null, would_admit_basis: 'no_final_score' };
            }
            const thr = getPaperFinalScoreMinSync(input.assetClass);
            return thr === null
              ? { would_admit_v0: null, would_admit_basis: 'thresholds_not_warm' }
              : {
                  would_admit_v0: (input.finalScore as number) >= thr,
                  would_admit_basis: 'final_score_vs_paper_finalScoreMin',
                  would_admit_threshold: thr,
                };
          })()
        : {}),
    },
    modulators: { schema_version: 1, ...(input.modulators ?? {}) },
    gate_decision: { schema_version: 1, ...(input.gateDecision ?? {}) },
  });

  if (wantProvenance && archiveId !== undefined) {
    const p = input.provenance!;
    const fb = p.formingBar;
    // Re-resolve + hash the strategy's detect constants (cheap pure cache lookup,
    // the same most-specific-wins set detect used) and record a novel version.
    const constants = resolveConstantsProvenance(input.strategy, input.assetClass);
    if (constants) recordConstantsVersion(constants, input.assetClass, input.strategy);
    const settledBucketTs =
      p.settledBucketTs instanceof Date
        ? p.settledBucketTs
        : p.settledBucketTs !== undefined
        ? new Date(p.settledBucketTs)
        : null;
    if (provenancePattern !== undefined && !provenancePattern.barsCaptured) {
      countProvenanceDrop(input.mode, input.assetClass, 'pattern_bars_not_captured');
    }
    // B-PAPER-LANE-PROVENANCE (row 106, F-7): the return is deliberately not read. Its only refusing branch is an
    // unregistered table, and `ensureSignalEvalArchiverRegistered()` above registers this table unconditionally on
    // every call before this line — so it cannot refuse here. A buffer overflow is ledgered by the batch writer itself
    // (per table, `overflowDrops` + `notifyLost`), not through this return.
    enqueueArchiveRow(PROVENANCE_TABLE, {
      captured_at: capturedAt,
      archive_id: archiveId,
      symbol: input.symbol,
      strategy: input.strategy,
      asset_class: input.assetClass,
      forming_open: fb?.open ?? null,
      forming_high: fb?.high ?? null,
      forming_low: fb?.low ?? null,
      forming_close: fb?.close ?? null,
      forming_volume: fb?.volume ?? null,
      forming_bar_ts: fb?.timestamp ?? null,
      settled_bucket_ts: settledBucketTs,
      settled_bar_count: p.settledBarCount ?? null,
      bar_interval_sec: p.barIntervalSec ?? null,
      constants_hash: constants?.hash ?? null,
      resolved_stop_price: p.resolvedStopPrice ?? null,
      resolved_target_price: p.resolvedTargetPrice ?? null,
      // P19-B8.5b (OBJ-1): the five read-surface scalars + current volume + the
      // settled-window hash. Honest NULL where the hook had no indicators in scope.
      ind_vwap: p.indicators?.vwap ?? null,
      ind_atr: p.indicators?.atr ?? null,
      ind_sma: p.indicators?.sma ?? null,
      ind_high24h: p.indicators?.high24h ?? null,
      ind_low24h: p.indicators?.low24h ?? null,
      ind_current_volume: p.indicators?.currentVolume ?? null,
      settled_window_hash: p.settledWindowHash ?? null,
    });
  }
  return enqueued ? 'enqueued' : 'not_enqueued';
}
