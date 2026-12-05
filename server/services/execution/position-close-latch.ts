/**
 * ⛔ B-DB-UNREACHABLE-POSTURE PL-7 (#1260) — the SECOND layer behind the trade-record writer guard.
 *
 * The first layer is in the database: `updateClosedTrade` books only a record that is still open
 * (`closed_at IS NULL`), so a second writer finds no row and books nothing. That layer stops a double
 * BOOKING. This layer stops two closes of ONE position from RUNNING AT ONCE in this process — the
 * engine cycle, the never-filled drop, an operator close (manual / close-all / kill switch / engine
 * stop) and the stop flow's orphan step can all reach the same position, and before this they could
 * interleave between their read of the position and their write of its record.
 *
 * WHY IT IS MODULE-LEVEL AND NOT A FIELD OF ONE ENGINE: the execution engine is constructed at more than
 * one site, and the stop flow's orphan close is a module-level function with no engine at all. A latch
 * held by one instance is invisible to another; a latch held here is shared by every caller in the
 * process. (Across processes the database guard above is the only protection, by design.)
 *
 * TWO PIECES:
 *  1. a per-(mode, position) latch that SERIALISES closes of one position. It never skips: the second
 *     closer waits, then runs its own body, which re-reads the position (or meets the writer guard) and
 *     finds the work already done.
 *  2. one gate per mode. Every per-position close takes it SHARED, so closes of different positions still
 *     run side by side. The hard reset — which closes every open record of the mode in one statement and
 *     deletes every position — takes it EXCLUSIVE, so it neither starts while a close is mid-flight nor
 *     lets one start until it is done. A waiting exclusive holder blocks NEW shared holders (writer
 *     preference), so a steady stream of closes cannot starve a reset.
 *
 * ORDER: the mode gate is always taken BEFORE the position latch and released after it. The exclusive
 * holder never takes a position latch. With one order and no nesting there is no deadlock cycle.
 *
 * ⛔ NOT RE-ENTRANT. A body run under a position latch must never close the SAME position again through
 * this module (it would wait on itself). The wrapped bodies were read for nested closes when this was
 * written: none exist. Keep it that way.
 *
 * Dependency-free on purpose, so `storage.ts` can import it without an import cycle.
 */

export type CloseLatchMode = 'paper' | 'live';

/**
 * How long the hard reset waits for in-flight closes before it REFUSES. An operator-run reset is the only
 * exclusive holder; a close that has hung (for example on an unreachable database) must not hold the reset
 * forever, and while the reset waits no new close can start. Refusing returns the reset to the operator,
 * who can retry. ⚠️ The gate covers only the reset's DATABASE step: the reset service has already stopped
 * the engine and cleared its in-memory state before it reaches that step, so a refusal leaves the engine
 * stopped and every trade record and position as it was — not the whole system untouched. The operation
 * queue does not retry it, because the reset service returns the failure rather than throwing it.
 * An operational wait, not a trading decision.
 */
export const RESET_GATE_WAIT_MS = 30_000;

export class CloseGateTimeoutError extends Error {
  constructor(public readonly mode: CloseLatchMode, public readonly waitedMs: number, public readonly inFlight: number) {
    super(`[B-DB-UNREACHABLE-POSTURE][RESET_GATE_TIMEOUT:${mode}] ${inFlight} close(s) still in flight after ${waitedMs} ms — database reset refused, no trade record or position changed`);
    this.name = 'CloseGateTimeoutError';
  }
}

class ModeGate {
  private shared = 0;
  private exclusive = false;
  private exclusiveWaiting = 0;
  private parked: Array<() => void> = [];

  private wakeAll(): void {
    const parked = this.parked;
    this.parked = [];
    for (const resume of parked) resume();
  }

  private park(): Promise<void> {
    return new Promise<void>((resolve) => this.parked.push(resolve));
  }

  get inFlight(): number { return this.shared; }
  get snapshot(): { shared: number; exclusive: boolean; exclusiveWaiting: number } {
    return { shared: this.shared, exclusive: this.exclusive, exclusiveWaiting: this.exclusiveWaiting };
  }

