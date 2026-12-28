# B-TRADE-RECORD-RETENTION — COMPLETION REPORT (the close-out)

**Batch:** B-TRADE-RECORD-RETENTION close-out · sprint plan row 1e · `#1122` (legs 1-2 of `#599`'s retention work) · alert `c5cf4a87` · owner CC-A · change-class: architecture
**Scope:** `Claude Comms and Packages/Scope Files/B_TRADE_RECORD_RETENTION_SCOPE.md` r2 §0 (Step 1 PROCEED, Langston `1587110162781708299`; conditions C-1..C-3 folded `d56141684`, §0.5)
**Pre-audit and plan:** `Claude Comms and Packages/Scope Files/B_TRADE_RECORD_RETENTION_PRE_AUDIT.md` (Step 2 PROCEED `1587120967086379050`, folded `7c3713b7f`)
**Change list:** `Claude Comms and Packages/Change Lists/B_TRADE_RECORD_RETENTION_CHANGE_LIST.md`

## OPEN AT CLOSE — stated first

1. **OBJ-6, the basis for keeping closed `vts_open_trades` rows 365 days, is Kyle's decision and is not yet made.** The leg-1 migration called 365 a temporary extension until leg 3; leg 3 is withdrawn (OBJ-5), and the table had no row in the Storage Policy's per-table list, so 365 was never a documented exception (§2.5: a table absent from §3 is unreviewed). It now has a §3 row marked *basis pending Kyle*, and §2.5 says it is the only above-default row with no stated basis. **Disposition: decision required — no work, on PM's question to Kyle `1587112312819556535`.** Owner: Kyle (decider), carried by PM. Closing condition: Kyle names a window or a basis, and the §3 row records it. Failure condition: none time-bound — nothing is deletable before the 2027-05-12 run (below), so the question carries no data risk before then. Alert `c5cf4a87` is resolved at this close, citing this report, as the scope set (OBJ-6). Because the resolve removes the only forcing function, PM carries the question as a pending Kyle decision: `1-system-manual/pm/PM_TASK_LIST.md`, T6 item 77, with the three options, the first eligible run and this alert (PM `1587146389119439030`, answering Langston's Step 11 point `1587146238250328065`).
2. **`#619` (skip-marked migrations carry no seed data) and `#617` (the alternates linking id) are stated, not closed** (scope §0.3).
   - **`#619`:** Owner: Kyle (decider), carried by PM. Its recorded home was never confirmed (`RUNNING_ISSUES` `#619`: *"its own batch — needs an owner (proposed CC-A, governance/infra lane); Kyle or Langston to confirm."*). A new batch needs Kyle's agreed list (2026-10-19), so this report creates none. **Carrier: `1-system-manual/pm/PM_TASK_LIST.md` T6 item 78** — PM vets it and brings it to Kyle for an owner and a slot (PM governance check, 2026-12-28). Closing condition: Kyle slots it and the `#619` entry names that placement. Failure condition: a database is rebuilt from the migrations before it is slotted — the skip-marked rows' seed data would be missing, which is what `#619` describes.
   - **`#617`:** home superseded 2026-12-23 by CC-B to `B-TRADE-RECORD-JOINABILITY`, `SPRINT_TO_LIVE_PLAN.md` row 114 (2.4g-4), owner CC-B; its OBJ-1 carries this entry. Closing condition: that batch's close. Failure condition: row 114's OBJ-1 is not live before the 2027-05-12 retention run, the first that can delete a closed `vts_open_trades` row (item 1). From that run on, each nightly run deletes another day of parent trades, and the alternates rows of a deleted parent can never be linked (`B_TRADE_RECORD_JOINABILITY_SCOPE.md:51`). Until then nothing is lost. Leg 1's re-seed from 90 to 365 days moved that horizon out (Langston, `1587183275267596369`).

## PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED:** the first row that can be deleted goes at the 2027-05-11 run (scope r2 §0, OBJ-1). **NOW:** the 2027-05-12 run. **REASON:** the lane rounds its cutoff down to the start of the day (`b75-retention-sweep.ts:1916-1918`), so the 2027-05-11 run cuts at 2026-05-11T00:00:00Z, below the oldest closed row (2026-05-11 00:06:25Z). Langston, Step 4 round 1.
- **PREVIOUSLY STATED:** leg 1 shipped 2026-07-30. **NOW:** 2026-07-29 UTC (window change `cdc1c3cad` 2026-07-29T23:47:57Z; setting written 23:58:42Z); leg 2 stays 2026-07-30 (00:25-00:43Z). **REASON:** the earlier date read the last leg-1 commit (`e3cacb56e`, 00:08:23Z on 07-30), which crosses midnight. Corrected at five sites (`6ffaf628f`, `b33cf5cf9`).
- **PREVIOUSLY STATED (the `closed_trades` spec comment, `#599`, 2026-08-06):** rows with no close time are "the B7.2c never-filled maker pendings, 3 known", and "the exclusion is logged". **NOW:** 20 rows, all open paper positions; nothing logs the exclusion. **REASON:** measured on staging 2026-12-28 ~16:10Z (below); comment corrected `1db42f056`.

