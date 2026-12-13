/**
 * B-VTS-REPLAY-GAPS P-5.1 — the nightly replay's retention delete.
 *
 * A missing `ablation_framework.b67_0_alternates_retention_days` row is never
 * defaulted (it was `?? 90`): the delete is skipped, one alert is raised, and
 * the pass completes. A present row deletes as before.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

const h = vi.hoisted(() => ({
  getConstant: vi.fn(),
  addAlert: vi.fn(),
  deleteCalls: 0,
  deleteWhere: vi.fn(),
}));

vi.mock('../../db.js', () => {
  // Step 1 (pending counts) resolves to no rows, so the replay steps are idle.
  const selectChain = { from: () => selectChain, where: () => selectChain, groupBy: async () => [] };
  return {
    db: {
      select: () => selectChain,
      delete: () => {
        h.deleteCalls++;
        return { where: (w: unknown) => { h.deleteWhere(w); return { returning: async () => [{ id: 1 }, { id: 2 }] }; } };
      },
    },
  };
});
vi.mock('../../services/module-constants-service.js', () => ({ getConstant: h.getConstant }));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: h.addAlert }));

import { runReplayAblation } from '../../scripts/replay-ablation.js';

beforeEach(() => {
  h.getConstant.mockReset();
  h.addAlert.mockReset().mockResolvedValue({});
  h.deleteWhere.mockReset();
  h.deleteCalls = 0;
});

describe('B-VTS-REPLAY-GAPS P-5.1 — retention setting', () => {
  it('row MISSING: no delete, one alert, the pass completes without an error', async () => {
    h.getConstant.mockResolvedValue(undefined);
    const stats = await runReplayAblation();
    expect(h.deleteCalls).toBe(0);
    expect(stats.retentionSkippedNoConstant).toBe(true);
    expect(stats.rowsRetentionDeleted).toBe(0);
    expect(stats.errors).toBe(0);
    expect(h.addAlert).toHaveBeenCalledTimes(1);
    expect(h.addAlert.mock.calls[0][0].dedupe_key).toBe('ablation-retention-constant-missing');
  });

  it('row present: deletes as before and raises no alert', async () => {
    h.getConstant.mockResolvedValue(90);
    const stats = await runReplayAblation();
    expect(h.deleteCalls).toBe(1);
    expect(stats.rowsRetentionDeleted).toBe(2);
    expect(stats.retentionSkippedNoConstant).toBe(false);
    expect(h.addAlert).not.toHaveBeenCalled();
  });

  it('an alert failure does not fail the pass', async () => {
    h.getConstant.mockResolvedValue(undefined);
    h.addAlert.mockRejectedValue(new Error('alert store down'));
    const stats = await runReplayAblation();
    expect(stats.errors).toBe(0);
    expect(h.deleteCalls).toBe(0);
  });
});
