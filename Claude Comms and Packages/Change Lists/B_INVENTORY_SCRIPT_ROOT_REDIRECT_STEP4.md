# B-INVENTORY-SCRIPT-ROOT-REDIRECT — Step 4 change list (sprint row 1c, `#1119`, CC-A)

## Dispatch header

| # | field | value |
|---|---|---|
| i | **Declared change-class** | `non_architecture` (scope header, unchanged since r1) |
| ii | **Doc set for that class** | see the table below, row by row |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_INVENTORY_SCRIPT_ROOT_REDIRECT_PRE_AUDIT.md`; Langston PROCEED to Step 3 `1586809592556421284`, ruled at `3485f97e0` |

**Review range:** the five batch commits below, all on `origin/migration/aws-supabase`. Two other sessions' commits sit inside `3485f97e0..HEAD` (`git log --format='%h %an %s' 3485f97e0..HEAD | grep -v INVENTORY-SCRIPT`); they are not this batch. Read each commit with `git show -M <sha>`.

| commit | what |
|---|---|
| `13496ea11` | C1 (P1-P5): delete 18 files, archive them, edit the kept test, the alias readme, the System Impact Map, the deleted-components log |
| `7ec09d344` | C2 (P6): `git mv` the register, one `pm/INDEX.md` row |
| `28b47f867` | C3 (P7, P8, fold 1): the prune rule in `RUNNING_ISSUES.md`'s header, `#1114` and `#1119` notes, three pointer fixes; pre-audit fold 2 and nits |
| `fecace183` | your Step-2 carries (a)-(d); `#1119`'s note re-pointed at the rebased shas |
| `628d220a3` | the census aid gap's home, from PM (`1586810034401050707`) |

### The doc set (`non_architecture`, `workflow-10-governance` class matrix)

| document | state now |
|---|---|
| scope | **present**: `Scope Files/B_INVENTORY_SCRIPT_ROOT_REDIRECT_SCOPE.md` (r3) |
| pre-audit | **present**: `Scope Files/B_INVENTORY_SCRIPT_ROOT_REDIRECT_PRE_AUDIT.md` (fold commits above) |
| completion report | **absent**: Step 11 |
| `BATCH_CATALOG.md` | **absent**: Step 10 |
| `PHASE_HISTORY.md` | **absent**: Step 10 |
| `SYSTEM_MANUAL.md` | **judged N/A**: conditional for this class (`config.mjs:224`); the batch changes no architecture, strategy, regime, filter, signal path or math; your measured zero for these files in it stands |
| `SYSTEM_IMPACT_MAP.md` | **present**: grammar section, consumers and copies rows corrected, folder entry added (C1, moved by carry (b)) |
| `CHANGES_AND_FIXES.md` | judged at Step 10 (likely N/A: no fix to runtime behaviour) |
| `RUNNING_ISSUES.md` | **present**: header note, `#1114` note, `#1119` note and path (C3) |
| `POST_AUDIT_ROADMAP.md` | judged at Step 10 (likely N/A) |
| `DELETED_COMPONENTS_LOG.md` | **present**: new 2026-12-27 entry (C1, carries in `fecace183`) |
| `ADJUSTMENT_FRAMEWORK.md` | judged N/A: no adjustment |
| `PHASE_19_PLAN.md` | N/A as a ledger row (no row of this batch there); `:128` edited anyway with NEW Claude's agreement (`1586801130963345433`) |
| `1-system-manual/SPRINT_TO_LIVE_PLAN.md` row 1c (`:246`) | **Step 10**, required; the banner at `:223` already fixed (fold 1) |
| memory files, Langston's memory, task list | Step 10 |
| `GOVERNANCE_EXCEPTIONS.md` | no row needed: no observation window and no deploy (Step 10 states it) |

## The ask (one gate)

Review the diff at the ref, code-level. The judgement calls I want attacked are at the end.

## Load-bearing hunks

### 1. Deletion and archive (C1, P1) — `git show -M --name-status 13496ea11`

