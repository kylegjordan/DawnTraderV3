/**
 * T-W20C-SCALAR-LEG (row 107, #206) P1 + P1a + P2 + P8(c) — the extract driver. Reads the staging archive through
 * `dt-sql` only (KD-100: `DtSqlClient` is the one read path; no database client exists here) and writes the extract
 * directory that `replay.w20c.ts` replays:
 *   snapshot.json  every `module_constants` row (P2), in the shape the settings cache holds
 *   sample.csv     the `sampleSql` output, the P6 scan columns included
 *   bars.csv       the sampled symbols' stored 15-minute bars from (window start − MAX_BARS bars) to the window end
 *   counts.csv     the per-cell count at the same bounds (the database-side count the sample is checked against)
 *   coverage.csv   the left-join coverage (inner-join loss against the base denominator)
 *   manifest.json  bounds, the build, both horizon readings with their clocks, the counts, the prediction, the calls,
 *                  sha256 per file, and the clone's HEAD that ran it
 * prediction.json is written BEFORE the sample call: the per-cell draw predicted from the count (P8(c), "stated as a
 * prediction in the manifest before sampling").
 *
 * THE CALLS, at most seven and strictly one at a time (DT_SQL_LIMITS): (1) horizon (2) per-cell count (3) sample
 * (4) bars (5) coverage (6) settings snapshot (7) horizon again. A BUSY retry spends one of the seven, so a BUSY here
 * ends the run cleanly; the run never unlocks and never sends a signal to a running call. The reflog read (P1a) is ssh
 * only and touches no database.
 *
 * REFUSES — writing REFUSED.txt and no data files — when: the output directory already holds anything; the window ends
 * in the future, crosses a deploy, or has no deploy before it; either horizon reading cannot serve the window plus its
 * bar warm-up, or the two readings differ; the predicted draw exceeds SAMPLE_MAX_ROWS; the sample's per-cell rows differ
 * from the prediction (the population moved between the two calls); the bar read exceeds the run's stated bar bound;
 * the settings snapshot is empty; any query exits non-zero.
 *
 * Run (needs a PM slot; nothing here runs in CI):
 *   npx tsx server/scripts/w20c/extract.ts --out <empty dir> --from <ISO> --to <ISO> --asset-class xstock_spot \
 *     --strategies <a,b|*> --per-cell <n> --restart-gap-ms <n> --max-bar-rows <n>
 * Every argument is required; none has a default.
 */
import { execFileSync, spawn } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { HOT_HORIZON_SQL, decideEraWithWarmup, parseHorizonRows } from '../../services/data-archive/hot-horizon';
import { DtSqlClient, DtSqlRefusal, parseCsv, type DtSqlTransport } from './dt-sql-client';
import { barsSql, cellCountSql, coverageSql, sampleSql, scanWindowSeconds, type ExtractSpec } from './extract-sql';
import { boundToOneBuild, guardHorizons, parseDeployResets, type HorizonReading } from './build-window';
import { MAX_BARS, XSTOCK_BAR_INTERVAL_MS } from './bar-limits';

/** The per-call row bound the pre-audit pre-registered for the sample (P1, "≤ 5,000 rows per extract call"). */
export const SAMPLE_MAX_ROWS = 5000;
/** The tables the window reads; each must be inside its hot horizon for the window start minus the bar warm-up. */
export const HORIZON_TABLES: readonly string[] = ['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive', 'xstock_spot_ohlc_15m_snapshot'];
/** The prior bars the replay can ask for: MAX_BARS settled 15-minute bars before the window's first decision. */
export const BAR_WARMUP_MS = MAX_BARS * XSTOCK_BAR_INTERVAL_MS;

/** P2: the whole settings table; the replay seeds every module from it and any key it lacks throws at the database. */
export const SETTINGS_SNAPSHOT_SQL = `SELECT module_name, exchange, asset_class, strategy, regime, constant_name, value::text AS value,
       updated_at, updated_by
  FROM module_constants
 ORDER BY module_name, exchange, asset_class, strategy, regime, constant_name;
`;

const STAGING = 'deploy@188.245.193.8';

type Row = Record<string, string | null>;

export interface CellCount { arm: string; lane: string; n: number }
export interface CellPrediction extends CellCount { stride: number; predicted: number }

function whole(v: string | null, what: string): number {
  const n = Number(v);
  if (v === null || !Number.isInteger(n) || n < 0) throw new Error(`${what} is not a non-negative whole number: ${JSON.stringify(v)}`);
  return n;
}

export function parseCounts(rows: Row[]): CellCount[] {
  return rows.map((r) => {
    if (!r.arm || !r.lane) throw new Error(`count row without arm or lane: ${JSON.stringify(r)}`);
    return { arm: r.arm, lane: r.lane, n: whole(r.dedup_n, `count ${r.arm}/${r.lane}`) };
  });
}

