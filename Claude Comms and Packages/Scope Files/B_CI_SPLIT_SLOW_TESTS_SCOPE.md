# B-CI-SPLIT-SLOW-TESTS — SCOPE (Step 1)

change-class: non_architecture

**Batch:** `B-CI-SPLIT-SLOW-TESTS` · **plan:** `SPRINT_TO_LIVE_PLAN.md` row 5h2 (stage 0, Infra Claude); `MASTER_PLAN.md` Infra item 7a · **decision:** KD-257 (Kyle, Desktop chat, about 01:03 UTC 2026-12-23: "Yes, now"; an exception to KD-15) · **owner:** Infra Claude (CC-INFRA) · **reviewer:** Langston · **board card:** `PVTI_lAHODmulEM4BfQP4zhUKK84` (Scope) · **drafted:** 2026-12-23 at `origin/migration/aws-supabase` `66f2ff860`.
**Edge-finding method:** not applicable. The batch changes no trading number; it moves CI test steps between runners.

---

## 0. What this batch is for

Each push to the review branch waits about 22 minutes for the four CI jobs. Under KD-156 a started run is never cancelled, so the branch completes one run per run length (`ci.yml:20-29`). A shorter run therefore means more completed runs and fewer pushes left "superseded" in the queue. KD-257 asks for the two slow mutation groups to run beside the rest of the suite, with every test still run, so each push waits about half as long.

## 1. Measured starting point (object and population named)

**Object:** GitHub Actions jobs API for run `51209022214` (the run PM measured), `repos/kylegjordan/DawnTraderV3/actions/runs/51209022214/jobs`, read 2026-12-23 ~04:58Z. One run; a single run is a snapshot, not a distribution (rule 13). Step 2 measures the population.

| job | wall time |
|---|---|
| Test Suite | 1,298 s (21.6 min), conclusion failure (a governance-checker step, not timing-related) |
| Docker Build | 98 s (after Build, `needs: build`) |
| TypeScript Check (baseline gate) | 79 s |
| Build | 36 s |

Inside Test Suite, steps over 5 s: Token-watch storage tests **1,025 s** · Run tests (vitest) 109 s · Database-map integrity 40 s · Checkout 25 s · Initialize containers 18 s · Mutation anchor proofs 17 s · and five more under 13 s. **The Token-watch storage step is 79% of the job.**

PM's per-file figures for that step (from the same run's log): `comms-infra/staging/tests/dt_sql_mutations.py` 530 s, `token-watch/tests/mutate_birthcap.py` 305 s. **NOT RE-READ** — Step 2 re-derives them from the log timestamps.

Both suites size their thread pools from `os.cpu_count()` (`dt_sql_mutations.py:195`, `mutate_birthcap.py:14`). The repo is PUBLIC (`gh repo view`), so GitHub's standard Linux runner has 4 vCPUs and each suite runs 4 workers. **Running the two side by side inside the one job would share the same 4 cores**, so the gain has to come from separate runners. Whether the mutants are CPU-bound or wait-bound is a Step 2 measurement, and it decides between the options in §4.

## 2. Architectural read (1.a)

