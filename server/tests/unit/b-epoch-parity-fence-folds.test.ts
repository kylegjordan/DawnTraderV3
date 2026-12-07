/**
 * B-EPOCH-PARITY-FENCE — row 99 Step 4 Part 2 folds (Langston ruling 1579434984194703371).
 *
 * S-1  getLifetimeScoreboard's epoch floor. With no scoreboard/epoch_started_at row the query adds no floor and the
 *      result says so (epochStartedAt null, epochIsExplicit false) whether or not trades exist; with the row present
 *      that value is returned. The first-trade fallback `firstTradeAt` is DROPPED: no route, client or service read
 *      it (census at Step 4 Part 2), and a returned field with no reader is the BLOCKER-10 shape.
 * S-2  the inline mode -> calibration-source mapping inside createClosedTrade (storage.ts) must equal the one
 *      canonical mapping, tradingModeToRunMode (run-mode-controller.ts), for both TradingMode values. storage.ts does
 *      not import run-mode-controller (that would add an import edge storage does not have today); this test is the
 *      fence that keeps the two from drifting. The source census is DERIVED: exactly one inline copy is allowed.
 * S-3  createActiveOpenPosition validates the carried epoch exactly as resolveVtsEpochStamp validates its carry:
 *      a whole number >= 0, or it throws before any insert.
 * Reach, stated: S-1 runs against a recording stand-in for the database, so it proves what the function sends and
 * how it maps the row back, not what Postgres returns; the SQL semantics (a NULL closed_at is excluded because the
 * COMPARISON is NULL; the floor itself is -infinity, never NULL) are proved by the integration test
 * b-epoch-parity-fence.test.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';

const rec = vi.hoisted(() => ({
  queries: [] as unknown[],
  executeRow: {} as Record<string, unknown>,
  inserted: [] as Record<string, unknown>[],
}));

vi.mock('../../db', () => ({
  db: {
    execute: (q: unknown) => { rec.queries.push(q); return Promise.resolve({ rows: [rec.executeRow] }); },
    insert: () => ({
      values: (v: Record<string, unknown>) => {
        rec.inserted.push(v);
        return { returning: () => Promise.resolve([{ id: 'row-new', ...v }]) };
      },
    }),
  },
  pool: {},
}));

import { storage } from '../../storage';
import { tradingModeToRunMode } from '../../services/run-mode-controller';

const dialect = new PgDialect();
const lastSql = () => dialect.sqlToQuery(rec.queries[rec.queries.length - 1] as never).sql;
const SRC = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');

beforeEach(() => {
  rec.queries.length = 0; rec.inserted.length = 0; rec.executeRow = {};
  vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); });

describe('S-1 — the scoreboard epoch floor', () => {
  it('★ no epoch row, trades present: epochStartedAt null, not explicit, and the trades still count', async () => {
    rec.executeRow = { explicit_epoch: null, trade_count: 7, net_pnl: '12.5', twr: null };
    const r = await storage.getLifetimeScoreboard('paper');
    expect(r.epochStartedAt).toBeNull();
    expect(r.epochIsExplicit).toBe(false);
    expect(r.tradeCount).toBe(7);
    expect(r.netPnl).toBe(12.5);
  });

  it('epoch row present: its value is returned as ISO and marked explicit', async () => {
    rec.executeRow = { explicit_epoch: '2026-12-01T00:00:00Z', trade_count: 3, net_pnl: '1', twr: '0.01' };
    const r = await storage.getLifetimeScoreboard('live');
    expect(r.epochStartedAt).toBe('2026-12-01T00:00:00.000Z');
    expect(r.epochIsExplicit).toBe(true);
    expect(r.timeWeightedReturnPct).toBeCloseTo(1, 10);
  });

  it('★ firstTradeAt is gone from the result, with or without an epoch row', async () => {
    rec.executeRow = { explicit_epoch: null, trade_count: 2, net_pnl: '0', twr: null, first_trade: '2026-11-01T00:00:00Z' };
    expect(await storage.getLifetimeScoreboard('paper')).not.toHaveProperty('firstTradeAt');
    rec.executeRow = { explicit_epoch: '2026-12-01T00:00:00Z', trade_count: 2, net_pnl: '0', twr: null };
    expect(await storage.getLifetimeScoreboard('paper')).not.toHaveProperty('firstTradeAt');
  });

  it('the query floors on the epoch row only: -infinity when absent, opened_at guarded, no first-trade read', async () => {
    await storage.getLifetimeScoreboard('paper');
    const q = lastSql();
    expect(q).toContain(`closed_at >= COALESCE((SELECT ts FROM epoch), '-infinity'::timestamptz)`);
    expect(q).toContain('(SELECT ts FROM epoch) IS NULL OR opened_at >= (SELECT ts FROM epoch)');
    expect(q).toContain(`module_name = 'scoreboard' AND constant_name = 'epoch_started_at'`);
    expect(q).not.toContain('first_trade');
    expect(q).not.toMatch(/min\(\s*closed_at\s*\)/i);
  });
});

describe('S-2 — the inline mode mapping equals tradingModeToRunMode', () => {
  const INLINE = `mode === 'paper' ? 'paper_sim' : 'live'`;

  it('★ storage.ts holds exactly one inline copy, and it feeds getCalibrationEpoch', () => {
    const src = SRC('storage.ts');
    const hits = src.split(INLINE).length - 1;
    expect(hits).toBe(1);
    expect(src).toContain(`getCalibrationEpoch(${INLINE}, trade.assetClass)`);
  });

  it('positive control: the canonical site carries the same expression', () => {
    expect(SRC('services/run-mode-controller.ts')).toContain(`return ${INLINE};`);
  });

  it('★ for both TradingMode values the inline expression returns what tradingModeToRunMode returns', () => {
    // The expression is evaluated exactly as written in storage.ts (the census above pins the text).
    const inline = new Function('mode', `return ${INLINE};`) as (m: string) => string;
    for (const mode of ['paper', 'live'] as const) {
      expect(inline(mode)).toBe(tradingModeToRunMode(mode));
    }
    expect(tradingModeToRunMode('paper')).toBe('paper_sim');
    expect(tradingModeToRunMode('live')).toBe('live');
  });

  it('storage.ts does not import run-mode-controller (the test, not an import, is the fence)', () => {
    expect(SRC('storage.ts')).not.toMatch(/from\s+['"][^'"]*run-mode-controller/);
  });
});

describe('S-3 — createActiveOpenPosition validates the carried epoch', () => {
  const OPEN = { symbol: 'BTC/USD', assetClass: 'crypto_spot', strategyName: 'm', side: 'buy', quantity: '1', avgPrice: '1' } as never;

  for (const bad of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    it(`★ carry ${String(bad)} throws and nothing is inserted`, async () => {
      await expect(storage.createActiveOpenPosition('paper', OPEN, { carry: { epoch: bad } }))
        .rejects.toThrow(/carried epoch .* is not a whole number >= 0/);
      expect(rec.inserted).toHaveLength(0);
    });
  }

  it('control: carry 0 and carry 6 reach the insert unchanged', async () => {
    await storage.createActiveOpenPosition('paper', OPEN, { carry: { epoch: 0 } });
    await storage.createActiveOpenPosition('live', OPEN, { carry: { epoch: 6 } });
    expect(rec.inserted.map((r) => r.calibrationEpoch)).toEqual([0, 6]);
  });
});
