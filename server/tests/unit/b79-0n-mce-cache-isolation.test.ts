/**
 * B79.0n.MCE — per-symbol context cache keyed by (symbol, assetClass) (2026-05-21)
 * B-SYMBOL-CLASS-IDENTITY P7 — upgraded to assert the REAL engine (2026-12-02)
 *
 * The MarketContextEngine context cache is keyed by the ONE instrument key,
 * assetSymbolKey(assetClass, symbol) from server/markets/asset-symbol-key.ts.
 * Writers (computeContext, the test seed) and readers (getCachedContext, the
 * per-class regime vote) all go through that module, and the vote reads the
 * class and symbol back with its inverse, parseAssetSymbolKey.
 *
 * Until P7 this file asserted a LOCAL MIRROR of the old inline format
 * (`${symbol}:${assetClass}`) because no key helper existed; its own scope note
 * asked to be upgraded once one did. It now drives the real singleton through
 * _seedCacheForTests (which writes with the same key function computeContext
 * uses) and reads back through the public accessors.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';

// COINGECKO_API_TIER is required by external-macro-feed (transitive via the MCE
// import). Static imports hoist, so the engine is loaded dynamically after it is set.
process.env.COINGECKO_API_TIER = process.env.COINGECKO_API_TIER ?? 'demo';

let getMarketContextEngine: typeof import('../../services/market-context-engine.js')['getMarketContextEngine'];
let assetSymbolKey: typeof import('../../markets/asset-symbol-key.js')['assetSymbolKey'];

beforeAll(async () => {
  ({ getMarketContextEngine } = await import('../../services/market-context-engine.js'));
  ({ assetSymbolKey } = await import('../../markets/asset-symbol-key.js'));
});

beforeEach(() => {
  getMarketContextEngine()._clearCacheForTests(); // singleton is worker-shared
});

describe('[B79.0n.MCE / B-SYMBOL-CLASS-IDENTITY P7] context cache is keyed by (asset class, symbol)', () => {
  it('one ticker under two asset classes holds two separate contexts', () => {
    const mce = getMarketContextEngine();
    // SUI/USD is a real collision ticker (XSTOCK_SPOT_KRAKEN_COLLISIONS).
    mce._seedCacheForTests('SUI/USD', 'crypto_spot', 'TREND_FRIENDLY_STABLE', 70);
    mce._seedCacheForTests('SUI/USD', 'xstock_spot', 'RANGE_BOUND_STABLE', 55);
    expect(mce.getCachedContext('SUI/USD', 'crypto_spot')?.regime?.regime).toBe('TREND_FRIENDLY_STABLE');
    expect(mce.getCachedContext('SUI/USD', 'xstock_spot')?.regime?.regime).toBe('RANGE_BOUND_STABLE');
    // control: a class with no entry reads nothing, not the other class's context
    expect(mce.getCachedContext('SUI/USD', 'crypto_perp')).toBeNull();
  });

  it('two spellings of one instrument share one key (declared P7 collapse)', () => {
    const mce = getMarketContextEngine();
    expect(assetSymbolKey('crypto_spot', 'XBT/USD')).toBe(assetSymbolKey('crypto_spot', 'BTC/USD'));
    mce._seedCacheForTests('XBT/USD', 'crypto_spot', 'IMPULSE_EXPANSION', 60);
    expect(mce.getCachedContext('BTC/USD', 'crypto_spot')?.regime?.regime).toBe('IMPULSE_EXPANSION');
  });

  it('the per-class vote dump reads class and symbol back through the key module', () => {
    const mce = getMarketContextEngine();
    mce._seedCacheForTests('XBT/USD', 'crypto_spot', 'IMPULSE_EXPANSION', 60);
    mce._seedCacheForTests('SUI/USD', 'xstock_spot', 'RANGE_BOUND_STABLE', 55);
    const crypto = mce.getRegimeVoteDumpForClass('crypto_spot').pairs.map(p => p.symbol);
    const xstock = mce.getRegimeVoteDumpForClass('xstock_spot').pairs.map(p => p.symbol);
    expect(crypto).toEqual(['BTC/USD']); // the normalised internal symbol
    expect(xstock).toEqual(['SUI/USD']);
  });

  it('a bad class or a delimiter in the symbol refuses instead of minting a private key', () => {
    const mce = getMarketContextEngine();
    expect(() => mce.getCachedContext('BTC/USD', 'not_a_class' as never)).toThrow();
    expect(() => mce._seedCacheForTests('A|B/USD', 'crypto_spot', 'IMPULSE_EXPANSION', 60)).toThrow();
  });
});
