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

/**
 * dt-sql refuses a backslash at the login step, so every generated statement passes here first. dt-sql's other text
 * guard (`READONLY_SWITCH`, `/usr/local/bin/dt-sql`, a deliberately crude substring "accident guard, not a boundary") is
 * NOT copied here: a second copy one layer up would drift from it, and it refuses reads of the read-only state too
 * (Langston `1585556335594962995`, the 2026-12-23T00:08:25Z `current_setting('default_transaction_read_only')` refusal).
 * Its discriminator is dt-sql's own exit 2 (refused before any login, nothing locked), which the client stops on.
 */
export function assertNoBackslash(sql: string): string {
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
 * Row 107 Step 9 r4 — ONE SLICE PER CALL, one call per slice for each heavy pass (count, sample, coverage).
 * History: r2 ran each pass as one statement over the whole window; the Dec 18 sizing read (`EXPLAIN ANALYZE`, 2026-12-24
 * 05:15Z) took 36.3 s for ONE day, so eleven days could not fit one statement. r3 cut the window into days inside one
 * call and materialized the archive day for a hash join; its Dec 18 read was CANCELLED at its 50 s limit (06:12:58Z), so
 * the hash shape is slower than r2's pruned per-row probe and is gone. r4 keeps r2's join, bounded on both sides by the
 * slice, and makes each slice its own call (Langston PROCEED `1585547096637833240`).
 * THE LIMITS (Infra, dt-sql's owner, `1585545056566247519`): a call's FIRST statement raises `statement_timeout` above
 * dt-sql's 60 s login default, to at most 120 s per statement, and the statement limits of one call sum to at most 150 s —
 * half of dt-sql's 300 s call limit, which always locks dt-sql `ambiguous` for every session when reached. The reader
 * checks the value the server read back, so a call that did not raise it refuses. Results are bounded too (Infra's
 * amendment `1585548960649715735`: the time limit bounds execution, not delivery): count, coverage and the orphan read
 * are aggregates, and the sample statement carries a LIMIT.
 * A slice is a whole number of hours dividing 24, cut from UTC midnight. A cut never splits a dedup key: the key holds
 * one minute (`date_trunc('minute', …)`) and every cut is a whole minute, so the per-slice dedup rows are exactly the
 * whole-window dedup rows, partitioned by slice.
 * Measured on the heaviest day (Dec 18, 2026-12-24, change list "STEP 9 r4"): count 36.3 s (instrumented), coverage
 * 14.6 s, orphan read ~11 s. The sample has never been measured.
 */
export interface Slice { fromIso: string; toIso: string }

/** dt-sql's own call limit (`/usr/local/bin/dt-sql` CALL_TIMEOUT_S); reaching it locks dt-sql for every session. */
export const DT_SQL_CALL_TIMEOUT_S = 300;
/** Infra's per-statement ceiling for a raised limit (`1585545056566247519`). */
export const STATEMENT_CEILING_S = 120;
/** Infra's ceiling on the statement limits of one call, summed (half the call limit). */
export const CALL_STATEMENT_BUDGET_S = 150;

/** The window cut every `sliceHours` hours from UTC midnight; `sliceHours` must be a whole number dividing 24. */
export function slicesOf(fromIso: string, toIso: string, sliceHours: number): Slice[] {
  isoLiteral(fromIso); isoLiteral(toIso);
  if (!Number.isInteger(sliceHours) || sliceHours <= 0 || 24 % sliceHours !== 0) {
    throw new Error(`slicesOf: the slice length must be a whole number of hours dividing 24, got ${sliceHours}`);
  }
  const from = Date.parse(fromIso);
  const to = Date.parse(toIso);
  if (!(to > from)) throw new Error(`slicesOf: empty window ${fromIso} .. ${toIso}`);
  const step = sliceHours * 3_600_000;
  const iso = (ms: number) => new Date(ms).toISOString().replace(/\.000Z$/, 'Z');
  const out: Slice[] = [];
  let a = from;
  while (a < to) {
    const next = Math.floor(a / step) * step + step;
    const b = Math.min(next, to);
    out.push({ fromIso: iso(a), toIso: iso(b) });
    a = b;
  }
  return out;
}

/** The per-statement limit for a call of `n` statements: Infra's 120 s each, the call's limits summing to at most 150 s. */
export function statementTimeoutSeconds(n: number): number {
  if (!Number.isInteger(n) || n <= 0) throw new Error(`statementTimeoutSeconds: need a positive whole number of statements, got ${n}`);
  return Math.min(STATEMENT_CEILING_S, Math.floor(CALL_STATEMENT_BUDGET_S / n));
}

/** The call's first statement. The server's read-back is checked by the reader, so a call that did not set it refuses. */
export function timeoutStatement(seconds: number): string {
  return `SELECT set_config('statement_timeout', '${seconds}s', false) AS statement_timeout;`;
}

/**
 * A duration as PostgreSQL prints it back (`set_config` and `current_setting` normalize: 120 s reads back `2min`, measured
 * 2026-12-24 06:32Z; 75 s reads `75s`). Returns milliseconds; anything else refuses.
 */
export function pgDurationMs(text: string | null): number {
  const m = (text ?? '').trim().match(/^(\d+)(ms|s|min|h|d)$/);
  if (!m) throw new Error(`not a PostgreSQL duration: ${JSON.stringify(text)}`);
  const unit: Record<string, number> = { ms: 1, s: 1000, min: 60_000, h: 3_600_000, d: 86_400_000 };
  return Number(m[1]) * unit[m[2]];
}

/** Column headers of each statement's result, exactly as the PostgreSQL client prints them (the reader splits blocks on these). */
export const COUNT_HEADER = ['slice_from', 'arm', 'lane', 'dedup_n'] as const;
export const COVERAGE_HEADER = ['slice_from', 'arm', 'lane', 'base_n', 'covered_n'] as const;
export const ORPHAN_HEADER = ['slice_from', 'key_n', 'matched_n', 'latest_orphan_n'] as const;
/**
 * The sample's output columns, in the SELECT's order (a test reads them off the SQL text). `row_kind` is 'row' for a
 * kept row and 'cell' for the one marker per (slice × cell) present in the slice's dedup (Langston r3 item 3); markers
 * are checked and stripped before sample.csv is written, so the file holds 'row' only.
 */
export const SAMPLE_HEADER = [
  'row_kind', 'slice_from', 'slice_n', 'arm', 'lane', 'cell_n', 'rk', 'archive_id', 'captured_at', 'symbol', 'strategy', 'asset_class', 'reject_stage', 'source',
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

function sliceSpec(spec: ExtractSpec, s: Slice): ExtractSpec {
  return { ...spec, fromIso: s.fromIso, toIso: s.toIso };
}

/** A bound on the OTHER side of a join, stated so each date-partitioned table prunes to the slice (r2's run-2 finding). */
function sliceBound(alias: 'b' | 'p', s: Slice): string {
  return `${alias}.captured_at >= ${isoLiteral(s.fromIso)} AND ${alias}.captured_at < ${isoLiteral(s.toIso)}`;
}

/**
 * The deduplicated, joined population for one slice — shared by the sample and the count, so the two cannot disagree.
 * r2's join: the inner join to the archive sits INSIDE the `DISTINCT ON`, so it filters before the winner is picked
 * (Langston: join-then-pick is the defensible definition; an orphaned provenance row has no arm). Postgres carries no
 * range across `b.captured_at = p.captured_at`, so the slice is stated on `b` too or every archive partition is scanned;
 * equal by the join, it changes no row.
 */
function dedupCte(spec: ExtractSpec, s: Slice): string {
  return `dedup AS (
  SELECT DISTINCT ON (p.symbol, p.strategy, date_trunc('minute', p.captured_at))
         p.archive_id, p.captured_at,
         ${ARM_SQL} AS arm,
         ${LANE_SQL} AS lane
    FROM signal_eval_provenance p
    JOIN signal_eval_archive b ON b.id = p.archive_id AND b.captured_at = p.captured_at
     AND ${sliceBound('b', s)}
   WHERE ${scopeWhere(sliceSpec(spec, s), 'p')}
   ORDER BY p.symbol, p.strategy, date_trunc('minute', p.captured_at), p.captured_at DESC, p.archive_id DESC
)`;
}

/** The values `ARM_SQL` and `LANE_SQL` can produce (each CASE ends in an ELSE, so nothing else can appear). */
export const ARM_VALUES: readonly string[] = ['fired', 'no_fire'];
export const LANE_VALUES: readonly string[] = ['vts', 'paper', 'other'];
/** The most marker rows one sample statement can return: one per (arm × lane). */
export const MAX_MARKERS_PER_SLICE = ARM_VALUES.length * LANE_VALUES.length;

/**
 * The per-cell aggregate WITHOUT a GROUP BY (Langston `1585552448024748093`: the Dec 18 coverage plan sorted ~64 MB to
 * disk to group 853,444 rows into at most six cells). One pass of `count(*) FILTER (…)` per (cell × measure) — a plain
 * aggregate, no sort and no hash table — then the one row pivoted back to a row per cell. A cell with no rows is dropped,
 * exactly as a GROUP BY would never emit it. `measures` maps an output column to a boolean condition on `x`, or `true`.
 */
function cellPivot(source: string, measures: Record<string, string>): string {
  const cells = ARM_VALUES.flatMap((arm) => LANE_VALUES.map((lane) => ({ arm, lane, k: `${arm}_${lane}` })));
  const names = Object.keys(measures);
  const aggs = cells.flatMap((c) => names.map((m) => {
    const cond = measures[m] === 'true' ? '' : ` AND (${measures[m]})`;
    return `count(*) FILTER (WHERE x.arm = '${c.arm}' AND x.lane = '${c.lane}'${cond}) AS ${m}_${c.k}`;
  }));
  const rows = cells.map((c) => `('${c.arm}', '${c.lane}', ${names.map((m) => `a.${m}_${c.k}`).join(', ')})`);
  return `x AS (
${source}
),
a AS MATERIALIZED (
  SELECT ${aggs.join(',\n         ')}
    FROM x
),
c AS MATERIALIZED (
  SELECT v.* FROM a CROSS JOIN LATERAL (VALUES ${rows.join(',\n    ')}) v(arm, lane, ${names.join(', ')})
   WHERE v.${names[0]} > 0
)`;
}

/**
 * One slice's count per (arm × lane), plus one `SLICE_TOTAL` row carrying the slice's total, so the slice always returns
 * a row and the reader can check the cells sum to it. Compared with the parsed sample, never with a count of the file.
 */
export function cellCountSql(spec: ExtractSpec, s: Slice): string {
  return assertNoBackslash(`${timeoutStatement(statementTimeoutSeconds(1))}
WITH ${dedupCte(spec, s)},
${cellPivot('  SELECT arm, lane FROM dedup', { n: 'true' })}
SELECT ${sliceLiteral(s)} AS slice_from, arm, lane, n AS dedup_n FROM c
UNION ALL
SELECT ${sliceLiteral(s)}, '${SLICE_TOTAL}', '${SLICE_TOTAL}', COALESCE(sum(n), 0) FROM c
ORDER BY 2, 3;
`);
}

/** One slice's count of one cell, as the count call reported it. */
export interface SliceCellCount { sliceFromIso: string; arm: string; lane: string; n: number }


function checkSlices(slices: Slice[]): void {
  if (slices.length === 0) throw new Error('no slices');
  for (let i = 1; i < slices.length; i++) {
    if (slices[i].fromIso !== slices[i - 1].toIso) throw new Error(`slices are not contiguous at ${slices[i].fromIso}`);
  }
}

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
 * The stratified sample for slice `index`: rank-space stride per (arm × lane) cell over the WHOLE window, ordered on
 * (captured_at, archive_id). The slice ranks its own rows, adds the cell's offset from the count, and keeps the same
 * ranks the whole-window stride keeps. A row in a cell the count did not report is returned once (its first), with no
 * cell size, so the reader's refusal fires. Besides its kept rows the statement returns ONE marker row (`row_kind =
 * 'cell'`) per cell present in the slice's dedup, carrying `slice_n` and `cell_n`: the reader checks every counted
 * (slice × cell) against its marker, so a cell whose stride kept no row in this slice is still checked (Langston r3
 * item 3: without it the per-slice check was vacuous wherever the stride keeps nothing). `rowLimit` bounds the result.
 */
export function sampleSql(spec: ExtractSpec, slices: Slice[], cells: SliceCellCount[], index: number, rowLimit: number): string {
  if (!Number.isInteger(spec.perCellTarget) || spec.perCellTarget <= 0) throw new Error('perCellTarget must be a positive integer');
  if (!Number.isInteger(rowLimit) || rowLimit <= 0) throw new Error('rowLimit must be a positive integer');
  checkSlices(slices);
  const s = slices[index];
  if (!s) throw new Error(`sampleSql: no slice ${index}`);
  const offsets = sliceOffsets(slices, cells);
  const strideWhere = spec.neuterStride
    ? 'true'
    : `(rk - 1) % GREATEST(1, cell_n / ${spec.perCellTarget}) = 0 AND rk <= GREATEST(1, cell_n / ${spec.perCellTarget}) * ${spec.perCellTarget}`;
  const mine = offsets.filter((o) => o.sliceFromIso === s.fromIso);
  // A slice with no counted cell still gets a VALUES row, so the LEFT JOIN has a typed relation to join to.
  const values = mine.length > 0
    ? mine.map((o) => `('${o.arm}', '${o.lane}', ${o.off}, ${o.cellN})`).join(', ')
    : `(NULL::text, NULL::text, NULL::bigint, NULL::bigint)`;
  const markerNulls = SAMPLE_HEADER.slice(SAMPLE_HEADER.indexOf('rk')).map((c) => `NULL AS ${c}`).join(', ');
  return assertNoBackslash(`${timeoutStatement(statementTimeoutSeconds(1))}
WITH ${dedupCte(spec, s)},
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
),
marks AS (
  SELECT DISTINCT arm, lane, slice_n, cell_n FROM placed
)
SELECT 'row' AS row_kind, ${sliceLiteral(s)} AS slice_from, k.slice_n,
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
   AND ${sliceBound('p', s)}
  JOIN signal_eval_archive b ON b.id = k.archive_id AND b.captured_at = k.captured_at
   AND ${sliceBound('b', s)}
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
UNION ALL
SELECT 'cell', ${sliceLiteral(s)}, m.slice_n, m.arm, m.lane, m.cell_n, ${markerNulls}
  FROM marks m
 ORDER BY arm, lane, row_kind, captured_at, archive_id
 LIMIT ${rowLimit};
`);
}

/**
 * One slice's coverage per cell — archive rows in scope, and how many have a provenance row (the inner-join loss
 * against the base denominator, scope C-4) — plus one `SLICE_TOTAL` row; then, as the call's second statement, the
 * orphan anti-count (Langston r4, folded into row 107): of the slice's (symbol, strategy, minute) keys, how many have a
 * latest provenance row with no archive row. In the shape the count ships such a key does not drop: the count falls
 * through to an older provenance row and still reports the minute, which coverage (archive → provenance) cannot see.
 * Reported as an output, never assumed zero; its control rides in the same statement (Langston `1585550339392671866`):
 * total, matched (EXISTS) and orphan (NOT EXISTS) are three counts of one CTE, and the reader refuses unless
 * matched + orphan = total. "Latest" is `captured_at DESC, archive_id DESC` inside (symbol, strategy, minute): the
 * provenance primary key is (captured_at, archive_id), so the order is total and no tie is picked arbitrarily.
 * The provenance bound sits inside the LEFT JOIN's ON: with the join's
 * `p.captured_at = b.captured_at` and `b` bounded in the WHERE it changes no row (Langston: re-derive it before reusing
 * the pattern — it is a predicate on the nullable side).
 */
export function coverageSql(spec: ExtractSpec, s: Slice): string {
  const t = statementTimeoutSeconds(2);
  return assertNoBackslash(`${timeoutStatement(t)}
WITH ${cellPivot(`  SELECT ${ARM_SQL} AS arm, ${LANE_SQL} AS lane, (p.archive_id IS NOT NULL) AS covered
    FROM signal_eval_archive b
    LEFT JOIN signal_eval_provenance p ON p.archive_id = b.id AND p.captured_at = b.captured_at
     AND ${sliceBound('p', s)}
   WHERE ${scopeWhere(sliceSpec(spec, s), 'b')}`, { base_n: 'true', covered_n: 'x.covered' })}
SELECT ${sliceLiteral(s)} AS slice_from, arm, lane, base_n, covered_n FROM c
UNION ALL
SELECT ${sliceLiteral(s)}, '${SLICE_TOTAL}', '${SLICE_TOTAL}', COALESCE(sum(base_n), 0), COALESCE(sum(covered_n), 0) FROM c
ORDER BY 2, 3;
WITH latest AS (
  SELECT DISTINCT ON (p.symbol, p.strategy, date_trunc('minute', p.captured_at))
         p.archive_id, p.captured_at
    FROM signal_eval_provenance p
   WHERE ${scopeWhere(sliceSpec(spec, s), 'p')}
   ORDER BY p.symbol, p.strategy, date_trunc('minute', p.captured_at), p.captured_at DESC, p.archive_id DESC
)
SELECT ${sliceLiteral(s)} AS slice_from, count(*) AS key_n,
       count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM signal_eval_archive b
          WHERE b.id = l.archive_id AND b.captured_at = l.captured_at
            AND ${sliceBound('b', s)})) AS matched_n,
       count(*) FILTER (WHERE NOT EXISTS (
         SELECT 1 FROM signal_eval_archive b
          WHERE b.id = l.archive_id AND b.captured_at = l.captured_at
            AND ${sliceBound('b', s)})) AS latest_orphan_n
  FROM latest l;
