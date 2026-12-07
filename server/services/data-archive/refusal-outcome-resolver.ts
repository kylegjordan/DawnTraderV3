/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3, commit 2: P-6, the outcome resolver.
 * Scope:     Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md
 * Pre-audit: Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md (§4, §5 P-6; §11 R-1, C-5, C-8, C-9)
 *
 * WHAT IT DOES. For every refused signal the four refusal sites recorded, it works out what would have happened had
 * the signal been taken, and writes that ONCE, frozen, into refusal_outcome:
 *   - A0 fill_policy, A1 sqe, B1 rtb_revalidate: signal_eval_archive rows whose gate_decision carries signalId (the
 *     row-125 contract, written by refusal-capture.ts). The levels are gateDetail's entryPrice / stopPrice / targetPrice.
 *   - C1, the paper SHADOW ev_reject: switch_on_shadow_evidence rows with proof_type 'ev_reject' and a signal_id. The
 *     levels are the entry_price / stop_price / target_price columns this commit adds.
 *
 * THE PRICING (spot, long only):
 *   - ENTRY: the latest ticker snapshot of the refusal's own asset class AT OR BEFORE decided_at, no older than the
 *     receipt-age ceiling (data_lifecycle `refusal_outcome.entry_quote_max_receipt_age_ms`, read with NO code default:
 *     undefined or non-positive ⇒ the pass refuses). Receipt age = decided_at minus the snapshot's captured_at (C-8).
 *       ask present ⇒ entry at the ask, the walk reads the BID, the exit books at the bid → 'Fill-bounded for economic bound'
 *       no ask, last present ⇒ entry and walk on LAST, no fees → 'Price-only for movement only'
 *       no snapshot inside the ceiling, or neither ask nor last ⇒ 'Data-blocked until refusal instrument passes'
 *     A snapshot older than the ceiling still reports its age: the Data-blocked row stores the gap it observed in
 *     entry_ref_receipt_age_ms, so the ceiling can be re-tuned from the rows it blocked (Step 9 r2 S-2, Langston
 *     1579395126495682561). Only a refusal with NO snapshot at or before decided_at stores a NULL age.
 *   - THE WALK: from decided_at (exclusive) to decided_at + 14 days. The first tick whose walked price is at or below
 *     the stop, or at or above the target, ends it. Stop is tested before target on every tick. Minute buckets of
 *     min/max narrow the search; the crossing itself is always resolved on the ticks of its minute.
 *   - FEES: the class's taker rate (cost-model getFrictionForAssetClass, DB-governed fee_model) on both legs:
 *       gross = (exit - entry) / entry;  fees = feeRateTaker * (entry + exit) / entry;  net = gross - fees.
 *   - No crossing by day 14 ⇒ 'pending/expired'. A row younger than that with no crossing is NOT written; it is
 *     walked again next pass (insert-once: only final outcomes are written).
 *   - Missing levels, or stop >= entry, or target <= entry ⇒ Data-blocked, with grade_detail naming the cause.
 *
 * IDENTITY. (signal_id, site, decided_at) is UNIQUE and the insert is ON CONFLICT DO NOTHING, so a re-run, an overlap
 * with a manual run, or a restart mid-pass writes nothing twice. decided_at is carried as TEXT from the source row and
 * cast back, so the anti-join and the identity match the source to the microsecond.
 *
 * CADENCE. One pass FIRST_PASS_DELAY_MS after start, then every PASS_INTERVAL_MS, one at a time (a pass still running
 * when the next is due is skipped, counted). A failed pass is counted and logged; nothing it had not written is lost —
 * its rows are simply still un-finalized for the next pass. Manual run: `npm run netev:refusal-outcome-resolve`.
 */

import { sql } from 'drizzle-orm';
import { db, pool } from '../../db.js';
import { getConstant, GLOBAL_KEY, prefetchModule } from '../module-constants-service.js';
import { getFrictionForAssetClass } from '../../core/math/cost-model.js';
import type { AssetClass } from '../../../shared/asset-classes.js';
import { finitePositiveOrNull } from './refusal-capture.js';

const LOG = '[B-NETEV-REFUSAL-INSTRUMENT][OUTCOME]';

export const GRADE_DATA_BLOCKED = 'Data-blocked until refusal instrument passes';
export const GRADE_PRICE_ONLY = 'Price-only for movement only';
export const GRADE_FILL_BOUNDED = 'Fill-bounded for economic bound';
export const GRADE_EXPIRED = 'pending/expired';
export type OutcomeGrade =
  | typeof GRADE_DATA_BLOCKED
  | typeof GRADE_PRICE_ONLY
  | typeof GRADE_FILL_BOUNDED
  | typeof GRADE_EXPIRED;

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
/** A refusal is followed this long; no crossing by then ⇒ pending/expired. Inside each source's hot window. */
export const EXPIRY_MS = 14 * DAY_MS;
/**
 * Step-4 C-3 (Langston 1579171070605529293): each source is read back over ITS OWN hot-retention window, read from
 * data_lifecycle — signal_eval_archive (15 days today) and switch_on_shadow_evidence (90 days today) — not one shared
 * 15-day constant. A row is therefore still visible to a pass for as long as it is in the live database, so resolver
 * downtime shorter than (window − 14 days) loses nothing, and on the C1 source that margin is 76 days rather than 1.
 * If the ticks for an old row have been pruned, its entry snapshot is missing and it grades Data-blocked: honest.
 */
