# B-LEARNING-RECORD-RESTART — STEP 1 SCOPE

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **100** ("The learning-record restart", plan row 9) · Owner: CC-B (NEW Claude) · Reviewer: Langston (Coltrane on the study-population points if Langston asks)
Decisions: **KD-22** (Kyle 2026-11-04: row 101m mechanics audit runs BEFORE this restart) · **KD-207** (Kyle 2026-12-06, adopts KD-186 r4: order 99/121 → 101m → 100 → 101/102) · **KD-215** (r4 §3 early-start list includes row 100, so Step 1 may run now) · **KD-258** (row 99b before 100) · **KD-260** (row 99c before 100) · plan origin `ec2213fd6` (Kyle 2026-09-28, Langston AGREE WITH CHANGES)
Status: **r1.7 — STEP 1 APPROVED (Langston PROCEED `1586350609140031539`, C-1..C-3 and Q-1..Q-3 folded); was r1.6 — Step 1 draft, OFFLINE, planning only; PM's 3b/3c answers folded; Q-4 withdrawn (already ruled, open for Kyle)** (PM assignment 2026-12-26, slot check `20261226T104325Z_CC-B`). No code, no staging read, no database read, no deploy. The restart keeps its place after every prerequisite; nothing here moves it earlier.
Read at: `origin/migration/aws-supabase` @ `8479efd1b` (every `SPRINT:n` below is a line of `1-system-manual/SPRINT_TO_LIVE_PLAN.md` at that ref).
Method: `edge-finding-method` skill loaded; `EDGE_FINDING_METHOD.md` (KD-184 r4, seven steps) and `STUDY_FRAMEWORK.md` read at the ref — see §7.

⚠️ **OPEN BY DESIGN — row 101m (`B-MECHANICS-AUDIT`, CC-A, STEP 2 of 11, SPRINT:451) can change this scope.** Every part marked **[OPEN-101m]** is drafted now and re-confirmed against 101m's findings before Step 2. A mechanical fault 101m finds that changes a closed trade becomes a new prerequisite (§3), not a footnote.

---

## 0. What this batch is for

Every Phase-25 calibration fits a setting on outcomes. If those outcomes were booked under a price rule, a cost rule, a sizing rule or a class label that has since been fixed, the fit learns the old defect. **This batch draws the line: after the last fix that changes what a closed trade looks like, it records one clean starting boundary for each learning stream — ACTIVE paper, VTS and REJECTED — so every later study counts only outcomes booked under today's rules.** It also states how a fix made AFTER the line moves it, so the line stays true without a second global restart each time something ships.

Row 125 (`B-ACCUMULATION-GATE`, mine, Part A done, OBSERVATION) counts from this boundary (`B_ACCUMULATION_GATE_SCOPE.md` line 120: "Part B waits on row 100"). Rows 101/102 (observation legs) open on it. Row 125's Part B and every tuning row 126-154a are therefore blocked on this batch, and this batch is blocked on the prerequisites in §3.

## 1. What the restart is, and is not

**It is a RECORD plus, where needed, an epoch move — not a data deletion.** Nothing is edited or deleted (`#596`). Old rows stay where they are and keep their epoch; readers exclude them by boundary.

**Intent, from the introducing commit (`ec2213fd6`, 2026-09-28, quoted verbatim):**
> "row:9 (the learning-record restart) moves from the end of A3 to the end of A2, after the LAST fix that changes what a closed trade looks like. His test, applied once per row: does it change entry_price, exit_price, quantity, the cost/fee terms or the class/strategy label? 37 prerequisites named by key as "after <KEY>", so S2 enforces them (77 after-references checked). Owners re-confirm their row at Step 1. Class-repair rows B-VTS-CLASS-LABEL-INTEGRITY / B-CLOSED-TRADES-CLASS-BACKFILL are not prerequisites (they repair history in place)."
> "B-EPOCH-PARITY-FENCE moves ahead of row:9 and carries stamping the resolved epoch onto each trade row at write time (calibration_state is a dead column), so a per-cell restart is a checkable row filter dated by deploy. Three post-restart cases named: no outcome change = nothing; one strategy or class = that cell only; all cells = a global restart."

**And the KD-207 r4 form (`KD-186_calibration-first-plan-order_r4.md` line 124, quoted):**
> "Satisfy the retained row 100 mechanics predecessors, record the effective build, settings and row 99 epoch, pass 101m, and execute 100. Reserve untouched confirmation dates at that boundary. The first eligible decision is the start of the corresponding stream." · "Open ACTIVE, VTS and REJECTED separately. For each required field or policy take the latest of epoch start, applicable policy deployment and first verified usable capture. A late field delays the affected cell. Record the original eligible denominator from that time, even when the outcome arrives later."

**Earlier history:** "learning record" first appears in the pre-live inventory (`0f6f445f3`, 2026-09-23). The calibration epoch itself is ITEM-4 (seed `2026-06-10-item4-step2-calibration-epoch.sql`; `ADJUSTMENT_FRAMEWORK.md:586`); its full provenance is §2a.

**It is not:** a reset of the paper balance (the §0a $820 balance/anchor reset is a separate Kyle decision for A5/155, r4 line 142); a fix to any prerequisite; a choice of any floor (consumer rows register their own, `B_ACCUMULATION_GATE_SCOPE.md` line 101).

