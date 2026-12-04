import fs from 'fs';
import { execFileSync } from 'child_process';
import pg from 'pg';
import { subscribePoolFlush, isAcquireTimeout, type PoolFlushRecord } from './db-pool-instrument';
import { subscribeCheckedOutClientErrors, getPoolGuardCounts } from './db-pool-guards';
import { subscribeProbe, lastProbe, type ProbeResult } from './db-reachability-probe';

// ─── B-DB-POOL-GUARD P4 — the OBJ-5 pages (#1239, increment 3b r2, Langston PROCEED 2026-11-07) ─────────────────────
// Plan: `B_DB_POOL_GUARD_PRE_AUDIT.md` "AMENDMENT inc 3b r2" and Langston's PROCEED on it (pid rule replaced; the
// merge-null fallback; the guard counts in the incident body). Six key families, one machine actor, never acked:
//   db-pool-wait:<label>                 LEVEL    — ≥ 3 waits > 1 s, or any wait > 5 s, in 5 min of COVERED time;
//                                                   clears itself after 10 min of covered time at zero.
//   db-pool-acquire-timeout:<label>      INCIDENT — pg-pool's acquire timeout; later ones merge into the open row;
//                                                   a person resolves it (10 quiet minutes must not erase the notice).
//   db-pool-idle-in-tx:<label>           LEVEL    — a backend idle in a transaction > 30 s, read every 25 s by a
//                                                   one-connection client OUTSIDE the pool; clears on 2 zero reads.
//   db-pool-idle-in-tx-ended:<label>     INCIDENT — the server ended an idle transaction (25P03 on a checked-out client,
//                                                   counted by CODE, one per incident); a person resolves it.
//   app-unplanned-restart:<restart_time> INCIDENT per value — the process restart count differs from the dt-deploy
//                                                   record; EVERY row of the family is resolved at the next deploy.
//   db-unreachable:<label>               LEVEL CRITICAL — the health monitor's SELECT 1 failed 3 beats in a row (acquire
//                                                   timeouts excluded: inconclusive); clears after 6 good beats in a row
//                                                   (B-DB-REACHABILITY-ALERT #1217, section (e)).
// Each family has a `:blind` key: an instrument that cannot see mints a row, never silence.
// ⚠️ A critical row reaches a person only when the dispatcher PROMOTES it (its 15-minute fireDue); none of these pages
// is faster than that.
// ⚠️ LIMITS, stated: this module lives inside the process it watches, so it cannot report a crash the app never
// recovers from (crash loop, `pm2 stop`, failed boot — the liveness watch's), nor an event-loop stall (its own timers
// stall too). A checkout leaked OUTSIDE a transaction (before BEGIN, after COMMIT) is invisible to every key here; only
// the `open` gauge in the db-pool-wait body sees it.

export const ACTOR = 'db-pool-monitor';
export const EVIDENCE = '#1239';
const CATEGORY = 'health_check';
const MIN = 60_000;

export interface AlertDeps {
  addAlert: (o: { severity: 'info' | 'warning' | 'critical'; title: string; body: string; dedupe_key: string;
    metadata?: Record<string, unknown> }) => Promise<{ id: string } | null | undefined>;
  resolveByKey: (key: string) => Promise<string[]>;
  resolveByPrefix: (prefix: string, exclude: ReadonlySet<string>) => Promise<string[]>;
  /** The open (non-terminal) row for a key, or null. `fired_at` is set when the dispatcher PROMOTES the row (the 15-min
   *  `fireDue`), which precedes its push — it is promotion, not proof of delivery (Langston, inc 3b P4 Step 7). */
  openRow: (key: string) => { id: string; metadata?: Record<string, unknown> | null; fired_at?: string | null } | null;
  /** Every open (non-terminal) row whose key starts with `prefix` — the restart family's promotion check (C2). */
  openRowsByPrefix: (prefix: string) => Array<{ dedupe_key: string; fired_at?: string | null }>;
  /** mergeAlertMetadata: returns null on a missing-or-resolved row. */
  merge: (id: string, patch: (cur: Record<string, unknown>) => Record<string, unknown>) => Promise<unknown | null>;
}

// ═══ (a) LEVEL — callers waiting for a slot ═══════════════════════════════════════════════════════════════════════
export const WAIT_WINDOW_MS = 5 * MIN;
export const WAIT_CLEAR_MS = 10 * MIN;
export const WAIT_OVER_1S_FIRE_AT = 3;

export interface WaitVerdict {
  fire: boolean;
  clear: boolean;
  window: { fromWallMs: number; toWallMs: number; waitsOver1s: number; waitsOver5s: number; maxWaitMs: number; maxWaitSite: string };
}

/** PURE. `records` are flush records in arrival order; `nowWallMs` is the latest record's end. The window is the covered
 *  time ending now — records are selected by their own [start, end] interval, never counted. */
export function evaluateWaitLevel(records: PoolFlushRecord[], nowWallMs: number): WaitVerdict {
  const inWindow = records.filter((r) => r.endWallMs > nowWallMs - WAIT_WINDOW_MS);
  const w = {
    fromWallMs: inWindow.length ? Math.min(...inWindow.map((r) => r.startWallMs)) : nowWallMs,
    toWallMs: nowWallMs,
    waitsOver1s: inWindow.reduce((n, r) => n + r.waitsOver1s, 0),
    waitsOver5s: inWindow.reduce((n, r) => n + r.waitsOver5s, 0),
    maxWaitMs: inWindow.reduce((n, r) => Math.max(n, r.maxWaitMs), 0),
    maxWaitSite: inWindow.reduce((best, r) => (r.maxWaitMs >= best.ms ? { ms: r.maxWaitMs, site: r.maxWaitSite } : best), { ms: -1, site: '-' }).site,
  };
  const fire = w.waitsOver1s >= WAIT_OVER_1S_FIRE_AT || w.waitsOver5s >= 1;
  // Clear: the last 10 minutes are COVERED (the oldest record in them started at or before the cut) and all zero.
  const clearSpan = records.filter((r) => r.endWallMs > nowWallMs - WAIT_CLEAR_MS);
  const covered = clearSpan.length > 0 && Math.min(...clearSpan.map((r) => r.startWallMs)) <= nowWallMs - WAIT_CLEAR_MS;
  const quiet = clearSpan.every((r) => r.waitsOver1s === 0 && r.waitsOver5s === 0);
  return { fire, clear: !fire && covered && quiet, window: w };
}

function waitBody(label: string, v: WaitVerdict, r: PoolFlushRecord): string {
  const iso = (ms: number) => new Date(ms).toISOString();
  return `Callers are waiting for a database connection on pool ${label}. In the covered window ${iso(v.window.fromWallMs)} → `
    + `${iso(v.window.toWallMs)}: ${v.window.waitsOver1s} waits over 1 s, ${v.window.waitsOver5s} over 5 s, longest `
    + `${v.window.maxWaitMs} ms (${v.window.maxWaitSite}). At the latest flush: open=${r.open} total=${r.total} `
    + `idle=${r.idle} waiting=${r.waiting} (a high 'open' with few waits is a PIN, many short waits a FLAP). Counts are per `
    + `process and restart at a restart. Clears itself after 10 minutes of covered time with no wait over 1 s — but never before the `
    + `dispatcher has promoted this row: if the quiet minutes come first, it resolves at the first quiet flush after promotion. Later `
    + `windows fold into the metadata (fires, last_at, the running worst). B-DB-POOL-GUARD OBJ-5(a).`;
}

