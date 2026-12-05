/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Phase 13/14 — Market Context Engine (MCE)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Centralized market context computation service. Receives OHLC data from callers
 * (signal-orchestrator, vts-runner) and computes all indicators + regime + directional
 * bias in a single pass per symbol, eliminating duplicate VWAP/SMA computation.
 *
 * MCE does NOT:
 *   - Fetch OHLC data (callers provide it)
 *   - Generate signals (that's strategy-engine's job)
 *   - Add new math beyond regime + indicators + directional bias
 *   - Compute strategy weights or exposure/risk multipliers
 *
 * MCE DOES:
 *   - Compute VWAP, SMA, ATR from provided OHLC
 *   - Call calculatePairRegime() for regime + volatility/momentum/ADX
 *   - Compute Directional Bias Score (Phase 14)
 *   - Look up regimeWeight and allowedStrategies from canonical maps
 *   - Cache results per symbol for the current cycle
 *
 * Phase 14 additions:
 *   - Directional Bias Score (DBS) computed per symbol
 *   - computeGlobalBias() for global directional bias
 *   - Regime names updated to Phase 14 canonical names
 *
 * Addresses: RISK-002 (OHLC Indicator Computation Duplication)
 * Singleton: getMarketContextEngine() / initMarketContextEngine()
 *
 * DO NOT MODIFY without architectural review.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import type {
  MarketContext,
  MarketIndicators,
  RegimeContext,
  MCEConfig,
  MacroContext,
} from '../types/market-context.js';
// B79.0n.MCE: AssetClass type for the REQUIRED-assetClass refactor of
// computeContext + getCachedContext.
import type { AssetClass } from '../../shared/asset-classes.js';
// B-SYMBOL-CLASS-IDENTITY P7: the per-instrument context cache is keyed by the ONE
// instrument key (asset class, symbol) from the shared key module; the class filter
// and the symbol read back from a key both go through its inverse.
import { assetSymbolKey, parseAssetSymbolKey } from '../markets/asset-symbol-key.js';
// B.4 foundation (2026-06-03): value import for the per-class regime-lookback
// resolution loop (uniform over the active asset classes — no class literals).
import { getActiveAssetClasses } from '../../shared/asset-classes.js';
// B79.0n.CONFIDENCE-CHAIN: per-class refresh enumeration. Today the per-class
// migration seeds only crypto_spot + xstock_spot; perp classes onboard in a
// future batch alongside their config seed migrations. Hardcoded inline to
// avoid silently picking up unseeded classes from ASSET_CLASSES.
import { DEFAULT_MCE_CONFIG } from '../types/market-context.js';
import type { OHLCData, RegimeCalculationResult, RegimeConfig } from '../types/market-regime.types';
import { REGIMES } from '../config/canonical-regime-strategy-map';
import {
  calculatePairRegime,
  getRegimeWeight,
  // B.4 foundation (2026-06-03): crypto regime-lookback seed-parity assertion.
  DEFAULT_REGIME_CONFIG,
} from '../core/metrics/market-regime.js';
import {
  CANONICAL_REGIME_STRATEGY_MAP,
  type CanonicalRegimeType,
} from '../config/canonical-regime-strategy-map.js';
import { computeDirectionalBias } from '../core/metrics/directional-bias.js';
import { atrOrZero } from '../core/calculations/true-range-atr.js';
// B63 Item 16: persistent store + atomic snapshot for global DBS.
// computeGlobalDirectionalBias is now invoked inside directional-bias-store.ts only.
import { directionalBiasStore } from '../core/metrics/directional-bias-store.js';
import type { GlobalDirectionalBias } from '../types/directional-bias.types.js';
// Phase 15b B61: DBS telemetry emitter (observational, feature-flagged)
import { emitMceTelemetry } from './phase15b-dbs-telemetry.js';
// B67.1: macro confidence modifier — feed snapshot + modifier computation.
// MCE reads the snapshot once per cycle (cheap; cached in feed singleton) and
// computes the modifier once, threading it into every per-pair calculatePairRegime
// call in this cycle. Per-pair recomputation NOT done — the modifier is global.
import {
  getLatestMacroSnapshot,
  getLatestMacroBaseline,
} from './external-macro-feed.js';
import {
  computeMacroModifier,
  type MacroModifierConfig,
  type MacroModifierResult,
} from '../core/metrics/macro-modifier.js';
import { getConstant, getCachedConstant, countModuleRowsByAssetClass } from './module-constants-service.js';
// B67.2: phase dimension (EARLY/PRIME/LATE on existing 5 regimes).
// Per-pair age tracked by regimePhaseStore singleton; MCE ticks the store on
// every cycle and computes the phase from age + boundary constants. Phase
// preference application lives in signal-orchestrator + vts-runner via the
// shared applyPhasePreference utility (NOT in MCE — MCE only attaches the
// phase + age fields to RegimeContext for downstream consumers to read).
import {
  regimePhaseStore,
  computePhase,
  type RegimePhase,
} from '../core/metrics/regime-phase.js';
// B67.4 cheap-tier bundle: outcome feedback (B67.4) + regime age (B68.4) +
// Path B sustainability (B68.5). Three new config types resolved on the same
// refresh cadence as macro / phase / regime. See BATCH_67_4_PRE_AUDIT.md §D.4
// for the 6-method split rationale (clean error attribution, fault tolerance).
import {
  outcomeFeedbackStore,
  type OutcomeFeedbackConfig,
} from '../core/metrics/outcome-feedback-store.js';
// B68.2 (2026-05-02): volume regime as second confidence dimension.
// Pure-function module; no persistent state. Config resolved alongside the
// other 6 groups via `refreshVolumeRegimeConfig()`.
import type { VolumeRegimeConfig } from '../core/metrics/volume-regime.js';
// B68.3 (2026-05-02): pair correlation as third orthogonal confidence
// dimension. Pure-function module; no persistent state. BTC reference fetched
// on-demand from ohlcCache at emit hook (not pre-cached in MCE state).
import type { PairCorrelationConfig } from '../core/metrics/pair-correlation.js';
// B68.1 (2026-05-03): multi-timeframe agreement as 7th and final B68.x chain
// modulator. Higher-TF (240-min / 4h) regime classification reuses
// `calculatePairRegime` unchanged. Higher-TF OHLC fetched at emit hook from
// ohlcCache (new cache key `${symbol}_240`). No prefetch into MCE state at v1.
import type { MultiTfAgreementConfig } from '../core/metrics/multi-tf-agreement.js';

/** B68.4 — freshness factor config resolved from `regime_age` module. */
export interface RegimeAgeConfig {
  targetAgeHours: number;
  sensitivity: number;
  factorMin: number;
  factorMax: number;
}

/**
 * B68.5 — Path B gate config resolved from `path_b_sustainability` module.
 * B70.3 (2026-05-05): added `pathBMomentumMin`. The runtime classifier uses
 * the momentum gate. `dbsSlopeMin` retained as legacy field for back-compat
 * with the ablation counterfactual builder (set to 0.0 if not present in DB).
 */
export interface PathBSustainabilityConfig {
  pathBMomentumMin: number;
  dbsSlopeMin: number;
}

/** B68.2 — Re-export so consumers can import VolumeRegimeConfig from MCE
 *  alongside the other config types without crossing module boundaries. */
export type { VolumeRegimeConfig } from '../core/metrics/volume-regime.js';

/** B68.3 — Re-export PairCorrelationConfig same as VolumeRegimeConfig. */
export type { PairCorrelationConfig } from '../core/metrics/pair-correlation.js';

/** B68.1 — Re-export MultiTfAgreementConfig same pattern. */
export type { MultiTfAgreementConfig } from '../core/metrics/multi-tf-agreement.js';

// ─── Cache Entry ─────────────────────────────────────────────────────────────

interface CacheEntry {
  context: MarketContext;
  expiresAt: number;
}

/**
 * B-4.7: minimum unexpired same-class entries before the per-class dominant-
 * regime vote produces a result (matches the pre-existing >=5 MCE-preferred
 * threshold in market-indicators). Below this: null -> CLASS_IDLE semantics.
 */
const MIN_CLASS_VOTE_PAIRS = 5;

// ─── MCE Class ───────────────────────────────────────────────────────────────

/**
 * B62: Minimum fraction of the known universe that must be in cache
 * before computeGlobalBias() will produce a result. Below this,
 * global DBS returns NEUTRAL with pairCount=0 to avoid the
 * partial-membership noise that A.3 identified (50.32% flicker rate
 * from rotating 18/60 pairs). 0.70 = require 70% of peak universe.
 */
// B63 Item 16: legacy coverage gate. Replaced by directionalBiasStore's fixed 20-pair floor.
// Retained for one release as a reference marker in case we need to roll back.
const GLOBAL_DBS_MIN_COVERAGE_PCT_DEPRECATED = 0.70;

// ITEM 4.6-A (2026-06-10): the per-pair MCE regime line (computeContext tail)
// ran ~98 lines/min across the pair universe and was the bulk of a 43GB
// out.log. Default OFF; enable for debugging with MCE_PER_PAIR_LOG=1.
// With the line off, pair_scan_archive row count is the compute-once
// witness (exactly one row per (symbol, cycle)) - stated in
// ITEM_4_PHASE_B_STEPS_4_6_COMPLETION_REPORT.md so audits don't hunt
// for vanished log lines.
const MCE_PER_PAIR_LOG = process.env.MCE_PER_PAIR_LOG === '1';

export class MarketContextEngine {
  /** Keyed by assetSymbolKey(assetClass, symbol) — B-SYMBOL-CLASS-IDENTITY P7. */
  private cache: Map<string, CacheEntry> = new Map();
  private config: MCEConfig;
  private running: boolean = false;
  // Phase 15b B61: monotonic cycle counter for DBS telemetry correlation
  private cycleCounter: number = 0;
  // B62 A.3 fix #2: track the peak number of non-expired cache entries
  // observed, as the "expected universe size" for coverage gating.
  private peakCacheSize: number = 0;

  // ─── B67.1: macro modifier per-cycle cache ────────────────────────────────
  // Macro snapshot + modifier are GLOBAL per cycle (not per-pair). Resolve
  // once per `cacheTTLMs` window and reuse across every per-pair computeContext
  // call within that window. Cache miss → re-resolve from module_constants
  // and recompute modifier. Avoids hammering module_constants on every pair.
  private macroCachedAt: number = 0;
  private macroCachedContext: MacroContext | null = null;
  /**
   * B67.1 legacy: the GLOBAL (crypto_spot) macro modifier config. Held for
   * back-compat callers that read via `getCurrentMacroConfig()` (no arg).
   * B79.0n.CONFIDENCE-CHAIN per-class consumers use `macroConfigByClass`.
   */
  private macroConfigCache: MacroModifierConfig | null = null;
  /**
   * B79.0n.CONFIDENCE-CHAIN — per-class macro config map. Populated by
   * `refreshMacroConfig` via `ASSET_CLASSES` enumeration. Replaced atomically
   * to avoid mid-refresh stale-mix reads (R-11 mitigation). Accessed via
   * `getMacroConfigForClass(assetClass)`.
   */
  private macroConfigByClass: ReadonlyMap<AssetClass, MacroModifierConfig> = new Map();

  // ─── B67.2: phase dimension config cache ──────────────────────────────────
  // Phase boundaries + strategy-phase weights resolved on the same refresh
  // cadence as macro. The 54-cell weights blob is read ONCE per refresh and
  // exposed via getCurrentPhaseWeights() for signal-orchestrator + vts-runner
  // to read at admission time (no per-pair DB hit).
  private phaseEarlyMaxHours: number | null = null;
  private phasePrimeMaxHours: number | null = null;
  private phaseWeights: Record<string, number> | null = null;
  // B79.0n.CONFIDENCE-CHAIN: per-class maps. Legacy globals above hold crypto_spot values.
  private phaseWeightsByClass: ReadonlyMap<AssetClass, Record<string, number>> = new Map();
  private phaseEarlyMaxHoursByClass: ReadonlyMap<AssetClass, number> = new Map();
  private phasePrimeMaxHoursByClass: ReadonlyMap<AssetClass, number> = new Map();

