/**
 * Xstock-spot market hours utility.
 *
 * Schedule per empirical Kraken WS-equities feed reality (verified B-NEW-36
 * sub-batch (c) Q9, 2026-05-20 — all 10 previously-designated "extended-hours"
 * names confirmed ZERO weekend bucket activity):
 *
 *   - **All xStocks closed Friday 8PM ET → Sunday 8PM ET** (48-hour weekend
 *     window).
 *   - **All xStocks open Sunday 8PM ET → Friday 8PM ET** (120-hour open
 *     window).
 *
 * The previously-marked "24/7" Phase-1 names (AAPL, CRCL, GLD, GOOGL, HOOD,
 * MSTR, NVDA, QQQ, SPY, TSLA) had been treated as bypassing an "ARCA-aligned"
 * schedule for the other ~255 symbols. The bypass was empirically meaningless:
 * Kraken's WS-equities feed carries no weekend price activity for ANY xStock
 * regardless of designation, AND the off-ARCA-hours scanner universe was
 * silently shrinking to those 10 names while the other ~255 still had live
 * pre-market and after-hours data (verified B-NEW-36 §0.5 Findings 1+2). The
 * fix here lets the scanner consume off-ARCA-hours data for the full universe.
 *
 * DST handling: uses `Intl.DateTimeFormat` with `timeZone: 'America/New_York'`
 * which automatically tracks the EST/EDT transition (March/November).
 *
 * NOT included: US equity holidays (Thanksgiving, etc.) and partially-
 * shortened sessions. Both produce false-open results for a handful of
 * days/year. A future enhancement can override via a module_constant
 * `xstockMarketHoursOverride`; the shape would be a list of (date, status)
 * overrides consulted before this default.
 *
 * History:
 *   B79: initial implementation (UTC math, ARCA-only).
 *   B79.0c: added per-symbol predicate + XSTOCK_SPOT_24_7_SYMBOLS bypass.
 *   B79.0L (2026-05-10): added unified Fri 8PM ET → Sun 8PM ET closed window
 *     applied to ALL names including the Phase-1 set. Resolves #89.
 *   B-NEW-36 sub-batch (c) (2026-05-20): retired the XSTOCK_SPOT_24_7_SYMBOLS
 *     designation. Predicate now returns identical results for all symbols;
 *     symbol parameter kept in the signature for backward compat with all
 *     call sites but no longer consulted internally.
 */

/**
 * B79.0L: extract ET weekday + 24h-hour from a UTC `now` via
 * `Intl.DateTimeFormat`. DST-aware (handles EST ↔ EDT automatically).
 *
 * Returns:
 *   - weekday: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
 *   - hour: 0-23 (24-hour clock in ET)
 *   - minute: 0-59
 */
function getETParts(now: Date): { weekday: string; hour: number; minute: number } {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const minuteStr = parts.find((p) => p.type === 'minute')?.value ?? '0';
  // `Intl.DateTimeFormat` with hour12=false sometimes emits "24" instead of
  // "00" at midnight (Node version-dependent). Normalize.
  let hour = parseInt(hourStr, 10);
  if (hour === 24) hour = 0;
  const minute = parseInt(minuteStr, 10);
  return { weekday, hour, minute };
}

/**
 * Returns true iff `now` falls within the unified xStock weekend close window
 * (Friday 20:00 ET → Sunday 20:00 ET).
 *
 * P19-B4a (C3): exported — the equity-feed silent-stall watchdog gates on this
 * (the 24/5 feed-live window) so it watches for stalls whenever the feed SHOULD
 * be live and only sleeps across the weekend close.
 */
export function isInXstockWeekendClose(now: Date): boolean {
  const { weekday, hour } = getETParts(now);
  if (weekday === 'Fri' && hour >= 20) return true;
  if (weekday === 'Sat') return true;
  if (weekday === 'Sun' && hour < 20) return true;
  return false;
}

