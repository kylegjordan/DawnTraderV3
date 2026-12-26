// Batch 31: Global null reason tracker for strategy detect functions.
//
// ONE SHARED SLOT. A strategy's detect() records why it declined with setNullReason(); the caller
// resets the slot before the call and reads it back after a null return. Every writer in the
// process writes the same slot, so a read returns the reason of whoever wrote LAST.
//
// SAFE ONLY WHEN NO `await` LIES BETWEEN THE RESET AND THE READ. Node runs one piece of code at a
// time, so a reset → synchronous detect → read sequence cannot be interleaved. Any `await` in
// between lets other work run first — another strategy evaluation, a route handler, a timer —
// and its write is what the read then returns. "Serial for-of loops" is not the condition; the
// absence of an await between reset and read is.
//   - The signal orchestrator and the xStock eval cycle read synchronously after a synchronous
//     detect call: safe.
//   - KNOWN EXCEPTION: the crypto VTS resets, then awaits `generatePhase10Signal`, then reads.
//     Its read spans that function's own awaits. B-NULL-REASON-LOCAL (#1178) measures how often
//     the value read is not the evaluation's own (the provenance read below);
//     B-NULL-REASON-RETURN-VALUE is the fix (the reason returned from the call, no shared slot).
//   - Several route handlers (strategy health, strategy test, scan diagnostics, the validators,
//     signal backfill) call detectors with NO reset and NO read; they still write the slot.
//
// PROVENANCE (B-NULL-REASON-LOCAL, #1178). A caller may run its evaluation inside
// runWithNullReasonContext(); each write then records which evaluation made it, and
// readNullReasonWithProvenance() reports whether the value read came from this evaluation.
// The reason value, and the behaviour of the three original functions, are unchanged.
// INSTRUMENT LIMIT — work scheduled from INSIDE a context (a promise, a timer, an interval first
// started there) inherits that context, so a detector it reaches would read as the evaluation's
// OWN write. That direction UNDER-counts. No current path does this; a future one would be
// invisible here, so a zero from this instrument is bounded by it.
import { AsyncLocalStorage } from 'node:async_hooks';

/** One evaluation's view of the shared slot. Mutable by design: the tracker writes it. */
interface NullReasonContext {
  /** Identity of the evaluation. Never compared to anything but another context's token. */
  readonly token: symbol;
  /** The last reason THIS evaluation wrote (reset included) — what the read should return. */
  lastOwnReason: string;
  /** Set by markNullReasonAwaitReached(): the evaluation reached an await, so other work could run. */
  reachedAwait: boolean;
}

const _context = new AsyncLocalStorage<NullReasonContext>();

let _currentNullReason: string = 'unknown';
/** Token of the context that made the last write; undefined when the writer was outside any. */
let _lastWriterToken: symbol | undefined;

function writeSlot(reason: string): void {
  _currentNullReason = reason;
  const ctx = _context.getStore();
  _lastWriterToken = ctx?.token;
  if (ctx) ctx.lastOwnReason = reason;
}

export function setNullReason(reason: string): void {
  writeSlot(reason);
}

export function getNullReason(): string {
  return _currentNullReason;
}

export function resetNullReason(): void {
  writeSlot('unknown');
}

/** Run `fn` as one evaluation: every slot write made inside it (across its awaits) is tagged as
 *  this evaluation's own. Returns whatever `fn` returns (a promise for an async `fn`). */
export function runWithNullReasonContext<T>(fn: () => T): T {
  return _context.run(
    { token: Symbol('null-reason-evaluation'), lastOwnReason: 'unknown', reachedAwait: false },
    fn,
  );
}

/** Mark that the current evaluation has reached an await (no-op outside a context). */
export function markNullReasonAwaitReached(): void {
  const ctx = _context.getStore();
  if (ctx) ctx.reachedAwait = true;
}

export interface NullReasonProvenanceRead {
  /** Exactly what getNullReason() returns at this moment. */
  reason: string;
  /** The last write was made outside this evaluation (provenance only — the value may still match). */
  crossed: boolean;
  /** The value read differs from this evaluation's own last write: a wrong reason would be used. */
  misattributed: boolean;
  /** The evaluation reached an await before this read. */
  exposed: boolean;
  /** Called inside a context. Outside one there is no own write to compare, so the three flags are false. */
  inContext: boolean;
  /** This evaluation's own last write (equal to `reason` unless misattributed). */
  ownReason: string;
}

/** Read the slot and report where the value came from. Call it inside the same context the
 *  reset ran in, with no await between this read and the end of the evaluated call. */
export function readNullReasonWithProvenance(): NullReasonProvenanceRead {
  const reason = _currentNullReason;
  const ctx = _context.getStore();
  if (!ctx) {
    return { reason, crossed: false, misattributed: false, exposed: false, inContext: false, ownReason: reason };
  }
  return {
    reason,
    crossed: _lastWriterToken !== ctx.token,
    misattributed: reason !== ctx.lastOwnReason,
    exposed: ctx.reachedAwait,
    inContext: true,
    ownReason: ctx.lastOwnReason,
  };
}

/** Per-cycle counters for the provenance reads (carried on the VTS eval snapshot, summed into its
 *  24h roll-up, persisted with the per-cycle day files). `reads`/`readsExposed` are the denominators. */
export interface NullReasonProvenanceCounters {
  reads: number;
  readsExposed: number;
  crossedExposed: number;
  crossedUnexposed: number;
  misattributedExposed: number;
  misattributedUnexposed: number;
}

export function emptyNullReasonProvenanceCounters(): NullReasonProvenanceCounters {
  return { reads: 0, readsExposed: 0, crossedExposed: 0, crossedUnexposed: 0, misattributedExposed: 0, misattributedUnexposed: 0 };
}

/** Count one read into `counters`. */
export function countNullReasonRead(counters: NullReasonProvenanceCounters, read: NullReasonProvenanceRead): void {
  counters.reads++;
  if (read.exposed) counters.readsExposed++;
  if (read.crossed) {
    if (read.exposed) counters.crossedExposed++; else counters.crossedUnexposed++;
  }
  if (read.misattributed) {
    if (read.exposed) counters.misattributedExposed++; else counters.misattributedUnexposed++;
  }
}

/** Add `source` into `target`. A missing source (a snapshot written before these counters
 *  existed) and a missing field each count as 0. */
export function addNullReasonProvenanceCounters(
  target: NullReasonProvenanceCounters,
  source: Partial<NullReasonProvenanceCounters> | undefined,
): void {
  if (!source) return;
  // Key-driven, so a counter added to the interface (and to emptyNullReasonProvenanceCounters)
  // is summed here without a second hand-written line (Langston C-3, Step 4).
  for (const key of Object.keys(emptyNullReasonProvenanceCounters()) as (keyof NullReasonProvenanceCounters)[]) {
    target[key] += source[key] ?? 0;
  }
}

/** Most `[B-NULL-REASON-LOCAL][MISATTRIBUTED]` lines one VTS cycle writes. The counters carry the
 *  full count; the lines are examples only, so a high rate (the unknown this batch measures)
 *  cannot flood the error log for the window (Langston C-1, Step 4). */
export const MISATTRIBUTED_WARN_LINES_PER_CYCLE = 3;

/** Whether this misattributed read, already counted into this cycle's `counters`, is one of the
 *  first MISATTRIBUTED_WARN_LINES_PER_CYCLE of the cycle. */
export function shouldLogMisattributedRead(counters: NullReasonProvenanceCounters): boolean {
  return counters.misattributedExposed + counters.misattributedUnexposed <= MISATTRIBUTED_WARN_LINES_PER_CYCLE;
}
