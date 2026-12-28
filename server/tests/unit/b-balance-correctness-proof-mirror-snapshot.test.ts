import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// B-BALANCE-CORRECTNESS-PROOF OBJ-1 I4 (pre-audit A-2, plan P3): a mirror re-anchor keeps the Kraken reading it was
// taken from in portfolio_anchor_events.mirror_snapshot, and nothing else writes that column.
// What each case would catch: reanchorToLive dropping the reading again (the column stays NULL on the one path that
// should fill it); another reason path writing a snapshot (a non-mirror anchor read later as a mirror); a measurement
// override carrying one; a snapshot whose figure is not the anchored balance.

const h = vi.hoisted(() => ({
  inserts: [] as Record<string, unknown>[],
  current: { balance: '820.00', anchorVersion: 5 } as { balance: string; anchorVersion: number } | null,
  mirror: {
    mirrorBalanceUsd: 812.34,
    breakdown: [{ asset: 'ZUSD', amount: 812.34, kind: 'usd_cash', deployable: true }],
    fetchedAt: '2026-12-27T03:00:00.000Z',
  },
  alerts: [] as unknown[],
}));

vi.mock('../../db', () => {
  const tx = {
    select: () => ({ from: () => ({ where: () => ({ limit: async () => (h.current ? [h.current] : []) }) }) }),
    insert: () => ({ values: async (v: Record<string, unknown>) => { if ('anchorVersion' in v && 'reason' in v) h.inserts.push(v); } }),
    update: () => ({ set: () => ({ where: async () => undefined }) }),
  };
  return {
    db: {
      transaction: async (fn: (t: typeof tx) => unknown) => fn(tx),
      // getAnchorState (read by reanchorToLive for the alert text)
      select: () => ({ from: () => ({ where: () => ({ limit: async () => (h.current ? [h.current] : []) }) }) }),
    },
  };
});
vi.mock('../../services/kraken-mirror-balance', () => ({ getKrakenMirrorBalance: async () => h.mirror }));
vi.mock('../../services/system-alerts', () => ({ addAlert: async (a: unknown) => { h.alerts.push(a); } }));

import { executeReanchor, reanchorToLive } from '../../services/portfolio-anchor-service';

beforeEach(() => {
  h.inserts = [];
  h.alerts = [];
  h.current = { balance: '820.00', anchorVersion: 5 };
});

describe('P3 — the mirror reading is kept by reanchorToLive and by nothing else', () => {
  it('reanchorToLive writes the reading it anchored to: figure, breakdown, fetch time', async () => {
    const r = await reanchorToLive('paper', 'auto_divergence', { divergenceBps: 31.5, minNotionalDelta: 2 });
    expect(r).toEqual({ anchorVersion: 6, newBalance: 812.34 });
    expect(h.inserts).toHaveLength(1);
    expect(h.inserts[0]).toMatchObject({ newBalance: '812.34', reason: 'auto_divergence', anchorVersion: 6 });
    expect(h.inserts[0].mirrorSnapshot).toEqual(h.mirror);
  });

  it.each([
    ['start_new', undefined],
    ['launch_snap', undefined],
    ['auto_divergence', undefined],
    ['measurement_override', 'a deliberate paper measurement override, provenance recorded here'],
  ] as const)('executeReanchor without a snapshot leaves the column NULL (%s)', async (reason, note) => {
    await executeReanchor({ mode: 'paper', newBalance: 900, reason, note });
    expect(h.inserts).toHaveLength(1);
    expect(h.inserts[0].mirrorSnapshot).toBeNull();
  });

  it('a measurement override carrying a snapshot is refused and writes nothing', async () => {
    await expect(executeReanchor({
      mode: 'paper', newBalance: 812.34, reason: 'measurement_override',
      note: 'a deliberate paper measurement override, provenance recorded here', mirrorSnapshot: h.mirror,
    })).rejects.toThrow(/not a Kraken mirror/);
    expect(h.inserts).toHaveLength(0);
  });

  it('a snapshot whose figure is not the new balance is refused and writes nothing', async () => {
    await expect(executeReanchor({ mode: 'paper', newBalance: 900, reason: 'auto_divergence', mirrorSnapshot: h.mirror }))
      .rejects.toThrow(/is not the new balance/);
    expect(h.inserts).toHaveLength(0);
  });

  it('the only caller that passes mirrorSnapshot is reanchorToLive (source fence over every executeReanchor caller)', () => {
    const root = path.resolve(__dirname, '../../..');
    const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');
    for (const p of ['server/routes.ts', 'server/scripts/paper-reset-3000.ts', 'server/startup/portfolio-initializer.ts']) {
      expect(read(p)).toMatch(/executeReanchor\(/);
      expect(read(p)).not.toMatch(/mirrorSnapshot/);
    }
    const svc = read('server/services/portfolio-anchor-service.ts');
    expect((svc.match(/mirrorSnapshot: \{ mirrorBalanceUsd: mirror\.mirrorBalanceUsd, breakdown: mirror\.breakdown, fetchedAt: mirror\.fetchedAt \}/g) ?? []).length).toBe(1);
  });

  it('the migration adds a nullable jsonb column and its rollback drops it; both are tracked and the forward one is in MANIFEST', () => {
    const root = path.resolve(__dirname, '../../..');
    const fwd = fs.readFileSync(path.join(root, 'drizzle/migrations/2026-12-27-b-balance-correctness-proof-mirror-snapshot.sql'), 'utf8');
    const back = fs.readFileSync(path.join(root, 'drizzle/migrations/2026-12-27-b-balance-correctness-proof-mirror-snapshot-rollback.sql'), 'utf8');
    const manifest = fs.readFileSync(path.join(root, 'drizzle/migrations/MANIFEST.txt'), 'utf8');
    expect(fwd).toMatch(/ALTER TABLE portfolio_anchor_events ADD COLUMN IF NOT EXISTS mirror_snapshot JSONB;/);
    expect(fwd).not.toMatch(/NOT NULL|DEFAULT/i);
    expect(back).toMatch(/ALTER TABLE portfolio_anchor_events DROP COLUMN IF EXISTS mirror_snapshot;/);
    expect(manifest.split(/\r?\n/).filter((l) => l.trim() === '2026-12-27-b-balance-correctness-proof-mirror-snapshot.sql')).toHaveLength(1);
    expect(manifest).not.toMatch(/mirror-snapshot-rollback/);
  });
});
