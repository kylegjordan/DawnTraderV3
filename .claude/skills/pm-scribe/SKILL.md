---
name: pm-scribe
description: PM ONLY - keeping PM_BOARD.md, PM's note of what is true now, current through a cheap helper after every hourly check, Kyle message and session report. Read the board first on every check and after every compaction. NOT for writing decision rows (PM writes those itself) or for another session's memory.
---

# PM scribe (KD-222, KD-223)

Kyle, 2026-12-06: "you need to have a note taker and a system of going back and referring to your notes. So you constantly know what's happening, what's changed."

## The files PM reads, in this order (the board names its sources)
1. `1-system-manual/pm/PM_BOARD.md`: now table + deltas.
2. `1-system-manual/pm/PM_TASK_LIST.md`: PM's own work.
3. `1-system-manual/MASTER_PLAN.md`: the one order.
4. `1-system-manual/pm/OPEN_BATCH_REGISTER.md`: open and interrupted batches, return points.
5. `1-system-manual/pm/DECISIONS.md`: unresolved rows (`scripts/pm/reconcile-decisions.mjs`).
6. Evidence: `git log origin/migration/aws-supabase`, each `MEMORY_CC_*.md` POSITION, the Discord log, `SESSION_LOG.md`.

## The scribe pass (every hourly check; after any Kyle direction or session report that changes state)
Spawn ONE Agent with `model: sonnet` (never PM's own model). Brief it to:
0. File the outgoing board first (KD-227): `node scripts/pm/snapshot.mjs --kind board --file 1-system-manual/pm/PM_BOARD.md --cause "<check UTC or message id>" --section "Now"`. Anything but `SNAPSHOT OK`: stop and report it; do not rewrite.
1. Read the board, then the evidence in item 6 since the board's newest delta time.
2. Rewrite the "Now" table: owner, batch with its master-plan place, step, state (moving, waiting, stalled, drifted, unknown), waiting on, last evidence with UTC and source.
3. Append one delta block (newest first): every change since last pass, each with its source.
4. List separately, without editing anything else: (a) any POSITION batch or step that differs from MASTER_PLAN §2, which means run `pm-plan-change`; (b) any statement that contradicts the board, which means run `pm-sync-mismatch`; (c) any scope or pre-audit pushed since last pass, which means run `pm-step-compliance`; (d) any batch at Step 10 or 11, which means run `pm-governance-compliance`.
5. Return under 200 words: the four lists and the commit-ready file path.

PM checks the returned lists, acts on each through its skill, and commits the board, the archive file and the change log with the session-log row. The helper never messages anyone.

## The change log (KD-227)
Every Kyle decision row, plan change, batch opened or closed and workflow rule change gets one line in `1-system-manual/pm/CHANGE_LOG.md` the same turn: `node scripts/pm/history.mjs --add --kind <decision|plan|batch-open|batch-close|register|workflow|note> --what "..." --source <KD-n|message id|sha>`. Before answering Kyle about anything past (when was X decided, what did the plan say on date Y), search: `node scripts/pm/history.mjs <words>`, or `--at <date> --file <plan path>`.
