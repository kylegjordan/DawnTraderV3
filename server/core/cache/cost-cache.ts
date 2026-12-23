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

/**
 * B-PROVENANCE-LOSS-CENSUS P3 (#976, #951): WHERE EACH VALUE CAME FROM, PER FIELD.
 *
 * Before this, an entry was `{ v, t }` and no reader could tell a measured spread from a
 * scanner's fallback constant, a seeded default, a value retained across a crossed book, or a
 * clamp — `t` is the TTL clock and is refreshed by every write, so a retained or seeded value
 * looked exactly as fresh as a measurement (pre-audit §2, the five ways).
 *   - spread `measured`        — the writer computed it from a quote this write;
 *   - spread `retained`        — a crossed book kept a prior MEASURED spread (B-5.1); its age is
 *                                `spreadMeasuredAt`, never `t`;
 *   - spread `scanner_default` — the writer had no quote and stored its own fallback;
 *   - spread `seed_default`    — `getOrSetCostMetrics` seeded `DEFAULT_SPREAD` on a miss.
 * A retain copies the EXISTING source and time, so a retained seed stays a seed and a retained
 * fallback stays a fallback; only a retained measurement reads `retained`.
 *   - slippage `measured` only when a writer states it AND supplies the value; otherwise `default`.
 *     (At this ref no production writer measures slippage — every live entry reads `default`.)
 * Values are unchanged: `getCostMetrics` still returns `CostMetrics`. The marks are read through
 * `getCostProvenance` / `getOrSetCostProvenance` only.
 */
export type SpreadSource = 'measured' | 'retained' | 'scanner_default' | 'seed_default';
export type SlippageSource = 'measured' | 'default';
/** What a WRITER states about the values it passes. `retained` is never stated — the cache derives it. */
export interface CostWriteProvenance {
  spread: Exclude<SpreadSource, 'retained'>;
  slippage: SlippageSource;
}
export interface CostProvenance {
  src: { spread: SpreadSource; slippage: SlippageSource };
  /** When the spread was last MEASURED (epoch ms); null when it never was (a default). */
  spreadMeasuredAt: number | null;
  /** True when the stored value is MAX_COST_BOUND because the input exceeded it. */
  clamped: { spread: boolean; slippage: boolean };
}

// B-SYMBOL-CLASS-IDENTITY P10: each entry carries the instrument it was measured for, so a
// reader that needs one class (the AMR friction sample) filters on the stamped class instead
// of re-deriving it from the ticker, and a coin and a same-ticker xStock can never share a row.
interface CacheEntry {
  v: CostMetrics;
  t: number;
  assetClass: AssetClass;
  symbol: string;
  prov: CostProvenance;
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
 * B-PROVENANCE-LOSS-CENSUS P3: `provenance` is REQUIRED — every writer states where its values
 * came from (no default; a defaulted provenance would be the very relabel this mark exists to end).
 */
export function setCostMetrics(
  assetClass: AssetClass,
  symbol: string,
  data: Partial<CostMetrics>,
  provenance: CostWriteProvenance,
): CostMetrics | null {
  let key: string;
  try {
    key = assetSymbolKey(assetClass, symbol);
  } catch (err) {
    return refuse(String(assetClass), symbol, err instanceof Error ? err.message : String(err));
  }
  if (assetClass !== CACHE_CLASS) {
    return refuse(assetClass, symbol, `the cost cache holds ${CACHE_CLASS} measurements only — not cached`);
  }
  const now = Date.now();
  let spreadIn = data.spread;
  // An absent spread falls to DEFAULT_SPREAD below, whatever the writer stated.
  let spreadSrc: SpreadSource = spreadIn === undefined ? 'seed_default' : provenance.spread;
  let spreadMeasuredAt: number | null = spreadSrc === 'measured' ? now : null;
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
    // P3: the retained value keeps the source and age it already had (a retained seed is still a seed).
    spreadSrc = existing.prov.src.spread === 'measured' ? 'retained' : existing.prov.src.spread;
    spreadMeasuredAt = existing.prov.spreadMeasuredAt;
  }
  const slippageIn = data.slippage ?? DEFAULT_SLIPPAGE;
  const spreadRaw = spreadIn ?? DEFAULT_SPREAD;
  const clamped: CostMetrics = {
    // The clamp bounds MEASURED quantities only (a bad tick can blow out a
    // spread/slippage reading) — the governed fee never passes through here
    // (P19-B7.2a; the B-4.5 buried-clamp anti-pattern closed on the default path).
    slippage: Math.min(slippageIn, MAX_COST_BOUND),
    spread: Math.min(spreadRaw, MAX_COST_BOUND),
  };
  const prov: CostProvenance = {
    src: {
      spread: spreadSrc,
      slippage: data.slippage !== undefined && provenance.slippage === 'measured' ? 'measured' : 'default',
    },
    spreadMeasuredAt,
    clamped: { spread: spreadRaw > MAX_COST_BOUND, slippage: slippageIn > MAX_COST_BOUND },
  };
  cache.set(key, { v: clamped, t: now, assetClass, symbol, prov });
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
  }, SEED_PROVENANCE) ?? { slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD };
}

const SEED_PROVENANCE: CostWriteProvenance = { spread: 'seed_default', slippage: 'default' };
const UNCACHED_SEED_PROVENANCE: CostProvenance = {
  src: { spread: 'seed_default', slippage: 'default' },
  spreadMeasuredAt: null,
  clamped: { spread: false, slippage: false },
};

/** B-PROVENANCE-LOSS-CENSUS P3: the marks of a live entry, or null on a miss or an expired entry. */
export function getCostProvenance(assetClass: AssetClass, symbol: string): CostProvenance | null {
  const key = keyOf(assetClass, symbol);
  if (key === null) return null;
  const item = cache.get(key);
  if (!item || isExpired(item)) return null;
  return item.prov;
}

/**
 * B-PROVENANCE-LOSS-CENSUS P3/P4: `getOrSetCostMetrics` with its provenance, for the diagnostic
 * readers that report what they serve. `cached: false` is the unkeyable-symbol path, which
 * answers the defaults without caching them (it is still a seed).
 */
export function getOrSetCostProvenance(assetClass: 'crypto_spot', symbol: string): {
  metrics: CostMetrics;
  provenance: CostProvenance;
  cached: boolean;
} {
  const metrics = getOrSetCostMetrics(assetClass, symbol);
  const provenance = getCostProvenance(assetClass, symbol);
  return provenance
    ? { metrics, provenance, cached: true }
    : { metrics, provenance: UNCACHED_SEED_PROVENANCE, cached: false };
}

/** P4: live entries counted by spread source (the observability line and the diagnostics). */
export function getSpreadSourceCounts(): Record<SpreadSource, number> {
  pruneExpiredEntries();
  const counts: Record<SpreadSource, number> = { measured: 0, retained: 0, scanner_default: 0, seed_default: 0 };
  for (const e of cache.values()) counts[e.prov.src.spread]++;
  return counts;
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
      const src = getSpreadSourceCounts();
      console.log(
        `[CostEngine] avgSlip=${(stats.avgSlippage * 100).toFixed(2)}% ` +
        `avgSpread=${(stats.avgSpread * 100).toFixed(2)}% ` +
        `(symbols=${stats.symbolCount})` + // P19-B7.2a: fee dropped (governed per-class fact, not a cache measurement)
        // B-PROVENANCE-LOSS-CENSUS P4: how many of those spreads were measured.
        ` spreadSrc measured=${src.measured} retained=${src.retained} scanner_default=${src.scanner_default} seed_default=${src.seed_default}`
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
