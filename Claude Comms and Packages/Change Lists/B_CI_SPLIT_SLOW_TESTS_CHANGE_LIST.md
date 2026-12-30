# B-CI-SPLIT-SLOW-TESTS — CHANGE LIST (Step 4)

**READY AT:** `77485c581febab8085fd42028a129905d1270eb5` on `migration/aws-supabase` (the shared branch). Base for
every diff below: `21d00b8a3` (the shared head just before the landing). `git diff 21d00b8a3 77485c581` is the whole
landed change: 26 files, +928/-60. CI: §7.
Owner Infra Claude (CC-INFRA) · reviewer Langston · KD-257 · row 5h2.

## Dispatch header (workflow-04, three fields)

| # | field | value |
|---|---|---|
| i | **declared change-class** | `non_architecture` (scope header, `B_CI_SPLIT_SLOW_TESTS_SCOPE.md:3`) |
| ii | **doc set for that class** | `SCOPE` present (`Claude Comms and Packages/Scope Files/B_CI_SPLIT_SLOW_TESTS_SCOPE.md`) · `PRE_AUDIT` present (`…/B_CI_SPLIT_SLOW_TESTS_PRE_AUDIT.md`) · `COMPLETION_REPORT` absent (Step 11) · `BATCH_CATALOG` absent (Step 10) · `PHASE_HISTORY` absent (Step 10) · `SYSTEM_MANUAL` judged applicable, **§14.2 updated in this push** · `SYSTEM_IMPACT_MAP` judged applicable, **CI row updated in this push**; new §9.16 entry for the gate owed at Step 10 (plan item G) · `CHANGES_AND_FIXES` judged N/A (tooling, no fix to a defect) · `RUNNING_ISSUES` judged at Step 10 · `POST_AUDIT_ROADMAP` N/A (no roadmap item) · `DELETED_COMPONENTS_LOG` N/A (nothing deleted) · `ADJUSTMENT_FRAMEWORK` N/A · `PHASE_19_PLAN` N/A — no row there · `SPRINT_TO_LIVE_PLAN` row 5h2: Step 10 · memory files + task list: Step 10 |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_CI_SPLIT_SLOW_TESTS_PRE_AUDIT.md` at this ref (your Step-2 PROCEED `1585206483233017877`; r6 P-8 FINDING-5/6 folded at `c1555ae77`; P-10 candidate at `5b2712c96`) |

## How this goes to you — one gate per dispatch (your 15-minute ceiling)

| gate | what | section |
|---|---|---|
| R1 | the cut-over itself: `ci.yml` jobs, pipes, timeouts, fence step; `ci-wait.sh` REQ and its self-test | §1 |
| R2 | P-2 command fence + generator + list, P-3 tally check, and their proofs | §2 |
| R3 | P-7a, the fake server's port handshake | §3 |
| R4 | P-4 text consumers (rules files, skill, hook, System Manual, SIM, lever inventory) + PM's tool patch | §4 |
| R5 | P-10 ruling (design question, no code) | §5 |

Each dispatch names its gate only; the others are not asked in it.

## 1. Gate R1 — the cut-over (`73ad586c2`, P-7b `43538c01e`)

What to attack: (a) every one of the six moved commands runs exactly once, under no `if:` that could skip it;
(b) `set -o pipefail` plus the tally pipe makes a runner crash, a short tally and a missing tally each red;
(c) the timeouts (20 / 10 min) from the probe maxima; (d) the transition: a run from before this sha has four jobs
and `ci-wait.sh` refuses it with exit 5 (the `old` self-test case), never a false green; (e) the fence step sits in
Test Suite under `if: !cancelled()` so a red vitest cannot hide a fence failure.

```diff
diff --git a/.github/workflows/ci.yml b/.github/workflows/ci.yml
index 1ef2e7c23..f2ea9196c 100644
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -241,8 +241,6 @@ jobs:
           # bucket it read once the forward copy is durable and the cursor is past it; + mutants over every guard
           python3 token-watch/tests/test_p10_refile_trim.py
           python3 token-watch/tests/mutate_p10_refile_trim.py
-          python3 token-watch/tests/test_birthcap.py
-          python3 token-watch/tests/mutate_birthcap.py
           # #1269 (Langston 1577537657658015776): the ops/ boundary and the collector's provider + local-command fences
           # were in no CI job, and both sat red from 2026-11-15/16 unseen
           python3 token-watch/tests/test_ops_boundary.py
@@ -252,12 +250,8 @@ jobs:
           # expiry - the suite + its mutants were in no CI job
           python3 token-watch/tests/test_cold_offbox.py
           python3 token-watch/tests/mutate_cold_offbox.py
-          # B-DB-READ-TOOL (KD-96) + B-DB-READONLY-ROLE (KD-100): dt-sql, its login step dt-sql-login, the psql wrapper,
-          # + mutants over all three (the one-attempt listener check runs where psql exists)
-          python3 comms-infra/staging/tests/dt_sql_tests.py
-          python3 comms-infra/staging/tests/dt_sql_login_tests.py
-          python3 comms-infra/staging/tests/dt_sql_role_setup_tests.py
-          python3 comms-infra/staging/tests/dt_sql_mutations.py
+          # B-DB-READ-TOOL / B-DB-READONLY-ROLE suites + mutants moved to job dt-sql-mutations (B-CI-SPLIT-SLOW-TESTS P-1);
+          # the birth cap suite + mutants to job birthcap-mutations
           python3 comms-infra/staging/tests/pfc_obj5_operator_tests.py
           python3 token-watch/tests/test_p11_cold_census.py
           python3 token-watch/tests/test_p8_census.py
@@ -286,13 +280,24 @@ jobs:
       # dt-deploy, so this step DETECTS a failing checker commit after the
       # push; it does not gate that deploy. The pre-push local run is the gate.
       # LABELLED DEPARTURE (Q33, scope §10i): §10c approved "the CI job"; this
-      # is a STEP inside Test Suite instead, so the four-job count stays true.
+      # is a STEP inside Test Suite instead, so the four-job count stays true. (B-CI-SPLIT-SLOW-TESTS P-4, A9(a):
+      # that reason is retired - CI has six jobs since the cut-over; the step stays here because it needs nothing
+      # a job of its own would add.)
       # `if: !cancelled()` runs it even when vitest fails, so a vitest failure
       # cannot hide a checker failure. Plain node, node builtins only: needs
       # neither npm ci nor Postgres. Each step has its own `if`, so a failing
       # poller step does not hide the heartbeat step either. The heartbeat
       # tests use temp files only; one of them runs `bash -lc` against a
       # directory that does not exist, to show a failed resolve keeps its id.
+      - name: CI command fence and tally check (B-CI-SPLIT-SLOW-TESTS P-2/P-3)
+        # Every test command in this workflow, with its job and if:, must match the frozen list the generator
+        # derived from the parent ref; a dropped, duplicated or mis-placed command is red. Runs after a red vitest.
+        if: ${{ !cancelled() }}
+        run: |
+          node scripts/crew-tooling/test-ci-command-fence.mjs
+          python3 scripts/crew-tooling/test-ci-tally-check.py
+          node scripts/crew-tooling/ci-command-fence.mjs
+
       - name: Governance checker tests (poller)
         if: ${{ !cancelled() }}
         run: node scripts/governance-checker/poller.test.mjs
@@ -401,6 +406,52 @@ jobs:
           git fetch --unshallow --quiet || true
           node scripts/pm/test-slot-check.mjs
 
+  # B-CI-SPLIT-SLOW-TESTS P-1 (pre-audit A2/A5/A6): the two slowest suites, out of Test Suite into their own jobs
+  # so they run at the same time as it. Neither needs a database, Node or npm ci (A5), so each job is checkout +
+  # python3 only, with no `needs:` and no `if:` (A6). Every command is fenced by ci-command-fence.mjs against the
+  # list its generator derived from the parent ref (P-2), and every runner pipes through the tally check (P-3):
+  # the job is green only when the runner's last line is the exact tally, with N read from
+  # mutation-anchor-manifest.json and W from $MUTANT_WORKERS, never written here.
+  dt-sql-mutations:
+    name: Mutation tests (dt-sql)
+    runs-on: ubuntu-latest
+    # P-5: probe 8-worker wall 471 s, default-worker 803 s; 2x the fallback ceiling. Re-read at Step 7.
+    timeout-minutes: 20
+    env:
+      # P-7b (Langston 1585194058626760756): 8, after P-7a (the port handshake, 4e69a6624) ran green in Test Suite.
+      MUTANT_WORKERS: 8
+    steps:
+      - name: Checkout
+        uses: actions/checkout@v4
+
+      - name: dt-sql suites and mutants
+        # B-DB-READ-TOOL (KD-96) + B-DB-READONLY-ROLE (KD-100): dt-sql, its login step dt-sql-login, the psql wrapper,
+        # + mutants over all three (the one-attempt listener check runs where psql exists)
+        run: |
+          set -o pipefail
+          python3 comms-infra/staging/tests/dt_sql_tests.py | python3 scripts/crew-tooling/ci-tally-check.py suite
+          python3 comms-infra/staging/tests/dt_sql_login_tests.py | python3 scripts/crew-tooling/ci-tally-check.py suite
+          python3 comms-infra/staging/tests/dt_sql_role_setup_tests.py | python3 scripts/crew-tooling/ci-tally-check.py suite
+          python3 comms-infra/staging/tests/dt_sql_mutations.py | python3 scripts/crew-tooling/ci-tally-check.py mutants comms-infra/staging/tests/dt_sql_mutations.py
+
+  birthcap-mutations:
+    name: Mutation tests (birth cap)
+    runs-on: ubuntu-latest
+    # P-5: probe 184 s at 8 workers, 332 s at the default; 2x headroom. Re-read at Step 7.
+    timeout-minutes: 10
+    env:
+      # P-7 (Langston 1585194058626760756): 8, unconditional - no shared resource; 175/175 at 8 in the probe.
+      MUTANT_WORKERS: 8
+    steps:
+      - name: Checkout
+        uses: actions/checkout@v4
+
+      - name: Birth cap suite and mutants
+        run: |
+          set -o pipefail
+          python3 token-watch/tests/test_birthcap.py | python3 scripts/crew-tooling/ci-tally-check.py suite
+          python3 token-watch/tests/mutate_birthcap.py | python3 scripts/crew-tooling/ci-tally-check.py mutants token-watch/tests/mutate_birthcap.py
+
   build:
     name: Build
     runs-on: ubuntu-latest
