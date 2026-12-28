/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B + ATR read, the DATA step. Read-only, through
 * `dt-sql` only (KD-96), one statement per call under its own statement timeout, PM's pool rule checked before every call.
 * Run only in a slot PM has cleared, on the day.
 *
 *   npx tsx server/scripts/w20c/regime-ab-707-read.ts --out <dir> --moments-from <iso> --moments-to <iso> --step-minutes 15 \
 *     --history-days <n> --chunk <symbols per call> --max-calls <n> [--atr-end <iso>]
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
import { DtSqlClient, DT_SQL_BUSY_DEFAULTS, csvBlocks, parseCsv } from './dt-sql-client';
import { SETTINGS_SNAPSHOT_SQL, sshPoolCheck, sshTransport, toSnapshotRows } from './extract';
import { assertNoBackslash, isoLiteral, pgDurationMs, statementTimeoutSeconds, timeoutStatement } from './extract-sql';
import { BUCKET_MS, LIVE_WINDOW_MS, bucketOf, minutesSql, storedSql, wholeSql } from './regime-ab-707';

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
export const SNAPSHOT_HEADER = ['module_name', 'exchange', 'asset_class', 'strategy', 'regime', 'constant_name', 'value', 'updated_at', 'updated_by'] as const;

export function symbolsSql(toIso: string): string {
  return assertNoBackslash(`SELECT DISTINCT symbol FROM xstock_spot_ohlc_15m_snapshot
 WHERE bucket_ts >= ${isoLiteral(toIso)}::timestamptz - interval '24 hours' AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol;`);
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
    const symbols = parseCsv(await call('symbols', symbolsSql(iso(toMs)), SYMBOLS_HEADER)).map((r) => r.symbol as string);
    if (symbols.length === 0) throw new Error('no xStock symbol has a stored bar in the 24 h before --moments-to');
    run.symbols = symbols;
    const snap = parseCsv(await call('settings snapshot', SETTINGS_SNAPSHOT_SQL, SNAPSHOT_HEADER));
    fs.writeFileSync(path.join(out, 'snapshot.json'), JSON.stringify(toSnapshotRows(snap as any)));
    const parts: Record<string, string[]> = { stored: [], whole: [], minutes: [] };
    for (let i = 0; i < symbols.length; i += chunk) {
      const s = symbols.slice(i, i + chunk);
      const tag = `${i / chunk + 1}/${Math.ceil(symbols.length / chunk)}`;
      parts.stored.push(await call(`stored ${tag}`, storedSql(s, w.histFrom, w.histTo), STORED_HEADER));
      parts.whole.push(await call(`whole ${tag}`, wholeSql(s, w.histFrom, w.histTo), WHOLE_HEADER));
      parts.minutes.push(await call(`minutes ${tag}`, minutesSql(s, w.minFrom, w.minTo), MINUTES_HEADER));
    }
    for (const [name, list] of Object.entries(parts)) {
      const body = list.map((c) => c.split('\n').slice(1).filter(Boolean).join('\n')).filter(Boolean).join('\n');
      fs.writeFileSync(path.join(out, `${name}.csv`), `${list[0].split('\n')[0]}\n${body}\n`);
    }
    fs.writeFileSync(path.join(out, 'moments.json'), JSON.stringify({ fromIso: iso(fromMs), toIso: iso(toMs), stepMinutes: step, atrEndIso: atrEnd }));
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