// ═══ (b) LEVEL — a backend idle inside a transaction, sampled from outside the pool ════════════════════════════════
export const IDLE_IN_TX_BOUND_S = 30;          // above the 26.5 s longest measured hold, below the server's 60 s kill
export const IDLE_IN_TX_POLL_MS = 25_000;      // ≤ kill − bound (60 − 30), so every leak in [30 s, 60 s) is sampled
export const IDLE_IN_TX_SQL =
  `select count(*)::int as n, coalesce(max(extract(epoch from now() - state_change)), 0)::float8 as max_s
     from pg_stat_activity
    where application_name = $1
      and state in ('idle in transaction', 'idle in transaction (aborted)')
      and now() - state_change > make_interval(secs => $2)`;

export interface IdleRead { ok: true; n: number; maxS: number }
export interface IdleFail { ok: false; error: string }

/** PURE. Two consecutive zero reads clear; one read ≥ 1 fires. */
export function nextIdleState(prevZeroRun: number, read: IdleRead | IdleFail): { fire: boolean; clear: boolean; zeroRun: number; blind: boolean } {
  if (!read.ok) return { fire: false, clear: false, zeroRun: 0, blind: true };
  if (read.n >= 1) return { fire: true, clear: false, zeroRun: 0, blind: false };
  const zeroRun = prevZeroRun + 1;
  return { fire: false, clear: zeroRun >= 2, zeroRun, blind: false };
}

/** PURE. A well-formed row is exactly one row with a non-negative integer `n` and a finite `max_s`. */
export function parseIdleRow(rows: unknown): IdleRead | IdleFail {
  if (!Array.isArray(rows) || rows.length !== 1) return { ok: false, error: `expected 1 row, got ${Array.isArray(rows) ? rows.length : typeof rows}` };
  const r = rows[0] as { n?: unknown; max_s?: unknown };
  const n = Number(r.n); const maxS = Number(r.max_s);
  if (!Number.isInteger(n) || n < 0 || !Number.isFinite(maxS)) return { ok: false, error: `malformed row n=${String(r.n)} max_s=${String(r.max_s)}` };
  return { ok: true, n, maxS };
}

// ═══ (d) LEVEL per application — an app connection to the database that is NOT encrypted ════════════════════════
// B-DB-APP-TLS (Kyle KD-100, folded into this batch as scope r4; Langston Step-1 C-2, Step-2 T-J1 and T-C1..T-C4).
// "Ours" = backends of the app's own role (`current_user` on the monitor's connection) arriving from a NON-loopback
// address: that selects the app pools, this monitor and every script (scripts set no application_name → '(unnamed)'),
// and excludes every Supabase-internal backend, which all arrive over loopback under other roles (measured with
// dt-sql, 2026-11-16). `postgres_exporter` (Supabase's, unencrypted, loopback) is ALSO excluded by name, not by luck.
// ⚠️ `dt-sql` (Infra's query tool) logs in as its own read-only role `dt_reader` (B-DB-READONLY-ROLE), so it is
// OUTSIDE this page's view: the role filter cannot see it. It asserts its own encryption on every call instead —
// `sslmode=verify-full` against the pinned Supabase CA, plus an in-session pg_stat_ssl check that fails the call
// (dt-sql exit 6 + a `dt-sql-transport` alert) before any of its SQL runs.
// ⚠️ REACH (T-C4): a 25 s sample cannot see a connection shorter than the interval, and the '(unnamed)' scripts are
// the short-lived ones. A quiet '(unnamed)' key is NOT evidence that no unencrypted script connected.
export const UNENCRYPTED_PREFIX = 'db-unencrypted-connection:';
export const UNENCRYPTED_BLIND_KEY = 'db-unencrypted-blind';   // OUTSIDE the prefix, so no family read ever touches it
export const UNENCRYPTED_SQL =
  `select coalesce(nullif(a.application_name, ''), '(unnamed)') as app, count(*)::int as n
     from pg_stat_activity a
     join pg_stat_ssl s on s.pid = a.pid
    where a.backend_type = 'client backend'
      and a.usename = current_user
      and a.client_addr is not null
      and not (a.client_addr << inet '127.0.0.0/8' or a.client_addr << inet '::1/128')
      and a.application_name <> 'postgres_exporter'
      and not s.ssl
    group by 1`;

export interface UnencryptedRead { ok: true; apps: Record<string, number> }

/** PURE. Each row is a non-empty `app` and an integer `n >= 1`; zero rows means none unencrypted. */
export function parseUnencryptedRows(rows: unknown): UnencryptedRead | IdleFail {
  if (!Array.isArray(rows)) return { ok: false, error: `expected rows, got ${typeof rows}` };
  const apps: Record<string, number> = {};
  for (const raw of rows) {
    const r = raw as { app?: unknown; n?: unknown };
    const n = Number(r.n);
    if (typeof r.app !== 'string' || r.app === '' || !Number.isInteger(n) || n < 1) {
      return { ok: false, error: `malformed row app=${String(r.app)} n=${String(r.n)}` };
    }
    apps[r.app] = n;
  }
  return { ok: true, apps };
}

// ═══ (c) INCIDENT per value — an unplanned restart ═══════════════════════════════════════════════════════════════
export const RESTART_PREFIX = 'app-unplanned-restart:';
export const RESTART_BLIND_KEY = `${RESTART_PREFIX}blind`;

export interface RestartInputs {
  liveRestartTime: string | undefined;           // process.env.restart_time (PM2 sets it at spawn)
  recordText: string | null;                     // /home/deploy/dawntrader-deploy.record, null when missing
  lock: { exists: boolean; pid: number | null; holder: string | null; since: string | null; sha: string | null };
  pidAlive: (pid: number) => boolean;
  liveDeployProcess: boolean;                    // any running dt-deploy on the box
  repoHead: string | null;                       // git rev-parse HEAD of the app checkout
}

export type RestartVerdict =
  | { kind: 'suppress'; why: string }
  | { kind: 'blind'; why: string }
  | { kind: 'match'; live: number }
  | { kind: 'mismatch'; live: number; record: number; direction: 'HIGHER' | 'LOWER'; recordSha: string | null; repoHead: string | null };

function lastField(text: string, field: string): string | null {
  const lines = text.split('\n').filter((l) => l.startsWith(`${field}=`));
  return lines.length ? lines[lines.length - 1].slice(field.length + 1).trim() : null;
}

/** PURE. The comparator, the deploy-in-progress suppression (a LIVE pid, or a live dt-deploy process when the pid is
 *  absent or unreadable — never a clock), and every silent input routed to blind. */
