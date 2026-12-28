/**
 * B67.0 — Factor Ablation Emitter
 *
 * Captures, on every regime classification, the real classifier decision plus
 * N alternate decisions (one per confidence-modifying factor). Each alternate
 * is computed elsewhere as "what would the classifier have decided if this
 * factor were absent?" — this service just persists the records.
 *
 * The nightly replay-ablation.ts job picks up these rows after the corresponding
 * trade closes, replays each alternate against the actual price path, and
 * populates `replay_outcome` + `replay_completed_at`.
 *
 * Key design points (per BATCH_67_SCOPE.md §4 + BATCH_67_PRE_AUDIT.md §6.4):
 *
 * - Confidence-modifying factors covered (each adds rows to this table): B67.1
 *   macro modifier, B67.2 phase dimension, B67.4 outcome feedback, B68.1 multi-
 *   timeframe DBS agreement, B68.2 volume regime, B68.3 pair correlation, B68.4
 *   regime age, B68.5 Path B sustainability.
 *
 * - Admission-gating factors (B67.3 per-underlying limits) use a separate
 *   universe-split A/B mechanism (deterministic pair_id_hash on the trade
 *   record). This emitter does NOT handle B67.3.
 *
 * - Emit is gated on `module_constants.ablation_framework.b67_0_ablation_emit_enabled`.
 *   Setting it to `false` disables emit globally without code change. If the
 *   row is MISSING, emit continues and one system alert is raised per process
 *   (B-VTS-REPLAY-GAPS P-5.2) — a missing setting is reported, never defaulted
 *   in silence.
 *
 * - Emit is fire-and-forget. We intentionally do NOT await persistence in the
 *   hot path because any DB latency on the classifier's per-pair cycle would
 *   compound across pairs. Errors are logged but do not propagate — the
 *   classifier continues regardless of emitter health.
 *
 * - Storage growth is linear in factor_count × signal_count. Estimated 1k rows
 *   per day at current VTS scale (10 factors × 100 signals/day). Retention
 *   policy lives in `b67_0_alternates_retention_days` (default 90) and is
 *   enforced by replay-ablation.ts (deletes rows older than retention threshold
 *   after rolling up daily aggregates).
 *
 * Reference: BATCH_67_SCOPE.md §4
 * Schema:    shared/schema.ts :: regimeFactorAlternates
 * Migration: drizzle/migrations/2026-04-28-b67-0-regime-factor-alternates.sql
 */

import { db } from '../db.js';
import { regimeFactorAlternates, type InsertRegimeFactorAlternate } from '../../shared/schema.js';
import { getConstant, GLOBAL_KEY } from './module-constants-service.js';
import { addAlert } from './system-alerts.js';
// BATCH_82 (2026-05-14): AssetClass enum import for the required `assetClass`
// parameter threaded through emitAblationRecord(). Caller MUST resolve and pass
// — no default, no silent fallback (CLAUDE.md §11 + §5 #15 NO PATCHES).
import type { AssetClass } from '../../shared/asset-classes.js';
// B-MEASUREMENT-BUILD-STAMP P-6 (KD-284): the writing process's boot, stated on every insert into a population table.
import { bootId as writerBootId } from '../core/process-identity.js';

/**
 * B76 (2026-05-06) — Calibration framework version marker.
 *
 * Stamped into `realDecision.metadata.calibrationFrameworkVersion` on every
 * row written post-B76. Distinguishes chain-final rows (this version) from
 * pre-B76 rows where `realDecision.confidence` was raw classifier output and
 * each alternate's confidence was mid-chain at point-of-fire (structurally
 * mixing raw-vs-mid-chain values).
 *
 * Aggregator queries that surface the b67_1 per-input factors and
 * b67_2_phase_dimension MUST filter on this marker — those factors are FIRST
 * in the chain, so pre-B76 rows had
 * shift = 0 by construction; mixing pre/post-B76 contaminates the post-B76
 * window with structurally-biased noise. Other 7 factors don't need the
 * filter — predictive lift cancels first-order bias by construction.
 *
 * If a future framework version revises the chain composition or alternate-
 * computation contract, bump this constant and add the new value to the
 * aggregator's accepted version set.
 */
