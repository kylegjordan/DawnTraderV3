/**
 * T-W20C-SCALAR-LEG (row 107) OBJ-0 + P1 — the extract SQL, generated, never hand-edited per run.
 *
 * The sampler (OBJ-0, the defect the 2026-08 run measured): ONE dedup rule applied to BOTH arms (`DISTINCT ON` leading
 * its own `ORDER BY`), ordering and striding OUTSIDE the dedup on (captured_at, archive_id), and a RANK-SPACE stride per
 * (arm × lane) cell — replacing the old id-space modulo (`archive_id % 797`), which confined the no-fire arm to one month.
 * A global stride constant is refused by the data (fired : no-fire mass ≈ 17.6 : 1 in 2026-09), so the stride is per
 * cell: every cell is thinned toward the same target.
 *
 * Bounds are ABSOLUTE timestamps (D3: never `now() - interval`). dt-sql reads SQL on stdin and takes no bind
 * parameters, so each bound is validated to the strict ISO-8601 UTC form before it is written into the text; anything
 * else refuses. The generated SQL contains no backslash (dt-sql refuses one at the login step).
 */
import { DEFAULT_MCE_CONFIG } from '../../types/market-context';

/** The decision arms, from the base row's reject stage: the strategy declined (no-fire) vs everything past it. */
export const ARM_SQL = `CASE WHEN b.reject_stage = 'strategy_internal' THEN 'no_fire' ELSE 'fired' END`;

/**
 * The lane, from the base row's writer and mode. Only two lanes write provenance today: the VTS runner (xStock eval
 * cycle and crypto VTS) and the signal orchestrator in paper mode (from row 106). Any other combination is reported as
 * 'other' and never enters a lane's figure.
 */
export const LANE_SQL = `CASE WHEN b.source = 'vts-runner' THEN 'vts' WHEN b.source = 'signal-orchestrator' AND b.mode = 'paper' THEN 'paper' ELSE 'other' END`;

const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const IDENT = /^[a-z_][a-z0-9_]*$/;

export function isoLiteral(iso: string): string {
  if (!ISO_UTC.test(iso) || !Number.isFinite(Date.parse(iso))) throw new Error(`extract bound not a strict ISO-8601 UTC timestamp: ${JSON.stringify(iso)}`);
  return `'${iso}'::timestamptz`;
}

function identLiteral(v: string): string {
  if (!IDENT.test(v)) throw new Error(`extract filter not a plain identifier: ${JSON.stringify(v)}`);
  return `'${v}'`;
}

function assertNoBackslash(sql: string): string {
  if (sql.includes('\\')) throw new Error('generated SQL contains a backslash');
  return sql;
}

export interface ExtractSpec {
  fromIso: string;
  toIso: string;
  assetClass: string;
  /** Strategies to include; empty = every strategy the rows carry. */
  strategies: string[];
  /** Rows wanted per (arm × lane) cell after the stride. */
  perCellTarget: number;
  /** OBJ-0 mutation control: neuter the stride to `WHERE true` (pre-registered: the day histogram moves toward the densest days). */
  neuterStride?: boolean;
  /** P6 join window in milliseconds; defaults to the MCE's own context-cache window (`DEFAULT_MCE_CONFIG.cacheTTLMs`). */
  scanWindowMs?: number;
}

/** The P6 join window in whole seconds; refuses anything that is not a positive whole number of seconds. */
export function scanWindowSeconds(spec: Pick<ExtractSpec, 'scanWindowMs'>): number {
  const ms = spec.scanWindowMs ?? DEFAULT_MCE_CONFIG.cacheTTLMs;
  if (!Number.isInteger(ms) || ms <= 0 || ms % 1000 !== 0) throw new Error(`scan window must be a positive whole number of seconds in ms, got ${ms}`);
  return ms / 1000;
}

