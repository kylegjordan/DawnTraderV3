/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Factor replay core — scores each VTS learning record against ITS OWN trade
 * (B-VTS-REPLAY-GAPS, #1265, 2026-12-13; supersedes the B-NEW-33 time-window matcher)
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * A VTS learning record (`regime_factor_alternates`, `source_type = 'vts_trade'`) is
 * written when a VTS trade opens, and carries that trade's identity in `vts_trade_id`.
 * This module matches the record to the trade BY IDENTITY and scores it with that
 * trade's real result. Shared by the nightly cron (`server/scripts/replay-ablation.ts`),
 * the one-off re-score (`server/scripts/replay-rescore.ts`) and the factor backtest
 * (`scripts/b-new-33-factor-backtest.ts`), so the three cannot drift.
 *
 * WHAT IT REPLACED, and why (pre-audit `B_VTS_REPLAY_GAPS_PRE_AUDIT.md` §3, F1-F4):
 *   - The old matcher paired a record with any closed trade of the same
 *     (class, symbol, strategy) within ±5 minutes of `evaluated_at`. It never read
 *     `vts_trade_id`, so a record could be scored with a neighbour's trade.
 *   - A record whose trade was still OPEN was stamped `unreplayable_real_rejected`
 *     (terminal) — the open state was never read, so the record was lost for good.
 *   - A matched trade with no result on the DB row was scored `?? 0`, i.e. a
 *     breakeven that never happened (the DB row carries no P&L).
 *
 * IDENTITY (P-1.2) — `findTradeByIdentity`:
 *   - `vsig_p10_<ms>_…` (crypto records emitted before P-1.1): the trade with the same
 *     (class, symbol, strategy) whose id ends in a millisecond stamp in [ms-5000, ms].
 *     One candidate = a match; none = no trade; more than one = ambiguous.
 *   - any other id (xStock `vts_xstock_spot_…`, crypto after P-1.1): the trade whose
 *     `vts_open_trades.id` equals it, and whose class matches the record's.
 *   - Persistence always precedes the emit (crypto `vts-runner.ts` insertOpenTrade is
 *     awaited and a failure returns before the emit; xStock `registerOpenVtsTrade`
 *     returns null on a failed persist and the emit sits inside `if (tradeId)`), so a
 *     record with no trade genuinely has none — no grace period is needed.
 *   - Shadow trades are excluded through the one shared predicate
 *     `VTS_OPEN_TRADES_EXCLUDE_SHADOW` (reorg-B4).
 *
 * RESULT PRECEDENCE (P-2.1) — each arm tests its own condition, none is reached by
 * fall-through:
 *   1. trade still open                               → stays pending
 *   2. trade-file `netProfit` (a FRACTION), finite, not never-filled → source `file`
 *   3. exactly one hot `exit_decision_archive` row with `pnl_pct` (PERCENT) → /100,
 *      source `archive_hot`
 *   4. exactly one hot row with `pnl_pct` NULL        → `unreplayable_closed_unpriced`
 *      (its `exit_reason` kept — a max-hold close nobody could price)
 *   5. trade file says never filled                   → `unreplayable_never_filled`
 *   6. otherwise                                      → `unreplayable_result_unavailable`
 *   The DB row is used for identity and open state only — it carries no P&L.
 *
 * Every written outcome carries `pnl_fraction` (never `pnl_usd` — it was always a
 * fraction) and the raw value with its unit, so a reader can re-derive the scaling.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { db } from '../db.js';
import { sql, type SQL } from 'drizzle-orm';
import { VTS_OPEN_TRADES_EXCLUDE_SHADOW } from './vts-trade-persistence.js';

/** Trade files — the same directory `vts-service.ts` writes. Filed by CLOSE date. */
export const VTS_LOGS_DIR = path.join(process.cwd(), 'logs', 'virtual_trades');

/** The labels that end a record's replay. Anything else leaves the record pending. */
export const VTS_REPLAY_TERMINAL_LABELS = [
  'admitted_won',
  'admitted_lost',
  'admitted_breakeven',
  'unreplayable_no_trade',
  'unreplayable_never_filled',
  'unreplayable_closed_unpriced',
  'unreplayable_result_unavailable',
] as const;
export type VtsReplayTerminalLabel = typeof VTS_REPLAY_TERMINAL_LABELS[number];

/** Same-instrument key: one instrument = (symbol, asset class) (#1024), plus strategy. */
export function tradeIndexKey(assetClass: string, symbol: string, strategy: string): string {
  return `${assetClass}|${symbol}|${strategy}`;
}

/** The millisecond stamp a crypto VTS trade id ends in (`vts_<SYM>_<strategy>_<ms>`), or null. */
export function tradeIdMs(id: string): number | null {
  const m = /_([0-9]+)$/.exec(id);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isSafeInteger(n) ? n : null;
}

/** The millisecond stamp in a `vsig_p10_<ms>_…` record id, or null for any other form. */
export function vsigMs(vtsTradeId: string): number | null {
  if (!vtsTradeId.startsWith('vsig_p10_')) return null;
  const part = vtsTradeId.split('_')[2];
  if (!part || !/^[0-9]+$/.test(part)) return null;
  const n = Number(part);
  return Number.isSafeInteger(n) ? n : null;
}

// ────────────────────────────────────────────────────────────────────────────
// Trade identity index — vts_open_trades, open AND closed, shadow excluded
// ────────────────────────────────────────────────────────────────────────────

export interface IdentityTrade {
  id: string;
  symbol: string;
  strategy: string | null;
  assetClass: string;
  closed: boolean;
  openedAtMs: number;
  closedAtMs: number | null;
  idMs: number | null;
}

export interface TradeIdentityIndex {
  byId: Map<string, IdentityTrade>;
  /** tradeIndexKey → trades whose id carries a ms stamp, sorted by that stamp. */
  byKey: Map<string, IdentityTrade[]>;
}

export function buildTradeIdentityIndex(trades: IdentityTrade[]): TradeIdentityIndex {
  const byId = new Map<string, IdentityTrade>();
  const byKey = new Map<string, IdentityTrade[]>();
  for (const t of trades) {
    byId.set(t.id, t);
    if (t.idMs === null || !t.strategy) continue;
    const key = tradeIndexKey(t.assetClass, t.symbol, t.strategy);
    const list = byKey.get(key) ?? [];
    list.push(t);
    byKey.set(key, list);
  }
  for (const list of byKey.values()) list.sort((a, b) => (a.idMs as number) - (b.idMs as number));
  return { byId, byKey };
}

/**
 * Load every non-shadow VTS trade opened at or after `since`, open or closed.
 * `since` must reach back past the oldest record being scored: a record is written
 * when its trade opens, so the trade's `opened_at` is at or before the record's
 * `evaluated_at`. Callers pass the oldest pending `evaluated_at` minus a margin.
 * Retention on `vts_open_trades` is 365 days, so no matched trade has aged out.
 */
export async function loadTradeIdentityIndex(since: Date): Promise<TradeIdentityIndex> {
  const result: any = await db.execute(sql`
    SELECT id, symbol, strategy, asset_class, closed, opened_at, closed_at
    FROM vts_open_trades
    WHERE opened_at >= ${since.toISOString()}::timestamptz
      AND ${VTS_OPEN_TRADES_EXCLUDE_SHADOW}
  `);
  const rows: any[] = result?.rows ?? result;
  const trades: IdentityTrade[] = [];
  for (const row of rows) {
    // `vts_open_trades.asset_class` is NOT NULL (2026-05-10-b79-0g-vts-open-trades.sql:27); a classless
    // row is skipped, never guessed — the same fence as before.
    if (!row.asset_class) continue;
    trades.push({
      id: String(row.id),
      symbol: row.symbol,
      strategy: row.strategy ?? null,
      assetClass: row.asset_class,
      closed: row.closed === true,
      openedAtMs: new Date(row.opened_at).getTime(),
      closedAtMs: row.closed_at ? new Date(row.closed_at).getTime() : null,
      idMs: tradeIdMs(String(row.id)),
    });
  }
  return buildTradeIdentityIndex(trades);
}

export interface PendingVtsRow {
  id: number;
  asset_class: string;
  pair_symbol: string;
  strategy: string | null;
  evaluated_at: string | Date;
  vts_trade_id: string | null;
}

export type IdentityMatch =
  | { state: 'open' | 'closed'; trade: IdentityTrade; matchKind: 'id' | 'time_key' }
  | { state: 'none'; matchKind: 'id' | 'time_key' | null; reason: string }
  | { state: 'ambiguous'; matchKind: 'id' | 'time_key' | null; reason: string; candidates: string[] };

/** The window a `vsig_p10_` record's trade id stamp falls in, measured in the audit join (b1_join.sql). */
export const VSIG_TIME_KEY_WINDOW_MS = 5000;

export function findTradeByIdentity(index: TradeIdentityIndex, row: PendingVtsRow): IdentityMatch {
  const vid = row.vts_trade_id;
  if (!vid) return { state: 'none', matchKind: null, reason: 'record_has_no_vts_trade_id' };

  const vms = vsigMs(vid);
  if (vms !== null) {
    if (!row.strategy) return { state: 'none', matchKind: 'time_key', reason: 'record_has_no_strategy' };
    const list = index.byKey.get(tradeIndexKey(row.asset_class, row.pair_symbol, row.strategy)) ?? [];
    const hits = list.filter((t) => (t.idMs as number) >= vms - VSIG_TIME_KEY_WINDOW_MS && (t.idMs as number) <= vms);
    if (hits.length === 0) return { state: 'none', matchKind: 'time_key', reason: 'no_trade_in_time_key_window' };
    if (hits.length > 1) {
      return { state: 'ambiguous', matchKind: 'time_key', reason: 'several_trades_in_time_key_window', candidates: hits.map((t) => t.id) };
    }
    return { state: hits[0].closed ? 'closed' : 'open', trade: hits[0], matchKind: 'time_key' };
  }

  // Any other `vsig_` form has no time key and is not a trade id — never guess: hold it and alert.
  if (vid.startsWith('vsig_')) {
    return { state: 'ambiguous', matchKind: null, reason: 'unrecognised_vsig_form', candidates: [] };
  }

  const t = index.byId.get(vid);
  if (!t) return { state: 'none', matchKind: 'id', reason: 'no_trade_with_this_id' };
  if (t.assetClass !== row.asset_class || t.symbol !== row.pair_symbol) {
    return { state: 'ambiguous', matchKind: 'id', reason: 'trade_identity_disagrees_with_record', candidates: [t.id] };
  }
  return { state: t.closed ? 'closed' : 'open', trade: t, matchKind: 'id' };
}

// ────────────────────────────────────────────────────────────────────────────
// Trade-file results — keyed on every id a record can carry
// ────────────────────────────────────────────────────────────────────────────

export interface FileResult {
  kind: 'net_profit' | 'never_filled' | 'no_result';
  netProfit: number | null;
  /** Two records for one key carried different net results. The file arm is then not used. */
  conflict: boolean;
  fileRecordId: string | null;
  fileSignalId: string | null;
  exitReason: string | null;
  tradeMode: string | null;
  ladderRungsHit: number | null;
  regime: string | null;
  strategy: string | null;
  phase: string | null;
  phaseAgeSeconds: number | null;
  regimeConfidenceModulated: number | null;
  macroModifierValue: number | null;
}

export type FileResultIndex = Map<string, FileResult>;

const FILE_KIND_RANK: Record<FileResult['kind'], number> = { net_profit: 2, never_filled: 1, no_result: 0 };

function finiteOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** Fold one trade-file record into the index. Exported for the tests. */
export function addFileRecord(index: FileResultIndex, t: any): void {
  if (!t || typeof t !== 'object') return;
  if (t.mtTwin === true) return; // the MT comparison twin is never the record's trade
  const np = finiteOrNull(t.netProfit);
  const kind: FileResult['kind'] = np !== null && t.neverFilled !== true ? 'net_profit' : t.neverFilled === true ? 'never_filled' : 'no_result';
  const entry: FileResult = {
    kind,
    netProfit: kind === 'net_profit' ? np : null,
    conflict: false,
    fileRecordId: typeof t.id === 'string' ? t.id : null,
    fileSignalId: typeof t.signal?.id === 'string' ? t.signal.id : null,
    exitReason: t.exitReason ?? t.resultType ?? null,
    tradeMode: t.tradeMode ?? null,
    ladderRungsHit: finiteOrNull(t.ladderRungsHit),
    regime: t.regime ?? null,
    strategy: t.strategy ?? null,
    phase: t.phase ?? null,
    phaseAgeSeconds: finiteOrNull(t.phaseAgeSeconds),
    regimeConfidenceModulated: finiteOrNull(t.regimeConfidenceModulated),
    macroModifierValue: finiteOrNull(t.macroModifierValue),
  };
  const keys = new Set<string>();
  for (const k of [t.id, t.originalTradeId, t.signal?.id]) if (typeof k === 'string' && k) keys.add(k);
  for (const k of keys) {
    const prev = index.get(k);
    if (!prev || FILE_KIND_RANK[kind] > FILE_KIND_RANK[prev.kind]) {
      index.set(k, { ...entry });
    } else if (kind === 'net_profit' && prev.kind === 'net_profit' && prev.netProfit !== entry.netProfit) {
      prev.conflict = true;
    }
  }
}

/**
 * Read the trade files from the date of `since` onward (files are named by close date,
 * and a trade closes after the record it opened with). `.bak` copies are skipped.
 */
export async function loadFileResultIndex(since: Date, dir: string = VTS_LOGS_DIR): Promise<{ index: FileResultIndex; filesRead: number; filesUnreadable: string[] }> {
  const index: FileResultIndex = new Map();
  const sinceDay = since.toISOString().slice(0, 10);
  const files = (await fs.readdir(dir)).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f) && f.slice(0, 10) >= sinceDay).sort();
  const filesUnreadable: string[] = [];
  for (const f of files) {
    let arr: unknown;
    try {
      arr = JSON.parse(await fs.readFile(path.join(dir, f), 'utf-8'));
    } catch {
      filesUnreadable.push(f);
      continue;
    }
    if (!Array.isArray(arr)) { filesUnreadable.push(f); continue; }
    for (const t of arr) addFileRecord(index, t);
  }
  return { index, filesRead: files.length - filesUnreadable.length, filesUnreadable };
}

