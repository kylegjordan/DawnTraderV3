/**
 * B-XSTOCK-ATR-RECORD (KD-165, sprint row 196a) — T3: the TEC branch flip under KD-36.
 *
 * Before this batch an xStock active open stamped `atr_at_open: 0`, so the engine's exit check passed `atr: 0` and the
 * TEC took the HARD FLOOR (`tec-evaluator.ts` :366). The VTS shadow did the same through `trade.atrAtOpen ?? 0`. Once
 * opens carry the MCE ATR (P1/P2), `useTrailing: true` with `atr > 0` takes the STATE MACHINE (:392) instead.
 *
 * Pre-audit §6 claims that under KD-36 (break-even, trailing and the moonbag all OFF in paper AND VTS) the flip changes
 * no exit price and no exit reason on an ordinary path, and lists the deliberate differences (a)–(h). This file drives
 * the REAL evaluator and trailing controller (DB mocked to a KD-36 seed) for both caller modes and compares `atr: 0`
 * against `atr: 2` tick by tick, plus the differences that show on the detector's own triggers: (a) a halt defers the
 * level check, and (i) the first evaluation per symbol per lane after a start or an idle eviction is a cold-start defer.
 * Only the state machine consults the detector (`tec-evaluator.ts` :403); the floor returns before it (:365-385).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const mockRows = { current: [] as any[] };
vi.mock('../../db.js', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => mockRows.current }) }),
    insert: () => ({ values: () => ({ onConflictDoUpdate: async () => undefined }) }),
  },
}));
vi.mock('../../core/math/cost-model.js', () => ({
  getCachedCostMetrics: () => ({ fee: 0, slippage: 0, spread: 0, takerFee: 0, totalCost: 0 }),
  computeNetBreakeven: (entry: number) => entry,
  computeNetTargetFloor: (target: number) => target,
  computeTotalRoundTripCost: () => 0,
}));
vi.mock('../../storage.js', () => ({
  storage: { getActiveOpenPositions: async () => [], updateActiveOpenPosition: async () => undefined },
}));
vi.mock('../../services/trade-safety.js', () => ({ persistTrailingStates: () => undefined }));
// RE-CUT ONLY (KD-165 onto 27e33d6c9): this build predates `priceLevelChecksDeferred` on the TEC result (it arrives
// with 5f98bfd17). The defer itself is the same here — the state machine consults the detector once per tick and skips
// the price-level checks while it is active (`tec-evaluator.ts` hoisted consult) — so record the detector's own verdict
// through a pass-through wrapper and read `deferred` from it when the result field is absent. Nothing else changes.
const lastDiscontinuity = { active: false };
vi.mock('../../services/price-discontinuity-detector.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../services/price-discontinuity-detector.js')>();
  return {
    ...actual,
    isDiscontinuityActive: (...args: Parameters<typeof actual.isDiscontinuityActive>) => {
      const r = actual.isDiscontinuityActive(...args);
      lastDiscontinuity.active = !!r.active;
      return r;
    },
  };
});

import { evaluateTECExit } from '../../services/tec-evaluator.js';
import { clearTrailingState, getTrailingState, primeTECConfig, _testClearEngineConfigCache } from '../../services/trailing-exit-controller.js';
import { clearModuleConstantsCache } from '../../services/module-constants-service.js';
import { clearSymbolState, _testInjectDividendCalendar } from '../../services/price-discontinuity-detector.js';
import { XSTOCK_SPOT_REGISTRY, _replaceXstockUniverse, type XstockSpotEntry } from '../../../shared/asset-classes.js';

/** The KD-36 posture (Kyle 2026-11-05): break-even, trailing and the moonbag OFF in paper AND VTS. */
function seedKd36() {
  const w = { moduleName: 'trailing_exit', exchange: '*', assetClass: '*', strategy: '*', regime: '*', updatedAt: new Date(), updatedBy: 'test' };
  const be = (cls: string) => ({ ...w, assetClass: cls, constantName: 'break_even_enabled', value: false });
  mockRows.current = [
    be('crypto_spot'), be('crypto_perp'), be('xstock_spot'), be('xstock_perp'),
    { ...w, constantName: 'break_even_trigger_r', value: 1.0 },
    { ...w, constantName: 'target_lock_r', value: 1.5 },
    { ...w, constantName: 'trail_distance_atr_multiplier', value: 1.0 },
    { ...w, constantName: 'persistence_debounce_ms', value: 5000 },
    { ...w, constantName: 'moonbag_qualifying_strategies', value: [] },
    { ...w, constantName: 'moonbag_qualifying_source_pools', value: {} },
    { ...w, constantName: 'moonbag_max_duration_ms', value: 14400000 },
    { ...w, constantName: 'moonbag_cap_mode', value: 'reserved_slots' },
    { ...w, constantName: 'moonbag_reserved_slots', value: 1 },
    { ...w, constantName: 'rung_floor_slippage_buffer_multiplier', value: 1.0 },
    { ...w, constantName: 'trailing_enabled_vts', value: false },
    { ...w, constantName: 'trailing_enabled_active', value: false },
  ];
}

