/**
 * B-PRICE-FEED-TRUTH increment I2 (#1146, #1173) — the price cache's REST sites ask and file by the VENUE'S OWN pair list.
 *
 * `#1173`: Kraken voids a whole `Ticker` request on one pair it does not list (probed 2026-10-07: `XBTUSD,INVHUSD` →
 * `EQuery:Unknown asset pair`, empty result). The RTB refresh put xStocks into that request, so its crypto members got no
 * REST price on weekdays (2 good `readyToBuy` passes in ~28 h). `#1146`: a response key the static map lacked was filed
 * under a quote-suffix PHANTOM (`XXBTZCAD` → `XXBTZ/CAD`).
 * The fake venue below stands in for `krakenAssetPairsService` (the cache's `venue` field); its `getTicker` mock behaves
 * like Kraken — any unknown pair in the request voids the request.
 * B-SYMBOL-CLASS-IDENTITY P6b: the cache is keyed by (asset class, symbol). `getBatch` takes items that carry their class, and
 * the class alone decides REST eligibility (only `crypto_spot` is fetched); the separate `restEligible` set is deleted.
 * Results are read back with `assetSymbolKey`.
 * MUTATIONS (each fails a test here): send an unlisted symbol (→ 1 voids all); fetch a non-crypto item in
 * `getBatch` (→ 3, 4, 5); fall back to the resolver for an unresolved key (→ 5); skip the readiness check (→ 6); remove the
 * `XXDG` row from `ASSET_NORMALIZATION` (→ 7).
 */
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import axios from 'axios';
import { priceCache } from '../../services/price-cache.js';
import { assetSymbolKey } from '../../markets/asset-symbol-key.js';
import { krakenAssetPairsService } from '../../markets/kraken-asset-pairs-service.js';

const pc: any = priceCache;
const realVenue = pc.venue;

type Pair = { internal: string; rest: string; key: string };
const PAIRS: Pair[] = [
  { internal: 'BTC/USD', rest: 'XBTUSD', key: 'XXBTZUSD' },
  { internal: 'ETH/CAD', rest: 'ETHCAD', key: 'XETHZCAD' },
  { internal: 'DOGE/USD', rest: 'XDGUSD', key: 'XDGUSD' },
  { internal: 'CAT/USD', rest: 'CATUSD', key: 'CATUSD' }, // the crypto CAT — the ticker an xStock (Caterpillar) shares
];

function fakeVenue(ready = true) {
  const byInternal = new Map(PAIRS.map(p => [p.internal, p]));
  const byKey = new Map(PAIRS.map(p => [p.key, p]));
  return {
    ready,
    isReady() { return this.ready; },
    toKrakenRest: (s: string) => byInternal.get(s.toUpperCase())?.rest ?? null,
    resolveByKrakenKey: (k: string) => {
      const p = byKey.get(k.toUpperCase());
      return p ? ({ internalSymbol: p.internal, krakenRestPair: p.rest } as any) : undefined;
    },
  };
}

function tick(last: string) {
  return { a: [String(+last + 0.1), '1', '1'], b: [String(+last - 0.1), '1', '1'], c: [last, '0.1'], v: ['1', '1'], h: ['1', '1'], l: ['1', '1'] };
}

/** Kraken's behaviour: answer by primary key, and void the whole request on any pair it does not list. */
function krakenLike(extraResponse: Record<string, any> = {}) {
  const byRest = new Map(PAIRS.map(p => [p.rest, p]));
  return vi.fn(async (pairString: string) => {
    const asked = pairString.split(',');
    if (asked.some(a => !byRest.has(a))) throw new Error('Kraken API error: EQuery:Unknown asset pair');
    const out: Record<string, any> = { ...extraResponse };
    for (const a of asked) out[byRest.get(a)!.key] = tick('100');
    return out;
  });
}

function captureLogs() {
  const logs: string[] = [];
  vi.spyOn(console, 'log').mockImplementation((...a: any[]) => { logs.push(a.join(' ')); });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  return logs;
}

beforeAll(() => { pc.shutdown(); });

afterEach(() => {
  pc.venue = realVenue;
  pc.cache.clear();
  for (const b of pc.buckets) b.symbols.clear();
  pc.legacyMembers.clear();
  pc.writeKeyAcc.getBatch.flushLine();
  pc.venueReadyLogged = false;
  pc.venueNotReadySkips = 0;
  vi.restoreAllMocks();
});

