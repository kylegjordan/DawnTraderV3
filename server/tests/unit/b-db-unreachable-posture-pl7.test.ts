// B-DB-UNREACHABLE-POSTURE PL-7 (#1260) — FIRST BOOKER WINS ON A CRYPTO CLOSE RECORD.
//
// A crypto close is two writes with no transaction between them (the record update, then the position delete). A recovery
// pass, the engine-stop flow and a cycle close can each reach the same open record. The primary guard is in the database
// write itself: `updateClosedTrade` matches only a record that is still OPEN and of the caller's mode, so every later
// writer gets `undefined` and books nothing. These tests pin the guard and every caller's handling of the empty result.
//   G-1  the write's WHERE carries id + mode + closed_at IS NULL (source fence; no database in unit tests).
//   G-2  path 11 (`closeStaleRecordAtReference`) reports 'already_closed' on an empty write and counts neither reconciled
//        nor still-open — run for real against mocked storage / pricing / config.
//   G-3  CONTROL for G-2: a write that returns the row still counts as reconciled.
//   G-4  the engine's crypto close returns before learning on an empty write, and emits learning only after a booked one.
//   G-5  the never-filled drop logs the empty write and still removes the orphaned position.
//   G-6  the engine-stop orphan step treats 'already_closed' as finished.
// POSITIVE CONTROL (mutation-proved while writing): removing `isNull(closedTradesTable.closedAt)` fails G-1; making path 11
// ignore the empty write (plain `await storage.updateClosedTrade(...)`) fails G-2.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const h = vi.hoisted(() => ({
  getClosedTrades: vi.fn(),
  getActiveOpenPositions: vi.fn(async () => []),
  updateClosedTrade: vi.fn(async (): Promise<unknown> => ({})),
  closePaperXstockTrade: vi.fn(),
  getPriceWithFallback: vi.fn(),
  resolveFillDepthGateConfig: vi.fn(),
  addAlert: vi.fn(async () => undefined),
  friction: vi.fn((_c: string) => ({ feeRateMaker: 0.0025, feeRateTaker: 0.004 })),
}));
vi.mock('../../storage', async (orig) => {
  const real = await orig<Record<string, any>>();
  return { ...real, storage: new Proxy(real.storage ?? {}, { get(t, p) {
    if (p === 'getClosedTrades') return h.getClosedTrades;
    if (p === 'getActiveOpenPositions') return h.getActiveOpenPositions;
    if (p === 'updateClosedTrade') return h.updateClosedTrade;
    if (p === 'closePaperXstockTrade') return h.closePaperXstockTrade;
    return (t as any)[p];
  } }) };
});
vi.mock('../../services/live-pricing-adapter.js', async (orig) => ({
  ...(await orig<Record<string, any>>()),
  livePricingAdapter: { getPriceWithFallback: h.getPriceWithFallback },
}));
vi.mock('../../services/execution/depth-gate-config.js', async (orig) => ({
  ...(await orig<Record<string, unknown>>()), resolveFillDepthGateConfig: h.resolveFillDepthGateConfig,
}));
vi.mock('../../core/math/cost-model.js', async (orig) => ({
  ...(await orig<Record<string, unknown>>()), getFrictionForAssetClass: (c: string) => h.friction(c),
}));
vi.mock('../../services/system-alerts.js', async (orig) => ({ ...(await orig<Record<string, unknown>>()), addAlert: h.addAlert }));

import { reconcileIncompleteTrades } from '../../services/active-engine-service';

const noCR = (p: string) => readFileSync(resolve(__dirname, p), 'utf8').split(String.fromCharCode(13)).join('');
const STORAGE = noCR('../../storage.ts');
const AEE = noCR('../../services/active-execution-engine.ts');
const AES = noCR('../../services/active-engine-service.ts');

const RECORD = { id: 't-9', symbol: 'ETH/USD', assetClass: 'crypto_spot', strategyName: 'test', closedAt: null,
  entryPrice: '2000', actualEntryPrice: '2000', quantity: '0.5', fees: '4', slippage: '0.2', entryFee: '0', entrySlippage: '0' };
const QUOTE = { price: 2100, source: 'kraken_ws', producer: 'kraken-ws', observedAt: 1_700_000_000_000 };

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  Object.values(h).forEach((f) => f.mockClear());
  h.updateClosedTrade.mockImplementation(async () => ({}));
  h.friction.mockImplementation((_c: string) => ({ feeRateMaker: 0.0025, feeRateTaker: 0.004 }));
  h.getPriceWithFallback.mockResolvedValue(QUOTE);
  h.resolveFillDepthGateConfig.mockResolvedValue({ warmthMaxAgeMs: 15000, sufficiencyMultiple: 2, minLevels: 1, beyondDepthPenaltyBps: 50 });
});

