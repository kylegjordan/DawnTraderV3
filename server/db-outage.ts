/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-0 (#1260) — THE ONE OUTAGE PREDICATE.
 *
 * Every outage posture in this batch (the boot wait PL-5, the stale-settings refusal PL-1, the outage exit watch PL-2,
 * the TEC arm PL-3, the restart copy PL-4, the loop guards PL-6) asks ONE question — "is the database not answering?"
 * — and answers it HERE, so no two of them can disagree about what an outage is.
 *
 * An outage is EITHER:
 *   (a) THE ERROR ARM — a database call failed with a CONNECTION-CLASS error (`isDbConnectionClassError`): refused,
 *       connect timeout (socket or pool), terminated, acquire timeout, or one of the transient network codes in any
 *       layer of the cause chain or inside an `AggregateError`. An authentication or TLS code ANYWHERE in that walk
 *       makes it NOT an outage: a wrong password or a certificate fault does not heal by waiting, and retrying a wrong
 *       password is how a Supabase ban is earned (#1259). ENOTFOUND (a wrong host name) is not an outage either.
 *   (b) THE PROBE ARM — the reachability probe (`db-reachability-probe.ts`, `lastProbe`) reported `ok:false` on a beat
 *       that STARTED within `DB_OUTAGE_PROBE_FRESH_MS` of now.
 *
 * ⚠️ LIMIT, stated: the probe exists only once the health monitor has started (after the boot finishes) and not at all
 * when `ENGINE_HEALTH_MONITOR_ENABLED=false`, and `lastProbe()` is null until its first beat. So the ERROR arm is the
 * primary one; the probe arm only widens the predicate to callers that are not holding an error themselves.
 *
 * ⚠️ TWO MORE LIMITS, stated (Langston Step-4 Gate A):
 *   (a) THE 15 s WINDOW IS COUPLED TO THE POOL'S CONNECT TIMEOUT. A failing probe beat ends at the pool's
 *       `connectionTimeoutMillis` (10 s, `server/db.ts` pool config). Raise that past `DB_OUTAGE_PROBE_FRESH_MS` and a
 *       beat can fail after its own window has closed, so the probe arm goes quiet during a real outage. Change the
 *       two together.
 *   (b) A DATABASE THAT ACCEPTS CONNECTIONS AND THEN ANSWERS NOTHING IS NOT AN OUTAGE HERE. It surfaces as the
 *       server's `statement_timeout` (25 s) or the client's `query_timeout` (30 s), and neither is an outage class:
 *       a slow query is not a down database, and treating it as one would pause trading on every heavy read.
 *
 * Built on `classifyDbError` (db-pool-alerts.ts), the classifier the reachability page already uses, so the page and
 * this predicate never disagree on a class.
 *
 * The window is a code constant, not a database setting, on purpose: it decides what counts as the database being
 * down, so it cannot be read from the database.
 */
import { classifyDbError, type DbErrorClass } from './db-pool-alerts';
import { lastProbe, type ProbeResult } from './db-reachability-probe';

/** A failed probe beat counts as a live outage for this long after the beat started. */
export const DB_OUTAGE_PROBE_FRESH_MS = 15_000;

const OUTAGE_CLASSES: ReadonlySet<DbErrorClass> = new Set<DbErrorClass>(['refused', 'connect_timeout', 'terminated', 'acquire_timeout']);
const NEVER_OUTAGE_CLASSES: ReadonlySet<DbErrorClass> = new Set<DbErrorClass>(['authentication', 'tls']);
// ECONNREFUSED and ETIMEDOUT are here as well as in the classifier because `classifyDbError` walks only the `.cause`
// chain: a multi-address connect (Node's happy-eyeballs) reports its per-address failures inside an AggregateError's
// `.errors`, which only `collectCodes` reaches.
const TRANSIENT_NETWORK_CODES: ReadonlySet<string> = new Set(['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN', 'ECONNRESET']);
/** Codes that rule out an outage wherever they sit — inside an AggregateError the classifier cannot see them. */
const isNeverOutageCode = (c: string): boolean => c === '28P01' || c === '28000' || c.startsWith('ERR_TLS_') || c.startsWith('ERR_SSL_') || /CERT|SSL/.test(c);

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

/** PURE. The error arm: true only when `err` means "the database is not answering right now" (see the header). */
export function isDbConnectionClassError(err: unknown): boolean {
  const { cls } = classifyDbError(err);
  if (NEVER_OUTAGE_CLASSES.has(cls)) return false;
  const codes = collectCodes(err);
  if (codes.some(isNeverOutageCode)) return false;
  if (OUTAGE_CLASSES.has(cls)) return true;
  return codes.some((c) => TRANSIENT_NETWORK_CODES.has(c));
}

/** PURE. The probe arm: a failed beat that started within the window. A null probe (none yet, or monitor off) is NOT an outage. */
export function probeReportsOutage(now: number, probe: ProbeResult | null): boolean {
  if (probe === null || probe.ok) return false;
  const age = now - probe.at;
  return age >= 0 && age <= DB_OUTAGE_PROBE_FRESH_MS;
}

/** The probe arm against the live probe — for callers that hold no error of their own. */
export function dbOutageActive(now: number = Date.now()): boolean {
  return probeReportsOutage(now, lastProbe());
}

/** The whole predicate: the error arm for `err`, OR the live probe arm. */
export function isDbOutage(err: unknown, now: number = Date.now()): boolean {
  return isDbConnectionClassError(err) || dbOutageActive(now);
}
