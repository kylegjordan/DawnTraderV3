# B-CI-SPLIT-SLOW-TESTS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture · row 5h2 · KD-257 · owner CC-INFRA · reviewer Langston
Scope: `B_CI_SPLIT_SLOW_TESTS_SCOPE.md` (approved in principle, Option A, six conditions C-1..C-6, `1585161241238704293`).
**r2 (Dec 23):** Langston's Step 2 review `1585194058626760756` folded: FINDING-1 (`clsdef.py` is a consumer that fails silently), FINDING-2 (the cut-over sits inside B-WORKFLOW-TRIM's open run-on), P-7 ruled, P-2 and P-3 strengthened, the `ci-wait.sh` line citations corrected. His re-read at `6ad4dfacd` discharges two NOT RE-READ labels: the manifest `ci` field (no reader) and `mutate_birthcap.py` (no shared resource).

## Previously stated vs now

| item | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| Baseline object | Test Suite 1,298 s, one run (`51209022214`) | **critical path median 1,457 s** (p10 1,277, p90 1,552, max 1,869) over **73 green runs**; Test Suite median 1,456 s, max 1,869 s | C-2(a)/Ask 2: same object before and after, a window not one run. That run's Test Suite also **concluded failure** (step "CLAUDE.md size cap … move ledger", `8/9 PASS`); its step timings stand, its verdict does not. |
| "~22 min" wait | ~22 min | **~24.3 min** median critical path | the window median, not one run |
| dt-sql mutant count | 87 (run `51209022214`) | **96 declared** in `mutation-anchor-manifest.json` id 24 at the head | ANALYST's a5 tag commits added mutants (`5296460a7`, manifest fix `66f2ff860`); the tally fence (P-3) reads the declared count, never a number written here |
| dt-sql mutation time | ~530 s, and the scope's floor *"the dt-sql job cannot beat its own ~530 s, so ~45% is the theoretical best; a result under ~55% is read as runner queueing"* (scope Ask 2) | **721 s** in the newest green run (`51257993150`, 96 mutants, 4 workers; `05:51:10.50`→`06:03:11.88` from its closing lines), **803 s** in the probe at 4 workers | nine more mutants (87→96) and runner variance. At the default 4 workers, Option A's dt-sql job alone would land at ~53-59% of baseline: inside the 60% line but with no margin. The floor and the "under ~55% = queueing" reading both assumed 530 s. **They are withdrawn; P-7's measured floor replaces them** |
| Option A estimate | ~9-10 min | **~9 min at default workers; ~5.5 min with P-7** | A3 measurement below |
| `clsdef.py` disposition | "unaffected *(confirm at Step 3)*" | **change**: it parses `ci-wait.sh`'s output, not its path (A4) | Langston FINDING-1; I read the path match off a grep line and did not open the file |
| P-7 | recommendation (a): count collisions, then 8 workers | **ruled: birth cap 8 unconditional; dt-sql (c) bind-0 handshake first, then 8** | Langston: 0 of 140 bounds the per-pick rate only at ~2.1%, and the carrier (stderr) does not exist in production |
| SIM job-set entry | "no entry" | **`SYSTEM_IMPACT_MAP.md:1497` names all four jobs** | C-1, my truncated search; MISTAKE trailer at `11ed60c24` |

## Audit

### A1 — Baseline window (Ask 2, C-2 rule 29(a))

- **Population:** every run of workflow `CI` on `migration/aws-supabase` in the 200 newest (created 2026-12-20T13:26:30Z → 2026-12-23T05:07:13Z, read 05:1xZ Dec 23). Of 200: 118 cancelled (KD-156 queue replacement), 73 success, 7 failure, 2 running. **Baseline = the 73 success runs with four completed jobs.** Failure runs excluded because a red Test Suite can stop early.
- **Object:** critical path = latest job `completed_at` minus earliest job `started_at`, from `GET /actions/runs/{id}/jobs`. Same API fields will grade the after-runs.
- **Result:** median **1,457 s**; p10 1,277; p90 1,552; max 1,869. Test Suite median 1,456 s ⇒ **Test Suite is the critical path in effect** (the other three finish inside it).
- Derivation: appendix A lists every run id with its figures, so Langston can re-derive from the jobs API.

### A2 — Where Test Suite's time goes (run `51209022214`, step API + log timestamps)

| step | s |
|---|---|
| Token-watch storage tests | **1,025** |
| Run tests (vitest) | 109 |
| Database-map integrity | 40 |
| Checkout + containers + setup | ~54 |
| every other step | ≤ 17 each, ~70 total |

Inside the storage step (gaps between each suite's closing line; **one run**, timings re-derived by me from the log, superseding PM's NOT-RE-READ figures):

| command | s | its closing line |
|---|---|---|
| `dt_sql_mutations.py` | **531** (00:44:09 → 00:53:00) | `87 of 87 killed (4 workers)` |
| `mutate_birthcap.py` | **305** (00:37:51 → 00:42:56) | `175 of 175 killed (4 workers)` |
| `mutate_p10_bound_exit.py` | 61 | KILLED lines, no tally |
| `mutate_cold_offbox.py` | 49 | `18 of 18 mutations caught` |
| `dt_sql_tests.py` | 18 | `68 passed, 0 failed` |
| everything else in the step | ~61 | |

### A3 — CPU-bound or wait-bound? (scope Step-2 item)

- **Code:** `dt_sql_tests.py` sleeps on purpose — `time.sleep(4)` `:419`, `time.sleep(5)` `:436`, `time.sleep(1)` `:544`, three `build(timeout=1, grace=1|2)` timeout paths (`:413`, `:434`, `:687`, `:709`). ≥ ~15 s of its ~18 s wall is deliberate waiting. `dt_sql_mutations.py:178-185` runs all three dt-sql suites **per mutant** (≈21 s each), `:195` pool = `os.cpu_count()` = 4.
- **Arithmetic:** (1 base + 87 mutants) × ~21 s ÷ 4 workers ≈ 460 s vs 531 s observed — consistent with a pool that is mostly **asleep, not computing**.
- **Measured:** probe branch `migration/infra-ci-probe-5h2` (`af60b8168`, measurement only, never merged), run `51256460295` (job `05:28:17Z`→`06:05:47Z`, success). One `ubuntu-latest` runner, `nproc=4`, Python 3.14.4, psql 18.7. Each suite ran alone, one after another, under `/usr/bin/time`. Object: wall and user+sys CPU seconds of one suite run. Population: one run per row; a single probe run, so these are not decision-grade alone. The decision rests on their *direction*, which is large and consistent across rows.

