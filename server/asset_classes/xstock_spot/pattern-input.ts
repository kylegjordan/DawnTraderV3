/**
 * T-W20C-SCALAR-LEG (row 107): the xStock per-strategy pattern input, in ONE place.
 *
 * The xStock eval cycle (`eval-cycle.ts`, the lane x strategy fan-out) builds, for each strategy, the pattern input
 * its detector receives: the strongest detected pattern matching the strategy's canonical pattern type (any pattern
 * when the strategy names none), with its metadata and the candle-derived defaults below. It was built inline in
 * that loop. The detect-replay harness must hand the detector the same input, and a hand copy there could not tell
 * a replay divergence from a copy that had drifted, so the build is moved here verbatim and both call it.
 *
 * Behaviour-neutral by construction: the same expressions in the same order; the only renames are the strategy's
 * `patternType` (was `stratDef.patternType`) and the result, returned instead of assigned to `stratPatternInput`.
 */
import { normalizePatternToCanonical } from '../../config/canonical-regime-strategy-map.js';
import type { scanPatterns } from '../../services/pattern-recognizer.js';

type DetectedPattern = ReturnType<typeof scanPatterns>[number];

/** The OHLC fields the build reads from each candle. */
export interface PatternInputCandle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export function buildXstockStrategyPatternInput(
  detectedPatterns: DetectedPattern[],
  patternType: string | null | undefined,
  candles: PatternInputCandle[],
) {
  const canonicalPatternType = (patternType as any) ?? null;
  const matchingPatterns = canonicalPatternType
    ? detectedPatterns.filter(p => normalizePatternToCanonical(p.pattern as any) === canonicalPatternType)
    : detectedPatterns;
  const bestDetectedPattern = matchingPatterns.length > 0
    ? matchingPatterns.reduce((best, p) => p.strength > best.strength ? p : best, matchingPatterns[0])
    : null;
  const canonicalPatternName = bestDetectedPattern
    ? normalizePatternToCanonical(bestDetectedPattern.pattern as any)
    : null;
  return bestDetectedPattern ? {
    pattern: canonicalPatternName ?? bestDetectedPattern.pattern,
    direction: bestDetectedPattern.direction as 'BUY' | 'SELL',
    strength: bestDetectedPattern.strength,
    metadata: {
      ...(bestDetectedPattern as any),
      parentHigh: (bestDetectedPattern as any).metadata?.parentHigh ?? (candles.length >= 2 ? candles[candles.length - 2].high : 0),
      parentLow: (bestDetectedPattern as any).metadata?.parentLow ?? (candles.length >= 2 ? candles[candles.length - 2].low : 0),
      compressionRatio: (bestDetectedPattern as any).metadata?.compressionRatio ?? 0.5,
      pinbarLow: (bestDetectedPattern as any).metadata?.pinbarLow ?? (candles.length > 0 ? candles[candles.length - 1].low : 0),
      engulfingLow: (bestDetectedPattern as any).metadata?.engulfingLow ??
        (candles.length >= 2 ? Math.min(candles[candles.length - 1].low, candles[candles.length - 2].low) : 0),
      engulfRatio: (bestDetectedPattern as any).metadata?.engulfRatio ?? 1.0,
      hasGap: (bestDetectedPattern as any).metadata?.hasGap ?? false,
      recoveryRatio: (bestDetectedPattern as any).metadata?.recoveryRatio ?? 0,
      aPointLow: (bestDetectedPattern as any).metadata?.aPointLow,
      bPointHigh: (bestDetectedPattern as any).metadata?.bPointHigh,
      cPointLow: (bestDetectedPattern as any).metadata?.cPointLow,
      cPointHigh: (bestDetectedPattern as any).metadata?.cPointHigh,
    },
  } : null;
}
