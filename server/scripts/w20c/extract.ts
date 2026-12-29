/**
 * T-W20C-SCALAR-LEG (row 107, #206) P1 + P1a + P2 + P8(c) — the extract driver. Reads the staging archive through
 * `dt-sql` only (KD-100: `DtSqlClient` is the one read path; no database client exists here) and writes the extract
 * directory that `replay.w20c.ts` replays:
 *   snapshot.json  every `module_constants` row (P2), in the shape the settings cache holds
 *   sample.csv     the kept `sampleSql` rows, the P6 scan columns included (row_kind, slice_from and slice_n ride along;
 *                  the replay reads none of them; the per-slice markers are checked and stripped before it is written)
 *   bars.csv       the sampled symbols' stored 15-minute bars: the newest MAX_BARS per symbol before the window start,
 *                  then every bar to the window end (bounded by count, not by time)
 *   counts.csv     the per-(slice × cell) count at the same bounds (the database-side count the sample is checked
 *                  against), with one '*' total row per slice
 *   coverage.csv   the left-join coverage per (slice × cell) (inner-join loss against the base denominator), '*' totals too
 *   orphans.csv    per slice: latest-provenance keys, matched, orphaned (matched + orphan = total, checked)
 *   calls/         every call's raw output, made durable before the next call starts, and run.json, the run's record
 *   manifest.json  bounds, the build, the horizon readings with their clocks, the counts, the prediction, every call with
 *                  its wall time, sha256 per file, and the clone's HEAD per invocation
 * prediction.json is written BEFORE the first sample call: the per-cell draw predicted from the count (P8(c)).
 *
 * Row 107 r4 — ONE SLICE PER CALL (Langston PROCEED `1585547096637833240`; Infra's limits `1585545056566247519` and
 * amendment `1585548960649715735`). THE CALLS, strictly one at a time, `--gap-ms` apart: (1) horizon (2) partition
 * coverage (3) one count call per slice (4) one sample call per slice (5) bars (6) one coverage call per slice, the orphan
 * anti-count its second statement (7) settings snapshot (8) horizon again — 5 + 3 × slices. `--max-calls` must cover
 * every remaining call plus the retry allowance (default RETRY_ALLOWANCE_DEFAULT) before any call is made. Each heavy
 * call sets its own statement limit (≤ 120 s, the call's limits summing to ≤ 150 s) and the reader checks the server's
 * read-back. A heavy call whose wall time exceeds its fit bar (two thirds of its statements' own limit) ends the run
 * (shorter slices, fresh directory); its raw output is already on disk. Before every
 * call: `dt-sql --status` must be clean, and the pool condition (`judgePool`, PM's rule of 2026-12-24) must hold: an
 * invocation does not start while a pool alert is active, and a later call stops on a wait over 5 s, an acquire
 * timeout, or a burst that began during the run and names one of its tables or grows call by call. A pool stop PAUSES
 * the run (every completed call stays valid; report it before continuing), except before the first two reads of a
 * fresh run, where nothing is recorded and it refuses. The run never unlocks and never sends a signal to a running call.
 *
 * SLOTS (Langston condition 1). `--stop-by <ISO>` is the slot's end: no call starts unless dt-sql's own call wall, plus
 * transport, would end before it — judged after the gap sleep and the pool check, so neither is uncovered (Langston
 * r4 advisory); the run then writes PAUSED.json and stops. `--continue` resumes it in a later slot, same directory:
 * the reflog build boundary and the window are re-derived and must match the stored stamps (build sha, window, class,
 * strategies, target, slicing, SQL fingerprint) exactly, the hot horizon is re-read and must equal the first reading, and
 * every completed call's file must still hash to its record. A REFUSED run is never continued — rerun it whole into a
 * new empty directory, count included. The reflog read (P1a) is ssh only and touches no database.
 *
 * THE WINDOW START (Langston gate 1, ruling 3): the last deploy before the window end, plus the restart gap, which may
 * not be shorter than one 15-minute bar, then moved forward to the next bar boundary, so no bucket the window decides
 * on was built partly by each build.
 *
 * REFUSES — writing REFUSED.txt — when: the output directory already holds anything (fresh run); the restart gap is
 * under one bar; the window ends in the future, has no deploy before it, or is empty inside one build; the slice length
 * does not divide 24; the budget cannot cover the run; either horizon reading cannot serve the window plus its bar
 * warm-up, or a later reading differs from the first; the stored-bar table's keep floor is absent, invalid or under
 * MAX_BARS, or a later reading differs from the first; a partitioned table's partitions do not cover the window plus its
 * warm-up; a call's statement limit did not read back; a heavy call exceeds the fit bar; the predicted draw exceeds
 * SAMPLE_MAX_ROWS; a sample call reaches its LIMIT; the sample's markers or rows disagree with the count; the kept rows
 * differ from the prediction; the bar read exceeds its ceiling; the orphan counts do not add up; the settings snapshot is
 * empty; any query exits non-zero; a pool alert is active before the first two reads of a fresh run (later, a pool
 * stop pauses); the call budget runs out.
 *
 * Run (needs a PM slot; nothing here runs in CI). The run is longer than a shell tool's limit, so start it in the
 * background with NO timeout (a timeout that kills it mid-call leaves dt-sql locked for every session):
 *   npx tsx server/scripts/w20c/extract.ts --out <dir> --from <ISO> --to <ISO> --asset-class xstock_spot \
 *     --strategies <a,b|*> --per-cell <n> --restart-gap-ms <n> --slice-hours <h> --max-calls <n> --gap-ms <n> \
 *     [--retry-allowance <n>] [--stop-by <ISO>] [--continue] [--max-bar-rows <n>]
 * Every argument in the first two lines is required and has no default. --max-bar-rows may only tighten the computed
 * ceiling; a value above it refuses.
 */
import { execFileSync, spawn } from 'child_process';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DATA_LIFECYCLE_SCOPE_SQL, decideEraWithWarmup, parseHorizonRows } from '../../services/data-archive/hot-horizon';
import { DT_SQL_BUSY_DEFAULTS, DtSqlClient, DtSqlRefusal, csvBlocks, parseCsv, type CsvRecord, type DtSqlTransport } from './dt-sql-client';
import {
  CALL_STATEMENT_BUDGET_S, COUNT_HEADER, COVERAGE_HEADER, DT_SQL_CALL_TIMEOUT_S, MAX_MARKERS_PER_SLICE, ORPHAN_HEADER, SAMPLE_HEADER,
  BAR_TABLE_BY_CLASS, SLICE_TOTAL, STATEMENT_CEILING_S, barsSql, cellCountSql, coverageSql, pgDurationMs, sampleSql, scanWindowSeconds, slicesOf, statementTimeoutSeconds,
  type ExtractSpec, type Slice, type SliceCellCount,
} from './extract-sql';
import { boundToOneBuild, guardHorizons, parseDeployResets, type HorizonReading } from './build-window';
import { MAX_BARS, XSTOCK_BAR_INTERVAL_MS } from './bar-limits';

/** The per-call row bound the pre-audit pre-registered for the sample (P1, "≤ 5,000 rows per extract call"). */
export const SAMPLE_MAX_ROWS = 5000;
/** The tables the window reads; each must be inside its hot horizon for the window start minus the bar warm-up. */
export const HORIZON_TABLES: readonly string[] = ['signal_eval_archive', 'signal_eval_provenance', 'pair_scan_archive', 'xstock_spot_ohlc_15m_snapshot'];
/**
 * The nominal warm-up for the HORIZON CHECKS: MAX_BARS bar periods of wall-clock time. It sizes the first horizon
 * decision, the partition coverage, the slot-start guard and the end guard, all four over HORIZON_TABLES, so it also
 * sizes the stored-bar table's leg of the two guards (Langston minor 3, 1586705606067101778). It does NOT bound the bar
 * read: stored xStock bars are sparse, so 240 of them reach further back than 60 hours. The bar read is bounded by
 * count (PRE_WINDOW_BARS); its completeness rests on the table's keep floor (BAR_FLOOR_KEY), checked before any data
 * read, and how far back it reached is recorded per symbol (`preWindowSummary`), never refused on.
 */
export const BAR_WARMUP_MS = MAX_BARS * XSTOCK_BAR_INTERVAL_MS;
/** The prior bars the replay can ask for, by count: the newest MAX_BARS stored bars per symbol before the window start. */
export const PRE_WINDOW_BARS = MAX_BARS;
/** The stored-bar table, the only one the pre-window leg reads. */
export const BAR_TABLE: string = BAR_TABLE_BY_CLASS.xstock_spot;
/**
 * The stored-bar table's keep floor (row 107 Step 9, Langston C-1, 1586705606067101778): the retention sweep keeps the
 * newest `keep_floor_rows` bars per symbol whatever their age (`xstock-snapshot-retention.ts` floor_boundary; the
 * archive population is `bucket_ts < oldest_kept_bucket`), and `assertSnapshotFloorCoversLiveCap` refuses a floor
 * under the live cap. So the age of the 240th-newest bar is not a hazard; a floor under PRE_WINDOW_BARS is.
 */
export const BAR_FLOOR_KEY = `${BAR_TABLE}.keep_floor_rows`;
/**
 * The lifecycle read each horizon call makes: every table's hot horizon plus the stored-bar table's keep floor, under
 * the one scope filter the retention sweep enforces (DATA_LIFECYCLE_SCOPE_SQL). One statement, so the floor costs no
 * extra call; `splitLifecycle` separates the two.
 */
