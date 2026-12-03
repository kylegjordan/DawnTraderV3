/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Directive 11.3B — In-Memory Cost Cache
 * Directive 11.4H.4 — Extended TTL for friction coverage
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * Ultra-lightweight in-memory cache for cost metrics.
 * - Keyed per INSTRUMENT: assetSymbolKey(assetClass, symbol) (B-SYMBOL-CLASS-IDENTITY P10)
 * - Single lane: crypto_spot. Its writers are the crypto scanners' ticker reads; a set
 *   for any other class is REFUSED (counted, warned once, getRefusalCount()).
 *   xStock friction is measured separately (xstock_spot/friction-sample-store).
 * - TTL: 300 seconds (5 minutes) per Directive 11.4H.4
 * - Pure in-memory (nanosecond lookups)
 * - Clamps values to safe ranges
 * - Single source of cost truth across entire runtime
 * - Auto-prunes expired entries on enumeration
 * 
 * Governance Invariants:
 * - C1: Single cache source for all modules
 * - C3: Max bounds ≤ 1%
 * - C4: Cache TTL = 300s per 11.4H.4 (previously 60s)
 * 
 * DO NOT MODIFY without architectural review.
 * ══════════════════════════════════════════════════════════════════════════════
 */

import {
  MAX_COST_BOUND,
  DEFAULT_SLIPPAGE,
  DEFAULT_SPREAD,
} from '../../config/exchange-defaults.js';
import { assetSymbolKey } from '../../markets/asset-symbol-key.js';
import type { AssetClass } from '../../../shared/asset-classes.js';

// P19-B7.2a (#330): the FEE no longer lives in this cache AT ALL. The cache's
// charter is per-symbol MEASURED microstructure (spread; slippage default) —
// the fee is a per-CLASS governed fact owned by the B-4.5 single merge site
// (cost-model.getFrictionForAssetClass), composed at READ time by every
// consumer. `resolveCryptoTakerFee` (the second fee resolver) is DELETED;
// the governed fee can no longer be clamped or served stale by construction
// (it never enters setCostMetrics, where MAX_COST_BOUND lives).

export interface CostMetrics {
  slippage: number;
  spread: number;
}

// B-SYMBOL-CLASS-IDENTITY P10: each entry carries the instrument it was measured for, so a
// reader that needs one class (the AMR friction sample) filters on the stamped class instead
// of re-deriving it from the ticker, and a coin and a same-ticker xStock can never share a row.
interface CacheEntry {
  v: CostMetrics;
  t: number;
  assetClass: AssetClass;
  symbol: string;
}

export interface CachedInstrument {
  assetClass: AssetClass;
  symbol: string;
}

const CACHE_TTL_MS = 300_000; // Directive 11.4H.4: Extended to 5 minutes for full coverage
// keyed by assetSymbolKey(assetClass, symbol)
const cache = new Map<string, CacheEntry>();

// The one class this cache holds measurements for. Its writers (market-scanner,
// fx5-scanner) read Kraken spot tickers, which publish crypto pairs only.
const CACHE_CLASS: AssetClass = 'crypto_spot';

// Refusal counter WITH a reader: the [COST-CACHE][REFUSED] warn (once per distinct input)
// and getRefusalCount().
let refusals = 0;
const refusedInputs = new Set<string>();

function refuse(assetClass: string, symbol: string, reason: string): null {
  refusals++;
  const input = `${assetClass}\u0000${symbol}`;
  if (!refusedInputs.has(input)) {
    refusedInputs.add(input);
    console.warn(`[B-SYMBOL-CLASS-IDENTITY][COST-CACHE][REFUSED] class=${assetClass} symbol=${symbol} (total refusals ${refusals}): ${reason}`);
  }
  return null;
}

/** Reader for the refusal counter (B-SYMBOL-CLASS-IDENTITY P10). */
export function getRefusalCount(): number {
  return refusals;
}

/** The instrument key, or null when the input cannot be keyed (a reader never throws). */
function keyOf(assetClass: AssetClass, symbol: string): string | null {
  try {
    return assetSymbolKey(assetClass, symbol);
  } catch {
    return null;
  }
}

