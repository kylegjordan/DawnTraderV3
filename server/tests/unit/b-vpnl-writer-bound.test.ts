/**
 * B-VPNL-WRITER-BOUND (row 115) Step 3 — the B73 exit-ablation WRITER (P1, P2, P3, P4, P8).
 *
 * Pre-audit `Claude Comms and Packages/Scope Files/B_VPNL_WRITER_BOUND_PRE_AUDIT.md` §7-§8;
 * Langston Step-2 PROCEED 1586452681814446277 (P2 a recorder on every fired row in both units,
 * P4 the window recorded with the two clocks separate, no M armed).
 *
 * Drives the shipped writer against a stubbed db.execute and a stubbed module-constants read, and
 * reads the rendered SQL and its bound parameters, so each assertion is on what would reach Postgres.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PgDialect } from 'drizzle-orm/pg-core';
import type { SQL } from 'drizzle-orm';

const { executeMock, constantsMock } = vi.hoisted(() => ({ executeMock: vi.fn(), constantsMock: vi.fn() }));
vi.mock('../../db.js', () => ({ db: { execute: executeMock } }));
vi.mock('../../db', () => ({ db: { execute: executeMock } }));
vi.mock('../../services/module-constants-service', () => ({ getModuleConstants: constantsMock }));

import {
  replayAndPersist, persistExits, guardRow, validateReplayConfig, computeWindowRecord,
  buildConfigRefusedExits, _resetReplayConfigCacheForTest, VALIDITY_RANK,
  type ReplayContext, type ReplayBar,
} from '../../services/exit-strategy-replay-service';
import {
  computeSpikeDistance, attachSpikeDistances, isFiredExit, type VirtualExit,
} from '../../services/exit-strategy-replay';

const dialect = new PgDialect();
const MIN = 60_000;
const ENTRY = Date.UTC(2026, 11, 21, 15, 0, 0); // on a minute boundary

const VALID_CONSTANTS = {
  b73_replay_enabled: true,
  b73_baseline_be_trigger_r: 1.0, b73_baseline_trail_distance_atr: 1.0, b73_variant_b_be_atr_pad: 0.5,
  b73_variant_c_be_trigger_r: 1.5, b73_variant_h_trail_distance_atr: 0.5, b73_variant_i_trail_distance_atr: 2.0,
  b73_variant_e_vol_p75_threshold: 0.02, b73_max_hold_ms: 604_800_000,
};

function ctx(over: Partial<ReplayContext> = {}): ReplayContext {
  return {
    tradeId: 'vts_AAPL_USD_1', tradeSource: 'vts', symbol: 'AAPL/USD', assetClass: 'xstock_spot',
    side: 'BUY', entryPrice: 100, entryTime: ENTRY, exitTime: ENTRY + 10 * MIN, target: 103,
    originalStopPrice: 98, atr: 1, volatility: 0.01, regime: 'ranging', strategy: 'mean_reversion',
    baselinePnlPct: 0.5, actualExitPrice: 100.5, actualExitTime: ENTRY + 10 * MIN, actualExitReason: 'TIMEOUT',
    ...over,
  } as ReplayContext;
}

/** Every INSERT issued, as { variant, pnl, baseline, exitPrice, meta }. */
function inserts() {
  return executeMock.mock.calls
    .map(([q]) => dialect.sqlToQuery(q as SQL))
    .filter(r => r.sql.includes('INSERT INTO exit_strategy_alternates'))
    .map(r => {
      const cols = r.sql.slice(r.sql.indexOf('(') + 1, r.sql.indexOf(')')).split(',').map(s => s.trim())
        .filter(c => c !== 'exchange');
      const p = (c: string) => r.params[cols.indexOf(c)];
      return {
        variant: p('variant_id') as string,
        pnl: p('virtual_pnl_pct'), baseline: p('baseline_pnl_pct'), exitPrice: p('virtual_exit_price'),
        meta: JSON.parse(p('metadata') as string),
      };
    });
}

/** xStock bar rows as the bar query returns them (interval_begin + arrived_at). */
function barRow(minuteFromEntry: number, o: number, h: number, l: number, c: number, arrivedLagS: number | null = 950) {
  const ts = ENTRY + minuteFromEntry * MIN;
  return {
    interval_begin: new Date(ts).toISOString(), open: String(o), high: String(h), low: String(l), close: String(c),
    volume: '10', arrived_at: arrivedLagS == null ? null : new Date(ts + arrivedLagS * 1000).toISOString(),
  };
}

