# B-INVENTORY-SCRIPT-ROOT-REDIRECT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

- **Batch:** B-INVENTORY-SCRIPT-ROOT-REDIRECT · sprint row 1c · `#1119` · owner CC-A (OLD Claude) · `change-class: non_architecture` (scope header, unchanged).
- **Step:** 2 of 11. Scope r3 at `6af3011b5` — Langston confirmed it and sent it to Step 2 (Discord `1586802000132309024`) with two carries; both are folded below (§0 items 4 and 5).
- **Audit ref:** every `path:line` in this document is read at `origin/migration/aws-supabase` = **`6af3011b5e5183bf80718bb010897d10dbd5961d`** unless stated otherwise. The scope's census was taken at `e7185b7d6`. Between the two refs, 11 files changed. None is in `scripts/inventory/`, and none is `ci.yml`, `SYSTEM_IMPACT_MAP.md`, `batch-id-aliases.json`, `RUNNING_ISSUES.md` or `PHASE_19_PLAN.md`. `GOVERNANCE_EXCEPTIONS.md` did change: it gained two lines, which is Langston's carry 2.
- **No app code, no deploy, no restart.** The batch touches crew tooling and governance files only. Step 6 has no app deploy, and Step 7 has no staging UI surface (§6).

---

## 0. PREVIOUSLY STATED vs NOW

1. **PREVIOUSLY STATED (scope r0/r1):** "the twelve scripts". **NOW:** at the ref, the folder holds **21 files, 14 of them `.py`**. Thirteen `.py` files are deleted: the twelve generator scripts plus `clusters.py`, which is a data module. The end state is `batch_ids.py` and `batch_ids.test.mjs`. **REASON:** Langston's r2 correction 1, folded into r3, and re-read here with `git ls-tree` at the ref.
2. **PREVIOUSLY STATED (scope r1/r2):** corpus arm `:45-63`, `1c` block `:65-72`. **NOW:** **`:45-64`** and **`:66-72`**; `:65` is blank and stays. **REASON:** Langston's r2 correction 3. The new ranges were re-read at the ref (§2.1).
3. **PREVIOUSLY STATED (scope r1):** OBJ-4 corrects `SYSTEM_IMPACT_MAP.md:1345` and `:1346`, and on `:1346` "the pin's description loses the import arm". **NOW:** `:1346` at the ref carries **no import arm**; it names only the fixtures arm and the corpus arm. So `:1346` gets a one-clause history note rather than a removal, and `:1345` takes the real correction (§2.3). **REASON:** both lines were read in full at the ref.
4. **PREVIOUSLY STATED (scope r3, OBJ-2):** three bare-filename citers of `kyle_decisions.json`. **NOW:** the census at the ref finds **every** citer and classifies each one (§2.2). There are **five live bare-name citers**, **one live path citer**, and the rest are history records. **REASON:** Langston's carry 1. OBJ-2's FAIL test now grades against this enumerated set and its stated history carve-out, not against a list of three.
5. **PREVIOUSLY STATED (scope r3):** `GOVERNANCE_EXCEPTIONS.md:112`. **NOW:** **`:114`** at the ref. Its text is quoted beside the number in §2.2. **REASON:** Langston's carry 2. The file gained two lines after `e7185b7d6`.
6. **PREVIOUSLY STATED (scope r3):** the C-6 rule is at `RUNNING_ISSUES.md:10816`. **NOW:** still **`:10816`** at this ref. No change.
7. **NEW NUMBER (none stated before):** `batch_ids.test.mjs` reports **162 passed** at the ref. With the `1c` block removed and **only `batch_ids.py` and the test present**, it reports **151 passed, 0 failed**: exactly the 11 removed checks fewer (§2.1).

---

## 1. THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what it answered |
|---|---|---|---|
| 1 | Code at the ref | **yes**. All 21 files were listed; `batch_ids.test.mjs` was read whole (`:1-95`); the write sites of all twelve scripts were read in r2 (scope §1a, state-write census) | what the scripts write and who reads it; what the kept test checks |
| 2 | Runtime logs / database | **N/A**: no app path. The scripts are hand-run Python on the laptop. "Runtime" here means the entry-point census (scope §1a, re-run at r3 with all thirteen names): Task Scheduler, app task files, settings, hooks/skills, staging and Helsinki cron and units, Langston's files, transcripts. Every one returned zero, with each control firing | nothing starts them; their last runs were 2026-09-22 to 09-28, all before the 2026-10-10 freeze |
| 3 | `SYSTEM_IMPACT_MAP.md` | **yes**. `scripts/inventory` appears only at `:1345` and `:1346` (section "The governance checker's batch-id grammar and alias file", heading `:1339`) | the Python copy's consumer line names `unify.py`; no SIM entry for the folder exists (OBJ-4) |
| 4 | `SYSTEM_MANUAL.md` | **yes**. Zero mentions of `scripts/inventory` at the ref | silent, and correctly so: these are crew tooling, not architecture, strategy, filters or maths. Its silence is **not** a governance gap. N/A is judged, under the non_architecture class |
| 5 | Ledger + batch reports | **yes**. `#1119` (`RUNNING_ISSUES.md:10839`), `#1114` (`:10811`, the C-6 rule `:10816`), `DELETED_COMPONENTS_LOG.md:1161-1185` (the B-PLAN-CURRENCY-CHECK entry that left these files "LEFT, NAMED"), `:1480` (B-STATUS-BOARD left `draft.py`, `decisions.json`, `manual_extra.json` intentionally: a different sense of "status board"), and `BATCH_CATALOG` | no prior decision keeps the scripts; the 09-30 entry deferred them to this row; Langston's r1/r2 rulings Q1-Q5 decide them |
| 6 | `bridge/canonical/` | **not consulted: out of era**. Every file in scope was introduced between 2026-09-22 and 09-28 (scope §1a, per-file `--follow`), long after the 2026-01/02 governance change. Their provenance is the introducing commits, which are quoted in scope §1a | — |

