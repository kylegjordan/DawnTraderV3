# B-ACCUMULATION-GATE — STEP 1 SCOPE

change-class: non_architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **125** ("Accumulation gate between the clean learning-record restart and tuning"), FIRST in A4 · Owner: CC-B (NEW Claude) · Reviewer: Langston (Coltrane on the study-design points if Langston asks)
Decisions: **KD-207** (Kyle 2026-12-06, adopts KD-186 r4) · **KD-213** (2026-12-06: plan and lists rewritten now; each owner builds its first eligible item) · lineage KD-159 (settled), KD-186 r1–r4, KD-205
Status: **draft r1 — Step 1 only (the extract definition, pulled forward by KD-207 r4 into CC-B's A14 wait on list item 4).** No production code. The gate itself stays first in A4 and runs after row 100.
Study record: this batch is a study under `1-system-manual/STUDY_FRAMEWORK.md`; study ID **S-ACCUM-125**, plan version r1 = this file. §3 of the framework (register before decision-grade results are inspected) binds — see §5 below.

---

## 0. What this batch is for

Every Phase-25 tuning row (126–154a) fits a setting per **cell** (a strategy × class, a class × fee side, and so on). A fit on a handful of trades is noise. Row 125 is the gate between the clean learning-record restart (row 100) and that tuning: **a cell is released to its tuning row only when it has enough eligible, field-present, independent outcomes to meet the floor that row registered — or it is published UNDERPOWERED and is not fitted.** Naming a floor never closes it.

This Step 1 builds the **extract**: one defined, reproducible read per source and population that every tuning row can trust, plus proof that the read can tell a real outcome from a missing, duplicated, ambiguous, never-filled or still-open one. KD-207 r4 pulls this preparation forward so the instrument is proven before row 100 starts the clock, not discovered to be wrong after weeks of accumulation.

**What the finished batch delivers, in two parts:**
- **Part A (now, before row 100):** the extract definition, the source inventory, the instrument proofs (known-row recovery, deliberate misclassification, warm read) run on today's corpus and labelled **pre-restart, not decision-grade**, the four-way state separation, the underpowered-cell rule, the writer receipt for 84a, the #220 disclosure and the dated crypto fee basis. Then it hands CC-A the cost-cell definitions for rows 126–128.
- **Part B (after row 100, recurring):** the gate runs per cell against each consumer row's registered floor and publishes MET or UNDERPOWERED with `n_total` and `n_with_field`. Part B is the same batch's later observation leg (progress report at that point, `workflow-10-governance`), not a new batch.

---

## 1. Objectives and verification

| # | Objective | Verified when |
|---|---|---|
| **1** | **The step-0 query, per subject, class, strategy, epoch and population** (ACTIVE, VTS, REJECTED opened separately, r4:124). One committed, read-only query file per population, run through `dt-sql` only. Each query takes the epoch boundary from `module_constants.calibration_epoch`, dated **by deploy** (ADJUSTMENT_FRAMEWORK rule 7, :605; SYSTEM_MANUAL §18.0.1) and the row 99 stamp once it exists; applies the rule-8 by-id exclusion register (:606) and publishes the excluded n and its direction. For each field a consumer row needs, the start is the **latest of** epoch start, applicable policy deployment and first verified usable capture (r4:124). | The files are in git; each runs against staging and returns rows; the pre-audit shows, per population, the exact predicate for "closed", "booked", "never-filled", "manual/reset" and "still open", each cited to its write site. |
| **2** | **The source inventory.** Per source: required joins, access path, first usable date, retention and restore proof, known gaps, late arrivals, operator interventions (resets, downtime), and OLD's §0a DB-size/cold-archive receipt wherever a cutover is crossed (r4:138). Includes the **allowed-writer census** per source table (who writes, mutates and deletes it) — this is the "allowed-writer receipt" r4:346 says row 84a uses for archive isolation. | A table in the pre-audit with one row per source and every column filled or marked with the reason it cannot be; each writer list carries `path:line` at the ref and states "exactly one" explicitly where it is one. |
| **3** | **Per-source publication** of eligible attempts per unit time, observed rows, field-present rows, linked outcomes, independent blocks and exclusions — every count printed as `n_total` and `n_with_field`, closing on `n_with_field`; rows missing a field are **excluded, never defaulted** (#546). | A dry-run table on today's corpus (pre-restart, labelled not decision-grade) for every population; every number names its object, population and cutoff (rule 29). |
| **4** | **Retention versus outcome horizon, and a known linked warm read.** Compare each source's hot window and restore time to the horizon its consumers need (signal-evaluation history 15 days hot, `STORAGE_POLICY:46`; closes 365 days hot, `:50`; measured 2026-12-03). Demonstrate a known linked **warm** read before any consumer relies on expired hot inputs. | The comparison table is published; the warm read returns a known row from the warm tier with its link intact, or the objective records which source cannot yet be read warm and why (see open point O-3 — the trade tables have never been archived, `STORAGE_POLICY:216`). |
| **5** | **Detection proof.** Recover a known eligible row through the extract; deliberately misclassify one and remove one (in a copy or a predicate, never in the database — the reader is read-only) and show the extract reports each. Positive control for every zero the extract can emit. | Each control's expected and actual result is in the pre-audit; a control that also returns zero is reported as an instrument failure, not a clean. |
| **6** | **The four-way state separation**: an unavailable source, a missing field, zero eligible opportunities, and insufficient observed outcomes are reported as four different states, never collapsed (r4:138; r4:125 "a missing stream makes a claim data-blocked"). | The output schema has a distinct state per cell; the dry run shows at least one real or constructed instance of each. |
| **7** | **The permanently-underpowered cell rule** (the plan row requires Step 1 to state it). Proposal in §3. | Langston rules on it; anything binding strategy enablement or an exploration budget goes to Kyle as a decision item, not code. |
| **8** | **Cost cells for rows 126–128, with the dated crypto fee basis** (KD-159 gap 6): the eligible cell definitions (126 class × fee side, ACTIVE + VTS; 127 per class, ACTIVE + VTS; 128 per class, ACTIVE) and the booked-close fee basis from `entry_fee_rate` and `total_fee`, **preserving the sign of `total_fee`** (xStock maker rebates are negative). The xStock fee rate and schedule epoch come from row 107a, not from here. | The cell definitions and the dated fee basis are handed to CC-A in a committed file, with the dry-run counts per cell. A crypto decision-site fee stamp is **not** built here (KD-159: it needs its own slot from Kyle). |
| **9** | **KD-159 gap-1 carries and #220 disclosure.** Each study's exact source query plus recorded build, settings and epoch; the eligible instrument/time denominator; source and join coverage; operator resets, downtime and late arrivals; closure, straddler and censoring exclusions with a reason per excluded cohort; a known eligible row and an intentionally misclassified or missing row; `n_total`, `n_with_field` and first usable dates. **#220** (the undated `setNullReason` VTS telemetry gap, `RUNNING_ISSUES:2984`) is recorded here per r4:347 before any consumer uses archive silence as evidence. | Every item is a filled field in the extract's per-study header; #220 carries its known bounds and the statement that its duration is unknown. |

---

## 2. Populations (as the plan row names them) and what is known about each

- **ACTIVE** — paper closes in `closed_trades`. The KD-159 rate receipt (cutoff 2026-12-03, 90 days) used the paper Closed Trades API (paginated, 1,000 + 587 rows): 1,398 booked closes (17 manual/reset), 189 never-filled makers excluded; 38 cells = 19 canonical strategies × 2 classes (`range_trading` normalised to `range_trade`); 9 of 38 met 30, 18 of 38 had zero. **That instrument is reused, not rebuilt** — its read path is `server/routes.ts:11775–11817`, `server/storage.ts:4302–4320` and `:4333–4379`, `dashboard-metrics.ts:147–159`, `trade-close-reason.ts:36–47`, `strategy-sync.ts:30–62` (cited at the KD-159 ref; re-read at the ref in the pre-audit). Part A decides whether the extract reads the table through `dt-sql` with the same predicates or the API; the pre-audit proves the two agree on one cutoff.
- **VTS** — closed rows in `vts_open_trades` (~1,060/day). 14 columns plus a `context` jsonb (SIM :2912–2920); `calibration_state` text with a default (SIM :2355).
- **REJECTED** — "the VTS-tagged refused signals simulated to close". **No table of that name exists** (database map at the ref). The most plausible source is `signal_eval_archive` (`reject_stage`, `mode`, `gate_decision`, 15 days hot) — **a hypothesis**. Row 152 (CC-A) owns the refusal instrument and the capture/replay proof that opens the REJECTED window (r4:188). Open point O-2.

---

## 3. The permanently-underpowered cell — proposed rule (objective 7)

The KD-159 receipt measured that at a floor of 30 on the active lane only 8 of 38 cells project to it in 90 days at the last 30 days' rate, and 5 of 38 at the last 7 days' rate (`KD-159_calibration-dependency-review_settled.md:5`). Most cells will not. Proposed:

1. **An underpowered cell is published, not fitted, and keeps its current setting.** No setting is moved on fewer outcomes than its row's registered floor. The cell is re-read at each later run; nothing closes it by elapsed time.
2. **The strategy keeps running.** Underpowered is a statement about evidence, not about the strategy — Kyle's standing direction is that strategies run until calibration (feedback 2026-10-19). Disabling an underpowered strategy is a Kyle decision, never this gate's.
3. **Pooling across cells is the consuming row's choice, not 125's**, and only if that row registers it before seeing results (STUDY_FRAMEWORK §3) and publishes the pooled cell as pooled.
4. **Buying evidence is row 154's decision (#644, the exploration subsidy, CC-A).** Per r4:125, budget it only where learning about a thin cell could change an action, and keep organic and exploration provenance separate in every count. 125's contribution to that decision is the per-cell gap: outcomes needed, current rate, and projected date at that rate.

#644's own record shows why (4) cannot be automatic: the crypto exploration lane bought 212 trades of evidence for −$135.88 while the organic book was within ~$3 of flat over 139 trades (`RUNNING_ISSUES:2065`). Whether to spend that again per thin cell is a cost Kyle weighs.

---

## 4. Step 1.a — architectural read

- **System Impact Map** (at the ref): `closed_trades` + `active_open_positions` :389–396 (close key; no defaults on cost, class or mode since `77f6fd598`; restore path never exercised, 0 of 1,749 rows on 2026-11-14) · `vts_open_trades` :2912–2920, :2355 · `signal_eval_archive` and its #206 decision-provenance gap (features hold scoring metadata only) :2453–2456 · `calibration_epoch` :3931–3932 (`getCalibrationEpoch` fail-hard on missing row; boot assertion needs all three per-source rows).
- **System Manual** §18.0.1 (:5901 onward) — epoch boundaries read from `module_constants`, dated by deploy; the four boundary instants recorded there.
- **Storage policy** :21–27 (tiers, rehydration), :46, :50, :102 (cold restore needs Kyle to raise the Backblaze download cap), :216 (archive-before-delete has never run on the trade tables; manifest 0 rows for both; first eligible rows 2027-05-11 for VTS and 2027-07-15 for paper by the 365-day window).
- **What this batch touches:** it **reads** these tables and **writes** only committed query files and governance/study documents. It changes no component, so no SIM or System Manual content change is expected; Step 10 judges that explicitly. **Silence found:** neither the SIM nor the System Manual describes a per-cell accumulation gate or the REJECTED population's source — Step 10 decides whether the gate's definition belongs in the System Manual's calibration chapter once Part A is reviewed.

## 5. Step 1.b — provenance

**Tier 2 throughout** (nothing's behaviour changes). Corpora searched at the ref: `SPRINT_TO_LIVE_PLAN.md`, KD-186 r1–r4, KD-159 settled and Coltrane r1, `pm/DECISIONS.md`, `POST_AUDIT_ROADMAP.md`, `STORAGE_POLICY.md`, `ADJUSTMENT_FRAMEWORK.md`, `SYSTEM_MANUAL.md`, `SYSTEM_IMPACT_MAP.md`, `RUNNING_ISSUES.md`, git history of the plan.

- **The row's origin** — introduced in `94533f1bf` (2026-09-28, "Push to live plan: apply Langston's order review (F1-F11, S1-S3) and his sort findings"), commit body verbatim: *"F4 ACCUMULATION-GATE (CC-B) first in A4: per-cell n-floor after row:9; cells that cannot reach it resolve UNDERPOWERED."* Renamed into the Sprint to Live plan at `4f3668af2` (2026-09-29). KD-207 r4 text added 2026-12-06 (`652171e38`).
- **No standalone F4 document exists** — "Langston F4" appears only in the plan row and its quotation in KD-159 Coltrane r1:1474. `POST_AUDIT_ROADMAP` has no entry for the gate. Not a gap that blocks Step 1: the plan row and r4 carry the full requirement.
- **Disposition: (1) still relevant and correct** — the gate is unbuilt; its intent (no fit on too few outcomes) is unchanged by r4, which only pulls the preparation forward.
- **The reused instrument** (KD-159 paginated Closed Trades read) — **(1) still relevant**; its predicates are re-read at the ref in the pre-audit before reuse.
- **Ledger check (§9.5(b-ii)):** no `RUNNING_ISSUES` entry cites row 125 or `n_with_field`; #546 (placeholder values, :224) and #568 (absence read as a value, :185) are the rules the field clause applies, not findings against it; #644 (:2065) and #220 (:2984) are carried as above. Nothing here is re-scoped as a defect.

**Study registration (STUDY_FRAMEWORK §3).** Part A's dry-run counts are **exploratory** and pre-restart. The **floor** a cell must meet is **not chosen by row 125**: each consumer row registers its own floor and uncertainty in its own Step 1/2 before its counts are visible (r4:165: "the registered floor and uncertainty determine what each study can claim"). 125 publishes counts and the MET/UNDERPOWERED verdict against that registered number. The 30 used in the KD-159 receipt is an illustration only.

---

## 6. Open points (to settle in Step 2 or with the named owner)

- **O-1 (OLD, CC-A):** which document is the "§0a DB-size/cold-archive receipt"? No document by that name exists at the ref; candidates are `B_DB_SIZE_RELIEF_PROGRESS_REPORT.md` and `B_DISK_HEADROOM_COMPLETION_REPORT.md`. Asked alongside this dispatch.
- **O-2 (CC-A, row 152):** confirm the REJECTED source. Part A defines ACTIVE and VTS fully and REJECTED only to the extent row 152's capture contract allows; REJECTED stays data-blocked until 152 opens its window (r4:188).
- **O-3 (Kyle, only if needed):** the trade tables have never been archived (manifest holds 0 rows for them, `STORAGE_POLICY:216`), so no warm read of a trade table can be shown from real tiered data before their first rows age out — `vts_open_trades` 2027-05-11, `closed_trades` 2027-07-15 (oldest paper close 2026-07-15 + 365 days, same line). Part A shows the warm read on a table that has been tiered (e.g. `signal_eval_archive` partitions in the manifest) and records the trade-table restore path as **unexercised**. A cold restore needs Kyle to raise the Backblaze cap (`STORAGE_POLICY:102`) — not requested by this scope.
- **O-4:** API versus direct read for ACTIVE (§2) — settled in the pre-audit by a same-cutoff comparison.

## 7. Out of scope

Choosing any floor (consumer rows register their own) · fitting any setting · the REJECTED capture and replay (row 152) · the crypto decision-site fee stamp (needs its own slot, KD-159) · the row 99 epoch stamp and row 100 restart (CC-B, separate rows) · any write to the database · main Dashboard and AI pages (off-limits).

## 8. Scheduling

Desk work and read-only `dt-sql` reads only — **no staging slot, no deploy, no restart**; it does not touch the KD-185 deploy lock. List item 4 resumes precedence the moment ANALYST's A14 receipt arrives (r4:18); this batch then pauses at its current step.
