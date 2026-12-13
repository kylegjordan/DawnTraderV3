/**
 * B-XSTOCK-FEED-SANITY (`#943`, closes `#567`) — THE BOOK-STATE PREDICATE. PURE. NO DB, NO CLOCK.
 *
 * WHAT IT DECIDES. Given the CURRENT xStock quote (bid / ask / last as the venue sent them) and the
 * pair's OWN recent two-sided history, is this quote a book we may act on (`two_sided`), a HOLLOW
 * book (`hollow` — one side has fallen away from where the book was while the other side and the
 * last trade have not moved), or undecidable (`unknown` — no comparator yet)?
 *
 * WHY IT EXISTS. The exit path reads a MIDPOINT (`equity-spot-archiver.ts` `markKindOf` → (bid+ask)/2)
 * and compares it to the stop and the target. At Kraken's session handoffs (8:15 PM / 4:15 PM /
 * 4:00 AM ET) the whole book re-quotes inside a second and the BID side collapses while the ask
 * and the last trade stand still; the mid follows the bid down, the stop fires, and the position is
 * closed on a price nobody traded at. The freshness ceiling (`mark-staleness.ts`, `#548`) governs
 * how OLD a mark may be and, by its own design note, never whether its VALUE is plausible — that
 * gap is `#567`, and this predicate is its fix. Measured shapes behind every branch below are in
 * `B_XSTOCK_FEED_SANITY_PRE_AUDIT.md` §A.9 / §A.11 (the 21 rows carrying `exit_decision_price`).
 *
 * WHY SYMMETRIC. The damage rows show BOTH arms: stop-outs on a collapsed bid (NOW, TGT, BABA,
 * SPGI) and target-hits on a spiked ask (MOH decided at 281.0 and filled at 219.8; WEN; DE). A
 * target hit on a hollow ask is the same defect on the other side of the book.
 *
 * WHY RELATIVE. §16.1's absolute pair (spread > 20 % AND bid ≤ 0.90 × prior mid) was tuned on the
 * all-name STATE census and misses the closes: the archived handoff frames on HELD names sit at
 * 8–20 % spreads with bid/prior 0.87–0.99. A departure is therefore measured against the pair's
 * OWN trailing two-sided spread (× `single_side_departure_k_rel`, floored at
 * `single_side_departure_floor_pct`), so a name that normally quotes 0.1 % wide trips on a 1 %
 * departure and a name that normally quotes 3 % wide does not.
 *
 * ⛔ THE FAIL DIRECTION (scope §17.1 constraints 1 + 7): a HOLLOW verdict may WITHHOLD a decision. For the
 * reference-RELATIVE reasons the CALLER bounds the withholding with `hollow_skip_cap` and then YIELDS. ⚠️ EXCEPT
 * `spread_blown` (row 2 objective 6, Kyle 2026-10-16): it is judged absolutely, so a yield cannot release it — the hold on
 * a book wider than `ri_abs_spread_ceiling_pct` is INTENTIONALLY INDEFINITE and ends only when the book narrows (its cost
 * is measured by `spreadBlownStopHeldMs` in `server/services/exit-refusal-tally.ts`). Nothing in this file closes,
 * re-prices, widens or narrows a stop. It answers one question about one quote.
 *
 * ⛔ CANDIDATE (ii) — THE FEED-HEALTH READ — IS GATE-ONLY AND INERT BY KNOB. It reads how many of
 * the OTHER books on the SAME feed stubbed at the same instant (publisher health, not a comparator
 * price — Langston's ruling 2026-09-02 23:31Z, Kyle may overturn). Fences: F1 it never enters a
 * money expression (it is a reason string here and nothing else); F2 the denominator is measured
 * at the reading instant and carried in `inputs`; F3 a cohort below `feed_cohort_floor` makes the
 * read INERT (reason `feed_read_inert`), never actionable-by-emptiness; F4 it is INERT by knob
 * (`feed_read_enabled = 0`) until its fraction is re-measured on the guard's own telemetry.
 *
 * ★ THE FOURTEEN KNOB NAMES BELOW ARE THE ONE LIST (the thirteenth, `ri_abs_spread_ceiling_pct`, is row 2 increment A's
 * ring-independent release, 2026-10-10; the fourteenth, `spread_blown_enabled`, is row 2 objective 6's switch, ON by
 * Kyle's direction 2026-10-16). The seed migration, the config resolver
 * (`book-state-config.ts`) and the boot assertion (`b72-warmup.ts`) all read THIS array, so the
 * three cannot drift (`#641`; Langston Step-2 condition C2). Adding a knob = adding it here.
 */

