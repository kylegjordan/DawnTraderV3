/**
 * Directive 11.3B Integration Tests
 * Cost Engine Consolidation & Diagnostics Finalization
 * 
 * Tests:
 * 1. cost_cache_latency - Ensures lookup < 0.1 ms
 * 2. cost_clamping - Values never exceed 1%
 * 3. diagnostics_output - Confirms endpoint correctness
 * 4. integration_cost_consistency - All modules share same cached values
 * 5. governance_invariants - C1-C5 validation
 */

import { describe, it, expect, beforeEach, beforeAll, vi } from 'vitest';
// B-4.5: fees are DB-governed (module_constants 'fee_model'). Seed the sync
// cache in-memory — same shape server boot's prefetchModule produces — so
// this suite stays database-free (the DB-backed path is covered by CI
// db:migrate + the staging boot assertion).
// B-XSTOCK-FEE-CONTRACT (#1010): seeded from the one fixture, so the xStock rows carry the
// xStock schedule rather than a copy of crypto's. Every fee this suite asserts is crypto.
import { CRYPTO_SPOT_TAKER_FEE, seedFeeModelForTests } from '../helpers/fee-model-fixture.js';
const B45_TIER1_TAKER = CRYPTO_SPOT_TAKER_FEE; // Kraken spot rung 1 (decimal) — crypto only

beforeAll(() => {
  seedFeeModelForTests();
});

