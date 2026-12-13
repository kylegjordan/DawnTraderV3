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
 * form as `cron-occurrence-runner.ts` `withJobLock`. It is held on a dedicated connection, not the app pool, so a
 * long run does not hold one of the pool's ten slots, and the pool's 25 s statement bound does not apply to the
 * lock connection (it runs only the lock and unlock statements). The lock is released when the connection closes,
 * so a crashed process cannot leave it held.
 */

import pg from 'pg';

export const REPLAY_LOCK_KEY = 'b_vts_replay_gaps.replay';

export type ReplayLockResult<T> = { acquired: false } | { acquired: true; value: T };

export interface ReplayLockClient {
  connect(): Promise<unknown>;
  query<R extends pg.QueryResultRow = any>(text: string, values?: unknown[]): Promise<{ rows: R[] }>;
  end(): Promise<void>;
}

export function createReplayLockClient(): ReplayLockClient {
  return new pg.Client({
    connectionString: process.env.DATABASE_URL,
    keepAlive: true,
    application_name: 'dawntrader_replay_lock',
  });
}

/**
 * Run `work` while holding the replay lock. Returns `{ acquired: false }` without running it when another
 * process holds the lock. An unlock that does not return true is an error and is thrown after `work` finishes.
 */
export async function withReplayLock<T>(
  holder: string,
  work: () => Promise<T>,
  createClient: () => ReplayLockClient = createReplayLockClient,
): Promise<ReplayLockResult<T>> {
  const client = createClient();
  await client.connect();
  let acquired = false;
  let workError: unknown;
  let value: T | undefined;
  try {
    const lock = await client.query<{ acquired: boolean }>(
      'SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS acquired',
      [REPLAY_LOCK_KEY],
    );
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
    await client.end().catch((err) => console.error(`[REPLAY-LOCK][CLOSE_FAIL] holder=${holder}:`, err));
    if (workError !== undefined) throw workError;
    if (releaseError) throw releaseError;
  }
  return { acquired: true, value: value as T };
}
