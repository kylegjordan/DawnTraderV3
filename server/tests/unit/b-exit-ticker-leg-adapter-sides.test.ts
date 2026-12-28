// B-EXIT-TICKER-LEG-ADAPTER-SIDES (row 65, #952) — C-1 control: the adapter's own row no longer carries bid/ask, so the
// ONLY place a ticker or book side lands is the SHARED cache (`price-cache.ts`), which the exit trigger's ticker leg reads
// through `selectTouchPrice` (since `8a-P2`). `updateCache` must keep FORWARDING the sides there.
//
// WHY THIS TEST EXISTS: `updateFromWebSocket`'s side parameters default to null (`price-cache.ts:900-911`) and a null
// write CARRIES the row's previous sides. So dropping the forward of `bid`/`ask`/`sidesCapturedAtMs`/`venueObservedAtMs`/
// `sideSizes` from `updateCache` still compiles, and the shared row silently FREEZES at its last stated sides. Nothing else
// catches that: tsc passes, and the exit trigger keeps reading a side that only grows older.
//
// MUTATION PROOF (Step 3, recorded in the change list): with the WS-branch forward replaced by
// `updateFromWebSocket(normalized, assetClass, price, null, null, null, null, ...)` tests 1-2 fail; with the REST-branch
// `sides` argument replaced by `null` tests 3-4 fail.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { livePricingAdapter } from '../../services/live-pricing-adapter.js';
import { priceCache } from '../../services/price-cache.js';

// A fresh symbol per test: the shared cache has no per-key delete, so no test can inherit another's row.
let n = 0;
let SYM = 'ZZR65A/USD';
const adapter = livePricingAdapter as unknown as {
  priceCache: Map<string, any>;
  updateCache: (...a: any[]) => void;
};
const sharedRow = () => priceCache.getCachedPrice(SYM, 'crypto_spot');

beforeEach(() => { SYM = `ZZR65${String.fromCharCode(65 + n++)}/USD`; });
afterEach(() => {
  adapter.priceCache.delete(livePricingAdapter.keyOf(SYM, 'crypto_spot'));
  vi.useRealTimers();
});

describe('row 65 C-1 — the WebSocket branch forwards stated sides to the shared cache', () => {
  it('1. a ticker write lands bid, ask, capture time, venue time, writer and sizes on the shared row', () => {
    const sizes = { bidQty: 0.5, askQty: 1.25, basis: 'exact' as const };
    adapter.updateCache(SYM, 'crypto_spot', 100, 'kraken_ws', 'kraken_ws_ticker_mid', 99.9, 100.1, 1_700_000_000_000,
      1_699_999_999_800, 100.05, sizes);
    const r = sharedRow();
    expect(r).not.toBeNull();
    expect(r!.bid).toBe(99.9);
    expect(r!.ask).toBe(100.1);
    expect(r!.sidesCapturedAtMs).toBe(1_700_000_000_000);
    expect(r!.venueObservedAtMs).toBe(1_699_999_999_800);
    expect(r!.sidesWriter).toBe('ws_ticker');
    expect(r!.sideSizes).toEqual(sizes);
  });

  it('2. a LATER book write moves the shared sides and their capture time forward (no freeze)', () => {
    adapter.updateCache(SYM, 'crypto_spot', 100, 'kraken_ws', 'kraken_ws_ticker_mid', 99.9, 100.1, 1_700_000_000_000,
      null, null, null);
    adapter.updateCache(SYM, 'crypto_spot', 100.3, 'kraken_ws', 'kraken_ws_book_mid', 100.2, 100.4, 1_700_000_002_000,
      null, null, { bidQty: 2, askQty: 3, basis: 'exact' });
    const r = sharedRow()!;
    expect(r.bid).toBe(100.2);
    expect(r.ask).toBe(100.4);
    expect(r.sidesCapturedAtMs).toBe(1_700_000_002_000);
    expect(r.sidesWriter).toBe('ws_book');
    expect(r.sideSizes).toEqual({ bidQty: 2, askQty: 3, basis: 'exact' });
  });
});

describe('row 65 C-1 — the kraken_rest branch forwards stated sides to the shared cache', () => {
  it('3. an engine REST write lands bid, ask, capture time, writer and sizes on the shared row', () => {
    const sizes = { bidQty: 1, askQty: 2, basis: 'rest_rounded_up' as const };
    adapter.updateCache(SYM, 'crypto_spot', 50, 'kraken_rest', 'kraken_rest_engine_fallback_mid', 49.9, 50.1,
      1_700_000_010_000, null, null, sizes);
    const r = sharedRow()!;
    expect(r.bid).toBe(49.9);
    expect(r.ask).toBe(50.1);
    expect(r.sidesCapturedAtMs).toBe(1_700_000_010_000);
    expect(r.sidesWriter).toBe('rest_engine');
    expect(r.sideSizes).toEqual(sizes);
    expect(r.lastSource).toBe('kraken_rest');
  });

  it('4. a LATER REST write moves the shared sides and their capture time forward (no freeze)', () => {
    adapter.updateCache(SYM, 'crypto_spot', 50, 'kraken_rest', 'kraken_rest_engine_fallback_mid', 49.9, 50.1,
      1_700_000_010_000, null, null, null);
    adapter.updateCache(SYM, 'crypto_spot', 51, 'kraken_rest', 'kraken_rest_engine_fallback_mid', 50.9, 51.1,
      1_700_000_025_000, null, null, null);
    const r = sharedRow()!;
    expect(r.bid).toBe(50.9);
    expect(r.ask).toBe(51.1);
    expect(r.sidesCapturedAtMs).toBe(1_700_000_025_000);
  });
});

describe('row 65 — the adapter row itself carries no side fields', () => {
  it('5. after a sided write, the adapter map row has no bid/ask/sidesCapturedAtMs/venueObservedAtMs keys', () => {
    adapter.updateCache(SYM, 'crypto_spot', 100, 'kraken_ws', 'kraken_ws_ticker_mid', 99.9, 100.1, 1_700_000_000_000,
      1_699_999_999_800, null, null);
    const row = adapter.priceCache.get(livePricingAdapter.keyOf(SYM, 'crypto_spot'));
    for (const k of ['bid', 'ask', 'sidesCapturedAtMs', 'venueObservedAtMs']) expect(Object.prototype.hasOwnProperty.call(row, k)).toBe(false);
  });
});
