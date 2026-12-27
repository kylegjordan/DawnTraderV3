# B-BATCH-ID-ALIAS-GRAMMAR — Scope (Step 1), r1

**Owner:** CC-A (OLD Claude) · **Date:** 2026-12-27 · **Plan:** `SPRINT_TO_LIVE_PLAN.md` row 1b · **Issues:** `#1116`, `#341` (the id-pattern entry, `#1121`)
change-class: non_architecture
**Status:** DRAFT, for Langston's Step-1 review. Work is offline (repo + tests); nothing reaches the live checker until objective 5 is ruled.

---

## 0. Why this batch exists, in one paragraph

The governance checker decides which batch a commit belongs to by reading the batch id at the start of the commit subject. Its grammar (`BATCH_ID_PATTERNS`, `scripts/governance-checker/config.mjs:15-39` at `8788b5675`) cannot read several id forms the crew uses, so those batches are graded by no checker rule at all: no deadline, no document set, no change-class check, no plan line. Separately, the pre-live inventory script keeps its own list of which names mean the same batch (`EQUIV`, `scripts/inventory/unify.py:17-20`). Langston's ruling on `#1116` (2026-09-30): **the alias table becomes the one naming source, read by both; the historical re-attribution is enumerated, not estimated; the alert set is measured before anything pages; and no new pattern line rides a push on a hypothesis count.**

## 1. The measurement this scope rests on (preliminary; Step 2 re-derives it)

**Object:** commit subjects on `origin/migration/aws-supabase` since the checker's grandfathering cutoff `GOV_CUTOFF=2026-06-24T12:07:01Z` (`git log --since`, all commits reachable from `8788b5675`), **13,794 subjects**. **Instrument:** the checker's own `extractLeadingBatchId` imported from `config.mjs` at `8788b5675` (the grading path), then a class regex on the subjects it returns `null` for. **Positive control:** the same import parses **7,047** of the 13,794, so the instrument reads. **Limit:** this counts LEADING tokens only and only since the cutoff; Step 2 enumerates the full history and the mid-subject references.

| class | distinct ids | commits | ids (commits) | in `#1116` / row 1b? |
|---|---|---|---|---|
| `F-G-<n>` and bare `F-G` | 3 | 126 | `F-G-1` 68, `F-G-2` 51, `F-G` 7 (the parent before the split, e.g. `9e1c133c3` "F-G Step 1 r1") | yes |
| `R-<NAME>` | 4 | 55 | `R-OPENING-RANGE-DEJABREW-EDGE` 36, `R-KRAKEN-OPENING-RANGE` 9, `R-SBT-XSTOCK-PUBLISHED-BASELINE` 9, `R-XSTOCK-PATTERN-TYPE` 1 | yes (the 2026-10-07 note) |
| `reorg-B<n>` | 8 | 29 | `reorg-B2.3` 13, `reorg-B4` 5, `reorg-B3.3` 3, `reorg-B4.1` 2, `reorg-B3.3x` 2, `reorg-B3.3y` 2, `reorg-B3.1` 1, `reorg-B3.2` 1 | yes (`#341`) |
| ★ **`P<n>-B-<NAME>`** | 4 | 129 | `P19-B-PERPFEED` 50, `P19-B-DROUGHT-2` 40, `P19-B-FEEVIABILITY` 22, `P19-B-RENAME` 17 | **NO — a fourth class, found by this measurement** |

