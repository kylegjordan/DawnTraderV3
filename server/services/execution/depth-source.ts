/**
 * ════════════════════════════════════════════════════════════════════════════
 * P19-B4b.1 — per-class fill-time DEPTH SOURCE + warmth/sufficiency assessors (OBJ-1)
 * ════════════════════════════════════════════════════════════════════════════
 *
 * The single fill-time read of "what's on the book right now" for the depth-walked
 * fill + the 24/5 depth-sufficiency gate (#295). Per asset class:
 *   - crypto_spot: the LIVE Kraken WS v2 mini-book (depth=10) via the active adapter
 *     `krakenWebSocketAdapter.getBookForFill` — full 10-level ladder + book age.
 *   - xstock_spot: the NEWEST `xstock_spot_ticker_snap` row for the symbol, whatever it holds
 *     (1 level, + captured_at age), with a per-side `verdict` (ok / qty_absent / price_absent)
 *     and a `crossed` flag — since B-XSTOCK-BID-TRIGGER-RELAND increment A (546cda86e, 2026-10-10).
 *     The entry depth gate refuses a newest row that is not two-sided. Only a caller passing
 *     `allowLastTwoSided` (the operator flatten and the portfolio manager's flatten price read)
 *     falls back to the last complete, uncrossed row. See `getDepthSnapshot`.
 *     (Header corrected by B-OPEN-REFUSAL-DURABLE-ROW OBJ-6(a); it used to say "the latest
 *     top-of-book", which read as the last complete row.)
 *
 * Returns `null` when no usable book exists (caller fails-closed). The assessors are
 * PURE (testable) and carry a `reason` string for the loud-block telemetry.
 * ════════════════════════════════════════════════════════════════════════════
 */