function scopeWhere(spec: ExtractSpec, alias: 'b' | 'p'): string {
  const parts = [
    `${alias}.captured_at >= ${isoLiteral(spec.fromIso)}`,
    `${alias}.captured_at < ${isoLiteral(spec.toIso)}`,
    `${alias}.asset_class = ${identLiteral(spec.assetClass)}`,
  ];
  if (spec.strategies.length > 0) parts.push(`${alias}.strategy IN (${spec.strategies.map(identLiteral).join(', ')})`);
  return parts.join('\n    AND ');
}

/**
 * Row 107 Step 9 r3 — PER-DAY SLICES, one dt-sql call each for the count, the sample and the coverage.
 * The r2 shape pruned to the window's partitions but joined the archive once per provenance row (an index probe each):
 * the Dec 18 sizing read (`EXPLAIN ANALYZE`, 2026-12-24 05:15Z) took 36.3 s for ONE day, 851,446 probes, so eleven days
 * cannot fit inside dt-sql's 300 s call limit (`CALL_TIMEOUT_S`, and a call that reaches it locks dt-sql for everyone).
 * So each call now runs one statement per UTC day, and each statement:
 *   - reads the day's archive rows ONCE into a `MATERIALIZED` CTE of the few columns the dedup needs, which the planner
 *     joins by hash instead of probing per row;
 *   - runs under a per-statement time limit set by the call's FIRST statement, chosen so that every statement together
 *     cannot reach the 300 s call limit (`sliceTimeoutSeconds`). A statement that hits it fails the call cleanly (SQL
 *     error, no lock) instead of the call running into the lock.
 * A UTC-day cut never splits a dedup key: the key holds one minute (`date_trunc('minute', …)`), and a minute lies inside
 * one day. So the per-day dedup rows are exactly the whole-window dedup rows, partitioned by day.
 */
export interface Slice { fromIso: string; toIso: string }

/** dt-sql's own limits (`/usr/local/bin/dt-sql` CALL_TIMEOUT_S; `dt-sql-login` PGOPTIONS statement_timeout=60s). */
export const DT_SQL_CALL_TIMEOUT_S = 300;
export const DT_SQL_STATEMENT_TIMEOUT_S = 60;
/** Left for login, the TLS check, transfer and parsing; the slices share the rest. */
export const CALL_MARGIN_S = 60;
/** Below this a slice cannot be read in any shape measured; refuse rather than run a call that must fail. */
export const MIN_SLICE_TIMEOUT_S = 10;

/** The window cut at each UTC midnight. The first and last slice may be part-days. */
export function daySlices(fromIso: string, toIso: string): Slice[] {
  isoLiteral(fromIso); isoLiteral(toIso);
  const from = Date.parse(fromIso);
  const to = Date.parse(toIso);
  if (!(to > from)) throw new Error(`daySlices: empty window ${fromIso} .. ${toIso}`);
  const iso = (ms: number) => new Date(ms).toISOString().replace(/\.000Z$/, 'Z');
  const out: Slice[] = [];
  let a = from;
  while (a < to) {
    const nextMidnight = Math.floor(a / 86_400_000) * 86_400_000 + 86_400_000;
    const b = Math.min(nextMidnight, to);
    out.push({ fromIso: iso(a), toIso: iso(b) });
    a = b;
  }
  return out;
}

/**
 * The per-statement limit for a call of `n` slices: the call's statements together cannot exceed the call limit less the
 * margin, and no statement may run longer than dt-sql's own 60 s (this LOWERS dt-sql's limit, never raises it).
 */
export function sliceTimeoutSeconds(n: number): number {
  if (!Number.isInteger(n) || n <= 0) throw new Error(`sliceTimeoutSeconds: need a positive whole number of slices, got ${n}`);
  const t = Math.min(DT_SQL_STATEMENT_TIMEOUT_S, Math.floor((DT_SQL_CALL_TIMEOUT_S - CALL_MARGIN_S) / n));
  if (t < MIN_SLICE_TIMEOUT_S) {
    throw new Error(`${n} slices leave ${t} s each inside dt-sql's ${DT_SQL_CALL_TIMEOUT_S} s call; below the ${MIN_SLICE_TIMEOUT_S} s floor — shorten the window`);
  }
  return t;
}

