/**
 * B-EXCURSION-RECORD (row 104) P5 — the excursion job's place in the node-cron registry (Langston Step-2 ruling 2): the
 * EIGHTH registration, same shape as `crypto-universe-refresh-cron.ts` — one node-cron task, natural and missed
 * occurrences routed through the shared occurrence runner (B-CRON-MISSED-CATCHUP), whose per-job lane gives one run at
 * a time.
 *
 * Hourly at minute 17 (clear of the top-of-hour jobs). Policy key `excursion_record_cron`, max lag 60 min: a missed run
 * caught up inside the hour is still useful; later than that the next natural run does the same work, because the job
 * is idempotent and selects by what has no record yet.
 *
 * Its reads run on the DIAGNOSTIC pool (`diagDb`), never `dawntrader_main` (ruling 2: "not the shared pool"; see the
 * change list for why it is that pool and not a new connection). Each statement is bounded by that pool's
 * statement_timeout; the run by RUN_DEADLINE_MS, checked between symbol batches with a yield to the event loop
 * (ruling 2 condition (a)). The run's counts land on the occurrence row's metadata (condition (b), the §8 detector).
 */

import * as cron from 'node-cron';
import { cronRegistry } from '../cron-registry.js';
import { logCronArm } from '../cron-arm-logger.js';
import { cronOccurrenceRunner } from '../cron-occurrence-runner.js';

const CRON_HOURLY_17 = '17 * * * *';
export const EXCURSION_RECORD_JOB = 'excursion_record_cron';
const INTERVAL_SECONDS = 3600;
/** Wall-clock budget for one run. No new symbol batch starts after it; the next run continues (ruling 2 (a)). */
export const RUN_DEADLINE_MS = 5 * 60_000;

let _cronTask: cron.ScheduledTask | null = null;

export async function registerExcursionRecordCron(): Promise<void> {
  if (_cronTask) {
    console.warn('[B-EXCURSION-RECORD][cron] registerExcursionRecordCron called twice — ignoring second call');
    return;
  }
  _cronTask = cron.createTask(
    CRON_HOURLY_17,
    async (context) => {
      await cronOccurrenceRunner.runNatural(EXCURSION_RECORD_JOB, context.date);
    },
    { timezone: 'UTC' },
  );
  cronRegistry.register({
    name: EXCURSION_RECORD_JOB,
    task: _cronTask,
    expression: CRON_HOURLY_17,
    timezone: 'UTC',
    intervalSeconds: INTERVAL_SECONDS,
    enabled: true,
    recovery: {
      policyKey: EXCURSION_RECORD_JOB,
      run: async () => {
        const [{ diagDb }, { runExcursionJob }, { getCalibrationEpoch }] = await Promise.all([
          import('../../db.js'),
          import('./excursion-job.js'),
          import('../../core/metrics/calibration-epoch.js'),
        ]);
        const result = await runExcursionJob({
          execute: async (q) => (await diagDb.execute(q)) as unknown as { rows: Record<string, unknown>[] },
          nowMs: () => Date.now(),
          calibrationEpoch: (lane, assetClass) => getCalibrationEpoch(lane === 'vts' ? 'vts' : 'paper_sim', assetClass),
          yieldToLoop: () => new Promise((r) => setImmediate(r)),
        }, { deadlineMs: Date.now() + RUN_DEADLINE_MS });
        if (result.outcome === 'refused_horizon_unknown') {
          // Fail the occurrence, never a quiet success: an absent or malformed hot_retention_days key is a governed
          // setting missing (CLAUDE.md §11, no fallback), and only a FAILED occurrence raises the runner's decision
          // alert (cron-occurrence-runner.ts, the failed/skipped branch). A refused run recorded as succeeded would
          // read healthy forever while writing nothing. ONLY this refusal throws: a diagnostic-pool timeout returns as
          // `partial_db_timeout` with db_timeout set (excursion-job.ts isDbTimeout), so a Drift Dashboard collision
          // never mints an hourly hand-resolve alert on a data job (Langston Step-4 D2).
          throw new Error(`B-EXCURSION-RECORD run refused: ${result.horizonMessage}`);
        }
        return {
          meta: {
            outcome: result.outcome,
            trades_read: result.tradesRead,
            rows_written: result.rowsWritten,
            rows_already_present: result.rowsAlreadyPresent,
            rows_completed: result.rowsCompleted,
            rows_pending: result.rowsPending,
            rows_refused: result.rowsRefused,
            rows_rechecked: result.rowsRechecked,
            rows_stuck: result.rowsStuck,
            vts_shadow_twin_excluded: result.vtsShadowTwinExcluded,
            symbols_read: result.symbolsRead,
            life_figures_changed: result.lifeFiguresChanged,
            statement_ms_total: result.statementMsTotal,
            deadline_hit: result.deadlineHit,
            horizon_message: result.horizonMessage,
            db_timeout: result.dbTimeout,
            db_timeout_message: result.dbTimeoutMessage,
          },
        };
      },
    },
  });
  _cronTask.on('execution:missed', (context) => {
    cronOccurrenceRunner.dispatchMissed(EXCURSION_RECORD_JOB, context.date);
  });
  await cronOccurrenceRunner.prepareJob(EXCURSION_RECORD_JOB);
  _cronTask.start();
  console.log('[B-EXCURSION-RECORD][cron] registered hourly excursion record job at :17 UTC after startup reconciliation');
  logCronArm(cronRegistry.get(EXCURSION_RECORD_JOB)!);
}