describe('B-DB-UNREACHABLE-POSTURE PL-7 — the record write matches only an open record of this mode', () => {
  it('G-1 the WHERE carries id, mode and closed_at IS NULL, and the type admits no row', () => {
    const start = STORAGE.indexOf('async updateClosedTrade(');
    expect(start).toBeGreaterThan(-1);
    const body = STORAGE.slice(start, STORAGE.indexOf('\n  }\n', start));
    expect(body).toContain('Promise<ClosedTrade | undefined>');
    expect(body).toContain('.where(and(eq(closedTradesTable.id, id), eq(closedTradesTable.mode, mode), isNull(closedTradesTable.closedAt)))');
    // the interface carries the same contract, so a caller cannot treat the result as always present
    expect(STORAGE).toMatch(/updateClosedTrade\(mode: TradingMode, id: string, updates: ClosedTradeWrite<Partial<ClosedTrade>>\): Promise<ClosedTrade \| undefined>;/);
  });
});

describe('B-DB-UNREACHABLE-POSTURE PL-7 — path 11 reports a lost race as already closed', () => {
  it('G-2 an empty write books nothing and counts as neither reconciled nor still open', async () => {
    h.getClosedTrades.mockResolvedValue([RECORD]);
    h.updateClosedTrade.mockImplementation(async () => undefined);
    const r = await reconcileIncompleteTrades('paper', 'sess-1');
    expect(h.updateClosedTrade).toHaveBeenCalledTimes(1);
    expect(r).toEqual({ reconciled: 0, stillOpen: 0, errors: 0 });
    expect(warn.mock.calls.some((c) => String(c[0]).includes('[B-DB-UNREACHABLE-POSTURE][PATH11_ALREADY_BOOKED:paper]'))).toBe(true);
  });
  it('G-3 CONTROL: a write that returns the row still counts as reconciled', async () => {
    h.getClosedTrades.mockResolvedValue([RECORD]);
    const r = await reconcileIncompleteTrades('paper', 'sess-1');
    expect(r).toEqual({ reconciled: 1, stillOpen: 0, errors: 0 });
    expect(warn.mock.calls.some((c) => String(c[0]).includes('PATH11_ALREADY_BOOKED'))).toBe(false);
  });
});

describe('B-DB-UNREACHABLE-POSTURE PL-7 — the engine callers handle the empty write', () => {
  it('G-4 the crypto close returns before learning on an empty write and emits learning only after a booked one', () => {
    expect(AEE).not.toContain('if (!guardedClose) await emitCloseLearningAndArchive();');
    const at = AEE.indexOf('_persistedTrade = await storage.updateClosedTrade(this.mode, trade.id, close);');
    expect(at).toBeGreaterThan(-1);
    const arm = AEE.slice(at, AEE.indexOf('await emitCloseLearningAndArchive();', at) + 40);
    const ret = arm.indexOf('if (!_persistedTrade) {');
    expect(ret).toBeGreaterThan(-1);
    expect(arm.indexOf('return;', ret)).toBeGreaterThan(ret);
    expect(arm.indexOf('await emitCloseLearningAndArchive();')).toBeGreaterThan(arm.indexOf('return;', ret));
    expect(arm).toContain('CLOSE_ALREADY_BOOKED');
    // every emit site is still preceded by a successful write: exactly two, one per arm
    expect(AEE.split('await emitCloseLearningAndArchive();').length - 1).toBe(2);
  });
  it('G-5 the never-filled drop logs an empty write and still removes the orphaned position', () => {
    const at = AEE.indexOf('const _neverFilledBooked = await storage.updateClosedTrade(this.mode, tradeId, {');
    expect(at).toBeGreaterThan(-1);
    const del = AEE.indexOf('await storage.deleteActiveOpenPosition(this.mode, position.id);', at);
    const arm = AEE.slice(at, del);
    expect(arm).toContain('if (!_neverFilledBooked) {');
    expect(arm).toContain('NEVER_FILLED_ALREADY_BOOKED');
    expect(arm).not.toContain('return');
  });
  it('G-6 the engine-stop orphan step treats already_closed as finished', () => {
    expect(AES).toContain("_finishedOutcome === 'closed' || _finishedOutcome === 'already_closed'");
    expect(AES).toContain("const _finishedOutcome = _orec && _orec.closedAt == null ? await closeStaleRecordAtReference('paper', _orec) : undefined;");
  });
});