// ────────────────────────────────────────────────────────────────────────────
// Hot exit archive — exit_decision_archive (pnl_pct is PERCENT)
// ────────────────────────────────────────────────────────────────────────────

export interface HotArchiveResult {
  rows: number;
  pnlPct: number | null;
  exitReason: string | null;
}

export async function loadHotArchiveResults(tradeIds: string[]): Promise<Map<string, HotArchiveResult>> {
  const out = new Map<string, HotArchiveResult>();
  const ids = [...new Set(tradeIds)];
  for (let i = 0; i < ids.length; i += 1000) {
    const chunk = ids.slice(i, i + 1000);
    // ⛔ An IN list built with `sql.join`, never `= ANY(${ids})`: Drizzle binds no JS array (#167).
    const inList: SQL = sql.join(chunk.map((id) => sql`${id}`), sql`, `);
    const result: any = await db.execute(sql`
      SELECT trade_id, pnl_pct, exit_reason
      FROM exit_decision_archive
      WHERE source = 'vts-runner' AND mode = 'vts' AND trade_id IN (${inList})
    `);
    const rows: any[] = result?.rows ?? result;
    for (const r of rows) {
      const prev = out.get(r.trade_id);
      const pct = r.pnl_pct === null || r.pnl_pct === undefined ? null : Number(r.pnl_pct);
      if (prev) { prev.rows += 1; continue; }
      out.set(r.trade_id, { rows: 1, pnlPct: pct !== null && Number.isFinite(pct) ? pct : null, exitReason: r.exit_reason ?? null });
    }
  }
  return out;
}

