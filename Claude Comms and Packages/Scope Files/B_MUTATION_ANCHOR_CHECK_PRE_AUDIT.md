# B-MUTATION-ANCHOR-CHECK — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture

**Owner:** Infra Claude (CC-INFRA) · **Reviewer:** Langston · **Plan:** `SPRINT_TO_LIVE_PLAN.md` §0 row 5h1 · **Decision:** KD-214 · **Scope:** `B_MUTATION_ANCHOR_CHECK_SCOPE.md` r3 at `124c7f53e`, Langston PROCEED `1579097927937167493` (four Step-2 conditions, none blocking — answered in §9)
**Audited at:** `c0915b23434d0e08b5785f4b6facd7274257a1b2` (recorded by hand on a clean tree; `git status --porcelain` empty). Between the scope ref `124c7f53e` and this ref the only commits touch `.claude/memory/MEMORY_CC_C.md` and `P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` — no harness, no target, no `ci.yml`.

STEP: 3 of 11 (Langston Step-2 PROCEED `1579108512233951343`; Change List `B_MUTATION_ANCHOR_CHECK_CHANGE_LIST.md`) · NEXT STEP: 4 of 11

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope §1 and OBJ-4: `9d49f9ab4` **moved** the line the `O-3` mutant finds | `9d49f9ab4` **rewrote** it: the `by_rc` loop over plain `ln` lines became a JSON-journal loop over `msg = d["MESSAGE"]`; the old guard `if ln.startswith("REFUSED exit="):` ceased to exist and a new guard `if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):` was written (§3.1, diff quoted) | the diff, read at the commit |
| 2 | Scope §1 quotes `2ad517414`'s message: *"P3 (7b9209458) moved the refusal test"* | the commit that changed the line is `9d49f9ab4` (B-DEPLOY-WINDOW-GUARD O-3 condition (a)), not P3 `7b9209458`; `git log -S` on the old string returns `027e1d293`, `9d49f9ab4`, `2ad517414`, `124c7f53e` and nothing else (§3.1) | `git log -S` at the ref; the scope already flagged the attribution as wrong, this pins the right one |
| 3 | Scope OBJ-6 and §4: the System Impact Map §9.16 intro carries *"No aid is a gate"*, to be widened | **that sentence is already gone.** `af585be9e` (PM, 2026-12-06 11:41 +0100, KD-212, an ancestor of the scope ref) replaced it with *"Since KD-118 (2026-11-23) a code-touching pre-audit must carry an `AUDIT AIDS RUN` section … the aids themselves stay leads."* Only one intro edit is still owed — *"plus one advisory CI step"*, which the `move-ledger-check.mjs` row already contradicts (§5) | `git log -S 'No aid is a gate'` → `87ac165bf` (added) and `af585be9e` (removed); I quoted r3 from an earlier read |
| 4 | Scope §6: 48 candidate harness files, 12 named in `ci.yml` (filename-only, NOT RE-READ) | the census in §4 replaces both numbers | the scope said they decided nothing |
| 5 | `RUNNING_ISSUES:11884` (my `#1261` addendum): *"fix `9d49f9ab4` … moved the reader line"* and *"Same shape as the first failure above"* | rewritten, not moved; and **not** the same shape — instance 1 is a line-ending artefact (scope §1a), instance 2 is genuine anchor drift | corrected at Step 10 under OBJ-6 (§8 plan item P-7) |

---

## 1. What this batch is for (unchanged from scope)

A read-only checker, run in CI at every push, that every anchor (find-string) in every in-scope mutation harness still matches **exactly once** in its target — so the edit that breaks an anchor is caught at the push that made it. The genuine instance: the `O-3` anchor in `comms-infra/staging/tests/drift_mutations.py` was dead from 2026-12-02 10:24 to 2026-12-04 17:59 (§3.1), in a harness CI does not run.

---

## 2. The six sources

| # | source | read? | result |
|---|---|---|---|
| 1 | **Code** at the ref | YES | §3 (the two `#1261` harnesses, their targets, `ci.yml` Test Suite), §4 (census) |
| 2 | **Runtime logs + database** | **N/A, stated** | the batch is laptop/CI tooling under `scripts/crew-tooling/`; nothing runs on staging, writes no table, reads no log (System Impact Map §9.16: *"Nothing here runs on staging or in the app"*) |
| 3 | **System Impact Map** | YES — §9.16 at `:1353-1373` | §5 |
| 4 | **System Manual** | YES — `:10489` and §14.2 at `:11083-11091` | §6 — stale, correction proposed for Langston to rule |
| 5 | **Ledger + batch reports** | YES | pattern `find-string\|anchor (drift\|check)\|mutation anchor\|MUTATION-ANCHOR` at `c0915b234`: `BATCH_CATALOG` 0 · `PHASE_HISTORY` 0 · `RUNNING_ISSUES` 1 (`:11884`, my own `#1261` addendum) · `pm/DECISIONS` 1 (`:238`, KD-214). No prior decision covers an anchor check; nothing here is a decided behaviour being re-filed as a defect. `#1261` (`:11871`) and `#744` (`:4671`) are the two issues this batch updates |
| 6 | **`bridge/canonical/`** | YES — **consulted, no coverage** | the instrument works (the same grep returns `Phase_11_Implementation_History.md:985` *"Goals ML Engine (preset-driven parameter mutation)"*, which is a different sense of "mutation"); no mutation harness or anchor concept predates the 2026-01/02 governance change |

