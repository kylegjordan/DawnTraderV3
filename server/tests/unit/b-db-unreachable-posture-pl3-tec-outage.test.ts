/**
 * B-DB-UNREACHABLE-POSTURE PL-3 (#1260, objective 3) — the TEC exit check used while the database is down.
 *
 * `evaluateTECExitDuringOutage` is exercised against the REAL trailing-state map and the REAL discontinuity detector;
 * only the database, cost model, storage and persistence are mocked (they must never be reached by this arm — the TEC
 * settings cache is deliberately left EMPTY in every behaviour test, so any settings read would throw).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../db.js', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => [] }) }),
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

import { evaluateTECExitDuringOutage, evaluateTECExit, type TECExitInput } from '../../services/tec-evaluator.js';
import {
  initializeTrailingState, clearTrailingState, getTrailingState, _testClearEngineConfigCache,
} from '../../services/trailing-exit-controller.js';
import { clearModuleConstantsCache } from '../../services/module-constants-service.js';
import {
  _testClearAllState as clearDetector, _testGetSymbolEntry,
} from '../../services/price-discontinuity-detector.js';
import { seedXstockUniverse } from '../helpers/seed-xstock-universe.js';

const ROOT = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const T0 = 1_800_000_000_000;

function input(over: Partial<TECExitInput> = {}): TECExitInput {
  return {
    tradeId: 'trade-crypto-1',
    symbol: 'BTC/USD',
    entryPrice: 100, stopPrice: 95, targetPrice: 110,
    currentPrice: 100, triggerPrice: 100, atr: 2,
    holdDurationMs: 60_000, maxHoldMs: 86_400_000,
    context: { exchange: 'kraken', assetClass: 'crypto_spot', strategy: 'breakout', regime: 'TREND_FRIENDLY_STABLE' },
    useTrailing: true, callerMode: 'paper', sentinelLane: 'paper', currentTs: T0,
    currentSlotTotal: 10,
    ...over,
  } as TECExitInput;
}

beforeEach(() => {
  // EMPTY settings caches: a settings read anywhere on this arm would throw and fail the test.
  clearModuleConstantsCache();
  _testClearEngineConfigCache();
  clearDetector();
  seedXstockUniverse();
  for (const id of ['trade-crypto-1', 'trade-x-1', 'trade-moon-1']) clearTrailingState(id);
});

describe('settings independence', () => {
  it('the normal arm throws on an empty TEC settings cache; the outage arm decides anyway', async () => {
    await expect(evaluateTECExit(input())).rejects.toThrow();
    const d = evaluateTECExitDuringOutage(input({ currentPrice: 94.3, triggerPrice: 94 }));
    expect(d).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 94.3 });
  });
});

describe('stop and target against the position row (no TEC state)', () => {
  it('stop: the trigger crossing decides; the booking value is currentPrice (8a-P2 parity), never the level', () => {
    const d = evaluateTECExitDuringOutage(input({ currentPrice: 93.7, triggerPrice: 93.5 }));
    expect(d).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 93.7 });
    expect(d.outage).toMatchObject({ stopUsed: 95, stopSource: 'position_row', targetUsed: 110 });
  });

  it('a touch exactly at the stop is a hit', () => {
    expect(evaluateTECExitDuringOutage(input({ currentPrice: 95.1, triggerPrice: 95 }))).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 95.1 });
  });

  it('target: the trigger reaching the level decides; the booking value is currentPrice', () => {
    expect(evaluateTECExitDuringOutage(input({ currentPrice: 110.1, triggerPrice: 110 }))).toMatchObject({ shouldExit: true, exitReason: 'target_hit', exitPrice: 110.1 });
    expect(evaluateTECExitDuringOutage(input({ currentPrice: 112.4, triggerPrice: 112.25 }))).toMatchObject({ shouldExit: true, exitReason: 'target_hit', exitPrice: 112.4 });
  });

  it('between the levels: no exit, nothing booked', () => {
    const d = evaluateTECExitDuringOutage(input({ triggerPrice: 101 }));
    expect(d).toMatchObject({ shouldExit: false, exitReason: null, exitPrice: 0 });
    expect(d.noDecisionReason).toBeUndefined();
  });

  it('the trigger decides even when currentPrice sits above the stop (KD-198(2)); booking stays currentPrice', () => {
    const d = evaluateTECExitDuringOutage(input({ currentPrice: 96, triggerPrice: 94 }));
    expect(d).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 96 });
  });

  it('currentPrice alone through a level does not decide a hit — only the trigger does', () => {
    const d = evaluateTECExitDuringOutage(input({ currentPrice: 94, triggerPrice: 96 }));
    expect(d).toMatchObject({ shouldExit: false, exitReason: null, exitPrice: 0 });
  });
});

describe('no usable mark ⇒ no decision (the guard evaluateTECExit applies first)', () => {
  for (const bad of [null, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    it(`currentPrice ${String(bad)}: no exit, no_usable_mark, detector not consulted`, () => {
      const d = evaluateTECExitDuringOutage(input({ symbol: 'AAPL/USD', tradeId: 'trade-x-1', currentPrice: bad as number | null, triggerPrice: 94 }));
      expect(d).toMatchObject({ shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_usable_mark' });
      expect(d.outage.discontinuity).toBeNull();
      expect(_testGetSymbolEntry('AAPL/USD', 'paper')).toBeUndefined();
    });
  }
});

describe('no real price ⇒ no decision', () => {
  for (const bad of [null, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
    it(`triggerPrice ${String(bad)}: no exit, no_transactable_side, detector not consulted`, () => {
      const d = evaluateTECExitDuringOutage(input({ symbol: 'AAPL/USD', tradeId: 'trade-x-1', triggerPrice: bad as number | null }));
      expect(d).toMatchObject({ shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side' });
      expect(d.outage.discontinuity).toBeNull();
      expect(_testGetSymbolEntry('AAPL/USD', 'paper')).toBeUndefined();
    });
  }
});

describe('stop from the live TEC state', () => {
  it('a ratcheted TEC stop wins over the position row', () => {
    const s = initializeTrailingState('trade-crypto-1', 'BTC/USD', 100, 110, 95);
    s.currentStopPrice = 100; // break-even ratchet the last good cycle made
    const d = evaluateTECExitDuringOutage(input({ currentPrice: 99.6, triggerPrice: 99.5 }));
    expect(d).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 99.6 });
    expect(d.outage).toMatchObject({ stopUsed: 100, stopSource: 'tec_state' });
    // same price with the row stop alone would NOT have been a hit
    clearTrailingState('trade-crypto-1');
    expect(evaluateTECExitDuringOutage(input({ triggerPrice: 99.5 })).shouldExit).toBe(false);
  });

  it('an unusable TEC stop falls back to the row', () => {
    const s = initializeTrailingState('trade-crypto-1', 'BTC/USD', 100, 110, 95);
    s.currentStopPrice = Number.NaN;
    expect(evaluateTECExitDuringOutage(input({ triggerPrice: 101 })).outage).toMatchObject({ stopUsed: 95, stopSource: 'position_row' });
  });

  it('never advances the TEC state', () => {
    const s = initializeTrailingState('trade-crypto-1', 'BTC/USD', 100, 110, 95);
    const before = JSON.stringify({ ...s, lastUpdated: 0 });
    evaluateTECExitDuringOutage(input({ triggerPrice: 108 }));   // a rally that would move a high-water mark
    evaluateTECExitDuringOutage(input({ triggerPrice: 102 }));
    expect(JSON.stringify({ ...getTrailingState('trade-crypto-1')!, lastUpdated: 0 })).toBe(before);
  });
});

describe('moon-bag (target already latched)', () => {
  it('skips the target check; only the ratcheted stop governs', () => {
    initializeTrailingState('trade-moon-1', 'BTC/USD', 100, 110, 95, 50, 0.3, 2, { tradeMode: 'TRAILING_TAKE', ladderRung: 1 });
    const s = getTrailingState('trade-moon-1')!;
    expect(s.targetLatched).toBe(true);
    s.currentStopPrice = 111;
    const above = evaluateTECExitDuringOutage(input({ tradeId: 'trade-moon-1', triggerPrice: 125 }));
    expect(above).toMatchObject({ shouldExit: false, exitPrice: 0 });
    expect(above.outage.targetUsed).toBeNull();
    expect(evaluateTECExitDuringOutage(input({ tradeId: 'trade-moon-1', currentPrice: 110.6, triggerPrice: 110.5 })))
      .toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 110.6 });
  });
});

describe('xStock discontinuity deferral (the arm consults the detector itself)', () => {
  const x = (over: Partial<TECExitInput>) => input({
    tradeId: 'trade-x-1', symbol: 'AAPL/USD', entryPrice: 200, stopPrice: 190, targetPrice: 230,
    context: { exchange: 'kraken', assetClass: 'xstock_spot', strategy: 'breakout', regime: 'TREND_FRIENDLY_STABLE' },
    ...over,
  });

  it('cold start defers even through the stop; the next steady tick books', () => {
    const cold = evaluateTECExitDuringOutage(x({ triggerPrice: 185, currentTs: T0 }));
    expect(cold).toMatchObject({ shouldExit: false, exitPrice: 0, priceLevelChecksDeferred: true });
    expect(cold.outage.discontinuity).toMatchObject({ active: true, kind: 'cold_start' });
    const steady = evaluateTECExitDuringOutage(x({ currentPrice: 185.2, triggerPrice: 185, currentTs: T0 + 60_000 }));
    expect(steady).toMatchObject({ shouldExit: true, exitReason: 'stop_hit', exitPrice: 185.2 });
    expect(steady.priceLevelChecksDeferred).toBeUndefined();
  });

  it('a halt-resume gap through the stop defers instead of booking the re-priced open', () => {
    evaluateTECExitDuringOutage(x({ triggerPrice: 205, currentTs: T0 }));            // cold start
    evaluateTECExitDuringOutage(x({ triggerPrice: 205, currentTs: T0 + 60_000 }));   // steady
    const resumed = evaluateTECExitDuringOutage(x({ triggerPrice: 180, currentTs: T0 + 60_000 + 10 * 60_000 }));
    expect(resumed).toMatchObject({ shouldExit: false, priceLevelChecksDeferred: true });
    expect(resumed.outage.discontinuity).toMatchObject({ active: true, kind: 'halt_resume_gap' });
    expect(_testGetSymbolEntry('AAPL/USD', 'paper')?.activeKind).toBe('halt_resume_gap');
  });

  it('advances the lane it names, and only that lane', () => {
    evaluateTECExitDuringOutage(x({ triggerPrice: 205, currentTs: T0, callerMode: 'live', sentinelLane: 'live' }));
    expect(_testGetSymbolEntry('AAPL/USD', 'live')).toBeDefined();
    expect(_testGetSymbolEntry('AAPL/USD', 'paper')).toBeUndefined();
  });

  it('a lane contradicting callerMode throws (wiring error), as on the normal arm', () => {
    expect(() => evaluateTECExitDuringOutage(x({ triggerPrice: 205, callerMode: 'paper', sentinelLane: 'live' }))).toThrow(/SENTINEL_LANE/);
  });

  it('crypto is never deferred (detector is a crypto no-op)', () => {
    const d = evaluateTECExitDuringOutage(input({ triggerPrice: 94 }));
    expect(d.outage.discontinuity).toEqual({ active: false });
    expect(d.shouldExit).toBe(true);
  });
});

describe('source fences', () => {
  const tec = stripComments(read('server/services/tec-evaluator.ts'));
  const start = tec.indexOf('export function evaluateTECExitDuringOutage(');
  const tail = tec.slice(start);
  const body = tail.slice(0, tail.search(/\r?\n\}\r?\n/));

  it('the outage arm reads no settings and advances no state', () => {
    expect(start).toBeGreaterThan(0);
    for (const banned of ['resolveTECConstants', 'resolveTECConfig', 'tecUpdatePosition', 'tecShouldClose', 'canEnterMoonbag',
      'getConcurrentMoonbagCount', 'isMoonbagQualifier', 'getCached', 'storage.', 'db.']) {
      expect(body, banned).not.toContain(banned);
    }
    expect(body).toContain('isDiscontinuityActive(');
    expect(body).toContain('resolveSentinelLane(');
  });

  it('the outage arm books currentPrice, never the trigger (8a-P2 invariant)', () => {
    expect(body).toMatch(/exitPrice:\s*currentPrice/);
    expect(body).not.toMatch(/exitPrice:\s*triggerPrice/);
  });

  it('evaluateTECExit does not call the outage arm (outside an outage nothing changes)', () => {
    const s = tec.indexOf('export async function evaluateTECExit(');
    const e = tec.indexOf('export interface TECOutageExitDecision');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    expect(tec.slice(s, e)).not.toContain('evaluateTECExitDuringOutage');
  });

  it('the trailing controller still never consults the detector (callers name their lanes)', () => {
    expect(stripComments(read('server/services/trailing-exit-controller.ts'))).not.toContain('isDiscontinuityActive(');
  });
});