// ────────────────────────────────────────────────────────────────────────────
// Scoring
// ────────────────────────────────────────────────────────────────────────────

/**
 * Win / loss / breakeven on a FRACTIONAL return (0.005 = 0.5 %). ≥ +0.5 % wins,
 * ≤ −0.5 % loses, between is breakeven (B67.4 threshold, unchanged).
 */
export function classifyTradeOutcome(pnlFraction: number): 'admitted_won' | 'admitted_lost' | 'admitted_breakeven' {
  if (pnlFraction >= 0.005) return 'admitted_won';
  if (pnlFraction <= -0.005) return 'admitted_lost';
  return 'admitted_breakeven';
}

export type ReplayDecision =
  | { kind: 'write'; outcome: Record<string, unknown> & { outcome: VtsReplayTerminalLabel } }
  | { kind: 'pending'; reason: 'trade_open' | 'trade_open_past_bound' | 'ambiguous'; detail: string; matchedTradeId: string | null };

export interface ReplayContext {
  identity: TradeIdentityIndex;
  files: FileResultIndex;
  hot: Map<string, HotArchiveResult>;
  nowMs: number;
  /** `ablation_framework.b67_0_open_trade_wait_days` — a record whose trade is still open after this long alerts. */
  openTradeWaitDays: number;
}