---

## 3. Code read — the two `#1261` harnesses, their history, and the CI precedent

### 3.1 `O-3` — the genuine instance (`git log -S` output pasted, as the step requires)

```
$ git log -S '        if ln.startswith("REFUSED exit="):' --format='%h %ci %s' c0915b234 --
124c7f53e 2026-12-06 12:25:00 +0100 B-MUTATION-ANCHOR-CHECK Step 1: scope r3 (Langston SENT BACK B-1, B-2, C-1..C-3)
2ad517414 2026-12-04 17:59:02 +0100 B-HELSINKI-DISK-RETENTION Step 5: Langston fold-ins - B2 label asserts the entry line; P3 drift mutant re-aimed
9d49f9ab4 2026-12-02 10:24:12 +0100 B-DEPLOY-WINDOW-GUARD O-3 condition (a): each window-guard refusal raises its own alert to cc-infra
027e1d293 2026-12-02 07:55:19 +0100 B-DEPLOY-WINDOW-GUARD Step 9: O-3 carrier - refusals reach the journal and the daily census counts them
exit 0
```

Per commit:
- **`027e1d293`** added the reader line to `comms-infra/staging/dt-install-drift` and the `O-3` mutant aimed at it.
- **`9d49f9ab4`** rewrote the reader (`git show 9d49f9ab4 -- comms-infra/staging/dt-install-drift`):
  ```
  -    by_rc = {}
  -    for ln in r.stdout.decode("utf-8", "replace").splitlines():
  -        if ln.startswith("REFUSED exit="):
  -            rc = ln.split(" ", 2)[1][len("exit="):]
  -            by_rc[rc] = by_rc.get(rc, 0) + 1
  -    return uid, by_rc
  +    entries = []
  +    for n, ln in enumerate(r.stdout.decode("utf-8", "replace").splitlines(), 1):
  ...
  +        if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):
  +            continue
  ```
  The mutant's anchor now matched 0 times. `drift_mutations.py` refuses on `base.count(old) != 1` (`:185-188`), so **if run** it would have said so — it was not run, because nothing schedules it.
- **`2ad517414`** re-aimed the arm (`git show 2ad517414 -- comms-infra/staging/tests/drift_mutations.py`):
  ```
  -    ("drift", "O-3: any journal line counts as a refusal", '        if ln.startswith("REFUSED exit="):', "        if ln.strip():"),
  +    ("drift", "O-3: any journal line counts as a refusal", '        if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):', "        if not isinstance(msg, str):"),
  ```
- **`124c7f53e`** is my scope quoting the string.

**Window the anchor was broken:** 2026-12-02 10:24:12 +0100 → 2026-12-04 17:59:02 +0100 (≈55.6 h).
**Positive control re-derived at this ref** (target `git show c0915b234:comms-infra/staging/dt-install-drift`, `\r\n`→`\n`, 0 CRs in the blob): old string **0**, new string **1**. This is OBJ-4's positive control.

### 3.2 Measure-gate harness — instance 1, reclassified

`scripts/measure-gate/test-guard-result-shape.mjs` against `.claude/hooks/guard-result-shape.mjs`: 21 arms at `:120-144` (20 literal + 1 regex at `:144`), 17 distinct literals; decoding is load-bearing for 10 arms (`:122, 126, 127, 128, 131, 132, 133, 134, 135, 140`).
- Re-run this session on an LF copy of both blobs (guard blob `a4b70c60291a…`, equal at `c0915b234`): exit **0**, `PASS 76 FAIL 0`.
- The CRLF working-copy run (exit **1**, `PASS 75 FAIL 1`, the FAIL at `:122`) is the scope's §1a measurement; not re-run here.
Its refusal at `:150` checks only that the source changed, so it catches 0 matches and misses a second match (`String.replace` with a string pattern changes the first occurrence only). It is not in `ci.yml` (grep for `guard-result-shape`, `measure-gate`, `drift_mutations` in `ci.yml` at the ref: 0 hits each; control: the same grep finds `mutate_due_storage` once).

### 3.3 CI precedent — the move-ledger step went BLOCKING at Step 4 (Langston condition 4: quote, not gloss)

**Introduced warn-only, `198e6ddcb`** (2026-11-19 17:34, *"B-TOKEN-ECONOMY Step-3 P5: CLAUDE.md slimmed to 77,480 B, 55 passages moved verbatim"*), comment block and step as added:
```
# B-TOKEN-ECONOMY P5: CLAUDE.md size cap and the move ledger. WARN-ONLY
# until Langston rules on blocking: --ci prints ::warning:: and exits 0.
# The self-tests do fail the step, since a broken checker is not a warning.
- name: CLAUDE.md size cap and move ledger (warn-only)
```
running `node scripts/crew-tooling/move-ledger-check.mjs --ci --dupes`.

