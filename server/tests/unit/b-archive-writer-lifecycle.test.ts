/**
 * B-ARCHIVE-WRITER-LIFECYCLE (row 119, increment A) — the archive writers' lifecycle.
 *
 * P1 the bound refuses at intake (covered with the alert in `b-archive-network-retry.test.ts` OBJ-2);
 * P2 each writer removes only what it wrote, by identity, and the ticker writer saves before it removes;
 * P3 the shutdown drain has deadlines, checked between chunks; P4 pages raised during the drain are awaited;
 * P5 the data aggregator's final flush runs before its shutdown flag (F10a).
 * Every test CALLS the code; none greps it.
 */
import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest';

const _db: {
  throwOnCall: Map<number, Error>;
  calls: number;
  inserted: any[][];
  delayMs: number;
  onInsert: null | (() => void);
  hold: null | Promise<void>;
} = { throwOnCall: new Map(), calls: 0, inserted: [], delayMs: 0, onInsert: null, hold: null };
vi.mock('../../db.js', () => ({
  db: {
    transaction: async (fn: (tx: { execute: () => Promise<unknown> }) => Promise<unknown>) => fn({
      execute: async () => ({ rows: [] }),
    }),
    insert: () => ({
      values: (rows: any) => {
        const run = async () => {
          const n = ++_db.calls;
          if (_db.delayMs > 0) await new Promise((r) => setTimeout(r, _db.delayMs));
          if (_db.hold) await _db.hold;
          if (_db.onInsert) _db.onInsert();
          const e = _db.throwOnCall.get(n);
          if (e) throw e;
          _db.inserted.push(rows);
        };
        return { then: (a: any, b: any) => run().then(a, b), onConflictDoUpdate: run, onConflictDoNothing: run };
      },
    }),
  },
}));

const _alerts: any[] = [];
let _alertDelayMs = 0;
vi.mock('../../services/system-alerts.js', () => ({
  addAlert: async (opts: any) => {
    if (_alertDelayMs > 0) await new Promise((r) => setTimeout(r, _alertDelayMs));
    _alerts.push(opts);
    return opts;
  },
}));

const _handoffs: any[] = [];
let _handoffDelayMs = 0;
// Step 4 C-3: the xStock leg's one transaction, held until the test releases it.
let _xstockHold: Promise<void> | null = null;
let _xstockWrites = 0;
// Send-back 2: the xStock leg settling with an error (rows retained).
let _xstockThrow: (() => Error) | null = null;
vi.mock('../../services/passive-archive/xstock-bar-availability.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/passive-archive/xstock-bar-availability.js')>();
  return {
    ...actual,
    writeXstockProjectionAttempts: async (rows: unknown[]) => {
      if (_xstockHold) await _xstockHold;
      if (_xstockThrow) throw _xstockThrow();
      _xstockWrites += rows.length;
      return { attempts: [], certificates: [], certification: 'certified' };
    },
    recordXstockWriterHandoff: async (state: unknown) => {
      if (_handoffDelayMs > 0) await new Promise((r) => setTimeout(r, _handoffDelayMs));
      _handoffs.push(state);
    },
  };
});

import {
  bufferOhlcBar,
  stopBatchWriter,
  drainArchiveBuffersForShutdown,
  removeWrittenRows,
  getArchiveIdentityBreaches,
  ARCHIVE_CHUNK_STOP_RESERVE_MS,
  ARCHIVE_PAGE_RESERVE_MS,
  clearPermanentAlertLatch,
  _resetArchiveLifecycleForTest,
} from '../../services/passive-archive/ohlc-batch-writer';
import {
  bufferTickerSnap,
  flushTickerAssetClass,
  stopTickerWriter,
  getTickerWriterCoalescedFlushes,
  _resetTickerLifecycleForTest,
} from '../../services/passive-archive/ticker-batch-writer';
import { DataAggregator } from '../../services/data-aggregator';