function baseOutcome(row: PendingVtsRow, match: IdentityMatch, scoredAt: string): Record<string, unknown> {
  return {
    vts_trade_id: row.vts_trade_id,
    matched_trade_id: match.state === 'open' || match.state === 'closed' ? match.trade.id : null,
    match_kind: match.matchKind,
    notes: 'pre_b67_5_both_admit',
    scored_by: 'b_vts_replay_gaps',
    scored_at: scoredAt,
  };
}

function fileFields(f: FileResult | undefined): Record<string, unknown> {
  return {
    file_record_id: f?.fileRecordId ?? null,
    file_signal_id: f?.fileSignalId ?? null,
    trade_mode: f?.tradeMode ?? null,
    ladder_rungs_hit: f?.ladderRungsHit ?? null,
    regime_at_entry: f?.regime ?? null,
    strategy_at_entry: f?.strategy ?? null,
    phase_at_entry: f?.phase ?? null,
    phase_age_seconds_at_entry: f?.phaseAgeSeconds ?? null,
    regime_confidence_modulated_at_entry: f?.regimeConfidenceModulated ?? null,
    macro_modifier_at_entry: f?.macroModifierValue ?? null,
  };
}

/** The trade ids whose hot-archive row the precedence may need (closed, no usable file result). */
export function hotLookupCandidates(rows: PendingVtsRow[], identity: TradeIdentityIndex, files: FileResultIndex): string[] {
  const ids: string[] = [];
  for (const row of rows) {
    const m = findTradeByIdentity(identity, row);
    if (m.state !== 'closed') continue;
    const f = files.get(m.trade.id);
    if (f && f.kind === 'net_profit' && !f.conflict) continue;
    ids.push(m.trade.id);
  }
  return ids;
}

