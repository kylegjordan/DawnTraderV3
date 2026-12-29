/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B + ATR read, the DATA step. Read-only, through
 * `dt-sql` only (KD-96), one statement per call under its own statement timeout, PM's pool rule checked before every call.
 * Run only in a slot PM has cleared, on the day.
 *
 *   npx tsx server/scripts/w20c/regime-ab-707-read.ts --out <dir> --moments-from <iso> --moments-to <iso> --step-minutes 15 \
 *     --history-days <n> --chunk <symbols per call> --max-calls <n> [--atr-end <iso>] \
 *     [--control-from <iso> --control-to <iso>] (--expect-serving <40-char sha> | --ungraded) \
 *     [--recount-from <iso> --recount-to <iso> --last-prewarm <iso> --first-writeback <iso>
 *      --prewarm-captured-from <iso> --prewarm-captured-to <iso>]
 *
 *   --recount-from/--recount-to  KD-286's before-fix control (PM 1587076909437554743): every stored 15m bar starting in the
 *     window, recounted from the 1m record and classed match / cut / head / unexplained / no-source (`recountSql`,
 *     `classifyRecount`); writes recount.csv and recount-summary.json (hit counts, symbols and bars compared, samples of
 *     cut, head and unexplained bars, the known-good arm, and the split at the last prewarm). The window ends at least 20
 *     minutes before the run starts, so no graded bucket is still inside the arrival lag.
 *   --last-prewarm  REQUIRED with a recount: the instant of the last SHUTDOWN/RESTART prewarm, read from the app log
 *     (`[PREWARM_RESTART] OK` / `[PREWARM_SHUTDOWN] OK`); it must precede the run.
 *   --prewarm-captured-from/--prewarm-captured-to  REQUIRED with a recount: the captured_at window the prewarm's rows carry,
 *     measured by hand before the run (the captured_at cluster around the prewarm log line). One extra call per chunk reads
 *     each symbol's oldest bucket written inside it (the per-symbol scan edge, excluded from grading when it sits on the
 *     14-day edge) and the (symbol, minute) write-back clusters after it (`prewarmSql`, Langston 1587140647234576497).
 *     15m only; 60m is deferred.
 *
 *   --control-from/--control-to  the positive-control window (15m boundaries, inside the history window): buckets the
 *     store still held WHOLE when the stored bars were read. Valid only while control-from >= bucketOf(stored-read time)
 *     - 22 buckets (`controlStillWhole`; ANALYST): checked before the run and before every stored call; a breach voids the
 *     control (moments.json `controlVoid`), never the run, and the engine step reports it VOID, not FAIL.
 *   --expect-serving  REQUIRED for a graded run (else pass --ungraded): the running build is read at the start and at the
 *     end (`dist/BUILD_SHA`, the pm2 pid and its start time; not git HEAD, which dt-deploy moves before it builds, ANALYST);
 *     both shas must equal this one or the run is NOT a before-fix run (PM 1587074053020188713 guard). A restart on the
 *     same build is recorded, not refused.
 *   (Langston's span question, 1587072945212104767, is answered by ANALYST's committed query `3512c42d6`, 262 of 262
 *     opens matched; this harness carries no copy of it.)
 *
 * Optional --dispatch-from/--dispatch-before bound initial status and query dispatches, including retries before the
 * first successful read. The upper endpoint is exclusive. In-flight reads keep their ordinary terminal behavior.
 *
 * Writes into --out (refuses a directory that already holds files): snapshot.json, stored.csv, whole.csv, minutes.csv,
 * moments.json, run.json (every call: label, wall time, rows, sha256 of what it wrote). The engine step is
 * `regime-ab-707.w20c.ts`, run offline afterwards with REGIME_AB_DIR=<dir>.
 *
 * Population: every xStock symbol with a stored 15m bar in the 24 h before --moments-to (call 1 lists them; the list is
 * written to run.json). Stops, never retries past dt-sql's own BUSY rule, never unlocks: any refusal ends the run and the
 * partial directory is left for inspection, marked INCOMPLETE in run.json.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { DtSqlClient, DT_SQL_BUSY_DEFAULTS, csvBlocks, parseCsv, type DtSqlTransport } from './dt-sql-client';
