/**
 * B-TRADE-RECORD-JOINABILITY (row 114, #617) Step 3 part 2 — P5(a).
 *
 * OBJ-1: an exit_strategy_alternates row names its parent open trade. persistExits writes
 * parent_open_trade_id = ctx.vtsOpenTradeId (vts_open_trades.id) for a VTS close and NULL for a paper
 * replay. Before this batch the column did not exist and the open id was used only to look up
 * calibration_state, then dropped, so the 12 alternates rows of a close could not be joined to their trade.
 *
 * Drives the shipped persistExits (exported for this test) against a stubbed db.execute and reads the
 * rendered SQL and its bound parameters, so the assertion is on what would reach Postgres.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';

const { executeMock } = vi.hoisted(() => ({ executeMock: vi.fn() }));
vi.mock('../../db.js', () => ({ db: { execute: executeMock } }));
vi.mock('../../db', () => ({ db: { execute: executeMock } }));

import { persistExits, type ReplayContext } from '../../services/exit-strategy-replay-service';
import type { VirtualExit } from '../../services/exit-strategy-replay';

const dialect = new PgDialect();

function ctx(over: Partial<ReplayContext>): ReplayContext {
  return {
    tradeId: 'vts_BTC_USD_1766534400000', tradeSource: 'vts', symbol: 'BTC/USD', assetClass: 'crypto_spot',
    side: 'BUY', entryPrice: 100, entryTime: 1766530800000, exitTime: 1766534400000, target: 110,
    originalStopPrice: 95, atr: 2, volatility: 0.02, regime: 'strong_bull_trend', strategy: 'sma_trend_ride',
    baselinePnlPct: 1.5, actualExitPrice: 101.5, actualExitTime: 1766534400000, actualExitReason: 'TIMEOUT',
    ...over,
  } as ReplayContext;
}

const exits: VirtualExit[] = [
  { variantId: 'A' as VirtualExit['variantId'], variantName: 'baseline', exitPrice: 101.5, exitReason: 'TIMEOUT' as VirtualExit['exitReason'], exitTime: 1766534400000, pnlPct: 1.5, durationMin: 60, metadata: {} },
  { variantId: 'B' as VirtualExit['variantId'], variantName: 'be_only', exitPrice: 100, exitReason: 'BE_stop' as VirtualExit['exitReason'], exitTime: 1766532600000, pnlPct: 0, durationMin: 30, metadata: {} },
];

/** Every INSERT the writer issued, rendered: the SQL text and the value bound to parent_open_trade_id. */
function inserts(): Array<{ text: string; parent: unknown }> {
  return executeMock.mock.calls
    .map(([q]) => dialect.sqlToQuery(q as SQL))
    .filter(r => r.sql.includes('INSERT INTO exit_strategy_alternates'))
    .map(r => {
      const cols = r.sql.slice(r.sql.indexOf('(') + 1, r.sql.indexOf(')')).split(',').map(s => s.trim());
      // 'kraken' is a literal in VALUES, not a bound parameter, so the parameter list is the column list minus `exchange`.
      const bound = cols.filter(c => c !== 'exchange');
      return { text: r.sql, parent: r.params[bound.indexOf('parent_open_trade_id')] };
    });
}

describe('[row 114 OBJ-1] persistExits writes parent_open_trade_id', () => {
  beforeEach(() => executeMock.mockReset());

  it('a VTS close: every alternates row carries the open trade id', async () => {
    executeMock.mockResolvedValueOnce({ rows: [{ calibration_state: null }] }); // the calibration_state lookup
    executeMock.mockResolvedValue({ rows: [] });
    await persistExits(ctx({ vtsOpenTradeId: 'vts_crypto_spot_1766530800000_ab12' }), exits);
    const rows = inserts();
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      expect(r.text).toContain('parent_open_trade_id');
      expect(r.parent).toBe('vts_crypto_spot_1766530800000_ab12');
    }
  });

  it('a paper replay: the column is written NULL, and no lookup runs', async () => {
    executeMock.mockResolvedValue({ rows: [] });
    await persistExits(ctx({ tradeSource: 'paper', vtsOpenTradeId: undefined }), exits);
    const rows = inserts();
    expect(rows).toHaveLength(2);
    expect(executeMock).toHaveBeenCalledTimes(2); // the two INSERTs only
    for (const r of rows) expect(r.parent).toBeNull();
  });

  it('the trade_id stays the rebuilt close id — the parent is a separate key, not a replacement', async () => {
    executeMock.mockResolvedValueOnce({ rows: [] });
    executeMock.mockResolvedValue({ rows: [] });
    await persistExits(ctx({ vtsOpenTradeId: 'vts_crypto_spot_1766530800000_ab12' }), exits);
    const q = dialect.sqlToQuery(executeMock.mock.calls[1][0] as SQL);
    expect(q.params[0]).toBe('vts_BTC_USD_1766534400000');
  });
});
