/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B and ATR read, pure part.
 *
 * Question: how much did the unfloored live window (the #707 cut) change what the engine saw? For each xStock and each
 * moment `t` it assembles two 15-minute series of the newest MAX_BARS non-empty buckets before `t`:
 *   ARM A — the engine's input at `t` (method checked by ANALYST, 1587058994265194699 and its seven points):
 *     buckets that START before the live cutoff `t - 6 h` come from the stored snapshot (their last write happened before
 *     `t`, so today's stored value is the value at `t`); buckets inside the window are rebuilt from 1m rows exactly as the
 *     pre-fix aggregator built them at `t`: `interval_begin > t - 6 h` (strict, unfloored, so the oldest live bucket is
 *     cut) and visible by `t`. Live wins on a shared bucket, as `mergeBars` does.
 *   ARM B — whole bars: buckets before `floor(t - 6 h)` from the whole 1m recount, buckets from there on rebuilt from 1m
 *     rows visible by `t`, with no cut.
 *   ARM A' — the fixed live window over today's store: every bucket from floor(t - 6 h) on rebuilt from 1m rows visible by
 *     `t` with no cut (as the fixed aggregator builds it), every older bucket as stored. That is what the engine reads
 *     between the fix's deploy and the rebuild that heals the store.
 * WHICH ARM IS THE ENGINE'S INPUT (Step-9 fold of Langston 1587100430804984039, item 2; read at `4a93a525b`): the 15m path
 * hands the engine `merged` — the snapshot read merged with the live aggregate, live winning on a shared bucket
 * (`xstock-ohlc-cache.ts:353-362`, `mergeBars` `:751-761`). That is arm A, the cut bucket included. The write-back
 * (`:370`, `writeBackSnapshot` `:801`) only decides what the NEXT read finds: it keeps the newest 24 buckets that are
 * PRESENT in `merged`, so the cut bucket at floor(t - 6 h) is written back only when fewer than 24 non-empty buckets sit
 * after it (`cutWrittenBack`, reported per moment). So: A x B answers whether the live classifier was misled (the headline)
 * and sizes the fix; A' x B is the store's own error with the live window whole (what the rebuild removes); A x A' is the
 * live cut alone.
 * All three arms then run the engine's own DBS and context code (`regime-ab-707.w20c.ts`).
 *
 * POSITIVE CONTROL (`positiveControl`): on a window of buckets that were still inside the overlay when the read ran, the
 * stored bars must equal the whole recount (every bucket matched, at least one compared). Arm A and arm B agree there by
 * construction in this harness, so comparing them could not fail; stored against recount can, because the stored rows
 * were written by the real aggregator. A FAIL means the recount (dedupe, bucket alignment, weighting) is wrong, and the
 * regime result is then about the instrument, not the cut.
 * NAMED PREDICTION (`PREDICTION`, written before the run): see its comment. Graded on A x B (the headline) and on A' x B.
 *
 * LIMITS, stated with the result:
 *   - a 1m row's captured_at and arrived_at are its LATEST write and arrival, so a minute rewritten after `t` is left out
 *     of both arms at `t` even though an earlier version was readable then. Counted per moment (`lateOrRevised`).
 *   - Pass timing: the engine's passes run on a 5-minute cache life, not exactly at each `t`.
 *   - Visibility is greatest(captured_at, arrived_at) (written AND received), slightly stricter than arrived_at alone.
 *     A row with neither cannot be placed in time; it is left out and counted (`nullVisible`).
 */

import { REGIMES } from '../../config/canonical-regime-strategy-map';
import { assertNoBackslash, isoLiteral } from './extract-sql';

export const BUCKET_MS = 900_000;
export const LIVE_WINDOW_MS = 6 * 3_600_000;
export const MAX_BARS = 240;
/** The write-back depth: the newest buckets PRESENT in the served series (`xstock-ohlc-cache.ts:132` WRITE_BACK_RECENT_BUCKETS_15M). */
export const WRITE_BACK_BUCKETS = 24;
/** The arrival lag allowed before a bucket is graded against its recount (minutes still arriving after a bucket closes). */
export const ARRIVAL_LAG_MS = 20 * 60_000;

export interface Bar { timestamp: number; open: number; high: number; low: number; close: number; volume: number }

/**
 * One stored 1m row. `visibleMs` = greatest(captured_at, arrived_at): the row is readable by the aggregator only once it is
 * written (captured_at) and received (arrived_at). NULL when both are NULL. Several rows can share a minute; the
 * aggregator keeps the newest by (captured_at, id) — `xstock-ohlc-cache.ts`'s DISTINCT ON.
 */
export interface Row1m { ibMs: number; visibleMs: number | null; capturedMs: number; id: number; open: number; high: number; low: number; close: number; volume: number }

export function bucketOf(ms: number, bucketMs = BUCKET_MS): number {
  return Math.floor(ms / bucketMs) * bucketMs;
}

export interface MinuteCounts { nullVisible: number; lateOrRevised: number }

/**
 * The 1m rows the aggregator could read at `t`, one per minute: minutes before `t` passing `keep`, each the newest visible
 * version. LIMIT: a stored row's captured_at and arrived_at are its LATEST write and arrival, so a minute rewritten after
 * `t` shows no version at `t` even if an earlier one was readable then. It is left out and counted (`lateOrRevised`, for
 * minutes that closed at least one bucket before `t`; a late first arrival lands in the same count).
 */
export function minutesAt(rows: readonly Row1m[], t: number, keep: (ibMs: number) => boolean, counts: MinuteCounts): Row1m[] {
  const best = new Map<number, Row1m>();
  const unseen = new Set<number>();
  for (const r of rows) {
    if (r.ibMs >= t || !keep(r.ibMs)) continue;
    if (r.visibleMs === null) { counts.nullVisible++; continue; }
    if (r.visibleMs > t) { unseen.add(r.ibMs); continue; }
    const cur = best.get(r.ibMs);
    if (!cur || r.capturedMs > cur.capturedMs || (r.capturedMs === cur.capturedMs && r.id > cur.id)) best.set(r.ibMs, r);
  }
  for (const ib of unseen) if (!best.has(ib) && ib < t - BUCKET_MS) counts.lateOrRevised++;
  return [...best.values()];
}

/** One bar per bucket from 1m rows (one per minute), as the aggregators do it: first open, max high, min low, last close, summed volume. */
export function aggregate(minutes: readonly Row1m[], bucketMs = BUCKET_MS): Bar[] {
  const seen = new Set<number>();
  const byBucket = new Map<number, Row1m[]>();
  for (const m of minutes) {
    if (seen.has(m.ibMs)) throw new Error(`aggregate: minute ${new Date(m.ibMs).toISOString()} appears twice (dedupe first)`);
    seen.add(m.ibMs);
    const b = bucketOf(m.ibMs, bucketMs);
    const list = byBucket.get(b) ?? [];
    list.push(m);
    byBucket.set(b, list);
  }
  const out: Bar[] = [];
  for (const [ts, list] of byBucket) {
    list.sort((a, b) => a.ibMs - b.ibMs);
    out.push({
      timestamp: ts,
      open: list[0].open,
      high: Math.max(...list.map((m) => m.high)),
      low: Math.min(...list.map((m) => m.low)),
      close: list[list.length - 1].close,
      volume: list.reduce((s, m) => s + m.volume, 0),
    });
  }
  return out.sort((a, b) => a.timestamp - b.timestamp);
}

/** Older first, then newer: a later list wins on a shared bucket. Sorted, capped to the newest `maxBars`. */
export function mergeNewestWins(older: readonly Bar[], newer: readonly Bar[], maxBars = MAX_BARS): Bar[] {
  const byTs = new Map<number, Bar>();
  for (const b of older) byTs.set(b.timestamp, b);
  for (const b of newer) byTs.set(b.timestamp, b);
  const merged = [...byTs.values()].sort((a, b) => a.timestamp - b.timestamp);
  return merged.length > maxBars ? merged.slice(merged.length - maxBars) : merged;
}

/**
 * ARM A: the engine's input at `t` under the pre-fix live window. `stored` = the symbol's snapshot bars (only those that
 * start before the cutoff are used; their last write was before `t`); `rows` = its raw 1m rows covering the window.
 */
export function armA(t: number, stored: readonly Bar[], rows: readonly Row1m[], maxBars = MAX_BARS): { bars: Bar[]; counts: MinuteCounts } {
  const cutoff = t - LIVE_WINDOW_MS;
  const counts: MinuteCounts = { nullVisible: 0, lateOrRevised: 0 };
  const live = aggregate(minutesAt(rows, t, (ib) => ib > cutoff, counts));
  return { bars: mergeNewestWins(stored.filter((b) => b.timestamp < cutoff), live, maxBars), counts };
}

/** ARM B: whole bars at `t`. `whole` = the full 1m recount per bucket (server-side); `rows` = raw 1m rows of the recent part. */
export function armB(t: number, whole: readonly Bar[], rows: readonly Row1m[], maxBars = MAX_BARS): { bars: Bar[]; counts: MinuteCounts } {
  const floorCut = bucketOf(t - LIVE_WINDOW_MS);
  const counts: MinuteCounts = { nullVisible: 0, lateOrRevised: 0 };
  const recent = aggregate(minutesAt(rows, t, (ib) => ib >= floorCut, counts));
  return { bars: mergeNewestWins(whole.filter((b) => b.timestamp < floorCut), recent, maxBars), counts };
}

/**
 * ARM A': the fixed live window over today's store — every bucket from floor(t - 6 h) on rebuilt from 1m rows visible by
 * `t`, whole; every older bucket as stored. Same recent part as arm B; only the older part differs (stored, not recounted).
 */
export function armAPrime(t: number, stored: readonly Bar[], rows: readonly Row1m[], maxBars = MAX_BARS): { bars: Bar[]; counts: MinuteCounts; boundaryMs: number } {
  const boundaryMs = bucketOf(t - LIVE_WINDOW_MS);
  const counts: MinuteCounts = { nullVisible: 0, lateOrRevised: 0 };
  const recent = aggregate(minutesAt(rows, t, (ib) => ib >= boundaryMs, counts));
  return { bars: mergeNewestWins(stored.filter((b) => b.timestamp < boundaryMs), recent, maxBars), counts, boundaryMs };
}

/**
 * Whether the pre-fix write-back at `t` persisted the cut bucket (Langston 1587100430804984039, item 2). The cut bucket is the
 * live bucket starting before t - 6 h; the write-back keeps the newest WRITE_BACK_BUCKETS buckets present in the served
 * series, so it is written back exactly when fewer than that many non-empty buckets sit after it — any empty bucket in the
 * window, a forming bucket with no visible minute included, is enough. `cutBucketMs` is null when t - 6 h sits on a
 * boundary (no cut) or the cut bucket has no live minute.
 */
export function cutWrittenBack(t: number, stored: readonly Bar[], rows: readonly Row1m[]): { cutBucketMs: number | null; newerNonEmpty: number; writtenBack: boolean } {
  const cutoff = t - LIVE_WINDOW_MS;
  const a = armA(t, stored, rows, Number.MAX_SAFE_INTEGER).bars;
  const cutTs = bucketOf(cutoff);
  const live = aggregate(minutesAt(rows, t, (ib) => ib > cutoff, { nullVisible: 0, lateOrRevised: 0 }));
  const hasCut = cutoff % BUCKET_MS !== 0 && live.some((b) => b.timestamp === cutTs);
  const newerNonEmpty = a.filter((b) => b.timestamp > cutTs).length;
  return { cutBucketMs: hasCut ? cutTs : null, newerNonEmpty, writtenBack: hasCut && newerNonEmpty < WRITE_BACK_BUCKETS };
}

/**
 * The control window's validity at time `nowMs` (Langston 1587100430804984039, item 3): it must start where the store still
 * holds buckets whole (`controlStillWhole`) and end where every minute has had the arrival lag to land. Returns null when
 * valid, else the reason.
 */
export function controlWindowProblem(controlFromMs: number, controlToMs: number, nowMs: number): string | null {
  if (!controlStillWhole(controlFromMs, nowMs)) return `starts before ${new Date(bucketOf(nowMs) - 22 * BUCKET_MS).toISOString()}: the store no longer holds it whole`;
  if (controlToMs > bucketOf(nowMs - ARRIVAL_LAG_MS)) return `ends after ${new Date(bucketOf(nowMs - ARRIVAL_LAG_MS)).toISOString()}: its newest minutes may still be arriving`;
  return null;
}

/** The bars an ATR of `period` reads (`computeAtr`: the last period + 1), as first and last bucket start. */
export function atrWindowBounds(bars: readonly Bar[], period: number): { firstMs: number; lastMs: number } | null {
  if (bars.length < period + 1) return null;
  const w = bars.slice(-(period + 1));
  return { firstMs: w[0].timestamp, lastMs: w[w.length - 1].timestamp };
}

export interface BarDiff { timestamp: number; volumeRatio: number; highDiff: number; lowDiff: number }

/** Per bucket, a stored bar against its whole recount: a bar is SHORT when its volume, high or low differ. */
export function compareToWhole(stored: readonly Bar[], whole: readonly Bar[], relTol = 1e-9): { matched: number; short: BarDiff[]; missingWhole: number } {
  const byTs = new Map(whole.map((b) => [b.timestamp, b] as const));
  let matched = 0;
  let missingWhole = 0;
  const short: BarDiff[] = [];
  const close = (a: number, b: number) => Math.abs(a - b) <= relTol * Math.max(1, Math.abs(a), Math.abs(b));
  for (const s of stored) {
    const w = byTs.get(s.timestamp);
    if (!w) { missingWhole++; continue; }
    if (close(s.volume, w.volume) && close(s.high, w.high) && close(s.low, w.low)) { matched++; continue; }
    short.push({ timestamp: s.timestamp, volumeRatio: w.volume === 0 ? NaN : s.volume / w.volume, highDiff: s.high - w.high, lowDiff: s.low - w.low });
  }
  return { matched, short, missingWhole };
}

export type ControlVerdict = 'PASS' | 'FAIL' | 'EMPTY';
/**
 * The positive control: stored bars against the whole recount, buckets starting in [fromMs, toMs), per symbol. PASS = every
 * compared bucket matched and at least one was compared; FAIL = any bucket differs; EMPTY = nothing compared (the control
 * cannot speak). A stored bucket with no recount counts as a difference (the recount lost minutes the aggregator saw).
 */
export function positiveControl(stored: ReadonlyMap<string, readonly Bar[]>, whole: ReadonlyMap<string, readonly Bar[]>, fromMs: number, toMs: number): {
  verdict: ControlVerdict; compared: number; matched: number; short: Array<BarDiff & { symbol: string }>; missingWhole: Array<{ symbol: string; timestamp: number }>;
} {
  if (!(toMs > fromMs) || fromMs % BUCKET_MS !== 0 || toMs % BUCKET_MS !== 0) throw new Error('positiveControl: the window must be non-empty and on 15m boundaries');
  let compared = 0;
  let matched = 0;
  const short: Array<BarDiff & { symbol: string }> = [];
  const missingWhole: Array<{ symbol: string; timestamp: number }> = [];
  const inWin = (b: Bar) => b.timestamp >= fromMs && b.timestamp < toMs;
  for (const [symbol, list] of stored) {
    const s = list.filter(inWin);
    const w = (whole.get(symbol) ?? []).filter(inWin);
    const wTs = new Set(w.map((b) => b.timestamp));
    for (const b of s) if (!wTs.has(b.timestamp)) missingWhole.push({ symbol, timestamp: b.timestamp });
    const r = compareToWhole(s, w);
    compared += r.matched + r.short.length;
    matched += r.matched;
    for (const d of r.short) short.push({ symbol, ...d });
  }
  const verdict: ControlVerdict = short.length > 0 || missingWhole.length > 0 ? 'FAIL' : compared === 0 ? 'EMPTY' : 'PASS';
  return { verdict, compared, matched, short, missingWhole };
}

/** A label-by-label count: rows = the first arm's regime, columns = the second's. Only pairs where both arms produced one. */
export function confusion(pairs: ReadonlyArray<{ x: string; y: string }>): Record<string, Record<string, number>> {
  const m: Record<string, Record<string, number>> = {};
  for (const { x, y } of pairs) {
    m[x] ??= {};
    m[x][y] = (m[x][y] ?? 0) + 1;
  }
  return m;
}

/**
 * THE NAMED PREDICTION — written 2026-12-28, before any data, from Langston's shape (1587072025560748063): a cut bar
 * understates the range, so the cut arm reads calmer. The off-diagonal mass should sit in WHOLE = IMPULSE_EXPANSION or
 * HIGH_VOLATILITY_UNSTABLE while CUT = TREND_FRIENDLY_STABLE (P), with the reverse cells (WHOLE = TREND_FRIENDLY_STABLE
 * while CUT = one of those two, R) near-empty. Grading, fixed now: P + R < 10 is UNDERPOWERED; R * 4 <= P is CONFIRMED;
 * R * 2 >= P is REFUTED (symmetric or reversed: the starvation hypothesis is wrong); anything between is UNDECIDED.
 * The headline is A (cut side, the engine's input) against B (whole side); A' against B is reported beside it.
 * PREVIOUSLY the headline was A' x B; NOW A x B; REASON: Langston 1587100430804984039 item 2 — A is what the engine was
 * served (`xstock-ohlc-cache.ts:353-362`), and A' under its old 24-clock-bucket boundary held no cut at all. Changed
 * before any graded data (the only moments seen are PREDICTION_SEEN, never graded).
 */
export const PREDICTION = {
  calm: REGIMES.TREND_FRIENDLY_STABLE,
  agitated: [REGIMES.IMPULSE_EXPANSION, REGIMES.HIGH_VOLATILITY_UNSTABLE],
  minCells: 10,
} as const;
export type PredictionVerdict = 'CONFIRMED' | 'REFUTED' | 'UNDECIDED' | 'UNDERPOWERED';
/**
 * Moments whose A vs B regimes were SEEN before `PREDICTION` was written (ANALYST 1587083...: the Dec 22 engine smoke printed
 * an A -> B transition table, 15 moments, one off-diagonal). They are never graded against the prediction. Inclusive.
 */
export const PREDICTION_SEEN = [{ fromIso: '2026-12-22T22:52:00Z', toIso: '2026-12-22T23:52:00Z' }] as const;
export function predictionGradable(tMs: number): boolean {
  return !PREDICTION_SEEN.some((w) => tMs >= Date.parse(w.fromIso) && tMs <= Date.parse(w.toIso));
}

/**
 * The newest bucket start the store still holds WHOLE at time t: the write-back rewrites the newest 24 buckets every cycle
 * (`xstock-ohlc-cache.ts:132`, `:370`) and the oldest of them is built from minutes after t - 6 h, i.e. cut. So a control
 * window is valid only if it starts at or after bucketOf(t) - 22 buckets at the moment the stored bars are read (ANALYST).
 */
export function controlStillWhole(controlFromMs: number, storedReadMs: number): boolean {
  return controlFromMs >= bucketOf(storedReadMs) - 22 * BUCKET_MS;
}

/** Grades the prediction on a matrix whose rows are the CUT arm and columns the WHOLE arm. */
export function gradePrediction(cutByWhole: Record<string, Record<string, number>>): { predicted: number; reverse: number; verdict: PredictionVerdict } {
  const cell = (x: string, y: string) => cutByWhole[x]?.[y] ?? 0;
  const predicted = PREDICTION.agitated.reduce((s, a) => s + cell(PREDICTION.calm, a), 0);
  const reverse = PREDICTION.agitated.reduce((s, a) => s + cell(a, PREDICTION.calm), 0);
  const verdict: PredictionVerdict = predicted + reverse < PREDICTION.minCells ? 'UNDERPOWERED'
    : reverse * 4 <= predicted ? 'CONFIRMED' : reverse * 2 >= predicted ? 'REFUTED' : 'UNDECIDED';
  return { predicted, reverse, verdict };
}

/** The moments: every `stepMs` from `fromMs` to `toMs` inclusive. */
export function momentsOf(fromMs: number, toMs: number, stepMs: number): number[] {
  if (!(toMs >= fromMs) || !(stepMs > 0)) throw new Error('momentsOf: empty or backwards range');
  const out: number[] = [];
  for (let t = fromMs; t <= toMs; t += stepMs) out.push(t);
  return out;
}

// ── The read's SQL (run through dt-sql only, one statement at a time, each call under its own statement timeout) ──

function plainList(symbols: readonly string[]): string {
  if (symbols.length === 0) throw new Error('no symbols');
  const dupes = [...new Set(symbols.filter((s, i) => symbols.indexOf(s) !== i))];
  if (dupes.length) throw new Error(`duplicate symbol(s) ${dupes.join(', ')}`);
  return symbols.map((s) => {
    if (!/^[A-Za-z0-9._/-]+$/.test(s)) throw new Error(`symbol not in the plain form: ${JSON.stringify(s)}`);
    return `'${s}'`;
  }).join(', ');
}

/** Every stored 1m row in [fromIso, toIso), every version, with its visibility time. Bounded by the (symbol, interval_begin) index. */
export function minutesSql(symbols: readonly string[], fromIso: string, toIso: string): string {
  return assertNoBackslash(`SELECT symbol, id, (extract(epoch from interval_begin) * 1000)::bigint AS ib_ms,
       (extract(epoch from captured_at) * 1000)::bigint AS captured_ms,
       (extract(epoch from greatest(captured_at, arrived_at)) * 1000)::bigint AS visible_ms,
       open, high, low, close, volume
  FROM xstock_spot_ohlc_1m
 WHERE symbol IN (${plainList(symbols)})
   AND interval_begin >= ${isoLiteral(fromIso)} AND interval_begin < ${isoLiteral(toIso)}
 ORDER BY symbol, interval_begin, captured_at, id;`);
}

/**
 * The whole recount: one bar per 15m bucket from every 1m minute in [fromIso, toIso), deduped as the aggregator does
 * (newest by captured_at, id), with the minute count beside it. fromIso and toIso must sit on bucket boundaries.
 */
export function wholeSql(symbols: readonly string[], fromIso: string, toIso: string): string {
  for (const iso of [fromIso, toIso]) if (Date.parse(iso) % BUCKET_MS !== 0) throw new Error(`wholeSql: ${iso} is not on a 15m boundary`);
  return assertNoBackslash(`WITH deduped AS (
  SELECT DISTINCT ON (symbol, interval_begin) symbol, interval_begin, open, high, low, close, volume
    FROM xstock_spot_ohlc_1m
   WHERE symbol IN (${plainList(symbols)})
     AND interval_begin >= ${isoLiteral(fromIso)} AND interval_begin < ${isoLiteral(toIso)}
   ORDER BY symbol, interval_begin, captured_at DESC, id DESC
)
SELECT symbol, (floor(extract(epoch from interval_begin) / 900) * 900 * 1000)::bigint AS timestamp,
       (array_agg(open ORDER BY interval_begin))[1] AS open, max(high) AS high, min(low) AS low,
       (array_agg(close ORDER BY interval_begin DESC))[1] AS close, sum(volume) AS volume, count(*) AS minutes
  FROM deduped
 GROUP BY symbol, floor(extract(epoch from interval_begin) / 900)
 ORDER BY symbol, timestamp;`);
}

/**
 * KD-286's recount, before the fix (Langston 1587076697902026874): per stored 15m bar starting in [fromIso, gradeToIso), the
 * whole recount from the deduped 1m record and `tail_j`, the largest j for which the bucket's LAST j minutes reproduce the
 * stored volume, high and low (to compareToWhole's 1e-9 relative tolerance), and `head_j`, the same for the FIRST j minutes
 * (ANALYST design review point 1: a bar written mid-bucket and never rewritten). `source_bar_count` NEVER grades content (the legacy
 * write-back writes a literal 0); it is read for PROVENANCE only (Langston 1587116241678766272, r3 ruling item 2): the prewarm writes the real
 * count and the write-back keeps it. Cited at the SERVING build `cb572666b`, which wrote the rows read (Langston 1587182301761114218
 * item 2: quote each line beside its number; the shared head and this branch moved these lines): the prewarm counts it,
 * `scripts/b-new-34b-prewarm-snapshot.ts:160` "COUNT(*) AS source_bar_count", and its conflict update sets it, `:210`
 * "source_bar_count = EXCLUDED.source_bar_count"; the write-back inserts a literal 0, `server/services/xstock-ohlc-cache.ts:839`
 * "${b.volume}, 0)", and its conflict update omits the column, `:819` "The ON CONFLICT DO UPDATE intentionally OMITS
 * source_bar_count"; the restart prewarm is `server/services/session-lifecycle-controller.ts:430`
 * "runPrewarmWithCircuitBreaker({ lookbackDays: 14, tag: 'RESTART' })" (shutdown `:377`, tag 'SHUTDOWN'). So
 * `source_bar_count > 0` means the prewarm wrote the bucket and nothing has re-counted it since. A certified row is checked against
 * its own aggregate revision (item 3(c)), in three states (Langston 1587148477740351671 fold 1): `cert_revision_found` is false when
 * no revision row matches the row's aggregate_revision_id, bucket and 15-minute interval (a dangling link, a different fault from an
 * overwrite); when found, `cert_content_ok` is true only when its open, high, low, close, volume and aggregate_hash equal the
 * snapshot row's (null-safe), the direct witness of whether a legacy write replaced a certified row's content. Both are null on an
 * uncertified row. The revision join carries the graded range as constants so the planner prunes the daily partitions (fold 2).
 * `gradeToIso` must leave the arrival lag behind it (the caller passes a boundary at least 20 minutes after the last graded
 * bucket closed); the forming bucket is never graded. Classified by `classifyRecount`.
 */
export function recountSql(symbols: readonly string[], fromIso: string, gradeToIso: string): string {
  for (const iso of [fromIso, gradeToIso]) if (Date.parse(iso) % BUCKET_MS !== 0) throw new Error(`recountSql: ${iso} is not on a 15m boundary`);
  return assertNoBackslash(`WITH deduped AS (
  SELECT DISTINCT ON (symbol, interval_begin) symbol, interval_begin, open, high, low, close, volume
    FROM xstock_spot_ohlc_1m
   WHERE symbol IN (${plainList(symbols)})
     AND interval_begin >= ${isoLiteral(fromIso)} AND interval_begin < ${isoLiteral(gradeToIso)}
   ORDER BY symbol, interval_begin, captured_at DESC, id DESC
), tails AS (
  SELECT symbol, to_timestamp(floor(extract(epoch from interval_begin) / 900) * 900) AS bucket_ts,
         row_number() OVER w AS j, sum(volume) OVER w AS tail_volume, max(high) OVER w AS tail_high, min(low) OVER w AS tail_low,
         open AS tail_open, first_value(close) OVER w AS tail_close,
         row_number() OVER h AS hj, sum(volume) OVER h AS head_volume, max(high) OVER h AS head_high, min(low) OVER h AS head_low,
         first_value(open) OVER h AS head_open,
         count(*) OVER (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900)) AS minutes
    FROM deduped
  WINDOW w AS (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900) ORDER BY interval_begin DESC
               ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW),
         h AS (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900) ORDER BY interval_begin ASC
               ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
)
SELECT s.symbol, (extract(epoch from s.bucket_ts) * 1000)::bigint AS timestamp,
       s.volume AS stored_volume, s.high AS stored_high, s.low AS stored_low, (s.aggregate_revision_id IS NOT NULL) AS certified,
       s.open AS stored_open, s.close AS stored_close, (extract(epoch from s.captured_at) * 1000)::bigint AS captured_ms,
       s.source_bar_count,
       CASE WHEN s.aggregate_revision_id IS NULL THEN NULL ELSE (a.aggregate_revision_id IS NOT NULL) END AS cert_revision_found,
       CASE WHEN s.aggregate_revision_id IS NULL OR a.aggregate_revision_id IS NULL THEN NULL
            ELSE (a.open IS NOT DISTINCT FROM s.open AND a.high IS NOT DISTINCT FROM s.high AND a.low IS NOT DISTINCT FROM s.low
                  AND a.close IS NOT DISTINCT FROM s.close AND a.volume IS NOT DISTINCT FROM s.volume
                  AND a.aggregate_hash IS NOT DISTINCT FROM s.aggregate_hash) END AS cert_content_ok,
       w.tail_volume AS whole_volume, w.tail_high AS whole_high, w.tail_low AS whole_low, w.minutes,
       w.tail_open AS whole_open, w.tail_close AS whole_close,
       (SELECT max(t.j) FROM tails t
         WHERE t.symbol = s.symbol AND t.bucket_ts = s.bucket_ts
           AND abs(t.tail_volume - s.volume) <= 1e-9 * greatest(1, abs(t.tail_volume), abs(s.volume))
           AND abs(t.tail_high - s.high) <= 1e-9 * greatest(1, abs(t.tail_high), abs(s.high))
           AND abs(t.tail_low - s.low) <= 1e-9 * greatest(1, abs(t.tail_low), abs(s.low))
           AND abs(t.tail_open - s.open) <= 1e-9 * greatest(1, abs(t.tail_open), abs(s.open))) AS tail_j,
       (SELECT max(t.hj) FROM tails t
         WHERE t.symbol = s.symbol AND t.bucket_ts = s.bucket_ts
           AND abs(t.head_volume - s.volume) <= 1e-9 * greatest(1, abs(t.head_volume), abs(s.volume))
           AND abs(t.head_high - s.high) <= 1e-9 * greatest(1, abs(t.head_high), abs(s.high))
           AND abs(t.head_low - s.low) <= 1e-9 * greatest(1, abs(t.head_low), abs(s.low))
           AND abs(t.head_open - s.open) <= 1e-9 * greatest(1, abs(t.head_open), abs(s.open))) AS head_j
  FROM xstock_spot_ohlc_15m_snapshot s
  LEFT JOIN tails w ON w.symbol = s.symbol AND w.bucket_ts = s.bucket_ts AND w.j = w.minutes
  LEFT JOIN xstock_bar_aggregate_revision a
    ON a.aggregate_revision_id = s.aggregate_revision_id AND a.bucket_ts = s.bucket_ts AND a.interval_minutes = 15
   AND a.bucket_ts >= ${isoLiteral(fromIso)} AND a.bucket_ts < ${isoLiteral(gradeToIso)}
 WHERE s.symbol IN (${plainList(symbols)})
   AND s.bucket_ts >= ${isoLiteral(fromIso)} AND s.bucket_ts < ${isoLiteral(gradeToIso)}
 ORDER BY s.symbol, s.bucket_ts;`);
}

export type RecountOutcome = 'match' | 'cut' | 'head' | 'unexplained' | 'no-source';
export const RECOUNT_OUTCOMES: readonly RecountOutcome[] = ['match', 'cut', 'head', 'unexplained', 'no-source'];
/**
 * KD-286's classes (design r2, ANALYST review): match: the whole bucket reproduces the stored bar. cut: only the bucket's LAST
 * j < minutes minutes do (the #707 thinning signature). head: only its FIRST j < minutes do (written mid-bucket, never
 * rewritten; also a fault). unexplained: nothing reproduces it (late minutes, vendor revision, anything else; NOT presumed
 * innocent, sampled like cut). no-source: the 1m record holds no minute for the bucket. OPEN IS COMPARED (Langston
 * 1587103154460430581 item 2): a tail cut always moves the open to a later minute's, so a cut whose lost minutes had zero
 * volume and stayed inside the kept range still classes cut unless the price did not move. LIMIT: a cut that loses only
 * flat, zero-volume minutes reproduces every field and classes match. CLOSE IS NOT COMPARED; it is the control: a tail cut
 * keeps the last minute, so a bar classed cut whose close differs from the whole close was misclassified (`closeMismatch`).
 */
export function classifyRecount(r: { minutes: number | null; tailJ: number | null; headJ?: number | null }): RecountOutcome {
  if (r.minutes === null || r.minutes === 0) return 'no-source';
  if (r.tailJ === r.minutes || r.headJ === r.minutes) return 'match';
  if (r.tailJ !== null && r.tailJ > 0 && r.tailJ < r.minutes) return 'cut';
  if (r.headJ != null && r.headJ > 0 && r.headJ < r.minutes) return 'head';
  return 'unexplained';
}

export interface RecountRow { symbol: string; timestamp: number; storedVolume: number; storedHigh: number; storedLow: number; certified: boolean; wholeVolume: number | null; wholeHigh: number | null; wholeLow: number | null; minutes: number | null; tailJ: number | null; headJ: number | null;
  storedOpen?: number; storedClose?: number; wholeOpen?: number | null; wholeClose?: number | null; capturedMs?: number | null;
  sourceBarCount?: number | null; certRevisionFound?: boolean | null; certContentOk?: boolean | null }
/**
 * The control record: counts per class (bars, symbols, certified), a deterministic sample (every k-th in symbol, time order,
 * at most `sampleSize`) of each fault-or-unknown class (cut, head, unexplained) with stored and recounted values, and the
 * KNOWN-GOOD ARM (ANALYST design review point 3): bars starting at or after `knownGoodFromMs` were still inside the overlay
 * when the stored bars were read, so the store holds them whole; they must class match (no cut, no head, match share at
 * least 0.95) or the run reports the CHECK as broken, not the store. Known-good bars are summarised apart, never pooled.
 * EXPOSURE SINCE THE LAST PREWARM: the SHUTDOWN/RESTART prewarm writes the newest 240 15m buckets (60 at 60m) found in a
 * 14-day scan (`b-new-34b-prewarm-snapshot.ts:11-12`, `:99`, `:140-141`, `:168`); 14 days is the scan, not the rebuilt span,
 * so the rebuilt boundary is a bucket COUNT. Its scan edge is the same unfloored arithmetic as #707, so the prewarm's own
 * oldest bucket can be a tail cut (Langston 1587103154460430581 item 1): a beforePrewarm cut at a symbol's oldest prewarm
 * bucket is the prewarm's, not the write-back's. The first write-back after a prewarm at P rewrites from bucketOf(P) - 23
 * buckets, so buckets at or after that boundary are EXPOSED. `hoursSincePrewarm` is recorded.
 * PREWARM EDGE, PER SYMBOL (Langston 1587140647234576497 BLOCK-2): the scan edge is per (symbol, interval) and is decided
 * from each symbol's own prewarm rows (`prewarmEdgeMs`); a symbol whose oldest prewarm bucket sits on its 14-day scan edge
 * holds the prewarm's own tail cut there, and that one bar is EXCLUDED from every graded tally and reported apart. At 15m
 * the 240 cap never bound on Dec 28 (the oldest bucket is the data start or the scan edge); at 60m 414 of 471 sat at the 60
 * cap, so the scan edge cannot arise there (Langston's measure). This harness grades 15m only; 60m is deferred.
 * WRITE-BACK PASSES ARE VISIBLE (Langston CHANGES-3): the upsert sets captured_at = NOW() (`xstock-snapshot-upsert.ts:69`),
 * so each pass shows as a (symbol, minute) cluster, counted per symbol with the symbols touched (`writeBack`). What is NOT
 * recoverable is how many times one bucket was rewritten: the last write wins.
 * KNOWN-GOOD LIVENESS (Langston, non-blocking): the arm counts only if a write-back pass wrote inside it — at least one
 * known-good bar captured at or after its start — else NOT LIVE (a quiet store reads match without testing anything).
 * The arm takes UNCERTIFIED bars only (Langston non-blocking (c)): the legacy upsert's `WHERE cur.aggregate_revision_id IS
 * NULL` does not guarantee a certified row is whole, so pooling them would turn the arm's verdict into CHECK BROKEN the day
 * the certified writer goes live (P8). Certified bars in the arm's span are counted, never graded there.
 */
export function summarizeRecount(rows: readonly RecountRow[], sampleSize = 50, knownGoodFromMs: number | null = null, lastPrewarmMs: number | null = null, readMs: number | null = null, firstWriteBackMs: number | null = null,
  prewarm: readonly PrewarmSymbol[] | null = null) {
  const tally = (rs: readonly RecountRow[]) => {
    const byOutcome = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, { bars: 0, symbols: 0, certified: 0 }])) as Record<RecountOutcome, { bars: number; symbols: number; certified: number }>;
    const syms = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, new Set<string>()])) as Record<RecountOutcome, Set<string>>;
    const of: Record<string, RecountRow[]> = { cut: [], head: [], unexplained: [] };
    const closeMismatch = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, 0])) as Record<RecountOutcome, number>;
    for (const r of rs) {
      const o = classifyRecount(r);
      if (r.storedClose != null && r.wholeClose != null && Math.abs(r.storedClose - r.wholeClose) > 1e-9 * Math.max(1, Math.abs(r.storedClose), Math.abs(r.wholeClose))) closeMismatch[o]++;
      byOutcome[o].bars++;
      if (r.certified) byOutcome[o].certified++;
      syms[o].add(r.symbol);
      if (o in of) of[o].push(r);
    }
    for (const o of RECOUNT_OUTCOMES) byOutcome[o].symbols = syms[o].size;
    const sample = (list: RecountRow[], kept: (r: RecountRow) => number | null) => {
      const sorted = [...list].sort((a, b) => (a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : a.timestamp - b.timestamp));
      const step = Math.max(1, Math.ceil(sorted.length / sampleSize));
      return sorted.filter((_, i) => i % step === 0).slice(0, sampleSize)
        .map((r) => ({ ...r, iso: new Date(r.timestamp).toISOString(), lostMinutes: kept(r) === null ? null : (r.minutes ?? 0) - (kept(r) as number) }));
    };
    return {
      bars: rs.length, symbols: new Set(rs.map((r) => r.symbol)).size, byOutcome, closeMismatch,
      samples: { cut: sample(of.cut, (r) => r.tailJ), head: sample(of.head, (r) => r.headJ), unexplained: sample(of.unexplained, () => null) },
    };
  };
  const edges = new Map<string, number>();
  for (const p of prewarm ?? []) { const e = prewarmEdgeMs(p); if (e !== null) edges.set(p.symbol, e); }
  const isEdge = (r: RecountRow) => edges.get(r.symbol) === r.timestamp;
  const excluded = rows.filter(isEdge);
  const all = rows.filter((r) => !isEdge(r));
  const graded = knownGoodFromMs === null ? all : all.filter((r) => r.timestamp < knownGoodFromMs);
  const inArm = knownGoodFromMs === null ? [] : all.filter((r) => r.timestamp >= knownGoodFromMs);
  const good = inArm.filter((r) => !r.certified);
  const g = tally(good);
  const share = g.bars === 0 ? null : g.byOutcome.match.bars / g.bars;
  const writtenInside = knownGoodFromMs === null ? 0 : good.filter((r) => r.capturedMs != null && r.capturedMs >= knownGoodFromMs).length;
  const knownGood = knownGoodFromMs === null
    ? { verdict: 'NOT RUN' as const }
    : { fromIso: new Date(knownGoodFromMs).toISOString(), ...g, matchShare: share, writtenInside, certifiedLeftOut: inArm.length - good.length,
        verdict: g.bars === 0 ? ('EMPTY' as const) : writtenInside === 0 ? ('NOT LIVE' as const)
          : g.byOutcome.cut.bars === 0 && g.byOutcome.head.bars === 0 && (share as number) >= 0.95 ? ('PASS' as const) : ('CHECK BROKEN' as const) };
  const boundary = lastPrewarmMs === null ? null : bucketOf(lastPrewarmMs) - (WRITE_BACK_BUCKETS - 1) * BUCKET_MS;
  // The split uses bucketOf(P) - 23 where the FIRST write-back after the prewarm decides; that substitution holds only when the
  // write-back follows within one bucket (Langston r3 ruling item 1: measured 2 s on Dec 28). Otherwise the split is VOID.
  const writeBackGapMs = lastPrewarmMs === null || firstWriteBackMs === null ? null : firstWriteBackMs - lastPrewarmMs;
  const byExposure = boundary === null
    ? { verdict: 'NOT SPLIT: no last-prewarm time given' as const }
    : writeBackGapMs === null || writeBackGapMs < 0 || writeBackGapMs > BUCKET_MS
    ? { verdict: 'VOID: no write-back within one bucket after the prewarm' as const, lastPrewarmIso: new Date(lastPrewarmMs as number).toISOString(),
        firstWriteBackIso: firstWriteBackMs === null ? null : new Date(firstWriteBackMs).toISOString() }
    : { firstWriteBackIso: new Date(firstWriteBackMs as number).toISOString(), writeBackGapSeconds: (writeBackGapMs as number) / 1000, lastPrewarmIso: new Date(lastPrewarmMs as number).toISOString(), exposedFromIso: new Date(boundary).toISOString(),
        hoursSincePrewarm: readMs === null ? null : (readMs - (lastPrewarmMs as number)) / 3_600_000,
        sincePrewarm: tally(graded.filter((r) => r.timestamp >= boundary)), beforePrewarm: tally(graded.filter((r) => r.timestamp < boundary)) };
  // Arrival-lag check (Langston 1587100430804984039): each class counted by the bar's age at the read (from the bucket's end).
  // A rise of head or unexplained concentrated in the youngest band says the 20-minute lag is too short.
  const ageBands = (set: readonly RecountRow[], at: number) => AGE_BANDS_H.map(([lo, hi]) => {
    const rs = set.filter((r) => { const h = (at - (r.timestamp + BUCKET_MS)) / 3_600_000; return h >= lo && h < hi; });
    const counts = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, 0])) as Record<RecountOutcome, number>;
    for (const r of rs) counts[classifyRecount(r)]++;
    return { hours: `${lo}-${hi === Infinity ? 'more' : hi}`, bars: rs.length, ...counts };
  });
  const byAge = readMs === null
    ? { verdict: 'NOT RUN: no read time given' as const }
    : { readIso: new Date(readMs).toISOString(), bands: ageBands(all, readMs) };
  // Certified split (Langston r3 ruling item 3): a property of the SERVING build, whose legacy write-back has no certified-row
  // guard. The certified count comes FIRST; zero makes the split vacuous, never "0 certified faults".
  const certifiedRows = rows.filter((r) => r.certified);
  const certified = {
    property_of: 'the serving build (the legacy write-back at the serving sha has no certified-row guard)',
    certifiedBars: certifiedRows.length,
    verdict: certifiedRows.length === 0 ? ('VACUOUS: no certified bar in range' as const) : ('CHECKED' as const),
    // three states (fold 1): a certified row whose revision row is missing is a dangling link, never an overwrite
    revisionMissing: certifiedRows.filter((r) => r.certRevisionFound === false).length,
    contentMatchesRevision: certifiedRows.filter((r) => r.certRevisionFound !== false && r.certContentOk === true).length,
    contentDiffersFromRevision: certifiedRows.filter((r) => r.certRevisionFound !== false && r.certContentOk === false).length,
    missing: certifiedRows.filter((r) => r.certRevisionFound === false).slice(0, sampleSize).map((r) => ({ symbol: r.symbol, iso: new Date(r.timestamp).toISOString() })),
    differing: certifiedRows.filter((r) => r.certRevisionFound !== false && r.certContentOk === false).slice(0, sampleSize).map((r) => ({ symbol: r.symbol, iso: new Date(r.timestamp).toISOString() })),
  };
  // Prewarm provenance (item 2): source_bar_count > 0 = written by the prewarm and not re-counted since. 15m only.
  const pw = rows.filter((r) => (r.sourceBarCount ?? 0) > 0);
  const oldestBySymbol = new Map<string, number>();
  for (const r of pw) oldestBySymbol.set(r.symbol, Math.min(oldestBySymbol.get(r.symbol) ?? Infinity, r.timestamp));
  const oldest = [...oldestBySymbol.values()];
  const prewarmWritten = {
    interval: '15m (60m not read)', bars: pw.length, symbols: oldestBySymbol.size,
    oldestBucketIso: oldest.length ? new Date(Math.min(...oldest)).toISOString() : null,
    newestOfSymbolOldestIso: oldest.length ? new Date(Math.max(...oldest)).toISOString() : null,
    byOutcome: Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, pw.filter((r) => classifyRecount(r) === o).length])),
    // the edge bucket per symbol: the oldest prewarm-written bucket, which is a tail cut on a sparse name
    edgeBucket: Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, pw.filter((r) => r.timestamp === oldestBySymbol.get(r.symbol) && classifyRecount(r) === o).length])),
  };
  const prewarmEdge = prewarm === null
    ? { verdict: 'NOT RUN: no prewarm capture window given' as const }
    : { interval: '15m (60m deferred)', lookbackDays: PREWARM_LOOKBACK_DAYS, symbolsWritten: prewarm.filter((p) => p.rows > 0).length,
        onScanEdge: edges.size, onScanEdgeSymbols: [...edges.keys()].sort().slice(0, sampleSize),
        excludedInRange: excluded.length, excludedByOutcome: Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, excluded.filter((r) => classifyRecount(r) === o).length])),
        // Langston 1587175074157559942: the exclusion lands on the oldest bars, where the age gradient sits; by band, the same bands as
        // byAge, so it can be checked against that gradient rather than only as one total.
        excludedByAge: readMs === null ? ('NOT RUN: no read time given' as const) : ageBands(excluded, readMs) };
  const lastWrite = prewarm === null ? [] : prewarm.map((p) => p.lastCapturedMs).filter((m): m is number => m !== null);
  const writeBack = prewarm === null
    ? { verdict: 'NOT RUN: no prewarm capture window given' as const }
    : { interval: '15m', after: 'the prewarm capture window', symbolsTouched: prewarm.filter((p) => p.writeBackClusters > 0).length,
        symbolsRead: prewarm.length, clusters: prewarm.reduce((n, p) => n + p.writeBackClusters, 0),
        lastCapturedIso: lastWrite.length ? new Date(Math.max(...lastWrite)).toISOString() : null,
        limit: 'how many times one bucket was rewritten is not recoverable: the last write wins' };
  return { ...tally(graded), knownGood, byExposure, byAge, certified, prewarmWritten, prewarmEdge, writeBack };
}

