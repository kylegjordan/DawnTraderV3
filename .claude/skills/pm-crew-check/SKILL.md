---
name: pm-crew-check
description: ONLY for a PM routine crew sweep that establishes each owner's real batch, step, movement, waits, stalls and drift from current evidence. NOT for technical review, implementation work, slotting or a crew transition.
---

# PM crew check

Use this every hour on the on-duty PM's scheduled wake and whenever Kyle asks what the crew is doing. The outcome is a sourced classification for every building owner, current owner task lists and register, and the coordination needed to keep work moving.

## Read in this order

1. Run `crew-switch status`. If this PM is off duty or an outgoing order is open, follow the applicable transition skill and do no crew management.
2. Read `MEMORY_PM.md` CURRENT POSITION, the active handover sheet, and any active usage-stop record.
3. Fetch the shared branch. For each owner, read the latest relevant commit, branch, ahead/behind state, tracked dirt and unpushed work. Do not treat a commit in another clone as that owner's progress until its batch and author are established.
4. Read every owner's POSITION block. Compare its batch, workflow step, next action and waits with the commits.
5. Read the current turn in each existing building chat, without messaging it. Claude PM uses `get_session` (working or idle) and `list_events` (what it did since the last check). Codex PM reads only the four DawnTrader building chats authorized in `AGENTS.md`; never inspect Command Center chats. In either app, queued or accepted delivery is not receipt.
6. Read recent Discord posts and reviewer replies, then the due-alert queue. Route each new ruling or alert to its owner; do not silence an event-waiting alert merely to clear the queue.
7. Check all four owners' `CC_*_SESSION_TASK_LIST.md` against `OPEN_BATCH_REGISTER.md`, unresolved `DECISIONS.md` rows, the approved sprint or pre-sprint plan, and the relevant batch intent. Compare current, next eligible and parked work even for active owners. Reuse verified revisions for unchanged material and read changed rows. Run `scripts/pm/reconcile-decisions.mjs` before reporting status.
8. **Comms health (KD-231 retired the `wake-watcher-heartbeat` scheduled task and moved its checks here).** On a **Claude shift** run steps 1, 2b, 2c, 3 and 4 of `comms-infra/laptop/scheduled-tasks/wake-watcher-heartbeat/SKILL.md` exactly as written: the Discord bridges and inbox age, each watcher's liveness file, the daily control script, then the one-line `Heartbeat` post. For step 3's alert count use `alert-followup.mjs`'s COUNT line instead of its step 2. All fine wakes nobody; a DEAD watcher or `NOTIFY yes` pages Kyle as that procedure says; a STUCK watcher is told to its session once. On a **Codex shift** PM Codex runs steps 1, 2, 3 and 4 and **must skip 2b and 2c**. Reason (Langston, Discord 1580740643465203786): nothing deletes a `.alive` file, so on a Codex shift the five Claude files persist STALE and step 2b reads them as DEAD, not "not armed"; `control_state.py` issues the daily control whenever the files exist, nothing answers it, and DEAD alone adds `--notify`. Run on a Codex shift, 2b and 2c would page Kyle up to five times. Append the `Heartbeat` line to the hour's `SESSION_LOG` row, and say there how old the PM down check's last line in `/var/log/pm-down-check.log` on Helsinki is. **When PM itself is down** this step does not run; the independent PM down check covers that (a Windows task on the laptop every 30 min plus a Helsinki cron every 15 min, `comms-infra/laptop/pm-down-check/`, T18).

## Daily strategy ideas (KD-297)

Once per Warsaw calendar day, on the first crew check after 12:20 local time, the on-duty PM reviews the strategy ideas copied into the DawnTrader PM clone. Read `out/strategy-ideas/STATUS.txt` first. A failed copy, missing file after the first expected report, or a status more than three hours old while the laptop is on requires a delivery check. Leave that day's review open and retry on the next crew check. Before the first report, a missing source is expected.

Read only the DawnTrader copy at `out/strategy-ideas/IDEAS.md`. Use the shared [Strategy Ideas Register](../../../1-system-manual/pm/STRATEGY_IDEAS_REGISTER.md) to find new IDs. Check for duplicates in Strategic Directions and AI Edge and the plans. Record each verdict with its source and a one-line reason. Consider all asset classes, trading horizons and strategy types. Tag useful leads as testable now, needs adapting, or for when we trade that asset. Use the register across crew switches so each ID is reviewed once.

