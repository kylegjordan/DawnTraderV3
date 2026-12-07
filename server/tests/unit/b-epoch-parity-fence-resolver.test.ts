/**
 * B-EPOCH-PARITY-FENCE P5.1 + P5.2 — the calibration-epoch resolver is the one runtime reader, and it accepts
 * whole numbers >= 1 only.
 *
 * P5.1 is a source-text fence over every .ts under server/ (tests and build output excluded). The subject is
 * DERIVED by walking the tree, never a name list; what is compared to a known set is the result. Two read shapes:
 *   - a cache read, `getCached…('calibration_epoch', …)` — allowed in the resolver and the boot assertion only;
 *   - a SQL read, `module_name = 'calibration_epoch'` — allowed in the boot ledger check only, which compares the
 *     stored rows with the boundary ledger (P7.4/P7.5) and never stamps anything.
 * Reach, stated: a reader that builds the module name from a variable or reads `module_constants` with no
 * `module_name` literal is invisible to both patterns; the positive controls below prove only that the patterns
 * still match the known readers.
 *
 * P5.2: a cached 1.5, 0 or missing row throws from `getCalibrationEpoch` and fails the boot assertion.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative, sep } from 'path';
import { getCalibrationEpoch } from '../../core/metrics/calibration-epoch.js';
import { assertCalibrationEpochRows } from '../../startup/b72-warmup.js';
import { clearModuleConstantsCache, _seedModuleCacheForTests } from '../../services/module-constants-service.js';
import { calibrationEpochRow, seedCalibrationEpochForTests } from '../helpers/calibration-epoch-fixture.js';

const SERVER = join(__dirname, '..', '..');

function allServerSources(dir = SERVER, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'tests' || name === 'dist') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) allServerSources(full, acc);
    else if (name.endsWith('.ts') && !name.endsWith('.test.ts')) acc.push(full);
  }
  return acc;
}
const norm = (f: string) => relative(SERVER, f).split(sep).join('/');

const CACHE_READ = /getCached\w*\(\s*['"]calibration_epoch['"]/;
const SQL_READ = /module_name\s*=\s*'calibration_epoch'/;

describe('B-EPOCH-PARITY-FENCE P5.1 — who reads the calibration_epoch setting', () => {
  it('★ cache reads: exactly the resolver and the boot assertion', () => {
    const found = allServerSources().filter((f) => CACHE_READ.test(readFileSync(f, 'utf8'))).map(norm).sort();
    expect(found).toEqual(['core/metrics/calibration-epoch.ts', 'startup/b72-warmup.ts']);
  });

  it('★ SQL reads: exactly the boot ledger check (a drift comparison, not a stamp)', () => {
    const found = allServerSources().filter((f) => SQL_READ.test(readFileSync(f, 'utf8'))).map(norm).sort();
    expect(found).toEqual(['startup/calibration-epoch-ledger-check.ts']);
  });

  it('every other runtime file that needs the epoch calls getCalibrationEpoch, not the cache', () => {
    const callers = allServerSources()
      .filter((f) => /getCalibrationEpoch\(/.test(readFileSync(f, 'utf8')))
      .map(norm);
    // positive control: the resolver is in use by more than its own definition
    expect(callers.filter((f) => f !== 'core/metrics/calibration-epoch.ts').length).toBeGreaterThan(0);
  });
});

describe('B-EPOCH-PARITY-FENCE P5.2 — whole numbers only', () => {
  afterEach(() => clearModuleConstantsCache());

  it('control: a seeded whole number resolves', () => {
    seedCalibrationEpochForTests({ paper_sim: 3 });
    expect(getCalibrationEpoch('paper_sim')).toBe(3);
  });

  it.each([1.5, 0, -1, Number.NaN])('a cached %s throws from the resolver, with no fallback', (v) => {
    seedCalibrationEpochForTests({ paper_sim: v });
    expect(() => getCalibrationEpoch('paper_sim')).toThrow(/whole-number, >= 1.*No fallback/);
  });

  it('a class-scoped fractional row throws even when the wildcard is valid', () => {
    _seedModuleCacheForTests('calibration_epoch', [
      calibrationEpochRow('vts', 2),
      calibrationEpochRow('vts', 2.5, 'xstock_spot'),
      calibrationEpochRow('paper_sim', 1),
      calibrationEpochRow('live', 1),
    ]);
    expect(getCalibrationEpoch('vts')).toBe(2);
    expect(() => getCalibrationEpoch('vts', 'xstock_spot')).toThrow(/whole-number/);
  });

  it('a missing source row throws', () => {
    _seedModuleCacheForTests('calibration_epoch', [calibrationEpochRow('vts', 1), calibrationEpochRow('live', 1)]);
    expect(() => getCalibrationEpoch('paper_sim')).toThrow(/source='paper_sim'/);
  });

  it('a cold cache throws', () => {
    clearModuleConstantsCache();
    expect(() => getCalibrationEpoch('paper_sim')).toThrow(/not warm/);
  });

  it('control: the boot assertion passes on three whole numbers', () => {
    expect(() => assertCalibrationEpochRows({ vts: 2, paper_sim: 1, live: 1 })).not.toThrow();
  });

  it.each([
    [{ vts: 2, paper_sim: 1.5, live: 1 }, 'paper_sim'],
    [{ vts: 0, paper_sim: 1, live: 1 }, 'vts'],
    [{ vts: 2, paper_sim: 1 }, 'live'],
  ])('the boot assertion refuses %o (source %s)', (epochs, source) => {
    expect(() => assertCalibrationEpochRows(epochs as Record<string, number>)).toThrow(new RegExp(`source='${source}'`));
  });
});