beforeEach(() => {
  executeMock.mockReset();
  constantsMock.mockReset();
  _resetReplayConfigCacheForTest();
});

// ─── P8 ─────────────────────────────────────────────────────────────────────
describe('[P8] validateReplayConfig — the off switch is only an explicit false', () => {
  it('explicit false and "false" disable', () => {
    expect(validateReplayConfig({ ...VALID_CONSTANTS, b73_replay_enabled: false }).kind).toBe('disabled');
    expect(validateReplayConfig({ ...VALID_CONSTANTS, b73_replay_enabled: 'false' }).kind).toBe('disabled');
  });
  it('zero module rows is config_unreadable, not disabled', () => {
    const r = validateReplayConfig({});
    expect(r).toMatchObject({ kind: 'refused', validity: 'config_unreadable', keys: ['b73_replay_enabled'] });
  });
  it('a mistyped flag is config_unreadable', () => {
    expect(validateReplayConfig({ ...VALID_CONSTANTS, b73_replay_enabled: 'yes' }))
      .toMatchObject({ kind: 'refused', validity: 'config_unreadable' });
  });
  it('a missing numeric key is config_unreadable and names the key', () => {
    const { b73_max_hold_ms: _drop, ...rest } = VALID_CONSTANTS;
    expect(validateReplayConfig(rest)).toMatchObject({ kind: 'refused', validity: 'config_unreadable', keys: ['b73_max_hold_ms'] });
  });
  it('a non-numeric value is config_non_numeric — booleans are not numbers', () => {
    const r = validateReplayConfig({ ...VALID_CONSTANTS, b73_variant_b_be_atr_pad: 'abc', b73_variant_c_be_trigger_r: true });
    expect(r).toMatchObject({ kind: 'refused', validity: 'config_non_numeric' });
    expect((r as { keys: string[] }).keys.sort()).toEqual(['b73_variant_b_be_atr_pad', 'b73_variant_c_be_trigger_r']);
  });
  it('a numeric string is accepted; a valid map is enabled with the stored values', () => {
    const r = validateReplayConfig({ ...VALID_CONSTANTS, b73_max_hold_ms: '604800000' });
    expect(r.kind).toBe('enabled');
    expect((r as { config: { maxHoldMs: number } }).config.maxHoldMs).toBe(604_800_000);
  });
});

describe('[P8] replayAndPersist under a refused config', () => {
  it('empty module rows: 12 rows written, A ok with realized P&L, 11 config_unreadable with NULL P&L', async () => {
    constantsMock.mockResolvedValue({});
    executeMock.mockResolvedValue({ rows: [] });
    await replayAndPersist(ctx());
    const rows = inserts();
    expect(rows).toHaveLength(12);
    const a = rows.find(r => r.variant === 'A')!;
    expect(a.meta.validity).toBe('ok');
    expect(a.pnl).toBe(0.5);
    for (const r of rows.filter(r => r.variant !== 'A')) {
      expect(r.meta.validity).toBe('config_unreadable');
      expect(r.pnl).toBeNull();
      expect(r.meta.config_refused_keys).toEqual(['b73_replay_enabled']);
    }
    // no bar read happened: every execute call is an INSERT
    expect(executeMock).toHaveBeenCalledTimes(12);
  });
  it('a refused config is not cached: the next trade reads the constants again', async () => {
    constantsMock.mockResolvedValue({});
    executeMock.mockResolvedValue({ rows: [] });
    await replayAndPersist(ctx());
    await replayAndPersist(ctx({ tradeId: 'vts_AAPL_USD_2' }));
    expect(constantsMock).toHaveBeenCalledTimes(2);
  });
  it('a config read that throws is config_unreadable, with the read failure in the detail', async () => {
    constantsMock.mockRejectedValue(new Error('pool timeout'));
    executeMock.mockResolvedValue({ rows: [] });
    await replayAndPersist(ctx());
    const b = inserts().find(r => r.variant === 'B')!;
    expect(b.meta.validity).toBe('config_unreadable');
    expect(b.meta.config_refused_detail).toContain('pool timeout');
  });
  it('explicit false writes nothing', async () => {
    constantsMock.mockResolvedValue({ ...VALID_CONSTANTS, b73_replay_enabled: false });
    await replayAndPersist(ctx());
    expect(executeMock).not.toHaveBeenCalled();
  });
});

