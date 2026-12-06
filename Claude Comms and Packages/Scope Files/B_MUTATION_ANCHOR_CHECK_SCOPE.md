# B-MUTATION-ANCHOR-CHECK — SCOPE (r1)

change-class: non_architecture

**Owner:** Infra Claude (CC-INFRA) · **Reviewer:** Langston · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 row 5h1 · **Decision:** KD-214 (`1-system-manual/pm/DECISIONS.md:238`) · **Issues:** `#1261` (second instance), sibling `#744` · **Ask:** Langston Ask 2, `1578460496141615115`
**Size, as Kyle set it:** a small item, built in row 5h's wait (item 9 reads 12-11), before row 19b starts. Kyle on KD-214: *"if it needs to be done, it needs to be done."* This scope is held deliberately small; anything that grows it goes to Langston as a proposal, not into this batch.

STEP: 1 of 11 · NEXT STEP: 2 of 11

---

## 1. What this batch is for

Infra's mutation harnesses prove a test suite can fail by breaking the code on purpose: each one finds a piece of source text (the **anchor**, or find-string), swaps in a broken version, and requires the suite to go red. When someone edits the code the anchor points at, the anchor stops matching. The harness then either refuses loudly when it is next run, or — if it only checks "the text changed" — can mutate a second, wrong occurrence. Most of these harnesses are **not run by CI**, so nobody runs them after an unrelated edit, and the break sits unseen until the next time someone needs the harness.

Measured instances:
- `#1261` first instance — `scripts/measure-gate/test-guard-result-shape.mjs` mutation *"drop the single-pipeline requirement for cap-bound"* (`:122`) no longer applies at the branch head (*"patch did not change the source"*, refusal at `:150`).
- `#1261` second instance — `B-DEPLOY-WINDOW-GUARD` fix `9d49f9ab4` (12-02) moved the line the `O-3` mutant in `comms-infra/staging/tests/drift_mutations.py` finds by exact text; re-aimed in `2ad517414` (12-04), quoted: *"P3 (7b9209458) moved the refusal test … so the old find string no longer matched and the mutant would have reported NOT APPLIED. Re-aimed at the new line."*

**The finished outcome:** a cheap check, run at the branch head, that confirms every anchor in every in-scope harness still matches **exactly once** in its target file — so an edit that breaks an anchor is caught at the push that made it, not at the next run of the harness.

## 2. Objectives (each with its verification)

| # | objective | verified by |
|---|---|---|
| **OBJ-1** | **Census.** Every mutation harness in the repo at the ref, with: target file(s), anchor form (literal find-string · line number · regex · other), introducing batch and owner, and whether CI runs it. Count = checked + UNCHECKED, every UNCHECKED one named with its reason. | The census table in the pre-audit, re-derivable from a committed command at the ref; its denominator stated. |
| **OBJ-2** | **The checker.** A read-only tool that, for each in-scope harness, extracts its anchors **structurally** (Python `ast` over the literal mutation tuples; the JS `s.replace('<find>', …)` shape parsed, not grepped) and confirms each matches **exactly once** in its target at the ref. Exits non-zero on 0 matches or on more than 1. Prints one line per anchor and a count line naming the population. | Run at the ref; output committed. |
| **OBJ-3** | **Wired at the branch head.** The checker runs on every push. **Proposal: one blocking step in the existing CI Test Suite job** (the model is the `move-ledger-check.mjs` step, already blocking). Advisory vs blocking is a Step-2 question for Langston. | The CI step present at the ref; a CI run citing it green. |
| **OBJ-4** | **Mutation-proved.** The checker fails on (a) an anchor that no longer matches, (b) an anchor that matches twice, (c) a harness it cannot parse — each injected on a copy, judged by exit code. **Positive control:** the live `#1261` measure-gate case, which must fail the checker until repaired. | The three mutants and the control, run, exit codes recorded. |
| **OBJ-5** | **Nothing skipped silently.** A harness the checker cannot parse, or whose anchors are line numbers, is listed by name as UNCHECKED with its reason — never dropped. Any **known-broken** anchor is carried on a pinned exception list citing its issue (`#1261` for the measure-gate case, whose repair waits on Kyle's slot); the list itself fails if an excepted anchor starts matching again, so a repair cannot leave a stale exception behind. | Output shows the UNCHECKED and EXCEPTED lines; a mutant that repairs the excepted anchor fails the check. |
| **OBJ-6** | **Governance.** `#1261` and `#744` updated; System Impact Map §9.16 (Crew audit tooling) gains the checker's row; plan row 5h1 closed with the report linked; the Step-10 tier ledger in full. | The Step-10 ledger. |

## 3. Out of scope (proposal to Langston, not work here)

- **Repairing** the `#1261` measure-gate anchor — that repair waits on Kyle's slot; this batch only carries it as a pinned exception.
- **Running** the harnesses in CI. Many need Helsinki, staging, `fcntl` or a live store; this batch checks their anchors, it does not run them.
- Harnesses **outside Infra's lane** (Kyle's KD-214 wording is *"Infra's … test tools"*). OBJ-1 counts them so the population is visible; whether the checker covers them is a Step-2 question — the cost of including a harness of the same shape is near zero, so the default proposal is **cover every harness of a parseable shape, and name the owner of each**.

