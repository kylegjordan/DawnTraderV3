# B-CLOSE-MERGE — implementation change list

KD-243. Step 2 approved by Coltrane at `15f913f9a871715e765838dac3c659dc8df95071` on 2026-12-21 at 11:08:36 UTC. This change list belongs to the review branch. Activation requires the Workflow Trim measurement, verified coverage and the minimum number of completed attempts.

## First implementation checkpoint

`3a2afb4a0` adds an offline candidate comparison and its CI test. The preview takes an independently registered entry revision and a candidate revision. It uses the candidate’s own parent to distinguish its changes from earlier or other-batch changes in the same file. It checks the owning pre-sprint or sprint row, the completion artifact and any replaced progress report, the target catalog record, and any declared-open retirement. It neither writes alerts nor changes the current reviewer route.

Run the test with `node --test scripts/governance-checker/close-candidate.test.mjs`. The complete sprint and pre-sprint cases passed. The cases separately remove the report and the expected plan row, retain a stale status or progress reference, carry an active observation, retain or delete an open declaration, and move required changes to a different commit. The split cases compare equal final trees before checking that the candidate is rejected. The historic sprint row 78 and the pre-sprint Deploy Window Guard passed the covered checks. Existing plan-state preview fixtures passed 12 of 12.

The preview also reads a hotfix classification from the entry’s declared scope through the existing checker reader. It checks for the short completion note and the exact Batch Index record independently. The unplanned hotfix fixture distinguishes a complete close, a regular report substituted for the note, and the missing catalog update.

The progress-report check now uses the registered entry as well as the candidate's immediate parent. A close fails if an earlier commit removed the registered progress report, even when the final tree is identical to a correctly combined close. It also fails if the target catalog record still points at the replaced report. The focused fixture checks each case separately alongside the complete close.

## Class ledger and position-reader checkpoint

The printable checklist and combined-close preview use the same class and predicate rows. The combined checklist includes the mandatory hotfix catalog and completion note and requires retirement of a declared-open row. The previous checklist output remains available during the measurement week. The preview checks the filled ledger for missing and duplicate rows, required rows marked N/A, blocked rows and claimed updates absent from the candidate's own changes. Scope and pre-audit evidence may already be present. The reviewer still verifies the actual affected records within shared files, the evidence for conditional verdicts, and operational receipts.

The focused fixtures cover all four classes and a hotfix record moved into an earlier commit with the same final tree. The PM plan checker now reads legacy eleven-step and proposed ten-step positions together. Its new fixture preserves both old and new work that is still in flight and suppresses completed entries in both formats.

## Remaining work for the review candidate

| Surface | Required change and verification |
|---|---|
| Close procedure | Use the existing generated checklist as the obligation list, preserve author-written evidence per objective and convert any progress report without losing its observations or return points. Exercise partial and parked work. |
| Obligations by change class | The checklist-shape and required-row controls now cover all four classes. Finish conditional-trigger and keyed-record controls for the applicable shared files. |
| Plan and open-record coverage | Cover applicable MASTER_PLAN and Phase 19 records, reconcile named issue and alert receipts with declarations and observations, and validate any agreed onward disposition. The Git preview can prove a document edit. Independent service evidence is necessary to prove an alert or observation actually changed. |
| Step routing and readers | Reconcile `CLAUDE.md` §0.a, `CONDUCT.md`, `AGENTS.md`, the step skills, PM governance and plan checks, both reviewers’ actual routing and installed instructions, the delivery board, and current citations against the inventory in `B_CLOSE_MERGE_PRE_AUDIT.md`. Exercise old completed and old in-flight positions with distinct new controls. Preserve historical citations at their original revisions. |
| Release and measurement | Obtain Step 4 peer review and exact CI. Keep the existing procedure authoritative through the agreed trim-only measurement. Record the approved activation revision and time. Use `B_CLOSE_MERGE_TIMING.md` to count elapsed time, review rounds and rework in both cohorts. |
