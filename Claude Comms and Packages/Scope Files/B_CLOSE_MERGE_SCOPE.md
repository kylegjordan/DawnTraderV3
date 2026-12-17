# B-CLOSE-MERGE — Step 1 scope r2

change-class: non_architecture

Owner PM Codex. Reviewer Coltrane on the Codex shift and Langston on return. Authority KD-243, MASTER_PLAN §2 PM item 3, PM handover §8.3a and PM_TASK_LIST T22. Kyle approved making this PM's first batch once the crew is running. R2 addresses Coltrane's 2026-12-17 14:23:49Z ruling on `952a15734`. Step 1 closes on reviewer approval.

Delivery Board card `PVTI_lAHODmulEM4BfQP4zhSbq6c`, Scope. Canonical order remains MASTER_PLAN PM item 3.

## Intent

Close every batch through one workflow step. Fill the existing B-WORKFLOW-TRIM class checklist once, map objectives to evidence by hand, and bring the governed records and completion report to their final state together. Keep one short reviewer check of the class obligation ledger, plan row and open-record state for every change class. Steps 1 and 2 continue independently. Build and verify on a review ref. Activate only after the B-WORKFLOW-TRIM measured week ends so the time saved by each change can be measured.

## Objectives and verification

| Objective | Evidence required |
|---|---|
| OBJ-1. One close procedure and one fixed reviewer check for each of the four declared change classes. | Run complete architecture, non_architecture, sub_batch and hotfix fixtures against the governing class and conditional obligations, including those outside the checker. Exercise required rows, trigger each conditional row and prove a false `N/A` or unresolved `BLOCKED` leaves the batch open. In the hotfix fixture remove its mandatory catalog row and its short completion note separately. Verify all four classes use the same three checks: class obligation ledger, plan row, open-record state. Keep historical step references and archives interpretable. |
| OBJ-2. One filled checklist and one final shared update cover the completion report, governed records, plan and open-record disposition. | Use the independent omission checks below and prove each discriminates in its own fixture. Inspect the candidate's parent-to-close diff to prove all applicable Git records land in one commit. Keep a split-close mismatch as the positive control for the existing plan-state alert. |
| OBJ-3. Preserve objective-to-evidence traceability and the handling of partial, failed and parked work. | On a close fixture with all three outcomes, trace each author-written objective to the pinned evidence and show the reviewer can distinguish closed work from a named return point. Use the existing progress-report conversion where applicable. |
| OBJ-4. Switch all applicable workflow instructions and readers together, after the trim-only measurement. | Inventory live Step 10 and 11 references and consumers in Step 2. Check both crews' entry points, the PM governance check and checker compatibility. The old path stays authoritative during the trim measurement. Verify the approved activation record names the first ref and time when the new close applies. |
| OBJ-5. Measure close time and rework. | Before activation, publish the pre-change record and sampling rules below. Afterward compare review rounds, elapsed time, verified corrections and defects found after close on the same measurement basis. Report missing evidence and unfinished closes. |

### Independent omission checks for OBJ-2

| Omission or false close | Required check and fixture |
|---|---|
| Completion artifact absent | Resolve the class-required completion report or hotfix note by batch ID. Start from the complete fixture, remove only that artifact and require a hard failure even if the existing plan-state checker grades zero legs. |
| Required plan row absent or stale | Pin the expected plan location from the parent and plan authority. Compare the candidate row's presence, closed state and artifact reference, including sprint §0 and MASTER_PLAN where applicable. Remove the entire expected row, then test a present row with stale fields. Each case must fail independently of the current §4/§5 alert. |
| Open-record state unresolved or stale | Reconcile the applicable issue, alert or observation carriers against the close checklist and live record. Require terminal evidence or an agreed, named onward disposition under the existing rules. Remove a disposition and separately leave a required carrier active under a claimed close. Each case must fail even with a valid plan row and report. |
| Applicable governance record left for a separate push | Compare the candidate commit with its parent and check it contains all applicable close changes. Move one required update to a sibling commit in the fixture and require rejection. A rejected candidate keeps the existing open position. |

## Existing workflow and provenance

The tier-ledger introduction `6c35011da` records the intended behavior verbatim: "every Tier-2 row takes UPDATED or N/A plus one line, with its trigger in a column so applicability is read at a glance." Its Step 11 intent reads, "the governance-files-changed list is COPIED from that table, never written from recollection." The step-skill split `077c435f76` established the §0.a table as the primary route. The Step 10 governance skill lands the required record updates using its tier ledger. The Step 11 completion skill requires the objectives checklist and the Step 10 ledger, then the reviewer validates completion. The C6 discussion in `1-system-manual/pm/reviews/2026-12-07_WORKFLOW_TRIM_CONCEPTS.md` led to the universal short check in KD-243, with Langston's ruling `1582041452001628201` and Coltrane's 2026-12-14 14:27:29Z reply. Disposition 2 applies to the split close rules and their live readers. The governed requirements remain applicable.

The System Impact Map plan-state and audit-aid sections and System Manual's CI governance checks describe the current readers. The governed checker and its plan-state preview read one revision per evaluation. The original plan-check preview commit `610aebe7f` says, "New scripts/governance-checker/plan-lines-preview.mjs: no alert IO, no fetch." Its companion checker grades the plan and completion listing at the same ref. Coltrane reproduced the split status/link mismatch on row 152 and verified that deleting the report or plan row produces zero graded legs. The predicate grades §4 and §5 and omits §0. Step 2 will trace the affected readers and specify where the omitted records are caught without changing valid mismatch alerts. The class table and trim checklist are existing inputs. The System Manual's trading stages are outside the scope of this crew workflow change.

## Pre-change measurement started 2026-12-17

Pin these two December 7 pilot traces to `27835861797545b4b984aa7c897801c8a281b3b5`. They demonstrate reconstructing previous boundary commits. They do not enter the decision-grade comparison because the first-Step-10-to-final-Step-11 interval only exists under the split workflow.

| Close | First governance commit to final close record | Observed review rounds | Evidence |
|---|---|---|---|
| B-NETEV-REFUSAL-INSTRUMENT, row 152 | 09:45:21Z to 10:04:40Z, 19m 19s | 2 | `531a2a355` to `5a34782e7`; conditional confirmation `1579436064144228363`, final approval `1579438043428032646` |
| B-PAPER-STANDARD-REGISTRATION, row 8 | 04:49:02Z to 06:03:37Z, 74m 35s | At least 1 confirmed | `7927abc56` to `65e5d5efe`; final confirmation `1579376722095120445` cited in the close record |

For the trim-only baseline and the post-activation cohort, start at a timestamped close-entry receipt made before the first close edit and naming the batch and entry ref. End at the first independently verifiable shared close after reviewer approval, with the approval and shared publication both evidenced. Each cohort uses the same UTC event definitions. Count one review round per substantive disposition on a distinct candidate dossier or revision, including a re-review of corrected material. Status pings, repeats and transport failures without a disposition do not count as rounds. They still consume elapsed time.

Before grading, Step 2 pins the window boundaries and the evidence source for each event to the measurement record. Include every eligible close entrant in those windows, grouped by change class. Report separately the completed cases with both timestamps, cases missing either receipt, outstanding closes, and closures with a correction or defect found afterward. Keep the existing observation return points. Reuse the same rules after activation and label the trim-only and merged-close intervals so their effects stay distinguishable.