// ─── P3 ─────────────────────────────────────────────────────────────────────
const exitOf = (over: Partial<VirtualExit>): VirtualExit => ({
  variantId: 'B', variantName: 'atr_padded_BE_plus', exitPrice: 101, exitReason: 'BE_stop',
  exitTime: ENTRY + 5 * MIN, pnlPct: 1, durationMin: 5, metadata: {}, ...over,
});

describe('[P3] guardRow — nothing reaching the INSERT can overflow', () => {
  it('a P&L at or above 10^6 is stored NULL with its raw value, exceeds_column_range', () => {
    const g = guardRow(ctx(), exitOf({ pnlPct: 2_500_000 }));
    expect(g.pnlPct).toBeNull();
    expect(g.metadata.validity).toBe('exceeds_column_range');
    expect(g.metadata.refused_raw_values).toEqual({ virtual_pnl_pct: '2500000' });
  });
  it('a non-finite P&L is refused the same way', () => {
    const g = guardRow(ctx(), exitOf({ pnlPct: Number.POSITIVE_INFINITY }));
    expect(g.pnlPct).toBeNull();
    expect(g.metadata.validity).toBe('exceeds_column_range');
  });
  it('the baseline is stored NULL with baseline_refusal; the row keeps its own validity', () => {
    const g = guardRow(ctx({ baselinePnlPct: 5e6 }), exitOf({}));
    expect(g.baselinePnlPct).toBeNull();
    expect(g.metadata.baseline_refusal).toEqual({ code: 'exceeds_column_range', raw: '5000000' });
    expect(g.metadata.validity).toBe('ok');
  });
  it('a non-positive exit price refuses the variant (non_positive_price)', () => {
    const g = guardRow(ctx(), exitOf({ exitPrice: 0, pnlPct: -100 }));
    expect(g.exitPrice).toBeNull();
    expect(g.pnlPct).toBeNull();
    expect(g.metadata.validity).toBe('non_positive_price');
  });
  it('a non-positive realized exit refuses the baseline every sibling pairs against (F-2b)', () => {
    for (const actualExitPrice of [0, -1, Number.NaN]) {
      const g = guardRow(ctx({ actualExitPrice }), exitOf({}));
      expect(g.baselinePnlPct).toBeNull();
      expect(g.metadata.baseline_refusal).toEqual({ code: 'non_positive_price', raw: '0.5' });
      expect(g.metadata.validity).toBe('ok');
      expect(g.pnlPct).not.toBeNull();
    }
    expect(guardRow(ctx(), exitOf({})).baselinePnlPct).toBe(0.5);
  });
  it('a higher-ranked prior validity is kept', () => {
    const g = guardRow(ctx(), exitOf({ pnlPct: 9e9, metadata: { validity: 'config_unreadable' } }));
    expect(g.metadata.validity).toBe('config_unreadable');
    expect(VALIDITY_RANK.config_unreadable).toBeGreaterThan(VALIDITY_RANK.exceeds_column_range);
  });
});

describe('[P3] persistExits — one overflowing row no longer drops its siblings', () => {
  it('all rows are inserted and only the overflowing one carries NULL', async () => {
    executeMock.mockResolvedValue({ rows: [] });
    const exits = [exitOf({ variantId: 'B' }), exitOf({ variantId: 'C', pnlPct: 3e6 }), exitOf({ variantId: 'D' })];
    await persistExits(ctx(), exits);
    const rows = inserts();
    expect(rows.map(r => r.variant)).toEqual(['B', 'C', 'D']);
    expect(rows[1].pnl).toBeNull();
    expect(rows[0].pnl).toBe(1);
    expect(rows[2].pnl).toBe(1);
  });
});

