/**
 * B-BOOK-CHECKSUM-CIRCUIT-BREAKER (#1220) — pre-audit plan item 10. Every negative ships with its twin.
 *
 * THE DEFECT (2026-10-13, measured in the pre-audit): the checksum mismatch arm deleted the symbol's book and resubscribed
 * BOTH channels. The next delta built a partial book on the empty map, mismatched, and was wiped again — at frame rate —
 * until Kraken rate-limited the connection. A second socket kept delivering into the same book after `this.ws` had been
 * reassigned away from it, and its frames kept the liveness clocks fed, so nothing recovered.
 *
 * THE FIX, as tested here: one socket at a time (`connect()` refuses on the socket's own state, every handler drops a
 * stale socket's events first), and a per-symbol trust machine that HOLDS a mismatching book, sends ONE book-only resync,
 * re-reads the pair's precision once, and either restores trust on a matching snapshot or confirms the book untrusted —
 * cancelling its book channel and refusing it at every reader until an operator re-check.
 *
 * Harness note: the adapter runs recurring intervals, so `vi.runAllTimers` never terminates; tests advance past the
 * specific timeout under test.
 */
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { EventEmitter } from 'node:events';
import { mkdtemp, readFile, readdir, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ts from 'typescript';

const h = vi.hoisted(() => ({
  sockets: [] as any[],
  addAlert: vi.fn(async (o: any) => ({ id: 'x', ...o })),
  resolveByKey: vi.fn(async () => ['x']),
  alertFile: undefined as string | undefined,
  persistArchiveHandoff: undefined as ((state: unknown) => Promise<void>) | undefined,
}));

vi.mock('ws', async () => {
  const { EventEmitter: EE } = await import('events');
  class FakeWS extends EE {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    readyState = 0;
    sent: any[] = [];
    terminated = false;
    closeCalls: Array<[number, string]> = [];
    constructor(public url: string, public opts: any) { super(); h.sockets.push(this); }
    send(m: string) { this.sent.push(JSON.parse(m)); }
    ping() {}
    close(code: number, reason: string) { this.closeCalls.push([code, reason]); this.readyState = 2; }
    terminate() { this.terminated = true; this.readyState = 3; }
  }
  return { default: FakeWS };
});

vi.mock('../../services/system-alerts.js', async (orig) => {
  const real: any = await orig();
  return {
    ...real, addAlert: h.addAlert, resolveAlertsByDedupeKey: h.resolveByKey,
    get ALERTS_FILE() { return h.alertFile ?? real.ALERTS_FILE; },
    readAllAlerts: () => h.alertFile ? [] : real.readAllAlerts(),
  };
});

vi.mock('../../db.js', () => ({ db: {} })); // Archive fixtures never open a database connection.
vi.mock('../../services/passive-archive/xstock-bar-availability.js', async (orig) => {
  const actual = await orig<typeof import('../../services/passive-archive/xstock-bar-availability.js')>();
  return {
    ...actual,
    repairPendingXstockCertificates: async () => 0,
    recordXstockWriterHandoff: async (state: unknown) => {
      if (!h.persistArchiveHandoff) throw new Error('Missing fixture for archive persistence');
      await h.persistArchiveHandoff(state);
    },
  };
});

import axios from 'axios';
import { KrakenWebSocketAdapter, __resetAssetPairsPrecisionCacheForTest, type PriceTickEvent } from '../../exchanges/kraken/kraken-websocket-adapter.js';
import { krakenAssetPairsService, type AutoMappingEntry } from '../../markets/kraken-asset-pairs-service.js';
import { normalizeToInternalSymbol } from '../../markets/kraken-symbol-resolver.js';
import { selectTouchPrice, type CachedQuoteSides, type TouchLegInput } from '../../core/calculations/touch-price.js';
import { selectCryptoTouch } from '../../core/trading/crypto-touch.js';
import { getBookTickerDisagreementStats, __resetBookTickerForTest } from '../../services/market-data/book-ticker-disagreement.js';

const SYM = 'SOL/USD'; // a pair whose Kraken v2 name is its internal name (BTC is XBT/USD on the wire)
const PREC = { price: 1, qty: 8 };
type Lvl = { price: number; qty: number };
const lv = (price: number, qty = 1): Lvl => ({ price, qty });

/** The checksum Kraken would send for exactly these levels, computed the way the handler stores them (String()). */
function crcOf(bids: Lvl[], asks: Lvl[], prec = PREC): number {
  const raw = { bids: new Map<number, [string, string]>(), asks: new Map<number, [string, string]>() };
  for (const b of bids) raw.bids.set(b.price, [String(b.price), String(b.qty)]);
  for (const a of asks) raw.asks.set(a.price, [String(a.price), String(a.qty)]);
  return KrakenWebSocketAdapter.computeBookChecksumFromRaw(raw, prec);
}

function makeAdapter(opts: { connected?: boolean } = {}) {
  const adapter: any = new (KrakenWebSocketAdapter as any)();
  adapter.bookFleetMode = 'trusted'; // The incumbent checksum fixtures start after a proved clean boot.
  const sent: any[] = [];
  adapter.mapKrakenPairToInternalSymbol = (p: string) => p;
  adapter.symbolPrecision.set(SYM, PREC);
  if (opts.connected !== false) {
    adapter.isConnected = true;
    adapter.ws = { readyState: 1, send: (m: string) => sent.push(JSON.parse(m)) };
  }
  adapter.precisionReader = vi.fn(async () => PREC);
  return { adapter, sent };
}

const BIDS = [lv(100), lv(99)];
const ASKS = [lv(101), lv(102)];
function snapshot(adapter: any, bids = BIDS, asks = ASKS, checksum = crcOf(bids, asks), symbol = SYM, timestamp?: string) {
  adapter.handleV2BookUpdate({ type: 'snapshot', data: [{ symbol, bids, asks, checksum, timestamp }] });
}
function badDelta(adapter: any, symbol = SYM) {
  adapter.handleV2BookUpdate({ type: 'update', data: [{ symbol, bids: [lv(100, 2)], asks: [], checksum: 1 }] });
}
const bookMsgs = (sent: any[], method: string) => sent.filter((m) => m.method === method && m.params?.channel === 'book');
const flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  h.sockets.length = 0;
  h.addAlert.mockClear();
  h.resolveByKey.mockClear();
  vi.spyOn(krakenAssetPairsService, 'resolveAny').mockImplementation((symbol) => {
    if (![SYM, 'ADA/USD', 'DOT/USD'].includes(symbol)) return undefined;
    const [base, quote] = symbol.split('/');
    const key = base + quote;
    return {
      internalSymbol: symbol, krakenPairKey: key, krakenRestPair: key, krakenWsPair: symbol,
      base, quote, rawBase: base, rawQuote: quote, isSpot: true, isMargin: false, isHalted: false,
      tier: 1, tierReason: 'static fixture pair',
    };
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('#1220 — the wipe loop is closed at its source', () => {
  it('1. socket DOWN: a mismatching stream clears nothing and sends nothing; the book is held and refused', () => {
    const { adapter } = makeAdapter({ connected: false });
    snapshot(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('trusted'); // control: the snapshot verified

    badDelta(adapter); // applied, THEN found to disagree — the frame that trips the breaker
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    const held = [...adapter.orderBooks.get(SYM).bids.entries()];
    expect(held.length).toBe(2); // HELD — the old arm deleted it here
    for (let i = 0; i < 49; i++) badDelta(adapter);
    expect([...adapter.orderBooks.get(SYM).bids.entries()]).toEqual(held); // nothing after it is applied
    expect(adapter.bookChecksumMismatches.get(SYM)).toBe(1); // one mismatch; the other 49 frames never applied
    expect(adapter.bookFramesIgnoredUntrusted.get(SYM)).toBe(49);
    expect(adapter.bookResyncsSent.get(SYM) ?? 0).toBe(0);
    expect(adapter.getBookForFill(SYM)).toBeNull();
  });

  it('1-twin. the same stream with MATCHING checksums is applied and stays trusted', () => {
    const { adapter } = makeAdapter({ connected: false });
    snapshot(adapter);
    const bids = [lv(100, 2), lv(99)];
    adapter.handleV2BookUpdate({ type: 'update', data: [{ symbol: SYM, bids: [lv(100, 2)], asks: [], checksum: crcOf(bids, ASKS) }] });
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    expect(adapter.orderBooks.get(SYM).bids.get(100)).toBe(2);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
  });

  it('2. N mismatching frames with a resync in flight send ONE resync, never a second, and no wipe', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    for (let i = 0; i < 20; i++) badDelta(adapter);
    vi.advanceTimersByTime(600);
    expect(bookMsgs(sent, 'unsubscribe').length).toBe(1);
    expect(bookMsgs(sent, 'subscribe').length).toBe(1);
    expect(adapter.bookResyncsSent.get(SYM)).toBe(1);
    expect(adapter.orderBooks.get(SYM).bids.size).toBe(2);
    expect(sent.some((m) => m.params?.channel === 'ticker')).toBe(false); // book-only: the ticker is never touched
  });

  it('3. a mismatching frame stops the cache emit (the book no longer prices anything)', () => {
    const { adapter } = makeAdapter({ connected: false });
    const ticks: any[] = [];
    adapter.on('priceTick', (e: any) => ticks.push(e));
    snapshot(adapter);
    const n = ticks.length;
    expect(n).toBeGreaterThan(0); // control: a trusted book emits
    badDelta(adapter);
    badDelta(adapter);
    expect(ticks.length).toBe(n);
  });
});

describe('#1220 — the breaker: restore, confirm, re-read, re-desync', () => {
  it('4. the resync snapshot MATCHES ⇒ trusted again, the book serves and emits', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    snapshot(adapter, [lv(100, 3)], [lv(101, 3)]);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect'); // pre-handoff snapshot cannot settle this attempt
    vi.advanceTimersByTime(500);
    snapshot(adapter, [lv(100, 3)], [lv(101, 3)]);
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    expect(adapter.getBookForFill(SYM)?.bids[0]).toEqual({ price: 100, qty: 3 });
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    expect(h.addAlert).not.toHaveBeenCalled();
  });

  it('5. the resync snapshot MISMATCHES at an unchanged precision ⇒ ONE re-read, then untrusted, book cancelled, alert', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter, BIDS, ASKS, 7); // the venue's fresh snapshot, and we still disagree
    await flush();
    expect(adapter.precisionReader).toHaveBeenCalledTimes(1);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrustConfirmed.get(SYM)).toBe(1);
    expect(bookMsgs(sent, 'unsubscribe')).toHaveLength(1);
    vi.advanceTimersByTime(400);
    expect(bookMsgs(sent, 'unsubscribe').length).toBe(2); // the resync's, then the cancel
    await vi.dynamicImportSettled();
    await flush();
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    const a = h.addAlert.mock.calls[0][0];
    expect(a.category).toBe('breakage');
    expect(a.dedupe_key).toMatch(/^book_untrusted:SOL\/USD:\d{4}-\d\d-\d\dT/);
    expect(a.metadata).toMatchObject({ symbol: SYM, reason: 'snapshot_mismatch_at_reread_precision', theirs: 7 });

    // ⛔ and it STAYS stopped: further frames, and every subscribe path, send no book request
    const n = sent.length;
    snapshot(adapter, BIDS, ASKS, 7);
    badDelta(adapter);
    adapter.subscribeToSymbols([SYM]);
    expect(bookMsgs(sent.slice(n), 'subscribe').length).toBe(0);
    expect(sent.slice(n).some((m) => m.method === 'subscribe' && m.params?.channel === 'ticker')).toBe(true); // ticker kept
  });

  it('6. the re-read finds OUR precision was stale ⇒ adopt the venue\'s, one fresh snapshot, then trusted', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    const VENUE = { price: 2, qty: 8 };
    adapter.precisionReader = vi.fn(async () => VENUE);
    const firstSnapshotAt = '2026-12-18T12:00:01.000Z';
    const crc = crcOf(BIDS, ASKS, VENUE);
    snapshot(adapter, BIDS, ASKS, crc, SYM, firstSnapshotAt); // matches only at the venue's precision
    await flush();
    expect(adapter.symbolPrecision.get(SYM)).toEqual(VENUE);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect'); // not trusted on the HELD snapshot — deltas were dropped
    vi.advanceTimersByTime(900);
    expect(bookMsgs(sent, 'subscribe').length).toBe(2); // the first resync, then the confirming one
    snapshot(adapter, BIDS, ASKS, crc, SYM, firstSnapshotAt);
    snapshot(adapter, BIDS, ASKS, crc); // missing venue time cannot prove this is a later snapshot
    expect(adapter.getBookForFill(SYM)).toBeNull();
    snapshot(adapter, BIDS, ASKS, crc, SYM, '2026-12-18T12:00:02.000Z');
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
  });

  it('7. a second desync WITHIN 60 s of a restore confirms without another request', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter); // restored
    const n = bookMsgs(sent, 'subscribe').length;
    vi.advanceTimersByTime(30_000);
    badDelta(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('second_desync_within_60s_of_restore');
    expect(bookMsgs(sent, 'subscribe').length).toBe(n);
  });

  it('7-twin. a desync AFTER the 60 s window is a new episode: suspect, one resync', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter);
    const ep1 = adapter.bookTrust.get(SYM).episodeStartIso;
    vi.advanceTimersByTime(61_000);
    badDelta(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    expect(adapter.bookTrust.get(SYM).episodeStartIso).not.toBe(ep1);
    vi.advanceTimersByTime(500);
    expect(adapter.bookResyncsSent.get(SYM)).toBe(2);
  });

  it('8. no snapshot within 30 s on a LIVE socket ⇒ confirmed untrusted', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(30_499);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    vi.advanceTimersByTime(1);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('resync_no_snapshot_within_30s');
  });

  it('8-twin. the socket CLOSES under the resync ⇒ no confirm; the next open re-requests it, subscribe only', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    adapter.handleClose(1006, 'gone');
    vi.advanceTimersByTime(30_100);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    const sent2: any[] = [];
    adapter.ws = { readyState: 1, send: (m: string) => sent2.push(JSON.parse(m)), ping() {}, close() {} };
    adapter.handleOpen();
    expect(bookMsgs(sent2, 'subscribe').map((m) => m.params.symbol)).toContainEqual([SYM]);
    expect(bookMsgs(sent2, 'unsubscribe').length).toBe(0); // a fresh socket holds no subscription to cancel
    adapter.stop();
  });

  it('9. a REJECTED book unsubscribe is counted, never retried', () => {
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    const u = bookMsgs(sent, 'unsubscribe')[0];
    vi.spyOn(console, 'error').mockImplementation(() => {});
    adapter.handleV2SystemMessage({ method: 'unsubscribe', success: false, error: 'Subscription Not Found', req_id: u.req_id });
    expect(adapter.bookUnsubRejected.get(SYM)).toBe(1);
    expect(bookMsgs(sent, 'unsubscribe').length).toBe(1);
  });

  it('9b. a REJECTED book subscribe is attributed to the symbols that request named', () => {
    const { adapter, sent } = makeAdapter();
    adapter.subscribeToSymbols([SYM, 'ETH/USD']);
    const s = bookMsgs(sent, 'subscribe')[0];
    vi.spyOn(console, 'error').mockImplementation(() => {});
    adapter.handleV2SystemMessage({ method: 'subscribe', success: false, error: 'Already subscribed', req_id: s.req_id, symbol: 'ETH/USD' });
    expect(adapter.bookSubscribeRejected.get('ETH/USD')).toBe(1);
    expect(adapter.bookSubscribeRejected.get(SYM) ?? 0).toBe(0);
  });
});

