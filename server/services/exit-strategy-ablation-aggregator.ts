/**
 * ══════════════════════════════════════════════════════════════════════════════
 * B73 — Exit-Strategy Ablation: Aggregator
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Reads exit_strategy_alternates and returns per-variant statistics for the
 * dashboard. Selection criterion (Sharpe-like, paired-diff vs Variant A
 * baseline) per BATCH_73_SCOPE.md §5 (pre-registered).
 *
 * Query params:
 *   window: 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest'
 *   regime: optional regime filter (TFS, HVU, RBS, IE, ST or '*')
 *
 * No cron needed — virtual_pnl_pct is fully resolved at write time by
 * exit-strategy-replay-service.ts (B73 is post-trade, not pre-trade).
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { db } from '../db';
import { sql } from 'drizzle-orm';

export type AblationWindow = 'rolling_24h' | 'rolling_7d' | 'rolling_30d' | 'cohort_latest';

/**
 * B-VPNL-WRITER-BOUND P5(e): the window-end gap for the rows a mean was computed on.
 * Rows written before the batch carry no gap and count as `gapUnknown`.
 */
export interface WindowGapStats {
  p50S: number | null;
  p90S: number | null;
  p99S: number | null;
  gapKnown: number;
  gapUnknown: number;
  /** share of coverage-known rows with window_coverage < 1; null when none is known */
  coverageBelowOneShare: number | null;
}

export interface ExitStrategyVariantStats {
  variantId: string;
  variantName: string;
  /** rows with a non-NULL virtual_pnl_pct — the population of every figure below */
  n: number;
  meanPnlPct: number | null;
  /** P5(a) */
  medianPnlPct: number | null;
  stdPnlPct: number | null;
  meanDiffVsBaseline: number | null;
  stdDiffVsBaseline: number | null;
  /** MEAN-BASED: (mean_diff / std_diff) × sqrt(n). No exit-policy decision may rest on it alone. */
  sharpeScore: number | null;
  /** P5(b): paired against variant A on the same trade (the row's baseline_pnl_pct) */
  beatVsBaseline: number;
  tieVsBaseline: number;
  loseVsBaseline: number;
  /** Rows with a non-NULL paired difference: beat + tie + lose. Below `n` when a baseline was refused (F-2a). */
  nDiff: number;
  /** P5(b): median of the NON-tied paired differences; null when every pair ties */
  medianNonTiedDiff: number | null;
  /** P5(e): the same figures computed without rows whose validity is not `ok` */
  sensitivityOkOnly: { n: number; meanPnlPct: number | null; meanDiffVsBaseline: number | null; sharpeScore: number | null };
  winRatePct: number | null;        // % of trades with virtual_pnl_pct > 0
  exitReasonBreakdown: Record<string, number>;
  meanDurationMin: number | null;
  /** P5(a): every row of the variant in the window, by metadata.validity (absent ⇒ `ok`) */
  validityCounts: Record<string, number>;
  /** P5(c): rows left out of every figure because virtual_pnl_pct is NULL */
  excludedNullPnl: number;
  windowGap: WindowGapStats;
}

export interface ExitStrategyAblationResponse {
  window: AblationWindow;
  windowStart: string;
  windowEnd: string;
  regimeFilter: string | null;
  totalTrades: number;            // distinct trade_id count, rows with a non-NULL P&L (P5c)
  totalRows: number;              // total variant rows with a non-NULL P&L
  variants: ExitStrategyVariantStats[];
  /** P5(c): rows with NULL P&L, by validity and by exit reason — reported, never silently dropped */
  excludedRows: { total: number; byValidity: Record<string, number>; byExitReason: Record<string, number> };
  minNTotal: number | null;       // from module_constants; null when the read failed (P5d)
  minNPerRegime: number | null;
  /** Whether headline winner can be declared; null = UNKNOWN (thresholds unreadable) */
  ready: boolean | null;
  readinessUnknownReason: string | null;
  /** names the score's basis on the wire, so no reader mistakes it for a robust figure */
  scoreBasis: 'mean-based';
}

