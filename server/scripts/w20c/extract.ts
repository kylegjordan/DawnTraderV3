/**
 * T-W20C-SCALAR-LEG (row 107, #206) P1 + P1a + P2 + P8(c) — the extract driver. Reads the staging archive through
 * `dt-sql` only (KD-100: `DtSqlClient` is the one read path; no database client exists here) and writes the extract
 * directory that `replay.w20c.ts` replays:
 *   snapshot.json  every `module_constants` row (P2), in the shape the settings cache holds
 *   sample.csv     the `sampleSql` output, the P6 scan columns included
 *   bars.csv       the sampled symbols' stored 15-minute bars from (window start − MAX_BARS bars) to the window end
 *   counts.csv     the per-(day × cell) count at the same bounds (the database-side count the sample is checked against),
 *                  with one '*' total row per day
 *   coverage.csv   the left-join coverage per (day × cell) (inner-join loss against the base denominator), '*' totals too
 * Row 107 r3: the count, sample and coverage calls each run one statement per UTC day (`daySlices`) under a per-statement
 * limit their first statement sets (`sliceTimeoutSeconds`), so a call cannot reach dt-sql's 300 s call limit. Each call's
 * blocks are read back into one single-header file; sample.csv keeps the single-statement order (arm, lane, captured_at,
 * archive_id) and gains two columns, slice_from and slice_n, which the replay does not read.
 *   manifest.json  bounds, the build, both horizon readings with their clocks, the counts, the prediction, the calls,
 *                  sha256 per file, and the clone's HEAD that ran it
 * prediction.json is written BEFORE the sample call: the per-cell draw predicted from the count (P8(c), "stated as a
 * prediction in the manifest before sampling").
 *
 * THE CALLS, eight, strictly one at a time: (1) horizon (2) partition coverage (3) per-cell count (4) sample (5) bars
 * (6) coverage (7) settings snapshot (8) horizon again. The budget (DT_SQL_LIMITS) is the eight plus one, so a single
 * BUSY retry fits; a second ends the run with a named budget refusal and exit 1, never a partial extract. There is no
 * resume: a rerun is a whole fresh run into a new empty directory, count included, because a resumed extract would mix
 * two populations. The run never unlocks and never sends a signal to a running call. The reflog read (P1a) is ssh only
 * and touches no database: it is the staging checkout's own record, where every deploy, a rollback included, is a
 * `reset --hard` line (`scripts/dt-deploy.sh:512`), not the branch history.
 *
 * THE WINDOW START (Langston gate 1, ruling 3): the last deploy before the window end, plus the restart gap, which may
 * not be shorter than one 15-minute bar, then moved forward to the next bar boundary, so no bucket the window decides
 * on was built partly by each build.
 *
 * REFUSES — writing REFUSED.txt and no data files — when: the output directory already holds anything; the restart gap
 * is under one bar; the window ends in the future, has no deploy before it, or is empty inside one build; either horizon
 * reading cannot serve the window plus its bar warm-up, or the two readings differ; a partitioned table's partitions do
 * not cover the window plus its warm-up (coverage, not rows: an empty covered partition passes); the predicted draw
 * exceeds SAMPLE_MAX_ROWS; the sample's per-cell rows differ from the prediction (the population moved between the two
 * calls); the bar read exceeds the computed bar ceiling (or a tighter stated bound); the settings snapshot is empty; any
 * query exits non-zero; the call budget runs out.
 *
 * Run (needs a PM slot; nothing here runs in CI):
 *   npx tsx server/scripts/w20c/extract.ts --out <empty dir> --from <ISO> --to <ISO> --asset-class xstock_spot \
 *     --strategies <a,b|*> --per-cell <n> --restart-gap-ms <n> [--max-bar-rows <n>]
 * Every argument but --max-bar-rows is required and none has a default. --max-bar-rows may only tighten the computed
 * ceiling; a value above it refuses.
 */
