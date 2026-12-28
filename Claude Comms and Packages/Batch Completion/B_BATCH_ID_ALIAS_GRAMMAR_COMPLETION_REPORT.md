# B-BATCH-ID-ALIAS-GRAMMAR — COMPLETION REPORT

**Row 1b of `SPRINT_TO_LIVE_PLAN.md` · owner CC-A (OLD Claude) · issues `#1116` and `#341` (the id-pattern one) · change-class `non_architecture` · written 2026-12-28.**
**Scope:** `Scope Files/B_BATCH_ID_ALIAS_GRAMMAR_SCOPE.md` (r4) · **pre-audit and plan:** `Scope Files/B_BATCH_ID_ALIAS_GRAMMAR_PRE_AUDIT.md` · **Step 4 change list:** `Change Lists/B_BATCH_ID_ALIAS_GRAMMAR_STEP4_CHANGE_LIST.md` · **evidence:** `Batch Completion/B_BATCH_ID_ALIAS_GRAMMAR_EVIDENCE/`.

## OPEN AT CLOSE — stated first

1. **Live aliasing has not run yet.** No commit since 2026-06-27 leads with any of the 15 alias names, so the alias resolution path is proven by tests and controls, not by live traffic. **Home:** `#1116` keeps the item (Langston ruling (b), `1586794103667167493`): reviewing any future alias-row add includes re-running `s11_alias_absence.mjs` at that ref. No open row, no alert, no plan row. **Closes when** the first alias-led commit is graded under its canonical id. **Fails if** such a commit grades as its own batch.
2. **The tick-level refusal branch has no test** (`gov-aliases-unreadable`: mint, return and clear, `poller.mjs:1148-1162`). Langston read it and found it sound (Step 8 F-1). Nobody may cite the checker's quiet as proof that it pages. **Home:** recorded on `#1116`, `SYSTEM_IMPACT_MAP.md` and `BATCH_CATALOG.md`; no slot asked.
3. **The census counts a mention as a placement.** This batch widened the readable ids, which moved `#696` from roadmap to HOME batch (a regression), plus three near-misses (`#337`, `#668`, `#741`). Placed and unplaced counts are right; only the sub-count is wrong. **Home:** `B-CENSUS-PRESPRINT-LIST`, owner CC-A, placed in `SPRINT_TO_LIVE_PLAN.md` at row 1za, after row 1z, as an added item (`#1200`).
4. **Six hand copies of the grammar outside the checker are unchanged.** Reviewed in §7 below, for Langston's ruling at this step. Any work is a proposal for Kyle's list, not a slot.

No scaffolding: what this batch built is live in the running governance checker (§4).

## PREVIOUSLY STATED → NOW

| previously stated | now | reason |
|---|---|---|
| Step 10 ledger (`1c65cdd6a`): "the 19a row retires at Step 11" | **No `GOVERNANCE_EXCEPTIONS` row belongs to this batch.** The row I meant is `B-XSTOCK-VOLUME-CARRY`'s, retired at its own close. The only row touching this batch is `T-W20C` (`:238`), whose flip is pinned to the `T-W20C-SCALAR-LEG` close. | Langston, Step 5 confirm `1587071503025840204`. This batch adds no `T-W20C` alias row, so that row stays as it is: no row change. |
| OBJ-6: done at Step 3 | **Finished at `39a4f0941` (Step 9, 2026-12-28).** Step 3 shipped the pointer only; the stale warning and the two pinning tests were missing. | Found while transcribing the objectives into this report (§3, OBJ-6). |
| Landing head `50b745fa9` | **Landed as `9a259d5f0`, carried by tree identity** (§4). `50b745fa9` is on no branch. | Langston, Step 8 `1586765838046986302`. |
| p9c header: "the 25 files" | Four populations exist and none substitutes for another: **20/20** (Langston 14:03Z: the 20 batch code files, `9a259d5f0` vs `4c0b6b414`), **24/24** (Langston 15:49Z: 21 change-list paths plus three test files, at four refs), the p9c header's 25, and p9c's "41 files". This report cites the 20/20 and the 24/24. | Langston `1586774077119406201`. |
| Governance rows in the queue: 726, then 728 | **729 of 6,692** at Langston's 17:09:46Z read. Predicate: `category == 'governance'` over the whole `system-alerts.jsonl`, one line per id (6,692 lines, 6,692 distinct ids). | Langston `1586794103667167493` item 2. |
| `2b7a225f` "still never acked" | **Acked by `cc-a`** at 17:28:34.868Z (with its resolve; `resolved_by` is not recorded, `#447`). | Langston `1586813348664836190`. |
| W53 count b moved: "noise" | **A deterministic reclassification by the new grammar**: three open issues moved into HOME batch at the same ref. | Langston `1587047236146171925`; fixed or homed at Step 9. |

