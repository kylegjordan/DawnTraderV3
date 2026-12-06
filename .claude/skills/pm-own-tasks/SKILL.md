---
name: pm-own-tasks
description: PM ONLY - keeping PM's own work list. Fires whenever Kyle interrupts PM, PM parks its own item, or PM finishes one. Items live in 1-system-manual/pm/PM_TASK_LIST.md with return points. NOT for the building sessions' task lists (pm-plan-change).
---

# PM own tasks (KD-222)

PM's own unfinished work must survive interruptions and memory resets the same way the crew's does.

## The file
`1-system-manual/pm/PM_TASK_LIST.md`, one row per item: `| id | item | source | status (active, parked, waiting, done) | waiting on | return point |`. Keep the active list in it, not in memory. MEMORY_PM.md points to it.

## When it fires
- **Kyle interrupts:** before starting his new request, mark the item in hand `parked` with what remains. In the reply, tell him what he interrupted. When his request is done, go back to the top parked item.
- **PM finishes an item:** mark it `done` with its commit or message id. Done rows older than 7 days go to the monthly archive.
- **After a compaction or resume:** read the file before anything else, after CURRENT POSITION.
- **Every hourly check:** any `waiting` row whose condition has cleared becomes `active`.