/**
 * The draw per cell the sample SQL will return: it keeps rank rk where (rk − 1) % GREATEST(1, cell_n / target) = 0, and
 * Postgres integer division truncates, so the stride is max(1, floor(n / target)) and the draw is ceil(n / stride).
 * The neutered stride (the OBJ-0 control) keeps every row.
 */
export function predictDraw(counts: CellCount[], perCellTarget: number, neuterStride = false): CellPrediction[] {
  if (!Number.isInteger(perCellTarget) || perCellTarget <= 0) throw new Error(`per-cell target must be a positive whole number, got ${perCellTarget}`);
  return counts.map((c) => {
    const stride = neuterStride ? 1 : Math.max(1, Math.floor(c.n / perCellTarget));
    return { ...c, stride, predicted: Math.ceil(c.n / stride) };
  });
}

/** Compare the sample's rows per cell (and each row's cell_n) with the prediction; returns the first disagreement, or null. */
export function checkSampleAgainstPrediction(sample: Row[], prediction: CellPrediction[]): string | null {
  const key = (arm: string | null, lane: string | null) => `${arm}/${lane}`;
  const predicted = new Map(prediction.map((p) => [key(p.arm, p.lane), p]));
  const observed = new Map<string, number>();
  for (const r of sample) {
    const k = key(r.arm, r.lane);
    const p = predicted.get(k);
    if (!p) return `sample row ${r.archive_id} is in cell ${k}, which the count did not report`;
    if (whole(r.cell_n, `sample row ${r.archive_id} cell_n`) !== p.n) return `sample row ${r.archive_id} carries cell_n ${r.cell_n}; the count reported ${p.n} for ${k}`;
    observed.set(k, (observed.get(k) ?? 0) + 1);
  }
  for (const p of prediction) {
    const got = observed.get(key(p.arm, p.lane)) ?? 0;
    if (got !== p.predicted) return `cell ${key(p.arm, p.lane)}: predicted ${p.predicted} rows from a count of ${p.n}, the sample returned ${got}`;
  }
  return null;
}

/** P2: the settings rows in the cache's own shape. A null key column or an unparseable value refuses. */
export function toSnapshotRows(rows: Row[]): Array<Record<string, unknown>> {
  return rows.map((r, i) => {
    for (const k of ['module_name', 'exchange', 'asset_class', 'strategy', 'regime', 'constant_name', 'value']) {
      if (r[k] === null || r[k] === undefined) throw new Error(`settings snapshot row ${i}: ${k} is null`);
    }
    let value: unknown;
    try { value = JSON.parse(r.value as string); } catch { throw new Error(`settings snapshot row ${i} (${r.module_name}.${r.constant_name}): value is not JSON`); }
    return {
      moduleName: r.module_name, exchange: r.exchange, assetClass: r.asset_class, strategy: r.strategy, regime: r.regime,
      constantName: r.constant_name, value, updatedAt: r.updated_at, updatedBy: r.updated_by,
    };
  });
}

/** The horizon rows with each value parsed from its jsonb text, as the live readers receive it from pg. */
export function horizonRows(rows: Row[]): HorizonReading['rows'] {
  return rows.map((r) => {
    if (!r.constant_name || r.value === null) throw new Error(`horizon row without a key or value: ${JSON.stringify(r)}`);
    let value: unknown;
    try { value = JSON.parse(r.value); } catch { throw new Error(`horizon value for ${r.constant_name} is not JSON: ${r.value}`); }
    return { constant_name: r.constant_name, value };
  });
}

/** A whole-second ISO bound: the lower bound rounds up and the upper bound rounds down, so the window only shrinks. */
export function isoSeconds(ms: number, round: 'up' | 'down'): string {
  const s = round === 'up' ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  return new Date(s * 1000).toISOString().replace(/\.000Z$/, 'Z');
}

export function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

export interface ExtractOptions {
  spec: ExtractSpec;
  restartGapMs: number;
  maxBarRows: number;
}

export interface ExtractIo {
  client: DtSqlClient;
  readReflog(): Promise<string>;
  gitHead(): { sha: string; dirty: boolean };
  nowMs(): number;
  outDir: string;
}

export type ExtractResult = { ok: true; manifest: Record<string, unknown> } | { ok: false; message: string };