export const LIFECYCLE_SQL = `SELECT constant_name, value FROM module_constants
  WHERE ${DATA_LIFECYCLE_SCOPE_SQL}
    AND (constant_name LIKE '%.hot_retention_days' OR constant_name = '${BAR_FLOOR_KEY}')`;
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

export interface BarCeiling { symbols: number; windowDays: number; preWindowBars: number; barsPerDay: number; rows: number }

/**
 * The structural bar ceiling (Langston gate 1, ruling 2, re-derived for the count bound): symbols × (pre-window bars +
 * ceil(window days) × bars a day). A true ceiling: the pre-window leg is LIMITed per symbol, and inside the window the
 * stored-bar table's primary key is (symbol, bucket_ts), one row per symbol per bucket, whatever its revision history.
 */
export function barCeiling(symbols: number, fromIso: string, toIso: string, preWindowBars = PRE_WINDOW_BARS): BarCeiling {
  const windowDays = Math.ceil((Date.parse(toIso) - Date.parse(fromIso)) / DAY_MS);
  const barsPerDay = DAY_MS / XSTOCK_BAR_INTERVAL_MS;
  return { symbols, windowDays, preWindowBars, barsPerDay, rows: symbols * (preWindowBars + windowDays * barsPerDay) };
}

export interface PreWindowSummary {
  preWindowBars: number;
  /** The oldest bar the read returned before the window start, or null when no symbol has one. */
  earliestIso: string | null;
  /** Window start minus that bar: the span the read reached back, checked against the bar table's hot horizon. */
  spanMs: number;
  /** Symbols with the full count before the window start. */
  full: number;
  /** Symbols with fewer: the hot store holds no older bar for them, so a row needing more is unrebuildable from it. */
  short: Array<{ symbol: string; stored: number; earliestIso: string | null }>;
  /** The symbols whose pre-window reach is longest, full or short (Langston minor 1): the oldest PRE_WINDOW_OLDEST_NAMED. */
  oldest: Array<{ symbol: string; stored: number; earliestIso: string }>;
  /**
   * Recorded, never refused on (Langston C-1): how many symbols reach back past the bar table's hot-horizon start. Those
   * bars are held by the keep floor, not by the day horizon. Null when no horizon start was supplied.
   */
  pastHorizonStart: { horizonStartIso: string; symbols: number } | null;
}

/** How many of the furthest-reaching symbols the summary names. */
export const PRE_WINDOW_OLDEST_NAMED = 5;

