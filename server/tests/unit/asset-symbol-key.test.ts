/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) — the instrument key module.
 *
 * Covers: build + parse round-trip, the same ticker in two classes giving two
 * keys, every refusal (unknown / empty / inherited-name class, empty symbol,
 * separator in symbol, non-canonical key), the regex escape of the separator
 * with a negative control, and the universe round-trip check.
 */

import { describe, it, expect } from 'vitest';
import {
  ASSET_SYMBOL_KEY_SEPARATOR,
  AssetSymbolKeyRefusal,
  assetSymbolKey,
  parseAssetSymbolKey,
  escapeRegExpLiteral,
  assertSymbolsRoundTrip,
} from '../../markets/asset-symbol-key';
import { ASSET_CLASSES, isValidAssetClass, type AssetClass } from '../../../shared/asset-classes';

describe('assetSymbolKey', () => {
  it('composes class|normalised symbol', () => {
    expect(assetSymbolKey('crypto_spot', 'BTC/USD')).toBe('crypto_spot|BTC/USD');
    expect(assetSymbolKey('xstock_spot', 'AAPL/USD')).toBe('xstock_spot|AAPL/USD');
  });

  it('normalises the symbol (XBT -> BTC, case, whitespace)', () => {
    expect(assetSymbolKey('crypto_spot', ' xbt/usd ')).toBe('crypto_spot|BTC/USD');
  });

  it('gives the same ticker in two classes two different keys (DASH/USD)', () => {
    const coin = assetSymbolKey('crypto_spot', 'DASH/USD');
    const stock = assetSymbolKey('xstock_spot', 'DASH/USD');
    expect(coin).not.toBe(stock);
    expect(parseAssetSymbolKey(coin)).toEqual({ assetClass: 'crypto_spot', symbol: 'DASH/USD' });
    expect(parseAssetSymbolKey(stock)).toEqual({ assetClass: 'xstock_spot', symbol: 'DASH/USD' });
  });

  it.each([
    ['unknown class', 'nope', 'BTC/USD'],
    ['empty class', '', 'BTC/USD'],
    ['inherited name constructor', 'constructor', 'BTC/USD'],
    ['inherited name toString', 'toString', 'BTC/USD'],
    ['inherited name __proto__', '__proto__', 'BTC/USD'],
    ['empty symbol', 'crypto_spot', ''],
    ['whitespace symbol', 'crypto_spot', '   '],
    ['separator in symbol', 'crypto_spot', 'BTC|USD'],
  ])('refuses: %s', (_label, cls, sym) => {
    expect(() => assetSymbolKey(cls as AssetClass, sym)).toThrow(AssetSymbolKeyRefusal);
  });

  it('refusal messages carry the greppable prefix', () => {
    expect(() => assetSymbolKey('nope' as AssetClass, 'BTC/USD')).toThrow(/^\[ASSET_SYMBOL_KEY\]\[REFUSED\]/);
  });
});

describe('isValidAssetClass (own-property check)', () => {
  it('accepts a registered class (positive control)', () => {
    expect(isValidAssetClass('crypto_spot')).toBe(true);
  });
  it.each(['constructor', 'toString', 'hasOwnProperty', '__proto__', 'valueOf'])(
    'rejects the inherited name %s',
    (name) => {
      expect(isValidAssetClass(name)).toBe(false);
    },
  );
});