export function evaluateRestart(i: RestartInputs): RestartVerdict {
  if (i.lock.exists) {
    if (i.lock.pid !== null && i.pidAlive(i.lock.pid)) return { kind: 'suppress', why: `deploy in progress (lock pid ${i.lock.pid} alive)` };
    if (i.lock.pid === null && i.liveDeployProcess) return { kind: 'suppress', why: 'deploy in progress (lock pid unreadable, a dt-deploy process is running)' };
    if (i.lock.pid === null) {
      return { kind: 'blind', why: `a deploy lock exists with no readable pid and no dt-deploy is running (holder=${i.lock.holder ?? '?'} sha=${i.lock.sha ?? '?'} since=${i.lock.since ?? '?'}) — a stranded lock` };
    }
    // a lock whose pid is dead does NOT suppress (SIGKILL skips the trap)
  }
  const liveN = Number(i.liveRestartTime);
  if (i.liveRestartTime === undefined || !/^\d+$/.test(String(i.liveRestartTime)) || !Number.isFinite(liveN)) {
    return { kind: 'blind', why: `live restart_time unreadable (${String(i.liveRestartTime)})` };
  }
  if (i.recordText === null) return { kind: 'blind', why: 'the dt-deploy record is missing' };
  const recRaw = lastField(i.recordText, 'restart_time');
  if (recRaw === null || !/^\d+$/.test(recRaw)) return { kind: 'blind', why: `the record's restart_time is not a number (${String(recRaw)})` };
  const recN = Number(recRaw);
  if (liveN === recN) return { kind: 'match', live: liveN };
  return { kind: 'mismatch', live: liveN, record: recN, direction: liveN > recN ? 'HIGHER' : 'LOWER',
    recordSha: lastField(i.recordText, 'sha'), repoHead: i.repoHead };
}

function restartBody(v: Extract<RestartVerdict, { kind: 'mismatch' }>): string {
  if (v.direction === 'LOWER') {
    return `The app's restart count (${v.live}) is LOWER than the last dt-deploy record (${v.record}). HYPOTHESIS: the `
      + `process list was resurrected after a host reboot (PM2 counters restart). Not verified by this check. `
      + `Clears at the next dt-deploy. B-DB-POOL-GUARD OBJ-5(c).`;
  }
  const shaNote = v.recordSha && v.repoHead && v.recordSha !== v.repoHead
    ? ` The record's sha (${v.recordSha}) differs from the checkout's HEAD (${v.repoHead}), so this is EITHER an aborted deploy (restarted, never recorded) OR a crash — both hypotheses stand.`
    : ` The checkout's HEAD matches the record's sha (${v.recordSha ?? '?'}), so an aborted deploy is unlikely: most likely a crash-restart.`;
  return `The app restarted ${v.live - v.record} time(s) since the last dt-deploy (restart count ${v.live}, record ${v.record}).`
    + `${shaNote} A restart by hand outside dt-deploy also pages (intended). Clears at the next dt-deploy. B-DB-POOL-GUARD OBJ-5(c).`;
}

// ═══ the incident helper: mint, or merge into the open row; a merge that finds no open row MINTS (Langston cond. 1) ═
export async function raiseIncident(deps: AlertDeps, key: string, severity: 'warning' | 'critical', title: string, body: string,
  add: number, nowIso: string): Promise<'minted' | 'merged'> {
  const open = deps.openRow(key);
  if (open) {
    const merged = await deps.merge(open.id, (cur) => ({ ...cur, count: Number(cur.count ?? 1) + add, last_at: nowIso }));
    if (merged !== null) return 'merged';
  }
  await deps.addAlert({ severity, title, body, dedupe_key: key, metadata: { source: 'db-pool-alerts', count: add, first_at: nowIso, last_at: nowIso } });
  return 'minted';
}

// ═══ (e) LEVEL CRITICAL — the database is not answering (B-DB-REACHABILITY-ALERT #1217, Langston r3 PROCEED) ════════
// Input: the health monitor's 5 s `SELECT 1` beat, published by `db-reachability-probe.ts`. N=3 counted failures in a
// row fire; M=6 good beats in a row clear (through the deferred `clear`, so never before promotion). An ACQUIRE TIMEOUT is
// INCONCLUSIVE — the pool was full, the database may be fine (that is the db-pool-acquire-timeout page) — so it neither
// counts toward N nor resets the run. A beat that STARTED before the newest one already handled is discarded (beats
// overlap; results arrive in completion order). Its blind key covers: never reported, stale (> 2 min), switched off.
export type DbErrorClass = 'acquire_timeout' | 'refused' | 'authentication' | 'tls' | 'connect_timeout' | 'query_timeout' | 'terminated' | 'other';
export const UNREACH_FIRE_N = 3;
export const UNREACH_CLEAR_M = 6;
export const UNREACH_BLIND_STALE_MS = 2 * MIN;
export const UNREACH_BLIND_POLL_MS = 30_000;
export const UNREACH_PREFIX = 'db-unreachable:';
// INSIDE the prefix (like RESTART_BLIND_KEY, unlike UNENCRYPTED_BLIND_KEY): no prefix sweep runs over this family today,
// but a future one must exclude this key, or it would resolve the blind row along with the per-label rows (Langston N-2).
export const UNREACH_BLIND_KEY = `${UNREACH_PREFIX}blind`;

/** PURE. Walks `err` and its `.cause` chain (≤ 5 layers, cycle-guarded) and returns the first matching class, in order:
 *  acquire timeout, refused, authentication, TLS, connect timeout, query timeout, terminated, other. */
export function classifyDbError(err: unknown): { cls: DbErrorClass; code: string | null; text: string } {
  const layers: Array<{ e: unknown; code: string; msg: string }> = [];
  const seen = new Set<unknown>();
  let cur: unknown = err;
  while (cur !== undefined && cur !== null && layers.length < 5 && !seen.has(cur)) {
    seen.add(cur);
    const o = cur as { code?: unknown; message?: unknown; cause?: unknown };
    const code = typeof o === 'object' && o.code !== undefined && o.code !== null ? String(o.code) : '';
    const msg = typeof o === 'object' && typeof o.message === 'string' ? o.message : (typeof cur === 'string' ? cur : '');
    layers.push({ e: cur, code, msg });
    cur = typeof o === 'object' ? o.cause : undefined;
  }
  const any = (p: (l: { e: unknown; code: string; msg: string }) => boolean) => layers.some(p);
  let cls: DbErrorClass = 'other';
  if (any((l) => isAcquireTimeout(l.e))) cls = 'acquire_timeout';
  else if (any((l) => l.code === 'ECONNREFUSED')) cls = 'refused';
  else if (any((l) => l.code === '28P01' || l.code === '28000')) cls = 'authentication';
  else if (any((l) => l.code.startsWith('ERR_TLS_') || l.code.startsWith('ERR_SSL_') || /CERT|SSL/.test(l.code)
    || /\b(ssl|tls|certificate)\b/i.test(l.msg))) cls = 'tls';
  else if (any((l) => l.msg === 'Connection terminated due to connection timeout' || l.code === 'ETIMEDOUT')) cls = 'connect_timeout';
  else if (any((l) => l.msg === 'Query read timeout' || l.code === '57014')) cls = 'query_timeout';
  else if (any((l) => l.msg === 'Connection terminated unexpectedly')) cls = 'terminated';
  const code = layers.find((l) => l.code !== '')?.code ?? null;
  const text = (layers.map((l) => l.msg).filter((m) => m !== '').join(' ← ') || String(err)).slice(0, 500);
  return { cls, code, text };
}

