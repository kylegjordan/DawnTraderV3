/**
 * ════════════════════════════════════════════════════════════════════════════
 * B79.0m.b2 — xstock_spot VTS evaluation cycle (parallel pattern path + fan-out)
 * ════════════════════════════════════════════════════════════════════════════
 *
 * Per-pair post-filter chain for xstock_spot. Called from xstockSpotScanner
 * for each pair with enough OHLC history (the old per-pair freshness gate is gone — B-NEW-34). Mirrors crypto's `fx5-scanner.ts`
 * + `vts-runner.ts` shape EXACTLY (architectural lock per Kyle directive
 * 2026-05-11 + Langston rev2 sign-off): same 6 filter paths (5 quant families
 * + 1 pattern), same fan-out (a pair passing N families + pattern produces
 * `N + 1` evaluation entries), same family-routed strategy iteration via
 * `STRATEGY_FAMILY_MAP`, same per-pair post-detect math, same exit cycle.
 * Differences live in DB rows (`screener_filters` + `module_constants`), NOT
 * code.
 *
 * Pipeline:
 *
 *   market-hours → global-filter → MCE → family-IMF (5 lanes) || pattern-filter
 *      ↓                                       ↓                     ↓
 *      reject                          one lane per passed family + (if pattern passed) one pattern lane
 *                                                       ↓
 *                                       per-lane strategy iteration:
 *                                         - pattern lane → STRATEGY_FAMILY_MAP[s] === 'pattern'
 *                                         - family lane → primary OR hybrid OR multi-family match
 *                                                       ↓
 *                                       detect → setup-hash → finalScore → Net-EV → archive → registerOpenVtsTrade
 *
 * SQE is intentionally NOT called (crypto VTS doesn't call SQE either —
 * confirmed via grep on `vts-runner.ts`). Active-trading dispatch is
 * separately wired via signal-orchestrator.
 *
 * Setup-hash dedupe is assetClass-keyed via `isIdenticalXstockSetupSuppressed`
 * (Langston rev2 R6 from B79.0m.b). Pattern-pool guardrails (final_score_floor
 * = 0.45, max_position_pct = 0.50) live in `module_constants.pattern_pool_
 * gates.xstock_spot.*` and are consumed downstream (not enforced here at
 * Layer-1; calibration debt — see BATCH_79_0m_b2_PRE_AUDIT.md §-1.10).
 * ════════════════════════════════════════════════════════════════════════════
 */

import { getMarketContextEngine } from '../../services/market-context-engine.js';
import { buildB68_3Alternate, computePairCorrelation, resolveCorrelationInputs } from '../../core/metrics/pair-correlation.js';
// B-VTS-REPLAY-GAPS (P-4.1): every pair-correlation skip is counted (S1 and S7 below; S2 stays an error).
import { recordCorrelationSkip } from '../../services/correlation-skip-recorder.js';
import { emitAblationRecord } from '../../services/factor-ablation-emitter.js';
import { recordNormalizerAtr } from '../../strategies/guard-eval-tracker.js'; // #371
// B-XSTOCK-GLOBALS (Kyle-raised 2026-06-18): the per-class GLOBAL market-structure
// cache getters. getMarketIndicators('xstock_spot') populates these every cycle; the
// xStock VTS open-path reads them here to stamp the at-open global snapshot (the crypto
// inline path at vts-runner.ts:1561-1576 does the equivalent; the xStock caller did not,
// so every xStock VTS row persisted blank globalRegime/Friction/DBS — UI "—"/"pending").
import { getCurrentRegime, getGlobalFriction, getLastGlobalDBSCategory, getLastGlobalDBSScore } from '../../services/market-indicators.js';
import { recordSyncSpan, syncSpanStart } from '../../services/scan-stall-instrument.js';
import {
  getStrategiesForRegime,
  isStrategyEnabledForAssetClass,
  normalizeStrategy,
  STRATEGY_FAMILY_MAP,
  type StrategyFamily,
} from '../../config/canonical-regime-strategy-map.js';
import {
  callStrategyDetect,
  registerOpenVtsTrade,
  mintVtsTradeId,
  type RegisterOpenVtsTradeInput,
  maybeOpenTwin,
  isIdenticalXstockSetupSuppressed,
  computeFinalScore,
  checkPreOpenGates,
  VTS_NET_EV_FLOOR,
} from '../../services/vts-runner.js';
// P19-B7.2d (#434): the SHARED maker/taker decision + B7.2c pending lifecycle, wired
// into this lane at parity with crypto's vts-runner placement (B7.2b :1688 + B7.2c :1944).
import { applyMakerTakerFillPolicy, decideMakerTaker, entryUrgencyClassForFamily } from '../../core/math/maker-taker-decision.js';
import { resolveFillPolicy, resolveMakerTakerHaircut, resolveMakerMaxPendingMs } from '../../services/maker-taker-config.js';
import { isMarketableAtPlacement } from '../../core/trading/pending-maker-logic.js';
// P19-B4a (C2): xStock active-path dispatch (stamp-at-source wire-in; dormant until B7b).
import { dispatchXstockActiveSignal } from './active-dispatch.js';
import { buildXstockDetectIndicators, detectDbsScoreOf } from './detect-indicators.js';
import { resetNullReason, getNullReason } from '../../utils/null-reason-tracker.js';
import { isXstockMarketOpenUTC } from './market-hours.js';
import { evaluateXstockGlobalFilter } from './global-filter.js';
import { evaluateXstockFamilyIMF } from './imf-evaluator.js';
import { evaluateXstockPatternFilter } from './pattern-filter.js';
import { scanPatterns } from '../../services/pattern-recognizer.js';
import { buildXstockStrategyPatternInput } from './pattern-input.js'; // T-W20C-SCALAR-LEG: shared with the replay
// reorg-B3.3x (2026-06-24): the SHARED VTS gate (reorg-B2 normalizer + reorg-B3.2 tag-don't-drop +
// reorg-B3.3y target<=entry validity) — the same one crypto vts-runner runs. Unifies xStock VTS gating
// onto the one SSOT instead of a hand-rolled second copy (Langston Option B).
import { GLOBAL_CONSTANTS } from '../../strategies/strategy-helpers.js';
import { evaluateGridForTagging } from '../../core/calculations/venue-price-grid.js';
import { resolveVenueGrid } from '../../markets/venue-grid-resolver.js';
import { normalizeAndGateTarget } from '../../core/calculations/signal-target-normalizer.js';
import { getPerClassTargetGate } from '../../core/calculations/expectancy.js';
import { computeRealHybridScore, computeRealDecayPenalty } from '../../core/utils/vts-real-score.js';
import { getPredictiveConfidence } from '../../core/utils/score-calculator.js';
import { calculateRegimeScore } from '../../core/metrics/market-regime.js';
import { getCachedCostMetrics, getFrictionForAssetClass } from '../../core/math/cost-model.js';
import { composeVtsLegFriction, entryPriceBasisFor } from '../../core/trading/vts-friction.js';
import { selectVtsXstockEntryAsk, vtsXstockSideSize } from './vts-xs-select.js';

/** The VTS xStock entry's fixed USD exposure — the booked `dollarValue` AND the size test's notional (row 2 inc B, P3),
 *  one constant so the two can never disagree. */
const VTS_XSTOCK_ENTRY_DOLLAR_VALUE = 150;
import { refuseTakerBooking, bookedQuantity } from '../../core/trading/entry-booking.js';
import { rebaseLevels, type LevelSpec } from '../../core/trading/level-rebase.js'; // #1250 P5 — the VTS twin of the active re-base
import { validateStopDistance } from '../../strategies/strategy-helpers.js'; // #1250 P5 — the plan's floor at the fill
import { entryWindowRefusalAt } from '../../core/trading/entry-window.js'; // B-ENTRY-GATE (#1224) P3v
import type { VtsBookingRefusalReason } from '../../core/trading/vts-booking-refusal.js'; // #1130 P1
import type { XsQuoteRow } from './vts-xs-instrument.js';
import { getCachedNumberRequired } from '../../services/module-constants-service.js';
import type { SignalEvalArchiveInput } from '../../services/data-archive/signal-eval-archiver.js';
import { buildBarProvenance } from '../../services/data-archive/signal-eval-archiver.js'; // B-NEW-53 shared forming-bar snapshot
import { buildMacroSnapshot } from './macro-snapshot.js'; // P19-B5b (#94): xStock decision-time macro snapshot
import { db } from '../../db.js';
import { sql } from 'drizzle-orm';
import type { OHLCData } from '../../types/market-regime.types';

const _XSTOCK_GK = { exchange: '*', assetClass: 'xstock_spot', strategy: '*', regime: '*' };

// B-NEW-34 (2026-05-15): `fetchXstockOHLC` REMOVED. Replaced by the
// `xstockOhlcCache` (server/services/xstock-ohlc-cache.ts) which aggregates
// 60-min + 240-min bars from `xstock_spot_ohlc_1m` via SQL rollup and caches
// with 5-min TTL. Scanner now fetches the batch up-front per cycle and
// passes pre-rolled bars into evaluateXstockPairForVTS — no per-pair 1-min
// query in the hot loop.
//
// xstock_spot_ohlc_1m remains the long-term canonical 1-min store (B74
// archive). Backtesting + ML training paths still query it directly.

const ASSET_CLASS = 'xstock_spot' as const;

/**
 * Per-cycle pre-loaded screener_filters config bundle. Loaded ONCE at the top
 * of scanner.runCycle (mirroring crypto fx5-scanner.ts:737-815 which loads
 * `vts_quant` + `vts_pattern` + 5 family rows once per cycle and passes them
 * through). Pre-bundle, each filter function did its own per-pair DB lookup
 * — for a 234-fresh-pair cycle that's 7 lookups × 234 pairs = 1638 redundant
 * round-trips to Supabase, saturating the connection pool and dragging
 * cycle time from ~22s to 280s+.
 */
export interface XstockFilterConfigBundle {
  globalQuant: any | null;             // screener_filters row for 'active_quant'
  pattern: any | null;                 // screener_filters row for 'vts_pattern' or 'active_pattern'
  families: Map<string, any>;          // 5 entries: 'vts_trend' .. 'vts_strong_trend'
}

import { storage } from '../../storage.js';

const FAMILY_PATHS_FOR_BUNDLE = ['vts_trend', 'vts_reversal', 'vts_breakout', 'vts_oscillator', 'vts_strong_trend'] as const;

export async function loadXstockFilterConfigs(mode: 'paper' | 'live'): Promise<XstockFilterConfigBundle> {
  const globalQuant = await storage.getScreenerFilters({ mode, assetClass: 'xstock_spot', filterPath: 'active_quant' }).catch(() => null);
  const patternPath = mode === 'paper' ? 'vts_pattern' : 'active_pattern';
  const pattern = await storage.getScreenerFilters({ mode, assetClass: 'xstock_spot', filterPath: patternPath }).catch(() => null);
  const families = new Map<string, any>();
  for (const fp of FAMILY_PATHS_FOR_BUNDLE) {
    const row = await storage.getScreenerFilters({ mode, assetClass: 'xstock_spot', filterPath: fp }).catch(() => null);
    if (row) families.set(fp, row);
  }
  return { globalQuant, pattern, families };
}

const XSTOCK_BENCHMARKS: ReadonlySet<string> = new Set([
  'SPY/USD',
  'QQQ/USD',
  'IWM/USD',
  'DIA/USD',
  'GLD/USD',
]);

