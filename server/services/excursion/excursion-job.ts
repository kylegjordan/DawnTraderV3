/**
 * B-EXCURSION-RECORD (row 104) P3 + P4 — the job that writes `trade_excursion_record`, the ONLY writer of that table.
 *
 * Scope:     Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_SCOPE.md
 * Pre-audit: Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_PRE_AUDIT.md (P3, P4, P5, P6; §8, §9)
 *
 * It runs AFTER closes, never inside one (registered in the node-cron registry by excursion-cron.ts). Each run:
 *   1. reads the hot horizons (a missing or malformed key refuses the run — no hard-coded fallback);
 *   2. selects closed trades on both lanes whose close is at least SETTLE_DELAY_MS old, whose open is inside the bar
 *      table's hot horizon, and that have no record yet — then `pending_horizon` records whose 168 h has settled;
 *   3. decides the row-level refusals that need no bars (decideTrade, pure);
 *   4. per (asset class, symbol): reads the bars ONCE for all of that symbol's trades, then each trade's snapshot stats;
 *   5. computes (excursion-compute.ts) and writes, idempotent on (lane, trade_id): a first pass inserts; only a
 *      `pending_horizon` row is ever updated, and only its first-passage fields — a complete or refused row is final.
 *
 * Its reads run on the DIAGNOSTIC pool (`diagDb`, application_name `dawntrader_diag`), never `dawntrader_main`, so they
 * cannot queue the trading pipeline's slots (A13). Every statement is bounded by that pool's statement_timeout; the RUN
 * is bounded by a wall-clock deadline checked between symbol batches, with a yield to the event loop (ruling 2 (a)).
 * The run's statement time, trades read and rows written are returned and land on the cron occurrence row (§8).
 *
 * Nothing that decides reads this table (pre-audit §8; Step 4 greps for the table name).
 */

import { createHash } from 'node:crypto';
import { sql, type SQL } from 'drizzle-orm';
import {
  BAR_MS, EXCURSION_BASIS, EXCURSION_CODE_VERSION, EXCURSION_HORIZON_HOURS, EXCURSION_R_GRID_VERSION,
  barThroughLimitFillMs, computeExcursion, enumPopulation, refusedResult,
  type AtrSource, type ExcursionBar, type ExcursionResult, type FillTimeBasis, type RowRefusal, type SnapStats,
} from './excursion-compute.js';
import { HOT_HORIZON_SQL, decideEra, parseHorizonRows } from '../data-archive/hot-horizon.js';
// B-MEASUREMENT-BUILD-STAMP P-6 (KD-284): the writing process's boot, stated on every insert into a population table.
import { bootId as writerBootId } from '../../core/process-identity.js';

/**
 * Bars are read only after they have settled. MEASURED on staging 2026-12-23 (winning bar revision's arrival minus the
 * bar's start): xStock n=190,252 over the last 26 h less 2 h — p50 949.6 s, p99 960.2 s, p99.9 5,872 s, max 32,767 s;
 * crypto n=35,728 over the last 6 h less 1 h — p50 46 s, p99 11,291 s, max 20,868 s. 12 h covers the measured maximum
 * (9.1 h) with margin. A collection parameter, stored on every row (`settle_delay_ms`), not a decision constant.
 */
export const SETTLE_DELAY_MS = 12 * 3_600_000;
/** Trades read per run per lane — a page size; the next run continues where this one stopped. */
export const RUN_PAGE_SIZE = 500;
const HORIZON_MS = EXCURSION_HORIZON_HOURS * 3_600_000;

export const BAR_TABLE = { crypto_spot: 'crypto_spot_ohlc_1m', xstock_spot: 'xstock_spot_ohlc_1m' } as const;
export const SNAP_TABLE = { crypto_spot: 'crypto_spot_ticker_snap', xstock_spot: 'xstock_spot_ticker_snap' } as const;
type AssetClass = keyof typeof BAR_TABLE;
const isAssetClass = (v: unknown): v is AssetClass => v === 'crypto_spot' || v === 'xstock_spot';

/** Row 103's at-open merge keys (`input-provenance.ts` PAPER_AT_OPEN_KEYS / paperAtOpenMetadata). A paper row carrying
 *  none of them predates that merge, so its missing ATR is `not_captured_pre_row103`, not `absent` (A5). */
export const PAPER_AT_OPEN_MARKER_KEYS = [
  'atr_at_open', 'atr_provenance', 'di_at_open', 'di_provenance', 'vol_noise_at_open', 'vol_noise_provenance',
] as const;

export interface TradeCandidate {
  lane: 'vts' | 'paper';
  tradeId: string;
  assetClass: string;
  symbol: string;
  strategy: string | null;
  regime: string | null;
  openedAtMs: number;
  closedAtMs: number;
  closeReason: string | null;
  side: string | null;
  entryPrice: number | null;
  exitPrice: number | null;
  stopPrice: number | null;
  /** 'maker' | 'taker' | null, read from the row */
  entryMode: string | null;
  /** paper: metadata.paperMakerTerminal when outcome = 'fill'; VTS: vts_open_trades.filled_at */
  recordedFillMs: number | null;
  /** maker limit: paper entry_price, VTS maker_limit_price */
  makerLimit: number | null;
  /** when the maker order started resting: paper opened_at, VTS maker_placed_at (else opened_at) */
  makerPlacedAtMs: number | null;
  atrAtOpen: number | null;
  atrSource: AtrSource;
  // lane-specific gates
  restored: boolean;
  /** VTS: the resting maker's hard-drop instant (`vts_open_trades.maker_deadline`, stored UTC); paper: null */
  makerDeadlineMs: number | null;
  /** VTS: an exit_decision_archive row exists for the trade. Paper: always true. */
  hasOutcomeRecord: boolean;
}

export type TradeDecision =
  | { kind: 'refused'; reason: RowRefusal; fillAtMs: number | null; fillBasis: FillTimeBasis | null }
  | { kind: 'compute'; fillBasis: FillTimeBasis; fillAtMs: number | null; needsBarFill: boolean };