export const SOURCE_RETENTION_CONSTANTS = {
  archive: 'signal_eval_archive.hot_retention_days',
  shadow: 'switch_on_shadow_evidence.hot_retention_days',
} as const;
/** Ticks and source rows are read only up to this far behind now, so a late-flushed snapshot cannot reorder a
 *  crossing that was already frozen. The archive writer flushes within seconds; this is a wide margin. */
const SETTLE_LAG_MS = 15 * MINUTE_MS;
const FIRST_PASS_DELAY_MS = 10 * MINUTE_MS;
const PASS_INTERVAL_MS = 6 * 60 * MINUTE_MS;
const QUOTE_CHUNK = 1000;
const INSERT_CHUNK = 500;

const SITE_BY_STAGE: Record<string, 'A0' | 'A1' | 'B1'> = {
  fill_policy: 'A0',
  sqe: 'A1',
  rtb_revalidate: 'B1',
};

/** The ticker snapshot table each asset class is priced from. A class with none grades Data-blocked. */
const TICKER_TABLE: Record<string, string> = {
  crypto_spot: 'crypto_spot_ticker_snap',
  xstock_spot: 'xstock_spot_ticker_snap',
};

// ─────────────────────────────────────────────────────────────────────────────
// Pure pieces (exported for tests)
// ─────────────────────────────────────────────────────────────────────────────

/** A finite number from a numeric-as-text column or a jsonb scalar; negatives allowed (EVs can be negative). */
export function finiteOrNull(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim().length > 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export interface Levels {
  entry: number | null;
  stop: number | null;
  target: number | null;
}

/** null when the levels can be walked; otherwise the Data-blocked detail naming why not. */
export function levelsProblem(l: Levels): string | null {
  if (l.entry === null || l.stop === null || l.target === null) {
    return 'levels missing: the refusal did not record a finite positive entry, stop and target';
  }
  if (l.stop >= l.entry || l.target <= l.entry) {
    return `levels inconsistent for a long: stop ${l.stop}, entry ${l.entry}, target ${l.target}`;
  }
  return null;
}

export interface EconomicResult {
  gross: number;
  fees: number;
  net: number;
}

/** Long spot round trip, taker fee on both legs, all as fractions of the entry price. */
export function longRoundTrip(entry: number, exit: number, feeRateTaker: number): EconomicResult {
  const gross = (exit - entry) / entry;
  const fees = (feeRateTaker * (entry + exit)) / entry;
  return { gross, fees, net: gross - fees };
}

export interface Tick {
  /** captured_at as text, kept for an exact exit_at. */
  at: string;
  ms: number;
  price: number | null;
}

export interface Crossing {
  reason: 'stop' | 'target';
  price: number;
  at: string;
  ms: number;
}

/**
 * The first tick in (startMs, endMs] whose price is at or below the stop or at or above the target. Ticks must be in
 * time order. Stop is tested before target on each tick. A tick with no price is skipped.
 */
export function firstCrossing(ticks: Tick[], startMs: number, endMs: number, stop: number, target: number): Crossing | null {
  for (const t of ticks) {
    if (t.ms <= startMs || t.ms > endMs || t.price === null) continue;
    if (t.price <= stop) return { reason: 'stop', price: t.price, at: t.at, ms: t.ms };
    if (t.price >= target) return { reason: 'target', price: t.price, at: t.at, ms: t.ms };
  }
  return null;
}

/** Minute buckets of one symbol's walked price: sorted minute index, with min and max (NaN when no price). */
export interface Buckets {
  minute: Float64Array;
  min: Float64Array;
  max: Float64Array;
}

/** Index of the first bucket whose minute is >= m. */
export function lowerBound(arr: Float64Array, m: number): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] < m) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * The minutes, in order, that COULD hold this row's first crossing: their min reaches the stop or their max reaches
 * the target, within the row's window. A bucket only narrows the search — the caller resolves each on its ticks, in
 * order, and the first real crossing wins (a partly-covered edge minute can flag without crossing inside the window).
 */
