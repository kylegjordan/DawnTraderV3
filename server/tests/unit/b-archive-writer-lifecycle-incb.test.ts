/**
 * B-ARCHIVE-WRITER-LIFECYCLE row 119 increment B — the B70 writer's connection-per-chunk flush (P6), its shutdown drain
 * (P7), the capture ledgers' shutdown close (P8) and the data-archive shutdown step (P9). Pre-audit §12.4 lists these
 * tests by number; each `it` names the one it is.
 *
 * The REAL writer and the REAL ledgers run. Faked: `pool.connect()` (a plan per call: ok, reject with a message, or a
 * connect the test resolves later), the client it returns (records its releases and lets a test emit `'error'`), and
 * `drizzle({ client }).execute` (a plan per statement: ok, fail, fail with a given message, hang until the test settles
 * it, or hang forever). ⚠️ Langston's Step-2 ask on (vi): the fake statement does NOT settle itself when the client emits
 * `'error'`, so the test passes only if the writer's own listener fails the chunk.
 *
 * Mutation proofs, by hand at Step 3 (each must turn the named test red):
 *   - move the connect catch to wrap the statement as well          → P6 (iii) fails (a statement error keeps its rows);
 *   - remove the client `'error'` listener                          → P6 (vi) fails (the chunk never settles);
 *   - drop the `buf.flushing` skip                                  → P6 (v) fails (a second tick enters);
 *   - splice the chunk before the connect resolves                  → P6 (i) fails (a connect failure loses rows);
 *   - drop the `mayStartChunk()` check after the connect            → P7 (iv) fails (a late connect sends rows);
 *   - drop the `running.reported` suppression                       → P7 (ii) fails (a row gets two outcomes);
 *   - drop the shutdown term from the ledgers' `partial` rule       → P8 (i) fails (the last minute reads not partial).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Stmt = 'ok' | 'fail' | 'hang' | 'forever' | { failWith: string };
type Conn = 'ok' | 'hang' | 'forever' | { rejectWith: string };
interface FakeClient {
  listeners: Set<(e: Error) => void>;
  released: Array<Error | undefined>;
  emitError: (e: Error) => void;
}
const h = vi.hoisted(() => ({
  stmtPlan: [] as Stmt[],
  connPlan: [] as Conn[],
  hung: [] as Array<{ resolve: () => void; reject: (e: Error) => void }>,
  hungConnects: [] as Array<() => void>,
  clients: [] as FakeClient[],
  executes: 0,
  dbExecute: vi.fn(),
  addAlert: vi.fn(),
  order: [] as string[],
  /** The writer the current test imported (each test gets fresh modules; a mock factory's own import can be stale). */
  writer: null as null | typeof import('../../services/data-archive/archive-batch-writer'),
}));

function makeClient(): FakeClient & { once: unknown; removeListener: unknown; release: unknown } {
  const c: FakeClient & { once: unknown; removeListener: unknown; release: unknown } = {
    listeners: new Set(),
    released: [],
    emitError: (e: Error) => { for (const fn of [...c.listeners]) fn(e); },
    once: (_ev: string, fn: (e: Error) => void) => { c.listeners.add(fn); },
    removeListener: (_ev: string, fn: (e: Error) => void) => { c.listeners.delete(fn); },
    release: (e?: Error) => { c.released.push(e); },
  };
  return c;
}

