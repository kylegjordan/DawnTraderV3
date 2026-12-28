/**
 * B72 Step 3 — Module-Constants Warmup Bootstrap
 *
 * Prefetches every module_constants module that has sync-read callers (hot-
 * path strategies, MCE classifiers, etc.) so the in-memory cache is populated
 * before any sync caller hits getCachedNumberRequired/getCachedConstant.
 *
 * Pattern per B72 scope §A.3: no silent fallback. If a module read fails
 * here, we throw — the server should not start with cold caches that would
 * blow up at first signal evaluation.
 *
 * Add new modules to PREFETCH_MODULES as B72 promotes more levers from
 * sync-read code paths. The async getConstant() callers do not need to be
 * listed here (they self-prime through loadModule on first read).
 */

import { prefetchModule } from '../services/module-constants-service.js';
// reorg-B2: iterate the canonical regime SSOT (no hardcoded regime strings — regime_mapping_integrity;
// the boot assertion auto-extends if a regime is ever added — Langston Step-4 note 1).
import { CANONICAL_REGIMES } from '../config/canonical-regime-strategy-map.js';
// B-XSTOCK-FEE-CONTRACT (#1010): the signed fee rail, as pure functions (unit-tested).
import { feeRailViolation, makerAboveTakerViolation } from './fee-model-rail.js';

/**
 * Modules whose constants are read from synchronous code paths (strategy
 * detect functions, hot-path classifiers, etc.). Each module here MUST be
 * warmed before the corresponding consumer runs.
 */
