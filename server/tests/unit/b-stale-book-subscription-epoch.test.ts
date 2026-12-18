// B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) P-9 — the per-symbol BOOK EPOCH keeps an unsubscribed stretch out of the
// expected-gap ring (Langston Step-2 r2 condition 3).
//
// The case: every position close runs `unsubscribeFromSymbols([symbol])`, which cancels the book too; the book's freshness
// stamp survives it. On the next open the stream comes back on the SAME connection, so without a per-symbol epoch the whole
// unsubscribed stretch would enter the ring as one gap, inflate the expected gap, and make a dead book look normal.
//
// Each test drives REAL book frames through the adapter's own handler (no precision set ⇒ the checksum is skipped and the
// book stays trusted, so every applied frame stamps). Time is fake so every gap is exact.
// Mutation proof (run at Step 3): with the three unsubscribe bumps AND the book-subscribe bump removed, tests 2 and 4 fail
// (the straddling gap is counted, `excluded` reads 0); with the snapshot-install bump removed as well, tests 2, 3 and 4 fail.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { KrakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';

const SYM = 'BTC/USD';
const GAP = 1_000;

function makeConnectedAdapter() {
  const adapter: any = new (KrakenWebSocketAdapter as any)();
  adapter.bookFleetMode = 'trusted'; // Exercise book epochs after a proved clean boot.
  adapter.isConnected = true;
  adapter.ws = { readyState: 1, send: () => undefined };
  adapter.mapKrakenPairToInternalSymbol = (p: string) => p;
  return adapter;
}

let px = 100;
function frame(adapter: any, type: 'snapshot' | 'update') {
  px += 0.01;
  adapter.handleV2BookUpdate({ type, data: [{ symbol: SYM, bids: [{ price: px, qty: 1 }], asks: [{ price: px + 1, qty: 1 }], checksum: 0 }] });
}

/** A snapshot then `n` deltas, GAP ms apart. */
function stream(adapter: any, n: number, startWith: 'snapshot' | 'update' = 'snapshot') {
  frame(adapter, startWith);
  for (let i = 0; i < n; i++) {
    vi.advanceTimersByTime(GAP);
    frame(adapter, 'update');
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('P-9 — a book epoch boundary keeps the gap that straddles it out of the ring', () => {
  it('1. control: a steady stream fills the ring at its own cadence', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    adapter.subscribeToSymbols([SYM]);
    stream(adapter, 12);
    const s = adapter.getBookGapStats(SYM);
    expect(s.expectedMs).toBe(GAP);
    expect(s.samples).toBe(12);
    expect(s.excluded).toBe(0);
  });

  it('2. unsubscribe → 10 min silent → resubscribe, stream resumes with a DELTA: the 10-minute gap is excluded', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    adapter.subscribeToSymbols([SYM]);
    stream(adapter, 12);
    adapter.unsubscribeFromSymbols([SYM]);
    vi.advanceTimersByTime(600_000);
    adapter.subscribeToSymbols([SYM]);
    // A delta first: the held book is kept, so the snapshot-install bump does NOT fire — only the subscription bumps can.
    stream(adapter, 12, 'update');
    const s = adapter.getBookGapStats(SYM);
    expect(s.excluded).toBe(1);
    expect(s.samples).toBe(24);
    expect(s.expectedMs).toBe(GAP);
  });

  it('3. a fresh snapshot on the same connection opens a new episode even with no unsubscribe seen', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    adapter.subscribeToSymbols([SYM]);
    stream(adapter, 12);
    vi.advanceTimersByTime(600_000);
    stream(adapter, 12, 'snapshot');
    const s = adapter.getBookGapStats(SYM);
    expect(s.excluded).toBe(1);
    expect(s.expectedMs).toBe(GAP);
  });

  it('4. the disconnected unsubscribe branch also ends the episode', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    stream(adapter, 12);
    adapter.isConnected = false;
    adapter.unsubscribeFromSymbols([SYM]);
    adapter.isConnected = true;
    vi.advanceTimersByTime(600_000);
    stream(adapter, 12, 'update');
    const s = adapter.getBookGapStats(SYM);
    expect(s.excluded).toBe(1);
    expect(s.expectedMs).toBe(GAP);
  });

  it('5. a reconnect (handleOpen) ends the episode for every symbol via the connection epoch', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    stream(adapter, 12);
    adapter.bookConnEpoch++; // what handleOpen does first; the rest of handleOpen needs a live socket
    vi.advanceTimersByTime(600_000);
    stream(adapter, 12, 'update');
    expect(adapter.getBookGapStats(SYM).excluded).toBe(1);
  });

  it('6. liveness counts read off one call: held + trusted books only, both windows', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_700_000_000_000);
    const adapter = makeConnectedAdapter();
    stream(adapter, 1);
    const now = Date.now();
    expect(adapter.countTrustedBooksUpdatedSince(now - 10_000, now - 60_000)).toEqual({ liveShort: 1, liveLong: 1, trustedBooks: 1 });
    vi.advanceTimersByTime(30_000);
    const t2 = Date.now();
    expect(adapter.countTrustedBooksUpdatedSince(t2 - 10_000, t2 - 60_000)).toEqual({ liveShort: 0, liveLong: 1, trustedBooks: 1 });
    adapter.bookTrust.set(SYM, { state: 'untrusted' });
    expect(adapter.countTrustedBooksUpdatedSince(t2 - 10_000, t2 - 60_000)).toEqual({ liveShort: 0, liveLong: 0, trustedBooks: 0 });
  });
});
