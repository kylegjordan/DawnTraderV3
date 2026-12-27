# B-INVENTORY-SCRIPT-ROOT-REDIRECT — SCOPE (r2)

change-class: non_architecture

- **Sprint row:** `SPRINT_TO_LIVE_PLAN.md` §4 row 1c (Wave 0), owner CC-A (OLD Claude). Order: `MASTER_PLAN.md` item 2a (1b, then 1c, 1d, 1e; offline while the deploy hold lasts).
- **Issue:** `#1119` (Langston, `B-PLAN-CURRENCY-CHECK` Step-2 part 3, 2026-09-30). Row 1a `B-PRUNE-REASON-AUDIT` (`#1114`) added a header-note item and a System Impact Map item to this row on 2026-12-06.
- **r0.1 (2026-12-27):** PM's Step-1 check (Discord 1586790218399490162) folded: all four introducing commits quoted, the search scope stated per file, an already-exists line, the completion reports named (§2); PM's Q3 answer folded (Discord 1586790038170239060, §4).
- **r1 (2026-12-27): LANGSTON RULED** on r0 (Discord 1586791100012826627, read at `ccd912b61`; it crossed with r0.1): **Q1 DELETE** (vacating his 2026-09-30 Q34), **Q2 KEEP** `batch_ids.py` + its test + its CI step, **Q4 ARCHIVE** all six data files including `clusters.py` and `sort_sheet.json`, **Q5 YES with a condition**, plus a **CHANGES-NEEDED before Step 2 closes** (the CI test reads five of the deleted scripts). All folded below; Branch B is struck. End state: `scripts/inventory/` holds `batch_ids.py` and `batch_ids.test.mjs` only.
- **r2 (2026-12-27): the ENTRY-POINT CENSUS Langston's send-back required (1586792038702129203, item 5) is run, with a positive control per surface: §1a.** PM recorded the r1 rulings as PROVISIONAL ON THIS CENSUS (1586792157740802069); Langston is asked whether Q1, Q2, Q4 and Q5 stand. Also new in r2: the introducing commit for `clusters.py` and `sort_sheet.json`, the per-file rename-following search (item 2), and one more stale reader-description, the alias file's own readme (OBJ-1b).
- **No app code, no deploy, no restart.** Crew tooling and governance files only. All refs below are `origin/migration/aws-supabase` at `c825d6164a6fd94f7531d893bacb0f9d04499804` unless stated.

---

## 0. WHAT THE ROW ASKS, AND THE ONE FACT THAT CHANGES IT

**The row (verbatim intent):** every repo-tracked script in `scripts/inventory/` takes its repo root from the environment and fails closed when unset. Eight scripts hard-code a path into NEW Claude's clone. Two of them WRITE governed files (`draft.py` → `PRE_LIVE_INVENTORY_DRAFT.md`, `render.py` → `PRE_LIVE_INVENTORY_WORKING.md`) and five read from it. `kyle_decisions.json` moves to a governed home (`#1119`). Row 1a added prune-rule header notes in `issues_deep.py`, `bucket_rules.py` and `draft.py`, and a System Impact Map entry for `scripts/inventory/`.

**Langston's ruling it rests on (2026-09-30, `B_PLAN_CURRENCY_CHECK_SCOPE.md:203`, §10f Q34):** a REDIRECT, not a deletion.

