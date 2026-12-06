/**
 * B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3, commit 2 — the outcome resolver's pure pieces.
 *
 * The database-facing pass (runRefusalOutcomePass) is exercised on staging at Step 7; these tests pin the arithmetic
 * and the walk rules it rests on: which levels can be walked, the taker-both-legs round trip, the first crossing
 * (window bounds, stop tested first, missing prices skipped), and the minute-bucket narrowing.
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../db', () => ({ pool: {}, db: {} }));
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
  sourceWindowMsFrom,
  type Buckets,
  type Tick,
} from '../../services/data-archive/refusal-outcome-resolver';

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

describe('per-source read-back windows (Step-4 C-3)', () => {
  const DAY = 86_400_000;
  it('names one data_lifecycle constant per source', () => {
    expect(SOURCE_RETENTION_CONSTANTS).toEqual({
      archive: 'signal_eval_archive.hot_retention_days',
      shadow: 'switch_on_shadow_evidence.hot_retention_days',
    });
  });
  it('converts the staging values to milliseconds', () => {
    expect(sourceWindowMsFrom('a', 15)).toBe(15 * DAY);
    expect(sourceWindowMsFrom('s', 90)).toBe(90 * DAY);
  });
  it('refuses a window no longer than the 14-day expiry, and anything not a number', () => {
    for (const bad of [14, 13.5, 0, -1, Number.NaN, Number.POSITIVE_INFINITY, '15', null, undefined, {}]) {
      expect(() => sourceWindowMsFrom('x', bad)).toThrow(/greater than the 14-day expiry/);
    }
  });
  it('accepts a window just past the expiry', () => {
    expect(sourceWindowMsFrom('x', 14.5)).toBe(14.5 * DAY);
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