const PREFETCH_MODULES = [
  // Commit A: DBS routing guards (strong_bull_trend + 3 mutual-exclusion guards).
  'strategy_dbs_routing_guards',
  // Commit B Slice 1: Dynamic Sizing Engine config.
  'position_sizing',
  // Commit B Slice 2: cross-strategy modules (math kernels + RTB + sizing).
  'roi_gating',           // expectancy.ts per-regime ROI thresholds (5 regimes)
  'expectancy_gates',     // adaptive-thresholds → expectancy.ts (4)
  'queue_admission',      // ready_to_buy_service min queue confidence
  'rtb_ranking',          // ready_to_buy_service finalscore decay + cap
  'rtb_config',           // ready_to_buy_service tcl_warmup_threshold (env-overridable)
  'cost_geometry',        // ready_to_buy_service geometry recalc thresholds
  // Slice 2b — math kernels + observability + governance:
  'vts_scoring',          // vts-real-score.ts decay lambda
  'goals_weighting',      // adaptive-goals-weight.ts AI weight cap
  'dbs_calculation',      // directional-bias-store.ts global DBS sample floor
  'active_sizing',         // active-position-sizing.ts max position buffer factor
  'vts_service',          // vts-service.ts calibration trigger interval
  // 'cost_model' REMOVED (B-XSTOCK-FEE-CONTRACT, #133/#134): all five rows had zero code readers and the
  // module is deleted by 2026-09-11-b-xstock-fee-contract.sql — listing it here would refuse boot on 0 rows.
  'learning_governance',  // learning-cooldown.ts min batch size (regime=TRANSITION)
  // Slice 2c — pattern pool, drift, paper exec, orchestrator timing:
  'pattern_pool_gates',   // pattern-filter-profile.ts RSI bounds + guardrails
  'drift_detector',       // drift-descriptions.ts boundaries
  'active_execution',      // active-execution-engine.ts intervals
  'signal_orchestrator',  // signal-orchestrator.ts evaluation/refresh intervals
  // Slice 2d — VTS runner caps + regime age:
  'vts_runner',           // vts-runner.ts max_concurrent / max_open / cooldown / hash tolerance + expiry
  'regime_age',           // regime-age-factor.ts Path A momentum floor
  // Slice 3 — per-strategy modules (10-19 levers each, bulk-read via getCachedNumbersForModule):
  'strategy.adaptive_flow',
  'strategy.volatility_edge',
  'strategy.defensive_hedge',
  'strategy.inside_bar_reversal',
  'strategy.morning_star',
  'strategy.pivot_shift',
  'strategy.reverse_impulse',
  'strategy.support_bounce',
  'strategy.strong_bull_trend',
  // B79.0m.a — strategy_gates moved from code constant XSTOCK_SPOT_ENABLED_STRATEGIES
  // to DB rows. isStrategyEnabledForAssetClass (sync caller from SQE) reads via
  // getCachedConstant; this module MUST be warm before SQE evaluation.
  'strategy_gates',
  // (B79.0m.b's 'mce_config' — whose only row was the xStock macro_modifier stand-in —
  // is removed with B67.1's multiplier, B-NEWS-ALTDATA-LAYER P9-4: the migration deletes
  // that row and a zero-row prefetch refuses at boot, so the two move together.)
  // Slice 4 — HIGH-risk:
  'sqe_config',           // SQE primary admission gates (precedence: screener_filters → sqe_config → static mirror)
  'expectancy_kernel',    // pWin floor/ceiling (caller-injected into pure-math kernel)
  'entry_gate',           // B-ENTRY-GATE (#1224): entry window + cheaper-side + friction-coverage shadows at the fill
  'directional_integrity',// DI→pWin scaling factor (caller-injected)
  // B72.1 — strategy-modes naming reseed:
  'governance_modes',     // strategy-modes confidence floors (NORMAL/DEFENSIVE/SURVIVAL)
  // B72.1 — carry-over source-side wiring (rows pre-seeded under B72 main):
  'adaptive_weights',     // adaptive-manager.ts default_decay_rate (lazy getter)
  'concentration_risk',   // risk-concentration.ts Directive 9.4 covariance guards
  'guardrail_defaults',   // trade-safety.ts fallback (max total exposure pct; the max-open-trades default row was removed by B-SIZING-DEC-RESTORE obj-4)
  'goal_alignment',       // pre-execution-validator.ts atomic 4-weight alignment block + thresholds
  'strategy_profiles',    // pre-execution-validator.ts per-strategy risk/consistency profile
  // B72.2 — in-class quant strategies (detect* methods in strategy-engine.ts):
  'strategy.vwap_pullback',
  'strategy.abcd_long',
  'strategy.sma_trend_ride',
  'strategy.breakout',
  'strategy.mean_reversion',
  'strategy.range_trade',
  'strategy.vwap_bounce',
  'strategy.liquidity_trap',  // operationally disabled but params still tunable
  'strategy.dhma',
  // ITEM-4 step 2 (2026-06-10): per-source calibration epochs (D9 anti-mixing stamp).
  'calibration_epoch',
  // ITEM-4 step 3 (2026-06-10): the live-engine Phase-21 gate (read fail-closed at the route).
  'live_engine_gate',
  // P19-B8.5j (2026-07-24): the max-hold master switch — enabled_paper / enabled_live /
  // enabled_vts booleans, read sync at the two force-close enforcement sites
  // (active-execution-engine.ts checkExitConditions + vts-runner real/shadow passes).
  // MUST be warm or the sync read throws; the reader treats a throw as OFF (fail-safe).
  'max_hold_switch',
  // B-4.5 (2026-06-11): DB-governed per-class fees (Kraken cross-platform Tier 1).
  // Merged over the static friction modules at getFrictionForAssetClass — the
  // hot scan path reads this cache synchronously every cycle. MUST be warm.
  'fee_model',
  // B-5 AMR (2026-06-11): the AMR body's DB-governed surface. amr_friction_sample
  // is read synchronously in the xstock scan cycle (chunk 0a) — MUST be warm;
  // the rest are read each MCE cycle by the weather aggregator + gates.
  'amr_runtime',          // 3-state flag per class (disabled|shadow|active)
  'amr_response_dials',   // per-(mode,class) dials + slot caps + allowances
  'amr_weather_rules',    // per-class thresholds/dwell/weights (provenance in migration)
  'amr_friction_sample',  // xstock measured-spread store knobs (sync in scan cycle)
  'amr_input_health',     // Obj-15b sentinel rails (R1-R5)
  'amr_external_equity',  // Obj-14b equity feed knobs (CBOE/FRED/ECB sources)
  'ranking_context_bonus',// Obj-10 (#217) shadow terms + bull-compat mapping
  // P19-B7.2 (2026-07-01): per-asset-class maker/taker entry-decision haircut
  // knobs (adverse-selection base/slope, non-fill cost + urgency deltas, pFill,
  // hard-floor, ladder time budget) — read synchronously by the shared
  // decideMakerTaker caller in the signal-gen hot path. MUST be warm; fail-hard
  // on missing rows (START TIGHT seeds live in the B7.2 migration).
  'maker_taker',
  // P19-B8.2: friction-divergence auto re-anchor knobs (max_divergence_bps,
  // min_notional_delta_max, min_reanchor_interval_ms, impact_k, ratio band) —
  // read synchronously at the trade-open seam. Seeds live in the B8.2 migration
  // (CONSERVATIVE PLACEHOLDERS pending Phase-25 calibration); fail-hard on
  // missing rows per rule 15.
  'friction_divergence',
  // P19-B8.5a (OBJ-1): the flat measured pWin base rate that replaces finalScore as
  // decideMakerTaker's signalStrength (de-contamination — finalScore is anti-predictive,
  // r=−0.140). Per-class rows (crypto 0.295 / xstock 0.317) + wildcard 0.307, pinned to
  // OLD Claude's 12,140-trade post-B62 probe (P25_SCORING_STACK_PRESTUDY §4; Wilson CIs
  // in the seed migration). PLACEHOLDER until the Phase-25 calibrated pWin (#399a) — a
  // DB knob so recalibration is a SQL UPDATE, never a code edit (rule 15). Read
  // synchronously in the signal-gen + RTB-refresh + VTS hot paths. MUST be warm.
  'scoring_base',
  // P19-B8.5 (EXPLORATION LANE): paper-only lane knobs (enabled kill-switch,
  // daily_budget, base_floor_pct, anneal_step_trades/pct, policy_version) — read
  // synchronously by checkExplorationAdmit on every NetEV-only SQE failure in the
  // signal-gen hot path. MUST be warm: getCachedConstant THROWS on a cold module,
  // which fail-closes the lane on EVERY consult (the exact silent-lane defect
  // found live 2026-07-15 — 282 EXPLORATION_ERR 'module not warm' stderr lines,
  // zero admits). Seeds live in the B8.5 exploration-lane migration (both classes).
  'exploration_lane',
  // P19-B8.5: exit-integrity knobs — max_consecutive_price_skips (the venue-only
  // skip-escalation rail, read synchronously in the exit monitor whenever a tick
  // has no venue price) + post_stop_reentry_cooldown_minutes (the #509 stop→
  // re-entry guard at the RTB queue seam). MUST be warm. NOTE: the module's
  // original tenant, max_fallback_deviation_pct (the C prong-2 sanity gate), was
  // RETIRED with its gate by the venue-only cut — its rows are deleted in the
  // B8.5 venue-only migration; the module itself stays warm for the two knobs
  // above (seeds: exit-integrity + venue-only migrations).
  'exit_integrity',
  // P19-B8.5e (`#548`): the risk-derived mark-staleness knobs. Read SYNCHRONOUSLY in the
  // exit monitor for every xStock position on every evaluation tick, so the module MUST be
  // warm or the sync read throws and every xStock position fail-safe-skips.
  // ⚠️ ADDING THE BOOT ASSERTION WITHOUT ADDING THIS LINE TOOK STAGING DOWN (2026-07-22):
  // the assertion's own message said "migration has not been applied" while the rows were
  // in fact seeded — the real cause was the module not being prefetched, visible only in the
  // wrapped error. A knob in `module_constants` is NOT usable from a sync caller until its
  // module is listed HERE. Seeds: 2026-07-21-p19-b8-5e-mark-staleness-knobs.sql.
  'mark_staleness',
  // B-XSTOCK-FEED-SANITY (#943): the book-state guard's thirteen xstock_spot knobs. Same rule as the
  // line above — the exit loop reads them SYNC on every tick; unlisted = every read throws.
  // Seeds: 2026-09-03-b-xstock-feed-sanity.sql + 2026-10-10-b-xstock-bid-trigger-reland-inca.sql (the 13th). Asserted at boot below (count + ranges).
  'book_state',
  // `8a-P4c` increment 3 (Langston Step-4 BLOCKER-1, 2026-09-30): the VTS xStock exit guard's spread ceiling — read SYNC
  // on every xStock VTS exit look, both lanes. Unlisted = every look refuses. Seeds: 2026-09-30-b-price-side-8a-p4c-inc3.sql.
  // Asserted at boot below.
  'vts_xstock_touch',
  // `#1123` (the class fix that came with BLOCKER-1): `strategy.orb` = B79.0d's ORB thresholds, read sync but never listed
  // here. Behaviourally inert today — ORB's `strategy_gates` row is disabled, so `orb.ts` returns one branch before this
  // read — listed so the eventual gate flip is not also a cold-cache fault. The swept regression in
  // `b-price-side-8a-p4c-inc3-guard.test.ts` keeps this list whole.
  'strategy.orb',
  // B-FEED-HEALTH-GRADE-ARM (#1123, sprint row 3a): the per-class feed-liveness thresholds (`warning_age_ms`,
  // `critical_age_ms`, xStock `warmup_grace_ms`) read sync by `feed-integrity-monitor.ts` `tryGetConfig`. Unlisted, every read
  // threw "not warm" and the grade silently returned healthy (P19-B6.7's alarm, disarmed since 2026-06-26). Listing it ARMS
  // the grade; the same commit gives its dashboard alerts a clear path (acknowledged on recovery) — the guard test's last
  // declared exception, now empty. Seeds: 2026-06-26-p19-b6-7-feed-health-seed.sql (asserts count = 5).
  'feed_health',
  // B-VENUE-QUIET-ALERTING (#526/#994/#638, row 3a1): the venue-quiet delivery thresholds (quiet/thin ticking counts,
  // duration escalation, stuck-resolve bound), read sync by venue-quiet-alerting.ts. Seeds: 2026-10-07-b-venue-quiet-alerting.sql.
  'venue_quiet',
  // B-PRICE-SIDE-BY-JOB row 8c (switch-on): the crypto level-build knobs (age ceiling, spread plausibility, drift reference),
  // read sync at every crypto signal birth and the VTS level-build shadow. Seeds: 2026-11-08-b-price-side-8c-level-build-knobs.sql.
  'level_basis',
  // B-RTB-PROMOTION-RETRY-STORM (#1136): the per-class promotion cap and park length, read sync in the promotion finalize
  // (ready_to_buy_service._promotionSetting). Unwarmed, every read would throw, and a throwing read makes the setting
  // unreadable, which refuses the promotion (promotion_setting_unresolved): promotions would halt, not run uncapped.
  // The gate below only proves the module is non-empty; the migration's own check block is what requires all 8 rows.
  // Seeds: 2026-12-04-b-rtb-promotion-retry-storm.sql.
  'rtb_promotion',
  // B-BALANCE-CORRECTNESS-PROOF (#614, row 87a) OBJ-6: the money-held refusal-page threshold `refusal_alert_streak`, read
  // sync by money-held-refusal-alert.ts on every refusal. Unlisted, the read throws and the page fires on the FIRST refusal
  // (louder, never silent); listed, it pages after N consecutive refused calls (N = 10, pre-audit §D.8 r3).
  // Seeds: 2026-12-27-b-balance-correctness-proof-money-held-streak-seed.sql (checks the one global row).
  'money_held',
  // Future: more Slice 2/3/4 modules added here as source replacements ship.
];

