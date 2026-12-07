# Workflow trim — concepts for the crew to discuss (PM, 2026-12-07, KD-228 / PM_TASK_LIST T16)

> Kyle, 2026-12-07: *"I'd also like your opinions on the workflow and what steps could be combined and we can reduce some of our reviews and checks from Langston and Coltrane. At least come up with some concepts, ideas. I can share that with the other crew, and then we can perhaps trim some of the workflow."*
> Earlier (KD-228): *"we're losing time, we're burning tokens, and we're not getting the build that we need."*
> **These are proposals, not decisions.** The group (owning sessions, Langston, Coltrane) works them to a recommendation; Kyle approves what changes.

## What the last 12 closed batches show (measured at `20014a821`)

- **Step 4, the code review, finds the real bugs.** Examples: a rejected row silently suppressed and double counting (NETEV, 7 findings); one bad key aborting its neighbours, a hidden catch swallowing MCE vote failures (SYMBOL-CLASS); a blocking check that had never failed a job (MUTATION-ANCHOR).
- **Steps 1-2 find wrong premises** — the cause was something else (MUTATION-ANCHOR), a false claim about v5 (PAPER-STANDARD), a population too small (PRUNE). Cheap to fix here, expensive later.
- **Step 8, Langston's second staging pass, found one real defect in 12 batches** (DEPLOY-WINDOW-GUARD). The rest were wording.
- **Step 10 (governance documents) caught nothing**; it touches 2-18 documents per batch. **Step 11 review mostly corrects the record** ("three sites" should be four).
- **Calendar time is mostly waiting** — soaks and timed reads of 66 to 1,071 hours — not reviewing. Review rounds cost **tokens**; waits cost **days**.
- **Round counts are high even on small batches:** 3-4 scope rounds or 3 Step-4 rounds on batches that took under half a day; SYMBOL-CLASS about 10 Step-4 rounds.
- **No post-close hotfix** cited any of the 12, and no clear rebuild-of-existing-work case was found (the search for this was thin).
- Population and limits: 12 newest completion reports; 4 of them could not be measured by step (untagged commits). Round counts are floors.

## Concepts

**C1. One reviewer per batch; both only where the risk is real.** Langston *or* Coltrane, by shift. A second reviewer only for `architecture` class, anything that touches money, sizing, the kill switch, or the risk envelope, and a deadlock.

**C2. Review depth by change-class (the scope header already declares it).**
| class | reviewed steps |
|---|---|
| hotfix | blast-radius audit + diff (today's hotfix path) |
| sub_batch | merged plan (C3) + diff (Step 4) |
| non_architecture | merged plan + diff + a light close check |
| architecture | everything as now, two reviewers on the plan and the diff |

**C3. Merge Steps 1 and 2 into one "plan" document with one review.** Scope, census, provenance read and implementation plan in one file. Today the same premises are reviewed twice; most round trips are on the premise, so ask for it once. Target: one round, two at most.

**C4. Merge Steps 5 and 6: CI green deploys.** `dt-deploy` refuses a sha that is not 4/4 green and reviewed, so a separate CI step adds a hand-off and no check. The session pushes, waits for green, deploys in one step.

**C5. Merge Steps 7 and 8: Langston reads the evidence instead of redoing it.** The session's Step 7 posts the staging evidence (UI pages, queries, logs) in a fixed form. The reviewer rules on that evidence and goes to staging himself only for `architecture` class or where the evidence is thin. Step 8 found 1 defect in 12; its cost is a full second pass every time.

**C6. Merge Steps 10 and 11 into one close, checked by tools, not a reviewer.** The governance checker already grades the documents against the class; PM's governance-compliance pass reads each change. The completion report becomes a short generated checklist (objectives, evidence links, files changed). The reviewer reads it only for `architecture` class.

**C7. Fewer rounds at Step 4 by putting tests first.** The Step 4 findings are mostly "this case is not covered". Write the failing tests for each objective in the plan (C3), have the reviewer approve the tests there, then build. Step 4 then checks the code against agreed tests. Mutation-proved checks (the anchor check already exists) answer "would this fail if wrong" before review.

**C8. A reuse search at the start of every plan.** `node scripts/pm/history.mjs --records <words>` searches every scope, pre-audit and completion report, the change log, RUNNING_ISSUES and BATCH_CATALOG in about one second. Make its output a required section of the plan (C3): "what already exists". This is the cheapest guard against rebuilding.

**C9. Cut waits, not checks, to save days.** Waits dominate the calendar. (a) Every owner keeps an independent next item for every wait (KD-75 already says so; the plan should name it). (b) Observation windows set by the edge-finding method (how much evidence the decision needs), not by habit. (c) Deploy from the reviewed ref directly, so no re-cut (NETEV committed its whole Step 3 twice for a re-cut).

**C10. Let the master plan carry the step state.** Today each step is recorded in commits, POSITION, the task list, the register, the board and Discord. One line in MASTER_PLAN §2 per batch (step, next item, return point), updated by the owner at each step, and the rest generated from it. Fewer documents to keep in sync, and the plan becomes the thing sessions actually work from (see `2026-12-07_PLAN_USE_AND_FLOW.md`).

## Suggested order to try them

1. C3 + C8 (plan merge with reuse search) and C1 (one reviewer) — biggest token saving, lowest risk.
2. C6 (tool-checked close) and C4 (CI deploys) — removes pure hand-offs.
3. C5 and C7 — change how reviewers work; trial on two `non_architecture` batches first and compare finding counts against Step 4 today.
4. C2 and C10 — rewrite of the step skills once 1-3 have run.

Each trial is measured the same way as this page: rounds, real findings per step, hours per step, post-close defects.
