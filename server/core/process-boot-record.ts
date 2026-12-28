/**
 * B-MEASUREMENT-BUILD-STAMP P-6 (pre-audit A-2.1, A-2.3; P-3's "writes a process_boots row").
 *
 * THE ONE WRITER OF `process_boots`: one row per process boot, mapping the boot id every measured record carries
 * (`writer_boot_id`) to the build, pid and start time of the process that wrote it. Without this row a stamped record
 * names a boot nothing can resolve, so the stamp would be present and useless.
 *
 *  - the server writes kind `server` once, at startup (`server/index.ts`, after the database is reachable);
 *  - a script that writes a population table writes kind `script:<name>` with `dirty`, from its own entry.
 *
 * The boot id is `process-identity.ts`'s, for both: `script-identity.ts` reuses it (P-6), so a writer module shared by
 * the server and a script stamps the one id its process has a row for.
 *
 * POSTURE: fail-open and visible, never throws. A failed write never stops the process. It logs one error line and
 * raises one warning alert keyed by the boot id. The server then retries every RETRY_MS until the row lands, and the
 * landing resolves that alert itself (actor `process-boot-record`). A script does not retry, since it is about to exit;
 * its alert stands until a human records the gap. `ON CONFLICT (boot_id) DO NOTHING` makes a retry after a write that
 * did land (an ambiguous failure) harmless.
 */
import { bootId, buildSha, pid, processStartedAt } from './process-identity.js';
import type { ScriptIdentity } from './script-identity.js';

export interface ProcessBootRow {
  readonly bootId: string;
  readonly buildSha: string | null;
  readonly pid: number;
  readonly processStartedAt: string;
  readonly kind: 'server' | `script:${string}`;
  /** Scripts only (the table's process_boots_dirty_for_scripts check); null for the server. */
  readonly dirty: boolean | null;
}

/** The canonical machine actor that resolves this module's own failure row (ALERT_ACTORS). */
export const PROCESS_BOOT_RECORD_ACTOR = 'process-boot-record';
/** A retry period, not a behavioural knob: how often the server re-tries a boot row that did not land. */
export const PROCESS_BOOT_RETRY_MS = 60_000;

const TAG = '[B-MEASUREMENT-BUILD-STAMP][process_boots]';

export function serverBootRow(): ProcessBootRow {
  return { bootId, buildSha, pid, processStartedAt, kind: 'server', dirty: null };
}

export function scriptBootRow(id: ScriptIdentity): ProcessBootRow {
  return { bootId: id.bootId, buildSha: id.buildSha, pid: id.pid, processStartedAt: id.processStartedAt, kind: id.kind, dirty: id.dirty };
}

/** The one INSERT, shared by the default writer and `recordProcessBootOn`. First write wins: one row per boot. */
const BOOT_INSERT_SQL =
  'INSERT INTO process_boots (boot_id, build_sha, pid, process_started_at, kind, dirty) ' +
  'VALUES ($1::uuid, $2, $3, $4::timestamptz, $5, $6) ON CONFLICT (boot_id) DO NOTHING';
const bootInsertParams = (row: ProcessBootRow) =>
  [row.bootId, row.buildSha, row.pid, row.processStartedAt, row.kind, row.dirty];

/**
 * P-6: write a script's boot row on the caller's own client, inside the caller's transaction, immediately before the
 * stamped insert it belongs to. Used by writers that REFUSE rather than write without identity (the archive-evidence
 * writer): a failure throws, the caller's transaction rolls back, and no stamped row exists without its boot row.
 * Deliberately not memoized: a rolled-back transaction takes the boot row with it, so a cache would leave the next
 * stamped row pointing at a boot that was never committed. The insert is idempotent and these writes are rare.
 */
export async function recordProcessBootOn(
  client: { query: (text: string, params?: unknown[]) => Promise<unknown> },
  row: ProcessBootRow,
): Promise<void> {
  await client.query(BOOT_INSERT_SQL, bootInsertParams(row));
}

