/**
 * B-OUTCOME-CORPUS-CAPTURE (row 103) P4e — the second file of the pair: the REAL archive batch writer, not a mock.
 * The first file proves the ledger counts what it is told; this one proves the batch writer actually TELLS it — a
 * row the writer drops on overflow, a row a failed flush loses, and a row a flush writes each reach the ledger under
 * the exit row's own captured minute. Only the database is faked.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Created in the hoisted block, not the mock factory: the factory runs only when a module first imports the database,
// which is after beforeEach has already reset the mock.
const h = vi.hoisted(() => ({ execute: vi.fn((..._args: unknown[]) => Promise.resolve({ rows: [] as unknown[] })) }));

// Row 119 P6: each chunk checks out its own client and runs on `drizzle({ client })`; both are faked onto `h.execute`.
const fakeClient = vi.hoisted(() => () => ({
  once: () => undefined,
  removeListener: () => undefined,
  release: () => undefined,
}));
vi.mock('../../db', () => ({ db: { execute: h.execute }, pool: { connect: () => Promise.resolve(fakeClient()) } }));
vi.mock('drizzle-orm/node-postgres', () => ({ drizzle: () => ({ execute: h.execute }) }));
vi.mock('../../services/data-archive/archive-config', () => ({
  getArchiveConfig: vi.fn(() => ({ exitDecisionEnabled: true })),
}));

const M0 = Date.UTC(2026, 11, 14, 14, 0, 0);

type Mods = {
  writer: typeof import('../../services/data-archive/archive-batch-writer');
  ledger: typeof import('../../services/data-archive/outcome-corpus-ledger');
  archiver: typeof import('../../services/data-archive/exit-decision-archiver');
};
let m: Mods;

function exit(tradeId: string, capturedAt: number) {
  m.archiver.archiveExitDecision({
    mode: 'paper_sim',
    capturedAt,
    tradeId,
    symbol: 'BTC/USD',
    exchange: 'kraken',
    assetClass: 'crypto',
    source: 'active-execution-engine',
    exitReason: 'SL_hit',
  } as never);
}

function engineRow(minuteMs: number) {
  const row = m.ledger.buildOutcomeLedgerRows(minuteMs).find((r) => r.site === 'EXIT_ARCHIVE_ENGINE')!;
  return { ...row.c, pending: row.pending, complete: row.complete };
}

beforeEach(async () => {
  // Fresh modules per test: the archiver caches its table registration, and the writer's reset clears it underneath.
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(M0 + 10_000);
  h.execute.mockReset();
  h.execute.mockImplementation(() => Promise.resolve({ rows: [] }));
  m = {
    writer: await import('../../services/data-archive/archive-batch-writer'),
    ledger: await import('../../services/data-archive/outcome-corpus-ledger'),
    archiver: await import('../../services/data-archive/exit-decision-archiver'),
  };
});

afterEach(async () => {
  m.ledger._resetOutcomeCorpusLedgerForTests();
  m.writer._resetForTests();
  vi.useRealTimers();
});

describe('the real batch writer reports every outcome to the ledger', () => {
  it('positive control: a flushed row is written and its minute complete', async () => {
    exit('t-1', M0 + 10_000);
    expect(engineRow(M0)).toMatchObject({ attempted: 1, enqueued: 1, written: 0, pending: 1, complete: false });
    await m.writer._runFlushTickForTests(); // flushes every buffer once
    expect(h.execute).toHaveBeenCalledTimes(1);
    expect(engineRow(M0)).toMatchObject({ written: 1, pending: 0, complete: true });
  });

  it('a forced overflow drops the oldest row; the ledger counts it lost and the minute incomplete', async () => {
    m.writer.setQueueMax(1);
    exit('t-1', M0 + 10_000);
    exit('t-2', M0 + 20_000); // the queue is full: t-1 is dropped to make room
    expect(engineRow(M0)).toMatchObject({ attempted: 2, enqueued: 2, lostOverflow: 1, pending: 1, complete: false });
    await m.writer._runFlushTickForTests();
    expect(engineRow(M0)).toMatchObject({ attempted: 2, written: 1, lostOverflow: 1, pending: 0, complete: false });
  });

  it('a failed flush loses the rows; the ledger counts lost_flush, not written', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    h.execute.mockImplementation(() => Promise.reject(new Error('db down')));
    exit('t-1', M0 + 10_000);
    exit('t-2', M0 + 70_000); // a different minute: each loss is charged to its own row's minute
    await m.writer._runFlushTickForTests();
    expect(engineRow(M0)).toMatchObject({ written: 0, lostFlush: 1, pending: 0, complete: false });
    expect(engineRow(M0 + 60_000)).toMatchObject({ written: 0, lostFlush: 1, complete: false });
    errSpy.mockRestore();
  });
});
