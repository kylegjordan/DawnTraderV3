/**
 * B-VTS-REPLAY-GAPS P-5.1 — the nightly replay's retention delete.
 *
 * A missing `ablation_framework.b67_0_alternates_retention_days` row is never
 * defaulted (it was `?? 90`): the delete is skipped, one alert is raised, and
 * the pass completes. A present row deletes as before.
 *
 * P-3.2: the pass runs under the replay lock; a refused lock runs nothing.
 * P-1.4: a missing open-trade wait setting skips the VTS pass with one alert.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({
  getConstant: vi.fn(),
  addAlert: vi.fn(),
  deleteCalls: 0,
  deleteWhere: vi.fn(),
  pendingRows: [] as Array<{ sourceType: string; cnt: number }>,
  drain: vi.fn(),
  deletedRows: [] as Array<{ id: number; sourceType: string | null; replayCompletedAt: Date | null }>,
}));

vi.mock('../../db.js', () => {
  // Step 1 (pending counts) resolves to no rows, so the replay steps are idle.
  const selectChain = {
    from: () => selectChain, where: () => selectChain, groupBy: async () => h.pendingRows,
    orderBy: () => selectChain, limit: async () => [],
  };
  return {
    db: {
      select: () => selectChain,
      delete: () => {
        h.deleteCalls++;
        return { where: (w: unknown) => { h.deleteWhere(w); return { returning: async () => h.deletedRows }; } };
      },
    },
  };
});
vi.mock('../../services/module-constants-service.js', () => ({
  getConstant: h.getConstant,
  GLOBAL_KEY: { exchange: '*', assetClass: '*', strategy: '*', regime: '*' },
}));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: h.addAlert }));
vi.mock('../../services/factor-replay-core.js', () => ({ drainPendingVtsRows: h.drain }));

import { runReplayAblation } from '../../scripts/replay-ablation.js';
import type { ReplayLockClient } from '../../services/replay-lock.js';

function lockClient(acquired: boolean): () => ReplayLockClient {
  return () => ({
    connect: async () => undefined,
    query: async (text: string) =>
      (text.includes('pg_try_advisory_lock') ? { rows: [{ acquired }] } : { rows: [{ released: true }] }) as any,
    end: async () => undefined,
  });
}
const held = { createLockClient: lockClient(true) };

beforeEach(() => {
  h.getConstant.mockReset();
  h.addAlert.mockReset().mockResolvedValue({});
  h.deleteWhere.mockReset();
  h.deleteCalls = 0;
  h.pendingRows = [];
  h.drain.mockReset();
  h.deletedRows = [
    { id: 1, sourceType: 'vts_trade', replayCompletedAt: new Date('2026-09-01T00:00:00Z') },
    { id: 2, sourceType: 'vts_trade', replayCompletedAt: new Date('2026-09-02T00:00:00Z') },
  ];
});

describe('B-VTS-REPLAY-GAPS P-5.1 — retention setting', () => {
  it('row MISSING: no delete, one alert, the pass completes without an error', async () => {
    h.getConstant.mockResolvedValue(undefined);
    const stats = await runReplayAblation(held);
    expect(h.deleteCalls).toBe(0);
    expect(stats.retentionSkippedNoConstant).toBe(true);
    expect(stats.rowsRetentionDeleted).toBe(0);
    expect(stats.errors).toBe(0);
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    expect(h.addAlert.mock.calls[0][0].dedupe_key).toBe('ablation-retention-constant-missing');
  });

  it('row present: deletes as before and raises no alert', async () => {
    h.getConstant.mockResolvedValue(90);
    const stats = await runReplayAblation(held);
    expect(h.deleteCalls).toBe(1);
    expect(stats.rowsRetentionDeleted).toBe(2);
    expect(stats.retentionSkippedNoConstant).toBe(false);
    expect(h.addAlert).not.toHaveBeenCalled();
  });

  it('an alert failure does not fail the pass', async () => {
    h.getConstant.mockResolvedValue(undefined);
    h.addAlert.mockRejectedValue(new Error('alert store down'));
    const stats = await runReplayAblation(held);
    expect(stats.errors).toBe(0);
    expect(h.deleteCalls).toBe(0);
  });

  // F1 (Langston Step 4): rows deleted while still pending are counted exactly, by source, and alerted once.
  it('rows deleted while pending: counted by source, one alert; scored rows raise none', async () => {
    h.getConstant.mockResolvedValue(90);
    h.deletedRows = [
      { id: 1, sourceType: 'vts_trade', replayCompletedAt: null },
      { id: 2, sourceType: 'vts_trade', replayCompletedAt: new Date('2026-09-02T00:00:00Z') },
      { id: 3, sourceType: 'active_signal', replayCompletedAt: null },
      { id: 4, sourceType: 'vts_trade', replayCompletedAt: null },
    ];
    const stats = await runReplayAblation(held);
    expect(stats.rowsRetentionDeleted).toBe(4);
    expect(stats.rowsRetentionDeletedPending).toBe(3);
    expect(stats.rowsRetentionDeletedPendingBySource).toEqual({ vts_trade: 2, active_signal: 1 });
    expect(stats.errors).toBe(0);
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    const alert = h.addAlert.mock.calls[0][0];
    expect(alert.dedupe_key).toBe('ablation-retention-deleted-pending');
    expect(alert.metadata.count).toBe(3);
  });
});

describe('B-VTS-REPLAY-GAPS P-3.2 / P-1.4 — lock and open-trade wait setting', () => {
  it('lock refused: nothing runs, lockRefused is set', async () => {
    h.getConstant.mockResolvedValue(90);
    const stats = await runReplayAblation({ createLockClient: lockClient(false) });
    expect(stats.lockRefused).toBe(true);
    expect(h.deleteCalls).toBe(0);
    expect(h.drain).not.toHaveBeenCalled();
  });

  it('wait setting MISSING with pending VTS rows: no drain, one alert, VTS skipped', async () => {
    h.pendingRows = [{ sourceType: 'vts_trade', cnt: 3 }];
    h.getConstant.mockImplementation(async (_m: string, name: string) =>
      (name === 'b67_0_open_trade_wait_days' ? undefined : 90));
    const stats = await runReplayAblation(held);
    expect(h.drain).not.toHaveBeenCalled();
    expect(stats.vtsSkippedNoWaitConstant).toBe(true);
    expect(stats.errors).toBe(0);
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    expect(h.addAlert.mock.calls[0][0].dedupe_key).toBe('ablation-open-trade-wait-constant-missing');
  });

  it('wait setting present: drains with it, counts written, alerts on held records', async () => {
    h.pendingRows = [{ sourceType: 'vts_trade', cnt: 3 }];
    h.getConstant.mockImplementation(async (_m: string, name: string) =>
      (name === 'b67_0_open_trade_wait_days' ? 10 : 90));
    h.drain.mockResolvedValue({
      selected: 3, written: 1, writeMissed: 0,
      counts: { byLabel: { won: 1 }, pending: { trade_open: 0, trade_open_past_bound: 1, ambiguous: 1 }, bySource: { file: 1 }, byClass: {} },
      samples: { trade_open_past_bound: [{ rowId: 1, vtsTradeId: 'a', detail: 'x' }], ambiguous: [{ rowId: 2, vtsTradeId: 'b', detail: 'y' }] },
      filesRead: 1, filesUnreadable: [],
    });
    const stats = await runReplayAblation(held);
    expect(h.drain).toHaveBeenCalledTimes(1);
    expect(h.drain.mock.calls[0][0].openTradeWaitDays).toBe(10);
    // The setting is seeded as one global row, so it is read at the global key (a narrower key would miss it).
    expect(h.getConstant).toHaveBeenCalledWith('ablation_framework', 'b67_0_open_trade_wait_days',
      { exchange: '*', assetClass: '*', strategy: '*', regime: '*' });
    expect(h.drain.mock.calls[0][0].dryRun).toBe(false);
    expect(stats.rowsReplayed).toBe(1);
    expect(stats.errors).toBe(0);
    const keys = h.addAlert.mock.calls.map((c) => c[0].dedupe_key).sort();
    expect(keys).toEqual(['vts-replay-ambiguous', 'vts-replay-open-past-bound']);
  });

  it('a write that finds the row already stamped counts as an error', async () => {
    h.pendingRows = [{ sourceType: 'vts_trade', cnt: 1 }];
    h.getConstant.mockResolvedValue(10);
    h.drain.mockResolvedValue({
      selected: 1, written: 0, writeMissed: 1,
      counts: { byLabel: {}, pending: { trade_open: 0, trade_open_past_bound: 0, ambiguous: 0 }, bySource: {}, byClass: {} },
      samples: { trade_open_past_bound: [], ambiguous: [] }, filesRead: 0, filesUnreadable: [],
    });
    const stats = await runReplayAblation(held);
    expect(stats.errors).toBe(1);
  });
});