/**
 * Row 2 increment (4c), P1 (`B-XSTOCK-BID-TRIGGER-RELAND`, Langston Step 2 r3 PROCEED): how long after the 09:30 ET
 * open the VTS no-decision rail starts counting PAGING time. The venue's own regular-session flag (`is_extended_hours`)
 * flips at 09:45 ET, not 09:30 — measured first `false` rows at 13:45Z on 2026-10-29 and 10-30 (EDT) and at 14:45Z on
 * 11-02 and 11-03 (EST), 4 of 4 across both DST regimes (progress report §3d) — so for 15 minutes our clock calls it
 * regular while the venue's book is not yet the regular book. Consequence: with the 10-minute page threshold
 * (`vts-runner.ts` `VTS_NO_TRIGGER_ALERT_AFTER_MS`) the earliest xStock crossing page is 09:55 ET (open + 25 min).
 * If the venue ever moves its flip, this constant is wrong in a way the (4c) read shows: pages cluster at the new boundary.
 */
export const XSTOCK_PAGE_OPEN_SETTLE_MS = 15 * 60_000;

/**
 * Row 2 increment (4c), P1: is `now` PAGING time for the VTS xStock rail — not the weekend close, and inside the US
 * regular session (09:30-16:00 ET, the same clock as `getXstockSession`) at least `XSTOCK_PAGE_OPEN_SETTLE_MS` past the
 * open. ONE predicate per MEANING (Langston r2): this is "time the venue has been in its regular book", read by the
 * crossing gate and the standing record's member clock. It is NOT the session label — an unpriced close at 09:35 ET is
 * still a `regular`-session close (`vts-rail-reporting.ts` `isRegularSession`).
 */
export function isXstockRailPagingTime(now: Date): boolean {
  if (isInXstockWeekendClose(now)) return false;
  const { hour, minute } = getETParts(now); // getETParts already normalises an hour of 24 to 0
  const m = hour * 60 + minute;
  const openPlusSettle = 9 * 60 + 30 + XSTOCK_PAGE_OPEN_SETTLE_MS / 60_000;
  return m >= openPlusSettle && m < 16 * 60;
}

/**
 * Returns true iff the xstock_spot market is open at `now` (UTC).
 *
 * Empirical reality (B-NEW-36 sub-batch (c), 2026-05-20):
 *   - All xStocks open Sun 8PM ET → Fri 8PM ET.
 *   - All xStocks closed Fri 8PM ET → Sun 8PM ET.
 *   - Symbol-specific behavior eliminated; predicate returns identical result
 *     for all xStock symbols.
 *
 * @param symbol - xstock_spot symbol. Kept in the signature for backward
 *                 compatibility with all call sites; no longer consulted
 *                 internally because empirical evidence showed all xStocks
 *                 share identical hours.
 * @param now - reference time. Defaults to `new Date()` for production calls.
 *              Tests inject a controlled clock for boundary verification.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function isXstockMarketOpenUTC(symbol: string, now: Date = new Date()): boolean {
  return !isInXstockWeekendClose(now);
}

/**
 * Is `now` inside the xStock RTH window (ET)? Open/close ET-minute bounds are
 * DB-resolved by the caller (`xstock_fill_safety`) and passed in; pure, no I/O.
 *
 * P19-B4b.1 (#295): this predicate is NO LONGER an active-FILL gate (that role was a
 * wrong time-of-day proxy, retired in favour of the 24/5 book-depth-sufficiency gate
 * at the engine open seam). It is RETAINED for its OTHER, valid use: the equity-feed
 * silent-stall watchdog (`equity-spot-archiver.ts`) selects its RTH-vs-off-RTH stall
 * reconnect threshold from this window (feed-cadence expectation, not fill quality).
 *
 * @param openMinEt  - inclusive window open, minutes since ET-midnight (570 = 09:30)
 * @param closeMinEt - exclusive window close, minutes since ET-midnight (960 = 16:00)
 * @param now        - reference time (defaults to `new Date()`); tests inject a clock.
 */
