# Opened versus closed since 2026-09-28 (PM, 2026-12-27)

> Continues `2026-12-07_PLAN_USE_AND_FLOW.md` section 2. Prompted by Kyle, 2026-12-27 about 10:42Z: *"we are not making any real progress"*. Read in the PM clone at `0dd0fef4f` (branch head `f138f932a` plus PM records).

| period | batches started | batches closed | issues opened | issues closed |
|---|---|---|---|---|
| Sep 28 to Dec 7 (earlier review) | 125 | 82 | 183 | 94 |
| Dec 7 to Dec 27 (this read) | 37 | 4 | 10 | 2 |
| total | 162 | 86 | 193 | 96 |

**Closed after Dec 7:** B-DEAD-CODE-REACHABILITY-CENSUS (Dec 20), rows 108 and 1m (Dec 23, no work needed), row 2a0f (Dec 26). None put new code on staging.
**Started after Dec 7:** 40 scope files first landed on the shared branch from Dec 7; 3 of them are in the earlier review. Most are rows already on the agreed plan. The date is when the file landed, so some work began earlier on a topic branch.
**Issues:** opened = `#1273` to `#1282`. Closed = headings marked closed after Dec 7 (one in the week of Dec 7, `#1138` on Dec 23). An issue fixed but never re-headed still counts as open.

## Why closes stopped
- Staging ran one build, `bf656884c`, from 2026-12-07 08:39Z (deploy notice) until `cb572666b` on 2026-12-27 09:12Z: 20 days with no release. A batch that changes the app cannot close before it is on staging and checked there.
- At least 28 register rows read "Step 5 done" and wait for staging (lines 34, 39, 49, 52-56, 60-66, 71, 72, 74, 75, 77, 94-96, 98-100, 107, 108).
- 17 observation windows are open in `DEPLOY_WINDOWS.jsonl`. No further release before 2027-01-06 21:17Z.

## Limits
- `CHANGE_LOG.md` batch-open and batch-close rows stopped being kept after Dec 7 (3 opens and 2 closes recorded against 37 and 4 found), so this read uses the files. PM's own gap; MISTAKE below.
- The two periods use different sources, so compare direction, not exact rates.

## Next
PM drafts one plan that groups the waiting batches into the fewest safe releases after Jan 6, checks it with the owners and Langston against the KD-185 order, and brings it to Kyle before Jan 6 (PM_TASK_LIST T28).
