---
name: pm-plan-change
description: PM ONLY - fires the moment a session announces a change of course, says it must handle something now, parks or switches a batch, or a check shows its batch or order differs from MASTER_PLAN.md, or Kyle or the group changes order. PM updates the master plan, the owner's piece and the return point. NOT for slotting a brand-new item (pm-slotting), NOT for technical choices.
---

# PM plan change (KD-218, KD-220, KD-223)

Kyle, 2026-12-06: this fires "not just when you catch a mismatch" but whenever a session says "I'm going to make a change" or "I need to address this now".

## Triggers (any one)
1. A session's post, chat turn, commit or POSITION block says it is switching, pausing, parking, inserting urgent work, or changing the next item.
2. `plan-sync-check.mjs` prints `PLAN-DRIFT <owner>` (task-list order or POSITION batch differs from MASTER_PLAN §2).
3. A Kyle decision row or a group consensus changes order.
4. A batch closes and the owner names its next item.

## Steps, same turn
1. **Source it.** Quote the message, commit or check line with its UTC time.
2. **Classify.** `urgent switch` (money, data, live break) · `wait-fill` (owner waiting, takes the next eligible item) · `drift` (no stated reason, or against the agreed order) · `agreed change` (Kyle or group).
3. **Drift:** ask the owner why, in one message citing MASTER_PLAN §2. Do not edit the plan until the reason is known. A change with no Kyle or group basis that adds a NEW batch is stopped and brought to Kyle (no new batch without his agreed list).
4. **Otherwise update, in this order:**
   - `1-system-manual/MASTER_PLAN.md` §2 (the order) and §4 (change log line with source);
   - the owner's `CC_*_SESSION_TASK_LIST.md` working order;
   - `OPEN_BATCH_REGISTER.md`: the interrupted batch's return point (a master-plan place, never a date) and status `interrupted`.
5. **Tell the owner** what changed and where they return. Ask for their confirmation.
6. **Log** one `SESSION_LOG.md` row naming this skill and the trigger. Commit all files together with explicit paths.

## Never
Never choose the technical answer. Never let a parked batch sit without a return point. Never reorder another owner's work to make room without a slot check (`pm-slotting`).