diff --git a/scripts/crew-tooling/chores/ci-wait-self-test.sh b/scripts/crew-tooling/chores/ci-wait-self-test.sh
index eaf7e4b63..9dd73817f 100644
--- a/scripts/crew-tooling/chores/ci-wait-self-test.sh
+++ b/scripts/crew-tooling/chores/ci-wait-self-test.sh
@@ -13,12 +13,16 @@ case "$1 $2" in
     case "$CASE" in red) C=failure;; cancel) C=cancelled;; skip) C=skipped;; esac
     printf '%s\tsuccess\nTest Suite\t%s\nBuild\tsuccess\n' "$N" "$C"
     [ "$CASE" = extra ] && printf 'Lint\tsuccess\n'
-    [ "$CASE" = missing ] || printf 'Docker Build\tsuccess\n';;
+    [ "$CASE" = missing ] || printf 'Docker Build\tsuccess\n'
+    [ "$CASE" = old ] || printf 'Mutation tests (dt-sql)\tsuccess\nMutation tests (birth cap)\tsuccess\n';;
 esac
 G
 chmod +x "$W/gh"; export GH="$W/gh"; S=0123456789abcdef0123456789abcdef01234567; F=0
-for c in green:0 red:1 running:2 norun:3 cancel:4 skip:4 extra:5 missing:5 superseded:6 nojobs:7; do
+for c in green:0 red:1 running:2 norun:3 cancel:4 skip:4 extra:5 missing:5 old:5 superseded:6 nojobs:7; do
   CASE=${c%:*}; export CASE; bash ci-wait.sh $S 0 >/dev/null 2>&1; RC=$?
   [ "$RC" = "${c#*:}" ] && echo "PASS $CASE -> $RC" || { echo "FAIL $CASE -> $RC (want ${c#*:})"; F=1; }
 done
+# the summary line carries the count from REQ (B-CI-SPLIT-SLOW-TESTS): six jobs, so 6/6
+CASE=green; export CASE; OUT=$(bash ci-wait.sh $S 0 2>/dev/null | tail -1)
+[ "$OUT" = "CI GREEN 6/6 $S" ] && echo "PASS summary -> $OUT" || { echo "FAIL summary -> $OUT"; F=1; }
 exit $F
diff --git a/scripts/crew-tooling/chores/ci-wait.sh b/scripts/crew-tooling/chores/ci-wait.sh
index 0cd517472..1d0c301c1 100644
--- a/scripts/crew-tooling/chores/ci-wait.sh
+++ b/scripts/crew-tooling/chores/ci-wait.sh
@@ -1,14 +1,16 @@
 #!/usr/bin/env bash
-# B-WORKFLOW-TRIM OBJ-2 (KD-232): wait for CI on one commit and report the four jobs.
+# B-WORKFLOW-TRIM OBJ-2 (KD-232): wait for CI on one commit and report every required job (REQ below).
+# B-CI-SPLIT-SLOW-TESTS (KD-257): REQ grew from four jobs to six; the summary line prints the count from REQ.
 # usage: bash scripts/crew-tooling/chores/ci-wait.sh <40-char sha> [timeout-seconds, default 1800]
 # Run it in the background. It reads CI only; it never re-runs anything.
 # EXIT TABLE (the one table; the scope and the self-test use it):
-#   0  all four required jobs concluded success, and the job set on the run is exactly those four
+#   0  every job in REQ concluded success, and the job set on the run is exactly REQ
 #   1  a job concluded failure
 #   2  timeout: a run exists and is still going
 #   3  no run found for the sha within the timeout (the push may never have reached GitHub)
 #   4  a job concluded neither success nor failure (cancelled, skipped, neutral, timed_out, action_required, stale)
-#   5  the job set on the run differs from the four names (renamed, added or missing job)
+#   5  the job set on the run differs from REQ (renamed, added or missing job; a run from before the
+#      B-CI-SPLIT-SLOW-TESTS cut-over has the old four and lands here)
 #   6  superseded: the run completed with NO jobs and conclusion cancelled (most often cancelled in the queue by a newer
 #      push; a manual cancel looks the same, so the message says both); grade the head
 #   7  no-jobs: the run completed with NO jobs and any other conclusion (e.g. startup_failure, a bad workflow file at
