# B-INVENTORY-SCRIPT-ROOT-REDIRECT — SCOPE (r0.1)

change-class: non_architecture

- **Sprint row:** `SPRINT_TO_LIVE_PLAN.md` §4 row 1c (Wave 0), owner CC-A (OLD Claude). Order: `MASTER_PLAN.md` item 2a (1b, then 1c, 1d, 1e; offline while the deploy hold lasts).
- **Issue:** `#1119` (Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 3, 2026-09-30). Row 1a `B-PRUNE-REASON-AUDIT` (`#1114`) added a header-note item and a System Impact Map item to this row on 2026-12-06.
- **r0.1 (2026-12-27):** PM's Step-1 check (Discord 1586790218399490162) folded: all four introducing commits quoted, the search scope stated per file, an already-exists line, the completion reports named (§2); PM's Q3 answer folded (Discord 1586790038170239060, §4).
- **No app code, no deploy, no restart.** Crew tooling and governance files only. All refs below are `origin/migration/aws-supabase` at `c825d6164a6fd94f7531d893bacb0f9d04499804` unless stated.

---

## 0. WHAT THE ROW ASKS, AND THE ONE FACT THAT CHANGES IT

**The row (verbatim intent):** every repo-tracked script in `scripts/inventory/` takes its repo root from the environment and fails closed when unset. Eight scripts hard-code a path into NEW Claude's clone. Two of them WRITE governed files (`draft.py` → `PRE_LIVE_INVENTORY_DRAFT.md`, `render.py` → `PRE_LIVE_INVENTORY_WORKING.md`) and five read from it. `kyle_decisions.json` moves to a governed home (`#1119`). Row 1a added prune-rule header notes in `issues_deep.py`, `bucket_rules.py` and `draft.py`, and a System Impact Map entry for `scripts/inventory/`.

**Langston's ruling it rests on (2026-09-30, `B_PLAN_CURRENCY_CHECK_SCOPE.md:203`, §10f Q34):** a REDIRECT, not a deletion.