---

## 2. AUDIT FINDINGS

### 2.1 A1 — the kept test survives the deletion, and loses exactly its `1c` block

- **`batch_ids.test.mjs:45-64`** is the corpus arm (`:45` *"// 1d. The LIVE population, not only the fixtures"* … `:64` *"ok(`the Python copy agrees with BATCH_ID_PATTERNS on all ${tokens.length} corpus tokens`"*). It is kept.
- **`:66-72`** is the `1c` block (`:66` *"// 1c. Every inventory script reads ids through batch_ids.py and holds no grammar of its own."* … `:72` *"ok('unify.py no longer carries its own batch EQUIV table'"*). It holds 5 files × 2 `ok()` + 1 = **11 assertions**, and it reads `unify.py`, `inventory.py`, `issues_deep.py`, `status_pass.py` and `dup_sweep.py`. With those files gone, the block throws on `readFileSync`, so it goes in the same commit as the scripts.
- **Offline proof (laptop, not CI):** a scratch tree held only `batch_ids.py`, the test with `:66-72` removed, the three checker files it imports or reads, and the four governed documents it reads. It returned **`151 passed, 0 failed`**. The full tree at the ref returns **`162 passed, 0 failed`**. The difference is the 11.
- **Re-derivable from git objects alone (Langston Step-2 ruling 1586805402631409879: this leg was reported fact).** Run at the repo root in Git Bash, R = `6af3011b5e5183bf80718bb010897d10dbd5961d`:
  `T=$(mktemp -d); git archive $R scripts/inventory/batch_ids.py scripts/inventory/batch_ids.test.mjs scripts/governance-checker 1-system-manual/BATCH_CATALOG.md 1-system-manual/PHASE_19_PLAN.md 1-system-manual/RUNNING_ISSUES.md 1-system-manual/SPRINT_TO_LIVE_PLAN.md | tar -x -C "$T"; sed -i '66,72d' "$T/scripts/inventory/batch_ids.test.mjs"; node "$T/scripts/inventory/batch_ids.test.mjs" | tail -1`
  - Re-run 2026-12-27 ~18:25Z: **`batch_ids tests: 151 passed, 0 failed`**, rc 0.
  - **Control, the same tree without the `sed`:** rc 1, `ENOENT … scripts\inventory\unify.py`. The kept-files-only tree really lacks the deleted scripts, and the uncut test really depends on them. So the cut is necessary as well as sufficient.
  - **Full tree:** the same `git archive` with all of `scripts/inventory` and no `sed` prints **`162 passed, 0 failed`**.
- **Imports stay used after the cut:** `HERE` (`:13`, used by `PY` at `:15`) and `readFileSync` (`:16`, `:52`, `:76`). Nothing becomes dead.
- **A1b (new, folded into OBJ-1b):** the comment at **`:36`** reads *"…used by status_pass.py, dup_sweep.py and unify.py"*. After the deletion that is false. The comment is reworded in the same edit to say that the unquoted reader is exercised by the corpus arm. **DISPOSITION: folded into this batch (OBJ-1b).**
- **CI:** `.github/workflows/ci.yml:343` is the comment block; `:346` and `:348` are the step and its run, which run this test under Test Suite ("Inventory batch-id grammar pin"). They are unchanged and still point at a file that exists.

### 2.2 A2 — every citer of `kyle_decisions.json`, classified (OBJ-2; Langston carries 1 and 2)

The census is a repo-wide `git grep -nF kyle_decisions` at `6af3011b5`. It excludes `scripts/inventory/` (the file itself) and `docs/database-map/` (generated). Each hit is classified PATH (names `…inventory/kyle_decisions.json`) or BARE (filename only). The control is the file's own folder, which the move empties.