describe('#1220 — the doors: every path that could re-arm or read a refused book', () => {
  function untrusted() {
    const made = makeAdapter();
    made.adapter.bookTrust.set(SYM, {
      state: 'untrusted', episodeStartIso: '2026-10-20T00:00:00.000Z', lastRestoreMs: null, precisionRereadDone: true,
      lastOurs: 1, lastTheirs: 2, reason: 'test', recheck: null,
    });
    return made;
  }

  it('10. subscribeToSymbols withholds the BOOK for an untrusted symbol and keeps the ticker; twin: a trusted one gets both', () => {
    const { adapter, sent } = untrusted();
    adapter.subscribeToSymbols([SYM, 'ETH/USD']);
    const book = bookMsgs(sent, 'subscribe');
    expect(book.length).toBe(1);
    expect(book[0].params.symbol).not.toContain(SYM);
    expect(book[0].params.symbol.length).toBe(1); // ETH/USD — the twin
    const ticker = sent.find((m) => m.method === 'subscribe' && m.params?.channel === 'ticker');
    expect(ticker.params.symbol.length).toBe(2);
  });

  it('11. the raw channel switch is refused for an untrusted symbol', async () => {
    const { adapter, sent } = untrusted();
    adapter.tickFrequencyData.set(SYM, { currentChannel: 'ticker' });
    await adapter.switchToBookChannel(SYM);
    expect(bookMsgs(sent, 'subscribe').length).toBe(0);
  });

  it('12. getBookForFill refuses a held book; getLatestPriceData reports its trust', () => {
    const { adapter } = makeAdapter({ connected: false });
    snapshot(adapter);
    expect(adapter.getLatestPriceData(SYM)?.trust).toBe('trusted');
    badDelta(adapter);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(adapter.getLatestPriceData(SYM)?.trust).toBe('suspect');
  });

  it('13. instrument precision outside 0-18 is refused and counted; twin: 18 is accepted', () => {
    const { adapter } = makeAdapter();
    adapter.symbolPrecision.clear();
    adapter.handleInstrumentMessage({ type: 'snapshot', data: { pairs: [
      { symbol: 'AAA/USD', price_precision: 19, qty_precision: 8 },
      { symbol: 'BBB/USD', price_precision: 18, qty_precision: 0 },
    ] } });
    expect(adapter.symbolPrecision.has('AAA/USD')).toBe(false);
    expect(adapter.bookPrecisionRefused.get('AAA/USD')).toBe(1);
    expect(adapter.symbolPrecision.get('BBB/USD')).toEqual({ price: 18, qty: 0 });
  });

  it('14. the book subscribe asks the same depth the handler defaults to before an ACK (the `?? 10` pin)', () => {
    const { adapter, sent } = makeAdapter();
    adapter.subscribeToSymbols([SYM]);
    expect(bookMsgs(sent, 'subscribe')[0].params.depth).toBe(adapter.BOOK_SUBSCRIBE_DEPTH);
    const many = Array.from({ length: 12 }, (_, i) => lv(100 - i));
    adapter.handleV2BookUpdate({ type: 'snapshot', data: [{ symbol: SYM, bids: many, asks: ASKS }] });
    expect(adapter.orderBooks.get(SYM).bids.size).toBe(adapter.BOOK_SUBSCRIBE_DEPTH);
  });
});

describe('#1220 — the operator re-check', () => {
  it('15. an untrusted book re-checks: one precision read, one book subscribe, a match restores trust and resolves the alert', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter, BIDS, ASKS, 7);
    await flush();
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    vi.advanceTimersByTime(400); // retire the breaker-owned cleanup first
    const ep = adapter.bookTrust.get(SYM).episodeStartIso;
    const subsBefore = bookMsgs(sent, 'subscribe').length;

    const r = await adapter.requestBookRecheck(SYM, 'cc-b');
    expect(r).toMatchObject({ accepted: true, reason: 'book_recheck_queued' });
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(subsBefore);
    vi.advanceTimersByTime(500);
    expect(bookMsgs(sent, 'subscribe').length).toBe(subsBefore + 1);
    snapshot(adapter); // the venue's snapshot, and now we agree
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    await vi.dynamicImportSettled();
    await flush();
    expect(h.resolveByKey).toHaveBeenCalledWith(`book_untrusted:${SYM}:${ep}`, 'cc-b', expect.stringMatching(/^#1220 /), 'engine');
  });

  it('15-twin. a re-check that still disagrees leaves it untrusted, cancels the book again, resolves nothing', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter, BIDS, ASKS, 7);
    await flush();
    vi.advanceTimersByTime(400);
    await adapter.requestBookRecheck(SYM, 'cc-b');
    vi.advanceTimersByTime(500);
    const unsubs = bookMsgs(sent, 'unsubscribe').length;
    snapshot(adapter, BIDS, ASKS, 7);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).recheck).toBeNull();
    vi.advanceTimersByTime(500);
    expect(bookMsgs(sent, 'unsubscribe').length).toBe(unsubs + 1);
    expect(h.resolveByKey).not.toHaveBeenCalled();
  });

  it('16. a re-check is refused for a trusted book, and while one is already out', async () => {
    const { adapter } = makeAdapter();
    expect(await adapter.requestBookRecheck(SYM, 'cc-b')).toMatchObject({ accepted: false, reason: 'book_not_untrusted' });
    adapter.bookTrust.set(SYM, { state: 'untrusted', episodeStartIso: 'e', lastRestoreMs: null, precisionRereadDone: true,
      lastOurs: 1, lastTheirs: 2, reason: 't', recheck: { by: 'cc-b', requestedAtMs: 0 } });
    expect(await adapter.requestBookRecheck(SYM, 'cc-b')).toMatchObject({ accepted: false, reason: 'recheck_in_flight' });
  });

  it('17. trust survives every reset path: stop() and the safe resubscribe never forget an untrusted book', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    adapter.bookTrust.set(SYM, { state: 'untrusted', episodeStartIso: 'e', lastRestoreMs: null, precisionRereadDone: true,
      lastOurs: 1, lastTheirs: 2, reason: 't', recheck: null });
    adapter.ws = { readyState: 1, send() {}, close() {}, ping() {} };
    void adapter.softResubscribeAll();
    adapter.stop();
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
  });
});

describe('#1220 — the readers: a refused book never comes back one rung down', () => {
  const NOW = 1_700_000_000_000;
  const POLICY = { maxAgeMs: 15_000, maxSpreadFraction: 0.5 };
  const leg = (producer: string): TouchLegInput => ({ bid: 99.9, ask: 100.1, stampMs: NOW - 1_000, arrivalMs: NOW - 1_000, clockBasis: 'receipt', producer });

  it('18. an untrusted book refuses as `book_untrusted`, not `book_not_eligible`, and a REST ticker still prices', () => {
    const r = selectTouchPrice({ book: leg('kraken_ws_book'), bookEligible: true, bookTrusted: false, ticker: leg('rest_poller'), tickerBasis: 'ticker_bbo' }, NOW, POLICY);
    expect(r.ok && r.bookRefusal).toBe('book_untrusted');
    expect(r.ok && r.quote.producer).toBe('rest_poller');
  });

  it('19. ticker sides WRITTEN BY the untrusted book (`ws_book`) are refused too; twin: a trusted book\'s are not', () => {
    const bad = selectTouchPrice({ book: null, bookEligible: true, bookTrusted: false, ticker: leg('ws_book'), tickerBasis: 'ticker_bbo' }, NOW, POLICY);
    expect(bad).toEqual({ ok: false, bookRefusal: 'book_untrusted', tickerRefusal: 'book_untrusted' });
    const ok = selectTouchPrice({ book: null, bookEligible: true, bookTrusted: true, ticker: leg('ws_book'), tickerBasis: 'ticker_bbo' }, NOW, POLICY);
    expect(ok.ok).toBe(true);
  });

  it('uses the exact fresh ticker or poll sides independently for the same held member', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    const { adapter } = makeAdapter();
    const ticks: PriceTickEvent[] = [];
    adapter.on('priceTick', (tick: PriceTickEvent) => ticks.push(tick));
    snapshot(adapter);
    const pick = (cached: CachedQuoteSides | null) => selectCryptoTouch(SYM.toLowerCase(), {
      normalize: normalizeToInternalSymbol,
      getBook: (symbol) => adapter.getBookForFill(symbol),
      isBookTrusted: (symbol) => adapter.isBookTrusted(symbol),
      getCached: (symbol) => symbol === SYM ? cached : null,
    }, NOW, POLICY);
    const book = ticks[0];
    expect(book).toMatchObject({ symbol: SYM, producer: 'kraken_ws_book_mid', bid: 100, ask: 101 });
    expect(pick(null)).toMatchObject({
      selection: { ok: true, quote: { producer: 'kraken_ws_book', bid: 100, ask: 101 } },
      acceptedBookBids: [{ price: 100, qty: 1 }, { price: 99, qty: 1 }],
    });

    for (const symbol of ['ETH/USD', 'ADA/USD']) {
      adapter.symbolPrecision.set(symbol, PREC);
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), symbol);
      badDelta(adapter, symbol);
    }
    badDelta(adapter);
    expect(adapter.getBookIntegrityCounters().recovery).toMatchObject({ active: 2, queued: 1 });
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(pick({ ...book, sidesWriter: 'ws_book' })).toMatchObject({
      selection: { ok: false, bookRefusal: 'book_untrusted', tickerRefusal: 'book_untrusted' }, acceptedBookBids: null,
    });

    adapter.handleV2TickerUpdate({ type: 'update', data: [{ symbol: SYM, bid: 100.2, ask: 101.2 }] });
    const ticker = ticks.at(-1)!;
    expect(ticker).toMatchObject({ symbol: SYM, producer: 'kraken_ws_ticker_mid', bid: 100.2, ask: 101.2 });
    expect(pick({ ...ticker, sidesWriter: 'ws_ticker' })).toMatchObject({
      selection: { ok: true, bookRefusal: 'book_untrusted', quote: { producer: 'ws_ticker', bid: 100.2, ask: 101.2 } },
      acceptedBookBids: null,
    });
    expect(pick({
      bid: 100.3, ask: 101.3, venueObservedAtMs: null, sidesCapturedAtMs: NOW, sidesWriter: 'rest_poller',
    })).toMatchObject({
      selection: { ok: true, bookRefusal: 'book_untrusted', quote: { producer: 'rest_poller', bid: 100.3, ask: 101.3 } },
      acceptedBookBids: null,
    });
  });
});