  // ─── B67.3.5: TFS desaturation config ─────────────────────────────────────
  // Five tunable scales for the continuous TFS confidence formula. Resolved
  // alongside macro/phase on each refresh cycle. Null only during cold start.
  // B67.4 cheap-tier bundle (2026-05-01): RegimeConfig now also carries the
  // B68.5 `b68_5DbsSlopeMin` field. The two are populated by SEPARATE refresh
  // sub-methods (`refreshRegimeConfig` + `refreshPathBConfig`) per pre-audit
  // §D.4 — both must succeed before `regimeConfig` is non-null.
  private regimeConfig: RegimeConfig | null = null;
  // B67.3.5 desat scales (5 fields) and B68.5 slope min held privately so
  // a partial refresh failure can keep prior `regimeConfig` while individual
  // groups recover.
  private tfsDesatScales: Pick<
    RegimeConfig,
    'tfsDesatMin' | 'tfsDesatMax' | 'tfsMomentumScale' | 'tfsVolatilityScale' | 'tfsDbsScale'
  > | null = null;
  private pathBSlopeMin: number | null = null;
  // B67.5-prep (2026-05-03): post-composition floor, sourced from
  // module_constants regime_classifier.b67_5_post_composition_floor (regime=*).
  // Resolved alongside the 5 TFS desat scales in refreshRegimeConfig — same
  // module so it folds into the existing call without a 9th sub-method.
  private b67_5PostCompositionFloor: number | null = null;
  // B.4 foundation (2026-06-03; Langston Chunk-B1 review): per-class TIME-
  // ANCHORED regime lookbacks resolved UNIFORMLY from module_constants into a
  // class-keyed map (no `if (assetClass===)` branch, no split-brain). Every
  // active asset class (getActiveAssetClasses) resolves momentum_lookback +
  // adx_period; crypto resolves the `*` seed (30/14) and is PARITY-ASSERTED
  // bit-identical to DEFAULT_REGIME_CONFIG at startup; xStock resolves its
  // override (120/56). A missing seed for any active class hard-fails. null
  // until refreshRegimeConfig runs.
  private regimeLookbacksByClass:
    Map<AssetClass, { momentumLookback: number; adxPeriod: number }> | null = null;

  // ─── B67.4 cheap-tier bundle: 3 new config blocks ────────────────────────
  private outcomeFeedbackConfig: OutcomeFeedbackConfig | null = null;
  private regimeAgeConfig: RegimeAgeConfig | null = null;
  private pathBSustainabilityConfig: PathBSustainabilityConfig | null = null;

  // ─── B68.2: volume regime config block ────────────────────────────────────
  // Pure function over OHLC; no persistent state on the MCE side. Config
  // resolved with the other 6 groups via `refreshVolumeRegimeConfig()`.
  private volumeRegimeConfig: VolumeRegimeConfig | null = null;

  // ─── B68.3: pair correlation config block ─────────────────────────────────
  // Pure function over OHLC + BTC reference. BTC reference fetched at emit
  // hook from ohlcCache (cache read, not network — microsecond latency per
  // Langston cc-inbox #884 D.1). No prefetch into MCE state at v1.
  // Per-class map populated by refreshPairCorrelationConfig, read via getPairCorrelationConfigForClass(assetClass).
  // (The legacy crypto-only field + getCurrentPairCorrelationConfig() were removed by B-XSTOCK-CORRELATION-COLLECT:
  // their only callers were the two `?? getCurrentPairCorrelationConfig()` fallbacks that batch removed.)
  private pairCorrelationConfigByClass: ReadonlyMap<AssetClass, PairCorrelationConfig> = new Map();

  // ─── B68.1: multi-TF agreement config block ──────────────────────────────
  // Pure function over OHLC; higher-TF series fetched at emit hook from
  // ohlcCache (new cache key `${symbol}_240`). No prefetch into MCE state at
  // v1. 7th and final B68.x chain modulator.
  private multiTfAgreementConfig: MultiTfAgreementConfig | null = null;

  /** True until the first successful `refreshAllConfigs()`. Used to enforce
   *  hard-fail-on-startup vs keep-prior-on-subsequent-failure (§D.4). */
  private firstRefreshPending: boolean = true;

  constructor(config: Partial<MCEConfig> = {}) {
    this.config = { ...DEFAULT_MCE_CONFIG, ...config };
    console.log('[Phase14][MCE] Market Context Engine created');
  }

  // ─── Lifecycle ─────────────────────────────────────────────────────────────

  // ─── B67.1: macro context refresh timer ──────────────────────────────────
  private macroRefreshTimer: NodeJS.Timeout | null = null;

  start(): void {
    this.running = true;
    // B67.4 cheap-tier bundle (2026-05-01): orchestrator replaces the prior
    // monolithic refreshMacroContext. First refresh hard-fails on any missing
    // group's constants; subsequent refreshes per-group catch + keep prior.
    // See refreshAllConfigs() + the 6 sub-methods.
    void this.refreshAllConfigs();
    if (this.macroRefreshTimer === null) {
      this.macroRefreshTimer = setInterval(() => {
        void this.refreshAllConfigs();
      }, this.config.cacheTTLMs);
    }
    console.log('[Phase14][MCE] Started');
  }

  stop(): void {
    this.running = false;
    this.cache.clear();
    if (this.macroRefreshTimer !== null) {
      clearInterval(this.macroRefreshTimer);
      this.macroRefreshTimer = null;
    }
    this.macroCachedContext = null;
    this.macroCachedAt = 0;
    this.regimeConfig = null;
    this.tfsDesatScales = null;
    this.pathBSlopeMin = null;
    this.b67_5PostCompositionFloor = null;
    this.outcomeFeedbackConfig = null;
    this.regimeAgeConfig = null;
    this.pathBSustainabilityConfig = null;
    this.volumeRegimeConfig = null;
    this.multiTfAgreementConfig = null;
    this.firstRefreshPending = true;
    console.log('[Phase14][MCE] Stopped, cache cleared');
  }

  /**
   * B67.4 cheap-tier bundle (2026-05-01) — Orchestrator that replaces the
   * prior monolithic `refreshMacroContext`. Per BATCH_67_4_PRE_AUDIT.md §D.4:
   *
   * - **First refresh** (firstRefreshPending=true): any sub-method failure
   *   throws to the caller (via Promise.all rejection). MCE.start() relies on
   *   this — a misconfigured DB at startup must surface immediately.
   * - **Subsequent refreshes**: each sub-method runs in its own try/catch.
   *   On failure the group keeps its prior cached value and logs an error.
   *   One missing constant in B68.5 doesn't take down the entire MCE refresh.
   *
   * Six sub-methods: macro modifier (B67.1), phase (B67.2), regime classifier
   * desat (B67.3.5), outcome feedback (B67.4), regime age (B68.4), Path B
   * sustainability (B68.5). Each is independently unit-testable.
   */
  private async refreshAllConfigs(): Promise<void> {
    if (this.firstRefreshPending) {
      // First refresh: log + retry on failure (same shape as the legacy
      // refreshMacroContext catch). Sub-methods still throw with explicit
      // migration hints so the failure is attributable, but we don't crash
      // the process — the timer keeps retrying every cacheTTLMs and the
      // firstRefreshPending guard remains true until a successful pass.
      // This preserves the §D.4 "no partial config" property without
      // surfacing unhandled rejections from MCE.start()'s void-call.
      try {
        await Promise.all([
          this.refreshMacroConfig(),
          this.refreshPhaseConfig(),
          this.refreshRegimeConfig(),
          this.refreshOutcomeFeedbackConfig(),
          this.refreshRegimeAgeConfig(),
          this.refreshPathBConfig(),
          this.refreshVolumeRegimeConfig(),     // B68.2 (2026-05-02): 7th group
          this.refreshPairCorrelationConfig(),  // B68.3 (2026-05-02): 8th group
          this.refreshMultiTfAgreementConfig(), // B68.1 (2026-05-03): 9th group
        ]);
        this.firstRefreshPending = false;
        this.assembleRegimeConfig();
        console.log('[Phase14][MCE] First refresh complete — all 9 config groups loaded');
        // B79.0n.MCE — verification anchor (Langston Step 2 C5): confirm the
        // per-class `dbs_calculation` rows from the B79.0n.MCE seed migration
        // are physically present post-restart. countModuleRowsByAssetClass
        // counts EXACT asset_class rows (no resolver fall-through), so this
        // log proves the migration applied — not just that the resolver found
        // SOME row. Absence of this line, or crypto/xstock counts of 0, is the
        // Step 8 signal that the migration didn't take.
        void this.logDbsCalculationRowCoverage();
      } catch (err) {
        console.error(
          '[Phase14][MCE] First refresh failed; will retry on next timer tick:',
          err instanceof Error ? err.message : err,
        );
      }
      return;
    }
    // Subsequent refreshes: per-group fault tolerance.
    const groups: Array<{ name: string; fn: () => Promise<void> }> = [
      { name: 'macro_modifier',         fn: () => this.refreshMacroConfig() },
      { name: 'regime_phase',           fn: () => this.refreshPhaseConfig() },
      { name: 'regime_classifier',      fn: () => this.refreshRegimeConfig() },
      { name: 'outcome_feedback',       fn: () => this.refreshOutcomeFeedbackConfig() },
      { name: 'regime_age',             fn: () => this.refreshRegimeAgeConfig() },
      { name: 'path_b_sustainability',  fn: () => this.refreshPathBConfig() },
      { name: 'volume_regime',          fn: () => this.refreshVolumeRegimeConfig() },    // B68.2
      { name: 'pair_correlation',       fn: () => this.refreshPairCorrelationConfig() }, // B68.3
      { name: 'multi_tf_agreement',     fn: () => this.refreshMultiTfAgreementConfig() }, // B68.1
    ];
    await Promise.all(groups.map(async (g) => {
      try {
        await g.fn();
      } catch (err) {
        console.error(
          `[B67/B68][MCE] refresh group "${g.name}" failed; keeping prior cached value:`,
          err instanceof Error ? err.message : err,
        );
      }
    }));
    this.assembleRegimeConfig();
  }

  /**
   * B79.0n.MCE — verification-anchor probe (Langston Step 2 C5). Logs the
   * count of explicit per-asset-class `dbs_calculation` rows so Step 8
   * verification has a positive signal that the seed migration applied.
   * Best-effort: a probe failure logs but does not disrupt MCE startup.
   */
  private async logDbsCalculationRowCoverage(): Promise<void> {
    try {
      const counts = await countModuleRowsByAssetClass('dbs_calculation');
      const cryptoN = counts['crypto_spot'] ?? 0;
      const xstockN = counts['xstock_spot'] ?? 0;
      console.log(
        `[B79.0n.MCE][CACHE_REFRESH] picked up ${cryptoN + xstockN} module_constants rows ` +
        `for asset_class=crypto_spot+xstock_spot (modules: dbs_calculation; ` +
        `crypto_spot=${cryptoN}, xstock_spot=${xstockN})`,
      );
    } catch (err) {
      console.error(
        '[B79.0n.MCE][CACHE_REFRESH] probe failed:',
        err instanceof Error ? err.message : err,
      );
    }
  }

