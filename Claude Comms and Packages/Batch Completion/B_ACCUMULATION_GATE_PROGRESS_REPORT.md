# B-ACCUMULATION-GATE — PROGRESS REPORT — OPEN — waits on row 100

> **State: OPEN.** Part A is done through Step 10. Part B, the decision-grade read, starts after sprint row 100 (the clean learning-record restart).
> When Part B's data is in **and** a decision has been taken on it, this file is **converted** into `B_ACCUMULATION_GATE_COMPLETION_REPORT.md` (workflow-11). It is not rewritten.
> Sprint row **125** · study **S-ACCUM-125** · change-class **non_architecture** · owner **CC-B (NEW Claude)** · reviewer **Langston**.
> Governance-checker cover: `GOVERNANCE_EXCEPTIONS.md`, the `2026-12-06T23:30:00Z | B-ACCUMULATION-GATE | open` row (declared `open`; cited by key, because a ledger row's line number moves). Class cover: the confirmed `class-override` row beside it (Langston ruling, Discord `1579291966565257279`). Answer the 48-hour backstop with the `open` row and never acknowledge it. At the Part-B close, retire both rows in place (`open-retired`, `class-override-retired`), push, and only then resolve any nag.

---

## 1. What the batch is for, and what shipped

Every Phase-25 tuning row (126–154a) fits a setting per **cell**, for example a strategy on one class. A fit on a handful of trades is noise. Row 125 is the gate between the row 100 restart and that tuning. A cell goes to its tuning row only when it has enough eligible, field-present, independent outcomes to meet the floor **that row** registered. Otherwise it is published UNDERPOWERED or STRUCTURALLY UNOBSERVED and is not fitted (scope `B_ACCUMULATION_GATE_SCOPE.md` §0).

**Part A (this report) shipped the instrument, not a verdict.** It is desk work plus read-only `dt-sql` reads only. Nothing was deployed or restarted, and there was no production code change. Three code files changed comments only (stale `:1165` cites, Step 10).

| what | where (all under `Claude Comms and Packages/`) |
|---|---|
| Scope r3 | `Scope Files/B_ACCUMULATION_GATE_SCOPE.md` |
| Pre-implementation audit and implementation plan | `Scope Files/B_ACCUMULATION_GATE_PRE_AUDIT.md` |
| The registered extract: one committed `.sql` per read, each beside its `.csv`, plus the composers `p3_update_reach.py`, `p4_hot_check.py`, `p6_states.py`, `p7_verdicts.py` | `Batch Completion/B_ACCUMULATION_GATE_EVIDENCE/` |
| ACTIVE outcome register (19 rows, by id; the exclusion's only source) | `active_register.sql/.csv`; `ADJUSTMENT_FRAMEWORK` row |
| Step 4 change list (ten Step 3 commits plus the Step 2 C-1..C-6 fold `1df739948`, eleven in all) | `Change Lists/B_ACCUMULATION_GATE_STEP4_CHANGE_LIST.md` |
| Step 7 reproduction | `Batch Completion/B_ACCUMULATION_GATE_EVIDENCE/STEP7_REPRODUCTION.md` |
| Cost cells for rows 126/127/128, handed to CC-A | pre-audit §4.8, **Table 2b** (`p8_cost`: `mode = 'paper'`, never-filled excluded). `acc_fee4` and `acc_eda5` are whole-population context. The xStock fee epoch comes from row 107a. |

---

## 2. Every step, with its evidence

| step | what | evidence |
|---|---|---|
| 1 | Scope r1 → r3 | `c7831f45b`, `cc7b993c6`, `2c07b205a`. Langston PROCEED with F-1…F-9 folded, msg `1579092341719830645`. |
| 2 | Pre-audit and plan | `c6a345da3`; Langston PROCEED with corrections C-1…C-6, msg `1579204835285270589`; folded at `1df739948`. Fresh-reader loop: three rounds, the last an object round at `0f1812b35` (pre-audit §6.1). |
| 3 | Implementation P-1…P-11 | `2f3f61b73` … `80c23e11a` (ten commits; the Step 4 change list covers eleven, adding the Step 2 fold). Step-2 CI ref `1d812b4c5`. |
| 4 | Langston code review | Change list `a29ba9ddd`. PROCEED with conditions, msg `1579235123444977835`. C-1 (missing-field cell is its own state) and C-2 (two rates per cell) folded at `13ad7c023`. Step 10 riders, msg `1579246151335542988`. |
| 5 | Push and CI | 4/4 green per job at the Step 4 fold (Step 5 report, Discord `1579244679998742631`). |
| 6 | Staging deploy | **Not applicable.** Nothing to deploy (scope §8). |
| 7 | First-pass verification | `2f1e98bef`, `STEP7_REPRODUCTION.md`. 16 of 18 cut-bounded queries were byte-identical on re-run. `step0_vts` and `vts_out` differ, and each difference is explained there. The composers were byte-identical. There is no UI surface. |
| 8 | Langston second pass | **PASS**, msg `1579251017831284737`. Corrections at `87859c469`. |
| 9 | Iterate | Not needed after Step 8. |
| 10 | Governance | `71264767e` (17 paths). CI: section 6. Langston MEMORY sha `7da21025…`. |
| 11 | This progress report | This file. |

**What Part A established (dry run on today's corpus; pre-restart; NOT decision-grade):**
- **The count is right.** O-4 comparator, registered before it ran: API 2,368 ids = database 2,368 ids, across 20 cells, 0 differing.
- **The count can fail.** A deliberately misclassified row, in a copy, was reported as 1. A row removed by predicate was reported as 1. Positive controls for the zeros `hard_reset` and `record_restored_from_position` each returned 1 on a copy (P-5).
- **Six states, kept apart:** unavailable source, missing field, zero eligible, insufficient outcomes, expired-hot-read-from-warm, and warm copy of known-incomplete basis (P-6).
- **The verdicts** (P-7; 38 cells × 2 populations = 76, nothing dropped; cut 2026-12-06 11:00Z):

| population | STRUCTURALLY UNOBSERVED | FIELD UNOBSERVED (instrument) | UNDECIDED (floor not registered) |
|---|---|---|---|
| ACTIVE (epoch from 2026-09-15 11:59:22Z crypto, 2026-11-07 19:06:27Z xStock) | 18 | 0 | 20 |
| VTS (epoch from 2026-11-07 15:15:11Z crypto, 2026-11-07 19:06:27Z xStock) | 21 | 1 (crypto `sma_trend_ride`) | 16 |

  **No cell is MET or UNDERPOWERED, by design.** Row 125 registers no floor; each consumer row (126–154a) registers its own. An UNDECIDED cell must never read as a pass.
- **The hot check works (P-4).** All six (population, class, table) rows read `hot_complete`. The positive control flips at `hot_until`: `hot_complete` one second before, expired at the instant (`p4_hot_check.py:127-129`).

---

## 3. ⛔ PRE-REGISTERED CLOSE CRITERION FOR PART B — written before the data arrives; do not data-mine

**The criterion as the approved scope states it (`B_ACCUMULATION_GATE_SCOPE.md:23`, verbatim):**
> "**Part B (after row 100, recurring):** the gate runs per cell against each consumer row's registered floor and publishes MET or UNDERPOWERED with `n_total` and `n_with_field`. Part B is the same batch's later observation leg (progress report at that point, `workflow-10-governance`), not a new batch."

**Window: a quantity, not a date.** It opens when row 100's clean restart is recorded. Each cell's read is due once its consuming row (126–154a) has registered a floor at its own Step 1/2. Part B ends when every cell named by a registered consumer has been read once against that floor. The epoch boundary is row 99's stamp, dated by deploy (ADJUSTMENT_FRAMEWORK rule 7).

**PASS — all of these hold:**
1. Every cell named by a registered consumer is read with the **unchanged** registered extract. A change is a versioned amendment under STUDY_FRAMEWORK, re-confirmed by every registered consumer. Each cell gets exactly one verdict from **MET / UNDERPOWERED / STRUCTURALLY UNOBSERVED**, printed with `n_total` and `n_with_field`. FIELD UNOBSERVED (instrument) and UNDECIDED stay non-verdict states and are printed as such.
2. Every UNDERPOWERED cell prints the bracket `days_to_floor = (floor − n_with_field) / rate_per_day`, once per rate (`rate_per_30d_from_epoch_start` and `rate_per_30d_from_first_open`). Any cell whose strategy was switched off mid-window carries the one-sided-bracket rider (section 4).
3. On the Part-B read, the instrument controls re-run and fire: the O-4 comparator agrees (0 differing ids, or each difference listed by id with its cause); the misclassification and removal controls each report 1; every zero the extract emits has a positive control that returns non-zero.
4. The Part-B owed items are filled:
   - the serving build and the restarts inside each window, from the `dt-deploy` record and the PM2 restart counter;
   - the #220 daily error-file count (`setNullReason is not defined`, `ReferenceError`), with an `Error` control per file;
   - the KD-159 gap-1 header re-filled, printing PREVIOUSLY / NOW / REASON for any field that moved.
5. Any cell whose window has expired hot is read warm through the KD-163 authorized rehydrate lane, with `completeness_basis` printed beside the count.

**FAIL, or reopen at the step named:**
- A control returns zero, or the comparator shows an unexplained difference: **instrument failure**, reopen at Step 3. Never publish the counts as clean.
- A cell needs a warm read and the KD-163 lane cannot run it: that cell is published **expired hot, warm read owed** and the batch cannot close on it.
- A verdict reached on a floor registered **after** that consumer saw its counts: void. The consumer re-registers.
- A consumer's floor is reachable only with VTS refusals: that is **row 154 / `#644` and Kyle's decision**, never row 125's (scope §2a).
- The decision is half the close. Data with no decision on it does not close the batch: each verdict goes to its consuming row, and that row's action or decision is recorded at the conversion.

---

## 4. Riders — read these before using any Part A number

1. **Warm-read risk on 2026-12-31 00:00Z (KD-163).** `exit_decision_archive_2026_11` becomes droppable at 2026-12-31 00:00Z. That child holds the VTS epoch start, so after that instant **every VTS outcome read is a warm read**. An epoch-start row of `closed_trades` stays hot until 2027-09-15 11:59:22Z (crypto) and 2027-11-07 19:06:27Z (xStock); of `vts_open_trades` until 2027-11-07 15:15:11Z (`p4_hot_check.csv`, 365 days). Convention: epoch stamp + retention exactly, never rounded up.
2. **The bracket is one-sided under a mid-window switch-off.** The lower edge (`rate_per_30d_from_epoch_start`) holds unconditionally. The upper edge (`rate_per_30d_from_first_open`) assumes the cell stayed admissible from its first in-epoch open to the cut. If a strategy was switched off inside the window, the true rate can exceed the upper edge. Part A did not read the row 52 switch record (Langston, msg `1579246151335542988`).
3. **"21 VTS STRUCTURALLY UNOBSERVED" is not the plan row's "21 have never traded".** The plan row counts **active-lane** cells as measured 2026-09-28. The same ACTIVE measure here is **18**. Different populations and different dates: do not equate them.
4. **Objective 7 (the permanently-underpowered cell rule) is PROPOSED, not adopted.** It goes to Langston. Anything binding strategy enablement or an exploration budget goes to Kyle as a decision item (scope §3).
5. **Six live-count files moved on re-run** (`ret`, `f2_defaults`, `pa_r2`, `hotmin`, `prov_lane`, `p4_hot_check`). Each holds one read, not a fixed result (pre-audit §9).

---

## 5. What is unproven — stated as unproven

| unproven | why | what settles it |
|---|---|---|
| The **warm read** | OWED, not run. No cell needs it at this cut: all six hot rows read `hot_complete`. | P-4 through the KD-163 lane: one `source-count-matched` object and one `unverified-legacy` object. Due before any cell reads expired hot (first at 2026-12-31 00:00Z, rider 1). |
| **REJECTED** counts | Unavailable source by design; no record exists yet. | Row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record and its predicate. |
| In-window **restarts** and the serving build | Not read in Part A. | Part B item 4. |
| **#220** in-window error count | Not read in Part A. The instrument's reach is stated instead: pm2 stderr keeps about 14 days, and that window closed before 2026-06-11. | Part B item 4. |
| The **row 52** switch-on/off record | Not read. | Needed to narrow the bracket (rider 2). |
| The **trade-table restore path** | Never exercised. The manifest holds 0 rows for both trade tables (`B_ACCUMULATION_GATE_EVIDENCE/manifest_all.csv`: all of `data_archive_manifest` grouped by `source_table`, 43 data rows, neither `closed_trades` nor `vts_open_trades` present). | First rows age out 2027-05-11 (VTS) and 2027-07-15 (paper). |
| **F-H** — `exchange = 'kraken'` on every xStock row (present-by-default) | **Decision required.** A proposal for Kyle's list, not slotted (pre-audit §6). | Kyle. |

Other findings F-A…F-L and their dispositions: pre-audit §6.

---

## 6. CI

Run **47718189778**, head `6763ad4eb` (contains Step 10 `71264767e` and this report's first commit `b19fc065d`): conclusion success, **4/4 per job** — Build · Test Suite · TypeScript Check (baseline gate) · Docker Build. Re-derived independently by Langston from the GitHub API (Discord `1579291966565257279`).

---

## 7. Governance files changed so far — transcribed from the Step 10 tier ledger

**CHANGE-CLASS: non_architecture**

| tier | document | verdict | one line |
|---|---|---|---|
| T1 | the batch `SCOPE` | ✅ | r3 at `2c07b205a`, Langston PROCEED. |
| T1 | the batch `PRE_AUDIT` | ✅ | Audit and plan, Step 2 corrections and Step 4 folds, Step 8 corrections at `87859c469`. |
| T1 | `COMPLETION_REPORT` | ✅ via this PROGRESS report | Converted at the Part-B close. The declared-`open` row in `GOVERNANCE_EXCEPTIONS.md` (by key, above) covers the checker until then. |
| T1 | `BATCH_CATALOG.md` | ✅ | Row 125 entry: Part A done, open on row 100. |
| T1 | `PHASE_HISTORY.md` | ✅ | Part A recorded. |
| T1 | `PHASE_19_PLAN.md` | ✅ | Row 125 status. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_B.md` | ✅ | Shared file judged and left unchanged; CC_B position updated and mirrored. |
| T1 | session task lists (`CC_A` · `CC_B` · `CC_C` · `CC_INFRA`) | ✅ mine / N/A ×3 | `CC_B_SESSION_TASK_LIST` updated; the other three are not mine. |
| T1 | Langston's `MEMORY.md` | ✅ | Written through `langston-memory-write` (sha `7da21025…`). |
| T2 | `SYSTEM_MANUAL.md` | ✅ | §20: the evidence-floor rule, the three verdicts and the non-verdict states. |
| T2 | `SYSTEM_IMPACT_MAP.md` | ✅ | Gate component entry; the stale "90d" corrected to 15/30 days; `vts_open_trades` keeps 6 defaults. |
| T2 | `RUNNING_ISSUES.md` | ✅ | #220, #1059, #1178, #1195 annotated. |
| T2 | `CHANGES_AND_FIXES.md` | N/A | No bug fixed and no risk registered. |
| T2 | `POST_AUDIT_ROADMAP.md` | N/A | No phase-level change. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | ✅ | ACTIVE outcome register row (F-1, P-2). |
| T2 | `AUTHORITY_BASELINE.md` | N/A | No constitutional change. |
| T2 | `STORAGE_POLICY.md` | N/A | Cited, not changed. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | N/A | No VTS expansion change; xStock working list reviewed, nothing for this batch. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | N/A | No onboarding learning. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | N/A | Method unchanged. |
| T2 | `LANGSTON_ARCHITECTURE.md` | N/A | Reviewer build unchanged. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | N/A | No rule change. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | ✅ | Declared-`open` row (F-9, P-11), cited by key; plus the confirmed `class-override` row (Langston ruling `1579291966565257279`). |
| T2 | `SPRINT_TO_LIVE_PLAN.md` | ✅ | Row 125 status: Part A done, Observation, waits on row 100. |
| T2 | `DELETED_COMPONENTS_LOG.md` | N/A | Nothing deleted. |