describe('#1226 — book recovery admission and control frames', () => {
  const pairs = [SYM, 'ETH/USD', 'ADA/USD', 'DOT/USD', 'LTC/USD'];

  it.each([
    { cap: 2, seconds: 71.5, scenario: 'fast', recovered: 71 },
    { cap: 4, seconds: 71.5, scenario: 'fast', recovered: 71 },
    { cap: 2, seconds: 913.5, scenario: 'mixed', recovered: 48 },
    { cap: 4, seconds: 472, scenario: 'mixed', recovered: 48 },
    { cap: 2, seconds: 1133, scenario: 'silent', recovered: 0 },
    { cap: 4, seconds: 569.5, scenario: 'silent', recovered: 0 },
  ])('replays the 71-member $scenario scenario at $cap slots', async ({ cap, seconds, scenario, recovered }) => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    if (cap === 4) adapter.BOOK_RECOVERY_SLOTS = cap;
    expect(adapter.getBookIntegrityCounters().recovery.slotLimit).toBe(cap);
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    const updatedPrecision = { price: 2, qty: 8 };
    adapter.precisionReader = () => new Promise((resolve) => setTimeout(() => resolve(updatedPrecision), 39_999));
    const members = Array.from({ length: 71 }, (_, index) => `PAIR${index}/USD`);
    const frames: number[] = [];
    adapter.ws.send = (text: string) => {
      const { method, params } = JSON.parse(text);
      if (params?.channel !== 'book') return;
      frames.push(performance.now());
      if (method !== 'subscribe' || scenario === 'silent') return;
      const member = params.symbol[0];
      const group = scenario === 'mixed' ? members.indexOf(member) % 3 : 0;
      if (group === 2) return;
      const crc = crcOf(BIDS, ASKS, group === 1 ? updatedPrecision : PREC);
      setTimeout(() => snapshot(adapter, BIDS, ASKS, crc, member, new Date().toISOString()), 1_000);
    };
    for (const member of members) {
      adapter.symbolPrecision.set(member, PREC);
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), member);
      badDelta(adapter, member);
    }

    // Precision must return before its 40 s deadline. Allow one millisecond per
    // corrected member between this runtime replay and the boundary-time model.
    const tolerance = scenario === 'mixed' ? 24 : 1;
    await vi.advanceTimersByTimeAsync(seconds * 1_000 - tolerance);
    expect(adapter.getBookIntegrityCounters().recovery.active).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(tolerance);
    expect(frames).toHaveLength(members.length * (scenario === 'fast' ? 2 : 3));
    expect(frames.slice(1).every((at, index) => at - frames[index] >= 500)).toBe(true);
    const outcomes: Record<string, number> = {};
    if (recovered > 0) outcomes.snapshot_verified = recovered;
    if (recovered < members.length) outcomes.resync_no_snapshot_within_30s = members.length - recovered;
    expect(adapter.getBookIntegrityCounters().recovery).toMatchObject({
      queued: 0, active: 0, peakActive: cap, admissions: members.length,
      frameAttempts: frames.length, outcomes,
    });
  });

  it.each([2, 4])('admits at most %i members and paces their ready frames in member order', (cap) => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    adapter.BOOK_RECOVERY_SLOTS = cap;
    const frames: Array<{ at: number; method: string; member: string }> = [];
    adapter.ws.send = (text: string) => {
      const message = JSON.parse(text);
      if (message.params?.channel === 'book') {
        frames.push({ at: performance.now(), method: message.method, member: message.params.symbol[0] });
      }
    };

    for (const pair of pairs) {
      adapter.symbolPrecision.set(pair, PREC);
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), pair);
      badDelta(adapter, pair);
      expect(adapter.getBookForFill(pair)).toBeNull();
    }

    vi.advanceTimersByTime(cap * 1_000);
    expect(frames).toEqual(pairs.slice(0, cap).flatMap((member, index) => [
      { at: index * 1_000, method: 'unsubscribe', member },
      { at: index * 1_000 + 500, method: 'subscribe', member },
    ]));
    expect(adapter.bookResyncInFlight.get(pairs[cap]).phase).toBe('queued');
    expect(adapter.bookResyncInFlight.get(pairs[cap]).timer).toBeNull();
    expect(adapter.getBookIntegrityCounters().recovery).toMatchObject({
      queued: pairs.length - cap, active: cap, peakActive: cap, admissions: cap, frameAttempts: cap * 2,
    });

    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
    expect(adapter.getBookIntegrityCounters().recovery.outcomes).toEqual({ snapshot_verified: 1 });
    vi.advanceTimersByTime(500);
    expect(frames.slice(-2)).toEqual([
      { at: cap * 1_000, method: 'unsubscribe', member: pairs[cap] },
      { at: cap * 1_000 + 500, method: 'subscribe', member: pairs[cap] },
    ]);
  });

  it('holds a repeat mismatch immediately and paces its cancellation when both recovery slots are occupied', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(500);
    snapshot(adapter);

    for (const pair of pairs.slice(1, 3)) {
      adapter.symbolPrecision.set(pair, PREC);
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), pair);
      badDelta(adapter, pair);
    }
    badDelta(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(adapter.bookResyncInFlight.size).toBe(2);
    expect(bookMsgs(sent, 'unsubscribe').filter((m) => m.params.symbol.includes(SYM))).toHaveLength(1);

    vi.advanceTimersByTime(2_500);
    expect(bookMsgs(sent, 'unsubscribe').filter((m) => m.params.symbol.includes(SYM))).toHaveLength(2);
    expect(bookMsgs(sent, 'subscribe').filter((m) => m.params.symbol.includes(SYM))).toHaveLength(1);
    expect(adapter.bookResyncInFlight.size).toBe(2);
  });

  it('admits the oldest waiting episode when a slot opens', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    for (const pair of pairs.slice(0, 2)) {
      adapter.symbolPrecision.set(pair, PREC);
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), pair);
      badDelta(adapter, pair);
    }
    const newer = pairs[2];
    const older = pairs[3];
    adapter.bookTrust.set(newer, { state: 'untrusted', episodeStartIso: '2026-12-18T12:00:02.000Z', recheck: null });
    adapter.bookTrust.set(older, { state: 'untrusted', episodeStartIso: '2026-12-18T12:00:01.000Z', recheck: null });
    for (const pair of [newer, older]) {
      expect(await adapter.requestBookRecheck(pair, 'cc-b')).toMatchObject({ accepted: true, reason: 'book_recheck_queued' });
    }
    await vi.advanceTimersByTimeAsync(2_000);
    snapshot(adapter);
    await flush();
    expect(bookMsgs(sent, 'subscribe').map((frame) => frame.params.symbol)).toEqual([[SYM], [pairs[1]], [older]]);
    expect(adapter.bookResyncInFlight.get(newer).phase).toBe('queued');
  });

  it('records mapping refusal and a failed send without starting a response clock', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    adapter.normalToKrakenSymbol = () => null;
    badDelta(adapter);
    expect(adapter.bookTrust.get(SYM).reason).toBe('resync_mapping_refused');
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    expect(sent).toHaveLength(0);

    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    adapter.ws.send = (text: string) => {
      const frame = JSON.parse(text);
      if (frame.method === 'subscribe') throw new Error('test socket send failure');
      sent.push(frame);
    };
    adapter.requestBookResync(SYM, 'unsub_then_sub');
    expect(bookMsgs(sent, 'unsubscribe')).toHaveLength(1);
    vi.advanceTimersByTime(500);
    expect(adapter.bookTrust.get(SYM).reason).toBe('resync_send_failed');
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    vi.advanceTimersByTime(30_000);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
  });

  it('distinguishes a rejected subscribe from an unusable snapshot under a later reservation', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(500);
    const subscribe = bookMsgs(sent, 'subscribe')[0];
    adapter.handleV2SystemMessage({ method: 'subscribe', success: false, error: 'test refusal', req_id: subscribe.req_id });
    expect(adapter.bookSubscribeRejected.get(SYM)).toBe(1);
    expect(adapter.bookTrust.get(SYM).reason).toBe('resync_subscribe_rejected');
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    vi.advanceTimersByTime(30_000);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');

    adapter.requestBookResync(SYM, 'unsub_then_sub');
    vi.advanceTimersByTime(500);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    adapter.handleV2BookUpdate({ type: 'snapshot', data: [{ symbol: SYM, bids: BIDS, asks: ASKS }] });
    expect(adapter.getBookForFill(SYM)).toBeNull();
    vi.advanceTimersByTime(30_000);
    expect(adapter.bookTrust.get(SYM).reason).toBe('resync_snapshot_unverifiable_within_30s');
  });

  it('holds a checksum-matching one-sided snapshot until both sides are available', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(500);
    snapshot(adapter, BIDS, [], crcOf(BIDS, []));
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    expect(adapter.getBookForFill(SYM)).toBeNull();
    snapshot(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
  });

  it('requires a new socket after an unanswered handoff even if a matching snapshot arrives late', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(30_500);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.getBookIntegrityCounters()).toMatchObject({
      recovery: { outcomes: { resync_no_snapshot_within_30s: 1 } },
      bySymbol: [{ symbol: SYM, recoveryNeedsNewSocket: true }],
    });
    expect(await adapter.requestBookRecheck(SYM, 'cc-b')).toMatchObject({
      accepted: false, reason: 'recheck_requires_fresh_socket',
    });
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(h.resolveByKey).not.toHaveBeenCalled();

    adapter.handleClose(1000, 'replacement');
    adapter.ws = { readyState: 1, send: (text: string) => sent.push(JSON.parse(text)) };
    adapter.isConnected = true;
    const recheck = adapter.requestBookRecheck(SYM, 'cc-b');
    await vi.advanceTimersByTimeAsync(500);
    expect(await recheck).toMatchObject({ accepted: true });
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
    await flush();
    expect(h.resolveByKey).toHaveBeenCalledTimes(1);
  });

  it('reserves an operator attempt before precision and discards a late result on socket replacement', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.bookTrust.set(SYM, { state: 'untrusted', episodeStartIso: 'episode', recheck: null });
    let reply!: (precision: typeof PREC) => void;
    adapter.precisionReader = vi.fn(() => new Promise<typeof PREC>((resolve) => { reply = resolve; }));
    const first = adapter.requestBookRecheck(SYM, 'cc-b');
    expect(await adapter.requestBookRecheck(SYM, 'cc-a')).toMatchObject({ accepted: false, reason: 'recheck_in_flight' });
    expect(adapter.precisionReader).toHaveBeenCalledTimes(1);
    expect(adapter.bookTrust.get(SYM).recheck.by).toBe('cc-b');
    adapter.handleClose(1000, 'replacement');
    expect(await first).toMatchObject({ accepted: false, reason: 'socket_not_open' });
    const sendReplacement = vi.fn();
    adapter.ws = { readyState: 1, send: sendReplacement };
    adapter.isConnected = true;
    reply({ price: 2, qty: 6 });
    await flush();
    expect(adapter.symbolPrecision.get(SYM)).toEqual(PREC);
    expect(sent).toHaveLength(0);
    expect(sendReplacement).not.toHaveBeenCalled();

    adapter.precisionReader = vi.fn(async () => PREC);
    expect(await adapter.requestBookRecheck(SYM, 'cc-a')).toMatchObject({ accepted: true, reason: 'book_subscribe_sent' });
    expect(sendReplacement).toHaveBeenCalledTimes(1);
    expect(adapter.bookTrust.get(SYM).recheck.by).toBe('cc-a');
  });
});