function unreachBody(label: string, e: { cls: DbErrorClass; code: string | null; text: string }, firstFailAtMs: number | null): string {
  const first = firstFailAtMs !== null ? new Date(firstFailAtMs).toISOString() : '?';
  return `The health monitor's database check (SELECT 1 on pool ${label}, every 5 s) failed ${UNREACH_FIRE_N} times in a row. `
    + `Class: ${e.cls}${e.code ? ` (code ${e.code})` : ''}. First failing beat started ${first}: ${e.text}. `
    + `While the database is not answering, expect the symptoms to page separately: archive writers failing, the pool wait and `
    + `acquire-timeout pages, the idle-transaction monitor going blind, cron claims failing (db-pool-idle-in-tx:blind is `
    + `unchanged by this page). This row reaches a person when the dispatcher promotes it — up to 15 minutes after it is `
    + `raised. It clears itself after ${UNREACH_CLEAR_M} good beats in a row, never before promotion, and records the span from the `
    + `first failing beat to the first good one. Acquire timeouts (pool full) are counted as inconclusive and never fire this page. `
    + `LIMIT: this check runs inside the app process, so it cannot report a database outage while the app itself is down. `
    + `Later beats fold into the metadata. B-DB-REACHABILITY-ALERT (#1217).`;
}

// ═══ runtime ════════════════════════════════════════════════════════════════════════════════════════════════════
export interface MonitorOptions {
  label: string;
  deps: AlertDeps;
  flushIntervalMs?: number;
  /** Read the record / lock / env / process table for (c). */
  restartInputs?: () => RestartInputs;
  /** Run the (b) sample; returns the parsed read. */
  idleRead?: () => Promise<IdleRead | IdleFail>;
  /** Run the (d) sample (B-DB-APP-TLS): unencrypted app connections per application_name. */
  unencryptedRead?: () => Promise<UnencryptedRead | IdleFail>;
  /** The (e) input (B-DB-REACHABILITY-ALERT): the health monitor's beat results, the latest one, and whether the
   *  health monitor is switched off. */
  probe?: { subscribe: (fn: (r: ProbeResult) => void) => () => void; last: () => ProbeResult | null; disabled: () => boolean };
  log?: (l: string) => void;
}

