/**
 * T-W20C-SCALAR-LEG (row 107) — `ReplayDeps` wired to the real engine. Import ONLY from a `*.w20c.ts` suite run under
 * `vitest.w20c.config.ts`: that config swaps the database module for the throwing one, so any settings read the snapshot
 * did not seed fails loudly instead of reaching a database (pre-audit P2/P3).
 *
 * Every call below is the engine's own export, in the order `eval-cycle.ts` `evaluateXstockPairForVTS` makes them:
 *   DBS `computeXstockPairDbs` (scanner config from `directional_bias`, as `scanner.ts` resolves it)
 *   → `mce.computeContext(…, 'xstock_spot')` → `buildXstockDetectIndicators`
 *   → `scanPatterns(candles, symbol, 'xstock_spot')` → `getStrategiesForRegime` → `buildXstockStrategyPatternInput`
 *   → `resetNullReason` → `callStrategyDetect(…, 'xstock_spot', 'tag')` → `getNullReason`.
 *
 * Two pieces of MCE state need setting up offline, both by the engine's own code:
 *  - the config groups and the macro context, through the MCE's own first refresh (`refreshAllConfigs`, private, reached
 *    as the retired harness reached it). Its macro snapshot is the in-process feed's empty state, so the crypto macro
 *    modifier falls back; the xStock modifier is the `mce_config.macro_modifier` constant, which the snapshot seeds. A
 *    first refresh that fails is swallowed by the engine and retried on a timer, so `prepareEngine` refuses unless the
 *    engine reports the first refresh done.
 *  - the scan the context build archives: `archivePairScan` is replaced (by the suite's `vi.mock`) with a capture, and
 *    `takeScan` waits one macrotask for the engine's `setImmediate` to deliver it.
 * The suite must fake only `Date` (`vi.useFakeTimers({ toFake: ['Date'] })`) so that `setImmediate` still runs.
 */
import { vi } from 'vitest';
import os from 'os';
import path from 'path';
import { computeXstockPairDbs } from '../../asset_classes/xstock_spot/pair-dbs';
import { buildXstockDetectIndicators } from '../../asset_classes/xstock_spot/detect-indicators';
import { buildXstockStrategyPatternInput } from '../../asset_classes/xstock_spot/pattern-input';
import { getStrategiesForRegime } from '../../config/canonical-regime-strategy-map';
import { scanPatterns } from '../../services/pattern-recognizer';
import { callStrategyDetect } from '../../services/vts-runner';
import { getNullReason, resetNullReason } from '../../utils/null-reason-tracker';
import { getMarketContextEngine } from '../../services/market-context-engine';
import { regimePhaseStore } from '../../core/metrics/regime-phase';
import { outcomeFeedbackStore } from '../../core/metrics/outcome-feedback-store';
import { resolveConstantsProvenance } from '../../services/data-archive/decision-provenance';
import { getConstant } from '../../services/module-constants-service';
import { DEFAULT_DBS_CONFIG, type DBSConfig } from '../../types/directional-bias.types';
import type { ReplayBar } from './hash-leg';
import type { PairDbs, ReplayDeps, ReplayedScan } from './replay';

const ASSET_CLASS = 'xstock_spot' as const;

/** The scanner's DBS settings, resolved exactly as `scanner.ts` does; a missing one refuses (no default). */
export async function resolveXstockDbsSettings(): Promise<{ config: DBSConfig; atrPeriod: number }> {
  const key = { exchange: '*', assetClass: ASSET_CLASS, strategy: '*', regime: '*' };
  const [lookback, emaFast, emaSlow, atrPeriod] = await Promise.all([
    getConstant<number>('directional_bias', 'lookback_period', key),
    getConstant<number>('directional_bias', 'ema_fast', key),
    getConstant<number>('directional_bias', 'ema_slow', key),
    getConstant<number>('directional_bias', 'atr_period', key),
  ]);
  const missing = Object.entries({ lookback, emaFast, emaSlow, atrPeriod }).filter(([, v]) => typeof v !== 'number').map(([k]) => k);
  if (missing.length > 0) throw new Error(`snapshot lacks xstock_spot directional_bias settings: ${missing.join(', ')}`);
  return {
    config: { ...DEFAULT_DBS_CONFIG, lookbackPeriod: lookback as number, emaPeriods: { fast: emaFast as number, slow: emaSlow as number } },
    atrPeriod: atrPeriod as number,
  };
}

