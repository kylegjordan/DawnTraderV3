/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Directive 11.0E — Ready-to-Buy (RTB) Queue Service
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * Manages the unified pool of high-quality, SQE-qualified signals.
 * 
 * DIRECTIVE 11.0E: FinalScore Unification
 * Signals are ranked by FinalScore only.
 * FinalScore = (HybridScore × 0.4) + (Confidence × 0.3) + (RegimeWeight × 0.2) - (DecayPenalty × 0.1)
 *
 * Key Features:
 * 1. Accepts ALL SQE-qualified signals into unified pool
 * 2. Ranks signals by FinalScore (descending)
 * 3. Enforces uniqueness by symbol + strategy pair
 * 4. Removes stale/expired signals (TTL: 30s per-signal rolling)
 * 5. Promotes highest-FinalScore signals when TCL is active and capacity available
 * 6. FinalScore Decay: fresher signals prioritized via decayPenalty
 * 7. Per-signal rolling TTL with staggered refresh
 * 8. Explicit state transitions: active → reconfirmed → promoted → expired
 * 9. TCL synchronization barrier for atomic operations
 * 10. Enhanced deduplication via (symbol, strategy, createdAt)
 * 11. Central Clock synchronized refresh (every 30 ticks)
 * ══════════════════════════════════════════════════════════════════════════════
 */

// Row `8c` (P4): the one reader of a triple's level geometry, and the maker arm's role price on a sided triple.
import { levelGeometryOf, makerEntryOf } from '../trading/crypto-birth-levels.js';
import { storage } from '../../storage';
import { appendFileSync, existsSync, mkdirSync } from 'node:fs'; // B-ENTRY-GATE (#1224) P9: ESM imports — `require` throws in the ESM bundle
import { join as joinPath } from 'node:path';
// B72 (2026-05-05): MIN_QUEUE_CONFIDENCE migrated to module='queue_admission'.
// Read via cached sync resolver. Module prefetched in b72-warmup.
import { getCachedNumberRequired, getCachedConstant } from '../../services/module-constants-service.js';
// P19-B7.1 (OBJ-1/2): rank-time R-multiple = reuse the gate's own friction+kernel via the
// wrapper (sample-free; the EV-input sample is a SEPARATE open-path call). Reads .netRewardToRisk.
import { evaluateTradeExpectancy } from '../calculations/expectancy.js';
const _RTB_GK = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' };
import { calculateRegimeWeight } from '../utils/score-calculator';
import { signalQualityEvaluator, type SQEInput } from '../filters/signal_quality_evaluator';
// P19-B8.4b: active-path funnel — per-signal RTB-refresh outcomes (refreshedAttempted / reconfirmed /
// rejectedInRefresh) + the SQE-during-refresh tally (phase='refresh', the honest MUST-4 double-count vs
// SQE-at-generation). cyclesRun is ticked separately in rtb-refresh-service (anchor-a). Dormant until B8.5.
import { recordActiveRtbRefresh, recordActiveSqeEvaluation, type FunnelAssetClass } from '../observability/active-funnel-tracker';
import {
  classifyEntryGateUpsertError,
  observeEntryGateEvaluation,
  type EntryGateEvaluation,
} from '../observability/entry-gate-evidence.js';
// B79.0n.STORAGE (2026-05-21): AssetClass type for SQEInput population.
// P19-B4a (C4): prefer the row's stamp (asValidAssetClass), safe-resolve+skip as fallback.
import { asValidAssetClass, type AssetClass } from '../../../shared/asset-classes';
import { isCapacityBlock, type TradingMode, type CapacityGuardrailCode } from '../../services/guardrail-policy';
// P19-B5a: active-path RTB reject capture (structurally dormant — queue is empty in VTS/passive).
import { tradingModeToRunMode } from '../../services/run-mode-controller.js';
// B-RTB-REFRESH-LIVE-PRICE (row 59e): the refresh's price decision (pure) and the shadow measurement it records.
import { decideRetirement, usableAsk, unusableReason, type RetirementAsk, type RetirementDecision, type PriorBreach } from './rtb-price-retirement.js';
import { entryFillShadow } from '../trading/entry-booking.js';
import { getPerClassTargetGate } from '../calculations/expectancy.js';

import type { RtbSignal, InsertRtbSignal } from '@shared/schema';
import { tclWatchdog } from './tcl_watchdog';
import { contextBridge } from '../../services/context-bridge';
import { centralClock, ClockTick } from '../../services/central-clock';
// P19-B6.5b (F1b/F2/#320/#321): per-asset-class active gate defense-in-depth at the single RTB
// admission chokepoint + the #321 hard-breach witness. trading-state-sync does NOT import RTB → no cycle.
import { tradingStateSync, isAssetClassActiveInContext } from '../../services/trading-state-sync.js';
import { performanceMonitor } from '../diagnostics/performance_monitor';
import { normalizeInternal } from '../../markets/kraken-symbol-resolver';
import { diagnosticTrace } from '../diagnostics/trace_service';
// Directive 11.0E: fetchFreshMetrics/calculateDecayedMetric removed - using FinalScore-native logic
import { getAdaptivePoolSize } from '../../services/adaptive-pool-config';
import { poolBus } from '../../services/pool-broadcast';
// Directive 10.9A: Math Core Harmonization - Version-tracked weights (inlined calculation)
import { SCORE_WEIGHTS, SCORE_WEIGHTS_VERSION } from '../../config/score-weights.config.js';
// Directive 11.3A: Net Expectancy Standardization - Cost Model & Spread
import { getCachedCostMetrics, computeTotalRoundTripCost, computeNetGeometry, getFrictionForAssetClass } from '../math/cost-model.js';
// P19-B7.2b (OBJ-E, Kyle 2026-07-01): the RTB refresh RE-RUNS the shared maker/taker
// best-of-both decision on CURRENT market data so a signal sitting in the RTBQ keeps a
// live entry-mode + chosen netEV (not frozen at gen-time). Same shared function the
// signal orchestrator + VTS call (F6).
import { applyMakerTakerFillPolicy, decideMakerTaker, entryUrgencyClassForFamily, type FillPolicy } from '../math/maker-taker-decision.js';
import { resolveFillPolicy, resolveMakerTakerHaircut } from '../../services/maker-taker-config.js';
import { repriceAtAsk, type RepriceAtAsk } from '../trading/fill-economics.js'; // B-ENTRY-GATE (#1224) P6
import { decidePlanAge } from './plan-age-limit.js'; // B-ENTRY-GATE (#1224) P11
import { PROMOTION_WEIGHT, type PromotionVerdict } from '../../services/promotion-outcome-class.js'; // B-RTB-PROMOTION-RETRY-STORM (#1136) P2
import { chooseSurvivors } from './rtb-dedup-survivor.js'; // B-RTB-PROMOTION-RETRY-STORM (#1136) gate B point 8
import { resolveFillEconInputs } from '../../services/fill-econ-inputs.js'; // B-ENTRY-GATE (#1224) P6 — the open's own resolver
import { STRATEGY_FAMILY_MAP, normalizeStrategy } from '../../config/canonical-regime-strategy-map.js';
import { getCachedSpread } from '../metrics/cost-metrics.js';
import { getNormalizedVolatility as getVolatility } from '../metrics/market-metrics.js';
// B-REGIME-INPUTS-LIVE: the live MCE-backed regime inputs for the refresh path.
// getVolatility above is now UNUSED by the gate and is OBJ-4's retirement target.
import { computeRefreshRegimeInputs, recordRegimeInputsMiss } from '../metrics/regime-inputs.js';
import { captureArchivedRefusal } from '../../services/data-archive/refusal-capture.js'; // B-NETEV-REFUSAL-INSTRUMENT: site B1
// Phase 14.5: Ranking weights for cross-family signal comparison

// T5: Subscribe to pool size updates from RTB Refresh Service
let currentPoolSize = getAdaptivePoolSize();
poolBus.on('POOL_UPDATE', (size: number) => {
  currentPoolSize = size;
  console.log(`[8.8.4-A4.R10R-3.T5][ACT][SYNC] ReadyToBuyService updated pool=${size}`);
});

// P19-B6.5b (rule 18, Langston Q4): `RTBSignalInput` + the `queueSignal` capacity-block
// insertion variant were DELETED here — zero callers (the live path is queueSQESignal →
// upsertRtbSignal). Archived: 1-system-manual/_archive/deleted-code/p19-b6-5b-rtb-deadcode.removed;
// logged: DELETED_COMPONENTS_LOG.md.

/**
 * Phase 8.8.4-C.5: SQE-qualified signal input for unified RTB pool
 * All signals that pass SQE go directly into the pool regardless of capacity
 * 
 * DIRECTIVE 11.0E: Signals ranked by FinalScore
 * Use finalScore, confidence, regimeWeight, decayPenalty instead
 */
/**
 * P19-B8.5f (OBJ-2) — the ENFORCED transit contract for the sized-signal metadata blob.
 *
 * The blob stays OPEN (index signature) because most of what rides it is genuinely optional
 * display/genesis context where absent-is-absent is the correct, documented behaviour. What
 * is NOT optional is the handful of keys a downstream ENGINE depends on to function: those
 * are declared required here so the compiler — not a human maintaining a list — enforces the
 * carry, and the next omission fails at build time instead of surfacing as a zero in
 * production weeks later.
 *
 * Add a key here ONLY if an engine's behaviour silently degrades without it. This is not a
 * schema for "everything useful"; it is the minimum set whose absence is a defect.
 */
export interface SQESignalMetadata extends Record<string, unknown> {
  /**
   * Max holding period in MILLISECONDS. Stamped centrally for every active-path signal by
   * `stampMaxHoldingMs` (`signal-orchestrator.ts:531`) and consumed by the exit engine's
   * `max_holding_period` branch (`active-execution-engine.ts:1482-1494`), which is skipped
   * entirely when the key is absent — the #550 defect. REQUIRED so the curated rebuild can
   * never drop it again without failing the build.
   */
  maxHoldingMs: number;
}

export interface SQESignalInput {
  entryGateEvaluation?: EntryGateEvaluation;
  signalId: string;
  mode: TradingMode;
  symbol: string;
  strategy: string;
  entryPrice: number;
  stopPrice: number;
  targetPrice?: number;
  quantity?: number;
  notional?: number;
  confidence: number;
  // P19-B3b (2026-06-13, landmine #2): riskScore + profitRate are REQUIRED RTB
  // inputs — queueSQESignal writes them to the risk_score + expected_return
  // columns. They were read off this input (`input.riskScore`/`input.profitRate`)
  // but never declared, and the sole caller (signal-orchestrator) never set them,
  // so `.toString()` threw at runtime and the orchestrator's fire-and-forget
  // `.catch` swallowed it → EVERY SQE-qualified signal silently dropped once
  // active-paper turns on. Declared here + populated at the orchestrator build
  // site from extendedMetrics (which already computes both). NGC retired: the DB
  // `ngc` column is now written from `confidence` (Directive 12.3.3 — deterministic
  // confidence replaced NGC), so there is no `ngc` field on this input (rule 16).
  riskScore: number;
  profitRate: number;
  finalScore: number; // Directive 11.0E: PRIMARY ranking metric
  regimeWeight?: number; // Directive 11.0E: Market regime alignment
  decayPenalty?: number; // Freshness penalty
  hybridScore?: number; // Directive 11.0E: Combined quant+pattern score
  trendStrength?: number; // Directive 11.0E: For regime calculation
  volatility?: number; // Directive 11.0E: For regime calculation
  atr?: number;
  currentPrice?: number; // Directive 8.8.4-C.14.B: Market price at queue time
  volume24h?: number | null; // Directive 8.8.4-C.14.B: 24h USD volume (NULL if not in FX5 pool)
  // reorg-B3 (#233): Net-Expectancy kernel EV inputs captured AT QUEUE from the routing-time FX5
  // survivor snapshot (active-filter-pool entry). Persisted to the typed rtb_signals.di_at_queue /
  // dbs_score_at_queue columns (NOT metadata) so the open-gate reads the same snapshot that drove
  // routing. NULL if the symbol is absent from the FX5 pool or hydrated via the no-DBS cold-cache
  // path → kernel documented defaults (Kyle #10, no silent coerce).
  diAtQueue?: number | null;       // Directional Integrity [0-100] at queue
  dbsScoreAtQueue?: number | null; // Directional Bias Score [-1,1] at queue
  // P19-B7.2: the best-of-both maker/taker entry-decision snapshot (OBJ-1/OBJ-3),
  // captured at the shared signal-build convergence and persisted to the typed
  // rtb_signals columns so the [11.8B] open-gate + the B7.1 ranker read one
  // consistent value. chosenNetEv is the SINGLE-CONSISTENT-NUMBER (the
  // haircut-adjusted best netEV, NEVER the raw maker EV).
  chosenEntryMode: 'taker' | 'maker';   // the planned entry mode; never defaulted
  entryFillPolicy: FillPolicy;
  chosenNetEv: number;                  // the finite policy-selected net-EV — what gates + ranks
  takerNetEv?: number | null;           // the taker-leg net-EV (diagnostic + the B7.2c marketable-at-placement stored-taker check)
  makerNetEvAdjusted?: number | null;   // the haircut-adjusted maker net-EV (diagnostic)
  // P19-B8.5f (OBJ-2): was `Record<string, unknown>`, and THAT WAS THE HOLE. `Record<string,
  // unknown>` accepts ANY object, so omitting a key the downstream engine depends on is
  // perfectly legal and perfectly silent — which is how `maxHoldingMs` (#550) and `atr` were
  // dropped by the curated rebuild at `signal-orchestrator.ts:1059-1077` and nobody found out
  // until 0/15 live positions carried a time limit.
  //
  // ★ WHY A TYPE AND NOT A RUNTIME ASSERTION LIST (CC-A's correction, and it is the point):
  // an assertion list is ITSELF a hand-maintained allow-list — the same kind of object that
  // failed here — so it just moves the problem up a level and the next omission still ships.
  // A REQUIRED FIELD makes the omission a COMPILE error. This is the B4a pattern already in
  // the orchestrator at `:496-509`: the typed field is the primary gate, the runtime throw is
  // only the `as any` / JSON-boundary backstop.
  //
  // ★ DELIBERATELY NARROW (Langston's Step-1 carry): ONLY enforcement-required keys go here.
  // `atr` is NOT required — B6.5b's hard-stop/target FLOOR governs its absence and forcing it
  // would silently re-activate ATR trailing that has never run on the active path (OBJ-3, a
  // Kyle scope call). The `_displayContext` genesis fields are NOT required either —
  // absent-is-absent, no fabrication. The index signature keeps the blob open for both.
  metadata?: SQESignalMetadata;
  sourcePool?: string;    // Batch 37: Family-qualified source pool
  signalType?: 'QUANT' | 'PATTERN' | 'HYBRID';  // Phase 14.5: signal family
  assetClass?: string;                  // P19-B4a stamp-at-source: pipe-stamped class; queueSQESignal THROWS if absent (no default)
  rankingScore?: number;                // Phase 14.5: cross-family desirability score
}

export interface RTBQueueStats {
  mode: TradingMode;
  totalQueued: number;
  avgFinalScore: number;
  oldestSignalAge: number; // seconds
  byStrategy: Record<string, number>;
  byBlockReason: Record<string, number>;
}

export interface RTBPromotionResult {
  success: boolean;
  signal?: RtbSignal;
  tradeId?: string;
  reason?: string;
}

// Directive 8.8.4-A3.R8: Immediate expiry on SQE failure (no missed refresh counter)
const RTB_REFRESH_INTERVAL_MS = 30 * 1000; // 30 seconds

// Directive 8.8.4-A3.R9.3: TTL removed - lifecycle governed by SQE results only
// const SIGNAL_TTL_MS removed per R9.3-C

// B72 (2026-05-05): TCL_WARMUP_THRESHOLD and FINALSCORE_DECAY_LAMBDA migrated
// to module_constants. Precedence preserved (Langston cc-inbox #906):
//   process.env override (operator)  →  module_constants (DB authority)
// No hardcoded fallback — module is prefetched at boot in b72-warmup; if the
// row is missing the resolver throws, matching Kyle's no-silent-fallback rule.
function getTclWarmupThreshold(): number {
  const envVal = process.env.TCL_SIGNAL_THRESHOLD;
  if (envVal !== undefined && envVal !== '') {
    const parsed = parseInt(envVal, 10);
    if (Number.isFinite(parsed)) return parsed;
  }
  return getCachedNumberRequired('rtb_config', 'tcl_warmup_threshold_signals', _RTB_GK);
}

// Directive 8.8.4-A3.R2: TCL failsafe (reduced to 2 minutes)
const TCL_FAILSAFE_MS = 2 * 60 * 1000; // 2 minutes

// FinalScore decay configuration
// Decay rate λ = 0.03/min means a signal loses ~3% of its freshness bonus per minute
function getFinalscoreDecayLambda(): number {
  const envVal = process.env.FINALSCORE_DECAY_RATE;
  if (envVal !== undefined && envVal !== '') {
    const parsed = parseFloat(envVal);
    if (Number.isFinite(parsed)) return parsed;
  }
  return getCachedNumberRequired('rtb_ranking', 'finalscore_decay_lambda', _RTB_GK);
}

// ─────────────────────────────────────────────────────────────────────────────
// P19-B7.1 — RANK-TIME R-multiple (OBJ-2) + degenerate-geometry reject/floor (OBJ-3).
// The live picker (getRankedSignals) ranks the ready-to-buy pool by the expected
// R-multiple (`R = netEV ÷ risk_price`) — risk-normalized, net-of-cost, CROSS-ASSET
// comparable (Van Tharp R-multiples / Kelly growth-optimal for sequential single-bets).
// ★ B-RETIRED-SCORE-REMOVAL (#558, A1): the two CONTROL arms are GONE. The
// friction-blind `finalScore` ("rank-by-confidence") arm and the inert `rankingScore`
// arm — both shadow-A/B controls that measured anti-predictive — are removed, along with
// the `active_ranker` selector row (retired in this batch's migration). `r_multiple` is
// now the SOLE ranker; there is no longer anything to configure.
// ─────────────────────────────────────────────────────────────────────────────
export const RANKER_STRATEGIES = ['r_multiple'] as const;
export type RankerStrategy = (typeof RANKER_STRATEGIES)[number];

/**
 * OBJ-3 microstructure floor (CAPITAL-INDEPENDENT — distinct from OBJ-5's capital/heat
 * clamp-bind). risk_price = |entry − stop|; a sub-floor stop is UN-EXECUTABLE (the sizer
 * would size nonsense) and is REJECTED from ranking — primary — so the kernel's own
 * `distStop>0 ? … : 0` R-fallback can never become a sort key. Floor basis:
 * max(min_ATR_fraction × ATR, min_abs_risk_fraction × entry) — min-ATR-fraction PRIMARY
 * (regime/price-scaling, cross-asset-clean), the entry-fraction underneath as the absolute-
 * executability floor only (the cross-asset-clean fractional stand-in for a min-tick, used
 * when ATR is unavailable). Both DB-governed, fail-hard.
 */
function rankRiskFloorPrice(entryPrice: number, atr: number | null): number {
  const minAtrFrac = getCachedNumberRequired('rtb_ranking', 'min_atr_fraction_floor', _RTB_GK);
  const minAbsFrac = getCachedNumberRequired('rtb_ranking', 'min_abs_risk_fraction', _RTB_GK);
  return computeRankRiskFloor(entryPrice, atr, minAtrFrac, minAbsFrac);
}

/**
 * P19-B7.1 (OBJ-3): the PURE floor math (params injected, no DB) — testable in isolation,
 * mirroring the kernel's pure-with-injected-constants design. floor = max(min_ATR_fraction × ATR,
 * min_abs_risk_fraction × entry); ATR term drops out (→ 0) when ATR is unavailable, leaving the
 * absolute entry-fraction floor. Cross-asset-clean (ATR scales with each asset's own volatility).
 */
export function computeRankRiskFloor(
  entryPrice: number, atr: number | null, minAtrFrac: number, minAbsFrac: number,
): number {
  const atrFloor = (atr !== null && Number.isFinite(atr) && atr > 0) ? minAtrFrac * atr : 0;
  const absFloor = minAbsFrac * entryPrice;
  return Math.max(atrFloor, absFloor);
}

/**
 * Directive 11.0E: Calculate decay penalty for FinalScore
 * 
 * Decay is applied as a penalty subtracted from FinalScore (not multiplicative)
 * This creates a gentle aging effect that prioritizes fresher signals
 * 
 * Formula: decayPenalty = λ × ageMinutes (linear, simple)
 * Capped at 0.10 to prevent excessive freshness bias
 * 
 * @param queuedAt - Timestamp when signal was queued
 * @param symbol - Optional symbol for diagnostic logging
 * @returns Decay penalty value [0, 0.10]
 */
export function calculateDecayPenalty(queuedAt: Date | string, symbol?: string): number {
  const ageMs = Date.now() - new Date(queuedAt).getTime();
  const ageMinutes = ageMs / (60 * 1000);
  
  // Linear decay penalty: λ * ageMinutes, capped at 0.10
  // This creates a gentle freshness preference without over-penalizing older signals
  const lambda = getFinalscoreDecayLambda();
  const cap = getCachedNumberRequired('rtb_ranking', 'decay_penalty_cap', _RTB_GK);
  const rawPenalty = lambda * ageMinutes;
  const cappedPenalty = Math.min(rawPenalty, cap);
  
  if (symbol && rawPenalty > 0.01) {
    console.log(
      `[11.0E][DECAY_PENALTY] symbol=${symbol} ageMin=${ageMinutes.toFixed(1)} rawPenalty=${rawPenalty.toFixed(4)} cappedPenalty=${cappedPenalty.toFixed(4)}`
    );
  }
  
  return Math.round(cappedPenalty * 10000) / 10000;
}

/**
 * Directive 11.0E: Get FinalScore decay factor (for compatibility)
 * Returns 1 - decayPenalty for cases where multiplicative decay is needed
 */
export function getFinalScoreDecayFactor(ageMinutes: number): number {
  const lambda = getFinalscoreDecayLambda();
  const cap = getCachedNumberRequired('rtb_ranking', 'decay_penalty_cap', _RTB_GK);
  const penalty = Math.min(lambda * ageMinutes, cap);
  return 1 - penalty;
}

// Directive 11.3A: Geometry refresh thresholds (B72: cost_geometry module)
function getGeometryVolatilityShiftThreshold(): number {
  return getCachedNumberRequired('cost_geometry', 'volatility_shift_threshold', _RTB_GK);
}
function getGeometrySpreadShiftThreshold(): number {
  return getCachedNumberRequired('cost_geometry', 'spread_shift_threshold', _RTB_GK);
}
function getGeometryMaxAgeMs(): number {
  return getCachedNumberRequired('cost_geometry', 'geometry_max_age_ms', _RTB_GK);
}

/**
 * Directive 11.3A: Determine if geometry should be recalculated
 * Recalculate when:
 * - Volatility shift > 5%, OR
 * - Spread shift > 5%, OR
 * - Time since last refresh > 180 seconds
 */
export function shouldRecalculateGeometry(
  signal: RtbSignal,
  currentVol: number,
  currentSpread: number
): boolean {
  const metadata = signal.metadata as Record<string, any> || {};
  const lastCostRefresh = metadata.lastCostRefresh ?? 0;
  const lastVol = metadata.volatility ?? 0.3;
  const lastSpread = metadata.spread ?? 0.001;
  
  const timeSinceRefresh = Date.now() - lastCostRefresh;
  if (timeSinceRefresh > getGeometryMaxAgeMs()) {
    return true;
  }

  const volShift = lastVol > 0 ? Math.abs(currentVol - lastVol) / lastVol : 0;
  if (volShift > getGeometryVolatilityShiftThreshold()) {
    return true;
  }

  const spreadShift = lastSpread > 0 ? Math.abs(currentSpread - lastSpread) / lastSpread : 0;
  if (spreadShift > getGeometrySpreadShiftThreshold()) {
    return true;
  }
  
  return false;
}

/**
 * Directive 8.8.4-A3.R9.0.C (R9C-3): Normalize pair key via Kraken Symbol Resolver
 * Ensures consistent comparison and storage of trading pairs using canonical format
 * 
 * @param symbol - The trading pair (e.g., 'btc/usd', 'BTC/USD', 'XBTUSD')
 * @returns Normalized BASE/QUOTE format (e.g., 'BTC/USD')
 */
export function normalizePairKey(symbol: string): string {
  // R9C-3: Use Kraken Symbol Resolver for canonical normalization
  const startMs = Date.now();
  const canonical = normalizeInternal(symbol);
  const elapsedMs = Date.now() - startMs;
  
  // R9C-5: Track symbol resolution latency if > 1ms
  if (elapsedMs > 1) {
    performanceMonitor.recordSymbolResolutionLatency(elapsedMs);
  }
  
  return canonical;
}

/**
 * Directive 8.8.4-A3.R9.0.A (R9-D2): Simple hash function for uniform refresh stagger
 * Uses djb2 algorithm for fast, well-distributed hashing
 * @param str - String to hash (signal id + symbol)
 * @returns Positive integer hash value
 */
function simpleHash(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash >>> 0; // Convert to unsigned 32-bit integer
  }
  return hash;
}

/**
 * Directive 8.8.4-A3.R9.0.A (R9-D2): Calculate stagger offset for uniform distribution
 * Distributes signal refreshes evenly across the 30-second window
 * @param signalId - Signal ID
 * @param symbol - Signal symbol
 * @returns Offset in milliseconds (0-30000)
 */
