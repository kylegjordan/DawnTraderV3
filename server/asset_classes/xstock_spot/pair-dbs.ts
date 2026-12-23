/**
 * The xStock scanner's per-pair directional bias (DBS), as one function.
 *
 * T-W20C-SCALAR-LEG (row 107): moved out of `scanner.ts`'s DBS pre-compute loop unchanged, so the scanner and the
 * offline detect replay (`server/scripts/w20c/`) run the same code. The retired replay copied this recipe by hand
 * (`_archive/deleted-code/b-db-helper-retire/2026-11-24/scripts__b5-w20c-provenance-replay.ts.removed`, `reconstructDbs`),
 * and a hand copy cannot tell a replay divergence from a copy that has drifted.
 *
 * Contract, as the loop had it: `null` when the series has no usable ATR (the scanner then skips the symbol and the eval
 * receives no DBS, so the MCE synthesizes a neutral one); otherwise the DBS over the whole series, its slope against the
 * series minus its last three bars (0 when that shorter series is under 20 bars or has no ATR), and the sentinel flag the
 * scanner writes into the xStock directional-bias store.
 */
import { atrOrZero } from '../../core/calculations/true-range-atr.js';
import { computeDirectionalBias } from '../../core/metrics/directional-bias.js';
import type { DBSConfig } from '../../types/directional-bias.types.js';

type DbsBar = Parameters<typeof computeDirectionalBias>[0][number];

export interface XstockPairDbs {
  score: number;
  category: string;
  slope: number;
  sentinelZero: boolean;
}

export function computeXstockPairDbs(ohlc: DbsBar[], atrPeriod: number, config: DBSConfig): XstockPairDbs | null {
  const atr = atrOrZero(ohlc, atrPeriod);
  if (atr <= 0) return null;
  const dbsResult = computeDirectionalBias(ohlc, atr, config);
  let slope = 0;
  const priorOHLC = ohlc.slice(0, -3);
  if (priorOHLC.length >= 20) {
    const priorAtr = atrOrZero(priorOHLC, atrPeriod);
    if (priorAtr > 0) {
      const priorDbs = computeDirectionalBias(priorOHLC, priorAtr, config);
      slope = dbsResult.score - priorDbs.score;
    }
  }
  return { score: dbsResult.score, category: dbsResult.category, slope, sentinelZero: dbsResult.sentinelZero };
}
