/**
 * B76 (2026-05-06) — Factor ablation builder dispatch
 * ════════════════════════════════════════════════════════════════════════════
 *
 * The two-pass orchestrator pattern Langston validated in B76 Step-1 review:
 *
 *   PASS 1 (per-factor fire point in orchestrator/vts-runner):
 *     - compute the factor's value
 *     - multiply into running `_modulatedConfChain`
 *     - PUSH a `FactorAlternateInput` discriminated-union record onto a stash
 *       array. The record captures everything the helper needs except the
 *       chain-final reference confidence — which doesn't exist yet.
 *
 *   PASS 2 (after final clamp of `_modulatedConfChain`):
 *     - call `buildAllAlternates(stash, realConfidenceFinal, regimeLabel)`
 *     - dispatch table-drives each input to its corresponding `buildXAlternate`
 *       helper, passing chain-final as the reference confidence
 *     - returns flat `FactorAlternate[]` ready for `emitAblationRecord`
 *
 * Why discriminated-union rather than closures (per Langston's call):
 *   - Pure data: each input is a serializable struct, debuggable in logs
 *   - Auditable: `stash.length` at emit time should equal the number of
 *     `stash.push()` call sites traversed (factor producers that fire)
 *   - No leakage of orchestrator-frame state into the closure capture
 *   - Unit-testable: dispatch can be exercised over fixture inputs without
 *     instantiating the orchestrator
 *
 * If you add a new factor producer, extend `FactorAlternateInput` with a new
 * `kind` tag and add the dispatch arm in `buildOneAlternate` below.
 * ════════════════════════════════════════════════════════════════════════════
 */

import type { FactorAlternate } from './factor-ablation-emitter.js';
import { buildB67_2Alternate, type RegimePhase } from '../core/metrics/regime-phase.js';
import { buildB67_4Alternate } from '../core/metrics/outcome-feedback-store.js';
import type { OutcomeFeedbackEntry } from '../core/metrics/outcome-feedback-store.js';
import { buildB68_1Alternate, type MultiTfAgreementResult, type MultiTfAgreementConfig } from '../core/metrics/multi-tf-agreement.js';
import { buildB68_2Alternate, type VolumeRegimeResult, type VolumeRegimeConfig } from '../core/metrics/volume-regime.js';
import { buildB68_3Alternate, type PairCorrelationResult, type PairCorrelationConfig } from '../core/metrics/pair-correlation.js';
import { buildB68_4Alternate, buildB68_5Alternate } from '../core/metrics/regime-age-factor.js';
import type { OHLCData, RegimeConfig } from '../types/market-regime.types.js';
// B79.0n.MCE: AssetClass threaded into the b68_5 ablation input so the
// label-counterfactual re-classification uses the pair's real asset class.
import type { AssetClass } from '../../shared/asset-classes.js';

/**
 * Discriminated-union inputs for every factor that emits an alternate row.
 *
 * Each kind captures the factor-specific data needed by its `buildXAlternate`
 * helper EXCEPT the chain-final reference confidence (which is computed after
 * the chain completes and passed to the dispatcher).
 */
export type FactorAlternateInput =
  | {
      kind: 'b67_2';
      phase: RegimePhase;
      phaseAgeSeconds: number;
      strategy: string;
      phaseWeight: number;
      // B79.0n.CONFIDENCE-CHAIN: REQUIRED — per-class JSONB weight blob resolved
      // upstream; stamp class into metadata downstream.
      assetClass: AssetClass;
    }
  | {
      kind: 'b67_4';
      result: { factor: number; coldStart: boolean; assetClass: AssetClass };
      context: {
        regime: string;
        strategy: string;
        entry: OutcomeFeedbackEntry | undefined;
      };
      // B79.0n.CONFIDENCE-CHAIN: REQUIRED — per-class store key (Chunk 5).
      assetClass: AssetClass;
    }
  | {
      kind: 'b68_1';
      result: MultiTfAgreementResult;
      config: MultiTfAgreementConfig;
      // B79.0n.CONFIDENCE-CHAIN: REQUIRED — for per-class metadata stamping.
      assetClass: AssetClass;
    }
  | {
      kind: 'b68_2';
      result: VolumeRegimeResult;
      config: VolumeRegimeConfig;
      assetClass: AssetClass;
    }
  | {
      kind: 'b68_3';
      result: PairCorrelationResult;
      config: PairCorrelationConfig;
      assetClass: AssetClass;
      // B-XSTOCK-CORRELATION-COLLECT: required — whether the factor entered the real confidence, and how the series met.
      applied: boolean;
      intervalMinutes: number;
      alignedByTimestamp: boolean;
    }
  | {
      kind: 'b68_4';
      result: { factor: number; coldStart: boolean; ageHours: number };
      targetAgeHours: number;
      assetClass: AssetClass;
    }
  | {
      // B68.5 is the special case — label-counterfactual, not divide-out. The
      // dispatcher passes through to `buildB68_5Alternate` which re-runs
      // `calculatePairRegime` with the gate disabled. The chain-final reference
      // is still attached for completeness but the alternate's `confidence`
      // field comes from the re-classification, not from divide-out math.
      kind: 'b68_5';
      ohlcData: OHLCData[];
      dbsScore: number;
      dbsSlope: number;
      regimeConfig: RegimeConfig;
      // B79.0n.MCE: REQUIRED — the pair's asset class. `buildB68_5Alternate`
      // re-runs `calculatePairRegime`, which now requires an explicit asset
      // class so the counterfactual uses the correct per-class thresholds.
      assetClass: AssetClass;
    };

