/**
 * T-W20C-SCALAR-LEG (row 107): the xStock per-strategy pattern input, moved verbatim out of the eval cycle's
 * lane x strategy loop into `pattern-input.ts` so the detect-replay harness calls the same code the live loop does.
 * These cases pin the build's behaviour: no pattern -> null; the strategy's canonical type filters; the strongest
 * match wins; the candle-derived defaults fill absent metadata; a strategy naming no type takes any pattern.
 */
import { describe, it, expect } from 'vitest';
import { buildXstockStrategyPatternInput, type PatternInputCandle } from '../../asset_classes/xstock_spot/pattern-input.js';

const candles: PatternInputCandle[] = [
  { timestamp: 1, open: 10, high: 11, low: 9, close: 10.5, volume: 100 },
  { timestamp: 2, open: 10.5, high: 12, low: 10, close: 11.5, volume: 120 },
  { timestamp: 3, open: 11.5, high: 12.5, low: 11, close: 12, volume: 130 },
];

function pattern(name: string, strength: number, metadata?: Record<string, unknown>): any {
  return { symbol: 'TSTX', pattern: name, direction: 'BUY', strength, timestamp: 3, ...(metadata ? { metadata } : {}) };
}

describe('T-W20C-SCALAR-LEG — buildXstockStrategyPatternInput', () => {
  it('returns null when no pattern was detected', () => {
    expect(buildXstockStrategyPatternInput([], 'PINBAR', candles)).toBeNull();
  });

  it('returns null when no detected pattern matches the strategy canonical type', () => {
    expect(buildXstockStrategyPatternInput([pattern('ENGULFING', 0.9)], 'PINBAR', candles)).toBeNull();
  });

  it('picks the strongest pattern of the strategy type and fills the candle defaults', () => {
    const out = buildXstockStrategyPatternInput(
      [pattern('PINBAR', 0.6), pattern('ENGULFING', 0.95), pattern('PINBAR', 0.8)],
      'PINBAR',
      candles,
    ) as any;
    expect(out.pattern).toBe('PINBAR');
    expect(out.strength).toBe(0.8);
    expect(out.direction).toBe('BUY');
    // defaults: parent = the second-to-last candle; pinbar = the last; engulfing low = min of the last two lows
    expect(out.metadata.parentHigh).toBe(12);
    expect(out.metadata.parentLow).toBe(10);
    expect(out.metadata.pinbarLow).toBe(11);
    expect(out.metadata.engulfingLow).toBe(10);
    expect(out.metadata.compressionRatio).toBe(0.5);
    expect(out.metadata.engulfRatio).toBe(1.0);
    expect(out.metadata.hasGap).toBe(false);
    expect(out.metadata.recoveryRatio).toBe(0);
  });

  it('keeps metadata the pattern carried over the candle defaults', () => {
    const out = buildXstockStrategyPatternInput([pattern('PINBAR', 0.7, { parentHigh: 99, pinbarLow: 7 })], 'PINBAR', candles) as any;
    expect(out.metadata.parentHigh).toBe(99);
    expect(out.metadata.pinbarLow).toBe(7);
    expect(out.metadata.parentLow).toBe(10);
  });

  it('takes the strongest pattern of any type when the strategy names no pattern type', () => {
    const out = buildXstockStrategyPatternInput([pattern('PINBAR', 0.6), pattern('ENGULFING', 0.95)], null, candles) as any;
    expect(out.pattern).toBe('ENGULFING');
    expect(out.strength).toBe(0.95);
  });
});