export function decideReplayOutcome(row: PendingVtsRow, ctx: ReplayContext, scoredAt: string = new Date(ctx.nowMs).toISOString()): ReplayDecision {
  const match = findTradeByIdentity(ctx.identity, row);

  if (match.state === 'ambiguous') {
    return { kind: 'pending', reason: 'ambiguous', detail: `${match.reason}${match.candidates.length ? `: ${match.candidates.join(',')}` : ''}`, matchedTradeId: null };
  }
  if (match.state === 'none') {
    return { kind: 'write', outcome: { ...baseOutcome(row, match, scoredAt), outcome: 'unreplayable_no_trade', no_trade_reason: match.reason, pnl_fraction: null, pnl_raw: null, pnl_raw_unit: null, source: null, exit_reason: null, ...fileFields(undefined) } };
  }
  if (match.state === 'open') {
    const ageMs = ctx.nowMs - new Date(row.evaluated_at).getTime();
    const past = ageMs > ctx.openTradeWaitDays * 86_400_000;
    return { kind: 'pending', reason: past ? 'trade_open_past_bound' : 'trade_open', detail: `trade ${match.trade.id} open; record age ${Math.round(ageMs / 3_600_000)}h`, matchedTradeId: match.trade.id };
  }

  // Closed — the precedence, each arm on its own condition.
  const tradeId = match.trade.id;
  const f = ctx.files.get(tradeId);
  const h = ctx.hot.get(tradeId);
  const base = baseOutcome(row, match, scoredAt);

  if (f && f.kind === 'net_profit' && !f.conflict && f.netProfit !== null) {
    return { kind: 'write', outcome: { ...base, outcome: classifyTradeOutcome(f.netProfit), pnl_fraction: f.netProfit, pnl_raw: f.netProfit, pnl_raw_unit: 'fraction', source: 'file', exit_reason: f.exitReason, ...fileFields(f) } };
  }
  if (h && h.rows === 1 && h.pnlPct !== null) {
    const fraction = h.pnlPct / 100;
    return { kind: 'write', outcome: { ...base, outcome: classifyTradeOutcome(fraction), pnl_fraction: fraction, pnl_raw: h.pnlPct, pnl_raw_unit: 'percent', source: 'archive_hot', exit_reason: h.exitReason, ...fileFields(f) } };
  }
  if (h && h.rows === 1 && h.pnlPct === null) {
    return { kind: 'write', outcome: { ...base, outcome: 'unreplayable_closed_unpriced', pnl_fraction: null, pnl_raw: null, pnl_raw_unit: null, source: 'archive_hot', exit_reason: h.exitReason, ...fileFields(f) } };
  }
  if (f && f.kind === 'never_filled') {
    return { kind: 'write', outcome: { ...base, outcome: 'unreplayable_never_filled', pnl_fraction: null, pnl_raw: null, pnl_raw_unit: null, source: 'file', exit_reason: f.exitReason, ...fileFields(f) } };
  }
  const why = h && h.rows > 1 ? `hot_archive_has_${h.rows}_rows` : f?.conflict ? 'trade_files_disagree' : 'absent_from_files_and_hot_archive';
  return { kind: 'write', outcome: { ...base, outcome: 'unreplayable_result_unavailable', unavailable_reason: why, pnl_fraction: null, pnl_raw: null, pnl_raw_unit: null, source: null, exit_reason: h?.exitReason ?? f?.exitReason ?? null, ...fileFields(f) } };
}

