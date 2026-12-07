/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3, commit 2 — the outcome resolver's pure pieces.
 *
 * The database-facing pass (runRefusalOutcomePass) is exercised on staging at Step 7; its per-source window handling
 * and the failed-pass health reset are pinned here against a mocked pool (Step-9 round-2 C-6, C-7). These tests pin the arithmetic
 * and the walk rules it rests on: which levels can be walked, the taker-both-legs round trip, the first crossing
 * (window bounds, stop tested first, missing prices skipped), and the minute-bucket narrowing.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../db', () => ({ pool: { query: vi.fn() }, db: { execute: vi.fn() } }));
vi.mock('../../services/module-constants-service', () => ({
  getConstant: vi.fn(),
  GLOBAL_KEY: {},
  prefetchModule: vi.fn(),
}));
vi.mock('../../core/math/cost-model', () => ({ getFrictionForAssetClass: vi.fn() }));
vi.mock('../../services/data-archive/refusal-capture', () => ({ finitePositiveOrNull: vi.fn() }));

import {
  EXPIRY_MS,
  GRADE_DATA_BLOCKED,
  GRADE_EXPIRED,
  GRADE_FILL_BOUNDED,
  GRADE_PRICE_ONLY,
  SOURCE_RETENTION_CONSTANTS,
  candidateMinutes,
  countUnfinalizedPastExpiry,
  finiteOrNull,
  firstCrossing,
  levelsProblem,
  longRoundTrip,
  lowerBound,
  getRefusalOutcomeStats,
  classifyEntryQuote,
  runRefusalOutcomePass,
  sourceWindowFrom,
  startRefusalOutcomeResolver,
  stopRefusalOutcomeResolver,
  type Buckets,
  type Quote,
  type Tick,
} from '../../services/data-archive/refusal-outcome-resolver';
import { pool } from '../../db';
import { getConstant } from '../../services/module-constants-service';

const MIN = 60_000;

describe('grade strings match the database CHECK verbatim (KD-184 r4 line 215, ruling N6)', () => {
  it('carries the four exact strings', () => {
    expect(GRADE_DATA_BLOCKED).toBe('Data-blocked until refusal instrument passes');
    expect(GRADE_PRICE_ONLY).toBe('Price-only for movement only');
    expect(GRADE_FILL_BOUNDED).toBe('Fill-bounded for economic bound');
    expect(GRADE_EXPIRED).toBe('pending/expired');
  });
  it('expires at 14 days', () => {
    expect(EXPIRY_MS).toBe(14 * 86_400_000);
  });
});

describe('finiteOrNull', () => {
  it('accepts finite numbers, including negatives and zero', () => {
    expect(finiteOrNull(1.5)).toBe(1.5);
    expect(finiteOrNull(-0.002)).toBe(-0.002);
    expect(finiteOrNull(0)).toBe(0);
  });
  it('parses numeric text', () => {
    expect(finiteOrNull('42.25')).toBe(42.25);
    expect(finiteOrNull(' -3 ')).toBe(-3);
  });
  it('refuses non-finite and non-numeric values', () => {
    expect(finiteOrNull(Number.NaN)).toBeNull();
    expect(finiteOrNull(Number.POSITIVE_INFINITY)).toBeNull();
    expect(finiteOrNull('Infinity')).toBeNull();
    expect(finiteOrNull('abc')).toBeNull();
    expect(finiteOrNull('')).toBeNull();
    expect(finiteOrNull('   ')).toBeNull();
    expect(finiteOrNull(null)).toBeNull();
    expect(finiteOrNull(undefined)).toBeNull();
    expect(finiteOrNull({})).toBeNull();
  });
});

describe('levelsProblem', () => {
  it('passes a consistent long', () => {
    expect(levelsProblem({ entry: 100, stop: 95, target: 110 })).toBeNull();
  });
  it('names missing levels', () => {
    for (const l of [
      { entry: null, stop: 95, target: 110 },
      { entry: 100, stop: null, target: 110 },
      { entry: 100, stop: 95, target: null },
    ]) {
      expect(levelsProblem(l)).toMatch(/^levels missing/);
    }
  });
  it('names inconsistent levels, including equality at either side', () => {
    expect(levelsProblem({ entry: 100, stop: 100, target: 110 })).toBe(
      'levels inconsistent for a long: stop 100, entry 100, target 110',
    );
    expect(levelsProblem({ entry: 100, stop: 95, target: 100 })).toMatch(/^levels inconsistent/);
    expect(levelsProblem({ entry: 100, stop: 105, target: 90 })).toMatch(/^levels inconsistent/);
  });
});

