/**
 * B-EPOCH-PARITY-FENCE P6.8: the ONE test fixture for `calibration_epoch` rows.
 *
 * storage.createClosedTrade resolves the trade's stamp from the warmed module-constants cache
 * (`getCalibrationEpoch`) and THROWS on a cold cache — there is no fallback (P6.6). A suite that
 * drives the real resolving writer seeds the cache from here; a suite whose SUBJECT is the epoch
 * value passes its own values through `seedCalibrationEpochForTests({ ... })` and asserts against them.
 * Shape = what server boot's prefetchModule produces: one numeric constant per learning source,
 * wildcard key (asset_class '*'), the migration's seed value 1.
 */
import { _seedModuleCacheForTests } from '../../services/module-constants-service.js';
import type { ModuleConstant } from '../../../shared/schema.js';
import type { LearningSource } from '../../core/metrics/outcome-feedback-store.js';

export const SEEDED_CALIBRATION_EPOCH = 1;

export function calibrationEpochRow(source: LearningSource, value: number, assetClass = '*'): ModuleConstant {
  return {
    moduleName: 'calibration_epoch', exchange: '*', assetClass, strategy: '*', regime: '*',
    constantName: source, value,
  } as unknown as ModuleConstant;
}

/** Seeds the in-memory `calibration_epoch` cache with all three sources (wildcard rows). */
export function seedCalibrationEpochForTests(overrides: Partial<Record<LearningSource, number>> = {}): void {
  const sources: LearningSource[] = ['paper_sim', 'live', 'vts'];
  _seedModuleCacheForTests(
    'calibration_epoch',
    sources.map((s) => calibrationEpochRow(s, overrides[s] ?? SEEDED_CALIBRATION_EPOCH)),
  );
}
