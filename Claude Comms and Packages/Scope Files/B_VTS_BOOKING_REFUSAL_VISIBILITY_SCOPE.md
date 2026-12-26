# B-VTS-BOOKING-REFUSAL-VISIBILITY — SCOPE (r0.1)

change-class: non_architecture

**Row:** `SPRINT_TO_LIVE_PLAN.md` §4 row 3b (`#1130`). **Owner:** CC-C (ANALYST Claude). **Slot:** PM 20261226T192448Z CC-C position C (Discord `1586491247747670157`), Kyle's direction of Dec 23 ~19:02Z. **Board:** card `PVTI_lAHODmulEM4BfQP4zhVX29E`.
**PM limits for Steps 1-2:** offline only — no code, deploy, staging read or database read; any database read is listed as a Step 2 item for after release-done. A count or report row that could only sit on the main Dashboard stops the batch and goes to PM (the main Dashboard is off-limits until the cleanup phase). Here every surface is the **VTS Filter Diagnostics tab** and its two endpoints — not the main Dashboard.
**All citations at `b8bd35c13`** (on `origin/migration/aws-supabase`) unless stated.

---

## 1. WHAT THE BATCH IS FOR (plain)

The VTS runs a maker-vs-taker comparison: for an entry it books, it may open a "twin" on the other fill mode, so the two can be compared trade for trade. Some entries and some twins are **refused at booking** — no usable ask, an ask already through the trade's own stop or target, a price that cannot size, the entry window, a resting maker that is already marketable. Today those refusals are logged as text lines and either not counted at all (the twins) or counted in a place nobody looks — and on the crypto VTS lane, **counted as "the strategy found nothing"**, which is wrong. If refusals fall more on one fill mode than the other, the paired sample is quietly biased (`#596` representativeness class). The batch makes every booking refusal a count, per class and per reason, with a denominator, shown on the VTS Filter Diagnostics tab. **It changes no trading behaviour** — no gate, threshold or booking rule moves.

## 2. WHAT THE CODE DOES TODAY (measured at the ref)

