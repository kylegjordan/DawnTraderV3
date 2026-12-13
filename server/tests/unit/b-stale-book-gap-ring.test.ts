/**
 * B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) increment 1 — the per-symbol gap ring (pre-audit §6.2, plan P-4/P-9/P-10).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { BookGapRings, MIN_SAMPLES, RING_SIZE, p95 } from '../../services/execution/book-gap-ring';

function feed(r: BookGapRings, sym: string, gaps: number[], start = 1_000, epochA = 0, epochB = 0): number {
  let t = start;
  r.record(sym, t, epochA, epochB);
  for (const g of gaps) { t += g; r.record(sym, t, epochA, epochB); }
  return t;
}

afterEach(() => vi.restoreAllMocks());

describe('BookGapRings — reads', () => {
  it('absent symbol reads null with zero samples', () => {
    expect(new BookGapRings('t').stats('X')).toEqual({ expectedMs: null, samples: 0, excluded: 0 });
  });

  it('cold ring (under MIN_SAMPLES gaps) reads null but reports its samples', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', Array(MIN_SAMPLES - 1).fill(100));
    expect(r.stats('A')).toEqual({ expectedMs: null, samples: MIN_SAMPLES - 1, excluded: 0 });
  });

  it('warm ring reads p95 of its gaps', () => {
    const r = new BookGapRings('t');
    // 19 gaps of 100 and one of 2000: nearest-rank p95 of 20 = rank 19 = 100; add a second 2000 → rank 19 of 21 sorted...
    feed(r, 'A', [...Array(19).fill(100), 2000]);
    expect(r.stats('A').expectedMs).toBe(100);
    expect(r.stats('A').samples).toBe(20);
  });

  it('nearest-rank p95 matches a hand computation', () => {
    const g = new Float64Array([5, 1, 4, 2, 3, 10, 9, 8, 7, 6]);
    // sorted 1..10; ceil(0.95*10)-1 = 9 → 10
    expect(p95(g, 10)).toBe(10);
    expect(p95(g, 4)).toBe(5); // first four: 5,1,4,2 → sorted 1,2,4,5; ceil(3.8)-1 = 3 → 5
    expect(Array.from(g)).toEqual([5, 1, 4, 2, 3, 10, 9, 8, 7, 6]); // never mutates the ring
  });

  it('holds at most RING_SIZE gaps and overwrites the oldest', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', [...Array(RING_SIZE).fill(10_000), ...Array(RING_SIZE).fill(50)]);
    expect(r.stats('A')).toEqual({ expectedMs: 50, samples: RING_SIZE, excluded: 0 });
  });

  it('symbols are independent', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', Array(10).fill(100));
    feed(r, 'B', Array(10).fill(900));
    expect(r.stats('A').expectedMs).toBe(100);
    expect(r.stats('B').expectedMs).toBe(900);
  });
});

describe('BookGapRings — epochs (Langston Step-2 blocking condition 3)', () => {
  it('a gap inside one epoch is kept', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', Array(10).fill(100), 1_000, 3, 7);
    expect(r.stats('A')).toEqual({ expectedMs: 100, samples: 10, excluded: 0 });
  });

  it.each([
    ['connection epoch bump', 1, 0],
    ['trust epoch bump (loss or restore)', 0, 1],
  ])('a gap straddling a %s is dropped and counted', (_label, dA, dB) => {
    const r = new BookGapRings('t');
    const t = feed(r, 'A', Array(10).fill(100), 1_000, 0, 0);
    // the outage: one stamp hours later in a new epoch — its gap must NOT enter the ring
    r.record('A', t + 3_600_000, dA, dB);
    expect(r.stats('A')).toEqual({ expectedMs: 100, samples: 10, excluded: 1 });
    // the next stamp in the new epoch is a normal gap again
    r.record('A', t + 3_600_100, dA, dB);
    expect(r.stats('A')).toEqual({ expectedMs: 100, samples: 11, excluded: 1 });
  });

  it('a negative or non-finite gap is not stored', () => {
    const r = new BookGapRings('t');
    r.record('A', 1_000, 0, 0);
    r.record('A', 900, 0, 0);
    r.record('A', Number.NaN, 0, 0);
    expect(r.stats('A').samples).toBe(0);
  });
});

describe('BookGapRings — failure never reaches the caller (P-10 b)', () => {
  it('a write that throws is swallowed, warns once, and the symbol reads null from then on', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', Array(10).fill(100));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const slots = (r as unknown as { slots: Map<string, unknown> }).slots;
    const real = slots.get('A') as { gaps: Float64Array };
    // force the next write to throw inside record()
    Object.defineProperty(real, 'head', { get() { throw new Error('boom'); }, configurable: true });
    expect(() => r.record('A', 99_999, 0, 0)).not.toThrow();
    expect(() => r.record('A', 99_999, 0, 0)).not.toThrow();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(r.stats('A').expectedMs).toBeNull();
  });

  it('a failed slot never recovers on its own', () => {
    const r = new BookGapRings('t');
    feed(r, 'A', Array(10).fill(100));
    r.markFailedForTest('A');
    feed(r, 'A', Array(20).fill(100), 50_000);
    expect(r.stats('A').expectedMs).toBeNull();
  });
});

describe('BookGapRings — write path allocates nothing (source fence)', () => {
  const src = readFileSync(path.join(__dirname, '../../services/execution/book-gap-ring.ts'), 'utf8');
  const body = src.slice(src.indexOf('  record('), src.indexOf('  stats('));
  // everything after the first-stamp `return;` is the steady-state write
  const steady = body.slice(body.indexOf('return;\n      }') + 'return;\n      }'.length, body.indexOf('} catch'));
  it('has no push, shift, sort, array literal or object literal on the steady-state write', () => {
    expect(steady.length).toBeGreaterThan(100);
    expect(steady).not.toMatch(/\.push\(|\.shift\(|\.sort\(|\.slice\(|\[\s*\]|=\s*\{|new /);
  });
});
