/**
 * B-MEASUREMENT-BUILD-STAMP (KD-284) P-8a — the synchronous checkpoint flushes the clean shutdown runs immediately
 * before `process.exit` (pre-audit A-3.2, A-3.3).
 *
 * WHY A REGISTRY: neither counter tracker is imported by `index.ts` (the active funnel loads through the dynamic
 * import of `rtb-refresh-service`, guard-eval through `routes.ts`), and importing one at shutdown would add an
 * `await` between the flush and the exit. So each tracker registers its own synchronous flush when it loads, and
 * `index.ts` imports only this module, statically. Load order does not change, and a tracker that never loaded has
 * nothing to flush.
 *
 * WHY IMMEDIATELY BEFORE EXIT: counts keep arriving until exit (the orchestrator's interval, the engine's intervals,
 * in-flight HTTP requests; A-3.2). A synchronous write with no `await` between it and `process.exit` saves every
 * count recorded up to the exit.
 *
 * NEVER THROWS: each flush is caught and logged with its error, so a failed write cannot stop `process.exit` and
 * leave the process hanging until PM2's SIGKILL. A second signal runs the shutdown again; writing the same data
 * twice is harmless.
 *
 * WHAT IT CANNOT SAVE (A-3.3): SIGKILL after kill_timeout, the other `process.exit` calls (boot guards, the
 * unhandled-rejection backstop), a crash or an out-of-memory kill. On those paths up to 60 s of counts is lost,
 * as before.
 */

const _flushes = new Map<string, () => void>();

/** Register (or replace) a named synchronous flush. Called once by each tracker at its own load. */
export function registerShutdownFlush(name: string, flush: () => void): void {
  _flushes.set(name, flush);
}

/** Run every registered flush, synchronously, in registration order. Never throws. Returns the names that failed. */
export function flushCounterCheckpoints(log: (msg: string, err?: unknown) => void = (m, e) => console.error(m, e)): string[] {
  const failed: string[] = [];
  for (const [name, flush] of _flushes) {
    try {
      flush();
    } catch (err) {
      failed.push(name);
      try { log(`[shutdown-flush] ${name} checkpoint flush FAILED — up to 60 s of its counts are lost:`, err); } catch { /* never throw */ }
    }
  }
  return failed;
}

/** Test-only: the registered names. NOT called on any production path. */
export function _registeredFlushNamesForTest(): string[] { return [..._flushes.keys()]; }
