/**
 * B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, #1078) P5 — the B70 batch writer takes its write slot BEFORE it takes rows out
 * of a buffer, so a slot timeout loses nothing; a zero-row flush touches nothing; one flush takes at most 5,000 rows.
 *
 * The REAL writer runs; only the database is faked. Since row 119 P6 each chunk checks out its own client
 * (`pool.connect()`) and runs its statement through `drizzle({ client }).execute`; both are faked here, and each
 * statement follows a plan, in call order: `ok` resolves, `fail` rejects, `hang` returns a promise the test settles
 * later (that is how a test holds both of the writer's two slots). Fake timers drive the writer's 5-second slot timeout.
 * The timer path's flush is driven by `_runFlushTickForTests` (row 119 P7 deleted `stopArchiveBatchWriter`, rule 18).
 *
 * Mutation proofs, by hand at Step 3 (each must turn a named test red):
 *   - move the chunk splice above `await acquireSlot()`   → (a) fails (the buffer empties on a timeout);
 *   - take the whole buffer instead of the bound           → (c) fails (one acquisition writes 12 chunks);
 *   - drop the `buf.flushing` skip in flushTable           → (b1) and (b3) fail (a second flush of one table runs).
 * Row 119 C-2: the old (b2)/(b3) cases exercised the zero-row branch and the empty-buffer slot-timeout branch; both
 * branches are deleted as unreachable under single-flight, and the cases now assert the skip that replaced them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Step = 'ok' | 'fail' | 'hang';
const h = vi.hoisted(() => ({
  plan: [] as Step[],
  hung: [] as Array<{ resolve: () => void; reject: (e: Error) => void }>,
  execute: vi.fn(),
  connect: vi.fn(),
  released: [] as Array<Error | undefined>,
  signalEvalEnabled: true,
}));

vi.mock('../../db', () => ({ db: { execute: h.execute }, pool: { connect: h.connect } }));
vi.mock('drizzle-orm/node-postgres', () => ({ drizzle: vi.fn(() => ({ execute: h.execute })) }));
vi.mock('../../core/metrics/calibration-epoch', () => ({ getCalibrationEpoch: vi.fn(() => 7) }));
vi.mock('../../services/data-archive/archive-config', () => ({
  getArchiveConfig: vi.fn(() => ({ exitDecisionEnabled: true, signalEvalEnabled: h.signalEvalEnabled })),
}));
// The refusal ledger's own archiver is replaced by the one hop that matters here: it ENQUEUES into the real writer.
vi.mock('../../services/data-archive/signal-eval-archiver', async () => {
  const w = await import('../../services/data-archive/archive-batch-writer');
  return {
    archiveSignalEval: vi.fn((input: { capturedAt?: number; gateDecision?: Record<string, unknown> }) => {
      w.registerArchiveTable('signal_eval_archive', ['captured_at', 'gate_decision']);
      w.enqueueArchiveRow('signal_eval_archive', {
        captured_at: new Date(Date.now()),
        gate_decision: input.gateDecision ?? {},
      });
      return 'enqueued';
    }),
  };
});
vi.mock('../../services/data-archive/switch-on-evidence-sink', () => ({ emitEvReject: vi.fn(() => true) }));

const M0 = Date.UTC(2026, 11, 23, 14, 0, 0);
const SLOT_TIMEOUT_MS = 5_000;

type Writer = typeof import('../../services/data-archive/archive-batch-writer');
let w: Writer;

function program(...steps: Step[]): void {
  h.plan.push(...steps);
}

/** Let every pending promise callback run (no timers advance). */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

/** Two other tables whose INSERTs hang, so both of the writer's slots are held until `releaseHolders()`. */
async function holdBothSlots(): Promise<{ done: Promise<void> }> {
  w.registerArchiveTable('holder_a', ['v']);
  w.registerArchiveTable('holder_b', ['v']);
  w.enqueueArchiveRow('holder_a', { v: 1 });
  w.enqueueArchiveRow('holder_b', { v: 1 });
  program('hang', 'hang');
  const p = w._runFlushTickForTests();
  await settle();
  expect(h.hung.length).toBe(2);
  // Wrapped: an async function that RETURNS a promise adopts it, so returning `p` bare would wait for the holders.
  return { done: p };
}

async function releaseHolders(holders: { done: Promise<void> }): Promise<void> {
  for (const d of h.hung.splice(0, 2)) d.resolve();
  await settle();
  await holders.done;
}

/** Every row a table's listener was told was written, plus its lost rows by cause. */
function watch(table: string) {
  const seen = { written: [] as unknown[], lost: [] as Array<{ row: unknown; cause: string }> };
  w.registerArchiveOutcomeListener(table, {
    written: (rows) => seen.written.push(...rows.map((r) => r.seq)),
    lost: (rows, cause) => seen.lost.push(...rows.map((r) => ({ row: r.seq, cause }))),
  });
  return seen;
}

beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(M0 + 10_000);
  h.plan.length = 0;
  h.hung.length = 0;
  h.signalEvalEnabled = true;
  h.released.length = 0;
  h.connect.mockReset();
  h.connect.mockImplementation(() => {
    const listeners = new Set<(e: Error) => void>();
    return Promise.resolve({
      once: (_ev: string, fn: (e: Error) => void) => { listeners.add(fn); },
      removeListener: (_ev: string, fn: (e: Error) => void) => { listeners.delete(fn); },
      release: (e?: Error) => { h.released.push(e); },
    });
  });
  h.execute.mockReset();
  h.execute.mockImplementation(() => {
    const step = h.plan.shift() ?? 'ok';
    if (step === 'ok') return Promise.resolve({ rows: [] });
    if (step === 'fail') return Promise.reject(new Error('insert failed'));
    return new Promise((resolve, reject) => h.hung.push({ resolve: () => resolve({ rows: [] }), reject }));
  });
  w = await import('../../services/data-archive/archive-batch-writer');
  w._resetForTests();
});

afterEach(() => {
  w._resetForTests();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('(a) a slot timeout keeps every row', () => {
  it('rows stay buffered, nothing is reported lost, the event is counted; the next flush writes each row once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    const holders = await holdBothSlots();
    for (let i = 0; i < 3; i++) w.enqueueArchiveRow('t', { seq: i });

    const waiting = w._runFlushTickForTests(); // t queues for a slot
    await vi.advanceTimersByTimeAsync(SLOT_TIMEOUT_MS + 1);
    await waiting;

    const s = w.getArchiveStats().t;
    expect(s.bufferDepth).toBe(3); // the old code had already spliced all three out here
    expect(s.slotTimeouts).toBe(1);
    expect(s.flushFailedRows).toBe(0);
    expect(s.lastError).toBeNull(); // C-6: a wait is not a failure; lastError keeps the last real one
    expect(seen.lost).toEqual([]);
    expect(warn.mock.calls.some((c) => String(c[0]).includes("slot timeout table='t' — kept 3 rows"))).toBe(true);

    await releaseHolders(holders);
    await w._runFlushTickForTests();
    expect(seen.written).toEqual([0, 1, 2]);
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 0, totalFlushed: 3, lastError: null });
  });

  it('control: an INSERT failure still reports flush_failed for the rows that flush took', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    for (let i = 0; i < 2; i++) w.enqueueArchiveRow('t', { seq: i });
    program('fail');
    await w._runFlushTickForTests();
    expect(seen.lost).toEqual([{ row: 0, cause: 'flush_failed' }, { row: 1, cause: 'flush_failed' }]);
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 0, flushFailedRows: 2, slotTimeouts: 0, lastError: 'insert failed' });
    expect(err).toHaveBeenCalled();
  });
});

describe('(b) one flush per table at a time (row 119 P6 single-flight; C-1(b): the custodian of disjointness)', () => {
  it('(b1) a tick that arrives while a flush of the table is running skips it; every row is written exactly once', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    const holders = await holdBothSlots();
    for (let i = 0; i < 3; i++) w.enqueueArchiveRow('t', { seq: i });
    const first = w._runFlushTickForTests(); // t queues for a slot

    program('hang'); // the first flush's INSERT will hang once it holds a slot
    h.hung.shift()!.resolve(); // free one slot: the first flush takes it and its one chunk, rows 0..2
    await settle();
    expect(w.getArchiveStats().t.bufferDepth).toBe(0);

    for (let i = 3; i < 5; i++) w.enqueueArchiveRow('t', { seq: i });
    const callsBefore = h.connect.mock.calls.length;
    const second = w._runFlushTickForTests(); // t is still flushing: skipped, rows 3..4 stay buffered
    await settle();
    expect(w.getArchiveStats().t.bufferDepth).toBe(2);
    expect(h.connect.mock.calls.length - callsBefore).toBe(0);
    for (const d of h.hung.splice(0)) d.resolve(); // let the other holder and the first flush's INSERT finish
    await settle();
    await Promise.all([holders.done, first, second]);
    await w._runFlushTickForTests(); // the next tick takes rows 3..4

    expect(seen.written).toEqual([0, 1, 2, 3, 4]);
    expect(w.getArchiveStats().t.totalFlushed).toBe(5);
  });

  it('(b2) a failed chunk drops only itself; the second tick skips while the first runs; lastFlushAt stays unset', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    w.registerArchiveTable('t', ['seq']);
    const holders = await holdBothSlots();
    w.enqueueArchiveRow('t', { seq: 0 });
    const first = w._runFlushTickForTests(); // waits; will take row 0 and FAIL
    const second = w._runFlushTickForTests(); // t is flushing: skipped
    program('fail');
    await releaseHolders(holders);
    await Promise.all([first, second]);
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 0, flushFailedRows: 1, lastError: 'insert failed', lastFlushAt: null });
    expect(err).toHaveBeenCalledTimes(1);
  });
});

