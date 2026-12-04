/**
 * Directive 10.8 — Telemetry Aggregator Unit Tests
 *
 * Tests for pair telemetry collection and ranking.
 *
 * B-SYMBOL-CLASS-IDENTITY follow-up 2 (#1024): every write carries its asset class and the
 * store is keyed by instrument (class + ticker). getAllPairStats, getTimeframeEfficiencyReport
 * and clear() were removed under rule 18 (no production caller — DELETED_COMPONENTS_LOG.md,
 * 2026-12-04); these tests read the surviving surface instead (getPairCount, getRecordCount,
 * getCompositeScore(assetClass, symbol)). Readers return the internal ticker form ('BTC/USD').
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TelemetryAggregatorService } from '../../services/telemetry-aggregator';
import { SCANNER_PARAMS } from '../../config/system-guards';

const C = 'crypto_spot' as const;

describe('Directive 10.8 — Telemetry Aggregator', () => {
  let telemetry: TelemetryAggregatorService;

  beforeEach(() => {
    telemetry = new TelemetryAggregatorService(C);
  });

  describe('recordPairTelemetry', () => {
    it('records telemetry for a pair', () => {
      telemetry.recordPairTelemetry('BTC/USD', {
        assetClass: C,
        finalScore: 0.85,
        hybridScore: 0.75,
        regimeWeight: 0.6,
        predictiveConfidence: 0.7,
        caller: 'vts',
      });

      expect(telemetry.getPairCount()).toBe(1);
      expect(telemetry.getRecordCount()).toBe(1);
      expect(telemetry.getCompositeScore(C, 'BTC/USD')).toBeGreaterThan(0);
    });

    it('accumulates multiple samples for same pair', () => {
      for (let i = 0; i < 5; i++) {
        telemetry.recordPairTelemetry('ETH/USD', {
          assetClass: C,
          finalScore: 0.7 + i * 0.05,
          caller: 'vts',
        });
      }

      expect(telemetry.getPairCount()).toBe(1);
      expect(telemetry.getRecordCount()).toBe(5);
    });
  });

  describe('getCompositeScore', () => {
    it('returns score even with few samples (Directive 11.4B.2-R1: minSamples removed)', () => {
      telemetry.recordPairTelemetry('BTC/USD', { assetClass: C, finalScore: 0.9, caller: 'vts' });
      telemetry.recordPairTelemetry('BTC/USD', { assetClass: C, finalScore: 0.85, caller: 'vts' });

      const score = telemetry.getCompositeScore(C, 'BTC/USD');
      expect(score).toBeGreaterThan(0);
    });

    it('calculates weighted composite score with enough samples', () => {
      for (let i = 0; i < 5; i++) {
        telemetry.recordPairTelemetry('SOL/USD', {
          assetClass: C,
          finalScore: 0.8,
          hybridScore: 0.7,
          regimeWeight: 0.6,
          predictiveConfidence: 0.5,
          caller: 'vts',
        });
      }

      const score = telemetry.getCompositeScore(C, 'SOL/USD');
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(1);
    });

    it('uses correct weights from SCANNER_PARAMS', () => {
      for (let i = 0; i < 5; i++) {
        telemetry.recordPairTelemetry('XRP/USD', {
          assetClass: C,
          finalScore: 1.0,
          hybridScore: 1.0,
          regimeWeight: 1.0,
          predictiveConfidence: 1.0,
          caller: 'vts',
        });
      }

      const score = telemetry.getCompositeScore(C, 'XRP/USD');
      const expectedSum =
        SCANNER_PARAMS.TELEMETRY.SCORE_WEIGHTS.FINAL_SCORE +
        SCANNER_PARAMS.TELEMETRY.SCORE_WEIGHTS.HYBRID_SCORE +
        SCANNER_PARAMS.TELEMETRY.SCORE_WEIGHTS.REGIME_WEIGHT +
        SCANNER_PARAMS.TELEMETRY.SCORE_WEIGHTS.PREDICTIVE_CONF;

      expect(score).toBeCloseTo(Math.min(1, expectedSum), 2);
    });
  });

  describe('getTopPairs', () => {
    it('returns empty array when no telemetry data', () => {
      const topPairs = telemetry.getTopPairs(10);
      expect(topPairs).toHaveLength(0);
    });

    it('returns top performers by composite score', () => {
      // Add pairs with different scores
      const pairs = [
        { symbol: 'BTC/USD', score: 0.9 },
        { symbol: 'ETH/USD', score: 0.7 },
        { symbol: 'SOL/USD', score: 0.5 },
        { symbol: 'XRP/USD', score: 0.3 },
      ];

      for (const pair of pairs) {
        for (let i = 0; i < 5; i++) {
          telemetry.recordPairTelemetry(pair.symbol, {
            assetClass: C,
            finalScore: pair.score,
            hybridScore: pair.score * 0.8,
            regimeWeight: pair.score * 0.6,
            predictiveConfidence: 0.5,
            caller: 'vts',
          });
        }
      }

      const topPairs = telemetry.getTopPairs(10);
      expect(topPairs).toContain('BTC/USD');
      expect(topPairs).toContain('ETH/USD');
    });
  });

  describe('getRotationalPairs', () => {
    it('returns undersampled pairs for exploration', () => {
      // Only add telemetry for some pairs
      for (let i = 0; i < 5; i++) {
        telemetry.recordPairTelemetry('BTC/USD', { assetClass: C, finalScore: 0.8, caller: 'vts' });
      }

      const allPairs = ['BTC/USD', 'ETH/USD', 'SOL/USD', 'XRP/USD'];
      const rotational = telemetry.getRotationalPairs(4, allPairs);

      // ETH/USD, SOL/USD, XRP/USD should be in rotational (no samples)
      expect(rotational).not.toContain('BTC/USD');
      expect(rotational.length).toBeGreaterThan(0);
    });
  });

  describe('Cascade Efficiency Tracking', () => {
    it('records cascade efficiency metrics', () => {
      telemetry.recordCascadeEfficiency(100, 20, 5);

      const history = telemetry.getCascadeHistory();
      expect(history).toHaveLength(1);
      expect(history[0].global).toBe(100);
      expect(history[0].tactical).toBe(20);
      expect(history[0].precision).toBe(5);
    });

    it('calculates correct ratios', () => {
      telemetry.recordCascadeEfficiency(100, 25, 10);

      const history = telemetry.getCascadeHistory();
      expect(history[0].tacticalRatio).toBeCloseTo(0.25, 2);
      expect(history[0].precisionRatio).toBeCloseTo(0.4, 2);
    });

    it('maintains history of last 100 entries', () => {
      for (let i = 0; i < 110; i++) {
        telemetry.recordCascadeEfficiency(100, i, i / 2);
      }

      const history = telemetry.getCascadeHistory();
      expect(history.length).toBeLessThanOrEqual(100);
    });
  });
});