import { db } from '../../db.js';
import { sql } from 'drizzle-orm';
import { krakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';
import type { AssetClass } from '../../../shared/asset-classes.js';
import type { BookLevel } from './depth-walk.js';
import { cumulativeNotional, validLevelCount } from './depth-walk.js';
import type { FillDepthGateConfig } from './depth-gate-config.js';

/** B-XSTOCK-BID-TRIGGER-RELAND increment A, P4 ([C5]) — what the NEWEST xStock snapshot row holds on one side. */
export type DepthSideVerdict = 'ok' | 'qty_absent' | 'price_absent';

/** A two-sided book snapshot for a fill, best-first per side, with its age. */
export interface DepthSnapshot {
  asks: BookLevel[]; // ascending (best-first)
  bids: BookLevel[]; // descending (best-first)
  ageMs: number;
  /**
   * Process-local monotonic instant captured BEFORE the source read starts. Consumption-time
   * freshness adds elapsed time from this anchor to `ageMs`, so database query/return latency
   * cannot disappear between the first gate and the order boundary.
   */
  ageReadStartedMonoMs: number;
  /**
   * Whether the source supplied a finite, non-negative age before any compatibility clamp.
   * xStock historically clamps an invalid/negative database age to zero for existing readers;
   * the final consumption guard must still fail closed instead of treating that clamp as fresh.
   */
  ageReadValid: boolean;
  source: 'crypto_ws_book' | 'xstock_ticker_snap';
  /**
   * xStock only (P4): the verdict on the NEWEST snapshot row, per side. Absent on crypto. A caller that may act on the
   * current book (entry, a normal exit fill) must refuse unless both sides are `ok`; see `getDepthSnapshot`.
   */
  verdict?: { bid: DepthSideVerdict; ask: DepthSideVerdict; crossed: boolean };
  /** xStock only: true when the levels are the last fully two-sided row, returned because the caller asked for it. */
  fromLastTwoSided?: boolean;
}

/**
 * B-PRICE-FEED-COVERAGE increment 0 (`#1222`, Langston PART-0 ruling P0-2) — the xStock ENTRY book's age, made honest.
 *
 * ⛔ The xStock snapshot above takes its age from the NEWEST `xstock_spot_ticker_snap` row's `captured_at`, and the archiver
 * writes a row for EVERY frame — including the venue's subscribe REPLAY of a book, however old — stamped at receipt. A
 * replay therefore reads ≈ 0 ms old on a frozen book, and both capital-gating checks read that one age: `assessWarmth` at the
 * open gate and `assessConsumptionFreshness` before `openOrder`, while the fill walks the same row's ask.
 * The in-memory tick moves its age only on a venue CHANGE and marks a replay-only mark `observed: false`. So, for the ENTRY
 * path only: an absent or unobserved tick REFUSES (`cold_tick`, its own reason — never `stale_book`); otherwise the carried
 * age becomes the LARGER of the row's age and the tick's age — conservative in the one direction, never looser than today.
 * The corrected age lands on the snapshot the gate CARRIES, so warmth, consumption freshness and `entry_book_age_ms` all
 * read ONE age. Pure apart from the default clock (age arithmetic only — never a time-of-day term). ⚠️ Not for closes or the flatten — they record, never
 * block, and read `getDepthSnapshot` unchanged. `ageReadValid` is untouched: an unreadable DB age still fails CLOSED at the
 * consumption check (the clamp above is deliberate).
 */
/** B-OPEN-REFUSAL-DURABLE-ROW P4 (#1083): the typed token for each `cold_tick` refusal, beside the human `reason`.
 *  The open-refusal row records it as `stage_kind`. Records-only: no gate reads it. */
export type ColdTickKind = 'cold_tick:absent' | 'cold_tick:observed_false' | 'cold_tick:tick_age_invalid';

export function applyXstockEntryTickAge(
  snapshot: DepthSnapshot,
  tick: { tsMs: number; observed: boolean } | null,
  nowMs: number = Date.now(), // the clock lives HERE, not in the gate: the gate is clock-free by fence (Kyle 2026-09-03)
): { ok: true; snapshot: DepthSnapshot; rowAgeMs: number; tickAgeMs: number } | { ok: false; reason: string; kind: ColdTickKind } {
  if (!tick) return { ok: false, reason: 'cold_tick absent', kind: 'cold_tick:absent' };
  if (tick.observed !== true) return { ok: false, reason: 'cold_tick observed=false', kind: 'cold_tick:observed_false' };
  const tickAgeMs = nowMs - tick.tsMs;
  if (!(Number.isFinite(tickAgeMs) && tickAgeMs >= 0)) return { ok: false, reason: 'cold_tick tick_age_invalid', kind: 'cold_tick:tick_age_invalid' };
  // ⚠️ The two ages are anchored at different instants — the row's at `ageReadStartedMonoMs` (before the DB round-trip), the
  // tick's here — and the consumption check later re-adds elapsed time from that anchor. Both effects OVER-state age: the
  // tick gets a head start in this `max`, and that latency is counted again at consumption. Fail-closed by construction; do
  // not "fix" it toward a younger age (Langston Step-4 review, increment 0).
  // B-STALE-BOOK-DEPTH-REFUSAL P-5 (#1085): the two ages ride beside the merged snapshot, records-only — the open-refusal row
  // keeps both, so a refusal can say WHICH clock was old. The merge itself is unchanged.
  if (tickAgeMs <= snapshot.ageMs) return { ok: true, snapshot, rowAgeMs: snapshot.ageMs, tickAgeMs };
  return { ok: true, snapshot: { ...snapshot, ageMs: tickAgeMs }, rowAgeMs: snapshot.ageMs, tickAgeMs };
}

/**
 * Fetch the current fill-time depth for a symbol+class. `null` when absent
 * (cold/no two-sided book) → caller blocks the open / penalizes the close.
 *
 * ⛔⛔ xSTOCK — B-XSTOCK-BID-TRIGGER-RELAND increment A, P4 ([C5], Langston gate 2). The query used to filter
 * `bid > 0 AND bid_qty > 0 AND ask > 0 AND ask_qty > 0` BEFORE taking the newest row, so a current book with a side
 * missing read as the last complete one. It now reads the NEWEST row unconditionally and returns a per-side `verdict`.
 * MEASURED (7 days, 14,237,109 rows): 21,019 fail the old filter — bid_qty absent 8,579 · both qty absent 6,464 ·
 * ask_qty absent 5,975 · price one-sided 1. So the real population is a MISSING SIZE on a two-sided price book, all
 * extended-hours, clustering at 00:15:00Z — hence `qty_absent` per side, not "one-sided".
 * THREE CONSUMERS, THREE POLICIES: the entry depth gate refuses; a normal exit fill refuses (the position holds);
 * the operator FLATTEN passes `allowLastTwoSided` and gets exactly the old behaviour (the last complete row), so P4 can
 * never newly block an engine stop (B-FEED-MISMATCH-FIX P2 lets a stopped-engine flatten book a cold book).
 * A `qty_absent` side carries its price with qty 0 (so every depth reader sees no size); a `price_absent` side is empty.
 */
export async function getDepthSnapshot(
  symbol: string,
  assetClass: AssetClass,
  opts?: { allowLastTwoSided?: boolean },
): Promise<DepthSnapshot | null> {
  const ageReadStartedMonoMs = performance.now();
  if (assetClass === 'crypto_spot') {
    const book = krakenWebSocketAdapter.getBookForFill(symbol);
    if (!book) return null;
    return {
      asks: book.asks,
      bids: book.bids,
      ageMs: book.ageMs,
      ageReadStartedMonoMs,
      ageReadValid: Number.isFinite(book.ageMs) && book.ageMs >= 0,
      source: 'crypto_ws_book',
    };
  }
  if (assetClass === 'xstock_spot') {
    try {
      type Row = { ask: string | null; ask_qty: string | null; bid: string | null; bid_qty: string | null; age_ms: string };
      const first = (res: unknown): Row | undefined => {
        const rows = (res as any).rows ?? (res as unknown as any[]);
        return Array.isArray(rows) ? rows[0] : undefined;
      };
      // P4: the NEWEST row, whatever it holds.
      const r = first(await db.execute<Row>(sql`
        SELECT ask::text, ask_qty::text, bid::text, bid_qty::text,
               EXTRACT(EPOCH FROM (NOW() - captured_at)) * 1000 AS age_ms
        FROM xstock_spot_ticker_snap
        WHERE symbol = ${symbol}
        ORDER BY captured_at DESC
        LIMIT 1
      `));
      if (!r) return null;
      const num = (v: string | null) => (v === null ? NaN : parseFloat(v));
      const ask = num(r.ask), askQty = num(r.ask_qty), bid = num(r.bid), bidQty = num(r.bid_qty);
      const rawAgeMs = parseFloat(r.age_ms);
      const ageReadValid = Number.isFinite(rawAgeMs) && rawAgeMs >= 0;
      const ageMs = ageReadValid ? rawAgeMs : 0;
      const sideVerdict = (price: number, qty: number): DepthSideVerdict =>
        !(price > 0) ? 'price_absent' : !(qty > 0) ? 'qty_absent' : 'ok';
      // ⭐ Row 2 increment B (P5) — CROSSED: both sides present and sized, but the ask is BELOW the bid. Each side alone
      //   reads `ok`, so without this a crossed book passed the entry gate (the entry spread arm only judges `ask >= bid`
      //   books). The flag is SEPARATE from the side verdicts ON PURPOSE (Langston Step-2 BLOCKER-3, r2 condition 2): the
      //   entry gate REFUSES on it; every close walks the NEWEST row exactly as before and only records the flag — folding
      //   it into the side verdicts would hold a position on a venue artifact, and substituting an older row would give the
      //   close an unbounded-age fill path.
      const _bv = sideVerdict(bid, bidQty), _av = sideVerdict(ask, askQty);
      const verdict = { bid: _bv, ask: _av, crossed: _bv === 'ok' && _av === 'ok' && ask < bid };
      if (verdict.bid === 'ok' && verdict.ask === 'ok') { // crossed or not: the newest row, with the flag recorded
        return {
          asks: [{ price: ask, qty: askQty }],
          bids: [{ price: bid, qty: bidQty }],
          ageMs,
          ageReadStartedMonoMs,
          ageReadValid,
          source: 'xstock_ticker_snap',
          verdict,
        };
      }
      if (opts?.allowLastTwoSided) {
        // The flatten's policy: exactly the pre-P4 read (the last complete row), with the newest row's verdict attached.
        // Row 2 increment B (P5): the fallback row must itself be uncrossed (`ask >= bid`).
        const lr = first(await db.execute<Row>(sql`
          SELECT ask::text, ask_qty::text, bid::text, bid_qty::text,
                 EXTRACT(EPOCH FROM (NOW() - captured_at)) * 1000 AS age_ms
          FROM xstock_spot_ticker_snap
          WHERE symbol = ${symbol} AND ask > 0 AND ask_qty > 0 AND bid > 0 AND bid_qty > 0 AND ask >= bid
          ORDER BY captured_at DESC
          LIMIT 1
        `));
        if (!lr) return null;
        const la = num(lr.ask), laq = num(lr.ask_qty), lb = num(lr.bid), lbq = num(lr.bid_qty);
        if (!(la > 0 && laq > 0 && lb > 0 && lbq > 0 && la >= lb)) return null;
        const rawLastAgeMs = parseFloat(lr.age_ms);
        const lastAgeReadValid = Number.isFinite(rawLastAgeMs) && rawLastAgeMs >= 0;
        return {
          asks: [{ price: la, qty: laq }], bids: [{ price: lb, qty: lbq }],
          ageMs: lastAgeReadValid ? rawLastAgeMs : 0,
          ageReadStartedMonoMs,
          ageReadValid: lastAgeReadValid,
          source: 'xstock_ticker_snap', verdict, fromLastTwoSided: true,
        };
      }
      return {
        asks: verdict.ask === 'price_absent' ? [] : [{ price: ask, qty: verdict.ask === 'ok' ? askQty : 0 }],
        bids: verdict.bid === 'price_absent' ? [] : [{ price: bid, qty: verdict.bid === 'ok' ? bidQty : 0 }],
        ageMs,
        ageReadStartedMonoMs,
        ageReadValid,
        source: 'xstock_ticker_snap',
        verdict,
      };
    } catch (err) {
      console.error(`[P19-B4b.1][DEPTH_SOURCE] xStock snapshot query threw for ${symbol} — fail-closed (null):`, err);
      return null;
    }
  }
  return null; // no depth feed for other classes
}

/**
 * B-EXIT-PROVENANCE OBJ-3 / `#911` — THE INDEPENDENT WITNESS AT CLOSE.
 *
 * ⛔ WHY THIS IS A SEPARATE READ AND NOT `getDepthSnapshot`, WHICH THE CLOSE PATH ALREADY CALLS.
 * `#741` is an ORDER-BOOK defect. For `crypto_spot` the fill walks `getBookForFill` — the live WS
 * mini-book, i.e. THE SUSPECT. Stamping a cross-check FROM that same book is checking the suspect
 * against its own testimony: it would agree with itself by construction and prove nothing.
 * `crypto_spot_ticker_snap` is written by the ARCHIVER off a SEPARATE socket, so it is a genuinely
 * independent observation of the same instant. That independence is the entire value of the column.
 *
 * ⚠️ AND IT IS NOT INDEPENDENT ON xSTOCK — stated here rather than discovered later (Langston,
 * 2026-08-27). For `xstock_spot` the fill's own depth-walk reads `xstock_spot_ticker_snap`, THE
 * SAME TABLE this function reads. There, the stamp is a CONSISTENCY record — it can catch a stale
 * or mis-keyed read, and it CANNOT corroborate the price against a second feed. Two different
 * epistemic values behind one column name; the schema comment carries the same warning.
 *
 * ⚠️ THE VALUE CARRIES AN ARCHIVE AGE, NOT A LIVE ONE. The archiver writes on its own cadence
 * (measured 2026-08-27: xStock ~4s; crypto 5.0-9.0s across the top 5 symbols, 0 null sides in
 * n≈4,970 over two hours). So this is a lagged witness, and `capturedAtMs` is returned so the lag
 * is READABLE ON THE ROW rather than assumed to be zero. A witness whose staleness is unknown is
 * the `#546` shape; one that reports its own age is not.
 *
 * FAIL-OPEN BY DESIGN: returns `null` on any miss or throw. This is a TELEMETRY cross-check —
 * it must never be able to block or delay a close. Contrast `getDepthSnapshot`, which fails CLOSED
 * because a fill genuinely cannot proceed without depth.
 */
export interface TickerWitness { bid: number; ask: number; capturedAtMs: number; }

export async function getTickerWitness(
  symbol: string,
  assetClass: AssetClass,
): Promise<TickerWitness | null> {
  const table =
    assetClass === 'crypto_spot' ? 'crypto_spot_ticker_snap'
    : assetClass === 'xstock_spot' ? 'xstock_spot_ticker_snap'
    : null;
  if (!table) return null;
  try {
    // Table name is chosen from a closed literal set above — never interpolated from input.
    const res = await db.execute<{ bid: string; ask: string; captured_ms: string }>(
      table === 'crypto_spot_ticker_snap'
        ? sql`SELECT bid::text, ask::text, EXTRACT(EPOCH FROM captured_at) * 1000 AS captured_ms
              FROM crypto_spot_ticker_snap
              WHERE symbol = ${symbol} AND bid > 0 AND ask > 0
              ORDER BY captured_at DESC LIMIT 1`
        : sql`SELECT bid::text, ask::text, EXTRACT(EPOCH FROM captured_at) * 1000 AS captured_ms
              FROM xstock_spot_ticker_snap
              WHERE symbol = ${symbol} AND bid > 0 AND ask > 0
              ORDER BY captured_at DESC LIMIT 1`,
    );
    const rows = (res as any).rows ?? (res as unknown as any[]);
    const r = Array.isArray(rows) ? rows[0] : undefined;
    if (!r) return null;
    const bid = parseFloat(r.bid), ask = parseFloat(r.ask);
    if (!(bid > 0 && ask > 0)) return null;
    return { bid, ask, capturedAtMs: Math.round(parseFloat(r.captured_ms) || 0) };
  } catch (err) {
    // Fail-OPEN and loud: the close proceeds, the columns land NULL, and the reason is on the record.
    console.warn(`[B-EXIT-PROVENANCE][TICKER_WITNESS] ${symbol} (${assetClass}) lookup failed — stamping NULL, close unaffected:`, err instanceof Error ? err.message : err);
    return null;
  }
}

/** `kind` is the DISCRIMINATED verdict (B-FEED-MISMATCH-FIX C1, Langston): `reason` is a DISPLAY string that
 *  carries measurements inline (`stale_book age=7231ms>5000ms`), so a consumer that persists or branches on the
 *  verdict must read `kind`, never split `reason`. */
export type WarmthKind = 'warm' | 'no_book' | 'stale_book' | 'thin_book';
/** Discriminated on `warm` (B-OPEN-REFUSAL-DURABLE-ROW P4, #1083), so a refusal arm narrowing on `!warm` reads a
 *  non-`warm` kind by type, the way `ConsumptionFreshnessResult` already does. Shape-only: every return is unchanged. */
export type WarmthResult =
  | { warm: true; kind: 'warm'; reason: 'warm' }
  | { warm: false; kind: Exclude<WarmthKind, 'warm'>; reason: string };

export type ConsumptionFreshnessKind = 'fresh' | 'stale_at_consumption' | 'consumption_clock_invalid';
export type ConsumptionFreshnessResult =
  | { fresh: true; kind: 'fresh'; reason: 'fresh'; ageMs: number; elapsedMs: number }
  | {
      fresh: false;
      kind: Exclude<ConsumptionFreshnessKind, 'fresh'>;
      reason: string;
      ageMs: number | null;
      elapsedMs: number | null;
    };

/**
 * B-ENTRY-CONSUMPTION-FRESHNESS — advance the SAME captured snapshot to the instant
 * it is about to be consumed. `performance.now()` protects only elapsed time after
 * the pre-read anchor; it deliberately makes no claim about clock skew already
 * embedded in the source-reported base age.
 */
export function assessConsumptionFreshness(
  snapshot: DepthSnapshot,
  limitMs: number,
  nowMonoMs: number = performance.now(),
): ConsumptionFreshnessResult {
  const invalid = (field: string, value: unknown, elapsedMs: number | null = null): ConsumptionFreshnessResult => ({
    fresh: false,
    kind: 'consumption_clock_invalid',
    reason: `consumption_clock_invalid field=${field} value=${String(value)}`,
    ageMs: null,
    elapsedMs,
  });

  if (snapshot.ageReadValid !== true) return invalid('source_age', snapshot.ageMs);
  if (!Number.isFinite(snapshot.ageMs) || snapshot.ageMs < 0) return invalid('base_age_ms', snapshot.ageMs);
  if (!Number.isFinite(snapshot.ageReadStartedMonoMs) || snapshot.ageReadStartedMonoMs < 0) {
    return invalid('read_started_mono_ms', snapshot.ageReadStartedMonoMs);
  }
  if (!Number.isFinite(limitMs) || limitMs < 0) return invalid('limit_ms', limitMs);
  if (!Number.isFinite(nowMonoMs)) return invalid('now_mono_ms', nowMonoMs);

  const elapsedMs = nowMonoMs - snapshot.ageReadStartedMonoMs;
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) return invalid('elapsed_ms', elapsedMs, elapsedMs);
  const ageMs = snapshot.ageMs + elapsedMs;
  if (!Number.isFinite(ageMs)) return invalid('consumption_age_ms', ageMs, elapsedMs);
  if (ageMs > limitMs) {
    return {
      fresh: false,
      kind: 'stale_at_consumption',
      reason: `stale_at_consumption age=${Math.round(ageMs)}ms>${limitMs}ms`,
      ageMs,
      elapsedMs,
    };
  }
  return { fresh: true, kind: 'fresh', reason: 'fresh', ageMs, elapsedMs };
}

