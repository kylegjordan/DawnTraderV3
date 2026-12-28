/**
 * ════════════════════════════════════════════════════════════════════════════
 * B79.0m.b — xstock_spot Family-IMF Evaluator (Layer-1 starter)
 * ════════════════════════════════════════════════════════════════════════════
 *
 * Computes the 5 quant family IMF metrics (trend / reversal / breakout /
 * oscillator / strong_trend) for an xstock pair against per-family thresholds
 * resolved from `screener_filters` rows with:
 *   asset_class = 'xstock_spot'
 *   filter_path ∈ { vts_trend, vts_reversal, vts_breakout, vts_oscillator, vts_strong_trend }
 *
 * B79.0m.a authored 10 family-IMF rows for xstock_spot (5 paths × 2 modes,
 * cloned from crypto baseline). The pattern path is currently skipped in the
 * Layer-1 starter — pattern detection runs inline in the strategy detect
 * functions (no pre-filter family gate needed for Layer-1 telemetry).
 *
 * "anyPassed" admits the pair to per-strategy evaluation if AT LEAST ONE
 * family path's LQ/VN/DI thresholds are satisfied — same admission shape as
 * crypto's family-fanout (a pair is eligible for any strategy whose family
 * label it qualifies for).
 *
 * Future B79.0m.b2: per-family routing (only run strategies whose family
 * passed) — Layer-1 simplification admits ALL eligible strategies on
 * any-family-pass and lets SQE filter further.
 * ════════════════════════════════════════════════════════════════════════════
 */

import { calculateVolNoise, calculateCorrelation } from '../../core/metrics/imf-metrics.js';
import { calculateXstockDepthLQ } from './imf-liquidity.js';
import { storage } from '../../storage.js';
import type { OHLCData } from '../../types/market-regime.types';

export interface FamilyIMFResult {
  anyPassed: boolean;
  passedFamilies: string[];
  counters: Record<string, number>;
  // B79.0m.b: per-metric LQ/VN/Corr/DI failure attribution, summed across families.
  // Used by the xStocks Filter Diagnostics tab so the IMF section shows
  // failedLQ/failedVN/failedDI broken out instead of one lumped count.
  perMetric: {
    failedLQ: number;
    failedVN: number;
    failedCorr: number;
    failedDI: number;
    // B-PROVENANCE-LOSS-CENSUS P6 (row 123, F5): family rows refused because a threshold was missing.
    refusedNullThreshold: number;
    passed: number;
    total: number;
  };
  // B79.0m.b iteration 2 — per-family-row breakdown so the Filter Diagnostics
  // UI can show which family is rejecting which metric.
  perFamily: Record<string, {
    evaluated: number;
    failedLQ: number;
    failedVN: number;
    failedCorr: number;
    failedDI: number;
    refusedNullThreshold: number;
    passed: number;
  }>;
  // Live metric values for telemetry / debug.
  metrics: { LQ: number; VolNoise: number; Correlation: number; DI: number | null };
}

const FAMILY_PATHS = ['vts_trend', 'vts_reversal', 'vts_breakout', 'vts_oscillator', 'vts_strong_trend'] as const;

/**
 * B-PROVENANCE-LOSS-CENSUS P6 (row 123, census lead F5; CLAUDE.md rule 15, no hard-coded fallback for a
 * database setting). A family row's five thresholds come from `screener_filters`. They used to fall back to
 * literals (`lqMin ?? '0'`, `vnMax ?? '999'`, `corrMax ?? '0.95'`, `diMin ?? '0'`, `diMax ?? '100'`), and every
 * one of those makes its gate pass, so a missing setting silently switched the filter off. Now a threshold
 * that is missing or not a finite number refuses that family: it is counted on its own arm
 * (`refusedNullThreshold`, and `<path>_refused_null_threshold` in the counters) and warned once per path per
 * process, never folded into the not-evaluated (`!row`) bucket. Outcome-neutral against today's rows: no
 * family-path row holds a NULL threshold (the six NULL xStock rows sit on other paths).
 */