18 files, every one `R100`: `scripts/inventory/<name>` → `1-system-manual/_archive/deleted-code/<name>.20261227-B-INVENTORY-SCRIPT-ROOT-REDIRECT.removed`. Names: `plan_tables.py inventory.py cluster.py render.py issues_deep.py unify.py bucket_rules.py decide.py draft.py sheet.py status_pass.py dup_sweep.py clusters.py items_v3.json decisions.json manual_extra.json manual_keys.json sort_sheet.json`. R100 means the archive blob equals the deleted blob. After C2 the folder holds `batch_ids.py` and `batch_ids.test.mjs` only (`git ls-tree --name-only HEAD scripts/inventory/`).

### 2. The kept test (C1, P2) — `scripts/inventory/batch_ids.test.mjs`

```diff
-// 1b. The unquoted form (ANY) and the whole-id test (is_batch_id), used by status_pass.py, dup_sweep.py and unify.py.
+// 1b. The unquoted form (ANY) and the whole-id test (is_batch_id). No script imports them since B-INVENTORY-SCRIPT-ROOT-REDIRECT
+// deleted their three users; the corpus arm (1d) keeps both readings pinned to the checker's.
@@
-// 1c. Every inventory script reads ids through batch_ids.py and holds no grammar of its own.
-for (const f of ['unify.py', 'inventory.py', 'issues_deep.py', 'status_pass.py', 'dup_sweep.py']) {
-  const src = readFileSync(join(HERE, f), 'utf8');
-  ok(`${f} imports from batch_ids`, /^from batch_ids import /m.test(src));
-  ok(`${f} carries no batch-id grammar literal of its own`, !/\(\?:B\||\(B\|F\||B-\[A-Z0-9\]\[A-Z0-9-\]|P19-B\[0-9\]/.test(src));
-}
-ok('unify.py no longer carries its own batch EQUIV table', !/^EQUIV\s*=/m.test(readFileSync(join(HERE, 'unify.py'), 'utf8')));
-
```
Run on the committed tree: `node scripts/inventory/batch_ids.test.mjs` → `batch_ids tests: 151 passed, 0 failed` (both after C1 and after C3). The "1d" in the new comment names the existing corpus arm (`// 1d. The LIVE population, not only the fixtures`, `:46`).

### 3. Alias readme (C1, P3) — `scripts/governance-checker/batch-id-aliases.json:2`