export const BOOK_STATE_MODULE = 'book_state' as const;

/** Exactly fourteen. The boot assertion asserts the count, so a thirteenth or a fifteenth refuses. */
export const BOOK_STATE_KNOBS = [
  'enabled',
  'single_side_departure_k_rel',
  'single_side_departure_floor_pct',
  'other_side_hold_pct',
  'last_hold_pct',
  'trailing_spread_window_snaps',
  'feed_read_enabled',
  'feed_stub_fraction_f',
  'feed_stub_window_ms',
  'feed_cohort_floor',
  'hollow_skip_cap',
  'own_mark_deviation_d_pct',
  // B-XSTOCK-BID-TRIGGER-RELAND increment A, P1 (objective 1b): the ring-independent release's ABSOLUTE spread
  // ceiling, in percent. No code default (rule 15): a missing row refuses boot like the other twelve.
  'ri_abs_spread_ceiling_pct',
  // Row 2 objective 6 (Kyle 2026-10-16: "turn it on, then review and observe"): the ABSOLUTE `spread_blown` arm's switch.
  // 1 = on. No code default (rule 15): a missing row refuses boot like the others.
  'spread_blown_enabled',
] as const;
export type BookStateKnob = (typeof BOOK_STATE_KNOBS)[number];

/** Pre-registered seed values (audit §A.9, registered BEFORE any code; a change is a
 *  PREVIOUSLY/NOW line in the completion report, never a tune on the observation window). */
export const BOOK_STATE_SEED: Readonly<Record<BookStateKnob, number>> = {
  enabled: 1,
  single_side_departure_k_rel: 3,
  single_side_departure_floor_pct: 1.0,
  other_side_hold_pct: 0.5,
  last_hold_pct: 0.5,
  trailing_spread_window_snaps: 20,
  feed_read_enabled: 0,
  feed_stub_fraction_f: 0.10,
  feed_stub_window_ms: 90_000,
  feed_cohort_floor: 50,
  hollow_skip_cap: 60,
  own_mark_deviation_d_pct: 5,
  // Langston gate 1 r2 (2026-10-10): 1% stands. Above the regular-session p99 of all eight stranding symbols (max HUT
  // 0.8336%), below every blown seed (seedImplausible median 5.53%). A change is a DB write, recorded PREVIOUSLY/NOW.
  // ⛔ FORWARD DEPENDENCY (row 2 C-P5, 2026-11-16): since the paper exit pause at the venue's session changes was retired,
  // this ceiling + `spread_blown_enabled` are the ONLY upstream hold on a blown handoff book. RAISING it, switching
  // `spread_blown` off, or adding a yield path that releases `spread_blown` RE-OPENS the venue-pause question (progress
  // report §3g, RUNNING_ISSUES #943, System Manual §3.5.1).
  ri_abs_spread_ceiling_pct: 1.0,
  // Row 2 objective 6: ON. Design `Langston Design Asks/B-XSTOCK-BID-TRIGGER-RELAND_spread-blown-arming_r1.md` r1-r2.
  spread_blown_enabled: 1,
};

