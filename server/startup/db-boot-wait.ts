/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-5 (#1260, objective 5) — BOOT WAITS FOR THE DATABASE INSTEAD OF CRASHING.
 *
 * Before this, a database outage at boot ended the process at one of several places (the B72 warm's rethrow, the
 * cron registration's job lock, the single-tenant check's `process.exit(1)`), or — at the engine resume — silently
 * left the paper session NOT resumed. PM2 then restarted the process into the same outage; ten restarts inside
 * 30 s each and PM2 gives up, leaving nothing running when the database comes back.
 *
 * Now the boot:
 *  1. WAITS before its first database read (`waitForDatabase`, called before the universe block in `server/index.ts`),
 *     probing `SELECT 1` with a backoff, raising ONE file alert once the wait passes `BOOT_WAIT_ALERT_AFTER_MS`, and
 *     resolving that alert as soon as the database answers.
 *  2. RETRIES each boot step that reads the database (`withBootRetry`) when — and ONLY when — it fails with a
 *     CONNECTION-CLASS error: it waits for the database again and re-runs the step. Any other error is rethrown
 *     unchanged, so a real defect (a missing settings row, a single-tenant violation) still stops the boot exactly as
 *     it did before.
 *
 * WHICH ERRORS ARE RETRIED (`isBootRetryableDbError`) — built on `classifyDbError` (db-pool-alerts.ts), the classifier
 * the reachability page already uses, so the two never disagree on what "the database is not answering" means:
 *   - retried: refused, connect timeout, terminated, acquire timeout; and the network codes ECONNREFUSED, ETIMEDOUT,
 *     EHOSTUNREACH, ENETUNREACH, EAI_AGAIN, ECONNRESET found in any layer of the cause chain or inside an
 *     `AggregateError` (the classifier walks only `.cause`, so a multi-address connect failure needs this second walk).
 *   - an authentication or TLS code ANYWHERE in that walk stops the boot, even next to a network code.
 *   - NOT retried: authentication (a retry loop of wrong passwords is how a Supabase ban is earned — #1259), TLS
 *     (a configuration fault, not an outage), ENOTFOUND (a wrong host name does not heal by waiting), and anything else.
 *
 * WHY AN UNBOUNDED WAIT IS SAFE: nothing listens until the boot finishes, and the out-of-process liveness watchdog
 * (server/scripts/staging-liveness-watchdog.mjs) only reports — it never restarts. Under PM2 a process that lives
 * 30 s or more is "stable" (`min_uptime`), so a long wait no longer burns the ten-restart budget.
 *
 * The constants below are OPERATIONAL WAITS (how often to knock on the door), not trading decisions.
 */
import { classifyDbError, ACTOR as DB_POOL_ACTOR, type DbErrorClass } from '../db-pool-alerts';

/** First pause between probes. */
export const BOOT_WAIT_INITIAL_MS = 2_000;
/** Longest pause between probes; the backoff doubles up to here and stays. */
export const BOOT_WAIT_MAX_MS = 30_000;
/** How long the boot waits before it raises its alert. A short blip at boot pages nobody. */
export const BOOT_WAIT_ALERT_AFTER_MS = 60_000;
/** The alert's dedupe key — one open row at most, however many restarts happen while the database is down. */
export const BOOT_WAIT_ALERT_KEY = 'db-boot-wait';

const RETRYABLE_CLASSES: ReadonlySet<DbErrorClass> = new Set<DbErrorClass>(['refused', 'connect_timeout', 'terminated', 'acquire_timeout']);
const NEVER_RETRY_CLASSES: ReadonlySet<DbErrorClass> = new Set<DbErrorClass>(['authentication', 'tls']);
// ECONNREFUSED and ETIMEDOUT are here as well as in the classifier because `classifyDbError` walks only the `.cause`
// chain: a multi-address connect (Node's happy-eyeballs) reports its per-address failures inside an AggregateError's
// `.errors`, which only `collectCodes` reaches.
const TRANSIENT_NETWORK_CODES: ReadonlySet<string> = new Set(['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN', 'ECONNRESET']);
/** Codes that stop the boot wherever they sit — inside an AggregateError the classifier cannot see them. */
const isNeverRetryCode = (c: string): boolean => c === '28P01' || c === '28000' || c.startsWith('ERR_TLS_') || c.startsWith('ERR_SSL_') || /CERT|SSL/.test(c);

/** Every error code in `err`, its `.cause` chain and any `AggregateError.errors` — bounded and cycle-guarded. */
function collectCodes(err: unknown): string[] {
  const codes: string[] = [];
  const seen = new Set<unknown>();
  const stack: unknown[] = [err];
  while (stack.length > 0 && seen.size < 20) {
    const cur = stack.pop();
    if (cur === undefined || cur === null || typeof cur !== 'object' || seen.has(cur)) continue;
    seen.add(cur);
    const o = cur as { code?: unknown; cause?: unknown; errors?: unknown };
    if (o.code !== undefined && o.code !== null) codes.push(String(o.code));
    if (o.cause !== undefined) stack.push(o.cause);
    if (Array.isArray(o.errors)) for (const inner of o.errors) stack.push(inner);
  }
  return codes;
}

/** PURE. True only when `err` means "the database is not answering right now" — see the header for the list. */
export function isBootRetryableDbError(err: unknown): boolean {
  const { cls } = classifyDbError(err);
  if (NEVER_RETRY_CLASSES.has(cls)) return false;
  const codes = collectCodes(err);
  if (codes.some(isNeverRetryCode)) return false;
  if (RETRYABLE_CLASSES.has(cls)) return true;
  return codes.some((c) => TRANSIENT_NETWORK_CODES.has(c));
}

/** PURE. The pause before probe `attempt` (0-based): 2 s, 4 s, 8 s, 16 s, then 30 s forever. */
export function bootWaitDelayMs(attempt: number): number {
  return Math.min(BOOT_WAIT_INITIAL_MS * 2 ** Math.max(0, attempt), BOOT_WAIT_MAX_MS);
}

export interface BootWaitDeps {
  /** One `SELECT 1`; resolves when the database answers, rejects with the driver's error when it does not. */
  probe: () => Promise<void>;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
  /** Raise the file alert (deduped on BOOT_WAIT_ALERT_KEY). Must not throw; a failure is the caller's to log. */
  raise: (o: { title: string; body: string; metadata: Record<string, unknown> }) => Promise<void>;
  /** Resolve any open BOOT_WAIT_ALERT_KEY row. Must not throw. */
  clear: () => Promise<void>;
  log: (line: string) => void;
}

/**
 * Probe until the database answers. Retries ONLY connection-class failures; any other probe error is rethrown, so a
 * wrong password or a TLS fault stops the boot at once instead of being retried. On success, resolves any open
 * boot-wait alert (including one a previous process raised before it was restarted).
 */
export async function waitForDatabase(step: string, deps: BootWaitDeps): Promise<void> {
  const started = deps.now();
  let attempt = 0;
  let raised = false;
  for (;;) {
    try {
      await deps.probe();
      if (attempt > 0) deps.log(`[B-DB-UNREACHABLE-POSTURE][BOOT_WAIT] database answering again before "${step}" after ${Math.round((deps.now() - started) / 1000)} s and ${attempt} failed probe(s)`);
      await deps.clear();
      return;
    } catch (err) {
      if (!isBootRetryableDbError(err)) throw err;
      const e = classifyDbError(err);
      const delay = bootWaitDelayMs(attempt);
      attempt++;
      const waitedMs = deps.now() - started;
      deps.log(`[B-DB-UNREACHABLE-POSTURE][BOOT_WAIT] database not answering before "${step}" (class ${e.cls}${e.code ? `, code ${e.code}` : ''}; probe ${attempt}, waited ${Math.round(waitedMs / 1000)} s) — next probe in ${delay / 1000} s; the boot has not finished and no page is served yet`);
      if (!raised && waitedMs >= BOOT_WAIT_ALERT_AFTER_MS) {
        raised = true;
        await deps.raise({
          title: 'DawnTrader is waiting for the database to start',
          body: `The app is starting up and cannot reach the database, so it is waiting rather than crashing. It has waited `
            + `${Math.round(waitedMs / 1000)} s before the boot step "${step}" (class ${e.cls}${e.code ? `, code ${e.code}` : ''}: ${e.text}). `
            + `The boot has not finished and no page is served until the database answers; the boot then continues on its own and `
            + `this alert resolves itself. A wrong password or a certificate fault is NOT waited on — those stop the boot.`,
          metadata: { source: 'db-boot-wait', step, cls: e.cls, code: e.code, first_probe_at: new Date(started).toISOString(), batch: 'B-DB-UNREACHABLE-POSTURE', issue: '#1260' },
        });
      }
      await deps.sleep(delay);
    }
  }
}

/**
 * Run one boot step that reads the database. A CONNECTION-CLASS failure pauses (backoff), waits for the database
 * again and re-runs the step; any other failure is rethrown unchanged, so the step's existing handling — an exit, a
 * logged catch — still applies to real defects. Returns the step's own result.
 */
export async function withBootRetry<T>(step: string, fn: () => Promise<T>, deps: BootWaitDeps): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      if (!isBootRetryableDbError(err)) throw err;
      const e = classifyDbError(err);
      const delay = bootWaitDelayMs(attempt);
      attempt++;
      deps.log(`[B-DB-UNREACHABLE-POSTURE][BOOT_RETRY] boot step "${step}" lost the database (class ${e.cls}${e.code ? `, code ${e.code}` : ''}; attempt ${attempt}) — waiting, then re-running it`);
      // The pause comes first: if the probe answers while the step keeps failing (a full pool, say), the step is
      // still re-run at the backoff pace, never in a tight loop.
      await deps.sleep(delay);
      await waitForDatabase(step, deps);
    }
  }
}

