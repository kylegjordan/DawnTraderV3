/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) — one outcome-resolver pass, on demand.
 *
 * The running app already resolves on a timer (server/startup/data-archive-bootstrap.ts → startRefusalOutcomeResolver:
 * first pass 10 minutes after start, then every 6 hours). This script runs ONE pass of the same function
 * (runRefusalOutcomePass) from the shell, for Step-7 verification and for a catch-up after an outage, then prints the
 * pass's counters and exits.
 *
 * SAFE ALONGSIDE THE APP'S TIMER: every outcome is inserted ON CONFLICT (signal_id, site, decided_at) DO NOTHING, so a
 * pass that overlaps the app's pass writes each final outcome at most once; the second writer's row is refused by the
 * database and shows as "already present" in the log line. Nothing is updated or deleted.
 *
 * Usage: npm run netev:refusal-outcome-resolve
 * CONNECTION: the shared application pool from server/db (no second login); the pool is closed on exit.
 */
// dotenv FIRST (before ../db) - the #438 lesson: db.ts throws at module load on a missing DATABASE_URL, and the
// deploy login shell (su - deploy) does not export it. Step-7 found both row-152 scripts dying at load without this.
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { pool } from '../db';
import { getRefusalOutcomeStats, runRefusalOutcomePass } from '../services/data-archive/refusal-outcome-resolver';

async function main(): Promise<void> {
  try {
    const written = await runRefusalOutcomePass();
    const s = getRefusalOutcomeStats();
    console.log(
      `[NETEV_OUTCOME_RESOLVE] written ${written}; final outcomes by grade ${JSON.stringify(s.rowsByGrade)}; ` +
        `crossings held back for an unreadable fee rate ${s.feeUnavailableHeld}`,
    );
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main()
    .catch((err) => {
      console.error(err instanceof Error ? err.message : err);
      process.exitCode = 1;
    })
    // End the process ourselves. This script's import graph (refusal-capture -> signal-eval-archiver ->
    // would-admit-cache -> signal_quality_evaluator) loads data-aggregator.ts, whose singleton constructor starts a
    // 30 s flush and a 15 min aggregate interval at module load (neither unref'd); they hold the event loop open after
    // the pool closes. Step 7 found the pass finished and the process never exited. process.exit() with no argument
    // uses process.exitCode, so a failed pass still exits 1.
    .finally(() => process.exit());
}
