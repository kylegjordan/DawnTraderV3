# B-BATCH-ID-ALIAS-GRAMMAR — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Row 1b · owner CC-A (OLD Claude) · change-class: non_architecture (as declared in the scope) · Step 2, r1.**
**Scope:** `B_BATCH_ID_ALIAS_GRAMMAR_SCOPE.md`, APPROVED by Langston (`1586701801556803727`) and confirmed PROCEED TO STEP 2 on r4 (`1586703364585164913`), his Step-2 carries C-1..C-3 folded at `efe91cd08`.
**Read at:** `origin/migration/aws-supabase` @ `428e8265fa46b014e7f2ebf7bb3d748337bc6854` unless a line says otherwise. Every `path:line` is from that ref.
**r2 (this revision):** closes PM's five form gaps (`1586710020073066598`) — §3a hop census and removal census, §6 runs for `inventory.py`, `gov-checklist.mjs`, `closeout.mjs`, the cannot-see lines of all three aids, and the P-4/P-10 back-references (A-10, A-11).

---

## 0. PREVIOUSLY STATED vs NOW (read this first)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| D-1 | Scope §1 and OBJ-5: *"up to 19 ids / 339 commits newly gradeable in one tick … the B-GOV-2 88-alert shape."* | **19 post-cutoff ids / 341 commits are gradeable in principle, but the tick enrols batches only from its last 300 commits.** At this ref that window (oldest commit 2026-12-26T18:36+01:00, about 18 hours) holds **2 of the 19 ids** (`R-XSTOCK-PATTERN-TYPE`, `P19-B-FEEVIABILITY`), **neither with a code commit in the window nor a completion report under its own id, so the tick's batch rules would enrol 0 today.** | `poller.mjs:532` `gitFetchAndLog(n = 300)` and `:539` `git log <sha> -n300`; enrolment then needs a CODE commit (`computeBatchStates`, `:57-93`) and `applyCutoff` (`:99-100`). A batch enters grading when it has a commit in the window AND either a code commit there (`lastCode`) or a completion report first added on or after the cutoff, which `anchorClosedBatches` pins as `lastCode` (`:113-119`) even when the batch has no code commit in the window. Scope §1 counted the whole post-cutoff history. **The plan-line rule and the weekly census read whole documents and are NOT window-limited (finding A-4), so OBJ-5 still measures them; the 88-alert shape is not ruled out for those legs.** |
| D-2 | Scope §1: `R-<NAME>` 4 ids / 55 commits; total 339. | `R-<NAME>` 4 ids / **57**; post-cutoff total **341**. | The enumeration reads a subject whose first character is `[` (as the checker's own extractors do — Langston's scope check returned `[B-GOV-4]` → `B-GOV-4`). Two `R-SBT-XSTOCK-PUBLISHED-BASELINE` subjects lead with `[`: `24fd22926`, `18cfcafae`. |
| D-3 | Scope §1: `reorg-B<n>` 8 ids / 29 commits. | Whole history **12 ids / 79 commits**; the 4 extra ids (`reorg-B2`, `reorg-B2.1`, `reorg-B2.2`, `reorg-B3`; 49 commits) and one `reorg-B3.1` commit are **entirely before the cutoff**. Post-cutoff is unchanged at 8 ids / 29. | OBJ-3 asks for the whole history (scope OBJ-3); §1 counted since the cutoff. |
| D-4 | Scope §5a: *"OBJ-5's PASS reads an observation window on staging (the checker is a staging timer)."* | It is a staging timer, but it runs from **its own checkout** (`/opt/governance-checker/DawnTraderV3`), which **fast-forwards from `origin` at every tick** (unit `ExecStartPre … fetch` + `merge --ff-only`). **`dt-deploy` never touches that checkout.** Activation is the first tick after the commit reaches `origin`, not a deploy. | Read on staging: `systemctl cat governance-checker.service` (WorkingDirectory, two ExecStartPre lines); `/usr/local/bin/dt-deploy` has no reference to that checkout (grep `governance\|/opt/`: 2 hits, line 151 a comment, line 493 the deploy-notice alert). The one thing a deploy CAN disturb is the checker's alert writes, which run through the app tree (finding A-7). |
| D-5 | Scope §2 consumer list (r4). | **Five more readers of the grammar:** `checker.mjs:338` `planRowsByBatch`, `checker.mjs:421` `CELL_ID` (a third literal copy of the grammar), `census.mjs:396` and `:472-473` (plan-row readers), and three literal copies outside the checker: `scripts/inventory/inventory.py:15`, `scripts/inventory/unify.py:16`, `comms-infra/langston-memory/bin/langston_memory.py:39`. | The full census below (§3). |
| D-6 | Langston r4 control: *"the other two equivalences are document-safe — `P19-REORG-B2.3` …"* | True for those two, but **two reorg ids have the reverse problem:** `REORG_B3.3_SCOPE.md` and `REORG_B3.3X_SCOPE.md` are found by `batchIdToFileRegex('reorg-B3.3')` / `('reorg-B3.3x')` and **not** by the canonical `P19-REORG-B3.3` / `P19-REORG-B3.3x`. | OBJ-3 output, rows `reorg-B3.3` and `reorg-B3.3x`. Strengthens C-1: the lookup must try the canonical id **and every alias**, in both directions. |