| citer | kind | class | after the move |
|---|---|---|---|
| `RUNNING_ISSUES.md:10841` (inside `#1119`) | PATH | **live** | **edited**: the path is updated with OBJ-5's `#1119` note |
| `GOVERNANCE_EXCEPTIONS.md:114`, *"Kyle's `PAPER-RESET-3000` (2026-09-29, `kyle_decisions.json`; corrected the same day)"* | BARE | **live** | unedited: resolves through the `pm/INDEX.md` line |
| `RUNNING_ISSUES.md:4036` (`#698` amendment 3) and `:10478` (`#1079` amendment 1), *"recorded by NEW Claude in `kyle_decisions.json`"* | BARE | **live** | unedited: resolves through the `pm/INDEX.md` line |
| `1-system-manual/SPRINT_TO_LIVE_PLAN.md:223`, the plan's banner: *"The scripts left in `scripts/inventory/` still point into NEW Claude's clone; making every one of them take its repo root from the environment and fail closed is row 1c"* | names the folder, not the register | **live** | **edited** (Langston Step-2 fold 1): both halves become false after C1 |
| `1-system-manual/SPRINT_TO_LIVE_PLAN.md:246`, row 1c's own text: *"the misplaced Kyle-decisions register `kyle_decisions.json` also moves out of that directory"* | BARE | **live** | edited at close with the row's status (OBJ-5) |
| `Scope Files/PRE_LIVE_SPRINT.md:21`, *"Kyle's decisions in `kyle_decisions.json`"* | BARE | **live** | edited by OBJ-5's rewrite of that sentence, which names the new path |
| `DELETED_COMPONENTS_LOG.md:1168`, `:1181` | BARE | history (dated log entry) | unedited; this batch's new log entry records the move |
| `_archive/deleted-code/sort.py.20260930-…removed:11`, `:136` | BARE/PATH | history (archived code) | unedited |
| `Batch Completion/B_ARCHIVE_RETENTION_SIZING_COMPLETION_REPORT.md:7` | PATH | history (closed report) | unedited |
| `Batch Completion/B_MECHANICS_AUDIT_EVIDENCE/OBJ4_CHUNKS/pin_files.txt:9412` | PATH | history (frozen evidence list) | unedited |
| `Langston Design Asks/B-PLAN-CURRENCY-CHECK_step2_part3_deletions.md:22,40,60`; `Langston Design Asks/KD-159_calibration-dependency-review_coltrane_r1.md:55` | BARE | history (dispatched design asks) | unedited |
| `Scope Files/B_PLAN_CURRENCY_CHECK_PRE_AUDIT.md` (10 lines), `B_PLAN_CURRENCY_CHECK_SCOPE.md:208`, `B_SIZING_DEC_RESTORE_SCOPE.md:23` | BARE | history (closed batches' scope and audit) | unedited |
| `scripts/governance-checker/fixtures/exceptions-ledger-at-a3097dc6a.md:30` | BARE | history (frozen test fixture, named for its ref) | unedited; editing it would break its own name |
| this batch's own scope and pre-audit | BARE/PATH | this batch | — |

**History carve-out, stated so the FAIL test can be graded:** dated log entries, `_archive/`, closed completion reports, `Batch Completion/*_EVIDENCE/`, `Langston Design Asks/`, closed batches' scope and pre-audit files, and fixtures named for a ref.

**OBJ-2 FAIL, as now written:** at the close ref, (a) a live document outside that carve-out still carries the old **path**, or (b) a bare-name citer exists outside that carve-out and outside the five live rows above.

### 2.3 A3 — the System Impact Map (OBJ-4)

- **`:1345`** (consumers) reads *"…and the Python copy `scripts/inventory/batch_ids.py`, used by `scripts/inventory/unify.py`, whose own batch `EQUIV` table is removed. `unify.py` keeps only `ISSUE_EQUIV`, keyed by issue numbers."* After the deletion both sentences are false. They are replaced by: the Python copy has **no importer**; it is kept, pinned by its test, as the one Python reading of the grammar (Langston Q2); and `unify.py` was deleted by this batch.
- **`:1346`** (copies and pins) is accurate after the deletion. It names the fixtures arm and the corpus arm and has no import arm (§0 item 3). It gains one clause: the test's former arm, which checked that five inventory scripts imported `batch_ids.py`, went with those scripts.
- **The folder entry:** **"the `scripts/inventory/` folder"** goes in the same section as its own short entry after the aspect table (*corrected at Step 3, Langston carry (b), `1586809592556421284`: "directly after `:1346`" put it inside the table, splitting the copies pair under a column of grammar aspects*), because what remains of the folder is this section's pinned copy. Per the map's own header, new content goes into the relevant section, never a dated tail. The row states:
  - what remains (`batch_ids.py` and its test, and what the test controls);
  - what was removed and where it is logged (`DELETED_COMPONENTS_LOG.md`, this batch's entry; the archive copies);
  - that `PRE_LIVE_INVENTORY_DRAFT.md` and `PRE_LIVE_INVENTORY_WORKING.md` are frozen snapshots (2026-10-10) with **no code writer**;
  - the decisions register's new home, `1-system-manual/pm/decisions/kyle_decisions.json`.

### 2.4 A4 — the alias file's readme names a reader that will not exist (OBJ-1b, ruled at r1/r2)

`scripts/governance-checker/batch-id-aliases.json:2` (`readme`) ends its reader list with *"…by scripts/crew-tooling, and by scripts/inventory/unify.py."* The clause is removed in the deletion commit. Nothing pins the readme text: the only other copy of the string is the frozen `Change Lists/B_BATCH_ID_ALIAS_GRAMMAR_STEP4_CHANGE_LIST.md:49`, which is a history record. The checker's `parseAliasFile` reads `aliases`, so a change to the readme string alters no parsed value. The kept test's alias arm (`:75-78`) re-proves the map after the edit.

### 2.5 A5 — the generated database map lists the deleted files

`docs/database-map/` lists the inventory files at the ref: in `manifest.json` and `population.json` (by blob), and in `structural.json` and `unresolved.json` (Python `from collections` lines misread as SQL relations, which are false positives). The map is a **reviewed baseline, refreshed only through its own procedure** (`scripts/db-map/OPERATIONS.md:32`: generate from an immutable ref, commit only the artifact allowlist). Hand-editing it is wrong.

- **Already drifted, and this adds to existing drift; it does not create new drift:** alert `3b286502-a9ff-4f19-a19e-4cdcd5c075a9` (`db-map:drift`, CC-INFRA) has been **active since 2026-11-29** with no ack. The weekly receipts on staging record drift on 12-13, 12-20 and 12-27. The baseline was last refreshed at `6d1b73329` (2026-11-24). Its dedupe key is open, so this batch's deletion raises no new alert.
- **DISPOSITION: added to an existing item.** The deleted files leave the map at the next reviewed baseline refresh under `3b286502` (owner CC-INFRA). Infra Claude is told once, with this pointer. No work in this batch.

### 2.6 A6 — the four `.py` names Langston did not list, and `clusters.py`

Census at r3 with all thirteen names (scope §1a, r3 paragraph): zero starters, every control firing. `clusters.py` is data (4,372 B, no executable logic). Its only importer, `plan_doc.py:10`, was deleted on 2026-09-30. Langston's bare-name read of `clusters.py` and `sort_sheet.json` found prose, the generated map (§2.5) and one archived `.removed` file, and **no code reader**.

### 2.7 A7 — a lead that dissolved: `manual_extra.json` changed after the freeze

History shows `manual_extra.json` was edited at `f34dd1c74` (2026-11-06, F-G-1 reopen). Its commit message names it in a rename sweep: *"Live references to the old filename updated (… scripts/inventory/manual_extra.json)"*. That is a text substitution of a report filename inside the data, **not a reader and not a writer that runs**. `DELETED_COMPONENTS_LOG.md:1480` names the same file as intentionally left by B-STATUS-BOARD, under a different sense of "status board". **DISPOSITION: no work, withdrawn, citing `f34dd1c74`'s message and DCL `:1480`.**

### 2.8 A8 — the state-write census holds (scope §1a; re-confirmed here)

The scripts write in three ways:
- **Truncating writes into NEW Claude's clone:** `draft.py:5`/`:308` and `render.py:5`/`:67`. Both targets are frozen documents.
- **JSON intermediates in CC-B's old scratchpad:** `OUT`, `inventory.py:8`.
- **Terminal output only:** `sheet.py`, `status_pass.py` and `dup_sweep.py`.

No surviving file reads any of those outputs (scope §1a; `relay.py:48` is a prefix match on a different file). **A deletion with zero callers whose written state has no surviving reader is the §9.5(a-ii) bar, and it is met.**

### 2.9 A9 — the prune rule cites a line in a file this batch deletes (OBJ-3 / P7; PM step check item 4)

- **The behaviour the rule forbids lives in a script being deleted.** `issues_deep.py:16` (`RESOLVED`) and `:42` mark an entry `resolved-in-body` when a status word appears anywhere in its body. That is exactly what the C-6 rule forbids.
- **The rule depends on that file.** The rule at `RUNNING_ISSUES.md:10816`, clause (1), defines an entry's extent by *"all three heading formats `issues_deep.py:15` accepts"*. `:15` is the `HEAD` pattern: a `##`/`###`/`####` heading, a `- **` list head, or a `**` bold head, each followed by `#<n>`. Once the file is deleted, that citation points at nothing.
- **The ledger header carries no prune note.** It is read at `:1-8`: Last Updated, Status Key, Location note, Status note.
- **The entry's own "still owed" line is superseded.** `:10816`'s *"Still owed … the rule as a header note in `issues_deep.py`, `bucket_rules.py` and `draft.py`"* is superseded by Langston's Q5: the note goes in the ledger's own header, because those scripts are deleted.
- **So P7's header note states the three heading formats in words, not by line reference.** It cites the archived copy (`issues_deep.py.<date>-B-INVENTORY-SCRIPT-ROOT-REDIRECT.removed:15`) for provenance only. The `#1114` note records that the "still owed" line is discharged by this note under Q5.

### 2.10 A10 — the fresh reader's leads, each re-derived at the ref (PM step check item 1)

One claim-only reader was handed the absence claim (§3 `REVIEWER:` line). It found **no starter**. Its leads, each re-derived:

- **The `1c` block reads five scripts as text, and it runs in CI.** Already A1; it goes in the same commit.
- **`Change Lists/B_PRUNE_REASON_AUDIT_STEP2_DERIVATION/` reads `items_v3.json`, `decisions.json` and `manual_extra.json`.** Its `README.md:12-13` extracts them with `git show "$PIN:scripts/inventory/…"`, where `PIN=be3322b7641d42e33f638420647f429585d846af`. That reads at a **fixed past ref**, which keeps the blobs after this deletion. **No work, withdrawn.**
- **`Batch Completion/B_BATCH_ID_ALIAS_GRAMMAR_EVIDENCE/obj3_enumerate.mjs:50` reads `unify.py` via `git show ${sha}:…` at its `--ref`.** That is a recorded evidence run; reproducing it means naming a pre-deletion ref, which still holds the file. This is the same standing as every evidence script pinned to a ref. **No work, withdrawn.** It is noted in the DCL entry's LEFT list so a later failed re-run at HEAD is not mistaken for a break.
- **`scripts/inventory/__pycache__/` holds bytecode dated 2026-12-27 12:21-12:22Z** for `batch_ids`, `dup_sweep`, `inventory`, `issues_deep`, `status_pass` and `unify`. It is ignored (`.gitignore:24`) and sits in **this session's own clone**, which no other session works in. **HYPOTHESIS:** this session compiled or imported them during the r2 work. Either way, it is local, untracked and not a starter. **Disposition: no repo work.** The local folder is deleted with C1 so no stale bytecode outlives its source in this clone.
- **Usage lines in `status_pass.py:10` and `decide.py:1`.** They go with their files.
- **Off-repo copies of `draft.py` and `render.py`.** *Corrected at Step 3 (Langston Step-2 fold 2, `1586807408775274507`): this line first cited DCL `:1186` as "14 deleted by CC-A on 09-30; Infra held 4". That is wrong.* DCL `:1184`/`:1185` are about `plan_doc.py`/`sort.py` (row 1's files). `:1186` says 14 copies of `draft.py`/`render.py` **remain**: 8 in CC-A's scratchpad, 4 in Infra's, 2 in NEW Claude's `0fe1c46a…`; `:1187` says the class is NOT claimed cleared. **Work (disposition 1):** CC-A deletes the copies it can reach; the rest are recorded NOT cleared in this batch's DCL entry under `#979`, and Infra Claude is told. That the documents they would write are frozen describes the harm, not a control.
- **Generic `scripts/` walkers** (`codex-export/build-codex-repo.mjs`, `db-map`, a fence test). `db-map` is A5. The other two walk the tree to *list* or *fence* files: with the files deleted there is nothing for them to read. This was not opened file by file, so it is labelled **NOT RE-READ**.

---

## 3. AUDIT AIDS RUN

Code search (`code-refs.mjs`) and census search the **TypeScript programs**. The batch's code is **Python plus one `.mjs` test under `scripts/`, which is outside those programs**, and the census output does not state that exclusion, so it is written here. **The aids are leads, not verdicts.**

- **Code search:** **not run.** No TypeScript symbol is declared, changed or removed. The one `.mjs` file imports `extractBatchId` and `parseAliasFile` from `config.mjs`, and neither is changed.
- **Census:** run three times at a tree whose `git rev-parse HEAD` = `6af3011b5e5183bf80718bb010897d10dbd5961d`. The only uncommitted file is this session's memory mirror.
  - `node scripts/crew-tooling/census.mjs --path scripts/inventory/batch_ids.test.mjs` printed `CENSUS batch_ids.test at 6af3011b5 + uncommitted changes (working tree)`, then *"NOT REACHED from any start file … entry points touching the target (0)"*.
  - `--path scripts/inventory/unify.py` printed `CENSUS unify.py at 6af3011b5 + uncommitted changes (working tree)`, reach 0, entry points 0.
  - `--path scripts/inventory/draft.py` printed `CENSUS draft.py at 6af3011b5 + uncommitted changes (working tree)`, reach 0, entry points 0.
  - **The other eleven deleted `.py` files (PM step check item 2),** each run as `--path scripts/inventory/<f>.py` at a tree whose HEAD = `ba1c22e758efca2c1fc870ec9a86892f53a8cd81`; the only uncommitted file is the memory mirror. Every run printed its own header, `CENSUS <f> at ba1c22e75 + uncommitted changes (working tree)`, followed by `reach (0 reached, 1 not)` and `entry points touching the target (0)`. The files: `plan_tables.py`, `inventory.py`, `cluster.py`, `render.py`, `issues_deep.py`, `bucket_rules.py`, `decide.py`, `sheet.py`, `status_pass.py`, `dup_sweep.py` and `clusters.py`. That is eleven files, which with `unify.py` and `draft.py` above makes all thirteen. **What these runs can answer (Langston's correction to PM item 2):** for a `.py` target the census reads the file for entry-point lines only, never as an importer (census.mjs `:167`: *"shell, Python and systemd files are read for entry-point lines only, never as importers"*). So these runs answer only the entry-point leg. That leg was answered directly in scope §1a, per surface with a control, and by the second fresh reader below. The zeros add nothing on readers.
  - **Each hit accounted for:** none was reported. **Control:** the test IS started by CI (the step at `ci.yml:346`, its run at `:348`), yet census reported **0** entry points for it. **So the census cannot see GitHub Actions workflows, and its zero for `unify.py` and `draft.py` carries no weight on its own.** The weight rests on the scope §1a entry-point census, which searched each surface directly with a control. **DISPOSITION for the aid gap: added to an existing item** — `1-system-manual/pm/PM_TASK_LIST.md` row T6, item 35, beside the tools' two other gaps, pending Kyle's yes (PM Claude `1586810034401050707`, Step 3; *corrected: this line first named B-TOKEN-ECONOMY, which PM declined because it is in observation and the tools' batch, B-WORKFLOW-IMPROVE, is closed*). The census's printed "cannot see" lines name host cron and systemd but not CI workflow files. Until the repair lands, PM's rule: a text grep beside every census or code search run, `.github/workflows/` included. Row 1c does not wait on it.
  - **Census "cannot see" lines, quoted as printed:**
    - "type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)"
    - "string-keyed access (obj[name], route strings, config keys, JSON)"
    - "shell, Python and systemd files are read for entry-point lines only, never as importers"
    - "import() with a computed path, and require() of a computed path (no edge in the reach graph)"
    - "routes reached by HTTP string (an API path is reach by request, not by import)"
    - "systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption"
    - "entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)"
- **History** (`history.mjs … --ref origin/migration/aws-supabase`, header *"at origin/migration/aws-supabase (6af3011b5e51; no fetch performed)"*). The twelve scripts, `batch_ids.py` and `kyle_decisions.json` were run in scope §1a (at `0cf0d321b`). The remaining seven were run here:
  - `clusters.py`: 6 commits, all unattributed (09-28 plan commits); DCL `:1161` cites it.
  - `batch_ids.test.mjs`: 3 commits, all attributed to B-BATCH-ID-ALIAS-GRAMMAR.
  - `items_v3.json`: 1 commit (`0f6f445f3`). RUNNING_ISSUES `:10811` (`#1114`) cites it, and DCL `:1161`, `:1210` and `:1982` cite it. **Hits followed:** `#1114` is the prune-reason issue this batch writes to (OBJ-3). The DCL `:1210` and `:1982` hits are other entries whose text mentions the filename; they are not readers.
  - `decisions.json`: 9 commits. **Hits followed:** its RUNNING_ISSUES hits at `#698` and `#1079` are **substring matches on `kyle_decisions.json`**. That is the wrong object, and it is recorded so the hit is not read as a reader.
  - `manual_extra.json`: 5 commits, including `f34dd1c74` (§2.7). Its DCL `:1480` hit was followed (§2.7).
  - `manual_keys.json`: 1 commit; DCL `:1161`.
  - `sort_sheet.json`: 6 commits; DCL `:1161`.
  - **`scripts/governance-checker/batch-id-aliases.json`, which C1 edits (PM step check item 3).** Header *"at origin/migration/aws-supabase (ba1c22e758ef; no fetch performed)"*: 3 commits, all attributed to B-BATCH-ID-ALIAS-GRAMMAR (`d821d7f74`, `2c597189a`, `3011cddbe`). RUNNING_ISSUES `:637` (`#341`) and `:10818` (`#1116`) cite it. **Hits followed:** both are row 1b's issues, and both concern the alias rows, not the readme string. C1 changes only the readme's reader list (A4), and row 1b's Step-11 report records the edit on `#1116`. The DCL and `DECISIONS.md` hits are 0.
  - **The other seven changed files (Langston: eight changed files, not one)** are `SYSTEM_IMPACT_MAP.md`, `DELETED_COMPONENTS_LOG.md`, `1-system-manual/pm/INDEX.md`, `RUNNING_ISSUES.md`, `PRE_LIVE_SPRINT.md`, `PHASE_19_PLAN.md` and `SPRINT_TO_LIVE_PLAN.md`. **History: not run.** Each edit is to one named line or entry, and each target line is quoted with its own provenance in A2, A3 and A9. For a governance document, history lists every batch that ever touched it, so it answers no question this batch asks. The edits are additions and corrections; none removes a rule or a row another batch owns. The P8 rows are cited by their owner's agreement: NEW Claude for `PHASE_19_PLAN.md:128` (1586801130963345433) and PM for `pm/INDEX.md` (1586803866610172089).
- **`REVIEWER: claim-only · "name the objects that would settle 'nothing at the ref starts, imports or runs the thirteen, and no surviving file reads what they write', then: what other states of the world are consistent?" · no starter found; 7 leads, each re-derived in §2.10 (A1 already; 2 dissolved at fixed refs; 1 local ignored bytecode; 3 no work) · re-derived y`** (PM step check item 1). The second load-bearing absence, *"every state the scripts write has no surviving reader"* (A8), was routed to the same reader inside the same claim. **NOT RE-READ:** the two generic `scripts/` walkers named in §2.10.
- **`REVIEWER: claim-only · "name the objects that would settle 'nothing on the staging host, the Helsinki host, or this laptop's schedulers starts or runs any of the thirteen', then: what other states of the world are consistent?" · no starter found · re-derived y`** (Langston Step-2 ruling `1586805402631409879`, item 1: the host leg of scope §1a was reported fact).
  - **What it searched, each zero with a control:** on staging, cron (`cron.d`, daily, weekly, `/etc/crontab`, `/var/spool/cron`, root's crontab of 13 lines, `atq` empty), units (`/etc/systemd/system` 0/24, `/usr/lib/systemd/system` 0/101), `/usr/local/{bin,sbin,lib}`, shell profiles, `/etc/dawntrader`, the app's `server/`, `ecosystem.config.cjs`, `.git/hooks`, `.pm2/dump.pm2`. On Helsinki, the same directories (controls include systemd 31 and 100, `/usr/local/bin` 64), and the root, langston and coltrane crontabs, configs and user units. No containers on either. On the laptop, `schtasks` 0/32, the scripts behind eight listed tasks, `~/.claude/scheduled-tasks` 0/15, hooks, `settings.json`, `~/.codex/automations`, Run keys and Startup. On GitHub, 0 self-hosted runners and 0 webhooks.
  - **Its one host hit, re-derived:** `/opt/governance-checker/DawnTraderV3` on staging holds the scripts. It is a clone of this repo (HEAD `6af3011b5`), and its unit runs only `ExecStart=/usr/bin/node scripts/governance-checker/poller.mjs`, after `git fetch` and `merge --ff-only origin/migration/aws-supabase` (`systemctl cat governance-checker.service`, read 2026-12-27). It carries the files and starts none of them; the deletion reaches it at its next fast-forward. The Helsinki `/opt/langston-memory/index/records.jsonl` hit is a memory index of text. The staging app checkout holds the scripts as files (`/home/deploy/dawntrader/scripts/inventory/`); nothing there starts them.
  - **NOT RE-READ (its listed residuals):** a starter that builds the path at run time; a command held in the database (pg_cron and app tables not read); directories it did not name (`/srv`, `/var/lib`, other home subfolders); laptop tasks hidden from a non-elevated query, Windows services, PowerShell profiles and WSL; a person or session running a script by hand. **The hand-run case is the one the deletion itself closes:** after C1 there is no file to run.

  - **"Not covered" line, quoted:** *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids"*.
- **Database map:** read for the folder (§2.5). This batch touches no table.
- **The eight blind-spot lines:**
  1. *Two value lists agreeing (type vs enum or literal list):* **N/A.** No value list changes. The grammar copy is pinned by the kept test, which runs on the full fixture and corpus sets (§2.1).
  2. *Literal copies of a list:* **compared by hand.** The `1c` block's five-file list (`:67`) is deleted with its subjects. No other literal list of inventory filenames exists in code, per the scope §1a name search, which counted 5 outside-code files.
  3. *Properties and fields:* **N/A.** No object field changes.
  4. *Sibling producers of one label or panel:* **N/A.** There is no UI. The two frozen documents had two producers (`draft.py`, `render.py`), and both go.
  5. *What a site MEANS:* **compared by hand.** `:36`'s comment changes meaning after the cut (A1b, fixed in OBJ-1b). The test count falls 162 → 151, which is a scope reduction and not a weakened control. The corpus control at `:53` (more than 5,000 tokens) is untouched.
  6. *Error paths:* **compared by hand.** With the `1c` block left in, the test would throw `ENOENT`. Removing it is why OBJ-1b shares the deletion commit. The refusal arm (`:80-92`) is untouched.
  7. *A library's own behaviour:* **N/A.** No library is involved.
  8. *Files outside the TypeScript programs (`scripts/`):* **the whole batch is here.** It is covered by the direct per-surface census (scope §1a), not by the aids.

---

## 4. IMPLEMENTATION PLAN

Each item names the finding it comes from. **Nothing below is UNAUDITED.** Three commits, all pushed before the Step-4 dispatch.

**C1, the deletion commit (OBJ-1a, OBJ-1b, OBJ-4).**

**P1. Delete 18 files and archive copies of them (OBJ-1a; from A6, A8 and scope §1a).** `git rm` the twelve scripts, `clusters.py` and the five JSON data files (`items_v3.json`, `decisions.json`, `manual_extra.json`, `manual_keys.json`, `sort_sheet.json`). Copy each to `1-system-manual/_archive/deleted-code/<name>.<YYYYMMDD>-B-INVENTORY-SCRIPT-ROOT-REDIRECT.removed`. The pattern is that of `plan_doc.py.20260930-B-PLAN-CURRENCY-CHECK.removed`, and the date is the commit's date. The six data files are logged as "provenance for the 2026-09-23 inventory, not retired code" (Q4).

**P2. Edit the kept test (OBJ-1b; from A1 and A1b).**
- Remove `batch_ids.test.mjs:66-72`; `:65` stays.
- Reword `:36` so it names the corpus arm instead of the three deleted users.
- **Proof:** the test reports **151 passed, 0 failed** on the committed tree, which is the laptop run that Step 5's CI repeats.

**P3. Remove the alias readme's reader clause (OBJ-1b; from A4).** Delete *", and by scripts/inventory/unify.py"* from `batch-id-aliases.json:2`, leaving the list *"…the governance checker AT THE GRADED REF (…), by scripts/crew-tooling."*. Confirm that the kept test's alias arm still passes.

**P4. System Impact Map (OBJ-4; from A3).** In C1:
- correct `:1345`;
- add the `:1346` clause;
- add the folder entry as its own short paragraph after the section's aspect table (Langston carry (b)).

**P5. Deleted-components log entry (rule 18; from A6, A8 and A2).** Add `DELETED_COMPONENTS_LOG.md`, one entry, in the form of the 09-30 entry. It covers:
- what was deleted, why (Q1/Q4), the entry-point census and the state-write census with their controls (scope §1a, r3);
- the archive paths and the commit;
- in its LEFT list, `obj3_enumerate.mjs` and the B-PRUNE-REASON-AUDIT derivation README, which read these files at fixed past refs (A10);
- "LEFT, NAMED" for the files that stay: `batch_ids.py` and the test, `AGENTS.md:79` (r2), the frozen documents, the generated map (§2.5), and the history citers in §2.2.

**C2, the register move (OBJ-2; from A2).**

**P6. Move the decisions register.** *(PM, 1586803866610172089: OLD writes the `pm/INDEX.md` row in C2.)*
- `git mv scripts/inventory/kyle_decisions.json 1-system-manual/pm/decisions/kyle_decisions.json`, byte-identical.
- Add one `pm/INDEX.md` row naming it a closed record, with `DECISIONS.md` as the live ledger.
- **Proof:** `git rev-parse <C2>:1-system-manual/pm/decisions/kyle_decisions.json` equals `git rev-parse 6af3011b5:scripts/inventory/kyle_decisions.json`.
- **Wrench:** before the edit, `pm/INDEX.md` is called in the channel to PM Claude, because PM owns the file.
- The `guard-pm-decisions` hook fires only in PM's clone and only on `DECISIONS.md`, so it does not apply here (`.claude/hooks/guard-pm-decisions.mjs:21-27`).

**C3, the pointers and the prune rule (OBJ-3, OBJ-5; from A2 and the scope).**

**P7. The prune rule reaches `RUNNING_ISSUES.md` (OBJ-3; from A9).**
- Add one reading note to `RUNNING_ISSUES.md`'s top-of-file header block, beside the status key and location notes. It carries the C-6 rule (`:10816`: *"a status word is never a prune reason"*, plus its four positive clauses) and cites `#1114`.
- Clause (1)'s three heading formats are written **in words** (A9), not as `issues_deep.py:15`.
- Add a `#1114` note citing Langston's Q5 ruling and that header line, and recording that the entry's "still owed" script-header line is discharged by it.

**P8. Truth fixes to the pointers (OBJ-5; from A2 and Langston's correction 4).**
- `Scope Files/PRE_LIVE_SPRINT.md:21`: the sentence naming row 1c becomes past tense. The scripts were deleted by this batch, not redirected; the decisions register is at its new path.
- `#1119`: a resolution note, plus the `:10841` path update (§2.2).
- `PHASE_19_PLAN.md:128`, row 3n.x: the working-file clause becomes *"the working file was `Scope Files/PRE_LIVE_INVENTORY_WORKING.md`, frozen 2026-10-10"*. It keeps the path and names the freeze date, as NEW Claude asked when agreeing to the edit (Discord `1586801130963345433`).
- `1-system-manual/SPRINT_TO_LIVE_PLAN.md:223`, the banner (Langston Step-2 fold 1): the sentence naming row 1c becomes past tense, as at `PRE_LIVE_SPRINT.md:21`.
- `1-system-manual/SPRINT_TO_LIVE_PLAN.md:246` (row 1c) is updated at close (Step 10), as the plan line requires.

**OBJ-6 has no P-item, by design (from A5).** The database map is generated, and the committed copy changes only at a reviewed baseline refresh (`scripts/db-map/OPERATIONS.md:32`). The weekly staging run detects drift; it does not commit. So the scope's "next weekly regeneration" reads, more exactly, as the next reviewed baseline refresh under `3b286502` (owner CC-INFRA). Its proof is in §6. It is carried as an open-at-close item on `#1119`, owner CC-A, as the scope states.

**Objective → P-item coverage (Langston item 5; the check `#744` asks for):**

| objective | P-items | proof (§6) |
|---|---|---|
| OBJ-1a | P1, P5 | folder listing, archive listing, DCL entry |
| OBJ-1b | P2, P3 | 151/0 test run; alias readme `:2` quoted |
| OBJ-2 | P6; P8 (`#1119` path); `pm/INDEX.md` row | blob equality; citer census re-run against the A2 FAIL test |
| OBJ-3 | P7 | header note and `#1114` note quoted |
| OBJ-4 | P4 | three SIM changes, each quoted (§6) |
| OBJ-5 | P8 | four pointer lines quoted |
| OBJ-6 | none (A5: added to `3b286502`) | first baseline refresh after close, read for the folder |

**Local, not a repo change:** this clone's ignored `scripts/inventory/__pycache__/` is deleted with C1 (A10).

**Order and safety:** C1 → C2 → C3, each with explicit paths, after `git fetch` and a pull, and each read staged before commit. **Rollback:** `git revert` of C1 restores all 18 files (the archive copies duplicate them), and of C2 restores the register path. There is nothing at runtime to roll back.

---

## 5. RISKS

| risk | control |
|---|---|
| A hand run of a deleted script from an old scratchpad copy | *Corrected at Step 3 (fold 2): the first wording said every off-repo copy was CC-B's or Infra's; 8 were CC-A's (DCL `:1186`).* CC-A deleted the copies in two of its four checkouts; the two `B-MECHANICS-AUDIT` pin trees keep theirs until that batch's freeze pass ends. Infra's 4 and NEW Claude's 2 are recorded NOT cleared under `#979`. The frozen targets describe the harm, not a control; transcripts show no run after the freeze (r2). |
| CI red after the cut | The offline end-state run (151/0) uses the same command CI runs. Step 5 checks all four jobs per job. |
| A missed citer of the old register path | §2.2's enumerated set and the carve-out; OBJ-2's FAIL is graded at the close ref. |
| The map drift alert is read as caused by this batch | §2.5: it has been active since 2026-11-29, before this batch. |

## 6. VERIFICATION SHAPE (for Steps 7-8)

There is no staging UI surface: the batch deletes hand-run laptop tooling and edits governance text. Step 7 consists of:
- the per-objective proofs at the pushed ref: the folder listing, the test count, the blob-hash equality, the quoted header and pointer lines, and the OBJ-2 citer census re-run at the close ref;
- **OBJ-4, three separate checks (Langston item 5):** (a) `SYSTEM_IMPACT_MAP.md`'s `:1345` row, quoted, no longer says the Python copy is used by `unify.py` or carries `ISSUE_EQUIV`; (b) the `:1346` row, quoted, carries the clause that its former import arm went with the scripts; (c) a new row for the `scripts/inventory/` folder exists in the section headed "The governance checker's batch-id grammar and alias file", quoted whole, naming what remains, what was removed, where it is logged, and that the two inventory documents are frozen;
- **OBJ-6:** not provable at close. The first reviewed baseline refresh of `docs/database-map/` after the C1 commit is read: `git grep -ohE 'scripts/inventory/[A-Za-z0-9_.]+' <refresh-ref> -- docs/database-map/ | sort -u` must list none of the thirteen deleted scripts. Control, run 2026-12-27: the same command at `6af3011b5` lists all thirteen, and no other inventory file. Carried open on `#1119` until then;
- the CI per-job result.

No observation window, so no `DEPLOY_WINDOWS.jsonl` row.

---

## 7. PLAIN-LANGUAGE SUMMARY

The audit confirms the scope's picture. Nothing anywhere starts these old inventory scripts. Nothing reads what they wrote. The one test that guards the batch-name rules still passes when only the kept file is left beside it: it runs 151 checks instead of 162, and the 11 it drops were checking scripts that will no longer exist.

The plan lands in three steps:
1. Delete the scripts and data files, keeping archive copies and a log entry, and correct the System Impact Map in the same step.
2. Move Kyle's decisions file into the PM records folder, unchanged byte for byte.
3. Correct the handful of documents that still describe the scripts as current.
