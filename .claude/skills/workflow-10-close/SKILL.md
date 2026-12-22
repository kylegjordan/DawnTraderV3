---
name: workflow-10-close
description: STEP 10 ONLY of the DawnTrader batch workflow - the Close. Use when a batch, sub-batch or hotfix has passed verification and its governance updates and completion report are prepared as one candidate for one reviewer check. NOT for verification, which is steps 7 and 8, and NOT for opening an observation window without a close.
---

# STEP 10 — CLOSE

Use the workflow named by the recorded KD-243 activation revision and time. An open batch whose close began under the earlier procedure retains its recorded entry and return point until its owner and reviewer verify the conversion. The earlier workflow remains authoritative through the Workflow Trim measurement.

## Reference text

Two files keep the detail this step uses. They are not separate steps.

- `workflow-10-governance`: the tier ledger, when each document applies, the progress report and the declared `open` row, and Langston's memory update.
- `workflow-11-completion`: what the report contains, the scaffolding declaration, numeric deltas and placed homes for deferrals.

A batch that must wait for data does not close. Write its progress report and declared `open` row, move the card to `Observation`, and return here when the data is in and a decision has been taken.

## Prepare one close candidate

1. Record the batch, declared class, entry revision and UTC time before editing the close. Identify its authoritative plan row, applicable governance records, open issues, alerts and observations. Record the expected absence of a plan row for an authorized hotfix without one.
2. Generate the existing governance checklist at the pinned revision with `gov-checklist.mjs <batch> --ref <entry> --combined` and fill it once in the completion artifact. Retain the table header and row keys. Use the declared class, tier ledger and each conditional trigger. Mark applicable records updated with evidence. Give a source for each inapplicable row. An unresolved `BLOCKED` or unsupported `N/A` leaves the batch open with an owner and return point. Apply the hotfix requirements for the changes register, Batch Catalog and short completion note.
3. Give every scope objective a result and a source. State partial, failed and deferred results explicitly, with a named owner, plan placement, closing condition and failure condition for every agreed onward item. Convert an existing progress report in place, preserving the original criteria, observed results and the decision taken. Update live references to the new report in the same commit.
4. Prepare the completion artifact and all applicable governance, plan, task-list and exception changes in one candidate commit. The candidate must refer to the report or note and carry the expected retirement or named onward disposition for every record that was independently open at entry. Reconcile operational records against their owner evidence. Where the alert protocol requires publishing the retirement before resolving a backstop, record that ordered action with its due verification and verify the terminal receipt after publication. An alert link alone does not establish a resolution.
5. Run `close-candidate.mjs --combined --batch <batch> --entry <entry> --candidate <candidate>`. It checks coverage, same-commit changes in this batch's own records, the registered criterion of a converted progress report and links to its former name. Inspect the target record when multiple batches share a file, and verify issue, alert and observation receipts separately. Verify objectives against their evidence and exact CI by job. Apply the fresh-reader rule in `WORKFLOW_SHARED_CONTRACT.md` §1 and move the board using §2.

## One reviewer check

- **Obligations.** The filled checklist matches the declared class and actual triggers. Applicable updates belong to this candidate. Evidence supports the report and any onward item.
- **Plan.** The independently registered row is present with the proper terminal status and completion artifact. Any authorized absence and historical references have a verified disposition.
- **Open records.** Reconcile each issue, alert and observation against independent evidence. The candidate retires the relevant records together or names the approved return or onward disposition. Confirm any protocol-ordered receipt before claiming that record is closed.

Review the exact candidate revision. Correct a refused or incomplete candidate while the batch remains open. After confirmation and shared publication, read back the close and operational receipts, record the UTC close time and move the card to Complete. Post the batch completion report and update the CURRENT POSITION at the same boundary. Kyle’s acknowledgement is unnecessary for a reviewed close.