/**
 * Build the FactorAlternate for one stashed input record, given the chain-final
 * reference confidence + regime label. (B67.1's 3-alternate expansion — the only
 * array-returning builder — retired with the macro multiplier, B-NEWS-ALTDATA-LAYER P9-4.)
 */
function buildOneAlternate(
  input: FactorAlternateInput,
  realConfidenceFinal: number,
  realRegimeLabel: string,
): FactorAlternate {
  switch (input.kind) {
    case 'b67_2':
      return buildB67_2Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.phase,
        input.phaseAgeSeconds,
        input.strategy,
        input.phaseWeight,
        input.assetClass,
      );
    case 'b67_4':
      return buildB67_4Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.result,
        input.context,
        input.assetClass,
      );
    case 'b68_1':
      return buildB68_1Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.result,
        input.config,
        input.assetClass,
      );
    case 'b68_2':
      return buildB68_2Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.result,
        input.config,
        input.assetClass,
      );
    case 'b68_3':
      return buildB68_3Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.result,
        input.config,
        input.assetClass,
        { applied: input.applied, intervalMinutes: input.intervalMinutes, alignedByTimestamp: input.alignedByTimestamp },
      );
    case 'b68_4':
      return buildB68_4Alternate(
        realConfidenceFinal,
        realRegimeLabel,
        input.result,
        input.targetAgeHours,
        input.assetClass,
      );
    case 'b68_5':
      return buildB68_5Alternate(
        input.ohlcData,
        input.dbsScore,
        input.dbsSlope,
        input.regimeConfig,
        realRegimeLabel,
        realConfidenceFinal,
        input.assetClass, // B79.0n.MCE: pair's asset class threaded via FactorAlternateInput.
      );
    default: {
      // Exhaustiveness check — TS errors if a kind is missing
      const _exhaustive: never = input;
      throw new Error(`[B76][builder-dispatch] unknown input kind: ${(_exhaustive as any).kind}`);
    }
  }
}

/**
 * Dispatch every stashed factor input to its build helper and collect the
 * result. Pass this output array directly to `emitAblationRecord`.
 *
 * Audit invariant: the orchestrator's number of `inputs.push(...)` call sites
 * traversed should equal `inputs.length` at this call site, and the returned
 * array length equals `inputs.length` (one alternate per input).
 */
export function buildAllAlternates(
  inputs: FactorAlternateInput[],
  realConfidenceFinal: number,
  realRegimeLabel: string,
): FactorAlternate[] {
  return inputs.map((input) => buildOneAlternate(input, realConfidenceFinal, realRegimeLabel));
}

// ════════════════════════════════════════════════════════════════════════════
// Chain-final clamp — shared by the signal orchestrator and the VTS runner
// (B-NEWS-ALTDATA-LAYER P9-6; Step-4 C-1, Langston 2026-12-24).
// ════════════════════════════════════════════════════════════════════════════

/** Why a modulated confidence chain produced no chain-final value. */
export type ChainRefusal = 'regime_config_missing';

/** The chain-final value, or null with the reason it was refused. */
export interface ChainFinal {
  confidence: number | null;
  refused: ChainRefusal | null;
}

/**
 * Final clamp on a modulated confidence chain. With a regime config the value is
 * clamped to [b67_5PostCompositionFloor, 1.0]. Without one the chain is REFUSED:
 * confidence null + reason + one `[B67.5][CHAIN_REFUSED]` warn line. It does NOT
 * fall back to a hard-coded floor (the old `?? 0.4`). A refused chain has no
 * chain-final reference, so callers emit no ablation record for it (the divide-out
 * `alt.conf = chainFinal / factor` is undefined) and persist null.
 * Record-only: no decision reads this chain (pre-audit B3).
 */
export function finalizeChainConfidence(
  chainValue: number,
  regimeConfig: Pick<RegimeConfig, 'b67_5PostCompositionFloor'> | null,
  symbol: string,
  source: 'signal-orchestrator' | 'vts-runner',
): ChainFinal {
  if (regimeConfig === null) {
    console.warn(`[B67.5][CHAIN_REFUSED] symbol=${symbol} reason=regime_config_missing source=${source}`);
    return { confidence: null, refused: 'regime_config_missing' };
  }
  return {
    confidence: Math.max(regimeConfig.b67_5PostCompositionFloor, Math.min(1.0, chainValue)),
    refused: null,
  };
}

/** The archive-modulator fragment carrying a refusal; empty when the chain was not refused. */
export function chainRefusalModulators(refused: ChainRefusal | null): { chain_refused?: ChainRefusal } {
  return refused === null ? {} : { chain_refused: refused };
}