const bar = (n: number, assetClass = 'crypto_spot') => ({
  symbol: `L${n}/USD`,
  intervalBegin: new Date(1_700_000_000_000 + n * 60_000),
  open: '1', high: '1', low: '1', close: '1', volume: '1',
  assetClass, exchange: 'kraken',
}) as any;
const snap = (n: number, assetClass = 'crypto_spot') => ({
  symbol: `Q${n}/USD`, assetClass, exchange: 'kraken', capturedAt: new Date(), bid: '1', ask: '1.01', last: '1',
}) as any;
const permanent = () => new Error('column "gone" does not exist');
const transient = () => new Error('connect ECONNREFUSED 127.0.0.1:5432');
const roomy = () => ({ flushDeadlineAt: Date.now() + 5_000, handoffDeadlineAt: Date.now() + 5_500 });

async function clearWriters(): Promise<void> {
  _db.throwOnCall.clear();
  _db.delayMs = 0;
  _db.onInsert = null;
  _resetArchiveLifecycleForTest();
  _resetTickerLifecycleForTest();
  await stopBatchWriter();
  await stopTickerWriter();
  _db.calls = 0;
  _db.inserted.length = 0;
  _alerts.length = 0;
  _handoffs.length = 0;
}

// The drain imports two modules on first use. Under vitest the first import is transformed on demand and can
// take longer than the deadline tests' 100 ms window, so warm both once here; production imports are bundled.
beforeAll(async () => {
  await import('../../services/passive-archive/equity-spot-archiver.js');
  await import('../../services/passive-archive/ticker-batch-writer.js');
});

beforeEach(async () => {
  _alertDelayMs = 0;
  _handoffDelayMs = 0;
  await clearWriters();
  // the permanent-failure latch outlives a test; clear it so each P4 test really raises a page
  for (const c of ['crypto_spot', 'crypto_perp', 'xstock_perp', 'xstock_spot'] as const) {
    clearPermanentAlertLatch('ohlc', c);
    clearPermanentAlertLatch('ticker', c);
  }
});

describe('P2 — remove exactly what was written, by identity', () => {
  it('splices the written rows off the front when they are there', () => {
    const a = { k: 1 }, b = { k: 2 }, c = { k: 3 };
    const buf = [a, b, c];
    removeWrittenRows(buf, [a, b], 'test:front');
    expect(buf).toEqual([c]);
    expect(getArchiveIdentityBreaches()['test:front']).toBeUndefined();
  });

  // MUTATION: make the fallback a blind `splice(0, k)` and this fails — it would remove `x`, which was never written.
  it('when the written rows are NOT at the front, removes them by identity and counts the breach', () => {
    const a = { k: 1 }, b = { k: 2 }, x = { k: 9 };
    const buf = [x, a, b];
    removeWrittenRows(buf, [a, b], 'test:breach');
    expect(buf).toEqual([x]);
    expect(getArchiveIdentityBreaches()['test:breach']).toBe(1);
  });
});