describe('I2 — one symbol Kraken does not list can no longer void the request (#1173)', () => {
  it('1. refreshBucket: an unlisted xStock is not sent; every listed member is written; the ledger counts it', async () => {
    const logs = captureLogs();
    pc.venue = fakeVenue();
    pc.krakenService.getTicker = krakenLike();
    const bucket = pc.buckets.find((b: any) => b.type === 'readyToBuy');
    bucket.symbols = new Set(['BTC/USD', 'ETH/CAD', 'INVH/USD']);
    await pc.refreshBucket(bucket, Date.now());
    expect(pc.krakenService.getTicker).toHaveBeenCalledTimes(1);
    expect(pc.krakenService.getTicker.mock.calls[0][0].split(',').sort()).toEqual(['ETHCAD', 'XBTUSD']);
    expect(pc.getCachedPrice('BTC/USD', 'crypto_spot')?.price).toBe(100);
    expect(pc.getCachedPrice('ETH/CAD', 'crypto_spot')?.price).toBe(100);
    const line = logs.find(l => l.startsWith('[3n.l][WRITE_KEYS] site=refreshBucket'))!;
    expect(line).toContain('requested=3 written=2');
    expect(line).toContain('missing=1[INVH/USD]');
    expect(line).toContain('unlisted=1[INVH/USD]');
    expect(line).toContain('phantom=0[]');
  });

  it('2. control: the old request shape (the unlisted pair sent) voids the batch — the defect the test discriminates', async () => {
    pc.krakenService.getTicker = krakenLike();
    await expect(pc.krakenService.getTicker('XBTUSD,ETHCAD,INVHUSD')).rejects.toThrow('Unknown asset pair');
  });
});

describe('I2 — getBatch reads every item but fetches only the crypto ones (P2b; P6b: the item class decides)', () => {
  it('3. a stale NON-CRYPTO item is neither fetched nor added to the bucket, and is counted ineligible', async () => {
    const logs = captureLogs();
    pc.venue = fakeVenue();
    pc.krakenService.getTicker = krakenLike();
    const res = await pc.getBatch('readyToBuy', [
      { symbol: 'BTC/USD', assetClass: 'crypto_spot' },
      { symbol: 'INVH/USD', assetClass: 'xstock_spot' },
    ]);
    expect(pc.krakenService.getTicker.mock.calls[0][0]).toBe('XBTUSD');
    expect(res.get(assetSymbolKey('crypto_spot', 'BTC/USD'))?.price).toBe(100);
    expect(res.has(assetSymbolKey('xstock_spot', 'INVH/USD'))).toBe(false);
    const bucket = pc.buckets.find((b: any) => b.type === 'readyToBuy');
    expect(bucket.symbols.has('INVH/USD')).toBe(false);
    expect(bucket.symbols.has('BTC/USD')).toBe(true);
    pc.logHealthLine();
    const line = logs.find(l => l.includes('site=getBatch'))!;
    expect(line).toContain('requested=1 written=1');
    expect(line).toContain('ineligible=1');
  });

  it('4. a FRESH xStock row (written by another feed) is still returned — the read list stays all-class', async () => {
    captureLogs();
    pc.venue = fakeVenue();
    pc.krakenService.getTicker = krakenLike();
    pc.updateFromWebSocket('INVH/USD', 'xstock_spot', 55, 54.9, 55.1, Date.now(), null, 'mid', null, 'ws_ticker');
    const res = await pc.getBatch('readyToBuy', [{ symbol: 'INVH/USD', assetClass: 'xstock_spot' }]);
    expect(res.get(assetSymbolKey('xstock_spot', 'INVH/USD'))?.price).toBe(55);
    expect(pc.krakenService.getTicker).not.toHaveBeenCalled();
  });

  it('5. COLLISION: an xStock CAT/USD is never sent, although the venue lists the crypto CAT', async () => {
    captureLogs();
    pc.venue = fakeVenue();
    pc.krakenService.getTicker = krakenLike();
    expect(pc.venue.toKrakenRest('CAT/USD')).toBe('CATUSD'); // precondition: the venue list WOULD have sent it
    await pc.getBatch('readyToBuy', [
      { symbol: 'CAT/USD', assetClass: 'xstock_spot' },
      { symbol: 'BTC/USD', assetClass: 'crypto_spot' },
    ]);
    expect(pc.krakenService.getTicker.mock.calls[0][0]).toBe('XBTUSD');
    expect(pc.getCachedPrice('CAT/USD', 'xstock_spot')).toBeNull();
    expect(pc.getCachedPrice('CAT/USD', 'crypto_spot')).toBeNull(); // nor is the crypto CAT written under the shared ticker
  });
});