**THE FACT THAT POSTDATES THAT RULING (measured here, at the ref):** on **2026-10-10** both documents the two writers produce were marked **FROZEN SNAPSHOTS** (`3d35285e2`, CC-C, citing Langston's fix-follows-pointer; banner line 3 of each file): *"FROZEN SNAPSHOT of the 2026-09-23 pre-live inventory — NOT A PLAN, DO NOT WORK FROM IT."* And the draft has been **edited by hand four times since the scripts last ran** (last script run `011ff77fa`, 2026-09-23; hand edits `908495dfb`, `3d35285e2`, `598645d17`, `3a0608252`). So a correct run of `draft.py` or `render.py`, with the repo root set right, would **overwrite a frozen document and drop those edits**. That is the exact hazard Langston ruled on for the four generators deleted by row 1 (*"DELETE, don't de-fang … a deleted script cannot be re-armed by restoring a line"*, Q4; `DELETED_COMPONENTS_LOG.md:1163`). A fail-closed root removes the *wrong-clone* write; it does not remove the *right-clone overwrite of a frozen file*.

**~~Second fact~~ — STRUCK FROM THE BASIS (Langston r1):** r0 argued the chain cannot be re-run because its scratch inputs are missing. Not load-bearing and not ruled on: `status_pass.py:17-22` and `dup_sweep.py:10-13` read the repo through `git -C REPO show origin/migration/aws-supabase` (a clone as git transport, not a worktree) and run anywhere, and an absent temp folder on one machine self-heals the moment an earlier stage runs. **The basis is the freeze plus the unconditional truncating writes** (`draft.py:5`/`:308`, `render.py:5`/`:67`, both `io.open(DEST, "w", …)`), both at the ref.

**`NOT RE-READ`:** the freeze banner was re-read by Langston at `ccd912b61`; the four hand edits to the draft he did not re-derive and did not rest on. Re-derive: `git log -- "Claude Comms and Packages/Scope Files/PRE_LIVE_INVENTORY_DRAFT.md"` and `sed -n 3p` of each document at the ref; `ls` of the named scratchpad folder.

⇒ **RULED: DELETE (Langston r1, Q1).** *"A fail-closed root removes the wrong-clone write and leaves the right-clone overwrite of a frozen, hand-edited document. That is exactly my Q4 reasoning on the four siblings: delete, don't de-fang."*

---

## 1. ARCHITECTURAL READ (1.a)

- **System Impact Map:** no entry for `scripts/inventory/` as a component (2 lines name the folder, both in the batch-id grammar section added by row 1b at `:1345-1346`, about `batch_ids.py` and its test). Row 1a's addition to this row is that missing entry. **That silence is the governance gap the row already names.**
- **System Manual:** 0 lines name `scripts/inventory`, `PRE_LIVE_INVENTORY` or `kyle_decisions` (control: the same search returns 4 lines for "governance checker|dt-deploy"). Crew tooling, no trading behaviour: System Manual scope does not apply.
- **What runs these scripts:** nothing, on any surface — the census is §1a (r2). The four siblings deleted on 2026-09-30 had the same result (`DELETED_COMPONENTS_LOG.md:1170`).
- **Code outside the folder that uses it:** `.github/workflows/ci.yml:348` runs `batch_ids.test.mjs`. ⚠️ **r1 — the reader census r0 missed (Langston CHANGES-NEEDED, §9.5(a-ii)):** that test READS five of the scripts this batch deletes — `batch_ids.test.mjs:66-71` loops over `unify.py`, `inventory.py`, `issues_deep.py`, `status_pass.py`, `dup_sweep.py` with `readFileSync`, and `:72` reads `unify.py` again for the `EQUIV` assertion. Deleting them without editing the test throws ENOENT and turns the CI step *"Inventory batch-id grammar pin (Python copy)"* red. Folded into this batch (disposition 1): OBJ-1b. The same goes for `SYSTEM_IMPACT_MAP.md:1345` (names `unify.py` as `batch_ids.py`'s consumer) and `:1346` (describes the pin): OBJ-4. ⚠️ **r2 — one more reader-description goes stale:** `scripts/governance-checker/batch-id-aliases.json:2` (its `readme`) names the alias file's readers as the checker, `scripts/crew-tooling` *"and `scripts/inventory/unify.py`"*. After the deletion the Python reader is `batch_ids.py` via `load_aliases()` (`batch_ids.py:11`, `:38`), exercised by its test; `unify.py` imported that function (`unify.py:18`, `:22`). The readme is corrected in the same commit (OBJ-1b). `AGENTS.md:79` (the ChatGPT crew's hard rule *"never run anything under `scripts/inventory/`"*) stays true and is left unchanged. `scripts/governance-checker/config.mjs:15` (the folder *"is pinned to it by a test"*) stays true. `scripts/governance-checker/fixtures/exceptions-ledger-at-a3097dc6a.md` is a frozen test fixture and is not edited. `docs/database-map/manifest.json` and `population.json` list each script as a file (static inventory, regenerated weekly). No other code imports or calls anything in the folder (`comms-infra/discord/alert_lane.py:539` matches the word `batch_ids` as a local variable, not an import; git grep over `*.py *.mjs *.ts *.yml *.json *.sh`, excluding the folder's own data and the Comms folder; control: it finds the CI line).

## 1a. ENTRY-POINT CENSUS (r2 — Langston item 5, §9.5(a-ii) entry points first)

**Question:** is there anything, anywhere, that starts any of the twelve scripts or reads what they write? **Searched for:** `scripts/inventory` (either slash) or any of the thirteen `.py` names, plus `kyle_decisions`. Every surface carries a known positive, so a zero below is an absence the instrument could have broken.

| surface | how searched | hits | positive control (the same search finding a known item) |
|---|---|---|---|
| Windows Task Scheduler on this laptop | `schtasks /query /fo csv /v`, all 444 rows | **0** | `Drive|bundle` → 11 rows (e.g. `\Claude Code Session Backup`) |
| the app's scheduled tasks (Claude desktop) | all 14 task prompt files under `~/.claude/scheduled-tasks/` | **0** | `FEATURE_WATCH` → 3 files |
| staging cron (every user's crontab, `/etc/crontab`, `/etc/cron.d`) | 33 non-comment lines | **0** | `/home/deploy/dawntrader` → 12 references |
| staging systemd | `systemctl cat` of every service and timer, 253 units | **0** | `governance-checker|langston-size-watch|token-watch` → 172 lines |
| Helsinki cron | 19 non-comment lines | **0** | `governance|dt-push-notice|backup|logrotate|token-watch` → 2 |
| Helsinki systemd | 254 units | **0** | same pattern → 4 lines |
| Langston's auto-loaded files | `/home/langston/CLAUDE.md`, his `MEMORY.md`, `/root/.claude/CLAUDE.md` | **0** | `dt-review` → 8 and 5 |
| repo hooks and skills at the ref | all 54 files under `.claude/hooks`, `.claude/skills` | **0** | `git commit` → 5 files |
| user and project settings | `~/.claude/settings.json`, `.claude/settings.local.json` | **0** | (the hooks block is present: `hooks` → 3) |
| CI and npm at the ref | `.github/workflows/ci.yml`, `package.json` | **2**, both `ci.yml` (`:343` comment, `:348` the KEPT test) | `batch_ids.test.mjs` → 1 |
| code and config outside the folder at the ref | `git grep` over the whole tree minus Comms, `1-system-manual`, the database map and memory | **5 files**: `ci.yml` (above), `AGENTS.md:79`, `batch-id-aliases.json:2`, `config.mjs:15`, a frozen fixture — all dispositioned in §1 | the same search finds `ci.yml` |
| governance docs that tell someone to run them | `git grep` for `python… <script>.py` over `1-system-manual` and `.claude` | **0** | any `python… *.py` → 19 lines (e.g. `python3 memory/validate.py`) |
| **hand runs by any Claude session** | every DawnTrader session transcript (six project folders), each tool call parsed for `python … <name>.py` | **all on 2026-09-22, 09-23 and 09-28, one session (CC-B)**; **0 after the 2026-10-10 freeze** (the two December hits are a different `render.py` in a scratch folder, `pa125/render.py`) | `node … history.mjs` → 7,044 calls found |

**What they write, and who reads it (state-write census):** the generators write JSON intermediates into one session's scratchpad (`OUT`, `inventory.py:8`) and, via `draft.py:5`/`:308` and `render.py:5`/`:67`, the two frozen documents. `sheet.py`, `status_pass.py` and `dup_sweep.py` print to the terminal and write no file. **No code outside the folder reads either frozen document or any intermediate or data file** (`git grep` per name over the same tree; control: `batch-id-aliases.json` → 7 files). The one name match, `decisions.json` in `comms-infra/staging/kd262-alert-hold/relay.py:48`, is a substring of a different file (`kd262-alert-hold-decisions.jsonl`), not this one. The only surviving reader of anything this batch removes is `batch_ids.test.mjs`'s `1c` block, which goes in the same commit (OBJ-1b).

**Limits, stated:** the transcript search sees tool calls by Claude sessions only — a run typed by hand in a terminal, or by the ChatGPT crew (whose `AGENTS.md:79` forbids it), leaves no record there. Scheduler searches read definitions as they stand today, not their history.

## 2. PROVENANCE READ (1.b)

**Corpora searched, and how:**
- **`history.mjs` on all fourteen files in scope** (the twelve scripts, `batch_ids.py`, `kyle_decisions.json`), `--ref origin/migration/aws-supabase` at `0cf0d321b`. Every pre-December commit is unattributed (the inventory commits carry no batch id); the only attributed batch on any of them is `B-BATCH-ID-ALIAS-GRAMMAR` (`3011cddbe`, `d821d7f74`: the batch-id import, row 1b). Ledger rows it lists: `#1114`, `#1119`, `#1122`, and `DELETED_COMPONENTS_LOG.md:1161`, `:1469`.
- **Former filenames: none exist, per file (r2, Langston item 2).** For each of the twenty files, `git log --follow --diff-filter=AR --name-status -- scripts/inventory/<file>` (follows a rename, not limited to the folder's own history) returns a single `A` and no `R`. Control: the same command on `scripts/analysis/balance_proof/balance_proof_reconstruction.sql` returns its `R100` from `scripts/analysis/paper_standard/c2/…` (`427bf8f73`). *(A whole-history `git log -S <symbol>` per script was started and abandoned at about five minutes per symbol; the rename-following search answers the same question, "did this file exist under another name".)* The folder-wide check r0.1 ran also stands: the same command over the whole history returns renames (control: `R100 scripts/analysis/paper_standard/c2/c2_v6_reconstruction.sql → …/balance_proof/…`), so the instrument can see a rename and these paths have none.
- **`git log --diff-filter=A` per file** for the introducing commits (below), and `git grep` for `scripts/inventory`, `kyle_decisions` and `PRE_LIVE_INVENTORY` over `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, `pm/DECISIONS.md` (0 entries) and every file under `Batch Completion/`.
- **Completion reports that cite the folder** (by path, at the ref): `B_GOV_REPORTING_COMPLETION_REPORT.md:101` (the UNCONFIRMED prune reasons were inferred from a word match at `issues_deep.py:17`, `:40`; homed to row 1); `B_PRUNE_REASON_AUDIT_COMPLETION_REPORT.md:21`, `:76` (row 1a's header-note and System Impact Map items ride row 1c; closing condition: row 1c's completion report lists them); `B_ARCHIVE_RETENTION_SIZING_COMPLETION_REPORT.md:7` (cites `kyle_decisions.json` as Kyle's record). The other hits under `Batch Completion/` are row 1b's evidence files and a pin list, which name the paths without ruling on them.

**Introducing commits, quoted** (seven commits brought in the twenty files; each per file by the `--follow` search above):
- `e477dbaa4163b317a280f9f189a30154ce0d9b78` (2026-09-23) added `plan_tables.py`, `inventory.py`, `cluster.py`, `render.py`:
> *"Kyle 2026-09-23: compile a complete, deduped list of everything left in Phase 19 and planned for Phases 25, 16, 20 and 21 … then categorise each item: must be done before live, extremely helpful before live, or wait until after live. … This commit is the first, mechanical stage only … The extraction scripts are committed under scripts/inventory/ so the list can be regenerated at the …"*
- `0f6f445f375fa323eab292fd70850f784eb0bb33` (2026-09-23) added `issues_deep.py`, `unify.py`, `bucket_rules.py`, `decide.py`, `draft.py`, `sheet.py` (and `decisions.json`, `items_v3.json`):
> *"Pre-live inventory: first categorised draft, every item bucketed, for Langston's review … Every REVIEW item was read and decided by hand (decisions.json, 417 entries with a one-line reason and a verify flag)."*
- `10df5589efaf8e7f0180bc858784f24f5cb3a762` (2026-09-23) added `status_pass.py`:
> *"scripts/inventory/status_pass.py: every PHASE_19_PLAN table row carrying CLOSED/ABSORBED/WITHDRAWN (121) mapped to open draft items by row id OR batch name, all phases (19 hits)."*
- `3aaf8c70d1dbedfbe003d65b5b1cf3799d1a07e8` (2026-09-23) added `dup_sweep.py` (and `manual_extra.json`, `manual_keys.json`):
> *"The plan's queue table is split by a formatting break at 2.4g; the extractor never read the second half … dup_sweep.py lists every plan table row whose batch appears nowhere in the inventory; 31 live rows added (manual_extra.json)"*
- `c28606e63` (2026-09-28) added `clusters.py`:
> *"owners are split evenly by connected groups, not by earlier ownership - CC-A 45, CC-B 44, CC-C 48, Infra 45 (clusters.py asserts every push item is placed once)"*
- `5106aa9a97ff3c319c07eb67a1c2c84cc914684e` (2026-09-28) added `kyle_decisions.json` and `sort_sheet.json`:
> *"Kyle walked all 13 decisions on 2026-09-28 (record: scripts/inventory/kyle_decisions.json)"*
- `batch_ids.py` came in with row 1b (`3011cddbe`); its intent is recorded in that batch's scope.

**Does it already exist?** N/A under the ruled deletion: nothing is built. *(Kept for the record, the redirect branch read:)* no shared Python helper takes a repo root from the environment. One script reads `DT_REPO` (`status_pass.py:17`, with the fallback this batch removes). The pattern that exists repo-wide derives the root from the script's own location: `REPO_ROOT = resolve(SCRIPT_DIR, '..', '..')` in `scripts/governance-checker/checker.mjs:23` and `census.mjs:34`, a local `repo_root()` in `scripts/analysis/test-drift-runtime-predicate.py:151`, and `batch_ids.py`, which finds its alias file from `__file__`. ⇒ **If Q1 rules redirect, I would propose a root derived from the script's own location, not an environment variable**: it cannot point at another clone by construction, and a run with nothing set does the right thing. Langston's 09-30 wording was "from the environment"; this is a proposed amendment for him to rule on, not a silent change.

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
| `batch_ids.py` + `batch_ids.test.mjs` + the CI step | the Python copy of the checker's batch-id grammar, pinned by row 1b. **r0's premise was wrong:** it is not a copy with no reader. `batch_ids.test.mjs:45-63` runs it in CI against every backtick token in four governed documents, a live control over a live corpus that caught `B-NEW-53.1` where the fixtures missed it | **(1) KEEP (Langston r1, Q2).** Delete only the `1c` block (`:65-72`) whose subjects are gone; the fixture, corpus and alias arms stay untouched (`:50`: *"Never weaken, narrow or skip this control to make it pass"*). Row 1b's Step 11 keeps a relocation question (where the copy lives once the folder around it is empty), not a cut. |
| `kyle_decisions.json` | Kyle's 2026-09-28/29 decisions register (22 keys; last commit `015adfe7b`); cited by the `B_ARCHIVE_RETENTION_SIZING` completion report, `RUNNING_ISSUES` #698 and #1079, the `B_SIZING_DEC_RESTORE` scope and `PRE_LIVE_SPRINT.md:21` | (2) keep, move to `1-system-manual/pm/decisions/kyle_decisions.json` (Q3, PM) |
| `items_v3.json`, `decisions.json`, `manual_extra.json`, `manual_keys.json` | the frozen list's data, read only by the scripts above | **(5) archive (Langston r1, Q4)** to `_archive/deleted-code/` with the `.removed` suffix, logged as **provenance for the 2026-09-23 inventory, not retired code** |
| `clusters.py`, `sort_sheet.json` | data kept by Langston's 09-30 Q23 as provenance (no reader since 2026-09-30); `clusters.py` is a runnable 39-line module | **(5) archive with the rest (Langston r1, Q4, retiring his own Q23 keep):** a `.py` with no reader in a live scripts folder is the accidental re-entry hazard |


## 3. OBJECTIVES

**OBJ-1 — no script in `scripts/inventory/` can write into another session's clone or into a frozen document, because the generators are gone.**
- **OBJ-1a:** the twelve scripts in §2 and the six data files (`items_v3.json`, `decisions.json`, `manual_extra.json`, `manual_keys.json`, `clusters.py`, `sort_sheet.json`) are removed under rule 18: archived to `1-system-manual/_archive/deleted-code/` with the `.removed` suffix and logged in `DELETED_COMPONENTS_LOG.md` with the entry-point census (Step 2) and the state-write census (each file's written state and its surviving readers). The data files are logged as provenance for the 2026-09-23 inventory.
- **OBJ-1b (Langston CHANGES-NEEDED):** in the SAME commit, `batch_ids.test.mjs` loses only its `1c` block (`:65-72`, the five-script import check and the `unify.py` `EQUIV` check). The fixture arm, the corpus arm (`:45-63`) and the alias and refusal arms are unchanged. **Also in that commit (r2):** `batch-id-aliases.json`'s `readme` names `batch_ids.py` (and its test) as the Python reader in place of `unify.py`; the change is to the `readme` string only (proof: a JSON diff of the file shows no other key changed, and the checker's alias tests pass).
- **PROOF:** `git ls-tree --name-only <close ref> scripts/inventory/` lists exactly `batch_ids.py` and `batch_ids.test.mjs`; a repo-wide search at that ref finds no surviving importer, reader or caller of any removed file (control: the same search finds the CI line for the kept test); CI's Test Suite is green on the deletion commit with the step *"Inventory batch-id grammar pin (Python copy)"* passing; `git diff` of the test shows only lines in the `1c` block removed, and its pass count drops by exactly the `1c` assertions (11) and no other. **FAIL:** any file anywhere in the repo names `C:\DawnTraderV3-new` as a script root or the `0fe1c46a…` scratchpad (search at the close ref; control: the search finds today's hits at `0cf0d321b`), or any non-`1c` assertion disappears.

**OBJ-2 — `kyle_decisions.json` moves to `1-system-manual/pm/decisions/kyle_decisions.json` (Q3, PM), with every live citation updated in the same commit, and one `pm/INDEX.md` line naming it a closed record with `DECISIONS.md` as the live ledger.**
- **PROOF:** **blob-hash equality** (Langston r1): `git rev-parse <close ref>:1-system-manual/pm/decisions/kyle_decisions.json` equals `git rev-parse c825d6164:scripts/inventory/kyle_decisions.json`; the `pm/INDEX.md` line quoted at the ref; a search for the old path finds only history records (the deleted-components log, frozen snapshots, closed reports), each listed in the commit message. **FAIL:** a live document still cites the old path.

**OBJ-3 — the prune rule reaches its new audience (row 1a's header-note item, discharged by deletion on Langston's Q5 condition).** With `issues_deep.py` gone, the next prune is done by hand against `RUNNING_ISSUES.md`. The C-6 rule (`RUNNING_ISSUES.md:10816`: *"a status word is never a prune reason"* and its four positive clauses) goes as a short reading note in that file's own top-of-file header block, beside the status key and location notes, citing `#1114`. The discharge is recorded on `#1114` citing Langston's ruling AND that header line; deletion alone does not discharge it.
- **PROOF:** the header line quoted at the close ref; the `#1114` note quoted, naming both citations.

**OBJ-4 — the folder gets a System Impact Map entry** stating what remains (`batch_ids.py` and its test, and what the test controls), what was removed and where it is logged, that the two inventory documents are frozen with no code writer, and the new home of the decisions register. **In the same commit as the deletion, `SYSTEM_IMPACT_MAP.md:1345` and `:1346` are corrected** (`unify.py` is no longer a consumer; the pin's description loses the import arm) — Langston r1, a content update in this batch, not a later one.
- **PROOF:** the entry quoted at the ref; each file it names exists (or is named as removed) at the same ref.

**OBJ-5 — the pointers that describe the scripts tell the truth.** `PRE_LIVE_SPRINT.md:21` (its sentence naming row 1c), the `#1119` entry, and the sprint plan row 1c status. The two frozen snapshots are NOT edited beyond a one-line pointer if Langston asks for one (they are frozen).
- **PROOF:** each line quoted at the ref.

**OBJ-6 — the database map stops listing deleted scripts** at its next weekly regeneration Not forced by hand: the map is generated.
- **PROOF:** the first regeneration after the close commit, read for the folder. This is an observation that falls after the close; it is carried as an open-at-close item on `#1119`, owner CC-A, cleared by that regeneration.

## 4. RULINGS (all questions answered; PROVISIONAL on the §1a census until Langston confirms them at r2 — PM, 1586792157740802069)

- **Q1 — DELETE** (Langston r1, 1586791100012826627; vacates his 2026-09-30 §10f Q34). The "cannot be re-run" leg is struck from the basis (§0).
- **Q1 addendum (r0.1, root derived from the script's location)** — moot under deletion.
- **Q2 — KEEP** `batch_ids.py`, its test and its CI step, disposition (1); delete only the test's `1c` block.
- **Q3 — PM** (1586790038170239060): `1-system-manual/pm/decisions/kyle_decisions.json`, byte-identical, plus one `pm/INDEX.md` line; Langston adds blob-hash equality to the proof.
- **Q4 — ARCHIVE all six** data files, `clusters.py` and `sort_sheet.json` included, as provenance.
- **Q5 — YES, with the condition** that the C-6 rule lands in `RUNNING_ISSUES.md`'s header block and `#1114` cites both (OBJ-3).
- **CHANGES-NEEDED before Step 2 closes** — the test's reads of five deleted scripts and the two map lines (OBJ-1b, OBJ-4). The Step-2 reader census must show this closed.
- **SENT BACK (Langston 1586792038702129203)** — items 1-4 answered in r0.1 (`689f34d0e`) plus the two commits r0.1 missed (r2); item 5, the entry-point census, is §1a (r2). Nothing is deleted until he confirms the rulings at r2.

## 5. OWNERSHIP AND COORDINATION

- The two inventory documents belong to `PHASE_19_PLAN` row 3n.x (owner CC-B, frozen by CC-C). This batch does not edit them. I will call the folder in the channel before Step 3 ("I've got `scripts/inventory/`").
- `kyle_decisions.json` was written by NEW Claude; the move keeps its content byte-identical.
- No new batch or plan row: every item is already in row 1c or `#1119`.

## 6. RISKS

- **Deleting a script someone still runs by hand.** The Step-2 census reads the session transcripts index and the scheduled-task lists for invocations since 2026-10-10; a hit goes back to Langston before that script is cut.
- **A citation to the old register path is missed.** The OBJ-2 search runs at the close ref, over the whole repo, with the old path as the pattern and a control.
- **The test edit weakens the control.** OBJ-1b's proof diffs the test and counts the dropped assertions, so any removal outside the `1c` block fails the objective.
- **Deleting the files before the test edit lands.** The deletion and the test edit ride ONE commit; a commit that deletes without the edit reddens CI.