// ─── P1 / P4 ────────────────────────────────────────────────────────────────
describe('[P1/P4] computeWindowRecord — the two clocks are separate fields', () => {
  const bars = (lags: Array<number | null>): ReplayBar[] =>
    lags.map((lag, i) => ({
      timestamp: ENTRY + (i - 2) * MIN, open: 100, high: 100.1, low: 99.9, close: 100, volume: 1,
      arrivedAtMs: lag == null ? null : ENTRY + (i - 2) * MIN + lag * 1000,
    }));
  it('xStock: label-clock gap and arrival lag both recorded, from the last replay bar', () => {
    // minutes -2..5 relative to entry; exit at +10 min ⇒ last used bar is +5
    const w = computeWindowRecord(bars([950, 950, 950, 950, 950, 950, 950, 940]), ENTRY, ENTRY + 10 * MIN, 'xstock_spot');
    expect(w.window_end_gap_s).toBe(300);
    expect(w.last_bar_arrival_lag_s).toBe(940);
    expect(w.arrival_basis).toBe('bar_table_latest_arrival');
    expect(w.window_bar_count).toBe(6);           // minutes 0..5
    expect(w.window_coverage).toBeCloseTo(6 / 11); // minutes 0..10 inclusive
  });
  it('crypto: no arrival exists for a REST bar', () => {
    const w = computeWindowRecord(bars([null, null, null, null]), ENTRY, ENTRY + 3 * MIN, 'crypto_spot');
    expect(w.last_bar_arrival_lag_s).toBeNull();
    expect(w.arrival_basis).toBe('arrival_unknown_rest');
  });
  it('xStock bar with a NULL arrived_at is named, not zeroed', () => {
    const w = computeWindowRecord(bars([950, 950, null]), ENTRY, ENTRY + 3 * MIN, 'xstock_spot');
    expect(w.arrival_basis).toBe('arrived_at_null');
    expect(w.last_bar_arrival_lag_s).toBeNull();
  });
  it('no bar from entry onward: gap NULL, basis no_bar', () => {
    const w = computeWindowRecord(bars([950, 950]), ENTRY, ENTRY + 3 * MIN, 'xstock_spot');
    expect(w.window_end_gap_s).toBeNull();
    expect(w.arrival_basis).toBe('no_bar');
    expect(w.window_bar_count).toBe(0);
  });
});

// ─── P2 ─────────────────────────────────────────────────────────────────────
const b = (m: number, o: number, h: number, l: number, c: number) =>
  ({ timestamp: ENTRY + m * MIN, open: o, high: h, low: l, close: c, volume: 1 });

describe('[P2] computeSpikeDistance — beyond the body AND the neighbours, two units', () => {
  it('a single-minute down-wick past both neighbours', () => {
    const bars = [b(0, 100, 100.2, 99.8, 100), b(1, 100, 100.1, 95, 100), b(2, 100, 100.2, 99.9, 100)];
    const s = computeSpikeDistance(bars, 1, 0.5, 100);
    expect(s.price).toBeCloseTo(4.8);          // min(100−95, 99.8−95, 99.9−95)
    expect(s.atr_multiple).toBeCloseTo(9.6);
    expect(s.pct_of_entry).toBeCloseTo(4.8);
    expect(s.neighbors).toBe('both');
    expect(s.direction).toBe('down');
  });
  it('a wick inside a neighbour\'s range is floored at 0', () => {
    const bars = [b(0, 100, 103, 99, 100), b(1, 100, 102, 99.5, 100)];
    const s = computeSpikeDistance(bars, 1, 1, 100);
    expect(s.price).toBe(0);
    expect(s.direction).toBe('none');
    expect(s.neighbors).toBe('earlier');
  });
  it('a neighbour more than 10 minutes away does not count', () => {
    const bars = [b(0, 100, 100.1, 99.9, 100), b(11, 100, 104, 99.9, 100)];
    expect(computeSpikeDistance(bars, 1, 1, 100).neighbors).toBe('none');
    expect(computeSpikeDistance(bars, 1, 1, 100).price).toBeCloseTo(4);
  });
  it('a non-positive trigger ATR refuses the multiple, never publishes a quotient', () => {
    const s = computeSpikeDistance([b(0, 100, 101, 99, 100)], 0, 0, 100);
    expect(s.atr_multiple).toBeNull();
    expect(s.atr_multiple_refused).toBe('degenerate_denominator');
    expect(s.pct_of_entry).toBeCloseTo(1);
  });
});

describe('[P2] attachSpikeDistances — every fired row, and only fired rows', () => {
  it('A and inherited rows are untouched; a fired row whose bar is missing says so', () => {
    const bars = [b(0, 100, 100.2, 99.8, 100), b(1, 100, 101, 99.9, 100.9)];
    const exits: VirtualExit[] = [
      exitOf({ variantId: 'A', metadata: { source: 'realized_truth', atr_used_for_triggers: 0.5 } }),
      exitOf({ variantId: 'B', exitTime: ENTRY + MIN, metadata: { atr_used_for_triggers: 0.5 } }),
      exitOf({ variantId: 'C', metadata: { source: 'realized_inherited', atr_used_for_triggers: 0.5 } }),
      exitOf({ variantId: 'D', exitTime: ENTRY + 7 * MIN, metadata: { atr_used_for_triggers: 0.5 } }),
    ];
    const out = attachSpikeDistances(exits, bars, 100);
    expect(out[0].metadata.spike_distance).toBeUndefined();
    expect(out[2].metadata.spike_distance).toBeUndefined();
    expect((out[1].metadata.spike_distance as { neighbors: string }).neighbors).toBe('earlier');
    expect(out[3].metadata.spike_distance).toBeNull();
    expect(out[3].metadata.spike_distance_refused).toBe('exit_bar_not_found');
    expect(isFiredExit(out[1])).toBe(true);
    expect(isFiredExit(out[0])).toBe(false);
  });
});