vi.mock('../../db', () => ({
  db: { execute: h.dbExecute },
  pool: {
    connect: () => {
      const step = h.connPlan.shift() ?? 'ok';
      if (typeof step === 'object') return Promise.reject(new Error(step.rejectWith));
      if (step === 'forever') return new Promise(() => undefined);
      const client = makeClient();
      h.clients.push(client);
      if (step === 'hang') return new Promise((res) => h.hungConnects.push(() => res(client)));
      return Promise.resolve(client);
    },
  },
}));
vi.mock('drizzle-orm/node-postgres', () => ({
  drizzle: () => ({
    execute: () => {
      h.executes++;
      const step = h.stmtPlan.shift() ?? 'ok';
      if (step === 'ok') return Promise.resolve({ rows: [] });
      if (step === 'fail') return Promise.reject(new Error('insert failed'));
      if (typeof step === 'object') return Promise.reject(new Error(step.failWith));
      if (step === 'forever') return new Promise(() => undefined);
      return new Promise((res, rej) => h.hung.push({ resolve: () => res({ rows: [] }), reject: rej }));
    },
  }),
}));
vi.mock('../../core/metrics/calibration-epoch', () => ({ getCalibrationEpoch: vi.fn(() => 7) }));
vi.mock('../../services/data-archive/archive-config', () => ({
  getArchiveConfig: vi.fn(() => ({ exitDecisionEnabled: true, signalEvalEnabled: true })),
  startArchiveConfigRefresh: vi.fn(),
}));
vi.mock('../../services/data-archive/signal-eval-archiver', () => {
  return {
    ensureSignalEvalArchiverRegistered: vi.fn(),
    // The ledger finds the row's site in `gate_decision.refusal_site`, so the archiver's own gate decision is passed on.
    archiveSignalEval: vi.fn((input: { gateDecision?: Record<string, unknown> }) => {
      const w = h.writer!;
      w.registerArchiveTable('signal_eval_archive', ['captured_at', 'gate_decision']);
      return w.enqueueArchiveRow('signal_eval_archive', { captured_at: new Date(Date.now()), gate_decision: input.gateDecision ?? {} })
        ? 'enqueued'
        : 'not_enqueued';
    }),
  };
});
vi.mock('../../services/data-archive/switch-on-evidence-sink', () => ({
  emitEvReject: vi.fn(() => true),
  registerSwitchOnEvidenceSink: vi.fn(),
}));
vi.mock('../../services/data-archive/macro-feed-archiver', () => ({ ensureMacroArchiverRegistered: vi.fn() }));
vi.mock('../../services/data-archive/pair-scan-archiver', () => ({ ensurePairScanArchiverRegistered: vi.fn() }));
vi.mock('../../services/data-archive/archive-id-allocator', () => ({ primeArchiveIdAllocator: vi.fn() }));
vi.mock('../../services/data-archive/refusal-outcome-resolver', () => ({ startRefusalOutcomeResolver: vi.fn() }));
vi.mock('../../services/system-alerts', () => ({ addAlert: h.addAlert }));

const M0 = Date.UTC(2026, 11, 23, 14, 0, 0);
const MIN = 60_000;
const dialect = new PgDialect();

type Writer = typeof import('../../services/data-archive/archive-batch-writer');
let w: Writer;

async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

function watch(table: string) {
  const seen = { written: [] as unknown[], lost: [] as Array<{ row: unknown; cause: string }> };
  w.registerArchiveOutcomeListener(table, {
    written: (rows) => seen.written.push(...rows.map((r) => r.seq)),
    lost: (rows, cause) => seen.lost.push(...rows.map((r) => ({ row: r.seq, cause }))),
  });
  return seen;
}

function fill(table: string, n: number, from = 0): void {
  for (let i = from; i < from + n; i++) w.enqueueArchiveRow(table, { seq: i });
}

/** Render a ledger INSERT into rows of `width` parameters each. */
function insertedRows(call: unknown[], width: number): unknown[][] {
  const q = dialect.sqlToQuery(call[0] as never);
  expect(q.sql).toContain('ON CONFLICT (minute_start, site) DO NOTHING');
  const rows: unknown[][] = [];
  for (let i = 0; i < q.params.length; i += width) rows.push(q.params.slice(i, i + width));
  return rows;
}

beforeEach(async () => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(M0 + 10_000);
  h.stmtPlan.length = 0;
  h.connPlan.length = 0;
  h.hung.length = 0;
  h.hungConnects.length = 0;
  h.clients.length = 0;
  h.executes = 0;
  h.order.length = 0;
  h.dbExecute.mockReset();
  h.dbExecute.mockImplementation(() => Promise.resolve({ rows: [], rowCount: undefined }));
  h.addAlert.mockReset();
  h.addAlert.mockImplementation(() => { h.order.push('page'); return Promise.resolve(); });
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => {
    if (String(a[0]).includes('[B70][ARCH][SHUTDOWN] drain')) h.order.push('stderr');
  });
  w = await import('../../services/data-archive/archive-batch-writer');
  h.writer = w;
  w._resetForTests();
});