/** The restart/shutdown prewarm's scan, in days (`session-lifecycle-controller.ts:382`, `:436` lookbackDays: 14). */
export const PREWARM_LOOKBACK_DAYS = 14;
/**
 * One symbol's 15m prewarm footprint (`prewarmSql`): its oldest bucket written inside the prewarm capture window and the
 * first captured_at there, the rows written, and the (symbol, minute) captured_at clusters written after the window.
 */
export interface PrewarmSymbol { symbol: string; oldestMs: number | null; firstCapturedMs: number | null; rows: number; writeBackClusters: number; lastCapturedMs: number | null }
/**
 * The symbol's scan-edge bucket when its oldest prewarm bucket sits on the edge, else null. The scan keeps minutes with
 * interval_begin > NOW() - 14 days (serving build `cb572666b`, `b-new-34b-prewarm-snapshot.ts:140`
 * "AND interval_begin > NOW() - ($2::int * INTERVAL '1 day')"), and that NOW() precedes the upsert's captured_at,
 * so the edge bucket is at or before bucketOf(captured_at - 14 days); a bucket starting before the scan start lost its
 * earlier minutes (a tail cut). LIMIT: if the scan-to-upsert lag crossed a 15m boundary, a bucket one later is read as on
 * the edge too; the lag is seconds, so this is rare and it errs toward excluding a bar, never toward grading a cut one.
 */
