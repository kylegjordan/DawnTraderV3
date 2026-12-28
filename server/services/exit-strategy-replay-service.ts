/**
 * ══════════════════════════════════════════════════════════════════════════════
 * B73 — Exit-Strategy Ablation: Replay Orchestrator + DB Persistence
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * Async fire-and-forget service. On every closed trade:
 *   1. Fetch 1-min OHLC bars for the trade's window
 *   2. Run all 12 variant evaluators
 *   3. Bulk-insert 12 rows into exit_strategy_alternates
 *
 * Errors are logged and swallowed — never block the trade-close path.
 *
 * Per BATCH_73_SCOPE.md + BATCH_73_PRE_AUDIT.md.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import { db } from '../db';
import { sql } from 'drizzle-orm';
import { ohlcCache } from './ohlc-cache';

// B79.0m.b2 (2026-05-11): xstock B73 replay error counter. Async fire-and-
// forget means errors otherwise vanish silently. This counter increments on
// any exception in the xstock_spot_ohlc_1m fetch path so a partition mishap
// or schema drift is observable in PM2 logs. OBSERVATIONAL ONLY (no auto-
// disable). Surface in completion report.
let _b73XstockReplayErrors = 0;
export function getB73XstockReplayErrorCount(): number { return _b73XstockReplayErrors; }
import { getModuleConstants } from './module-constants-service';
import {
  replayAllVariants,
  attachSpikeDistances,
  VARIANT_NAMES,
  type ReplayConfig,
  type ReplayInputs,
  type VariantId,
  type VirtualExit,
} from './exit-strategy-replay';
import type { OHLCData } from '../types/market-regime.types';
// BATCH_82 (2026-05-14): AssetClass enum for non-nullable ReplayContext.assetClass.
// Pre-B82 was `assetClass?: string` with `?? 'crypto_spot'` silent fallbacks at
// the SQL INSERT (:308) and OHLC fetch (:144) — same anti-pattern as the 5 prior
// crypto-first incidents. Structural fix per Langston B82 design review concur.
import type { AssetClass } from '../../shared/asset-classes.js';
// B-MEASUREMENT-BUILD-STAMP P-6 (KD-284): the writing process's boot, stated on every insert into a population table.
import { bootId as writerBootId } from '../core/process-identity.js';

export interface ReplayContext {
  tradeId: string;
  tradeSource: 'paper' | 'vts';
  // B-XSTOCK-CALIB F-NOW (2026-06-01): the ORIGINAL open-trade id (=
  // vts_open_trades.id = originalSignalId). This is NOT `tradeId` — `tradeId`
  // is rebuilt from symbol + exit-time in vts-service.ts persistRealPriceTrade
  // (:953), so it never equals the open id. persistExits reads the parent
  // trade's calibration_state via this id. Undefined for paper-sourced replays
  // (VTS-only) → calibration_state NULL. B-TRADE-RECORD-JOINABILITY (row 114,
  // #617): also written as exit_strategy_alternates.parent_open_trade_id, the
  // one key that joins the 12 alternates rows to their open trade (NULL = paper).
  vtsOpenTradeId?: string;
  symbol: string;
  // BATCH_82 (2026-05-14): non-nullable, typed AssetClass — REQUIRED.
  // Pre-B82 was `assetClass?: string` with `?? 'crypto_spot'` fallbacks at the
  // SQL INSERT (:308) and OHLC fetch (:144). Both fallbacks dropped — caller
  // MUST resolve and pass. The sole caller (vts-service.ts:1168) already
  // threads `tradeData.assetClass` per B79.0m.b2 — no caller change required.
  // Compile fails if any new caller forgets. Per Langston B82 design review
  // concur 2026-05-14 + CLAUDE.md §11 (no silent fallbacks).
  assetClass: AssetClass;
  side: 'BUY' | 'SELL';
  entryPrice: number;
  entryTime: number;       // epoch ms
  exitTime: number;        // epoch ms
  target: number;
  originalStopPrice: number | null;
  atr: number;
  volatility: number;
  regime: string;
  strategy: string;
  baselinePnlPct: number;
  // B73.1 (2026-04-30): realized exit values from the actual closed trade.
  // Variant A is no longer simulated — it copies these directly so the
  // baseline anchor IS live truth. Non-firing variants on TIMEOUT also
  // inherit these instead of a synthetic last-bar mid. Per Langston cc-inbox
  // #864 Q2(b)+(c).
  actualExitPrice: number;
  actualExitTime: number;
  actualExitReason: 'TP_target_hit' | 'SL_hit' | 'BE_stop' | 'TRAIL_hit' | 'TIMEOUT';
}

// ─── B-VPNL-WRITER-BOUND (row 115) — the per-row validity mark ──────────────
//
// Every row this writer stores carries `metadata.validity`: `ok` or exactly one reason code.
// Codes are the mechanisms the pre-audit found; when several apply the highest rank wins.
// `peak_isolated_spike` is DEFINED AND ARMED BY NOTHING this batch (Langston ruling (b),
// 1586450620087533682, and Step-2 PROCEED 1586452681814446277): a later named increment may
// choose a threshold from the recorded `spike_distance`. Listed here so a grep does not read
// its absence as a missed sweep — and its absence on real rows is NOT evidence that bad
// prints are gone (#661 leg 3).
export const VALIDITY_RANK = {
  ok: 0,
  peak_isolated_spike: 1,
  incomplete_bar_window: 1,
  exceeds_column_range: 2,
  non_positive_price: 3,
  config_non_numeric: 4,
  config_unreadable: 5,
} as const;
export type RowValidity = keyof typeof VALIDITY_RANK;

// ─── B-VPNL-WRITER-BOUND P8 — config validated before it is cached ─────────
//
// Before this batch the enabled gate read `=== true || === 'true'`, so a MISSING key, zero
// module rows or a mistyped value all switched the research off with no record, and every
// numeric key went through a bare `Number()` that cached NaN for 60 s. Now:
//   - `b73_replay_enabled` explicitly false ⇒ disabled, no rows (the stated off switch, unchanged);
//   - missing / unrecognised flag, a missing numeric key, or a failed read ⇒ `config_unreadable`;
//   - a numeric key present but not a finite number ⇒ `config_non_numeric`;
//   - only a fully valid config is cached. No key has a hard-coded fallback (CLAUDE.md §11).
// A refused config still writes the trade: variant A copies the realized exit and the 11
// replayed variants are stored with NULL P&L and the reason, so the gap is countable.
const REPLAY_NUMERIC_KEYS: Record<keyof ReplayConfig, string> = {
  baselineBeTriggerR:       'b73_baseline_be_trigger_r',
  baselineTrailDistanceAtr: 'b73_baseline_trail_distance_atr',
  variantBBeAtrPad:         'b73_variant_b_be_atr_pad',
  variantCBeTriggerR:       'b73_variant_c_be_trigger_r',
  variantHTrailDistanceAtr: 'b73_variant_h_trail_distance_atr',
  variantITrailDistanceAtr: 'b73_variant_i_trail_distance_atr',
  variantEVolP75Threshold:  'b73_variant_e_vol_p75_threshold',
  maxHoldMs:                'b73_max_hold_ms',
};

export type ReplayConfigResult =
  | { kind: 'enabled'; config: ReplayConfig }
  | { kind: 'disabled' }
  | { kind: 'refused'; validity: 'config_unreadable' | 'config_non_numeric'; keys: string[]; detail: string };

const STRICT_NUMERIC_STRING = /^\s*[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?\s*$/;

/** A finite number, or a string that is unambiguously one; anything else (booleans included) is null. */
function strictNumber(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && STRICT_NUMERIC_STRING.test(v)) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Pure: grade one resolved module_constants map. Exported for the P8 tests. */
export function validateReplayConfig(rows: Record<string, unknown>): ReplayConfigResult {
  const flag = rows.b73_replay_enabled;
  if (flag === false || flag === 'false') return { kind: 'disabled' };
  if (flag !== true && flag !== 'true') {
    return {
      kind: 'refused', validity: 'config_unreadable', keys: ['b73_replay_enabled'],
      detail: flag === undefined ? 'b73_replay_enabled missing' : `b73_replay_enabled unrecognised: ${JSON.stringify(flag)}`,
    };
  }
  const missing: string[] = [];
  const nonNumeric: string[] = [];
  const cfg: Partial<ReplayConfig> = {};
  for (const [field, key] of Object.entries(REPLAY_NUMERIC_KEYS) as Array<[keyof ReplayConfig, string]>) {
    const v = rows[key];
    if (v === undefined || v === null) { missing.push(key); continue; }
    const n = strictNumber(v);
    if (n === null) { nonNumeric.push(key); continue; }
    cfg[field] = n;
  }
  if (missing.length > 0) {
    return {
      kind: 'refused', validity: 'config_unreadable', keys: [...missing, ...nonNumeric],
      detail: `missing: ${missing.join(',')}${nonNumeric.length ? `; non-numeric: ${nonNumeric.join(',')}` : ''}`,
    };
  }
  if (nonNumeric.length > 0) {
    return { kind: 'refused', validity: 'config_non_numeric', keys: nonNumeric, detail: `non-numeric: ${nonNumeric.join(',')}` };
  }
  return { kind: 'enabled', config: cfg as ReplayConfig };
}