export function isXstockLiquidFillWindowET(
  openMinEt: number,
  closeMinEt: number,
  now: Date = new Date(),
): boolean {
  if (isInXstockWeekendClose(now)) return false;
  const { hour, minute } = getETParts(now);
  const minutesEt = hour * 60 + minute;
  return minutesEt >= openMinEt && minutesEt < closeMinEt;
}

/**
 * B-XSTOCK-BID-TRIGGER-RELAND increment C (row 2, objective 7) — THE VENUE-TRANSITION PAUSE.
 *
 * WHAT. Is `now` inside one of the minutes where the xStock book re-quotes at a Kraken session handoff, so that no
 * xStock decision (entry, exit trigger, resting-exit fill, VTS look) may act on it? The CALLERS suppress; this answers.
 *
 * THE WINDOWS (half-open, ET minutes since midnight; Step 2 `B_XSTOCK_BID_TRIGGER_RELAND_INCC_PRE_AUDIT.md` r3):
 *   - `16:15`      [974, 995)  = 16:14-16:34 ET, Mon-Fri       — the 4 PM ET after-hours handoff (+15 min, measured)
 *   - `20:15`      [1214, 1235) = 20:14-20:34 ET, Mon-Thu       — the 8 PM ET overnight handoff (+15 min, measured)
 *   - `sun_reopen` [1200, 1235) = 20:00-20:34 ET, Sunday        — the weekly reopen: whole-universe re-sends at 20:00 and
 *                                                                20:13 (97% wider than 1%, 4 of 4 Sundays), live at 20:15
 *   No Friday evening window: the weekend close begins Friday 20:00 ET (`isInXstockWeekendClose`), which wins.
 * WHY (sized and evidenced in the pre-audit A1/A2): inside these minutes the BID collapses while the ask holds — per close,
 *   a fill >= 3% below the stop 38.9% inside vs 2.0% outside (Langston's control, 116 closes from 2026-09-19).
 *   After objective 6 (`spread_blown`) the measured residual is one close, so this is an ACKNOWLEDGED BELT with a
 *   retirement criterion (pre-audit C-P5), not a permanent rule.
 * THE ANCHOR IS EASTERN TIME, NOT UTC (pre-audit A10, Langston C5): Kraken publishes these sessions in Eastern time as the
 *   US-equity extended sessions (Nasdaq/NYSE, Blue Ocean ATS overnight), which follow ET across daylight saving.
 *   `getETParts` uses `Intl.DateTimeFormat` with `timeZone: 'America/New_York'`, so these minutes ARE Eastern time in
 *   winter and summer. The +15-minute offset is a MEASUREMENT, not documented; pre-registered EST reads 2026-11-01
 *   (Sunday reopen), 11-02 (16:15) and 11-03 (20:15) — a spike at the UTC-anchored time instead is a same-day reviewed fix.
 * ⛔ POLICY, NOT A KNOB (pre-audit A11): the edges encode a deliberate fidelity deviation (choosing not to trade), so they
 *   change only by a reviewed commit, never by a `module_constants` write.
 * NOT included: US holidays and half-days (the file header; `#392`). First half-day candidate 2026-11-27, a Step-8 read.
 * ⚠️ THE TRAILING EDGE IS BOUNDED BY TWO KNOBS, NOT BY THIS FILE (Langston Step 4): the pause gates on the clock, not on
 *   the mark's age, so the first decided tick after a window can act on a book quoted inside it. Today that exposure is
 *   ~15 s: none of the windows is in 09:30-16:00 ET, so σ is unavailable ⇒ the mark-staleness ceiling sits at its
 *   `floor_ms` (15000). Lowering `sigma_min_observations` or raising `floor_ms` widens it toward the 300 s cap.
 */
export type XstockPauseWindow = '16:15' | '20:15' | 'sun_reopen';
const PAUSE_1615: readonly [number, number] = [974, 995];
const PAUSE_2015: readonly [number, number] = [1214, 1235];
const PAUSE_SUN_REOPEN: readonly [number, number] = [1200, 1235];