function calculateRefreshStaggerMs(signalId: string, symbol: string): number {
  const hashKey = `${signalId}${symbol}`;
  const offsetMs = Math.abs(simpleHash(hashKey)) % 30000; // 0-30s distribution
  return offsetMs;
}

/**
 * Directive 8.8.4-A4.R10R-3.T3: Chunk array into groups for concurrent processing
 * @param array - Array to chunk
 * @param size - Chunk size
 * @returns Array of chunks
 */
function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * Directive 8.8.4-A4.R10R-3.T3: Signal processing result for batch operations
 */
interface SignalProcessingResult {
  type: 'update' | 'delete';
  signalId: string;
  symbol: string;
  updates?: Partial<RtbSignal>;
  reason?: string;
}

/**
 * Directive 8.8.4-A3.R9.3: Per-signal refresh state tracking
 * Replaces global batch refresh with individual signal timers
 */
interface SignalRefreshState {
  nextRefreshAt: number;  // Unix timestamp (ms) when signal should next refresh
  isRefreshing: boolean;  // Flag to prevent TCL promoting during refresh
  // B-RTB-REFRESH-LIVE-PRICE (row 59e): the price check's per-signal memory — an xStock needs TWO consecutive refusing passes
  // on the same level before it is retired; the shadow row is sampled (hourly, or on a verdict change); the strategy's
  // `min_rr` floor is read ONCE per signal (it depends only on class × strategy), so the unknown-strategy tripwire counter
  // does not climb with the refresh cadence (Langston's row-59 Step-1 FINDING-2).
  priceBreach: PriorBreach | null;
  lastShadowAtMs: number | null;
  lastShadowWouldRefuse: boolean | null;
  /** Verdict flips seen since the last shadow row (carried on the next row; Langston Step-4 CONDITION 3). */
  shadowFlipsSinceRow: number;
  rrFloor: { value: number | null; unresolved: boolean } | null;
  /** B-RTB-REFRESH-INCARNATION (#1275, P4): the `queued_at` (ms) of the incarnation this entry last saw. A re-issue keeps
   *  `signalId` (the key — upsert, #1190) and rewrites `queued_at`, so a different value means new levels: `priceBreach`
   *  is reset (a breach counts consecutive refusals on the SAME level, `rtb-price-retirement.ts:11-12`). The three shadow
   *  fields are the archive sampler's rate limiter, not level memory, and are kept (Langston Step-2 C-1). */
  queuedAtMs: number | null;
}

/** `B-RTB-REFRESH-LIVE-PRICE` ([C1](b), `#1189`): what `promoteSignal` did. Since #1136 the engine opens only on `'claimed'`. */
// B-ENTRY-GATE (#1224) P11: 'stale_plan' (deleted, never opened) and 'plan_age_unresolved' (a bad limit row: not opened,
// stays queued, loud). Every non-'deleted' outcome is already a refused claim at the engine (`CLAIM_REFUSED`).
// P7: 'unpriced' — no admissible live ask within the class's promotion_price_max_age_ms; not opened, stays queued.
// B-RTB-PROMOTION-RETRY-STORM (#1136, row 9j) P1/C-5: the claim NO LONGER DELETES. 'claimed' = the row is held for this
// promotion (hidden from ranking and from every refresh write) until `finalizePromotion` decides its fate from the open's
// outcome — deleted on OPENED, parked or charged and released otherwise. 'claimed_elsewhere' = another promotion holds it.
// 'delete_failed' is gone with the delete. Only 'stale_plan' still deletes here (pre-audit §8.6).
// Langston Step-4 gate B: 'parked' = the row carries a live park (DB `promotion_parked_until`, or the in-memory park a
// faulted DB write left) — the park is a property of the row, refused here and not only hidden by the ranker (JC6).
// 'opened_pending_delete' = a trade already OPENED from this row and its delete is still owed — never open it again
// (B-1). 'promotion_setting_unresolved' = an `rtb_promotion` constant could not be read; refused like P11's unreadable
// limit, never treated as OFF (B-2(i)).
// B-RTB-REFRESH-INCARNATION (#1275, P6): 'reissued' = the row's queued_at differs from the copy the engine RANKED — the
// upsert re-issued it between rank and claim, so this is not the plan that was chosen. Not opened; stays queued.
export type PromoteOutcome =
  | 'claimed'
  | 'missing'
  | 'refreshing'
  | 'claimed_elsewhere'
  | 'stale_plan'
  | 'plan_age_unresolved'
  | 'unpriced'
  | 'parked'
  | 'opened_pending_delete'
  | 'promotion_setting_unresolved'
  | 'reissued';
/** Every non-'claimed' outcome, for the engine's `deferredPreClaim{by reason}` counter. */
export type PromoteRefusal = Exclude<PromoteOutcome, 'claimed'>;
/** C-5 compile-time exhaustiveness: adding a PromoteOutcome member without classifying it here fails to compile. */
export const PROMOTE_REFUSAL_KIND = {
  missing: 'nothing_to_do',
  refreshing: 'defer',
  claimed_elsewhere: 'defer',
  unpriced: 'defer',
  plan_age_unresolved: 'restore_global',
  stale_plan: 'deleted',
  parked: 'defer',
  opened_pending_delete: 'nothing_to_do',
  promotion_setting_unresolved: 'restore_global',
  // B-RTB-REFRESH-INCARNATION (#1275, P6): the row was re-issued between the rank and the claim — not opened, uncharged,
  // unparked, left queued so the next rank sees the new copy (Langston Step-2 item 3).
  reissued: 'defer',
} as const satisfies Record<PromoteRefusal, 'nothing_to_do' | 'defer' | 'restore_global' | 'deleted'>;
/** #1136 gate B: what a filled promotion claim holds. `parkMs`/`cap` are 0 when the setting is OFF (absent). */
interface PromotionClaim {
  mode: TradingMode;
  signalId: string;
  assetClass: string | null;
  queuedAt: Date;
  parkMs: number;
  cap: number;
}
/** #1136 gate B-2(i): an rtb_promotion setting read. MISSING (no row) or exactly 0 is OFF; a read that THREW, or a present
 *  value that is negative, NaN or not finite, is UNREADABLE and refuses the promotion — the P11 posture, never OFF. */
type PromotionSetting = { kind: 'value'; value: number } | { kind: 'off' } | { kind: 'unreadable'; why: string };
export type FinalizeOutcome = 'deleted' | 'delete_pending' | 'deleted_park_off' | 'charged' | 'parked' | 'parked_memory' | 'released' | 'missing';
export type ParkUnclaimedOutcome = 'parked' | 'parked_memory' | 'deleted_park_off' | 'delete_pending' | 'claimed_elsewhere' | 'missing' | 'unresolved';
/** `B-RTB-REFRESH-LIVE-PRICE` OBJ-3: one shadow row per signal per hour, plus one on a verdict change no sooner than
 *  `RTB_PRICE_SHADOW_CHANGE_MIN_MS` after the last (Langston Step-4 CONDITION 3) — at most 7 rows per signal per hour. */
const RTB_PRICE_SHADOW_SAMPLE_MS = 3_600_000;
const RTB_PRICE_SHADOW_CHANGE_MIN_MS = 600_000;

class ReadyToBuyService {
  private initialized = false;
  // Directive R9.3-A: Per-signal refresh tracking (replaces global isRefreshing)
  private signalRefreshStates: Map<string, SignalRefreshState> = new Map(); // P19-B4b D5: key = `${mode}:${signalId}`
  private readonly _planAgeOffLogged = new Set<string>(); // B-ENTRY-GATE (#1224) P11: the OFF line, once per mode:class
  // B-RTB-PROMOTION-RETRY-STORM (#1136) P1: rows held by an in-flight promotion, keyed by RTB row id. Set synchronously at
  // the ENTRY of promoteSignal, before its first await (value null = held, row not yet read), so no refresh pass that starts
  // afterwards can update or delete the row while the claim checks run. Released by promoteSignal itself on any refusal;
  // on 'claimed' it is filled and released only by finalizePromotion. While held, the refresh neither updates nor deletes
  // the row, expireSignal skips it, and getRankedSignals does not return it.
  // The filled claim carries the row's `queuedAt` (its incarnation — the upsert keeps id/signalId and rewrites queuedAt)
  // and the two rtb_promotion settings read at claim time, so finalizePromotion decides on the values the claim saw.
  private readonly claimedRows = new Map<string, PromotionClaim | null>();
  // Deletes this process OWES and could not complete because the delete THREW (Langston gate B-1, B-2(ii)):
  //   opened=true  — the row's trade OPENED; the row must never open again. It is also parked in the DB where that write
  //                  succeeds (persisted, re-issue-proof, survives a restart).
  //   opened=false — park_ms is OFF and the row was refused (DISCARD / DISCARD_PARTIAL / cap hit), so it is owed a delete.
  // Every entry is filtered from ranking, refused by promoteSignal, and retried at the next finalizePromotion — deleting only
  // the incarnation it was owed for (`queuedAt`), and never a row another operation holds (`claimedRows`).
  private readonly pendingDeletes = new Map<string, { mode: TradingMode; signalId: string; queuedAt: Date; opened: boolean; why: string }>();
  // In-memory parks (gate B-2(iii)): written when the DB park or the attempt charge THREW, so the verdict is not lost and
  // the row does not go back into the pool for free. Consulted by the ranker and by promoteSignal; pruned on expiry.
  private readonly memoryParks = new Map<string, { mode: TradingMode; untilMs: number; why: string }>();
  private readonly _promotionSettingOffLogged = new Set<string>(); // once per constant:class per process
  private engineStartTimes: Map<TradingMode, number> = new Map(); // Phase 8.8.4-C.6: Track engine start for TCL failsafe
  private tclFailsafeTriggered: Map<TradingMode, boolean> = new Map(); // Phase 8.8.4-C.6: Track if failsafe was triggered

  // P19-B3b (2026-06-13, landmine #2): observable counter for SQE-signal queue
  // DROPS. queueSQESignal is called fire-and-forget from the orchestrator; a throw
  // there (e.g. a malformed SQESignalInput) is caught and the signal is lost. A
  // non-zero count here means qualified signals are being dropped BEFORE the queue —
  // surfaced as a metric (read via getQueueFailureStats(), exposed on health/
  // diagnostics) so the next regression of this silent-drop shape is caught by a
  // number, not by reading orchestrator logs after the fact (Langston Q3 + rules 10/11).
  private queueFailureCount = 0;
  private lastQueueFailure: { at: number; symbol: string; strategy: string; error: string } | null = null;

  /** Record a dropped SQE-qualified signal (called from the orchestrator's queue catch). */
  recordQueueFailure(symbol: string, strategy: string, error: unknown): void {
    this.queueFailureCount++;
    this.lastQueueFailure = {
      at: Date.now(),
      symbol,
      strategy,
      error: error instanceof Error ? error.message : String(error),
    };
    console.error(
      `[RTB_QUEUE_DROP][CRITICAL] count=${this.queueFailureCount} ${symbol}/${strategy} — SQE-qualified signal DROPPED before queue insert:`,
      error,
    );
  }

  /** Observable surface for health/diagnostics: dropped-signal count + last failure. */
  getQueueFailureStats(): { count: number; last: { at: number; symbol: string; strategy: string; error: string } | null } {
    return { count: this.queueFailureCount, last: this.lastQueueFailure };
  }

  constructor() {
    console.log('[RTB] Ready-to-Buy Queue Service initialized');
    // A3.R9.0: Start performance monitor for metrics collection
    performanceMonitor.start();
  }

  /**
   * Phase 8.8.4-C.6: Set engine start time for TCL failsafe tracking
   * Called when trading engine starts
   */
  setEngineStartTime(mode: TradingMode): void {
    this.engineStartTimes.set(mode, Date.now());
    this.tclFailsafeTriggered.set(mode, false);
    console.log(`[8.8.4-C.6][TCL_FAILSAFE] Engine start time set for ${mode} mode`);
  }

  /**
   * Phase 8.8.4-C.6: Clear engine start time
   * Called when trading engine stops
   */
  clearEngineStartTime(mode: TradingMode): void {
    this.engineStartTimes.delete(mode);
    this.tclFailsafeTriggered.delete(mode);
  }

  /**
   * Directive 8.8.4-A3.R9.3-A: Per-signal refresh helpers
   */
  // P19-B4b D5 (S6): mode-prefix the key so paper + live can never collide on a shared
  // signalId (which is only statistically unique — `${symbol}-${strategy}-${Date.now()}-${rand6}`,
  // no mode namespace). Makes the per-signal refresh latch structurally per-mode.
  private _refreshKey(mode: TradingMode, signalId: string): string {
    return `${mode}:${signalId}`;
  }

  /**
   * B-RTB-REFRESH-INCARNATION (#1275, P1/P2/P5, Langston C-6): say why a refresh write matched nothing. ONE re-read for
   * the whole list: present with a different `queued_at` ⇒ re-issued after the pass read it (the write was correctly
   * averted); absent ⇒ another path removed it; the re-read threw, or the row is present with the SAME `queued_at` (no
   * known cause) ⇒ read failed, counted and logged, and treated as before (no claim of a re-issue). Each row is logged
   * and counted per (mode, class) in the funnel tracker, outside its balance identity.
   */
  private async _classifyUnmatched(
    mode: TradingMode, arm: 'update' | 'delete', rows: RtbSignal[],
  ): Promise<{ reissued: string[]; removed: string[]; readFailed: string[] }> {
    const out = { reissued: [] as string[], removed: [] as string[], readFailed: [] as string[] };
    if (rows.length === 0) return out;
    let current: Map<string, number> | null = null;
    try {
      const found = await storage.getRtbSignalIncarnations(mode, rows.map((r) => r.id));
      current = new Map(found.map((f) => [f.id, new Date(f.queuedAt).getTime()] as const));
    } catch (err) {
      console.error(`[B-RTB-REFRESH-INCARNATION][REREAD_FAILED] mode=${mode} arm=${arm} rows=${rows.length}:`, err instanceof Error ? err.message : err);
    }
    for (const r of rows) {
      const readMs = new Date(r.queuedAt).getTime();
      const nowMs = current?.get(r.id);
      const c = asValidAssetClass(r.assetClass);
      const fc: FunnelAssetClass | undefined = (c === 'crypto_spot' || c === 'xstock_spot') ? c : undefined;
      const tag = `mode=${mode} arm=${arm} class=${r.assetClass} ${r.symbol}/${r.strategy} row=${r.id} readQueuedAt=${new Date(readMs).toISOString()}`;
      if (current !== null && nowMs !== undefined && nowMs !== readMs) {
        out.reissued.push(r.id);
        console.log(`[B-RTB-REFRESH-INCARNATION][REISSUED_MID_PASS] ${tag} nowQueuedAt=${new Date(nowMs).toISOString()}`);
        if (fc) recordActiveRtbRefresh(mode, fc, arm === 'update' ? { reissuedMidPassUpdate: 1 } : { reissuedMidPassDelete: 1 });
      } else if (current !== null && nowMs === undefined) {
        out.removed.push(r.id);
        console.log(`[B-RTB-REFRESH-INCARNATION][REMOVED_MID_PASS] ${tag}`);
        if (fc) recordActiveRtbRefresh(mode, fc, { removedMidPass: 1 });
      } else {
        out.readFailed.push(r.id);
        console.warn(`[B-RTB-REFRESH-INCARNATION][UNMATCHED_UNEXPLAINED] ${tag} ${current === null ? 'reread=threw' : 'reread=same_incarnation'}`);
        if (fc) recordActiveRtbRefresh(mode, fc, { reissueReadFailed: 1 });
      }
    }
    return out;
  }

  private getSignalRefreshState(mode: TradingMode, signalId: string): SignalRefreshState {
    const key = this._refreshKey(mode, signalId);
    if (!this.signalRefreshStates.has(key)) {
      this.signalRefreshStates.set(key, {
        nextRefreshAt: Date.now() + RTB_REFRESH_INTERVAL_MS,
        isRefreshing: false,
        priceBreach: null,
        lastShadowAtMs: null,
        lastShadowWouldRefuse: null,
        shadowFlipsSinceRow: 0,
        rrFloor: null,
        queuedAtMs: null,
      });
    }
    return this.signalRefreshStates.get(key)!;
  }

  isSignalRefreshing(mode: TradingMode, signalId: string): boolean {
    return this.signalRefreshStates.get(this._refreshKey(mode, signalId))?.isRefreshing ?? false;
  }

  /** B-RTB-PROMOTION-RETRY-STORM P1: is this RTB row held by an in-flight promotion? */
  isRowClaimed(rowId: string): boolean {
    return this.claimedRows.has(rowId);
  }

  private _dropState(mode: TradingMode, signalId: string): void {
    this.signalRefreshStates.delete(this._refreshKey(mode, signalId));
  }

  /** Pre-audit A-8: shed every in-memory refresh entry, owed delete and memory park of a mode whose rows were all deleted. */
  private _dropModeState(mode: TradingMode): void {
    const prefix = `${mode}:`;
    for (const key of Array.from(this.signalRefreshStates.keys())) {
      if (key.startsWith(prefix)) this.signalRefreshStates.delete(key);
    }
    for (const [rowId, p] of Array.from(this.pendingDeletes.entries())) {
      if (p.mode === mode) this.pendingDeletes.delete(rowId);
    }
    for (const [rowId, p] of Array.from(this.memoryParks.entries())) {
      if (p.mode === mode) this.memoryParks.delete(rowId);
    }
  }

  /** Gate B-2(iii): a live in-memory park on this row (expired entries are pruned on read). */
  private _memoryParked(rowId: string, nowMs: number = Date.now()): boolean {
    const p = this.memoryParks.get(rowId);
    if (!p) return false;
    if (p.untilMs > nowMs) return true;
    this.memoryParks.delete(rowId);
    return false;
  }


  /**
   * B-RTB-REFRESH-CONSOLIDATE (OBJ-1/OBJ-2, 2026-07-19) — THE SHARED REFRESH ACQUISITION.
   *
   * Extracted VERBATIM from the retired per-signal mechanism's inline block so BOTH refresh
   * mechanisms ran IDENTICAL logic during the transition. Mechanism A is now RETIRED
   * (OBJ-1, 2026-07-22), so this has a SINGLE caller: the bucketed refreshAndRank. Until this batch, only the Central-Clock per-signal mechanism
   * re-read market state; the bucketed service replayed the frozen queue-time snapshot AND
   * never wrote the freshness fields back (self-perpetuating — pre-audit §2). Behaviour for
   * the per-signal caller is unchanged by construction (same code, same order); the bucketed
   * caller becomes honest.
   *
   * Kyle's ratified refresh contract (2026-07-19): "represent the signal AS IT CURRENTLY IS,
   * as accurately as possible, so the SQE can make the best possible accept/reject decision."
   *
   * Score-timing invariant PRESERVED (Langston P19-B7.2b Step-4 gate): geometry inputs are
   * captured first, `refreshedFinalScore` is computed next, and ONLY THEN is decideMakerTaker
   * run. The ORDERING still holds and is still the gate.
   * ⚠️ CORRECTED (#555 follow-up, 2026-07-22): the old trailing clause here read "so
   * `signalStrength` consumes the DECAYED score, never the stale stored one." That is NO
   * LONGER TRUE and was misrouting the dependency graph — `decideMakerTaker` below takes
   * `signalStrength: scoring_base.flat_pwin_base` (a CONFIG base rate, ~:956), not the
   * decayed score. It was true pre-B8.5a, which de-tinted the ranker onto measured per-class
   * flat pWin base rates. Ordering text kept because it is still correct; the false
   * consumption claim removed. Verified at origin before editing, not assumed.
   */
  private async acquireRefreshedInputs(
    signal: RtbSignal,
    normalizedSymbol: string,
    metadata: Record<string, any>,
    confidence: number,
    hybridScore: number,
    regimeWeight: number,
  ): Promise<{
    currentVol: number;
    currentSpread: number;
    netExpectedEdge: any;
    geometryRefreshed: boolean;
    decayPenalty: number;
    refreshedFinalScore: number;
    refreshedMT: { chosenMode: 'taker' | 'maker'; chosenNetEV: number; takerNetEV: number; makerNetEVAdjusted: number; entryFeeRate: number; entryFillPolicy: FillPolicy } | null;
    policyRejection: { policy: FillPolicy; reason: string } | null;
    /**
     * `null` = NOT COMPUTED (a gate input was unavailable) — #546. Callers MUST reject the
     * signal rather than score it; never coerce this to a number. Distinct from every
     * computed value, because the formula clamps at 0.1 and cannot otherwise yield 0.
     */
    refreshedRegimeWeight: number | null;
  }> {
    // Directive 11.3A: conditional geometry refresh (throttled on max-age / vol-shift /
    // spread-shift — an efficiency guard, not a staleness defect).
    const currentSpread = getCachedSpread(normalizedSymbol);

    // ══ B-REGIME-INPUTS-LIVE (2026-07-20) — THE REFRESH PATH READS THE MCE, NOT THE ORPHAN ══
    // ★ WHAT THIS FIXES, and the arithmetic that identified it: post-deploy 9ee4f1271 the live
    // logs showed regimeWeight 31× 0.6455 against only 6× varied. 0.6455 is EXACTLY
    // 0.5×0.70 + (1−0.015)×0.30 — i.e. trendStrength pinned at 0.5 AND volatility pinned at
    // 0.015. The 0.015 is `market-metrics.ts:33 return 0.015`, an orphaned cache whose only
    // writer has zero production callers. So the pinned rows were never the genesis path (it
    // was wired at signal-orchestrator.ts:628); they were THIS refresh path, on both inputs.
    //
    // ★ HOIST ORDERING (Langston ruling + NEW Claude's correction): read the MCE ONCE, HERE,
    // above the geometry throttle. A miss then propagates to refreshedRegimeWeight = null and
    // the callers reject BEFORE the throttle's degrade path can matter — so the fail-safe
    // below is only ever exercised for a single cold symbol while the pool is healthy, never
    // during an MCE outage.
    //
    // ★ PER-USE DISPOSITION (the fork Langston ruled): fail-loud is a property of GATE INPUTS,
    // not of every consumer. The GATE (regimeWeight) gets the live value or REJECTS. The
    // THROTTLE (shouldRecalculateGeometry, an efficiency guard) degrades FAIL-SAFE: with no
    // live volatility it uses the queued value so the shift-ratio stays finite and geometry
    // simply recomputes. Rejecting a signal because a performance heuristic lacked an input
    // would be the wrong disposition for that use.
    // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): the row's stamp only — never re-derived from the ticker.
    const _refreshClass = asValidAssetClass(signal.assetClass);
    // ══ B-REGIME-REFRESH-PIPE (2026-07-21) — COMPUTE fresh, don't read a cold cache ══
    // `readRegimeInputs` (the cache-router) misses 54/55 here: queued pairs are excluded from
    // the FX5 survivor set (market-scanner.ts:773), so the MCE's survivor-populated cache is
    // cold for them. `computeRefreshRegimeInputs` fetches fresh 60m bars + carries the queue-time
    // DBS + computes vol/adx via the MCE's PURE `computeRegimeInputsOnly` (zero side-effects).
    // Async — hence this method is now async. Fail-loud preserved: a miss → inputs:null → reject.
    const _dbsAtQueue = signal.dbsScoreAtQueue != null ? Number(signal.dbsScoreAtQueue) : undefined;
    const _regime = _refreshClass !== null
      ? await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _dbsAtQueue)
      : { inputs: null, miss: 'mce_context_absent' as const };
    if (!_regime.inputs && _refreshClass !== null) {
      recordRegimeInputsMiss(normalizedSymbol, _refreshClass, _regime.miss!);
    }
    // Throttle-only volatility — NEVER fed to the gate. See the per-use note above.
    // ★ FAIL-SAFE MEANS "RECOMPUTE ANYWAY", NOT "DECIDE ON A GUESS" (NEW Claude's catch,
    // 2026-07-20). The first cut of this line fell back to a queued value and, failing that,
    // a literal 0.3 — and that number was REACHABLE AND DECIDING: it flowed straight into
    // `shouldRecalculateGeometry`'s shift ratio, so a fabricated volatility silently decided
    // whether geometry refreshed. That is not what Langston ruled. His ruling was that the
    // throttle DEGRADES SAFE — i.e. does the expensive, correct thing — while only the GATE
    // refuses. Deciding a throttle on an invented number is a third disposition neither of us
    // sanctioned, and it re-imports the substitute-a-plausible-value habit into a second place.
    // ⇒ No live volatility → FORCE the recompute. The stand-in below is retained only so the
    //   shift arithmetic stays finite; it can no longer decide the branch.
    const _liveVol = _regime.inputs?.volatility ?? null;
    const _forceGeometry = _liveVol === null;
    const currentVol = _liveVol ?? (typeof metadata.volatility === 'number' ? metadata.volatility : 0.3);
    let netExpectedEdge = metadata.netExpectedEdge;
    let geometryRefreshed = false;
    let refreshedMT: { chosenMode: 'taker' | 'maker'; chosenNetEV: number; takerNetEV: number; makerNetEVAdjusted: number; entryFeeRate: number; entryFillPolicy: FillPolicy } | null = null;
    let policyRejection: { policy: FillPolicy; reason: string } | null = null;
    let _mtInputs:
      | { geomClass: AssetClass; costMetrics: ReturnType<typeof getCachedCostMetrics>; entryPrice: number; stopPrice: number; targetPrice: number }
      | null = null;

