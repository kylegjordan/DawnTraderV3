# B-PAPER-CONFIRMATION-RUN — Step 1 scope (r1)

change-class: non_architecture

> **Batch:** `B-PAPER-CONFIRMATION-RUN` · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 156 (roadmap 19-11, §19.1 Paper Trading Run) · `MASTER_PLAN.md` item 5 (*"Row 8 registration with Langston and 156 Step 1 design; then 8 → 8a → 8b. EARLY."*; KD-215 lets 156 Step 1 start early) · **Owner:** CC-C (ANALYST Claude) + Langston · **Kyle approves the decision the run produces.**
> **What it is for, in one line:** design, now, the frozen paper confirmation run that later tests the tuned trading policy on dates set aside in advance, so the result cannot be fitted to the evidence.
> **What it changes:** a study design and its records. **No trading code, no settings write, no deploy at Step 1.** The run itself is later: it loads a frozen policy into paper mode and grades the whole book.
> **Timing:** Step 1 now (KD-215). Step 2 opens only when its inputs exist: row 8's registered standard, row 100's reserved dates, frozen survivors from discovery, and row 155's sizing. Until then this scope is the design of record.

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
PROOF — instrument: the session list in the study record against row 8's reservation record (by commit sha). PASS: the graded sessions equal the reserved sessions less recorded removals; no-trade sessions are present with zero trades. FAIL: a graded session not reserved, a reserved session silently missing, or no-trade days dropped.

**OBJ-3 · Freeze before reading.** The survivors, the combined policy, the incumbent receipt (row 8 OBJ-2) and the denominator of every comparison are committed before any confirmation outcome is read (KD-186 r4:143). An amendment after the freeze is appended with its UTC time, author, reviewer and what had been seen (`STUDY_FRAMEWORK.md` §3).
PROOF — instrument: git. PASS: the freeze commit's time precedes the start of the first reserved session, and every later change to the record is an appended amendment. FAIL: any frozen field edited in place, or a freeze dated after the first session.

**OBJ-4 · Both channels, kept apart, each claim held on its own missing input.** The run observes the frozen policy in paper mode and, where the claim needs it, in the VTS, concurrently (KD-186 r4:115, :117). It requires a state-isolation proof between the two, and incumbent parity (the incumbent's figures come from the same stream where estimable). A missing fee, choice set, price ladder or isolation proof **holds only the claim it affects**; other qualified cells continue.
**Dependency, not an objective:** the concurrent paper/VTS arm needs the operating simulator and cross-arm checker, which KD-186 r4:117 names as a new build whose placement is PM's slot check and then Kyle's. This scope does not file it. Until it is placed and built, the run is paper-only, and every claim needing the VTS arm is held with that reason.
PROOF — instrument: the per-claim hold list in the readout. PASS: every claim is either graded or held with its named missing input; the isolation proof is cited for every two-channel claim. FAIL: a two-channel claim graded without an isolation proof, or a whole readout withheld for a missing input that affects one cell.

**OBJ-5 · Measure on row 8's definitions, never new ones.** Using the r14 definitions and the row 8 period-scorecard tool (row 8 OBJ-1, OBJ-8): session after-cost return, the six-period consistent-profit test, drawdown, concentration; net outcome per fill **and** per eligible opportunity at comparable risk, depth, capital and slots; each survivor's incremental contribution; the one-book marked return against cash and the recorded incumbent, by class, exposure and era (KD-186 r4:126, :143; KD-184 r4:220).
PROOF — instrument: the committed scorecard run against the reserved sessions. PASS: every measure listed is published per class, with its denominator and population. FAIL: a measure defined in this batch that differs from r14, or a figure without its population.

**OBJ-6 · Three answers, each stamped with the evidence tier it reached.** (1) Absolute: did the book earn a consistent after-cost profit? (2) Against the incumbent. (3) Attributed improvement, by same-session incumbent replay or a supported shadow comparison, including carryover and unmatched periods (KD-186 r4:126, :143). Row 8 sets the minimum tier per answer (row 8 OBJ-3); this batch only **stamps the tier its evidence reached**. Evidence that reaches only tier 3 gives the absolute answer plus "data-blocked on attribution", never a passed improvement number.
PROOF — instrument: the readout. PASS: three separate answers, each with its tier stamp and the r14 minimum it was checked against. FAIL: a merged answer, or an improvement number resting on tier 3 alone.

**OBJ-7 · Carry the search history into the confirmation.** The number of strategies, looks and variants tried, taken from the discovery register (KD-184 r4:134), sets the confirmation's error allowance (KD-186 r4:143). Linked outcomes (one signal's entry and exit; related symbols) stay inside one unit (row 8 OBJ-5). A material retune during the run burns the reserved dates and needs fresh ones.
PROOF — instrument: the trials table in the study record, citing the discovery register by ref. PASS: the counts are present and the allowance follows from them as r14 states. FAIL: a confirmation interval computed as though the survivor were the only thing tried.