export function startDbPoolAlerts(opts: MonitorOptions): { stop: () => void; onFlush: (r: PoolFlushRecord) => Promise<void> } {
  const { label, deps } = opts;
  const log = opts.log ?? ((l: string) => console.error(l));
  const waitKey = `db-pool-wait:${label}`;
  const waitBlindKey = 'db-pool-wait:blind';
  const acqKey = `db-pool-acquire-timeout:${label}`;
  const idleKey = `db-pool-idle-in-tx:${label}`;
  const idleBlindKey = 'db-pool-idle-in-tx:blind';
  const endedKey = `db-pool-idle-in-tx-ended:${label}`;
  const unreachKey = `${UNREACH_PREFIX}${label}`;
  const flushEvery = opts.flushIntervalMs ?? MIN;
  const timers: NodeJS.Timeout[] = [];
  // A failure resolves to `undefined` EXPLICITLY — never the logger's return value — because the db-unreachable fold reads
  // `undefined` as "the merge threw, keep the deltas" (B-DB-REACHABILITY-ALERT C-1).
  const safe = (what: string, p: Promise<unknown>): Promise<unknown> => p.catch((e) => { log(`[B-DB-POOL-GUARD][ALERTS] ${what} failed: ${(e as Error)?.message ?? e}`); return undefined; });
  let records: PoolFlushRecord[] = [];
  let lastFlushAt = Date.now();
  let idleZeroRun = 0;
  // Which of our level keys are open, read ONCE here and then kept in step with our own mints and resolves, so the
  // 25 s and 60 s loops do not re-read the alert file each pass. (A row resolved by a person meanwhile only costs one
  // no-op resolve; a row we think closed is re-minted by addAlert's own dedupe if it is in fact open.)
  const known = new Set<string>();
  for (const k of [waitKey, waitBlindKey, idleKey, idleBlindKey, RESTART_BLIND_KEY, UNENCRYPTED_BLIND_KEY, unreachKey, UNREACH_BLIND_KEY]) if (deps.openRow(k)) known.add(k);
  // T-C1 (Langston): the unencrypted family's keys are DYNAMIC (one per application_name), so they are seeded from the
  // open rows by prefix — otherwise a restart (the TLS switch is one) would leave the earlier rows open with nothing
  // that could ever clear them.
  for (const row of deps.openRowsByPrefix(UNENCRYPTED_PREFIX)) known.add(row.dedupe_key);
  const unencZeroRun = new Map<string, number>();
  const pending = new Set<string>();
  const mint = (what: string, o: Parameters<AlertDeps['addAlert']>[0]) => { pending.delete(o.dedupe_key); known.add(o.dedupe_key); return safe(what, deps.addAlert(o)); };
  // DEFERRED CLEAR (inc 3b P4 Step-7 fold, Langston-ruled). A new row is 'scheduled' and only the dispatcher's 15-minute
  // fireDue promotes and pushes it, so a self-clearing row resolved before the next tick was never sent (measured:
  // ffb9952e, 79857f58, fired_at null). A self-clearing key therefore does NOT resolve until its row carries fired_at;
  // until then the key stays in `known` and the clear is retried each pass. fired_at is PROMOTION, not delivery: a
  // promotion whose push failed is not re-tried (that residual is on the alert-protocol issue, not here).
  // `patch` (B-DB-REACHABILITY-ALERT P-4): merged into the row BEFORE the resolve, so the closing counts and span land on
  // the row that is resolved. Returns false when the resolve was deferred.
  const clear = async (what: string, key: string, patch?: (cur: Record<string, unknown>) => Record<string, unknown>): Promise<boolean> => {
    const row = deps.openRow(key);
    if (row && !row.fired_at) {
      if (!pending.has(key)) { pending.add(key); log(`[B-DB-POOL-GUARD][ALERTS] ${key}: condition clear, resolve deferred until the dispatcher promotes the row`); }
      return false;
    }
    if (row && patch) await safe(`${what} patch`, deps.merge(row.id, patch));
    pending.delete(key); known.delete(key);
    await safe(what, deps.resolveByKey(key));
    return true;
  };
  // A LEVEL re-firing into its still-open row folds into that row's metadata (fires, last_at, the running worst): the
  // row is a latch until promoted, and without this a page sent up to 15 minutes later would describe only the first
  // sighting (Langston condition 2, the raiseIncident shape). The body stays as minted and says so.
  const raiseLevel = async (what: string, o: Parameters<AlertDeps['addAlert']>[0], fold: (cur: Record<string, unknown>) => Record<string, unknown>) => {
    const nowIso = new Date().toISOString();
    const open = known.has(o.dedupe_key) ? deps.openRow(o.dedupe_key) : null;
    if (open) {
      pending.delete(o.dedupe_key);
      const merged = await safe(what, deps.merge(open.id, (cur) => ({ ...fold(cur), fires: Number(cur.fires ?? 1) + 1, last_at: nowIso })));
      if (merged !== null && merged !== undefined) return;
    }
    await mint(what, { ...o, metadata: { ...(o.metadata ?? {}), fires: 1, first_at: nowIso, last_at: nowIso } });
  };
  const maxOf = (a: unknown, b: number) => Math.max(Number(a ?? 0) || 0, b);


  // (a) + the acquire-timeout incident, on every flush
  const onFlush = async (r: PoolFlushRecord) => {
    lastFlushAt = Date.now();
    if (known.has(waitBlindKey)) await clear('resolve wait blind', waitBlindKey);
    records.push(r);
    records = records.filter((x) => x.endWallMs > r.endWallMs - WAIT_CLEAR_MS - flushEvery);
    const v = evaluateWaitLevel(records, r.endWallMs);
    if (v.fire) await raiseLevel('mint wait', { severity: 'warning', title: `Database connection waits on ${label}`,
      body: waitBody(label, v, r), dedupe_key: waitKey, metadata: { source: 'db-pool-alerts', ...v.window, open: r.open, waiting: r.waiting } },
      (cur) => ({ ...cur, waitsOver1s: maxOf(cur.waitsOver1s, v.window.waitsOver1s), waitsOver5s: maxOf(cur.waitsOver5s, v.window.waitsOver5s),
        maxWaitMs: maxOf(cur.maxWaitMs, v.window.maxWaitMs),
        maxWaitSite: v.window.maxWaitMs > Number(cur.maxWaitMs ?? -1) ? v.window.maxWaitSite : cur.maxWaitSite,
        fromWallMs: v.window.fromWallMs, toWallMs: v.window.toWallMs, open: r.open, waiting: r.waiting }));
    else if (v.clear && known.has(waitKey)) await clear('resolve wait', waitKey);
    if (r.acquireTimeouts > 0) {
      await safe('acquire-timeout incident', raiseIncident(deps, acqKey, 'warning', `Database connection acquire timed out on ${label}`,
        `${r.acquireTimeouts} caller(s) gave up after waiting the pool's connectionTimeoutMillis for a free connection `
        + `(pg-pool's bare 'timeout exceeded when trying to connect', no error code). At the flush: open=${r.open} `
        + `waiting=${r.waiting}. A person resolves this row; it does not clear itself. B-DB-POOL-GUARD OBJ-5(a).`,
        r.acquireTimeouts, new Date(r.endWallMs).toISOString()));
    }
  };
  const unsubFlush = subscribePoolFlush(label, (r) => { void onFlush(r); });

  // (a) blind — no flush for 3 intervals (a cleared timer, a detached instrument, a throwing flush; NOT a loop stall)
  timers.push(setInterval(() => {
    // Unguarded mint, like the other two blind keys: addAlert's own dedupe holds the open row, and a row a person
    // resolved while still blind re-mints on the next pass (a `known` guard here silenced it for the process life).
    if (Date.now() - lastFlushAt > 3 * flushEvery) {
      void mint('mint wait blind', { severity: 'warning', title: `Pool wait monitor is blind on ${label}`,
        body: `No pool flush record for over ${Math.round((3 * flushEvery) / 1000)} s, so the connection-wait page cannot fire. `
          + `It reaches a stopped instrument timer or a detached subscriber, NOT an event-loop stall. B-DB-POOL-GUARD OBJ-5(a).`,
        dedupe_key: waitBlindKey });
    }
  }, flushEvery));

  // (b) idle in transaction, every 25 s
  const unsubGuard = subscribeCheckedOutClientErrors(label, (err) => {
    if (err?.code !== '25P03') return; // the code=none follow-on of the same end is NOT an incident (Langston: no 2:1)
    const c = getPoolGuardCounts(label);
    void safe('25P03 incident', raiseIncident(deps, endedKey, 'warning', `Database ended an idle transaction on ${label}`,
      `The server ended a ${label} connection left idle inside a transaction past idle_in_transaction_session_timeout `
      + `(SQLSTATE 25P03). The app survived (OBJ-1b guard). Guard totals this process: checkedOutClientErrors=`
      + `${c.checkedOutClientErrors}, idleClientErrors=${c.idleClientErrors} — the totals count each end TWICE (25P03, then `
      + `a code=none 'Connection terminated unexpectedly'), so they run at ~2x this row's count. A person resolves this row. `
      + `B-DB-POOL-GUARD OBJ-5(b).`, 1, new Date().toISOString()));
  });
  if (opts.idleRead) {
    const idleRead = opts.idleRead;
    timers.push(setInterval(() => {
      void (async () => {
        const read = await idleRead().catch((e) => ({ ok: false as const, error: (e as Error)?.message ?? String(e) }));
        const s = nextIdleState(idleZeroRun, read);
        idleZeroRun = s.zeroRun;
        if (s.blind) {
          await mint('mint idle blind', { severity: 'warning', title: `Idle-transaction monitor is blind on ${label}`,
            body: `The monitor could not read pg_stat_activity: ${(read as IdleFail).error}. B-DB-POOL-GUARD OBJ-5(b).`, dedupe_key: idleBlindKey });
          return;
        }
        if (known.has(idleBlindKey)) await clear('resolve idle blind', idleBlindKey);
        const ok = read as IdleRead;
        if (s.fire) await raiseLevel('mint idle', { severity: 'warning', title: `Idle transaction held open on ${label}`,
          body: `${ok.n} ${label} backend(s) idle inside a transaction for over ${IDLE_IN_TX_BOUND_S} s (longest ${Math.round(ok.maxS)} s, as first seen). `
            + `The server ends them at 60 s. Clears after two consecutive clean reads (${IDLE_IN_TX_POLL_MS / 1000} s apart) — but never before the `
            + `dispatcher has promoted this row: if the clean reads come first, it resolves on the first clean read after promotion. Later `
            + `sightings fold into the metadata (fires, last_at, max n, max_s). B-DB-POOL-GUARD OBJ-5(b).`,
          dedupe_key: idleKey, metadata: { source: 'db-pool-alerts', n: ok.n, max_s: ok.maxS } },
          (cur) => ({ ...cur, n: maxOf(cur.n, ok.n), max_s: maxOf(cur.max_s, ok.maxS) }));
        else if (s.clear && known.has(idleKey)) await clear('resolve idle', idleKey);
      })();
    }, IDLE_IN_TX_POLL_MS));
  }

  // (d) unencrypted app connections, every 25 s on the monitor's own connection (B-DB-APP-TLS). One LEVEL per
  // application_name; it clears after two consecutive reads without that name, through the deferred `clear` (T-J1:
  // without the deferral a short-lived '(unnamed)' script class would be minted and resolved before it was ever sent).
  if (opts.unencryptedRead) {
    const unencryptedRead = opts.unencryptedRead;
    timers.push(setInterval(() => {
      void (async () => {
        const read = await unencryptedRead().catch((e) => ({ ok: false as const, error: (e as Error)?.message ?? String(e) }));
        if (!read.ok) {
          await mint('mint unencrypted blind', { severity: 'warning', title: 'Unencrypted-connection monitor is blind',
            body: `The monitor could not read pg_stat_ssl: ${read.error}. While blind, an app database connection without TLS `
              + `would not be paged. B-DB-APP-TLS (B-DB-POOL-GUARD r4).`, dedupe_key: UNENCRYPTED_BLIND_KEY });
          return;
        }
        if (known.has(UNENCRYPTED_BLIND_KEY)) await clear('resolve unencrypted blind', UNENCRYPTED_BLIND_KEY);
        for (const [app, n] of Object.entries(read.apps)) {
          unencZeroRun.set(app, 0);
          await raiseLevel(`mint unencrypted ${app}`, { severity: 'warning',
            title: `Database connection without encryption: ${app}`,
            body: `${n} database connection(s) from this server under the app's own role, application_name '${app}', are NOT `
              + `encrypted (pg_stat_ssl.ssl = false), as first seen. They cross the internet to Supabase in clear: the password `
              + `is protected by SCRAM, the query traffic is not, and an on-path attacker could alter it. '(unnamed)' is a `
              + `connection with no application_name, usually a script. Excluded by construction: Supabase's own loopback `
              + `backends and postgres_exporter; dt-sql logs in under its own read-only role and checks its own encryption. REACH: `
              + `sampled every ${IDLE_IN_TX_POLL_MS / 1000} s, so a connection shorter than that can be missed; a quiet `
              + `'(unnamed)' is not evidence that no unencrypted script connected; and only connections under the app's own `
              + `database role are seen, so one made under any other role is invisible to this page. RESOLVE this row (never acknowledge it); `
              + `it also clears itself after two consecutive reads without '${app}', but never before the dispatcher has `
              + `promoted it. Later sightings fold into the metadata. B-DB-APP-TLS (B-DB-POOL-GUARD r4, KD-100).`,
            dedupe_key: `${UNENCRYPTED_PREFIX}${app}`, metadata: { source: 'db-pool-alerts', app, n } },
            (cur) => ({ ...cur, n: maxOf(cur.n, n) }));
        }
        for (const key of [...known]) {
          if (!key.startsWith(UNENCRYPTED_PREFIX)) continue;
          const app = key.slice(UNENCRYPTED_PREFIX.length);
          if (app in read.apps) continue;
          const z = (unencZeroRun.get(app) ?? 0) + 1;
          unencZeroRun.set(app, z);
          if (z >= 2) await clear(`resolve unencrypted ${app}`, key);
        }
      })();
    }, IDLE_IN_TX_POLL_MS));
  }

  // (c) unplanned restart: the boot read (60 s) is the FIRE path; the 5-minute poll is the CLEAR-edge poll
  if (opts.restartInputs) {
    const restartInputs = opts.restartInputs;
    const check = async () => {
      let v: RestartVerdict;
      try { v = evaluateRestart(restartInputs()); } catch (e) { v = { kind: 'blind', why: `read failed: ${(e as Error)?.message ?? e}` }; }
      if (v.kind === 'suppress') return;
      if (v.kind === 'blind') {
        await mint('mint restart blind', { severity: 'warning', title: 'Unplanned-restart check is blind',
          body: `The restart check cannot decide: ${v.why}. B-DB-POOL-GUARD OBJ-5(c).`, dedupe_key: RESTART_BLIND_KEY });
        return;
      }
      if (known.has(RESTART_BLIND_KEY)) await clear('resolve restart blind', RESTART_BLIND_KEY);
      if (v.kind === 'match') {
        // C2 (Langston, Step 4 on the fold): a crash then a quick dt-deploy is the likeliest sequence, and the family
        // clear must not erase a row the dispatcher has not promoted yet. Unpromoted rows are excluded; `match` holds
        // after the deploy, so the 5-minute poll retries until each is promoted.
        const unpromoted = deps.openRowsByPrefix(RESTART_PREFIX).filter((row) => row.dedupe_key !== RESTART_BLIND_KEY && !row.fired_at).map((row) => row.dedupe_key);
        if (unpromoted.length) log(`[B-DB-POOL-GUARD][ALERTS] restart family clear deferred for unpromoted row(s): ${unpromoted.join(', ')}`);
        await safe('resolve restart family', deps.resolveByPrefix(RESTART_PREFIX, new Set([RESTART_BLIND_KEY, ...unpromoted])));
        return;
      }
      await safe('mint restart', deps.addAlert({ severity: 'critical',
        title: v.direction === 'HIGHER' ? `The app restarted outside dt-deploy (restart ${v.live})` : `The app's restart count fell (restart ${v.live})`,
        body: restartBody(v), dedupe_key: `${RESTART_PREFIX}${v.live}`,
        metadata: { source: 'db-pool-alerts', live: v.live, record: v.record, direction: v.direction, record_sha: v.recordSha, repo_head: v.repoHead } }));
    };
    timers.push(setTimeout(() => { void check(); }, MIN)); // in `timers` so stop() clears it (clearInterval clears a Timeout too)
    timers.push(setInterval(() => { void check(); }, 5 * MIN));
  }

  // (e) the database is not answering (B-DB-REACHABILITY-ALERT #1217, Langston r3 PROCEED 1578369340648980562 + C-1..C-3).
  // Every beat result goes through ONE promise chain (single flight), so two results never interleave their reads and
  // writes of the state below. Writes to the open row are folded at most once per IDLE_IN_TX_POLL_MS (25 s) — the gate
  // sits in front of every openRow, in the fold AND in the deferred-clear retry (C-2) — and the deltas are folded
  // ADDITIVELY onto the row's own counters, subtracted only after a merge that landed (C-1).
  let unsubProbe: (() => void) | null = null;
  if (opts.probe) {
    const probe = opts.probe;
    type ErrInfo = ReturnType<typeof classifyDbError>;
    let chain: Promise<void> = Promise.resolve();
    let newestAt = -Infinity;
    let failRun = 0;
    let okRun = 0;
    let okRunStartAt: number | null = null;
    let firstOkAt: number | null = null;
    let firstFailAt: number | null = null;
    let firstError: ErrInfo | null = null;
    let lastError: ErrInfo | null = null;
    let rowFirstFailAt: number | null = null; // set only when THIS process minted the row (else the span is inherited)
    const d = { failed: 0, inconclusive: 0, discarded: 0, fires: 0 }; // not yet folded onto the row
    let lastFoldAt = -Infinity;
    let lastClearTryAt = -Infinity;
    let lastBlindClearTryAt = -Infinity;
    const seed = probe.last();
    let lastResultAt = seed ? seed.at : Date.now();
    let everReported = seed !== null;
    const iso = (ms: number | null) => (ms === null || !Number.isFinite(ms) ? null : new Date(ms).toISOString());
    const zero = () => { d.failed = 0; d.inconclusive = 0; d.discarded = 0; d.fires = 0; };
    const counted = (cur: Record<string, unknown>, s: typeof d, now: number): Record<string, unknown> => ({
      ...cur,
      failed_beats: (Number(cur.failed_beats) || 0) + s.failed,
      inconclusive_beats: (Number(cur.inconclusive_beats) || 0) + s.inconclusive,
      discarded_beats: (Number(cur.discarded_beats) || 0) + s.discarded,
      fires: (Number(cur.fires ?? 1) || 0) + s.fires,
      first_fail_at: cur.first_fail_at ?? iso(firstFailAt),
      first_error: cur.first_error ?? firstError?.text ?? null,
      last_error: lastError?.text ?? cur.last_error ?? null,
      last_error_class: lastError?.cls ?? cur.last_error_class ?? null,
      last_at: iso(now),
    });
    const fold = async (now: number): Promise<void> => {
      if (!known.has(unreachKey) || now - lastFoldAt < IDLE_IN_TX_POLL_MS) return;
      if (d.failed + d.inconclusive + d.discarded + d.fires === 0) return;
      lastFoldAt = now;
      const row = deps.openRow(unreachKey);
      const snap = { ...d };
      const merged = row ? await safe('fold unreachable', deps.merge(row.id, (cur) => counted(cur, snap, now))) : null;
      if (merged === undefined) return; // the merge threw: keep the deltas for the next fold
      if (merged === null) {
        // the row is gone (a person resolved it): forget it, and re-raise if the database is still not answering
        known.delete(unreachKey); pending.delete(unreachKey); rowFirstFailAt = null;
        if (failRun >= UNREACH_FIRE_N) await fire(now);
        return;
      }
      d.failed -= snap.failed; d.inconclusive -= snap.inconclusive; d.discarded -= snap.discarded; d.fires -= snap.fires;
    };
    const fire = async (now: number): Promise<void> => {
      if (known.has(unreachKey)) { d.fires++; await fold(now); return; }
      const e = firstError ?? lastError;
      if (!e) { log(`[B-DB-REACHABILITY-ALERT] ${label}: fire reached with no recorded error; not minting`); return; } // unreachable by construction (N-3)
      const nowIso = iso(now);
      await mint('mint unreachable', { severity: 'critical', title: `Database not answering on ${label}`,
        body: unreachBody(label, e, firstFailAt), dedupe_key: unreachKey,
        metadata: { source: 'db-pool-alerts', error_class: e.cls, error_code: e.code, first_error: e.text, first_fail_at: iso(firstFailAt),
          last_error: lastError?.text ?? null, last_error_class: lastError?.cls ?? null,
          failed_beats: d.failed, inconclusive_beats: d.inconclusive, discarded_beats: d.discarded, fires: 1, first_at: nowIso, last_at: nowIso } });
      rowFirstFailAt = firstFailAt;
      zero();
      lastFoldAt = now;
    };
    const tryClear = async (now: number): Promise<void> => {
      if (okRun < UNREACH_CLEAR_M || !known.has(unreachKey) || now - lastClearTryAt < IDLE_IN_TX_POLL_MS) return;
      lastClearTryAt = now;
      const snap = { ...d };
      const okAt = firstOkAt;
      const ffa = rowFirstFailAt;
      const done = await clear('resolve unreachable', unreachKey, (cur) => ({ ...counted(cur, snap, now), first_ok_at: iso(okAt),
        ...(ffa !== null && okAt !== null ? { span_ms: okAt - ffa } : { span_inherited: true }) }));
      if (done) { zero(); rowFirstFailAt = null; firstFailAt = null; firstError = null; lastError = null; }
    };
    const handle = async (r: ProbeResult): Promise<void> => {
      const now = Date.now();
      if (known.has(UNREACH_BLIND_KEY) && now - lastBlindClearTryAt >= IDLE_IN_TX_POLL_MS) {
        lastBlindClearTryAt = now;
        await clear('resolve unreachable blind', UNREACH_BLIND_KEY);
      }
      if (r.at < newestAt) { d.discarded++; await fold(now); return; } // an older beat finishing late: never resets a run
      newestAt = r.at;
      if (r.ok) {
        failRun = 0;
        if (okRun === 0) okRunStartAt = r.at;
        okRun++;
        if (okRun === UNREACH_CLEAR_M) firstOkAt = okRunStartAt;
        if (!known.has(unreachKey)) { zero(); firstFailAt = null; firstError = null; lastError = null; }
        await tryClear(now);
        return;
      }
      const e = classifyDbError(r.error);
      if (e.cls === 'acquire_timeout') { d.inconclusive++; await fold(now); return; } // inconclusive: neither counts nor resets
      okRun = 0; firstOkAt = null; okRunStartAt = null; lastClearTryAt = -Infinity;
      failRun++;
      d.failed++;
      lastError = e;
      if (firstFailAt === null) { firstFailAt = r.at; firstError = e; }
      if (failRun === UNREACH_FIRE_N) await fire(now); else await fold(now);
    };
    unsubProbe = probe.subscribe((r) => {
      // Stamped HERE, on arrival, not inside the serialised chain (Langston N-1): a beat that arrived proves the health
      // monitor is reporting, so a slow handler must not raise a blind row that blames it.
      lastResultAt = Date.now();
      everReported = true;
      chain = chain.then(() => handle(r)).catch((e) => log(`[B-DB-REACHABILITY-ALERT] handling a beat result failed: ${(e as Error)?.message ?? e}`));
    });
    if (probe.disabled()) {
      // Raised at start and re-raised on the same 30 s poll as the stale case, so a person resolving it while the monitor
      // is still switched off gets it back; addAlert's own dedupe holds the open row in between (Langston J-5).
      const mintOff = () => void mint('mint unreachable blind', { severity: 'warning', title: `Database reachability check is switched off on ${label}`,
        body: `The health monitor is switched off (ENGINE_HEALTH_MONITOR_ENABLED=false), so its database beat never runs and the `
          + `db-unreachable page cannot fire. Re-raised if resolved while still switched off. B-DB-REACHABILITY-ALERT (#1217).`,
        dedupe_key: UNREACH_BLIND_KEY });
      mintOff();
      timers.push(setInterval(mintOff, UNREACH_BLIND_POLL_MS));
    } else {
      timers.push(setInterval(() => {
        if (Date.now() - lastResultAt <= UNREACH_BLIND_STALE_MS) return;
        // Unguarded, like the other blind keys: addAlert's own dedupe holds the open row.
        void mint('mint unreachable blind', { severity: 'warning', title: `Database reachability check is blind on ${label}`,
          body: (everReported
            ? `The health monitor's database beat has not reported for over ${UNREACH_BLIND_STALE_MS / 1000} s (it runs every 5 s). `
            : `The health monitor's database beat has never reported since this process started (over ${UNREACH_BLIND_STALE_MS / 1000} s). `)
            + `While blind, the db-unreachable page cannot fire. Clears on the next beat result. B-DB-REACHABILITY-ALERT (#1217).`,
          dedupe_key: UNREACH_BLIND_KEY });
      }, UNREACH_BLIND_POLL_MS));
    }
  }

  for (const t of timers) t.unref?.();
  return { stop: () => { timers.forEach(clearInterval); unsubFlush(); unsubGuard(); unsubProbe?.(); }, onFlush };
}