describe('P2 — the ticker writer saves each chunk before it removes it', () => {
  // MUTATION: restore the old splice-before-write and this fails — mid-flush the buffer would read empty.
  it('rows stay in the buffer while their write is in flight, and leave once it commits', async () => {
    bufferTickerSnap('crypto_spot', snap(1));
    let seenDuringWrite = -1;
    const { getTickerResidueBefore } = await import('../../services/passive-archive/ticker-batch-writer');
    _db.onInsert = () => { seenDuringWrite = getTickerResidueBefore(Date.now()).crypto_spot; };
    await flushTickerAssetClass('crypto_spot');
    expect(seenDuringWrite).toBe(1);                                   // still held while writing
    expect(getTickerResidueBefore(Date.now()).crypto_spot).toBe(0);    // gone once written
    expect(_db.inserted.flat()).toHaveLength(1);
  });

  // MUTATION: put back the whole-batch `unshift` on a transient failure and this fails — chunk 1 is written twice.
  it('a transient failure on chunk 2 keeps chunk 2 onward, and does NOT re-queue the committed chunk 1', async () => {
    for (let i = 0; i < 2_500; i++) bufferTickerSnap('crypto_perp', snap(10_000 + i, 'crypto_perp'));
    _db.throwOnCall.set(2, transient());
    await flushTickerAssetClass('crypto_perp');
    expect(_db.inserted.flat()).toHaveLength(1_000);                   // chunk 1 committed
    _db.inserted.length = 0;
    await flushTickerAssetClass('crypto_perp');
    const rows = _db.inserted.flat();
    expect(rows).toHaveLength(1_500);                                  // chunks 2 and 3, once each
    expect(rows[0].symbol).toBe('Q11000/USD');
  });

  // Step 2 OBJ-1 decision. MUTATION: drop the whole snapshot on a permanent error and this fails.
  it('a PERMANENT failure on chunk 2 drops only chunk 2 and pages its exact size; chunk 3 is written next tick', async () => {
    for (let i = 0; i < 2_500; i++) bufferTickerSnap('xstock_perp', snap(20_000 + i, 'xstock_perp'));
    _db.throwOnCall.set(2, permanent());
    await flushTickerAssetClass('xstock_perp');
    await vi.waitFor(() => expect(_alerts.some((a) => String(a.dedupe_key).includes('permanent'))).toBe(true));
    const page = _alerts.find((a) => String(a.dedupe_key).includes('permanent'));
    expect(JSON.stringify(page)).toContain('1000');
    _db.inserted.length = 0;
    await flushTickerAssetClass('xstock_perp');
    const rows = _db.inserted.flat();
    expect(rows).toHaveLength(500);                                    // only chunk 3 was left
    expect(rows[0].symbol).toBe('Q22000/USD');
  });

  // MUTATION: remove the single-flight guard and this fails — two overlapping flushes write the same rows twice.
  it('two overlapping flushes of one class write each row once, and the second is counted as coalesced', async () => {
    bufferTickerSnap('crypto_spot', snap(30_001));
    _db.delayMs = 40;
    const before = getTickerWriterCoalescedFlushes().crypto_spot;
    await Promise.all([flushTickerAssetClass('crypto_spot'), flushTickerAssetClass('crypto_spot')]);
    expect(_db.inserted.flat()).toHaveLength(1);
    expect(getTickerWriterCoalescedFlushes().crypto_spot).toBe(before + 1);
  });
});

