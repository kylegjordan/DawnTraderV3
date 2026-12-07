# B-PAPER-CONFIRMATION-RUN — Step 1 scope (r2)

change-class: non_architecture

> **Batch:** `B-PAPER-CONFIRMATION-RUN` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 156 (roadmap 19-11, §19.1 Paper Trading Run) · `MASTER_PLAN.md` item 5 (*"Row 8 registration with Langston and 156 Step 1 design; then 8 → 8a → 8b. EARLY."*; KD-215 lets 156 Step 1 start early) · **Owner:** CC-C (ANALYST Claude) + Langston · **Kyle approves the decision the run produces.**
> **What it is for, in one line:** design, now, the frozen paper confirmation run that later tests the tuned trading policy on dates set aside in advance, so the result cannot be fitted to the evidence.
> **What it changes:** a study design and its records. **No trading code, no settings write, no deploy at Step 1.** The run itself is later: it loads a frozen policy into paper mode and grades the whole book.
> **Timing:** Step 1 now (KD-215). Step 2 opens only when its inputs exist: row 8's registered standard, row 100's reserved dates, frozen survivors from discovery, and row 155's sizing. Until then this scope is the design of record.
> **r2 (2026-12-07):** folds Langston's Step-1 SENT BACK (Discord `1579269985895719247`, ruled at `aabf5ecf1`): F1 (OBJ-2: a non-session is never a data point; the xStock holiday source is named at the freeze), F2 (§3's chain carries `#1080` / row 3n.y), F3 (OBJ-3 and OBJ-8: the KD-56 `DEPLOY_WINDOWS.jsonl` open row is a Step-2 artifact; `#1080` narrowed to the two arms `dt-deploy` cannot see), F4 (new OBJ-12: anchor-event segmentation readout; era includes the anchor segment; OBJ-11 gains the void/segmentation and revert rows), attack point 1 (OBJ-4: the tier a paper-only run can reach per answer, the start/wait rule, and the mapping to KD-184 r4:220's grades), the nit (full paths) and §7 (row 8 was at r3, not r2). Row 8 now stands at r5 (`eae5aa070`, Step-2 PROCEED `1579287916516081685`); its condition C-1 makes the void criterion a magnitude, and OBJ-12 follows it.

---

## 0. KD-184 application note (KD-216)

This batch judges a calibrated policy against a go-live standard (KD-223(3)), so it runs the approved method, `Langston Design Asks/KD-184_edge-finding-method_coltrane_r4.md` (row 156 at line 220; the registers at 128-138), under the calibration-first order `KD-186_calibration-first-plan-order_r4.md` lines 111, 115, 117, 124, 126, 143, 163, 179, 189.

| r4 requirement | where this scope carries it |
|---|---|
| Question: *"Does the frozen combined policy earn a consistent after-cost profit over eligible sessions and improve on the incumbent within the agreed risk limits?"* (KD-184 r4:220) | OBJ-5, OBJ-6 |
| Population: all reserved eligible paper sessions across tested products, including no-trade days (KD-184 r4:220) | OBJ-2 |
| Entry: a frozen survivor and its conflict record; both channels, full-set interference, incumbent parity; a missing fee, choice set, price ladder or state-isolation proof holds only the affected claim (KD-186 r4:115) | OBJ-1, OBJ-4 |
| Freeze survivors and the incumbent receipt with its denominator before reading confirmation outcomes; count strategies, looks and variants; material retuning needs fresh dates (KD-186 r4:143) | OBJ-3, OBJ-7 |
| Measures at comparable risk, depth, capital and slots: net per fill and per eligible opportunity, downside, each survivor's incremental contribution; one-book marked return vs cash and the recorded incumbent by class, exposure and era (KD-186 r4:126, :143) | OBJ-5 |
| Three answers; a forward period alone keeps its period confounding; attribution by same-session incumbent replay or supported shadow comparison, with carryover and unmatched periods (KD-186 r4:126, :143) | OBJ-6 |
| Inputs: row 8 thresholds, 87a/155 verified balance and sizing, fresh frozen dates, exposure and drawdown, net P&L vs cash, incremental net return per eligible session at equal risk with capital carryover; revert if risk fails, keep the incumbent if gain is uncertain, new theories return to discovery, a preregistered dial takes its own fresh KD-56 window (KD-186 r4:163) | OBJ-8, OBJ-9 |
| Losing and winning profiles inform the next version (KD-186 r4:143) | OBJ-9 |

---

## 1. Objectives — each with its PROOF

**OBJ-1 · Entry rule for a survivor.** A strategy, filter or selector change enters the run only as a frozen survivor carrying its version id, its conflict record (what it overlaps, competes with or displaces in the combined policy) and a passed full-set interference check (KD-186 r4:115, :126). The combined policy is graded as one book; each survivor is also graded for its own increment.
PROOF — instrument: the entry table in the study record. PASS: every policy element live during the run has a row with version id, conflict record and interference result, and no element is live without one. FAIL: an element in the paper configuration at the run start with no entry row.

**OBJ-2 · Run on the reserved dates, over the whole population.** The run uses the confirmation dates row 8 reserves when row 100's Step 1 opens (row 8 OBJ-4) — no others. Every eligible paper session in those dates counts, across every tested product, **including no-trade days and cash** (KD-184 r4:220). A date already used to tune anything is removed and the removal recorded.
**r2 (F1): a non-session is not a data point.** An eligible session is one on the session calendar frozen in the incumbent receipt (row 8 OBJ-2, KD-184 r4:484); r4:488 defines its return. For xStock a US market holiday is not a session with zero return — it is not a session, and admitting it depresses both the six-period consistency test and the per-eligible-opportunity denominator. The holiday source is `B-XSTOCK-HOLIDAY-CALENDAR` (`#392`, KD-122, sprint row 166b1, Wave B2). The freeze names that calendar by ref; if row 166b1 has not landed by the freeze, Step 2 names the substitute source and commits it as a file at the freeze, so the calendar is pinned by ref either way.
PROOF — instrument: the session list in the study record against row 8's reservation record (by commit sha). PASS: the graded sessions equal the reserved sessions less recorded removals, every graded session is on the frozen calendar, and no-trade sessions are present with zero trades. FAIL: a graded session not reserved, a reserved session silently missing, no-trade days dropped, **or a graded session that is not an eligible session (e.g. an xStock market holiday)**.

**OBJ-3 · Freeze before reading.** The survivors, the combined policy, the incumbent receipt (row 8 OBJ-2) and the denominator of every comparison are committed before any confirmation outcome is read (KD-186 r4:143). An amendment after the freeze is appended with its UTC time, author, reviewer and what had been seen (`STUDY_FRAMEWORK.md` §3).
**r2 (F3): the window is filed in the deploy-window register.** KD-56 (`B-DEPLOY-WINDOW-GUARD`, closed 2026-12-02): `dt-deploy` reads `1-system-manual/DEPLOY_WINDOWS.jsonl` before every staging deploy and refuses inside an open window unless the deploy names it, and each batch files its window at pre-registration, gated by Langston. Step 2 files this run's `open` row (batch, owner, start, end or ending event, what a deploy would disturb) and the freeze commit cites it, so the freeze rests on a gated record and not on commit times alone.
PROOF — instrument: git. PASS: the freeze commit's time precedes the start of the first reserved session, this batch's `open` row is in `DEPLOY_WINDOWS.jsonl` at the freeze commit with its start no later than the first reserved session, and every later change to the record is an appended amendment. FAIL: any frozen field edited in place, a freeze dated after the first session, or no `open` register row.

**OBJ-4 · Both channels, kept apart, each claim held on its own missing input.** The run observes the frozen policy in paper mode and, where the claim needs it, in the VTS, concurrently (KD-186 r4:115, :117). It requires a state-isolation proof between the two, and incumbent parity (the incumbent's figures come from the same stream where estimable). A missing fee, choice set, price ladder or isolation proof **holds only the claim it affects**; other qualified cells continue.
**Dependency, not an objective:** the concurrent paper/VTS arm needs the operating simulator and cross-arm checker, which KD-186 r4:117 names as a new build whose placement is PM's slot check and then Kyle's. This scope does not file it. Until it is placed and built, the run is paper-only, and every claim needing the VTS arm is held with that reason.
**r2 (attack point 1): what a paper-only run can reach, stated before the run.** Row 8 OBJ-3 sets the minimum tier per answer: tier 3 (prospective paper beside the incumbent and cash) can carry answer (1); answers (2) and (3) need tier 1 (same-stream replay) or tier 2 (matched historical). If the simulator is the only route to tier 1 or 2, a paper-only run yields answer (1) plus "data-blocked on attribution", and OBJ-9's "keep the incumbent if the gain is uncertain" then fires by construction — a cost of the design, not a measurement. KD-186 r4:126's supported shadow comparison, or the matched-historical route, may reach tier 2 without the simulator; whether it does is a Step-2 read once r14 exists. **Start/wait rule:** Step 2 publishes, per answer, the tier a paper-only run can reach and by which route. If answers (2) and (3) are reachable without the simulator, the run starts paper-only. If not, the choice — wait for the simulator, or start paper-only with answers (2) and (3) declared data-blocked in advance — goes to Kyle in OBJ-9's plain-language form **before the freeze**, never after the readout. **Grade mapping (KD-184 r4:220 hands row 156 its own grades):** a claim about the frozen book's own reconciled record is *Decision-exact* when its actual decisions and marks reproduce; a claim about what a different policy would have earned on the same sessions (the incumbent replay, the attributed increment) is *Fill-bounded*. Each answer's stamp carries both the row-8 tier and the r4:220 grade.
PROOF — instrument: the per-claim hold list in the readout. PASS: every claim is either graded or held with its named missing input; the isolation proof is cited for every two-channel claim; the per-answer reachable-tier table exists before the freeze. FAIL: a two-channel claim graded without an isolation proof, a whole readout withheld for a missing input that affects one cell, or a paper-only run started without the reachable-tier table (and, where answers (2) and (3) are unreachable, without Kyle's recorded choice).

**OBJ-5 · Measure on row 8's definitions, never new ones.** Using the r14 definitions and the row 8 period-scorecard tool (row 8 OBJ-1, OBJ-8): session after-cost return, the six-period consistent-profit test, drawdown, concentration; net outcome per fill **and** per eligible opportunity at comparable risk, depth, capital and slots; each survivor's incremental contribution; the one-book marked return against cash and the recorded incumbent, by class, exposure and era (KD-186 r4:126, :143; KD-184 r4:220). **Era includes each anchor segment (OBJ-12)** — no measure is pooled across an anchor event.
PROOF — instrument: the committed scorecard run against the reserved sessions. PASS: every measure listed is published per class, with its denominator and population. FAIL: a measure defined in this batch that differs from r14, or a figure without its population.

**OBJ-6 · Three answers, each stamped with the evidence tier it reached.** (1) Absolute: did the book earn a consistent after-cost profit? (2) Against the incumbent. (3) Attributed improvement, by same-session incumbent replay or a supported shadow comparison, including carryover and unmatched periods (KD-186 r4:126, :143). Row 8 sets the minimum tier per answer (row 8 OBJ-3); this batch only **stamps the tier its evidence reached**. Evidence that reaches only tier 3 gives the absolute answer plus "data-blocked on attribution", never a passed improvement number.
PROOF — instrument: the readout. PASS: three separate answers, each with its tier stamp and the r14 minimum it was checked against. FAIL: a merged answer, or an improvement number resting on tier 3 alone.

**OBJ-7 · Carry the search history into the confirmation.** The number of strategies, looks and variants tried, taken from the discovery register (KD-184 r4:134), sets the confirmation's error allowance (KD-186 r4:143). Linked outcomes (one signal's entry and exit; related symbols) stay inside one unit (row 8 OBJ-5). A material retune during the run burns the reserved dates and needs fresh ones.
PROOF — instrument: the trials table in the study record, citing the discovery register by ref. PASS: the counts are present and the allowance follows from them as r14 states. FAIL: a confirmation interval computed as though the survivor were the only thing tried.

**OBJ-8 · Pin every input by ref at the freeze.** Row 8's registered thresholds (r14); row 87a's verified balance; row 155's sizing and shared-slot findings; the risk settings at equal risk with capital carryover (KD-186 r4:163); row 8's void rules, including any `portfolio_anchor_events` row inside the window (row 8 OBJ-6 point 4). **r2 (F3) — the detectors, by what they see:** deploys are seen by KD-56's register (this batch's `open` row in `1-system-manual/DEPLOY_WINDOWS.jsonl`, OBJ-3); the two arms `dt-deploy` cannot see are `#1080`'s (`B-PAPER-WINDOW-FREEZE-GUARD`, row 3n.y), narrowed to them: the `#1080` amendment 2 settings-write path (`max_position_percent_pct` and any other guardrail write) and the anchor-event detector row 8's segment-or-void rule rides on.
PROOF — instrument: the input table in the freeze commit. PASS: each input named with its commit sha or read time. FAIL: an input cited by description only, or a run started while a void rule has no detector.

**OBJ-9 · Close with a decision, on row 8's rules.** Apply the registered rules: revert if risk fails; keep the incumbent if the gain is uncertain; a survivor that passes is kept; a new theory from the run returns to discovery; a preregistered dial inside an approved model takes its own fresh KD-56 window (KD-186 r4:163). Record what the losing and winning profiles imply for the next version (r4:143). The decision goes to Kyle in plain language.
PROOF — instrument: the decision entry in the study record (`STUDY_FRAMEWORK.md` §4: readout, then decision). PASS: the record ends with a decision taken under a named rule, and failures are published. FAIL: a readout with no decision, or a decision under a rule not registered in r14.

**OBJ-10 · Fill the Study Framework records.** `STUDY_FRAMEWORK.md` §1 (question and decision, population and source, design and controls, measures and decision rules, run and recovery), §2 confirmatory label and trading specifics (fees, spread, fills, after-cost expectancy, downside, multiple trials), §3 freeze, §4 run log (trial, observation, deviation, readout, decision; reconcile before judging).
PROOF — instrument: the record read field by field against `STUDY_FRAMEWORK.md` §1-§4. PASS: every field filled or marked not applicable with a reason. FAIL: a blank field.

**OBJ-11 · Mirror row 8's boundary table.** Row 8 registers the standard; this row designs and runs the confirmation (KD-186 r4:189).

| clause | owner |
|---|---|
| consistent-profit definition, downside criteria, floors, the three answers' bars | row 8 |
| minimum evidence tier per answer | row 8 |
| reserving the confirmation dates (trigger: row 100 Step 1 opens) | row 8 (CC-C) |
| the incumbent receipt's fields | row 8 |
| the eligible session calendar (an incumbent-receipt field; r4:484) | row 8 |
| the void rules, the segment-or-void criterion and X, as a magnitude | row 8 |
| the revert rule and the keep-the-incumbent rule | row 8 |
| entry rule, run on those dates, freeze, channels, measurement, tier stamp, decision | row 156 |
| applying the calendar to the graded sessions, incl. the inverse FAIL (OBJ-2) | row 156 |
| filing the run's `DEPLOY_WINDOWS.jsonl` `open` row (OBJ-3) | row 156 |
| detecting anchor events in the window, segmenting, per-segment measures (OBJ-12) | row 156 |
| taking the decision under the revert and keep-the-incumbent rules (OBJ-9) | row 156 |

PROOF — instrument: this table against row 8 r14's boundary table. PASS: the two tables match, with no clause owned by both or neither. FAIL: overlap or gap.

**OBJ-12 · Segment at any anchor event, each segment on its own sizing basis (r2, F4).** A `portfolio_anchor_events` row inside the run window re-bases money held, and each paper trade is a fixed share of money held, so an anchor event moves every later trade's size (row 8 r5 pre-audit §C2: the 2026-11-20 v6 re-anchor moved reconstructed money held from $513.72 to $1,156.28, +$642.56, and trade size stayed a constant ~4.85 % of it). Row 8 registers the rule (r3/r5 OBJ-6 point 4): the window segments by default at any such row, each segment reported with its own sizing basis, and the window voids when the move in money held is at least X **in either direction** (row 8 r5 condition C-1; X is a magnitude in Kyle's pack). This batch applies it: the readout lists every anchor event in the window by id and time, the move it caused, the segment-or-void verdict under row 8's X, and every OBJ-5 measure per segment on that segment's money-held basis. A void is handled under row 8's registered rule, not re-decided here.
PROOF — instrument: a `dt-sql` read of `portfolio_anchor_events` (paper) over the window at readout, against the readout's segment list; positive control: the same query returns the v6 row (2026-11-20T07:41:46Z) over its own day. PASS: every event in the window appears with its move, verdict and per-segment measures, or zero events is stated with the read, its time and the control. FAIL: an event in the window missing from the readout, a measure pooled across a segment boundary, or a verdict taken on a signed move.