// ═══ production wiring (called once from server/index.ts) ══════════════════════════════════════════════════════
const RECORD_PATH = process.env.DT_DEPLOY_RECORD_PATH || '/home/deploy/dawntrader-deploy.record';
const LOCK_DIR = process.env.DT_DEPLOY_LOCK_DIR || '/home/deploy/dawntrader-deploy.lock';
const APP_DIR = process.env.DT_APP_DIR || '/home/deploy/dawntrader';

function readOrNull(p: string): string | null { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } }

export function productionRestartInputs(): RestartInputs {
  const exists = fs.existsSync(LOCK_DIR);
  const pidRaw = exists ? readOrNull(`${LOCK_DIR}/pid`) : null;
  const pidN = pidRaw !== null && /^\s*\d+\s*$/.test(pidRaw) ? Number(pidRaw.trim()) : null;
  let liveDeployProcess = false;
  try {
    for (const d of fs.readdirSync('/proc')) {
      if (!/^\d+$/.test(d)) continue;
      const cmd = readOrNull(`/proc/${d}/cmdline`);
      if (cmd && cmd.includes('dt-deploy')) { liveDeployProcess = true; break; }
    }
  } catch { /* no /proc: leave false; a lock with no pid then reads blind, never silent */ }
  let repoHead: string | null = null;
  try { repoHead = execFileSync('git', ['-C', APP_DIR, 'rev-parse', 'HEAD'], { timeout: 5_000, encoding: 'utf8' }).trim(); } catch { repoHead = null; }
  return {
    liveRestartTime: process.env.restart_time,
    recordText: readOrNull(RECORD_PATH),
    lock: { exists, pid: pidN, holder: exists ? readOrNull(`${LOCK_DIR}/holder`)?.trim() ?? null : null,
      since: exists ? readOrNull(`${LOCK_DIR}/since`)?.trim() ?? null : null, sha: exists ? readOrNull(`${LOCK_DIR}/sha`)?.trim() ?? null : null },
    pidAlive: (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException)?.code === 'EPERM'; } },
    liveDeployProcess,
    repoHead,
  };
}