const FAMILY_THRESHOLD_FIELDS = ['lqMin', 'vnMax', 'corrMax', 'diMin', 'diMax'] as const;
type FamilyThresholds = Record<(typeof FAMILY_THRESHOLD_FIELDS)[number], number>;

export function readFamilyThresholds(
  row: Record<string, unknown>,
): { ok: true; thresholds: FamilyThresholds } | { ok: false; missing: string[] } {
  const thresholds = {} as FamilyThresholds;
  const missing: string[] = [];
  for (const field of FAMILY_THRESHOLD_FIELDS) {
    const raw = row[field];
    const value = raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
    if (!Number.isFinite(value)) missing.push(field);
    else thresholds[field] = value;
  }
  return missing.length > 0 ? { ok: false, missing } : { ok: true, thresholds };
}

const warnedNullThresholdPaths = new Set<string>();

/**
 * Compute Directional Integrity score from OHLC bars.
 * Simple proxy: sum of close-to-close returns over the window divided by
 * sum of absolute close-to-close returns, scaled to 0–100. Higher = more
 * directional. Mirrors the conceptual definition used in MCE without
 * adding a dependency on regime config here. Returns null when bars < 20.
 */
export function computeDirectionalIntegrity(ohlc: OHLCData[]): number | null {
  if (ohlc.length < 20) return null;
  let netDelta = 0;
  let absDelta = 0;
  for (let i = 1; i < ohlc.length; i++) {
    const delta = ohlc[i].close - ohlc[i - 1].close;
    netDelta += delta;
    absDelta += Math.abs(delta);
  }
  if (absDelta === 0) return 50; // flat tape → neutral DI
  return Math.min(100, Math.max(0, ((netDelta / absDelta) * 50) + 50));
}

