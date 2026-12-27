/**
 * `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130, sprint row 3b) P1 — THE VTS ENTRY-BOOKING REFUSAL REASONS, one list for both
 * lanes.
 *
 * A booking refusal is a POST-SIGNAL rejection: the strategy produced a signal, the evaluation passed, and the booking
 * itself was refused (no usable ask, an ask through the trade's own stop or target, the entry window, a level re-base the
 * fill cannot carry, a stop too close at the fill, or a price that cannot size a trade). Batch 38's three-layer taxonomy
 * (Setup Nulls / Routing / Post-Signal Rejections) files these as post-signal rejections, never as setup nulls.
 *
 * Producers (the union below is coupled to their literals; the fence test reads each producer):
 *   - crypto `generatePhase10Signal` (`vts-runner.ts`), five sites, six literals: `maker_marketable_dropped`,
 *     `taker_no_entry_ask`, `refuseTakerBooking`'s two (`entry-booking.ts`), `entryWindowRefusalAt`'s one
 *     (`entry-window.ts`), `booked_price_invalid`;
 *   - xStock `evaluateXstockPairForVTS` (`eval-cycle.ts`): the inline marketable drop plus `_xRefuseBooking`'s callers,
 *     which add `taker_entry_size_short`, `taker_entry_size_unknown`, `stop_distance_at_fill` and the open-ended
 *     `level_rebase_<reason>` family (prefix shared with the active engine, `promotion-outcome-class.ts`).
 *
 * Pure: no I/O.
 */
import { LEVEL_REBASE_REASON_PREFIX } from '../../services/promotion-outcome-class.js';
import type { TakerBookingRefusal } from './entry-booking.js';
import type { EntryWindowRefusal } from './entry-window.js';
import type { TwinPlan } from './pending-maker-logic.js';
import type { BookingRefusalSummary, VtsBookingVisibility, VtsBookingVisibilityWindow } from '../../../shared/vts-booking-visibility.js';
export type { BookingRefusalSummary, VtsBookingVisibility, VtsBookingVisibilityWindow };

/** The fixed booking-refusal literals. */
export type VtsBookingRefusalFixed =
  | 'maker_marketable_dropped'
  | 'taker_no_entry_ask'
  | TakerBookingRefusal
  | EntryWindowRefusal
  | 'booked_price_invalid'
  | 'taker_entry_size_short'
  | 'taker_entry_size_unknown'
  | 'stop_distance_at_fill';

/** Every booking-refusal reason: the fixed literals plus the `level_rebase_` family (its tail is level-rebase.ts's reason). */
export type VtsBookingRefusalReason = VtsBookingRefusalFixed | `${typeof LEVEL_REBASE_REASON_PREFIX}${string}`;

/** Plain-language label per fixed literal (the Filter Diagnostics Booking refusals section). `satisfies` makes a literal
 *  added to the union without a label a compile error. */
export const VTS_BOOKING_REFUSAL_LABELS = {
  maker_marketable_dropped: 'Maker limit already marketable, taker fallback not allowed',
  taker_no_entry_ask: 'Taker entry with no usable ask',
  ask_at_or_through_target: 'Ask at or through the target',
  ask_at_or_through_stop: 'Ask at or through the stop',
  entry_window: 'Outside the entry window (worse side)',
  booked_price_invalid: 'Booked price cannot size a trade',
  taker_entry_size_short: 'Ask shows less size than our order',
  taker_entry_size_unknown: 'Ask size unknown',
  stop_distance_at_fill: 'Stop too close at the fill',
} as const satisfies Record<VtsBookingRefusalFixed, string>;

/** P1 — compile-time proof the union is CLOSED (not widened to `string`), so a refusal funnel typed to it rejects a reason
 *  outside it. The test files are outside tsc's program (`tsconfig.json` excludes `*.test.ts`), so this lives here. */
const _vtsBookingUnionIsClosed: string extends VtsBookingRefusalReason ? never : true = true;
void _vtsBookingUnionIsClosed;

/** Label for the `level_rebase_` family (the tail is shown beside it). */
export const VTS_BOOKING_REFUSAL_REBASE_LABEL = 'Level re-base refused at the fill';

const FIXED: ReadonlySet<string> = new Set(Object.keys(VTS_BOOKING_REFUSAL_LABELS));

/** True for a booking-refusal reason, including any `level_rebase_` reason not seen before. */
export function isVtsBookingRefusalReason(reason: string): reason is VtsBookingRefusalReason {
  return FIXED.has(reason) || (reason.startsWith(LEVEL_REBASE_REASON_PREFIX) && reason.length > LEVEL_REBASE_REASON_PREFIX.length);
}

/** The archived gate label, by reason — the xStock lane's labels (`eval-cycle.ts`), so both lanes group alike. */
export function bookingRefusalGate(reason: VtsBookingRefusalReason): 'maker_marketable' | 'entry_ask' {
  return reason === 'maker_marketable_dropped' ? 'maker_marketable' : 'entry_ask';
}

/** The label for any booking-refusal key; an unknown key shows under its raw name. */
export function bookingRefusalLabel(reason: string): string {
  if (Object.prototype.hasOwnProperty.call(VTS_BOOKING_REFUSAL_LABELS, reason)) {
    return VTS_BOOKING_REFUSAL_LABELS[reason as VtsBookingRefusalFixed];
  }
  if (reason.startsWith(LEVEL_REBASE_REASON_PREFIX)) {
    return `${VTS_BOOKING_REFUSAL_REBASE_LABEL} (${reason.slice(LEVEL_REBASE_REASON_PREFIX.length)})`;
  }
  return reason;
}


