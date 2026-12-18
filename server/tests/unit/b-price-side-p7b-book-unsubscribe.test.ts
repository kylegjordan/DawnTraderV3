// B-PRICE-SIDE-BY-JOB r5 — P-7b (pre-audit A-9.3): every path that stops watching a symbol cancels the
// BOOK subscription as well as the TICKER, so book streams are never left live at Kraken and re-subscribes
// never stack.
//
// Three paths shared the defect (Langston Step-1 r5 condition 2): unsubscribeFromSymbols (ticker only),
// clearAllSubscriptions (cleared local state after a ticker-only unsubscribe) and the 8.8.5 channel refresh (a
// ticker-only unsubscribe, then subscribing ticker AND book). The 8.9.5 soft resubscribe carried its own raw book
// unsubscribe; after the hoist it had to send exactly ONE book unsubscribe per symbol, not two.
// ⛔ #1220 (B-BOOK-CHECKSUM-CIRCUIT-BREAKER) DELETED the channel refresh and the soft resubscribe. Tests 3, 4 and 8 kept
// their INVARIANTS and were re-pointed onto the one path that now resubscribes a book: the breaker's book-only resync,
// driven by a real mismatching frame. Tests 1, 2, 5, 6, 7, 9 and 10 are unchanged.
//
// POSITIVE CONTROL, run 2026-09-11 against the unfixed adapter at 5526c6ee8:
//   1 FAIL (expected 2 book unsubscribes, got 0) · 2 FAIL (expected 3, got 0) · 3 FAIL (live book subs 3, expected 1)
//   4 PASS (softResubscribe already sent one raw book unsubscribe — this is the no-duplicate guard for the hoist)
//   5 PASS (the disconnected path is unchanged).
// STEP 4 r2 (Langston, chunk 1): tests 7-10. Test 7 (mixed depths) and test 8 (softResubscribe keeps the granted depth)
// guard behaviour that already worked but was never exercised; test 9 (a rejected unsubscribe is visible) and test 10
// (local cleanup survives a throwing book send) fail against the r1 adapter.
// Harness note: the adapter runs recurring intervals, so vi.runAllTimers never terminates (10,000-timer guard);
// the tests advance past the one 500 ms timeout under test instead.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { KrakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';

type Sent = { method: string; req_id?: number; params?: { channel?: string; symbol?: string[]; depth?: number } };

function makeConnectedAdapter() {
  const sent: Sent[] = [];
  const adapter: any = new (KrakenWebSocketAdapter as any)();
  adapter.bookFleetMode = 'trusted'; // Exercise subscription behavior after a proved clean boot.
  adapter.isConnected = true;
  adapter.ws = { readyState: 1, send: (m: string) => sent.push(JSON.parse(m)) };
  adapter.mapKrakenPairToInternalSymbol = (p: string) => p;
  return { adapter, sent };
}

// #1220: put BTC/USD's book into the breaker's resync by feeding one frame whose checksum cannot match.
function desync(adapter: any) {
  adapter.symbolPrecision.set('BTC/USD', { price: 1, qty: 8 });
  adapter.handleV2BookUpdate({ type: 'update', data: [{ symbol: 'BTC/USD', bids: [{ price: 100, qty: 1 }], asks: [{ price: 101, qty: 1 }], checksum: 1 }] });
}

// Counts symbols, not messages: one message can carry several symbols.
function count(sent: Sent[], method: 'subscribe' | 'unsubscribe', channel: 'ticker' | 'book'): number {
  return sent
    .filter((m) => m.method === method && m.params?.channel === channel)
    .reduce((n, m) => n + (m.params?.symbol?.length ?? 0), 0);
}

