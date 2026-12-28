/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B + ATR read, the DATA step. Read-only, through
 * `dt-sql` only (KD-96), one statement per call under its own statement timeout, PM's pool rule checked before every call.
 * Run only in a slot PM has cleared, on the day.
 *
 *   npx tsx server/scripts/w20c/regime-ab-707-read.ts --out <dir> --moments-from <iso> --moments-to <iso> --step-minutes 15 \
 *     --history-days <n> --chunk <symbols per call> --max-calls <n> [--atr-end <iso>] \
 *     [--control-from <iso> --control-to <iso>] [--span-from <iso> --span-to <iso>] [--expect-serving <40-char sha>] \
 *     [--recount-from <iso> --recount-to <iso>]
 *
 *   --recount-from/--recount-to  KD-286's before-fix control (PM 1587076909437554743): every stored 15m bar starting in the
 *     window, recounted from the 1m record and classed match / cut / revised / no-source (`recountSql`, `classifyRecount`);
 *     writes recount.csv and recount-summary.json (hit counts, symbols and bars compared, a sample of cut bars). The window
 *     ends at least 20 minutes before the run starts, so no graded bucket is still inside the arrival lag.
 *
 *   --control-from/--control-to  the positive-control window (15m boundaries, inside the history window): buckets that
 *     were still inside the live overlay when the read ran; the engine step checks stored == recount there.
 *   --span-from/--span-to  one more call (Langston 1587072945212104767): per strong_bull_trend / vwap_pullback xStock
 *     paper open in that window, the hours the 15 stored bars ending at its settled bucket span (`spanSql`).
 *   --expect-serving  the serving build is read at the start and at the end (git HEAD of the app checkout and the pm2
 *     pid); both shas must equal this one or the run is NOT a before-fix run (PM 1587074053020188713 guard). A restart
 *     on the same build is recorded, not refused.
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
import { DtSqlClient, DT_SQL_BUSY_DEFAULTS, csvBlocks, parseCsv } from './dt-sql-client';
import { SETTINGS_SNAPSHOT_SQL, sshPoolCheck, sshTransport, toSnapshotRows } from './extract';
import { assertNoBackslash, isoLiteral, pgDurationMs, statementTimeoutSeconds, timeoutStatement } from './extract-sql';
import { BUCKET_MS, LIVE_WINDOW_MS, bucketOf, minutesSql, recountSql, storedSql, summarizeRecount, wholeSql, type RecountRow } from './regime-ab-707';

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
export const SPAN_HEADER = ['trade_id', 'symbol', 'strategy', 'entry_time', 'decided_at', 'settled_bucket_ts', 'stop_matched', 'ind_atr', 'bars', 'oldest_bucket', 'newest_bucket', 'span_hours'] as const;
export const RECOUNT_HEADER = ['symbol', 'timestamp', 'stored_volume', 'stored_high', 'stored_low', 'certified', 'whole_volume', 'whole_high', 'whole_low', 'minutes', 'tail_j'] as const;
/** Parses recount.csv rows into the engine's shape; an empty cell is null, never zero. */
export function toRecountRows(rows: Array<Record<string, string>>): RecountRow[] {
  const n = (v: string) => (v === '' ? null : Number(v));
  return rows.map((r) => ({
    symbol: r.symbol, timestamp: Number(r.timestamp), storedVolume: Number(r.stored_volume), storedHigh: Number(r.stored_high), storedLow: Number(r.stored_low),
    certified: r.certified === 't' || r.certified === 'true', wholeVolume: n(r.whole_volume), wholeHigh: n(r.whole_high), wholeLow: n(r.whole_low), minutes: n(r.minutes), tailJ: n(r.tail_j),
  }));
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
 * Langston's span query: per strong_bull_trend / vwap_pullback xStock paper open with entry_time in [fromIso, toIso), its
 * decision row (the newest provenance row for the same symbol and strategy in the 15 minutes before the entry, preferring
 * one whose stop equals the trade's) and the hours from the oldest of the 15 stored bars ending at that decision's settled
 * bucket to the settled bucket. 15 x 15m is 3.5 h between the first and last bar start, so a longer span is the thin-name
 * signature. LIMITS: the stored bars are TODAY's rows (a bucket created or rewritten later reads as it is now); a trade
 * with no decision row in the 15 minutes reads with empty decision columns, counted, never dropped.
 */
export function spanSql(fromIso: string, toIso: string): string {
  return assertNoBackslash(`WITH opens AS (
  SELECT t.id, t.symbol, t.strategy, t.entry_time, t.stop_price
    FROM trades t
   WHERE t.asset_class = 'xstock' AND t.mode = 'paper' AND t.strategy IN ('strong_bull_trend', 'vwap_pullback')
     AND t.entry_time >= ${isoLiteral(fromIso)} AND t.entry_time < ${isoLiteral(toIso)}
), dec AS (
  SELECT o.*, p.captured_at AS decided_at, p.settled_bucket_ts, p.ind_atr, p.resolved_stop_price
    FROM opens o
    LEFT JOIN LATERAL (
      SELECT q.captured_at, q.settled_bucket_ts, q.ind_atr, q.resolved_stop_price
        FROM signal_eval_provenance q
       WHERE q.symbol = o.symbol AND q.strategy = o.strategy AND q.asset_class = 'xstock'
         AND q.captured_at <= o.entry_time AND q.captured_at > o.entry_time - interval '15 minutes'
       ORDER BY (q.resolved_stop_price = o.stop_price) DESC NULLS LAST, q.captured_at DESC
       LIMIT 1) p ON true
)
SELECT d.id AS trade_id, d.symbol, d.strategy, d.entry_time, d.decided_at, d.settled_bucket_ts,
       (d.resolved_stop_price = d.stop_price) AS stop_matched, d.ind_atr,
       w.bars, w.oldest_bucket, w.newest_bucket,
       round((extract(epoch from (d.settled_bucket_ts - w.oldest_bucket)) / 3600)::numeric, 3) AS span_hours
  FROM dec d
  LEFT JOIN LATERAL (
    SELECT count(*) AS bars, min(z.bucket_ts) AS oldest_bucket, max(z.bucket_ts) AS newest_bucket
      FROM (SELECT s.bucket_ts FROM xstock_spot_ohlc_15m_snapshot s
             WHERE s.symbol = d.symbol AND s.bucket_ts <= d.settled_bucket_ts
             ORDER BY s.bucket_ts DESC LIMIT 15) z) w ON d.settled_bucket_ts IS NOT NULL
 ORDER BY d.entry_time, d.id;`);
}

/** Reads the serving build on staging: the app checkout's HEAD and the pm2 pid. Throws when either line is not the expected shape. */
export function parseServing(out: string): { sha: string; pid: string } {
  const lines = out.trim().split(/\r?\n/);
  if (lines.length !== 2 || !/^[0-9a-f]{40}$/.test(lines[0]) || !/^[0-9]+$/.test(lines[1])) throw new Error(`serving read: unexpected output ${JSON.stringify(out.slice(0, 200))}`);
  return { sha: lines[0], pid: lines[1] };
}
const STAGING_DEPLOY = 'deploy@188.245.193.8';
function readServing(): { sha: string; pid: string; at: string } {
  const out = execFileSync('ssh', ['-o', 'BatchMode=yes', STAGING_DEPLOY, 'git -C /home/deploy/dawntrader rev-parse HEAD && pm2 pid dawntrader'], { encoding: 'utf8' });
  return { ...parseServing(out), at: iso(Date.now()) };
}

/** The read's windows: history for the stored/whole series, and the raw 1m span the live part of either arm can reach. */
export function windows(fromMs: number, toMs: number, historyDays: number): { histFrom: string; histTo: string; minFrom: string; minTo: string } {
  const histTo = bucketOf(toMs) + BUCKET_MS;
  return {
    histFrom: iso(bucketOf(fromMs) - historyDays * 86_400_000),
    histTo: iso(histTo),
    minFrom: iso(bucketOf(fromMs - LIVE_WINDOW_MS) - BUCKET_MS),
    minTo: iso(toMs),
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
  const w = windows(fromMs, toMs, int('history-days'));
  const atrEnd = process.argv.includes('--atr-end') ? arg('atr-end') : null;
  const opt = (name: string) => (process.argv.includes(`--${name}`) ? arg(name) : null);
  const control = [opt('control-from'), opt('control-to')];
  if ((control[0] === null) !== (control[1] === null)) throw new Error('--control-from and --control-to go together');
  if (control[0] !== null) {
    const [cf, ct] = control.map((x) => Date.parse(x as string));
    if (!(ct > cf) || cf % BUCKET_MS !== 0 || ct % BUCKET_MS !== 0) throw new Error('the control window must be non-empty and on 15m boundaries');
    if (cf < Date.parse(w.histFrom) || ct > Date.parse(w.histTo)) throw new Error('the control window must sit inside the history window');
  }
  const span = [opt('span-from'), opt('span-to')];
  if ((span[0] === null) !== (span[1] === null)) throw new Error('--span-from and --span-to go together');
  if (span[0] !== null && !(Date.parse(span[1] as string) > Date.parse(span[0] as string))) throw new Error('--span-from must be before --span-to');
  const recount = [opt('recount-from'), opt('recount-to')];
  if ((recount[0] === null) !== (recount[1] === null)) throw new Error('--recount-from and --recount-to go together');
  if (recount[0] !== null) {
    const [rf, rt] = recount.map((x) => Date.parse(x as string));
    if (!(rt > rf) || rf % BUCKET_MS !== 0 || rt % BUCKET_MS !== 0) throw new Error('the recount window must be non-empty and on 15m boundaries');
    if (rt > latestRecountEnd(Date.now())) throw new Error(`the recount window must end by ${iso(latestRecountEnd(Date.now()))} (20 minutes of arrival lag)`);
  }
  const expectServing = opt('expect-serving');
  if (expectServing !== null && !/^[0-9a-f]{40}$/.test(expectServing)) throw new Error('--expect-serving takes a full 40-character sha');
  const client = new DtSqlClient(sshTransport(), { maxQueryCalls: int('max-calls'), ...DT_SQL_BUSY_DEFAULTS });
  const pool = sshPoolCheck();
  const startMs = Date.now();
  const run: Record<string, any> = { status: 'INCOMPLETE', startedAt: iso(startMs), windows: w, moments: { from: iso(fromMs), to: iso(toMs), step }, calls: [] };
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
    save();
    const symbols = parseCsv(await call('symbols', symbolsSql(iso(toMs)), SYMBOLS_HEADER)).map((r) => r.symbol as string);
    if (symbols.length === 0) throw new Error('no xStock symbol has a stored bar in the 24 h before --moments-to');
    run.symbols = symbols;
    const snap = parseCsv(await call('settings snapshot', SETTINGS_SNAPSHOT_SQL, SNAPSHOT_HEADER));
    fs.writeFileSync(path.join(out, 'snapshot.json'), JSON.stringify(toSnapshotRows(snap as any)));
    const parts: Record<string, string[]> = { stored: [], whole: [], minutes: [], ...(recount[0] !== null ? { recount: [] } : {}) };
    for (let i = 0; i < symbols.length; i += chunk) {
      const s = symbols.slice(i, i + chunk);
      const tag = `${i / chunk + 1}/${Math.ceil(symbols.length / chunk)}`;
      parts.stored.push(await call(`stored ${tag}`, storedSql(s, w.histFrom, w.histTo), STORED_HEADER));
      parts.whole.push(await call(`whole ${tag}`, wholeSql(s, w.histFrom, w.histTo), WHOLE_HEADER));
      parts.minutes.push(await call(`minutes ${tag}`, minutesSql(s, w.minFrom, w.minTo), MINUTES_HEADER));
      if (recount[0] !== null) parts.recount.push(await call(`recount ${tag}`, recountSql(s, recount[0] as string, recount[1] as string), RECOUNT_HEADER));
    }
    for (const [name, list] of Object.entries(parts)) {
      const body = list.map((c) => c.split('\n').slice(1).filter(Boolean).join('\n')).filter(Boolean).join('\n');
      fs.writeFileSync(path.join(out, `${name}.csv`), `${list[0].split('\n')[0]}\n${body}\n`);
    }
    if (recount[0] !== null) {
      const rows = toRecountRows(parseCsv(fs.readFileSync(path.join(out, 'recount.csv'), 'utf8')) as any);
      run.recount = { from: recount[0], to: recount[1], lagMinutes: 20 };
      fs.writeFileSync(path.join(out, 'recount-summary.json'), JSON.stringify({ ...run.recount, ...summarizeRecount(rows) }, null, 1));
    }
    if (span[0] !== null) fs.writeFileSync(path.join(out, 'span.csv'), await call('span', spanSql(span[0] as string, span[1] as string), SPAN_HEADER));
    fs.writeFileSync(path.join(out, 'moments.json'), JSON.stringify({ fromIso: iso(fromMs), toIso: iso(toMs), stepMinutes: step, atrEndIso: atrEnd, controlFromIso: control[0], controlToIso: control[1] }));
    run.servingAtEnd = readServing();
    if (expectServing !== null) {
      const ok = run.servingAtStart.sha === expectServing && run.servingAtEnd.sha === expectServing;
      run.servingGuard = { expected: expectServing, verdict: ok ? 'PASS' : 'FAIL — not a before-fix run' };
      if (!ok) { run.status = 'NOT A BEFORE-FIX RUN'; save(); throw new Error(`serving build moved: start ${run.servingAtStart.sha}, end ${run.servingAtEnd.sha}, expected ${expectServing}`); }
    }
    run.status = 'COMPLETE';
    run.finishedAt = iso(Date.now());
    save();
    console.log(`REGIME-AB READ OK — ${out} (${symbols.length} symbols, ${client.callsUsed} dt-sql calls)`);
  } catch (e) {
    run.error = (e as Error).message;
    save();
    console.error(`REGIME-AB READ STOPPED: ${(e as Error).message}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`REGIME-AB READ FAILED: ${(err as Error).message}`); process.exitCode = 1; });
}
