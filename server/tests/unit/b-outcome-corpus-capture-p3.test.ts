/**
 * B-OUTCOME-CORPUS-CAPTURE P3 (OBJ-3, row 103) — every at-open input a trade record carries says whether it
 * was MEASURED, filled with a stand-in (DEFAULTED), or is MISSING. Stand-in VALUES are unchanged (the
 * trailing engine and the TEC read them); the flags are record-only.
 *
 * Coverage, per site (pre-audit P3):
 *   - the helper: absent → defaulted, present → measured, measured 0 → measured; no stand-in → missing;
 *   - builder 1 (shadow) and builder 3 (registerOpenVtsTrade): BEHAVIOURAL — the record handed to the
 *     persistence layer is captured and read;
 *   - builder 2 (the crypto inline open, inside the cycle body): a source fence on the literal;
 *   - xStock caller: realDiAtOpen is the lane DI (equal to the kernel input when one exists, null otherwise);
 *   - paper writer + reader: source fences, plus the reader helper's behaviour on a stored 0.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const inserted: any[] = [];
vi.mock('../../services/vts-trade-persistence.js', () => ({
  insertOpenTrade: vi.fn(async (t: any) => { inserted.push(t); return { runMode: 'vts', epoch: null }; }),
}));
vi.mock('../../services/rtb-shadow-store.js', () => ({ insertShadowPairing: vi.fn(async () => undefined) }));
// registerOpenVtsTrade reads the setup-hash tolerance from module_constants after it builds the record;
// stub only the numeric read it needs (a positive tolerance), the rest of the service is the real one.
vi.mock('../../services/module-constants-service.js', async (orig) => {
  const real = await orig<typeof import('../../services/module-constants-service.js')>();
  return { ...real, getCachedNumberRequired: vi.fn(() => 0.001) };
});

import { stampInput, readMeasuredOr } from '../../services/input-provenance.js';
import { KERNEL_DEFAULT_DI } from '../../core/calculations/net-expectancy-kernel.js';
import { registerOpenShadowTrade, registerOpenVtsTrade } from '../../services/vts-runner.js';

const src = (p: string) => readFileSync(join(process.cwd(), p), 'utf-8').replace(/\r\n/g, '\n');

describe('P3 helper — stampInput', () => {
  it('absent with a stand-in → defaulted, used = stand-in, measured = null', () => {
    expect(stampInput(undefined, 50)).toEqual({ used: 50, measured: null, provenance: 'defaulted' });
    expect(stampInput(null, 0.3)).toEqual({ used: 0.3, measured: null, provenance: 'defaulted' });
  });
  it('present → measured', () => {
    expect(stampInput(62.5, 50)).toEqual({ used: 62.5, measured: 62.5, provenance: 'measured' });
  });
  it('a measured 0 is measured, never the stand-in', () => {
    expect(stampInput(0, 50)).toEqual({ used: 0, measured: 0, provenance: 'measured' });
  });
  it('absent with no stand-in → missing (the record carries null)', () => {
    expect(stampInput(undefined)).toEqual({ used: null, measured: null, provenance: 'missing' });
  });
  it('the kernel default the records name is the kernel\'s own default', () => {
    expect(KERNEL_DEFAULT_DI).toBe(50);
    expect(src('server/core/calculations/net-expectancy-kernel.ts')).toMatch(/DI = KERNEL_DEFAULT_DI,/);
  });
});

describe('P3 helper — readMeasuredOr (the paper reader)', () => {
  it('absent → stand-in; stored 0 → 0; string → parsed; garbage → stand-in', () => {
    expect(readMeasuredOr(undefined, 50)).toBe(50);
    expect(readMeasuredOr(null, 0.3)).toBe(0.3);
    expect(readMeasuredOr(0, 50)).toBe(0);
    expect(readMeasuredOr('0', 50)).toBe(0);
    expect(readMeasuredOr('41.2', 50)).toBe(41.2);
    expect(readMeasuredOr('', 50)).toBe(50);
    expect(readMeasuredOr('abc', 0.3)).toBe(0.3);
  });
});

const shadowBase = {
  cycleKey: 'c1', mode: 'paper' as any, assetClass: 'crypto_spot' as any, strategy: 'p3_test',
  entryPrice: 100, stopPrice: 95, targetPrice: 110,
};

describe('P3 builder 1 — the shadow open (behavioural)', () => {
  beforeEach(() => { inserted.length = 0; });

  it('DI present → measured, value unchanged; ATR absent → defaulted 0; VolNoise defaulted; no kernel key', async () => {
    const id = await registerOpenShadowTrade({ ...shadowBase, symbol: 'P3A/USD', signalId: 'p3-a', diAtQueue: 61, atrAtOpen: null });
    expect(id).toBeTruthy();
    const t = inserted.at(-1);
    expect(t.diAtOpen).toBe(61);
    expect(t.diAtOpenProvenance).toBe('measured');
    expect(t.atrAtOpen).toBe(0);
    expect(t.atrProvenance).toBe('defaulted');
    expect(t.volNoiseAtOpen).toBe(0.3);
    expect(t.volNoiseAtOpenMeasured).toBeNull();
    expect(t.volNoiseProvenance).toBe('defaulted');
    expect('kernelDiProvenance' in t).toBe(false);
    expect('kernelDiInputAtOpen' in t).toBe(false);
  });

  it('DI absent → defaulted 50; a measured ATR of 0 stays measured', async () => {
    await registerOpenShadowTrade({ ...shadowBase, symbol: 'P3B/USD', signalId: 'p3-b', atrAtOpen: 0 });
    const t = inserted.at(-1);
    expect(t.diAtOpen).toBe(50);
    expect(t.diAtOpenProvenance).toBe('defaulted');
    expect(t.atrAtOpen).toBe(0);
    expect(t.atrProvenance).toBe('measured');
  });

  it('a measured DI of 0 is recorded as 0, measured', async () => {
    await registerOpenShadowTrade({ ...shadowBase, symbol: 'P3C/USD', signalId: 'p3-c', diAtQueue: 0, atrAtOpen: 1.2 });
    const t = inserted.at(-1);
    expect(t.diAtOpen).toBe(0);
    expect(t.diAtOpenProvenance).toBe('measured');
  });
});

const regBase = {
  assetClass: 'crypto_spot' as any, entryPrice: 100, stopLoss: 95, takeProfit: 110,
  positionSize: 100, dollarValue: 100, quantity: 1, frictionCost: 0,
  regime: 'neutral' as any, regimeScore: 0.5, signalType: 'BUY' as any, strategy: 'p3_test',
  hybridScore: 0.5, predictiveConfidence: 0.5, regimeWeight: 1, decayPenalty: 0, pool: 'ideal' as const,
};

describe('P3 builder 3 — registerOpenVtsTrade (behavioural)', () => {
  beforeEach(() => { inserted.length = 0; });

  it('a lane DI → kernel input recorded as-is, measured; trailing-engine DI stays the bare 50, defaulted', async () => {
    await registerOpenVtsTrade({ ...regBase, symbol: 'P3D/USD', kernelDiInputAtOpen: 72, realDiAtOpen: 72, atrAtOpen: 2.5 } as any);
    const t = inserted.at(-1);
    expect(t.kernelDiInputAtOpen).toBe(72);
    expect(t.kernelDiProvenance).toBe('measured');
    expect(t.realDiAtOpen).toBe(72);
    expect(t.diAtOpen).toBe(50);
    expect(t.diAtOpenProvenance).toBe('defaulted');
    expect(t.atrAtOpen).toBe(2.5);
    expect(t.atrProvenance).toBe('measured');
    expect(t.volNoiseAtOpen).toBe(0.3);
    expect(t.volNoiseProvenance).toBe('defaulted');
    expect(t.volNoiseAtOpenMeasured).toBeNull();
  });

  it('no lane DI → the kernel default is written (never silently absent), defaulted; ATR absent → missing', async () => {
    await registerOpenVtsTrade({ ...regBase, symbol: 'P3E/USD', realDiAtOpen: null } as any);
    const t = inserted.at(-1);
    expect(t.kernelDiInputAtOpen).toBe(KERNEL_DEFAULT_DI);
    expect(t.kernelDiProvenance).toBe('defaulted');
    expect(t.realDiAtOpen).toBeNull();
    expect(t.atrAtOpen).toBeUndefined();
    expect(t.atrProvenance).toBe('missing');
  });

  it('a measured lane DI of 0 is measured, not replaced by the default', async () => {
    await registerOpenVtsTrade({ ...regBase, symbol: 'P3F/USD', kernelDiInputAtOpen: 0, realDiAtOpen: 0 } as any);
    const t = inserted.at(-1);
    expect(t.kernelDiInputAtOpen).toBe(0);
    expect(t.kernelDiProvenance).toBe('measured');
  });
});

describe('P3 xStock caller — realDiAtOpen is the lane DI (A14)', () => {
  const ec = src('server/asset_classes/xstock_spot/eval-cycle.ts');
  it('the record takes the lane DI, not a hardcoded null, and the kernel input is that same value', () => {
    expect(ec).toMatch(/realDiAtOpen: laneRealDi \?\? null,/);
    expect(ec).not.toMatch(/realDiAtOpen: null,/);
    expect(ec).toMatch(/const DI = laneRealDi;/);
    expect(ec).toMatch(/kernelDiInputAtOpen: DI,/);
  });
  it('end to end through builder 3: equal when a lane DI exists, null (kernel default 50) when it does not', async () => {
    for (const laneRealDi of [58.3, undefined]) {
      inserted.length = 0;
      const DI = laneRealDi;
      await registerOpenVtsTrade({ ...regBase, symbol: `P3X${laneRealDi ?? 'N'}/USD`, realDiAtOpen: laneRealDi ?? null, kernelDiInputAtOpen: DI } as any);
      const t = inserted.at(-1);
      if (laneRealDi !== undefined) {
        expect(t.realDiAtOpen).toBe(t.kernelDiInputAtOpen);
        expect(t.kernelDiProvenance).toBe('measured');
      } else {
        expect(t.realDiAtOpen).toBeNull();
        expect(t.kernelDiInputAtOpen).toBe(50);
        expect(t.kernelDiProvenance).toBe('defaulted');
      }
    }
  });
});

describe('P3 builder 2 — the crypto inline open (source fence)', () => {
  const vts = src('server/services/vts-runner.ts');
  const lit = (() => {
    const s = vts.indexOf('const _vtsKernelDi = stampInput(DI, KERNEL_DEFAULT_DI);');
    expect(s).toBeGreaterThan(-1);
    const body = vts.slice(vts.indexOf('const openTrade: OpenVirtualTrade = {', s));
    return body.slice(0, body.indexOf('\n  };'));
  })();
  it('records the kernel DI it used with provenance, without touching the kernel input', () => {
    expect(lit).toMatch(/kernelDiInputAtOpen: _vtsKernelDi\.used as number,/);
    expect(lit).toMatch(/kernelDiProvenance: _vtsKernelDi\.provenance,/);
    expect(lit).toMatch(/realDiAtOpen: propagatedDi \?\? null,/);
    expect(vts).toMatch(/const DI = propagatedDi;/);
  });
  it('stand-ins unchanged, each flagged', () => {
    expect(lit).toMatch(/diAtOpen: 50,/);
    expect(lit).toMatch(/volNoiseAtOpen: 0\.3,/);
    expect(lit).toMatch(/diAtOpenProvenance: 'defaulted',/);
    expect(lit).toMatch(/volNoiseProvenance: 'defaulted',/);
    expect(lit).toMatch(/volNoiseAtOpenMeasured: null,/);
    expect(lit).toMatch(/atrProvenance: _vtsAtr\.provenance,/);
  });
});

describe('P3 paper writer + reader (source fences)', () => {
  const aee = src('server/services/active-execution-engine.ts');
  it('writer: values unchanged, three provenance keys beside them', () => {
    expect(aee).toMatch(/di_at_open: stampInput\(\(signal as any\)\?\.diAtQueue \?\? \(signal as any\)\?\.metadata\?\.DI, 50\)\.used,/);
    expect(aee).toMatch(/vol_noise_at_open: stampInput\(\(signal as any\)\?\.metadata\?\.VolNoise, 0\.3\)\.used,/);
    expect(aee).toMatch(/di_provenance: stampInput\(/);
    expect(aee).toMatch(/vol_noise_provenance: stampInput\(/);
    expect(aee).toMatch(/atr_provenance: 'atr_at_open' in atrAtOpenStamp\(/);
  });
  it('reader: nullish, not truthy — the old truthiness reads are gone', () => {
    expect(aee).toMatch(/const atrAtOpen = readMeasuredOr\(metadata\?\.atr_at_open, 0\);/);
    expect(aee).toMatch(/const diAtOpen = readMeasuredOr\(metadata\?\.di_at_open, 50\);/);
    expect(aee).toMatch(/const volNoiseAtOpen = readMeasuredOr\(metadata\?\.vol_noise_at_open, 0\.3\);/);
    expect(aee).not.toMatch(/metadata\?\.di_at_open \? parseFloat/);
  });
});
