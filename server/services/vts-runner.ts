import { krakenWebSocketAdapter } from '../exchanges/kraken/kraken-websocket-adapter.js';
// B-PRICE-SIDE-BY-JOB (plan row 3n) — the level basis, SHADOW arm. This is the SECOND
// level-setting hand-off (census §9 W-1); wiring only the orchestrator would leave the
// LEARNING population on the smoothed mid while every active-path check read as fixed.
import { recordSideAgeAttempt } from '../core/calculations/level-basis.js';
// Row `8c`: the level-build ceilings are DB-governed (`level_basis.level_build_*`).
import { readCryptoLevelBuildKnobs } from '../core/trading/level-build-config.js';
// Row `8c` P1: D3's ladder replaces the direct book-only assessment. `buildLevelBasis` is no
// longer imported here — `selectTouchPrice` calls it internally, once per rung.
import { selectTouchPrice, recordTouchSelection, tickerLegFromCachedQuote } from '../core/calculations/touch-price.js';
/**
 * ══════════════════════════════════════════════════════════════════════════════
 * 🔒 LOCKED MODULE — Directive 11.0E.1 (Upgraded from 8.8.4-M5C)
 * ══════════════════════════════════════════════════════════════════════════════
 * VTS Runner - Autonomous Virtual Trading Simulator (Phase 10 Modernized)
 * 
 * Purpose: Runs autonomous virtual trade simulation independent of live trading.
 * Sources data from Ideal Pool and calculates pair-level market regimes.
 * 
 * Directive 11.0E.1 Features:
 * - Phase-10 canonical math (finalScore, hybridScore, regimeWeight, decayPenalty)
 * - Per-pair regime calculation (TREND_FRIENDLY_STABLE, HIGH_VOLATILITY_UNSTABLE, etc.)
 * - Regime → Strategy mapping with signalType selection
 * - 100-pair Ideal Pool integration
 * - ITEM-4 O1 (2026-06-09): standalone always-on — runs INDEPENDENT of
 *   tradingActive (the automatic-stop coupling was removed; lifecycle is
 *   VTS's own start/stop only, with re-entrancy/overlap/containment guards)
 * - Generates virtual trades for Telemetry + Predictive Learning
 * 
 * Legacy Features (Preserved):
 * - Autonomous signal generation when passiveLearning=true
 * - 60-second simulation loop
 * - Trade recording to /data/vts_trades_<timestamp>.json
 * 
 * Schema: v1.6.6
 * Governance: M45, M46, M47, M48, M49
 * 
 * DO NOT MODIFY without architectural review.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { vtsService, type VirtualSignal } from './vts-service.js';
import { asValidAssetClass, resolveAssetClass, safeResolveAssetClass, type AssetClass } from '../../shared/asset-classes.js';
import { assetSymbolKey } from '../markets/asset-symbol-key.js';
import { recordSyncSpan, syncSpanStart } from './scan-stall-instrument.js';
import { ScanYielder } from './scan-yield.js';
// B72 (2026-05-05): VTS runner caps + cooldowns from module='vts_runner'.
import { getCachedNumberRequired, getCachedConstant, GLOBAL_KEY } from './module-constants-service.js';
import { readStrongTrendGeometryOverride } from './strong-trend-geometry.js';
// Directive 11.8B-A2: Import canonical Net EV kernel for VTS profitability decisions
// Note: isSignalProfitable is retained as a regime-aware ROI pre-filter (not EV math)
import { isSignalProfitable, getROIDetails, getDynamicROIThreshold, getPerClassTargetGate } from '../core/calculations/expectancy.js';
// reorg-B2 (Piece A): shared central target-floor normalizer (applied at the VTS convergence point).
import { GLOBAL_CONSTANTS } from '../strategies/strategy-helpers.js';
import { evaluateGridForTagging } from '../core/calculations/venue-price-grid.js';
import { KERNEL_DEFAULT_DI } from '../core/calculations/net-expectancy-kernel.js';
import { resolveVenueGrid } from '../markets/venue-grid-resolver.js';
import { normalizeAndGateTarget } from '../core/calculations/signal-target-normalizer.js';
import { getPredictiveConfidence } from '../core/utils/score-calculator.js';
import { logSkippedSignal } from '../core/logging/skipped-signals-logger.js';
import { loadCalibration, applyCalibration, type CalibrationCoefficients } from '../utils/calibration.js';
import { priceCache, type CachedPrice, type CacheBucketType } from './price-cache.js';
/** Trailing window for the feed-liveness symbol count. Recorded beside every count. */
const FEED_LIVENESS_WINDOW_MS = 60_000;
// B65.2: centralized exit-decision primitive (stale / timeout / stop / target / trailing)
import { evaluateTECExit } from './tec-evaluator.js';
// B65.2-HF2 (2026-04-23): ML dashboard needs trailing-engine state for VTS
// open trades (tradeMode, latch flags, ratcheted stop).
import { getTrailingState as getTECState } from './trailing-exit-controller.js';
import { systemConfigService } from './system-config.js';
import { activeFilterPool } from './active-filter-pool.js';
// Batch 19C import removed by 19G HF1 Item 4: PATTERN_POOL_STRATEGIES no longer used
// Pattern pool pairs now use scanPatterns() detection to drive strategy selection (mirrors active trading path)
// Batch 19G: Hybrid confluence buffer for VTS — same mechanism as signal-orchestrator
import { hybridConfluenceBuffer, type BufferedPatternSignal } from './hybrid-confluence-buffer.js';
// Batch 19G Fix 5: Shared hybrid compatibility registry (single source of truth)
import { findHybridMatch as findVTSHybridMatch } from '../config/hybrid-compatibility-registry.js';
import { getTelemetryAggregator } from './telemetry-aggregator.js';
import { fx5Scanner, type ScanBatchPair } from './fx5-scanner.js';
import { KrakenService } from '../exchanges/kraken/kraken.js';
// Batch 18: OHLC cache (5-min TTL) eliminates redundant per-symbol OHLC fetches
import { ohlcCache } from './ohlc-cache.js';
import { toOHLCSeries, ohlcSeriesAsDetectBars } from './ohlc-bars.js'; // B-ORCH-BAR-TIME (row 99c)
import { computeStrategyWeights, getWeightSync } from '../utils/strategyWeights.js';
import { computeExposureBias, getExposureMultiplierSync } from '../utils/strategyBias.js';
import { getCachedCostMetrics, computeNetGeometry, getFrictionForAssetClass, computePairFrictionIndex } from '../core/math/cost-model.js';
// P19-B7.2b (OBJ-A): the SHARED maker/taker best-of-both entry decision (same pure
// function the active path calls — F6) + its per-class DB-governed haircut resolver.
// The VTS calls it before its Net-EV gate, then overlays the configured fill policy.
import { applyMakerTakerFillPolicy, decideMakerTaker, entryUrgencyClassForFamily, type FillPolicy } from '../core/math/maker-taker-decision.js';
import { resolveFillPolicy, resolveMakerTakerHaircut, resolveMakerMaxPendingMs, resolveTwinEnabled } from './maker-taker-config.js';
// P19-B7.2c: the shared PURE pending-maker fill/drop decision (paper+VTS parity — R2).
import { evaluatePendingMaker, makerFillPrice, isMarketableAtPlacement, planTwin } from '../core/trading/pending-maker-logic.js';
import { bookVtsExit, exitWalkRecord, type VtsBookingArm, type VtsExitDepth, type VtsExitWalkRecord } from '../core/trading/vts-exit-booking.js';
import { resolveFillDepthGateConfig } from './execution/depth-gate-config.js'; // KD-19 P5: paper's beyond-depth penalty, per class
import { statedSize } from './price-cache.js'; // KD-19 P5: a stated size is finite and > 0
import {
  anyVtsExitCount, countersFor, countUnpricedArm, countVtsExitWalk, formatVtsExitCounters, newVtsExitCounters, resetVtsExitCounters,
} from '../core/trading/vts-exit-counters.js';
import { composeVtsLegFriction, entryPriceBasisFor, recomposeVtsCloseFriction, vtsSpreadShareByLeg, vtsSlippageShareByLeg, vtsFeeByLeg, type EntryPriceBasis, type VtsFrictionBasis } from '../core/trading/vts-friction.js';
import { noteVtsCloseFriction, vtsFrictionSinceBoot } from './vts-friction-ledger.js';
import { stepNoTriggerStreak, type NoTriggerStreak } from '../core/trading/vts-no-trigger-streak.js';
import { refuseTakerBooking, bookedQuantity } from '../core/trading/entry-booking.js';
import { entryWindowRefusalAt } from '../core/trading/entry-window.js'; // B-ENTRY-GATE (#1224) P3v
import { addTwinOutcomes, bookingRefusalGate, type TwinOutcomeKey, type VtsBookingRefusalFixed, type VtsBookingRefusalReason } from '../core/trading/vts-booking-refusal.js'; // #1130 P1-P2
import { XsVtsInstrument, parseQuoteNumber, type XsQuoteRow } from '../asset_classes/xstock_spot/vts-xs-instrument.js';
import { readXstockSigmaCacheConfig } from '../asset_classes/xstock_spot/mark-staleness-config.js';
import { selectExitTrigger, exitTriggerClass, type ExitTriggerRefusal } from '../core/trading/exit-trigger.js';
import { selectVtsXstockExitBid, selectVtsXstockEntryAsk, vtsXstockSideSize } from '../asset_classes/xstock_spot/vts-xs-select.js';
import { ensureSigmaFresh } from '../asset_classes/xstock_spot/sigma-rate-cache.js';
import { markDecided, onCrossing, onMemberReason, isStandingMember, ensureVtsRailIndex, runVtsRailSweep, onUnpricedClose, onShadowUnpriced, productionVtsRailDeps, type VtsRailDeps } from './vts-rail-reporting.js';
import { isInXstockWeekendClose, isXstockVenueTransitionPause, isXstockRailPagingTime } from '../asset_classes/xstock_spot/market-hours.js';

/**
 * B-XSTOCK-BID-TRIGGER-RELAND increment C (row 2, objective 7, pre-audit C-P4) — THE VENUE-TRANSITION PAUSE IN THE VTS.
 * Kyle 2026-10-09: the VTS gets the same xStock fill and exit realism as paper (not the SQE). Inside a pause an xStock
 * trade in either lane is skipped for the pass (exactly like the weekend skip: no exit look, no pending maker fill, no
 * drop) and no new xStock trade opens. ⛔ Never counted as a VTS no-decision (`3n.q3`) and never an alert: a deliberate
 * fidelity deviation, recorded by these counters and one summary line per pause window.
 */
// ⛔ PER-WINDOW, PRINTED AT THE WINDOW'S END (Langston Step 4 C3 (iii)): a line at the window's START can only report the
// windows before it, so the current window's VTS cost would be printed nowhere. `win` resets at each window; `cum` is since
// process start (a restart zeroes both — the last window before a restart is reported only if a pass runs after it).
const _vtsVenuePause = {
  win: { realSkips: 0, shadowSkips: 0, opensRefused: 0, shadowOpensRefused: 0 },
  cum: { realSkips: 0, shadowSkips: 0, opensRefused: 0, shadowOpensRefused: 0 },
  windowKey: '',
};
type VtsPauseCounter = keyof typeof _vtsVenuePause.win;
function _vtsVenuePauseCount(k: VtsPauseCounter): void { _vtsVenuePause.win[k]++; _vtsVenuePause.cum[k]++; }
function _vtsVenuePauseNow(nowMs: number): string | null {
  const vp = isXstockVenueTransitionPause(new Date(nowMs));
  const key = vp.paused ? `${vp.window}@${new Date(nowMs).toISOString().slice(0, 13)}` : '';
  if (key !== _vtsVenuePause.windowKey) {
    if (_vtsVenuePause.windowKey !== '') {
      const w = _vtsVenuePause.win;
      console.warn(
        `[B-XSTOCK-BID-TRIGGER-RELAND][VTS_VENUE_PAUSE] END window=${_vtsVenuePause.windowKey} realSkips=${w.realSkips} ` +
        `shadowSkips=${w.shadowSkips} opensRefused=${w.opensRefused} shadowOpensRefused=${w.shadowOpensRefused} ` +
        `sinceStart realSkips=${_vtsVenuePause.cum.realSkips} shadowSkips=${_vtsVenuePause.cum.shadowSkips} ` +
        `opensRefused=${_vtsVenuePause.cum.opensRefused} shadowOpensRefused=${_vtsVenuePause.cum.shadowOpensRefused}`,
      );
      _vtsVenuePause.win = { realSkips: 0, shadowSkips: 0, opensRefused: 0, shadowOpensRefused: 0 };
    }
    _vtsVenuePause.windowKey = key;
    if (key !== '') console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][VTS_VENUE_PAUSE] START window=${key} — xStock VTS looks and opens suspended`);
  }
  return vp.paused ? vp.window : null;
}
/** Test seam: drive the window bookkeeping at a chosen instant (production calls it from the passes and the opens). */
export function _vtsVenuePauseNowForTest(nowMs: number): string | null { return _vtsVenuePauseNow(nowMs); }
/** Test seam: count as a pass or an open would. */
export function _vtsVenuePauseCountForTest(k: VtsPauseCounter): void { _vtsVenuePauseCount(k); }
/** Test seam: the counters as they stand (the END line is the production reader). */
export function _vtsVenuePauseCountersForTest(): { win: Record<VtsPauseCounter, number>; cum: Record<VtsPauseCounter, number>; windowKey: string } {
  return { win: { ..._vtsVenuePause.win }, cum: { ..._vtsVenuePause.cum }, windowKey: _vtsVenuePause.windowKey };
}
import {
  selectCryptoTouch,
  transactableSide,
  VTS_EXIT_TOUCH_MAX_AGE_MS,
  VTS_EXIT_TOUCH_MAX_SPREAD_FRACTION,
  ENTRY_LEG_NO_SPREAD_CEILING,
} from '../core/trading/crypto-touch.js';
import { compareLatestSessions, savePaperSessionTrades, getPaperSessionTrades } from './vts-live-comparison-audit.js';
import { SCORE_WEIGHTS } from '../config/score-weights.config.js';
import { calculatePairRegime, getRegimeWeight, calculateRegimeScore, getNormalizedRegimeWithDetails } from '../core/metrics/market-regime.js';
// Phase 13: Market Context Engine for centralized indicator + regime computation
import { getMarketContextEngine } from './market-context-engine.js';
// B-XSTOCK-ATR-RECORD (KD-165): the one helper that builds the exit ATR record.
import { buildAtrAtExitRecord } from './atr-record.js';
// Phase 14 HF6: StrategyEngine for strategy-specific detect functions
import { StrategyEngine, type StrategySignal, stampMaxHoldingMs } from './strategy-engine.js';
import type { PatternInput, GateDisposition } from '../strategies/strategy-helpers.js';
import { recordNormalizerAtr } from '../strategies/guard-eval-tracker.js'; // #371
// Phase 14 HF6: Global friction/DBS getters for trade context dimensions
import { getGlobalFriction, getLastGlobalDBSCategory, getLastGlobalDBSScore } from './market-indicators.js';
// Phase 14: Real score calculator replaces simulation stubs
import { computeRealHybridScore, computeRealDecayPenalty } from '../core/utils/vts-real-score.js';
// Phase 15b B61: DBS telemetry emitter (observational, feature-flagged, no behavior change)
import { emitConsumerTelemetry } from './phase15b-dbs-telemetry.js';
import {
  CANONICAL_REGIME_STRATEGY_MAP as REGIME_STRATEGY_MAP,
  REGIMES,
  selectContextAwareStrategy,
  symbolToHash,
  getRegimeRiskMultiplier,
  getStrategiesForRegime,
  normalizeStrategy,
  normalizePatternToCanonical,
  STRATEGY_FAMILY_MAP,
  type CanonicalRegimeType as MarketRegimeType,
  type CanonicalSignalType,
  type CanonicalPatternType,
  type StrategyDefinition
} from '../config/canonical-regime-strategy-map.js';
import type { OHLCData } from '../types/market-regime.types';
import type { VTSCycleMetrics } from '../types/virtual-trade.interface';
import { scanPatterns } from './pattern-recognizer.js';
import type { PatternType } from '../types';
import { normalizeToInternalSymbol, getSymbolMappingDetails } from '../markets/kraken-symbol-resolver.js';

// ⛔ `8a-P3` — VTS crypto touch readers (read FRESH from the cache, never from `priceDataMap`, which drops every stamp
// and would refuse `age_unknown` on every look — Langston r3 FINDING-2) and per-pass counters, emitted once per
// resolve pass as `[8a-P3][VTS_TOUCH]` with denominators beside numerators, then reset.
// `B-RTB-REFRESH-LIVE-PRICE` (Langston C8): the readers are the ONE shared object — this lane's copy was identical in content.
import { CRYPTO_TOUCH_READERS as VTS_CRYPTO_TOUCH_READERS } from './execution/crypto-touch-readers.js';
const _vtsTouch = {
  entryFillLooks: 0,
  entryFillRefusedFirstLook: 0,
  entryFillRefusedSteady: 0,
  // Row 2 increment B (P3/P7) — xStock size: a rest fill REFUSED because the touched ask could not hold our size (or did
  // not say), and a stop/target that FIRED on a short or unknown bid (an exit is never blocked on size).
  xsRestSizeShort: 0,
  xsRestSizeUnknown: 0,
  xsExitFiredSizeShort: 0,
  xsExitFiredSizeUnknown: 0,
};
// ⛔ `3n.q3` P7 (Langston C1): the EXIT counters are keyed per asset class (`vts-exit-counters.ts` says why). The entry-fill
// counters above stay crypto-only because the entry-fill guard is crypto-only.
const _vtsExitByClass = newVtsExitCounters();
const _vtsEntryFillLooked = new Set<string>();
// ⛔⛔ `8a-P3` (Langston Step-4 BLOCKER-1) — THE PER-TRADE REFUSAL RAIL. A pooled per-pass total cannot tell one trade
// starved for hours from many trades refusing once, and on VTS a refusal is NOT conservative: a skip advances no
// high-water mark, latch or rung, so a starving trade gets no decision until the max-hold valve and then books a timeout
// AT THE MARK when it may have hit its stop long before — a wrong outcome inside the post-epoch corpus.
// KEYED ON THE TRADE ID (a symbol key false-fires on the next trade in that symbol). The streak's START is recorded and
// the alert fires ONCE per streak — a TIME threshold, not a count, because VTS passes are not a fixed tick and a count
// would mean a different window on every deploy.
// THRESHOLD: 10 min is more than 6x the 90,000 ms sides ceiling. A healthy feed cannot produce it: any refusal already
// means the sides are older than 90 s (a `vtsSimulation` pass overrun), and 10 min means about six consecutive passes
// delivered nothing usable — or the symbol never received real sides (a bid equal to the ask refuses as a synthetic book).
const VTS_NO_TRIGGER_ALERT_AFTER_MS = 10 * 60_000;
// ⛔ r3 (Langston Step-4 r2 BLOCKER-1): ONE streak over EVERY no-decision reason — `no_transactable_side` AND
// `no_usable_mark` (the evaluator's could-not-look arms). The harm is identical for both (no HWM, no latch, no rung, then a
// timeout at the mark), and clearing on the other reason let a feed that flaps between them reset the clock forever.
// It clears ONLY on a real decision (`noDecisionReason === undefined`). The last reason rides into the alert body.
const _vtsNoTriggerStreak = new Map<string, NoTriggerStreak>();
// Row 2 increment (4a), objective 12 (Coltrane Step 4 BLOCKER-3): the most recent refusal reason per open trade, per lane.
// Kept apart from the streak, which a decision clears — an unpriced max-hold close is itself a decision, so the streak no
// longer holds the reason at the close. Pruned with the streak; deleted at the close that reads it.
const _vtsLastRefusal = new Map<string, string>();
const _vtsShadowLastRefusal = new Map<string, string>();
// Row 2 increment (4a): the rail's reporting dependencies, resolved once (production alert file, DB, cohort verdict).
// `null` on failure — the rail then logs and the decision path carries on unchanged (fail-open for the PAGE only).
let _vtsRailDepsP: Promise<VtsRailDeps | null> | null = null;
function vtsRailDeps(): Promise<VtsRailDeps | null> {
  if (!_vtsRailDepsP) _vtsRailDepsP = productionVtsRailDeps().catch((err) => {
    console.error('[VTS_RAIL][DEPS_UNAVAILABLE]', err instanceof Error ? err.message : err); _vtsRailDepsP = null; return null;
  });
  return _vtsRailDepsP;
}
// The shadow lane's floor (BLOCKER-1): one count, not a streak, so its starvation is visible without pooling into the real lane.
// `3n.q3` P7: per asset class, as on the real lane — it counted crypto only, so every xStock unpriced close would read 0.
const _vtsShadowByClass = newVtsExitCounters();
// `8a-P4c` increment 1 — the VTS xStock decision-quote instrument, one per lane. TELEMETRY ONLY: nothing reads it to
// decide; every xStock decision still reads `last`. Pre-registration: `Scope Files/B_PRICE_SIDE_BY_JOB_8A_P4C_AUDIT_AND_PLAN.md` §B4.
const _xsVtsInstrument = new XsVtsInstrument('vts');
const _xsShadowInstrument = new XsVtsInstrument('shadow');

// `8a-P4c` increment 3 — the VTS xStock side selectors (exit BID, entry ASK) live in `vts-xs-select.ts`, shared with the
// xStock evaluator so every VTS xStock leg is judged by one rule.
// `8a-P4c` 3a-ii (P14, J7): the close-time friction counters + refusal alert live in `vts-friction-ledger.ts`.

/** Kicks the SHARED σ cache for a lane's open xStock symbols — non-blocking, the same config paper uses. A cold knob or a
 *  failing refresh can only let σ age out, which floors the ceiling (fail-closed, as on paper). The cache's own in-flight
 *  and due-gating bound the fan-out to the union of open symbols once per refresh period; what a kick ENQUEUED is logged
 *  whenever it is non-zero, so the width of a cold tick is a measured number (Langston Step-4 nit, `5c2e53a2` context). */
function kickVtsXstockSigma(lane: 'vts' | 'shadow', symbols: Iterable<string>): void {
  const list = Array.from(symbols);
  if (list.length === 0) return;
  try {
    const k = ensureSigmaFresh(list, readXstockSigmaCacheConfig());
    if (k.enqueued > 0 || k.classwide) {
      console.warn(`[8a-P4c][VTS_XS_SIGMA] lane=${lane} enqueued=${k.enqueued} classwide=${k.classwide} of openSymbols=${list.length}`);
    }
  } catch (err) {
    console.warn('[8a-P4c][VTS_XS_SIGMA] refresh kick skipped (knobs cold — xStock exits will floor):', err instanceof Error ? err.message : err);
  }
}
// HF9: applyGovernance removed (dead import — governance gate moved to SQE)
import { isStrategyEligible, logGovernanceBlock, getPreScoreExclusionStats } from '../core/governance/strategy-eligibility.js';
import { getStrategyDependency, type RegimeStability } from '../config/strategy-governance.js';
import { computeGlobalStability } from '../core/governance/regime-stability.js';
import { computeRankingScore, normalizeNetReturn } from '../config/ranking-weights.js';
// B-NEW-20 (2026-05-13): db + sql for xstock exit-side price-fetch from
// xstock_spot_ticker_snap. Without these imports, the B79.0m.b2 xstock leg
// of resolveOpenVirtualTrades threw `ReferenceError: db is not defined`
// every minute — silently caught by the try/catch — leaving every xstock
// open trade with currentPrice=null and never able to evaluate target/stop.
import { db } from '../db.js';
import { sql } from 'drizzle-orm';
import '../core/governance/governance-persistence.js'; // Batch 46: Auto-persist/rehydrate governance state
import { logSkippedSignal as logGovernanceSkippedSignal } from '../core/logging/skipped-signals-logger.js';
// B67.0 — Factor ablation framework: emit hook for replay-ablation telemetry
import { emitAblationRecord } from './factor-ablation-emitter.js';
// B76 — Two-pass stash-then-build dispatch
import { buildAllAlternates, finalizeChainConfidence, chainRefusalModulators, type ChainRefusal, type FactorAlternateInput } from './factor-ablation-builders.js';
// B67.2 — phase preference application
import { applyPhasePreference, regimePhaseStore } from '../core/metrics/regime-phase.js';
// B67.4 cheap-tier bundle (2026-05-01)
import {
  outcomeFeedbackStore,
  computeOutcomeFeedbackFactor,
} from '../core/metrics/outcome-feedback-store.js';
import {
  computeFreshnessFactor,
} from '../core/metrics/regime-age-factor.js';
// B68.2 (2026-05-02): volume regime as second confidence dimension
import {
  computeVolumeRegime,
} from '../core/metrics/volume-regime.js';
// B68.3 (2026-05-02): pair correlation as third orthogonal confidence dimension
import {
  computePairCorrelation,
  resolveCorrelationInputs,
} from '../core/metrics/pair-correlation.js';
// B-VTS-REPLAY-GAPS (P-4.1): every pair-correlation skip is counted (S3, S4, S5 below).
import { recordCorrelationSkip } from './correlation-skip-recorder.js';
// B68.1 (2026-05-03): multi-TF agreement as 7th and final B68.x chain modulator.
import {
  computeMultiTfAgreement,
} from '../core/metrics/multi-tf-agreement.js';
// B67.3 — Per-underlying position cap (VTS-mirror admission gate)
import { checkPerUnderlyingCap, formatDecisionLog, assignCohortHash, classifyPerUnderlyingCapFailure } from './per-underlying-cap.js';
import { INTERIM_NO_POSTURE_MODE, type StrategyMode } from '../core/governance/strategy-modes.js';
import fs from 'fs/promises';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';

/**
 * P19-B6.5d (OBJ-5 passive rule): VTS/telemetry sites must NEVER silently default an
 * unclassifiable symbol to crypto_spot — a silent mislabel poisons per-class training
 * data. This resolves the class and, on the (pathological) null, LOGS the mislabel +
 * returns crypto_spot so the passive sim/telemetry stays fail-soft but the mislabel is
 * DETECTABLE. (safeResolveAssetClass already bumps the central classify-fall-through
 * counter on null; this adds the per-site visibility OBJ-5 requires.)
 */
function vtsResolveClassOrLoggedDefault(symbol: string): AssetClass {
  const c = safeResolveAssetClass(symbol, 'kraken');
  if (c !== null) return c;
  console.warn(`[P19-B6.5d][VTS] ${symbol} unclassifiable — telemetry labeled crypto_spot (logged passive default, not silent)`);
  return 'crypto_spot';
}

// Phase 14 HF6: Strategy call settings (same defaults as signal orchestrator lines 680-688)
const STRATEGY_CALL_SETTINGS = {
  smaLength: 20,
  riskPerTradePercent: 2.0,
  dailyLossLimitPercent: 10.0,
  whitelistedSymbols: [],
  blacklistedSymbols: [],
  allowedTradingPairs: [],
} as any;

async function getSystemConfig() {
  const config = await systemConfigService.getConfig();
  return {
    tradingActive: !(config?.passiveLearning ?? true),
    passiveLearning: config?.passiveLearning ?? true
  };
}

let isInitialized = false;
let calibration: CalibrationCoefficients | null = null;
let autonomousLoopInterval: NodeJS.Timeout | null = null;
let isAutonomousRunning = false;
// ITEM-4 O1 lifecycle guard (2026-06-09): prevents overlapping simulation
// cycles now that the loop runs concurrently with active trading. Skip count
// is the O6 throughput-study in-process starvation signal.
let vtsCycleInFlight = false;
let vtsCycleOverlapSkips = 0;
let sessionStartTime: number | null = null;
let cycleCount = 0;
let patternRecognitionWarmedUp = false;

// Batch 21: VTS evaluation diagnostics — imported from shared types
import type { VTSEvalSnapshot, NullReasonBreakdown } from '../types/virtual-trade.interface.js';
import {
  setNullReason, resetNullReason, runWithNullReasonContext, markNullReasonAwaitReached,
  readNullReasonWithProvenance, countNullReasonRead, emptyNullReasonProvenanceCounters, addNullReasonProvenanceCounters,
  shouldLogMisattributedRead, MISATTRIBUTED_WARN_LINES_PER_CYCLE,
} from '../utils/null-reason-tracker.js';
import { stampInput, type InputProvenance } from './input-provenance.js';
// B-5 AMR (scope delta 6): VTS dials stay PINNED to the legacy stability path
// forever - the AMR contribution to VTS is the at-open weather/mode STAMP
// only. Lazy ref (not static import) to keep the module graph cycle-free.
let _amrWeatherMod: typeof import('./amr-weather-report.js') | null = null;
void import('./amr-weather-report.js').then(m => { _amrWeatherMod = m; }).catch(() => { /* stamp stays null */ });

const VTS_EVAL_ROLLING_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
let vtsEvalHistory: VTSEvalSnapshot[] = [];

// Batch 22 HF7: Disk persistence for VTS eval history
const VTS_EVAL_HISTORY_DIR = path.join(process.cwd(), 'logs', 'vts_eval_history');
const getVtsEvalHistoryPath = () => path.join(VTS_EVAL_HISTORY_DIR, `${new Date().toISOString().slice(0, 10)}.json`);

function hydrateVtsEvalHistory(): void {
  try {
    if (!existsSync(VTS_EVAL_HISTORY_DIR)) {
      mkdirSync(VTS_EVAL_HISTORY_DIR, { recursive: true });
    }
    const now = Date.now();
    const cutoff = now - 24 * 60 * 60 * 1000;
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(now - 86400000).toISOString().slice(0, 10);
    for (const dateStr of [yesterday, today]) {
      const filePath = path.join(VTS_EVAL_HISTORY_DIR, `${dateStr}.json`);
      if (existsSync(filePath)) {
        try {
          const data = JSON.parse(readFileSync(filePath, 'utf-8'));
          if (Array.isArray(data)) {
            for (const entry of data) {
              if (entry.timestamp && entry.timestamp > cutoff) {
                vtsEvalHistory.push(entry);
              }
            }
          }
        } catch (e) {
          console.warn(`[22HF7] Failed to parse ${filePath}:`, e);
        }
      }
    }
    console.log(`[22HF7] Hydrated ${vtsEvalHistory.length} VTS eval snapshots from disk`);
  } catch (e) {
    console.warn('[22HF7] VTS eval history hydration failed:', e);
  }
}

function persistVtsEvalSnapshot(snapshot: VTSEvalSnapshot): void {
  try {
    if (!existsSync(VTS_EVAL_HISTORY_DIR)) {
      mkdirSync(VTS_EVAL_HISTORY_DIR, { recursive: true });
    }
    const filePath = getVtsEvalHistoryPath();
    let existing: VTSEvalSnapshot[] = [];
    if (existsSync(filePath)) {
      try {
        existing = JSON.parse(readFileSync(filePath, 'utf-8'));
      } catch { existing = []; }
    }
    existing.push(snapshot);
    writeFileSync(filePath, JSON.stringify(existing, null, 2));
  } catch (e) {
    console.warn('[22HF7] Failed to persist VTS eval snapshot:', e);
  }
}

// Batch 37: Helper to check if sourcePool is any quant family variant
function isQuantPool(sourcePool?: string): boolean {
  return !sourcePool || sourcePool === 'quant' || sourcePool.startsWith('quant-');
}

// Run hydration on module load
hydrateVtsEvalHistory();

export function getVTSEvalRolling24h(): VTSEvalSnapshot | null {
  // Prune entries older than 24h
  const cutoff = Date.now() - VTS_EVAL_ROLLING_WINDOW_MS;
  vtsEvalHistory = vtsEvalHistory.filter(s => s.timestamp > cutoff);

  if (vtsEvalHistory.length === 0) return null;

  // Aggregate all snapshots into a single rolled-up object
  const aggregated: VTSEvalSnapshot = {
    timestamp: Date.now(),
    quantPairsEvaluated: 0,
    patternPairsEvaluated: 0,
    quantStrategyNulls: 0,
    patternNoDetection: 0,
    patternDetected: 0,
    quantPatternDetected: 0,
    quantPatternNoDetection: 0,
    signalsGenerated: 0,
    quantStrategyEvaluations: 0,
    patternStrategyEvaluations: 0,
    quantSignalsGenerated: 0,
    patternSignalsGenerated: 0,
    totalStrategyEvaluations: 0,
    signalsRejected: 0,
    quantSignalsRejected: 0,
    patternSignalsRejected: 0,
    pairsSkippedNoPrice: 0,
    pairsSkippedInsufficientOHLC: 0,
    nullReasons: {
      conditionsNotMet: 0,
      adxGuard: 0,
      duplicatePosition: 0,
      uniqueDuplicateCombos: 0,
      maxOpenTrades: 0,
      regimeNoStrategies: 0,
      familyFilterMismatch: 0,
    },
    rejectedReasons: {
      netEvBelowFloor: 0,
    },
    byStrategy: {},
    nullReasonDetail: {},
    quantNullReasonDetail: {},
    patternNullReasonDetail: {},
    nullReasonProvenance: emptyNullReasonProvenanceCounters(), // B-NULL-REASON-LOCAL (#1178)
  };

  for (const snap of vtsEvalHistory) {
    // B-NULL-REASON-LOCAL (#1178): snapshots written before the counters existed add 0.
    addNullReasonProvenanceCounters(aggregated.nullReasonProvenance!, snap.nullReasonProvenance);
    aggregated.quantPairsEvaluated += snap.quantPairsEvaluated;
    aggregated.patternPairsEvaluated += snap.patternPairsEvaluated;
    // Batch 51: Aggregate pair-pool evaluations
    aggregated.quantPairPoolEvaluations = (aggregated.quantPairPoolEvaluations ?? 0) + (snap.quantPairPoolEvaluations ?? 0);
    aggregated.patternPairPoolEvaluations = (aggregated.patternPairPoolEvaluations ?? 0) + (snap.patternPairPoolEvaluations ?? 0);
    aggregated.quantStrategyNulls += snap.quantStrategyNulls;
    aggregated.patternStrategyNulls = (aggregated.patternStrategyNulls ?? 0) + (snap.patternStrategyNulls ?? 0);
    aggregated.patternNoDetection += snap.patternNoDetection;
    aggregated.patternDetected += snap.patternDetected;
    aggregated.quantPatternDetected = (aggregated.quantPatternDetected ?? 0) + (snap.quantPatternDetected ?? 0);
    aggregated.quantPatternNoDetection = (aggregated.quantPatternNoDetection ?? 0) + (snap.quantPatternNoDetection ?? 0);
    // F-G-1: VPG grid tags — merged GENERICALLY so a verdict added later cannot be dropped by
    // this fixed list (the trap every field above is subject to).
    aggregated.gridEvaluated = (aggregated.gridEvaluated ?? 0) + (snap.gridEvaluated ?? 0);
    if (snap.gridTags) {
      aggregated.gridTags ??= {};
      for (const [k, v] of Object.entries(snap.gridTags)) {
        aggregated.gridTags[k] = (aggregated.gridTags[k] ?? 0) + (v as number);
      }
    }
    // #1130 P4: twin outcomes, merged generically (gridTags shape). Snapshots written before the deploy carry none.
    if (snap.twinOutcomes) addTwinOutcomes((aggregated.twinOutcomes ??= {}), snap.twinOutcomes);
    aggregated.signalsGenerated += snap.signalsGenerated;
    aggregated.totalStrategyEvaluations += snap.totalStrategyEvaluations;
    aggregated.quantStrategyEvaluations = (aggregated.quantStrategyEvaluations ?? 0) + (snap.quantStrategyEvaluations ?? 0);
    aggregated.patternStrategyEvaluations = (aggregated.patternStrategyEvaluations ?? 0) + (snap.patternStrategyEvaluations ?? 0);
    aggregated.quantSignalsGenerated = (aggregated.quantSignalsGenerated ?? 0) + (snap.quantSignalsGenerated ?? 0);
    aggregated.patternSignalsGenerated = (aggregated.patternSignalsGenerated ?? 0) + (snap.patternSignalsGenerated ?? 0);
    // Batch 26: Aggregate new counters
    aggregated.signalsRejected = (aggregated.signalsRejected ?? 0) + (snap.signalsRejected ?? 0);
    aggregated.quantSignalsRejected = (aggregated.quantSignalsRejected ?? 0) + (snap.quantSignalsRejected ?? 0);
    aggregated.patternSignalsRejected = (aggregated.patternSignalsRejected ?? 0) + (snap.patternSignalsRejected ?? 0);
    aggregated.pairsSkippedNoPrice = (aggregated.pairsSkippedNoPrice ?? 0) + (snap.pairsSkippedNoPrice ?? 0);
    aggregated.pairsSkippedInsufficientOHLC = (aggregated.pairsSkippedInsufficientOHLC ?? 0) + (snap.pairsSkippedInsufficientOHLC ?? 0);
    // Batch 21: Aggregate null reasons
    if (snap.nullReasons) {
      aggregated.nullReasons.conditionsNotMet += snap.nullReasons.conditionsNotMet;
      aggregated.nullReasons.adxGuard += snap.nullReasons.adxGuard;
      aggregated.nullReasons.duplicatePosition += snap.nullReasons.duplicatePosition;
      aggregated.nullReasons.uniqueDuplicateCombos += snap.nullReasons.uniqueDuplicateCombos ?? 0;
      aggregated.nullReasons.maxOpenTrades += snap.nullReasons.maxOpenTrades;
      aggregated.nullReasons.regimeNoStrategies += snap.nullReasons.regimeNoStrategies;
      aggregated.nullReasons.familyFilterMismatch += snap.nullReasons.familyFilterMismatch ?? 0;
    }
    // Batch 26: Aggregate rejected reasons (separate from null reasons — signals that existed but failed post-generation guards)
    if (snap.rejectedReasons) {
      if (!aggregated.rejectedReasons) { aggregated.rejectedReasons = { netEvBelowFloor: 0 }; }
      aggregated.rejectedReasons.netEvBelowFloor += snap.rejectedReasons.netEvBelowFloor ?? 0;
    }
    // Batch 26: Backwards compat — old snapshots may have netEvBelowFloor in nullReasons
    if (snap.nullReasons && (snap.nullReasons as any).netEvBelowFloor) {
      if (!aggregated.rejectedReasons) { aggregated.rejectedReasons = { netEvBelowFloor: 0 }; }
      aggregated.rejectedReasons.netEvBelowFloor += (snap.nullReasons as any).netEvBelowFloor;
    }

    for (const [strat, counts] of Object.entries(snap.byStrategy)) {
      if (!aggregated.byStrategy[strat]) {
        aggregated.byStrategy[strat] = { evaluated: 0, nulls: 0, signals: 0, preRejectionSignals: 0, rejected: 0 };
      }
      aggregated.byStrategy[strat].evaluated += counts.evaluated;
      aggregated.byStrategy[strat].nulls += counts.nulls;
      aggregated.byStrategy[strat].signals += counts.signals;
      aggregated.byStrategy[strat].preRejectionSignals += counts.preRejectionSignals ?? 0;
      aggregated.byStrategy[strat].rejected += counts.rejected ?? 0;
    }
    // Batch 31: Aggregate nullReasonDetail
    if (snap.nullReasonDetail) {
      if (!aggregated.nullReasonDetail) { aggregated.nullReasonDetail = {}; }
      for (const [reason, count] of Object.entries(snap.nullReasonDetail)) {
        aggregated.nullReasonDetail![reason] = (aggregated.nullReasonDetail![reason] ?? 0) + count;
      }
    }
    // Batch 57: Aggregate pool-keyed null reason detail
    if (snap.quantNullReasonDetail) {
      if (!aggregated.quantNullReasonDetail) { aggregated.quantNullReasonDetail = {}; }
      for (const [reason, count] of Object.entries(snap.quantNullReasonDetail)) {
        aggregated.quantNullReasonDetail![reason] = (aggregated.quantNullReasonDetail![reason] ?? 0) + count;
      }
    }
    if (snap.patternNullReasonDetail) {
      if (!aggregated.patternNullReasonDetail) { aggregated.patternNullReasonDetail = {}; }
      for (const [reason, count] of Object.entries(snap.patternNullReasonDetail)) {
        aggregated.patternNullReasonDetail![reason] = (aggregated.patternNullReasonDetail![reason] ?? 0) + count;
      }
    }
    // B63: Aggregate per-strategy null reason detail
    const snapByStrat = (snap as any).byStrategyNullReasons;
    if (snapByStrat) {
      if (!(aggregated as any).byStrategyNullReasons) { (aggregated as any).byStrategyNullReasons = {}; }
      const aggByStrat = (aggregated as any).byStrategyNullReasons;
      for (const [strat, reasons] of Object.entries(snapByStrat as Record<string, Record<string, number>>)) {
        if (!aggByStrat[strat]) aggByStrat[strat] = {};
        for (const [reason, count] of Object.entries(reasons)) {
          aggByStrat[strat][reason] = (aggByStrat[strat][reason] ?? 0) + count;
        }
      }
    }
  }

  return aggregated;
}

/**
 * #1130 P6 — the per-evaluation null counting, moved VERBATIM out of the cycle loop (only the counters name changed) so
 * the conservation identity is testable by behaviour: a reason the table classifies as post-signal moves out of the
 * strategy nulls and `conditionsNotMet` and into `signalsRejected`, its pool split and the strategy's `rejected`.
 * One call per null evaluation; the classification comes from `classifyVtsNullReason`.
 */
export function countVtsNullOutcome(
  counters: Omit<VTSEvalSnapshot, 'timestamp'>,
  ev: { detailReason: string; sourcePool: string | undefined; stratKey: string; isPostSignalRejection: boolean },
): void {
  const { detailReason, stratKey, isPostSignalRejection } = ev;
  const pair = { sourcePool: ev.sourcePool };
  if (!counters.byStrategy[stratKey]) {
    counters.byStrategy[stratKey] = { evaluated: 0, nulls: 0, signals: 0, preRejectionSignals: 0, rejected: 0 };
  }
  if (isPostSignalRejection) {
    // Batch 52 Fix 19: Signal WAS produced but rejected after — count as rejection, not null
    // Batch 52 Fix 19C: Caller is single source of truth for all post-signal rejection counters
    counters.byStrategy[stratKey].preRejectionSignals = (counters.byStrategy[stratKey].preRejectionSignals ?? 0) + 1;
    counters.byStrategy[stratKey].rejected = (counters.byStrategy[stratKey].rejected ?? 0) + 1;
    counters.signalsRejected = (counters.signalsRejected ?? 0) + 1;
    if (pair.sourcePool === 'pattern') { counters.patternSignalsRejected = (counters.patternSignalsRejected ?? 0) + 1; } else { counters.quantSignalsRejected = (counters.quantSignalsRejected ?? 0) + 1; }
    // Update reason-specific counters (previously done inside generatePhase10Signal, moved here)
    if (detailReason === 'net_ev_rejected') {
      if (!counters.rejectedReasons) { counters.rejectedReasons = { netEvBelowFloor: 0 }; }
      counters.rejectedReasons.netEvBelowFloor++;
    }
    if (!counters.nullReasonDetail) { counters.nullReasonDetail = {}; }
    counters.nullReasonDetail[detailReason] = (counters.nullReasonDetail[detailReason] ?? 0) + 1;
    // Batch 57: Pool-keyed null reason detail
    if (pair.sourcePool === 'pattern') {
      if (!counters.patternNullReasonDetail) { counters.patternNullReasonDetail = {}; }
      counters.patternNullReasonDetail[detailReason] = (counters.patternNullReasonDetail[detailReason] ?? 0) + 1;
    } else {
      if (!counters.quantNullReasonDetail) { counters.quantNullReasonDetail = {}; }
      counters.quantNullReasonDetail[detailReason] = (counters.quantNullReasonDetail[detailReason] ?? 0) + 1;
    }
    // B63: Per-strategy null reason detail (Kyle's request — DBS diagnostic tab)
    if (!(counters as any).byStrategyNullReasons) { (counters as any).byStrategyNullReasons = {}; }
    const byStratReasonsR = (counters as any).byStrategyNullReasons;
    if (!byStratReasonsR[stratKey]) { byStratReasonsR[stratKey] = {}; }
    byStratReasonsR[stratKey][detailReason] = (byStratReasonsR[stratKey][detailReason] ?? 0) + 1;
  } else {
    // True strategy null — no setup found
    counters.byStrategy[stratKey].nulls++;
    if (pair.sourcePool === 'pattern') {
      counters.patternStrategyNulls = (counters.patternStrategyNulls ?? 0) + 1;
    } else {
      counters.quantStrategyNulls++;
    }
    counters.nullReasons.conditionsNotMet++;
    if (!counters.nullReasonDetail) { counters.nullReasonDetail = {}; }
    counters.nullReasonDetail[detailReason] = (counters.nullReasonDetail[detailReason] ?? 0) + 1;
    // Batch 57: Pool-keyed null reason detail
    if (pair.sourcePool === 'pattern') {
      if (!counters.patternNullReasonDetail) { counters.patternNullReasonDetail = {}; }
      counters.patternNullReasonDetail[detailReason] = (counters.patternNullReasonDetail[detailReason] ?? 0) + 1;
    } else {
      if (!counters.quantNullReasonDetail) { counters.quantNullReasonDetail = {}; }
      counters.quantNullReasonDetail[detailReason] = (counters.quantNullReasonDetail[detailReason] ?? 0) + 1;
    }
    // B63: Per-strategy null reason detail (Kyle's request — needed for
    // strong_bull_trend-specific null breakdown in the DBS diagnostic tab).
    if (!(counters as any).byStrategyNullReasons) { (counters as any).byStrategyNullReasons = {}; }
    const byStratReasons = (counters as any).byStrategyNullReasons;
    if (!byStratReasons[stratKey]) { byStratReasons[stratKey] = {}; }
    byStratReasons[stratKey][detailReason] = (byStratReasons[stratKey][detailReason] ?? 0) + 1;
  }
}

/** #1130 P4 test seam — replace the rolling window's snapshots (tests only; production fills it per cycle + hydration). */
export function _setVtsEvalHistoryForTest(snaps: VTSEvalSnapshot[]): void { vtsEvalHistory = snaps; }

// Keep backward compat for any other callers
export function getLastVTSEvalCounters() {
  return getVTSEvalRolling24h();
}

// Batch 51 HF2: Get the most recent single VTS cycle snapshot (not 24h rollup)
export function getLastVTSCycleSnapshot(): VTSEvalSnapshot | null {
  if (vtsEvalHistory.length === 0) return null;
  return vtsEvalHistory[vtsEvalHistory.length - 1];
}

// Phase 14 HF6: Strategy engine instance for detect function calls
const strategyEngine = new StrategyEngine();

interface VTSConfig {
  autonomousMode: boolean;
  simulationIntervalSec: number;
  pairsPerCycle: number;
  strategies: string[];
  targetProfit: number;
  stopLoss: number;
  // B54: minVolume24h and minPrice REMOVED — DB is sole authority (screener_filters).
  // FX5 scanner already filters on DB-driven values before pairs reach VTS.
}

// ══════════════════════════════════════════════════════════════════════════════
// Batch 18L: VTS Throughput Constants
// These constants control VTS-ONLY behavior. Active trading is NOT affected.
// Purpose: Increase VTS simulated trade volume for ML learning data.
// ══════════════════════════════════════════════════════════════════════════════
export const VTS_NET_EV_FLOOR = -0.01;        // Batch 52 Fix 19: Tightened -2.0%→-1.0%. -2% was too permissive (zero rejections). -1% allows boundary-case learning while filtering truly negative-EV trades. Active trading unaffected (strict netEV>0). B79.0m.b2: exported for xstock eval-cycle.
// B72: VTS_MAX_CONCURRENT_PER_COMBO read from module='vts_runner'.
// B19G HF1 stabilized at 1 (was 3). Tunable via SQL UPDATE without code redeploy.
const _VTS_GK = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' };
function getVtsMaxConcurrentPerCombo(): number {
  return getCachedNumberRequired('vts_runner', 'max_concurrent_per_symbol_strategy', _VTS_GK);
}
// Option C: ROI gate skipped entirely for VTS (see Edit 3)
// Option D: simulationIntervalSec reduced to 30s (aligned with FX5 scan cycle)
// Option E: pairsPerCycle increased to 200 (capture all FX5 output)

const DEFAULT_CONFIG: VTSConfig = {
  autonomousMode: true,
  simulationIntervalSec: 30,  // Batch 18L Option D: was 60, now aligned with FX5 30s scan cycle
  pairsPerCycle: 200,         // Batch 18L Option E: was 100, now captures all FX5 survivors
  strategies: [
    'vwap_pullback', 'sma_trend_ride', 'breakout', 'range_trade',
    'support_bounce', 'vwap_bounce', 'mean_reversion', 'liquidity_trap'
  ],
  targetProfit: 0.015,
  stopLoss: 0.008,
  // B54: minVolume24h and minPrice REMOVED — FX5 scanner applies DB-driven filtering upstream.
};

/**
 * B70.3 (2026-05-05) — Universally disabled strategies.
 *
 * Strategies in this set are SKIPPED at the strategy iteration loop BEFORE
 * detect() is called. Pre-B70.3 these strategies were evaluated and
 * immediately rejected with reason `strategy_disabled_bearish` (or similar),
 * wasting ~7k evaluations/day on liquidity_trap alone in long-only VTS.
 *
 * To re-enable a strategy: remove from this set + ensure detect() returns
 * non-null setups in the current pipeline (long-only check, family map,
 * regime map, etc.).
 *
 * To add a strategy: add the canonical strategy key + a comment explaining
 * WHY it's disabled (pointer to the directive/batch that disabled it).
 */
export const UNIVERSALLY_DISABLED_STRATEGIES: Set<string> = new Set([
  // Batch 45: bearish failed-breakout fade strategy (stop > entry, target < entry).
  // Incompatible with long-only system. Bullish redesign deferred.
  'liquidity_trap',
]);

let vtsConfig: VTSConfig = { ...DEFAULT_CONFIG };

async function loadVTSConfig(): Promise<VTSConfig> {
  try {
    const configPath = path.join(process.cwd(), 'config', 'vts.json');
    const content = await fs.readFile(configPath, 'utf-8');
    const loaded = JSON.parse(content);
    vtsConfig = { ...DEFAULT_CONFIG, ...loaded };
    console.log('[11.0E.1][VTS_CONFIG] Loaded config:', JSON.stringify(vtsConfig, null, 2));
    return vtsConfig;
  } catch (error) {
    console.warn('[11.0E.1][VTS_CONFIG] Using default config (file not found or invalid)');
    return DEFAULT_CONFIG;
  }
}

interface Phase10TradeRecord {
  symbol: string;
  // P19-B3b: asset class captured on the learning-substrate archive record. The
  // active-paper path co-writes this substrate, so the class must be persisted
  // (sourced from the resolved class at signal-gen / the OpenVirtualTrade record,
  // both of which carry it). Required — every construction site sets it, and the
  // per-class telemetry write reads it as a strict AssetClass.
  assetClass: AssetClass;
  regime: MarketRegimeType;
  regimeScore?: number; // Directive 11.4H.4A: Dynamic 0-100 score for telemetry
  signalType: CanonicalSignalType;
  strategy: string;
  patternType?: PatternType | null;
  finalScore?: number; // #558 A2: optional — VTS-persisted score no longer written (stop-persist); readers coalesce ?? 0; field removed in A3
  hybridScore: number;
  predictiveConfidence: number;
  regimeWeight: number;
  decayPenalty: number;
  frictionCost: number;
  entry: number;
  exit?: number;
  profit?: number;
  positionSize: number;
  pool?: 'ideal' | 'rotational';
  sourcePool?: string; // Batch 37: Family-qualified source pool
  timestamp: string;
  // B65.2 (2026-04-23): expanded with trailing_stop_hit + moonbag_timeout
  // HF3: break_even_stop added.
  exitType?: 'stop_hit' | 'target_hit' | 'timeout' | 'pending' | 'trailing_stop_hit' | 'moonbag_timeout' | 'break_even_stop';
  volZ?: number; // Directive 11.7F-B: Volatility Z-score for drift calculation
  trendZ?: number; // Directive 11.7F-B: Trend Z-score (momentum) for drift calculation
  executionContext?: 'VTS' | 'VTS_MULTI'; // 11.8C: Multi-strategy identification
  // Phase 14: 6 context dimensions captured at trade OPEN
  globalRegime?: string;
  pairFriction?: number;
  globalFriction?: number;
  pairDirectionalBias?: string;
  globalDirectionalBias?: string;
  // B61 (2026-04-15): numeric DBS score captured alongside the category string.
  // Category alone collapses [-1, +1] into one of 7 buckets and loses magnitude.
  pairDirectionalBiasScore?: number | null;
  globalDirectionalBiasScore?: number | null;
  filterTier?: 'standard' | 'relaxed';  // HF9: IMF filter tier
  // P19-B7.2b (OBJ-B): the maker/taker entry fee-mode this trade OPENED on, carried
  // from the OpenVirtualTrade record onto the closed archive so the VTS closed-trades
  // UI can show WHICH fee the entry paid. ENTRY-leg only (exit pays taker today).
  // Optional — pre-B7.2b records lack it (UI renders NULL as an em-dash).
  chosenEntryMode?: 'taker' | 'maker';
  entryFillPolicy?: FillPolicy;
  entryFeeRate?: number;
  // P19-B8.7 Step-9: the friction COMPONENTS behind frictionCost (per-leg
  // fractions from getCachedCostMetrics), captured at open so the UI cost 5-col
  // split renders honestly. frictionCost stays the blended round-trip scalar
  // (fee×2 + slippage×2 + spread). Absent on pre-B8.7 records → em-dash, never
  // a back-derived fabrication.
  costFeeFraction?: number;
  costSlippageFraction?: number;
  costSpreadFraction?: number;
  /** F-G-2 OBJ-5b: the per-leg fees behind costFeeFraction (entry = effective mode, exit = taker). */
  costEntryFeeFraction?: number;
  costExitFeeFraction?: number;
  /** `8a-P4c` increment 3a-ii (P14, BLOCKER-3): how the ENTRY was priced — stamped by every open writer; absent only
   *  on a legacy row. Drives the per-leg spread charge (a leg on its side or at a maker limit carries none). */
  entryPriceBasis?: EntryPriceBasis;
  /** #1250 P5: the xStock taker's plan beside its carried levels (`level-rebase.ts`) — persisted in `context`. */
  levelRebase?: Record<string, unknown>;
  /** `8a-P4c` 3a-ii (P14, J7): the booked friction was recomposed at close under the per-leg rule, or the stamped
   *  scalar was kept because an input was missing (refused — alerted and counted). Set on CLOSED records only. */
  frictionBasis?: VtsFrictionBasis;
  /** The exit booking arm the close used (`bid` ⇒ the exit leg carries no spread half). CLOSED records only. */
  exitBookingArm?: VtsBookingArm;
  /** KD-19 P7: how the exit was walked — levels, walked/extrapolated quantity, size basis, certainty. CLOSED records only. */
  exitWalk?: VtsExitWalkRecord;
}

/**
 * Directive 11.6: Open Virtual Trades Tracking
 * Tracks trades waiting for real Kraken price resolution instead of random simulation
 * 
 * Directive 11.6H: dollarValue = fixed USD exposure (capped at 25% of portfolio)
 *                  quantity = variable coin units (dollarValue / entryPrice)
 */
interface OpenVirtualTrade {
  id: string;
  symbol: string;
  // B79.TEC (2026-05-08): assetClass on the open-trade record so the TEC
  // exit loop can route to the correct per-class config without a lookup.
  // Populated at trade-open via resolveAssetClass(symbol, exchange).
  assetClass: AssetClass;
  // reorg-B3.2 (2026-06-24): the reorg-B2 quality-gate verdict this trade carries. 'passed' = cleared
  // the RR/reachability gate; 'rr_below_min'/'unreachable' = the active path would suppress it but the
  // VTS tags-and-simulates it for learning data. Optional — older in-flight trades + non-gated paths
  // omit it (treated as 'passed'/unknown). Lets analysis filter the VTS population to the gate-passing
  // "what active would do" subset.
  vtsGateVerdict?: 'passed' | 'rr_below_min' | 'unreachable';
  // B-NEW-36 (2026-05-20): lifecycle marker hydrated from vts_open_trades.state.
  // 'open' = normal active trade (default; new inserts get DB DEFAULT 'open').
  // 'weekend_suspended' = paused by the off-hours session-lifecycle controller
  //   during Fri 8PM ET → Sun 8PM ET (xstock_spot ONLY; DB CHECK enforces).
  //   resolveOpenVirtualTrades() skips trades with this state so the TEC exit
  //   path doesn't churn against stale weekend data.
  // 'closed' = terminal (mirrors closed=true; the sim cycle's Map.has() gate
  //   means closed trades are already absent from the Map, but the column is
  //   kept consistent for DB-side queries).
  state?: import('./vts-trade-persistence.js').VtsOpenTradeState;
  // P19-B7.2b (OBJ-A/B): the SHARED maker/taker best-of-both entry decision for this
  // VTS trade + the actual per-side entry fee rate used. Optional (older in-flight
  // trades omit it → NULL, never coerced to a default mode). Carried to vts_open_trades
  // + the vts_trades_*.json closed payload for the fee-mode UI column.
  chosenEntryMode?: 'taker' | 'maker';
  entryFillPolicy?: FillPolicy;
  entryFeeRate?: number;
  // F-G-2 OBJ-5b (2026-09-02): the cost fractions have been WRITTEN onto every open trade
  // since P19-B8.7 (:2128) and READ by the 5-col renderer (:5818+) without ever being declared
  // here — a stale interface the baseline tsc gate was carrying. Declared now because OBJ-5b
  // adds the per-leg fee split beside them; all five are optional (pre-B8.7 rows lack them).
  costFeeFraction?: number;
  costSlippageFraction?: number;
  costSpreadFraction?: number;
  costEntryFeeFraction?: number;
  costExitFeeFraction?: number;
  /** `8a-P4c` increment 3a-ii (P14, BLOCKER-3): how the ENTRY was priced — stamped by every open writer; absent only
   *  on a legacy row. Drives the per-leg spread charge (a leg on its side or at a maker limit carries none). */
  entryPriceBasis?: EntryPriceBasis;
  /** #1250 P5: the xStock taker's plan beside its carried levels (`level-rebase.ts`) — persisted in `context`. */
  levelRebase?: Record<string, unknown>;
  // Same class of omission, unmasked by the declaration above (tsc reports one excess property
  // per literal): the IMF filter tier is WRITTEN at registerOpenVtsTrade and READ at the closed
  // record (:3463) and the persist payload (:3562). Type mirrors Phase10TradeRecord.
  filterTier?: 'standard' | 'relaxed';
  // P19-B7.2c: pending-maker lifecycle. A maker-chosen VTS trade is born state='pending'
  // resting at makerLimitPrice (= entryPrice) until the resolve pre-pass fills it on an
  // honest trade-through or drops it past makerDeadline (epoch ms; never a closed trade).
  makerLimitPrice?: number;
  makerPlacedAt?: number;
  makerDeadline?: number;
  // P19-B7.2c TWINS (Kyle): the NON-chosen maker/taker leg opened alongside the chosen
  // one for paired learning. mtTwin=true marks the twin (TYPED tag — the exemption
  // predicate is "mtTwin === true", so an untagged/normal trade can NEVER inherit the
  // twin exemptions; non-twins simply omit the field). mtPairId = the CHOSEN trade's id
  // (the join key for the maker-vs-taker comparison). Twins are EXEMPT from the slot cap
  // + per-underlying cap, EXCLUDED from main stats/ML (countsInAggregates=false on their
  // closed records), and killable via the maker_taker.twin_enabled DB knob.
  mtTwin?: boolean;
  mtPairId?: string;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  positionSize: number;
  dollarValue: number;      // Directive 11.6H: Fixed USD exposure
  quantity: number;         // Directive 11.6H: Variable coin units
  frictionCost: number;
  regime: MarketRegimeType;
  regimeScore: number;
  signalType: CanonicalSignalType;
  strategy: string;
  patternType?: PatternType | null;
  finalScore?: number; // #558 A2: optional — VTS-persisted score no longer written (stop-persist); readers coalesce ?? 0; field removed in A3
  hybridScore: number;
  predictiveConfidence: number;
  regimeWeight: number;
  decayPenalty: number;
  // B-NEW-53.1 (2026-06-08, #207): declared to match the literal (≈L1486) + the
  // persisted DB row. Consumed by the B70.2 admitted-features archive, which had
  // been reading it off the lean Phase10TradeRecord (which never carried it) →
  // archived undefined on every crypto admitted row since 2026-05-05. Optional →
  // backward-compatible with every other OpenVirtualTrade construction site.
  expectedEdge?: number;
  pool: 'ideal' | 'rotational';
  openedAt: number;
  strategyMode?: StrategyMode;         // interim posture stamp (11.7S deleted, obj-10)
  regimeStability?: RegimeStability;   // 11.7S: Regime stability for observability
  executionContext?: 'VTS' | 'VTS_MULTI'; // 11.8C: Identifies multi-strategy trades
  sourcePool?: string;        // Batch 37: Family-qualified source pool
  // Phase 14: 6 context dimensions captured at trade OPEN
  globalRegime?: string;
  pairFriction?: number;
  globalFriction?: number;
  pairDirectionalBias?: string;
  globalDirectionalBias?: string;
  // B61 (2026-04-15): numeric DBS score captured alongside the category string.
  pairDirectionalBiasScore?: number | null;
  globalDirectionalBiasScore?: number | null;
  // B.2.UI (2026-06-02): entry-liquidity snapshot for the "Volume / Order Book"
  // column on the ML sim-trade tables. xStock = ask-side order-book depth USD
  // (LQ gate input, rolling-20m median) → 'depth_usd'; crypto = native 24h volume
  // in COIN UNITS (NOT USD) → 'volume_qty'. Optional + null-guarded: a missing
  // value renders "—" and must never break trade-open.
  entryLiquidityValue?: number;
  entryLiquidityKind?: 'depth_usd' | 'volume_qty';
  // B-5 AMR: weather stamp at trade OPEN (shadow visibility; dials unaffected).
  amrClassification?: string;
  amrMode?: string;
  // B65.2 (2026-04-23): volatility snapshot at open, consumed by the
  // trailing-exit engine. ATR drives the break-even trigger and trailing
  // distance math; DI + VolNoise fine-tune the trailing K' multiplier.
  atrAtOpen?: number;
  diAtOpen?: number;
  volNoiseAtOpen?: number;
  // P19-B8.5a (OBJ-2, FIX-2): the HONEST calibration snapshot at open — fixes FINDING B
  // (the kernel's VTS "DI" was predictiveConfidence×100 and diAtOpen a hardcoded 50, so
  // real DI was never persisted and DI-axis calibration from VTS history is impossible).
  // realDiAtOpen = the FX5 pool's real DI where the symbol is in the pool (fills once
  // paper-active runs; honest NULL during pure-passive — never fabricated).
  // kernelDiInputAtOpen = the value the kernel ACTUALLY consumed as DI (the proxy today),
  // so the calibrator can distinguish real-DI rows from proxy rows.
  // netEvAtOpen = the policy-selected chosenNetEV the VTS gate evaluated.
  // predictedPwinAtOpen = the kernel's taker-leg pWin (exposed, not recomputed).
  // Persistence: rides the record → vts_open_trades `context` jsonb + the closed-trade
  // JSON store (the calibration reader — same store the §4 probe read). No migration;
  // typed-column promotion is Phase-25's call if the calibrator wants SQL.
  realDiAtOpen?: number | null;
  kernelDiInputAtOpen?: number;
  // B-OUTCOME-CORPUS-CAPTURE P3 (OBJ-3): provenance beside each at-open input, so a study can tell a
  // measured value from a stand-in. TWO DI flags because there are two DI inputs: `diAtOpen` is the
  // trailing engine's stand-in, `kernelDiInputAtOpen` is what the EV kernel consumed. Record-only —
  // the stand-in values above are unchanged and nothing decides on these flags.
  diAtOpenProvenance?: InputProvenance;
  kernelDiProvenance?: InputProvenance;
  volNoiseAtOpenMeasured?: number | null;
  volNoiseProvenance?: InputProvenance;
  atrProvenance?: InputProvenance;
  netEvAtOpen?: number;
  predictedPwinAtOpen?: number;
  // B65.4 (2026-04-25): live ladder rung count, updated by the engine
  // writeback in the exit loop. Propagated to closed-trade record on close.
  ladderRungsHit?: number;
  // B65.4.2 (2026-04-28): observability fields kept in sync with engine state
  // so /api/vts/ml/open + persistRealPriceTrade can serialize them. Original
  // stop captured at trade open; latchTriggerPrice + rungTargetHistory
  // populated after target latches.
  originalStopPrice?: number;
  latchTriggerPrice?: number;
  rungTargetHistory?: number[];
  // B67.3 (2026-04-29): cohort hash from the per-underlying limits A/B observation (0 = was capped treatment, 1 = was
  // uncapped control). ⛔ The A/B was retired 2026-09-30 (B-SIZING-DEC-RESTORE 2e): the cap now covers every coin and
  // nothing branches on this value. It is still persisted on close — KEEP-AS-DATA, read by the CSV export only.
  pairIdHash?: number;
  // B67.2.1 (2026-04-29): regime classifier confidence + phase persisted at
  // trade-open per Kyle directive (master plan §0.11.D). Available throughout
  // the trade lifecycle for UI rendering, CSV export, and serialized to JSONL
  // on close for B70 archive ingestion. (B67.1's macro modifier value retired,
  // B-NEWS-ALTDATA-LAYER P9-3; the history column stays, written by nothing.)
  regimeConfidenceRaw?: number;
  phase?: 'EARLY' | 'PRIME' | 'LATE';
  phaseAgeSeconds?: number;
  strategyPhaseWeight?: number;
  // null = the confidence chain was REFUSED (regime config missing, P9-6), never a stand-in number.
  regimeConfidenceModulated?: number | null;
  // B-EPOCH-PARITY-FENCE (row 99) P6.4: the calibration epoch and the source whose epoch it is, set from the
  // stamp insertOpenTrade returns (never computed here) and carried through a restart by the rehydrate read.
  // Optional only because an in-memory trade exists for the instant before its insert resolves; write-once.
  calibrationEpoch?: number;
  calibrationSource?: import('../core/metrics/outcome-feedback-store.js').LearningSource;
}

const openVirtualTrades: Map<string, OpenVirtualTrade> = new Map();

// ════════════════════════════════════════════════════════════════════════════
// reorg-B4 (2026-06-25) — the shadow-trade telemetry layer's SEPARATE open-trades
// Map. Shadow sims live here, NOT in `openVirtualTrades` — so every reader of
// `openVirtualTrades` (cap gates :1544/:3032/:3455, dup/lane guards :1489/:1503/
// :3017/:3715, getStats :2961/:2981, ranking :4503/:4536) is shadow-free BY
// CONSTRUCTION (no predicate to forget). The resolver `resolveOpenVirtualTrades`
// drains BOTH Maps but dispatches PER-MAP-ORIGIN: real → `persistRealPriceTrade`;
// shadow → `shadowClose` (an ALLOWLIST routine that writes ONLY the
// `rtb_shadow_pairings` sink — NEVER outcomeFeedbackStore.updateEma /
// recordPairTelemetry / updateRollingAverages / the exit-archive). That + this
// separate Map = the by-construction open+closed-side segregation. See the
// P19_REORG_B4 scope/pre-audit.
const openShadowTrades: Map<string, OpenVirtualTrade> = new Map();

// reorg-B4 shadow-population bound (Langston Step-2). The TTL is the real governor:
// shadows resolve at first-of {stop, target, SHADOW_MAX_HOLD_MS}. The CAP is a true
// backstop: reject-new + drop counter + ALERT on breach, never silently rebiasing
// the selection-quality sample.
// P19-B-FEEVIABILITY OBJ-2 (2026-08-11, Langston-approved): 6h → 48h. The 6h TTL
// truncated 27.3% of shadow closes (10,804/39,641 measured) and force-closed
// counterfactuals far short of real holds (crypto p90 19.4h, xStock p90 44.5h post-cutover)
// — systematically cutting the slow winners the selection-quality layer exists to see.
// Cap interaction CLOSED by Langston's event-replay over all 39,645 rows: worst-case peak
// concurrent shadows at 48h = 3,284 vs SHADOW_CAP 10,000 (3.0× headroom at the historical
// max, 2026-07-23); curve nearly flat 12h→48h. Ceiling scales ~linearly with promotion
// volume ⇒ 48h binds the cap only above ~3× the July-23 burst rate. Change the CONSTANT,
// never isVtsMaxHoldEnabled — that ONE switch also gates the real-VTS 7-day zombie valve
// (:3037), and flipping it re-creates the B63 unbounded-trade-map regression in one move.
const SHADOW_MAX_HOLD_MS = 48 * 60 * 60 * 1000; // 48h (was 6h pre-OBJ-2)
const SHADOW_CAP = 10000;
let shadowDropCount = 0; // count of reject-new-at-cap events (surfaced + alerted; never silent)
// reorg-B4: per-signal dedupe — a pool member that already has a LIVE shadow is
// NOT re-opened on the next promotion cycle. Without this, the same queued signal
// (which can sit in the pool across many cycles until promoted/expired) would open
// one shadow PER cycle → uncontrolled creep. With it, the open-shadow population is
// bounded at ~pool-size (TTL + SHADOW_CAP are then true backstops, not the primary
// bound). Keyed by `${mode}:${signalId}` → shadow trade id; cleared at shadow close.
const shadowOpenBySignal: Map<string, string> = new Map();

/**
 * B-SIZING-DEC-RESTORE 2d (Langston Step-4 FINDING-3): how a VTS null reason is COUNTED and ARCHIVED — one table for
 * both. A POST-SIGNAL rejection means the strategy DID produce a signal and a later gate turned it away: it is counted
 * as `rejected`, not as a strategy null, and archived under that gate's stage. Anything absent from the table is a true
 * strategy null (`strategy_internal`).
 * The per-underlying cap's three reasons were counted as strategy nulls (`per_underlying_cap` since B67.3; the two
 * `_unavailable_` reasons of 2d inherited it), so a config outage read as "the strategy found nothing" in the population
 * `#1070` reads. They are a capacity gate, so `tcl` — the table's own semantics for `max_open_trades`.
 */
type VtsPostSignalStage = 'sqe' | 'tcl';
type VtsPostSignalGate = VtsPostSignalStage | ReturnType<typeof bookingRefusalGate>;
/**
 * `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130) P2 — each row carries the archived GATE as well as the stage, so a booking
 * refusal (stage `tcl`) stays distinguishable from a capacity refusal (also `tcl`) in `gate_decision.gate`. The six rows
 * above keep `gate = stage` (unchanged); the six crypto booking refusals take the xStock lane's gate labels
 * (`bookingRefusalGate`). No booking reason maps to `sqe`.
 * ⚠️ KNOWN-INCOMPLETE — still filed as strategy nulls, by scope (§6 call 3), each a proposal for Kyle's list: the
 * pre-booking gates in `generatePhase10Signal` (`price_past_stop`, `price_past_target`, `reentry_cooldown`,
 * `strong_trend_lane_conflict` and the other early returns before the booking block); the reasonless open-path returns
 * (unresolved asset class before the pending-maker block; `PERSIST_FAIL`), which set no reason at all; and a missing
 * settings row at booking, which throws to the per-pair catch in `runPhase10SimulationCycle` and is not counted.
 */
const VTS_CRYPTO_BOOKING_REFUSALS: readonly VtsBookingRefusalFixed[] = [
  'maker_marketable_dropped',
  'taker_no_entry_ask',
  'ask_at_or_through_target',
  'ask_at_or_through_stop',
  'entry_window',
  'booked_price_invalid',
];
const VTS_POST_SIGNAL_STAGE: ReadonlyMap<string, { stage: VtsPostSignalStage; gate: VtsPostSignalGate }> = new Map<
  string,
  { stage: VtsPostSignalStage; gate: VtsPostSignalGate }
>([
  ['net_ev_rejected', { stage: 'sqe', gate: 'sqe' }], // the EV gate is the SQE-equivalent in the VTS
  ['duplicate_position', { stage: 'tcl', gate: 'tcl' }], // TCL semantics — already-have-position dedup
  ['max_open_trades', { stage: 'tcl', gate: 'tcl' }], // TCL semantics — capacity gate
  ['per_underlying_cap', { stage: 'tcl', gate: 'tcl' }],
  ['per_underlying_cap_unavailable_config_missing', { stage: 'tcl', gate: 'tcl' }],
  ['per_underlying_cap_unavailable_lookup_failed', { stage: 'tcl', gate: 'tcl' }],
  ...VTS_CRYPTO_BOOKING_REFUSALS.map((r) => [r, { stage: 'tcl', gate: bookingRefusalGate(r) }] as [string, { stage: VtsPostSignalStage; gate: VtsPostSignalGate }]),
]);
export function classifyVtsNullReason(detailReason: string): {
  isPostSignalRejection: boolean;
  stage: VtsPostSignalStage | 'strategy_internal';
  gate: VtsPostSignalGate | 'strategy_internal';
} {
  const row = VTS_POST_SIGNAL_STAGE.get(detailReason);
  return row
    ? { isPostSignalRejection: true, stage: row.stage, gate: row.gate }
    : { isPostSignalRejection: false, stage: 'strategy_internal', gate: 'strategy_internal' };
}

/** `B-VTS-BOOKING-REFUSAL-VISIBILITY` P1 — the crypto booking refusal: the reason slot, typed to the booking union. */
function refuseVtsBooking(reason: VtsBookingRefusalReason): void {
  setNullReason(reason);
}

/**
 * reorg-B4 — the ONE derivation of the per-signal dedupe key, called at ALL three
 * sites (open / rehydration re-seed / close delete) so they are byte-identical by
 * construction (Langston Step-4: the open key and the rehydration key must match
 * exactly, or a post-restart cycle re-opens a duplicate shadow across the very
 * boundary the dedupe must survive). `mode`+`signalId` round-trip through
 * `vts_open_trades.context` jsonb (they are NOT core columns → bundled into context
 * by splitTradeForPersist → spread back by rehydrateOpenTrades), so the same inputs
 * are available at all three sites. The `${symbol}:${strategy}` fallback only fires
 * when signalId is genuinely absent, identically everywhere.
 */
export function shadowDedupeKey(
  mode: string | undefined | null,
  signalId: string | undefined | null,
  symbol: string,
  strategy: string,
): string {
  return `${mode ?? 'paper'}:${signalId ?? `${symbol}:${strategy}`}`;
}
// reorg-B4: monotonic per-promotion-cycle sequence — the 4th component of cycleKey
// (mode|assetClass|tsMs|seq) so two cycles within the same ms are still provably
// distinct (Langston Step-2: composite key, not ts+mode alone).
let _shadowCycleSeq = 0;

/**
 * reorg-B4 — mint ONE cycleKey per promotion cycle. The promotion caller calls
 * this once, then stamps every pool member's pairing row with the same key +
 * its own promotionRank, so a downstream query can reconstruct the exact pool
 * that was ranked at that decision.
 */
export function nextShadowCycleKey(mode: string, assetClass: string): string {
  return `${mode}|${assetClass}|${Date.now()}|${_shadowCycleSeq++}`;
}

/**
 * reorg-B4 decision-time input for opening ONE shadow trade (one RTB-pool member
 * at one promotion cycle). Carries the exit-eval shell + the ranking-input
 * snapshot that lands in `rtb_shadow_pairings`. All scoring fields optional —
 * the active path may carry nulls (#233 EV inputs) and the sink records the
 * honest absence.
 */
export interface RegisterOpenShadowTradeInput {
  cycleKey: string;
  mode: string;                 // 'paper' | 'live'
  assetClass: AssetClass;
  symbol: string;
  strategy: string;
  signalId?: string | null;
  regime?: string | null;
  promotionRank?: number | null;
  promoted?: boolean;
  entryPrice: number;
  stopPrice: number;
  targetPrice: number;
  atrAtOpen?: number | null;
  sourcePool?: string | null;
  // ── ranking-input snapshot (decision-time; persisted, never recomputed) ──
  finalScore?: number | null;
  hybridScore?: number | null;
  confidence?: number | null;
  regimeWeight?: number | null;
  decayPenalty?: number | null;
  rankingScore?: number | null;
  diAtQueue?: number | null;
  dbsScoreAtQueue?: number | null;
  // P19-B7.1 (OBJ-4): the new ranker's decision-time outputs (selection-IC harness).
  predictedRMultiple?: number | null;
  pwinFloored?: boolean;
  crossClassPromotion?: boolean;
  sqeVerdict?: string | null;
  sqeRejectReason?: string | null;
}

/**
 * reorg-B4 — open ONE shadow trade. The shadow LIFECYCLE mirrors a real VTS
 * trade (persist → Map → resolve → close) but is segregated BY CONSTRUCTION:
 *
 *   • it lands in `openShadowTrades`, NEVER `openVirtualTrades` — so every cap /
 *     dedupe / lane / getStats / ranking reader of the live Map is shadow-free
 *     with no predicate to forget;
 *   • it persists to `vts_open_trades` with `context.shadow = true` so a restart
 *     rehydrates it back into `openShadowTrades` (the rehydration split), NOT the
 *     live Map;
 *   • it writes the decision-time row to `rtb_shadow_pairings` (the isolated
 *     selection-quality sink) — and the close path (`shadowClose`) writes ONLY
 *     that sink, never a learning store.
 *
 * Returns the shadow trade id — the EXISTING one if a live shadow already exists for
 * this signal (dedupe), or the NEW one on open. Returns null ONLY on a genuine
 * failure: cap-reject (reject-new backstop) or persist-fail. (reorg-B4.1 widened the
 * dedupe return from null→id so the per-cycle pool-member row can FK the trade; null
 * now means "no trade to reference, skip the member-write".) Caller fires this
 * fire-and-forget off the promotion hot path.
 */
export async function registerOpenShadowTrade(
  input: RegisterOpenShadowTradeInput,
): Promise<string | null> {
  // Dedupe: one live shadow per (mode, signalId). Skip a re-OPEN across cycles, but
  // reorg-B4.1: RETURN the existing trade id (not null) so the per-cycle pool-member
  // row can FK it. The contract is now: returns the shadow trade id (existing on
  // dedupe / new on open); null ONLY on a genuine failure (cap-reject / persist-fail).
  // Verified safe (Langston Step-2): the sole caller discards the return today, so
  // widening null→id breaks no control flow.
  const dedupeKey = shadowDedupeKey(input.mode, input.signalId, input.symbol, input.strategy);
  const existingId = shadowOpenBySignal.get(dedupeKey);
  if (existingId !== undefined) {
    return existingId;
  }

  // row 2 increment C: no NEW xStock shadow inside a venue-transition pause (an existing one is returned above, untouched).
  // ⚠️ A third null case beside cap-reject and persist-fail; the sole caller tolerates null (the pool-member row then has
  // no shadow FK for that cycle).
  if (input.assetClass === 'xstock_spot' && _vtsVenuePauseNow(Date.now()) !== null) {
    _vtsVenuePauseCount('shadowOpensRefused');
    return null;
  }

  // Cap backstop: reject-NEW at SHADOW_CAP (never evict-oldest — that would bias
  // the selection-quality sample toward fast-resolvers). Count + alert, never silent.
  if (openShadowTrades.size >= SHADOW_CAP) {
    shadowDropCount++;
    console.warn(
      `[reorg-B4][SHADOW_CAP] openShadowTrades at cap (${SHADOW_CAP}); rejecting NEW shadow for ` +
      `${input.symbol}/${input.strategy} (mode=${input.mode}). shadowDropCount=${shadowDropCount}. ` +
      `This is a runaway backstop — the 48h TTL should keep steady-state well below the cap; ` +
      `investigate if shadowDropCount climbs.`,
    );
    return null;
  }

  const tradeId = `shadow_${input.assetClass}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const openedAt = Date.now();

  // Minimal exit-eval shell + the `shadow:true` marker (bundled into context jsonb
  // by splitTradeForPersist → drives the rehydration split). Sizing fields are
  // nominal: selection-quality reads the netPnl FRACTION + R-multiple, not dollars.
  const _shadowAtr = stampInput(input.atrAtOpen, 0);
  const _shadowDi = stampInput(input.diAtQueue, 50);
  const shadowTrade: OpenVirtualTrade = {
    id: tradeId,
    symbol: input.symbol,
    assetClass: input.assetClass,
    entryPrice: input.entryPrice,
    stopLoss: input.stopPrice,
    takeProfit: input.targetPrice,
    positionSize: 1,
    dollarValue: 1,
    quantity: 0,
    frictionCost: 0,
    regime: input.regime ?? '',
    regimeScore: 0,
    signalType: 'SHADOW',
    strategy: input.strategy,
    patternType: null,
    // #558 A2: finalScore omitted — this shadowTrade is a vts_open_trades row (insertOpenTrade,
    // shadow:true), the EXACT substrate A2 retires; persisting it here would split vts_open_trades
    // (shadow rows keep the score, real rows drop it). Same surviving-writer category as :4995.
    // Coalesced-WRITE trap: my `grep -v '?? 0'` enumeration wrongly excluded it (Langston Step-4 catch).
    hybridScore: input.hybridScore ?? 0,
    predictiveConfidence: input.confidence ?? 0,
    regimeWeight: input.regimeWeight ?? 0,
    decayPenalty: input.decayPenalty ?? 0,
    pool: 'rotational',
    openedAt,
    executionContext: 'VTS',
    sourcePool: input.sourcePool ?? undefined,
    // B-OUTCOME-CORPUS-CAPTURE P3: values unchanged (stampInput(...).used is the same `?? stand-in`);
    // the provenance flags record which of them were measured. No kernel runs here, so no kernel-DI flag.
    atrAtOpen: _shadowAtr.used as number,
    diAtOpen: _shadowDi.used as number,
    volNoiseAtOpen: 0.3,
    atrProvenance: _shadowAtr.provenance,
    diAtOpenProvenance: _shadowDi.provenance,
    volNoiseAtOpenMeasured: null,
    volNoiseProvenance: 'defaulted',
    originalStopPrice: input.stopPrice,
    rungTargetHistory: [],
    // reorg-B4: the discriminator + the dedupe re-seed inputs. splitTradeForPersist
    // bundles unknown keys into context jsonb, so these round-trip through
    // vts_open_trades: `shadow:true` drives the boot rehydration split, and
    // mode/signalId let the rehydration re-seed the per-signal dedupe map exactly
    // as it was keyed at open.
    shadow: true,
    mode: input.mode,
    signalId: input.signalId ?? null,
  } as unknown as OpenVirtualTrade;

  // Persist BEFORE Map.set (mirrors registerOpenVtsTrade's ordering) so a failed
  // insert leaves no orphan in-memory shadow and no untracked durable pairing row.
  try {
    // B-EPOCH-PARITY-FENCE P6.4 (Langston Ask 1, ruled (a)): a shadow row mirrors an active-pipeline decision, so it
    // takes the epoch of the mode it mirrors. `mode` is typed string here; anything other than paper/live is refused
    // (never cast), which the catch below turns into an aborted shadow-open.
    if (input.mode !== 'paper' && input.mode !== 'live') {
      throw new Error(`shadow open refused: mode '${String(input.mode)}' is neither 'paper' nor 'live'`);
    }
    const { tradingModeToRunMode } = await import('./run-mode-controller.js');
    const { insertOpenTrade } = await import('./vts-trade-persistence.js');
    const shadowStamp = await insertOpenTrade(shadowTrade as any, { resolve: tradingModeToRunMode(input.mode) });
    shadowTrade.calibrationEpoch = shadowStamp.calibrationEpoch;
    shadowTrade.calibrationSource = shadowStamp.calibrationSource;
    const { insertShadowPairing } = await import('./rtb-shadow-store.js');
    await insertShadowPairing({
      id: tradeId,
      cycleKey: input.cycleKey,
      mode: input.mode,
      assetClass: input.assetClass,
      regime: input.regime ?? null,
      promotionRank: input.promotionRank ?? null,
      promoted: input.promoted ?? false,
      signalId: input.signalId ?? null,
      symbol: input.symbol,
      strategy: input.strategy,
      entryPrice: input.entryPrice,
      stopPrice: input.stopPrice,
      targetPrice: input.targetPrice,
      // #558 A2: KEPT (deliberate, fenced) — this writes rtb_shadow_pairings, a SEPARATE
      // selection-quality substrate (its own table + column), NOT the vts_open_trades trade record
      // A2 retires. It is outside A2's stated fence; its finalScore retirement rides the
      // selection-quality-capture family (#555/#582 lineage), not this batch. Post-A1 `input.finalScore`
      // is already null (RTB stopped writing it), so this persists null today regardless.
      finalScore: input.finalScore ?? null,
      hybridScore: input.hybridScore ?? null,
      confidence: input.confidence ?? null,
      regimeWeight: input.regimeWeight ?? null,
      decayPenalty: input.decayPenalty ?? null,
      rankingScore: input.rankingScore ?? null,
      sourcePool: input.sourcePool ?? null,
      diAtQueue: input.diAtQueue ?? null,
      dbsScoreAtQueue: input.dbsScoreAtQueue ?? null,
      predictedRMultiple: input.predictedRMultiple ?? null, // P19-B7.1 (OBJ-4)
      pwinFloored: input.pwinFloored ?? false,
      crossClassPromotion: input.crossClassPromotion ?? false,
      sqeVerdict: input.sqeVerdict ?? null,
      sqeRejectReason: input.sqeRejectReason ?? null,
    });
  } catch (persistErr) {
    console.error(
      `[reorg-B4][SHADOW_PERSIST_FAIL] shadow=${tradeId} symbol=${input.symbol} ` +
      `asset_class=${input.assetClass} — aborting shadow-open:`,
      persistErr instanceof Error ? persistErr.message : persistErr,
    );
    return null;
  }

  openShadowTrades.set(tradeId, shadowTrade);
  shadowOpenBySignal.set(dedupeKey, tradeId);
  return tradeId;
}

/**
 * B-NEW-36 (2026-05-20): expose the in-memory open-trades Map for the
 * off-hours session-lifecycle controller. The controller's bulk-suspend /
 * bulk-restore helpers (markAllXstockWeekendSuspended /
 * unmarkAllXstockWeekendSuspended) mirror their DB UPDATE into the Map so
 * the sim cycle's `if (t.state === 'weekend_suspended') continue;` filter
 * sees the new state immediately (next tick) instead of waiting for the
 * next rehydrate at server restart.
 *
 * The Map's value type is structurally compatible with the helpers' loose
 * `{ assetClass; state? }` shape; the cast is internal-module-safe because
 * `OpenVirtualTrade.assetClass` and `.state` carry the expected types.
 */
export function getOpenVirtualTradesMap(): Map<string, { assetClass: AssetClass; state?: import('./vts-trade-persistence.js').VtsOpenTradeState }> {
  return openVirtualTrades as unknown as Map<string, { assetClass: AssetClass; state?: import('./vts-trade-persistence.js').VtsOpenTradeState }>;
}

// B79.0g — rehydrate the in-memory Map from vts_open_trades at server boot.
// Called once from server/index.ts after DB connection but before scanner
// starts. If the table is empty AND the Map has entries (post-deploy bootstrap
// case), call bootstrapOpenTradesFromMemory which re-resolves asset_class so
// legacy bad values from pre-B79.0f resolver don't freeze into DB.
export async function rehydrateOpenVtsTrades(): Promise<void> {
  try {
    const { rehydrateOpenTrades, bootstrapOpenTradesFromMemory } = await import('./vts-trade-persistence.js');
    const rows = await rehydrateOpenTrades();
    if (rows.length > 0) {
      // reorg-B4: rehydration split. A persisted shadow row carries `shadow:true`
      // in its context jsonb (spread onto the record by rehydrateOpenTrades). It
      // MUST route into openShadowTrades — NOT the live Map — or it would defeat
      // the in-memory separation (every live-Map reader would see it). Strict
      // `=== true` so a missing/NULL discriminator fails SAFE to the live pool.
      let liveCount = 0;
      let shadowCount = 0;
      for (const r of rows) {
        if ((r as { shadow?: unknown }).shadow === true) {
          openShadowTrades.set(r.id, r as unknown as OpenVirtualTrade);
          // Re-seed the per-signal dedupe so a post-restart promotion cycle doesn't
          // re-open a shadow that's already live for this signal. SAME key derivation
          // as the open site (shadowDedupeKey) so the keys are byte-identical.
          shadowOpenBySignal.set(
            shadowDedupeKey((r as any).mode, (r as any).signalId, r.symbol, r.strategy),
            r.id,
          );
          shadowCount++;
        } else {
          openVirtualTrades.set(r.id, r as unknown as OpenVirtualTrade);
          liveCount++;
        }
      }
      console.log(`[B79.0g][REHYDRATE] loaded ${liveCount} open VTS trades + ${shadowCount} shadow trades from DB`);
    } else if (openVirtualTrades.size > 0) {
      // Bootstrap path — first deploy of B79.0g, table empty but Map has entries.
      const seeded = await bootstrapOpenTradesFromMemory(
        Array.from(openVirtualTrades.values()) as any,
      );
      console.log(`[B79.0g][REHYDRATE] table empty + Map non-empty → bootstrapped ${seeded ?? 0}`);
    } else {
      console.log('[B79.0g][REHYDRATE] table empty + Map empty — clean start');
    }
  } catch (err) {
    console.error(
      '[B79.0g][REHYDRATE_FAIL] continuing with in-memory state only:',
      err instanceof Error ? err.message : err,
    );
  }
}

// B72: MAX_OPEN_TRADES from module='vts_runner'.
function getMaxOpenTrades(): number {
  return getCachedNumberRequired('vts_runner', 'max_open_vts_trades', _VTS_GK);
}
// HF6 Item 3: openVirtualTrades is cleared at startup via vtsService.hf6ClearStaleTrades()
// which handles the vts-service side. Runner-side Map starts empty on module load.
// (initial log removed; runtime ceiling read each evaluation via getMaxOpenTrades())

// Batch 45+47f15: Post-close re-entry suppression — prevents same symbol+strategy from reopening
// with identical setup. Two layers: time cooldown + setup-hash matching.
const recentCloses: Map<string, number> = new Map(); // key → close timestamp
/** `3n.q3` — READ-ONLY test seam: the close timestamp under a cooldown key (Langston C6 requires a test on the LEGACY key). */
export function getVtsRecentCloseAt(key: string): number | undefined {
  return recentCloses.get(key);
}
// B72: cooldown + hash tolerance/expiry from module='vts_runner'.
function getReentryCooldownMs(): number {
  return getCachedNumberRequired('vts_runner', 'reentry_cooldown_ms', _VTS_GK);
}
function getSetupHashTolerance(): number {
  return getCachedNumberRequired('vts_runner', 'setup_hash_tolerance', _VTS_GK);
}
function getSetupHashExpiryMs(): number {
  return getCachedNumberRequired('vts_runner', 'setup_hash_expiry_ms', _VTS_GK);
}
// Batch 47f15: Setup-hash suppression — block re-entry if entry/stop/target are unchanged
const lastSetupHash: Map<string, string> = new Map(); // key → "entry|stop|target" hash

function computeSetupHash(entry: number, stop: number, _target: number): string {
  // Hash only entry+stop (structural setup). Target varies with ATR each cycle
  // so including it defeats the purpose. Same entry+stop = same trade thesis.
  const tol = getSetupHashTolerance();
  const round = (v: number) => Math.round(v / (v * tol)) * (v * tol);
  return `${round(entry).toFixed(4)}|${round(stop).toFixed(4)}`;
}

// Memory audit fix: prune stale entries from recentCloses and lastSetupHash
function pruneReentryMaps(): void {
  const now = Date.now();
  const HASH_EXPIRY_MS = getSetupHashExpiryMs();
  const REENTRY_COOLDOWN_MS = getReentryCooldownMs();
  for (const [key, ts] of recentCloses) {
    if (now - ts > REENTRY_COOLDOWN_MS) {
      recentCloses.delete(key);
    }
  }
  for (const [key] of lastSetupHash) {
    const closeTs = recentCloses.get(key);
    if (!closeTs || now - closeTs > HASH_EXPIRY_MS) {
      lastSetupHash.delete(key);
    }
  }
}
// 2026-04-23 (B63-close → B64b): 24h VTS timeout REMOVED for normal operation, but a 7-day
// hard SAFETY VALVE is preserved. The Batch 18I force-close-stale gate below (L1453-ish) uses
// this constant to catch trades on illiquid pairs that stop receiving price updates. Without
// a finite cap, such trades would accumulate indefinitely in the openVirtualTrades Map
// (pre-B18I behavior). Longest observed hold in 7d+ of live data is ~22h, so 7 days should
// never fire for a normal trade — this exists only as zombie-cleanup.
//
// Prior cap was 24h. Removed because 63 timeouts in the 04-16 to 04-23 window (43 on 04-23
// alone) were converting trades that could have resolved naturally via TP/SL into "timeout"
// rows with ambiguous attribution — polluting learning data. Concurrent-open count has been
// comfortably below the 300 VTS cap (peak ~170 on 2026-04-22). If open-trade count starts
// approaching 300 consistently, revisit via cap raise (300 → 500) or timeout tightening.
//
// Langston flagged the POSITIVE_INFINITY interim value in B63-close commit review
// (2026-04-23 10:43 UTC) — the force-close-stale gate was effectively disabled. 7-day value
// restores the safety valve.
const MAX_HOLD_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (safety valve only)

/**
 * P19-B8.5j — the max-hold master switch for the VTS lane. Gates BOTH the real
 * 7-day valve and the shadow 48h cap by resolving `enabled_vts` from
 * `module_constants.max_hold_switch`. FAIL-SAFE: cold module throws / absent key
 * returns undefined → both resolve to OFF. When OFF, the call sites pass
 * `maxHoldMs: Infinity`, disabling the evaluator's timeout branch WITHOUT touching
 * `evaluateTECExit` (mirrors the active path's own `maxHoldMs: Infinity` idiom).
 * ⚠️ The VTS "max hold" is a zombie/stale-sim CLEANUP valve (7-day / 48h shadow), NOT a
 * 24h trade rule — so it ships ON (enabled_vts=true). Seeding it OFF (→ Infinity) would
 * re-introduce the pre-Batch-18I unbounded-trade-map bug (a B63 hotfix set MAX_HOLD_MS=Infinity;
 * Langston flagged it; B64 restored the valve — BATCH_64_SCOPE.md). The switch still EXISTS so
 * Kyle can flip it in the max-hold debate; the DEFAULT just does not ship that regression.
 */
function isVtsMaxHoldEnabled(): boolean {
  try {
    return getCachedConstant<boolean>('max_hold_switch', 'enabled_vts', GLOBAL_KEY) === true;
  } catch {
    return false; // module not warm → treat as OFF (fail-safe)
  }
}

let phase10SessionTrades: Phase10TradeRecord[] = [];
let phase10SessionStartTime: number | null = null;

async function getPortfolioValue(): Promise<number> {
  try {
    const config = await systemConfigService.getConfig() as any;
    return config?.paperBalance ?? 1000;
  } catch {
    return 1000;
  }
}

async function getRiskPerTrade(): Promise<number> {
  try {
    const config = await systemConfigService.getConfig() as any;
    return config?.riskPerTrade ?? 0.02;
  } catch {
    return 0.02;
  }
}

function computePositionSize(
  portfolioValue: number, 
  riskPerTrade: number, 
  entryPrice: number, 
  stopPrice: number, 
  riskMultiplier: number
): number {
  const stopDistance = Math.abs(entryPrice - stopPrice) / entryPrice;
  if (stopDistance <= 0) return 0;
  
  const riskAmount = portfolioValue * riskPerTrade * riskMultiplier;
  const positionSize = riskAmount / stopDistance;
  
  const maxPositionSize = portfolioValue * 0.25;
  return Math.min(positionSize, maxPositionSize);
}

// B79.0m.b2: exported so xstock eval-cycle can mirror the crypto post-detect
// math without duplicating it.
export function computeFinalScore(
  hybridScore: number,
  predictiveConfidence: number,
  regimeWeight: number,
  decayPenalty: number
): number {
  const { FINAL_SCORE } = SCORE_WEIGHTS;
  return (
    hybridScore * FINAL_SCORE.HYBRID +
    predictiveConfidence * FINAL_SCORE.CONFIDENCE +
    regimeWeight * FINAL_SCORE.REGIME -
    decayPenalty * FINAL_SCORE.DECAY
  );
}

const vtsKrakenService = new KrakenService();

// Phase 14.1 HF8 (A3): BTC OHLC cache for defensive_hedge Spearman correlation analysis
// Fetched once per VTS cycle (before pair loop), consumed by callStrategyDetect
let btcOhlcCache: any[] = [];

async function fetchOHLCForPair(symbol: string): Promise<OHLCData[]> {
  try {
    // Phase 14.1 HF8 (A1+A2): 60-min candles (matches signal orchestrator) + 100 candle lookback
    // Batch 18: Use OHLC cache (5-min TTL) — 60-min candles only change once/hour
    const { ohlc } = await ohlcCache.getOHLCData(symbol, 60);
    
    if (!ohlc || ohlc.length === 0) {
      return [];
    }
    
    // B-ORCH-BAR-TIME (row 99c, P2, Q1): this converter (B-NEW-53's correct `time * 1000`) moved to `ohlc-bars.ts` as the
    // one shared converter. A refused series returns [], which the caller's `< 10` test skips and counts
    // (pairsSkippedInsufficientOHLC). Byte-identical output on readable bars is pinned by test.
    const converted = toOHLCSeries(ohlc, { site: 'vts_pair_fetch', symbol, interval: 60 });
    return converted.ok ? converted.series : [];
  } catch (error) {
    console.warn(`[11.0E.1][VTS] OHLC fetch failed for ${symbol}:`, error);
    return [];
  }
}

// Phase 14: simulateHybridScore REMOVED — replaced by computeRealHybridScore()
// from server/core/utils/vts-real-score.ts (imported above)

// Phase 14: simulatePredictiveConfidence REMOVED — replaced by getPredictiveConfidence()
// from server/core/utils/score-calculator.ts (already imported at line 35)

// Phase 14: simulateDecayPenalty REMOVED — replaced by computeRealDecayPenalty()
// from server/core/utils/vts-real-score.ts (imported above)

/**
 * Phase 14 HF6: Call strategy-specific detect function.
 * Maps strategy name to the correct StrategyEngine detect method.
 * Uses the EXACT same parameters as the signal orchestrator for parity.
 *
 * B79.0n.STRATEGY (2026-05-24): `symbol` + `assetClass` promoted from optional
 * to REQUIRED. The B79.0j fail-safe at the orb case is removed because the
 * TypeScript REQUIRED-parameter discipline now catches missing-arg sites at
 * compile time — no runtime null-return needed.
 *
 * B79.0m.b: exported so xstock-side eval-cycle.ts can dispatch strategy detect
 * without duplicating the per-strategy switch. Crypto path inside this module
 * still calls it locally (unchanged behavior).
 */
export function callStrategyDetect(
  strategy: string,
  indicators: any,
  ohlcData: any[],
  patternInput: PatternInput | null,
  symbol: string,         // B79.0n.STRATEGY — REQUIRED (was optional)
  assetClass: AssetClass, // B79.0n.STRATEGY — REQUIRED + typed (was optional `string`)
  // reorg-B3.3 (2026-06-24): per-PATH guard disposition. Default 'enforce' = the active/live
  // drop-everything behavior. The VTS callers opt into 'tag' so the QUALITY/EV guards
  // (rr_below_min, unreachable) DON'T drop at signal-gen — they flow forward to be tagged +
  // simulated (un-strangling the learning engine; corrects the inert reorg-B3.2). Per Option A
  // (Langston 2026-06-24) ONLY the crypto VTS path (vts-runner :1174) passes 'tag' this batch;
  // the xStock eval-cycle stays default-'enforce' until reorg-B3.3x.
  gateDisposition: GateDisposition = 'enforce',
): StrategySignal | null {
  // W2.1 (2026-06-06): central max-holding-ms stamp for the VTS dispatch path.
  // Guarantees every VTS-emitted signal carries an unambiguous
  // metadata.maxHoldingMs. Forward-prep only — VTS enforces holds via the 7-day
  // MAX_HOLD_MS valve, not this field (see stampMaxHoldingMs invariant).
  return stampMaxHoldingMs(
    callStrategyDetectRaw(strategy, indicators, ohlcData, patternInput, symbol, assetClass, gateDisposition),
    assetClass,
  );
}

function callStrategyDetectRaw(
  strategy: string,
  indicators: any,
  ohlcData: any[],
  patternInput: PatternInput | null,
  symbol: string,
  assetClass: AssetClass,
  gateDisposition: GateDisposition = 'enforce', // reorg-B3.3 — threaded to every detector (see callStrategyDetect)
): StrategySignal | null {
  switch (strategy) {
    // ── Quant strategies ──
    case 'vwap_pullback':
      return strategyEngine.detectVWAPPullback(indicators, STRATEGY_CALL_SETTINGS, ohlcData, assetClass, gateDisposition);
    case 'abcd_long':
      return strategyEngine.detectABCDLong(ohlcData, STRATEGY_CALL_SETTINGS, assetClass, gateDisposition);
    case 'sma_trend_ride':
      return strategyEngine.detectSMATrendRide(indicators, ohlcData, STRATEGY_CALL_SETTINGS, assetClass, gateDisposition);
    case 'breakout':
      // B72.2: detector reads params from module_constants 'strategy.breakout'.
      return strategyEngine.detectBreakout(ohlcData, {}, assetClass, gateDisposition);
    case 'mean_reversion':
      // B72.2: detector reads params from module_constants 'strategy.mean_reversion'.
      return strategyEngine.detectMeanReversion(indicators, ohlcData, {}, assetClass, gateDisposition);
    case 'range_trading':
    case 'range_trade':  // HF6B: Alias for canonical strategy map name
      // B72.2: detector reads params from module_constants 'strategy.range_trade'.
      return strategyEngine.detectRangeTrading(ohlcData, {}, assetClass, gateDisposition);
    case 'vwap_bounce':
      // B72.2: detector reads params from module_constants 'strategy.vwap_bounce'.
      return strategyEngine.detectVWAPBounce(indicators, ohlcData, {}, assetClass, gateDisposition);
    case 'liquidity_trap':
      // Batch 45: DISABLED — strategy produces bearish geometry (stop > entry, target < entry)
      // which is incompatible with long-only system. Confirmed by system manual spec and
      // web research: this is a bearish failed-breakout fade by design. Bullish redesign
      // (failed breakdown below support → long) is future work.
      setNullReason('strategy_disabled_bearish');
      return null;
    case 'dhma':
      // B72.2: detector reads params from module_constants 'strategy.dhma'.
      return strategyEngine.detectDHMA(indicators, ohlcData, {}, assetClass, gateDisposition);
    // ── Pattern + Hybrid strategies ──
    case 'morning_star':
      return strategyEngine.detectMorningStar(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'inside_bar_reversal':
      return strategyEngine.detectInsideBarReversal(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'support_bounce':
      return strategyEngine.detectSupportBounce(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'pivot_shift':
      return strategyEngine.detectPivotShift(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'reverse_impulse':
      return strategyEngine.detectReverseImpulse(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'defensive_hedge':
      // Phase 14.1 HF8 (A3): Pass BTC candles for Spearman correlation (needs >= 32 candles)
      // B79.0n.STRATEGY: assetClass threads BEFORE btcCandles per wrapper signature.
      return strategyEngine.detectDefensiveHedge(indicators, ohlcData, patternInput, btcOhlcCache.length >= 32 ? btcOhlcCache : undefined, assetClass, gateDisposition);
    case 'adaptive_flow':
      return strategyEngine.detectAdaptiveFlow(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    case 'volatility_edge':
      return strategyEngine.detectVolatilityEdge(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    // B63: Strong Bull Trend (Path D) — QUANT, LONG-only
    case 'strong_bull_trend':
      return strategyEngine.detectStrongBullTrend(indicators, ohlcData, patternInput, assetClass, gateDisposition);
    // B79.0d strategy. B79.0n.STRATEGY: ctx promoted to REQUIRED; fail-safe removed.
    case 'orb':
      return strategyEngine.detectORB(symbol, ohlcData as any, indicators, { assetClass, symbol }, gateDisposition);
    default:
      console.warn(`[HF6][VTS] Unknown strategy: ${strategy}, no detect function available`);
      return null;
  }
}

async function generatePhase10Signal(
  symbol: string,
  priceData: CachedPrice,
  ohlcData: OHLCData[],
  pool: 'ideal' | 'rotational',
  strategyOverride?: StrategyDefinition,
  filterTier?: 'standard' | 'relaxed',
  sourcePool?: string, // Batch 37: Family-qualified source pool
  counters?: Omit<VTSEvalSnapshot, 'timestamp'>, // #1130 C-1: typed off `any` so the compiler carries the cycle-local object
  preDetectedPatterns?: any[], // Batch 44: Pre-detected patterns from outer loop (avoids duplicate scanPatterns)
  propagatedDbs?: { score: number; category: string; slope?: number }, // B63: DBS pre-filter propagation (hard contract)
  // P19-B8.5b (OBJ-2, #500): the REAL scanner-computed DI, carried from the scan-batch pair
  // (same B63 hard contract as propagatedDbs). Replaces the predictiveConfidence×100 proxy
  // (DELETED this batch — rule 18). undefined → the kernel's documented default, never fabricated.
  propagatedDi?: number
): Promise<{ signal: VirtualSignal; tradeRecord: Phase10TradeRecord } | null> {
  // B79.0n.PATTERN-DETECT (2026-05-24, post-Step-8 iteration): capture-and-reuse
  // asset-class resolution at function entry. Replaces the prior pattern of
  // calling resolveAssetClass() at each downstream consumer (which threw on
  // B69-unregistered symbols like H/USD and amplified COLLISION_RESOLVE WARNs
  // for collision-set symbols like DASH/SUI). Uses safeResolveAssetClass —
  // null → skip the pair cleanly (no signal generated). Pre-existing B79.0n.MCE
  // line at the MCE call below now consumes the captured _assetClass instead
  // of re-resolving (eliminates one duplicate resolve per pair-cycle, dedupes
  // WARN logs by ~3x for collision symbols, and converts a fail-hard throw on
  // unregistered symbols to a clean skip-return-null — Langston Step 8 flag).
  const _assetClass = safeResolveAssetClass(symbol, 'kraken');
  if (_assetClass === null) {
    // safeResolveAssetClass already logged a WARN with the symbol; nothing more
    // to do — caller treats null return as "no signal possible for this pair".
    return null;
  }
  // ⛔ `8a-P4c` 3b (P13, audit E6): THIS PATH PRICES OFF THE CRYPTO PRICE CACHE. Its pairs come from the FX5 scan batch
  // over Kraken REST (crypto only), so a non-crypto symbol does not reach it today — but only because of the data source,
  // not a guard. The assumption is now a rule: a non-crypto symbol is REFUSED here, loudly, rather than priced off the
  // crypto mark. xStock VTS entries come from `evaluateXstockPairForVTS` (the xStock scanner).
  if (_assetClass !== 'crypto_spot') {
    console.error(`[8a-P4c][P13][VTS_GENERATE_NON_CRYPTO_REFUSED] ${symbol} (${_assetClass}): the crypto generate path would price it off the crypto mark — refused`);
    setNullReason('generate_non_crypto_refused');
    return null;
  }

  // Phase 13: MCE computes regime (uses cache from main loop call)
  const mce = getMarketContextEngine();
  // B63: DBS is a hard pipeline contract — must be propagated from scanner via pair object.
  // B79.0n.MCE: required assetClass parameter (captured once above, reused here).
  const mceContext = mce.computeContext(symbol, ohlcData, priceData.price, priceData.volume24h ?? 0, undefined, propagatedDbs, _assetClass);
  const regimeResult = mceContext.raw;
  const regime = regimeResult.regime;

  // Directive 11.5 Task 2: Z-Score normalization for regime classification
  const zScoreResult = getNormalizedRegimeWithDetails({
    adx: regimeResult.adx,
    vol: regimeResult.volatility,
    momentum: regimeResult.momentum ?? 0
  });
  
  if (zScoreResult.isWarmedUp && cycleCount % 10 === 0) {
    console.log(`[11.5][ZScore] ${symbol}: regime=${regime} zScores={adx=${zScoreResult.zScores.adxZ.toFixed(2)}, vol=${zScoreResult.zScores.volZ.toFixed(2)}, mom=${zScoreResult.zScores.momZ.toFixed(2)}}`);
  }
  
  const riskMultiplier = getRegimeRiskMultiplier(regime);
  
  // Directive 11.4C.3 Task 2: Pattern injection - detect patterns from OHLC data
  const candles = ohlcData.map(o => ({
    timestamp: o.timestamp,
    open: o.open,
    high: o.high,
    low: o.low,
    close: o.close,
    volume: o.volume
  }));
  
  // Batch 44: Use pre-detected patterns when available (avoids duplicate scanPatterns call)
  // B79.0n.PATTERN-DETECT (2026-05-24): REQUIRED-`assetClass` reused from
  // the captured _assetClass at function entry (Langston Step 8 iteration —
  // capture-and-reuse eliminates COLLISION_RESOLVE WARN amplification).
  const detectedPatterns = preDetectedPatterns ?? scanPatterns(candles, symbol, _assetClass);
  const detectedPattern = detectedPatterns.length > 0 ? detectedPatterns[0] : null;
  if (counters && isQuantPool(sourcePool)) {
    if (detectedPattern) { counters.quantPatternDetected = (counters.quantPatternDetected ?? 0) + 1; }
    else { counters.quantPatternNoDetection = (counters.quantPatternNoDetection ?? 0) + 1; }
  }
  
  // ══════════════════════════════════════════════════════════════════════════════
  // Directive 11.8C: Multi-Strategy Regime-Scoped Simulation
  // When strategyOverride is provided, use it directly (bypasses DSS-style selection).
  // When not provided, fall back to context-aware selection (legacy single-strategy path).
  // ══════════════════════════════════════════════════════════════════════════════
  let signalType: CanonicalSignalType;
  let strategy: string;
  let canonicalPatternType: PatternType | null;
  let selectionReason: string;
  const isMultiStrategy = !!strategyOverride;

  if (strategyOverride) {
    signalType = strategyOverride.signalType;
    strategy = strategyOverride.strategyKey;
    canonicalPatternType = (strategyOverride.patternType as PatternType | null) ?? null;
    selectionReason = 'regime_scoped';
    console.log(`[11.8C][VTS] ${symbol}: Using regime-scoped strategy=${strategy} signalType=${signalType}`);
  } else {
    const sHash = symbolToHash(symbol);
    // B79.0n.PATTERN-DETECT (2026-05-24): REQUIRED-`assetClass` reused from
    // the captured _assetClass at function entry (Langston Step 8 iteration).
    const strategySelection = selectContextAwareStrategy(
      regime,
      detectedPattern?.pattern ?? null,
      sHash,
      _assetClass,
    );
    signalType = strategySelection.signalType;
    strategy = strategySelection.strategy;
    canonicalPatternType = strategySelection.patternType as PatternType | null;
    selectionReason = strategySelection.selectionReason;
    
    if (!signalType) {
      console.warn(`[11.4C.3-C][VTS] Unmapped strategy: ${strategy} for regime ${regime}`);
      signalType = 'HYBRID';
    }
    
    if (selectionReason !== 'primary') {
      console.log(`[11.4G][VTS] ${symbol}: ${signalType}/${strategy} selected via ${selectionReason}`);
    }
    
    if (signalType === 'PATTERN' && !detectedPattern && selectionReason === 'diversity') {
      console.log(`[11.4C.3][VTS] ${symbol}: PATTERN signal from diversity without pattern - reverting to QUANT`);
      signalType = 'QUANT';
    }
  }

  const patternType: PatternType | null = canonicalPatternType;
  
  if (detectedPattern && detectedPattern.pattern !== canonicalPatternType) {
    console.debug(`[11.4G][VTS] ${symbol}: Detected ${detectedPattern.pattern} → canonical ${canonicalPatternType}`);
  }
  
  // Phase 14 HF6: Call strategy-specific detect function for real entry/stop/target
  // Build indicators (same format as signal orchestrator lines 857-864)
  // B63: Pass through DBS fields so detect() guards and strong_bull_trend can read them.
  // B63 Item 12: Attach strongTrendGeometryOverride when pair is routed via strong-trend lane.
  // vwap_pullback consumes the override per Item 11 to use Variant E geometry (4×ATR stop, 3R target).
  // Other strategies routed via this lane ignore the field and use their own geometry.
  const isStrongTrendLane = sourcePool === 'quant-strong_trend';

  // ⛔ B-PRICE-SIDE-BY-JOB — LEVEL-BASIS SHADOW ARM, VTS LANE. Built and COUNTED; consumed by
  // nothing. Keyed `lane:'vts'` so its refusals never pool with the active lane's — a counter
  // that aggregates two populations answers questions about neither (Langston's catch).
  // ⚠️ Crypto only, by construction: `getBookForFill` is the Kraken WS mini-book and the xStock
  // lane has a different feed whose levels are venue bar closes, not a book side.
    // SIDE-AGE PROBE — SHADOW, NOTHING GATES ON IT. How old is the quote this process holds
    // at the instant a level is built? Langston required this number and correctly refused the
    // archive-derived one as a proxy: the archiver is a different subscriber with its own socket
    // and throttle, so it bounds the VENUE's cadence, not our entry's age.
    //
    // Three raw clocks and a liveness COUNT, never a stored difference and never a precomputed
    // "live" boolean (his condition 2) — a delta cannot be re-derived once one side turns out
    // to be the wrong object, and this batch has already had two numbers turn out that way.
    //
    // The liveness term counts DISTINCT SYMBOLS heard from in a trailing window, not feed-wide
    // recency: one chatty name keeps a recency gauge green, which this batch measured directly
    // when three stablecoins carried the busiest decile of a 460-symbol pool.
    //
    // OUTSIDE the crypto-only block below: the refusal funnel is crypto because the mini-book
    // is, but the price cache holds both classes and Kyle asked for the VTS side to be covered.
    {
      const _now = Date.now();
      const _c = priceCache.getCachedPrice(symbol, _assetClass);
      recordSideAgeAttempt(
        { lane: 'vts', assetClass: _assetClass },
        {
          stage: 'vts_signal_birth',
          symbol: symbol,
          nowMs: _now,
          cacheEntryPresent: _c !== null,
          sidesCapturedAtMs: _c?.sidesCapturedAtMs ?? null,
          venueObservedAtMs: _c?.venueObservedAtMs ?? null,
          // `lastUpdatedAt` dates the MARK and is refreshed on every tick — which is exactly
          // WRONG for dating the sides (the W-3 defect) and exactly RIGHT for "when did we last
          // hear anything about this symbol". Same field, opposite verdicts, one job apart.
          symbolLastMessageAtMs: _c?.lastUpdatedAt ?? null,
          feedDistinctSymbolsInWindow:
            priceCache.countSymbolsWithMessageSince(_now - FEED_LIVENESS_WINDOW_MS),
          // Both counts, never one: their DIFFERENCE says whether REST is masking a WS outage.
          feedDistinctWsSymbolsInWindow:
            priceCache.countSymbolsWithWsMessageSince(_now - FEED_LIVENESS_WINDOW_MS),
          feedWindowMs: FEED_LIVENESS_WINDOW_MS,
        },
      );
    }

  if (_assetClass === 'crypto_spot') {
    // ⛔⛔ ROW `8c` (P1): D3's LADDER, NOT THE BOOK ALONE — the same change as the active lane at
    // `signal-orchestrator.ts`, for the same measured reason. The VTS reading was even starker:
    // 272 of 273 refused, ALL `no_book`, live at 2026-09-13T05:40Z. The socket carries a book for
    // the two symbols we hold; the rest of the universe is REST-priced and DOES carry real,
    // dated sides. ⛔ STILL A SHADOW — nothing consumes the result.
    const _lbBook = krakenWebSocketAdapter.getBookForFill(symbol);
    const _lbNow = Date.now();
    // Own read: the probe block above scopes its `_c` to itself, and reaching into another
    // block's variable would couple two shadows that are deliberately independent.
    const _lbCache = priceCache.getCachedPrice(symbol, 'crypto_spot');
    // An unreadable knob skips this SHADOW recording only (boot asserts the rows; nothing here gates a VTS trade).
    let _lbKnobs: ReturnType<typeof readCryptoLevelBuildKnobs> | null = null;
    try { _lbKnobs = readCryptoLevelBuildKnobs(); } catch { _lbKnobs = null; }
    if (_lbKnobs !== null) {
    const _lbSel = selectTouchPrice(
      {
        book: _lbBook
          ? {
              bid: _lbBook.bids.length > 0 ? _lbBook.bids[0].price : null,
              ask: _lbBook.asks.length > 0 ? _lbBook.asks[0].price : null,
              stampMs: _lbNow - _lbBook.ageMs,
              arrivalMs: _lbBook.updatedAtMs,
              clockBasis: 'receipt',
              producer: 'kraken_ws_book',
            }
          : null,
        bookEligible: true,
        // #1220: a book the checksum circuit breaker refused records `book_untrusted`, never `book_not_eligible`.
        bookTrusted: krakenWebSocketAdapter.isBookTrusted(symbol),
        // ⛔ ONE HOME, shared with the orchestrator (Langston BLOCKER-1) — the stamp choice is
        // fixtured in `touch-price.ts` rather than repeated as a comment in two files.
        ticker: tickerLegFromCachedQuote(_lbCache),
        tickerBasis: 'ticker_bbo',
      },
      _lbNow,
      { maxAgeMs: _lbKnobs.maxAgeMs, maxSpreadFraction: _lbKnobs.maxSpreadFraction },
    );
    // One ceiling governs both rungs, at `level_basis.level_build_max_age_ms` — stated with its
    // name as `touch-price.ts:50` requires of whoever wires this.
    recordTouchSelection({ lane: 'vts', assetClass: _assetClass, stage: 'vts_signal_birth' }, _lbSel, symbol);
    }
  }

  const stratDetectIndicators = {
    vwap: mceContext.indicators.vwap,
    sma: mceContext.indicators.sma,
    currentPrice: mceContext.indicators.currentPrice,
    volume: mceContext.indicators.volume,
    high24h: mceContext.indicators.high24h,
    low24h: mceContext.indicators.low24h,
    atr: mceContext.indicators.atr,
    dbsScore: propagatedDbs?.score,
    dbsCategory: propagatedDbs?.category,
    dbsSlope: propagatedDbs?.slope,
    // B-XSTOCK-DBS-TO-STRATEGIES (#1235, OBJ-1c): the B63 Item-12 Variant-E numbers (4×ATR stop, 3R
    // target) are settings, not literals. Read ONLY inside the strong-trend arm (Langston r4-1): the
    // rows are seeded for crypto_spot alone, so an unconditional read would throw for any class
    // without a row. This function already refuses a non-crypto class at its top (8a-P4c P13), so the
    // gate is a second fence, not the only one.
    strongTrendGeometryOverride: isStrongTrendLane
      ? readStrongTrendGeometryOverride(_assetClass)
      : undefined,
  };

  // Build patternInput from detected patterns (same as orchestrator lines 1048-1070)
  // Batch 44: Always normalize detected pattern name through normalizePatternToCanonical()
  // before passing to strategy detect(). This is the single source of truth for pattern
  // name mapping (PATTERN_TO_CANONICAL in canonical-regime-strategy-map.ts).
  // B57 Fix: Match pattern to strategy's expected patternType instead of global best
  // When canonicalPatternType is set (from strategyOverride), filter to matching patterns first
  const matchingPatterns = canonicalPatternType
    ? detectedPatterns.filter((p: any) => normalizePatternToCanonical(p.pattern) === canonicalPatternType)
    : detectedPatterns;
  const bestDetectedPattern = matchingPatterns.length > 0
    ? matchingPatterns.reduce((best: any, p: any) => p.strength > best.strength ? p : best, matchingPatterns[0])
    : null;

  const canonicalPatternName = bestDetectedPattern
    ? normalizePatternToCanonical(bestDetectedPattern.pattern)
    : null;

  const stratPatternInput: PatternInput | null = bestDetectedPattern ? {
    pattern: canonicalPatternName ?? bestDetectedPattern.pattern,
    direction: bestDetectedPattern.direction as 'BUY' | 'SELL',
    strength: bestDetectedPattern.strength,
    metadata: {
      ...bestDetectedPattern,
      parentHigh: bestDetectedPattern.metadata?.parentHigh ?? (candles.length >= 2 ? candles[candles.length - 2].high : 0),
      parentLow: bestDetectedPattern.metadata?.parentLow ?? (candles.length >= 2 ? candles[candles.length - 2].low : 0),
      compressionRatio: bestDetectedPattern.metadata?.compressionRatio ?? 0.5,
      pinbarLow: bestDetectedPattern.metadata?.pinbarLow ?? (candles.length > 0 ? candles[candles.length - 1].low : 0),
      engulfingLow: bestDetectedPattern.metadata?.engulfingLow ??
        (candles.length >= 2 ? Math.min(candles[candles.length - 1].low, candles[candles.length - 2].low) : 0),
      engulfRatio: bestDetectedPattern.metadata?.engulfRatio ?? 1.0,
      hasGap: bestDetectedPattern.metadata?.hasGap ?? false,
      recoveryRatio: bestDetectedPattern.metadata?.recoveryRatio ?? 0,
      aPointLow: bestDetectedPattern.metadata?.aPointLow,
      bPointHigh: bestDetectedPattern.metadata?.bPointHigh,
      cPointLow: bestDetectedPattern.metadata?.cPointLow,
      cPointHigh: bestDetectedPattern.metadata?.cPointHigh,
    }
  } : null;

  // Call strategy-specific detect function (replaces generic volatility formula)
  // B-ORCH-BAR-TIME (row 99c, P5): the one documented cast to the detects' input type (`ohlc-bars.ts`).
  const detectBars = ohlcSeriesAsDetectBars(ohlcData);
  // B79.0j: thread symbol + assetClass for ORB (other strategies ignore them).
  // P19-B4a (C4 / #230): reuse the captured _assetClass (non-null past the :981
  // function-entry skip) instead of re-resolving with a `?? 'crypto_spot'` default —
  // an unclassifiable symbol already returned null above, so no mislabel can occur.
  const _resolvedAssetClass = _assetClass;
  // reorg-B3.3 (2026-06-24): crypto VTS path opts into 'tag' — the QUALITY/EV guards (rr_below_min,
  // unreachable) no longer DROP the signal at the strategy; they fall through tagged, then the existing
  // reorg-B3.2 normalizer below (:~1189) re-derives the same verdict, sets vtsGateVerdict, and simulates
  // to close. This is what makes reorg-B3.2 stop being inert (the strategy was dropping upstream of it).
  // ACTIVE/LIVE (the orchestrator) omit the arg → default 'enforce' → suppression unchanged. (Option A:
  // xStock eval-cycle stays default-'enforce' this batch; un-strangled in reorg-B3.3x.)
  const strategySignal = callStrategyDetect(strategy, stratDetectIndicators, detectBars, stratPatternInput, symbol, _resolvedAssetClass, 'tag');

  if (!strategySignal) {
    console.log(`[HF6][VTS] ${symbol}: Strategy ${strategy} returned null - conditions not met, skipping`);
    return null;
  }

  // Use strategy-computed entry/stop/target (replaces generic volatility formula)
  strategySignal.symbol = symbol;
  const entryPrice = strategySignal.entryPrice;
  const stopLoss = strategySignal.stopPrice;
  // reorg-B2 (Piece A): central target-floor lift + universal RR gate (per-class) — the VTS
  // convergence point. VTS calls strategyEngine.detect* DIRECTLY (not via the orchestrator),
  // so the SAME normalizer must run here too, or sim-to-live target parity breaks.

  // ── F-G-1 (OBJ-3, VTS lane) — VENUE PRICE GRID: TAG ONLY, NEVER DROP ────────────────────
  // Langston's ruling 2026-08-28. VTS runs its guards under 'tag' by design, and a drop arm on
  // missing grid data would re-create the 95-97% strangle reorg-B3.2 undid. So this ANNOTATES
  // and the simulation continues on the NATIVE geometry below, unchanged.
  // ⛔ THE INSERTION POINT IS HERE, PER-LANE, AND NOT AT `callStrategyDetect`. That dispatcher has
  // TWO production callers, and the xStock ACTIVE signal's geometry is born inside this same VTS
  // lane (`eval-cycle.ts`'s `strategySignal` geometry read feeds its `dispatchXstockActiveSignal` call). Rounding or refusing
  // in the dispatcher would reach into the active path and delete a signal BEFORE
  // `recordActiveSignalsGenerated` counts it — the denominator defect, one lane up.
  const _gridTag = evaluateGridForTagging(
    entryPrice, stopLoss, strategySignal.targetPrice,
    resolveVenueGrid(symbol, _assetClass).tick,
    { minStopDistanceBps: GLOBAL_CONSTANTS.MIN_STOP_DISTANCE_BPS },
  );
  // COUNT IT WHERE IT CAN BE SEEN. Langston: routes/vts.ts:1639 sources its rejections from
  // `getSkippedSignalsSummary` -- the `logSkippedSignal` path -- and A TAG IS NOT A SKIP, so
  // nothing tagged here would ever appear there. These counters ride the existing
  // `VTSEvalSnapshot` -> `getVTSEvalRolling24h()` -> VTS diagnostics route path instead.
  // ⚠️ AND THE DENOMINATOR IS COUNTED FIRST, DELIBERATELY. `gridEvaluated` increments on EVERY
  // signal that reaches here, before any verdict, so a verdict count can never exceed the
  // population it is drawn from -- the same reconcile trap I hit on the paper side and which
  // Langston flagged carries identically here.
  if (counters) {
    counters.gridEvaluated = (counters.gridEvaluated ?? 0) + 1;
    // ⛔ A NESTED RECORD, NOT ONE FIELD PER VERDICT. The rolling-24h aggregator is a FIXED LIST
    // of explicit field additions, so a new top-level key would be SILENTLY DROPPED between the
    // per-cycle snapshot and the rolling window the diagnostics route serves -- present in the
    // cycle, absent from the tab, and nothing would fail. One record with one generic merge means
    // a verdict added later appears on its own instead of vanishing.
    (counters.gridTags ??= {});
    counters.gridTags[_gridTag.verdict] = (counters.gridTags[_gridTag.verdict] ?? 0) + 1;
  }
  if (_gridTag.isWiringBug) {
    // A WIRING problem, not a quality verdict — loud, like `invalid_atr`, and never coerced
    // into a quality bucket where it would read as a property of the signal.
    console.error(
      `[F-G-1][VTS_GRID_WIRING] ${symbol}/${strategy} verdict=${_gridTag.verdict} — OURS, not the signal's; ` +
      // ⛔ NAME THE BUCKET, DO NOT ENUMERATE IT. This line used to hardcode "no venue grid
      // resolved" while printing a verdict that may be `short_side_unexercised` — self-refuting on
      // its own line the moment the set grew. Langston, at the ref.
      `simulating on native geometry and tagging. Cause is the verdict; see shared/venue-grid-verdicts.ts.`,
    );
  }

  const _b2Gate = getPerClassTargetGate(_assetClass, strategy);
  const _b2 = normalizeAndGateTarget({
    entryPrice, stopPrice: stopLoss, targetPrice: strategySignal.targetPrice,
    minRR: _b2Gate.minRR,
    atr: mceContext.indicators.atr, reachAtrMax: _b2Gate.reachAtrMax,
  });
  // ★ #371 normalizer-side ATR capture (VTS path — same bucket key as the guard side).
  // mark-2 fix (Langston-confirmed 2026-08-17): the old `strategyOverride?.strategyKey` gate meant the
  // DSS single-strategy path (no override) recorded NO normalizer sample — crypto paired-n accrued 0/day
  // while xStock's unconditional eval-cycle call paired ~1:1. The local `strategy` is the canonical key
  // on BOTH paths (:1441 override / :1456 DSS selection), and `_assetClass` is the entry-resolved class
  // (non-null here per the :1546 P19-B4a rule — never re-resolve). Pre-fix crypto windows are a
  // known-blind population on this path; never merge them with post-fix samples in one bucket.
  try { recordNormalizerAtr(strategy, _assetClass, mceContext.indicators.atr); } catch { /* never blocks */ }
  // reorg-B3.2 (2026-06-24, CC-B + Langston + Kyle consensus): VTS = TAG-DON'T-DROP for the QUALITY/EV
  // gates. The reorg-B2 gate, wired here for sim-to-live target parity, collapsed VTS volume 95-97%
  // (opens ~150/day → 3-5/day, staging-confirmed) by hard-dropping every gated signal — strangling the
  // learning engine AND making reorg-B2.3 CIRCULAR (you cannot calibrate the RR floor from a population
  // the floor already filtered; only the REALIZED win/loss of rejected trades can falsify the floor).
  // Fix: on the VTS (telemetry-only learning) path, the QUALITY gates (rr_below_min, unreachable) now
  // LABEL the trade with their verdict and let it simulate to a close with the strategy's NATIVE target
  // — capturing the counterfactual outcome the active gate would reject. Only DATA-VALIDITY failures
  // (invalid_atr, invalid_geometry) still DROP, because simulating garbage isn't learning signal. The
  // ACTIVE + LIVE paths keep the gate SUPPRESSING (same gate eval, different disposition per path); the
  // verdict rides onto the trade record (vtsGateVerdict, below) so analysis can always filter back to
  // the gate-passing "what active would do" view.
  let vtsGateVerdict: 'passed' | 'rr_below_min' | 'unreachable' = 'passed';
  if (!_b2.ok) {
    if (_b2.reason === 'rr_below_min' || _b2.reason === 'unreachable') {
      // QUALITY/EV gate: TAG-AND-SIMULATE on the VTS learning path (no drop). POSITIVE-NARROW on the two
      // quality reasons so vtsGateVerdict assigns type-safely under strict-null — TargetNormalizeResult
      // is a FLAT type, so `!_b2.ok` does NOT narrow `_b2.reason` (Langston Step-4 catch). This also
      // future-proofs: a NEW reason added to the normalizer later falls through to the DROP default
      // below rather than being silently mistagged as a quality verdict.
      vtsGateVerdict = _b2.reason;
      console.log(`[reorg-B3.2][VTS][TAG_NO_DROP] ${symbol}/${strategy} would-gate=${_b2.reason} rr=${_b2.rr.toFixed(2)} — simulating anyway for learning data (active path still suppresses).`);
    } else {
      // DROP — data-validity garbage (invalid_atr, invalid_geometry, or any unknown/missing reason),
      // never a learning signal. invalid_atr stays LOUD (wiring/data bug, full parity with the active path).
      if (_b2.reason === 'invalid_atr') {
        console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${strategy} — ATR unavailable (mceContext.indicators.atr missing). Wiring bug — investigate.`);
      }
      logSkippedSignal({ symbol, reason: _b2.reason === 'invalid_atr' ? 'Target_Invalid_ATR' : 'Target_Invalid_Geometry', regime, strategy, source: 'VTS' });
      setNullReason(_b2.reason === 'invalid_atr' ? 'target_invalid_atr' : 'target_invalid_geometry');
      return null;
    }
  }
  // Gate PASSED → _b2.targetPrice (reorg-B2.1 dropped the floor-lift, so this already equals the native
  // target). TAG-DON'T-DROP → the strategy's NATIVE target so the realized outcome reflects the real signal.
  const takeProfit = _b2.ok ? _b2.targetPrice : strategySignal.targetPrice;

  // Batch 47f15: Setup-hash suppression — block re-entry if same entry/stop/target
  const setupKey = `${symbol}:${strategy}`;
  const currentHash = computeSetupHash(entryPrice, stopLoss, takeProfit);
  const prevHash = lastSetupHash.get(setupKey);
  if (prevHash && prevHash === currentHash) {
    setNullReason('identical_setup_suppressed');
    return null;
  }

  // Compute proportional target distance for downstream calcs (lines 653, 665)
  const dynamicTarget = Math.abs(takeProfit - entryPrice) / entryPrice;
  const spread = priceData.ask > 0 && priceData.bid > 0
    ? (priceData.ask - priceData.bid) / priceData.price
    : 0.001;
  
  // Phase 14: Real strategy score calculation (no Math.random)
  const hybridScore = computeRealHybridScore(strategy, mceContext.indicators, ohlcData, regime);
  // B79.0n.SCORING (2026-05-26): assetClass threaded for per-class cache-key isolation.
  // Reuses _resolvedAssetClass captured at line 1086 (safeResolveAssetClass + crypto_spot fallback).
  const predictiveConfidence = getPredictiveConfidence(_resolvedAssetClass, symbol, regime, strategy);

  // B62: Half-wired DBS modifier removed. Was dead code — biasModifier was computed
  // but never consumed. See B61 provisional findings report.

  // Phase 15b B61: observational telemetry emit (no-op unless DT_PHASE15B_DBS_TELEMETRY=1).
  // Half-wire removed — emitter retained for audit continuity.
  const biasCategory = mceContext.directionalBias?.category ?? 'NEUTRAL';
  emitConsumerTelemetry({
    cycleId: Date.now(),
    site: 'vts-runner.ts:877',
    symbol,
    strategy,
    dbsCategory: biasCategory,
    dbsModifier: 1.0,
    confidencePreDBS: predictiveConfidence,
    confidencePostDBS: predictiveConfidence,
    finalScorePreDBS: hybridScore,
    finalScorePostDBS: hybridScore,
    dbsApplied: false,
  });
  
  // ══════════════════════════════════════════════════════════════════════════════
  // Directive 11.7R-E: HARD GOVERNANCE FILTER (BEFORE SCORING)
  // ══════════════════════════════════════════════════════════════════════════════
  // This is the authoritative enforcement point. If a strategy is not eligible:
  // - ❌ Never scored
  // - ❌ Never ranked  
  // - ❌ Never generates a virtual trade
  // ══════════════════════════════════════════════════════════════════════════════
  // Phase 14: Governance gate REMOVED from VTS path — generates trades for ALL strategies
  // Governance remains in active trading path (active-execution-engine.ts processSignal)

  // Compute global stability (kept for observability — stored on trade record)
  const stabilityResult = computeGlobalStability(
    zScoreResult.isWarmedUp ? Math.abs(zScoreResult.zScores.volZ) : 0.5,
    zScoreResult.isWarmedUp ? zScoreResult.zScores.volZ : 0,
    predictiveConfidence
  );
  const regimeStability: RegimeStability = stabilityResult.stability;
  // ══════════════════════════════════════════════════════════════════════════════
  
  // ══════════════════════════════════════════════════════════════════════════════
  // 11.7S DELETED — B-SIZING-DEC-RESTORE obj-10 (Kyle-directed, 2026-08-07)
  // ══════════════════════════════════════════════════════════════════════════════
  // The class-less stability→posture damper is GONE, not disabled. It was modulating
  // the VTS trades we LEARN from (DEFENSIVE ×0.6 on ~900/day, SURVIVAL ×0.25 on ~741/day),
  // which is exactly the contamination Kyle called out: "we are learning from trades
  // affected by a mechanism we plan to replace."
  //
  // INTERIM STATE until the AMR flag flips to active: NO POSTURE MODULATION IN VTS AT ALL.
  // Not a 1.0 multiply left in place — the multiplications are removed. Posture returns
  // only through the AMR's per-class dials, which will be the single posture writer.
  //
  // The trade STAMP is kept for observability + the Phase-25 contamination partition,
  // and its interim value is NAMED (not inferred) so a reader can tell interim rows apart.
  const strategyMode: StrategyMode = INTERIM_NO_POSTURE_MODE;
  
  // 11.7S: Confidence floor check — VTS COLD-START BYPASS
  // VTS is a simulation system that generates virtual trades for ML calibration.
  // Blocking signals at the confidence floor creates a cold-start paradox:
  //   no trades → no data → confidence stuck at 0.50 → no trades (forever).
  // The bypass lets VTS generate trades so the ML calibration service can compute
  // real confidence values. The mode overlay (position sizing, stops) still applies.
  // Downstream gates (Net EV kernel, ROI gate, strategy guardrails) remain active.
  // The 11.7S confidence-floor check is deleted with the mechanism. VTS bypassed it
  // anyway (the cold-start paradox documented below), so removing it changes no VTS
  // behaviour — it only stops logging a floor derived from a deleted overlay.
  //
  // VTS COLD-START context, preserved because the reasoning still holds: VTS is a
  // simulation system generating virtual trades for ML calibration. Blocking at a
  // confidence floor creates a cold-start paradox — no trades → no data → confidence
  // stuck at 0.50 → no trades, forever. Downstream gates (Net EV kernel, ROI gate,
  // strategy guardrails) remain active and are the real filters here.
  console.log(`[VTS][POSTURE] none (11.7S deleted; AMR inactive) — stamp=${strategyMode}`);
  // ══════════════════════════════════════════════════════════════════════════════
  
  // Directive 11.4H.4A Task 1: Use dynamic regime scoring based on ADX + volatility
  const regimeScoreRaw = calculateRegimeScore(regime, {
    adx: regimeResult.adx,
    volatility: regimeResult.volatility
  });
  const regimeWeight = regimeScoreRaw / 100; // Normalize to 0-1 range for finalScore calculation
  const decayPenalty = computeRealDecayPenalty(); // Phase 14: 0 for fresh signals

  // #558 A3: the DERIVED consumers of this finalScore are re-sourced off it — expectedEdge →
  // taker.netEV/entryPrice, predictedProfit → taker.rawEV/entryPrice, and the VTS log → the
  // policy-selected netEV; the ablation metadata dropped. ⚠️ The call itself is KEPT (not removed as Step-1 planned): the
  // crypto archiveSignalEval at ~:2623 ALSO reads this const and feeds the #582 signal_eval sink
  // (active-path co-fed) — a consumer past the Step-1/2 enumeration range, caught by tsc here. So
  // the crypto computeFinalScore call rides #582 alongside the xStock eval-cycle:656 caller; both
  // (and the function) become deletable only when #582 retires the archiver's finalScore (#586).
  const finalScore = computeFinalScore(hybridScore, predictiveConfidence, regimeWeight, decayPenalty);

  // B79.0n.MCE: assetClass REQUIRED — resolved from the symbol.
  // P19-B4a (C4 / #230): reuse the captured _assetClass (non-null past the :981 skip)
  // rather than re-resolving with a crypto_spot default — no mislabel-by-construction.
  const costMetrics = getCachedCostMetrics(symbol, _assetClass);
  const frictionCost = (costMetrics.fee * 2) + (costMetrics.slippage * 2) + costMetrics.spread;
  
  const estimatedSlippage = costMetrics.slippage || 0.001;

  // P19-B8.5b (OBJ-3, #500): the predictiveConfidence×100 DI proxy is DELETED (rule 18 —
  // it was a 2026-02-03 carry-gap patch, e4ce3c55f, that fed the kernel a confidence-derived
  // stand-in and made VTS/active EV apples-to-oranges — FINDING B). The kernel now consumes
  // the REAL scanner-computed DI carried on the scan-batch pair (propagatedDi — the same B63
  // hard contract DBS rides). undefined → the kernel's documented DI default; NEVER fabricated.
  const DI = propagatedDi;

  // P19-B8.5c (#503): the STANDALONE computeNetExpectancyKernel call that lived here is
  // DELETED (rule 18, DELETED_COMPONENTS_LOG 2026-07-14). It passed `totalFriction` as a
  // round-trip FRACTION where the kernel contract requires PRICE-UNIT dollars, mis-scaling
  // friction by ~entryPrice× (direction flips at $1). The ONE computation site is now the
  // shared decideMakerTaker below, whose taker leg multiplies correctly (×entryPrice) —
  // former kernelResult consumers read `_vtsMtDecision.taker.*`; policy-selected
  // consumers read `_vtsPolicyDecision.chosenNetEV` after the overlay below.

  // ══════════════════════════════════════════════════════════════════════════════
  // P19-B7.2b (OBJ-A): the SHARED maker/taker best-of-both entry decision.
  // The VTS calls the SAME `decideMakerTaker` the active path uses (F6 — one shared
  // function, no duplicated economics), HERE, BEFORE the VTS Net-EV gate below, so the
  // VTS first prices both arms, then the fill-policy overlay selects the admissible
  // arm whose netEV the gate evaluates (Kyle: the decision is a service
  // SHARED across active-live, active-paper, AND the VTS). NOTE (Kyle 2026-07-01): the
  // VTS has NO SQE — this decision is standalone and unrelated to the SQE; on the
  // ACTIVE path the shared decision sits just BEFORE the SQE (not inside it — the SQE
  // stays calculation-free, a pure quality gate). P19-B8.5c (#503): this decision is
  // the lane's ONLY kernel-computation site (the former standalone call above is
  // deleted — it carried the fraction-as-dollars friction units bug); `decision.taker`
  // is the full taker-leg kernel decomposition every downstream consumer reads.
  // Data-fenced: VTS maker fills are model-vs-model (non-calibration); real adverse
  // selection is Phase-21.
  // ══════════════════════════════════════════════════════════════════════════════
  const _vtsFriction = getFrictionForAssetClass(_assetClass);
  const _vtsMtDecision = decideMakerTaker({
    entryPrice,
    // B-PRICE-SIDE-BY-JOB: declared EXPLICITLY rather than defaulted. The VTS lane is the second
    // level-setting hand-off (census §9 W-1) and is still mid-priced, so the historic friction
    // arithmetic is correct here. It is named in W-1 precisely so it cannot be forgotten when
    // the active lane is sided — wiring only the orchestrator would leave the LEARNING
    // population on the old basis while every active-path check read as fixed.
    levelGeometry: 'mid' as const,
    entryPriceMaker: entryPrice,
    stopPrice: stopLoss,
    targetPrice: takeProfit,
    costs: costMetrics,
    feeRateMaker: _vtsFriction.feeRateMaker,
    feeRateTaker: _vtsFriction.feeRateTaker,
    DI,
    sourcePool,
    dbsScore: propagatedDbs?.score,
    minPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_floor',     _VTS_GK),
    maxPWin:      getCachedNumberRequired('expectancy_kernel',     'pwin_ceiling',   _VTS_GK),
    diPWinFactor: getCachedNumberRequired('directional_integrity', 'di_pwin_factor', _VTS_GK),
    // P19-B8.5a (OBJ-1, FIX-1): the measured flat pWin base rate (per-class DB knob) — path
    // symmetry with gen + RTB refresh; finalScore no longer tints the VTS chosenNetEV either.
    signalStrength: getCachedNumberRequired('scoring_base', 'flat_pwin_base',
      { exchange: '*', assetClass: _assetClass, strategy: '*', regime: '*' }),
    // P19-B7.2b (Langston Step-4 confirm B): canonicalize before the family lookup — the
    // shared decideMakerTaker urgency must key on the canonical strategy name (normalizeStrategy
    // cures the `range_trading`→`range_trade` drift; identity on already-canonical tokens), so a
    // raw token can't collapse to default urgency and mis-pick maker/taker. Parity with the RTB path.
    urgencyClass: entryUrgencyClassForFamily(STRATEGY_FAMILY_MAP[normalizeStrategy(strategy)]),
    haircut: resolveMakerTakerHaircut(_assetClass),
  });
  const _vtsEntryFillPolicy = resolveFillPolicy(_assetClass, 'entry');
  const _vtsPolicyDecision = applyMakerTakerFillPolicy(_vtsMtDecision, _vtsEntryFillPolicy, VTS_NET_EV_FLOOR);
  if (!_vtsPolicyDecision.admitted) {
    console.log(`[B-CLASS-LEG-FILL-MODE][VTS_POLICY_REJECT] ${symbol}/${strategy}: policy=${_vtsEntryFillPolicy} reason=${_vtsPolicyDecision.reason}`);
    setNullReason('fill_policy_rejected');
    return null;
  }
  // The per-side entry fee actually used by the chosen mode (carried onto the trade record).
  const _vtsEntryFeeRate = _vtsPolicyDecision.chosenMode === 'maker' ? _vtsFriction.feeRateMaker : _vtsFriction.feeRateTaker;
  console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategy}: chose ${_vtsPolicyDecision.chosenMode} policy=${_vtsEntryFillPolicy} (taker=${_vtsMtDecision.takerNetEV.toFixed(6)}, maker-adj=${_vtsMtDecision.makerNetEVAdjusted.toFixed(6)})`);

  // Batch 52 Fix 19C: All byStrategy counter increments moved to caller (runPhase10SimulationCycle)
  // to prevent double-counting. Inner function only sets nullReason for caller to classify.

  // Batch 18L Option A: VTS-specific relaxed Net EV gate
  // Active trading still uses strict netEV > 0 (in signal-orchestrator.ts)
  // VTS allows marginally negative EV for ML boundary learning
  // Signals with slightly negative EV teach the model where the profitability edge is
  // B-CLASS-LEG-FILL-MODE: gate on the policy-selected netEV. For maker_only this
  // is the adjusted maker arm even when the pre-policy best-of-both arm was taker.
  if (_vtsPolicyDecision.chosenNetEV <= VTS_NET_EV_FLOOR) {
    logSkippedSignal({
      symbol,
      reason: 'Net_EV_Negative',
      regime,
      signalType,
      strategy,
      source: 'VTS'
    });
    // P19-B8.5c (#503): taker/rawEV/friction now read from the decision's taker leg —
    // the single kernel site; friction prints in PRICE-UNIT dollars (was a fraction).
    console.log(`[18L][NetEV] Skipping ${symbol}: chosen ${_vtsPolicyDecision.chosenMode} Net EV=${_vtsPolicyDecision.chosenNetEV.toFixed(6)} <= ${VTS_NET_EV_FLOOR} (taker=${_vtsMtDecision.taker.netEV.toFixed(6)}, rawEV=${_vtsMtDecision.taker.rawEV.toFixed(6)}, friction=${_vtsMtDecision.taker.totalCost.toFixed(6)})`);
    // Batch 50: Mark as post-signal rejection so caller doesn't count as strategy null
    setNullReason('net_ev_rejected');
    return null;
  }
  
  // ══════════════════════════════════════════════════════════════════════════════
  // Batch 18L Option C: ROI gate SKIPPED for VTS
  // Active trading still enforces ROI gate (in signal-orchestrator.ts / SQE)
  // VTS relaxes this because:
  //   1. Net EV gate already validates trade geometry (even with relaxed floor)
  //   2. ROI gate is redundant filtering for ML learning purposes
  //   3. ML needs to see trades across ROI spectrum to learn optimal thresholds
  // The ROI values are still logged for ML feature extraction
  // ══════════════════════════════════════════════════════════════════════════════
  // B-4.5: fee REQUIRED on the ROI fns; pass the SAME resolved costs the
  // Net-EV gate above just used (costMetrics.fee = DB-governed per-class taker).
  const roiDetails = getROIDetails(entryPrice, takeProfit, regime, _assetClass, predictiveConfidence, costMetrics.fee, estimatedSlippage);
  if (!isSignalProfitable(entryPrice, takeProfit, regime, _assetClass, predictiveConfidence, costMetrics.fee, estimatedSlippage)) {
    console.log(`[18L][ROI_Gate] VTS BYPASS: ${symbol} ROI ${roiDetails.roiPercent} < min ${roiDetails.minROIPercent} — allowing for ML learning`);
  }
  
  // Directive 11.5 Task 5: Strategy-Specific Guardrails
  // Require ADX > 25 for SMA-based trend strategies (only meaningful in trending markets)
  if (strategy === 'sma_trend_ride' && regimeResult.adx < 25) {
    logSkippedSignal({
      symbol,
      reason: 'ADX_Guard',
      regime,
      signalType,
      strategy,
      source: 'VTS'
    });
    console.log(`[11.5][Guard] Skipping ${symbol}: SMA Trend requires ADX > 25, got ADX=${regimeResult.adx.toFixed(1)}`);
    return null;
  }
  
  // Note: Directive 11.7R-E hard governance filter applied before scoring (lines 386-418)
  // Note: Directive 11.7S mode overlay assigned after governance (lines 421-444)
  // If we reach here, strategy is eligible for execution with mode overlay applied
  
  // B-NULL-REASON-LOCAL (#1178): the first await of this evaluation. A decline before it had no I/O
  // wait inside the call, but the caller's read still follows the microtask hop at the call's
  // resolution, where a queued writer can land — that is what `crossedUnexposed` counts. A decline
  // after it also spans this I/O wait, so the read counts it as exposed.
  markNullReasonAwaitReached();
  const portfolioValue = await getPortfolioValue();
  const riskPerTrade = await getRiskPerTrade();
  const basePositionSize = computePositionSize(portfolioValue, riskPerTrade, entryPrice, stopLoss, riskMultiplier);
  
  // 11.7S size multiplier DELETED (obj-10) — no posture damper on the learning substrate.
  const positionSize = basePositionSize;
  
  // Directive 11.6H: Compute capital allocation - fixed USD exposure capped at 25% of portfolio
  const maxPositionSize = portfolioValue * 0.25;
  const dollarValue = Math.min(positionSize, maxPositionSize);
  
  // Directive 11.6H: Convert to variable quantity based on entry price
  const quantity = dollarValue / entryPrice;
  
  // Directive 11.7S: Apply mode overlay to stop loss and take profit distances
  // B63 Item 14: Strong-trend lane mode-overlay BYPASS. Trades routed via quant-strong_trend
  // use their NATIVE geometry (no mode-overlay multiplication). Rationale: mode-overlay's
  // asymmetric stop×1.2 + target×0.8 (DEFENSIVE) or stop×1.5 + target×0.6 (SURVIVAL) silently
  // destroys the 2:1 (strong_bull_trend) or 3:1 (vwap_pullback Variant E) RR that the
  // strong-trend archetype requires. Reversal/continuation archetypes still use the overlay
  // as designed — the bypass is SCOPED to the strong-trend lane only.
  const useNativeGeometry = sourcePool === 'quant-strong_trend';
  const stopDistance = entryPrice - stopLoss;
  const targetDistance = takeProfit - entryPrice;
  // 11.7S stop/TP multipliers DELETED (obj-10). Native geometry was already exempt;
  // now every path uses the unmodulated distances.
  const adjustedStopDistance = stopDistance;
  const adjustedTargetDistance = targetDistance;
  const adjustedStopLoss = entryPrice - adjustedStopDistance;
  const adjustedTakeProfit = entryPrice + adjustedTargetDistance;
  
  console.log(`[VTS][11.6H][Sizing] ${symbol}: $${dollarValue.toFixed(2)} exposure → ${quantity.toFixed(6)} units @ $${entryPrice.toFixed(4)}`);
  
  // Batch 45: Post-close re-entry cooldown (B72: from module_constants)
  const cooldownKey = `${symbol}:${strategy}`;
  const lastClose = recentCloses.get(cooldownKey);
  if (lastClose && Date.now() - lastClose < getReentryCooldownMs()) {
    setNullReason('reentry_cooldown');
    return null;
  }

  // B63 Item 11 — Strong-trend lane arbitration. When a pair is routed via the strong-trend
  // lane, multiple strategies (currently strong_bull_trend + vwap_pullback) are eligible to
  // fire on the SAME pair in the SAME cycle. Scope doc committed to a tie-break rule; we
  // implement it here as first-claim-wins (same pattern as the existing per-strategy duplicate
  // guard immediately below).
  //
  // Rationale for first-claim-wins vs strict R-multiple arbitration:
  //   (a) strategy dispatch iterates serially per pair — the first strategy to produce a valid
  //       signal wins by natural order. R-multiple tie-break would require collecting all
  //       lane-eligible signals before opening any, which is a larger refactor.
  //   (b) practically, vwap_pullback (requires pullback-to-VWAP + reversal pattern) and
  //       strong_bull_trend (requires Donchian breakout + anti-exhaustion) rarely satisfy
  //       their entry conditions on the same bar — same-cycle conflicts should be uncommon.
  //   (c) extending to explicit R-multiple arbitration remains available as a follow-up.
  //
  // Null-reason: strong_trend_lane_conflict (distinguishable in logs from duplicate_position).
  if (sourcePool === 'quant-strong_trend') {
    const strongTrendLaneStrategies = new Set(['strong_bull_trend', 'vwap_pullback']);
    const laneConflict = Array.from(openVirtualTrades.values()).find(t =>
      t.symbol === symbol &&
      t.strategy !== strategy &&
      strongTrendLaneStrategies.has(t.strategy)
    );
    if (laneConflict) {
      console.log(`[B63][Item 11][LANE_CONFLICT] ${symbol}: ${strategy} blocked — already open via ${laneConflict.strategy} in strong-trend lane`);
      setNullReason('strong_trend_lane_conflict');
      return null;
    }
  }

  // Batch 19G HF1: Strict duplicate guard — only 1 open trade per symbol+strategy combo
  // Previously allowed 3 (Batch 18L Option B), now aligned with active trading policy
  const existingTradeCount = Array.from(openVirtualTrades.values()).filter(t =>
    t.symbol === symbol && t.strategy === strategy
  ).length;
  if (existingTradeCount >= getVtsMaxConcurrentPerCombo()) {
    logSkippedSignal({
      symbol,
      reason: 'Duplicate_Position_Max',
      regime,
      signalType,
      strategy,
      source: 'VTS'
    });
    console.log(`[18L][DUP_GUARD] Skipping ${symbol}/${strategy}: ${existingTradeCount}/${getVtsMaxConcurrentPerCombo()} concurrent VTS trades`);
    // Batch 50: Mark as post-signal rejection so caller doesn't count as strategy null
    setNullReason('duplicate_position');
    return null;
  }

  // Batch 53 Fix 2: Entry validation — verify current market price is viable for the trade
  // Prevents zero-duration trades caused by opening at a calculated entry while market price
  // has already moved past the stop or target. Direction-aware: for long trades, current price
  // must be above stop and below target with enough room after friction.
  const currentMarketPrice = priceData.price;
  const minViableDistance = frictionCost * currentMarketPrice * 2; // At least 2× friction cost of room
  if (currentMarketPrice <= adjustedStopLoss) {
    console.log(`[B53][ENTRY_GUARD] ${symbol}/${strategy}: Market price ${currentMarketPrice.toFixed(6)} already at/below stop ${adjustedStopLoss.toFixed(6)} — trade not viable`);
    setNullReason('price_past_stop');
    return null;
  }
  if (currentMarketPrice >= adjustedTakeProfit - minViableDistance) {
    console.log(`[B53][ENTRY_GUARD] ${symbol}/${strategy}: Market price ${currentMarketPrice.toFixed(6)} already near/past target ${adjustedTakeProfit.toFixed(6)} (minDist=${minViableDistance.toFixed(6)}) — trade not viable`);
    setNullReason('price_past_target');
    return null;
  }

  // Directive 11.8C: Trade ID includes strategy for unique identification
  // Format: vts_{symbol}_{strategy}_{timestamp}
  const tradeId = `vts_${symbol.replace('/', '_')}_${strategy}_${Date.now()}`;
  
  // Check if we can accept more open trades
  const maxOpenTrades = getMaxOpenTrades();
  // P19-B7.2c: the slot cap counts REAL (non-twin) trades only — a tagged twin must
  // never consume a slot a real trade could use (Langston twin-integrity item; the
  // predicate is the TYPED mtTwin tag, so an untagged trade can never be exempted).
  const _nonTwinOpenCount = Array.from(openVirtualTrades.values()).filter((t) => t.mtTwin !== true).length;
  if (_nonTwinOpenCount >= maxOpenTrades) {
    console.log(`[11.6][VTS] Max open trades reached (${maxOpenTrades}), skipping new trade for ${symbol}`);
    // Batch 50: Mark as post-signal rejection so caller doesn't count as strategy null
    setNullReason('max_open_trades');
    return null;
  }

  // B67.3 — Per-underlying position cap check (VTS-mirror gate).
  // Default disabled (shadow mode) at ship; logs would-reject without
  // actually rejecting until module_constants flag flips. Cohort 1 (control)
  // bypasses the cap during the A/B observation window. Same gate as the
  // active-trading path in signal-orchestrator.
  try {
    // P19-B7.2c: twins excluded from the clustering/per-underlying gate too (typed tag).
    // Same-class opens only (the filter is inside the cap); `_assetClass` is the entry-resolved class, and every open
    // record carries its own (set at open, and from the asset_class column on rehydration).
    const openPositions = Array.from(openVirtualTrades.values())
      .filter((t) => t.mtTwin !== true)
      .map((t) => ({ symbol: t.symbol, assetClass: t.assetClass }));
    const capDecision = await checkPerUnderlyingCap({ symbol, assetClass: _assetClass }, openPositions);
    console.log(formatDecisionLog(symbol, capDecision));
    if (!capDecision.allowed) {
      setNullReason('per_underlying_cap');
      return null;
    }
  } catch (err) {
    // ⛔ B-SIZING-DEC-RESTORE 2d (P-9): the VTS REFUSES too — COUNTED AND SURFACED, never silent (Langston: a silent
    // refusal window is the #596 representativeness hole, absence correlating with what broke). Its own null reasons,
    // distinct from `per_underlying_cap` (a real cap reject) and from each other.
    const why = classifyPerUnderlyingCapFailure(err);
    console.error(`[B-SIZING-DEC-RESTORE][PER_UNDERLYING_CAP_UNAVAILABLE reason=${why}][VTS] ${symbol}: refused —`, err instanceof Error ? err.message : err);
    setNullReason(`per_underlying_cap_unavailable_${why}`);
    return null;
  }
  
  // Directive 11.6: Create open virtual trade for real-price resolution
  // Directive 11.7S: Uses adjusted stop/target based on mode overlay
  // B79.TEC (2026-05-08, Langston Finding 3): use SAFE resolver so a single
  // unrecognized symbol can't crash the VTS cycle at trade-open. If
  // resolution fails, skip the trade open entirely with a loud log — same
  // policy as B69 §A.2 directive on B69 INSERT sites.
  const tradeAssetClass = safeResolveAssetClass(symbol, 'kraken');
  if (!tradeAssetClass) {
    console.error(
      `[B79.TEC][VTS] symbol=${symbol} failed asset-class resolution at trade-open — skipping. ` +
      `Pattern not registered in shared/asset-classes.ts.`,
    );
    return null;
  }

  // ── P19-B7.2c: pending-maker bifurcation (parity with the paper placement, Kyle
  // model SIMPLIFIED 2026-07-02). A maker-chosen VTS trade does NOT open filled — it
  // rests as state='pending' at the limit (= entry) until the resolve pre-pass fills it
  // on an honest trade-through or drops it at the hard-deadline. EXCEPT marketable-at-
  // placement (current price already ≤ the buy limit — a real post-only would REJECT):
  // run the stored-taker check on the decision's OWN taker leg (fresher than paper's —
  // it was computed seconds ago in this same call): maker-preferred takerNetEV above
  // the VTS floor → open as TAKER now
  // (effective-mode flip, accounting-only), else skip the trade entirely (non-trade).
  let _vtsEffectiveMode: 'taker' | 'maker' = _vtsPolicyDecision.chosenMode;
  let _vtsPendingMaker = false;
  // ⛔⛔ `8a-P3` P5 — THE PLACEMENT CHECK READS THE ASK: a post-only BUY is rejected iff the ASK is at or through its
  // limit. A SEPARATE variable, used ONLY here and at the twin — `currentMarketPrice` above stays the midpoint because
  // it also feeds the B53 admission guard, an estimate, where the rule keeps the mid (Langston r1 F2).
  // Crypto only — P13 refuses every other class at this function's entry. `8a-P4c` 3b (P9): it is also the price a
  // TAKER entry books.
  const placementAsk: number | null = transactableSide(
    selectCryptoTouch(symbol, VTS_CRYPTO_TOUCH_READERS, Date.now(), {
      maxAgeMs: VTS_EXIT_TOUCH_MAX_AGE_MS, maxSpreadFraction: ENTRY_LEG_NO_SPREAD_CEILING,
    }).selection,
    'buy',
  );
  if (_vtsPolicyDecision.chosenMode === 'maker') {
    if (placementAsk !== null && isMarketableAtPlacement({ side: 'buy', transactablePrice: placementAsk, limit: entryPrice })) {
      if (_vtsEntryFillPolicy === 'maker_preferred' && _vtsMtDecision.takerNetEV > VTS_NET_EV_FLOOR) {
        _vtsEffectiveMode = 'taker';
        console.log(`[P19-B7.2c][VTS][MARKETABLE_TAKER_FALLBACK] ${symbol}/${strategy} (${_assetClass}): maker limit ${entryPrice} already marketable (ask=${placementAsk}) — maker_preferred takerNetEV=${_vtsMtDecision.takerNetEV.toFixed(6)}>${VTS_NET_EV_FLOOR} → opening as taker now`);
      } else {
        console.log(`[P19-B7.2c][VTS][MAKER_MARKETABLE_DROPPED] ${symbol}/${strategy} (${_assetClass}): maker limit ${entryPrice} marketable (ask=${placementAsk}) policy=${_vtsEntryFillPolicy} takerNetEV=${_vtsMtDecision.takerNetEV.toFixed(6)} — policy forbids fallback or taker does not clear ${VTS_NET_EV_FLOOR}; dropped (non-trade)`);
        refuseVtsBooking('maker_marketable_dropped');
        return null;
      }
    } else {
      // ⛔ `8a-P3` P5 — NO USABLE ASK RESTS THE ORDER, EXACTLY AS PAPER DOES (`aee` placement). Do NOT "fix" this
      // into a refusal on this lane only — opposite policies on one seam would break the comparison VTS exists for.
      // The optimistic direction, so every rest is LOGGED with its ask, in the placement path itself: `ask=none` lines are
      // the numerator and all `MAKER_RESTED` lines the denominator (Langston Step-4 C2 — a counter printed by the next
      // resolve pass pooled this with the wrong cycle and had no denominator). The policy for both lanes is SETTLED (`8a-P4c` 3b, P11): a MAKER with no usable ask RESTS; a TAKER with no usable ask is REFUSED (VTS) — never booked at a level or the mark.
      console.log(`[8a-P3][VTS][MAKER_RESTED] ${symbol}/${strategy} (${_assetClass}): limit=${entryPrice} ask=${placementAsk ?? 'none'}`);
      _vtsPendingMaker = true;
    }
  }

  // ⛔⛔ `8a-P4c` 3b (P9, C8; J4) — A TAKER ENTRY BOOKS THE GUARDED ASK, NOT THE SIGNAL LEVEL. A market buy pays the ask;
  // booking the level handed every VTS taker the half-spread it never paid (and P14 then stopped charging it in friction).
  // NO USABLE ASK ⇒ THE TAKER ENTRY IS REFUSED — never the level, never the mark. A maker rests (P11) and fills at its limit.
  // The stop and target stay the signal's levels; the quantity is recomputed at the booked price.
  if (_vtsEffectiveMode === 'taker' && placementAsk === null) {
    console.log(`[8a-P4c][VTS][TAKER_NO_ASK_REFUSED] ${symbol}/${strategy} (${_assetClass}): taker entry at level ${entryPrice} — no usable ask, refused (non-trade)`);
    refuseVtsBooking('taker_no_entry_ask');
    return null;
  }
  const _vtsBookedEntry = _vtsEffectiveMode === 'taker' ? (placementAsk as number) : entryPrice;
  // A taker's ask AT OR THROUGH its own target or stop would invert the trade — refused (Langston r1 FINDING-1).
  if (_vtsEffectiveMode === 'taker') {
    const _inv = refuseTakerBooking(_vtsBookedEntry, adjustedStopLoss, adjustedTakeProfit);
    if (_inv !== null) {
      console.log(`[8a-P4c][VTS][ENTRY_BOOKING_REFUSED] ${symbol}/${strategy} (${_assetClass}) reason=${_inv}: taker ask ${_vtsBookedEntry} vs stop ${adjustedStopLoss} / target ${adjustedTakeProfit} (non-trade)`);
      refuseVtsBooking(_inv);
      return null;
    }
    // B-ENTRY-GATE (#1224) P3v (KD-10): the VTS has no SQE or queue, so the worse-side entry window applies at its entry —
    // the same per-class setting the active fill reads (fail-hard on an absent row).
    const _ewW = getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac', { exchange: '*', assetClass: _assetClass, strategy: '*', regime: '*' });
    const _ew = entryWindowRefusalAt(_vtsBookedEntry, entryPrice, adjustedStopLoss, _ewW);
    if (_ew !== null) {
      console.log(`[B-ENTRY-GATE][VTS][ENTRY_WINDOW_REFUSED] ${symbol}/${strategy} (${_assetClass}): taker ask ${_vtsBookedEntry} vs plan ${entryPrice} / stop ${adjustedStopLoss}, window ${_ewW} (non-trade)`);
      refuseVtsBooking(_ew);
      return null;
    }
  }
  // The one quantity rule (RIDER-A): no size ⇒ refused, never a divide by zero.
  const _vtsBookedQuantityOrNull = bookedQuantity(dollarValue, _vtsBookedEntry);
  if (_vtsBookedQuantityOrNull === null) {
    console.log(`[8a-P4c][VTS][ENTRY_BOOKING_REFUSED] ${symbol}/${strategy} (${_assetClass}) reason=booked_price_invalid: booked entry ${_vtsBookedEntry} (non-trade)`);
    refuseVtsBooking('booked_price_invalid');
    return null;
  }
  const _vtsBookedQuantity = _vtsBookedQuantityOrNull;

  // ── F-G-2 OBJ-5b: the BOOKED friction, priced at the EFFECTIVE entry mode ──────────────
  // `frictionCost` (born :1795, taker both legs) stays the PRE-decision estimate the admission
  // guard (`minViableDistance`) reads — admission is deliberately unchanged (pre-audit P13).
  // The RECORD gets the honest figure: one entry leg at the mode actually paid, one taker exit.
  const _vtsEntryFee = _vtsEffectiveMode === 'maker' ? _vtsFriction.feeRateMaker : _vtsFriction.feeRateTaker;
  const _vtsExitFee = _vtsFriction.feeRateTaker;
  // `8a-P4c` increment 3a-ii (P14, `#1118`): per leg — the entry basis stamped here (`entryPriceBasisFor`), the exit
  // estimated as side-booked (VTS exits book the bid, both classes). The CLOSED record carries the friction RECOMPOSED
  // at close from these parts (`recomposeVtsCloseFriction`) — this open figure is an estimate, never what P&L reads.
  const _vtsEntryPriceBasis = entryPriceBasisFor(_vtsEffectiveMode, true); // 3b (P9): a taker books the guarded ask
  const bookedFrictionCost = composeVtsLegFriction({
    entryFee: _vtsEntryFee, exitFee: _vtsExitFee, slippage: costMetrics.slippage, spread: costMetrics.spread,
    entryPriceBasis: _vtsEntryPriceBasis, exitSideBooked: true,
  });

  // B-OUTCOME-CORPUS-CAPTURE P3: provenance of the kernel's DI input and of the record's ATR.
  const _vtsKernelDi = stampInput(DI, KERNEL_DEFAULT_DI);
  const _vtsAtr = stampInput(mceContext.indicators.atr);

  const openTrade: OpenVirtualTrade = {
    id: tradeId,
    symbol,
    assetClass: tradeAssetClass,
    // P19-B7.2b (OBJ-A/B): carry the shared maker/taker decision + the actual entry
    // fee rate onto the VTS trade record → vts_open_trades + the vts_trades_*.json
    // closed payload → the fee-mode UI column.
    // P19-B7.2c: EFFECTIVE mode (the marketable fallback flips maker→taker; the fee
    // shown is the fee actually paid). A pending maker is born state='pending' resting
    // at the limit with the maker fee; taker/filled trades keep the default 'open'.
    chosenEntryMode: _vtsEffectiveMode,
    entryFillPolicy: _vtsEntryFillPolicy,
    entryFeeRate: _vtsEffectiveMode === 'maker' ? _vtsFriction.feeRateMaker : _vtsFriction.feeRateTaker,
    ...(_vtsPendingMaker ? (() => {
      const makerPlacedAt = Date.now();
      return {
      state: 'pending' as const,
      makerLimitPrice: entryPrice,
      makerPlacedAt,
      makerDeadline: makerPlacedAt + resolveMakerMaxPendingMs(tradeAssetClass),
      };
    })() : {}),
    entryPrice: _vtsBookedEntry,      // `8a-P4c` 3b (P9): a taker at the guarded ask; a maker at its limit (the level)
    stopLoss: adjustedStopLoss,       // 11.7S: Mode-adjusted stop loss
    takeProfit: adjustedTakeProfit,   // 11.7S: Mode-adjusted take profit
    positionSize,
    dollarValue,      // Directive 11.6H: Fixed USD exposure
    quantity: _vtsBookedQuantity, // Directive 11.6H: Variable coin units — at the BOOKED price (`8a-P4c` 3b)
    frictionCost: bookedFrictionCost,
    // P19-B8.7 Step-9: the components behind frictionCost, persisted (context
    // jsonb) so the UI cost 5-col split renders honestly. Fractions, per leg.
    // F-G-2 OBJ-5b: costFeeFraction is the MEAN of the two legs so the renderer's fee×2
    // reconstruction still reconciles; the true per-leg values ride beside it (P12).
    costFeeFraction: (_vtsEntryFee + _vtsExitFee) / 2,
    costEntryFeeFraction: _vtsEntryFee,
    costExitFeeFraction: _vtsExitFee,
    entryPriceBasis: _vtsEntryPriceBasis, // `8a-P4c` 3a-ii (P14): stamped on EVERY open (BLOCKER-3)
    costSlippageFraction: costMetrics.slippage,
    costSpreadFraction: costMetrics.spread,
    regime,
    regimeScore: regimeScoreRaw,
    signalType,
    strategy,
    patternType,
    // #558 A2: finalScore omitted — stop persisting the retired score to the vts_open_trades
    // substrate (this openTrade → openVirtualTrades.set). B79.0m.b hot-path, twin-lock.
    hybridScore,
    predictiveConfidence,
    // #558 A3: expectedEdge re-sourced off the retired finalScore onto the kernel NET EV, in
    // RETURN-SPACE (÷entryPrice). Was `finalScore*(|tgt−entry|/entry) − frictionCost` = a net-of-
    // friction return FRACTION (CHANGES_AND_FIXES:244, "NEVER pool cross-class"). taker.netEV is
    // net-of-friction PRICE-SPACE dollars/unit (net-expectancy-kernel:115 netEV = rawEV −
    // totalFriction, ×entryPrice-scaled), so ÷entryPrice restores the same net RETURN — preserving
    // BOTH the net basis AND the units (Langston: raw price-space would break the calibration
    // linearFit vs return-space netProfit + the DSE [0,0.2] return clamp). entryPrice>0 guard: a
    // 0/undefined entry → Inf/NaN the clamp would swallow into a floored size; fall back to 0-edge.
    // Net-negative is EV-gated upstream (:2657 netEV<=0 skip; active strict netEV>0) → value here ≥0.
    expectedEdge: entryPrice > 0 ? _vtsMtDecision.taker.netEV / entryPrice : 0,
    regimeWeight,
    decayPenalty,
    pool,
    openedAt: Date.now(),
    strategyMode,         // interim stamp (11.7S deleted, obj-10) — NAMED, see INTERIM_NO_POSTURE_MODE
    regimeStability,      // 11.7S: Regime stability for observability
    executionContext: isMultiStrategy ? 'VTS_MULTI' : 'VTS', // 11.8C: Multi-strategy identification
    // B.2.UI (2026-06-02): crypto entry-liquidity = native 24h volume (COIN UNITS, not USD).
    // Inline path is the crypto VTS open; guard on class + finite>0 so a missing
    // value renders "—" and never throws on the hot path.
    entryLiquidityValue: (tradeAssetClass === 'crypto_spot' && typeof priceData?.volume24h === 'number' && priceData.volume24h > 0)
      ? priceData.volume24h
      : undefined,
    entryLiquidityKind: tradeAssetClass === 'crypto_spot' ? 'volume_qty' : undefined,
    // B-5 AMR: at-open weather/mode stamp (null-guarded; never throws on the
    // hot path; absent when the class flag is disabled or no cycle has run).
    amrClassification: _amrWeatherMod?.getAmrWeatherReport(tradeAssetClass)?.classification,
    amrMode: _amrWeatherMod?.getAmrWeatherReport(tradeAssetClass)?.resolvedMode ?? undefined,
    // Phase 14: Snapshot 6 context dimensions at trade OPEN
    // B-4.7: per-class (supersedes the WIRE-IN #16 deferral). The pre-B-4.7
    // `?? regime` fallback was SILENT per-pair-regime substitution — removed;
    // a null vote (class idle/warming) stamps NULL, the honest at-open value.
    globalRegime: (() => {
      try { const ta = getTelemetryAggregator(); return ta.getDominantRegimeForClass?.(tradeAssetClass)?.regime ?? undefined; } catch { return undefined; }
    })(),
    pairFriction: (() => {
      // B79.0n.MCE: assetClass REQUIRED — resolved from the symbol.
      // P19-B4a (C4 / #230): reuse the captured _assetClass (non-null past the :981 skip)
      // instead of a crypto_spot default — no mislabel-by-construction at the friction read.
      // P19-B8.10 (OBJ-4): formula extracted to the shared computePairFrictionIndex so
      // the active-path genesis capture uses byte-identical math.
      return computePairFrictionIndex(symbol, _assetClass);
    })(),
    globalFriction: getGlobalFriction(tradeAssetClass) ?? undefined, // B-4.7: per-class (undefined until same-class sample)
    pairDirectionalBias: mceContext.directionalBias?.category ?? 'NEUTRAL',
    globalDirectionalBias: getLastGlobalDBSCategory(tradeAssetClass), // B-4.7: per-class
    // B61 (2026-04-15): capture numeric scores alongside the category strings
    pairDirectionalBiasScore: mceContext.directionalBias?.score ?? null,
    globalDirectionalBiasScore: getLastGlobalDBSScore(tradeAssetClass) ?? undefined,
    filterTier,  // HF9: IMF filter tier from FX5 scanner
    sourcePool: sourcePool,  // Batch 37: Propagate as-is, no fallback
    // reorg-B3.2: the quality-gate verdict this VTS trade carries. 'passed' = cleared the reorg-B2
    // RR/reachability gate; 'rr_below_min'/'unreachable' = the active path WOULD have suppressed it but
    // the VTS tags-and-simulates anyway (learning data). Lets analysis filter to the gate-passing
    // "what active would do" subset — so un-gating the VTS adds data without losing the realistic view.
    vtsGateVerdict,
    // B65.2: snapshot volatility inputs at open for the trailing engine.
    // Defaults match the engine's own defaults when mceContext doesn't carry them.
    // (diAtOpen stays 50 UNCHANGED — it is a live TRAILING-ENGINE input (:3649), not
    // telemetry; changing it would change exit behavior. The honest capture is the
    // NEW OBJ-2 fields below, which observe without touching any consumer.)
    atrAtOpen: mceContext.indicators.atr,
    diAtOpen: 50,
    volNoiseAtOpen: 0.3,
    // B-OUTCOME-CORPUS-CAPTURE P3 (OBJ-3): the trailing-engine stand-in above is a bare 50 ⇒ defaulted;
    // VolNoise has no measured source on this path ⇒ defaulted; ATR has no stand-in on the record.
    atrProvenance: _vtsAtr.provenance,
    diAtOpenProvenance: 'defaulted',
    volNoiseAtOpenMeasured: null,
    volNoiseProvenance: 'defaulted',
    // P19-B8.5a (OBJ-2) + P19-B8.5b (#500): honest calibration snapshot. realDiAtOpen now
    // comes from the SCAN-BATCH CARRY (the direct source — supersedes the B8.5a pool read,
    // which was empty during pure-passive); kernelDiInputAtOpen records what the kernel
    // ACTUALLY consumed — post-#500 that IS the real DI (or honest-absent → kernel default).
    realDiAtOpen: propagatedDi ?? null,
    // B-OUTCOME-CORPUS-CAPTURE P3: written as the value the kernel USED — the carried DI, else the
    // kernel's own documented default (KERNEL_DEFAULT_DI) — so the key is never
    // silently absent; `kernelDiProvenance` says which. The kernel's input (`DI`) is NOT changed.
    kernelDiInputAtOpen: _vtsKernelDi.used as number,
    kernelDiProvenance: _vtsKernelDi.provenance,
    netEvAtOpen: _vtsPolicyDecision.chosenNetEV,   // the policy-selected EV the VTS gate used
    predictedPwinAtOpen: _vtsMtDecision.taker.pWin, // kernel taker-leg pWin (exposed, not recomputed)
    // B65.4.2: capture the original stop at trade-open time so it survives
    // ratcheting and is available on closed-trade record + open-trade API.
    originalStopPrice: stopLoss,
    rungTargetHistory: [],
    // B67.3 (2026-04-29): per-underlying-cap A/B cohort hash — DATA ONLY since 2026-09-30 (B-SIZING-DEC-RESTORE 2e retired the split; nothing branches on it).
    pairIdHash: assignCohortHash(symbol),
    // B67.2.1 (2026-04-29): capture regime classifier confidence + phase at
    // trade-open. Phase weight looked up from the 54-cell blob via (strategy,
    // phase) key. B-NEWS-ALTDATA-LAYER P9-3: with B67.1's multiply retired the
    // classifier output IS the raw confidence — no back-derivation by division.
    regimeConfidenceModulated: mceContext.regime.confidence,
    regimeConfidenceRaw: mceContext.regime.confidence,
    phase: mceContext.regime.phase,
    phaseAgeSeconds: mceContext.regime.phaseAgeSeconds,
    strategyPhaseWeight: (() => {
      const weights = getMarketContextEngine().getCurrentPhaseWeights();
      const p = mceContext.regime.phase;
      return weights ? weights[`${strategy}_${p}`] : undefined;
    })(),
  };

  // B79.0g (Langston Step 4 F1 fix): INSERT before Map.set — invert order so
  // observer-visibility (TEC, scanner, signal logging below) NEVER sees a
  // trade that fails to persist. If INSERT fails, abort the trade-open cleanly
  // (no half-state). The previous fire-and-forget pattern created an observer-
  // divergence window between Map.set and the async INSERT outcome.
  try {
    const { insertOpenTrade } = await import('./vts-trade-persistence.js');
    const stamp = await insertOpenTrade(openTrade as any, { resolve: 'vts' }); // B-EPOCH-PARITY-FENCE P6.4
    openTrade.calibrationEpoch = stamp.calibrationEpoch;
    openTrade.calibrationSource = stamp.calibrationSource;
  } catch (persistErr) {
    console.error(
      `[B79.0g][PERSIST_FAIL] aborting trade-open for trade=${tradeId} symbol=${symbol} ` +
      `because vts_open_trades INSERT failed:`,
      persistErr instanceof Error ? persistErr.message : persistErr,
    );
    return null;
  }
  openVirtualTrades.set(tradeId, openTrade);

  // ── P19-B7.2c TWINS (Kyle): open the NON-chosen maker/taker leg as a TAGGED TWIN so
  // the VTS learns the paired comparison (measured fill rates + outcome deltas + a
  // decision-service report card — the haircut-calibration prior, pre-live). SAME entry
  // conventions as a chosen leg of that mode (apples-to-apples): a taker twin opens
  // filled at the signal entry + taker fee; a maker twin rests pending at the limit +
  // deadline. Twins are TAGGED (mtTwin/mtPairId), slot/cap-EXEMPT (the count filters
  // exclude them), excluded from main stats/ML at close, and DB-killable
  // (maker_taker.twin_enabled). SKIPPED (degenerate, logged) when: the twin would be a
  // marketable maker (can't honestly rest), or the chosen leg was itself the marketable
  // taker-fallback. Twin failure NEVER blocks the real trade.
  // P19-B7.2d: the inline block moved to the SHARED `maybeOpenTwin` (this file, below
  // registerOpenVtsTrade) so the xstock eval-cycle opens twins through the SAME seam —
  // parity by construction. Narrow B79.0m.b lock-lift (Langston Step-2): twin sub-block
  // only; this function's PRIMARY open above stays inline.
  await maybeOpenTwin({
    chosenTradeId: tradeId,
    decisionChosenMode: _vtsPolicyDecision.chosenMode,
    entryFillPolicy: _vtsEntryFillPolicy,
    takerNetEV: _vtsMtDecision.takerNetEV,
    effectiveMode: _vtsEffectiveMode,
    pendingMaker: _vtsPendingMaker,
    feeRateMaker: _vtsFriction.feeRateMaker,
    feeRateTaker: _vtsFriction.feeRateTaker,
    placementTransactablePrice: placementAsk,
    levelPrice: entryPrice, // `8a-P4c` 3b: the maker twin rests at the LEVEL, not at a taker leg's booked ask
    outcomes: counters ? (counters.twinOutcomes ??= {}) : undefined, // #1130 P3: the cycle-local record (C-1)
  });

  // Batch 47f15: Record setup hash to prevent identical re-entry
  lastSetupHash.set(`${symbol}:${strategy}`, computeSetupHash(entryPrice, stopLoss, takeProfit));
  // Directive 11.8C: Enhanced entry logging with execution context
  console.log(`[11.8C][Entry] ${symbol} opened @ ${entryPrice.toFixed(6)} | stop=${stopLoss.toFixed(6)} target=${takeProfit.toFixed(6)} strategy=${strategy} context=${isMultiStrategy ? 'VTS_MULTI' : 'VTS'}`);
  
  // Directive 11.4C.3: VirtualSignal with full Phase-10 metrics and pattern (M50 compliant)
  // Directive 11.7R: Use finalScore which has governance multiplier applied
  const signal: VirtualSignal = {
    id: `vsig_p10_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    symbol,
    entryPrice,
    takeProfit,
    stopLoss,
    spread,
    // #558 A3: predictedProfit re-sourced off the retired finalScore onto the kernel GROSS EV
    // (rawEV), in RETURN-SPACE (÷entryPrice). Was `finalScore*(|tgt−entry|/entry)` = a GROSS return
    // FRACTION. rawEV is gross PRICE-SPACE (kernel:114, pre-friction), so ÷entryPrice restores the
    // same GROSS RETURN — preserving BOTH the gross basis AND the units. This is load-bearing: the
    // calibration fit (vts-service:487 → linearFit(predicted, actual=t.netProfit)) compares against
    // a return-space netProfit fraction; a price-space predictor would give a meaningless slope +
    // pool BTC-dollar/alt-dollar magnitudes (Landmine A). ⚠️ Same-units but the PREDICTOR FORMULA
    // changes (finalScore·target → pWin-weighted EV) → historical coefficients no longer describe it
    // → the calibration store needs an EPOCH-BOUNDARY reset (§13 #590), else pre/post rows blend into
    // one garbage fit. entryPrice>0 guard as above.
    predictedProfit: entryPrice > 0 ? _vtsMtDecision.taker.rawEV / entryPrice : 0,
    strategy,
    createdAt: Date.now(),
    signalType, // Directive 11.4C.3: Canonical format 'QUANT' | 'PATTERN' | 'HYBRID'
    patternType, // Directive 11.4C.3: Attached pattern from detection (null if none)
    patternStrength: detectedPattern?.strength ?? undefined, // Directive 11.4C.3: Explicit undefined for type safety
    hybridScore,
    predictiveConfidence,
    // Phase-10 canonical fields (M50)
    // #558 A2: finalScore omitted (stop-persist; retired score no longer written to the VirtualSignal record). B79.0m.b twin-lock.
    regimeWeight,
    decayPenalty,
    // #558 A3: expectedEdge → kernel NET EV in RETURN-SPACE (÷entryPrice, guarded) — see the
    // openTrade site above for the full units/basis/guard rationale. B79.0m.b twin-lock.
    expectedEdge: entryPrice > 0 ? _vtsMtDecision.taker.netEV / entryPrice : 0,
    frictionCost: bookedFrictionCost, // M50: Schema parity with VirtualTrade — F-G-2 OBJ-5b: the BOOKED (mode-priced) figure
    regime,
    regimeScore: regimeScoreRaw, // Directive 11.4H.4A: Raw 0-100 score for UI display
    pool,
    source: 'vts', // Phase 14: Source tag for fresh VTS data (legacy 'simulation' records flagged by migration)
    // P19-B3b: attach the computed net expected value so the caller-side Net-EV
    // floor check (Batch 26, ~line 3746) actually works (it was a dead branch before).
    // B-CLASS-LEG-FILL-MODE: attach the policy-selected netEV — the
    // SAME number this lane's primary floor gated above — so the caller-side guard is
    // a consistent re-check of the identical value, never a second opinion. (In the
    // maker-chosen case this differs from the taker leg BY DESIGN: the signal carries
    // what the gate actually used.)
    netEV: _vtsPolicyDecision.chosenNetEV,
  };
  
  // Directive 11.6: Trade record marked as pending - exit determined by resolveOpenVirtualTrades()
  // Directive 11.7R: Uses finalScore with governance multiplier
  const tradeRecord: Phase10TradeRecord = {
    symbol,
    // P19-B3b: stamp the asset class on the substrate record so the per-class
    // telemetry write (recordPairTelemetry, ~line 3812) reads a real value rather
    // than undefined. _assetClass is non-null here (guarded at function entry).
    assetClass: _assetClass,
    regime,
    regimeScore: regimeScoreRaw, // Directive 11.4H.4A: Raw 0-100 score for telemetry
    signalType,
    strategy,
    patternType, // Directive 11.4C.3: Attached pattern for telemetry
    // #558 A2: finalScore omitted (stop-persist; retired score no longer written to the Phase10TradeRecord). B79.0m.b twin-lock.
    hybridScore,
    predictiveConfidence,
    regimeWeight,
    decayPenalty,
    frictionCost: bookedFrictionCost,
    // P19-B8.7 Step-9: friction components onto the closed-archive record too,
    // so the closed-trades cost 5-col split renders honestly. F-G-2 OBJ-5b: mode-priced
    // (4th writer of costFeeFraction — named in pre-audit P11, kept in step with :2128).
    costFeeFraction: (_vtsEntryFee + _vtsExitFee) / 2,
    costEntryFeeFraction: _vtsEntryFee,
    costExitFeeFraction: _vtsExitFee,
    entryPriceBasis: _vtsEntryPriceBasis, // `8a-P4c` 3a-ii (P14): stamped on EVERY open (BLOCKER-3)
    costSlippageFraction: costMetrics.slippage,
    costSpreadFraction: costMetrics.spread,
    entry: _vtsBookedEntry, // `8a-P4c` 3b (P9): the booked entry
    exit: undefined, // Directive 11.6: Exit determined by real price resolution
    profit: undefined, // Directive 11.6: P&L calculated at exit
    positionSize,
    pool,
    sourcePool: sourcePool, // Batch 37: Propagate as-is, no fallback
    timestamp: new Date().toISOString(),
    exitType: 'pending', // Directive 11.6: Awaiting real-price resolution
    volZ: zScoreResult.isWarmedUp ? zScoreResult.zScores.volZ : undefined, // Directive 11.7F-B
    trendZ: zScoreResult.isWarmedUp ? zScoreResult.zScores.momZ : undefined, // Directive 11.7F-B (momentum as trend)
    executionContext: isMultiStrategy ? 'VTS_MULTI' : 'VTS', // 11.8C
  };
  
  console.log(`[11.0E.1][VTS] Trade: ${symbol} regime=${regime} signalType=${signalType} strategy=${strategy} entryMode=${_vtsPolicyDecision.chosenMode} netEV=${_vtsPolicyDecision.chosenNetEV.toFixed(6)} pool=${pool} sourcePool=${sourcePool ?? 'quant'} context=${isMultiStrategy ? 'VTS_MULTI' : 'VTS'}`);

  // B67.0 — Factor ablation emit hook (VTS path mirror).
  // Each B67.1+ producer adds its FactorAlternate here. The record carries the
  // VTS TRADE id (`tradeId`, vts_<symbol>_<strategy>_<ms>) in vts_trade_id, so
  // the nightly replay matches it to its own trade by identity
  // (B-VTS-REPLAY-GAPS P-1.1, #1265). signal.id (vsig_p10_*) is the signal, not
  // the trade; records written before this change carry it and are matched by
  // the replay's time-and-key window instead.
  // B67.1 + B67.2 — VTS path mirror of the orchestrator alternates. Always
  // emit per Kyle directive 2026-04-29 (no shadow theater). Defensive null
  // checks only for the cold-start race window.
  // B76 (2026-05-06): two-pass stash-then-build (matches signal-orchestrator).
  const _alternateInputs: FactorAlternateInput[] = [];
  let _modulatedConfChain = predictiveConfidence ?? 0.5;
  // B-NEWS-ALTDATA-LAYER P9-6: a missing regime config REFUSES the chain value (no 0.4 stand-in).
  let _chainRefused: ChainRefusal | null = null;
  {
    const _mce = getMarketContextEngine();
    const _phaseWeights = _mce.getPhaseWeightsForClass(_assetClass) ?? _mce.getCurrentPhaseWeights();
    // B79.0n.MCE: append required assetClass — the cache is keyed by (symbol, assetClass).
    // Reuse the captured _assetClass instead of re-resolving (B79.0n.PATTERN-DETECT Step 9 capture-and-reuse).
    const _ctx = _mce.getCachedContext(symbol, _assetClass);

    // B67.2 phase preference alternate
    const _outcomeFeedbackConfig = _mce.getCurrentOutcomeFeedbackConfig();
    const _regimeAgeConfig = _mce.getCurrentRegimeAgeConfig();
    const _fullRegimeConfig = _mce.getCurrentRegimeConfig();
    const _baseConf = predictiveConfidence ?? 0.5;
    const _regimeLabel = regime ?? 'UNKNOWN';

    if (_phaseWeights === null) {
      console.warn('[B67.2][vts-runner] phase weights null at ablation hook — cold-start race');
    } else if (_ctx) {
      const phase = _ctx.regime.phase;
      const phaseAgeSeconds = _ctx.regime.phaseAgeSeconds;
      try {
        const modulated = applyPhasePreference(strategy, phase, _phaseWeights, _baseConf, _assetClass);
        const weight = _phaseWeights[`${strategy}_${phase}`];
        _modulatedConfChain = modulated;
        _alternateInputs.push({
          kind: 'b67_2',
          phase,
          phaseAgeSeconds,
          strategy,
          phaseWeight: weight,
          assetClass: _assetClass,
        });
      } catch (err) {
        console.error(
          '[B67.2][vts-runner] phase preference lookup failed:',
          err instanceof Error ? err.message : err,
        );
      }
    }

    // ── B68.4 freshness factor (cheap-tier bundle) ────────────────────
    if (_regimeAgeConfig !== null) {
      const ageMs = regimePhaseStore.peekAgeMs(_assetClass, symbol, Date.now()); // B-SYMBOL-CLASS-IDENTITY P8
      const freshness = computeFreshnessFactor(ageMs, _regimeAgeConfig, _assetClass);
      _modulatedConfChain *= freshness.factor;
      _alternateInputs.push({
        kind: 'b68_4',
        result: freshness,
        targetAgeHours: _regimeAgeConfig.targetAgeHours,
        assetClass: _assetClass,
      });
      console.log(
        `[B68.4][freshness] pair=${symbol} age_hours=${freshness.ageHours.toFixed(2)} factor=${freshness.factor.toFixed(4)}`,
      );
    } else {
      console.warn('[B68.4][vts-runner] regime age config null at ablation hook — cold-start race');
    }

    // ── B67.4 outcome feedback (cheap-tier bundle) ────────────────────
    if (_outcomeFeedbackConfig !== null) {
      // B79.0n.CONFIDENCE-CHAIN: per-class store key isolation.
      // ITEM-4 step 2 (D9): SOURCE-MATCHED read — VTS reads the vts partition.
      const entry = outcomeFeedbackStore.peek('vts', _assetClass, _regimeLabel, strategy);
      const outcome = computeOutcomeFeedbackFactor(entry, _outcomeFeedbackConfig, _assetClass);
      _modulatedConfChain *= outcome.factor;
      _alternateInputs.push({
        kind: 'b67_4',
        result: outcome,
        context: { regime: _regimeLabel, strategy, entry },
        assetClass: _assetClass,
      });
    } else {
      console.warn('[B67.4][vts-runner] outcome feedback config null at ablation hook — cold-start race');
    }

    // ── B68.2 volume regime (5th chain modulator, 2026-05-02) ─────────
    // Pure-function score over rolling OHLC. Uses function-scope ohlcData
    // parameter directly (correct path from B67.4 hotfix #3 pattern).
    const _volumeRegimeConfig = _mce.getCurrentVolumeRegimeConfig();
    if (_volumeRegimeConfig !== null && ohlcData && ohlcData.length >= _volumeRegimeConfig.minSamples) {
      try {
        const result = computeVolumeRegime(ohlcData, _volumeRegimeConfig, _assetClass);
        _modulatedConfChain *= result.factor;
        _alternateInputs.push({ kind: 'b68_2', result, config: _volumeRegimeConfig, assetClass: _assetClass });
        console.log(
          `[B68.2][volume] pair=${symbol} score=${result.score.toFixed(3)} ` +
            `factor=${result.factor.toFixed(4)} label=${result.label}` +
            (result.hasLiquidationSpike ? ' (liquidation_spike)' : ''),
        );
      } catch (err) {
        console.error(
          '[B68.2][vts-runner] volume regime emit failed:',
          err instanceof Error ? err.message : err,
        );
      }
    } else if (_volumeRegimeConfig === null) {
      console.warn('[B68.2][vts-runner] volume regime config null at ablation hook — cold-start race');
    }

    // ── B68.3 pair correlation (6th chain modulator, 2026-05-02) ──────
    // Spearman correlation pair vs BTC over rolling N bars. Decorrelation
    // = 1 - |corr|; factor = clamp(1 + decorr × sensitivity). Asymmetric
    // [0.95, 1.05] — boost only. Reference bars via resolveCorrelationInputs (class-routed; crypto = ohlcCache
    // read; microsecond latency). Self-reference handled inside
    // computePairCorrelation (factor=1.0 + SELF_REFERENCE flag).
    // B-XSTOCK-CORRELATION-COLLECT (P-1, P-3): no fallback to another class's config; class-routed reference; the
    // factor multiplies in only when the class applies it (crypto: the wildcard row, apply on — unchanged).
    // B-VTS-REPLAY-GAPS (P-4.1): each skip is counted (S3 config null, S4 series short, S5 interval unsupported). S5
    // no longer throws into the catch below, so the catch now holds only real compute failures. The cases in which a
    // factor reaches _modulatedConfChain are unchanged. (The second config-null warning that stood after this block
    // was the same condition logged twice per cycle; S3 counts it once.)
    const _pairCorrelationConfig = _mce.getPairCorrelationConfigForClass(_assetClass);
    if (_pairCorrelationConfig === null) {
      console.warn(`[B68.3][vts-runner] pair correlation config null for class=${_assetClass} — factor skipped (cold start or class not loaded; no fallback)`);
      recordCorrelationSkip({ site: 'vts_runner', symbol, assetClass: _assetClass, reason: 'config_null', intervalMinutes: null });
    }
    if (_pairCorrelationConfig !== null && ohlcData && ohlcData.length >= _pairCorrelationConfig.minSamples) {
      try {
        const inputs = await resolveCorrelationInputs(_assetClass, ohlcData, _pairCorrelationConfig);
        if ('skip' in inputs) {
          recordCorrelationSkip({
            site: 'vts_runner', symbol, assetClass: _assetClass, reason: 'interval_unsupported',
            intervalMinutes: inputs.intervalMinutes,
          });
        } else {
          const result = computePairCorrelation(
            symbol,
            inputs.pair,
            inputs.ref,
            _pairCorrelationConfig,
            _assetClass,
          );
          if (_pairCorrelationConfig.applyFactor) _modulatedConfChain *= result.factor;
          _alternateInputs.push({
            kind: 'b68_3', result, config: _pairCorrelationConfig, assetClass: _assetClass,
            applied: _pairCorrelationConfig.applyFactor, intervalMinutes: inputs.intervalMinutes, alignedByTimestamp: inputs.alignedByTimestamp,
          });
          console.log(
            `[B68.3][correlation] pair=${symbol} corr=${result.correlationToBtc.toFixed(3)} ` +
              `decorr=${result.decorrelationScore.toFixed(3)} factor=${result.factor.toFixed(4)} ` +
              `label=${result.label}`,
          );
        }
      } catch (err) {
        console.error(
          '[B68.3][vts-runner] pair correlation emit failed:',
          err instanceof Error ? err.message : err,
        );
      }
    } else if (_pairCorrelationConfig !== null) {
      recordCorrelationSkip({ site: 'vts_runner', symbol, assetClass: _assetClass, reason: 'series_short', intervalMinutes: null });
    }

    // ── B68.1 multi-TF agreement (7th chain modulator, 2026-05-03) ────
    // Higher-TF (240-min / 4h) regime classification reused via
    // calculatePairRegime (Path A only — DBS=0 in v1). Three-state agreement:
    // CONFIRMED (labels match) → 1.05 / COMPATIBLE (same family or ST-tolerant)
    // → 1.00 / CONFLICTED → 0.95. ST is universally COMPATIBLE. Cold-start
    // returns factor=1.0 + agreement=COLD_START. Ablation row metadata carries
    // explicit higher_tf_dbs_score:0 + higher_tf_dbs_slope:0 (Langston D.1).
    const _multiTfConfig = _mce.getCurrentMultiTfAgreementConfig();
    if (_multiTfConfig !== null && ohlcData && ohlcData.length > 0) {
      try {
        const higherRaw = await ohlcCache.getOHLCData(
          symbol,
          _multiTfConfig.higherTfIntervalMinutes,
        );
        // B-ORCH-BAR-TIME (row 99c, P2, F-5): the shared converter (this map produced NaN for every bar's time). A refused
        // series is no higher-timeframe bars: the multi-timeframe cold-start arm (pre-audit §5.3).
        const higherConverted = toOHLCSeries(higherRaw?.ohlc ?? [], {
          site: 'vts_higher_tf', symbol, interval: _multiTfConfig.higherTfIntervalMinutes,
        });
        const higherTfOhlc = higherConverted.ok ? higherConverted.series : [];
        const result = computeMultiTfAgreement(
          _regimeLabel as MarketRegimeType,
          higherTfOhlc.length >= _multiTfConfig.minHigherTfSamples ? higherTfOhlc : null,
          _multiTfConfig,
          _fullRegimeConfig ?? undefined,
          // B79.0n.CONFIDENCE-CHAIN: reuse captured _assetClass (B79.0n.PATTERN-DETECT Step 9 capture-and-reuse).
          _assetClass,
        );
        _modulatedConfChain *= result.factor;
        _alternateInputs.push({ kind: 'b68_1', result, config: _multiTfConfig, assetClass: _assetClass });
        console.log(
          `[B68.1][multi-tf] pair=${symbol} active=${result.activeTfRegime} ` +
            `higher=${result.higherTfRegime ?? 'COLD'} agree=${result.agreement} ` +
            `factor=${result.factor.toFixed(4)}`,
        );
      } catch (err) {
        console.error(
          '[B68.1][vts-runner] multi-tf emit failed:',
          err instanceof Error ? err.message : err,
        );
      }
    } else if (_multiTfConfig === null) {
      console.warn('[B68.1][vts-runner] multi-tf config null at ablation hook — cold-start race');
    }

    // ── B68.5 Path B sustainability ablation (label counterfactual) ───
    // Stash inputs; built in Pass 2 with chain-final reference.
    if (_fullRegimeConfig !== null && _ctx) {
      const ohlc = ohlcData;
      const dbsScore = _ctx.directionalBias?.score ?? 0;
      const dbsSlope = (_ctx.directionalBias as any)?.slope ?? 0;
      if (ohlc && Array.isArray(ohlc) && ohlc.length >= 30) {
        _alternateInputs.push({
          kind: 'b68_5',
          ohlcData: ohlc,
          dbsScore,
          dbsSlope,
          regimeConfig: _fullRegimeConfig,
          // B79.0n.MCE: resolve the pair's asset class for the b68_5
          // label-counterfactual re-classification.
          // P19-B4a (C4 / #230): PERSISTED learning sample — reuse the captured
          // _assetClass (non-null past the :981 skip) so this sample carries the TRUE
          // class, never a crypto_spot mislabel-by-construction (Langston's #230 call).
          assetClass: _assetClass,
        });
        console.log(
          `[B68.5][gate] pair=${symbol} dbs=${dbsScore.toFixed(3)} ` +
            `slope=${dbsSlope.toFixed(4)} gate_admitted=${_regimeLabel === REGIMES.TREND_FRIENDLY_STABLE} ` +
            `regime_label=${_regimeLabel}`,
        );
      }
    }

    // ── Final clamp on modulated chain confidence ─────────────────────
    // B67.5-prep (2026-05-03): floor sourced from module_constant via
    // _fullRegimeConfig.b67_5PostCompositionFloor. Note: constant name carries
    // B67.5 prefix for historical reasons; the consumer (this clamp) has been
    // live since B70.3 / B72-family.
    // B-NEWS-ALTDATA-LAYER P9-6: no hard-coded 0.4 when the regime config is
    // absent — the chain value is REFUSED (null + chain_refused + one warn).
    // Record-only: no VTS decision reads this chain (pre-audit B3).
    const _chainFinal = finalizeChainConfidence(_modulatedConfChain, _fullRegimeConfig, symbol, 'vts-runner');
    _chainRefused = _chainFinal.refused;
    if (_chainFinal.confidence !== null) _modulatedConfChain = _chainFinal.confidence;
    // Update the persisted regimeConfidenceModulated on the open trade so the
    // closed-trade record carries the full chain (raw × phase × freshness ×
    // outcome) per pre-audit §B.3 step 5 — or null when the chain was refused.
    const _openTrade = openVirtualTrades.get(tradeId);
    if (_openTrade) {
      _openTrade.regimeConfidenceModulated = _chainFinal.confidence;
    }
  }

  // ── B76 PASS 2: dispatch stashed inputs with chain-final reference ──
  // A refused chain (P9-6) has no chain-final reference to divide alternates
  // by, so the ablation record is not emitted for it (the warn above counts it).
  if (_chainRefused === null) {
    const _chainFinalConfidence = _modulatedConfChain;
    const _regimeLabelForEmit = regime ?? 'UNKNOWN';
    const _chainAlternates = buildAllAlternates(
      _alternateInputs,
      _chainFinalConfidence,
      _regimeLabelForEmit,
    );

    // BATCH_82 (2026-05-14): resolve assetClass for the ablation record. REQUIRED
    // parameter — no default, no silent fallback. Compile fails if missed.
    // P19-B4a (C4 / #230): PERSISTED learning sample — reuse the captured _assetClass
    // (non-null past the :981 function-entry skip) so the ablation row carries the TRUE
    // class, never a crypto_spot mislabel-by-construction (Langston's #230 hard-skip call).
    const _assetClassForAblation = _assetClass; // P19-B3a #139 / P19-B4a (C4)
    emitAblationRecord(
      { kind: 'vts_trade', vtsTradeId: tradeId },
      symbol,
      {
        regimeLabel: _regimeLabelForEmit,
        // B76: chain-final, NOT raw classifier value. Raw preserved in metadata.
        confidence: _chainFinalConfidence,
        admissionPossible: true,
        metadata: {
          // #558 A3: finalScore dropped from the ablation-replay metadata (retired score; the local
          // const is removed with the computeFinalScore call). The ablation record's own inputs stay.
          regimeWeight, // pre-B67.5; replaced by regimeConfidence after Consumer #1 ships
          sourcePool,
          // B76: preserve raw classifier output for any downstream that wants raw semantics
          predictiveConfidenceRaw: predictiveConfidence ?? 0.5,
        },
      },
      _chainAlternates,
      _assetClassForAblation, // BATCH_82
      strategy, // B67.0.1 (2026-04-30): natural-key join in replay-ablation per Langston #864
    );
  }

  // B70 Step 3.6: signal-eval archive — admitted row alongside ablation emit.
  // Fire-and-forget, try/catch wrapped — must never block the VTS cycle.
  // NOTE: `_modulatedConfChain` is block-scoped inside the bare `{ ... }`
  // block above (lines ~1447-1724) — NOT accessible here. Use the
  // openTrade record's persisted value instead (set at line 1722).
  try {
    const { archiveSignalEval, buildBarProvenance } = await import('./data-archive/signal-eval-archiver.js');
    const { safeResolveAssetClass } = await import('../../shared/asset-classes.js'); // P19-B3a #139: safe variant (alarms + crypto_spot fallback at use site)
    const persistedTrade = openVirtualTrades.get(tradeId);
    // B-NEWS-ALTDATA-LAYER P9-6 (r2 C-2): the chain-modulated field is the chain
    // value or null — never predictiveConfidence, which is a different axis.
    const chainModulatedConfidence: number | null =
      _chainRefused === null ? (persistedTrade?.regimeConfidenceModulated ?? null) : null;
    archiveSignalEval({
      mode: 'vts', // ITEM-4 step 2 (D1): carried entry-stamp
      symbol,
      exchange: 'kraken',
      assetClass: vtsResolveClassOrLoggedDefault(symbol), // P19-B6.5d (was safeResolve ?? crypto_spot silent default)
      source: 'vts-runner',
      strategy,
      regimeLabel: regime ?? undefined,
      rejectStage: 'admitted',
      // B-NEW-53: decision-provenance (crypto path). Forming bar BY VALUE from the
      // ohlcData fed to detection + the DETECT-OUTPUT stop/target levels (RI-a
      // checksum) — the `stopLoss`/`takeProfit` locals (= strategySignal.stop/
      // targetPrice, pre mode-overlay), which is what a detect-replay re-derives.
      // (NOT tradeRecord.* — the Phase10TradeRecord literal never sets those.)
      // Capture is gated per-asset-class at write time (crypto enabled 2026-06-07).
      // P19-B8.5b (OBJ-1): + the decision-time indicator scalars BY VALUE — the exact
      // numbers detect() saw (stratDetectIndicators, built :1444 from mceContext) —
      // and the settled-window hash (computed inside the builder). currentVolume =
      // indicators.volume (the volume-confirm compare input; volume24h on this lane).
      provenance: buildBarProvenance(ohlcData, stopLoss, takeProfit, {
        vwap: stratDetectIndicators.vwap,
        atr: stratDetectIndicators.atr,
        sma: stratDetectIndicators.sma,
        high24h: stratDetectIndicators.high24h,
        low24h: stratDetectIndicators.low24h,
        currentVolume: stratDetectIndicators.volume,
      }),
      finalScore: typeof finalScore === 'number' ? finalScore : undefined,
      confidenceModulated:
        typeof chainModulatedConfidence === 'number' ? chainModulatedConfidence : undefined,
      // B70.2 (2026-05-05) — full at-entry context per Kyle directive.
      // Mirrors the open-trades CSV export columns so admitted rows carry
      // every field needed to reconstruct the trade decision.
      features: {
        // B-NEW-53.1 (2026-06-08, #207): the at-entry economics + phase + cohort
        // + ATR fields are read from the SSOT open-trade record (`persistedTrade`,
        // already fetched above as openVirtualTrades.get(tradeId)), NOT the lean
        // `Phase10TradeRecord` `tradeRecord` — which never declares/carries them,
        // so they archived `undefined` on every crypto admitted row since
        // 2026-05-05. `?? null` so a cold-start Map miss degrades the row instead
        // of substituting a stale value. The scoring/classification/bias fields
        // below stay on `tradeRecord` (they ARE declared + set there, populate fine).
        // Signal economics
        entryPrice: persistedTrade?.entryPrice ?? null,
        target: persistedTrade?.takeProfit ?? null,
        stopLoss: persistedTrade?.stopLoss ?? null,
        positionSize: tradeRecord.positionSize,
        quantity: persistedTrade?.quantity ?? null,
        // Signal classification
        signalType: tradeRecord.signalType,
        patternType: tradeRecord.patternType,
        pool: tradeRecord.pool,
        sourcePool,
        filterTier: tradeRecord.filterTier,
        // Scoring (rankingScore is computed downstream in RTB; not in vts-runner scope)
        hybridScore: tradeRecord.hybridScore,
        predictiveConfidence,
        regimeWeight,
        expectedEdge: persistedTrade?.expectedEdge ?? null,
        decayPenalty: tradeRecord.decayPenalty,
        // Regime + bias
        globalRegime: tradeRecord.globalRegime,
        pairFriction: tradeRecord.pairFriction,
        globalFriction: tradeRecord.globalFriction,
        pairDirectionalBias: tradeRecord.pairDirectionalBias,
        globalDirectionalBias: tradeRecord.globalDirectionalBias,
        pairDirectionalBiasScore: tradeRecord.pairDirectionalBiasScore,
        globalDirectionalBiasScore: tradeRecord.globalDirectionalBiasScore,
        // Phase
        regimeConfidenceRaw: persistedTrade?.regimeConfidenceRaw ?? null,
        phase: persistedTrade?.phase ?? null,
        phaseAgeSeconds: persistedTrade?.phaseAgeSeconds ?? null,
        strategyPhaseWeight: persistedTrade?.strategyPhaseWeight ?? null,
        // Cohort marker + ATR
        pairIdHash: persistedTrade?.pairIdHash ?? null,
        atrAtOpen: persistedTrade?.atrAtOpen ?? null,
      },
      modulators: {
        chain_modulated_confidence: chainModulatedConfidence,
        regimeConfidenceModulated: persistedTrade?.regimeConfidenceModulated ?? null,
        ...chainRefusalModulators(_chainRefused),
      },
      gateDecision: {
        gate: 'admitted',
        accepted: true,
        // B-TRADE-RECORD-JOINABILITY P4d (row 114), CRYPTO: the VTS trade's own id — the same
        // `tradeId` the open record carries as its `id`, and that `insertOpenTrade` persists as
        // vts_open_trades.id before this write; a failed persist aborts the open (the `return null`
        // right after the insertOpenTrade failure log), so this key never dangles. Same top-level key the paper lane's
        // stage rows use, so this row's features and geometry join the VTS trade. xStock keys its
        // admitted row too, but BEFORE its open (Langston (b), `1585528182436659261`): see
        // `archiveAdmittedThenOpen` in the xStock eval cycle for its reader rule.
        signalId: tradeId,
      },
    });
  } catch (b70Err) {
    console.warn(
      `[B70][ARCH] vts signal-eval archive enqueue failed:`,
      b70Err instanceof Error ? b70Err.message : b70Err,
    );
  }

  return { signal, tradeRecord };
}

type VtsPoolPair = Pick<
  ScanBatchPair,
  'symbol' | 'pool' | 'filterTier' | 'sourcePool' | 'dbsScore' | 'dbsCategory' | 'dbsSlope' | 'atr' | 'di'
>;

/**
 * Directive 11.4C.1: Get pairs directly from FX5 Scanner (not telemetry)
 * VTS is the sole source of telemetry writes - it gets raw pairs from FX5 and generates signal data
 */
async function getIdealPoolPairs(): Promise<VtsPoolPair[]> {
  try {
    // Directive 11.4C.1: Get pairs directly from FX5 scanner's current batch
    // Batch 19F Phase 2: FX5 scan batch now includes sourcePool tags from dual-path filters.
    // This is the CORRECT source for VTS — NOT activeFilterPool (which is EMPTY during passive learning).
    const scanBatch = fx5Scanner.getCurrentScanBatch('paper');

    if (scanBatch.length >= 10) {
      // B62: Benchmarks are now tradable — no longer filtered out (was Directive 11.6F)
      const benchmarkCount = scanBatch.filter(p => p.isBenchmark).length;
      const patternCount = scanBatch.filter(p => p.sourcePool === 'pattern').length;
      const quantCount = scanBatch.filter(p => isQuantPool(p.sourcePool)).length;
      console.log(`[11.4C.1][VTS] Using FX5 scan batch: ${scanBatch.length} pairs (${benchmarkCount} benchmarks included, ${scanBatch.length} tradable: ${quantCount} quant + ${patternCount} pattern)`);

      // Directive 11.4H.1 Task 1: Normalize symbols at ingress with fallback and tier logging
      // B63: Extended with DBS fields propagated from scan batch.
      const validPairs: VtsPoolPair[] = [];
      for (const p of scanBatch) {
        const rawSymbol = p.symbol;
        const canonicalSymbol = normalizeToInternalSymbol(rawSymbol);

        // Directive 11.4H.1: Fallback for unmappable symbols
        if (!canonicalSymbol || canonicalSymbol === rawSymbol.toUpperCase()) {
          const mappingDetails = getSymbolMappingDetails(rawSymbol);
          if (!mappingDetails.mappable) {
            console.warn(`[11.4H.1][Symbol Warning] Unmappable symbol detected: ${rawSymbol}`);
            continue; // Skip processing this symbol
          }
        }

        // Directive 11.4H.1: Audit Tier-3 mappings
        const mappingDetails = getSymbolMappingDetails(rawSymbol);
        if (mappingDetails?.tier === 3) {
          console.warn(`[11.4H.1][Mapping Tier 3] ${rawSymbol} → ${canonicalSymbol}`);
        }

        // Batch 19F Phase 2: Propagate sourcePool from FX5 scan batch
        // B63: Also propagate DBS fields — hard pipeline contract (no fallback downstream).
        validPairs.push({
          symbol: canonicalSymbol,
          pool: p.pool,
          filterTier: p.filterTier,
          sourcePool: p.sourcePool,
          dbsScore: (p as any).dbsScore,
          dbsCategory: (p as any).dbsCategory,
          dbsSlope: (p as any).dbsSlope,
          atr: (p as any).atr,
          di: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
        });
      }
      // Batch 52: Diagnostic trace — handoff chain counts
      const droppedByNormalization = scanBatch.length - validPairs.length;
      const validQuant = validPairs.filter(p => isQuantPool(p.sourcePool)).length;
      const validPattern = validPairs.filter(p => p.sourcePool === 'pattern').length;
      console.log(`[52][HANDOFF] FX5 batch: ${scanBatch.length} → benchmarks included: ${benchmarkCount} → tradable: ${scanBatch.length} → after normalization: ${validPairs.length} (dropped ${droppedByNormalization}) | quant=${validQuant} pattern=${validPattern}`);
      return validPairs;
    }

    // Cold start fallback: If FX5 hasn't scanned yet, check active filter pool
    console.log('[11.4C.1][VTS] Scan batch too small, checking Active Filter Pool...');
    const fx5Survivors = activeFilterPool.getActivePool('paper');

    if (fx5Survivors && fx5Survivors.length >= 10) {
      console.log(`[11.4C.1][VTS] Using Active Filter Pool: ${fx5Survivors.length} pairs`);
      const validPairs: VtsPoolPair[] = [];
      for (const p of fx5Survivors) {
        // B54: minPrice/minVolume24h filtering REMOVED — FX5 scanner already applies DB-driven
        // screening (screener_filters table) before pairs reach the Active Filter Pool.
        // No secondary hardcoded filtering here.
        const canonicalSymbol = normalizeToInternalSymbol(p.symbol);
        if (!canonicalSymbol) {
          console.warn(`[11.4H.1][Symbol Warning] Unmappable symbol in fallback: ${p.symbol}`);
          continue;
        }
        validPairs.push({
          symbol: canonicalSymbol,
          pool: 'rotational',
          sourcePool: 'quant-trend',
          dbsScore: p.dbsScore,
          dbsCategory: p.dbsCategory,
          dbsSlope: p.dbsSlope,
          di: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
        });
        console.warn('[37][COLD_START] Using quant-trend as cold-start default sourcePool');
        if (validPairs.length >= vtsConfig.pairsPerCycle) break;
      }
      return validPairs;
    }

    console.log('[11.4C.1][VTS] No pairs available (cold start) - waiting for FX5 scan');
    return [];
  } catch (error) {
    console.warn('[11.4C.1][VTS] Failed to get pairs:', error);
    return [];
  }
}

/**
 * `3n.q3` P2 — the ONE exit-decision archive write for a closed real-lane VTS trade, used by the priced close and the
 * unpriced close alike (moved here from the close loop, content unchanged except where `3n.q3` is marked). An unpriced
 * close passes `null` for the price and every outcome, so the row carries `exit_price`, `pnl_pct` and `r_multiple` NULL.
 * Fire-and-forget, try/catch wrapped — must never block the VTS exit loop.
 */
async function archiveVtsExit(
  trade: OpenVirtualTrade,
  c: {
    exitReason: string;
    exitArm: VtsBookingArm;
    /** KD-19 P7: the walk record; absent on an unpriced close (nothing was walked). */
    exitWalk?: VtsExitWalkRecord;
    exitPrice: number | null;
    pnlPercent: string | null;
    grossPnl: number | null;
    netPnl: number | null;
    finalTradeMode: 'TARGET' | 'TRAILING_TAKE';
    now: number;
  },
): Promise<void> {
  const { exitReason, exitArm, exitWalk, exitPrice, pnlPercent, grossPnl, netPnl, finalTradeMode, now } = c;
  // B70 Step 3.5: exit-decision archive — actual exit (parallel to B73 counterfactual).
  // Fire-and-forget, try/catch wrapped — must never block the VTS exit loop.
  try {
    const { archiveExitDecision } = await import('./data-archive/exit-decision-archiver.js');
    const exitReasonMap: Record<string, 'BE_stop' | 'SL_hit' | 'TP_target_hit' | 'TRAIL_hit' | 'time_stop' | 'time_stop_unpriced' | 'other'> = {
      stop_hit: 'SL_hit',
      target_hit: 'TP_target_hit',
      trailing_stop_hit: 'TRAIL_hit',
      moonbag_timeout: 'TRAIL_hit',
      break_even_stop: 'BE_stop',
      timeout: 'time_stop',
      // `3n.q3` (Langston C3): its own value, or it funnels to 'other'. The archive's `time_stop` family.
      timeout_unpriced: 'time_stop_unpriced',
    };
    const mappedReason = exitReasonMap[exitReason] ?? 'other';
    // openedAt is stored as a number (ms epoch) per OpenVirtualTrade interface,
    // not a Date — calling .getTime() throws and silently failed every exit
    // until 2026-05-05.
    const openedAtMs =
      typeof trade.openedAt === 'number'
        ? trade.openedAt
        : new Date(trade.openedAt as any).getTime();
    const durationMin = (now - openedAtMs) / 60000;
    // ⛔ `3n.q3` P4 (`#546`): the EXIT price is guarded too — it guarded entry and stop only, so a missing exit was not
    // NaN-proof here. An unpriced close has no R.
    const rMultiple =
      exitPrice !== null && Number.isFinite(exitPrice) && trade.entryPrice && trade.stopLoss && trade.entryPrice !== trade.stopLoss
        ? (exitPrice - trade.entryPrice) / Math.abs(trade.entryPrice - trade.stopLoss)
        : undefined;
    // ⛔ `3n.q3` P9 (`#1075`): the CARRIED class — the ticker re-derivation labelled every collision-ticker xStock close
    // (MET, DASH, CVX, …) `crypto_spot`. The ticker resolver is only the fallback for a missing or invalid stamp.
    // Resolved ONCE here so the archive row and the P5 MCE read below use the same class.
    const exitAssetClass = asValidAssetClass(trade.assetClass) ?? vtsResolveClassOrLoggedDefault(trade.symbol);
    // B-XSTOCK-ATR-RECORD P5 (KD-165): same helper as the engine (P4) — value and as-of from ONE MCE read (C-2).
    const atrExit = buildAtrAtExitRecord(getMarketContextEngine().getLastContextAtr(trade.symbol, exitAssetClass), trade.atrAtOpen, now);
    archiveExitDecision({
      mode: 'vts', // ITEM-4 step 2 (D1): carried entry-stamp
      tradeId: trade.id,
      symbol: trade.symbol,
      exchange: 'kraken',
      // ⛔ `3n.q3` P9 (`#1075`): the CARRIED class (resolved above as `exitAssetClass`).
      assetClass: exitAssetClass,
      source: 'vts-runner',
      strategy: trade.strategy,
      exitReason: mappedReason,
      entryPrice: trade.entryPrice,
      exitPrice: exitPrice ?? undefined,
      pnlPct: pnlPercent !== null ? Number(pnlPercent) : undefined,
      rMultiple,
      durationMin,
      atrAtExit: atrExit.atrAtExit ?? undefined, // archiver maps undefined → SQL NULL (:123), never 0
      regimeAtEntry: trade.regime,
      dbsAtEntry: trade.pairDirectionalBiasScore,
      // B70.2 (2026-05-05) — full closed-trade context per Kyle directive.
      // Capture every field that appears in the closed-trades CSV export.
      stateSnapshot: {
        // Exit semantics
        rawExitReason: exitReason,
        // `3n.q3` OBJ-2: the booking arm on the archive row too — for an unpriced close this row is the ONLY durable record.
        exitBookingArm: exitArm,
        // KD-19 P7 (L3): the walk, durably — `exitSizeCertain` is STORED, so §7(c)'s split is a read, not a derivation.
        ...(exitWalk ? { exitWalk } : {}),
        tradeMode: finalTradeMode,
        ladderRungsHit: trade.ladderRungsHit ?? 0,
        originalStopPrice: trade.originalStopPrice,
        latchTriggerPrice: trade.latchTriggerPrice,
        rungTargetHistory: trade.rungTargetHistory,
        // Trade economics (raw values; pnlPct flat already)
        dollarValue: trade.positionSize,
        quantity: trade.quantity,
        target: trade.takeProfit,
        stopLoss: trade.stopLoss,
        grossPnl,
        netPnl,
        fees: trade.fees ?? null,
        // Signal context at entry
        signalType: trade.signalType,
        patternType: trade.patternType,
        pool: trade.pool,
        sourcePool: trade.sourcePool,
        filterTier: trade.filterTier,
        // Scoring
        finalScore: trade.finalScore ?? 0, // #558 A2: coalesce (field now optional/unwritten)
        hybridScore: trade.hybridScore,
        predictiveConfidence: trade.predictiveConfidence,
        expectedEdge: trade.expectedEdge,
        decayPenalty: trade.decayPenalty,
        // Regime + bias context
        globalRegime: trade.globalRegime,
        pairFriction: trade.pairFriction,
        globalFriction: trade.globalFriction,
        pairDirectionalBias: trade.pairDirectionalBias,
        globalDirectionalBias: trade.globalDirectionalBias,
        pairDirectionalBiasScore: trade.pairDirectionalBiasScore,
        globalDirectionalBiasScore: trade.globalDirectionalBiasScore,
        // Confidence chain (raw + modulated)
        regimeWeight: trade.regimeWeight,
        regimeConfidenceRaw: trade.regimeConfidenceRaw,
        regimeConfidenceModulated: trade.regimeConfidenceModulated,
        phase: trade.phase,
        phaseAgeSeconds: trade.phaseAgeSeconds,
        strategyPhaseWeight: trade.strategyPhaseWeight,
        // Cohort marker
        pairIdHash: trade.pairIdHash,
        // ATR at open (B73.1)
        atrAtOpen: trade.atrAtOpen,
        // B-XSTOCK-ATR-RECORD P5: source, as-of and stale value — jsonb keys, not columns. `atrAtOpen` above is
        // kept as the runner always wrote it (raw carried value); the helper's normalized copy is not spread here.
        atrAtExitSource: atrExit.snapshot.atrAtExitSource,
        atrAtExitAsOf: atrExit.snapshot.atrAtExitAsOf,
        atrAtExitStaleValue: atrExit.snapshot.atrAtExitStaleValue,
        // ── B-TRADE-RECORD-RETENTION leg 2 (2026-07-30) — entry-mode preservation ──
        // These four live ONLY as typed columns on vts_open_trades (split out of the
        // `context` residue by splitTradeForPersist). When this copy was added, that
        // table's closed rows were hard-deleted by a boot-time sweep with no archive.
        // That sweep is gone (#599, B-TRADE-TIER-REGISTER): the B75 plain-archive lane
        // now archives each closed row WHOLE, every column, before deleting it once it is
        // older than module_constants vts_open_trades.closed_gc_retention_days (365 today;
        // Kyle may change it). This copy is
        // kept so the exit-decision record carries the entry mode on its own row.
        // Scoped to exactly these four by measurement — `pool` and every key the
        // factor-replay consumer reads off `context` are already present above, and
        // `calibration_state` is preserved independently on the alternates row.
        // ⚠️ maker* are MAKER-PATH-ONLY by design: null on a taker row is a legitimate
        // value, not an absence (verified: 0 of 1,822 taker rows carry them).
        //
        // ★ PER-KEY RATIONALE — they are NOT equally load-bearing, and an earlier draft
        // of this batch's docs wrongly credited maker_limit_price with the work that
        // chosen_entry_mode + entry_fee_rate actually do (Langston, Step-4):
        //   chosenEntryMode + entryFeeRate — THE maker-vs-taker entry-policy record.
        //     Nothing else preserves them for the VTS corpus. Genuinely unrecoverable.
        //   makerLimitPrice — ⚠️ NOT unrecoverable. On a MAKER row it equals entryPrice (every
        //     maker writer — crypto open, xStock open, the maker twin's overlay since `8a-P4c` 3b —
        //     sets entryPrice to its limit; a maker fills AT its limit and entryPrice is never
        //     rewritten). A TAKER row books the ask as entryPrice and carries no makerLimitPrice.
        //     entryPrice is already archived above.
        //     Kept for ONE reason only: it keeps the archived row self-contained and
        //     gives a coherence check if a future writer ever diverges limit from entry.
        //   makerDeadline — ★ THE ONE THAT EARNS ITS KEY. Set at placement as
        //     `Date.now() + resolveMakerMaxPendingMs(assetClass)` (same instant as
        //     openedAt in practice, but it is NOT an exact derivation from it — do not
        //     teach it as one), and `maker_max_pending_ms` is a TUNABLE. Once that knob
        //     moves you cannot recover the patience budget an order was actually working
        //     under — exactly what a fill-rate-versus-patience read needs.
        //
        // ⚠️ WHY THESE KEY NAMES WERE VERIFIED AGAINST THE INTERFACE — and the mechanism
        // corrected (Langston, Step-4): the risk is NOT on the read side. There is no
        // index signature in this file, so `trade.<typo>` would FAIL tsc. The exposure is
        // entirely on the WRITE side — this snapshot is untyped jsonb, so a mistyped KEY
        // here archives silently, forever, with nothing failing. Same class as the
        // B-NEW-53.1 hollow-capture defect. Verify the KEY, not just the field.
        //
        // ⚠️ THE 186-vs-150 GAP IS NOT A SYMPTOM — my candidate was REFUTED from the code
        // (Langston): the marketable fallback sets `_vtsEffectiveMode='taker'` and the
        // stamp is the EFFECTIVE mode, so an "effective-maker row that never went pending"
        // CANNOT EXIST; `planTwin` gives taker twins both fields `undefined`. What I
        // actually did was split on the DATE 2026-07-02 when B7.2c landed MID-DAY, so
        // maker rows opened that morning are feature-age but fell in my after-bucket.
        // ★★ RE-SPLIT DONE — THERE IS NO ANOMALY. Boundary = the B7.2c commit
        // 2026-07-02 18:31:26Z (crypto) / B7.2d 22:45:51Z (xStock), i.e. the EARLIEST
        // possible deploy, so the test is conservative against my own claim. Result:
        //   crypto_spot 181 maker rows — 33 pre-commit, 148 post-commit, 0 MISSING
        //   xstock_spot   5 maker rows —  3 pre-commit,   2 post-commit, 0 MISSING
        // ⇒ ZERO post-deploy maker rows lack the columns, and 33 + 3 = 36 reconciles
        // EXACTLY to the gap (186 − 36 = 150). The "24 unexplained" was ENTIRELY an
        // artifact of splitting on the DATE 2026-07-02 when the feature landed at 18:31Z
        // that day. The data now agrees with the code: no path produces a maker-chosen
        // row without these columns. NOTHING TO FILE.
        chosenEntryMode: trade.chosenEntryMode,
        entryFillPolicy: trade.entryFillPolicy,
        entryFeeRate: trade.entryFeeRate,
        makerLimitPrice: trade.makerLimitPrice,
        makerPlacedAt: trade.makerPlacedAt,
        makerDeadline: trade.makerDeadline,
        // B-OUTCOME-CORPUS-CAPTURE P4a (OBJ-4): the at-open inputs and their provenance, so a study reading the exit
        // archive can tell a measured input from a stand-in. TWO DI inputs: `diAtOpen` is the trailing engine's
        // stand-in, `kernelDiInputAtOpen` what the EV kernel consumed; `realDiAtOpen` is the lane's own DI where one
        // existed (crypto direction-blind, xStock signed — never join it across classes). `volNoiseAtOpenMeasured`
        // is deliberately NOT carried: no lane measures VolNoise today, so it is always null (pre-audit P4a).
        // Record-only: nothing reads these back to decide anything.
        kernelDiInputAtOpen: trade.kernelDiInputAtOpen,
        kernelDiProvenance: trade.kernelDiProvenance,
        diAtOpen: trade.diAtOpen,
        diAtOpenProvenance: trade.diAtOpenProvenance,
        realDiAtOpen: trade.realDiAtOpen,
        volNoiseAtOpen: trade.volNoiseAtOpen,
        volNoiseProvenance: trade.volNoiseProvenance,
        atrProvenance: trade.atrProvenance,
      },
    });
  } catch (b70Err) {
    console.warn(
      `[B70][ARCH] vts exit-decision archive enqueue failed:`,
      b70Err instanceof Error ? b70Err.message : b70Err,
    );
  }
}

/**
 * `3n.q3` P2 — the finishing steps of a real-lane VTS close, used by the priced close and the unpriced close alike (moved
 * here from the close loop, content unchanged): Map delete FIRST, the soft-close, the re-entry cooldown (BOTH keys for
 * crypto — Langston C6: a single-key write re-opens the same crypto symbol/strategy next cycle), the trailing state.
 */
async function finishVtsClose(id: string, trade: OpenVirtualTrade): Promise<void> {
  // Remove from open trades registry FIRST (synchronous, can't fail).
  // The Map gate is the correctness invariant against re-running the
  // non-idempotent close cascade (persistRealPriceTrade → closedTrades.push,
  // session P&L, JSON ledger, B73 ablation replay, B70 archive enqueue,
  // ML calibration). Must run before the soft-delete UPDATE so a thrown
  // UPDATE cannot let the next exit cycle re-evaluate this trade and
  // double-execute the cascade.
  openVirtualTrades.delete(id);
  // B79.0g-tx: AWAITED soft-delete UPDATE (no re-throw). Replaces the
  // B79.0g fire-and-log async DELETE. UPDATE is idempotent via
  // `WHERE closed=false`. If this fails, the DB row stays closed=false
  // and rehydrate-on-next-boot re-adds the trade to the Map; a
  // subsequent close cycle retries the cascade idempotently. Soft-
  // delete is NOT a transactional close-time invariant — only Option C
  // would be; this is observability + bounded-history for vts_open_trades.
  try {
    const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
    await markOpenTradeClosed(id);
  } catch (err) {
    console.error(
      `[B79.0g-tx][MARK_CLOSED_FAIL] trade=${id} soft-delete UPDATE failed; ` +
      `JSON ledger + session metrics OK; DB row stays closed=false until rehydrate-on-next-boot ` +
      `re-adds to Map and a subsequent close cycle retries. Investigate if recurring:`,
      err instanceof Error ? err.message : err,
    );
    // Intentional: do NOT re-throw. Re-throw would let the next exit
    // cycle re-execute the non-idempotent close cascade.
  }
  // Batch 45: Record close timestamp for re-entry cooldown.
  // B79.0m.b2: assetClass-keyed namespace so xstock closes don't block crypto
  // re-entries (or vice versa). The crypto-side generatePhase10Signal check
  // at line 1258 still reads the legacy `${symbol}:${strategy}` key; write
  // BOTH formats during the transition so neither path misses cooldowns.
  // Future cleanup: migrate generatePhase10Signal to assetClass-keyed format
  // and drop the legacy write.
  // P19-B6.5d (Langston JC#3): a STAMP read, not a resolver — prefer the carried trade
  // stamp; on a missing/invalid stamp, LOG the mislabel (passive telemetry, never silent)
  // before the crypto_spot cooldown-key default. Folded in so vts-runner is fully
  // consistent with the five sibling default-sites converted this batch.
  const _cooldownStamp = asValidAssetClass(trade.assetClass);
  if (_cooldownStamp === null) {
    console.warn(`[P19-B6.5d][VTS] cooldown-key: trade ${trade.symbol}/${trade.strategy} missing/invalid asset-class stamp — labeled crypto_spot (logged passive default)`);
  }
  const assetClass = _cooldownStamp ?? 'crypto_spot';
  recentCloses.set(`${assetClass}:${trade.symbol}:${trade.strategy}`, Date.now());
  if (assetClass === 'crypto_spot') {
    recentCloses.set(`${trade.symbol}:${trade.strategy}`, Date.now());
  }

  // B65.2 / B80 (2026-05-13): clear trailing engine state for THIS TRADE.
  // Pre-B80 keyed by symbol — wiped state for ALL concurrent trades on the
  // symbol. Post-B80 keyed by tradeId — only this trade's state is cleared,
  // other concurrent trades on the same symbol are untouched.
  await clearVtsTrailingState(id, trade.symbol);
}

/** B65.2 / B80: clear the TEC trailing state for THIS trade (keyed by trade id since B80). Never throws. */
async function clearVtsTrailingState(id: string, symbol: string): Promise<void> {
  try {
    const { clearTrailingState } = await import('./trailing-exit-controller.js');
    clearTrailingState(id);
  } catch (err) {
    console.error(`[B65.2][TEC] Failed to clear trailing state for tradeId=${id} symbol=${symbol}:`, err);
  }
}

/**
 * ⛔⛔ `3n.q3` B-VTS-NO-DECISION-VALVE (P2) — THE UNPRICED CLOSE. A max-hold exit with no usable sell side (the arm says
 * which: `clamp_no_bid` a live mark without a bid, `clamp_no_mark` no live mark) closes the RECORD — we will not carry an
 * unbounded observation — and books NO PRICE, because we never saw one.
 * WHAT IT WRITES: the trade leaves the open Map, its row is soft-closed, its cooldown and trailing state are handled exactly
 * as a priced close's, and ONE exit-decision archive row records it (`time_stop_unpriced`, price/P&L/R NULL, the arm and the
 * carried class in the row). A TWIN writes no archive row and no comparison record (twins never archive).
 * WHAT IT NEVER WRITES, BY CONSTRUCTION: friction, `phase10SessionTrades`, telemetry, `persistRealPriceTrade` (the
 * `virtual_trades` JSON, `closedTrades`, ML, session P&L, the B73 replay, outcome feedback).
 */
export async function closeVtsTradeUnpriced(
  id: string,
  trade: OpenVirtualTrade,
  exitArm: VtsBookingArm,
  now: number,
  holdDurationStr: string,
): Promise<void> {
  const isTwin = (trade as any).mtTwin === true;
  if (isTwin) {
    openVirtualTrades.delete(id);
    try {
      const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
      await markOpenTradeClosed(id);
    } catch (err) {
      console.error(`[3n.q3][VTS_UNPRICED_CLOSE] twin ${id} soft-close failed:`, err instanceof Error ? err.message : err);
    }
    await clearVtsTrailingState(id, trade.symbol);
  } else {
    const { getTrailingState } = await import('./trailing-exit-controller.js');
    const finalTradeMode: 'TARGET' | 'TRAILING_TAKE' = getTrailingState(id)?.tradeMode ?? 'TARGET';
    await archiveVtsExit(trade, {
      exitReason: 'timeout_unpriced', exitArm, exitPrice: null, pnlPercent: null, grossPnl: null, netPnl: null, finalTradeMode, now,
    });
    await finishVtsClose(id, trade);
  }
  const _c = countersFor(_vtsExitByClass, trade.assetClass);
  if (_c) _c.closedUnpriced++;
  console.warn(`[3n.q3][VTS_UNPRICED_CLOSE] ${trade.symbol} trade ${id} class=${trade.assetClass} arm=${exitArm} `
    + `held=${holdDurationStr}${isTwin ? ' twin (no record)' : ''} — max-hold reached with no usable sell side; closed with no price`);
}

/**
 * Directive 11.6 Task 4: Resolution Loop
 * Checks real Kraken prices against open virtual trades and closes them when stop/target is hit
 * Runs aligned with VTS simulation cycle (every 60 seconds)
 */
async function resolveOpenVirtualTrades(): Promise<{
  resolved: number;
  stopHits: number;
  targetHits: number;
  timeouts: number;
}> {
  const now = Date.now();
  let resolved = 0;
  let stopHits = 0;
  let targetHits = 0;
  let timeouts = 0;
  let unpriced = 0; // `3n.q3` P2: unpriced closes are not stops, targets or timeouts — counted on their own

  // Row 2 increment (4a) P1: the rail index is loaded from the alert file BEFORE the first decision of the process, so a
  // decision for a trade whose row was minted before a restart is still written onto that row.
  { const _rd = await vtsRailDeps(); if (_rd) ensureVtsRailIndex(_rd); }
  if (openVirtualTrades.size === 0) {
    return { resolved, stopHits, targetHits, timeouts };
  }
  
  // B79.0m.b2 — asset-class-aware price routing (Langston R1).
  // Crypto trades fetch via priceCache (KrakenService crypto REST). Xstock
  // trades fetch the most-recent tick from xstock_spot_ticker_snap (populated
  // by the wss://ws-equities.kraken.com archiver, NOT exposed via priceCache).
  // Without this dispatch, xstock trades would never receive a non-null
  // currentPrice and never close cleanly.
  const cryptoSymbols = new Set<string>();
  const xstockSymbols = new Set<string>();
  for (const t of openVirtualTrades.values()) {
    // B-NEW-36 (2026-05-20): skip weekend-suspended trades. The off-hours
    // session-lifecycle controller marks all open xstock_spot trades as
    // weekend_suspended on Fri 8PM ET and restores them on Sun 8PM ET; in
    // between, the sim cycle must not evaluate them (stale weekend data
    // would otherwise drive TEC stale-config fail-closed log noise — the
    // #116 noise this batch exists to eliminate). Pre-audit §4.2.
    if (t.state === 'weekend_suspended') continue;
    if (t.assetClass === 'xstock_spot') xstockSymbols.add(t.symbol);
    else cryptoSymbols.add(t.symbol);
  }

  // Crypto leg — existing priceCache path.
  const bucketType: CacheBucketType = 'vtsSimulation';
  const cryptoSymbolList = Array.from(cryptoSymbols);
  for (const symbol of cryptoSymbolList) {
    priceCache.subscribe(symbol, bucketType);
  }
  if (cryptoSymbolList.length > 0) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  const cryptoPriceMap = cryptoSymbolList.length > 0
    // I2 P2b: the list is crypto-only (split by the trade's persisted class above). B-SYMBOL-CLASS-IDENTITY P6b: so every
    // item is read under `crypto_spot`, which is also what makes it REST-eligible; the result is keyed by (class, symbol).
    ? await priceCache.getBatch(bucketType, cryptoSymbolList.map((symbol) => ({ symbol, assetClass: 'crypto_spot' as const })))
    : new Map<string, CachedPrice>();

  // Xstock leg — read latest tick per symbol from xstock_spot_ticker_snap.
  // `8a-P4c` P1: `rawQuote` carries the row's UNDEFAULTED sides and its capture time for the instrument.
  // ⛔ `8a-P4c` increment 2 (X0): there are NO `bid`/`ask` fields on this entry, and the type forbids them. They were
  // `parseFloat(side) || 0` — a missing side fabricated as ZERO, which a SELL comparator would read as a price every stop
  // clears. Nothing read them, so they are deleted rather than retyped (plan §C2, Langston C3). A side is read from
  // `rawQuote`, where a missing side is `null`, never zero.
  const xstockPriceMap = new Map<string, { price: number; rawQuote: XsQuoteRow }>();
  if (xstockSymbols.size > 0) {
    try {
      const xstockSymbolListSql = Array.from(xstockSymbols)
        .map((s) => `'${s.replace(/'/g, "''")}'`)
        .join(',');
      const result: any = await db.execute(sql.raw(`
        SELECT DISTINCT ON (symbol)
          symbol::text AS symbol,
          last::text AS price,
          bid::text AS bid,
          ask::text AS ask,
          bid_qty::text AS bid_qty,
          ask_qty::text AS ask_qty,
          (EXTRACT(EPOCH FROM captured_at) * 1000)::text AS at_ms
        FROM xstock_spot_ticker_snap
        WHERE captured_at > NOW() - INTERVAL '5 minutes'
          AND symbol IN (${xstockSymbolListSql})
        ORDER BY symbol, captured_at DESC
      `));
      const rows = (result as any).rows ?? result;
      if (Array.isArray(rows)) {
        for (const r of rows as Array<{ symbol: string; price: string; bid: string; ask: string; bid_qty: string | null; ask_qty: string | null; at_ms: string }>) {
          const price = parseFloat(r.price);
          if (Number.isFinite(price) && price > 0) {
            xstockPriceMap.set(r.symbol, {
              price,
              rawQuote: { last: price, bid: parseQuoteNumber(r.bid), ask: parseQuoteNumber(r.ask), atMs: parseQuoteNumber(r.at_ms),
                bidQty: parseQuoteNumber(r.bid_qty), askQty: parseQuoteNumber(r.ask_qty) },
            });
          }
        }
      }
    } catch (err) {
      console.error(`[B79.0m.b2][EXIT_XSTOCK_PRICE_FETCH] failed for ${xstockSymbols.size} symbols:`, err instanceof Error ? err.message : err);
    }
  }

  // Unified lookup helper: returns the current price for a trade, dispatching
  // by trade.assetClass. Used inside the per-trade loop below.
  // ⛔ `8a-P4c` increment 2 (X0, Langston C3/C4): it returns the PRICE ONLY — no side, on either class. Sides carry no
  // stamp here, so a side read through this helper would be unstamped: crypto touch readers read fresh from the cache
  // (see `VTS_CRYPTO_TOUCH_READERS`), xStock readers read `rawQuote`. The return type makes that compile-enforced.
  const priceDataMap = {
    get(symbol: string, assetClass?: string): { price: number } | undefined {
      if (assetClass === 'xstock_spot') {
        const x = xstockPriceMap.get(symbol);
        return x ? { price: x.price } : undefined;
      }
      const p = cryptoPriceMap.get(assetSymbolKey('crypto_spot', symbol));
      return p ? { price: p.price } : undefined;
    },
  };
  
  // Check each open trade against current prices
  // B65.2 (2026-04-23): widened exit-reason domain now that the TEC state
  // machine is engaged — trailing_stop_hit + moonbag_timeout join the
  // legacy triad. B65.2-HF3: break_even_stop added to distinguish BE-lock
  // protective exits from genuine moonbag trailing closes.
  const tradesToClose: Array<{
    id: string;
    trade: OpenVirtualTrade;
    /** `3n.q3` P1: `null` ⇔ an unpriced close (`timeout_unpriced`): no booked price, no outcome. */
    exitPrice: number | null;
    exitReason: 'stop_hit' | 'target_hit' | 'timeout' | 'trailing_stop_hit' | 'moonbag_timeout' | 'break_even_stop' | 'timeout_unpriced';
    /** `8a-P4c` 3a-ii (P14): how the exit was booked. `3n.q3`: a clamp arm now means the exit carries NO price. */
    exitArm: VtsBookingArm;
    /** KD-19 P5/P7: what the booking walked — PRICED closes only (Step-4 CHANGES-1): carrying `exitWalk` == priced. */
    exitWalk?: VtsExitWalkRecord;
  }> = [];
  
  // B65.2: VTS exit loop engages the full trailing-exit engine. Each trade
  // gets break-even protection at 1×ATR gain, target-lock on target hit,
  // moonbag mode (if strategy qualifies) with a 4h duration cap, and a
  // trailing stop that ratchets up with new highs. VTS has no concurrency
  // cap on moonbag mode (passing slot total = Infinity signals unlimited).
  // The B64b 7-day MAX_HOLD_MS safety valve is preserved as a stale-cleanup
  // outer bound.
  _xsVtsInstrument.beginPass(Date.now()); // `8a-P4c` increment 1 — one pass per resolve call
  kickVtsXstockSigma('vts', xstockSymbols); // `8a-P4c` increment 3 — the shared σ cache for this lane's open xStock symbols
  for (const [tradeId, trade] of openVirtualTrades) {
    // B-NEW-36 (2026-05-20): skip weekend-suspended trades. See the
    // symbol-collection loop above for full rationale (pre-audit §4.2).
    if (trade.state === 'weekend_suspended') continue;
    // row 2 increment C: inside a venue-transition pause an xStock trade is not looked at this pass (exit, pending fill, drop).
    if (trade.assetClass === 'xstock_spot' && _vtsVenuePauseNow(now) !== null) { _vtsVenuePauseCount('realSkips'); continue; }
    const holdDurationMs = now - trade.openedAt;
    // B79.0m.b2: pass assetClass so xstock trades route to xstock_spot_ticker_snap
    // instead of priceCache (which only has crypto prices via Kraken REST).
    const priceData = priceDataMap.get(trade.symbol, trade.assetClass);
    const currentPrice = priceData && priceData.price > 0 ? priceData.price : null;

    // ── P19-B7.2c: PENDING maker pre-pass (parity with paper's _processPendingMaker).
    // A resting maker order holds a slot but has NO fill — it never enters the TEC exit
    // path. FILL WINS over the deadline in the same tick (R2). VTS trades are long-only
    // by construction (buy side), so the trade-through comparator is price ≤ limit.
    if (trade.state === 'pending') {
      const _pLimit = trade.makerLimitPrice;
      if (_pLimit == null || !Number.isFinite(_pLimit)) {
        console.error(`[P19-B7.2c][VTS][PENDING_INVALID] ${tradeId} pending with no makerLimitPrice — leaving untouched (investigate)`);
        continue;
      }
      const _pPlacedAtMs = trade.makerPlacedAt;
      const _pEntryFillPolicy = trade.entryFillPolicy;
      if (
        _pPlacedAtMs == null
        || !Number.isFinite(_pPlacedAtMs)
        || (_pEntryFillPolicy !== 'maker_only' && _pEntryFillPolicy !== 'maker_preferred')
      ) {
        openVirtualTrades.delete(tradeId);
        const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
        await markOpenTradeClosed(tradeId);
        await vtsService.persistNeverFilledRecord({
          originalTradeId: tradeId,
          symbol: trade.symbol,
          assetClass: trade.assetClass,
          strategy: trade.strategy,
          regime: trade.regime,
          signalType: trade.signalType,
          pool: trade.pool,
          sourcePool: trade.sourcePool,
          makerLimitPrice: _pLimit,
          openedAt: trade.openedAt,
          droppedAt: now,
          chosenEntryMode: trade.chosenEntryMode,
          entryFillPolicy: trade.entryFillPolicy,
          entryFeeRate: trade.entryFeeRate,
          reason: 'legacy_missing_fill_provenance',
          mtTwin: trade.mtTwin,
          mtPairId: trade.mtPairId,
        });
        console.log(`[B-CLASS-LEG-FILL-MODE][VTS][MAKER_NEVER_FILLED] ${trade.symbol}: legacy pending maker lacked placement/policy provenance — retired unfilled`);
        continue;
      }
      // ONE outcome per tick via the shared PURE logic (same module as paper — R2 parity).
      // ⛔⛔ `8a-P3` C3 — A RESTING BUY FILLS ON THE ASK, NEVER THE MIDPOINT (paper's C1, same rule). Crypto reads the
      // touch fresh; xStock its guarded ask (`8a-P4c` 3b); `null` ⇒ no fill this tick. The initial value is overwritten
      // for both classes below.
      let _pFillPrice: number | null = currentPrice;
      let _pQuoteArrivedAtMs: number | null = null;
      if (trade.assetClass === 'crypto_spot') {
        const _pt = selectCryptoTouch(trade.symbol, VTS_CRYPTO_TOUCH_READERS, now, {
          maxAgeMs: VTS_EXIT_TOUCH_MAX_AGE_MS, maxSpreadFraction: ENTRY_LEG_NO_SPREAD_CEILING,
        });
        _pFillPrice = transactableSide(_pt.selection, 'buy');
        _pQuoteArrivedAtMs = _pt.selection.ok ? _pt.selection.quote.quoteArrivedAtMs : null;
        const _pFirstLook = !_vtsEntryFillLooked.has(tradeId);
        _vtsEntryFillLooked.add(tradeId);
        _vtsTouch.entryFillLooks++;
        if (!_pt.selection.ok) {
          if (_pFirstLook) _vtsTouch.entryFillRefusedFirstLook++;
          else _vtsTouch.entryFillRefusedSteady++;
        }
        try { recordTouchSelection({ lane: 'vts', assetClass: 'crypto_spot', stage: 'vts_entry_fill' }, _pt.selection, _pt.internalSymbol); } catch { /* a recorder never breaks the resolve loop */ }
      }
      if (trade.assetClass === 'xstock_spot') {
        // `8a-P4c` increment 1 — would the ASK have filled this rest, beside the `last` rule? (kept: the S1 comparison.)
        const _pxRow = xstockPriceMap.get(trade.symbol)?.rawQuote ?? null;
        _xsVtsInstrument.recordPendingLook(_pxRow, _pLimit);
        // ⛔ `8a-P4c` 3b (P8d, X5): A RESTING xSTOCK BUY FILLS ON THE GUARDED ASK — the same rule as crypto and paper. No
        // usable ask ⇒ no fill this tick (the rest keeps its deadline). Entry legs carry no spread ceiling (P7a).
        const _pXs = selectVtsXstockEntryAsk(trade.symbol, _pxRow, trade.stopLoss ?? null, now);
        _pFillPrice = _pXs.ask;
        _pQuoteArrivedAtMs = _pXs.arrivedAtMs;
        // ⭐ Row 2 increment B (P3) — a rest cannot fill beyond the ask's shown quantity: short or unknown ⇒ no fill this
        //   tick (the rest keeps its deadline). Counted only when the ask TOUCHED the limit — a refused would-be fill.
        const _pSize = vtsXstockSideSize('ask', _pxRow, _pFillPrice, trade.dollarValue);
        if (_pSize !== null && _pSize !== 'ok') {
          if (_pFillPrice !== null && _pFillPrice <= _pLimit) {
            if (_pSize === 'size_short') _vtsTouch.xsRestSizeShort++; else _vtsTouch.xsRestSizeUnknown++;
            console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][VTS][SIZE] ${trade.symbol} trade=${tradeId} site=rest ${_pSize} ask=${_pFillPrice} `
              + `shownQty=${_pxRow?.askQty ?? 'none'} notional=$${trade.dollarValue} limit=${_pLimit} — no fill this tick`);
          }
          _pFillPrice = null;
        }
      }
      const _pOutcome = evaluatePendingMaker({
        side: 'buy', // VTS trades are long-only by construction
        transactablePrice: _pFillPrice, limit: _pLimit, nowMs: now, deadlineMs: trade.makerDeadline ?? null,
        restPlacedAtMs: _pPlacedAtMs,
        quoteArrivedAtMs: _pQuoteArrivedAtMs,
      });
      if (_pOutcome !== 'rest') _vtsEntryFillLooked.delete(tradeId);
      if (_pOutcome === 'fill') {
        trade.state = 'open';
        const { markPendingMakerFilled } = await import('./vts-trade-persistence.js');
        await markPendingMakerFilled(tradeId);
        console.log(`[P19-B7.2c][VTS][MAKER_FILLED] ${trade.symbol}: ask ${_pFillPrice} (mark ${currentPrice}) traded through limit ${_pLimit} — pending→open at ${makerFillPrice(_pLimit)} + maker fee`);
        continue; // fills this tick; exit-eval starts next cycle
      }
      if (_pOutcome === 'drop') {
        // R3: xStock — never fire the drop inside the weekend-closed window.
        if (trade.assetClass === 'xstock_spot') {
          const { isXstockMarketOpenUTC } = await import('../asset_classes/xstock_spot/market-hours.js');
          if (!isXstockMarketOpenUTC(trade.symbol, new Date())) continue; // shut book — wait for the first open tick
        }
        openVirtualTrades.delete(tradeId);
        const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
        await markOpenTradeClosed(tradeId);
        await vtsService.persistNeverFilledRecord({
          originalTradeId: tradeId,
          symbol: trade.symbol,
          assetClass: trade.assetClass,
          strategy: trade.strategy,
          regime: trade.regime,
          signalType: trade.signalType,
          pool: trade.pool,
          sourcePool: trade.sourcePool,
          makerLimitPrice: _pLimit,
          openedAt: trade.openedAt,
          droppedAt: now,
          chosenEntryMode: trade.chosenEntryMode,
          entryFillPolicy: trade.entryFillPolicy,
          entryFeeRate: trade.entryFeeRate,
          mtTwin: trade.mtTwin,
          mtPairId: trade.mtPairId,
        });
        console.log(`[P19-B7.2c][VTS][MAKER_NEVER_FILLED] ${trade.symbol}: pending maker at ${_pLimit} hit the hard-drop deadline unfilled — dropped (slot freed, never-filled record)`);
        continue;
      }
      continue; // still resting — no exit eval for a position with no fill
    }

    // B79.TEC (2026-05-08): assetClass MUST come from the trade record,
    // not a hardcoded literal. OpenVirtualTrade.assetClass is populated at
    // open via resolveAssetClass(symbol, exchange) (vts-runner:1733). No
    // silent fallback (CLAUDE.md §11).
    if (!trade.assetClass) {
      console.error(
        `[TEC_VTS_MISSING_ASSET_CLASS] trade ${tradeId} symbol=${trade.symbol} ` +
        `has no assetClass — skipping TEC eval to avoid wrong-class config lookup.`,
      );
      continue;
    }
    // ⛔ `3n.q3` P1 — a class VTS does not trade is skipped, LOGGED, never evaluated. Its trigger would stay the mark with no
    // exit bid (only crypto and xStock set `_vtsExitBid` below), so a stop or target would reach a clamp arm and, under P1,
    // close with no price. At OPEN the class can only be one of the two (`safeResolveAssetClass`); on REHYDRATE it is cast
    // from the row unvalidated — this is the guard for that path.
    if (trade.assetClass !== 'crypto_spot' && trade.assetClass !== 'xstock_spot') {
      console.error(`[3n.q3][VTS_CLASS_UNSUPPORTED] trade ${tradeId} symbol=${trade.symbol} class=${trade.assetClass} — skipping exit eval`);
      continue;
    }
    // B80 (2026-05-13): Option C+ rehydrate seed. Built once on the first
    // exit-cycle for an open trade post-deploy (when TEC engine has no state
    // for this tradeId yet). Passes through trade-record fields so the
    // freshly-initialized per-trade TEC state preserves in-flight tradeMode,
    // ladderRung, originalStopPrice. Subsequent cycles: engine state is in
    // memory, seed is ignored by initializeTrailingState (only fires when
    // state doesn't exist yet). Per Langston rev2 §4.4.
    const { getTrailingState } = await import('./trailing-exit-controller.js');
    const existingTecState = getTrailingState(tradeId);
    const tecSeed = existingTecState
      ? undefined
      : {
          tradeMode: (trade as any).tradeMode === 'TRAILING_TAKE'
            ? ('TRAILING_TAKE' as const)
            : ('TARGET' as const),
          ladderRung: trade.ladderRungsHit ?? 0,
          originalStopPrice: trade.originalStopPrice ?? trade.stopLoss,
        };

    // OBJ-2 (B-TEC-SELFHEAL, 2026-06-25 — RUNNING_ISSUES #349): per-trade
    // isolation around the exit-eval, mirroring the proven
    // active-execution-engine.ts:794 pattern. A [TEC_STALE_FAIL_CLOSED] (or any
    // evaluateTECExit throw) for ONE open trade must NOT abort the whole exit
    // loop — today there is no per-trade catch here, so a single stale-class
    // trade propagates out of resolveOpenVirtualTrades and aborts the entire
    // runPhase10SimulationCycle at its FIRST step (line ~3273), which also skips
    // the scan/open phase (~3293). Catch + log loudly + skip THIS trade this
    // cycle; the refresh OBJ-1 scheduled in resolveTECConfig reheats the class so
    // the next cycle succeeds. `decision` is declared before the try so the
    // unchanged post-processing below still sees it on the success path.
    // ⛔⛔ `8a-P3` C5/C6 — VTS CRYPTO STOPS/TARGETS ARE DECIDED, AND ITS EXITS BOOKED, ON THE BID.
    // One touch read per crypto trade per resolve tick with the VTS exit lane's OWN ceilings (derivations at
    // `VTS_EXIT_TOUCH_MAX_AGE_MS` / `_SPREAD_FRACTION`). `null` ⇒ the evaluator makes NO DECISION this cycle
    // (`no_transactable_side`), never a midpoint fallback. xStock: its guarded bid (`8a-P4c` 3a-i, below).
    let _vtsExitBid: number | null = null;
    // `3n.q3` P8 (OBJ-4): the selector's OWN refusal, carried into the no-decision streak and the alert body — the two
    // ceilings cannot explain a crossed book.
    let _vtsExitRefusal: string | null = null;
    let _xsExitRow: XsQuoteRow | null = null; // row 2 increment B: the SAME row that decided, kept for the size count
    let _vtsExitDepth: VtsExitDepth | null = null; // KD-19 P5: the bid depth the trigger accepted (null ⇒ the top bid)
    if (trade.assetClass === 'xstock_spot') {
      // `8a-P4c` increment 3 (P8a): xStock triggers on the GUARDED BID — `null` ⇒ no decision this cycle. The instrument
      // records the look with the ceiling actually applied (S1).
      const _xsRow = xstockPriceMap.get(trade.symbol)?.rawQuote ?? null;
      _xsExitRow = _xsRow;
      const _xsExit = selectVtsXstockExitBid(trade.symbol, _xsRow, trade.stopLoss ?? null, Date.now());
      _xsVtsInstrument.recordLook(trade.symbol, _xsRow, Date.now(), trade.stopLoss ?? null, trade.takeProfit ?? null, _xsExit);
      _vtsExitBid = _xsExit.bid;
      _vtsExitRefusal = _xsExit.bid === null ? _xsExit.reason : null;
      _vtsExitByClass.xstock_spot.exitLooks++;
      // KD-19 P5 (C4): the size is on the ROW the guard judged — one level at the guarded bid, exact.
      const _xsBidQty = _xsExit.bid !== null ? statedSize(_xsRow?.bidQty) : null;
      _vtsExitDepth = _xsExit.bid !== null && _xsBidQty !== null ? { levels: [{ price: _xsExit.bid, qty: _xsBidQty }], basis: 'exact' } : null;
    }
    if (trade.assetClass === 'crypto_spot') {
      const _et = selectCryptoTouch(trade.symbol, VTS_CRYPTO_TOUCH_READERS, Date.now(), {
        maxAgeMs: VTS_EXIT_TOUCH_MAX_AGE_MS, maxSpreadFraction: VTS_EXIT_TOUCH_MAX_SPREAD_FRACTION,
      });
      _vtsExitBid = transactableSide(_et.selection, 'sell');
      _vtsExitRefusal = _et.selection.ok ? (_vtsExitBid === null ? 'no_bid_side' : null) : _et.selection.tickerRefusal;
      _vtsExitByClass.crypto_spot.exitLooks++;
      // KD-19 P4/P5 (K6): the depth the TRIGGER accepted — the book's levels when the book rung carried it, else the ticker's
      // one level with its stated size (exact on WS, a rounded ceiling on REST); no stated size ⇒ no depth (top bid).
      _vtsExitDepth = _et.acceptedBookBids !== null
        ? { levels: _et.acceptedBookBids, basis: 'exact' }
        : _et.selection.ok && _et.selection.quote.bidQty !== null && _et.selection.quote.sizeBasis !== null
          ? { levels: [{ price: _et.selection.quote.bid, qty: _et.selection.quote.bidQty }], basis: _et.selection.quote.sizeBasis }
          : null;
      try { recordTouchSelection({ lane: 'vts', assetClass: 'crypto_spot', stage: 'vts_exit_trigger' }, _et.selection, _et.internalSymbol); } catch { /* a recorder never breaks the resolve loop */ }
    }
    // ⭐⭐ Row 2 increment (4b) — THE ONE EXIT-TRIGGER RULE (`core/trading/exit-trigger.ts`), shared with paper and the
    // shadow lane. The VTS xStock arm is always true (its guard is the stateless selector above, by design). ⛔ The
    // VTS other-class policy is NONE: `3n.q3` (Langston Step-4 condition 2) — a class with no branch makes NO level
    // decision instead of deciding on the mark and then reaching a clamp arm. The refusal it reports is the rule's own.
    const _vtsTrigCls = exitTriggerClass(trade.assetClass);
    const _vtsTrigger = selectExitTrigger(
      _vtsTrigCls === 'crypto_spot'
        ? { cls: 'crypto_spot', bid: _vtsExitBid, bidRefusal: _vtsExitRefusal as ExitTriggerRefusal | null }
        : _vtsTrigCls === 'xstock_spot'
          ? { cls: 'xstock_spot', arm: { armed: true }, bid: _vtsExitBid, bidRefusal: _vtsExitRefusal as ExitTriggerRefusal | null, mark: currentPrice }
          : { cls: 'other', otherClass: 'none', mark: currentPrice },
    );
    _vtsExitRefusal = _vtsTrigger.price === null ? _vtsTrigger.reason : null;
    let decision: Awaited<ReturnType<typeof evaluateTECExit>>;
    try {
      decision = await evaluateTECExit({
        // B80: per-trade keying. tradeId from the for-of iteration variable.
        tradeId,
        sentinelLane: 'vts', // `8a-P4b` J5: the VTS real lane's own discontinuity machine (never shared with paper)
        symbol: trade.symbol,
        entryPrice: trade.entryPrice,
        stopPrice: trade.stopLoss,
        targetPrice: trade.takeProfit,
        currentPrice,
        // ⛔⛔ `8a-P3` + `8a-P4c` increment 3 — the VTS trigger is the BID on BOTH classes (crypto through
        // `selectCryptoTouch`, xStock through `selectVtsXstockExitBid`), now stated by the one rule (row 2 (4b)).
        triggerPrice: _vtsTrigger.price,
        atr: trade.atrAtOpen ?? 0,
        holdDurationMs,
        maxHoldMs: isVtsMaxHoldEnabled() ? MAX_HOLD_MS : Infinity, // P19-B8.5j: OFF → Infinity disables the valve
        context: {
          exchange: 'kraken',
          assetClass: trade.assetClass,
          strategy: trade.strategy,
          regime: trade.regime,
        },
        useTrailing: true,
        DI: trade.diAtOpen ?? 50,
        volNoise: trade.volNoiseAtOpen ?? 0.3,
        callerMode: 'vts',
        sourcePool: trade.sourcePool ?? null,
        currentSlotTotal: Number.POSITIVE_INFINITY, // VTS: no concurrency cap
        // B80: Option C+ seed (only on first cycle post-restart).
        seed: tecSeed,
      });
      if (decision.noDecisionReason === 'no_transactable_side') {
        const _c = countersFor(_vtsExitByClass, trade.assetClass);
        if (_c) _c.exitNoTransactableSide++;
      }
      // ⭐ Row 2 increment B (P3/P7): an xStock exit FIRED — could the bid hold the position (quantity × bid)? Counted on
      //   `[8a-P3][VTS_TOUCH]`, never a block: the close prices any shortfall, and a stop must not wait on size.
      if (trade.assetClass === 'xstock_spot' && decision.shouldExit && _vtsExitBid !== null
        && Number.isFinite(trade.quantity) && trade.quantity > 0) {
        const _xsExSize = vtsXstockSideSize('bid', _xsExitRow, _vtsExitBid,
          trade.quantity * _vtsExitBid);
        if (_xsExSize === 'size_short') _vtsTouch.xsExitFiredSizeShort++;
        else if (_xsExSize === 'size_unknown') _vtsTouch.xsExitFiredSizeUnknown++;
      }
      // `8a-P4c` increment 3 (P10, rule C / Kyle's `#994`; Langston Step-4 FINDING-1): xStock JOINS the rail, keyed on the
      // trade id. Kyle cut the PAGE, not the measurement: the STREAK is tracked in every session for both classes, and
      // only the page is gated — an xStock no-decision pages only on time spent in the US `regular` session, whose clock
      // (`pageSinceMs`) restarts after any off-hours gap (so a quote slow to resume at the open cannot page on an
      // overnight streak), and pages at most once per such run. Every streak's full length is logged when it ends.
      // The 2026-09-15 crypto-only condition (53 streaks, 14+ of them xStock with no usable mark) is replaced, not dropped.
      // Row 2 increment (4c) P1: paging time starts 15 min AFTER the 09:30 open (`isXstockRailPagingTime`, the venue's
      // measured regular-session flip), so the earliest crossing page is 09:55 ET and the member doorbell below cannot
      // fire before 09:45. The streak itself is still measured in full.
      const _ntXsOffHours = trade.assetClass === 'xstock_spot' && !isXstockRailPagingTime(new Date());
      const _ntPages = trade.assetClass === 'crypto_spot' || (trade.assetClass === 'xstock_spot' && !_ntXsOffHours);
      const _ntNow = Date.now();
      const _ntReason = decision.noDecisionReason === 'no_transactable_side' && _vtsExitRefusal !== null
        ? `no_transactable_side (${_vtsExitRefusal})` : decision.noDecisionReason;
      const _ntStep = stepNoTriggerStreak(_vtsNoTriggerStreak.get(tradeId), _ntReason, _ntPages, _ntNow,
        VTS_NO_TRIGGER_ALERT_AFTER_MS);
      if (_ntStep.next) _vtsNoTriggerStreak.set(tradeId, _ntStep.next);
      else _vtsNoTriggerStreak.delete(tradeId);
      if (_ntReason !== undefined) _vtsLastRefusal.set(tradeId, _ntReason);
      // Row 2 increment (4a) P3 (Coltrane Step 4 BLOCKER-2): a standing-record MEMBER whose refusal reason turns
      // non-expected leaves the record and pages on its own key NOW — its streak latch fired at the join, so the crossing
      // path below would never run for it again. Paging session only, as for every rail page.
      if (_ntReason !== undefined && _ntPages && !_ntStep.page && _ntStep.next !== null && isStandingMember(tradeId)) {
        try {
          const _rd = await vtsRailDeps();
          if (_rd) await onMemberReason({
            tradeId, symbol: trade.symbol, assetClass: trade.assetClass, lastReason: _ntReason, pageSinceMs: _ntStep.next.pageSinceMs ?? _ntNow,
            title: `VTS exit decisions unavailable — ${trade.symbol} left the wide-book list (now: ${_ntReason})`,
            body: `Open virtual trade ${tradeId} in ${trade.symbol} was waiting on the standing record for an EXPECTED wide or quiet `
              + `book, and its exit is now refused for a reason that is NOT expected (most recent reason: ${_ntReason}), so it pages `
              + `on its own key at once (row 2 increment (4a), P3). This row clears itself when the trade decides or closes.`,
          }, _ntNow, _rd);
        } catch (err) {
          console.error(`[VTS_RAIL][MEMBER_REASON_FAILED] trade=${tradeId}:`, err instanceof Error ? err.message : err);
        }
      }
      // Row 2 increment (4a) P1: a DECISION is written onto this trade's open rail row / standing-record membership NOW, so the
      // minute sweep can clear it from durable state even across a restart (fire-and-forget; never on the decision's path).
      if (_ntReason === undefined) { const _rd = await vtsRailDeps(); if (_rd) markDecided(tradeId, _ntNow, _rd); }
      if (_ntStep.ended !== null && _ntNow - _ntStep.ended.sinceMs >= 60_000) {
        console.warn(`[8a-P4c][VTS_NO_TRIGGER_END] ${trade.symbol} trade ${tradeId} class=${trade.assetClass} `
          + `streakMs=${_ntNow - _ntStep.ended.sinceMs} lastReason=${_ntStep.ended.lastReason} paged=${_ntStep.ended.alerted}`);
      }
      if (_ntStep.page && _ntStep.next !== null && _ntStep.next.pageSinceMs !== null) {
        const _nt = _ntStep.next;
        const _ntMins = Math.round((_ntNow - _ntStep.next.pageSinceMs) / 60_000);
        const _ntTotalMins = Math.round((_ntNow - _nt.sinceMs) / 60_000);
        console.error(`[8a-P3][VTS_NO_TRIGGER_ESCALATION] ${trade.symbol} trade ${tradeId}: no exit decision for ${_ntMins} min in paging time (${_ntTotalMins} min in all) (last reason ${_nt.lastReason}) — raising system alert`);
        try {
          // Row 2 increment (4a) P2/P3: an expected wide/quiet xStock book joins ONE standing record; everything else pages
          // on its own key as before (`vts-rail-reporting.ts`; the rules are pure in `core/trading/vts-rail.ts`).
          const _rd = await vtsRailDeps();
          if (!_rd) throw new Error('rail deps unavailable');
          await onCrossing({
            tradeId, symbol: trade.symbol, assetClass: trade.assetClass, lastReason: _nt.lastReason, pageSinceMs: _nt.pageSinceMs ?? _ntNow,
            title: `VTS exit decisions unavailable — ${_ntMins} min with no decision for ${trade.symbol}`,
            body: `VTS has made NO exit decision for ${_ntMins} minutes of paging time (${_ntTotalMins} minutes in all) on open `
              + `virtual trade ${tradeId} in ${trade.symbol} (most recent reason: ${_nt.lastReason}). \`no_transactable_side\` means a mark exists but no usable BID within the VTS `
              + (trade.assetClass === 'xstock_spot'
                ? `xStock exit ceilings (paper's risk-derived age ceiling for the symbol, and the \`vts_xstock_touch\` spread ceiling; `
                  + `this rail pages in the US regular session only); \`no_usable_mark\` means `
                : `exit ceilings (${VTS_EXIT_TOUCH_MAX_AGE_MS} ms, ${VTS_EXIT_TOUCH_MAX_SPREAD_FRACTION * 100}% spread); \`no_usable_mark\` means `)
              + `no live price at all. While this lasts the trade's stop and target are NOT evaluated, `
              + `its high-water mark and latches do not advance, and if it reaches the max-hold valve it closes with NO recorded `
              + `price (\`time_stop_unpriced\`) — kept out of every outcome, but its stop or target may have been missed. The reason `
              + `in brackets is the selector's own refusal: a ceiling (\`too_old\`, \`too_wide\`, a stale age) can be tuned; a `
              + `\`crossed_book\` or a one-sided book cannot be fixed by any ceiling. Read the symbol's cached sides first (a bid `
              + `equal to the ask means the cache never received real sides) before touching either ceiling. `
              + `This row CLEARS ITSELF when the trade decides or closes (row 2 increment (4a)); if you resolve it by hand, never ACK it — an ack silences the dedupe key permanently.`,
          }, _ntNow, _rd);
        } catch (alertErr) {
          console.error(`[8a-P3][VTS_NO_TRIGGER_ESCALATION] addAlert failed for ${trade.symbol}:`, alertErr);
        }
      }
    } catch (tecExitErr) {
      console.error(
        `[TEC_VTS_EXIT_EVAL_ISOLATED] tradeId=${tradeId} symbol=${trade.symbol} ` +
        `assetClass=${trade.assetClass} — exit-eval threw; skipping THIS trade ` +
        `this cycle (loop + scan/open continue):`,
        tecExitErr,
      );
      continue;
    }

    // [B83-DIAG] (2026-05-14) Per-trade decision diagnostic for stuck crypto
    // trades. Surface every key input + the evaluator's verdict so we can
    // identify why stop_hit isn't firing when currentPrice < stopLoss. Scoped
    // to crypto trades older than 30 minutes to avoid flooding logs with
    // healthy young-trade noise. REMOVE after root cause identified.
    if (trade.assetClass === 'crypto_spot' && holdDurationMs > 30 * 60 * 1000) {
      const currentPriceStr = currentPrice === null ? 'NULL' : String(currentPrice);
      const atrStr = trade.atrAtOpen === undefined ? 'UNDEF' : String(trade.atrAtOpen);
      const wouldFireSimpleStop =
        currentPrice !== null && currentPrice <= trade.stopLoss ? 'YES' : 'NO';
      console.log(
        `[B83-DIAG] ${trade.symbol} tradeId=${tradeId} ` +
        `cur=${currentPriceStr} stop=${trade.stopLoss} atr=${atrStr} ` +
        `useTrailing=true shouldExit=${decision.shouldExit} ` +
        `reason=${decision.exitReason ?? 'null'} ` +
        `engineStop=${decision.newStopPrice ?? 'undef'} ` +
        `wouldFireSimpleStop=${wouldFireSimpleStop} ` +
        `holdMin=${Math.round(holdDurationMs / 60000)}`
      );
    }

    // B65.2: if the engine ratcheted the stop (break-even lock or trailing),
    // propagate the new stop back onto the in-memory trade record so the
    // next cycle's evaluation sees the updated level and so any downstream
    // reader (e.g. diagnostic endpoint) shows the live stop.
    if (decision.newStopPrice !== undefined && decision.newStopPrice > trade.stopLoss) {
      trade.stopLoss = decision.newStopPrice;
    }

    // B80 (2026-05-13, Langston rev2 #1): runtime invariant assertion on
    // every exit-cycle iteration. After per-trade keying, displayed
    // `trade.stopLoss` MUST always equal the engine's `state.currentStopPrice`
    // (within tick-relative epsilon). Divergence indicates the per-trade
    // keying contract has broken somewhere; surface for the next pre-audit.
    //
    // Asymmetry note (Langston Phase 1 review): vts-runner checks
    // post-ratchet `|stopLoss - engine|`; paper-engine checks
    // `|max(engine, stopLoss) - engine|`. Both collapse to engine-≤-displayed
    // asymmetry post-ratchet — engine should never report a stop LOWER than
    // the displayed value since the write-back above is monotonic-up.
    if (decision.newStopPrice !== undefined) {
      const epsilon = Math.max(0.00001, 0.0001 * trade.entryPrice);
      const delta = Math.abs(trade.stopLoss - decision.newStopPrice);
      if (delta > epsilon) {
        console.error(
          `[B80][TEC_KEYING_INVARIANT_VIOLATION] tradeId=${tradeId} symbol=${trade.symbol} ` +
          `displayed=${trade.stopLoss.toFixed(6)} engine=${decision.newStopPrice.toFixed(6)} ` +
          `delta=${delta.toFixed(6)} epsilon=${epsilon.toFixed(6)}`
        );
      }
    }

    // B65.4: write back the live ladder rung count so the closed-trade
    // record (and ML page Open Simulated Trades) can show how far up the
    // ladder this trade has climbed.
    if (typeof decision.ladderRungsHit === 'number') {
      trade.ladderRungsHit = decision.ladderRungsHit;
    }
    // B65.4.2: keep the open-trade observability fields in sync with engine
    // state so /api/vts/ml/open + persistRealPriceTrade have current values.
    if (typeof decision.originalStopPrice === 'number') {
      trade.originalStopPrice = decision.originalStopPrice;
    }
    if (typeof decision.latchTriggerPrice === 'number') {
      trade.latchTriggerPrice = decision.latchTriggerPrice;
    }
    if (Array.isArray(decision.rungTargetHistory)) {
      trade.rungTargetHistory = decision.rungTargetHistory;
    }

    if (!decision.shouldExit) continue;

    // Map TEC exit reasons to the VTS closed-trade enum. VTS preserves its
    // existing 3-valued set plus the 2 new trailing-related reasons.
    let normalizedReason: 'stop_hit' | 'target_hit' | 'trailing_stop_hit' | 'moonbag_timeout' | 'break_even_stop' | 'timeout';
    switch (decision.exitReason) {
      case 'stop_hit':
      case 'target_hit':
      case 'trailing_stop_hit':
      case 'moonbag_timeout':
      case 'break_even_stop':
        normalizedReason = decision.exitReason;
        break;
      case 'stale_timeout':
      case 'timeout':
      default:
        normalizedReason = 'timeout';
    }

    if (decision.exitReason === 'stale_timeout' || decision.exitReason === 'timeout') {
      const hasLivePrice = currentPrice !== null;
      console.log(
        `[11.6][STALE_CLEANUP] Force-closing ${trade.symbol}/${trade.strategy} after ${Math.round(
          holdDurationMs / 3600000,
        )}h (price=${hasLivePrice ? 'live' : 'none — closes unpriced (3n.q3)'})`,
      );
    }

    // F-G-2 OBJ-5a + `8a-P3` C6: crypto books the BID — the price a seller receives — not TEC's clamp and no
    // longer the mark. A live mark with no usable bid falls to the clamp arm and is COUNTED: that arm is the
    // free-exit fiction, and without the counter its growth past today's "no live mark" set is invisible
    // (Langston r1 F3). xStock books on the same arms since `8a-P4c` increment 3. Shared resolver with the shadow lane.
    // ⛔ `3n.q3` P1: a clamp arm books NO price — the trade closes `timeout_unpriced`. Only the valve reaches a clamp arm
    // (`vts-exit-booking.ts` says why), so a level exit is never relabelled here.
    // ⭐ KD-19 (b) — booked the way paper books a close: `closeFillFull` over the depth the trigger accepted, at paper's
    // per-class beyond-depth penalty. No depth or no stated size ⇒ the top bid (D-K1); no penalty config ⇒ the top bid,
    // counted and logged at error (paper REJECTS there — a divergence recorded in the System Manual, plan P10).
    const _vtsPenaltyBps = trade.assetClass === 'crypto_spot' || trade.assetClass === 'xstock_spot'
      ? (await resolveFillDepthGateConfig(trade.assetClass))?.beyondDepthPenaltyBps ?? null : null;
    const _vtsBooked = bookVtsExit({ observedBid: _vtsExitBid, observedMark: currentPrice, quantity: trade.quantity,
      depth: _vtsExitDepth, penaltyBps: _vtsPenaltyBps });
    if (_vtsBooked.price === null) countUnpricedArm(countersFor(_vtsExitByClass, trade.assetClass), _vtsBooked.arm);
    countVtsExitWalk(countersFor(_vtsExitByClass, trade.assetClass), _vtsBooked);
    if (_vtsBooked.sizeBasis === 'no_depth_config') {
      console.error(`[KD-19][VTS_EXIT_NO_DEPTH_CONFIG] ${trade.symbol} trade ${tradeId} class=${trade.assetClass} — fill_depth_gate unresolved; booked the top bid with the slippage allowance`);
    }
    tradesToClose.push({
      id: tradeId,
      trade,
      exitPrice: _vtsBooked.price,
      exitReason: _vtsBooked.price === null ? 'timeout_unpriced' : normalizedReason,
      exitArm: _vtsBooked.arm,
      // ⛔ KD-19 Step-4 CHANGES-1 (Langston): only a PRICED close carries the walk. `top('absent')` also serves the unpriced
      // clamp close, so writing it there stored two states as one `sizeBasis` and put unpriced closes into §7's population.
      // The clamp close's durable record is `exitBookingArm` (`3n.q3`).
      ...(_vtsBooked.price !== null ? { exitWalk: exitWalkRecord(_vtsBooked) } : {}),
    });
  }
  
  // `8a-P3` — one line per resolve pass when there was anything to look at, denominators beside numerators, then reset.
  // `3n.q3` P7: printed when ANY class has a count (a pass holding only xStock trades used to print nothing). The reset
  // runs BEFORE the close loop below, so a pass's `closedUnpriced` lands on the NEXT pass's line.
  if (anyVtsExitCount(_vtsExitByClass) || _vtsTouch.entryFillLooks > 0 || _vtsTouch.xsRestSizeShort + _vtsTouch.xsRestSizeUnknown > 0) {
    console.log(`[8a-P3][VTS_TOUCH] ${formatVtsExitCounters(_vtsExitByClass)} entryFillLooks=${_vtsTouch.entryFillLooks} entryFillRefusedFirstLook=${_vtsTouch.entryFillRefusedFirstLook} entryFillRefusedSteady=${_vtsTouch.entryFillRefusedSteady} `
      + `xsRestSizeShort=${_vtsTouch.xsRestSizeShort} xsRestSizeUnknown=${_vtsTouch.xsRestSizeUnknown} xsExitFiredSizeShort=${_vtsTouch.xsExitFiredSizeShort} xsExitFiredSizeUnknown=${_vtsTouch.xsExitFiredSizeUnknown} openNoTriggerStreaks=${_vtsNoTriggerStreak.size} `
      + `frictionSinceBoot=${(({ recomposed, legacyBasis, refused, unpriced }) => `recomposed:${recomposed},legacyBasis:${legacyBasis},refused:${refused},unpriced:${unpriced}`)(vtsFrictionSinceBoot())}`);
  }
  for (const k of Object.keys(_vtsTouch) as Array<keyof typeof _vtsTouch>) _vtsTouch[k] = 0;
  resetVtsExitCounters(_vtsExitByClass);
  _xsVtsInstrument.endPass(); // `8a-P4c` increment 1 — `console.warn`, so it lands in the ~14-day error.log
  // Prune per-trade state for trades that left by ANY path, not only the fill/decision paths (Langston Step-4 nit).
  for (const id of Array.from(_vtsNoTriggerStreak.keys())) if (!openVirtualTrades.has(id)) _vtsNoTriggerStreak.delete(id);
  for (const id of Array.from(_vtsLastRefusal.keys())) if (!openVirtualTrades.has(id)) _vtsLastRefusal.delete(id);
  for (const id of Array.from(_vtsEntryFillLooked)) if (!openVirtualTrades.has(id)) _vtsEntryFillLooked.delete(id);

  // Directive 11.6C: Track persistence and ML queue counts
  let persisted = 0;
  let mlQueued = 0;
  
  // Process closed trades
  for (const { id, trade, exitPrice, exitReason, exitArm, exitWalk } of tradesToClose) {
    const holdDurationMs = now - trade.openedAt;
    const holdDurationStr = formatHoldDuration(holdDurationMs);

    // ⛔⛔ `3n.q3` P2 — AN UNPRICED CLOSE LEAVES HERE, BEFORE ANY OUTCOME IS COMPUTED. Every reader of a closed VTS outcome
    // (17 computations over four stores — the Step-2 census) would turn a null exit into a NUMBER (`null − entry` is
    // `−entry`, a −100% loss), and the `virtual_trades` JSON is read by the SQE's predictive confidence with no exclusion
    // flag (`#1141`). So the record is closed and archived with empty outcomes, and NOTHING else is written.
    // (The two conditions are one fact — the push site sets `timeout_unpriced` exactly when the price is null — and both are
    // tested so the compiler narrows BOTH the price and the reason on the priced path below.)
    if (exitPrice === null || exitReason === 'timeout_unpriced') {
      await closeVtsTradeUnpriced(id, trade, exitArm, now, holdDurationStr);
      unpriced++;
      // Row 2 increment (4a) P4: an unpriced real-lane close is a warning in ANY session, left for a human.
      const _lastRefusal = _vtsLastRefusal.get(id) ?? null;
      _vtsLastRefusal.delete(id);
      void vtsRailDeps().then((d) => d && onUnpricedClose({ tradeId: id, symbol: trade.symbol, assetClass: trade.assetClass, hold: holdDurationStr, exitArm: String(exitArm), session: d.isRegularSession(now) ? 'regular' : 'off_session', lastRefusal: _lastRefusal }, now, d))
        .catch((err) => console.error(`[VTS_RAIL][UNPRICED_ALERT_FAILED] trade=${id}:`, err instanceof Error ? err.message : err));
      continue;
    }

    // Calculate P&L
    const grossPnl = (exitPrice - trade.entryPrice) / trade.entryPrice;
    // ⛔ `8a-P4c` increment 3a-ii (P14, Langston BLOCKER-1): friction is RECOMPOSED AT CLOSE from the stored parts under
    // the per-leg rule — never read from the open-time scalar — so every close after the deploy carries ONE rule and the
    // epoch (resolved at close) separates cleanly. A missing part keeps the stamped scalar, labelled, and alerts (J7).
    const _closeFr = recomposeVtsCloseFriction(trade, exitArm, exitWalk?.impactPriced === true); // KD-19 (c): exit allowance leaves a certain walk
    noteVtsCloseFriction('vts', trade, _closeFr);
    const netPnl = grossPnl - _closeFr.friction;
    const pnlPercent = (netPnl * 100).toFixed(2);
    
    // Calculate dollar P&L based on position size
    const dollarPnl = trade.positionSize * netPnl;

    // ── P19-B7.2c TWINS: a closing TWIN takes the SHORT cascade — its outcome is
    // recorded to the closed JSON store (the maker-vs-taker comparison record, tagged
    // mtTwin/mtPairId + countsInAggregates=false) and NOTHING ELSE: no
    // phase10SessionTrades, no telemetry, no persistRealPriceTrade (closedTrades/ML/
    // session metrics), no exit-decision archive, no outcome feedback — a twin must
    // never leak into win-rate, expectancy, or any learning surface (Langston Q6-class
    // integrity; the comparison reader keys on mtPairId).
    if ((trade as any).mtTwin === true) {
      openVirtualTrades.delete(id);
      try {
        const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
        await markOpenTradeClosed(id);
        await vtsService.persistTwinClosedRecord({
          twinId: id,
          mtPairId: (trade as any).mtPairId,
          symbol: trade.symbol,
          assetClass: trade.assetClass,
          strategy: trade.strategy,
          regime: trade.regime,
          signalType: trade.signalType,
          pool: trade.pool,
          sourcePool: trade.sourcePool,
          chosenEntryMode: trade.chosenEntryMode,
          entryFillPolicy: trade.entryFillPolicy,
          entryFeeRate: trade.entryFeeRate,
          entryPrice: trade.entryPrice,
          exitPrice,
          exitReason,
          grossPnl,
          netPnl,
          dollarPnl,
          positionSize: trade.positionSize,
          openedAt: trade.openedAt,
          closedAt: now,
        });
        console.log(`[P19-B7.2c][VTS][TWIN_CLOSED] ${trade.symbol} twin ${id} (pair ${(trade as any).mtPairId}): ${exitReason} netPnl=${(netPnl * 100).toFixed(2)}% — comparison record written, no stats/ML touch`);
      } catch (twinCloseErr) {
        console.error(`[P19-B7.2c][VTS][TWIN_CLOSE_FAIL] ${id}:`, twinCloseErr instanceof Error ? twinCloseErr.message : twinCloseErr);
      }
      // ⚠️ `3n.q3` (fix-on-find, Step-2 reader r3): a twin is evaluated by the same TEC engine, so it has per-trade trailing
      // state — and this path never cleared it, so every closed twin kept its state in memory until a restart.
      await clearVtsTrailingState(id, trade.symbol);
      continue;
    }

    // Create completed trade record
    const closedTradeRecord: Phase10TradeRecord = {
      symbol: trade.symbol,
      // P19-B3b: carry the asset class onto the closed substrate record too
      // (the open trade always has it; keeps the record consistent for telemetry).
      assetClass: trade.assetClass,
      regime: trade.regime,
      regimeScore: trade.regimeScore,
      signalType: trade.signalType,
      strategy: trade.strategy,
      patternType: trade.patternType,
      finalScore: trade.finalScore ?? 0, // #558 A2: coalesce (field now optional/unwritten)
      hybridScore: trade.hybridScore,
      predictiveConfidence: trade.predictiveConfidence,
      regimeWeight: trade.regimeWeight,
      decayPenalty: trade.decayPenalty,
      frictionCost: _closeFr.friction, // `8a-P4c` 3a-ii: the RECOMPOSED figure (the readers' decision is recorded, §C3.10)
      frictionBasis: _closeFr.basis, entryPriceBasis: _closeFr.entryPriceBasis ?? undefined, exitBookingArm: exitArm, exitWalk,
      // F-G-2 OBJ-5b (P12): the fractions behind frictionCost reach the closed record too —
      // before this the closed payload carried frictionCost + entryFeeRate and NOTHING that
      // could reconstruct them (Langston (a), 2026-09-02).
      costFeeFraction: trade.costFeeFraction,
      costSlippageFraction: trade.costSlippageFraction,
      costSpreadFraction: trade.costSpreadFraction,
      costEntryFeeFraction: trade.costEntryFeeFraction,
      costExitFeeFraction: trade.costExitFeeFraction,
      entry: trade.entryPrice,
      exit: exitPrice,
      profit: dollarPnl,
      positionSize: trade.positionSize,
      pool: trade.pool,
      timestamp: new Date(trade.openedAt).toISOString(),
      exitType: exitReason,
      executionContext: trade.executionContext, // 11.8C: Preserve multi-strategy context
      // Phase 14: Preserve context from trade OPEN
      globalRegime: trade.globalRegime,
      pairFriction: trade.pairFriction,
      globalFriction: trade.globalFriction,
      pairDirectionalBias: trade.pairDirectionalBias,
      globalDirectionalBias: trade.globalDirectionalBias,
      // B61 (2026-04-15): propagate numeric DBS scores alongside categories
      pairDirectionalBiasScore: trade.pairDirectionalBiasScore,
      globalDirectionalBiasScore: trade.globalDirectionalBiasScore,
      sourcePool: trade.sourcePool,
      // P19-B7.2b (OBJ-B): carry the maker/taker entry fee-mode onto the closed
      // archive (from the OpenVirtualTrade record) → the vts_trades_*.json closed
      // payload → the VTS closed-trades UI fee-mode column. Entry-leg only.
      chosenEntryMode: trade.chosenEntryMode,
      entryFillPolicy: trade.entryFillPolicy,
      entryFeeRate: trade.entryFeeRate,
    };

    // Add to session trades
    phase10SessionTrades.push(closedTradeRecord);
    
    // Update telemetry with actual outcome
    // B-4.7: per-class threading landed (supersedes the WIRE-IN #16 deferral);
    // M70 invariant unchanged — VTS is the only authorized writer.
    const telemetry = getTelemetryAggregator();
    telemetry.recordPairTelemetry(trade.symbol, {
      assetClass: trade.assetClass, // B-4.7: stamped at write
      finalScore: trade.finalScore ?? 0, // #558 A2: coalesce (field now optional/unwritten)
      hybridScore: trade.hybridScore,
      regimeWeight: trade.regimeWeight,
      regimeScore: trade.regimeScore,
      predictiveConfidence: trade.predictiveConfidence,
      pool: trade.pool,
      source: 'simulation',
      pairRegime: trade.regime,
      signalType: trade.signalType,
      strategy: trade.strategy,
      pattern: trade.signalType !== 'QUANT' ? (trade.patternType ?? undefined) : undefined,
      caller: 'vts'
    });
    
    // B65.2 + B70.3 (2026-05-05): hoisted out of the persist-try block so
    // the B70 exit-decision hook below can reference finalTradeMode without
    // a scope error. The trailing snapshot read is cheap (in-memory map).
    const { getTrailingState } = await import('./trailing-exit-controller.js');
    // B80 (2026-05-13): per-trade keying — look up engine state by tradeId.
    // B83 (2026-05-14): destructured variable in this for-loop is `id`, not
    // `tradeId`. Pre-B83 bug threw `ReferenceError: tradeId is not defined`
    // every cycle where ≥1 trade should have closed → entire function aborted
    // mid-way → no trades closed → silent pipeline stall since BATCH_80
    // deploy 2026-05-13.
    const trailingSnapshot = getTrailingState(id);
    const finalTradeMode: 'TARGET' | 'TRAILING_TAKE' = trailingSnapshot?.tradeMode ?? 'TARGET';

    // Directive 11.6C: Persist to legacy VTS storage and ML pipeline
    try {
      const result = await vtsService.persistRealPriceTrade({
        // B67.0 follow-up: thread the trade's own id into its trade file. It is the
        // same id the ablation record stores as `vts_trade_id`; since B-VTS-REPLAY-GAPS
        // the nightly replay (services/factor-replay-core.ts) matches each record to
        // its trade by that id and reads the trade's result from this file.
        originalSignalId: trade.id,
        symbol: trade.symbol,
        entryTime: trade.openedAt,
        exitTime: now,
        entryPrice: trade.entryPrice,
        exitPrice: exitPrice,
        stopLoss: trade.stopLoss,
        takeProfit: trade.takeProfit,
        positionSize: trade.positionSize,
        regime: trade.regime,
        strategy: trade.strategy,
        signalType: trade.signalType,
        patternType: trade.patternType,
        pnl: netPnl,
        grossPnl: grossPnl,
        exitReason: exitReason,
        tradeMode: finalTradeMode, // B65.2
        ladderRungsHit: trade.ladderRungsHit ?? 0, // B65.4
        // B65.4.2: ladder mechanics observability — read from in-memory trade
        // state (kept in sync with engine via the writeback above).
        originalStopPrice: trade.originalStopPrice,
        latchTriggerPrice: trade.latchTriggerPrice,
        rungTargetHistory: trade.rungTargetHistory,
        finalScore: trade.finalScore ?? 0, // #558 A2: coalesce (field now optional/unwritten)
        hybridScore: trade.hybridScore,
        predictiveConfidence: trade.predictiveConfidence,
        regimeWeight: trade.regimeWeight,
        decayPenalty: trade.decayPenalty,
        frictionCost: _closeFr.friction, // `8a-P4c` 3a-ii: the RECOMPOSED figure
        frictionBasis: _closeFr.basis, entryPriceBasis: _closeFr.entryPriceBasis ?? undefined, exitBookingArm: exitArm, exitWalk,
        // F-G-2 OBJ-5b (P12): fractions onto the persist payload as well (see the closed record).
        costFeeFraction: trade.costFeeFraction,
        costSlippageFraction: trade.costSlippageFraction,
        costSpreadFraction: trade.costSpreadFraction,
        costEntryFeeFraction: trade.costEntryFeeFraction,
        costExitFeeFraction: trade.costExitFeeFraction,
        pool: trade.pool,
        sourcePool: trade.sourcePool, // Batch 45: Propagate family-qualified sourcePool to closed trade
        expectedEdge: trade.expectedEdge, // Batch 45: Propagate actual computed expectedEdge
        // HF9 Item A: Persist context dimensions from trade OPEN snapshot
        globalRegime: trade.globalRegime,
        pairFriction: trade.pairFriction,
        globalFriction: trade.globalFriction,
        pairDirectionalBias: trade.pairDirectionalBias,
        globalDirectionalBias: trade.globalDirectionalBias,
        // B61 (2026-04-15): propagate numeric DBS scores
        pairDirectionalBiasScore: trade.pairDirectionalBiasScore,
        globalDirectionalBiasScore: trade.globalDirectionalBiasScore,
        filterTier: trade.filterTier,
        // B67.3 (2026-04-29): per-underlying-cap A/B cohort hash — DATA ONLY since 2026-09-30 (B-SIZING-DEC-RESTORE 2e retired the split; nothing branches on it)
        pairIdHash: trade.pairIdHash,
        // B67.2.1 (2026-04-29): regime confidence + phase
        regimeConfidenceRaw: trade.regimeConfidenceRaw,
        phase: trade.phase,
        phaseAgeSeconds: trade.phaseAgeSeconds,
        strategyPhaseWeight: trade.strategyPhaseWeight,
        regimeConfidenceModulated: trade.regimeConfidenceModulated,
        // B73.1 (2026-04-30): real ATR for exit-strategy ablation replay.
        atrAtOpen: trade.atrAtOpen,
        // B79.0m.b2 (2026-05-11): thread assetClass so B73 replay can branch
        // OHLC source (xstock_spot → xstock_spot_ohlc_1m vs crypto_spot →
        // Kraken REST via ohlcCache). Missing field silently degrades xstock
        // replay to empty bars per Langston rev1 #5.
        assetClass: trade.assetClass,
        // B.2.UI (2026-06-02): propagate entry-liquidity snapshot to the closed-trade record.
        entryLiquidityValue: trade.entryLiquidityValue,
        entryLiquidityKind: trade.entryLiquidityKind,
        // B-5 AMR: propagate the at-open weather stamp to the closed record.
        amrClassification: trade.amrClassification,
        amrMode: trade.amrMode,
        // P19-B7.2b (OBJ-B): propagate the maker/taker entry fee-mode to the closed
        // VTS JSON record → the Closed Simulated Trades UI fee-mode column. Entry-leg only.
        chosenEntryMode: trade.chosenEntryMode,
        entryFillPolicy: trade.entryFillPolicy,
        entryFeeRate: trade.entryFeeRate,
      });
      if (result.persisted) persisted++;
      if (result.mlTriggered) mlQueued++;
    } catch (error) {
      console.error(`[11.6C][Error] Failed to persist ${trade.symbol}:`, error);
    }
    
    await archiveVtsExit(trade, {
      exitReason, exitArm, exitWalk, exitPrice, pnlPercent, grossPnl, netPnl, finalTradeMode, now,
    });

    await finishVtsClose(id, trade);

    // Directive 11.6 Task 6: Verification logging
    const pnlSign = netPnl >= 0 ? '+' : '';
    console.log(`[11.6][Exit] ${trade.symbol} closed via ${exitReason} @ ${exitPrice.toFixed(6)} after ${holdDurationStr} | PnL=${pnlSign}${pnlPercent}%`);

    resolved++;
    if (exitReason === 'stop_hit') stopHits++;
    if (exitReason === 'target_hit') targetHits++;
    if (exitReason === 'timeout') timeouts++;
    // B65.2: count trailing-stop and moonbag-timeout closes separately so
    // the cycle summary reflects trailing engagement. HF3: break_even_stop
    // counts as neither hit — it's protection-at-breakeven, call it a stopHit
    // for cycle accounting since the stop fired, but semantically it's
    // distinct and the DB row carries the real reason.
    if (exitReason === 'trailing_stop_hit') { targetHits++; /* counts as winner */ }
    if (exitReason === 'moonbag_timeout') { targetHits++; }
    if (exitReason === 'break_even_stop') { stopHits++; /* for cycle stats only */ }
  }
  
  // [B83-CYCLE] (2026-05-14) Per-cycle summary ALWAYS fires so silent zero-close
  // cycles are observable. Removes the `if (resolved > 0)` gate that hid the
  // pipeline-stall from PM2 logs. REMOVE the unconditional log after observability
  // dashboard ships; the resolved>0 block below stays as the success-path detail.
  console.log(`[B83-CYCLE] ${openVirtualTrades.size} evaluated, ${resolved} closed (stops=${stopHits}, targets=${targetHits}, timeouts=${timeouts}), unpriced=${unpriced}, pending=${tradesToClose.length}`);
  if (resolved > 0) {
    console.log(`[11.6][Resolution] Cycle complete: ${resolved} trades closed (stops=${stopHits}, targets=${targetHits}, timeouts=${timeouts}), ${openVirtualTrades.size} still open`);
    // Directive 11.6D: Sanity check - all trades resolved via real-price
    console.log(`[11.6D][SanityCheck] All trades resolved via real-price. No legacy random trades found.`);
    console.log(`[11.6D][Summary] Trades Closed: ${resolved} | Persisted: ${persisted} | ML Queued: ${mlQueued}`);
  }
  
  return { resolved, stopHits, targetHits, timeouts };
}

/**
 * reorg-B4 — the shadow close ALLOWLIST routine. Writes ONLY the segregated
 * `rtb_shadow_pairings` sink + the shadow's own `vts_open_trades` backing row +
 * its TEC engine state. It NEVER calls a learning store:
 *   ✗ outcomeFeedbackStore.updateEma   ✗ telemetry.recordPairTelemetry
 *   ✗ vtsService.persistRealPriceTrade ✗ archiveExitDecision
 *   ✗ updateRollingAverages           ✗ closed_trades
 * That allowlist (not denylist) is the by-construction closed-side segregation
 * Langston required at Step-2. The PnL/R-multiple math is identical to the real
 * close cascade (vts-runner ~:2610/:2790) — a counterfactual priced the same way.
 */
/**
 * reorg-B4 — the shadow outcome math, extracted PURE + exported so it can be
 * unit-tested AND so the test can pin that it is identical to the real close
 * cascade's formula (vts-runner ~:2610 grossPnl/netPnl + ~:2790 rMultiple). A
 * counterfactual priced exactly like the real trade.
 */
export function computeShadowOutcomeMath(input: {
  entryPrice: number;
  /** `3n.q3` P3: `null` ⇔ an unpriced close — every outcome is `null` (never NaN, never the −1 a null exit would give). */
  exitPrice: number | null;
  stopLoss: number;
  frictionCost?: number;
  openedAt: number;
  now: number;
}): { grossPnl: number | null; netPnl: number | null; rMultiple: number | null; holdingMs: number } {
  const { entryPrice, exitPrice, stopLoss, frictionCost = 0, openedAt, now } = input;
  if (exitPrice === null || !Number.isFinite(exitPrice)) {
    return { grossPnl: null, netPnl: null, rMultiple: null, holdingMs: now - openedAt };
  }
  const grossPnl = (exitPrice - entryPrice) / entryPrice;
  const netPnl = grossPnl - frictionCost;
  const holdingMs = now - openedAt;
  const rMultiple =
    entryPrice && stopLoss && entryPrice !== stopLoss
      ? (exitPrice - entryPrice) / Math.abs(entryPrice - stopLoss)
      : null;
  return { grossPnl, netPnl, rMultiple, holdingMs };
}

async function shadowClose(
  id: string,
  trade: OpenVirtualTrade,
  exitPrice: number | null,
  exitReason: string,
  now: number,
  exitArm: VtsBookingArm,
): Promise<void> {
  // `8a-P4c` 3a-ii (P14): the shadow lane's friction is recomposed at close by the same rule as the real lane.
  // `3n.q3` P3: an unpriced close has no exit, so it carries NO friction and is not noted in the friction ledger.
  const _sFr = exitPrice === null ? null : recomposeVtsCloseFriction(trade, exitArm);
  if (_sFr !== null) noteVtsCloseFriction('shadow', trade, _sFr);
  const { grossPnl, netPnl, rMultiple, holdingMs } = computeShadowOutcomeMath({
    entryPrice: trade.entryPrice,
    exitPrice,
    stopLoss: trade.stopLoss,
    frictionCost: _sFr?.friction,
    openedAt: trade.openedAt,
    now,
  });

  // 1) The ONLY outcome write: the segregated selection-quality sink.
  try {
    const { updateShadowPairingOutcome } = await import('./rtb-shadow-store.js');
    await updateShadowPairingOutcome(id, {
      grossPnl,
      netPnl,
      rMultiple,
      closeReason: exitReason,
      exitPrice,
      holdingMs: Math.round(holdingMs),
      exitBookingArm: exitArm, // `3n.q3` P5 / OBJ-2: the arm, in its own column (C7: NULL only on rows written before it)
    });
  } catch (err) {
    console.error(`[reorg-B4][SHADOW_OUTCOME_FAIL] shadow=${id} symbol=${trade.symbol}:`, err instanceof Error ? err.message : err);
  }

  // 2) Map delete FIRST (the correctness gate against re-running this close), then
  //    soft-close the shadow's own backing row (idempotent via WHERE closed=false).
  openShadowTrades.delete(id);
  // SAME key derivation as open/rehydration so the entry actually clears (incl. on a
  // TTL/shadow_max_hold expiry close — those route through here too, so an expired
  // signal's dedupe entry is released and it can re-open later).
  const dedupeKey = shadowDedupeKey((trade as any).mode, (trade as any).signalId, trade.symbol, trade.strategy);
  if (shadowOpenBySignal.get(dedupeKey) === id) shadowOpenBySignal.delete(dedupeKey);
  try {
    const { markOpenTradeClosed } = await import('./vts-trade-persistence.js');
    await markOpenTradeClosed(id);
  } catch (err) {
    console.error(`[reorg-B4][SHADOW_MARK_CLOSED_FAIL] shadow=${id}:`, err instanceof Error ? err.message : err);
  }

  // 3) Clear the shadow's TEC engine state (it's exit-MECHANICS, not a learning
  //    sink; shadows populate it so we must clear it — bounded by cap + TTL).
  try {
    const { clearTrailingState } = await import('./trailing-exit-controller.js');
    clearTrailingState(id);
  } catch (err) {
    console.error(`[reorg-B4][SHADOW_TEC_CLEAR_FAIL] shadow=${id}:`, err instanceof Error ? err.message : err);
  }
}

/**
 * reorg-B4 — the SHADOW resolver pass. A sibling to resolveOpenVirtualTrades that
 * drains `openShadowTrades` ONLY. Kept fully separate (own price fetch, own loop)
 * so the live resolver above is byte-identical (OBJ-3b) and shadow logic touches
 * nothing on the learning path BY CONSTRUCTION. Reuses the SAME exit-math service
 * `evaluateTECExit` the real resolver uses (vts-runner:2458) — ZERO drift: a change
 * to the exit math is auto-applied to shadows. The ONLY shadow-specific differences
 * are PARAMETERS/ACTIONS, not forked math: `maxHoldMs = SHADOW_MAX_HOLD_MS` (48h vs
 * 7d), and the close ACTION is `shadowClose` (isolated sink) vs the real cascade.
 *
 * No-op while `openShadowTrades` is empty. (A "dormant at rtb_total=0" note stood here; paper active trading has been ON
 * since Phase 19 and the shadow pool is populated — corrected `8a-P4c` 3b, P11.)
 */
async function resolveOpenShadowTrades(): Promise<{ shadowResolved: number }> {
  const now = Date.now();
  let shadowResolved = 0;
  if (openShadowTrades.size === 0) {
    return { shadowResolved };
  }

  // Price fetch — mirrors resolveOpenVirtualTrades' asset-class dispatch. Kept
  // duplicated (not extracted) ON PURPOSE: isolation over DRY for a telemetry-only
  // layer means the live resolver is never touched.
  const cryptoSymbols = new Set<string>();
  const xstockSymbols = new Set<string>();
  for (const t of openShadowTrades.values()) {
    if (t.assetClass === 'xstock_spot') xstockSymbols.add(t.symbol);
    else cryptoSymbols.add(t.symbol);
  }
  const bucketType: CacheBucketType = 'vtsSimulation';
  const cryptoSymbolList = Array.from(cryptoSymbols);
  for (const symbol of cryptoSymbolList) priceCache.subscribe(symbol, bucketType);
  if (cryptoSymbolList.length > 0) await new Promise(resolve => setTimeout(resolve, 100));
  const cryptoPriceMap = cryptoSymbolList.length > 0
    // I2 P2b: the list is crypto-only (split by the trade's persisted class above). B-SYMBOL-CLASS-IDENTITY P6b: so every
    // item is read under `crypto_spot`, which is also what makes it REST-eligible; the result is keyed by (class, symbol).
    ? await priceCache.getBatch(bucketType, cryptoSymbolList.map((symbol) => ({ symbol, assetClass: 'crypto_spot' as const })))
    : new Map<string, CachedPrice>();

  const xstockPriceMap = new Map<string, { price: number; rawQuote: XsQuoteRow }>();
  if (xstockSymbols.size > 0) {
    try {
      const xstockSymbolListSql = Array.from(xstockSymbols).map((s) => `'${s.replace(/'/g, "''")}'`).join(',');
      const result: any = await db.execute(sql.raw(`
        SELECT DISTINCT ON (symbol) symbol::text AS symbol, last::text AS price,
          bid::text AS bid, ask::text AS ask, (EXTRACT(EPOCH FROM captured_at) * 1000)::text AS at_ms
        FROM xstock_spot_ticker_snap
        WHERE captured_at > NOW() - INTERVAL '5 minutes' AND symbol IN (${xstockSymbolListSql})
        ORDER BY symbol, captured_at DESC
      `));
      const rows = (result as any).rows ?? result;
      if (Array.isArray(rows)) {
        // The sides and capture time feed the instrument AND the shadow lane's exit TRIGGER (`selectVtsXstockExitBid` →
        // `_sExitBid`, since `8a-P4c` increment 3 — the old note here, "every shadow decision still reads `last`", was false).
        // ⛔ Row 2 increment B (r2 condition 1): the shadow lane is EXCLUDED from the size test — no notional is in scope here
        //   (no `quantity`, no `dollarValue`) — so its quantities are NOT selected; `null` is stated, never a column with no reader.
        for (const r of rows as Array<{ symbol: string; price: string; bid: string; ask: string; at_ms: string }>) {
          const price = parseFloat(r.price);
          if (Number.isFinite(price) && price > 0) {
            xstockPriceMap.set(r.symbol, {
              price,
              rawQuote: { last: price, bid: parseQuoteNumber(r.bid), ask: parseQuoteNumber(r.ask), atMs: parseQuoteNumber(r.at_ms),
                bidQty: null, askQty: null },
            });
          }
        }
      }
    } catch (err) {
      console.error(`[reorg-B4][SHADOW_XSTOCK_PRICE_FETCH] failed:`, err instanceof Error ? err.message : err);
    }
  }
  const getShadowPrice = (symbol: string, assetClass?: string): number | null => {
    if (assetClass === 'xstock_spot') return xstockPriceMap.get(symbol)?.price ?? null;
    const p = cryptoPriceMap.get(assetSymbolKey('crypto_spot', symbol));
    return p && p.price > 0 ? p.price : null;
  };

  const { getTrailingState } = await import('./trailing-exit-controller.js');
  const toClose: Array<{ id: string; trade: OpenVirtualTrade; exitPrice: number | null; exitReason: string; exitArm: VtsBookingArm }> = [];
  _xsShadowInstrument.beginPass(Date.now()); // `8a-P4c` P4b — the shadow lane is measured and read on its own
  kickVtsXstockSigma('shadow', xstockSymbols); // `8a-P4c` increment 3 — the shared σ cache for the shadow lane's open xStock symbols
  for (const [tradeId, trade] of openShadowTrades) {
    if (!trade.assetClass) { openShadowTrades.delete(tradeId); continue; }
    // ⛔⛔ `3n.q3` P6 / OBJ-6 (Langston ruled the SKIP) — while the xStock weekend window is shut, xStock shadow trades are
    // NOT evaluated, exactly as the real lane's suspended trades are not. Without this, a shadow opened late in the week
    // reached its 48 h cap inside the closure and closed at its ENTRY price (216 of 217 xStock no-mark closes since
    // 2026-09-15 fell on a Saturday or Sunday), or on a stale weekend snapshot quote that read as a real outcome.
    // Keyed on the WINDOW, never on `trade.state`: a shadow rehydrated inside the closure keeps `weekend_suspended` in
    // memory (the Sunday restore mirrors only the real map). Placed BEFORE the instrument's `recordLook`, so weekend looks
    // are not recorded. The 48 h clock keeps running, as the real lane's 7-day clock does — so a trade whose cap fell
    // inside the closure closes in the first passes after the reopen, mostly with no price (pre-registered, Step 7 (f));
    // whether the clock should pause instead is `#1144` (row 4c).
    if (trade.assetClass === 'xstock_spot' && isInXstockWeekendClose(new Date(now))) continue;
    // row 2 increment C: the venue-transition pause, keyed on the WINDOW like the weekend skip above.
    if (trade.assetClass === 'xstock_spot' && _vtsVenuePauseNow(now) !== null) { _vtsVenuePauseCount('shadowSkips'); continue; }
    const holdDurationMs = now - trade.openedAt;
    const currentPrice = getShadowPrice(trade.symbol, trade.assetClass);
    // `8a-P3`: the shadow lane reads the same touch as the real lane — without counters or funnel records, so the
    // shadow never pools into the real lane's cells.
    let _sExitBid: number | null = null;
    // Row 2 increment (4b) P2: the shadow lane's own refusal — it carried none before; now it reaches the unpriced-close
    // record's `lastRefusal` the way the real lane's reaches its streak (log only).
    let _sExitRefusal: ExitTriggerRefusal | null = null;
    if (trade.assetClass === 'crypto_spot') {
      const _sSel = selectCryptoTouch(trade.symbol, VTS_CRYPTO_TOUCH_READERS, Date.now(), {
        maxAgeMs: VTS_EXIT_TOUCH_MAX_AGE_MS, maxSpreadFraction: VTS_EXIT_TOUCH_MAX_SPREAD_FRACTION,
      }).selection;
      _sExitBid = transactableSide(_sSel, 'sell');
      _sExitRefusal = _sSel.ok ? (_sExitBid === null ? 'no_bid_side' : null) : _sSel.tickerRefusal;
      _vtsShadowByClass.crypto_spot.exitLooks++;
    } else if (trade.assetClass === 'xstock_spot') {
      // `8a-P4c` increment 3 (P8a): the shadow lane judges xStock with the SAME guard as the real lane.
      const _sxRow = xstockPriceMap.get(trade.symbol)?.rawQuote ?? null;
      const _sx = selectVtsXstockExitBid(trade.symbol, _sxRow, trade.stopLoss ?? null, Date.now());
      _xsShadowInstrument.recordLook(trade.symbol, _sxRow, Date.now(), trade.stopLoss ?? null, trade.takeProfit ?? null, _sx);
      _sExitBid = _sx.bid;
      _sExitRefusal = _sx.bid === null ? _sx.reason : null;
      _vtsShadowByClass.xstock_spot.exitLooks++;
    }
    // ⭐⭐ Row 2 increment (4b) — THE ONE EXIT-TRIGGER RULE, with the VTS other-class policy NONE (`3n.q3` condition 2).
    const _sTrigCls = exitTriggerClass(trade.assetClass);
    const _sTrigger = selectExitTrigger(
      _sTrigCls === 'crypto_spot'
        ? { cls: 'crypto_spot', bid: _sExitBid, bidRefusal: _sExitRefusal }
        : _sTrigCls === 'xstock_spot'
          ? { cls: 'xstock_spot', arm: { armed: true }, bid: _sExitBid, bidRefusal: _sExitRefusal, mark: currentPrice }
          : { cls: 'other', otherClass: 'none', mark: currentPrice },
    );
    const existingTecState = getTrailingState(tradeId);
    const tecSeed = existingTecState ? undefined : {
      tradeMode: 'TARGET' as const,
      ladderRung: trade.ladderRungsHit ?? 0,
      originalStopPrice: trade.originalStopPrice ?? trade.stopLoss,
    };
    let decision: Awaited<ReturnType<typeof evaluateTECExit>>;
    try {
      decision = await evaluateTECExit({
        tradeId,
        sentinelLane: 'vts_shadow', // `8a-P4b` J5: the shadow lane's own machine — it no longer shares the real lane's
        symbol: trade.symbol,
        entryPrice: trade.entryPrice,
        stopPrice: trade.stopLoss,
        targetPrice: trade.takeProfit,
        currentPrice,
        // `8a-P3` + `8a-P4c` increment 3: the shadow lane decides on the same side as the real lane — the bid, both classes,
        // now stated by the one rule (row 2 (4b)).
        triggerPrice: _sTrigger.price,
        atr: trade.atrAtOpen ?? 0,
        holdDurationMs,
        maxHoldMs: isVtsMaxHoldEnabled() ? SHADOW_MAX_HOLD_MS : Infinity, // P19-B8.5j: OFF → Infinity (still the only exit-math param differing from the real pass)
        context: {
          exchange: 'kraken',
          assetClass: trade.assetClass,
          strategy: trade.strategy,
          regime: trade.regime,
        },
        useTrailing: true,
        DI: trade.diAtOpen ?? 50,
        volNoise: trade.volNoiseAtOpen ?? 0.3,
        callerMode: 'vts',
        sourcePool: trade.sourcePool ?? null,
        currentSlotTotal: Number.POSITIVE_INFINITY,
        seed: tecSeed,
      });
    } catch (tecErr) {
      console.error(`[reorg-B4][SHADOW_EXIT_EVAL_ISOLATED] shadow=${tradeId} symbol=${trade.symbol} — skipping this cycle:`, tecErr instanceof Error ? tecErr.message : tecErr);
      continue;
    }
    if (decision.newStopPrice !== undefined && decision.newStopPrice > trade.stopLoss) {
      trade.stopLoss = decision.newStopPrice;
    }
    if (decision.noDecisionReason === 'no_transactable_side') {
      const _c = countersFor(_vtsShadowByClass, trade.assetClass);
      if (_c) _c.exitNoTransactableSide++;
    }
    if (decision.noDecisionReason !== undefined) {
      _vtsShadowLastRefusal.set(tradeId, decision.noDecisionReason === 'no_transactable_side' && _sTrigger.price === null
        ? `no_transactable_side (${_sTrigger.reason})` : decision.noDecisionReason);
    }
    if (!decision.shouldExit) continue;
    // F-G-2 OBJ-5a: same resolver as the real lane — the shadow lane books the same way.
    // ⛔ `3n.q3` P1/P3: a clamp arm books NO price ⇒ `timeout_unpriced`. That includes every `stale_timeout` (no mark), so
    // the old `stale_timeout → shadow_max_hold` relabel is unreachable and is removed (rule 18); rows written before this
    // keep `shadow_max_hold`, which means a no-mark close booked at its ENTRY price.
    // KD-19 P5 (L1): the shadow lane books through the same function; its quantity is 0 by construction (unit sizing,
    // `:1125-1127`), so it takes the sizeless route — the top bid, exactly as before — and walks nothing.
    const _sBooked = bookVtsExit({ observedBid: _sExitBid, observedMark: currentPrice, quantity: trade.quantity, depth: null, penaltyBps: null });
    if (_sBooked.price === null) countUnpricedArm(countersFor(_vtsShadowByClass, trade.assetClass), _sBooked.arm);
    const reason = _sBooked.price === null ? 'timeout_unpriced' : (decision.exitReason ?? 'timeout');
    toClose.push({ id: tradeId, trade, exitPrice: _sBooked.price, exitReason: reason, exitArm: _sBooked.arm });
  }

  // `3n.q3` P7: per asset class (it counted crypto only). The reset runs before the close loop below, so a pass's
  // `closedUnpriced` lands on the NEXT pass's line.
  if (anyVtsExitCount(_vtsShadowByClass)) {
    console.log(`[8a-P3][VTS_SHADOW_TOUCH] ${formatVtsExitCounters(_vtsShadowByClass)}`);
  }
  resetVtsExitCounters(_vtsShadowByClass);
  _xsShadowInstrument.endPass();

  for (const { id, trade, exitPrice, exitReason, exitArm } of toClose) {
    await shadowClose(id, trade, exitPrice, exitReason, now, exitArm);
    shadowResolved++;
    if (exitPrice === null) {
      const _c = countersFor(_vtsShadowByClass, trade.assetClass);
      if (_c) _c.closedUnpriced++;
      // Row 2 increment (4a) P4: the shadow lane is recorded on a per-class count row, never paged (~6 a day).
      const _sLastRefusal = _vtsShadowLastRefusal.get(id) ?? null;
      const _sHold = formatHoldDuration(now - trade.openedAt);
      void vtsRailDeps().then((d) => d && onShadowUnpriced({ tradeId: id, symbol: trade.symbol, assetClass: trade.assetClass, hold: _sHold, lastRefusal: _sLastRefusal }, now, d))
        .catch((err) => console.error(`[VTS_RAIL][SHADOW_UNPRICED_FAILED] trade=${id}:`, err instanceof Error ? err.message : err));
    }
  }
  for (const { id } of toClose) _vtsShadowLastRefusal.delete(id);
  for (const id of Array.from(_vtsShadowLastRefusal.keys())) if (!openShadowTrades.has(id)) _vtsShadowLastRefusal.delete(id);
  if (shadowResolved > 0) {
    console.log(`[reorg-B4][SHADOW_RESOLVE] closed ${shadowResolved} shadow trades, ${openShadowTrades.size} still open (dropCount=${shadowDropCount})`);
  }
  return { shadowResolved };
}

/**
 * Helper function to format hold duration in human-readable format
 */
function formatHoldDuration(ms: number): string {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  // Batch 53 Fix 2: Show seconds for sub-minute durations instead of misleading "0m"
  if (minutes === 0) {
    return `${seconds}s`;
  }
  return `${minutes}m`;
}

/**
 * Get current open virtual trades count and status
 */
export function getOpenVirtualTradesStatus(): {
  count: number;
  oldestOpenedAt: string | null;
  newestOpenedAt: string | null;
  trades: Array<{
    symbol: string;
    entryPrice: number;
    stopLoss: number;
    takeProfit: number;
    holdDurationMs: number;
    openedAt: string;
    strategy: string;
    regime: string;
    signalType: string;         // Batch 19F Phase 2: Expose signal type for ML page
    sourcePool: string;         // Batch 19F Phase 2: Expose source pool for ML page
    patternType: string | null; // Batch 19F Phase 2: Expose pattern type for ML page
    pool: string;               // Batch 19F Phase 2: Expose pool tier for ML page
    finalScore: number;         // Batch 19F Phase 2: Expose finalScore for ML page
    hybridScore: number;        // Batch 19F Phase 2: Expose hybridScore for ML page
  }>;
} {
  const now = Date.now();
  const trades = Array.from(openVirtualTrades.values()).map(t => ({
    symbol: t.symbol,
    entryPrice: t.entryPrice,
    stopLoss: t.stopLoss,
    takeProfit: t.takeProfit,
    holdDurationMs: now - t.openedAt,
    openedAt: new Date(t.openedAt).toISOString(),
    strategy: t.strategy,
    regime: t.regime,
    signalType: t.signalType ?? 'QUANT',
    sourcePool: t.sourcePool ?? 'quant',
    patternType: t.patternType ?? null,
    pool: t.pool ?? 'rotational',
    finalScore: t.finalScore ?? 0,
    hybridScore: t.hybridScore ?? 0,
  }));
  
  const sortedByTime = trades.slice().sort((a, b) => new Date(a.openedAt).getTime() - new Date(b.openedAt).getTime());
  
  return { 
    count: openVirtualTrades.size,
    oldestOpenedAt: sortedByTime.length > 0 ? sortedByTime[0].openedAt : null,
    newestOpenedAt: sortedByTime.length > 0 ? sortedByTime[sortedByTime.length - 1].openedAt : null,
    trades
  };
}

// ════════════════════════════════════════════════════════════════════════════
// B79.0m.b2 — pre-trade-open gate check for non-crypto eval cycles
// ════════════════════════════════════════════════════════════════════════════
// Mirrors the gates in generatePhase10Signal (re-entry cooldown, duplicate
// position guard, max open trades cap) so xstock_spot eval-cycle gets the
// same pre-open safety checks as crypto. Returns null if all gates pass, or
// the rejection reason if any fails.
//
// Setup-hash dedupe + per-underlying-cap (B67.3) are kept inline in the
// asset-class eval-cycle (setup-hash) or omitted at Layer-1 (per-underlying
// is a crypto cohort observation).
// ════════════════════════════════════════════════════════════════════════════
export function checkPreOpenGates(
  assetClass: AssetClass,
  symbol: string,
  strategy: string,
  currentPrice: number,
  stopLoss: number,
  takeProfit: number,
  frictionCost: number,
): { allowed: true } | { allowed: false; reason: string } {
  // Re-entry cooldown (recentCloses) — assetClass-keyed namespace so xstock
  // closes don't block crypto re-entries or vice versa.
  const cooldownKey = `${assetClass}:${symbol}:${strategy}`;
  const lastClose = recentCloses.get(cooldownKey);
  if (lastClose && Date.now() - lastClose < getReentryCooldownMs()) {
    return { allowed: false, reason: 'reentry_cooldown' };
  }
  // Duplicate position guard — max concurrent per (symbol, strategy) combo.
  const existingTradeCount = Array.from(openVirtualTrades.values()).filter((t) =>
    t.symbol === symbol && t.strategy === strategy && t.assetClass === assetClass
  ).length;
  if (existingTradeCount >= getVtsMaxConcurrentPerCombo()) {
    return { allowed: false, reason: 'duplicate_position' };
  }
  // Entry-price-past-stop / target validation (B53).
  const minViableDistance = frictionCost * currentPrice * 2;
  if (currentPrice <= stopLoss) {
    return { allowed: false, reason: 'price_past_stop' };
  }
  if (currentPrice >= takeProfit - minViableDistance) {
    return { allowed: false, reason: 'price_past_target' };
  }
  // Max open trades cap.
  if (openVirtualTrades.size >= getMaxOpenTrades()) {
    return { allowed: false, reason: 'max_open_trades' };
  }
  return { allowed: true };
}

// B79.0m.b — registerOpenVtsTrade
// ════════════════════════════════════════════════════════════════════════════
// Shared trade-registration helper used by the xstock_spot eval-cycle (and
// future non-crypto eval cycles). Encapsulates the INSERT-before-Map.set
// invariant (Langston B79.0g Step 4 F1), the assetClass-keyed setup-hash
// (Langston B79.0m.b rev2 R6), and the openVirtualTrades Map insertion so
// callers don't reach into module-private state.
//
// Crypto's existing trade-open path inside `generatePhase10Signal` does NOT
// route through this helper today — Langston-locked architecture for B79.0m.b
// is "build new xstock pipeline + call existing shared post-filter functions;
// vts-runner.ts UNTOUCHED on crypto's hot path." Retrofitting crypto's
// trade-open to use this helper is a future cleanup (B79.0n+).
//
// Setup-hash key:  ${assetClass}:${symbol}:${strategy}
//   The assetClass prefix isolates xstock vs crypto re-entry namespaces.
//   Crypto's pre-existing entries use ${symbol}:${strategy} (no assetClass
//   prefix) — those decay out via time-expiry pruning.
// ════════════════════════════════════════════════════════════════════════════
export interface RegisterOpenVtsTradeInput {
  id?: string;
  symbol: string;
  assetClass: AssetClass;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  positionSize: number;
  dollarValue: number;
  quantity: number;
  frictionCost: number;
  // P19-B8.7 Step-9: optional friction components behind frictionCost (per-leg
  // fractions). Callers with cost metrics in hand pass them so the UI cost 5-col
  // split renders; absent → em-dash (never back-derived from the blend).
  costFeeFraction?: number;
  costSlippageFraction?: number;
  costSpreadFraction?: number;
  /** F-G-2 OBJ-5b: the per-leg fees behind costFeeFraction (entry = effective mode, exit = taker). */
  costEntryFeeFraction?: number;
  costExitFeeFraction?: number;
  /** `8a-P4c` increment 3a-ii (P14, BLOCKER-3): how the ENTRY was priced — stamped by every open writer; absent only
   *  on a legacy row. Drives the per-leg spread charge (a leg on its side or at a maker limit carries none). */
  entryPriceBasis?: EntryPriceBasis;
  /** #1250 P5: the xStock taker's plan beside its carried levels (`level-rebase.ts`) — persisted in `context`. */
  levelRebase?: Record<string, unknown>;
  regime: MarketRegimeType;
  regimeScore: number;
  signalType: CanonicalSignalType;
  strategy: string;
  patternType?: PatternType | null;
  finalScore?: number; // #558 A2: optional — VTS-persisted score no longer written (stop-persist); readers coalesce ?? 0; field removed in A3
  hybridScore: number;
  predictiveConfidence: number;
  regimeWeight: number;
  decayPenalty: number;
  pool: 'ideal' | 'rotational';
  sourcePool?: string;
  // Optional context fields — caller may pass MCE-derived snapshots.
  // B-NEW-22 (2026-05-13): if caller omits any of globalRegime / pairFriction /
  // globalFriction / pairDirectionalBias / globalDirectionalBias / pair-
  // DirectionalBiasScore / globalDirectionalBiasScore, registerOpenVtsTrade
  // default-resolves them via the canonical helpers (matches the inline crypto
  // open path in this file at lines ~1414-1426). Prevents xstock-style empty
  // columns in the open-trades CSV/UI when callers don't know to pass them.
  atrAtOpen?: number;
  globalRegime?: MarketRegimeType;
  pairFriction?: number;
  globalFriction?: number;
  pairDirectionalBias?: string;
  pairDirectionalBiasScore?: number | null;
  globalDirectionalBias?: string;
  globalDirectionalBiasScore?: number | null;
  regimeConfidenceRaw?: number;
  regimeConfidenceModulated?: number | null;
  phase?: 'EARLY' | 'PRIME' | 'LATE';
  phaseAgeSeconds?: number;
  strategyPhaseWeight?: number;
  // B.2.UI (2026-06-02): entry-liquidity snapshot (xStock ask-depth USD / crypto 24h coin-volume).
  entryLiquidityValue?: number;
  entryLiquidityKind?: 'depth_usd' | 'volume_qty';
  // B-5 AMR: at-open weather stamp.
  amrClassification?: string;
  amrMode?: string;
  // reorg-B3.3x: the VTS quality-gate verdict (the shared normalizer's reorg-B3.2 tag-don't-drop output).
  // 'passed' cleared the RR/reachability gate; 'rr_below_min'/'unreachable' = the active path WOULD suppress
  // it but VTS tags + simulates. Lands on the same in-memory OpenVirtualTrade record crypto's inline path uses
  // (vts-runner ~:1649). In-memory-only — there is NO DB column (reorg-B3.2 no-migration; re-derivable from
  // geometry). The xStock eval-cycle now passes it so xStock VTS trades carry the verdict at parity with crypto.
  vtsGateVerdict?: 'passed' | 'rr_below_min' | 'unreachable';
  // P19-B7.2d (#434): the maker/taker decision + pending-lifecycle stamp, passed by the
  // xstock eval-cycle (lane parity with crypto's inline open at ~:1971-1977). Absent →
  // undefined → the pre-B7.2d default (legacy rows stay dashed; dash-by-design).
  chosenEntryMode?: 'taker' | 'maker';
  entryFillPolicy?: FillPolicy;
  entryFeeRate?: number;
  /** 'pending' = a maker-chosen open resting at the limit (B7.2c lifecycle). */
  state?: 'pending';
  makerLimitPrice?: number;
  makerPlacedAt?: number;
  makerDeadline?: number;
  // P19-B8.5a (OBJ-2, FIX-2): honest calibration snapshot — xstock-lane parity with
  // crypto's inline open (see the OpenVirtualTrade interface note). Absent (legacy
  // caller) → undefined; NEVER default-fabricated.
  realDiAtOpen?: number | null;
  kernelDiInputAtOpen?: number;
  netEvAtOpen?: number;
  predictedPwinAtOpen?: number;
}

/**
 * B-TRADE-RECORD-JOINABILITY P4(d) (row 114, Langston (b) `1585528182436659261`): the ONE template for a registrar
 * trade id. The registrar uses it when its caller passes no id, and the xStock eval cycle uses it to mint the id it
 * writes on its `admitted` row before it opens (two copies of an id format drift apart). Crypto does not use it:
 * `generatePhase10Signal` does not route through this registrar and mints its own id (:2407).
 */
export function mintVtsTradeId(assetClass: string): string {
  return `vts_${assetClass}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * INSERT a new open VTS trade into both persistence + in-memory Map +
 * setup-hash dedupe map. Returns the trade id on success, or null on
 * INSERT failure (caller treats as fatal trade-open and aborts).
 */
export async function registerOpenVtsTrade(input: RegisterOpenVtsTradeInput): Promise<string | null> {
  const tradeId = input.id ?? mintVtsTradeId(input.assetClass);
  const openedAt = Date.now();

  // row 2 increment C: no new xStock VTS trade inside a venue-transition pause (its entry would be priced off the transient
  // book). The caller tolerates null (it already handles the duplicate refusal below).
  if (input.assetClass === 'xstock_spot') {
    const _w = _vtsVenuePauseNow(openedAt);
    if (_w !== null) {
      _vtsVenuePauseCount('opensRefused');
      console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][VTS_VENUE_PAUSE] ${input.symbol}: VTS open refused — venue_transition_pause ${_w}`);
      return null;
    }
  }

  // B79.0g pre-flight: refuse duplicate id (Map.set idempotency check).
  if (openVirtualTrades.has(tradeId)) {
    console.warn(`[B79.0m.b][registerOpenVtsTrade] tradeId=${tradeId} already in openVirtualTrades — refusing duplicate insert`);
    return null;
  }

  // B-NEW-22 (2026-05-13): default-resolve the 5 context fields that callers
  // may not pass (xstock eval-cycle was passing only pairDirectionalBias[Score]).
  // Mirrors the inline crypto open-path resolution at this file's lines
  // ~1414-1426. Without these, the open-trades CSV/UI showed empty
  // globalRegime/pairFriction/globalFriction/globalDirectionalBias/
  // globalDirectionalBiasScore columns for every xstock trade.
  // B-4.7 (Langston pre-audit item (b)): globalRegime is an AT-OPEN snapshot —
  // the close-time re-resolution (which also read the deleted mixed-class
  // vote) was removed; null-at-open is PRESERVED as the honest value.
  const resolvedGlobalRegime: MarketRegimeType | undefined = input.globalRegime ?? undefined;
  const resolvedPairFriction = input.pairFriction ?? (() => {
    try {
      // B79.0n.MCE: assetClass REQUIRED. ⛔ `3n.q3` P9 (`#1075`): the CARRIED class — resolving from the ticker priced a
      // collision-ticker xStock (MET, DASH, …) from CRYPTO cost metrics, and the cost cache can write a default into the
      // crypto entry as it does. The ticker resolver is only the fallback for a missing or invalid stamp.
      const cm = getCachedCostMetrics(input.symbol, asValidAssetClass(input.assetClass) ?? vtsResolveClassOrLoggedDefault(input.symbol));
      return Math.min(((cm.fee * 2 + cm.slippage * 2 + cm.spread) * 10000) / 3, 100);
    } catch {
      return undefined;
    }
  })();
  // B-4.7 (Langston pre-audit item (b)): these are AT-OPEN snapshots — the
  // close-time re-resolution fallbacks were removed (re-resolving at close
  // mixes timestamps AND, pre-B-4.7, mixed classes). A null/undefined at-open
  // value is PRESERVED as the honest absence.
  const resolvedGlobalFriction = input.globalFriction ?? undefined;
  const resolvedGlobalDirectionalBias = input.globalDirectionalBias ?? undefined;
  const resolvedGlobalDirectionalBiasScore = input.globalDirectionalBiasScore ?? undefined;
  const _regKernelDi = stampInput(input.kernelDiInputAtOpen, KERNEL_DEFAULT_DI);
  const _regAtr = stampInput(input.atrAtOpen);

  const openTrade: OpenVirtualTrade = {
    id: tradeId,
    symbol: input.symbol,
    assetClass: input.assetClass,
    // P19-B7.2d (#434): maker/taker decision + B7.2c pending-lifecycle passthrough.
    // Same conditional-spread shape as crypto's inline open (~:1971-1977): a pending
    // maker is born state='pending' resting at the limit + deadline; taker/filled
    // opens keep the default 'open'. Absent (pre-B7.2d callers) → fields undefined.
    chosenEntryMode: input.chosenEntryMode,
    entryFillPolicy: input.entryFillPolicy,
    entryFeeRate: input.entryFeeRate,
    // P19-B8.5a (OBJ-2): calibration-snapshot passthrough (xstock-lane parity).
    realDiAtOpen: input.realDiAtOpen,
    // B-OUTCOME-CORPUS-CAPTURE P3: the value the kernel USED (the lane DI, else KERNEL_DEFAULT_DI),
    // never silently absent, with its provenance. The caller's kernel input itself is not touched.
    kernelDiInputAtOpen: _regKernelDi.used as number,
    kernelDiProvenance: _regKernelDi.provenance,
    netEvAtOpen: input.netEvAtOpen,
    predictedPwinAtOpen: input.predictedPwinAtOpen,
    ...(input.state === 'pending' ? {
      state: 'pending' as const,
      makerLimitPrice: input.makerLimitPrice,
      makerPlacedAt: input.makerPlacedAt,
      makerDeadline: input.makerDeadline,
    } : {}),
    entryPrice: input.entryPrice,
    stopLoss: input.stopLoss,
    takeProfit: input.takeProfit,
    positionSize: input.positionSize,
    dollarValue: input.dollarValue,
    quantity: input.quantity,
    frictionCost: input.frictionCost,
    // P19-B8.7 Step-9: friction-component passthrough (cost 5-col split).
    // Absent (caller without cost metrics) → undefined → em-dash.
    costFeeFraction: input.costFeeFraction,
    costSlippageFraction: input.costSlippageFraction,
    costSpreadFraction: input.costSpreadFraction,
    costEntryFeeFraction: input.costEntryFeeFraction,
    costExitFeeFraction: input.costExitFeeFraction,
    entryPriceBasis: input.entryPriceBasis,
    levelRebase: input.levelRebase, // #1250 P5
    regime: input.regime,
    regimeScore: input.regimeScore,
    signalType: input.signalType,
    strategy: input.strategy,
    patternType: input.patternType ?? null,
    // #558 A2: finalScore omitted at the REGISTER (Langston Step-4 catch). registerOpenVtsTrade
    // persists via insertOpenTrade → splitTradeForPersist → context jsonb, and finalScore is NOT in
    // the core allow-list, so a supplied value would land in vts_open_trades.context — the exact
    // split. Inert today (sole caller eval-cycle:1000 omits it → input.finalScore undefined), but
    // enforcing stop-persist HERE (not at the caller) makes the invariant true at the shared entry
    // point, so no future caller can re-create the split. computeFinalScore/expectedEdge = A3.
    hybridScore: input.hybridScore,
    predictiveConfidence: input.predictiveConfidence,
    regimeWeight: input.regimeWeight,
    decayPenalty: input.decayPenalty,
    pool: input.pool,
    openedAt,
    executionContext: 'VTS',
    // B.2.UI: pass-through the caller-captured entry-liquidity snapshot (null-guarded).
    entryLiquidityValue: input.entryLiquidityValue,
    entryLiquidityKind: input.entryLiquidityKind,
    // B-5 Obj-15a Finding-B fix: default-resolve the at-open weather stamp
    // when the caller omits it — same B-NEW-22 pattern as the 5 context
    // fields above. The xstock eval-cycle opens through here WITHOUT passing
    // stamps, so every xstock VTS row persisted amrClassification=null while
    // the inline crypto path (line ~1528) stamped correctly (audit evidence:
    // 19 post-deploy entries, the 1 stamped row crypto, all 18 null xstock).
    amrClassification: input.amrClassification ?? _amrWeatherMod?.getAmrWeatherReport(input.assetClass)?.classification,
    amrMode: input.amrMode ?? _amrWeatherMod?.getAmrWeatherReport(input.assetClass)?.resolvedMode ?? undefined,
    sourcePool: input.sourcePool,
    // reorg-B3.3x: thread the caller's VTS gate verdict onto the shared OpenVirtualTrade record (parity with
    // crypto's inline path). undefined → the OpenVirtualTrade optional field defaults; crypto callers that
    // don't pass it are unaffected.
    vtsGateVerdict: input.vtsGateVerdict,
    atrAtOpen: input.atrAtOpen,
    diAtOpen: 50,
    volNoiseAtOpen: 0.3,
    // B-OUTCOME-CORPUS-CAPTURE P3: bare stand-ins above ⇒ defaulted; ATR carries no stand-in here.
    atrProvenance: _regAtr.provenance,
    diAtOpenProvenance: 'defaulted',
    volNoiseAtOpenMeasured: null,
    volNoiseProvenance: 'defaulted',
    originalStopPrice: input.stopLoss,
    rungTargetHistory: [],
    // B-NEW-22 resolved context fields (default to inline-resolution if caller omitted).
    globalRegime: resolvedGlobalRegime,
    pairFriction: resolvedPairFriction,
    globalFriction: resolvedGlobalFriction,
    pairDirectionalBias: input.pairDirectionalBias,
    pairDirectionalBiasScore: input.pairDirectionalBiasScore ?? null,
    globalDirectionalBias: resolvedGlobalDirectionalBias,
    globalDirectionalBiasScore: resolvedGlobalDirectionalBiasScore,
    regimeConfidenceRaw: input.regimeConfidenceRaw,
    regimeConfidenceModulated: input.regimeConfidenceModulated,
    phase: input.phase,
    phaseAgeSeconds: input.phaseAgeSeconds,
    strategyPhaseWeight: input.strategyPhaseWeight,
  };

  // INSERT before Map.set — Langston B79.0g Step 4 F1.
  try {
    const { insertOpenTrade } = await import('./vts-trade-persistence.js');
    const stamp = await insertOpenTrade(openTrade as any, { resolve: 'vts' }); // B-EPOCH-PARITY-FENCE P6.4
    openTrade.calibrationEpoch = stamp.calibrationEpoch;
    openTrade.calibrationSource = stamp.calibrationSource;
  } catch (persistErr) {
    console.error(
      `[B79.0m.b][registerOpenVtsTrade] PERSIST_FAIL trade=${tradeId} symbol=${input.symbol} ` +
      `asset_class=${input.assetClass} — aborting trade-open:`,
      persistErr instanceof Error ? persistErr.message : persistErr,
    );
    return null;
  }

  openVirtualTrades.set(tradeId, openTrade);

  // Setup-hash dedupe — assetClass-namespaced per Langston R6.
  const setupKey = `${input.assetClass}:${input.symbol}:${input.strategy}`;
  lastSetupHash.set(setupKey, computeSetupHash(input.entryPrice, input.stopLoss, input.takeProfit));

  console.log(
    `[B79.0m.b][Entry] ${input.symbol} (${input.assetClass}) opened @ ${input.entryPrice.toFixed(6)} ` +
    `stop=${input.stopLoss.toFixed(6)} target=${input.takeProfit.toFixed(6)} ` +
    `strategy=${input.strategy} regime=${input.regime}`,
  );
  return tradeId;
}

// ═════════════════════════════════════════════════════════════════════════════
// P19-B7.2d — maybeOpenTwin: the SHARED twin-open seam, called by BOTH VTS lanes
// (crypto's inline open path AND the xstock eval-cycle) so twin parity is by
// construction, not transcription. Extracted from the crypto lane's inline twin
// block (:2099-2136 pre-B7.2d) under Langston's NARROW B79.0m.b lock-lift
// (Step-2, 2026-07-03): the lift covers THIS twin sub-block ONLY — crypto's
// PRIMARY open stays inline; the general retrofit of crypto's trade-open through
// `registerOpenVtsTrade` remains B79.0n+ future work.
//
// The decision half (twin-mode selection + skip reasons) is the PURE `planTwin`
// (core/trading/pending-maker-logic.ts) — regression-tested on BOTH the open and
// skip branches against the inline block's semantics. This shell resolves the
// per-class knobs, applies the overlay to the chosen leg's record, and does the
// I/O (insertOpenTrade + Map.set + logs).
//
// ⚠️ Twins do NOT route through `registerOpenVtsTrade`: the twin id is DERIVED
// (`${tradeId}_twin`) and the record is inserted directly, exactly as the inline
// block did. Routing through the register would trip its duplicate-id guard
// semantics and re-run default-resolution against an already-resolved record.
//
// Twin failure NEVER blocks the real trade (try/catch — the chosen leg is
// already persisted + registered when this runs).
// ═════════════════════════════════════════════════════════════════════════════
export interface MaybeOpenTwinInput {
  /** id of the JUST-REGISTERED chosen leg (already persisted + in openVirtualTrades). */
  chosenTradeId: string;
  /** The DECISION's chosenMode (PRE-marketable-fallback) — drives twin-mode selection. */
  decisionChosenMode: 'taker' | 'maker';
  entryFillPolicy: FillPolicy;
  takerNetEV: number;
  /** The EFFECTIVE mode the chosen leg opened with (post-fallback) — log context only. */
  effectiveMode: 'taker' | 'maker';
  /** Whether the chosen leg opened as a resting pending maker. */
  pendingMaker: boolean;
  /** Per-class DB-governed fee rates (getFrictionForAssetClass at the caller). */
  feeRateMaker: number;
  feeRateTaker: number;
  /** The guarded ASK at placement (crypto touch; xStock the scanner quote, `8a-P4c` 3b P7a). It is the maker twin's
   *  marketability test AND the price a taker twin books (`null` ⇒ a maker twin rests; a taker twin is skipped). */
  placementTransactablePrice: number | null;
  /** `8a-P4c` 3b: the signal's entry LEVEL — a maker twin's limit. Separate from the chosen leg's booked `entryPrice`,
   *  which is the ASK when the chosen leg is a taker. */
  levelPrice: number;
  /** `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130) P3 — the caller's CYCLE-LOCAL outcome record (crypto
   *  `vtsEvalCounters.twinOutcomes`, xStock `cycleCounters.twinOutcomes`). Required-but-nullable so every caller states
   *  it; `undefined` loses the count and NEVER the twin (C-1: normalised before the try). */
  outcomes: Record<string, number> | undefined;
}

/**
 * #1130 P3 — every twin attempt ends in exactly ONE terminal key, so
 * `attempted = opened + Σ skip:* + disabled + Σ failed:*` holds by construction:
 *   `opened` · `disabled` (`twin_disabled`, the DB kill switch) · `skip:<reason>` (chosen leg missing, every other
 *   `planTwin` skip, and the post-plan booking refusals) · `failed:settings_unresolved` (a fail-hard settings read
 *   threw — classified by SITE, never by message) · `failed:other` (anything else in the catch).
 */
export const TWIN_OUTCOME_ATTEMPTED = 'attempted';

/** #1130 P3 — a fail-hard settings read inside `maybeOpenTwin` threw. Module-private: only `twinSetting` builds it. Named
 *  after the paper entry gate's settings failure (`ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX`) so the two can be joined. */
class TwinSettingsUnresolved extends Error {
  constructor(readonly setting: string, readonly settingCause: unknown) {
    super(`twin setting ${setting} unresolved: ${settingCause instanceof Error ? settingCause.message : String(settingCause)}`);
    this.name = 'TwinSettingsUnresolved';
  }
}
/** #1130 P3 — EVERY settings read reachable inside `maybeOpenTwin` goes through here, so a missing row is classified by
 *  where it threw. A new read added there must use it too. */
function twinSetting<T>(setting: string, read: () => T): T {
  try {
    return read();
  } catch (cause) {
    throw new TwinSettingsUnresolved(setting, cause);
  }
}

/** #1130 P3 — the collaborators `maybeOpenTwin` reads and writes, as a seam so its outcome matrix is testable by
 *  behaviour. Production always uses `LIVE_TWIN_DEPS`. */
export interface TwinDeps {
  getChosen(id: string): OpenVirtualTrade | undefined;
  twinEnabled(assetClass: OpenVirtualTrade['assetClass']): boolean;
  entryWindowWorseSideFrac(assetClass: OpenVirtualTrade['assetClass']): number;
  makerMaxPendingMs(assetClass: OpenVirtualTrade['assetClass']): number;
  /** Insert the twin and register it in the open-trade map. */
  persistTwin(twin: OpenVirtualTrade): Promise<void>;
  openTwinCount(): number;
}
const LIVE_TWIN_DEPS: TwinDeps = {
  getChosen: (id) => openVirtualTrades.get(id),
  twinEnabled: (ac) => resolveTwinEnabled(ac),
  entryWindowWorseSideFrac: (ac) => getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac', { exchange: '*', assetClass: ac, strategy: '*', regime: '*' }),
  makerMaxPendingMs: (ac) => resolveMakerMaxPendingMs(ac),
  persistTwin: async (twinTrade) => {
    const { insertOpenTrade } = await import('./vts-trade-persistence.js');
    // B-EPOCH-PARITY-FENCE P6.4: the twin spreads the chosen trade, stamp included; the policy resolves a fresh
    // stamp at the twin's own insert and the returned value replaces the inherited one.
    const twinStamp = await insertOpenTrade(twinTrade as any, { resolve: 'vts' });
    twinTrade.calibrationEpoch = twinStamp.calibrationEpoch;
    twinTrade.calibrationSource = twinStamp.calibrationSource;
    openVirtualTrades.set(twinTrade.id, twinTrade);
  },
  openTwinCount: () => Array.from(openVirtualTrades.values()).filter((t) => t.mtTwin === true).length,
};

export async function maybeOpenTwin(input: MaybeOpenTwinInput, deps: TwinDeps = LIVE_TWIN_DEPS): Promise<void> {
  // ⛔ #1130 C-1 (Langston): normalised BEFORE the try — an absent record must never throw into TWIN_FAIL and stop a twin.
  const out: Record<string, number> = input.outcomes ?? {};
  // Step-4 F2 residual (Langston): typed, so a key minted at a new site here must be a labelled outcome.
  const count = (key: TwinOutcomeKey): void => { out[key] = (out[key] ?? 0) + 1; };
  count(TWIN_OUTCOME_ATTEMPTED);
  try {
    const chosenTrade = deps.getChosen(input.chosenTradeId);
    if (!chosenTrade) {
      console.warn(`[P19-B7.2d][VTS][TWIN] chosenTradeId=${input.chosenTradeId} not in openVirtualTrades — twin skipped`);
      count('skip:chosen_missing');
      return;
    }
    // symbol/strategy/entryPrice/assetClass read off the chosen leg's record —
    // identical to the caller's locals by construction (the record was built from them).
    const { symbol, strategy } = chosenTrade;
    const entryPrice = input.levelPrice; // the maker twin's limit is the LEVEL, not the chosen leg's booked price
    const tradeAssetClass = chosenTrade.assetClass;
    const plan = planTwin({
      twinEnabled: twinSetting('maker_taker.twin_enabled', () => deps.twinEnabled(tradeAssetClass)),
      pendingMaker: input.pendingMaker,
      decisionChosenMode: input.decisionChosenMode,
      entryFillPolicy: input.entryFillPolicy,
      takerNetEV: input.takerNetEV,
      admissionFloor: VTS_NET_EV_FLOOR,
      limitPrice: entryPrice,
      placementTransactablePrice: input.placementTransactablePrice,
      feeRateMaker: input.feeRateMaker,
      feeRateTaker: input.feeRateTaker,
      // Lazy — resolved only in the maker-twin open branch, exactly where the
      // inline block called the fail-hard resolver (behavior-identity).
      makerMaxPendingMs: () => twinSetting('maker_taker.maker_max_pending_ms', () => deps.makerMaxPendingMs(tradeAssetClass)),
      // F-G-2 OBJ-5b: the twin's friction is priced INSIDE planTwin — the ONE seam both VTS lanes call (vts-runner +
      // eval-cycle), so xStock twins are covered here too. `8a-P4c` 3a-ii (BLOCKER-1): it COMPOSES its own friction
      // over its own leg from the chosen leg's slippage and spread, not a fee-delta of the chosen leg's friction.
      chosenSlippage: chosenTrade.costSlippageFraction,
      chosenSpread: chosenTrade.costSpreadFraction,
      nowMs: Date.now(),
    });
    if (plan.kind === 'skip') {
      if (plan.reason === 'marketable_maker') {
        console.log(`[P19-B7.2c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=marketable_maker: maker twin would be marketable at placement — no honest rest possible (limit=${entryPrice} ask=${input.placementTransactablePrice})`);
      } else if (plan.reason === 'policy_forbidden') {
        console.log(`[B-CLASS-LEG-FILL-MODE][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=policy_forbidden: fill policy does not permit the alternate arm`);
      } else if (plan.reason === 'alternate_inadmissible') {
        console.log(`[B-CLASS-LEG-FILL-MODE][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=alternate_inadmissible: alternate taker EV does not clear the VTS floor`);
      } else if (plan.reason === 'chosen_leg_unpriced') {
        console.error(`[8a-P4c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=chosen_leg_unpriced: the chosen leg carries no finite slippage/spread — its writer lost them (the twin is skipped rather than priced to neither leg)`);
      } else if (plan.reason === 'no_entry_ask') {
        console.log(`[8a-P4c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=no_entry_ask: the taker twin has no usable ask to book (level=${entryPrice})`);
      } else if (plan.reason === 'degenerate_fallback') {
        console.log(`[P19-B7.2c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=degenerate_fallback: chosen leg was the marketable taker-fallback — comparison degenerate`);
      }
      // twin_disabled: silent, exactly as the inline `if (resolveTwinEnabled(...))` wrapper was — but counted (#1130).
      count(plan.reason === 'twin_disabled' ? 'disabled' : `skip:${plan.reason}`);
      return;
    }
    // ⛔ `8a-P4c` 3b (Langston r1 BLOCKER-1): the overlay sets the twin's OWN entry price on BOTH arms — the maker twin at its
    // limit (the level), the taker twin at the guarded ask — because the chosen leg's `entryPrice` is now its BOOKED price
    // (the ask, for a chosen taker). Quantity is ALWAYS recomputed at the twin's own price; nothing is inherited.
    if (plan.twinMode === 'taker') {
      const _inv = refuseTakerBooking(plan.overlay.entryPrice, chosenTrade.stopLoss, chosenTrade.takeProfit);
      if (_inv !== null) {
        console.log(`[8a-P4c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=${_inv}: taker twin ask ${plan.overlay.entryPrice} vs stop ${chosenTrade.stopLoss} / target ${chosenTrade.takeProfit}`);
        count(`skip:${_inv}`);
        return;
      }
      // B-ENTRY-GATE (#1224) P3v: the taker twin is a taker entry too — same window against the plan's level.
      const _twW = twinSetting('entry_gate.entry_window_worse_side_frac', () => deps.entryWindowWorseSideFrac(tradeAssetClass));
      if (entryWindowRefusalAt(plan.overlay.entryPrice, entryPrice, chosenTrade.stopLoss, _twW) !== null) {
        console.log(`[B-ENTRY-GATE][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=entry_window: taker twin ask ${plan.overlay.entryPrice} vs plan ${entryPrice} / stop ${chosenTrade.stopLoss}, window ${_twW}`);
        count('skip:entry_window');
        return;
      }
    }
    const _twinQty = bookedQuantity(chosenTrade.dollarValue, plan.overlay.entryPrice);
    if (_twinQty === null) {
      console.error(`[8a-P4c][VTS][TWIN_SKIPPED] ${symbol}/${strategy} (${tradeAssetClass}) reason=booked_price_invalid: twin entry ${plan.overlay.entryPrice}`);
      count('skip:booked_price_invalid');
      return;
    }
    const twinId = `${input.chosenTradeId}_twin`;
    const twinTrade: OpenVirtualTrade = {
      ...chosenTrade,
      id: twinId,
      mtTwin: true,
      mtPairId: input.chosenTradeId,
      ...plan.overlay,
      quantity: _twinQty,
    };
    await deps.persistTwin(twinTrade);
    const _twinCount = deps.openTwinCount();
    // Placement-time honest-rest evidence (Langston #433 rider): for a maker twin,
    // log the SIGN + SIZE of the limit-vs-ASK gap AT PLACEMENT (`8a-P3`: the transactable side, not the mark;
    // `ask=none` / `n/a` is the permissive no-ask arm) so a rested limit sitting a rounding-hair off the market is
    // visible in the log, not inferred. This line is also the twin's per-event rest record (Langston Step-4 C2).
    const _twinAsk = input.placementTransactablePrice;
    const _twinGapNote = plan.twinMode === 'maker'
      ? ` limit=${entryPrice} ask=${_twinAsk ?? 'none'} gap=${_twinAsk !== null ? (_twinAsk - entryPrice).toExponential(4) : 'n/a'} gapBps=${_twinAsk !== null && entryPrice > 0 ? (((_twinAsk - entryPrice) / entryPrice) * 10000).toFixed(2) : 'n/a'}`
      : '';
    console.log(`[P19-B7.2c][VTS][TWIN_OPENED] ${symbol}/${strategy} (${tradeAssetClass}): ${plan.twinMode} twin ${twinId} paired to chosen ${input.effectiveMode} (open twins now: ${_twinCount})${_twinGapNote}`);
    count('opened');
  } catch (twinErr) {
    count(twinErr instanceof TwinSettingsUnresolved ? 'failed:settings_unresolved' : 'failed:other');
    const t = deps.getChosen(input.chosenTradeId);
    console.error(`[P19-B7.2c][VTS][TWIN_FAIL] ${t?.symbol ?? input.chosenTradeId}/${t?.strategy ?? '?'}: twin open failed (real trade unaffected):`, twinErr instanceof Error ? twinErr.message : twinErr);
  }
}

/**
 * B79.0m.b — read-only check whether the (assetClass, symbol, strategy) tuple
 * already has a setup-hash recorded with the same entry/stop/target. Used by
 * non-crypto eval cycles to suppress identical re-entries (mirrors crypto's
 * Batch 47f15 hash-suppression — same prevention, assetClass-keyed).
 */
export function isIdenticalXstockSetupSuppressed(
  assetClass: AssetClass,
  symbol: string,
  strategy: string,
  entryPrice: number,
  stopLoss: number,
  takeProfit: number,
): boolean {
  const key = `${assetClass}:${symbol}:${strategy}`;
  const prev = lastSetupHash.get(key);
  if (!prev) return false;
  return prev === computeSetupHash(entryPrice, stopLoss, takeProfit);
}

async function runPhase10SimulationCycle(): Promise<VTSCycleMetrics> {
  const cycleStart = Date.now();
  cycleCount++;

  // Memory audit: prune stale re-entry suppression data each cycle
  pruneReentryMaps();

  // Directive 11.6: First resolve any open trades before creating new ones
  await resolveOpenVirtualTrades();
  // Row 2 increment (4a) P1/P3: the rail's clearing sweep — at most once a minute, AFTER the pass, awaited by nothing.
  void vtsRailDeps().then((d) => (d ? runVtsRailSweep(Date.now(), d) : undefined));

  // reorg-B4: drain the SEPARATE shadow-trade Map (telemetry-only selection-quality
  // layer, booked to `rtb_shadow_pairings`). LIVE since paper-mode active trading turned on — `8a-P4c` (2026-09-22)
  // measured 65 open / 1,264 closed xStock pairings in 14 days; the "dormant at rtb_total=0" note that stood here was
  // stale (Langston NIT-6). Own try/catch — a shadow-resolve
  // fault must never perturb the live VTS cycle.
  try {
    await resolveOpenShadowTrades();
  } catch (shadowErr) {
    console.error(`[reorg-B4][SHADOW_RESOLVE_FAULT] shadow pass threw (live cycle unaffected):`, shadowErr instanceof Error ? shadowErr.message : shadowErr);
  }

  // ITEM-4 O1 (2026-06-09): the tradingActive cycle-skip guard is REMOVED.
  // VTS is a standalone always-on producer — it runs regardless of paper/live
  // active-trading state (Kyle Gate-2 design, ITEM_4_GATE2_DESIGN_PACKET.md §3 O1).
  // Lifecycle is governed ONLY by VTS's own start/stop (isAutonomousRunning).

  // Batch 19F Phase 2: getIdealPoolPairs() now returns ALL pairs from FX5 scan batch
  // with sourcePool tags (quant/pattern) already set. This is the SOLE pair source for VTS.
  // The FX5 scan batch includes duplicated entries for pairs that pass BOTH filter paths
  // (each entry tagged with the respective sourcePool), matching active trading path parity.
  // CRITICAL FIX: Previous code called activeFilterPool.getPatternPool('paper') which returns
  // EMPTY during passive learning — active filter pool only populates when trading is ACTIVE.
  //
  // ITEM-4 ENTRY-STAMP (2026-06-09, Kyle stamp-at-entry architecture): this is the
  // POSSESSION BOUNDARY — where VTS takes the shared FX5 compute output as its own
  // working set. Every pair is stamped sourceMode='vts' HERE and the tag rides the
  // payload through the pipeline. Downstream stages read the carried tag — never a
  // global "current mode" lookup. (Consumer re-points = Phase B step 2 / D1+D9;
  // threading pattern identical to the proven asset_class dimension, B79.0n.)
  const allPairs = (await getIdealPoolPairs()).map(p => ({ ...p, sourceMode: 'vts' as const }));

  // Split pairs by sourcePool for logging and strategy routing
  const quantPairs = allPairs.filter(p => isQuantPool(p.sourcePool));
  const patternPairs = allPairs.filter(p => p.sourcePool === 'pattern');

  // Use all pairs (quant + pattern) for the simulation loop
  const pairs = allPairs;
  // Batch 52 Fix 16A: Diagnostic trace — VTS loop entry count
  // IMPORTANT: Use dynamic import to avoid circular dependency at boot time.
  // The static fx5Scanner import (line 48) causes "Cannot access fx5Scanner2 before initialization"
  // when boot_orchestrator calls startAutonomousSimulation() during startup.
  const { fx5Scanner: fx5ScannerForDiag } = await import('./fx5-scanner.js');
  const lastDiagForTrace = fx5ScannerForDiag.getLastScanDiagnostics();
  console.log(`[52][HANDOFF] VTS loop entry: ${pairs.length} pairs (quant=${quantPairs.length} pattern=${patternPairs.length}) | FX5 destination=${lastDiagForTrace?.destination ?? 'N/A'} | uniqueSymbols=${new Set(pairs.map(p => p.symbol)).size}`);

  if (pairs.length === 0) {
    console.warn(`[11.0E.1][VTS] No pairs available for simulation cycle`);
    return {
      cycleId: cycleCount,
      pairsEvaluated: 0,
      tradesSimulated: 0,
      avgFinalScore: 0,
      regimeDistribution: {} as Record<MarketRegimeType, number>,
      signalTypeDistribution: {},
      strategiesExecuted: [],
      cycleDurationMs: Date.now() - cycleStart,
      timestamp: Date.now()
    };
  }

  console.log(`[11.0E.1][VTS] Running cycle with ${pairs.length} pairs (${quantPairs.length} quant + ${patternPairs.length} pattern)`);
  
  const regimeDistribution: Record<MarketRegimeType, number> = {
    TREND_FRIENDLY_STABLE: 0,
    HIGH_VOLATILITY_UNSTABLE: 0,
    RANGE_BOUND_STABLE: 0,
    IMPULSE_EXPANSION: 0,
    STRUCTURAL_TRANSITION: 0
  };
  const signalTypeDistribution: Record<string, number> = {};
  const strategiesExecuted: Set<string> = new Set();
  let simulatedCount = 0;
  let totalFinalScore = 0;

  // Batch 21: VTS evaluation outcome counters (expanded with null reasons + totalStrategyEvaluations)
  let vtsEvalCounters: Omit<VTSEvalSnapshot, 'timestamp'> = {
    quantPairsEvaluated: 0,
    patternPairsEvaluated: 0,
    quantPairPoolEvaluations: 0,   // Batch 51: pair+family combinations (apples-to-apples with IMF survivors)
    patternPairPoolEvaluations: 0, // Batch 51: pair+family combinations
    quantStrategyNulls: 0,
    patternStrategyNulls: 0,
    patternNoDetection: 0,
    patternDetected: 0,
    quantPatternDetected: 0,
    quantPatternNoDetection: 0,
    signalsGenerated: 0,
    quantStrategyEvaluations: 0,
    patternStrategyEvaluations: 0,
    quantSignalsGenerated: 0,
    patternSignalsGenerated: 0,
    signalsRejected: 0,
    quantSignalsRejected: 0,
    patternSignalsRejected: 0,
    pairsSkippedNoPrice: 0,
    pairsSkippedInsufficientOHLC: 0,
    totalStrategyEvaluations: 0,
    nullReasons: {
      conditionsNotMet: 0,
      adxGuard: 0,
      duplicatePosition: 0,
      uniqueDuplicateCombos: 0,
      maxOpenTrades: 0,
      regimeNoStrategies: 0,
      familyFilterMismatch: 0,
    },
    rejectedReasons: {
      netEvBelowFloor: 0,
    },
    byStrategy: {} as Record<string, { evaluated: number; nulls: number; signals: number; preRejectionSignals: number; rejected: number }>,
    nullReasonDetail: {} as Record<string, number>,
    quantNullReasonDetail: {} as Record<string, number>,
    patternNullReasonDetail: {} as Record<string, number>,
    nullReasonProvenance: emptyNullReasonProvenanceCounters(), // B-NULL-REASON-LOCAL (#1178)
    twinOutcomes: {} as Record<string, number>, // #1130 P4: per-cycle twin outcomes
  };
  
  // Directive 11.0E.2: Use isolated VTS cache bucket for sandboxing
  const bucketType: CacheBucketType = 'vtsSimulation';
  for (const pair of pairs) {
    priceCache.subscribe(pair.symbol, bucketType);
  }
  
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const symbols = pairs.map(p => p.symbol);
  // I2 P2b: every pair here came from the FX5 scan batch, whose UNIVERSE is Kraken's spot REST ticker list itself
  // (`market-scanner.ts` `collectAdaptiveBatch` STEP 1: `krakenService.getTicker()` joined to `getTradablePairs()`), and
  // Kraken spot REST carries no tokenized equities under any spelling (`symbol-canonicalizer.ts`, the `BIIBUSD` probe).
  // A collision ticker here (e.g. CAT/USD) is therefore the CRYPTO pair — the class is the ingestion path's (SM rule 3), so
  // every pair is read under `crypto_spot`, which is also what makes it REST-eligible (B-SYMBOL-CLASS-IDENTITY P6b: the
  // cache is keyed by (class, symbol) and the class travels with each item). A future non-crypto source for this list
  // must state its own class.
  const priceDataMap = await priceCache.getBatch(bucketType, symbols.map((symbol) => ({ symbol, assetClass: 'crypto_spot' as const })));

  // Phase 14.1 HF8 (A3): Fetch BTC OHLC once per cycle for defensive_hedge correlation
  // BTC is a separate pair with its own rate limit counter — negligible API impact
  try {
    // Batch 18: Use OHLC cache for BTC too — fetched at most once per 5 minutes
    const { ohlc: btcOhlc } = await ohlcCache.getOHLCData('XXBTZUSD', 60);
    if (btcOhlc && btcOhlc.length > 0) {
      // B-ORCH-BAR-TIME (row 99c, P2, F-5): the shared converter (this map produced NaN for every bar's time).
      const btcConverted = toOHLCSeries(btcOhlc, { site: 'vts_btc_reference', symbol: 'XXBTZUSD', interval: 60 });
      if (btcConverted.ok) {
        btcOhlcCache = btcConverted.series;
        console.log(`[HF8][VTS] BTC OHLC cached: ${btcOhlcCache.length} candles for defensive_hedge`);
      } else {
        // NEW arm (pre-audit §5.3): a refusal must empty the cache. Without it the previous cycle's bars would stand,
        // since only the catch below emptied it before.
        btcOhlcCache = [];
      }
    }
  } catch (err) {
    console.warn('[HF8][VTS] BTC OHLC fetch failed, defensive_hedge will degrade gracefully:', err);
    btcOhlcCache = [];
  }

  // Batch 19G: Hybrid confluence dedupe guard — prevent duplicate hybrids per cycle
  const hybridDedupeSet = new Set<string>();

    // Batch 22: Build per-symbol family set for VTS from ACTUAL family filter results.
    // FX5 scanner runs family IMF filters and stores results in familyPoolSurvivors.
    // We need those results tagged onto VTS pairs. Read from FX5 scanner's last diagnostics.
    const { STRATEGY_FAMILY_MAP, FILTER_FAMILIES, HYBRID_FAMILY_ELIGIBILITY, MULTI_FAMILY_ELIGIBILITY } = await import('../config/canonical-regime-strategy-map.js');
    const { fx5Scanner } = await import('./fx5-scanner.js');
    const vtsSymbolFamilies = new Map<string, Set<string>>();

    // Get family filter results from last FX5 scan
    const lastDiag = fx5Scanner.getLastScanDiagnostics();
    if (lastDiag?.familyPaths) {
      for (const [family, data] of Object.entries(lastDiag.familyPaths as Record<string, any>)) {
        const survivorSymbols: string[] = data.survivorSymbols ?? [];
        for (const sym of survivorSymbols) {
          if (!vtsSymbolFamilies.has(sym)) vtsSymbolFamilies.set(sym, new Set());
          vtsSymbolFamilies.get(sym)!.add(family);
        }
      }
    }

    // Also tag pattern-pool pairs with 'pattern' family
    for (const pair of pairs) {
      if (pair.sourcePool === 'pattern') {
        if (!vtsSymbolFamilies.has(pair.symbol)) vtsSymbolFamilies.set(pair.symbol, new Set());
        vtsSymbolFamilies.get(pair.symbol)!.add('pattern');
      }
    }

    console.log(`[22][VTS] Family tags built: ${vtsSymbolFamilies.size} symbols with family data`);

  // Batch 22 HF3: Track unique duplicate combos for observability
  const blockedDupCombos = new Set<string>();

  // B-4.6-B chunk B: elapsed-gated macrotask yields at PAIR boundaries ONLY
  // in this EVAL loop (the resolve loop above gets NO yields in this scope —
  // pre-audit C1: its .state weekend-suspend read-coherence spans stay atomic).
  const _yield46b = new ScanYielder('vts_eval');

  for (const pair of pairs) {
    await _yield46b.maybeYield(); // B-4.6-B chunk B: pair boundary
    try {
      // Batch 23: Max open trades check (B72: from module_constants).
      if (openVirtualTrades.size >= getMaxOpenTrades()) {
        vtsEvalCounters.nullReasons.maxOpenTrades++;
        // Batch 57: Pool-keyed pre-eval skip
        if (pair.sourcePool === 'pattern') {
          if (!vtsEvalCounters.patternNullReasonDetail) { vtsEvalCounters.patternNullReasonDetail = {}; }
          vtsEvalCounters.patternNullReasonDetail['max_open_trades'] = (vtsEvalCounters.patternNullReasonDetail['max_open_trades'] ?? 0) + 1;
        } else {
          if (!vtsEvalCounters.quantNullReasonDetail) { vtsEvalCounters.quantNullReasonDetail = {}; }
          vtsEvalCounters.quantNullReasonDetail['max_open_trades'] = (vtsEvalCounters.quantNullReasonDetail['max_open_trades'] ?? 0) + 1;
        }
        continue; // Skip this pair — portfolio full
      }
      const priceData = priceDataMap.get(assetSymbolKey('crypto_spot', pair.symbol));
      if (!priceData || priceData.price <= 0) {
        vtsEvalCounters.pairsSkippedNoPrice = (vtsEvalCounters.pairsSkippedNoPrice ?? 0) + 1;
        continue;
      }

      const ohlcData = await fetchOHLCForPair(pair.symbol);
      if (ohlcData.length < 10) {
        vtsEvalCounters.pairsSkippedInsufficientOHLC = (vtsEvalCounters.pairsSkippedInsufficientOHLC ?? 0) + 1;
        continue;
      }
      
      // ══════════════════════════════════════════════════════════════════════════════
      // Directive 11.8C: Multi-Strategy Regime-Scoped Simulation
      // Instead of selecting one "best" strategy per pair, compute the pair's regime
      // and simulate trades for ALL strategies mapped to that regime.
      // This generates N trades per pair (where N = regime-compatible strategy count).
      // ══════════════════════════════════════════════════════════════════════════════
      // B79.0n.PATTERN-DETECT (2026-05-24, post-Step-8 iteration): capture-and-reuse
      // asset-class resolution at outer-loop pair entry. Eliminates the prior pattern
      // of calling resolveAssetClass() at MCE + outer-scanPatterns + inner-scanPatterns
      // (3 separate throws/WARNs per pair iteration). Uses safeResolveAssetClass —
      // null → skip pair cleanly. Converts the fail-hard throw on B69-unregistered
      // symbols (e.g. H/USD — Langston Step 8 flag) into a clean per-pair skip.
      // B-4.6-B chunk A (measurement only): the contiguous per-pair sync span
      // (assetClass resolve + computeContext + scanPatterns x2 + regime/family
      // mapping) ending before the per-strategy loop. Early-continue paths are
      // not recorded (trivial spans; documented undercount).
      const _ss46b = syncSpanStart();
      const _pairAssetClass = safeResolveAssetClass(pair.symbol, 'kraken');
      if (_pairAssetClass === null) {
        // WARN already logged by safeResolveAssetClass. Skip this pair cleanly.
        vtsEvalCounters.pairsSkippedNoPrice = vtsEvalCounters.pairsSkippedNoPrice ?? 0;
        // (Counter shared with no-price skip — both are "pair unprocessable" semantics.)
        continue;
      }

      // Phase 13: MCE computes regime + indicators in a single pass (cached per symbol)
      const mce = getMarketContextEngine();
      // B63: DBS propagated from FX5 scanner pre-filter via pair object. Hard contract.
      const pairPropagatedDbs = (pair as any).dbsScore !== undefined
        ? {
            score: (pair as any).dbsScore as number,
            category: ((pair as any).dbsCategory as string) || 'NEUTRAL',
            slope: (pair as any).dbsSlope as number | undefined,
          }
        : undefined;
      // B79.0n.MCE: required assetClass parameter (captured once above, reused here).
      const mceContext = mce.computeContext(pair.symbol, ohlcData, priceData.price, priceData.volume24h ?? 0, undefined, pairPropagatedDbs, _pairAssetClass);
      const pairRegime = mceContext.regime.regime as MarketRegimeType;
      const regimeStrategies = getStrategiesForRegime(_pairAssetClass as 'crypto_spot' | 'xstock_spot', pairRegime);
      
      if (regimeStrategies.length === 0) {
        console.warn(`[11.8C][VTS] No strategies mapped for regime ${pairRegime}, skipping ${pair.symbol}`);
        continue;
      }
      
      // Batch 19G HF1 Item 4: Route based on sourcePool — mirrors active trading path
      // - Quant pairs: ALL regime strategies (existing behavior)
      // - Pattern pairs: Pattern detection drives strategy selection, NOT regime
      //   1. scanPatterns() runs first
      //   2. If pattern detected → canonical pattern determines strategy
      //   3. If no pattern detected → pair is skipped for this cycle
      //   4. Regime is used for MCE context/indicators only, not strategy selection

      let effectiveStrategies: StrategyDefinition[] = [];
      let outerLoopDetectedPatterns: any[] | undefined; // Batch 44: Cache patterns from outer loop

      if (pair.sourcePool === 'pattern') {
        vtsEvalCounters.patternPairsEvaluated++;
        // Batch 51: Pattern-pool pair = exactly 1 pair-pool evaluation (the 'pattern' pool entry)
        // Do NOT use full vtsSymbolFamilies.size here — that includes quant families too
        vtsEvalCounters.patternPairPoolEvaluations = (vtsEvalCounters.patternPairPoolEvaluations ?? 0) + 1;
        // Convert OHLC to Candle[] for scanPatterns
        const candles = ohlcData.map(o => ({
          timestamp: o.timestamp,
          open: o.open,
          high: o.high,
          low: o.low,
          close: o.close,
          volume: o.volume,
        }));

        // B79.0n.PATTERN-DETECT (2026-05-24): REQUIRED-`assetClass` reused
        // from outer-loop capture (Langston Step 8 iteration).
        const detectedPatterns = scanPatterns(candles, pair.symbol, _pairAssetClass);
        outerLoopDetectedPatterns = detectedPatterns; // Batch 44: Cache for inner loop
        const buyPatterns = detectedPatterns.filter(p => p.direction === 'BUY');

        if (buyPatterns.length === 0) {
          // No BUY pattern detected — skip this pair for this cycle (mirrors active trading path)
          vtsEvalCounters.patternNoDetection++;
          continue;
        }
        vtsEvalCounters.patternDetected++;

        // Map each detected BUY pattern to a canonical strategy definition.
        // Search ALL regimes (not just current) because pattern detection drives strategy,
        // not regime — this mirrors the active trading path in signal-orchestrator.
        for (const patternSig of buyPatterns) {
          const canonicalPattern: CanonicalPatternType = normalizePatternToCanonical(patternSig.pattern);
          if (!canonicalPattern) continue;

          // Find a PATTERN or HYBRID strategy whose patternType matches the canonical pattern
          let matchedStratDef: StrategyDefinition | undefined;
          // B-4.7 (#163): search THIS pair's class tree — a pattern may only
          // match strategies the class is actually eligible for.
          for (const regimeMapping of Object.values(REGIME_STRATEGY_MAP[_pairAssetClass as 'crypto_spot' | 'xstock_spot'])) {
            matchedStratDef = regimeMapping.strategies.find(
              s => s.patternType === canonicalPattern && (s.signalType === 'PATTERN' || s.signalType === 'HYBRID')
            );
            if (matchedStratDef) break; // Prefer first match (PATTERN strategies appear before HYBRID in most regimes)
          }

          if (matchedStratDef && !effectiveStrategies.some(s => s.strategyKey === matchedStratDef!.strategyKey)) {
            effectiveStrategies.push(matchedStratDef);
          }
        }

        if (effectiveStrategies.length === 0) {
          vtsEvalCounters.nullReasons.regimeNoStrategies++;
          // Batch 57: Pool-keyed pre-eval skip (pattern branch)
          if (!vtsEvalCounters.patternNullReasonDetail) { vtsEvalCounters.patternNullReasonDetail = {}; }
          vtsEvalCounters.patternNullReasonDetail['regime_no_strategies'] = (vtsEvalCounters.patternNullReasonDetail['regime_no_strategies'] ?? 0) + 1;
          continue;
        }

        console.log(`[19G_HF1][VTS] ${pair.symbol} | Regime=${pairRegime} | sourcePool=pattern | Pattern-driven: ${effectiveStrategies.map(s => `${s.strategyKey}(${s.patternType})`).join(', ')}`);
      } else {
        vtsEvalCounters.quantPairsEvaluated++;
        // Batch 52 Fix 17: Count pair-pool as +1 per loop entry.
        // The VTS batch contains fan-out entries (one per family per symbol from FX5).
        // Each entry represents one pair+family combination entering evaluation.
        // Previous code counted ALL families per symbol per entry (N×N overcounting).
        vtsEvalCounters.quantPairPoolEvaluations = (vtsEvalCounters.quantPairPoolEvaluations ?? 0) + 1;
        // Batch 44: Quant pairs — include QUANT strategies always.
        // PATTERN/HYBRID strategies only when a matching pattern was detected.
        // This prevents the massive null rate from evaluating quant pairs against
        // pattern strategies that hard-gate on specific pattern types.
        const quantOnlyStrategies = regimeStrategies.filter(s => s.signalType === 'QUANT');
        const patternHybridStrategies = regimeStrategies.filter(s => s.signalType === 'PATTERN' || s.signalType === 'HYBRID');

        // Scan for patterns on this quant pair to see if any pattern strategies apply
        let quantPairPatternStrategies: typeof regimeStrategies = [];
        if (patternHybridStrategies.length > 0 && ohlcData.length > 0) {
          const candles = ohlcData.map(o => ({
            timestamp: o.timestamp, open: o.open, high: o.high,
            low: o.low, close: o.close, volume: o.volume,
          }));
          // B79.0n.PATTERN-DETECT (2026-05-24): REQUIRED-`assetClass` reused
          // from outer-loop capture (Langston Step 8 iteration).
          const detectedPatterns = scanPatterns(candles, pair.symbol, _pairAssetClass);
          const buyPatterns = detectedPatterns.filter(p => p.direction === 'BUY');
          if (buyPatterns.length > 0) {
            // Only include pattern/hybrid strategies whose canonical pattern was detected
            for (const patSig of buyPatterns) {
              const canonical = normalizePatternToCanonical(patSig.pattern);
              if (!canonical) continue;
              const matchingStrats = patternHybridStrategies.filter(s => s.patternType === canonical);
              for (const ms of matchingStrats) {
                if (!quantPairPatternStrategies.some(s => s.strategyKey === ms.strategyKey)) {
                  quantPairPatternStrategies.push(ms);
                }
              }
            }
          }
        }

        effectiveStrategies = [...quantOnlyStrategies, ...quantPairPatternStrategies];

        if (effectiveStrategies.length === 0) {
          vtsEvalCounters.nullReasons.regimeNoStrategies++;
          // Batch 57: Pool-keyed pre-eval skip (quant branch)
          if (!vtsEvalCounters.quantNullReasonDetail) { vtsEvalCounters.quantNullReasonDetail = {}; }
          vtsEvalCounters.quantNullReasonDetail['regime_no_strategies'] = (vtsEvalCounters.quantNullReasonDetail['regime_no_strategies'] ?? 0) + 1;
          continue;
        }

        const patternNote = quantPairPatternStrategies.length > 0
          ? ` + ${quantPairPatternStrategies.length} pattern(${quantPairPatternStrategies.map(s => s.strategyKey).join(',')})`
          : '';
        console.log(`[44][VTS] ${pair.symbol} | Regime=${pairRegime} | sourcePool=${pair.sourcePool ?? 'quant'} | ${quantOnlyStrategies.length} quant${patternNote}`);
      }

      vtsService.updateMarketPrice(pair.symbol, priceData.price);

      recordSyncSpan('vts_eval', _ss46b, pair.symbol);
      for (const stratDef of effectiveStrategies) {
        // B70.3 (2026-05-05): exclude universally-disabled strategies BEFORE
        // they reach detect(). Per Kyle directive 2026-05-05: liquidity_trap
        // is a bearish strategy disabled per Batch 45 (long-only VTS).
        // Pre-B70.3 it was being evaluated 7,342×/24h all returning
        // `strategy_disabled_bearish` — wasted CPU + log noise. Excluding at
        // iteration time eliminates the waste. The strategy DEFINITION is
        // retained (in case bullish redesign happens later); it's just not
        // iterated against today.
        if (UNIVERSALLY_DISABLED_STRATEGIES.has(stratDef.strategyKey)) {
          continue;
        }
        // Batch 22: Family-aware strategy check
        const stratFamily = STRATEGY_FAMILY_MAP[stratDef.strategyKey];
        const pairFams = vtsSymbolFamilies.get(pair.symbol);
        // B63 Item 11: MULTI_FAMILY_ELIGIBILITY extends eligibility beyond the primary family.
        // A strategy passes the family gate if its primary family is in pairFams OR any of its
        // additional multi-family entries is in pairFams. Used to route vwap_pullback into the
        // strong-trend lane alongside strong_bull_trend per BATCH_63_SCOPE Items 11/12.
        const additionalFams = MULTI_FAMILY_ELIGIBILITY[stratDef.strategyKey] ?? [];
        const primaryFamilyMismatch = stratFamily && stratFamily !== 'hybrid' && pairFams && !pairFams.has(stratFamily);
        const additionalFamilyMatch = additionalFams.some(f => pairFams?.has(f) ?? false);
        if (primaryFamilyMismatch && !additionalFamilyMatch) {
          // Batch 45: familyFilterMismatch is a pre-detect eligibility skip, NOT a strategy evaluation.
          // Do NOT count it in totalStrategyEvaluations, byStrategy, or null counters.
          // This keeps the detect()-level null rate honest.
          vtsEvalCounters.nullReasons.familyFilterMismatch++;
          // Batch 57: Pool-keyed pre-eval skip
          if (pair.sourcePool === 'pattern') {
            if (!vtsEvalCounters.patternNullReasonDetail) { vtsEvalCounters.patternNullReasonDetail = {}; }
            vtsEvalCounters.patternNullReasonDetail['family_filter_mismatch'] = (vtsEvalCounters.patternNullReasonDetail['family_filter_mismatch'] ?? 0) + 1;
          } else {
            if (!vtsEvalCounters.quantNullReasonDetail) { vtsEvalCounters.quantNullReasonDetail = {}; }
            vtsEvalCounters.quantNullReasonDetail['family_filter_mismatch'] = (vtsEvalCounters.quantNullReasonDetail['family_filter_mismatch'] ?? 0) + 1;
          }
          continue; // Skip strategy — pair didn't survive this family's filter path
        }
        if (stratFamily === 'hybrid') {
          const parentFams = HYBRID_FAMILY_ELIGIBILITY[stratDef.strategyKey] ?? [];
          if (pairFams && !parentFams.some(f => pairFams.has(f))) {
            // Batch 26: Count hybrid family filter skips
            vtsEvalCounters.totalStrategyEvaluations++;
            if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyEvaluations = (vtsEvalCounters.patternStrategyEvaluations ?? 0) + 1; } else { vtsEvalCounters.quantStrategyEvaluations = (vtsEvalCounters.quantStrategyEvaluations ?? 0) + 1; }
            if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyNulls = (vtsEvalCounters.patternStrategyNulls ?? 0) + 1; } else { vtsEvalCounters.quantStrategyNulls++; }
            const hybStratKey = stratDef.strategyKey;
            if (!vtsEvalCounters.byStrategy[hybStratKey]) { vtsEvalCounters.byStrategy[hybStratKey] = { evaluated: 0, nulls: 0, signals: 0 }; }
            vtsEvalCounters.byStrategy[hybStratKey].evaluated++;
            vtsEvalCounters.byStrategy[hybStratKey].nulls++;
            vtsEvalCounters.nullReasons.familyFilterMismatch++;
            // Batch 57: Pool-keyed pre-eval skip (hybrid family)
            if (pair.sourcePool === 'pattern') {
              if (!vtsEvalCounters.patternNullReasonDetail) { vtsEvalCounters.patternNullReasonDetail = {}; }
              vtsEvalCounters.patternNullReasonDetail['family_filter_mismatch'] = (vtsEvalCounters.patternNullReasonDetail['family_filter_mismatch'] ?? 0) + 1;
            } else {
              if (!vtsEvalCounters.quantNullReasonDetail) { vtsEvalCounters.quantNullReasonDetail = {}; }
              vtsEvalCounters.quantNullReasonDetail['family_filter_mismatch'] = (vtsEvalCounters.quantNullReasonDetail['family_filter_mismatch'] ?? 0) + 1;
            }
            continue;
          }
        }
        // Batch 22 HF3: Duplicate pre-check at outer loop level (blockedDupCombos in scope)
        const dupCheckCount = Array.from(openVirtualTrades.values()).filter(t =>
          t.symbol === pair.symbol && t.strategy === stratDef.strategyKey
        ).length;
        if (dupCheckCount >= getVtsMaxConcurrentPerCombo()) {
          vtsEvalCounters.totalStrategyEvaluations++;
          if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyEvaluations = (vtsEvalCounters.patternStrategyEvaluations ?? 0) + 1; } else { vtsEvalCounters.quantStrategyEvaluations = (vtsEvalCounters.quantStrategyEvaluations ?? 0) + 1; }
          if (pair.sourcePool === 'pattern') {
            vtsEvalCounters.patternStrategyNulls = (vtsEvalCounters.patternStrategyNulls ?? 0) + 1;
          } else {
            vtsEvalCounters.quantStrategyNulls++;
          }
          // Batch 27: Add byStrategy increment for duplicate guard (was missing — caused byStrategy TOTAL != totalStrategyEvaluations)
          const dupStratKey = stratDef.strategyKey;
          if (!vtsEvalCounters.byStrategy[dupStratKey]) { vtsEvalCounters.byStrategy[dupStratKey] = { evaluated: 0, nulls: 0, signals: 0 }; }
          vtsEvalCounters.byStrategy[dupStratKey].evaluated++;
          vtsEvalCounters.byStrategy[dupStratKey].nulls++;
          vtsEvalCounters.nullReasons.duplicatePosition++;
          // Batch 57: Pool-keyed pre-eval skip
          if (pair.sourcePool === 'pattern') {
            if (!vtsEvalCounters.patternNullReasonDetail) { vtsEvalCounters.patternNullReasonDetail = {}; }
            vtsEvalCounters.patternNullReasonDetail['duplicate_position'] = (vtsEvalCounters.patternNullReasonDetail['duplicate_position'] ?? 0) + 1;
          } else {
            if (!vtsEvalCounters.quantNullReasonDetail) { vtsEvalCounters.quantNullReasonDetail = {}; }
            vtsEvalCounters.quantNullReasonDetail['duplicate_position'] = (vtsEvalCounters.quantNullReasonDetail['duplicate_position'] ?? 0) + 1;
          }
          blockedDupCombos.add(`${pair.symbol}:${stratDef.strategyKey}`);
          continue;
        }

        // Batch 23: ADX guard for sma_trend_ride
        if (stratDef.strategyKey === 'sma_trend_ride' && mceContext.raw?.adx !== undefined && mceContext.raw.adx < 25) {
          // Batch 26: Increment all counters (was only incrementing nullReasons.adxGuard)
          vtsEvalCounters.totalStrategyEvaluations++;
          if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyEvaluations = (vtsEvalCounters.patternStrategyEvaluations ?? 0) + 1; } else { vtsEvalCounters.quantStrategyEvaluations = (vtsEvalCounters.quantStrategyEvaluations ?? 0) + 1; }
          if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyNulls = (vtsEvalCounters.patternStrategyNulls ?? 0) + 1; } else { vtsEvalCounters.quantStrategyNulls++; }
          if (!vtsEvalCounters.byStrategy['sma_trend_ride']) { vtsEvalCounters.byStrategy['sma_trend_ride'] = { evaluated: 0, nulls: 0, signals: 0 }; }
          vtsEvalCounters.byStrategy['sma_trend_ride'].evaluated++;
          vtsEvalCounters.byStrategy['sma_trend_ride'].nulls++;
          vtsEvalCounters.nullReasons.adxGuard++;
          continue; // Skip — ADX too low for trend-following strategy
        }

        // Batch 31: reset the null reason tracker before each strategy call — inside one provenance
        // context per evaluation (B-NULL-REASON-LOCAL, #1178), read in the same context right after
        // the call. The read's `reason` is the value getNullReason() would return; the read also says
        // whether that value was this evaluation's own write (null-reason-tracker.ts).
        const { result, nullReasonRead } = await runWithNullReasonContext(async () => {
          resetNullReason();
          // P19-B8.5b (OBJ-2, #500): real DI rides the same B63 hard contract as DBS — from the
          // scan-batch pair, undefined-honest (never the retired predictiveConfidence×100 proxy).
          const phase10Result = await generatePhase10Signal(pair.symbol, priceData, ohlcData, pair.pool, stratDef, pair.filterTier, pair.sourcePool, vtsEvalCounters, outerLoopDetectedPatterns, pairPropagatedDbs, pair.di);
          return { result: phase10Result, nullReasonRead: readNullReasonWithProvenance() };
        });
        // Batch 19I: Track strategy outcomes
        const stratKey = stratDef.strategyKey;
        if (!vtsEvalCounters.byStrategy[stratKey]) {
          vtsEvalCounters.byStrategy[stratKey] = { evaluated: 0, nulls: 0, signals: 0, preRejectionSignals: 0, rejected: 0 };
        }
        vtsEvalCounters.byStrategy[stratKey].evaluated++;
        vtsEvalCounters.totalStrategyEvaluations++;
        if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternStrategyEvaluations = (vtsEvalCounters.patternStrategyEvaluations ?? 0) + 1; } else { vtsEvalCounters.quantStrategyEvaluations = (vtsEvalCounters.quantStrategyEvaluations ?? 0) + 1; }
        if (!result) {
          // Batch 50: Distinguish true strategy nulls from post-signal rejections
          const detailReason = nullReasonRead.reason;
          // B-NULL-REASON-LOCAL (#1178): count every read; a misattributed read is one where the
          // reason used below is not the one this evaluation wrote (another writer got there first).
          const nullReasonCounters = (vtsEvalCounters.nullReasonProvenance ??= emptyNullReasonProvenanceCounters());
          countNullReasonRead(nullReasonCounters, nullReasonRead);
          // Examples only: the first few per cycle; the counters hold the full count.
          if (nullReasonRead.misattributed && shouldLogMisattributedRead(nullReasonCounters)) {
            console.warn(`[B-NULL-REASON-LOCAL][MISATTRIBUTED] ${pair.symbol} ${stratKey} read=${nullReasonRead.reason} own=${nullReasonRead.ownReason} exposed=${nullReasonRead.exposed} (example ${nullReasonCounters.misattributedExposed + nullReasonCounters.misattributedUnexposed} of at most ${MISATTRIBUTED_WARN_LINES_PER_CYCLE} this cycle)`);
          }
          // One table decides both the counter and the archived stage (classifyVtsNullReason, above).
          const { isPostSignalRejection, stage: mappedStage, gate: mappedGate } = classifyVtsNullReason(detailReason);

          // B70.1 Step 3.6b: signal-eval reject archive, under the canonical reject_stage from classifyVtsNullReason.
          try {
            const { archiveSignalEval, buildBarProvenance } = await import('./data-archive/signal-eval-archiver.js');
            const { safeResolveAssetClass } = await import('../../shared/asset-classes.js'); // P19-B3a #139: safe variant (alarms + crypto_spot fallback at use site)
            archiveSignalEval({
      mode: 'vts', // ITEM-4 step 2 (D1): carried entry-stamp
              symbol: pair.symbol,
              exchange: 'kraken',
              assetClass: vtsResolveClassOrLoggedDefault(pair.symbol), // P19-B6.5d (was safeResolve ?? crypto_spot silent default)
              source: 'vts-runner',
              strategy: stratDef.strategyKey,
              regimeLabel: pairRegime ?? undefined,
              rejectStage: mappedStage,
              gateDecision: {
                gate: mappedGate, // #1130 P2: from the table (= stage for the six capacity/EV rows)
                accepted: false,
                reason: detailReason,
                isPostSignalRejection,
              },
              features: {
                sourcePool: pair.sourcePool,
                detailReason,
              },
              // B-NEW-53: forming bar only — detect returned null, no stop/target yet.
              provenance: buildBarProvenance(ohlcData),
            });
          } catch (b70Err) {
            // Silent on hot path
          }

          countVtsNullOutcome(vtsEvalCounters, { detailReason, sourcePool: pair.sourcePool, stratKey, isPostSignalRejection });
          continue;
        }
        const { signal, tradeRecord } = result;

        // Batch 26: Net EV floor check (caller-side, for signals that passed inside generatePhase10Signal)
        // Note: Most Net EV rejections are caught INSIDE generatePhase10Signal and return null.
        // This catch handles edge cases where signal has netEV but wasn't checked inside.
        if (signal && signal.netEV !== undefined && signal.netEV < VTS_NET_EV_FLOOR) {
          // B70.1 Step 3.6b: caller-side Net-EV reject → reject_stage='sqe'
          try {
            const { archiveSignalEval, buildBarProvenance } = await import('./data-archive/signal-eval-archiver.js');
            const { safeResolveAssetClass } = await import('../../shared/asset-classes.js'); // P19-B3a #139: safe variant (alarms + crypto_spot fallback at use site)
            archiveSignalEval({
      mode: 'vts', // ITEM-4 step 2 (D1): carried entry-stamp
              symbol: pair.symbol,
              exchange: 'kraken',
              assetClass: vtsResolveClassOrLoggedDefault(pair.symbol), // P19-B6.5d (was safeResolve ?? crypto_spot silent default)
              source: 'vts-runner',
              strategy: stratDef.strategyKey,
              regimeLabel: pairRegime ?? undefined,
              rejectStage: 'sqe',
              finalScore: signal.finalScore,
              gateDecision: {
                gate: 'net_ev_floor',
                accepted: false,
                reason: 'net_ev_below_floor',
                netEv: signal.netEV,
                netEvFloor: VTS_NET_EV_FLOOR,
              },
              features: { sourcePool: pair.sourcePool },
              // B-NEW-53: forming bar only — this is the rare caller-side net-EV
              // edge case (signal built but not checked inside generatePhase10Signal);
              // the detect-output stop/target locals aren't in scope here, and the
              // signal's mode-ADJUSTED levels would mismatch a detect-replay, so we
              // capture the forming bar (the irreducible part) and skip the checksum.
              provenance: buildBarProvenance(ohlcData),
            });
          } catch (b70Err) {
            // Silent on hot path
          }
          if (!vtsEvalCounters.rejectedReasons) { vtsEvalCounters.rejectedReasons = { netEvBelowFloor: 0 }; }
          vtsEvalCounters.rejectedReasons.netEvBelowFloor++;
          vtsEvalCounters.signalsRejected = (vtsEvalCounters.signalsRejected ?? 0) + 1;
          vtsEvalCounters.byStrategy[stratKey].preRejectionSignals = (vtsEvalCounters.byStrategy[stratKey].preRejectionSignals ?? 0) + 1;
          vtsEvalCounters.byStrategy[stratKey].rejected = (vtsEvalCounters.byStrategy[stratKey].rejected ?? 0) + 1;
          if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternSignalsRejected = (vtsEvalCounters.patternSignalsRejected ?? 0) + 1; } else { vtsEvalCounters.quantSignalsRejected = (vtsEvalCounters.quantSignalsRejected ?? 0) + 1; }
          logSkippedSignal({
            symbol: pair.symbol,
            reason: 'Net_EV_Negative',
            regime: pairRegime ?? 'UNKNOWN',
            signalType: signal.signalType ?? 'QUANT',
            strategy: stratDef.strategyKey,
            source: 'VTS'
          });
          continue; // Skip — Net EV below floor
        }

        // Signal passed all post-generation guards — count as generated
        vtsEvalCounters.byStrategy[stratKey].preRejectionSignals = (vtsEvalCounters.byStrategy[stratKey].preRejectionSignals ?? 0) + 1;
        vtsEvalCounters.byStrategy[stratKey].signals++;
        vtsEvalCounters.signalsGenerated++;
        if (pair.sourcePool === 'pattern') { vtsEvalCounters.patternSignalsGenerated = (vtsEvalCounters.patternSignalsGenerated ?? 0) + 1; } else { vtsEvalCounters.quantSignalsGenerated = (vtsEvalCounters.quantSignalsGenerated ?? 0) + 1; }

        // B-4.7: per-class threading landed (supersedes the WIRE-IN #16
        // deferral); M70 invariant unchanged — VTS-only writer.
        const telemetry = getTelemetryAggregator();
        telemetry.recordPairTelemetry(pair.symbol, {
          assetClass: tradeRecord.assetClass, // B-4.7: stamped at write
          finalScore: tradeRecord.finalScore ?? 0, // #558 A2: coalesce (field optional/unwritten)
          hybridScore: tradeRecord.hybridScore,
          regimeWeight: tradeRecord.regimeWeight,
          regimeScore: tradeRecord.regimeScore,
          predictiveConfidence: tradeRecord.predictiveConfidence,
          pool: pair.pool,
          source: 'simulation',
          pairRegime: tradeRecord.regime,
          signalType: tradeRecord.signalType,
          strategy: tradeRecord.strategy,
          pattern: tradeRecord.signalType !== 'QUANT' ? (tradeRecord.patternType ?? undefined) : undefined,
          caller: 'vts',
          volZ: tradeRecord.volZ,
          trendZ: tradeRecord.trendZ,
        });

        phase10SessionTrades.push(tradeRecord);

        // Batch 19G: Hybrid confluence buffer integration
        // (a) If PATTERN signal: add to buffer for potential hybrid match with future quant signals
        if (tradeRecord.signalType === 'PATTERN' && tradeRecord.patternType) {
          hybridConfluenceBuffer.addPatternSignal({
            sourceMode: 'vts', // ITEM-4 step 2 (D1b): own namespace
            symbol: pair.symbol,
            patternType: tradeRecord.patternType,
            strategy: tradeRecord.strategy,
            // B-RETIRED-SCORE-REMOVAL A0 (#558): converge onto the active-path shape. Was
            // `tradeRecord.hybridScore ?? 0.5`; hybridScore is a retired score. The active path
            // (signal-orchestrator.ts:1958) uses the pattern's OWN detected strength. That value
            // lives on the SIBLING `signal` (VirtualSignal.patternStrength, set at :2191 =
            // detectedPattern.strength) — NOT on `tradeRecord` (Phase10TradeRecord has no such
            // field; reading it there constant-folds, Langston Step-4 catch). Source off `signal`,
            // in scope from the `const { signal, tradeRecord } = result` destructure (:4857).
            // Q6 (VTS data-quality): the pattern's real detection strength, not the composite score.
            strength: signal.patternStrength ?? 0.5,
            direction: 'BUY',
            timestamp: Date.now(),
          });
        }

        // (b) If QUANT signal: check buffer for compatible pattern signals → create hybrid
        if (tradeRecord.signalType === 'QUANT') {
          const compatiblePatterns = hybridConfluenceBuffer.findCompatiblePatterns(pair.symbol, 'vts');
          for (const patternSig of compatiblePatterns) {
            // Check if this quant strategy + pattern type maps to a known hybrid strategy
            const hybridStrategy = findVTSHybridMatch(tradeRecord.strategy, patternSig.patternType);
            if (hybridStrategy) {
              // Dedupe guard: don't create hybrid if same symbol+hybrid already in this cycle
              const hybridKey = `${pair.symbol}_${hybridStrategy}`;
              if (!hybridDedupeSet.has(hybridKey)) {
                hybridDedupeSet.add(hybridKey);
                const decayFactor = hybridConfluenceBuffer.getDecayFactor(patternSig);
                // B-RETIRED-SCORE-REMOVAL A0 (#558): mirror the active-path SHAPE. The live path
                // (signal-orchestrator.ts:1798) uses a live per-signal confidence scalar × 0.4;
                // this VTS site read the retired `tradeRecord.finalScore`. There is NO `confidence`
                // field anywhere in the VTS types — the live per-signal confidence analog is
                // `signal.predictiveConfidence` (VirtualSignal, required number, set at :2193), on
                // the SIBLING `signal` object (Phase10TradeRecord has no confidence — Langston Step-4
                // catch). Q6 term-1 decision: predictiveConfidence is the surviving live confidence
                // scalar (finalScore/hybridScore are being retired), so it is the honest mirror and
                // leaves no retired-score read on this path. Distribution-vs-active-path delta to be
                // measured + recorded as the A0 data-lineage note before A1 (Langston).
                const hybridConfidence = (signal.predictiveConfidence * 0.4 + patternSig.strength * 0.4 + 0.2) * decayFactor;

                // Create hybrid trade record (independent of the quant trade)
                const hybridTradeRecord = {
                  ...tradeRecord,
                  strategy: hybridStrategy,
                  signalType: 'HYBRID' as const,
                  sourcePool: 'hybrid' as const,
                  // #558 A2: finalScore omitted — the crypto HYBRID trade record must ALSO stop
                  // persisting the retired score (else the hybrid lane keeps writing it while the
                  // quant lane stops = the per-lane split). Surfaced by the full-grep enumeration,
                  // NOT by tsc (surviving optional-field write compiles clean). hybridConfidence
                  // still flows to its VTS-internal consumers; only the persisted field is dropped.
                  // P19-B3b: buffered pattern signals carry patternType as a raw string;
                  // Phase10TradeRecord.patternType is PatternType | null. Normalize through
                  // the canonical converter (same convention as canonicalPatternType at
                  // ~line 1041/1056) instead of assigning the bare string.
                  patternType: normalizePatternToCanonical(patternSig.patternType) as PatternType | null,
                  hybridSource: {
                    quantStrategy: tradeRecord.strategy,
                    patternType: patternSig.patternType,
                    patternStrategy: patternSig.strategy,
                    decayFactor,
                    confluenceAge: Date.now() - patternSig.timestamp,
                  },
                };

                phase10SessionTrades.push(hybridTradeRecord);
                signalTypeDistribution['HYBRID'] = (signalTypeDistribution['HYBRID'] || 0) + 1;
                strategiesExecuted.add(hybridStrategy);
                totalFinalScore += hybridConfidence;
                simulatedCount++;
                console.log(`[19G][VTS_HYBRID] Confluence: ${pair.symbol} quant=${tradeRecord.strategy} + pattern=${patternSig.patternType} → hybrid=${hybridStrategy} (decay=${decayFactor.toFixed(2)}, conf=${hybridConfidence.toFixed(3)})`);
              }
            }
          }
        }

        regimeDistribution[tradeRecord.regime]++;
        signalTypeDistribution[tradeRecord.signalType] = (signalTypeDistribution[tradeRecord.signalType] || 0) + 1;
        strategiesExecuted.add(tradeRecord.strategy);
        totalFinalScore += tradeRecord.finalScore ?? 0; // #558 A2: coalesce (field optional/unwritten)
        simulatedCount++;
      }
      
    } catch (error) {
      console.warn(`[11.0E.1][VTS] Strategy execution failed for ${pair.symbol}:`, error);
    }
  }

  // Batch 19F Phase 2: Removed legacy Batch 19C pattern pool section.
  // Pattern pairs are now routed through PATTERN+HYBRID strategies in the main loop above,
  // sourced directly from FX5 scan batch (which works during passive learning).
  // The old code called activeFilterPool.getPatternPool('paper') which returns EMPTY
  // during passive learning because activeFilterPool only populates when trading is ACTIVE.

  // Batch 19G: Sweep expired entries from hybrid confluence buffer
  const evictedCount = hybridConfluenceBuffer.sweep();
  if (evictedCount > 0) {
    console.log(`[19G][VTS_HYBRID] Buffer sweep: evicted ${evictedCount} expired entries, ${hybridConfluenceBuffer.size} remaining`);
  }

  const avgFinalScore = simulatedCount > 0 ? totalFinalScore / simulatedCount : 0;
  const cycleDurationMs = Date.now() - cycleStart;
  
  console.log(`[VTS][Cycle ${cycleCount}] Ideal Pool: ${pairs.length} | Regime Dist: TREND=${regimeDistribution.TREND_FRIENDLY_STABLE}, RANGE=${regimeDistribution.RANGE_BOUND_STABLE}, HIVOL=${regimeDistribution.HIGH_VOLATILITY_UNSTABLE}`);
  console.log(`[VTS][Cycle ${cycleCount}] Executing ${simulatedCount} signals across ${Object.keys(signalTypeDistribution).length} signal types`);
  console.log(`[VTS][Cycle ${cycleCount}] Completed: ${simulatedCount} trades simulated | Avg finalScore=${avgFinalScore.toFixed(2)}`);
  
  // Batch 22 HF3: Record unique duplicate combos count
  vtsEvalCounters.nullReasons.uniqueDuplicateCombos = blockedDupCombos.size;
  if (blockedDupCombos.size > 0) {
    const avgAttempts = vtsEvalCounters.nullReasons.duplicatePosition / blockedDupCombos.size;
    console.log(`[22HF3][DUP_STATS] ${vtsEvalCounters.nullReasons.duplicatePosition} dup events from ${blockedDupCombos.size} unique combos (avg ${avgAttempts.toFixed(1)} attempts/combo): ${Array.from(blockedDupCombos).slice(0, 5).join(', ')}${blockedDupCombos.size > 5 ? '...' : ''}`);
  }

  // Batch 19I: Store VTS evaluation diagnostics
  const evalSnapshot = { ...vtsEvalCounters, timestamp: Date.now() };
  vtsEvalHistory.push(evalSnapshot);
  // Memory audit: prune on write (not just on read via getVTSEvalRolling24h)
  const evalCutoff = Date.now() - VTS_EVAL_ROLLING_WINDOW_MS;
  vtsEvalHistory = vtsEvalHistory.filter(s => s.timestamp > evalCutoff);
  persistVtsEvalSnapshot(evalSnapshot); // Batch 22 HF7
  console.log(`[19I][VTS_EVAL] quant=${vtsEvalCounters.quantPairsEvaluated} pattern=${vtsEvalCounters.patternPairsEvaluated} noDetect=${vtsEvalCounters.patternNoDetection} detected=${vtsEvalCounters.patternDetected} stratNulls=${vtsEvalCounters.quantStrategyNulls} signals=${vtsEvalCounters.signalsGenerated}`);
  // Batch 51: Log pair-pool evaluations for reconciliation tracing
  // Batch 52: Full reconciliation trace
  const totalSkips = (vtsEvalCounters.pairsSkippedNoPrice ?? 0) + (vtsEvalCounters.pairsSkippedInsufficientOHLC ?? 0) + (vtsEvalCounters.nullReasons.maxOpenTrades ?? 0);
  const totalEvaluated = vtsEvalCounters.quantPairsEvaluated + vtsEvalCounters.patternPairsEvaluated;
  console.log(`[52][RECONCILE] Loop entries: ${pairs.length} | Evaluated: ${totalEvaluated} (quant=${vtsEvalCounters.quantPairsEvaluated} pattern=${vtsEvalCounters.patternPairsEvaluated}) | Skipped: ${totalSkips} (noPrice=${vtsEvalCounters.pairsSkippedNoPrice ?? 0} ohlc=${vtsEvalCounters.pairsSkippedInsufficientOHLC ?? 0} maxTrades=${vtsEvalCounters.nullReasons.maxOpenTrades ?? 0}) | Unaccounted: ${pairs.length - totalEvaluated - totalSkips}`);
  console.log(`[51][PAIR_POOL] quantPairPool=${vtsEvalCounters.quantPairPoolEvaluations ?? 0} patternPairPool=${vtsEvalCounters.patternPairPoolEvaluations ?? 0} total=${(vtsEvalCounters.quantPairPoolEvaluations ?? 0) + (vtsEvalCounters.patternPairPoolEvaluations ?? 0)} | skippedNoPrice=${vtsEvalCounters.pairsSkippedNoPrice ?? 0} skippedOHLC=${vtsEvalCounters.pairsSkippedInsufficientOHLC ?? 0} familyMismatch=${vtsEvalCounters.nullReasons.familyFilterMismatch ?? 0}`);
  console.log(`[21][VTS_EVAL] totalStratEvals=${vtsEvalCounters.totalStrategyEvaluations} nullReasons: conditions=${vtsEvalCounters.nullReasons.conditionsNotMet} netEV=${vtsEvalCounters.rejectedReasons?.netEvBelowFloor ?? 0} adx=${vtsEvalCounters.nullReasons.adxGuard} dup=${vtsEvalCounters.nullReasons.duplicatePosition} maxTrades=${vtsEvalCounters.nullReasons.maxOpenTrades} noRegimeStrats=${vtsEvalCounters.nullReasons.regimeNoStrategies}`);

  // Batch 21: DI distribution logging — capture actual DI values for threshold calibration
  for (const pair of pairs) {
    if (pair.di !== undefined) {
      console.log(`[21][DI_DIST] ${pair.symbol} DI=${pair.di.toFixed(2)} pool=${pair.sourcePool ?? 'quant'}`);
    }
  }

  return {
    cycleId: cycleCount,
    pairsEvaluated: pairs.length,
    signalsGenerated: simulatedCount,  // Batch 21: renamed from tradesSimulated
    avgFinalScore,
    regimeDistribution,
    signalTypeDistribution,
    strategiesExecuted: Array.from(strategiesExecuted),
    cycleDurationMs,
    timestamp: Date.now()
  };
}

export async function startAutonomousSimulation(): Promise<{ success: boolean; message: string }> {
  if (isAutonomousRunning) {
    return { success: true, message: 'Autonomous simulation already running' };
  }
  
  // ITEM-4 O1 (2026-06-09): the tradingActive start-refusal guard is REMOVED.
  // VTS starts regardless of paper/live state (standalone always-on producer).

  await loadVTSConfig();
  
  if (!isInitialized) {
    await initVTSRunner();
  }
  
  sessionStartTime = Date.now();
  phase10SessionStartTime = Date.now();
  vtsCycleOverlapSkips = 0; // ITEM-4 step 2: clean per-session O6 numbers
  vtsService.resetSessionMetrics();

  console.log(`[11.0E.1][VTS] Starting Phase-10 autonomous simulation (interval: ${vtsConfig.simulationIntervalSec}s, pairs: ${vtsConfig.pairsPerCycle})`);

  // Batch 52 Fix 16B: Run first cycle BEFORE setting isAutonomousRunning flag.
  // Previously the flag was set before the cycle, so if the first cycle crashed,
  // the flag stayed true and all subsequent startAutonomousSimulation() calls
  // returned "already running" — making the Fix 15 fallback a no-op.
  try {
    await runPhase10SimulationCycle();
  } catch (firstCycleError) {
    console.error('[11.0E.1][VTS] First simulation cycle failed:', firstCycleError);
    return { success: false, message: `First cycle failed: ${firstCycleError}` };
  }

  isAutonomousRunning = true;

  autonomousLoopInterval = setInterval(async () => {
    // ITEM-4 O1 (2026-06-09): the tradingActive self-teardown is REMOVED — VTS
    // never stops because paper/live turned on. LIFECYCLE GUARD instead:
    // (a) re-entrancy — a tick that fires after stopAutonomousSimulation()
    //     mid-flight is a no-op (interval cleared, belt-and-suspenders);
    // (b) overlap — if the previous cycle is still running (long cycle vs the
    //     interval, or event-loop pressure under concurrent producers), skip
    //     this tick rather than stacking cycles. Skips are logged — a growing
    //     skip count is exactly the O6 throughput-study starvation signal.
    if (!isAutonomousRunning) return;
    if (vtsCycleInFlight) {
      vtsCycleOverlapSkips++;
      console.warn(`[ITEM4][VTS] Cycle overlap — previous cycle still running; tick skipped (total skips: ${vtsCycleOverlapSkips})`);
      return;
    }
    vtsCycleInFlight = true;
    try {
      await runPhase10SimulationCycle();
    } catch (err) {
      // ITEM-4 O1 containment (Langston Step-4 required revision): an uncaught
      // cycle throw must NOT escape the async interval callback — post-O1 the
      // VTS shares the process with live trading paths, and an unhandled
      // rejection would crash the process with open positions (Node >=15
      // default). Contained + logged; the next tick proceeds normally.
      console.error('[ITEM4][VTS] Cycle error (contained):', err);
    } finally {
      vtsCycleInFlight = false;
    }
  }, vtsConfig.simulationIntervalSec * 1000);

  return { success: true, message: `Phase-10 autonomous simulation started (${vtsConfig.pairsPerCycle} pairs every ${vtsConfig.simulationIntervalSec}s)` };
}

export function stopAutonomousSimulation(): void {
  if (autonomousLoopInterval) {
    clearInterval(autonomousLoopInterval);
    autonomousLoopInterval = null;
  }
  isAutonomousRunning = false;
  console.log('[11.0E.1][VTS] Autonomous simulation stopped');
}

export function isAutonomousSimulationRunning(): boolean {
  return isAutonomousRunning;
}

export function getAutonomousSessionInfo(): {
  isRunning: boolean;
  sessionStartTime: number | null;
  sessionDurationMs: number;
  config: VTSConfig;
  cycleCount: number;
  tradesThisSession: number;
  cycleOverlapSkips: number;
} {
  return {
    isRunning: isAutonomousRunning,
    // ITEM-4 step 2 (chunk 7): O6 starvation signal exposed for the throughput study
    cycleOverlapSkips: vtsCycleOverlapSkips,
    sessionStartTime,
    sessionDurationMs: sessionStartTime ? Date.now() - sessionStartTime : 0,
    config: vtsConfig,
    cycleCount,
    tradesThisSession: phase10SessionTrades.length
  };
}

export async function initVTSRunner(): Promise<void> {
  if (isInitialized) return;
  
  try {
    calibration = await loadCalibration();
    await loadVTSConfig();
    vtsService.start();
    isInitialized = true;
    patternRecognitionWarmedUp = true;
    console.log('[11.0E.1][VTS_RUNNER] INIT_OK - Phase-10 autonomous mode ready');
  } catch (error) {
    console.error('[11.0E.1][VTS_RUNNER] Init failed:', error);
  }
}

export async function captureSignalForVTS(
  symbol: string,
  entryPrice: number,
  takeProfit: number,
  stopLoss: number,
  predictedProfit: number,
  strategy: string,
  spread: number = 0.001
): Promise<void> {
  console.warn('[11.0E.1][VTS] DEPRECATED: captureSignalForVTS called - use autonomous simulation instead');
}

export function updateVTSPrice(symbol: string, price: number): void {
  if (isInitialized) {
    vtsService.updateMarketPrice(symbol, price);
  }
}

export async function getCalibratedProfit(predictedProfit: number): Promise<number> {
  if (!calibration) {
    calibration = await loadCalibration();
  }
  return applyCalibration(predictedProfit, calibration);
}

export async function refreshCalibration(): Promise<CalibrationCoefficients> {
  calibration = await loadCalibration();
  return calibration;
}

export function getVTSStats() {
  return vtsService.getStats();
}

export function stopVTSRunner(): void {
  stopAutonomousSimulation();
  vtsService.stop();
  isInitialized = false;
  console.log('[11.0E.1][VTS_RUNNER] Stopped');
}

export async function generateValidationReport(): Promise<{
  timestamp: string;
  mode: string;
  tradingActive: boolean;
  simulatedTradesThisSession: number;
  calibrationFileExists: boolean;
  sessionDurationMs: number;
  config: VTSConfig;
  stats: any;
  strategyStats: any;
  phase10Trades: number;
}> {
  const stats = vtsService.getStats();
  const strategyStats = vtsService.getStrategyStats();
  const sessionMetrics = vtsService.getSessionMetrics();
  const config = await getSystemConfig();
  
  let calibrationExists = false;
  try {
    await fs.access(path.join(process.cwd(), 'data', 'vts_calibration.json'));
    calibrationExists = true;
  } catch {}
  
  const report = {
    timestamp: new Date().toISOString(),
    mode: 'phase10_simulator',
    tradingActive: config.tradingActive ?? false,
    simulatedTradesThisSession: sessionMetrics.simulatedTradesThisSession,
    calibrationFileExists: calibrationExists,
    sessionDurationMs: sessionStartTime ? Date.now() - sessionStartTime : 0,
    config: vtsConfig,
    stats,
    strategyStats,
    phase10Trades: phase10SessionTrades.length
  };
  
  const reportsDir = path.join(process.cwd(), 'reports');
  await fs.mkdir(reportsDir, { recursive: true });
  
  const reportPath = path.join(reportsDir, `VTS_Phase10_Validation_${Date.now()}.json`);
  await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(`[11.0E.1][VTS] Validation report saved: ${reportPath}`);
  
  return report;
}

export async function startM5CValidationSession(durationMinutes: number = 60): Promise<{ success: boolean; message: string; sessionId: string }> {
  const sessionId = `vts_p10_${Date.now()}`;
  
  resetPhase10Session();
  phase10SessionStartTime = Date.now();
  
  try {
    await computeStrategyWeights();
    await computeExposureBias();
  } catch (err) {
    console.warn('[11.0E.1][VTS] Failed to compute weights/bias, using defaults:', err);
  }
  
  console.log(`[11.0E.1][VTS] Starting Phase-10 validation session ${sessionId} for ${durationMinutes} minutes`);
  
  const result = await startAutonomousSimulation();
  if (!result.success) {
    return { success: false, message: result.message, sessionId };
  }
  
  setTimeout(async () => {
    console.log(`[11.0E.1][VTS] Session ${sessionId} duration reached - saving ${phase10SessionTrades.length} trades`);
    await savePhase10SessionTrades(sessionId);
    stopAutonomousSimulation();
    
    const paperTrades = getPaperSessionTrades();
    if (paperTrades.length > 0) {
      console.log(`[11.0E.1][AUTO] Saving ${paperTrades.length} paper trades`);
      await savePaperSessionTrades(sessionId);
    }
    
    console.log(`[11.0E.1][AUTO] Running comparison audit`);
    try {
      const comparisonReport = await compareLatestSessions();
      if (comparisonReport) {
        const reportsDir = path.join(process.cwd(), 'reports');
        await fs.mkdir(reportsDir, { recursive: true });
        const combinedReportPath = path.join(reportsDir, `VTS_Phase10_Comparison_${Date.now()}.json`);
        await fs.writeFile(combinedReportPath, JSON.stringify(comparisonReport, null, 2));
        console.log(`[11.0E.1][AUTO] Combined audit report saved: ${combinedReportPath}`);
        console.log(`[11.0E.1][AUTO] Validation result: matchRate=${comparisonReport.matchRate}, calibrationError=${comparisonReport.calibrationError}, validationPassed=${comparisonReport.validationPassed}`);
      } else {
        console.log(`[11.0E.1][AUTO] Comparison skipped - missing VTS or paper trades files`);
      }
    } catch (compErr) {
      console.error(`[11.0E.1][AUTO] Comparison audit failed:`, compErr);
    }
  }, durationMinutes * 60 * 1000);
  
  return { success: true, message: `Phase-10 validation session started for ${durationMinutes} minutes`, sessionId };
}

export async function savePhase10SessionTrades(sessionId?: string): Promise<string> {
  const dataDir = path.join(process.cwd(), 'data');
  await fs.mkdir(dataDir, { recursive: true });
  
  const timestamp = sessionId || Date.now().toString();
  const filePath = path.join(dataDir, `vts_phase10_trades_${timestamp}.json`);
  
  const sessionData = {
    sessionId: timestamp,
    schemaVersion: 'v1.6.6',
    directive: '11.0E.1',
    startTime: phase10SessionStartTime ? new Date(phase10SessionStartTime).toISOString() : null,
    endTime: new Date().toISOString(),
    durationMinutes: phase10SessionStartTime ? Math.round((Date.now() - phase10SessionStartTime) / 60000) : 0,
    tradeCount: phase10SessionTrades.length,
    trades: phase10SessionTrades
  };
  
  await fs.writeFile(filePath, JSON.stringify(sessionData, null, 2));
  console.log(`[11.0E.1][VTS] Saved ${phase10SessionTrades.length} Phase-10 trades to ${filePath}`);
  
  return filePath;
}

export function getPhase10SessionTrades(): Phase10TradeRecord[] {
  return [...phase10SessionTrades];
}

export function addPhase10TradeRecord(trade: Phase10TradeRecord): void {
  phase10SessionTrades.push(trade);
}

export function resetPhase10Session(): void {
  phase10SessionTrades = [];
  phase10SessionStartTime = null;
  cycleCount = 0;
}

export async function getLatestVTSTradesFile(): Promise<string | null> {
  const dataDir = path.join(process.cwd(), 'data');
  try {
    const files = await fs.readdir(dataDir);
    const vtsFiles = files.filter(f => (f.startsWith('vts_trades_') || f.startsWith('vts_phase10_trades_')) && f.endsWith('.json'));
    if (vtsFiles.length === 0) return null;
    
    vtsFiles.sort().reverse();
    return path.join(dataDir, vtsFiles[0]);
  } catch {
    return null;
  }
}

export function getM5CSessionTrades(): Phase10TradeRecord[] {
  return getPhase10SessionTrades();
}

export function addM5CTradeRecord(trade: any): void {
  if (trade.regime && trade.signalType) {
    phase10SessionTrades.push(trade);
  }
}

export function resetM5CSession(): void {
  resetPhase10Session();
}

export async function saveM5CSessionTrades(sessionId?: string): Promise<string> {
  return savePhase10SessionTrades(sessionId);
}

/**
 * Directive 11.6E: Get all open virtual trades with full data for ML dashboard
 * Directive 11.6H: Added dollarValue and quantity fields
 */
export async function getOpenVirtualTradesForML(): Promise<Array<{
  symbol: string;
  // B69.1 (2026-05-04): asset class surfaced on Open Simulated Trades UI.
  // VTS today handles crypto_spot exclusively; hardcoded here to match the
  // existing trade-open insert site convention (vts-runner:~1895). When VTS
  // expands to cover other asset classes, both sites update together.
  assetClass: string;
  regime: string;
  strategy: string;
  signalType: string;
  patternType: string | null;
  pool: string;
  sourcePool: string;
  dollarValue: number;    // Directive 11.6H: Fixed USD exposure
  quantity: number;       // Directive 11.6H: Variable coin units
  entryPrice: number;
  exitPrice: null;
  target: number;
  stopLoss: number;
  currentPrice: number | null;
  distanceToTarget: string;
  distanceToStop: string;
  grossProfitValue: number;
  grossProfitPercent: string;
  costs: number;
  netProfitValue: number;
  netProfitPercent: string;
  finalScore: number;
  hybridScore: number;
  expectedEdge: number;
  regimeWeight: number;
  entryTime: string;
  durationOpenMinutes: number;
  globalRegime: string | null;
  pairFriction: number | null;
  globalFriction: number | null;
  pairDirectionalBias: string | null;
  globalDirectionalBias: string | null;
  // B61 (2026-04-15): numeric DBS scores alongside categories
  pairDirectionalBiasScore: number | null;
  globalDirectionalBiasScore: number | null;
  // B.2.UI (2026-06-02): entry-liquidity for the "Volume / Order Book" column.
  entryLiquidityValue?: number;
  entryLiquidityKind?: 'depth_usd' | 'volume_qty';
  // B65.2 (2026-04-23): trailing-engine state surfaced to the Open
  // Simulated Trades UI. tradeMode distinguishes TARGET (still aiming for
  // original target price) from TRAILING_TAKE (hit target, now in moonbag
  // mode trailing for additional upside). breakEvenLatched = true once
  // price gained 1×ATR and the stop ratcheted to net-breakeven (trade is
  // protected from becoming a loser). targetLatched = true once target
  // was reached (equivalent to tradeMode === 'TRAILING_TAKE'). The current
  // engine-tracked stop is also surfaced so the UI reflects ratcheted
  // stop moves, not just the original entry-time stop.
  tradeMode: 'TARGET' | 'TRAILING_TAKE';
  breakEvenLatched: boolean;
  targetLatched: boolean;
  engineStopPrice: number | null;
  // B65.4: live ladder rung count (0 = no targets hit; 1+ = N target hits in moonbag mode).
  // Surfaces a "rung climb count" diagnostic in the Open Simulated Trades UI.
  ladderRungsHit: number;
  // B65.4.2 (2026-04-28): ladder mechanics observability for the Open
  // Simulated Trades UI / CSV export. originalStopPrice always present
  // (captured at trade open). latchTriggerPrice null until target latches.
  // rungTargetHistory empty array until first ratchet event.
  originalStopPrice: number | null;
  latchTriggerPrice: number | null;
  rungTargetHistory: number[] | null;
  // P19-B7.2b (OBJ-B): the maker/taker entry fee-mode + per-side rate the entry
  // opened on, surfaced to the Open Simulated Trades (VTS) UI fee-mode column.
  // NULL for pre-B7.2b trades (UI renders an em-dash). Entry-leg only.
  chosenEntryMode: 'taker' | 'maker' | null;
  entryFillPolicy: FillPolicy | null;
  entryFeeRate: number | null;
  // P19-B7.2c: 'pending' = a resting maker order (PENDING badge); mtTwin/mtPairId =
  // the tagged non-chosen twin (the "chosen"/"twin" line under Entry Fee Mode).
  state: string;
  makerPlacedAt: number | null;
  mtTwin: boolean;
  mtPairId: string | null;
}>> {
  const now = Date.now();
  const trades: Array<any> = [];

  // B65.2 (2026-04-23): read trailing-engine state once per call so the UI
  // sees the current mode + latch flags + ratcheted stop for every trade.
  // Imported at module-load (see top of file): getTECState.

  // B-NEW-25 (Kyle directive 2026-05-13): asset-class-aware price routing for
  // the UI serializer. Pre-B-NEW-25, every trade read from priceCache (which
  // only has crypto prices via Kraken REST/WS). xstock trades got
  // priceCache.get() === undefined → priceIsFresh = false → currentPrice = null
  // → UI rendered "Stale" badge with placeholder values. Mirrors the same
  // dispatch pattern the exit-cycle uses (resolveOpenVirtualTrades B79.0m.b2
  // xstock leg). Batch-fetch all xstock open-trade prices once per call from
  // xstock_spot_ticker_snap; reuse the priceCache path for crypto trades.
  const xstockSymbolsForUi = new Set<string>();
  for (const trade of openVirtualTrades.values()) {
    if (trade.assetClass === 'xstock_spot') xstockSymbolsForUi.add(trade.symbol);
  }
  const xstockPriceMapUi = new Map<string, number>();
  if (xstockSymbolsForUi.size > 0) {
    try {
      const xstockListSql = Array.from(xstockSymbolsForUi)
        .map((s) => `'${s.replace(/'/g, "''")}'`)
        .join(',');
      const result: any = await db.execute(sql.raw(`
        SELECT DISTINCT ON (symbol)
          symbol::text AS symbol,
          last::text AS price,
          captured_at
        FROM xstock_spot_ticker_snap
        WHERE captured_at > NOW() - INTERVAL '5 minutes'
          AND symbol IN (${xstockListSql})
        ORDER BY symbol, captured_at DESC
      `));
      const rows = (result as any).rows ?? result;
      if (Array.isArray(rows)) {
        for (const r of rows as Array<{ symbol: string; price: string }>) {
          const p = parseFloat(r.price);
          if (Number.isFinite(p) && p > 0) {
            xstockPriceMapUi.set(r.symbol, p);
          }
        }
      }
    } catch (err) {
      console.error(`[B-NEW-25][UI_XSTOCK_PRICE_FETCH] failed for ${xstockSymbolsForUi.size} symbols:`, err instanceof Error ? err.message : err);
    }
  }

  for (const [tradeId, trade] of openVirtualTrades) {
    let currentPrice: number | null = null;
    if (trade.assetClass === 'xstock_spot') {
      const p = xstockPriceMapUi.get(trade.symbol);
      currentPrice = p !== undefined ? p : null;
    } else {
      const cachedPrice = priceCache.get(trade.symbol, 'crypto_spot');
      const priceIsFresh = cachedPrice && (Date.now() - cachedPrice.lastUpdatedAt < 120000);
      currentPrice = priceIsFresh ? cachedPrice.price : null;
    }
    
    const priceForCalc = currentPrice ?? trade.entryPrice;
    
    const distanceToTarget = trade.takeProfit > 0 
      ? ((trade.takeProfit - priceForCalc) / priceForCalc * 100).toFixed(2) + '%'
      : 'N/A';
    const distanceToStop = trade.stopLoss > 0 
      ? ((trade.stopLoss - priceForCalc) / priceForCalc * 100).toFixed(2) + '%'
      : 'N/A';
    
    // Directive 11.6H: Use quantity for P/L calculations, with fallback for legacy trades
    // For legacy trades without dollarValue/quantity: positionSize represents USD, so divide by entryPrice to get units
    const tradeDollarValue = trade.dollarValue ?? trade.positionSize;
    const tradeQuantity = trade.quantity ?? (tradeDollarValue / trade.entryPrice);
    
    const grossProfitValue = currentPrice !== null 
      ? (currentPrice - trade.entryPrice) * tradeQuantity 
      : 0;
    const grossProfitPercent = currentPrice !== null 
      ? ((currentPrice - trade.entryPrice) / trade.entryPrice * 100).toFixed(2) 
      : '0.00';
    // Fix: Convert frictionCost (percentage) to dollar amount
    const costsDollar = tradeDollarValue * trade.frictionCost;
    const netProfitValue = currentPrice !== null 
      ? grossProfitValue - costsDollar 
      : 0;
    const netProfitPercent = currentPrice !== null 
      ? (tradeDollarValue > 0 ? (netProfitValue / tradeDollarValue * 100).toFixed(2) : '0.00')
      : '0.00';
    
    const durationMs = now - trade.openedAt;
    const durationMinutes = Math.floor(durationMs / 60000);
    
    trades.push({
      symbol: trade.symbol,
      // B79.TEC (2026-05-08): read from trade record; was hardcoded 'crypto_spot'.
      // VTS now handles multi-asset-class trades; the hardcoded literal would
      // misclassify xstock_spot / crypto_perp Open Simulated Trades on the UI.
      assetClass: trade.assetClass,
      // B.2.UI (2026-06-02): entry-liquidity snapshot for the "Volume / Order Book" column.
      entryLiquidityValue: trade.entryLiquidityValue,
      entryLiquidityKind: trade.entryLiquidityKind,
      regime: trade.regime,
      strategy: trade.strategy,
      signalType: trade.signalType,
      patternType: trade.patternType || null,
      pool: trade.pool.toUpperCase(),
      sourcePool: trade.sourcePool || ("unknown" as string),
      // P19-B7.2b (OBJ-B): maker/taker entry fee-mode for the fee-mode column.
      chosenEntryMode: trade.chosenEntryMode ?? null,
      entryFillPolicy: trade.entryFillPolicy ?? null,
      entryFeeRate: trade.entryFeeRate ?? null,
      // P19-B7.2c: PENDING badge + chosen/twin line.
      state: trade.state ?? 'open',
      makerPlacedAt: trade.makerPlacedAt ?? null,
      mtTwin: trade.mtTwin === true,
      mtPairId: trade.mtPairId ?? null,
      dollarValue: parseFloat(tradeDollarValue.toFixed(2)),  // Directive 11.6H: Fixed USD exposure
      quantity: parseFloat(tradeQuantity.toFixed(6)),        // Directive 11.6H: Variable coin units
      entryPrice: trade.entryPrice,
      exitPrice: null,
      target: trade.takeProfit,
      stopLoss: trade.stopLoss,
      currentPrice,
      distanceToTarget: (parseFloat(distanceToTarget) >= 0 ? '+' : '') + distanceToTarget,
      distanceToStop,
      grossProfitValue: parseFloat(grossProfitValue.toFixed(2)),
      grossProfitPercent: (parseFloat(grossProfitPercent) >= 0 ? '+' : '') + grossProfitPercent + '%',
      costs: parseFloat(costsDollar.toFixed(4)),
      // P19-B8.7 Step-9: cost 5-col split, derived from the captured friction
      // COMPONENTS (never back-derived from the blend), so the four columns sum
      // to `costs`. The spread share per slip leg follows the per-leg rule
      // (`vtsSpreadShareByLeg`, `8a-P4c` 3a-ii). Rows opened before the
      // components were captured render em-dashes.
      ...(() => {
        const _f = trade.costFeeFraction, _s = trade.costSlippageFraction, _sp = trade.costSpreadFraction;
        if (typeof _f !== 'number' || typeof _s !== 'number' || typeof _sp !== 'number'
            || !isFinite(_f) || !isFinite(_s) || !isFinite(_sp)) {
          return { costEntryFee: null, costEntrySlippage: null, costExitFee: null, costExitSlippage: null };
        }
        // `8a-P4c` 3a-ii (FINDING-1): the spread goes to a leg only where the per-leg rule charged it — an OPEN row's
        // `costs` is the open-time estimate (exit assumed on its side). A legacy row keeps ½ + ½.
        const _sh = vtsSpreadShareByLeg(trade, false);
        const _sl = vtsSlippageShareByLeg(trade, false); // KD-19 P6: an OPEN row's estimate keeps the allowance on both legs
        const _fee = vtsFeeByLeg(trade) as { entry: number; exit: number }; // finite _f checked above ⇒ never null here
        return {
          costEntryFee: parseFloat((tradeDollarValue * _fee.entry).toFixed(4)), // the leg's own fee (r2 FINDING-1)
          costEntrySlippage: parseFloat((tradeDollarValue * (_s * _sl.entry + _sp * _sh.entry)).toFixed(4)),
          costExitFee: parseFloat((tradeDollarValue * _fee.exit).toFixed(4)),
          costExitSlippage: parseFloat((tradeDollarValue * (_s * _sl.exit + _sp * _sh.exit)).toFixed(4)),
        };
      })(),
      netProfitValue: parseFloat(netProfitValue.toFixed(2)),
      netProfitPercent: (parseFloat(netProfitPercent) >= 0 ? '+' : '') + netProfitPercent + '%',
      // Batch 47f15: Compute ranking score for display (same formula as RTB queue)
      // #558 A3: computeRankingScore no longer takes the retired finalScore quality arg or the
      // declared-never-wired contextBonus arg (#217) — both removed from the fn + weights (§15).
      // Now return − friction on the renormalized per-family weights.
      rankingScore: computeRankingScore(
        normalizeNetReturn(trade.expectedEdge ?? 0),
        trade.frictionCost ?? 0,
        trade.signalType ?? 'QUANT'
      ),
      finalScore: trade.finalScore ?? 0, // #558 A2: coalesce (field now optional/unwritten)
      hybridScore: trade.hybridScore,
      expectedEdge: trade.expectedEdge ?? trade.predictiveConfidence ?? 0, // Batch 45: Use actual computed edge, not default 0.5
      regimeWeight: trade.regimeWeight,
      entryTime: new Date(trade.openedAt).toISOString(),
      durationOpenMinutes: durationMinutes,
      globalRegime: trade.globalRegime || null,
      pairFriction: trade.pairFriction ?? null,
      globalFriction: trade.globalFriction ?? null,
      pairDirectionalBias: trade.pairDirectionalBias || null,
      globalDirectionalBias: trade.globalDirectionalBias || null,
      // B61 (2026-04-15): numeric DBS scores alongside categories
      pairDirectionalBiasScore: trade.pairDirectionalBiasScore ?? null,
      globalDirectionalBiasScore: trade.globalDirectionalBiasScore ?? null,
      // B65.2 (2026-04-23): trailing-engine state for the Open Simulated
      // Trades UI. tradeMode flips to TRAILING_TAKE on target hit for
      // qualifying strategies; breakEvenLatched fires at 1×ATR gain.
      // engineStopPrice is the engine's ratcheted stop (may be higher
      // than the original trade.stopLoss once the engine has moved it).
      ...(() => {
        // B80 (2026-05-13): per-trade keying — look up engine state by tradeId.
        const ts = getTECState(tradeId);
        return {
          tradeMode: (ts?.tradeMode ?? 'TARGET') as 'TARGET' | 'TRAILING_TAKE',
          breakEvenLatched: ts?.breakEvenLatched ?? false,
          targetLatched: ts?.targetLatched ?? false,
          engineStopPrice: ts?.currentStopPrice ?? null,
          ladderRungsHit: ts?.ladderRung ?? 0, // B65.4
          // B65.4.2: ladder mechanics observability — read directly from
          // engine state, not from trade.* fields, so we get the freshest
          // values regardless of how recently the writeback ran.
          originalStopPrice: ts?.originalStopPrice ?? trade.originalStopPrice ?? null,
          latchTriggerPrice: ts?.latchTriggerPrice ?? trade.latchTriggerPrice ?? null,
          rungTargetHistory: ts?.rungTargetHistory ?? trade.rungTargetHistory ?? null,
        };
      })(),
      // B67.3 (2026-04-29): per-underlying-cap A/B cohort hash — DATA ONLY since 2026-09-30 (B-SIZING-DEC-RESTORE 2e retired the split; nothing branches on it)
      pairIdHash: trade.pairIdHash ?? null,
      // B67.2.1 (2026-04-29): regime confidence + phase persisted
      // at trade-open. Surfaced on the open-trades UI so daily monitoring can see
      // per-trade modulation values in real time.
      regimeConfidenceRaw: trade.regimeConfidenceRaw ?? null,
      phase: trade.phase ?? null,
      phaseAgeSeconds: trade.phaseAgeSeconds ?? null,
      strategyPhaseWeight: trade.strategyPhaseWeight ?? null,
      regimeConfidenceModulated: trade.regimeConfidenceModulated ?? null,
    });
  }

  return trades.sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
}

// Batch 19G Fix 5: VTS_HYBRID_COMPATIBILITY and findVTSHybridMatch removed —
// now imported from shared hybrid-compatibility-registry.ts (single source of truth)