### 2a. The six entry-booking refusals (#1130 said five; one was added since)
| reason | crypto site (`vts-runner.ts`, inside `generatePhase10Signal` `:1630`) | xStock site (`eval-cycle.ts`) | introduced |
|---|---|---|---|
| `maker_marketable_dropped` | `:2507` | `:1072-1089` | `8a-P4b` |
| `taker_no_entry_ask` | `:2527` | `:1138` | `8a-P4c` 3b, `e8df4c03c` |
| `ask_at_or_through_target` / `ask_at_or_through_stop` | `:2536` (`refuseTakerBooking`, `entry-booking.ts:31-36`) | via `_xRefuseBooking` | `8a-P4c` 3b |
| `entry_window` | `:2545` (`entryWindowRefusalAt`, `entry-window.ts:15,34`) | via `_xRefuseBooking` | **B-ENTRY-GATE (#1224) P3v — postdates #1130** |
| `booked_price_invalid` | `:2553` | `:1212` | `8a-P4c` 3b |

- **xStock lane — counted as a post-signal rejection, correctly staged:** `_xRefuseBooking` (`eval-cycle.ts:1110-1134`) increments `signalsRejectedBySQE`, the per-lane rejected counts, `byStrategy[..].rejected`, writes `nullReasonAggregate[reason]` (+ per-lane), and archives `rejectStage: 'tcl'`, `gate: 'entry_ask'`. The lifetime merge (`scanner.ts:1043-1044`) carries it into `lt`. **But the endpoint's structured `nullReasons` (`routes.ts:7674-7697`) names none of the six, and the panel's `groupDefs` (`vts-filter-diagnostics-panel.tsx:1600-1606`) render only grouped keys** — an ungrouped key surfaces only as a drift on the Section Total (`:1668-1683`). Visible to nobody.
- **Crypto lane — MISCLASSIFIED AS A STRATEGY NULL.** `setNullReason(<reason>)` then `return null` from inside `generatePhase10Signal`; the caller reads the reason (`:6124-6150`) and classifies it with `classifyVtsNullReason` (`VTS_POST_SIGNAL_STAGE`, `:1003`). **None of the six is in that table, so each counts as a TRUE STRATEGY NULL**: `byStrategy[..].nulls++`, `nullReasons.conditionsNotMet++`, and archived to `signal_eval_archive` at `rejectStage: 'strategy_internal'`. The table's own contract says *"Anything absent from the table is a true strategy null"* — and every one of these is emitted **after** the strategy produced a signal. **Same defect shape B-SIZING-DEC-RESTORE 2d fixed for the per-underlying cap** (`6ca9d874d`, quoted in §4). The two lanes therefore count the same refusal two different ways.

### 2b. The twin skips (#1130 said two; the shared function has ten outcomes)
`maybeOpenTwin` (`vts-runner.ts:5483`) is the ONE twin path for both lanes (callers `vts-runner.ts:2762`, `eval-cycle.ts:1491`; SIM `:136`). Every skip is a log line only; **none increments a counter on either lane**:
- `planTwin` skips (`pending-maker-logic.ts:137-238`), logged at `vts-runner.ts:5517-5528`: `marketable_maker`, `policy_forbidden`, `alternate_inadmissible`, `chosen_leg_unpriced`, `no_entry_ask`, `degenerate_fallback`; `twin_disabled` is silent by design.
- Taker-twin booking refusals after the plan (`:5537-5552`): `ask_at_or_through_target`/`_stop`, `entry_window`, `booked_price_invalid`.
- **There is no attempts denominator** either, so even a counted skip could not be read as a share.

## 3. OBJECTIVES

| # | objective | verification (proof written now, before any data) |
|---|---|---|
| **OBJ-1** | **Crypto lane classifies the six entry-booking refusals as post-signal rejections**, stage `tcl` (the stage the xStock lane already archives for them), through the one table `classifyVtsNullReason` reads — so they leave `conditionsNotMet` / strategy-null counts and land in `rejected` + `nullReasonDetail` like the cap reasons. | Unit test over `classifyVtsNullReason` for all six → `{isPostSignalRejection: true, stage: 'tcl'}`; the three original + three cap reasons keep their stages; mutation: drop one key from the table ⇒ its test fails. **FAIL:** any of the six still returns `strategy_internal`. |
| **OBJ-2** | **Every twin skip is counted, per lane, per reason, with an attempts denominator** — one counter set fed from inside `maybeOpenTwin`, so both lanes get it from the one function. `twin_disabled` counted separately (a configuration state, not a refusal). | Unit test drives each of the ten outcomes through `maybeOpenTwin` and reads the counter; attempts = opens + skips; mutation: delete one increment ⇒ its test fails. **FAIL:** any skip branch returns without incrementing. |
| **OBJ-3** | **Both filter-diagnostics endpoints carry the counts as structured rows** — `/api/vts/filter-diagnostics` (crypto, `server/routes/vts.ts:1480`) and `/api/xstocks/filter-diagnostics` (xStock, `server/routes.ts:7203`): `bookingRefusals` (the six, lifetime + last cycle) and `twinSkips` (per reason + attempts). | Route-level test of the response shape; Step 7: the same numbers read back from each endpoint via `dt-api` after deploy. |
| **OBJ-4** | **The VTS Filter Diagnostics panel renders them** — a "Booking refusals" group (the six) and a "Twin skips" row set with the attempts denominator and a share, on both class tabs. Not the main Dashboard, not the AI pages. | Step 7 in Claude-in-Chrome on the VTS Filter Diagnostics tab: the group renders with numbers that match the endpoint; no "--"; the Section Total drift warning does not fire on these keys. |
| **OBJ-5** | Governance: System Impact Map (the VTS null-reason classification + the twin counters, recipe at `:3241` extended), System Manual (where the VTS reject stages and the maker/taker twin comparison are defined), `RUNNING_ISSUES` `#1130` close, the class doc set. | Step 10 tier ledger. |

**Population for any Step 7 number:** both VTS lanes, lifetime accumulator since the deploy that lands this batch (in-memory; a restart empties it — the warm-up is stated, not measured through).

## 4. PROVENANCE (workflow-01 §1.b)

**Corpora searched:** `RUNNING_ISSUES` (`#1130`, `#596`, `#387`, `#1178`, `#1070`), `BATCH_CATALOG`, the B-DIAG-387 and B-SIZING-DEC-RESTORE records, `git log -S` (not path-limited) for each changed object, `bridge/canonical/`.

**Tier 1 — behaviour this batch changes:**
- **`classifyVtsNullReason` / `VTS_POST_SIGNAL_STAGE`** — introduced `6ca9d874d` (2026-09-29), verbatim: *"FINDING-3 (folded). The VTS archived per_underlying_cap (since B67.3) and the two 2d _unavailable_ reasons as strategy nulls, so a config outage read as "the strategy found nothing" in the #1070 population. One exported table, classifyVtsNullReason, now decides both the counter and the archived stage: all three are post-signal rejections at 'tcl'."* **Intent: one table decides counter and archive stage; post-signal reasons belong in it.** The booking refusals arrived the next day (`e8df4c03c`, 2026-09-30) and B-ENTRY-GATE later, without a table row. **Disposition (2): relevant, needs updating to today's reasons.**
- **The twin skip logs in `maybeOpenTwin`** — first `b48aef51f` (2026-07-02, *"P19-B7.2c Step-3: pending maker-fill lifecycle (paper+VTS) + twins + never-filled records"*); shared across lanes by P19-B7.2d (`3e74293e5`, SIM `:136`). Built as diagnostics lines; the comparison they guard became a decision-bearing paired sample with `8a-P4c`. **Disposition (2).**
- **The endpoint `nullReasons` block** — `89adc97f6` (2026-05-11, *"B79.0m.b: per-metric IMF attribution + strategy null-reason capture"*), extended by `1c451f5b5` (2026-06-25, *"B-DIAG-387 (#387): xStock filter-diagnostics Net-EV-floor reject counter fix"*), whose rule is *no hidden gates*: a reason in the aggregate that renders nowhere is an invisible gate (comment `routes.ts:7686-7691`). **Disposition (2).**

**Tier 2 (read only):** `refuseTakerBooking`, `entryWindowRefusalAt`, `bookedQuantity`, `planTwin` — the refusal rules themselves, unchanged. The shared null-reason slot (`null-reason-tracker.ts`) — the crypto read spans awaits (`#1178`); the misattribution counter already exists and this batch does not change the slot.

**`bridge/canonical/`:** consulted. The VTS runner file dates from 2025-12-26 (`c6858658d`); the corpus names it only as the *"Virtual Trade Simulator"* cycle (`DawnTrader_System_Architecture_Execution_Flow.md:187,556,819`; `DawnTrader_Current_State_Reference.md:118,296`). **No coverage of null-reason classification, twins or booking refusals** — those objects are 2026-05 to 2026-11 work.

**Ledger check (§9.5(b-ii)):** no decision found that intends booking refusals to count as strategy nulls or twin skips to go uncounted; `#1130` itself is Langston's rule-24 outcome (2) placement.

## 5. ARCHITECTURAL READ (workflow-01 §1.a)
- **System Impact Map:** `:136` (shared `maybeOpenTwin`), `:3225-3241` (B-DIAG-387 and the surfacing recipe — this batch follows it for xStock and needs its crypto equivalent written). **Silent** on `classifyVtsNullReason` and on twin skips — a governance gap this batch closes.
- **System Manual:** `:614` (lane parity of the maker/taker lifecycle). **Silent** on the VTS reject-stage table and on twin-skip accounting — flagged; written at Step 10.
- **Edge-finding method (KD-184):** loaded and judged **not applicable** — no threshold, gate, score or calibration value changes; this is counting and display. One caveat for Step 2: OBJ-1 changes the `rejectStage` of FUTURE `signal_eval_archive` rows for six reasons on the crypto lane; Step 2 censuses every reader of that stage before the change.

## 6. JUDGEMENT CALLS FOR LANGSTON TO ATTACK
1. **Twin census widened from two to all ten outcomes.** `#1130` named the two taker-twin booking refusals; counting two of ten would be the partial-census failure (a share with eight unseen numerators). Recommendation: all ten, `twin_disabled` separate.
2. **OBJ-1 folded in (disposition 1), not filed.** `#1130` framed the problem as "counted nowhere anyone looks"; at the ref the crypto lane counts them as strategy nulls, which this batch's own counts depend on (a refusal cannot be both a strategy null and a booking refusal). Same shape as the 2d fix; same table.
3. **Other crypto post-signal reasons absent from the table** — `price_past_stop`, `price_past_target`, `reentry_cooldown`, `fill_policy_rejected`, `identical_setup_suppressed`, `strong_trend_lane_conflict` and others emitted after a signal (`vts-runner.ts:2041-2459`) also fall to strategy null. **Recommendation: NOT in this batch** — Step 2 lists them with their emit sites, and they go to PM as a proposal for Kyle's list (CLAUDE.md §9.4, 2026-10-19). Folding them widens the archive-stage change beyond row 3b's object.
4. **xStock counts these under `signalsRejectedBySQE`** — the VTS has no SQE; a label mismatch, not a count error. Not touched here; noted for the same proposal.

## 7. STEP 2 ITEMS (offline now, database reads after release-done — tell PM first)
- Census: every writer and reader of `VTS_POST_SIGNAL_STAGE`, `nullReasonDetail`, `conditionsNotMet`, `signal_eval_archive.reject_stage`; every caller of `maybeOpenTwin`; both endpoints; the panel.
- **After release-done (PM first):** a `dt-sql` read of `signal_eval_archive` counting crypto VTS rows by `gate_decision->>'reason'` for the six reasons at `reject_stage = 'strategy_internal'` over a stated window — the size of the misclassification; and the xStock rows at `tcl`/`entry_ask` as the control. Twin skips have no stored record, so their rate is unmeasurable until OBJ-2 ships — stated as such.