/** Run the MCE's own first config refresh against the seeded snapshot; refuse unless it completed. */
export async function prepareEngine(): Promise<void> {
  const mce = getMarketContextEngine() as any;
  if (typeof mce.refreshAllConfigs !== 'function') throw new Error('the MCE has no refreshAllConfigs: the replay wiring is stale');
  await mce.refreshAllConfigs();
  if (mce.firstRefreshPending !== false) throw new Error('the MCE first refresh did not complete against the snapshot (see the log line above)');
  if (mce.macroCachedContext == null) throw new Error('the MCE macro context is still empty after its first refresh');
}

/** Captured `archivePairScan` inputs, filled by the suite's mock of `pair-scan-archiver`. */
export const capturedScans: Array<Record<string, any>> = [];

function toReplayedScan(input: Record<string, any>): ReplayedScan {
  return {
    regimeLabel: input.regimeLabel,
    regimeConfidence: input.regimeConfidence,
    dbsScore: input.dbsScore,
    dbsCategory: input.dbsCategory,
    atrPct: input.atrPct,
    features: input.features ?? {},
    modulators: input.modulators ?? {},
  };
}

export interface RealDepsOptions {
  dbs: { config: DBSConfig; atrPeriod: number };
  /** Where the regime-phase store may save during the run (never the live path). */
  phaseFile?: string;
}

export function realReplayDeps(opts: RealDepsOptions): ReplayDeps {
  const mce = getMarketContextEngine();
  const phaseFile = opts.phaseFile ?? path.join(os.tmpdir(), `w20c-regime-phase-${process.pid}.json`);
  outcomeFeedbackStore.clear();
  return {
    resetRow(atMs) {
      mce._clearCacheForTests();
      regimePhaseStore._resetForTests(phaseFile);
      resetNullReason();
      capturedScans.length = 0;
      vi.setSystemTime(atMs);
    },
    pairDbs(bars) {
      const r = computeXstockPairDbs(bars as any, opts.dbs.atrPeriod, opts.dbs.config);
      return r === null ? null : { score: r.score, category: r.category, slope: r.slope };
    },
    computeContext(symbol, bars, lastPrice, volume24h, dbs: PairDbs) {
      const ctx = mce.computeContext(symbol, bars as any, lastPrice, volume24h, undefined, dbs as any, ASSET_CLASS);
      return { regime: ctx.regime.regime, indicators: ctx.indicators as unknown as Record<string, unknown> };
    },
    async takeScan() {
      await new Promise<void>((resolve) => setImmediate(resolve));
      // The archiver import inside the engine's setImmediate is dynamic: give it one more turn to settle.
      await new Promise<void>((resolve) => setImmediate(resolve));
      if (capturedScans.length > 1) throw new Error(`one context build archived ${capturedScans.length} scans`);
      return capturedScans.length === 1 ? toReplayedScan(capturedScans[0]) : null;
    },
    detectIndicators(indicators, dbs) {
      return buildXstockDetectIndicators(indicators, dbs) as Record<string, unknown>;
    },
    patternTypeFor(regime, strategy) {
      const def = getStrategiesForRegime(ASSET_CLASS, regime as any).find((s) => s.strategyKey === strategy);
      return def === undefined ? undefined : (def.patternType ?? null);
    },
    patternInput(bars: ReplayBar[], symbol, patternType) {
      const candles = bars.map((o) => ({ timestamp: o.timestamp, open: o.open, high: o.high, low: o.low, close: o.close, volume: o.volume }));
      return buildXstockStrategyPatternInput(scanPatterns(candles, symbol, ASSET_CLASS), patternType, candles);
    },
    resetReason: resetNullReason,
    readReason: getNullReason,
    detect(strategy, indicators, bars, patternInput, symbol) {
      return callStrategyDetect(strategy, indicators, bars as any, patternInput as any, symbol, ASSET_CLASS, 'tag');
    },
    snapshotConstantsHash(strategy) {
      return resolveConstantsProvenance(strategy, ASSET_CLASS)?.hash ?? null;
    },
  };
}