export interface BookStateConfig {
  enabled: boolean;
  /** Departure threshold = max(kRel × trailing median two-sided spread, floorPct/100). */
  kRel: number;
  floorPct: number;
  /** The OTHER side must have held within this % of its prior for the departure to read hollow. */
  otherSideHoldPct: number;
  /** `last` must have held within this % of its prior (vacuous when either is absent). */
  lastHoldPct: number;
  trailingSpreadWindowSnaps: number;
  feedReadEnabled: boolean;
  feedStubFractionF: number;
  feedStubWindowMs: number;
  feedCohortFloor: number;
  hollowSkipCap: number;
  ownMarkDeviationDPct: number;
  /**
   * B-XSTOCK-BID-TRIGGER-RELAND increment A, P1 — the ONE governed absolute spread ceiling, PERCENT of mid
   * (`ri_abs_spread_ceiling_pct`). Read by the tracker's ring-independent release on a `seedImplausible` chain AND, since
   * row 2 objective 6, by `assessBookState`'s `spread_blown` arm (Coltrane r1a: one ceiling, never two).
   */
  riAbsSpreadCeilingPct: number;
  /**
   * The `spread_blown` arm — the FOURTEENTH knob (`spread_blown_enabled`, seeded ON by row 2 objective 6, Kyle 2026-10-16;
   * `0` turns it off without a revert). Built `false` as a code constant in `3n.q7` increment 2. Required (not optional),
   * but ⛔ tsc does NOT list every config literal: `tsconfig.json` covers `server/`, `shared/` and `client/src` only and
   * excludes test files, so `scripts/` and the tests are invisible to it (Langston inc-2 Step-4 BLOCKER-2). The literal
   * census is a repo-wide grep for `ownMarkDeviationDPct` (a field every literal carries): the resolver, three tests, and
   * `scripts/xstock-hollow-recut.ts` — the historical hollow-recut labeller, which must cut labels under the predicate
   * production runs. Re-run that census whenever a field is added.
   */
  spreadBlownEnabled: boolean;
}

export interface BookStateInput {
  /** The current quote as the venue sent it — `null` where the side was absent in the frame. */
  bid: number | null;
  ask: number | null;
  last: number | null;
  /** The pair's own comparator: the last frame ACCEPTED as the reference — a `two_sided` verdict,
 *  or the symbol's FIRST frame, which can only read `unknown`/`no_comparator`. Never a hollow
 *  frame, and never a crossed one (the writer refuses both). */
  priorTwoSidedMid: number | null;
  priorBid: number | null;
  priorAsk: number | null;
  priorLast: number | null;
  /** Median of the pair's recent two-sided spreads, as a FRACTION of mid (null until warm). */
  trailingMedianSpreadFrac: number | null;
  /** Candidate (ii), measured at the reading instant by the caller: fraction of the feed's
   *  cohort that stubbed inside the window, and the cohort size it was measured over. */
  feedStubFraction?: number | null;
  feedCohortN?: number | null;
}

export type BookState = 'two_sided' | 'hollow' | 'unknown';

/** Row 2 objective 6 — the hollow reasons that are judged AGAINST A REFERENCE (the comparator's prior sides or mid). The
 *  entry seam drops ONLY these when it has no usable reference; every other hollow reason (`absent_bid`, `absent_ask`,
 *  `spread_blown`, `feed_burst`) needs no reference and refuses entry. A WHITELIST, so a new reference-free reason refuses
 *  by default — a fence test pins the set against the predicate's own `reasons.push` list. */
export const BOOK_STATE_REFERENCE_RELATIVE_REASONS: ReadonlySet<string> = new Set(['bid_collapsed', 'ask_spiked', 'mark_deviation']);

/** Row 2 objective 6, Step 4 (Coltrane send-back 1): the hollow CAUSE is the TERMINAL reason — the one the predicate returned
 *  on. Earlier entries can be non-terminal telemetry (`feed_read_unavailable`, `feed_read_inert`, `feed_quiet` precede a
 *  terminal `mark_deviation`), so testing EVERY entry refused entry on `['feed_quiet','mark_deviation']` with no usable
 *  reference. True only when the terminal reason is reference-relative; an empty list or any other terminal reason
 *  (including a new one) is false — fail-closed, the entry seam refuses. */
