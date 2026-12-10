# PM handover — PM Claude to PM Codex (2026-12-07)

> **Status 2026-12-10:** not handed over. Kyle held the switch because the weekly Claude allowance resets 2026-12-10 23:00Z; the Claude crew resumes then. This sheet stays ready for the next switch.

> **PM Codex: read this whole sheet before your first crew check, and before you act on anything in `MEMORY_PM.md`.**
> Kyle, 2026-12-07, in the PM Claude chat: *"include in your handover document that the PM codex reads that you've built all this and that it needs to read through it and make sure that this will apply to them as well. And if there are things that need to be set up specifically for the codex so it works off the same basic mechanisms, then it can set that up."*
> The per-session crew sheet (`<date>_claude-to-codex.md`) is written at the switch itself (`pm-transition-to-codex` step 3). This sheet covers only PM: what changed in how PM works between 2026-12-05 and 2026-12-07, and what you set up so it runs the same on Codex.

## 1. What was built (all pushed to `migration/aws-supabase`; head CI 4/4 green at `20014a821`)

| # | what | where | why (decision) |
|---|---|---|---|
| 1 | **One plan.** `MASTER_PLAN.md` is the only order of work; each session's task list is a copy of its part; every parked or interrupted batch has a return point in §3 | `1-system-manual/MASTER_PLAN.md`, `CC_*_SESSION_TASK_LIST.md` | KD-218, KD-220 |
| 2 | **Triggers load skills.** Each PM trigger obliges one `pm-*` skill; the session log names it | `PM_CLAUDE_RULES.md` §1 table; `.claude/skills/pm-*/SKILL.md` | KD-222, KD-223 |
| 3 | **New PM skills:** `pm-plan-change`, `pm-sync-mismatch`, `pm-step-compliance`, `pm-framework-compliance`, `pm-governance-compliance`, `pm-own-tasks`, `pm-scribe`, `pm-vet-before-report` | `.claude/skills/` | KD-222..224 |
| 4 | **Plan-sync check.** Prints `PLAN-DRIFT|owner|check|detail` and a `COUNT` line; run at every hourly check | `scripts/pm/plan-sync-check.mjs` | KD-224 |
| 5 | **PM records.** `PM_BOARD.md` (what is true now), `PM_TASK_LIST.md` (PM's own work with return points), `CHANGE_LOG.md` (one line per decision, plan or batch change; snapshot before any rewrite), `SESSION_LOG.md` | `1-system-manual/pm/` | KD-223, KD-227 |
| 6 | **History search.** `node scripts/pm/history.mjs <words>` across the change log, decisions, registers, archive, MASTER_PLAN, RUNNING_ISSUES, BATCH_CATALOG and plan history; `--records` adds every scope, pre-audit and completion report; `--batch <id>` filters | `scripts/pm/history.mjs` | KD-227 |
| 7 | **Edge-finding method** as its own document, a crew skill to load it, and rule 31 in `CLAUDE.md` | `1-system-manual/EDGE_FINDING_METHOD.md`, `.claude/skills/edge-finding-method/` | KD-184, KD-224 |
| 8 | **Governance table rows** for MASTER_PLAN, the database map (a System Manual section) and STUDY_FRAMEWORK + EDGE_FINDING_METHOD | `.claude/skills/workflow-10-governance/SKILL.md` | KD-223 (5) |
| 9 | **Old-plan reminder.** One line when a session reads `PHASE_19_PLAN` or `SPRINT_TO_LIVE_PLAN`: the order is MASTER_PLAN | `scripts/crew-tooling/plan-file-note.mjs` (Claude hook); a banner at the top of each old plan (Codex) | KD-224 (4) |
| 10 | **Move-ledger CI line** and `AGENTS.md` pointers (MASTER_PLAN item 5a; open named skills by path; PM Codex read order) | `.github/workflows/ci.yml`, `AGENTS.md` | B-PM-DISCIPLINE |

Built under KD-227 outside the eleven steps (Kyle: build now, Langston had approved the plan; Coltrane runs a quick check at the handover).

## 2. PM Codex: check each item applies to you, then set up what Codex lacks

Codex runs **no** Claude hooks, **no** Claude scheduled tasks and **no** auto-loaded memory. So every mechanism that fires by itself on Claude must be reached another way on Codex. Work down this list; record each result in `SESSION_LOG.md` and tell PM Claude's successor nothing — the record is the handover.

| Claude mechanism | how it fires on Claude | what PM Codex sets up |
|---|---|---|
| Hourly crew check, plan-sync, alert follow-up | guard cron (carries the retired heartbeat's checks, KD-231) | Extend `pm-codex-crew-heartbeat` (AGENTS.md §3) so each hourly run does: `node scripts/pm/plan-sync-check.mjs`, `node scripts/pm/alert-followup.mjs --record`, `pm-crew-check` (observe, never ask: KD-231), `pm-scribe`. A `CHECK FAILED` line is never "no drift". |
| Rules and memory loaded every turn | `load-own-memory.mjs` hook | Already in AGENTS.md §2a: re-read `PM_CLAUDE_RULES.md` and `MEMORY_PM.md` after every compaction. Add `PM_BOARD.md` and `PM_TASK_LIST.md` to that read order. |
| Trigger → skill | rules table, skills registered by name | Open each skill by path, `.claude/skills/<name>/SKILL.md`. Confirm the eight new skills in row 3 read correctly for Codex (sender names, `codex-` actors, outbox instead of `cc-send`) and note any wording that only fits Claude. |
| Old-plan reminder | `guard-measurement-shape.mjs` hook | Nothing: the banner at the top of each old plan carries it. Check both banners are present at the ref. |
| Slot-check and decision guards | `guard-pm-slot.mjs`, `guard-pm-decisions.mjs` | No Codex equivalent. Run `pm-slotting` by hand before every slotting question to Kyle and cite the record in the decision row. Say so in your first status to Kyle. |
| Usage stop | `pm-usage-stop` | `pm-codex-usage-stop` (exists). |
| Memory cap | per-file check by the writer | Same: `MEMORY_PM.md` ≤ 10 KB, prune at 8 KB with `pm-memory-prune`; replace the outside copy from the pushed blob (AGENTS.md). |

If something cannot be set up on Codex, write it into `PM_TASK_LIST.md` as a PM item with a return point, and tell Kyle in one line.

## 3. Coltrane's quick check at the handover (Kyle, 2026-12-07)

Post starting `Coltrane`, citing the ref. Ask him to read, not rebuild:
1. `scripts/pm/plan-sync-check.mjs` — **Langston never reviewed it.** Does it read the right sections and fail closed?
2. `scripts/crew-tooling/plan-file-note.mjs` and the two old-plan banners.
3. The three new rows in `workflow-10-governance` (MASTER_PLAN, database map, STUDY_FRAMEWORK + EDGE_FINDING_METHOD).
4. `CLAUDE.md` rule 31 and `.claude/skills/edge-finding-method/SKILL.md` against `EDGE_FINDING_METHOD.md`.
5. The move-ledger CI line and `B_PM_DISCIPLINE_MOVE_LEDGER.json`.
6. `AGENTS.md` PM Codex read order and the skills-by-path pointer.
His findings go to the owner of each file (PM for 1, 2, 6; the crew skill owners for 3-5) and are logged.

## 4. Where PM's open work stands

- **PM's own list:** `1-system-manual/pm/PM_TASK_LIST.md` — every open item with its return point. Read it first.
- **Items waiting on Kyle:** the FOR KYLE bundle in `MEMORY_PM.md` CURRENT POSITION (each needs a slot check before it goes to him).
- **Is the crew actually working from the master plan?** See the 2026-12-07 assessment linked from `PM_TASK_LIST.md` (T17). Matching order is not proof of use: check each session's task list, POSITION block and close commit against §2 and §3 at every hourly check.
- **Workflow trim concepts** for the crew to discuss: `1-system-manual/pm/reviews/2026-12-07_WORKFLOW_TRIM_CONCEPTS.md` (KD-228, T16).

## 5. Handed to PM Codex (2026-12-07, KD-229, KD-230)

- **KD-229, PM keeps every session's plan.** `MASTER_PLAN.md` is the only order. Each session works its next item from §2 and records only its step. PM makes every order change in the plan, the task lists and the return points. When PM finds a session's POSITION block or task list stale, PM corrects it the same hour and tells the session. This is the one exception to "each session writes only its own file". Each task list's old order blocks were replaced by a copy of its §2 piece.
- **T3, the 6 return points still OWED** (OLD #761, #982; NEW B-FEED-MISMATCH-FIX; ANALYST #1191, 8c-OFF-REMOVAL parent; Infra B-CREDENTIALS-PRIVATE-REPO, B-LANGSTON-CONTEXT increment 2). Under KD-229 PM sets each one from the records at the first check, and the owner then confirms it. You no longer wait for the owner to propose it.
- **T6, the FOR KYLE bundle** (17 items in `MEMORY_PM.md`). Each item needs a slot check, then go to Kyle as one bundle with the group's recommendation.
- **T9, retire the order columns** in the sprint plan (a tooling change touching 9 readers). Do this after Coltrane's check of `plan-sync-check`.
- **T17, make use of the plan real.** Part 4, the old queues removed from the task lists, is done. Still to do:
  - (1) `plan-sync-check` refuses a POSITION that does not name its §2 item and next item.
  - (2) Flag a POSITION whose batch already has a close commit. This would catch a POSITION left behind after a close.
  - (3) The Step 11 close names the next §2 item.
  - (5) The OWED return points, which is T3.
  - Parts (1) to (3) overlap concept C10 below, so take them with Coltrane together.
- **T15 is done.** The twelve row-1a follow-ups are placed. Their HOME lines are in `RUNNING_ISSUES.md` under "PM PLACEMENTS 2026-12-07", and each owner's task list names its items. Each owner confirms fit at its next boundary; a misfit comes back to PM.
  - The four record conflicts were already settled in the records: `#574` is CC-B on row 54 in both records; `#634` is CC-A on row 167 since 12-06; `#200` is named on row 144a (CC-A), and whether its premise was falsified is for that row's Step 2; `#511` rider (b) is on the after-live `B-ALERT-LIFECYCLE` line, which ANALYST accepted 12-06.
- **Codex comms-health check (Kyle, 2026-12-10: put this in the handover):** PM Codex and Coltrane settle the Codex form of the comms-health check before PM Codex runs it, as set out in §7 item 5. Until then the Codex hourly run does the rest of §7 and reports comms health as "not yet agreed".
- **T11** done 2026-12-08: Kyle said yes; the retired heartbeat's old run sessions were archived from the Claude sidebar.

## 6. Workflow trim: work it with Coltrane (KD-228, KD-230)

Kyle asked that the trim ideas go to PM Codex, to discuss with Coltrane and implement only if they are adopted. The full page is `1-system-manual/pm/reviews/2026-12-07_WORKFLOW_TRIM_CONCEPTS.md`. What it measured on the 12 newest closed batches, at `20014a821`:

- **Step 4, the code review, finds the real bugs.** Steps 1-2 find wrong premises, which is cheap to fix there.
- **Step 8 found one real defect in 12 batches.** Step 10 caught nothing. Step 11 mostly corrects the record.
- **Calendar time is mostly waiting** (soaks and timed reads), while review rounds cost tokens. Round counts are high even on small batches.

The ten concepts:
- C1: one reviewer per batch, with both reviewers only where the risk is real.
- C2: review depth set by the change-class.
- C3: merge Steps 1 and 2 into one plan document.
- C4: CI green deploys, merging Steps 5 and 6.
- C5: the reviewer reads the Step 7 evidence instead of redoing it.
- C6: merge Steps 10 and 11 into one close checked by tools.
- C7: tests first, to cut Step 4 rounds.
- C8: a reuse search at the start of every plan.
- C9: cut waits, not checks.
- C10: the master plan carries the step state.

Trial order:
1. C3 + C8 + C1.
2. C6 + C4.
3. C5 + C7, trialled on two `non_architecture` batches.
4. C2 + C10.

Measure each trial the same way as the page: rounds, real findings per step, hours per step, and defects after close. **The steps are rules in `CLAUDE.md` and the workflow skills, so any adopted change is a rules change: it goes through the crew's review and Kyle's yes before a step skill is edited.** `#754` mechanism 3 (no front door to the workflow) is now on `B-GATE-GUARD` after live; read it alongside C3.

## 7. How PM works now: observe, never ask (KD-231, Kyle 2026-12-08), and the Codex version

**What Kyle asked for, in his words:** *"go in and you look and review at what they've done in their session and report on that as opposed to asking them ... if they aren't [working], then you nudge them ... I'd rather not have you interrupt them every hour with a bunch of questions"* (it disrupts the work and costs tokens). Then *"Yes, both"*: to the observe-only check, and to folding the hourly heartbeat into PM's own hourly check. Full words: `DECISIONS.md` KD-231.

**What PM Claude changed (commit `1b15f13a0`):** `pm-crew-check` step 5 reads each chat (working or idle, what it last did) and messages nobody; its new "Observe, never ask" section lists the only two reasons to message; its new step 8 carries the heartbeat's comms-health checks; the `wake-watcher-heartbeat` scheduled task is retired and stays off. `PM_CLAUDE_RULES.md` rule 5 and `pm-plan-change` say PM sets return points itself. Langston reviews the fold at resume (PM task T18); if he rejects it, the task comes back.

**The Codex version. Each hourly `pm-codex-crew-heartbeat` run:**
1. **Read, do not ask.** For each of the four DawnTrader building chats (KD-66; never a Command Center chat), read the current turn: is it working or idle, what did it last do, what did it last say. Add the commits, its POSITION block and Discord. Classify it with `pm-crew-check` (moving, waiting, stalled, drifted, unknown) from that evidence alone.
2. **Message a chat for only two reasons.** (a) It is idle with eligible work and not waiting on Kyle: one nudge under `pm-nudge`, first line `PM PRIORITY — HANDLE THEN RESUME`. (b) Its chat shows it has not seen something it needs: an alert routed to it, a decision to ACK, a missing close document. Never ask what it is doing, whether it saw something, or where parked work returns.
3. **Set return points yourself** (KD-229): write them into `MASTER_PLAN.md` §3 and `OPEN_BATCH_REGISTER.md` from the records, and tell the owner inside a message you are sending anyway. Ask only if the records truly do not show the reason.
4. **Alert follow-up:** `node scripts/pm/alert-followup.mjs --record`. A FOLLOWUP line means one message to the owner, and only if its chat shows no sign of the alert.
5. **Comms health: agree the Codex form with Coltrane before running it, then record it in `SESSION_LOG.md` and in `pm-codex-crew-heartbeat`.** The Claude form (`pm-crew-check` step 8) is steps 1, 2b, 2c, 3 and 4 of `comms-infra/laptop/scheduled-tasks/wake-watcher-heartbeat/SKILL.md`. What PM Claude expects carries over and what does not, for Coltrane to confirm or correct:
   - carries over: the Discord bridge is running and its inbox log is recent (step 1; Langston's bridge is off on a Codex shift, so check Coltrane's path instead); the due-alert count from `alert-followup.mjs`'s COUNT line (step 3);
   - does not carry over: watcher liveness and the daily control script (steps 2b, 2c) watch the Claude wake watchers, which do not run on a Codex shift; and the Discord `Heartbeat` post (step 4) exists to wake those watchers, and nothing on Discord wakes a Codex chat;
   - open: whether the Codex outbox (`comms-infra/codex-discord-outbox.py`) needs its own liveness check.
6. **Report to Kyle only** what changed, what is at risk, or what needs him (rule 6). No hourly narration.