export function prewarmEdgeMs(p: PrewarmSymbol): number | null {
  if (p.oldestMs === null || p.firstCapturedMs === null || p.rows === 0) return null;
  return p.oldestMs <= bucketOf(p.firstCapturedMs - PREWARM_LOOKBACK_DAYS * 86_400_000) ? p.oldestMs : null;
}
/** Per symbol, the prewarm footprint of `PrewarmSymbol`, from the 15m store's captured_at; [capFromIso, capToIso) is the window. */
export function prewarmSql(symbols: readonly string[], capFromIso: string, capToIso: string): string {
  const inWin = `captured_at >= ${isoLiteral(capFromIso)} AND captured_at < ${isoLiteral(capToIso)}`;
  return assertNoBackslash(`SELECT symbol,
       (extract(epoch from min(bucket_ts) FILTER (WHERE ${inWin})) * 1000)::bigint AS prewarm_oldest_ms,
       (extract(epoch from min(captured_at) FILTER (WHERE ${inWin})) * 1000)::bigint AS prewarm_first_captured_ms,
       count(*) FILTER (WHERE ${inWin}) AS prewarm_rows,
       count(DISTINCT date_trunc('minute', captured_at)) FILTER (WHERE captured_at >= ${isoLiteral(capToIso)}) AS writeback_clusters,
       (extract(epoch from max(captured_at)) * 1000)::bigint AS last_captured_ms
  FROM xstock_spot_ohlc_15m_snapshot
 WHERE symbol IN (${plainList(symbols)})
 GROUP BY symbol
 ORDER BY symbol;`);
}
/** Age bands, in hours since the bucket closed, for the recount's arrival-lag check. */
export const AGE_BANDS_H: ReadonlyArray<readonly [number, number]> = [[0, 1], [1, 2], [2, 6], [6, 24], [24, 72], [72, Infinity]];

/** The stored 15m snapshot bars per symbol in [fromIso, toIso), with the columns that say whether a row is certified. */
export function storedSql(symbols: readonly string[], fromIso: string, toIso: string): string {
  return assertNoBackslash(`SELECT symbol, (extract(epoch from bucket_ts) * 1000)::bigint AS timestamp, open, high, low, close, volume,
       (extract(epoch from captured_at) * 1000)::bigint AS captured_ms, aggregate_revision_id
  FROM xstock_spot_ohlc_15m_snapshot
 WHERE symbol IN (${plainList(symbols)})
   AND bucket_ts >= ${isoLiteral(fromIso)} AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol, bucket_ts;`);
}
