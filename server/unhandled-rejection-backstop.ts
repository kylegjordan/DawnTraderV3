/**
 * B-DB-UNREACHABLE-POSTURE PL-6 (#1260, objective 6) — THE PROCESS-LEVEL BACKSTOP FOR AN UNHANDLED REJECTION.
 *
 * Before this there was no `unhandledRejection` handler anywhere in `server/` or `shared/` (pre-audit §8). On Node 20 a
 * rejection nobody catches ends the process, PM2 restarts it, and the only trace is one line in the error log —
 * the B83 silent-fail pattern `MULTI_ASSET_VTS_EXPANSION_PLAN.md` §10d.4 point 1 asked to promote to alert grade.
 *
 * Now: every unhandled rejection is logged on the `[CRIT][UNHANDLED]` channel, counted, and raises ONE critical alert
 * in the staging alert queue (dedupe key `unhandled-rejection`: while that row is open a repeat only counts and logs;
 * once it is resolved the next rejection opens a new one). Alert writes are throttled so a burst cannot hammer the
 * queue file's lock.
 *
 * ⚠️ BEHAVIOUR CHANGE, stated for Step-4 review: with a handler installed the process NO LONGER EXITS on an unhandled
 * rejection (the Node default). The loops this batch wraps (PL-6) are the known sources; this catches the rest so a
 * database outage cannot turn one missed catch into a restart loop. `uncaughtException` (a synchronous throw) is NOT
 * handled here and still ends the process.
 */

export const UNHANDLED_REJECTION_DEDUPE_KEY = 'unhandled-rejection';
export const UNHANDLED_REJECTION_ALERT_MIN_INTERVAL_MS = 60_000;

export interface BackstopAlert {
  severity: 'critical';
  title: string;
  body: string;
  dedupe_key: string;
  metadata: Record<string, unknown>;
}

export interface BackstopDeps {
  addAlert: (alert: BackstopAlert) => Promise<unknown>;
  log: (line: string) => void;
  now: () => number;
}

export interface BackstopState {
  count: number;
  firstAtMs: number | null;
  lastAtMs: number | null;
  lastAlertAtMs: number | null;
}

/** PURE text of one rejection reason, bounded so a huge object cannot flood the log or the alert body. */
export function describeRejection(reason: unknown): string {
  let text: string;
  if (reason instanceof Error) text = reason.stack ?? `${reason.name}: ${reason.message}`;
  else if (typeof reason === 'string') text = reason;
  else {
    try { text = JSON.stringify(reason) ?? String(reason); } catch { text = String(reason); }
  }
  return text.length > 2000 ? `${text.slice(0, 2000)}… (truncated)` : text;
}

/**
 * The handler, with its dependencies passed in so it is testable without a process. Never throws: a failed alert
 * write is logged and dropped (throwing from here would itself be an unhandled rejection).
 */
export function createUnhandledRejectionHandler(deps: BackstopDeps): { handle: (reason: unknown) => Promise<void>; state: BackstopState } {
  const state: BackstopState = { count: 0, firstAtMs: null, lastAtMs: null, lastAlertAtMs: null };
  const handle = async (reason: unknown): Promise<void> => {
    const now = deps.now();
    state.count += 1;
    state.firstAtMs ??= now;
    state.lastAtMs = now;
    const text = describeRejection(reason);
    deps.log(`[CRIT][UNHANDLED] unhandled promise rejection #${state.count} (process kept running): ${text}`);
    if (state.lastAlertAtMs !== null && now - state.lastAlertAtMs < UNHANDLED_REJECTION_ALERT_MIN_INTERVAL_MS) return;
    state.lastAlertAtMs = now;
    try {
      await deps.addAlert({
        severity: 'critical',
        title: 'An unhandled promise rejection reached the process backstop',
        body: `${state.count} unhandled rejection(s) since this process started; the latest is below. The process kept `
          + `running. Find the promise that has no catch and give it one. Latest: ${text}`,
        dedupe_key: UNHANDLED_REJECTION_DEDUPE_KEY,
        metadata: {
          source: 'unhandled-rejection-backstop',
          count: state.count,
          first_at: new Date(state.firstAtMs).toISOString(),
          last_at: new Date(now).toISOString(),
        },
      });
    } catch (err) {
      deps.log(`[CRIT][UNHANDLED] the alert for unhandled rejection #${state.count} could not be written: ${describeRejection(err)}`);
    }
  };
  return { handle, state };
}