const START = Date.parse('2026-10-14T15:00:00Z'); // a Wednesday in the US regular session — the xStock venue gate reads Date
const ENTRY = 100, STOP = 95, TARGET = 110;
type Mode = 'paper' | 'vts';
type Tick = { shouldExit: boolean; exitReason: string | null; exitPrice: number | null; deferred: boolean; stateWritten: boolean };
let seq = 0;

/** Replay one bid path for one trade (fresh trade id, fresh symbol state), ticks 6 s apart. */
async function replay(mode: Mode, atr: number, bids: number[], symbol = 'NVDAx/USD', assetClass = 'xstock_spot', offsetsMs?: number[]): Promise<Tick[]> {
  const tradeId = `kd165-${mode}-${atr}-${++seq}`;
  clearSymbolState(symbol);
  let stopPrice = STOP;
  const out: Tick[] = [];
  try {
    for (let i = 0; i < bids.length; i++) {
      const currentTs = START + (offsetsMs?.[i] ?? i * 6_000);
      vi.setSystemTime(currentTs);
      // Production refreshes the TEC config on a timer; across a simulated halt (> 5 min) do the same, or the
      // TEC's own stale-snapshot fail-closed throws before the exit check runs.
      if (i > 0 && currentTs - (START + (offsetsMs?.[i - 1] ?? (i - 1) * 6_000)) > 60_000) {
        _testClearEngineConfigCache();
        await primeTECConfig();
      }
      lastDiscontinuity.active = false;
      const d = await evaluateTECExit({
        tradeId, symbol, entryPrice: ENTRY, stopPrice, targetPrice: TARGET,
        currentPrice: bids[i] + 0.05, triggerPrice: bids[i], atr,
        holdDurationMs: 60_000 + i * 6_000, maxHoldMs: Infinity,
        context: { exchange: 'kraken', assetClass, strategy: 'sma_trend_ride', regime: 'strong_bull_trend' },
        useTrailing: true, callerMode: mode, sentinelLane: mode, currentTs,
      });
      stopPrice = d.newStopPrice ?? stopPrice;
      out.push({ shouldExit: d.shouldExit, exitReason: d.exitReason ?? null, exitPrice: d.exitPrice ?? null, deferred: (d as any).priceLevelChecksDeferred !== undefined ? !!(d as any).priceLevelChecksDeferred : (lastDiscontinuity.active && !d.shouldExit), stateWritten: getTrailingState(tradeId) !== undefined });
      if (d.shouldExit) break;
    }
  } finally {
    clearTrailingState(tradeId);
    clearSymbolState(symbol);
  }
  return out;
}
const outcome = (t: Tick[]) => t.map(x => ({ shouldExit: x.shouldExit, exitReason: x.exitReason, exitPrice: x.exitPrice }));