describe('longRoundTrip — taker fee on both legs, as fractions of entry', () => {
  it('computes a target exit', () => {
    const r = longRoundTrip(100, 110, 0.004);
    expect(r.gross).toBeCloseTo(0.1, 12);
    expect(r.fees).toBeCloseTo((0.004 * 210) / 100, 12);
    expect(r.net).toBeCloseTo(0.1 - 0.0084, 12);
  });
  it('computes a stop exit', () => {
    const r = longRoundTrip(100, 95, 0.004);
    expect(r.gross).toBeCloseTo(-0.05, 12);
    expect(r.fees).toBeCloseTo(0.0078, 12);
    expect(r.net).toBeCloseTo(-0.0578, 12);
  });
  it('handles a negative (rebate) fee rate', () => {
    const r = longRoundTrip(100, 110, -0.0002);
    expect(r.fees).toBeCloseTo(-0.00042, 12);
    expect(r.net).toBeCloseTo(0.10042, 12);
  });
});

function tick(ms: number, price: number | null): Tick {
  return { at: new Date(ms).toISOString(), ms, price };
}

describe('firstCrossing', () => {
  const start = 1_000_000;
  const end = start + 10 * MIN;

  it('returns the first target crossing', () => {
    const ticks = [tick(start + 1, 100), tick(start + 2, 105), tick(start + 3, 110), tick(start + 4, 90)];
    expect(firstCrossing(ticks, start, end, 95, 110)).toEqual({
      reason: 'target',
      price: 110,
      at: ticks[2].at,
      ms: start + 3,
    });
  });
  it('returns the first stop crossing', () => {
    const ticks = [tick(start + 1, 99), tick(start + 2, 95), tick(start + 3, 120)];
    expect(firstCrossing(ticks, start, end, 95, 110)?.reason).toBe('stop');
  });
  it('tests the stop before the target on one tick (stop-first when both hold)', () => {
    // stop 100, target 90 cannot occur for a consistent long, but the order of the tests is the rule being pinned.
    const ticks = [tick(start + 1, 95)];
    expect(firstCrossing(ticks, start, end, 100, 90)?.reason).toBe('stop');
  });
  it('excludes a tick exactly at the start and includes one exactly at the end', () => {
    expect(firstCrossing([tick(start, 200)], start, end, 95, 110)).toBeNull();
    expect(firstCrossing([tick(end, 200)], start, end, 95, 110)?.ms).toBe(end);
    expect(firstCrossing([tick(end + 1, 200)], start, end, 95, 110)).toBeNull();
  });
  it('skips ticks with no price', () => {
    const ticks = [tick(start + 1, null), tick(start + 2, 111)];
    expect(firstCrossing(ticks, start, end, 95, 110)?.ms).toBe(start + 2);
  });
  it('returns null when nothing crosses', () => {
    const ticks = [tick(start + 1, 100), tick(start + 2, 109.99), tick(start + 3, 95.01)];
    expect(firstCrossing(ticks, start, end, 95, 110)).toBeNull();
  });
});

describe('lowerBound', () => {
  const arr = Float64Array.from([10, 20, 20, 30]);
  it('finds the first index at or above m', () => {
    expect(lowerBound(arr, 5)).toBe(0);
    expect(lowerBound(arr, 10)).toBe(0);
    expect(lowerBound(arr, 15)).toBe(1);
    expect(lowerBound(arr, 20)).toBe(1);
    expect(lowerBound(arr, 30)).toBe(3);
    expect(lowerBound(arr, 31)).toBe(4);
  });
  it('handles an empty array', () => {
    expect(lowerBound(new Float64Array(0), 1)).toBe(0);
  });
});

describe('candidateMinutes', () => {
  // minutes 100..104; min/max per minute, minute 102 has no price (NaN).
  const b: Buckets = {
    minute: Float64Array.from([100, 101, 102, 103, 104]),
    min: Float64Array.from([99, 94, Number.NaN, 98, 97]),
    max: Float64Array.from([101, 100, Number.NaN, 111, 102]),
  };

  it('flags minutes whose min reaches the stop or whose max reaches the target, in order', () => {
    expect(candidateMinutes(b, 100 * MIN, 104 * MIN + 59_999, 95, 110)).toEqual([101, 103]);
  });
  it('skips a minute with no price', () => {
    const allNaN: Buckets = {
      minute: Float64Array.from([100]),
      min: Float64Array.from([Number.NaN]),
      max: Float64Array.from([Number.NaN]),
    };
    expect(candidateMinutes(allNaN, 100 * MIN, 101 * MIN, 1e9, -1e9)).toEqual([]);
  });
  it('keeps only minutes inside the window (edge minutes included by floor)', () => {
    expect(candidateMinutes(b, 102 * MIN + 30_000, 103 * MIN + 1, 95, 110)).toEqual([103]);
    expect(candidateMinutes(b, 101 * MIN + 59_999, 101 * MIN + 59_999, 95, 110)).toEqual([101]);
    expect(candidateMinutes(b, 105 * MIN, 200 * MIN, 95, 110)).toEqual([]);
  });
  it('treats equality at a level as reaching it', () => {
    expect(candidateMinutes(b, 100 * MIN, 100 * MIN, 99, 1e9)).toEqual([100]);
    expect(candidateMinutes(b, 100 * MIN, 100 * MIN, 0, 101)).toEqual([100]);
  });
});