describe('#1226 Step 4 — recovery follows current demand', () => {
  it.each(['keep', 'release', 'unsubscribe'] as const)('keeps recovery only when demand is retained (%s)', (action) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    snapshot(adapter);
    badDelta(adapter);
    expect(bookMsgs(sent, 'unsubscribe')).toHaveLength(1);
    if (action === 'release') expect(adapter.releaseIntentReason('crypto_spot', SYM, 'open')).toBe(true);
    if (action === 'unsubscribe') adapter.unsubscribeFromSymbols([SYM]);
    vi.advanceTimersByTime(600);
    snapshot(adapter);
    expect({ attempts: bookMsgs(sent, 'subscribe').length, readable: !!adapter.getBookForFill(SYM) })
      .toEqual(action === 'keep' ? { attempts: 1, readable: true } : { attempts: 0, readable: false });
  });

  it('refuses a late snapshot after an already handed-off recovery is cancelled and demand returns', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.subscribeToSymbols([SYM]);
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2); // Initial book and the recovery request.
    adapter.unsubscribeFromSymbols([SYM]);
    adapter.subscribeToSymbols([SYM]);
    vi.advanceTimersByTime(600);
    snapshot(adapter);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
  });

  it.each([false, true])('retires paced recovery on hard reset (ticker ACK=%s)', async (ack) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    const tickerAck = { method: 'subscribe', success: true, result: { channel: 'ticker', symbol: SYM } };
    if (ack) adapter.handleV2SystemMessage(tickerAck);
    snapshot(adapter);
    badDelta(adapter);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    adapter.clearAllSubscriptions();
    expect(adapter.getSubscriptionIntent()).toEqual({});
    await vi.advanceTimersByTimeAsync(600);
    snapshot(adapter);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    if (!ack) {
      adapter.handleV2SystemMessage(tickerAck);
      expect(adapter.getSubscriptionStats().subscribedSymbols).toBe(0);
      adapter.handleV2SystemMessage({
        method: 'subscribe', success: true, req_id: bookMsgs(sent, 'subscribe')[0].req_id,
        result: { channel: 'book', symbol: SYM, depth: 10 },
      });
      expect(adapter.getSubscriptionStats().subscribedSymbols).toBe(0);
    }
  });

  it('does not retry a rejected unACKed startup book after hard reset', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.bookFleetMode = 'verify';
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    const [first] = bookMsgs(sent, 'subscribe');
    expect(first.req_id).toEqual(expect.any(Number));
    adapter.handleV2SystemMessage({ method: 'subscribe', success: false, req_id: first.req_id, error: 'test refusal' });
    adapter.clearAllSubscriptions();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await adapter.restoreIntent('audit')).toBe(0);
    snapshot(adapter);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    expect(adapter.getBookForFill(SYM)).toBeNull();
  });

  it('retires an unACKed recovery already on the wire at hard reset', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.subscribeToSymbols([SYM]);
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    const requests = bookMsgs(sent, 'subscribe');
    expect(requests).toHaveLength(2);
    expect(adapter.bookResyncInFlight.get(SYM)?.requestId).toBe(requests[1].req_id);
    expect(adapter.getSubscriptionStats().subscribedSymbols).toBe(0);

    adapter.clearAllSubscriptions();
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    expect(adapter.bookRecoveryOutcomes.get('demand_withdrawn')).toBe(1);
    snapshot(adapter);
    vi.advanceTimersByTime(10_000);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    expect(adapter.getBookForFill(SYM)).toBeNull();
  });

  it.each([false, true])('keeps only eligible recovery during a health reconnect (hard reset=%s)', async (reset) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.subscribeToSymbols([SYM]);
    adapter.handleV2SystemMessage({ method: 'subscribe', success: true, result: { channel: 'ticker', symbol: SYM } });
    snapshot(adapter);
    badDelta(adapter);
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(true);
    adapter.ws.close = () => adapter.handleClose(1000, 'test retirement');
    adapter.scheduleReconnect = vi.fn();
    adapter.connect = vi.fn(async () => {
      adapter.ws = { readyState: 1, send: (m: string) => sent.push(JSON.parse(m)) };
      adapter.handleOpen();
    });

    await adapter.softResubscribeAll();
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(false);
    expect(adapter.getSubscriptionStats().subscribedSymbols).toBe(0);
    expect(adapter.getSubscriptionIntent()).toEqual({});
    if (reset) adapter.clearAllSubscriptions();
    await vi.advanceTimersByTimeAsync(4500);
    expect(adapter.connect).toHaveBeenCalledOnce();
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(reset ? 1 : 2);
    expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'ticker')).toHaveLength(reset ? 1 : 2);
    snapshot(adapter);
    expect(!!adapter.getBookForFill(SYM)).toBe(!reset);
  });

  it.each(['keep', 'release', 'unsubscribe'] as const)('handles a first mismatch arriving after demand changes (%s)', async (action) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
    if (action === 'release') expect(adapter.releaseIntentReason('crypto_spot', SYM, 'open')).toBe(true);
    if (action === 'unsubscribe') adapter.unsubscribeFromSymbols([SYM]);
    badDelta(adapter);
    expect(adapter.bookChecksumMismatches.get(SYM)).toBe(1);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    expect(adapter.bookResyncInFlight.has(SYM)).toBe(action === 'keep');
    vi.advanceTimersByTime(600);
    snapshot(adapter);
    expect({ attempts: bookMsgs(sent, 'subscribe').length, readable: !!adapter.getBookForFill(SYM) })
      .toEqual(action === 'keep' ? { attempts: 2, readable: true } : { attempts: 1, readable: false });
    if (action === 'unsubscribe') {
      vi.advanceTimersByTime(60_000);
      expect(adapter.getIntentReasons(SYM)).toEqual(['open']);
      expect(await adapter.restoreIntent('audit')).toBe(0);
      expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'ticker')).toHaveLength(1);
    }
  });

  it.each([false, true])('honors demand withdrawal during a deferred channel revert (release=%s)', (release) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    const frequency = { currentChannel: 'book', classification: 'normal', bookRevertTimer: null };
    adapter.tickFrequencyData.set(SYM, frequency);
    adapter.scheduleBookChannelRevert(SYM);
    expect(frequency.bookRevertTimer).not.toBeNull();
    if (release) expect(adapter.releaseIntentReason('crypto_spot', SYM, 'open')).toBe(true);

    vi.advanceTimersByTime(adapter.BOOK_REVERT_DELAY_MS);
    expect(frequency.bookRevertTimer).toBeNull();
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(release ? 1 : 2);
    expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'ticker')).toHaveLength(release ? 1 : 2);
  });

  it('resumes automatic recovery when fresh demand follows the first mismatch after withdrawal', () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    snapshot(adapter);
    expect(adapter.releaseIntentReason('crypto_spot', SYM, 'open')).toBe(true);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    expect(adapter.getBookForFill(SYM)).toBeNull();

    adapter.addIntentReason('crypto_spot', SYM, 'open');
    vi.advanceTimersByTime(600);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
  });

  it.each(['no reset', 'fresh after reset', 'reset only'] as const)('flushes current disconnected subscription demand (%s)', (scenario) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter({ connected: false });
    if (scenario !== 'no reset') {
      adapter.subscribeToSymbols([SYM]);
      expect(adapter.getSubscriptionStats().pendingSubscriptions).toBe(1);
      adapter.clearAllSubscriptions();
      expect(adapter.getSubscriptionStats().pendingSubscriptions).toBe(0);
    }
    if (scenario !== 'reset only') adapter.subscribeToSymbols([SYM]);
    const expected = scenario === 'reset only' ? 0 : 1;
    expect(adapter.getSubscriptionStats().pendingSubscriptions).toBe(expected);
    expect(sent).toHaveLength(0);

    adapter.ws = { readyState: 1, send: (m: string) => sent.push(JSON.parse(m)), close() {} };
    adapter.handleOpen();
    expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'instrument')).toHaveLength(1);
    expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'ticker')).toHaveLength(expected);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(expected);
    adapter.stop();
  });

  it.each([
    ['startup', false], ['reconnect', false], ['audit', false],
    ['startup', true], ['reconnect', true], ['audit', true],
  ] as const)('applies %s position results only in their reset generation (fresh=%s)', async (path, fresh) => {
    const { adapter, sent } = makeAdapter();
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    const initialFrames = sent.length;
    const positions = deferred<string[]>();
    const provider = vi.fn(() => positions.promise);
    adapter.setI8COpenPositionsProvider(provider);
    const read = {
      startup: () => adapter.i8cSubscribeAllOpenPositions(),
      reconnect: () => adapter.i8cResubscribeAllOpenPositions(),
      audit: () => adapter.i8cRunSubscriptionAudit(),
    };

    if (fresh) adapter.clearAllSubscriptions();
    const pending = read[path]();
    expect(provider).toHaveBeenCalledOnce();
    if (!fresh) adapter.clearAllSubscriptions();
    expect(adapter.getSubscriptionIntent()).toEqual({});
    positions.resolve([SYM]);
    const result = await pending;

    expect(adapter.getSubscriptionIntent()).toEqual(fresh ? { [SYM]: ['open'] } : {});
    const newSubscriptions = sent.slice(initialFrames).filter((m) => m.method === 'subscribe');
    expect(newSubscriptions.map((m) => m.params.channel)).toEqual(fresh ? ['ticker', 'book'] : []);
    if (path === 'startup') expect(result).toEqual({ subscribed: fresh ? [SYM] : [], count: fresh ? 1 : 0 });
  });

  it.each([false, true])('retries a rejected startup book independently of ticker ACK (ack=%s)', async (ack) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.bookFleetMode = 'verify';
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    adapter.addIntentReason('crypto_spot', SYM, 'open');
    adapter.subscribeToSymbols([SYM]);
    const [first] = bookMsgs(sent, 'subscribe');
    expect(first.req_id).toEqual(expect.any(Number));
    adapter.handleV2SystemMessage({ method: 'subscribe', success: false, req_id: first.req_id, error: 'test refusal' });
    if (ack) adapter.handleV2SystemMessage({ method: 'subscribe', success: true, result: { channel: 'ticker', symbol: SYM } });
    expect(adapter.getBookForFill(SYM)).toBeNull();
    await vi.advanceTimersByTimeAsync(10_000);
    await adapter.restoreIntent('audit');
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(2);
    expect(sent.filter((m) => m.method === 'subscribe' && m.params.channel === 'ticker')).toHaveLength(ack ? 1 : 2);
    snapshot(adapter);
    expect(adapter.getBookForFill(SYM)).not.toBeNull();
  });
});