describe('T3 — KD-36: the xStock floor → state-machine flip changes no exit on an ordinary path', () => {
  // The discontinuity detector only acts on symbols in the runtime xStock universe, which is empty until the
  // universe service loads it at boot. Register the test symbol, or every detector assertion here is vacuous.
  let savedUniverse: Map<string, XstockSpotEntry>;
  beforeEach(async () => {
    savedUniverse = new Map(XSTOCK_SPOT_REGISTRY);
    _replaceXstockUniverse(new Map([...savedUniverse, ['NVDAx/USD', { name: 'NVIDIA', sector: 'XLK' }]]));
    _testInjectDividendCalendar([]);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
    clearModuleConstantsCache();
    seedKd36();
    _testClearEngineConfigCache();
    await primeTECConfig();
  });
  afterEach(() => {
    vi.useRealTimers();
    _replaceXstockUniverse(savedUniverse);
  });

  // Gradual paths — no tick moves more than ~1 % — so the discontinuity detector has no gap to defer on.
  const PATHS: Record<string, { bids: number[]; last: { exitReason: string | null; exitPrice: number | null } }> = {
    'in band, no exit': { bids: [100, 100.4, 99.7, 100.2, 100.1], last: { exitReason: null, exitPrice: null } },
    'stop cross': { bids: [100, 99.2, 98.4, 97.6, 96.8, 96.0, 95.2, 94.6], last: { exitReason: 'stop_hit', exitPrice: STOP } },
    'target cross': { bids: [100, 100.9, 101.8, 102.7, 103.6, 104.5, 105.4, 106.3, 107.2, 108.1, 109.0, 109.9, 110.6], last: { exitReason: 'target_hit', exitPrice: TARGET } },
    'through +1R and back to the stop': {
      bids: [100, 100.9, 101.8, 102.7, 103.6, 104.5, 105.4, 106.3, 105.4, 104.5, 103.6, 102.7, 101.8, 100.9, 100.0, 99.1, 98.2, 97.3, 96.4, 95.5, 94.7],
      last: { exitReason: 'stop_hit', exitPrice: STOP },
    },
  };

  for (const mode of ['paper', 'vts'] as Mode[]) {
    for (const [name, p] of Object.entries(PATHS)) {
      it(`${mode}: ${name} — atr 0 (floor) and atr 2 (state machine) give the same ticks`, async () => {
        const floor = await replay(mode, 0, p.bids);
        const machine = await replay(mode, 2, p.bids);
        expect(outcome(machine)).toEqual(outcome(floor));
        const last = machine[machine.length - 1];
        // A no-exit tick carries the mark as exitPrice; it is only an exit price when shouldExit is true.
        if (p.last.exitReason === null) expect(last.shouldExit).toBe(false);
        else expect({ shouldExit: last.shouldExit, exitReason: last.exitReason, exitPrice: last.exitPrice }).toEqual({ shouldExit: true, ...p.last });
        // The detector is live here (the symbol is registered). Difference (i): the state machine's first tick is the
        // cold-start defer; no tick after it defers, because no path below moves more than ~1 % per 6 s. The floor never
        // consults the detector, so it never defers.
        expect(machine[0].deferred).toBe(true);
        expect(machine.slice(1).some(t => t.deferred)).toBe(false);
        expect(floor.some(t => t.deferred)).toBe(false);
        // KD-36: no break-even, trailing or moonbag reason is reachable on either branch.
        for (const t of [...floor, ...machine]) expect(t.exitReason ?? '').not.toMatch(/break_even|trail|moonbag/i);
        // Difference (d): the state machine initialises trailing state; the floor never does.
        expect(machine[0].stateWritten).toBe(true);
        expect(floor.some(t => t.stateWritten)).toBe(false);
      });
    }
  }

  // T4 control: crypto paper already carries an ATR and already runs the state machine. On the same paths it must give
  // the same ticks as the xStock state-machine run, so the xStock flip lands on the path crypto has been running.
  for (const [name, p] of Object.entries(PATHS)) {
    it(`control — crypto paper (atr 2) on "${name}" matches the xStock state-machine ticks`, async () => {
      const crypto = await replay('paper', 2, p.bids, 'SOL/USD', 'crypto_spot');
      const xstock = await replay('paper', 2, p.bids);
      expect(outcome(crypto)).toEqual(outcome(xstock));
      expect(crypto[0].stateWritten).toBe(true);
    });
  }

  it('the ATR_FLOOR warning fires on the old (atr 0) branch and not on the new one — difference (e)', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    try {
      await replay('paper', 0, PATHS['stop cross'].bids);
      const floorWarns = warn.mock.calls.filter((c: unknown[]) => String(c[0]).includes('[ATR_FLOOR]')).length;
      warn.mockClear();
      await replay('paper', 2, PATHS['stop cross'].bids);
      const machineWarns = warn.mock.calls.filter((c: unknown[]) => String(c[0]).includes('[ATR_FLOOR]')).length;
      expect(floorWarns).toBe(1);
      expect(machineWarns).toBe(0);
    } finally {
      warn.mockRestore();
    }
  });

  it('a fast 10 % gap below the halt and corporate-action thresholds: both branches exit at the stop on the gap tick', async () => {
    const gap = [100, 100.2, 99.9, 100.1, 90]; // a 10 % one-tick gap through the stop, 6 s after the prior tick
    const floor = await replay('paper', 0, gap);
    const machine = await replay('paper', 2, gap);
    // Pinned to the observed outcome: 6 s is under the 300 s halt gap and 10 % is under the 40 % corporate-action move,
    // so the detector stays IDLE and the state machine exits on the same tick, at the same price, as the floor.
    expect(floor).toHaveLength(gap.length);
    expect(machine).toHaveLength(gap.length);
    expect(floor[gap.length - 1]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
    expect(machine[gap.length - 1]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
    // No third outcome: every tick on either branch is either no exit or this same stop at this same price.
    for (const t of [...floor, ...machine]) {
      if (t.shouldExit) expect({ exitReason: t.exitReason, exitPrice: t.exitPrice }).toEqual({ exitReason: 'stop_hit', exitPrice: STOP });
    }
  });

  it('a halt (over 5 min silent, then a 6 % gap through the stop): the floor exits at once; the state machine defers — difference (a)', async () => {
    const bids = [100, 100.2, 99.9, 100.1, 94, 94, 94];
    const resume = 18_000 + 400_000; // 400 s after the last tick: over the 300 s halt gap, and 6 % is over the 0.5 % halt move
    const offsets = [0, 6_000, 12_000, 18_000, resume, resume + 6_000, resume + 36_000];
    const floor = await replay('paper', 0, bids, 'NVDAx/USD', 'xstock_spot', offsets);
    const machine = await replay('paper', 2, bids, 'NVDAx/USD', 'xstock_spot', offsets);
    expect(floor).toHaveLength(5);
    expect(floor[4]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
    // The resume tick and the next tick inside the 30 s clearing window are deferred; the first tick past it exits at the
    // same stop and the same price the floor booked, 36 s later.
    expect(machine).toHaveLength(7);
    expect(machine.slice(4, 6).map(t => ({ shouldExit: t.shouldExit, deferred: t.deferred }))).toEqual([
      { shouldExit: false, deferred: true },
      { shouldExit: false, deferred: true },
    ]);
    expect(machine[6]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
  });

  it('cold start: a first evaluation already through the stop — the floor exits on it; the state machine one tick later — difference (i)', async () => {
    const bids = [94, 94];
    const floor = await replay('paper', 0, bids);
    const machine = await replay('paper', 2, bids);
    expect(floor).toHaveLength(1);
    expect(floor[0]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
    expect(machine).toHaveLength(2);
    expect(machine[0]).toMatchObject({ shouldExit: false, deferred: true });
    expect(machine[1]).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: STOP, deferred: false });
  });

  it('the detector is live in this file: the test symbol is in the runtime xStock universe', async () => {
    const { XSTOCK_SPOT_SYMBOLS } = await import('../../../shared/asset-classes.js');
    expect(XSTOCK_SPOT_SYMBOLS.has('NVDAx/USD')).toBe(true);
  });
});