describe('per-source read-back windows (Step-4 C-3, Step-9 round-2 C-6)', () => {
  const DAY = 86_400_000;
  it('names one data_lifecycle constant per source', () => {
    expect(SOURCE_RETENTION_CONSTANTS).toEqual({
      archive: 'signal_eval_archive.hot_retention_days',
      shadow: 'switch_on_shadow_evidence.hot_retention_days',
    });
  });
  it('classifies the staging values as full, in milliseconds', () => {
    expect(sourceWindowFrom('a', 15)).toEqual({ status: 'full', windowMs: 15 * DAY, days: 15 });
    expect(sourceWindowFrom('s', 90)).toEqual({ status: 'full', windowMs: 90 * DAY, days: 90 });
    expect(sourceWindowFrom('x', 14.5)).toEqual({ status: 'full', windowMs: 14.5 * DAY, days: 14.5 });
  });
  it('grades a window no longer than the 14-day expiry as short, recording the shortfall', () => {
    expect(sourceWindowFrom('x', 14)).toEqual({ status: 'short', windowMs: 14 * DAY, days: 14, shortfallDays: 0 });
    expect(sourceWindowFrom('x', 13.5)).toEqual({ status: 'short', windowMs: 13.5 * DAY, days: 13.5, shortfallDays: 0.5 });
  });
  it('marks anything not a positive finite number unavailable, never throws', () => {
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY, '15', null, undefined, {}]) {
      const w = sourceWindowFrom('x', bad);
      expect(w.status).toBe('unavailable');
      if (w.status === 'unavailable') expect(w.reason).toMatch(/must be a positive number of days/);
    }
  });
});

describe('one pass, per-source fail-closed (Step-9 round-2 C-6) and failed-pass health reset (C-7)', () => {
  const query = pool.query as unknown as ReturnType<typeof vi.fn>;
  const constant = getConstant as unknown as ReturnType<typeof vi.fn>;
  const setKnobs = (knobs: Record<string, unknown>) => {
    constant.mockImplementation(async (_m: string, name: string) => {
      const v = knobs[name];
      if (v instanceof Error) throw v;
      return v;
    });
  };
  const tablesQueried = () => query.mock.calls.map((c) => String(c[0]).match(/FROM (signal_eval_archive|switch_on_shadow_evidence)/)?.[1]);
  beforeEach(() => {
    query.mockReset();
    query.mockResolvedValue({ rows: [] });
    constant.mockReset();
  });

  it('skips only the source whose knob is unavailable; the other is still read and graded', async () => {
    setKnobs({
      'refusal_outcome.entry_quote_max_receipt_age_ms': 75000,
      [SOURCE_RETENTION_CONSTANTS.archive]: undefined,
      [SOURCE_RETENTION_CONSTANTS.shadow]: 90,
    });
    await runRefusalOutcomePass(Date.UTC(2026, 11, 6));
    expect(tablesQueried()).toEqual(['switch_on_shadow_evidence']);
    const s = getRefusalOutcomeStats().lastPassSources!;
    expect(s.archive.status).toBe('unavailable');
    expect(s.shadow).toEqual({ status: 'full', windowMs: 90 * 86_400_000, days: 90 });
  });

  it('a knob read that throws makes that source unavailable, not the pass', async () => {
    setKnobs({
      'refusal_outcome.entry_quote_max_receipt_age_ms': 75000,
      [SOURCE_RETENTION_CONSTANTS.archive]: 15,
      [SOURCE_RETENTION_CONSTANTS.shadow]: new Error('db down'),
    });
    await runRefusalOutcomePass(Date.UTC(2026, 11, 6));
    expect(tablesQueried()).toEqual(['signal_eval_archive']);
    const s = getRefusalOutcomeStats().lastPassSources!;
    expect(s.shadow.status).toBe('unavailable');
    if (s.shadow.status === 'unavailable') expect(s.shadow.reason).toMatch(/could not be read: db down/);
  });

  it('a short source is still read, and its shortfall is recorded', async () => {
    setKnobs({
      'refusal_outcome.entry_quote_max_receipt_age_ms': 75000,
      [SOURCE_RETENTION_CONSTANTS.archive]: 13,
      [SOURCE_RETENTION_CONSTANTS.shadow]: 90,
    });
    await runRefusalOutcomePass(Date.UTC(2026, 11, 6));
    expect(tablesQueried()).toEqual(['signal_eval_archive', 'switch_on_shadow_evidence']);
    expect(getRefusalOutcomeStats().lastPassSources!.archive).toEqual({
      status: 'short', windowMs: 13 * 86_400_000, days: 13, shortfallDays: 1,
    });
  });

  it('a failed timed pass nulls the previous pass health readings and counts the failure', async () => {
    setKnobs({
      'refusal_outcome.entry_quote_max_receipt_age_ms': 75000,
      [SOURCE_RETENTION_CONSTANTS.archive]: 15,
      [SOURCE_RETENTION_CONSTANTS.shadow]: 90,
    });
    await runRefusalOutcomePass(Date.UTC(2026, 11, 6));
    const before = getRefusalOutcomeStats();
    expect(before.lastPassSources).not.toBeNull();
    expect(before.lastPassUnfinalizedPastExpiry).toBe(0);

    query.mockRejectedValue(new Error('connection reset'));
    vi.useFakeTimers();
    try {
      startRefusalOutcomeResolver();
      await vi.advanceTimersByTimeAsync(10 * MIN);
      const after = getRefusalOutcomeStats();
      expect(after.passFailures).toBe(before.passFailures + 1);
      expect(after.lastPassSources).toBeNull();
      expect(after.lastPassUnfinalizedPastExpiry).toBeNull();
    } finally {
      stopRefusalOutcomeResolver();
      vi.useRealTimers();
    }
  });
});

