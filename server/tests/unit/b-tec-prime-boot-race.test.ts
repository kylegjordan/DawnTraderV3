/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B-TEC-PRIME-BOOT-RACE (#1053) — OBJ-5 fences for the TEC boot order
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * The B79.TEC bootstrap (primeTECConfig, then loadTrailingStates) must run
 * before every boot-time exit pass. Two starters exist on the boot path
 * (pre-audit A1): the VTS start (`bootOrchestrator.initialize()`) and the
 * paper-engine resume (`resumeActiveEngines()`).
 *
 *   1. Source-order fence (P-2): reads server/index.ts and asserts the prime
 *      and the trailing-state load sit above both starters, and that a
 *      runtime fence sits directly above each starter — the resume's fence
 *      OUTSIDE the try whose catch swallows every error.
 *   2. Runtime fence (P-3): `assertTECPrimedBeforeStarter` exits non-zero
 *      when the TEC cache is not primed, and is silent once it is.
 *
 * Reach (Langston Step-2 ruling): the source fence sees only index.ts, so a
 * starter launched from a module-load side effect is invisible to it; the
 * runtime fence cannot fire on the shipped build. Neither one's silence is
 * verification evidence (#661 leg 3).
 * ═════════════════════════════════════════════════════════════════════════════
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const mockRows = { current: [] as any[] };
vi.mock('../../db.js', () => ({
  db: {
    select: () => ({
      from: () => ({
        where: async () => mockRows.current,
      }),
    }),
  },
}));
vi.mock('../../core/math/cost-model.js', () => ({
  getCachedCostMetrics: () => ({ fee: 0, slippage: 0, spread: 0, takerFee: 0, totalCost: 0 }),
  computeNetBreakeven: (entry: number) => entry,
  computeNetTargetFloor: (target: number) => target,
  computeTotalRoundTripCost: () => 0,
}));
vi.mock('../../storage.js', () => ({
  storage: {
    getActiveOpenPositions: async () => [],
    updateActiveOpenPosition: async () => undefined,
  },
}));
vi.mock('../../services/trade-safety.js', () => ({
  persistTrailingStates: () => undefined,
}));

// ─── 1. Source-order fence ────────────────────────────────────────────────

const INDEX_SRC = fs.readFileSync(path.resolve(__dirname, '../../index.ts'), 'utf8');

/** Offset of the ONLY match of `re` in index.ts (fails if zero or several). */
function only(re: RegExp, label: string): number {
  const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  const hits = [...INDEX_SRC.matchAll(g)];
  expect(hits.length, `${label}: expected exactly one match of ${re}`).toBe(1);
  return hits[0].index as number;
}

describe('B-TEC-PRIME-BOOT-RACE — source order in server/index.ts (P-2)', () => {
  const prime = only(/^\s*await primeTECConfig\(\);/m, 'prime');
  const load = only(/^\s*loadTrailingStates\(\);/m, 'trailing-state load');
  const vtsStart = only(/^\s*await bootOrchestrator\.initialize\(\);/m, 'VTS start');
  const resume = only(/^\s*await resumeActiveEngines\(\);/m, 'paper-engine resume');
  const fenceVts = only(/^\s*assertTECPrimedBeforeStarter\('VTS start/m, 'VTS fence');
  const fenceResume = only(/^\s*assertTECPrimedBeforeStarter\('paper-engine resume/m, 'resume fence');

  it('primes the TEC cache before loading trailing states', () => {
    expect(prime).toBeLessThan(load);
  });

  it('runs the whole B79.TEC bootstrap before the VTS start', () => {
    expect(load).toBeLessThan(vtsStart);
  });

  it('runs the whole B79.TEC bootstrap before the paper-engine resume', () => {
    expect(load).toBeLessThan(resume);
  });

  it('fences the VTS start, after the bootstrap and with no other starter in between', () => {
    expect(load).toBeLessThan(fenceVts);
    expect(fenceVts).toBeLessThan(vtsStart);
    expect(INDEX_SRC.slice(fenceVts, vtsStart)).not.toMatch(/resumeActiveEngines\(\)/);
  });

  it('fences the paper-engine resume OUTSIDE the try whose catch swallows errors', () => {
    expect(load).toBeLessThan(fenceResume);
    expect(fenceResume).toBeLessThan(resume);
    // The nearest `try {` above the resume must open AFTER the fence, i.e. the
    // fence is not inside that try (its catch logs "Reset failed" and swallows).
    const tryAboveResume = INDEX_SRC.lastIndexOf('try {', resume);
    expect(tryAboveResume).toBeGreaterThan(fenceResume);
    expect(INDEX_SRC.slice(resume, resume + 600)).toMatch(/\[ActiveEngineService\] ⚠️ Reset failed:/);
  });
});

// ─── 2. Runtime fence ─────────────────────────────────────────────────────

const wildcardBase = {
  moduleName: 'trailing_exit',
  exchange: '*',
  assetClass: '*',
  strategy: '*',
  regime: '*',
  updatedAt: new Date(),
  updatedBy: 'test',
};

function seedFullActive() {
  mockRows.current = [
    { ...wildcardBase, assetClass: 'crypto_spot', constantName: 'break_even_enabled', value: false },
    { ...wildcardBase, assetClass: 'crypto_perp', constantName: 'break_even_enabled', value: false },
    { ...wildcardBase, assetClass: 'xstock_spot', constantName: 'break_even_enabled', value: false },
    { ...wildcardBase, assetClass: 'xstock_perp', constantName: 'break_even_enabled', value: false },
    { ...wildcardBase, constantName: 'break_even_trigger_r', value: 1.0 },
    { ...wildcardBase, constantName: 'target_lock_r', value: 1.5 },
    { ...wildcardBase, constantName: 'trail_distance_atr_multiplier', value: 1.0 },
    { ...wildcardBase, constantName: 'persistence_debounce_ms', value: 5000 },
    {
      ...wildcardBase,
      constantName: 'moonbag_qualifying_strategies',
      value: ['strong_bull_trend', 'sma_trend_ride', 'vwap_pullback', 'breakout'],
    },
    {
      ...wildcardBase,
      constantName: 'moonbag_qualifying_source_pools',
      value: { vwap_pullback: ['quant-strong_trend'] },
    },
    { ...wildcardBase, constantName: 'moonbag_max_duration_ms', value: 14400000 },
    { ...wildcardBase, constantName: 'moonbag_cap_mode', value: 'reserved_slots' },
    { ...wildcardBase, constantName: 'moonbag_reserved_slots', value: 1 },
    { ...wildcardBase, constantName: 'rung_floor_slippage_buffer_multiplier', value: 1.0 },
    { ...wildcardBase, constantName: 'trailing_enabled_vts', value: true },
    { ...wildcardBase, constantName: 'trailing_enabled_active', value: true },
  ];
}

describe('B-TEC-PRIME-BOOT-RACE — assertTECPrimedBeforeStarter (P-3)', () => {
  let exitSpy: ReturnType<typeof vi.spyOn>;
  let errSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.resetModules(); // fresh module state: tecBootstrap.ready starts false
    exitSpy = vi.spyOn(process, 'exit').mockImplementation((() => undefined) as any);
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    exitSpy.mockRestore();
    errSpy.mockRestore();
  });

  it('exits non-zero with [TEC_BOOT_ORDER_FATAL] when the TEC cache is not primed', async () => {
    const tec = await import('../../services/trailing-exit-controller.js');
    expect(tec.getTECBootstrapStatus().ready).toBe(false);
    tec.assertTECPrimedBeforeStarter('VTS start (bootOrchestrator.initialize)');
    expect(exitSpy).toHaveBeenCalledTimes(1);
    expect(exitSpy).toHaveBeenCalledWith(1);
    const logged = errSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).toContain('[TEC_BOOT_ORDER_FATAL]');
    expect(logged).toContain('VTS start (bootOrchestrator.initialize)');
  });

  it('is silent once primeTECConfig has completed', async () => {
    const { clearModuleConstantsCache } = await import('../../services/module-constants-service.js');
    clearModuleConstantsCache();
    seedFullActive();
    const tec = await import('../../services/trailing-exit-controller.js');
    await tec.primeTECConfig();
    expect(tec.getTECBootstrapStatus().ready).toBe(true);
    tec.assertTECPrimedBeforeStarter('paper-engine resume (resumeActiveEngines)');
    expect(exitSpy).not.toHaveBeenCalled();
    const logged = errSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(logged).not.toContain('[TEC_BOOT_ORDER_FATAL]');
  });
});