/**
 * A VTS resting maker that reached its hard-drop deadline unfilled is closed WITH NO EXIT RECORD, by design: the drop
 * path (`vts-runner.ts`, `_pOutcome === 'drop'`) calls `markOpenTradeClosed` and writes the never-filled record to the
 * JSON store only (`vts-service.ts` `persistNeverFilledRecord`), so `exit_decision_archive` never sees it. That absence
 * is correct and permanent — a by-design exclusion, not a data gap (Langston Step-4 R1).
 *
 * The discriminator is "maker, no recorded fill, closed at or after its own deadline". MEASURED on staging 2026-12-23,
 * VTS closes over 30 days, shadows and twins excluded: every maker row with no exit record closed after its deadline
 * (crypto 233 of 233, xStock 981 of 981), while xStock takers have an exit record on 3,220 of 3,220. A tighter
 * "within 10 minutes of the deadline" test fails 11 of the 981 xStock rows, every one a drop deferred to the first
 * open tick after a venue pause (16:15/20:15 ET) or the Thanksgiving close — the drop path waits for an open market.
 * A filled maker is excluded by the recorded fill once P11 has run (`filled_at`); before it, by having an exit record.
 */
export function vtsNeverFilled(c: TradeCandidate): boolean {
  return c.lane === 'vts' && c.entryMode === 'maker' && c.recordedFillMs === null
    && c.makerDeadlineMs !== null && c.closedAtMs >= c.makerDeadlineMs;
}

/** The row-level refusals that need no bars, in a fixed precedence. Pure. VTS shadows and twins never reach here: the
 *  selection filters them and the run counts them (Langston Step-4 Q3). */
export function decideTrade(c: TradeCandidate): TradeDecision {
  const refuse = (reason: RowRefusal): TradeDecision => ({ kind: 'refused', reason, fillAtMs: null, fillBasis: null });
  if (c.lane === 'paper' && c.restored) return refuse('restored_record');
  if (c.lane === 'paper' && c.exitPrice === null) {
    return refuse(c.closeReason === 'never_filled' ? 'never_filled' : 'no_exit_price');
  }
  if (c.lane === 'vts' && !c.hasOutcomeRecord) return refuse(vtsNeverFilled(c) ? 'never_filled' : 'outcome_record_absent');
  if (c.exitPrice === null || !Number.isFinite(c.exitPrice)) return refuse('no_exit_price');
  if (c.side !== null && c.side !== 'buy' && c.side !== 'long') return refuse('side_not_long');
  if (c.entryPrice === null || c.stopPrice === null) return refuse('compute_error');
  if (c.entryMode === 'taker') return { kind: 'compute', fillBasis: 'taker_open', fillAtMs: c.openedAtMs, needsBarFill: false };
  if (c.entryMode === 'maker') {
    if (c.recordedFillMs !== null && Number.isFinite(c.recordedFillMs)) {
      return { kind: 'compute', fillBasis: 'recorded_fill', fillAtMs: c.recordedFillMs, needsBarFill: false };
    }
    if (c.makerLimit === null || c.makerPlacedAtMs === null) return refuse('fill_time_unrecoverable');
    return { kind: 'compute', fillBasis: 'bar_through_limit', fillAtMs: null, needsBarFill: true };
  }
  return refuse('fill_time_unrecoverable');
}

/** Paper ATR source (A5). Pure. */
export function paperAtr(metadata: Record<string, unknown> | null): { atr: number | null; source: AtrSource } {
  const raw = metadata?.atr_at_open;
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN;
  if (Number.isFinite(n) && n > 0) return { atr: n, source: 'trade_row' };
  const hasMerge = metadata !== null && PAPER_AT_OPEN_MARKER_KEYS.some((k) => k in metadata);
  return { atr: null, source: hasMerge ? 'absent' : 'not_captured_pre_row103' };
}

/** Paper recorded fill: metadata.paperMakerTerminal.outcome = 'fill' with a finite evaluatedAtMs (which equals the
 *  proof's filledAtMs at the writer). Pure. */
export function paperRecordedFillMs(metadata: Record<string, unknown> | null): number | null {
  const t = metadata?.paperMakerTerminal as Record<string, unknown> | undefined;
  if (!t || t.outcome !== 'fill') return null;
  const ms = typeof t.evaluatedAtMs === 'number' ? t.evaluatedAtMs : NaN;
  return Number.isFinite(ms) ? ms : null;
}

export const digest = (input: string | null): string | null =>
  input === null ? null : createHash('sha256').update(input).digest('hex');

// ───────────────────────────── I/O ─────────────────────────────

export interface JobIo {
  execute: (query: SQL) => Promise<{ rows: Record<string, unknown>[] }>;
  nowMs: () => number;
  /** module_constants calibration_epoch at write (pre-audit §6); throws when unwarmed or absent — never a default */
  calibrationEpoch: (lane: 'vts' | 'paper', assetClass: string) => number;
  yieldToLoop: () => Promise<void>;
}

/**
 * A record written within the settle delay plus two runs of the close is the normal at-close pipeline; anything later
 * was computed after the fact (the first deploy's hot-horizon backfill, or a job outage) and is labelled `backfill`.
 * Stateless: derived per row from the close and the write time, so no deploy instant has to be remembered.
 */
export const AT_CLOSE_SLACK_MS = 2 * 3_600_000;
export const provenanceFor = (closedAtMs: number, nowMs: number): 'at_close' | 'backfill' =>
  nowMs - closedAtMs <= SETTLE_DELAY_MS + AT_CLOSE_SLACK_MS ? 'at_close' : 'backfill';

