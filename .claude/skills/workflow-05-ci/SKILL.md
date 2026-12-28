---
name: workflow-05-ci
description: STEP 5 ONLY of the DawnTrader batch workflow - GitHub Push and CI. Use when confirming all seven GitHub Actions jobs are green on the branch head - TypeScript Check, Test Suite, Build, Docker Build and the three mutation-test jobs. NOT for deploying to staging, NOT for any verification of behaviour.
---

# STEP 5 — GITHUB PUSH + CI

**Ends when:** all seven jobs are green, **verified per-job**.

## THE SEVEN JOBS
**TypeScript Check (baseline gate) · Test Suite · Build · Docker Build · Mutation tests (dt-sql) · Mutation tests (birth cap) · Mutation tests (Token Watch P10).**
*(Seven since `B-CI-SPLIT-SLOW-TESTS` moved the slowest suites out of Test Suite into their own jobs, KD-257: two at the cut-over, the Token Watch P10 suite and its mutants at P-10. `scripts/crew-tooling/chores/ci-wait.sh` holds the one list — its `REQ` — and grades a run against it; a run from before the split has four jobs, one from before P-10 six, and both exit 5.)*

## DO
Push the reviewed commit to GitHub (`migration/aws-supabase`), then read CI at that head:
```
gh run list --branch migration/aws-supabase --limit 15 --json databaseId,headSha,status,conclusion,createdAt
git merge-base --is-ancestor <your-sha> <run-headSha> && echo contains   # pick the run whose head CONTAINS your commit
gh run view <run-id> --json jobs          # empty jobs = a pending run that never started
gh run watch <run-id> --exit-status       # only a run that has STARTED
```
⛔ **NOT `--limit 1` (KD-156, 2026-12-02).** CI keeps one running run plus one pending run, and a newer push cancels only the pending one. So the newest run by creation is often the PENDING one that will be cancelled without starting, while the run that will produce the 7/7 is an older one. **Gate on the run whose head sha contains your commit and whose jobs exist.** A sha is not promised its own run; a later run whose head contains it counts.
⛔ **VERIFY PER-JOB, NOT THE RUN-LEVEL `conclusion`.** A cancelled job has read as not-green at the run level before. Pull `jobs[].conclusion` and check all seven.
⛔ **NEVER PUSH ON TOP OF RED CI.**
**The completion report must cite the run ID and its green status.**

## THE BASELINE GATE
Errors **vanishing** from files your push did **not** touch is the signature of **tsc not seeing the code** — a partial parse failure, an excluded directory, a moved file — **not of a fix**. That exact misreading put a broken parse on staging.
**The discriminator:** if other errors in that file are still reported, tsc IS reading it and the drop is genuine. **Check before regenerating**, and if the cause is another session's work, **it is theirs to acknowledge, not yours** — the acknowledgement IS the explanation.

## ⛔ A GATE THAT REFUSES IS NOT AUTOMATICALLY RIGHT — AND YOU STILL DO NOT ROUTE AROUND IT
**Measured 2026-08-21:** the push guard refused every push with *the tsc baseline comparator is missing* while that file was present **both locally and at origin**. It resolved the path relative to its own working directory, so a hook process started elsewhere could never find it. **A fail-closed gate refusing on a FALSE absence is the exact error the gate exists to prevent, aimed at itself.**
**SO, IN ORDER:** (1) **verify the refusal is real** — go and look for the thing it says is missing, at the path AND at the ref; (2) if the gate is wrong, **FIX THE GATE**, and say so; (3) **never work around it, never disable it, never re-run until it happens to pass.**
⚠️ **A gate that blocks correct work teaches people to route around gates — and that is how a real regression eventually gets waved through.**


## ☑ THE DELIVERY BOARD — MOVE THE CARD WHEN THE WORK MOVES
Move the card to **`CI + Deploy`**. While CI runs, **Blocked on = External**.
★ **The board rules every step shares — Langston sets `Review`, the session moves the card, nothing automates it, and the card holds status, owner, order and the description only — are in `1-system-manual/WORKFLOW_SHARED_CONTRACT.md` §2 (`WI-B1`).** Board: https://github.com/users/kylegjordan/projects/1 · full protocol: `1-system-manual/DELIVERY_BOARD_PROTOCOL.md`.

---

## THE ORIGINAL RULES-FILE TEXT — ARCHIVED (`WI-A05`)
The word-for-word `CLAUDE.md` §2 text for this step is archived, unchanged, at `1-system-manual/_archive/WORKFLOW_SKILL_ORIGINAL_TEXT.md` (`WI-A05`; B-WORKFLOW-IMPROVE Q10, 2026-11-20). **Every rule in it is carried by the summary above;** the archive keeps the origin cases, dates and issue numbers. Read it when a rule's history matters.