function isXstockBenchmark(symbol: string): boolean {
  return XSTOCK_BENCHMARKS.has(symbol);
}

export interface XstockEvalCycleCounters {
  pairsEntered: number;
  pairsFailedMarketHours: number;
  pairsFailedGlobalFilter: number;
  pairsFailedAllFamilies: number;
  pairsPassedFamilies: number;
  // B79.0m.b2 — pattern path counters
  pairsPassedPattern: number;
  pairsFailedPattern: number;
  patternRejectByMinHistory: number;     // Langston rev1 edit #7 — instant tripwire for §-1.1 implementation
  patternFanOut: number;                  // pairs admitted to pattern lane (1 per pair max — not multi-fanout like families)
  strategiesEvaluated: number;
  strategyNulls: number;
  // B-XSTOCK-DBS-TO-STRATEGIES (#1235, OBJ-3): detect-input coverage. detectEvals = strategy detect
  // calls; dbsCarriedEvals = those whose input carried a non-null dbsScore; dbsGe035Evals = those
  // whose score is >= 0.35 — a FIXED DISTRIBUTION BUCKET, NOT the guard threshold (the guards read
  // `strategy_dbs_routing_guards.dbs_min_threshold` / `counter_trend_long_dbs_floor` from the DB, and
  // those can move by SQL; this bucket deliberately does not, so the series stays comparable). Counted
  // per detect call (strategy-weighted: one pair's score counts once per strategy), so it is a
  // different population from the archive-row coverage. Reported, not thresholded: a coverage of zero
  // means the hand-off is inert.
  detectEvals: number;
  dbsCarriedEvals: number;
  dbsGe035Evals: number;
  signalsGenerated: number;
  signalsArchived: number;
  signalsRejectedBySQE: number;
  tradesOpened: number;
  errors: number;
  // B79.0m.b2-followup (2026-05-12): per-lane (quant vs pattern) split for the
  // VTS Evaluation Detail panel. The endpoint was hardcoding patternPairs
  // Evaluated/StrategyEvaluations/SignalsGenerated to 0, leaving the panel
  // showing "pattern path goes dead after VTS destination." These counters
  // populate from the lane-iteration loop so the panel shows real numbers.
  quantPairsEvaluated: number;        // unique pairs that hit ≥1 family lane
  patternPairsEvaluated: number;      // unique pairs that hit the pattern lane
  quantStrategiesEvaluated: number;   // strategy-detect calls inside family lanes
  patternStrategiesEvaluated: number; // strategy-detect calls inside the pattern lane
  quantStrategyNulls: number;
  patternStrategyNulls: number;
  quantSignalsGenerated: number;
  patternSignalsGenerated: number;
  // B-NEW-9 per-lane trade counts (2026-05-12). Distinct from
  // *SignalsGenerated which is post-detect (pre-gate). These two are the
  // actual "trade was opened" counters, per lane.
  quantTradesOpened: number;
  patternTradesOpened: number;
  quantSignalsRejected: number;       // post-detect rejection (Net EV gate or pre-open)
  patternSignalsRejected: number;
  // B79.0m.b2-followup: setup-hash dedupe was a silent `continue;` —
  // strategy fires a signal but it dedupes against a prior identical setup
  // and the signal vanishes with no counter. Result: signalsGenerated > 0
  // while tradesOpened = 0 with no visible reason in the diagnostics panel.
  setupHashDeduped: number;
  // B79.0m.b2 Langston Step 4 nit #7 (2026-05-11): counter for silent archive
  // failures in the 4 archiveSignalEval try/catch blocks (strategy_internal,
  // sqe, tcl, admitted). Currently swallowed `catch { /* hot path */ }` per
  // pre-existing crypto pattern; this counter surfaces them in PM2 logs +
  // the diagnostics endpoint so a schema drift or insert failure isn't
  // invisible.
  archiveFailures: number;
  globalFilterCounters: Record<string, number>;
  imfFilterCounters: Record<string, number>;
  patternFilterCounters: Record<string, number>;  // B79.0m.b2 — pattern-side merge target
  imfPerMetric: { failedLQ: number; failedVN: number; failedCorr: number; failedDI: number; refusedNullThreshold: number; passed: number; total: number };
  imfPerFamily: Record<string, { evaluated: number; failedLQ: number; failedVN: number; failedCorr: number; failedDI: number; refusedNullThreshold: number; passed: number }>;
  patternPerMetric: { failedLQ: number; failedVN: number; failedDI: number; passed: number; total: number };  // B79.0m.b2
  familyFanOutSum: number;
  familyQualifiedUnique: number;
  benchmarksRemoved: number;
  vtsDestination: number;
  byStrategyNullReasons: Record<string, Record<string, number>>;
  nullReasonAggregate: Record<string, number>;
  /** F-G-1 — VPG tag verdicts on this lane, and the denominator they are drawn from.
   *  ⛔ THESE WERE WRITTEN THROUGH `as any` CASTS AND EXISTED ON NO INTERFACE, WHICH IS EXACTLY
   *  WHY THE CHAIN COMPILED WHILE GOING NOWHERE. `SYSTEM_IMPACT_MAP.md` states a five-step
   *  contract for this counter family — declare, initialise, write, accumulate, expose — and the
   *  batch did step 3 alone. The cast is what made steps 1 and 2 optional. Langston BLOCKER-10. */
  gridEvaluated: number;
  gridTags: Record<string, number>;
  /** `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130) P3-P4: twin attempt outcomes from `maybeOpenTwin` (`attempted`, `opened`,
   *  `disabled`, `skip:<reason>`, `failed:<class>`). Declared + initialised here, accumulated per key in the scanner's
   *  lifetime merge and initializer (C-2), exposed by the xStock filter-diagnostics route. */
  twinOutcomes: Record<string, number>;
  // B-NEW-12.b (2026-05-13): per-lane null-reason aggregates so the panel's
  // Quant + Pattern columns can show their share of each reason against
  // their own evaluation total. Previously the panel rendered the combined
  // aggregate in the Quant column → sums could exceed 100% of quant evals.
  quantNullReasonAggregate: Record<string, number>;
  patternNullReasonAggregate: Record<string, number>;
  byStrategy: Record<string, { evaluated: number; nulls: number; signals: number; rejected: number; trades: number }>;
}

export function makeEmptyXstockCycleCounters(): XstockEvalCycleCounters {
  return {
    pairsEntered: 0,
    pairsFailedMarketHours: 0,
    pairsFailedGlobalFilter: 0,
    pairsFailedAllFamilies: 0,
    pairsPassedFamilies: 0,
    pairsPassedPattern: 0,
    pairsFailedPattern: 0,
    patternRejectByMinHistory: 0,
    patternFanOut: 0,
    strategiesEvaluated: 0,
    strategyNulls: 0,
    detectEvals: 0,
    dbsCarriedEvals: 0,
    dbsGe035Evals: 0,
    signalsGenerated: 0,
    signalsArchived: 0,
    signalsRejectedBySQE: 0,
    tradesOpened: 0,
    errors: 0,
    quantPairsEvaluated: 0,
    patternPairsEvaluated: 0,
    quantStrategiesEvaluated: 0,
    patternStrategiesEvaluated: 0,
    quantStrategyNulls: 0,
    patternStrategyNulls: 0,
    quantSignalsGenerated: 0,
    patternSignalsGenerated: 0,
    quantTradesOpened: 0,
    patternTradesOpened: 0,
    quantSignalsRejected: 0,
    patternSignalsRejected: 0,
    setupHashDeduped: 0,
    archiveFailures: 0,
    globalFilterCounters: {},
    imfFilterCounters: {},
    patternFilterCounters: {},
    imfPerMetric: { failedLQ: 0, failedVN: 0, failedCorr: 0, failedDI: 0, refusedNullThreshold: 0, passed: 0, total: 0 },
    imfPerFamily: {},
    patternPerMetric: { failedLQ: 0, failedVN: 0, failedDI: 0, passed: 0, total: 0 },
    familyFanOutSum: 0,
    familyQualifiedUnique: 0,
    benchmarksRemoved: 0,
    vtsDestination: 0,
    byStrategyNullReasons: {},
    nullReasonAggregate: {},
    gridEvaluated: 0,
    gridTags: {},
    twinOutcomes: {}, // #1130
    quantNullReasonAggregate: {},
    patternNullReasonAggregate: {},
    byStrategy: {},
  };
}

/**
 * B-TRADE-RECORD-JOINABILITY P4(d), xStock leg (row 114; Langston ruled option (b), `1585528182436659261`).
 * Mints the VTS trade id FIRST (`mintVtsTradeId`, the registrar's own template), writes it on the `admitted` row at
 * `gate_decision.signalId` (the key the crypto admitted row and the paper stage rows use), then opens the trade under
 * that same id. So an opened xStock VTS trade's admitted row joins it on `vts_open_trades.id`.
 *
 * ORDER KEPT ON PURPOSE: archive, then register. B-NEW-53.2 (`#208`) placed the archive first so that
 * "admitted-archival stays decoupled from open success" (comment at the call site): every net-EV pass keeps its
 * `admitted` row, including the ones the registrar then refuses (venue-transition pause, duplicate id, persist
 * failure: it returns null and writes no other row for them). Option (b) keeps that record; (a) would have dropped it.
 *
 * READER RULE, in the migration's own words for `exit_strategy_alternates.parent_open_trade_id`
 * (`2026-12-24-b-trade-record-joinability.sql`): "A non-NULL value with no matching vts_open_trades row older than
 * that table's retention is a swept parent, not a broken key." Applied here: an `admitted` row whose `signalId`
 * matches no `vts_open_trades` row is a REFUSED OPEN when its `captured_at` is younger than that retention (a trade is
 * swept only after it closed, so no younger parent can be gone), and refused-or-swept, indistinguishable, when older.
 * Rows written before this batch's deploy carry no `signalId` at all.
 *
 * `buildAdmitted` is a thunk so building the row stays inside the try: a throw while building it counts an archive
 * failure and the open still runs, exactly as before this change.
 */
export async function archiveAdmittedThenOpen(
  xOpenTrade: Omit<RegisterOpenVtsTradeInput, 'id'>,
  counters: Pick<XstockEvalCycleCounters, 'signalsArchived' | 'archiveFailures'>,
  archive: (input: SignalEvalArchiveInput) => unknown,
  buildAdmitted: () => SignalEvalArchiveInput,
): Promise<string | null> {
  const signalId = mintVtsTradeId(xOpenTrade.assetClass);
  try {
    const admitted = buildAdmitted();
    archive({ ...admitted, gateDecision: { ...(admitted.gateDecision ?? {}), signalId } });
    counters.signalsArchived++;
  } catch { counters.archiveFailures++; /* hot path; counter increment only — no log spam */ }
  return registerOpenVtsTrade({ ...xOpenTrade, id: signalId });
}

function mergeCounters(target: Record<string, number>, src: Record<string, number>): void {
  for (const k of Object.keys(src)) {
    target[k] = (target[k] ?? 0) + src[k];
  }
}

// B79.0m.b2 (Langston Step 4 nit #1): EvalLane type + isStrategyEligibleForLane
// helper extracted to `./lane-eligibility.ts` so unit tests can import the
// production function without pulling in the full eval-cycle dependency graph.
// See `b79-0m-b2-lane-eligibility.test.ts`.
import { isStrategyEligibleForLane, type EvalLane } from './lane-eligibility.js';

