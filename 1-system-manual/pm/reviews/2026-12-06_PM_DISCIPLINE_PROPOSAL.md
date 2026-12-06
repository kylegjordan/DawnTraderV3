# PM discipline proposal — triggered skills, enforced by scripts (KD-222)

> Kyle, PM Desktop chat 2026-12-06 ~13:45Z: PM must be "methodical, disciplined, and obligated by your rules to do the things that you're supposed to do when needed, when triggered", for PM Claude and PM Codex alike. This is PM's proposal. Nothing here is built yet. Build waits for Kyle's yes, then runs as a PM tooling batch reviewed by Langston (PM rule 8).

## The problem in one line
Today PM's duties are paragraphs in a rules file. A paragraph works only if PM remembers it at the right moment. Kyle has seen the cost: plans drift, interrupted work is forgotten, pieces get rebuilt, and alarms reach him before anyone has checked them.

## The design: scripts detect, skills act, rules oblige
Every duty gets three parts:
1. **A trigger a script can see.** The hourly guard already runs one script (`alert-followup.mjs`). It prints `COUNT` when all is well and `FOLLOWUP <owner>` when PM must act. New checks follow the same pattern: they print a line that names the skill to run.
2. **A skill with the exact steps.** PM loads it when its trigger line appears. It does not work from memory.
3. **A rule saying the line must be cleared** before the hourly check counts as done. The session log row records which lines appeared and how each was cleared.

## Proposed new skills (6)

| skill | trigger (printed by a script or a fixed event) | what it makes PM do |
|---|---|---|
| **pm-plan-change** | `PLAN-DRIFT <owner>`: the owner's POSITION batch, or its task-list order, differs from MASTER_PLAN §2. Also any Kyle or group decision that changes order. | Find the cause: an urgent switch, a wait, or drift. Update MASTER_PLAN, then the owner's piece, then the return point in the open-batch register. Tell the owner and log it. |
| **pm-sync-mismatch** | Any report from a session that disagrees with PM's board, whether found by a script or by reading. | Stop and find out which side is wrong: the session acted without reporting, or PM missed or failed to record something. Fix the record, follow up the same turn, and log the cause in a sync ledger so repeated causes show up. |
| **pm-step-compliance** | `STEP-DOC <owner> <path>`: a new or revised scope (Step 1) or pre-audit (Step 2) has been pushed. | Check the document against its step skill's required items: change-class, numbered objectives, provenance read, System Impact Map and System Manual reads, code search or its N/A, and plan placement. A script does the mechanical part; a cheap helper model judges the rest once per version. Gaps go to the owner before Langston rules. |
| **pm-vet-before-report** | PM is about to tell Kyle of a problem: missing data, an outage, something "not recorded", or a storage or system alert. | Do the research first. Check what was built to record it, where it lands, the hot and warm storage tiers and their retention, and a known-good positive control. Read the alert's own history. Route the problem to its owner and the group. Kyle hears only a verified problem, with the group's fix. Storage alerts must explain the growth: what is not moving to warm storage, or which data keeps more days than intended. |
| **pm-scribe** | Every hourly check and every Kyle message. | Keep the board current. A cheap helper reads commits, POSITION blocks, Discord and the register, then writes a dated delta (what changed since last time) to the board file. PM reads the board first on every check and after every compaction. Every Kyle direction goes into DECISIONS.md in the same turn. |
| **pm-own-tasks** | Kyle interrupts PM's work, or PM parks its own item. | PM's own work list lives in a file (`PM_TASK_LIST.md`) with return points, like the crew's. After each interruption PM states what it set aside and returns to it. |

The plan-retirement guard is a mechanism, not a skill (below).

## Keeping sessions off the old plans
The old plans stay in place, because nine tools and tests read the sprint file for row detail. To stop them being used for order:
1. **A plan-sync check** (`scripts/pm/plan-sync-check.mjs`). It compares each `CC_*_SESSION_TASK_LIST.md` working order, and each POSITION block's current batch, against MASTER_PLAN §2. A mismatch prints `PLAN-DRIFT`. It runs in PM's hourly guard and in CI.
2. **A warning hook for the building sessions.** When a session writes "next", "order" or "after" while citing the sprint plan or the Phase 19 plan, the hook says: *order comes only from MASTER_PLAN; the old plans are row detail.* It warns and does not block, like the existing measurement hook.
3. **Order columns removed from the old files**, as a later tooling step, so the old files cannot even appear to give order.

## Same rules for PM Codex
The triggers, skills and scripts live in the repo and are written crew-neutral, so either PM runs them. The PM rules move to (or are mirrored into) a file that both PMs load at start. Which file PM Codex loads today must be confirmed at the ref before the build; this proposal does not assume it.

## Cost (Kyle's question)
- **Scripts cost nothing.** They run without a model.
- **Step compliance** is the only model cost. It is one cheap-model pass per scope or pre-audit version: roughly 20,000 to 40,000 tokens, which is the skill file plus the document. The crew produces about 8 to 12 such versions a week, so that is roughly 0.3 to 0.5 million cheap-model tokens a week. That is small next to one building session's day. PM will measure the first week and report the real figure.
- **The scribe** replaces reading PM currently does by hand. It should lower PM's own context use, not raise it.

## Build order (after Kyle's yes)
1. pm-vet-before-report and pm-own-tasks: rules and skills only, no scripts. These are the fastest win.
2. The plan-sync check, plus pm-plan-change and pm-sync-mismatch.
3. pm-scribe and the board file.
4. The step-compliance script and pm-step-compliance.
5. The warning hook for building sessions; old-plan order columns removed.
Each part is reviewed by Langston at its ref.