/**
 * B-XSTOCK-BAR-AVAILABILITY Step 9 R2' — THE MINUTE THE SUNDAY REOPEN GOES LIVE, in ET minutes since midnight (20:15).
 * The weekly reopen re-sends the whole universe at 20:00 and 20:13 and is live at 20:15 (the `sun_reopen` measurement
 * above, 4 of 4 Sundays). The bar-availability gate opens a Sunday session HERE, not at 20:00, because a session that
 * starts at 20:00 fails its own head test by construction: the first bar arrives ~15 minutes in (measured 2026-10-18 to
 * 11-15, every Sunday session; pre-audit "Step 9 R2'"). Mon-Thu sessions keep 20:00, where heads measured 0-5 s.
 * ⛔ POLICY, NOT A KNOB: same standing as the pause edges above — moves only by a reviewed commit.
 */
export const XSTOCK_SUNDAY_REOPEN_LIVE_MIN_ET = 20 * 60 + 15;

export function isXstockVenueTransitionPause(now: Date = new Date()): { paused: boolean; window: XstockPauseWindow | null } {
  if (isInXstockWeekendClose(now)) return { paused: false, window: null };
  const { weekday, hour, minute } = getETParts(now);
  const m = hour * 60 + minute;
  const inside = (w: readonly [number, number]) => m >= w[0] && m < w[1];
  // Saturday and Friday 20:00+ never reach here: the weekend close above returns first (it is the only guard for both).
  if (weekday === 'Sun') return inside(PAUSE_SUN_REOPEN) ? { paused: true, window: 'sun_reopen' } : { paused: false, window: null };
  if (inside(PAUSE_1615)) return { paused: true, window: '16:15' };
  if (inside(PAUSE_2015)) return { paused: true, window: '20:15' };
  return { paused: false, window: null };
}

/**
 * B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) increment 1 — THE xSTOCK VENUE SESSION AT AN INSTANT, a RECORDED reading.
 *
 * WHAT. Which Kraken xStock session `now` falls in, so a refusal row can say whether a quiet book was quiet at 03:00 ET or
 * at 11:00 ET (pre-audit `B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md` §6.4, Langston Step-3 item 7). ⛔ RECORD-ONLY: no gate
 * reads it. Built only from this file's own helpers, in precedence order:
 *   weekend close (`isInXstockWeekendClose`) → `weekend_closed`;
 *   a venue handoff minute (`isXstockVenueTransitionPause`) → `transition_pause`;
 *   inside [rthOpenMinEt, rthCloseMinEt) (`isXstockLiquidFillWindowET`) → `regular`;
 *   04:00-20:00 ET otherwise → `extended`; 20:00-04:00 ET → `overnight`.
 * THE REGULAR-SESSION BOUNDS ARE THE CALLER'S, never hard-coded here: it passes them from `resolveXstockFillSafetyConfig()`
 * (`fill-safety-config.ts`), and passes `null` when that is unresolved — which returns `null`, never a default.
 * NOT modelled: US holidays and half-days (`#392`, row 166b1) — a holiday reads as its weekday session, and the value says
 * nothing about whether the venue was open.
 */
export type XstockVenueSession = 'regular' | 'extended' | 'overnight' | 'transition_pause' | 'weekend_closed';
const EXTENDED_OPEN_MIN_ET = 4 * 60;
const EXTENDED_CLOSE_MIN_ET = 20 * 60;

export function classifyXstockVenueSession(
  now: Date,
  rthOpenMinEt: number | null | undefined,
  rthCloseMinEt: number | null | undefined,
): XstockVenueSession | null {
  if (!Number.isFinite(rthOpenMinEt) || !Number.isFinite(rthCloseMinEt)) return null;
  if (isInXstockWeekendClose(now)) return 'weekend_closed';
  if (isXstockVenueTransitionPause(now).paused) return 'transition_pause';
  if (isXstockLiquidFillWindowET(rthOpenMinEt as number, rthCloseMinEt as number, now)) return 'regular';
  const { hour, minute } = getETParts(now);
  const m = hour * 60 + minute;
  return m >= EXTENDED_OPEN_MIN_ET && m < EXTENDED_CLOSE_MIN_ET ? 'extended' : 'overnight';
}