@@ -21,7 +23,7 @@ SCRIPT=ci-wait; . "$(dirname "$0")/_ledger.sh"
 SHA=${1:-}; T=${2:-1800}; POLL=${CI_WAIT_POLL:-30}
 [[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || chore_fail usage 64 "give the full 40-character sha"
 GH=${GH:-gh}; command -v "$GH" >/dev/null || GH="/c/Program Files/GitHub CLI/gh.exe"
-REQ=("TypeScript Check (baseline gate)" "Test Suite" "Build" "Docker Build")
+REQ=("TypeScript Check (baseline gate)" "Test Suite" "Build" "Docker Build" "Mutation tests (dt-sql)" "Mutation tests (birth cap)")
 END=$(( $(date +%s) + T ))
 while :; do
   RUN=$("$GH" run list --commit "$SHA" --workflow CI --json databaseId,status,conclusion --jq 'sort_by(.databaseId) | last | select(.) | "\(.databaseId) \(.status) \(.conclusion)"') || chore_fail gh 66 "gh run list failed"
@@ -39,7 +41,7 @@ if [ -z "$JOBS" ]; then   # the cause is read from the run's conclusion (A-2, La
   [ "$RCO" = cancelled ] && chore_fail superseded 6 "run $RID on $SHA was cancelled with no jobs (a newer push replaced it in the queue, or a manual cancel): wait on the branch head instead"
   chore_fail no-jobs 7 "run $RID on $SHA completed with no jobs, conclusion ${RCO:-none}: read the run (a bad workflow file at this sha looks like this); do not move to the head"
 fi
-[ "$(cut -f1 <<<"$JOBS" | sort -u)" = "$(printf '%s\n' "${REQ[@]}" | sort)" ] || chore_fail job-set 5 "job set differs from the four: $(cut -f1 <<<"$JOBS" | sort -u | tr '\n' ',')"
+[ "$(cut -f1 <<<"$JOBS" | sort -u)" = "$(printf '%s\n' "${REQ[@]}" | sort)" ] || chore_fail job-set 5 "job set differs from the ${#REQ[@]} required (B-CI-SPLIT-SLOW-TESTS made it six; a pre-cut-over run has four): $(cut -f1 <<<"$JOBS" | sort -u | tr '\n' ',')"
 grep -q $'\t''failure$' <<<"$JOBS" && chore_fail red 1 "CI failed on $SHA"
 grep -qv $'\t''success$' <<<"$JOBS" && chore_fail not-success 4 "a job ended neither success nor failure on $SHA"
-echo "CI GREEN 4/4 $SHA"; chore_ok green
+echo "CI GREEN ${#REQ[@]}/${#REQ[@]} $SHA"; chore_ok green
```

Also in R1, registers only: `mutation-anchor-manifest.json` ids 24/27 `ci` 251→435, 236→453 (documentation field,
no reader, your re-read) and a `not_harnesses` row for `test-ci-command-fence.mjs`; `surface-baseline.json` /
`typed-exclusions.json` rows for the fence files and `ci-wait*.sh` (the db-helper-retire validator requires every
file carrying a `dt_sql` marker to be registered with its exact count; `ci.yml` is now `database_url: 6, dt_sql: 3`).

## 2. Gate R2 — P-2 command fence and P-3 tally check (`7535562cf`, `99a939c19`, `0f9a4ac15`, `4ec95523e`, `38cbc8ed9`, `419dd9a78`, `3eabc9054`)

Files (read at the ref): `scripts/crew-tooling/ci-command-fence.mjs` (140 lines), `ci-command-fence-gen.mjs` (103),
`ci-command-fence.list` (147 records + header), `test-ci-command-fence.mjs` (135), `ci-tally-check.py` (96),
`test-ci-tally-check.py` (113).

- **Fence:** extracts every command from every `run:` block with its job, job `if:` and step `if:`, and compares the
  multiset against the list. The list is generated, never hand-edited: `ci-command-fence-gen.mjs --parent <ref>`
  reads the parent ref's `ci.yml`, applies the MOVES table (six commands, by exact string, into the two jobs, each
  gaining its tally suffix) and the ADDS table (pipefail lines and the three fence-step commands), and writes the list.
  Header: `# parent c352db067… .github/workflows/ci.yml blob …; 6 moves, 5 adds`.
- **Fence proof** (`test-ci-command-fence.mjs`): reads the parent named in the list header (not HEAD, which is the
  post-move workflow after this commit), rebuilds the post-move workflow from it, and runs six mutants on that text:
  drop a command, duplicate one, move one under `if: false`, drop the anchor, rename a job, and an unlisted add.
  Each must exit non-zero; the anchor must occur exactly once (`:71`) and each mutant must change the text (`:84`).
  **CORRECTED in §10 (R2 FINDING-3):** the mutants at this ref were *drop a line, duplicate it, move it under
  `if: false`, drop the tally suffix, swap the harness paths, delete pipefail*; no rename-a-job and no unlisted-add
  mutant existed, and the cites were wrong. Both missing mutants are added in §10.
- **Tally check:** copies the runner's output through unchanged; green only when the last non-blank stdout line is
  `N of N killed (W workers)` with N = `declared` in the manifest and W = `$MUTANT_WORKERS` (refused when unset or
  ≤ 1), or `N passed, 0 failed` with N > 0. Missing tally = exit 1, never zero; refusals exit 2.

What to attack: whether the fence can be satisfied by a change made identically in `ci.yml` and the list (it should
not: the list is derived from the parent, and the generator CLI is re-run inside the proof); whether any command in
`ci.yml` falls outside the extractor (multi-line `run:` folding, `>` blocks); the last-line rule.

## 3. Gate R3 — P-7a, the port handshake (`4e69a6624`)

Your ruling `1585194058626760756` (dt-sql: handshake first, then 8 workers) and FINDING-4 (`1585206483233017877`: a
checked assertion, not a parse).

```diff
diff --git a/comms-infra/staging/tests/dt_sql_mutations.py b/comms-infra/staging/tests/dt_sql_mutations.py
index 5e9236134..edd09588f 100644
--- a/comms-infra/staging/tests/dt_sql_mutations.py
+++ b/comms-infra/staging/tests/dt_sql_mutations.py
@@ -186,11 +186,10 @@ def run_suite(root):
 
 
 # Mutants run CONCURRENTLY, each in its OWN copy of comms-infra/staging. The suite makes its own state dir, so the
-# copies share files with nothing. ONE EXCEPTION, a shared resource: section 9's TCP port. dt_sql_tests.py binds port 0
-# only to DISCOVER a free port, CLOSES it, and fakepg_server.py binds that concrete port a process later — so two
-# copies can race for it (EADDRINUSE; the child's traceback goes to stderr, which run_suite does not collect).
-# Langston measured 0 collisions in 140 picks (B-DB-READONLY-ROLE carrier review). A second shared resource added
-# here needs the same check. Run one at a time the mutants took ~7 min of CI's 22-min Test Suite, which every push
+# copies share files with nothing. Section 9's TCP port was the one shared resource until B-CI-SPLIT-SLOW-TESTS P-7a:
+# fakepg_server.py now binds port 0 itself and announces the port it got, so two copies can never hold the same one,
+# and a server that fails to start is a FAIL row on stdout rather than a traceback on stderr (which run_suite does not
+# collect, so it would have read as a kill). A shared resource added here needs the same treatment. Run one at a time the mutants took ~7 min of CI's 22-min Test Suite, which every push
 # landing inside it cancelled. MUTANT_WORKERS overrides the pool size (1 = the old serial behaviour).
 WORKERS = max(1, int(os.environ.get("MUTANT_WORKERS") or (os.cpu_count() or 2)))
 scratch = tempfile.mkdtemp(prefix="dt-sql-mut-")
diff --git a/comms-infra/staging/tests/dt_sql_tests.py b/comms-infra/staging/tests/dt_sql_tests.py
index 0d1134865..e70b2dcc0 100644
--- a/comms-infra/staging/tests/dt_sql_tests.py
+++ b/comms-infra/staging/tests/dt_sql_tests.py
@@ -15,9 +15,9 @@ import importlib.machinery
 import importlib.util
 import json
 import os
+import select
 import shutil
 import signal
-import socket
 import stat
 import subprocess
 import sys
@@ -534,14 +534,16 @@ else:
     mk, mk2 = mkcert("srv"), mkcert("other")
     check("test certificates made (server's, and an unrelated one for the wrong-CA control)",
           mk.returncode == 0 and mk2.returncode == 0, (mk.stderr[-200:], mk2.stderr[-200:]))
-    s = socket.socket()
-    s.bind(("127.0.0.1", 0))
-    port = s.getsockname()[1]
-    s.close()
     count = os.path.join(work, "count.txt")
-    srv = subprocess.Popen([sys.executable, FAKEPG, str(port), os.path.join(work, "srv-c.pem"),
-                            os.path.join(work, "srv-k.pem"), count])
-    time.sleep(1)
+    # B-CI-SPLIT-SLOW-TESTS P-7a: the server binds port 0 and announces the port it got, so concurrent mutant copies
+    # cannot race for one port, and no blind sleep is needed. A dead or silent server is a FAIL row on stdout (the only
+    # channel the mutation harness collects), never a traceback that would read there as a kill.
+    srv = subprocess.Popen([sys.executable, FAKEPG, "0", os.path.join(work, "srv-c.pem"),
+                            os.path.join(work, "srv-k.pem"), count], stdout=subprocess.PIPE, text=True)
+    line = srv.stdout.readline().strip() if select.select([srv.stdout], [], [], 15)[0] else ""
+    check("the fake server is listening and announced its port (bound 0, one stdout line within 15 s)",
+          line.isdigit() and int(line) > 0, (line, srv.poll()))
+    port = int(line) if line.isdigit() else 0
 
     def attempt(ca, name):
         reset("ok")
diff --git a/comms-infra/staging/tests/fakepg_server.py b/comms-infra/staging/tests/fakepg_server.py
index b9e87845e..0ee069fc4 100644
--- a/comms-infra/staging/tests/fakepg_server.py
+++ b/comms-infra/staging/tests/fakepg_server.py
@@ -1,7 +1,9 @@
 #!/usr/bin/env python3
 """A fake Postgres server that REJECTS every password, counting connection attempts.
 
-Usage: fakepg.py <port> <certfile> <keyfile> <countfile>
+Usage: fakepg_server.py <port> <certfile> <keyfile> <countfile>
+Pass port 0 to let the kernel choose: once listening, the server prints the bound port as its ONE stdout line
+(B-CI-SPLIT-SLOW-TESTS P-7a), so a caller never has to pick a port and race another process for it.
 Speaks just enough of the protocol: answers an SSLRequest with 'S' and wraps TLS, reads the StartupMessage,
 asks for a cleartext password, then sends FATAL 28P01 "password authentication failed". Each accepted TCP
 connection appends one line to <countfile> ("ssl" or "plain"). Local only (127.0.0.1)."""
@@ -69,6 +71,7 @@ srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
 srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
 srv.bind(("127.0.0.1", port))
 srv.listen(8)
+print(srv.getsockname()[1], flush=True)  # listening before it is announced: the caller may connect at once
 while True:
     c, _ = srv.accept()
     threading.Thread(target=handle, args=(c,), daemon=True).start()
```

What to attack: the 15 s `select` bound; that a dead server (`readline()` → `''`) is a FAIL row on stdout, the only
channel the mutation harness reads; that `print` comes after `listen()`.

## 4. Gate R4 — P-4 text consumers (`13feefe58`) and PM's tool patch (`bbc8a0222`)

Every live statement of the job count now reads six. Historical records (BATCH_CATALOG, CHANGES_AND_FIXES, old task
lists) are deliberately unchanged. `SYSTEM_MANUAL.md` has mixed line endings (14,013 CRLF + 18 LF lines at the
parent); only the two intended lines differ, with no `\r`-only line changes.

```diff
diff --git a/.claude/hooks/guard-ci-cited.mjs b/.claude/hooks/guard-ci-cited.mjs
index f72827dbc..2d93c5f10 100644
--- a/.claude/hooks/guard-ci-cited.mjs
+++ b/.claude/hooks/guard-ci-cited.mjs
@@ -1,7 +1,7 @@
 #!/usr/bin/env node
 // OBJ-3 — B-MEASURE-GATE leg 2 (#623). Rule 19's CI-green gate, keyed on the event Langston
 // corrected it to: "the event isn't 'close'" — it is THE COMMIT THAT ADDS A COMPLETION-REPORT
-// PATH. That commit is the close's carrier, and rule 19 requires all four CI jobs green with the
+// PATH. That commit is the close's carrier, and rule 19 requires every CI job green (six since B-CI-SPLIT-SLOW-TESTS) with the
 // run cited, not asserted.
 //
 // ⛔ WARN-ONLY, NEVER BLOCKS. Delivery via additionalContext (measured channel).
@@ -236,7 +236,7 @@ function main() {
         hookEventName: 'PreToolUse',
         additionalContext:
           `CI-CITATION WARNING (rule 19, warn-only — nothing was blocked): this commit adds a COMPLETION REPORT and ${why}. ` +
-          `Rule 19 requires ALL FOUR jobs green on the branch head with the run CITED, not asserted — and with three sessions ` +
+          `Rule 19 requires ALL SIX jobs green on the branch head with the run CITED, not asserted — and with three sessions ` +
           `pushing, verify the PER-JOB conclusion, never the run-level summary: cancelled is not failure is not success. ` +
           `Cite the run id in the message, or say explicitly why CI does not apply to this close.`,
       },
diff --git a/.claude/skills/workflow-05-ci/SKILL.md b/.claude/skills/workflow-05-ci/SKILL.md
index 6aef9f235..d66e021cd 100644
--- a/.claude/skills/workflow-05-ci/SKILL.md
+++ b/.claude/skills/workflow-05-ci/SKILL.md
@@ -1,14 +1,15 @@
 ---
 name: workflow-05-ci
-description: STEP 5 ONLY of the DawnTrader batch workflow - GitHub Push and CI. Use when confirming all four GitHub Actions jobs are green on the branch head - TypeScript Check, Test Suite, Build, and Docker Build. NOT for deploying to staging, NOT for any verification of behaviour.
+description: STEP 5 ONLY of the DawnTrader batch workflow - GitHub Push and CI. Use when confirming all six GitHub Actions jobs are green on the branch head - TypeScript Check, Test Suite, Build, Docker Build and the two mutation-test jobs. NOT for deploying to staging, NOT for any verification of behaviour.
 ---
 
 # STEP 5 — GITHUB PUSH + CI
 
-**Ends when:** all four jobs are green, **verified per-job**.
+**Ends when:** all six jobs are green, **verified per-job**.
 
-## THE FOUR JOBS
-**TypeScript Check (baseline gate) · Test Suite · Build · Docker Build.**
+## THE SIX JOBS
+**TypeScript Check (baseline gate) · Test Suite · Build · Docker Build · Mutation tests (dt-sql) · Mutation tests (birth cap).**
+*(Six since `B-CI-SPLIT-SLOW-TESTS` moved the two slowest suites out of Test Suite into their own jobs, KD-257. `scripts/crew-tooling/chores/ci-wait.sh` holds the one list — its `REQ` — and grades a run against it; a run from before the split has four jobs and exits 5.)*
 
 ## DO
 Push the reviewed commit to GitHub (`migration/aws-supabase`), then read CI at that head:
@@ -18,8 +19,8 @@ git merge-base --is-ancestor <your-sha> <run-headSha> && echo contains   # pick
 gh run view <run-id> --json jobs          # empty jobs = a pending run that never started
 gh run watch <run-id> --exit-status       # only a run that has STARTED
 ```
-⛔ **NOT `--limit 1` (KD-156, 2026-12-02).** CI keeps one running run plus one pending run, and a newer push cancels only the pending one. So the newest run by creation is often the PENDING one that will be cancelled without starting, while the run that will produce the 4/4 is an older one. **Gate on the run whose head sha contains your commit and whose jobs exist.** A sha is not promised its own run; a later run whose head contains it counts.
-⛔ **VERIFY PER-JOB, NOT THE RUN-LEVEL `conclusion`.** A cancelled job has read as not-green at the run level before. Pull `jobs[].conclusion` and check all four.
+⛔ **NOT `--limit 1` (KD-156, 2026-12-02).** CI keeps one running run plus one pending run, and a newer push cancels only the pending one. So the newest run by creation is often the PENDING one that will be cancelled without starting, while the run that will produce the 6/6 is an older one. **Gate on the run whose head sha contains your commit and whose jobs exist.** A sha is not promised its own run; a later run whose head contains it counts.
+⛔ **VERIFY PER-JOB, NOT THE RUN-LEVEL `conclusion`.** A cancelled job has read as not-green at the run level before. Pull `jobs[].conclusion` and check all six.
 ⛔ **NEVER PUSH ON TOP OF RED CI.**
 **The completion report must cite the run ID and its green status.**
 
diff --git a/1-system-manual/LEVER_INVENTORY.md b/1-system-manual/LEVER_INVENTORY.md
index 24dafb439..b2b1cd328 100644
--- a/1-system-manual/LEVER_INVENTORY.md
+++ b/1-system-manual/LEVER_INVENTORY.md
@@ -507,7 +507,7 @@ Rows for these are already seeded in `module_constants`; only source-side wiring
 ### §11.5 Steps 4-11 (post-implementation)
 
 4. Langston code-level review of full diff before push (Commit A and B separately).
-5. GitHub push + CI green (Test Suite + Build + Docker Build min).
+5. GitHub push + CI green (all six jobs — `REQ` in `ci-wait.sh`).
 6. Staging deploy: `dt-deploy <full-40-char-sha> --by <session>` (B-DEPLOY-LOCK #649 — locked, migrate-in-chain, post-conditions asserted; the raw chain is retired).
 7. CC first-pass verification: PM2 logs clean, all rows queryable, source literals removed.
 8. Langston second-pass verification.
diff --git a/1-system-manual/SYSTEM_IMPACT_MAP.md b/1-system-manual/SYSTEM_IMPACT_MAP.md
index 41501fe43..758c0a21f 100644
--- a/1-system-manual/SYSTEM_IMPACT_MAP.md
+++ b/1-system-manual/SYSTEM_IMPACT_MAP.md
@@ -1516,7 +1516,7 @@ Kill-switch is **DB-backed per-mode**: `isKillSwitchTripped(mode)` (`guardrail-p
 | **Supabase PostgreSQL** | db.vqqyisaudwenrdhnmjwt.supabase.co:5432, Frankfurt region | Database host. Replaces Neon serverless. Standard `pg` driver via `server/db.ts`. |
 | **nginx** | Reverse proxy on port 80, upstream to localhost:5000. WebSocket upgrade for `/ws`. Rate limiting on `/api/`. | SSL-ready (certbot). Config at `/etc/nginx/sites-available/dawntrader`. |
 | **PM2** | Process manager for `dist/index.js` as the **single** `dawntrader` process under `deploy` user. | Logs at `/home/deploy/.pm2/logs/`. Ecosystem config at `ecosystem.config.cjs`. **B-NEW-54 (2026-06-08): the second `ml-service`/`dawntrader-ml` Python process was retired** — PM2 now manages one app; `dump.pm2` carries only `dawntrader`. |
-| **GitHub Actions CI** | `.github/workflows/ci.yml` — four jobs on push to the migration branch: **TypeScript Check (baseline gate), Test Suite, Build, Docker Build**; the Test Suite runs the governance-checker steps *Governance checker tests (poller / heartbeat / census)* (corrected B-PLAN-CURRENCY-CHECK P50, 2026-09-30; this row named three jobs and no checker steps). | Deploy-staging workflow is a template (not active until secrets configured). |
+| **GitHub Actions CI** | `.github/workflows/ci.yml` — six jobs on push to the migration branch: **TypeScript Check (baseline gate), Test Suite, Build, Docker Build, Mutation tests (dt-sql), Mutation tests (birth cap)** (the last two since `B-CI-SPLIT-SLOW-TESTS`; downstream: `ci-wait.sh` `REQ`, the step-5 skill, `guard-ci-cited.mjs`, PM's `clsdef.py` job classes; the command fence `ci-command-fence.mjs` + its frozen list grade every command against the parent ref); the Test Suite runs the governance-checker steps *Governance checker tests (poller / heartbeat / census)* (corrected B-PLAN-CURRENCY-CHECK P50, 2026-09-30; this row named three jobs and no checker steps). | Deploy-staging workflow is a template (not active until secrets configured). |
 | **Docker** | `Dockerfile` (multi-stage: Node 20 + Python 3 for ML). `.dockerignore`. `docker-compose.yml`. | Available for containerized deployments but PM2 is primary on staging. |
 | **Langston Server** | 204.168.141.77 (Hetzner, Helsinki). The two Discord bridges (`discord-cc-bridge.service`, `discord-langston-bridge.service`), the review mirror `/srv/dawntrader-backup.git` and `dt-review` — see "Discord Comms Fabric" below. *(OpenClaw was decommissioned 2026-05-06 and the Telegram bots 2026-07-02.)* | Separate from staging. NOT moved during migration. |
 | **Crew staging access (`dt-api`, `dtapi`, `dtmint`)** | Staging app auth, `/etc/dt-api/staging-api.env`, `/var/lib/dt-api`, sudoers, the forced-command key from Helsinki | Upstream: the app login and database-backed request authentication. Downstream: all four sessions' authenticated shell reads and the token mint used by the two agent browsers. Default blast radius is read-only because `WRITE_ALLOW` is empty; account/auth/user, mode-switch and kill-switch paths are denied before a request is sent. A broken credential or token cache removes crew diagnostics access but does not change the running trading system. |
diff --git a/1-system-manual/SYSTEM_MANUAL.md b/1-system-manual/SYSTEM_MANUAL.md
index c4cc16fb4..bbfb747ba 100644
--- a/1-system-manual/SYSTEM_MANUAL.md
+++ b/1-system-manual/SYSTEM_MANUAL.md
@@ -11132,7 +11132,7 @@ This means:
 
 ### 14.2 CI Integration
 
-GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `migration/**` (the review branch), `main` and `dawntrader-v4`, and on pull requests into a branch with no `/` in its name. Four jobs are the required gates: TypeScript Check (baseline gate), Test Suite (`npx vitest run`), Build and Docker Build.
+GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `migration/**` (the review branch), `main` and `dawntrader-v4`, and on pull requests into a branch with no `/` in its name. Six jobs are the required gates: TypeScript Check (baseline gate), Test Suite (`npx vitest run`), Build, Docker Build, Mutation tests (dt-sql) and Mutation tests (birth cap). The last two (`B-CI-SPLIT-SLOW-TESTS`, KD-257) hold the two slowest suites, moved out of Test Suite so they run alongside it: each is checkout plus Python only, with no database, no Node and no dependency on another job. Every command in the workflow is fenced against a frozen list generated from the parent commit (`scripts/crew-tooling/ci-command-fence.mjs`, run as a Test Suite step), and each moved runner pipes through a tally check that is green only on the exact `N of N killed (W workers)` or `N passed, 0 failed` line, with N read from the mutation-anchor manifest. `scripts/crew-tooling/chores/ci-wait.sh` holds the required job list (`REQ`).
 
 The Test Suite job also runs the crew's own tooling tests and checks as separate steps. Most of them fail the job; the few marked `continue-on-error` only warn. The workflow file is the authoritative list of steps. The crew audit aids themselves are described in the System Impact Map §9.16.
 
@@ -11177,7 +11177,7 @@ The 80+ diagnostic reports in `diagnostic-reports/` represent valuable QA histor
 | Diagnostic reports on disk | 80+ |
 | Test frameworks | 2 (Vitest, Playwright) |
 | Mocking framework usage | None |
-| CI/CD pipelines | 1 (GitHub Actions, four required jobs: §14.2); there were none before Batch 40 (2026-03-30) |
+| CI/CD pipelines | 1 (GitHub Actions, six required jobs: §14.2); there were none before Batch 40 (2026-03-30) |
 | Test scripts in package.json | **0** |
 | Code coverage reports | **0** (configured but never generated) |
 | Pre-commit hooks | **0** |
diff --git a/AGENTS.md b/AGENTS.md
index f65ddf1fe..5fb1c7b71 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -51,7 +51,7 @@ Two more PM rules (Kyle's, carried from PM Claude): **before asking Kyle anythin
 - **No hooks run for you.** The Claude crew has automatic guards; you do not. So by hand, every time:
   - commit with **explicit paths only** (`git add <paths>`, read `git diff --cached`, `git commit -- <paths>`);
   - **never** hide errors on a git object read (no `2>/dev/null` on `git show|cat-file|ls-tree`);
-  - **never** push on red CI — check all four jobs (TypeScript Check, Test Suite, Build, Docker Build) **per job** with `gh run view <id> --json jobs`;
+  - **never** push on red CI — check all six jobs (TypeScript Check, Test Suite, Build, Docker Build, Mutation tests (dt-sql), Mutation tests (birth cap)) **per job** with `gh run view <id> --json jobs`;
   - **never** put file edits and `git push` in one command;
   - if the **TypeScript Check** goes red because an existing error's *text* changed (not a new error), re-sync the baseline **in the same commit**: `node scripts/check-tsc-baseline.mjs --sync --batch <batch-id>` — it keys on (file, code, message), not counts;
   - every number you report names **what was measured and over what population**, and a zero or an absence needs a **positive control** first (show the check can find something); an error message in a command's output (`No such file or directory`, `Permission denied`, `404`, `unknown revision or path`) is a **failed read, never a result**.
diff --git a/CLAUDE.md b/CLAUDE.md
index c835c51be..f01ccbc2b 100644
--- a/CLAUDE.md
+++ b/CLAUDE.md
@@ -14,7 +14,7 @@
 | **2** | Pre-Implementation Audit AND Implementation Plan | `.claude/skills/workflow-02-audit-and-plan/SKILL.md` |
 | **3** | Implementation | `.claude/skills/workflow-03-implementation/SKILL.md` |
 | **4** | Code Review — Langston, at the graded ref | `.claude/skills/workflow-04-code-review/SKILL.md` |
-| **5** | GitHub Push + CI — 4/4 green | `.claude/skills/workflow-05-ci/SKILL.md` |
+| **5** | GitHub Push + CI — 6/6 green | `.claude/skills/workflow-05-ci/SKILL.md` |
 | **6** | Staging Deploy — `dt-deploy` | `.claude/skills/workflow-06-deploy/SKILL.md` |
 | **7** | First-Pass Verification — CC, UI navigated | `.claude/skills/workflow-07-verify-cc/SKILL.md` |
 | **8** | Second-Pass Verification — Langston | `.claude/skills/workflow-08-verify-langston/SKILL.md` |
@@ -159,7 +159,7 @@ Only ONE `Claude Comms and Packages/` exists — inside the repo; do not create
 
 18. **Legacy-component removal — NEVER leave legacy lingering (Kyle directive 2026-06-13, SUPERSEDES the 2026-05-22 "mark, don't delete in-flight" posture).** When any batch surfaces legacy code (system / module / function / helper / route / type that predates current architecture and is a removal candidate), do NOT leave it stubbed, commented-out, deprecated, or lingering — lingering legacy creates confusion AND the risk a dead path accidentally re-enters the live system. **Two acceptable dispositions, decided AT the moment of surfacing:** (a) discuss it + **delete it on the spot** — still through the full workflow (Langston Step-4 diff review, CI, deploy) with certainty-before-cutting blast-radius verification (trace every caller, confirm no UI/runtime dependency, prove no dangling reference via tsc); OR (b) **place a concrete deletion in the plan** — a named batch at a position in the active plan (never a date — §9.4, Kyle 2026-08-25), never a vague "Phase 16 someday." **Mechanics:** every removal is recorded in `1-system-manual/DELETED_COMPONENTS_LOG.md` (what / why / blast-radius verification / archive path / commit) and the file archived to `1-system-manual/_archive/deleted-code/` with a non-compilable `.removed` suffix (git history is the authoritative archive; the copy is for quick browse). List any "left intentionally" items (e.g. forward-looking permission taxonomy) in the log so a later grep doesn't read as a missed sweep. Recurring legacy theme still holds: **user-ID dependency** (system is mode-based; userId-coupled paths are prime candidates). First application: P19-B2 `live-trading-service` stub deletion 2026-06-13. (The old "Phase 16 consolidated sweep" was right mid-migration; that era is over and lingering stubs now cost more than the deferral saves — Langston.) See history doc §5.18.
 
-19. *(removed 2026-08-29 — the CI confirmation rule moved to `workflow-05-ci`, which carries the four job names, the `gh run list` form and the all-4-green gate; the batch-CLOSE trigger is in `workflow-11-completion`)*
+19. *(removed 2026-08-29 — the CI confirmation rule moved to `workflow-05-ci`, which carries the six job names, the `gh run list` form and the all-green gate; the batch-CLOSE trigger is in `workflow-11-completion`)*
     ⚠️ **THE NUMBER IS LEFT AS AN EXPLICIT HOLE AND 20-29 ARE NOT RENUMBERED** — 840 citations span `rule 1`-`rule 29`. **Same form as rule 11 above, which has stood as a visible gap since 2026-07-24.**
 
 20. **TRADING-MODE TAXONOMY — two orthogonal axes; DO NOT CONFUSE.** → `CONDUCT.md` section 4.
@@ -326,7 +326,7 @@ When a transcript grows too large or the window scroll-bounces (duplicate uuids)
 - **Database:** Supabase PostgreSQL 17.6 (Frankfurt), project `vqqyisaudwenrdhnmjwt`.
 - **Staging URL: `https://188.245.193.8.sslip.io`** (plain HTTP redirects to it, so no cleartext login exists). Authenticated shell reads use the server-held crew login through `dt-api`; no password belongs in this file or a session. *(`REPO_TOPOLOGY_AND_SYNC_RUNBOOK.md` · `P5-59`)*
 ⛔⛔ **A session MAY NOT TYPE A PASSWORD INTO A FORM — a hard boundary, not a permission.** ⇒ **VERIFY IN CLAUDE-IN-CHROME, which carries Kyle's own session: the full dashboard loads with NO LOGIN** *(measured 2026-08-28).* ⛔ **DO NOT use the in-app Browser pane for staging — it serves a sign-in form it can never get past.** Full table: `workflow-07-verify-cc`.
-- **CI/CD:** GitHub Actions on migration branch — 4 checks (TypeScript Check, Test Suite, Build, Docker Build). ALL 4 GREEN since B56.
+- **CI/CD:** GitHub Actions on migration branch — 6 jobs (TypeScript Check, Test Suite, Build, Docker Build, Mutation tests (dt-sql), Mutation tests (birth cap); four until `B-CI-SPLIT-SLOW-TESTS`). All must be green; the one list is `REQ` in `ci-wait.sh`.
 - **Replit:** FROZEN since 2026-03-30.
 
 ### Staging server commands
```

PM's patch (`scripts/pm/token-measure/clsdef.py`, `chains.py`, `codex-tokens.py`, +44/-9): `clsdef.py` holds both
success-row sets; a six-job `CI GREEN 6/6` counts as one attempt, the four-job set stays for transcripts from before
the cut-over, and a skipped sixth-set job does not count (your Step-2 FINDING-1: this tool would otherwise stop
counting silently). PM authored it; it lands as its own commit at PM's request (`1587082210899660902`).

## 5. Gate R5 — P-10, a ruling only

Pre-audit P-10 (`5b2712c96`): Token Watch P10's `mutate_p10_measure.py` adds about 6m00s to Test Suite (27m52s at
run `51664479755` → 33m52s at `51927547035`). Measured again on the KD-278 commit: Test Suite job `161658930414`
(run `52274386206`) printed `107 mutants, 0 not killed` at 10:52:56Z, about 7m51s after the suite's `PASS 256` line
at 10:45:05Z (the mutant count grew 97 → 107 since the first measure). **⚠ These two counts are WRONG: they were taken on off-branch P10 commits. The corrected count is in §8.** Question: move it to a slow-lane job this
batch builds (its tally under P-3), or leave it in Test Suite? My recommendation: move it, into a third job of the same
shape as `birthcap-mutations`, in a follow-up commit inside this batch, because Test Suite is now the critical path
and this one pass is its largest single step. Not built until you rule.

## 6. Local evidence at `77485c581` (laptop, Windows; Linux-only arms skip)

- `node scripts/crew-tooling/ci-command-fence.mjs` → `CI COMMAND FENCE OK 147 commands match …list`
- `node scripts/crew-tooling/test-ci-command-fence.mjs` → `47 passed, 0 failed`
- `python3 scripts/crew-tooling/test-ci-tally-check.py` → `38 passed, 0 failed`
- `bash scripts/crew-tooling/chores/ci-wait-self-test.sh` → 12 PASS (green 0, red 1, running 2, norun 3, cancel 4,
  skip 4, extra 5, missing 5, old 5, superseded 6, nojobs 7, summary `CI GREEN 6/6`)
- `node scripts/db-helper-retire/validate.mjs` → clean (92 dispositions, 53 archives, 131 marker paths)
- `node scripts/crew-tooling/mutation-anchor-check.mjs --ci` → 58 harnesses, 0 findings
- PM tools: `chains.py --self-test` and `codex-tokens.py --self-test` PASS; `clsdef.py` compiles (definitions only)
- Topic merge `c352db067` (before the cut-over): CI run `52285847246`, four jobs success (it carries P-7a).

## 7. CI at the ready ref

Run `52295858818` on `77485c581` was cancelled with no jobs (a newer push replaced it in the queue). The run that grades this ref is the first completed six-job run whose head contains `77485c581`; it is the CI of the commit that adds this file, recorded in the dispatch.

## 8. Gate R5 ruled — P-10 built (Langston `1587110884411449385`: PROCEED, move it, three corrections)

**Why it moves (his reasoning, not mine):** P-8's pass line is 874 s against a 1,457 s baseline taken before the P10
landing, so leaving the P10 pass in Test Suite puts a term in the after-arm that the baseline never held (about
480 + 471 ≈ 951 s, over the line). Moving it is the only way to keep the pre-registration. **Not claimed:** that it
is Test Suite's "largest single step" — nine other `mutate_*` runners stay in that step and only this one is measured;
if the after-arm still misses 874 s, they are the next look.

**The count, corrected (his correction 3).** §5 above gave 97 and 107 mutants. Those were counted on off-branch P10
commits (`74de9e9b5`, `fb653cf86`). The review branch holds **82** (AST count of `MUTANTS` at `1319920b4`, where the
+6m00s was measured, and at `42e918262`; manifest id 57 `declared` 82). At run `52304922136` the 82-mutant pass took
**6m02s** (suite `PASS 207` at 13:43:08Z, `82 mutants, 0 not killed` at 13:49:10Z, log flush times). No re-stamp of
`declared` is needed: the move does not change the harness.

**What was built:**
- `ci.yml`: the two P10 commands (and their two comment lines) leave Test Suite's "Token-watch storage tests" step,
  replaced by a one-line pointer. A new job `p10-mutations`, "Mutation tests (Token Watch P10)", runs
  `set -o pipefail`, `test_p10_measure.py`, `mutate_p10_measure.py`. It runs bare: no tally pipe and no
  `MUTANT_WORKERS` (correction 1: the runner is serial and reads no worker count; neither runner's last line is a
  shape the tally check reads). `timeout-minutes: 15`: 6m02s measured at 82 mutants; the 111-mutant KD-278 harness is
  about 8 min by proportion, which is an estimate, not a measurement. Re-read at Step 7.
- The job comment states what fences it (correction 2): its own exit, plus the declared-count check in Test Suite
  (`mutation-anchor-check.mjs`), a required sibling. It is not self-fencing.
- The suite moves with the mutants (his second question): the suite is the mutants' grader (`mutate_p10_measure.py`
  runs it per mutant), so one log holds both.
- Fence generator: a third move shape, the declared word `none`. The moved record keeps the parent command
  unchanged. Two moves and one add (`set -o pipefail` for the new job). The list was regenerated from the same parent,
  `c352db067`: 8 moves, 6 adds, 148 records. `none` is a word, not an empty field, so a dropped tally still refuses.
- Fence proof: the post-move workflow gains the third job by text edit. New checks: the P10 line sits once, bare;
  a `none` move keeps the parent string. Three new mutants: a tally pipe added to a bare P10 line; the P10 line
  dropped; the P10 line left in Test Suite as well. Two new refusals: `none x` and an empty tally.
- `ci-wait.sh`: `REQ` has seven names; the exit-5 text names both older shapes. The self-test adds `six:5`, and the
  summary check is `CI GREEN 7/7`.
- Manifest: id 57's `ci` set to the new job's line (475), ids 24 and 27 re-anchored (432, 450). Folded in: the `ci`
  pointers on ids 3, 6, 28, 29 and 31-35 were already stale (each pointed at a line that does not run its harness).
  No code reads the field. All twelve now point at the line that runs the harness, checked by script.
- P-4 consumers, six → seven: CLAUDE.md (§0.a row 5, rule 19's note, §7's CI line; that line now names the count
  and points at `REQ` instead of restating the names, so the file shrinks to 77,972 B against its 78,000 B cap),
  AGENTS.md, the step-5 skill, `guard-ci-cited.mjs`, System Manual §14.2 (plus why the P10 job is not tallied) and its
  facts-table line, the SIM CI row, LEVER_INVENTORY step 5.
- PM's tools (PM asked for the draft, 1587112453697835121): a third set in `clsdef.py`'s `CI_JOB_SETS`, and a
  seven-job case (count, skipped job, mismatched count) beside the six-job case in `chains.py` and `codex-tokens.py`.
  The third set names the dt-sql job again, so `clsdef.py`'s `dt_sql` marker is re-registered 2 → 3 in the same
  commit.

**Local evidence (laptop):** fence `CI COMMAND FENCE OK 148 commands`; fence proof `61 passed, 0 failed`; tally proof
`38 passed, 0 failed`; `ci-wait-self-test.sh` 13 PASS; `mutation-anchor-check --ci` 58 harnesses, 0 findings;
`validate.mjs` clean; `chains.py --self-test` and `codex-tokens.py --self-test` PASS.

## 9. Gate R1 ruled — three findings folded (Langston `1587126960520171671`: PROCEED, five findings, none blocking)

**Finding 2, `needs:` outside the fence key — folded.** Each job's `needs:` is now a record of its own in the fence's multiset: `@needs <TAB> job <TAB> sorted,comma,list` (`extractNeeds` in `ci-command-fence.mjs`). The generator carries the parent's records through unchanged (the parent has one, `docker` on `build`), and the new jobs declare none, so adding, dropping or changing any `needs:` is red. Only the inline forms are read; the block-list form exits 2. Proofs (`test-ci-command-fence.mjs`, 76 passed, was 61): four new mutants, each exit 1 — `needs: test` on dt-sql-mutations (the reverted-concurrency case Langston measured), `needs:` on Test Suite, docker's `needs:` widened, and dropped; two refusals, each exit 2 — a block-list `needs:` and an `@needs` line with four fields. **Control:** with the fence made blind to `@needs` on both sides, all four mutants pass (exit 0) and the block-list refusal fails, so the proofs discriminate.

**Finding 3, `ci-wait-self-test.sh` had no CI carrier — folded.** It is a fourth command in the fence step in Test Suite (`if: ${{ !cancelled() }}`), and a fourth `test` entry in the generator's ADDS, so dropping it is red. It runs against a fake `gh`, needs no network and no token, and prints 13 PASS locally with `CI GREEN 7/7`.

**Finding 4, the timeout comments — folded.** They now carry the ratios: dt-sql 20 min = 2.55x the 471 s 8-worker probe and 1.49x the 803 s default-worker probe; birth cap 10 min = 3.26x 184 s and 1.81x 332 s.

**Regenerated list:** from parent `c352db067` (blob `1ef2e7c23e…`), 8 moves, 7 adds, 150 records (149 commands, 1 `@needs`). Fence `OK 149 commands and 1 needs:`. Manifest `ci` pointers below the new line shifted +1 (376, 382, 433, 451, 476; each re-read on its harness line). `surface-baseline.json`: `test-ci-command-fence.mjs` `dt_sql` 12 -> 16, the job name in the new mutant strings; validator clean.

**Findings 1 and 5 — items on this batch, worked before Step 5 closes, not folded here:** (1) `suite` mode pins only `N > 0`, so the 6 psql-gated `check()` calls in `dt_sql_tests.py` could leave the count unseen; (5) a harness declared twice in the manifest gets exit 2 from the tally check.

## 10. Gate R2 ruled — CHANGES-NEEDED, two blockers fixed (Langston `1587129655318544517`)

**BLOCKER-1 — a twinned edit passed everything. Fixed.** Nothing compared the committed list against a regeneration from its own parent, so the same edit in `ci.yml` and in the list (`|| true` on the TypeScript gate, or the gate deleted from both) passed the fence and its proof. The generator now exports `render(sha, blob, text)`, the whole list file with its header, and the fence proof's new first check byte-compares the committed list against `render(<parent in the header>, <its blob>, <its ci.yml>)`. **Control, run on the laptop:** Langston's twinned `|| true` edit in both files: the fence still says OK (it cannot see it, by design), and the proof goes red on the comparison (85 passed, 2 failed). Restored: 87 passed. The header claim at `ci-command-fence.mjs:8-9` is reworded to say where the twinned case is caught.

**BLOCKER-2 — pipefail's position was unfenced. Fixed.** Records now carry their step index (not part of the key), and `pipefailFindings` requires `set -o pipefail` to be the FIRST command of every run block that pipes through the tally check; a block that breaks it exits 1, named `FENCE PIPEFAIL`. Two new mutants, each exit 1: pipefail moved to the end of its block, and pipefail moved into its own sibling step. **Control:** with the position check switched off, both mutants pass (exit 0; 85 passed, 2 failed). The tally proof gains the shell case: a runner that prints a good tally and then exits 1, piped into the check; under `bash -e` alone the pipe exits 0 (the control), under `bash -e -o pipefail` it is non-zero. Tally proof 40 passed (was 38).

**FINDING-3 — the §2 mutant list was wrong. Corrected there**, and the two mutants it named but did not have are added: a job renamed, and an unlisted command added to a mutation job, each exit 1. Fence proof 87 passed (76 after the R1 folds in §9).

**FINDING-4 — the fence's reach is now stated in its header:** commands, their job and `if:`s, job `needs:`, and the pipefail position; NOT `continue-on-error`, `timeout-minutes`, `env:`, `runs-on`, `services`, `with:`, nor a `run:` inside a reusable workflow or composite action (none exist today). An attribute fence goes to PM as a proposal for Kyle's list; it is not part of this batch.

**(d) nits — done.** The real-manifest tally cases are keyed on harness PATH, not numeric id. `ci-tally-check.py`'s docstring now says `suite` mode pins nothing but N > 0, so a green suite tally is not a count (this is also R1 finding 1's statement).

**The twice-declared harness** (`mutate_dt_archive_run.py`, ids 13 and 62; R1 finding 5): Langston's §13 disposition is an item on `#1261` (B-MUTATION-ANCHOR-CHECK), no new batch; recorded there.

List unchanged by these fixes (150 records, 149 commands + 1 `@needs`; regenerated, byte-identical). Fence OK. `surface-baseline.json`: `test-ci-command-fence.mjs` `dt_sql` 16 -> 18 (the job name in the two new pipefail mutants); validator clean. Mutation anchor check: 0 findings.

## 11. Gate R3 ruled — CHANGES-NEEDED, one row fixed (Langston `1587143421599158313`)

Langston re-derived the P-7a handshake's five attack points himself (eight concurrent servers, eight distinct ports, 8/8 connects; a dead server gives EOF, an empty line and nothing on stdout; one stdout write; port 0 refused by `dt-sql-login:79` before any socket). **The row:** the rationale at `dt_sql_mutations.py:188-193` was inverted. A traceback would have scored CRASHED (`killed = rc != 0 and bool(fails)`, and the docstring at `:6`), not a kill. The checked assertion as written did the opposite of its stated benefit: a fake server that failed to start minted a FAIL row, the later section-9 checks minted more against port 0, and the mutant scored KILLED.

**Fixed.** `dt_sql_tests.py` gains `infra(label, detail)`: it counts as a failure (the suite exits 1 and its tally reads `N failed`) but prints `INFRA`, which `run_suite`'s `startswith("FAIL")` filter does not collect. A failed fake-server start is now an INFRA row, and the rest of section 9 is SKIPPED, so no FAIL row is minted against port 0. Sections 10 onward still run, which is the benefit the checked assertion really buys over a traceback. The harness comment now says what the code does. Langston's two notes are folded: the comment states that the 15 s `select` bounds the first byte, and the line holds because the announcement is one write of at most 6 bytes, far under `PIPE_BUF`; and the redundant `int(line) > 0` is dropped (a port from a successful bind is never 0).

**Measured on staging** (`/root/ic_r3`, this tree, `/usr/bin/psql` present):
- Unmutated suite: `91 passed, 0 failed`, rc 0, fake-server row `ok` (the same 91 Langston derived for CI).
- **Control**, with the server's certificate path pointed at a missing file and the run scored the way `run_mutant` scores it:
  - NEW: rc 1, 0 FAIL rows, 1 INFRA row, section 10 ran, tally `86 passed, 1 failed` ⇒ **CRASHED**.
  - OLD (HEAD's suite, same break): rc 1, 5 FAIL rows ⇒ **KILLED**.
  - Repeated twice more with the same result. The control's first run, before stderr was printed, stopped after section 8 for NEW and OLD alike and was not reproduced in three later runs; its cause is not established.
- Full mutant set on staging against this tree: `96 of 96 killed (4 workers)`, rc 0.

`surface-baseline.json`: `dt_sql_tests.py` `dt_sql` 50 -> 51 (the new docstring's "not a broken dt-sql"; corrected at §13, R3 nit: `dt_sql_mutations` has underscores and cannot match the validator's pattern); validator clean. Anchor check 0 findings; fence OK.

**Langston's P-3 observation** (suite mode would not catch a skipped section 9) is R1 finding 1, now stated in `ci-tally-check.py`'s docstring (§10). Pinning a per-suite count is not in this batch.

## 12. Gate R4 + item 6 ruled — PROCEED, four non-blocking findings folded (Langston `1587151932533903452`)

Ruled at the stamped ref `bce21e18d`, which carries the R1 folds and the R2 fixes. P-8 r7: PROCEED, and the pre-registration holds on measurement (the window has started: `8d5bc4cf8` critical path 505 s, `88dec28ba` 472 s, both 7/7; n = 2 of 20).
1. `ci.yml:281` read "CI has six jobs since the cut-over"; it now reads "seven jobs since P-10". Langston's sweep found no other live hit.
2. The `MISTAKE` trailer was on Discord only. It is on this commit now: §5's mutant counts came from off-branch P10 commits.
3. §5's 97/107 now carry an inline marker pointing to §8, so the body no longer reads as true with the correction stacked below it.
4. The pre-audit P-8 ancestry sentence now names all three ancestors (cut-over, P-7b, `b2aa8f9ac`). It also states, without changing the population, that a run containing `b2aa8f9ac` whose job set is no longer the seven falls out of both arms silently.

Carried to the completion report (Langston, no new slot): `CLAUDE.md` headroom is 28 B of its 78,000 B cap, and `claude-md-cap.mjs` is warn-only on the default path.

## 13. Gates R2 and R3 re-ruled — PROCEED; all five Step 4 gates ruled

- **R2: PROCEED** (Langston `1587168318656217131`, ruled at `5290d533f`). He re-derived BLOCKER-1 (render against `c352db067` byte-identical, 151 records; a twinned `|| true` is green at the fence and red in the proof, 91/2) and BLOCKER-2 (both pipefail mutants exit 1; `--emit` cannot see them, so the position check is the only catch). **Folded:** his non-blocking clause beside `ci-command-fence.mjs:11-14`. The comparison is red against the parent the list NAMES; moving that sha to a crafted ancestor needs a history edit.
- **R3: PROCEED** (Langston `1587179737275703408`, ruled at `2ad3a8289`). **Folded:** the one remaining fixture-precondition `check(` (the test-certificate row in `dt_sql_tests.py`) is now an INFRA row on failure, so an intermittent keygen failure in a mutant copy scores CRASHED, not KILLED. By his label scan, that closes the class across the three suites. **Nit:** §11's 50 -> 51 credit is corrected in place.
- **R4 + item 6: PROCEED** at `1587151932533903452` (§12, folds `015af1f75`). R3's note that R4 was still unruled predates that record. With R1 (`1587126960520171671`), **all five gates are ruled.**

## §14 — Langston on the P10 landing (`1587194196308000951`, PROCEED at `ace718646`)

- **Count correction:** the fence list header reads `8 moves, 7 adds, 1 later-batch adds`, and `ADDS.length` is **7**. My landing dispatch said "8 adds"; the record is 7. No effect on the fence.
- **Drop/change path:** Langston agreed disposition 1 (folded into this batch's Step 4 item; the generator comment homes it). He added one obligation to that item, now written beside `LATER` in `ci-command-fence-gen.mjs`: a batch that moves the parent past a LATER row's commit deletes that row in the same commit, or the fence reads `FENCE MISSING want 2 got 1` (fail-closed).
- **Scoped note, no row opened:** `token-watch/tools/trim_last_seen.py` has no mutant runner of its own and no manifest entry, so the anchor check's 0 findings says nothing about it; `test_due_storage.py` (which has `mutate_due_storage.py`) references it, and its own suite killed 4/4 mutants at P10 Step 3. Held to the P10 record.

## §15 — Langston's Step 5 confirmation (`1587205324228530298`, at `d913e678f`)

- He confirmed the R3 fold grading by construction, Step 5 at `cab545855` (7/7), and the P-8 fold. His job-log reads return 403, so the failing-test names below are written here from logs I read (`gh run view <id> --log-failed`, the vitest `FAIL` lines). Every one of these runs failed only Test Suite step *Run tests*; the *CI command fence and tally check* step was green on each.

| head | run | failing vitest test(s) |
|---|---|---|
| `762e00b42` | `52357983292` | `b-measurement-build-stamp-db` (the advisory `enum-parity` step also printed red here; see below) |
| `6d75a4dc7` | `52360053333` | `b-measurement-build-stamp-db` |
| `a76a96076` | `52361262919` | `b-measurement-build-stamp-db` |
| `b387bf6f0` | `52363324704` | `b-measurement-build-stamp-db` |
| `ace718646` | `52369611906` | `b-cron-missed-catchup` ("finds exactly eight dormant production schedules") |
| `b16058a27` | `52371907602` | `b-cron-missed-catchup` (same test) |
| `19fa7fadb` | `52373072833` | `b-cron-missed-catchup` (same test) |

- **`enum-parity` is not a required test** (Langston `1587213592472850553`): it is the advisory step at `ci.yml:173-178`, `continue-on-error: true`, with its own spec and config, so its red never reaches the required result. It prints the same standing drift line ("enum-parity: missing types []; code-only values [\"tuning_status.reverted\"]; database-only values [...]") on other runs of the day too (`52360053333`, `52363324704`), so it is standing schema drift, not this batch's. NOT RE-READ: whether it is exactly the drift B-WORKFLOW-IMPROVE parked with Kyle (`BATCH_CATALOG.md:1697`). My 19:05Z "one test" for the required suite was right; §15's first draft of this row called it two.

- **`7ddbc0765` (P-8 fold):** its own run was cancelled, superseded by `ff359d8f6`. The first containing head to go green is `8bc2f7142`, run `52368846875` (7/7). The prune-rule commit `b16058a27` is contained in `afe279311`, 7/7 green.
- **`8461c77fc` (this section):** its own run `52379726656` was cancelled. First green containing head: `268515b22`, run `52379872427`, 7/7.
- **Citations corrected:** Langston's R2 clause sits at `ci-command-fence.mjs:11-14` (§13 said `:8-11`, now fixed). The completion report (not yet written; Langston `1587217176245571768`) must cite `ci.yml:283-285` for the *governance checker* comment it means (R4 point 1): `:283` "…is a STEP inside Test Suite instead, so the four-job count stays true", `:284` "that reason is retired - CI has seven jobs since P-10". The fence step itself is `:292-300`; the clause that runs it after a red vitest is `if: ${{ !cancelled() }}` at `:295`.

## §16 — Item added from B-DEPLOY-WINDOW-DEPENDENCIES (Langston `1587228194493435935`, J-F, disposition 2)

- **P-11 (new): run the window parser's own suite in CI.** `scripts/test-obs-windows.py` and its mutants are run by no CI job (mutation manifest entry 44, `"ci": null`; `grep obs-windows .github/workflows/ci.yml` is empty, while `test-dt-deploy-windows.py` runs at `ci.yml:153` and copies the parser in, `test-dt-deploy-windows.py:31,135-137`). Finding A-10 of `Scope Files/B_DEPLOY_WINDOW_DEPENDENCIES_PRE_AUDIT.md`.
- **When:** after the P-8 read is recorded, so the added step does not move the durations P-8 grades. **What:** one step (cases + `--mutate`), registered in `ci-command-fence.list`, manifest entry 44 `"ci"` set to the line. It takes whatever the parser suite holds on the day it lands, including any cases B-DEPLOY-WINDOW-DEPENDENCIES has added by then.

## §17 — P-8 Step 7 readout, Dec 29 S11

The preregistered first 20 eligible shared-branch runs returned a median critical path of **568.5 s**, below the **874 s** threshold (p10 507.7 s, p90 657.0 s, max 678 s). The 1,457 s baseline covers 73 green runs in A1. The numeric criterion passes. P10 held the path in one of 20 runs, so that run includes a post-baseline job on its path. Keep it in the sample and carry that comparability limit into the Step 8 review. The other paths were Test Suite (17) and dt-sql mutations (2). No staging deployment or UI surface is involved in the CI timing work.

The earliest qualifying run was created Dec 28 14:45:19Z and the twentieth at 20:21:04Z. The earlier two-run note in §12 was a partial checkpoint. The Actions API returned 261 runs for the receipt range. Of 61 successful runs, 59 contained the cut-over; 55 of those matched the seven-job, eight-worker arm and only its first 20 count. The four six-job, eight-worker runs (`52304922136`, `52309367299`, `52312074839`, `52315210686`) have a separate 1,011 s median. None of the 59 successful post-cut-over runs reported an unexpected job census, and the six-job four-worker arm had no rows. The remaining workflow outcomes at read time were 183 cancelled, 16 failed and one running. Job start and completion timestamps are from the recorded attempt (all 20 were attempt 1); p10 and p90 use linear interpolation. The repeatable read is `python scripts/crew-tooling/ci-split-p8.py` at the repository root.

| Run | Head | Critical path (s) | Last job to finish (its duration, s) |
|---|---|---:|---|
| 52318335352 | a8d6992457 | 657 | Test Suite (656) |
| 52319937809 | 7c3713b7f5 | 652 | Test Suite (651) |
| 52321802772 | 1a43a140fa | 537 | Mutation tests (dt-sql) (535) |
| 52323620321 | 780fb11d75 | 655 | Test Suite (654) |
| 52325385992 | 934721de51 | 508 | Mutation tests (dt-sql) (505) |
| 52327157182 | 5ac829dd1c | 598 | Test Suite (597) |
| 52328964419 | e5998b8786 | 575 | Test Suite (574) |
| 52330861904 | 88dec28baa | 472 | Test Suite (463) |
| 52332293048 | 8d5bc4cf8a | 505 | Test Suite (505) |
| 52338769933 | 7fc11e8471 | 557 | Test Suite (557) |
| 52340327503 | 2ad3a8289e | 621 | Test Suite (620) |
| 52344393211 | 5594c1dfc4 | 549 | Test Suite (549) |
| 52346721548 | eeb3b6c6d4 | 540 | Test Suite (540) |
| 52354214424 | 7e7b9abab2 | 657 | Test Suite (656) |
| 52355177237 | 752bbaa8f1 | 562 | Test Suite (562) |
| 52364201402 | cab545855a | 628 | Test Suite (625) |
| 52367064248 | 1994d882b5 | 552 | Test Suite (552) |
| 52368846875 | 8bc2f7142c | 513 | Mutation tests (Token Watch P10) (513) |
| 52376079116 | afe2793114 | 678 | Test Suite (677) |
| 52377932450 | d913e678f0 | 619 | Test Suite (618) |

REVIEWER: pinned P-8 protocol and Change List §§12/15 · which verdicts does a P10 path-holder permit? · numeric pass under the registered population with a separate comparability limit and the affected row retained · re-derived yes against run 52368846875. Independent Actions API re-read pending at Step 8. P-10 already has R5 approval and a post-landing ruling (§§8 and 14); the next review is the P-8 readout.

**Receipt helper revision.** The initial Test Suite in `52529211434` failed during the database-helper surface controls. The database-helper classifier counted the hard-coded mutation job label as a database command surface. The helper now derives the seven exact job names from the pinned CI workflow at `b2aa8f9ac` and verifies the census before using it. This removes the duplicate job-label list. Fetch shared before reproducing the read so each queried head is available to Git's ancestry check. The new read found 60 successful post-cut-over runs in the same 261-run population as the pending attempt became terminal, and reproduced both endpoints and all reported timing statistics for the fixed first twenty.

### P-8 Step 8 ruling, Dec 29 14:15:50Z

Coltrane recovered original request `1587470502396559382` after the Helsinki reviewer service recovered. He passed P-8 on exact `8eb17662feb5b211f859f2bcbbcf698715fd631d`, with all seven jobs green in run `52532797197`. He independently checked all three required ancestors, selected the first 20 qualifying shared runs, and re-derived every row from Actions job timestamps. He reproduced the 568.5 s median against the 874 s pass line (p10 507.7 s, p90 657 s, maximum 678 s), the 1,457 s median of the 73 recorded baseline runs, four baseline timing spot checks, and the 1,011 s median over the four separately graded six-job, eight-worker runs.

Test Suite finished last in 17 of the 20 runs, dt-sql in two and P10 in one. The registered result retains run `52368846875`. Its P10 job held the 513 s path and finished 18 s after the dt-sql job. The baseline predates the P10 job, which limits comparability for that one run. The numeric criterion passes with the row included. P-10's earlier code and landing rulings stand. P-11 remains the next CI coverage item, with the shared parser and its manifest entry to be checked against the 5h3 supplement before landing.

## §18 — Step 9, P-11 parser CI coverage handoff

Row 5h3 closed at `c01fcc93c` (canonical CI `52653872478`). The P-8 population and the Step 8 ruling at `c981fac97` stand, including the one P10-limited comparison. This candidate carries the reviewed P-8 receipt and unchanged replay helper forward. J-F and §16 place the parser coverage under this batch after the P-8 read.

The candidate adds one required step in Test Suite for the existing parser cases and `--mutate`. Test Suite already checks out full history for the pinned historical fixture. The step uses the same `!cancelled()` condition as the other tooling checks. Both commands are declared in the command fence and regenerated from its original parent. Manifest entry 44 points at the mutation invocation and retains the declared 42 mutations. The three lower harness links shifted by this workflow edit were re-anchored to their commands. The parser and harness are identical to the 5h3 shared base, including its two stale-window cases. The seven-job census and the existing deploy-wrapper sandbox stay in place.

Owner offline evidence: 147 parser cases passed. Command fence control passed with 152 commands and one dependency record. Removing the parser case command or the mutation command separately failed the real fence with the exact missing command and exit 1. The fence self-test passed 93 checks. The mutation-anchor validation returned zero findings across 58 harnesses, and its self-test passed 48 checks. The rule file still has 28 bytes of headroom.

Closing condition: Coltrane exact review, seven green candidate and live-parent jobs, PM's shared placement gate, then seven canonical jobs with both P-11 commands executed successfully in Test Suite. Read the case and mutation totals from that step. A missing or skipped step, failed harness, manifest mismatch or fence failure leaves P-11 open with INFRA at row 5h2 Step 9. The registered historical P-8 measurement ends before this workflow change.

### P-11 canonical execution, Dec 30

Coltrane passed the exact six-path candidate `85eda96a670e1d89cf78f4e5cc80b7cabe4865a5` at 02:06:26 UTC in reply to Discord `1587651894371680348`. He reran the existing 5h3 parser cases and the two command-removal controls. Candidate run [52656560035](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52656560035) and sole parent `c01fcc93c` run [52653872478](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52653872478) each passed all seven required jobs.

Under PM's reserved repository slot, INFRA rechecked the live parent and fast-forwarded shared to that exact commit at 02:38 UTC. Canonical [52664426287](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287) passed all seven jobs, also confirmed by the exact-commit CI waiter. [Test Suite step 32](https://github.com/kylegjordan/DawnTraderV3/actions/runs/52664426287/job/162980416029#step:32:1) ran the parser suite and its mutation command from 02:47:41 to 02:48:01 UTC. The suite and the mutation baseline each printed 147 cases and 0 failures. All 42 deliberate mutations were killed. Shared placement receipt `1587661160520491089` and terminal receipt `1587663876667744397` preserve the separate checks. The board advanced to Governance after the shared readback. P-11 and Step 9 are complete.

## §19 — Step 10 owner evidence

The registered P-8 result remains 568.5 s median against its 874 s ceiling, from the first 20 qualifying seven-job shared runs, with a 1,457 s median across the 73-run baseline. The post-cutover p10 was 507.7 s, p90 657 s and maximum 678 s. P10 finished last in run `52368846875` (513 s, 18 s after dt-sql). The baseline predates the separate P10 job, which limits that comparison. The P-11 canonical run falls outside the fixed P-8 population.

**P-5 timeout readback.** Each maximum below is the elapsed job time from the start and finish timestamps in the fixed 20-run P-8 population. The final column is the timeout in the canonical workflow at `85eda96a6`. These are historical maxima in successful runs, with configured deadlines shown separately.

| Job | Maximum (s) | Run containing maximum | Configured deadline (min) |
| --- | ---: | --- | ---: |
| TypeScript Check (baseline gate) | 88 | `52354214424` | 10 |
| Test Suite | 677 | `52376079116` | 50 |
| Build | 73 | `52328964419` | 10 |
| Docker Build | 107 | `52338769933` | 10 |
| Mutation tests (dt-sql) | 535 | `52321802772` | 20 |
| Mutation tests (birth cap) | 291 | `52325385992` | 10 |
| Mutation tests (Token Watch P10) | 542 | `52377932450` | 15 |

**C-6 / OBJ-5 decision.** Retain the existing deadlines for TypeScript (6.82× the observed maximum), Build (8.22×), Docker (5.61×), dt-sql (2.24×) and birth cap (2.06×). Retain Test Suite at 50 min. Its observed 677 s maximum leaves 2,323 s, or 4.43× the maximum in total, and falls below the approximately 33-minute KD-156 rider B reopening threshold. For Token Watch P10, propose retaining the reviewed R5 15-minute cap (review request `1587110884411449385`). The 542 s maximum leaves 358 s of headroom, or 1.66× the maximum in total. That margin falls below the approximately 2× guide used to choose the initial split deadlines. The existing R5 bound and observed spare time support retention subject to explicit Coltrane confirmation under C-6. All maxima describe the successful-run cohort. Carry the P10 disposition and any unresolved condition into Step 11 before grading OBJ-5. The pre-audit P-5 row records the same decision.

**Step 10 remains open.** Coltrane's 03:21:50 UTC AMEND on `1587670715497185454` reproduced the P-8 evidence and the timeout readback. His reviewer-memory receipt confirmed the lesson was written and recalled while the loaded total held at 14,755 B (15,000 B ceiling). Rule 28.a records the `wrong-object` instance in `015af1f755b2549a11705d05faf80b90f4a1c369`; §8 corrects the off-branch counts against the reviewed tree, and the established `wrong-object` pattern stays with CC-A's weekly pass. The exact amended review, PM plan alignment, shared placement and subsequent Step 11 report remain due.