export interface JobRunResult {
  outcome: 'succeeded' | 'partial_deadline' | 'partial_db_timeout' | 'refused_horizon_unknown';
  tradesRead: number;
  /** rows actually inserted (`RETURNING`), never insert attempts — a conflict inserts nothing (R4) */
  rowsWritten: number;
  /** insert attempts that found a record already present (ON CONFLICT DO NOTHING) */
  rowsAlreadyPresent: number;
  rowsCompleted: number;
  rowsPending: number;
  rowsRefused: number;
  /** second pass: a pending row re-read before its horizon settled, still no stop touch — normal */
  rowsRechecked: number;
  /** second pass: a pending row whose horizon HAS settled and still cannot complete (bars missing): it has no terminal
   *  state, so this count is the only place a growing stuck set shows (R3) */
  rowsStuck: number;
  /** VTS shadows and twins that settled in the hour ending at this run's settle cut — filtered, not written (Q3) */
  vtsShadowTwinExcluded: number;
  symbolsRead: number;
  /** second pass: a pending row whose within-life high or low, recomputed from today's bars, differs from what the first
   *  pass stored — a late or revised bar (A8). Reported here and in the log, never overwritten (P9). */
  lifeFiguresChanged: number;
  statementMsTotal: number;
  deadlineHit: boolean;
  horizonMessage: string | null;
  /** a statement or pool-acquire timeout ended the run early (D2): a partial, flagged, not a failed occurrence */
  dbTimeout: boolean;
  dbTimeoutMessage: string | null;
}

/**
 * A diagnostic-pool timeout: Postgres `57014` (statement_timeout / cancel), the driver's client-side query timeout, or a
 * pool acquire timeout. The diag pool is shared with the Drift Dashboard's heavy panels (`db.ts`, DIAG_POOL_MAX 4, 5 s
 * acquire), so a collision is expected occasionally and must NOT fail the occurrence: a failed occurrence mints a
 * hand-resolve decision alert under a fresh key every hour (`cron-occurrence-runner.ts` emitDecisionAlert). The run
 * stops, records `partial_db_timeout` with the message, and the next hourly run continues (Langston Step-4 D2).
 */
export function isDbTimeout(err: unknown): boolean {
  const e = err as { code?: unknown; message?: unknown; cause?: unknown } | null;
  if (!e) return false;
  if (e.code === '57014') return true;
  const msg = typeof e.message === 'string' ? e.message : '';
  if (/timeout exceeded when trying to connect/i.test(msg) || /query read timeout/i.test(msg)) return true;
  return e.cause !== undefined && e.cause !== err ? isDbTimeout(e.cause) : false;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};
const ms = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.getTime();
  const n = typeof v === 'number' ? v : Date.parse(String(v));
  return Number.isFinite(n) ? n : null;
};
const iso = (v: number | null): string | null => (v === null ? null : new Date(v).toISOString());

/** Paper candidates: closed, settled, opened inside the hot horizon, no record yet. */
export function paperCandidatesSql(hotStartIso: string, settledBeforeIso: string): SQL {
  return sql`
    SELECT ct.id AS trade_id, ct.asset_class, ct.symbol, ct.strategy_name::text AS strategy,
           coalesce(ct.metadata->>'regimeAtOpen', ct.metadata->>'regime') AS regime,
           ct.opened_at, ct.closed_at, ct.close_reason, ct.side, ct.entry_price, ct.exit_price, ct.stop_loss,
           ct.chosen_entry_mode, ct.record_restored_from_position, ct.metadata
      FROM closed_trades ct
     WHERE ct.mode = 'paper'
       AND ct.closed_at IS NOT NULL
       AND ct.closed_at <= ${settledBeforeIso}::timestamptz
       AND ct.opened_at >= ${hotStartIso}::timestamptz
       AND NOT EXISTS (SELECT 1 FROM trade_excursion_record r WHERE r.lane = 'paper' AND r.trade_id = ct.id)
     ORDER BY ct.closed_at
     LIMIT ${RUN_PAGE_SIZE}`;
}

/** VTS candidates. The exit price comes from the VTS exit record (A4). Shadows and twins are not VTS trades and are
 *  filtered here, never written (Langston Step-4 Q3); `vtsShadowTwinCountSql` counts them per run instead.
 *  `maker_deadline` is `timestamp without time zone` written in UTC (session TimeZone UTC on staging), hence AT TIME ZONE. */
export function vtsCandidatesSql(hotStartIso: string, settledBeforeIso: string): SQL {
  return sql`
    SELECT v.id AS trade_id, v.asset_class, v.symbol, v.strategy, v.regime, v.opened_at, v.closed_at,
           v.entry_price, v.stop_loss, v.chosen_entry_mode, v.maker_limit_price, v.maker_placed_at, v.filled_at,
           (v.maker_deadline AT TIME ZONE 'UTC') AS maker_deadline,
           v.context->>'atrAtOpen' AS atr_at_open,
           a.exit_price AS archive_exit_price, a.exit_reason, (a.trade_id IS NOT NULL) AS has_archive
      FROM vts_open_trades v
      LEFT JOIN LATERAL (
        SELECT e.trade_id, e.exit_price, e.exit_reason
          FROM exit_decision_archive e
         WHERE e.trade_id = v.id AND e.mode = 'vts' AND e.captured_at >= ${hotStartIso}::timestamptz
         ORDER BY e.captured_at DESC
         LIMIT 1
      ) a ON true
     WHERE v.closed = true
       AND v.closed_at IS NOT NULL
       AND v.closed_at <= ${settledBeforeIso}::timestamptz
       AND v.opened_at >= ${hotStartIso}::timestamptz
       AND coalesce(v.context->>'shadow', '') <> 'true'
       AND coalesce(v.context->>'mtTwin', '') <> 'true'
       AND NOT EXISTS (SELECT 1 FROM trade_excursion_record r WHERE r.lane = 'vts' AND r.trade_id = v.id)
     ORDER BY v.closed_at
     LIMIT ${RUN_PAGE_SIZE}`;
}

/** VTS shadows and twins that settled in the hour before the settle cut: the per-run count of what the selection
 *  filters. Hourly runs make the hours abut, so the sum over runs is the excluded population. */