★ **The fourth class matters most.** The phase pattern requires a digit after `P<n>-B` (`config.mjs:16`), so `P19-B-FEEVIABILITY` (the #686 preservation batch, scope and pre-audit filed), `P19-B-PERPFEED` and `P19-B-RENAME` (both with completion reports) have never been graded. **Worse, the any-position extractor (`extractBatchId`, `config.mjs:43-49`, used by non-grading callers) returns a PHANTOM for them:** the letter-named pattern matches `B-FEEVIABILITY` inside `P19-B-FEEVIABILITY`. That is the `#350` phantom-id class. **Measured at `8788b5675`:** `extractBatchId('P19-B-FEEVIABILITY #686: custody note')` returns `B-FEEVIABILITY` and `extractBatchId('P19-B-PERPFEED Step 4')` returns `B-PERPFEED`, while `extractLeadingBatchId` returns null for both (control: `B-DB-SIZE-RELIEF Step 9` returns itself from both). What each non-grading caller DOES with the phantom is `HYPOTHESIS` until Step 2 reads every `extractBatchId` caller.

Not batch ids, out of scope by design: session tags (`CC-A` 203, `CC-B` 243, `CC-C` 227, `CC-INFRA` 118), decision rows (`KD-*`), objective and step labels (`OBJ-4`, `Step-4`), `PM-HEARTBEAT`. Step 2 lists every remaining leading token so the exclusion is a list, not a judgement.

**File names already follow a canonical form for most of these:** `F_G_1_COMPLETION_REPORT.md`, `P19_B_PERPFEED_COMPLETION_REPORT.md`, and the reorg batches as `P19_REORG_B2_3_COMPLETION_REPORT.md` (the commit id `reorg-B2.3` and the file id `P19-REORG-B2.3` differ, which is exactly an alias).

## 2. Architectural read (1.a)

- **System Impact Map**, the governance checker paragraph (`SYSTEM_IMPACT_MAP.md:1114`, B-GOV and the B-GOV-2 update, and the later updates at `:1106-1112`): the checker is a systemd timer on staging reading a dedicated clone at `/opt/governance-checker/DawnTraderV3`, writing `governance` alerts through the local `system-alerts` CLI, deduping through its own state file. **The B-GOV-2 first tick flooded the per-turn alert read with 88 backfill entries** (same paragraph), which is why objective 5 measures before paging. Its "4 self-declared inputs" start with the batch id, so the grammar is an input every rule depends on. **No SIM entry covers `scripts/inventory/`** (row 1c owes one); this batch adds the naming source's entry.
- **System Manual:** no coverage of the checker or of batch naming (searched for "governance checker", `BATCH_ID_PATTERNS`, "batch id"; the one hit, `:13395`, is a section-title note). The checker is crew tooling, System Impact Map scope, not System Manual scope; this batch does not add System Manual content and says so at Step 10.
- **Consumers of the grammar** (`git grep` at the ref, tests excluded; a grep is a lead, not the consumer list; Step 2 replaces it with the census and code search, and PM's step check flagged that this read alone does not satisfy skill 1.a — Langston to rule whether deferring it to Step 2 is enough): `config.mjs` (`extractBatchId`, `extractLeadingBatchId`, `parentBatchId`, `batchIdToFileRegex`), `checker.mjs:18,559`, `census.mjs:30,69` (builds its own id regex from the patterns). Consumers of `EQUIV`: `unify.py:38,91,110` only.
- **The governed naming statement** is `CLAUDE.md` §3.0 ("Batch & phase NAMING (governed — the governance checker parses it)"), which lists `P<phase>-B<n>`, sub-batches, `B-<NAME>` and `B-NEW-NN` and none of the four classes above.

## 3. Provenance read (1.b)

Corpora searched: `RUNNING_ISSUES.md` (`#1116`, `#341`, `#350`), `BATCH_CATALOG.md`, the B-GOV scope, `git log -S "BATCH_ID_PATTERNS" --reverse` (not path-limited), `git log --follow --diff-filter=A` on each touched file, and **the completion reports** (`git grep` at the ref for `BATCH_ID_PATTERNS|#1116|EQUIV` over `Batch Completion/`: two hits that bear on this batch, `B_GOV_4_COMPLETION_REPORT.md:13` (OBJ-2, the full-hyphenated-name widening) and `B_CENSUS_OWNERLESS_TRIAGE_COMPLETION_REPORT.md:41` (*"`R-*` ids enrollment-blind → folded into `#1116`"*, the source of the R-* fold); the other two hits are SQL evidence files matching `EQUIV` as text). **Former filenames:** none of `config.mjs`, `census.mjs`, `checker.mjs`, `unify.py` has ever been renamed (`git log --follow --name-status` shows zero `R` entries for each), so the history below is complete under the current names. `bridge/canonical/` predates the checker (built 2026-06-17); not applicable.

**Tier 1 — `BATCH_ID_PATTERNS` and the extractors (behaviour changes).**
- Introduced `3d3dce073` (2026-06-17): *"B-GOV Step-3: governance-checker (deterministic doc-set + deadline detector; inert scaffolding)"*. The file's own header states the intent: *"Must recognize alpha/letter batch-ids (B-NAMES, B-GOV), not only P19-B<n> — the raw 68% tag rate was a parser-coverage artifact"* (`config.mjs:7-10`). So the grammar was built to cover every id form in use; forms that arrived later were not added.
- Widened `48a535294` (2026-06-26): *"B-GOV-4: governance-checker parser + close-before-docset-race repair (#350 + #397)"*, which made the letter-named pattern capture the full hyphenated name and anchored grading to the leading token. `#341` was filed in that batch and *"deliberately NOT folded in"*.
- Widened again by `B-PLAN-CURRENCY-CHECK` P31 (lettered `B-RULES-1e` form, `T-*` form), whose comment at `config.mjs:33-35` reads *"No F-G-* line: that grammar gap is B-BATCH-ID-ALIAS-GRAMMAR (#1116, Langston §10d Q7), not this batch."*
- **Disposition (2): relevant, needs updating to today's intent.** The intent (read every id the crew writes) is unchanged; the id forms grew.

**Tier 1 — `EQUIV` in `unify.py` (behaviour changes: it stops being a definition).**
- Introduced `0f6f445f3` (2026-09-23): *"Pre-live inventory: first categorised draft, every item bucketed, for Langston's review"* (CC-B). The docstring records it as *"equivalences he has RULED are merged explicitly"* (`unify.py:1-8`). It holds three: `B-GRID-REPRESENTABILITY → F-G-1`, `B-EXIT-TRANSACTABLE-SIDE → F-G-2`, `B-ATR-SOURCE-FIX → P19-B8.5l`.
- **Disposition (2).** The table is right; it is in the wrong place (a hard-coded dict inside one script, which row 1c separately shows writes into NEW Claude's clone).

**Tier 1 — `census.mjs` (behaviour changes under OBJ-4).**
- Introduced `fc2f88112` (2026-09-30): *"B-PLAN-CURRENCY-CHECK Step-3 Group 7 (P40-P46, P29): weekly census and mistake pass in census.mjs, dormant behind WEEKLY_CENSUS_ENABLED = MISTAKE_PASS_ENABLED = false"*. Its header states the intent: the weekly plan census and mistake-pattern pass, *"PURE over text, with the git readers injected, so every rule is unit-tested on fixtures"* (`census.mjs:1-3`). Its id grammar is **imported** from `config.mjs` on purpose (`census.mjs:66`, *"config.mjs's grammar, IMPORTED (P43 round-1 correction (3)), token-bounded"*), with a lookbehind that refuses a match preceded by a letter, digit or hyphen (`:69`). Two consequences: the census inherits every new pattern line without a change of its own, and it does **not** produce the `B-FEEVIABILITY` phantom that `extractBatchId` does (the hyphen before `B-` blocks it). The census is live (`WEEKLY_CENSUS_ENABLED = true`, `config.mjs:407`, P62 flip).
- **Disposition (2): relevant, needs updating to today's intent** — the import is the right design and stays; what it lacks is alias resolution, so one batch named two ways counts twice. OBJ-4 adds only that.

**Tier 2 — one-line intent notes (read, not changed):** `checker.mjs` — introduced `3d3dce073` with `config.mjs` (B-GOV Step 3), *"deterministic mechanical core … pure presence/emptiness/citation checks over the repo tree + git history"* (`checker.mjs:1-3`); it consumes the extracted id at `:559` and is not changed: it gets the canonical id from `config.mjs` (1, the batch depends on its behaviour staying the same).  `ISSUE_EQUIV` / `ALIAS` in `unify.py` alias ISSUE numbers, not batch ids; out of scope (1). `batchIdToFileRegex` maps an id to file names with flexible separators; it already handles `F_G_1` and `P19_B_PERPFEED` and is reused, not changed (1). `GOVERNANCE_EXCEPTIONS.md` is the confirmed-row ledger the checker reads; objective 5 may add rows to it (1).

**Already decided, not re-litigated:** leading-token grading (B-GOV-4, `#350`); `GOV_CUTOFF` grandfathering (B-GOV-3); `T-*` pattern (B-PLAN-CURRENCY-CHECK).

## 4. Objectives

Each carries its proof, written now, before any data.

**OBJ-1 — One naming source.** A checked-in alias file (proposed `scripts/governance-checker/batch-id-aliases.json`: alias → canonical id, each row with the ruling that made it) is the only place batch-name equivalences are defined. `config.mjs` loads it and resolves every extracted id to its canonical form; `unify.py` loads the same file and its `EQUIV` dict is removed. The three existing equivalences carry over, plus `reorg-B<n> → P19-REORG-B<n>` if Langston agrees that is the canonical (it is the file-name form).
- **PROOF:** a test that fails if `config.mjs` or `unify.py` contains a literal alias map, plus a test that both resolve `B-GRID-REPRESENTABILITY` to `F-G-1` from the file; mutation: delete a row from the file and both resolutions change. **PASS:** both green and the mutation turns both red. **FAIL:** either script still defines an alias inline.

**OBJ-2 — The grammar reads all four classes, with the existing exact-boundary guards.** New pattern lines for `F-G-<n>[a-z]?` (and the bare parent `F-G`, ruling asked below), `R-<NAME>`, `reorg-B<n>(.<n>)*[a-z]?`, and `P<n>-B-<NAME>`, ordered so `P19-B-FEEVIABILITY` is read whole and never as the phantom `B-FEEVIABILITY` by either extractor.
- **PROOF:** a table-driven unit test: every id in the §1 table parses to itself (or its canonical); `P19-B-FEEVIABILITY` never yields `B-FEEVIABILITY` from `extractBatchId` or `extractLeadingBatchId`; negatives (`CC-A`, `KD-67`, `OBJ-4`, `Step-4`, `Pre-audit`) still return null; every case that passes today still passes (the existing parser tests unchanged). **PASS:** all green. **FAIL:** any phantom or any regression.

**OBJ-3 — The historical re-attribution, enumerated.** For every distinct id in the four classes across the WHOLE history (not only since the cutoff): its commits, whether each commit is before or after `GOV_CUTOFF`, which of scope / pre-audit / completion report exist, and which checker rules would grade it once parseable. `reorg-*` counted separately (row 1b's wording). Lives in the pre-audit.
- **PROOF:** the enumeration script committed with its output, re-runnable at the ref by Langston. **PASS:** every id in the table is accounted for and the counts reproduce. **FAIL:** any estimate in place of a count.

**OBJ-4 — The census sees them too.** `census.mjs` builds its id regex from `BATCH_ID_PATTERNS` (`:69`), so it inherits the new lines; it must also resolve aliases so one batch is not counted twice under two names.
- **PROOF:** a census unit test with a plan row and a report under two aliases of one batch counts one item. **PASS/FAIL:** as stated.

**OBJ-5 — The alert set is measured BEFORE anything pages.** A dry run of the checker's decision functions with the new grammar, against the governance clone's state at a named ref, listing every alert that WOULD mint, each classed as a genuine gap or as covered by a confirmed `GOVERNANCE_EXCEPTIONS.md` row written beforehand (for example a closed pre-checker batch). The new grammar reaches the live checker only after Langston rules on that measured list.
- **PROOF:** the dry-run output committed; the activation commit names it. **PASS:** every would-mint alert is either expected or excepted, and the first live tick mints exactly the expected set. **FAIL:** an unmeasured alert pages, or the first tick differs from the measured set.

**OBJ-6 — The naming rule says where it lives.** `CLAUDE.md` §3.0 lists the id forms; it gains the four classes or, better, a pointer to the alias file and the patterns as the source (so the rule cannot drift from the grammar again). ⚠️ A `CLAUDE.md` edit; Langston to rule the form.
- **PROOF:** the §3.0 text and the patterns agree, checked by eye at Step 4 and by a test that every form named in §3.0 has a pattern. **PASS/FAIL:** as stated.

## 5. Out of scope, stated

- Issue-number aliases (`ISSUE_EQUIV`, `ALIAS`); row 1c moves `unify.py`'s root and output paths, so this batch only changes where `EQUIV` comes from.
- Renaming any past batch, rewriting any commit, or retro-filing missing documents for the newly visible batches. Objective 5 decides, per batch, between a genuine alert and an exception row; filing missing documents for a closed batch is a separate decision.
- The checker's deploy path is its own clone, not the app's `dt-deploy`; activation timing goes through PM (the app deploy freeze to 2027-01-06T21:17Z does not name the checker, so PM decides).

## 6. Questions for Langston

1. The bare parent `F-G` (7 commits, before the split into F-G-1 and F-G-2): grade it as its own id, alias it to nothing (ungraded, stated), or treat it as an umbrella whose children close it?
2. `reorg-B<n>`: canonical `P19-REORG-B<n>` (the file-name form) via the alias file, or a pattern that grades `reorg-B<n>` as written?
3. Is adding the fourth class (`P<n>-B-<NAME>`) to this batch right (disposition 1, the batch depends on it), given the phantom it causes today?
4. OBJ-6: list the forms in `CLAUDE.md` §3.0, or replace the list with a pointer?

**NOT RE-READ by a second reader:** the §1 counts (one instrument, one run, leading tokens only; Step 2 re-derives with a second method) and the effect of the phantom on `extractBatchId`'s callers (marked `HYPOTHESIS`; the phantom itself is measured).