- **System Manual §14.2 "CI Integration"** (`SYSTEM_MANUAL.md:11127-11129`): *"Four jobs are the required gates: TypeScript Check (baseline gate), Test Suite (`npx vitest run`), Build and Docker Build."* and *"The workflow file is the authoritative list of steps."* Chapter 10's census row (`:11174`) also says "four required jobs: §14.2". **Both change if the job set changes.**
- **System Impact Map §9.16 "Crew audit tooling (laptop sessions and CI, NOT the app)"** (`SYSTEM_IMPACT_MAP.md:1363`) covers the crew tooling. **The SIM holds no entry for the CI workflow's job set or for `ci-wait.sh`'s gate** (searched for "job set", "ci-wait", "four"). That silence is a governance gap; this batch fills it at Step 10.
- **The job-set gate — `scripts/crew-tooling/chores/ci-wait.sh`:** `REQ=("TypeScript Check (baseline gate)" "Test Suite" "Build" "Docker Build")` (`:24`); exit 5 *"the job set on the run differs from the four names (renamed, added or missing job)"* (`:11`, `:42`). Its fake-gh self-test is `ci-wait-self-test.sh`.
- **The Step 5 skill** (`.claude/skills/workflow-05-ci/SKILL.md`) says *"Ends when: all four jobs are green"* and lists the four names. `CLAUDE.md` §7 says *"4 checks (TypeScript Check, Test Suite, Build, Docker Build). ALL 4 GREEN since B56."*
- **Branch protection:** `gh api …/branches/main/protection/required_status_checks` returns *"Required status checks not enabled"* (404), and the rulesets list returned no names. So GitHub itself enforces no job names; the crew's gate is `ci-wait.sh` plus the skill and the rules text.
- **Consumers of the job names in code (non-Markdown):** `git grep "Docker Build"` outside Markdown returns `.github/workflows/ci.yml`, `ci-wait.sh`, `ci-wait-self-test.sh` and two archived Telegram JSONL files. **NOT RE-READ** (an absence claim): Step 2 runs the full census (every name, every consumer, the governance checker and any staging-side reader included).

## 3. Provenance read (1.b)

