/**
 * B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) P7 / OBJ-4 — what the Ready to Buy table shows in its "Ask · age" cell.
 *
 * The ask is the one the paper entry decision compares (System Manual §18.0.1: a buy fills against the ask), read by the
 * RTB refresh's price check and stored on the row by that refresh alone (`last_priced_ask`, `last_priced_ask_observed_at`,
 * priced arm of the per-pass UPDATE). This function is the ONE place the three display states are decided; the client
 * renders its output and re-decides nothing.
 *
 * The rule is total over the states a row can be in (pre-audit r0.3a §6, Langston `1586554795630661736`):
 *   passes  ask     state
 *   0       NULL    not_yet_priced  — inserted, not yet through a priced refresh pass (and every row older than P7)
 *   0       set     priced          — the ask, aged from when the VENUE observed it
 *   > 0     either  unpriced        — the latest pass held no usable ask; a stored ask is from an earlier pass, so no
 *                                     number is shown. The guarantee is the per-pass RESET: a priced pass writes
 *                                     passes = 0 in the same statement that writes the ask (`ready_to_buy_service.ts`).
 * `venueQuiet` uses the same rule the Open Trades rows use: a shown price older than `VENUE_QUIET_MS`, which the caller
 * passes in (the constant lives in `live-pricing-adapter.ts`; taking it as an argument keeps this module free of that import).
 */

export type RtbAskState = 'priced' | 'not_yet_priced' | 'unpriced';

/**
 * Where a shown ask comes from (Langston P7 condition `1586576136584826891`: name the source, and the fence names it).
 * ONE source: the RTB refresh's retirement-ask read at its last priced pass (`readRetirementAsk` → `usableAsk`), stored
 * by that refresh. Those reads are venue reads by construction (crypto `selectCryptoTouch`, xStock
 * `getLatestEquityTick`), so venue quiet here is the age term alone — the source term of the removed
 * `isPriceVenueQuiet` is entailed. It is NOT a price-cache peek and NOT an age derived from `last_priced_at` (pass age).
 */
export const RTB_ASK_SOURCE = 'rtb_refresh_retirement_ask' as const;

/** Why a row shows no ask — stated in the cell rather than left blank (the Open Trades precedent, same batch). */
export type RtbAskReason = 'no_priced_pass_yet' | 'latest_passes_unpriced';

export interface RtbAskDisplay {
  state: RtbAskState;
  /** Present only when `state === 'priced'`. */
  ask: number | null;
  /** Milliseconds since the venue observed the ask; present only when `state === 'priced'`. */
  ageMs: number | null;
  unpricedPasses: number;
  venueQuiet: boolean;
  /** `RTB_ASK_SOURCE` when an ask is shown, else null. */
  source: typeof RTB_ASK_SOURCE | null;
  /** Why no ask is shown; null when one is. */
  reason: RtbAskReason | null;
}

const toFinite = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

const toMs = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  const ms = v instanceof Date ? v.getTime() : new Date(String(v)).getTime();
  return Number.isFinite(ms) ? ms : null;
};

export function rtbAskDisplay(row: {
  lastPricedAsk: unknown;
  lastPricedAskObservedAt: unknown;
  consecutiveUnpricedPasses: unknown;
}, nowMs: number, venueQuietMs: number): RtbAskDisplay {
  const passes = Math.max(0, Math.trunc(toFinite(row.consecutiveUnpricedPasses) ?? 0));
  if (passes > 0) return { state: 'unpriced', ask: null, ageMs: null, unpricedPasses: passes, venueQuiet: false, source: null, reason: 'latest_passes_unpriced' };
  const ask = toFinite(row.lastPricedAsk);
  const observedAtMs = toMs(row.lastPricedAskObservedAt);
  // An ask without its observation instant cannot be aged (§18.0.2: a price is shown with its age or not at all). The
  // write sets both or neither, so this arm is reached only by a row from before P7 or a corrupt row.
  if (ask === null || ask <= 0 || observedAtMs === null) return { state: 'not_yet_priced', ask: null, ageMs: null, unpricedPasses: 0, venueQuiet: false, source: null, reason: 'no_priced_pass_yet' };
  const ageMs = Math.max(0, nowMs - observedAtMs);
  return { state: 'priced', ask, ageMs, unpricedPasses: 0, venueQuiet: ageMs > venueQuietMs, source: RTB_ASK_SOURCE, reason: null };
}