import { POOL_CHECK_PY, SETTINGS_SNAPSHOT_SQL, readPoolRows, sshPoolCheck, sshTransport, toSnapshotRows } from './extract';
import { assertNoBackslash, isoLiteral, pgDurationMs, statementTimeoutSeconds, timeoutStatement } from './extract-sql';
import { BUCKET_MS, LIVE_WINDOW_MS, bucketOf, controlWindowProblem, minutesSql, prewarmSql, recountSql, storedSql, summarizeRecount, wholeSql, type PrewarmSymbol, type RecountRow } from './regime-ab-707';

function arg(name: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? process.argv[i + 1] : undefined;
  if (!v || v.startsWith('--')) throw new Error(`--${name} is required; it has no default`);
  return v;
}
function int(name: string): number {
  const n = Number(arg(name));
  if (!Number.isInteger(n) || n <= 0) throw new Error(`--${name} must be a positive whole number`);
  return n;
}
function iso(ms: number): string { return new Date(ms).toISOString().replace('.000Z', 'Z'); }

class ReadStartSlipped extends Error {}

/** Apply the booked start window until the first query succeeds. An attempt that returns BUSY did not read data. */
export function boundReadStart(
  createTransport: (beforeDispatch: (kind: 'status' | 'sql') => void) => DtSqlTransport,
  fromMs: number, beforeMs: number, now = Date.now,
) {
  if (!Number.isSafeInteger(fromMs) || !Number.isSafeInteger(beforeMs) || fromMs >= beforeMs) {
    throw new Error('the read start window requires two valid times in increasing order');
  }
  const receipt = {
    fromMs,
    beforeMs,
    statusDispatchesMs: [] as number[],
    attempts: [] as Array<{ dispatchedAtMs: number; exit: number | null }>,
    firstSuccessfulDispatchAtMs: null as number | null,
  };
  function requireLaunchTime() {
    const at = now();
    if (!(at >= fromMs && at < beforeMs)) {
      throw new ReadStartSlipped('SLIPPED: the launch interval ended or was not open before the first data read');
    }
    return at;
  }
  const transport = createTransport((kind) => {
    if (receipt.firstSuccessfulDispatchAtMs !== null) return;
    const dispatchedAtMs = requireLaunchTime();
    if (kind === 'status') receipt.statusDispatchesMs.push(dispatchedAtMs);
    else receipt.attempts.push({ dispatchedAtMs, exit: null });
  });

  const bounded: DtSqlTransport = {
    async run(args, stdin) {
      if (receipt.firstSuccessfulDispatchAtMs !== null) return transport.run(args, stdin);
      requireLaunchTime();
      const attemptIndex = receipt.attempts.length;
      const result = await transport.run(args, stdin);
      if (stdin !== null) {
        const attempt = receipt.attempts[attemptIndex];
        if (!attempt) throw new Error('first query has no dispatch receipt');
        attempt.exit = result.code;
        if (result.code === 0) receipt.firstSuccessfulDispatchAtMs = attempt.dispatchedAtMs;
      }
      return result;
    },
    sleep: (ms) => transport.sleep(ms),
  };
  return { transport: bounded, receipt };
}

/** Split a call's output: the timeout row (checked) and the one result block. Returns the result block's CSV text. */
export function oneResult(label: string, text: string, seconds: number, header: readonly string[]): string {
  const blocks = csvBlocks(text, [['statement_timeout'], header]);
  if (blocks[0]?.header.join(',') !== 'statement_timeout' || blocks[0].rows.length !== 1) throw new Error(`${label}: no statement-timeout row first`);
  if (pgDurationMs(blocks[0].rows[0].statement_timeout) !== seconds * 1000) throw new Error(`${label}: statement timeout read back ${blocks[0].rows[0].statement_timeout}, expected ${seconds}s`);
  if (blocks.length === 1) return `${header.join(',')}\n`; // an empty result may print no header
  if (blocks.length !== 2 || blocks[1].header.join(',') !== header.join(',')) throw new Error(`${label}: expected one ${header.join(',')} block, got ${blocks.slice(1).map((b) => b.header.join(',')).join(' | ')}`);
  return [blocks[1].headerRaw, ...blocks[1].records.map((r) => r.raw)].join('\n') + '\n';
}