/**
 * Warmth = the book exists, is fresh (age ≤ warmthMaxAgeMs), and has enough valid
 * levels (≥ minLevels) to be a fillable book. Pure. A non-warm result is a loud block.
 */
export function assessWarmth(
  snap: DepthSnapshot | null,
  side: 'asks' | 'bids',
  config: FillDepthGateConfig,
): WarmthResult {
  if (!snap) return { warm: false, kind: 'no_book', reason: 'no_book' };
  if (snap.ageMs > config.warmthMaxAgeMs) {
    return { warm: false, kind: 'stale_book', reason: `stale_book age=${Math.round(snap.ageMs)}ms>${config.warmthMaxAgeMs}ms` };
  }
  const levels = side === 'asks' ? snap.asks : snap.bids;
  const valid = validLevelCount(levels);
  if (valid < config.minLevels) {
    return { warm: false, kind: 'thin_book', reason: `thin_book levels=${valid}<${config.minLevels}` };
  }
  return { warm: true, kind: 'warm', reason: 'warm' };
}

// ── Observable depth-gate block counter (rules 10/11 — a blocked open is never a
//    silent skip). Keyed by `assetClass:reasonKind` so the telemetry shows WHY.
const _gateBlocks = new Map<string, { count: number; lastReason: string; lastAt: number }>();