**OBJ-8 · Pin every input by ref at the freeze.** Row 8's registered thresholds (r14); row 87a's verified balance; row 155's sizing and shared-slot findings; the risk settings at equal risk with capital carryover (KD-186 r4:163); row 8's void rules, including any `portfolio_anchor_events` row inside the window (row 8 OBJ-6 point 4) and the `#1080` freeze guard.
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
| entry rule, run on those dates, freeze, channels, measurement, tier stamp, decision | row 156 |

PROOF — instrument: this table against row 8 r14's boundary table. PASS: the two tables match, with no clause owned by both or neither. FAIL: overlap or gap.

---

## 2. Out of scope
- Registering the standard, the evidence tiers and the dates (row 8).
- Building the operating simulator and cross-arm checker (KD-186 r4:117 — PM slot check, then Kyle).
- Building `#1083` (row 8a), `#1085` (row 8b), the `#1080` guard (row 3n.y); row 100's restart; row 125's accumulation; row 155's study.
- Discovering or tuning survivors (rows 125 onward); the run confirms, it does not search.

## 3. Dependencies, in order
Row 8 registered (r14 + Kyle's numbers) → rows 8a, 8b → row 100 Step 1 opens (dates reserved) → rows 100/125 accumulate → survivors frozen from discovery → rows 87a and 155 supply balance and sizing → **Step 2 of this batch** → freeze → run → readout → decision. The concurrent VTS arm also waits on the simulator placement (OBJ-4).

---

## 4. Step 1.a — the architectural read

- **System Impact Map:** the run uses existing paper-mode components unchanged — per-mode guardrails, the kill switch, `getMoneyHeld` sizing, closed-trade records (the same entries row 8's scope cites: lines 94, 125, 144, 214-215, 851, 855). Nothing here changes a component.
- **System Manual:** paper keeps the kill switch as a live mirror, and *"long paper runs without a trip are themselves a signal"* (line 4663) — consistent with this design.
- **Gap found:** neither map describes the window freeze. The `#1080` guard (refuse deploys and voiding settings writes inside a window) is a component behaviour with no SIM entry. Disposition: **(2) added to `#1080`'s batch (row 3n.y)** — its SIM entry lands with the guard; this batch's Step 10 checks it landed before the run.

## 5. Step 1.b — provenance

- **Introducing commit, verbatim:** `7ab09cac3` (2026-05-27), roadmap row 19-11: *"§19.1 Paper Trading Run | The act of actually running paper-active for an extended observation window. Generates the data Phase 25 consumes."* §19.1 listed all strategies, MCE, VTS and ML running in paper.
- **Original intent:** Phase 19 = functional from scan to closed trade; 19-11 was the run that **generates data** for calibration.
- **How intent moved since:** data generation went to row 100 (the learning-record restart) and row 125 (accumulation). KD-163(2): *"a frozen confirmation run, testing tuned settings on fresh dates set aside in advance against pass/fail numbers agreed beforehand, so tuning is not fooling itself (rows 8 and 156)"*. KD-174(2): a theory is proven on live paper trades after it is frozen. KD-186 r4:126 recasts 156 as the portfolio confirmation.
- **Disposition: (3) adapt to today's intent.** Keep "run paper-active for an extended window"; change its purpose from generating data to confirming a frozen policy on reserved dates.

## 6. Ledger check
`RUNNING_ISSUES.md`: no entry owns row 156. Related, staying with their own rows: `#1080` (3n.y), `#1083` (8a), `#1085` (8b). The KD-170 retrospective study record already states it does not touch the reserved confirmation dates. No duplicate filed.

## 7. Self-review against the object
Re-read at the ref: KD-184 r4 line 220 and 128-138; KD-186 r4 lines 109-117, 124, 126, 143, 163, 179, 189; `STUDY_FRAMEWORK.md` §1-§4; roadmap line 99 and commit `7ab09cac3`; row 8 scope r2 objectives 2-6, 8, 10; System Manual 4663; `RUNNING_ISSUES.md` `#1080` (10436-10442). No number in this scope is load-bearing: it designs a test and sets no bar (row 8 sets them). `NOT RE-READ` by a fresh reader: the provenance disposition (3) — offered for Langston's ruling.
