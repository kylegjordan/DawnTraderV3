---
name: workflow-10-close
description: STEP 10 ONLY of the DawnTrader batch workflow - the Close. Use when a batch, sub-batch or hotfix has passed verification and its governance updates and completion report are prepared as one candidate for one reviewer check. NOT for verification, which is steps 7 and 8, and NOT for opening an observation window without a close.
---

# STEP 10 — CLOSE

**Ends when:** the reviewer has confirmed one exact commit, that commit is on the shared branch with green CI, and the card is in `Complete`. Kyle does not acknowledge a close.

**Which workflow applies.** `MASTER_PLAN.md`'s B-CLOSE-MERGE item records the activation commit and time. No record there means this step is not active yet. A batch whose close began before that time finishes under the earlier Steps 10 and 11, or converts once its owner and reviewer agree.

## Reference text

Two files keep the detail this step uses. They are not separate steps.

- `workflow-10-governance`: the tier ledger, when each document applies, the progress report and the declared `open` row, checking stated numbers against live values, and how to write Langston's memory.
- `workflow-11-completion`: what the report contains, converting a progress report, the scaffolding declaration, numeric deltas and placed homes for deferrals.

A batch that must wait for data does not close. Write its progress report and declared `open` row, move the card to `Observation`, and return here when the data is in and a decision has been taken.

## Prepare one close candidate

1. **Record the entry.** Pull, then note the batch, its declared class, the UTC time and the 40-character sha of the shared branch. That sha is the *entry*. Post them on Discord as the timing receipt before the first close edit. Move the card to `Governance`. List what is open against the batch now: its plan row, issues, alerts, observations and any declared `open` row. A hotfix, an after-live batch or a batch ordered only in `MASTER_PLAN.md` may have no row in the sprint plan; say which.
2. **Generate the checklist.** Run `node scripts/crew-tooling/gov-checklist.mjs <batch> --ref <entry> --combined`. It prints one row for every document in the tier ledger. Paste it into the report and keep its header, row keys and row count.
3. **Update every document that applies.** Re-open each one and confirm this batch's content is there. Where a document states a number about something the batch touched, check it against the live value and correct whichever is wrong.
4. **Fill every row** with one of three verdicts and one line:
   - `✅ <what changed>`. A commit cannot quote its own sha, so name the change.
   - `N/A: <a fact about this batch's diff>`. A required row cannot take `N/A`; if it truly does not apply, the class is wrong.
   - `BLOCKED: <issue, alert or sha that holds it>`. The batch then stays open, with an owner and a return point.
5. **Write the report.** Save it as `<BATCH_ID>_COMPLETION_REPORT.md` in `Claude Comms and Packages/Batch Completion/`, or `<BATCH_ID>_COMPLETION_NOTE.md` for a hotfix. The filled checklist is its list of governance files changed. Give every scope objective a result and its evidence. State partial, failed and deferred results at the top, each with an owner, a place in the plan, a closing condition and a failure condition. Add one line saying the board was reconciled (`DELIVERY_BOARD_PROTOCOL.md`, the three questions). If a progress report exists, rename that file, keep its registered criterion word for word, add the result and the decision taken, and update every live reference to the old name.
6. **Make one commit.** It holds the report, every applicable document, the plan row, the task list, the retired `open` row, and your own memory file with the batch closed. Langston's memory lives outside the repository: write it through `langston-memory-write` in the same turn. The commit message names the report; the checklist is not repeated there.
7. **Check it.** Run `node scripts/governance-checker/close-candidate.mjs --combined --batch <batch> --entry <entry> --candidate <sha>`, and correct what it refuses. A batch with no owning plan row at entry, a hotfix included, also needs `--no-plan-row "<reason>"`; write the same reason in the report. Paste the `notes` it prints into the review request.
8. **Push it to a topic branch**, `migration/<name>`, so the reviewer can read it and all four CI jobs run on that exact sha. Read the jobs by name.
9. **Post the filled checklist in the session**, whole, `N/A` rows included. Kyle reads the shape of that column.

Before sending it, re-check each objective marked met against its evidence, and apply the fresh-reader rule in `WORKFLOW_SHARED_CONTRACT.md` §1.

## One reviewer check

Set **Blocked on = Langston** and send him the candidate sha, the entry sha, the class, the check's output and the CI run. The on-duty reviewer checks three things:

- **Obligations.** The filled checklist matches the declared class and what the diff did. Each claimed update is in this candidate, in this batch's own record. The evidence supports the report.
- **Plan.** The registered row is closed and names the report. An authorized absence is explained.
- **Open records.** Every issue, alert and observation open at entry is closed with evidence or has a named onward home. The check cannot see alerts, the board, either memory row, or an open issue whose home line names no batch, so the reviewer reads those.

If the check or the reviewer refuses it, correct it while the batch stays open. Amend the same commit, because a second commit fails the check. Push it to the topic branch with `--force-with-lease`, wait for CI on the new sha, and send that sha. Never force-push the shared branch.

## Publish and finish

1. Bring the confirmed commit onto the shared branch. If the branch moved, rebase, run the check again and compare the two diffs. Send it back to the reviewer if the diff changed.
2. Confirm CI is green on the shared sha.
3. If an alert may be resolved only after its replacement record is published, resolve it now and confirm the alert queue shows it resolved.
4. Record the UTC close time, copy your memory file to its outside location, and move the card to `Complete`. The board rules are in `WORKFLOW_SHARED_CONTRACT.md` §2.
5. Report to Kyle with the `# 🟩 BATCH COMPLETE` block in `CONDUCT.md` §6. Name every document updated by its real name.
