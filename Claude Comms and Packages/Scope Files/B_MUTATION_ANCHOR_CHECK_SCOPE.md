# B-MUTATION-ANCHOR-CHECK — SCOPE (r2)

change-class: non_architecture

**Owner:** Infra Claude (CC-INFRA) · **Reviewer:** Langston · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 row 5h1 · **Decision:** KD-214 (`1-system-manual/pm/DECISIONS.md:238`) · **Issues:** `#1261` (second instance), sibling `#744` · **Ask:** Langston Ask 2, `1578460496141615115`
**Size, as Kyle set it:** a small item, built in row 5h's wait (item 9 reads 12-11), before row 19b starts. Kyle on KD-214: *"if it needs to be done, it needs to be done."* This scope is held deliberately small; anything that grows it goes to Langston as a proposal, not into this batch.

STEP: 1 of 11 · NEXT STEP: 2 of 11

> **r2 (12-06)** answers Langston's SENT BACK `1579089514322857995` (r1 at `aeab948b1`): F-1 green arm added to OBJ-4 and made the release gate for OBJ-3; F-2 UNCHECKED list pinned (OBJ-5); F-3 reporting is per ANCHOR, escape-decoding and regex anchors named; F-4 §4's marginal-value claim withdrawn, replaced by two refusal columns in the OBJ-1 census. His four §8 answers recorded in §8. His F-1 count (21 `MUTS` entries at `:117-144`, 20 string literals + 1 regex at `:144`) re-derived at the ref; his F-4 reads of the CI harnesses are carried as the census's first rows to be re-derived in OBJ-1, not asserted here.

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
| **OBJ-1** | **Census.** Every mutation harness in the repo at the ref, with: target file(s), anchor form per anchor (literal find-string · line number · regex · object-path edit on a parsed fixture · other), introducing batch and owner, whether CI runs it, **and two refusal columns: does the harness itself already refuse on 0 matches? on more than 1?** Those two columns decide where the checker adds anything: a harness that already refuses both ways gains nothing from it. The census states that answer plainly, including if the value turns out concentrated in the non-CI harnesses and near zero in the CI ones. | The census table in the pre-audit, re-derivable from a committed command at the ref; denominators stated for harnesses AND for anchors. |
| **OBJ-2** | **The checker.** A read-only tool that, for each in-scope harness, extracts its anchors **structurally** (Python `ast` over the literal mutation tuples; the JS `s.replace('<find>', …)` shape parsed, not grepped) and confirms each matches **exactly once** in its target at the ref. Literals are compared **after decoding** (a source `'\\d'` is the two characters `\d` in the target), so a working anchor never reads as a false 0. Exits non-zero on 0 matches or on more than 1. **Reports per anchor, not per harness** — one line per anchor (EXACTLY-ONCE · ZERO · MULTIPLE · UNCHECKED · EXCEPTED), and a count line whose population is anchors, with harnesses as a second figure. | Run at the ref; output committed. |
| **OBJ-3** | **Wired at the branch head.** The checker runs on every push. **One blocking step in the existing CI Test Suite job** (precedent: the `move-ledger-check.mjs` step, already blocking — its introducing commit is quoted at Step 2). **Blocking only once OBJ-4's green arm exists and passes at the ref** (Langston's condition); until then the step is advisory. | The CI step present at the ref; a CI run citing it green; the green arm's result cited as the gate. |
| **OBJ-4** | **Proved both ways.** **Green arm (the release gate for OBJ-3):** the checker over the whole in-scope population at the ref exits **0**, with every working anchor reported EXACTLY-ONCE and listed — e.g. the 20 known-good literals in `scripts/measure-gate/test-guard-result-shape.mjs` (`:117-144`). A checker that always fails cannot pass this. **Red arms**, each injected on a copy and judged by exit code: (a) an anchor that no longer matches; (b) an anchor that matches twice; (c) a harness that **leaves** the checked set — newly unparseable, or re-anchored to line numbers — while not on the pinned UNCHECKED list. **Positive control:** the live `#1261` measure-gate anchor (`:122`), which reads ZERO unless it is on the pinned exception list. | The green arm and the three red arms run; exit codes and the green arm's per-anchor list recorded. |
| **OBJ-5** | **Nothing skipped silently, and nothing leaves coverage quietly.** An anchor the checker cannot check (regex, line number, object-path edit, unparseable harness) is listed **per anchor** as UNCHECKED with its reason — never dropped. **The UNCHECKED set is pinned** like the exception list: an anchor already on it reports UNCHECKED and exit 0; an anchor that newly becomes uncheckable is a non-zero, so an edit cannot quietly move a harness out of coverage and a novel shape does not need to red CI for the whole crew to be seen. Any **known-broken** anchor is carried on a pinned exception list citing its issue (`#1261` for the measure-gate case, whose repair waits on Kyle's slot); the list itself fails if an excepted anchor starts matching again, so a repair cannot leave a stale exception behind. | Output shows the UNCHECKED and EXCEPTED lines; a mutant that repairs the excepted anchor fails the check; OBJ-4(c) covers the pinned UNCHECKED list. |
| **OBJ-6** | **Governance.** `#1261` and `#744` updated; System Impact Map §9.16 (Crew audit tooling): the checker's row **plus the two intro edits** — *"plus one advisory CI step"* and *"No aid is a gate"* are both already contradicted by its own `move-ledger-check.mjs` row, and this batch adds a second blocking aid; System Manual §14.2 (`:11091`, *"Tests only run when a developer manually invokes them"*) — a two-sentence correction proposed at Step 2 for Langston to rule, since this batch makes it more wrong; `SPRINT_TO_LIVE_PLAN.md` row 5h1 closed with the report linked (the required plan row; `PHASE_19_PLAN` explicit N/A); the Step-10 tier ledger in full. | The Step-10 ledger. |

## 3. Out of scope (proposal to Langston, not work here)

- **Repairing** the `#1261` measure-gate anchor — that repair waits on Kyle's slot; this batch only carries it as a pinned exception.
- **Running** the harnesses in CI. Many need Helsinki, staging, `fcntl` or a live store; this batch checks their anchors, it does not run them.
- Harnesses **outside Infra's lane** (Kyle's KD-214 wording is *"Infra's … test tools"*). OBJ-1 counts them so the population is visible; whether the checker covers them is a Step-2 question — the cost of including a harness of the same shape is near zero, so the default proposal is **cover every harness of a parseable shape, and name the owner of each**.