export async function runExtract(opts: ExtractOptions, io: ExtractIo): Promise<ExtractResult> {
  const { spec, restartGapMs, maxBarRows } = opts;
  const write = (name: string, text: string) => fs.writeFileSync(path.join(io.outDir, name), text, 'utf8');
  const refuse = (message: string, transportFailed = false): ExtractResult => {
    const transport = transportFailed
      ? '\nThe ssh transport failed (exit 255), so the call\'s state is unknown: check `dt-sql --status` before anything else, and if it reads LOCKED tell CC-INFRA. Never unlock it.\n'
      : '';
    write('REFUSED.txt', `${message}\n${transport}\ncalls used: ${io.client.callsUsed}\n${io.client.log.join('\n')}\n`);
    return { ok: false, message };
  };

  if (fs.existsSync(io.outDir) && fs.readdirSync(io.outDir).length > 0) {
    return { ok: false, message: `REFUSED: ${io.outDir} is not empty; an extract never overwrites another.` };
  }
  fs.mkdirSync(io.outDir, { recursive: true });

  try {
    for (const [name, v] of [['restart gap', restartGapMs], ['bar bound', maxBarRows]] as const) {
      if (!Number.isInteger(v) || v <= 0) return refuse(`REFUSED: the ${name} must be a positive whole number, got ${v}.`);
    }
    const requestedFromMs = Date.parse(spec.fromIso);
    const requestedToMs = Date.parse(spec.toIso);
    const startedMs = io.nowMs();
    if (!(requestedToMs <= startedMs)) return refuse(`REFUSED: the window ends ${spec.toIso}, after the run started; the rows are not yet fixed.`);

    // P1a: one build. The reflog read is ssh only (no dt-sql call).
    const resets = parseDeployResets(await io.readReflog());
    const w = boundToOneBuild(resets, requestedFromMs, requestedToMs, restartGapMs);
    if (!w.ok) return refuse(w.message);
    const bounded: ExtractSpec = { ...spec, fromIso: isoSeconds(w.fromMs, 'up'), toIso: isoSeconds(w.toMs, 'down') };
    if (!(Date.parse(bounded.toIso) > Date.parse(bounded.fromIso))) return refuse('REFUSED: inside one build the whole-second window is empty.');

    // (1) horizon, then the decision on it before anything else is read.
    const before: HorizonReading = { rows: horizonRows(parseCsv(await io.client.queryCsv('horizon-before', HOT_HORIZON_SQL))), nowMs: io.nowMs() };
    const early = decideEraWithWarmup(bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES], parseHorizonRows(before.rows), before.nowMs);
    if (!early.ok) return refuse(`before the extract: ${early.message}`);

    // (2) the per-cell count, and the prediction written down before the sample is drawn.
    const countText = await io.client.queryCsv('cell-count', cellCountSql(bounded));
    const counts = parseCounts(parseCsv(countText));
    const prediction = predictDraw(counts, bounded.perCellTarget, bounded.neuterStride);
    const predictedTotal = prediction.reduce((s, p) => s + p.predicted, 0);
    write('prediction.json', JSON.stringify({ writtenAtMs: io.nowMs(), window: { fromIso: bounded.fromIso, toIso: bounded.toIso }, perCellTarget: bounded.perCellTarget, neuterStride: bounded.neuterStride === true, prediction, predictedTotal }, null, 2));
    if (predictedTotal > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the predicted draw is ${predictedTotal} rows, over the ${SAMPLE_MAX_ROWS}-row sample bound; lower the per-cell target.`);

    // (3) the sample, checked cell by cell against the prediction.
    const sampleText = await io.client.queryCsv('sample', sampleSql(bounded));
    const sample = parseCsv(sampleText);
    if (sample.length > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the sample returned ${sample.length} rows, over the ${SAMPLE_MAX_ROWS}-row bound.`);
    const disagreement = checkSampleAgainstPrediction(sample, prediction);
    if (disagreement) return refuse(`REFUSED: the population moved between the count and the sample — ${disagreement}.`);
    const symbols = [...new Set(sample.map((r) => r.symbol as string))].sort();
    if (symbols.length === 0) return refuse('REFUSED: the sample is empty; there is nothing to replay.');

    // (4) the bars, from the warm-up start to the window end.
    const barsFromIso = isoSeconds(Date.parse(bounded.fromIso) - BAR_WARMUP_MS, 'down');
    const barsText = await io.client.queryCsv('bars', barsSql(bounded.assetClass, symbols, barsFromIso, bounded.toIso));
    const bars = parseCsv(barsText);
    if (bars.length > maxBarRows) return refuse(`REFUSED: the bar read returned ${bars.length} rows, over this run's stated bound of ${maxBarRows}.`);

    // (5) coverage, (6) the settings snapshot.
    const coverageText = await io.client.queryCsv('coverage', coverageSql(bounded));
    const coverage = parseCsv(coverageText);
    const snapshot = toSnapshotRows(parseCsv(await io.client.queryCsv('settings-snapshot', SETTINGS_SNAPSHOT_SQL)));
    if (snapshot.length === 0) return refuse('REFUSED: the settings snapshot is empty; the replay cannot run against settings it did not load.');

    // (7) the horizon again: identical, and the window still servable under the later reading.
    const after: HorizonReading = { rows: horizonRows(parseCsv(await io.client.queryCsv('horizon-after', HOT_HORIZON_SQL))), nowMs: io.nowMs() };
    const guard = guardHorizons(before, after, bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES]);
    if (!guard.ok) return refuse(guard.message);

    const snapshotText = JSON.stringify(snapshot);
    const files: Record<string, string> = { 'sample.csv': sampleText, 'bars.csv': barsText, 'snapshot.json': snapshotText, 'counts.csv': countText, 'coverage.csv': coverageText };
    for (const [name, text] of Object.entries(files)) write(name, text);
    const head = io.gitHead();
    const manifest: Record<string, unknown> = {
      batch: 'T-W20C-SCALAR-LEG', row: 107,
      gitHead: head.sha, gitDirty: head.dirty,
      requested: { fromIso: spec.fromIso, toIso: spec.toIso },
      window: { fromIso: bounded.fromIso, toIso: bounded.toIso, barsFromIso, barWarmupMs: BAR_WARMUP_MS, scanWindowSeconds: scanWindowSeconds(bounded) },
      spec: bounded, restartGapMs, maxBarRows, sampleMaxRows: SAMPLE_MAX_ROWS,
      build: { sha: w.buildSha, resetLine: w.resetLine, laterResetLine: w.laterResetLine },
      horizon: { tables: HORIZON_TABLES, before: { ...before, decision: guard.before }, after: { ...after, decision: guard.after } },
      counts, prediction, predictedTotal,
      sampleRows: sample.length, symbols: symbols.length, barRows: bars.length, coverage, settingsRows: snapshot.length,
      calls: io.client.callsUsed, callLog: io.client.log,
      sha256: Object.fromEntries(Object.entries(files).map(([name, text]) => [name, sha256(text)])),
    };
    write('manifest.json', JSON.stringify(manifest, null, 2));
    return { ok: true, manifest };
  } catch (err) {
    return refuse(`REFUSED: ${(err as Error).message}`, err instanceof DtSqlRefusal && err.code === 255);
  }
}

