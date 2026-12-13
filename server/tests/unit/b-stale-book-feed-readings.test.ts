/**
 * B-STALE-BOOK-DEPTH-REFUSAL (#1085) P-9/P-10 — the crypto feed readings and the gate-age carry, records-only.
 *
 * Pre-audit `Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md` §6 (the three terms) and P-5..P-8.
 * What this file proves, by leg:
 *   1. readCryptoFeedReadings — the four states the three terms exist to tell apart (quiet-alive, dead symbol behind a live
 *      feed, dead feed, no books held), the cold ring, and that every throwing read records NULL + warns, never throws.
 *   2. cryptoDepthKindTakesFeedReadings — the crypto attach set is the three warmth kinds; the xStock set is unchanged.
 *   3. depthGateAges — the fail arm returns the ages it carried; a pass arm whose snapshot the gate never stamped returns
 *      undefined (the WeakMap holds only what the gate set).
 *   4. readXstockFeedReadings with ages — all three ages land; the LONG count IS cohortT; the crypto-only keys are absent.
 *   5. Source fences — the three record sites pass the gate's ages on both classes; LIVENESS is unchanged; the depth-gate
 *      counter call and the refusal reasons are unchanged; the pass arm stamps its ages before the unchanged pass literal.
 * The epoch-straddle (a gap across an unsubscribe / snapshot / reconnect is excluded) is proven on the real adapter in
 * `b-stale-book-subscription-epoch.test.ts` (cases 2-5) and on the ring in `b-stale-book-gap-ring.test.ts`; the live count
 * over held + trusted books in the former's case 6. Not repeated here.
 * NOT COVERED, stated: the real-Postgres insert of the 14 columns — proven at deploy by db:migrate and the Step-7 read.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  readCryptoFeedReadings,
  readXstockFeedReadings,
  cryptoDepthKindTakesFeedReadings,
  depthKindTakesFeedReadings,
  depthGateAges,
} from '../../services/active-execution-engine.js';
import { krakenWebSocketAdapter } from '../../exchanges/kraken/kraken-websocket-adapter.js';

const root = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');

afterEach(() => vi.restoreAllMocks());

const NOW = 5_000_000;
const AGES = { bookAgeMs: 7_250, bookRowAgeMs: null, bookTickAgeMs: null };
function stub(live: { liveShort: number; liveLong: number; trustedBooks: number }, gap: { expectedMs: number | null; samples: number; excluded: number }, trust: 'trusted' | 'suspect' | 'untrusted' = 'trusted') {
  const count = vi.spyOn(krakenWebSocketAdapter, 'countTrustedBooksUpdatedSince').mockReturnValue(live);
  vi.spyOn(krakenWebSocketAdapter, 'getBookGapStats').mockReturnValue(gap);
  vi.spyOn(krakenWebSocketAdapter, 'getBookTrustState').mockReturnValue(trust);
  return count;
}

describe('1. readCryptoFeedReadings — the three terms, read off one now', () => {
  it('quiet-alive: high live counts and a normal symbol gap; the windows are 10 s and 60 s, read in one call', () => {
    const count = stub({ liveShort: 410, liveLong: 470, trustedBooks: 478 }, { expectedMs: 4_000, samples: 64, excluded: 1 });
    const r = readCryptoFeedReadings('BTC/USD', AGES, NOW);
    expect(count).toHaveBeenCalledTimes(1);
    expect(count).toHaveBeenCalledWith(NOW - 10_000, NOW - 60_000);
    expect(r).toMatchObject({
      bookAgeMs: 7_250, bookRowAgeMs: null, bookTickAgeMs: null,
      feedLiveSymbolsShort: 410, feedLiveWindowShortMs: 10_000,
      feedLiveSymbolsLong: 470, feedLiveWindowLongMs: 60_000,
      feedTrackedTrustedBooks: 478,
      bookGapExpectedMs: 4_000, bookGapSamples: 64, bookGapExcluded: 1,
      bookTrustState: 'trusted',
    });
  });
  it('dead symbol behind a live feed: the feed counts stay high while the symbol age far exceeds its own gap', () => {
    stub({ liveShort: 400, liveLong: 465, trustedBooks: 478 }, { expectedMs: 900, samples: 64, excluded: 0 });
    const r = readCryptoFeedReadings('DEAD/USD', { bookAgeMs: 600_000, bookRowAgeMs: null, bookTickAgeMs: null }, NOW);
    expect(r.feedLiveSymbolsShort).toBe(400);
    expect(r.bookAgeMs! / r.bookGapExpectedMs!).toBeGreaterThan(100);
  });
  it('dead feed: zero live over a normal denominator is recorded as 0, not NULL', () => {
    stub({ liveShort: 0, liveLong: 0, trustedBooks: 478 }, { expectedMs: 1_200, samples: 64, excluded: 0 });
    const r = readCryptoFeedReadings('ETH/USD', AGES, NOW);
    expect(r).toMatchObject({ feedLiveSymbolsShort: 0, feedLiveSymbolsLong: 0, feedTrackedTrustedBooks: 478 });
  });
  it('no books held: a zero denominator stays 0 (never NULL) so "none held" reads apart from "unread"', () => {
    stub({ liveShort: 0, liveLong: 0, trustedBooks: 0 }, { expectedMs: null, samples: 0, excluded: 0 });
    const r = readCryptoFeedReadings('ETH/USD', AGES, NOW);
    expect(r.feedTrackedTrustedBooks).toBe(0);
    expect(r.feedLiveSymbolsShort).toBe(0);
  });
  it('cold ring: expectedMs NULL with its sample count kept', () => {
    stub({ liveShort: 5, liveLong: 9, trustedBooks: 10 }, { expectedMs: null, samples: 3, excluded: 0 });
    const r = readCryptoFeedReadings('NEW/USD', AGES, NOW);
    expect(r).toMatchObject({ bookGapExpectedMs: null, bookGapSamples: 3, bookGapExcluded: 0 });
  });
  it('the trust state is carried as read (suspect)', () => {
    stub({ liveShort: 5, liveLong: 9, trustedBooks: 10 }, { expectedMs: 800, samples: 20, excluded: 0 }, 'suspect');
    expect(readCryptoFeedReadings('SUS/USD', AGES, NOW).bookTrustState).toBe('suspect');
  });
  it('no ages (the gate refused before reading a book): bookAgeMs is NULL', () => {
    stub({ liveShort: 5, liveLong: 9, trustedBooks: 10 }, { expectedMs: 800, samples: 20, excluded: 0 });
    expect(readCryptoFeedReadings('X/USD', undefined, NOW).bookAgeMs).toBeNull();
  });
  it('the xStock-only columns are absent from a crypto row (they write NULL)', () => {
    stub({ liveShort: 5, liveLong: 9, trustedBooks: 10 }, { expectedMs: 800, samples: 20, excluded: 0 });
    const r = readCryptoFeedReadings('X/USD', AGES, NOW);
    expect(r.feedSymbolsSeen).toBeUndefined();
    expect(r.xstockVenueSession).toBeUndefined();
    expect(r.frameAgeMs).toBeUndefined();
    expect(r.cohortT).toBeUndefined();
  });
  it('each throwing read records NULL on its own fields, warns once each, and never throws', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(krakenWebSocketAdapter, 'countTrustedBooksUpdatedSince').mockImplementation(() => { throw new Error('boom-live'); });
    vi.spyOn(krakenWebSocketAdapter, 'getBookGapStats').mockImplementation(() => { throw new Error('boom-gap'); });
    vi.spyOn(krakenWebSocketAdapter, 'getBookTrustState').mockImplementation(() => { throw new Error('boom-trust'); });
    let r: ReturnType<typeof readCryptoFeedReadings> | undefined;
    expect(() => { r = readCryptoFeedReadings('X/USD', AGES, NOW); }).not.toThrow();
    expect(r).toMatchObject({
      bookAgeMs: 7_250,
      feedLiveSymbolsShort: null, feedLiveSymbolsLong: null, feedTrackedTrustedBooks: null,
      feedLiveWindowShortMs: 10_000, feedLiveWindowLongMs: 60_000,
      bookGapExpectedMs: null, bookGapSamples: null, bookGapExcluded: null,
      bookTrustState: null,
    });
    const lines = warn.mock.calls.map((c) => String(c[0]));
    expect(lines.filter((l) => l.includes('[FEED_LIVE_UNREAD]'))).toHaveLength(1);
    expect(lines.filter((l) => l.includes('[GAP_STATS_UNREAD]'))).toHaveLength(1);
    expect(lines.filter((l) => l.includes('[TRUST_STATE_UNREAD]'))).toHaveLength(1);
  });
  it('one throwing read does not blank the others', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(krakenWebSocketAdapter, 'countTrustedBooksUpdatedSince').mockReturnValue({ liveShort: 3, liveLong: 4, trustedBooks: 5 });
    vi.spyOn(krakenWebSocketAdapter, 'getBookGapStats').mockImplementation(() => { throw new Error('boom-gap'); });
    vi.spyOn(krakenWebSocketAdapter, 'getBookTrustState').mockReturnValue('trusted');
    const r = readCryptoFeedReadings('X/USD', AGES, NOW);
    expect(r).toMatchObject({ feedLiveSymbolsShort: 3, feedTrackedTrustedBooks: 5, bookGapExpectedMs: null, bookTrustState: 'trusted' });
  });
});

describe('2. the crypto attach set is widened by class, not by editing the xStock set', () => {
  it('in: the three warmth kinds', () => {
    for (const k of ['stale_book', 'no_book', 'thin_book']) expect(cryptoDepthKindTakesFeedReadings(k as any)).toBe(true);
  });
  it('out: hollow, depth, one-sided, spread and config kinds', () => {
    for (const k of ['hollow_book:absent_bid', 'hollow_book:spread_blown', 'insufficient_depth', 'one_sided_book:stale_book',
      'implausible_spread_entry', 'config_missing', 'depth_verdict', 'venue_transition_pause']) {
      expect(cryptoDepthKindTakesFeedReadings(k as any)).toBe(false);
    }
  });
  it('the xStock set is unchanged (thin_book stays out of it)', () => {
    for (const k of ['stale_book', 'no_book', 'hollow_book:absent_bid', 'hollow_book:absent_ask', 'hollow_book:spread_blown']) {
      expect(depthKindTakesFeedReadings(k as any)).toBe(true);
    }
    for (const k of ['thin_book', 'hollow_book:bid_collapsed', 'hollow_book:ask_spiked', 'hollow_book:mark_deviation']) {
      expect(depthKindTakesFeedReadings(k as any)).toBe(false);
    }
  });
});

describe('3. depthGateAges — what the gate judged, from either arm', () => {
  const snap = { asks: [], bids: [], ageMs: 1, ageReadStartedMonoMs: 0, ageReadValid: true, source: 'crypto_ws_book' } as any;
  it('fail arm: returns the ages it carried', () => {
    const ages = { bookAgeMs: 9_000, bookRowAgeMs: 9_000, bookTickAgeMs: 2_000 };
    expect(depthGateAges({ pass: false, reason: 'stale_book', kind: 'stale_book', snapshot: null, warmthMaxAgeMs: null, ages } as any)).toBe(ages);
  });
  it('fail arm with no ages (refused before a book was read): undefined', () => {
    expect(depthGateAges({ pass: false, reason: 'x', kind: 'venue_transition_pause', snapshot: null, warmthMaxAgeMs: null } as any)).toBeUndefined();
  });
  it('pass arm whose snapshot the gate never stamped: undefined (the map holds only what the gate set)', () => {
    expect(depthGateAges({ pass: true, reason: 'ok', snapshot: snap, warmthMaxAgeMs: 5_000 } as any)).toBeUndefined();
  });
});

describe('4. readXstockFeedReadings carries the ages; the LONG count is cohortT', () => {
  it('all three ages land; crypto-only keys are absent; feedLiveSymbolsLong === cohortT', () => {
    const r = readXstockFeedReadings('ZZZNONE/USD', false, 1_000_000, { bookAgeMs: 9_000, bookRowAgeMs: 9_000, bookTickAgeMs: 2_000 });
    expect(r).toMatchObject({ bookAgeMs: 9_000, bookRowAgeMs: 9_000, bookTickAgeMs: 2_000, feedLiveWindowShortMs: 15_000 });
    expect(r.feedLiveSymbolsLong).toBe(r.cohortT);
    expect(r.feedTrackedTrustedBooks).toBeUndefined();
    expect(r.bookTrustState).toBeUndefined();
  });
  it('no ages: all three NULL', () => {
    const r = readXstockFeedReadings('ZZZNONE/USD', false, 1_000_000);
    expect(r).toMatchObject({ bookAgeMs: null, bookRowAgeMs: null, bookTickAgeMs: null });
  });
});

describe('5. source fences — the record sites, LIVENESS and the counters', () => {
  const AEE = read('server/services/active-execution-engine.ts');
  const seg = (anchor: string, len: number) => { const i = AEE.indexOf(anchor); expect(i).toBeGreaterThan(0); return AEE.slice(i, i + len); };
  it('DEPTH_GATE: both classes get the gate ages; crypto attaches on its own set', () => {
    const s = seg("opened: false, stage: 'DEPTH_GATE'", 900);
    expect(s).toContain("readXstockFeedReadings(signal.symbol, _gate.kind.startsWith('hollow_book:'), Date.now(), depthGateAges(_gate))");
    expect(s).toContain("_openClass === 'crypto_spot' && cryptoDepthKindTakesFeedReadings(_gate.kind)");
    expect(s).toContain('readCryptoFeedReadings(signal.symbol, depthGateAges(_gate))');
  });
  it('CONSUMPTION_FRESHNESS: both classes get the gate ages', () => {
    const s = seg("opened: false, stage: 'CONSUMPTION_FRESHNESS'", 600);
    expect(s).toContain('readXstockFeedReadings(signal.symbol, false, Date.now(), depthGateAges(_gate))');
    expect(s).toContain('readCryptoFeedReadings(signal.symbol, depthGateAges(_gate))');
  });
  it('OPENED: the control population on both classes, with the gate ages', () => {
    const s = seg('_openedAudit = {\n        ..._openedAudit,', 900);
    expect(s).toContain('readXstockFeedReadings(signal.symbol, false, Date.now(), depthGateAges(_gate))');
    expect(s).toContain('readCryptoFeedReadings(signal.symbol, depthGateAges(_gate))');
  });
  it('exactly three crypto record sites and three gate-age carries at the call sites', () => {
    expect(AEE.match(/readCryptoFeedReadings\(signal\.symbol, depthGateAges\(_gate\)\)/g)).toHaveLength(3);
    expect(AEE.match(/depthGateAges\(_gate\)/g)).toHaveLength(6);
  });
  it('LIVENESS_GATE is unchanged: xStock reading with no ages', () => {
    expect(AEE).toContain("return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstockFeedReadings(signal.symbol, false) };");
  });
  it('the depth-gate counter calls and reasons are unchanged', () => {
    expect(AEE).toContain('recordDepthGateBlock(_openClass, _gate.reason); // fine-grained per-class counter (unchanged)');
    expect(AEE).toContain('recordDepthGateBlock(_openClass, _consumption.reason);');
    expect(AEE).toContain('recordDepthGateBlock(_openClass, _live.reason);');
    expect(AEE.match(/recordDepthGateBlock\(/g)).toHaveLength(3);
  });
  it('the pass arm stamps its ages immediately before the unchanged pass literal', () => {
    expect(AEE).toContain("_gateAgesBySnapshot.set(snapshot, _ages);\n    return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };");
  });
  it('the readers stay outside the gate (no feed reader inside _evaluateOpenDepthGate)', () => {
    const start = AEE.indexOf('private async _evaluateOpenDepthGate(');
    const end = AEE.indexOf("return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };", start);
    const gate = AEE.slice(start, end);
    expect(gate).not.toContain('readCryptoFeedReadings(');
    expect(gate).not.toContain('readXstockFeedReadings(');
    expect(gate).not.toContain('countTrustedBooksUpdatedSince');
  });
  it('the gate has exactly ONE pass arm, so every pass reads the ages stamped beside it (Step-4 residual)', () => {
    const start = AEE.indexOf('private async _evaluateOpenDepthGate(');
    const end = AEE.indexOf('private get MONITOR_INTERVAL_MS()', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start); // CONTROL: the slice ends at the next member, never at end of file
    const gate = AEE.slice(start, end);
    expect(gate.match(/pass: true/g)).toHaveLength(1);
    expect(gate.match(/pass: false/g)!.length).toBeGreaterThan(5); // CONTROL: the slice holds the refusal arms too
  });
});

describe('6. the two millisecond-age columns that carry fractions are doubles (Step-4 BLOCKER-1)', () => {
  const SCHEMA = read('shared/schema.ts');
  const MIG = read('drizzle/migrations/2026-12-13-b-stale-book-depth-refusal.sql');
  it('book_age_ms and book_row_age_ms: doublePrecision in the schema and double precision in the migration', () => {
    expect(SCHEMA).toContain('bookAgeMs: doublePrecision("book_age_ms")');
    expect(SCHEMA).toContain('bookRowAgeMs: doublePrecision("book_row_age_ms")');
    expect(MIG).toMatch(/ADD COLUMN book_age_ms +double precision,/);
    expect(MIG).toMatch(/ADD COLUMN book_row_age_ms +double precision,/);
  });
  it('CONTROL: the integral columns stay as they were (the fix is not widened)', () => {
    expect(MIG).toMatch(/ADD COLUMN book_tick_age_ms +bigint,/);
    expect(MIG).toMatch(/ADD COLUMN book_gap_expected_ms +bigint,/);
    expect(SCHEMA).toContain('bookTickAgeMs: bigint("book_tick_age_ms"');
    expect(SCHEMA).toContain('bookGapExpectedMs: bigint("book_gap_expected_ms"');
  });
});