describe('P3 — the shutdown drain has deadlines', () => {
  // MUTATION: remove the between-chunk deadline check in the bar writer and this fails (all three chunks commit).
  it('the bar writer stops between chunks at the deadline; held rows page with the committed share stated', async () => {
    for (let i = 0; i < 2_500; i++) bufferOhlcBar('crypto_perp', bar(40_000 + i, 'crypto_perp'));
    _db.delayMs = 150;
    const start = Date.now();
    // No chunk starts after start+100; the first (0→150 ms) is in flight then and lands before the legs stop
    // (start+250), so it is written and counted as committed; the second never starts.
    expect(ARCHIVE_CHUNK_STOP_RESERVE_MS - ARCHIVE_PAGE_RESERVE_MS).toBeGreaterThan(100);
    await drainArchiveBuffersForShutdown({
      flushDeadlineAt: start + ARCHIVE_CHUNK_STOP_RESERVE_MS + 100,
      handoffDeadlineAt: start + ARCHIVE_CHUNK_STOP_RESERVE_MS + 2_000,
    });
    expect(_db.inserted.flat()).toHaveLength(1_000);
    const page = _alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue');
    expect(page).toBeDefined();
    expect(page.metadata.residue['ohlc:crypto_perp']).toBe(2_500);     // the whole snapshot is still held
    expect(page.metadata.committedBeforeDeadline['ohlc:crypto_perp']).toBe(1_000);
    expect(String(page.body)).toMatch(/already committed/);
    expect(_handoffs).toHaveLength(1);
  });

  // MUTATION: remove the between-chunk deadline check in the ticker writer and this fails.
  it('the ticker writer stops between chunks at the deadline; the unwritten chunks are residue', async () => {
    for (let i = 0; i < 2_500; i++) bufferTickerSnap('xstock_spot', snap(50_000 + i, 'xstock_spot'));
    _db.delayMs = 150;
    const start = Date.now();
    await drainArchiveBuffersForShutdown({
      flushDeadlineAt: start + ARCHIVE_CHUNK_STOP_RESERVE_MS + 100,
      handoffDeadlineAt: start + ARCHIVE_CHUNK_STOP_RESERVE_MS + 2_000,
    });
    expect(_db.inserted.flat()).toHaveLength(1_000);
    const page = _alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue');
    expect(page.metadata.residue['ticker:xstock_spot']).toBe(1_500);
  });

  // pre-audit §5.3 test 1: an INSERT that never returns. MUTATION: drop the race on the flush legs and the drain
  // never returns (the test times out).
  it('an insert held forever: the drain returns by its deadline and pages the held rows', async () => {
    bufferOhlcBar('crypto_spot', bar(70_001));
    let release!: () => void;
    _db.hold = new Promise<void>((r) => { release = r; });
    try {
      const now = Date.now();
      await drainArchiveBuffersForShutdown({ flushDeadlineAt: now + 500, handoffDeadlineAt: now + 1_000 });
      expect(Date.now() - now).toBeLessThan(1_000);
      const page = _alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue');
      expect(page.metadata.residue['ohlc:crypto_spot']).toBe(1);
      expect(page.metadata.committedBeforeDeadline['ohlc:crypto_spot'] ?? 0).toBe(0);
      expect(_handoffs).toHaveLength(1);
    } finally {
      _db.hold = null;
      release();                       // let the held insert finish so the next test's writers are idle
    }
  }, 10_000);

  // Step 2 C-2. MUTATION: drop the handoff race and this resolves instead of throwing.
  // Step 4 C-3: the xStock leg is ONE transaction with no chunk deadline inside it. Held past the deadline its rows
  // may still commit: the page marks them INDETERMINATE (not lost) and the handoff is skipped, not thrown.
  // MUTATION (both run): drop the `writingRows.xstock_spot > 0` return and the handoff is recorded over a write still
  // in flight (this file mocks the refusal, so it shows as a recorded handoff); drop `writingAtDeadline` and the
  // INDETERMINATE marking goes.
  it('an xStock transaction still running at the deadline: rows INDETERMINATE, handoff not recorded, no throw', async () => {
    bufferOhlcBar('xstock_spot', bar(71_001, 'xstock_spot'));
    bufferOhlcBar('xstock_spot', bar(71_002, 'xstock_spot'));
    let release!: () => void;
    _xstockHold = new Promise<void>((r) => { release = r; });
    const errs: string[] = [];
    const er = vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { errs.push(a.map(String).join(' ')); });
    try {
      const now = Date.now();
      await expect(drainArchiveBuffersForShutdown({ flushDeadlineAt: now + 500, handoffDeadlineAt: now + 1_000 }))
        .resolves.toBeUndefined();
      const page = _alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue');
      expect(page.metadata.residue['ohlc:xstock_spot']).toBe(2);
      expect(page.metadata.writingAtDeadline['ohlc:xstock_spot']).toBe(2);
      expect(String(page.body)).toMatch(/INDETERMINATE/);
      expect(_handoffs).toHaveLength(0);
      expect(errs.some((l) => l.includes('[HANDOFF] NOT RECORDED'))).toBe(true);
    } finally {
      er.mockRestore();
      _xstockHold = null;
      release();
    }
  }, 10_000);

  // Step 4 send-back 2, the arm the C-3 tests could not reach: the xStock leg SETTLES with an error whose COMMIT may
  // have landed unacknowledged (here the admission failure). Its rows are retained and nothing is in flight, so the
  // page must mark them UNCONFIRMED — not report them as lost. MUTATION: drop `unconfirmedRows.xstock_spot =
  // rows.length` on the retained branch, or the `unconfirmedAtExit` hand-over, and this fails.
  it('an xStock write that settles with an unconfirmed-commit error: retained rows are UNCONFIRMED, not lost', async () => {
    _xstockThrow = () => Object.assign(new Error('admission ack lost'), { xstockAdmissionFailed: true });
    bufferOhlcBar('xstock_spot', bar(71_201, 'xstock_spot'));
    bufferOhlcBar('xstock_spot', bar(71_202, 'xstock_spot'));
    const er = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await drainArchiveBuffersForShutdown(roomy()).catch(() => undefined);
      const page = _alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue');
      expect(page.metadata.residue['ohlc:xstock_spot']).toBe(2);
      expect(page.metadata.unconfirmedAtExit['ohlc:xstock_spot']).toBe(2);
      expect(page.metadata.writingAtDeadline['ohlc:xstock_spot'] ?? 0).toBe(0);
      expect(String(page.body)).toMatch(/UNCONFIRMED/);
    } finally {
      er.mockRestore();
      _xstockThrow = null;
    }
  }, 10_000);

  // Step 4 C-3, the other arm: the transaction settles before the drain stops waiting ⇒ all rows written, clean handoff.
  it('an xStock transaction that commits inside the deadline: written, buffer empty, handoff recorded', async () => {
    _xstockWrites = 0;
    bufferOhlcBar('xstock_spot', bar(71_101, 'xstock_spot'));
    await drainArchiveBuffersForShutdown(roomy());
    expect(_xstockWrites).toBe(1);
    expect(_alerts.find((a) => a.dedupe_key === 'archive-writer-shutdown-residue')).toBeUndefined();
    expect(_handoffs).toHaveLength(1);
  });

  it('a handoff record that misses its own deadline throws, so the handler records the failure', async () => {
    _handoffDelayMs = 300;
    const now = Date.now();
    await expect(drainArchiveBuffersForShutdown({ flushDeadlineAt: now + 1_000, handoffDeadlineAt: now + 50 }))
      .rejects.toThrow(/handoff record missed its deadline/);
  });
});

