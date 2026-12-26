/**
 * B-VTS-BOOKING-REFUSAL-VISIBILITY (#1130) — P1 (the booking-refusal membership rule), P3 (every twin attempt ends in
 * exactly one counted outcome) and P5 (the endpoint payload is DERIVED from the reason map, never a second counter).
 * BEHAVIOUR tests: P3 drives the real `maybeOpenTwin` through its `TwinDeps` seam; nothing reads source text.
 */
import { describe, it, expect } from 'vitest';
import { maybeOpenTwin, TWIN_OUTCOME_ATTEMPTED, type MaybeOpenTwinInput, type TwinDeps } from '../../services/vts-runner.js';
import {
  isVtsBookingRefusalReason,
  bookingRefusalGate,
  bookingRefusalLabel,
  summarizeBookingRefusals,
  buildVtsBookingVisibility,
  twinOutcomeLabel,
  VTS_BOOKING_REFUSAL_LABELS,
} from '../../core/trading/vts-booking-refusal.js';

// ── P1 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('P1 — the booking-refusal membership rule', () => {
  const FIXED = [
    'maker_marketable_dropped', 'taker_no_entry_ask', 'ask_at_or_through_target', 'ask_at_or_through_stop',
    'entry_window', 'booked_price_invalid', 'taker_entry_size_short', 'taker_entry_size_unknown', 'stop_distance_at_fill',
  ];

  it('every fixed literal is a member and carries a label', () => {
    for (const r of FIXED) {
      expect(isVtsBookingRefusalReason(r), r).toBe(true);
      expect(bookingRefusalLabel(r), r).not.toBe(r);
    }
    expect(Object.keys(VTS_BOOKING_REFUSAL_LABELS).sort()).toEqual([...FIXED].sort());
  });

  it('the level_rebase_ family is a member by prefix, including a reason never seen before', () => {
    expect(isVtsBookingRefusalReason('level_rebase_plan_not_long')).toBe(true);
    expect(isVtsBookingRefusalReason('level_rebase_some_future_reason')).toBe(true);
    expect(bookingRefusalLabel('level_rebase_plan_not_long')).toContain('plan_not_long');
  });

  it('CONTROL: non-booking reasons are not members (including a bare prefix and inherited object keys)', () => {
    for (const r of ['net_ev_rejected', 'conditions_not_met', 'max_open_trades', 'per_underlying_cap', 'level_rebase_', '', 'constructor', 'toString']) {
      expect(isVtsBookingRefusalReason(r), JSON.stringify(r)).toBe(false);
    }
    expect(bookingRefusalLabel('something_unknown')).toBe('something_unknown');
  });

  it('the archived gate: maker_marketable for the marketable drop, entry_ask for every other booking refusal', () => {
    expect(bookingRefusalGate('maker_marketable_dropped')).toBe('maker_marketable');
    for (const r of FIXED.filter((x) => x !== 'maker_marketable_dropped')) {
      expect(bookingRefusalGate(r as any), r).toBe('entry_ask');
    }
    expect(bookingRefusalGate('level_rebase_invalid_inputs')).toBe('entry_ask');
  });
});

// ── P3 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const CHOSEN_ID = 'vts_chosen_1';

function chosenTrade(over: Record<string, unknown> = {}): any {
  return {
    id: CHOSEN_ID, symbol: 'TEST/USD', strategy: 'test_strategy', assetClass: 'crypto_spot',
    stopLoss: 95, takeProfit: 110, dollarValue: 100, entryPrice: 100,
    costSlippageFraction: 0.001, costSpreadFraction: 0.002,
    ...over,
  };
}

/** The taker-twin path: a resting maker chosen leg whose taker arm clears the VTS floor. */
function input(over: Partial<MaybeOpenTwinInput> = {}, outcomes: Record<string, number> | undefined = {}): MaybeOpenTwinInput {
  return {
    chosenTradeId: CHOSEN_ID,
    decisionChosenMode: 'maker',
    entryFillPolicy: 'maker_preferred' as any,
    takerNetEV: 0.05,
    effectiveMode: 'maker',
    pendingMaker: true,
    feeRateMaker: 0.004,
    feeRateTaker: 0.008,
    placementTransactablePrice: 100.05,
    levelPrice: 100,
    outcomes,
    ...over,
  };
}