**Flipped to BLOCKING, `63cacfea0`** (2026-11-19 22:20:32 +0100, *"B-TOKEN-ECONOMY Step-4: Langston PROCEED; his four conditions applied"*):
```
-      - name: CLAUDE.md size cap and move ledger (warn-only)
+      - name: CLAUDE.md size cap (warn-only) and move ledger (blocking)
-          node scripts/crew-tooling/move-ledger-check.mjs --ci --dupes
+          node scripts/crew-tooling/move-ledger-check.mjs --dupes
```
Then `9ee51c2d9` (Step 10) rewrote the comment to *"move ledger (BLOCKING since Step 4, Langston 2026-11-19: no --ci)"*, and `b6f70412e` added the second blocking ledger (`B_WORKFLOW_IMPROVE_MOVE_LEDGER.json`). **That is the precedent this batch follows: land advisory, flip to blocking under review once its proof passes** (scope OBJ-3; plan P-5/P-6).

### 3.4 CI shape at the ref

`ci.yml` runs on push to `dawntrader-v4`, `main` and `migration/**`, and on pull_request; four jobs — `typecheck` "TypeScript Check (baseline gate)" (`:35`), `test` "Test Suite" (`:64`), `build` "Build" (`:371`), `docker` "Docker Build" (`:429`). KD-156: no cancel of a started run. The Test Suite job already holds the crew-tooling block-step `CLAUDE.md size cap (warn-only) and move ledger (blocking)`; the new step goes directly after it (P-5). `package.json` has no `"test` script, so CI steps call each tool directly — the new step does the same.

---

## 4. OBJ-1 — THE CENSUS

**How it was taken.** A helper read every candidate file at `124c7f53e` with `git show` and counted the mutation entries with a Python `ast` pass (it ran no harness). No harness or target changed between `124c7f53e` and this ref (`git diff --name-only 124c7f53e c0915b234` lists only `MEMORY_CC_C.md` and the row-124b audit), so the table holds at `c0915b234`. **What I re-derived myself at `c0915b234`:** the file set (below), the CI column (the 12 `ci.yml` lines), and the measure-gate numbers (§3.2). **The per-file arm counts, line ranges and refusal columns are the helper's reading — `NOT RE-READ`.** The checker's first run at Step 3 measures them; any difference is reported there as PREVIOUSLY/NOW.

**Refusal columns.** R0 = the harness refuses an anchor that matches 0 times; R>1 = refuses one that matches more than once. "indirect" = a bad anchor is printed and skipped, and only the final exit code fails. CI = the `ci.yml` line that runs it.

