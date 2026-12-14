/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B-OUTCOME-CORPUS-CAPTURE P2e — the replay floor for `logs/virtual_trades`.
 *
 * The nightly factor replay and the by-hand re-score (`server/scripts/replay-rescore.ts`)
 * read the VTS trade-log day files to label `regime_factor_alternates` rows whose
 * `source_type = 'vts_trade'`. Two populations can still need a file:
 *   - PENDING rows (`replay_completed_at IS NULL`) — the nightly replay has not labelled them yet;
 *   - OLD-LABEL completed rows — the re-score's selection, which it may put back to pending.
 * The disk-file job must not move a day file either population could still read. So, before it
 * selects from `logs/virtual_trades`, it reads `min(evaluated_at)` over both, takes one day off
 * the earlier, and keeps every file dated on or after that day (Langston Step-2 clearance
 * `1581800074902507661`, condition P2e).
 *
 * The old-label predicate is held HERE once and imported by the re-score, so the guard and
 * the population it protects cannot drift apart (pre-audit P2e). It is a constant with no
 * interpolated input.
 * ═════════════════════════════════════════════════════════════════════════════
 */
import { DAY_MS } from './disk-file-tiering.js';

/** The re-score's old-label selection (`replay-rescore.ts`), as SQL text over `regime_factor_alternates`. */
export const VTS_RESCORE_OLD_LABEL_PREDICATE = `(
  (replay_outcome->>'outcome' = 'admitted_breakeven' AND replay_outcome->>'source' = 'db')
  OR replay_outcome->>'outcome' = 'unreplayable_real_rejected'
)`;

/** One row: the earliest `evaluated_at` of each population (NULL when the population is empty). */
export const VTS_REPLAY_FLOOR_SQL = `SELECT
  (SELECT min(evaluated_at) FROM regime_factor_alternates
     WHERE source_type = 'vts_trade' AND replay_completed_at IS NULL) AS pending_min,
  (SELECT min(evaluated_at) FROM regime_factor_alternates
     WHERE source_type = 'vts_trade' AND replay_completed_at IS NOT NULL AND ${VTS_RESCORE_OLD_LABEL_PREDICATE}) AS old_label_min`;

/** A database timestamp as epoch ms; `null` stays null (an empty population). Anything else that is not a
 *  finite instant THROWS — a value the guard cannot place must skip the folder, never read as "no constraint". */
export function timestampMs(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const ms = v instanceof Date ? v.getTime() : typeof v === 'string' ? Date.parse(v) : Number.NaN;
  if (!Number.isFinite(ms)) throw new Error(`replay floor read returned a value that is not a timestamp: ${String(v)}`);
  return ms;
}

/**
 * The first UTC day the guard keeps on disk: the earlier population's `evaluated_at` day, minus one day.
 * Files dated on or after it stay. `null` when both populations are empty (the hot window alone decides).
 */
export function replayFloorDayMs(pendingMinMs: number | null, oldLabelMinMs: number | null): number | null {
  const present = [pendingMinMs, oldLabelMinMs].filter((v): v is number => v !== null);
  if (present.length === 0) return null;
  const earliestDay = Math.floor(Math.min(...present) / DAY_MS) * DAY_MS;
  return earliestDay - DAY_MS;
}