import { execFileSync, spawn } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { HOT_HORIZON_SQL, decideEraWithWarmup, parseHorizonRows } from '../../services/data-archive/hot-horizon';
import { DT_SQL_LIMITS, DtSqlClient, DtSqlRefusal, csvBlocks, parseCsv, type CsvRecord, type DtSqlTransport } from './dt-sql-client';
import {
  COUNT_HEADER, COVERAGE_HEADER, SAMPLE_HEADER, SLICE_TOTAL, barsSql, cellCountSql, coverageSql, daySlices, sampleSql, scanWindowSeconds,
  sliceTimeoutSeconds, type ExtractSpec, type Slice, type SliceCellCount,
} from './extract-sql';
import { boundToOneBuild, guardHorizons, parseDeployResets, type HorizonReading } from './build-window';
import { MAX_BARS, XSTOCK_BAR_INTERVAL_MS } from './bar-limits';

/** The per-call row bound the pre-audit pre-registered for the sample (P1, "≤ 5,000 rows per extract call"). */
export const SAMPLE_MAX_ROWS = 5000;
/** The tables the window reads; each must be inside its hot horizon for the window start minus the bar warm-up. */
export const HORIZON_TABLES: readonly string[] = ['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive', 'xstock_spot_ohlc_15m_snapshot'];
/** The prior bars the replay can ask for: MAX_BARS settled 15-minute bars before the window's first decision. */
export const BAR_WARMUP_MS = MAX_BARS * XSTOCK_BAR_INTERVAL_MS;
export const DAY_MS = 86_400_000;
/**
 * The shortest restart gap (Langston gate 1, ruling 3): one bar period, the term that binds a straddling bucket. The
 * producer warm-up on the four tables was read for gate 2 and none exceeds it: the settings cache is loaded at boot
 * before the scanner starts, and the bar cache serves the stored table from its first read.
 */
export const RESTART_GAP_MIN_MS = XSTOCK_BAR_INTERVAL_MS;
/** The window tables that are split into date partitions; the stored-bar table is one plain table. */
export const PARTITIONED_TABLES: readonly string[] = ['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive'];
/** Each partitioned table's children and their bounds, from the catalog. */
export const PARTITION_BOUNDS_SQL = `SELECT p.relname AS parent, c.relname AS child, pg_get_expr(c.relpartbound, c.oid) AS bound
  FROM pg_inherits i
  JOIN pg_class c ON c.oid = i.inhrelid
  JOIN pg_class p ON p.oid = i.inhparent
  JOIN pg_namespace n ON n.oid = p.relnamespace
 WHERE n.nspname = 'public'
   AND p.relname IN (${PARTITIONED_TABLES.map((t) => `'${t}'`).join(', ')})
 ORDER BY p.relname, c.relname;
`;

/** The next 15-minute bar boundary at or after ms. */
export function snapUpToBar(ms: number): number {
  return Math.ceil(ms / XSTOCK_BAR_INTERVAL_MS) * XSTOCK_BAR_INTERVAL_MS;
}

export interface BarCeiling { symbols: number; windowDays: number; warmupDays: number; barsPerDay: number; rows: number }

/**
 * The structural bar ceiling (Langston gate 1, ruling 2): symbols × (ceil(window days) + ceil(warm-up days)) × bars a
 * day. A true ceiling because the stored-bar table's primary key is (symbol, bucket_ts): one row per symbol per bucket,
 * whatever its revision history.
 */
export function barCeiling(symbols: number, fromIso: string, toIso: string): BarCeiling {
  const windowDays = Math.ceil((Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS);
  const warmupDays = Math.ceil(BAR_WARMUP_MS / DAY_MS);
  const barsPerDay = DAY_MS / XSTOCK_BAR_INTERVAL_MS;
  return { symbols, windowDays, warmupDays, barsPerDay, rows: symbols * (windowDays + warmupDays) * barsPerDay };
}

/** A range partition bound as the catalog prints it for a timestamptz key; DEFAULT is reported, anything else refuses. */
export function parsePartitionBound(expr: string): { fromMs: number; toMs: number } | 'default' {
  const e = expr.trim();
  if (e === 'DEFAULT') return 'default';
  // Postgres prints a quoted literal, or the bare keywords MINVALUE / MAXVALUE for an open end (Langston gate 2 call-out).
  const m = e.match(/^FOR VALUES FROM \((?:'([^']+)'|(MINVALUE))\) TO \((?:'([^']+)'|(MAXVALUE))\)$/);
  if (!m) throw new Error(`partition bound is not a one-column range, refusing: ${e}`);
  const at = (v: string) => {
    const z = v.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)([+-]\d{2})(?::?(\d{2}))?$/);
    if (!z) throw new Error(`partition bound value carries no time zone offset, refusing: ${v}`);
    const t = Date.parse(`${z[1]}T${z[2]}${z[3]}:${z[4] ?? '00'}`);
    if (!Number.isFinite(t)) throw new Error(`partition bound value unreadable, refusing: ${v}`);
    return t;
  };
  const fromMs = m[2] ? Number.NEGATIVE_INFINITY : at(m[1]);
  const toMs = m[4] ? Number.POSITIVE_INFINITY : at(m[3]);
  if (!(toMs > fromMs)) throw new Error(`partition bound is empty or reversed, refusing: ${e}`);
  return { fromMs, toMs };
}

