/**
 * B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) increment 1 — term 2 of the three-term staleness design.
 *
 * Per-symbol ring of the last RING_SIZE inter-arrival gaps between a book's freshness stamps, read at REFUSAL time only:
 * the symbol's own expected gap = p95 of the ring, `null` under MIN_SAMPLES. Pre-audit §6.2
 * (`Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md`).
 *
 * ⛔ RECORD-ONLY. Nothing here is a gate input; the fill depth gate's verdict is unchanged by this module.
 *
 * WRITE PATH (Langston Step-3 item 5): each symbol's slot is a `Float64Array(RING_SIZE)` plus a head index and a fill
 * count, allocated ONCE on the symbol's first stamp and never resized. A stamp does one Map lookup, a subtraction, an
 * indexed store and a head increment — no push, no shift, no array or object literal, no sort. The copy-and-sort for
 * p95 happens only on a read (a refusal: a few per day). `record` NEVER THROWS: on any error the symbol's slot is
 * marked failed, reads `null` from then on, and one warning is logged per symbol. The caller's stamp is written
 * regardless (the call sits beside it, never in front of it).
 *
 * EPOCHS (Langston Step-2 blocking condition 3): the freshness stamp is never cleared, so the first stamp after an
 * outage would enter a gap spanning the whole outage. Each stamp carries the epoch(s) it was taken in; a gap enters the
 * ring only if every epoch is unchanged since the previous stamp, otherwise it is DROPPED and counted in `excluded`.
 * Up to two epoch dimensions per symbol (crypto: connection + trust; xStock: connection only, the second passed as 0).
 */

export const RING_SIZE = 64;
export const MIN_SAMPLES = 8;
const P95 = 0.95;

interface Slot {
  gaps: Float64Array;
  /** [lastStampMs] — a Float64Array so the write allocates nothing. */
  last: Float64Array;
  /** [epochA, epochB] at the previous stamp. */
  epochs: Int32Array;
  head: number;
  count: number;
  excluded: number;
  failed: boolean;
}

export interface GapStats {
  /** p95 of the ring in ms; null under MIN_SAMPLES gaps or after a ring failure. */
  expectedMs: number | null;
  /** gaps currently held (0..RING_SIZE). */
  samples: number;
  /** gaps dropped since start because an epoch changed between the two stamps. */
  excluded: number;
}

export class BookGapRings {
  private readonly slots = new Map<string, Slot>();
  private readonly warned = new Set<string>();

  constructor(private readonly label: string) {}

  /**
   * Record a freshness stamp for `symbol` at `nowMs`, taken in epochs (`epochA`, `epochB`). Never throws.
   * The first stamp of a symbol only seeds `last`; a gap needs two stamps. Slots are never pruned: they are bounded by the
   * symbol universe the feed subscribes to.
   */
  record(symbol: string, nowMs: number, epochA: number, epochB: number): void {
    let slot: Slot | undefined;
    try {
      slot = this.slots.get(symbol);
      if (slot === undefined) {
        slot = {
          gaps: new Float64Array(RING_SIZE),
          last: new Float64Array(1),
          epochs: new Int32Array(2),
          head: 0,
          count: 0,
          excluded: 0,
          failed: false,
        };
        slot.last[0] = nowMs;
        slot.epochs[0] = epochA;
        slot.epochs[1] = epochB;
        this.slots.set(symbol, slot);
        return;
      }
      if (slot.failed) return;
      if (slot.epochs[0] !== epochA || slot.epochs[1] !== epochB) {
        slot.excluded++;
      } else {
        const gap = nowMs - slot.last[0];
        if (Number.isFinite(gap) && gap >= 0) {
          slot.gaps[slot.head] = gap;
          slot.head = (slot.head + 1) % RING_SIZE;
          if (slot.count < RING_SIZE) slot.count++;
        }
      }
      slot.last[0] = nowMs;
      slot.epochs[0] = epochA;
      slot.epochs[1] = epochB;
    } catch (err) {
      if (slot) slot.failed = true;
      if (!this.warned.has(symbol)) {
        this.warned.add(symbol);
        console.warn(`[B-STALE-BOOK-DEPTH-REFUSAL][${this.label}] gap ring failed for ${symbol}; reads null from now: ${(err as Error)?.message ?? String(err)}`);
      }
    }
  }

  /** Refusal-time read. Absent symbol ⇒ `{ expectedMs: null, samples: 0, excluded: 0 }`. Never throws. */
  stats(symbol: string): GapStats {
    try {
      const slot = this.slots.get(symbol);
      if (!slot) return { expectedMs: null, samples: 0, excluded: 0 };
      if (slot.failed) return { expectedMs: null, samples: slot.count, excluded: slot.excluded };
      return { expectedMs: slot.count < MIN_SAMPLES ? null : p95(slot.gaps, slot.count), samples: slot.count, excluded: slot.excluded };
    } catch {
      return { expectedMs: null, samples: 0, excluded: 0 };
    }
  }

  /** Test seam: force a symbol's slot into the failed state. */
  markFailedForTest(symbol: string): void {
    const slot = this.slots.get(symbol);
    if (slot) slot.failed = true;
  }

  /** Test seam: empty every slot (a process restart). */
  resetForTest(): void {
    this.slots.clear();
    this.warned.clear();
  }
}

/** Nearest-rank p95 over the first `count` entries (ring order is irrelevant to a quantile). Copies; never mutates. */
export function p95(gaps: Float64Array, count: number): number {
  const sorted = Float64Array.prototype.slice.call(gaps, 0, count) as Float64Array;
  sorted.sort();
  const rank = Math.ceil(P95 * count) - 1;
  return sorted[Math.min(Math.max(rank, 0), count - 1)];
}
