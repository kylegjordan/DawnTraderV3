/**
 * B-SIZING-DEC-RESTORE increment 2d — Langston Step-4 FINDING-3: how the VTS counts and archives a null reason.
 * A post-signal rejection (the strategy produced a signal; a later gate refused it) is counted as `rejected` and archived
 * under that gate's stage; everything else is a true strategy null. The per-underlying cap's three refusals were counted
 * as strategy nulls, so a config outage read as "the strategy found nothing" in the population `#1070` reads.
 * These are BEHAVIOUR tests: they call the one function the VTS loop calls (classifyVtsNullReason).
 */
import { describe, it, expect } from 'vitest';
import { classifyVtsNullReason } from '../../services/vts-runner.js';

describe('classifyVtsNullReason — one table for the counter and the archived stage', () => {
  // MUTATION: remove any of the three cap rows from VTS_POST_SIGNAL_STAGE and its case fails.
  it('all three per-underlying-cap refusals are post-signal rejections at the capacity (tcl) stage', () => {
    for (const r of ['per_underlying_cap', 'per_underlying_cap_unavailable_config_missing', 'per_underlying_cap_unavailable_lookup_failed']) {
      expect(classifyVtsNullReason(r), r).toEqual({ isPostSignalRejection: true, stage: 'tcl', gate: 'tcl' });
    }
  });

  it('CONTROL: the three reasons the table always held keep their stage (no behaviour change)', () => {
    expect(classifyVtsNullReason('net_ev_rejected')).toEqual({ isPostSignalRejection: true, stage: 'sqe', gate: 'sqe' });
    expect(classifyVtsNullReason('duplicate_position')).toEqual({ isPostSignalRejection: true, stage: 'tcl', gate: 'tcl' });
    expect(classifyVtsNullReason('max_open_trades')).toEqual({ isPostSignalRejection: true, stage: 'tcl', gate: 'tcl' });
  });

  // B-VTS-BOOKING-REFUSAL-VISIBILITY (#1130) P2: the six crypto booking refusals are post-signal rejections at the
  // capacity (tcl) stage, gated maker_marketable | entry_ask. MUTATION: drop one from VTS_CRYPTO_BOOKING_REFUSALS and
  // its case reads as a strategy null.
  it('the six crypto booking refusals are post-signal rejections at tcl, gated maker_marketable or entry_ask', () => {
    expect(classifyVtsNullReason('maker_marketable_dropped')).toEqual({ isPostSignalRejection: true, stage: 'tcl', gate: 'maker_marketable' });
    for (const r of ['taker_no_entry_ask', 'ask_at_or_through_target', 'ask_at_or_through_stop', 'entry_window', 'booked_price_invalid']) {
      expect(classifyVtsNullReason(r), r).toEqual({ isPostSignalRejection: true, stage: 'tcl', gate: 'entry_ask' });
    }
  });

  // Langston A8: no booking refusal may reach the 'sqe' stage — refusal-outcome-resolver.ts reads 'sqe' rows and would
  // pick up a VTS booking row carrying a signalId.
  it('no booking refusal maps to the sqe stage', () => {
    for (const r of ['maker_marketable_dropped', 'taker_no_entry_ask', 'ask_at_or_through_target', 'ask_at_or_through_stop', 'entry_window', 'booked_price_invalid']) {
      expect(classifyVtsNullReason(r).stage, r).not.toBe('sqe');
    }
  });

  it('a true strategy null stays a strategy null — including an inherited object key', () => {
    for (const r of ['conditions_not_met', '', 'constructor', 'toString']) {
      expect(classifyVtsNullReason(r), JSON.stringify(r)).toEqual({ isPostSignalRejection: false, stage: 'strategy_internal', gate: 'strategy_internal' });
    }
  });
});