describe('P4 — pages raised during the drain are awaited', () => {
  // MUTATION: make `trackPage` a plain `void` during the drain and this fails — the page lands after the drain returns.
  it('a permanent-failure page raised by a final flush is written before the drain returns', async () => {
    bufferOhlcBar('crypto_spot', bar(60_001));
    _db.throwOnCall.set(1, permanent());
    _alertDelayMs = 120;
    await drainArchiveBuffersForShutdown(roomy());
    expect(_alerts.some((a) => String(a.dedupe_key).includes('permanent'))).toBe(true);
  });

  // MUTATION: drop the page deadline and the drain waits the full 2 s alert delay.
  it('an alert store slower than the deadline does not hold the drain past it', async () => {
    bufferOhlcBar('crypto_spot', bar(60_002));
    _db.throwOnCall.set(1, permanent());
    _alertDelayMs = 2_000;
    const now = Date.now();
    await drainArchiveBuffersForShutdown({ flushDeadlineAt: now + 400, handoffDeadlineAt: now + 900 });
    expect(Date.now() - now).toBeLessThan(1_500);
    expect(Date.now() - now).toBeGreaterThanOrEqual(380);   // control: the drain really did wait on the page
    expect(_alerts.some((a) => String(a.dedupe_key).includes('permanent'))).toBe(false);
  });
});