## 2. Architectural read (1.a) — the components this batch touches

| component | role here | source read |
|---|---|---|
| `module_constants` module `calibration_epoch` + `server/core/metrics/calibration-epoch.ts` | the per-(source, asset_class) epoch every learning aggregate stamps; a mismatch resets the stream | SIM:3969 (`getCalibrationEpoch(source)`, fail-hard on missing row, boot assertion needs all three sources); ADJUSTMENT_FRAMEWORK:586 (rules 1-9) |
| `calibration_epoch_boundaries` (row 99, BUILT, NOT ON STAGING) | the ledger that dates each epoch value by its deploy, not by `updated_at` (rule 7) | migration `2026-12-07-b-epoch-parity-fence-a.sql` §3; ADJUSTMENT_FRAMEWORK:631 |
| `server/startup/calibration-epoch-ledger-check.ts` (row 99 P7.4/P7.5, BUILT, NOT ON STAGING; added r1.6, Langston `1586345324795011083`) | the boot check every epoch move must satisfy: (1) ledger cells and live `module_constants` epoch cells are the same set both ways, (2) per cell the chain starts with a `creation` row and each `from_epoch` equals the prior `to_epoch`, (3) the cell's last `to_epoch` equals the live value; a live epoch row off the `('*','*','*')` exchange/strategy/regime scope is reported as its own break. Warn-only on the operational queue, never refuses boot, never writes the ledger (file header :1-30) | ⇒ a restart bump that moves class rows and creates any new class cell must write, in the same reviewed migration, one `creation` row per new cell and one `bump` row per moved cell, or this check alerts on the next boot (G-1). ⇒ a strategy-scoped epoch row in `module_constants` would be flagged as an off-scope break by check (1)'s scope rule, so G-2 cannot be met by adding such a row without changing this check |
| `closed_trades` (paper) / `vts_open_trades` + `exit_decision_archive` | the ACTIVE and VTS outcome populations; the trade row carries its epoch at write time once row 99 is live | SIM:403; row 99 cell SPRINT:446 |
| row 152's Net Expectancy refusal record (`B-NETEV-REFUSAL-INSTRUMENT`, CLOSED 2026-12-07, SPRINT:530) | the REJECTED population's record; the instrument is built and proven, the study has not run; **OBJ-5(c) window accounting is HELD** (report :13-19: no count of refusals across a window is decision-grade yet) and its capture module changed after the release sha (`7a91379f7`, `789a67043`, `5f5d856ca`, 12-23) — which build serves is read at Step 2 | SPRINT:530; `B_NETEV_REFUSAL_INSTRUMENT_COMPLETION_REPORT.md` |
| row 125 extract (`B-ACCUMULATION-GATE`) | the first consumer; takes the boundary from `calibration_epoch` dated by deploy and the row 99 stamp | `B_ACCUMULATION_GATE_SCOPE.md` objective 1 |

**Provenance tier (1.b):** TIER 1 (behaviour this batch changes) = the epoch values and the boundary ledger — full provenance in §2a. TIER 2 (read only) = `closed_trades`, `vts_open_trades`, the refusal record, the row 125 extract — each built for exactly the use made here (ADJUSTMENT_FRAMEWORK:586 "pre- and post-calibration outcomes never silently blend"). Disposition for every component: **(1) still relevant and correct** — this batch uses them as built; the two design gaps in §6 are additions, not repairs.

### 2a. The System Manual read and the provenance read (1.a, 1.b; added r1.5 after PM's step check `1586343964372500553`)

**System Manual, read at `origin/migration/aws-supabase` (`SYSTEM_MANUAL.md`, located by `git grep -n -i "calibration_epoch|calibration epoch|epoch_boundaries"` and by the outcome-table names):**
| line | what it says | bearing on this batch |
|---|---|---|
| :6475 | the learning store is keyed `(source, assetClass, regime, strategy)` with `source` required (`vts`/`paper_sim`/`live`); Welford triplets and **per-source calibration epochs** (rows fail-hard, boot-asserted) ride beside the retained EMA | the epoch is per source and class; there is no strategy epoch, which is G-2 |
| :507 | worked boundary: the xStock fee deploy moved `xstock_spot` `vts 6→7`, `paper_sim 3→4` and created a class `live` row at 3; crypto and wildcard rows did not move — "the history either side of it may not be pooled" | the precedent this batch's record and G-1 follow: a class move is one row per (source, class) |
| :5945 | read `calibration_epoch` from `module_constants`, never from the manual, and date each boundary by its DEPLOY, not `updated_at`; lists the real 8a-P3, 8a-P4b, C1 and row 2 increment B boundaries, and notes row 2 objective 6 changed paper xStock exits and moved no epoch | the restart record dates every cell by deploy (objective 2); row 2 objective 6 is the same "impact named, not bumped" case as row 15, a reason for G-1's bump |
| :11568 | a rollback never moves an epoch backward: it raises it once more and writes a ledger row whose `kd207_verdict` is copied and whose `deployed_at_basis = 'operator-run'` | the ledger's basis set is five values, not the four §2 assumed (`operator-run` added by `2026-12-13-b-epoch-ledger-basis-check.sql`, row 121 B-ROLLBACK-EPOCH-FORWARD commit 2, built, not on staging); a restart bump's rollback inherits this |
| :638, :3861, :5103, :6040 | `closed_trades` cohort stamps, the `mode` column every reader partitions on, the decision-versus-fill state, and the one-record close rule | the ACTIVE stream's record; stream reads partition on `mode` and class |
| :350-351 | a refusal joins to a trade in two hops (refusal → `execution_attempt_audit` → `closed_trades`); window accounting not decision-grade until row 119a | the REJECTED stream's record and its held limit (§4) |
The manual is silent on a "learning-record restart" as such; this batch's objective 6 writes it there.