/** The call's first statement. Its one-row result is checked by the reader, so a call that did not set it refuses. */
export function timeoutStatement(seconds: number): string {
  return `SELECT set_config('statement_timeout', '${seconds}s', false) AS statement_timeout;`;
}

/** Column headers of each slice statement's result, exactly as psql prints them (the reader splits blocks on these). */
export const COUNT_HEADER = ['slice_from', 'arm', 'lane', 'dedup_n'] as const;
export const COVERAGE_HEADER = ['slice_from', 'arm', 'lane', 'base_n', 'covered_n'] as const;
/** The sample's output columns, in the SELECT's order (a test reads them off the SQL text). */
export const SAMPLE_HEADER = [
  'slice_from', 'slice_n', 'arm', 'lane', 'cell_n', 'rk', 'archive_id', 'captured_at', 'symbol', 'strategy', 'asset_class', 'reject_stage', 'source',
  'mode', 'reason', 'regime_label', 'source_pool',
  'forming_open', 'forming_high', 'forming_low', 'forming_close', 'forming_volume', 'forming_bar_ts',
  'settled_bucket_ts', 'settled_bar_count', 'bar_interval_sec', 'constants_hash', 'resolved_stop_price', 'resolved_target_price',
  'ind_vwap', 'ind_atr', 'ind_sma', 'ind_high24h', 'ind_low24h', 'ind_current_volume', 'settled_window_hash',
  'scan_captured_at', 'scan_regime_label', 'scan_regime_confidence', 'scan_dbs_score', 'scan_dbs_category', 'scan_atr_pct',
  'scan_features', 'scan_modulators',
] as const;
/** The marker cell on every count and coverage slice: always one row, the slice's total, so no slice result is empty. */
export const SLICE_TOTAL = '*';

function sliceLiteral(s: Slice): string {
  isoLiteral(s.fromIso);
  return `'${s.fromIso}'::text`;
}

function sliceScope(spec: ExtractSpec, s: Slice, alias: 'b' | 'p'): string {
  return scopeWhere({ ...spec, fromIso: s.fromIso, toIso: s.toIso }, alias);
}

/**
 * One slice's archive rows, read once: the five columns the dedup and the arm/lane need. Filtered by class and day only.
 * The class filter drops no joined row: both writers stamp the provenance row and its archive row from the same
 * `input.assetClass` (`signal-eval-archiver.ts:546` archive, `:613` provenance).
 */
function archiveSliceCte(spec: ExtractSpec, s: Slice): string {
  return `bx AS MATERIALIZED (
  SELECT b.id, b.captured_at, b.reject_stage, b.source, b.mode
    FROM signal_eval_archive b
   WHERE b.captured_at >= ${isoLiteral(s.fromIso)}
     AND b.captured_at < ${isoLiteral(s.toIso)}
     AND b.asset_class = ${identLiteral(spec.assetClass)}
)`;
}

/** The deduplicated, joined population for one slice — shared by the sample and the count, so the two cannot disagree. */
function dedupSliceCte(spec: ExtractSpec, s: Slice): string {
  return `dedup AS (
  SELECT DISTINCT ON (p.symbol, p.strategy, date_trunc('minute', p.captured_at))
         p.archive_id, p.captured_at,
         ${ARM_SQL} AS arm,
         ${LANE_SQL} AS lane
    FROM signal_eval_provenance p
    JOIN bx b ON b.id = p.archive_id AND b.captured_at = p.captured_at
   WHERE ${sliceScope(spec, s, 'p')}
   ORDER BY p.symbol, p.strategy, date_trunc('minute', p.captured_at), p.captured_at DESC, p.archive_id DESC
)`;
}

function checkSlices(slices: Slice[]): void {
  if (slices.length === 0) throw new Error('no slices');
  for (let i = 1; i < slices.length; i++) {
    if (slices[i].fromIso !== slices[i - 1].toIso) throw new Error(`slices are not contiguous at ${slices[i].fromIso}`);
  }
}

