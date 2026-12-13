/**
 * B67.0 — Replay Ablation Nightly Job
 *
 * Runs nightly. For every regime_factor_alternates row whose corresponding
 * trade has closed, computes the counterfactual outcome implied by the
 * alternate decision and persists it. Also enforces retention policy.
 *
 * ── Architectural design ───────────────────────────────────────────────────
 *
 * With B67's "confidence-modifying factor" architecture, the only way an
 * alternate decision can produce a different outcome is by changing
 * `admissionPossible`. Confidence-VALUE deltas alone (e.g., real conf=0.8 vs
 * alt conf=0.7) without an admit/reject flip produce no outcome delta — same
 * trade, same fill, same exit, same P&L.
 *
 *   Real ADMIT, Alt ADMIT     → outcome unchanged; copy real outcome.
 *   Real ADMIT, Alt REJECT    → counterfactual = no trade ($0 net P&L);
 *                                pnlDeltaUsd = -realPnl.
 *   Real REJECT, Alt ADMIT    → cannot replay (no actual trade exists);
 *                                marked `unreplayable_real_rejected`. These
 *                                rows are valuable for factor analysis but
 *                                require a forward-simulation harness, not a
 *                                replay. Phase 19 may add forward-sim.
 *   Real REJECT, Alt REJECT   → outcome unchanged ($0 either way).
 *
 * Once B67.5 wires regime confidence into Kelly sizing (Consumer #2), a
 * confidence-VALUE delta WILL produce a position-size delta which scales the
 * actual P&L. The replay then needs:
 *   counterfactual_pnl = real_pnl × (alt_kelly_multiplier / real_kelly_multiplier)
 * That logic ships with B67.5; until then, confidence-only deltas are
 * outcome-equal.
 *
 * ── B67.0 scope (this file) ────────────────────────────────────────────────
 *
 * B67.0 ships the framework BEFORE any factor producer exists. With zero
 * factors deployed, the emitter writes zero rows, and this job finds zero
 * pending rows. Its function at B67.0 time is purely structural:
 *
 *   1. Cron + invocation chain are exercised nightly
 *   2. Retention sweep runs (no-op on empty table)
 *   3. Failure modes (DB down, etc.) surface in logs immediately
 *
 * The actual outcome-classification logic is in place for when factor
 * producers (B67.1+) ship. At that point, the source-specific outcome
 * lookups are populated:
 *
 *   - Active-signal path: join via signal_id → trades / closed_trades on
 *     the trade record's signal_id field. Wires in when active paper trading
 *     produces ablation rows.
 *
 *   - VTS path (B-VTS-REPLAY-GAPS, #1265, 2026-12-13): each record is matched to
 *     ITS OWN trade by identity (`vts_trade_id`) and scored with that trade's real
 *     result, by `drainPendingVtsRows` in `services/factor-replay-core.ts` (shared
 *     with the one-off re-score and the factor backtest). A record whose trade is
 *     still open, or whose match is ambiguous, stays pending; the labels and the
 *     result precedence are documented at the top of that module.
 *
 * Schedule: nightly cron at 04:00 UTC. Wired into PM2 via package.json
 * script `npm run b67:replay-ablation` (cron entry added at deploy time).
 *
 * Reference: BATCH_67_SCOPE.md §4.5 + BATCH_67_PRE_AUDIT.md §6.4
 */

import 'dotenv/config';
import { db } from '../db.js';
import { regimeFactorAlternates } from '../../shared/schema.js';
import { eq, and, isNull, lt, count, asc } from 'drizzle-orm';
import { getConstant, GLOBAL_KEY } from '../services/module-constants-service.js';
import { addAlert } from '../services/system-alerts.js';
import { drainPendingVtsRows, type VtsDrainResult } from '../services/factor-replay-core.js';
import { withReplayLock, type ReplayLockClient } from '../services/replay-lock.js';

// B-XSTOCK-CORRELATION-COLLECT (2026-11-05): the module-level legacy `buildVtsTradeIndex` + `findVtsTradeByNaturalKey`
// (B67.0.1) were removed — unused since B-NEW-33 moved matching to services/factor-replay-core.ts (the block below
// imports that module's builder, which shadowed this one). Archived in DELETED_COMPONENTS_LOG.md.