export const CALIBRATION_FRAMEWORK_VERSION = 'b76_chain_final' as const;
export type CalibrationFrameworkVersion = typeof CALIBRATION_FRAMEWORK_VERSION;

/**
 * The real (or alternate) regime classification decision.
 *
 * Captures the minimum information needed to (a) describe what the classifier
 * decided and (b) replay the trade outcome under that decision later. Schema
 * intentionally permissive — additional fields can be added without schema
 * change because real_decision and alternate_decision are JSONB.
 */
export interface RegimeDecision {
  /** Regime label string per `CANONICAL_REGIMES` — e.g., 'TREND_FRIENDLY_STABLE'. */
  regimeLabel: string;
  /** Classifier confidence, 0..1, after all modulators applied (or absent). */
  confidence: number;
  /** Whether the signal would admit downstream under this decision. */
  admissionPossible: boolean;
  /** Optional regime-related metadata (e.g., DBS, phase) — extensible. */
  metadata?: Record<string, unknown>;
}

/**
 * One factor's alternate decision for a single signal evaluation. Each B67/B68
 * sub-deliverable that's a confidence-modifying factor produces one of these
 * per signal it sees, by recomputing the classifier output as if its specific
 * contribution were absent.
 *
 * `factorState` records which scenario the alternate represents:
 * - `alternate_disabled` = "what if THIS factor were OFF and others kept their
 *   real state?" — the typical case for measuring contribution
 * - `alternate_enabled` = "what if THIS factor were ON and others kept their
 *   real state?" — used during initial deploy when the factor's `enabled` flag
 *   is FALSE (factor is shadow-only) and we want to measure what the WOULD-BE
 *   contribution looks like
 */
export interface FactorAlternate {
  /** Factor identifier — e.g., 'b67_1_macro_modifier', 'b68_1_multi_tf_dbs'. */
  factorName: string;
  /** Which alternate scenario this row represents. */
  factorState: 'alternate_disabled' | 'alternate_enabled';
  /** The decision the classifier would have made under this alternate scenario. */
  alternateDecision: RegimeDecision;
}

/**
 * Source identity for an ablation record. Discriminates the active-trading
 * path (writes a trading_signals row, has integer signalId) from the VTS
 * path (no trading_signals row, has its own string trade-record id).
 *
 * The DB schema enforces XOR via a CHECK constraint — exactly one of
 * signalId / vtsTradeId is populated.
 */
export type AblationSource =
  | { kind: 'active_signal'; signalId: number }
  | { kind: 'vts_trade'; vtsTradeId: string };

/**
 * Persist a single evaluation's real decision + N factor alternates.
 *
 * Fire-and-forget. Errors are logged; classifier continues regardless. Returns
 * void so callers don't accidentally `await` and block their hot path. (If a
 * caller really does need confirmation of write, it can read back the rows
 * from regime_factor_alternates.)
 *
 * **B76 contract (chain-final, 2026-05-06):** callers MUST pass
 * `realDecision.confidence` = chain-final modulated confidence (after all
 * factor multiplications + post-composition floor clamp), NOT raw classifier
 * output. Each alternate's `alternateDecision.confidence` is the
 * "as-if-this-factor-absent-but-all-others-still-applied" value, computed by
 * the factor's `buildXAlternate` helper from the same chain-final reference
 * (alt.conf = realConfidenceFinal / factor for divide-out factors; B68.5
 * uses label counterfactual semantics). The raw classifier value should be
 * preserved in `realDecision.metadata.predictiveConfidenceRaw` for any
 * downstream that wants raw semantics. The persister stamps every row with
 * `metadata.calibrationFrameworkVersion = CALIBRATION_FRAMEWORK_VERSION` so
 * aggregators can distinguish pre-B76 vs post-B76 rows where required (b67_1
 * + b67_2 specifically).
 *
 * @param source       — discriminated source identity (active signal or VTS trade)
 * @param pairSymbol   — pair identifier for filtering / grouping
 * @param realDecision — what the classifier actually decided (committed to RTB / VTS / paper / etc.); confidence MUST be chain-final per above
 * @param alternates   — zero or more factor-level alternates; emit is a no-op when empty
 * @param assetClass   — REQUIRED (BATCH_82, 2026-05-14). NO default. Caller MUST resolve from
 *                       its own context (e.g. `resolveAssetClass(symbol, 'kraken')` for vts-runner +
 *                       signal-orchestrator; trade-record field for replay paths). The pre-B82
 *                       hardcoded `'crypto_spot'` at the row builder caused 5+ months of silent
 *                       asset-class-loss incidents (B-NEW-20/22/25/26/28). Type-system enforcement
 *                       is the structural fix — compile fails if caller forgets, no silent fallback.
 * @param strategy     — optional strategy key (last param so existing call sites stay readable)
 */