    // `_forceGeometry ||` FIRST and deliberately: with no live volatility the throttle has no
    // honest basis to say "skip", so it does the expensive-but-correct thing instead of
    // deciding on a stand-in. Short-circuit order matters — it makes the stand-in incapable
    // of influencing the branch even though it is still passed for the shift arithmetic.
    if (_forceGeometry || shouldRecalculateGeometry(signal, currentVol, currentSpread)) {
      const geomClass = asValidAssetClass(signal.assetClass); // B-SYMBOL-CLASS-IDENTITY: stamp only
      const entryPrice = parseFloat(signal.entryPrice?.toString() || '0');
      const stopPrice = parseFloat(signal.stopPrice?.toString() || '0');
      const targetPrice = parseFloat(signal.targetPrice?.toString() || '0');

      if (geomClass !== null && entryPrice > 0 && stopPrice > 0 && targetPrice > 0) {
        const costMetrics = getCachedCostMetrics(normalizedSymbol, geomClass);
        // Row `8c` P4 (S4): the refresh REPEATS the birth stamp, it never authors one — a sided triple keeps sided costs.
        const geometry = computeNetGeometry(entryPrice, stopPrice, targetPrice, costMetrics, levelGeometryOf(signal.metadata));
        netExpectedEdge = geometry.netExpectedEdge;
        geometryRefreshed = true;
        console.log(`[11.3A][GEOMETRY_REFRESH] ${normalizedSymbol}: netEdge=${(netExpectedEdge * 100).toFixed(3)}%`);
        _mtInputs = { geomClass, costMetrics, entryPrice, stopPrice, targetPrice };
      } else if (geomClass === null) {
        console.warn(`[11.3A][GEOMETRY_SKIP][STAMP_MISSING] ${normalizedSymbol} — skipping geometry refresh (no valid asset-class stamp; not re-derived from the ticker)`);
      }
    }

    // Directive 11.0E: decay + FinalScore recompute (the gate is retired — #525 — but the
    // decayed score is still recorded/telemetry-relevant).
    // ⚠️ CORRECTED (#555 follow-up, 2026-07-22): this previously read "…is still the ranker's
    // basis and decideMakerTaker's signalStrength vintage." BOTH halves are now false and
    // together they described a dependency graph that no longer exists: the live default
    // ranker is `r_multiple` (computeRankKey → signalRMultiple), which does not read
    // finalScore; and decideMakerTaker's `signalStrength` takes the `flat_pwin_base` CONFIG
    // value (~:956). This matters because it is exactly why the #555 hybridScore removal is
    // safe — nothing behavioural consumes this score anymore.
    const decayPenalty = calculateDecayPenalty(signal.queuedAt, normalizedSymbol);
    const W = SCORE_WEIGHTS.FINAL_SCORE;
    const refreshedFinalScore = Math.max(0, Math.min(1,
      (hybridScore ?? 0) * W.HYBRID +
      (confidence ?? 0) * W.CONFIDENCE +
      (regimeWeight ?? 0) * W.REGIME -
      (decayPenalty ?? 0) * W.DECAY
    ));

    // P19-B7.2b (OBJ-E): re-run the maker/taker best-of-both decision on CURRENT market data.
    // chosen_net_ev drives BOTH the B7.1 ranker (queue order) AND the [11.8B] open-gate.
    if (_mtInputs) {
      try {
        const { geomClass, costMetrics, entryPrice, stopPrice, targetPrice } = _mtInputs;
        const _mtFr = getFrictionForAssetClass(geomClass);
        const _mtGK = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' };
        const _mtGeom = levelGeometryOf(signal.metadata);
        const _mtMaker = makerEntryOf(signal.metadata);
        if (_mtGeom === 'sided' && _mtMaker === null) throw new Error('row 8c: sided triple without a recorded maker entry');
        const _mt = decideMakerTaker({
          entryPrice, stopPrice, targetPrice,
          // B-PRICE-SIDE-BY-JOB: declared EXPLICITLY rather than defaulted. The RTB refresh
          // re-decides on the geometry the signal already carries; it does not construct levels,
          // so it inherits whatever the birth lane used — a REPEATER of the birth stamp, not an
          // author of it. Row `8c` (S4): read through the one reader; a sided triple's maker arm
          // rests at the bid recorded at the build (a sided flag without it throws → the catch below
          // keeps the gen-time snapshot, never a guessed maker entry).
          levelGeometry: _mtGeom,
          entryPriceMaker: _mtGeom === 'sided' ? _mtMaker as number : entryPrice,
          costs: costMetrics,
          feeRateMaker: _mtFr.feeRateMaker,
          feeRateTaker: _mtFr.feeRateTaker,
          DI: signal.diAtQueue != null ? Number(signal.diAtQueue) : undefined,
          sourcePool: (signal as any).sourcePool ?? (signal.metadata as any)?.sourcePool,
          dbsScore: signal.dbsScoreAtQueue != null ? Number(signal.dbsScoreAtQueue) : undefined,
          minPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_floor',     _mtGK),
          maxPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_ceiling',   _mtGK),
          diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', _mtGK),
          signalStrength: getCachedNumberRequired('scoring_base', 'flat_pwin_base',
            { exchange: '*', assetClass: geomClass, strategy: '*', regime: '*' }),
          urgencyClass: entryUrgencyClassForFamily(STRATEGY_FAMILY_MAP[normalizeStrategy(signal.strategy)]),
          haircut: resolveMakerTakerHaircut(geomClass),
        });
        const _policy = resolveFillPolicy(geomClass, 'entry');
        const _effective = applyMakerTakerFillPolicy(_mt, _policy, 0);
        if (_effective.admitted) {
          refreshedMT = {
            chosenMode: _effective.chosenMode,
            chosenNetEV: _effective.chosenNetEV,
            takerNetEV: _mt.takerNetEV,
            makerNetEVAdjusted: _mt.makerNetEVAdjusted,
            entryFeeRate: _effective.chosenMode === 'maker' ? _mtFr.feeRateMaker : _mtFr.feeRateTaker,
            entryFillPolicy: _policy,
          };
          console.log(`[P19-B7.2b][RTB_REFRESH][MAKER_TAKER] ${normalizedSymbol}: re-decided ${_effective.chosenMode} policy=${_policy} (chosen netEV=${_effective.chosenNetEV.toFixed(6)}, taker=${_mt.takerNetEV.toFixed(6)}) on current data + decayed score`);
        } else {
          policyRejection = { policy: _policy, reason: _effective.reason };
        }
      } catch (mtErr) {
        console.warn(`[P19-B7.2b][RTB_REFRESH][MAKER_TAKER] ${normalizedSymbol}: decision re-run failed (keeping gen-time snapshot):`, mtErr instanceof Error ? mtErr.message : mtErr);
      }
    }

    // ── B-RTB-REFRESH-CONSOLIDATE OBJ-2 (2026-07-19): recompute regimeWeight on the LIVE
    // volatility this pass just read, instead of replaying the queue-time value.
    //
    // ⚠️ THIS IS NOT A REPAIR OF regimeWeight, and must never be billed as one.
    // calculateRegimeWeight = (trendScore × 0.70) + ((1 − normalizedVolatility) × 0.30), and
    // `trendStrength` is HARDCODED 0.5 at generation with no honest source anywhere in the repo
    // (own named item). So ~70% of this number remains fabricated; only the 0.30 volatility
    // term becomes honest here. What it genuinely fixes: the RegimeWeight gate BLOCKS, and it
    // was evaluating a queue-time volatility — so a signal whose market turned volatile after
    // queueing kept its calm-market weight. Now the volatility third tracks reality.
    // ADMISSION-AFFECTING: a volatility spike now lowers regimeWeight and can evict, which is
    // the correct direction and the reason this belongs in the refresh at all.
    // ★ BOTH INPUTS NOW LIVE FROM THE MCE (B-REGIME-INPUTS-LIVE). Previously this read
    // `trendStrength: metadata.trendStrength ?? 0.5` (fabricated — the comment admitted it)
    // and a `currentVol` that resolved to the hardcoded 0.015 orphan, which is precisely the
    // pair that produced the pinned 0.6455 on every refreshed signal.
    // ⚠️ Deliberately NOT `currentVol` — that variable is the THROTTLE's fail-safe value and
    // may be a queued fallback. The gate must never score on it; on a miss `_regime.inputs`
    // is null, calculateRegimeWeight returns {ok:false}, and the caller rejects.
    const _rwResult = calculateRegimeWeight({
      trendStrength: _regime.inputs?.trendStrength,
      volatility: _regime.inputs?.volatility,
    });
    // #546: absence survives as null rather than becoming a number here. Callers of
    // acquireRefreshedInputs must reject on null — see the field's doc on the return type.
    const refreshedRegimeWeight = _rwResult.ok ? _rwResult.value : null;