describe('#1226 — the ticker handler accounts for a held book', () => {
  beforeEach(__resetBookTickerForTest);
  afterEach(__resetBookTickerForTest);

  it('counts an eligible held book and leaves the next record-only fire at the original threshold', () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    vi.spyOn(krakenAssetPairsService, 'isReady').mockReturnValue(true);
    vi.spyOn(krakenAssetPairsService, 'resolveByInternal').mockReturnValue({ tickSize: '0.1' } as AutoMappingEntry);
    const ticker = (bid: number, ask: number) =>
      adapter.handleV2TickerUpdate({ type: 'update', data: [{ symbol: SYM, bid, ask }] });

    ticker(100.2, 101.2); // No book to compare.
    snapshot(adapter);
    ticker(100.2, 101.2);
    ticker(100.2, 101.2);
    expect(getBookTickerDisagreementStats().counts).toMatchObject({ aligned: 2, disagree: 2, trustExcluded: 0 });

    badDelta(adapter);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    ticker(100, 101);
    ticker(100.2, 101.2);
    expect(getBookTickerDisagreementStats().counts).toMatchObject({ aligned: 2, disagree: 2, trustExcluded: 2, fires: 0 });

    vi.advanceTimersByTime(500);
    snapshot(adapter);
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    ticker(100.2, 101.2);
    ticker(100.2, 101.2);
    expect(getBookTickerDisagreementStats()).toMatchObject({
      counts: { aligned: 4, disagree: 4, trustExcluded: 2, fires: 1 }, firesBySymbol: { [SYM]: 1 },
    });
    expect(h.addAlert).not.toHaveBeenCalled();
  });
});

describe('#1226 — bounded operator re-check roster', () => {
  const episode = '2026-12-20T08:30:00.000Z';

  function member(adapter: any, symbol: string, fleetMemberId: string) {
    const record = { state: 'untrusted', episodeStartIso: episode, fleetMemberId, recheck: null };
    adapter.bookTrust.set(symbol, record);
    adapter.symbolPrecision.set(symbol, PREC);
    return record;
  }

  function mapPairs(pairs: Record<string, string>) {
    return vi.spyOn(krakenAssetPairsService, 'resolveAny').mockImplementation((symbol) => {
      const key = pairs[symbol];
      if (!key) return undefined;
      return { internalSymbol: symbol, krakenPairKey: key, krakenWsPair: symbol, isSpot: symbol !== 'AAPLX/USD', isHalted: false } as
        ReturnType<typeof krakenAssetPairsService.resolveAny>;
    });
  }

  it('coalesces a single alias with bulk, keeps two slots, and advances the rest of the frozen roster', async () => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    mapPairs({ 'BTC/USD': 'XXBTZUSD', 'ETH/USD': 'XETHZUSD', [SYM]: 'SOLUSD', 'AAPLX/USD': 'AAPLXUSD' });
    member(adapter, SYM, 'sol');
    member(adapter, 'ETH/USD', 'eth');
    member(adapter, 'BTC/USD', 'btc');
    member(adapter, 'AAPLX/USD', 'xstock');
    adapter.bookTrust.set('MISSING/USD', { state: 'suspect', startupVerification: true });
    let unblock!: (precision: typeof PREC) => void;
    adapter.precisionReader = vi.fn((symbol: string) => symbol === 'BTC/USD'
      ? new Promise<typeof PREC>((resolve) => { unblock = resolve; }) : Promise.resolve(PREC));

    const single = adapter.requestBookRecheck('XBT/USD', 'cc-a', 'account-a');
    const bulk = await adapter.requestBookFleetRecheck('account-b', 'cc-b');
    expect(bulk).toEqual([
      expect.objectContaining({ symbol: 'BTC/USD', memberId: 'btc', status: 'refused', reason: 'recheck_in_flight' }),
      expect.objectContaining({ symbol: 'ETH/USD', memberId: 'eth', status: 'accepted', requestId: expect.any(String) }),
      expect.objectContaining({ symbol: SYM, memberId: 'sol', status: 'queued', requestId: expect.any(String) }),
    ]);
    expect(adapter.precisionReader.mock.calls).toEqual([['BTC/USD'], ['ETH/USD']]);
    expect(bookMsgs(sent, 'subscribe').map((frame) => frame.params.symbol)).toEqual([['ETH/USD']]);
    expect(adapter.getBookIntegrityCounters().recovery).toMatchObject({ active: 2, queued: 1, peakActive: 2 });
    expect(await adapter.requestBookRecheck('ETHUSD', 'cc-a', 'account-a')).toMatchObject({
      accepted: false, reason: 'recheck_in_flight',
    });
    snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), 'ETH/USD');
    await vi.advanceTimersByTimeAsync(500);
    unblock(PREC);
    await vi.advanceTimersByTimeAsync(500);
    expect(await single).toMatchObject({ accepted: true });
    snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS), 'BTC/USD');
    snapshot(adapter);
    expect(adapter.precisionReader.mock.calls).toEqual([['BTC/USD'], ['ETH/USD'], [SYM]]);
    expect(bookMsgs(sent, 'subscribe').map((frame) => frame.params.symbol)).toEqual([['ETH/USD'], [SYM], ['BTC/USD']]);
    const recorded = adapter.getBookIntegrityCounters(true).bySymbol;
    expect(recorded.find((row: any) => row.symbol === 'BTC/USD').lastOperatorRecheck).toMatchObject({
      accountId: 'account-a', by: 'cc-a', outcome: 'snapshot_verified', memberId: 'btc',
    });
    expect(recorded.find((row: any) => row.symbol === 'ETH/USD').lastOperatorRecheck).toMatchObject({
      requestId: bulk[1].requestId, accountId: 'account-b', by: 'cc-b', outcome: 'snapshot_verified',
    });
    expect(adapter.getBookIntegrityCounters().bySymbol.every((row: any) => !row.lastOperatorRecheck)).toBe(true);
  });

  it('skips a recovered or replaced occurrence and a changed mapping after the roster freezes', async () => {
    const { adapter, sent } = makeAdapter();
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    const pairs = { 'ADA/USD': 'ADAUSD', 'ETH/USD': 'XETHZUSD', [SYM]: 'SOLUSD', 'XRP/USD': 'XXRPZUSD', 'DOT/USD': 'DOTUSD' };
    mapPairs(pairs);
    member(adapter, 'ADA/USD', 'ada');
    const replaced = member(adapter, 'ETH/USD', 'eth');
    const recovered = member(adapter, SYM, 'sol');
    member(adapter, 'XRP/USD', 'xrp');
    adapter.precisionReader = vi.fn(async () => {
      replaced.fleetMemberId = 'new-eth-same-episode';
      recovered.state = 'trusted';
      pairs['XRP/USD'] = 'replacement-key';
      member(adapter, 'DOT/USD', 'new-dot');
      return PREC;
    });

    const result = await adapter.requestBookFleetRecheck('account-b', 'cc-b');
    expect(result.map(({ symbol, memberId, status, reason }: any) => ({ symbol, memberId, status, reason }))).toEqual([
      { symbol: 'ADA/USD', memberId: 'ada', status: 'accepted', reason: 'book_subscribe_sent' },
      { symbol: 'ETH/USD', memberId: 'eth', status: 'refused', reason: 'recheck_superseded' },
      { symbol: SYM, memberId: 'sol', status: 'refused', reason: 'book_not_untrusted' },
      { symbol: 'XRP/USD', memberId: 'xrp', status: 'refused', reason: 'resync_mapping_refused' },
    ]);
    expect(adapter.precisionReader.mock.calls).toEqual([['ADA/USD']]);
    expect(bookMsgs(sent, 'subscribe').map((frame) => frame.params.symbol)).toEqual([['ADA/USD']]);
    adapter.handleClose(1000, 'test end');
  });

  it('rejects a mapping changed during precision and leaves the book unavailable', async () => {
    const { adapter, sent } = makeAdapter();
    const pairs = { [SYM]: 'SOLUSD' };
    mapPairs(pairs);
    member(adapter, SYM, 'sol');
    adapter.precisionReader = vi.fn(async () => {
      pairs[SYM] = 'replacement-key';
      return { price: 2, qty: 6 };
    });
    expect(await adapter.requestBookFleetRecheck('account-b', 'cc-b')).toEqual([
      expect.objectContaining({ symbol: SYM, memberId: 'sol', status: 'refused', reason: 'resync_mapping_refused' }),
    ]);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(adapter.symbolPrecision.get(SYM)).toEqual(PREC);
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(0);
    expect(adapter.getBookIntegrityCounters(true).bySymbol.find((row: any) => row.symbol === SYM).lastOperatorRecheck)
      .toMatchObject({ memberId: 'sol', accountId: 'account-b', outcome: 'resync_mapping_refused' });
  });

  it.each([false, true])('settles single re-check only for the pair captured before handoff (rekey=%s)', async (rekey) => {
    const { adapter, sent } = makeAdapter();
    const pairs = { [SYM]: 'SOLUSD' };
    mapPairs(pairs);
    member(adapter, SYM, 'sol');
    expect(await adapter.requestBookRecheck(SYM, 'cc-b', 'account-b')).toMatchObject({ accepted: true });
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    if (rekey) pairs[SYM] = 'replacement-key';
    snapshot(adapter);
    expect(adapter.getBookIntegrityCounters(true).bySymbol.find((row: any) => row.symbol === SYM).lastOperatorRecheck)
      .toMatchObject({ memberId: 'sol', accountId: 'account-b', outcome: rekey ? 'resync_mapping_refused' : 'snapshot_verified' });
    expect(!!adapter.getBookForFill(SYM)).toBe(!rekey);
    await vi.dynamicImportSettled();
  });

  it('returns an empty roster and refuses an eligible member on a closed socket without reading precision', async () => {
    const { adapter } = makeAdapter({ connected: false });
    mapPairs({ [SYM]: 'SOLUSD' });
    expect(await adapter.requestBookFleetRecheck('account-b', 'cc-b')).toEqual([]);
    member(adapter, SYM, 'sol');
    expect(await adapter.requestBookFleetRecheck('account-b', 'cc-b')).toEqual([
      expect.objectContaining({ symbol: SYM, memberId: 'sol', status: 'refused', reason: 'socket_not_open' }),
    ]);
    expect(adapter.precisionReader).not.toHaveBeenCalled();
  });

  it.each([
    ['silence', 'resync_no_snapshot_within_30s'],
    ['unusable snapshot', 'resync_snapshot_unverifiable_within_30s'],
    ['shutdown fence', 'shutdown_fenced'],
  ] as const)('records the distinct terminal outcome for %s', async (caseName, outcome) => {
    vi.useFakeTimers();
    const { adapter, sent } = makeAdapter();
    mapPairs({ [SYM]: 'SOLUSD' });
    member(adapter, SYM, 'sol');
    const [row] = await adapter.requestBookFleetRecheck('account-b', 'cc-b');
    expect(row).toMatchObject({ status: 'accepted', requestId: expect.any(String) });
    expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
    if (caseName === 'unusable snapshot') adapter.handleV2BookUpdate({ type: 'snapshot', data: [{ symbol: SYM, bids: BIDS, asks: ASKS }] });
    if (caseName === 'shutdown fence') {
      adapter.fenceBookFleetShutdown();
      expect(await adapter.drainBookFleetShutdown(Date.now() + 1_000)).toMatchObject({ held: 1, inFlight: 1 });
    } else await vi.advanceTimersByTimeAsync(30_000);
    expect(adapter.getBookForFill(SYM)).toBeNull();
    expect(adapter.getBookIntegrityCounters(true).bySymbol.find((entry: any) => entry.symbol === SYM).lastOperatorRecheck)
      .toMatchObject({ requestId: row.requestId, accountId: 'account-b', by: 'cc-b', outcome });
    adapter.handleClose(1000, 'test end');
    expect(adapter.getBookIntegrityCounters(true).bySymbol.find((entry: any) => entry.symbol === SYM).lastOperatorRecheck.outcome)
      .toBe(outcome);
  });
});