interface ReplayStats {
  pendingActiveSignalRows: number;
  pendingVtsTradeRows: number;
  rowsReplayed: number;
  rowsRetentionDeleted: number;
  /** B-VTS-REPLAY-GAPS F1: of the rows the retention sweep deleted, how many had never been scored. */
  rowsRetentionDeletedPending: number;
  rowsRetentionDeletedPendingBySource: Record<string, number>;
  /** B-VTS-REPLAY-GAPS P-5.1: the retention setting had no row, so the delete was skipped. */
  retentionSkippedNoConstant: boolean;
  /** B-VTS-REPLAY-GAPS P-3.2: another replay writer held the lock, so nothing ran. */
  lockRefused: boolean;
  /** B-VTS-REPLAY-GAPS P-1.4: the open-trade wait setting had no row, so the VTS pass was skipped. */
  vtsSkippedNoWaitConstant: boolean;
  /** B-VTS-REPLAY-GAPS: the VTS pass result (labels written, records held pending and why). */
  vts: VtsDrainResult | null;
  errors: number;
}

async function raiseAlertSafely(alert: Parameters<typeof addAlert>[0]): Promise<void> {
  try {
    await addAlert(alert);
  } catch (alertErr) {
    console.error(`[B67.0][replay-ablation] failed to raise alert ${alert.dedupe_key}:`, alertErr);
  }
}

/**
 * B-VTS-REPLAY-GAPS P-1.3 — records held pending that need a person: a trade still open past the
 * wait setting, an ambiguous identity match, or trade files that could not be read. One live alert per
 * kind (dedupe key) until it is resolved.
 */
async function raiseVtsHeldAlerts(vts: VtsDrainResult, waitDays: number): Promise<void> {
  const meta = { source: 'replay-ablation', batch: 'B-VTS-REPLAY-GAPS', issue: '#1265' };
  if (vts.counts.pending.trade_open_past_bound > 0) {
    await raiseAlertSafely({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: `VTS learning records held: trade still open after ${waitDays} days`,
      body:
        `${vts.counts.pending.trade_open_past_bound} VTS learning record(s) point at a trade that is still open more than ` +
        `${waitDays} days (ablation_framework.b67_0_open_trade_wait_days) after the record was written. They stay pending ` +
        'and are re-read every night. A VTS trade open that long is itself unusual: check the trade, then RESOLVE this alert.',
      metadata: { ...meta, count: vts.counts.pending.trade_open_past_bound, samples: vts.samples.trade_open_past_bound },
      dedupe_key: 'vts-replay-open-past-bound',
    });
  }
  if (vts.counts.pending.ambiguous > 0) {
    await raiseAlertSafely({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'VTS learning records held: ambiguous trade match',
      body:
        `${vts.counts.pending.ambiguous} VTS learning record(s) matched more than one trade, a trade of another class or symbol, ` +
        'or carry an id form the matcher does not know. They stay pending and are never guessed. Read the samples, then RESOLVE.',
      metadata: { ...meta, count: vts.counts.pending.ambiguous, samples: vts.samples.ambiguous },
      dedupe_key: 'vts-replay-ambiguous',
    });
  }
  if (vts.filesUnreadable.length > 0) {
    await raiseAlertSafely({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'VTS trade files unreadable during the nightly replay',
      body:
        `${vts.filesUnreadable.length} VTS trade file(s) could not be read, so records whose result lives only there were scored ` +
        'from the exit archive or left unavailable. Check the files, then RESOLVE.',
      metadata: { ...meta, files: vts.filesUnreadable.slice(0, 50) },
      dedupe_key: 'vts-replay-files-unreadable',
    });
  }
}

/**
 * B-VTS-REPLAY-GAPS P-5.1 — the retention setting has no row. One live alert
 * (dedupe key) until someone re-seeds the row and resolves it.
 */