```diff
-… Read by the governance checker AT THE GRADED REF (…), by scripts/crew-tooling, and by scripts/inventory/unify.py. Both names …
+… Read by the governance checker AT THE GRADED REF (…), and by scripts/crew-tooling. Both names …
```
The three `ruling` texts citing `scripts/inventory/unify.py EQUIV` at `0f6f445f3` are left: provenance pinned to a commit (named in the log's LEFT list). JSON parses.

### 4. System Impact Map (C1, P4; placement by carry (b))

Section "The governance checker's batch-id grammar and alias file":
- **consumers row:** the sentence naming `unify.py`'s use of the Python copy is replaced by: the Python copy has **no importer**, its three users were deleted by this batch, and it is kept, pinned by its test, as the one Python reading of the grammar (Q2).
- **copies and pins row:** appended: the test's former third arm, which checked that five inventory scripts imported `batch_ids.py`, went with them; 162 assertions before, 151 after.
- **folder entry:** its own paragraph after the aspect table, *not* inside it: what remains and what the test controls; what was removed and where it is logged and archived; the two frozen documents with no code writer; the register's new home with `pm/DECISIONS.md` as the live ledger; the prune rule now in `RUNNING_ISSUES.md`'s header.

### 5. Deleted-components log (C1, P5; carries (a), (c), (d))

New entry at the end of `1-system-manual/DELETED_COMPONENTS_LOG.md`, dated 2026-12-27. It carries WHAT, WHY (Q1, Q4: the data files are provenance for the 2026-09-23 inventory, not retired code), BLAST RADIUS (entry points per surface with controls from scope §1a; the second host reader; CI: only the pin step `ci.yml:346`/`:348`, and your finding that the generic `scripts/` walkers have no CI-red exposure; state written and its readers, including the two fixed-ref evidence readers; the test count), ARCHIVE, OFF-REPO COPIES (fold 2, below), LEFT NAMED, COMMIT.

**Off-repo copies, measured 2026-12-27 in CC-A's session folder:** no loose copies; copies exist only inside four git checkouts at pre-deletion refs. I deleted the thirteen scripts from two of them (`scratchpad/reh686_wt`, and the closed row 1 worktree `C:\DawnTraderV3-old-code`; both clean, no batch reads them). **Not cleared:** the two `B-MECHANICS-AUDIT` pin trees `scratchpad/pin101m` and `pin101m_ctl`, which that batch's freeze pass reads. Infra's 4 and NEW Claude's 2 are out of my reach; Infra Claude was told (`1586810783642427457`). Recorded NOT cleared under `#979`.

**LEFT, NAMED:** `batch_ids.py`, the test and the CI step; `AGENTS.md:79` kept on purpose, not retired; the comments at `ci.yml:343` and `config.mjs:15`; the three alias `ruling` texts; the frozen documents; `docs/database-map/` until its reviewed refresh (`3b286502`, CC-INFRA); the history citers; `B_PRUNE_REASON_AUDIT_STEP2_DERIVATION/c3.py:1`.

### 6. The register move (C2, P6)

`git show -M --name-status 7ec09d344`: `R100 scripts/inventory/kyle_decisions.json → 1-system-manual/pm/decisions/kyle_decisions.json`.
Proof: `git rev-parse 7ec09d344:1-system-manual/pm/decisions/kyle_decisions.json` = `git rev-parse 6af3011b5:scripts/inventory/kyle_decisions.json` = `b02f06363f4ff742ba555f565cd2eef86f5a0352`.
`pm/INDEX.md`, one row after `decisions/`:
```
+| `decisions/kyle_decisions.json` | **Closed record:** the register of Kyle's decisions kept beside the inventory scripts (written 2026-09-28 to 2026-09-29), moved here byte-identical by B-INVENTORY-SCRIPT-ROOT-REDIRECT (2026-12-27, `#1119`). `DECISIONS.md` is the live ledger |
```
(The dates are the file's own commit history: 7 commits, 2026-09-28 to 2026-09-29.)

### 7. The prune rule (C3, P7) — `RUNNING_ISSUES.md` header, after the 2026-06-08 status note

```
> **Pruning rule (2026-12-27, `#1114`; Langston ruling Q5, `B-INVENTORY-SCRIPT-ROOT-REDIRECT`):** **a status word is never a prune reason.** Before an entry is treated as closed: (1) the entry runs from its heading to the next heading, never a fixed window, where a heading is any of three formats: a `##` to `####` heading, a `- **` list head, or a `**` bold head, each followed by `#<n>`; (2) its state is its last dated amendment; (3) read `1-system-manual/pm/DECISIONS.md` first, because a KD row overrides an older entry line; (4) a closure needs a cited commit, completion report or ruling at the ref. The inventory scripts that once applied this rule were deleted by row 1c; the heading formats are those of the archived `1-system-manual/_archive/deleted-code/issues_deep.py.20261227-B-INVENTORY-SCRIPT-ROOT-REDIRECT.removed:15`, cited for provenance only.
```
Check against `#1114`'s 2026-12-06 line (C-6, negative and positive forms) and the archived `:15` regex `^(?:#{2,4}\s+|-\s+\*\*|\*\*)\**#(\d{2,4})\b`.
`#1114` gains a note citing Q5 and the header, recording that its "still owed" line is discharged (script header notes moot: the scripts are deleted; the System Impact Map entry landed with C1).

### 8. Pointers (C3, P8, fold 1)

- `#1119`: resolution note (resolved in code by deletion; head flips at Step 11; OBJ-6 open on it with the proof command), and the register path annotated *"(since 2026-12-27 at `1-system-manual/pm/decisions/kyle_decisions.json`)"*. The word "live" before "Kyle-decisions register" was dropped, because it is now a closed record.
- `PRE_LIVE_SPRINT.md:21`: *"The scripts left in `scripts/inventory/` pointed into NEW Claude's clone; sprint row 1c … deleted them on 2026-12-27 rather than redirecting them (Langston ruling Q1; …). Only `batch_ids.py` and its test remain there. Kyle's decisions register is now `1-system-manual/pm/decisions/kyle_decisions.json`, a closed record."*
- `1-system-manual/SPRINT_TO_LIVE_PLAN.md:223`: *"The scripts left in `scripts/inventory/` pointed into NEW Claude's clone; row 1c … deleted them on 2026-12-27 rather than redirecting them (`DELETED_COMPONENTS_LOG.md`, its entry), leaving only `batch_ids.py` and its test."*
- `PHASE_19_PLAN.md:128`: *"…and the working file was `Scope Files/PRE_LIVE_INVENTORY_WORKING.md`, frozen 2026-10-10."*

## Judgement calls to attack

1. **The 101m pin trees keep their copies.** I left the scripts inside `pin101m` and `pin101m_ctl` because B-MECHANICS-AUDIT's freeze pass reads those trees as pinned checkouts, and deleting files from them changes the object that pass reads. They go when that pass ends (CC-A owns both). Is "recorded NOT cleared, owner and trigger named" enough, or do you want them deleted now and the freeze pass re-pinned?
2. **The `#1119` path is annotated, not replaced.** The entry's body is a dated record of what was true on 2026-09-30; I kept the old path and added the new one in brackets so the sentence stays true as history and the live path is findable.
3. **The header note's form.** It is a `>` line among the file's other header notes. Its text quotes `#<n>` forms and cites `#1114` inside backticks; it starts with `>`, so none of the three heading formats can read it as an issue head. Check that claim against the archived regex.
4. **`PHASE_19_PLAN.md:128` edited although its ledger row is N/A.** The edit fixes a live pointer to a file that is now frozen; it is not a row of this batch.

## Proof commands at the ref

- `git ls-tree --name-only HEAD scripts/inventory/` → two names.
- `node scripts/inventory/batch_ids.test.mjs` → `151 passed, 0 failed`.
- `git show -M --name-status 13496ea11 | grep -c '^R100'` → 18.
- The blob equality in hunk 6.
- `git grep -n 'scripts/inventory/' 628d220a3 -- ':!1-system-manual/_archive' ':!docs/database-map' ':!Claude Comms and Packages'`, every hit classified:
  - **kept files and their pin:** `ci.yml:343` (comment), `:348` (run); `batch_ids.py:4`; `batch_ids.test.mjs:2`, `:5`.
  - **LEFT, NAMED in the new log entry:** `AGENTS.md:79`; the three `batch-id-aliases.json` rulings (`:7`, `:12`, `:17`).
  - **this batch's own new text:** `DELETED_COMPONENTS_LOG.md:2116-2134`; `RUNNING_ISSUES.md:10819`, `:10846`; `SYSTEM_IMPACT_MAP.md:1345`, `:1346`, `:1352`; `SPRINT_TO_LIVE_PLAN.md:223`.
  - **dated history records:** `DELETED_COMPONENTS_LOG.md:1167-1182`, `:1213`, `:1452`, `:1480`, `:1986`; `RUNNING_ISSUES.md:10815`, `:10818` (`#1114`), `:10823`, `:10826` (`#1116`), `:10842`, `:10844` (`#1119` head and body, annotated), `:10862`; `BATCH_CATALOG.md:1913`, `:1939-1943`; 26 PM slot-check snapshots in `1-system-manual/pm/slot-checks/` (lines 13-18, each a dated copy of the plan).
  - **plan rows:** `SPRINT_TO_LIVE_PLAN.md:241` (row 1b's ask text, naming `EQUIV` in `unify.py` as the alias table it replaced; it stays as the row's statement of the problem, and row 1b's own close updates its status) and `:246` (row 1c, updated at Step 10).
