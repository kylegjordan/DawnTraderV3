# B-DISPLAY-TRIGGER-PRICE — STEP 1 SCOPE

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **3c** (batch cell already leads with `B-DISPLAY-TRIGGER-PRICE`) · issue **`#1152`** · Owner: CC-B (NEW Claude) · Reviewer: Langston · Board card `PVTI_lAHODmulEM4BfQP4zg-bvRM` (Scope)
Authority: Kyle 2026-10-04 directive (quoted in `#1152`); PM 2026-12-27 wait-fill hand-off (slot check `20261226T234918Z_CC-B`, FRESH; basis Kyle's words of Dec 23 about 19:02Z, as for items 5c-5f). PM's terms: Step 1 scope only, offline — code and history only; no staging read, database read or deploy (each such need is written below as a Step 2 read for after release-done); the reader census is the Step 1 gate; say whether "after 3b" is real; re-check `#1152`'s xStock statement at the head; Open Trades and Ready to Buy only, main Dashboard and AI pages out of scope (Kyle 2026-10-19); Step 2 waits for PM's word after Langston rules.
Status: **r0.1** — first draft for Langston.
Read at: `origin/migration/aws-supabase` @ `5ee3289b3`. Every `path:line` below is at that ref.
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
- The paper arm is set at `active-execution-engine.ts:3669`: `xsBidTriggerArmed = _c.spreadBlownEnabled === true` once the guard ran; guard off → `xsBidTriggerOff = 'guard_off'` (`:3648`).
- Plan row 2 records (4b) deployed 2026-11-04, Step 7 *"19/19 paper xStock exits on the bid"*, and `spread_blown` turned ON by objective 6 (Kyle 2026-10-16). System Manual §18.0.1 (:5929) agrees: paper xStock trigger = *"bid, gated … otherwise the mark, labelled"*.
⇒ **Both classes now diverge from the display, and xStock can be on either basis per position.** The display must follow the trigger's own per-position result, not a class rule. Whether `spread_blown` is on in staging today is a runtime value: **Step 2 read R-2.** `#1152` gets a one-line correction in this commit.

## 3. Provenance (§1.b)

Corpora searched: `RUNNING_ISSUES.md` (by `current_price`, `unrealized`, `active-trades`, `paper-trade-adapter`, `paper-open-trades-tab`, `ready-to-buy-table`); `BATCH_CATALOG.md`; `pm/DECISIONS.md`; `DELETED_COMPONENTS_LOG.md`; the completion reports listed by `history.mjs` for the four client/server files below (incl. `B_OPEN_TRADES_DISPLAY_COMPLETION_REPORT.md`, P19-B8.7, P19-B8.10); `git log -S` (not path-limited) on the route's price comments; `bridge/canonical/` (all 14 files listed; `8.8.3-I6` is not covered there — the Phase 8 history covers 8.8.3 only as a phase, :263).

**TIER 1 — the Open Trades price, P&L and distance (`routes.ts:11860-11981`; `paper-trade-adapter.ts:191-200`).**
Introduced by `a9b43824c` (2025-12-08), message verbatim: *"Update trading system to use live price data for all calculations / Integrates live pricing adapter across UI and backend components, replacing stale database prices for accurate P/L, stop-loss, and take-profit evaluations."* Its attached spec, `attached_assets/Pasted--PHASE-8-8-3-I6-LIVE-PRICE-DISTRIBUTION-FIX-Objective-C_1765188447042.txt`, reads (verbatim, Section A1 → result): *"Correctly route live Kraken WebSocket prices into: Active Trades UI / Backend Trade-Monitoring Engine / P/L & TP/SL evaluation"* … *"UI P/L, distance-to-SL/TP, and position valuations update instantly with every tick."* and Section B2 evaluated SL/TP on that same price.
⇒ **Original intent: the screen and the exit decision read the SAME price.** The exit decision then moved to the transactable side (`8a-P2` crypto 2026-09-14; row 2 (4b) xStock 2026-11-04) and the display did not follow. **Disposition (2): relevant, needs updating to today's intent** — Kyle's directive restores the original invariant.

**TIER 1 — the RTB "current price" column (`ready-to-buy-table.tsx:183,377`).** Server source: `signal-orchestrator.ts:1718` `currentPrice: rawSignal.entryPrice`, carried through `ready_to_buy_service.ts:3116` and `storage.ts:5110`; `/trading-signals` (`routes.ts:4701-4776`) spreads the stored row. So the column is the strategy's entry level at queue time, shown beside the Entry column — not a live price. Introduced with the table (`5798f4945`, 2025-10-22 *"Add a table to display signals ready for trading and their details"*); the `entryPrice` copy's intent is not recoverable from the commit messages — **INFERRED-FROM-CODE**: a queue-time snapshot. **Disposition (2).**

**TIER 2 (read, not changed):** `selectExitTrigger` — the one exit-trigger rule (header, `exit-trigger.ts:1-30`), (1) correct. `livePricingAdapter.getPriceWithFallback` (`live-pricing-adapter.ts:1412-1509`) — the display price chain; returns a midpoint (crypto WS book `kraken-websocket-adapter.ts:1486`; REST mid-else-last `:943-945`; xStock mid-else-last `equity-spot-archiver.ts:365-366`), never a side; (1) correct for valuation. The stored `active_open_positions.current_price / unrealized_pnl / unrealized_pnl_percent` (written `active-execution-engine.ts:4436-4439` from the mark) — (1) correct as a valuation record; this batch does not change its meaning.

**Already decided? (§9.5(b-ii)).** No ruling on the displayed price basis was found: `B-OPEN-TRADES-DISPLAY` (CC-C) changed the regime column and volume fields only; `#549`/`#561` are field-population gaps; `PRICING_DATA_ARCHITECTURE.md:415` puts UI/API read sites out of its scope by design and asks *"someone should say which document owns them"*; its matrix row 5 (:640) names THE BID for a paper long's mark-and-trigger. System Manual §18.0.1 (:5925) gives the rule this batch must respect: *"a price that ESTIMATES value keeps the midpoint; a price that becomes a level, fires an action or is recorded takes the side a counterparty would fill"* (see Q-1).

## 4. The reader census — the Step 1 gate (PASSED)

Population: every non-test reader at `5ee3289b3`. Gathered by a helper reading at the ref; the four load-bearing lines re-read by me (marked ✔).

**(a) The stored columns** (`schema.ts:2146,2149,2150`):
| reader | use |
|---|---|
| `routes.ts:11826-11827` `GET /active-engine/positions` (whole rows) → `pages/ai-transparency.tsx:1562-1568` renders `unrealizedPnl` | display — **AI Transparency page, OUT OF SCOPE (Kyle 2026-10-19)** |
| `routes.ts:3110-3123` `GET /diagnostics/aj19b/open-positions` | diagnostic display; no client caller found |
Writers: `active-execution-engine.ts:4436-4439` (exit loop, mark), `:8822-8826` (open insert), `:2804/2822/2837` (maker fill), `storage.ts:3427,3574` (pending→open).

**(b) Money and risk paths — none reads an open position's market price, stored or live:**
- daily-loss budget ✔ `daily-loss-budget.ts:124-161` — realized P&L over `getPortfolioBalanceV2` (anchor + realized, `guardrail-settings.ts:26`).
- money held — `guardrail-settings.ts:191` `getMoneyHeld`: anchor + straddler entry cost + realized.
- open exposure ✔ `trade-safety.ts:97-105` `getActivePositions` maps symbol, quantity, `avgPrice` only; feeds max-total-exposure (`:757-800`) and affordable-now (`:744`).
- kill switch — `trade-safety.ts:133`, a boolean. Heat exposure `active-portfolio-manager.ts:741-744` uses `avgPrice`; drawdown (`:673-680`, `:835-866`) uses closed trades only.
⇒ **No money path reads the displayed price, so changing the display cannot move balance, the daily-loss check, exposure, sizing or the kill switch.** The design still keeps the stored valuation field's meaning unchanged (OBJ-1).

**(c) Display readers of a live open-position price:**
| surface | page | route | in scope? |
|---|---|---|---|
| `paper-open-trades-tab.tsx:244` rows; `paper-trade-adapter.ts:191-219` recomputes distances from `currentPrice`, else entry | Paper Trading → Open Trades | `/active-engine/active-trades` (`routes.ts:11837`, price `:11879-11881`, fallback to entry `:11872`, P&L `:11898-11899`, exit-cost estimate `:11924-11937`, distances `:11959-11976`, health `:11981`) | **IN** |
| `paper-open-trades-tab.tsx:142-143,382` "Portfolio Value (unrealized)"; `routes.ts:12151-12158` `currentBalance` | same tab header | same route | **Q-1** |
| `portfolio-metrics-strip.tsx:99-115` | Paper / Live Trading page headers | `/active-engine/portfolio-summary` (`routes.ts:12442-12476`) | **Q-1** |
| `dashboard/mode-dashboard-tab.tsx:~146` | "Dashboard" TAB of the Paper/Live/VTS pages (not the main Dashboard) | `/portfolio-summary` | **Q-1** |
| `goals/core-four-guardrails.tsx:155-172` | Goals | `/portfolio-summary`, `cashBalance` only (realized) | out — reads no position price |
| `trading/active-trades.tsx:33,157` | **main `/dashboard`** | `/paper/trades/active` (retired `paper_trades`, my `#573`) | **OUT OF SCOPE (Kyle 2026-10-19)** |
| `pages/ai-transparency.tsx` | **AI Transparency** | stored column | **OUT OF SCOPE** |
| `vts/vts-open-trades-table.tsx` | VTS pages | VTS rows, not this table | out — VTS display, not paper |
Diagnostics `getI7PriceStatus` (`active-execution-engine.ts:2341-2355`) and `/diagnostics/i7-price/status` (`routes.ts:10405-10419`) — out (diagnostic).

**(d) RTB:** ✔ `signal-orchestrator.ts:1718` sets `currentPrice: rawSignal.entryPrice`; no RTB component compares it against an entry level.

**Census limits, stated:** scripts under `scripts/analysis` and `scripts/batch-verify` name the table (no column hits); database views and external consumers were not searched (Step 2 read R-4); ~46 test files match and are excluded.

## 5. Objectives (each with its verification)

**OBJ-1 — one recorded trigger price per open position, written by the exit decision itself.** After each paper position check, the price the TEC exit decision compared (`exitTrigger.price`, `active-execution-engine.ts:5059`), its basis (`bid` | `mark` | `none`), its reason and its observation time are recorded for that position. The stored `current_price`/`unrealized_pnl*` keep their meaning (mark-based valuation). Where it lives (a column on `active_open_positions` vs the engine's memory) is decided at Step 2; the lean is a stored field, so the Open Trades route and a future separate live process read the same record (SIM §2.1.2's "one server-side notion" property).
*Verify:* unit test drives a crypto position (bid present / absent), an armed xStock (bid / none) and an unarmed xStock (mark) through the check and asserts the recorded price, basis and reason equal `selectExitTrigger`'s output; Step 7 reads the recorded field beside the exit log line for the same position and tick.

**OBJ-2 — the Open Trades price and distances read OBJ-1's record.** `/active-engine/active-trades` returns the recorded trigger price and basis as the row's shown price; distance to stop and to target are computed from it, on the server (`routes.ts:11959-11976`) and in the client recompute (`paper-trade-adapter.ts:191-200`), with ONE formula, not two.
*Verify:* unit test on the route's row builder and on `adaptPaperOpenTrade`; Step 7 UI-navigated (Claude-in-Chrome): for at least one crypto and one xStock open trade, the shown price and distances equal the last exit check's recorded values, and the basis label is visible.

**OBJ-3 — absence is shown as absence.** When the last check had no usable price (basis `none`), or no check has run yet, the row says so (with the reason) instead of falling back to the entry price (`routes.ts:11872`, `paper-trade-adapter.ts:191`) or a midpoint.
*Verify:* unit tests for basis `none`, for a never-checked position, and for a stale record (age shown); Step 7 if such a row occurs in the window, else stated UNEXERCISED.

**OBJ-4 — the Ready to Buy pool shows the price the entry decision reads.** The RTB "current price" column stops showing the queue-time entry level as if it were current. Step 2 traces which price the paper entry decision compares (System Manual §18.0.1: a resting entry buy fills on ask ≤ limit; matrix row 3: the ask) and the column shows that price with its age, or the column is relabelled as the queue-time level if no live entry price is held per signal.
*Verify:* unit test on the `/trading-signals` payload; Step 7 UI-navigated on the Ready to Buy table.

**OBJ-5 — the rule has an owner.** System Manual §18.0.1 gains a **display** row (what the Open Trades price, distances and P&L show, per class), `PRICING_DATA_ARCHITECTURE.md:415` item 5 is answered with a pointer to it, and SIM §2.1.2 records the new field and its readers.
*Verify:* Step 10 tier ledger; Langston reads the rows.

## 6. Questions for Langston (and Kyle where marked)

- **Q-1 — unrealized P&L and portfolio value: trigger side or midpoint?** Kyle's words cover *"display prices … to exit or enter"*; #1152 names unrealized P&L on the exit side. §18.0.1's rule keeps an ESTIMATE of value on the midpoint. My recommendation: on the **Open Trades row**, P&L follows the shown trigger price so the row is internally consistent (what you would book if it closed now); the **header totals** (Portfolio Value, the metrics strip, the mode Dashboard tab) stay on the midpoint as valuation, labelled so. If Langston rules otherwise or reads Kyle's words differently, this is Kyle's call and goes to him as a decision item before Step 2.
- **Q-2 — the exit-cost estimate** (`routes.ts:11924-11937`, estimated exit slippage from `currentPrice`): it prices a hypothetical exit. With OBJ-2 the bid already carries the half-spread; Step 2 checks it is not charged twice in the row's net P&L.
- **Q-3 — live mode.** The route reads paper positions only (`routes.ts:11846`). Live mode's Open Trades should follow the same rule when it runs; this batch makes paper right and leaves a note, unless Langston wants the live path in scope now.

## 7. Step 2 reads (after release-done, each needs PM's clearance)

- **R-1** — the gap today: a sample of recent `[8.8.3-I6][EXIT_EVAL]` / trigger lines per class, the mark vs the trigger price for the same position and tick (median and p95 gap, as % of price). Names the size of what the screen hides.
- **R-2** — `spread_blown` enabled and guard state in staging; share of xStock checks on `bid` vs `mark` vs `none` over a window.
- **R-3** — the Open Trades and Ready to Buy tables as they render now (Claude-in-Chrome), the BEFORE picture.
- **R-4** — database views or functions that read `active_open_positions.current_price` / `unrealized_pnl*` (catalog read via `dt-sql`).

## 8. Out of scope

The main Dashboard and the AI Transparency / AI Command Center pages (Kyle 2026-10-19); the VTS open-trades display; any change to what the TEC exit decision compares; the stored valuation columns' meaning; balance, daily-loss, exposure, sizing and kill-switch math (census §4(b): none reads a position price).