describe('I2 — responses file by the venue key; nothing else is filed (#1146)', () => {
  it('6. ETH/CAD files under ETH/CAD (no XETHZ/CAD phantom); a key the venue does not name is counted, not filed', async () => {
    const logs = captureLogs();
    pc.venue = fakeVenue();
    pc.krakenService.getTicker = krakenLike({ ZZUNKNOWNKEY: tick('1') });
    const bucket = pc.buckets.find((b: any) => b.type === 'vtsSimulation');
    bucket.symbols = new Set(['ETH/CAD', 'DOGE/USD']);
    await pc.refreshBucket(bucket, Date.now());
    expect(pc.getCachedPrice('ETH/CAD', 'crypto_spot')?.price).toBe(100);
    expect(pc.getCachedPrice('DOGE/USD', 'crypto_spot')?.price).toBe(100);
    expect(pc.getCachedPrice('XETHZ/CAD', 'crypto_spot')).toBeNull();
    expect(Array.from(pc.cache.keys()).sort()).toEqual(['crypto_spot|DOGE/USD', 'crypto_spot|ETH/CAD']);
    const line = logs.find(l => l.startsWith('[3n.l][WRITE_KEYS] site=refreshBucket'))!;
    expect(line).toContain('unresolved=1');
    expect(line).toContain('phantom=0[]');
  });
});

describe('I2 P5 — refuse until the venue list is ready', () => {
  it('7. nothing is sent while not ready; the transition is logged once, with the wait and the skipped passes', async () => {
    const logs = captureLogs();
    const venue = fakeVenue(false);
    pc.venue = venue;
    pc.initializedAtMs = Date.now() - 5_000;
    pc.krakenService.getTicker = krakenLike();
    const bucket = pc.buckets.find((b: any) => b.type === 'openTrade');
    bucket.symbols = new Set(['BTC/USD']);
    bucket.lastRefresh = 0;
    await pc.refreshBucket(bucket, Date.now());
    await pc.getBatch('openTrade', [{ symbol: 'BTC/USD', assetClass: 'crypto_spot' }]);
    expect(pc.krakenService.getTicker).not.toHaveBeenCalled();
    pc.logHealthLine();
    // Step-4 C1: the wait is labelled on the ledger, never read as "Kraken answered nothing"
    expect(logs.some(l => l.includes('site=getBatch') && l.includes('notReady=1'))).toBe(true);
    expect(bucket.lastRefresh).toBe(0); // not advanced: the pass retries
    venue.ready = true;
    await pc.refreshBucket(bucket, Date.now());
    await pc.refreshBucket(bucket, Date.now());
    expect(pc.krakenService.getTicker).toHaveBeenCalled();
    const ready = logs.filter(l => l.includes('[I2][PriceCache][VENUE_READY]'));
    expect(ready).toHaveLength(1);
    expect(ready[0]).toMatch(/waitedMs=\d+ skippedPasses=2/);
  });
});

describe('I2 P3a — the venue list names Dogecoin by Kraken\'s base code', () => {
  it('8. XXDG (Kraken\'s AssetPairs base for DOGE) normalises to DOGE; the short code still does (control)', () => {
    expect(krakenAssetPairsService.normalizeAsset('XXDG')).toBe('DOGE');
    expect(krakenAssetPairsService.normalizeAsset('XDG')).toBe('DOGE');
    expect(krakenAssetPairsService.normalizeAsset('XXBT')).toBe('BTC');
  });

  // Langston Step-4 C3: assert the CONSEQUENCE, from a payload shaped like Kraken's (base `XXDG`), not only the table row.
  it('9. from an AssetPairs payload with base XXDG, DOGE/USD is tier <= 2 and its REST pair is XDGUSD', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const pair = (altname: string, wsname: string, base: string, quote: string) =>
      ({ altname, wsname, base, quote, status: 'online', aclass_base: 'currency', aclass_quote: 'currency' });
    vi.spyOn(axios, 'get').mockResolvedValue({ data: { error: [], result: {
      XDGUSD: pair('XDGUSD', 'XDG/USD', 'XXDG', 'ZUSD'),
      XXBTZUSD: pair('XBTUSD', 'XBT/USD', 'XXBT', 'ZUSD'), // control
    } } } as any);
    await krakenAssetPairsService.refresh();
    expect(krakenAssetPairsService.toKrakenRest('DOGE/USD')).toBe('XDGUSD');
    expect(krakenAssetPairsService.getTier('DOGE/USD')).toBeLessThanOrEqual(2);
    expect(krakenAssetPairsService.resolveByKrakenKey('XDGUSD')?.internalSymbol).toBe('DOGE/USD');
    expect(krakenAssetPairsService.toKrakenRest('BTC/USD')).toBe('XBTUSD'); // control
  });
});
