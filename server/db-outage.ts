/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-0 (#1260) — THE ONE OUTAGE PREDICATE.
 *
 * Every outage posture in this batch (the boot wait PL-5, the outage exit watch PL-2, the TEC arm PL-3, the restart
 * copy PL-4, the loop guards PL-6) asks ONE question of an error it holds — "does this mean the database is not
 * answering?" — and answers it HERE, so no two of them can disagree about what an outage is.
 *
 * An outage is a database call that failed with a CONNECTION-CLASS error (`isDbConnectionClassError`): refused,
 * connect timeout (socket or pool), terminated, acquire timeout, or one of the transient network codes in any layer of
 * the cause chain or inside an `AggregateError`. An authentication or TLS code ANYWHERE in that walk makes it NOT an
 * outage: a wrong password or a certificate fault does not heal by waiting, and retrying a wrong password is how a
 * Supabase ban is earned (#1259). ENOTFOUND (a wrong host name) is not an outage either.
 *
 * ⚠️ THE PROBE ARM WAS REMOVED (Langston Step-4 Gate C, FINDING-3). This predicate first had a second arm — the
 * reachability probe's last beat failing within 15 s — so callers holding no error could ask too. Its only production
 * consumer was the PL-2 posture switch, and switching the posture on the probe alone diverted exits on cycles whose
 * read SUCCEEDED with no measured failed-beat rate to justify it. The posture now switches on its own failed read, which
 * left the arm with no caller, so it is gone rather than left lingering (rule 18). The probe itself still feeds the
 * reachability page (`db-pool-alerts.ts`).
 *
 * ⚠️ LIMIT, stated (Langston Step-4 Gate A): A DATABASE THAT ACCEPTS CONNECTIONS AND THEN ANSWERS NOTHING IS NOT AN
 * OUTAGE HERE. It surfaces as the server's `statement_timeout` (25 s) or the client's `query_timeout` (30 s), and
 * neither is an outage class: a slow query is not a down database, and treating it as one would pause trading on every
 * heavy read.
 *
 * Built on `classifyDbError` (db-pool-alerts.ts), the classifier the reachability page already uses, so the page and
 * this predicate never disagree on a class.
 */
import { classifyDbError, type DbErrorClass } from './db-pool-alerts';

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