let cachedConfig: ReplayConfig | null = null;
let cachedConfigAt = 0;
const CONFIG_TTL_MS = 60_000;

/** Test hook: the 60 s cache would otherwise carry one test's config into the next. */
export function _resetReplayConfigCacheForTest(): void {
  cachedConfig = null;
  cachedConfigAt = 0;
}

async function loadReplayConfig(): Promise<ReplayConfigResult> {
  const now = Date.now();
  if (cachedConfig && (now - cachedConfigAt) < CONFIG_TTL_MS) return { kind: 'enabled', config: cachedConfig };
  let rows: Record<string, unknown>;
  try {
    rows = await getModuleConstants('exit_strategy_replay', {
      exchange: '*', assetClass: '*', strategy: '*', regime: '*',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('[B73][exit-replay] config load failed:', msg);
    return { kind: 'refused', validity: 'config_unreadable', keys: [], detail: `read failed: ${msg}` };
  }
  const result = validateReplayConfig(rows);
  if (result.kind === 'enabled') {
    cachedConfig = result.config;
    cachedConfigAt = now;
  } else if (result.kind === 'refused') {
    console.warn(`[B73][exit-replay] config refused (${result.validity}): ${result.detail}`);
  }
  return result;
}

/**
 * B73.2 (2026-04-30, Langston cc-inbox #866): Fetch 1-min OHLC bars covering
 *   [entryTime - ATR_LOOKBACK_MIN, entryTime + maxHoldMs]
 *
 * Two B73.2 changes from prior B73.1 fetch:
 *
 * 1. Window extended to ENTRY + maxHoldMs (7d) regardless of actualExit.
 *    Previously capped at exitTime + 1h, which prevented Variant F (no_BE_stop)
 *    and K (no_BE_no_trail) from seeing whether the original target would
 *    eventually have hit after the live BE_stop closed the trade. Per Langston
 *    Q1 cc-inbox #866: this is what makes the headline question
 *    "does live BE-stop convert TPs to break-evens" answerable at all.
 *
 * 2. Pre-entry bars fetched alongside replay bars, used to compute bar-derived
 *    ATR. Prefix runs from entryTime - 14min to entryTime; replay window from
 *    entryTime to windowEnd. Caller separates the two slices.
 *
 * Pagination is enabled with maxCandlesTotal sized for 7d × 1440min = 10080
 * candles. Most trades won't actually need the full window; pagination short-
 * circuits when Kraken returns < 720 candles in a batch (no more data).
 */
const ATR_LOOKBACK_MIN = 14;

// B-VPNL-WRITER-BOUND P1: an xStock bar also carries the bar table's `arrived_at` (the LATEST
// winning arrival — the capture function replaces it on a re-sent bar, capture.sql:327-345 — so
// it is an upper bound on when the bar was first visible). Crypto bars come from Kraken REST and
// carry no arrival at all.
export type ReplayBar = OHLCData & { arrivedAtMs?: number | null };

async function fetchOhlcForReplay(
  symbol: string,
  entryTime: number,
  exitTime: number,
  maxHoldMs: number,
  bufferMs: number, // retained for back-compat, unused (window now always extends to entryTime + maxHoldMs)
  assetClass: AssetClass, // BATCH_82 (2026-05-14): REQUIRED, no default. Caller resolves from ReplayContext.assetClass.
): Promise<ReplayBar[]> {
  void exitTime; void bufferMs; // explicit no-op; window is entry-anchored now
  const windowEnd = entryTime + maxHoldMs;
  const sinceSeconds = Math.floor(entryTime / 1000) - ATR_LOOKBACK_MIN * 60 - 60;

  // B79.0m.b2: xstock_spot uses the partitioned passive-archive table
  // (xstock_spot_ohlc_1m, populated by B74 archiver from wss://ws-equities.
  // kraken.com). Pre-audit EXPLAIN ANALYZE 2026-05-11 verified per-trade
  // query at 1.035ms with full index coverage across all 13 partitions.
  if (assetClass === 'xstock_spot') {
    try {
      const sinceTs = new Date(sinceSeconds * 1000);
      const endTs = new Date(windowEnd);
      const result: any = await db.execute(sql`
        SELECT interval_begin, open, high, low, close, volume, arrived_at
          FROM xstock_spot_ohlc_1m
         WHERE symbol = ${symbol}
           AND interval_begin >= ${sinceTs}
           AND interval_begin <= ${endTs}
         ORDER BY interval_begin ASC
      `);
      const rows: any[] = (result as any).rows ?? result;
      if (!Array.isArray(rows)) return [];
      return rows.map((r: any) => ({
        timestamp: new Date(r.interval_begin).getTime(),
        open: parseFloat(r.open),
        high: parseFloat(r.high),
        low: parseFloat(r.low),
        close: parseFloat(r.close),
        volume: parseFloat(r.volume),
        arrivedAtMs: r.arrived_at == null ? null : new Date(r.arrived_at).getTime(),
      } as ReplayBar));
    } catch (err) {
      _b73XstockReplayErrors++;
      console.warn(`[B73-REPLAY][XSTOCK] err=${err instanceof Error ? err.message : err} symbol=${symbol} tradeWindow=[${sinceSeconds}..${Math.floor(windowEnd / 1000)}] errCount=${_b73XstockReplayErrors}`);
      return [];
    }
  }

  // crypto_spot (default) — existing Kraken REST path via ohlcCache.
  const result = await ohlcCache.getOHLCData(symbol, 1, sinceSeconds, {
    paginationEnabled: true,
    maxBatches: 14,
    maxCandlesTotal: 10_080,
    endTimestamp: Math.floor(windowEnd / 1000),
  });
  if (!result?.ohlc) return [];
  return result.ohlc
    .map((c: any) => ({
      timestamp: c.time * 1000,
      open: parseFloat(c.open),
      high: parseFloat(c.high),
      low: parseFloat(c.low),
      close: parseFloat(c.close),
      volume: parseFloat(c.volume),
    }))
    .filter(b => b.timestamp >= entryTime - ATR_LOOKBACK_MIN * 60_000 && b.timestamp <= windowEnd);
}

/**
 * B73.2: Compute bar-derived ATR from the 14 1-min bars BEFORE entry. This
 * gives a stable per-trade ATR that's consistent with the data resolution the
 * variant replay actually walks. Per Langston cc-inbox #866 Q1: the live ATR
 * (from atrAtOpen) is computed on a different timeframe and produces trigger
 * thresholds 1-2 orders of magnitude above what 1-min bar highs can show —
 * causing every variant trigger check to fail. Using bar-derived ATR makes
 * trigger thresholds firearble at bar resolution → variants actually
 * differentiate. Trade-off: replay ATR ≠ live ATR; the framework answers
 * "what would variant X have done if its THRESHOLDS scaled to bar visibility"
 * not "what would variant X have done in the LIVE world." Acceptable for
 * variant-comparability per cc-inbox #866.
 */
function computeBarDerivedAtr(preEntryBars: OHLCData[]): number {
  if (preEntryBars.length < 2) return 0;
  // True Range over the bars: max(high-low, |high-prevClose|, |low-prevClose|)
  let trSum = 0;
  let trCount = 0;
  for (let i = 1; i < preEntryBars.length; i++) {
    const cur = preEntryBars[i];
    const prev = preEntryBars[i - 1];
    const tr = Math.max(
      cur.high - cur.low,
      Math.abs(cur.high - prev.close),
      Math.abs(cur.low - prev.close),
    );
    trSum += tr;
    trCount++;
  }
  return trCount > 0 ? trSum / trCount : 0;
}

// ─── B-VPNL-WRITER-BOUND P1/P4 — the window the replay actually saw, recorded ─
//
// Langston ruling (a) (1586450620087533682, Step-2 PROCEED 1586452681814446277): no replay is
// refused for a short price history; instead every row records the window, with the label
// clock and the arrival clock in SEPARATE fields (one blended field reproduces the mixture
// that broke the measured tolerance: label-clock gap p50 44 s vs arrival lag p50 950 s).
//   window_end_gap_s       realized exit − label of the last bar the replay used (may be < 0)
//   last_bar_arrival_lag_s that bar's arrived_at − its label (xStock only; see arrival_basis)
//   window_bar_count       bars whose minute lies in [entry minute, exit minute]
//   window_coverage        distinct such minutes ÷ minutes in [entry minute, exit minute]
// The writer cannot know the gap to bars that arrive AFTER it runs (the ~16-minute xStock
// publication lag, #707) — that figure belongs to the replay-timing decision (PM, Kyle T6
// item 52), not to this writer.
export type ArrivalBasis = 'bar_table_latest_arrival' | 'arrived_at_null' | 'arrival_unknown_rest' | 'no_bar' | 'not_fetched';

export interface WindowRecord {
  window_end_gap_s: number | null;
  last_bar_arrival_lag_s: number | null;
  arrival_basis: ArrivalBasis;
  window_bar_count: number | null;
  window_coverage: number | null;
}

/** Pure. `allBars` is the full time-ordered fetch (pre-entry bars included). */
export function computeWindowRecord(
  allBars: ReplayBar[],
  entryTime: number,
  exitTime: number,
  assetClass: AssetClass,
): WindowRecord {
  const replayBars = allBars.filter(b => b.timestamp >= entryTime);
  const last = replayBars.length > 0 ? replayBars[replayBars.length - 1] : undefined;
  const startMin = Math.floor(entryTime / 60_000);
  const endMin = Math.floor(exitTime / 60_000);
  // Reading rule (Langston Step 4 J-4): coverage counts minutes in [floor(entry), floor(exit)] from
  // ALL fetched bars, so the entry-minute bar (label before entryTime) counts here although the
  // replay slice (>= entryTime) excludes it. Coverage can read 1.0 on a window whose first bar the
  // replay never saw — one minute at most. The gap field answers a different question.
  const inWindow = allBars.filter(b => {
    const m = Math.floor(b.timestamp / 60_000);
    return m >= startMin && m <= endMin;
  });
  const minutes = endMin - startMin + 1;
  const covered = new Set(inWindow.map(b => Math.floor(b.timestamp / 60_000))).size;
  let lag: number | null = null;
  let basis: ArrivalBasis;
  if (!last) basis = 'no_bar';
  else if (assetClass !== 'xstock_spot') basis = 'arrival_unknown_rest';
  else if (last.arrivedAtMs == null) basis = 'arrived_at_null';
  else {
    basis = 'bar_table_latest_arrival';
    lag = Math.round((last.arrivedAtMs - last.timestamp) / 1000);
  }
  return {
    window_end_gap_s: last ? Math.round((exitTime - last.timestamp) / 1000) : null,
    last_bar_arrival_lag_s: lag,
    arrival_basis: basis,
    window_bar_count: inWindow.length,
    window_coverage: minutes > 0 ? covered / minutes : null,
  };
}

const WINDOW_NOT_FETCHED: WindowRecord = {
  window_end_gap_s: null, last_bar_arrival_lag_s: null, arrival_basis: 'not_fetched',
  window_bar_count: null, window_coverage: null,
};

// ─── B-VPNL-WRITER-BOUND P3 — nothing reaching the INSERT can overflow a column ─
//
// Before this batch one value ≥ 10^6 in virtual_pnl_pct or baseline_pnl_pct (NUMERIC(10,4))
// raised inside the per-row loop and silently dropped that row and every later sibling of the
// trade (H-4). Now an out-of-range or non-finite value is stored NULL with its raw text in
// metadata and the row's validity raised, so all 12 rows land. A non-positive entry or exit
// price refuses the variant (`non_positive_price`, H-1).
const PNL_COLUMN_LIMIT = 1e6;     // NUMERIC(10,4): |v| < 10^6
const PRICE_COLUMN_LIMIT = 1e12;  // NUMERIC(20,8): |v| < 10^12
const INT4_LIMIT = 2_147_483_647; // virtual_duration_min INT

export interface GuardedRow {
  exitPrice: number | null;
  pnlPct: number | null;
  durationMin: number | null;
  baselinePnlPct: number | null;
  metadata: Record<string, unknown>;
}

/** Pure. Exported for the P3 tests. */
export function guardRow(ctx: Pick<ReplayContext, 'entryPrice' | 'baselinePnlPct' | 'actualExitPrice'>, e: VirtualExit): GuardedRow {
  const meta: Record<string, unknown> = { ...e.metadata };
  const prior = meta.validity as RowValidity | undefined;
  let validity: RowValidity = prior && prior in VALIDITY_RANK ? prior : 'ok';
  const raise = (v: RowValidity) => { if (VALIDITY_RANK[v] > VALIDITY_RANK[validity]) validity = v; };
  const raw: Record<string, string> = {};
  let exitPrice = e.exitPrice;
  let pnlPct = e.pnlPct;
  let durationMin = e.durationMin;

  if (!(ctx.entryPrice > 0) || (exitPrice != null && !(exitPrice > 0))) {
    if (exitPrice != null) raw.virtual_exit_price = String(exitPrice);
    if (pnlPct != null) raw.virtual_pnl_pct = String(pnlPct);
    exitPrice = null;
    pnlPct = null;
    raise('non_positive_price');
  }
  if (exitPrice != null && !(Math.abs(exitPrice) < PRICE_COLUMN_LIMIT)) {
    raw.virtual_exit_price = String(exitPrice); exitPrice = null; raise('exceeds_column_range');
  }
  if (pnlPct != null && !(Math.abs(pnlPct) < PNL_COLUMN_LIMIT)) {
    raw.virtual_pnl_pct = String(pnlPct); pnlPct = null; raise('exceeds_column_range');
  }
  if (durationMin != null && !(Number.isInteger(durationMin) && Math.abs(durationMin) <= INT4_LIMIT)) {
    raw.virtual_duration_min = String(durationMin); durationMin = null; raise('exceeds_column_range');
  }
  let baselinePnlPct: number | null = ctx.baselinePnlPct ?? null;
  // F-2b: a non-positive realized exit already nulls A's own row above; the siblings must not
  // publish a difference against that same baseline.
  if (baselinePnlPct != null && (!(ctx.entryPrice > 0) || !(ctx.actualExitPrice > 0))) {
    meta.baseline_refusal = { code: 'non_positive_price', raw: String(baselinePnlPct) };
    baselinePnlPct = null;
  }
  if (baselinePnlPct != null && !(Math.abs(baselinePnlPct) < PNL_COLUMN_LIMIT)) {
    meta.baseline_refusal = { code: 'exceeds_column_range', raw: String(baselinePnlPct) };
    baselinePnlPct = null;
  }
  if (Object.keys(raw).length > 0) meta.refused_raw_values = raw;
  meta.validity = validity;
  return { exitPrice, pnlPct, durationMin, baselinePnlPct, metadata: meta };
}

/**
 * P8: the rows written when the config is refused. Variant A copies the realized exit (it needs
 * no config); the 11 replayed variants carry NULL P&L, `INSUFFICIENT_DATA` and the reason.
 */
export function buildConfigRefusedExits(
  ctx: ReplayContext,
  refusal: Extract<ReplayConfigResult, { kind: 'refused' }>,
): VirtualExit[] {
  const ids = Object.keys(VARIANT_NAMES) as VariantId[];
  return ids.map(id => id === 'A'
    ? {
        variantId: id, variantName: VARIANT_NAMES[id],
        exitPrice: ctx.actualExitPrice, exitReason: ctx.actualExitReason, exitTime: ctx.actualExitTime,
        pnlPct: ctx.baselinePnlPct,
        durationMin: Math.round((ctx.actualExitTime - ctx.entryTime) / 60_000),
        metadata: {
          source: 'realized_truth', atr_live: ctx.atr, atr_bar_derived: null, atr_used_for_triggers: null,
          atr_branch: null, ...WINDOW_NOT_FETCHED, validity: 'ok',
        },
      }
    : {
        variantId: id, variantName: VARIANT_NAMES[id],
        exitPrice: null, exitReason: 'INSUFFICIENT_DATA', exitTime: null, pnlPct: null, durationMin: null,
        metadata: {
          reason: 'config_refused', config_refused_keys: refusal.keys, config_refused_detail: refusal.detail,
          ...WINDOW_NOT_FETCHED, validity: refusal.validity,
        },
      });
}

/**
 * B-XSTOCK-CALIB F-NOW (2026-06-01): resolve the parent trade's calibration_state
 * from vts_open_trades by the ORIGINAL open id (= originalSignalId), NOT the
 * exit-time-rebuilt trade_id (vts-service.ts:953). Returns null when:
 *   - vtsOpenTradeId is undefined (paper-sourced replay — VTS-only), OR
 *   - the parent row is missing/GC'd, OR
 *   - the lookup throws.
 * null → the alternates row stays untagged → INCLUDED by the aggregator (only the
 * pre-calibration cohort is ever excluded). Exported so the resolved value is
 * directly assertable (Langston Q2 req 3 — prove the value lands, not just SQL).
 */
export async function resolveCalibrationState(
  vtsOpenTradeId: string | undefined,
): Promise<string | null> {
  if (!vtsOpenTradeId) return null;
  try {
    const cr: any = await db.execute(sql`
      SELECT calibration_state FROM vts_open_trades WHERE id = ${vtsOpenTradeId} LIMIT 1
    `);
    const crRows: any[] = cr.rows ?? cr;
    return crRows?.[0]?.calibration_state ?? null;
  } catch (err) {
    console.warn(
      `[B73][exit-replay] calibration_state lookup failed for vtsOpenTradeId=${vtsOpenTradeId}:`,
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}

/**
 * Persist 12 variant exits to exit_strategy_alternates.
 * Uses ON CONFLICT DO NOTHING so re-replay (e.g., bug fix) doesn't duplicate.
 * Exported for B-TRADE-RECORD-JOINABILITY P5(a) (row 114): the test drives this function itself, not a copy.
 */
export async function persistExits(
  ctx: ReplayContext,
  exits: VirtualExit[],
): Promise<void> {
  // B-VPNL-WRITER-BOUND P3: every value is guarded before it can reach the INSERT, so one
  // out-of-range number can no longer raise inside the loop and drop its siblings.
  const rows = exits.map(e => {
    const g = guardRow(ctx, e);
    return {
    trade_id: ctx.tradeId,
    trade_source: ctx.tradeSource,
    variant_id: e.variantId,
    variant_name: e.variantName,
    virtual_exit_price: g.exitPrice,
    virtual_exit_reason: e.exitReason,
    virtual_exit_time: e.exitTime ? new Date(e.exitTime) : null,
    virtual_pnl_pct: g.pnlPct,
    virtual_duration_min: g.durationMin,
    baseline_pnl_pct: g.baselinePnlPct,
    regime: ctx.regime,
    strategy: ctx.strategy,
    metadata: g.metadata,
    // B-TRADE-RECORD-JOINABILITY (row 114, #617): the open trade's id; NULL for a paper replay.
    parent_open_trade_id: ctx.vtsOpenTradeId ?? null,
    };
  });

  // B-XSTOCK-CALIB F-NOW (2026-06-01): resolve the parent trade's calibration_state
  // ONCE per close (Langston Q2 micro-opt — not one sub-select per variant row)
  // and stamp it on all 12 alternates rows. See resolveCalibrationState() above
  // for the null semantics and the originalSignalId-vs-trade_id linkage.
  const calibrationState = await resolveCalibrationState(ctx.vtsOpenTradeId);

  // Drizzle-style raw SQL — keep it simple given limited ORM mapping for the new table
  for (const r of rows) {
    await db.execute(sql`
      INSERT INTO exit_strategy_alternates
        (trade_id, trade_source, variant_id, variant_name,
         virtual_exit_price, virtual_exit_reason, virtual_exit_time,
         virtual_pnl_pct, virtual_duration_min, baseline_pnl_pct,
         regime, strategy, metadata,
         exchange, asset_class, calibration_state, parent_open_trade_id, writer_boot_id)
      VALUES
        (${r.trade_id}, ${r.trade_source}, ${r.variant_id}, ${r.variant_name},
         ${r.virtual_exit_price}, ${r.virtual_exit_reason}, ${r.virtual_exit_time},
         ${r.virtual_pnl_pct}, ${r.virtual_duration_min}, ${r.baseline_pnl_pct},
         ${r.regime}, ${r.strategy}, ${JSON.stringify(r.metadata)}::jsonb,
         'kraken', ${ctx.assetClass}, ${calibrationState}, ${r.parent_open_trade_id}, ${writerBootId}::uuid)
      ON CONFLICT (trade_id, variant_id) DO NOTHING
    `);
  }
}

/**
 * Public entrypoint. Fire-and-forget — caller should NOT await this.
 * Logs errors via [B73][exit-replay] tag.
 */
export async function replayAndPersist(ctx: ReplayContext): Promise<void> {
  if (ctx.originalStopPrice == null) {
    console.log(`[B73][exit-replay] skip ${ctx.symbol} ${ctx.tradeId}: no originalStopPrice`);
    return;
  }
  const cfg = await loadReplayConfig();
  if (cfg.kind === 'disabled') {
    return; // b73_replay_enabled explicitly false — the stated off switch (P8)
  }
  if (!ctx.atr || ctx.atr <= 0) {
    console.log(`[B73][exit-replay] skip ${ctx.symbol} ${ctx.tradeId}: no ATR`);
    return;
  }
  if (cfg.kind === 'refused') {
    // P8: an unreadable or non-numeric config writes the trade with the reason, never silence.
    try {
      await persistExits(ctx, buildConfigRefusedExits(ctx, cfg));
    } catch (err) {
      console.error(
        `[B73][exit-replay] persist failed for ${ctx.symbol} ${ctx.tradeId}:`,
        err instanceof Error ? err.message : err,
      );
    }
    return;
  }
  const config = cfg.config;

  const allBars = await fetchOhlcForReplay(
    ctx.symbol,
    ctx.entryTime,
    ctx.exitTime,
    config.maxHoldMs,
    3_600_000, // back-compat; ignored — window is entry-anchored now
    ctx.assetClass, // BATCH_82 (2026-05-14): `??` fallback dropped — assetClass is non-nullable on ReplayContext
  );
  if (allBars.length === 0) {
    // P4 (r0.4): a fetch that returns no bars at all still writes no rows — logged, not silent.
    // Whether it should instead write A plus 11 rows marked `incomplete_bar_window` was put to
    // Langston at Step 2 and is not changed here.
    console.warn(`[B73][exit-replay] no OHLC bars for ${ctx.symbol} ${ctx.tradeId}`);
    return;
  }
  const windowRecord = computeWindowRecord(allBars, ctx.entryTime, ctx.actualExitTime, ctx.assetClass);

  // B73.2 (2026-04-30, Langston cc-inbox #866): split pre-entry slice for
  // bar-derived ATR vs replay slice for variant simulation.
  const preEntryBars = allBars.filter(b => b.timestamp < ctx.entryTime);
  const replayBars = allBars.filter(b => b.timestamp >= ctx.entryTime);
  const atrBarDerived = computeBarDerivedAtr(preEntryBars);
  const atrBranch: 'bar_derived' | 'live_fallback' = atrBarDerived > 0 ? 'bar_derived' : 'live_fallback';

  const inputs: ReplayInputs = {
    side: ctx.side,
    entryPrice: ctx.entryPrice,
    entryTime: ctx.entryTime,
    target: ctx.target,
    originalStopPrice: ctx.originalStopPrice,
    // B73.2 (2026-04-30): variant trigger thresholds use bar-derived ATR for
    // internal comparability. Live `atr` (from atrAtOpen) is preserved in
    // metadata for validation. Per Langston cc-inbox #866 Q1.
    atr: atrBarDerived > 0 ? atrBarDerived : ctx.atr,
    volatility: ctx.volatility,
    ohlcBars: replayBars,
    config,
    actualExitPrice: ctx.actualExitPrice,
    actualExitTime: ctx.actualExitTime,
    actualExitReason: ctx.actualExitReason,
    actualPnlPct: ctx.baselinePnlPct,
    // B73.2: ATR validation metadata — both values logged on every variant row
    // so post-hoc analysis can quantify the live↔bar ATR divergence.
    atrLive: ctx.atr,
    atrBarDerived,
    atrBranch,
  };

  // P2 recorder on every fired row; P1/P4 window fields and the base validity on every row.
  // No bar from entry onward (all 12 INSUFFICIENT_DATA) is the one unambiguous incomplete
  // window, now countable; everything else is `ok` until P3 guards it at persist time.
  const baseValidity: RowValidity = replayBars.length === 0 ? 'incomplete_bar_window' : 'ok';
  const exits = attachSpikeDistances(replayAllVariants(inputs), allBars, ctx.entryPrice)
    .map(e => ({ ...e, metadata: { ...e.metadata, ...windowRecord, validity: baseValidity } }));

  try {
    await persistExits(ctx, exits);
    const winners = exits
      .filter(e => e.exitReason === 'TP_target_hit')
      .map(e => e.variantId);
    console.log(
      `[B73][exit-replay] ${ctx.symbol} ${ctx.tradeId} regime=${ctx.regime} ` +
      `bars=${replayBars.length} TP_variants=[${winners.join(',')}]`,
    );
  } catch (err) {
    console.error(
      `[B73][exit-replay] persist failed for ${ctx.symbol} ${ctx.tradeId}:`,
      err instanceof Error ? err.message : err,
    );
  }
}
