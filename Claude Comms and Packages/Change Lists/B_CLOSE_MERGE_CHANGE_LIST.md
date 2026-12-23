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

Limits: a report with no heading that names a criterion or a pre-registration has nothing for the check to compare. The check prints how many lines it found, and the reviewer reads a zero by hand. Results written under the criterion heading are held to the same rule as the criterion.

## Ten-step reader drafts

These edits are on the review branch only and take effect at activation. `CLAUDE.md`, `CONDUCT.md`, `AGENTS.md`, both reviewers' instructions, the shared contract, the delivery board, the hotfix path and the PM rules and skills now describe ten steps, with `workflow-10-close` as the last. `workflow-10-governance` and `workflow-11-completion` stay as reference text for that step. Their line numbers did not move, so pinned citations still land on the same text.

Langston's queue sends a close request to the verification lane. Before this change, "Step 10" matched the Step 1 pattern and was filed with scope reviews. "Close check", "close candidate" and the older Step 11 wording are covered too. The lane suite passes 38 of 38, and its mutation runner catches all 11 mutations, two of them new.

`plan-sync-check.mjs` already reads both "of 11" and "of 10" positions. Alert and board receipts stay with the reviewer because a Git candidate cannot prove that a service record changed.

## Self-review corrections

The read of the combined step against both reference files found these faults. All are corrected.

- **The live checker could not read the combined checklist.** It looks for a task-list row whose first cell is `T1` with a `✅` verdict. The combined checklist keys its rows by document and asked for "updated <sha>", so every combined close would have raised a false missing-row alert. The checker now also accepts the row key `task_lists`, and the combined checklist asks for `✅ what changed`, `N/A: fact about this diff` or `BLOCKED: reference`. A commit cannot quote its own sha, so that request is gone.
- **The combined checklist listed 18 documents, and the tier ledger lists more.** It now reads its rows from the tier ledger in `workflow-10-governance` at the entry revision. Leaving out a row, such as the storage policy, is refused. A `✅` on one of these reference documents needs that file in the candidate.
- **The procedure left out duties**: checking stated numbers against live values, posting the whole checklist in the session, the board moves, Langston's memory, exact CI on the pushed candidate before review, and what to do when the shared branch moves. They are now in the step.
- **A batch with no sprint-plan row could not close.** The check excused only hotfixes, but the tier ledger also allows an after-live batch and a batch ordered only in the master plan. The check now accepts no row when the owner states why, and still refuses a row gained during the close. The combined checklist and the check now decide the row the same way, from the row the batch owns instead of any line that mentions it.
- **The step did not say how to correct a refused candidate.** A second commit fails the check, so the owner amends the one commit and pushes it to the topic branch again.
- **The ordinary checklist is unchanged.** Its output is identical at `fbb0664fe` and in this version for this batch, a sprint-row batch and a batch with no row, apart from the revision line.

CI on `fbae2b3f3` was red on three repository guards: an excluded-path pattern read as a deleted-file reference, a mutation count of 9 that is now 11, and an unregistered test harness. `fbb0664fe` corrects them.

## Step 4 review corrections

Langston passed part 1b with two conditions (Discord 1585116009612836875), sent part 1a back (1585113535715741707) and then passed it at `abdb8c106` (1585120637326987268).

- **A batch could be credited with another batch's record.** `B-GOV` matched text about `B-GOV-INTEGRITY-2`. Records now match on the exact batch id, or on the exact id at the head of one of its own file names. File lists had the same fault: Token Watch saw three sibling completion reports as its own. A file claimed by a longer known id is now dropped, using the ids in `KNOWN_ID_PATHS`.
- **A criterion heading with only one of the two words was missed**, silently. Either word now counts and the number of lines is printed.
- **An issue whose home line names several batches was read by its first word only.** The first batch id is the home and is refused. A later id is printed as a note. Langston read all 97 such lines and the home is first in each.
- **A missing plan row passed with a printed line.** It is now an error unless the owner gives `--no-plan-row "<reason>"`.
- **The ordinary checklist could lose its plan rows** for a batch first mentioned above the plan's first section heading. Rows now depend on whether the batch has a plan row, not on the section name. All 80 combinations tested match the earlier version.

Part 2 came back with three text items (1585124189009084489), all folded except the last, which belongs to the close:

- **Before activation, the files pointed both ways.** `CLAUDE.md` named only the new step while the new step sent early closes back to the two reference files. All three now say that the old Steps 10 and 11 stay live until `MASTER_PLAN.md` records the activation.
- **The tier ledger is read by code**, and its own file did not say so. Its opening notice now does. A row with a damaged first cell used to drop out silently, which for some documents removed the only place that requires them. The reader now refuses any line in the table that is not a proper row, and any row outside it. A row deleted whole is still not noticed (1585126791113220147).
- **`#1099` item 1 asks for a grade of the ledger in the commit message**, which this batch retires. This batch's close commit amends that issue: the report's checklist is now compared with the generated list and with the diff.

