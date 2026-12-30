# Faster CI · B-CI-SPLIT-SLOW-TESTS

**Step 11 report for review.** KD-257, Sprint to Live row 5h2, Master Plan INFRA item 7a. Owner INFRA, reviewer Coltrane. Change class `non_architecture`. Batch closure follows exact report review, shared publication and the closed row readback.

Faster CI moved the dt-sql and Birth Cap suites into parallel jobs, then moved Token Watch P10 into a third parallel job. The required checks and the command fence now cover seven jobs. The Deploy Window Guard parser subsequently gained both its case and mutation commands in Test Suite.

## Objectives

| Objective | Grade proposed for review | Evidence |
| --- | --- | --- |
| OBJ-1 — Run the two slow suites in parallel | YES | At `85eda96a6` the workflow defines independent dt-sql and Birth Cap jobs alongside Test Suite. The same canonical run recorded 96/96 dt-sql and 175/175 Birth Cap mutations killed, with eight workers in each job. P-10 added its independently reported seventh job. [dt-sql](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980415644) · [Birth Cap](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980416150) · [P10](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980415916) |
| OBJ-2 — Preserve test commands and executed coverage | YES | The canonical workflow checks command, job and condition against the frozen list and checks suite totals against the manifest. Change List §§2, 10, 13 and 18 record the command-deletion, duplication, and missing-anchor controls and the two independent missing-parser-command controls. The P10 job ran its own suite and printed 111 mutants with none surviving under the reviewed bare-run method. Both P-11 commands ran in the [canonical Test Suite](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980416029#step:32:1), with 147 cases and 42/42 mutations killed. |
| OBJ-3 — Enforce the exact seven-job gate | YES | The canonical workflow, `ci-wait.sh` required list, its self-test and the live consumers record the seven names. The self-test requires exit 0 for seven green and exit 5 for the old four, the intermediate six, and missing or unexpected jobs. Change List §§4, 14–15 pin the census and rule changes. |
| OBJ-4 — Reduce elapsed CI time | YES | The registered first 20 qualifying runs gave a 568.5 s median against the 874 s pass line, against the 1,457 s baseline median over 73 green runs. Coltrane independently reproduced the cohort and every recorded duration in Step 8. One P10 path-holder remains in the calculation, with its comparability limit below. |
| OBJ-5 — Set seven deadlines using measured maxima | YES | The job definitions and the C-6 ruling are checked against the seven maxima and deadlines below. The reviewer's decision retains all seven configured deadlines. |
| OBJ-6 — Document the seven-job layout | YES | The System Manual, System Impact Map, Batch Catalog and Phase History are on shared `2a6b4f25c` with seven canonical checks passed. INFRA read both PM item 7a entries at the exact published PM topic `a6b2b9fa8`. |

## P-8 timing outcome and decision

> Pass = median ≤ 60% of 1,457 s = **874 s**

The registered after-measurement takes exactly the first 20 successful seven-job shared runs whose heads contain the cutover, eight-worker change and P10 move. The first and last eligible times were Dec 28 14:45:19 and 20:21:04 UTC. Elapsed time uses the earliest job start and latest job finish. Results were 507.7 s p10, 568.5 s median, 657.0 s p90 and 678 s maximum. Test Suite finished last in 17 runs, dt-sql in two and Token Watch P10 in one.

Run `52368846875` stays in the cohort. P10 finished in 513 s, 18 s after dt-sql. The historical baseline predates P10 itself. Coltrane's Dec 29 14:15:50 UTC P-8 PASS on request `1587470502396559382` accepted the numeric pass with that comparison limit. The four six-job runs produced a separate 1,011 s median. The comparison measures successful-run execution time and leaves queue time, failed or cancelled runs, and the standalone effect of each CI change unmeasured. P-11 landed after the cohort closed and provides a separate canonical coverage result. [P-8 readout and independent review](https://github.com/kylegjordan/DawnTraderV3/blob/2a6b4f25cf4a8717c9198e7bacc7d0e90cfe0e18/Claude%20Comms%20and%20Packages/Change%20Lists/B_CI_SPLIT_SLOW_TESTS_CHANGE_LIST.md#17--p-8-step-7-readout-dec-29-s11)

REVIEWER: exact scope, pre-audit, Change List §§17–19 and workflow at `2a6b4f25c` · which population supports the timing and timeout claims? · apply the amended first-20 cohort, keep the P10 comparability limit and grade C-6 with its separate final ruling · re-derived yes from P-8, the workflow deadlines and Coltrane's actual 03:49:54 UTC ruling.

## C-6 timeout decision

All maxima are elapsed job time in the same 20 successful runs. Coltrane re-derived them from 140 job records and retained all seven current deadlines at 03:49:54 UTC on Dec 30, responding to request `1587678264732684390` against `2a6b4f25c`. The roughly 2× sizing guide applied to the initial two split jobs. P10's 15-minute limit leaves 358 s spare at the observed maximum, or 1.66× the maximum. Test Suite's 50-minute limit leaves 2,323 s spare, or 4.43×, and its 677 s observed maximum is below the KD-156 rider B reopening point. These maxima describe successful runs before P-11. [Change List §19](https://github.com/kylegjordan/DawnTraderV3/blob/2a6b4f25cf4a8717c9198e7bacc7d0e90cfe0e18/Claude%20Comms%20and%20Packages/Change%20Lists/B_CI_SPLIT_SLOW_TESTS_CHANGE_LIST.md#19--step-10-owner-evidence) · [Pre-audit P-5](https://github.com/kylegjordan/DawnTraderV3/blob/2a6b4f25cf4a8717c9198e7bacc7d0e90cfe0e18/Claude%20Comms%20and%20Packages/Scope%20Files/B_CI_SPLIT_SLOW_TESTS_PRE_AUDIT.md) · [C-6 review request](https://discord.com/channels/1517593423589282042/1517593423589282044/1587678264732684390)

| Required job | Maximum (s) | Run containing maximum | Deadline (min) |
| --- | ---: | --- | ---: |
| TypeScript Check (baseline gate) | 88 | `52354214424` | 10 |
| Test Suite | 677 | `52376079116` | 50 |
| Build | 73 | `52328964419` | 10 |
| Docker Build | 107 | `52338769933` | 10 |
| Mutation tests (dt-sql) | 535 | `52321802772` | 20 |
| Mutation tests (birth cap) | 291 | `52325385992` | 10 |
| Mutation tests (Token Watch P10) | 542 | `52377932450` | 15 |

## Canonical execution and review

- Step 8 P-8 PASS on `8eb17662`, exact CI `52532797197`. The shared readback is `c981fac97`, run `52541264505`.
- Step 9 P-11 PASS on shared `85eda96a670e1d89cf78f4e5cc80b7cabe4865a5`. TypeScript Check, Test Suite, Build, Docker Build, dt-sql, Birth Cap and Token Watch P10 all passed in [52664426287](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287). In [Test Suite step 32](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980416029#step:32:1), both the parser run and the mutation baseline reported 147 cases and zero failures, and the mutation runner killed all 42 deliberate mutations.
- Coltrane passed the Step 10 owner package at `2a6b4f25c`. The seven named checks passed in the [reviewed run](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52671142062). INFRA fast-forwarded the two reviewed commits and verified the shared ref and 11 documentation paths. All seven checks passed in the [canonical run](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52679775531) at 04:46:33 UTC, including [Test Suite step 32](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52679775531/job/163030787954#step:32:1). INFRA then read both item 7a entries at PM's published topic `a6b2b9fa8c0f7d1a45b1dccf9bbcbd3f0a8bce00`, which records the shared placement, canonical CI and C-6 carry. The main branch and PM topic have separate publication receipts. [Placement receipt](https://discord.com/channels/1517593423589282042/1517593423589282044/1587690078740811849) · [Canonical CI receipt](https://discord.com/channels/1517593423589282042/1517593423589282044/1587693554631970827)

## Governance ledger

Transcribed from the reviewed Step 10 commit `2a6b4f25c` and updated with exact owner and PM readbacks. The 11 owner paths include both memory files, Batch Catalog, Build Method Playbook, Phase History, Sprint to Live Plan, System Impact Map, System Manual, Rules History, the Change List and the Pre-audit. The two item 7a changes are in the PM topic `a6b2b9fa8`.

| Tier | Document | Disposition | Evidence or remaining condition |
| --- | --- | --- | --- |
| T1 | BATCH_CATALOG.md | ✅ | Shared owner placement records the measured CI improvement and open governance. |
| T1 | PHASE_HISTORY.md | ✅ | Shared owner placement records the fixed cohort and canonical parser execution. |
| T1 | SPRINT_TO_LIVE_PLAN.md | ✅ | Shared row 5h2 records Step 10 open. Close and report link follow their own review. |
| T1 | MASTER_PLAN.md | ✅ PM topic | Item 7a read at exact `a6b2b9fa8`. PM owns canonical alignment and its eventual report link. |
| T1 | PHASE_19_PLAN.md | N/A | Row 5h2 is in the Sprint to Live Plan. |
| T1 | Shared MEMORY.md | ✅ | Shared memory points to the seven-job CI rule. |
| T1 | MEMORY_CC_INFRA.md | ✅ | The topic records Step 10 open and f4d042d7e pins the separate operator receipt. |
| T1 | SCOPE | ✅ | The existing KD-257 scope declares the objectives and non_architecture change class. |
| T1 | PRE_AUDIT | ✅ | P-5 records the existing deadlines and P10 proposal. The subsequent exact C-6 ruling retains all seven. |
| T1 | COMPLETION_REPORT | ✅ | This report carries the result and C-6 decision for exact Step 11 review. |
| T1 | Observation column | ✅ | Change List §17 records the first 20 qualifying shared runs and independent P-8 result. |
| T1 | CC_INFRA_SESSION_TASK_LIST.md | ✅ PM topic | Item 7a read at exact `a6b2b9fa8`. Canonical alignment and close remain PM sequenced. |
| T1 | CC_A_SESSION_TASK_LIST.md | N/A — not mine | OLD owns the CC-A list. |
| T1 | CC_B_SESSION_TASK_LIST.md | N/A — not mine | NEW owns the CC-B list. |
| T1 | CC_C_SESSION_TASK_LIST.md | N/A — not mine | ANALYST owns the CC-C list. |
| T1 | Reviewer memory | ✅ | Coltrane wrote and recalled the 5h2 lesson with 14,755 B before and after under the 15,000 B ceiling. |
| T2 | SYSTEM_MANUAL.md | ✅ | Shared Manual names both P-11 commands, their controls and the first canonical result. |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | Shared SIM maps the P-11 coverage inside Test Suite. |
| T2 | RUNNING_ISSUES.md | ✅ | The Dec 28 #1261 disposition already homes the two-container tally edge. |
| T2 | CHANGES_AND_FIXES.md | N/A | The CI split and parser enrollment are planned controls, and the separate tally gap has a recorded issue. |
| T2 | POST_AUDIT_ROADMAP.md | N/A | The change implements existing sprint row 5h2 without a phase-level change. |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | Workflow timeouts belong to CI and the batch does not adjust trading parameters. |
| T2 | AUTHORITY_BASELINE.md | N/A | The change implements KD-257 and leaves the authority baseline in force. |
| T2 | STORAGE_POLICY.md | N/A | The split jobs move test execution with no change to stored market or study data. |
| T2 | MULTI_ASSET_VTS_EXPANSION_PLAN.md | N/A | The A–F working list was reviewed and the CI workflow introduces no VTS recalibration item. |
| T2 | Database Map | N/A | The workflow diff leaves schema, migrations and retention untouched. |
| T2 | STUDY_FRAMEWORK.md and EDGE_FINDING_METHOD.md | N/A | The measurement grades CI times without changing a trading threshold, strategy, regime or score. |
| T2 | ASSET_CLASS_ONBOARDING_WORKFLOW.md | N/A | The split jobs and parser enrollment do not introduce an asset class. |
| T2 | BUILD_METHOD_PLAYBOOK.md | ✅ | Shared playbook records the coverage check used when required tests move into parallel jobs. |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | The reviewed CI change leaves reviewer infrastructure, model and access out of scope. |
| T2 | CLAUDE.md / CONDUCT.md | ✅ | The installed CI rule in CLAUDE.md records seven required jobs after P-10. |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | ✅ | Shared history records the four-to-six-to-seven rule trail and the live waiter. |
| T2 | DELETED_COMPONENTS_LOG.md | N/A | The suites moved between jobs and the parser suite remains the existing harness. |
| T2 | MISTAKE_PATTERNS.md | ✅ | Rule 28.a records the correction at 015af1f75 under the existing wrong-object pattern for CC-A's weekly pass. |
| T2 | GOVERNANCE_EXCEPTIONS.md | N/A | The reviewed CI split asks for no exception to exact checks or shared placement. |
| T2 | ALERT_HANDLING_PROTOCOL.md | N/A | The parser coverage and job split do not change alert actions. |
| T2 | DELIVERY_BOARD_PROTOCOL.md | N/A | The existing board fields record Governance and reviewer disposition. |
| T2 | CLAUDE_CODE_FEATURE_WATCH.md | N/A | The batch did not perform a model or feature check. |