**THE FACT THAT POSTDATES THAT RULING (measured here, at the ref):** on **2026-10-10** both documents the two writers produce were marked **FROZEN SNAPSHOTS** (`3d35285e2`, CC-C, citing Langston's fix-follows-pointer; banner line 3 of each file): *"FROZEN SNAPSHOT of the 2026-09-23 pre-live inventory — NOT A PLAN, DO NOT WORK FROM IT."* And the draft has been **edited by hand four times since the scripts last ran** (last script run `011ff77fa`, 2026-09-23; hand edits `908495dfb`, `3d35285e2`, `598645d17`, `3a0608252`). So a correct run of `draft.py` or `render.py`, with the repo root set right, would **overwrite a frozen document and drop those edits**. That is the exact hazard Langston ruled on for the four generators deleted by row 1 (*"DELETE, don't de-fang … a deleted script cannot be re-armed by restoring a line"*, Q4; `DELETED_COMPONENTS_LOG.md:1163`). A fail-closed root removes the *wrong-clone* write; it does not remove the *right-clone overwrite of a frozen file*.

**Second fact:** the intermediate files the chain reads (`items_v2.json`, `inventory_raw.json`, `inventory_clustered.json`, `plan_tables.json`, `issues_deep.json`, and the scratch `items_v3.json` / `decisions.json` / `manual_extra.json`) are NOT in the scratchpad folder the scripts name (`C:\Users\kyleg\AppData\Local\Temp\claude\C--DawnTraderV3-new\0fe1c46a-…\scratchpad`): listed 2026-12-27, it holds 18 entries, none of them. The scripts look for their inputs only there, so the chain cannot be re-run as written.

**`NOT RE-READ`:** the two facts above are the basis of Q1 and were not routed to a fresh reader; Langston is the second pass. Re-derive: `git log -- "Claude Comms and Packages/Scope Files/PRE_LIVE_INVENTORY_DRAFT.md"` and `sed -n 3p` of each document at the ref; `ls` of the named scratchpad folder.

⇒ **Q1 to Langston, the scope's fork:** redirect (his 09-30 ruling) or delete (the 10-10 freeze plus his Q4 reasoning). My recommendation is **delete the generator chain**; §3 gives both branches so the ruling, not this draft, chooses.

---

## 1. ARCHITECTURAL READ (1.a)

- **System Impact Map:** no entry for `scripts/inventory/` as a component (2 lines name the folder, both in the batch-id grammar section added by row 1b at `:1345-1346`, about `batch_ids.py` and its test). Row 1a's addition to this row is that missing entry. **That silence is the governance gap the row already names.**
- **System Manual:** 0 lines name `scripts/inventory`, `PRE_LIVE_INVENTORY` or `kyle_decisions` (control: the same search returns 4 lines for "governance checker|dt-deploy"). Crew tooling, no trading behaviour: System Manual scope does not apply.
- **What runs these scripts:** nothing automatic was found for the four deleted siblings on 2026-09-30 (`DELETED_COMPONENTS_LOG.md:1170`, each search with a known positive). **Not yet re-run for these scripts: Step 2 owes the same entry-point census with controls.**
- **Code outside the folder that uses it:** `.github/workflows/ci.yml:348` runs `batch_ids.test.mjs`. `docs/database-map/manifest.json` and `population.json` list each script as a file (static inventory, regenerated weekly). No other code imports or calls anything in the folder (`comms-infra/discord/alert_lane.py:539` matches the word `batch_ids` as a local variable, not an import; git grep over `*.py *.mjs *.ts *.yml *.json *.sh`, excluding the folder's own data and the Comms folder; control: it finds the CI line).

## 2. PROVENANCE READ (1.b)

**Corpora searched, and how:**
- **`history.mjs` on all fourteen files in scope** (the twelve scripts, `batch_ids.py`, `kyle_decisions.json`), `--ref origin/migration/aws-supabase` at `0cf0d321b`. Every pre-December commit is unattributed (the inventory commits carry no batch id); the only attributed batch on any of them is `B-BATCH-ID-ALIAS-GRAMMAR` (`3011cddbe`, `d821d7f74`: the batch-id import, row 1b). Ledger rows it lists: `#1114`, `#1119`, `#1122`, and `DELETED_COMPONENTS_LOG.md:1161`, `:1469`.
- **Former filenames: none exist.** `git log -M --diff-filter=R -- scripts/inventory` at the ref returns 0 lines; the same command over the whole history returns renames (control: `R100 scripts/analysis/paper_standard/c2/c2_v6_reconstruction.sql → …/balance_proof/…`), so the instrument can see a rename and these paths have none.
- **`git log --diff-filter=A` per file** for the introducing commits (below), and `git grep` for `scripts/inventory`, `kyle_decisions` and `PRE_LIVE_INVENTORY` over `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, `pm/DECISIONS.md` (0 entries) and every file under `Batch Completion/`.
- **Completion reports that cite the folder** (by path, at the ref): `B_GOV_REPORTING_COMPLETION_REPORT.md:101` (the UNCONFIRMED prune reasons were inferred from a word match at `issues_deep.py:17`, `:40`; homed to row 1); `B_PRUNE_REASON_AUDIT_COMPLETION_REPORT.md:21`, `:76` (row 1a's header-note and System Impact Map items ride row 1c; closing condition: row 1c's completion report lists them); `B_ARCHIVE_RETENTION_SIZING_COMPLETION_REPORT.md:7` (cites `kyle_decisions.json` as Kyle's record). The other hits under `Batch Completion/` are row 1b's evidence files and a pin list, which name the paths without ruling on them.

**Introducing commits, quoted** (four commits brought in the fourteen files):
- `e477dbaa4163b317a280f9f189a30154ce0d9b78` (2026-09-23) added `plan_tables.py`, `inventory.py`, `cluster.py`, `render.py`:
> *"Kyle 2026-09-23: compile a complete, deduped list of everything left in Phase 19 and planned for Phases 25, 16, 20 and 21 … then categorise each item: must be done before live, extremely helpful before live, or wait until after live. … This commit is the first, mechanical stage only … The extraction scripts are committed under scripts/inventory/ so the list can be regenerated at the …"*
- `0f6f445f375fa323eab292fd70850f784eb0bb33` (2026-09-23) added `issues_deep.py`, `unify.py`, `bucket_rules.py`, `decide.py`, `draft.py`, `sheet.py` (and `decisions.json`, `items_v3.json`):
> *"Pre-live inventory: first categorised draft, every item bucketed, for Langston's review … Every REVIEW item was read and decided by hand (decisions.json, 417 entries with a one-line reason and a verify flag)."*
- `10df5589efaf8e7f0180bc858784f24f5cb3a762` (2026-09-23) added `status_pass.py`:
> *"scripts/inventory/status_pass.py: every PHASE_19_PLAN table row carrying CLOSED/ABSORBED/WITHDRAWN (121) mapped to open draft items by row id OR batch name, all phases (19 hits)."*
- `3aaf8c70d1dbedfbe003d65b5b1cf3799d1a07e8` (2026-09-23) added `dup_sweep.py` (and `manual_extra.json`, `manual_keys.json`):
> *"The plan's queue table is split by a formatting break at 2.4g; the extractor never read the second half … dup_sweep.py lists every plan table row whose batch appears nowhere in the inventory; 31 live rows added (manual_extra.json)"*
- `5106aa9a97ff3c319c07eb67a1c2c84cc914684e` (2026-09-28) added `kyle_decisions.json`:
> *"Kyle walked all 13 decisions on 2026-09-28 (record: scripts/inventory/kyle_decisions.json)"*
- `batch_ids.py` came in with row 1b (`3011cddbe`); its intent is recorded in that batch's scope.

**Does it already exist?** *Branch A (delete):* N/A, nothing is built. *Branch B (redirect):* no shared Python helper takes a repo root from the environment. One script reads `DT_REPO` (`status_pass.py:17`, with the fallback this batch removes). The pattern that exists repo-wide derives the root from the script's own location: `REPO_ROOT = resolve(SCRIPT_DIR, '..', '..')` in `scripts/governance-checker/checker.mjs:23` and `census.mjs:34`, a local `repo_root()` in `scripts/analysis/test-drift-runtime-predicate.py:151`, and `batch_ids.py`, which finds its alias file from `__file__`. ⇒ **If Q1 rules redirect, I would propose a root derived from the script's own location, not an environment variable**: it cannot point at another clone by construction, and a run with nothing set does the right thing. Langston's 09-30 wording was "from the environment"; this is a proposed amendment for him to rule on, not a silent change.

**Original intent:** a one-time, regenerable extraction for Kyle's 2026-09-23 pre-live inventory; its outputs fed the sprint plan. **Current state:** that purpose is finished. The sprint plan is hand-maintained (Langston 2026-09-29) and is the only live plan; both inventory outputs are frozen (2026-10-10); `PRE_LIVE_SPRINT.md:21` says *"DO NOT RE-RUN `scripts/inventory/`"*.

**Per component, Tier 1 (behaviour changes) and disposition (one of the five):**

| component | what it does at the ref | disposition proposed |
|---|---|---|
| `plan_tables.py` | reads `PHASE_19_PLAN.md` from NEW's clone (`:6`), writes `plan_tables.json` to NEW's scratchpad (`:35`) | (5) disconnected, delete |
| `inventory.py` | reads governance docs from NEW's clone (`:7`) + `plan_tables.json`, writes `inventory_raw.json` (`:151`) | (5) delete |
| `cluster.py` | `inventory_raw.json` → `inventory_clustered.json` (scratch) | (5) delete |
| `render.py` | `inventory_clustered.json` → **writes `PRE_LIVE_INVENTORY_WORKING.md` in NEW's clone** (`:5`, `:67`) | (5) delete — its output is frozen |
| `issues_deep.py` | reads `RUNNING_ISSUES.md` from NEW's clone (`:11`), writes `issues_deep.json` | (5) delete |
| `unify.py` | governance docs + `plan_tables.json` + `issues_deep.json` → `items_v2.json` | (5) delete |
| `bucket_rules.py` | `items_v2.json` → `items_v3.json` (scratch) | (5) delete |
| `decide.py` | merges a decisions file into scratch `decisions.json` | (5) delete |
| `draft.py` | scratch `items_v3.json` + `decisions.json` + `manual_extra.json` → **writes `PRE_LIVE_INVENTORY_DRAFT.md` in NEW's clone** (`:5`, `:308`) | (5) delete — its output is frozen and hand-edited since |
| `sheet.py` | reads scratch `items_v3.json`, writes nothing | (5) delete |
| `status_pass.py` | reads the folder's own `items_v3.json`, `manual_extra.json`, `decisions.json`; repo root from `DT_REPO`, **falling back to NEW's clone** (`:17`) | (5) delete (a status pass over a frozen list) |
| `dup_sweep.py` | reads the folder's own data; `REPO` hard-coded to NEW's clone (`:10`) | (5) delete |
| `batch_ids.py` + `batch_ids.test.mjs` + the CI step | the Python copy of the checker's batch-id grammar, pinned by row 1b; its only importers are five of the scripts above | **Q2 — held until row 1b's Step 11 review of the grammar copies outside `scripts/inventory/`.** If that review gives it a consumer, (1) keep; if not, (5) delete with its CI step, because a pinned copy with no reader is one more copy to drift. |
| `kyle_decisions.json` | Kyle's 2026-09-28/29 decisions register (22 keys; last commit `015adfe7b`); cited by the `B_ARCHIVE_RETENTION_SIZING` completion report, `RUNNING_ISSUES` #698 and #1079, the `B_SIZING_DEC_RESTORE` scope and `PRE_LIVE_SPRINT.md:21` | (2) keep, move to a governed home — **Q3** |
| `items_v3.json`, `decisions.json`, `manual_extra.json`, `manual_keys.json` | the frozen list's data, read only by the scripts above | (5) if the chain goes: archive with the chain, or keep as provenance next to `clusters.py` — **Q4** |
| `clusters.py`, `sort_sheet.json` | data kept by Langston's Q23 as provenance (no reader since 2026-09-30) | (1) unchanged, unless Q4 moves the folder's data together |

**If Q1 rules REDIRECT instead,** the dispositions above become (2) for every script, with the §3 branch-B objective.

## 3. OBJECTIVES

**OBJ-1 — no script in `scripts/inventory/` can write into another session's clone or into a frozen document.**
- *Branch A (delete, recommended):* the twelve scripts in §2 are deleted under rule 18, archived to `1-system-manual/_archive/deleted-code/` with the `.removed` suffix, and logged in `DELETED_COMPONENTS_LOG.md` with the entry-point census (Step 2) and the state-write census: each script's written files and their surviving readers.
- *Branch B (redirect):* every kept script takes its repo root AND its work folder from the environment, refuses to run when either is unset, refuses any write outside the work folder, and refuses to overwrite a file whose first lines carry the FROZEN banner.
- **PROOF:** (A) `git ls-files scripts/inventory/*.py` at the close commit lists only what §2 keeps, and a repo-wide search at the ref finds no surviving importer or caller (control: the same search finds a kept file's known reference, e.g. the CI line). (B) for each kept script, a run with the variables unset exits non-zero having written nothing; a run aimed at a frozen file exits non-zero and leaves its hash unchanged; each refusal is mutation-proved (remove the guard, the run writes). **FAIL:** any script still names `C:\DawnTraderV3-new` or the `0fe1c46a…` scratchpad (search at the ref, control: the search finds today's hits before the change).

**OBJ-2 — `kyle_decisions.json` moves to `1-system-manual/pm/decisions/kyle_decisions.json` (Q3, PM), with every live citation updated in the same commit, and one `pm/INDEX.md` line naming it a closed record with `DECISIONS.md` as the live ledger.**
- **PROOF:** the file exists at the new path with a blob identical to `scripts/inventory/kyle_decisions.json` at `c825d6164`; a search for the old path finds only history records (the deleted-components log, frozen snapshots, closed reports), each listed in the commit message. **FAIL:** a live document still cites the old path.

**OBJ-3 — the prune-rule header notes (row 1a's addition).**
- *Branch A:* discharged by deletion — the three files that would carry the note no longer exist. Recorded as such on `#1114`, **only on Langston's ruling (Q5)**, since he approved the addition.
- *Branch B:* the note is added to `issues_deep.py`, `bucket_rules.py` and `draft.py` as row 1a worded it.
- **PROOF:** (A) Langston's ruling cited on `#1114`; (B) the three header lines quoted at the ref.

**OBJ-4 — the folder gets a System Impact Map entry** stating what remains, what each remaining file is for, what was removed and where it is logged, that the two inventory documents are frozen with no code writer, and the new home of the decisions register.
- **PROOF:** the entry quoted at the ref; each file it names exists (or is named as removed) at the same ref.

**OBJ-5 — the pointers that describe the scripts tell the truth.** `PRE_LIVE_SPRINT.md:21` (its sentence naming row 1c), the `#1119` entry, and the sprint plan row 1c status. The two frozen snapshots are NOT edited beyond a one-line pointer if Langston asks for one (they are frozen).
- **PROOF:** each line quoted at the ref.

**OBJ-6 — the database map stops listing deleted scripts** at its next weekly regeneration (Branch A only). Not forced by hand: the map is generated.
- **PROOF:** the first regeneration after the close commit, read for the folder. This is an observation that falls after the close; it is carried as an open-at-close item on `#1119`, owner CC-A, cleared by that regeneration.

## 4. QUESTIONS FOR LANGSTON

- **Q1** — Redirect (your 2026-09-30 Q34) or delete (the 2026-10-10 freeze, and your Q4 reasoning on the sibling generators)? I recommend delete: a correct redirect still lets a right-clone run overwrite a frozen, hand-edited document, and the chain's inputs no longer exist.
- **Q2** — `batch_ids.py`, its test and its CI step: hold the call until row 1b's Step 11 review of the outside grammar copies, as proposed?
- **Q3 — SETTLED by PM (Discord 1586790038170239060):** `1-system-manual/pm/decisions/kyle_decisions.json`, the folder that already holds single decision papers, on two terms: (1) the content stays byte-identical, a dated record of Kyle's 2026-09-28/29 answers from before the KD numbers started; (2) one line in `1-system-manual/pm/INDEX.md` says what it is and that `DECISIONS.md` is the live ledger, so nobody adds to the old file. OBJ-2 carries both terms.
- **Q1 addendum** — if redirect: a root derived from the script's own location rather than an environment variable (§2, "Does it already exist?")?
- **Q4** — The frozen data files: archive them with the chain, or keep them in place as provenance beside `clusters.py` and `sort_sheet.json`?
- **Q5** — Under Branch A, may OBJ-3 be recorded as discharged by deletion?

## 5. OWNERSHIP AND COORDINATION

- The two inventory documents belong to `PHASE_19_PLAN` row 3n.x (owner CC-B, frozen by CC-C). This batch does not edit them. I will call the folder in the channel before Step 3 ("I've got `scripts/inventory/`").
- `kyle_decisions.json` was written by NEW Claude; the move keeps its content byte-identical.
- No new batch or plan row: every item is already in row 1c or `#1119`.

## 6. RISKS

- **Deleting a script someone still runs by hand.** The Step-2 census reads the session transcripts index and the scheduled-task lists for invocations since 2026-10-10; a hit moves that script to Branch B.
- **A citation to the old register path is missed.** The OBJ-2 search runs at the close ref, over the whole repo, with the old path as the pattern and a control.
- **Row 1b's review gives `batch_ids.py` a new consumer later.** Q2 holds that call, so nothing is cut early.