export function hollowCauseIsReferenceRelative(reasons: readonly string[]): boolean {
  return reasons.length > 0 && BOOK_STATE_REFERENCE_RELATIVE_REASONS.has(reasons[reasons.length - 1]);
}

interface BookStateResultBase {
  /** Every reason that fired, in evaluation order; a `two_sided` verdict carries the checks
   *  that passed. Reasons are the telemetry (scope constraint 4) and never a number. */
  reasons: string[];
  /** The numbers the verdict was taken on — logged on every acted-on tick, so Step 7/8 can
   *  recompute the verdict from the row rather than trust it. */
  inputs: {
    bid: number | null; ask: number | null; last: number | null;
    priorMid: number | null; priorBid: number | null; priorAsk: number | null; priorLast: number | null;
    departureThresholdFrac: number | null;
    bidDepartureFrac: number | null; askDepartureFrac: number | null; midDepartureFrac: number | null;
    spreadFrac: number | null; trailingMedianSpreadFrac: number | null;
    feedStubFraction: number | null; feedCohortN: number | null;
  };
}

/** B-OPEN-REFUSAL-DURABLE-ROW P4 (#1083): `decisive` is, on a `hollow` verdict, the token that DECIDED it, the one pushed
 *  immediately before the hollow return; `null` on every other verdict. Explicit because `reasons` can carry feed telemetry
 *  (`feed_read_unavailable`, `feed_read_inert`, `feed_quiet`) ahead of the deciding token, so array position is not the
 *  contract the record keys on. The union makes it non-null on `hollow` BY TYPE, so a reader narrowing on
 *  `state === 'hollow'` needs no fallback. The open-refusal row's `stage_kind` (`hollow_book:<decisive>`) reads it.
 *  Records-only: no gate reads it. */
export type BookStateResult = BookStateResultBase & (
  | { state: 'hollow'; decisive: string }
  | { state: Exclude<BookState, 'hollow'>; decisive: null }
);

const fin = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);
const pos = (v: number | null | undefined): v is number => fin(v) && v > 0;

/** Median of a numeric array; null on empty. Exported so the tracker and the tests share it. */
export function medianOf(values: readonly number[]): number | null {
  const s = values.filter(fin).slice().sort((a, b) => a - b);
  if (s.length === 0) return null;
  const h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}

/**
 * The predicate. Branch order is the design: absent bid → single-side departure (both arms) →
 * feed-health (gate-only, inert by knob) → own-mark deviation → two_sided.
 */