let installed: { state: BackstopState } | null = null;

/** Install once per process. Returns the live counter (for a health read). */
export function installUnhandledRejectionBackstop(): { state: BackstopState } {
  if (installed) return installed;
  const { handle, state } = createUnhandledRejectionHandler({
    addAlert: async (a) => {
      const sa = await import('./services/system-alerts');
      return sa.addAlert({ triggers_at: new Date(), category: 'breakage', ...a });
    },
    log: (line) => console.error(line),
    now: () => Date.now(),
  });
  process.on('unhandledRejection', (reason) => { void handle(reason); });
  installed = { state };
  return installed;
}

/**
 * Langston Step-4 Gate D flag 1 — THE BOOT FUNCTION'S OWN FAILURE PATH.
 *
 * The boot in `server/index.ts` is one async function called without a `.catch`. Before the backstop above existed, a
 * throw from any of its unguarded awaits became an unhandled rejection and Node ended the process, so PM2 restarted it.
 * With the backstop installed that rejection would be logged and the process KEPT — alive, with `server.listen` never
 * reached, and PM2 would never restart it. So the boot carries this terminal catch instead: log, raise one critical
 * alert, and exit with code 1, which keeps the boot path fail-loud and lets PM2 retry it exactly as before. The
 * backstop then covers only what it was meant to cover — rejections from the loops that run after boot.
 */
export const BOOT_FAILURE_DEDUPE_KEY = 'boot-aborted';
/** The longest the alert write may hold the exit; a stuck queue-file lock must not keep a failed boot alive. */
export const BOOT_FAILURE_ALERT_TIMEOUT_MS = 5_000;

export interface BootFailureDeps {
  addAlert: (alert: BackstopAlert) => Promise<unknown>;
  log: (line: string) => void;
  exit: (code: number) => void;
  /** Resolves after `ms`; injected so a test does not wait. */
  wait: (ms: number) => Promise<void>;
}

/** Log, alert (bounded by BOOT_FAILURE_ALERT_TIMEOUT_MS), then exit(1) — the exit runs whatever the alert does. */
export async function reportBootFailureAndExit(err: unknown, deps: BootFailureDeps): Promise<void> {
  const text = describeRejection(err);
  try {
    deps.log(`[CRIT][BOOT] the boot failed and the process will exit for PM2 to restart it: ${text}`);
    const write = deps.addAlert({
      severity: 'critical',
      title: 'DawnTrader failed to boot and exited',
      body: `A step of the boot threw an error nothing handled, so the process exited with code 1 for PM2 to restart it. `
        + `If this repeats, PM2 stops restarting after its restart limit and the app stays down. Error: ${text}`,
      dedupe_key: BOOT_FAILURE_DEDUPE_KEY,
      metadata: { source: 'boot-failure-catch', batch: 'B-DB-UNREACHABLE-POSTURE', issue: '#1260' },
    }).then(() => 'written' as const, (alertErr: unknown) => {
      deps.log(`[CRIT][BOOT] the boot-failure alert could not be written: ${describeRejection(alertErr)}`);
      return 'failed' as const;
    });
    const outcome = await Promise.race([write, deps.wait(BOOT_FAILURE_ALERT_TIMEOUT_MS).then(() => 'timeout' as const)]);
    if (outcome === 'timeout') deps.log(`[CRIT][BOOT] the boot-failure alert did not finish within ${BOOT_FAILURE_ALERT_TIMEOUT_MS} ms; exiting anyway`);
  } finally {
    deps.exit(1);
  }
}

/** The production terminal catch for the boot function in `server/index.ts`. */
export function handleBootFailure(err: unknown): void {
  void reportBootFailureAndExit(err, {
    addAlert: async (a) => {
      const sa = await import('./services/system-alerts');
      return sa.addAlert({ triggers_at: new Date(), category: 'breakage', ...a });
    },
    log: (line) => console.error(line),
    exit: (code) => process.exit(code),
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  });
}