export async function evaluateXstockFamilyIMF(
  symbol: string,
  ohlc: OHLCData[],
  mode: 'paper' | 'live',
  preloadedFamilies?: Map<string, any>,
  // B.1.5: ask-side top-of-book depth-USD (rolling-median, from scanner). The
  // xStock LQ is now DEPTH-based (replaces the shared volume-LQ which saturates
  // at ~100 for xStock because the OHLC `volume` is the underlying equity's, not
  // the token's — see B_1_5_PRE_AUDIT §2 Row-2). Sentinel < 0 = depth data
  // unavailable this cycle → LQ is NON-BINDING (graceful skip, §R-fold-1b); the
  // pair is gated on VN/Corr/DI only and the min_depth admission gate (global-
  // filter) handles the liquidity screen. Default -1 keeps existing callers /
  // tests compiling until the scanner threads real depth.
  askDepthUsd: number = -1,
): Promise<FamilyIMFResult> {
  const counters: Record<string, number> = {
    evaluated: 1,
    any_passed: 0,
  };
  for (const fp of FAMILY_PATHS) {
    counters[`${fp}_evaluated`] = 0;
    counters[`${fp}_passed`] = 0;
  }

  const passedFamilies: string[] = [];
  const perMetric = { failedLQ: 0, failedVN: 0, failedCorr: 0, failedDI: 0, refusedNullThreshold: 0, passed: 0, total: 0 };
  const perFamily: FamilyIMFResult['perFamily'] = {};

  // Pre-compute metrics ONCE per pair — the LQ/VN/Correlation/DI values don't
  // depend on the family path; only the thresholds do.
  // B.1.5: depth-based LQ (ask-side). lqComputable=false when depth data is
  // unavailable this cycle → LQ gate is skipped (non-binding) below.
  const lqComputable = askDepthUsd >= 0;
  const LQ = lqComputable ? calculateXstockDepthLQ(askDepthUsd) : 0;
  const VolNoise = ohlc.length >= 10 ? calculateVolNoise(ohlc) : 0.5;
  const Correlation = ohlc.length >= 10 ? calculateCorrelation(ohlc) : 0.5;
  const DI = computeDirectionalIntegrity(ohlc);
  counters.lq_value_x100 = Math.round(LQ * 100);
  counters.vn_value_x10000 = Math.round(VolNoise * 10000);
  counters.corr_value_x10000 = Math.round(Correlation * 10000);
  counters.di_value_x100 = DI === null ? -1 : Math.round(DI * 100);

  for (const filterPath of FAMILY_PATHS) {
    let row: any = preloadedFamilies?.get(filterPath);
    if (!row) {
      // Fallback DB lookup if not pre-loaded (e.g. unit tests).
      try {
        row = await storage.getScreenerFilters({
          mode,
          assetClass: 'xstock_spot',
          filterPath,
        });
      } catch {
        continue;
      }
    }
    if (!row) continue;
    counters[`${filterPath}_evaluated`]++;
    perMetric.total++;
    if (!perFamily[filterPath]) {
      perFamily[filterPath] = { evaluated: 0, failedLQ: 0, failedVN: 0, failedCorr: 0, failedDI: 0, refusedNullThreshold: 0, passed: 0 };
    }
    perFamily[filterPath].evaluated++;

    const read = readFamilyThresholds(row);
    if (!read.ok) {
      perMetric.refusedNullThreshold++;
      perFamily[filterPath].refusedNullThreshold++;
      counters[`${filterPath}_refused_null_threshold`] = (counters[`${filterPath}_refused_null_threshold`] ?? 0) + 1;
      if (!warnedNullThresholdPaths.has(`${mode}:${filterPath}`)) {
        warnedNullThresholdPaths.add(`${mode}:${filterPath}`);
        console.warn(
          `[B-PROVENANCE-LOSS-CENSUS][xstock-imf][refused-null-threshold] mode=${mode} path=${filterPath} ` +
            `missing=${read.missing.join(',')}: family refused (no fallback; warned once per path per process)`,
        );
      }
      continue;
    }
    const { lqMin, vnMax, corrMax, diMin, diMax } = read.thresholds;

    // Per-metric attribution — order matters for counter accounting; we
    // attribute to the FIRST failing metric so each fail counts once.
    let failed = false;
    if (lqComputable && LQ < lqMin) {
      perMetric.failedLQ++;
      perFamily[filterPath].failedLQ++;
      counters[`${filterPath}_failed_lq`] = (counters[`${filterPath}_failed_lq`] ?? 0) + 1;
      failed = true;
    } else if (VolNoise > vnMax) {
      perMetric.failedVN++;
      perFamily[filterPath].failedVN++;
      counters[`${filterPath}_failed_vn`] = (counters[`${filterPath}_failed_vn`] ?? 0) + 1;
      failed = true;
    } else if (Correlation > corrMax) {
      perMetric.failedCorr++;
      perFamily[filterPath].failedCorr++;
      counters[`${filterPath}_failed_corr`] = (counters[`${filterPath}_failed_corr`] ?? 0) + 1;
      failed = true;
    } else if (DI !== null && (DI < diMin || DI > diMax)) {
      perMetric.failedDI++;
      perFamily[filterPath].failedDI++;
      counters[`${filterPath}_failed_di`] = (counters[`${filterPath}_failed_di`] ?? 0) + 1;
      failed = true;
    }

    if (!failed) {
      counters[`${filterPath}_passed`]++;
      perFamily[filterPath].passed++;
      perMetric.passed++;
      passedFamilies.push(filterPath);
    }
  }

  if (passedFamilies.length > 0) {
    counters.any_passed = 1;
  }

  return {
    anyPassed: passedFamilies.length > 0,
    passedFamilies,
    counters,
    perMetric,
    perFamily,
    metrics: { LQ, VolNoise, Correlation, DI },
  };
}