function deps(over: Partial<TwinDeps> = {}, chosen: any = chosenTrade()): TwinDeps & { persisted: any[] } {
  const persisted: any[] = [];
  return {
    persisted,
    getChosen: (id) => (id === CHOSEN_ID ? chosen : undefined),
    twinEnabled: () => true,
    entryWindowWorseSideFrac: () => 0.25,
    makerMaxPendingMs: () => 60_000,
    persistTwin: async (t) => { persisted.push(t); },
    openTwinCount: () => persisted.length,
    ...over,
  };
}

const terminalSum = (o: Record<string, number>) =>
  Object.entries(o).reduce((s, [k, v]) => (k === TWIN_OUTCOME_ATTEMPTED ? s : s + v), 0);

async function runOne(over: Partial<MaybeOpenTwinInput>, d: TwinDeps): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  await maybeOpenTwin(input(over, out), d);
  return out;
}

describe('P3 — every twin attempt ends in exactly one counted outcome', () => {
  const cases: { name: string; key: string; over?: Partial<MaybeOpenTwinInput>; deps?: () => TwinDeps }[] = [
    { name: 'the taker twin opens', key: 'opened' },
    { name: 'chosen leg not in the open-trade map', key: 'skip:chosen_missing', over: { chosenTradeId: 'nope' } },
    { name: 'twin switched off by its setting', key: 'disabled', deps: () => deps({ twinEnabled: () => false }) },
    { name: 'maker_only policy forbids the other arm', key: 'skip:policy_forbidden', over: { entryFillPolicy: 'maker_only' as any } },
    { name: 'chosen taker under maker_preferred', key: 'skip:policy_forbidden', over: { pendingMaker: false, decisionChosenMode: 'taker' } },
    { name: 'taker arm below the VTS floor', key: 'skip:alternate_inadmissible', over: { takerNetEV: -0.5 } },
    { name: 'chosen leg was the marketable taker fallback', key: 'skip:degenerate_fallback', over: { pendingMaker: false, decisionChosenMode: 'maker' } },
    { name: 'no usable ask for the taker twin', key: 'skip:no_entry_ask', over: { placementTransactablePrice: null } },
    { name: 'chosen leg carries no slippage', key: 'skip:chosen_leg_unpriced', deps: () => deps({}, chosenTrade({ costSlippageFraction: undefined })) },
    { name: 'ask at the target', key: 'skip:ask_at_or_through_target', over: { placementTransactablePrice: 110 } },
    { name: 'ask through the stop', key: 'skip:ask_at_or_through_stop', over: { placementTransactablePrice: 94 } },
    { name: 'ask outside the entry window', key: 'skip:entry_window', over: { placementTransactablePrice: 103 } }, // adverse 3/5 = 0.6 R > 0.25
    { name: 'booked price cannot size the trade', key: 'skip:booked_price_invalid', deps: () => deps({}, chosenTrade({ dollarValue: 0 })) },
    { name: 'twin_enabled read throws', key: 'failed:settings_unresolved', deps: () => deps({ twinEnabled: () => { throw new Error('no row'); } }) },
    { name: 'entry-window read throws', key: 'failed:settings_unresolved', deps: () => deps({ entryWindowWorseSideFrac: () => { throw new Error('no row'); } }) },
    { name: 'the insert fails', key: 'failed:other', deps: () => deps({ persistTwin: async () => { throw new Error('db down'); } }) },
    // A non-finite window from a read that did NOT throw is not a settings failure: the window itself throws.
    { name: 'entry-window value invalid (read succeeded)', key: 'failed:other', deps: () => deps({ entryWindowWorseSideFrac: () => Number.NaN }) },
  ];

  for (const c of cases) {
    it(`${c.name} → ${c.key}, and attempted = the one terminal key`, async () => {
      const d = c.deps ? c.deps() : deps();
      const out = await runOne(c.over ?? {}, d);
      expect(out).toEqual({ [TWIN_OUTCOME_ATTEMPTED]: 1, [c.key]: 1 });
      expect(terminalSum(out)).toBe(out[TWIN_OUTCOME_ATTEMPTED]);
    });
  }

  it('the opened twin is the taker twin at the ask, sized at its own price', async () => {
    const d = deps();
    await runOne({}, d);
    expect(d.persisted).toHaveLength(1);
    expect(d.persisted[0].id).toBe(`${CHOSEN_ID}_twin`);
    expect(d.persisted[0].mtTwin).toBe(true);
    expect(d.persisted[0].entryPrice).toBe(100.05);
    expect(d.persisted[0].quantity).toBeCloseTo(100 / 100.05, 12);
  });

  it('every case accumulated into one record keeps the identity', async () => {
    const out: Record<string, number> = {};
    for (const c of cases) await maybeOpenTwin(input(c.over ?? {}, out), c.deps ? c.deps() : deps());
    expect(out[TWIN_OUTCOME_ATTEMPTED]).toBe(cases.length);
    expect(terminalSum(out)).toBe(cases.length);
  });

  // C-1 (Langston): an absent record loses the count and NEVER the twin.
  it('outcomes absent: the twin still opens and nothing throws', async () => {
    const d = deps();
    await expect(maybeOpenTwin(input({}, undefined), d)).resolves.toBeUndefined();
    expect(d.persisted).toHaveLength(1);
  });

  it('concurrent attempts sharing one record lose no count', async () => {
    const out: Record<string, number> = {};
    const d = deps({ persistTwin: async () => { await new Promise((r) => setTimeout(r, 1)); } });
    await Promise.all(Array.from({ length: 25 }, () => maybeOpenTwin(input({}, out), d)));
    expect(out).toEqual({ [TWIN_OUTCOME_ATTEMPTED]: 25, opened: 25 });
  });
});