/** Record a depth-gate open block (observable; never throws). */
export function recordDepthGateBlock(assetClass: string, reason: string): void {
  const kind = reason.split(' ')[0]; // coarse bucket (no_book / stale_book / thin_book / insufficient_depth / ...)
  const key = `${assetClass}:${kind}`;
  const cur = _gateBlocks.get(key) ?? { count: 0, lastReason: '', lastAt: 0 };
  cur.count += 1; cur.lastReason = reason; cur.lastAt = Date.now();
  _gateBlocks.set(key, cur);
}

/** Snapshot the depth-gate block counters (for diagnostics + tests). */
export function getDepthGateBlockStats(): Record<string, { count: number; lastReason: string; lastAt: number }> {
  return Object.fromEntries(_gateBlocks);
}

// B-PRICE-FEED-COVERAGE increment 0, Step 7 (Langston 2026-11-13, #661 leg 3): the DENOMINATOR. The block counter above
// counts refusals only, so a window with zero blocks cannot tell "the gate ran and passed" from "the gate never ran for
// this class". One count per open-path evaluation, per class, recorded by the sole open-path caller before it asks.
// ⛔ IT IS THE DENOMINATOR ONLY FOR THE BUCKETS `_evaluateOpenDepthGate` ITSELF RETURNS (`active-execution-engine.ts`, the
// `DEPTH_GATE_BLOCK` branch). `_gateBlocks` has two more writers reached only AFTER the gate passes — the xStock price
// liveness (`no_data` / `sparse_snapshots` / `flat_last` / `liveness_*`) and consumption freshness (`stale_at_consumption`
// / `consumption_clock_invalid`) — whose population is strictly smaller; a ratio over `evaluations` for those buckets
// mixes two populations in one row (Langston Step 4, 2026-11-13).
const _gateEvaluations = new Map<string, { count: number; lastAt: number }>();

