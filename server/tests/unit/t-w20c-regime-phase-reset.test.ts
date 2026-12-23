/**
 * T-W20C-SCALAR-LEG (row 107) — `regimePhaseStore._resetForTests`.
 *
 * The detect-replay harness replays one archived decision at a time. Each row must start from an empty
 * regime-phase store (or it inherits the regime age of the rows before it), and no save may reach the live
 * persistence path. These cases pin both halves and the test-only guard.
 */
import { describe, it, expect, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { regimePhaseStore } from '../../core/metrics/regime-phase';
import { assetSymbolKey } from '../../markets/asset-symbol-key';

const tmpFiles: string[] = [];
function tmpPath(): string {
  const p = path.join(os.tmpdir(), `t-w20c-regime-phase-${process.pid}-${tmpFiles.length}.json`);
  tmpFiles.push(p);
  return p;
}

afterEach(() => {
  for (const p of tmpFiles.splice(0)) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
  }
});

describe('regimePhaseStore._resetForTests', () => {
  it('empties the store, so a pair seen before the reset starts again at age 0', () => {
    regimePhaseStore._resetForTests(tmpPath());
    const t0 = 1_700_000_000_000;
    regimePhaseStore.tick('xstock_spot', 'AAPLx', 'bull_trend', t0);
    // Same regime 15 minutes later: the age carries.
    expect(regimePhaseStore.tick('xstock_spot', 'AAPLx', 'bull_trend', t0 + 900_000)).toBe(900_000);

    regimePhaseStore._resetForTests(tmpPath());
    // After the reset the pair is a first observation again (no backfill context), so its age is 0.
    expect(regimePhaseStore.tick('xstock_spot', 'AAPLx', 'bull_trend', t0 + 1_800_000)).toBe(0);
  });

  it('sends every later save to the given file', () => {
    const file = tmpPath();
    regimePhaseStore._resetForTests(file);
    expect(fs.existsSync(file)).toBe(false);
    // A first observation always saves (regime-phase.ts tick, first-observation branch).
    regimePhaseStore.tick('xstock_spot', 'MSFTx', 'range', 1_700_000_000_000);
    expect(fs.existsSync(file)).toBe(true);
    const written = JSON.parse(fs.readFileSync(file, 'utf-8'));
    const key = assetSymbolKey('xstock_spot', 'MSFTx'); // the store's own key (canonical symbol case)
    expect(Object.keys(written)).toEqual([key]);
    expect(written[key].regime).toBe('range');
  });

  it('throws outside the test environment', () => {
    const saved = { NODE_ENV: process.env.NODE_ENV, VITEST: process.env.VITEST };
    try {
      process.env.NODE_ENV = 'production';
      delete process.env.VITEST;
      expect(() => regimePhaseStore._resetForTests(tmpPath())).toThrow(/test-only/);
    } finally {
      if (saved.NODE_ENV === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = saved.NODE_ENV;
      if (saved.VITEST === undefined) delete process.env.VITEST;
      else process.env.VITEST = saved.VITEST;
    }
  });
});