// ── P5 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('P5 — the endpoint payload is derived from the reason map', () => {
  const reasons = {
    conditions_not_met: 40, net_ev_rejected: 12, max_open_trades: 3,
    taker_no_entry_ask: 5, entry_window: 2, maker_marketable_dropped: 1, level_rebase_plan_not_long: 4,
    ask_at_or_through_stop: 0,
  };

  it('summarizes only booking refusals, drops zero rows, carries the denominator', () => {
    const s = summarizeBookingRefusals(reasons, 27);
    expect(s.byReason).toEqual({ taker_no_entry_ask: 5, entry_window: 2, maker_marketable_dropped: 1, level_rebase_plan_not_long: 4 });
    expect(s.total).toBe(12);
    expect(s.denominator).toBe(27);
  });

  it('an empty or absent map is zero refusals, not an error', () => {
    expect(summarizeBookingRefusals(undefined, 0)).toEqual({ byReason: {}, total: 0, denominator: 0 });
    expect(summarizeBookingRefusals({}, Number.NaN)).toEqual({ byReason: {}, total: 0, denominator: 0 });
  });

  it('builds both windows with labels; a window with no data is null, never zeros', () => {
    const v = buildVtsBookingVisibility(
      'rolling_24h',
      { reasons, rejected: 27, twinOutcomes: { attempted: 3, opened: 2, 'skip:no_entry_ask': 1 } },
      null,
    );
    expect(v.bookingRefusals.window).toBe('rolling_24h');
    expect(v.bookingRefusals.windowed?.total).toBe(12);
    expect(v.bookingRefusals.lastCycle).toBeNull();
    expect(v.bookingRefusals.labels.taker_no_entry_ask).toBe(bookingRefusalLabel('taker_no_entry_ask'));
    expect(v.twinOutcomes.windowed).toEqual({ attempted: 3, opened: 2, 'skip:no_entry_ask': 1 });
    expect(v.twinOutcomes.lastCycle).toBeNull();
    expect(v.twinOutcomes.labels['skip:no_entry_ask']).toBe(twinOutcomeLabel('skip:no_entry_ask'));
  });

  it('a snapshot written before the twin count existed reads as an empty record', () => {
    const v = buildVtsBookingVisibility('since_process_start', { reasons: {}, rejected: 0, twinOutcomes: undefined }, { reasons: {}, rejected: 0, twinOutcomes: undefined });
    expect(v.twinOutcomes.windowed).toEqual({});
    expect(v.twinOutcomes.lastCycle).toEqual({});
  });

  it('an unknown twin key keeps its raw name', () => {
    expect(twinOutcomeLabel('skip:some_new_reason')).toBe('skip:some_new_reason');
    expect(twinOutcomeLabel('opened')).not.toBe('opened');
  });
});