/**
 * P5(d) / C-3: the readiness thresholds. A throw, a missing key or a non-numeric value makes
 * readiness UNKNOWN with the reason — the old code fell back to 200/50, the same numbers the
 * live rows hold, so a failed read and a good read were indistinguishable. Exported for tests.
 * Strict on purpose: a jsonb STRING is refused here although the writer's config accepts a numeric
 * string. Both keys are live at the all-wildcard scope as jsonb NUMBERS since 2026-05-01 (pre-audit §(d)), so
 * strictness makes no UNKNOWN today; do not "unify" this with the writer and restore a silent default.
 */
export function readReadinessThresholds(constants: Record<string, unknown> | null, readError: string | null):
  { minNTotal: number; minNPerRegime: number; reason: null } | { minNTotal: null; minNPerRegime: null; reason: string } {
  if (readError != null) return { minNTotal: null, minNPerRegime: null, reason: `module_constants read failed: ${readError}` };
  const bad: string[] = [];
  const num = (k: string) => {
    const v = constants?.[k];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    bad.push(v === undefined ? `${k} missing` : `${k} non-numeric (${JSON.stringify(v)})`);
    return null;
  };
  const total = num('b73_min_n_total');
  const perRegime = num('b73_min_n_per_regime');
  if (total == null || perRegime == null) return { minNTotal: null, minNPerRegime: null, reason: bad.join('; ') };
  return { minNTotal: total, minNPerRegime: perRegime, reason: null };
}