For each idea worth filing, tell Kyle in the on-duty PM's own chat under `# 💡 NEW RESEARCH IDEA FILED: <idea>`. In two or three plain sentences, name who proposed it and link the source, explain why it could matter, and say when we might test it. If no idea merits filing, keep the review quiet. Evaluation or implementation needs Kyle's approval and a placed batch.

## Observe, never ask (KD-231, Kyle 2026-12-08)

The sweep reads; it does not question. Message a building session only to (a) nudge it when it is idle with eligible work (`pm-nudge`), or (b) tell it something its own chat shows it has not seen: an alert routed to it, a decision to ACK, a missing close document, a STUCK watcher. Never ask a session what it is doing, where parked work returns (PM sets that, KD-229), or whether it saw something its chat already shows. Every message makes a session stop and reload its context: it breaks its work and costs tokens.

## Classify what the evidence shows

- **Moving** means the builder is carrying out its current step, supported by a visible action. A finished turn or step report is evidence of what got done. Check whether the next action has begun.
- **Ready to continue** means the session is idle and has an approved action it can take now. Nudge it during this check, even if its last step just finished.
- **Legitimately waiting** names the exact party or gate: Kyle, reviewer, CI, timed observation, another owner or an explicit deploy window. A batch can be waiting while its owner has approved independent work. Never nudge an owner waiting on Kyle.
- **Stalled** means the owner is on duty, has an eligible next action, is not at a legitimate wait, and has made no visible progress beyond the normal duration of that action.
- **Drifted or off track** means the chat, commit or POSITION conflicts with the agreed batch intent, plan order, decision, handover, or recorded return point. The PM identifies the conflict; the owner and reviewer decide the technical correction.
- **Unknown** is valid when a source is stale, missing or contradictory. Name the missing read instead of guessing.

## Record and act

1. For an idle session, check the last meaningful action, what comes next on its list and whether that action is approved and available now. Send the builder to the next eligible workflow step or, after batch close, the next eligible agreed item. Tell it to continue through the workflow in the same turn after each step report, as required by `CONDUCT.md`.
   - During an observation, deploy hold, review, CI or other wait, record who or what can clear it and when the next check is due. If there is time to do an approved independent action safely, park the blocked step with its return trigger and take the earliest eligible item on the owner's list. Check for approved offline scope, audit or closeout work as well as implementation. Preserve any access, deployment or evidence requirements. Keep the agreed order and obtain approval before adding scope or reprioritizing.
   - For every idle owner, record the batch and step sent and the visible first substantive action. If delivery or pickup is pending, retain the follow-up until there is evidence of movement. If no approved action can run, record the candidates checked, the unmet prerequisite and the next check.
2. Record the parked batch, owner, step, return trigger or checkpoint, next action, and evidence needed to close it. At each wake, reconcile those entries with the plans and builders' records. Route the return when the trigger clears, verify pickup and follow it through closeout. Preserve a return point for any interrupted alternate as well.
3. Keep staging holds scoped to the evidence or deployment prerequisite that needs protection. Read from the owner's record and chat what a restart would invalidate, the shortest safe protected window, its next confirmed slot, and who owes the next action; ask only what is not there. Coordinate short joint windows and raise with owners and the reviewer any evidence capture or checkpoints that could permit earlier deployments. Recheck hourly. If protection across days is truly necessary, record the reason, alternatives and release trigger, and keep each affected builder on approved independent work. Do not waive a still-binding protection.
   For an observation that blocks deploys, record the significant reason, affected deploys, owner, exact UTC start and cutoff before the window begins. At cutoff, record the result or the evidence gap. Any extension needs an explicit reason and a new cutoff. For a release readiness blocker, record the failing check, who can clear it and the next UTC readiness check. Keep readiness checkpoints separate from booked deployment windows.

Append one UTC row per owner to `1-system-manual/pm/SESSION_LOG.md`, naming the sources read. Use `pm-nudge` for an idle owner with eligible work and record the follow-up in `STALL_AND_DRIFT_LOG.md`. Update `OPEN_BATCH_REGISTER.md` when the authoritative batch or step changed.

Claude PM can start a turn in an existing, non-archived Claude session while the Claude app is open. Codex PM can directly message the existing Codex chats under KD-66. Both wait for a visible reply or resulting progress before claiming receipt. Neither PM performs the owner's work or settles its technical question.
