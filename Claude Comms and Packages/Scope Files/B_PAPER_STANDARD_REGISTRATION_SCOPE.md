# B-PAPER-STANDARD-REGISTRATION — Step 1 scope (r1)

change-class: non_architecture

> **Batch:** `B-PAPER-STANDARD-REGISTRATION` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 8 ("Define 'comfortable in paper' in numbers") · `MASTER_PLAN.md` item 5 (*"Row 8 registration with Langston and 156 Step 1 design; then 8 → 8a → 8b. EARLY."*) · **Owner:** CC-C (ANALYST Claude) + Langston · **Kyle approves the numbers.**
> **What it is for, in one line:** fix the numbers that say "paper is good enough to go live" BEFORE the evidence window opens, so the standard cannot be bent to fit the result.
> **What it changes:** a governance document and analysis tooling only. **No trading code, no settings write, no deploy.**

---

## 0. KD-184 application note (KD-216: apply the method at the start of each calibration step)

This batch sets thresholds and metrics that decide go-live (KD-223(3)), so it runs the approved edge-finding method, `Langston Design Asks/KD-184_edge-finding-method_coltrane_r4.md`, section *"Compare with today's system and define consistently profitable"* (lines 482-506), and the calibration-first plan order `KD-186_calibration-first-plan-order_r4.md` lines 126, 143, 163, 179, 189.

What the method adds that `PAPER_STANDARD_PROPOSAL.md` r12/r13 does not yet carry:

| r4 requirement | r12/r13 today |
|---|---|
| Use the **recorded incumbent**: freeze its dated configuration, paper-book history, starting capital, risk budget, cost basis, open-position treatment, eligible session calendar (r4:484) | absent — r12 grades the window alone |
| Comparison tiers: (1) same-stream replay, (2) matched historical, (3) prospective paper beside the incumbent and cash (r4:486) | absent |
| Session after-cost return = flow-adjusted change in marked equity ÷ starting equity (r4:488) | r12 S2 is per-trade net with a BCa bound on one window |
| **Consistently profitable**: periods close at the earlier of UTC month-end or the 20th filled close; in every rolling six, ≥4 positive, compounded gain over cash above a margin, no period drawdown beyond a limit; attributed P&L by symbol, session, regime, strategy, class (r4:490) | r12 S3 is a k=1 leave-out; S4 is a single-window drawdown |
| Dependence-aware interval on mean session return and on improvement; fixed-calendar sensitivity; overlapping windows are not independent confirmations (r4:492) | partly (BCa per trade) |
| Three separate answers: absolute, vs incumbent, attributed improvement; revert under the registered rule (r4:494) | absent |
| Plan line 189: row 8 thresholds, **87a/155 verified balance and sizing**, fresh frozen dates, net P&L vs cash, incremental return per eligible session at equal risk | sizing basis is stale (objective 6) |

---

## 1. Objectives — each with its PROOF

**OBJ-1 · Reconcile the r12/r13 tests with the r4 consistent-profit definition.** Choose the unit of the headline test (session marked-equity return per r4:488, or per-trade net) and say why; keep r12 S5 (executes like live) and S6 (reporting) where r4 is silent; publish a mapping table r12-test → r4-requirement → r14 clause, with every r12 clause marked kept, replaced or dropped and the reason.
PROOF — instrument: the r14 document's mapping table, read against r4:482-506 and r12 §3. Runs: in the repo at the scope ref. PASS: every r4 bullet in §0 above maps to a named r14 clause, and every r12 S1-S6 clause has a disposition. FAIL: any r4 requirement with no r14 clause, or any r12 clause silently missing.

**OBJ-2 · Freeze the recorded-incumbent receipt.** Name the incumbent (the active paper configuration live at the freeze), its configuration versions, starting capital, risk budget, cost basis, open-position treatment and eligible session calendar, and the denominator for each comparison tier, before any new-book outcome is read.
PROOF — instrument: a committed incumbent receipt (configuration snapshot read by `dt-sql` from `guardrails_v2`, `module_constants` `calibration_epoch`, and the deploy record sha). Runs: staging, read-only. PASS: the receipt's commit time precedes the window anchor, and every field above is filled or marked "not recorded" with the reason. FAIL: any field inferred from a document rather than read from its store, or a receipt dated after the anchor.

**OBJ-3 · Set the minimum improvement, the downside contract and the revert rule.** State what improvement over the incumbent counts, which downside breach reverts a deployed candidate, and how the replaced version is kept (r4:494, r4 plan line 179).
PROOF — instrument: r14 §downside, read against r4:494. PASS: each of the three is a number or a rule a third party can evaluate without the author. FAIL: any "to be decided" left without being named as one of Kyle's decisions in OBJ-9.

**OBJ-4 · Restate the per-class floors from today's rates, and reserve unused real-time dates.** r12 S1 floors (crypto ≥150 closes / ≥21 days; xStock ≥100 / ≥30 days) were set on r12 §2's rates (crypto 7.4/day, xStock 2.9/day). Today's planning rates differ (§3 below). Restate the floors and the expected calendar time per class; reserve the confirmation dates when row 100 opens (r4 plan line 143).
PROOF — instrument: the period-scorecard tool (OBJ-8) run on the planning window. PASS: each floor is stated with its rate source, the expected calendar span, and the six-period r4 scorecard's expected span. FAIL: a floor carried from r12 without its rate re-measured.