## 1. WHAT THE BATCH WAS FOR

The governance checker could not read four id forms that commits used: `F-G-<n>` (and bare `F-G`), `R-<NAME>`, `reorg-B<n>`, and `P<n>-B-<NAME>`. Batches named that way ran full workflows that nothing graded (`#1116`; `#341` for `reorg-*`). A second name for one batch lived in a hand table inside an inventory script. The batch made the checker's pattern list the one grammar, put every second name in one file the checker reads at the graded ref (fail closed), pinned every other copy of the grammar, and made the census see the same ids.

## 2. COMMITS

| commit | what |
|---|---|
| `3011cddbe` | Step 3: the alias file, alias-aware lookups, four new id forms, every grammar copy pinned |
| `75e7208b4` | Step 4 Part B folds: the `B-NEW` sub-batch form, the Python pin in CI, four wording conditions |
| `2c597189a` | Step 4 Part A folds: alias-keyed ledger rows, refusal wording, unused import, alias-row gate |
| `9a259d5f0` | landing check at the rebased head (every OLD-vs-NEW set 0) |
| `d821d7f74`, `bbd4e549d`, `ee998b482` | Step 10: ledger, Step 8 folds, census pre-registration amendment 1; the CLAUDE.md rule-history entry; two evidence corrections |
| `841a78c45`, `183207e4b` | Step 11 evidence: alias absence and the changed-row control; the early-window re-run |
| `6f0f689b6`, `f4c8c54dd` | W53 census comparator PASS; count b explained as a reclassification |
| `c6dfa5eac`, `68c429975` | Step 9: an issue number on a live parked line outranks a HOME batch; the mention-is-not-placement home on row 1za |
| `1c65cdd6a` | Step 10 re-landed after the Step 9 fix |
| `39a4f0941` | Step 9: OBJ-6 finished (warning corrected, two pinning tests) |
| `b90ac47e0` | Step 4 C-1: the mechanism half fenced in both texts |

## 3. OBJECTIVES