export function vtsShadowTwinCountSql(fromIso: string, toIso: string): SQL {
  return sql`
    SELECT count(*)::int AS n
      FROM vts_open_trades v
     WHERE v.closed = true
       AND v.closed_at > ${fromIso}::timestamptz AND v.closed_at <= ${toIso}::timestamptz
       AND (v.context->>'shadow' = 'true' OR v.context->>'mtTwin' = 'true')`;
}

/** Does the bar table hold ANY bar for this instrument inside the hot horizon? Asked only when a symbol's window came
 *  back empty, to tell an instrument the bar recorder never records (e.g. a crypto pair quoted in EUR) from bars
 *  missing for one window (Langston Step-4 R1). */
export function instrumentRecordedSql(assetClass: AssetClass, symbol: string, hotStartIso: string): SQL {
  return sql`
    SELECT EXISTS (
      SELECT 1 FROM ${sql.raw(BAR_TABLE[assetClass])}
       WHERE symbol = ${symbol} AND interval_begin >= ${hotStartIso}::timestamptz
    ) AS recorded`;
}

export function paperRowToCandidate(r: Record<string, unknown>): TradeCandidate {
  const metadata = (r.metadata ?? null) as Record<string, unknown> | null;
  const atr = paperAtr(metadata);
  const opened = ms(r.opened_at) as number;
  return {
    lane: 'paper', tradeId: String(r.trade_id), assetClass: String(r.asset_class), symbol: String(r.symbol),
    strategy: (r.strategy as string | null) ?? null, regime: (r.regime as string | null) ?? null,
    openedAtMs: opened, closedAtMs: ms(r.closed_at) as number, closeReason: (r.close_reason as string | null) ?? null,
    side: (r.side as string | null) ?? null, entryPrice: num(r.entry_price), exitPrice: num(r.exit_price),
    stopPrice: num(r.stop_loss), entryMode: (r.chosen_entry_mode as string | null) ?? null,
    recordedFillMs: paperRecordedFillMs(metadata), makerLimit: num(r.entry_price), makerPlacedAtMs: opened,
    atrAtOpen: atr.atr, atrSource: atr.source, restored: r.record_restored_from_position === true,
    makerDeadlineMs: null, hasOutcomeRecord: true,
  };
}

export function vtsRowToCandidate(r: Record<string, unknown>): TradeCandidate {
  const atr = num(r.atr_at_open);
  const opened = ms(r.opened_at) as number;
  return {
    lane: 'vts', tradeId: String(r.trade_id), assetClass: String(r.asset_class), symbol: String(r.symbol),
    strategy: (r.strategy as string | null) ?? null, regime: (r.regime as string | null) ?? null,
    openedAtMs: opened, closedAtMs: ms(r.closed_at) as number, closeReason: (r.exit_reason as string | null) ?? null,
    side: null, // the VTS is long-only by convention; the trade row carries no side (A15)
    entryPrice: num(r.entry_price), exitPrice: num(r.archive_exit_price), stopPrice: num(r.stop_loss),
    entryMode: (r.chosen_entry_mode as string | null) ?? null, recordedFillMs: ms(r.filled_at),
    makerLimit: num(r.maker_limit_price), makerPlacedAtMs: ms(r.maker_placed_at) ?? opened,
    atrAtOpen: atr !== null && atr > 0 ? atr : null, atrSource: atr !== null && atr > 0 ? 'trade_row' : 'absent',
    restored: false, makerDeadlineMs: ms(r.maker_deadline), hasOutcomeRecord: r.has_archive === true,
  };
}

export function barsSql(assetClass: AssetClass, symbol: string, fromIso: string, toIso: string): SQL {
  const xstockCols = assetClass === 'xstock_spot'
    ? sql`, projection_generation, winning_revision_id::text AS winning_revision_id`
    : sql``;
  return sql`
    SELECT (extract(epoch FROM interval_begin) * 1000)::double precision AS t, open, high, low, close ${xstockCols}
      FROM ${sql.raw(BAR_TABLE[assetClass])}
     WHERE symbol = ${symbol} AND interval_begin >= ${fromIso}::timestamptz AND interval_begin < ${toIso}::timestamptz
     ORDER BY interval_begin`;
}

/** Per trade, per symbol over [fill, exit] (Langston's fix 2), plus the snap-bid bound (condition 1). */
export function snapStatsSql(assetClass: AssetClass, symbol: string, fromIso: string, toIso: string, stop: number): SQL {
  return sql`
    SELECT count(*)::int AS n,
           percentile_cont(0.5) WITHIN GROUP (ORDER BY (ask - bid) / ((ask + bid) / 2)) AS p50,
           percentile_cont(0.9) WITHIN GROUP (ORDER BY (ask - bid) / ((ask + bid) / 2)) AS p90,
           min(bid) AS bid_min,
           (array_agg(captured_at ORDER BY bid ASC, captured_at ASC))[1] AS bid_min_at,
           min(captured_at) FILTER (WHERE bid <= ${stop}) AS crossed_at
      FROM ${sql.raw(SNAP_TABLE[assetClass])}
     WHERE symbol = ${symbol} AND captured_at >= ${fromIso}::timestamptz AND captured_at <= ${toIso}::timestamptz
       AND bid > 0 AND ask >= bid`;
}

export function rowToBar(r: Record<string, unknown>): ExcursionBar {
  return {
    t: num(r.t) as number, open: num(r.open) as number, high: num(r.high) as number, low: num(r.low) as number,
    close: num(r.close) as number,
    projectionGeneration: num(r.projection_generation), winningRevisionId: (r.winning_revision_id as string | null) ?? null,
  };
}

