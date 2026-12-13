// B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) P-4/P-9 — the xStock per-symbol ticker-update gap ring (term 2) and the
// monotone `feed_symbols_seen` count, driven by REAL ticker frames through the archiver's own message handler.
// Epoch A = the socket generation passed to the handler; epoch B = a per-symbol counter bumped by every `snapshot` frame.
// Mutation proof (Step 3): with the snapshot bump removed, test 3 fails; with the generation replaced by a constant, test 2 fails.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('../../db.js', () => ({ db: { execute: vi.fn(), select: vi.fn(), insert: vi.fn() } }));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: vi.fn() }));
vi.mock('../../services/passive-archive/ohlc-batch-writer.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/passive-archive/ohlc-batch-writer.js')>();
  return { ...actual, bufferOhlcBar: () => 'accepted' as const };
});
vi.mock('../../services/passive-archive/ticker-batch-writer.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/passive-archive/ticker-batch-writer.js')>();
  return { ...actual, bufferTickerSnap: () => true };
});

import {
  _handleMessageForTests, _resetTickerUpdateClockForTests, getEquityTickGapStats, countEquitySymbolsSeen,
} from '../../services/passive-archive/equity-spot-archiver.js';

const SYM = 'AAPL/USD';
const GAP = 2_000;
const frame = (type: string, symbols: string[]) =>
  Buffer.from(JSON.stringify({ channel: 'ticker', type, data: symbols.map((symbol) => ({ symbol, bid: 100, ask: 100.2, last: 100.1 })) }));

function updates(n: number, gen: number, symbols = [SYM]) {
  _handleMessageForTests(frame('update', symbols), gen);
  for (let i = 0; i < n; i++) {
    vi.advanceTimersByTime(GAP);
    _handleMessageForTests(frame('update', symbols), gen);
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(1_700_000_000_000);
  _resetTickerUpdateClockForTests();
});
afterEach(() => vi.useRealTimers());

describe('xStock ticker gap ring', () => {
  it('1. control: steady updates on one socket fill the ring at their cadence; snapshots never stamp', () => {
    _handleMessageForTests(frame('snapshot', [SYM]), 1);
    updates(10, 1);
    const s = getEquityTickGapStats(SYM);
    expect(s).toEqual({ expectedMs: GAP, samples: 10, excluded: 0 });
    expect(getEquityTickGapStats('aapl/usd').samples).toBe(10); // symbol case is normalised like the stamp
  });

  it('2. a reconnect (new socket generation) drops the straddling gap', () => {
    updates(10, 1);
    vi.advanceTimersByTime(600_000);
    updates(10, 2);
    const s = getEquityTickGapStats(SYM);
    expect(s.excluded).toBe(1);
    expect(s.expectedMs).toBe(GAP);
  });

  it('3. a re-subscribe on the SAME socket (snapshot frame) drops the straddling gap', () => {
    updates(10, 1);
    vi.advanceTimersByTime(600_000);
    _handleMessageForTests(frame('snapshot', [SYM]), 1);
    updates(10, 1);
    const s = getEquityTickGapStats(SYM);
    expect(s.excluded).toBe(1);
    expect(s.expectedMs).toBe(GAP);
  });

  it('4. feed_symbols_seen counts distinct symbols with an UPDATE and never falls', () => {
    expect(countEquitySymbolsSeen()).toBe(0);
    _handleMessageForTests(frame('snapshot', ['MSFT/USD', 'ORCL/USD']), 1);
    expect(countEquitySymbolsSeen()).toBe(0);
    updates(1, 1, [SYM, 'MSFT/USD']);
    expect(countEquitySymbolsSeen()).toBe(2);
    vi.advanceTimersByTime(3_600_000);
    expect(countEquitySymbolsSeen()).toBe(2);
  });

  it('5. an unknown symbol reads null, never a default', () => {
    expect(getEquityTickGapStats('NOPE/USD')).toEqual({ expectedMs: null, samples: 0, excluded: 0 });
  });
});
