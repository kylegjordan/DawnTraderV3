# B-PAPER-STANDARD-REGISTRATION — Step 1 scope (r3)

change-class: non_architecture

> **Batch:** `B-PAPER-STANDARD-REGISTRATION` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 8 ("Define 'comfortable in paper' in numbers") · `MASTER_PLAN.md` item 5 (*"Row 8 registration with Langston and 156 Step 1 design; then 8 → 8a → 8b. EARLY."*) · **Owner:** CC-C (ANALYST Claude) + Langston · **Kyle approves the numbers.**
> **What it is for, in one line:** fix the numbers that say "paper is good enough to go live" BEFORE the evidence window opens, so the standard cannot be bent to fit the result.
> **What it changes:** a governance document and analysis tooling only. **No trading code, no settings write, no deploy.**
> **r2 (2026-12-06):** folds Langston's Step-1 CHANGES-NEEDED (Discord `1579259202751176781`): the blocker (OBJ-6 named a superseded balance, and an automatic re-anchor is a void path no detector sees) and four corrections (S4's denominator and the HOLD; the evidence-tier clause in OBJ-3/OBJ-10; who reserves the dates in OBJ-4; the pinned control window in OBJ-8).
> **r3 (2026-12-06):** folds Langston's round-2 CHANGES-NEEDED (Discord `1579263786223673418`), all inside OBJ-6: point 5's false inference deleted; point 4 now decides segment-or-void with its criterion; the `#1080` am.2 freeze carve-out's $145 gets a disposition and the grep patterns that see it. His three Step-2 carries are folded too (`#1171` count, the `getMoneyHeld` retention read-site, the v6 line for Kyle's pack).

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
**Also register the minimum evidence tier for each of the three answers** (r2, Langston). r4 says a forward period alone cannot carry attribution (*"Pair the forward-period comparison with same-stream or matched historical evidence before attributing an incremental gain"*; KD-186 r4:126, *"A forward period alone retains its period confounding"*). So r14 states, per answer, the lowest tier that can carry it: the absolute answer may rest on tier 3 (prospective paper); the vs-incumbent and attributed-improvement answers need tier 1 or 2, and evidence that reaches only tier 3 yields the absolute answer plus **"data-blocked on attribution"** — never a passed improvement number. Row 156 stamps which tier its evidence actually reached; it does not decide which tier suffices.
PROOF — instrument: r14 §downside and §evidence-tier, read against r4:494 and KD-186 r4:126. PASS: each of the three is a number or a rule a third party can evaluate without the author, and each answer names its minimum tier and its tier-3-only outcome. FAIL: any "to be decided" left without being named as one of Kyle's decisions in OBJ-9, or an improvement number that a tier-3-only read could satisfy.

