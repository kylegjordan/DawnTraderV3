/**
 * B-VPNL-WRITER-BOUND (row 115) Step 3 — the B73 exit-ablation READER (P5).
 *
 * Drives computeExitStrategyAblation against a stubbed db.execute that answers each query by
 * its SQL text, and reads both the rendered SQL (one population, P5c) and the shaped response
 * (median, beat/tie/lose, sensitivity, validity counts, gap distribution, readiness UNKNOWN).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';

const { executeMock, constantsMock } = vi.hoisted(() => ({ executeMock: vi.fn(), constantsMock: vi.fn() }));
vi.mock('../../db.js', () => ({ db: { execute: executeMock } }));
vi.mock('../../db', () => ({ db: { execute: executeMock } }));
vi.mock('../../services/module-constants-service', () => ({ getModuleConstants: constantsMock }));

import { computeExitStrategyAblation, readReadinessThresholds } from '../../services/exit-strategy-ablation-aggregator';

const dialect = new PgDialect();
const sqlOf = (q: unknown) => dialect.sqlToQuery(q as SQL).sql;

const VARIANT_ROW_B = {
  variant_id: 'B', variant_name: 'atr_padded_BE_plus', n: 10,
  mean_pnl_pct: '0.40', median_pnl_pct: '0.10', std_pnl_pct: '1.2',
  mean_diff: '0.20', std_diff: '0.5', beat: 4, tie: 5, lose: 1, median_non_tied_diff: '0.15',
  ok_n: 9, ok_mean_pnl_pct: '0.30', ok_mean_diff: '0.10', ok_std_diff: '0.4', ok_n_diff: 9, n_diff: 10,
  winning: 6, mean_duration_min: '42.5',
  gap_p50: 44, gap_p90: 300, gap_p99: 900, gap_known: 7, gap_unknown: 3, coverage_known: 7, coverage_below_one: 2,
};

function answer(rows: { variant?: any[]; reason?: any[]; validity?: any[]; trades?: number }) {
  executeMock.mockImplementation(async (q: unknown) => {
    const s = sqlOf(q);
    if (s.includes('WITH r AS')) return { rows: rows.variant ?? [] };
    if (s.includes('count(DISTINCT trade_id)')) return { rows: [{ n: rows.trades ?? 0 }] };
    if (s.includes("coalesce(metadata->>'validity', 'ok')        AS validity")) return { rows: rows.validity ?? [] };
    if (s.includes('virtual_exit_reason, count(*)')) return { rows: rows.reason ?? [] };
    throw new Error(`unexpected query: ${s.slice(0, 80)}`);
  });
}

beforeEach(() => {
  executeMock.mockReset();
  constantsMock.mockReset();
});

describe('[P5c] one population: every figure filters virtual_pnl_pct IS NOT NULL', () => {
  it('the variant, exit-reason and trade-count queries all carry the filter; the validity census does not', async () => {
    answer({});
    constantsMock.mockResolvedValue({ b73_min_n_total: 200, b73_min_n_per_regime: 50 });
    await computeExitStrategyAblation('rolling_7d', null, 'xstock_spot');
    const sqls = executeMock.mock.calls.map(([q]) => sqlOf(q));
    const variant = sqls.find(s => s.includes('WITH r AS'))!;
    const reason = sqls.find(s => s.includes('virtual_exit_reason, count(*)'))!;
    const trades = sqls.find(s => s.includes('count(DISTINCT trade_id)'))!;
    const census = sqls.find(s => s.includes('AS pnl_null'))!;
    for (const s of [variant, reason, trades]) expect(s).toContain('virtual_pnl_pct IS NOT NULL');
    // F-1: A always carries the realized P&L, so the gate counts only trades with a replayed P&L
    expect(trades).toContain("variant_id <> 'A'");
    expect(census).not.toContain('virtual_pnl_pct IS NOT NULL');
    for (const s of [variant, reason, trades, census]) expect(s).toContain('asset_class =');
  });
});

describe('[P5a/b/e] the response shape', () => {
  it('carries median, beat/tie/lose, non-tied median, sensitivity, validity counts, exclusions and the gap', async () => {
    answer({
      variant: [VARIANT_ROW_B],
      reason: [{ variant_id: 'B', virtual_exit_reason: 'BE_stop', n: 10 }],
      validity: [
        { variant_id: 'B', validity: 'ok', virtual_exit_reason: 'BE_stop', pnl_null: false, n: 9 },
        { variant_id: 'B', validity: 'exceeds_column_range', virtual_exit_reason: 'BE_stop', pnl_null: false, n: 1 },
        { variant_id: 'B', validity: 'config_unreadable', virtual_exit_reason: 'INSUFFICIENT_DATA', pnl_null: true, n: 2 },
        { variant_id: 'B', validity: 'ok', virtual_exit_reason: 'INSUFFICIENT_DATA', pnl_null: true, n: 3 },
      ],
      trades: 10,
    });
    constantsMock.mockResolvedValue({ b73_min_n_total: 200, b73_min_n_per_regime: 50 });
    const r = await computeExitStrategyAblation('rolling_7d', null, 'xstock_spot');
    const b = r.variants[0];
    expect(b.medianPnlPct).toBe(0.1);
    expect([b.beatVsBaseline, b.tieVsBaseline, b.loseVsBaseline]).toEqual([4, 5, 1]);
    expect(b.nDiff).toBe(10); // F-2a: the paired count is on the wire
    expect(b.medianNonTiedDiff).toBe(0.15);
    expect(b.sharpeScore).toBeCloseTo((0.2 / 0.5) * Math.sqrt(10));
    expect(b.sensitivityOkOnly).toEqual({ n: 9, meanPnlPct: 0.3, meanDiffVsBaseline: 0.1, sharpeScore: expect.closeTo((0.1 / 0.4) * 3, 6) });
    expect(b.validityCounts).toEqual({ ok: 12, exceeds_column_range: 1, config_unreadable: 2 });
    expect(b.excludedNullPnl).toBe(5);
    expect(b.windowGap).toEqual({ p50S: 44, p90S: 300, p99S: 900, gapKnown: 7, gapUnknown: 3, coverageBelowOneShare: 2 / 7 });
    expect(r.excludedRows).toEqual({
      total: 5, byValidity: { config_unreadable: 2, ok: 3 }, byExitReason: { INSUFFICIENT_DATA: 5 },
    });
    expect(r.scoreBasis).toBe('mean-based');
    expect(r.ready).toBe(false);
    expect(r.readinessUnknownReason).toBeNull();
  });

  it('an all-tie variant reports a NULL non-tied median and a NULL score, never 0', async () => {
    answer({ variant: [{ ...VARIANT_ROW_B, median_non_tied_diff: null, std_diff: '0', beat: 0, tie: 10, lose: 0, coverage_known: 0 }] });
    constantsMock.mockResolvedValue({ b73_min_n_total: 200, b73_min_n_per_regime: 50 });
    const b = (await computeExitStrategyAblation('rolling_7d')).variants[0];
    expect(b.medianNonTiedDiff).toBeNull();
    expect(b.sharpeScore).toBeNull();
    expect(b.windowGap.coverageBelowOneShare).toBeNull();
  });
});

describe('[P5d] readiness is UNKNOWN when the thresholds cannot be read', () => {
  it('a throw', async () => {
    answer({ trades: 500 });
    constantsMock.mockRejectedValue(new Error('pool timeout'));
    const r = await computeExitStrategyAblation('rolling_7d');
    expect(r.ready).toBeNull();
    expect(r.minNTotal).toBeNull();
    expect(r.readinessUnknownReason).toContain('pool timeout');
  });
  it('zero module rows (getModuleConstants returns {})', async () => {
    answer({ trades: 500 });
    constantsMock.mockResolvedValue({});
    const r = await computeExitStrategyAblation('rolling_7d');
    expect(r.ready).toBeNull();
    expect(r.readinessUnknownReason).toBe('b73_min_n_total missing; b73_min_n_per_regime missing');
  });
  it('a non-numeric value', () => {
    expect(readReadinessThresholds({ b73_min_n_total: '200', b73_min_n_per_regime: 50 }, null))
      .toEqual({ minNTotal: null, minNPerRegime: null, reason: 'b73_min_n_total non-numeric ("200")' });
  });
  it('a good read decides readiness, per regime when filtered', async () => {
    answer({ trades: 60 });
    constantsMock.mockResolvedValue({ b73_min_n_total: 200, b73_min_n_per_regime: 50 });
    expect((await computeExitStrategyAblation('rolling_7d')).ready).toBe(false);
    expect((await computeExitStrategyAblation('rolling_7d', 'RANGE_BOUND_STABLE')).ready).toBe(true);
  });
});