export const SYMBOLS_HEADER = ['symbol'] as const;
export const STORED_HEADER = ['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume', 'captured_ms', 'aggregate_revision_id'] as const;
export const WHOLE_HEADER = ['symbol', 'timestamp', 'open', 'high', 'low', 'close', 'volume', 'minutes'] as const;
export const MINUTES_HEADER = ['symbol', 'id', 'ib_ms', 'captured_ms', 'visible_ms', 'open', 'high', 'low', 'close', 'volume'] as const;
export const RECOUNT_HEADER = ['symbol', 'timestamp', 'stored_volume', 'stored_high', 'stored_low', 'certified', 'stored_open', 'stored_close', 'captured_ms', 'source_bar_count', 'cert_revision_found', 'cert_content_ok', 'whole_volume', 'whole_high', 'whole_low', 'minutes', 'whole_open', 'whole_close', 'tail_j', 'head_j'] as const;
/** Parses recount.csv rows into the engine's shape; an empty cell is null, never zero. */
export function toRecountRows(rows: Array<Record<string, string>>): RecountRow[] {
  const n = (v: string) => (v === '' ? null : Number(v));
  const tri = (v: string) => (v === 't' || v === 'true' ? true : v === 'f' || v === 'false' ? false : null);
  return rows.map((r) => ({
    symbol: r.symbol, timestamp: Number(r.timestamp), storedVolume: Number(r.stored_volume), storedHigh: Number(r.stored_high), storedLow: Number(r.stored_low),
    certified: r.certified === 't' || r.certified === 'true', wholeVolume: n(r.whole_volume), wholeHigh: n(r.whole_high), wholeLow: n(r.whole_low), minutes: n(r.minutes), tailJ: n(r.tail_j), headJ: n(r.head_j),
    storedOpen: Number(r.stored_open), storedClose: Number(r.stored_close), capturedMs: n(r.captured_ms), wholeOpen: n(r.whole_open), wholeClose: n(r.whole_close),
    sourceBarCount: n(r.source_bar_count), certRevisionFound: tri(r.cert_revision_found), certContentOk: tri(r.cert_content_ok),
  }));
}
export const PREWARM_HEADER = ['symbol', 'prewarm_oldest_ms', 'prewarm_first_captured_ms', 'prewarm_rows', 'writeback_clusters', 'last_captured_ms'] as const;
/** Parses prewarm.csv rows; an empty cell is null, never zero (a count cell is a number). */
export function toPrewarmSymbols(rows: Array<Record<string, string>>): PrewarmSymbol[] {
  const n = (v: string) => (v === '' ? null : Number(v));
  return rows.map((r) => ({ symbol: r.symbol, oldestMs: n(r.prewarm_oldest_ms), firstCapturedMs: n(r.prewarm_first_captured_ms),
    rows: Number(r.prewarm_rows), writeBackClusters: Number(r.writeback_clusters), lastCapturedMs: n(r.last_captured_ms) }));
}
/** The latest recount end a run starting at nowMs may grade: 20 minutes of arrival lag, floored to a bucket boundary. */
export function latestRecountEnd(nowMs: number): number { return bucketOf(nowMs - 20 * 60_000); }
export const SNAPSHOT_HEADER = ['module_name', 'exchange', 'asset_class', 'strategy', 'regime', 'constant_name', 'value', 'updated_at', 'updated_by'] as const;

export function symbolsSql(toIso: string): string {
  return assertNoBackslash(`SELECT DISTINCT symbol FROM xstock_spot_ohlc_15m_snapshot
 WHERE bucket_ts >= ${isoLiteral(toIso)}::timestamptz - interval '24 hours' AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol;`);
}

/**
 * The running build, pinned the way Langston accepts (1587096177990697044): the deploy clone's reflog boundary line (the
 * newest `reset: moving to`, which dt-deploy writes) plus each pm2 process's restart count and start time. A process that
 * started AFTER that reset runs that reset's sha. `dist/BUILD_SHA` and the clone HEAD are recorded too, but they are claims
 * about what dt-deploy did, not about the process, so neither alone pins it. Throws on any unexpected shape: a failed read
 * refuses, never passes. Only the four pm2 fields are taken; the process environment is never read off the server.
 */