  async acquireShared(): Promise<() => void> {
    while (this.exclusive || this.exclusiveWaiting > 0) await this.park();
    this.shared++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.shared--;
      if (this.shared === 0) this.wakeAll();
    };
  }

  async acquireExclusive(mode: CloseLatchMode, waitMs: number): Promise<() => void> {
    this.exclusiveWaiting++;
    const started = Date.now();
    try {
      while (this.exclusive || this.shared > 0) {
        const left = waitMs - (Date.now() - started);
        if (left <= 0) throw new CloseGateTimeoutError(mode, Date.now() - started, this.shared);
        let timer: ReturnType<typeof setTimeout> | undefined;
        await Promise.race([
          this.park(),
          new Promise<void>((resolve) => { timer = setTimeout(resolve, left); (timer as any)?.unref?.(); }),
        ]);
        if (timer) clearTimeout(timer);
      }
    } catch (error) {
      this.exclusiveWaiting--;
      // Shared holders parked behind this waiter may proceed now that it has given up.
      this.wakeAll();
      throw error;
    }
    this.exclusiveWaiting--;
    this.exclusive = true;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.exclusive = false;
      this.wakeAll();
    };
  }
}

const gates = new Map<CloseLatchMode, ModeGate>();
const positionTails = new Map<string, Promise<void>>();

function gateFor(mode: CloseLatchMode): ModeGate {
  let gate = gates.get(mode);
  if (!gate) { gate = new ModeGate(); gates.set(mode, gate); }
  return gate;
}

async function lockPosition(key: string): Promise<() => void> {
  const previous = positionTails.get(key) ?? Promise.resolve();
  let release!: () => void;
  const mine = new Promise<void>((resolve) => { release = resolve; });
  const tail = previous.then(() => mine);
  positionTails.set(key, tail);
  await previous;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    release();
    if (positionTails.get(key) === tail) positionTails.delete(key);
  };
}

/** Run `fn` holding the mode gate SHARED — for a close that has no single position to latch on. */
export async function withModeShared<T>(mode: CloseLatchMode, fn: () => Promise<T>): Promise<T> {
  const releaseGate = await gateFor(mode).acquireShared();
  try {
    return await fn();
  } finally {
    releaseGate();
  }
}

/** Run `fn` as the only close of this position in this process, holding the mode gate SHARED. */
export async function withPositionClose<T>(mode: CloseLatchMode, positionId: string, fn: () => Promise<T>): Promise<T> {
  const releaseGate = await gateFor(mode).acquireShared();
  try {
    const releasePosition = await lockPosition(`${mode}:${positionId}`);
    try {
      return await fn();
    } finally {
      releasePosition();
    }
  } finally {
    releaseGate();
  }
}

/**
 * Run `fn` holding the mode gate EXCLUSIVE — no close of this mode is in flight while it runs, and none
 * starts until it returns. Waits at most `waitMs` for in-flight closes, then throws `CloseGateTimeoutError`
 * without running `fn`.
 */
export async function withModeExclusive<T>(mode: CloseLatchMode, fn: () => Promise<T>, waitMs: number = RESET_GATE_WAIT_MS): Promise<T> {
  const releaseGate = await gateFor(mode).acquireExclusive(mode, waitMs);
  try {
    return await fn();
  } finally {
    releaseGate();
  }
}

/** Test-only: the gate's counters and the number of positions with a latch held or queued. */
export function _closeLatchStateForTests(mode: CloseLatchMode): { shared: number; exclusive: boolean; exclusiveWaiting: number; positionsLatched: number } {
  const prefix = `${mode}:`;
  let positionsLatched = 0;
  for (const key of positionTails.keys()) if (key.startsWith(prefix)) positionsLatched++;
  return { ...gateFor(mode).snapshot, positionsLatched };
}

/** Test-only: forget every gate and latch. */
export function _resetCloseLatchForTests(): void {
  gates.clear();
  positionTails.clear();
}
