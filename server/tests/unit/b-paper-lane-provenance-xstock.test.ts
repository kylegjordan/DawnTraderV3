/**
 * B-PAPER-LANE-PROVENANCE (row 106, #1059) — P2: the xStock active dispatch stamps the eval-cycle's decision
 * provenance onto the signal it hands the orchestrator, by value. Mocks copied from `p19-b4a-c2-xstock-dispatch.test.ts`
 * (the gates stubbed open so the dispatch is reached).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let captured: any = null;
let engineActive = true;

vi.mock('../../services/active-engine-service.js', () => ({
  getOrchestratorByMode: () => ({
    dispatchExternalSignal: async (rawSignal: any, strategyId: any, sizingContext: any, marketContext: any) => {
      captured = { rawSignal, strategyId, sizingContext, marketContext };
      return null;
    },
  }),
}));
vi.mock('../../storage.js', () => ({
  storage: {
    // P19-B6.5a: the per-class active gate runs right after the master isEngineActive check, so the
    // mocked context must opt xstock_spot ACTIVE for these C2 post-gate assertions to be reached.
    getSystemContext: async (_mode: string) => ({ isEngineActive: engineActive, activeAssetClasses: { xstock_spot: true } }),
    getGuardrailsV2: async () => null,
  },
}));
vi.mock('../../services/guardrail-settings.js', () => ({
  // B-BALANCE-SESSION-PAIRING (pre-audit P10): sizing, the exposure cap and the audit row read getMoneyHeld now.
  getMoneyHeld: async () => 1000,
  MoneyHeldUnavailable: class MoneyHeldUnavailable extends Error { constructor(public readonly reason: string) { super(reason); this.name = 'MoneyHeldUnavailable'; } },
}));
// P19-B4a C3: the active-fill safety gate now runs before the C2 confidence/
// strategy checks. Stub it OPEN (config present, in-window, fresh tick) so these
// C2-specific assertions still exercise the downstream logic. (The gate's own
// blocking behavior is covered by p19-b4a-c3-gate-watchdog.test.ts.)
vi.mock('../../db.js', () => ({ db: { execute: async () => ({ rows: [{ age_ms: 1000 }] }) } }));
// B-PRICE-FEED-COVERAGE increment 0: the freshness gate reads the in-memory equity tick now, not the DB snapshot.
// Stub it OPEN (an observed tick one second old) so these assertions still reach the downstream logic.
vi.mock('../../services/passive-archive/equity-spot-archiver.js', () => ({
  getLatestEquityTick: () => ({ price: 100, tsMs: Date.now() - 1000, kind: 'mid', observed: true }),
}));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: async () => ({}) }));
vi.mock('../../asset_classes/xstock_spot/fill-safety-config.js', () => ({
  resolveXstockFillSafetyConfig: async () => ({
    activeFillMaxAgeMs: 15000,
    liquidFillWindowOpenMinEt: 570,
    liquidFillWindowCloseMinEt: 960,
    stallReconnectMsRth: 75000,
    stallReconnectMsOffrth: 750000,
  }),
}));
// P19-B4b.1 (#295): active-dispatch no longer imports the RTH-window predicate as a
// fill gate (the depth gate moved to the engine seam), so the market-hours mock is
// no longer needed by this SUT.

import { dispatchXstockActiveSignal } from '../../asset_classes/xstock_spot/active-dispatch.js';
import { buildBarProvenance } from '../../services/data-archive/signal-eval-archiver.js';

const bars = () => [
  { open: 250, high: 251, low: 249.5, close: 250.5, volume: 1000, timestamp: 1_766_487_600_000 },
  { open: 250.5, high: 252, low: 250.1, close: 251.7, volume: 1400, timestamp: 1_766_488_500_000 },
];

function input(over: Record<string, any> = {}) {
  return {
    symbol: 'TSLA/USD', strategyKey: 'vwap_pullback', entryPrice: 100, stopPrice: 95, targetPrice: 110,
    predictiveConfidence: 0.8, signalType: 'QUANT', sourcePool: 'quant', atr: 1.2, high24h: 105, low24h: 98,
    ...over,
  };
}

describe('P2 — xStock dispatch carries the decision provenance by value', () => {
  beforeEach(() => { captured = null; engineActive = true; });

  it('the dispatched signal carries a copy of the eval-cycle base, not the same object', async () => {
    const base = buildBarProvenance(bars(), undefined, undefined, { vwap: 251, atr: 0.8 })!;
    await dispatchXstockActiveSignal(input({ decisionProvenance: base }));
    expect(captured, 'should have dispatched').toBeTruthy();
    const dp = captured.rawSignal.decisionProvenance;
    expect(dp).toEqual({ ...base, pattern: undefined });
    expect(dp).not.toBe(base);
    expect(dp.formingBar).not.toBe(base.formingBar);
    base.formingBar!.close = 1;
    expect(dp.formingBar.close).toBe(251.7);
    expect(captured.rawSignal).not.toHaveProperty('ohlcData');
  });

  it('no base ⇒ the signal goes out unstamped (counted no_bars at its write site, not here)', async () => {
    await dispatchXstockActiveSignal(input());
    expect(captured.rawSignal.decisionProvenance).toBeUndefined();
  });

  it('the eval-cycle passes its own base into the dispatch call', () => {
    const src = readFileSync(resolve(__dirname, '../../asset_classes/xstock_spot/eval-cycle.ts'), 'utf-8');
    const call = src.slice(src.indexOf('dispatchXstockActiveSignal({'), src.indexOf('});', src.indexOf('dispatchXstockActiveSignal({')));
    expect(call).toContain('decisionProvenance: _provBase');
  });
});