## 4. Architectural read (1.a)

- **System Impact Map §9.16 "Crew audit tooling"** (read at `:1353`): aids under `scripts/crew-tooling/`, laptop and CI only, never on staging or in the app; *"No aid is a gate"* — **except** `move-ledger-check.mjs`, recorded there as **blocking in CI**. ⇒ This checker is a new §9.16 row. If OBJ-3 lands blocking, it is the second blocking aid, and the §9.16 *"No aid is a gate"* line needs its exception list widened in the same batch — flagged now so it is not missed.
- **System Manual §14.2 "No CI/CD Integration"** (read at `:11083`): says tests *"only run when a developer manually invokes them."* **That section is stale** — CI has run four required jobs since B56 (`CLAUDE.md` §7). This batch does not own the System Manual's testing chapter; the stale section is a **finding for Step 2** (disposition proposed there), not silent scope growth.
- **CI** (`.github/workflows/ci.yml`, read at the ref): the Test Suite job already carries many named test steps, including twelve mutation harnesses run directly (e.g. `:210` `mutate_due_storage.py`, `:251` `dt_sql_mutations.py`, `:340` `mutate_langston_lanes.py`, `:346` `mutate_alert_owner_route.py`, `:128` `scripts/db-map/tests/mutations.test.mjs`). For those twelve a broken anchor already turns CI red; the checker's added value for them is the **more-than-once** leg only.
- **Blast radius:** read-only tool + one CI step. Touches no app code, no staging, no Helsinki, no database. A blocking step's only failure mode is a red CI on a push that broke an anchor — which is the intent — or a false red from the checker itself, which OBJ-4's controls exist to rule out.

## 5. Provenance (1.b)

Corpora searched: `RUNNING_ISSUES.md` (`#1261` at `:11871`, `#744` at `:4671`), `pm/DECISIONS.md` (KD-214 `:238`), the CI workflow, `git log -S`/`--follow` on the two `#1261` harnesses.

| component | tier | introducing commit (quoted) | disposition |
|---|---|---|---|
| `comms-infra/staging/tests/drift_mutations.py` | 2 (read only) | `4659ce6eb` 2026-09-30 *"B-CREDENTIALS-PRIVATE-REPO Step-3: OBJ-1 fresh-reader round 1 — 3 blockers and the should-fixes"*; docstring `:4` *"A mutation whose text is not found is itself a problem."*; refusal `:185-188` requires `base.count(old) != 1` ⇒ already demands exactly-once **when run** | (1) still relevant and correct |
| `scripts/measure-gate/test-guard-result-shape.mjs` | 2 (read only) | `2d2947544` 2026-09-02 *"B-MEASURE-GATE Step-3: OBJ-6c r2 … Suite rewritten for the measured wire: 46/46, twelve mutation arms each failing it."*; refusal `:150` checks only *"patch did not change the source"* ⇒ catches 0 matches, **not** a second match (`String.replace` with a string pattern changes the first occurrence only) | (2) relevant; its own refusal is weaker than exactly-once — the checker covers the gap without editing it |
| `.github/workflows/ci.yml` Test Suite job | **1 (behaviour changes)** | full provenance at Step 2 (the job's history is long; the move-ledger blocking step is the precedent to quote) | (1) — one step added |
| `scripts/crew-tooling/` | 2 | B-WORKFLOW-IMPROVE (2026-11-22) per SIM §9.16 | (1) — one tool added |

`#744` (sibling) is the general class: a guard on an external contract tests for the good shape, never for absence. `#1261` is this class's instance: the harness's anchor is a contract with a file someone else edits.

## 6. Preliminary numbers — NOT RE-READ, and not decision-grade

A **filename-only** pass at `260293467` (`git ls-files` names matching mutate/mutation/test-guard, minus `.md`): **48** candidate files outside the archive; **12** of them named in `ci.yml`. ⚠️ A filename pass misses harnesses embedded in other test files (e.g. `reviewer_staging_access.py`, `test_dt_deploy_notice.py`, `dt-review_tests.sh`) and may include files that are not harnesses. **OBJ-1 produces the real census; these two numbers decide nothing.**

## 7. Five-disposition answers (scope-level)

The checker is new code (no prior component to disposition). The two `#1261` harnesses: (1) and (2) above. The stale System Manual §14.2: a Step-2 finding with a proposed disposition, not resolved here.

## 8. Step 2 questions for Langston

1. Blocking or advisory in CI? (proposal: blocking, with the pinned exception list as the safety valve)
2. Population: Infra's harnesses only, or every harness of a parseable shape? (proposal: every parseable one, owner named)
3. Line-number-anchored mutants: UNCHECKED-by-name (proposal), or a weaker check (line still exists)?
4. Python or Node for the checker? (proposal: Python with `ast` for the Python harnesses — the large majority — and a narrow JS extractor using the repo's pinned TypeScript parser for the `.mjs` shape; one entry point)
