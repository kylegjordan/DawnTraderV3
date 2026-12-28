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
 *   ARM A' — what the engine actually read (Langston 1587072025560748063): the newest RECENT_RECOUNT_BUCKETS (24) bucket
 *     starts ending at bucketOf(t), the forming bucket included, rebuilt from 1m rows visible by `t` with no cut, and every
 *     older bucket as stored. A bucket is served whole while it sits inside the live overlay (`xstock-ohlc-cache.ts`
 *     NARROW_OVERLAY_HOURS_15M = 6, WRITE_BACK_RECENT_BUCKETS_15M = 24) and keeps its last write once it leaves it, so
 *     arm A applies the stored value to buckets the engine read whole. A' vs B answers whether the live classifier was
 *     misled; A vs B sizes the fix; A vs A' is store error that never reached a decision.
 * All three arms then run the engine's own DBS and context code (`regime-ab-707.w20c.ts`).
 *
 * POSITIVE CONTROL (`positiveControl`): on a window of buckets that were still inside the overlay when the read ran, the
 * stored bars must equal the whole recount (every bucket matched, at least one compared). Arm A and arm B agree there by
 * construction in this harness, so comparing them could not fail; stored against recount can, because the stored rows
 * were written by the real aggregator. A FAIL means the recount (dedupe, bucket alignment, weighting) is wrong, and the
 * regime result is then about the instrument, not the cut.
 * NAMED PREDICTION (`PREDICTION`, written before the run): see its comment. Graded on A' x B (the headline) and on A x B.
 *
 * LIMITS, stated with the result:
 *   - a 1m row's captured_at and arrived_at are its LATEST write and arrival, so a minute rewritten after `t` is left out
 *     of both arms at `t` even though an earlier version was readable then. Counted per moment (`lateOrRevised`).
 *   - Pass timing: the engine's passes run on a 5-minute cache life, not exactly at each `t`.
 *   - Visibility is greatest(captured_at, arrived_at) (written AND received), slightly stricter than arrived_at alone.
 *     A row with neither cannot be placed in time; it is left out and counted (`nullVisible`).
 */

import { assertNoBackslash, isoLiteral } from './extract-sql';

export const BUCKET_MS = 900_000;
export const LIVE_WINDOW_MS = 6 * 3_600_000;
export const MAX_BARS = 240;
/** Arm A': the bucket count the live overlay serves whole (`xstock-ohlc-cache.ts` WRITE_BACK_RECENT_BUCKETS_15M). */
export const RECENT_RECOUNT_BUCKETS = 24;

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
 * ARM A': the newest `recentBuckets` bucket starts ending at bucketOf(t) (the forming bucket included) rebuilt from 1m rows
 * visible by `t`, whole; every older bucket as stored.
 */
