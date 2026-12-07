# Is the crew working from the master plan? And is the build converging? (PM, 2026-12-07)

> Kyle, 2026-12-07: *"That's great that it matched it, but are they actually using it the way they're supposed to?"* Also PM_TASK_LIST T10 (opened vs closed per week since 2026-09-28).
> Read at `origin/migration/aws-supabase` = `20014a821`. Measured by two Sonnet helpers from the commits and files; PM checked the load-bearing shas (`5a34782e7`, `08256e343`, `ee28c4aa5`).

## 1. Master plan use, per session

The hourly check (`plan-sync-check.mjs`) printed `COUNT|4|0`: no drift. That check only compares the order and the batch named in each POSITION block. It cannot see a stale POSITION, so the zero is weak evidence. Looking at what each session actually did:

| session | verdict | evidence |
|---|---|---|
| OLD (CC-A) | **working from it** | Task list names MASTER_PLAN (`CC_A_SESSION_TASK_LIST.md:3`); POSITION says "ORDER = MASTER_PLAN.md" (`MEMORY_CC_A.md:14`); closed row 1a (`6689121bd`), then took row 152 as §2 item 3, closed it (`5a34782e7`), names item 5 next |
| NEW (CC-B) | **following it, through PM, not reading it** | Task list names MASTER_PLAN (`CC_B_SESSION_TASK_LIST.md:3`) but its old 66-row queue headed by SPRINT_TO_LIVE_PLAN is still below (:68); its memory never mentions MASTER_PLAN; it took row 99 because PM recorded it (`cb04f9d38`) |
| ANALYST (CC-C) | **working from it** | POSITION cites "MASTER_PLAN item 5 … (MASTER_PLAN:53)" (`MEMORY_CC_C.md:51`); moved row 8 → 8a as §2 item 5 while 124b waits (`0f3e367da`, `0adf181bc`) |
| Infra (CC-INFRA) | **doing the right work; its live note is current, its repo copy lagged** | 5h1 closed (`ee28c4aa5`) and 19b Steps 1-6 followed, which is §2 order. Its live POSITION (shared memory folder) reads 19b STEP 6, install aborted clean for the usage stop. *Corrected 12-07 ~17:00Z: this row first read the repo copy (`.claude/memory/MEMORY_CC_INFRA.md`, last pushed 12-06 16:31Z), which still said 5h1 Step 4.* PM synced the copy and added the plan pointer (KD-229) |

**What is not happening:** no session has edited MASTER_PLAN §2 or §3 itself. All seven plan edits on 12-07 were PM's, and OLD's item 3 still said "returns to row 152" after 152 closed (fixed by PM in this change). Six §3 return points are still OWED: OLD #761 and #982; NEW `B-FEED-MISMATCH-FIX`; ANALYST #1191 and the 8c-OFF-REMOVAL parent; Infra `B-CREDENTIALS-PRIVATE-REPO` and `B-LANGSTON-CONTEXT` increment 2.

**What is missing to make use real, not just matching** (PM_TASK_LIST T17):
1. The POSITION block must name the §2 item number and the next item, and plan-sync-check must refuse one that does not (today it reads only the batch before `STEP:`).
2. plan-sync-check flags a POSITION whose batch already has a Step 11 or CLOSED commit (catches a POSITION left behind after a close).
3. At close, the owner names its next §2 item in the close commit; PM updates §2 the same hour (PM already does this; the session half is not in `workflow-11-completion`).
4. Old queues below the order block are removed from NEW's and OLD's task lists (they invite taking order from the old plans).
5. OWED return points get asked for at resume, owner by owner.

## 2. Opened vs closed, per week (T10)

| week starting | batches opened | closed | net | issues opened | closed | net |
|---|---|---|---|---|---|---|
| 09-28 | 13 | 7 | +6 | 75 | 15 | +60 |
| 10-05 | 22 | 17 | +5 | 30 | 32 | -2 |
| 10-12 | 17 | 11 | +6 | 27 | 13 | +14 |
| 10-19 | 5 | 1 | +4 | 8 | 3 | +5 |
| 10-26 | 0 | 0 | 0 | 0 | 0 | 0 |
| 11-02 | 20 | 12 | +8 | 19 | 13 | +6 |
| 11-09 | 7 | 12 | -5 | 9 | 9 | 0 |
| 11-16 | 12 | 7 | +5 | 9 | 2 | +7 |
| 11-23 | 9 | 6 | +3 | 0 | 1 | -1 |
| 11-30 | 17 | 5 | +12 | 5 | 5 | 0 |
| 12-07 (part) | 3 | 4 | -1 | 1 | 1 | 0 |
| **total** | **125** | **82** | **+43** | **183** | **94** | **+89** |

**Reading:** batches are not converging: more opened than closed in 9 of 11 weeks, and the week of 11-30 opened 17 and closed 5. Issues stopped growing after mid-November (net 0 or -1 in four of the last five weeks), so the new-issue flood has slowed, but the backlog is not shrinking.

**Method and limits:** batches from `CHANGE_LOG.md` `batch-open` / `batch-close` rows (backfilled 2026-12-07 from scope and completion-report file dates, so file dates, not live events). Issues from `RUNNING_ISSUES.md` `### #N STATUS date` headings; 50 undated headings excluded; an entry never re-headed CLOSED counts as open, so closes are likely undercounted. The 10-26 week is empty in the change log (no rows ~Oct 22 to Nov 3; not yet explained). Currently open: 383 of 541 issue headings carry an open-type status; about 134 batches by all-time open minus close (crude).