async function raiseRetentionConstantMissingAlert(): Promise<void> {
  await raiseAlertSafely({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: 'Factor ablation retention setting missing from module_constants',
      body:
        'The setting ablation_framework.b67_0_alternates_retention_days has no row, so the nightly replay skipped ' +
        'deleting old factor ablation rows (a missing window is never guessed). Re-seed the row, then RESOLVE this alert.',
      metadata: { source: 'replay-ablation', batch: 'B-VTS-REPLAY-GAPS', constant: 'b67_0_alternates_retention_days' },
      dedupe_key: 'ablation-retention-constant-missing',
  });
}

/**
 * Run a single replay pass under the replay lock (B-VTS-REPLAY-GAPS P-3.2). Idempotent: only processes
 * rows where `replay_completed_at IS NULL`. When another replay writer holds the lock nothing runs and
 * `lockRefused` is set; the CLI exits non-zero on it.
 */
export async function runReplayAblation(opts: { createLockClient?: () => Promise<ReplayLockClient> } = {}): Promise<ReplayStats> {
  console.log('[B67.0][replay-ablation] Starting replay pass');

  const stats: ReplayStats = {
    pendingActiveSignalRows: 0,
    pendingVtsTradeRows: 0,
    rowsReplayed: 0,
    rowsRetentionDeleted: 0,
    rowsRetentionDeletedPending: 0,
    rowsRetentionDeletedPendingBySource: {},
    retentionSkippedNoConstant: false,
    lockRefused: false,
    vtsSkippedNoWaitConstant: false,
    vts: null,
    errors: 0,
  };

  let locked;
  try {
    locked = await withReplayLock('replay-ablation', () => runReplayPass(stats), opts.createLockClient);
  } catch (err) {
    stats.errors++;
    console.error('[B67.0][replay-ablation] Error:', err instanceof Error ? err.message : err);
    return stats;
  }
  if (!locked.acquired) {
    stats.lockRefused = true;
    console.error('[B67.0][replay-ablation] REFUSED: another replay writer holds the lock; nothing ran');
  }
  return stats;
}