| # | harness | target(s) | arms | shape | R0 | R>1 | CI | introduced |
|---|---|---|---|---|---|---|---|---|
| 1 | comms-infra/codex/mutate_coltrane_failure_notice.py | coltrane-bot.py | 10 | A | y | y | — | 92c602110 |
| 2 | comms-infra/discord/mutate_address_list.py | copies under discord, laptop, codex | 18 | A | y | y | — | 29900e378 |
| 3 | comms-infra/discord/mutate_alert_owner_route.py | cc-wake-filter.py and others (in place, restored) | 52 | A | y | y | :346 | 57415baae |
| 4 | comms-infra/discord/mutate_bridge_two_workers.py | discord-langston-bridge.py, langston_queue.py | 16 | A | y | y | — | 20c76ff49 |
| 5 | comms-infra/discord/mutate_failure_notice.py | the bridge | 15 | A | y | y | — | 9b78492c9 |
| 6 | comms-infra/discord/mutate_langston_lanes.py | langston_queue.py | 9 | A | y | y | :340 | 1564186dd |
| 7 | comms-infra/langston-memory/bin/mutate_index_guard.py | index-guard | 11 | A | y | y | — | f32b5c9d4 |
| 8 | comms-infra/langston-memory/bin/mutate_memory_fence.py | langston-memory-write + 3 | 14 | A | y | y | — | 2a336946a |
| 9 | comms-infra/langston-memory/bin/mutate_memory_retry.py | langston-memory-write (in place) | 7 | A | y | y | — | d9bb6be23 |
| 10 | comms-infra/langston-memory/bin/mutate_size_watch_alerts.py | size-watch | 35 | A | y | y | — | b427f7558 |
| 11 | comms-infra/laptop/ssh-keyholder/ps_native_mutations.py | install.ps1, rollback.ps1 | 11 | A | y | y | — | b0e26ad47 |
| 12 | comms-infra/laptop/transcript-archive/mutate_dt_archive.py | dt_archive.py | 83 | B | ind. | ind. | — | 9111f261d |
| 13 | …/transcript-archive/mutate_dt_archive_run.py | dt_archive_run.py | 23 | B | ind. | ind. | — | dc1147734 |
| 14 | …/mutate_dt_archive_trigger.py | dt_archive_trigger.py | 32 | B | ind. | ind. | — | 10beede2e |
| 15 | …/mutate_dt_dispatch_census.py | dt_dispatch_census.py | 21 | B | ind. | ind. | — | da60cedc0 |
| 16 | …/mutate_dt_dupes.py | dt_dupes.py | 6 | B | ind. | ind. | — | 1733c2ee6 |
| 17 | …/mutate_dt_handoff.py | dt_handoff.py | 25 | B | ind. | ind. | — | ac65a3e5e |
| 18 | …/mutate_dt_index_recall.py | dt_index.py, dt_recall.py | 33 | B | ind. | ind. | — | a74828283 |
| 19 | …/mutate_dt_secret_hashes.py | dt_secret_hashes.py | 35 | B | ind. | ind. | — | 845abe68e |
| 20 | …/mutate_dt_transcript.py | dt_transcript.py | 48 (some regex) | B | ind. | ind. | — | a221a3129 |
| 21 | …/mutate_load_handoff.py | .claude/hooks/load-handoff.mjs | 7 | B | ind. | ind. | — | ac65a3e5e |
| 22 | comms-infra/staging/tests/drift_mutations.py | dt-install-drift + 2 more | 73 | A | y | y | — | 4659ce6eb |
| 23 | comms-infra/staging/tests/dt_api_mutations.py | dt-api | 52 | A | y | y | — | bd698603a |
| 24 | comms-infra/staging/tests/dt_sql_mutations.py | dt-sql | 87 | A | y | y | :251 | 18cb46eb2 |
| 25 | comms-infra/staging/tests/setter_mutations.py | setter | 38 | A | y | y | — | bd698603a |
| 26 | scripts/analysis/mutate-wake-kyle-desk.py | comms-infra/laptop/cc-wake-filter.py | 12 | B | ind. | ind. | — | 80712d161 |
| 27 | token-watch/tests/mutate_birthcap.py | token-watch files named per arm | 89 | A | y | y | :236 | 9fc98626e |
| 28 | token-watch/tests/mutate_birthcap_review_export.py | token-watch | 3 | A | y | y | :212 | 387b9fc3f |
| 29 | token-watch/tests/mutate_cold_offbox.py | ops/cold_offbox.py | 18 | A, whole-line | ind. | ind. | :245 | 372bee3ed |
| 30 | token-watch/tests/mutate_creator_stake.py | receiver.py | 5 | A | ind. | ind. | — | 8f125caf3 |
| 31 | token-watch/tests/mutate_due_storage.py | token-watch | 17 | A | y | y | :210 | eebe1ed12 |
| 32 | token-watch/tests/mutate_install_history.py | token-watch (scratch copy) | 18 | A | y | y | :262 | 5e6175980 |
| 33 | token-watch/tests/mutate_p10_bound_exit.py | token-watch (scratch copy) | 39 | A | y | y | :230 | e4cb4ab82 |
| 34 | token-watch/tests/mutate_p10_refile_trim.py | token-watch (scratch copy) | 19 | A | y | y | :234 | 5b042cdd8 |
| 35 | token-watch/tests/mutate_p10_tier_tail.py | token-watch (scratch copy) | 14 | A | y | y | :227 | b1e896945 |
| 36 | token-watch/tests/mutate_p2b2_fixes.py | token-watch (scratch copy) | 20 | A | y | y | — | a09f449c2 |
| 37 | token-watch/tests/mutate_p2b_fixes.py | token-watch (scratch copy) | 15 | A | y | y | — | 6c498b5c7 |
| 38 | token-watch/tests/mutate_p4_lock.py | token-watch (scratch copy) | 14 | A | y | y | — | 94ad4f7ea |
| 39 | token-watch/tests/mutate_p5_p6_p14.py | token-watch (scratch copy) | 57 | A | y | y | — | 6aa9ba832 |
| 40 | token-watch/tests/mutate_p7.py | token-watch (scratch copy) | 57 | A | y | y | — | 009d4c1c8 |
| 41 | token-watch/tests/mutate_pool_liquidity.py | providers.py | 8 | A | ind. | ind. | — | 2a8e6cf00 |
| 42 | token-watch/tests/mutate_sampler.py | tools/measure_followup_memory.py | 12 | A | y | y | — | 3fc66205e |
| 43 | comms-infra/discord/test_dt_deploy_notice.py (`--mutate` section) | dt-deploy-notice.py | 11 | A | not read | not read | — | dd7e4c6f1 |
| 44 | scripts/test-obs-windows.py (`--mutate` section) | obs-windows.py | 15 | A | y | y | — | 033d7f6da |
| 45 | scripts/analysis/kraken_fee_ladder_mutation_test.py | a parsed payload, not source text | 19 cases | object-path | n/a | n/a | — | 449db11d8 |
| 46 | scripts/db-map/tests/mutations.test.mjs | catalog.sql (+ a parsed fixture) | 9 literal + 16 object-path | JS literal / object-path | partial | **n** | :128 | dd26901bc |
| 47 | scripts/measure-gate/test-guard-result-shape.mjs | .claude/hooks/guard-result-shape.mjs | 21 (20 literal, 1 regex) | JS literal | y | **n** | — | d1f7754d4 |
| 48 | scripts/measure-gate/test-guards-obj23.mjs | guard-stale-fetch.mjs, guard-ci-cited.mjs | 20 (18 literal, 2 regex) | JS literal | y | **n** | — | 8bcee9db8 |
| 49 | scripts/measure-gate/test-guard-measurement-shape.mjs | .claude/hooks/guard-measurement-shape.mjs | 11 (7 literal, 1 regex, 3 slice) | JS literal | y | **n** | — | 94d50fede |