// ─── end to end ─────────────────────────────────────────────────────────────
describe('[P1/P2/P4] replayAndPersist end to end (xStock)', () => {
  it('every row carries validity + the window fields + atr_branch; fired rows carry spike_distance', async () => {
    constantsMock.mockResolvedValue(VALID_CONSTANTS);
    // pre-entry bars give a bar-derived ATR; the target 103 is hit at +3 min
    const barRows = [
      barRow(-3, 100, 100.3, 99.7, 100), barRow(-2, 100, 100.3, 99.7, 100), barRow(-1, 100, 100.3, 99.7, 100),
      barRow(1, 100, 100.4, 99.8, 100.2), barRow(2, 100.2, 101.5, 100.1, 101.4), barRow(3, 101.4, 103.2, 101.3, 103),
    ];
    executeMock.mockResolvedValueOnce({ rows: barRows }); // the xStock bar read
    executeMock.mockResolvedValue({ rows: [] });          // the inserts
    await replayAndPersist(ctx());
    const rows = inserts();
    expect(rows).toHaveLength(12);
    for (const r of rows) {
      expect(r.meta.validity).toBe('ok');
      expect(r.meta.window_end_gap_s).toBe(420);       // exit +10 min − last bar +3 min
      expect(r.meta.last_bar_arrival_lag_s).toBe(950);
      expect(r.meta.arrival_basis).toBe('bar_table_latest_arrival');
    }
    const fired = rows.filter(r => r.variant !== 'A' && r.meta.source === undefined);
    expect(fired.length).toBeGreaterThan(0);
    for (const r of fired) {
      expect(r.meta.atr_branch).toBe('bar_derived');
      expect(r.meta.spike_distance).toMatchObject({ neighbors: 'earlier' });
    }
    expect(rows.find(r => r.variant === 'A')!.meta.spike_distance).toBeUndefined();
  });
  it('no bar from entry onward: all 12 rows countable as incomplete_bar_window', async () => {
    constantsMock.mockResolvedValue(VALID_CONSTANTS);
    executeMock.mockResolvedValueOnce({ rows: [barRow(-3, 100, 100.3, 99.7, 100), barRow(-1, 100, 100.3, 99.7, 100)] });
    executeMock.mockResolvedValue({ rows: [] });
    await replayAndPersist(ctx());
    const rows = inserts();
    expect(rows).toHaveLength(12);
    for (const r of rows) expect(r.meta.validity).toBe('incomplete_bar_window');
  });
  it('a pre-entry window with one bar falls back to the live ATR, and says so', async () => {
    constantsMock.mockResolvedValue(VALID_CONSTANTS);
    executeMock.mockResolvedValueOnce({ rows: [barRow(-1, 100, 100.3, 99.7, 100), barRow(1, 100, 103.5, 99.9, 103)] });
    executeMock.mockResolvedValue({ rows: [] });
    await replayAndPersist(ctx());
    const b = inserts().find(r => r.variant === 'B')!;
    expect(b.meta.atr_branch).toBe('live_fallback');
    expect(b.meta.atr_used_for_triggers).toBe(1);
  });
  it('a zero-bar fetch still writes no rows (kept as logged, P4 r0.4)', async () => {
    constantsMock.mockResolvedValue(VALID_CONSTANTS);
    executeMock.mockResolvedValueOnce({ rows: [] });
    await replayAndPersist(ctx());
    expect(inserts()).toHaveLength(0);
  });
});

describe('[P8] buildConfigRefusedExits shape', () => {
  it('returns the 12 variants in order with A first', () => {
    const out = buildConfigRefusedExits(ctx(), { kind: 'refused', validity: 'config_non_numeric', keys: ['k'], detail: 'd' });
    expect(out.map(e => e.variantId).join('')).toBe('ABCDEFGHIJKL');
    expect(out[1].exitReason).toBe('INSUFFICIENT_DATA');
  });
});