async function runReplayPass(stats: ReplayStats): Promise<void> {
  try {
    // ── Step 1: count pending rows by source_type ──
    const pendingCounts = await db
      .select({
        sourceType: regimeFactorAlternates.sourceType,
        cnt: count(),
      })
      .from(regimeFactorAlternates)
      .where(isNull(regimeFactorAlternates.replayCompletedAt))
      .groupBy(regimeFactorAlternates.sourceType);

    for (const row of pendingCounts) {
      if (row.sourceType === 'active_signal') {
        stats.pendingActiveSignalRows = Number(row.cnt);
      } else if (row.sourceType === 'vts_trade') {
        stats.pendingVtsTradeRows = Number(row.cnt);
      }
    }

    console.log(
      `[B67.0][replay-ablation] Pending rows: active_signal=${stats.pendingActiveSignalRows} vts_trade=${stats.pendingVtsTradeRows}`,
    );

    // ── Step 2: replay active-signal rows ──
    // `closed_trades` carries no signal id, so an active-signal row cannot be joined to its trade: every one is
    // labelled `unreplayable_active_no_signal_id_join`. B-VTS-REPLAY-GAPS P-6 (2026-12-13): the comment here said
    // active trading was off with 0 closed trades — no longer true (paper-mode active trading is on). Read
    // 2026-12-13, the table held NO `active_signal` rows at all (all 58,601 were `vts_trade`), so this pass has had
    // no input in the retained window; why active trading emits none is a proposal for Kyle's list, not this batch.
    if (stats.pendingActiveSignalRows > 0) {
      try {
        const { closedTradesTable } = await import('../../shared/schema.js');
        const pendingActiveRows = await db
          .select()
          .from(regimeFactorAlternates)
          .where(
            and(
              eq(regimeFactorAlternates.sourceType, 'active_signal'),
              isNull(regimeFactorAlternates.replayCompletedAt),
            ),
          )
          .orderBy(asc(regimeFactorAlternates.evaluatedAt), asc(regimeFactorAlternates.id))
          .limit(5000); // bounded per pass, oldest first

        for (const row of pendingActiveRows) {
          if (row.signalId === null) continue;
          // Join: closed_trades doesn't store signalId today (no
          // explicit FK). Until that wire-in lands the active-path replay
          // is structurally limited. Marker outcome is set so future runs
          // skip these rows; the row stays for forward-replay analysis.
          await db
            .update(regimeFactorAlternates)
            .set({
              replayOutcome: {
                outcome: 'unreplayable_active_no_signal_id_join',
                notes: 'closed_trades does not currently store signalId; awaiting schema link in a future commit',
              } as any,
              replayCompletedAt: new Date(),
            })
            .where(eq(regimeFactorAlternates.id, row.id));
          stats.rowsReplayed++;
        }
      } catch (err) {
        console.error('[B67.0][replay-ablation] Active-path replay error:', err instanceof Error ? err.message : err);
        stats.errors++;
      }
    }

    // ── Step 3: replay VTS-trade rows (B-VTS-REPLAY-GAPS, #1265) ──
    // Each record is matched to its own trade by identity and scored with that trade's real result
    // (`drainPendingVtsRows`, services/factor-replay-core.ts). Records whose trade is still open, or whose
    // match is ambiguous, are left pending and re-read on the next pass; nothing is stamped terminal on a
    // guess. The open-trade wait setting is never defaulted: missing, the VTS pass is skipped with an alert.
    if (stats.pendingVtsTradeRows > 0) {
      try {
        const waitDays = await getConstant<number>('ablation_framework', 'b67_0_open_trade_wait_days', GLOBAL_KEY);
        if (waitDays === undefined) {
          stats.vtsSkippedNoWaitConstant = true;
          console.error(
            '[B67.0][replay-ablation] module_constants ablation_framework.b67_0_open_trade_wait_days is MISSING; VTS replay SKIPPED',
          );
          await raiseAlertSafely({
            triggers_at: new Date(),
            category: 'breakage',
            severity: 'warning',
            title: 'VTS replay open-trade wait setting missing from module_constants',
            body:
              'The setting ablation_framework.b67_0_open_trade_wait_days has no row, so the nightly replay skipped scoring VTS ' +
              'learning records (a missing wait is never guessed). Re-seed the row, then RESOLVE this alert.',
            metadata: { source: 'replay-ablation', batch: 'B-VTS-REPLAY-GAPS', constant: 'b67_0_open_trade_wait_days' },
            dedupe_key: 'ablation-open-trade-wait-constant-missing',
          });
        } else {
          const vts = await drainPendingVtsRows({ nowMs: Date.now(), openTradeWaitDays: waitDays, dryRun: false });
          stats.vts = vts;
          stats.rowsReplayed += vts.written;
          if (vts.writeMissed > 0) {
            // Under the lock no other writer can stamp a row between our read and our write.
            stats.errors++;
            console.error(
              `[B67.0][replay-ablation] VTS replay: ${vts.writeMissed} write(s) found the row already stamped; a writer ran outside the replay lock`,
            );
          }
          console.log(
            `[B67.0][replay-ablation] VTS replay: selected=${vts.selected} written=${vts.written} ` +
              `held_open=${vts.counts.pending.trade_open} held_open_past_bound=${vts.counts.pending.trade_open_past_bound} ` +
              `held_ambiguous=${vts.counts.pending.ambiguous} labels=${JSON.stringify(vts.counts.byLabel)} ` +
              `by_class=${JSON.stringify(vts.counts.byClass)} files_read=${vts.filesRead} files_unreadable=${vts.filesUnreadable.length}`,
          );
          await raiseVtsHeldAlerts(vts, waitDays);
        }
      } catch (err) {
        console.error('[B67.0][replay-ablation] VTS replay error:', err instanceof Error ? err.message : err);
        stats.errors++;
      }
    }

    // ── Step 4: enforce retention policy ──
    // B-VTS-REPLAY-GAPS P-5.1: a missing setting is never defaulted. A delete
    // run on a guessed window is irreversible, so a missing row raises an alert
    // and skips the delete; the rest of the pass is unaffected.
    const retentionDays = await getConstant<number>('ablation_framework', 'b67_0_alternates_retention_days', GLOBAL_KEY);
    if (retentionDays === undefined) {
      stats.retentionSkippedNoConstant = true;
      console.error(
        '[B67.0][replay-ablation] module_constants ablation_framework.b67_0_alternates_retention_days is MISSING; retention delete SKIPPED',
      );
      await raiseRetentionConstantMissingAlert();
    } else {
      const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

      // B-VTS-REPLAY-GAPS F1 (Langston Step 4, 2026-12-13): the delete has no replay-state predicate, so a row
      // still pending past the window is deleted with no outcome. Pending rows are deliberately NOT excluded
      // (a record that can never resolve would then be kept forever); instead the delete returns each row's
      // replay state in the same statement, so the count of rows deleted while pending is exact, and a
      // non-zero count raises one alert per kind until someone reads it and resolves it.
      const deleteResult = await db
        .delete(regimeFactorAlternates)
        .where(lt(regimeFactorAlternates.evaluatedAt, cutoff))
        .returning({
          id: regimeFactorAlternates.id,
          sourceType: regimeFactorAlternates.sourceType,
          replayCompletedAt: regimeFactorAlternates.replayCompletedAt,
        });
      stats.rowsRetentionDeleted = deleteResult.length;
      for (const row of deleteResult) {
        if (row.replayCompletedAt !== null) continue;
        stats.rowsRetentionDeletedPending++;
        const key = row.sourceType ?? 'unknown';
        stats.rowsRetentionDeletedPendingBySource[key] = (stats.rowsRetentionDeletedPendingBySource[key] ?? 0) + 1;
      }

      if (stats.rowsRetentionDeleted > 0) {
        console.log(
          `[B67.0][replay-ablation] Retention sweep deleted ${stats.rowsRetentionDeleted} rows older than ${retentionDays}d ` +
            `(deleted_while_pending=${stats.rowsRetentionDeletedPending} by_source=${JSON.stringify(stats.rowsRetentionDeletedPendingBySource)})`,
        );
      }
      if (stats.rowsRetentionDeletedPending > 0) {
        await raiseAlertSafely({
          triggers_at: new Date(),
          category: 'breakage',
          severity: 'warning',
          title: `Factor ablation rows deleted while still pending (${stats.rowsRetentionDeletedPending})`,
          body:
            `The nightly retention sweep deleted ${stats.rowsRetentionDeletedPending} factor ablation row(s) older than ` +
            `${retentionDays} days (ablation_framework.b67_0_alternates_retention_days) that had never been scored. ` +
            'Their outcome is lost. A record pending that long means its trade stayed open, its match stayed ambiguous, ' +
            'or the replay did not run: check the held-record alerts and the replay log, then RESOLVE this alert.',
          metadata: {
            source: 'replay-ablation',
            batch: 'B-VTS-REPLAY-GAPS',
            issue: '#1265',
            count: stats.rowsRetentionDeletedPending,
            by_source: stats.rowsRetentionDeletedPendingBySource,
            retention_days: retentionDays,
          },
          dedupe_key: 'ablation-retention-deleted-pending',
        });
      }
    }
  } catch (err) {
    stats.errors++;
    console.error('[B67.0][replay-ablation] Error:', err instanceof Error ? err.message : err);
  }

  console.log(
    `[B67.0][replay-ablation] Done. pending_active=${stats.pendingActiveSignalRows} pending_vts=${stats.pendingVtsTradeRows} replayed=${stats.rowsReplayed} retention_deleted=${stats.rowsRetentionDeleted} errors=${stats.errors}`,
  );
}

// B-VTS-REPLAY-GAPS P-6 (2026-12-13): the duplicate `classifyTradeOutcome` and the `AblationOutcome` type that
// stood here were removed — no importer; the one classifier is `classifyTradeOutcome` in
// services/factor-replay-core.ts. Archived in DELETED_COMPONENTS_LOG.md.

// CLI entry — invoked by `npm run b67:replay-ablation`.
const isMain = import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`;
if (isMain) {
  runReplayAblation()
    .then((stats) => {
      console.log('[B67.0][replay-ablation] Stats:', stats);
      process.exit(stats.errors > 0 || stats.lockRefused ? 1 : 0);
    })
    .catch((err) => {
      console.error('[B67.0][replay-ablation] Fatal error:', err);
      process.exit(1);
    });
}