/** The INSERT for a first pass. Only a pending row is ever overwritten (a re-run of the same first pass). */
export function insertSql(c: TradeCandidate, d: { fillAtMs: number | null; fillBasis: FillTimeBasis | null },
  res: ExcursionResult, ctx: { nowMs: number; epoch: number; provenance: 'at_close' | 'backfill' }): SQL {
  const xs = c.assetClass === 'xstock_spot';
  const j = (v: unknown) => (v === null || v === undefined ? null : JSON.stringify(v));
  const reachIso = (m: Record<string, number | null> | null) =>
    m === null ? null : JSON.stringify(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, iso(v)])));
  return sql`
    INSERT INTO trade_excursion_record (
      lane, trade_id, status, refusal_reason, asset_class, symbol, strategy, regime, opened_at, closed_at,
      close_reason, enum_population, calibration_epoch, fill_at, fill_time_basis, entry_price, exit_price, stop_price,
      stop_source, risk_per_unit, atr_at_open, atr_source, bars_in_life, minutes_in_life, coverage_ratio,
      regular_session_bars, regular_session_minutes, edge_minutes_unobserved, bar_tier,
      life_max_high, life_max_high_at, life_min_low, life_min_low_at,
      mfe_price, mfe_r, mfe_atr, mae_price, mae_r, mae_atr,
      mfe_sided_price, mfe_sided_r, mfe_sided_atr, mfe_sided_refusal, mae_sided_price, mae_sided_r, mae_sided_atr,
      atr_refusal, spread_refusal, snap_count, spread_p50_frac, spread_p90_frac, spread_p90_price, spread_p90_r,
      spread_p90_atr, snap_bid_min, snap_bid_min_at, snap_bid_crossed_stop_at, stop_touch_disagreement, snap_cadence,
      stop_untouched_low_coverage, low_coverage_cut,
      horizon_hours, r_grid_version, first_passage_through, censored_at_horizon, stop_touch_at, stop_touch_sided_at,
      mfe_before_stop_price, mfe_before_stop_r, mfe_before_stop_atr,
      mfe_before_stop_sided_price, mfe_before_stop_sided_r, mfe_before_stop_sided_atr, mfe_before_stop_sided_refusal,
      mfe_if_favourable_first_price, mfe_if_favourable_first_r, mfe_if_favourable_first_atr,
      mfe_if_favourable_first_sided_price, mfe_if_favourable_first_sided_r, mfe_if_favourable_first_sided_atr,
      mfe_if_favourable_first_sided_refusal, first_reach_at, first_reach_at_sided, decided_in_ambiguous_bar,
      ambiguous_bar_count, basis, xstock_bar_certification, projection_generation_min, projection_generation_max,
      revision_digest, settle_delay_ms, provenance, code_version, computed_at, completed_at, writer_boot_id
    ) VALUES (
      ${c.lane}, ${c.tradeId}, ${res.status}, ${res.refusalReason}, ${c.assetClass}, ${c.symbol}, ${c.strategy},
      ${c.regime}, ${iso(c.openedAtMs)}::timestamptz, ${iso(c.closedAtMs)}::timestamptz, ${c.closeReason},
      ${enumPopulation(c.openedAtMs)}, ${ctx.epoch}, ${iso(d.fillAtMs)}::timestamptz, ${d.fillBasis}, ${c.entryPrice},
      ${c.exitPrice}, ${c.stopPrice}, ${c.lane === 'paper' ? 'closed_trades.stop_loss' : 'vts_open_trades.stop_loss'},
      ${res.riskPerUnit}, ${c.atrAtOpen}, ${c.atrSource}, ${res.barsInLife}, ${res.minutesInLife}, ${res.coverageRatio},
      ${res.regularSessionBars}, ${res.regularSessionMinutes}, ${res.edgeMinutesUnobserved}, 'hot',
      ${res.lifeMaxHigh}, ${iso(res.lifeMaxHighAtMs)}::timestamptz, ${res.lifeMinLow}, ${iso(res.lifeMinLowAtMs)}::timestamptz,
      ${res.mfe.price}, ${res.mfe.r}, ${res.mfe.atr}, ${res.mae.price}, ${res.mae.r}, ${res.mae.atr},
      ${res.mfeSided.price}, ${res.mfeSided.r}, ${res.mfeSided.atr}, ${res.mfeSidedRefusal},
      ${res.maeSided.price}, ${res.maeSided.r}, ${res.maeSided.atr},
      ${res.atrRefusal}, ${res.spreadRefusal}, ${res.snapCount}, ${res.spreadP50Frac}, ${res.spreadP90Frac},
      ${res.spreadP90.price}, ${res.spreadP90.r}, ${res.spreadP90.atr}, ${res.snapBidMin},
      ${iso(res.snapBidMinAtMs)}::timestamptz, ${iso(res.snapBidCrossedStopAtMs)}::timestamptz, ${res.stopTouchDisagreement},
      ${xs ? 'change_driven' : 'polled'}, ${res.stopUntouchedLowCoverage}, ${res.lowCoverageCut},
      ${EXCURSION_HORIZON_HOURS}, ${EXCURSION_R_GRID_VERSION}, ${iso(res.firstPassageThroughMs)}::timestamptz,
      ${res.censoredAtHorizon}, ${iso(res.stopTouchAtMs)}::timestamptz, ${iso(res.stopTouchSidedAtMs)}::timestamptz,
      ${res.mfeBeforeStop.price}, ${res.mfeBeforeStop.r}, ${res.mfeBeforeStop.atr},
      ${res.mfeBeforeStopSided.price}, ${res.mfeBeforeStopSided.r}, ${res.mfeBeforeStopSided.atr},
      ${res.mfeBeforeStopSidedRefusal},
      ${res.mfeIfFavourableFirst.price}, ${res.mfeIfFavourableFirst.r}, ${res.mfeIfFavourableFirst.atr},
      ${res.mfeIfFavourableFirstSided.price}, ${res.mfeIfFavourableFirstSided.r}, ${res.mfeIfFavourableFirstSided.atr},
      ${res.mfeIfFavourableFirstSidedRefusal}, ${reachIso(res.firstReachAt)}::jsonb, ${reachIso(res.firstReachAtSided)}::jsonb,
      ${j(res.decidedInAmbiguousBar)}::jsonb, ${res.ambiguousBarCount}, ${EXCURSION_BASIS},
      ${xs ? 'uncertified' : 'not_applicable'}, ${res.projectionGenerationMin}, ${res.projectionGenerationMax},
      ${digest(res.revisionDigestInput)}, ${SETTLE_DELAY_MS}, ${ctx.provenance}, ${EXCURSION_CODE_VERSION},
      ${iso(ctx.nowMs)}::timestamptz, ${res.status === 'pending_horizon' ? null : iso(ctx.nowMs)}::timestamptz,
      ${writerBootId}::uuid
    )
    ON CONFLICT (lane, trade_id) DO NOTHING
    RETURNING trade_id`;
}