| suite | workers | rc | tally | wall s | user+sys s | cores busy (CPU÷wall) |
|---|---|---|---|---|---|---|
| `dt_sql_mutations.py` | 4 | 0 | 96 of 96 killed | 803.3 | 917.8 | 1.14 of 4 |
| `dt_sql_mutations.py` | 8 | 0 | 96 of 96 killed | **470.9** | 1072.3 | 2.28 |
| `dt_sql_mutations.py` | 12 | 0 | 96 of 96 killed | 406.6 | 1160.7 | 2.85 |
| `mutate_birthcap.py` | 4 | 0 | 175 of 175 killed | 332.2 | 264.6 | 0.80 |
| `mutate_birthcap.py` | 8 | 0 | 175 of 175 killed | **184.0** | 286.6 | 1.56 |
| `dt_sql_tests.py` | — | 0 | 90 passed | 24.4 | 4.0 | 0.16 |
| `dt_sql_login_tests.py` | — | 0 | 114 passed | 2.4 | 2.2 | — |
| `dt_sql_role_setup_tests.py` | — | 0 | 88 passed | 2.5 | 2.5 | — |
| `test_birthcap.py` | — | 0 | 248 passed | 6.8 | 1.1 | — |

- **Verdict: WAIT-BOUND.** At the default 4 workers both runners keep about one core busy out of four. Doubling the workers cuts wall time by 41% (dt-sql) and 45% (birth cap), and CPU rises only 17% and 8%. At 12 workers the dt-sql gain flattens (-14% more for +8% CPU), so 8 is the knee. This confirms the code reading above: the pool sleeps on the suite's deliberate waits.
- **What a worker change touches (C-5 adjacent).** `dt_sql_mutations.py:186-194`: concurrent copies share one resource, a TCP port that `dt_sql_tests.py` finds free, closes, and hands to `fakepg_server.py` (binds at `fakepg_server.py:70`) a process later. Langston measured 0 collisions in 140 picks at the default pool. **8 workers doubles the number of copies racing for that window.** A collision fails a section-9 test, so a surviving mutant could read as killed (a false kill; inflated score, not a red run). The probe's 96/96 at 8 and 12 does not test this, because every mutant is killed at 4 too. `mutate_birthcap.py` has no shared port (grep for `bind`/`port` in it returns none; NOT RE-READ beyond that grep). **P-7 asks for a ruling.**
- **Newest green run, same object** (`51257993150` at `02a4a1840`, Test Suite `05:39:00Z`→`06:04:20Z` = **1,520 s**; storage step 1,236 s): `mutate_birthcap.py` 312 s (`05:44:39.51`→`05:49:51.50`), `dt_sql_mutations.py` 721 s, dt-sql plain suites ~4 s together in that run (`05:51:06.84`→`05:51:10.50`; the probe's 24 s for `dt_sql_tests.py` is one run). The two slow suites plus their plain tests are **~1,040 s of Test Suite's 1,520 s**.

### A4 — Consumer census of the job names and the job count (Ask 3, C-1)

Population: `git grep` over the whole tree at `11ed60c24` for `Docker Build`, `TypeScript Check`, `four jobs`, `four required`, `all four`, `4/4`, `4 checks`, `four CI` (327 / 329 / 112 / 13 / 595 / 444 / 56 / 54 files — line-matching files, dominated by historical reports). **Live consumers** (everything outside completion reports, change lists, scope files, archives and dated ledgers):

| consumer | what it says | disposition |
|---|---|---|
| `scripts/crew-tooling/chores/ci-wait.sh:6,:11,:24,:42,:45` | `:6` exit-0 text "all four"; `:11` exit-5 text "differs from the four names"; `:24` `REQ`; `:42` the job-set compare and its exit-5 message; `:45` `CI GREEN 4/4` | **change** — REQ six, texts from `${#REQ[@]}` |
| `scripts/crew-tooling/chores/ci-wait-self-test.sh:12-16` | fake gh prints the four | **change** — six, plus an `old-four` case → 5 |
| `.claude/skills/workflow-05-ci/SKILL.md:3` (description), `:8`, `:10-11`, `:21` | "all four", the four names; `:21` "a 4/4 run" | **change** |
| `.github/workflows/ci.yml:27` (r2, Langston) | comment "waiting for a 4/4 run" | **change** |
| `CLAUDE.md:17` (§0.a "4/4 green"), `:329` (§7 "4 checks … ALL 4 GREEN since B56") | | **change** (rules file; same commit) |
| **`AGENTS.md:54`** — *not on Langston's list* | the Codex crew's rule: "check all four jobs (… names …)" | **change** |
| **`.claude/hooks/guard-ci-cited.mjs:4`, `:239`** — *not on Langston's list* | message text "ALL FOUR jobs"; no count logic (read whole file's matches) | **change text** |
| `1-system-manual/SYSTEM_MANUAL.md:11127-11129` §14.2, `:11174` Ch.10 | "Four jobs are the required gates" | **change** |
| `1-system-manual/SYSTEM_IMPACT_MAP.md:1497` | names the four | **edit in place** (C-1) |
| `1-system-manual/LEVER_INVENTORY.md:510` | "CI green (Test Suite + Build + Docker Build min)" | **change** (names a minimum; becomes "every required job") |
| `scripts/crew-tooling/mutation-anchor-manifest.json` ids 24, 27 `"ci"` | CI line of each harness (251, 236) | informational, **unchecked** by `mutation-anchor-check.mjs` (only `--ci` flag use) and already stale (dt-sql runs at `ci.yml:260`); **update the two moved rows** |
| `scripts/governance-checker/fixtures/exceptions-ledger-at-a3097dc6a.md:124` | pinned fixture | **do not touch** (Langston) |
| **`scripts/pm/token-measure/clsdef.py:3-5,:10,:13-15`** (r2, Langston FINDING-1) | parses `ci-wait.sh`'s **output**: `:3` `CI_GREEN` regex on `CI GREEN 4/4 <sha>` (`fullmatch` at `:14`); `:4` `CI_JOBS` = the four names; `:5` `CI_SUCCESS_ROWS`; `:10` the `'CI GREEN 4/4 '` guard; `:13-15` a fixed four-line lookback compared by set equality. After the change `ci_green_refs()` returns an empty set with no error. Readers: `chains.py:88,:95,:110,:140,:266`, `codex-tokens.py:79`, `mistakes.py`, `tok2.py` (all load it by `exec`); at `chains.py:95` a green row would read as not-green and the CI chain stops counting greens | **change** — see P-4 |
| `1-system-manual/pm/*` (SESSION_LOG, CHANGE_LOG, DECISIONS, PM_BOARD) | dated records of past runs | historical, untouched |

