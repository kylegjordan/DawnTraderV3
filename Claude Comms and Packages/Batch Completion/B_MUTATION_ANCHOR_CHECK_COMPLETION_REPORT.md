# CLOSED — B-MUTATION-ANCHOR-CHECK: completion report (OBJ-1 to OBJ-6 YES; two stated limits carried below)

change-class: non_architecture · **Owner:** Infra Claude (CC-INFRA) · **Reviewer:** Langston · **Issue:** `#1261` (stays OPEN for two items outside this batch, §0) · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 Infra order 5h1 · **Decision:** Kyle KD-214 (`1-system-manual/pm/DECISIONS.md:238`) · **Scope:** `Scope Files/B_MUTATION_ANCHOR_CHECK_SCOPE.md` (r3) · **Audit and plan:** `Scope Files/B_MUTATION_ANCHOR_CHECK_PRE_AUDIT.md` · **Record:** `Change Lists/B_MUTATION_ANCHOR_CHECK_CHANGE_LIST.md`

No progress report exists for this batch: it had no observation window, so this report is written fresh at Step 11 from the Change List, which captured every measurement as it was taken.

**What it is, in one paragraph.** A mutation harness proves a guard works by breaking a copy of the guarded file and checking the guard notices. It finds the spot to break by a piece of text (its anchor). When someone later edits the guarded file, the anchor can stop matching, or match twice, and the harness then quietly tests nothing or tests the wrong spot, and most harnesses are not run by CI, so nobody notices. This batch adds a check, run by CI on every push and blocking the Test Suite job, that every anchor in every listed harness still matches exactly once in its target.

---

## 0. OPEN ITEMS — stated at the top