---

## 1. THE SIX SOURCES — which were read

| # | source | read | result |
|---|---|---|---|
| 1 | **Code** at the ref | `config.mjs` (`:15-33` patterns, `:43` `extractBatchId`, `:56` `parentBatchId`, `:77` `extractLeadingBatchId`, `:89` `batchIdToFileRegex`, `:113-127` `DOCS`, `:296` cutoff default), `poller.mjs` (`:22`, `:57-93`, `:99-100`, `:113-120`, `:164`, `:249-375`, `:532-541`, `:618-661`, `:699` `loadExceptions`, `:872-905`, `:1136-1143`), `checker.mjs` (`:18-23`, `:114`, `:122`, `:137-170`, `:172-185`, `:216-218`, `:338`, `:421`, `:490`, `:556-570`), `census.mjs` (`:30-31`, `:67-73`, `:392-400`, `:469-476`, `:541`), `unify.py:12-22`, `inventory.py:15`, `gov-checklist.mjs:24-36`, `closeout.mjs:27`, `test-slot-check.mjs:12`, `langston_memory.py:39` | findings A-1..A-9 |
| 2 | **Runtime** | staging: `systemctl cat governance-checker.service` (unit + `20-auto-redeploy.conf` + `go-live.conf`), `systemctl list-timers`, `governance-checker.timer` (`OnUnitActiveUSec=30min`), checker checkout HEAD (`f138f932a` at 11:15Z, `c63657cfd` at 11:40Z — it follows `origin`), `/usr/local/bin/dt-deploy` grep | D-4, A-7. The cutoff the box uses, `2026-06-24T12:07:01Z`, lives only in the drop-in `go-live.conf`; `config.mjs:296`'s default is `2026-06-23T00:00:00Z`. |
| 3 | **`SYSTEM_IMPACT_MAP.md`** | the alerting-path entries (`:1106-1114`, the checker as a writer, `B-GOV-INTEGRITY-0` ref-correct reads at `:1110`), the active-plan component (`:1313-1319`, the checker as a reader of the plan), the Monday gate (`:1325-1335`) | ⚠️ **GAP: no SIM entry describes the batch-id grammar or the alias table as shared state**, though four tools and two crews read it. Plan P-12 adds one at Step 10. |
| 4 | **`SYSTEM_MANUAL.md`** | grep `governance checker\|governance-checker\|BATCH_ID_PATTERNS` → 0 lines | Not a gap: the checker is governance tooling, outside the System Manual's scope (`CLAUDE.md` §9 rule 4: architecture, strategy, regime, filter, signal pipeline, quantitative maths). Stated, not skipped. |
| 5 | **Ledger + batch reports** | `RUNNING_ISSUES` `#1116` (this batch's home; F-G/T-, alias-SSOT ruling; the 2026-10-07 `R-*` fold), `#341` (`reorg-B<n>`), `#350` (mid-subject false positives, B-GOV-4), `#449` (fail-loud graded-ref reads); `BATCH_CATALOG`/completion reports for `B-GOV`, `B-GOV-4`, `B-STATUS-BOARD`, `B-PLAN-CURRENCY-CHECK` via `history.mjs` | No decision this batch would reverse. `CELL_ID`'s divergence is deliberate and recorded in its own comment (A-3). |
| 6 | **`bridge/canonical/`** | `git grep -il "governance.checker\|BATCH_ID_PATTERNS\|batch.id"` → **0 files**; positive control `git grep -il regime` → 10 files | **No coverage.** Expected: the checker was built 2026-06-17 (`B-GOV`), after the pre-governance corpus. |

---

## 2. ENTRY POINTS — enumerated first, repo-wide

| entry point | what it runs | reads the grammar? |
|---|---|---|
| `governance-checker.timer` (30 min) → `governance-checker.service` | `node scripts/governance-checker/poller.mjs` from `/opt/governance-checker/DawnTraderV3` | **yes — the grader** (`poller.mjs:64`), and inside its tick the Monday census (`census.mjs`) and the plan-line rule (`checker.mjs:338`) |
| `governance-checker-heartbeat.timer` → `heartbeat-check.mjs` | liveness of the poller | imports `config.mjs` (`:26`), **no batch-id function** |
| `governance-checker-heartbeat-failed-notify.service` | notification on heartbeat failure | no |
| by hand | `backtest.mjs` (`recentBatchIds`, display only), `ledger-rows-preview.mjs` (`computeBatchStates`), `exceptions-preview.mjs`, `plan-lines-preview.mjs`, `census.mjs` CLI | first two yes; last three import `config.mjs` for other tables |
| by hand, crew tooling | `scripts/crew-tooling/gov-checklist.mjs`, `closeout.mjs`; `scripts/pm/slot-check.mjs` (`idsInCell`), `test-slot-check.mjs` | yes (`batchIdToFileRegex`, `idsInCell`); `test-slot-check` only `PLAN_LINE` |
| by hand, inventory | `scripts/inventory/unify.py`, `inventory.py` | their own copies (A-5) |
| Helsinki, Langston's memory writer | `comms-infra/langston-memory/bin/langston_memory.py` | its own copy (A-6) |

**Exactly one scheduler grades** (the poller). The heartbeat schedules a liveness check only, so no mutual-exclusion check is owed for grading. ⚠️ **A co-tenant of the checker's checkout, not a grader:** the weekly database-map job (`dt-db-map-weekly.service`, `comms-infra/staging/dt-db-map-runner.mjs:8`) uses `/opt/governance-checker/DawnTraderV3` as its repo and runs `git fetch` into it (`:67`) and `git archive` from it (`:74`, `:87`); its unit grants write to that `.git` only (`:15`). It never touches the working tree and reads no batch id, so it cannot change grading; a fetch overlapping the poller's own fetch can at most fail one tick's ExecStartPre, which the next tick repeats. Recorded so the OBJ-5 activation read knows the checkout has two writers.

---

## 3. AUDIT FINDINGS

**A-1 — The tick enrols from a 300-commit window.** (`poller.mjs:532`, `:539`, called at `:1050`.) `computeBatchStates` creates a batch for ANY window commit with a leading id; it survives `applyCutoff` only with a code commit in the window or a completion report first added on or after the cutoff (the `anchorClosedBatches` pin, `:113-119`) — so a governance-only commit plus a post-cutoff report is enough. Activation enrols only those ids; everything older is reached only through the orphan sweep (`poller.mjs:1233`) and the whole-document legs (A-4). The window itself is row 1j's subject (`B-GOV-ENROLMENT-WINDOW-OBJECT`, mine, QUEUED in the plan); this batch does not change it, and the dry run reads whatever window is live at the activation ref. Consequence for OBJ-5: the dry run is taken **at the activation ref**, not today, because the window moves with every push (the `ledger-rows-preview.mjs` header states the same caveat).

**A-2 — Document lookup is filename-side and does not follow an alias.** Confirmed both directions by the enumeration: `F-G-1`'s pre-audit exists only as `B_GRID_REPRESENTABILITY_PRE_AUDIT.md`; `F-G-2`'s scope only as `B_EXIT_TRANSACTABLE_SIDE_SCOPE.md`; `reorg-B3.3`/`reorg-B3.3x` scopes only as `REORG_B3.3_SCOPE.md`/`REORG_B3.3X_SCOPE.md` (D-6). Every lookup site: `checker.mjs:172-178` `findGlobDoc`, `:181-186` `findEntryDoc`, `:216-218` `completionReportCommitTime`, `:490` `scopeCommitTime`, `:570`, `census.mjs:541`, `gov-checklist.mjs:36`, `closeout.mjs:67,181,193`.

**A-3 — `CELL_ID` is a third literal copy of the grammar, and it has already diverged.** `checker.mjs:421`, introduced by `B-STATUS-BOARD` (`7688177f6`, 2026-10-21). Its comment (`:419-420`) records the divergence as deliberate: *"EVERY config grammar form … plus the F-G-\* form it lacks … and the PAPER-RESET-\* procedure name."* So today the plan reader parses `F-G-1` while the commit grader cannot. Read by `idsInCell` (`:422`) and `scripts/pm/slot-check.mjs:201`. After this batch every form lives in `BATCH_ID_PATTERNS`, so the reason for the copy is gone.

**A-4 — Plan-row readers use the leading extractor.** `checker.mjs:338` `planRowsByBatch(planText, extract = extractLeadingBatchId)` (the plan-line rule's row map), `census.mjs:396` (`cellClosed`, `:392`), `:472-473` (`listD`, `:469`). A new grammar changes which plan rows map to a batch, and these legs read the whole plan, not a window. **They are inside OBJ-5's would-mint set**; the scope's OBJ-5 named the tick's batch rules only.

**A-5 — Two inventory copies.** `inventory.py:15` `NAME_PAT` and `unify.py:16` `NAME`, both `` `((?:B|P\d+|T|F)-[A-Z0-9][A-Z0-9._\-]+)` ``: they read `F-G-1` but not `R-*` or `reorg-B*`. Same family as the alias table this batch moves; one naming source is row 1b's stated purpose.

**A-6 — Langston's memory writer carries a fourth copy.** `comms-infra/langston-memory/bin/langston_memory.py:39` `ID_RE` (references inside his memory text, installed on Helsinki, owned by Infra Claude). It grades nothing; a missed form there means a memory entry is not indexed under that id. **Recommendation: no runtime change in this batch; a parity test in the repo that fails when the two grammars disagree on the fixture ids, so drift is visible. Langston rules (§6 Q5).**

**A-7 — The checker's alert writes run through the app tree.** `poller.mjs:49` `STAGING_REPO = /home/deploy/dawntrader`; every add, resolve and list is `cd ${STAGING_REPO} && npm run -s system-alerts …` (`:618`, `:638`, `:661`). A `dt-deploy` resets and rebuilds that tree, so a deploy overlapping the activation tick can make that tick's writes fail and void the OBJ-5 comparison. **Hypothesis on the mechanism (not measured):** the window is the few minutes of the deploy chain. That is the whole of what a deploy can disturb (D-4), and it is what the `DEPLOY_WINDOWS` row protects (P-11).

**A-8 — The audit aids are blind to every changed file.** All of them sit under `scripts/` (and one under `comms-infra/`), outside the TypeScript programs. `code-refs.mjs` returns *"no top-level declaration found"* for all six symbols although each is declared (positive control: `config.mjs:43`, `:56`, `checker.mjs:338`, `poller.mjs:885`); `census.mjs --path` reports every file *"NOT REACHED from any start file"*. The census in §2 and A-2..A-6 is therefore by hand (`git grep` at HEAD, the index not the filesystem).

**A-9 — Importers of `config.mjs` that use no batch-id function.** `heartbeat-check.mjs:26`, `exceptions-preview.mjs:21`, `ledger-rows-preview.mjs:18`, `plan-lines-preview.mjs:52`, `plan-table.test.mjs:10`, `test-slot-check.mjs:12`. Under A1 (`config.mjs` reads nothing at import) none of them can be broken by the alias file; listed so the claim is checkable.

---

**A-10 — The four id forms, each against the subjects that carry it.** OBJ-3's output (§7) is the audit of P-4: every form's real subjects at the ref (`F-G`, `F-G-1`, `F-G-2`; four `R-*`; twelve `reorg-B*` incl. `reorg-B3.3x`/`B3.3y` lowercase suffixes; four `P19-B-<NAME>` incl. the two-segment `P19-B-DROUGHT-2`). Each P-4 pattern is fixed against that list, and the shuffle test's mutation fixtures come from it, not from hand-written ids.

**A-11 — `CLAUDE.md` §3.0 and `workflow-hotfix/SKILL.md:94` restate id forms by hand.** Both are prose copies of the grammar (blind-spot line 2's class): `CLAUDE.md` §3.0 names `P<phase>-B<n>`, sub-batches, `B-<NAME>` and `B-NEW-NN`, and none of the four forms this batch adds; the hotfix skill (`:94`) restates the extractor's matching behaviour by hand (*"matches a batch-id ANYWHERE in the subject"*), which the leading-token grader no longer shares. Every added form would otherwise need a third prose edit. Read at the ref for this revision; the full text is re-read at Step 3 before editing.

## 3a. HOP CENSUS AND REMOVAL CENSUS (§9.5(a), (a-ii))

**Hop census — per component this batch changes** (repo-wide `git grep` at HEAD, tests included and named):
| component | writes / creates | reads | mutates | deletes | schedules |
|---|---|---|---|---|---|
| `BATCH_ID_PATTERNS` (`config.mjs:15`) | **one:** its declaration (`git grep "BATCH_ID_PATTERNS\s*=\|BATCH_ID_PATTERNS.push\|.splice"` → `config.mjs` only) | `config.mjs:44`, `:79`; `census.mjs:30`, `:69` | **none** (same grep; the array is never pushed or spliced) | **none** | none — read at import by the poller tick and by hand-run tools (§2) |
| the alias file (new, P-1) | **one:** the hand-edited file, by commit | the poller (P-2), census (P-6), `gov-checklist.mjs`/`closeout.mjs` (P-7), `unify.py` (P-8), the drift canary (`DRIFT_LOADED_FILES`) | **none** at runtime (the loader is pure, A1) | **none**; a deletion trips the drift canary and the fail-closed loader | none |
| `CELL_ID` (`checker.mjs:421`) | **one:** its declaration | `idsInCell` `:422` → `scripts/pm/slot-check.mjs:201` | **none** | **none** | none |
| `EQUIV` (`unify.py:17`) | **one:** its declaration | **only `unify.py` itself:** `:38`, `:91`, `:110` | **none** | **none** | none — `unify.py` is run by hand |
| `NAME`/`NAME_PAT` (`unify.py:16`, `inventory.py:15`) | one declaration each | their own files only | none | none | none — both run by hand |

**Removal census — `EQUIV` (P-8 removes the dict from `unify.py`):**
- **Readers of `EQUIV`:** `git grep -n EQUIV` at HEAD, every hit followed. Code readers: `unify.py:38`, `:91`, `:110` — all inside the file that loses it, all re-pointed at the alias file by P-8. Not readers: `obj3_enumerate.mjs:51-54,111` parses the dict as **evidence of the pre-change state** (after P-8 it is re-run with the alias file, and the change is recorded in its header); `B_PRUNE_REASON_AUDIT_STEP2_DERIVATION/c3.py:14` holds its own frozen `ISSUE_EQUIV`/`ALIAS` copy, a closed batch's derivation, not a reader; every other hit is the English word (`USD_EQUIVALENTS`, `EQUIVALENT mutant`, `EQUIVALENCE TEST`). `ISSUE_EQUIV` (`unify.py:21`, `:78`) and `ALIAS` stay — they map issue numbers and inventory keys, not batch ids.
- **State the removed code writes:** none of its own; `EQUIV` feeds the `name`/`key` fields `unify.py` writes to `items_v2.json` (`:133`). That file lands in a **hard-coded scratchpad outside the repo** (`unify.py:12`, NEW Claude's session) and its one repo reader is `bucket_rules.py:8`, which reads it from the same scratchpad (`cluster.py:11` reads `inventory.py`'s output `inventory_raw.json`, the file P-8's `NAME_PAT` change feeds — same mapping, same surviving reader); after P-8 the same keys are produced from the alias file, so every surviving reader sees the same mapping. **No surviving reader loses a value.**
- ⚠️ **Row 1c overlap, not a conflict:** `#1119` (row 1c, `B-INVENTORY-SCRIPT-ROOT-REDIRECT`, mine, next in the chain) re-points `unify.py:11`/`inventory.py:7` and their scratchpad `OUT` to an environment root that fails closed. P-8 touches only the alias read (resolved from `__file__`, scope A2) and the name pattern, so the two edits do not overlap in lines; 1c lands after 1b and inherits P-8 unchanged.

## 4. IMPLEMENTATION PLAN — each item names the finding it falls out of

| P | change | objective | from |
|---|---|---|---|
| P-1 | New `scripts/governance-checker/batch-id-aliases.json`: rows `{alias, canonical, ruling}` (the three `EQUIV` rows plus the `reorg-B<n>` → `P19-REORG-B<n>` rows if Q2 is ruled that way). `config.mjs` gains pure `parseAliasFile(text)` (throws on empty, unparseable, duplicate alias, a row without its ruling) and `resolveBatchId(id, map)` (case-exact). **`config.mjs` reads nothing.** | OBJ-1 | scope A1, A-9 |
| P-2 | Poller reads the file with `showFileAt(gradedRefSha, …)` under the `loadExceptions` fail-loud contract (`poller.mjs:699`, called at `:1143`): missing/empty/unparseable ⇒ the tick refuses and alerts, never grades with no aliases. `DRIFT_LOADED_FILES` (`:885`) gains `batch-id-aliases.json` in the same commit; canary mutation-proved. | OBJ-1 | scope F-2, `#449` |
| P-3 | **Alias-aware lookup at every A-2 site:** a batch's names are its canonical id plus every alias; `findGlobDoc`, `findEntryDoc`, `completionReportCommitTime`, `scopeCommitTime` and the crew-tool sites try all of them. Fixtures: the F-G pair and the `REORG_B3.3` pair, each mutation-proved (remove the alias arm ⇒ the fixture pages), **asserting BOTH directions** — canonical id finding the alias-named file AND alias finding the canonical-named file — because the dry run canonicalises first, so the direction that pages is canonical → alias-named file (Langston's Step-2 forward note, `1586707792683868313`). | OBJ-1 | A-2, C-1, D-6 |
| P-4 | Grammar: `F-G-<n>[a-z]?`; bare `F-G` with a negative lookahead; `R-<NAME>`; `reorg-B<n>(.<n>)*[a-z]?` admitting the lowercase token; `P<n>-B-<NAME>` with the multi-segment tail; left-boundary guard on `:28`; shuffle proof with mutation; `P19-B-DROUGHT-2` whole. | OBJ-2 | A-10 (scope OBJ-2) |
| P-5 | `CELL_ID` (`checker.mjs:421`) is **derived** from `BATCH_ID_PATTERNS` plus the one non-batch form `PAPER-RESET-<n>`, with the same boundaries; a test asserts every pattern line is inside it. The comment's "F-G-\* form it lacks" is removed with the reason. | OBJ-2 (fold, disposition 1) | A-3 |
| P-6 | Census (`census.mjs:67-73`) resolves aliases through the injected loader so one batch is counted once; the plan-row readers (`checker.mjs:338`, `census.mjs:396,472-473`) are re-run on the fixture plan in the tests. | OBJ-4 | A-4 |
| P-7 | Crew tools: `gov-checklist.mjs` materialises both blobs at the ref; `closeout.mjs` reads the working-tree file through the loader and refuses naming it; `test-slot-check.mjs` needs nothing (A-9), stated in its test. | OBJ-1 (F-1) | A-2, A-9, C-2 |
| P-8 | `unify.py`: `EQUIV` removed, aliases read from the file by path resolved from `__file__` (A2); `unify.py:16` and `inventory.py:15` name patterns replaced by one shared expression **pinned by a test** against `BATCH_ID_PATTERNS` on a fixture list (Python cannot import the `.mjs`). | OBJ-1 + fold | scope A2, A-5 |
| P-9 | **OBJ-5 dry run, widened:** at the activation ref, (a) the tick's batch rules over the 300-commit window, (b) the plan-line rule and (c) the weekly census over the whole plan, (d) the lookup-defect class (a would-mint whose document exists under an alias), (e) per batch for the four `P19-B-<NAME>` ids; would-mint minus already-active; clone ref asserted equal to the graded ref. Nothing reaches the live tick until Langston rules on the measured list. | OBJ-5 | A-1, A-4, A-2, D-1 |
| P-10 | `CLAUDE.md` §3.0: the id forms are replaced by a pointer to `BATCH_ID_PATTERNS` and the alias file (names no forms; folds `T-<NAME>`); `workflow-hotfix/SKILL.md:94` likewise. | OBJ-6 | A-11 (scope Q4) |
| P-11 | `1-system-manual/DEPLOY_WINDOWS.jsonl` `open` row for this batch, filed in this commit (§5). | §5a | A-7, D-4 |
| P-12 | Step 10: a SIM component entry for the batch-id grammar + alias file (readers, writers, the drift canary, the fail-closed loader). | governance | source 3 gap |

**UNAUDITED:** none. P-4 falls out of A-10 and P-10 out of A-11 (r1 cited only the scope for both: PM's gap 5). P-10's two documents are read in full again at Step 3 before editing; they hold text, not code.

---

## 5. THE `DEPLOY_WINDOWS` ROW (filed in this commit)

`until_event`: OBJ-5's activation tick — the first checker tick after the activating commit reaches `origin` — and its minted set read and compared with the pre-registered dry run. **`disturbs`:** only a deploy whose chain overlaps that tick (A-7); the checker's own code is not deployed by `dt-deploy` (D-4). `expected_by` and `review_by` are check-in dates, because activation timing is PM's to set against INFRA's 1j2; both are amended when it is set.

---

## 6. AUDIT AIDS RUN (KD-118)

Tree: `HEAD` = `efe91cd08968c6808a7737bef58be39fcb817df4` for the code-search and census runs; uncommitted at the time: my memory mirror and the plan row-1b status line, neither code. History runs: `--ref origin/migration/aws-supabase` (`efe91cd08968`, no fetch).

| aid | command | printed header / result | hits |
|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs <s>` for `extractLeadingBatchId`, `extractBatchId`, `batchIdToFileRegex`, `BATCH_ID_PATTERNS`, `DRIFT_LOADED_FILES`, `parentBatchId` | no ref printed (KD-118 caveat; `git rev-parse HEAD` recorded above); each returns `"error": "no top-level declaration of \"<s>\" found"`, `program_files: 1538` | none — blind (A-8) |
| census | `node scripts/crew-tooling/census.mjs --path <f>` for `config.mjs`, `poller.mjs`, `checker.mjs`, `census.mjs`, `unify.py`, `gov-checklist.mjs`, `closeout.mjs`, `test-slot-check.mjs` | `CENSUS <name> at efe91cd08 + uncommitted changes (working tree)`; every file `NOT REACHED from any start file` | one: `config.mjs` → `[setInterval] server/services/drift-detector.ts:104` — **not relevant:** that file imports no `scripts/governance-checker` module (its `import` lines name no `config.mjs`); a basename match |
| history | `node scripts/crew-tooling/history.mjs <f> --ref origin/migration/aws-supabase` for `config.mjs` (27 commits, 9 batches), `poller.mjs` (36, 11), `checker.mjs` (18, 8), `census.mjs` (21, 6), `unify.py` (1 commit, unattributed: `0f6f445f3`) | headers as quoted | followed: `B-GOV` `3d3dce073`, `B-GOV-4` `48a535294`, `B-STATUS-BOARD` `7688177f6` (A-3), `B-PLAN-CURRENCY-CHECK` `fc2f88112` |
| history (r2) | same command for `scripts/inventory/inventory.py`, `scripts/crew-tooling/gov-checklist.mjs`, `scripts/crew-tooling/closeout.mjs` | `HISTORY … at origin/migration/aws-supabase (9d54e3b14b2d; no fetch performed)`: inventory.py 1 commit, unattributed (`e477dbaa4`); gov-checklist.mjs 1 commit, `B-WORKFLOW-TRIM` (`c0c9ca24c`); closeout.mjs 4 commits, `B-WORKFLOW-IMPROVE` | followed: `RUNNING_ISSUES` `#1119` (cites inventory.py; row 1c, §3a overlap note); `#744` (cites closeout.mjs: the mechanism-not-rule ruling that built it — no bearing on the alias read, not relevant); `DELETED_COMPONENTS_LOG` 2026-09-30 sprint-plan generators (siblings of inventory.py deleted by B-PLAN-CURRENCY-CHECK; inventory.py itself was kept — not relevant) |
| census (r2) | `node scripts/crew-tooling/census.mjs --path scripts/inventory/inventory.py` | `CENSUS inventory.py at 9d54e3b14 + uncommitted changes (working tree)`; `NOT REACHED from any start file`; entry points 0 | none (a hand-run script, §2) |

**"Cannot see" lines, per aid, as printed.**
*Code search* (`unresolved_surfaces`, every run): *"raw SQL strings (table and column names in sql`...` or text queries)"* · *"string-keyed access (obj[name], route strings, config keys, JSON)"* · *"dynamic import() with a computed path, require() of a computed path"* · *"JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program. scripts/ holds most of the JavaScript, including the crew tooling itself"* · *"TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest …"* — the fourth line is why every run returned no declaration (A-8).
*History* (`not covered`, every run): *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids; ledger rows are matched by BASENAME …; former names are proven by one rename …; multi-hop renames are not tested"* — the first clause matters here: the batch ids this batch cannot parse are exactly the ones history cannot attribute, so `unify.py` and `inventory.py` read as unattributed.
*Census:*
- *"type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)"*
- *"shell, Python and systemd files are read for entry-point lines only, never as importers"*
- *"entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)"*
- Not printed, written here as the skill requires: **the aids do not read `scripts/`** — which is every file this batch changes.

**The eight blind-spot lines:**
1. **Two value lists agreeing:** `BATCH_ID_PATTERNS` vs `CELL_ID` vs `NAME`/`NAME_PAT` vs `ID_RE` (`langston_memory.py`) — compared by hand: A-3, A-5, A-6.
2. **Literal copies of a list:** the same four, found by `git grep` (positive control: the grep returned `config.mjs:16-17`).
3. **Properties and fields:** `DRIFT_LOADED_FILES` (an exported array, read at `poller.mjs:885-905`) and `EQUIV` (a dict) — read by hand.
4. **Sibling producers of one label or panel:** the alert keys `gov-*` are minted only by `poller.mjs` (`:296-436`); `heartbeat-check.mjs` mints its own heartbeat keys, not batch keys — read.
5. **What a site MEANS:** `extractLeadingBatchId` (grades) vs `extractBatchId` (display only, `checker.mjs:556-559` → `backtest.mjs:16`) — read; window vs whole-history meaning of the enrolment (A-1).
6. **Error paths:** the alias loader's refusal (P-2) and the crew tools' refusal (P-7) are new error paths, each with fixtures; the existing `loadExceptions` path read at `:1136-1143`.
7. **A library's own behaviour:** N/A — no library involved beyond Node's `RegExp` (lookbehind support is used today at `census.mjs:70`).
8. **Files outside the TypeScript programs (`scripts/`):** all changed files; the whole census is by hand (A-8).

---

## 7. OBJ-3 — THE ENUMERATION (committed with its output)

Script: `Claude Comms and Packages/Batch Completion/B_BATCH_ID_ALIAS_GRAMMAR_EVIDENCE/obj3_enumerate.mjs`. Output: `obj3_output.txt` beside it. **Re-run:** `node "<script>" --cutoff 2026-06-24T12:07:01Z --ref <sha>` from a clean tree at the ref (it refuses if `scripts/governance-checker` differs from the ref, and refuses without `--cutoff` because the box's cutoff is not in the repo).

**Object:** every commit subject reachable from `428e8265f` (**20,906**), committer time. **Instrument:** the checker's own `extractLeadingBatchId` (only subjects it returns null for are classed), `batchIdToFileRegex` + `findGlobDoc` over the ref's listings, `classifyCommit` for code commits. **Control:** `F-G-1` = 68 and `P19-B-PERPFEED` = 50 reproduce scope §1's independent count; no parseable id appears in the table.

| class | ids (whole history) | commits whole / after cutoff | ids with a commit in today's window |
|---|---|---|---|
| `F-G` | 3 | 126 / 126 | 0 |
| `R-<NAME>` | 4 | 57 / 57 | 1 |
| `reorg-B<n>` | 12 (8 after the cutoff) | 79 / 29 | 0 |
| `P<n>-B-<NAME>` | 4 | 129 / 129 | 1 |
| **all** | **23 (19 after the cutoff)** | **391 / 341** | **2 (0 enrolled)** |

Per-id rows (commits, documents by id and by alias, what today's tick would do) are in the output file. **Not batch ids:** 402 other leading tokens the checker cannot parse after the cutoff (5,907 subjects), listed in full in the output — the largest `PM` 915, `Governance` 855, `Memory` 667, `Merge` 527, session tags, `MEMORY_CC_*`, `KD-*`. None is a batch-id form; the list replaces the scope's judgement.

---

**REVIEWER:** claim-only · D-1/A-1 (the tick grades only batches with a commit in the 300-commit window; plan and census legs are not windowed) — what other states are consistent · one hit: a governance-only commit plus a post-cutoff completion report enrols a batch with no code commit in the window (`anchorClosedBatches`) · re-derived y (`poller.mjs:113-119` at the ref; both in-window ids carry no report by id, so 0 holds) — D-1 and A-1 reworded. Other load-bearing claims in this document: **NOT RE-READ** by a fresh reader.

## 8. QUESTIONS FOR LANGSTON AT THIS STEP

- **Q2 (held) — `reorg-B<n>` canonical `P19-REORG-B<n>`.** The enumeration shows 9 of the 12 ids already have `P19_REORG_*` documents and 2 have documents only under `REORG_*` (D-6); with P-3 both are found either way. Owner proposal unchanged.
- **Q3 (held) — fold the `P<n>-B-<NAME>` class.** Unchanged; P-9(e) carries the per-batch would-mint.
- **Q5 (new) — A-6, Langston's memory writer.** Recommendation: a repo parity test only, no change to the Helsinki tool in this batch; Infra Claude told in the channel.
- **Q6 (new) — A-3, `CELL_ID` derived (P-5).** Fold, disposition 1: the copy exists only because the grader lacked F-G; the reason ends with this batch.

---

## 9. PLAIN-LANGUAGE SUMMARY

The governance checker reads the batch name at the start of each change to decide what paperwork that batch owes. The audit found that it only looks at the most recent 300 changes, so switching on the new name rules today would bring almost nothing into grading at once — the alert wave the scope feared is much smaller for that part. But the checker also reads the sprint plan as a whole, and that part is not limited, so it is still measured before anything goes live. The audit also found four more hand-copied versions of the naming rules (one inside the checker, two in the inventory scripts, one in Langston's memory tool); the plan collapses the first three onto the one source and puts a tripwire on the fourth.

**The plan:** one alias file in the checker's folder, read the safe way; every document lookup tries a batch's real name and every alias; the four missing name formats added; the copies removed or pinned; then a full count of what would page, approved by Langston before it is switched on.