**OBJ-4 · Restate the per-class floors from today's rates, and reserve unused real-time dates.** r12 S1 floors (crypto ≥150 closes / ≥21 days; xStock ≥100 / ≥30 days) were set on r12 §2's rates (crypto 7.4/day, xStock 2.9/day). Today's planning rates differ (§3 below). Restate the floors and the expected calendar time per class; reserve the confirmation dates when row 100 opens (KD-186 r4:143, *"Reserve dates when 100 opens, freeze survivors before reading confirmation outcomes"*; also :124, :126). **Who holds the pen (r2, Langston):** row 100 is CC-B's and queued behind 99/121/101m (KD-186 r4:190, `SPRINT_TO_LIVE_PLAN.md`), so r14 names CC-C (this row's owner) as the session that reserves the dates on the trigger *row 100's Step 1 opens*, recording them in r14's registration ledger (OBJ-5) with a commit sha, and asks CC-B to cite that record in the row-100 scope.
PROOF — instrument: the period-scorecard tool (OBJ-8) run on the planning window. PASS: each floor is stated with its rate source, the expected calendar span, and the six-period r4 scorecard's expected span; the date reservation names its owner, trigger and record. FAIL: a floor carried from r12 without its rate re-measured, or a reservation with nobody holding the pen.

**OBJ-5 · Survivor freeze, the count of variants and looks, fresh dates for retuning, linked outcomes kept together** (r4 plan line 143).
PROOF — instrument: r14 §registration ledger. PASS: the ledger names how strategies, looks and variants are counted; states that a material retune burns the reserved dates and requires fresh ones; and keeps linked outcomes (the same signal's entry and exit, a pair of related symbols) inside one unit. FAIL: any of the four absent.

**OBJ-6 · Refresh the standard against the system as it stands today.** The r12 dollar figures rest on the superseded `PAPER-RESET-3000` basis: balance $3,000 and ~$150 a trade (proposal lines 61, 74, 115-116, 126), and S4's drawdown limit of 8 % of balance = $240 (line 121). Kyle replaced that on 2026-10-06 with the real Kraken balance (`RUNNING_ISSUES.md:4020`, `:4022`; System Manual line 3729): ~$820, `max_position_percent_pct` 5, `max_total_exposure_pct` 100, 20 slots, $39.77 a trade at reset; kill switch 15 % (`:2842`, superseding 8 % at `:2840`).
**r2 — that reset is itself superseded, and r14 must not rebase onto it (Langston's blocker, re-derived by CC-C).** Three balances are in play:

| value | what it is | read |
|---|---|---|
| $820.00 | Kyle's 2026-10-06 operator anchor, v5 `measurement_override` | `portfolio_anchor_events`, paper |
| $824.11 | **current anchor, v6 `auto_divergence`, 2026-11-20T07:41:46Z**, written with no operator act | same table |
| **$1,026.60** | **what the sizer uses** — `getMoneyHeld` = anchor + entry cost of the 13 positions open at the anchor ($332.17) + realized since (−$129.68, 313 closes) | `MONEY_HELD` log line, 2026-12-06T22:13:27Z |

At the live guardrails (5 / 100 / 15), the 5 % position cap on $1,026.60 is ≈ $51 a trade, which is why §3 saw ~$52 average notional. $39.77 is stale.
Therefore r14:
1. **Keeps the bars in % of trade size** (where r3 already put them, proposal :118). Any dollar figure is an illustration stamped with its read time and its balance basis, never a bar.
2. **S4 means two separate conditions, as it always did** (proposal :97, conjunctive): a drawdown limit **and** no kill-switch trip. The 8 % ≡ 8 % at r12 was coincidence. S4's drawdown denominator is the window's **frozen starting capital from the OBJ-2 receipt**, fixed for the window — consistent with r4:488 (return ÷ starting equity). It is **not** a share of `getMoneyHeld`, which contains realized P&L and would move with the drawdown it measures (the defect that removed r1's S3, proposal :96); and **not** the kill switch's percentage, which runs on a different horizon and the session-paired clock (System Impact Map :855).
3. **Carries the HOLD of record** (proposal :122): S4's bar is set from a measured first week at 20 open, before the anchor. The kill-switch half has already executed (8 % → 15 % on Langston's measurement, `RUNNING_ISSUES.md:2842`); the S4 half stands and goes to Kyle via OBJ-9 as a measurement to take, not arithmetic on a new balance.
4. **Adds a third void path: any anchor event inside the window.** A re-anchor moves `getMoneyHeld` and therefore sizing (a §3 step-1 void category of the proposal), but the `#1080` freeze guard refuses only deploys and the proposal's :125 carve-out stamps only settings writes; an `auto_divergence` re-anchor is neither (`friction-divergence-evaluator.ts:194` calls `reanchorToLive` with no operator act). **r3 — the rule, decided (Langston round 2):** the window **segments by default** at any `portfolio_anchor_events` row — closes keep counting toward the OBJ-4 floors, each segment is reported with its own sizing basis, and S4's denominator stays the OBJ-2 frozen capital. It **voids** only when one anchor event moves `getMoneyHeld` by more than **X % of the OBJ-2 frozen capital**. X is Kyle's number and is listed in OBJ-9; CC-C's recommendation is **10 %**, because realized P&L alone already moved the sizing base by 11 % in the 16 days since v6 (−$129.68 on $1,156.28, the 22:13:27Z `MONEY_HELD` line), so a smaller re-anchor is inside the drift the window already carries. Measured, the paper ledger (`portfolio_anchor_events`, 6 rows) shows two `auto_divergence` events in four months: v4 2026-08-12 ($2,250.00 → $824.11) and v6 2026-11-20T07:41:46Z ($820.00 → $824.11, $4.11, 0.5 % of the anchor balance). The criterion is the move in `getMoneyHeld` across the event, not the anchor-balance delta — a re-anchor also resets the straddler term and the realized-since sum — so the detector records the `MONEY_HELD` value just before and just after each event. v6's `getMoneyHeld` move cannot be measured from logs: the `MONEY_HELD` line is written to the short-lived out stream, whose oldest archive starts 2026-11-29. Unmeasured. The detector requirement rides `#1080`'s Step 1, by the precedent of proposal :125(iv). Whether a −0.0044 bps divergence should have fired v6 (the min-notional leg is the other trigger) is a question for that row, not a claim here.
5. **Records that the straddler term is constant for the life of an anchor:** `getStraddleEntryCostAt` (`storage.ts:3839-3851`) sums positions opened before and still open at the anchor instant, whatever happens to them later, so the $332.17 moves only on a re-anchor; their later results enter through realized P&L. **r3:** only that term is constant. `getMoneyHeld` itself drifts with every close (`guardrail-settings.ts:213-214`: balance + straddler cost + realized since the anchor; −$129.68 over 313 closes), which is why point 2 refuses it as a denominator.
6. Flags KD-186 r4:142's "$820 balance/anchor reset" wording to its owner through PM for an append-only correction (same fact). **r3:** the same append-only list carries `#1171` (`RUNNING_ISSUES:11170`), which says the paper auto re-anchor has fired once; it has fired twice (v4, v6).
7. **r3 — the freeze carve-out is priced on a dead basis, and r14 gives it a disposition (Langston round 2).** Proposal :125(ii) and `#1080` amendment 2 (`RUNNING_ISSUES:10442`) allow a `max_position_percent_pct` write *"only to restore the normal-posture size to $145"*. On the 2026-10-06 basis that cannot be met: 20 slots × $145 = $2,900 against a $1,026.60 book at 100 % exposure. **Disposition 1 (folded here) plus 2 (added to `#1080`'s batch):** r14 restates the carve-out in percent — a write is allowed only to restore `max_position_percent_pct` to its normal-posture value, 5 — and **the same commit** appends that correction to `#1080` am.2, append-only, so the detector spec and the proposal never disagree. The carve-out goes to Kyle via OBJ-9 in that form. Its blind spot (an `auto_divergence` re-anchor moves trade size with no settings write, so the :125(i) write stamp cannot see it) is covered by point 4's anchor-event rule.

Also carry, as pre-anchor dependencies or named facts: `#1083` (row 8a) and `#1085` (row 8b) open; `#1080` freeze guard open (row 3n.y); `#1087` open; fees per class (`#1010`); `B-ENTRY-GATE`; the `3n` price-side rule; the two balance clocks (`B-BALANCE-SESSION-PAIRING`); rows 87a/155 verified balance and sizing; r13's `ENTRY_GEOMETRY` (b2). **r3 read-site:** `getMoneyHeld` throws `MONEY_HELD_UNAVAILABLE` once the anchor's age reaches `data_lifecycle/closed_trades.hot_retention_days` (`guardrail-settings.ts:204-207`; 365 today, one row, unchanged since 2026-08-06). `B-DB-SIZE-RELIEF` is in observation on retention, and a cut inside the window does not void it — it stops sizing.
PROOF — instrument: `dt-sql` reads of `guardrails_v2` (paper) and `portfolio_anchor_events` (paper, newest first) at the r14 commit, quoted with the read time, plus the latest `MONEY_HELD` log line (it is written to the app's **out** stream, `out.log`, which keeps only days — read it at the r14 commit); a grep of r14 and of `#1080` am.2 for `3,000`, `$150`, `$240`, `820`, `39.77`, `145`, `140-150`. PASS: every live clause is in % of trade size or tied to the OBJ-2 frozen capital; every dollar figure is stamped with read time and basis; the anchor-event void is stated with its detector home; the grep returns only labelled historical or illustration lines. FAIL: any live clause priced on the $3,000 or the $820 basis (the carve-out's $145 included), the proposal and `#1080` am.2 disagreeing, or a window rule that cannot see a re-anchor or leaves segment-versus-void undecided.

**OBJ-7 · Fill the Study Framework records** (`STUDY_FRAMEWORK.md` §1-§4): question and decision, population and source, design and controls, measures and decision rules, run and recovery; confirmatory label; trading specifics (fees, spread, achievable size, fill assumptions, after-cost expectancy, downside, coverage); the §3 freeze with a UTC timestamp; amendments append-only.
PROOF — instrument: the r14 study record read field by field against `STUDY_FRAMEWORK.md` §1-§3. PASS: every required field is filled or marked not-applicable with a reason. FAIL: a blank field.

**OBJ-8 · Commit the analysis tooling and dry-run it.** The S5 query, the bootstrap, and a new r4 period-scorecard (period boundaries, session after-cost return, six-period rolling test, concentration) committed with the anchor. Dry-run on the r12 §2 void planning window as a positive control.
**Pinned control window (r2, Langston pre-ran it): `closed_at` in `[2026-09-15, 2026-09-29)`.** Crypto reproduces exactly (103 closes, −$5.74). xStock returns 40 closes, −$24.19 against r12's 41 (40 filled), −$28.43: r12 accounts for the row but not the **$4.24**. `pnl` and `net_pnl` agree across the window, so the `#415` gross/net split is not the cause. Step 2 names the residual's cause before the tooling is trusted.
PROOF — instrument: the committed scripts run against staging via `dt-sql` on the pinned window. PASS: crypto reproduces 103 / −$5.74; xStock's 1-row and $4.24 differences are each explained by a named, cited cause; row counts published. FAIL: the control does not reproduce and the gap is unexplained.

**OBJ-9 · Build Kyle's decision pack.** r12 §4 (S2 option A or B; S4 drawdown; whether both classes must pass; the freeze and its carve-out) plus r4's numbers (the margin over cash, the maximum period drawdown, the maximum profit share for concentration, the 4-of-6 convention) **and (r3) X, the anchor-move share above which a window voids (OBJ-6 point 4)** — each with a plain-language explanation, the power or calendar cost of each option, and a recommendation.
**r3 — one plain line for the pack:** the $820 Kyle set on 2026-10-06 (anchor v5, `measurement_override`) was moved to $824.11 on 2026-11-20 by v6 with no operator act; he owns the freeze and the carve-out, so the mechanism that moves sizing behind them is stated to him.
PROOF — instrument: the pack, read by Langston at Step 4/8 and then sent to Kyle. PASS: every number Kyle owns is listed once, with options, cost and a recommendation. FAIL: a number set in r14 that Kyle owns but the pack omits.

**OBJ-10 · Draw the boundary between row 8 and the row-156 Step 1 design.** Row 8 registers the standard; row 156 designs and runs the confirmation. State which clauses each owns so neither re-decides the other (r4 plan line 126).
The split matches KD-186 r4:189 (*"Register the consistent-profit definition and downside criteria under 8 and the confirmation design under 156 Step 1"*). **r2:** the minimum evidence tier per answer (OBJ-3) is row 8's; row 156 only stamps the tier its evidence reached. The date reservation (OBJ-4) is row 8's; the run on those dates is row 156's.
PROOF — instrument: a boundary table in r14, mirrored in the row-156 scope when it is written. PASS: no clause owned by both, none owned by neither — the evidence-tier clause and the date reservation are listed explicitly. FAIL: overlap or gap.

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
The average notional (~$52) is not void-window noise: it is the correct output of the live basis, `getMoneyHeld` = $1,026.60 on anchor v6 (OBJ-6). $39.77 is stale. **Step 2 settles the balance source** for every bar before any number is restated.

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

**r2 (Langston round 1, `1579259202751176781`):** CHANGES-NEEDED, folded above — OBJ-6 rewritten (three balances, % bars, S4's frozen denominator, the HOLD, the anchor-event void path, the straddler term), OBJ-3 + OBJ-10 (minimum evidence tier), OBJ-4 (who reserves the dates), OBJ-8 (pinned control window, the $4.24 residual), §3 (balance source settled at Step 2). Re-derived by CC-C at the object: the `MONEY_HELD` line (22:13:27Z; **r3 correction:** the line is in `out.log` — 850 lines at 22:34Z, 0 in `error.log` — not the reverse as r2 said); `portfolio_anchor_events` paper v3-v6; `getMoneyHeld` (`guardrail-settings.ts`), `getStraddleEntryCostAt` (`storage.ts:3839`), `friction-divergence-evaluator.ts:194`; `closed_trades.hot_retention_days` = 365, so anchor v6 does not age out of `getMoneyHeld` inside any planned window. Langston's xStock control numbers are his read, not re-run here: `NOT RE-READ` by CC-C.

Re-read at the ref: the r4 text (482-494), the r4 plan lines, proposal lines 1-15 and 73-129, `RUNNING_ISSUES.md` 2840/2842/4020/4022, System Manual 3729, and the live `dt-sql` reads above. The stale-basis finding rests on those citations, not on memory.
REVIEWER: claim-only · "what other states are consistent with the objects that settle the stale-basis claim?" · three leads: (1) the $240 in the proposal is S4's drawdown limit, not the kill switch — confirmed at proposal lines 97 and 121, OBJ-6 corrected; (2) the database confirms only the three percentages, not the $820 balance — the sizer's balance source is now part of OBJ-6's PROOF; (3) other $3,000-basis lines might exist — re-grepped, all listed in OBJ-6 · re-derived y.

**r3 (Langston round 2, `1579263786223673418`):** CHANGES-NEEDED, three items in OBJ-6, folded above (points 4, 5, 7; PROOF grep set; OBJ-9 X and the v6 line); Step-2 carries folded (point 6 `#1171`, the retention read-site). Re-derived by CC-C: `guardrail-settings.ts:204-214`; the `MONEY_HELD` line at 22:34:28Z (anchor v6, $824.11 + $332.17 straddlers, −$129.68 over 313 closes, $1,026.60); the out-stream archive reach (oldest 2026-11-29). The anchor-ledger rows v4/v6 and `RUNNING_ISSUES:10442`/`:11170` are Langston's reads this round: `NOT RE-READ` by CC-C.
