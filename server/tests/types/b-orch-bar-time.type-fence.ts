/**
 * B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — P3 type fence, COMPILED by the TypeScript baseline gate.
 *
 * Why this is not in a `.test.ts` file: `tsconfig.json` excludes `**\/*.test.ts`, so an `@ts-expect-error` written in a
 * test file is never type-checked (vitest strips types without checking them). This file sits inside `server/**` and
 * is not a test, so `npx tsc --noEmit` (scripts/check-tsc-baseline.mjs, the CI "TypeScript Check") compiles it. If the
 * fence breaks — someone puts the `[key: string]: any` index signature back on the cache bar, or makes the cache bar
 * assignable to the converted series — the directive below goes unused, tsc reports TS2578 here, and the baseline gate
 * fails on a new (file, code) pair.
 *
 * Nothing here runs: the function is never called and vitest does not collect this file.
 */
import type { KrakenCacheBar } from '../../services/ohlc-cache.js';
import type { OHLCData } from '../../types/market-regime.types.js';
import type { OHLCSeriesResult } from '../../services/ohlc-bars.js';

export function __bOrchBarTimeTypeFence(
  bar: KrakenCacheBar,
  bars: KrakenCacheBar[],
  takesSeries: (s: OHLCData[]) => void,
  converted: Extract<OHLCSeriesResult, { ok: true }>,
): void {
  // positive leg (OBJ-1): the converter's output IS accepted where the series is required
  takesSeries(converted.series);
  // @ts-expect-error — `timestamp` is not a KrakenCacheBar field: its time is `time`, in epoch SECONDS (F-4)
  void bar.timestamp;
  // @ts-expect-error — a KrakenCacheBar[] (string prices, seconds) is not the converted series (numbers, ms) (Q3)
  takesSeries(bars);
}