/** Run one page. `deadlineMs` is the wall-clock instant after which no new statement batch starts (ruling 2 (a)). */
export async function runExcursionJob(io: JobIo, opts: { deadlineMs: number }): Promise<JobRunResult> {
  const result: JobRunResult = {
    outcome: 'succeeded', tradesRead: 0, rowsWritten: 0, rowsAlreadyPresent: 0, rowsCompleted: 0, rowsPending: 0,
    rowsRefused: 0, rowsRechecked: 0, rowsStuck: 0, vtsShadowTwinExcluded: 0, symbolsRead: 0, lifeFiguresChanged: 0,
    statementMsTotal: 0, deadlineHit: false, horizonMessage: null, dbTimeout: false, dbTimeoutMessage: null,
  };
  try {
    await runPage(io, opts, result);
  } catch (err) {
    if (!isDbTimeout(err)) throw err;
    result.outcome = 'partial_db_timeout';
    result.dbTimeout = true;
    result.dbTimeoutMessage = String((err as Error)?.message ?? err).slice(0, 300);
    console.warn(`[B-EXCURSION-RECORD][run] diagnostic-pool timeout, run ends as a partial: ${result.dbTimeoutMessage}`);
  }
  return result;
}

type Exec = (q: SQL) => Promise<{ rows: Record<string, unknown>[] }>;

/** The shadow/twin count covers one run interval, so consecutive hourly runs tile the timeline. */
const SHADOW_COUNT_INTERVAL_MS = 3_600_000;

async function runPage(io: JobIo, opts: { deadlineMs: number }, result: JobRunResult): Promise<void> {
  const exec: Exec = async (q) => {
    const t0 = Date.now();
    try { return await io.execute(q); } finally { result.statementMsTotal += Date.now() - t0; }
  };
  /** True (and the result marked partial) once the run's deadline has passed: no new statement batch starts (R2). */
  const pastDeadline = (): boolean => {
    if (result.deadlineHit) return true;
    if (io.nowMs() < opts.deadlineMs) return false;
    result.deadlineHit = true;
    result.outcome = 'partial_deadline';
    return true;
  };
  const now = io.nowMs();
  const settledBefore = now - SETTLE_DELAY_MS;

  const horizons = parseHorizonRows((await exec(sql.raw(HOT_HORIZON_SQL))).rows as Array<{ constant_name: string; value: unknown }>);
  // The selection window: trades opened inside EVERY table the record reads (bars, snaps, the VTS exit record).
  const tables = [...Object.values(BAR_TABLE), ...Object.values(SNAP_TABLE), 'exit_decision_archive'];
  const probe = decideEra(new Date(now).toISOString(), tables, horizons, now);
  if (!probe.ok) {
    result.outcome = 'refused_horizon_unknown';
    result.horizonMessage = probe.message;
    return;
  }
  // earliest instant whose whole day is still hot in every table (decideEra's "earliest servable")
  const hotStartMs = Math.ceil((now - probe.horizonDays * 86_400_000) / 86_400_000) * 86_400_000;
  const hotStartIso = new Date(hotStartMs).toISOString();
  const settledIso = new Date(settledBefore).toISOString();

  await completePending(io, exec, result, { now, settledBefore, pastDeadline });

  if (pastDeadline()) return;
  const candidates: TradeCandidate[] = (await exec(paperCandidatesSql(hotStartIso, settledIso))).rows.map(paperRowToCandidate);
  await io.yieldToLoop();
  if (pastDeadline()) return;
  candidates.push(...(await exec(vtsCandidatesSql(hotStartIso, settledIso))).rows.map(vtsRowToCandidate));
  result.tradesRead += candidates.length;
  await io.yieldToLoop();
  if (pastDeadline()) return;
  result.vtsShadowTwinExcluded = num((await exec(vtsShadowTwinCountSql(
    new Date(settledBefore - SHADOW_COUNT_INTERVAL_MS).toISOString(), settledIso))).rows[0]?.n) ?? 0;

  const bySymbol = new Map<string, Array<{ c: TradeCandidate; d: TradeDecision }>>();
  for (const c of candidates) {
    const d = isAssetClass(c.assetClass) ? decideTrade(c) : { kind: 'refused' as const, reason: 'compute_error' as const, fillAtMs: null, fillBasis: null };
    if (d.kind === 'refused') {
      if (pastDeadline()) return;
      await io.yieldToLoop();
      await write(io, exec, result, c, { fillAtMs: d.fillAtMs, fillBasis: d.fillBasis }, refusedResult(d.reason), now);
      continue;
    }
    const key = `${c.assetClass}\u0000${c.symbol}`;
    if (!bySymbol.has(key)) bySymbol.set(key, []);
    bySymbol.get(key)!.push({ c, d });
  }

  for (const group of bySymbol.values()) {
    if (pastDeadline()) return;
    await io.yieldToLoop();
    const ac = group[0].c.assetClass as AssetClass;
    const symbol = group[0].c.symbol;
    const from = Math.floor(Math.min(...group.map(({ c }) => Math.min(c.openedAtMs, c.makerPlacedAtMs ?? c.openedAtMs))) / BAR_MS) * BAR_MS;
    const to = Math.min(Math.max(...group.map(({ c }) => Math.max(c.closedAtMs, c.openedAtMs + HORIZON_MS))) + BAR_MS, settledBefore);
    const bars = (await exec(barsSql(ac, symbol, new Date(from).toISOString(), new Date(to).toISOString()))).rows.map(rowToBar);
    result.symbolsRead += 1;
    if (bars.length === 0) {
      // An empty window: is it this window, or an instrument the bar recorder never records at all (R1)?
      const recorded = (await exec(instrumentRecordedSql(ac, symbol, hotStartIso))).rows[0]?.recorded === true;
      if (!recorded) {
        for (const { c, d } of group) {
          await write(io, exec, result, c, { fillAtMs: d.fillAtMs, fillBasis: d.fillBasis }, refusedResult('instrument_not_recorded'), now);
        }
        continue;
      }
    }
    for (const { c, d } of group) {
      let fillAtMs = d.fillAtMs;
      if (d.kind === 'compute' && d.needsBarFill) {
        fillAtMs = barThroughLimitFillMs(bars, c.makerPlacedAtMs as number, c.makerLimit as number, c.closedAtMs);
        if (fillAtMs === null) {
          await write(io, exec, result, c, { fillAtMs: null, fillBasis: 'bar_through_limit' }, refusedResult('fill_time_unrecoverable'), now);
          continue;
        }
      }
      const fill = fillAtMs as number;
      const barHot = decideEra(new Date(fill).toISOString(), [BAR_TABLE[ac]], horizons, now).ok;
      const snapHot = decideEra(new Date(fill).toISOString(), [SNAP_TABLE[ac]], horizons, now).ok;
      let snaps: SnapStats = { retained: false, count: 0, spreadP50Frac: null, spreadP90Frac: null, bidMin: null, bidMinAtMs: null, bidCrossedStopAtMs: null };
      if (snapHot && barHot) {
        const s = (await exec(snapStatsSql(ac, symbol, new Date(fill).toISOString(), new Date(c.closedAtMs).toISOString(), c.stopPrice as number))).rows[0] ?? {};
        snaps = {
          retained: true, count: num(s.n) ?? 0, spreadP50Frac: num(s.p50), spreadP90Frac: num(s.p90),
          bidMin: num(s.bid_min), bidMinAtMs: ms(s.bid_min_at), bidCrossedStopAtMs: ms(s.crossed_at),
        };
      }
      const res = computeExcursion({
        trade: { entryPrice: c.entryPrice as number, stopPrice: c.stopPrice as number, fillAtMs: fill, exitAtMs: c.closedAtMs, atrAtOpen: c.atrAtOpen, windowHot: barHot },
        bars, snaps, observedThroughMs: settledBefore, isXstock: ac === 'xstock_spot',
      });
      await write(io, exec, result, c, { fillAtMs: fill, fillBasis: d.fillBasis }, res, now);
    }
  }
}

