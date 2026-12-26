// B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) Step 3 — the callers whose handling the census changed.
// Pre-audit §6 P-4 (F-2), P-5 (initialize), P-6 (setAssetClassActive KEPT). Storage is stubbed here: the storage contract
// itself (a write to a missing row throws `[SystemContextRowMissing]`) is pinned against drizzle's emitted SQL in
// b-system-context-row-invariant.test.ts, and these stubs throw exactly that error.
//
//   T-1  initialize with the paper row missing: alerts for paper, mode paper, NO write, NO adoption of the (newer) live row.
//   T-2  initialize with both rows: the more recent lastModeChange decides (unchanged).
//   K-1  tripKillSwitch whose flag write throws: a critical `kill-switch-flag-write-failed:<mode>` alert AND the engine
//        stop still runs (mutation: remove the try/catch ⇒ stopActiveEngine is never called and the trip rejects).
//   K-2  the same trip when the flag write succeeds raises no flag alert.
//   P-1  setAssetClassActive on a missing row rejects with the row-missing error and broadcasts nothing.
import { describe, it, expect, vi, beforeEach } from 'vitest';

const m = vi.hoisted(() => ({
  ctx: {} as Record<string, any>,
  updateCalls: [] as unknown[][],
  upsertCalls: [] as unknown[][],
  updateErr: null as Error | null,
  killState: [] as unknown[][],
  rowMissing: [] as unknown[][],
  addAlert: [] as any[],
  broadcast: [] as unknown[],
  stopEngine: [] as unknown[],
  missing(mode: string, fields: string[]) {
    return new Error(`[SystemContextRowMissing] no system_context row for mode=${mode}; refused to write ${fields.join(', ')}`);
  },
}));

vi.mock('../../storage.js', () => ({
  storage: {
    getSystemContext: async (mode: string) => m.ctx[mode],
    updateSystemContext: async (mode: string, updates: Record<string, unknown>) => {
      m.updateCalls.push([mode, updates]);
      if (m.updateErr) throw m.updateErr;
      if (!m.ctx[mode]) throw m.missing(mode, Object.keys(updates));
      m.ctx[mode] = { ...m.ctx[mode], ...updates };
      return m.ctx[mode];
    },
    upsertSystemContext: async (...a: unknown[]) => { m.upsertCalls.push(a); return {}; },
    setKillSwitchState: async (...a: unknown[]) => { m.killState.push(a); },
    getGuardrailsV2: async () => null,
  },
}));
vi.mock('../../services/system-context-alerts.js', () => ({
  raiseSystemContextRowMissingAlert: async (...a: unknown[]) => { m.rowMissing.push(a); },
}));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: async (a: any) => { m.addAlert.push(a); return {}; } }));
vi.mock('../../services/cluster-bus.js', () => ({ clusterBus: { emit: () => {}, on: () => {} } }));
vi.mock('../../services/context-bridge.js', () => ({ contextBridge: { broadcast: async (b: unknown) => { m.broadcast.push(b); } } }));
vi.mock('../../services/mode-registry.js', () => ({ getEngine: () => null }));
vi.mock('../../services/module-constants-service.js', () => ({
  countModuleRowsByAssetClass: async () => ({ crypto_spot: 19, xstock_spot: 19 }),
}));
vi.mock('../../services/active-filter-pool.js', () => ({ activeFilterPool: { enforcePassiveModeIfStopped: () => {} } }));
vi.mock('../../services/active-engine-service.js', () => ({
  stopActiveEngine: async (by: unknown) => { m.stopEngine.push(by); return { success: true }; },
}));

import { tradingStateSync } from '../../services/trading-state-sync';
import { guardrailPolicy } from '../../services/guardrail-policy';