  /** B68.5 + B67.3.5 + B67.5-prep: assemble final RegimeConfig from sub-states. */
  private assembleRegimeConfig(): void {
    if (
      this.tfsDesatScales !== null &&
      this.pathBSlopeMin !== null &&
      this.b67_5PostCompositionFloor !== null
    ) {
      this.regimeConfig = {
        ...this.tfsDesatScales,
        // B70.3 (2026-05-05): pathBSlopeMin is now repurposed to carry the
        // momentum-min value (refreshPathBConfig writes momentumMin into it).
        // The classifier reads `b68_5PathBMomentumMin`. Old `b68_5DbsSlopeMin`
        // field is set for back-compat with ablation counterfactual builder.
        b68_5PathBMomentumMin: this.pathBSlopeMin,
        b68_5DbsSlopeMin: this.pathBSustainabilityConfig?.dbsSlopeMin ?? 0.0,
        b67_5PostCompositionFloor: this.b67_5PostCompositionFloor,
        // B.4 foundation (2026-06-03): CRYPTO / shared-base time-anchored regime
        // lookbacks (30 bars × 60-min = 30h momentum; 14 bars × 60-min = 14h
        // ADX). This shared config is bit-identical to the prior hardcoded
        // classifier literals. The xStock production path OVERRIDES these
        // per-class from module_constants just before calculatePairRegime
        // (see computeContext below) — crypto never reads those keys.
        momentumLookback: 30,
        adxPeriod: 14,
      };
    }
  }