/** The monitor's ONE connection outside the app pool (server bound below client bound below connect bound), shared by
 *  the (b) and (d) readers so B-DB-APP-TLS adds no connection and no cadence (Langston C-2). pg queues the two
 *  readers' queries on it; a failure in either drops it and the next read reconnects. */
let monitorClient: pg.Client | null = null;
async function monitorQuery(sql: string, params: unknown[]): Promise<pg.QueryResult> {
  try {
    if (!monitorClient) {
      const c = new pg.Client({
        connectionString: process.env.DATABASE_URL,
        application_name: 'dawntrader_pool_monitor',
        connectionTimeoutMillis: 3_000,
        statement_timeout: 2_000,
        query_timeout: 2_500,
      });
      c.on('error', () => { if (monitorClient === c) monitorClient = null; }); // an ended connection is replaced next read
      monitorClient = c;
      await c.connect();
    }
    return await monitorClient.query(sql, params);
  } catch (e) {
    const c = monitorClient; monitorClient = null;
    c?.end().catch(() => {});
    throw e;
  }
}

/** The (b) reader. */
export function productionIdleReader(watchedLabel: string): () => Promise<IdleRead | IdleFail> {
  return async () => {
    try {
      const res = await monitorQuery(IDLE_IN_TX_SQL, [watchedLabel, IDLE_IN_TX_BOUND_S]);
      return parseIdleRow(res.rows);
    } catch (e) {
      return { ok: false, error: (e as Error)?.message ?? String(e) };
    }
  };
}