function bookUnsubscribes(sent: Sent[]): Sent[] {
  return sent.filter((m) => m.method === 'unsubscribe' && m.params?.channel === 'book');
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('P-7b — stopping a symbol cancels its book subscription, on every path', () => {
  it('1. unsubscribeFromSymbols cancels BOTH ticker and book', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD', 'ETH/USD']);
    const bookSubs = count(sent, 'subscribe', 'book');
    expect(bookSubs).toBeGreaterThan(0); // control: the subscribe path really sends a book subscription

    adapter.unsubscribeFromSymbols(['BTC/USD', 'ETH/USD']);
    expect(count(sent, 'unsubscribe', 'ticker')).toBe(2);
    expect(count(sent, 'unsubscribe', 'book')).toBe(bookSubs);
  });

  it('2. clearAllSubscriptions cancels the book for every subscribed symbol before forgetting it', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD', 'ETH/USD', 'SOL/USD']);
    const bookSubs = count(sent, 'subscribe', 'book');
    // clearAllSubscriptions only unsubscribes CONFIRMED symbols (`subscribedSymbols`, filled when Kraken ACKs).
    // No ACK is simulated here, so mark them confirmed — without this the test would pass or fail on an empty set
    // and say nothing about the book channel. (r1 of this fixture omitted it; its pre-fix FAIL was for that reason.)
    for (const s of ['BTC/USD', 'ETH/USD', 'SOL/USD']) adapter.subscribedSymbols.add(s);

    adapter.clearAllSubscriptions();
    expect(count(sent, 'unsubscribe', 'book')).toBe(bookSubs);
    expect(adapter.subscribedSymbols.size).toBe(0);
  });

  it('3. a breaker resync never stacks book subscriptions (re-pointed from the deleted channel refresh, #1220)', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);

    // The resync re-subscribes after a 500 ms pause; advance past that one timeout only. A second mismatching frame
    // while it is out must send nothing at all — the in-flight entry is the de-dupe.
    desync(adapter);
    desync(adapter);
    vi.advanceTimersByTime(600);
    expect(count(sent, 'unsubscribe', 'book')).toBe(1); // control: the resync really cancelled the book first

    // live book subscriptions = sent subscribes - sent unsubscribes; it must stay exactly one
    const live = count(sent, 'subscribe', 'book') - count(sent, 'unsubscribe', 'book');
    expect(live).toBe(1);
  });

  it('4. a breaker resync sends exactly ONE book unsubscribe per symbol, and never touches the ticker (#1220)', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    const before = count(sent, 'unsubscribe', 'book');
    const tickerSubsBefore = count(sent, 'subscribe', 'ticker');

    desync(adapter);
    vi.advanceTimersByTime(600);
    expect(count(sent, 'unsubscribe', 'book') - before).toBe(1);
    // The deleted soft resubscribe went through unsubscribeFromSymbols and so cancelled the TICKER as well.
    expect(count(sent, 'unsubscribe', 'ticker')).toBe(0);
    expect(count(sent, 'subscribe', 'ticker')).toBe(tickerSubsBefore);
  });

  it('5. while disconnected, unsubscribe sends nothing and only cleans local state (behaviour kept)', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    adapter.isConnected = false;
    const sentBefore = sent.length;

    adapter.unsubscribeFromSymbols(['BTC/USD']);
    expect(sent.length).toBe(sentBefore);
    expect(adapter.subscribedSymbols.has('BTC/USD')).toBe(false);
  });

  it('6. the book unsubscribe uses the GRANTED depth from the subscribe ACK (#507), not a hard-coded 10', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    adapter.bookDepth.set('BTC/USD', 25); // as if Kraken's ACK granted depth 25

    adapter.unsubscribeFromSymbols(['BTC/USD']);
    const unsubs = bookUnsubscribes(sent);
    expect(unsubs.length).toBe(1);
    expect(unsubs[0].params?.depth).toBe(25);
  });
});

describe('P-7b — STEP 4 r2: Langston chunk-1 conditions', () => {
  it('7. MIXED DEPTHS: two symbols granted 10 and 25 produce two book unsubscribes, partitioned by depth', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD', 'ETH/USD']);
    adapter.bookDepth.set('BTC/USD', 10);
    adapter.bookDepth.set('ETH/USD', 25);

    adapter.unsubscribeFromSymbols(['BTC/USD', 'ETH/USD']);
    const unsubs = bookUnsubscribes(sent);
    expect(unsubs.length).toBe(2);
    const byDepth = new Map(unsubs.map((m) => [m.params?.depth, m.params?.symbol]));
    expect(byDepth.get(10)).toEqual([adapter.normalToKrakenSymbol('BTC/USD')]);
    expect(byDepth.get(25)).toEqual([adapter.normalToKrakenSymbol('ETH/USD')]);
  });

  it('8. a breaker resync sends the GRANTED depth: bookDepth is never cleared before its unsubscribe (#1220)', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    adapter.bookDepth.set('BTC/USD', 25);

    desync(adapter);
    vi.advanceTimersByTime(600);
    const unsubs = bookUnsubscribes(sent);
    expect(unsubs.length).toBeGreaterThan(0);
    expect(unsubs[unsubs.length - 1].params?.depth).toBe(25);
  });

  it('9. ★ BLOCKER-1: a REJECTED unsubscribe is logged with the channel, symbols and depth we asked for', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    adapter.bookDepth.set('BTC/USD', 25);
    adapter.unsubscribeFromSymbols(['BTC/USD']);

    const book = bookUnsubscribes(sent).pop();
    expect(typeof book?.req_id).toBe('number');
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    adapter.handleV2SystemMessage({ method: 'unsubscribe', success: false, error: 'Subscription depth not found', req_id: book?.req_id });

    const line = err.mock.calls.map((c) => String(c[0])).find((l) => l.includes('[P-7b][WS_UNSUB_REJECTED]'));
    expect(line).toBeDefined();
    expect(line).toContain('channel=book');
    expect(line).toContain('depth=25');
    expect(line).toContain(JSON.stringify([adapter.normalToKrakenSymbol('BTC/USD')]));
    expect(line).toContain('Subscription depth not found');
    expect(adapter.pendingUnsubscribes.has(book?.req_id)).toBe(false); // the reply consumed its request
  });

  it('10. local state is forgotten even when the book send throws (the send runs after the cleanup)', () => {
    const { adapter, sent } = makeConnectedAdapter();
    adapter.subscribeToSymbols(['BTC/USD']);
    adapter.subscribedSymbols.add('BTC/USD');
    adapter.ws.send = (m: string) => {
      const j = JSON.parse(m);
      if (j.method === 'unsubscribe' && j.params?.channel === 'book') throw new Error('socket closed mid-send');
      sent.push(j);
    };
    vi.spyOn(console, 'error').mockImplementation(() => {});

    adapter.unsubscribeFromSymbols(['BTC/USD']);
    expect(count(sent, 'unsubscribe', 'ticker')).toBe(1); // control: Kraken was told to drop the ticker
    expect(adapter.subscribedSymbols.has('BTC/USD')).toBe(false);
  });
});