**OBJ-5 · Survivor freeze, the count of variants and looks, fresh dates for retuning, linked outcomes kept together** (r4 plan line 143).
PROOF — instrument: r14 §registration ledger. PASS: the ledger names how strategies, looks and variants are counted; states that a material retune burns the reserved dates and requires fresh ones; and keeps linked outcomes (the same signal's entry and exit, a pair of related symbols) inside one unit. FAIL: any of the four absent.

**OBJ-6 · Refresh the standard against the system as it stands today.** The r12 dollar figures rest on the superseded `PAPER-RESET-3000` basis: balance $3,000 and ~$150 a trade (proposal lines 61, 74, 115-116, 126), and S4's drawdown limit of 8 % of balance = $240 (line 121). At r12 the kill switch was also 8 % (`RUNNING_ISSUES.md:2840`), so S4's drawdown bar and the kill switch were the same size; with the switch now at 15 % they are not, and r14 must say which one S4 means. Kyle replaced it on 2026-10-06 with the real Kraken balance (`RUNNING_ISSUES.md:4020`, `:4022`): balance ~$820, `max_position_percent_pct` 5, `max_total_exposure_pct` 100, 20 slots, $39.77 a trade at reset; kill switch 15 % (`:2842`, superseding 8 % at `:2840`); recorded in the System Manual (line 3729). Restate S2's dollar bars and its power numbers, and S4, on that basis. Also carry, as pre-anchor dependencies or named facts: `#1083` (row 8a) and `#1085` (row 8b) open; `#1080` freeze guard open (row 3n.y); `#1087` open; fees per class (`#1010`); `B-ENTRY-GATE`; the `3n` price-side rule; the two balance clocks (`B-BALANCE-SESSION-PAIRING`); rows 87a/155 verified balance and sizing; r13's `ENTRY_GEOMETRY` (b2).
PROOF — instrument: `dt-sql` reads of `guardrails_v2` (paper) at the r14 commit, quoted with the read time, **plus a read of the balance the sizer actually uses** (`getMoneyHeld` and its anchor event, System Impact Map line 855) — `guardrails_v2` holds only the percentages, not the balance; a grep of r14 for `3,000`, `$150`, `$240`, `8 %`. PASS: every dollar figure in r14 is derived from the read values, and the grep returns only historical-context lines labelled as such. FAIL: any live clause still priced on the $3,000 basis.

**OBJ-7 · Fill the Study Framework records** (`STUDY_FRAMEWORK.md` §1-§4): question and decision, population and source, design and controls, measures and decision rules, run and recovery; confirmatory label; trading specifics (fees, spread, achievable size, fill assumptions, after-cost expectancy, downside, coverage); the §3 freeze with a UTC timestamp; amendments append-only.
PROOF — instrument: the r14 study record read field by field against `STUDY_FRAMEWORK.md` §1-§3. PASS: every required field is filled or marked not-applicable with a reason. FAIL: a blank field.

**OBJ-8 · Commit the analysis tooling and dry-run it.** The S5 query, the bootstrap, and a new r4 period-scorecard (period boundaries, session after-cost return, six-period rolling test, concentration) committed with the anchor. Dry-run on the r12 §2 void planning window as a positive control.
PROOF — instrument: the committed scripts run against staging via `dt-sql`. PASS: the dry-run reproduces r12 §2's counts and nets (crypto 103 closes, −$5.74; xStock 41 closes, −$28.43) on the same window, or explains each difference by a named cause; row counts published. FAIL: the control does not reproduce and the gap is unexplained.

**OBJ-9 · Build Kyle's decision pack.** r12 §4 (S2 option A or B; S4 drawdown; whether both classes must pass; the freeze and its carve-out) plus r4's numbers (the margin over cash, the maximum period drawdown, the maximum profit share for concentration, the 4-of-6 convention) — each with a plain-language explanation, the power or calendar cost of each option, and a recommendation.
PROOF — instrument: the pack, read by Langston at Step 4/8 and then sent to Kyle. PASS: every number Kyle owns is listed once, with options, cost and a recommendation. FAIL: a number set in r14 that Kyle owns but the pack omits.

**OBJ-10 · Draw the boundary between row 8 and the row-156 Step 1 design.** Row 8 registers the standard; row 156 designs and runs the confirmation. State which clauses each owns so neither re-decides the other (r4 plan line 126).
PROOF — instrument: a boundary table in r14, mirrored in the row-156 scope when it is written. PASS: no clause owned by both, none owned by neither. FAIL: overlap or gap.

---

## 2. Out of scope
- Running the evidence window (row 156).
- Building `#1083` (row 8a) and `#1085` (row 8b); the `#1080` guard (row 3n.y); `#1087`.
- Any trading-code change, any settings write, any deploy.

---

## 3. Planning numbers — measured, NOT decision-grade

Read 2026-12-06 via `dt-sql`: `closed_trades`, `mode='paper'`, `closed_at IS NOT NULL`, `closed_at` in the last 14 days, by `asset_class`. No `exploration` rows appeared; all rows `organic`.

| class | closes | per day | net | avg notional | sd net / trade | win rate | span |
|---|---|---|---|---|---|---|---|
| crypto_spot | 71 | ~5.1 | −$56.52 | $52.66 | $3.99 | 0.211 | 11-22 22:25Z → 12-06 15:40Z |
| xstock_spot | 247 | ~17.6 | −$47.90 | $51.43 | $1.11 | 0.219 | 11-23 06:15Z → 12-05 00:25Z |

⚠️ **Void under r12 S6:** the window spans several deploys that changed prices, gates or sizing. **Planning input only** — for floors (OBJ-4) and power (OBJ-9). Snapshot rule (CLAUDE.md rule 13): not a decision basis.
Live paper `guardrails_v2` at the same read: `max_position_percent_pct` 5.00, `max_total_exposure_pct` 100.00, `daily_loss_kill_switch_pct` 15.00.
Note the average notional (~$52) sits above the $39.77 reset figure; the sizer reads `getMoneyHeld`, not the reset balance. OBJ-6 states the basis from the live read, not from either number here.

---

## 4. Step 1.a — the architectural read

- **System Impact Map:** the per-mode guardrails source `guardrails_v2` (line 94), the exploration-lane marker that separates `organic` from `exploration` closes (125), closed trades carrying their mode and the uncapped balance readers (144), the per-mode kill switch (214-215), the DB-governed sizing inputs (851) and the `getMoneyHeld` capital source (855). Nothing in this batch changes a component, so no map edit is expected; Step 10 judges it.
- **System Manual:** position sizing, the one rule, with the paper values at the 2026-10-06 reset (3720-3729), and the session-paired circuit-breaker denominator (3833). Where r14's summary lands is judged at Step 10.
- **Contradiction found:** `PAPER_STANDARD_PROPOSAL.md` r12 §1, S2, S4 and §4 price their bars on the $3,000 basis, which the System Manual (3729) and `RUNNING_ISSUES.md` (4020, 4022, 2842) record as superseded. The System Manual is right; the proposal is stale. Folded as OBJ-6.

## 5. Step 1.b — provenance

Behaviour does not change (no code), but the standard decides go-live, so the full read applies.
- **Corpora searched:** git history of the proposal (16 commits, r1-r12 on 2026-09-28/29, then `f89d99651`, `b9bda0787`, `b912be8e8`); `RUNNING_ISSUES.md` (`#1079`, `#1080`, `#1083`, `#1085`, `#1087` cite it); `SPRINT_TO_LIVE_PLAN.md` row 8; KD-184 r4; KD-186 r4; `STUDY_FRAMEWORK.md`; `bridge/canonical/` (no paper-standard material).
- **Introducing commit, verbatim:** `5365f1f16` (2026-09-28): *"PAPER-STANDARD proposal r1: comfortable-in-paper in numbers, for Langston then Kyle — Wave 0 row 8. Measured starting point (active paper, 14 days): crypto organic 103 closes 7.4/day net -$5.74 (per-trade sd $10.70); xStock 41 closes 2.9/day net -$28.43. Six per-class tests (sample, profit bound, consistency, drawdown, execution fidelity, reporting) with window mechanics pre-registered; three decisions named as Kyle's."*
- **Original intent:** Kyle's go-live gate (`POST_AUDIT_ROADMAP.md:37`) — calibrate in paper until comfortable, then proceed — fixed in numbers before the evidence, so it cannot be fitted afterwards.
- **Disposition: (2) relevant, needs updating to today's intent.** The intent stands. Two later decisions overtake the text: the KD-184 r4 method (consistent profit over rolling periods, the recorded incumbent, three separate answers) and Kyle's 2026-10-06 reset to the real Kraken balance.

## 6. Ledger check
`RUNNING_ISSUES.md`: no open entry owns row 8 itself. Entries that depend on it and stay with their own rows: `#1080` (3n.y), `#1083` (8a), `#1085` (8b), `#1087`. `#1081` is closed. No duplicate filed.

## 7. Self-review against the object
Re-read at the ref: the r4 text (482-494), the r4 plan lines, proposal lines 1-15 and 73-129, `RUNNING_ISSUES.md` 2840/2842/4020/4022, System Manual 3729, and the live `dt-sql` reads above. The stale-basis finding rests on those citations, not on memory.
REVIEWER: claim-only · "what other states are consistent with the objects that settle the stale-basis claim?" · three leads: (1) the $240 in the proposal is S4's drawdown limit, not the kill switch — confirmed at proposal lines 97 and 121, OBJ-6 corrected; (2) the database confirms only the three percentages, not the $820 balance — the sizer's balance source is now part of OBJ-6's PROOF; (3) other $3,000-basis lines might exist — re-grepped, all listed in OBJ-6 · re-derived y.