let started = false;

/**
 * ITEM-4 boot assertion: all three per-source `calibration_epoch` rows are present and valid.
 * B-EPOCH-PARITY-FENCE P5.2: whole numbers >= 1 only, the same rule `getCalibrationEpoch` applies,
 * so boot refuses a fractional row instead of letting each later stamp throw. Exported for its unit test.
 */
export function assertCalibrationEpochRows(epochs: Record<string, number>): void {
  for (const source of ['vts', 'paper_sim', 'live'] as const) {
    const v = epochs[source];
    if (!Number.isFinite(v) || !Number.isInteger(v) || v < 1) {
      throw new Error(
        `[ITEM4][warmup] calibration_epoch row for source='${source}' missing or invalid — ` +
        `migration drizzle/migrations/2026-06-10-item4-step2-calibration-epoch.sql ` +
        `has not been (fully) applied. Apply migration before starting server.`,
      );
    }
  }
}

export async function warmModuleConstantsForSyncCallers(): Promise<void> {
  if (started) return;
  for (const moduleName of PREFETCH_MODULES) {
    const rowCount = await prefetchModule(moduleName);
    // eslint-disable-next-line no-console
    console.log(`[B72][warmup] prefetched module_constants module='${moduleName}' rows=${rowCount}`);
    if (rowCount === 0) {
      // Hard fail per Kyle directive: no silent fallback. If the migration
      // didn't seed rows, server should not start.
      // Names the module, not a migration: each module has its own seed file (see its comment in PREFETCH_MODULES
      // above). Naming the 2026-05-05 B72 file for every module misdirected the reader (row 87a, Langston C-1;
      // the 2026-07-22 misdiagnosis recorded above is the same failure).
      throw new Error(
        `[B72][warmup] module '${moduleName}' has zero rows in module_constants — ` +
        `the migration that seeds this module has not been applied to this database ` +
        `(its seed file is named beside '${moduleName}' in PREFETCH_MODULES). Apply it before starting the server.`,
      );
    }
  }

  // ITEM-4 step 2 (Langston Step-4 required addition): the calibration_epoch
  // module needs more than the generic zero-row gate — a PARTIAL seed (e.g. 2
  // of 3 sources) would pass non-zero yet still throw mid-trade-close at the
  // first read of the missing source, inside try/catch-wrapped close paths
  // (= silent learning outage). Assert ALL THREE per-source rows at boot so
  // "migration didn't apply" is a deterministic deploy-time failure.
  {
    const { getCachedNumbersForModule } = await import('../services/module-constants-service.js');
    const epochs = getCachedNumbersForModule('calibration_epoch', {
      exchange: '*', assetClass: '*', strategy: '*', regime: '*',
    });
    assertCalibrationEpochRows(epochs);
    console.log(`[ITEM4][warmup] calibration_epoch verified: vts=${epochs.vts} paper_sim=${epochs.paper_sim} live=${epochs.live}`);
  }

  // B-EPOCH-PARITY-FENCE P7.4 + P7.5: the boundary ledger must reconcile to the live epochs (cells, chain, end = live).
  // Warn-only by design: a break raises one operational alert and boot continues; the function never throws.
  {
    const { checkCalibrationEpochLedger } = await import('./calibration-epoch-ledger-check.js');
    await checkCalibrationEpochLedger();
  }

  // B-4.5 (scope objective 1): fee_model needs more than the generic zero-row
  // gate — a PARTIAL seed (one class present, the other missing) passes
  // non-zero yet hard-fails mid-scan at the first friction merge for the
  // missing class. Assert BOTH constants for BOTH spot classes at boot so
  // "migration didn't apply" is a deterministic deploy-time failure.
  {
    const { getCachedNumberRequired } = await import('../services/module-constants-service.js');
    const fees: Record<string, number> = {};
    for (const assetClass of ['crypto_spot', 'xstock_spot'] as const) {
      for (const constant of ['spot_taker_fee', 'spot_maker_fee'] as const) {
        let v: number;
        try {
          v = getCachedNumberRequired('fee_model', constant, {
            exchange: '*', assetClass, strategy: '*', regime: '*',
          });
        } catch (err) {
          throw new Error(
            `[B45][warmup] fee_model.${constant} for asset_class='${assetClass}' missing or non-numeric — ` +
            `migration drizzle/migrations/2026-06-11-b45-fee-model-tier1.sql ` +
            `has not been (fully) applied. Apply migration before starting server. (${(err as Error).message})`,
          );
        }
        // B-XSTOCK-FEE-CONTRACT (#1010): the rail is PER CONSTANT — taker is a cost in (0, 5%];
        // maker may be a venue REBATE, down to MAKER_REBATE_FLOOR (fee-model-rail.ts).
        const railViolation = feeRailViolation(assetClass, constant, v);
        if (railViolation) throw new Error(railViolation);
        fees[`${assetClass}.${constant}`] = v;
      }
      // …and PER CLASS once both are read: a maker fee above the taker fee is not a schedule.
      const makerAboveTaker = makerAboveTakerViolation(
        assetClass, fees[`${assetClass}.spot_maker_fee`], fees[`${assetClass}.spot_taker_fee`],
      );
      if (makerAboveTaker) throw new Error(makerAboveTaker);
    }
    console.log(
      `[B45][warmup] fee_model verified: crypto taker=${fees['crypto_spot.spot_taker_fee']} maker=${fees['crypto_spot.spot_maker_fee']} | ` +
      `xstock taker=${fees['xstock_spot.spot_taker_fee']} maker=${fees['xstock_spot.spot_maker_fee']}`,
    );
  }

  // B-CLASS-LEG-FILL-MODE (#1170): module non-emptiness is not enough. Assert
  // both legs for both supported classes so a partial migration fails at boot,
  // before a signal can be reinterpreted by whichever rows happened to exist.
  {
    const { resolveFillPolicy } = await import('../services/maker-taker-config.js');
    const verified: string[] = [];
    for (const assetClass of ['crypto_spot', 'xstock_spot'] as const) {
      for (const leg of ['entry', 'target_exit'] as const) {
        verified.push(`${assetClass}.${leg}=${resolveFillPolicy(assetClass, leg)}`);
      }
    }
    console.log(`[B-CLASS-LEG-FILL-MODE][warmup] verified ${verified.join(' ')}`);
  }

  // B-5 AMR (Obj-2 boot assertion): explicit per-class rows must exist for
  // every ACTIVE class x mode across the AMR-governed modules — a partial
  // seed passes the generic zero-row gate yet hard-fails mid-cycle inside
  // try/catch-wrapped paths (= silent posture outage). Wildcards are
  // inactive-class fallbacks ONLY (B79.TEC explicit-row pattern).
  {
    const { getCachedNumberRequired } = await import('../services/module-constants-service.js');
    const ACTIVE_CLASSES = ['crypto_spot', 'xstock_spot'] as const;
    const MODES = ['normal', 'aggressive', 'defensive', 'survival'] as const;
    for (const assetClass of ACTIVE_CLASSES) {
      const key = { exchange: '*', assetClass, strategy: '*', regime: '*' };
      for (const mode of MODES) {
        for (const dial of ['position_size_multiplier', 'stop_loss_distance_multiplier', 'take_profit_distance_multiplier', 'entry_cooldown_multiplier', 'slot_cap'] as const) {
          getCachedNumberRequired('amr_response_dials', mode + '_' + dial, key);
        }
        getCachedNumberRequired('governance_modes', mode + '_mode_confidence_floor', key);
      }
      for (const rule of ['friction_score_choppy', 'friction_score_stormy', 'dbs_abs_choppy', 'dbs_abs_stormy', 'ev_gap_window_n', 'dwell_min_epochs', 'relax_confirm_epochs', 'favorable_min_score'] as const) {
        getCachedNumberRequired('amr_weather_rules', rule, key);
      }
    }
    // xstock-only store knobs (chunk 0a sync reads in the scan cycle):
    const xk = { exchange: '*', assetClass: 'xstock_spot', strategy: '*', regime: '*' };
    for (const c of ['freshness_window_seconds', 'min_fresh_names', 'warmup_cycles'] as const) {
      getCachedNumberRequired('amr_friction_sample', c, xk);
    }
    console.log('[B-5][warmup] AMR per-class rows verified (dials/floors/rules x 2 classes x 4 modes + friction-sample knobs)');

    // Obj-10 SPY pin 1: lookback must fit INSIDE the stored 15m-bar window
    // (xstock_spot_ohlc_15m_snapshot holds ~729 bars; a lookback beyond the
    // window would silently truncate the trend baseline).
    const spyLookback = getCachedNumberRequired('ranking_context_bonus', 'spy_trend_lookback_bars', xk);
    if (!(spyLookback >= 2 && spyLookback <= 600)) {
      throw new Error(`[B-5][warmup] spy_trend_lookback_bars=${spyLookback} outside [2, 600] (stored window ~729 bars) — refusing to start.`);
    }
  }

  // ── P19-B8.5e (`#548`, 2026-07-22): mark-staleness knobs must be seeded for xStock ─────
  // These decide whether a mark is fresh enough to evaluate a stop/target against. A missing
  // row must be a DEPLOY-time failure, never a silent default: the exit path's fail-safe on a
  // cold knob is to SKIP the position, so an unseeded deploy would silently stop managing
  // every xStock position while looking healthy. Fail loud at boot instead.
  //
  // ★ xstock_spot ONLY — crypto is DELIBERATELY absent (Langston ruling 2026-07-22). The σ_rate
  // read-path exists only for xStock; a seeded crypto row would be a live-looking ceiling with
  // no runtime source. Asserting crypto here would make the server refuse to boot over rows we
  // intentionally never seed. Do NOT "helpfully" add crypto to this loop — absent beats inert.
  {
    const { getCachedNumberRequired } = await import('../services/module-constants-service.js');
    const k = { exchange: '*', assetClass: 'xstock_spot' as const, strategy: '*', regime: '*' };
    for (const c of [
      'budget_k', 'null_stop_budget_pct', 'floor_ms', 'cap_ms',
      'sigma_min_observations', 'sigma_classwide_percentile',
      'sigma_window_ms', 'sigma_refresh_after_ms', 'sigma_max_age_ms', 'sigma_query_timeout_ms',
      'cold_mark_max_ms', // B-PRICE-STALENESS-BOUND P1b: migration 2026-10-11-b-price-staleness-bound.sql
    ] as const) {
      try {
        getCachedNumberRequired('mark_staleness', c, k);
      } catch (err) {
        throw new Error(
          `[P19-B8.5e][warmup] mark_staleness.${c} for asset_class='xstock_spot' missing — ` +
          `migration drizzle/migrations/2026-07-21-p19-b8-5e-mark-staleness-knobs.sql has not been applied. ` +
          `Without it every xStock position fail-safe-skips its exit evaluation. (${(err as Error).message})`,
        );
      }
    }
    // Coherence, not just presence: an inverted floor/cap would make every ceiling collapse
    // onto one bound, silently disabling the per-symbol behaviour this batch exists to add.
    const floorMs = getCachedNumberRequired('mark_staleness', 'floor_ms', k);
    const capMs = getCachedNumberRequired('mark_staleness', 'cap_ms', k);
    if (!(capMs > floorMs)) {
      throw new Error(`[P19-B8.5e][warmup] mark_staleness cap_ms=${capMs} must exceed floor_ms=${floorMs} — refusing to start.`);
    }
    // B-PRICE-STALENESS-BOUND P1b: the cold-mark allowance is a wait, capped by the ceiling at the read site — a value at or
    // below zero would refuse every replayed mark forever, one above the cap could never bind.
    const coldMs = getCachedNumberRequired('mark_staleness', 'cold_mark_max_ms', k);
    if (!(coldMs > 0 && coldMs <= capMs)) {
      throw new Error(`[B-PRICE-STALENESS-BOUND][warmup] mark_staleness cold_mark_max_ms=${coldMs} outside (0, cap_ms=${capMs}] — refusing to start.`);
    }
    const budgetK = getCachedNumberRequired('mark_staleness', 'budget_k', k);
    if (!(budgetK > 0 && budgetK < 1)) {
      throw new Error(`[P19-B8.5e][warmup] mark_staleness budget_k=${budgetK} outside (0,1) — a budget ≥1 would tolerate being blind to the ENTIRE distance to the stop. Refusing to start.`);
    }
    const maxAgeMs = getCachedNumberRequired('mark_staleness', 'sigma_max_age_ms', k);
    const refreshMs = getCachedNumberRequired('mark_staleness', 'sigma_refresh_after_ms', k);
    if (!(maxAgeMs > refreshMs)) {
      throw new Error(`[P19-B8.5e][warmup] mark_staleness sigma_max_age_ms=${maxAgeMs} must exceed sigma_refresh_after_ms=${refreshMs}, or every cached σ expires before its refresh is due and every position floors. Refusing to start.`);
    }
    console.log('[P19-B8.5e][warmup] mark_staleness knobs verified for xstock_spot (10 rows + floor<cap, 0<budget_k<1, refresh<maxAge)');
  }

  // ── B-XSTOCK-FEED-SANITY (#943) — the book-state guard's knobs, asserted at BOOT. ──────────────
  // Same reasoning as the mark_staleness block above: the guard's fail-safe on a cold or missing
  // knob is to REFUSE the tick (its own skip reason), so an unseeded deploy would silently stop the
  // guard while the server looked healthy. The fourteen names, the count and the ranges are asserted
  // by `assertBookStateKnobsAtBoot`, which reads the SAME `BOOK_STATE_KNOBS` array the seed and the
  // resolver read — one list, so the three cannot drift (Langston Step-2 condition C2, #641).
  // xstock_spot ONLY, for the same reason as above: no crypto read-path exists for this guard.
  {
    const { assertBookStateKnobsAtBoot } = await import('../asset_classes/xstock_spot/book-state-config.js');
    const r = assertBookStateKnobsAtBoot();
    console.log(`[B-XSTOCK-FEED-SANITY][warmup] book_state knobs verified for xstock_spot (14 rows; enabled=${r.enabled} spread_blown=${r.spread_blown_enabled} ceiling=${r.ri_abs_spread_ceiling_pct}% k_rel=${r.single_side_departure_k_rel} floor=${r.single_side_departure_floor_pct}% hold=${r.other_side_hold_pct}% cap=${r.hollow_skip_cap} feed_read=${r.feed_read_enabled} ri_ceiling=${r.ri_abs_spread_ceiling_pct}%)`);
  }

  // ── `8a-P4c` increment 3 (Langston Step-4 BLOCKER-1) — the VTS xStock exit spread ceiling, asserted at BOOT. ────────
  // Same reasoning as book_state above: the guard fails CLOSED on a cold or missing knob (no xStock VTS exit decision),
  // which would read as quiet rather than broken. xstock_spot only — crypto VTS exits use their own touch ceilings.
  {
    const { assertVtsXstockTouchKnobsAtBoot } = await import('../asset_classes/xstock_spot/vts-xs-touch-config.js');
    const v = assertVtsXstockTouchKnobsAtBoot();
    console.log(`[8a-P4c][warmup] vts_xstock_touch.exit_max_spread_fraction verified for xstock_spot (${v})`);
  }

  // ── row `8c` (switch-on) — the crypto level-build knobs, asserted at BOOT. ───────────────────────────────────────────
  // A crypto signal whose level basis cannot be judged is REFUSED (condition 1: no mid fallback), so a cold or missing knob
  // would refuse every crypto birth and read as a quiet market. Failing the boot makes it loud instead.
  {
    const { assertLevelBuildKnobsAtBoot } = await import('../core/trading/level-build-config.js');
    const k = assertLevelBuildKnobsAtBoot();
    console.log(`[8c][warmup] level_basis knobs verified for crypto_spot (maxAgeMs=${k.maxAgeMs} maxSpread=${k.maxSpreadFraction} driftRef60s=${k.driftRef60s})`);
  }

  // reorg-B2 (Piece A/B, 2026-06-20): per-class ROI gate + target-floor/min-RR must be seeded
  // for BOTH active spot classes. A partial seed passes the generic zero-row gate yet hard-fails
  // mid-signal at the first per-class resolve (silent gate-off / wrong-bound) — so assert at boot.
  // Cold-start warmup that THROWS, NEVER a silent global fallback (Langston Step-2 / §11 / #10).
  {
    const { getCachedNumberRequired } = await import('../services/module-constants-service.js');
    for (const assetClass of ['crypto_spot', 'xstock_spot'] as const) {
      const k = { exchange: '*', assetClass, strategy: '*', regime: '*' };
      // B-REACH-BASELINE-ADJUST (P-6): `target_floor_pct` removed from this list with the constant.
      // `min_rr` stays FIRST-CLASS here for the same reason it replaced it in the gate resolver — it is
      // the per-class row with no global '*' fallback, so its absence is what refuses an unknown class.
      for (const c of ['roi_flex_multiplier', 'roi_absolute_min', 'roi_absolute_max', 'min_rr', 'reach_atr_max'] as const) {
        try {
          getCachedNumberRequired('expectancy_gates', c, k);
        } catch (err) {
          throw new Error(
            `[reorg-B2][warmup] expectancy_gates.${c} for asset_class='${assetClass}' missing — ` +
            `migration drizzle/migrations/2026-06-20-reorg-b2-per-class-roi-target.sql has not been applied. ` +
            `Apply migration before starting server. (${(err as Error).message})`,
          );
        }
      }
      for (const regime of CANONICAL_REGIMES) {
        try {
          getCachedNumberRequired('roi_gating', 'min_roi', { exchange: '*', assetClass, strategy: '*', regime });
        } catch (err) {
          throw new Error(
            `[reorg-B2][warmup] roi_gating.min_roi for asset_class='${assetClass}' regime='${regime}' missing — ` +
            `reorg-B2 migration not (fully) applied. (${(err as Error).message})`,
          );
        }
      }
    }
    console.log('[reorg-B2][warmup] per-class ROI gate + target-floor/min-RR verified (expectancy_gates + roi_gating × 2 classes)');
  }

  started = true;
}