  /** B67.1 — macro modifier (8 constants — 7 numeric + 1 boolean no-op flag).
   *
   * **B79.0n.CONFIDENCE-CHAIN (2026-05-25):** per-class enumeration with
   * atomic Map-replace (R-11 mitigation). The new `assetClassNoOpActive` flag
   * lets the modifier function short-circuit at compute time for asset classes
   * without functional macro inputs (e.g., xstock_spot). Per-class consumers
   * use `getMacroConfigForClass(assetClass)`; the legacy `getCurrentMacroConfig()`
   * accessor remains and returns the crypto_spot config for back-compat. */
  private async refreshMacroConfig(): Promise<void> {
    const snapshot = getLatestMacroSnapshot();
    const baseline = getLatestMacroBaseline();
    const nextMap = new Map<AssetClass, MacroModifierConfig>();
    // B79.0n.CONFIDENCE-CHAIN: enumerate only asset classes seeded by the
     // per-class migration. Perp classes (crypto_perp, xstock_perp) onboard
     // in a future batch when their config rows are seeded.
     for (const ac of (['crypto_spot', 'xstock_spot'] as const)) {
      const RES_KEY = { exchange: '*', assetClass: ac, strategy: '*', regime: '*' } as any;
      const [btcW, fundW, mcapW, modMin, modMax, staleSec, zMinN, noOp] = await Promise.all([
        getConstant<number>('macro_modifier', 'b67_1_btc_dominance_weight', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_funding_weight', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_mcap_momentum_weight', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_modifier_min', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_modifier_max', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_external_feed_stale_seconds', RES_KEY),
        getConstant<number>('macro_modifier', 'b67_1_zscore_min_sample_count', RES_KEY),
        getConstant<boolean>('macro_modifier', 'b67_1_asset_class_no_op_active', RES_KEY),
      ]);
      const missing: string[] = [];
      if (btcW === undefined)     missing.push('b67_1_btc_dominance_weight');
      if (fundW === undefined)    missing.push('b67_1_funding_weight');
      if (mcapW === undefined)    missing.push('b67_1_mcap_momentum_weight');
      if (modMin === undefined)   missing.push('b67_1_modifier_min');
      if (modMax === undefined)   missing.push('b67_1_modifier_max');
      if (staleSec === undefined) missing.push('b67_1_external_feed_stale_seconds');
      if (zMinN === undefined)    missing.push('b67_1_zscore_min_sample_count');
      if (noOp === undefined)     missing.push('b67_1_asset_class_no_op_active');
      if (missing.length > 0) {
        throw new Error(
          `[B67.1][asset_class=${ac}] missing module_constants in macro_modifier module: ${missing.join(', ')}. ` +
          `Run migration 2026-05-25-b79-0n-confidence-chain-per-class-seed.sql.`,
        );
      }
      nextMap.set(ac, {
        enabled: true,
        btcDominanceWeight: btcW as number,
        fundingWeight: fundW as number,
        mcapMomentumWeight: mcapW as number,
        modifierMin: modMin as number,
        modifierMax: modMax as number,
        staleSeconds: staleSec as number,
        zScoreMinSampleCount: zMinN as number,
        assetClassNoOpActive: noOp as boolean,
      });
    }
    // Atomic Map-replace (R-11): readers see either old or new map, never mixed state.
    this.macroConfigByClass = nextMap;

    // Compute the GLOBAL macro context using the crypto_spot config (snapshot
    // is crypto-native — BTC dominance, funding rates, crypto mcap — so the
    // global "result" stays scoped to crypto for back-compat readers).
    const cryptoCfg = nextMap.get('crypto_spot');
    if (!cryptoCfg) {
      throw new Error(`[B67.1] crypto_spot config missing post-refresh — unexpected.`);
    }
    this.macroConfigCache = cryptoCfg;
    const result: MacroModifierResult = computeMacroModifier(snapshot, baseline, cryptoCfg, 'crypto_spot');
    this.macroCachedContext = { snapshot, modifier: result };
    this.macroCachedAt = Date.now();
    console.log(
      `[B67.1][modifier] crypto_spot value=${result.value.toFixed(4)} ` +
        `btcZ=${result.btcDomZ.toFixed(3)} fundZ=${result.fundingZ.toFixed(3)} ` +
        `mcapZ=${result.mcapZ.toFixed(3)} fallback=${result.fallbackActive} ` +
        `stale=${result.staleDataFlag} | per_class_count=${nextMap.size}`,
    );
  }

  /**
   * B79.0n.CONFIDENCE-CHAIN — per-class macro config accessor. Returns null
   * during cold-start (before first refresh completes). Returns null + logs
   * a warning if the asset class is not in the cached map (means the refresh
   * succeeded but didn't seed all enumerated classes — bug).
   */
  getMacroConfigForClass(assetClass: AssetClass): MacroModifierConfig | null {
    if (this.macroConfigByClass.size === 0) return null; // cold-start
    const cfg = this.macroConfigByClass.get(assetClass);
    if (!cfg) {
      console.warn(
        `[B79.0n.CONFIDENCE-CHAIN][missing-class] getMacroConfigForClass(${assetClass}) ` +
        `— class not in cached map (map has ${this.macroConfigByClass.size} entries: ${Array.from(this.macroConfigByClass.keys()).join(',')}). ` +
        `Refresh may have skipped this class OR class not in ASSET_CLASSES enum.`,
      );
      return null;
    }
    return cfg;
  }

  /** B67.2 — phase boundaries + strategy-phase weights (3 constants per class).
   *
   * **B79.0n.CONFIDENCE-CHAIN (2026-05-25):** per-class JSONB blob — crypto_spot
   * has 18 strategies × 3 phases = 54 cells; xstock_spot has 9 enabled
   * strategies × 3 phases = 27 cells. Per-class enumeration + atomic Map-replace.
   * Legacy globals (`phaseEarlyMaxHours` etc.) hold crypto_spot values for
   * back-compat readers. Per-class consumers use the new accessors. */
  private async refreshPhaseConfig(): Promise<void> {
    const nextWeightsMap = new Map<AssetClass, Record<string, number>>();
    const nextEarlyMap = new Map<AssetClass, number>();
    const nextPrimeMap = new Map<AssetClass, number>();
    // B79.0n.CONFIDENCE-CHAIN: enumerate only asset classes seeded by the
     // per-class migration. Perp classes (crypto_perp, xstock_perp) onboard
     // in a future batch when their config rows are seeded.
     for (const ac of (['crypto_spot', 'xstock_spot'] as const)) {
      const RES_KEY = { exchange: '*', assetClass: ac, strategy: '*', regime: '*' } as any;
      const [earlyHrs, primeHrs, weightsBlob] = await Promise.all([
        getConstant<number>('regime_phase', 'b67_2_early_phase_max_hours', RES_KEY),
        getConstant<number>('regime_phase', 'b67_2_prime_phase_max_hours', RES_KEY),
        getConstant<Record<string, number>>('regime_phase', 'b67_2_strategy_phase_weights', RES_KEY),
      ]);
      const missing: string[] = [];
      if (earlyHrs === undefined)    missing.push('b67_2_early_phase_max_hours');
      if (primeHrs === undefined)    missing.push('b67_2_prime_phase_max_hours');
      if (weightsBlob === undefined) missing.push('b67_2_strategy_phase_weights');
      if (missing.length > 0) {
        throw new Error(
          `[B67.2][asset_class=${ac}] missing module_constants in regime_phase module: ${missing.join(', ')}. ` +
          `Run migration 2026-05-25-b79-0n-confidence-chain-per-class-seed.sql.`,
        );
      }
      nextWeightsMap.set(ac, weightsBlob as Record<string, number>);
      nextEarlyMap.set(ac, earlyHrs as number);
      nextPrimeMap.set(ac, primeHrs as number);
    }
    // Atomic Map-replace (R-11).
    this.phaseWeightsByClass = nextWeightsMap;
    this.phaseEarlyMaxHoursByClass = nextEarlyMap;
    this.phasePrimeMaxHoursByClass = nextPrimeMap;
    // Legacy globals = crypto_spot for back-compat.
    const cryptoWeights = nextWeightsMap.get('crypto_spot');
    const cryptoEarly = nextEarlyMap.get('crypto_spot');
    const cryptoPrime = nextPrimeMap.get('crypto_spot');
    if (!cryptoWeights || cryptoEarly === undefined || cryptoPrime === undefined) {
      throw new Error(`[B67.2] crypto_spot config missing post-refresh — unexpected.`);
    }
    this.phaseEarlyMaxHours = cryptoEarly;
    this.phasePrimeMaxHours = cryptoPrime;
    this.phaseWeights = cryptoWeights;
  }

  /**
   * B79.0n.CONFIDENCE-CHAIN — per-class phase weights accessor. Returns null
   * during cold-start OR when the class isn't in the map. Consumers use this
   * to feed `applyPhasePreference(..., weights=<per-class blob>, ..., assetClass)`.
   */
  getPhaseWeightsForClass(assetClass: AssetClass): Record<string, number> | null {
    if (this.phaseWeightsByClass.size === 0) return null;
    return this.phaseWeightsByClass.get(assetClass) ?? null;
  }
  getPhaseEarlyMaxHoursForClass(assetClass: AssetClass): number | null {
    if (this.phaseEarlyMaxHoursByClass.size === 0) return null;
    return this.phaseEarlyMaxHoursByClass.get(assetClass) ?? null;
  }
  getPhasePrimeMaxHoursForClass(assetClass: AssetClass): number | null {
    if (this.phasePrimeMaxHoursByClass.size === 0) return null;
    return this.phasePrimeMaxHoursByClass.get(assetClass) ?? null;
  }

  /** B67.3.5 — TFS desaturation scales (5 constants). */
  private async refreshRegimeConfig(): Promise<void> {
    const REGIME_KEY = {
      exchange: '*',
      assetClass: '*',
      strategy: '*',
      regime: REGIMES.TREND_FRIENDLY_STABLE,
    } as any;
    const FLOOR_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' } as any;
    const [tfsMin, tfsMax, tfsMomScale, tfsVolScale, tfsDbsScale, postCompFloor] = await Promise.all([
      getConstant<number>('regime_classifier', 'b67_3_5_tfs_desat_min', REGIME_KEY),
      getConstant<number>('regime_classifier', 'b67_3_5_tfs_desat_max', REGIME_KEY),
      getConstant<number>('regime_classifier', 'b67_3_5_tfs_momentum_scale', REGIME_KEY),
      getConstant<number>('regime_classifier', 'b67_3_5_tfs_volatility_scale', REGIME_KEY),
      getConstant<number>('regime_classifier', 'b67_3_5_tfs_dbs_scale', REGIME_KEY),
      // B67.5-prep (2026-05-03): regime=* (cross-cutting floor, not TFS-scoped)
      getConstant<number>('regime_classifier', 'b67_5_post_composition_floor', FLOOR_KEY),
    ]);
    const missing: string[] = [];
    if (tfsMin === undefined)      missing.push('b67_3_5_tfs_desat_min');
    if (tfsMax === undefined)      missing.push('b67_3_5_tfs_desat_max');
    if (tfsMomScale === undefined) missing.push('b67_3_5_tfs_momentum_scale');
    if (tfsVolScale === undefined) missing.push('b67_3_5_tfs_volatility_scale');
    if (tfsDbsScale === undefined) missing.push('b67_3_5_tfs_dbs_scale');
    if (postCompFloor === undefined) missing.push('b67_5_post_composition_floor');
    if (missing.length > 0) {
      throw new Error(
        `[B67.3.5/B67.5-prep] missing module_constants in regime_classifier module: ${missing.join(', ')}. ` +
        `Run migrations 2026-04-29-b67-3-5-tfs-desat.sql + 2026-05-03-b67-5-prep-floor.sql to seed.`,
      );
    }
    this.tfsDesatScales = {
      tfsDesatMin: tfsMin as number,
      tfsDesatMax: tfsMax as number,
      tfsMomentumScale: tfsMomScale as number,
      tfsVolatilityScale: tfsVolScale as number,
      tfsDbsScale: tfsDbsScale as number,
    };
    // B67.5-prep: store the floor separately so assembleRegimeConfig can
    // merge it alongside the TFS desat scales + B68.5 path B slope min.
    this.b67_5PostCompositionFloor = postCompFloor as number;

    // B.4 foundation (2026-06-03; Langston Chunk-B1 review): resolve per-class
    // TIME-ANCHORED regime lookbacks UNIFORMLY for every active asset class into
    // a class-keyed map. No `if (assetClass===)` branch and no split-brain — both
    // crypto and xStock resolve from the SAME module_constants path (crypto via
    // the `*` seed, xStock via its override). 15-minute re-expressions: momentum
    // 30 bars (30h@60m) -> 120 (30h@15m); ADX 14 (14h) -> 56 (14h@15m). Hard-fail
    // on a missing seed for any active class (Kyle no-silent-fallback).
    const lookbacksByClass = new Map<AssetClass, { momentumLookback: number; adxPeriod: number }>();
    for (const ac of getActiveAssetClasses()) {
      const KEY = { exchange: '*', assetClass: ac, strategy: '*', regime: '*' } as any;
      const [mom, adx] = await Promise.all([
        getConstant<number>('regime_classifier', 'momentum_lookback', KEY),
        getConstant<number>('regime_classifier', 'adx_period', KEY),
      ]);
      const miss: string[] = [];
      if (mom === undefined) miss.push('momentum_lookback');
      if (adx === undefined) miss.push('adx_period');
      if (miss.length > 0) {
        throw new Error(
          `[B.4] missing module_constants regime_classifier {${miss.join(', ')}} for asset_class='${ac}'. ` +
          `Run migration 2026-06-03c-b4-foundation-per-class-lookbacks.sql (crypto star-seed=30/14, xstock_spot=120/56).`,
        );
      }
      lookbacksByClass.set(ac, { momentumLookback: mom as number, adxPeriod: adx as number });
    }
    // Step-2 #4 seed-parity PROOF: the crypto-resolved config must be bit-identical
    // to DEFAULT_REGIME_CONFIG. Catches a mis-seeded `*` row or a silent default
    // before any pair is classified.
    const cryptoLk = lookbacksByClass.get('crypto_spot');
    if (
      cryptoLk &&
      (cryptoLk.momentumLookback !== DEFAULT_REGIME_CONFIG.momentumLookback ||
        cryptoLk.adxPeriod !== DEFAULT_REGIME_CONFIG.adxPeriod)
    ) {
      throw new Error(
        `[B.4] crypto regime-lookback parity FAILED: resolved {mom=${cryptoLk.momentumLookback}, adx=${cryptoLk.adxPeriod}} ` +
        `!= DEFAULT_REGIME_CONFIG {mom=${DEFAULT_REGIME_CONFIG.momentumLookback}, adx=${DEFAULT_REGIME_CONFIG.adxPeriod}}. ` +
        `The crypto star-seed must equal the hardcoded defaults (no behavior change for crypto).`,
      );
    }
    this.regimeLookbacksByClass = lookbacksByClass;
  }

  /** B67.4 — outcome feedback config (6 constants per §D.5). Also runs the
   *  `outcomeFeedbackStore` expiry sweep using the resolved expiry hours. */
  private async refreshOutcomeFeedbackConfig(): Promise<void> {
    const RES_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' } as any;
    const [alpha, sensitivity, minSamples, factorMin, factorMax, expiryHours] = await Promise.all([
      getConstant<number>('outcome_feedback', 'b67_4_alpha', RES_KEY),
      getConstant<number>('outcome_feedback', 'b67_4_sensitivity', RES_KEY),
      getConstant<number>('outcome_feedback', 'b67_4_min_samples', RES_KEY),
      getConstant<number>('outcome_feedback', 'b67_4_factor_min', RES_KEY),
      getConstant<number>('outcome_feedback', 'b67_4_factor_max', RES_KEY),
      getConstant<number>('outcome_feedback', 'b67_4_expiry_hours', RES_KEY),
    ]);
    const missing: string[] = [];
    if (alpha === undefined)       missing.push('b67_4_alpha');
    if (sensitivity === undefined) missing.push('b67_4_sensitivity');
    if (minSamples === undefined)  missing.push('b67_4_min_samples');
    if (factorMin === undefined)   missing.push('b67_4_factor_min');
    if (factorMax === undefined)   missing.push('b67_4_factor_max');
    if (expiryHours === undefined) missing.push('b67_4_expiry_hours');
    if (missing.length > 0) {
      throw new Error(
        `[B67.4] missing module_constants in outcome_feedback module: ${missing.join(', ')}. ` +
        `Run migration 2026-05-01-b67-4-cheap-tier.sql to seed.`,
      );
    }
    this.outcomeFeedbackConfig = {
      alpha: alpha as number,
      sensitivity: sensitivity as number,
      minSamples: minSamples as number,
      factorMin: factorMin as number,
      factorMax: factorMax as number,
      expiryHours: expiryHours as number,
    };
    // §D.1 — sweep stale tuples on each refresh using DB-resolved expiry.
    const expiryMs = (expiryHours as number) * 60 * 60 * 1000;
    outcomeFeedbackStore.evictExpired(expiryMs, Date.now());
  }

  /** B68.4 — regime age / freshness factor config (4 constants). */
  private async refreshRegimeAgeConfig(): Promise<void> {
    const RES_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' } as any;
    const [targetAgeHours, sensitivity, factorMin, factorMax] = await Promise.all([
      getConstant<number>('regime_age', 'b68_4_target_age_hours', RES_KEY),
      getConstant<number>('regime_age', 'b68_4_sensitivity', RES_KEY),
      getConstant<number>('regime_age', 'b68_4_min', RES_KEY),
      getConstant<number>('regime_age', 'b68_4_max', RES_KEY),
    ]);
    const missing: string[] = [];
    if (targetAgeHours === undefined) missing.push('b68_4_target_age_hours');
    if (sensitivity === undefined)    missing.push('b68_4_sensitivity');
    if (factorMin === undefined)      missing.push('b68_4_min');
    if (factorMax === undefined)      missing.push('b68_4_max');
    if (missing.length > 0) {
      throw new Error(
        `[B68.4] missing module_constants in regime_age module: ${missing.join(', ')}. ` +
        `Run migration 2026-05-01-b67-4-cheap-tier.sql to seed.`,
      );
    }
    this.regimeAgeConfig = {
      targetAgeHours: targetAgeHours as number,
      sensitivity: sensitivity as number,
      factorMin: factorMin as number,
      factorMax: factorMax as number,
    };
  }

  /** B68.3 — Pair correlation config (9 constants — 8 numeric/string + 1 boolean compute-enabled flag).
   *
   * **B79.0n.CONFIDENCE-CHAIN (2026-05-25):** per-class enumeration with atomic
   * Map-replace. xstock_spot defaults `computeCorrelationEnabled = false`
   * pending SPY-relative correlation calibration follow-up; the function
   * short-circuits to factor=1.0 + `compute_disabled: true` metadata when false. */
  private async refreshPairCorrelationConfig(): Promise<void> {
    const nextMap = new Map<AssetClass, PairCorrelationConfig>();
    // B79.0n.CONFIDENCE-CHAIN: enumerate only asset classes seeded by the
     // per-class migration. Perp classes (crypto_perp, xstock_perp) onboard
     // in a future batch when their config rows are seeded.
     for (const ac of (['crypto_spot', 'xstock_spot'] as const)) {
      const RES_KEY = { exchange: '*', assetClass: ac, strategy: '*', regime: '*' } as any;
      const [
        lookbackBars, btcRefSymbol, factorMin, factorMax, sensitivity,
        minSamples, driftingThr, idiosyncraticThr, computeEnabled, applyFactor,
      ] = await Promise.all([
        getConstant<number>('pair_correlation', 'b68_3_lookback_bars', RES_KEY),
        getConstant<string>('pair_correlation', 'b68_3_btc_reference_symbol', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_factor_min', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_factor_max', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_sensitivity', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_min_samples', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_drifting_threshold', RES_KEY),
        getConstant<number>('pair_correlation', 'b68_3_idiosyncratic_threshold', RES_KEY),
        getConstant<boolean>('pair_correlation', 'b68_3_compute_correlation_enabled', RES_KEY),
        getConstant<boolean>('pair_correlation', 'b68_3_apply_factor', RES_KEY), // B-XSTOCK-CORRELATION-COLLECT
      ]);
      const missing: string[] = [];
      if (lookbackBars === undefined)    missing.push('b68_3_lookback_bars');
      if (btcRefSymbol === undefined)    missing.push('b68_3_btc_reference_symbol');
      if (factorMin === undefined)       missing.push('b68_3_factor_min');
      if (factorMax === undefined)       missing.push('b68_3_factor_max');
      if (sensitivity === undefined)     missing.push('b68_3_sensitivity');
      if (minSamples === undefined)      missing.push('b68_3_min_samples');
      if (driftingThr === undefined)     missing.push('b68_3_drifting_threshold');
      if (idiosyncraticThr === undefined) missing.push('b68_3_idiosyncratic_threshold');
      if (computeEnabled === undefined)  missing.push('b68_3_compute_correlation_enabled');
      if (applyFactor === undefined)     missing.push('b68_3_apply_factor');
      if (missing.length > 0) {
        throw new Error(
          `[B68.3][asset_class=${ac}] missing module_constants in pair_correlation module: ${missing.join(', ')}. ` +
          `Run migration 2026-05-25-b79-0n-confidence-chain-per-class-seed.sql.`,
        );
      }
      nextMap.set(ac, {
        lookbackBars: lookbackBars as number,
        btcReferenceSymbol: btcRefSymbol as string,
        factorMin: factorMin as number,
        factorMax: factorMax as number,
        sensitivity: sensitivity as number,
        minSamples: minSamples as number,
        driftingThreshold: driftingThr as number,
        idiosyncraticThreshold: idiosyncraticThr as number,
        computeCorrelationEnabled: computeEnabled as boolean,
        applyFactor: applyFactor as boolean,
      });
    }
    // Atomic Map-replace (R-11).
    this.pairCorrelationConfigByClass = nextMap;
    if (!nextMap.get('crypto_spot')) {
      throw new Error(`[B68.3] crypto_spot config missing post-refresh — unexpected.`);
    }
  }

  /**
   * B79.0n.CONFIDENCE-CHAIN — per-class pair-correlation config accessor.
   * Same null-on-cold-start / null-on-missing-class semantics as
   * `getMacroConfigForClass`.
   */
  getPairCorrelationConfigForClass(assetClass: AssetClass): PairCorrelationConfig | null {
    if (this.pairCorrelationConfigByClass.size === 0) return null;
    const cfg = this.pairCorrelationConfigByClass.get(assetClass);
    if (!cfg) {
      console.warn(
        `[B79.0n.CONFIDENCE-CHAIN][missing-class] getPairCorrelationConfigForClass(${assetClass}) ` +
        `— class not in cached map (has ${this.pairCorrelationConfigByClass.size} entries).`,
      );
      return null;
    }
    return cfg;
  }

  /**
   * B68.1 — Multi-timeframe agreement config (8 constants per Langston cc-inbox
   * #887). 7th and final B68.x chain modulator. Higher-TF (240-min / 4h)
   * regime classification reuses calculatePairRegime unchanged at the emit
   * hook. Per Langston cc-inbox #888: family map kept LOCAL to multi-tf-
   * agreement.ts; this MCE method only resolves the 8 config keys.
   */
  private async refreshMultiTfAgreementConfig(): Promise<void> {
    const RES_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' } as any;
    const [
      higherTfInterval,
      minHigherTfSamples,
      factorMin,
      factorMax,
      sensitivity,
      compatibleScore,
      confirmedScore,
      conflictedScore,
    ] = await Promise.all([
      getConstant<number>('multi_tf_agreement', 'b68_1_higher_tf_interval_minutes', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_min_higher_tf_samples', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_factor_min', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_factor_max', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_sensitivity', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_compatible_score', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_confirmed_score', RES_KEY),
      getConstant<number>('multi_tf_agreement', 'b68_1_conflicted_score', RES_KEY),
    ]);
    const missing: string[] = [];
    if (higherTfInterval === undefined)   missing.push('b68_1_higher_tf_interval_minutes');
    if (minHigherTfSamples === undefined) missing.push('b68_1_min_higher_tf_samples');
    if (factorMin === undefined)          missing.push('b68_1_factor_min');
    if (factorMax === undefined)          missing.push('b68_1_factor_max');
    if (sensitivity === undefined)        missing.push('b68_1_sensitivity');
    if (compatibleScore === undefined)    missing.push('b68_1_compatible_score');
    if (confirmedScore === undefined)     missing.push('b68_1_confirmed_score');
    if (conflictedScore === undefined)    missing.push('b68_1_conflicted_score');
    if (missing.length > 0) {
      throw new Error(
        `[B68.1] missing module_constants in multi_tf_agreement module: ${missing.join(', ')}. ` +
        `Run migration 2026-05-03-b68-1-multi-tf-agreement.sql to seed.`,
      );
    }
    this.multiTfAgreementConfig = {
      higherTfIntervalMinutes: higherTfInterval as number,
      minHigherTfSamples: minHigherTfSamples as number,
      factorMin: factorMin as number,
      factorMax: factorMax as number,
      sensitivity: sensitivity as number,
      compatibleScore: compatibleScore as number,
      confirmedScore: confirmedScore as number,
      conflictedScore: conflictedScore as number,
    };
  }

  /** B68.2 — Volume regime config (8 constants per Langston cc-inbox #881). */
  private async refreshVolumeRegimeConfig(): Promise<void> {
    const RES_KEY = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' } as any;
    const [
      lookbackBars,
      accumThr,
      distThr,
      factorMin,
      factorMax,
      sensitivity,
      minSamples,
      spikeMult,
    ] = await Promise.all([
      getConstant<number>('volume_regime', 'b68_2_lookback_bars', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_accumulation_threshold', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_distribution_threshold', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_factor_min', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_factor_max', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_sensitivity', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_min_samples', RES_KEY),
      getConstant<number>('volume_regime', 'b68_2_liquidation_spike_multiplier', RES_KEY),
    ]);
    const missing: string[] = [];
    if (lookbackBars === undefined) missing.push('b68_2_lookback_bars');
    if (accumThr === undefined)     missing.push('b68_2_accumulation_threshold');
    if (distThr === undefined)      missing.push('b68_2_distribution_threshold');
    if (factorMin === undefined)    missing.push('b68_2_factor_min');
    if (factorMax === undefined)    missing.push('b68_2_factor_max');
    if (sensitivity === undefined)  missing.push('b68_2_sensitivity');
    if (minSamples === undefined)   missing.push('b68_2_min_samples');
    if (spikeMult === undefined)    missing.push('b68_2_liquidation_spike_multiplier');
    if (missing.length > 0) {
      throw new Error(
        `[B68.2] missing module_constants in volume_regime module: ${missing.join(', ')}. ` +
        `Run migration 2026-05-02-b68-2-volume-regime.sql to seed.`,
      );
    }
    this.volumeRegimeConfig = {
      lookbackBars: lookbackBars as number,
      accumulationThreshold: accumThr as number,
      distributionThreshold: distThr as number,
      factorMin: factorMin as number,
      factorMax: factorMax as number,
      sensitivity: sensitivity as number,
      minSamples: minSamples as number,
      liquidationSpikeMultiplier: spikeMult as number,
    };
  }

  /**
   * B68.5 — Path B sustainability (1 constant). Resolved with regime=TFS.
   * B70.3 (2026-05-05): swapped slope gate → momentum gate. New constant name
   * is `b68_5_path_b_momentum_min` (default 0.002 = 0.2% momentum). Old
   * `b68_5_dbs_slope_min` is preserved as an optional read for back-compat
   * with the ablation counterfactual builder, but the runtime classifier
   * uses the momentum value.
   */
  private async refreshPathBConfig(): Promise<void> {
    const REGIME_KEY = {
      exchange: '*',
      assetClass: '*',
      strategy: '*',
      regime: REGIMES.TREND_FRIENDLY_STABLE,
    } as any;
    const [momentumMin, slopeMin] = await Promise.all([
      getConstant<number>(
        'path_b_sustainability',
        'b68_5_path_b_momentum_min',
        REGIME_KEY,
      ),
      // back-compat read for the ablation counterfactual builder; silent on miss
      getConstant<number>(
        'path_b_sustainability',
        'b68_5_dbs_slope_min',
        REGIME_KEY,
      ),
    ]);
    if (momentumMin === undefined) {
      throw new Error(
        `[B68.5] missing module_constant b68_5_path_b_momentum_min in path_b_sustainability module. ` +
        `Run migration 2026-05-05-b70-3-path-b-momentum-gate.sql to seed.`,
      );
    }
    this.pathBSustainabilityConfig = {
      pathBMomentumMin: momentumMin as number,
      // legacy field — populated for back-compat readers but unused at runtime
      dbsSlopeMin: (slopeMin as number) ?? 0.0,
    };
    this.pathBSlopeMin = momentumMin as number;
  }

  isRunning(): boolean {
    return this.running;
  }

  /**
   * B67.1: Public accessor for the cached MacroModifierConfig used in the
   * most recent refresh. Required by ablation hooks that build per-input
   * counterfactual alternates (the per-input split needs the weights/band
   * to recompute the formula without each input). Null only during cold
   * start.
   */
  getCurrentMacroConfig(): MacroModifierConfig | null {
    return this.macroConfigCache;
  }

  /**
   * B67.2: Sync read of the most recently computed MarketContext for a
   * symbol from MCE's per-symbol cache (60s TTL). Returns null if the cache
   * entry is missing or expired. Consumers (ablation hooks downstream of
   * computeContext) use this to read phase + age without re-computing.
   *
   * B79.0n.MCE: `assetClass` is REQUIRED — the cache is keyed by
   * (symbol, assetClass). A reader must know the asset class to retrieve the
   * context that `computeContext` stored for that same (symbol, assetClass).
   */
  getCachedContext(symbol: string, assetClass: AssetClass): MarketContext | null {
    const entry = this.cache.get(assetSymbolKey(assetClass, symbol));
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) return null;
    return entry.context;
  }

  /**
   * B-XSTOCK-ATR-RECORD P3 (KD-165): READ-ONLY last computed ATR for a symbol, WITH its as-of.
   *
   * Unlike `getCachedContext`, this IGNORES `expiresAt` on purpose: the 60s TTL governs whether a
   * context may DRIVE a decision, but the exit archive records what the ATR last WAS and when. xStock
   * recompute gaps run p50 ~209 s (pre-audit §7.3), so a TTL-gated read would miss most exits. Nothing
   * is evicted before stop (the five internal readers only filter on `expiresAt`; none delete), so an
   * expired entry is still the last value computed. The caller judges freshness from `asOf` — see
   * `buildAtrAtExitRecord` in `atr-record.ts`, which is the ONLY place that bound is applied.
   *
   * No cache write, no TTL check, no side-effect. Returns null when no entry exists or when the entry
   * carries no ATR number (a test seed, for instance).
   */
  getLastContextAtr(symbol: string, assetClass: AssetClass): { atr: number; asOf: number } | null {
    const entry = this.cache.get(assetSymbolKey(assetClass, symbol));
    const ctx = entry?.context;
    const atr = ctx?.indicators?.atr;
    const asOf = ctx?.timestamp;
    if (typeof atr !== 'number' || typeof asOf !== 'number') return null;
    return { atr, asOf };
  }

  /**
   * B-REGIME-REFRESH-PIPE (2026-07-21) — PURE regime-inputs compute for the RTB REFRESH path.
   *
   * ═══ WHY THIS EXISTS ═══
   * The MCE computes regime context ONLY for FX5 survivors + xStock survivors; the CRYPTO scanner
   * DELIBERATELY excludes queued/traded pairs (market-scanner.ts:773 — crypto only; the xStock
   * survivor path has no such exclusion, B-XSTOCK-ATR-RECORD C-4), so a queued crypto pair cycles
   * out of the survivor set and its 60s context cache goes cold. The 30s RTB refresh then misses
   * `getCachedContext` and rejects (B-REGIME-INPUTS-LIVE, 6d22a9b63 — live: 54/55 rejecting).
   * The refresh needs FRESH regime for exactly those pairs, which the survivor-only pipe won't
   * give it. This method is the refresh's own compute path.
   *
   * ═══ WHY IT IS A SEPARATE METHOD, NOT `computeContext` (Langston A1 ruling) ═══
   * `computeContext` has FIVE side-effects per call — regimePhaseStore.tick, cache.set (split-
   * brain vs the 60s cycle that owns the cache), directionalBiasStore.updatePair (persistent
   * store), emitMceTelemetry, archivePairScan (~155k rows/day at 54×2880). Warming via it would
   * falsely attribute all five to a refresh read. This method calls the PURE `calculatePairRegime`
   * (market-regime.ts:231) and does NONE of the five. It reuses the MCE's OWN private config
   * assembly (regimeLookbacksByClass merge + macro resolution) so there is zero config drift.
   *
   * ═══ CONTRACTS ═══
   * - Returns `{ volatility, adx }` (the only two `regimeWeight` inputs — DBS-independent, so the
   *   caller's carried queue-time DBS cannot move the gated number: SIM "RegimeWeight signal-level
   *   vol only").
   * - Returns `null` — the caller MUST REJECT, never substitute — on: insufficient bars (#546:
   *   absence must NOT collapse to computeATR's `return 0`), config-not-ready, or a non-finite
   *   result. This method NEVER throws into the refresh (unlike computeContext) — a cold engine
   *   is a reject, not a crash.
   * - ZERO side-effects: no tick, no cache write, no DBS-store write, no telemetry, no archive.
   *
   * @param propagatedDbs queue-time DBS carried from signal metadata (satisfies the B63
   *        hard-contract for crypto without a fresh recompute; label-only, gate-safe).
   */
  computeRegimeInputsOnly(
    symbol: string,
    ohlcData: OHLCData[],
    propagatedDbs: { score: number; slope?: number } | undefined,
    assetClass: AssetClass,
  ): { volatility: number; adx: number } | null {
    // Config not ready → REJECT (never throw into the refresh; never score on a default).
    if (this.regimeConfig === null || this.regimeLookbacksByClass === null) return null;
    const lk = this.regimeLookbacksByClass.get(assetClass);
    if (lk === undefined) return null;

    // ★ REJECT-ON-SPARSE-BARS (#546 / Finding 3): the values degrade to 0 on too-few bars — an
    // ABSENCE that reads as low-vol and inflates regimeWeight. Refuse instead.
    // ★ FLOOR = ONLY what the TWO OUTPUTS WE RETURN need (verified in market-regime.ts):
    //   • volatility = computeVolatility(ohlc) — needs ≥2 bars (`length < 2 → 0`)
    //   • adx        = computeADX(ohlc, adxPeriod) — needs ≥ adxPeriod+1 (`length < period+1 → 0`)
    // We do NOT extract momentum (momentumLookback) or ATR (atrPeriod), so requiring THEIR windows
    // over-rejects. That bug (max incl. momentumLookback=120) blocked EVERY xStock on the live
    // path (adxPeriod 56 vs momentumLookback 120) while crypto passed — verified on staging deploy
    // 86d39e00d (crypto spread live, 100% xStock reject). The honest floor is adxPeriod+1.
    const minBars = lk.adxPeriod + 1;
    if (!Array.isArray(ohlcData) || ohlcData.length < minBars) return null;

    // Macro modifier — replicate computeContext's asset-class-aware resolution, but default to
    // neutral (1.0) rather than throw if macro isn't warm yet. (It scales the regime SCORE, not
    // the raw volatility/adx this method returns, so a neutral default cannot move our output.)
    let macroModifierValue = 1.0;
    if (assetClass === 'crypto_spot') {
      macroModifierValue = this.macroCachedContext?.modifier?.value ?? 1.0;
    } else {
      try {
        const v = getCachedConstant<number>('mce_config', 'macro_modifier', {
          exchange: '*', assetClass, regime: '*', strategy: '*',
        });
        macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;
      } catch {
        macroModifierValue = 1.0;
      }
    }

    const dbsSlope = propagatedDbs?.slope ?? 0;
    const dbsScore = propagatedDbs && Number.isFinite(propagatedDbs.score) ? propagatedDbs.score : 0;

    const regimeConfigForPair = {
      ...this.regimeConfig,
      momentumLookback: lk.momentumLookback,
      adxPeriod: lk.adxPeriod,
    };

    const r = calculatePairRegime(
      ohlcData,
      dbsScore,
      dbsSlope,
      macroModifierValue,
      regimeConfigForPair,
      assetClass,
    );

    if (!r || !Number.isFinite(r.volatility) || !Number.isFinite(r.adx)) return null;
    return { volatility: r.volatility, adx: r.adx };
  }

  /**
   * B67.2: Public accessor for the strategy-phase weights blob.
   * Returns null only during cold start (before first refresh completes) —
   * after that it's always populated. Consumers (signal-orchestrator + vts-
   * runner) call this at admission time to look up `<strategy>_<phase>` weight
   * via the shared `applyPhasePreference` utility.
   */
  getCurrentPhaseWeights(): Record<string, number> | null {
    return this.phaseWeights;
  }

  /**
   * B67.1: Public accessor for the most recently refreshed macro context.
   * Returns null only during cold start — the brief window between MCE.start()
   * being called and the first refreshMacroContext() completing. After that
   * the modifier is always non-null (no shadow theater per Kyle directive
   * 2026-04-29).
   *
   * Consumers (signal-orchestrator + vts-runner ablation hooks) call this to
   * build B67.1 FactorAlternate rows for the B67.0 emitter. Cold-start null
   * means the hook skips emitting a B67.1 alternate that one cycle —
   * acceptable because no signals can be evaluated before MCE is ready.
   */
  getCurrentMacroContext(): MacroContext | null {
    return this.macroCachedContext;
  }

  /**
   * B67.3.5 + B68.5: Public accessor for the resolved RegimeConfig (TFS
   * desaturation scales + Path B slope min). Returns null only during cold
   * start. Diagnostic / observability reads.
   */
  getCurrentRegimeConfig(): RegimeConfig | null {
    return this.regimeConfig;
  }

  /** B67.4 — outcome feedback config accessor. Null only during cold start. */
  getCurrentOutcomeFeedbackConfig(): OutcomeFeedbackConfig | null {
    return this.outcomeFeedbackConfig;
  }

  /** B68.4 — regime age / freshness factor config accessor. */
  getCurrentRegimeAgeConfig(): RegimeAgeConfig | null {
    return this.regimeAgeConfig;
  }

  /** B68.5 — Path B sustainability config accessor. */
  getCurrentPathBSustainabilityConfig(): PathBSustainabilityConfig | null {
    return this.pathBSustainabilityConfig;
  }

  /** B68.2 — Volume regime config accessor. Null only during cold start. */
  getCurrentVolumeRegimeConfig(): VolumeRegimeConfig | null {
    return this.volumeRegimeConfig;
  }


  /** B68.1 — Multi-TF agreement config accessor. Null only during cold start. */
  getCurrentMultiTfAgreementConfig(): MultiTfAgreementConfig | null {
    return this.multiTfAgreementConfig;
  }

  // ─── Core: Compute Context ─────────────────────────────────────────────────

  /**
   * Compute full market context for a symbol from OHLC data.
   *
   * Phase 14: Now also computes Directional Bias Score (DBS).
   *
   * @param symbol - Trading pair symbol (e.g., 'XXBTZUSD')
   * @param ohlcData - OHLC candles in OHLCData format
   * @param currentPrice - Smoothed current price (from Kalman filter or raw)
   * @param volume24h - 24h volume from ticker
   * @param smaPeriod - SMA period override, or undefined to use config default
   */
  computeContext(
    symbol: string,
    ohlcData: OHLCData[],
    currentPrice: number,
    volume24h: number,
    // B79.0n.MCE: smaPeriod + propagatedDbs are now required-but-nullable
    // (`T | undefined` rather than `T?`). TypeScript forbids a REQUIRED
    // parameter (assetClass, below) from following an OPTIONAL one (TS1016),
    // so these become positionally-required — callers already pass them
    // positionally (every call site passes 6-7 args, some with `undefined`),
    // so this is signature-shape-only, no caller change.
    smaPeriod: number | undefined,
    propagatedDbs: { score: number; category: string; slope?: number } | undefined, // B63: DBS from the class-native scanner pre-filter (REQUIRED for crypto_spot; real per-class DBS for xstock_spot via B-PHASE-A2; neutral only as the thin-pair fallback — see :1261 block)
    // B79.0n.MCE: REQUIRED — the prior `assetClass: string = 'crypto_spot'`
    // silent default is removed. Every caller passes an explicit asset class.
    assetClass: AssetClass,
  ): MarketContext {
    const now = Date.now();

    // B79.0n.MCE: per-symbol context cache is keyed by (symbol, assetClass).
    // B-SYMBOL-CLASS-IDENTITY P7: the key is the shared instrument key, so one
    // ticker in two classes (DASH/USD coin and xStock) holds two contexts, and a
    // bad class or symbol refuses here instead of minting a private key shape.
    const cacheKey = assetSymbolKey(assetClass, symbol);

    // Check cache
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.context;
    }

    // ── Indicators (VWAP, SMA, ATR, high24h, low24h) ──
    const vwap = this.computeVWAP(ohlcData);
    const sma = this.computeSMA(ohlcData, smaPeriod ?? this.config.smaPeriod);
    const atr = this.computeATR(ohlcData, this.config.atrPeriod);
    const high24h = this.computeHigh24h(ohlcData);
    const low24h = this.computeLow24h(ohlcData);

    // ── B63: DBS HARD CONTRACT for crypto_spot. ──
    // ── B79.0m.b + B-PHASE-A2 (2026-05-17): For non-crypto asset classes
    //    (xstock_spot etc.), the class-native scanner NOW computes a REAL per-class
    //    DBS (same computeDirectionalBias, same [-1,1] scale — xstock_spot/scanner.ts)
    //    and supplies it as propagatedDbs; it is passed through UNCHANGED below
    //    (the `else` branch). Synthesized neutral {score:0, category:'NEUTRAL',
    //    sentinelZero:true} is ONLY the thin-pair fallback (propagatedDbs absent:
    //    insufficient OHLC / ATR=0 / sector missing).
    //    (★ Corrected P19-B8.5h #560: the prior "DBS is not computed today for
    //    non-crypto" text predated B-PHASE-A2 and contradicted the live code here —
    //    xStock's real DBS survives to directionalBias.score, which is what the
    //    at-queue carry now sources for xStock.)
    //
    //    Crypto's hard-fail PRESERVED — Kyle directive: "Every time we put a
    //    fallback in, it ends up becoming the default." Per Langston Step 2 Q1
    //    answer: contract does not loosen for crypto in this batch.
    let directionalBias: { score: number; category: any; sentinelZero: boolean; components: any };
    if (assetClass === 'crypto_spot') {
      if (!propagatedDbs || !Number.isFinite(propagatedDbs.score)) {
        throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violation. Caller must supply propagatedDbs from pair object.`);
      }
      directionalBias = {
        score: propagatedDbs.score,
        category: (propagatedDbs.category as any) || 'NEUTRAL',
        sentinelZero: false,
        components: { slopeComponent: 0, returnComponent: 0, emaComponent: 0 },
      };
    } else {
      // Non-crypto: pass through the class-native REAL DBS when supplied (B-PHASE-A2);
      // synthesize neutral {score:0, sentinelZero:true} ONLY as the thin-pair fallback.
      directionalBias = propagatedDbs && Number.isFinite(propagatedDbs.score)
        ? {
            score: propagatedDbs.score,
            category: (propagatedDbs.category as any) || 'NEUTRAL',
            sentinelZero: false,
            components: { slopeComponent: 0, returnComponent: 0, emaComponent: 0 },
          }
        : {
            score: 0,
            category: 'NEUTRAL' as any,
            sentinelZero: true,
            components: { slopeComponent: 0, returnComponent: 0, emaComponent: 0 },
          };
    }

    // ── B67.1: read pre-resolved macro context from MCE state (sync) ──
    // Macro context is refreshed on a periodic timer started in MCE.start().
    // No fallbacks per Kyle directive 2026-04-29: if refresh has not yet
    // populated the cache (cold start before first refresh completes), throw.
    // Same hard-contract pattern as B63 DBS — caller's classification cycle
    // simply cannot run before MCE is fully initialized.
    if (this.macroCachedContext === null) {
      throw new Error(
        `[B67.1] macro context not initialized for ${symbol}. ` +
        `MCE.start() must complete refreshMacroContext() before computeContext is called.`,
      );
    }
    const macroContext = this.macroCachedContext;
    // ── B79.0m.b: asset-class-aware macro modifier resolution ──
    // crypto_spot: use the CoinGecko-fed macroCachedContext value (existing path)
    // non-crypto: read `module_constants.mce_config.<assetClass>.macro_modifier`
    //   (xstock_spot seeded as 1.0 placeholder; B79.3 will populate with equity
    //   macro feed). Future asset classes follow same pattern.
    // RUNNING_ISSUES follow-up (Langston Q2 answer): unify crypto's macro source
    //   to module_constants for symmetric resolution; not in this batch.
    let macroModifierValue: number;
    if (assetClass === 'crypto_spot') {
      macroModifierValue = macroContext.modifier.value;
    } else {
      try {
        const v = getCachedConstant<number>('mce_config', 'macro_modifier', {
          exchange: '*',
          assetClass,
          regime: '*',
          strategy: '*',
        });
        macroModifierValue = typeof v === 'number' && Number.isFinite(v) ? v : 1.0;
      } catch {
        // Cold cache or missing row → safe neutral
        macroModifierValue = 1.0;
      }
    }

    // ── B62 + B67.1 + B67.3.5: Regime calculation receives DBS + macro
    //    modifier + tunable regime config. RegimeConfig must be loaded before
    //    computeContext runs (refreshMacroContext resolves it).
    if (this.regimeConfig === null) {
      throw new Error(
        `[B67.3.5] regime config not initialized for ${symbol}. ` +
        `MCE.start() must complete refreshMacroContext() before computeContext is called.`,
      );
    }
    // B68.5 (cheap-tier bundle 2026-05-01): thread per-pair DBS slope into
    // classifier so the Path B sustainability gate can be applied. `slope` is
    // already produced by directional-bias-store per B62/B63 Item 16; if the
    // caller didn't propagate it (legacy callers), default to 0.0 — which means
    // Path B admits at the seed `b68_5DbsSlopeMin=0.0` threshold (DBS slope
    // non-negative). When the gate is recalibrated to a positive threshold, a
    // missing slope here will correctly REJECT Path B.
    // B79.0m.b: null-safe — non-crypto may have undefined propagatedDbs (synthesized neutral above).
    const dbsSlope = propagatedDbs?.slope ?? 0;
    // B.4 foundation (2026-06-03; Langston Chunk-B1 review): resolve the pair's
    // per-class TIME-ANCHORED regime lookbacks via a UNIFORM map lookup keyed on
    // the actual assetClass — NO `if (assetClass===)` branch, no second config
    // source. Crypto resolves 30/14 (parity-asserted == DEFAULT), xStock 120/56.
    // Hard-fail if the class wasn't resolved (a new active class added without a
    // seed) rather than silently using another class's window.
    if (this.regimeLookbacksByClass === null) {
      throw new Error(
        `[B.4] regime lookbacks not initialized for ${symbol}. ` +
        `MCE.start() must complete refreshRegimeConfig() before computeContext.`,
      );
    }
    const lk = this.regimeLookbacksByClass.get(assetClass);
    if (lk === undefined) {
      throw new Error(
        `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` +
        `Mark it active in ASSET_CLASS_REGISTRY + seed regime_classifier momentum_lookback/adx_period.`,
      );
    }
    const regimeConfigForPair = {
      ...this.regimeConfig,
      momentumLookback: lk.momentumLookback,
      adxPeriod: lk.adxPeriod,
    };
    const regimeResult = calculatePairRegime(
      ohlcData,
      directionalBias.score,
      dbsSlope,
      macroModifierValue,
      regimeConfigForPair,
      // B79.0n.MCE: thread the cycle's asset class so xstock_spot signals are
      // classified against xStock regime thresholds, not crypto's.
      assetClass,
    );

    // ── B67.2: tick regime-phase store + compute phase ────────────────────
    // No fallbacks per Kyle directive 2026-04-29: boundaries must be loaded
    // before computeContext runs. Throw if cold-start race produced null.
    if (this.phaseEarlyMaxHours === null || this.phasePrimeMaxHours === null) {
      throw new Error(
        `[B67.2] phase boundaries not initialized for ${symbol}. ` +
        `MCE.start() must complete refreshMacroContext() before computeContext is called.`,
      );
    }
    // B67.3.5: pass historical OHLC + current DBS + regime config so the
    // phase store can backfill `enteredAt` from history on FIRST observation
    // of the pair (cold-pair age inference). Subsequent ticks use the
    // persisted/tracked `enteredAt`. See regime-phase.ts:backfillFromHistory.
    // B-SYMBOL-CLASS-IDENTITY P8: the class is tick()'s first argument — it keys the
    // store AND drives the backfill walk's calculatePairRegime call (one source).
    const phaseAgeMs = regimePhaseStore.tick(assetClass, symbol, regimeResult.regime, now, {
      ohlcData,
      dbsScore: directionalBias.score,
      regimeConfig: this.regimeConfig,
    });
    const phase: RegimePhase = computePhase(
      phaseAgeMs,
      this.phaseEarlyMaxHours,
      this.phasePrimeMaxHours,
    );
    const phaseAgeSeconds = Math.floor(phaseAgeMs / 1000);
    // Detect phase transitions (regime change OR boundary cross) and log.
    // ageMs near zero immediately after a non-zero tick = transition; the
    // store reset enteredAt. Logging is gated to avoid noise on every cycle.
    if (phaseAgeMs === 0) {
      console.log(
        `[B67.2][transition] ${symbol} regime=${regimeResult.regime} phase=${phase} (regime change reset)`,
      );
    }

    const indicators: MarketIndicators = {
      vwap,
      sma,
      currentPrice,
      volume: volume24h,
      high24h,
      low24h,
      atr,
      volatility: regimeResult.volatility,
      momentum: regimeResult.momentum,
      adx: regimeResult.adx,
    };

    // ── Regime context ──
    const weight = getRegimeWeight(regimeResult.regime);
    const allowedStrategies = this.getAllowedStrategies(assetClass, regimeResult.regime); // B-4.7 (#163): per-class

    const regime: RegimeContext = {
      regime: regimeResult.regime,
      confidence: regimeResult.confidence,
      regimeWeight: weight,
      allowedStrategies,
      // B67.2 — phase dimension (per-pair age + computed phase)
      phase,
      phaseAgeSeconds,
    };

    const context: MarketContext = {
      symbol,
      timestamp: now,
      indicators,
      regime,
      raw: regimeResult,
      directionalBias,
      // B67.1: attach macro context for downstream consumers (ablation hooks
      // read `modifier` to populate alternate_decision JSONB). undefined when
      // refresh hasn't happened yet (cold start) so back-compat preserved.
      // B67.1: macro context is always non-null at this point (we threw above
      // if refresh hadn't populated it). Direct reference, not nullable.
      macro: macroContext,
    };

    // Cache — B79.0n.MCE: keyed by (symbol, assetClass) via `cacheKey` above.
    this.cache.set(cacheKey, {
      context,
      expiresAt: now + this.config.cacheTTLMs,
    });

    // B62 A.3 fix #2: track peak cache size for coverage gating
    const currentValidCount = this.countValidEntries();
    if (currentValidCount > this.peakCacheSize) {
      this.peakCacheSize = currentValidCount;
    }

    if (MCE_PER_PAIR_LOG) {
      console.log(
        `[Phase14][MCE] ${symbol}: regime=${regimeResult.regime} conf=${regimeResult.confidence.toFixed(3)} ` +
        `vwap=${vwap.toFixed(2)} sma=${sma.toFixed(2)} atr=${atr.toFixed(4)} ` +
        `vol=${regimeResult.volatility.toFixed(4)} mom=${regimeResult.momentum.toFixed(4)} adx=${regimeResult.adx.toFixed(1)} ` +
        `dbs=${directionalBias.score.toFixed(3)} bias=${directionalBias.category}`
      );
    }

    // B63 Item 16: feed the persistent per-pair DBS store. Store is the source of
    // truth for the end-of-cycle atomic snapshot consumed by all global-DBS readers.
    // B-5.1 (#222): CLASS-GATED — this line predates multi-class MCE and wrote
    // EVERY pair (xstock included, with equity-tape volumes) into the CRYPTO
    // store once xstocks began flowing through computeContext (B79.0m.b);
    // measured 2026-06-12: 24 equity symbols at 52.6% of crypto aggregation
    // weight. Allowlist (not xstock-denylist) so future classes fail safe —
    // each class feeds its OWN store (xstock: the B-PHASE-A2 scanner path).
    if (assetClass === 'crypto_spot') {
      directionalBiasStore.updatePair(
        symbol,
        directionalBias.score,
        directionalBias.sentinelZero,
        volume24h ?? 0
      );
    }

    // Phase 15b B61: observational telemetry (no-op unless DT_PHASE15B_DBS_TELEMETRY=1)
    this.cycleCounter += 1;
    emitMceTelemetry({
      cycleId: this.cycleCounter,
      symbol,
      dbsScore: directionalBias.score,
      dbsCategory: directionalBias.category,
      slopeComponent: directionalBias.components.slopeComponent,
      returnComponent: directionalBias.components.returnComponent,
      emaComponent: directionalBias.components.emaComponent,
      ohlcLen: ohlcData.length,
      atr,
      vol: regimeResult.volatility,
      adx: regimeResult.adx,
      mom: regimeResult.momentum,
      regime: regimeResult.regime,
    });

    // B70 Step 3.4: pair-scan archive — fire-and-forget, try/catch wrapped.
    // Hot path; MUST NOT block the MCE 60s cycle. Defer the dynamic import
    // outcome via setImmediate so even module-resolution latency doesn't
    // touch the cycle.
    setImmediate(() => {
      (async () => {
        try {
          const { archivePairScan } = await import('./data-archive/pair-scan-archiver.js');
          // B-SYMBOL-CLASS-IDENTITY (row 19, #1024) OBJ-3: the row carries the class this context
          // was computed for (computeContext's required `assetClass` parameter), never a guess from
          // the ticker — one ticker can name a crypto pair and a plain-form xStock, and the old
          // safeResolveAssetClass(symbol) here archived both under whichever class the ticker won.
          const atrPct = atr && currentPrice ? (atr / currentPrice) * 100 : undefined;
          archivePairScan({
            capturedAt: now,
            symbol,
            exchange: 'kraken',
            assetClass,
            regimeLabel: regimeResult.regime,
            regimeConfidence: regimeResult.confidence,
            dbsScore: directionalBias.score,
            dbsCategory: directionalBias.category,
            atrPct,
            features: {
              vwap,
              sma,
              currentPrice,
              volatility: regimeResult.volatility,
              momentum: regimeResult.momentum,
              adx: regimeResult.adx,
              high24h,
              low24h,
              volume24h,
              phase,
              phaseAgeSeconds,
              ohlcLen: ohlcData.length,
            },
            modulators: {
              macro_modifier_value: macroModifierValue,
              dbs_slope: dbsSlope,
            },
            scanStageDecision: {
              stage: 'admitted_to_mce',
              admitted: true,
            },
          });
        } catch (err) {
          // Silent — never log on hot path
        }
      })();
    });

    return context;
  }

  // ─── Phase 14: Global Directional Bias ──────────────────────────────────────

  /**
   * B63 Item 16: Global DBS is now served from the persistent per-pair store
   * (directional-bias-store.ts). On each call we publish an atomic snapshot
   * from the store's current state and return its value. Within a single
   * cycle, multiple callers receive the same value.
   *
   * Behavior (see directional-bias-store.ts for full 5-row spec):
   *   - Cold start (no prior snapshot, store below floor) → NEUTRAL/pairCount=0
   *   - Degraded coverage with prior snapshot → last good snapshot, marked stale
   *   - Happy path → fresh snapshot
   *   - Invalid compute → prior snapshot marked stale
   *
   * B-SYMBOL-CLASS-IDENTITY P7: the `volumes` parameter (ignored since B63 —
   * volumes are tracked inside the store per pair) and its only feeder,
   * getCachedVolumes(), are DELETED (DELETED_COMPONENTS_LOG).
   *
   * NOTE: pre-B63 coverage gate (70% of peak cache) is replaced by the store's
   * fixed 20-pair floor. `this.peakCacheSize` remains populated for diagnostics
   * only — no longer gates computation.
   *
   * @returns GlobalDirectionalBias. NEUTRAL/0 on cold-start or below-floor-no-snapshot.
   */
  computeGlobalBias(): GlobalDirectionalBias {
    // B63 Item 16: publish atomic snapshot (reads store, handles all 5 behavior-spec rows).
    const snapshot = directionalBiasStore.publishSnapshot();

    if (!snapshot) {
      // Cold start or below floor with no prior snapshot — return a NEUTRAL
      // placeholder per legacy callers' expectations. Consumers that need to
      // distinguish "no snapshot" from "NEUTRAL global" should use
      // getLatestGlobalDbsSnapshot() directly and check for null.
      return {
        score: 0,
        category: 'NEUTRAL',
        pairCount: 0,
        distribution: { UP_STRONG: 0, UP_MODERATE: 0, UP_WEAK: 0, NEUTRAL: 0, DOWN_WEAK: 0, DOWN_MODERATE: 0, DOWN_STRONG: 0 }
      };
    }

    // Emit a concise log on stale snapshots so operators can see when we're
    // serving a carry-forward value vs a fresh compute.
    if (snapshot.isStale) {
      console.log(
        `[B63 Item 16][MCE] Serving STALE global DBS snapshot: score=${snapshot.value.score.toFixed(3)} ` +
        `coverage=${snapshot.coverage} snapshotAge=${Math.round((Date.now() - snapshot.snapshotTime) / 1000)}s`
      );
    }

    return snapshot.value;
  }

  /**
   * B62 A.3 fix #2: Count non-expired cache entries.
   */
  private countValidEntries(): number {
    const now = Date.now();
    let count = 0;
    for (const entry of this.cache.values()) {
      if (entry.expiresAt > now) count++;
    }
    return count;
  }

  // ─── Lookups ───────────────────────────────────────────────────────────────
  // B-SYMBOL-CLASS-IDENTITY P7: the bare-symbol accessors getCurrentContext(symbol?)
  // and getRegime(symbol?) are DELETED — no caller, and their bare-ticker lookup could
  // never match a class-keyed entry. The per-instrument read is getCachedContext(symbol,
  // assetClass). (DELETED_COMPONENTS_LOG.)

  /**
   * Get allowed strategy keys for a canonical regime.
   * Delegates to CANONICAL_REGIME_STRATEGY_MAP.
   */
  getAllowedStrategies(assetClass: AssetClass, regime: CanonicalRegimeType | string): string[] {
    // B-4.7 (#163): per-class membership (AssetClass is wider than the two
    // materialized classes; unwired classes fail loud like everywhere else).
    const mapping = CANONICAL_REGIME_STRATEGY_MAP[assetClass as 'crypto_spot' | 'xstock_spot']?.[regime as CanonicalRegimeType];
    if (!mapping) return [];
    return mapping.strategies.map(s => s.strategyKey);
  }

  /**
   * Get all cached contexts (for health/diagnostics).
   */
  getAllContexts(): MarketContext[] {
    const now = Date.now();
    const results: MarketContext[] = [];
    for (const entry of this.cache.values()) {
      if (entry.expiresAt > now) {
        results.push(entry.context);
      }
    }
    return results;
  }

  // B-SYMBOL-CLASS-IDENTITY P7: clearCache(symbol?) is DELETED — no caller, and its
  // bare-ticker delete could never remove a class-keyed entry (DELETED_COMPONENTS_LOG).

  // ─── Indicator Computation (same formulas as signal-orchestrator) ──────────

  /**
   * VWAP = sum(typical_price * volume) / sum(volume)
   */
  private computeVWAP(ohlcData: OHLCData[]): number {
    if (ohlcData.length === 0) return 0;

    let sumPriceVolume = 0;
    let sumVolume = 0;

    for (const candle of ohlcData) {
      const typical = (candle.high + candle.low + candle.close) / 3;
      sumPriceVolume += typical * candle.volume;
      sumVolume += candle.volume;
    }

    return sumVolume > 0 ? sumPriceVolume / sumVolume : 0;
  }

  /**
   * SMA = average of last N close prices.
   */
  private computeSMA(ohlcData: OHLCData[], period: number): number {
    if (ohlcData.length < period) return 0;

    const recentPrices = ohlcData.slice(-period).map(c => c.close);
    const sum = recentPrices.reduce((acc, price) => acc + price, 0);
    return sum / period;
  }

  /**
   * B-ATR-BAD-PRINT (#1153): the ONE shared ATR (E3 — a single off-market wick cannot carry it),
   * `server/core/calculations/true-range-atr.ts`. This value is `indicators.atr` → `sizingContext.atr` →
   * every stop/target/reach check and `atr_at_open`.
   * Fewer than `period + 1` bars ⇒ 0, the sentinel every consumer already fails closed on (the normalizer's
   * `invalid_atr`). This used to average a short window instead: a newly listed pair now produces no signal
   * until it has `period + 1` bars, deliberately (Langston, Step 2 C2).
   */
  private computeATR(ohlcData: OHLCData[], period: number): number {
    return atrOrZero(ohlcData, period);
  }

  /**
   * Highest high in last 24 candles.
   */
  private computeHigh24h(ohlcData: OHLCData[]): number {
    if (ohlcData.length === 0) return 0;
    const slice = ohlcData.slice(-24);
    return Math.max(...slice.map(c => c.high));
  }

  /**
   * Lowest low in last 24 candles.
   */
  private computeLow24h(ohlcData: OHLCData[]): number {
    if (ohlcData.length === 0) return 0;
    const slice = ohlcData.slice(-24);
    return Math.min(...slice.map(c => c.low));
  }

  // ─── Diagnostics ──────────────────────────────────────────────────────────

  getStatus(): {
    running: boolean;
    cachedSymbols: number;
    config: MCEConfig;
  } {
    const now = Date.now();
    let activeCached = 0;
    for (const entry of this.cache.values()) {
      if (entry.expiresAt > now) activeCached++;
    }
    return {
      running: this.running,
      cachedSymbols: activeCached,
      config: { ...this.config },
    };
  }
  /**
   * Phase 14.5: Compute global dominant regime from MCE cache
   * Aggregates per-pair regimes across all cached symbols using majority vote.
   * Returns null if cache is empty or all entries expired.
   */
  /**
   * B-4.7 (#162): per-asset-class dominant regime. The pre-B-4.7
   * getDominantRegime() majority-voted across the WHOLE cache — both classes
   * mixed, crypto-dominated (~2:1 cohort sizes) — and was DELETED in this
   * batch (no silent cross-class vote remains; a deliberate cross-class
   * aggregate, if ever wanted, must be designed, not inherited).
   *
   * Cache keys are the shared instrument key (B-SYMBOL-CLASS-IDENTITY P7) —
   * the class filter compares the class parsed back from the key by the key
   * module's inverse, never a string suffix. Returns NULL when fewer than MIN_CLASS_VOTE_PAIRS
   * unexpired entries of the class exist (cold start, or the xStock cohort
   * idle at the weekend boundary / US market holidays — xStocks trade 24/5).
   * Consumers handle null EXPLICITLY (CLASS_IDLE semantics, B_4_7_PRE_AUDIT §5).
   */
  getDominantRegimeForClass(assetClass: AssetClass): { regime: string; avgScore: number; pairCount: number; percentage: number } | null {
    return this.tallyClassRegimeVote(this.collectClassRegimeEntries(assetClass));
  }

  /**
   * B-5 Obj-15a: shared collector — ONE cache pass yielding the exact per-pair
   * tally inputs. Both the consumer-facing vote above and the audit dump below
   * derive from this, so a dumped sample and the reported winner can never
   * come from different iterations.
   */
  private collectClassRegimeEntries(assetClass: AssetClass): Array<{ symbol: string; regime: string; regimeScore: number }> {
    const now = Date.now();
    const entries: Array<{ symbol: string; regime: string; regimeScore: number }> = [];
    for (const [key, entry] of this.cache.entries()) {
      // B-SYMBOL-CLASS-IDENTITY P7: the key module's inverse replaces the hand-written
      // suffix match and slice (DELETED_COMPONENTS_LOG). Every key is written by
      // assetSymbolKey, so a parse refusal here is a defect and throws.
      const parsed = parseAssetSymbolKey(key);
      if (parsed.assetClass !== assetClass) continue; // B-4.7: class filter
      if (now >= entry.expiresAt) continue;    // Skip expired
      const regime = entry.context.regime?.regime;
      if (!regime) continue;
      entries.push({
        symbol: parsed.symbol,
        regime,
        regimeScore: entry.context.raw?.regimeScore ?? 50,
      });
    }
    return entries;
  }

  /** B-5 Obj-15a: the vote math, isolated so it runs over a collected array. */
  private tallyClassRegimeVote(entries: Array<{ symbol: string; regime: string; regimeScore: number }>): { regime: string; avgScore: number; pairCount: number; percentage: number } | null {
    const regimeCounts: Record<string, { count: number; totalScore: number }> = {};
    for (const e of entries) {
      if (!regimeCounts[e.regime]) {
        regimeCounts[e.regime] = { count: 0, totalScore: 0 };
      }
      regimeCounts[e.regime].count += 1;
      regimeCounts[e.regime].totalScore += e.regimeScore;
    }
    const totalPairs = entries.length;
    if (totalPairs < MIN_CLASS_VOTE_PAIRS) return null;

    const sorted = Object.entries(regimeCounts).sort((a, b) => b[1].count - a[1].count);
    if (sorted.length === 0) return null;

    const [regime, stats] = sorted[0];
    return {
      regime,
      avgScore: Math.round(stats.totalScore / stats.count),
      pairCount: totalPairs,
      percentage: Math.round((stats.count / totalPairs) * 100),
    };
  }

  /**
   * B-5 Obj-15a audit dump: per-pair tally inputs + the winner computed from
   * the SAME collected array in the same synchronous pass. The correctness
   * audit retallies `pairs` with an independent implementation and compares
   * EXACT against `winner` (pre-audit-v2 §7 R4 row 1).
   */
  getRegimeVoteDumpForClass(assetClass: AssetClass): {
    pairs: Array<{ symbol: string; regime: string; regimeScore: number }>;
    winner: { regime: string; avgScore: number; pairCount: number; percentage: number } | null;
  } {
    const pairs = this.collectClassRegimeEntries(assetClass);
    return { pairs, winner: this.tallyClassRegimeVote(pairs) };
  }

  /**
   * TEST-ONLY (B-4.7): clear the context cache — vote tests share the
   * singleton with other suites in the same vitest worker; without a clear,
   * entries computed by earlier suites outvote the seeded fixtures (caught
   * by CI run on 4964dd0cb). Throws outside the vitest environment.
   */
  _clearCacheForTests(): void {
    if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
      throw new Error('_clearCacheForTests is test-only');
    }
    this.cache.clear();
  }

  /**
   * TEST-ONLY (B-4.7): seed a context entry directly into the cache so the
   * per-class vote is unit-testable without the full computeContext pipeline.
   * Throws outside the vitest environment.
   */
  _seedCacheForTests(symbol: string, assetClass: AssetClass, regime: string, regimeScore: number, ttlMs: number = 60_000): void {
    if (process.env.NODE_ENV !== 'test' && !process.env.VITEST) {
      throw new Error('_seedCacheForTests is test-only');
    }
    this.cache.set(assetSymbolKey(assetClass, symbol), {
      context: { regime: { regime }, raw: { regimeScore } } as unknown as MarketContext,
      expiresAt: Date.now() + ttlMs,
    });
  }

}

// ─── Singleton ──────────────────────────────────────────────────────────────

let mceInstance: MarketContextEngine | null = null;

export function initMarketContextEngine(config?: Partial<MCEConfig>): MarketContextEngine {
  if (mceInstance) {
    console.log('[Phase14][MCE] Already initialized, returning existing instance');
    return mceInstance;
  }
  mceInstance = new MarketContextEngine(config);
  mceInstance.start();
  return mceInstance;
}

export function getMarketContextEngine(): MarketContextEngine {
  if (!mceInstance) {
    // Auto-init with defaults if not explicitly initialized
    console.log('[Phase14][MCE] Auto-initializing with default config');
    mceInstance = new MarketContextEngine();
    mceInstance.start();
  }
  return mceInstance;
}
