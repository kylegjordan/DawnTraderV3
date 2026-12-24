/**
 * Crypto macro snapshot + rolling-baseline types, published by the external
 * macro feed (`server/services/external-macro-feed.ts`) and read by the AMR
 * weather report, the market snapshot and the macro-feed archive.
 *
 * B-NEWS-ALTDATA-LAYER objective 9 (P9-4/P9-5): these two types are what
 * survived the retirement of B67.1's macro confidence multiplier, whose file
 * (`server/core/metrics/macro-modifier.ts`) they were declared in. The feed
 * stays; only the multiplier went. The removed file is archived at
 * `1-system-manual/_archive/deleted-code/macro-modifier.ts.20261224-B-NEWS-ALTDATA-LAYER.removed`.
 */

/**
 * Crypto macro inputs as the external macro feed publishes them. Fields optional because feed-fallback
 * paths may produce partial snapshots (e.g., CoinGecko reachable but Binance
 * funding rate-limited).
 */
export interface MacroSnapshot {
  /** UTC ISO timestamp when the snapshot was last refreshed. */
  utcIso: string;
  /** Snapshot age in seconds (used for stale-data check). */
  ageSeconds: number;
  /** BTC market-cap share (%, e.g. 54.2). */
  btcDominance?: number;
  /** Total crypto market cap (USD). Raw absolute value, e.g. 2.36e12. */
  totalMarketCapUsd?: number;
  /**
   * Period-over-period % change of `totalMarketCapUsd`, computed by the feed
   * (current_mcap − prev_mcap) / prev_mcap. Z-scored against its own rolling
   * baseline (B67.1's retired modifier consumed it as the "rising mcap reinforces"
   * input). Distinct from `totalMarketCapUsd` which carries the raw value
   * (kept for potential future consumers — regime severity scaling etc.).
   * Per Langston cc-inbox #845 — separate field per "no naming lie" rule.
   */
  mcapMomentum?: number;
  /** Aggregated funding rate (raw 8h, BTC + ETH perps weighted average). */
  fundingRate?: number;
  /** Whether ANY upstream input was unreachable on this snapshot. */
  partialFeed: boolean;
}

/**
 * Rolling baseline for z-score normalization, maintained by the external macro
 * feed (restart-durable) and read by the AMR weather report.
 */
export interface MacroBaseline {
  /** Rolling sample count for BTC dominance baseline. */
  btcDominanceSampleCount: number;
  /** Rolling mean of BTC dominance over the lookback window. */
  btcDominanceMean: number;
  /** Rolling stddev of BTC dominance over the lookback window. */
  btcDominanceStdDev: number;
  /** Rolling sample count for funding rate baseline. */
  fundingSampleCount: number;
  fundingMean: number;
  fundingStdDev: number;
  /** Rolling sample count for mcap momentum baseline. */
  mcapMomentumSampleCount: number;
  mcapMomentumMean: number;
  mcapMomentumStdDev: number;
}