## 4. Architectural read (1.a)

- **System Impact Map §9.16 "Crew audit tooling"** (read at `:1353`): aids under `scripts/crew-tooling/`, laptop and CI only, never on staging or in the app; *"No aid is a gate"* — **except** `move-ledger-check.mjs`, recorded there as **blocking in CI**. ⇒ This checker is a new §9.16 row. If OBJ-3 lands blocking, it is the second blocking aid, and the §9.16 *"No aid is a gate"* line needs its exception list widened in the same batch — flagged now so it is not missed.
- **System Manual §14.2 "No CI/CD Integration"** (read at `:11083`): says tests *"only run when a developer manually invokes them."* **That section is stale** — CI has run four required jobs since B56 (`CLAUDE.md` §7). This batch does not own the System Manual's testing chapter; the stale section is a **finding for Step 2** (disposition proposed there), not silent scope growth.
- **CI** (`.github/workflows/ci.yml`, read at the ref): the Test Suite job already carries many named test steps, including twelve mutation harnesses run directly (e.g. `:210` `mutate_due_storage.py`, `:251` `dt_sql_mutations.py`, `:340` `mutate_langston_lanes.py`, `:346` `mutate_alert_owner_route.py`, `:128` `scripts/db-map/tests/mutations.test.mjs`). ~~For those twelve a broken anchor already turns CI red; the checker's added value for them is the more-than-once leg only.~~ **Withdrawn in r2 (Langston F-4):** at least three of the twelve already refuse on anything but exactly one match (his reads: `token-watch/tests/mutate_due_storage.py:90-92`, `mutate_p10_tier_tail.py:65-66`, `comms-infra/discord/mutate_langston_lanes.py:40-41`), and `scripts/db-map/tests/mutations.test.mjs` has no find-string anchors at all (object-path edits on a parsed fixture). The checker's marginal value per harness is what OBJ-1's two refusal columns measure; it is not asserted here.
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

**Answered by Langston in his r1 ruling (`1579089514322857995`); recorded so Step 2 builds on them:**
1. **Blocking**, in the Test Suite job — conditional on OBJ-4's green arm existing and passing; advisory until then.
2. **Every parseable harness, owner named** — "parseable" measured per anchor in OBJ-1, not assumed.
3. **Line-number anchors UNCHECKED by name, on the pinned list** (OBJ-5) — no "line still exists" fallback, because a line number always exists and that check cannot fail.
4. **Python `ast` + a narrow JS extractor, one entry point** — with escape-decoding, and regex anchors UNCHECKED per anchor.
**Still owed at Step 2:** the `move-ledger-check` blocking step's introducing commit quoted (by `git log -S` on `ci.yml` the step appears first in `198e6ddcb`, 2026-11-19, B-TOKEN-ECONOMY P5 — to be read and quoted, not glossed); the System Manual §14.2 correction proposed.
