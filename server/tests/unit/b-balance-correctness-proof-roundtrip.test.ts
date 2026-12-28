// B-BALANCE-CORRECTNESS-PROOF OBJ-2 (plan P5; closes #620) — the C5 profit/loss round-trip check, proven to fire.
//
// The check compares the net the ENGINE computed for a close against the net the DATABASE holds for that row, read the
// way money held reads it (`HONEST_PNL` = COALESCE(reconstructed_net_pnl, pnl)). Until this batch nothing drove it
// in a test, so a green log could not be told from a check that cannot fail.
//   (a) the check itself, both ways: drift → ROUND_TRIP_MISMATCH · equal → ROUND_TRIP_OK · no persisted value → OBSERVED.
//   (b) fence: the engine's own close still hands the check the persisted value, read through the HONEST reader.
//   (c) the engine-stop cleanup close is WIRED (Langston's coverage ruling), both arms, run for real against mocked storage.
//   (d) [C1] the JS reader and storage's HONEST_PNL spell the same expression.
//   [C3] the check's own comment no longer says the invariant is unchecked.
// POSITIVE CONTROL (mutation-proved while writing): passing `undefined` instead of `persistedHonestNetPnl(persisted)` in
// the cleanup turns every (c) case into OBSERVED and fails them; reading `netPnl` instead of `pnl` in the reader fails (d).
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const h = vi.hoisted(() => ({
  getClosedTrades: vi.fn(),
  getActiveOpenPositions: vi.fn(async () => []),
  updateClosedTrade: vi.fn(),
  closePaperXstockTrade: vi.fn(),
  getPriceWithFallback: vi.fn(),
  resolveFillDepthGateConfig: vi.fn(),
  addAlert: vi.fn(async () => undefined),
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
  ...(await orig<Record<string, unknown>>()), getFrictionForAssetClass: () => ({ feeRateMaker: 0.0025, feeRateTaker: 0.004 }),
}));
vi.mock('../../services/system-alerts.js', async (orig) => ({ ...(await orig<Record<string, unknown>>()), addAlert: h.addAlert }));

import { reconcileIncompleteTrades } from '../../services/active-engine-service';
import { c5FinancialDiagnostics } from '../../services/c5-financial-diagnostics';
import { persistedHonestNetPnl } from '../../core/math/trade-pnl';

const ROOT = resolve(__dirname, '../../..');
const read = (p: string) => readFileSync(resolve(ROOT, p), 'utf8').split(String.fromCharCode(13)).join('');

const RECORD = { id: 't-9', symbol: 'ETH/USD', assetClass: 'crypto_spot', strategyName: 'test', closedAt: null,
  entryPrice: '2000', actualEntryPrice: '2000', quantity: '0.5', fees: '4', slippage: '0.2', entryFee: '0', entrySlippage: '0' };
const QUOTE = { price: 2100, source: 'kraken_ws', producer: 'kraken-ws', observedAt: 1_700_000_000_000 };

let warn: ReturnType<typeof vi.spyOn>;
/** The C5 profit/loss lines this test produced, as [verdict, payload]. */
const pnlLines = () => warn.mock.calls
  .filter((c) => String(c[0]).startsWith('[C5-PNL-RECON]'))
  .map((c) => [String(c[0]).slice('[C5-PNL-RECON] '.length), JSON.parse(String(c[1]))] as const);

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  Object.values(h).forEach((f) => f.mockReset());
  h.getActiveOpenPositions.mockResolvedValue([]);
  h.addAlert.mockResolvedValue(undefined);
  h.getPriceWithFallback.mockResolvedValue(QUOTE);
  h.resolveFillDepthGateConfig.mockResolvedValue({ warmthMaxAgeMs: 15000, sufficiencyMultiple: 2, minLevels: 1, beyondDepthPenaltyBps: 50 });
  c5FinancialDiagnostics.setEnabled(true);
});

describe('(a) the round-trip check fires both ways', () => {
  const call = (db?: number) => c5FinancialDiagnostics.logPnlReconciliation('paper', 't', 'X/USD', 10, 1, 0, 1, 0, 8, db);
  it('a persisted net 0.05 away from the engine net is ROUND_TRIP_MISMATCH, with the delta', () => {
    call(7.95);
    const [[verdict, body]] = pnlLines();
    expect(verdict).toBe('ROUND_TRIP_MISMATCH');
    expect(body.delta).toBeCloseTo(0.05, 10);
  });
  it('an equal persisted net is ROUND_TRIP_OK (logged on success, so a pass is not silence)', () => {
    call(8);
    expect(pnlLines().map(([v]) => v)).toEqual(['ROUND_TRIP_OK']);
  });
  it('the tolerance edge: 0.01 away passes, 0.0101 away fails', () => {
    call(7.99); call(7.9899);
    expect(pnlLines().map(([v]) => v)).toEqual(['ROUND_TRIP_OK', 'ROUND_TRIP_MISMATCH']);
  });
  it('no persisted value is OBSERVED, never counted as a pass', () => {
    call(undefined);
    const [[verdict, body]] = pnlLines();
    expect(verdict).toBe('OBSERVED');
    expect(body.matched).toBeNull();
  });
  it('an unreadable persisted value (NaN) FAILS rather than being skipped', () => {
    call(persistedHonestNetPnl({ pnl: 'not-a-number' }));
    expect(pnlLines().map(([v]) => v)).toEqual(['ROUND_TRIP_MISMATCH']);
  });
});