/**
 * The database-side count per (slice × arm × lane) at the same bounds (pre-audit §2, exit-1 control), plus one
 * `SLICE_TOTAL` row per slice carrying the slice's total, so every slice returns a row and the reader can check the
 * cells sum to it. Compared with the parsed sample, never with a count of the sample file.
 */
export function cellCountSql(spec: ExtractSpec, slices: Slice[]): string {
  checkSlices(slices);
  const parts = slices.map((s) => `WITH ${archiveSliceCte(spec, s)},
${dedupSliceCte(spec, s)},
c AS MATERIALIZED (SELECT arm, lane, count(*) AS n FROM dedup GROUP BY arm, lane)
SELECT ${sliceLiteral(s)} AS slice_from, arm, lane, n AS dedup_n FROM c
UNION ALL
SELECT ${sliceLiteral(s)}, '${SLICE_TOTAL}', '${SLICE_TOTAL}', COALESCE(sum(n), 0) FROM c
ORDER BY 2, 3;`);
  return assertNoBackslash([timeoutStatement(sliceTimeoutSeconds(slices.length)), ...parts].join('\n') + '\n');
}

/** One slice's count of one cell, as the count call reported it. */
export interface SliceCellCount { sliceFromIso: string; arm: string; lane: string; n: number }

/** The values `ARM_SQL` and `LANE_SQL` can produce; anything else never reaches generated SQL. */
export const ARM_VALUES: readonly string[] = ['fired', 'no_fire'];
export const LANE_VALUES: readonly string[] = ['vts', 'paper', 'other'];

/**
 * Per cell: its whole-window size and, per slice, how many of its rows lie in earlier slices. Slices are time-ordered
 * and the rank orders on (captured_at, archive_id), so a row's whole-window rank is its slice offset plus its rank in
 * its slice — the same rank the single-statement sampler computed.
 */
export function sliceOffsets(slices: Slice[], cells: SliceCellCount[]): Array<SliceCellCount & { off: number; cellN: number }> {
  checkSlices(slices);
  const order = new Map(slices.map((s, i) => [s.fromIso, i]));
  const total = new Map<string, number>();
  for (const c of cells) {
    if (!order.has(c.sliceFromIso)) throw new Error(`count for slice ${c.sliceFromIso}, which is not a slice of this window`);
    if (!ARM_VALUES.includes(c.arm) || !LANE_VALUES.includes(c.lane)) throw new Error(`count cell ${c.arm}/${c.lane} is not an arm/lane the SQL produces`);
    total.set(`${c.arm}/${c.lane}`, (total.get(`${c.arm}/${c.lane}`) ?? 0) + c.n);
  }
  const sorted = [...cells].sort((x, y) => (order.get(x.sliceFromIso)! - order.get(y.sliceFromIso)!));
  const running = new Map<string, number>();
  return sorted.map((c) => {
    const k = `${c.arm}/${c.lane}`;
    const off = running.get(k) ?? 0;
    running.set(k, off + c.n);
    return { ...c, off, cellN: total.get(k)! };
  });
}

/**
 * The stratified sample: rank-space stride per (arm × lane) cell over the WHOLE window, ordered on (captured_at,
 * archive_id), drawn one slice at a time. Each slice ranks its own rows, adds the cell's offset from the count, and keeps
 * the same ranks the whole-window stride keeps. A row in a cell the count did not report is returned once (its first),
 * with no cell size, so the reader's "a cell the count did not report" refusal fires. Each row carries its slice and the
 * slice's live cell size, which the reader checks against the count slice by slice.
 */
