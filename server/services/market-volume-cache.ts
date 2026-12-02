/**
 * Phase 8.8.3-I10: Market Volume Cache
 * 
 * Provides 5-minute cached volume data from Kraken as fallback
 * when FX5 volume metadata is not available at trade creation.
 * 
 * Key design principles:
 * - No per-tick volume fetching
 * - No per-refresh REST calls
 * - Volume is a trade-time attribute, not a live metric
 */

import { toKrakenRest } from '../markets/kraken-symbol-resolver.js';
import { assetSymbolKey } from '../markets/asset-symbol-key.js';
import type { AssetClass } from '../../shared/asset-classes.js';

const VOLUME_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface VolumeCacheEntry {
  volume24h: number;
  volumeBucket: 'High' | 'Medium' | 'Low' | 'Very Low';
  timestamp: number;
}

type VolumeResult = { volume24h: number; volumeBucket: 'High' | 'Medium' | 'Low' | 'Very Low' };

// B-SYMBOL-CLASS-IDENTITY P9: the one venue this cache fetches from is Kraken SPOT REST, which publishes crypto
// pairs only. Before this change an xStock reached the fetch, failed (not a Kraken spot pair) and was cached as 0
// under its BARE ticker, where a coin sharing that ticker would read it for the next 5 minutes. So the
// class is stated by the caller, the maps are keyed by assetSymbolKey(class, symbol), and a class this venue does
// not publish is REFUSED before any fetch: counted, warned once per instrument, answered with the same zero
// volume / 'Very Low' that class used to get from the error path — never another class's number.
const VENUE_CLASS: AssetClass = 'crypto_spot';
const VERY_LOW: VolumeResult = { volume24h: 0, volumeBucket: 'Very Low' };

class MarketVolumeCache {
  // keyed by assetSymbolKey(assetClass, symbol) (B-SYMBOL-CLASS-IDENTITY P9)
  private cache: Map<string, VolumeCacheEntry> = new Map();
  private pendingFetches: Map<string, Promise<VolumeCacheEntry>> = new Map();
  // Refusal counter WITH a reader: the [VOLUME][REFUSED] warn line (once per distinct input) and getRefusalCount().
  private refusals = 0;
  private refusedInputs = new Set<string>();

  /**
   * Classify volume into buckets per spec:
   * >= $5M = High
   * >= $500K = Medium
   * >= $50K = Low
   * < $50K = Very Low
   */
  classifyVolume(volume: number): 'High' | 'Medium' | 'Low' | 'Very Low' {
    if (volume >= 5_000_000) return 'High';
    if (volume >= 500_000) return 'Medium';
    if (volume >= 50_000) return 'Low';
    return 'Very Low';
  }

  /**
   * Get cached volume entry if still valid
   */
  private getCachedEntry(key: string): VolumeCacheEntry | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    const now = Date.now();
    if (now - entry.timestamp > VOLUME_CACHE_TTL_MS) {
      this.cache.delete(key);
      return null;
    }
    
    return entry;
  }

  /**
   * Set volume in cache, under the instrument key
   */
  private setVolume(key: string, volume24h: number): VolumeCacheEntry {
    const entry: VolumeCacheEntry = {
      volume24h,
      volumeBucket: this.classifyVolume(volume24h),
      timestamp: Date.now()
    };
    this.cache.set(key, entry);
    return entry;
  }

  private refuse(assetClass: string, symbol: string, reason: string): VolumeResult {
    this.refusals++;
    const input = `${assetClass}\u0000${symbol}`;
    if (!this.refusedInputs.has(input)) {
      this.refusedInputs.add(input);
      console.warn(`[B-SYMBOL-CLASS-IDENTITY][VOLUME][REFUSED] class=${assetClass} symbol=${symbol} (total refusals ${this.refusals}): ${reason}`);
    }
    return { ...VERY_LOW };
  }

  /** Reader for the refusal counter (B-SYMBOL-CLASS-IDENTITY P9). */
  getRefusalCount(): number {
    return this.refusals;
  }

  /**
   * Get volume for an instrument - returns cached value or fetches from Kraken.
   * Never throws: an unkeyable input or a class Kraken spot does not publish is refused (see refuse()).
   */
  async getVolume(assetClass: AssetClass, symbol: string): Promise<VolumeResult> {
    let key: string;
    try {
      key = assetSymbolKey(assetClass, symbol);
    } catch (err) {
      return this.refuse(String(assetClass), symbol, err instanceof Error ? err.message : String(err));
    }
    if (assetClass !== VENUE_CLASS) {
      return this.refuse(assetClass, symbol, `Kraken spot REST publishes ${VENUE_CLASS} only — no fetch`);
    }

    // Check cache first
    const cached = this.getCachedEntry(key);
    if (cached) {
      return { volume24h: cached.volume24h, volumeBucket: cached.volumeBucket };
    }

    // Check if there's already a pending fetch for this instrument
    const pending = this.pendingFetches.get(key);
    if (pending) {
      const result = await pending;
      return { volume24h: result.volume24h, volumeBucket: result.volumeBucket };
    }

    // Fetch from Kraken
    const fetchPromise = this.fetchFromKraken(key, symbol);
    this.pendingFetches.set(key, fetchPromise);
    
    try {
      const result = await fetchPromise;
      return { volume24h: result.volume24h, volumeBucket: result.volumeBucket };
    } finally {
      this.pendingFetches.delete(key);
    }
  }

  /**
   * Fetch volume from Kraken REST API
   */
  private async fetchFromKraken(key: string, symbol: string): Promise<VolumeCacheEntry> {
    try {
      // Convert canonical symbol (BTC/USD) to Kraken format (XXBTZUSD)
      const krakenSymbol = toKrakenRest(symbol);
      
      const response = await fetch(`https://api.kraken.com/0/public/Ticker?pair=${krakenSymbol}`);
      const data = await response.json();
      
      if (data.error && data.error.length > 0) {
        console.warn(`[I10-VolumeCache] Kraken API error for ${symbol}: ${data.error.join(', ')}`);
        return this.setVolume(key, 0);
      }
      
      // Get the first result key (Kraken returns the pair under its internal name)
      const resultKeys = Object.keys(data.result || {});
      if (resultKeys.length === 0) {
        console.warn(`[I10-VolumeCache] No ticker data for ${symbol}`);
        return this.setVolume(key, 0);
      }
      
      const ticker = data.result[resultKeys[0]];
      // v[1] is 24h volume in base currency, we need USD volume
      // p[1] is 24h VWAP, we can use c[0] (last price) as approximation
      const volume24hBase = parseFloat(ticker.v?.[1] || '0');
      const lastPrice = parseFloat(ticker.c?.[0] || '0');
      const volume24hUsd = volume24hBase * lastPrice;
      
      console.log(`[I10-VolumeCache] Fetched ${symbol}: Vol=$${(volume24hUsd/1000000).toFixed(2)}M`);
      
      return this.setVolume(key, volume24hUsd);
    } catch (error) {
      console.error(`[I10-VolumeCache] Error fetching volume for ${symbol}:`, error);
      return this.setVolume(key, 0);
    }
  }

  /**
   * Clear the cache
   */
  clear(): void {
    this.cache.clear();
    console.log('[I10-VolumeCache] Cache cleared');
  }

}

export const marketVolumeCache = new MarketVolumeCache();