async function write(io: JobIo, exec: Exec, result: JobRunResult,
  c: TradeCandidate, d: { fillAtMs: number | null; fillBasis: FillTimeBasis | null }, res: ExcursionResult,
  now: number): Promise<void> {
  const epoch = io.calibrationEpoch(c.lane, c.assetClass);
  const inserted = (await exec(insertSql(c, d, res, { nowMs: now, epoch, provenance: provenanceFor(c.closedAtMs, now) }))).rows.length;
  if (inserted === 0) { result.rowsAlreadyPresent += 1; return; }
  result.rowsWritten += 1;
  if (res.status === 'refused') result.rowsRefused += 1;
  else if (res.status === 'complete') result.rowsCompleted += 1;
  else result.rowsPending += 1;
}

/** How often a still-pending row is re-read for a stop touch before its horizon (P4: "whose horizon OR STOP TOUCH has
 *  now arrived"). A touch inside the horizon is in the bars whenever it is read, so this only sets how soon it lands. */
export const PENDING_RECHECK_MS = 24 * 3_600_000;

/** Pending rows whose horizon has settled, or that have not been re-checked for a day, oldest check first. */
export function pendingDueSql(dueBeforeIso: string, recheckBeforeIso: string): SQL {
  return sql`
    SELECT r.lane, r.trade_id, r.asset_class, r.symbol, r.fill_at, r.closed_at, r.entry_price, r.stop_price,
           r.atr_at_open, r.spread_refusal, r.snap_count, r.spread_p90_frac, r.life_max_high, r.life_min_low
      FROM trade_excursion_record r
     WHERE r.status = 'pending_horizon'
       AND (r.fill_at <= ${dueBeforeIso}::timestamptz
            OR coalesce(r.passage_checked_at, r.computed_at) <= ${recheckBeforeIso}::timestamptz)
     ORDER BY coalesce(r.passage_checked_at, r.computed_at)
     LIMIT ${RUN_PAGE_SIZE}`;
}

/** A re-check that found no stop touch yet: record when it looked, so the next one waits a day. */
export function recheckedSql(lane: string, tradeId: string, nowMs: number): SQL {
  return sql`
    UPDATE trade_excursion_record SET passage_checked_at = ${iso(nowMs)}::timestamptz
     WHERE lane = ${lane} AND trade_id = ${tradeId} AND status = 'pending_horizon'`;
}

/** The second pass writes ONLY the first-passage fields of a still-pending row (P4); the within-life and spread fields
 *  stay as the first pass wrote them (the snaps may no longer be retained). The `passage_*` provenance names the bars the
 *  first-passage verdict read, so a reader can tell when they differ from the first pass's (`revision_digest`). */
