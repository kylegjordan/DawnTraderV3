/**
 * B-XSTOCK-BAR-AVAILABILITY (#707), MASTER_PLAN NEW item 5h — the regime A/B read's pure assembly (`regime-ab-707.ts`).
 * The two arms must differ ONLY where the pre-fix live window cut a bucket, and the visibility rule must keep a minute the
 * aggregator could not yet read out of both arms.
 */
import { describe, it, expect } from 'vitest';
import {
  BUCKET_MS, LIVE_WINDOW_MS, aggregate, armA, armAPrime, armB, atrWindowBounds, bucketOf, confusion, gradePrediction, mergeNewestWins, minutesAt,
  minutesSql, positiveControl, prewarmEdgeMs, prewarmSql, PREWARM_LOOKBACK_DAYS, classifyRecount, controlStillWhole, controlWindowProblem, cutWrittenBack, predictionGradable, recountSql, storedSql, summarizeRecount, wholeSql, type Bar, type RecountRow, type Row1m,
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

describe("arm A' — the fixed live window over today's store (Langston 1587100430804984039 item 2)", () => {
  it('reads every bucket from floor(t - 6 h) on whole from the minutes and older buckets as stored; differs from arm A at the cut bucket only', () => {
    const t = T0 + 7 * MIN;
    const r = rows(T0 - 30 * 3_600_000, t);
    const halved = aggregate(r).map((b) => ({ ...b, volume: b.volume / 2 })); // a marker: every stored bar reads half its volume
    const ap = armAPrime(t, halved, r);
    const cut = T0 - 6 * 3_600_000;
    expect(ap.boundaryMs).toBe(cut);
    for (const b of ap.bars) {
      if (b.timestamp >= ap.boundaryMs) expect(b.volume).toBe(b.timestamp === T0 ? 6 : 15); // forming bucket: minutes 00..05 (minute 06 is visible only at T0 + 8 min)
      else expect(b.volume).toBe(7.5);
    }
    // Arm A (the engine's input) cuts the bucket at floor(t - 6 h) (minutes 08..14 of it are live); A' reads it whole.
    const a = armA(t, halved, r);
    expect(a.bars.find((b) => b.timestamp === cut)?.volume).toBe(7);
    expect(ap.bars.find((b) => b.timestamp === cut)?.volume).toBe(15);
    // Every other bucket: A and A' read the same (the live part is the same minutes; the older part is the same store).
    const diff = a.bars.filter((b) => ap.bars.find((x) => x.timestamp === b.timestamp)?.volume !== b.volume).map((b) => b.timestamp);
    expect(diff).toEqual([cut]);
  });
});

describe('the write-back reach — on the bars-present axis, not the clock (Langston 1587100430804984039 item 2)', () => {
  it('a dense window does not write the cut bucket back; one empty newer bucket makes it the 24th and it is written back', () => {
    const t = T0 + 7 * MIN;
    const dense = rows(T0 - 7 * 3_600_000, t);
    const stored = aggregate(dense);
    // Dense: 23 whole buckets plus the forming one after the cut bucket — 24 newer, so the cut bucket is the 25th.
    expect(cutWrittenBack(t, stored, dense)).toEqual({ cutBucketMs: T0 - 6 * 3_600_000, newerNonEmpty: 24, writtenBack: false });
    // Remove every minute of one bucket inside the window (and its stored bar): 23 newer, so the cut bucket is written back.
    const hole = T0 - 3 * 3_600_000;
    const gappy = dense.filter((m) => bucketOf(m.ibMs) !== hole);
    expect(cutWrittenBack(t, stored.filter((b) => b.timestamp !== hole), gappy)).toMatchObject({ newerNonEmpty: 23, writtenBack: true });
  });
  it('a moment on a 15m boundary has no cut bucket', () => {
    const r = rows(T0 - 7 * 3_600_000, T0);
    expect(cutWrittenBack(T0, aggregate(r), r)).toMatchObject({ cutBucketMs: null, writtenBack: false });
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

describe("KD-286's recount — match, cut, head, unexplained, no-source (design r2)", () => {
  it('classes whole as match, tail-only as cut, head-only as head, neither as unexplained, no minutes as no-source', () => {
    expect(classifyRecount({ minutes: 15, tailJ: 15, headJ: 15 })).toBe('match');
    expect(classifyRecount({ minutes: 15, tailJ: 7, headJ: null })).toBe('cut');
    expect(classifyRecount({ minutes: 15, tailJ: null, headJ: 9 })).toBe('head');
    expect(classifyRecount({ minutes: 15, tailJ: null, headJ: null })).toBe('unexplained');
    expect(classifyRecount({ minutes: null, tailJ: null, headJ: null })).toBe('no-source');
    expect(classifyRecount({ minutes: 0, tailJ: null, headJ: null })).toBe('no-source');
  });
  const row = (symbol: string, i: number, minutes: number | null, tailJ: number | null, headJ: number | null = null, certified = false): RecountRow => ({
    symbol, timestamp: T0 + i * BUCKET_MS, storedVolume: 7, storedHigh: 1, storedLow: 0, certified, wholeVolume: 15, wholeHigh: 1, wholeLow: 0, minutes, tailJ, headJ,
    storedClose: 5, wholeClose: 5, capturedMs: T0 + (i + 1) * BUCKET_MS,
  });
  it('summarises counts per outcome with symbols and the certified share, and samples cut, head and unexplained bars', () => {
    const rows = [row('A', 0, 15, 15, 15, true), row('A', 1, 15, 8), row('B', 0, 15, 3), row('B', 1, 15, null), row('C', 0, null, null), row('C', 1, 15, null, 4)];
    const s = summarizeRecount(rows, 1);
    expect(s).toMatchObject({ bars: 6, symbols: 3 });
    expect(s.byOutcome.match).toEqual({ bars: 1, symbols: 1, certified: 1 });
    expect(s.byOutcome.cut).toEqual({ bars: 2, symbols: 2, certified: 0 });
    expect(s.byOutcome.head.bars).toBe(1);
    expect(s.byOutcome.unexplained.bars).toBe(1);
    expect(s.byOutcome['no-source'].bars).toBe(1);
    expect(s.samples.cut).toHaveLength(1);
    expect(s.samples.cut[0]).toMatchObject({ symbol: 'A', lostMinutes: 7 });
    expect(s.samples.head[0]).toMatchObject({ symbol: 'C', lostMinutes: 11 });
    expect(s.samples.unexplained[0]).toMatchObject({ symbol: 'B', lostMinutes: null });
    expect(s.knownGood).toEqual({ verdict: 'NOT RUN' });
  });
  it('the known-good arm is summarised apart: PASS when the recent bars all match, CHECK BROKEN on one cut, EMPTY with none', () => {
    const good = summarizeRecount([row('A', 0, 15, 8), row('A', 5, 15, 15), row('B', 5, 15, 15)], 50, T0 + 5 * BUCKET_MS);
    expect(good.bars).toBe(1);
    expect(good.byOutcome.cut.bars).toBe(1);
    expect(good.knownGood).toMatchObject({ verdict: 'PASS', bars: 2, matchShare: 1 });
    const bad = summarizeRecount([row('A', 5, 15, 15), row('B', 5, 15, 8)], 50, T0 + 5 * BUCKET_MS);
    expect(bad.knownGood).toMatchObject({ verdict: 'CHECK BROKEN' });
    expect(summarizeRecount([row('A', 0, 15, 15)], 50, T0 + 5 * BUCKET_MS).knownGood).toMatchObject({ verdict: 'EMPTY' });
    // Liveness: a known-good arm nothing wrote inside is NOT LIVE, however cleanly it matches.
    const stale = summarizeRecount([{ ...row('A', 5, 15, 15), capturedMs: T0 }], 50, T0 + 5 * BUCKET_MS);
    expect(stale.knownGood).toMatchObject({ verdict: 'NOT LIVE', writtenInside: 0 });
  });
  it('carries close as the control: a bar classed cut whose close differs from the whole close is counted', () => {
    const s = summarizeRecount([row('A', 0, 15, 8), { ...row('A', 1, 15, 8), storedClose: 4 }, { ...row('B', 1, 15, 15), storedClose: 4 }]);
    expect(s.closeMismatch).toMatchObject({ cut: 1, match: 1 });
  });
  it('splits the graded bars at the first write-back after the last prewarm (bucketOf(P) - 23 buckets)', () => {
    const P = T0 + 30 * BUCKET_MS + 5 * MIN;
    const s = summarizeRecount([row('A', 6, 15, 8), row('A', 7, 15, 8), row('B', 7, 15, 15), row('B', 2, 15, 15)], 50, null, P, null, P + 2000);
    expect(s.byExposure).toMatchObject({ exposedFromIso: new Date(T0 + 7 * BUCKET_MS).toISOString() });
    const e = s.byExposure as any;
    expect(e.sincePrewarm.byOutcome.cut.bars).toBe(1);
    expect(e.sincePrewarm.bars).toBe(2);
    expect(e.beforePrewarm.byOutcome.cut.bars).toBe(1);
    expect(summarizeRecount([row('A', 0, 15, 15)]).byExposure).toMatchObject({ verdict: expect.stringMatching(/NOT SPLIT/) });
    // no write-back within one bucket after the prewarm: the split is VOID (Langston r3 ruling item 1)
    expect(summarizeRecount([row('A', 0, 15, 15)], 50, null, P, null, P + BUCKET_MS + 1).byExposure).toMatchObject({ verdict: expect.stringMatching(/^VOID/) });
    expect(summarizeRecount([row('A', 0, 15, 15)], 50, null, P, null, null).byExposure).toMatchObject({ verdict: expect.stringMatching(/^VOID/) });
  });
  it('reports the certified count first (vacuous at zero) and checks certified rows against their revision', () => {
    expect(summarizeRecount([row('A', 0, 15, 15)]).certified).toMatchObject({ certifiedBars: 0, verdict: expect.stringMatching(/^VACUOUS/) });
    const c = summarizeRecount([{ ...row('A', 0, 15, 15), certified: true, certContentOk: true }, { ...row('A', 1, 15, 15), certified: true, certContentOk: false }]).certified;
    expect(c).toMatchObject({ certifiedBars: 2, verdict: 'CHECKED', contentMatchesRevision: 1, contentDiffersFromRevision: 1, revisionMissing: 0 });
  });
  it('reports a certified row with no revision row as missing, never as an overwrite (Langston fold 1)', () => {
    const c = summarizeRecount([{ ...row('A', 0, 15, 15), certified: true, certRevisionFound: false, certContentOk: null },
      { ...row('A', 1, 15, 15), certified: true, certRevisionFound: true, certContentOk: false }]).certified;
    expect(c).toMatchObject({ certifiedBars: 2, revisionMissing: 1, contentDiffersFromRevision: 1, contentMatchesRevision: 0 });
    expect(c.missing).toEqual([{ symbol: 'A', iso: new Date(T0).toISOString() }]);
    // the differing sample shares the count's predicate (Langston 1587182301761114218 nit): a missing revision with a
    // false content flag, which the SQL never produces, is listed as missing and never as differing
    const d = summarizeRecount([{ ...row('A', 0, 15, 15), certified: true, certRevisionFound: false, certContentOk: false }]).certified;
    expect(d).toMatchObject({ revisionMissing: 1, contentDiffersFromRevision: 0 });
    expect(d.differing).toEqual([]);
  });
  it('reads source_bar_count as provenance only: the prewarm-written bars and each symbol\'s edge bucket', () => {
    const s = summarizeRecount([{ ...row('A', 2, 15, 8), sourceBarCount: 7 }, { ...row('A', 3, 15, 15), sourceBarCount: 15 }, { ...row('A', 4, 15, 15), sourceBarCount: 0 }]);
    expect(s.prewarmWritten).toMatchObject({ bars: 2, symbols: 1, oldestBucketIso: new Date(T0 + 2 * BUCKET_MS).toISOString() });
    expect(s.prewarmWritten.edgeBucket.cut).toBe(1);
  });
  it('the known-good arm grades uncertified bars only and counts certified ones apart (Langston non-blocking (c))', () => {
    const arm = T0 + 5 * BUCKET_MS;
    const s = summarizeRecount([row('A', 5, 15, 15), { ...row('B', 5, 15, 8), certified: true }], 50, arm);
    expect(s.knownGood).toMatchObject({ verdict: 'PASS', bars: 1, certifiedLeftOut: 1 });
    // control: the same cut bar uncertified breaks the arm
    expect(summarizeRecount([row('A', 5, 15, 15), row('B', 5, 15, 8)], 50, arm).knownGood).toMatchObject({ verdict: 'CHECK BROKEN', certifiedLeftOut: 0 });
  });
  it('excludes a symbol\'s prewarm scan-edge bucket, per symbol from its own captured_at, and counts write-back clusters', () => {
    const DAY = 86_400_000;
    const cap = T0 + 3 * BUCKET_MS + 5 * 60_000 + PREWARM_LOOKBACK_DAYS * DAY; // the scan edge falls 5 minutes into bucket 3
    const onEdge = { symbol: 'A', oldestMs: T0 + 3 * BUCKET_MS, firstCapturedMs: cap, rows: 112, writeBackClusters: 4, lastCapturedMs: cap + DAY };
    const inside = { symbol: 'B', oldestMs: T0 + 4 * BUCKET_MS, firstCapturedMs: cap, rows: 200, writeBackClusters: 0, lastCapturedMs: cap };
    expect(prewarmEdgeMs(onEdge)).toBe(T0 + 3 * BUCKET_MS);
    expect(prewarmEdgeMs(inside)).toBeNull(); // the data starts after the scan edge: a whole bar
    expect(prewarmEdgeMs({ ...onEdge, rows: 0 })).toBeNull();
    const s = summarizeRecount([row('A', 3, 15, 10), row('A', 4, 15, 15), row('B', 4, 15, 15)], 50, null, null, null, null, [onEdge, inside]);
    expect(s).toMatchObject({ bars: 2 });
    expect(s.byOutcome.cut.bars).toBe(0);
    expect(s.prewarmEdge).toMatchObject({ symbolsWritten: 2, onScanEdge: 1, onScanEdgeSymbols: ['A'], excludedInRange: 1, excludedByOutcome: { cut: 1 } });
    expect(s.writeBack).toMatchObject({ symbolsTouched: 1, symbolsRead: 2, clusters: 4, lastCapturedIso: new Date(cap + DAY).toISOString() });
    expect((s.prewarmEdge as any).excludedByAge).toMatch(/^NOT RUN/); // no read time given
    // with a read time, the excluded bar is counted in its age band (bucket 3 ends at T0 + 4 buckets; read 3 h later)
    const aged = summarizeRecount([row('A', 3, 15, 10), row('A', 4, 15, 15), row('B', 4, 15, 15)], 50, null, null, T0 + 4 * BUCKET_MS + 3 * 3_600_000, null, [onEdge, inside]);
    const bands = (aged.prewarmEdge as any).excludedByAge as Array<{ hours: string; bars: number; cut: number }>;
    expect(bands.reduce((n, b) => n + b.bars, 0)).toBe(1);
    expect(bands.filter((b) => b.bars === 1)).toEqual([expect.objectContaining({ cut: 1 })]);
    expect(bands.find((b) => b.bars === 1)?.hours).toBe('2-6'); // 3 h old at the read
    expect(bands.map((b) => b.hours)).toEqual((aged.byAge as any).bands.map((b: any) => b.hours)); // the same bands as byAge
    // control: without the prewarm read the edge bar is graded, and both sections say NOT RUN
    const n = summarizeRecount([row('A', 3, 15, 10), row('A', 4, 15, 15), row('B', 4, 15, 15)]);
    expect(n.byOutcome.cut.bars).toBe(1);
    expect(n.prewarmEdge).toMatchObject({ verdict: expect.stringMatching(/^NOT RUN/) });
    expect(n.writeBack).toMatchObject({ verdict: expect.stringMatching(/^NOT RUN/) });
    const sql = prewarmSql(['AAPLx/USD'], '2026-12-28T01:00:00Z', '2026-12-28T01:40:00Z');
    expect(sql).toMatch(/xstock_spot_ohlc_15m_snapshot/);
    expect(sql).toMatch(/count\(DISTINCT date_trunc\('minute', captured_at\)\) FILTER \(WHERE captured_at >= /);
    expect(sql).toMatch(/GROUP BY symbol/);
  });
  it('counts each class by the bar\'s age at the read, so a too-short arrival lag shows in the youngest band', () => {
    const readMs = T0 + 10 * BUCKET_MS; // bar i closes at T0 + (i + 1) buckets
    const s = summarizeRecount([row('A', 9, 15, 15), row('A', 8, 15, 8), row('B', 0, 15, 15)], 50, null, null, readMs);
    const bands = (s.byAge as any).bands as Array<Record<string, any>>;
    expect(bands[0]).toMatchObject({ hours: '0-1', bars: 2, match: 1, cut: 1 });
    expect(bands[2]).toMatchObject({ hours: '2-6', bars: 1, match: 1 });
    expect(summarizeRecount([row('A', 0, 15, 15)]).byAge).toMatchObject({ verdict: expect.stringMatching(/NOT RUN/) });
  });
  it('reads the 1m record newest-version-first, compares on the tail, reads source_bar_count only as provenance, and refuses an off-boundary window', () => {
    const sql = recountSql(['AAPLx/USD'], '2026-12-28T00:00:00Z', '2026-12-28T15:00:00Z');
    expect(sql).toMatch(/captured_at DESC, id DESC/);
    expect(sql).toMatch(/ORDER BY interval_begin DESC/);
    expect(sql).toMatch(/1e-9 \* greatest/);
    expect(sql).toMatch(/ORDER BY interval_begin ASC/);
    expect(sql).toMatch(/AS head_j/);
    // source_bar_count is read for provenance only (Langston r3 ruling item 2): selected once, never inside a match predicate
    expect(sql.match(/source_bar_count/g)).toHaveLength(1);
    const preds = sql.match(/SELECT max\(t\.h?j\)[\s\S]*?AS (tail|head)_j/g);
    expect(preds).toHaveLength(2); // both predicates found, so the check below cannot pass vacuously
    for (const pred of preds as string[]) expect(pred).not.toMatch(/source_bar_count|cert_content_ok|cert_revision_found/);
    expect(sql.match(/SELECT max\(t\.h?j\)/g)).toHaveLength(2);
    expect(sql).toMatch(/abs\(t\.tail_open - s\.open\)/);
    expect(sql).toMatch(/abs\(t\.head_open - s\.open\)/);
    expect(sql).not.toMatch(/tail_close - s\.close/); // close is the control, never a match criterion
    expect(() => recountSql(['A'], '2026-12-28T00:01:00Z', '2026-12-28T15:00:00Z')).toThrow(/15m boundary/);
  });
});

describe('control timing and the seen moments', () => {
  it('a control window is whole only while it starts at or after bucketOf(read) - 22 buckets', () => {
    const read = Date.parse('2026-12-29T05:44:00Z');
    expect(controlStillWhole(Date.parse('2026-12-29T00:00:00Z'), read)).toBe(true);
    expect(controlStillWhole(Date.parse('2026-12-29T00:00:00Z'), Date.parse('2026-12-29T05:45:00Z'))).toBe(false);
  });
  it('a control window must start where the store is whole and end after the arrival lag, measured at the read', () => {
    const now = Date.parse('2026-12-28T15:35:00Z');
    expect(controlWindowProblem(Date.parse('2026-12-28T11:30:00Z'), Date.parse('2026-12-28T15:00:00Z'), now)).toBeNull();
    expect(controlWindowProblem(Date.parse('2026-12-28T09:45:00Z'), Date.parse('2026-12-28T15:00:00Z'), now)).toMatch(/no longer holds it whole/);
    expect(controlWindowProblem(Date.parse('2026-12-28T11:30:00Z'), Date.parse('2026-12-28T15:30:00Z'), now)).toMatch(/may still be arriving/);
  });
  it('the Dec 22 smoke moments are never graded against the prediction; others are', () => {
    expect(predictionGradable(Date.parse('2026-12-22T22:52:00Z'))).toBe(false);
    expect(predictionGradable(Date.parse('2026-12-22T23:52:00Z'))).toBe(false);
    expect(predictionGradable(Date.parse('2026-12-29T01:00:00Z'))).toBe(true);
  });
});

describe('the read driver (offline parts)', async () => {
  const { oneResult, windows, symbolsSql, parseServingRead, servingProblems, spanCheck, SERVING_COMMAND, toRecountRows, toPrewarmSymbols, latestRecountEnd, READ_TABLES, READ_SITE_RX } = await import('../../scripts/w20c/regime-ab-707-read');
  it('parses prewarm.csv with empty cells as null and counts as numbers', () => {
    const [p] = toPrewarmSymbols([{ symbol: 'A', prewarm_oldest_ms: '', prewarm_first_captured_ms: '', prewarm_rows: '0', writeback_clusters: '3', last_captured_ms: '9' }]);
    expect(p).toEqual({ symbol: 'A', oldestMs: null, firstCapturedMs: null, rows: 0, writeBackClusters: 3, lastCapturedMs: 9 });
  });
  const { SETTINGS_SNAPSHOT_SQL } = await import('../../scripts/w20c/extract');
  it('names every table its SQL reads, so the pool rule sees a burst on this read\'s own tables', () => {
    const sql = [storedSql(['A'], '2026-12-28T00:00:00Z', '2026-12-28T01:00:00Z'), wholeSql(['A'], '2026-12-28T00:00:00Z', '2026-12-28T01:00:00Z'),
      minutesSql(['A'], '2026-12-28T00:00:00Z', '2026-12-28T01:00:00Z'), recountSql(['A'], '2026-12-28T00:00:00Z', '2026-12-28T01:00:00Z'),
      symbolsSql('2026-12-28T01:00:00Z'), SETTINGS_SNAPSHOT_SQL].join('\n');
    // `extract(epoch FROM x)` and `IS NOT DISTINCT FROM x` are operators, not table reads (fold 1 uses the second)
    const read = new Set([...sql.matchAll(/(?<!epoch |DISTINCT )\b(?:FROM|JOIN)\s+([a-z0-9_]+)/gi)].map((m) => m[1]).filter((x) => !['deduped', 'tails', 'buckets', 'ranked', 'latest'].includes(x)));
    for (const tbl of read) expect(READ_TABLES).toContain(tbl);
    expect(READ_SITE_RX.test('sql:with:xstock_spot_ohlc_1m')).toBe(true);
    expect(READ_SITE_RX.test('sql:with:xstock_spot_ticker_snap')).toBe(false);
  });
  it('the start rule holds only on LIVE contention; quiet open rows pass; acquire rows and undateable rows hold', async () => {
    const { judgePool } = await import('../../scripts/w20c/extract');
    const now = Date.parse('2026-12-28T15:33:00Z');
    const live = { nowMs: now, withinMs: 5 * 60_000 };
    const row = (o: Record<string, unknown>) => ({ id: 'x', key: 'db-pool-wait:dawntrader_main', state: 'active', started: '2026-12-28T15:00:00Z',
      last: '2026-12-28T15:30:00Z', waitsOver1s: 3, waitsOver5s: 0, maxWaitMs: 1500, maxWaitSite: 'sql:with:xstock_spot_ticker_snap', ...o });
    expect(judgePool([row({})], now, true, new Map(), READ_SITE_RX, live)).toMatch(/does not start/);
    expect(judgePool([row({ last: '2026-12-28T15:20:00Z' })], now, true, new Map(), READ_SITE_RX, live)).toBeNull();
    expect(judgePool([row({ last: null })], now, true, new Map(), READ_SITE_RX, live)).toMatch(/does not start/);
    expect(judgePool([row({ key: 'db-pool-acquire:main', last: '2026-12-28T14:00:00Z' })], now, true, new Map(), READ_SITE_RX, live)).toMatch(/does not start/);
    // row 107's rule (no liveStart) is unchanged: any open row holds
    expect(judgePool([row({ last: '2026-12-28T15:20:00Z' })], now, true, new Map(), READ_SITE_RX)).toMatch(/does not start/);
  });
  it('parses recount rows with an empty cell as null, never zero, and leaves 20 minutes of arrival lag', () => {
    const [r] = toRecountRows([{ symbol: 'A', timestamp: '1', stored_volume: '7', stored_high: '1', stored_low: '0', certified: 'f', stored_open: '2', stored_close: '3', captured_ms: '', whole_volume: '', whole_high: '', whole_low: '', minutes: '', whole_open: '', whole_close: '', tail_j: '', head_j: '' }]);
    expect(r).toMatchObject({ certified: false, wholeVolume: null, minutes: null, tailJ: null, headJ: null, storedOpen: 2, storedClose: 3, wholeOpen: null, capturedMs: null });
    expect(latestRecountEnd(Date.parse('2026-12-28T15:34:00Z'))).toBe(Date.parse('2026-12-28T15:00:00Z'));
    expect(latestRecountEnd(Date.parse('2026-12-28T15:35:00Z'))).toBe(Date.parse('2026-12-28T15:15:00Z'));
  });
  const sha = 'cb572666b0000000000000000000000000000000';
  const other = 'bf656884c0000000000000000000000000000000';
  const read = (opts: { boundarySha?: string; upSince?: number; restarts?: number; extraReflog?: string[] } = {}) => [
    `BUILD_SHA ${sha}`, `HEAD ${sha}`, ...(opts.extraReflog ?? []),
    `REFLOG ${opts.boundarySha ?? sha} HEAD@{2026-12-27T09:12:14+00:00} reset: moving to ${opts.boundarySha ?? sha}`,
    `REFLOG ${other} HEAD@{2026-12-07T08:39:17+00:00} reset: moving to ${other}`,
    `PM2APP 153873 ${opts.restarts ?? 731} ${opts.upSince ?? Date.parse('2026-12-27T10:11:00Z')} online`,
  ].join('\n');
  it('pins the running build from the reflog boundary and the pm2 start time, and refuses any other shape', () => {
    const s = parseServingRead(read());
    expect(s.boundary).toMatchObject({ sha, atIso: '2026-12-27T09:12:14.000Z' });
    expect(s.apps).toEqual([{ pid: 153873, restarts: 731, upSinceIso: '2026-12-27T10:11:00.000Z', status: 'online' }]);
    expect(servingProblems(s, sha)).toEqual([]);
    // A process that started BEFORE the reset is not pinned to it, even though every stamp names the sha.
    expect(servingProblems(parseServingRead(read({ upSince: Date.parse('2026-12-27T09:00:00Z') })), sha)).toEqual([expect.stringMatching(/not after the reset/)]);
    expect(servingProblems(parseServingRead(read({ boundarySha: other })), sha)).toEqual([expect.stringMatching(/reflog boundary is/)]);
    expect(() => parseServingRead(`BUILD_SHA cb572666b\nHEAD ${sha}\n`)).toThrow(/no BUILD_SHA and HEAD/);
    expect(() => parseServingRead(`BUILD_SHA ${sha}\nHEAD ${sha}\nREFLOG ${sha} HEAD@{2026-12-27T09:12:14+00:00} x\n`)).toThrow(/no dawntrader process/);
    expect(() => parseServingRead(`${read()}\nsomething else`)).toThrow(/unexpected line/);
    // The command reads four pm2 fields on the server; the process environment never leaves it.
    expect(SERVING_COMMAND).toMatch(/p\.pm2_env\.restart_time,p\.pm2_env\.pm_uptime/);
    expect(SERVING_COMMAND).not.toMatch(/pm2 (env|show|describe|prettylist)/);
  });
  it('fails the span on a reset stamped inside it, and records (never fails) a same-build restart', () => {
    const start = parseServingRead(read());
    const startMs = Date.parse('2026-12-28T15:33:00Z');
    const endMs = Date.parse('2026-12-28T15:50:00Z');
    expect(spanCheck(start, parseServingRead(read({ restarts: 732, upSince: Date.parse('2026-12-28T15:40:00Z') })), startMs, endMs))
      .toMatchObject({ verdict: 'PASS', restartsAtStart: [731], restartsAtEnd: [732] });
    const moved = parseServingRead(read({ extraReflog: [`REFLOG ${other} HEAD@{2026-12-28T15:41:00+00:00} reset: moving to ${other}`] }));
    expect(spanCheck(start, moved, startMs, endMs)).toMatchObject({ verdict: 'FAIL', resetsInSpan: [expect.stringMatching(/15:41/)] });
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
    // a control window after the last moment stretches both spans to its end; one inside them changes nothing
    const late = windows(from, Date.parse('2026-12-28T21:00:00Z'), 5, Date.parse('2026-12-29T03:00:00Z'));
    expect(late).toEqual({ ...w, histTo: '2026-12-29T03:00:00Z', minTo: '2026-12-29T03:00:00Z' });
    expect(windows(from, Date.parse('2026-12-28T21:00:00Z'), 5, Date.parse('2026-12-28T20:00:00Z'))).toEqual(w);
  });
});
