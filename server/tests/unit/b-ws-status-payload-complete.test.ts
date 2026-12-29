/**
 * B-WS-STATUS-PAYLOAD-COMPLETE (#1164, #214) — P-7.
 *
 * (a) setEngineActive's trading_state_changed payload carries BOTH modes' engine flags (the other mode read
 *     from its committed row, never `undefined`); a missing row leaves that flag undefined (never invented).
 * (b) the startup reconcile's immediate send carries live from its row, not a hard-coded false.
 * (c) the client folds a payload into the cached status by MERGE (defined keys win), while the 5 s poll still
 *     REPLACES the entry wholesale (no custom merge on the query).
 * (d) the Phase 33.B dedupe is gone: with paper running, a snapshot whose LIVE flag changed is sent.
 * (e) broadcastUserUpdate returns true on bridge resolution or a 33.A cache match. Missing context for
 *     both modes or a caught error returns false, and the 30 s reconciliation guard then retries.
 * (f) residual, pinned so nobody reads P-2 as closing it: 33.A's key is the flag pair without `mode`.
 * (g) the health monitor's engine block reads the shared per-mode truth (DB row + the registry engine's own
 *     isRunning + its cycle clock), reports a DB/registry disagreement, and the liveness invariant keeps the
 *     snapshot it was handed (no DB re-read); the idle-trade warning is deleted.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';

// ── mutable state the mocks serve ───────────────────────────────────────────
const rows: Record<string, any> = {};
const broadcasts: any[] = [];
let broadcastThrows = 0;
let runningSessions: any[] = [];
const engines: Record<string, any> = {};
const getSystemContextCalls: string[] = [];
const rowMissingAlerts: string[] = [];

vi.mock('../../storage.js', () => ({
  storage: {
    getSystemContext: async (mode: string) => { getSystemContextCalls.push(mode); return rows[mode]; },
    updateSystemContext: async (mode: string, updates: any) => { rows[mode] = { ...(rows[mode] ?? {}), ...updates }; return rows[mode]; },
    getPortfolioState: async () => ({ balance: '1000' }),
    getRunningEngineSessions: async () => runningSessions,
    getGuardrailsV2: async () => null,
  },
}));
vi.mock('../../services/cluster-bus.js', () => ({ clusterBus: { emit: () => {}, on: () => {} } }));
vi.mock('../../services/context-bridge.js', () => ({
  contextBridge: {
    broadcast: async (msg: any) => {
      if (broadcastThrows > 0) { broadcastThrows -= 1; throw new Error('socket down'); }
      broadcasts.push(msg);
    },
  },
}));
vi.mock('../../services/system-context-alerts.js', () => ({
  raiseSystemContextRowMissingAlert: async (mode: string) => { rowMissingAlerts.push(mode); },
}));
vi.mock('../../services/module-constants-service.js', () => ({
  countModuleRowsByAssetClass: async () => ({ crypto_spot: 19, xstock_spot: 19 }),
}));
vi.mock('../../services/mode-registry.js', () => ({ getEngine: (mode: string) => engines[mode] ?? null }));
vi.mock('../../services/active-engine-service.js', () => ({ getOrchestratorByMode: () => null }));
vi.mock('../../services/vts-mode-audit.js', () => ({ vtsModeAuditService: { getState: () => ({ tradingActive: false }) } }));
vi.mock('../../utils/operation-queue.js', () => ({ activeOperationQueue: {}, liveOperationQueue: {} }));
vi.mock('../../db-reachability-probe.js', () => ({ publishProbe: () => {} }));

import { tradingStateSync, readEngineRunning } from '../../services/trading-state-sync';
import { mergeTradingStatus, isEngineActiveForMode } from '../../../shared/engine-active';

function engine(isRunning: boolean, lastCycleAt: number | null) {
  return { getEngineStatusSnapshot: () => ({ mode: 'paper', isRunning, lastCycleAt }) };
}
const sync: any = tradingStateSync;
const tsc = (m: any) => m.payload;

beforeEach(() => {
  for (const k of Object.keys(rows)) delete rows[k];
  for (const k of Object.keys(engines)) delete engines[k];
  broadcasts.length = 0; getSystemContextCalls.length = 0; rowMissingAlerts.length = 0;
  broadcastThrows = 0; runningSessions = [];
  sync.lastBroadcastTime = 0; sync.lastBroadcastPayload = {}; sync.lastReconciliationState = null;
  sync.lastEngineFlipAt = new Map(); sync.livenessSplitStats = new Map();
});

describe('(a) setEngineActive sends both modes', () => {
  it('stopping paper while live runs: the payload carries live=true from its row, not undefined', async () => {
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: true };
    await sync.setEngineActive('u1', false, 'paper');
    const p = tsc(broadcasts.find((b) => b.type === 'trading_state_changed'));
    expect(p.isEngineActivePaper).toBe(false);
    expect(p.isEngineActiveLive).toBe(true);
  });
  it('a missing other-mode row leaves its flag undefined and raises the row alert (never invents false)', async () => {
    rows.paper = { isEngineActive: false };
    await sync.setEngineActive('u1', true, 'paper');
    const p = tsc(broadcasts.find((b) => b.type === 'trading_state_changed'));
    expect(p.isEngineActivePaper).toBe(true);
    expect(p.isEngineActiveLive).toBeUndefined();
    expect(rowMissingAlerts).toContain('live');
  });
});

describe('(b) the startup reconcile reads live from its row', () => {
  it('a running paper session with live running sends live=true on the immediate send', async () => {
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: true };
    runningSessions = [{ id: 's1' }];
    await sync.broadcastUserUpdate('system-reconciliation');
    const immediate = broadcasts.find((b) => b.payload?.userId === 'system-reconciliation' && b.payload?.status === undefined);
    expect(immediate.payload.isEngineActivePaper).toBe(true);
    expect(immediate.payload.isEngineActiveLive).toBe(true);
  });
});

describe('(c) client merge', () => {
  it('a payload omitting live keeps the cached live flag, so the live banner does not flip', () => {
    const cached = { isEngineActivePaper: true, isEngineActiveLive: true, mode: 'live' };
    const merged = mergeTradingStatus(cached, { isEngineActivePaper: false, isEngineActiveLive: undefined, mode: 'paper' });
    expect(merged).toEqual({ isEngineActivePaper: false, isEngineActiveLive: true, mode: 'paper' });
    expect(isEngineActiveForMode(merged, 'live')).toBe(true);
  });
  it('merging onto nothing returns the defined keys only', () => {
    expect(mergeTradingStatus(undefined, { a: 1, b: undefined })).toEqual({ a: 1 });
  });
  it('the websocket path merges and the 5 s poll query does not (a refetch replaces the entry wholesale)', () => {
    const src = readFileSync('client/src/hooks/use-trading.tsx', 'utf8');
    expect(src).toMatch(/setQueryData\(\['\/api\/trading\/status'\], \(prev: unknown\) => mergeTradingStatus\(prev, payload\)\)/);
    expect(src).not.toMatch(/setQueryData\(\['\/api\/trading\/status'\], payload\)/);
    const q = src.slice(src.indexOf('export function useTradingStatus'), src.indexOf('export function useTradingStatus') + 600);
    expect(q).toMatch(/refetchInterval: 5000/);
    expect(q).not.toMatch(/structuralSharing|select:/);
  });
});

describe('(d)(e)(f) the snapshot sender', () => {
  it('(d) paper running: a later snapshot whose live flag changed is sent (no current-mode dedupe)', async () => {
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: false };
    expect(await sync.broadcastUserUpdate('u1')).toBe(true);
    sync.lastBroadcastTime = 0; // past the 250 ms debounce
    rows.live = { isEngineActive: true };
    expect(await sync.broadcastUserUpdate('u1')).toBe(true);
    const sent = broadcasts.filter((b) => b.payload?.status);
    expect(sent).toHaveLength(2);
    expect(sent[1].payload.isEngineActiveLive).toBe(true);
  });
  it('(e) returns false for missing context or bridge rejection and true on a 33.A cache match', async () => {
    expect(await sync.broadcastUserUpdate('u1')).toBe(false); // no rows
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: false };
    broadcastThrows = 1;
    expect(await sync.broadcastUserUpdate('u1')).toBe(false); // the send threw
    sync.lastBroadcastTime = 0;
    expect(await sync.broadcastUserUpdate('u1')).toBe(true);
    expect(await sync.broadcastUserUpdate('u1')).toBe(true); // identical pair within 250 ms
    expect(broadcasts.filter((b) => b.payload?.status)).toHaveLength(1);
  });
  it('(f) residual: 33.A collapses two sends with the same flags whatever their mode', async () => {
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: false };
    await sync.broadcastUserUpdate('u1');
    await sync.broadcastUserUpdate('u2');
    expect(broadcasts.filter((b) => b.payload?.status)).toHaveLength(1);
  });
});

describe('(e) the 30 s reconciliation guard retries after a false result', () => {
  afterEach(() => { vi.useRealTimers(); });
  it('leaves the fingerprint unchanged on bridge rejection and retries next tick', async () => {
    vi.useFakeTimers();
    rows.paper = { isEngineActive: true }; rows.live = { isEngineActive: true };
    broadcastThrows = 1;
    sync.startReconciliationGuard();
    await vi.advanceTimersByTimeAsync(30000);
    expect(sync.lastReconciliationState).toBeNull();
    expect(broadcasts.filter((b) => b.payload?.status)).toHaveLength(0);
    sync.lastBroadcastTime = 0;
    await vi.advanceTimersByTimeAsync(30000);
    expect(broadcasts.filter((b) => b.payload?.status)).toHaveLength(1);
    expect(sync.lastReconciliationState).not.toBeNull();
  });
});

describe('(g) one per-mode engine read', () => {
  it('readEngineRunning reports the row it was handed and the registry engine', async () => {
    engines.paper = engine(true, Date.now());
    const r = await readEngineRunning('paper', { isEngineActive: true } as any);
    expect(r.dbActive).toBe(true);
    expect(r.engine).toBe(engines.paper);
    expect((await readEngineRunning('live', undefined)).dbActive).toBeNull();
  });

  it('the liveness invariant uses the snapshot it was handed, not a fresh DB read', async () => {
    rows.paper = { isEngineActive: false }; // a later DB state that must NOT be consulted
    await sync.checkLivenessInvariants({ isEngineActive: true }, { isEngineActive: false });
    expect(getSystemContextCalls).toHaveLength(0);
    expect(sync.livenessSplitStats.get('paper')?.count).toBe(1); // db=true vs no engine
    engines.paper = engine(true, Date.now());
    sync.livenessSplitStats = new Map();
    await sync.checkLivenessInvariants({ isEngineActive: true }, { isEngineActive: false });
    expect(sync.livenessSplitStats.get('paper')).toBeUndefined();
  });

  it('checkEngineHealth: running, stopped, disagreement and a missing row', async () => {
    const { healthMonitor } = await import('../../services/health-monitor');
    const hm: any = healthMonitor;
    rows.paper = { isEngineActive: true }; engines.paper = engine(true, Date.now() - 2000);
    const running = await hm.checkEngineHealth('paper');
    expect(running.isRunning).toBe(true);
    expect(running.ok).toBe(true);
    expect(running.lastTickAgeMs).toBeGreaterThanOrEqual(2000);
    expect(running).not.toHaveProperty('lastSignalAgeMs');
    expect(running).not.toHaveProperty('sessionId');

    engines.paper = engine(true, Date.now() - 120000);
    const stuck = await hm.checkEngineHealth('paper');
    expect(stuck.isRunning).toBe(true);
    expect(stuck.ok).toBe(false);

    rows.live = { isEngineActive: false };
    const stopped = await hm.checkEngineHealth('live');
    expect(stopped).toMatchObject({ ok: true, isRunning: false, details: { reason: 'engine_not_running' } });

    engines.live = engine(false, null); // registered but stopped, DB says running
    rows.live = { isEngineActive: true };
    const disagree = await hm.checkEngineHealth('live');
    expect(disagree).toMatchObject({ ok: false, isRunning: false, details: { reason: 'db_registry_disagree', dbActive: true } });

    delete rows.live;
    const missing = await hm.checkEngineHealth('live');
    expect(missing).toMatchObject({ ok: false, details: { reason: 'system_context_row_missing' } });
  });

  it('the dead global engine map and the idle-trade warning are gone', () => {
    const src = readFileSync('server/services/health-monitor.ts', 'utf8');
    expect(src).not.toMatch(/tradingEngines/);
    expect(src).not.toMatch(/No trade activity for/);
    expect(src).not.toMatch(/lastTradeTs/);
  });
});
