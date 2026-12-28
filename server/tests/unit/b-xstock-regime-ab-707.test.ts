/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B read's pure assembly (`regime-ab-707.ts`).
 * The two arms must differ ONLY where the pre-fix live window cut a bucket, and the visibility rule must keep a minute the
 * aggregator could not yet read out of both arms.
 */
import { describe, it, expect } from 'vitest';
import {
  BUCKET_MS, LIVE_WINDOW_MS, aggregate, armA, armAPrime, armB, atrWindowBounds, bucketOf, confusion, gradePrediction, mergeNewestWins, minutesAt,
  minutesSql, positiveControl, classifyRecount, recountSql, storedSql, summarizeRecount, wholeSql, type Bar, type RecountRow, type Row1m,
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

describe("arm A' — the newest 24 buckets whole, older as stored (Langston 1587072025560748063)", () => {
  it('reads the recount for the 24 bucket starts ending at bucketOf(t), the stored value before them, and differs from arm A at the cut bucket', () => {
    const t = T0 + 7 * MIN;
    const r = rows(T0 - 30 * 3_600_000, t);
    const halved = aggregate(r).map((b) => ({ ...b, volume: b.volume / 2 })); // a marker: every stored bar reads half its volume
    const ap = armAPrime(t, halved, r);
    expect(ap.boundaryMs).toBe(T0 - 23 * BUCKET_MS);
    for (const b of ap.bars) {
      if (b.timestamp >= ap.boundaryMs) expect(b.volume).toBe(b.timestamp === T0 ? 6 : 15); // forming bucket: minutes 00..05 (minute 06 is visible only at T0 + 8 min)
      else expect(b.volume).toBe(7.5);
    }
    // Arm A cuts the bucket at bucketOf(t - 6 h) = T0 - 6 h (minutes 08..14 of it are live), where A' reads it as stored.
    const a = armA(t, halved, r);
    const cut = T0 - 6 * 3_600_000;
    expect(a.bars.find((b) => b.timestamp === cut)?.volume).toBe(7);
    expect(ap.bars.find((b) => b.timestamp === cut)?.volume).toBe(7.5);
  });
  it('refuses a bucket count that is not a positive whole number', () => {
    expect(() => armAPrime(T0, [], [], 0)).toThrow(/positive whole number/);
  });
});

describe('the positive control — stored must equal the recount inside the overlay', () => {
  const whole = new Map([['A', aggregate(rows(T0, T0 + 60 * MIN))]]);
  const from = T0;
  const to = T0 + 60 * MIN;
  it('PASSes when every compared bucket matches', () => {
    const c = positiveControl(new Map([['A', aggregate(rows(T0, T0 + 60 * MIN))]]), whole, from, to);
    expect(c).toMatchObject({ verdict: 'PASS', compared: 4, matched: 4 });
  });
  it('FAILs on one short bucket, and on a stored bucket the recount lacks', () => {
    const bad = aggregate(rows(T0, T0 + 60 * MIN)).map((b, i) => (i === 2 ? { ...b, volume: b.volume - 1 } : b));
    expect(positiveControl(new Map([['A', bad]]), whole, from, to).verdict).toBe('FAIL');
    const extra = [...aggregate(rows(T0, T0 + 60 * MIN))];
    const lonely = new Map([['A', extra], ['B', aggregate(rows(T0, T0 + 15 * MIN))]]);
    const c = positiveControl(lonely, whole, from, to);
    expect(c.verdict).toBe('FAIL');
    expect(c.missingWhole).toEqual([{ symbol: 'B', timestamp: T0 }]);
  });
  it('is EMPTY, never PASS, when the window holds nothing, and refuses an off-boundary window', () => {
    expect(positiveControl(new Map([['A', []]]), whole, from, to).verdict).toBe('EMPTY');
    expect(() => positiveControl(whole, whole, from + MIN, to)).toThrow(/15m boundaries/);
  });
});

describe('the named prediction — graded on fixed thresholds', () => {
  const m = (p: number, r: number, diag = 50) => confusion([
    ...Array.from({ length: diag }, () => ({ x: 'TREND_FRIENDLY_STABLE', y: 'TREND_FRIENDLY_STABLE' })),
    ...Array.from({ length: p }, (_, i) => ({ x: 'TREND_FRIENDLY_STABLE', y: i % 2 ? 'IMPULSE_EXPANSION' : 'HIGH_VOLATILITY_UNSTABLE' })),
    ...Array.from({ length: r }, (_, i) => ({ x: i % 2 ? 'IMPULSE_EXPANSION' : 'HIGH_VOLATILITY_UNSTABLE', y: 'TREND_FRIENDLY_STABLE' })),
  ]);
  it('CONFIRMED when the reverse cells hold a quarter or less of the predicted ones', () => {
    expect(gradePrediction(m(12, 3))).toEqual({ predicted: 12, reverse: 3, verdict: 'CONFIRMED' });
  });
  it('REFUTED when the reverse cells hold half or more (symmetric or reversed)', () => {
    expect(gradePrediction(m(6, 6)).verdict).toBe('REFUTED');
    expect(gradePrediction(m(0, 12)).verdict).toBe('REFUTED');
  });
  it('UNDECIDED between, UNDERPOWERED below 10 off-diagonal pairs, and blind to the diagonal', () => {
    expect(gradePrediction(m(10, 4)).verdict).toBe('UNDECIDED');
    expect(gradePrediction(m(5, 1, 500)).verdict).toBe('UNDERPOWERED');
  });
});

describe("KD-286's recount — match, cut, revised, no-source", () => {
  it('classes a whole-bucket reproduction as match, a tail-only one as cut, none as revised, no minutes as no-source', () => {
    expect(classifyRecount({ minutes: 15, tailJ: 15 })).toBe('match');
    expect(classifyRecount({ minutes: 15, tailJ: 7 })).toBe('cut');
    expect(classifyRecount({ minutes: 15, tailJ: null })).toBe('revised');
    expect(classifyRecount({ minutes: null, tailJ: null })).toBe('no-source');
    expect(classifyRecount({ minutes: 0, tailJ: null })).toBe('no-source');
  });
  it('summarises counts per outcome with symbols and the certified share, and samples cut bars deterministically', () => {
    const row = (symbol: string, i: number, minutes: number | null, tailJ: number | null, certified = false): RecountRow => ({
      symbol, timestamp: T0 + i * BUCKET_MS, storedVolume: 7, storedHigh: 1, storedLow: 0, certified, wholeVolume: 15, wholeHigh: 1, wholeLow: 0, minutes, tailJ,
    });
    const rows = [row('A', 0, 15, 15, true), row('A', 1, 15, 8), row('B', 0, 15, 3), row('B', 1, 15, null), row('C', 0, null, null)];
    const s = summarizeRecount(rows, 1);
    expect(s).toMatchObject({ bars: 5, symbols: 3 });
    expect(s.byOutcome.match).toEqual({ bars: 1, symbols: 1, certified: 1 });
    expect(s.byOutcome.cut).toEqual({ bars: 2, symbols: 2, certified: 0 });
    expect(s.byOutcome.revised.bars).toBe(1);
    expect(s.byOutcome['no-source'].bars).toBe(1);
    expect(s.cutSample).toHaveLength(1);
    expect(s.cutSample[0]).toMatchObject({ symbol: 'A', lostMinutes: 7 });
  });
  it('reads the 1m record newest-version-first, compares on the tail, never reads source_bar_count, and refuses an off-boundary window', () => {
    const sql = recountSql(['AAPLx/USD'], '2026-12-28T00:00:00Z', '2026-12-28T15:00:00Z');
    expect(sql).toMatch(/captured_at DESC, id DESC/);
    expect(sql).toMatch(/ORDER BY interval_begin DESC/);
    expect(sql).toMatch(/1e-9 \* greatest/);
    expect(sql).not.toMatch(/source_bar_count/);
    expect(() => recountSql(['A'], '2026-12-28T00:01:00Z', '2026-12-28T15:00:00Z')).toThrow(/15m boundary/);
  });
});

describe('the read driver (offline parts)', async () => {
  const { oneResult, windows, symbolsSql, spanSql, parseServing, toRecountRows, latestRecountEnd } = await import('../../scripts/w20c/regime-ab-707-read');
  it('parses recount rows with an empty cell as null, never zero, and leaves 20 minutes of arrival lag', () => {
    const [r] = toRecountRows([{ symbol: 'A', timestamp: '1', stored_volume: '7', stored_high: '1', stored_low: '0', certified: 'f', whole_volume: '', whole_high: '', whole_low: '', minutes: '', tail_j: '' }]);
    expect(r).toMatchObject({ certified: false, wholeVolume: null, minutes: null, tailJ: null });
    expect(latestRecountEnd(Date.parse('2026-12-28T15:34:00Z'))).toBe(Date.parse('2026-12-28T15:00:00Z'));
    expect(latestRecountEnd(Date.parse('2026-12-28T15:35:00Z'))).toBe(Date.parse('2026-12-28T15:15:00Z'));
  });
  it('reads the serving build only in the expected shape', () => {
    expect(parseServing('cb572666b0000000000000000000000000000000\n153873\n')).toEqual({ sha: 'cb572666b0000000000000000000000000000000', pid: '153873' });
    expect(() => parseServing('cb572666b\n153873\n')).toThrow(/unexpected output/);
    expect(() => parseServing('cb572666b0000000000000000000000000000000\n')).toThrow(/unexpected output/);
  });
  it('bounds the span query to the two raw-ATR strategies, the 15 newest stored bars and a 15-minute decision search', () => {
    const sql = spanSql('2026-12-07T00:00:00Z', '2026-12-28T00:00:00Z');
    expect(sql).toMatch(/strategy IN \('strong_bull_trend', 'vwap_pullback'\)/);
    expect(sql).toMatch(/LIMIT 15/);
    expect(sql).toMatch(/interval '15 minutes'/);
    expect(sql).not.toMatch(/\\/);
  });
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
