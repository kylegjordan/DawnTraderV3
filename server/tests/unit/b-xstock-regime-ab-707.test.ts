/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B read's pure assembly (`regime-ab-707.ts`).
 * The two arms must differ ONLY where the pre-fix live window cut a bucket, and the visibility rule must keep a minute the
 * aggregator could not yet read out of both arms.
 */
import { describe, it, expect } from 'vitest';
import {
  BUCKET_MS, LIVE_WINDOW_MS, aggregate, armA, armB, atrWindowBounds, bucketOf, mergeNewestWins, minutesAt, minutesSql, storedSql, wholeSql,
  type Bar, type Row1m,
} from '../../scripts/w20c/regime-ab-707';

const MIN = 60_000;
const T0 = Date.parse('2026-12-28T20:00:00Z');

/** One 1m row per minute in [from, to), visible a minute after it closes, price rising by 1 a minute, volume 1. */
function rows(fromMs: number, toMs: number, visibleLagMs = MIN): Row1m[] {
  const out: Row1m[] = [];
  for (let ib = fromMs, i = 0; ib < toMs; ib += MIN, i++) {
    const p = 100 + (ib - fromMs) / MIN;
    out.push({ ibMs: ib, visibleMs: ib + MIN + visibleLagMs, capturedMs: ib + MIN + visibleLagMs, id: i + 1, open: p, high: p + 0.5, low: p - 0.5, close: p + 0.25, volume: 1 });
  }
  return out;
}

describe('aggregate', () => {
  it('builds first-open, max-high, min-low, last-close, summed-volume bars per 15m bucket', () => {
    const bars = aggregate(rows(T0, T0 + 30 * MIN));
    expect(bars.map((b) => b.timestamp)).toEqual([T0, T0 + BUCKET_MS]);
    expect(bars[0]).toEqual({ timestamp: T0, open: 100, high: 114.5, low: 99.5, close: 114.25, volume: 15 });
  });
  it('refuses a minute that appears twice (the caller must dedupe)', () => {
    const r = rows(T0, T0 + 2 * MIN);
    expect(() => aggregate([...r, r[0]])).toThrow(/appears twice/);
  });
});

describe('minutesAt — what the aggregator could read at t', () => {
  it('keeps the newest visible version of a minute and leaves out one not yet visible', () => {
    const base = rows(T0, T0 + 3 * MIN);
    const t = T0 + 20 * MIN;
    const revisedEarly: Row1m = { ...base[1], id: 99, capturedMs: base[1].capturedMs + MIN, visibleMs: base[1].visibleMs! + MIN, volume: 7 };
    const revisedLate: Row1m = { ...base[2], id: 100, capturedMs: t + MIN, visibleMs: t + MIN, volume: 9 };
    const counts = { nullVisible: 0, lateOrRevised: 0 };
    const got = minutesAt([...base, revisedEarly, revisedLate], t, () => true, counts);
    const vol = new Map(got.map((m) => [m.ibMs, m.volume]));
    expect(vol.get(T0 + MIN)).toBe(7); // the later version, visible before t, wins
    expect(vol.get(T0 + 2 * MIN)).toBe(1); // the version visible after t is not used
    expect(counts.lateOrRevised).toBe(0); // an earlier version of that minute was readable
  });
  it('counts a closed minute with no version readable at t, and a row with no visibility time', () => {
    const t = T0 + 40 * MIN;
    const late: Row1m[] = rows(T0, T0 + MIN, 45 * MIN); // visible 46 min after it opened, after t
    const blind: Row1m = { ...rows(T0 + MIN, T0 + 2 * MIN)[0], visibleMs: null };
    const counts = { nullVisible: 0, lateOrRevised: 0 };
    expect(minutesAt([...late, blind], t, () => true, counts)).toEqual([]);
    expect(counts).toEqual({ nullVisible: 1, lateOrRevised: 1 });
  });
});