export function sampleSql(spec: ExtractSpec, slices: Slice[], cells: SliceCellCount[]): string {
  if (!Number.isInteger(spec.perCellTarget) || spec.perCellTarget <= 0) throw new Error('perCellTarget must be a positive integer');
  checkSlices(slices);
  const offsets = sliceOffsets(slices, cells);
  const strideWhere = spec.neuterStride
    ? 'true'
    : `(rk - 1) % GREATEST(1, cell_n / ${spec.perCellTarget}) = 0 AND rk <= GREATEST(1, cell_n / ${spec.perCellTarget}) * ${spec.perCellTarget}`;
  const parts = slices.map((s) => {
    const mine = offsets.filter((o) => o.sliceFromIso === s.fromIso);
    // A cell with no rows in this slice still gets a row here, so its rows (none expected) are never mistaken for unknown.
    const values = mine.length > 0
      ? mine.map((o) => `('${o.arm}', '${o.lane}', ${o.off}, ${o.cellN})`).join(', ')
      : `(NULL::text, NULL::text, NULL::bigint, NULL::bigint)`;
    return `WITH ${archiveSliceCte(spec, s)},
${dedupSliceCte(spec, s)},
offs(arm, lane, off, cell_n) AS (VALUES ${values}),
ranked AS (
  SELECT d.archive_id, d.captured_at, d.arm, d.lane,
         row_number() OVER (PARTITION BY arm, lane ORDER BY captured_at, archive_id) AS rk_local,
         count(*) OVER (PARTITION BY arm, lane) AS slice_n
    FROM dedup d
),
placed AS (
  SELECT r.*, o.cell_n, o.off + r.rk_local AS rk, (o.arm IS NULL) AS unreported
    FROM ranked r
    LEFT JOIN offs o ON o.arm = r.arm AND o.lane = r.lane
),
kept AS (
  SELECT * FROM placed
   WHERE (unreported AND rk_local = 1)
      OR (NOT unreported AND ${strideWhere})
)
SELECT ${sliceLiteral(s)} AS slice_from, k.slice_n,
       k.arm, k.lane, k.cell_n, k.rk, p.archive_id, p.captured_at, p.symbol, p.strategy, p.asset_class, b.reject_stage, b.source,
       b.mode, COALESCE(b.gate_decision->>'reason', b.features->>'detailReason') AS reason, b.regime_label,
       b.features->>'sourcePool' AS source_pool,
       p.forming_open, p.forming_high, p.forming_low, p.forming_close, p.forming_volume, p.forming_bar_ts,
       p.settled_bucket_ts, p.settled_bar_count, p.bar_interval_sec, p.constants_hash,
       p.resolved_stop_price, p.resolved_target_price,
       p.ind_vwap, p.ind_atr, p.ind_sma, p.ind_high24h, p.ind_low24h, p.ind_current_volume, p.settled_window_hash,
       s.scan_captured_at, s.scan_regime_label, s.scan_regime_confidence, s.scan_dbs_score, s.scan_dbs_category, s.scan_atr_pct,
       s.scan_features, s.scan_modulators
  FROM kept k
  JOIN signal_eval_provenance p ON p.captured_at = k.captured_at AND p.archive_id = k.archive_id
   AND p.captured_at >= ${isoLiteral(s.fromIso)} AND p.captured_at < ${isoLiteral(s.toIso)}
  JOIN signal_eval_archive b ON b.id = k.archive_id AND b.captured_at = k.captured_at
   AND b.captured_at >= ${isoLiteral(s.fromIso)} AND b.captured_at < ${isoLiteral(s.toIso)}
  LEFT JOIN LATERAL (
    -- P6: the context in force at the decision. The MCE writes a pair_scan_archive row only when it recomputes, and
    -- reuses a context for its cache window, so the row in force is the newest one for this (symbol, class) inside the
    -- window that ends at the decision. None in the window means every scan column is null (input-unknown).
    SELECT ps.captured_at AS scan_captured_at, ps.regime_label AS scan_regime_label,
           ps.regime_confidence AS scan_regime_confidence, ps.dbs_score AS scan_dbs_score,
           ps.dbs_category AS scan_dbs_category, ps.atr_pct AS scan_atr_pct,
           ps.features::text AS scan_features, ps.modulators::text AS scan_modulators
      FROM pair_scan_archive ps
     WHERE ps.symbol = p.symbol AND ps.asset_class = p.asset_class
       AND ps.captured_at <= p.captured_at
       AND ps.captured_at > p.captured_at - interval '${scanWindowSeconds(spec)} seconds'
     ORDER BY ps.captured_at DESC, ps.id DESC
     LIMIT 1
  ) s ON true
 ORDER BY k.arm, k.lane, k.captured_at, k.archive_id;`;
  });
  return assertNoBackslash([timeoutStatement(sliceTimeoutSeconds(slices.length)), ...parts].join('\n') + '\n');
}