let observabilityInterval: NodeJS.Timeout | null = null;

function isExpired(entry: CacheEntry): boolean {
  return Date.now() - entry.t >= CACHE_TTL_MS;
}

function pruneExpiredEntries(): void {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (now - entry.t >= CACHE_TTL_MS) {
      cache.delete(key);
    }
  }
}

export function getCostMetrics(assetClass: AssetClass, symbol: string): CostMetrics | null {
  const key = keyOf(assetClass, symbol);
  if (key === null) return null;
  const item = cache.get(key);
  if (item && !isExpired(item)) {
    return item.v;
  }
  if (item && isExpired(item)) {
    cache.delete(key);
  }
  return null;
}

// B-5.1 (#223): once-per-symbol-per-5min throttle for crossed-quote rejects —
// crossed books can persist for seconds and the writers run per-scan.
const SPREAD_REJECT_LOG_INTERVAL_MS = 5 * 60 * 1000;
const spreadRejectLoggedAt = new Map<string, number>();

/**
 * B-5.1 (#223): a NEGATIVE spread is a crossed/stale-book NON-measurement
 * (root cause: scanners compute (ask−bid)/bid straight from the ticker;
 * observed avgSpread −0.11% across 673 entries pre-B-5). Field-level drop:
 *   - existing fresh entry → sibling fields update, spread retains the prior
 *     good measurement;
 *   - NO existing entry → the write is REJECTED (returns null, nothing
 *     cached): default-stamping would inflate the friction sampler's n with
 *     an invented "measurement"; the readers' cache-miss path is the honest
 *     state. (Pinned: pre-audit Note-2; whole-write drop on first-write-
 *     crossed is intended — a crossed book taints the entire quote read.)
 *   - ZERO spread stays accepted (locked book = legitimate measurement).
 * B-SYMBOL-CLASS-IDENTITY P10: the write names its instrument; a class other than
 * crypto_spot, or an unkeyable input, is refused before anything is cached (returns null).
 */
export function setCostMetrics(assetClass: AssetClass, symbol: string, data: Partial<CostMetrics>): CostMetrics | null {
  let key: string;
  try {
    key = assetSymbolKey(assetClass, symbol);
  } catch (err) {
    return refuse(String(assetClass), symbol, err instanceof Error ? err.message : String(err));
  }
  if (assetClass !== CACHE_CLASS) {
    return refuse(assetClass, symbol, `the cost cache holds ${CACHE_CLASS} measurements only — not cached`);
  }
  let spreadIn = data.spread;
  if (spreadIn !== undefined && spreadIn < 0) {
    const nowTs = Date.now();
    if (nowTs - (spreadRejectLoggedAt.get(key) ?? 0) > SPREAD_REJECT_LOG_INTERVAL_MS) {
      console.warn(`[CostCache][B-5.1] crossed-quote spread rejected for ${symbol} (${spreadIn}) — non-measurement, not cached`);
      spreadRejectLoggedAt.set(key, nowTs);
    }
    const existing = cache.get(key);
    if (!existing || isExpired(existing)) {
      return null; // first-write-crossed: nothing to retain, nothing fabricated
    }
    spreadIn = existing.v.spread; // prior good measurement retained
  }
  const clamped: CostMetrics = {
    // The clamp bounds MEASURED quantities only (a bad tick can blow out a
    // spread/slippage reading) — the governed fee never passes through here
    // (P19-B7.2a; the B-4.5 buried-clamp anti-pattern closed on the default path).
    slippage: Math.min(data.slippage ?? DEFAULT_SLIPPAGE, MAX_COST_BOUND),
    spread: Math.min(spreadIn ?? DEFAULT_SPREAD, MAX_COST_BOUND),
  };
  cache.set(key, { v: clamped, t: Date.now(), assetClass, symbol });
  return clamped;
}