describe('countUnfinalizedPastExpiry (Step-4 C-2)', () => {
  const cutoff = 100 * 86_400_000;
  const due = cutoff - EXPIRY_MS; // exactly at the expiry boundary: due
  it('counts pending rows past expiry that this pass did not finalize', () => {
    const pending = [{ decidedMs: due }, { decidedMs: due - 1 }, { decidedMs: due + 1 }];
    expect(countUnfinalizedPastExpiry(pending, [], cutoff)).toBe(2);
  });
  it('subtracts the past-expiry rows the pass finalized, and ignores finals that were not yet due', () => {
    const pending = [{ decidedMs: due }, { decidedMs: due - 1 }, { decidedMs: due + 1 }];
    const finals = [{ p: { decidedMs: due } }, { p: { decidedMs: due + 1 } }];
    expect(countUnfinalizedPastExpiry(pending, finals, cutoff)).toBe(1);
  });
  it('is zero when every due row was finalized', () => {
    const pending = [{ decidedMs: due }, { decidedMs: due - 5 }];
    expect(countUnfinalizedPastExpiry(pending, pending.map((p) => ({ p })), cutoff)).toBe(0);
  });
});

describe('classifyEntryQuote: a blocked row records the gap it observed (Step 9 r2 S-2)', () => {
  const T = 'crypto_ticker_snapshots';
  const q = (over: Partial<Quote>): Quote => ({ receiptAgeMs: 40_000, withinCeiling: true, ask: 10, bid: 9.9, last: 10, ...over });
  it('no snapshot at all: blocked, and the age is NULL because nothing was observed', () => {
    expect(classifyEntryQuote(undefined, 75_000, T)).toEqual({
      usable: false,
      detail: `no ${T} snapshot at or before decided_at`,
      receiptAgeMs: null,
    });
  });
  it('a snapshot older than the ceiling: blocked, and the age it observed is kept', () => {
    expect(classifyEntryQuote(q({ receiptAgeMs: 101_421_000, withinCeiling: false }), 75_000, T)).toEqual({
      usable: false,
      detail: `the latest ${T} snapshot at or before decided_at is older than the 75000 ms receipt-age ceiling`,
      receiptAgeMs: 101_421_000,
    });
  });
  it('the ceiling decision is the SQL flag, not the rounded age', () => {
    expect(classifyEntryQuote(q({ receiptAgeMs: 75_000, withinCeiling: false }), 75_000, T)).toMatchObject({
      usable: false,
      receiptAgeMs: 75_000,
    });
    expect(classifyEntryQuote(q({ receiptAgeMs: 75_000, withinCeiling: true }), 75_000, T).usable).toBe(true);
  });
  it('in the ceiling with neither ask nor last: blocked with its age', () => {
    expect(classifyEntryQuote(q({ ask: null, last: null }), 75_000, T)).toEqual({
      usable: false,
      detail: 'the entry snapshot carries neither an ask nor a last price',
      receiptAgeMs: 40_000,
    });
  });
  it('an ask enters at the ask and walks the bid; only a last enters and walks on the last', () => {
    const withAsk = q({ ask: 10.2, last: 10 });
    expect(classifyEntryQuote(withAsk, 75_000, T)).toEqual({ usable: true, field: 'bid', entry: 10.2, quote: withAsk });
    const lastOnly = q({ ask: null, last: 10 });
    expect(classifyEntryQuote(lastOnly, 75_000, T)).toEqual({ usable: true, field: 'last', entry: 10, quote: lastOnly });
  });
});
