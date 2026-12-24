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

/** The deduplicated, joined population — shared by the sample and the count, so the two cannot disagree. */
function dedupCte(spec: ExtractSpec): string {
  return `dedup AS (
  SELECT DISTINCT ON (p.symbol, p.strategy, date_trunc('minute', p.captured_at))
         p.*, b.reject_stage, b.source, b.mode, b.regime_label, b.features->>'sourcePool' AS source_pool,
         COALESCE(b.gate_decision->>'reason', b.features->>'detailReason') AS reason,
         ${ARM_SQL} AS arm,
         ${LANE_SQL} AS lane
    FROM signal_eval_provenance p
    JOIN signal_eval_archive b ON b.id = p.archive_id AND b.captured_at = p.captured_at
   WHERE ${scopeWhere(spec, 'p')}
     -- Row 107 Step 9 (run 2 cancelled at the 60 s statement limit, 2026-12-24 04:15:44Z): the archive is date-partitioned
     -- and Postgres does not carry a RANGE across the join's equality, so the bound must be stated on b as well or every
     -- archive partition is scanned. Equal by the join (b.captured_at = p.captured_at): it changes no row.
     AND b.captured_at >= ${isoLiteral(spec.fromIso)}
     AND b.captured_at < ${isoLiteral(spec.toIso)}
   ORDER BY p.symbol, p.strategy, date_trunc('minute', p.captured_at), p.captured_at DESC, p.archive_id DESC
)`;
}

/** The stratified sample: rank-space stride per (arm × lane) cell, ordered on (captured_at, archive_id). */
export function sampleSql(spec: ExtractSpec): string {
  if (!Number.isInteger(spec.perCellTarget) || spec.perCellTarget <= 0) throw new Error('perCellTarget must be a positive integer');
  const strideWhere = spec.neuterStride
    ? 'true'
    : `(rk - 1) % GREATEST(1, cell_n / ${spec.perCellTarget}) = 0 AND rk <= GREATEST(1, cell_n / ${spec.perCellTarget}) * ${spec.perCellTarget}`;
  return assertNoBackslash(`WITH ${dedupCte(spec)},
ranked AS (
  SELECT d.*,
         row_number() OVER (PARTITION BY arm, lane ORDER BY captured_at, archive_id) AS rk,
         count(*) OVER (PARTITION BY arm, lane) AS cell_n
    FROM dedup d
)
SELECT r.arm, r.lane, r.cell_n, r.rk, r.archive_id, r.captured_at, r.symbol, r.strategy, r.asset_class, r.reject_stage, r.source,
       r.mode, r.reason, r.regime_label, r.source_pool,
       r.forming_open, r.forming_high, r.forming_low, r.forming_close, r.forming_volume, r.forming_bar_ts,
       r.settled_bucket_ts, r.settled_bar_count, r.bar_interval_sec, r.constants_hash,
       r.resolved_stop_price, r.resolved_target_price,
       r.ind_vwap, r.ind_atr, r.ind_sma, r.ind_high24h, r.ind_low24h, r.ind_current_volume, r.settled_window_hash,
       s.scan_captured_at, s.scan_regime_label, s.scan_regime_confidence, s.scan_dbs_score, s.scan_dbs_category, s.scan_atr_pct,
       s.scan_features, s.scan_modulators
  FROM ranked r
  LEFT JOIN LATERAL (
    -- P6: the context in force at the decision. The MCE writes a pair_scan_archive row only when it recomputes, and
    -- reuses a context for its cache window, so the row in force is the newest one for this (symbol, class) inside the
    -- window that ends at the decision. None in the window means every scan column is null (input-unknown).
    SELECT ps.captured_at AS scan_captured_at, ps.regime_label AS scan_regime_label,
           ps.regime_confidence AS scan_regime_confidence, ps.dbs_score AS scan_dbs_score,
           ps.dbs_category AS scan_dbs_category, ps.atr_pct AS scan_atr_pct,
           ps.features::text AS scan_features, ps.modulators::text AS scan_modulators
      FROM pair_scan_archive ps
     WHERE ps.symbol = r.symbol AND ps.asset_class = r.asset_class
       AND ps.captured_at <= r.captured_at
       AND ps.captured_at > r.captured_at - interval '${scanWindowSeconds(spec)} seconds'
     ORDER BY ps.captured_at DESC, ps.id DESC
     LIMIT 1
  ) s ON true
 WHERE ${strideWhere}
 ORDER BY r.arm, r.lane, r.captured_at, r.archive_id;
`);
}

/**
 * The database-side count per cell at the same bounds (pre-audit §2, exit-1 control): compared with the parsed sample
 * file, never with a count of the file itself. Also carries the inner-join loss against the left-join denominator
 * (scope C-4: coverage is a manifest field).
 */
export function cellCountSql(spec: ExtractSpec): string {
  return assertNoBackslash(`WITH ${dedupCte(spec)}
SELECT arm, lane, count(*) AS dedup_n
  FROM dedup
 GROUP BY arm, lane
 ORDER BY arm, lane;
`);
}

export function coverageSql(spec: ExtractSpec): string {
  return assertNoBackslash(`SELECT ${ARM_SQL} AS arm, ${LANE_SQL} AS lane,
       count(b.id) AS base_n, count(p.archive_id) AS covered_n
  FROM signal_eval_archive b
  LEFT JOIN signal_eval_provenance p ON p.archive_id = b.id AND p.captured_at = b.captured_at
 WHERE ${scopeWhere(spec, 'b')}
 GROUP BY 1, 2
 ORDER BY 1, 2;
`);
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
