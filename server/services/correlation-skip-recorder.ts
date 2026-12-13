/**
 * B-VTS-REPLAY-GAPS (#1265/#1266, MASTER_PLAN OLD item 5) P-4 — OBJ-4: COUNT EVERY PAIR-CORRELATION SKIP.
 * Pre-audit: Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md §3.6 (site census) and §5 P-4.
 *
 * WHY: the pair-correlation factor (B68.3) is skipped at nine census points (S1, S3-S8; S6 has three) across three
 * call sites. Before this batch S4, S6a, S7 and S8 were SILENT, S5 and S6b were logged as ERRORS (they threw into the
 * catch that also catches real compute failures), and S1, S3 and S6c logged a warning that rotates away with the log.
 * So "no correlation record for this trade" could not be told apart from "the factor was never computed". Each skip is
 * now counted, durably, one row per UTC day per (site, asset class, symbol, reason), in `correlation_skip_daily`.
 *
 * THE TEN (site, reason) PAIRS. Each pair belongs to exactly one census point (S7 splits into two reasons), so a
 * count never mixes two points:
 *   xstock_eval_cycle   interval_unsupported   S1  the xStock pair series has no readable 15/60-minute interval
 *   vts_runner          config_null            S3  the class has no pair-correlation config loaded
 *   vts_runner          series_short           S4  the pair series is missing or shorter than minSamples
 *   vts_runner          interval_unsupported   S5  as S1, reached through the crypto/xStock VTS runner
 *   signal_orchestrator series_short           S6a as S4, on the active pipeline
 *   signal_orchestrator interval_unsupported   S6b as S5, on the active pipeline
 *   signal_orchestrator config_null            S6c as S3, on the active pipeline
 *   xstock_eval_cycle   config_null            S7  the xStock class has no config loaded
 *   xstock_eval_cycle   compute_disabled       S7  the xStock config has computeCorrelationEnabled = false
 *   signal_orchestrator symbol_ctx_null        S8  the orchestrator holds no market context for the symbol
 * S2 (an exception inside the xStock block) is a real error and stays an error, uncounted here. The xStock eval cycle's
 * `if (tradeId)` guard is excluded: with no trade there is nothing to record against.
 *
 * WRITE DISCIPLINE: fire-and-forget, the shape the ablation emitter uses (`void persist(...).catch(...)`,
 * factor-ablation-emitter.ts), so a sink failure can never block or delay a trading decision. The caller's factor path
 * is untouched by this module: it returns void and never throws.
 *
 * ALERTS (never per symbol — the #679 treadmill): ONE per process per (site, reason), the first time that point counts
 * a skip, so a point that starts skipping is seen once per restart; and ONE per process if a sink write fails.
 *
 * RETENTION: the B75 plain lane, archive-then-remove (b75-retention-sweep.ts PLAIN_RETENTION_TABLES), at
 * data_lifecycle `correlation_skip_daily.hot_retention_days`, seeded by this batch's migration.
 */
import { sql } from 'drizzle-orm';
import { db } from '../db.js';
import { addAlert } from './system-alerts.js';
import type { AssetClass } from '../../shared/asset-classes.js';

export type CorrelationSkipSite = 'vts_runner' | 'signal_orchestrator' | 'xstock_eval_cycle';
export type CorrelationSkipReason =
  | 'interval_unsupported'
  | 'config_null'
  | 'series_short'
  | 'compute_disabled'
  | 'symbol_ctx_null';

export interface CorrelationSkip {
  site: CorrelationSkipSite;
  symbol: string;
  assetClass: AssetClass;
  reason: CorrelationSkipReason;
  /** The pair series' inferred interval where the skip knows it (interval_unsupported); null otherwise. */
  intervalMinutes: number | null;
}

