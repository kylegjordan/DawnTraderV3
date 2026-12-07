/**
 * B-EPOCH-PARITY-FENCE (row 99) P6.2 condition 4 + P7.2 — the two session
 * settings the migration runner sets once, before the apply loop, so a
 * migration can read them with `current_setting('<name>', true)`.
 *
 *  - `dawntrader.deploy_sha`: the sha the build stamped into dist/BUILD_SHA
 *    (dt-deploy builds BEFORE it migrates, scripts/dt-deploy.sh:347-357). A
 *    calibration-epoch bump migration copies it into its
 *    `calibration_epoch_boundaries` row; absent or malformed, the row records
 *    basis `runner-unstamped` instead of guessing.
 *  - `dawntrader.migrate_run_started_at`: the moment this run began. A
 *    two-deploy bridge's second file compares its first file's
 *    `_migrations.applied_at` against it and refuses if both were applied in
 *    the same run. Left UNSET on a database with no applied history (the CI
 *    database, built from scratch each run), which applies every file in one
 *    run by design.
 *
 * Pure so it can be unit-tested; the runner turns each entry into one
 * `SELECT set_config($1, $2, false)` (session scope, so it survives the
 * BEGIN/COMMIT inside each migration file).
 */

export const DEPLOY_SHA_SETTING = 'dawntrader.deploy_sha';
export const MIGRATE_RUN_STARTED_SETTING = 'dawntrader.migrate_run_started_at';

const FULL_SHA = /^[0-9a-f]{40}$/;

export interface MigrateSessionInput {
  /** Number of rows already in `_migrations` before this run. */
  appliedCount: number;
  /** Contents of dist/BUILD_SHA, or null when the file does not exist. */
  buildShaText: string | null;
  /** The run's start instant, ISO-8601. */
  runStartedAtIso: string;
}

export interface MigrateSessionPlan {
  settings: Array<[name: string, value: string]>;
  /** Human-readable notes for the runner's log. */
  notes: string[];
}

export function planMigrateSession(input: MigrateSessionInput): MigrateSessionPlan {
  const settings: Array<[string, string]> = [];
  const notes: string[] = [];

  const sha = input.buildShaText?.trim() ?? null;
  if (sha !== null && FULL_SHA.test(sha)) {
    settings.push([DEPLOY_SHA_SETTING, sha]);
    notes.push(`deploy_sha=${sha}`);
  } else if (sha === null) {
    notes.push('deploy_sha unset (no dist/BUILD_SHA) — epoch ledger rows will record runner-unstamped');
  } else {
    // A guard tests for the good shape, never for absence: a present but
    // malformed file is refused as a sha, not passed through.
    notes.push(`deploy_sha unset (dist/BUILD_SHA is not a 40-hex sha: ${JSON.stringify(sha.slice(0, 64))})`);
  }

  if (input.appliedCount > 0) {
    settings.push([MIGRATE_RUN_STARTED_SETTING, input.runStartedAtIso]);
    notes.push(`migrate_run_started_at=${input.runStartedAtIso}`);
  } else {
    notes.push('migrate_run_started_at unset (no applied history: bootstrap database applies every file in one run)');
  }

  return { settings, notes };
}
