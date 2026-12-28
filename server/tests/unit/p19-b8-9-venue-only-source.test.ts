/**
 * P19-B8.9 — venue-only AT-SOURCE (the cuts + the class-gate + the peek).
 *
 * Pins: (1) isRestFallbackSource — the ONE shared membership that replaced five
 * drifted inline lists; the unrepresentable members (binance_rest, coingecko) are
 * gone with the fetchers. (2) The xstock REST class-gate: a stale xstock-class
 * symbol NEVER produces an outbound fetch — the adapter answers venue-quiet
 * (last_known_good from held cache, or null when empty-handed). (3) and (4) — `isPriceVenueQuiet` and the
 * `peekCachedPrice` display peek — were REMOVED with their last callers by B-DISPLAY-TRIGGER-PRICE (row 3c,
 * 2026-12-27); their tests went with them, and the class-keying test reads the cache entry directly.
 */
import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest';
import {
  livePricingAdapter,
  isRestFallbackSource,
  REST_FALLBACK_SOURCES,
} from '../../services/live-pricing-adapter';
import { _replaceXstockUniverse, type XstockSpotEntry } from '../../../shared/asset-classes';
import { UNIVERSE_BOOTSTRAP_SET } from '../../asset_classes/xstock_spot/universe-bootstrap';

// The xstock universe is DB-populated at boot (B79.0n) — empty in unit tests, so a
// plain-form pair like AAPL/USD would resolve crypto_spot and bypass the class-gate.
// Seed the production Layer-4 bootstrap set, the same post-boot state the gate sees
// (the b79-0f collision suite established this fixture pattern).
beforeAll(() => {
  const fixture = new Map<string, XstockSpotEntry>();
  for (const { symbol, entry } of UNIVERSE_BOOTSTRAP_SET) {
    fixture.set(symbol, entry);
  }
  _replaceXstockUniverse(fixture);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('P19-B8.9: isRestFallbackSource — one membership, five call sites', () => {
  it('admits exactly the representable REST-fallback display sources', () => {
    expect([...REST_FALLBACK_SOURCES]).toEqual(['rest_fallback', 'kraken_rest', 'last_known_good']);
    for (const s of REST_FALLBACK_SOURCES) {
      expect(isRestFallbackSource(s)).toBe(true);
    }
  });
  it('rejects live-venue and retired third-party tags', () => {
    for (const s of ['kraken_ws', 'kraken_equities_ws', 'binance_rest', 'coingecko', 'binance', 'entry_seed', 'mock', '']) {
      expect(isRestFallbackSource(s)).toBe(false);
    }
  });
});

describe('P19-B8.9 (OBJ-2): xstock class-gate — a quiet venue is answered, never re-asked', () => {
  it('a stale xstock cache entry yields last_known_good with ZERO outbound fetches', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    // Seed via the venue write path (plain pair-universe form — the stored-position shape).
    livePricingAdapter.updateCache('AAPL/USD', 'xstock_spot', 214.25, 'kraken_equities_ws');
    vi.advanceTimersByTime(30_000); // well past the 5s display staleness threshold
    const q = await livePricingAdapter.getPriceWithFallback('AAPL/USD', 'xstock_spot', 5000);
    expect(fetchSpy).not.toHaveBeenCalled(); // the structurally-wasted REST ask is GONE
    expect(q).not.toBeNull();
    expect(q!.price).toBe(214.25);
    expect(q!.source).toBe('last_known_good'); // a memory wearing its honest tag
  });

  it('an unknown xstock symbol with no cache yields null — empty-handed honesty, no fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const q = await livePricingAdapter.getPriceWithFallback('HOOD/USD', 'xstock_spot', 5000);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(q).toBeNull();
  });
});

// The cache entry held under (symbol, class), read directly (the display peek that used to serve this was removed, row 3c).
const held = (symbol: string, cls: 'crypto_spot' | 'xstock_spot') =>
  (livePricingAdapter as any).priceCache.get(livePricingAdapter.keyOf(symbol, cls)) as { price: number; source: string } | undefined;

describe('B-SYMBOL-CLASS-IDENTITY P6a: one ticker under two asset classes holds two cache entries', () => {
  it('DASH/USD as crypto_spot and as xstock_spot never overwrite each other', () => {
    livePricingAdapter.updateCache('DASH/USD', 'crypto_spot', 31.5, 'kraken_ws');
    livePricingAdapter.updateCache('DASH/USD', 'xstock_spot', 142.75, 'kraken_equities_ws');
    const crypto = held('DASH/USD', 'crypto_spot');
    const xstock = held('DASH/USD', 'xstock_spot');
    expect(crypto).toBeDefined();
    expect(xstock).toBeDefined();
    expect(crypto!.price).toBe(31.5);
    expect(crypto!.source).toBe('kraken_ws');
    expect(xstock!.price).toBe(142.75);
    expect(xstock!.source).toBe('kraken_equities_ws');
    expect(livePricingAdapter.keyOf('DASH/USD', 'crypto_spot')).not.toBe(livePricingAdapter.keyOf('DASH/USD', 'xstock_spot'));
  });
  it('a bad class refuses at the key rather than resolving one from the symbol', () => {
    expect(() => livePricingAdapter.keyOf('DASH/USD', 'not_a_class' as never)).toThrow();
  });
  // G3a r2 (B) addition 2 (Langston 1577653798019534931): on the WebSocket tick path the symbol is venue-supplied; a
  // refused one is ONE write not made, logged on its 1st, 10th, 100th... occurrence � never a throw out of the tick.
  it('a refused venue symbol is one write not made, logged on a 1/10/100 throttle; a good symbol is still written', () => {
    const warns: string[] = [];
    const spy = vi.spyOn(console, 'warn').mockImplementation((...a: any[]) => { warns.push(a.join(' ')); });
    try {
      for (let i = 0; i < 10; i++) {
        expect(() => livePricingAdapter.updateCache('FOO|BAR', 'crypto_spot', 1, 'kraken_ws')).not.toThrow();
      }
      livePricingAdapter.updateCache('DASH/USD', 'crypto_spot', 33.25, 'kraken_ws');
      const refused = warns.filter(w => w.includes('[LivePricing][updateCache][KEY_REFUSED]'));
      expect(refused).toHaveLength(2);
      expect(refused[0]).toContain('count=1 ');
      expect(refused[1]).toContain('count=10 ');
      expect(refused[0]).toContain('symbol="FOO|BAR"');
      expect(refused[0]).toContain('contains the key separator');
      expect(held('DASH/USD', 'crypto_spot')!.price).toBe(33.25);
    } finally {
      spy.mockRestore();
    }
  });
});