describe('#1226 — ordinary start with real boot custody', () => {
  it.each([
    ['SIGTERM', true],
    ['SIGINT', false],
  ] as const)('runs the index signal owner and waits for archive handoff (%s, suspect=%s)', async (signal, suspect) => {
    const root = await mkdtemp(join(tmpdir(), 'dt-kraken-signal-owner-'));
    const ledger = join(root, 'system-alerts.jsonl');
    h.alertFile = ledger;
    const custody = `${ledger}.book-trust-fleet.json`;
    const handoff = join(root, 'handoff.json');
    const { adapter } = makeAdapter({ connected: false });
    adapter.bookFleetMode = 'closed';
    adapter.connect = vi.fn(async () => {
      adapter.ws = { readyState: 1, send: vi.fn(), close: vi.fn() };
      adapter.isConnected = true;
    });
    try {
      await adapter.start();
      expect(adapter.bookFleetOwner?.ledger).toBe(ledger);
      expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({ clean: false, bootId: adapter.bookFleetOwner.bootId });
      adapter.subscribeToSymbols([SYM]);
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).not.toBeNull();
      if (suspect) badDelta(adapter);
      expect(!!adapter.getBookForFill(SYM)).toBe(!suspect);

      const { promise: archiveEntered, resolve: enterArchive } = deferred<void>();
      const { promise: archiveRelease, resolve: releaseArchive } = deferred<void>();
      const { promise: exited, resolve: exit } = deferred<number>();
      const processFixture = Object.assign(new EventEmitter(), { exit: vi.fn(exit) });
      const fence = vi.spyOn(adapter, 'fenceBookFleetShutdown');
      const drain = vi.spyOn(adapter, 'drainBookFleetShutdown');
      const seal = vi.spyOn(adapter, 'finishBookFleetShutdown');
      const stopFixture = { stop() {} };
      h.persistArchiveHandoff = async (state) => {
        enterArchive();
        await archiveRelease;
        await writeFile(handoff, JSON.stringify(state));
      };
      const dependencies = new Map<string, object>([
        ['./exchanges/kraken/kraken-websocket-adapter.js', { krakenWebSocketAdapter: adapter }],
        ['./utils/operation-queue.js', { async shutdownAllQueues() {} }],
        ['./services/rtb-refresh-service.js', { rtbRefreshService: stopFixture }],
        ['./services/central-clock.js', { centralClock: stopFixture }],
        ['./services/price-cache.js', { priceCache: { shutdown() {} } }],
        ['./services/system-health.js', { systemHealth: stopFixture }],
        ['./services/data-aggregator.js', { dataAggregator: { async shutdown() {} } }],
        ['./services/trade-safety.js', { persistTrailingStates() {} }],
        ['./asset_classes/xstock_spot/book-state-ring-store.js', { async flushRingSnapshotOnShutdown() {} }],
      ]);
      const load = async (path: string) => {
        if (path === './services/passive-archive/ohlc-batch-writer.js') {
          return import('../../services/passive-archive/ohlc-batch-writer.js');
        }
        if (path === './services/passive-archive/xstock-bar-availability.js') {
          return import('../../services/passive-archive/xstock-bar-availability.js');
        }
        const fixture = dependencies.get(path);
        if (!fixture) throw new Error(`Unexpected signal-owner import: ${path}`);
        return fixture;
      };

      // Bind the actual owner and signal registrations without starting the app's unrelated workers.
      const ast = ts.createSourceFile('server/index.ts', await readFile('server/index.ts', 'utf8'), ts.ScriptTarget.Latest, true);
      const ownerBlocks: ts.Block[] = [];
      function findOwner(node: ts.Node) {
        if (ts.isBlock(node) && node.statements.some((s) => ts.isVariableStatement(s)
          && s.declarationList.declarations.some((d) => d.name.getText(ast) === 'shutdownHandler'))) ownerBlocks.push(node);
        ts.forEachChild(node, findOwner);
      }
      findOwner(ast);
      expect(ownerBlocks).toHaveLength(1);
      const statements = ownerBlocks[0].statements.filter((s) => {
        if (ts.isVariableStatement(s)) {
          return s.declarationList.declarations.some((d) => ['shutdownStarted', 'shutdownHandler'].includes(d.name.getText(ast)));
        }
        return ts.isExpressionStatement(s) && ts.isCallExpression(s.expression)
          && s.expression.expression.getText(ast) === 'process.on'
          && ["'SIGTERM'", "'SIGINT'"].includes(s.expression.arguments[0]?.getText(ast));
      });
      expect(statements).toHaveLength(4);
      const bindImports: ts.TransformerFactory<ts.SourceFile> = (context) => {
        const visit: ts.Visitor = (node) => {
          if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
            return context.factory.updateCallExpression(
              node, context.factory.createIdentifier('load'), node.typeArguments, node.arguments,
            );
          }
          return ts.visitEachChild(node, visit, context);
        };
        return (source) => ts.visitEachChild(source, visit, context);
      };
      const { outputText } = ts.transpileModule(statements.map((s) => s.getText(ast)).join('\n'), {
        compilerOptions: { target: ts.ScriptTarget.ES2022 },
        transformers: { before: [bindImports] },
      });
      const server = { close: vi.fn() };
      new Function('process', 'server', 'miniBookIntegrityMonitor', 'load', outputText)(processFixture, server, stopFixture, load);

      expect(processFixture.emit(signal)).toBe(true);
      await Promise.race([archiveEntered, exited.then(() => { throw new Error('signal owner exited before archive handoff'); })]);
      try {
        expect(server.close).toHaveBeenCalledOnce();
        expect(fence).toHaveBeenCalledOnce();
        expect(processFixture.emit(signal === 'SIGTERM' ? 'SIGINT' : 'SIGTERM')).toBe(true);
        expect(server.close).toHaveBeenCalledOnce();
        snapshot(adapter);
        expect(adapter.getBookForFill(SYM)).toBeNull();
        expect(drain).not.toHaveBeenCalled();
        expect(seal).not.toHaveBeenCalled();
        expect(processFixture.exit).not.toHaveBeenCalled();
        await expect(readFile(handoff)).rejects.toMatchObject({ code: 'ENOENT' });
      } finally {
        releaseArchive();
        await exited;
      }
      expect(await exited).toBe(0);
      expect(processFixture.exit).toHaveBeenCalledOnce();
      expect(JSON.parse(await readFile(handoff, 'utf8'))).toMatchObject({
        acceptedInputFrames: 0, remainingBufferRows: 0, pendingFlush: false, inFlight: false,
      });
      expect(drain).toHaveBeenCalledOnce();
      expect(seal).toHaveBeenCalledOnce();
      expect(await drain.mock.results[0].value).toEqual({
        held: suspect ? 1 : 0, unknown: 0, inFlight: suspect ? 1 : 0, pendingWrite: false,
      });
      expect(await seal.mock.results[0].value).toBe(!suspect);
      expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({
        clean: !suspect, holds: suspect ? [expect.objectContaining({ symbol: SYM, state: 'suspect' })] : [],
      });
    } finally {
      adapter.stop();
      h.alertFile = undefined;
      h.persistArchiveHandoff = undefined;
      for (const file of await readdir(root)) await unlink(join(root, file));
      await rmdir(root);
    }
  });

  it('holds a new book until verification, then carries a mismatch through the next boot', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dt-kraken-book-boot-'));
    h.alertFile = join(root, 'system-alerts.jsonl');
    const custody = `${h.alertFile}.book-trust-fleet.json`;
    const state = async () => JSON.parse(await readFile(custody, 'utf8'));
    const makeBootAdapter = () => {
      const { adapter, sent } = makeAdapter({ connected: false });
      adapter.bookFleetMode = 'closed';
      adapter.normalToKrakenSymbol = (symbol: string) => symbol;
      adapter.connect = vi.fn(async () => {
        expect(await state()).toMatchObject({ clean: false, bootId: adapter.bookFleetOwner.bootId });
        adapter.ws = { readyState: 1, send: (frame: string) => sent.push(JSON.parse(frame)) };
        adapter.isConnected = true;
      });
      return { adapter, sent };
    };
    try {
      const { adapter, sent } = makeBootAdapter();
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).toBeNull();
      await adapter.start();
      expect(adapter.connect).toHaveBeenCalledTimes(1);
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).toBeNull();

      adapter.subscribeToSymbols([SYM, SYM]);
      expect(sent.filter((frame) => frame.params?.channel === 'ticker')).toHaveLength(1);
      expect(bookMsgs(sent, 'subscribe')).toHaveLength(1);
      adapter.handleV2BookUpdate({ type: 'snapshot', data: [{ symbol: SYM, bids: BIDS, asks: ASKS }] });
      expect(adapter.getBookForFill(SYM)).toBeNull();
      snapshot(adapter, BIDS, ASKS, crcOf(BIDS, ASKS) ^ 1);
      expect(adapter.getBookForFill(SYM)).toBeNull();
      adapter.symbolPrecision.delete(SYM);
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).toBeNull();
      adapter.symbolPrecision.set(SYM, PREC);
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).not.toBeNull();
      expect(h.addAlert).not.toHaveBeenCalled();

      badDelta(adapter);
      expect(adapter.getBookForFill(SYM)).toBeNull();
      adapter.fenceBookFleetShutdown();
      snapshot(adapter);
      expect(adapter.getBookForFill(SYM)).toBeNull();
      expect(await adapter.drainBookFleetShutdown(Date.now() + 1_000)).toEqual({
        held: 1, unknown: 0, inFlight: 1, pendingWrite: false,
      });
      expect(await adapter.finishBookFleetShutdown(Date.now() + 1_000)).toBe(false);
      expect(await state()).toMatchObject({ clean: false, holds: [{ symbol: SYM, state: 'suspect' }] });
      adapter.handleClose(1000, 'test shutdown before clean receipt');

      const replacement = makeBootAdapter().adapter;
      await replacement.start();
      expect(await state()).toMatchObject({ clean: false, holds: [{ symbol: SYM, state: 'suspect' }] });
      snapshot(replacement);
      expect(replacement.getBookForFill(SYM)).toBeNull();
      expect(replacement.getBookTrustState(SYM)).toBe('suspect');
      replacement.handleClose(1000, 'test end');
    } finally {
      h.alertFile = undefined;
      for (const file of await readdir(root)) await unlink(join(root, file));
      await rmdir(root);
    }
  });

  it('lets the next boot use normal book admission after a verified drain and clean receipt', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dt-kraken-clean-boot-'));
    h.alertFile = join(root, 'system-alerts.jsonl');
    const open = async () => {
      const { adapter, sent } = makeAdapter({ connected: false });
      adapter.bookFleetMode = 'closed';
      adapter.normalToKrakenSymbol = (symbol: string) => symbol;
      adapter.connect = vi.fn(async () => {
        adapter.ws = { readyState: 1, send: (frame: string) => sent.push(JSON.parse(frame)), close: vi.fn() };
        adapter.isConnected = true;
      });
      await adapter.start();
      return adapter;
    };
    try {
      const active = await open();
      expect(active.getBookTrustState(SYM)).toBe('suspect');
      active.subscribeToSymbols([SYM]);
      snapshot(active);
      expect(active.getBookForFill(SYM)).not.toBeNull();
      const deadline = Date.now() + 2_000;
      active.fenceBookFleetShutdown();
      expect(await active.drainBookFleetShutdown(deadline)).toEqual({ held: 0, unknown: 0, inFlight: 0, pendingWrite: false });
      const { close } = active.ws;
      active.stop();
      expect(close).toHaveBeenCalledOnce();
      expect(await active.finishBookFleetShutdown(deadline)).toBe(true);

      const replacement = await open();
      expect(replacement.getBookTrustState(SYM)).toBe('trusted');
      const custody = JSON.parse(await readFile(`${h.alertFile}.book-trust-fleet.json`, 'utf8'));
      expect(custody).toMatchObject({ clean: false, bootId: replacement.bookFleetOwner.bootId });
      replacement.handleClose(1000, 'test end');
    } finally {
      h.alertFile = undefined;
      for (const file of await readdir(root)) await unlink(join(root, file));
      await rmdir(root);
    }
  });

  it('returns at the shutdown deadline with unfinished custody marked pending', async () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    let finishWrite!: () => void;
    adapter.bookFleetHoldVersion = 1;
    adapter.bookFleetHoldWriter = new Promise<void>((resolve) => { finishWrite = resolve; });
    adapter.fenceBookFleetShutdown();

    const inspection = adapter.drainBookFleetShutdown(Date.now() + 500);
    await vi.advanceTimersByTimeAsync(500);
    expect(await inspection).toEqual({ held: 0, unknown: 0, inFlight: 0, pendingWrite: true });
    finishWrite();
  });

  it('keeps unverified demand in the shutdown inventory after subscription cleanup', async () => {
    const { adapter, sent } = makeAdapter();
    adapter.bookFleetMode = 'verify';
    adapter.normalToKrakenSymbol = (symbol: string) => symbol === SYM ? symbol : null;
    adapter.addIntentReason('crypto_spot', SYM, 'test');
    adapter.subscribeToSymbols([SYM, 'NO_MAPPING/USD']);
    const alreadySent = sent.length;
    expect(alreadySent).toBeGreaterThan(0);

    adapter.fenceBookFleetShutdown();
    adapter.subscribeToSymbols([SYM]);
    expect(sent).toHaveLength(alreadySent);
    adapter.releaseIntentReason('crypto_spot', SYM, 'test');
    adapter.subscriptionRequests.clear();
    adapter.fenceBookFleetShutdown();

    expect(await adapter.drainBookFleetShutdown(Date.now() + 1_000)).toMatchObject({ held: 1, unknown: 1 });
    adapter.handleClose(1000, 'test end');

    const settled = makeAdapter().adapter;
    settled.normalToKrakenSymbol = (symbol: string) => symbol;
    settled.subscribeToSymbols([SYM]);
    settled.fenceBookFleetShutdown();
    expect(await settled.drainBookFleetShutdown(Date.now() + 1_000)).toMatchObject({ held: 0, unknown: 0 });
    settled.handleClose(1000, 'test end');
  });

  it('refuses late intent and an already-pending position lookup after the fleet shutdown fence', async () => {
    const { adapter, sent } = makeAdapter();
    adapter.bookFleetMode = 'verify';
    adapter.normalToKrakenSymbol = (symbol: string) => symbol;
    adapter.addIntentReason('crypto_spot', SYM, 'test');
    adapter.replaceIntentReasonSet('crypto_spot', 'ready', ['ETH/USD']);
    const originalIntent = { [SYM]: ['test'], 'ETH/USD': ['ready'] };
    expect(adapter.getSubscriptionIntent()).toEqual(originalIntent);

    let providePositions!: (symbols: string[]) => void;
    adapter.setI8COpenPositionsProvider(() => new Promise<string[]>((resolve) => { providePositions = resolve; }));
    const lateLookup = adapter.i8cSubscribeAllOpenPositions();
    adapter.fenceBookFleetShutdown();
    adapter.addIntentReason('crypto_spot', 'ADA/USD', 'test');
    adapter.replaceIntentReasonSet('crypto_spot', 'ready', ['DOT/USD']);
    providePositions(['LTC/USD']);
    const result = await lateLookup;

    expect(adapter.getSubscriptionIntent()).toEqual(originalIntent);
    expect(result).toEqual({ subscribed: [], count: 0 });
    expect(sent).toHaveLength(0);
    expect(await adapter.drainBookFleetShutdown(Date.now() + 1_000)).toMatchObject({ held: 0, unknown: 2 });
  });

  it('settles the exact confirmed member after a restart through the ordinary re-check path', async () => {
    vi.useFakeTimers();
    const root = await mkdtemp(join(tmpdir(), 'dt-kraken-fleet-events-'));
    h.alertFile = join(root, 'system-alerts.jsonl');
    const adapters: KrakenWebSocketAdapter[] = [];
    const readCustody = async () => JSON.parse(await readFile(`${h.alertFile}.book-trust-fleet.json`, 'utf8'));
    const start = async () => {
      const { adapter, sent } = makeAdapter({ connected: false });
      adapters.push(adapter);
      adapter.bookFleetMode = 'closed';
      adapter.normalToKrakenSymbol = (symbol: string) => symbol;
      adapter.connect = vi.fn(async () => {
        adapter.ws = { readyState: 1, send: (frame: string) => sent.push(JSON.parse(frame)) };
        adapter.isConnected = true;
      });
      await adapter.start();
      return adapter;
    };
    const settleWrites = async (adapter: any) => {
      while (adapter.bookFleetHoldWriter) await adapter.bookFleetHoldWriter;
      expect(adapter.bookFleetHoldVersion).toBe(adapter.bookFleetSavedVersion);
    };
    try {
      const first = await start();
      first.subscribeToSymbols([SYM]);
      snapshot(first);
      badDelta(first);
      await vi.advanceTimersByTimeAsync(1_000);
      snapshot(first);
      expect(first.getBookTrustState(SYM)).toBe('trusted');
      badDelta(first);
      expect(first.getBookTrustState(SYM)).toBe('untrusted');
      await settleWrites(first);
      const before = (await readCustody()).fleet;
      expect(before.members).toEqual([{
        confirmation: expect.objectContaining({ symbol: SYM, reason: 'second_desync_within_60s_of_restore' }),
        recovery: null,
      }]);
      expect(h.addAlert).not.toHaveBeenCalled();
      first.fenceBookFleetShutdown();
      first.handleClose(1000, 'test replaced process');

      const replacement = await start();
      snapshot(replacement);
      expect(replacement.getBookForFill(SYM)).toBeNull();
      vi.spyOn(krakenAssetPairsService, 'resolveAny').mockReturnValue({
        internalSymbol: SYM, krakenPairKey: 'SOLUSD', krakenWsPair: SYM, isSpot: true, isHalted: false,
      } as ReturnType<typeof krakenAssetPairsService.resolveAny>);
      const bulk = replacement.requestBookFleetRecheck('account-fleet', 'cc-a');
      await vi.advanceTimersByTimeAsync(500);
      const [admission] = await bulk;
      expect(admission).toMatchObject({ symbol: SYM, memberId: before.members[0].confirmation.id, accepted: true });
      snapshot(replacement, BIDS, ASKS, crcOf(BIDS, ASKS) ^ 1);
      await vi.advanceTimersByTimeAsync(500);
      await settleWrites(replacement);
      const [failed] = (await readCustody()).fleet.members;
      expect(failed.recovery).toBeNull();
      expect(failed.rechecks).toEqual([expect.objectContaining({
        requestId: admission.requestId, accountId: 'account-fleet', by: 'cc-a', outcome: 'recheck_snapshot_mismatch',
      })]);
      expect(replacement.getBookForFill(SYM)).toBeNull();
      const request = replacement.requestBookRecheck(SYM, 'cc-b');
      await vi.advanceTimersByTimeAsync(500);
      expect(await request).toMatchObject({ accepted: true });
      snapshot(replacement);
      await settleWrites(replacement);
      expect(replacement.getBookForFill(SYM)).not.toBeNull();
      const after = (await readCustody()).fleet;
      expect(after).toMatchObject({
        alertId: before.alertId, resolution: null,
        members: [{
          confirmation: before.members[0].confirmation,
          recovery: { by: 'cc-b', checksum: crcOf(BIDS, ASKS) },
          rechecks: [...failed.rechecks, expect.objectContaining({ by: 'cc-b', accountId: null, outcome: 'snapshot_verified' })],
        }],
      });
      const ledger = (await readFile(h.alertFile!, 'utf8')).trim().split('\n').map((line) => JSON.parse(line));
      expect(ledger.find((row) => row.id === before.alertId).metadata.fleet_members).toEqual(after.members);
      expect(h.resolveByKey).not.toHaveBeenCalled();
      replacement.fenceBookFleetShutdown();
      replacement.handleClose(1000, 'test end');
    } finally {
      for (const adapter of adapters) {
        adapter.fenceBookFleetShutdown();
        await adapter.drainBookFleetShutdown(Date.now() + 1_000);
      }
      h.alertFile = undefined;
      for (const file of await readdir(root)) await unlink(join(root, file));
      await rmdir(root);
    }
  });
});