export interface ReplayRunCounts {
  byLabel: Record<string, number>;
  pending: { trade_open: number; trade_open_past_bound: number; ambiguous: number };
  bySource: Record<string, number>;
  /** asset class -> label (or `pending:<reason>`) -> count. */
  byClass: Record<string, Record<string, number>>;
}

export function emptyReplayCounts(): ReplayRunCounts {
  return { byLabel: {}, pending: { trade_open: 0, trade_open_past_bound: 0, ambiguous: 0 }, bySource: {}, byClass: {} };
}

export function tallyDecision(counts: ReplayRunCounts, d: ReplayDecision, assetClass: string): void {
  const perClass = (counts.byClass[assetClass] ??= {});
  if (d.kind === 'pending') {
    counts.pending[d.reason] += 1;
    perClass[`pending:${d.reason}`] = (perClass[`pending:${d.reason}`] ?? 0) + 1;
    return;
  }
  const label = d.outcome.outcome;
  perClass[label] = (perClass[label] ?? 0) + 1;
  counts.byLabel[label] = (counts.byLabel[label] ?? 0) + 1;
  const src = String(d.outcome.source ?? 'none');
  counts.bySource[src] = (counts.bySource[src] ?? 0) + 1;
}

/** One day before the oldest record — the trade opened at or before its record (persist precedes emit). */
export const IDENTITY_SINCE_MARGIN_MS = 86_400_000;

/**
 * Build the whole context for a set of rows: the identity index from the oldest row's
 * `evaluated_at` minus a day, the trade files from that date, and the hot-archive rows
 * the precedence can need.
 */
export async function loadReplayContext(rows: PendingVtsRow[], opts: { nowMs: number; openTradeWaitDays: number; logsDir?: string }): Promise<ReplayContext & { filesRead: number; filesUnreadable: string[] }> {
  const oldestMs = rows.reduce((m, r) => Math.min(m, new Date(r.evaluated_at).getTime()), opts.nowMs);
  const since = new Date(oldestMs - IDENTITY_SINCE_MARGIN_MS);
  const identity = await loadTradeIdentityIndex(since);
  const { index: files, filesRead, filesUnreadable } = await loadFileResultIndex(since, opts.logsDir);
  const hot = await loadHotArchiveResults(hotLookupCandidates(rows, identity, files));
  return { identity, files, hot, nowMs: opts.nowMs, openTradeWaitDays: opts.openTradeWaitDays, filesRead, filesUnreadable };
}

// ────────────────────────────────────────────────────────────────────────────
// Drain — the one loop every writer runs (cron, re-score dry-run counts, backtest)
// ────────────────────────────────────────────────────────────────────────────

export interface PendingSample { rowId: number; vtsTradeId: string | null; detail: string }