    return { currentVol, currentSpread, netExpectedEdge, geometryRefreshed, decayPenalty, refreshedFinalScore, refreshedMT, policyRejection, refreshedRegimeWeight };
  }

  /**
   * Directive 11.0E: Refresh and dynamically re-rank RTB signals using FinalScore
   * 
   * Per-signal rolling TTL refresh (30s per signal):
   * 1. Check individual signal expiry based on its own TTL
   * 2. Calculate decayPenalty based on signal age (fresher signals rank higher)
   * 3. Recalculate FinalScore with decay applied
   * 4. Re-validate signals through SQE (FinalScore/RegimeWeight only)
   * 5. Immediate deletion on SQE failure
   * 6. Update status to 'reconfirmed' on successful refresh with FinalScore-native metrics
   * 7. Broadcast rtb:updated to clients for UI refresh
   * 
   * @param mode - Trading mode ('paper' or 'live')
   * @param bucketSignalKeys - Optional set of signal keys (mode:symbol:strategy) to filter
   *                           If provided, only processes signals matching these keys
   */
  async refreshAndRank(mode: TradingMode, bucketSignalKeys?: Set<string>, asks?: Map<string, RetirementAsk>): Promise<void> {
    const startTime = Date.now();
    
    // A3.R9.0: Set refresh incomplete flag for TCL sync barrier
    this.setRefreshComplete(mode, false);
    
    try {
      let signals = await this.getQueuedSignals(mode);
      
      // R3: Filter to bucket-specific signals if keys provided
      if (bucketSignalKeys && bucketSignalKeys.size > 0) {
        const originalCount = signals.length;
        signals = signals.filter(s => {
          const signalKey = `${mode}:${s.symbol}:${s.strategy}`;
          return bucketSignalKeys.has(signalKey);
        });
        console.log(`[A4.R10R-3.R3][RTBRefresh][BUCKET_FILTER] mode=${mode} total=${originalCount} bucketFiltered=${signals.length}`);
      }
      
      if (signals.length === 0) {
        console.log(`[A3.R9.2][RTB_REFRESH] mode=${mode} no signals to refresh`);
        this.setRefreshComplete(mode, true);
        return;
      }

      // Directive 8.8.4-A3.R8.5: Deduplicate during refresh
      // Track seen symbol+strategy pairs to prevent duplicates in the pool
      const deduplicatedSignals: typeof signals = [];
      let duplicateCount = 0;

      // #1136 Langston gate B point 8: the survivor of a (symbol, strategy) pair is chosen by its promotion budget, not by
      // arrival order — otherwise the dedup can delete the PARKED copy and the twin restarts at attempts=0, unparked (the
      // hole C-4 closed at the upsert, one path over). The order and the tie rule live in `rtb-dedup-survivor.ts` (pure,
      // fenced). A held row is NEVER deleted, whether or not it survives.
      const _dedupNowMs = Date.now();
      const survivorByPair = chooseSurvivors(
        signals,
        // Directive A3.R9.0.C: Normalize symbol via Kraken Resolver for consistent comparisons
        (s) => `${normalizePairKey(s.symbol)}:${s.strategy}`,
        (s) => ({
          held: this.claimedRows.has(s.id),
          parked: (s.promotionParkedUntil ? new Date(s.promotionParkedUntil).getTime() : 0) > _dedupNowMs
            || this._memoryParked(s.id, _dedupNowMs),
          promotionAttempts: s.promotionAttempts ?? 0,
        }),
      );

      for (const signal of signals) {
        const pairKey = `${normalizePairKey(signal.symbol)}:${signal.strategy}`;
        if (survivorByPair.get(pairKey) === signal) {
          deduplicatedSignals.push(signal);
          continue;
        }
        // B-RTB-PROMOTION-RETRY-STORM P1: a row held by an in-flight promotion is never deleted under it.
        if (this.claimedRows.has(signal.id)) continue;
        // Latch BEFORE the awaited delete so a promotion arriving during the await sees 'refreshing' and defers,
        // instead of claiming a row this delete is about to remove.
        const _dupState = this.getSignalRefreshState(mode, signal.signalId);
        _dupState.isRefreshing = true;
        let removed = 0;
        try {
          // A3.R9.0: Delete older duplicates immediately (not just mark expired). Only the incarnation read here.
          removed = await storage.deleteRtbSignals({ mode, id: signal.id, queuedAt: new Date(signal.queuedAt) });
        } finally {
          // Pre-existing shape, newly reachable now the delete is incarnation-scoped (Langston gate B, left as is on his
          // ruling): on a zero-row delete this also drops the refresh state of a row that is still there (re-issued). The
          // next getSignalRefreshState recreates it at its defaults, so that row loses its breach and shadow memory once.
          this._dropState(mode, signal.signalId);
        }
        if (removed === 0) {
          // The incarnation read here was re-issued or removed between the read and the delete: nothing was deleted, so
          // nothing is counted, recorded or logged as removed (Langston gate B fold 1).
          console.log(`[A3.R9.2][RTB_DEDUP] duplicate ${pairKey} id=${signal.id} NOT deleted: 0 rows — that incarnation was already re-issued or removed`);
          continue;
        }
        duplicateCount++;
        performanceMonitor.recordQueueRemove(1);
        console.log(`[A3.R9.2][RTB_DEDUP] Deleted duplicate ${pairKey} id=${signal.id}`);
      }
      
      if (duplicateCount > 0) {
        console.log(`[A3.R9.2][RTB_DEDUP] mode=${mode} deleted=${duplicateCount} duplicates, remaining=${deduplicatedSignals.length}`);
      }

      // Directive 8.8.4-A4.R10R-3.T3/T4/T5: Concurrent processing with batched DB writes and adaptive pool
      const now = new Date();
      const statusUpdatedAt = now.toISOString();
      
      // T5: Use broadcast-synced pool size (falls back to getAdaptivePoolSize if not yet received)
      const POOL_SIZE = currentPoolSize > 0 ? currentPoolSize : getAdaptivePoolSize();
      console.log(`[8.8.4-A4.R10R-3.T5][RTBRefresh][POOL_USE] poolSize=${POOL_SIZE} signals=${deduplicatedSignals.length}`);
      const cycleStart = performance.now();
      
      // Collect batch operations for efficient DB writes
      const bulkUpdates: Array<{ id: string; queuedAt: Date; updates: Partial<RtbSignal> }> = [];
      const bulkDeletes: string[] = [];
      let reconfirmedCount = 0;
      let expiredCount = 0;
      // B-RTB-REFRESH-LIVE-PRICE (row 59e): this pass's price outcomes, per class (`<class>:<action>[:<reason>]`).
      const _priceTally = new Map<string, number>();
      
      // Process signals in concurrent chunks
      const chunks = chunkArray(deduplicatedSignals, POOL_SIZE);
      
      for (const group of chunks) {
        await Promise.all(
          group.map(async (signal) => {
            // OBJ-4: hoisted ABOVE the try so the catch can attribute the droppedError exit with
            // the SAME class that gated the refreshedAttempted increment. Assigned inside once
            // the class resolves; undefined here means the row never entered the denominator,
            // so an error before that point correctly records nothing.
            let _fCls: FunnelAssetClass | undefined;
            // ★ B-RTB-REFRESH-CONSOLIDATE OBJ-1 FOLLOW-UP (#532, 2026-07-22 — Langston-ruled
            // RESTORE, bucket (1) real defect). The per-signal `isRefreshing` latch is the
            // documented replacement for the GLOBAL refresh barrier that R9.3-D removed
            // (see the SignalRefreshState field comment: "Flag to prevent TCL promoting during
            // refresh" / "replaces global isRefreshing"). Its ONLY writer lived in the retired
            // per-signal mechanism, so after that retirement NOTHING set it: `isSignalRefreshing`
            // returned false unconditionally and the promotion filter at getRankedSignals
            // (`!this.isSignalRefreshing(...)`) passed EVERYTHING — a filter presenting as a
            // guard while guarding nothing, with no barrier behind it.
            // ⚠️ Mechanism B NEVER set this latch even while both mechanisms ran, so this is not
            // merely a restore — it is the FIRST time the surviving refresh honours it. That was
            // the unfinished half of the R9.3-A migration, not a deliberate omission.
            // GATE PROVEN BEFORE WIRING (Langston's condition — partial coverage here would
            // recreate the same bug flipped): `refreshAndRank` is the ONLY path that REFRESHES a
            // signal — sole caller of `acquireRefreshedInputs` and sole writer of
            // `lastRefreshedAt`/the refreshed fields. No other path writes a queued row's fields at all: the last
            // other writer (`removeSignalBySymbol`, a `status:'promoted'` EXIT write that could never match) and
            // `storage.updateRtbSignal` itself were deleted by B-RTB-QUEUED-STATUS-SWEEP (row 59g, rule 18).
            // B-RTB-PROMOTION-RETRY-STORM P1: a row held by an in-flight promotion is left alone this pass — no price
            // write, no retirement, no latch. Checked synchronously before the latch, so claim and latch never overlap.
            if (this.claimedRows.has(signal.id)) return;
            const _refreshState = this.getSignalRefreshState(mode, signal.signalId);
            _refreshState.isRefreshing = true;
            // B-RTB-REFRESH-INCARNATION (#1275, P4 / A-5): a re-issue between passes keeps this entry (same signalId) but
            // carries new levels. Reset the breach so an xStock is retired only on two consecutive refusals of ONE set of
            // levels, as the rule states; keep rrFloor and the shadow sampler (C-1). Synchronous, before the price check.
            const _rowQueuedAtMs = new Date(signal.queuedAt).getTime();
            if (_refreshState.queuedAtMs !== null && _refreshState.queuedAtMs !== _rowQueuedAtMs) {
              if (_refreshState.priceBreach !== null) {
                console.log(`[B-RTB-REFRESH-INCARNATION][BREACH_RESET] mode=${mode} ${signal.symbol}/${signal.strategy} row=${signal.id} queuedAt ${new Date(_refreshState.queuedAtMs).toISOString()}→${new Date(_rowQueuedAtMs).toISOString()} passes=${_refreshState.priceBreach.passes}`);
              }
              _refreshState.priceBreach = null;
            }
            _refreshState.queuedAtMs = _rowQueuedAtMs;
            try {
              // Directive 11.0E: Normalize symbol for consistent comparisons
              const normalizedSymbol = normalizePairKey(signal.symbol);
              
              // Directive 11.0E: Extract FinalScore-native metrics
              const metadata = signal.metadata as Record<string, any> || {};
              const confidence = parseFloat(signal.confidence || '0.5');
              const originalFinalScore = metadata.finalScore ?? parseFloat(signal.finalScore || '0.5');
              // ★ B-RANKING-COMPONENT-CAPTURE follow-up (#555, 2026-07-22): same removal as
              // the per-signal path above — this is the BATCH refresh's copy of the identical
              // substitution. Both had to go together; fixing one would have left the other
              // writing substituted-confidence into metadata on every batch cycle.
              // ⚠️ Same caveat as the per-signal site: `refreshedFinalScore` DOES drop by
              // confidence × W.HYBRID here too. It is safe because the finalScore gate is
              // retired and neither the live `r_multiple` ranker nor decideMakerTaker reads
              // it — NOT because the math is equivalent. See the full note at the per-signal
              // site; my original "equivalent via calculateFinalScore" claim was false (that
              // function is not on this path).
              const hybridScore = metadata.hybridScore;
              const regimeWeight = metadata.regimeWeight ?? 0.5;
              
              const queuedAt = signal.queuedAt;
              const oldStatus = signal.status || 'active';
              
              // ★ B-RTB-REFRESH-CONSOLIDATE (OBJ-1/OBJ-2, 2026-07-19) — THE TRANSPLANT.
              // This mechanism previously replayed the FROZEN queue-time snapshot: stored
              // volatility, stored chosen_net_ev, no geometry re-read, no maker/taker
              // re-decide — and wrote none of those fields back, so the staleness was
              // self-perpetuating. It now runs the SAME acquisition the per-signal
              // mechanism runs, so the SQE is handed CURRENT market state.
              // Per Kyle's refresh contract: represent the signal as it currently is.
              const _acq = await this.acquireRefreshedInputs(
                signal, normalizedSymbol, metadata, confidence, hybridScore, regimeWeight,
              );
              const decayPenalty = _acq.decayPenalty;
              const refreshedFinalScore = _acq.refreshedFinalScore;
              const refreshedRegimeWeight = _acq.refreshedRegimeWeight;

              if (_acq.policyRejection) {
                console.log(`[B-CLASS-LEG-FILL-MODE][RTB_POLICY_REJECT] ${normalizedSymbol}/${signal.strategy}: policy=${_acq.policyRejection.policy} reason=${_acq.policyRejection.reason}`);
                this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', `fill_policy_${_acq.policyRejection.reason}`);
                bulkDeletes.push(signal.id);
                expiredCount++;
                return;
              }

              // ── #546 / OBJ-3 — the regimeWeight-absent guard. (OBJ-1 2026-07-22: this used to
              // read "parity with the single-refresh guard above"; that guard was Mechanism A's
              // and is now DELETED, so this is THE guard, not a mirror of one.) ──
              // Same trap, same disposition. `?? undefined` would NOT mean "absent" to the
              // SQE; it means RECOMPUTE from `trendStrength ?? 0.5` / `volatility ?? 0.3`,
              // re-pinning the gate at the constant this batch removes.
              // NOTE the deliberate asymmetry with the `sqeAssetClass === null` branch just
              // below: that one pushes to `bulkDeletes` because an unresolvable asset class
              // is permanent upstream breakage. A missing market context is transient, so
              // this returns WITHOUT deleting — the signal stays queued and is re-evaluated
              // once the MCE repopulates. Divergence between the two refresh mechanisms here
              // is exactly what B-RTB-REFRESH-CONSOLIDATE exists to prevent, so this guard
              // must stay identical in disposition to the single-refresh one.
              if (refreshedRegimeWeight === null) {
                console.warn(
                  `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol}: regimeWeight ` +
                  `unavailable (no live market context) — refresh FAILED, signal left queued ` +
                  `for retry. Not scored on a substituted constant, and NOT deleted.`,
                );
                return;
              }

              // Phase 14: SQE revalidation — pass pre-computed FinalScore/RegimeWeight (no backfill)
              // P19-B4a (C4): assetClass REQUIRED on SQEInput, taken from the row's stamp
              // (rtb_signals.asset_class, stamped at queue-write). B-SYMBOL-CLASS-IDENTITY
              // (row 19, #1024): the symbol fallback is gone. No stamp → drop from the queue
              // (mirrors the SQE-fail bulkDelete below) rather than THROW and reject the chunk.
              const sqeAssetClass = asValidAssetClass(signal.assetClass);
              if (sqeAssetClass === null) {
                // B-RTB-REFRESH-CONSOLIDATE OBJ-3/OBJ-4: this is NOT routine attrition. A queued
                // row was STAMPED with its asset class at write, so an unresolvable class here
                // means something upstream is broken. Counted (was one of the six silent deletes)
                // and logged at ERROR grade so it cannot vanish quietly.
                // NOT tallied into a per-class bucket: this branch is DEFINED by the asset class
                // being unresolvable, so keying a per-class counter off that same field is dead
                // code by construction (Langston Step-4 ①). It also returns BEFORE
                // refreshedAttempted increments, so it never enters the pass denominator.
                // The honest instrument here is the alarm, not a tally.
                console.error(`[11.0E][SQE_SKIP][DATA_INTEGRITY][STAMP_MISSING] ${normalizedSymbol} — dropping from queue (no valid asset-class stamp on a row stamped at write = upstream breakage)`);
                bulkDeletes.push(signal.id);
                expiredCount++;
                return;
              }

              // P19-B8.4b: active-path funnel — this signal is about to be re-SQE'd on the refresh path.
              // Narrow to the funnel grid + count the refresh attempt (per-signal; cyclesRun ticks per bucket
              // in rtb-refresh-service). Increments are single-threaded-atomic under the Promise.all chunk.
              _fCls = (sqeAssetClass === 'crypto_spot' || sqeAssetClass === 'xstock_spot') ? sqeAssetClass : undefined;
              if (_fCls) recordActiveRtbRefresh(mode, _fCls, { refreshedAttempted: 1 });

              // ⭐ B-RTB-REFRESH-LIVE-PRICE (sprint row 59e, `#1168`; Kyle's directive 3): the queued signal against the LIVE ASK.
              // The ask was read by the caller through the exit's own contract, dispatched on the row's persisted class
              // (`server/services/rtb-retirement-ask.ts`); an absent or refused ask is NO decision on price. A signal whose ask
              // is at or through its own stop or target is RETIRED — crypto on the first pass, xStock on the second consecutive
              // (`rtb-price-retirement.ts`) — through the refresh's own delete path, counted and archived. This is queue
              // hygiene; the open still refuses a bad fill on its own (row 59 increment 1).
              let _rpx: RepriceAtAsk | null = null; // B-ENTRY-GATE (#1224) P6 — set inside the price block below
              let _rpPriced: SQEInput['priced']; // B-ENTRY-GATE (#1224) P2 — the same ask, handed to the SQE's EntryWindow
              // B-DISPLAY-TRIGGER-PRICE (row 3c) P7: the instant that ask is aged from — the read instant minus its age — and
              // the clock that age is on ('venue' or 'receipt', carried from the source, Langston F-2). Set beside `_rpPriced`
              // from the same usable ask and from nothing else (`now` is the pass clock, later than the read).
              let _rpObserved: { atMs: number; clock: 'venue' | 'receipt' } | null = null;
              {
                const _rpAsk: RetirementAsk = asks?.get(`${mode}:${signal.symbol}:${signal.strategy}`) ?? { ok: false, reason: 'ask_not_supplied' };
                const _rpStop = parseFloat(String(signal.stopPrice));
                const _rpTarget = signal.targetPrice != null ? parseFloat(String(signal.targetPrice)) : null;
                // The ROW's persisted class (Langston Step-4 record 1): `sqeAssetClass` may be symbol-resolved, and the pass-count
                // policy must never dispatch on a symbol. The NOT NULL check makes the two equal today; this keeps it so.
                const _rpClass = asValidAssetClass(signal.assetClass);
                const _rp = decideRetirement({ assetClass: _rpClass, ask: _rpAsk, stopPrice: _rpStop, targetPrice: _rpTarget, prior: _refreshState.priceBreach });
                _refreshState.priceBreach = _rp.nextBreach;
                this._tallyPriceOutcome(_priceTally, sqeAssetClass, _rp.decision);
                if (_rp.decision.action === 'retire') {
                  const _askQ = _rpAsk as Extract<RetirementAsk, { ok: true }>;
                  console.log(`[B-RTB-REFRESH-LIVE-PRICE][RETIRE] ${normalizedSymbol}/${signal.strategy} class=${sqeAssetClass} reason=${_rp.decision.reason} ask=${_askQ.ask} bid=${_askQ.bid} askAgeMs=${_askQ.ageMs} basis=${_askQ.basis} entry=${signal.entryPrice} stop=${_rpStop} target=${_rpTarget ?? 'none'} passes=${_rp.decision.passes} queuedAt=${signal.queuedAt ? new Date(signal.queuedAt).toISOString() : 'unknown'}`);
                  this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', `price_${_rp.decision.reason}`);
                  this._archiveRtbPrice(mode, signal, sqeAssetClass, 'rtb_price', {
                    gate: 'rtb_price', accepted: false, reason: _rp.decision.reason, passes: _rp.decision.passes,
                    ask: _askQ.ask, bid: _askQ.bid, askAgeMs: _askQ.ageMs, basis: _askQ.basis,
                    entryPrice: Number(signal.entryPrice), stopPrice: _rpStop, targetPrice: _rpTarget,
                    queuedAt: signal.queuedAt ? new Date(signal.queuedAt).toISOString() : null,
                  });
                  bulkDeletes.push(signal.id);
                  expiredCount++;
                  if (_fCls) recordActiveRtbRefresh(mode, _fCls, { rejectedInRefresh: 1 });
                  return;
                }
                // B-ENTRY-GATE increment E (P1/P2): the shadow MEASURES at any read ask and records the decision's reason; every
                // consumer below that ACTS reads only the ask the decision ruled usable (`usableAsk`), never `_rpAsk.ok`.
                if (_rpAsk.ok) this._maybeArchivePriceShadow(mode, signal, sqeAssetClass, _rpAsk, _rpStop, _rpTarget, _refreshState, _rp.decision);
                const _rpUse = usableAsk(_rpAsk, _rp.decision);
                _rpPriced = _rpUse ? { ok: true, price: _rpUse.ask, ageMs: _rpUse.ageMs, source: _rpUse.basis } : { ok: false, reason: unusableReason(_rpAsk, _rp.decision) };
                _rpObserved = _rpUse ? { atMs: _rpUse.readAtMs - _rpUse.ageMs, clock: _rpUse.clock } : null;
                this._tallyPricedHour(sqeAssetClass, normalizedSymbol, _rpUse !== null); // P7: the per-symbol record the xStock seed is read from

                // ⭐ B-ENTRY-GATE (#1224) increment B, P6 (pre-audit A-4): RE-PRICE THE PLAN AT THE LIVE ASK, every priced pass.
                // Net EV, the maker/taker choice and the worse-side window are asked AT TODAY'S PRICE, as the open will ask them;
                // the plan's prices never move. The result REPLACES the throttled plan-price re-decide for the SQE's sign check
                // and the stored snapshot, so a plan whose economics turned negative since it was queued is evicted here
                // (the refresh's own DELETE; the exploration stamp's NetEV reprieve still applies) instead of reaching the open.
                // No ask ⇒ no decision on price (the plan-price path stands, exactly as before), and never a retirement.
                // A missing setting is LOUD and also no decision — it never invents a value.
                if (_rpUse) {
                  try {
                    const _rpxInputs = resolveFillEconInputs(signal as any, sqeAssetClass);
                    // Row `8c` (S4): a sided triple's maker arm rests at the bid recorded at the build; a sided stamp without it
                    // throws → REPRICE_UNRESOLVED below (no decision on price), never a guessed maker entry.
                    const _rpxMaker = makerEntryOf(signal.metadata);
                    if (_rpxInputs.levelGeometry === 'sided' && _rpxMaker === null) throw new Error('row 8c: sided triple without a recorded maker entry');
                    _rpx = repriceAtAsk({
                      inputs: _rpxInputs,
                      planEntry: Number(signal.entryPrice),
                      planEntryMaker: _rpxInputs.levelGeometry === 'sided' ? _rpxMaker as number : Number(signal.entryPrice),
                      ask: _rpUse.ask,
                      worseSideFrac: getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac',
                        { exchange: '*', assetClass: sqeAssetClass, strategy: '*', regime: '*' }),
                      policy: resolveFillPolicy(sqeAssetClass, 'entry'),
                    });
                    // Logged only when it changes something (a refusal, or a different arm than stored) — one line per queued
                    // row per pass would be the same flood P9 just stopped in the refresh trace.
                    if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REPRICE:${mode}] ${normalizedSymbol}/${signal.strategy} class=${sqeAssetClass} ask=${_rpUse.ask} entry=${signal.entryPrice} ` +
                      `policy=${_rpx.policy} admitted=${_rpx.admitted} mode=${_rpx.chosenMode ?? 'none'} chosenNetEV=${_rpx.chosenNetEV} takerAtAsk=${_rpx.takerNetEvAtAsk} ` +
                      `maker=${_rpx.makerNetEVAdjusted} windowRefused=${_rpx.windowRefused} askAgeMs=${_rpUse.ageMs} basis=${_rpUse.basis}${_rpx.reason ? ` reason=${_rpx.reason}` : ''}`); // P10: the age + source judged
                  } catch (rpxErr) {
                    console.error(`[B-ENTRY-GATE][P6][REPRICE_UNRESOLVED:${mode}] ${normalizedSymbol}/${signal.strategy} class=${sqeAssetClass}: ` +
                      `${rpxErr instanceof Error ? rpxErr.message : String(rpxErr)} — no decision on price this pass`);
                  }
                }
              }

              const sqeInput: SQEInput = {
                signalId: signal.signalId,
                symbol: normalizedSymbol,
                strategy: signal.strategy,
                mode,
                assetClass: sqeAssetClass,
                confidence: confidence,
                finalScore: refreshedFinalScore,
                // OBJ-2: recomputed on live volatility (NOT a repair — ~70% is still the
                // hardcoded trendStrength term; see acquireRefreshedInputs).
                // Use the NARROWED local, not `_acq.…` — the null guard above narrows the
                // local binding, and reading the property again re-widens it to
                // `number | null`, defeating the guard. Same value, but the type system can
                // only prove it via the local.
                regimeWeight: refreshedRegimeWeight,
                trendStrength: metadata.trendStrength ?? 0.5,
                // OBJ-2: LIVE volatility from the shared acquisition (was `metadata ?? 0.3`).
                volatility: _acq.currentVol,
                // P19-B8.5b (OBJ-4, #498): frozen at-queue sourcePool — batch-refresh parity with
                // the single-refresh feed above (same row-read, same honest-absent semantics;
                // regimeStability deliberately NOT fed — see the single-refresh comment).
                sourcePool: (signal as any).sourcePool ?? (signal.metadata as any)?.sourcePool,
                // P19-B8.5a (OBJ-3): the batch-refresh SQE input — in 2026-07 the third of three SQE input
                // sites (P19_B8_5a_PRE_AUDIT.md:56); B-RTB-REFRESH-CONSOLIDATE later merged the two refresh
                // paths, so there are two today (signal-orchestrator.ts + this one). No re-decide runs on this path, so feed
                // the stored row snapshot; absent → fail-open (Langston-ratified).
                // ★ OBJ-2 HIGHEST-PRIORITY REWIRE: NetEV is the BINDING admission gate (#501 fee
                // wall). This path replayed the queue-time snapshot, so a signal whose net
                // expectancy had gone NEGATIVE since queueing was reconfirmed on the old
                // number. Now prefers THIS tick's re-decide, exactly as the per-signal path does.
                // B-ENTRY-GATE (#1224) P6: the at-ask re-price decides when there was a price; otherwise as before.
                chosenNetEv: _rpx ? _rpx.chosenNetEV : (_acq.refreshedMT?.chosenNetEV
                  ?? ((signal as any).chosenNetEv != null ? Number((signal as any).chosenNetEv) : undefined)),
                chosenEntryMode: (_rpx ? (_rpx.chosenMode ?? undefined) : (_acq.refreshedMT?.chosenMode
                  ?? ((signal as any).chosenEntryMode as 'maker' | 'taker' | undefined))) ?? undefined,
                // B-ENTRY-GATE (#1224) P2: the plan under its own names (never entryPrice/targetPrice — r11) and the ask.
                planEntry: Number(signal.entryPrice),
                planStop: parseFloat(String(signal.stopPrice)),
                planTarget: signal.targetPrice != null ? parseFloat(String(signal.targetPrice)) : null,
                priced: _rpPriced,
              };
              
              // P19-B8.5 OBJ-6: same shadow treatment as the single-refresh site above (#514).
              const sqeResult = await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, phase: 'refresh' }); // B-ENTRY-GATE P2
              // P19-B8.4b: SQE-during-refresh tally (phase='refresh') — per-gate breakdown + pass/fail
              // denominator, kept as TWO labelled numbers vs SQE-at-generation, never summed (MUST-4).
              if (_fCls) recordActiveSqeEvaluation(mode, _fCls, sqeResult.passed, sqeResult.failures, 'refresh');

              // P19-B8.5 exploration lane: honor the gen-time stamp on a NetEV-only
              // refresh failure (mirror of the single-refresh site above — the lane
              // admission was decided once at generation; any OTHER failure still deletes).
              const _exploStampedB = ((signal.metadata as any)?.admissionBasis === 'exploration');
              if (!sqeResult.passed && _exploStampedB && sqeResult.failures.length === 1 && sqeResult.failures[0].startsWith('NetEV ')) {
                console.log(`[P19-B8.5][EXPLORATION_REFRESH_PASS] ${normalizedSymbol}: NetEV-only batch-refresh failure on an exploration-stamped signal — stamp honored, signal retained`);
              } else if (!sqeResult.passed) {
                console.log(`[11.0E][SQE_REVALIDATION_FAIL] symbol=${normalizedSymbol} reason=${sqeResult.reason}`);
                this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'SQE_failure');
                // B-NETEV-REFUSAL-INSTRUMENT site B1 (row 152, P-2): the RTB revalidation refusal now writes
                // one archive row keyed by the queued signal's signalId (the R-4 join key), carrying the
                // decision fields of the row-125 contract and the calibration epoch, and is COUNTED in the
                // capture ledger. Called directly (not via _archiveRtbPrice, which is async and uncounted).
                // The net-EV values are the ones THIS pass judged on: the at-ask re-price when one ran,
                // else this tick's re-decide, else the stored snapshot - the same precedence sqeInput used.
                // This row is the durable record of a B1 refusal: the text file logs/diagnostics/sqe_rejections.log
                // was removed under ruling R-2 (P-3) once the archive carried every field it held and the
                // archive's lifecycle lane was proven (DELETED_COMPONENTS_LOG, 2026-12-06).
                captureArchivedRefusal({
                  site: 'B1',
                  signalId: signal.signalId,
                  mode: tradingModeToRunMode(mode),
                  symbol: normalizedSymbol,
                  exchange: 'kraken',
                  assetClass: sqeAssetClass,
                  source: 'rtb-refresh',
                  strategy: signal.strategy,
                  rejectStage: 'rtb_revalidate',
                  finalScore: refreshedFinalScore,
                  netEv: sqeInput.chosenNetEv ?? null,
                  netEvTaker: _rpx ? _rpx.takerNetEvAtAsk : (_acq.refreshedMT?.takerNetEV ?? null),
                  netEvMaker: _rpx ? _rpx.makerNetEVAdjusted : (_acq.refreshedMT?.makerNetEVAdjusted ?? null),
                  fillPolicy: _rpx ? _rpx.policy : (_acq.refreshedMT?.entryFillPolicy ?? null),
                  reason: sqeResult.reason || 'unknown',
                  sourcePool: (signal as any).sourcePool ?? (signal.metadata as any)?.sourcePool ?? null,
                  admissionBasis: (signal.metadata as any)?.admissionBasis ?? null,
                  gateDetail: {
                    gate: 'rtb_revalidate', accepted: false, path: 'rtb-refresh',
                    rtbQueueId: signal.id,
                    failures: sqeResult.failures,
                    repriceRan: _rpx != null,
                    entryPrice: signal.entryPrice ?? null,
                    stopPrice: signal.stopPrice ?? null,
                    targetPrice: signal.targetPrice ?? null,
                  },
                });
                bulkDeletes.push(signal.id);
                expiredCount++;
                // P19-B8.4b: failed re-SQE → dropped from the queue during refresh.
                if (_fCls) recordActiveRtbRefresh(mode, _fCls, { rejectedInRefresh: 1 });
                return;
              }
              
              // Directive 11.0E: Queue update with FinalScore-native metrics
              bulkUpdates.push({
                id: signal.id,
                // B-RTB-REFRESH-INCARNATION (#1275, P1): the incarnation this pass read; the write matches it or nothing.
                queuedAt: new Date(signal.queuedAt),
                updates: {
                  status: 'reconfirmed',
                  confidence: confidence.toString(),
                  // B-ENTRY-GATE (#1224) P7: the priced-pass record — the refresh is its ONLY writer (the upsert never sets it).
                  // B-DISPLAY-TRIGGER-PRICE (row 3c) P7: the ask, its instant and its clock ride the PRICED arm only, so an
                  // unpriced pass never writes over them; `passes > 0` already says the stored ask is not from this pass.
                  // The arm is chosen by `_rpPriced?.ok` ALONE (Langston F-1): `last_priced_at` is read by promotion, so a
                  // display-side gap must never send a priced pass down the unpriced arm. The three display columns are
                  // nested on `_rpObserved` — all three set, or all three NULL: a gap fails the cell CLOSED to 'not yet priced'
                  // (a kept older ask would render as current, since this pass resets the counter — Langston Step-4 r2).
                  ...(_rpPriced?.ok
                    ? { lastPricedAt: now, consecutiveUnpricedPasses: 0,
                        ...(_rpObserved !== null
                          ? { lastPricedAsk: _rpPriced.price.toString(), lastPricedAskObservedAt: new Date(_rpObserved.atMs), lastPricedAskClock: _rpObserved.clock }
                          : { lastPricedAsk: null, lastPricedAskObservedAt: null, lastPricedAskClock: null }) }
                    : { consecutiveUnpricedPasses: (Number((signal as any).consecutiveUnpricedPasses) || 0) + 1 }),
                  // ★ B-RETIRED-SCORE-REMOVAL (#558, A1): finalScore column write REMOVED (column
                  // is now nullable; dropped in Phase B). `refreshedFinalScore` still flows to the
                  // SQE input + logs — that consumer is the deferred SQE-contract slice.
                  lastRefreshedAt: now,
                  // ★ OBJ-2: write the re-decided maker/taker snapshot back, mirroring the
                  // per-signal path — chosen_net_ev is read by BOTH the B7.1 ranker (queue
                  // order) and the [11.8B] open-gate, so a stale stored value mis-ranks and
                  // mis-gates. Atomic with the metadata write below (no half-updated row).
                  // B-ENTRY-GATE (#1224) P6: an admitted at-ask re-price is the snapshot of record (a refused one never
                  // reaches here — the SQE deleted it). Else the plan-price re-decide, as before.
                  ...(_rpx?.admitted ? {
                    chosenEntryMode: _rpx.chosenMode!,
                    entryFillPolicy: _rpx.policy,
                    chosenNetEv: _rpx.chosenNetEV.toString(),
                    takerNetEv: _rpx.takerNetEvAtAsk.toString(),
                    makerNetEvAdjusted: _rpx.makerNetEVAdjusted.toString(),
                  } : _acq.refreshedMT ? {
                    chosenEntryMode: _acq.refreshedMT.chosenMode,
                    entryFillPolicy: _acq.refreshedMT.entryFillPolicy,
                    chosenNetEv: _acq.refreshedMT.chosenNetEV.toString(),
                    takerNetEv: _acq.refreshedMT.takerNetEV.toString(),
                    makerNetEvAdjusted: _acq.refreshedMT.makerNetEVAdjusted.toString(),
                  } : {}),
                  metadata: {
                    ...metadata,
                    lastReconfirmedAt: statusUpdatedAt,
                    statusUpdatedAt,
                    originalFinalScore: originalFinalScore.toString(),
                    hybridScore: hybridScore,
                    // OBJ-2: persist the RECOMPUTED weight — writing the stale one back would
                    // re-freeze the value the next pass reads (the self-perpetuating pattern).
                    regimeWeight: refreshedRegimeWeight,
                    decayPenalty: decayPenalty,
                    // ★ OBJ-2: the freshness fields this path NEVER wrote — the reason the
                    // frozen snapshot was self-perpetuating. `lastCostRefresh` also re-arms
                    // shouldRecalculateGeometry's age throttle correctly.
                    netExpectedEdge: _acq.netExpectedEdge,
                    volatility: _acq.currentVol,
                    spread: _acq.currentSpread,
                    lastCostRefresh: _acq.geometryRefreshed ? Date.now() : (metadata.lastCostRefresh ?? 0),
                  }
                }
              });
              
              this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'reconfirmed', 'refresh');
              console.log(`[11.0E][RECONFIRM_COMPLETE] pair=${normalizedSymbol} ${oldStatus}→reconfirmed FinalScore=${refreshedFinalScore.toFixed(4)} decayPenalty=${decayPenalty.toFixed(4)}`);
              reconfirmedCount++;
              // P19-B8.4b: survived re-SQE → stayed queued (reconfirmed) on the refresh path.
              if (_fCls) recordActiveRtbRefresh(mode, _fCls, { reconfirmed: 1 });
            } catch (err) {
              // OBJ-4 / #419: this catch bulk-deleted the row while ticking NEITHER outcome, so
              // under errors refreshedAttempted > reconfirmed + rejectedInRefresh and the refresh
              // sub-stage never balanced. Now counted as its own honest exit.
              console.error(`[T3][SIGNAL_PROCESS_ERROR] signal=${signal.id}:`, err);
              // Attribute via the SAME variable that gated the refreshedAttempted increment
              // (_fCls), NOT a fresh asValidAssetClass call — Langston Step-4 ③: re-deriving
              // would silently drop any errored row lacking a valid stamp, leaving an exit that
              // escapes every counter. Reusing _fCls makes entry and exit symmetric BY
              // CONSTRUCTION: whatever counted into the denominator can always count out of it.
              if (_fCls) recordActiveRtbRefresh(mode, _fCls, { droppedError: 1 });
              bulkDeletes.push(signal.id);
              expiredCount++;
            } finally {
              // Cleared in `finally`, exactly as the retired mechanism did: a throw between the
              // set and the clear would strand the latch TRUE and make the signal permanently
              // invisible to promotion — a silent, self-inflicted queue leak. The error path
              // above deletes the row anyway, but the latch must not depend on that.
              // ⛔ B-RTB-REFRESH-LIVE-PRICE ([C1](a), `#1189`): EXCEPT for a signal this pass is DELETING. Its delete runs only
              // after EVERY chunk (below), and clearing its latch here made it selectable by promotion in that gap — a signal
              // the refresh had just rejected could be opened. Its latch is released by the delete itself (the map entry goes).
              if (!bulkDeletes.includes(signal.id)) _refreshState.isRefreshing = false;
            }
          })
        );
      }
      
      // T3: Batch database operations
      // B-RTB-REFRESH-INCARNATION (#1275): the pass's own read of each row, by id — the incarnation both writes match.
      const _passRead = new Map(deduplicatedSignals.map((sig) => [sig.id, sig] as const));
      if (bulkDeletes.length > 0) {
        const _deleting = new Set(bulkDeletes);
        // P3 / Langston Step-2 C-2: ids the re-read PROVED re-issued. Filled only on the success path, so a delete that
        // throws leaves it empty and the `finally` removes every attempted entry, exactly as before — no attempted id can
        // stay latched.
        const _keep = new Set<string>();
        try {
          // P2: one incarnation-scoped statement; the ids it actually removed, so a partial delete reports as partial.
          const _pairs = [..._deleting].map((id) => ({ id, queuedAt: new Date(_passRead.get(id)!.queuedAt) }));
          const deletedIds = await storage.deleteRtbSignalsByIncarnation(mode, _pairs);
          performanceMonitor.recordQueueRemove(deletedIds.length);
          const _deleted = new Set(deletedIds);
          const _notDeleted = [..._deleting].filter((id) => !_deleted.has(id));
          const _cls = await this._classifyUnmatched(mode, 'delete', _notDeleted.map((id) => _passRead.get(id)!));
          for (const id of _cls.reissued) _keep.add(id);
          console.log(`[T3][BATCH_DELETE] deleted=${deletedIds.length} of ${_deleting.size} reissued=${_cls.reissued.length} removedElsewhere=${_cls.removed.length} reReadFailed=${_cls.readFailed.length}`);
        } finally {
          // B-RTB-REFRESH-LIVE-PRICE ([C1](a) + the map cleanup): a deleted signal's refresh state goes WITH it — releasing
          // the latch held above and ending the map's growth (entries for deleted signals were never removed). On a failed
          // delete the rows remain, now unlatched, and the next pass sees them again.
          // B-RTB-REFRESH-INCARNATION (#1275, P3): EXCEPT an id proven re-issued — its new copy is still queued and shares
          // this entry (same signalId). Keep the entry, release the latch, reset the breach (new levels), keep rrFloor and
          // the shadow sampler (C-1). Never create an entry here.
          for (const sig of deduplicatedSignals) {
            if (!_deleting.has(sig.id)) continue;
            const key = this._refreshKey(mode, sig.signalId);
            if (_keep.has(sig.id)) {
              const st = this.signalRefreshStates.get(key);
              if (st) { st.isRefreshing = false; st.priceBreach = null; st.queuedAtMs = null; }
            } else {
              this.signalRefreshStates.delete(key);
            }
          }
        }
      }
      if (_priceTally.size > 0) {
        console.log(`[B-RTB-REFRESH-LIVE-PRICE][PASS] mode=${mode} ${[..._priceTally.entries()].map(([k, v]) => `${k}=${v}`).join(' ')}`);
      }
      
      if (bulkUpdates.length > 0) {
        // P1: each row matches the incarnation the pass read, or nothing; an unmatched row is re-read to say why.
        const _upd = await storage.updateRtbSignalsBatch(mode, bulkUpdates);
        const _cls = await this._classifyUnmatched(mode, 'update', _upd.unmatched.map((id) => _passRead.get(id)!));
        console.log(`[T3][BATCH_UPDATE] updated=${_upd.updated} of ${bulkUpdates.length} failed=${_upd.failed} reissued=${_cls.reissued.length} removedElsewhere=${_cls.removed.length} reReadFailed=${_cls.readFailed.length}`);
      }
      
      // T3 Metrics: End timing
      const duration = performance.now() - cycleStart;
      console.log(`[8.8.4-A4.R10R-3.T3][RTBRefresh][METRICS] duration=${duration.toFixed(2)}ms`)

      // A3.R8.5 FIX: Use deduplicatedSignals count, not original signals count
      await contextBridge.broadcast({
        type: 'rtb:updated',
        payload: {
          mode,
          timestamp: now.toISOString(),
          signalCount: deduplicatedSignals.length,
          reconfirmedCount,
          expiredCount,
          duplicatesRemoved: duplicateCount
        },
        mode
      });

      const elapsedMs = Date.now() - startTime;
      
      // A3.R9.2: Report remaining from deduplicated set minus expired
      console.log(`[A3.R9.2][RTB_REFRESH] mode=${mode} reconfirmed=${reconfirmedCount} expired=${expiredCount} duplicates=${duplicateCount} remaining=${deduplicatedSignals.length - expiredCount} elapsed=${elapsedMs}ms`);
      
      // A3.R9.2: Record metrics for performance monitoring
      performanceMonitor.recordRTBRefresh(elapsedMs, reconfirmedCount, expiredCount);
      
      // A3.R9.2: Set refresh complete flag to release TCL barrier
      this.setRefreshComplete(mode, true);
      
      // A3.R9.2: Check TCL threshold now that refresh is complete (barrier released)
      await tclWatchdog.checkSignalThresholdLive(mode, this.isRefreshComplete(mode));
      
    } catch (error) {
      console.error(`[A3.R9.2][RTB_REFRESH][ERROR] mode=${mode}:`, error);
      // A3.R9.2: On error, keep barrier closed - TCL should NOT proceed during failed refresh
      // The next refresh cycle will retry and properly complete
      // This prevents TCL from activating on potentially corrupt/incomplete state
      console.log(`[A3.R9.2][TCL_SYNC] Refresh failed for ${mode}, barrier remains CLOSED until next cycle`);
    }
  }

  /**
   * Directive A3.R9.3-D: Legacy barrier methods - kept for backwards compatibility
   * R9.3-D removes the global barrier concept. These methods now always return true.
   * Per-signal refresh tracking is handled via signalRefreshStates.
   */
  private refreshComplete: Map<TradingMode, boolean> = new Map();
  
  isRefreshComplete(_mode: TradingMode): boolean {
    // R9.3-D: Global barrier removed - always return true
    // Per-signal refresh state is tracked via isSignalRefreshing()
    return true;
  }
  
  setRefreshComplete(_mode: TradingMode, _complete: boolean): void {
    // R9.3-D: No-op - global barrier removed
    // Per-signal refresh state is tracked via signalRefreshStates
  }

  // ── B-RTB-REFRESH-LIVE-PRICE (sprint row 59e) — the price check's counters and durable rows ─────────────────────────────
  /**
   * This pass's price outcomes, `<class>:<action>[:<reason>]` → count — emitted as the `[B-RTB-REFRESH-LIVE-PRICE][PASS]` line,
   * which IS the instrument. (A cumulative since-boot counter and its accessor stood here with no reader while the accessor's
   * comment called it the Step-7 read; removed after Langston's Step-11 finding, 2026-10-12.)
   */
  /**
   * B-ENTRY-GATE (#1224) P7 — priced vs unpriced refresh passes per (class, symbol), emitted ONCE per UTC hour as one line
   * per class (`[B-ENTRY-GATE][P7][PRICED_SHARE_HOUR]`), then reset. This is the object the xStock promotion-age seed is
   * read from (`Langston Design Asks/B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md`): the row columns hold only the latest state,
   * not a share. One line per class per hour, so it cannot become a flood.
   */
  private _pricedHour: { hourKey: string; counts: Map<string, { priced: number; unpriced: number }> } = { hourKey: '', counts: new Map() };
  private _tallyPricedHour(cls: string, symbol: string, priced: boolean): void {
    const hourKey = new Date().toISOString().slice(0, 13);
    if (this._pricedHour.hourKey !== hourKey) {
      if (this._pricedHour.hourKey) {
        const byClass = new Map<string, string[]>();
        for (const [k, v] of this._pricedHour.counts) {
          const [c, sym] = k.split('|');
          if (!byClass.has(c)) byClass.set(c, []);
          byClass.get(c)!.push(`${sym}=${v.priced}/${v.unpriced}`);
        }
        for (const [c, parts] of byClass) console.log(`[B-ENTRY-GATE][P7][PRICED_SHARE_HOUR] hour=${this._pricedHour.hourKey}Z class=${c} priced/unpriced ${parts.join(' ')}`);
      }
      this._pricedHour = { hourKey, counts: new Map() };
    }
    const k = `${cls}|${symbol}`;
    const v = this._pricedHour.counts.get(k) ?? { priced: 0, unpriced: 0 };
    if (priced) v.priced++; else v.unpriced++;
    this._pricedHour.counts.set(k, v);
  }

  private _tallyPriceOutcome(pass: Map<string, number>, cls: string, d: RetirementDecision): void {
    const key = d.action === 'inside' ? `${cls}:inside` : `${cls}:${d.action}:${d.reason}`;
    pass.set(key, (pass.get(key) ?? 0) + 1);
  }
  /** Fire-and-forget, never throws into the refresh (the archiver's own convention). */
  private _archiveRtbPrice(mode: TradingMode, signal: RtbSignal, cls: string, stage: 'rtb_price' | 'rtb_price_shadow', gateDecision: Record<string, unknown>): void {
    void (async () => {
      try {
        const { archiveSignalEval } = await import('../../services/data-archive/signal-eval-archiver.js');
        archiveSignalEval({
          mode: tradingModeToRunMode(mode),
          symbol: signal.symbol,
          exchange: 'kraken',
          assetClass: cls,
          source: 'rtb-refresh',
          strategy: signal.strategy,
          rejectStage: stage,
          gateDecision: { ...gateDecision, rtbQueueId: signal.id, signalId: signal.signalId },
        });
      } catch (archErr) {
        console.warn(`[B-RTB-REFRESH-LIVE-PRICE][ARCHIVE_FAILED] ${signal.symbol}/${signal.strategy} stage=${stage}:`, archErr instanceof Error ? archErr.message : archErr);
      }
    })();
  }
  /**
   * SHADOW — measures, never acts (scope OBJ-3): reward-to-risk at the live ask against the strategy's live `min_rr`, the adverse
   * move from the planned entry in R, and the stop room beside the spread (the plan's "minimum stop distance vs the live spread",
   * measured before any number is chosen). SAMPLED (the pre-registered volume rule: 2,907 refreshes an hour > 2,000): one durable
   * row per signal per hour, and on any change of the would-refuse verdict.
   */
  private _maybeArchivePriceShadow(
    mode: TradingMode, signal: RtbSignal, cls: string, ask: Extract<RetirementAsk, { ok: true }>,
    stop: number, target: number | null, st: SignalRefreshState, decision: RetirementDecision,
  ): void {
    if (st.rrFloor === null) {
      try {
        st.rrFloor = { value: getPerClassTargetGate(cls as AssetClass, signal.strategy).minRR, unresolved: false };
      } catch {
        st.rrFloor = { value: null, unresolved: true };
      }
    }
    const entry = Number(signal.entryPrice);
    const sh = entryFillShadow({ fill: ask.ask, intended: entry, stop, target: target ?? Number.NaN, floor: st.rrFloor.value });
    const nowMs = Date.now();
    // ⛔ Langston Step-4 CONDITION 3: a verdict change has its OWN rate limit. `rrFill` is continuous in the ask and 70 of 101
    // live rows sat within 0.05 R of their floor, so an unlimited "on change" escape wrote a row nearly every pass — the
    // unsampled rate the sampling exists to avoid, into the largest table. Flips between rows are COUNTED and carried instead.
    const flipped = st.lastShadowWouldRefuse !== null && st.lastShadowWouldRefuse !== sh.wouldRefuse;
    if (flipped) st.shadowFlipsSinceRow++;
    st.lastShadowWouldRefuse = sh.wouldRefuse;
    const sinceRow = st.lastShadowAtMs === null ? Number.POSITIVE_INFINITY : nowMs - st.lastShadowAtMs;
    const due = sinceRow >= RTB_PRICE_SHADOW_SAMPLE_MS;
    const changed = flipped && sinceRow >= RTB_PRICE_SHADOW_CHANGE_MIN_MS;
    if (!due && !changed) return;
    const flips = st.shadowFlipsSinceRow;
    st.lastShadowAtMs = nowMs;
    st.shadowFlipsSinceRow = 0;
    this._archiveRtbPrice(mode, signal, cls, 'rtb_price_shadow', {
      gate: 'rtb_price_shadow', accepted: true, sample: due ? 'hourly' : 'verdict_change', flipsSinceLastRow: flips, decision: decision.action,
      // B-ENTRY-GATE increment E (Δ7): WHY the decision ruled as it did, so an `unpriced` row (e.g. `ask_expired`) can be told
      // from a usable one. `accepted: true` stays: the shadow takes no action, it records the R a taker would have seen.
      reason: decision.action === 'inside' ? null : decision.reason,
      ask: ask.ask, bid: ask.bid, askAgeMs: ask.ageMs, basis: ask.basis,
      entryPrice: entry, stopPrice: stop, targetPrice: target,
      rrAsk: sh.rrFill, adverseR: sh.adverseR, rrFloor: st.rrFloor.value, rrWouldRefuse: sh.wouldRefuse, rrFloorUnresolved: st.rrFloor.unresolved,
      stopRoom: ask.ask - stop, spread: ask.ask - ask.bid,
      queuedAt: signal.queuedAt ? new Date(signal.queuedAt).toISOString() : null,
    });
  }

  /**
   * Directive 8.8.4-A3.R8: Log RTB trace event to persistent file
   * Tracks all status transitions for observability
   */
  private logRtbTrace(mode: TradingMode, symbol: string, strategy: string, oldStatus: string, newStatus: string, trigger: string): void {
    // B-ENTRY-GATE (#1224) P9 (disposition 3, reconnect). This wrote NOTHING since the ESM build: `require` threw inside an
    // empty catch (staging held no rtb_refresh_trace_*.log, 2026-11-05). Directive 8.8.4-A3.R8's intent is STATUS
    // TRANSITIONS, so an unchanged status (reconfirmed → reconfirmed, every 120 s per row) is not written — that would be
    // ~14 MB a day of non-events. A failed write is logged once per process, never thrown into the refresh cycle.
    if (oldStatus === newStatus) return;
    try {
      const logDir = joinPath(process.cwd(), 'logs');
      if (!existsSync(logDir)) mkdirSync(logDir, { recursive: true });
      const timestamp = new Date().toISOString();
      const dateStr = timestamp.split('T')[0].replace(/-/g, '');
      appendFileSync(joinPath(logDir, `rtb_refresh_trace_${dateStr}.log`),
        JSON.stringify({ timestamp, mode, symbol, strategy, oldStatus, newStatus, trigger }) + '\n');
    } catch (err) {
      this.warnDiagnosticWriteFailedOnce('rtb_refresh_trace', err);
    }
  }

  private _diagnosticWriteWarned = new Set<string>();
  /** A diagnostic file write must never break the refresh, and must never fail SILENTLY either: warn once per file. */
  private warnDiagnosticWriteFailedOnce(file: string, err: unknown): void {
    if (this._diagnosticWriteWarned.has(file)) return;
    this._diagnosticWriteWarned.add(file);
    console.warn(`[B-ENTRY-GATE][DIAG_WRITE_FAILED] ${file}: ${err instanceof Error ? err.message : String(err)} — further failures for this file are not logged`);
  }

  // ★ B-RTB-REFRESH-CONSOLIDATE OBJ-1 (#532, 2026-07-22): `isRefreshCycleRunning(mode)` DELETED
  // (rule 18 — removed, not stubbed; see DELETED_COMPONENTS_LOG).
  // It returned `this.refreshIntervals.has(mode)` on a map that was declared, read and deleted
  // from but **never once `.set`** anywhere in the file — so it answered `false` unconditionally,
  // for every mode, forever, while the refresh WAS running via the Central Clock. Its sole
  // consumer (`GET /api/diagnostics/rtb-queue/refresher-status`) reported "not running" on a
  // healthy system for as long as it has existed.
  // PROVENANCE (rule 24.a): LEGACY, not a fresh defect — the interval-timer model it queried was
  // superseded by the Central-Clock subscription at Phase 8.8.4-A3.R7 and this accessor was never
  // re-pointed. Rule-24 class (3): legacy that no longer fits intent.
  // NOT re-pointed here on purpose: `rtb-refresh-service.ts:22` statically imports THIS module,
  // so calling back into it would close an import cycle. The endpoint now asks the surviving
  // mechanism directly (`rtbRefreshService.isActive()`), which is the honest source.

  // P19-B6.5b (rule 18 / Langston Q4): `queueSignal` (capacity-block insertion variant) DELETED —
  // zero production + zero test callers. Live admission = queueSQESignal → upsertRtbSignal.
  // Archived: _archive/deleted-code/p19-b6-5b-rtb-deadcode.removed; logged: DELETED_COMPONENTS_LOG.md.

  // P19-B8.10 (OBJ-5c, rule 18): getTopSignal DELETED with checkForPromotion as a
  // unit — the dead legacy ranker pair (finalScore-fallback + FINAL_SCORE_GAP_OVERRIDE
  // ordering). Zero live callers: the engine promotes via getRankedSignals (B7.1
  // R-multiple). 2026-06-18 dead-ranker coupling RESOLVED: getRankedSignals won;
  // rankingScore-ordering never adopted; P25 verdict delete. Archived:
  // _archive/deleted-code/p19-b8-10-dead-ranker-pair.removed; DELETED_COMPONENTS_LOG.md.

  /**
   * Get all queued signals for a mode
   * Directive 8.8.4-A3.R8: the queue's two live statuses, 'active' (pending first refresh) and 'reconfirmed'. No writer
   * produces any other status on rtb_signals (row 59g; the legacy 'queued' leg read rows none had carried since 2025-12-18).
   */
  async getQueuedSignals(mode: TradingMode, assetClass?: AssetClass): Promise<RtbSignal[]> {
    // B79.0n.RTB (2026-05-27): optional assetClass filter for per-class
    // queue reads. Default-undefined preserves backwards-compat global-read.
    // Storage layer uses rtb_signals_mode_asset_class_status_idx for hot path.
    const baseFilter = assetClass ? { mode, assetClass } : { mode };

    // Get active signals (newly inserted, pending first refresh)
    const activeSignals = await storage.getRtbSignals({
      ...baseFilter,
      status: 'active',
      // #558 A1: was 'finalScore' (retired). This raw queue read now orders by recency; the
      // TRUE ranking is applied downstream in getRankedSignals via computeRankKey (r_multiple).
      orderBy: 'queuedAt',
      orderDir: 'desc',
    });

    // Get reconfirmed signals (passed at least one refresh)
    const reconfirmedSignals = await storage.getRtbSignals({
      ...baseFilter,
      status: 'reconfirmed',
      orderBy: 'queuedAt', // #558 A1: was 'finalScore' (retired) — true ranking is downstream
      orderDir: 'desc',
    });

    const allSignals = [...activeSignals, ...reconfirmedSignals];
    // #558 A1: was a finalScore sort (retired). Order this raw queue read newest-first;
    // the decision-grade ranking is applied in getRankedSignals via computeRankKey (r_multiple).
    allSignals.sort((a, b) => new Date(b.queuedAt).getTime() - new Date(a.queuedAt).getTime());

    return allSignals;
  }

  /**
   * B79.0n.RTB (2026-05-27): per-class × per-mode queue depth accessor.
   *
   * Returns `Record<AssetClass, Record<TradingMode, number>>` over all 4
   * active asset classes. Serves the 48h verify-gate signal: pre-WIRE-IN
   * #16, xstock queue depth must stay at 0 because xstock signals don't
   * currently reach RTB via the orchestrator path (M70 writer threading
   * deferred). Any non-zero xstock depth signals a routing leak.
   *
   * Used by:
   *   - /api/diagnostics/rtb-queue-depth (future OBSERVABILITY #18 endpoint)
   *   - +48h verify-gate alert probe per scope §6.4
   *   - Step 7 first-pass verification snapshot
   */
  async getQueueDepth(): Promise<Record<AssetClass, Record<TradingMode, number>>> {
    const activeClasses: AssetClass[] = ['crypto_spot', 'crypto_perp', 'xstock_spot', 'xstock_perp'];
    const modes: TradingMode[] = ['paper', 'live'];
    const out = {} as Record<AssetClass, Record<TradingMode, number>>;

    for (const cls of activeClasses) {
      out[cls] = {} as Record<TradingMode, number>;
      for (const mode of modes) {
        const signals = await this.getQueuedSignals(mode, cls);
        out[cls][mode] = signals.length;
      }
    }

    return out;
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(mode: TradingMode): Promise<RTBQueueStats> {
    const signals = await this.getQueuedSignals(mode);
    
    const byStrategy: Record<string, number> = {};
    const byBlockReason: Record<string, number> = {};
    let totalFinalScore = 0;
    let oldestAge = 0;
    const now = Date.now();

    for (const signal of signals) {
      const strategy = signal.strategy;
      byStrategy[strategy] = (byStrategy[strategy] || 0) + 1;

      const blockReason = signal.blockReason || 'UNKNOWN';
      byBlockReason[blockReason] = (byBlockReason[blockReason] || 0) + 1;

      totalFinalScore += parseFloat(signal.finalScore || '0');

      const age = (now - new Date(signal.queuedAt).getTime()) / 1000;
      if (age > oldestAge) {
        oldestAge = age;
      }
    }

    return {
      mode,
      totalQueued: signals.length,
      avgFinalScore: signals.length > 0 ? totalFinalScore / signals.length : 0,
      oldestSignalAge: Math.round(oldestAge),
      byStrategy,
      byBlockReason,
    };
  }

  /**
   * Directive 8.8.4-A3.R8.4.A: Immediately delete signal on expiry
   * Amendment: No longer marks as 'expired' - deletes immediately
   */
  async expireSignal(signalId: string, reason?: string): Promise<void> {
    // B-RTB-PROMOTION-RETRY-STORM (#1136) P1: a row held by a promotion is the promotion's to decide — never deleted from
    // under it. The same hold is taken here, before the first await, so a promotion cannot claim the row mid-delete.
    if (this.claimedRows.has(signalId)) {
      console.log(`[B-RTB-PROMOTION-RETRY-STORM][EXPIRE_SKIPPED_HELD] id=${signalId} — held by a promotion; not expired (${reason || 'expired'})`);
      return;
    }
    this.claimedRows.set(signalId, null);
    try {
      const signal = await storage.getRtbSignalById(signalId);

      if (!signal) {
        console.warn(`[RTB] Cannot expire - signal ${signalId} not found`);
        return;
      }

      // A3.R9.0.C: Normalize symbol for consistent logging
      const normalizedSymbol = normalizePairKey(signal.symbol);

      // A3.R9.0: Immediately delete instead of marking expired
      const removed = await storage.deleteRtbSignals({
        mode: signal.mode as 'live' | 'paper',
        id: signal.id,
        // Gate B-1(ii): incarnation-scoped — a re-issue that landed after the read above is a new plan, not this one.
        queuedAt: new Date(signal.queuedAt),
      });
      if (removed > 0) {
        this._dropState(signal.mode as TradingMode, signal.signalId);
        performanceMonitor.recordQueueRemove(removed);
      }

      console.log(`[A3.R9.2][RTB] Deleted signal ${normalizedSymbol}/${signal.strategy}: ${reason || 'expired'}`);
    } finally {
      this.claimedRows.delete(signalId);
    }
  }

  /**
   * Claim a queued signal for an open. B-RTB-PROMOTION-RETRY-STORM (#1136, row 9j) P1: the claim NO LONGER DELETES the row.
   *
   * PREVIOUSLY: the row was deleted here, before the open (Directive 8.8.4-A3.R1, to prevent a double activation), and a
   * FAILED open left the signal removed and never restored, so the refresh re-minted it from scratch on a later pass —
   * the retry storm (#1136). NOW: the row is HELD in memory (`claimedRows`) for the whole open, and finalizePromotion
   * decides its fate from the open's outcome: deleted on OPENED, charged and released or parked otherwise (pre-audit
   * §8.3/§8.6). The hold is what prevents the double activation: a held row is invisible to getRankedSignals and untouched
   * by every refresh write and delete.
   *
   * The hold is taken at ENTRY, before the first await, so a refresh pass that starts while the checks below read cannot
   * delete the row underneath them. A pass that latched BEFORE the hold has either finished its delete (the read returns
   * nothing => 'missing') or still holds its latch (=> 'refreshing'). Every refusal releases the hold here.
   *  - 'claimed'                      held for this promotion: open it, then call finalizePromotion(id, verdict).
   *  - 'claimed_elsewhere'            another in-flight promotion holds it: do not open.
   *  - 'missing'                      the row is gone: do not open.
   *  - 'parked'                       the row carries a live park (DB or in-memory), or a refused delete is owed: do not
   *                                   open (Langston gate B JC6 — the park is a property of the row, not of one caller).
   *  - 'opened_pending_delete'        a trade already OPENED from this incarnation; its delete is owed: never open again.
   *  - 'refreshing'                   a refresh pass is evaluating it right now: do not open; it stays queued.
   *  - 'stale_plan'                   over the P11 plan-age limit: DELETED here, never opened.
   *  - 'plan_age_unresolved'          a limit row is bad or unreadable: not opened, stays queued (every row of that class alike, not charged).
   *  - 'unpriced'                     no recent priced pass (P7): not opened, stays queued.
   *  - 'promotion_setting_unresolved' an rtb_promotion setting could not be read: not opened, stays queued (gate B-2(i)).
   */
  async promoteSignal(signalId: string, rankedQueuedAt: Date): Promise<PromoteOutcome> {
    // Gate B JC9: ONE identifier. getRtbSignalById keys on the row id, so the param, the row id and the hold key are one
    // value; every use below reads `rowId` so a later reader cannot pull them apart.
    const rowId = signalId;
    if (this.claimedRows.has(rowId)) {
      console.warn(`[B-RTB-PROMOTION-RETRY-STORM][CLAIMED_ELSEWHERE] id=${rowId} — another promotion holds this row; not opened`);
      return 'claimed_elsewhere';
    }
    if (this._memoryParked(rowId)) {
      console.warn(`[B-RTB-PROMOTION-RETRY-STORM][PROMOTION_PARKED] id=${rowId} source=memory — parked; not opened`);
      return 'parked';
    }
    this.claimedRows.set(rowId, null); // held, row not yet read: synchronous, before the first await
    let held = false;
    try {
      const signal = await storage.getRtbSignalById(rowId);
      if (!signal) {
        console.warn(`[A3.R9.2][RTB] Cannot promote - signal ${rowId} not found`);
        return 'missing';
      }
      const normalizedSymbol = normalizePairKey(signal.symbol);
      const oldStatus = signal.status || 'active';
      const mode = signal.mode as TradingMode;
      const queuedAt = new Date(signal.queuedAt);
      // B-RTB-REFRESH-INCARNATION (#1275, P6): open only the copy that was ranked. Ahead of the owed-delete and park checks,
      // which describe the row read here, not the one ranked. The hold is released by the `finally` below.
      if (queuedAt.getTime() !== rankedQueuedAt.getTime()) {
        console.warn(`[B-RTB-REFRESH-INCARNATION][REISSUED_AT_CLAIM] mode=${mode} class=${signal.assetClass} ${normalizedSymbol}/${signal.strategy} id=${rowId} rankedQueuedAt=${rankedQueuedAt.toISOString()} nowQueuedAt=${queuedAt.toISOString()} — re-issued after the rank; not opened, stays queued`);
        return 'reissued';
      }
      // Gate B-1: a delete this process owes on THIS incarnation — never open it (opened=true: a trade already exists).
      const owed = this.pendingDeletes.get(rowId);
      if (owed && owed.queuedAt.getTime() === queuedAt.getTime()) {
        console.warn(`[B-RTB-PROMOTION-RETRY-STORM][PROMOTION_REFUSED_DELETE_OWED] id=${rowId} opened=${owed.opened} why=${owed.why} — a delete is owed on this row; not opened`);
        return owed.opened ? 'opened_pending_delete' : 'parked';
      }
      // Gate B JC6: the DB park refuses here too, not only in the ranker's view.
      const parkedUntilMs = signal.promotionParkedUntil ? new Date(signal.promotionParkedUntil).getTime() : NaN;
      if (Number.isFinite(parkedUntilMs) && parkedUntilMs > Date.now()) {
        console.warn(`[B-RTB-PROMOTION-RETRY-STORM][PROMOTION_PARKED] id=${rowId} source=db until=${new Date(parkedUntilMs).toISOString()} — parked; not opened`);
        return 'parked';
      }
      if (this.isSignalRefreshing(mode, signal.signalId)) {
        console.warn(`[B-RTB-REFRESH-LIVE-PRICE][PROMOTION_DEFERRED] symbol=${normalizedSymbol} id=${rowId} — a refresh pass is evaluating it; left queued`);
        return 'refreshing';
      }
      const promotionStartMs = Date.now();
      // ⭐ B-ENTRY-GATE (#1224) P11: the stale-plan limit — shipped with NO seeded row, so it is OFF and logs that once per
      // class per process (`server/core/rtb/plan-age-limit.ts` holds the reason of record).
      const _p11Class = asValidAssetClass(signal.assetClass);
      {
        let _p11Limit: unknown;
        try {
          _p11Limit = getCachedConstant('entry_gate', 'rtb_plan_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '*', strategy: '*', regime: '*' });
        } catch (err) {
          console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId}: ${this._err(err)} — not opened, stays queued`);
          return 'plan_age_unresolved';
        }
        const _p11AgeMs = signal.queuedAt ? Date.now() - queuedAt.getTime() : Number.NaN;
        const _p11 = decidePlanAge({ ageMs: _p11AgeMs, limitMs: _p11Limit });
        if (_p11 === 'off') {
          const k = `${mode}:${_p11Class ?? 'unresolved'}`;
          if (!this._planAgeOffLogged.has(k)) {
            this._planAgeOffLogged.add(k);
            console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
          }
        } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
          console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
          return 'plan_age_unresolved';
        } else if (_p11 === 'stale') {
          // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
          const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
          if (removedStale > 0) {
            this._dropState(mode, signal.signalId);
            performanceMonitor.recordQueueRemove(removedStale);
          }
          this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
          console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
          return 'stale_plan';
        }
        // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
        // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
        // 2026-11-20-b-entry-gate-xstock-price-age.sql after its week read (r12 Q-4). A class with no row ⇒ OFF, logged once.
        let _p7Limit: unknown;
        try {
          _p7Limit = getCachedConstant('entry_gate', 'promotion_price_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '*', strategy: '*', regime: '*' });
        } catch (err) {
          console.error(`[B-ENTRY-GATE][P7][PRICE_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId}: ${this._err(err)} — not opened, stays queued`);
          return 'plan_age_unresolved';
        }
        if (_p7Limit === undefined) {
          const k = `p7:${mode}:${_p11Class ?? 'unresolved'}`;
          if (!this._planAgeOffLogged.has(k)) {
            this._planAgeOffLogged.add(k);
            console.log(`[B-ENTRY-GATE][P7][PRICE_AGE_GATE_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.promotion_price_max_age_ms row; promotion does not require a recent priced pass for this class. Logged once per class per process.`);
          }
        } else {
          const _p7Lim = Number(_p7Limit);
          if (!(Number.isFinite(_p7Lim) && _p7Lim > 0)) {
            console.error(`[B-ENTRY-GATE][P7][PRICE_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} limit=${String(_p7Limit)} — not a positive number; not opened, stays queued`);
            return 'plan_age_unresolved';
          }
          const _p7At = (signal as any).lastPricedAt ? new Date((signal as any).lastPricedAt).getTime() : Number.NaN;
          const _p7AgeMs = Date.now() - _p7At;
          if (!(Number.isFinite(_p7AgeMs) && _p7AgeMs <= _p7Lim)) {
            console.log(`[B-ENTRY-GATE][P7][UNPRICED] symbol=${normalizedSymbol} id=${rowId} class=${_p11Class} lastPricedAt=${String((signal as any).lastPricedAt ?? 'never')} ageMs=${Number.isFinite(_p7AgeMs) ? _p7AgeMs : 'never'} limitMs=${_p7Lim} unpricedPasses=${String((signal as any).consecutiveUnpricedPasses ?? 0)} — not opened, stays queued`);
            return 'unpriced';
          }
        }
      }
      // Gate B-2(i): the two rtb_promotion settings are read HERE, before the claim, with P11's posture — an unreadable
      // setting refuses the promotion (stays queued, class-wide, uncharged); it never silently disables the protection.
      const parkSetting = this._promotionSetting('park_ms', signal.assetClass ?? null);
      const capSetting = this._promotionSetting('max_promotion_attempts', signal.assetClass ?? null);
      for (const [name, s] of [['park_ms', parkSetting], ['max_promotion_attempts', capSetting]] as const) {
        if (s.kind === 'unreadable') {
          console.error(`[B-RTB-PROMOTION-RETRY-STORM][SETTING_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} rtb_promotion.${name} class=${_p11Class ?? 'unresolved'}: ${s.why} — not opened, stays queued`);
          return 'promotion_setting_unresolved';
        }
      }
      // THE CLAIM: fill the hold. Nothing is deleted; finalizePromotion owns the row from here.
      this.claimedRows.set(rowId, {
        mode,
        signalId: signal.signalId,
        assetClass: signal.assetClass ?? null,
        queuedAt,
        parkMs: parkSetting.kind === 'value' ? parkSetting.value : 0,
        cap: capSetting.kind === 'value' ? capSetting.value : 0,
      });
      held = true;
      console.log(`[B-RTB-PROMOTION-RETRY-STORM][PROMOTION_CLAIMED] symbol=${normalizedSymbol} id=${rowId} checks=${Date.now() - promotionStartMs}ms — held for the open`);
      return 'claimed';
    } finally {
      if (!held) this.claimedRows.delete(rowId);
    }
  }

  /**
   * B-RTB-PROMOTION-RETRY-STORM (#1136, row 9j) P2 — decide a claimed row's fate from its open's verdict, then release it.
   * Pre-audit §8.3 / §8.6 (authoritative over §0-§7), as amended by Langston's Step-4 gate B:
   *   OPENED          — delete THIS incarnation (`queuedAt`). A delete that THREW is owed: the row is parked in the DB
   *                     (persisted, re-issue-proof) where park_ms is set, held in `pendingDeletes` (refused by promoteSignal,
   *                     hidden from the ranker) and retried at the next finalize. 0 rows removed = the row is already gone.
   *   RESTORE_CHEAP   — charge 1 attempt; at the cap, dispose.
   *   RESTORE_COSTLY  — charge 4 attempts; at the cap, dispose.
   *   DISCARD / DISCARD_PARTIAL — dispose now: the refusal is a property of the row.
   *   RESTORE_GLOBAL  — no write: a class- or engine-wide refusal is not charged to this row (counted by the engine, §8.5).
   * DISPOSE = park for `park_ms` where it is set; with park_ms OFF (no row, or 0), DELETE the row — the pre-batch behaviour,
   * which bounded the retry at the orchestrator's re-issue instead of the pass cadence (gate B-2(ii)).
   * A throw from the charge or the park keeps the verdict as an in-memory park the ranker and promoteSignal read (B-2(iii)).
   * The cap and park length were read when the claim was taken (promoteSignal refuses an unreadable one).
   * The hold is ALWAYS released by the call that owns it; a call on a row this promotion does not own changes nothing.
   */
  async finalizePromotion(rowId: string, verdict: PromotionVerdict): Promise<FinalizeOutcome> {
    // Latent fix (gate B): an absent OR null entry is not this promotion's claim — return before the try, so the finally
    // can never release another operation's hold (expireSignal's, or a promoteSignal still reading).
    const claim = this.claimedRows.get(rowId);
    if (!claim) return 'released';
    try {
      await this._retryPendingDeletes();
      const { mode, signalId, queuedAt } = claim;
      if (verdict === 'OPENED') {
        let removed: number;
        try {
          removed = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
        } catch (err) {
          return await this._owedDelete(rowId, claim, true, `opened; delete threw: ${this._err(err)}`);
        }
        if (removed > 0) {
          this._dropState(mode, signalId);
          performanceMonitor.recordQueueRemove(removed);
          console.log(`[B-RTB-PROMOTION-RETRY-STORM][PROMOTED] id=${rowId} — opened; row deleted`);
          return 'deleted';
        }
        // 0 rows: the incarnation that opened is gone (a clear, an expiry) or was re-issued during the open — in which
        // case the 19F active-symbol guard hides the new plan while the position is open (pre-batch parity).
        console.warn(`[B-RTB-PROMOTION-RETRY-STORM][OPENED_ROW_ABSENT] id=${rowId} queuedAt=${queuedAt.toISOString()} — opened; no row of that incarnation left to delete`);
        return 'missing';
      }
      if (verdict === 'RESTORE_GLOBAL') {
        console.log(`[B-RTB-PROMOTION-RETRY-STORM][RESTORED_GLOBAL] id=${rowId} — class- or engine-wide refusal; released, not charged`);
        return 'released';
      }
      if (verdict === 'DISCARD' || verdict === 'DISCARD_PARTIAL') {
        return await this._disposeRow(rowId, claim, verdict);
      }
      // RESTORE_CHEAP / RESTORE_COSTLY
      const weight = PROMOTION_WEIGHT[verdict];
      let count: number | null;
      try {
        count = await storage.incrementPromotionAttempts(rowId, weight);
      } catch (err) {
        return await this._faultPark(rowId, claim, `${verdict}; charge threw: ${this._err(err)}`);
      }
      if (count === null) {
        console.log(`[B-RTB-PROMOTION-RETRY-STORM][RESTORE_MISSING] id=${rowId} verdict=${verdict} — the row is gone; nothing to charge`);
        return 'missing';
      }
      if (claim.cap > 0 && count >= claim.cap) {
        return await this._disposeRow(rowId, claim, `cap ${count}/${claim.cap}`);
      }
      console.log(`[B-RTB-PROMOTION-RETRY-STORM][RESTORED] id=${rowId} verdict=${verdict} weight=${weight} attempts=${count}/${claim.cap > 0 ? claim.cap : 'uncapped'} — released`);
      return 'charged';
    } finally {
      this.claimedRows.delete(rowId);
    }
  }

  /** Dispose of a refused row (gate B-2(ii)): park it where park_ms is set, otherwise DELETE this incarnation. */
  private async _disposeRow(rowId: string, claim: PromotionClaim, why: string): Promise<FinalizeOutcome> {
    if (claim.parkMs > 0) {
      try {
        return await this._park(rowId, claim.parkMs, why);
      } catch (err) {
        this._memoryPark(rowId, claim.mode, claim.parkMs, `${why}; park threw: ${this._err(err)}`);
        return 'parked_memory';
      }
    }
    let removed: number;
    try {
      removed = await storage.deleteRtbSignals({ mode: claim.mode, id: rowId, queuedAt: claim.queuedAt });
    } catch (err) {
      return await this._owedDelete(rowId, claim, false, `${why}; park_ms OFF; delete threw: ${this._err(err)}`);
    }
    if (removed > 0) {
      this._dropState(claim.mode, claim.signalId);
      performanceMonitor.recordQueueRemove(removed);
      console.log(`[B-RTB-PROMOTION-RETRY-STORM][DELETED_PARK_OFF] id=${rowId} reason=${why} — rtb_promotion.park_ms is OFF for this class; refused row deleted (pre-batch behaviour)`);
      return 'deleted_park_off';
    }
    console.log(`[B-RTB-PROMOTION-RETRY-STORM][DISPOSE_MISSING] id=${rowId} reason=${why} — the row of that incarnation is gone; nothing to delete`);
    return 'missing';
  }

  /** Gate B-2(iii): the charge threw, so the verdict is kept in memory where a park is configured, else disposed. */
  private async _faultPark(rowId: string, claim: PromotionClaim, why: string): Promise<FinalizeOutcome> {
    if (claim.parkMs > 0) {
      this._memoryPark(rowId, claim.mode, claim.parkMs, why);
      return 'parked_memory';
    }
    return this._disposeRow(rowId, claim, why);
  }

  /**
   * Gate B-1 / B-2(ii): a delete that THREW is owed. Recorded against this incarnation; for an OPENED row the row is also
   * parked in the DB where park_ms is set, so a restart (which drops this map) still cannot re-open it.
   */
  private async _owedDelete(rowId: string, claim: PromotionClaim, opened: boolean, why: string): Promise<FinalizeOutcome> {
    this.pendingDeletes.set(rowId, { mode: claim.mode, signalId: claim.signalId, queuedAt: claim.queuedAt, opened, why });
    let dbPark = 'not attempted (park_ms OFF)';
    if (opened && claim.parkMs > 0) {
      try {
        dbPark = await this._park(rowId, claim.parkMs, 'opened; delete owed');
      } catch (err) {
        dbPark = `threw: ${this._err(err)}`;
      }
    }
    const onlyMemory = opened && dbPark !== 'parked';
    const line = `[B-RTB-PROMOTION-RETRY-STORM][DELETE_PENDING] id=${rowId} opened=${opened} queuedAt=${claim.queuedAt.toISOString()} dbPark=${dbPark} why=${why} — owed; refused by promotion, hidden from ranking, retried at the next finalize`;
    if (onlyMemory) {
      console.error(`${line}. ONLY THE IN-PROCESS ENTRY protects this opened row: a restart before the retry leaves it to the 19F active-symbol guard alone.`);
    } else {
      console.warn(line);
    }
    return 'delete_pending';
  }

  /** Gate B-2(iii): an in-memory park, consulted by the ranker and by promoteSignal; lost on restart, so it is loud. */
  private _memoryPark(rowId: string, mode: TradingMode, parkMs: number, why: string): void {
    const untilMs = Date.now() + parkMs;
    this.memoryParks.set(rowId, { mode, untilMs, why });
    console.error(`[B-RTB-PROMOTION-RETRY-STORM][MEMORY_PARKED] id=${rowId} until=${new Date(untilMs).toISOString()} why=${why} — the DB write failed; parked in memory only (lost on restart)`);
  }

  /** Park a row for `parkMs` (> 0, guaranteed by every caller). Throws whatever the write throws; 0 rows = the row is gone. */
  private async _park(rowId: string, parkMs: number, why: string): Promise<'parked' | 'missing'> {
    const until = new Date(Date.now() + parkMs);
    const n = await storage.parkRtbSignal(rowId, until);
    if (n === 0) {
      console.log(`[B-RTB-PROMOTION-RETRY-STORM][PARK_MISSING] id=${rowId} reason=${why} — the row is gone; nothing to park`);
      return 'missing';
    }
    console.log(`[B-RTB-PROMOTION-RETRY-STORM][PARKED] id=${rowId} reason=${why} until=${until.toISOString()}`);
    return 'parked';
  }

  /**
   * Dispose of a row the engine refused BEFORE claiming it (pre-audit §8.2/§8.3, P6): a stop-loss refusal, or a notional
   * larger than the whole exposure cap. Both are properties of the row — every pass would refuse it the same way — so it is
   * disposed like a DISCARD: parked where park_ms is set, deleted where it is OFF (gate B-2(ii)). An unreadable setting
   * leaves the row as it is ('unresolved', loud); a row another promotion holds is left to that promotion.
   */
  async parkUnclaimed(rowId: string, mode: TradingMode, assetClass: string | null, why: string): Promise<ParkUnclaimedOutcome> {
    const setting = this._promotionSetting('park_ms', assetClass);
    if (setting.kind === 'unreadable') {
      console.error(`[B-RTB-PROMOTION-RETRY-STORM][SETTING_UNRESOLVED] id=${rowId} rtb_promotion.park_ms: ${setting.why} — pre-claim refusal (${why}) not disposed; row left as it is`);
      return 'unresolved';
    }
    if (setting.kind === 'value') {
      try {
        return await this._park(rowId, setting.value, why);
      } catch (err) {
        this._memoryPark(rowId, mode, setting.value, `${why}; park threw: ${this._err(err)}`);
        return 'parked_memory';
      }
    }
    // park_ms OFF: delete — under a hold, scoped to the incarnation read, so a re-issue or an in-flight promotion is safe.
    if (this.claimedRows.has(rowId)) {
      console.warn(`[B-RTB-PROMOTION-RETRY-STORM][DISPOSE_SKIPPED_HELD] id=${rowId} reason=${why} — another promotion holds this row; left to it`);
      return 'claimed_elsewhere';
    }
    this.claimedRows.set(rowId, null);
    try {
      const row = await storage.getRtbSignalById(rowId);
      if (!row) return 'missing';
      const queuedAt = new Date(row.queuedAt);
      let removed: number;
      try {
        removed = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
      } catch (err) {
        this.pendingDeletes.set(rowId, { mode, signalId: row.signalId, queuedAt, opened: false, why: `${why}; park_ms OFF; delete threw: ${this._err(err)}` });
        console.warn(`[B-RTB-PROMOTION-RETRY-STORM][DELETE_PENDING] id=${rowId} opened=false queuedAt=${queuedAt.toISOString()} why=${why} — owed; refused by promotion, hidden from ranking, retried at the next finalize`);
        return 'delete_pending';
      }
      if (removed > 0) {
        this._dropState(mode, row.signalId);
        performanceMonitor.recordQueueRemove(removed);
        console.log(`[B-RTB-PROMOTION-RETRY-STORM][DELETED_PARK_OFF] id=${rowId} reason=${why} — rtb_promotion.park_ms is OFF for this class; refused row deleted (pre-batch behaviour)`);
        return 'deleted_park_off';
      }
      return 'missing';
    } finally {
      this.claimedRows.delete(rowId);
    }
  }

  /**
   * Retry every owed delete (gate B-1(ii)/(iii)). Each deletes ONLY the incarnation it was owed for, and a row another
   * operation holds is skipped — never deleted under an in-flight promotion. A retry that does not throw settles the entry
   * (0 rows = that incarnation is already gone); one that throws keeps it.
   */
  private async _retryPendingDeletes(): Promise<void> {
    for (const [rowId, p] of Array.from(this.pendingDeletes.entries())) {
      if (this.claimedRows.has(rowId)) continue;
      this.claimedRows.set(rowId, null);
      try {
        const removed = await storage.deleteRtbSignals({ mode: p.mode, id: rowId, queuedAt: p.queuedAt });
        this.pendingDeletes.delete(rowId);
        if (removed > 0) {
          this._dropState(p.mode, p.signalId);
          performanceMonitor.recordQueueRemove(removed);
        }
        console.log(`[B-RTB-PROMOTION-RETRY-STORM][DELETE_RETRIED] id=${rowId} opened=${p.opened} removed=${removed}`);
      } catch (err) {
        console.error(`[B-RTB-PROMOTION-RETRY-STORM][DELETE_RETRY_FAILED] id=${rowId} opened=${p.opened}: ${this._err(err)} — kept for the next finalize`);
      } finally {
        this.claimedRows.delete(rowId);
      }
    }
  }

  /**
   * Read an `rtb_promotion` setting for a class (gate B-2(i)). A read that THREW, or a present value that is negative, NaN
   * or not finite, is UNREADABLE (the caller refuses, like P11). No row, or exactly 0, is OFF — logged once per name:class.
   */
  private _promotionSetting(name: 'max_promotion_attempts' | 'park_ms', assetClass: string | null): PromotionSetting {
    const cls = asValidAssetClass(assetClass);
    let raw: unknown;
    try {
      raw = getCachedConstant('rtb_promotion', name, { exchange: '*', assetClass: cls ?? '*', strategy: '*', regime: '*' });
    } catch (err) {
      return { kind: 'unreadable', why: `read threw: ${this._err(err)}` };
    }
    if (raw !== undefined) {
      const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : Number.NaN;
      if (!Number.isFinite(n) || n < 0) return { kind: 'unreadable', why: `value ${String(raw)} is not a finite non-negative number` };
      if (n > 0) return { kind: 'value', value: n };
    }
    const k = `${name}:${cls ?? 'unresolved'}`;
    if (!this._promotionSettingOffLogged.has(k)) {
      this._promotionSettingOffLogged.add(k);
      const effect = name === 'park_ms'
        ? 'a refused or capped row is DELETED instead of parked (the pre-batch behaviour)'
        : 'attempts are charged with no cap';
      console.warn(`[B-RTB-PROMOTION-RETRY-STORM][SETTING_OFF] rtb_promotion.${name} class=${cls ?? 'unresolved'} value=${String(raw)} — OFF: ${effect}. Logged once per setting and class per process.`);
    }
    return { kind: 'off' };
  }

  private _err(err: unknown): string {
    return err instanceof Error ? err.message : String(err);
  }

  /**
   * Re-evaluate all queued signals
   * Removes signals that no longer meet quality thresholds
   */
  async reEvaluateQueue(mode: TradingMode): Promise<{ removed: number; remaining: number }> {
    const signals = await this.getQueuedSignals(mode);
    let removed = 0;

    for (const signal of signals) {
      const confidence = parseFloat(signal.confidence);
      const age = (Date.now() - new Date(signal.queuedAt).getTime()) / 1000;

      // R9.3-C: TTL check removed - lifecycle governed by SQE only
      // Only remove if confidence is below threshold (B72: module_constants).
      const minQueueConfidence = getCachedNumberRequired('queue_admission', 'min_queue_confidence', _RTB_GK);
      if (confidence < minQueueConfidence) {
        await this.expireSignal(signal.id, `Confidence ${confidence.toFixed(2)} below threshold`);
        removed++;
        // P19-B5a: RTB confidence-drop reject capture. The queue only holds signals
        // when active trading is ON (orchestrator emit is dormant in VTS/passive),
        // so this is dormant by construction — no explicit active gate. Langston
        // NO-PATCHES: confidence_modulated IS the value tested at the drop — capture
        // it (not null). Fire-and-forget, try/catch — never throw into RTB refresh.
        try {
          // P19-B6.5d (OBJ-5) + B-SYMBOL-CLASS-IDENTITY: the carried stamp only; with no stamp
          // SKIP the archive row rather than mislabel it (a ticker cannot name its class).
          const _evalClass = asValidAssetClass(signal.assetClass);
          if (_evalClass !== null) {
            const { archiveSignalEval } = await import('../../services/data-archive/signal-eval-archiver.js');
            archiveSignalEval({
              mode: tradingModeToRunMode(mode),
              symbol: signal.symbol,
              exchange: 'kraken',
              assetClass: _evalClass,
              source: 'ready-to-buy',
              strategy: signal.strategy,
              rejectStage: 'rtb',
              confidenceModulated: confidence,
              gateDecision: { gate: 'rtb', accepted: false, reason: 'confidence_below_min_queue', observed: confidence, threshold: minQueueConfidence },
            });
          } else {
            console.warn(`[P19-B6.5d][ARCH][STAMP_MISSING] RTB-reject signal-eval archive SKIPPED for ${signal.symbol} — no valid asset-class stamp`);
          }
        } catch (b70Err) {
          console.warn(`[B70][ARCH] RTB-reject signal-eval archive enqueue failed:`, b70Err instanceof Error ? b70Err.message : b70Err);
        }
      }
    }

    const remaining = signals.length - removed;
    console.log(`[RTB] Re-evaluated queue: ${removed} removed, ${remaining} remaining`);

    return { removed, remaining };
  }

  /**
   * P19-B7.1 (OBJ-3): true if the signal's stop is executable — risk_price = |entry − stop| ≥ the
   * capital-independent microstructure floor (max(min_ATR_fraction × ATR, min_abs_risk_fraction ×
   * entry)). A sub-floor stop is un-executable (the sizer would size nonsense) → rejected from
   * ranking upstream, so the kernel's :0 R-fallback is never a sort key.
   */
  private passesGeometryFloor(signal: RtbSignal): boolean {
    const entry = parseFloat(signal.entryPrice);
    const stop = parseFloat(signal.stopPrice);
    if (!Number.isFinite(entry) || !Number.isFinite(stop)) return false;
    const riskPrice = Math.abs(entry - stop);
    if (riskPrice <= 0) return false;
    const meta = (signal.metadata ?? {}) as Record<string, any>;
    const atrRaw = meta.atr ?? meta.atrAtOpen;
    const atrNum = atrRaw != null ? Number(atrRaw) : NaN;
    const atr = Number.isFinite(atrNum) ? atrNum : null;
    return riskPrice >= rankRiskFloorPrice(entry, atr);
  }

  /**
   * P19-B7.1 (OBJ-1/2): the sort key for a signal — the expected R-multiple =
   * evaluateTradeExpectancy(...).netRewardToRisk — REUSE of the gate's own friction+kernel
   * (sample-free, quiet). The number that ranks is the number the gate later confirms (zero
   * divergence surface).
   * ★ B-RETIRED-SCORE-REMOVAL (#558, A1): the `confidence` (friction-blind finalScore) and
   * `ranking_score` (inert VTS rankingScore) control arms — the last readers of `finalScore`
   * in the ranker — are removed. R-multiple is the only sort key now.
   */
  private computeRankKey(signal: RtbSignal, assetClass?: AssetClass): number {
    return this.signalRMultiple(signal, assetClass).r;
  }

  /**
   * P19-B8.7 Step-9 (Langston E2 amendment, 2026-07-17): the RANK KEY for a display
   * surface — THE RANKER ATTACHES, the route never recomputes. This is the same
   * computeRankKey the promotion sort uses (the r_multiple expected-R-multiple, incl.
   * the null-snapshot → netRewardToRisk fallback inside signalRMultiple), exposed
   * per-row because the RTB table lists MORE rows than a promotion cycle touches
   * (persisted rank-time values would go stale between cycles). The route stays
   * formula-blind: the displayed number remains the number that ranks — zero
   * divergence surface. (B-RETIRED-SCORE-REMOVAL #558 A1: r_multiple is now the sole
   * ranker; `arm` is a constant, no longer a config selection.)
   * -Infinity (unpriceable) is surfaced as null so the client renders an honest
   * em-dash instead of a serialized "-Infinity"/null-JSON artifact.
   */
  getDisplayRankKey(signal: RtbSignal, assetClass?: AssetClass): { value: number | null; arm: RankerStrategy } {
    // Langston Step-4 fold-in (2026-07-17): thread the resolved class exactly as
    // the promotion sort does — without it a class-degraded row could rank-display
    // differently than it ranks, a narrow exception the zero-divergence claim
    // shouldn't carry.
    const arm: RankerStrategy = 'r_multiple'; // #558 A1: the sole ranker (control arms removed)
    const key = this.computeRankKey(signal, assetClass);
    return { value: Number.isFinite(key) ? key : null, arm };
  }

  /**
   * P19-B7.1 (OBJ-2/4): the expected R-multiple for a candidate at rank time + the kernel's own
   * floored-pWin flag. Mirrors the open path's tradeMeta build (active-execution-engine.ts:2076-2087)
   * and reads the kernel's own `netRewardToRisk` + `pWinFloored` surfaced on the result — REUSE over
   * recompute (no parallel friction model + no re-derivation of the kernel's floor trigger; the same
   * numbers the gate uses). Sample-free: `recordEvInputSample` lives ONLY in the open path, so
   * rank-time ranking records no EV-input sample (no-double-sample by construction). Returns
   * `r=-Infinity` on unpriceable input so it sorts to the bottom (degenerate geometry is already
   * rejected upstream by passesGeometryFloor).
   */
  private signalRMultiple(signal: RtbSignal, assetClass?: AssetClass): { r: number; pwinFloored: boolean } {
    const meta = (signal.metadata ?? {}) as Record<string, any>;
    const targetNum = signal.targetPrice != null ? parseFloat(signal.targetPrice) : NaN;
    const ac = asValidAssetClass(signal.assetClass as unknown as string)
      ?? asValidAssetClass(meta.assetClass)
      ?? assetClass;
    return this.rMultipleCore({
      symbol: signal.symbol,
      entry: parseFloat(signal.entryPrice),
      stop: parseFloat(signal.stopPrice),
      target: Number.isFinite(targetNum) ? targetNum : null,
      di: signal.diAtQueue != null ? Number(signal.diAtQueue) : undefined,
      dbs: signal.dbsScoreAtQueue != null ? Number(signal.dbsScoreAtQueue) : undefined,
      chosenNetEv: signal.chosenNetEv != null ? Number(signal.chosenNetEv) : null,
      VolNoise: meta.VolNoise,
      prices: meta.prices,
      sourcePool: (signal as any).sourcePool ?? meta.sourcePool,
      assetClass: ac,
      levelGeometry: levelGeometryOf(meta), // row `8c` P4 (S5)
    });
  }

  /**
   * P19-B7.1 (OBJ-2) — the expected-R-multiple KERNEL behind the rank-time path (signalRMultiple,
   * off an RtbSignal row). ONE formula so the ranker and the open-gate use the same number — zero
   * divergence. Reads the kernel's own `netRewardToRisk` + `pWinFloored` (REUSE over recompute).
   * Returns `r=-Infinity` on unpriceable geometry so it sorts to the bottom.
   * P19-B7.2 (OBJ-3): rank on the CHOSEN-mode netEV (best-of-both snapshot), consistent with
   * the [11.8B] open-gate — the number that ranks is the number that gates. R = chosenNetEv /
   * risk_price. NULL snapshot (pre-B7.2 rows / un-snapshotted path) → the taker recompute.
   */
  private rMultipleCore(p: {
    symbol: string;
    entry: number;
    stop: number;
    target: number | null;
    di?: number;
    dbs?: number;
    chosenNetEv?: number | null;
    VolNoise?: any;
    prices?: any;
    sourcePool?: string;
    assetClass?: AssetClass;
    /** Row `8c` P4 (S5): REQUIRED — a sided triple is ranked on sided costs, the same number the open gate uses. */
    levelGeometry: 'mid' | 'sided';
  }): { r: number; pwinFloored: boolean } {
    if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
    // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
    // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
    if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
    // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
    // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
    if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
    const target = p.target;
    const result = evaluateTradeExpectancy(p.symbol, {
      entryPrice: p.entry,
      targetPrice: target,
      stopPrice: p.stop,
      DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
      VolNoise: p.VolNoise,
      prices: p.prices,
      sourcePool: p.sourcePool,
      dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
      levelGeometry: p.levelGeometry,
    }, p.assetClass, /* quiet */ true);
    const distStop = Math.abs(p.entry - p.stop);
    let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;
    if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) {
      r = p.chosenNetEv / distStop;
    }
    return { r, pwinFloored: result.pWinFloored };
  }

  /**
   * Phase 8.8.4-C.14.B: Get ranked signals for multi-signal promotion.
   * P19-B7.1: ranked by the configured ranker (default = expected R-multiple; §5 r15 no hidden
   * default), after rejecting degenerate-geometry candidates (OBJ-3).
   * R9.3-C: expiresAt filter removed - lifecycle governed by SQE only
   */
  async getRankedSignals(mode: TradingMode, limit: number = 15, assetClass?: AssetClass): Promise<RtbSignal[]> {
    // B79.0n.RTB (2026-05-27): optional assetClass filter for per-class
    // ranked reads. Default-undefined preserves backwards-compat (global
    // top-N across all classes; current behavior). Per-class call returns
    // top-N within that class only.
    const signals = await this.getQueuedSignals(mode, assetClass);

    if (signals.length === 0) {
      return [];
    }

    // R9.3-C: No expiry filter - all queued signals are valid (SQE governs lifecycle)
    // R9.3-A: Filter out signals currently being refreshed
    let validSignals = signals.filter(s => !this.isSignalRefreshing(mode, s.signalId));

    // B-RTB-PROMOTION-RETRY-STORM (#1136) P2 / C-3: the ranker — and ONLY the ranker — hides a row that an in-flight
    // promotion holds, or that is parked. getQueuedSignals still returns both, so the refresh keeps pricing and retiring a
    // parked row and the queue depth/stats keep counting it (Langston C-3, pre-audit §9).
    {
      const _nowMs = Date.now();
      validSignals = validSignals.filter(s => {
        if (this.claimedRows.has(s.id)) return false;
        // Gate B-2(iii): an in-memory park (its DB write failed) hides the row exactly as a DB park does.
        if (this._memoryParked(s.id, _nowMs)) return false;
        // Gate B-1(a): a row whose delete is owed on THIS incarnation is never ranked — for an opened row that is the
        // second-open guard once the 19F active-symbol guard releases at position close.
        const _owed = this.pendingDeletes.get(s.id);
        if (_owed && _owed.queuedAt.getTime() === new Date(s.queuedAt).getTime()) return false;
        const _until = s.promotionParkedUntil ? new Date(s.promotionParkedUntil).getTime() : NaN;
        return !(Number.isFinite(_until) && _until > _nowMs);
      });
    }

    // Batch 19F: Pair-level promotion guard (prevent overexposure)
    // Filter out signals for pairs that already have active trades
    try {
      const activeTrades = await storage.getActiveTrades(mode as 'paper' | 'live');
      const activeSymbols = new Set(activeTrades.map(t => t.symbol));
      const beforeCount = validSignals.length;
      validSignals = validSignals.filter(s => !activeSymbols.has(s.symbol));
      const pairGuardFiltered = beforeCount - validSignals.length;
      if (pairGuardFiltered > 0) {
        console.log(`[19F][RTB] Pair-level guard filtered ${pairGuardFiltered} signals (active trades exist for those pairs)`);
      }
    } catch (err) {
      console.warn(`[19F][RTB] Pair-level guard check failed in getRankedSignals:`, err);
    }

    // ── P19-B7.1 — rank by the configured key (default = expected R-multiple) ──
    // OBJ-3: reject degenerate-geometry (un-executable near-zero stop) BEFORE ranking —
    // PRIMARY, so the kernel's `distStop>0 ? … : 0` R-fallback can never become a sort key
    // (the floor is the arithmetic guard; the reject is what kills the un-executable trade).
    {
      const beforeGeo = validSignals.length;
      // P19-B8.5 gates-sweep (Langston site-5 rider, "enumerate, don't count"): every
      // dropped signal is logged individually — symbol/strategy/entry/stop/riskPrice/
      // floor — so the drop set is auditable, never a bare tally (a silent drop was
      // the objection; the gate itself stays JUSTIFIED-OUTSIDE per the sweep ruling).
      const _geoDropped: string[] = [];
      validSignals = validSignals.filter(s => {
        if (this.passesGeometryFloor(s)) return true;
        const _e = parseFloat(s.entryPrice);
        const _st = parseFloat(s.stopPrice);
        const _risk = (Number.isFinite(_e) && Number.isFinite(_st)) ? Math.abs(_e - _st) : NaN;
        const _meta = (s.metadata ?? {}) as Record<string, any>;
        const _atrRaw = _meta.atr ?? _meta.atrAtOpen;
        const _atrN = _atrRaw != null ? Number(_atrRaw) : NaN;
        const _floor = Number.isFinite(_e) ? rankRiskFloorPrice(_e, Number.isFinite(_atrN) ? _atrN : null) : NaN;
        _geoDropped.push(`${s.symbol}/${s.strategy} entry=${_e} stop=${_st} riskPrice=${Number.isFinite(_risk) ? _risk.toFixed(8) : 'NaN'} floor=${Number.isFinite(_floor) ? _floor.toFixed(8) : 'NaN'}`);
        return false;
      });
      const geoRejected = beforeGeo - validSignals.length;
      if (geoRejected > 0) {
        console.log(`[P19-B7.1][RANK] OBJ-3 rejected ${geoRejected} degenerate-geometry signal(s) (risk_price < microstructure floor) before ranking:`);
        for (const _d of _geoDropped) console.log(`[P19-B7.1][RANK][GEO_DROP] ${_d}`);
      }
    }
    // OBJ-1/2: memoize each survivor's sort key, then sort plain-descending. For the default
    // r_multiple ranker, computeRankKey reuses the gate's own friction+kernel via the wrapper
    // (sample-free; reads the surfaced netRewardToRisk) — the number that ranks is the number
    // the gate later confirms. Plain DESC: negative-R losers sort to the bottom (no abs/clamp).
    const rankKey = new Map<string, number>();
    for (const s of validSignals) rankKey.set(s.signalId, this.computeRankKey(s, assetClass));
    validSignals.sort((a, b) => (rankKey.get(b.signalId) ?? -Infinity) - (rankKey.get(a.signalId) ?? -Infinity));

    const topKey = validSignals.length > 0 ? rankKey.get(validSignals[0].signalId) : undefined;
    console.log(`[8.8.4-C.14.B][RTB_RANKED] mode=${mode}, ranker=r_multiple, total=${signals.length}, valid=${validSignals.length}, topKey=${topKey != null ? topKey.toFixed(4) : 'n/a'}, returning top ${Math.min(limit, validSignals.length)}`);

    // reorg-B4: shadow-trade capture (telemetry-only selection-quality layer). This
    // method is the SOLE live caller of the promotion path, so this is exactly one
    // capture per promotion cycle. For EVERY member of the full ranked pool (NOT
    // just the top-`limit` that get promoted) open a counterfactual shadow trade +
    // record the decision-time ranking inputs into the isolated rtb_shadow_pairings
    // sink. Fire-and-forget OFF the hot path (own catch); the return value is
    // unchanged. LIVE: paper active trading is on (the "DORMANT, rtb_total=0" note here predated Phase 19 — `8a-P4c` 3b P11).
    void this.captureShadowPool(mode, validSignals, limit, assetClass).catch((err) => {
      console.warn(`[reorg-B4][SHADOW_CAPTURE] capture threw (promotion unaffected):`, err instanceof Error ? err.message : err);
    });

    return validSignals.slice(0, limit);
  }

  /**
   * reorg-B4 — open one shadow trade per ranked-pool member (the promoted picks AND
   * the non-promoted alternatives), each tagged with its promotionRank + a shared
   * per-cycle cycleKey + whether the ranker selected it this cycle (`promoted` =
   * rank < limit). The shadow layer is segregated by construction — see
   * registerOpenShadowTrade. Dynamic import avoids an rtb↔vts-runner import cycle.
   *
   * reorg-B4.1 — ALSO write a per-cycle pool-membership row for every member each
   * cycle (the EVENT grain), FK'd to the resolving shadow trade. The shadow TRADE is
   * deduped one-per-signal (its outcome resolves once); the member ROW is written
   * every cycle so rank/promoted are captured per-cycle (the "did we pick the best
   * at cycle N?" view). Boundary (Langston Step-2): resolve the trade id FIRST; only
   * write the member row when it's non-null (so a dangling FK is impossible); a
   * member-write failure is logged + tolerated (one telemetry row lost, no
   * corruption). `poolSize` is stamped from the ranked-signal count, NOT COUNT(*).
   */
  private async captureShadowPool(
    mode: TradingMode,
    pool: RtbSignal[],
    limit: number,
    assetClass?: AssetClass,
  ): Promise<void> {
    if (!pool || pool.length === 0) return;
    const { registerOpenShadowTrade, nextShadowCycleKey } = await import('../../services/vts-runner.js');
    const { insertShadowPoolMember } = await import('../../services/rtb-shadow-store.js');
    const cycleKey = nextShadowCycleKey(mode, assetClass ?? 'all');
    const poolSize = pool.length; // the ranked-signal count at capture — the SSOT for "N candidates" (stamped, never COUNT(*))
    // P19-B7.1 (OBJ-4): per-cycle cross-class flag — the rank-0 winner is a different asset class
    // than the rank-1 runner-up (the cross-class selection the floored-pWin limitation bears on;
    // Langston Q2). Meaningful only on a mixed-class (global) pool; always false on a per-class pool.
    // The pool arrives in ranked order (rank 0 = the picked winner).
    const crossClassPromotion = pool.length >= 2
      && pool[0].assetClass != null && pool[1].assetClass != null
      && pool[0].assetClass !== pool[1].assetClass;
    const num = (v: unknown): number | null => {
      if (v === null || v === undefined) return null;
      const n = parseFloat(String(v));
      return Number.isFinite(n) ? n : null;
    };
    for (let i = 0; i < pool.length; i++) {
      const s = pool[i];
      const meta = (s.metadata ?? {}) as Record<string, any>;
      const ac = (s.assetClass as AssetClass) ?? assetClass ?? 'crypto_spot';
      const entryPrice = num(s.entryPrice);
      const stopPrice = num(s.stopPrice);
      if (entryPrice === null || stopPrice === null) continue; // a pool member with no geometry can't be shadow-simmed
      const targetPrice = num(s.targetPrice);
      if (targetPrice === null) continue; // B-ENTRY-GATE (#1224) P5: no fabricated 2 % target; a member with no target can't be shadow-simmed
      const promoted = i < limit;
      const regime = meta.regime ?? meta.pairRegime ?? null;
      const finalScore = num(s.finalScore);
      // ★ B-RANKING-COMPONENT-CAPTURE (#555, 2026-07-22): these three read METADATA, not the
      // row columns. `rtb_signals.{hybrid_score,regime_weight,decay_penalty}` are NULL FROM
      // BIRTH — the queue-insert builder never passed them (storage.ts's upsert mapping is
      // wired but fed `undefined`), and the refresh writes the recomputed values only into
      // `metadata`. Reading the columns therefore recorded NULL for 3 of the 4 FinalScore
      // components on EVERY shadow-pairing row (measured: 14,232 rows, final_score 14,232
      // non-null, these three 0) — leaving the "did we pick the best?" selection-quality
      // view structurally unable to answer its own question. Metadata is the SSOT here, which
      // is already this block's idiom: `meta.atr`/`meta.sourcePool` above and
      // `num(meta.rankingScore)` immediately below. The three column reads were the anomaly.
      // `confidence` stays on `s.` — it IS populated at insert (a real column). The now-dead
      // columns are dropped by this same batch (zero readers after this change).
      const hybridScore = num(meta.hybridScore);
      const confidence = num(s.confidence);
      const regimeWeight = num(meta.regimeWeight);
      const decayPenalty = num(meta.decayPenalty);
      const rankingScore = num(meta.rankingScore);
      const diAtQueue = num(s.diAtQueue);
      const dbsScoreAtQueue = num(s.dbsScoreAtQueue);
      // P19-B7.1 (OBJ-4): the new ranker's decision-time R-multiple + floored-pWin flag for this
      // candidate — reuse the rank-time helper (the gate's own friction+kernel, sample-free). Store
      // null (not -Infinity) on a non-finite R so the decimal column stays clean. `pwinFloored` comes
      // straight from the kernel's OWN output (CHANGE-2, Langston): pWin sitting at the injected floor
      // — complete across ALL floor paths (strong-trend null/zero/neg dbs AND DI≤0), no re-derivation
      // that could drift from the kernel. The raw di/dbs columns remain as the auditable backstop.
      const _re = this.signalRMultiple(s, ac);
      const predictedRMultiple = Number.isFinite(_re.r) ? _re.r : null;
      const pwinFloored = _re.pwinFloored;
      const sqeVerdict = meta.sqeVerdict ?? 'pass';
      try {
        // Resolve the shadow TRADE first (existing id on dedupe, new on open, null on fail/cap).
        const shadowTradeId = await registerOpenShadowTrade({
          cycleKey,
          mode,
          assetClass: ac,
          symbol: s.symbol,
          strategy: s.strategy,
          signalId: s.signalId,
          regime,
          promotionRank: i,
          promoted,
          entryPrice,
          stopPrice,
          targetPrice,
          atrAtOpen: num(meta.atr ?? meta.atrAtOpen),
          sourcePool: meta.sourcePool ?? null,
          finalScore,
          hybridScore,
          confidence,
          regimeWeight,
          decayPenalty,
          rankingScore,
          diAtQueue,
          dbsScoreAtQueue,
          predictedRMultiple, // P19-B7.1 (OBJ-4)
          pwinFloored,
          crossClassPromotion,
          // In-queue ⇒ this member already passed SQE; reject-reason is for the
          // future SQE-rejected E-trigger (deferred — RUNNING_ISSUES §13).
          sqeVerdict,
          sqeRejectReason: null,
        });
        // reorg-B4.1: only write the per-cycle member row when a valid trade id was
        // resolved (null = cap-reject/persist-fail → no trade to FK → skip). This makes
        // a dangling FK impossible by construction (Langston Step-2 boundary).
        if (shadowTradeId) {
          try {
            await insertShadowPoolMember({
              cycleKey,
              mode,
              assetClass: ac,
              signalId: s.signalId,
              shadowTradeId,
              symbol: s.symbol,
              strategy: s.strategy,
              promotionRank: i,
              promoted,
              poolSize,
              finalScore,
              hybridScore,
              confidence,
              regimeWeight,
              decayPenalty,
              rankingScore,
              diAtQueue,
              dbsScoreAtQueue,
              predictedRMultiple, // P19-B7.1 (OBJ-4)
              pwinFloored,
              crossClassPromotion,
              sqeVerdict,
              regime,
            });
          } catch (memberErr) {
            // Tolerated: one telemetry member row lost for one cycle; the trade +
            // its outcome are intact, no dangling FK. A persisted cycle can thus
            // hold FEWER member rows than the pool had — readers must use pool_size,
            // never COUNT(*) (Langston Step-2 watch item).
            console.warn(`[reorg-B4.1][SHADOW_MEMBER] ${s.symbol}/${s.strategy} member-write failed (tolerated):`, memberErr instanceof Error ? memberErr.message : memberErr);
          }
        }
      } catch (err) {
        console.warn(`[reorg-B4][SHADOW_CAPTURE] ${s.symbol}/${s.strategy} open failed (continuing pool):`, err instanceof Error ? err.message : err);
      }
    }
  }

  /**
   * Clear all queued signals for a mode (used during engine reset)
   * Directive 8.8.4-C.14.D: Actually DELETE records instead of just expiring them
   */
  async clearQueue(mode: TradingMode): Promise<number> {
    // Gate B JC10: a reset that pulls rows from under in-flight opens leaves a trace. Filled claims of this mode are named;
    // null holds (a promotion still reading, or an expiry) carry no mode and are counted.
    {
      const filled: string[] = [];
      let nullHolds = 0;
      for (const [id, c] of Array.from(this.claimedRows.entries())) {
        if (c === null) nullHolds++;
        else if (c.mode === mode) filled.push(id);
      }
      if (filled.length > 0 || nullHolds > 0) {
        console.warn(`[B-RTB-PROMOTION-RETRY-STORM][CLEAR_WITH_CLAIMS] mode=${mode} claimed=${filled.length} ids=${filled.join(',') || '-'} nullHolds=${nullHolds} — clearing under in-flight promotions; their finalize will find the row gone`);
      }
    }
    // Delete ALL RTB signals for this mode (not just queued ones)
    const deleted = await storage.deleteRtbSignals({ mode });
    // B-RTB-PROMOTION-RETRY-STORM (pre-audit A-8): the mode's in-memory row state goes with its rows. Before this, a
    // whole-mode clear left every row's refresh entry behind (a leak bounded by distinct signal ids). A promotion still
    // holding a row keeps its claim; its own `finally` releases it and its finalize finds the row gone.
    this._dropModeState(mode);

    // A3.R9.0: Track queue clears in performance metrics
    if (deleted > 0) {
      performanceMonitor.recordQueueRemove(deleted);
    }
    
    console.log(`[A3.R9.2][RTB] Deleted ${deleted} signals from ${mode} queue`);
    return deleted;
  }

  /**
   * Phase 8.8.4-C.5: Queue an SQE-qualified signal into the unified RTB pool
   * Directive 8.8.4-A3.R8.5: Enforce SQE await before insert
   * 
   * Unlike queueSignal(), this method:
   * - Accepts ALL SQE-qualified signals regardless of capacity blocks
   * - Uses pre-computed FinalScore from SQE instead of re-calculating
   * - Supports TCL warm-up tracking
   * 
   * Directive 8.8.4-A3.R8.5: Explicit SQE validation before insert
   * Defense-in-depth: Validates NGC threshold even for pre-computed signals
   * 
   * @param input - SQE-qualified signal with pre-computed metrics
   * @returns The queued signal record or null if rejected
   */
  async queueSQESignal(input: SQESignalInput): Promise<RtbSignal | null> {
    const evaluation = input.entryGateEvaluation;
    if (evaluation) {
      observeEntryGateEvaluation(evaluation, 'rtb_call', {
        mode: input.mode, assetClass: input.assetClass, strategy: input.strategy, symbol: input.symbol,
      });
    }
    const now = new Date();
    // R9.3-C: TTL removed - lifecycle governed by SQE results only
    
    // Directive 8.8.4-A3.R1: Normalize pair key to uppercase BASE/QUOTE format
    const normalizedSymbol = normalizePairKey(input.symbol);

    // ⛔ B-SIZING-DEC-RESTORE 2d (fresh-reader object round, folded): the class checks run FIRST, before the
    // duplicate check and before this function's first write (the upsert). They once sat below a same-setup
    // tiebreak that expired the incumbent before the throw (that branch never ran and was deleted by
    // B-RTB-ADMISSION-TIEBREAK-LIVE, #1190). Validated here, nothing downstream in this function acts on an unclassed signal.
    // P19-B4a stamp-at-source (Langston Q4 backstop): the orchestrator stamps assetClass
    // at the per-pipe dispatch chokepoint (sizingContext.assetClass), so a missing
    // assetClass on this single caller path is a real bug — an `as any` / JSON-boundary /
    // future-caller bypass that defeated the required-field type. FAIL LOUD rather than
    // re-derive from the symbol: re-derivation mislabels the collision-set tickers (exist
    // as BOTH xStock and crypto with identical canonical form, so only the pipe is correct).
    // The QUEUE_FALLBACK warn stays as the zero-target tripwire for the A4 SET-NOT-NULL gate.
    if (!input.assetClass) {
      console.warn(`[B79.0n.RTB][QUEUE_FALLBACK] queueSQESignal received NO assetClass — upstream stamp bug. symbol=${normalizedSymbol} strategy=${input.strategy} signalId=${input.signalId}`);
      throw new Error(
        `[B79.0n.RTB][STAMP_MISSING] queueSQESignal requires a stamped assetClass (stamp-at-source); ` +
        `none supplied for symbol=${normalizedSymbol} strategy=${input.strategy} signalId=${input.signalId}.`,
      );
    }
    // B-SIZING-DEC-RESTORE 2d (#1096, PRE_AUDIT §18 P-7): PRESENT is not VALID. A non-standard string used to pass the
    // throw above and was written as-is; the engine's `asValidAssetClass` then read it as MISSING at execution. Validate
    // here, at the one writer, so a malformed stamp fails at its source instead of surfacing as a refusal downstream.
    const resolvedAssetClass = asValidAssetClass(input.assetClass);
    if (!resolvedAssetClass) {
      throw new Error(
        `[B-SIZING-DEC-RESTORE][STAMP_INVALID] queueSQESignal received an assetClass that is not a known class ` +
        `(${String(input.assetClass)}) for symbol=${normalizedSymbol} strategy=${input.strategy} signalId=${input.signalId}.`,
      );
    }
    if (
      (input.chosenEntryMode !== 'maker' && input.chosenEntryMode !== 'taker')
      || (input.entryFillPolicy !== 'maker_only' && input.entryFillPolicy !== 'maker_preferred')
      || !Number.isFinite(input.chosenNetEv)
    ) {
      throw new Error(
        `[B-CLASS-LEG-FILL-MODE][SNAPSHOT_INVALID] queueSQESignal requires an explicit mode, fill policy, and finite selected EV; ` +
        `symbol=${normalizedSymbol} strategy=${input.strategy} mode=${String(input.chosenEntryMode)} ` +
        `policy=${String(input.entryFillPolicy)} chosenNetEv=${String(input.chosenNetEv)}.`,
      );
    }

    // Directive 8.8.4-A3.R8.5: Trust upstream SQE result
    // SQE evaluation already happened upstream before calling queueSQESignal
    // Log trace for audit trail without re-running evaluation
    console.log(`[A3.R8.5][SQE][GATE] pair=${normalizedSymbol} TRUSTED confidence=${input.confidence.toFixed(4)} FinalScore=${(input.finalScore).toFixed?.(4) || '0'}`);

    // Directive 8.8.4-A3: Pair-level duplicate validation
    // Check if this pair already exists in active trades (duplicate_pair_active)
    // B-SYMBOL-CLASS-IDENTITY (OBJ-5): the instrument is (symbol, class) — the validated stamp above, so a held coin
    // never blocks an xStock on the same ticker, nor the reverse.
    const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);
    if (hasActivePosition) {
      console.log(`[8.8.4-A3][SQE][Validation] pair=${normalizedSymbol} status=duplicate_pair_active`);
      // P19-B-FEEVIABILITY OBJ-1b (2026-08-11): persist the pair-exclusivity rejection.
      // This block was a bare console.log — 122 blocks in 5.2h existed ONLY in a stdout
      // line that rotates out in ~2 days, invisible to the archive (0 rows against a
      // 4,010-row positive control) AND to the shadow layer (no pool entry ⇒ no shadow
      // row ⇒ the counterfactual is unobtainable retrospectively). The marked window
      // cannot distinguish "did not qualify" from "could not enter" without this.
      // Sink = signal_eval_archive (the durable ledger), NOT rtb_signals.block_reason —
      // that column's designed population structurally cannot reach it (pre-audit part 4:
      // blocked signals return null BEFORE upsert; rule-24 outcome 3). Includes the
      // HOLDING strategy so contention is attributable per strategy (Langston's two
      // global channels). Fire-and-forget: the archive write must never block admission.
      try {
        const { archiveSignalEval } = await import('../../services/data-archive/signal-eval-archiver.js');
        // B-SYMBOL-CLASS-IDENTITY: the input's stamp only (asValidAssetClass is the static import above).
        const _blkClass = asValidAssetClass((input as any).assetClass);
        if (_blkClass !== null) {
          let _holdingStrategy: string | null = null;
          let _lookupFailed = false;
          try {
            const _open = await storage.getActiveOpenPositions(input.mode);
            // B-SYMBOL-CLASS-IDENTITY: the holder is found on the same key the gate matched — symbol, class and mode.
            _holdingStrategy = _open.find(p => p.symbol === normalizedSymbol && p.assetClass === resolvedAssetClass && p.mode === input.mode)?.strategyName ?? null;
          } catch { _lookupFailed = true; /* holder lookup is best-effort — the block record matters more than the attribution */ }
          // Step-4 CHANGE-3: hasActivePair returned TRUE one line above, so a holder exists
          // by construction — a null here means .find() missed (symbol-form drift or the
          // non-activeOpenPositions fall-through) and must be LOUD, not a silent null
          // indistinguishable from the catch branch. (getActiveOpenPositions filters by its mode
          // argument since B-CLOSE-WRITER-COSTS P-6; the find above also checks mode, Langston G1.)
          if (_holdingStrategy === null && !_lookupFailed) { // Step-4 NEW-2: a thrown lookup must not masquerade as drift
            console.warn(`[OBJ-1b][HOLDER_MISS] pair=${normalizedSymbol} blocked as duplicate but holder lookup found no position — symbol-form drift or store fall-through`);
          }
          archiveSignalEval({
            mode: tradingModeToRunMode(input.mode),
            symbol: normalizedSymbol,
            exchange: 'kraken',
            assetClass: _blkClass,
            source: 'signal-orchestrator',
            strategy: input.strategy,
            rejectStage: 'sqe',
            finalScore: input.finalScore,
            gateDecision: {
              gate: 'pair_exclusivity', accepted: false, reason: 'duplicate_pair_active',
              path: 'rtb-queue-admission', holdingStrategy: _holdingStrategy,
              // B-PAPER-LANE-PROVENANCE (row 106, P4d): the refused birth's id, so this row is told apart from the
              // signal orchestrator's own SQE refusals (same stage) and joins that birth's records.
              signalId: input.signalId,
            },
          });
        }
      } catch (b70Err) {
        console.warn(`[OBJ-1b][ARCH] pair-exclusivity archive enqueue failed:`, b70Err instanceof Error ? b70Err.message : b70Err);
      }
      observeEntryGateEvaluation(evaluation, 'rtb_refused', { reason: 'active_pair' });
      return null;
    }

    // B-RTB-ADMISSION-TIEBREAK-LIVE (#1190, row 59f; Kyle delegated, Langston concurred, 2026-10-16): NEWEST WINS.
    // One row per (mode, symbol, strategy). A re-issue of the same setup is one intent restated, not a second
    // competitor: the upsert below REPLACES the queued copy — its levels AND the decision that priced them (Net
    // Expectancy, maker/taker choice, fill policy, DI, DBS) — and resets queuedAt. Ranking between DIFFERENT setups
    // is the R-multiple ranker's (getRankedSignals), unchanged. The incumbent tiebreak that stood here never ran:
    // its lookup read status 'queued', which no row has carried since 2025-12-18 (DELETED_COMPONENTS_LOG).

    // P19-B6.5b (F1b / RUNNING_ISSUES #320 — defense-in-depth): queueSQESignal is the SINGLE live RTB
    // admission chokepoint. The per-asset-class active gate is enforced upstream at the entry points
    // (fx5 crypto scan + xstock active-dispatch, now structurally hardened in F1), but a per-class reject
    // HERE is the durable B7b / Phase-21 co-run guarantee: a signal whose stamped class is NOT active for
    // its mode never enters the queue. Reads the SAME isAssetClassActiveInContext the entry gate uses (so
    // it can never reject a legitimately-active class) and witnesses any breach via the #321 hard-breach
    // hook (LIVENESS_SPLIT) so an isolation failure is observable, never silent.
    const admissionContext = await storage.getSystemContext(input.mode);
    if (!isAssetClassActiveInContext(admissionContext, resolvedAssetClass as AssetClass)) {
      tradingStateSync.witnessAssetClassEmissionWhileInactive(input.mode, resolvedAssetClass as AssetClass);
      console.warn(
        `[P19-B6.5b][#320][RTB_GATE_REJECT] ${resolvedAssetClass} signal reached queueSQESignal while its ` +
        `per-class active gate is OFF in ${input.mode} — REJECTED (defense-in-depth). ` +
        `symbol=${normalizedSymbol} strategy=${input.strategy} signalId=${input.signalId}`,
      );
      observeEntryGateEvaluation(evaluation, 'rtb_refused', { reason: 'class_inactive' });
      return null;
    }

    // ── P19-B8.5 (soak fix C / #509) — POST-STOP RE-ENTRY COOLDOWN ────────────────────
    // A symbol+strategy that just STOPPED OUT is evidence AGAINST the thesis; re-queuing
    // the same signal shape minutes later is thesis-blind churn (observed live: the
    // XRP/GBP loop re-entered 5 times in 37 minutes — phantom-priced that day, but the
    // churn pattern is real with honest prices too). The general symbol-cooldown guardrail
    // (5 min) is shorter than the gen cadence and close-reason-blind; this guard is
    // per-(symbol, asset class, mode, strategy) — the open-position key plus the strategy
    // (B-SYMBOL-CLASS-IDENTITY OBJ-5, Langston G1 §13: matched on the ticker alone, a DASH
    // coin's stop held the DASH xStock out of the queue, and a live stop held paper out) —
    // DB-knobbed per class, keyed to close_reason='stop_hit'
    // ONLY (a target hit or timeout is not anti-thesis evidence). Fail-open on knob/query
    // error: the cooldown is churn hygiene, not a safety gate — never block the queue on
    // its own failure, loudly.
    try {
      const { getCachedConstant } = await import('../../services/module-constants-service.js');
      const _cooldownMin = getCachedConstant<number>('exit_integrity', 'post_stop_reentry_cooldown_minutes',
        { exchange: '*', assetClass: resolvedAssetClass, strategy: '*', regime: '*' });
      if (typeof _cooldownMin === 'number' && Number.isFinite(_cooldownMin) && _cooldownMin > 0) {
        const { db } = await import('../../db.js');
        const { sql } = await import('drizzle-orm');
        const r = await db.execute(sql`
          SELECT closed_at FROM closed_trades
          WHERE symbol = ${normalizedSymbol}
            AND asset_class = ${resolvedAssetClass}
            AND mode = ${input.mode}
            AND strategy_name = ${input.strategy}
            AND close_reason = 'stop_hit'
            AND closed_at >= now() - make_interval(mins => ${_cooldownMin})
            -- B-XSTOCK-FEED-SANITY OBJ-7(ii), issue 943 -- A HOLLOW-BOOK STOP IS NOT ANTI-THESIS EVIDENCE.
            -- Issue 509 built this cooldown because a stop-out is evidence AGAINST the thesis. A stop
            -- taken on a book whose bid had fallen away is evidence about the FEED, not the thesis, so
            -- it must not hold the symbol out of the queue. ONLY A MEASURED HOLLOW RELAXES IT (Langston
            -- Step-2 condition C3): basis guard = the live frame was assessed at that instant;
            -- decision_price = the row's own exit-decision price judged against the archive. A
            -- minute_proxy label (clock-derived, base rate UNMEASURED, ~26 rows at deploy) NEVER relaxes
            -- an admission, and neither does market_state_predicate.
            -- NULL-SAFE BY CONSTRUCTION, and that is the whole risk here: exit_book_state is NULL on
            -- every pre-deploy row, and a bare NOT (col = 'hollow' AND ...) evaluates to NULL on those,
            -- which SQL treats as false: it would silently drop every unlabelled stop from the block and
            -- turn a narrow relaxation into a blanket one. COALESCE to '' keeps NULL rows BLOCKING,
            -- which is today's behaviour and the safe default.
            -- COUPLED, NOT INDEPENDENT: this relaxation ships ONLY alongside the both-sides entry gate
            -- (_evaluateOpenDepthGate, issue 992). Without it a hollow-closed symbol re-queues into the
            -- ask-only seam and straight back into the book that just closed it.
            -- (No backticks in this comment: it lives inside a tagged template literal, where a backtick
            --  terminates the string. That mistake broke the parse of this file once, 2026-09-03.)
            -- CLASS-GATED EXPLICITLY (Langston Step-4 CONDITION-2): this cooldown query runs for crypto
            -- too, and crypto invariance was resting entirely on the WRITE side never labelling a crypto
            -- row -- a property enforced in another file and fenced nowhere here. An unrelated future
            -- change that ever labels a crypto row would silently relax the crypto cooldown. Stated in
            -- the predicate instead, so this file carries its own guarantee.
            AND NOT (
              asset_class = 'xstock_spot'
              AND COALESCE(exit_book_state, '') = 'hollow'
              AND COALESCE(exit_book_state_basis, '') IN ('guard', 'decision_price')
            )
          ORDER BY closed_at DESC LIMIT 1`);
        const _lastStop = (r as any).rows?.[0]?.closed_at;
        if (_lastStop) {
          console.log(`[P19-B8.5][REENTRY_COOLDOWN] ${normalizedSymbol}/${input.strategy}: stopped out at ${_lastStop} — re-entry blocked for ${_cooldownMin}min post-stop (#509)`);
          observeEntryGateEvaluation(evaluation, 'rtb_refused', { reason: 'reentry_cooldown' });
          return null;
        }
      }
    } catch (cooldownErr) {
      console.warn(`[P19-B8.5][REENTRY_COOLDOWN] guard errored (queue proceeds — churn hygiene, not a safety gate):`, cooldownErr instanceof Error ? cooldownErr.message : cooldownErr);
    }

    // Phase 14.5: Persist routing and ranking metadata for auditability
    const enrichedMetadata = {
      ...(input.metadata || {}),
      sourcePool: input.sourcePool || undefined,
      signalType: input.signalType || 'QUANT',
      assetClass: resolvedAssetClass, // P19-B4a (A1.5): resolve-or-throw, no silent default
      // P19-B8.10 (OBJ-5b): the `?? finalScore` fallback is REMOVED — the retired
      // metric (#525 fence) was silently masquerading as the ranking score on every
      // row (the orchestrator never passes rankingScore). Absent stays absent; the
      // RTB display attaches its rank key at read time (getDisplayRankKey), and the
      // open table shows the promote-frozen rankAtPromote stamp.
      rankingScore: input.rankingScore,
      // ★ B-RANKING-COMPONENT-CAPTURE (#555, 2026-07-22): born-populated ranking components.
      // Without these, a row carries them in NEITHER store until its first refresh (~30s),
      // so `captureShadowPool` running on a pre-first-refresh row recorded NULLs even after
      // the read was re-pointed to metadata. Written HERE (metadata), never to the columns —
      // the columns are dropped by this batch, so populating them would resurrect the exact
      // two-location split-brain we are removing.
      //   • regimeWeight — honest state-at-admission (same lineage the refresh recomputes).
      //   • decayPenalty — `0` is the TRUE admission value, not a placeholder: the formula is
      //     λ × ageMinutes (see calculateDecayPenalty above), and a just-queued signal has
      //     age 0. The first refresh overwriting it is the value EVOLVING with age, not
      //     disagreeing with a fabricated seed.
      // ⚠️ hybridScore is DELIBERATELY ABSENT (Langston-ruled honest-null, carved out): its
      // admission source substitutes `confidence` via `?? extendedMetrics.confidence`
      // (signal-orchestrator.ts:1051) and BOTH refresh paths repeat the same fallback and
      // write it back — so a substituted confidence is indistinguishable from a real hybrid
      // score at every downstream point, including here. Capturing it would bake that
      // substitution into the calibration record. Removing the fallback changes ADMISSION
      // behaviour and is its own scoped item; absent stays absent until then.
      regimeWeight: input.regimeWeight,
      decayPenalty: input.decayPenalty,
      // B-PAPER-LANE-PROVENANCE (row 106, P4b): THIS birth's id. The row's own `signalId` is kept on a re-issue on purpose
      // (it keys refresh state and the ranker map, `storage.ts` upsert), while this metadata is REPLACED on a re-issue —
      // so this key names the birth that priced the row, and the engine's metadata spread carries it into the trade.
      // Written last so a caller-supplied metadata key cannot override it. No decision reads it.
      decisionSignalId: input.signalId,
    };

    // Insert new signal with pre-computed metrics from SQE
    // Directive 8.8.4-A3.R1: Store with normalized pair key
      // R9.3-C: expiresAt removed - lifecycle governed by SQE, not TTL
    const insertData: InsertRtbSignal = {
      mode: input.mode,
      signalId: input.signalId,
      symbol: normalizedSymbol,
      strategy: input.strategy as any,
      entryPrice: input.entryPrice.toString(),
      stopPrice: input.stopPrice.toString(),
      targetPrice: input.targetPrice?.toString(),
      quantity: input.quantity?.toString(),
      notional: input.notional?.toString(),
      confidence: input.confidence.toString(), // P19-B3b: deterministic confidence (NGC retired, Directive 12.3.3)
      riskScore: input.riskScore.toString(),
      expectedReturn: input.profitRate.toString(),
      // ★ B-RETIRED-SCORE-REMOVAL (#558, A1): finalScore column write REMOVED (column is now
      // nullable; dropped in Phase B). Ranking is the live r_multiple key, not this stored score.
      // P19-B3b: removed dead `ngc:` write — rtb_signals has NO ngc column (NGC
      // retired; the column was dropped). The write targeted a nonexistent column
      // (suppressed TS2353 in baseline). `confidence` captures the metric.
      currentPrice: input.currentPrice?.toString(), // Directive 8.8.4-C.14.A
      // B.1.5 (2026-05-30, pre-audit §5.2 Row-8): for xstock_spot the input's
      // `volume24h` is the UNDERLYING equity's share volume, not the token's —
      // a landmine for any future RTB-vs-volume admission/ranking wiring.
      // Skip-write null for xstock so the column is explicitly empty rather
      // than carrying a misleading value. Crypto path unchanged.
      volume24h: input.assetClass === 'xstock_spot' ? null : input.volume24h?.toString(), // Directive 8.8.4-C.14.A

      status: 'active', // Directive 8.8.4-A3.R8: Use 'active' for new signals pending first refresh
      queuedAt: now,
      // R9.3-C: expiresAt omitted - field is now optional
      blockReason: 'SQE_QUALIFIED', // Mark as SQE-qualified, not capacity-blocked
      metadata: enrichedMetadata as any,
      // B79.0n.RTB (2026-05-27, Phase 1 dual-write): populate first-class
      // asset_class column alongside metadata.assetClass. P19-B4a (A1.5): uses the
      // resolve-from-symbol-OR-THROW result computed above — no silent crypto_spot
      // default (CLAUDE.md §10). This is the column the A4 Phase-4 SET NOT NULL guards.
      assetClass: resolvedAssetClass,
      // reorg-B3 (#233): persist the at-queue Net-Expectancy EV inputs to the typed columns (NOT
      // metadata) so the open-gate reads the routing-time FX5 survivor snapshot directly. NULL-safe:
      // the input scalars are number|null|undefined → write NULL when absent. For crypto these come
      // from the FX5 pool entry; for xstock_spot the symbol is not in the crypto FX5 pool so both
      // are NULL → kernel documented defaults (an xstock-native EV-input source is future work, not
      // this batch — the columns are class-agnostic per D1, only the crypto source is wired here).
      diAtQueue: input.diAtQueue != null ? input.diAtQueue.toString() : null,
      dbsScoreAtQueue: input.dbsScoreAtQueue != null ? input.dbsScoreAtQueue.toString() : null,
      // P19-B7.2: persist the best-of-both maker/taker snapshot to the typed
      // rtb_signals columns (class-agnostic per D1 — both classes share the
      // decision). chosenNetEv is what the [11.8B] open-gate + B7.1 ranker read.
      chosenEntryMode: input.chosenEntryMode,
      entryFillPolicy: input.entryFillPolicy,
      chosenNetEv: input.chosenNetEv.toString(),
      takerNetEv: input.takerNetEv != null ? input.takerNetEv.toString() : null,
      makerNetEvAdjusted: input.makerNetEvAdjusted != null ? input.makerNetEvAdjusted.toString() : null,
    };

    // Directive 8.8.4-A3.R8: Log trace event for new signal insertion
    this.logRtbTrace(input.mode, normalizedSymbol, input.strategy, 'none', 'active', 'insertion'); // a new row: no prior status

    // Phase 8.8.4-C.13.B: Use upsert to prevent duplicate key errors
    observeEntryGateEvaluation(evaluation, 'upsert_attempt');
    let signal: RtbSignal;
    try {
      signal = await storage.upsertRtbSignal(insertData);
    } catch (error) {
      if (evaluation) {
        const sqlState = classifyEntryGateUpsertError(error);
        observeEntryGateEvaluation(evaluation, sqlState ? 'upsert_failed' : 'upsert_unconfirmed', { sqlState });
      }
      throw error;
    }
    if (evaluation) {
      if (signal?.id) {
        observeEntryGateEvaluation(evaluation, 'upsert_committed', {
          rowId: signal.id, mode: signal.mode, assetClass: signal.assetClass ?? undefined,
          strategy: signal.strategy, storedSymbol: signal.symbol,
        });
      } else {
        observeEntryGateEvaluation(evaluation, 'upsert_unconfirmed', { reason: 'missing_returned_row' });
      }
    }

    // P19-B8.5 (SWITCH-ON fix, found live 2026-07-15): warm the Kraken WS book at
    // QUEUE time for crypto. The [11.8B→#295] depth gate requires a live two-sided
    // mini-book BEFORE a position can open, but the only new-symbol subscription was
    // i8cSubscribeNewTrade AFTER trade creation — a strict ordering inversion: any
    // symbol not already subscribed (not an open position, not a broadcast staple)
    // fails DEPTH_GATE no_book on every promotion, forever (observed live: SYN/USD
    // organic + TRX/USD exploration both died there). The RTB queue IS the candidate
    // set for opens, and first promotion eligibility is ≥1 refresh (~30s) away — so
    // subscribing here gives the gate a warm book by the time it asks. Deduped via
    // the adapter's own live subscription state (getSubscribedSymbols — reconnect
    // clears it, so a post-reconnect re-queue re-subscribes correctly); xstock_spot
    // reads depth from the DB ticker snapshots instead (no WS book to warm);
    // fire-and-forget, never throws into the queue path.
    if (resolvedAssetClass === 'crypto_spot') {
      try {
        const { krakenWebSocketAdapter } = await import('../../exchanges/kraken/kraken-websocket-adapter.js');
        // #1222 OBJ-5: record the intent even when already subscribed, so a reconnect restores it (F-3).
        krakenWebSocketAdapter.addIntentReason(resolvedAssetClass, normalizedSymbol, `rtb:${input.mode}`); // P13: class carried
        if (!krakenWebSocketAdapter.getSubscribedSymbols().includes(normalizedSymbol)) {
          krakenWebSocketAdapter.i8cSubscribeNewTrade(resolvedAssetClass, normalizedSymbol, 'rtb_queued');
        }
      } catch (subErr) {
        console.warn(`[P19-B8.5][RTB_BOOK_WARM] queue-time book subscribe failed for ${normalizedSymbol} (open will depth-gate on no_book until subscribed):`, subErr instanceof Error ? subErr.message : subErr);
      }
    }

    // A3.R9.0: Record queue add for performance metrics
    performanceMonitor.recordQueueAdd(1);
    
    // Directive 8.8.4-A3.R9.0.D: Trace RTB queue insertion
    diagnosticTrace.traceRTB(
      normalizedSymbol,
      input.strategy,
      true, // inserted
      { mode: input.mode, signalId: input.signalId }
    );


    // Get current pool size for warm-up tracking
    const poolSize = await this.getPoolSize(input.mode);

    console.log(`[8.8.4-C.5][RTB_INSERT] ${normalizedSymbol}/${input.strategy}: FinalScore=${(input.finalScore).toFixed?.(4) || '0'}, confidence=${input.confidence.toFixed(4)}, poolSize=${poolSize}`);
    
    // Directive 8.8.4-A3.R9.3-D: Simplified TCL - always check threshold on enqueue
    // Global barrier removed per R9.3-A (per-signal refresh model)
    await tclWatchdog.checkSignalThresholdLive(input.mode);
    observeEntryGateEvaluation(evaluation, 'rtb_returned');
    
    return signal;
  }

  /**
   * Phase 8.8.4-C.5: Get the current pool size for a mode
   * Directive 8.8.4-A3.R8: the queue's two live statuses, active and reconfirmed (row 59g)
   * @returns Number of signals in RTB queue
   */
  async getPoolSize(mode: TradingMode): Promise<number> {
    const signals = await this.getQueuedSignals(mode);
    return signals.length;
  }

  /**
   * Phase 8.8.4-C.5 + C.6: Check if TCL (Trading Capacity Limit) is active
   * TCL activates when:
   * - Pool has accumulated ≥100 signals (normal activation), OR
   * - 5 minutes have passed since engine start (failsafe activation)
   * 
   * @param mode - Trading mode to check
   * @returns true if TCL is active
   */
  async isTCLActive(mode: TradingMode): Promise<boolean> {
    const poolSize = await this.getPoolSize(mode);
    const tclWarmupThreshold = getTclWarmupThreshold();

    // Normal activation: ≥threshold signals
    if (poolSize >= tclWarmupThreshold) {
      console.log(`[8.8.4-C.5][TCL_ACTIVATE] mode=${mode}, poolSize=${poolSize} >= ${tclWarmupThreshold}, TCL is active`);
      return true;
    }

    // Phase 8.8.4-C.6: Check 5-minute failsafe
    const engineStartTime = this.engineStartTimes.get(mode);
    if (engineStartTime) {
      const elapsedMs = Date.now() - engineStartTime;
      if (elapsedMs >= TCL_FAILSAFE_MS) {
        // Failsafe triggered
        if (!this.tclFailsafeTriggered.get(mode)) {
          this.tclFailsafeTriggered.set(mode, true);
          console.log(`[8.8.4-C.6][TCL_FALLBACK_TRIGGER] mode=${mode}, elapsed=${(elapsedMs/1000).toFixed(0)}s >= 300s, activating TCL via failsafe`);
        }
        console.log(`[8.8.4-C.6][TCL_FALLBACK_ACTIVATE] mode=${mode}, poolSize=${poolSize}, TCL active via 5-minute failsafe`);
        return true;
      } else {
        const remainingMs = TCL_FAILSAFE_MS - elapsedMs;
        console.log(`[8.8.4-C.5][TCL_WARMUP] mode=${mode}, poolSize=${poolSize}/${tclWarmupThreshold}, failsafe in ${(remainingMs/1000).toFixed(0)}s`);
      }
    } else {
      console.log(`[8.8.4-C.5][TCL_WARMUP] mode=${mode}, poolSize=${poolSize}/${tclWarmupThreshold}, TCL not yet active (no engine start time)`);
    }
    
    return false;
  }

  /**
   * Phase 8.8.4-C.5 + C.6: Get TCL warm-up status
   * @returns Object with pool size, threshold, active status, and failsafe info
   */
  async getTCLStatus(mode: TradingMode): Promise<{
    poolSize: number;
    threshold: number;
    isActive: boolean;
    progressPercent: number;
    failsafeEnabled: boolean;
    failsafeTriggered: boolean;
    failsafeRemainingMs: number | null;
  }> {
    const poolSize = await this.getPoolSize(mode);
    const engineStartTime = this.engineStartTimes.get(mode);
    const failsafeTriggered = this.tclFailsafeTriggered.get(mode) || false;
    
    let failsafeRemainingMs: number | null = null;
    let isActiveViaFailsafe = false;
    
    if (engineStartTime) {
      const elapsedMs = Date.now() - engineStartTime;
      if (elapsedMs >= TCL_FAILSAFE_MS) {
        isActiveViaFailsafe = true;
        failsafeRemainingMs = 0;
      } else {
        failsafeRemainingMs = TCL_FAILSAFE_MS - elapsedMs;
      }
    }
    
    const tclWarmupThreshold = getTclWarmupThreshold();
    const isActiveViaThreshold = poolSize >= tclWarmupThreshold;
    const isActive = isActiveViaThreshold || isActiveViaFailsafe;
    const progressPercent = Math.min(100, (poolSize / tclWarmupThreshold) * 100);

    return {
      poolSize,
      threshold: tclWarmupThreshold,
      isActive,
      progressPercent: Math.round(progressPercent * 10) / 10,
      failsafeEnabled: engineStartTime !== undefined,
      failsafeTriggered,
      failsafeRemainingMs,
    };
  }
}

export const readyToBuyService = new ReadyToBuyService();