Shape A = a list of `(label, find, replace)` literals checked by `count != 1`. Shape B = a `replace(a, b)` helper that asserts `count == 1`, with the assertion caught and the run failing at the end.

**Denominators and where the values fall.**
- **Harnesses: 49** — 47 clear, 2 borderline (rows 43, 44: a `--mutate` section inside a test file). Rejected as not harnesses: `token-watch/tests/test_mutations.py`, `reviewer_staging_access.py` (bad-input self-test), the `server/tests/unit/*` hits (vitest fences), `.claude/hooks/*` (the targets), `scripts/measure-gate/test-hook-selftest.mjs` (breaks a fixture, not a text anchor; borderline — reconsidered at Step 3), `comms-infra/helsinki/tests/dt-review_tests.sh:504` (one `sed` control). Copies under `Claude Comms and Packages/Change Lists/` are evidence, not harnesses — out of scope.
- **Arms: about 1,300** (rows 1-44: 1,204; row 45: 19; row 46: about 25; rows 47-49: 52). Not exact: regex arms in rows 20 and 47-49, and row 46's count, are approximate. The checker's first run gives the exact figure.
- **By anchor form:** text anchors (literal, or a whole line in row 29) are almost all of it. Regex arms (rows 20, 47-49) and the three slice arms in row 49 → pinned UNCHECKED. Object-path (row 45 and row 46's 16) → **no text anchor, out of the checker's reach by nature**; listed in the manifest as `n/a`, not UNCHECKED.
- **By (R0, R>1, CI):** 11 harnesses refuse both and run in CI (rows 3, 6, 24, 27, 28, 29, 31-35); 32 refuse both, directly or indirectly, and are **not** in CI (the other 31 of rows 1-42, plus row 44) — row 22, `drift_mutations.py`, is one `#1261` harness; 3 refuse 0 but **not** >1 and are not in CI (rows 47-49, the measure-gate family; row 47 is the other `#1261` harness); row 46 refuses partly, not >1, and runs in CI; row 45 has no anchor; row 43 not read. 11 + 32 + 3 + 1 + 1 + 1 = 49. (The helper's summary said 30 for the second group; counting its own rows gives 31 + row 44 — corrected here.)
- **CI, re-derived at `c0915b234`:** `ci.yml` runs 12 harnesses (lines `:128, 210, 212, 227, 230, 234, 236, 245, 251, 262, 340, 346`) = rows 46, 31, 28, 35, 33, 34, 27, 29, 24, 32, 6, 3. **37 of 49 never run in CI.** Every one of those can drift silently, which is the `#1261` shape.

**Two findings the census adds — both land in the plan, neither is out of scope:**
1. **A name-and-content search does not find every harness.** Re-run at `c0915b234` (name matches `mutate*`/`*_mutations.py`/`*mutation*`, or content matches `MUTATIONS|MUTANTS|NOT APPLIED|count(…) != 1`), the union is 62 files; it **misses** `test-guard-result-shape.mjs` and `test-guards-obj23.mjs` — including the very harness `#1261` was filed against. ⇒ the committed manifest is the authority, not a search; discovery is a cross-check with its blind spot stated (P-2).
2. **Four harnesses cannot see a doubled anchor** (rows 46-49, JS `String.replace` with a string pattern changes only the first match). The checker covers that gap from outside; the harnesses are not edited (scope §3).

**Owners.** Taken from the introducing commit's batch id: the comms-infra, token-watch, transcript-archive, db-map and staging-tests harnesses are Infra Claude's batches (rows 1-25, 27-42, 46); rows 43-44 are B-DEPLOY-WINDOW-GUARD (mine); rows 47-49 B-MEASURE-GATE; row 45 B-KRAKEN-FEE-WATCH; row 26 carries no batch id (`80712d161`, a wake-filter change). The owning session for each non-Infra batch is read from `BATCH_CATALOG.md` at Step 3 and written into the manifest — `NOT RE-READ` here.

**What the census did not measure:** whether any anchor reads 0 or >1 right now. That is the checker's first run (P-8). An anchor found broken then is a **finding**, not an EXCEPTED row.

---

## 5. System Impact Map — per-component read (§9.16, `:1353-1373`)

| question | answer for the new checker |
|---|---|
| upstream feeders | the harness files (read as text) and their target files (read as text), at the ref or the working tree it is run in; a committed manifest (P-2) |
| downstream consumers | the CI Test Suite job's result; a session running it by hand |
| shared state | **none written** — read-only, stdout only (same as every §9.16 aid) |
| background execution | none; CI is the only scheduler (§7) |
| blast radius | a red Test Suite on a push that broke an anchor (the intent), or a false red from the checker itself (ruled out by the OBJ-4 green arm, P-4) |

**Edits owed in §9.16 (OBJ-6):**
1. A new row: `mutation-anchor-check.mjs` — *every anchor in every in-scope harness matches exactly once in its target* — reads the harness and target files plus its manifest — **blocking in CI** once its green arm passes.
2. The intro's *"plus one advisory CI step"* becomes accurate: the table already holds two blocking steps (`move-ledger-check.mjs`, both ledgers) and one advisory (`Enum parity`); this batch adds a third blocking one. (The *"No aid is a gate"* sentence the scope named is already gone, §0 row 3.)
3. The cross-cutting line gains: changing the manifest or the checker changes what a harness can claim about its own arms.

---

## 6. System Manual — stale testing chapter; correction proposed (Langston to rule)

At the ref:
- `:10489` (in "What Is NOT Present", `:10484+`): *"**No CI/CD pipelines** — no `.github/workflows/`, `.gitlab-ci.yml`, or `Jenkinsfile`"*.
- `:11069` "## 14. Production Concerns" → `:11083` "### 14.2 No CI/CD Integration": *"Without CI/CD pipelines, tests are not automatically run on: Pull requests / Merge to main / Pre-deployment / Scheduled regression runs"*; `:11091` *"Tests only run when a developer manually invokes them."*
- ⚠️ A second "## 14. Production Concerns" exists at `:11664` (a different chapter; its `14.2` is "No Database Pruning Strategy"). Cite by line.

Both are false since Batch 40 (`02e18f208`, 2026-03-30, *"Migration scaffolding — Dockerfile, GitHub Actions CI/CD, …"*), and this batch makes them more wrong. **Proposal — keep the original as dated history, append the current fact:**
- `:10489` → append: *"— **Superseded 2026-03-30 (Batch 40):** GitHub Actions now runs four jobs — TypeScript Check, Test Suite, Build, Docker Build — on every push to `migration/**` and `main` and on pull requests (`.github/workflows/ci.yml`)."*
- §14.2 (`:11083-11091`) → append after `:11091`: *"**Current state (2026-12, B-MUTATION-ANCHOR-CHECK):** this section describes the pre-Batch-40 system. Tests now run automatically in CI on every push to the review branch; required gates are the four jobs above. Crew tooling run as CI steps (including the blocking move-ledger and mutation-anchor checks) is listed in the System Impact Map §9.16."*
This is two appended sentences per site, no rewrite. **The ask:** rule (a) as proposed, (b) different wording, or (c) out of this batch with a placed home. Default if he rules (a): lands at Step 10.

---

## 7. Entry-point enumeration (first, repo-wide) and component census per hop

**Entry points for the new checker:** exactly two — (1) the new Test Suite step (P-5), (2) a session running it by hand. Nothing else schedules crew tooling: the §9.16 aids have no timer, cron or systemd unit (System Impact Map §9.16: laptop and CI only); `census.mjs --path` on the harness files reports each `NOT REACHED from any start file` with `entry points touching the target (0)` (§10).

**Census per hop:**
| hop | writes / creates | reads | mutates | deletes | schedules |
|---|---|---|---|---|---|
| harness files (`MUTS`/mutation tuples) | their owning batches (census §4 column) | the harness itself when run; **the new checker** | owning batches, by edit | nobody in this batch | CI for the harnesses `ci.yml` names; by hand otherwise |
| target files | their owning batches | the harnesses; **the new checker** | any batch editing the target — **this is the drift source** | nobody in this batch | n/a |
| manifest (new) | this batch | the checker | future harness edits (pin/unpin) | nobody | n/a |
| CI Test Suite step (new) | this batch | GitHub Actions | `ci.yml` editors | nobody | push / pull_request (the only scheduler) |

**The checker writes no state**, so the §9.5(a-ii) deletion-time state-write census is empty by construction: it deletes nothing and writes only stdout.

---

## 8. THE PLAN — each item back-referenced to its finding

| # | item | falls out of |
|---|---|---|
| **P-1** | `scripts/crew-tooling/mutation-anchor-check.mjs` — one entry point. Python harnesses: a sibling `mutation-anchor-extract.py` run as `python3 -I`, walking the module `ast` for the literal mutation tuples (shape A) and for calls to the harness's own `replace(a, b)` helper (shape B), plus row 29's whole-line form (string constants only; anything else → UNCHECKED with reason). JS harnesses: parse the `s.replace('<find>', …)` shape (string-literal first argument only; a regex literal → UNCHECKED). Decode each literal as its language does; normalise `\r\n`→`\n` in the target and **say so in the output**; count; report per `(file, line, anchor)`: EXACTLY-ONCE · ZERO · MULTIPLE · UNCHECKED · EXCEPTED; summary line arms → distinct anchors → harnesses; exit non-zero on ZERO, MULTIPLE, an unpinned UNCHECKED, or a stale EXCEPTED | scope OBJ-2; §3.2 (decoding load-bearing for 10 arms; CRLF artefact); §3.1 |
| **P-2** | `scripts/crew-tooling/mutation-anchor-manifest.json` — **the authority on what is in scope**: every harness from §4 with its target file(s), shape and owning batch; the object-path harnesses (row 45, row 46's 16) listed `n/a` with the reason; the pinned UNCHECKED list per `(file, line, anchor)` with reason (regex, slice, non-literal); the EXCEPTED list, **empty**. **Discovery is a cross-check, not the source:** the checker re-runs the §4 search (names `mutate*`/`*_mutations.py`/`*mutation*`; content `MUTATIONS`/`MUTANTS`/`NOT APPLIED`/`count(…) != 1`, **plus test files carrying the JS `.replace('` shape**) and reports any hit that is neither in the manifest nor on a committed reject list → non-zero. Its blind spot is printed with the result: *a harness that matches none of these patterns is found only by adding it to the manifest*. Proven against §4: the widened search must find all 49 rows, including the two the plain search missed | scope OBJ-1, OBJ-5; §4 finding 1 |
| **P-3** | Output committed at the ref: `Claude Comms and Packages/Change Lists/B_MUTATION_ANCHOR_CHECK_CHANGE_LIST.md` carries the checker's full stdout at the Step-3 ref | scope OBJ-2 "output committed" |
| **P-4** | `scripts/crew-tooling/test-mutation-anchor-check.mjs` — the proofs, each judged by **exit code**: **green arm** over the whole in-scope population at the ref → exit 0, every working anchor EXACTLY-ONCE and listed; **red (a)** an anchor edited to no longer match → non-zero; **red (b)** a target with the anchor duplicated → non-zero; **red (c)** a harness made unparseable / re-anchored to a line number while not pinned → non-zero; **positive control** `O-3`'s pre-re-aim string restored on a copy of `drift_mutations.py` against `dt-install-drift` at the ref → ZERO, non-zero; **CRLF case** the measure-gate **target only** converted to CRLF (its `:122` `\n` is a source escape and stays) → 20/20 EXACTLY-ONCE, exit 0; **synthetic EXCEPTED** entry that matches → non-zero. Fixtures are built on copies in a temp dir; nothing in the repo is mutated | scope OBJ-4, OBJ-5; Langston conditions 1 and 2 (§9) |
| **P-5** | `ci.yml` Test Suite: a new step **after** `CLAUDE.md size cap (warn-only) and move ledger (blocking)`, named `Mutation anchor check (advisory until its green arm passes)`, running `node scripts/crew-tooling/test-mutation-anchor-check.mjs` (the proofs fail the step — a broken checker is not a warning, the `198e6ddcb` precedent) then `node scripts/crew-tooling/mutation-anchor-check.mjs` with `continue-on-error: true` on that second invocation only | scope OBJ-3; §3.3 precedent |
| **P-6** | After a CI run shows the green arm and the checker both green at the ref: a second commit removing `continue-on-error` and renaming the step `Mutation anchor check (blocking)` — reviewed at Step 4 with P-5, the green-arm CI run cited as the gate | scope OBJ-3, Langston's condition on blocking; §3.3 |
| **P-7** | Governance (Step 10): `#1261` — instance 1 reclassified (line-ending artefact, outcome 2/3), `:11884` corrected per §0 row 5, link the checker; `#744` cross-reference; System Impact Map §9.16 per §5; System Manual `:10489` + §14.2 per §6 **if Langston rules (a)**; `BATCH_CATALOG`; `PHASE_HISTORY`; Langston's `MEMORY.md`; `SPRINT_TO_LIVE_PLAN` row 5h1 closed with the report linked; `PHASE_19_PLAN` N/A — no row; the task-list ledger row (or a confirmed `na-skip`); the full Step-10 tier ledger | scope OBJ-6; §0 rows 3 and 5; §5; §6; Langston condition 3 |
| **P-8** | The census did not count matches (§4, last line); **the checker's first run at Step 3 is that measurement.** If it finds any in-scope anchor already at ZERO or MULTIPLE at the ref: it is a **FINDING** with its own §9.4 disposition, never a silent EXCEPTED row — the EXCEPTED list starts empty only if none is found | Langston condition 1 (§9) |

`REVIEWER: none spawned at Step 2 · the census was a helper read, not a review · its per-row counts and refusal columns are labelled NOT RE-READ in §4; the file set, CI column and measure-gate numbers were re-derived by me at c0915b234 · Langston is the pass.`

**UNAUDITED items:** none. The Python sibling in P-1 is the one implementation choice not named in the scope (scope said "one entry point"); it keeps one entry point and lets `ast` parse Python the way Python does, which a JS regex cannot.

---

## 9. Langston's four Step-2 conditions (`1579097927937167493`)

1. **"EXCEPTED starts empty" is a prediction, not a fact; a broken anchor found is a FINDING.** → P-8, and §4 states what the census found at the ref.
2. **The CRLF fixture converts the TARGET only** — the measure-gate harness's `:122` `\n` is a source escape. → P-4 CRLF case, as written.
3. **The task-list ledger row or a confirmed `na-skip`.** → P-7.
4. **Quote `198e6ddcb`, and propose the System Manual correction.** → §3.3 (both commits quoted, including the flip at `63cacfea0`); §6.

---

## 10. AUDIT AIDS RUN

**HEAD recorded by hand:** `c0915b23434d0e08b5785f4b6facd7274257a1b2`, clean tree. Code search and census read the working tree, which equals the ref.

| aid | command | ref | result |
|---|---|---|---|
| `history.mjs` | `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase` on `.github/workflows/ci.yml`, `comms-infra/staging/tests/drift_mutations.py`, `comms-infra/staging/dt-install-drift`, `scripts/measure-gate/test-guard-result-shape.mjs`, `.claude/hooks/guard-result-shape.mjs`, `scripts/crew-tooling/move-ledger-check.mjs` | `124c7f53e` (no harness or target changed to `c0915b234`, header) | all exit 0. `ci.yml` 64 commits / 25 batches / 4 unattributed (`b79929d70` KD-156, `600a4508e`, `9ec7eae83`, `02e18f208` Batch 40 — pre-naming or decision-only); `drift_mutations.py` 21 commits / 4 batches; `dt-install-drift` 34 / 7; `test-guard-result-shape.mjs` 6 / B-MEASURE-GATE; `guard-result-shape.mjs` 7; `move-ledger-check.mjs` 4. Every hit followed: the batches that touched `ci.yml` are recorded in §3.3/§3.4 only where they bear on the step placement; `RUNNING_ISSUES` citations of `ci.yml` (`:156` #579, `:2699` #621, `:11766` #1250, `:11955` #1269) were read — none concerns mutation anchors |
| `census.mjs` | `node scripts/crew-tooling/census.mjs --path <p>` on `ci.yml`, `test-guard-result-shape.mjs`, `drift_mutations.py`, `move-ledger-check.mjs` | `c0915b234` (working tree) | each: exit 1, `NOT REACHED from any start file by a resolvable import`, `entry points touching the target (0)` — expected: these are run by CI or by hand, not imported by the app |
| `code-refs.mjs` | **not run** | — | no TypeScript symbol is changed; the new files are under `scripts/`, outside the TypeScript programs |
| `closeout.mjs` | at Step 10 | — | — |

**Cannot-see lines quoted (census.mjs):**
- *"type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)"*
- *"shell, Python and systemd files are read for entry-point lines only, never as importers"*
- *"string-keyed access (obj[name], route strings, config keys, JSON)"*
**history.mjs:** *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; … multi-hop renames are not tested"*.

**The `scripts/` exclusion, written by hand:** the new checker, its extractor, manifest and tests live under `scripts/crew-tooling/`; the harnesses live under `scripts/`, `comms-infra/`, `token-watch/` and `.claude/hooks/` — **none is in a TypeScript program**, so no type-aware aid can see a reader of any of them. The census in §4 is the substitute.

**The eight blind-spot classes:**
1. *two value lists agreeing* — **APPLIES:** the manifest's harness list vs the harnesses actually in the repo. Covered by discovery-vs-manifest in P-2 (an unlisted harness is a non-zero).
2. *literal copies of a list* — **APPLIES:** the pinned UNCHECKED list copies anchor identities from the harnesses. Keyed per `(file, line, anchor)` and checked in both directions (P-1: a pinned anchor that is now checkable, or gone, is reported).
3. *properties and fields* — N/A: no object field is read or written by the app.
4. *sibling producers of one label or panel* — N/A: no UI.
5. *what a site MEANS* — **APPLIES:** "exactly once" means the anchor names one site; it does not prove the mutant targets the right site. Stated as a limit in the completion report.
6. *error paths* — **APPLIES:** an unreadable target, an unparseable harness, a missing `python3`. Each → non-zero with the reason, never a skip (P-1).
7. *a library's own behaviour* — **APPLIES:** JS `String.replace` with a string pattern replaces the first occurrence only (why `:150` misses MULTIPLE); Python `ast` string constants are already decoded, JS literals are decoded by the extractor. Both pinned by P-4 arms.
8. *files outside the TypeScript programs (`scripts/`)* — **APPLIES to everything here**; written by hand above.

---

## 11. Plain-language summary

**What the audit turned up.** The real case is exactly the one Langston named: a test tool for the deploy-drift checker pointed at a line of code that another fix rewrote on December 2, and it sat pointing at nothing for about two and a half days until someone re-aimed it by hand. The other case in the issue was not real drift — it was a Windows line-ending difference, already reclassified. Three small corrections to the record: that line was rewritten, not moved; the re-aim commit blamed the wrong change; and one sentence the scope said needed editing in the System Impact Map was already removed earlier the same day. The System Manual still says the project has no automatic testing, which has been false since March; a two-sentence correction is proposed. The count: 49 test tools with about 1,300 aimed changes between them; only 12 of the 49 run in the automatic test run, so the other 37 can go stale with nobody noticing. A plain search for these tools also misses two of them, so the list will be kept by hand and the search used only as a cross-check.

**The plan.** Build one small checker that confirms every test tool's target text still appears exactly once, prove it can pass and can fail (including on the real December 2 case), add it to the automatic test run as a warning first, then make it blocking once it has passed there — the same path the move-ledger check took in November. Then update the issue log, the System Impact Map, the System Manual (if Langston agrees the wording) and the batch records.