afterEach(() => {
  w._resetForTests();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('P6 — one connection per chunk, single-flight', () => {
  it('(i) the pool acquire timeout keeps every row: nothing lost, acquireFailures 1, the next flush writes each once', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 3);
    h.connPlan.push({ rejectWith: 'timeout exceeded when trying to connect' });
    await w._runFlushTickForTests();
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 3, acquireFailures: 1, flushFailedRows: 0 });
    expect(seen.lost).toEqual([]);
    expect(h.executes).toBe(0);
    await w._runFlushTickForTests();
    expect(seen.written).toEqual([0, 1, 2]);
  });

  it('(ii) a connect rejection with any other message is kept the same way (the catch is by phase, not by text)', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 3);
    h.connPlan.push({ rejectWith: 'Connection terminated unexpectedly' });
    await w._runFlushTickForTests();
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 3, acquireFailures: 1 });
    expect(seen.lost).toEqual([]);
  });

  it('(iii) a STATEMENT rejection carrying the acquire-timeout text is flush_failed for that chunk only', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 1_500);
    h.stmtPlan.push({ failWith: 'timeout exceeded when trying to connect' });
    await w._runFlushTickForTests();
    expect(seen.lost.length).toBe(1_000);
    expect(new Set(seen.lost.map((l) => l.cause))).toEqual(new Set(['flush_failed']));
    expect(w.getArchiveStats().t).toMatchObject({ bufferDepth: 500, flushFailedRows: 1_000, acquireFailures: 0 });
    expect(h.clients[0].released.length).toBe(1);
    expect(h.clients[0].released[0]?.message).toBe('timeout exceeded when trying to connect');
  });

  it('(iv) a failure on chunk 1 of 3 leaves chunks 2 and 3 buffered for the next flush', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 3_000);
    h.stmtPlan.push('fail');
    await w._runFlushTickForTests();
    expect(seen.lost.map((l) => l.row)).toEqual(Array.from({ length: 1_000 }, (_, i) => i));
    expect(w.getArchiveStats().t.bufferDepth).toBe(2_000);
    await w._runFlushTickForTests();
    expect(seen.written).toEqual(Array.from({ length: 2_000 }, (_, i) => i + 1_000));
  });

  it('(v) `flushing` is set before the first await, and a second tick in that gap does not enter', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 3);
    const first = w._runFlushTickForTests();
    expect(w.getArchiveStats().t.flushing).toBe(true); // synchronously, before the slot resolves
    const second = w._runFlushTickForTests();
    await Promise.all([first, second]);
    expect(h.clients.length).toBe(1);
    expect(seen.written).toEqual([0, 1, 2]);
    expect(w.getArchiveStats().t.flushing).toBe(false);
  });

  it('(vi) a client that emits error mid-statement fails its chunk once, is released once with that error, nothing throws', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 2);
    h.stmtPlan.push('forever'); // the fake statement never settles on its own
    const tick = w._runFlushTickForTests();
    await settle();
    expect(h.clients.length).toBe(1);
    const err = new Error('Connection terminated unexpectedly');
    h.clients[0].emitError(err);
    await tick;
    expect(seen.lost).toEqual([{ row: 0, cause: 'flush_failed' }, { row: 1, cause: 'flush_failed' }]);
    expect(h.clients[0].released).toEqual([err]);
    expect(h.clients[0].listeners.size).toBe(0);
    expect(w.getArchiveStats().t).toMatchObject({ flushFailedRows: 2, lastError: 'Connection terminated unexpectedly' });
  });

  it('control: an ordinary success releases each client once with no error and removes its listener', async () => {
    w.registerArchiveTable('t', ['seq']);
    fill('t', 2_500);
    await w._runFlushTickForTests();
    expect(h.clients.length).toBe(3);
    for (const c of h.clients) {
      expect(c.released).toEqual([undefined]);
      expect(c.listeners.size).toBe(0);
    }
  });
});