beforeEach(() => {
  m.ctx = {}; m.updateCalls.length = 0; m.upsertCalls.length = 0; m.updateErr = null; m.killState.length = 0;
  m.rowMissing.length = 0; m.addAlert.length = 0; m.broadcast.length = 0; m.stopEngine.length = 0;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — tradingStateSync.initialize (P-5)', () => {
  it('T-1 paper row missing ⇒ row-missing alert for paper, mode paper, nothing written, the newer live row NOT adopted', async () => {
    m.ctx.live = { tradingMode: 'live', lastModeChange: new Date('2026-12-01T00:00:00Z'), isEngineActive: false };
    await tradingStateSync.initialize('u-t1');
    expect(m.rowMissing).toEqual([['paper', 'tradingStateSync.initialize']]);
    expect(tradingStateSync.getTradingMode('u-t1')).toBe('paper');
    expect(m.upsertCalls).toEqual([]);
    expect(m.updateCalls).toEqual([]);
  });

  it('T-1b both rows missing ⇒ one alert per mode, still nothing created', async () => {
    await tradingStateSync.initialize('u-t1b');
    expect(m.rowMissing).toEqual([['paper', 'tradingStateSync.initialize'], ['live', 'tradingStateSync.initialize']]);
    expect(m.upsertCalls).toEqual([]);
    expect(tradingStateSync.getTradingMode('u-t1b')).toBe('paper');
  });

  it('T-2 both rows present ⇒ the more recent lastModeChange decides, no alert (unchanged behaviour)', async () => {
    m.ctx.paper = { tradingMode: 'paper', lastModeChange: new Date('2026-11-01T00:00:00Z'), isEngineActive: false };
    m.ctx.live = { tradingMode: 'live', lastModeChange: new Date('2026-12-01T00:00:00Z'), isEngineActive: false };
    await tradingStateSync.initialize('u-t2');
    expect(tradingStateSync.getTradingMode('u-t2')).toBe('live');
    expect(m.rowMissing).toEqual([]);
  });
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — tripKillSwitch (P-4, F-2)', () => {
  it('K-1 the flag write throws ⇒ critical kill-switch-flag-write-failed alert AND the engine stop still runs (mutation: remove the try/catch ⇒ fails)', async () => {
    m.ctx.paper = { tradingMode: 'paper', isEngineActive: true };
    m.updateErr = m.missing('paper', ['isEngineActive', 'changeReason']);
    await expect(guardrailPolicy.tripKillSwitch('paper', 'K-1 test', 21, 20)).resolves.toBeUndefined();
    expect(m.killState).toHaveLength(1); // step 1 persisted the trip
    const flag = m.addAlert.find((a) => a.dedupe_key === 'kill-switch-flag-write-failed:paper');
    expect(flag).toBeTruthy();
    expect(flag.severity).toBe('critical');
    expect(flag.body).toMatch(/SystemContextRowMissing/);
    expect(m.stopEngine).toEqual(['system']); // step 4 ran — the flatten is not lost
  });

  it('K-2 the flag write succeeds ⇒ no flag alert, engine stopped', async () => {
    m.ctx.paper = { tradingMode: 'paper', isEngineActive: true };
    await guardrailPolicy.tripKillSwitch('paper', 'K-2 test', 21, 20);
    expect(m.addAlert.find((a) => String(a.dedupe_key).startsWith('kill-switch-flag-write-failed'))).toBeUndefined();
    expect(m.ctx.paper.isEngineActive).toBe(false);
    expect(m.stopEngine).toEqual(['system']);
  });
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — setAssetClassActive kept (P-6)', () => {
  it('P-1 a missing row ⇒ rejects with the row-missing error and broadcasts nothing', async () => {
    await expect(tradingStateSync.setAssetClassActive('u1', 'live', 'crypto_spot', true))
      .rejects.toThrow(/^\[SystemContextRowMissing\] no system_context row for mode=live/);
    expect(m.broadcast).toEqual([]);
  });

  it('P-1b with the row present it writes, then broadcasts once', async () => {
    m.ctx.paper = { tradingMode: 'paper', activeAssetClasses: {} };
    await tradingStateSync.setAssetClassActive('u1', 'paper', 'crypto_spot', true);
    expect(m.ctx.paper.activeAssetClasses).toEqual({ crypto_spot: true });
    expect(m.broadcast).toHaveLength(1);
  });
});

describe('B-SYSTEM-CONTEXT-ROW-INVARIANT — alert wording (Langston Step-4 FINDING-1)', () => {
  // The kill-switch state lives in guardrails_v2 (setKillSwitchState), never in system_context. No body may send the
  // operator to a kill-switch field on this row; the re-insert body must name the default that matters.
  it('F-1 no body claims kill-switch state on system_context; the re-insert body names the empty per-class gate', async () => {
    const a: any = await vi.importActual('../../services/system-context-alerts.js');
    await a.raiseSystemContextDuplicateRowsAlert({ paper: 2 }, 'test');
    await a.raiseSystemContextModeKeyAbsentAlert('test');
    await a.raiseSystemContextRowMissingAlert('live', 'test');
    await a.raiseSystemContextRowReinsertedAlert('paper', ['tradingMode', 'isEngineActive']);
    expect(m.addAlert).toHaveLength(4);
    for (const al of m.addAlert) {
      // The one permitted mention is the disclaimer that the kill-switch state lives elsewhere.
      const claims = String(al.body).replace(/the kill-switch state itself is stored elsewhere/g, '');
      expect(claims).not.toMatch(/kill-switch (state|fields)/i);
      expect(al.severity).toBe('critical');
    }
    const re = m.addAlert.find((x) => x.dedupe_key === 'system-context-row-reinserted:paper');
    expect(re.body).toMatch(/active_asset_classes/);
    expect(re.body).toMatch(/every asset class is OFF/);
    const miss = m.addAlert.find((x) => x.dedupe_key === 'system-context-row-missing:live');
    expect(miss.body).toMatch(/kill-switch state itself is stored elsewhere/);
  });
});