/** Record one open-path depth-gate evaluation (the denominator; never throws). */
export function recordDepthGateEvaluation(assetClass: string): void {
  const cur = _gateEvaluations.get(assetClass) ?? { count: 0, lastAt: 0 };
  cur.count += 1; cur.lastAt = Date.now();
  _gateEvaluations.set(assetClass, cur);
}

/** Snapshot the depth-gate evaluation counters, keyed by asset class (for diagnostics + tests). */
export function getDepthGateEvaluationStats(): Record<string, { count: number; lastAt: number }> {
  return Object.fromEntries(_gateEvaluations);
}

/** Test-only reset (both the block counter and its denominator). */
export function _testResetDepthGateBlocks(): void { _gateBlocks.clear(); _gateEvaluations.clear(); }

export interface SufficiencyResult { sufficient: boolean; availableNotional: number; reason: string; }

/**
 * Sufficiency (open-side, the EV-knob ratio gate): available depth on the side
 * being consumed ≥ orderNotional × sufficiencyMultiple. Pure.
 */
export function assessSufficiency(
  snap: DepthSnapshot,
  side: 'asks' | 'bids',
  orderNotional: number,
  config: FillDepthGateConfig,
): SufficiencyResult {
  const available = cumulativeNotional(side === 'asks' ? snap.asks : snap.bids);
  const required = orderNotional * config.sufficiencyMultiple;
  return {
    sufficient: available >= required,
    availableNotional: available,
    reason: available >= required
      ? 'sufficient'
      : `insufficient_depth avail=$${Math.round(available)}<required=$${Math.round(required)} (order=$${Math.round(orderNotional)}*${config.sufficiencyMultiple})`,
  };
}