export interface ReflogEntry { sha: string; atIso: string; subject: string; line: string }
export interface Pm2App { pid: number; restarts: number; upSinceIso: string; status: string }
export interface ServingRead { buildSha: string; head: string; reflog: ReflogEntry[]; boundary: ReflogEntry | null; apps: Pm2App[] }
export function parseServingRead(out: string): ServingRead {
  const lines = out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const bad = (why: string) => new Error(`serving read: ${why} in ${JSON.stringify(out.slice(0, 300))}`);
  const b = /^BUILD_SHA ([0-9a-f]{40})$/.exec(lines[0] ?? '');
  const h = /^HEAD ([0-9a-f]{40})$/.exec(lines[1] ?? '');
  if (!b || !h) throw bad('no BUILD_SHA and HEAD lines first');
  const reflog: ReflogEntry[] = [];
  const apps: Pm2App[] = [];
  for (const l of lines.slice(2)) {
    const r = /^REFLOG ([0-9a-f]{40}) HEAD@\{([^}]+)\} (.*)$/.exec(l);
    if (r) {
      if (!Number.isFinite(Date.parse(r[2]))) throw bad(`reflog time ${r[2]}`);
      reflog.push({ sha: r[1], atIso: new Date(Date.parse(r[2])).toISOString(), subject: r[3], line: l });
      continue;
    }
    const a = /^PM2APP ([0-9]+) ([0-9]+) ([0-9]+) ([a-z_-]+)$/.exec(l);
    if (a) { apps.push({ pid: Number(a[1]), restarts: Number(a[2]), upSinceIso: new Date(Number(a[3])).toISOString(), status: a[4] }); continue; }
    throw bad(`unexpected line ${JSON.stringify(l)}`);
  }
  if (reflog.length === 0) throw bad('no reflog lines');
  if (apps.length === 0) throw bad('no dawntrader process in pm2');
  return { buildSha: b[1], head: h[1], reflog, boundary: reflog.find((e) => e.subject.startsWith('reset: moving to')) ?? null, apps };
}
/** Why the read does NOT pin `expect` as the running build (empty = pinned). */
export function servingProblems(s: ServingRead, expect: string): string[] {
  const out: string[] = [];
  if (s.boundary === null) out.push('no reset line in the reflog read');
  else {
    if (s.boundary.sha !== expect) out.push(`reflog boundary is ${s.boundary.sha}`);
    for (const a of s.apps) if (Date.parse(a.upSinceIso) <= Date.parse(s.boundary.atIso)) out.push(`pid ${a.pid} started ${a.upSinceIso}, not after the reset at ${s.boundary.atIso}`);
  }
  if (s.buildSha !== expect) out.push(`dist/BUILD_SHA is ${s.buildSha}`);
  if (s.head !== expect) out.push(`clone HEAD is ${s.head}`);
  for (const a of s.apps) if (a.status !== 'online') out.push(`pid ${a.pid} is ${a.status}`);
  return out;
}
/**
 * The interval check: two endpoint reads sample the ends, the reflog covers the middle (Langston 1587096177990697044 item 1).
 * Fails on any `reset: moving to` line stamped inside [startMs, endMs] or a changed boundary line. A restart on the same
 * build is recorded, not failed: the read grades stored and recounted bars, which a restart of the same code does not move.
 */
export function spanCheck(start: ServingRead, end: ServingRead, startMs: number, endMs: number): { verdict: 'PASS' | 'FAIL'; resetsInSpan: string[]; boundaryAtStart: string | null; boundaryAtEnd: string | null; restartsAtStart: number[]; restartsAtEnd: number[] } {
  const resetsInSpan = end.reflog.filter((e) => e.subject.startsWith('reset: moving to') && Date.parse(e.atIso) >= startMs && Date.parse(e.atIso) <= endMs).map((e) => e.line);
  const boundaryAtStart = start.boundary?.line ?? null;
  const boundaryAtEnd = end.boundary?.line ?? null;
  return {
    verdict: resetsInSpan.length === 0 && boundaryAtStart === boundaryAtEnd ? 'PASS' : 'FAIL', resetsInSpan, boundaryAtStart, boundaryAtEnd,
    restartsAtStart: start.apps.map((a) => a.restarts), restartsAtEnd: end.apps.map((a) => a.restarts),
  };
}
/**
 * The tables this read touches (every SQL builder it calls, test-checked), so the pool rule's "a burst names our query"
 * leg sees this read's own tables, not row 107's (whose list has no 1m table).
 */