/** The UTC midnight that starts `now`'s day — the row key, so a day is the same day on every host. */
export function utcDayStart(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function persistSkip(skip: CorrelationSkip, now: Date): Promise<void> {
  const day = utcDayStart(now);
  await db.execute(sql`
    INSERT INTO correlation_skip_daily
      (day_start, site, asset_class, symbol, reason, count, last_interval_minutes, first_seen_at, last_seen_at)
    VALUES (${day.toISOString()}::timestamptz, ${skip.site}, ${skip.assetClass}, ${skip.symbol}, ${skip.reason}, 1,
            ${skip.intervalMinutes}, ${now.toISOString()}::timestamptz, ${now.toISOString()}::timestamptz)
    ON CONFLICT (day_start, site, asset_class, symbol, reason) DO UPDATE
      SET count = correlation_skip_daily.count + 1,
          last_interval_minutes = EXCLUDED.last_interval_minutes,
          last_seen_at = GREATEST(correlation_skip_daily.last_seen_at, EXCLUDED.last_seen_at)
  `);
}

const SITE_ALERT_DEDUPE_PREFIX = 'correlation-skip-first';
const SINK_FAILED_DEDUPE_KEY = 'correlation-skip-sink-failed';
const alertedPoints = new Set<string>();
let sinkFailureAlerted = false;

function alertPointOnce(skip: CorrelationSkip): void {
  const point = `${skip.site}:${skip.reason}`;
  if (alertedPoints.has(point)) return;
  alertedPoints.add(point);
  console.warn(
    `[B-VTS-REPLAY-GAPS][correlation-skip] first skip this process at ${point} ` +
      `(${skip.assetClass} ${skip.symbol}${skip.intervalMinutes === null ? '' : `, interval ${skip.intervalMinutes}m`})`,
  );
  void addAlert({
    triggers_at: new Date(),
    category: 'breakage',
    severity: 'info',
    title: `Pair-correlation factor skipped at ${point}`,
    body:
      `The pair-correlation factor (B68.3) was skipped at ${point} for the first time since this process started ` +
      `(first case: ${skip.assetClass} ${skip.symbol}). Every skip is counted in correlation_skip_daily ` +
      `(one row per UTC day per site, class, symbol and reason); read the counts there. This alert fires once per ` +
      `point per process, never per symbol.`,
    metadata: {
      source: 'correlation-skip-recorder',
      batch: 'B-VTS-REPLAY-GAPS',
      site: skip.site,
      reason: skip.reason,
      first_asset_class: skip.assetClass,
      first_symbol: skip.symbol,
      first_interval_minutes: skip.intervalMinutes,
    },
    dedupe_key: `${SITE_ALERT_DEDUPE_PREFIX}:${point}`,
  }).catch((err) =>
    console.error('[B-VTS-REPLAY-GAPS][correlation-skip] point alert failed:', err instanceof Error ? err.message : err),
  );
}

function alertSinkFailureOnce(err: unknown): void {
  if (sinkFailureAlerted) return;
  sinkFailureAlerted = true;
  void addAlert({
    triggers_at: new Date(),
    category: 'breakage',
    severity: 'warning',
    title: 'Correlation-skip counter cannot write',
    body:
      'A write to correlation_skip_daily failed, so pair-correlation skips are being missed from the count from ' +
      'this point. Trading is unaffected (the write is fire-and-forget). This alert fires once per process; ' +
      `first error: ${err instanceof Error ? err.message : String(err)}`,
    metadata: { source: 'correlation-skip-recorder', batch: 'B-VTS-REPLAY-GAPS', table: 'correlation_skip_daily' },
    dedupe_key: SINK_FAILED_DEDUPE_KEY,
  }).catch((alertErr) =>
    console.error(
      '[B-VTS-REPLAY-GAPS][correlation-skip] sink-failure alert failed:',
      alertErr instanceof Error ? alertErr.message : alertErr,
    ),
  );
}

/**
 * Count one skip. Returns at once; the write and any alert run in the background and can never throw into the caller.
 */
export function recordCorrelationSkip(skip: CorrelationSkip, now: Date = new Date()): void {
  try {
    alertPointOnce(skip);
    void persistSkip(skip, now).catch((err) => {
      console.error(
        `[B-VTS-REPLAY-GAPS][correlation-skip] write failed (${skip.site}:${skip.reason} ${skip.symbol}):`,
        err instanceof Error ? err.message : err,
      );
      alertSinkFailureOnce(err);
    });
  } catch (err) {
    console.error('[B-VTS-REPLAY-GAPS][correlation-skip] recorder threw:', err instanceof Error ? err.message : err);
  }
}

/** Test seam: forget which points and which sink failure have alerted this process. */
export function __resetCorrelationSkipLatchesForTests(): void {
  alertedPoints.clear();
  sinkFailureAlerted = false;
}
