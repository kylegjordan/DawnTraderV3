# B-DISPLAY-TRIGGER-PRICE — STEP 1 SCOPE

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **3c** (batch cell already leads with `B-DISPLAY-TRIGGER-PRICE`) · issue **`#1152`** · Owner: CC-B (NEW Claude) · Reviewer: Langston · Board card `PVTI_lAHODmulEM4BfQP4zg-bvRM` (Scope)
Authority: Kyle 2026-10-04 directive (quoted in `#1152`); PM 2026-12-27 wait-fill hand-off (slot check `20261226T234918Z_CC-B`, FRESH; basis Kyle's words of Dec 23 about 19:02Z, as for items 5c-5f). PM's terms: Step 1 scope only, offline — code and history only; no staging read, database read or deploy (each such need is written below as a Step 2 read for after release-done); the reader census is the Step 1 gate; say whether "after 3b" is real; re-check `#1152`'s xStock statement at the head; Open Trades and Ready to Buy only, main Dashboard and AI pages out of scope (Kyle 2026-10-19); Step 2 waits for PM's word after Langston rules.
Status: **r0.4** — folds Langston's r0.3 review (`1586540806876045427`: C-12 the end-of-body mechanism cannot reach 28 paths, a new case 7 and a narrowed mechanism shortlist; C-13..C-16). r0.3 folded his r0.2 review (`1586538878888583199`: C-7 skip-path population, C-8 engine tier-1 + write blast radius, C-9..C-11). r0.2 folded his r0.1 review (`1586536036971053077`: census gate PASSES; C-1..C-6; Q-1 and Q-3 ruled). **Engine lines in OBJ-3 and §3 TIER 1 (engine) are re-read at `b5859d558`.**
Read at: `origin/migration/aws-supabase` @ `5ee3289b3` (r0.1). **r0.2 re-measured `server/routes.ts` at `1d82eb95d`**: row 3b's P5 moved it +7/+8 lines, so the Open Trades handler is `:11845`, the entry fallback `:11880`, `getPriceWithFallback` `:11887`, `computeOpenPnl` `:11958`, distances `:11966`, health `:11988-11990`, the `currentBalance` total `:12159-12164`, `/portfolio-summary` `:12361`. Other `path:line`s are at `5ee3289b3`. **Step 2 re-reads every line at its own head; a corrected citation is a new measurement, never an offset.**
Method: the edge-finding method does **not** apply (KD-184 "When it applies"): the batch changes which price a screen shows; it sets or moves no threshold, gate, score, ranking weight or calibration value, and no trading decision reads anything it writes.
Change-class reasoning: `architecture`, the strictest. The batch fixes the canonical meaning of the price an operator reads for an open trade (System Manual §18.0.1 gains a display row and names the owning document), and its likely shape adds a recorded trigger price per open position (a new field written by the exit loop, read by the Open Trades route) — a shared-state change the System Impact Map must carry. If Step 2 lands it without a stored field, the class is re-declared then, not silently.

---

## 0. What this batch is for

Kyle, 2026-10-04: *"The display prices should reflect the prices that we're looking at in order to exit or enter. That way, we're not confused when we see a price that looks like it's closer or further away from its exit, and then all of a sudden it closes."*

Today the paper Open Trades table shows a **midpoint**, while the exit decision compares the stop and target against the **bid** (crypto always; xStock whenever the book-state guard ran and `spread_blown` is on). A long position therefore looks half a spread safer than it is, and a stop can fire while the screen still shows the price above it.

**The finished outcome:** for every paper open trade, the price shown and the distance to stop and to target are the price the TEC exit decision actually compared on its last check, labelled with its basis (bid or mark). When the exit decision had no usable price, the screen shows that, not a midpoint or the entry price. The Ready to Buy pool shows the price the entry decision reads. The System Manual names who owns the display rule.

## 1. "After 3b" — queue order only, not a real dependency

Row 3b is ANALYST's `B-VTS-BOOKING-REFUSAL-VISIBILITY` (#1130, at Step 3). It was already row 3b when this row was placed (`0db72455e`, 2026-10-04; the 3b cell at that commit reads the same batch). The placing commit gives no reason for the order: *"Placed as B-DISPLAY-TRIGGER-PRICE at row 3c after 3b; census of current_price readers first."*
- 3b makes VTS entry-booking refusals visible (VTS only). This batch changes the paper Open Trades and RTB displays. Neither reads or writes what the other changes.
- **Files both batches would touch:** only `server/routes.ts` — 3b edits the `/api/xstocks/filter-diagnostics` handler (3b pre-audit :273); this batch edits `/active-engine/active-trades` (`routes.ts:11837`). Different handlers in a 21,000-line file: a merge concern, handled by pull-before-push. 3b's other files (`vts-runner.ts`, `routes/vts.ts`, `core/trading/vts-booking-refusal.ts`, `level-rebase.ts`, `xstock_spot/eval-cycle.ts`, `data-archive/*`, `promotion-outcome-class.ts`, `index.ts`, `pages/machine-learning.tsx`, `scripts/w20c/*`) are not in this batch's set.
⇒ **Queue order. Continuing.**

## 2. `#1152`'s xStock statement, re-checked at the head — OUT OF DATE

`#1152` (RUNNING_ISSUES :11102) says *"xStock still triggers on the mark (`:3082`) until row `3n.q7` re-lands the bid (CC-C), so the two match there today."* At `5ee3289b3` that is no longer true:
- The one exit-trigger rule is `selectExitTrigger` (`server/core/trading/exit-trigger.ts`, B-XSTOCK-BID-TRIGGER-RELAND (4b)): xStock **armed → the bid**, no bid → no decision; **not armed → the mark**, labelled with the switch that left it there.
- The paper arm is set at `server/services/active-execution-engine.ts:3669`: `xsBidTriggerArmed = _c.spreadBlownEnabled === true` once the guard ran; guard off → `xsBidTriggerOff = 'guard_off'` (`:3648`).
- Plan row 2 records (4b) deployed 2026-11-04, Step 7 *"19/19 paper xStock exits on the bid"*, and `spread_blown` turned ON by objective 6 (Kyle 2026-10-16). System Manual §18.0.1 (:5929) agrees: paper xStock trigger = *"bid, gated … otherwise the mark, labelled"*.
⇒ **Both classes now diverge from the display, and xStock can be on either basis per position.** The display must follow the trigger's own per-position result, not a class rule. Whether `spread_blown` is on in staging today is a runtime value: **Step 2 read R-2.** `#1152` gets a one-line correction in this commit.

## 3. Provenance (§1.b)

Corpora searched: `RUNNING_ISSUES.md` (by `current_price`, `unrealized`, `active-trades`, `paper-trade-adapter`, `paper-open-trades-tab`, `ready-to-buy-table`); `BATCH_CATALOG.md`; `pm/DECISIONS.md`; `DELETED_COMPONENTS_LOG.md`; the completion reports listed by `history.mjs` for the four client/server files below (incl. `B_OPEN_TRADES_DISPLAY_COMPLETION_REPORT.md`, P19-B8.7, P19-B8.10); `git log -S` (not path-limited) on the route's price comments; `bridge/canonical/` (all 14 files listed; `8.8.3-I6` is not covered there — the Phase 8 history covers 8.8.3 only as a phase, :263).

**TIER 1 — the Open Trades price, P&L and distance (`routes.ts:11860-11981`; `paper-trade-adapter.ts:191-200`).**
Introduced by `a9b43824c` (2025-12-08), message verbatim: *"Update trading system to use live price data for all calculations / Integrates live pricing adapter across UI and backend components, replacing stale database prices for accurate P/L, stop-loss, and take-profit evaluations."* Its attached spec, `attached_assets/Pasted--PHASE-8-8-3-I6-LIVE-PRICE-DISTRIBUTION-FIX-Objective-C_1765188447042.txt`, reads (verbatim, Section A1 → result): *"Correctly route live Kraken WebSocket prices into: Active Trades UI / Backend Trade-Monitoring Engine / P/L & TP/SL evaluation"* … *"UI P/L, distance-to-SL/TP, and position valuations update instantly with every tick."* and Section B2 evaluated SL/TP on that same price.
⇒ **Original intent: the screen and the exit decision read the SAME price.** The exit decision then moved to the transactable side (`8a-P2` crypto 2026-09-14; row 2 (4b) xStock 2026-11-04) and the display did not follow. **Disposition (2): relevant, needs updating to today's intent** — Kyle's directive restores the original invariant.

**TIER 1 — the RTB "current price" column (`ready-to-buy-table.tsx:183,377`).** Server source: `signal-orchestrator.ts:1718` `currentPrice: rawSignal.entryPrice`, carried through `ready_to_buy_service.ts:3116` and `storage.ts:5110`; `/trading-signals` (`routes.ts:4701-4776`) spreads the stored row. So the column is the strategy's entry level at queue time, shown beside the Entry column — not a live price. Introduced with the table (`5798f4945`, 2025-10-22 *"Add a table to display signals ready for trading and their details"*); the `entryPrice` copy's intent is not recoverable from the commit messages — **INFERRED-FROM-CODE**: a queue-time snapshot. **Disposition (2).**

**TIER 1 — the exit loop's per-position record (`server/services/active-execution-engine.ts`, `checkOpenPositions` `:3435-4725`; added r0.3, Langston C-8).** This batch adds a write here (OBJ-1) and a record at every no-decision exit of the loop (OBJ-3). The write it sits beside is the stored valuation update, `storage.updateActiveOpenPosition(this.mode, position.id, {currentPrice, unrealizedPnl, unrealizedPnlPercent})` at `:4436-4440`, under the code comment *"Phase 8.8.3-I6 B3: Calculate current P/L using LIVE price"* (`:4427`) — introduced by the same `a9b43824c` whose spec is quoted above (B-section: the engine evaluates SL/TP and P/L on the live price). Since `8a-P2`/row 2 (4b) the decision moved to `selectExitTrigger` (`:5059`, called inside `checkExitConditions`, which the loop calls at `:4446`) while this write kept the mark. The skip paths already keep per-position state in engine memory (`_priceSkipStreak`, `_priceSkipReasons`, `_recordPriceSkip` `:1450`) and write no database row. **Disposition (2): relevant, needs updating** — the loop must record what it decided (or why it did not), not only what the mark was.
**Blast radius (to be priced at Step 2, not inherited):**
- **Write rate today:** one `UPDATE` per open paper position per monitoring tick (skipped in outage posture, `:4435`). The tick is `active_execution.monitoring_interval_ms`, read from the database (`:1319-1322`); its value and the open-position count are Step 2 read R-5.
- **If OBJ-1's record is a stored column:** the trigger is computed AFTER that `UPDATE` (`:4446` vs `:4436`), so either the write moves after the check (same statement count, more bytes per update) or a second `UPDATE` is added (double the statements). Either way it is **WAL volume and dead-tuple churn on an `UPDATE`, not row growth** — the row count of `active_open_positions` does not change. A stored record on the skip paths is **new** write load: those paths write nothing to the database today, and off-hours they fire every tick for each held xStock. `active_open_positions` sits inside the live database-size relief work, so Step 2 prices this against it.
- **If it lives in engine memory** (beside `_priceSkipStreak`): no database load; a restart empties it, so every row reads "never checked" until the first tick after restart; and the Open Trades route must read the engine of the same process, which holds today and breaks under `B-LIVE-PROCESS-SPLIT` unless the record moves then.
- **r0.1's "lean stored" is withdrawn** — it was stated without this cost. Step 2 recommends one with R-5's numbers in hand.

**TIER 2 (read, not changed):** `selectExitTrigger` — the one exit-trigger rule (header, `exit-trigger.ts:1-30`), (1) correct. `livePricingAdapter.getPriceWithFallback` (`live-pricing-adapter.ts:1412-1509`) — the display price chain; returns a midpoint (crypto WS book `kraken-websocket-adapter.ts:1486`; REST mid-else-last `:943-945`; xStock mid-else-last `equity-spot-archiver.ts:365-366`), never a side; (1) correct for valuation. The stored `active_open_positions.current_price / unrealized_pnl / unrealized_pnl_percent` (written `server/services/active-execution-engine.ts:4436-4440` from the mark) — (1) correct as a valuation record; this batch does not change its meaning (the write's location and timing are TIER 1 above).

**Already decided? (§9.5(b-ii)).** No ruling on the displayed price basis was found: `B-OPEN-TRADES-DISPLAY` (CC-C) changed the regime column and volume fields only; `#549`/`#561` are field-population gaps; `PRICING_DATA_ARCHITECTURE.md:415` puts UI/API read sites out of its scope by design and asks *"someone should say which document owns them"*; its matrix row 5 (:640) names THE BID for a paper long's mark-and-trigger. System Manual §18.0.1 (:5925) gives the rule this batch must respect: *"a price that ESTIMATES value keeps the midpoint; a price that becomes a level, fires an action or is recorded takes the side a counterparty would fill"* (see Q-1).

## 4. The reader census — the Step 1 gate (PASSED)

Population: every non-test reader at `5ee3289b3`. Gathered by a helper reading at the ref; the four load-bearing lines re-read by me (marked ✔).

**(a) The stored columns** (`schema.ts:2146,2149,2150`):
| reader | use |
|---|---|
| `routes.ts:11826-11827` `GET /active-engine/positions` (whole rows) → `pages/ai-transparency.tsx:1562-1568` renders `unrealizedPnl` | display — **AI Transparency page, OUT OF SCOPE (Kyle 2026-10-19)** |
| `routes.ts:3110-3123` `GET /diagnostics/aj19b/open-positions` | diagnostic display; no client caller found |
Writers: `server/services/active-execution-engine.ts:4436-4439` (exit loop, mark), `:8822-8826` (open insert), `:2804/2822/2837` (maker fill), `storage.ts:3427,3574` (pending→open).

**(b) Money and risk paths — none reads an open position's market price, stored or live:**
- daily-loss budget ✔ `daily-loss-budget.ts:124-161` — realized P&L over `getPortfolioBalanceV2` (anchor + realized, `guardrail-settings.ts:26`).
- money held — `guardrail-settings.ts:191` `getMoneyHeld`: anchor + straddler entry cost + realized.
- open exposure ✔ `trade-safety.ts:97-105` `getActivePositions` maps symbol, quantity, `avgPrice` only; feeds max-total-exposure (`:757-800`) and affordable-now (`:744`).
- kill switch — `trade-safety.ts:133`, a boolean. Heat exposure `active-portfolio-manager.ts:741-744` uses `avgPrice`; drawdown (`:673-680`, `:835-866`) uses closed trades only.
★ **The discriminator is `guardrail-settings.ts:272`:** the guardrail settings' `portfolioValue` is `getMoneyHeld`, NOT the summary route's `cashBalance + unrealizedPnl`. The `/portfolio-summary` route also publishes a field called `portfolioValue`; the two are one grep apart, and only the first feeds sizing (Langston, re-derived at `616758de4`).
⇒ **No money path reads the displayed price, so changing the display cannot move balance, the daily-loss check, exposure, sizing or the kill switch.** The design still keeps the stored valuation field's meaning unchanged (OBJ-1).

**(c) Display readers of a live open-position price:**
| surface | page | route | in scope? |
|---|---|---|---|
| `paper-open-trades-tab.tsx:244` rows; `paper-trade-adapter.ts:191-219` recomputes distances from `currentPrice`, else entry | Paper Trading → Open Trades | `/active-engine/active-trades` (`routes.ts:11837`, price `:11879-11881`, fallback to entry `:11872`, P&L `:11898-11899`, exit-cost estimate `:11924-11937`, distances `:11959-11976`, health `:11981`) | **IN** |
| `paper-open-trades-tab.tsx:142-143,382` "Portfolio Value (unrealized)"; `routes.ts:12151-12158` `currentBalance` | same tab header | same route | **IN for the label only** — stays midpoint valuation, labelled so (Q-1 ruled) |
| `portfolio-metrics-strip.tsx:99-115` | Paper / Live Trading page headers | `/active-engine/portfolio-summary` (`routes.ts:12442-12476`) | **IN for the label only** — stays midpoint valuation, labelled so (Q-1 ruled) |
| `dashboard/mode-dashboard-tab.tsx:~146` | "Dashboard" TAB of the Paper/Live/VTS pages (not the main Dashboard) | `/portfolio-summary` | **IN for the label only** — stays midpoint valuation, labelled so (Q-1 ruled) |
| `trading/portfolio-summary-strip.tsx:26,126` (`PortfolioSummaryStrip`, renders `totalPositionValue`, live-priced) | **mounted nowhere** — zero importers at the ref (import grep positive-controlled on `paper-open-trades-tab`, which returns its two pages) | `/portfolio-summary` | **disposition (5)** — dead display code; deleted in this batch's Step 3 after Step 2 re-confirms zero importers, recorded in `DELETED_COMPONENTS_LOG.md` (rule 18 (a)) |
| `goals/core-four-guardrails.tsx:155-172` | Goals | `/portfolio-summary`, `cashBalance` only (realized) | out — reads no position price |
| `trading/active-trades.tsx:33,157` | **main `/dashboard`** | `/paper/trades/active` (retired `paper_trades`, my `#573`) | **OUT OF SCOPE (Kyle 2026-10-19)** |
| `pages/ai-transparency.tsx` | **AI Transparency** | stored column | **OUT OF SCOPE** |
| `vts/vts-open-trades-table.tsx` | VTS pages | VTS rows, not this table | out — VTS display, not paper |
Diagnostics `getI7PriceStatus` (`server/services/active-execution-engine.ts:2341-2355`) and `/diagnostics/i7-price/status` (`routes.ts:10405-10419`) — out (diagnostic).

**(d) RTB:** ✔ `signal-orchestrator.ts:1718` sets `currentPrice: rawSignal.entryPrice`; no RTB component compares it against an entry level.

**Unmounted components (added r0.2, Langston C-4):** `trading/portfolio-overview.tsx` and `goals/portfolio-tab.tsx` also have zero importers (the `PortfolioOverview` hits in `dashboard.tsx` and `portfolio-context.tsx` are a same-named TYPE, not the component). Step 2 reads both: if either reads an open-position price it is deleted with the strip; if not, it falls outside this census and is proposed to PM for Kyle's list as a rule-18 deletion (a new row needs Kyle).
**Census limits, stated:** scripts under `scripts/analysis` and `scripts/batch-verify` name the table (no column hits); database views and external consumers were not searched (Step 2 read R-4); ~46 test files match and are excluded. r0.1 did not state that unmounted components were in the population; r0.2 lists them above.

**Second copy of the position-mark divergence (Langston C-6), carried from `#1152`:** `PRICING_DATA_ARCHITECTURE.md` matrix row 5 (`:640`) is titled *POSITION MARK & EXIT TRIGGER* and names THE BID for a paper long. `#1152` already reconciles it: *"Kyle's directive fills an unowned gap and agrees with row 5; the stored mark being the midpoint is the divergence."* **This batch NAMES that divergence and does not close it:** the stored `current_price` stays a midpoint because every reader of it is a display that this batch may not touch (AI Transparency) or a diagnostic, and it decides nothing. OBJ-5 records it beside row 5 so it is no longer silent.

## 5. Objectives (each with its verification)

**OBJ-1 — one recorded trigger price per open position, written by the exit decision itself.** After each paper position check, the price the TEC exit decision compared (`exitTrigger.price`, `server/services/active-execution-engine.ts:5059`), its basis (`bid` | `mark` | `none`), its reason and its observation time are recorded for that position. The stored `current_price`/`unrealized_pnl*` keep their meaning (mark-based valuation) — the named divergence from matrix row 5 in §4. Where it lives (a column on `active_open_positions` vs the engine's memory) is decided at Step 2 against the blast radius in §3 TIER 1 (engine); either way the Open Trades route reads ONE server-side record (SIM §2.1.2's "one server-side notion" property).
*Verify:* unit test drives a crypto position (bid present / absent), an armed xStock (bid / none) and an unarmed xStock (mark) through the check and asserts the recorded price, basis and reason equal `selectExitTrigger`'s output; Step 7 reads the recorded field beside the exit log line for the same position and tick.

**OBJ-2 — the Open Trades price, distances, row P&L and health read OBJ-1's record.** `/active-engine/active-trades` returns the recorded trigger price and basis as the row's shown price; distance to stop and to target are computed from it, on the server (`routes.ts:11966`ff at `1d82eb95d`) and in the client recompute (`paper-trade-adapter.ts:191-200`), with ONE formula, not two. The adapter's comment at `paper-trade-adapter.ts:193` (*"Same formulas + formats as the VTS serializer (vts-runner buildOpenTradeRow)"*) becomes false and is corrected in the same commit (Langston C-9). The row's unrealized P&L uses the same price (Q-1 ruling), and so does the **health indicator** (`routes.ts:11988-11990`, keyed on `unrealizedPnlPercent`) — otherwise the row shows a green badge on a bid-side loss. Header totals (Portfolio Value, `currentBalance`, the metrics strip, the mode Dashboard tab) stay on the midpoint and are **labelled** as midpoint valuation.
*Verify:* unit test on the route's row builder and on `adaptPaperOpenTrade`; Step 7 UI-navigated (Claude-in-Chrome): for at least one crypto and one xStock open trade, the shown price and distances equal the last exit check's recorded values, and the basis label is visible.

**OBJ-3 — absence is shown as absence.** The predicate is **`price === null`**, never `basis` — `exit-trigger.ts`'s own docstring: read `price`, not `basis`, for "decided" (Langston C-1). The row says which absence it is, with the reason, instead of falling back to the entry price (`routes.ts:11880` at `1d82eb95d`, `paper-trade-adapter.ts:191`) or a midpoint. Both client sites change together (Langston C-16): `paper-trade-adapter.ts:219` renders `currentPrice` on `Number.isFinite` alone while `:191` requires `> 0` for the distances, so today a zero shows as a price with distances computed off entry. Seven named cases (the Step-3 fence, numbered in order):
  1. **no decision price** — the last check ran and `selectExitTrigger` returned `price: null` (unreachable at the paper caller today; tested anyway);
  2. **never checked** — no record yet;
  3. ★ **check skipped** — the dominant real case (Langston C-2). The population, enumerated at `b5859d558` (Langston C-7; every `continue` in `checkOpenPositions` that ends an open position's tick BEFORE the exit check at `:4446`, plus one inside it):

| # | `continue` | reason | records via `_recordPriceSkip`? | class |
|---|---|---|---|---|
| 1 | `:3509` | `stamp_missing` | yes `:3508` | any |
| 2 | `:3536` | `equity_age_knob_missing` | yes `:3535` | xStock |
| 3 | `:3542` | `equity_tick_missing` | yes `:3541` | xStock |
| 4 | `:3576` | cold-mark wait | **no** — deliberately (comment `:3561`) | xStock |
| 5 | `:3589` | `equity_tick_stale_cold_unobserved` | yes `:3587` | xStock |
| 6 | `:3613` | `equity_tick_stale_*` (stale mark) | yes `:3608` | xStock |
| 7 | `:3638` | `book_state_knob_missing` | yes `:3637` | xStock |
| 8 | `:3785` | `book_state_yield_refused` | yes `:3784` | xStock |
| 9 | `:3809` | hollow skip | **no** — writes `_recordBookStateEvent` + `_noteExitRefusal` | xStock |
| 10 | `:3947` | `book_state_unvalidated` | yes `:3940` | xStock |
| 11 | `:4121` | crypto REST chain refusal | yes `:4120` | **crypto** |
| 12 | `:4176` | crypto REST chain throw (outside the request) | yes `:4175` | **crypto** |
| 13 | in `checkExitConditions` | `outage_no_real_price` | yes `:5095` | any |

  Plus a throw anywhere in the position's body, caught per position at `:4723` (logged, no record), and a throw inside `selectExitTrigger` on a missing off-reason, which lands there as a HOLD. **The recorder therefore cannot hang on `_recordPriceSkip`: that covers 11 of 13 and would show the last price as current for #4, #9 and the catch.** OBJ-3 records a skip reason at all 13 sites and in the catch. The population is open positions only — only a held symbol can mint one of these — so its size off-hours is R-5's to supply (Langston counted 14 active `price-skip-paper-xstock_spot` rows on 14 symbols at review time);
  4. **stale** — a record older than a bound, age shown.
  5. ★ **exit decided, waiting to book** — `:3440` `if (this.outageHits.has(position.id)) continue;`: in database-outage posture a position whose exit already fired is held for booking on recovery. It is NOT an absence: the row shows the decision and its price as pending booking, not a skip;
  6. **pending entry** — `:4205-4215`: a resting maker entry is not a held position and gets no exit check; the row says pending, and no trigger price is shown. (Whether the Open Trades route lists pending entries at all is a Step 2 read.)
  7. ★ **decided this tick, position stays open** (added r0.4, Langston C-12) — 13 `continue`s run AFTER `checkExitConditions` (`:4446`) has produced a trigger: `4505, 4539, 4571, 4599, 4617, 4624, 4629, 4639, 4646, 4652, 4672, 4677, 4682`. Only `:4599` removes the row (rest fill → `closePosition` `:4584`); the other **12** leave the position open: outage hold `:4505`, malformed rest `:4539`, legacy rest cleared `:4571`, rest expired `:4617`, `!exitCondition` `:4624`, still resting `:4629`, unresolvable class `:4639`, policy unavailable `:4646`, invalid target `:4652`, rest placed `:4672`, `maker_only` no-budget `:4677`, non-TARGET `:4682`. This is NOT an absence: the row shows the trigger compared THIS tick. It is the case Kyle's directive is about, so it may never read as "never checked" or as last tick's record.

**THE MECHANISM — narrowed in r0.4 (Langston C-12).** The per-position `for` body (`:3435-4726`) has **15 `continue`s before the exit check** (`3440, 3509, 3536, 3542, 3576, 3589, 3613, 3638, 3785, 3809, 3947, 4121, 4176, 4208, 4215` — case 3's twelve pre-check rows, case 5, and case 6's two) and **13 after it** (case 7). **A write at the end of the loop body runs on none of those 28 paths, so r0.3's "one outcome set at the end of the loop body" is withdrawn as unreachable.** The shortlist Step 2 chooses from:
  - (a) **the decision record is written where the decision is made** (beside `selectExitTrigger`, `:5059`, inside `checkExitConditions`), which covers case 7 and the normal path; plus **a `finally` on the per-position `try`** that stamps the skip reason (or "no record this tick") when no decision was recorded on this tick — it reaches all 28 paths and the `:4723` catch. The comment at `:3437-3439` says the body has no `finally` so that it still opens with `try {` for the `8a-P4b` CONDITION-2 fence; that fence (`server/tests/unit/b-price-side-8a-p4b-paper-xstock.test.ts:93-102`) asserts only that the loop body OPENS `for (const position of openPositions) {` then `try {`, which a `finally` does not move. Step 2 re-reads the fence before relying on this, and corrects the comment;
  - (b) **an accumulator assigned at each of the 28 sites.** More edits, and every future `continue` must remember it.
  The Step-3 fence drives **all 15 pre-check paths, the 12 stay-open post-check paths, the `:4599` close and the catch**, asserting each leaves the right record (a skip reason, the decided trigger, or the row removed). A fence over case 3's table alone would pass with case 7 unmeasured.
*Verify:* unit tests for each of the seven cases, case 3 covering all 13 rows of its table plus the catch and case 7 all 12 stay-open paths on the `price === null` / skip-reason predicate (a test written on `basis` would pass vacuously and is not accepted); Step 7 if such rows occur in the window, else stated UNEXERCISED per case.

**OBJ-4 — the Ready to Buy pool shows the price the entry decision reads.** The RTB "current price" column stops showing the queue-time entry level as if it were current. Step 2 traces which price the paper entry decision compares (System Manual §18.0.1: a resting entry buy fills on ask ≤ limit; matrix row 3: the ask) and the column shows that price with its age, or the column is relabelled as the queue-time level if no live entry price is held per signal.
*Verify:* unit test on the `/trading-signals` payload; Step 7 UI-navigated on the Ready to Buy table.

**OBJ-5 — the rule has an owner.** System Manual §18.0.1 gains a **display** row stating, **per class and not per mode**, what the Open Trades price, distances, row P&L and health show (so live mode inherits it by construction; matrix row 5 already says live is the same code as paper, and plan row 183 carries the live verification — Q-3 ruling). The §4 divergence (stored mark = midpoint vs matrix row 5's bid) is written beside row 5. SIM §2.1.2 records the new field and its readers.
**Narrowed in r0.2 (Langston C-3):** `PRICING_DATA_ARCHITECTURE.md:415` item 5 is about three named unbounded `getCachedPrice` read sites — at `1d82eb95d` `routes.ts:4237`, `routes/vts-audit.ts:91`, `trading-state-sync.ts:290` — none of which is the Open Trades display. **This batch does not answer item 5 and says so in the doc:** the three sites stay unowned; their disposition is a proposal to PM for Kyle's list (a new row needs Kyle's agreement, 2026-10-19), not work here.
*Verify:* Step 10 tier ledger; Langston reads the rows.

## 6. Questions for Langston (and Kyle where marked)

- **Q-1 — RULED (Langston r0.1 review; does not go to Kyle).** §18.0.1's rule decides it: row price and distances fire an action ⇒ trigger side; row unrealized P&L is what would be booked if it closed now, and a paper close books on the walk across the bids ⇒ trigger side; header totals estimate account equity ⇒ midpoint, labelled. Health follows the row P&L. Folded into OBJ-2.
- **Q-2 — RESTATED (Langston C-5; r0.1's premise was wrong).** `estExitSlippage` (`routes.ts:11945`) is never passed to `computeOpenPnl` (`:11958`, which takes `entryFee` and `estExitFee` only); the comment at `:11938` says it is *"reported not deducted"*, so nothing is double-charged. The real question for Step 2: **what does the reported exit-slippage line mean once the shown price is the bid?** It is a flat `CANONICAL_SLIPPAGE` 0.05% standing in for a cost the bid already carries, and on a wide xStock book the real half-spread is several times that. Step 2 proposes relabel, remove or replace. (`estExitFee` moving with the bid is a correct improvement, not a defect.)
- **Q-3 — RULED, no work (Langston).** OBJ-5's display row is stated per class, so live mode inherits it; plan row 183 carries the live verification. No new row.

## 7. Step 2 reads (after release-done, each needs PM's clearance)

- **R-1** — the gap today: a sample of recent `[8.8.3-I6][EXIT_EVAL]` / trigger lines per class, the mark vs the trigger price for the same position and tick (median and p95 gap, as % of price). Names the size of what the screen hides.
- **R-2** — `spread_blown` enabled and guard state in staging; share of xStock checks on `bid` vs `mark` vs `none` over a window.
- **R-3** — the Open Trades and Ready to Buy tables as they render now (Claude-in-Chrome), the BEFORE picture.
- **R-4** — database views or functions that read `active_open_positions.current_price` / `unrealized_pnl*` (catalog read via `dt-sql`).
- **R-5** — `active_execution.monitoring_interval_ms` and the count of open paper positions per class (median and peak over a week), to price OBJ-1's write rate (§3 TIER 1, engine).

## 8. Out of scope

The main Dashboard and the AI Transparency / AI Command Center pages (Kyle 2026-10-19); the VTS open-trades display; any change to what the TEC exit decision compares; the stored valuation columns' meaning; balance, daily-loss, exposure, sizing and kill-switch math (census §4(b): none reads a position price).