// ── P4 ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
import { addTwinOutcomes } from '../../core/trading/vts-booking-refusal.js';
import { getVTSEvalRolling24h, _setVtsEvalHistoryForTest } from '../../services/vts-runner.js';
import { makeEmptyXstockCycleCounters } from '../../asset_classes/xstock_spot/eval-cycle.js';

describe('P4 — the twin record survives both lanes\u2019 windows', () => {
  it('addTwinOutcomes: an absent record adds nothing; two merges accumulate per key', () => {
    const lt: Record<string, number> = {};
    addTwinOutcomes(lt, undefined);
    expect(lt).toEqual({});
    addTwinOutcomes(lt, { attempted: 2, opened: 1, 'skip:no_entry_ask': 1 });
    addTwinOutcomes(lt, { attempted: 1, 'failed:other': 1, bogus: Number.NaN });
    expect(lt).toEqual({ attempted: 3, opened: 1, 'skip:no_entry_ask': 1, 'failed:other': 1 });
  });

  it('xStock: every new cycle starts with its own empty twin record (C-2 initializer)', () => {
    const a = makeEmptyXstockCycleCounters();
    const b = makeEmptyXstockCycleCounters();
    expect(a.twinOutcomes).toEqual({});
    a.twinOutcomes.attempted = 1;
    expect(b.twinOutcomes).toEqual({});
  });

  it('crypto rolling 24 h: a snapshot written before the deploy merges beside one that carries the record', () => {
    const now = Date.now();
    // A full-shape snapshot (every sub-record the rolling merge walks), as the cycle writes it.
    const base = (over: Record<string, unknown>) => ({
      nullReasons: { conditionsNotMet: 0, adxGuard: 0, duplicatePosition: 0, uniqueDuplicateCombos: 0, maxOpenTrades: 0, regimeNoStrategies: 0, familyFilterMismatch: 0 },
      rejectedReasons: { netEvBelowFloor: 0 },
      byStrategy: {}, nullReasonDetail: {}, quantNullReasonDetail: {}, patternNullReasonDetail: {},
      ...(over as any),
      timestamp: now - 1000,
    } as any);
    _setVtsEvalHistoryForTest([
      base({ signalsRejected: 4 }), // old shape: no twinOutcomes
      base({ signalsRejected: 3, twinOutcomes: { attempted: 2, opened: 2 } }),
    ]);
    const r = getVTSEvalRolling24h();
    expect(r?.twinOutcomes).toEqual({ attempted: 2, opened: 2 });
    expect(r?.signalsRejected).toBe(7);
    _setVtsEvalHistoryForTest([base({ signalsRejected: 1 })]);
    expect(getVTSEvalRolling24h()?.twinOutcomes).toBeUndefined(); // no record in the window: absent, never zeros
    _setVtsEvalHistoryForTest([]);
  });
});

// ── P6 conservation (Langston A7 / BLOCKER-3) ───────────────────────────────────────────────────────────────────────
import { countVtsNullOutcome, classifyVtsNullReason } from '../../services/vts-runner.js';

const CRYPTO_BOOKING_SIX = ['maker_marketable_dropped', 'taker_no_entry_ask', 'ask_at_or_through_target', 'ask_at_or_through_stop', 'entry_window', 'booked_price_invalid'];

function emptyCounters(): any {
  return {
    quantPairsEvaluated: 0, patternPairsEvaluated: 0, quantStrategyNulls: 0, patternStrategyNulls: 0, patternNoDetection: 0,
    patternDetected: 0, signalsGenerated: 0, totalStrategyEvaluations: 0, signalsRejected: 0, quantSignalsRejected: 0,
    patternSignalsRejected: 0, pairsSkippedNoPrice: 0, pairsSkippedInsufficientOHLC: 0,
    nullReasons: { conditionsNotMet: 0, adxGuard: 0, duplicatePosition: 0, uniqueDuplicateCombos: 0, maxOpenTrades: 0, regimeNoStrategies: 0, familyFilterMismatch: 0 },
    rejectedReasons: { netEvBelowFloor: 0 }, byStrategy: {}, nullReasonDetail: {}, quantNullReasonDetail: {}, patternNullReasonDetail: {},
  };
}