/** P4 — add one twin-outcome record into an accumulator, per key. The ONE merge both lanes use (the crypto rolling 24 h
 *  window and the xStock lifetime). A record written before #1130 is absent and adds nothing; a non-finite value is skipped. */
export function addTwinOutcomes(into: Record<string, number>, from: Record<string, number> | null | undefined): Record<string, number> {
  for (const [k, v] of Object.entries(from ?? {})) {
    const n = Number(v);
    if (Number.isFinite(n)) into[k] = (into[k] ?? 0) + n;
  }
  return into;
}

/** P5 — the booking refusals DERIVED from a lane's merged reason map. No second counter. */
export function summarizeBookingRefusals(reasonCounts: Record<string, number> | null | undefined, denominator: number): BookingRefusalSummary {
  const byReason: Record<string, number> = {};
  let total = 0;
  for (const [k, v] of Object.entries(reasonCounts ?? {})) {
    if (!isVtsBookingRefusalReason(k)) continue;
    const n = Number(v);
    if (!Number.isFinite(n) || n <= 0) continue;
    byReason[k] = n;
    total += n;
  }
  return { byReason, total, denominator: Number.isFinite(denominator) ? denominator : 0 };
}


export interface VtsBookingWindowInput {
  /** The lane's merged reason map (crypto `nullReasonDetail`, xStock `nullReasonAggregate`). */
  reasons: Record<string, number> | null | undefined;
  /** The lane's post-signal rejected count over the same window (the refusals' denominator). */
  rejected: number | null | undefined;
  /** The lane's twin outcome record over the same window (absent on snapshots written before #1130). */
  twinOutcomes: Record<string, number> | null | undefined;
}

/** P6 — the plain-language label for a twin outcome key; an unknown key shows under its raw name. The panel cannot import
 *  server code, so labels travel in the endpoint payload (one source, here). */
/** Step-4 finding 2 (Langston): the twin key space, closed at compile time like the refusal labels. `planTwin`'s skip
 *  union lives in a module this batch does not own, so a reason added there without a label here is a compile error,
 *  not a raw key on the panel. `twin_disabled` is counted as `disabled`. */
type PlanTwinSkipReason = Extract<TwinPlan, { kind: 'skip' }>['reason'];
export type TwinOutcomeKey =
  | 'attempted'
  | 'opened'
  | 'disabled'
  | 'skip:chosen_missing'
  | `skip:${Exclude<PlanTwinSkipReason, 'twin_disabled'>}`
  | `skip:${TakerBookingRefusal}`
  | `skip:${EntryWindowRefusal}`
  | 'skip:booked_price_invalid'
  | 'failed:settings_unresolved'
  | 'failed:other';
const TWIN_OUTCOME_LABELS = {
  attempted: 'Twin attempts',
  opened: 'Twin opened',
  disabled: 'Twin switched off (setting)',
  'skip:chosen_missing': 'Skipped: chosen trade not found',
  'skip:policy_forbidden': 'Skipped: fill policy forbids the other arm',
  'skip:alternate_inadmissible': 'Skipped: other arm below the EV floor',
  'skip:marketable_maker': 'Skipped: maker twin would be marketable',
  'skip:degenerate_fallback': 'Skipped: chosen leg was the taker fallback',
  'skip:no_entry_ask': 'Skipped: no usable ask for the taker twin',
  'skip:chosen_leg_unpriced': 'Skipped: chosen leg carries no cost',
  'skip:ask_at_or_through_target': 'Skipped: ask at or through the target',
  'skip:ask_at_or_through_stop': 'Skipped: ask at or through the stop',
  'skip:entry_window': 'Skipped: outside the entry window',
  'skip:booked_price_invalid': 'Skipped: booked price cannot size a trade',
  'failed:settings_unresolved': 'Failed: a setting could not be read',
  'failed:other': 'Failed: other error',
} as const satisfies Record<TwinOutcomeKey, string>;
export function twinOutcomeLabel(key: string): string {
  return Object.prototype.hasOwnProperty.call(TWIN_OUTCOME_LABELS, key) ? TWIN_OUTCOME_LABELS[key as TwinOutcomeKey] : key;
}


/** P5 — the endpoint payload, built the same way for both lanes. `null` = that window has no data (no cycle yet). */
export function buildVtsBookingVisibility(
  window: VtsBookingVisibilityWindow,
  windowed: VtsBookingWindowInput | null,
  lastCycle: VtsBookingWindowInput | null,
): VtsBookingVisibility {
  const summary = (w: VtsBookingWindowInput | null) => (w ? summarizeBookingRefusals(w.reasons, Number(w.rejected ?? 0)) : null);
  const twins = (w: VtsBookingWindowInput | null): Record<string, number> | null => {
    if (!w) return null;
    const outc: Record<string, number> = {};
    for (const [k, v] of Object.entries(w.twinOutcomes ?? {})) {
      const n = Number(v);
      if (Number.isFinite(n)) outc[k] = n;
    }
    return outc;
  };
  const br = { windowed: summary(windowed), lastCycle: summary(lastCycle) };
  const tw = { windowed: twins(windowed), lastCycle: twins(lastCycle) };
  const brLabels: Record<string, string> = {};
  for (const k of [...Object.keys(br.windowed?.byReason ?? {}), ...Object.keys(br.lastCycle?.byReason ?? {})]) brLabels[k] = bookingRefusalLabel(k);
  const twLabels: Record<string, string> = {};
  for (const k of [...Object.keys(tw.windowed ?? {}), ...Object.keys(tw.lastCycle ?? {})]) twLabels[k] = twinOutcomeLabel(k);
  return {
    bookingRefusals: { window, labels: brLabels, ...br },
    twinOutcomes: { window, labels: twLabels, ...tw },
  };
}
