/**
 * B-MEASUREMENT-BUILD-STAMP (KD-284) P-8b — is this process THE SERVER? (Langston Step 4 gate B, condition C-1.)
 *
 * WHY: the counter trackers resolve their checkpoint folders from `process.cwd()` and fold them when they load. Any
 * other process that loads a tracker from the app folder — a `tsx` harness that imports the signal orchestrator, the
 * VTS runner, the strategy engine or the xStock eval cycle (14 import sites), or a test run — would otherwise merge
 * the server's segments and, past 60 s, write its own counts into the server's view. Only the server may write or
 * merge segments; every other process folds read-only.
 *
 * HOW: `server/server-process-marker.ts`, imported by `server/index.ts` before any module that loads a tracker, sets
 * a process-global flag. Nothing else sets it. It is NOT derived from the build sha: a legitimate server boot can carry
 * no build (the `process-boot-build-unknown:server` alarm), and a script carries none by construction.
 *
 * A TEST that needs the writer role sets the same flag inside `vi.hoisted`, before the tracker loads, and says so.
 */
const SERVER_PROCESS_FLAG = Symbol.for('dawntrader.process-role.server');

type Flagged = { [SERVER_PROCESS_FLAG]?: true };

/** Called once, by `server/server-process-marker.ts`. */
export function markServerProcess(): void {
  (globalThis as Flagged)[SERVER_PROCESS_FLAG] = true;
}

/** True only in the process that `server/index.ts` started. */
export function isServerProcess(): boolean {
  return (globalThis as Flagged)[SERVER_PROCESS_FLAG] === true;
}

/** The flag's key, for a test that must take the server role before a tracker loads (see the header). */
export const SERVER_PROCESS_FLAG_KEY = 'dawntrader.process-role.server';