export const READ_TABLES = ['xstock_spot_ohlc_15m_snapshot', 'xstock_spot_ohlc_1m', 'module_constants', 'xstock_bar_aggregate_revision'] as const;
export const READ_SITE_RX = new RegExp(READ_TABLES.join('|'));
export const POOL_LIVE_WITHIN_MS = 5 * 60_000;
/**
 * The pool rows at a moment, recorded at the start and the end (Langston 1587104424470962197 item 1): 204 of 209 recent
 * wait rows name the ticker-snapshot family, so a row minted inside the run is not evidence of a condition that was already
 * there, and without both ends the run's own load cannot be separated from the box's. Never acked, never hand-resolved.
 */
function readPoolState(sinceMs: number): unknown {
  try {
    const out = execFileSync('ssh', ['-o', 'BatchMode=yes', STAGING_DEPLOY, 'python3', '-', new Date(sinceMs).toISOString()], { input: POOL_CHECK_PY, encoding: 'utf8' });
    const read = readPoolRows(out);
    return { at: iso(Date.now()), ...(typeof read === 'string' ? { unreadable: read } : read) };
  } catch (e) { return { at: iso(Date.now()), unreadable: (e as Error).message.split('\n')[0] }; }
}
const STAGING_DEPLOY = 'deploy@188.245.193.8';
const PM2_FIELDS = 'let s="";process.stdin.on("data",(d)=>s+=d).on("end",()=>{const a=JSON.parse(s.slice(s.indexOf("[")));'
  + 'for(const p of a)if(p.name==="dawntrader")console.log("PM2APP",p.pid,p.pm2_env.restart_time,p.pm2_env.pm_uptime,p.pm2_env.status)})';
export const SERVING_COMMAND = 'D=/home/deploy/dawntrader && B=$(cat $D/dist/BUILD_SHA) && H=$(git -C $D rev-parse HEAD) && echo "BUILD_SHA $B" && echo "HEAD $H"'
  + ` && git -C $D reflog --date=iso-strict --format='REFLOG %H %gd %gs' -n 400 HEAD && pm2 jlist | node -e '${PM2_FIELDS}'`;
function readServing(): ServingRead & { at: string } {
  const out = execFileSync('ssh', ['-o', 'BatchMode=yes', STAGING_DEPLOY, SERVING_COMMAND], { encoding: 'utf8' });
  return { ...parseServingRead(out), at: iso(Date.now()) };
}

/**
 * The read's windows: history for the stored/whole series, and the raw 1m span the live part of either arm can reach.
 * `reachToMs` (the control window's end, on a 15m boundary) stretches both spans forward when the control sits after the
 * last moment — the Dec 29 read's control is 00:00-03:00Z, after a session whose moments end 21:00Z. Safe for the arms:
 * each cuts its series at its own moment (stored and whole bars below the live boundary, minutes visible by `t`), so bars
 * after the last moment reach no arm; they are read for the control and the recount only.
 */
export function windows(fromMs: number, toMs: number, historyDays: number, reachToMs: number | null = null): { histFrom: string; histTo: string; minFrom: string; minTo: string } {
  const histTo = Math.max(bucketOf(toMs) + BUCKET_MS, reachToMs ?? -Infinity);
  return {
    histFrom: iso(bucketOf(fromMs) - historyDays * 86_400_000),
    histTo: iso(histTo),
    minFrom: iso(bucketOf(fromMs - LIVE_WINDOW_MS) - BUCKET_MS),
    minTo: iso(Math.max(toMs, reachToMs ?? -Infinity)),
  };
}