/**
 * Coverage per slice: archive rows in scope, and how many have a provenance row (the inner-join loss against the base
 * denominator, scope C-4). The provenance keys for the day are read once (`MATERIALIZED`) and hash-joined; filtering them
 * by class drops no match (both rows carry the same `input.assetClass`). Plus one `SLICE_TOTAL` row per slice.
 */
export function coverageSql(spec: ExtractSpec, slices: Slice[]): string {
  checkSlices(slices);
  const parts = slices.map((s) => `WITH px AS MATERIALIZED (
  SELECT p.archive_id, p.captured_at
    FROM signal_eval_provenance p
   WHERE p.captured_at >= ${isoLiteral(s.fromIso)}
     AND p.captured_at < ${isoLiteral(s.toIso)}
     AND p.asset_class = ${identLiteral(spec.assetClass)}
),
c AS MATERIALIZED (
  SELECT ${ARM_SQL} AS arm, ${LANE_SQL} AS lane, count(b.id) AS base_n, count(px.archive_id) AS covered_n
    FROM signal_eval_archive b
    LEFT JOIN px ON px.archive_id = b.id AND px.captured_at = b.captured_at
   WHERE ${sliceScope(spec, s, 'b')}
   GROUP BY 1, 2
)
SELECT ${sliceLiteral(s)} AS slice_from, arm, lane, base_n, covered_n FROM c
UNION ALL
SELECT ${sliceLiteral(s)}, '${SLICE_TOTAL}', '${SLICE_TOTAL}', COALESCE(sum(base_n), 0), COALESCE(sum(covered_n), 0) FROM c
ORDER BY 2, 3;`);
  return assertNoBackslash([timeoutStatement(sliceTimeoutSeconds(slices.length)), ...parts].join('\n') + '\n');
}

/** Bars for the sampled symbols. Only xStock has a stored bar snapshot; any other class refuses (its replay source is unaudited). */
export const BAR_TABLE_BY_CLASS: Readonly<Record<string, string>> = Object.freeze({ xstock_spot: 'xstock_spot_ohlc_15m_snapshot' });

export function barsSql(assetClass: string, symbols: string[], fromIso: string, toIso: string): string {
  const table = BAR_TABLE_BY_CLASS[assetClass];
  if (!table) throw new Error(`no stored bar history is known for ${assetClass}: its rows cannot be replayed (reported, not dropped)`);
  if (symbols.length === 0) throw new Error('barsSql: no symbols');
  const list = symbols.map((s) => {
    if (!/^[A-Za-z0-9._/-]+$/.test(s)) throw new Error(`symbol not in the plain form: ${JSON.stringify(s)}`);
    return `'${s}'`;
  }).join(', ');
  // The bar time is the bucket start in epoch ms, as the live cache maps it (`xstock-ohlc-cache.ts`, bucket_ts.getTime()).
  // The revision columns travel with each bar so the replay can tell a bar first seen AFTER a decision from one the
  // decision could have seen: the table keeps one row per (symbol, bucket_ts), the CURRENT revision, and its
  // captured_at is rewritten on every write-back, while read_observed_at keeps the current revision's first-seen time
  // (null = legacy, unknown). Captured here; how the replay uses them is a gate-2 ruling.
  return assertNoBackslash(`SELECT symbol, (extract(epoch from bucket_ts) * 1000)::bigint AS timestamp, open, high, low, close, volume,
       (extract(epoch from read_observed_at) * 1000)::bigint AS read_observed_ms, aggregate_revision_id, eligibility_state
  FROM ${table}
 WHERE symbol IN (${list})
   AND bucket_ts >= ${isoLiteral(fromIso)}
   AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol, bucket_ts;
`);
}
