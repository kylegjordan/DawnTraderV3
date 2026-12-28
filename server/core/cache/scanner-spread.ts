/**
 * B-PROVENANCE-LOSS-CENSUS P3 — what each crypto scanner hands the cost cache, and where it came from.
 *
 * The two scanners are the cost cache's only production writers (pre-audit §2). Each computes a spread
 * from the ticker when it can and stores its own fallback when it cannot; before P3 the cache could not
 * tell the two apart. The branch logic lives here, unchanged in value, so the provenance each branch
 * produces is testable without starting a scanner.
 *
 * ⚠️ `else if (s.spread)` below is a TRUTHINESS test on a number, so a genuine zero spread reads as
 * missing and falls through (to `bidAskSpread`, else the 0.001 fallback). That is `#976` instance
 * C-3 (Langston, B-PROVENANCE-LOSS-CENSUS Step 2): it is RECORDED, not repaired here — repairing it
 * changes a trading input, which is Kyle's list. Value behaviour is kept byte-for-byte.
 */
export type ScannerSpreadSource = 'measured' | 'scanner_default';

/** fx5-scanner's spread fallback (Directive 11.4H.3). */
export const FX5_SPREAD_FALLBACK = 0.001;

export interface Fx5SpreadInput {
  ask?: number;
  askPrice?: number;
  bid?: number;
  bidPrice?: number;
  spread?: number;
  bidAskSpread?: number;
}

/** fx5-scanner: spread as a decimal, and whether a quote produced it. */
export function resolveFx5Spread(s: Fx5SpreadInput): { spread: number; source: ScannerSpreadSource } {
  const ask = s.ask || s.askPrice;
  const bid = s.bid || s.bidPrice;
  if (ask && bid && bid > 0) {
    // Calculate spread as decimal (e.g., 0.1% = 0.001)
    return { spread: (ask - bid) / bid, source: 'measured' };
  }
  if (s.spread) {
    // If spread is provided in percentage form, convert to decimal
    return { spread: s.spread > 1 ? s.spread / 100 : s.spread, source: 'measured' };
  }
  if (s.bidAskSpread !== undefined) {
    // Directive 11.4H.3: bidAskSpread from market-scanner is ALWAYS in percentage form
    // (e.g., 0.1 means 0.1%, calculated as ((ask-bid)/bid)*100). market-scanner writes 0 when it
    // had no bid, so a 0 here may be ITS fallback; fx5 cannot see that (recorded in the census).
    return { spread: s.bidAskSpread / 100, source: 'measured' };
  }
  return { spread: FX5_SPREAD_FALLBACK, source: 'scanner_default' };
}

/** market-scanner: with no bid it writes 0, which is its fallback, not a measured locked book. */
export function marketScannerSpreadSource(bidPrice: number): ScannerSpreadSource {
  return bidPrice > 0 ? 'measured' : 'scanner_default';
}
