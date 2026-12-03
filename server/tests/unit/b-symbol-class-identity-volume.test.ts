/**
 * B-SYMBOL-CLASS-IDENTITY P9 — the two trade-time volume sources answer per instrument (class + symbol).
 *
 * 1. activeFilterPool.getSymbolVolumeInfo / getFX5DataForSymbol: an entry matches only when its stamped
 *    class equals the caller's, so an xStock sharing a coin's ticker no longer reads the coin's volume or
 *    FX5 snapshot. Positive control: the coin itself still gets its own numbers.
 * 2. marketVolumeCache.getVolume: a class Kraken spot REST does not publish is refused BEFORE any fetch —
 *    counted (getRefusalCount), warned once per input, answered with zero / 'Very Low'. Positive control:
 *    a crypto request does reach the fetch.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { activeFilterPool } from '../../services/active-filter-pool.js';
import { marketVolumeCache } from '../../services/market-volume-cache.js';

describe('B-SYMBOL-CLASS-IDENTITY P9 — filter-pool volume and FX5 reads are per instrument', () => {
  it('the coin reads its own pool entry (positive control)', () => {
    activeFilterPool.addSurvivors('paper', [{
      symbol: 'P9ANT/USD', currentPrice: 2, volume24h: 12_000_000, dailyRange: 3, DI: 61,
    }], true);
    expect(activeFilterPool.getSymbolVolumeInfo('crypto_spot', 'P9ANT/USD', 'paper'))
      .toEqual({ volume24h: 12_000_000, volumeBucket: 'Medium' });
    const fx5 = activeFilterPool.getFX5DataForSymbol('crypto_spot', 'P9ANT/USD', 'paper');
    expect(fx5).not.toBeNull();
    expect(fx5!.volume24h).toBe(12_000_000);
    expect(fx5!.di).toBeCloseTo(61);
  });

  it('an xStock with the same ticker does NOT read the coin entry', () => {
    activeFilterPool.addSurvivors('paper', [{
      symbol: 'P9ANT/USD', currentPrice: 2, volume24h: 12_000_000, dailyRange: 3,
    }], true);
    expect(activeFilterPool.getSymbolVolumeInfo('xstock_spot', 'P9ANT/USD', 'paper'))
      .toEqual({ volume24h: 0, volumeBucket: 'Very Low' });
    expect(activeFilterPool.getFX5DataForSymbol('xstock_spot', 'P9ANT/USD', 'paper')).toBeNull();
  });

  it('the quote-suffix normalisation still finds the coin, and still refuses the other class', () => {
    activeFilterPool.addSurvivors('paper', [{
      symbol: 'P9NANO/USD', currentPrice: 1, volume24h: 2_000_000, dailyRange: 2,
    }], true);
    expect(activeFilterPool.getFX5DataForSymbol('crypto_spot', 'P9NANOUSD', 'paper')?.volume24h).toBe(2_000_000);
    expect(activeFilterPool.getFX5DataForSymbol('xstock_spot', 'P9NANOUSD', 'paper')).toBeNull();
  });
});

describe('B-SYMBOL-CLASS-IDENTITY P9 — market volume cache refuses a class Kraken spot does not publish', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    marketVolumeCache.clear();
  });

  it('an xStock is refused with no fetch, counted, and warned once per input', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const before = marketVolumeCache.getRefusalCount();

    const first = await marketVolumeCache.getVolume('xstock_spot', 'P9XS/USD');
    const second = await marketVolumeCache.getVolume('xstock_spot', 'P9XS/USD');

    expect(first).toEqual({ volume24h: 0, volumeBucket: 'Very Low' });
    expect(second).toEqual({ volume24h: 0, volumeBucket: 'Very Low' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(marketVolumeCache.getRefusalCount()).toBe(before + 2);
    const refusalLines = warnSpy.mock.calls.filter(c => String(c[0]).includes('[VOLUME][REFUSED]') && String(c[0]).includes('P9XS/USD'));
    expect(refusalLines).toHaveLength(1);
  });

  it('an unkeyable input is refused, not thrown', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const before = marketVolumeCache.getRefusalCount();
    await expect(marketVolumeCache.getVolume('not_a_class' as never, 'P9BAD/USD'))
      .resolves.toEqual({ volume24h: 0, volumeBucket: 'Very Low' });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(marketVolumeCache.getRefusalCount()).toBe(before + 1);
  });

  it('a coin DOES reach the fetch (positive control) and is cached under its own key', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      json: async () => ({ error: [], result: { P9COINUSD: { v: ['0', '1000'], c: ['10', '1'] } } }),
    } as unknown as Response);

    const vol = await marketVolumeCache.getVolume('crypto_spot', 'P9COIN/USD');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(vol).toEqual({ volume24h: 10_000, volumeBucket: 'Very Low' });

    // A second read inside the 5-minute window comes from the cache, not another fetch.
    await marketVolumeCache.getVolume('crypto_spot', 'P9COIN/USD');
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // The xStock with the same ticker does not read the coin's cached number.
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await marketVolumeCache.getVolume('xstock_spot', 'P9COIN/USD')).toEqual({ volume24h: 0, volumeBucket: 'Very Low' });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