`);
}

/** Bars for the sampled symbols. Only xStock has a stored bar snapshot; any other class refuses (its replay source is unaudited). */
export const BAR_TABLE_BY_CLASS: Readonly<Record<string, string>> = Object.freeze({ xstock_spot: 'xstock_spot_ohlc_15m_snapshot' });

/**
 * The bars a window's decisions can ask for, bounded by COUNT, not by wall-clock time (row 107 Step 9, the warm-up fix):
 * for each symbol the newest `preWindowBars` stored bars strictly before the window start, plus every stored bar inside
 * [fromIso, toIso). A decision inside the window needs at most MAX_BARS settled bars before it; those are either inside
 * the window or among the newest MAX_BARS before its start, so this set contains every bar any replayed row can use.
 * Why count: stored xStock bars are sparse (about 47 a symbol a weekday, not 96), so the old 60-hour warm-up reached
 * about 2.5 days back while 240 stored bars reach about 5 weekdays back, and 940 of run 2's 2,000 rows could not be
 * rebuilt for want of history the store held. The pre-window leg is one index walk per symbol on the table's primary
 * key (symbol, bucket_ts), newest first, stopped at the limit.
 */
export function barsSql(assetClass: string, symbols: string[], fromIso: string, toIso: string, preWindowBars: number): string {
  const table = BAR_TABLE_BY_CLASS[assetClass];
  if (!table) throw new Error(`no stored bar history is known for ${assetClass}: its rows cannot be replayed (reported, not dropped)`);
  if (symbols.length === 0) throw new Error('barsSql: no symbols');
  // A duplicate would double that symbol's pre-window leg and surface later as "over the per-symbol limit"; name it here
  // instead (Langston minor 4, 1586705606067101778).
  const dupes = [...new Set(symbols.filter((s, i) => symbols.indexOf(s) !== i))];
  if (dupes.length > 0) throw new Error(`barsSql: duplicate symbol(s) ${dupes.map((s) => JSON.stringify(s)).join(', ')}`);
  if (!Number.isInteger(preWindowBars) || preWindowBars < 0) throw new Error(`barsSql: preWindowBars must be a whole number, got ${preWindowBars}`);
  const plain = symbols.map((s) => {
    if (!/^[A-Za-z0-9._/-]+$/.test(s)) throw new Error(`symbol not in the plain form: ${JSON.stringify(s)}`);
    return `'${s}'`;
  });
  const list = plain.join(', ');
  const values = plain.map((q) => `(${q})`).join(', ');
  // The bar time is the bucket start in epoch ms, as the live cache maps it (`xstock-ohlc-cache.ts`, bucket_ts.getTime()).
  // The revision columns travel with each bar so the replay can tell a bar first seen AFTER a decision from one the
  // decision could have seen: the table keeps one row per (symbol, bucket_ts), the CURRENT revision, and its
  // captured_at is rewritten on every write-back, while read_observed_at keeps the current revision's first-seen time
  // (null = legacy, unknown). Captured here; how the replay uses them is a gate-2 ruling.
  const cols = 'symbol, bucket_ts, open, high, low, close, volume, read_observed_at, aggregate_revision_id, eligibility_state';
  return assertNoBackslash(`SELECT symbol, (extract(epoch from bucket_ts) * 1000)::bigint AS timestamp, open, high, low, close, volume,
       (extract(epoch from read_observed_at) * 1000)::bigint AS read_observed_ms, aggregate_revision_id, eligibility_state
  FROM (
    SELECT pre.* FROM (VALUES ${values}) AS s(symbol)
     CROSS JOIN LATERAL (
       SELECT ${cols} FROM ${table} t
        WHERE t.symbol = s.symbol
          AND t.bucket_ts < ${isoLiteral(fromIso)}
        ORDER BY t.bucket_ts DESC
        LIMIT ${preWindowBars}) AS pre
    UNION ALL
    SELECT ${cols} FROM ${table}
     WHERE symbol IN (${list})
       AND bucket_ts >= ${isoLiteral(fromIso)}
       AND bucket_ts < ${isoLiteral(toIso)}
  ) AS b
 ORDER BY symbol, bucket_ts;
`);
}
