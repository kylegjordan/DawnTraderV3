/**
 * One lock for every writer of VTS replay outcomes (B-VTS-REPLAY-GAPS P-3.2, #1265).
 *
 * Three processes write `regime_factor_alternates.replay_outcome` for VTS rows: the nightly cron
 * (`server/scripts/replay-ablation.ts`), the one-off re-score (`server/scripts/replay-rescore.ts`) and the
 * factor backtest drain (`scripts/b-new-33-factor-backtest.ts`). Run together, two of them can read the same
 * pending rows and race to stamp them. Each takes this lock first; a second process is REFUSED (never queued)
 * and exits non-zero, so a refusal is visible in the cron log and the caller's exit status.
 *
 * Mechanism: a session-level Postgres advisory lock (`pg_try_advisory_lock(hashtextextended(key, 0))`), the same
 * form and the same connection source as `cron-occurrence-runner.ts` `withJobLock`: one connection checked out of
 * the process's own shared pool (`server/db.ts`) and held for the run. No new database login is opened, so the
 * B-DB-HELPER-RETIRE connection register needs no new entry. Each writer is its own process with its own pool of
 * ten, so the lock holds one of that process's slots, never one of the app's. The pool's 25 s statement bound
 * applies only to the lock and unlock statements, which return at once. The lock is released when the session
 * ends: if the unlock fails, the connection is destroyed rather than returned to the pool, and a crashed process
 * closes it with everything else.
 */

import type pg from 'pg';
import { pool } from '../db.js';

export const REPLAY_LOCK_KEY = 'b_vts_replay_gaps.replay';

export type ReplayLockResult<T> = { acquired: false } | { acquired: true; value: T };

export interface ReplayLockClient {
  query<R extends pg.QueryResultRow = any>(text: string, values?: unknown[]): Promise<{ rows: R[] }>;
  /** Return the connection to the pool; passing an error destroys it instead, which ends the session and its lock. */
  release(err?: Error): void;
}

export async function checkoutReplayLockClient(): Promise<ReplayLockClient> {
  return pool.connect();
}

/**
 * Run `work` while holding the replay lock. Returns `{ acquired: false }` without running it when another
 * process holds the lock. An unlock that does not return true is an error and is thrown after `work` finishes.
 */
export async function withReplayLock<T>(
  holder: string,
  work: () => Promise<T>,
  createClient: () => Promise<ReplayLockClient> = checkoutReplayLockClient,
): Promise<ReplayLockResult<T>> {
  const client = await createClient();
  let acquired = false;
  let lockError: Error | undefined;
  let workError: unknown;
  let value: T | undefined;
  try {
    const lock = await client
      .query<{ acquired: boolean }>('SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS acquired', [REPLAY_LOCK_KEY])
      .catch((err) => {
        lockError = err instanceof Error ? err : new Error(String(err));
        throw lockError;
      });
    acquired = lock.rows[0]?.acquired === true;
    if (!acquired) {
      console.error(`[REPLAY-LOCK][REFUSED] holder=${holder}: another replay writer holds ${REPLAY_LOCK_KEY}`);
      return { acquired: false };
    }
    try {
      value = await work();
    } catch (err) {
      workError = err;
    }
  } finally {
    let releaseError: Error | undefined;
    if (acquired) {
      try {
        const unlock = await client.query<{ released: boolean }>(
          'SELECT pg_advisory_unlock(hashtextextended($1, 0)) AS released',
          [REPLAY_LOCK_KEY],
        );
        if (unlock.rows[0]?.released !== true) throw new Error('advisory unlock returned false');
      } catch (err) {
        console.error(`[REPLAY-LOCK][UNLOCK_FAIL] holder=${holder}:`, err);
        releaseError = err instanceof Error ? err : new Error(String(err));
      }
    }
    // A failed lock or unlock statement leaves the session's lock state unknown: destroy the connection.
    client.release(releaseError ?? lockError);
    if (workError !== undefined) throw workError;
    if (releaseError) throw releaseError;
  }
  return { acquired: true, value: value as T };
}
