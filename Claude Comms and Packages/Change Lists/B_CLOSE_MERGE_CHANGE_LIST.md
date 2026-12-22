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

## Record ownership and trigger checkpoint

A claimed update now counts only when a passage added by the candidate sits in a record belonging to the batch. `close-records.mjs` attributes each added passage to its heading or table row. In the phase history, changes register, catalog and deletion log a passage inside another batch's record is refused even when it mentions this batch. In the other shared documents, where passages sit under components or issues, the passage or its heading must name the batch. A sub-batch may write inside its parent's record. The owning task list and the master plan are now read the same way. The master plan row is `N/A` when the plan names no such batch at entry.

Two triggers can refuse an `N/A` verdict. The deletion log cannot be `N/A` when the batch's own commits deleted code that existed before the batch. The issues ledger cannot be `N/A` while an open issue names the batch as its latest home, and such an issue must also be edited by the candidate, either closed or given its onward disposition.

Measured against history on 2026-12-22: 90 closes since October 1 made 280 changes to registered shared documents. The control accepted 273. The seven refusals were passages that never name their batch. With each close checked under another batch's name it accepted four, all in passages that name both batches. In the 54 closes since November 1, six deleted existing code and all six had logged it. Fifteen left an issue open against the closing batch at the commit that added the report. On the ledger as read on 2026-12-22, about half of those issues have since closed and about half remain open, several with a partial-close note.

Limits: the control proves where a change landed, not that its content is right. A passage in an open-format document that names a second batch is accepted for both. The memory row and alert, observation and board receipts remain with the reviewer. A core engine change with the System Manual or System Impact Map marked `N/A` is a judgement for the reviewer.

Run both files with `node --test scripts/governance-checker/close-candidate.test.mjs scripts/governance-checker/close-records.test.mjs`.

## Progress report and parked close checkpoint

A progress report now has to become the completion report without losing what it registered. When the parent commit holds a progress report for the batch, the combined check reads every line under its pre-registered criterion heading and refuses the candidate if any line is missing or changed in the completion report. It also refuses the candidate while another live document still names the old file. The check skips slot checks, archives, Codex audit files and the retired row in `GOVERNANCE_EXCEPTIONS.md`, because those keep their text as filed.

The fixture parks a batch in observation, then tries to close it with the progress report, observation row and `open` declaration still in place. All three are refused. The same batch then returns with its evidence and closes. Changing the criterion from 30 closes to 20 is refused, and so is leaving one document pointed at the old file.

Measured against history on 2026-12-22: 17 progress reports have been converted since September. Seven would pass unchanged. Two reworded or dropped a line under the criterion heading, in both cases a results or reference line rather than the threshold. Nine left at least one live document naming the old file. The counts are for the prototype, which also searched `GOVERNANCE_EXCEPTIONS.md`; the shipped check does not.

Limits: a report with no heading that names both the criterion and its pre-registration has nothing for the check to compare, so the reviewer reads it by hand. Results written under the criterion heading are held to the same rule as the criterion.

## Ten-step reader drafts

These edits are on the review branch only and take effect at activation. `CLAUDE.md`, `CONDUCT.md`, `AGENTS.md`, both reviewers' instructions, the shared contract, the delivery board, the hotfix path and the PM rules and skills now describe ten steps, with `workflow-10-close` as the last. `workflow-10-governance` and `workflow-11-completion` stay as reference text for that step. Their line numbers did not move, so pinned citations still land on the same text.

Langston's queue sends a close request to the verification lane. Before this change, "Step 10" matched the Step 1 pattern and was filed with scope reviews. "Close check", "close candidate" and the older Step 11 wording are covered too. The lane suite passes 38 of 38, and its mutation runner catches all 11 mutations, two of them new.

`plan-sync-check.mjs` already reads both "of 11" and "of 10" positions. Alert and board receipts stay with the reviewer because a Git candidate cannot prove that a service record changed.

## Remaining work for the review candidate

| Surface | Required change and verification |
|---|---|
| Close procedure | Partial, parked and converted closes are covered above. The full Step 4 review still has to read the combined step against both reference files. |
| Alert and observation receipts | Reviewer check at each close, against the alert queue and the owner's evidence. |
| Installed copies | At activation, install the queue change on the Helsinki box and both reviewers' instruction files. Coltrane's installed file differs from its source and must be reconciled first. Convert open positions from "of 11" to "of 10" with each owner. |
| Release and measurement | Obtain Step 4 peer review and exact CI. Keep the existing procedure authoritative through the agreed trim-only measurement. Record the approved activation revision and time. Use `B_CLOSE_MERGE_TIMING.md` to count elapsed time, review rounds and rework in both cohorts. |