describe('P7 — the shutdown drain', () => {
  it('(i) a 12,000-row backlog drains fully inside the deadline; nothing lost, residue 0', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 12_000);
    const r = await w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    expect(r).toMatchObject({ written: 12_000, certain: 0, indeterminate: 0, deadlineReached: false });
    expect(seen.written.length).toBe(12_000);
    expect(seen.lost).toEqual([]);
  });

  it('(ii) a held INSERT: one shutdown_indeterminate per in-flight row, one shutdown per buffered row, none for written; no second outcome later', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 3_000);
    h.stmtPlan.push('ok', 'hang');
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    await vi.advanceTimersByTimeAsync(700);
    const r = await drain;
    expect(r).toMatchObject({ written: 1_000, certain: 1_000, indeterminate: 1_000, deadlineReached: true });
    expect(seen.written).toEqual(Array.from({ length: 1_000 }, (_, i) => i));
    const byCause = (c: string) => seen.lost.filter((l) => l.cause === c).map((l) => l.row);
    expect(byCause('shutdown_indeterminate')).toEqual(Array.from({ length: 1_000 }, (_, i) => i + 1_000));
    expect(byCause('shutdown')).toEqual(Array.from({ length: 1_000 }, (_, i) => i + 2_000));

    h.hung.shift()!.resolve(); // the held statement lands after the report
    await settle();
    expect(seen.written.length).toBe(1_000); // no second outcome
    expect(seen.lost.length).toBe(2_000);
    expect(w.getArchiveStats().t).toMatchObject({ lateAfterShutdownReport: 1_000, shutdownLost: 1_000, shutdownIndeterminate: 1_000 });
  });

  it('(iii) an enqueue after the drain starts returns false and is counted for its table', async () => {
    w.registerArchiveTable('t', ['seq']);
    w.registerArchiveTable('u', ['seq']);
    fill('t', 1);
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    expect(w.enqueueArchiveRow('t', { seq: 99 })).toBe(false);
    const r = await drain;
    expect(w.enqueueArchiveRow('u', { seq: 100 })).toBe(false);
    expect(r.tables.t.refused).toBe(1);
    expect(w.getArchiveStats()).toMatchObject({ t: { refusedAtShutdown: 1 }, u: { refusedAtShutdown: 1 } });
  });

  it('(iv) a connect still waiting at the stop point releases its client and sends nothing when it resolves', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 5);
    h.connPlan.push('hang');
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    await vi.advanceTimersByTimeAsync(700);
    const r = await drain;
    expect(r).toMatchObject({ certain: 5, indeterminate: 0 });
    h.hungConnects.shift()!();
    await settle();
    expect(h.clients[0].released).toEqual([undefined]);
    expect(h.executes).toBe(0);
    expect(seen.lost.length).toBe(5); // the five `shutdown` outcomes only
    expect(seen.written).toEqual([]);
  });

  it('(iv) a connect that arrives after the chunk stop but before the report sends nothing; its rows stay certain', async () => {
    w.registerArchiveTable('t', ['seq']);
    const seen = watch('t');
    fill('t', 5);
    h.connPlan.push('hang');
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    await vi.advanceTimersByTimeAsync(300); // past the chunk stop (deadline - 450), before the statement stop (- 300)
    h.hungConnects.shift()!();
    await settle();
    expect(h.executes).toBe(0);
    expect(h.clients[0].released).toEqual([undefined]);
    // Nothing more may start, so the drain stops waiting at once and reports: it does not run to its deadline.
    expect(await drain).toMatchObject({ certain: 5, indeterminate: 0, written: 0, deadlineReached: false });
    expect(seen.lost.every((l) => l.cause === 'shutdown')).toBe(true);
  });

  it('(v) a slot held by an in-flight flush that never ends: the drain returns at deadline - 300', async () => {
    w.registerArchiveTable('holder_a', ['seq']);
    w.registerArchiveTable('holder_b', ['seq']);
    w.registerArchiveTable('t', ['seq']);
    fill('holder_a', 1);
    fill('holder_b', 1);
    h.stmtPlan.push('forever', 'forever');
    void w._runFlushTickForTests(); // both holders' statements take the two slots; t is empty on this tick
    await settle();
    fill('t', 4);
    let done = false;
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700).then((r) => { done = true; return r; });
    await vi.advanceTimersByTimeAsync(399);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
    const r = await drain;
    expect(r).toMatchObject({ certain: 4, indeterminate: 2, deadlineReached: true });
  });

  it('(v) a connect that never resolves: the drain returns at deadline - 300', async () => {
    w.registerArchiveTable('t', ['seq']);
    fill('t', 4);
    h.connPlan.push('forever');
    let done = false;
    const drain = w.drainArchiveBatchWriterForShutdown(Date.now() + 700).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(400);
    expect(done).toBe(true);
    await drain;
  });

  it('(vi) the stderr line is written before the page, and the page is raised only for residue', async () => {
    const boot = await import('../../startup/data-archive-bootstrap');
    w.registerArchiveTable('t', ['seq']);
    fill('t', 2);
    h.connPlan.push('forever');
    const shut = boot.shutdownDataArchive(Date.now() + 700);
    await vi.advanceTimersByTimeAsync(700);
    await shut;
    expect(h.order).toEqual(['stderr', 'page']);
    const page = h.addAlert.mock.calls[0][0] as { dedupe_key: string; metadata: { certain: number } };
    expect(page.dedupe_key).toBe('b70-archive-shutdown-residue');
    expect(page.metadata.certain).toBe(2);
  });

  it('(vi) control: a clean drain raises no page', async () => {
    const boot = await import('../../startup/data-archive-bootstrap');
    w.registerArchiveTable('t', ['seq']);
    fill('t', 2);
    await boot.shutdownDataArchive(Date.now() + 700);
    expect(h.order).toEqual(['stderr']);
    expect(h.addAlert).not.toHaveBeenCalled();
  });
});