describe('#1220 — one socket at a time (pre-audit plan 1)', () => {
  function start(adapter: any) {
    void adapter.connect();
    return h.sockets.at(-1);
  }
  function open(_adapter: any, sock: any) {
    sock.readyState = 1;
    sock.emit('open');
  }

  it('20. a second connect() while the first socket is CONNECTING is refused; the handshake is bounded', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    void adapter.connect();
    expect(h.sockets.length).toBe(1);
    expect(s1.opts.handshakeTimeout).toBe(15_000);
    adapter.stop();
  });

  it('20-twin. a connect() over a CLOSING socket detaches, THEN terminates it, and builds one new socket', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    open(adapter, s1);
    s1.readyState = 2; // CLOSING: a graceful close that has not completed
    void adapter.connect();
    expect(h.sockets.length).toBe(2);
    expect(s1.terminated).toBe(true);
    expect(s1.listenerCount('message')).toBe(0);
    expect(adapter.ws).toBe(h.sockets[1]);
    adapter.stop();
  });

  it('21. terminating the old socket schedules NO reconnect against the new one', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    open(adapter, s1);
    s1.readyState = 2;
    void adapter.connect();
    s1.emit('close', 1006, Buffer.from('')); // detached: nothing is listening
    expect(adapter.reconnectTimer).toBeNull();
    adapter.stop();
  });

  it('22. ⛔ an orphan\'s message moves NEITHER liveness clock, its pong does not refresh, its close schedules nothing', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    open(adapter, s1);
    adapter.stop(); // `this.ws` is null; s1 is still attached and still able to emit
    const clocks = () => [adapter.lastMessageTime, adapter.lastHeartbeat, adapter.lastPongTime];
    const before = clocks();
    vi.advanceTimersByTime(5_000);
    s1.emit('message', Buffer.from(JSON.stringify({ channel: 'heartbeat' })));
    s1.emit('pong');
    s1.emit('close', 4001, Buffer.from(''));
    expect(clocks()).toEqual(before);
    expect(adapter.reconnectTimer).toBeNull();
  });

  it('22-twin. the CURRENT socket\'s message does move both clocks', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    open(adapter, s1);
    const before = [adapter.lastMessageTime, adapter.lastHeartbeat];
    vi.advanceTimersByTime(5_000);
    s1.emit('message', Buffer.from(JSON.stringify({ channel: 'heartbeat' })));
    expect(adapter.lastMessageTime).toBeGreaterThan(before[0]);
    expect(adapter.lastHeartbeat).toBeGreaterThan(before[1]);
    adapter.stop();
  });

  it('23. two schedulers firing for ONE drop open exactly ONE socket', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    open(adapter, s1);
    adapter.reconnectWithBackoff(); // scheduler 1: graceful close(4001), connect() after 1 s
    expect(s1.closeCalls[0][0]).toBe(4001);
    s1.readyState = 3;
    s1.emit('close', 4001, Buffer.from('')); // scheduler 2: handleClose → scheduleReconnect, 1 s
    vi.advanceTimersByTime(1_100);
    expect(h.sockets.length).toBe(2);
    adapter.stop();
  });

  it('24. a completed open resets BOTH reconnect counters', () => {
    vi.useFakeTimers();
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const s1 = start(adapter);
    adapter.reconnectRetries = 6;
    adapter.reconnectAttempts = 3;
    open(adapter, s1);
    expect(adapter.reconnectRetries).toBe(0);
    expect(adapter.reconnectAttempts).toBe(0);
    expect(s1.sent.some((m: any) => m.params?.channel === 'instrument')).toBe(true); // plan 9: once per open
    adapter.stop();
  });
});