// Typed to crypto_spot: the defaults it seeds are the crypto lane's, and every other class
// is refused by setCostMetrics.
export function getOrSetCostMetrics(assetClass: 'crypto_spot', symbol: string): CostMetrics {
  const cached = getCostMetrics(assetClass, symbol);
  if (cached) return cached;
  // B-4.5: DEFAULT_COST_BUNDLE retired (it embedded the static fee).
  // B-5.1: spread here is DEFAULT_SPREAD (≥0) — the negative-reject path is
  // unreachable, so the non-null assertion is sound.
  // P19-B7.2a: no fee seeded — the fee is composed at read time by consumers.
  // B-SYMBOL-CLASS-IDENTITY P10: an unkeyable symbol (empty, or containing the key
  // separator) is refused by setCostMetrics; this getter must not answer with null as a
  // CostMetrics, so it answers with the defaults it would have seeded, uncached.
  return setCostMetrics(assetClass, symbol, {
    slippage: DEFAULT_SLIPPAGE,
    spread: DEFAULT_SPREAD,
  }) ?? { slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD };
}

export function getCacheTTLRemaining(assetClass: AssetClass, symbol: string): number {
  const key = keyOf(assetClass, symbol);
  if (key === null) return 0;
  const item = cache.get(key);
  if (!item) return 0;
  if (isExpired(item)) {
    cache.delete(key);
    return 0;
  }
  const remaining = CACHE_TTL_MS - (Date.now() - item.t);
  return Math.max(0, Math.floor(remaining / 1000));
}

export function getCacheSize(): number {
  pruneExpiredEntries();
  return cache.size;
}

// B-SYMBOL-CLASS-IDENTITY P10: replaces getAllCachedSymbols (which returned bare keys and
// left each reader to guess the class from the ticker). Each entry names its own instrument.
export function getAllCachedEntries(): CachedInstrument[] {
  pruneExpiredEntries();
  return Array.from(cache.values(), (e) => ({ assetClass: e.assetClass, symbol: e.symbol }));
}

// P19-B7.2a: getCacheStats reports MEASURED stats only (the cache's charter).
// The fee-bearing shape the 4 production stat readers consume (tec-costs API,
// cost-telemetry, routes cost-diagnostics, the cost-drift monitor) moved to
// cost-model.getCostCacheStatsWithFee(), which composes avgFee from the B-4.5
// merge site (this file cannot import cost-model — circular).
export function getCacheStats(): {
  symbolCount: number;
  avgSlippage: number;
  avgSpread: number;
} {
  pruneExpiredEntries();

  const entries = Array.from(cache.values());
  if (entries.length === 0) {
    return {
      symbolCount: 0,
      avgSlippage: DEFAULT_SLIPPAGE,
      avgSpread: DEFAULT_SPREAD,
    };
  }

  const sumSlippage = entries.reduce((sum, e) => sum + e.v.slippage, 0);
  const sumSpread = entries.reduce((sum, e) => sum + e.v.spread, 0);

  return {
    symbolCount: entries.length,
    avgSlippage: sumSlippage / entries.length,
    avgSpread: sumSpread / entries.length,
  };
}

export function clearCostCache(): void {
  cache.clear();
  console.log('[11.3B][CostCache] Cache cleared');
}

export function startObservabilityLoop(): void {
  if (observabilityInterval) return;
  
  observabilityInterval = setInterval(() => {
    pruneExpiredEntries();
    const stats = getCacheStats();
    if (stats.symbolCount > 0) {
      console.log(
        `[CostEngine] avgSlip=${(stats.avgSlippage * 100).toFixed(2)}% ` +
        `avgSpread=${(stats.avgSpread * 100).toFixed(2)}% ` +
        `(symbols=${stats.symbolCount})` // P19-B7.2a: fee dropped (governed per-class fact, not a cache measurement)
      );
    }
  }, 60_000);
  
  console.log('[11.3B][CostCache] Observability loop started (60s interval)');
}

export function stopObservabilityLoop(): void {
  if (observabilityInterval) {
    clearInterval(observabilityInterval);
    observabilityInterval = null;
    console.log('[11.3B][CostCache] Observability loop stopped');
  }
}

export function setEntryTimestamp(assetClass: AssetClass, symbol: string, timestamp: number): void {
  const key = keyOf(assetClass, symbol);
  if (key === null) return;
  const item = cache.get(key);
  if (item) {
    item.t = timestamp;
  }
}

export { CACHE_TTL_MS, MAX_COST_BOUND };
