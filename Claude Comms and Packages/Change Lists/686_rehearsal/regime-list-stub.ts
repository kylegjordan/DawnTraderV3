// Rehearsal stub: the CANONICAL_REGIMES list copied verbatim from cb572666b:server/config/canonical-regime-strategy-map.ts:104-110.
// The real module imports the DB-backed constants service, which this off-staging rehearsal does not load.
export type CanonicalRegimeType = 'TREND_FRIENDLY_STABLE' | 'HIGH_VOLATILITY_UNSTABLE' | 'RANGE_BOUND_STABLE' | 'IMPULSE_EXPANSION' | 'STRUCTURAL_TRANSITION';
export const CANONICAL_REGIMES: readonly CanonicalRegimeType[] = [
  'TREND_FRIENDLY_STABLE',
  'HIGH_VOLATILITY_UNSTABLE',
  'RANGE_BOUND_STABLE',
  'IMPULSE_EXPANSION',
  'STRUCTURAL_TRANSITION'
] as const;