| # | objective | result | evidence |
|---|---|---|---|
| OBJ-1 | One naming source, read fail closed at the graded ref | **YES** | `scripts/governance-checker/batch-id-aliases.json`, 15 rows, each with its ruling. `parseAliasFile` throws on missing, empty or unparseable input (ALIAS-1, ALIAS-2 in `poller.test.mjs`); the poller reads it at the graded ref; the drift canary covers it (mutation M3, `step3_mutations.txt`). `unify.py`'s batch `EQUIV` was removed at Step 3, and row 1c later deleted `unify.py` (`13496ea11`); the Python reading is `scripts/inventory/batch_ids.py`, pinned in CI. Langston Step 8 item 7: `unify.py` held no equivalence between two batch ids. Limit: open item 2. |
| OBJ-2 | The grammar reads all four classes; no phantom in any pattern order | **YES** | 11 pattern lines, each opening with the left guard `(?<![A-Za-z0-9_-])`. ALIAS-G: the OBJ-3 table plus negatives read right in 500 seeded shuffles (seed 20261227), and stripping the guard makes some orders read a phantom (in-test mutation). Langston's own 32-subject probe (Step 8 item 3). |
| OBJ-3 | Historical re-attribution, enumerated | **YES** | `obj3_enumerate.mjs` and `obj3_output.txt` at `428e8265f`: 20,906 commits; every id in the four classes with commits before and after the cutoff, its documents by id and by alias, and what a tick would do. |
| OBJ-4 | The census sees them too | **YES, with one limitation homed** | Census builds its id regex from `BATCH_ID_PATTERNS` and resolves aliases (census tests PS10, PS10b, PS11b and mutations M1, M1b, M2). The W53 tick (`f883ead4`, ref `605a73a`) passed all three pre-registered predictions (`p10_census_prereg.txt`, `w53_comparator_result.txt`). One unpredicted effect: count b reclassified three issues. `#693` (parked) fixed at Step 9 (parked tally 0 → 3); the rest homed on row 1za (open item 3). |
| OBJ-5 | The alert set measured before anything paged | **YES** | Dry runs P-9, P-9b and the landing check P-9c with the ref assertion and live-key snapshots (`p9*` files). Activation ticks at 14:18:52Z and 14:48:52Z kept the same 25 open keys (22 active plus 3 acknowledged), with no `gov-aliases-unreadable`; Langston re-read `state.json` himself (`1586765822477729924`, `1586765838046986302`). Changed-row control (§5). |
| OBJ-6 | The naming rule points at its source | **YES (completed at `39a4f0941`)** | `CLAUDE.md` §3.0 points at `BATCH_ID_PATTERNS` and the alias file (`3011cddbe`, `75e7208b4`; rule history `bbd4e549d`). Found at this step: the scope's warning correction and proofs (a) and (b) were not done. Now: both texts say grading reads the leading id (true since B-GOV-4, `poller.mjs:68`); `poller.test.mjs` ALIAS-N (12 checks) pins that the naming line names no form and cites both files, that it and the hotfix skill's commit-subject line state the leading-id mechanism and not "anywhere" (Langston Step 4 C-1, `1587078150805000215`), and that every pattern line carries a same-line comment. Suite on the Windows laptop: 510 passed, 0 failed; Linux runs three more (the inode checks skipped on Windows), so CI's figure is 513: measured at the graded ref `3fbb7e71f` on Linux by Langston, 513 passed, 0 failed, with each of the four real-file mutations re-run there and caught (`1587098096712810569`). Real-file mutations, each caught by one independent check (the paired in-test mutations read the same line, so they are not extra fences): a form re-added to the naming line; the any-position warning restored in `CLAUDE.md`; the same restored in the hotfix skill; the first pattern line's comment stripped. Rule history P5-45 amendment 2. Langston re-derived the iteration at `39a4f0941` on Linux (`1587078150805000215`). |

## 4. LANDING AND TREE IDENTITY

The approved tip `4c0b6b414` was rebased and landed as **`9a259d5f0`**. What carries the checks across is tree identity, measured by Langston, not by me:
- **20/20** at 14:03:05Z: the 20 batch code files (governance-checker ×10, inventory ×7, crew-tooling ×2, `pm/test-slot-check`) byte-identical at `9a259d5f0` and `4c0b6b414`.
- **24/24** at 15:49:55Z: the change list's 21 non-Comms paths plus `batch_ids.test.mjs`, `poller.test.mjs` and `census.test.mjs`, byte-identical at `50b745fa9`, `9a259d5f0`, `2afaa9d61` (CI head) and `afe6205fa` (checker clone).
- At `c825d6164` (16:43Z), exactly four of those differ, and only in comments or the readme, from `d821d7f74`.

**What p9c shows:** the SET lines (lost, changed, newly graded) are 0. The context, FLIP and census lines are deliberately not 0, so they do not contradict the headline (Langston `1586746242879193270`).

## 5. ACTIVATION AND THE ABSENCE LEG

