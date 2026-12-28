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
 * Both arms then run the engine's own DBS and context code (`regime-ab-707.w20c.ts`).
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

/** The stored 15m snapshot bars per symbol in [fromIso, toIso), with the columns that say whether a row is certified. */
export function storedSql(symbols: readonly string[], fromIso: string, toIso: string): string {
  return assertNoBackslash(`SELECT symbol, (extract(epoch from bucket_ts) * 1000)::bigint AS timestamp, open, high, low, close, volume,
       (extract(epoch from captured_at) * 1000)::bigint AS captured_ms, aggregate_revision_id
  FROM xstock_spot_ohlc_15m_snapshot
 WHERE symbol IN (${plainList(symbols)})
   AND bucket_ts >= ${isoLiteral(fromIso)} AND bucket_ts < ${isoLiteral(toIso)}
 ORDER BY symbol, bucket_ts;`);
}