**Provenance (tier 1), corpora searched: `git log -S` on the ref (not path-limited), `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, the completion reports, `bridge/canonical/`.**
- **The epoch — introducing commit `becf000dc` (2026-06-10, "Item 4 Phase B step 2 … Langston Step-4 APPROVED"), first hit of `git log -S "getCalibrationEpoch" --reverse` and of `-S "'calibration_epoch'"`. Quoted verbatim:**
  > "per-source calibration_epoch v0 (manual-but-mandatory; bump-scope rule; Welford-reset-on-mismatch, EMA continues [documented limitation])"
  > "Epoch infra: calibration-epoch.ts (warmed read, fail-hard) + migration seed (3 rows) + b72-warmup all-3-rows boot assertion (Langston required addition — partial seed = deploy-time failure, not silent mid-close outage)."
  Governance close `89f0ef1b5` (same day) wrote the ADJUSTMENT_FRAMEWORK calibration-epochs section. **Intent:** a manual, mandatory counter per source that resets the learning statistics when it changes, so pre- and post-change outcomes never blend. This batch uses it exactly so: disposition (1).
- **The boundary ledger — introducing commit `ecd3f720c` (2026-12-07, "B-EPOCH-PARITY-FENCE: Step 3 deploy A — stamp the open epoch at every write, ledger the boundaries, fence it"), first code hit of `git log -S "calibration_epoch_boundaries" --reverse` (the earlier `baf4095ba` is its pre-audit). Quoted verbatim:**
  > "calibration_epoch integer NOT NULL DEFAULT 0 on closed_trades, active_open_positions, vts_open_trades; vts_open_trades.calibration_source with a CHECK equal to LearningSource; calibration_epoch_boundaries ledger + back-fill + P7.4 linkage check; drops calibration_state (rollback re-adds)."
  > "Boot: assertCalibrationEpochRows + warn-only checkCalibrationEpochLedger (P7.4/P7.5; operational queue, never the Dashboard; never writes ledger rows)."
  **Intent:** stamp each trade with the epoch open when it was written and date every epoch value by deploy, so a per-cell restart is a row filter. This is the `ec2213fd6` intent in §1, built. Disposition (1); built, not yet on staging (row 99 BUILT-WAITING).
- **Ledger and catalog by symbol:** `RUNNING_ISSUES` :9460 (a delete would step xStock `paper_sim` back, rule 9's origin) and :11045 (#1145, the reader census); `BATCH_CATALOG` carries no entry naming the ledger, because row 99 has not closed.
- **`bridge/canonical/` — CONSULTED, NO COVERAGE.** 14 files at the ref; `git grep -i "epoch"` returns no line in any of them, while the control `git grep -i "calibrat"` hits 5 files (Phase 8.8.4 calibration, Phase 11 ML calibration, `server/core/calibration/*`). The pre-governance design had parameter calibration but no epoch or boundary concept; both are June and December 2026 work.

## 3. The prerequisite census — state of every named item, with its source

**Method.** Read at `8479efd1b`: the row's status cell (re-derived by me for every row below), `MASTER_PLAN.md`, `BATCH_CATALOG.md`, `RUNNING_ISSUES.md` and the completion-report filenames. A helper did the first pass; I re-read every status cell myself. **Not read:** staging, Discord, deploy state. **The closed-trade test is the OWNER's call at the owner's Step 1** (`ec2213fd6`: "Owners re-confirm their row at Step 1"); the last column quotes what the row or its record states, never my judgement of someone else's batch.

**State key.** CLOSED · BUILT-WAITING (Step 5 done, held before Step 6) · IN PROGRESS · NOT STARTED (QUEUED).

| # | prerequisite | row | owner | state (status cell, SPRINT line) | closed-trade field the record names |
|---|---|---|---|---|---|
| 1 | B-XSTOCK-BID-TRIGGER-RELAND | 2 | CC-C | IN PROGRESS — "⏳ OPEN — retained-ring increment 1 and #961 completed Step 5" (:271) | exit side: "paper xStock stop/target triggers back on the bid" |
| 2 | B-VTS-MARK-SIDE | 3 | CC-C | CLOSED 2026-11-06 (:289) | entry price ("entries book on the guarded ask"); costs ("booked friction became per leg") |
| 3 | B-VTS-NO-DECISION-VALVE | 4 | CC-C | CLOSED 2026-11-06 (:292) | exit price ("no longer books its timeout at the midpoint") |
| 4 | B-SIZING-DEC-RESTORE | 9 | CC-C | CLOSED 2026-10-09 (:304) | quantity |
| 5 | #628 | 10 | CC-C | NOT STARTED (:316) — **r4 S6 drops this link** (see 3a) | — |
| 6 | B-REST-SIDES-TO-CACHE | 14 | CC-C | CLOSED 2026-11-06 (:320) | not stated |
| 7 | B-BOOK-STATE-RESTART-DURABLE | 15 | CC-C | CLOSED 2026-11-06 (:323) | impact named, not bumped (ADJUSTMENT_FRAMEWORK rule 2 third form: false `stop_hit` after restart) |
| 8 | row 16 = B-OHLC-WRITE-ORDER (#1031) | 16 | CC-C | CLOSED 2026-11-06 (:324) | not stated |
| 9 | B-PRICE-SIDE-BY-JOB | 17 | CC-C | IN PROGRESS — "IN FLIGHT — per piece" (:326); entry leg owed | entry price (VTS entry booking) |
| 10 | B-SYMBOL-CLASS-IDENTITY | 19 | CC-A | CLOSED 2026-12-07 (:335) | class label ("a ticker shared by a coin and a stock becomes two instruments") |
| 11 | B-RTB-SIGNAL-IDENTITY | 20 | Infra | NOT STARTED (:337) | not stated |
| 12 | B-XSTOCK-LIVE-FEED | 31 | CC-C | NOT STARTED (:348) | not stated |
| 13 | B-DISK-HEADROOM | 6 | Infra | CLOSED 2026-12-01 (:298) | not stated |
| 14 | B-PRICE-STALENESS-BOUND | 33 | CC-C | CLOSED 2026-10-20 (:349) — `BATCH_CATALOG` still reads open/observation (record mismatch, 3c) | not stated |
| 15 | B-CRYPTO-MARK-AGE-GATE | 38 | CC-C | NOT STARTED (:356) | not stated |
| 16 | #977 | 39 | CC-C | NOT STARTED (:357); row 39a says the open-position half shipped | not stated |
| 17 | B-XSTOCK-SESSION-FRESHNESS | 40 | CC-C | **entry sub-batch CLOSED 2026-10-15 (:359); umbrella remainder OPEN with no current plan row found** (3b) | not stated |
| 18 | B-DECIDED-INTENT-INDEX | 42 | CC-C | NOT STARTED (:360) | not stated |
| 19 | B-POST-GRID-MUTATION-CENSUS | 43 | CC-C | NOT STARTED (:361) | not stated (concerns the stop) |
| 20 | row 44 (VTS shared accessor, plan row 7) | 44 | CC-C | NOT STARTED (:362) | not stated |
| 21 | #972 | 46 | **CC-B (mine)** | NOT STARTED (:364) | not stated — **mine to judge at its Step 1** |
| 22 | #566 | 47 | **CC-B (mine)** | NOT STARTED (:365) | not stated — **mine to judge at its Step 1** |
| 23 | B-TARGET-FABRICATION | 53 | CC-C | NOT STARTED (:382) | not stated (targets) |
| 24 | B-ENTRY-LEVEL-RECHECK | 59 | **CC-B (mine)** | IN PROGRESS — increment 1 CLOSED 2026-10-12 (:388); 59a `B-RR-FLOOR-HEADROOM` CLOSED 2026-11-07 (:400); 59b, 59c, 59d QUEUED (:401-403, all mine); the RTB live-price refresh remains (:388; the row's own cell still lists 59a as remaining) | not stated (refuses opens) |
| 25 | B-INTENT-ENTRY-PARITY | 60 | CC-C | NOT STARTED (:404) — **r4 S6 drops this link** (3a) | entry price, quantity ("entry routes bypass the price grid and the sizer") |
| 26 | B-GRID-LIVE-PATH-PARITY | 61 | CC-C | NOT STARTED (:405) — **r4 S6 drops this link** (3a) | not stated |
| 27 | row 62 (resting-order deadline) | 62 | CC-C | NOT STARTED (:406) | not stated |
| 28 | B-EXIT-TICKER-LEG-ADAPTER-SIDES | 65 | CC-C | NOT STARTED (:408) | not stated |
| 29 | #204 | 67 | CC-C | NOT STARTED (:409) | not stated (stop prices) |
| 30 | row 68 (second exit implementation, plan row 3h.b) | 68 | CC-C | NOT STARTED (:410) | not stated |
| 31 | #166 | 71 | Infra | NOT STARTED (:413) | not stated |
| 32 | B-CLOSE-WRITER-COSTS | 72 | CC-A | CLOSED 2026-11-14 (:414) | costs ("no invented zero fees") |
| 33 | B-COST-MATH-CONSOLIDATION | 87 | CC-A (row owner; :432 notes "the batch is CC-C's (the report's owner line)") | **CLOSED 2026-07-31** — Step 11 confirmed at Langston `1532542898351116309`, its one condition discharged the same day (`RUNNING_ISSUES` #626); the cell read "DONE — Step-11 confirm owed (CC-C)" (:432) and PM is correcting it (PM `1586339379377340446`) | costs ("one home for cost maths") |
| 34 | #527 | 88 | CC-A | CLOSED 2026-11-05 (:434) — `RUNNING_ISSUES` #527 still reads OPEN (3c) | costs (xStock friction components) |
| 35 | row 101m B-MECHANICS-AUDIT | 101m | CC-A + Langston | IN PROGRESS — STEP 2 of 11 (:451) | — (the audit itself; KD-22) |
| 36 | B-EPOCH-PARITY-FENCE | 99 | **CC-B (mine)** | BUILT-WAITING — "PARKED — Step 5 done … behind the first staging release" (:446) | not a closed-trade change; it stamps the epoch on each trade row |
| 37 | B-RTB-REFRESH-INCARNATION | 99b | **CC-B (mine)** | BUILT-WAITING (:449) | not stated |
| 38 | B-ORCH-BAR-TIME | 99c | **CC-B (mine)** | BUILT-WAITING (:450) | not stated |

**Totals, over these 38 (each counted once):** CLOSED **12** (rows 3, 4, 6, 9, 14, 15, 16, 19, 33, 72, 87, 88) · row 40 **split** (entry sub-batch closed, umbrella open, 3b) · BUILT-WAITING **3** (99, 99b, 99c) · IN PROGRESS **4** (2, 17, 59, 101m) · NOT STARTED **18** (10, 20, 31, 38, 39, 42, 43, 44, 46, 47, 53, 60, 61, 62, 65, 67, 68, 71), of which r4 S6 removes 3 (10, 60, 61), leaving **15**. 12 + 1 + 3 + 4 + 18 = 38. Every item has a plan row and an owner; **none is ownerless.** Mine: 46 and 47 (not started), 59 (in progress, with 59b-d queued), 99 / 99b / 99c (built-waiting).

**Non-prerequisites, state only:** B-VTS-CLASS-LABEL-INTEGRITY (row 21, Infra, QUEUED, :338) and B-CLOSED-TRADES-CLASS-BACKFILL (row 22, Infra, QUEUED, :339) — they repair history in place.

### 3a. The three links r4 removes — recorded here as r4 directs
KD-207 adopts r4 ("r4, Langston-confirmed 2dcd85012", `pm/DECISIONS.md:231`), which says (r4 line 142) "Keep the row-100 named prerequisites except for the scoped removals in S4–6"; r4 line 149 calls the three "scoped links". Its displacement table says, of each:
- **row 10 / #628** — "Increment 2c deleted both #628 diagnostics … Three of four historical display fallbacks survive and join 87a. Drop the sizing limb from row 100." (r4 line 333)
- **row 60 / B-INTENT-ENTRY-PARITY** — "The remaining manual test route and #953 use legacy trade storage. ACTIVE reads paper closed_trades, which supplies the containment. Record the removal in row 100." (r4 line 336)
- **row 61 / B-GRID-LIVE-PATH-PARITY** — "The gap is live order-grid parity. A4 reads paper and VTS on their own price grids. Record the removal in row 100." (r4 line 337)

**Struck in r1.7 (Q-3, Langston Step 1 PROCEED `1586350609140031539`):** the row 100 cell now marks the three as removed by r4, with a pointer to this section.

### 3b. One prerequisite whose remaining scope has no visible home — to PM, not started
Row 40 marks `B-ENTRY-CONSUMPTION-FRESHNESS` CLOSED and says "Resting makers and the umbrella's alert/exit/dedupe work remain in their separately placed batches." r4 (line 149) says "Row 40's closed entry leg alone cannot discharge the freshness umbrella." `MASTER_PLAN.md:90` at `8479efd1b` placed #441 `B-XSTOCK-SESSION-FRESHNESS` at "plan row 158" (row 158 is `B-SEC-HARDEN`); **superseded — PM corrected that line at `3c09e7214`, and it now names itself the home of the whole remainder (see PM's answer below).** **I found no open sprint row carrying the umbrella remainder** (searched the plan for the batch id and "441"; a search miss is a lead, not an absence). What does exist: §0a (SPRINT:162) lists the umbrella as continuing "as its sprint row"; several `RUNNING_ISSUES` HOME lines (:607, :1468, :3953, :11021) still place items at row 40, whose cell is CLOSED; the open items are written out in `PHASE_19_PLAN` row `3b.f-c` (:50); and the #441 watch is ordered in `MASTER_PLAN.md:90`, `pm/OPEN_BATCH_REGISTER.md:103` and CC-A's task list (:45). So the work is ordered, but its sprint-row home and which part of it changes a closed trade are not stated in one place. ⇒ This goes to PM as a record mismatch to reconcile (PM owns MASTER_PLAN, KD-218), with the question row 100 needs answered: **which part of the umbrella changes a closed trade, and where is it placed.**

**PM's answer (`1586339379377340446`, 12-26):** the remainder's home is the `MASTER_PLAN` §3 line for #441 (its "plan row 158" was a wrong citation, corrected to say it carries the whole remainder); it has no sprint row, and row 40 covers only the closed entry sub-batch. ANALYST states at its return which part, if any, changes a closed trade. **Until then it stays an OPEN prerequisite of this batch.**

### 3c. Record mismatches the restart must see settled before it relies on the item
- row 33: plan CLOSED 2026-10-20 vs `BATCH_CATALOG` open/observation.
- row 87: "DONE — Step-11 confirm owed (CC-C)"; r4 line 149: "Reconcile 87's deployed arithmetic with its remaining report confirmation."
- row 88 / #527: plan CLOSED vs `RUNNING_ISSUES` #527 OPEN.
- row 72: plan CLOSED; its cell also says the Step 11 report was filed for confirmation (helper's read; I re-check at Step 2).
**Settled by PM (`1586339379377340446`), each read in Langston's own posts:** row 87 CLOSED 2026-07-31 (`1532542898351116309`, condition discharged, #626); row 33 CLOSED 2026-10-20 (`1562125749543116811`, catalog corrected); row 72 CLOSED 2026-11-14 (`1571003025248620699`, nothing owed); row 88/#527 closed (its closing line sits under the old OPEN heading). PM's record corrections land with PM's next push; Step 2 re-reads them at the ref.

### 3d. [OPEN-101m] New prerequisites from the mechanics audit
Row 101m (`B-MECHANICS-AUDIT`) is at Step 2; its P-4 direction leg reported "3 errors in 139 units" (`138fad8ff`, commit subject only — not read). Any 101m finding that changes entry price, exit price, quantity, cost terms or the class/strategy label on a closed trade joins §3 as a named prerequisite with its own row, via PM.

## 4. The populations — opened separately, each with its own start rule

r4 line 124 binds: open ACTIVE, VTS and REJECTED **separately**; for each required field or policy the start is the **latest of (a) epoch start, (b) applicable policy deployment, (c) first verified usable capture**; a late field delays only the affected cell; the original eligible denominator is recorded from that time even when the outcome arrives later.

| stream | what counts as one case | record | start rule | excluded at the boundary |
|---|---|---|---|---|
| **ACTIVE paper** | one booked paper close in `closed_trades` (mode paper), opened AND closed after the stream's start | `closed_trades`, epoch stamped at write by row 99 | latest of: the restart's epoch start for (paper_sim, class); the deploy of the last prerequisite that changes that class's closed trade; first verified capture of each field a consumer needs | **straddlers** (opened before, closed after) — **quarantined and labelled** (feed no stream, kept and counted; proposed rule, OPEN — see Q-4); the 19-row ACTIVE register (ADJUSTMENT_FRAMEWORK rule 8, `active_register.sql`) by id; never-filled makers counted separately (r4 line 159) |
| **VTS** | one closed VTS trade in `vts_open_trades` (both lanes), opened and closed after start | `vts_open_trades` + `exit_decision_archive`, epoch stamped at write | as ACTIVE, on (vts, class); VTS outcome and excursion fields start at rows 103/104's first verified capture | straddlers; rule 8 Class A/B members and `#1145` selector rows by id; unpriced timeouts are NULL outcomes, counted not graded |
| **REJECTED** | one Net Expectancy refusal on row 152's record, with its own decision time | row 152's refusal record (CLOSED, instrument proven) | latest of: epoch start; row 152's live date (`bf656884c`, 2026-12-07 08:39:45Z) or later policy deploy; first verified usable capture of the replay fields (price, depth, time ordering, identity — r4 line 161) | refusals whose replay lacks those fields stay ungraded (r4 line 161: "A known gate rejection can be counted. A missed winner … remains ungraded if replay lacks prices, depth, time ordering or identity"); OBJ-5(c) window accounting is held on `#1265` |

**[OPEN-101m]** the per-field start dates (column 4, part c) depend on which captures 101m and rows 103/104/106/107/112-114/118-120/123 prove usable; this batch records them as found, never assumes them.

## 5. The restart record — what is written at the boundary

One committed record file plus ledger rows, written in the restart's own deploy:
1. **Effective build** — the 40-character sha served at the restart (from `dt-deploy`'s record, not the clone).
2. **Settings** — the values of every DB-governed setting a learning stream depends on, read at the restart (`module_constants` modules named per stream at Step 2; TEC/SQE thresholds; fee basis per class), pinned in the record **each with its own `updated_at`, `updated_by` and the basis of its boundary date** (deploy record, migration, or hand change), not the bare value — rule 7 shows a row's stamp is not always its boundary, and a snapshot of bare numbers makes a later diff legible but not datable (C-3, Langston Step 1 PROCEED `1586350609140031539`).
3. **Row 99 epoch** — every (source, asset_class) cell's epoch value at the restart and its ledger row, read from `calibration_epoch_boundaries`, never `updated_at` (rule 7).
4. **Reserved confirmation dates** — the untouched dates no study may open until its registered confirmation read (r4 line 124 "Reserve untouched confirmation dates at that boundary"; EDGE_FINDING_METHOD step 5 protects the final test). The record names the reservation; the length is a period whose length is the point (§9.4 permits a date here).
5. **Per-stream start instants** (§4) and the excluded counts at the boundary (straddlers, register members), so the original denominator is known.
6. **Known non-restarted input (C-1, Langston Step 1 PROCEED `1586350609140031539`).** The B67.4 outcome-feedback factor is NOT reset by the boundary: an epoch change resets only the Welford triplet, lazily on that cell's next close (`outcome-feedback-store.ts:357-367`); `ema_pnl_pct` and `sample_count` carry across (`:351`), and `computeOutcomeFeedbackFactor` reads exactly those two and never the epoch (`:456-460`; callers `signal-orchestrator.ts:1938`, `vts-runner.ts:2936`). The store persists to disk with a 168 h load expiry, so for a cell that keeps trading the carry is unbounded in time. Live settings at the record: module `outcome_feedback` (`min_samples`, `sensitivity`, factor band, `expiry_hours`), pinned per item 2. ADJUSTMENT_FRAMEWORK rule 4 says not to fix this, so it is working-as-designed and is recorded, not changed. **Magnitude, stated honestly:** it contaminates no closed-trade field; part of the post-boundary population was SELECTED using pre-boundary outcome signal, bounded by one clamped modulator. The record names it so no study cites the boundary for a cleanliness it does not have.

## 6. Two design gaps the restart exposes — for Langston at Step 1, decided at Step 2

**G-1. Does the restart move the epoch, or only record it?** If every prerequisite that changed a closed trade also bumped its cell, the current epoch is already clean and the restart only records it. But at least one prerequisite took the "impact named, not bumped" form (row 15, ADJUSTMENT_FRAMEWORK rule 2), so pre-fix rows can share an epoch with post-fix rows. **DECIDED (Q-1, Langston Step 1 PROCEED `1586350609140031539`): one all-cell bump at the restart deploy, no ledger amendment.** Every stream's start is then a deploy-dated epoch boundary a reader can filter on, with no per-prerequisite time arithmetic. Record-only is refuted on evidence: two documented impact-named-not-bumped cases (row 15; row 2 objective 6, `SYSTEM_MANUAL:5945`, 2026-10-16 15:10:55Z), so the current value pools across at least two boundaries. **Cost, corrected (C-1):** the bump resets the Welford statistics of every learning cell on its next close; it does NOT reset the B67.4 outcome-feedback factor's average or count, which carry across (§5 item 6).
⚠️ **The ledger can record the move but cannot LABEL it:** `calibration_epoch_boundaries_wildcard_verdict_check` (`2026-12-07-b-epoch-parity-fence-a.sql`) ties `kd207_verdict = 'all-cell'` to `asset_class = '*'`, so an all-cell restart that must also move the CLASS rows (which override the wildcard; bumping only `*` leaves a class with its own row unmoved, ADJUSTMENT_FRAMEWORK rule 6) stamps those rows `class-local`. **Decided:** class rows bumped `class-local`, wildcard rows `all-cell`, all tied together by one `batch_id`, `citation` and deploy instant; no ledger amendment (the biconditional is an honest invariant — a class row is not a wildcard row). At staging today that is **8 bump rows, 0 creation rows** (3 wildcard + 5 class, all on the `('*','*','*')` scope, Langston live read); Step 2 re-reads the live cell set. The bump migration writes a `creation` row for every new class cell and a `bump` row for every moved cell, so the boot ledger check (§2) stays clean.

**G-2. Case 2 for a strategy-local change has no epoch cell.** The epoch resolves per (source, asset_class) with `strategy: '*'` (`calibration-epoch.ts:51,:60`); the ledger has no strategy column; `strategy-local` is reserved by a comment only (the CHECK would accept it on any class row). `module_constants` itself HAS a `strategy` key column, which the fence migration requires to be `'*'` for epoch rows — the dimension exists and is unused, and the boot ledger check (§2) reports any epoch row off the `('*','*','*')` scope as a break, so a strategy epoch needs that check changed too. So "a change to one strategy restarts only that cell" cannot be read through the stamped epoch today. Options for Step 2: a strategy dimension on the ledger (readers filter by strategy and boundary), or a strategy-local change bumps the class cell and over-resets its siblings. **DECIDED (Q-2, Langston Step 1 PROCEED `1586350609140031539`): its own row, not this batch** — a proposal for Kyle's agreed list (§11), not a placement. Measured cost: the resolver, a ledger column, the boot check's scope rule, and six live `getCalibrationEpoch` call sites (`active-execution-engine.ts:6764`, `refusal-capture.ts:283`, `excursion-cron.ts:60`, `vts-service.ts:1131`, `vts-trade-persistence.ts:71`, `storage.ts:3373`), with the cell count rising from 8 to 38 or more, 21 of which row 125's cell says have never traded. Until then case 2 for one strategy means a class-cell bump that over-resets its siblings.

## 7. Edge-finding method — how each step applies (KD-184 r4)

This batch fits no number. It defines **whose outcomes every later study sees** (method step 2), so the method binds it there and nowhere else.
- **Step 1 (what decision a better prediction changes):** N/A — no prediction. The decision it serves is every Phase-25 tuning row's; each registers its own.
- **Step 2 (whose outcomes we will see): THIS BATCH'S CORE.** Eligible case per stream (§4); the outcome that disappears (never-filled makers, unpriced timeouts, ungraded refusals) is counted, not dropped; the recording and timing changes at the boundary are exactly what the start rule controls for; shared events (one signal → paper and VTS) are joined by stable id (row 114), not double-counted.
- **Steps 3-6:** N/A — no model is fitted, chosen, scored or ablated here.
- **Step 5's protection of the final test** applies through §5 item 4: the reserved confirmation dates.
- **Step 7:** N/A — no rule is retained or retired.
- **STUDY_FRAMEWORK §1 plan record:** written for the boundary itself at Step 2 (population and source per stream, exclusions with rationale, the time each input becomes available).

## 8. Objectives (each with its proof)

| # | objective | PROOF (instrument · where · PASS · FAIL) |
|---|---|---|
| **1** | Every prerequisite in §3 is CLOSED, or dropped with its cited reason (3a), or its remaining scope is shown not to change a closed trade by its owner; the three record mismatches (3c) and the umbrella placement (3b) are settled. **[OPEN-101m]** | the plan cells and completion reports at the restart ref · repo · PASS: every row CLOSED or cited-dropped · FAIL: any row open with a closed-trade effect |
| **2** | Row 101m is passed (KD-22) and rows 99, 99b, 99c are live on staging. | 101m's completion report; `dt-deploy` record for each · repo + staging · PASS: all present · FAIL: any absent |
| **3** | The restart record (§5) exists, committed, carrying build, settings, every cell's epoch with its ledger row, the reserved confirmation dates and the per-stream starts. | the record file at the ref; the ledger read through `dt-sql` · PASS: every item present and the ledger chain check clean · FAIL: any item missing or a cell whose record and ledger disagree |
| **4** | ACTIVE, VTS and REJECTED are opened separately, each with its start instant and its excluded-at-boundary counts (straddlers, register members). | row 125's extract run at the boundary · staging (read-only) · PASS: three streams, three starts, counts printed as n_total / n_with_field · FAIL: a pooled stream or a missing start |
| **5** | G-1 decided and implemented (epoch moved or recorded, ledger able to express it). | the migration (if any) and its ledger rows · repo + staging · PASS: a reader filtering on the epoch gets only post-boundary rows in a known-positive check across all THREE bands — one unstamped legacy row (`calibration_epoch = 0`), one stamped pre-restart row, one stamped post-restart row — each landing on its side (C-2, Langston Step 1 PROCEED `1586350609140031539`: two bands cannot tell a correct filter from one that merely drops zeros) · FAIL: any of the three lands on the wrong side |
| **6** | The three after-restart cases are written as a reader's rule and a writer's rule: (1) no outcome change moves nothing; (2) a one-class change bumps that class cell, dated by deploy (and G-2's answer for one strategy); (3) an all-cell change is a global restart — in `ADJUSTMENT_FRAMEWORK` and `SYSTEM_MANUAL`, cross-referenced from row 99's per-item rule. **The reader's rule carries the recovering query** — a restart is the ledger row set sharing one `batch_id` and deploy instant that covers every live cell — because `kd207_verdict` alone cannot say it (Q-1 condition); and it **states that the boundary does not reach the B67.4 outcome-feedback factor** (C-1). | the two documents at the ref · repo · PASS: each case states who declares it (the changing batch's Step 2), what moves, and how a reader applies it · FAIL: any case without all three |

## 9. Out of scope
Fixing any prerequisite · choosing any floor · the paper balance reset · any write to the database outside the restart's own migration · main Dashboard and AI pages (off-limits) · re-labelling history (rows 21/22).

## 10. Questions for Langston at Step 1
- **Q-1. RULED (Langston Step 1 PROCEED `1586350609140031539`): move it — one all-cell bump, no ledger amendment;** condition folded into objective 6.
- **Q-2. RULED: its own row; a proposal for Kyle's list (§11).**
- **Q-3. RULED: yes, strike the three, leaving a visible pointer to §3a** — recording a decision Kyle already made (KD-207 adopts r4), so no new slot. Done in r1.7's commit.
- **Q-4. WITHDRAWN — already ruled, not re-asked (PM `1586341248288161858`).** Langston's 2026-12-07 ruling on row 99 (`1579413777915580458`) offered quarantine-and-label: a straddler feeds no stream but is kept, labelled and counted; the choice against counting it in its opening epoch turns on the share of closes that straddle a reset. I took it to Kyle the same day (`1579429996638896171`) as a new adjustment-framework rule recommending quarantine-and-label; **it is OPEN with PM for Kyle, waiting on the straddle rate that row 99's deploy A measures.** This scope carries quarantine-and-label as the PROPOSED rule, marked OPEN pending Kyle and that rate. Two clauses of that ruling carried at Langston's request (`1586341913345400944`): **(a) the decision is Kyle's** — Langston 12-07: *"a new adjustment-framework rule (`#1145` and rule 4 do not reach it), which §5 puts on his side of the line. §13 disposition: a proposal for his agreed list, owner CC-B — not a placement"*; so this scope cites the 12-07 ruling and Kyle's open decision, not a fresh verdict. **(b) the alternative's reach shrinks while the decision is open** — only rows written after row 99's deploy A carry a non-zero open stamp; every earlier row reads `0`, so no straddler opened before deploy A can be re-keyed or even identified, and that unidentifiable population grows for as long as the decision stays open. That is a reason to settle it sooner, and it stays Kyle's to settle.

## 11. To PM (proposals, nothing started)
- 3b and 3c: ANSWERED by PM `1586339379377340446` (folded in r1.2 above).
- Row 100 batch id `B-LEARNING-RECORD-RESTART` written into the row's batch cell in this commit (workflow-01 DO 3).
- **PROPOSAL for Kyle's list (Q-2, Langston `1586350609140031539`, §13 disposition): a strategy dimension for the calibration epoch** — resolver, ledger column, boot-check scope rule and six `getCalibrationEpoch` call sites, so a one-strategy change restarts only that strategy's cell. Owner proposed: CC-B. Not a placement; PM slots it if Kyle agrees.

## 12. Review record
`REVIEWER r1: object handed (this file at 346eb9b99) for claims 1-4, claim-only for 5-6 · what other states are consistent with the cited objects · 7 hits: row 59 cell lag (59a closed), r4 :333 wording, r4 :147→:149 twice, row 87 owner note, row 152 OBJ-5(c) held and capture changed after release, umbrella remainder ordered outside the sprint plan, ledger records the move but cannot label it and module_constants has an unused strategy key · re-derived y (59a-d status cells, r4 :147/:149 and the two quotes, at origin) · all folded in r1.1`