export function emitAblationRecord(
  source: AblationSource,
  pairSymbol: string,
  realDecision: RegimeDecision,
  alternates: FactorAlternate[],
  assetClass: AssetClass,
  strategy: string | null = null,
): void {
  if (!alternates || alternates.length === 0) {
    // No factors to record — common during B67.0-only deploy before B67.1+ ships.
    return;
  }

  const sourceLabel =
    source.kind === 'active_signal'
      ? `signal=${source.signalId}`
      : `vts_trade=${source.vtsTradeId}`;

  // Fire-and-forget. We catch + log inside the async block so the synchronous
  // caller never sees the rejection.
  void persistRecord(source, pairSymbol, realDecision, alternates, assetClass, strategy).catch((err) => {
    console.error(
      `[B67.0][ablation-emitter] Failed to persist ablation record for ${sourceLabel} pair=${pairSymbol}:`,
      err instanceof Error ? err.message : err,
    );
  });
}

/**
 * B-VTS-REPLAY-GAPS P-5.2 — the emit flag's row is missing.
 *
 * Emit continues (the caller does not return), and this raises ONE system
 * alert per process. The latch is per process, not per symbol, so a dropped
 * row on a busy cycle produces one alert, never one per pair (the `#679`
 * treadmill). The dedupe key also holds it to one live row across restarts
 * until someone resolves it. Fire-and-forget like the emit itself: an alert
 * failure is logged and never blocks a trading decision.
 */
const EMIT_FLAG_MISSING_DEDUPE_KEY = 'ablation-emit-flag-missing';
let emitFlagMissingAlerted = false;

function alertEmitFlagMissingOnce(): void {
  if (emitFlagMissingAlerted) return;
  emitFlagMissingAlerted = true;
  console.error(
    '[B67.0][ablation-emitter] module_constants ablation_framework.b67_0_ablation_emit_enabled is MISSING; emit continues and one alert is raised',
  );
  void addAlert({
    triggers_at: new Date(),
    category: 'breakage',
    severity: 'warning',
    title: 'Factor ablation emit flag missing from module_constants',
    body:
      'The setting ablation_framework.b67_0_ablation_emit_enabled has no row. Factor ablation records are still ' +
      'being written (a missing row is reported, never read as off). Re-seed the row, then RESOLVE this alert.',
    metadata: { source: 'factor-ablation-emitter', batch: 'B-VTS-REPLAY-GAPS', constant: 'b67_0_ablation_emit_enabled' },
    dedupe_key: EMIT_FLAG_MISSING_DEDUPE_KEY,
  }).catch((err) => {
    console.error(
      '[B67.0][ablation-emitter] failed to raise the missing-flag alert:',
      err instanceof Error ? err.message : err,
    );
  });
}

/** Test seam: clear the once-per-process latch. */
export function __resetEmitFlagMissingLatchForTests(): void {
  emitFlagMissingAlerted = false;
}