## OBJECTIVES

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | Storage Policy §9 C states the live mechanism; §3 gains a `vts_open_trades` row; §9 A gains the trade-table rows | **YES** | §9 C rewritten (`9b4ad30d3`, folds `780fb11d7`, `6ffaf628f`, `1db42f056`). Grep proof at the ref: `sweepClosedOpenTrades`, `HARD DELETE, NO ARCHIVE` and `2026-08-09` return one line, `:233`, which states the function "was removed by `B-TRADE-TIER-REGISTER`" (a history pointer, PASS by the scope's rule); the control at `e7ca256a8` returns 3 lines. The C-2 enumeration (every `archive: true` member of `PLAIN_RETENTION_TABLES` appears in §9 A or §9 B) is in the pre-audit; §9 A also gained the refusal and correlation-skip rows Langston routed. |
| OBJ-2 | `PHASE_19_PLAN.md:176` closed in place, no present-tense deadline | **YES** | Closed in place 2026-12-28 (`9b4ad30d3`, heading `:166` clarified `b33cf5cf9`); the 2026-08-09 date is marked as the removed deleter's; the report path is added at this close. |
| OBJ-3 | Scope header and §1 stop reading as live | **YES** | Header shows r2 and "NO DEADLINE"; §1's first line is the r1-record banner. Class marker on its own line (`b33cf5cf9`; alert `1869abca` cleared itself 15:49:24Z). |
| OBJ-4 | The stale code comment corrected, comment only | **YES** | `vts-runner.ts` comment (`9b4ad30d3`, `780fb11d7`) reads the window from its setting. Census of comments naming the deleter is in the pre-audit; it missed the `closed_trades` spec comment, which Langston found at Step 8 and `1db42f056` corrected (comment lines only — he confirmed every changed line is a comment and the spec at `:278` is byte-identical). |
| OBJ-5 | Leg 3's disposition as an output with its citation | **YES — withdrawn, labelled UNOBSERVED** | The export is the whole row: every exporter branch exports the whole row — the plain branches by `SELECT *` (`partition-exporter.ts:321`, `:330`), the tie-breaker branches by `to_jsonb(src)` (`:296`, `:308`) — so which branch a table takes does not matter (Langston, Step 11 `1587176979189469277`), and entry fields of rows closed before leg 2 survive in the archive copy. Unobserved because the lane has never archived this table. Disposition 5; the leg-3 card moved to Complete. |
| OBJ-6 | The 365-day window's expiry | **PARTIAL** | Answered at Step 1: not a documented exception; the window is Kyle's. §3 row added, basis pending. Kyle's ruling is open (top of report). `c5cf4a87` resolved at the close citing this report. |
| OBJ-7 | The governance set | **YES** | Step 10 ledger `e2407281f` (transcribed below). The scope's proof (no `gov-*` alert names this batch on the next checker tick) is read after this report lands and recorded in the close commit. |

## WHAT SHIPPED

Documents and two code comments. No running code changed, so no deploy was owed (scope §0.4, confirmed at Step 4). Storage Policy §2.5, §3, §9 A and §9 C; System Impact Map `vts_open_trades` and `vts-trade-persistence.ts` blocks and the twin intentional-reap note at `:100`; System Manual exit-decision archive row (the four entry-mode keys); `PHASE_19_PLAN` :163, :166, :176; `POST_AUDIT_ROADMAP` Phase 21.6 item 1; `RUNNING_ISSUES` entries under `#599`, `#617`, `#619`, `#1122` and the lines that still named the removed function; `vts-runner.ts` and `b75-retention-sweep.ts` comments.

## REVIEW, CI, VERIFICATION

- **Step 4:** CHANGES-NEEDED `1587125808332415018` (six items, folded `780fb11d7`), CHANGES-NEEDED (narrow) `1587129249477697668` (folded `6ffaf628f`), **PROCEED `1587132442454654997`**, residuals folded `b33cf5cf9`.
- **Step 5 CI:** run `52328964419` at `e5998b878` (contains `b33cf5cf9`), 7 of 7 jobs `success`, read per job. **The Step 8 fold `1db42f056` broke the Test Suite, and the cause was mine:** run `52333823691` at `3ffbd086a` failed one test of 8,460, `server/tests/unit/b-trade-tier-register.test.ts` "source fences", which forbids the quoted literal `'never_filled'` anywhere in the sweep source so a literal cannot bypass the shared non-outcome list; my comment contained it (PM Claude found it, 16:35Z). Fixed at `ef3d0dd52` by rewording the comment (local run of that file 5/5). **Green run of record: `52338769933` at `7fc11e847` (contains `ef3d0dd52`, and so `1db42f056` and `69b564c9b`), 7 of 7 jobs `success`, read per job** (TypeScript Check, Test Suite, Build, Docker Build and the three mutation-test jobs). The run on `1db42f056` itself (`52333413238`) was cancelled by a later push and is not cited.
- **Step 6:** no deploy.
- **Step 7 (staging, `dt-sql`, 2026-12-28 ~15:5xZ):** `vts_open_trades.closed_gc_retention_days` 365 (written 2026-07-29 23:58:42Z by `b-trade-record-retention-leg1`); `closed_trades.hot_retention_days` 365 (2026-08-06 22:35:24Z, `b-trade-tier-register`). `vts_open_trades`: 306,236 closed, 284 open, oldest closed 2026-05-11 00:06:25.984383Z, 151,419 past 90 days, 0 past 365 days. `closed_trades`: 2,866 rows, oldest 2026-07-15 06:18:24Z. `data_archive_manifest`: no row for either table; positive control from the same query, `signal_eval_archive` 221 warm and `exit_decision_archive` 6 warm + 1 cold. Sweep log (`b75-retention.log`): last written 02:26:04Z, its last pair for both tables "no age-eligible rows — nothing to archive" at the cutoff 2025-12-28T00:00:00.000Z (day-floored). No UI surface: the batch changes no page.
- **Step 8:** Langston re-derived every Step 7 read at 15:58Z (**PROCEED `1587139210224078921`**; the row counts moved as live gauges, the gated values did not) and raised the `closed_trades` comment finding. Fold measurement (~16:10Z): 20 rows with no close time, 20 of 20 matching an open paper position in `active_open_positions` on (symbol, asset class, mode), each opened within ~50 ms of its position; `never_filled` rows 390, none without a close time (the never-filled path writes `closedAt: new Date()`, `active-execution-engine.ts:3327`). Langston **PROCEED on the fold `1587142137542353069`**, noting the universal "no close time = open" is true going forward by B-CLOSE-WRITER-COSTS P-16's refusal path (`active-execution-engine.ts:3315-3317`) and backward by the 20 of 20; no work.

REVIEWER: claim-only, not run — the load-bearing claims (the export is every column; nothing is deletable before 2027-05-12; the 20 rows are open positions) were each re-derived at the ref by Langston at Steps 2, 4 and 8 rather than by a fresh reader. NOT RE-READ by a fresh reader.

## NEW FINDINGS

- **The `closed_trades` spec comment** (above) — a comment, not a defect; behaviour was right. Folded.
- **The batch catalog headers for rows 1b and 1d still read "Step 11 next" after both closed.** Corrected in the Step 10 commit (disposition 1).

## HONEST RESIDUAL

- **The archive-then-delete path has never run on either trade table.** Everything said about what happens to a row at 365 days rests on the code and on the lane's behaviour on other tables; the first run that can act on `vts_open_trades` is 2027-05-12, and on `closed_trades` 2027-07-16 (oldest row 2026-07-15 06:18:24Z, same day-floor).
- **The comment census was instrument-narrow** — it searched for the deleter's names, so it could not reach a comment that described the same tables without them. Filed once under `enumerator-blind-spot` in `MISTAKE_PATTERNS.md`.
- **Leg-2 commits (`745d5b68d`, `ffe875921`, 2026-07-30) do not lead with the batch id**, so the governance checker never graded them as this batch. Recorded here; nothing to change in an applied history.

## GOVERNANCE FILES CHANGED — transcribed from the Step 10 tier ledger (commit `e2407281f`)

CHANGE-CLASS: architecture

| tier | document | req/judged | verdict | line |
|---|---|---|---|---|
| T1 | BATCH_CATALOG.md | REQUIRED | ✅ | row 1e entry; rows 1b and 1d headers corrected to CLOSED |
| T1 | PHASE_HISTORY.md | REQUIRED | ✅ | 2026-12-28 row 1e entry |
| T1 | SPRINT_TO_LIVE_PLAN.md | REQUIRED | ✅ | row 1e status; row 103 note `b33cf5cf9`; CLOSED + report link land with the close commit |
| T1 | MASTER_PLAN.md | REQUIRED (item 1e, §2 2a) | BLOCKED | PM-owned (KD-218); PM sets 1e at the close |
| T1 | PHASE_19_PLAN.md | REQUIRED (rows in flight) | ✅ | :163, :166, :176 closed in place; report path added at the close |
| T1 | shared MEMORY.md + MEMORY_CC_A.md | REQUIRED | ✅ | the trade tables' only deleter; position line; mirrored |
| T1 | SCOPE | REQUIRED | ✅ | r2 §0 (`d56141684`); class marker (`b33cf5cf9`) |
| T1 | PRE_AUDIT | REQUIRED | ✅ | `7c3713b7f`; §2.4 wording (`1db42f056`) |
| T1 | COMPLETION_REPORT | REQUIRED | ✅ | this file |
| T1 | Observation column | judged | N/A | no observation window (scope §0.4) |
| T1 | session task lists | REQUIRED | ✅ | `CC_A_SESSION_TASK_LIST.md` row; CC_B, CC_C, CC_INFRA N/A — not mine |
| T1 | Langston MEMORY.md | REQUIRED | ✅ | `langston-memory-write`, part `00-legacy.md` → `e71b30e9dff7` |
| T2 | SYSTEM_MANUAL.md | REQUIRED | ✅ | exit-decision archive row (`8d5bc4cf8`; EOL restore `4758e7fdc`) |
| T2 | SYSTEM_IMPACT_MAP.md | REQUIRED | ✅ | :100, :2980, :2984, :2990, :2994 (`8d5bc4cf8`) |
| T2 | RUNNING_ISSUES.md | judged | ✅ | historical markers, re-attributions, `#599`/`#617`/`#619` notes, `#1122` (head flips at the close) |
| T2 | CHANGES_AND_FIXES.md | judged | ✅ | FIX-2026-12-28-A |
| T2 | POST_AUDIT_ROADMAP.md | judged | ✅ | Phase 21.6 item 1 |
| T2 | ADJUSTMENT_FRAMEWORK.md | judged | N/A | no parameter changed |
| T2 | AUTHORITY_BASELINE.md | judged | N/A | no constitutional change |
| T2 | STORAGE_POLICY.md | judged | ✅ | §2.5, §3, §9 A, §9 C |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN.md | judged | N/A | no VTS behaviour changed; working list reviewed |
| T2 | database map | judged | N/A | no schema change |
| T2 | STUDY_FRAMEWORK + EDGE_FINDING_METHOD | judged | N/A | no calibration |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW.md | judged | N/A | no onboarding learning |
| T2 | BUILD_METHOD_PLAYBOOK.md | judged | N/A | method unchanged |
| T2 | LANGSTON_ARCHITECTURE.md | judged | N/A | his build unchanged |
| T2 | CLAUDE.md / CONDUCT.md | judged | N/A | no rule change |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | judged | N/A | no rule moved |
| T2 | DELETED_COMPONENTS_LOG.md | judged | N/A | nothing deleted; `sweepClosedOpenTrades` already logged (:893, `#599`) |
| T2 | MISTAKE_PATTERNS.md | judged | ✅ | census miss under `enumerator-blind-spot` |
| T2 | GOVERNANCE_EXCEPTIONS.md | judged | N/A | none needed |
| T2 | ALERT_HANDLING_PROTOCOL.md | judged | N/A | unchanged |
| T2 | DELIVERY_BOARD_PROTOCOL.md | judged | N/A | unchanged |
| T2 | CLAUDE_CODE_FEATURE_WATCH.md | judged | N/A | not a feature check |