/**
 * Evaluate a single xstock pair through the full post-filter chain (parallel
 * pattern + family fan-out). Mutates `counters` in-place; never throws.
 */
export async function evaluateXstockPairForVTS(
  symbol: string,
  ohlc: OHLCData[],
  lastPrice: number,
  volume24h: number,
  mode: 'paper' | 'live',
  counters: XstockEvalCycleCounters,
  configs?: XstockFilterConfigBundle,
  // B-NEW-14 (2026-05-14): bid/ask spread % measured at scan time from the
  // latest snap row by the scanner. Threaded into BOTH global filters
  // (quant + pattern) so max_bid_ask_spread runs as a peer global filter
  // on each lane. Sentinel -1 = "data unavailable; skip check".
  bidAskSpreadPct: number = -1,
  // B-PHASE-A2 (2026-05-17): real DBS values pre-computed by the scanner from
  // archived 60-min OHLC bars. When provided, MCE's non-crypto branch reads
  // these directly (replacing the synthesized-neutral fallback). When undefined
  // (insufficient OHLC / ATR=0 / sector missing), MCE synthesizes neutral as
  // before — preserves current behavior for thin pairs.
  propagatedDbs?: { score: number; category: string; slope: number },
  // B.1.5: rolling-median top-of-book depth-USD (ask-side = entry liquidity,
  // drives the depth-LQ + min_depth gate; bid-side = exit liquidity, for the
  // two-way min_depth gate). Sentinel -1 = depth unavailable this cycle → depth
  // gate + depth-LQ skip gracefully (§R-fold-1b). Default -1 keeps existing
  // callers/tests compiling.
  askDepthUsd: number = -1,
  bidDepthUsd: number = -1,
  // `8a-P4c` 3b (P7a): the scanner's own ticker quote for this symbol — the ENTRY legs price off its guarded ASK, not
  // the 15-minute bar close (`lastPrice`, which stays the EV/geometry input). null ⇒ no usable ask this cycle.
  entryQuote: XsQuoteRow | null = null,
): Promise<void> {
  counters.pairsEntered++;
  // `8a-P4c` 3b (Langston RIDER-B): ONE clock for the pair — the entry guard judges every lane against the same instant.
  const pairNowMs = Date.now();

  try {
    // ── 0. Market-hours gate (per-symbol; B79.0c handles 24/7 names) ──
    if (!isXstockMarketOpenUTC(symbol)) {
      counters.pairsFailedMarketHours++;
      return;
    }

    // ── 1. PARALLEL global filters (mirrors crypto fx5-scanner.ts:743-1188) ──
    // Quant global filter and pattern global filter run INDEPENDENTLY on
    // every scanned pair. A pair that fails quant global can still pass
    // pattern global (e.g. PLUG $3.95 < quant min_price=$5 but > pattern
    // min_price=$2). Pair is rejected only when BOTH global filters fail.
    // Per Kyle directive 2026-05-12 EOD post-compact: do not let quant
    // global short-circuit the pattern path.
    // B-NEW-14 (2026-05-14): bidAskSpreadPct threaded into BOTH filters —
    // each filter compares it against its own pool's threshold.
    const globalResult = await evaluateXstockGlobalFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.globalQuant, bidAskSpreadPct, askDepthUsd, bidDepthUsd);
    mergeCounters(counters.globalFilterCounters, globalResult.counters);

    const patternResult = await evaluateXstockPatternFilter(symbol, ohlc, lastPrice, volume24h, mode, configs?.pattern, bidAskSpreadPct, askDepthUsd, bidDepthUsd);
    mergeCounters(counters.patternFilterCounters, patternResult.counters);
    counters.patternPerMetric.failedLQ += patternResult.perMetric.failedLQ;
    counters.patternPerMetric.failedVN += patternResult.perMetric.failedVN;
    counters.patternPerMetric.failedDI += patternResult.perMetric.failedDI;
    counters.patternPerMetric.passed += patternResult.perMetric.passed;
    counters.patternPerMetric.total += patternResult.perMetric.total;
    if (patternResult.failureReason?.startsWith('pattern_history_')) {
      counters.patternRejectByMinHistory++;
    }
    if (patternResult.passed) {
      counters.pairsPassedPattern++;
      counters.patternFanOut++;
    } else {
      counters.pairsFailedPattern++;
    }

    if (!globalResult.passed && !patternResult.passed) {
      counters.pairsFailedGlobalFilter++;
      return;
    }

    // ── 2. MCE context (assetClass-aware) ──
    // B-PHASE-A2 (2026-05-17): when propagatedDbs is supplied, MCE non-crypto
    // branch reads real DBS values; regime classifier consumes real dbsScore +
    // dbsSlope (XSTOCK threshold dispatch at market-regime.ts:227-249 already
    // wired via B79.0m.b). When propagatedDbs is undefined (scanner didn't have
    // enough OHLC / ATR=0 / sector missing), MCE falls back to synthesized
    // neutral as before — preserves the prior behavior for thin pairs.
    const mce = getMarketContextEngine();
    let mceContext;
    try {
      mceContext = mce.computeContext(symbol, ohlc, lastPrice, volume24h, undefined, propagatedDbs, ASSET_CLASS);
    } catch (mceErr) {
      counters.errors++;
      console.warn(`[B79.0m.b2][EVAL_MCE_FAIL] ${symbol}: ${mceErr instanceof Error ? mceErr.message : mceErr}`);
      return;
    }
    const regime = mceContext.regime.regime;

    // B-XSTOCK-DBS-TO-STRATEGIES (#1235, OBJ-1): detect receives the MCE indicators PLUS the scanner's
    // directional score (see detect-indicators.ts for why, and why it is a spread copy). Until this
    // batch every xStock strategy read `dbsScore ?? 0`. `mceContext.indicators` itself is unchanged.
    const detectIndicators = buildXstockDetectIndicators(mceContext.indicators, propagatedDbs);
    const detectDbsScore = detectDbsScoreOf(detectIndicators);

    // ── 3a. Family IMF (5 quant lanes) — only if quant global passed ──
    let passedFamilies: string[] = [];
    // P19-B8.5b (#500): hoist the lane-native real DI out of the IMF block so the kernel
    // consume (downstream, outside this block) can read it. Stays undefined when the IMF
    // never ran (globalResult failed / DI null) → kernel documented default, honest-absent.
    let laneRealDi: number | undefined;
    if (globalResult.passed) {
      const imfResult = await evaluateXstockFamilyIMF(symbol, ohlc, mode, configs?.families, askDepthUsd);
      laneRealDi = imfResult.metrics.DI ?? undefined;
      mergeCounters(counters.imfFilterCounters, imfResult.counters);
      counters.imfPerMetric.failedLQ += imfResult.perMetric.failedLQ;
      counters.imfPerMetric.failedVN += imfResult.perMetric.failedVN;
      counters.imfPerMetric.failedCorr += imfResult.perMetric.failedCorr;
      counters.imfPerMetric.failedDI += imfResult.perMetric.failedDI;
      counters.imfPerMetric.refusedNullThreshold += imfResult.perMetric.refusedNullThreshold; // row 123 P6
      counters.imfPerMetric.passed += imfResult.perMetric.passed;
      counters.imfPerMetric.total += imfResult.perMetric.total;
      for (const fam of Object.keys(imfResult.perFamily)) {
        const src = imfResult.perFamily[fam];
        if (!counters.imfPerFamily[fam]) {
          counters.imfPerFamily[fam] = { evaluated: 0, failedLQ: 0, failedVN: 0, failedCorr: 0, failedDI: 0, refusedNullThreshold: 0, passed: 0 };
        }
        const dst = counters.imfPerFamily[fam];
        dst.evaluated += src.evaluated;
        dst.failedLQ += src.failedLQ;
        dst.failedVN += src.failedVN;
        dst.failedCorr += src.failedCorr;
        dst.failedDI += src.failedDI;
        dst.refusedNullThreshold += src.refusedNullThreshold; // row 123 P6
        dst.passed += src.passed;
      }
      counters.familyFanOutSum += imfResult.passedFamilies.length;
      passedFamilies = imfResult.passedFamilies;
      if (imfResult.anyPassed) {
        counters.pairsPassedFamilies++;
        counters.familyQualifiedUnique++;
      }
    }

    // B-4.6-B chunk A (measurement only): the contiguous pre-fan-out sync block
    // (lane composition + scanPatterns + regime-strategy set). The fan-out's
    // per-strategy sync chunks are bounded by per-strategy conditional awaits
    // and are read via the ELD histogram; if this segment reads cold while ELD
    // stays hot, the fan-out gets its own wrap in an instrumentation iteration.
    const _ss46b = syncSpanStart();
    // ── 3c. Lane composition (fan-out) ──
    const lanes: EvalLane[] = [];
    for (const fp of passedFamilies) {
      const familyKey = fp.replace(/^vts_|^active_/, '') as StrategyFamily;
      lanes.push({ kind: 'family', family: familyKey, sourcePool: `xstock-${familyKey}` });
    }
    if (patternResult.passed) {
      lanes.push({ kind: 'pattern', sourcePool: 'pattern' });
    }

    if (lanes.length === 0) {
      counters.pairsFailedAllFamilies++;
      return;
    }

    // Benchmark removal currently OFF (mirrors crypto B62 posture).
    if (isXstockBenchmark(symbol)) {
      // Reserved hook — counter stays wired but always zero until re-enabled.
    }
    counters.vtsDestination++;

    // ── 4. Pre-compute pattern detection ONCE for the pair (cheap shared work) ──
    const candles = ohlc.map(o => ({
      timestamp: o.timestamp,
      open: o.open,
      high: o.high,
      low: o.low,
      close: o.close,
      volume: o.volume,
    }));
    // B79.0n.PATTERN-DETECT (2026-05-24): REQUIRED-`assetClass` threaded —
    // xstock VTS path passes the file-scope ASSET_CLASS = 'xstock_spot' const.
    const detectedPatterns = scanPatterns(candles, symbol, ASSET_CLASS);

    // ── 5. Regime-strategy set (the universe of strategies before per-lane filter) ──
    const regimeStrategies = getStrategiesForRegime(ASSET_CLASS, regime); // B-4.7 (#163): per-class membership
    if (regimeStrategies.length === 0) {
      console.log(`[B79.0m.b2][EVAL] ${symbol} regime=${regime} — no strategies mapped`);
      return;
    }

    recordSyncSpan('xstock_eval', _ss46b, symbol);
    // ── 6. Lane × strategy fan-out (mirrors crypto fx5-scanner.ts:1607-1643) ──
    // B79.0m.b2-followup (Kyle 2026-05-12): per-lane pair-pool eval counts.
    // Counts unique pair-into-lane events so the "Pair-Pool Evaluations"
    // panel row shows quant + pattern split instead of hardcoded 0.
    const sawQuantLane = lanes.some((l) => l.kind === 'family');
    const sawPatternLane = lanes.some((l) => l.kind === 'pattern');
    if (sawQuantLane) counters.quantPairsEvaluated++;
    if (sawPatternLane) counters.patternPairsEvaluated++;

    for (const lane of lanes) {
      for (const stratDef of regimeStrategies) {
        const strategyKey = stratDef.strategyKey;

        // Asset-class gate (DB-driven via strategy_gates rows).
        if (!isStrategyEnabledForAssetClass(strategyKey, ASSET_CLASS)) {
          continue;
        }

        // Per-lane eligibility — replaces the old single family-eligibility gate.
        if (!isStrategyEligibleForLane(strategyKey, lane)) {
          counters.nullReasonAggregate['family_filter_mismatch'] =
            (counters.nullReasonAggregate['family_filter_mismatch'] ?? 0) + 1;
          // B-NEW-12.b per-lane split
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate['family_filter_mismatch'] =
              (counters.patternNullReasonAggregate['family_filter_mismatch'] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate['family_filter_mismatch'] =
              (counters.quantNullReasonAggregate['family_filter_mismatch'] ?? 0) + 1;
          }
          continue;
        }

        counters.strategiesEvaluated++;
        // Per-lane split for VTS Evaluation Detail panel (Kyle 2026-05-12).
        if (lane.kind === 'pattern') {
          counters.patternStrategiesEvaluated++;
        } else {
          counters.quantStrategiesEvaluated++;
        }
        if (!counters.byStrategy[strategyKey]) {
          counters.byStrategy[strategyKey] = { evaluated: 0, nulls: 0, signals: 0, rejected: 0, trades: 0 };
        }
        counters.byStrategy[strategyKey].evaluated++;

        // Build patternInput for this strategy (T-W20C-SCALAR-LEG: the build lives in `pattern-input.ts`, shared with
        // the detect-replay harness so the two cannot drift).
        const stratPatternInput = buildXstockStrategyPatternInput(detectedPatterns, stratDef.patternType, candles);

        // Strategy detect.
        resetNullReason();
        let strategySignal: any = null;
        counters.detectEvals++;
        if (detectDbsScore !== null) {
          counters.dbsCarriedEvals++;
          if (detectDbsScore >= 0.35) counters.dbsGe035Evals++; // fixed bucket, not the guard threshold (see the counter's comment)
        }
        try {
          strategySignal = callStrategyDetect(
            strategyKey,
            detectIndicators,
            ohlc as any,
            stratPatternInput as any,
            symbol,
            ASSET_CLASS,
            'tag', // reorg-B3.3x: xStock VTS un-strangle — the strategy guard no longer hard-drops quality
                   // fails (rr_below_min/unreachable); the shared normalizer below tags + simulates them.
          );
        } catch (detectErr) {
          counters.errors++;
          console.warn(`[B79.0m.b2][EVAL_DETECT_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${detectErr instanceof Error ? detectErr.message : detectErr}`);
          continue;
        }

        // B-NEW-53: snapshot the forming (in-progress) bar BY VALUE right at the
        // detect site, via the shared helper (single source of truth — the crypto
        // hooks in vts-runner.ts use the same fn). Captured here so even strategy-
        // null decisions get it; hooks add the resolved stop/target where known.
        // P19-B8.5b (OBJ-1): + the decision-time indicator scalars BY VALUE, read from
        // `detectIndicators`, the EXACT object the detect call above consumed — and the
        // settled-window hash (computed inside the builder).
        // B-XSTOCK-DBS-TO-STRATEGIES (#1235, Langston Step-2 C-2): the directional score
        // detect received is NOT in this provenance block (the builder carries the six bar
        // scalars only); it is recorded as `features.detectDbsScore` at every one of the
        // eight archive sites below. That is deliberate — one home for the score.
        const _provBase = buildBarProvenance(ohlc, undefined, undefined, {
          vwap: detectIndicators.vwap,
          atr: detectIndicators.atr,
          sma: detectIndicators.sma,
          high24h: detectIndicators.high24h,
          low24h: detectIndicators.low24h,
          currentVolume: detectIndicators.volume,
        });

        if (!strategySignal) {
          counters.strategyNulls++;
          if (lane.kind === 'pattern') counters.patternStrategyNulls++;
          else counters.quantStrategyNulls++;
          counters.byStrategy[strategyKey].nulls++;
          const reason = getNullReason();
          counters.nullReasonAggregate[reason] = (counters.nullReasonAggregate[reason] ?? 0) + 1;
          // B-NEW-12.b per-lane split
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate[reason] = (counters.patternNullReasonAggregate[reason] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate[reason] = (counters.quantNullReasonAggregate[reason] ?? 0) + 1;
          }
          if (!counters.byStrategyNullReasons[strategyKey]) counters.byStrategyNullReasons[strategyKey] = {};
          counters.byStrategyNullReasons[strategyKey][reason] = (counters.byStrategyNullReasons[strategyKey][reason] ?? 0) + 1;
          try {
            const { archiveSignalEval } = await import('../../services/data-archive/signal-eval-archiver.js');
            archiveSignalEval({
              mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp
              symbol,
              exchange: 'kraken',
              assetClass: ASSET_CLASS,
              source: 'vts-runner',
              strategy: strategyKey,
              regimeLabel: regime ?? undefined,
              rejectStage: 'strategy_internal',
              gateDecision: { gate: 'strategy_detect', accepted: false, reason },
              features: { sourcePool: lane.sourcePool, detailReason: reason, detectDbsScore, macro: buildMacroSnapshot() }, // P19-B5b #94; detectDbsScore B-XSTOCK-DBS-TO-STRATEGIES OBJ-3b
              // B-NEW-53: forming bar only — detect returned null, no stop/target yet.
              provenance: _provBase,
            });
            counters.signalsArchived++;
          } catch { counters.archiveFailures++; /* hot path; counter increment only — no log spam */ }
          continue;
        }
        counters.signalsGenerated++;
        if (lane.kind === 'pattern') counters.patternSignalsGenerated++;
        else counters.quantSignalsGenerated++;
        counters.byStrategy[strategyKey].signals++;

        // Setup-hash dedupe (assetClass-keyed). Kyle 2026-05-12: was a silent
        // continue — `signalsGenerated > 0` but `tradesOpened = 0` with no
        // visible reason in diagnostics. Tracking via setupHashDeduped + null-
        // reason aggregate so the panel surfaces the cause.
        if (
          isIdenticalXstockSetupSuppressed(
            ASSET_CLASS,
            symbol,
            strategyKey,
            strategySignal.entryPrice,
            strategySignal.stopPrice,
            strategySignal.targetPrice,
          )
        ) {
          counters.setupHashDeduped++;
          counters.nullReasonAggregate['setup_hash_dedupe'] =
            (counters.nullReasonAggregate['setup_hash_dedupe'] ?? 0) + 1;
          continue;
        }

        // Post-detect canonical scores (mirrors crypto vts-runner:1059-1132).
        const entryPrice = strategySignal.entryPrice;
        const takeProfit = strategySignal.targetPrice;
        const stopLoss = strategySignal.stopPrice;
        // P19-B8.7 Step-9 FIX-ON-FIND (rule 23): `const spread = 0.001` DELETED.
        // It was CRYPTO's spread constant hardcoded into the xStock lane — below
        // even this class's own static default (0.0012, friction.ts:37, the
        // observed 12bps mid-range) — and it silently overrode the per-symbol
        // MEASURED spread that getCachedCostMetrics already serves for xstock
        // (B-5 AMR Obj-12: measured-with-fallback + spreadSource provenance).
        // The friction blend below now consumes costMetrics.spread.
        const hybridScore = computeRealHybridScore(strategyKey, mceContext.indicators, ohlc as any, regime);
        // B79.0n.SCORING (2026-05-26): assetClass threaded for per-class cache-key isolation.
        // xstock_spot file — hardcoded class literal matches file scope.
        const predictiveConfidence = getPredictiveConfidence('xstock_spot' as const, symbol, regime, strategyKey);
        const regimeScoreRaw = calculateRegimeScore(regime, {
          adx: (mceContext.raw as any)?.adx ?? 0,
          volatility: (mceContext.raw as any)?.volatility ?? 0,
        });
        const regimeWeight = regimeScoreRaw / 100;
        const decayPenalty = computeRealDecayPenalty();
        const finalScore = computeFinalScore(hybridScore, predictiveConfidence, regimeWeight, decayPenalty);

        // archiveSignalEval + archiveCommon HOISTED here (reorg-B3.3x) so the shared-normalizer validity-drop
        // below can archive with the same fields as the downstream rejects. (Was declared just below the kernel.)
        const { archiveSignalEval } = await import('../../services/data-archive/signal-eval-archiver.js');
        const archiveCommon = {
          symbol,
          exchange: 'kraken',
          assetClass: ASSET_CLASS,
          source: 'vts-runner' as const,
          strategy: strategyKey,
          regimeLabel: regime ?? undefined,
          finalScore,
        };

        // reorg-B3.3x (2026-06-24, Langston Option B): the SHARED VTS gate — the SAME `normalizeAndGateTarget`
        // crypto runs at `vts-runner:~1189` (reorg-B2 RR/reachability + reorg-B3.2 tag-don't-drop + reorg-B3.3y
        // `target<=entry` validity). xStock VTS lacked it (build-history gap, B79.0m); unified here onto the one
        // SSOT instead of a hand-rolled second copy. Sequenced BEFORE the Net-EV floor (:~660) and ORTHOGONAL to
        // it (geometry/RR/reachability vs friction-adjusted EV) — a tag'd-through signal still hits that floor
        // exactly as today. On the VTS learning path the QUALITY gates (`rr_below_min`, `unreachable`) TAG
        // (`vtsGateVerdict`) + simulate with the NATIVE target; DATA-VALIDITY (`invalid_atr`, `invalid_geometry`)
        // DROP. The strategy-level un-strangle itself is the `'tag'` arg on `callStrategyDetect` above.
        // ── F-G-1 (OBJ-3, VTS lane 2 of 2) — VENUE PRICE GRID: TAG ONLY, NEVER DROP ──────────
        // Langston's ruling 2026-08-28, and THIS lane is why the insertion point is here rather
        // than at `callStrategyDetect`: the geometry read from `strategySignal` above
        // (`entryPrice` / `stopLoss` / `takeProfit`) is ALSO what feeds the
        // `dispatchXstockActiveSignal` call below, so the xStock ACTIVE signal is manufactured
        // inside this VTS lane. Rounding or refusing in the shared dispatcher would reach into
        // the active path and delete a signal BEFORE `recordActiveSignalsGenerated` counts it.
        // Tagging here leaves the active dispatch's geometry untouched — the orchestrator rounds
        // it on its own path, where the refusal is counted into the active funnel.
        const _gridTag = evaluateGridForTagging(
          entryPrice, stopLoss, takeProfit,
          resolveVenueGrid(symbol, ASSET_CLASS).tick,
          { minStopDistanceBps: GLOBAL_CONSTANTS.MIN_STOP_DISTANCE_BPS },
        );
        // ⛔ COUNT IT. My first version COMPUTED `_gridTag` here and incremented NOTHING —
        // it was read only by the wiring-bug log below. So half the VTS grid coverage produced
        // no number at all, and a zero on the tab would have been indistinguishable from "no
        // xStock signal ever fails", "every one fails", and "the lane never ran".
        // ⚠️ Denominator FIRST, same as the crypto lane, so a verdict count can never exceed
        // the population it is drawn from.
        // ⛔ NO `as any` HERE ANY MORE — the fields are on the interface, so a future rename
        // breaks the build instead of silently writing to a property nobody declared.
        counters.gridEvaluated += 1;
        counters.gridTags[_gridTag.verdict] = (counters.gridTags[_gridTag.verdict] ?? 0) + 1;
        if (_gridTag.isWiringBug) {
          console.error(
            // ⛔ NAME THE BUCKET, DO NOT ENUMERATE IT — see the twin at vts-runner.
            `[F-G-1][VTS_GRID_WIRING] ${symbol}/${strategyKey} verdict=${_gridTag.verdict} — OURS, not ` +
            `the signal's; simulating on native geometry and tagging. See shared/venue-grid-verdicts.ts.`,
          );
        }
        const _b3xGate = getPerClassTargetGate(ASSET_CLASS, strategyKey);
        const _b3x = normalizeAndGateTarget({
          entryPrice, stopPrice: stopLoss, targetPrice: takeProfit,
          minRR: _b3xGate.minRR,
          atr: mceContext.indicators.atr, reachAtrMax: _b3xGate.reachAtrMax,
        });
        // ★ #371 normalizer-side ATR capture (xStock VTS lane).
        try { recordNormalizerAtr(strategyKey, ASSET_CLASS, mceContext.indicators.atr); } catch { /* never blocks */ }
        let vtsGateVerdict: 'passed' | 'rr_below_min' | 'unreachable' = 'passed';
        if (!_b3x.ok) {
          if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') {
            // QUALITY/EV gate → TAG-AND-SIMULATE on the VTS learning path (native target retained; positive-narrow
            // on the two quality reasons so `vtsGateVerdict` assigns type-safely — TargetNormalizeResult is flat).
            vtsGateVerdict = _b3x.reason;
            console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.toFixed(2)} — simulating anyway for learning data (active path still suppresses).`);
          } else {
            // DATA-VALIDITY (invalid_atr, invalid_geometry) → DROP; simulating garbage isn't learning signal.
            if (_b3x.reason === 'invalid_atr') {
              console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${strategyKey} — ATR unavailable (mceContext.indicators.atr missing). Wiring bug — investigate.`);
            }
            counters.signalsRejectedBySQE++;
            if (lane.kind === 'pattern') counters.patternSignalsRejected++;
            else counters.quantSignalsRejected++;
            counters.byStrategy[strategyKey].rejected++;
            const _b3xNull = _b3x.reason === 'invalid_atr' ? 'target_invalid_atr' : 'target_invalid_geometry';
            counters.nullReasonAggregate[_b3xNull] = (counters.nullReasonAggregate[_b3xNull] ?? 0) + 1;
            try {
              archiveSignalEval({
                mode: 'vts',
                ...archiveCommon,
                rejectStage: 'sqe',
                gateDecision: { gate: 'target_normalizer', accepted: false, reason: _b3x.reason },
                features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() },
                provenance: _provBase
                  ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                  : undefined,
              });
              counters.signalsArchived++;
            } catch { counters.archiveFailures++; /* hot path */ }
            continue;
          }
        }

        // Net EV gate.
        // B79.0n.MCE: assetClass REQUIRED — this is the xStock eval cycle, so
        // the file-level ASSET_CLASS constant ('xstock_spot') is passed directly.
        const costMetrics = getCachedCostMetrics(symbol, ASSET_CLASS);
        // P19-B8.7 Step-9 (rule 23): costMetrics.spread — per-symbol MEASURED
        // when the friction-sample store has a fresh sample, the class static
        // default (0.0012) otherwise. Was a hardcoded 0.001 (crypto's constant).
        const totalFriction = (costMetrics.fee * 2) + (costMetrics.slippage * 2) + costMetrics.spread;
        // P19-B8.5b (OBJ-3, #500): the predictiveConfidence×100 DI proxy is DELETED (rule 18 —
        // FINDING B's second site; the crypto twin died at vts-runner in the same diff). The
        // kernel now consumes the LANE-NATIVE real DI: the imf-evaluator's own computed value
        // (imfResult.metrics.DI, :380 — the number this lane's IMF actually gates on), 0-100,
        // null→undefined-honest (kernel documented default; NEVER fabricated).
        // ⚠ FLAGGED (own homed item, not this batch): the two lanes' "real DI" are DIFFERENT
        // FORMULAS sharing a name — crypto = trend-STRAIGHTNESS (|net|/path, direction-blind,
        // analysis-utils.ts:107); xstock = SIGNED DIRECTION ((net/abs)×50+50, imf-evaluator.ts:71).
        // Carrying each lane's native value is the honest cut; unifying the formula is a
        // Phase-25 scoring question, recorded at this batch's close.
        const DI = laneRealDi;
        // P19-B8.5c (#503): the STANDALONE computeNetExpectancyKernel call that lived here
        // is DELETED (rule 18, DELETED_COMPONENTS_LOG 2026-07-14). It passed `totalFriction`
        // as a round-trip FRACTION where the kernel contract requires PRICE-UNIT dollars,
        // under-penalizing every >$1 xStock by ~entryPrice× (the 07-03 admit collapse was
        // this bug's correction arriving via the B7.2d gate switch, not a regression). The
        // ONE computation site is the shared decideMakerTaker below (its taker leg
        // multiplies correctly, ×entryPrice); every former kernelResult consumer reads
        // `_xMtDecision.taker.*` / `.chosenNetEV`. The fraction `totalFriction` above
        // SURVIVES for its two RATE consumers only (checkPreOpenGates, which multiplies by
        // price itself, and the payload rate fields) — never as a kernel input.

        // ══════════════════════════════════════════════════════════════════════
        // P19-B7.2d (#434): the SHARED maker/taker best-of-both entry decision —
        // the SAME `decideMakerTaker` the crypto VTS lane and the active path run,
        // BEFORE the Net-EV floor, so the floor gates on the best-of-both
        // `chosenNetEV`. P19-B8.5c (#503): this is now the lane's ONLY kernel-
        // computation site (the former standalone call is deleted — it carried the
        // fraction-as-dollars friction units bug); `_xMtDecision.taker` is the full
        // taker-leg kernel decomposition every downstream consumer reads. Canonical
        // strategy key via normalizeStrategy (the B7.2b confirm-B discipline).
        // ══════════════════════════════════════════════════════════════════════
        const _xFriction = getFrictionForAssetClass(ASSET_CLASS);
        let _xMtDecision;
        try {
          _xMtDecision = decideMakerTaker({
          entryPrice,
          // B-PRICE-SIDE-BY-JOB: declared EXPLICITLY rather than defaulted. The xStock lane's
          // levels are still mid-priced (census §6: venue bar closes, not a book side), so the
          // historic friction arithmetic is correct here and the maker entry is the same entry
          // by definition. When this lane is sided, BOTH lines change together.
          levelGeometry: 'mid' as const,
          entryPriceMaker: entryPrice,
          stopPrice: stopLoss,
          targetPrice: takeProfit,
          costs: costMetrics,
          feeRateMaker: _xFriction.feeRateMaker,
          feeRateTaker: _xFriction.feeRateTaker,
          DI,
          sourcePool: lane.sourcePool,
          minPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_floor', _XSTOCK_GK),
          maxPWin: getCachedNumberRequired('expectancy_kernel', 'pwin_ceiling', _XSTOCK_GK),
          diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', _XSTOCK_GK),
          // P19-B8.5a (OBJ-1, FIX-1): the measured flat pWin base rate (per-class DB knob) —
          // the FOURTH signalStrength site (found at implementation; the Step-2 enumeration
          // said three). Same de-tinting as gen/RTB-refresh/crypto-VTS: the anti-predictive
          // finalScore no longer tints this lane's chosenNetEV either.
          signalStrength: getCachedNumberRequired('scoring_base', 'flat_pwin_base',
            { exchange: '*', assetClass: ASSET_CLASS, strategy: '*', regime: '*' }),
          urgencyClass: entryUrgencyClassForFamily(STRATEGY_FAMILY_MAP[normalizeStrategy(strategyKey)]),
          haircut: resolveMakerTakerHaircut(ASSET_CLASS),
          });
        } catch (kernelErr) {
          // P19-B8.5c: reject-on-throw parity with the deleted standalone kernel call —
          // a failed EV computation drops the candidate loudly, never opens on a guess.
          counters.errors++;
          console.warn(`[B79.0m.b2][EVAL_KERNEL_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${kernelErr instanceof Error ? kernelErr.message : kernelErr}`);
          continue;
        }
        const _xEntryFillPolicy = resolveFillPolicy(ASSET_CLASS, 'entry');
        const _xPolicyDecision = applyMakerTakerFillPolicy(_xMtDecision, _xEntryFillPolicy, VTS_NET_EV_FLOOR);
        if (!_xPolicyDecision.admitted) {
          counters.signalsRejectedBySQE++;
          if (lane.kind === 'pattern') counters.patternSignalsRejected++;
          else counters.quantSignalsRejected++;
          counters.byStrategy[strategyKey].rejected++;
          counters.nullReasonAggregate['fill_policy_rejected'] =
            (counters.nullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate['fill_policy_rejected'] =
              (counters.patternNullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate['fill_policy_rejected'] =
              (counters.quantNullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
          }
          try {
            archiveSignalEval({
              mode: 'vts',
              ...archiveCommon,
              rejectStage: 'sqe',
              gateDecision: {
                gate: 'fill_policy',
                accepted: false,
                reason: _xPolicyDecision.reason,
                policy: _xEntryFillPolicy,
                takerNetEv: _xMtDecision.takerNetEV,
                makerNetEvAdjusted: _xMtDecision.makerNetEVAdjusted,
                netEvFloor: VTS_NET_EV_FLOOR,
              },
              features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() },
              provenance: _provBase
                ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                : undefined,
            });
            counters.signalsArchived++;
          } catch { counters.archiveFailures++; }
          continue;
        }
        console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategyKey}: chose ${_xPolicyDecision.chosenMode} policy=${_xEntryFillPolicy} (taker=${_xMtDecision.takerNetEV.toFixed(6)}, maker-adj=${_xMtDecision.makerNetEVAdjusted.toFixed(6)})`);

        if (_xPolicyDecision.chosenNetEV <= VTS_NET_EV_FLOOR) {
          counters.signalsRejectedBySQE++;
          if (lane.kind === 'pattern') counters.patternSignalsRejected++;
          else counters.quantSignalsRejected++;
          counters.byStrategy[strategyKey].rejected++;
          // B-DIAG-387 (#387): record the net-EV-floor rejection so the dashboard
          // "Net EV Below Floor" tile reflects reality. It was hard-zero because
          // the endpoint read a dead `byReason` scaffold while this site bumped
          // only signalsRejectedBySQE. The combined aggregate feeds the endpoint
          // total via the lifetime accumulator (scanner.ts:1033); the per-lane
          // 'net_ev_rejected' key feeds the panel's Quant/Pattern columns
          // (machine-learning.tsx:3148-3149). Same key both places. NOTE:
          // 'net_ev_rejected' is NOT in the Section-1 groupDefs, so it does not
          // render or pollute the Setup-Nulls section total — it surfaces only
          // in Section-3 via rejectedReasons.netEvBelowFloor.
          counters.nullReasonAggregate['net_ev_rejected'] =
            (counters.nullReasonAggregate['net_ev_rejected'] ?? 0) + 1;
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate['net_ev_rejected'] =
              (counters.patternNullReasonAggregate['net_ev_rejected'] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate['net_ev_rejected'] =
              (counters.quantNullReasonAggregate['net_ev_rejected'] ?? 0) + 1;
          }
          try {
            archiveSignalEval({
              mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp
              ...archiveCommon,
              rejectStage: 'sqe',
              gateDecision: {
                gate: 'net_ev_floor',
                accepted: false,
                reason: 'net_ev_below_floor',
                // P19-B7.2d: the floor now compares the best-of-both chosenNetEV
                // (B7.2b crypto parity). Both values recorded: `netEv` = the gated
                // number; `takerNetEv` = the kernel's taker leg (chosen ≥ taker by
                // construction, so both are below the floor on this reject path).
                netEv: _xPolicyDecision.chosenNetEV,
                chosenMode: _xPolicyDecision.chosenMode,
                takerNetEv: _xMtDecision.taker.netEV, // P19-B8.5c (#503): the single kernel site's taker leg (honest price-unit dollars)
                netEvFloor: VTS_NET_EV_FLOOR,
              },
              features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() }, // P19-B5b #94
              // B-NEW-53: forming bar + the resolved stop/target LEVELS (RI-a checksum).
              provenance: _provBase
                ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                : undefined,
            });
            counters.signalsArchived++;
          } catch { counters.archiveFailures++; /* hot path; counter increment only — no log spam */ }
          continue;
        }

        // Pre-open gates.
        const gateCheck = checkPreOpenGates(
          ASSET_CLASS,
          symbol,
          strategyKey,
          lastPrice,
          stopLoss,
          takeProfit,
          totalFriction,
        );
        if (!gateCheck.allowed) {
          if (lane.kind === 'pattern') counters.patternSignalsRejected++;
          else counters.quantSignalsRejected++;
          counters.byStrategy[strategyKey].rejected++;
          counters.nullReasonAggregate[gateCheck.reason] = (counters.nullReasonAggregate[gateCheck.reason] ?? 0) + 1;
          // B-DIAG-387 (#387) OBJ-2: also record the pre-open gate reason per-lane so
          // the panel's Quant/Pattern columns are accurate (the combined aggregate
          // alone left the per-pool cells at 0). Same if/else split the other reason
          // sites use. Surfaces reentry_cooldown/price_past_stop/price_past_target —
          // previously invisible gates (no-hidden-gates).
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate[gateCheck.reason] =
              (counters.patternNullReasonAggregate[gateCheck.reason] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate[gateCheck.reason] =
              (counters.quantNullReasonAggregate[gateCheck.reason] ?? 0) + 1;
          }
          try {
            archiveSignalEval({
              mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp
              ...archiveCommon,
              rejectStage: 'tcl',
              gateDecision: {
                gate: 'pre_open',
                accepted: false,
                reason: gateCheck.reason,
              },
              features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() }, // P19-B5b #94
              // B-NEW-53: forming bar + resolved stop/target LEVELS (RI-a checksum).
              provenance: _provBase
                ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                : undefined,
            });
            counters.signalsArchived++;
          } catch { counters.archiveFailures++; /* hot path; counter increment only — no log spam */ }
          continue;
        }

        // ── P19-B7.2d (#434): pending-maker bifurcation (crypto parity — vts-runner
        // :1944-1958). A maker-chosen open does NOT open filled — it rests as
        // state='pending' at the limit until the shared resolve pre-pass fills it on an
        // honest trade-through or drops it at the hard deadline. EXCEPT marketable-at-
        // placement (market already at/through the buy limit — a real post-only would
        // REJECT): run the stored-taker check on the decision's OWN taker leg —
        // maker-preferred takerNetEV>VTS floor → open as TAKER now (effective-mode flip, accounting-only), else
        // skip the trade entirely (non-trade).
        let _xEffectiveMode: 'taker' | 'maker' = _xPolicyDecision.chosenMode;
        let _xPendingMaker = false;
        // ⛔ `8a-P4c` 3b (P7a/P8c, X4 + X9 in one commit): the placement test and the taker booking read the GUARDED ASK —
        // paper's risk-derived age ceiling over the scanner's own quote, no spread ceiling on an entry leg. Never the bar
        // close, never the mark. `null` ⇒ a maker RESTS (P11, as paper and crypto) and a taker is REFUSED (P9, J4).
        const _xEntryAsk = selectVtsXstockEntryAsk(symbol, entryQuote, stopLoss, pairNowMs).ask;
        if (_xPolicyDecision.chosenMode === 'maker') {
          if (_xEntryAsk !== null && isMarketableAtPlacement({ side: 'buy', transactablePrice: _xEntryAsk, limit: entryPrice })) {
            if (_xEntryFillPolicy === 'maker_preferred' && _xMtDecision.takerNetEV > VTS_NET_EV_FLOOR) {
              _xEffectiveMode = 'taker';
              console.log(`[P19-B7.2c][VTS][MARKETABLE_TAKER_FALLBACK] ${symbol}/${strategyKey} (xstock_spot): maker limit ${entryPrice} already marketable (ask=${_xEntryAsk}) — maker_preferred takerNetEV=${_xMtDecision.takerNetEV.toFixed(6)}>${VTS_NET_EV_FLOOR} → opening as taker now`);
            } else {
              console.log(`[P19-B7.2c][VTS][MAKER_MARKETABLE_DROPPED] ${symbol}/${strategyKey} (xstock_spot): maker limit ${entryPrice} marketable (ask=${_xEntryAsk}) policy=${_xEntryFillPolicy} takerNetEV=${_xMtDecision.takerNetEV.toFixed(6)} — policy forbids fallback or taker does not clear ${VTS_NET_EV_FLOOR}; dropped (non-trade)`);
              counters.signalsRejectedBySQE++;
              if (lane.kind === 'pattern') counters.patternSignalsRejected++;
              else counters.quantSignalsRejected++;
              counters.byStrategy[strategyKey].rejected++;
              // #1130 P1: the literal is a member of the booking-refusal union (left inline — its archive gate differs).
              const _xMarketableReason: VtsBookingRefusalReason = 'maker_marketable_dropped';
              counters.nullReasonAggregate[_xMarketableReason] =
                (counters.nullReasonAggregate[_xMarketableReason] ?? 0) + 1;
              if (lane.kind === 'pattern') {
                counters.patternNullReasonAggregate[_xMarketableReason] =
                  (counters.patternNullReasonAggregate[_xMarketableReason] ?? 0) + 1;
              } else {
                counters.quantNullReasonAggregate[_xMarketableReason] =
                  (counters.quantNullReasonAggregate[_xMarketableReason] ?? 0) + 1;
              }
              try {
                archiveSignalEval({
                  mode: 'vts',
                  ...archiveCommon,
                  rejectStage: 'tcl',
                  gateDecision: {
                    gate: 'maker_marketable',
                    accepted: false,
                    reason: _xMarketableReason,
                    takerNetEv: _xMtDecision.takerNetEV,
                  },
                  features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() },
                  provenance: _provBase
                    ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                    : undefined,
                });
                counters.signalsArchived++;
              } catch { counters.archiveFailures++; /* hot path */ }
              continue;
            }
          } else {
            // P11 — the no-ask placement policy: a maker with no usable ask RESTS (the optimistic direction, as paper and
            // crypto); logged with its ask so the `ask=none` share is readable.
            console.log(`[8a-P4c][VTS][MAKER_RESTED] ${symbol}/${strategyKey} (xstock_spot): limit=${entryPrice} ask=${_xEntryAsk ?? 'none'}`);
            _xPendingMaker = true;
          }
        }
        // ⛔ `8a-P4c` 3b (P9, C8; J4; Langston r1 FINDING-1 + RIDER-A) — ONE refusal path for every entry-booking reason,
        // mirroring `maker_marketable_dropped` (counters + archive), then `continue` at the call site.
        const _xRefuseBooking = (reason: VtsBookingRefusalReason, detail: string): void => {
          console.log(`[8a-P4c][VTS][ENTRY_BOOKING_REFUSED] ${symbol}/${strategyKey} (xstock_spot) reason=${reason}: ${detail} (non-trade)`);
          counters.signalsRejectedBySQE++;
          if (lane.kind === 'pattern') counters.patternSignalsRejected++;
          else counters.quantSignalsRejected++;
          counters.byStrategy[strategyKey].rejected++;
          counters.nullReasonAggregate[reason] = (counters.nullReasonAggregate[reason] ?? 0) + 1;
          if (lane.kind === 'pattern') {
            counters.patternNullReasonAggregate[reason] = (counters.patternNullReasonAggregate[reason] ?? 0) + 1;
          } else {
            counters.quantNullReasonAggregate[reason] = (counters.quantNullReasonAggregate[reason] ?? 0) + 1;
          }
          try {
            archiveSignalEval({
              mode: 'vts',
              ...archiveCommon,
              rejectStage: 'tcl',
              gateDecision: { gate: 'entry_ask', accepted: false, reason },
              features: { sourcePool: lane.sourcePool, detectDbsScore, macro: buildMacroSnapshot() },
              provenance: _provBase
                ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
                : undefined,
            });
            counters.signalsArchived++;
          } catch { counters.archiveFailures++; /* hot path */ }
        };
        // A TAKER entry books the guarded ask; with none it is REFUSED — never the level.
        if (_xEffectiveMode === 'taker' && _xEntryAsk === null) {
          _xRefuseBooking('taker_no_entry_ask', `taker entry at level ${entryPrice} — no usable ask`);
          continue;
        }
        // ⭐ Row 2 increment B (P3) — a TAKER entry must find our size on the ask: short or unknown ⇒ REFUSED, parity with
        //   paper's market entry (which already refuses on depth). Never `?? 0` / `?? Infinity` on a missing quantity.
        if (_xEffectiveMode === 'taker') {
          const _xSize = vtsXstockSideSize('ask', entryQuote, _xEntryAsk, VTS_XSTOCK_ENTRY_DOLLAR_VALUE);
          if (_xSize !== 'ok') {
            _xRefuseBooking(_xSize === 'size_short' ? 'taker_entry_size_short' : 'taker_entry_size_unknown',
              `ask ${_xEntryAsk} shows qty ${entryQuote?.askQty ?? 'none'} vs our $${VTS_XSTOCK_ENTRY_DOLLAR_VALUE}`);
            continue;
          }
        }
        // The booked entry: a taker at the guarded ask, a maker at its limit (the level). Stop and target stay the levels —
        // and a taker's ask AT OR THROUGH either one would invert the trade, so it is refused (FINDING-1).
        const _xBookedEntry = _xEffectiveMode === 'taker' ? (_xEntryAsk as number) : entryPrice;
        // ⭐ #1250 P5 — the levels this VTS trade CARRIES. `stopLoss`/`takeProfit` stay the plan (they also feed the active
        // dispatch below, which re-bases on its own path); a taker re-bases onto its booked ask, unrounded (this lane books
        // unrounded — pre-audit §8.2: two plan bases, not pooled).
        let _xCarriedStop = stopLoss;
        let _xCarriedTarget = takeProfit;
        let _xLevelRebase: Record<string, unknown> | undefined;
        if (_xEffectiveMode === 'taker') {
          const _xInv = refuseTakerBooking(_xBookedEntry, stopLoss, takeProfit);
          if (_xInv !== null) {
            _xRefuseBooking(_xInv, `taker ask ${_xBookedEntry} vs stop ${stopLoss} / target ${takeProfit}`);
            continue;
          }
          // B-ENTRY-GATE (#1224) P3v (KD-10): the worse-side entry window at the VTS entry (no SQE or queue on this lane).
          const _xEwW = getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac', { exchange: '*', assetClass: ASSET_CLASS, strategy: '*', regime: '*' });
          const _xEw = entryWindowRefusalAt(_xBookedEntry, entryPrice, stopLoss, _xEwW);
          if (_xEw !== null) {
            _xRefuseBooking(_xEw, `taker ask ${_xBookedEntry} vs plan ${entryPrice} / stop ${stopLoss}, window ${_xEwW}`);
            continue;
          }
          // #1250 P5: after the window (it wins a doubly-refusable row), the same order as the active open.
          const _xRbSpec = (strategySignal.metadata as { levelSpec?: LevelSpec } | undefined)?.levelSpec;
          // Step 9 §13 D3: this lane's plan is UNROUNDED (`roundTripleToGrid` has one caller, the orchestrator) ⇒ planTick null,
          // so a rebuilt leg must equal the arriving plan within 1e-9.
          const _xRb = rebaseLevels({ planEntry: entryPrice, planStop: stopLoss, planTarget: takeProfit, fill: _xBookedEntry, spec: _xRbSpec, tick: null, planTick: null, planStorageQuantum: null });
          if (!_xRb.ok) {
            _xRefuseBooking(`level_rebase_${_xRb.reason}`, `taker ask ${_xBookedEntry} vs plan ${entryPrice}/${stopLoss}/${takeProfit}`);
            continue;
          }
          _xCarriedStop = _xRb.stopPrice;
          _xCarriedTarget = _xRb.targetPrice;
          if (!validateStopDistance(_xBookedEntry, _xCarriedStop)) {
            _xRefuseBooking('stop_distance_at_fill', `taker ask ${_xBookedEntry} vs carried stop ${_xCarriedStop} (plan ${stopLoss})`);
            continue;
          }
          _xLevelRebase = {
            planEntryPrice: entryPrice, planStopLoss: stopLoss, planTakeProfit: takeProfit,
            stopBasis: _xRb.stopBasis, targetBasis: _xRb.targetBasis,
            levelBasis: _xRb.stopBasis === 'fill_rebased' || _xRb.targetBasis === 'fill_rebased' ? 'fill_rebased' : 'plan',
            levelSpecStamped: _xRbSpec !== undefined, levelSpecInconsistent: _xRb.inconsistent,
            levelSpecMalformed: _xRb.malformed, // §13.1 C-5
          };
          if (_xRb.inconsistent.length > 0) {
            console.warn(`[#1250][VTS][LEVEL_SPEC_INCONSISTENT] ${symbol} strategy=${strategyKey} legs=${_xRb.inconsistent.join(',')} — kept on the plan`);
          }
        }

        // Net EV passes — open the VTS trade. B-NEW-53.2 (#208): build the
        // open-trade record FIRST (hoisted above the admitted archive) so the
        // at-entry-context features block can read the SAME values the trade opens
        // with — pure reads, no re-derivation — then archive admitted, then register
        // the identical object. Hoist is side-effect-free: `dollarValue` is a literal,
        // `quantity` is `bookedQuantity(dollarValue, _xBookedEntry)` at the BOOKED price (8a-P4c 3b), and nothing
        // between here and the register call mutates an input. Archive-before-register
        // ordering preserved (admitted-archival stays decoupled from open success).
        const dollarValue = VTS_XSTOCK_ENTRY_DOLLAR_VALUE;
        // At the BOOKED price, through the one quantity rule (RIDER-A): no size ⇒ refused, never a zero-size trade.
        const _xQty = bookedQuantity(dollarValue, _xBookedEntry);
        if (_xQty === null) {
          _xRefuseBooking('booked_price_invalid', `booked entry ${_xBookedEntry} cannot size a trade`);
          continue;
        }
        const quantity = _xQty;
        // F-G-2 OBJ-5b (P11 iii): the xStock lane composed `totalFriction` taker-both-legs at
        // :772 while :1012 records the mode-aware entry fee — same divergence as crypto, second
        // file. Booked friction priced at the EFFECTIVE mode; `totalFriction` stays the
        // pre-decision estimate the EV gate read. A FEE constant, not a price — exempt from the
        // §0 xStock hold (Langston (b), 2026-09-02).
        const _xEntryFee = _xEffectiveMode === 'maker' ? _xFriction.feeRateMaker : _xFriction.feeRateTaker;
        const _xExitFee = _xFriction.feeRateTaker;
        // `8a-P4c` 3a-ii (P14, `#1118`): per leg, the entry basis stamped; the closed record is recomposed at close.
        const _xEntryPriceBasis = entryPriceBasisFor(_xEffectiveMode, true); // 3b (P9): a taker books the guarded ask
        const _xBookedFriction = composeVtsLegFriction({
          entryFee: _xEntryFee, exitFee: _xExitFee, slippage: costMetrics.slippage, spread: costMetrics.spread,
          entryPriceBasis: _xEntryPriceBasis, exitSideBooked: true,
        });
        const _xMakerPlacedAtMs = _xPendingMaker ? Date.now() : null;
        const xOpenTrade = {
          symbol,
          assetClass: ASSET_CLASS,
          // P19-B7.2d (#434): the maker/taker decision + B7.2c pending-lifecycle stamp
          // (crypto parity — vts-runner :1971-1977). EFFECTIVE mode (the marketable
          // fallback flips maker→taker; the fee shown is the fee actually paid). A
          // pending maker is born state='pending' resting at the limit + deadline.
          chosenEntryMode: _xEffectiveMode,
          entryFillPolicy: _xEntryFillPolicy,
          entryFeeRate: _xEffectiveMode === 'maker' ? _xFriction.feeRateMaker : _xFriction.feeRateTaker,
          // P19-B8.5a (OBJ-2, FIX-2): honest calibration snapshot (xstock lane — crypto parity).
          // B-OUTCOME-CORPUS-CAPTURE P3 (A14): xStock HAS a lane-native real DI since P19-B8.5b (#500) —
          // the IMF's own computed DI (`laneRealDi`, above), which is also what the kernel consumed as
          // `DI`. It was hardcoded null here under a pre-#500 comment. Record-only: no decision reads it.
          // ⚠ It is the SIGNED-direction formula, not crypto's direction-blind straightness (see the
          // FLAGGED note at the `const DI = laneRealDi` line) — never join it across classes.
          realDiAtOpen: laneRealDi ?? null,
          kernelDiInputAtOpen: DI,                        // the lane DI the kernel consumed (not a proxy since #500); undefined ⇒ the record writes the kernel default + 'defaulted'
          netEvAtOpen: _xPolicyDecision.chosenNetEV,      // the policy-selected EV the floor gated on
          predictedPwinAtOpen: _xMtDecision.taker.pWin,   // kernel taker-leg pWin (exposed)
          ...(_xPendingMaker ? {
            state: 'pending' as const,
            makerLimitPrice: entryPrice,
            makerPlacedAt: _xMakerPlacedAtMs as number,
            makerDeadline: (_xMakerPlacedAtMs as number) + resolveMakerMaxPendingMs(ASSET_CLASS),
          } : {}),
          entryPrice: _xBookedEntry, // `8a-P4c` 3b (P9): a taker at the guarded ask; a maker at its limit
          stopLoss: _xCarriedStop, // #1250 P5: the carried levels (the plan unless re-based)
          takeProfit: _xCarriedTarget,
          ...(_xLevelRebase !== undefined ? { levelRebase: _xLevelRebase } : {}),
          positionSize: dollarValue,
          dollarValue,
          quantity,
          frictionCost: _xBookedFriction,
          // P19-B8.7 Step-9 (#527): the components behind totalFriction, for the
          // UI cost 5-col split — the SAME three terms summed into the blend
          // above (post rule-23 fix: costMetrics.spread, measured-with-fallback),
          // so the split reconciles to frictionCost exactly.
          costFeeFraction: (_xEntryFee + _xExitFee) / 2,
          costEntryFeeFraction: _xEntryFee,
          costExitFeeFraction: _xExitFee,
          entryPriceBasis: _xEntryPriceBasis, // `8a-P4c` 3a-ii (P14): stamped on EVERY open
          costSlippageFraction: costMetrics.slippage,
          costSpreadFraction: costMetrics.spread,
          regime,
          regimeScore: regimeScoreRaw,
          signalType: stratDef.signalType,
          strategy: strategyKey,
          patternType: (stratDef.patternType as any) ?? null,
          // #558 A2: finalScore omitted (stop-persist; retired score no longer written to the xStock VTS trade record via registerOpenVtsTrade). computeFinalScore/:668 archiveCommon KEPT (that feeds the #582 signal_eval sink, not this record).
          hybridScore,
          predictiveConfidence,
          regimeWeight,
          decayPenalty,
          pool: 'rotational' as const,
          sourcePool: lane.sourcePool,
          // reorg-B3.3x: the shared-normalizer verdict — 'passed' cleared the RR/reachability gate;
          // 'rr_below_min'/'unreachable' = the active path WOULD suppress it but VTS tags + simulates
          // (parity with crypto's vts-runner trade record; the shared registerOpenVtsTrade sink carries it).
          vtsGateVerdict,
          atrAtOpen: mceContext.indicators.atr,
          pairDirectionalBias: mceContext.directionalBias?.category,
          pairDirectionalBiasScore: mceContext.directionalBias?.score ?? null,
          // B-XSTOCK-GLOBALS (Kyle-raised 2026-06-18): at-open per-class GLOBAL snapshot.
          // B-4.7 made registerOpenVtsTrade caller-pass-only (it no longer back-fills these);
          // the crypto inline path passes them (vts-runner.ts:1561-1576) but this xStock caller
          // never did, so xStock VTS rows persisted blank while getMarketIndicators('xstock_spot')
          // was LIVE upstream. Read the SAME per-class cache (regime via getCurrentRegime = the
          // displayed cachedGlobalRegime; friction/DBS mirror the crypto per-class getters,
          // null preserved as the honest no-sample value).
          // NOTE (Langston Step-4): getCurrentRegime returns the last-known regime during
          // idle/warming (not null) — INTENTIONAL. xStock's live regime source is MCE (not the
          // telemetry-aggregator dominant the crypto path reads), so a null-when-idle source
          // would stamp undefined on the very field we are fixing; a recent regime ≫ blank for
          // learning context, and this keeps the stamped regime == the displayed regime.
          globalRegime: getCurrentRegime(ASSET_CLASS),
          globalFriction: getGlobalFriction(ASSET_CLASS) ?? undefined,
          globalDirectionalBias: getLastGlobalDBSCategory(ASSET_CLASS),
          globalDirectionalBiasScore: getLastGlobalDBSScore(ASSET_CLASS) ?? undefined,
          regimeConfidenceModulated: mceContext.regime.confidence,
          regimeConfidenceRaw: mceContext.regime.confidence,
          phase: mceContext.regime.phase,
          phaseAgeSeconds: mceContext.regime.phaseAgeSeconds,
          // B.2.UI (2026-06-02): capture the ask-side order-book depth (USD) the LQ
          // gate just used at entry. Sentinel -1 (no two-sided quote this cycle) → omit → "—".
          entryLiquidityValue: askDepthUsd >= 0 ? askDepthUsd : undefined,
          entryLiquidityKind: 'depth_usd' as const,
        };
        // Row 114 P4(d) xStock: the helper mints the trade id, writes it on this admitted row (gate_decision.signalId),
        // then opens under it — archive before register, as B-NEW-53.2 placed it. Reader rule: `archiveAdmittedThenOpen`.
        const tradeId = await archiveAdmittedThenOpen(xOpenTrade, counters, archiveSignalEval, () => ({
              mode: 'vts', // ITEM-4 step 2 (D1): xstock eval-cycle is VTS-side — carried stamp
            ...archiveCommon,
            rejectStage: 'admitted',
            gateDecision: {
              gate: 'net_ev_floor',
              accepted: true,
              // P19-B7.2d: the admit gate compares the best-of-both chosenNetEV
              // (B7.2b crypto parity). takerNetEv = the kernel's taker leg, kept
              // for row-comparability with pre-B7.2d records.
              netEv: _xPolicyDecision.chosenNetEV,
              chosenMode: _xPolicyDecision.chosenMode,
              takerNetEv: _xMtDecision.taker.netEV, // P19-B8.5c (#503): the single kernel site's taker leg (honest price-unit dollars)
              ...(_xLevelRebase !== undefined ? { levelRebase: _xLevelRebase } : {}), // #1250 P5: §3(a3) reads it here
            },
            // B-NEW-53.2 (#208): at-entry economics + context, mirroring the crypto
            // B70.2 admitted-features key SET so a Phase-25 cross-class query reads ONE
            // schema. Pure reads from the hoisted xOpenTrade record + in-scope locals;
            // `?? null` preserves each JSONB key. null where xStock genuinely lacks the
            // value: pairIdHash = crypto-only cohort hash (B67.3; data only, A/B retired 2026-09-30); strategyPhaseWeight
            // = eval-cycle applies no phase-preference; the global-market-structure fields
            // are crypto concepts resolved INSIDE registerOpenVtsTrade post-hook (B-NEW-22),
            // not part of the xStock decision.
            // ⚠️ UNITS: `expectedEdge` here is the xStock kernel's PRICE-SPACE net-EV
            // (scales with asset price) — the kernel's TAKER leg (since P19-B7.2d the
            // admit gate compares the best-of-both chosenNetEV; the gateDecision block
            // above records both) — and is NOT comparable to crypto's scale-free score-space
            // `expectedEdge`. NEVER pool/compare cross-class (the HCE engine partitions by
            // asset_class in code: hce_study.py loops per `ac`). `netRewardToRisk` is the
            // kernel's native scale-free metric for within-class Phase-25 selectivity.
            features: {
              detectDbsScore, // B-XSTOCK-DBS-TO-STRATEGIES OBJ-3b: the score detect received
              // Signal economics
              entryPrice: xOpenTrade.entryPrice,
              target: xOpenTrade.takeProfit,
              stopLoss: xOpenTrade.stopLoss,
              positionSize: xOpenTrade.positionSize,
              quantity: xOpenTrade.quantity,
              // Signal classification
              signalType: xOpenTrade.signalType,
              patternType: xOpenTrade.patternType ?? null,
              pool: xOpenTrade.pool,
              sourcePool: lane.sourcePool,
              filterTier: null, // xStock uses lanes, not the crypto IMF filter-tier
              // Scoring
              hybridScore,
              predictiveConfidence,
              regimeWeight,
              expectedEdge: _xMtDecision.taker.netEV, // price-space, honest dollars since P19-B8.5c (#503; pre-fix rows carry the fraction-friction cohort)
              netRewardToRisk: _xMtDecision.taker.netRewardToRisk, // kernel-native scale-free (single site since P19-B8.5c)
              decayPenalty,
              // Regime + bias (global-market fields are crypto-only, resolved post-hook)
              globalRegime: null,
              pairFriction: null,
              globalFriction: null,
              pairDirectionalBias: xOpenTrade.pairDirectionalBias ?? null,
              globalDirectionalBias: null,
              pairDirectionalBiasScore: xOpenTrade.pairDirectionalBiasScore ?? null,
              globalDirectionalBiasScore: null,
              // Phase
              regimeConfidenceRaw: xOpenTrade.regimeConfidenceRaw ?? null,
              phase: xOpenTrade.phase ?? null,
              phaseAgeSeconds: xOpenTrade.phaseAgeSeconds ?? null,
              strategyPhaseWeight: null, // no phase-preference modulation on xStock
              // Cohort marker + ATR
              pairIdHash: null, // crypto-only cohort hash (B67.3; data only, A/B retired 2026-09-30)
              atrAtOpen: xOpenTrade.atrAtOpen ?? null,
              // P19-B5b #94: decision-time equity-macro snapshot (VIX/DXY z + raw +
              // freshness). Distinct from B67.1's retired crypto macro modifier scalar
              // (B-NEWS-ALTDATA-LAYER P9) — this is the backdrop Phase-25 25-7 trains on.
              macro: buildMacroSnapshot(),
            },
            modulators: {
              chain_modulated_confidence: null, // xStock applies no B67 confidence chain
              regimeConfidenceModulated: xOpenTrade.regimeConfidenceModulated ?? null,
            },
            // B-NEW-53: forming bar + resolved stop/target LEVELS (RI-a checksum).
            provenance: _provBase
              ? { ..._provBase, resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit }
              : undefined,
          }));

        // B-XSTOCK-CORRELATION-COLLECT (row 105, Kyle KD-14) P-5: RECORD this trade's correlation to the xStock reference
        // (SPY/USD), never apply it — this path has no confidence chain (`chain_modulated_confidence: null` below), so
        // the chain-final confidence IS the regime confidence and the factor never enters it (factor_applied=false).
        // The record names its strategy and a real decision with a confidence, so calibration can group and score it.
        // B-VTS-REPLAY-GAPS (2026-12-13): the nightly replay matches it to its trade by `vtsTradeId` exactly
        // (factor-replay-core.ts), so the match itself no longer depends on the strategy.
        // Best-effort: a failure here is logged and never touches the trade.
        if (tradeId) {
          try {
            const pcCfg = getMarketContextEngine().getPairCorrelationConfigForClass(ASSET_CLASS);
            // B-VTS-REPLAY-GAPS (P-4.1): S7 was a silent fall-through; it is now counted under one of two reasons, so a
            // class with no config is told apart from a class whose config turns the compute off.
            if (pcCfg === null) {
              recordCorrelationSkip({ site: 'xstock_eval_cycle', symbol, assetClass: ASSET_CLASS, reason: 'config_null', intervalMinutes: null });
            } else if (!pcCfg.computeCorrelationEnabled) {
              recordCorrelationSkip({ site: 'xstock_eval_cycle', symbol, assetClass: ASSET_CLASS, reason: 'compute_disabled', intervalMinutes: null });
            } else {
              const inputs = await resolveCorrelationInputs(ASSET_CLASS, ohlc, pcCfg);
              if ('skip' in inputs) {
                console.warn(`[B-XSTOCK-CORRELATION-COLLECT][SKIP] ${symbol}: ${inputs.skip}`);
                recordCorrelationSkip({
                  site: 'xstock_eval_cycle', symbol, assetClass: ASSET_CLASS, reason: 'interval_unsupported',
                  intervalMinutes: inputs.intervalMinutes,
                });
              } else {
                const pcResult = computePairCorrelation(symbol, inputs.pair, inputs.ref, pcCfg, ASSET_CLASS);
                const realConfidence = mceContext.regime.confidence;
                const regimeLabel = regime ?? 'UNKNOWN';
                emitAblationRecord(
                  { kind: 'vts_trade', vtsTradeId: tradeId },
                  symbol,
                  { regimeLabel, confidence: realConfidence, admissionPossible: true, metadata: { sourcePool: lane.sourcePool } },
                  [buildB68_3Alternate(realConfidence, regimeLabel, pcResult, pcCfg, ASSET_CLASS, {
                    applied: false, intervalMinutes: inputs.intervalMinutes, alignedByTimestamp: inputs.alignedByTimestamp,
                  })],
                  ASSET_CLASS,
                  strategyKey,
                );
              }
            }
          } catch (pcErr) {
            console.warn(`[B-XSTOCK-CORRELATION-COLLECT][ERROR] ${symbol}: ${pcErr instanceof Error ? pcErr.message : pcErr}`);
          }
        }

        // P19-B4a (C2): ALSO route this signal onto the active paper pipeline when active
        // trading is authoritatively ON (gated inside the helper on system_context.isEngineActive,
        // the flag B7b flips — DORMANT until then, §9.1 scaffolding). Fire-and-forget: the helper
        // never throws into this loop, and the VTS dispatch above is unaffected either way.
        void dispatchXstockActiveSignal({
          symbol,
          strategyKey,
          entryPrice,
          stopPrice: stopLoss,
          targetPrice: takeProfit,
          levelSpec: (strategySignal.metadata as { levelSpec?: unknown } | undefined)?.levelSpec, // #1250 P0
          predictiveConfidence,
          signalType: stratDef.signalType,
          sourcePool: lane.sourcePool,
          atr: mceContext.indicators?.atr,
          high24h: mceContext.indicators?.high24h,
          low24h: mceContext.indicators?.low24h,
          // P19-B8.10 (OBJ-4): genesis display-context — this cycle's own regime +
          // pair DBS (same mceContext the VTS xstock lane captures at open).
          regime,
          pairDbsCategory: mceContext.directionalBias?.category,
          pairDbsScore: mceContext.directionalBias?.score,
          // #561: carry the ask-side order-book depth (same value the VTS open stamps at
          // :1037) so the active trade's "Volume / Order Book" cell fills for xStock too.
          entryLiquidityValue: askDepthUsd >= 0 ? askDepthUsd : undefined,
          entryLiquidityKind: 'depth_usd' as const,
          // B-PAPER-LANE-PROVENANCE (row 106, P2): the same bars + detect indicator scalars the VTS rows above record
          // (`_provBase`, built from the exact `detectIndicators` the detect consumed), carried to the paper archive rows.
          decisionProvenance: _provBase,
        });

        if (tradeId) {
          counters.tradesOpened++;
          // B-NEW-9 per-lane trade counts (2026-05-12): panel "Trades Opened"
          // row was reading quant/patternSignalsGenerated (post-detect, pre-
          // gate). After all gates pass and a trade is actually opened, also
          // bump the per-lane counter so the panel reflects actual trades.
          if (lane.kind === 'pattern') (counters as any).patternTradesOpened = ((counters as any).patternTradesOpened ?? 0) + 1;
          else (counters as any).quantTradesOpened = ((counters as any).quantTradesOpened ?? 0) + 1;
          counters.byStrategy[strategyKey].trades++;
          console.log(`[B79.0m.b2][EVAL] ${symbol} (xstock_spot) regime=${regime} strategy=${strategyKey} lane=${lane.sourcePool} netEV=${_xPolicyDecision.chosenNetEV.toFixed(4)} mode=${_xEffectiveMode}${_xPendingMaker ? ' (pending)' : ''} → trade ${tradeId} opened`);
          // P19-B7.2d (#434): open the NON-chosen leg as a tagged twin through the
          // SHARED maybeOpenTwin seam (the same helper crypto's lane calls — parity by
          // construction; degenerate skips + kill-knob + TWIN_FAIL isolation inside).
          await maybeOpenTwin({
            chosenTradeId: tradeId,
            decisionChosenMode: _xPolicyDecision.chosenMode,
            entryFillPolicy: _xEntryFillPolicy,
            takerNetEV: _xMtDecision.takerNetEV,
            effectiveMode: _xEffectiveMode,
            pendingMaker: _xPendingMaker,
            feeRateMaker: _xFriction.feeRateMaker,
            feeRateTaker: _xFriction.feeRateTaker,
            placementTransactablePrice: _xEntryAsk, // `8a-P4c` 3b (P8c, X9): the guarded ask, the same one X4 read
            levelPrice: entryPrice,
            outcomes: counters.twinOutcomes, // #1130 P3: the cycle-local record
          });
        }
      }
    }
  } catch (err) {
    counters.errors++;
    console.error(`[B79.0m.b2][EVAL_PAIR_ERROR] ${symbol}:`, err instanceof Error ? err.message : err);
  }
}