| item | owner | placed home | closing condition | failure condition |
|---|---|---|---|---|
| **The blocking step has never failed a job.** The whole-repo step has only run at 0 findings, and no proof case drives its `--ci` error path, so this green is **not** evidence that a real finding fails Test Suite (Langston, Step 5 PROCEED `1579158576293744651`, item 4). | Infra Claude | carried as a stated limit, no work placed: the red arms are proved by the suite on synthetic inputs (§3); the first real finding on the branch exercises the path | the first push that introduces a broken anchor turns Test Suite red at the anchor step | a push with a broken anchor that leaves Test Suite green ⇒ a defect in the step, `#1261` reopened for it |
| **`requires` proves presence only, and is opt-in by wording.** Text inside a comment satisfies it (Langston's probe P5); it binds only `not_harnesses` rows whose reason says `self-asserting` — 26 of the 32 `not_harnesses` rows carry no `requires`: eight of them (rows 2, 3, 4, 8, 10, 30, 31 and 32) cite a specific line or construct in the excused file, and the eight vitest rows (11-18) rest on a file property ("its .replace builds test input") without citing a line, so how many rows "rest on a file property" depends on the predicate used. | Infra Claude | stated limit, no work placed; closing it needs a TypeScript reader and a reason vocabulary the manifest does not have (Change List §13, §13a note 3) | — | — |
| **`#1271` — four excepted arms** that no longer match: rows 37 and 42 (`token-watch/tests/mutate_p2b_fixes.py`, `mutate_sampler.py`) and row 50 (`scripts/analysis/langston-p2-rename-test.py`, two arms). | Infra Claude | rows 37, 42 → `B-TOKEN-WATCH-FOLLOWUP-MEMORY` Step 9 (`CC_INFRA_SESSION_TASK_LIST.md`, row 5h lane); row 50 → `B-LANGSTON-CONTEXT`, before the harness next runs. Both named in `RUNNING_ISSUES` `#1271` | each re-aimed anchor matches once; its excepted row then fails as stale and is removed (proof *"red EXCEPTED that no longer applies"*) | an exception that sits unaddressed is still visible on every CI run; it cannot go quiet |
| **`#1261` stays OPEN** for two items this batch did not take: the measure-gate harness's own `:150` refusal, and hook-selftest D/D2. | Kyle's slot (scope §3: any change to those harnesses waits on it) | `RUNNING_ISSUES` `#1261` addendum (Step 10, `8148dbea9`) | Kyle slots them, or rules them no-work | — |

---

## 1. SCOPE OBJECTIVES — each with its evidence

| # | objective | verdict | evidence |
|---|---|---|---|
| **OBJ-1** | Census of every mutation harness at the ref, with target, anchor form, owner, and the three refusal columns (0 / >1 / CI-run) | **YES** | pre-audit §4 (the census, Langston PROCEED); the manifest lists 48 harnesses and discovery finds 48 of 48 listed, 0 unlisted, over 10,350 tracked files at `db2de07ce` (Change List §13a note 1) |
| **OBJ-2** | The checker: structural anchor extraction, exactly-once count, decoding, line endings read per target | **YES** | `scripts/crew-tooling/mutation-anchor-check.mjs`, `mutation-anchor-extract.py`, `mutation-anchor-manifest.json`; line endings from `git check-attr eol` per target (Step-4 F-1, Change List §8); exit 0 clean, 1 findings, 2 could not run; schema `mutation-anchor-manifest/1` asserted (F-C) |
| **OBJ-3** | Wired at the branch head as a blocking Test Suite step, blocking only once the green arm passes | **YES** | two blocking steps "Mutation anchor check (blocking)" in Test Suite since `d2204525f` (P-6); CI of record `47678698300` at `b9de10976` (contains `db2de07ce`): 4/4 jobs green and both anchor steps success |
| **OBJ-4** | Proved both ways: green arm, red arms (a) zero (b) twice (c) leaves the checked set, the O-3 positive control, the CRLF case | **YES** | proofs `test-mutation-anchor-check.mjs`, **48 passed, 0 failed** at `db2de07ce`, each judged by exit code and its own message (Change List §3, §13); O-3 control base green and its 12-02 anchor restored reads ZERO; checker mutation at `:317` kills exactly the F-G deletion case (47/1); real-file control on `b-orchestrator-routes-removal.test.ts` turns the whole-repo run red |
| **OBJ-5** | Nothing skipped silently: UNCHECKED pinned per anchor; known-broken anchors on a pinned EXCEPTED list | **YES** | at `db2de07ce`: 1,294 arms = EXACTLY-ONCE 1,271 + UNCHECKED 19 (10 pins) + EXCEPTED 4 (`#1271`); an unpinned UNCHECKED arm, a stale pin and a stale exception each fail (proofs); out-of-class rows 45, 46 print their reason on every run |
| **OBJ-6** | Governance | **YES** | Step 10 commit `8148dbea9` (ledger in §2 below); System Manual §14.2 corrected at Step 3 (`ee77386aa`, `#1272`) |

---

## 2. GOVERNANCE FILES CHANGED — copied from the Step 10 tier ledger (`8148dbea9`), one row corrected

CHANGE-CLASS: non_architecture

| document | verdict | line |
|---|---|---|
| SCOPE | ✅ | written and approved at Step 1 (scope r3) |
| PRE_AUDIT | ✅ | written and cleared at Step 2 |
| COMPLETION_REPORT | ✅ | this file |
| BATCH_CATALOG | ✅ | entry at Step 10; header set CLOSED and the proof count corrected at Step 11 |
| PHASE_HISTORY | ✅ | 2026-12-06 entry, 48 test files / 1,294 spots |
| SPRINT_TO_LIVE_PLAN row 5h1 | ✅ | closed with this report's link at Step 11 |
| PHASE_19_PLAN | N/A | no row there |
| SYSTEM_MANUAL | ✅ | **corrected from the Step 10 ledger, which said N/A:** §14.2 "CI Integration" was rewritten at Step 3 (`ee77386aa`, `#1272`) — it had said tests run only when a developer invokes them |
| SYSTEM_IMPACT_MAP | ✅ | §9.16: blocking wording, requires/F-G, schema exit 2, limits, blast radius |
| CHANGES_AND_FIXES | ✅ | FIX-2026-12-06-A appended |
| RUNNING_ISSUES | ✅ | #1261 addendum (stays OPEN: measure-gate :150, hook-selftest D/D2), #744 cross-reference; #1271 opened, #1272 closed (Step 3) |
| POST_AUDIT_ROADMAP | N/A | no phase change |
| DELETED_COMPONENTS_LOG | N/A | only lanes built inside this batch were retired |
| ADJUSTMENT_FRAMEWORK | N/A | no trading parameter |
| AUTHORITY_BASELINE | N/A | no constitution change |
| STORAGE_POLICY | N/A | no retention change |
| MULTI_ASSET / ASSET_CLASS_ONBOARDING | N/A | no asset-class change |
| shared MEMORY.md | N/A | the blocking step explains itself when it fires; file is 6 B under cap |
| own MEMORY_CC_INFRA.md | ✅ | position block, updated at each step boundary |
| Langston MEMORY | ✅ | via `langston-memory-write`: two closed lines out, one 5h1 line in (143,903 → 143,836 B) |
| T1 own session task list (`CC_INFRA_SESSION_TASK_LIST.md`) | ✅ | row 5 CLOSED at Step 11 (the `T1` marker added after the checker's `gov-ledgerrow` alert `fc4fea5b`: the row is graded only when its first cell starts with `T1`) |
| other three task lists | N/A | not mine |
| Observation column | N/A | no observation window |
| BUILD_METHOD_PLAYBOOK | N/A | descriptive, no new method |
| LANGSTON_ARCHITECTURE | N/A | reviewer build unchanged |
| CLAUDE.md / CONDUCT.md / RULE_HISTORY | N/A | no rule changed |
| MISTAKE_PATTERNS | N/A | the commit trailers are the record; the weekly pass harvests them (:34) |
| GOVERNANCE_EXCEPTIONS | ✅ | the declared-open row (opened 13:40Z) is retired in place to `open-retired` after Langston's Step-11 confirm, pushed before its nag alert is resolved |
| ALERT_HANDLING / DELIVERY_BOARD / FEATURE_WATCH | N/A | none changed |
| Change List | ✅ | §0–§13a, every review fold |
| B-CREW-ACCESS-HARDEN Step 3 change list | ✅ | keyholder line-endings cross-batch note |

**PREVIOUSLY STATED (Step 10 ledger, `8148dbea9`): SYSTEM_MANUAL N/A. NOW: ✅. REASON:** the System Manual was updated at Step 3 (`ee77386aa`, §14.2, `#1272`); the Step 10 ledger judged only Step 10's own edits.

---

## 3. CI — run IDs and per-job status

| run | at | what it proves |
|---|---|---|
| `47664497790` | the P-6/P-7 head | Step 5, confirmed by Langston `1579158576293744651`: 4/4 jobs green, anchor steps success, first blocking run |
| `47678698300` | `b9de10976` (contains `db2de07ce`) | **CI of record:** TypeScript Check, Test Suite, Build, Docker Build all success; both "Mutation anchor check (blocking)" steps success |
| *(Step 10 / Step 11 runs)* | `8148dbea9` and this commit | listed in the Step 11 post; docs and one comment only, no behaviour change |

---

## 4. NEW FINDINGS

- **`#1271` OPEN** — the checker's first run found four arms in Infra's own harnesses that no longer match their targets (§0 row 3 for owners and homes). Disposition (2), added to existing batches.
- **`#1272` CLOSED** — the System Manual's testing chapter said there was no CI, true until Batch 40 (`02e18f208`, 2026-03-30) and stale since. Disposition (1), folded at Step 3.
- **`#1261` instance 1 reclassified.** The measure-gate harness failure was not anchor drift: the anchor matches once in the stored file, and fails only in a Windows checkout that converts line endings (scope §1a). Bug-taxonomy outcome (2)/(3); the harness itself is untouched, and its own robustness waits on Kyle's slot (§0 row 4).

---

## 5. HONEST RESIDUAL — what this batch did not establish

- The checker proves each anchor matches **exactly once**; it does not prove the mutant is killed. A harness can still mutate the right line and assert nothing.
- A harness that matches none of the discovery patterns (string literal, `once(` call, or a bare identifier as `.replace(`'s first argument) is found only by adding it to the manifest; the blind spot is printed with every result.
- The 19 UNCHECKED arms (regexes, run-time-built anchors, helper-built mutations) are pinned, not counted; they can drift unseen.
- The line ending is read from the target's git attribute, not from how each harness opens the file. A text-mode Python read of a crlf target could apply an anchor the checker reports as ZERO — a false red, never a false green. Only one crlf target exists today, and its harness reads binary.
- Glob rows in `not_harnesses` are never checked for staleness; only exact paths are.
- Proofs ran under the CI runner's Python and Node only.
- The four `excepted` arms carry free-text homes the checker never validates; they clear only by going stale and failing.
- The two stated limits at §0 (the unexercised `--ci` failure path; `requires` presence-only and opt-in).

---

## 6. LINEAGE

Scope r3 PROCEED (`1579093027790655623` → PROCEED) · pre-audit PROCEED (`1579097927937167493` conditions folded) · Step 3 `ee77386aa` · Step 4 CHANGES-NEEDED `1579126729166032977` → PROCEED `1579144116846071824`, P-6 + P-7 at `d2204525f` · Step 5 `47664497790` confirmed `1579158576293744651` · Step 8 F-A + F-C `1579161135335342141`, folded `83085305b`, PROCEED `1579181027576914108` (added F-G) · F-G `db2de07ce`, PROCEED `1579194308358185073` · CI of record `47678698300` · Step 10 `8148dbea9`.

No staging deploy: the batch changes crew tooling and CI only, nothing the app runs (Steps 6–7 were the CI run and the whole-repo run at the ref; Langston re-derived both at Step 8).