describe('parseAssetSymbolKey', () => {
  it('round-trips every built key', () => {
    for (const [cls, sym] of [
      ['crypto_spot', 'ETH/USD'],
      ['xstock_spot', 'BRK.B/USD'],
      ['crypto_spot', 'XBT/EUR'],
    ] as Array<[AssetClass, string]>) {
      const key = assetSymbolKey(cls, sym);
      const parsed = parseAssetSymbolKey(key);
      expect(assetSymbolKey(parsed.assetClass, parsed.symbol)).toBe(key);
    }
  });

  // KD-150 (OBJ-2 success criterion): the round trip covers EVERY class in the
  // registry, perps and reserved classes included, not only the two spot classes.
  it('round-trips a key for every registered class, and every class gives a distinct key', () => {
    const classes = Object.values(ASSET_CLASSES) as AssetClass[];
    expect(classes).toContain('crypto_perp');
    expect(classes).toContain('xstock_perp');
    const keys = new Set<string>();
    for (const cls of classes) {
      const key = assetSymbolKey(cls, 'ETH/USD');
      const parsed = parseAssetSymbolKey(key);
      expect(parsed.assetClass).toBe(cls);
      expect(assetSymbolKey(parsed.assetClass, parsed.symbol)).toBe(key);
      keys.add(key);
    }
    expect(keys.size).toBe(classes.length);
  });

  it.each([
    ['no separator', 'BTC/USD'],
    ['empty class part', '|BTC/USD'],
    ['unknown class', 'nope|BTC/USD'],
    ['inherited-name class', 'constructor|BTC/USD'],
    ['non-canonical symbol (lower case)', 'crypto_spot|btc/usd'],
    ['non-canonical symbol (XBT)', 'crypto_spot|XBT/USD'],
    ['second separator', 'crypto_spot|BTC/USD|x'],
    ['empty symbol part', 'crypto_spot|'],
  ])('refuses: %s', (_label, key) => {
    expect(() => parseAssetSymbolKey(key)).toThrow(AssetSymbolKeyRefusal);
  });
});

describe('escapeRegExpLiteral — the separator is a regex metacharacter', () => {
  it('selects only keys of the named class, and a foreign key is not selected (negative control)', () => {
    const prefix = `${'xstock_spot'}${ASSET_SYMBOL_KEY_SEPARATOR}`;
    const escaped = new RegExp(`^${escapeRegExpLiteral(prefix)}`);
    expect(escaped.test('xstock_spot|AAPL/USD')).toBe(true);
    expect(escaped.test('crypto_spot|AAPL/USD')).toBe(false);
    // Unescaped, `|` is alternation: `^xstock_spot|` matches ANY string via the empty branch.
    const unescaped = new RegExp(`^${prefix}`);
    expect(unescaped.test('crypto_spot|AAPL/USD')).toBe(true);
  });
});

describe('assertSymbolsRoundTrip', () => {
  it('passes canonical symbols', () => {
    expect(() => assertSymbolsRoundTrip(['AAPL/USD', 'BRK.B/USD', 'BTC/USD'], 'test')).not.toThrow();
  });
  it('refuses a non-canonical symbol and names it', () => {
    expect(() => assertSymbolsRoundTrip(['AAPL/USD', 'aaplx/usd'], 'test')).toThrow(/aaplx\/usd -> AAPLX\/USD/);
  });
  // G3a r1 (Langston 1577648738460110991): the guard asserts the builder's full admissibility, so a
  // member the key would refuse dies at the universe load, not in every consumer cycle.
  it('refuses a symbol containing the key separator', () => {
    expect(() => assertSymbolsRoundTrip(['AAPL/USD', 'FOO|BAR'], 'test')).toThrow(/"FOO\|BAR" contains the key separator/);
  });
  it('refuses an empty and a blank symbol', () => {
    expect(() => assertSymbolsRoundTrip([''], 'test')).toThrow(/"" is empty/);
    expect(() => assertSymbolsRoundTrip(['  '], 'test')).toThrow(/"  " is empty/);
  });
  it('every symbol it admits is one the key builder accepts (agreement with assetSymbolKey)', () => {
    for (const s of ['AAPL/USD', 'BRK.B/USD', 'BTC/USD']) {
      expect(() => assertSymbolsRoundTrip([s], 'test')).not.toThrow();
      expect(() => assetSymbolKey('xstock_spot', s)).not.toThrow();
    }
    for (const s of ['', '  ', 'FOO|BAR']) {
      expect(() => assertSymbolsRoundTrip([s], 'test')).toThrow(AssetSymbolKeyRefusal);
      expect(() => assetSymbolKey('xstock_spot', s)).toThrow(AssetSymbolKeyRefusal);
    }
  });
});