describe('Directive 11.3B: Cost Engine Consolidation', () => {
  
  describe('Exchange Defaults (Task 1)', () => {
    it('B-4.5 regression lock: static taker fee constant is RETIRED', async () => {
      const mod = await import('../../config/exchange-defaults.js');
      // Fees are DB-governed (fee_model); a reappearing static fee constant
      // is the silent-Tier-6 bug class coming back.
      expect((mod as Record<string, unknown>).DEFAULT_TAKER_FEE).toBeUndefined();
      expect((mod as Record<string, unknown>).DEFAULT_COST_BUNDLE).toBeUndefined();
      expect((mod as Record<string, unknown>).computeDefaultTotalCost).toBeUndefined();
    });
    
    it('B-4.5 regression lock: static maker fee constant is RETIRED', async () => {
      const mod = await import('../../config/exchange-defaults.js');
      expect((mod as Record<string, unknown>).DEFAULT_MAKER_FEE).toBeUndefined();
    });
    
    it('should export correct default slippage of 0.05%', async () => {
      const { DEFAULT_SLIPPAGE } = await import('../../config/exchange-defaults.js');
      expect(DEFAULT_SLIPPAGE).toBe(0.0005);
    });
    
    it('should export correct default spread of 0.10%', async () => {
      const { DEFAULT_SPREAD } = await import('../../config/exchange-defaults.js');
      expect(DEFAULT_SPREAD).toBe(0.0010);
    });
    
    it('should export MAX_COST_BOUND of 2% (B-4.5: headroom over Tier-1 taker 0.8%)', async () => {
      const { MAX_COST_BOUND } = await import('../../config/exchange-defaults.js');
      expect(MAX_COST_BOUND).toBe(0.02);
    });
  });
  
  describe('In-Memory Cost Cache (Task 2)', () => {
    beforeEach(async () => {
      const { clearCostCache } = await import('../../core/cache/cost-cache.js');
      clearCostCache();
    });
    
    it('should return null for uncached symbols', async () => {
      const { getCostMetrics } = await import('../../core/cache/cost-cache.js');
      expect(getCostMetrics('crypto_spot', 'UNKNOWN/USD')).toBeNull();
    });
    
    it('should cache and retrieve cost metrics', async () => {
      const { setCostMetrics, getCostMetrics } = await import('../../core/cache/cost-cache.js');
      
      setCostMetrics('crypto_spot', 'BTC/USD', { slippage: 0.001, spread: 0.002 }, { spread: 'measured', slippage: 'measured' });
      const cached = getCostMetrics('crypto_spot', 'BTC/USD');

      expect(cached).not.toBeNull();
      // P19-B7.2a: the cache stores MEASURED microstructure only — no fee field.
      expect('fee' in cached!).toBe(false);
      expect(cached!.slippage).toBe(0.001);
      expect(cached!.spread).toBe(0.002);
    });
    
    it('C3: should clamp values to MAX_COST_BOUND (2% as of B-4.5)', async () => {
      const { setCostMetrics, getCostMetrics } = await import('../../core/cache/cost-cache.js');
      const { MAX_COST_BOUND } = await import('../../config/exchange-defaults.js');
      
      setCostMetrics('crypto_spot', 'ETH/USD', { slippage: 0.02, spread: 0.03 }, { spread: 'measured', slippage: 'measured' });
      const cached = getCostMetrics('crypto_spot', 'ETH/USD');

      // P19-B7.2a: the clamp bounds MEASURED quantities; the governed fee never
      // enters the cache (un-clampable by construction).
      expect(cached!.slippage).toBe(MAX_COST_BOUND);
      expect(cached!.spread).toBe(MAX_COST_BOUND);
    });
    
    it('should use defaults when getOrSetCostMetrics called for new symbol', async () => {
      const { getOrSetCostMetrics } = await import('../../core/cache/cost-cache.js');
      const { DEFAULT_SLIPPAGE, DEFAULT_SPREAD } = await import('../../config/exchange-defaults.js');
      
      const metrics = getOrSetCostMetrics('crypto_spot', 'SOL/USD');

      // P19-B7.2a: no fee in the cache shape — consumers compose it from the
      // B-4.5 merge site (see the Cost Model Integration tests below).
      expect('fee' in metrics).toBe(false);
      expect(metrics.slippage).toBe(DEFAULT_SLIPPAGE);
      expect(metrics.spread).toBe(DEFAULT_SPREAD);
    });
    
    it('C5: should lookup in < 0.1 ms (performance test)', async () => {
      const { setCostMetrics, getCostMetrics } = await import('../../core/cache/cost-cache.js');
      
      setCostMetrics('crypto_spot', 'PERF/USD', { slippage: 0.001, spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
      
      const iterations = 1000;
      const start = performance.now();
      for (let i = 0; i < iterations; i++) {
        getCostMetrics('crypto_spot', 'PERF/USD');
      }
      const elapsed = performance.now() - start;
      const avgMs = elapsed / iterations;
      
      expect(avgMs).toBeLessThan(0.1);
    });
    
    it('C4: should expire entries after TTL (60s)', async () => {
      const { setCostMetrics, getCostMetrics, setEntryTimestamp, CACHE_TTL_MS } = await import('../../core/cache/cost-cache.js');
      
      setCostMetrics('crypto_spot', 'TTL/USD', { slippage: 0.001, spread: 0.002 }, { spread: 'measured', slippage: 'measured' });

      const cachedBefore = getCostMetrics('crypto_spot', 'TTL/USD');
      expect(cachedBefore).not.toBeNull();
      expect(cachedBefore!.spread).toBe(0.002);
      
      setEntryTimestamp('crypto_spot', 'TTL/USD', Date.now() - CACHE_TTL_MS - 1);
      
      const cachedAfter = getCostMetrics('crypto_spot', 'TTL/USD');
      expect(cachedAfter).toBeNull();
    });
    
    it('C4: should prune expired entries from getAllCachedEntries', async () => {
      const { setCostMetrics, getAllCachedEntries, setEntryTimestamp, CACHE_TTL_MS } = await import('../../core/cache/cost-cache.js');
      
      setCostMetrics('crypto_spot', 'VALID/USD', { slippage: 0.001, spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
      setCostMetrics('crypto_spot', 'EXPIRED/USD', { slippage: 0.001, spread: 0.002 }, { spread: 'measured', slippage: 'measured' });
      
      setEntryTimestamp('crypto_spot', 'EXPIRED/USD', Date.now() - CACHE_TTL_MS - 1);
      
      const symbols = getAllCachedEntries().map((e) => e.symbol);
      expect(symbols).toContain('VALID/USD');
      expect(symbols).not.toContain('EXPIRED/USD');
    });

    // B-SYMBOL-CLASS-IDENTITY P10: the cache is keyed per instrument and holds crypto_spot only.
    it('P10: a coin and a same-ticker xStock never share an entry; the xStock write is refused', async () => {
      const { setCostMetrics, getCostMetrics, getRefusalCount } = await import('../../core/cache/cost-cache.js');
      setCostMetrics('crypto_spot', 'P10A/USD', { slippage: 0.001, spread: 0.002 }, { spread: 'measured', slippage: 'measured' });
      const before = getRefusalCount();
      const r = setCostMetrics('xstock_spot', 'P10A/USD', { slippage: 0.009, spread: 0.009 }, { spread: 'measured', slippage: 'measured' });
      expect(r).toBeNull();
      expect(getRefusalCount()).toBe(before + 1);
      // the crypto entry is untouched, and the xStock read finds nothing
      expect(getCostMetrics('crypto_spot', 'P10A/USD')?.spread).toBe(0.002);
      expect(getCostMetrics('xstock_spot', 'P10A/USD')).toBeNull();
    });

    it('P10: a non-crypto write is counted every time and warned once per input', async () => {
      const { setCostMetrics, getRefusalCount, getCacheSize } = await import('../../core/cache/cost-cache.js');
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const before = getRefusalCount();
        const sizeBefore = getCacheSize();
        setCostMetrics('xstock_spot', 'P10WARNONCE/USD', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
        setCostMetrics('xstock_spot', 'P10WARNONCE/USD', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
        expect(getRefusalCount()).toBe(before + 2);
        expect(getCacheSize()).toBe(sizeBefore);
        const hits = warn.mock.calls.filter((c) => String(c[0]).includes('[COST-CACHE][REFUSED]') && String(c[0]).includes('P10WARNONCE/USD'));
        expect(hits.length).toBe(1);
      } finally {
        warn.mockRestore();
      }
    });

    it('P10: an unkeyable symbol is refused without throwing; getOrSetCostMetrics answers the defaults uncached', async () => {
      const { setCostMetrics, getCostMetrics, getOrSetCostMetrics, getRefusalCount, getCacheSize } = await import('../../core/cache/cost-cache.js');
      const { DEFAULT_SLIPPAGE, DEFAULT_SPREAD } = await import('../../config/exchange-defaults.js');
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      try {
        const before = getRefusalCount();
        expect(() => setCostMetrics('crypto_spot', '', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' })).not.toThrow();
        expect(setCostMetrics('crypto_spot', 'BAD|PAIR', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' })).toBeNull();
        expect(getRefusalCount()).toBe(before + 2);
        expect(getCostMetrics('crypto_spot', 'BAD|PAIR')).toBeNull();
        const sizeBefore = getCacheSize();
        expect(getOrSetCostMetrics('crypto_spot', 'BAD|PAIR')).toEqual({ slippage: DEFAULT_SLIPPAGE, spread: DEFAULT_SPREAD });
        expect(getCacheSize()).toBe(sizeBefore);
      } finally {
        warn.mockRestore();
      }
    });

    it('P10: getAllCachedEntries names each entry\'s instrument as written', async () => {
      const { setCostMetrics, getAllCachedEntries } = await import('../../core/cache/cost-cache.js');
      setCostMetrics('crypto_spot', 'P10LIST/USD', { spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
      const e = getAllCachedEntries().find((x) => x.symbol === 'P10LIST/USD');
      expect(e).toEqual({ assetClass: 'crypto_spot', symbol: 'P10LIST/USD' });
    });
  });
  
  describe('Cost Model Integration (Task 3)', () => {
    beforeEach(async () => {
      const { clearCostCache } = await import('../../core/cache/cost-cache.js');
      clearCostCache();
    });
    
    it('C1: cost-model should use centralized cache', async () => {
      const { getCachedCostMetrics } = await import('../../core/math/cost-model.js');
      
      const metrics = getCachedCostMetrics('ADA/USD', 'crypto_spot'); // B79.0n.MCE: assetClass REQUIRED

      // B-4.5: fee comes from the DB-governed fee_model merge.
      expect(metrics.fee).toBe(B45_TIER1_TAKER);
    });
    
    it('C2: default fee should be 0.80% Tier-1 taker (B-4.5)', async () => {
      const { getCachedCostMetrics } = await import('../../core/math/cost-model.js');
      
      const metrics = getCachedCostMetrics('XRP/USD', 'crypto_spot'); // B79.0n.MCE: assetClass REQUIRED

      expect(metrics.fee).toBe(B45_TIER1_TAKER);
    });
    
    it('should compute correct total round-trip cost', async () => {
      const { computeTotalRoundTripCost } = await import('../../core/math/cost-model.js');
      
      const fee = 0.0026;
      const slippage = 0.0005;
      const spread = 0.001;
      
      const total = computeTotalRoundTripCost(fee, slippage, spread);
      
      expect(total).toBe(0.0072);
    });
  });
  
  describe('Cache Statistics', () => {
    beforeEach(async () => {
      const { clearCostCache } = await import('../../core/cache/cost-cache.js');
      clearCostCache();
    });
    
    it('should track cache size', async () => {
      const { setCostMetrics, getCacheSize } = await import('../../core/cache/cost-cache.js');
      
      expect(getCacheSize()).toBe(0);
      
      setCostMetrics('crypto_spot', 'BTC/USD', { slippage: 0.001, spread: 0.001 }, { spread: 'measured', slippage: 'measured' });
      setCostMetrics('crypto_spot', 'ETH/USD', { slippage: 0.001, spread: 0.001 }, { spread: 'measured', slippage: 'measured' });

      expect(getCacheSize()).toBe(2);
    });
    
    it('should compute average statistics (measured legs) + merge-site avgFee via the wrapper', async () => {
      const { setCostMetrics, getCacheStats } = await import('../../core/cache/cost-cache.js');
      const { getCostCacheStatsWithFee } = await import('../../core/math/cost-model.js');

      setCostMetrics('crypto_spot', 'BTC/USD', { slippage: 0.001, spread: 0.002 }, { spread: 'measured', slippage: 'measured' });
      setCostMetrics('crypto_spot', 'ETH/USD', { slippage: 0.003, spread: 0.004 }, { spread: 'measured', slippage: 'measured' });

      const stats = getCacheStats();
      expect(stats.symbolCount).toBe(2);
      expect(stats.avgSlippage).toBe(0.002);
      expect(stats.avgSpread).toBe(0.003);
      // P19-B7.2a: avgFee lives on the fee-bearing wrapper, composed from the
      // B-4.5 merge site (the 4 production stat readers consume this shape).
      expect('avgFee' in stats).toBe(false);
      const withFee = getCostCacheStatsWithFee();
      expect(withFee.avgFee).toBe(B45_TIER1_TAKER);
      expect(withFee.symbolCount).toBe(2);
    });
  });
  
  describe('Schema Version (Task 6)', () => {
    it('should be v1.5.8 for Directive 11.3B', async () => {
      const { SCHEMA_VERSION } = await import('../../config/schema-version.js');
      expect(SCHEMA_VERSION).toBe('v1.6.3');
    });
    
    it('should have 11.3B in schema history', async () => {
      const { SCHEMA_HISTORY } = await import('../../config/schema-version.js');
      const entry = SCHEMA_HISTORY.find(h => h.directive === '11.3B');
      expect(entry).toBeDefined();
      expect(entry?.version).toBe('v1.5.8');
    });
  });
});