export function armAPrime(t: number, stored: readonly Bar[], rows: readonly Row1m[], recentBuckets = RECENT_RECOUNT_BUCKETS, maxBars = MAX_BARS): { bars: Bar[]; counts: MinuteCounts; boundaryMs: number } {
  if (!Number.isInteger(recentBuckets) || recentBuckets < 1) throw new Error('armAPrime: recentBuckets must be a positive whole number');
  const boundaryMs = bucketOf(t) - (recentBuckets - 1) * BUCKET_MS;
  const counts: MinuteCounts = { nullVisible: 0, lateOrRevised: 0 };
  const recent = aggregate(minutesAt(rows, t, (ib) => ib >= boundaryMs, counts));
  return { bars: mergeNewestWins(stored.filter((b) => b.timestamp < boundaryMs), recent, maxBars), counts, boundaryMs };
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
 * The headline is A' (cut side) against B (whole side); A against B is reported beside it.
 */
export const PREDICTION = {
  calm: 'TREND_FRIENDLY_STABLE',
  agitated: ['IMPULSE_EXPANSION', 'HIGH_VOLATILITY_UNSTABLE'],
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
 * (ANALYST design review point 1: a bar written mid-bucket and never rewritten). Never reads `source_bar_count` (the legacy overlay writes a literal 0 there).
 * `gradeToIso` must leave the arrival lag behind it (the caller passes a boundary at least 20 minutes after the last graded
 * bucket closed); the forming bucket is never graded. Classified by `classifyRecount`.
 */
export function recountSql(symbols: readonly string[], fromIso: string, gradeToIso: string): string {
  for (const iso of [fromIso, gradeToIso]) if (Date.parse(iso) % BUCKET_MS !== 0) throw new Error(`recountSql: ${iso} is not on a 15m boundary`);
  return assertNoBackslash(`WITH deduped AS (
  SELECT DISTINCT ON (symbol, interval_begin) symbol, interval_begin, high, low, volume
    FROM xstock_spot_ohlc_1m
   WHERE symbol IN (${plainList(symbols)})
     AND interval_begin >= ${isoLiteral(fromIso)} AND interval_begin < ${isoLiteral(gradeToIso)}
   ORDER BY symbol, interval_begin, captured_at DESC, id DESC
), tails AS (
  SELECT symbol, to_timestamp(floor(extract(epoch from interval_begin) / 900) * 900) AS bucket_ts,
         row_number() OVER w AS j, sum(volume) OVER w AS tail_volume, max(high) OVER w AS tail_high, min(low) OVER w AS tail_low,
         row_number() OVER h AS hj, sum(volume) OVER h AS head_volume, max(high) OVER h AS head_high, min(low) OVER h AS head_low,
         count(*) OVER (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900)) AS minutes
    FROM deduped
  WINDOW w AS (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900) ORDER BY interval_begin DESC
               ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW),
         h AS (PARTITION BY symbol, floor(extract(epoch from interval_begin) / 900) ORDER BY interval_begin ASC
               ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
)
SELECT s.symbol, (extract(epoch from s.bucket_ts) * 1000)::bigint AS timestamp,
       s.volume AS stored_volume, s.high AS stored_high, s.low AS stored_low, (s.aggregate_revision_id IS NOT NULL) AS certified,
       w.tail_volume AS whole_volume, w.tail_high AS whole_high, w.tail_low AS whole_low, w.minutes,
       (SELECT max(t.j) FROM tails t
         WHERE t.symbol = s.symbol AND t.bucket_ts = s.bucket_ts
           AND abs(t.tail_volume - s.volume) <= 1e-9 * greatest(1, abs(t.tail_volume), abs(s.volume))
           AND abs(t.tail_high - s.high) <= 1e-9 * greatest(1, abs(t.tail_high), abs(s.high))
           AND abs(t.tail_low - s.low) <= 1e-9 * greatest(1, abs(t.tail_low), abs(s.low))) AS tail_j,
       (SELECT max(t.hj) FROM tails t
         WHERE t.symbol = s.symbol AND t.bucket_ts = s.bucket_ts
           AND abs(t.head_volume - s.volume) <= 1e-9 * greatest(1, abs(t.head_volume), abs(s.volume))
           AND abs(t.head_high - s.high) <= 1e-9 * greatest(1, abs(t.head_high), abs(s.high))
           AND abs(t.head_low - s.low) <= 1e-9 * greatest(1, abs(t.head_low), abs(s.low))) AS head_j
  FROM xstock_spot_ohlc_15m_snapshot s
  LEFT JOIN tails w ON w.symbol = s.symbol AND w.bucket_ts = s.bucket_ts AND w.j = w.minutes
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
 * innocent, sampled like cut). no-source: the 1m record holds no minute for the bucket. LIMIT: a cut or head whose lost
 * minutes had zero volume and stayed inside the kept range reproduces the stored bar exactly and classes as match; it
 * changed nothing the engine reads, so it is harmless, but it is not counted.
 */
export function classifyRecount(r: { minutes: number | null; tailJ: number | null; headJ?: number | null }): RecountOutcome {
  if (r.minutes === null || r.minutes === 0) return 'no-source';
  if (r.tailJ === r.minutes || r.headJ === r.minutes) return 'match';
  if (r.tailJ !== null && r.tailJ > 0 && r.tailJ < r.minutes) return 'cut';
  if (r.headJ != null && r.headJ > 0 && r.headJ < r.minutes) return 'head';
  return 'unexplained';
}

export interface RecountRow { symbol: string; timestamp: number; storedVolume: number; storedHigh: number; storedLow: number; certified: boolean; wholeVolume: number | null; wholeHigh: number | null; wholeLow: number | null; minutes: number | null; tailJ: number | null; headJ: number | null }
/**
 * The control record: counts per class (bars, symbols, certified), a deterministic sample (every k-th in symbol, time order,
 * at most `sampleSize`) of each fault-or-unknown class (cut, head, unexplained) with stored and recounted values, and the
 * KNOWN-GOOD ARM (ANALYST design review point 3): bars starting at or after `knownGoodFromMs` were still inside the overlay
 * when the stored bars were read, so the store holds them whole; they must class match (no cut, no head, match share at
 * least 0.95) or the run reports the CHECK as broken, not the store. Known-good bars are summarised apart, never pooled.
 * EXPOSURE SINCE THE LAST PREWARM (ANALYST 3(c) read, ABT, 12:40Z): the SHUTDOWN/RESTART prewarm rebuilds 14 days whole
 * (`session-lifecycle-controller.ts` RESTART, lookbackDays 14), so the cut re-accumulates only through the session after it.
 * The first write-back after a prewarm at P rewrites from bucketOf(P) - 23 buckets, so buckets at or after that boundary are
 * EXPOSED; older graded buckets were last written whole by the prewarm. The graded set is also split there, so the clean
 * pre-prewarm history never dilutes the cut rate.
 */
export function summarizeRecount(rows: readonly RecountRow[], sampleSize = 50, knownGoodFromMs: number | null = null, lastPrewarmMs: number | null = null) {
  const tally = (rs: readonly RecountRow[]) => {
    const byOutcome = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, { bars: 0, symbols: 0, certified: 0 }])) as Record<RecountOutcome, { bars: number; symbols: number; certified: number }>;
    const syms = Object.fromEntries(RECOUNT_OUTCOMES.map((o) => [o, new Set<string>()])) as Record<RecountOutcome, Set<string>>;
    const of: Record<string, RecountRow[]> = { cut: [], head: [], unexplained: [] };
    for (const r of rs) {
      const o = classifyRecount(r);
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
      bars: rs.length, symbols: new Set(rs.map((r) => r.symbol)).size, byOutcome,
      samples: { cut: sample(of.cut, (r) => r.tailJ), head: sample(of.head, (r) => r.headJ), unexplained: sample(of.unexplained, () => null) },
    };
  };
  const graded = knownGoodFromMs === null ? rows : rows.filter((r) => r.timestamp < knownGoodFromMs);
  const good = knownGoodFromMs === null ? [] : rows.filter((r) => r.timestamp >= knownGoodFromMs);
  const g = tally(good);
  const share = g.bars === 0 ? null : g.byOutcome.match.bars / g.bars;
  const knownGood = knownGoodFromMs === null
    ? { verdict: 'NOT RUN' as const }
    : { fromIso: new Date(knownGoodFromMs).toISOString(), ...g, matchShare: share,
        verdict: g.bars === 0 ? ('EMPTY' as const) : g.byOutcome.cut.bars === 0 && g.byOutcome.head.bars === 0 && (share as number) >= 0.95 ? ('PASS' as const) : ('CHECK BROKEN' as const) };
  const boundary = lastPrewarmMs === null ? null : bucketOf(lastPrewarmMs) - (RECENT_RECOUNT_BUCKETS - 1) * BUCKET_MS;
  const byExposure = boundary === null
    ? { verdict: 'NOT SPLIT: no last-prewarm time given' as const }
    : { lastPrewarmIso: new Date(lastPrewarmMs as number).toISOString(), exposedFromIso: new Date(boundary).toISOString(),
        sincePrewarm: tally(graded.filter((r) => r.timestamp >= boundary)), beforePrewarm: tally(graded.filter((r) => r.timestamp < boundary)) };
  return { ...tally(graded), knownGood, byExposure };
}

/** The stored 15m snapshot bars per symbol in [fromIso, toIso), with the columns that say whether a row is certified. */
export function storedSql(symbols: readonly string[], fromIso: string, toIso: string): string {
  return assertNoBackslash(`SELECT symbol, (extract(epoch from bucket_ts) * 1000)::bigint AS timestamp, open, high, low, close, volume,
       (extract(epoch from captured_at) * 1000)::bigint AS captured_ms, aggregate_revision_id
  FROM xstock_spot_ohlc_15m_snapshot
 WHERE symbol IN (${plainList(symbols)})
   AND bucket_ts >= ${isoLiteral(fromIso)} AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol, bucket_ts;`);
}