describe('the two arms', () => {
  // t sits 7 minutes into a bucket, so the pre-fix cutoff t - 6 h is mid-bucket: the #707 cut.
  const t = T0 + 7 * MIN;
  const cutoff = t - LIVE_WINDOW_MS;
  const cutBucket = bucketOf(cutoff);
  const all = rows(cutBucket - 10 * BUCKET_MS, t - 2 * MIN);
  const whole = aggregate(all);

  it('arm A cuts the oldest live bucket to the minutes after the cutoff; arm B keeps it whole', () => {
    const a = armA(t, whole, all);
    const b = armB(t, whole, all);
    const at = (bars: Bar[]) => bars.find((x) => x.timestamp === cutBucket)!;
    expect(at(b.bars).volume).toBe(15);
    expect(at(a.bars).volume).toBe(7); // cutoff = bucket + 7 min; minutes strictly after it are +8 .. +14 = 7 of 15
    expect(at(a.bars).open).toBeGreaterThan(at(b.bars).open);
  });

  it('positive control: every other bucket is identical between the arms', () => {
    const a = armA(t, whole, all).bars.filter((x) => x.timestamp !== cutBucket);
    const b = armB(t, whole, all).bars.filter((x) => x.timestamp !== cutBucket);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(20);
  });

  it('even at a bucket-aligned t, the strict pre-fix bound drops the oldest bucket\'s first minute', () => {
    const ta = T0;
    const rs = rows(bucketOf(ta - LIVE_WINDOW_MS) - 4 * BUCKET_MS, ta - 2 * MIN);
    const w = aggregate(rs);
    const first = bucketOf(ta - LIVE_WINDOW_MS);
    const a = armA(ta, w, rs).bars.find((x) => x.timestamp === first)!;
    const b = armB(ta, w, rs).bars.find((x) => x.timestamp === first)!;
    expect(b.volume).toBe(15);
    expect(a.volume).toBe(14);
  });

  it('arm A takes a stored bar older than the cutoff as stored, cut or not; arm B takes the whole recount', () => {
    const old = bucketOf(cutoff) - 3 * BUCKET_MS;
    const thinned = whole.map((x) => (x.timestamp === old ? { ...x, volume: 3 } : x));
    expect(armA(t, thinned, all).bars.find((x) => x.timestamp === old)!.volume).toBe(3);
    expect(armB(t, whole, all).bars.find((x) => x.timestamp === old)!.volume).toBe(15);
  });
});

describe('helpers', () => {
  it('mergeNewestWins lets the newer list win a shared bucket and keeps the newest maxBars', () => {
    const mk = (ts: number, v: number): Bar => ({ timestamp: ts, open: 1, high: 1, low: 1, close: 1, volume: v });
    const got = mergeNewestWins([mk(1, 1), mk(2, 1), mk(3, 1)], [mk(3, 9), mk(4, 9)], 3);
    expect(got.map((b) => [b.timestamp, b.volume])).toEqual([[2, 1], [3, 9], [4, 9]]);
  });
  it('atrWindowBounds names the period + 1 bars an ATR reads, or null when there are too few', () => {
    const bars = aggregate(rows(T0, T0 + 20 * BUCKET_MS));
    expect(atrWindowBounds(bars, 14)).toEqual({ firstMs: bars[5].timestamp, lastMs: bars[19].timestamp });
    expect(atrWindowBounds(bars.slice(0, 14), 14)).toBeNull();
  });
  it('the SQL builders refuse an unplain symbol, a duplicate, and an off-boundary recount bound', () => {
    expect(() => minutesSql(["A'B"], '2026-12-28T00:00:00Z', '2026-12-29T00:00:00Z')).toThrow(/plain form/);
    expect(() => storedSql(['AAPLx/USD', 'AAPLx/USD'], '2026-12-28T00:00:00Z', '2026-12-29T00:00:00Z')).toThrow(/duplicate/);
    expect(() => wholeSql(['AAPLx/USD'], '2026-12-28T00:07:00Z', '2026-12-29T00:00:00Z')).toThrow(/15m boundary/);
    expect(wholeSql(['AAPLx/USD'], '2026-12-28T00:00:00Z', '2026-12-29T00:00:00Z')).toMatch(/captured_at DESC, id DESC/);
  });
});

describe('the read driver (offline parts)', async () => {
  const { oneResult, windows, symbolsSql } = await import('../../scripts/w20c/regime-ab-707-read');
  it('takes the result block only after the statement timeout reads back as set', () => {
    const ok = 'statement_timeout\n2min\nsymbol\nAAPLx/USD\n';
    expect(oneResult('t', ok, 120, ['symbol'])).toBe('symbol\nAAPLx/USD\n');
    expect(() => oneResult('t', 'statement_timeout\n60s\nsymbol\nA\n', 120, ['symbol'])).toThrow(/read back/);
    expect(() => oneResult('t', 'symbol\nA\n', 120, ['symbol'])).toThrow(/statement-timeout/);
    expect(oneResult('t', 'statement_timeout\n2min\n', 120, ['symbol'])).toBe('symbol\n');
  });
  it('reaches the raw 1m rows far enough back for the earliest moment\'s live window, whole buckets included', () => {
    const from = Date.parse('2026-12-28T13:07:00Z');
    const w = windows(from, Date.parse('2026-12-28T21:00:00Z'), 5);
    expect(w.minFrom).toBe('2026-12-28T06:45:00Z'); // bucketOf(07:07) - 15 min
    expect(w.histTo).toBe('2026-12-28T21:15:00Z');
    expect(w.histFrom).toBe('2026-12-23T13:00:00Z');
    expect(symbolsSql('2026-12-28T21:00:00Z')).toMatch(/interval '24 hours'/);
  });
});