export function candidateMinutes(b: Buckets, startMs: number, endMs: number, stop: number, target: number): number[] {
  const out: number[] = [];
  const first = Math.floor(startMs / MINUTE_MS);
  const last = Math.floor(endMs / MINUTE_MS);
  for (let i = lowerBound(b.minute, first); i < b.minute.length && b.minute[i] <= last; i++) {
    const lo = b.min[i];
    const hi = b.max[i];
    if ((!Number.isNaN(lo) && lo <= stop) || (!Number.isNaN(hi) && hi >= target)) out.push(b.minute[i]);
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// Source rows
// ─────────────────────────────────────────────────────────────────────────────

interface Pending {
  signalId: string;
  evaluationId: string | null;
  site: 'A0' | 'A1' | 'B1' | 'C1';
  decidedAtText: string;
  decidedMs: number;
  symbol: string;
  assetClass: string;
  strategy: string | null;
  mode: string | null;
  netEv: string | null;
  netEvTaker: string | null;
  netEvMaker: string | null;
  fillPolicy: string | null;
  reason: string | null;
  calibrationEpoch: number | null;
  sourcePool: string | null;
  admissionBasis: string | null;
  levels: Levels;
}

/** A copied numeric, kept as its exact decimal text when finite (no float round trip into a numeric column). */
function numText(v: unknown): string | null {
  const n = finiteOrNull(v);
  return n === null ? null : String(v).trim();
}

function textOrNull(v: unknown): string | null {
  return typeof v === 'string' && v.length > 0 ? v : null;
}

function intOrNull(v: unknown): number | null {
  const n = finiteOrNull(v);
  return n !== null && Number.isInteger(n) ? n : null;
}

/**
 * Step-9 round-2 C-6 (Langston 1579178720084623574): fail closed PER SOURCE, and prefer measured partial coverage
 * over refusing to grade anything. Each source's data_lifecycle hot-retention value (days) is classified, never
 * defaulted (CLAUDE.md §11):
 *   - 'unavailable' — absent, not a number, non-finite or not positive, or the read itself failed. THAT source is not
 *     read this pass (logged [SOURCE_UNAVAILABLE]); the other source is still graded.
 *   - 'short'       — a window no longer than the 14-day expiry. The source is still read and every crossing inside the
 *     window is still graded, but a refusal that has not crossed leaves the database before it can expire, so it is
 *     never graded 'pending/expired' and never counted past expiry. Logged [SOURCE_WINDOW_SHORT] with the shortfall
 *     (14 − days; 0 at exactly 14 means no margin, so the retention sweep can remove a row at its expiry instant).
 *   - 'full'        — longer than the expiry: every refusal can reach a final grade.
 * The classification is recorded per pass in stats.lastPassSources, readable on the refusal-instrument status route.
 * Exported for the tests.
 */
export type SourceWindow =
  | { status: 'full'; windowMs: number; days: number }
  | { status: 'short'; windowMs: number; days: number; shortfallDays: number }
  | { status: 'unavailable'; reason: string };

export function sourceWindowFrom(name: string, v: unknown): SourceWindow {
  const days = typeof v === 'number' ? v : Number.NaN;
  if (!Number.isFinite(days) || days <= 0) {
    return { status: 'unavailable', reason: `data_lifecycle ${name} is ${JSON.stringify(v)}; must be a positive number of days` };
  }
  const windowMs = days * DAY_MS;
  if (windowMs <= EXPIRY_MS) {
    return { status: 'short', windowMs, days, shortfallDays: (EXPIRY_MS - windowMs) / DAY_MS };
  }
  return { status: 'full', windowMs, days };
}

async function readSourceWindow(name: string): Promise<SourceWindow> {
  let v: unknown;
  try {
    v = await getConstant<unknown>('data_lifecycle', name, GLOBAL_KEY);
  } catch (err) {
    return { status: 'unavailable', reason: `data_lifecycle ${name} could not be read: ${err instanceof Error ? err.message : String(err)}` };
  }
  return sourceWindowFrom(name, v);
}

/** Read one source under its classified window: skip it when unavailable, flag it when short. */
async function readSource(
  key: keyof typeof SOURCE_RETENTION_CONSTANTS,
  w: SourceWindow,
  read: (cutoffMs: number, windowMs: number) => Promise<Pending[]>,
  cutoffMs: number,
): Promise<Pending[]> {
  const name = SOURCE_RETENTION_CONSTANTS[key];
  if (w.status === 'unavailable') {
    console.error(`${LOG}[SOURCE_UNAVAILABLE] ${key}: not graded this pass — ${w.reason}`);
    return [];
  }
  if (w.status === 'short') {
    console.warn(
      `${LOG}[SOURCE_WINDOW_SHORT] ${key}: ${name} is ${w.days} days, not above the 14-day expiry (short by ` +
        `${w.shortfallDays} days) — crossings are graded, but a refusal that does not cross leaves the database before ` +
        `it can expire and is never graded pending/expired`,
    );
  }
  return read(cutoffMs, w.windowMs);
}

async function readArchivedRefusals(cutoffMs: number, windowMs: number): Promise<Pending[]> {
  const res = await pool.query(
    `SELECT s.captured_at::text AS decided_at_text,
            (extract(epoch FROM s.captured_at) * 1000)::float8 AS decided_ms,
            s.symbol, s.asset_class, s.strategy, s.mode, s.reject_stage,
            s.gate_decision->>'signalId'          AS signal_id,
            s.gate_decision->>'evaluation_id'     AS evaluation_id,
            s.gate_decision->>'net_ev'            AS net_ev,
            s.gate_decision->>'net_ev_taker'      AS net_ev_taker,
            s.gate_decision->>'net_ev_maker'      AS net_ev_maker,
            s.gate_decision->>'fill_policy'       AS fill_policy,
            s.gate_decision->>'reason'            AS reason,
            s.gate_decision->>'calibration_epoch' AS calibration_epoch,
            s.gate_decision->>'source_pool'       AS source_pool,
            s.gate_decision->>'admission_basis'   AS admission_basis,
            s.gate_decision->>'entryPrice'        AS entry_price,
            s.gate_decision->>'stopPrice'         AS stop_price,
            s.gate_decision->>'targetPrice'       AS target_price
       FROM signal_eval_archive s
      WHERE s.reject_stage IN ('fill_policy', 'sqe', 'rtb_revalidate')
        AND s.gate_decision ? 'signalId'
        AND s.captured_at >= to_timestamp($1::float8 / 1000)
        AND s.captured_at <= to_timestamp($2::float8 / 1000)
        AND NOT EXISTS (
              SELECT 1 FROM refusal_outcome o
               WHERE o.signal_id = s.gate_decision->>'signalId'
                 AND o.site = CASE s.reject_stage WHEN 'fill_policy' THEN 'A0' WHEN 'sqe' THEN 'A1' ELSE 'B1' END
                 AND o.decided_at = s.captured_at)`,
    [cutoffMs - windowMs, cutoffMs],
  );
  const out: Pending[] = [];
  for (const r of res.rows) {
    const site = SITE_BY_STAGE[r.reject_stage];
    const signalId = textOrNull(r.signal_id);
    if (!site || !signalId) continue; // the WHERE already enforces both; a null signalId value cannot be keyed
    out.push({
      signalId,
      evaluationId: textOrNull(r.evaluation_id),
      site,
      decidedAtText: r.decided_at_text,
      decidedMs: Number(r.decided_ms),
      symbol: r.symbol,
      assetClass: r.asset_class,
      strategy: textOrNull(r.strategy),
      mode: textOrNull(r.mode),
      netEv: numText(r.net_ev),
      netEvTaker: numText(r.net_ev_taker),
      netEvMaker: numText(r.net_ev_maker),
      fillPolicy: textOrNull(r.fill_policy),
      reason: textOrNull(r.reason),
      calibrationEpoch: intOrNull(r.calibration_epoch),
      sourcePool: textOrNull(r.source_pool),
      admissionBasis: textOrNull(r.admission_basis),
      levels: {
        entry: finitePositiveOrNull(r.entry_price),
        stop: finitePositiveOrNull(r.stop_price),
        target: finitePositiveOrNull(r.target_price),
      },
    });
  }
  return out;
}

async function readShadowEvRejects(cutoffMs: number, windowMs: number): Promise<Pending[]> {
  const res = await pool.query(
    `SELECT e.captured_at::text AS decided_at_text,
            (extract(epoch FROM e.captured_at) * 1000)::float8 AS decided_ms,
            e.signal_id, e.symbol, e.asset_class, e.strategy, e.mode, e.source_pool,
            e.chosen_net_ev::text AS net_ev, e.taker_net_ev::text AS net_ev_taker,
            e.maker_net_ev_adjusted::text AS net_ev_maker, e.chosen_entry_mode AS fill_policy,
            e.reject_reason AS reason, e.calibration_epoch,
            e.entry_price::text AS entry_price, e.stop_price::text AS stop_price, e.target_price::text AS target_price
       FROM switch_on_shadow_evidence e
      WHERE e.proof_type = 'ev_reject'
        AND e.signal_id IS NOT NULL
        AND e.captured_at >= to_timestamp($1::float8 / 1000)
        AND e.captured_at <= to_timestamp($2::float8 / 1000)
        AND NOT EXISTS (
              SELECT 1 FROM refusal_outcome o
               WHERE o.signal_id = e.signal_id AND o.site = 'C1' AND o.decided_at = e.captured_at)`,
    [cutoffMs - windowMs, cutoffMs],
  );
  return res.rows.map((r) => ({
    signalId: String(r.signal_id),
    evaluationId: null,
    site: 'C1' as const,
    decidedAtText: r.decided_at_text,
    decidedMs: Number(r.decided_ms),
    symbol: r.symbol,
    assetClass: r.asset_class,
    strategy: textOrNull(r.strategy),
    mode: textOrNull(r.mode),
    netEv: numText(r.net_ev),
    netEvTaker: numText(r.net_ev_taker),
    netEvMaker: numText(r.net_ev_maker),
    fillPolicy: textOrNull(r.fill_policy),
    reason: textOrNull(r.reason),
    calibrationEpoch: intOrNull(r.calibration_epoch),
    sourcePool: textOrNull(r.source_pool),
    admissionBasis: null,
    levels: {
      entry: finitePositiveOrNull(r.entry_price),
      stop: finitePositiveOrNull(r.stop_price),
      target: finitePositiveOrNull(r.target_price),
    },
  }));
}

// ─────────────────────────────────────────────────────────────────────────────
// Entry quote, walk, freeze
// ─────────────────────────────────────────────────────────────────────────────

export interface Quote {
  receiptAgeMs: number;
  /** captured_at >= decided_at - ceiling, compared in SQL at full timestamp precision (the bound used before S-2). */
  withinCeiling: boolean;
  ask: number | null;
  /** Step-4 C-4: the same snapshot's bid, stored as entry_ref_bid so the spread at decision time is recoverable. */
  bid: number | null;
  last: number | null;
}

/**
 * Latest snapshot at or before each decided_at, of ANY age, flagged for whether it is inside the ceiling. No lower
 * bound in the lateral: the same round trip yields the gate decision and the observed gap (Step 9 r2 S-2). The read
 * is still one backward index step per row. Map key = index into `rows`.
 */
async function readEntryQuotes(table: string, rows: Pending[], ceilingMs: number): Promise<Map<number, Quote>> {
  const out = new Map<number, Quote>();
  for (let off = 0; off < rows.length; off += QUOTE_CHUNK) {
    const chunk = rows.slice(off, off + QUOTE_CHUNK);
    const res = await pool.query(
      `SELECT q.ord, (extract(epoch FROM (q.t - s.captured_at)) * 1000)::float8 AS age_ms,
              (s.captured_at >= q.t - make_interval(secs => $3::float8 / 1000)) AS within,
              s.ask::text AS ask, s.bid::text AS bid, s.last::text AS last
         FROM unnest($1::text[], $2::timestamptz[]) WITH ORDINALITY AS q(sym, t, ord)
         CROSS JOIN LATERAL (
              SELECT x.captured_at, x.ask, x.bid, x.last FROM ${table} x
               WHERE x.symbol = q.sym
                 AND x.captured_at <= q.t
               ORDER BY x.captured_at DESC
               LIMIT 1) s`,
      [chunk.map((r) => r.symbol), chunk.map((r) => r.decidedAtText), ceilingMs],
    );
    for (const r of res.rows) {
      out.set(off + Number(r.ord) - 1, {
        receiptAgeMs: Math.round(Number(r.age_ms)),
        withinCeiling: r.within === true,
        ask: finitePositiveOrNull(r.ask),
        bid: finitePositiveOrNull(r.bid),
        last: finitePositiveOrNull(r.last),
      });
    }
  }
  return out;
}

async function readBuckets(table: string, symbol: string, field: 'bid' | 'last', fromMs: number, toMs: number): Promise<Buckets> {
  const res = await pool.query(
    `SELECT floor(extract(epoch FROM captured_at) / 60)::float8 AS m,
            min(${field})::float8 AS lo, max(${field})::float8 AS hi
       FROM ${table}
      WHERE symbol = $1
        AND captured_at > to_timestamp($2::float8 / 1000)
        AND captured_at <= to_timestamp($3::float8 / 1000)
      GROUP BY 1 ORDER BY 1`,
    [symbol, fromMs, toMs],
  );
  const n = res.rows.length;
  const b: Buckets = { minute: new Float64Array(n), min: new Float64Array(n), max: new Float64Array(n) };
  res.rows.forEach((r, i) => {
    b.minute[i] = Number(r.m);
    b.min[i] = r.lo === null ? Number.NaN : Number(r.lo);
    b.max[i] = r.hi === null ? Number.NaN : Number(r.hi);
  });
  return b;
}

async function readMinuteTicks(table: string, symbol: string, field: 'bid' | 'last', minute: number): Promise<Tick[]> {
  const res = await pool.query(
    `SELECT captured_at::text AS at, (extract(epoch FROM captured_at) * 1000)::float8 AS ms, ${field}::text AS price
       FROM ${table}
      WHERE symbol = $1
        AND captured_at >= to_timestamp($2::float8 / 1000)
        AND captured_at <  to_timestamp($3::float8 / 1000)
      ORDER BY captured_at, id`,
    [symbol, minute * MINUTE_MS, (minute + 1) * MINUTE_MS],
  );
  return res.rows.map((r) => ({ at: r.at, ms: Number(r.ms), price: finitePositiveOrNull(r.price) }));
}

interface Outcome {
  grade: OutcomeGrade;
  detail: string;
  /**
   * The entry reference: the ASK on a Fill-bounded row, but LAST on a Price-only row (round-2 note). Never compute a
   * spread from entryRefPrice − entryRefBid unless the grade is Fill-bounded — on a Price-only row it is last − bid.
   */
  entryRefPrice: number | null;
  /** The entry snapshot's bid (null when Data-blocked, or when the snapshot had none). Step-4 C-4. */
  entryRefBid: number | null;
  receiptAgeMs: number | null;
  exit: Crossing | null;
  feeRate: number | null;
  econ: { gross: number; fees: number | null; net: number | null } | null;
}

function blocked(detail: string, receiptAgeMs: number | null = null): Outcome {
  return { grade: GRADE_DATA_BLOCKED, detail, entryRefPrice: null, entryRefBid: null, receiptAgeMs, exit: null, feeRate: null, econ: null };
}

/** The verdict on one refusal's entry quote: why it is blocked, or the walk it feeds and the price it enters at. */
export type EntryQuoteVerdict =
  | { usable: false; detail: string; receiptAgeMs: number | null }
  | { usable: true; field: 'bid' | 'last'; entry: number; quote: Quote };

/**
 * Classify an entry quote. A quote older than the ceiling keeps its age, so the Data-blocked row records the distance
 * it observed and not only the bound it applied (Step 9 r2 S-2). The usable arm carries the validated walk field and
 * entry price, so the caller needs no cast and the compiler holds the contract (Langston, S-2 review condition 3).
 */
export function classifyEntryQuote(q: Quote | undefined, ceilingMs: number, table: string): EntryQuoteVerdict {
  if (!q) return { usable: false, detail: `no ${table} snapshot at or before decided_at`, receiptAgeMs: null };
  if (!q.withinCeiling) {
    return {
      usable: false,
      detail: `the latest ${table} snapshot at or before decided_at is older than the ${ceilingMs} ms receipt-age ceiling`,
      receiptAgeMs: q.receiptAgeMs,
    };
  }
  if (q.ask !== null) return { usable: true, field: 'bid', entry: q.ask, quote: q };
  if (q.last !== null) return { usable: true, field: 'last', entry: q.last, quote: q };
  return { usable: false, detail: 'the entry snapshot carries neither an ask nor a last price', receiptAgeMs: q.receiptAgeMs };
}

export interface ResolverStats {
  passesRun: number;
  passFailures: number;
  passesSkippedOverlap: number;
  rowsWritten: number;
  /** Final outcomes reached, by grade (a row already present from an overlapping run is counted here, not written). */
  rowsByGrade: Record<string, number>;
  /** Fill-bounded rows held back because the fee rate could not be read (retried next pass). */
  feeUnavailableHeld: number;
  lastPassStartedAt: string | null;
  lastPassMs: number | null;
  /**
   * Step-4 C-2 (Langston 1579171070605529293): after the last pass, how many refusals were already past their 14-day
   * expiry and STILL not finalized (today the only route is a Fill-bounded row held for an unreadable fee rate). Above
   * zero means the pass is not keeping up; it is logged as a warning and readable on the refusal-instrument status route.
   */
  lastPassUnfinalizedPastExpiry: number | null;
  /**
   * Step-9 round-2 C-6: each source's read-back window as classified on the last pass ('full' | 'short' |
   * 'unavailable'). The past-expiry count above covers only the sources read, and a 'short' source cannot contribute
   * to it (its uncrossed rows leave before expiry) — read the two together. Null before the first pass and after a
   * failed one (C-7).
   */
  lastPassSources: Record<keyof typeof SOURCE_RETENTION_CONSTANTS, SourceWindow> | null;
}

const stats: ResolverStats = {
  passesRun: 0,
  passFailures: 0,
  passesSkippedOverlap: 0,
  rowsWritten: 0,
  rowsByGrade: {},
  feeUnavailableHeld: 0,
  lastPassStartedAt: null,
  lastPassMs: null,
  lastPassUnfinalizedPastExpiry: null,
  lastPassSources: null,
};

/** Refusals read this pass that are past expiry yet not among this pass's finals. Exported for the tests. */
export function countUnfinalizedPastExpiry(
  pending: ReadonlyArray<{ decidedMs: number }>,
  finals: ReadonlyArray<{ p: { decidedMs: number } }>,
  cutoffMs: number,
): number {
  const due = (decidedMs: number) => decidedMs + EXPIRY_MS <= cutoffMs;
  let n = 0;
  for (const p of pending) if (due(p.decidedMs)) n++;
  for (const { p } of finals) if (due(p.decidedMs)) n--;
  return n;
}

export function getRefusalOutcomeStats(): ResolverStats {
  return { ...stats, rowsByGrade: { ...stats.rowsByGrade } };
}

async function readCeilingMs(): Promise<number> {
  const v = await getConstant<unknown>('data_lifecycle', 'refusal_outcome.entry_quote_max_receipt_age_ms', GLOBAL_KEY);
  const n = typeof v === 'number' ? v : Number.NaN;
  if (!Number.isFinite(n) || n <= 0) {
    // DB-governed, no code default (CLAUDE.md §11): an absent or bad seed stops the pass rather than inventing one.
    throw new Error(`data_lifecycle refusal_outcome.entry_quote_max_receipt_age_ms is ${JSON.stringify(v)}; must be a positive number`);
  }
  return n;
}

/** Resolve every un-finalized refusal of one (asset class, symbol). Returns the final outcomes only. */
async function resolveSymbol(
  table: string,
  symbol: string,
  rows: Pending[],
  quotes: Map<Pending, Quote>,
  ceilingMs: number,
  cutoffMs: number,
  feeRate: number | null,
  out: Array<{ p: Pending; o: Outcome }>,
): Promise<void> {
  const walks: Record<'bid' | 'last', Array<{ p: Pending; q: Quote; entry: number }>> = { bid: [], last: [] };
  for (const p of rows) {
    const problem = levelsProblem(p.levels);
    if (problem) {
      out.push({ p, o: blocked(problem) });
      continue;
    }
    const v = classifyEntryQuote(quotes.get(p), ceilingMs, table);
    if (!v.usable) {
      out.push({ p, o: blocked(v.detail, v.receiptAgeMs) });
      continue;
    }
    walks[v.field].push({ p, q: v.quote, entry: v.entry });
  }

  for (const field of ['bid', 'last'] as const) {
    const list = walks[field];
    if (list.length === 0) continue;
    // A loop, not Math.min(...spread): a symbol can hold more refusals than the call stack takes as arguments.
    let fromMs = Number.POSITIVE_INFINITY;
    let toMs = Number.NEGATIVE_INFINITY;
    for (const w of list) {
      fromMs = Math.min(fromMs, w.p.decidedMs);
      toMs = Math.max(toMs, Math.min(w.p.decidedMs + EXPIRY_MS, cutoffMs));
    }
    const buckets = await readBuckets(table, symbol, field, fromMs, toMs);
    const tickCache = new Map<number, Tick[]>();
    for (const { p, q, entry } of list) {
      const endMs = Math.min(p.decidedMs + EXPIRY_MS, cutoffMs);
      const stop = p.levels.stop as number;
      const target = p.levels.target as number;
      let hit: Crossing | null = null;
      for (const m of candidateMinutes(buckets, p.decidedMs, endMs, stop, target)) {
        let ticks = tickCache.get(m);
        if (!ticks) {
          ticks = await readMinuteTicks(table, symbol, field, m);
          tickCache.set(m, ticks);
        }
        hit = firstCrossing(ticks, p.decidedMs, endMs, stop, target);
        if (hit) break;
      }
      if (!hit) {
        if (p.decidedMs + EXPIRY_MS <= cutoffMs) {
          out.push({
            p,
            o: {
              grade: GRADE_EXPIRED,
              detail: `neither the stop nor the target was crossed on the ${field} within 14 days of decided_at`,
              entryRefPrice: entry,
              entryRefBid: q.bid,
              receiptAgeMs: q.receiptAgeMs,
              exit: null,
              feeRate: null,
              econ: null,
            },
          });
        }
        continue; // younger than 14 days: walked again next pass
      }
      if (field === 'last') {
        out.push({
          p,
          o: {
            grade: GRADE_PRICE_ONLY,
            detail: 'no ask at decided_at: entry and walk on last, movement only, no fees',
            entryRefPrice: entry,
            entryRefBid: q.bid,
            receiptAgeMs: q.receiptAgeMs,
            exit: hit,
            feeRate: null,
            econ: { gross: (hit.price - entry) / entry, fees: null, net: null },
          },
        });
        continue;
      }
      if (feeRate === null) {
        stats.feeUnavailableHeld++;
        continue; // the fee rate could not be read this pass; leave it un-finalized rather than write a wrong net
      }
      const econ = longRoundTrip(entry, hit.price, feeRate);
      out.push({
        p,
        o: {
          grade: GRADE_FILL_BOUNDED,
          detail: 'entry at the ask; walked and exited on the bid; stop tested before target; taker fee on both legs',
          entryRefPrice: entry,
          entryRefBid: q.bid,
          receiptAgeMs: q.receiptAgeMs,
          exit: hit,
          feeRate,
          econ,
        },
      });
    }
  }
}

async function insertOutcomes(items: Array<{ p: Pending; o: Outcome }>, ceilingMs: number): Promise<number> {
  let written = 0;
  for (let off = 0; off < items.length; off += INSERT_CHUNK) {
    const chunk = items.slice(off, off + INSERT_CHUNK);
    const values = chunk.map(({ p, o }) => sql`(
      ${p.signalId}, ${p.evaluationId}, ${p.site}, ${p.decidedAtText}::timestamptz, ${p.symbol}, ${p.assetClass},
      ${p.strategy}, ${p.mode}, ${p.netEv}::numeric, ${p.netEvTaker}::numeric, ${p.netEvMaker}::numeric,
      ${p.fillPolicy}, ${p.reason}, ${p.calibrationEpoch}::integer, ${p.sourcePool}, ${p.admissionBasis},
      ${p.levels.entry}::numeric, ${p.levels.stop}::numeric, ${p.levels.target}::numeric,
      ${o.grade}, ${o.detail}, ${o.entryRefPrice}::numeric, ${o.entryRefBid}::numeric, ${o.receiptAgeMs}::bigint, ${ceilingMs}::bigint,
      ${o.exit ? o.exit.reason : null}, ${o.exit ? o.exit.price : null}::numeric,
      ${o.exit ? o.exit.at : null}::timestamptz, ${o.feeRate}::numeric,
      ${o.econ ? o.econ.gross : null}::numeric, ${o.econ ? o.econ.fees : null}::numeric,
      ${o.econ ? o.econ.net : null}::numeric, now())`);
    const res = await db.execute(sql`INSERT INTO refusal_outcome (
        signal_id, evaluation_id, site, decided_at, symbol, asset_class, strategy, mode,
        net_ev, net_ev_taker, net_ev_maker, fill_policy, reason, calibration_epoch, source_pool, admission_basis,
        entry_price, stop_price, target_price,
        grade, grade_detail, entry_ref_price, entry_ref_bid, entry_ref_receipt_age_ms, entry_ref_max_age_ms,
        exit_reason, exit_price, exit_at, fee_rate_used, gross, fees, net, frozen_at)
      VALUES ${sql.join(values, sql`, `)}
      ON CONFLICT (signal_id, site, decided_at) DO NOTHING`);
    const n = (res as { rowCount?: number | null }).rowCount ?? 0;
    written += n;
  }
  return written;
}

/**
 * One full pass over both sources. Returns the rows written. Throws on a failure it cannot attribute to one row
 * (the timer catches, counts and logs it).
 */
export async function runRefusalOutcomePass(nowMs: number = Date.now()): Promise<number> {
  const started = Date.now();
  const cutoffMs = nowMs - SETTLE_LAG_MS;
  const ceilingMs = await readCeilingMs();

  // Step-9 round-2 C-6: each source is classified and read on its own; one bad knob never stops the other source.
  const sources = {
    archive: await readSourceWindow(SOURCE_RETENTION_CONSTANTS.archive),
    shadow: await readSourceWindow(SOURCE_RETENTION_CONSTANTS.shadow),
  };
  const pending = [
    ...(await readSource('archive', sources.archive, readArchivedRefusals, cutoffMs)),
    ...(await readSource('shadow', sources.shadow, readShadowEvRejects, cutoffMs)),
  ];

  // The fee rate is read per class, from a fresh warm of fee_model. A class whose rate cannot be read holds its
  // Fill-bounded rows back for the next pass (counted); every other grade is still written.
  let feeWarm = true;
  try {
    await prefetchModule('fee_model');
  } catch (err) {
    feeWarm = false;
    console.error(`${LOG}[FEE_WARM_FAILED] ${err instanceof Error ? err.message : String(err)}`);
  }

  const byClass = new Map<string, Pending[]>();
  for (const p of pending) {
    const list = byClass.get(p.assetClass) ?? [];
    list.push(p);
    byClass.set(p.assetClass, list);
  }

  const finals: Array<{ p: Pending; o: Outcome }> = [];
  for (const [assetClass, rows] of byClass) {
    const table = TICKER_TABLE[assetClass];
    if (!table) {
      for (const p of rows) finals.push({ p, o: blocked(`no ticker snapshot table for asset class ${assetClass}`) });
      continue;
    }
    let feeRate: number | null = null;
    if (feeWarm) {
      try {
        const f = getFrictionForAssetClass(assetClass as AssetClass).feeRateTaker;
        feeRate = Number.isFinite(f) ? f : null;
      } catch (err) {
        console.error(`${LOG}[FEE_UNAVAILABLE] ${assetClass}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    // Entry quotes for the rows that can be walked, batched per class.
    const walkable = rows.filter((p) => levelsProblem(p.levels) === null);
    const byIndex = await readEntryQuotes(table, walkable, ceilingMs);
    const quotes = new Map<Pending, Quote>();
    byIndex.forEach((q, i) => quotes.set(walkable[i], q));

    const bySymbol = new Map<string, Pending[]>();
    for (const p of rows) {
      const list = bySymbol.get(p.symbol) ?? [];
      list.push(p);
      bySymbol.set(p.symbol, list);
    }
    for (const [symbol, symRows] of bySymbol) {
      await resolveSymbol(table, symbol, symRows, quotes, ceilingMs, cutoffMs, feeRate, finals);
    }
  }

  const written = await insertOutcomes(finals, ceilingMs);
  for (const { o } of finals) stats.rowsByGrade[o.grade] = (stats.rowsByGrade[o.grade] ?? 0) + 1;
  stats.rowsWritten += written;
  stats.passesRun++;
  stats.lastPassStartedAt = new Date(started).toISOString();
  stats.lastPassMs = Date.now() - started;
  const pastExpiry = countUnfinalizedPastExpiry(pending, finals, cutoffMs);
  stats.lastPassUnfinalizedPastExpiry = pastExpiry;
  stats.lastPassSources = sources;
  console.log(
    `${LOG} pass done: ${pending.length} un-finalized refusals read, ${finals.length} final, ${written} written ` +
      `(${finals.length - written} already present), ${pastExpiry} past expiry still un-finalized, ` +
      `sources archive=${sources.archive.status} shadow=${sources.shadow.status}, ${stats.lastPassMs} ms`,
  );
  if (pastExpiry > 0) {
    console.warn(`${LOG}[PAST_EXPIRY_UNFINALIZED] ${pastExpiry} refusals are past their 14-day expiry and still not graded`);
  }
  return written;
}

// ─────────────────────────────────────────────────────────────────────────────
// Timer
// ─────────────────────────────────────────────────────────────────────────────

let firstTimer: ReturnType<typeof setTimeout> | null = null;
let passTimer: ReturnType<typeof setInterval> | null = null;
let running = false;

async function timedPass(): Promise<void> {
  if (running) {
    stats.passesSkippedOverlap++;
    console.warn(`${LOG}[PASS_SKIPPED] the previous pass is still running`);
    return;
  }
  running = true;
  try {
    await runRefusalOutcomePass();
  } catch (err) {
    stats.passFailures++;
    // Step-9 round-2 C-7: a failed pass must not leave the previous pass's health readings standing — the route would
    // read healthy while nothing is being graded. Null means "no completed pass to report".
    stats.lastPassUnfinalizedPastExpiry = null;
    stats.lastPassSources = null;
    console.error(`${LOG}[PASS_FAILED] nothing un-written is lost; the rows stay un-finalized for the next pass: ${err instanceof Error ? err.message : String(err)}`);
  } finally {
    running = false;
  }
}

/** Start the resolver. Idempotent. Called from the data-archive bootstrap after the refusal-capture ledger. */
export function startRefusalOutcomeResolver(): void {
  if (firstTimer || passTimer) return;
  firstTimer = setTimeout(() => {
    firstTimer = null;
    void timedPass();
    passTimer = setInterval(() => void timedPass(), PASS_INTERVAL_MS);
    if (typeof passTimer.unref === 'function') passTimer.unref();
  }, FIRST_PASS_DELAY_MS);
  if (typeof firstTimer.unref === 'function') firstTimer.unref();
}

export function stopRefusalOutcomeResolver(): void {
  if (firstTimer) {
    clearTimeout(firstTimer);
    firstTimer = null;
  }
  if (passTimer) {
    clearInterval(passTimer);
    passTimer = null;
  }
}