---

## 2. Out of scope
- Registering the standard, the evidence tiers and the dates (row 8).
- Building the operating simulator and cross-arm checker (KD-186 r4:117 — PM slot check, then Kyle).
- Building `#1083` (row 8a), `#1085` (row 8b), the `#1080` guard (row 3n.y); row 100's restart; row 125's accumulation; row 155's study. (Filing this run's KD-56 window row is in scope — OBJ-3.)
- Discovering or tuning survivors (rows 125 onward); the run confirms, it does not search.

## 3. Dependencies, in order
Row 8 registered (r14 + Kyle's numbers) → rows 8a, 8b → **`#1080` `B-PAPER-WINDOW-FREEZE-GUARD` live (`PHASE_19_PLAN.md` row 3n.y; narrowed to the settings-write path and the anchor-event detector — KD-56's register already refuses deploys)** → row 100 Step 1 opens (dates reserved) → rows 100/125 accumulate → survivors frozen from discovery → rows 87a and 155 supply balance and sizing → **Step 2 of this batch** (files the `DEPLOY_WINDOWS.jsonl` `open` row; publishes the reachable-tier table) → freeze → run → readout → decision. In parallel: the xStock holiday calendar (row 166b1) or the substitute named at the freeze (OBJ-2). The concurrent VTS arm also waits on the simulator placement (OBJ-4).
**r2 (F2): row 3n.y has no row in the running sprint plan** — its sibling 3n.z was carried in as row 8a and 3n.y was not, so a hard precondition of this run is invisible there. PM places plan rows (KD-218), so PM is asked to carry it; the ask is recorded in this batch's Step-2 pre-audit.
**Appended at row 8's Step 10 (2026-12-07, CC-C) — two Step-2 inputs from row 8's close:**
- **Precondition, first thing in Step 2 (Langston's §13 fold, disposition 1, Discord `1579356510973067449`):** re-run row 8's OBJ-8 control — `scripts/analysis/paper_standard/control_population.sql` and `trades_export.sql` through `dt-sql`, then `period_scorecard.py` and `bootstrap.py` on the export — and record the byte comparison with the committed captures **before reading anything live**. Known answer: crypto 103 closes / 99 filled / −5.743308, xStock 41 / 40 / −28.426460, book 144 / 139 / −34.169768 on `[2026-09-14T21:46:59Z, 2026-09-28T21:46:59Z)`. A mismatch stops Step 2.
- **Kyle's decision-pack answers** (`B_PAPER_STANDARD_KYLE_DECISION_PACK.md`, sent at row 8's close) are a Step-2 input. Row 8 closed with them open; they are the "Kyle's numbers" in the first dependency above, and Step 2 does not freeze the standard without them.