Corpora searched: `git log -S` (not path-limited), `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, `pm/DECISIONS.md`, the B-PLAN-CURRENCY-CHECK scope. `bridge/canonical/` is not consulted: every component is post-governance (Batch 40 onward).

**TIER 1 — behaviour this batch changes**

| component | introduced | intent, quoted | disposition |
|---|---|---|---|
| `ci.yml` Test Suite job | Batch 40 `02e18f208` (2026-03-30); Postgres service B-NEW-43 | System Manual §14.2 *History*: before Batch 40 "there was no CI pipeline". | (2) relevant, update: the slow groups move out; the job keeps everything else. |
| Token-watch storage step | `fdbc0a6c7` (2026-11-05) | *"Evidence finding: token-watch had no CI carrier; ci.yml gains a step running test_due_storage.py and mutate_due_storage.py."* The step's comment: *"Runs after a red vitest step too (Langston, Step 4 C-4(b) at 1d9740cac)."* | (2) update: keep its `if: !cancelled()` intent (a red vitest step must not hide these results) wherever the commands land. |
| `dt_sql_mutations.py` in CI | `18cb46eb2` (2026-11-16) | *"B-DB-READ-TOOL Step-3: dt-sql, the psql wrapper, tests and mutants, drift enrolment"* (KD-96). | (1) correct; only its runner changes. |
| `mutate_birthcap.py` in CI | `9fc98626e` (2026-11-16) | *"B-TOKEN-WATCH-BIRTH-CAP Step-3: the birth cap controller, the planned-silence dead-man, AMENDMENT 18"* (KD-90). | (1) correct; only its runner changes. |
| `ci-wait.sh` job-set gate | `c0c9ca24c` (2026-12-10) | *"C-6: ci-wait has one exit table (0 green, 1 failed, 2 timeout, 3 no run, 4 neither, 5 job set differs)"*; *"Found while applying C-1: the required name was "TypeScript Check"; the job is "TypeScript Check (baseline gate)" … Every run would have read red."* | (2) update the required set to match the new jobs; keep exit 5 as the guard against a silently added, renamed or missing job. |
| "four jobs" as a governed count | B-PLAN-CURRENCY-CHECK, Langston ruling Q33 | *"Q33 — steps inside Test Suite, a labelled departure from his §10c wording"*; the `ci.yml` comment: *"this is a STEP inside Test Suite instead, so the four-job count stays true."* | (2) if Option A is chosen, the count changes deliberately and every statement of it is updated in the same commit. |
| `concurrency` / `timeout-minutes` | KD-156 (2026-12-02, `ci.yml:20-32`) | *"A push never cancels a run that has STARTED … Because nothing cancels a stuck run now, every job carries timeout-minutes (KD-156, Langston rider B)."* | (1) unchanged; every new job carries its own `timeout-minutes`. |

**TIER 2 — read, not changed:** `mutation-anchor-manifest.json` (counts arms per harness file; it does not record which job runs a harness, to be confirmed at Step 2); the governance checker's plan-table and poller tests (run inside Test Suite; unchanged).

**Ledger (§9.5(b-ii)):** no `RUNNING_ISSUES` entry or prior batch proposes splitting CI for speed. The related entries are the KD-156 cancellation fix (`RUNNING_ISSUES.md:2725`) and its rider-B caveat (`:2726`): *"The 22.6 min test-job max is a LOWER bound … if the test job's real max is above ~33 min, revisit its 50-minute limit."* This batch re-reads that max (OBJ-5).

## 4. Design options (settled with Langston at Step 2, after measurement)

- **Option A — recommended: two new jobs**, one per slow suite, each on its own runner beside Test Suite. Critical path ≈ the longest of (dt-sql mutants ~530 s, birth-cap mutants ~305 s, the rest of Test Suite ~460 s), plus each job's setup. Estimate about 9-10 min against 21.6. Cost: the job set grows from four to six names, so the gate, the Step 5 skill, `CLAUDE.md` §7 and System Manual §14.2 change with it (OBJ-3).
- **Option B — keep four jobs, run the two suites as background processes inside Test Suite.** It only helps if the mutants mostly wait rather than compute, because they would share the same 4 cores. Chosen only if Step 2 measures that.
- **Option C — one new job holding both suites.** Critical path ~835 s + setup ≈ 14.5 min. Smaller gain, one name added. Fallback if Langston prefers fewer jobs.
- **Rejected:** moving the suites into Build or TypeScript Check. It mislabels the gates, and a failing mutant would read as a build failure.

## 5. Objectives and verification

| # | objective | verification |
|---|---|---|
| **OBJ-1** | The two slow suites no longer run inside Test Suite's serial steps; they run concurrently with it (Option A or C on their own runners, or B if Step 2 shows it works). | `ci.yml` at the implementation ref; one completed run on the branch showing the new layout, each suite reporting its "N of N killed" line and exit 0. |
| **OBJ-2** | **Every test still runs, exactly once.** No command is lost, duplicated or left behind a wrong `if:` in the move. | A committed fence, run in CI, that extracts every test command from `ci.yml` and compares the set against the set at the parent ref (or a committed list). **Mutation-proved:** deleting one command, or duplicating one, turns it red. The `if: !cancelled()` intent from `fdbc0a6c7` is kept on every moved command. |
| **OBJ-3** | The job-set gate and every statement of the job count match the new set: `ci-wait.sh` `REQ` and its exit-5 text, `ci-wait-self-test.sh`, the Step 5 skill, `CLAUDE.md` §7, System Manual §14.2 and its Chapter 10 row, plus the census-found consumers from Step 2. | `ci-wait.sh` returns 0 on a green run of the new set and 5 on a run carrying only the old four (self-test covers both); grep at the ref finds no stale "four jobs" claim in a live rules file (historical reports excepted). |
| **OBJ-4** | Wall time about halves. | Baseline: median Test Suite duration over the completed runs (all four jobs concluded, not cancelled) in a named window before the change, from the jobs API. After: median critical path (latest job end minus earliest job start) over at least 3 completed runs after the change. **Pass ≤ 60% of the baseline median.** The window and run IDs are named at Step 2 before the change lands. |
| **OBJ-5** | Every job carries `timeout-minutes` set from measured maxima (KD-156 rider B); Test Suite's 50-minute limit is re-read against its new maximum. | `ci.yml` at the ref; the measured maxima recorded in the completion report. |
| **OBJ-6** | The new layout is recorded where people look for it. | System Manual §14.2; a new SIM entry under §9.16 for the CI job set and its gate (fills the gap in §2); `BATCH_CATALOG`; `PHASE_HISTORY`. |

## 6. Out of scope

- Shortening any test or mutation suite, or reducing mutant counts. Kyle's condition is *every test still run*.
- The governance-checker test that went red on row 156 (PM's, fixed in `f97216b27`), and any other step's content.
- Branch protection on `main` (not enabled today; turning it on is not asked).
- Any staging deploy. This is a CI-only change, so Step 6 (`dt-deploy`) does not apply and Step 7 verifies in the GitHub Actions run page.

## 7. Risks

- **A suite that needs the Postgres service or `psql`:** the `dt_sql` tests note *"the one-attempt listener check runs where psql exists"* (`ci.yml` comment). A new job without the service could silently skip an arm. Step 2 checks each moved suite's environment needs, and OBJ-2's fence must cover skipped arms, not only commands.
- **Queue cost:** two extra runners per push. The repo is public, so standard runners are not billed minutes; concurrency per account is the limit to check at Step 2.
- **Mutation anchor check:** it counts arms per harness file; Step 2 confirms it does not depend on which job runs the harness.

## 8. Step 1 checklist

- Change-class declared: `non_architecture` (crew tooling; no trading behaviour).
- Plan row: row 5h2's item cell already leads with `B-CI-SPLIT-SLOW-TESTS`; PM owns the status cell.
- Board card created in `Scope`, owner Infra Claude, type Batch, issue "KD-257 / row 5h2".
- Load-bearing claims not routed to a fresh reader, labelled **NOT RE-READ** above: PM's per-file timings and the absence of other job-name consumers. Both are Step 2 census items.

---

## 9. Step 1 review return — Langston APPROVED Option A in principle (1585161241238704293), six conditions binding at Step 2

- **Ask 1:** Q33's four-job count is retired deliberately, every statement in one commit.
- **C-1 — correction:** §2's statement that the SIM holds no entry for the job set was wrong. `SYSTEM_IMPACT_MAP.md:1497` names the four jobs verbatim and was corrected once before (B-PLAN-CURRENCY-CHECK P50). My search output was cut at 15 lines and :1497 fell outside it. ⇒ OBJ-6 becomes: **edit :1497 in place**, and add the `ci-wait.sh` gate (which the SIM genuinely does not name) to §9.16. No second job list.
- **Ask 3 — consumers added to OBJ-3:** `SYSTEM_IMPACT_MAP.md:1497`; the Step 5 skill's description frontmatter (`SKILL.md:3`, "all four"); `ci-wait.sh:2` and `:6`; `LEVER_INVENTORY.md:510`. **Not touched:** `scripts/governance-checker/fixtures/exceptions-ledger-at-a3097dc6a.md:124` (pinned fixture). `scripts/pm/token-measure/clsdef.py:8` matches the ci-wait path, not a job name; confirm unaffected at Step 2.
- **Ask 2 — OBJ-4 re-stated:** the baseline is measured as **critical path** (latest job end minus earliest job start) over the same API fields as the after-measurement. The pass line is per option, and Option C is not offered against a line it cannot pass. The floor is stated: the dt-sql job cannot beat its own ~530 s, so ~45% is the theoretical best; a result under ~55% is read as runner queueing, not design.
- **C-2 — OBJ-2 strengthened:** record each suite's `"N of N killed (W workers)"` tally (`dt_sql_mutations.py:231`, `mutate_birthcap.py:462`) in a **committed frozen list**, and assert the same N after the move. A missing tally is a failure, never zero (`dt_sql_mutations.py:221-223` exits 2 on `REFUSED` before any tally). The three fence mutants are RUN, not predicted: delete one command, duplicate one, drop one anchor, each shown red.
- **C-3:** `if: !cancelled()` is not carried as cargo. Today the step is one `run: |` block under `bash -e`, so a failure early in the block skips the dt-sql group at its tail. Independent jobs report every group's result on a red run, which is a gain to name.
- **C-4:** `dt_sql_tests.py` uses `fakepg_server.py`, not the Postgres service, and `psql` comes from the runner image. The tally (C-2) is the discriminator for a skipped arm, not an environment inventory.
- **C-5:** Option B would put the mutation suite's shared TCP port (`dt_sql_mutations.py:189-194`) beside the plain `dt_sql_tests.py` on one host, a population Langston's 140-pick zero-collision measurement never covered. Option A removes the race.
- **C-6 — OBJ-5:** each job's `timeout-minutes` comes from its own measured maximum plus headroom after the move, not from the old maxima.
