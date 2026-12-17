# B-CLOSE-MERGE — Step 1 scope draft

change-class: non_architecture

Owner PM Codex. Reviewer Coltrane on the Codex shift and Langston on return. Authority KD-243, MASTER_PLAN §2 PM item 3, PM handover §8.3a and PM_TASK_LIST T22. Kyle approved making this PM's first batch once the crew is running. Drafted 2026-12-17. Step 1 closes on reviewer approval.

Delivery Board card `PVTI_lAHODmulEM4BfQP4zhSbq6c`, Scope. Canonical order remains MASTER_PLAN PM item 3.

## Intent

Close every batch through one workflow step. Fill the existing B-WORKFLOW-TRIM class checklist once, map objectives to evidence by hand, and bring the governed records and completion report to their final state together. Keep one short reviewer check of the class obligation ledger, plan row and open-record state for every change class. Steps 1 and 2 continue independently. Build and verify on a review ref. Activate only after the B-WORKFLOW-TRIM measured week ends so the time saved by each change can be measured.

## Objectives and verification

| Objective | Evidence required |
|---|---|
| OBJ-1. One close procedure and one fixed reviewer check for each of the four declared change classes. | Run a representative close fixture for architecture, non_architecture, sub_batch and hotfix. The applicable requirements survive, an omitted required item is caught, and the same three reviewer checks appear in all four. Keep historical step references and archives interpretable. |
| OBJ-2. One filled checklist and one final shared update cover the completion report, governed records, plan and open-record disposition. | Replay a split close as a positive control for an inconsistent plan/report state. Replay the combined close at one ref and verify the governed checker sees a consistent state. Remove the plan update, completion report or open-record disposition in separate cases and show that each omission is detected by its designated check. Preserve genuine plan-state alerts. |
| OBJ-3. Preserve objective-to-evidence traceability and the handling of partial, failed and parked work. | On a close fixture with all three outcomes, trace each author-written objective to the pinned evidence and show the reviewer can distinguish closed work from a named return point. Use the existing progress-report conversion where applicable. |
| OBJ-4. Switch all applicable workflow instructions and readers together, after the trim-only measurement. | Inventory live Step 10 and 11 references and consumers in Step 2. Check both crews' entry points, the PM governance check and checker compatibility. The old path stays authoritative during the trim measurement. Verify the approved activation record names the first ref and time when the new close applies. |
| OBJ-5. Measure close time and rework. | Before activation, publish the pre-change record and sampling rules below. Afterward compare review rounds, elapsed time, verified corrections and defects found after close on the same measurement basis. Report missing evidence and unfinished closes. |

## Existing workflow and provenance

The tier-ledger introduction `6c35011da` records the intended behavior verbatim: "every Tier-2 row takes UPDATED or N/A plus one line, with its trigger in a column so applicability is read at a glance." Its Step 11 intent reads, "the governance-files-changed list is COPIED from that table, never written from recollection." The step-skill split `077c435f76` established the §0.a table as the primary route. The Step 10 governance skill lands the required record updates using its tier ledger. The Step 11 completion skill requires the objectives checklist and the Step 10 ledger, then the reviewer validates completion. The C6 discussion in `1-system-manual/pm/reviews/2026-12-07_WORKFLOW_TRIM_CONCEPTS.md` led to the universal short check in KD-243, with Langston's ruling `1582041452001628201` and Coltrane's 2026-12-14 14:27:29Z reply. Disposition 2 applies to the split close rules and their live readers. The governed requirements remain applicable.

The System Impact Map plan-state and audit-aid sections and System Manual's CI governance checks describe the current readers. The governed checker and its plan-state preview read one revision per evaluation. The original plan-check preview commit `610aebe7f` says, "New scripts/governance-checker/plan-lines-preview.mjs: no alert IO, no fetch." Its companion checker grades the plan and completion listing at the same ref, so a report published before its corresponding final plan state can produce a real intermediate mismatch. Step 2 will verify which intermediate states actually surface as alerts and which checks need changes. The class table and trim checklist are existing inputs. The System Manual's trading stages are outside the scope of this crew workflow change.

## Pre-change measurement started 2026-12-17

Pin evidence to `27835861797545b4b984aa7c897801c8a281b3b5`. Measure elapsed time from the first pushed Step 10 governance commit to the final Step 11 close record. Measure rounds from identifiable reviewer dispositions in Discord or linked commit evidence. Count a second reviewer reply on corrected material as a second round. These two December 7 closes are traceable starting cases. They are a worked check of the measure, not a population-wide estimate.

| Close | First governance commit to final close record | Observed review rounds | Evidence |
|---|---|---|---|
| B-NETEV-REFUSAL-INSTRUMENT, row 152 | 09:45:21Z to 10:04:40Z, 19m 19s | 2 | `531a2a355` to `5a34782e7`; conditional confirmation `1579436064144228363`, final approval `1579438043428032646` |
| B-PAPER-STANDARD-REGISTRATION, row 8 | 04:49:02Z to 06:03:37Z, 74m 35s | At least 1 confirmed | `7927abc56` to `65e5d5efe`; final confirmation `1579376722095120445` cited in the close record |

For Step 2, count all eligible closes in the predeclared comparison windows, group by change class, and show denominators for measurable and unmeasurable cases. Carry open observations separately until a real close. Reuse the same evidence rules after activation and name the trim-only and merged-close intervals so their effects stay distinguishable. Independent re-read of this starting sample is still due before drawing a conclusion.