NOT RE-READ: the completeness of this census beyond the eight search strings; a consumer spelling the count differently ("six"/"both jobs") is outside it.

### A5 — Environment needs of the moved suites (C-4)

`dt_sql_tests.py` uses `fakepg_server.py` (`:8`, `:33`), not the Postgres service; `psql` comes from the runner image (probe prints `psql --version`). `test_birthcap.py` / `mutate_birthcap.py` are stdlib. ⇒ **neither new job needs a service container, `npm ci` or Node.** The discriminator for a silently skipped arm is the tally (P-3), not this inventory.

### A6 — `if: !cancelled()` today (C-3)

The storage step is one `run: |` block under the default `bash -e`; a failure in any line skips every later line, so today a red `test_p10_bound_exit.py` hides the whole dt-sql group. Independent jobs report each group on a red run — **a gain**. At job level `if: !cancelled()` without `needs:` is a no-op; the new jobs carry **no `needs:` and no `if:`**, deliberately.

### A7 — Gate transition (new, not in scope)

`ci-wait.sh` compares the run's job set to its own hard-coded `REQ`. After the change:
- a clone that has **not pulled** runs the old four-name list against six-job runs → exit 5 until it pulls;
- the new script graded against a **pre-change sha** sees four jobs → exit 5.
The hard-coded list is the point of exit 5 (deriving it from the sha's own `ci.yml` would let a deleted job pass), so it stays hard-coded. Plan P-6: the cut-over push uses the "RULES CHANGED — PULL AND RELOAD NOW" notice; the exit-5 message names the batch so a reader knows why. Pre-change shas are not graded after the cut-over (KD-156: grade the head).

### A8 — Ledger and provenance

Scope §3 holds the provenance table (Batch 40 `02e18f208`; storage step `fdbc0a6c7`; dt_sql_mutations `18cb46eb2`; mutate_birthcap `9fc98626e`; ci-wait `c0c9ca24c`; Q33 departure; KD-156). Ledger: `RUNNING_ISSUES.md:2725-2726`. No decision found that requires the slow suites to share Test Suite's runner; Q33's four-job count is retired deliberately (Langston Ask 1).

### A9 — Provenance evidence, prior-capability search and ledger (PM step check, workflow-01 items the scope lacked)

**(a) Introducing commits, quoted verbatim.**
- **The CI job set, Batch 40, `02e18f208416085d55be7df37e7e4456fd12862e` (2026-03-30):** *"- GitHub Actions CI (typecheck, test, build, Docker build on PR)"* and *"No existing application code modified. Replit stays on dawntrader-v4 untouched."* — `git log -S "Docker Build" --reverse -- .github/workflows/ci.yml` returns only this commit, so the four jobs date from the scaffold and were never re-decided. Intent: a migration scaffold's standard four gates, not a reasoned count.
- **The four-job COUNT as a rule, B-PLAN-CURRENCY-CHECK P30, `fd9440c31` (2026-09-30):** *"Q33 (scope 10i): a STEP inside Test Suite, not a fifth job, carried as a labelled departure from 10c's "CI job" wording in the ci.yml comment. The four-job count in workflow-05-ci, guard-ci-cited.mjs and CLAUDE.md section 7 stays true."* Intent: keep the existing statements true; no claim that four is required for its own sake (Langston Ask 1).
- **The storage step, B-TOKEN-WATCH-STORAGE, `fdbc0a6c7e4c3e51eb694fe34557eb9bfa0d2e2e` (2026-11-05):** *"Evidence finding: token-watch had no CI carrier; ci.yml gains a step running test_due_storage.py and mutate_due_storage.py."* Intent: a carrier for suites that had none; it later accumulated the dt-sql and birth-cap suites.
- **The earlier speed-up, B-DB-READONLY-ROLE, `5c3dc612a9c9913960697fd383a029c8e9aeb4e6` (2026-11-22):** *"Both runners now give each mutant its OWN scratch copy of the package and run them in a thread pool (MUTANT_WORKERS, default os.cpu_count(); 1 = the old serial behaviour)."* Its measured cause: *"the Test Suite job ran ~22 min … two serial mutant runners were ~17 of those"*. Intent: finish inside the push cadence. This batch is the same problem one step further: the pool is now bounded by the runner's 4 vCPUs and by the deliberate sleeps (A3).

**(b) Does the capability already exist?** Searched: `git log -S "strategy:" -- .github/workflows` → **no commit** (no matrix or sharded job has ever existed); `git grep -nE "strategy:|matrix:|shard" HEAD -- .github vitest.config.* package.json` → no hit; `git log -i -E --grep='split (the )?(test|ci|slow)|parallel (test|job|ci)|ci matrix|shard'` → 15 hits, all about the crypto recorder's feed shards, none about CI. `.github/workflows/` holds one file, `ci.yml`. **Nearest existing capability = the in-job mutant pool (`5c3dc612a`), which this batch reuses unchanged** (no new runner code; the split moves commands, it does not rewrite the suites).

**(c) Ledger searched, named.** `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, and these completion reports in `Claude Comms and Packages/Batch Completion/`: `BATCH_40_COMPLETION_REPORT.md`, `B_PLAN_CURRENCY_CHECK_COMPLETION_REPORT.md`, `B_DB_READONLY_ROLE_COMPLETION_REPORT.md`, `B_TOKEN_WATCH_STORAGE_COMPLETION_REPORT.md`, `B_MUTATION_ANCHOR_CHECK_COMPLETION_REPORT.md`, plus a regex over the whole folder for "Test Suite … split/separate job/fifth job/parallel" → 3 hits (`RUNNING_ISSUES.md:3033`, `:10735`, `B_XSTOCK_FEE_CONTRACT_COMPLETION_REPORT.md:30`), all false matches on the word "job"/"split" in unrelated senses. `B-WORKFLOW-TRIM` (owner of `ci-wait.sh`, `c0c9ca24c`) has no completion report file under that name. **Result: no prior decision that the slow suites must share Test Suite's runner, and no rejected split.** NOT RE-READ: the regex is a lead, not a proof of absence over differently-worded text.

### A10 — Sources read (workflow-02, the six sources)

1. **Code at the ref:** yes — `ci.yml`, `ci-wait.sh`, `ci-wait-self-test.sh`, `clsdef.py` and its readers, `dt_sql_mutations.py`, `dt_sql_tests.py`, `fakepg_server.py`, `mutate_birthcap.py`, `mutation-anchor-manifest.json`, `mutation-anchor-check.mjs`, `guard-ci-cited.mjs`.
2. **Runtime + database:** runtime = the GitHub Actions jobs and steps API and logs (73 green runs, Appendix A; probe run `51256460295`). Database: N/A — no table or query is touched.
3. **System Impact Map:** yes — `:1497` (A4); a §9.16 entry is planned at Step 10.
4. **System Manual:** yes — §14.2 and the Chapter 10 row (A4).
5. **Ledger + batch reports:** yes — A9(c).
6. **`bridge/canonical/`:** not consulted. Every changed file post-dates the 2026-01/02 governance change: `ci.yml` first appears in Batch 40 `02e18f208` (2026-03-30), and the rest later (scope §3 provenance table, A8; evidence A9(a)).

### AUDIT AIDS RUN

Tree at `0179af8e7` (clean, `git status --porcelain` empty). Changed components: `.github/workflows/ci.yml`, `scripts/crew-tooling/chores/ci-wait.sh`, `scripts/pm/token-measure/clsdef.py`, `comms-infra/staging/tests/fakepg_server.py`, `comms-infra/staging/tests/dt_sql_tests.py`, plus the new fence and generator.

- **Code search (`code-refs.mjs`): not run — no TypeScript symbol is changed.** Every changed file is YAML, Bash or Python outside the TypeScript programs, which the tool does not read.
- **Census:** `node scripts/crew-tooling/census.mjs --path <file>`, once per changed file. Header for each: `CENSUS <name> at 0179af8e7 (working tree)`. All five returned `NOT REACHED from any start file by a resolvable import` and `entry points touching the target (0)`. That is expected and accounted for: CI runs them from `ci.yml`, by hand or from GitHub's runner, never from `server/index.ts`. No hit to follow. Cannot-see lines quoted: *"shell, Python and systemd files are read for entry-point lines only, never as importers"*; *"string-keyed access (obj[name], route strings, config keys, JSON)"*; *"systemd units and cron on a host but not in this repo"*. **Not stated by the tool, written here: census does not read `scripts/` as a TypeScript program**, so every consumer in A4 came from `git grep`, not from an aid.
- **History** (`history.mjs <path> --ref origin/migration/aws-supabase`, at `0179af8e7316`):
  - `ci.yml`: 69 commits, 28 batches. The storage step is from B-TOKEN-WATCH-STORAGE `fdbc0a6c7`; the mutation lines from B-TOKEN-WATCH-BIRTH-CAP `9fc98626e`, B-DB-READ-TOOL and B-MUTATION-ANCHOR-CHECK.
  - `ci-wait.sh`: 3 commits, all B-WORKFLOW-TRIM.
  - `clsdef.py`: 3 commits, B-WORKFLOW-TRIM plus PM's `6918c94a3`. **Both are B-WORKFLOW-TRIM instruments, which is FINDING-2's ground.**
  - `fakepg_server.py`: 1 commit, B-DB-READ-TOOL `18cb46eb2`.
  - `dt_sql_tests.py`: 13 commits, 4 batches (B-DB-READ-TOOL, B-DB-READONLY-ROLE, B-HELSINKI-DISK-RETENTION, B-EXIT-DECISION-RUNG-STAMP).
  - RUNNING_ISSUES, DECISIONS and DELETED_COMPONENTS_LOG: 0 entries cite any of the five by file name. Cannot-see quoted: *"issues citing the component by prose name, not file name"*.

**The eight blind-spot classes:**
1. **Two value lists agreeing:** TOUCHED. The six-name job list will live in `ci.yml` job `name:`s, `ci-wait.sh:24` `REQ`, `clsdef.py:4` `CI_JOBS`, the `ci-wait-self-test.sh` fake output, `AGENTS.md:54` and the Step 5 skill. Compared by hand in A4. P-4 makes them agree, and the self-test's `old-four` case proves `REQ` refuses the old set.
2. **Literal copies of a list:** TOUCHED. The frozen command list (P-2) copies `ci.yml`'s commands; it is generated mechanically, never hand-copied, and the fence compares the two.
3. **Properties and fields:** TOUCHED, non-TypeScript. `mutation-anchor-manifest.json` `declared` is read by P-3; its `ci` field has no reader (Langston's re-read).
4. **Sibling producers of one label:** TOUCHED. The `CI GREEN` line has exactly one producer, `ci-wait.sh:45` (`git grep "CI GREEN"` outside docs: the other hits are `clsdef.py`, which reads it, and the probe fixtures `chains.py:221` and `codex-tokens.py:167-202`, which forge it on purpose).
5. **What a site means:** TOUCHED. FINDING-1 is exactly this: an empty `ci_green_refs()` set means "no green", not "failed to read". P-3's rule, a missing tally fails and never reads as zero, is the same class.
6. **Error paths:** TOUCHED. A `fakepg_server.py` bind failure goes to stderr, which `run_suite` drops (`dt_sql_mutations.py:181`), so it reads as a false kill. P-7a turns it into a loud failure. `ci-wait.sh` exit codes 5 and 6 are covered in A7.
7. **A library's own behaviour:** TOUCHED. Runner scheduling and the `os.cpu_count()` default worker count on GitHub's image. P-7 sets the count explicitly, and P-3 refuses an unset or ≤ 1 `MUTANT_WORKERS`.
8. **Files outside the TypeScript programs:** TOUCHED, all of them. No aid sees them; A4's consumer census is `git grep`, NOT RE-READ beyond its eight strings.

## Implementation plan

Each item names the audit finding it falls out of. Nothing here is `UNAUDITED`, except where marked.

| # | item | from | what changes |
|---|---|---|---|
| **P-1** | **Two new jobs, Option A.** `dt-sql-mutations` ("Mutation tests (dt-sql)") runs `dt_sql_tests.py`, `dt_sql_login_tests.py`, `dt_sql_role_setup_tests.py`, `dt_sql_mutations.py` (today `ci.yml:257-260`). `birthcap-mutations` ("Mutation tests (birth cap)") runs `test_birthcap.py`, `mutate_birthcap.py` (`:244-245`). Each job: `runs-on: ubuntu-latest`, `actions/checkout@v4` (no `fetch-depth: 0`; neither suite reads history), **no service, no Node, no `npm ci`** (A5), **no `needs:`, no `if:`** (A6). The six lines leave the storage step; every other line of it stays in Test Suite in its current order. | A2, A5, A6 | `ci.yml` only |
| **P-7** | **RULED (Langston `1585194058626760756`), split by job.** **Birth cap: `MUTANT_WORKERS: 8`, unconditional** (no shared resource; 175/175 at 8 in the probe). **dt-sql: P-7a first, then P-7b.** **P-7a, the handshake:** `fakepg_server.py` (already takes the port as `argv[1]`) binds port 0, prints the bound port on one line, and `dt_sql_tests.py` reads that line in place of the blind `time.sleep(1)` at `:544`. The race goes, the sleep goes (~1 s × 97 copies), and a bind failure becomes a loud test failure instead of a false kill. Langston amends the scope's "does not rewrite the suites" wording to admit this (§13 disposition 1). **P-7b:** `MUTANT_WORKERS: 8` on the dt-sql job, only after P-7a is green. **r5 (Langston FINDING-4, `1585206483233017877`):** the handshake is a checked assertion, not a parse. A dead or silent server gives `readline()` → `''` → `int('')` → a traceback on stderr → a nonzero rc, which in the mutant pool is a false kill, the exact failure P-7a exists to remove. So the read is a bounded wait on that one line, and a missing or non-numeric line produces an explicit `check(...)` `FAIL` row on **stdout**, the only channel `run_suite` collects (`dt_sql_mutations.py:181`). Riders in the same commit: the `dt_sql_mutations.py:188-195` comment block ("ONE EXCEPTION, a shared resource", with the 0-of-140 figure) and `fakepg_server.py:4`'s usage line are rewritten, since both become false. If P-7a turns out bigger than ~10 **code lines across the two files, excluding comments and docstrings**, I go back to him; it does not fall through to (a). (b) refused (2% margin). | A3 | `fakepg_server.py`, `dt_sql_tests.py`, `ci.yml` `env:` |
| **P-2** | **Command fence (OBJ-2).** `scripts/crew-tooling/ci-command-fence.mjs` (plain Node, builtins only, like the governance-checker steps) extracts every test command from every `run:` block in `ci.yml`, with the job and `if:` it sits under, and compares the multiset against a committed frozen list. **r2 (Langston):** the post-move list is generated **mechanically**, never hand-edited: a committed generator reads the parent ref's `ci.yml`, moves the six commands by their exact command strings into the two named jobs, and writes the list. The generator and its output are committed together, so a mistake made identically in `ci.yml` and the list cannot pass. It runs as a Test Suite step. **Mutation proof, three run mutants:** a dropped line, a duplicated line, a line moved under `if: false`; each must turn the fence red by exit code. | A2, OBJ-2, C-2 | new script + frozen list + one step |
| **P-3** | **Tally fence (C-2).** Each new job pipes its runner through a check that requires the exact closing line `N of N killed (W workers)`, with N read from `mutation-anchor-manifest.json` `declared` (id 24 = 96, id 27 = 175 at the head), never a number written in `ci.yml`. **r2 (Langston): W is read from `$MUTANT_WORKERS`, never written a second time, and the check refuses if the variable is unset or ≤ 1** — so an env that never reaches the process (typo'd name, wrong `env:` level) is a red run, not a silent 2× slowdown. **A missing tally fails, never zero.** Plain-suite tallies (`N passed, 0 failed`) are checked the same way against N > 0. | A2 (87→96 drift), C-2 | inline step in each job |
| **P-4** | **Gate and every consumer of the job set (OBJ-3, A4 census).** `ci-wait.sh` `REQ` to six names, and its exit-5 text names this batch (A7). `ci-wait-self-test.sh`; the Step 5 skill (its four job names and the description's "all four", `SKILL.md:3`); `CLAUDE.md` §7 CI line; `AGENTS.md:54`; `.claude/hooks/guard-ci-cited.mjs`; System Manual §14.2 and its Chapter 10 row; `SYSTEM_IMPACT_MAP.md:1497` edited in place; `LEVER_INVENTORY.md:510`; the Q33 comment in `ci.yml` (`:279-291`), whose four-job reason is retired (A9(a)). **Also, not in the scope's list:** `mutation-anchor-manifest.json` ids 24 and 27 carry a `ci` line field (251, 236). It is already stale against today's lines (260, 245), and a grep of `mutation-anchor-check.mjs` finds no read of it. Update it to the new line numbers as documentation (Langston re-read: no reader). **r5 (Langston FINDING-3):** P-4 executes against **every count statement in each listed file**, not an enumerated line list. Two the census missed: `workflow-05-ci/SKILL.md:22` ("Pull `jobs[].conclusion` and check all four") and `ci-wait.sh:2` ("report the four jobs"). Before the Step 4 dispatch, each changed file is re-grepped for `four`, `4/4`, `all 4` and the four job names, and the hit list goes in the Change List. **r2 additions (FINDING-1):** `workflow-05-ci/SKILL.md:21`; the `ci.yml:27` comment; and **`clsdef.py`**, which must keep classifying historical transcripts: `ci-wait.sh` prints `CI GREEN <n>/<n> <sha>` with n from `${#REQ[@]}`, and `clsdef.py` accepts each known job set (the four before the cut-over, the six after) with a lookback of that set's length. Its fixtures are probes, not subjects (`chains.py:221`, `codex-tokens.py:167-202`): each gains a six-job case and keeps its four-job case, so neither passes vacuously. `scripts/pm/token-measure/` is PM's instrument, so the `clsdef.py` change is called in to PM before it is made. | A4, A7, A9 | listed files |
| **P-5** | **Timeouts (OBJ-5, C-6).** Initial dt-sql/birth-cap caps were 20/10 min from probe maxima with about 2× headroom. Change List §19 re-reads all seven from the fixed 20 successful P-8 runs. Retain existing 10 min TypeScript, 50 min Test Suite (677 s, 4.43×, below the KD-156 rider B reopening threshold), 10 min Build, 10 min Docker, 20 min dt-sql and 10 min birth cap. Proposed retention for P10 is 15 min (542 s, 1.66×, 358 s spare), with R5's reviewed cap and explicit Coltrane confirmation under C-6 pending. Carry this decision and its population limits into Step 11 before grading OBJ-5. | A1, A3 | `ci.yml` and Change List §19 |
| **P-9** | **Window (r2, Langston FINDING-2).** B-WORKFLOW-TRIM's CLAUDE run-on interval `[2026-12-22T23:03:00Z, 2026-12-24T13:30:50Z)` is open, and its `until_event` (`DEPLOY_WINDOWS.jsonl`, amend 12-23T05:40Z) says a change to the chore wrappers or the classifier during a run-on restarts that chain's count. P-4 changes both (`ci-wait.sh`, `clsdef.py`). **PM ruled (`1585196407248265337`): no restart; wait.** The release is **PM's post saying the trim's Claude CI chain is read and closed**, not a clock time: earliest 2026-12-24T13:30:50Z, latest 2026-12-26T13:30:50Z if that chain runs on short of its minimum. **Until that post, no edit to `ci.yml`, `ci-wait.sh` or `clsdef.py` runs on ANY `migration/**` branch, topic branches included** (their CI and the waits on it fall inside the measured interval, and a six-job green has no `CI GREEN 4/4` line). P-7a, the command fence and its generator go ahead meanwhile. The `clsdef.py` diff goes to PM with the Step 4 dispatch. **This batch's own `open` row: WITHDRAWN (Langston `1585204401835089993`):** the Step-2 obligation is scoped to a window read ON STAGING (`workflow-02-audit-and-plan/SKILL.md:32`), and P-8 reads the Actions jobs API. It revives only if a P-7/P-8 leg comes to read staging. Original reasoning: Measured before filing: `obs-windows.py check` turns every open row into a deploy refusal (exit 5), so each staging deploy until P-8 closes would have to name B-CI-SPLIT-SLOW-TESTS in `--in-window` and would raise one alert for it, for a measurement that no staging deploy can disturb. P-8's window is stated here instead (first six-job runs after the cut-over, through Step 8). If Langston still wants the row, it is filed as he words it. | Langston FINDING-2 | — |
| **P-6** | **Transition (A7).** The cut-over push carries the "RULES CHANGED — PULL AND RELOAD NOW" notice so every clone pulls the new `ci-wait.sh` before it grades a six-job run. Pre-change shas are not graded after (KD-156). | A7 | push notice |
| **P-8** | **After measurement (OBJ-4).** The same API object as A1 (critical path = latest job `completed_at` minus earliest `started_at`) over a population fixed here before any after-run exists (r4, Langston `1585204401835089993`):<br>• **Counted runs:** every run of workflow `CI` on `migration/aws-supabase` with `conclusion: success` and **all seven jobs completed**, whose head contains the cut-over commit, the P-7b commit (8 workers) **and the P-10 move `b2aa8f9acb4c2d31051b66beee56c916eeada2cc`**. **Amended r7, before any seven-job run on the review branch had completed (B-CI-SPLIT-SLOW-TESTS P-10, Langston gate R5 `1587110884411449385`):** the 1,457 s baseline predates the P10 landing, so a run that still carries the P10 pass inside Test Suite holds a term the baseline never held. Six-job runs whose head contains the cut-over and P-7b but not `b2aa8f9ac` are a separate arm ("6 jobs, P10 in Test Suite"): reported on their own with n and median, **never pooled** into the graded median, and they do not start the window. **"Contains" is an ancestry test:** `git merge-base --is-ancestor <cut-over sha> <run head_sha>`, and the same for P-7b and for `b2aa8f9ac`: all three, for the graded arm (R4 finding 4, Langston `1587151932533903452`); never `created_at` against a push time, which over 7 days of several sessions pushing and re-runs would bin runs into the wrong arm (r6, Langston FINDING-6 `1585228530587799724`). Failure and cancelled runs are excluded, as in A1. **Stated, not changed (the window is open):** a run that contains `b2aa8f9ac` but whose job set is no longer the seven falls out of BOTH arms: it is counted in neither, and the readout NAMES every such run with its job census (and any run whose head drops or re-lands the P-10 move); a job added inside the window is a declared step change, not a datapoint (R4 finding 4; Langston `1587159160045441229` point 3).<br>• **Arms kept apart:** if P-7b lands after the cut-over, six-job runs between the two are a separate arm ("6 jobs, 4 workers"). They are reported on their own, with their n and median, and **never pooled** into the graded median.<br>• **If P-7b never lands** (P-7a goes back to Langston above ~10 code lines and is not committed, so the 8-worker arm would be empty by construction), **the "4 workers" arm (seven jobs since r7) becomes the graded arm**: same population rules, same window, same n = 20, same first-20 median, same 874 s line. A3 puts that arm at ~53-59% of baseline, a real test with thin margin, set here before any after-run exists (r6, Langston FINDING-5 `1585228530587799724`; committed before the cut-over push).<br>• **Minimum n = 20** counted runs. **Window bound:** from the first counted run to whichever comes first, the 20th counted run or 7 days. If fewer than 20 are counted when 7 days elapse, OBJ-4 is reported **UNGRADED with the n seen**, never as a pass.<br>• **Grade:** the median over exactly the first 20 counted runs (not "until it looks good"), with p10, p90 and max beside it as in A1. **Per counted run, the readout also NAMES the job that held the critical path** (the job whose `completed_at` is the latest) with its seconds beside the critical path. The graded arm carries a seventh job the 1,457 s baseline never held, so the comparison is clean only while `p10-mutations` is not the path-holder; A1 earned its "Test Suite is the critical path" only by printing Test Suite seconds beside it, and the seven-job readout gets the same treatment so the term is measured, not inferred (folded into P-8, no new gate; Langston `1587188610103513168`).<br>Pass = median ≤ 60% of 1,457 s = **874 s**; expected ~520-560 s with P-7, where the rest of Test Suite (~480 s) becomes the next-longest leg. The derivation script is committed with the measurement. | A1 | completion report |
| **P-10** | **CANDIDATE, added 12-26, outside Langston's Step-2 PROCEED; ruling owed at Step 4 (Langston 2026-12-26, on P10 item (b)).** `B-TOKEN-WATCH-FOLLOWUP-MEMORY` P10 adds `test_p10_measure.py` and `mutate_p10_measure.py` to Test Suite's "Token-watch storage tests" step (`1319920b4f29a5702a163d5b8ca892b844125159`, topic `migration/infra-p10-install`; on the review branch only after KD-271 lands it). Measured cost on Linux: **+6m00s** to Test Suite (27m52s at run `51664479755` to 33m52s at run `51927547035`), of which the mutant pass is about 6m00s and the test about 4 s (bounds from log flush times, ±1 s). The item: decide whether `mutate_p10_measure.py` moves to a slow-lane job this batch builds, with its tally under P-3, or stays on the default path. Until ruled it stays where P10 put it; A2's baseline predates it, so P-8's before/after must name which side of the P10 landing each counted run sits. **RULED 2026-12-28 (Langston gate R5, `1587110884411449385`): move it, with its suite, to a seventh job `p10-mutations`, run bare (no tally, no `MUTANT_WORKERS`); built per Change List §8.** | P10 item (b) | ruled — built |
| **G** | **Governance (OBJ-6).** System Manual §14.2; SIM §9.16 new entry and `:1497` in place; `BATCH_CATALOG`; `PHASE_HISTORY`; `SPRINT_TO_LIVE_PLAN` row 5h2; the Step 10 tier ledger in full. | OBJ-6 | Step 10 |

**Cost note (not a gate).** The repository is public (`gh api`, `visibility=public`), so runner minutes are not billed. Two more jobs add ~1 min of checkout and setup each.

## Plain-language summary

**What the audit found.** The CI wait is about 24 minutes, and nearly all of it is one job running two slow sets of safety tests one after the other. Those tests mostly sit waiting rather than working, so splitting them into their own jobs, which run at the same time, and running more copies at once should bring the wait down to roughly 9 minutes, with every test still run. Two traps came up. The CI-result checker and one of PM's measuring tools both assume exactly four jobs, and the measuring tool would quietly stop counting green runs instead of failing loudly. And the dt-sql tests share one network port between copies, which could hide a broken safety check as a pass.

**The plan.** Split the tests into two new jobs. Fix the shared-port problem first, then raise the number of copies. Add checks that every test command still runs exactly once and that every safety-test tally is complete. Then update every tool and document that names the four jobs. The switch-over waits until PM says their current measurement is closed, earliest December 24. Pass means a median wait of no more than about 14.5 minutes (60% of today's); about 9 is expected.

**Probe branch disposition.** `migration/infra-ci-probe-5h2` is measurement only. It is deleted at Step 11 after its run id and commit are recorded here.

## Appendix A — baseline runs

Object: critical path (latest job `completed_at` minus earliest `started_at`), from `GET /actions/runs/{id}/jobs`. Population: 73 green runs, all four jobs completed, on `migration/aws-supabase`, created 2026-12-20T13:26:30Z → 2026-12-23T03:23:15Z.
Median 1457 s, p10 1277, p90 1552, max 1869 (n=73).

| created (UTC) | run id | critical path s | Test Suite s |
|---|---|---|---|
| 2026-12-20T13:26:30Z | `50631093615` | 1439 | 1437 |
| 2026-12-20T13:51:21Z | `50633646658` | 1506 | 1506 |
| 2026-12-20T14:32:29Z | `50637951929` | 1436 | 1436 |
| 2026-12-20T15:32:07Z | `50644342218` | 1316 | 1316 |
| 2026-12-20T16:24:38Z | `50649977989` | 1412 | 1412 |
| 2026-12-20T16:35:21Z | `50651137021` | 1332 | 1332 |
| 2026-12-20T17:32:39Z | `50657281864` | 1268 | 1253 |
| 2026-12-20T18:44:55Z | `50665022560` | 1495 | 1495 |
| 2026-12-20T18:49:19Z | `50665488322` | 1520 | 1518 |
| 2026-12-20T19:36:33Z | `50670560091` | 1311 | 1311 |
| 2026-12-20T20:39:03Z | `50677077784` | 1263 | 1252 |
| 2026-12-20T21:42:35Z | `50683801129` | 1267 | 1252 |
| 2026-12-20T22:45:13Z | `50690386514` | 1386 | 1385 |
| 2026-12-20T23:43:51Z | `50696367291` | 1525 | 1523 |
| 2026-12-21T01:15:40Z | `50706277479` | 1250 | 1247 |
| 2026-12-21T01:29:14Z | `50707792484` | 1513 | 1511 |
| 2026-12-21T02:02:34Z | `50711462121` | 1312 | 1312 |
| 2026-12-21T02:48:55Z | `50716836844` | 1258 | 1242 |
| 2026-12-21T03:52:35Z | `50724129613` | 1520 | 1517 |
| 2026-12-21T04:50:42Z | `50730902827` | 1282 | 1282 |
| 2026-12-21T05:59:09Z | `50739326444` | 1385 | 1385 |
| 2026-12-21T06:59:35Z | `50747415764` | 1537 | 1536 |
| 2026-12-21T08:00:21Z | `50756029203` | 1368 | 1367 |
| 2026-12-21T08:59:31Z | `50765209710` | 1531 | 1529 |
| 2026-12-21T10:00:26Z | `50775636637` | 1295 | 1295 |
| 2026-12-21T10:23:56Z | `50779737504` | 1411 | 1411 |
| 2026-12-21T11:03:01Z | `50786243722` | 1313 | 1313 |
| 2026-12-21T11:26:23Z | `50790294036` | 1281 | 1266 |
| 2026-12-21T11:48:31Z | `50793939991` | 1563 | 1561 |
| 2026-12-21T12:42:20Z | `50803070287` | 1523 | 1521 |
| 2026-12-21T13:35:50Z | `50812577886` | 1481 | 1471 |
| 2026-12-21T14:32:12Z | `50823122327` | 1323 | 1323 |
| 2026-12-21T15:24:08Z | `50833386916` | 1514 | 1513 |
| 2026-12-21T15:50:02Z | `50838564595` | 1281 | 1265 |
| 2026-12-21T16:22:59Z | `50845202781` | 1496 | 1496 |
| 2026-12-21T16:50:37Z | `50850699962` | 1513 | 1512 |
| 2026-12-21T17:32:13Z | `50858855256` | 1532 | 1532 |
| 2026-12-21T18:35:42Z | `50870884754` | 1314 | 1314 |
| 2026-12-21T19:34:29Z | `50881860618` | 1331 | 1331 |
| 2026-12-21T20:35:21Z | `50893216431` | 1326 | 1326 |
| 2026-12-21T21:40:27Z | `50905627595` | 1869 | 1869 |
| 2026-12-21T22:37:49Z | `50916349546` | 1293 | 1278 |
| 2026-12-21T23:00:45Z | `50920403000` | 1503 | 1503 |
| 2026-12-22T00:47:51Z | `50938493031` | 1525 | 1522 |
| 2026-12-22T01:15:02Z | `50942789242` | 1277 | 1264 |
| 2026-12-22T02:00:27Z | `50949820562` | 1552 | 1550 |
| 2026-12-22T02:57:12Z | `50958633590` | 1702 | 1701 |
| 2026-12-22T03:58:20Z | `50967787832` | 1508 | 1508 |
| 2026-12-22T04:56:23Z | `50976405582` | 1272 | 1260 |
| 2026-12-22T05:55:02Z | `50985283155` | 1515 | 1515 |
| 2026-12-22T07:52:58Z | `51004591576` | 1509 | 1509 |
| 2026-12-22T08:03:15Z | `51006332188` | 1544 | 1544 |
| 2026-12-22T09:00:55Z | `51016963163` | 1522 | 1522 |
| 2026-12-22T09:56:20Z | `51027817159` | 1697 | 1696 |
| 2026-12-22T10:25:25Z | `51033598526` | 1521 | 1521 |
| 2026-12-22T11:15:10Z | `51043336187` | 1318 | 1318 |
| 2026-12-22T12:09:25Z | `51053746041` | 1417 | 1416 |
| 2026-12-22T12:41:09Z | `51060009747` | 1523 | 1521 |
| 2026-12-22T13:17:43Z | `51067332185` | 1463 | 1462 |
| 2026-12-22T14:17:31Z | `51079985997` | 1552 | 1551 |
| 2026-12-22T14:53:14Z | `51087968504` | 1409 | 1409 |
| 2026-12-22T15:17:19Z | `51093456598` | 1369 | 1369 |
| 2026-12-22T15:41:15Z | `51098938411` | 1558 | 1557 |
| 2026-12-22T16:25:48Z | `51109150351` | 1457 | 1456 |
| 2026-12-22T17:26:28Z | `51122788090` | 1518 | 1517 |
| 2026-12-22T18:33:37Z | `51137428074` | 1430 | 1429 |
| 2026-12-22T23:01:10Z | `51192753126` | 1505 | 1503 |
| 2026-12-22T23:24:05Z | `51197051333` | 1269 | 1258 |
| 2026-12-22T23:47:19Z | `51201200225` | 1284 | 1273 |
| 2026-12-23T00:08:39Z | `51204980264` | 1539 | 1539 |
| 2026-12-23T00:33:12Z | `51209318481` | 1290 | 1290 |
| 2026-12-23T02:50:06Z | `51231833913` | 1621 | 1619 |
| 2026-12-23T03:23:15Z | `51237104591` | 1535 | 1535 |