describe('P8 — the capture ledgers close their open minutes at shutdown', () => {
  const REFUSAL_WIDTH = 16; // minute, site, 13 counts and flags, complete (closed_at is now())

  it('(i) refusal ledger: every open minute is written at shutdown, the last one partial_minute', async () => {
    const rc = await import('../../services/data-archive/refusal-capture');
    rc.startRefusalCaptureLedger(M0); // started exactly on a minute: M0 is not partial by the start rule
    await rc.closeRefusalCaptureLedgerForShutdown(M0 + 90_000 + 150, M0 + 90_000);
    expect(h.dbExecute).toHaveBeenCalledTimes(1);
    const rows = insertedRows(h.dbExecute.mock.calls[0], REFUSAL_WIDTH);
    expect(rows.length).toBe(2 * rc.REFUSAL_SITES.length);
    const partialOf = (m: number) => rows.filter((r) => r[0] === new Date(m).toISOString()).map((r) => r[14]);
    expect(new Set(partialOf(M0))).toEqual(new Set([false]));
    expect(new Set(partialOf(M0 + MIN))).toEqual(new Set([true]));
    expect(rows.every((r) => r[15] === false || r[14] === false)).toBe(true); // a partial row never reads complete
    rc._resetRefusalCaptureForTests();
  });

  it('(ii) precondition first: the residue row\'s minute is open; then its lost count appears in that minute', async () => {
    const rc = await import('../../services/data-archive/refusal-capture');
    vi.setSystemTime(M0 + 70_000);
    rc.startRefusalCaptureLedger(M0);
    expect(rc.captureArchivedRefusal({
      site: 'A1', signalId: 'sig-1', mode: 'paper_sim', symbol: 'BTC/USD', exchange: 'kraken', assetClass: 'crypto',
      source: 'paper' as never, strategy: 'momentum', rejectStage: 'sqe' as never, reason: 'net_ev_negative',
    } as never)).toBe('enqueued');
    // Precondition: the minute that holds the row is still open (it is built from live counters, unresolved).
    expect(rc.buildLedgerRows(M0 + MIN).find((r) => r.site === 'A1')).toMatchObject({ enqueued: 1, written: 0, lost_flush: 0 });
    h.connPlan.push({ rejectWith: 'timeout exceeded when trying to connect' }); // the drain cannot send it
    const r = await w.drainArchiveBatchWriterForShutdown(Date.now() + 700);
    expect(r.certain).toBe(1);
    await rc.closeRefusalCaptureLedgerForShutdown(Date.now() + 150);
    const rows = insertedRows(h.dbExecute.mock.calls[0], REFUSAL_WIDTH);
    const a1 = rows.find((x) => x[0] === new Date(M0 + MIN).toISOString() && x[1] === 'A1')!;
    expect(a1[6]).toBe(1); // lost_flush: the `shutdown` cause lands in the lost-on-flush counter
    expect(a1[7]).toBe(0); // pending_at_close
    expect(a1[14]).toBe(true); // partial_minute
    expect(a1[15]).toBe(false); // complete
    expect(rc.getRefusalCaptureStats().lateOutcomes).toBe(0);
    rc._resetRefusalCaptureForTests();
  });

  it('(iii) a held ledger insert returns by its reserve and counts the miss', async () => {
    const rc = await import('../../services/data-archive/refusal-capture');
    rc.startRefusalCaptureLedger(M0);
    h.dbExecute.mockImplementation(() => new Promise(() => undefined));
    let done = false;
    const close = rc.closeRefusalCaptureLedgerForShutdown(Date.now() + 150).then(() => { done = true; });
    await vi.advanceTimersByTimeAsync(149);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await close;
    expect(rc.getRefusalCaptureStats().shutdownCloseMissed).toBe(1);
    rc._resetRefusalCaptureForTests();
  });

  it('(iv) same-minute restart: the shutdown row and the new boot-minute row both read incomplete; the insert keeps the first', async () => {
    let rc = await import('../../services/data-archive/refusal-capture');
    rc.startRefusalCaptureLedger(M0);
    await rc.closeRefusalCaptureLedgerForShutdown(M0 + 20_000 + 150, M0 + 20_000);
    const shutdownRows = insertedRows(h.dbExecute.mock.calls[0], REFUSAL_WIDTH);
    expect(shutdownRows.every((r) => r[14] === true && r[15] === false)).toBe(true);
    rc._resetRefusalCaptureForTests();
    vi.resetModules();
    rc = await import('../../services/data-archive/refusal-capture');
    rc.startRefusalCaptureLedger(M0 + 30_000); // the new process boots inside the same minute
    const bootRows = rc.buildLedgerRows(M0);
    expect(bootRows.every((r) => r.partial_minute === true && r.complete === false)).toBe(true);
    rc._resetRefusalCaptureForTests();
  });

  it('(i) outcome ledger: the same close, the last minute partial_minute; a held insert counts the miss', async () => {
    const oc = await import('../../services/data-archive/outcome-corpus-ledger');
    oc.startOutcomeCorpusLedger(M0);
    await oc.closeOutcomeCorpusLedgerForShutdown(M0 + 90_000 + 150, M0 + 90_000);
    const rows = insertedRows(h.dbExecute.mock.calls[0], 13); // minute, site, 8 counts, pending, partial, complete
    expect(rows.length).toBe(2 * oc.OUTCOME_CORPUS_SITES.length);
    const partialOf = (m: number) => rows.filter((r) => r[0] === new Date(m).toISOString()).map((r) => r[11]);
    expect(new Set(partialOf(M0))).toEqual(new Set([false]));
    expect(new Set(partialOf(M0 + MIN))).toEqual(new Set([true]));
    oc._resetOutcomeCorpusLedgerForTests();

    const oc2 = await import('../../services/data-archive/outcome-corpus-ledger');
    oc2.startOutcomeCorpusLedger(M0);
    h.dbExecute.mockImplementation(() => new Promise(() => undefined));
    const close = oc2.closeOutcomeCorpusLedgerForShutdown(Date.now() + 150);
    await vi.advanceTimersByTimeAsync(150);
    await close;
    expect(oc2.getOutcomeCorpusLedgerStats().shutdownCloseMissed).toBe(1);
    oc2._resetOutcomeCorpusLedgerForTests();
  });
});