describe('#1220 Step-4 BLOCKER-1 — "we could not ask" is not "the venue answered and we still disagree"', () => {
  async function toReread(adapter: any) {
    snapshot(adapter);
    badDelta(adapter);
    vi.advanceTimersByTime(600);
    snapshot(adapter, BIDS, ASKS, 7); // the resync's snapshot, still disagreeing
  }

  it('25. a TRANSPORT failure retries with backoff while the book stays held; only after three failures is it confirmed, naming the transport', async () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    adapter.precisionReader = vi.fn(async () => { throw new Error('Request failed with status code 429'); });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await toReread(adapter);
    await flush();
    expect(adapter.precisionReader).toHaveBeenCalledTimes(1);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect'); // held, not judged
    await vi.advanceTimersByTimeAsync(2_000);
    expect(adapter.precisionReader).toHaveBeenCalledTimes(2);
    expect(adapter.getBookTrustState(SYM)).toBe('suspect');
    await vi.advanceTimersByTimeAsync(8_000);
    await flush();
    expect(adapter.precisionReader).toHaveBeenCalledTimes(3);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('precision_reread_transport_failed');
    expect(adapter.bookPrecisionTransportFailures.get(SYM)).toBe(3);
  });

  it('25-twin. one transport failure then an ANSWER is judged on the answer, not on the failure', async () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    let n = 0;
    adapter.precisionReader = vi.fn(async () => { if (n++ === 0) throw new Error('timeout of 10000ms exceeded'); return PREC; });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await toReread(adapter);
    await flush();
    await vi.advanceTimersByTimeAsync(2_000);
    await flush();
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('snapshot_mismatch_at_reread_precision');
    expect(adapter.bookPrecisionTransportFailures.get(SYM)).toBe(1);
  });

  it('26. the venue ANSWERS with no usable precision for the pair => judged at the only precision held, which the snapshot failed', async () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    adapter.precisionReader = vi.fn(async () => null);
    await toReread(adapter);
    await flush();
    expect(adapter.precisionReader).toHaveBeenCalledTimes(1);
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('snapshot_mismatch_no_venue_precision');
    expect(adapter.bookPrecisionTransportFailures.get(SYM) ?? 0).toBe(0);
  });

  it('27. a matching snapshot during the retry wait restores the book, and the pending retry then judges nothing', async () => {
    vi.useFakeTimers();
    const { adapter } = makeAdapter();
    adapter.precisionReader = vi.fn(async () => { throw new Error('socket hang up'); });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await toReread(adapter);
    await flush();
    snapshot(adapter); // e.g. a reconnect's snapshot, and we agree
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    await vi.advanceTimersByTimeAsync(10_000);
    await flush();
    expect(adapter.getBookTrustState(SYM)).toBe('trusted');
    expect(adapter.precisionReader).toHaveBeenCalledTimes(1);
  });

  it('28. the production reader asks Kraken ONCE for every pair, shared by concurrent callers; a Kraken error array is a transport failure', async () => {
    __resetAssetPairsPrecisionCacheForTest();
    precisionMappings({ 'SOL/USD': 'SOLUSD', 'ETH/USD': 'XETHZUSD', 'ADA/USD': 'ADAUSD' });
    const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: { error: [], result: {
      SOLUSD: { pair_decimals: 2, lot_decimals: 8 }, XETHZUSD: { pair_decimals: 2, lot_decimals: 19 },
    } } } as any);
    const adapter: any = new (KrakenWebSocketAdapter as any)();
    const [sol, eth] = await Promise.all([adapter.precisionReader('SOL/USD'), adapter.precisionReader('ETH/USD')]);
    expect(get).toHaveBeenCalledTimes(1);
    expect(sol).toEqual({ price: 2, qty: 8 });
    expect(eth).toBeNull(); // the venue answered, and 19 is outside 0-18
    expect(await adapter.precisionReader('ADA/USD')).toBeNull(); // the venue answered and did not state the pair
    expect(get).toHaveBeenCalledTimes(1); // the answer is reused, not re-asked
    await expect(adapter.precisionReader('DOGE/USD')).rejects.toThrow(/not in our current crypto pair map/);

    __resetAssetPairsPrecisionCacheForTest();
    get.mockResolvedValueOnce({ data: { error: ['EGeneral:Too many requests'], result: {} } } as any);
    await expect(adapter.precisionReader('SOL/USD')).rejects.toThrow(/Too many requests/);
    get.mockRejectedValueOnce(new Error('Request failed with status code 503'));
    await expect(adapter.precisionReader('SOL/USD')).rejects.toThrow(/503/);
    __resetAssetPairsPrecisionCacheForTest();
  });

  it.each([undefined, 'XETHZUSD'])('28b. a local mapping gap refuses without a request or transport retry: %s', async (otherPair) => {
    vi.useFakeTimers();
    __resetAssetPairsPrecisionCacheForTest();
    precisionMappings(otherPair ? { 'ETH/USD': otherPair } : {});
    const get = vi.spyOn(axios, 'get');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { adapter } = makeAdapter();
    adapter.precisionReader = new (KrakenWebSocketAdapter as any)().precisionReader; // the production default reader (an instance field, so it is read off a fresh instance)
    await toReread(adapter);
    await flush();
    await vi.advanceTimersByTimeAsync(10_000);
    await flush();
    expect(get).not.toHaveBeenCalled(); // the venue was never asked
    expect(adapter.getBookTrustState(SYM)).toBe('untrusted');
    expect(adapter.bookTrust.get(SYM).reason).toBe('precision_reread_mapping_refused');
    expect(adapter.getBookIntegrityCounters().totals).toMatchObject({ precisionRefused: 1, precisionTransportFailures: 0 });
    __resetAssetPairsPrecisionCacheForTest();
  });

  function precisionMappings(pairs: Record<string, string>) {
    const entry = (symbol: string, key: string) => ({
      internalSymbol: symbol, krakenPairKey: key, krakenWsPair: symbol, isSpot: true, isHalted: false,
    } as AutoMappingEntry);
    vi.spyOn(krakenAssetPairsService, 'getAllMappings').mockImplementation(() =>
      Object.entries(pairs).map(([symbol, key]) => entry(symbol, key)));
    vi.spyOn(krakenAssetPairsService, 'resolveAny').mockImplementation((symbol) =>
      pairs[symbol] ? entry(symbol, pairs[symbol]) : undefined);
  }

  it('resolves cached additions and rekeys by raw pair and refuses an uncovered absence', async () => {
    __resetAssetPairsPrecisionCacheForTest();
    vi.useFakeTimers();
    const pairs: Record<string, string> = { 'SOL/USD': 'OLD_SOL', 'ETH/USD': 'XETHZUSD', 'LTC/USD': 'LTCUSD' };
    precisionMappings(pairs);
    const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: { error: [], result: {
      OLD_SOL: { pair_decimals: 1, lot_decimals: 2 }, NEW_SOL: { pair_decimals: 4, lot_decimals: 5 },
      ADAUSD: { pair_decimals: 6, lot_decimals: 7 }, XETHZUSD: { pair_decimals: 2, lot_decimals: 8 },
      LTCUSD: { pair_decimals: 19, lot_decimals: 8 },
    } } });
    const reader = (new KrakenWebSocketAdapter() as any).precisionReader;
    await expect(reader('SOL/USD')).resolves.toEqual({ price: 1, qty: 2 });
    pairs['SOL/USD'] = 'NEW_SOL';
    pairs['ADA/USD'] = 'ADAUSD';
    pairs['DOT/USD'] = 'DOTUSD';
    await expect(reader('SOL/USD')).resolves.toEqual({ price: 4, qty: 5 });
    await expect(reader('ADA/USD')).resolves.toEqual({ price: 6, qty: 7 });
    await expect(reader('ETH/USD')).resolves.toEqual({ price: 2, qty: 8 });
    await expect(reader('LTC/USD')).resolves.toBeNull();
    await expect(reader('DOT/USD')).rejects.toThrow(/current mapping has no row in the earlier AssetPairs answer/);
    expect(get).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(30_001);
    await expect(reader('DOT/USD')).resolves.toBeNull();
    expect(get).toHaveBeenCalledTimes(2);
    __resetAssetPairsPrecisionCacheForTest();
  });

  it.each([true, false])('keeps rekeyed, removed and stable callers distinct in one blocked response, replacement row present: %s', async (hasReplacement) => {
    __resetAssetPairsPrecisionCacheForTest();
    const pairs: Record<string, string> = { 'SOL/USD': 'OLD_SOL', 'ETH/USD': 'XETHZUSD', 'ADA/USD': 'ADAUSD' };
    precisionMappings(pairs);
    const response = { data: { error: [], result: {
      OLD_SOL: { pair_decimals: 1, lot_decimals: 2 }, XETHZUSD: { pair_decimals: 2, lot_decimals: 8 },
      ADAUSD: { pair_decimals: 4, lot_decimals: 6 },
      ...(hasReplacement ? { NEW_SOL: { pair_decimals: 3, lot_decimals: 5 } } : {}),
    } } };
    let reply!: (result: typeof response) => void;
    const get = vi.spyOn(axios, 'get').mockImplementation(() => new Promise<typeof response>((resolve) => { reply = resolve; }));
    const reader = (new KrakenWebSocketAdapter() as any).precisionReader;
    const priorSol = expect(reader('SOL/USD')).rejects.toThrow(/mapping changed while reading AssetPairs/);
    const priorAda = expect(reader('ADA/USD')).rejects.toThrow(/mapping changed while reading AssetPairs/);
    const stable = expect(reader('ETH/USD')).resolves.toEqual({ price: 2, qty: 8 });
    pairs['SOL/USD'] = 'NEW_SOL';
    delete pairs['ADA/USD'];
    const joined = hasReplacement ? expect(reader('SOL/USD')).resolves.toEqual({ price: 3, qty: 5 })
      : expect(reader('SOL/USD')).rejects.toThrow(/current mapping has no row in the earlier AssetPairs answer/);
    await expect(reader('ADA/USD')).rejects.toThrow(/not in our current crypto pair map/);
    reply(response);
    await Promise.all([priorSol, priorAda, stable, joined]);
    expect(get).toHaveBeenCalledTimes(1);
    __resetAssetPairsPrecisionCacheForTest();
  });

  it('refuses a rekeyed caller on a failed shared request and preserves the stable caller transport error', async () => {
    __resetAssetPairsPrecisionCacheForTest();
    const pairs = { 'SOL/USD': 'OLD_SOL', 'ETH/USD': 'XETHZUSD' };
    precisionMappings(pairs);
    let fail!: (error: Error) => void;
    const get = vi.spyOn(axios, 'get').mockImplementation(() => new Promise((_, reject) => { fail = reject; }));
    const reader = (new KrakenWebSocketAdapter() as any).precisionReader;
    const rekeyed = expect(reader('SOL/USD')).rejects.toThrow(/mapping changed while reading AssetPairs/);
    const timeout = new Error('test AssetPairs timeout');
    const unchanged = expect(reader('ETH/USD')).rejects.toBe(timeout);
    pairs['SOL/USD'] = 'NEW_SOL';
    fail(timeout);
    await Promise.all([rekeyed, unchanged]);
    expect(get).toHaveBeenCalledTimes(1);
    __resetAssetPairsPrecisionCacheForTest();
  });

  it('29. the re-check reports the precision it will verify at, and where it came from', async () => {
    const { adapter } = makeAdapter();
    adapter.bookTrust.set(SYM, { state: 'untrusted', episodeStartIso: 'e', lastRestoreMs: null, precisionRereadDone: true,
      lastOurs: 1, lastTheirs: 2, reason: 't', recheck: null });
    adapter.precisionReader = vi.fn(async () => ({ price: 3, qty: 8 }));
    expect(await adapter.requestBookRecheck(SYM, 'cc-b')).toMatchObject({ accepted: true, precision: { price: 3, qty: 8 }, precisionSource: 'asset_pairs', precisionReadError: null });

    const b = makeAdapter().adapter; // twin: the read fails => the held precision is kept, and the response says so
    b.bookTrust.set(SYM, { state: 'untrusted', episodeStartIso: 'e', lastRestoreMs: null, precisionRereadDone: true,
      lastOurs: 1, lastTheirs: 2, reason: 't', recheck: null });
    b.precisionReader = vi.fn(async () => { throw new Error('timeout'); });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await b.requestBookRecheck(SYM, 'cc-b')).toMatchObject({ accepted: true, precision: PREC, precisionSource: 'held_unchanged', precisionReadError: 'timeout' });
  });
});

describe('#1220 Step-4 judgement 6 — the two internal-symbol spellings are checked, not assumed', () => {
  it('30. a pair whose handler key and reader key differ is counted and named; twin: an unloaded map runs nothing', () => {
    const { adapter } = makeAdapter();
    vi.spyOn(krakenAssetPairsService, 'getAllMappings').mockReturnValueOnce([] as any);
    adapter.checkSymbolKeyAgreement();
    expect(adapter.symbolKeyDisagreements).toBeNull();
    vi.spyOn(krakenAssetPairsService, 'getAllMappings').mockReturnValue([
      { krakenWsPair: 'SOL/USD', internalSymbol: 'SOL/USD' },
      { krakenWsPair: 'XBT/USD', internalSymbol: 'BTC/USD' }, // the test adapter's handler map is the identity
    ] as any);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    adapter.checkSymbolKeyAgreement();
    expect(adapter.symbolKeyDisagreements).toMatchObject({ pairs: 2, disagree: 1 });
    expect(adapter.symbolKeyDisagreements.examples[0]).toContain('XBT/USD');
    expect(adapter.getBookIntegrityCounters().symbolKeyAgreement).toMatchObject({ disagree: 1 });
  });
});