/** The production dependencies: the main pool's `SELECT 1` and the file-based alert queue (no database needed). */
export async function productionBootWaitDeps(): Promise<BootWaitDeps> {
  const { pool } = await import('../db');
  const EVIDENCE = '#1260';
  return {
    probe: async () => { await pool.query('SELECT 1'); },
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
    raise: async (o) => {
      try {
        const sa = await import('../services/system-alerts');
        await sa.addAlert({ triggers_at: new Date(), category: 'health_check', severity: 'critical', title: o.title, body: o.body,
          dedupe_key: BOOT_WAIT_ALERT_KEY, metadata: o.metadata });
      } catch (err) {
        console.error('[B-DB-UNREACHABLE-POSTURE][BOOT_WAIT] could not raise the boot-wait alert:', err);
      }
    },
    clear: async () => {
      try {
        const sa = await import('../services/system-alerts');
        await sa.resolveAlertsByDedupeKey(BOOT_WAIT_ALERT_KEY, DB_POOL_ACTOR, EVIDENCE, 'engine'); // no open row = no-op
      } catch (err) {
        console.error('[B-DB-UNREACHABLE-POSTURE][BOOT_WAIT] could not resolve the boot-wait alert:', err);
      }
    },
    log: (line) => console.warn(line),
  };
}