export function completeSql(lane: string, tradeId: string, res: ExcursionResult, nowMs: number): SQL {
  const reachIso = (m: Record<string, number | null> | null) =>
    m === null ? null : JSON.stringify(Object.fromEntries(Object.entries(m).map(([k, v]) => [k, iso(v)])));
  return sql`
    UPDATE trade_excursion_record SET
      status = 'complete',
      first_passage_through = ${iso(res.firstPassageThroughMs)}::timestamptz,
      censored_at_horizon = ${res.censoredAtHorizon},
      stop_touch_at = ${iso(res.stopTouchAtMs)}::timestamptz,
      stop_touch_sided_at = ${iso(res.stopTouchSidedAtMs)}::timestamptz,
      mfe_before_stop_price = ${res.mfeBeforeStop.price}, mfe_before_stop_r = ${res.mfeBeforeStop.r},
      mfe_before_stop_atr = ${res.mfeBeforeStop.atr},
      mfe_before_stop_sided_price = ${res.mfeBeforeStopSided.price}, mfe_before_stop_sided_r = ${res.mfeBeforeStopSided.r},
      mfe_before_stop_sided_atr = ${res.mfeBeforeStopSided.atr},
      mfe_before_stop_sided_refusal = ${res.mfeBeforeStopSidedRefusal},
      mfe_if_favourable_first_price = ${res.mfeIfFavourableFirst.price},
      mfe_if_favourable_first_r = ${res.mfeIfFavourableFirst.r},
      mfe_if_favourable_first_atr = ${res.mfeIfFavourableFirst.atr},
      mfe_if_favourable_first_sided_price = ${res.mfeIfFavourableFirstSided.price},
      mfe_if_favourable_first_sided_r = ${res.mfeIfFavourableFirstSided.r},
      mfe_if_favourable_first_sided_atr = ${res.mfeIfFavourableFirstSided.atr},
      mfe_if_favourable_first_sided_refusal = ${res.mfeIfFavourableFirstSidedRefusal},
      first_reach_at = ${reachIso(res.firstReachAt)}::jsonb,
      first_reach_at_sided = ${reachIso(res.firstReachAtSided)}::jsonb,
      decided_in_ambiguous_bar = ${res.decidedInAmbiguousBar === null ? null : JSON.stringify(res.decidedInAmbiguousBar)}::jsonb,
      ambiguous_bar_count = ${res.ambiguousBarCount},
      passage_projection_generation_min = ${res.projectionGenerationMin},
      passage_projection_generation_max = ${res.projectionGenerationMax},
      passage_revision_digest = ${digest(res.revisionDigestInput)},
      passage_checked_at = ${iso(nowMs)}::timestamptz,
      completed_at = ${iso(nowMs)}::timestamptz
     WHERE lane = ${lane} AND trade_id = ${tradeId} AND status = 'pending_horizon'`;
}

async function completePending(io: JobIo, exec: Exec,
  result: JobRunResult, ctx: { now: number; settledBefore: number; pastDeadline: () => boolean }): Promise<void> {
  const dueBeforeMs = ctx.settledBefore - HORIZON_MS;
  const dueBefore = new Date(dueBeforeMs).toISOString();
  const rows = (await exec(pendingDueSql(dueBefore, new Date(ctx.now - PENDING_RECHECK_MS).toISOString()))).rows;
  result.tradesRead += rows.length;
  const groups = new Map<string, Record<string, unknown>[]>();
  for (const r of rows) {
    const key = `${r.asset_class}\u0000${r.symbol}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  for (const group of groups.values()) {
    if (ctx.pastDeadline()) return;
    await io.yieldToLoop();
    const ac = String(group[0].asset_class);
    if (!isAssetClass(ac)) { result.rowsStuck += group.length; continue; }
    const symbol = String(group[0].symbol);
    const fills = group.map((r) => ms(r.fill_at) as number);
    const from = Math.floor(Math.min(...fills) / BAR_MS) * BAR_MS;
    const to = Math.max(...fills) + HORIZON_MS + 2 * BAR_MS;
    const bars = (await exec(barsSql(ac, symbol, new Date(from).toISOString(), new Date(to).toISOString()))).rows.map(rowToBar);
    result.symbolsRead += 1;
    for (const r of group) {
      const fill = ms(r.fill_at) as number;
      const spreadP90 = num(r.spread_p90_frac);
      const snaps: SnapStats = r.spread_refusal === null && spreadP90 !== null
        ? { retained: true, count: num(r.snap_count) ?? 0, spreadP50Frac: null, spreadP90Frac: spreadP90, bidMin: null, bidMinAtMs: null, bidCrossedStopAtMs: null }
        : { retained: r.spread_refusal !== 'snaps_not_retained', count: 0, spreadP50Frac: null, spreadP90Frac: null, bidMin: null, bidMinAtMs: null, bidCrossedStopAtMs: null };
      const res = computeExcursion({
        trade: { entryPrice: num(r.entry_price) as number, stopPrice: num(r.stop_price) as number, fillAtMs: fill,
          exitAtMs: ms(r.closed_at) as number, atrAtOpen: num(r.atr_at_open), windowHot: true },
        bars, snaps, observedThroughMs: ctx.settledBefore, isXstock: ac === 'xstock_spot',
      });
      if (res.status !== 'complete') {
        // No touch yet: stay pending, look again in a day (rechecked — normal). A REFUSAL now means the bars the first
        // pass read are gone (retention, or a recorder gap), and once the horizon has settled the row should have
        // completed: either way it stays pending and may never finish, so it is counted apart as stuck — nothing else
        // can see a growing set of rows with no terminal state (Langston Step-4 R3).
        if (res.status === 'refused' || fill <= dueBeforeMs) {
          result.rowsStuck += 1;
          console.warn(`[B-EXCURSION-RECORD][second-pass] ${r.lane}/${r.trade_id} cannot complete `
            + `(${res.status === 'refused' ? res.refusalReason : 'horizon settled, still pending'}); left pending`);
        } else {
          result.rowsRechecked += 1;
        }
        await exec(recheckedSql(String(r.lane), String(r.trade_id), ctx.now));
        continue;
      }
      if (res.lifeMaxHigh !== num(r.life_max_high) || res.lifeMinLow !== num(r.life_min_low)) {
        result.lifeFiguresChanged += 1;
        console.warn(`[B-EXCURSION-RECORD][second-pass] ${r.lane}/${r.trade_id} life high/low changed since the first pass `
          + `(${r.life_max_high}/${r.life_min_low} -> ${res.lifeMaxHigh}/${res.lifeMinLow}); first-pass figures kept`);
      }
      await exec(completeSql(String(r.lane), String(r.trade_id), res, ctx.now));
      result.rowsCompleted += 1;
    }
  }
}
