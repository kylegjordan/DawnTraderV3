/**
 * ════════════════════════════════════════════════════════════════════════════
 * B79.0f — Asset-class resolver collision regression-locks
 * ════════════════════════════════════════════════════════════════════════════
 *
 * Surfaced 2026-05-10 by Kyle: SUI/USD crypto trade was displaying as
 * xStock Spot in the Machine Learning UI. Root cause: 9 USD-quote ticker
 * collisions between Kraken's xStocks universe and Kraken's crypto-spot
 * universe (e.g. Sun Communities `SUI` equity vs Sui Network `SUI` crypto).
 *
 * Resolver semantics (Langston Q1 lock):
 *   - exchange='kraken-equities'                  → xstock_spot (always, no ambiguity)
 *   - exchange='kraken' + 'BASEx/QUOTE'  display  → xstock_spot (display-form survives)
 *   - exchange='kraken' + collision set (no x)    → crypto_spot (B79.0f gate; WARN logged)
 *   - exchange='kraken' + non-collision xStock    → xstock_spot (membership-set fallback)
 *   - exchange='kraken' + plain crypto canonical  → crypto_spot
 *
 * Provenance: 2026-05-10 live Kraken `/0/public/AssetPairs` query intersected
 * with XSTOCK_SPOT_SYMBOLS bases.
 * ════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect, vi, beforeEach, afterEach, beforeAll, afterAll } from 'vitest';
import {
  resolveAssetClass,
  XSTOCK_SPOT_KRAKEN_COLLISIONS,
  XSTOCK_SPOT_REGISTRY,
  XSTOCK_SPOT_SYMBOLS,
  ASSET_CLASSES,
  _replaceXstockUniverse,
  type XstockSpotEntry,
} from '../../../shared/asset-classes';
import { UNIVERSE_BOOTSTRAP_SET } from '../../asset_classes/xstock_spot/universe-bootstrap.js';

const OCTOBER_USD_COLLISIONS = ['CVX/USD','DASH/USD','EDU/USD','MET/USD','OPEN/USD','PEP/USD','SUI/USD','T/USD',
  'A/USD','ADI/USD','CAT/USD','ES/USD','IR/USD','STRK/USD','STX/USD','WELL/USD'];

const originalUniverse = new Map(XSTOCK_SPOT_REGISTRY);

// Seed the DB-backed registry independently of the production guard.
beforeAll(() => {
  const fixture = new Map<string, XstockSpotEntry>();
  // Bootstrap-set first so unit-tests faithfully reflect production fallback state.
  for (const { symbol, entry } of UNIVERSE_BOOTSTRAP_SET) {
    fixture.set(symbol, entry);
  }
  for (const sym of OCTOBER_USD_COLLISIONS) {
    if (!fixture.has(sym)) {
      fixture.set(sym, { name: sym.split('/')[0], sector: 'XLK' });
    }
  }
  fixture.set('GEN/USD', { name: null, sector: 'XLK' });
  fixture.set('BDX/USD', { name: null, sector: 'XLV' });
  _replaceXstockUniverse(fixture);
});

afterAll(() => {
  _replaceXstockUniverse(originalUniverse);
});

const EUR_COLLISIONS = ['CVX/EUR','DASH/EUR','EDU/EUR','MET/EUR','OPEN/EUR','PEP/EUR','SUI/EUR','T/EUR',
  'A/EUR','ADI/EUR','CAT/EUR','ES/EUR','IR/EUR','STRK/EUR','STX/EUR','WELL/EUR'];

describe('B79.0f — XSTOCK_SPOT_KRAKEN_COLLISIONS membership', () => {
  it('contains exactly the reviewed 17 USD and 16 EUR pairs', () => {
    expect(XSTOCK_SPOT_KRAKEN_COLLISIONS).toEqual(
      new Set([...OCTOBER_USD_COLLISIONS, 'GEN/USD', ...EUR_COLLISIONS]),
    );
  });

  it('seeds each documented USD collision in the test registry', () => {
    for (const sym of [...OCTOBER_USD_COLLISIONS, 'GEN/USD']) {
      expect(XSTOCK_SPOT_SYMBOLS.has(sym)).toBe(true);
    }
  });
});

describe('B79.0f — venue and registry precedence for collision pairs', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warnSpy.mockRestore());

  it('GEN/USD on exchange=kraken resolves to crypto_spot and warns despite registry overlap', () => {
    expect(XSTOCK_SPOT_SYMBOLS.has('GEN/USD')).toBe(true);
    expect(resolveAssetClass('GEN/USD', 'kraken')).toBe(ASSET_CLASSES.CRYPTO_SPOT);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('[B79.0f][COLLISION_RESOLVE] symbol=GEN/USD on exchange=kraken'),
    );
  });

  it.each([
    ['GENx/USD', 'kraken'],
    ['GEN/USD', 'kraken-equities'],
  ])('%s on exchange=%s resolves to xstock_spot without a collision warning', (symbol, exchange) => {
    expect(resolveAssetClass(symbol, exchange)).toBe(ASSET_CLASSES.XSTOCK_SPOT);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('BDX/USD on exchange=kraken resolves to xstock_spot without a collision warning', () => {
    expect(XSTOCK_SPOT_SYMBOLS.has('BDX/USD')).toBe(true);
    expect(XSTOCK_SPOT_KRAKEN_COLLISIONS.has('BDX/USD')).toBe(false);
    expect(resolveAssetClass('BDX/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  for (const sym of OCTOBER_USD_COLLISIONS) {
    it(`${sym} on exchange=kraken → crypto_spot (NOT xstock_spot)`, () => {
      const result = resolveAssetClass(sym, 'kraken');
      expect(result).toBe(ASSET_CLASSES.CRYPTO_SPOT);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[B79.0f][COLLISION_RESOLVE]'),
      );
    });
  }

  for (const sym of EUR_COLLISIONS) {
    it(`${sym} on exchange=kraken → crypto_spot (regression-lock for /EUR)`, () => {
      const result = resolveAssetClass(sym, 'kraken');
      expect(result).toBe(ASSET_CLASSES.CRYPTO_SPOT);
    });
  }
});

describe('B79.0f — disambiguating x-suffix forms still resolve to xstock_spot', () => {
  it('SUIx/USD on exchange=kraken → xstock_spot (display form preserved)', () => {
    expect(resolveAssetClass('SUIx/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });

  it('PEPx/USD on exchange=kraken → xstock_spot', () => {
    expect(resolveAssetClass('PEPx/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });

  it('SUI/USD on exchange=kraken-equities → xstock_spot (exchange-driven, no ambiguity)', () => {
    expect(resolveAssetClass('SUI/USD', 'kraken-equities')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });
});

describe('B79.0f — non-collision xStock tickers preserved by membership fast-path', () => {
  it('AAPL/USD on exchange=kraken → xstock_spot (no crypto counterpart on Kraken)', () => {
    expect(resolveAssetClass('AAPL/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });

  it('TSLA/USD on exchange=kraken → xstock_spot', () => {
    expect(resolveAssetClass('TSLA/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });

  it('NVDA/USD on exchange=kraken → xstock_spot', () => {
    expect(resolveAssetClass('NVDA/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });

  it('GLD/USD on exchange=kraken → xstock_spot', () => {
    expect(resolveAssetClass('GLD/USD', 'kraken')).toBe(ASSET_CLASSES.XSTOCK_SPOT);
  });
});

describe('B79.0f — pure crypto pairs unaffected', () => {
  it('BTC/USD on exchange=kraken → crypto_spot', () => {
    expect(resolveAssetClass('BTC/USD', 'kraken')).toBe(ASSET_CLASSES.CRYPTO_SPOT);
  });

  it('ETH/USD on exchange=kraken → crypto_spot', () => {
    expect(resolveAssetClass('ETH/USD', 'kraken')).toBe(ASSET_CLASSES.CRYPTO_SPOT);
  });

  it('SOLUSD raw form on exchange=kraken → crypto_spot', () => {
    expect(resolveAssetClass('SOLUSD', 'kraken')).toBe(ASSET_CLASSES.CRYPTO_SPOT);
  });

  it('XXBTZUSD raw form on exchange=kraken → crypto_spot', () => {
    expect(resolveAssetClass('XXBTZUSD', 'kraken')).toBe(ASSET_CLASSES.CRYPTO_SPOT);
  });
});