async function persistRecord(
  source: AblationSource,
  pairSymbol: string,
  realDecision: RegimeDecision,
  alternates: FactorAlternate[],
  assetClass: AssetClass,
  strategy: string | null,
): Promise<void> {
  // Gate on module_constants flag. `false` disables emit. A MISSING row is not
  // a silent default (B-VTS-REPLAY-GAPS P-5.2, Langston Step-2 answer 2): it
  // raises one alert per process and emit continues, because stopping the
  // learning feed on a dropped row would lose data no later read can recover.
  //
  // NOTE (Langston review breadcrumb 2026-04-28): the empty resolution key `{}`
  // means the emit toggle is GLOBAL only — there's no per-(exchange, asset_class,
  // strategy, regime) override path today. Sufficient for B67.0. If B68/B69
  // wants to disable ablation per-dimension (e.g., "skip ablation for
  // crypto_perp because storage cost is too high"), pass dimension hints in
  // the resolution key and seed dimension-specific rows. Today: global on/off.
  const enabled = await getConstant<boolean>(
    'ablation_framework',
    'b67_0_ablation_emit_enabled',
    GLOBAL_KEY,
  );
  if (enabled === false) {
    return;
  }
  if (enabled === undefined) {
    alertEmitFlagMissingOnce();
  }

  // Bulk insert: one row per (source, factor). The classifier already has a
  // per-cycle pattern; rolling up to N rows per evaluation keeps DB write
  // count proportional to factor count without round-tripping per factor.
  const sourceFields =
    source.kind === 'active_signal'
      ? { sourceType: 'active_signal' as const, signalId: source.signalId, vtsTradeId: null }
      : { sourceType: 'vts_trade' as const, signalId: null, vtsTradeId: source.vtsTradeId };

  // B76 (2026-05-06): stamp every row with the framework version marker so
  // aggregators can filter pre/post-B76 rows where the chain-final shift
  // changes interpretation (b67_1_*, b67_2_phase_dimension specifically).
  // We do NOT mutate the caller's RegimeDecision object — clone metadata.
  const realDecisionStamped: RegimeDecision = {
    ...realDecision,
    metadata: {
      ...(realDecision.metadata ?? {}),
      calibrationFrameworkVersion: CALIBRATION_FRAMEWORK_VERSION,
    },
  };

  const rows: InsertRegimeFactorAlternate[] = alternates.map((alt) => ({
    ...sourceFields,
    pairSymbol,
    // B67.0.1 (2026-04-30): persist strategy for (pair_symbol, evaluated_at,
    // strategy) natural-key join in replay-ablation. Per Langston cc-inbox #864.
    strategy,
    // BATCH_82 (2026-05-14): explicit asset_class threaded from caller. Pre-B82
    // this was hardcoded `'crypto_spot'` — every xstock VTS-emitted ablation row
    // since 2026-05-11 was silently mis-tagged crypto_spot, contaminating the
    // factor-calibration panels for both asset classes. 5th instance of the
    // crypto-first / asset-class-lost pattern (B-NEW-20/22/25/26/28). Structural
    // fix: type-system-enforced caller-resolves (REQUIRED param, NO default).
    // Per Langston B82 design review concur Q1 2026-05-14.
    exchange: 'kraken',
    assetClass,
    factorName: alt.factorName,
    factorState: alt.factorState,
    realDecision: realDecisionStamped as unknown as Record<string, unknown>,
    alternateDecision: alt.alternateDecision as unknown as Record<string, unknown>,
    writerBootId,
  }));

  await db.insert(regimeFactorAlternates).values(rows);
}

/**
 * Public surface for B67.1+ producers.
 *
 * Each factor implementation builds a FactorAlternate by recomputing its own
 * classifier contribution under the alternate scenario, then passes the array
 * of alternates to emitAblationRecord. The emitter is intentionally agnostic
 * to which factors exist — it just persists what producers hand it.
 *
 * Example wire-in (will land in B67.1):
 *
 *   const realDecision: RegimeDecision = { ... computed by market-regime.ts ... };
 *   const alternates: FactorAlternate[] = [];
 *
 *   if (b67_1_macro_modifier_enabled) {
 *     const decisionWithoutMacro = recomputeWithoutMacroModifier(...);
 *     alternates.push({
 *       factorName: 'b67_1_macro_modifier',
 *       factorState: 'alternate_disabled',
 *       alternateDecision: decisionWithoutMacro,
 *     });
 *   }
 *
 *   // BATCH_82 (2026-05-14): assetClass is REQUIRED, NO default.
 *   const assetClass = resolveAssetClass(rawSignal.symbol, 'kraken');
 *   emitAblationRecord(signalId, pair, realDecision, alternates, assetClass);
 */