/** The (d) reader (B-DB-APP-TLS). */
export function productionUnencryptedReader(): () => Promise<UnencryptedRead | IdleFail> {
  return async () => {
    try {
      const res = await monitorQuery(UNENCRYPTED_SQL, []);
      return parseUnencryptedRows(res.rows);
    } catch (e) {
      return { ok: false, error: (e as Error)?.message ?? String(e) };
    }
  };
}

export async function startProductionDbPoolAlerts(label: string): Promise<void> {
  const sa = await import('./services/system-alerts');
  const deps: AlertDeps = {
    addAlert: (o) => sa.addAlert({ triggers_at: new Date(), category: CATEGORY, severity: o.severity, title: o.title, body: o.body,
      dedupe_key: o.dedupe_key, metadata: o.metadata }),
    resolveByKey: (key) => sa.resolveAlertsByDedupeKey(key, ACTOR, EVIDENCE, 'engine'),
    resolveByPrefix: (prefix, exclude) => sa.resolveAlertsByDedupePrefix(prefix, ACTOR, EVIDENCE, 'engine', exclude),
    openRow: (key) => sa.readAllAlerts().find((a) => a.dedupe_key === key && a.state !== 'resolved') ?? null,
    openRowsByPrefix: (prefix) => sa.readAllAlerts().filter((a) => typeof a.dedupe_key === 'string' && a.dedupe_key.startsWith(prefix) && a.state !== 'resolved')
      .map((a) => ({ dedupe_key: a.dedupe_key as string, fired_at: a.fired_at })),
    merge: (id, patch) => sa.mergeAlertMetadata(id, patch),
  };
  // Not under PM2 (local dev, tests): the restart arm has no restart count to read, so it is not started at all,
  // stated once — rather than paging blind on every laptop boot.
  const underPm2 = process.env.pm_id !== undefined;
  if (!underPm2) console.log('[B-DB-POOL-GUARD][ALERTS] not under PM2 — the unplanned-restart check is not started');
  startDbPoolAlerts({
    label, deps,
    restartInputs: underPm2 ? productionRestartInputs : undefined,
    idleRead: productionIdleReader(label),
    unencryptedRead: productionUnencryptedReader(),
    probe: { subscribe: subscribeProbe, last: lastProbe, disabled: () => process.env.ENGINE_HEALTH_MONITOR_ENABLED === 'false' },
  });
  console.log(`[B-DB-POOL-GUARD][ALERTS] started for pool=${label} (wait, acquire-timeout, idle-in-tx and unencrypted every ${IDLE_IN_TX_POLL_MS / 1000}s, 25P03, db-unreachable, restart=${underPm2})`);
}