describe('P5 (F10a) — the data aggregator\'s final flush writes', () => {
  // The old order set the shutdown flag first, and `flush()` returns early on it, so nothing was written.
  // MUTATION: move `this.isShuttingDown = true` above the flush and this fails.
  it('writes the buffered records, then sets the flag so later captures are dropped', async () => {
    const fs = await import('fs/promises');
    const writes: string[] = [];
    const mk = vi.spyOn(fs.default, 'mkdir').mockResolvedValue(undefined as any);
    const ap = vi.spyOn(fs.default, 'appendFile').mockImplementation(async (_p: any, d: any) => { writes.push(String(d)); });
    try {
      const agg = new DataAggregator();
      await agg.capture('signal', { symbol: 'A/USD' });
      await agg.capture('signal', { symbol: 'B/USD' });
      await agg.shutdown(100);
      expect(writes).toHaveLength(1);
      expect(writes[0].trim().split('\n')).toHaveLength(2);
      await agg.capture('signal', { symbol: 'C/USD' });
      expect(agg.getStats().bufferSize).toBe(0);
    } finally {
      mk.mockRestore();
      ap.mockRestore();
    }
  });

  // C-2: the race resolves on a miss and never throws — a slow disk must not turn a clean stop into exit 1.
  it('a final flush slower than its bound resolves at the bound without throwing', async () => {
    const fs = await import('fs/promises');
    const mk = vi.spyOn(fs.default, 'mkdir').mockResolvedValue(undefined as any);
    const ap = vi.spyOn(fs.default, 'appendFile').mockImplementation(() => new Promise((r) => setTimeout(r, 500)));
    try {
      const agg = new DataAggregator();
      await agg.capture('signal', { symbol: 'A/USD' });
      const t0 = Date.now();
      await expect(agg.shutdown(50)).resolves.toBeUndefined();
      expect(Date.now() - t0).toBeLessThan(400);
    } finally {
      mk.mockRestore();
      ap.mockRestore();
    }
  });

  // Step 4 C-1: three outcomes, not two. A failed write re-buffers and resolves (flush() catches its own
  // error), so the old `.then(ok, ok)` mapping printed "wrote N records" at log level for a write that failed.
  // MUTATION: map flush()'s 'failed' result to 'flushed' and the FAILED line disappears.
  it('a FAILED final flush is reported as a failure, never as a write', async () => {
    const fs = await import('fs/promises');
    const mk = vi.spyOn(fs.default, 'mkdir').mockResolvedValue(undefined as any);
    const ap = vi.spyOn(fs.default, 'appendFile').mockRejectedValue(new Error('disk full'));
    const logs: string[] = []; const errs: string[] = [];
    const lg = vi.spyOn(console, 'log').mockImplementation((...a: unknown[]) => { logs.push(a.map(String).join(' ')); });
    const er = vi.spyOn(console, 'error').mockImplementation((...a: unknown[]) => { errs.push(a.map(String).join(' ')); });
    try {
      const agg = new DataAggregator();
      await agg.capture('signal', { symbol: 'A/USD' });
      await agg.capture('signal', { symbol: 'B/USD' });
      await expect(agg.shutdown(100)).resolves.toBeUndefined();
      expect(errs.some((l) => l.includes('[F10a][DataAggregator] final flush FAILED: 2 records were not written'))).toBe(true);
      expect([...logs, ...errs].some((l) => l.includes('final flush wrote'))).toBe(false);
    } finally {
      mk.mockRestore(); ap.mockRestore(); lg.mockRestore(); er.mockRestore();
    }
  });

  // Send-back 2: a flush skipped because the shutdown flag is already set wrote nothing, so it must not be
  // reported as "wrote N records". Unreachable while the flag is set after the race; this fences that order.
  // MUTATION: map flush()'s 'skipped' result to 'flushed' and the SKIPPED line disappears.
  it('a SKIPPED final flush is reported as skipped, never as a write', async () => {
    const lines: string[] = [];
    const push = (...a: unknown[]) => { lines.push(a.map(String).join(' ')); };
    const lg = vi.spyOn(console, 'log').mockImplementation(push);
    const wn = vi.spyOn(console, 'warn').mockImplementation(push);
    try {
      const agg = new DataAggregator();
      await agg.capture('signal', { symbol: 'A/USD' });
      (agg as any).isShuttingDown = true;
      await expect(agg.shutdown(100)).resolves.toBeUndefined();
      expect(lines.some((l) => l.includes('[F10a][DataAggregator] final flush was SKIPPED'))).toBe(true);
      expect(lines.some((l) => l.includes('final flush wrote'))).toBe(false);
    } finally {
      lg.mockRestore(); wn.mockRestore();
    }
  });
});