describe('(d) [C1] the persisted net is read the way money held reads it', () => {
  it('prefers reconstructed_net_pnl, falls back to pnl, and is undefined only when neither exists', () => {
    expect(persistedHonestNetPnl({ reconstructedNetPnl: '-1.5', pnl: '2' })).toBe(-1.5);
    expect(persistedHonestNetPnl({ reconstructedNetPnl: null, pnl: '2.25' })).toBe(2.25);
    expect(persistedHonestNetPnl({ pnl: 3 })).toBe(3);
    expect(persistedHonestNetPnl({ reconstructedNetPnl: null, pnl: null })).toBeUndefined();
    expect(persistedHonestNetPnl(undefined)).toBeUndefined();
  });
  it('storage HONEST_PNL is the same expression, in the same order', () => {
    expect(read('server/storage.ts')).toContain(
      'private static readonly HONEST_PNL = sql`COALESCE(${closedTradesTable.reconstructedNetPnl}, ${closedTradesTable.pnl})`;');
    expect(read('server/core/math/trade-pnl.ts')).toContain('const v = row?.reconstructedNetPnl ?? row?.pnl;');
  });
});

describe('(b) the engine close still hands the check its persisted value', () => {
  const src = read('server/services/active-execution-engine.ts');
  it('the persisted value is read through the HONEST reader from the write\'s own returned row', () => {
    expect(src).toContain('_persistedNetPnl = persistedHonestNetPnl(_persistedTrade);');
    expect(src).not.toMatch(/_persistedNetPnl = _persistedTrade\?\.netPnl/);
  });
  it('and is the last argument of the one C5 profit/loss call', () => {
    const at = src.indexOf('c5FinancialDiagnostics.logPnlReconciliation(');
    expect(at).toBeGreaterThan(-1);
    expect(src.indexOf('c5FinancialDiagnostics.logPnlReconciliation(', at + 1)).toBe(-1);
    const args = src.slice(at, src.indexOf(');', at));
    expect(args.trimEnd().endsWith('_persistedNetPnl')).toBe(true);
  });
});

describe('(c) the engine-stop cleanup close is wired into the check', () => {
  const echo = (w: Record<string, string>, drift = 0) => ({ pnl: (parseFloat(w.pnl) + drift).toString(), reconstructedNetPnl: null });

  it('unguarded arm: the row as written round-trips → ROUND_TRIP_OK, comparing the booked net', async () => {
    h.getClosedTrades.mockResolvedValue([RECORD]);
    h.updateClosedTrade.mockImplementation(async (_m: string, _id: string, w: Record<string, string>) => echo(w));
    expect(await reconcileIncompleteTrades('paper', 'sess-1')).toEqual({ reconciled: 1, stillOpen: 0, errors: 0 });
    const w = h.updateClosedTrade.mock.calls[0][2] as Record<string, string>;
    const [[verdict, body]] = pnlLines();
    expect(verdict).toBe('ROUND_TRIP_OK');
    expect(body.tradeId).toBe('t-9');
    expect(body.engineNetPnl).toBeCloseTo(parseFloat(w.netPnl), 10);
    expect(body.dbNetPnl).toBeCloseTo(parseFloat(w.pnl), 10);
  });

  it('unguarded arm: a stored net that differs from the booked net → ROUND_TRIP_MISMATCH', async () => {
    h.getClosedTrades.mockResolvedValue([RECORD]);
    h.updateClosedTrade.mockImplementation(async (_m: string, _id: string, w: Record<string, string>) => echo(w, -0.5));
    await reconcileIncompleteTrades('paper', 'sess-1');
    const [[verdict, body]] = pnlLines();
    expect(verdict).toBe('ROUND_TRIP_MISMATCH');
    expect(body.delta).toBeCloseTo(0.5, 10);
  });

  it('guarded (paper xStock) arm: the committed row is the one compared', async () => {
    h.getClosedTrades.mockResolvedValue([{ ...RECORD, assetClass: 'xstock_spot', chosenEntryMode: 'taker',
      metadata: { paperXstockEntryFill: { method: 'taker', filledAtMs: 1_700_000_000_005 } } }]);
    h.closePaperXstockTrade.mockImplementation(async (_t: unknown, _p: unknown, w: Record<string, string>) =>
      ({ committed: true, trade: echo(w, 0.25) }));
    expect(await reconcileIncompleteTrades('paper', 'sess-1')).toEqual({ reconciled: 1, stillOpen: 0, errors: 0 });
    const [[verdict, body]] = pnlLines();
    expect(verdict).toBe('ROUND_TRIP_MISMATCH');
    expect(body.delta).toBeCloseTo(-0.25, 10);
  });

  it('a close another writer booked first books nothing and checks nothing', async () => {
    h.getClosedTrades.mockResolvedValue([RECORD]);
    h.updateClosedTrade.mockResolvedValue(undefined);
    expect(await reconcileIncompleteTrades('paper', 'sess-1')).toEqual({ reconciled: 0, stillOpen: 0, errors: 0 });
    expect(pnlLines()).toEqual([]);
  });
});

describe('[C3] the check\'s own comment says what it now asserts', () => {
  const src = read('server/services/c5-financial-diagnostics.ts');
  it('the "still unchecked" and "demoted" text is gone; the coverage and the named-out booking are stated', () => {
    expect(src).not.toContain('THE REAL INVARIANT IS STILL UNCHECKED');
    expect(src).not.toContain('DEMOTED TO OBSERVED AT STEP-4');
    expect(src).toContain('COVERAGE: the engine\'s own close');
    expect(src).toContain('NAMED OUT: the');
  });
});