export function failureAlertKey(row: ProcessBootRow): string {
  return `process-boot-record-failed:${row.bootId}`;
}

/**
 * One key for the whole server, not per boot: a server running with no build identity raises it, and the next server
 * boot that HAS a build resolves it. Every record such a process writes still names its boot (the boot id is always
 * present); only the build behind that boot is unknown, and its process_boots row says so with build_sha NULL.
 */
export const BUILD_UNKNOWN_ALERT_KEY = 'process-boot-build-unknown:server';

interface AlertArgs {
  triggers_at: Date;
  category: string;
  severity: 'warning';
  title: string;
  body: string;
  dedupe_key: string;
  metadata: Record<string, unknown>;
}

export interface ProcessBootDeps {
  insert: (row: ProcessBootRow) => Promise<void>;
  addAlert: (a: AlertArgs) => Promise<unknown>;
  resolveAlert: (dedupeKey: string, evidence: string) => Promise<string[]>;
  // A one-shot retry timer. Not named `schedule`: the cron fence (b-cron-missed-catchup) counts every `.schedule(`
  // call in production code as a cron schedule.
  retryAfter: (fn: () => void, ms: number) => void;
  log: (line: string) => void;
  error: (line: string) => void;
  retryMs: number;
}

const defaultDeps: ProcessBootDeps = {
  // Imported lazily: the identity modules are imported by files that several tests load without a database.
  insert: async (row) => {
    const { pool } = await import('../db.js');
    await pool.query(BOOT_INSERT_SQL, bootInsertParams(row));
  },
  addAlert: async (a) => (await import('../services/system-alerts.js')).addAlert(a),
  resolveAlert: async (dedupeKey, evidence) =>
    (await import('../services/system-alerts.js')).resolveAlertsByDedupeKey(dedupeKey, PROCESS_BOOT_RECORD_ACTOR, evidence, 'engine'),
  retryAfter: (fn, ms) => { const t = setTimeout(fn, ms); t.unref?.(); },
  log: (line) => console.log(line),
  error: (line) => console.error(line),
  retryMs: PROCESS_BOOT_RETRY_MS,
};

let testDeps: Partial<ProcessBootDeps> | null = null;
/** Test seam: replace any of the dependencies; null restores the real ones. */
export function _setProcessBootDepsForTests(deps: Partial<ProcessBootDeps> | null): void {
  testDeps = deps;
}