/** `dt-sql <args>` as deploy on staging, SQL on stdin. No client-side timeout and no signal: the call runs to its own end. */
export function sshTransport(target = STAGING): DtSqlTransport {
  return {
    run(args, stdin) {
      return new Promise((resolve, reject) => {
        const child = spawn('ssh', ['-o', 'BatchMode=yes', target, 'dt-sql', ...args], { stdio: [stdin === null ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
        let stdout = '';
        let stderr = '';
        child.stdout!.setEncoding('utf8').on('data', (d: string) => { stdout += d; });
        child.stderr!.setEncoding('utf8').on('data', (d: string) => { stderr += d; });
        child.on('error', reject);
        child.on('close', (code) => resolve({ code: code ?? -1, stdout, stderr }));
        if (stdin !== null) child.stdin!.end(stdin);
      });
    },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  };
}

function arg(name: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? process.argv[i + 1] : undefined;
  if (!v || v.startsWith('--')) throw new Error(`--${name} is required; no argument has a default`);
  return v;
}

function int(name: string): number {
  const n = Number(arg(name));
  if (!Number.isInteger(n)) throw new Error(`--${name} must be a whole number`);
  return n;
}

async function main(): Promise<void> {
  const strategies = arg('strategies');
  const spec: ExtractSpec = {
    fromIso: arg('from'), toIso: arg('to'), assetClass: arg('asset-class'),
    strategies: strategies === '*' ? [] : strategies.split(','), perCellTarget: int('per-cell'),
  };
  const result = await runExtract({ spec, restartGapMs: int('restart-gap-ms'), maxBarRows: int('max-bar-rows') }, {
    client: new DtSqlClient(sshTransport()),
    readReflog: async () => execFileSync('ssh', ['-o', 'BatchMode=yes', STAGING, 'git -C /home/deploy/dawntrader reflog --date=iso'], { encoding: 'utf8' }),
    gitHead: () => ({
      sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      dirty: execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() !== '',
    }),
    nowMs: () => Date.now(),
    outDir: path.resolve(arg('out')),
  });
  console.log(result.ok ? `EXTRACT OK — ${arg('out')}` : `EXTRACT ${result.message}`);
  process.exitCode = result.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`EXTRACT FAILED: ${(err as Error).message}`); process.exitCode = 1; });
}