async function main(): Promise<void> {
  const out = path.resolve(arg('out'));
  if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`${out} already holds files; use a new directory`);
  fs.mkdirSync(out, { recursive: true });
  const fromMs = Date.parse(arg('moments-from'));
  const toMs = Date.parse(arg('moments-to'));
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs) || toMs < fromMs) throw new Error('--moments-from/--moments-to must be ISO times, from <= to');
  if (toMs > Date.now()) throw new Error('--moments-to is in the future');
  const step = int('step-minutes');
  const chunk = int('chunk');
  const atrEnd = process.argv.includes('--atr-end') ? arg('atr-end') : null;
  const opt = (name: string) => (process.argv.includes(`--${name}`) ? arg(name) : null);
  const control = [opt('control-from'), opt('control-to')];
  const w = windows(fromMs, toMs, int('history-days'), control[1] === null ? null : Date.parse(control[1]));
  if ((control[0] === null) !== (control[1] === null)) throw new Error('--control-from and --control-to go together');
  if (control[0] !== null) {
    const [cf, ct] = control.map((x) => Date.parse(x as string));
    if (!(ct > cf) || cf % BUCKET_MS !== 0 || ct % BUCKET_MS !== 0) throw new Error('the control window must be non-empty and on 15m boundaries');
    if (cf < Date.parse(w.histFrom) || ct > Date.parse(w.histTo)) throw new Error('the control window must sit inside the history window');
  }
  if (control[0] !== null) {
    const problem = controlWindowProblem(Date.parse(control[0] as string), Date.parse(control[1] as string), Date.now());
    if (problem !== null) throw new Error(`the control window ${problem}`);
    // The TypeScript recount is checked on the control window from the raw minutes, so the minutes read must cover it.
    if (Date.parse(control[0] as string) < Date.parse(w.minFrom) || Date.parse(control[1] as string) > Date.parse(w.minTo))
      throw new Error(`the control window must sit inside the minutes span ${w.minFrom} to ${w.minTo}`);
  }
  const recount = [opt('recount-from'), opt('recount-to')];
  if ((recount[0] === null) !== (recount[1] === null)) throw new Error('--recount-from and --recount-to go together');
  if (recount[0] !== null) {
    const [rf, rt] = recount.map((x) => Date.parse(x as string));
    if (!(rt > rf) || rf % BUCKET_MS !== 0 || rt % BUCKET_MS !== 0) throw new Error('the recount window must be non-empty and on 15m boundaries');
    if (rt > latestRecountEnd(Date.now())) throw new Error(`the recount window must end by ${iso(latestRecountEnd(Date.now()))} (20 minutes of arrival lag)`);
  }
  const lastPrewarm = opt('last-prewarm');
  if ((recount[0] === null) !== (lastPrewarm === null)) throw new Error('--last-prewarm goes with --recount-from/--recount-to, and is required there');
  if (lastPrewarm !== null && !(Date.parse(lastPrewarm) < Date.now())) throw new Error('--last-prewarm must be a time before now');
  // The first [SNAPSHOT_WRITEBACK] line after the prewarm, read from the app log by hand (Langston r3 ruling item 1); the
  // exposure split is VOID when it is more than one bucket after the prewarm.
  const firstWriteBack = opt('first-writeback');
  if ((lastPrewarm === null) !== (firstWriteBack === null)) throw new Error('--first-writeback goes with --last-prewarm, and is required there');
  if (firstWriteBack !== null && !Number.isFinite(Date.parse(firstWriteBack))) throw new Error('--first-writeback must be a time');
  const prewarmWin = [opt('prewarm-captured-from'), opt('prewarm-captured-to')];
  if ((lastPrewarm === null) !== (prewarmWin[0] === null) || (prewarmWin[0] === null) !== (prewarmWin[1] === null))
    throw new Error('--prewarm-captured-from and --prewarm-captured-to go with --last-prewarm, and are required there');
  if (prewarmWin[0] !== null) {
    const [pf, pt] = prewarmWin.map((x) => Date.parse(x as string));
    if (!(pt > pf) || !(pt < Date.now())) throw new Error('the prewarm capture window must be non-empty and before now');
  }
  const expectServing = opt('expect-serving');
  if (expectServing !== null && !/^[0-9a-f]{40}$/.test(expectServing)) throw new Error('--expect-serving takes a full 40-character sha');
  const ungraded = process.argv.includes('--ungraded');
  if ((expectServing === null) === !ungraded) throw new Error('pass exactly one of --expect-serving <sha> (a graded run) or --ungraded');
  const launchFrom = opt('dispatch-from');
  const launchBefore = opt('dispatch-before');
  if ((launchFrom === null) !== (launchBefore === null)) throw new Error('--dispatch-from and --dispatch-before go together');
  const startGate = launchFrom !== null && launchBefore !== null
    ? boundReadStart((beforeDispatch) => sshTransport(undefined, beforeDispatch), Date.parse(launchFrom), Date.parse(launchBefore))
    : null;
  const client = new DtSqlClient(startGate?.transport ?? sshTransport(), { maxQueryCalls: int('max-calls'), ...DT_SQL_BUSY_DEFAULTS });
  // Start rule (PM 1587109037290299525): only LIVE contention holds the start — an open wait row whose last activity is
  // within one 5-minute flush. Later calls keep PM's stop rule unchanged (wait over 5 s, acquire timeout, own burst).
  const pool = sshPoolCheck(undefined, READ_SITE_RX, POOL_LIVE_WITHIN_MS);
  const startMs = Date.now();
  // The moments' phase against the 15m grid sets the measured cut size: aligned moments lose one minute from one bucket, a
  // :07 phase loses seven (Langston 1587100430804984039). Recorded, so the report names it.
  const phaseMinutes = ((fromMs % BUCKET_MS) + BUCKET_MS) % BUCKET_MS / 60_000;
  // The harness's own ref, read from the checkout it runs in (Langston: the run ref is a read-site; stamp the actual sha, never
  // one quoted in a post). A graded run refuses on a dirty tree: its numbers would belong to no commit.
  const here = path.dirname(fileURLToPath(import.meta.url));
  const harnessHead = execFileSync('git', ['-C', here, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const harnessDirty = execFileSync('git', ['-C', here, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() !== '';
  if (!/^[0-9a-f]{40}$/.test(harnessHead)) throw new Error(`harness HEAD unreadable: ${harnessHead}`);
  if (harnessDirty && !ungraded) throw new Error(`harness tree at ${harnessHead} has uncommitted changes; a graded run needs a clean checkout`);
  const run: Record<string, any> = { status: 'INCOMPLETE', graded: !ungraded, harness: { head: harnessHead, dirty: harnessDirty }, startedAt: iso(startMs), windows: w, moments: { from: iso(fromMs), to: iso(toMs), step, phaseMinutes }, calls: [] };
  if (startGate !== null) run.startWindow = startGate.receipt;
  const save = () => fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...run, dtSqlLog: client.log }, null, 1));
  const sec = statementTimeoutSeconds(1);
  let first = true;

  const call = async (label: string, sql: string, header: readonly string[]): Promise<string> => {
    const stop = await pool(startMs, first);
    first = false;
    if (stop !== null) throw new Error(`${label}: pool rule stop — ${stop}`);
    const text = await client.queryCsv(label, `${timeoutStatement(sec)}\n${sql}`);
    const csv = oneResult(label, text, sec, header);
    run.calls.push({ label, wallMs: client.lastWallMs, rows: parseCsv(csv).length, sha256: crypto.createHash('sha256').update(csv).digest('hex') });
    save();
    return csv;
  };

  try {
    run.servingAtStart = readServing();
    run.poolAtStart = readPoolState(startMs - 3_600_000);
    save();
    // A graded run is refused HERE, before any database call, when the start read does not pin the expected build.
    if (expectServing !== null) {
      const problems = servingProblems(run.servingAtStart, expectServing);
      if (problems.length) { run.status = 'NOT A BEFORE-FIX RUN'; run.servingGuard = { expected: expectServing, verdict: 'FAIL at start', problems }; save(); throw new Error(`not a before-fix run: ${problems.join('; ')}`); }
    }
    const symbols = parseCsv(await call('symbols', symbolsSql(iso(toMs)), SYMBOLS_HEADER)).map((r) => r.symbol as string);
    if (symbols.length === 0) throw new Error('no xStock symbol has a stored bar in the 24 h before --moments-to');
    run.symbols = symbols;
    const snap = parseCsv(await call('settings snapshot', SETTINGS_SNAPSHOT_SQL, SNAPSHOT_HEADER));
    fs.writeFileSync(path.join(out, 'snapshot.json'), JSON.stringify(toSnapshotRows(snap as any)));
    const parts: Record<string, string[]> = { stored: [], whole: [], minutes: [], ...(recount[0] !== null ? { recount: [], prewarm: [] } : {}) };
    for (let i = 0; i < symbols.length; i += chunk) {
      const s = symbols.slice(i, i + chunk);
      const tag = `${i / chunk + 1}/${Math.ceil(symbols.length / chunk)}`;
      if (control[0] !== null && !run.controlVoid) {
        const problem = controlWindowProblem(Date.parse(control[0] as string), Date.parse(control[1] as string), Date.now());
        if (problem !== null) run.controlVoid = `stored ${tag} read at ${iso(Date.now())}: the control window ${problem}`;
      }
      parts.stored.push(await call(`stored ${tag}`, storedSql(s, w.histFrom, w.histTo), STORED_HEADER));
      if (run.storedFirstMs === undefined) run.storedFirstMs = Date.now();
      parts.whole.push(await call(`whole ${tag}`, wholeSql(s, w.histFrom, w.histTo), WHOLE_HEADER));
      parts.minutes.push(await call(`minutes ${tag}`, minutesSql(s, w.minFrom, w.minTo), MINUTES_HEADER));
      if (recount[0] !== null) {
        parts.recount.push(await call(`recount ${tag}`, recountSql(s, recount[0] as string, recount[1] as string), RECOUNT_HEADER));
        parts.prewarm.push(await call(`prewarm ${tag}`, prewarmSql(s, prewarmWin[0] as string, prewarmWin[1] as string), PREWARM_HEADER));
      }
    }
    for (const [name, list] of Object.entries(parts)) {
      const body = list.map((c) => c.split('\n').slice(1).filter(Boolean).join('\n')).filter(Boolean).join('\n');
      fs.writeFileSync(path.join(out, `${name}.csv`), `${list[0].split('\n')[0]}\n${body}\n`);
    }
    if (recount[0] !== null) {
      const rows = toRecountRows(parseCsv(fs.readFileSync(path.join(out, 'recount.csv'), 'utf8')) as any);
      const prewarm = toPrewarmSymbols(parseCsv(fs.readFileSync(path.join(out, 'prewarm.csv'), 'utf8')) as any);
      run.recount = { from: recount[0], to: recount[1], lagMinutes: 20, prewarmCaptured: { from: prewarmWin[0], to: prewarmWin[1] } };
      // Known-good arm: the store still held these whole when the FIRST stored chunk was read (conservative for later chunks).
      const knownGoodFrom = bucketOf(run.storedFirstMs) - 22 * BUCKET_MS;
      fs.writeFileSync(path.join(out, 'recount-summary.json'), JSON.stringify({ ...run.recount, ...summarizeRecount(rows, 50, knownGoodFrom, Date.parse(lastPrewarm as string), run.storedFirstMs, Date.parse(firstWriteBack as string), prewarm) }, null, 1));
    }
    fs.writeFileSync(path.join(out, 'moments.json'), JSON.stringify({ fromIso: iso(fromMs), toIso: iso(toMs), stepMinutes: step, atrEndIso: atrEnd, controlFromIso: control[0], controlToIso: control[1], controlVoid: run.controlVoid ?? null }));
    run.servingAtEnd = readServing();
    run.poolAtEnd = readPoolState(startMs);
    run.span = spanCheck(run.servingAtStart, run.servingAtEnd, startMs, Date.now());
    if (run.span.verdict !== 'PASS') { run.status = 'BUILD MOVED DURING THE READ'; save(); throw new Error(`build moved during the read: ${run.span.resetsInSpan.join(' | ') || 'boundary line changed'}`); }
    if (expectServing !== null) {
      const problems = servingProblems(run.servingAtEnd, expectServing);
      run.servingGuard = { expected: expectServing, verdict: problems.length ? 'FAIL at end' : 'PASS', problems };
      if (problems.length) { run.status = 'NOT A BEFORE-FIX RUN'; save(); throw new Error(`not a before-fix run at the end: ${problems.join('; ')}`); }
    }
    run.status = 'COMPLETE';
    run.finishedAt = iso(Date.now());
    save();
    console.log(`REGIME-AB READ OK — ${out} (${symbols.length} symbols, ${client.callsUsed} dt-sql calls)`);
  } catch (e) {
    if (e instanceof ReadStartSlipped) run.status = 'SLIPPED';
    run.error = (e as Error).message;
    save();
    console.error(`REGIME-AB READ STOPPED: ${(e as Error).message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`REGIME-AB READ FAILED: ${(err as Error).message}`); process.exitCode = 1; });
}