export function assessBookState(input: BookStateInput, cfg: BookStateConfig): BookStateResult {
  const reasons: string[] = [];
  const bid = fin(input.bid) ? input.bid : null;
  const ask = fin(input.ask) ? input.ask : null;
  const last = fin(input.last) ? input.last : null;
  const priorMid = pos(input.priorTwoSidedMid) ? input.priorTwoSidedMid : null;
  const priorBid = pos(input.priorBid) ? input.priorBid : null;
  const priorAsk = pos(input.priorAsk) ? input.priorAsk : null;
  const priorLast = pos(input.priorLast) ? input.priorLast : null;
  const trailing = pos(input.trailingMedianSpreadFrac) ? input.trailingMedianSpreadFrac : null;
  const feedStub = fin(input.feedStubFraction) ? input.feedStubFraction : null;
  const feedN = fin(input.feedCohortN) ? input.feedCohortN : null;

  const twoSidedNow = pos(bid) && pos(ask) && ask >= bid;
  const midNow = twoSidedNow ? (bid + ask) / 2 : null;
  const spreadFrac = twoSidedNow && midNow! > 0 ? (ask - bid) / midNow! : null;

  const inputs: BookStateResult['inputs'] = {
    bid, ask, last, priorMid, priorBid, priorAsk, priorLast,
    departureThresholdFrac: null, bidDepartureFrac: null, askDepartureFrac: null, midDepartureFrac: null,
    spreadFrac, trailingMedianSpreadFrac: trailing, feedStubFraction: feedStub, feedCohortN: feedN,
  };

  // (0) ABSENT / ZERO BID — HOLLOW BY DEFINITION (scope §17.1 P-B). Never fall through to `last`:
  // the archiver's `markKindOf` would have served a `last` that has not moved since the close, and
  // that is exactly the mark this guard exists to refuse.
  if (!pos(bid)) {
    reasons.push('absent_bid');
    return { state: 'hollow', reasons, inputs, decisive: 'absent_bid' };
  }
  if (!pos(ask)) {
    // One-sided on the ASK side: nothing to sell into is not a hollow BID, but it is not a two-sided
    // book either. The exit path cannot take a stop/target decision on a bid alone.
    reasons.push('absent_ask');
    return { state: 'hollow', reasons, inputs, decisive: 'absent_ask' };
  }

  // (0-b) Row 2 objective 6 — THE SPREAD ITSELF HAS BLOWN OUT, judged ABSOLUTELY and BEFORE any comparator is consulted.
  // Kyle 2026-10-16 directed it ON as a live function. The ceiling is the ONE governed absolute ceiling the ring-independent
  // release already uses as "plausible" (`ri_abs_spread_ceiling_pct`, 1.0%; Coltrane r1a: one ceiling, never two).
  // ⛔ WHY HERE AND NOT AFTER THE COMPARATOR (the arm it replaces sat after `no_comparator` on the chain's TRAILING
  // threshold): a hollow YIELD clears the comparator every `hollow_skip_cap` ticks, the next seed is taken ON the wide book,
  // and a comparator-relative test then reads it as normal and releases the exit — PCAR/USD 2026-10-13: YIELD 00:19:42Z →
  // EXIT_RELEASED 00:19:47Z, sold at the bid 7.2% under entry on a 12.3% book. An absolute test does not care what the
  // comparator is, so no re-seed can release a book wider than the ceiling. The evidence that holding is right: of 13
  // overnight stop exits on a >= 3% book outside the transition pause since 09-19, the 12 with a next-open read ALL
  // opened back above the stop (script `scripts/analysis/xstock-wide-book-stop-vs-next-open.py`).
  if (cfg.spreadBlownEnabled && spreadFrac !== null && spreadFrac > cfg.riAbsSpreadCeilingPct / 100) {
    reasons.push('spread_blown');
    return { state: 'hollow', reasons, inputs, decisive: 'spread_blown' };
  }

  // No comparator yet (first frames after boot, or a symbol never seen two-sided): undecidable.
  // The caller treats `unknown` as ACTIONABLE (there is nothing to withhold on) and LABELS it.
  if (priorMid === null || priorBid === null || priorAsk === null) {
    reasons.push('no_comparator');
    return { state: 'unknown', reasons, inputs, decisive: null };
  }

  // (i) SINGLE-SIDE DEPARTURE, SYMMETRIC AND RELATIVE.
  const threshold = Math.max(
    cfg.kRel * (trailing ?? ((priorAsk - priorBid) / priorMid)),
    cfg.floorPct / 100,
  );
  // ⛔⛔ D1 FIX 2026-09-05 — MEASURED AGAINST THEIR OWN PRIOR SIDE, NOT AGAINST THE MID.
  //
  // WAS: `bidDep = (priorMid - bid) / priorMid`. That is the bid's distance from the MIDPOINT,
  // which on a wide book is ~half the spread FOREVER, however still the bid is. ⇒ a book that
  // has simply been wide all night reads as "the bid collapsed" on EVERY frame, permanently.
  //
  // ⭐ MEASURED LIVE, and the evidence is as strong as evidence gets — the frames were
  // BYTE-IDENTICAL: SLV/USD `{"bid":55,"priorBid":55,"ask":63.5,"priorAsk":63.5,"priorMid":59.25}`
  // with `bidDepartureFrac = 0.0717` against a threshold of `0.01`. THE BID HAD NOT MOVED A CENT
  // and the predicate fired anyway, 60 times in 91 seconds, then yielded — and repeated all night.
  // (2026-09-05T00:15Z, the weekly shutdown; four symbols; Langston flagged it, I re-derived it.)
  //
  // ★ A DEPARTURE IS A CHANGE, SO IT IS MEASURED AGAINST WHAT THE THING WAS — not against a
  // different quantity that happens to sit nearby. The discriminator was already computed three
  // lines below and unused on this arm: `bidHeld` was TRUE on every one of those frames.
  //
  // ⚠️ WHAT THIS DOES **NOT** FIX, STATED SO IT IS NOT ASSUMED: a book that was ALREADY wide when
  // the comparator was seeded now reads `two_sided` rather than falsely `hollow`. That is honest —
  // relative to its own history nothing has changed — but it means the RELATIVE test structurally
  // cannot see a book that was broken before we started looking. Catching that needs an ABSOLUTE
  // plausibility test, which changes exit behaviour and is therefore a separate, gated decision.
  const bidDep = (priorBid - bid) / priorBid;          // positive when the bid fell FROM WHERE IT WAS
  const askDep = (ask - priorAsk) / priorAsk;          // positive when the ask spiked FROM WHERE IT WAS
  const askHeld = Math.abs(ask - priorAsk) / priorAsk <= cfg.otherSideHoldPct / 100;
  const bidHeld = Math.abs(bid - priorBid) / priorBid <= cfg.otherSideHoldPct / 100;
  // `last` held: vacuously true when either print is absent — an absent print cannot disprove a
  // hollow book, and requiring one would make every off-hours frame read two_sided by default.
  const lastHeld = last === null || priorLast === null
    ? true
    : Math.abs(last - priorLast) / priorLast <= cfg.lastHoldPct / 100;
  inputs.departureThresholdFrac = threshold;
  inputs.bidDepartureFrac = bidDep;
  inputs.askDepartureFrac = askDep;
  inputs.midDepartureFrac = (midNow! - priorMid) / priorMid;

  if (bidDep > threshold && askHeld && lastHeld) {
    reasons.push('bid_collapsed');
    return { state: 'hollow', reasons, inputs, decisive: 'bid_collapsed' };
  }
  if (askDep > threshold && bidHeld && lastHeld) {
    reasons.push('ask_spiked');
    return { state: 'hollow', reasons, inputs, decisive: 'ask_spiked' };
  }

  // (ii) FEED HEALTH — gate-only, inert by knob, inert below the cohort floor (F1–F4).
  if (cfg.feedReadEnabled) {
    if (feedN === null || feedStub === null) {
      reasons.push('feed_read_unavailable');
    } else if (feedN < cfg.feedCohortFloor) {
      reasons.push('feed_read_inert');
    } else if (feedStub >= cfg.feedStubFractionF) {
      reasons.push('feed_burst');
      return { state: 'hollow', reasons, inputs, decisive: 'feed_burst' };
    } else {
      reasons.push('feed_quiet');
    }
  }

  // (iii) OWN-MARK DEVIATION — the retired §2.1b band's floor. A mid that moved more than D % from
  // the prior two-sided mid WITHOUT both sides moving together is not a move, it is a hollow that
  // slipped past (i)'s hold tolerance. Both sides moving the same way past the hold tolerance IS
  // a move, and passes.
  const midDep = inputs.midDepartureFrac!;
  const bothMovedTogether =
    Math.sign(bid - priorBid) === Math.sign(ask - priorAsk) &&
    Math.abs(bid - priorBid) / priorBid > cfg.otherSideHoldPct / 100 &&
    Math.abs(ask - priorAsk) / priorAsk > cfg.otherSideHoldPct / 100;
  if (Math.abs(midDep) > cfg.ownMarkDeviationDPct / 100 && !bothMovedTogether) {
    reasons.push('mark_deviation');
    return { state: 'hollow', reasons, inputs, decisive: 'mark_deviation' };
  }

  reasons.push('two_sided');
  return { state: 'two_sided', reasons, inputs, decisive: null };
}