function errText(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function describe(row: ProcessBootRow): string {
  return `boot_id=${row.bootId} kind=${row.kind} build_sha=${row.buildSha ?? 'null'} pid=${row.pid}` +
    (row.dirty === null ? '' : ` dirty=${row.dirty}`);
}

export type ProcessBootResult = 'written' | 'retrying' | 'failed';

/**
 * Server only: raise, or clear, the build-unknown alert for this boot. Never throws. Scripts do not call it: a script
 * without a build refuses through `scriptIdentity()` before it writes anything.
 */
export async function reportServerBuildIdentity(row: ProcessBootRow): Promise<void> {
  const deps: ProcessBootDeps = { ...defaultDeps, ...(testDeps ?? {}) };
  try {
    if (row.buildSha !== null) {
      const ids = await deps.resolveAlert(BUILD_UNKNOWN_ALERT_KEY, `server boot ${row.bootId} runs build ${row.buildSha}`);
      if (ids.length > 0) deps.log(`${TAG} build-unknown alert resolved by boot ${row.bootId}: ${ids.length} row(s)`);
      return;
    }
    deps.error(`${TAG} this server is running with NO build identity: ${describe(row)}`);
    await deps.addAlert({
      triggers_at: new Date(),
      category: 'health_check',
      severity: 'warning',
      title: `Server running with no build identity — boot ${row.bootId.slice(0, 8)}`,
      body: 'The running bundle carries no valid build sha, so every record this process writes names a boot whose build is ' +
        'unknown (its process_boots row has build_sha NULL). Studies that split by build cannot place these records. ' +
        'The cause is the build step, not the database. The next server boot that carries a build resolves this alert.',
      dedupe_key: BUILD_UNKNOWN_ALERT_KEY,
      metadata: { batch: 'B-MEASUREMENT-BUILD-STAMP', decision: 'KD-284', boot_id: row.bootId, pid: row.pid, process_started_at: row.processStartedAt },
    });
  } catch (e) {
    deps.error(`${TAG} build-identity report failed: ${describe(row)} error=${errText(e)}`);
  }
}

/**
 * Write this boot's row. Never throws. `retry` (the server) keeps trying every `retryMs` until the row lands and
 * resolves the failure alert when it does; without it (a script) one failure is final and the alert stands.
 */
export async function recordProcessBoot(row: ProcessBootRow, opts: { retry: boolean }): Promise<ProcessBootResult> {
  const deps: ProcessBootDeps = { ...defaultDeps, ...(testDeps ?? {}) };
  try {
    await deps.insert(row);
    deps.log(`${TAG} boot row written: ${describe(row)}`);
    return 'written';
  } catch (e) {
    const why = errText(e);
    deps.error(`${TAG} boot row NOT written: ${describe(row)} error=${why}` +
      (opts.retry ? ` — retrying every ${deps.retryMs} ms` : ' — a script does not retry; the alert stands'));
    try {
      await deps.addAlert({
        triggers_at: new Date(),
        category: 'health_check',
        severity: 'warning',
        title: `Boot record not written — ${row.kind} boot ${row.bootId.slice(0, 8)}`,
        body: `This ${row.kind === 'server' ? 'server process' : `script (${row.kind})`} could not write its process_boots row: ${why}. ` +
          `Every record it writes still carries writer_boot_id ${row.bootId}, but until the row lands that id names no build, ` +
          `so a study joining on it sees these records as unresolved, not as another build's. ` +
          (opts.retry
            ? 'The server retries every minute and resolves this alert itself when the row lands.'
            : 'A script does not retry. This alert carries the row (metadata); resolve it by hand with evidence once the gap is recorded.') +
          ' The key is per boot by design (each boot is its own missing row), so a process that keeps restarting while the database '+
          'refuses the write raises one of these per restart.',
        dedupe_key: failureAlertKey(row),
        metadata: {
          batch: 'B-MEASUREMENT-BUILD-STAMP', decision: 'KD-284', boot_id: row.bootId, kind: row.kind,
          build_sha: row.buildSha, pid: row.pid, process_started_at: row.processStartedAt, dirty: row.dirty, error: why,
        },
      });
    } catch (alertErr) {
      deps.error(`${TAG} the failure alert itself failed: ${describe(row)} error=${errText(alertErr)}`);
    }
    if (!opts.retry) return 'failed';
    deps.retryAfter(() => { void retryUntilWritten(row, deps, 1); }, deps.retryMs);
    return 'retrying';
  }
}

async function retryUntilWritten(row: ProcessBootRow, deps: ProcessBootDeps, attempt: number): Promise<void> {
  try {
    await deps.insert(row);
  } catch (e) {
    deps.error(`${TAG} boot row retry ${attempt} failed: ${describe(row)} error=${errText(e)}`);
    deps.retryAfter(() => { void retryUntilWritten(row, deps, attempt + 1); }, deps.retryMs);
    return;
  }
  deps.log(`${TAG} boot row written on retry ${attempt}: ${describe(row)}`);
  try {
    const ids = await deps.resolveAlert(failureAlertKey(row), `process_boots row ${row.bootId} written on retry ${attempt}`);
    deps.log(`${TAG} failure alert resolved: ${ids.length} row(s)`);
  } catch (e) {
    deps.error(`${TAG} the row landed but resolving its failure alert failed: ${describe(row)} error=${errText(e)}`);
  }
}