- **Executed, not only present:** the checker clone held the graded ref's five blobs (Langston `git hash-object`, Step 8 item 2). A throwing alias load would have minted `gov-aliases-unreadable` and returned zero opens and resolves; the tick instead had `opened=2 resolved=34` and no refusal key, so the file was read and parsed at the ref.
- **Why the zero delta proves less:** the 15 alias names led no commit in the window, so `resolveBatchId` behaved as the identity on that input. A clean no-regression result, **not** proof that aliasing works (Langston `1586765822477729924`, #661 leg 3).
- **Changed-row control** (`841a78c45`): a governance row whose `created_at`, `fired_at`, `acknowledged_at` or `resolved_at` falls inside a tick window. 0 rows in either tick window; the same predicate flags `31e4836d` and `577705f9`, both state changes to existing rows. Limit: a rewrite that sets none of those four stamps would not show.
- **The absence leg.** `s11_alias_absence.mjs` uses the ref's own `extractLeadingBatchId` and `resolveBatchId`. Early-window run at `183207e4b` (`s11_alias_absence_early.txt`): 16,641 commits since 2026-01-01; 79 alias-led commits, all twelve `reorg-B<n>` names, from 2026-06-20 to 2026-06-27; none after. **The load-bearing control is per-alias reach, 15 of 15**: the detector can see every one of the fifteen names, and after 2026-06-27 it sees none. The 79 are not independent corroboration, because the twelve reorg rows were themselves enumerated from commit subjects (Langston `1586813348664836190`).

## 6. THE W53 CENSUS (OBJ-4)

- **Pre-registered** at `5f6a4ad3e`, amended four times before the tick (`p10_census_prereg.txt`).
- **Carriers:** the chain was `2b7a225f` → `ba094a58` (key `…-obj4-comparator-warning`, a different key) → `69ad8c41` → `3dec67c1` → `50b8a52b` (key `…-w53-census-r2`). `50b8a52b` was resolved by `cc-a` at 09:57:00Z with evidence `6f0f689b6:…/w53_comparator_result.txt`.
- **Tick:** `gov-plancensus:2026-W53`, `f883ead4`, graded ref `605a73a`. Old-grammar and new-grammar runs at that ref; the new run reproduces the live tick exactly.
- **Results:**
  - Prediction 1, (f) new = []: PASS.
  - Prediction 2, list d without "124b": PASS.
  - Prediction 3, list dx without "2a0f": PASS.
  - Count b: placed 528 and unplaced 9 unchanged; three open issues moved into HOME batch. Step 9 fixed `#693` (number on a live parked line, its own tier, `census.mjs:513`): number 345, HOME batch 175, parked 3, roadmap 5. Langston ran three mutants (delete, swap, hoist), each caught by the test that names it (`1587062980720337058`).
  - The rest: open item 3.

## 7. FOR LANGSTON AT THIS STEP: THE GRAMMAR COPIES OUTSIDE THE CHECKER, AND `batch_ids.py`

The pre-audit (§4a item 4) left these copies unchanged and promised a review that was never put to you. Read at `39a4f0941`:

| copy | what it does with an id | effect of the four unread forms |
|---|---|---|
| `scripts/crew-tooling/history.mjs:51` | labels each commit's batch in the history audit aid's output | `F-G-*`, `R-*`, `reorg-*`, `P<n>-B-<NAME>` commits show no batch label. Display only; the aid is a lead, never a verdict. |
| `.claude/hooks/guard-result-shape.mjs:166` | spots a batch id in a command to word a warn-only hint | the hint misses those forms. Warn-only. |
| `comms-infra/discord/alert_owner_route.py:110,112` | routes an alert by the batch id in its title or body | an alert naming only `F-G-1` (say) is not routed by batch. It falls through to the other routing rules. Owner: Infra Claude. |
| `comms-infra/laptop/conversation-index/ci_codex.py:31` | tags transcript lines with batch ids for search | those forms are not tagged. Search aid only. |
| `comms-infra/laptop/transcript-archive/dt_index.py:33` | ranks top batches per archived session | those forms are not counted. Search aid only. |
| `langston_memory.py` (your recall tool) | id parsing for recall | separate: pinned by its parity test (P-13, red by design, 22 agree and 23 disagree of 45); Infra Claude told. |

**My recommendation:** no work in this batch. None of them grades governance, and the checker, the census and the Python pin are the copies that do. The one with a real effect is `alert_owner_route.py`, and I propose it to Kyle's list through PM as an Infra item, not as a slot. **Disposition: decision for you at this step; any work is a proposal for Kyle's list.**

**`batch_ids.py` relocation** (row 1c `13496ea11` left the question here): `scripts/inventory/` now holds only `batch_ids.py` and its test. Moving them beside `config.mjs` would change `.github/workflows/ci.yml:343-348`, the two files' own headers, and the citations in the scope, pre-audit, System Impact Map and catalog, and it would change no behaviour. **My recommendation: leave them where they are.** The folder name is stale, but the pin is what matters, and it runs in CI step 21.

## 8. CI

- **Landing:** run `52119823632`, head `2afaa9d61`: TypeScript Check (baseline gate), Test Suite, Build and Docker Build all `success` (Langston Step 8 item 1).
- **Step 9 parked tier:** run `52280155024`, head `45540e39e` (contains `c6dfa5eac` and `68c429975`): all four jobs `success`, re-read by Langston from the API (`1587071503025840204`).
- **Step 9 OBJ-6:** run `52295246491`, head `21d00b8a3` (contains `39a4f0941` and `b90ac47e0`): TypeScript Check (baseline gate), Test Suite, Build and Docker Build all `success`, read per job. `21d00b8a3` is 25 commits behind the graded ref and that range touched `CLAUDE.md`, which ALIAS-N reads, so Langston re-ran `poller.test.mjs` at `3fbb7e71f` on Linux: 513 passed, 0 failed (`1587098096712810569`).
- **Step 11:** CONFIRMED by Langston (`1587098096712810569`).

## 9. GOVERNANCE FILES CHANGED

Transcribed from the Step 10 ledgers: `d821d7f74`, with `bbd4e549d`'s corrections, and `1c65cdd6a`'s re-landing, plus this iteration's rows.

`CHANGE-CLASS: non_architecture`

| tier | document | verdict | line |
|---|---|---|---|
| T1 | BATCH_CATALOG.md | ✅ | row 1b entry; header status; ITERATION paragraph for Step 9 |
| T1 | PHASE_HISTORY.md | ✅ | 2026-12-27 Step 10 entry; 2026-12-28 Step 9 entry |
| T1 | SPRINT_TO_LIVE_PLAN.md (row 1b) | ✅ | status through Step 10; closed at Step 11 on Langston's confirmation |
| T1 | MASTER_PLAN.md | N/A | PM-owned (KD-218); PM sets item 2a |
| T1 | PHASE_19_PLAN.md | N/A | no row there; not a `P19-*` batch |
| T1 | shared MEMORY.md + MEMORY_CC_A.md | ✅ own / N/A shared | position line kept per step; no new cross-crew truth |
| T1 | the batch SCOPE | ✅ | Step 1 (`06f6f9c23`, `efe91cd08`), r4 |
| T1 | the batch PRE_AUDIT | ✅ | Step 2, r4 |
| T1 | COMPLETION_REPORT | ✅ | this file |
| T1 | Observation column | ✅ | activation window closed in `DEPLOY_WINDOWS.jsonl`; OBJ-4 read at W53 (PASS); nothing left to observe |
| T1 | session task lists | ✅ mine / N/A ×3 | CC_A item 2a; CC_B, CC_C, CC_INFRA not mine |
| T1 | Langston MEMORY.md | ✅ | part `00-legacy.md` via `langston-memory-write` (Step 10 and its re-landing) |
| T2 | SYSTEM_MANUAL.md | N/A | holds no governance-checker content; nothing in trading architecture changed |
| T2 | SYSTEM_IMPACT_MAP.md | ✅ | the batch-id grammar and alias file section; the census placement tier order (list (b)) row |
| T2 | RUNNING_ISSUES.md | ✅ | `#1116` (`:10824`) and `#341` (`:639`) flip to CLOSED in the close commit, after Langston confirms (both read OPEN at the time of writing); `#1121` note on the double `#341`; `#1200` gains the row 1za item |
| T2 | CHANGES_AND_FIXES.md | N/A | no trading bug or risk; crew tooling only |
| T2 | POST_AUDIT_ROADMAP.md | N/A | no phase-level change |
| T2 | ADJUSTMENT_FRAMEWORK.md | N/A | no trading parameter |
| T2 | DELETED_COMPONENTS_LOG.md | N/A | no component removed (`unify.py`'s deletion belongs to row 1c) |
| T2 | MISTAKE_PATTERNS.md | ✅ / owed | `:75` wrong-object ×2 and `:76` silence-not-evidence are in. The two `skipped-the-gate` trailers (`bbd4e549d`, `39a4f0941`) are on their commits and enter the index in the W53 mistake pass (alert `7f53cf2c`, mine) |
| T2 | DEPLOY_WINDOWS.jsonl | ✅ | activation window opened and closed (completed) |
| T2 | database map | N/A | no schema change |
| T2 | STUDY_FRAMEWORK / EDGE_FINDING_METHOD | N/A | no trading threshold, gate or score |
| T2 | CLAUDE.md / CONDUCT.md | ✅ | §3.0's naming line points at the two files (`3011cddbe`, `75e7208b4`); its stale warning corrected (`39a4f0941`, 11 bytes smaller) |
| T2 | _archive/CLAUDE_MD_RULE_HISTORY.md | ✅ | P5-45 amendment (`bbd4e549d`) and amendment 2 (`39a4f0941`) |
| T2 | workflow-hotfix/SKILL.md | ✅ | `:94` points at the two files (Step 3) and states leading-id grading (`39a4f0941`) |
| T2 | LANGSTON_ARCHITECTURE.md | N/A | his build unchanged; his recall tool's copy is pinned by P-13 |
| T2 | GOVERNANCE_EXCEPTIONS.md | N/A | **corrected:** no row belongs to this batch. `T-W20C` (`:238`) stays open; its flip is pinned to the `T-W20C-SCALAR-LEG` close; this batch adds no `T-W20C` alias row; no row change (Langston `1587071503025840204`) |
| T2 | other T2 rows (AUTHORITY_BASELINE, STORAGE_POLICY, MULTI_ASSET, ASSET_CLASS_ONBOARDING, BUILD_METHOD_PLAYBOOK, ALERT_HANDLING_PROTOCOL, DELIVERY_BOARD_PROTOCOL, CLAUDE_CODE_FEATURE_WATCH) | N/A | none of their subjects changed |

## 10. HONEST RESIDUAL

- Live aliasing is unexercised (open item 1). The refusal branch is read, not run (open item 2).
- The census sub-count is wrong for `#696` and three near-misses until row 1za (open item 3).
- The six outside copies still read the old forms (§7).
- The early-window absence run and the 8,924-commit run are git-log sweeps Langston cannot re-run (`dt-review` serves no log). What he accepted is the per-alias reach control and the single invocation that produced both the positive region and the zero.
- OBJ-6's C-1 fence has not had its own Step 4 read or a green CI at the time of writing.
- One closed ledger entry still states the old mechanism: `RUNNING_ISSUES.md:4232` (`#760`, closed 2026-08-29). Langston recorded it as no work (disposition 5): the commit it describes, `cc505f452`, leads with its batch id, so leading-id grading attributes it the same way and the entry's conclusion stands.

**Langston rulings cited:** scope `1586701801556803727`, `1586703364585164913` · pre-audit `1586713313210015828`, `1586717034454978661` · Step 4 `1586736647515668613`, `1586740164439576759` · landing `1586746242879193270`, `1586765822477729924` · Step 8 `1586765838046986302` · F-3 `1586768951885692941` · Step 10 `1586773124421263414` · `1586774077119406201`, `1586778397785198686`, `1586786662644457503`, `1586794103667167493`, `1586813348664836190`, `1586825008221520006`, `1586834376933642271`, `1586845275354431590` · Step 9 send-back `1587050474014638311` · Step 4 `1587062980720337058` · Step 5 `1587071503025840204`.