describe('(b3) a skipped tick is not a slot timeout', () => {
  it('flush A waits for a slot; a tick during the wait skips t; only A takes the rows; nothing counts a timeout', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    w.registerArchiveTable('t', ['seq']);
    const holders = await holdBothSlots();
    w.enqueueArchiveRow('t', { seq: 0 });
    const first = w._runFlushTickForTests(); // A queues for a slot
    const second = w._runFlushTickForTests(); // skipped: A is flushing
    program('hang'); // A's INSERT holds its slot
    h.hung.shift()!.resolve(); // free ONE holder: A takes it and the row
    await settle();
    expect(w.getArchiveStats().t.bufferDepth).toBe(0);
    await vi.advanceTimersByTimeAsync(SLOT_TIMEOUT_MS + 1);
    await second;
    expect(w.getArchiveStats().t).toMatchObject({ slotTimeouts: 0, lastError: null });
    expect(warn.mock.calls.some((c) => String(c[0]).includes('slot timeout'))).toBe(false);
    for (const d of h.hung.splice(0)) d.resolve();
    await settle();
    await Promise.all([holders.done, first]);
    expect(w.getArchiveStats().t).toMatchObject({ totalFlushed: 1, slotTimeouts: 0 });
  });
});

describe('(c) the per-acquisition bound', () => {
  it('a 12,000-row backlog goes out as 5,000 + 5,000 + 2,000, in order', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    for (let i = 0; i < 12_000; i++) w.enqueueArchiveRow('t', { seq: i });

    await w._runFlushTickForTests();
    expect(h.execute).toHaveBeenCalledTimes(5); // 5 chunks of 1,000
    expect(w.getArchiveStats().t.bufferDepth).toBe(7_000);
    await w._runFlushTickForTests();
    expect(w.getArchiveStats().t.bufferDepth).toBe(2_000);
    await w._runFlushTickForTests();
    expect(w.getArchiveStats().t.bufferDepth).toBe(0);
    expect(h.execute).toHaveBeenCalledTimes(12);
    expect(seen.written).toEqual(Array.from({ length: 12_000 }, (_, i) => i));
  });

  it('the boot line states the bound', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    w.startArchiveBatchWriter();
    expect(log.mock.calls.some((c) => String(c[0]).includes('max 5000 rows per slot'))).toBe(true);
  });
});

describe('(d) the two capture ledgers count a kept row as written exactly once', () => {
  it('outcome ledger: a row kept by a slot timeout stays pending, then reads written 1 and complete', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const ledger = await import('../../services/data-archive/outcome-corpus-ledger');
    const archiver = await import('../../services/data-archive/exit-decision-archiver');
    const row = () => {
      const r = ledger.buildOutcomeLedgerRows(M0).find((x) => x.site === 'EXIT_ARCHIVE_ENGINE')!;
      return { ...r.c, pending: r.pending, complete: r.complete };
    };
    const holders = await holdBothSlots();
    archiver.archiveExitDecision({
      mode: 'paper_sim', capturedAt: M0 + 10_000, tradeId: 't-1', symbol: 'BTC/USD', exchange: 'kraken',
      assetClass: 'crypto', source: 'active-execution-engine', exitReason: 'SL_hit',
    } as never);

    const waiting = w._runFlushTickForTests();
    await vi.advanceTimersByTimeAsync(SLOT_TIMEOUT_MS + 1);
    await waiting;
    expect(row()).toMatchObject({ attempted: 1, written: 0, lostFlush: 0, pending: 1, complete: false });

    await releaseHolders(holders);
    await w._runFlushTickForTests();
    expect(row()).toMatchObject({ attempted: 1, written: 1, lostFlush: 0, pending: 0, complete: true });
    await w._runFlushTickForTests(); // a further flush finds nothing and changes nothing
    expect(row()).toMatchObject({ written: 1, pending: 0 });
    ledger._resetOutcomeCorpusLedgerForTests();
  });

  it('refusal ledger: the same, for a refusal row', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const refusals = await import('../../services/data-archive/refusal-capture');
    const row = () => refusals.buildLedgerRows(M0).find((x) => x.site === 'A1')!;
    const holders = await holdBothSlots();
    expect(refusals.captureArchivedRefusal({
      site: 'A1', signalId: 'sig-1', mode: 'paper_sim', symbol: 'BTC/USD', exchange: 'kraken', assetClass: 'crypto',
      source: 'paper' as never, strategy: 'momentum', rejectStage: 'sqe' as never, reason: 'net_ev_negative',
    } as never)).toBe('enqueued');

    const waiting = w._runFlushTickForTests();
    await vi.advanceTimersByTimeAsync(SLOT_TIMEOUT_MS + 1);
    await waiting;
    // The refusal ledger's row is flat; pending is derived as enqueued minus every outcome.
    expect(row()).toMatchObject({ attempted: 1, enqueued: 1, written: 0, lost_flush: 0, complete: false });

    await releaseHolders(holders);
    await w._runFlushTickForTests();
    expect(row()).toMatchObject({ attempted: 1, enqueued: 1, written: 1, lost_flush: 0, lost_overflow: 0 });
    await w._runFlushTickForTests();
    expect(row()).toMatchObject({ written: 1 });
    refusals._resetRefusalCaptureForTests();
  });
});