describe('P6 — the conservation identity: booking refusals move from strategy nulls to post-signal rejections', () => {
  // One fixture cycle of null evaluations: true nulls, existing post-signal reasons, and every crypto booking refusal,
  // across both pools and two strategies.
  const cycle: { r: string; pool: string; k: string }[] = [
    { r: 'conditions_not_met', pool: 'quant', k: 'sA' }, { r: 'conditions_not_met', pool: 'pattern', k: 'sB' },
    { r: 'net_ev_rejected', pool: 'quant', k: 'sA' }, { r: 'max_open_trades', pool: 'pattern', k: 'sB' },
    { r: 'taker_no_entry_ask', pool: 'quant', k: 'sA' }, { r: 'taker_no_entry_ask', pool: 'pattern', k: 'sB' },
    { r: 'maker_marketable_dropped', pool: 'quant', k: 'sA' }, { r: 'ask_at_or_through_target', pool: 'quant', k: 'sB' },
    { r: 'ask_at_or_through_stop', pool: 'pattern', k: 'sA' }, { r: 'entry_window', pool: 'quant', k: 'sA' },
    { r: 'booked_price_invalid', pool: 'pattern', k: 'sB' },
  ];
  const run = (classify: (r: string) => boolean) => {
    const c = emptyCounters();
    for (const e of cycle) countVtsNullOutcome(c, { detailReason: e.r, sourcePool: e.pool, stratKey: e.k, isPostSignalRejection: classify(e.r) });
    return c;
  };
  // BEFORE = the table as it stood (no booking rows); AFTER = the live table.
  const before = run((r) => classifyVtsNullReason(r).isPostSignalRejection && !CRYPTO_BOOKING_SIX.includes(r));
  const after = run((r) => classifyVtsNullReason(r).isPostSignalRejection);
  const X = summarizeBookingRefusals(after.nullReasonDetail, after.signalsRejected).total;

  it('X is every booking refusal in the cycle', () => {
    expect(X).toBe(cycle.filter((e) => CRYPTO_BOOKING_SIX.includes(e.r)).length);
    expect(X).toBe(7);
  });

  it('the lane totals move by exactly X', () => {
    expect(after.nullReasons.conditionsNotMet - before.nullReasons.conditionsNotMet).toBe(-X);
    expect((after.quantStrategyNulls + after.patternStrategyNulls) - (before.quantStrategyNulls + before.patternStrategyNulls)).toBe(-X);
    expect(after.signalsRejected - before.signalsRejected).toBe(X);
  });

  it('the pool split: each pool\u2019s rejected rise equals its strategy-null fall', () => {
    expect(after.quantSignalsRejected - before.quantSignalsRejected).toBe(before.quantStrategyNulls - after.quantStrategyNulls);
    expect(after.patternSignalsRejected - before.patternSignalsRejected).toBe(before.patternStrategyNulls - after.patternStrategyNulls);
    expect((after.quantSignalsRejected - before.quantSignalsRejected) + (after.patternSignalsRejected - before.patternSignalsRejected)).toBe(X);
  });

  it('per strategy: nulls fall by X\u2096, preRejectionSignals and rejected rise by X\u2096, \u03A3X\u2096 = X', () => {
    let sum = 0;
    for (const k of ['sA', 'sB']) {
      const xk = cycle.filter((e) => e.k === k && CRYPTO_BOOKING_SIX.includes(e.r)).length;
      sum += xk;
      expect(after.byStrategy[k].nulls - before.byStrategy[k].nulls, k).toBe(-xk);
      expect(after.byStrategy[k].preRejectionSignals - before.byStrategy[k].preRejectionSignals, k).toBe(xk);
      expect(after.byStrategy[k].rejected - before.byStrategy[k].rejected, k).toBe(xk);
    }
    expect(sum).toBe(X);
  });

  it('the reason map is unchanged — the move is in the classification, not in what is counted', () => {
    expect(after.nullReasonDetail).toEqual(before.nullReasonDetail);
    expect(after.quantNullReasonDetail).toEqual(before.quantNullReasonDetail);
    expect(after.patternNullReasonDetail).toEqual(before.patternNullReasonDetail);
  });

  it('CONTROL: the Net-EV-only count does not move (it is not the post-signal total)', () => {
    expect(after.rejectedReasons.netEvBelowFloor).toBe(before.rejectedReasons.netEvBelowFloor);
    expect(after.rejectedReasons.netEvBelowFloor).toBe(1);
  });
});