const toNumOrNull = (v: unknown): number | null => {
  if (v == null) return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

const WINDOW_INTERVALS: Record<AblationWindow, string> = {
  rolling_24h: '24 hours',
  rolling_7d: '7 days',
  rolling_30d: '30 days',
  cohort_latest: '24 hours', // alias — used same as 24h until cohort logic added
};

/**
 * B-XSTOCK-CALIB F-NOW (2026-06-01): the single TS source of truth for the
 * pre-calibration cohort tag. The migration (`2026-06-01-f-now-calibration-
 * state.sql`) hardcodes the SAME literal in its DEFAULT + backfill — a `.sql`
 * file can't import this const, so that one duplication is unavoidable; the
 * migration carries a cross-ref comment. Everywhere in TS references THIS const
 * (Langston A3-1 fold — removes drift risk on the exact mechanism F-NOW provides).
 */
export const PRE_CALIBRATION_XSTOCK_TAG = 'pre_calibration_xstock_2026_05';

/**
 * B-XSTOCK-CALIB F-NOW (2026-06-01): pre-calibration exclusion clause.
 *
 * OPT-IN (Kyle decision 2026-06-01): the live xStocks "Exit Strategy Ablation"
 * panel must keep showing ALL trades, so the exclusion fires ONLY when a caller
 * explicitly passes `excludePreCalibration=true` AND scopes to xstock_spot. The
 * two live endpoints (/api/xstocks + /api/analytics) do NOT pass it → default
 * false → both panels byte-identical to pre-F-NOW. The Phase-25 scoring path is
 * the intended `true` caller (does not exist yet → this clause is INERT until
 * Phase 25; see completion report §scaffolding).
 *
 * `IS DISTINCT FROM` keeps NULL (untagged / post-calibration) rows INCLUDED.
 *
 * NOTE (Langston Q1/Q4 fold): every calibration_state read MUST be asset-class-
 * scoped. crypto rows carry the literal default (mixed NULL pre-deploy /
 * tagged post-deploy) and are MEANINGLESS noise — a future UNSCOPED
 * `IS DISTINCT FROM` would silently fail-CLOSED and drop crypto. Keep the gate
 * asset-class-scoped. Exported for unit test.
 */
export function buildCalibrationClause(
  assetClass: string | null,
  excludePreCalibration: boolean,
) {
  return (excludePreCalibration && assetClass === 'xstock_spot')
    ? sql`AND calibration_state IS DISTINCT FROM ${PRE_CALIBRATION_XSTOCK_TAG}`
    : sql``;
}

export async function computeExitStrategyAblation(
  window: AblationWindow,
  regimeFilter: string | null = null,
  assetClass: string | null = null, // B79.0i.b: optional asset_class filter for xstock_spot tab. When null, behavior byte-identical to pre-B79.0i.b (no WHERE filter on asset_class — all rows including legacy unscoped).
  // B-XSTOCK-CALIB F-NOW (2026-06-01): opt-in pre-calibration exclusion. Default
  // false → live panels unchanged. Phase-25 scoring passes excludePreCalibration:true.
  opts: { excludePreCalibration?: boolean } = {},
): Promise<ExitStrategyAblationResponse> {
  const interval = WINDOW_INTERVALS[window];
  const windowEnd = new Date();
  const windowStart = new Date(windowEnd.getTime() - parseIntervalMs(interval));

  // Build WHERE clauses
  const regimeClause = regimeFilter && regimeFilter !== '*'
    ? sql`AND regime = ${regimeFilter}`
    : sql``;
  const assetClassClause = assetClass
    ? sql`AND asset_class = ${assetClass}`
    : sql``;
  const calibrationClause = buildCalibrationClause(assetClass, opts.excludePreCalibration ?? false);

  // Per-variant aggregation. Every figure here is over ONE population: rows with a non-NULL
  // virtual_pnl_pct (P5c). Rows written before B-VPNL-WRITER-BOUND carry no validity key and
  // read as `ok` (P5e); `ok_row` below is that test.
  const variantRows = await db.execute(sql`
    WITH r AS (
      SELECT variant_id, variant_name, virtual_pnl_pct, baseline_pnl_pct, virtual_duration_min,
             virtual_pnl_pct - baseline_pnl_pct                          AS diff,
             coalesce(metadata->>'validity', 'ok') = 'ok'                AS ok_row,
             (metadata->>'window_end_gap_s')::float                      AS gap_s,
             (metadata->>'window_coverage')::float                       AS coverage
      FROM exit_strategy_alternates
      WHERE created_at >= ${windowStart}
        AND virtual_pnl_pct IS NOT NULL
        ${regimeClause}
        ${assetClassClause}
        ${calibrationClause}
    )
    SELECT
      variant_id,
      variant_name,
      count(*)::int                                                   AS n,
      avg(virtual_pnl_pct)::float                                     AS mean_pnl_pct,
      (percentile_cont(0.5) WITHIN GROUP (ORDER BY virtual_pnl_pct))::float AS median_pnl_pct,
      stddev_samp(virtual_pnl_pct)::float                             AS std_pnl_pct,
      avg(diff)::float                                                AS mean_diff,
      stddev_samp(diff)::float                                        AS std_diff,
      count(*) FILTER (WHERE diff > 0)::int                           AS beat,
      count(*) FILTER (WHERE diff = 0)::int                           AS tie,
      count(*) FILTER (WHERE diff < 0)::int                           AS lose,
      (percentile_cont(0.5) WITHIN GROUP (ORDER BY diff) FILTER (WHERE diff <> 0))::float AS median_non_tied_diff,
      count(*) FILTER (WHERE ok_row)::int                             AS ok_n,
      avg(virtual_pnl_pct) FILTER (WHERE ok_row)::float               AS ok_mean_pnl_pct,
      avg(diff) FILTER (WHERE ok_row)::float                          AS ok_mean_diff,
      stddev_samp(diff) FILTER (WHERE ok_row)::float                  AS ok_std_diff,
      count(diff) FILTER (WHERE ok_row)::int                          AS ok_n_diff,
      count(diff)::int                                                AS n_diff,
      sum(case when virtual_pnl_pct > 0 then 1 else 0 end)::int       AS winning,
      avg(virtual_duration_min)::float                                AS mean_duration_min,
      (percentile_cont(0.5) WITHIN GROUP (ORDER BY gap_s) FILTER (WHERE gap_s IS NOT NULL))::float  AS gap_p50,
      (percentile_cont(0.9) WITHIN GROUP (ORDER BY gap_s) FILTER (WHERE gap_s IS NOT NULL))::float  AS gap_p90,
      (percentile_cont(0.99) WITHIN GROUP (ORDER BY gap_s) FILTER (WHERE gap_s IS NOT NULL))::float AS gap_p99,
      count(gap_s)::int                                               AS gap_known,
      count(*) FILTER (WHERE gap_s IS NULL)::int                      AS gap_unknown,
      count(coverage)::int                                            AS coverage_known,
      count(*) FILTER (WHERE coverage < 1)::int                       AS coverage_below_one
    FROM r
    GROUP BY variant_id, variant_name
    ORDER BY variant_id
  `);

  // Per-variant exit-reason breakdown — same population as the means (C-2)
  const reasonRows = await db.execute(sql`
    SELECT variant_id, virtual_exit_reason, count(*)::int AS n
    FROM exit_strategy_alternates
    WHERE created_at >= ${windowStart}
      AND virtual_pnl_pct IS NOT NULL
      ${regimeClause}
      ${assetClassClause}
      ${calibrationClause}
    GROUP BY variant_id, virtual_exit_reason
  `);

  // P5(a)/(c): every row in the window, by validity and by whether its P&L is NULL — the
  // excluded rows are counted, never silently dropped.
  const validityRows = await db.execute(sql`
    SELECT variant_id,
           coalesce(metadata->>'validity', 'ok')        AS validity,
           virtual_exit_reason,
           (virtual_pnl_pct IS NULL)                    AS pnl_null,
           count(*)::int                                AS n
    FROM exit_strategy_alternates
    WHERE created_at >= ${windowStart}
      ${regimeClause}
      ${assetClassClause}
      ${calibrationClause}
    GROUP BY 1, 2, 3, 4
  `);
  const validityByVariant: Record<string, Record<string, number>> = {};
  const excludedByVariant: Record<string, number> = {};
  const excludedRows = { total: 0, byValidity: {} as Record<string, number>, byExitReason: {} as Record<string, number> };
  for (const r of validityRows.rows as any[]) {
    const v = r.variant_id;
    const n = Number(r.n);
    (validityByVariant[v] ??= {});
    validityByVariant[v][r.validity] = (validityByVariant[v][r.validity] ?? 0) + n;
    if (r.pnl_null === true) {
      excludedByVariant[v] = (excludedByVariant[v] ?? 0) + n;
      excludedRows.total += n;
      excludedRows.byValidity[r.validity] = (excludedRows.byValidity[r.validity] ?? 0) + n;
      excludedRows.byExitReason[r.virtual_exit_reason] = (excludedRows.byExitReason[r.virtual_exit_reason] ?? 0) + n;
    }
  }

  const reasonByVariant: Record<string, Record<string, number>> = {};
  for (const r of reasonRows.rows as any[]) {
    const v = r.variant_id;
    if (!reasonByVariant[v]) reasonByVariant[v] = {};
    reasonByVariant[v][r.virtual_exit_reason] = r.n;
  }

  // Distinct trade count — the population behind the sufficiency gate, filtered like the means (P5c).
  // Variant A always carries the realized P&L (on the config-refused path too), so a trade counts
  // only when at least one REPLAYED variant has a P&L — otherwise A-only trades fill the gate
  // (Langston Step 4 F-1).
  const tradeCountRow = await db.execute(sql`
    SELECT count(DISTINCT trade_id)::int AS n
    FROM exit_strategy_alternates
    WHERE created_at >= ${windowStart}
      AND variant_id <> 'A'
      AND virtual_pnl_pct IS NOT NULL
      ${regimeClause}
      ${assetClassClause}
      ${calibrationClause}
  `);
  const totalTrades = (tradeCountRow.rows[0] as any)?.n ?? 0;

  // Readiness thresholds from module_constants — UNKNOWN on a failed or non-numeric read (P5d)
  let constants: Record<string, unknown> | null = null;
  let readError: string | null = null;
  try {
    const { getModuleConstants } = await import('./module-constants-service');
    constants = await getModuleConstants('exit_strategy_replay', {
      exchange: '*', assetClass: '*', strategy: '*', regime: '*',
    });
  } catch (err) {
    readError = err instanceof Error ? err.message : String(err);
  }
  const thresholds = readReadinessThresholds(constants, readError);

  // MEAN-BASED score; computed on the paired rows (a NULL baseline makes no pair)
  const meanBasedScore = (meanDiff: unknown, stdDiff: unknown, nDiff: unknown) => {
    const m = toNumOrNull(meanDiff), s = toNumOrNull(stdDiff), k = toNumOrNull(nDiff);
    return (m != null && s != null && s > 0 && k != null && k > 0) ? (m / s) * Math.sqrt(k) : null;
  };

  const variants: ExitStrategyVariantStats[] = (variantRows.rows as any[]).map(r => {
    const n = Number(r.n);
    const coverageKnown = Number(r.coverage_known);
    return {
      variantId: r.variant_id,
      variantName: r.variant_name,
      n,
      meanPnlPct: toNumOrNull(r.mean_pnl_pct),
      medianPnlPct: toNumOrNull(r.median_pnl_pct),
      stdPnlPct: toNumOrNull(r.std_pnl_pct),
      meanDiffVsBaseline: toNumOrNull(r.mean_diff),
      stdDiffVsBaseline: toNumOrNull(r.std_diff),
      sharpeScore: meanBasedScore(r.mean_diff, r.std_diff, r.n_diff),
      beatVsBaseline: Number(r.beat),
      tieVsBaseline: Number(r.tie),
      loseVsBaseline: Number(r.lose),
      nDiff: Number(r.n_diff),
      medianNonTiedDiff: toNumOrNull(r.median_non_tied_diff),
      sensitivityOkOnly: {
        n: Number(r.ok_n),
        meanPnlPct: toNumOrNull(r.ok_mean_pnl_pct),
        meanDiffVsBaseline: toNumOrNull(r.ok_mean_diff),
        sharpeScore: meanBasedScore(r.ok_mean_diff, r.ok_std_diff, r.ok_n_diff),
      },
      winRatePct: n > 0 ? (Number(r.winning) / n) * 100 : null,
      exitReasonBreakdown: reasonByVariant[r.variant_id] ?? {},
      meanDurationMin: toNumOrNull(r.mean_duration_min),
      validityCounts: validityByVariant[r.variant_id] ?? {},
      excludedNullPnl: excludedByVariant[r.variant_id] ?? 0,
      windowGap: {
        p50S: toNumOrNull(r.gap_p50),
        p90S: toNumOrNull(r.gap_p90),
        p99S: toNumOrNull(r.gap_p99),
        gapKnown: Number(r.gap_known),
        gapUnknown: Number(r.gap_unknown),
        coverageBelowOneShare: coverageKnown > 0 ? Number(r.coverage_below_one) / coverageKnown : null,
      },
    };
  });

  // Total rows
  const totalRows = variants.reduce((s, v) => s + v.n, 0);
  const regimeScoped = !!(regimeFilter && regimeFilter !== '*');
  const ready = thresholds.reason != null
    ? null
    : regimeScoped ? totalTrades >= thresholds.minNPerRegime : totalTrades >= thresholds.minNTotal;

  return {
    window,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    regimeFilter: regimeFilter ?? null,
    totalTrades,
    totalRows,
    variants,
    excludedRows,
    minNTotal: thresholds.minNTotal,
    minNPerRegime: thresholds.minNPerRegime,
    ready,
    readinessUnknownReason: thresholds.reason,
    scoreBasis: 'mean-based',
  };
}

function parseIntervalMs(interval: string): number {
  if (interval === '24 hours') return 86_400_000;
  if (interval === '7 days') return 7 * 86_400_000;
  if (interval === '30 days') return 30 * 86_400_000;
  return 86_400_000;
}