describe('P9 — the handler step', () => {
  it('(i) a drain whose inserts fail and a ledger whose insert fails: shutdownDataArchive still resolves, never throws', async () => {
    const boot = await import('../../startup/data-archive-bootstrap');
    const rc = await import('../../services/data-archive/refusal-capture');
    rc.startRefusalCaptureLedger(M0);
    w.registerArchiveTable('t', ['seq']);
    fill('t', 3);
    h.stmtPlan.push('fail');
    h.dbExecute.mockImplementation(() => Promise.reject(new Error('ledger insert failed')));
    await expect(boot.shutdownDataArchive(Date.now() + 700)).resolves.toBeUndefined();
    rc._resetRefusalCaptureForTests();
  });

  it('(ii) the handler runs the step after the xStock handoff, before the operation queues, and times it as b70Drain', () => {
    const src = readFileSync(resolve(__dirname, '../../index.ts'), 'utf8');
    const handoff = src.indexOf("shutdownStep = 'shutdown-after-handoff';");
    const step = src.indexOf('await shutdownDataArchive(');
    const timed = src.indexOf("endStep('b70Drain');");
    const queues = src.indexOf('await shutdownAllQueues(');
    expect(handoff).toBeGreaterThan(0);
    expect(step).toBeGreaterThan(handoff);
    expect(timed).toBeGreaterThan(step);
    expect(queues).toBeGreaterThan(timed);
    expect(src.slice(step, timed)).toContain('budget.archiveDrainFlushes + budget.archiveDrainHandoff + budget.b70Drain');
  });
});