/**
 * Coverage, not rows (Langston gate 1, ruling 4): each partitioned table's range partitions must cover [fromMs, toMs)
 * with no gap. A DEFAULT partition does not count as coverage. Returns the first gap, or null.
 */
export function partitionGap(rows: Row[], tables: readonly string[], fromMs: number, toMs: number): string | null {
  for (const table of tables) {
    const ranges = rows
      .filter((r) => r.parent === table)
      .map((r) => {
        if (r.bound === null || r.bound === undefined) throw new Error(`partition ${r.child} of ${table} has no bound`);
        return parsePartitionBound(r.bound);
      })
      .filter((b): b is { fromMs: number; toMs: number } => b !== 'default')
      .sort((a, b) => a.fromMs - b.fromMs);
    let reached = fromMs;
    for (const b of ranges) {
      if (b.toMs <= reached) continue;
      if (b.fromMs > reached) break;
      reached = b.toMs;
      if (reached >= toMs) break;
    }
    if (reached < toMs) {
      return `${table}: no partition covers ${new Date(reached).toISOString()} (needed ${new Date(fromMs).toISOString()} to ${new Date(toMs).toISOString()}, ${ranges.length} range partitions read)`;
    }
  }
  return null;
}

/** P2: the whole settings table; the replay seeds every module from it and any key it lacks throws at the database. */
export const SETTINGS_SNAPSHOT_SQL = `SELECT module_name, exchange, asset_class, strategy, regime, constant_name, value::text AS value,
       updated_at, updated_by
  FROM module_constants
 ORDER BY module_name, exchange, asset_class, strategy, regime, constant_name;
`;

const STAGING = 'deploy@188.245.193.8';

type Row = Record<string, string | null>;

export interface CellCount { arm: string; lane: string; n: number }
/**
 * `countLegDiscriminates` (Langston gate 2, BLOCKER-1): whether this cell's ROW COUNT can catch a population that moved
 * between the count and the sample. With the rank cap the draw is min(n, target), so for a cell at or above target the
 * sample returns `target` rows whatever the population did — the count leg is trivially satisfied there and the
 * discriminating control is the per-row `cell_n` equality in `checkSampleAgainstPrediction`. Recorded per cell so a
 * now-trivial equality never reads as a passed control.
 */
export interface CellPrediction extends CellCount { stride: number; predicted: number; countLegDiscriminates: boolean }

function whole(v: string | null, what: string): number {
  const n = Number(v);
  if (v === null || !Number.isInteger(n) || n < 0) throw new Error(`${what} is not a non-negative whole number: ${JSON.stringify(v)}`);
  return n;
}

/**
 * The draw per cell the sample SQL will return, from the SQL's OWN TWO CLAUSES (`sampleSql`): it keeps rank rk where
 *   (rk − 1) % stride = 0   AND   rk <= stride × target,      stride = GREATEST(1, cell_n / target)
 * and Postgres integer division truncates, so stride = max(1, floor(n / target)). The kept ranks are the multiples-plus-one
 * of `stride` up to min(n, stride × target), so the draw is ceil(min(n, stride × target) / stride) — which equals
 * min(n, target) for every n and target. The neutered stride (the OBJ-0 control) keeps every row.
 * GATE-2 FIX (Langston BLOCKER-1, `1585473386455244811`): the first version modelled the modulo clause only and
 * predicted target + ceil(r / stride) for a cell above target, so a correct sample was refused as "the population moved".
 */