---

## 4. Step 1.a — the architectural read

- **System Impact Map:** the run uses existing paper-mode components unchanged — per-mode guardrails, the kill switch, `getMoneyHeld` sizing, closed-trade records (the same entries row 8's scope cites: lines 94, 125, 144, 214-215, 851, 855). Nothing here changes a component.
- **System Manual:** paper keeps the kill switch as a live mirror, and *"long paper runs without a trip are themselves a signal"* (line 4663) — consistent with this design.
- **Gap found:** neither map describes the window freeze. The `#1080` guard (refuse deploys and voiding settings writes inside a window) is a component behaviour with no SIM entry. *(r2: KD-56 now refuses deploys; the SIM entry owed is for `#1080`'s two remaining arms.)* Disposition: **(2) added to `#1080`'s batch (row 3n.y)** — its SIM entry lands with the guard; this batch's Step 10 checks it landed before the run.

## 5. Step 1.b — provenance

- **Introducing commit, verbatim:** `7ab09cac3` (2026-05-27), roadmap row 19-11: *"§19.1 Paper Trading Run | The act of actually running paper-active for an extended observation window. Generates the data Phase 25 consumes."* §19.1 listed all strategies, MCE, VTS and ML running in paper.
- **Original intent:** Phase 19 = functional from scan to closed trade; 19-11 was the run that **generates data** for calibration.
- **How intent moved since:** data generation went to row 100 (the learning-record restart) and row 125 (accumulation). KD-163(2): *"a frozen confirmation run, testing tuned settings on fresh dates set aside in advance against pass/fail numbers agreed beforehand, so tuning is not fooling itself (rows 8 and 156)"*. KD-174(2): a theory is proven on live paper trades after it is frozen. KD-186 r4:126 recasts 156 as the portfolio confirmation.
- **Disposition: (3) adapt to today's intent.** Keep "run paper-active for an extended window"; change its purpose from generating data to confirming a frozen policy on reserved dates.

## 6. Ledger check
`RUNNING_ISSUES.md`: no entry owns row 156. Related, staying with their own rows: `#1080` (3n.y), `#1083` (8a), `#1085` (8b). The KD-170 retrospective study record already states it does not touch the reserved confirmation dates. No duplicate filed.

## 7. Self-review against the object
Re-read at the ref: KD-184 r4 line 220 and 128-138; KD-186 r4 lines 109-117, 124, 126, 143, 163, 179, 189; `STUDY_FRAMEWORK.md` §1-§4; roadmap line 99 and commit `7ab09cac3`; row 8 scope r3 objectives 2-6, 8, 10 (r1 wrote "r2"; Langston's correction); System Manual 4663; `RUNNING_ISSUES.md` `#1080` (10436-10442). No number in this scope is load-bearing: it designs a test and sets no bar (row 8 sets them). `NOT RE-READ` by a fresh reader: the provenance disposition (3) — offered for Langston's ruling (he ruled it correct at `7ab09cac3`).
**r2 re-read at the ref:** row 8 scope r5 (`eae5aa070`) OBJ-2, OBJ-3, OBJ-6 point 4, §C2 and Langston's conditions C-1 to C-5; `1-system-manual/DEPLOY_WINDOWS.jsonl` (`open` row shape: batch, owner, opened_at, end or until_event, disturbs); `PHASE_19_PLAN.md:131` (3n.y); `SPRINT_TO_LIVE_PLAN.md` rows 8a, 8b, 156 and the absence of a 3n.y row; `RUNNING_ISSUES.md` `#1080` amendments 1-3. KD-56's refusal behaviour is cited from Langston's ruling, not re-read in `dt-deploy` here. The r2 additions set no number; the tier and grade statements are design rules for Step 2 to fill, so no fresh reader was run.