Order matters at activation. Langston's memory row is required in every class and a `BLOCKED` row keeps the batch open, so his loaded memory must be under its ceiling before the first combined close.

Limits recorded by the review: 113 of the 389 open issues have no home line or name no batch in it, so an empty result is not proof that nothing is homed here. A record that names the batch only through a file name with an extra segment, such as `B_MEASURE_GATE_LEG2_COMPLETION_REPORT.md`, is refused until the plain id is written.

**The live checker's second accepted row key.** The ledger check reads a table line whose first cell is `T1`. From activation it also accepts a first cell equal to `task_lists`, the row key in the combined checklist. The System Impact Map entry says so on this branch. An ordinary checklist pasted into a report with `✅` in that row would satisfy it too.

## Citations into the two reference files

`skill-cites.mjs --check` from `8050e3206` to `fbb0664fe` counts 170 citations before and 170 after. None points at different text, none disappeared and none is new. The later edits to both files stay on their heading line, and neither file changed length.

The eight Step 11 citations that point past the end of the file were read against their original text. Four are entries in the Workflow Improve move ledger that list other sites as already stale. The other four are one citation each in the Step 1 verdicts (two), the Workflow Improve pre-audit and the Token Burn Cut pre-audit. Three of them read the text they describe at the commit that wrote them. The fourth, line 87 in the Step 1 verdicts, was already a blank line. This batch leaves all eight as filed.

Limit: the short name `workflow-10` now matches two folders. The citation tool resolves it to `workflow-10-governance`, which is correct for every existing citation, but only because that name sorts last.

## Switch-over manifest

Nothing below takes effect while it is on the review branch. The previous version of each file is the rollback.

| Paths | Takes effect |
|---|---|
| `CLAUDE.md`, `CONDUCT.md`, `AGENTS.md`, `1-system-manual/PM_CLAUDE_RULES.md`, `1-system-manual/WORKFLOW_SHARED_CONTRACT.md`, `1-system-manual/DELIVERY_BOARD_PROTOCOL.md` | when each session pulls the activation commit |
| `.claude/skills/` files: `workflow-10-close` (new), `workflow-10-governance`, `workflow-11-completion`, `workflow-hotfix`, `pm-governance-compliance`, `pm-scribe`, `pm-transition-to-codex` | text at the pull; a new skill's trigger at that session's next start |
| `scripts/crew-tooling/gov-checklist.mjs`, `scripts/pm/plan-sync-check.mjs`, `scripts/governance-checker/close-*.mjs` | at the pull; run by hand |
| `scripts/governance-checker/checker.mjs`, `config.mjs` | installed copy on Helsinki (`governance-checker.service`, every 30 minutes). Install with the activation commit, or the checker's own drift check reports a stale copy |
| `comms-infra/discord/langston_queue.py` | installed copy on Helsinki; needs a restart of his bridge while his queue is empty |
| `comms-infra/langston/LANGSTON_CLAUDE.md` | installed copy, `/home/langston/CLAUDE.md` |
| `comms-infra/codex/AGENTS.md` | installed copy, `/home/coltrane/.codex/AGENTS.md`; reconcile its existing differences first |
| `.github/workflows/ci.yml`, `mutation-anchor-manifest.json`, `mutate_langston_lanes.py`, `test_langston_lanes.py`, `close-candidate.test.mjs`, `close-records.test.mjs` | tests; on the branch that carries them |

## Remaining work for the review candidate

| Surface | Required change and verification |
|---|---|
| Close procedure | The combined step has been read against both reference files. Langston reviews it at Step 4. |
| False `N/A` verdicts | Only the deletion log and the issues ledger have an automatic trigger. Every other conditional row rests with the reviewer. |
| Alert and observation receipts | Reviewer check at each close, against the alert queue and the owner's evidence. |
| Issue `#1099` | Amend item 1 in this batch's close commit, as above. |
| Installed copies | At activation, install the queue change on the Helsinki box and both reviewers' instruction files. Coltrane's installed file differs from its source and must be reconciled first. Convert open positions from "of 11" to "of 10" with each owner. |
| Release and measurement | Obtain Step 4 peer review and exact CI. Keep the existing procedure authoritative through the agreed trim-only measurement. Record the approved activation revision and time. Use `B_CLOSE_MERGE_TIMING.md` to count elapsed time, review rounds and rework in both cohorts. |