export interface VtsDrainResult {
  /** Pending rows read, every batch. */
  selected: number;
  /** Rows whose outcome was written (0 on a dry run). */
  written: number;
  /** A write that matched no still-pending row — someone else stamped it first. Must be 0 under the lock. */
  writeMissed: number;
  counts: ReplayRunCounts;
  /** Up to 20 of each held-pending reason, for the alert body. */
  samples: { trade_open_past_bound: PendingSample[]; ambiguous: PendingSample[] };
  filesRead: number;
  filesUnreadable: string[];
}

export const VTS_DRAIN_BATCH_SIZE = 5000;
const SAMPLE_CAP = 20;

/**
 * Read every pending VTS record oldest-first and decide each one. Pagination is a keyset on
 * (evaluated_at, id), not an OFFSET or a bare LIMIT: a record held pending (trade still open,
 * ambiguous) is passed over by the cursor, so held records can never starve the queue behind
 * them. `dryRun` decides and counts but writes nothing. The caller holds the replay lock.
 */
export async function drainPendingVtsRows(opts: {
  nowMs: number;
  openTradeWaitDays: number;
  dryRun: boolean;
  batchSize?: number;
  logsDir?: string;
}): Promise<VtsDrainResult> {
  const batchSize = opts.batchSize ?? VTS_DRAIN_BATCH_SIZE;
  const res: VtsDrainResult = {
    selected: 0, written: 0, writeMissed: 0, counts: emptyReplayCounts(),
    samples: { trade_open_past_bound: [], ambiguous: [] }, filesRead: 0, filesUnreadable: [],
  };
  let cursor: { at: string; id: number } | null = null;
  for (;;) {
    const after: SQL = cursor
      ? sql`AND (evaluated_at, id) > (${cursor.at}::timestamptz, ${cursor.id})`
      : sql``;
    const result: any = await db.execute(sql`
      SELECT id, asset_class, pair_symbol, strategy, evaluated_at, evaluated_at::text AS cursor_at, vts_trade_id
      FROM regime_factor_alternates
      WHERE source_type = 'vts_trade' AND replay_completed_at IS NULL ${after}
      ORDER BY evaluated_at ASC, id ASC
      LIMIT ${batchSize}
    `);
    const raw: any[] = result?.rows ?? result;
    if (raw.length === 0) break;
    const rows: PendingVtsRow[] = raw.map((r) => ({
      id: Number(r.id), asset_class: r.asset_class, pair_symbol: r.pair_symbol,
      strategy: r.strategy ?? null, evaluated_at: r.evaluated_at, vts_trade_id: r.vts_trade_id ?? null,
    }));
    res.selected += rows.length;
    const last = raw[raw.length - 1];
    // F3 (Langston Step 4): the cursor carries Postgres's own text form of the timestamp, which keeps
    // its microseconds. A JS Date keeps only milliseconds, so the boundary row would re-enter the next batch.
    cursor = { at: String(last.cursor_at), id: Number(last.id) };

    const ctx = await loadReplayContext(rows, { nowMs: opts.nowMs, openTradeWaitDays: opts.openTradeWaitDays, logsDir: opts.logsDir });
    res.filesRead = Math.max(res.filesRead, ctx.filesRead);
    for (const f of ctx.filesUnreadable) if (!res.filesUnreadable.includes(f)) res.filesUnreadable.push(f);

    for (const row of rows) {
      const d = decideReplayOutcome(row, ctx);
      tallyDecision(res.counts, d, row.asset_class);
      if (d.kind === 'pending') {
        if (d.reason !== 'trade_open') {
          const list = res.samples[d.reason];
          if (list.length < SAMPLE_CAP) list.push({ rowId: row.id, vtsTradeId: row.vts_trade_id, detail: d.detail });
        }
        continue;
      }
      if (opts.dryRun) continue;
      // Guarded on replay_completed_at IS NULL: a row stamped by anyone else is never overwritten.
      const upd: any = await db.execute(sql`
        UPDATE regime_factor_alternates
        SET replay_outcome = ${JSON.stringify(d.outcome)}::jsonb, replay_completed_at = now()
        WHERE id = ${row.id} AND replay_completed_at IS NULL
        RETURNING id
      `);
      const n = (upd?.rows ?? upd ?? []).length;
      if (n === 1) res.written += 1; else res.writeMissed += 1;
    }
    if (raw.length < batchSize) break;
  }
  return res;
}