export function predictDraw(counts: CellCount[], perCellTarget: number, neuterStride = false): CellPrediction[] {
  if (!Number.isInteger(perCellTarget) || perCellTarget <= 0) throw new Error(`per-cell target must be a positive whole number, got ${perCellTarget}`);
  return counts.map((c) => {
    const stride = neuterStride ? 1 : Math.max(1, Math.floor(c.n / perCellTarget));
    const keepUpTo = neuterStride ? c.n : Math.min(c.n, stride * perCellTarget);
    return { ...c, stride, predicted: Math.ceil(keepUpTo / stride), countLegDiscriminates: neuterStride || c.n < perCellTarget };
  });
}

/**
 * Gate 2 item 5: the share of bar rows that carry a first-seen time for their current revision. Only those rows can say
 * whether a hash-mismatch is explained by revision churn (`explainMismatch`); a null is legacy and unknown. Bar rows,
 * not sampled decisions, are the population: a decision's settled window spans many bars.
 */
export function revisionCoverage(bars: Row[]): { barRows: number; readObservedNonNull: number; share: number | null; population: string } {
  const readObservedNonNull = bars.filter((r) => r.read_observed_ms !== null && r.read_observed_ms !== undefined).length;
  return {
    barRows: bars.length,
    readObservedNonNull,
    share: bars.length > 0 ? readObservedNonNull / bars.length : null,
    population: 'bar rows read (warm-up start to window end, sampled symbols); read_observed_ms non-null',
  };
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

/** Row 107 r3: a sliced call read back — its timeout block checked, its slice blocks joined into one single-header text. */
export interface SlicedRead { text: string; records: CsvRecord[]; rows: Row[] }

export function readSlicedCall(label: string, text: string, header: readonly string[], timeoutSeconds: number): SlicedRead {
  const blocks = csvBlocks(text, [['statement_timeout'], header]);
  const first = blocks[0];
  if (!first || first.header.join(',') !== 'statement_timeout') throw new Error(`${label}: the call did not start with its statement-timeout row`);
  if (first.rows.length !== 1 || first.rows[0].statement_timeout !== `${timeoutSeconds}s`) {
    throw new Error(`${label}: the statement timeout read back as ${JSON.stringify(first.rows.map((r) => r.statement_timeout))}, expected ${timeoutSeconds}s`);
  }
  const rest = blocks.slice(1);
  const stray = rest.find((b) => b.header.join(',') !== header.join(','));
  if (stray) throw new Error(`${label}: a second statement-timeout block in the call`);
  const records = rest.flatMap((b) => b.records);
  const rows = rest.flatMap((b) => b.rows);
  return { text: [header.join(','), ...records.map((r) => r.raw)].join('\n') + '\n', records, rows };
}

function sliceIndex(slices: Slice[]): Map<string, number> {
  return new Map(slices.map((s, i) => [s.fromIso, i]));
}

/** The count call's rows: per (slice × cell), every slice's '*' total present once and equal to its cells' sum. */
export function parseSliceCounts(rows: Row[], slices: Slice[]): SliceCellCount[] {
  const idx = sliceIndex(slices);
  const totals = new Map<string, number>();
  const sums = new Map<string, number>();
  const cells: SliceCellCount[] = [];
  for (const r of rows) {
    const s = r.slice_from;
    if (s === null || !idx.has(s)) throw new Error(`count row for slice ${JSON.stringify(s)}, which is not a slice of this window`);
    if (!r.arm || !r.lane) throw new Error(`count row without arm or lane: ${JSON.stringify(r)}`);
    const n = whole(r.dedup_n, `count ${s} ${r.arm}/${r.lane}`);
    if (r.arm === SLICE_TOTAL && r.lane === SLICE_TOTAL) {
      if (totals.has(s)) throw new Error(`count: two totals for slice ${s}`);
      totals.set(s, n);
      continue;
    }
    cells.push({ sliceFromIso: s, arm: r.arm, lane: r.lane, n });
    sums.set(s, (sums.get(s) ?? 0) + n);
  }
  for (const s of slices) {
    if (!totals.has(s.fromIso)) throw new Error(`count: slice ${s.fromIso} returned no total row`);
    if ((sums.get(s.fromIso) ?? 0) !== totals.get(s.fromIso)) throw new Error(`count: slice ${s.fromIso} cells sum to ${sums.get(s.fromIso) ?? 0}, its total is ${totals.get(s.fromIso)}`);
  }
  return cells;
}

/** The whole-window count per cell, summed over the slices, ordered (arm, lane) as the single-statement count was. */
export function sumSliceCounts(cells: SliceCellCount[]): CellCount[] {
  const m = new Map<string, CellCount>();
  for (const c of cells) {
    const k = `${c.arm}\u0000${c.lane}`;
    const cur = m.get(k) ?? { arm: c.arm, lane: c.lane, n: 0 };
    cur.n += c.n;
    m.set(k, cur);
  }
  return [...m.values()].sort((a, b) => (a.arm < b.arm ? -1 : a.arm > b.arm ? 1 : a.lane < b.lane ? -1 : a.lane > b.lane ? 1 : 0));
}

/** Each sample row's slice and its slice's live cell size against the count, slice by slice; the first disagreement, or null. */
export function checkSampleSlices(sample: Row[], slices: Slice[], cells: SliceCellCount[]): string | null {
  const idx = sliceIndex(slices);
  const counted = new Map(cells.map((c) => [`${c.sliceFromIso}|${c.arm}/${c.lane}`, c.n]));
  for (const r of sample) {
    if (r.slice_from === null || !idx.has(r.slice_from)) return `sample row ${r.archive_id} names slice ${JSON.stringify(r.slice_from)}, which is not a slice of this window`;
    const n = counted.get(`${r.slice_from}|${r.arm}/${r.lane}`);
    if (n === undefined) return `sample row ${r.archive_id} is in cell ${r.arm}/${r.lane} on ${r.slice_from}, where the count reported no rows`;
    if (whole(r.slice_n, `sample row ${r.archive_id} slice_n`) !== n) return `sample row ${r.archive_id} carries slice_n ${r.slice_n}; the count reported ${n} for ${r.arm}/${r.lane} on ${r.slice_from}`;
  }
  return null;
}

/**
 * The sample's records in the single-statement order: stable by (arm, lane). Each slice already orders its rows by
 * (arm, lane, captured_at, archive_id) and the slices arrive in time order, so a stable sort on (arm, lane) restores the
 * whole-window order without reading any time value.
 */
export function orderSampleRecords(header: readonly string[], records: CsvRecord[], rows: Row[]): string {
  const order = rows.map((r, i) => ({ i, arm: r.arm ?? '', lane: r.lane ?? '' }));
  order.sort((a, b) => (a.arm < b.arm ? -1 : a.arm > b.arm ? 1 : a.lane < b.lane ? -1 : a.lane > b.lane ? 1 : a.i - b.i));
  return [header.join(','), ...order.map((o) => records[o.i].raw)].join('\n') + '\n';
}

/** Coverage summed per cell over the slices; every slice's '*' total present once and equal to its cells' sums. */
export function sumSliceCoverage(rows: Row[], slices: Slice[]): Array<{ arm: string; lane: string; base_n: number; covered_n: number }> {
  const idx = sliceIndex(slices);
  const totals = new Map<string, [number, number]>();
  const sums = new Map<string, [number, number]>();
  const cells = new Map<string, { arm: string; lane: string; base_n: number; covered_n: number }>();
  for (const r of rows) {
    const s = r.slice_from;
    if (s === null || !idx.has(s)) throw new Error(`coverage row for slice ${JSON.stringify(s)}, which is not a slice of this window`);
    if (!r.arm || !r.lane) throw new Error(`coverage row without arm or lane: ${JSON.stringify(r)}`);
    const base = whole(r.base_n, `coverage ${s} base_n`);
    const cov = whole(r.covered_n, `coverage ${s} covered_n`);
    if (r.arm === SLICE_TOTAL && r.lane === SLICE_TOTAL) {
      if (totals.has(s)) throw new Error(`coverage: two totals for slice ${s}`);
      totals.set(s, [base, cov]);
      continue;
    }
    const cur = sums.get(s) ?? [0, 0];
    sums.set(s, [cur[0] + base, cur[1] + cov]);
    const k = `${r.arm}\u0000${r.lane}`;
    const c = cells.get(k) ?? { arm: r.arm, lane: r.lane, base_n: 0, covered_n: 0 };
    c.base_n += base; c.covered_n += cov;
    cells.set(k, c);
  }
  for (const s of slices) {
    const t = totals.get(s.fromIso);
    if (!t) throw new Error(`coverage: slice ${s.fromIso} returned no total row`);
    const sm = sums.get(s.fromIso) ?? [0, 0];
    if (sm[0] !== t[0] || sm[1] !== t[1]) throw new Error(`coverage: slice ${s.fromIso} cells sum to ${sm.join('/')}, its total is ${t.join('/')}`);
  }
  return [...cells.values()].sort((a, b) => (a.arm < b.arm ? -1 : a.arm > b.arm ? 1 : a.lane < b.lane ? -1 : a.lane > b.lane ? 1 : 0));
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
  /** An optional tighter bound on the bar read; it may only lower the computed ceiling. */
  maxBarRows?: number | null;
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
  const { spec, restartGapMs } = opts;
  const maxBarRows = opts.maxBarRows ?? null;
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
    if (!Number.isInteger(restartGapMs) || restartGapMs < RESTART_GAP_MIN_MS) {
      return refuse(`REFUSED: the restart gap must be a whole number of ms, at least one 15-minute bar (${RESTART_GAP_MIN_MS}), got ${restartGapMs}.`);
    }
    if (maxBarRows !== null && (!Number.isInteger(maxBarRows) || maxBarRows <= 0)) {
      return refuse(`REFUSED: the stated bar bound must be a positive whole number, got ${maxBarRows}.`);
    }
    const requestedFromMs = Date.parse(spec.fromIso);
    const requestedToMs = Date.parse(spec.toIso);
    const startedMs = io.nowMs();
    if (!(requestedToMs <= startedMs)) return refuse(`REFUSED: the window ends ${spec.toIso}, after the run started; the rows are not yet fixed.`);

    // P1a: one build. The reflog read is ssh only (no dt-sql call).
    const resets = parseDeployResets(await io.readReflog());
    const w = boundToOneBuild(resets, requestedFromMs, requestedToMs, restartGapMs);
    if (!w.ok) return refuse(w.message);
    const snappedFromMs = snapUpToBar(w.fromMs);
    const bounded: ExtractSpec = { ...spec, fromIso: isoSeconds(snappedFromMs, 'up'), toIso: isoSeconds(w.toMs, 'down') };
    if (!(Date.parse(bounded.toIso) > Date.parse(bounded.fromIso))) return refuse('REFUSED: inside one build, from the first bar boundary after the restart gap, the window is empty.');

    // (1) horizon, then the decision on it before anything else is read.
    const before: HorizonReading = { rows: horizonRows(parseCsv(await io.client.queryCsv('horizon-before', HOT_HORIZON_SQL))), nowMs: io.nowMs() };
    const early = decideEraWithWarmup(bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES], parseHorizonRows(before.rows), before.nowMs);
    if (!early.ok) return refuse(`before the extract: ${early.message}`);

    // (2) partition coverage over the window plus its warm-up: covered, not populated.
    const partitionText = await io.client.queryCsv('partition-coverage', PARTITION_BOUNDS_SQL);
    const partitions = parseCsv(partitionText);
    const coverFromMs = Date.parse(bounded.fromIso) - BAR_WARMUP_MS;
    const gap = partitionGap(partitions, PARTITIONED_TABLES, coverFromMs, Date.parse(bounded.toIso));
    if (gap) return refuse(`REFUSED: a window table is not covered by its partitions (tiered out, or never created) — ${gap}.`);

    // (3) the per-cell count, one statement per UTC day, and the prediction written down before the sample is drawn.
    const slices = daySlices(bounded.fromIso, bounded.toIso);
    const sliceTimeout = sliceTimeoutSeconds(slices.length);
    const countRead = readSlicedCall('cell-count', await io.client.queryCsv('cell-count', cellCountSql(bounded, slices)), COUNT_HEADER, sliceTimeout);
    const countText = countRead.text;
    const sliceCounts = parseSliceCounts(countRead.rows, slices);
    const counts = sumSliceCounts(sliceCounts);
    const prediction = predictDraw(counts, bounded.perCellTarget, bounded.neuterStride);
    const predictedTotal = prediction.reduce((s, p) => s + p.predicted, 0);
    write('prediction.json', JSON.stringify({ writtenAtMs: io.nowMs(), window: { fromIso: bounded.fromIso, toIso: bounded.toIso }, perCellTarget: bounded.perCellTarget, neuterStride: bounded.neuterStride === true, prediction, predictedTotal }, null, 2));
    if (predictedTotal > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the predicted draw is ${predictedTotal} rows, over the ${SAMPLE_MAX_ROWS}-row sample bound; lower the per-cell target.`);

    // (4) the sample, checked cell by cell against the prediction.
    const sampleSqlText = sampleSql(bounded, slices, sliceCounts);
    const sampleRaw = await io.client.queryCsv('sample', sampleSqlText);
    const sampleRead = readSlicedCall('sample', sampleRaw, SAMPLE_HEADER, sliceTimeout);
    const sample = sampleRead.rows;
    if (sample.length > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the sample returned ${sample.length} rows, over the ${SAMPLE_MAX_ROWS}-row bound.`);
    const sliceDisagreement = checkSampleSlices(sample, slices, sliceCounts);
    if (sliceDisagreement) return refuse(`REFUSED: the population moved between the count and the sample — ${sliceDisagreement}.`);
    const sampleText = orderSampleRecords(SAMPLE_HEADER, sampleRead.records, sample);
    const disagreement = checkSampleAgainstPrediction(sample, prediction);
    if (disagreement) return refuse(`REFUSED: the population moved between the count and the sample — ${disagreement}.`);
    const symbols = [...new Set(sample.map((r) => r.symbol as string))].sort();
    if (symbols.length === 0) return refuse('REFUSED: the sample is empty; there is nothing to replay.');

    // (5) the bars, from the warm-up start to the window end, under the computed ceiling.
    const ceiling = barCeiling(symbols.length, bounded.fromIso, bounded.toIso);
    if (maxBarRows !== null && maxBarRows > ceiling.rows) {
      return refuse(`REFUSED: the stated bar bound ${maxBarRows} is above the computed ceiling ${ceiling.rows} (${JSON.stringify(ceiling)}); it may only tighten it.`);
    }
    const barBound = maxBarRows ?? ceiling.rows;
    const barsFromIso = isoSeconds(Date.parse(bounded.fromIso) - BAR_WARMUP_MS, 'down');
    const barsText = await io.client.queryCsv('bars', barsSql(bounded.assetClass, symbols, barsFromIso, bounded.toIso));
    const bars = parseCsv(barsText);
    if (bars.length > barBound) {
      return refuse(`REFUSED: the bar read returned ${bars.length} rows, over the bound of ${barBound} (computed ceiling ${ceiling.rows} = ${ceiling.symbols} symbols × (${ceiling.windowDays} + ${ceiling.warmupDays} days) × ${ceiling.barsPerDay}${maxBarRows !== null ? `; stated bound ${maxBarRows}` : ''}).`);
    }

    // (6) coverage, (7) the settings snapshot.
    const coverageRead = readSlicedCall('coverage', await io.client.queryCsv('coverage', coverageSql(bounded, slices)), COVERAGE_HEADER, sliceTimeout);
    const coverageText = coverageRead.text;
    const coverage = sumSliceCoverage(coverageRead.rows, slices);
    const snapshot = toSnapshotRows(parseCsv(await io.client.queryCsv('settings-snapshot', SETTINGS_SNAPSHOT_SQL)));
    if (snapshot.length === 0) return refuse('REFUSED: the settings snapshot is empty; the replay cannot run against settings it did not load.');

    // (8) the horizon again: identical, and the window still servable under the later reading.
    const after: HorizonReading = { rows: horizonRows(parseCsv(await io.client.queryCsv('horizon-after', HOT_HORIZON_SQL))), nowMs: io.nowMs() };
    const guard = guardHorizons(before, after, bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES]);
    if (!guard.ok) return refuse(guard.message);

    const snapshotText = JSON.stringify(snapshot);
    const files: Record<string, string> = { 'sample.csv': sampleText, 'bars.csv': barsText, 'snapshot.json': snapshotText, 'counts.csv': countText, 'coverage.csv': coverageText, 'partitions.csv': partitionText };
    for (const [name, text] of Object.entries(files)) write(name, text);
    const head = io.gitHead();
    const manifest: Record<string, unknown> = {
      batch: 'T-W20C-SCALAR-LEG', row: 107,
      gitHead: head.sha, gitDirty: head.dirty,
      requested: { fromIso: spec.fromIso, toIso: spec.toIso },
      window: {
        fromIso: bounded.fromIso, toIso: bounded.toIso, barsFromIso, barWarmupMs: BAR_WARMUP_MS, scanWindowSeconds: scanWindowSeconds(bounded),
        afterGapIso: new Date(w.fromMs).toISOString(), snappedToBarIso: bounded.fromIso,
      },
      spec: bounded,
      restartGap: { ms: restartGapMs, minimumMs: RESTART_GAP_MIN_MS, basis: 'one 15-minute bar period; producer warm-up on the four tables read at gate 2, none longer' },
      barCeiling: { ...ceiling, statedBound: maxBarRows, bound: barBound, observed: bars.length },
      revisionCoverage: revisionCoverage(bars),
      partitionCoverage: { tables: PARTITIONED_TABLES, fromIso: new Date(coverFromMs).toISOString(), toIso: bounded.toIso, partitionsRead: partitions.length },
      callBudget: DT_SQL_LIMITS.maxQueryCalls, sampleMaxRows: SAMPLE_MAX_ROWS,
      slices: { count: slices.length, statementTimeoutSeconds: sliceTimeout, list: slices, perSliceCounts: sliceCounts },
      build: { sha: w.buildSha, resetLine: w.resetLine, laterResetLine: w.laterResetLine },
      horizon: { tables: HORIZON_TABLES, before: { ...before, decision: guard.before }, after: { ...after, decision: guard.after } },
      counts, prediction, predictedTotal,
      drawControl: {
        countLegDiscriminatingCells: prediction.filter((p) => p.countLegDiscriminates).length,
        cells: prediction.length,
        note: 'With the rank cap the draw is min(n, target). For a cell at or above target the row-count check returns target whatever the population did, so it does NOT discriminate a move there; the discriminating leg is the per-row cell_n equality. Only the cells counted above had a row count that could catch a move.',
      },
      sampleRows: sample.length, symbols: symbols.length, barRows: bars.length, coverage, settingsRows: snapshot.length,
      calls: io.client.callsUsed, callLog: io.client.log,
      sha256: Object.fromEntries(Object.entries(files).map(([name, text]) => [name, sha256(text)])),
    };
    write('manifest.json', JSON.stringify(manifest, null, 2));
    return { ok: true, manifest };
  } catch (err) {
    const budget = err instanceof DtSqlRefusal && err.action === 'budget';
    return refuse(`REFUSED${budget ? ' (CALL BUDGET SPENT — no extract; rerun whole into a new directory)' : ''}: ${(err as Error).message}`, err instanceof DtSqlRefusal && err.code === 255);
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

function optionalInt(name: string): number | null {
  return process.argv.includes(`--${name}`) ? int(name) : null;
}

async function main(): Promise<void> {
  const strategies = arg('strategies');
  const spec: ExtractSpec = {
    fromIso: arg('from'), toIso: arg('to'), assetClass: arg('asset-class'),
    strategies: strategies === '*' ? [] : strategies.split(','), perCellTarget: int('per-cell'),
  };
  const result = await runExtract({ spec, restartGapMs: int('restart-gap-ms'), maxBarRows: optionalInt('max-bar-rows') }, {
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
