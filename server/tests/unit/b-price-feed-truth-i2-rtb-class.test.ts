/**
 * B-PRICE-FEED-TRUTH increment I2 P2 (#1173) — the RTB refresh subscribes and REST-fetches ONLY its crypto_spot members,
 * while the READ list it passes to `getBatch` stays all-class (Langston Step-2 r2 BLOCKER: xStock members' feed-written rows
 * keep counting toward `validPrices`, so the zero-crypto passes still run `refreshAndRank`).
 * B-SYMBOL-CLASS-IDENTITY Step 3 P6b: the price cache is keyed by (asset class, symbol), so each member is read as a
 * `{symbol, assetClass}` item carrying the class its signal was filed under (the persisted `asset_class`), the result is
 * keyed by `assetSymbolKey`, and REST eligibility comes from the item's class — the `restEligible` option is gone.
 * `CAT/USD` is used for the xStock member on purpose: it is a collision ticker (also a Kraken crypto pair), so a class
 * test by symbol would get it wrong.
 * MUTATIONS: subscribe every member (→ 1); read a member under a ticker-derived class (→ 1, 2); drop xStocks from the read
 * list (→ 2); read a member whose stored class is not a known class (→ 3).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const subscribe = vi.fn();
const getBatch = vi.fn(async (_b: string, _items: Array<{ symbol: string; assetClass: string }>) => new Map<string, any>());
const refreshAndRank = vi.fn(async () => undefined);
const recordActiveRtbRefresh = vi.fn();
let queued: Array<{ symbol: string; strategy: string; assetClass: string | null }> = [];

vi.mock('../../db.js', () => ({ db: { select: () => ({ from: () => ({ where: async () => [] }) }) } }));
vi.mock('../../storage', () => ({ storage: { getRtbSignals: vi.fn(async () => []), getActiveTrades: vi.fn(async () => []) } }));
vi.mock('../../services/price-cache', () => ({
  priceCache: {
    subscribe: (...a: any[]) => (subscribe as any)(...a),
    getBatch: (...a: any[]) => (getBatch as any)(...a),
    countSymbolsWithMessageSince: () => 0,
    countSymbolsWithWsMessageSince: () => 0,
  },
}));
vi.mock('../../core/rtb/ready_to_buy_service', () => ({
  readyToBuyService: {
    getQueuedSignals: vi.fn(async () => queued),
    refreshAndRank: (...a: any[]) => (refreshAndRank as any)(...a),
  },
}));
vi.mock('../../core/calculations/level-basis.js', () => ({ recordSideAgeAttempt: vi.fn() }));
vi.mock('../../core/observability/active-funnel-tracker.js', () => ({
  recordActiveRtbRefresh: (...a: any[]) => (recordActiveRtbRefresh as any)(...a),
}));
vi.mock('../../services/central-clock.js', () => ({
  centralClock: { subscribe: vi.fn(), unsubscribe: vi.fn(), start: vi.fn(), getTickNumber: () => 0, getIsRunning: () => false },
  ClockTick: undefined,
}));
vi.mock('../../services/central-clock', () => ({
  centralClock: { subscribe: vi.fn(), unsubscribe: vi.fn(), start: vi.fn(), getTickNumber: () => 0, getIsRunning: () => false },
  ClockTick: undefined,
}));
vi.mock('../../services/data-aggregator.js', () => ({ dataAggregator: { capture: vi.fn(async () => undefined) } }));
vi.mock('../../services/pool-broadcast', () => ({ poolBus: { on: vi.fn(), emit: vi.fn() } }));

import { rtbRefreshService } from '../../services/rtb-refresh-service';
import { assetSymbolKey } from '../../markets/asset-symbol-key.js';

const svc: any = rtbRefreshService;
let logSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  subscribe.mockClear();
  getBatch.mockClear();
  refreshAndRank.mockClear();
  recordActiveRtbRefresh.mockClear();
  logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  queued = [
    { symbol: 'BTC/USD', strategy: 'sma_trend_ride', assetClass: 'crypto_spot' },
    { symbol: 'CAT/USD', strategy: 'vwap_pullback', assetClass: 'xstock_spot' },
  ];
  for (const per of svc.signalBuckets.values()) per.get(0)?.clear();
  svc.signalBuckets.get('crypto_spot').get(0).add('paper:BTC/USD:sma_trend_ride');
  svc.signalBuckets.get('xstock_spot').get(0).add('paper:CAT/USD:vwap_pullback');
});

describe('I2 P2 / P6b — the RTB refresh reads each member under the class it filed the signal under', () => {
  it('1. only the crypto member is subscribed, and each item carries its stored class (the collision ticker reads as xStock)', async () => {
    await svc.refreshModeSignals('paper', 0);
    expect(subscribe.mock.calls.map(c => c[0])).toEqual(['BTC/USD']);
    expect(getBatch.mock.calls[0][0]).toBe('readyToBuy');
    expect(getBatch.mock.calls[0][1]).toEqual([
      { symbol: 'BTC/USD', assetClass: 'crypto_spot' },
      { symbol: 'CAT/USD', assetClass: 'xstock_spot' },
    ]);
    expect(getBatch.mock.calls[0].length).toBe(2); // the `restEligible` option is gone: eligibility rides on the item's class
  });

  // Since `B-RTB-REFRESH-LIVE-PRICE` C2, `refreshAndRank` runs whenever the bucket has signals; what the cache price still
  // drives is `validPrices` — the `priced=` count and the Paper/Live tab's funnel tick (C9). So those are what is asserted.
  it('2. a fresh xStock row read under its own class prices the member and ticks the funnel', async () => {
    getBatch.mockImplementationOnce(async () => new Map([[assetSymbolKey('xstock_spot', 'CAT/USD'), { price: 31.5 }]]));
    await svc.refreshModeSignals('paper', 0);
    expect(refreshAndRank).toHaveBeenCalledTimes(1);
    expect(recordActiveRtbRefresh).toHaveBeenCalled();
    expect(logSpy.mock.calls.map((c) => String(c[0])).some((l) => l.includes('[A4.R10R-3][RTBRefresh]') && l.includes(' priced=1 '))).toBe(true);
  });

  it('2b. control: a row filed under the OTHER class of the collision ticker does not price the xStock member', async () => {
    getBatch.mockImplementationOnce(async () => new Map([[assetSymbolKey('crypto_spot', 'CAT/USD'), { price: 31.5 }]]));
    await svc.refreshModeSignals('paper', 0);
    expect(recordActiveRtbRefresh).not.toHaveBeenCalled();
    expect(logSpy.mock.calls.map((c) => String(c[0])).some((l) => l.includes('[A4.R10R-3][RTBRefresh]') && l.includes(' priced=0 '))).toBe(true);
  });

  it('3. a member whose stored class is not a known class is not read at all', async () => {
    queued[1] = { symbol: 'CAT/USD', strategy: 'vwap_pullback', assetClass: 'bogus_class' };
    await svc.refreshModeSignals('paper', 0);
    expect(getBatch.mock.calls[0][1]).toEqual([{ symbol: 'BTC/USD', assetClass: 'crypto_spot' }]);
  });

  // G3a r1 (Langston 1577648738460110991): a member whose symbol the key refuses is ONE member not read, logged with its
  // reason — unguarded it threw out of the bucket and blinded every other member, every cycle.
  // MUTATION: remove the try/catch around `assetSymbolKey` in `members` (→ the await rejects; 4 fails).
  it('4. a member the key refuses is not read and is logged; the rest of the bucket is still read and refreshed', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    queued[1] = { symbol: 'FOO|BAR', strategy: 'vwap_pullback', assetClass: 'xstock_spot' };
    svc.signalBuckets.get('xstock_spot').get(0).add('paper:FOO|BAR:vwap_pullback');
    await expect(svc.refreshModeSignals('paper', 0)).resolves.toBeUndefined();
    expect(getBatch.mock.calls[0][1]).toEqual([{ symbol: 'BTC/USD', assetClass: 'crypto_spot' }]);
    expect(refreshAndRank).toHaveBeenCalledTimes(1);
    const refused = warnSpy.mock.calls.map((c) => String(c[0])).filter((l) => l.includes('[RTBRefresh][KEY_REFUSED]'));
    expect(refused).toHaveLength(1);
    expect(refused[0]).toContain('symbol="FOO|BAR" class=xstock_spot');
    expect(refused[0]).toContain('contains the key separator');
    warnSpy.mockRestore();
  });
});