/** Per symbol, how many of the returned bars sit before the window start, and how far back the read reached. */
export function preWindowSummary(bars: Row[], symbols: readonly string[], fromIso: string, preWindowBars = PRE_WINDOW_BARS, horizonStartMs: number | null = null): PreWindowSummary {
  const fromMs = Date.parse(fromIso);
  const per = new Map<string, { n: number; earliest: number | null }>(symbols.map((s) => [s, { n: 0, earliest: null }]));
  for (const b of bars) {
    const t = Number(b.timestamp);
    if (!Number.isFinite(t)) throw new Error(`bars: unreadable timestamp ${String(b.timestamp)}`);
    if (t >= fromMs) continue;
    const e = per.get(b.symbol as string);
    if (!e) throw new Error(`bars: a pre-window bar for ${String(b.symbol)}, which is not a sampled symbol`);
    e.n += 1;
    e.earliest = e.earliest === null ? t : Math.min(e.earliest, t);
  }
  let earliest: number | null = null;
  const short: PreWindowSummary['short'] = [];
  const reach: Array<{ symbol: string; stored: number; earliest: number }> = [];
  for (const [symbol, e] of per) {
    if (e.n > preWindowBars) throw new Error(`bars: ${symbol} returned ${e.n} pre-window bars, over the per-symbol limit ${preWindowBars}`);
    if (e.earliest !== null) {
      earliest = earliest === null ? e.earliest : Math.min(earliest, e.earliest);
      reach.push({ symbol, stored: e.n, earliest: e.earliest });
    }
    if (e.n < preWindowBars) short.push({ symbol, stored: e.n, earliestIso: e.earliest === null ? null : new Date(e.earliest).toISOString() });
  }
  reach.sort((a, b) => a.earliest - b.earliest || (a.symbol < b.symbol ? -1 : 1));
  return {
    preWindowBars,
    earliestIso: earliest === null ? null : new Date(earliest).toISOString(),
    spanMs: earliest === null ? 0 : fromMs - earliest,
    full: symbols.length - short.length,
    short,
    oldest: reach.slice(0, PRE_WINDOW_OLDEST_NAMED).map((r) => ({ symbol: r.symbol, stored: r.stored, earliestIso: new Date(r.earliest).toISOString() })),
    pastHorizonStart: horizonStartMs === null ? null
      : { horizonStartIso: new Date(horizonStartMs).toISOString(), symbols: reach.filter((r) => r.earliest < horizonStartMs).length },
  };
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

/** One statement's result block from a call: its records (exact text) and its rows. */
export interface BlockRead { records: CsvRecord[]; rows: Row[] }

/**
 * Row 107 r4: one call read back. Its FIRST block must be the call's own `set_config` row, reading back exactly
 * `timeoutSeconds` (PostgreSQL normalizes the text — 120 s reads `2min` — so it is compared as a duration). The raise
 * does not carry from one call to the next (each dt-sql call is a fresh session, `dt-sql-login` sets 60 s; Langston
 * `1585550339392671866` measured it), so every call carries and checks its own. Then one block per expected statement, in
 * order, each exactly once; a statement in `optional` may print no block (an empty result, which the PostgreSQL client may
 * print without a header). Anything else refuses.
 */
export function readCall(label: string, text: string, headers: ReadonlyArray<readonly string[]>, timeoutSeconds: number,
  optional: ReadonlySet<number> = new Set()): BlockRead[] {
  const blocks = csvBlocks(text, [['statement_timeout'], ...headers]);
  const first = blocks[0];
  if (!first || first.header.join(',') !== 'statement_timeout') throw new Error(`${label}: the call did not start with its statement-timeout row`);
  if (first.rows.length !== 1) throw new Error(`${label}: the statement-timeout block has ${first.rows.length} rows`);
  const readBack = first.rows[0].statement_timeout;
  if (pgDurationMs(readBack) !== timeoutSeconds * 1000) {
    throw new Error(`${label}: the statement timeout read back as ${JSON.stringify(readBack)}, expected ${timeoutSeconds}s`);
  }
  const rest = blocks.slice(1);
  const out: BlockRead[] = [];
  let i = 0;
  for (let h = 0; h < headers.length; h++) {
    const b = rest[i];
    if (b && b.header.join(',') === headers[h].join(',')) { out.push({ records: b.records, rows: b.rows }); i++; continue; }
    if (optional.has(h)) { out.push({ records: [], rows: [] }); continue; }
    throw new Error(`${label}: statement ${h + 2} printed no ${headers[h].join(',')} block`);
  }
  if (i !== rest.length) throw new Error(`${label}: ${rest.length - i} block(s) the call should not have printed (a second statement-timeout block, or a statement out of order)`);
  return out;
}

function sliceIndex(slices: Slice[]): Map<string, number> {
  return new Map(slices.map((s, i) => [s.fromIso, i]));
}

/** The count rows of every slice: per (slice × cell), every slice's '*' total present once and equal to its cells' sum. */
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

/**
 * The sample's rows against the count, slice by slice, markers included (Langston r3 item 3: a per-slice check that only
 * looks at the rows the stride kept is VACUOUS wherever the stride keeps nothing). Each slice statement returns one
 * 'cell' marker per cell present in its dedup, carrying the slice's live cell size and the whole-window cell size, so:
 *   - every counted (slice × cell) with rows must have exactly one marker, with slice_n = the count and cell_n = the
 *     cell's whole-window count — a counted cell with no marker has vanished;
 *   - every marker must be a counted (slice × cell) — a marker for an uncounted one is a cell that appeared;
 *   - every kept row must sit in a counted (slice × cell) and carry its slice_n.
 * Returns the first disagreement, or null. A REFUSAL, never a warning.
 */
export function checkSampleSlices(sample: Row[], slices: Slice[], cells: SliceCellCount[]): string | null {
  const idx = sliceIndex(slices);
  const counted = new Map(cells.filter((c) => c.n > 0).map((c) => [`${c.sliceFromIso}|${c.arm}/${c.lane}`, c.n]));
  const cellN = new Map<string, number>();
  for (const c of cells) cellN.set(`${c.arm}/${c.lane}`, (cellN.get(`${c.arm}/${c.lane}`) ?? 0) + c.n);
  const marked = new Set<string>();
  for (const r of sample) {
    if (r.slice_from === null || !idx.has(r.slice_from)) return `sample row ${r.archive_id ?? '(marker)'} names slice ${JSON.stringify(r.slice_from)}, which is not a slice of this window`;
    const k = `${r.slice_from}|${r.arm}/${r.lane}`;
    const n = counted.get(k);
    if (r.row_kind === 'cell') {
      if (marked.has(k)) return `two markers for ${r.arm}/${r.lane} on ${r.slice_from}`;
      marked.add(k);
      if (n === undefined) return `the sample found cell ${r.arm}/${r.lane} on ${r.slice_from} (${r.slice_n} rows), where the count reported none`;
      if (whole(r.slice_n, `marker ${k} slice_n`) !== n) return `the marker for ${r.arm}/${r.lane} on ${r.slice_from} carries slice_n ${r.slice_n}; the count reported ${n}`;
      if (whole(r.cell_n, `marker ${k} cell_n`) !== cellN.get(`${r.arm}/${r.lane}`)) return `the marker for ${r.arm}/${r.lane} on ${r.slice_from} carries cell_n ${r.cell_n}; the count reported ${cellN.get(`${r.arm}/${r.lane}`)}`;
      continue;
    }
    if (r.row_kind !== 'row') return `sample row with row_kind ${JSON.stringify(r.row_kind)}`;
    if (n === undefined) return `sample row ${r.archive_id} is in cell ${r.arm}/${r.lane} on ${r.slice_from}, where the count reported no rows`;
    if (whole(r.slice_n, `sample row ${r.archive_id} slice_n`) !== n) return `sample row ${r.archive_id} carries slice_n ${r.slice_n}; the count reported ${n} for ${r.arm}/${r.lane} on ${r.slice_from}`;
  }
  for (const k of counted.keys()) {
    if (!marked.has(k)) { const [s, cell] = k.split('|'); return `the count reported ${counted.get(k)} rows for ${cell} on ${s}; the sample found the cell absent`; }
  }
  return null;
}

/**
 * The sample's kept records in the single-statement order: stable by (arm, lane). Each slice already orders its rows by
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

export interface OrphanCount { keyN: number; matchedN: number; orphanN: number; perSlice: Array<{ sliceFromIso: string; keyN: number; matchedN: number; orphanN: number }>; control: string }

/**
 * The orphan anti-count, one row per slice. Two checks, NEITHER a control: matched + orphan = total is arithmetic (both
 * legs come off one EXISTS over one key set, so it catches a parse or partition slip, never a predicate that cannot
 * match — Langston `1585556335594962995`), and a slice whose keys match NONE refuses (the can't-match shape at its
 * extreme). A predicate that matches some keys wrongly is not caught. Reported as an output; a zero has no known-positive
 * orphan behind it and is labelled so, never assumed.
 */
export function parseOrphans(rows: Row[], slices: Slice[]): OrphanCount {
  const idx = sliceIndex(slices);
  const seen = new Map<string, { keyN: number; matchedN: number; orphanN: number }>();
  for (const r of rows) {
    const s = r.slice_from;
    if (s === null || !idx.has(s)) throw new Error(`orphan row for slice ${JSON.stringify(s)}, which is not a slice of this window`);
    if (seen.has(s)) throw new Error(`orphan: two rows for slice ${s}`);
    const keyN = whole(r.key_n, `orphan ${s} key_n`);
    const matchedN = whole(r.matched_n, `orphan ${s} matched_n`);
    const orphanN = whole(r.latest_orphan_n, `orphan ${s} latest_orphan_n`);
    if (matchedN + orphanN !== keyN) throw new Error(`orphan: slice ${s} matched ${matchedN} + orphan ${orphanN} ≠ total ${keyN}`);
    // A join that cannot match reads EVERY key as an orphan; that shape is refused, not reported (Langston `1585550339392671866`).
    if (keyN > 0 && matchedN === 0) throw new Error(`orphan: slice ${s} matched none of its ${keyN} keys — the join cannot match; refused rather than reported as ${keyN} orphans`);
    seen.set(s, { keyN, matchedN, orphanN });
  }
  const perSlice = slices.map((s) => {
    const v = seen.get(s.fromIso);
    if (!v) throw new Error(`orphan: slice ${s.fromIso} returned no row`);
    return { sliceFromIso: s.fromIso, ...v };
  });
  const sum = (k: 'keyN' | 'matchedN' | 'orphanN') => perSlice.reduce((a, p) => a + p[k], 0);
  return {
    keyN: sum('keyN'), matchedN: sum('matchedN'), orphanN: sum('orphanN'), perSlice,
    control: 'NO positive control: matched + orphan = total is arithmetic (one EXISTS, one key set), and a slice matching none of its keys refuses; no known-orphan key was planted, so a zero is an output, not a proof of absence',
  };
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

/**
 * One lifecycle read (LIFECYCLE_SQL) split into the horizon rows every guard compares, unchanged in shape, and the
 * stored-bar table's keep floor. A floor that is absent, or not a positive whole number, reads null: no fallback.
 */
export function splitLifecycle(rows: Row[]): { horizon: HorizonReading['rows']; keepFloorRows: number | null } {
  const all = horizonRows(rows);
  const floor = all.filter((r) => r.constant_name === BAR_FLOOR_KEY);
  if (floor.length > 1) throw new Error(`lifecycle read returned ${floor.length} rows for ${BAR_FLOOR_KEY}; the scope filter allows one`);
  const v = floor[0]?.value;
  return {
    horizon: all.filter((r) => r.constant_name !== BAR_FLOOR_KEY),
    keepFloorRows: typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : null,
  };
}

/**
 * The config invariant the count-bounded bar read rests on (Langston C-1), checked before any data read: the table must
 * keep at least PRE_WINDOW_BARS bars per symbol beyond its day horizon. What it does NOT prove, stated so it is not read
 * as more: the floor keeps the newest bars per symbol up to the read, so for a window that ends in the past a
 * symbol's 240 bars before the window start can still fall outside both the floor and the day horizon. Such a symbol
 * comes back short, is named in the manifest, and its rows that need more drop as history_unavailable in the replay.
 */
export function decideBarFloor(keepFloorRows: number | null, preWindowBars = PRE_WINDOW_BARS): { ok: true } | { ok: false; message: string } {
  if (keepFloorRows === null) {
    return { ok: false, message: `REFUSED: no valid data_lifecycle ${BAR_FLOOR_KEY} (absent, or not a positive whole number); the pre-window bar read rests on it and has no fallback.` };
  }
  if (preWindowBars > keepFloorRows) {
    return { ok: false, message: `REFUSED: the stored-bar table keeps only ${keepFloorRows} bars per symbol beyond its day horizon (${BAR_FLOOR_KEY}), fewer than the ${preWindowBars} the pre-window leg asks for; older bars may be in the warm tier.` };
  }
  return { ok: true };
}

/** A whole-second ISO bound: the lower bound rounds up and the upper bound rounds down, so the window only shrinks. */
export function isoSeconds(ms: number, round: 'up' | 'down'): string {
  const s = round === 'up' ? Math.ceil(ms / 1000) : Math.floor(ms / 1000);
  return new Date(s * 1000).toISOString().replace(/\.000Z$/, 'Z');
}

export function sha256(text: string): string {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

/** Row 107 r4: the budget's slack for BUSY retries, a stated default (Langston condition 4); `--retry-allowance` overrides it. */
export const RETRY_ALLOWANCE_DEFAULT = 2;
/** The sample statement's LIMIT: the row bound plus every possible marker and unreported-first row, plus one, so a cut shows. */
export const SAMPLE_ROW_LIMIT = SAMPLE_MAX_ROWS + 2 * MAX_MARKERS_PER_SLICE + 1;
/**
 * A call is not started unless dt-sql's own call wall (DT_SQL_CALL_TIMEOUT_S, which bounds every statement the call
 * runs, its `set_config` included) plus 15 s of transport would end before the slot's stop-by time. r4 used the
 * per-statement ceiling + 30 s (150 s), which a two-statement coverage call (2 × 75 s) consumed exactly (Langston r4
 * advisory, 1585567271735009413).
 */
export const STOP_BY_HEADROOM_MS = DT_SQL_CALL_TIMEOUT_S * 1000 + 15_000;
/** The per-statement limits each heavy call sets for itself. */
export const PASS_STATEMENT_SECONDS = { count: statementTimeoutSeconds(1), sample: statementTimeoutSeconds(1), coverage: statementTimeoutSeconds(2) } as const;
/**
 * The fit bar of a call: two thirds of ITS statements' own limit (Langston `1585553416971886733`: one 80 s bar over a
 * call whose statements are limited below 120 s lets the statement limit fire first, and the abort then reads as a limit
 * failure rather than a fit failure). The client sees one wall time per call, so for a two-statement call the bar is two
 * thirds of ONE statement's limit applied to the WHOLE call: a call under it has every statement under it.
 */
export function fitBarMs(statementSeconds: number): number {
  return Math.floor((statementSeconds * 1000 * 2) / 3);
}
export const PASS_FIT_BAR_MS = {
  count: fitBarMs(PASS_STATEMENT_SECONDS.count), sample: fitBarMs(PASS_STATEMENT_SECONDS.sample), coverage: fitBarMs(PASS_STATEMENT_SECONDS.coverage),
} as const;

export interface ExtractOptions {
  spec: ExtractSpec;
  restartGapMs: number;
  /** An optional tighter bound on the bar read; it may only lower the computed ceiling. */
  maxBarRows?: number | null;
  /** Slice length in hours; a whole number dividing 24. */
  sliceHours: number;
  /** The wait between one call's end and the next call's start. */
  gapMs: number;
  /** Budget slack for BUSY retries; RETRY_ALLOWANCE_DEFAULT when absent. */
  retryAllowance?: number | null;
  /** The slot's end: no call starts unless it could run to the statement ceiling before this. Null = no slot end. */
  stopByMs?: number | null;
  /** Resume a run that PAUSED at a slot end, in the same directory. */
  continueRun?: boolean;
}

export interface ExtractIo {
  client: DtSqlClient;
  readReflog(): Promise<string>;
  gitHead(): { sha: string; dirty: boolean };
  nowMs(): number;
  sleep(ms: number): Promise<void>;
  /**
   * Before every call (PM's pool condition, 2026-12-24, see `judgePool`): `first` is the invocation's first call, which must
   * not start while a pool alert is active; later calls stop on a wait over 5 s, an acquire timeout, or a burst that began
   * during the run and names one of its tables or grows call by call. Returns the reason to stop; null = clear. Must fail
   * closed: an unreadable source is a reason, never null.
   */
  poolCheck(sinceMs: number, first: boolean): Promise<string | null>;
  outDir: string;
}

export type ExtractResult =
  | { ok: true; manifest: Record<string, unknown> }
  | { ok: false; paused: true; message: string }
  | { ok: false; paused?: false; message: string };

/** What a continuation must match exactly (Langston condition 1): the build, the window, the class, the slicing, the SQL. */
export interface RunStamps {
  batch: string; buildSha: string; window: { fromIso: string; toIso: string }; assetClass: string; strategies: string[];
  perCellTarget: number; neuterStride: boolean; sliceHours: number; restartGapMs: number; scanWindowSeconds: number;
  sampleRowLimit: number; sqlFingerprint: string; maxBarRows: number | null;
}

interface CompletedCall { key: string; file: string; sha256: string; wallMs: number | null; invocation: number; atMs: number }
interface RunState {
  stamps: RunStamps;
  startedMs: number;
  horizonBefore: HorizonReading;
  /** The stored-bar table's keep floor at the first reading; every later lifecycle read must return the same. */
  barKeepFloorRows: number;
  completed: CompletedCall[];
  invocations: Array<{ n: number; startedMs: number; gitHead: string; gitDirty: boolean; stopByMs: number | null; endedAs?: string; endedMs?: number }>;
}

/** A stop that keeps every completed call: at the slot end (`slot`) or on the pool condition (`pool`, with its reason). */
class PauseRun extends Error {
  constructor(readonly nextKey: string, readonly why: 'slot' | 'pool' = 'slot', readonly detail: string | null = null) { super(`paused before ${nextKey}`); }
}

function stableJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(',')}]`;
  if (v && typeof v === 'object') return `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${stableJson((v as Record<string, unknown>)[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

function fileSafe(iso: string): string {
  return iso.replace(/[:.]/g, '');
}

/**
 * The SQL a continuation must regenerate byte for byte: the count, coverage and sample statements of the first slice.
 * It does NOT cover the bars or lifecycle statements; the continuation's commit check (same clean commit as the first
 * invocation) is what holds those.
 */
export function sqlFingerprint(spec: ExtractSpec, slices: Slice[]): string {
  return sha256([cellCountSql(spec, slices[0]), coverageSql(spec, slices[0]), sampleSql(spec, slices, [], 0, SAMPLE_ROW_LIMIT)].join('\n'));
}

export async function runExtract(opts: ExtractOptions, io: ExtractIo): Promise<ExtractResult> {
  const { spec, restartGapMs } = opts;
  const maxBarRows = opts.maxBarRows ?? null;
  const retryAllowance = opts.retryAllowance ?? RETRY_ALLOWANCE_DEFAULT;
  const stopByMs = opts.stopByMs ?? null;
  const continueRun = opts.continueRun === true;
  const at = (name: string) => path.join(io.outDir, name);
  /** Written to a temporary name, flushed to disk, then renamed: a file that exists is whole (Langston condition 3). */
  const writeDurable = (name: string, text: string) => {
    fs.mkdirSync(path.dirname(at(name)), { recursive: true });
    const tmp = `${at(name)}.tmp`;
    const fd = fs.openSync(tmp, 'w');
    try { fs.writeSync(fd, text, null, 'utf8'); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, at(name));
  };
  let state: RunState | null = null;
  const saveState = () => { if (state) writeDurable('run.json', JSON.stringify(state, null, 2)); };
  const endInvocation = (how: string) => {
    if (!state) return;
    const inv = state.invocations[state.invocations.length - 1];
    inv.endedAs = how; inv.endedMs = io.nowMs();
    saveState();
  };
  /**
   * A refusal writes REFUSED.txt, never manifest.json (a manifest means a finished run; --continue keys on it). After the
   * bar read a refusal also carries the bar diagnosis (Langston minor 1), so a spent slot still says which symbols
   * reached how far.
   */
  const refuse = (message: string, transportFailed = false, diagnosis: unknown = null): ExtractResult => {
    const transport = transportFailed
      ? '\nThe ssh transport failed (exit 255), so the call\'s state is unknown: check `dt-sql --status` before anything else, and if it reads LOCKED tell CC-INFRA. Never unlock it.\n'
      : '';
    const diag = diagnosis === null ? '' : `\ndiagnosis: ${JSON.stringify(diagnosis, null, 2)}\n`;
    writeDurable('REFUSED.txt', `${message}\n${transport}${diag}\ncalls used this invocation: ${io.client.callsUsed}\n${io.client.log.join('\n')}\n`);
    endInvocation('refused');
    return { ok: false, message };
  };

  const present = fs.existsSync(io.outDir) ? fs.readdirSync(io.outDir) : [];
  if (!continueRun && present.length > 0) {
    return { ok: false, message: `REFUSED: ${io.outDir} is not empty; an extract never overwrites another (a paused run resumes with --continue).` };
  }
  if (continueRun) {
    const why = !present.includes('run.json') ? 'it holds no run.json'
      : !present.includes('PAUSED.json') ? 'it holds no PAUSED.json (the run did not pause at a slot end)'
      : present.includes('REFUSED.txt') ? 'the run REFUSED; a refused run is rerun whole into a new directory'
      : present.includes('manifest.json') ? 'the run already finished' : null;
    if (why) return { ok: false, message: `REFUSED: cannot continue ${io.outDir} — ${why}.` };
  }
  fs.mkdirSync(io.outDir, { recursive: true });

  try {
    if (!Number.isInteger(restartGapMs) || restartGapMs < RESTART_GAP_MIN_MS) {
      return refuse(`REFUSED: the restart gap must be a whole number of ms, at least one 15-minute bar (${RESTART_GAP_MIN_MS}), got ${restartGapMs}.`);
    }
    if (maxBarRows !== null && (!Number.isInteger(maxBarRows) || maxBarRows <= 0)) {
      return refuse(`REFUSED: the stated bar bound must be a positive whole number, got ${maxBarRows}.`);
    }
    if (!Number.isInteger(opts.gapMs) || opts.gapMs < 0) return refuse(`REFUSED: the gap between calls must be a whole number of ms, got ${opts.gapMs}.`);
    if (!Number.isInteger(retryAllowance) || retryAllowance < 0) return refuse(`REFUSED: the retry allowance must be a whole number, got ${retryAllowance}.`);
    if (stopByMs !== null && !Number.isFinite(stopByMs)) return refuse('REFUSED: the stop-by time is not a time.');
    const requestedFromMs = Date.parse(spec.fromIso);
    const requestedToMs = Date.parse(spec.toIso);
    const invocationStartMs = io.nowMs();
    if (!(requestedToMs <= invocationStartMs)) return refuse(`REFUSED: the window ends ${spec.toIso}, after the run started; the rows are not yet fixed.`);

    // P1a: one build, re-read at EVERY invocation (Langston condition 1). The reflog read is ssh only (no dt-sql call).
    const resets = parseDeployResets(await io.readReflog());
    const w = boundToOneBuild(resets, requestedFromMs, requestedToMs, restartGapMs);
    if (!w.ok) return refuse(w.message);
    const snappedFromMs = snapUpToBar(w.fromMs);
    const bounded: ExtractSpec = { ...spec, fromIso: isoSeconds(snappedFromMs, 'up'), toIso: isoSeconds(w.toMs, 'down') };
    if (!(Date.parse(bounded.toIso) > Date.parse(bounded.fromIso))) return refuse('REFUSED: inside one build, from the first bar boundary after the restart gap, the window is empty.');
    let slices: Slice[];
    try { slices = slicesOf(bounded.fromIso, bounded.toIso, opts.sliceHours); } catch (e) { return refuse(`REFUSED: ${(e as Error).message}.`); }
    const stamps: RunStamps = {
      batch: 'T-W20C-SCALAR-LEG', buildSha: w.buildSha, window: { fromIso: bounded.fromIso, toIso: bounded.toIso }, assetClass: bounded.assetClass,
      strategies: bounded.strategies, perCellTarget: bounded.perCellTarget, neuterStride: bounded.neuterStride === true, sliceHours: opts.sliceHours,
      restartGapMs, scanWindowSeconds: scanWindowSeconds(bounded), sampleRowLimit: SAMPLE_ROW_LIMIT, sqlFingerprint: sqlFingerprint(bounded, slices),
      maxBarRows,
    };

    // The call plan, in order. Each heavy call is one slice; the sample needs the whole count first, the bars need the sample.
    const plan: string[] = [
      ...slices.map((s) => `count:${s.fromIso}`), ...slices.map((s) => `sample:${s.fromIso}`), 'bars',
      ...slices.map((s) => `coverage:${s.fromIso}`), 'settings', 'horizon-after',
    ];
    const head = io.gitHead();
    if (continueRun) {
      const stored = JSON.parse(fs.readFileSync(at('run.json'), 'utf8')) as RunState;
      if (stableJson(stored.stamps) !== stableJson(stamps)) {
        const diff = Object.keys(stamps).filter((k) => stableJson((stored.stamps as unknown as Record<string, unknown>)[k]) !== stableJson((stamps as unknown as Record<string, unknown>)[k]));
        return refuse(`REFUSED: this continuation does not match the paused run on ${diff.join(', ')} (stored ${stableJson(Object.fromEntries(diff.map((k) => [k, (stored.stamps as unknown as Record<string, unknown>)[k]])))}, now ${stableJson(Object.fromEntries(diff.map((k) => [k, (stamps as unknown as Record<string, unknown>)[k]])))}) — the build boundary, the window or the extract changed; rerun whole into a new directory.`);
      }
      // The extract code itself, held to the first invocation's build (Langston, Step 4 on 1c3e07a0e). The SQL fingerprint
      // covers the count, coverage and sample statements only; the bars and lifecycle statements are generated from code
      // too, and the bars statement's symbols are not known when the stamps are taken. So a continuation runs only on the
      // same clean commit the run started on: any change to the extract code, in any statement, refuses here.
      const firstHead = stored.invocations[0];
      // Clean must hold for the FIRST invocation too (Langston, row 107 Step 9 on 90a75ce8d): a run started dirty at X and
      // continued clean at X passes both checks below while running code the paused run never ran.
      if (firstHead.gitDirty) return refuse(`REFUSED: the paused run started on a working tree with uncommitted changes (HEAD ${firstHead.gitHead}), so the code it ran is not a commit; rerun whole into a new directory.`);
      if (head.dirty) return refuse(`REFUSED: this continuation runs on a working tree with uncommitted changes (HEAD ${head.sha}); a continuation runs only on the clean commit the run started on (${firstHead.gitHead}).`);
      if (head.sha !== firstHead.gitHead) return refuse(`REFUSED: this continuation runs on commit ${head.sha}, but the paused run started on ${firstHead.gitHead} — the extract code may have changed; rerun whole into a new directory.`);
      for (const c of stored.completed) {
        if (!fs.existsSync(at(c.file)) || sha256(fs.readFileSync(at(c.file), 'utf8')) !== c.sha256) return refuse(`REFUSED: ${c.file}, recorded as completed, is missing or changed on disk.`);
      }
      state = stored;
      const n = state.invocations.length + 1;
      fs.renameSync(at('PAUSED.json'), at(`calls/paused-${n - 1}.json`));
      state.invocations.push({ n, startedMs: invocationStartMs, gitHead: head.sha, gitDirty: head.dirty, stopByMs });
    }

    // The budget, checked before any call (Langston condition 4): every remaining call plus the retry allowance.
    const done = new Set((state?.completed ?? []).map((c) => c.key));
    const remaining = plan.filter((k) => !done.has(k)).length + (continueRun ? 1 : 2);
    if (remaining + retryAllowance > io.client.maxQueryCalls) {
      return refuse(`REFUSED: this run needs ${remaining} dt-sql calls plus a retry allowance of ${retryAllowance}, over the stated budget of ${io.client.maxQueryCalls} (--max-calls). Not started.`);
    }

    let callsThisInvocation = 0;
    /** One dt-sql call, timed on the client stopwatch. */
    const call = async (key: string, label: string, sql: string): Promise<{ text: string; wallMs: number | null }> => {
      if (callsThisInvocation > 0 && opts.gapMs > 0) await io.sleep(opts.gapMs);
      const pool = await io.poolCheck(invocationStartMs, callsThisInvocation === 0);
      if (pool !== null) throw new PauseRun(key, 'pool', `database-pool condition on staging, before ${label}: ${pool}`);
      if (stopByMs !== null && io.nowMs() + STOP_BY_HEADROOM_MS > stopByMs) throw new PauseRun(key);
      callsThisInvocation++;
      const text = await io.client.queryCsv(label, sql);
      return { text, wallMs: io.client.lastWallMs };
    };
    /**
     * A plan step: from disk if a previous invocation completed it, else one call whose raw output is made durable FIRST.
     * `barMs` is the call's fit bar (null for a light call: bars, settings, horizon). A call over it has its raw output
     * written, is NOT recorded as completed, and ends the run.
     */
    const step = async (key: string, file: string, label: string, sql: () => string, barMs: number | null): Promise<string> => {
      const prior = state!.completed.find((c) => c.key === key);
      if (prior) return fs.readFileSync(at(prior.file), 'utf8');
      const { text, wallMs } = await call(key, label, sql());
      writeDurable(file, text);
      if (barMs !== null && wallMs !== null && wallMs > barMs) {
        throw new Error(`${label} took ${wallMs} ms of wall-clock time (client stopwatch), over its ${barMs} ms fit bar (two thirds of its statements' own limit). The pass is abandoned before a later slice can reach the limit; its raw output is kept in ${file}; rerun into a new directory with shorter slices`);
      }
      state!.completed.push({ key, file, sha256: sha256(text), wallMs, invocation: state!.invocations.length, atMs: io.nowMs() });
      saveState();
      return text;
    };

    let partitionText: string;
    if (!continueRun) {
      // The manifest stamps gitHead as the run's provenance; on a dirty tree that stamp names code that did not run, so a
      // fresh run refuses one before any call (Langston, row 107 Step 9 on 90a75ce8d; runs are cut from a clean worktree).
      if (head.dirty) return refuse(`REFUSED: this run would start on a working tree with uncommitted changes (HEAD ${head.sha}); the manifest's gitHead would name code that did not run. Run from a clean checkout.`);
      // (1) horizon, then the decision on it before anything else is read; (2) partition coverage over the window plus warm-up.
      const hCall = await call('horizon-before', 'horizon-before', LIFECYCLE_SQL);
      const hText = hCall.text;
      writeDurable('calls/horizon-before.csv', hText);
      const lifecycle = splitLifecycle(parseCsv(hText));
      const before: HorizonReading = { rows: lifecycle.horizon, nowMs: io.nowMs() };
      const early = decideEraWithWarmup(bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES], parseHorizonRows(before.rows), before.nowMs);
      if (!early.ok) return refuse(`before the extract: ${early.message}`);
      const floor = decideBarFloor(lifecycle.keepFloorRows);
      if (!floor.ok) return refuse(`before the extract: ${floor.message}`);
      const pCall = await call('partitions', 'partition-coverage', PARTITION_BOUNDS_SQL);
      partitionText = pCall.text;
      writeDurable('partitions.csv', partitionText);
      const coverFromMsEarly = Date.parse(bounded.fromIso) - BAR_WARMUP_MS;
      const gapEarly = partitionGap(parseCsv(partitionText), PARTITIONED_TABLES, coverFromMsEarly, Date.parse(bounded.toIso));
      if (gapEarly) return refuse(`REFUSED: a window table is not covered by its partitions (tiered out, or never created) — ${gapEarly}.`);
      state = { stamps, startedMs: invocationStartMs, horizonBefore: before, barKeepFloorRows: lifecycle.keepFloorRows!, completed: [], invocations: [{ n: 1, startedMs: invocationStartMs, gitHead: head.sha, gitDirty: head.dirty, stopByMs }] };
      state.completed.push({ key: 'horizon-before', file: 'calls/horizon-before.csv', sha256: sha256(hText), wallMs: hCall.wallMs, invocation: 1, atMs: io.nowMs() });
      state.completed.push({ key: 'partitions', file: 'partitions.csv', sha256: sha256(partitionText), wallMs: pCall.wallMs, invocation: 1, atMs: io.nowMs() });
      saveState();
    } else {
      // The slot start: the hot horizon re-read and held to the first reading (Langston condition 1).
      const st = state!;
      let slotText: string;
      try {
        slotText = (await call(`slot-horizon-${st.invocations.length}`, 'slot-horizon', LIFECYCLE_SQL)).text;
      } catch (e) {
        // A held continuation names the call the work resumes at, not the slot read (Langston r5 minor 3).
        if (e instanceof PauseRun) throw new PauseRun(plan.find((k) => !done.has(k)) ?? e.nextKey, e.why, e.detail);
        throw e;
      }
      writeDurable(`calls/slot-horizon-${st.invocations.length}.csv`, slotText);
      const slotLifecycle = splitLifecycle(parseCsv(slotText));
      const slot: HorizonReading = { rows: slotLifecycle.horizon, nowMs: io.nowMs() };
      const g = guardHorizons(st.horizonBefore, slot, bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES]);
      if (!g.ok) return refuse(`at the start of invocation ${st.invocations.length}: ${g.message}`);
      if (slotLifecycle.keepFloorRows !== st.barKeepFloorRows) {
        return refuse(`at the start of invocation ${st.invocations.length}: REFUSED: the stored-bar table's keep floor changed (first reading ${st.barKeepFloorRows}, now ${slotLifecycle.keepFloorRows}) — POPULATION MAY BE TRUNCATED.`);
      }
      partitionText = fs.readFileSync(at('partitions.csv'), 'utf8');
    }
    const st = state!;
    const coverFromMs = Date.parse(bounded.fromIso) - BAR_WARMUP_MS;

    // (3) the per-cell count, one call per slice, then the prediction written down before the sample is drawn.
    const countRecords: CsvRecord[] = [];
    const countRows: Row[] = [];
    for (const s of slices) {
      const text = await step(`count:${s.fromIso}`, `calls/count-${fileSafe(s.fromIso)}.csv`, `cell-count ${s.fromIso}`, () => cellCountSql(bounded, s), PASS_FIT_BAR_MS.count);
      const [b] = readCall(`cell-count ${s.fromIso}`, text, [COUNT_HEADER], PASS_STATEMENT_SECONDS.count);
      countRecords.push(...b.records); countRows.push(...b.rows);
    }
    const countText = [COUNT_HEADER.join(','), ...countRecords.map((r) => r.raw)].join('\n') + '\n';
    const sliceCounts = parseSliceCounts(countRows, slices);
    const counts = sumSliceCounts(sliceCounts);
    const prediction = predictDraw(counts, bounded.perCellTarget, bounded.neuterStride);
    const predictedTotal = prediction.reduce((a, p) => a + p.predicted, 0);
    if (!fs.existsSync(at('prediction.json'))) {
      writeDurable('prediction.json', JSON.stringify({ writtenAtMs: io.nowMs(), window: stamps.window, perCellTarget: bounded.perCellTarget, neuterStride: bounded.neuterStride === true, prediction, predictedTotal }, null, 2));
    }
    if (predictedTotal > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the predicted draw is ${predictedTotal} rows, over the ${SAMPLE_MAX_ROWS}-row sample bound; lower the per-cell target.`);

    // (4) the sample, one call per slice, its markers checked against the count, then the kept rows against the prediction.
    const sliceTotal = new Map<string, number>();
    for (const c of sliceCounts) sliceTotal.set(c.sliceFromIso, (sliceTotal.get(c.sliceFromIso) ?? 0) + c.n);
    const sampleRecords: CsvRecord[] = [];
    const sampleRows: Row[] = [];
    for (let i = 0; i < slices.length; i++) {
      const s = slices[i];
      const label = `sample ${s.fromIso}`;
      const text = await step(`sample:${s.fromIso}`, `calls/sample-${fileSafe(s.fromIso)}.csv`, label, () => sampleSql(bounded, slices, sliceCounts, i, SAMPLE_ROW_LIMIT), PASS_FIT_BAR_MS.sample);
      const empty = (sliceTotal.get(s.fromIso) ?? 0) === 0;
      const [b] = readCall(label, text, [SAMPLE_HEADER], PASS_STATEMENT_SECONDS.sample, empty ? new Set([0]) : new Set());
      if (b.rows.length >= SAMPLE_ROW_LIMIT) return refuse(`REFUSED: ${label} returned ${b.rows.length} rows, the statement's LIMIT; the result may be cut.`);
      sampleRecords.push(...b.records); sampleRows.push(...b.rows);
    }
    const sliceDisagreement = checkSampleSlices(sampleRows, slices, sliceCounts);
    if (sliceDisagreement) return refuse(`REFUSED: the population moved between the count and the sample — ${sliceDisagreement}.`);
    const keptIdx = sampleRows.map((r, i) => (r.row_kind === 'row' ? i : -1)).filter((i) => i >= 0);
    const sample = keptIdx.map((i) => sampleRows[i]);
    if (sample.length > SAMPLE_MAX_ROWS) return refuse(`REFUSED: the sample returned ${sample.length} rows, over the ${SAMPLE_MAX_ROWS}-row bound.`);
    const sampleText = orderSampleRecords(SAMPLE_HEADER, keptIdx.map((i) => sampleRecords[i]), sample);
    const disagreement = checkSampleAgainstPrediction(sample, prediction);
    if (disagreement) return refuse(`REFUSED: the population moved between the count and the sample — ${disagreement}.`);
    const symbols = [...new Set(sample.map((r) => r.symbol as string))].sort();
    if (symbols.length === 0) return refuse('REFUSED: the sample is empty; there is nothing to replay.');

    // (5) the bars: the newest PRE_WINDOW_BARS per symbol before the window, then the window, under the computed ceiling.
    const ceiling = barCeiling(symbols.length, bounded.fromIso, bounded.toIso);
    if (maxBarRows !== null && maxBarRows > ceiling.rows) {
      return refuse(`REFUSED: the stated bar bound ${maxBarRows} is above the computed ceiling ${ceiling.rows} (${JSON.stringify(ceiling)}); it may only tighten it.`);
    }
    const barBound = maxBarRows ?? ceiling.rows;
    const barsText = await step('bars', 'bars.csv', 'bars', () => barsSql(bounded.assetClass, symbols, bounded.fromIso, bounded.toIso, PRE_WINDOW_BARS), null);
    const bars = parseCsv(barsText);
    if (bars.length > barBound) {
      return refuse(`REFUSED: the bar read returned ${bars.length} rows, over the bound of ${barBound} (computed ceiling ${ceiling.rows} = ${ceiling.symbols} symbols × (${ceiling.preWindowBars} + ${ceiling.windowDays} days × ${ceiling.barsPerDay})${maxBarRows !== null ? `; stated bound ${maxBarRows}` : ''}).`);
    }
    // How far back the count reached, RECORDED and never refused on (Langston C-1): a bar older than the day horizon is
    // held by the keep floor, checked at the first read. A symbol short of PRE_WINDOW_BARS is named in the manifest.
    const barHorizonDays = parseHorizonRows(st.horizonBefore.rows).get(BAR_TABLE);
    const preWindow = preWindowSummary(bars, symbols, bounded.fromIso, PRE_WINDOW_BARS,
      typeof barHorizonDays === 'number' ? st.horizonBefore.nowMs - barHorizonDays * DAY_MS : null);
    const barDiagnosis = { preWindow, barRows: bars.length };
    const barsFromIso = preWindow.earliestIso ?? bounded.fromIso;

    // (6) coverage with its orphan anti-count, one call per slice; (7) the settings snapshot.
    const coverageRecords: CsvRecord[] = [];
    const coverageRows: Row[] = [];
    const orphanRecords: CsvRecord[] = [];
    const orphanRows: Row[] = [];
    for (const s of slices) {
      const label = `coverage ${s.fromIso}`;
      const text = await step(`coverage:${s.fromIso}`, `calls/coverage-${fileSafe(s.fromIso)}.csv`, label, () => coverageSql(bounded, s), PASS_FIT_BAR_MS.coverage);
      const [c, o] = readCall(label, text, [COVERAGE_HEADER, ORPHAN_HEADER], PASS_STATEMENT_SECONDS.coverage);
      coverageRecords.push(...c.records); coverageRows.push(...c.rows);
      orphanRecords.push(...o.records); orphanRows.push(...o.rows);
    }
    const coverageText = [COVERAGE_HEADER.join(','), ...coverageRecords.map((r) => r.raw)].join('\n') + '\n';
    const orphanText = [ORPHAN_HEADER.join(','), ...orphanRecords.map((r) => r.raw)].join('\n') + '\n';
    const coverage = sumSliceCoverage(coverageRows, slices);
    const orphans = parseOrphans(orphanRows, slices);
    const snapshotRaw = await step('settings', 'calls/settings.csv', 'settings-snapshot', () => SETTINGS_SNAPSHOT_SQL, null);
    const snapshot = toSnapshotRows(parseCsv(snapshotRaw));
    if (snapshot.length === 0) return refuse('REFUSED: the settings snapshot is empty; the replay cannot run against settings it did not load.', false, barDiagnosis);

    // (8) the horizon again: identical to the first reading, and the window still servable under it.
    const afterText = await step('horizon-after', 'calls/horizon-after.csv', 'horizon-after', () => LIFECYCLE_SQL, null);
    const afterLifecycle = splitLifecycle(parseCsv(afterText));
    const after: HorizonReading = { rows: afterLifecycle.horizon, nowMs: io.nowMs() };
    const guard = guardHorizons(st.horizonBefore, after, bounded.fromIso, BAR_WARMUP_MS, [...HORIZON_TABLES]);
    if (!guard.ok) return refuse(guard.message, false, barDiagnosis);
    if (afterLifecycle.keepFloorRows !== st.barKeepFloorRows) {
      return refuse(`REFUSED: the stored-bar table's keep floor changed during the run (first reading ${st.barKeepFloorRows}, last ${afterLifecycle.keepFloorRows}) — POPULATION MAY BE TRUNCATED.`, false, barDiagnosis);
    }

    const snapshotText = JSON.stringify(snapshot);
    const files: Record<string, string> = {
      'sample.csv': sampleText, 'bars.csv': barsText, 'snapshot.json': snapshotText, 'counts.csv': countText, 'coverage.csv': coverageText,
      'orphans.csv': orphanText, 'partitions.csv': partitionText,
    };
    for (const [name, text] of Object.entries(files)) writeDurable(name, text);
    const manifest: Record<string, unknown> = {
      batch: 'T-W20C-SCALAR-LEG', row: 107,
      gitHead: head.sha, gitDirty: head.dirty, invocations: st.invocations,
      requested: { fromIso: spec.fromIso, toIso: spec.toIso },
      window: {
        fromIso: bounded.fromIso, toIso: bounded.toIso, barsFromIso, preWindowBars: PRE_WINDOW_BARS, earlyCheckWarmupMs: BAR_WARMUP_MS, scanWindowSeconds: scanWindowSeconds(bounded),
        afterGapIso: new Date(w.fromMs).toISOString(), snappedToBarIso: bounded.fromIso,
      },
      spec: bounded, stamps,
      restartGap: { ms: restartGapMs, minimumMs: RESTART_GAP_MIN_MS, basis: 'one 15-minute bar period; producer warm-up on the four tables read at gate 2, none longer' },
      barCeiling: { ...ceiling, statedBound: maxBarRows, bound: barBound, observed: bars.length },
      preWindow: { ...preWindow, note: 'bounded by count: the newest pre-window bars per symbol; a short symbol has no older bar in the hot store, so its rows that need more drop as history_unavailable in the replay. spanMs and pastHorizonStart are recorded, not refused on: bars past the day horizon are held by the keep floor.' },
      keepFloor: { key: BAR_FLOOR_KEY, rows: st.barKeepFloorRows, preWindowBars: PRE_WINDOW_BARS, checked: 'before any data read, and held equal at every later lifecycle read' },
      revisionCoverage: revisionCoverage(bars),
      revisionCoverageNote: 'spans every returned bar, so up to PRE_WINDOW_BARS pre-window bars per symbol; runs extracted before the count-bounded read covered only a 60-hour pre-window slice, so do not compare revision coverage across the two',
      partitionCoverage: { tables: PARTITIONED_TABLES, fromIso: new Date(coverFromMs).toISOString(), toIso: bounded.toIso, partitionsRead: parseCsv(partitionText).length },
      callBudget: { maxCalls: io.client.maxQueryCalls, retryAllowance, plannedCalls: 5 + 3 * slices.length },
      sampleMaxRows: SAMPLE_MAX_ROWS, sampleRowLimit: SAMPLE_ROW_LIMIT,
      slices: {
        hours: opts.sliceHours, count: slices.length, list: slices, perSliceCounts: sliceCounts,
        statementLimitsSeconds: PASS_STATEMENT_SECONDS, ceilings: { statementSeconds: STATEMENT_CEILING_S, callStatementSumSeconds: CALL_STATEMENT_BUDGET_S, dtSqlCallSeconds: DT_SQL_CALL_TIMEOUT_S },
        fitBarMs: PASS_FIT_BAR_MS, gapMs: opts.gapMs,
      },
      build: { sha: w.buildSha, resetLine: w.resetLine, laterResetLine: w.laterResetLine },
      horizon: { tables: HORIZON_TABLES, before: { ...st.horizonBefore, decision: guard.before }, after: { ...after, decision: guard.after } },
      counts, prediction, predictedTotal,
      drawControl: {
        countLegDiscriminatingCells: prediction.filter((p) => p.countLegDiscriminates).length,
        cells: prediction.length,
        note: 'With the rank cap the draw is min(n, target). For a cell at or above target the row-count check returns target whatever the population did, so it does NOT discriminate a move there; the discriminating legs are the per-row cell_n equality and the per-slice markers. Only the cells counted above had a row count that could catch a move.',
      },
      sampleRows: sample.length, symbols: symbols.length, barRows: bars.length, coverage, orphans, settingsRows: snapshot.length,
      calls: {
        completed: st.completed,
        timing: 'wallMs is the client stopwatch around one dt-sql call: login, TLS check, start-up (≈0.5–0.8 s measured) and transfer included. dt-sql logs no duration; this is not a server execution time.',
        thisInvocationLog: io.client.log,
      },
      sha256: Object.fromEntries(Object.entries(files).map(([name, text]) => [name, sha256(text)])),
    };
    writeDurable('manifest.json', JSON.stringify(manifest, null, 2));
    endInvocation('finished');
    return { ok: true, manifest };
  } catch (err) {
    if (err instanceof PauseRun) {
      if (!state) {
        return refuse(err.why === 'pool'
          ? `REFUSED: ${err.detail}; nothing was read (a run pauses only after its first two reads are recorded) — start again into a new directory when the pool is clear.`
          : `REFUSED: the stop-by time leaves no room before ${err.nextKey}; a run pauses only after its first two reads are recorded.`);
      }
      writeDurable('PAUSED.json', JSON.stringify({ nextKey: err.nextKey, reason: err.why, detail: err.detail, atMs: io.nowMs(), stopByMs, completed: state.completed.length }, null, 2));
      endInvocation(err.why === 'pool' ? 'paused-pool' : 'paused');
      return err.why === 'pool'
        ? { ok: false, paused: true, message: `PAUSED ON THE POOL CONDITION before ${err.nextKey}: ${err.detail}. Every completed call is kept; report the stop to PM and Infra, and resume only on their go with --continue.` }
        : { ok: false, paused: true, message: `PAUSED before ${err.nextKey} (stop-by ${new Date(stopByMs!).toISOString()}); resume in a later slot with --continue.` };
    }
    const budget = err instanceof DtSqlRefusal && err.action === 'budget';
    return refuse(`REFUSED${budget ? ' (CALL BUDGET SPENT — no extract; rerun whole into a new directory)' : ''}: ${(err as Error).message}`, err instanceof DtSqlRefusal && err.code === 255);
  }
}

/** `dt-sql <args>` as deploy on staging, SQL on stdin. No client-side timeout and no signal: the call runs to its own end. */
export function sshTransport(target = STAGING, beforeDispatch?: (kind: 'status' | 'sql') => void): DtSqlTransport {
  return {
    run(args, stdin) {
      return new Promise((resolve, reject) => {
        if (stdin === null) beforeDispatch?.('status');
        const child = spawn('ssh', ['-o', 'BatchMode=yes', target, 'dt-sql', ...args], { stdio: [stdin === null ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
        let stdout = '';
        let stderr = '';
        let dispatchError: unknown;
        child.stdout!.setEncoding('utf8').on('data', (d: string) => { stdout += d; });
        child.stderr!.setEncoding('utf8').on('data', (d: string) => { stderr += d; });
        child.on('error', reject);
        child.on('close', (code) => {
          if (dispatchError !== undefined) reject(dispatchError);
          else resolve({ code: code ?? -1, stdout, stderr });
        });
        if (stdin !== null) {
          try {
            beforeDispatch?.('sql');
          } catch (error) {
            dispatchError = error;
            // Let the empty input terminate normally. The remote command rejects it before acquiring its lock.
            child.stdin!.end();
            return;
          }
          child.stdin!.end(stdin);
        }
      });
    },
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  };
}

/**
 * The pool rows, read on staging (ssh only, no database): every `db-pool-wait*`, `db-pool-acquire*` or `db-unreachable*`
 * alert row that is not resolved, or that was raised, fired or re-folded since `since`, with the wait sizes its monitor
 * wrote. Its positive control is the family's own history: the script must see at least one row of the family ever
 * written, or it cannot be shown able to see one and the check reports a reason.
 * The key is read from the row's top-level `dedupe_key` only; measured 2026-12-24, no pool-family row carries its key only in
 * metadata (all 495 metadata-only keys are `gov-*`), so that read is not blind for this family (Langston).
 * ⚠️ That control reaches the WAIT rows only (465 of 473 at 2026-12-24) and the 8 acquire-timeout rows. The
 * `db-unreachable*` arm is INERT, not quiet: no row of that key has ever been written — its writer, B-DB-REACHABILITY-ALERT
 * (#1217), is held before staging — so nothing shows this check able to see one (Langston r5 minor 2). The site rule
 * in `judgePool` has never fired either (0 of 465 wait rows name the extract's tables); count nothing from its silence.
 */
export const POOL_CHECK_PY = `import json,sys,datetime
since=datetime.datetime.fromisoformat(sys.argv[1].replace('Z','+00:00'))
rows={}
strict_input=len(sys.argv)>2
for line_no,l in enumerate(open('/var/log/dawntrader/system-alerts.jsonl'),1):
    try: r=json.loads(l)
    except Exception:
        if strict_input and l.strip(): raise SystemExit('unreadable alert record at line %d' % line_no)
        continue
    if strict_input and not isinstance(r,dict): raise SystemExit('expected an alert object at line %d' % line_no)
    k=r.get('dedupe_key') or ''
    if k.startswith(('db-pool-wait','db-pool-acquire','db-unreachable')):
        alert_id=r.get('id')
        if strict_input and (not isinstance(alert_id,str) or not alert_id.strip()):
            raise SystemExit('invalid pool alert id at line %d' % line_no)
        rows.setdefault(alert_id,{}).update(r)
def ts(t):
    try: return datetime.datetime.fromisoformat(str(t).replace('Z','+00:00'))
    except Exception: return None
print('POOL-FAMILY %d' % len(rows))
for r in rows.values():
    m=r.get('metadata') or {}
    times=[x for x in (ts(m.get('last_at')),ts(r.get('fired_at')),ts(r.get('created_at'))) if x]
    if r.get('state')=='resolved' and not any(x>=since for x in times): continue
    print('ROW '+json.dumps({'id':r.get('id'),'key':r.get('dedupe_key'),'state':r.get('state'),
        'started':m.get('first_at') or r.get('created_at'),'last':m.get('last_at') or r.get('fired_at') or r.get('created_at'),
        'waitsOver1s':m.get('waitsOver1s'),'waitsOver5s':m.get('waitsOver5s'),'maxWaitMs':m.get('maxWaitMs'),'maxWaitSite':m.get('maxWaitSite')}))
print('END')
`;

export interface PoolRow {
  id: string; key: string; state: string | null; started: string | null; last: string | null;
  waitsOver1s: number | null; waitsOver5s: number | null; maxWaitMs: number | null; maxWaitSite: string | null;
}

/** Reads POOL_CHECK_PY's output for the GOOD shape only: a family count above zero, ROW lines, then END. Anything else is a reason. */
export function readPoolRows(stdout: string): { family: number; rows: PoolRow[] } | string {
  const lines = stdout.trim().split('\n');
  const fam = lines[0]?.match(/^POOL-FAMILY (\d+)$/);
  if (!fam) return `the pool check printed no family count: ${JSON.stringify(stdout.slice(0, 200))}`;
  if (Number(fam[1]) === 0) return 'the pool check saw no pool-family alert rows at all, so it cannot be shown able to see one';
  if (lines[lines.length - 1] !== 'END') return `the pool check printed an unexpected shape (no END line): ${JSON.stringify(stdout.slice(0, 200))}`;
  const rows: PoolRow[] = [];
  for (const l of lines.slice(1, -1)) {
    if (!l.startsWith('ROW ')) return `the pool check printed an unexpected line: ${JSON.stringify(l.slice(0, 200))}`;
    let r: Record<string, unknown>;
    try { r = JSON.parse(l.slice(4)); } catch { return `the pool check printed an unreadable row: ${JSON.stringify(l.slice(0, 200))}`; }
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const str = (v: unknown) => (typeof v === 'string' ? v : null);
    if (!str(r.id) || !str(r.key)) return `the pool check printed a row with no id or key: ${JSON.stringify(l.slice(0, 200))}`;
    rows.push({ id: str(r.id)!, key: str(r.key)!, state: str(r.state), started: str(r.started), last: str(r.last),
      waitsOver1s: num(r.waitsOver1s), waitsOver5s: num(r.waitsOver5s), maxWaitMs: num(r.maxWaitMs), maxWaitSite: str(r.maxWaitSite) });
  }
  return { family: Number(fam[1]), rows };
}

/**
 * The extract's own tables: a pool burst whose slowest wait names one of them is treated as ours. DERIVED from
 * HORIZON_TABLES, the list of tables the window reads, so a table added to the read cannot be missed here — the r5
 * hand-written list named three of the four and left out pair_scan_archive, which the sample joins per row (Langston
 * 1585580457003581524). Table names are plain identifiers, so no escaping is needed (asserted below).
 */
export const OWN_QUERY_SITE_RX = new RegExp(HORIZON_TABLES.map((t) => {
  if (!/^[a-z0-9_]+$/.test(t)) throw new Error(`table name ${t} is not a plain identifier`);
  return t;
}).join('|'));

/**
 * PM's pool condition (PM Claude, 2026-12-24, replacing "no new pool alert since the run started", which the pool monitor's
 * short bursts — 37 in 24 h, none over 5 s — would trip for nothing):
 *   - the invocation's FIRST call does not start while any pool-family alert is active (not resolved);
 *   - a later call stops on: an acquire-timeout or unreachable row active since the run started; any wait over 5 s (its
 *     `waitsOver5s` above zero or `maxWaitMs` over 5000); or a burst that BEGAN during the run and either names one of the
 *     extract's tables as its slowest-wait site or grows call by call (`waitsOver1s` rising at each of the last two
 *     checks, three readings). A wait row active since the start with neither wait size readable stops (fail closed).
 * `history` carries each burst's `waitsOver1s` readings across checks within one invocation.
 * Limit, stated: the extract's reads run as `dt_reader` outside the app pool, so a burst naming "our" query can only be
 * app work on the same tables; the growth rule is the one that sees our load.
 */
export interface LiveStart { nowMs: number; withinMs: number }

/**
 * `liveStart` (null for row 107, whose start rule is unchanged) is the #707 read's start rule (PM 1587109037290299525,
 * Langston 1587104954357911653): an open db-pool-wait row holds the first call only while it is LIVE — its `last` within
 * `withinMs` of now (one 5-minute flush) — and an open row that has gone quiet does not. An acquire-timeout or
 * unreachable row holds while open, and an open wait row whose last time cannot be read holds (fail closed).
 */
export function judgePool(rows: PoolRow[], sinceMs: number, first: boolean, history: Map<string, number[]>, ownSite: RegExp = OWN_QUERY_SITE_RX, liveStart: LiveStart | null = null): string | null {
  const at = (t: string | null) => (t === null ? NaN : Date.parse(t));
  if (first) {
    const active = rows.filter((r) => r.state !== 'resolved').filter((r) => {
      if (liveStart === null || !/^db-pool-wait/.test(r.key)) return true;
      const last = at(r.last);
      return Number.isNaN(last) || last >= liveStart.nowMs - liveStart.withinMs;
    });
    return active.length ? `a pool alert is active, so the run does not start: ${active.map((r) => `${r.key} (${r.state})`).join('; ')}` : null;
  }
  const hits: string[] = [];
  for (const r of rows) {
    // An undateable row is treated like an unreadable wait size: a stop, never a skip (Langston r5 minor 1; the one
    // fail-open branch r5 had — Math.max over a NaN is NaN, and `!(NaN >= since)` skipped the row).
    if (Number.isNaN(at(r.last)) || Number.isNaN(at(r.started))) { hits.push(`${r.key} carries an undateable time (started ${r.started}, last ${r.last})`); continue; }
    const last = Math.max(at(r.last), at(r.started));
    if (!(last >= sinceMs)) continue;
    if (/^db-pool-acquire|^db-unreachable/.test(r.key)) { hits.push(`${r.key} at ${r.last}`); continue; }
    if (r.waitsOver5s === null && r.maxWaitMs === null) { hits.push(`${r.key} at ${r.last} carries no readable wait size`); continue; }
    if ((r.waitsOver5s ?? 0) > 0 || (r.maxWaitMs ?? 0) > 5000) { hits.push(`${r.key}: a wait over 5 s (longest ${r.maxWaitMs} ms, ${r.waitsOver5s} over 5 s)`); continue; }
    if (!(at(r.started) >= sinceMs)) continue;
    if (r.maxWaitSite !== null && ownSite.test(r.maxWaitSite)) { hits.push(`${r.key}: a burst begun during the run names ${r.maxWaitSite}`); continue; }
    const h = history.get(r.id) ?? [];
    if (r.waitsOver1s !== null) h.push(r.waitsOver1s);
    history.set(r.id, h);
    const n = h.length;
    if (n >= 3 && h[n - 3] < h[n - 2] && h[n - 2] < h[n - 1]) hits.push(`${r.key}: a burst begun during the run grows call by call (waits over 1 s ${h.slice(-3).join(' → ')})`);
  }
  return hits.length ? hits.join('; ') : null;
}

// The one-shot launcher can put a wall-clock limit on this alert-file read.
// Bound the remote Python process too, even if SSH connects late or disconnects.
// This source and its timeout never reach the database query transport.
const POOL_CHECK_DEADLINE_PY = `import signal,sys,time
remaining = int(sys.argv[2]) / 1000 - time.time()
if remaining <= 0:
    raise SystemExit('pool probe deadline elapsed')
signal.setitimer(signal.ITIMER_REAL, remaining)
`;

/** `ownSite` names the caller's tables. `liveWithinMs` turns on the live-contention start rule (see `judgePool`).
 * `probeBeforeMs` is the optional exclusive deadline for the launcher's alert-file probe, never a database timeout. */
export function sshPoolCheck(
  target = STAGING, ownSite: RegExp = OWN_QUERY_SITE_RX, liveWithinMs: number | null = null, probeBeforeMs?: number,
) {
  const history = new Map<string, number[]>();
  return async (sinceMs: number, first: boolean): Promise<string | null> => {
    try {
      const args = ['-o', 'BatchMode=yes', target, 'python3', '-', new Date(sinceMs).toISOString()];
      let input = POOL_CHECK_PY;
      let timeout: number | undefined;
      if (probeBeforeMs !== undefined) {
        timeout = probeBeforeMs - Date.now();
        if (!Number.isSafeInteger(probeBeforeMs) || timeout <= 0 || timeout > 2_147_483_647) {
          return 'the pool check deadline is invalid or elapsed';
        }
        args.push(String(probeBeforeMs));
        input = POOL_CHECK_DEADLINE_PY + input;
      }
      const bounds = timeout === undefined ? {} : { timeout, killSignal: 'SIGKILL' as const };
      const out = execFileSync('ssh', args, { input, encoding: 'utf8', ...bounds });
      const read = readPoolRows(out);
      const reason = typeof read === 'string' ? read
        : judgePool(read.rows, sinceMs, first, history, ownSite, liveWithinMs === null ? null : { nowMs: Date.now(), withinMs: liveWithinMs });
      return probeBeforeMs !== undefined && Date.now() >= probeBeforeMs
        ? 'the pool check completed at or after the deadline'
        : reason;
    } catch (e) {
      return `the pool check could not run: ${(e as Error).message.split('\n')[0]}`;
    }
  };
}

function arg(name: string): string {
  const i = process.argv.indexOf(`--${name}`);
  const v = i >= 0 ? process.argv[i + 1] : undefined;
  if (!v || v.startsWith('--')) throw new Error(`--${name} is required; it has no default`);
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
  const stopBy = process.argv.includes('--stop-by') ? Date.parse(arg('stop-by')) : null;
  if (stopBy !== null && !Number.isFinite(stopBy)) throw new Error('--stop-by must be an ISO time');
  const result = await runExtract({
    spec, restartGapMs: int('restart-gap-ms'), maxBarRows: optionalInt('max-bar-rows'), sliceHours: int('slice-hours'), gapMs: int('gap-ms'),
    retryAllowance: optionalInt('retry-allowance'), stopByMs: stopBy, continueRun: process.argv.includes('--continue'),
  }, {
    client: new DtSqlClient(sshTransport(), { maxQueryCalls: int('max-calls'), ...DT_SQL_BUSY_DEFAULTS }),
    readReflog: async () => execFileSync('ssh', ['-o', 'BatchMode=yes', STAGING, 'git -C /home/deploy/dawntrader reflog --date=iso'], { encoding: 'utf8' }),
    gitHead: () => ({
      sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
      dirty: execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() !== '',
    }),
    nowMs: () => Date.now(),
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    poolCheck: sshPoolCheck(),
    outDir: path.resolve(arg('out')),
  });
  console.log(result.ok ? `EXTRACT OK — ${arg('out')}` : `EXTRACT ${result.message}`);
  process.exitCode = result.ok ? 0 : result.paused ? 3 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error(`EXTRACT FAILED: ${(err as Error).message}`); process.exitCode = 1; });
}
