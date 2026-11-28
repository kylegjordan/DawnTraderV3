# B-LANGSTON-TWO-WORKERS — CHANGE LIST (Step 4)

**Step-4 dispatch header**
- **(i) Declared change-class:** `architecture` (scope header; the B-LANGSTON-RELIEF precedent — it removes the SIM `:2975` MUST and changes how every review is scheduled).
- **(ii) That class's doc set:** scope `Scope Files/B_LANGSTON_TWO_WORKERS_SCOPE.md` r2 **present** (Step 1 APPROVED, seven conditions folded) · pre-audit `Scope Files/B_LANGSTON_TWO_WORKERS_PRE_AUDIT.md` r2a **present** (Step 2 PROCEED, AM-1..AM-4 and two attack rulings folded) · this change list **present** · completion_report **absent**, owed at Step 11 (the batch first sits in its observation window; a declared-`open` row in `GOVERNANCE_EXCEPTIONS.md` is owed at Step 10, C-4) · batch_catalog, phase_history **absent**, owed at Step 10 · SYSTEM_IMPACT_MAP **owed at Step 10** (`:2975`, `:3021`, the task log, the flags) · SYSTEM_MANUAL **judged N/A** — comms only, no strategy, regime, filter, signal pipeline or math; recorded as an `na-skip` row for Langston to confirm at Step 11, the B-LANGSTON-RELIEF precedent.
- **(iii) Step 2:** `Scope Files/B_LANGSTON_TWO_WORKERS_PRE_AUDIT.md` r2a at `1e29bdb38`.
- **Pre-registration:** `Scope Files/B_LANGSTON_TWO_WORKERS_PRE_REGISTRATION.md`, committed at `661e15289` **before any baseline measure was read** (only daily arrival counts, the selection variable, and the pack's 11-05 figure had been read; it says so).
- **Graded ref:** `82c03b2c3`. **CI:** run `42166547375` at `6e0e98c4a` (a descendant: `git diff 82c03b2c3 6e0e98c4a -- comms-infra .github` is empty), **4/4 per job success** (TypeScript Check, Test Suite, Build, Docker Build); in its log, `lane tests: 27 passed, 0 failed`, `9/9 caught`, `langston_queue tests: 102 passed`. (The runs at `82c03b2c3` and `79236ec56` were cancelled by later pushes.) Issue `#1248`.

## The commits
| commit | what |
|---|---|
| `1564186dd` | (1/4) `langston_queue.py`: `lane_key`, `LaneTaskQueue`; lane tests + mutation runner; CI step |
| `20c76ff49` | (2/4) the bridge: two workers by lane, shared breaker/cap, every queue RMW through `locked_update`, self-advance pick-and-mark, per-invoke scratch, flags, task log; hand-run suite + mutation runner |
| `d9bb6be23` | (3/4) `langston-memory-write`: `--retry-part` merge, the explained refusal, the ledger-append absorb; allowlist; suite + mutation runner |
| `661e15289`, `82c03b2c3` | (4/4) `langston-bridge-flag`, `langston-concurrency-smoke`, two manifest rows, the pre-registration; executable bits |
| `1c6cb9f4d` | **not this batch:** B-LANGSTON-MEMORY-WRITE-FENCE's `test_memory_trim.py`, broken since that batch's `2a336946a`, found here and repaired there |

## Part 1 — the bridge and the queue (P1, P2, P3, P5, P8 instrument)

**P1, the lane key** (`langston_queue.py`, new):
```python
def lane_key(task, alert_key=None):
    if task.get("escalated") or task.get("is_alert"):
        k = alert_key(task.get("content") or "") if alert_key else None
        if k is not None:
            return "alert:" + repr(tuple(k))            # (template, symbol) - AM-3
        return "alert-id:" + str(task.get("message_id"))
    ids = batch_ids_in_opening(task.get("content") or "")   # first non-quote line; exact token, case-folded, _ -> -
    if len(ids) == 1:
        return "batch:" + next(iter(ids))
    return SHARED_LANE                                    # none, or two or more: fail CLOSED (C-6)
```
`LaneTaskQueue.take(worker, timeout, may_take)` returns the highest-priority, then oldest, task whose lane is not running and holds the lane; `release(task)` frees it and wakes every waiter (`notify_all`). `may_take(worker)` is the flags hook, checked under the queue lock before every take.

**P1/P2, the worker** (`discord-langston-bridge.py`):
```python
# BEFORE                                            # AFTER
worker = threading.Thread(target=task_worker,       for _name in WORKER_NAMES:          # ("task-worker-1", "task-worker-2")
    args=(task_q, state), name="task-worker")           threading.Thread(target=task_worker, args=(task_q, state), name=_name).start()
task = task_q.get(timeout=HEARTBEAT)                task = task_q.take(me, HEARTBEAT, may_take=_may_take)
breaker = {"bot_turns": 0}   # per worker           process_task(task, state, BREAKER, task_q)    # ONE breaker, under _SHARED
task_q.task_done()                                  task_q.release(task); task_q.task_done(); record_task(task, me, started, time.time())
```
**P2, the queue file — every read-modify-write is now one `lq.locked_update`** (A3). The six bridge sites are gone (`lq.load_queue`/`lq.save_queue`: 0 remaining calls in the bridge). The post-reply block shows the shape — all mutation inside the lock, channel posts after it:
```python
def _settle(items):
    ...apply the marker / park an unmarked self-advance / OBJ-A auto-settle...   # appends to `notices`, posts nothing
    for it in items:                               # A4: this invoke is over, so its item is no longer in flight
        if advanced_id and it.get("id") == advanced_id: it.pop("advance_in_flight_ts", None)
    if SELF_ADVANCE_ENABLED and not task.get("is_alert") and task_q is not None:
        nxt_task, more = _self_advance_pick(items, channel_id, task)   # picks among NOT-in-flight items, then marks it
        notices.extend(more); return nxt_task
next_task = lq.locked_update(QUEUE_FILE, _settle)
for note in notices: dc.rest_send(...)
if next_task is not None: task_q.put(next_task)
```
`_self_advance_pick` marks `advance_in_flight_ts` (skipped by the other worker for 2× the 900-s ceiling), and takes `_cap` under `_SHARED`. `_resurface_stale_blocked` runs at most once a minute (stamp under `_SHARED`), its read-mark-save in one `locked_update`. The rotation backstop is **kept** until P6 (D-2); its `state` write is now under `_SHARED`.
**P3:** `make_scratch_dir` → `/home/langston/scratch/inv-<msg>-<worker>/` (0700), passed as `TMPDIR`, and the prompt gains *"run `cd <dir>` first and do all your work in it. Do NOT write into /home/langston/scratch itself"*. `sweep_scratch` removes only `scratch/inv-*` directories older than 7 days, at most daily.
**P5:** `_may_take`: drain flag ⇒ nobody takes; one-worker flag ⇒ only `task-worker-1`; an unreadable flag counts as SET.
**P8:** `record_task` → `/var/log/langston-tasks.jsonl` (ids, times, worker, lane, class, kind, outcome, reply length; no content). Outcomes are set at each exit of `process_task`.

**Tests, Part 1:**
- `test_langston_lanes.py` **27/0** and `mutate_langston_lanes.py` **9/9 caught** — on Linux (Helsinki, `/root/tw-build`), and in CI from this ref.
- `test_bridge_two_workers.py` — **hand-run gate** (the bridge loads tokens at import; the same form as `test_bridge_clean_stop.py`), Helsinki, bridge venv, as root, at the ref's content: **ALL PASS, 8 sections**: two markers applied at once both survive; two simultaneous self-advances pick two different items and a third picks nothing; ONE breaker (6 automated turns vs a limit of 3: exactly 3 invoked, one notice) both through `process_task` and through two real workers; two scratch dirs, 0700, named in the prompt; the sweep removes an old `inv-*` and leaves an old non-`inv-*` directory and a fixed-name file; the flags; two real workers overlap different batches and serialise one batch, all three tasks logged with lane and outcome.
- `mutate_bridge_two_workers.py` **8/8 caught**: an unlocked queue RMW, no in-flight mark, a per-worker breaker, a copied breaker count, no scratch dir, a sweep over `*`, the one-worker flag ignored, a lane never released (caught as a hang).
- `langston_queue_test.py` 102/0 unchanged.

## Part 2 — memory-write recovery (P4) and the tools

**P4, a stale whole-part write** (`langston-memory-write`, in the part CAS):
```python
# BEFORE: raise Refused(4, "REFUSED: --expect-sha does not match the part it names ...")
# AFTER:
base = archived_version(expect)                          # the version the caller read, re-hashed from .memory-archive/
landed = unified(base, part_old, ...)                    # what the intervening write changed
if not opts.get("--retry-part") or append:
    raise Refused(4, "... Another write landed after you read it; what it changed:\n%s\nRe-run the SAME command "
                     "with --retry-part added: it keeps both changes when they touch different lines." % ...)
merged, conflict = merge3(base, content, part_old)       # pure three-way merge of whole lines
if conflict: raise Refused(4, "... touch the same lines (%s). Nothing was written ...")
sys.stderr.write("--retry-part: absorbed an intervening write ... What it changed:\n%s\n")
content = merged                                          # then the normal write, under the same held lock
```
**AM-1/AM-2, a stale `--ledger-append`:** under the held lock, if the version read (from the archive) is an exact byte PREFIX of LEDGER.md now — nothing but appends landed — the append proceeds and stderr names what arrived; otherwise it refuses as before. One re-read, no loop.
**Allowlist:** `--retry-part` is admitted on the whole-part shape only.

**Tests, Part 2** (Helsinki, as root, throwaway homes):
- `test_memory_retry.py` **ALL PASS (30)**: merge3 cases (different lines kept, same line conflicts, same insertion point conflicts, append + prepend kept); the allowlist and `parse_args` refusals; a stale part write refused, showing writer A's line, naming `--retry-part`, writing nothing; with `--retry-part` both changes land and stderr says so; a same-line stale write refused even with `--retry-part`, writing nothing; a stale ledger append absorbed with both entries in order and writer A's entry named; a stale append after an in-place edit refused, writing nothing.
- `mutate_memory_retry.py` **5/5 caught**.
- `test_ledger_split.py` and `test_memory_fence.py` **ALL PASS** on this writer; `test_memory_trim.py` **62/0** (after the fence batch's repair, `1c6cb9f4d`).
- **`langston-bridge-flag`** (root only; `status`, `{drain|one-worker} on|off --by <actor>`, every change logged) and **`langston-concurrency-smoke`** (two trivial invokes at once; token from the env file inside `sh -c`, prompt on stdin, model read from the installed bridge, stderr searched for "already in use"): syntax-checked on Helsinki; the smoke test itself runs at Step 6 (P6), not before.

## Install plan (Step 6, after Step 4 and CI) — order matters
1. `live-vs-sha.py <last installed sha> bridges` shows no box edit; then `deploy.sh --sha <graded> --only bridges` from its blob (the bridge restart is separate).
2. `langston-bridge-flag one-worker on --by cc-infra` **before** the restart, so the new code starts with one worker (the baseline runs on identical code, P7).
3. Pre-create `/var/log/langston-tasks.jsonl` root:langston 0660.
4. Install the memory writer and allowlist at the graded sha the way the fence batch installed them (blob-verified), then **`run_memory_suites.sh` from the installed sha's blobs in a root-owned throwaway dir — all five PASS lines pasted into the completion report** (Langston part 2 A-1: running one of five rebuilds the hole C-3 closed).
5. `langston-bridge-restart` (writes the recovery floor; recovery re-feeds anything interrupted).
6. Langston's memory, through `langston-memory-write`, in one write, net ≤ 0: the 3,166-B delivery-board section is **SHORTENED, not removed** — his `Review` duty stays named (the board is live; KD-35 retired the phone status board, not this one — Langston, Step 4 part 2); the recipe line gains *"on a stale-sha refusal re-run with `--retry-part`"*. His harness memory index lines 34 and 78 point at the per-review scratch dir instead of `/tmp` / the shared root. `langston-size-watch --status` `measured_total` vs `ceiling_bytes` quoted after (AM-4).
7. **P6 smoke test** (`langston-concurrency-smoke`): both invokes return, overlap, stderr kept. Any refusal stops the batch. On pass, the rotation backstop's deletion is committed (D-2, rule 18) and goes through its own short review.
8. Baseline per the pre-registration; switch-on = `langston-bridge-flag one-worker off --by cc-infra`, and the three readers are minted then.

## What I want attacked
1. **Part 1:** the lock order (`locked_update`'s file lock is taken before `_SHARED` inside `_self_advance_pick`; `_SHARED` is never held when the file lock is taken) — is there any path that inverts it?
2. **Part 2:** `merge3`'s overlap rule (a change touching the base line just after another change's range is NOT a conflict). Too permissive for prose?

**Tier-2 attested commit, stated as the guard requires:** `82c03b2c3` (mode bits only) was committed with `CC_COMMIT_ATTESTED=1` under **Tier 2**, after reading `git diff --cached --name-only` = exactly my two paths. A path-limited commit cannot record a mode-only change on this Windows clone, where `core.filemode` is false.

## Step 4 — Coltrane's concurrency pass (2026-11-06 ~05:20Z): (1)-(3) PROCEED, (4) CHANGES, fixed
- **(1) lanes PROCEED** (he re-ran 27/0 and 9/9 at the ref) · **(2) shared state PROCEED** (no lock inversion across all seven `_SHARED` sites; only `_self_advance_pick` takes `_SHARED` under the file lock) · **(3) memory recovery PROCEED** (he probed all 64 single-line replacement pairs through `merge3`: distinct lines merged, same lines conflicted; adjacent-line widening not required).
- **(4) CHANGES, accepted:** `_may_take` said an unreadable flag counts as set, but `os.path.exists` turns a stat failure (EACCES) into False, so the `except OSError` never ran — an unstat-able drain flag admitted both workers. He showed it with a positive control (parent mode 000).
- **Fix:** `_flag_set(path)` — `os.lstat`; `FileNotFoundError` = clear; any other `OSError` = SET; used by `_may_take` and the startup log line. `langston-bridge-flag` uses the same rule (`is_set`), so its status can never show an unknown flag as off. **Test:** a section-6 case injects `PermissionError` on the flag paths (root cannot make EACCES on itself) and asserts neither worker may take. **Mutation:** `_flag_set` → `os.path.exists` is caught; the runner is now **9/9**. Suite ALL PASS (Helsinki, bridge venv, root).

## Step 4 part 1 — Langston PROCEED (msg `1568135957126058046`), two amendments and a nit, folded
- He re-derived: the files are byte-identical at `82c03b2c3` and `1fbb1a446`; CI applies (the 4 commits to `6e0e98c4a` are docs only); **no lock inversion** (three locks, every nesting edge is file-lock → `_SHARED`; `_self_advance_pick` no longer takes `task_q`, so the old file-lock → queue edge is gone; no `mutate` re-enters `locked_update`); the suites **27/0, 9/9, ALL PASS, 8/8**, run by him as `langston` with the bridge venv.
- **Amendment 1** (an unreadable flag read as clear): the same defect as Coltrane's (4), already fixed at `dd6238954`.
- **Amendment 2:** the voice-transcription-failure return now records `_outcome = "voice_failed"`; the pre-registration gains it as **A-1** (written before any baseline figure).
- **Nit:** `task_q.put(next_task)` now runs BEFORE the channel posts, so a failed post cannot strand an in-flight mark.
- **Docstring:** `test_bridge_two_workers.py` runs as root OR as `langston` (his correction) — re-derivable at Step 8.
- **His measurement, recorded in the pre-registration as A-1:** 46.4 % of 347 arrivals key to the shared lane; 190 of 283 close-together arrivals could overlap. A wait miss is read against the shared-lane share.
- **Carried to Step 10:** the tier ledger carries `SPRINT_TO_LIVE_PLAN.md` (row 4a) as a REQUIRED row; the declared-`open` `GOVERNANCE_EXCEPTIONS` row lands at Step 6, when the batch enters observation, not at close.
- **Coltrane re-check of (4): PROCEED at `dd6238954`** (~05:40Z): `_flag_set` fails closed for every `OSError` except positive absence; both `_may_take` checks and the startup read use it; the operator tool applies the same rule to `status` and its before-state. **Coltrane's concurrency pass is complete: (1)-(4) PROCEED.**

## Step 4 part 2 — Langston CHANGES (msg `1568138037605433347`), three items, folded
- He graded at the stamp `dd6238954`; everything in part 2 is byte-identical there except `langston-bridge-flag` (Coltrane's fix) — and `1c6cb9f4d` is only on the branch from head, not at `82c03b2c3`. **Naming the head now: the re-review ref is below.**
- **The overlap rule stays** (he tested the adjacency table: adjacent replaces, delete-then-replace, replace-then-insert both orders, double delete, the STATE-close-plus-new-section case all return the right union; `<=` would refuse correct merges).
- **C-1, fixed:** a merge that keeps two changes can still break the part's batch-section order (a `keep:` line landing below `STATE: closed` makes the daily trim refuse). The merge now runs `trim_plan` on the version read and on the merge, under the held lock: if the first parses and the second does not, it refuses and names the section structure (`_trim_reads`).
- **C-2, fixed:** the boundary is now tested and mutated — two adjacent-line cases asserting the union, a section-3b case (writer A closes a section, writer B appends at EOF, `--retry-part` refuses with "section structure" and writes nothing), and two new mutations (`<` → `<=`, the structure check skipped). **Mutation runner 7/7.**
- **C-3, fixed:** `comms-infra/langston-memory/bin/run_memory_suites.sh` runs all five root-only suites together, one line each, judged by exit code: **PASS test_ledger_split · PASS test_memory_fence · PASS test_memory_trim · PASS test_memory_retry · PASS mutate_memory_retry 7/7** (Helsinki, root, 05:42Z).
- **The board:** ~~retired by KD-35~~ — **wrong object, corrected by Langston at the re-review:** KD-35 retired the phone status board; the GitHub Projects delivery board is live. The card was created (`PVTI_lAHODmulEM4BfQP4zhGevKQ`: Owner Infra Claude, Type Batch, Issue #1248, Status Implementation, read back through GraphQL). Install step 6 shortens his board section and keeps his `Review` duty.

## Step 4 part 2 re-review — Langston PROCEED (msg `1568140829212803113`); Step 4 CLOSED
- **C-1 and C-2 DISCHARGED, re-derived by him** (the gate at `langston-memory-write:2287` is inside the held lock; his rebuilt 3b fixture fires it; both adjacent cases return the union; each of the six mutation anchors occurs exactly once at the ref, so 7/7 is about this file). He notes the gate is broader than claimed: a merge producing a closed section with no `superseded-by` is caught too.
- **C-3: the artifact is discharged; the RUN stays RULED ON REPORTED FACT** — so **A-1:** install step 4 runs `run_memory_suites.sh`, not one suite (folded above).
- **Install step 6 corrected** (the board is live, above).
- **Step 4 is complete:** Langston part 1 PROCEED, part 2 PROCEED; Coltrane (1)-(4) PROCEED.

## Folded from the fence batch's Step 8 (Langston, 2026-11-06)
- **`--help`** (carry 4): `langston-memory-write --help` (sole argument) prints the tool's MODES and EXIT text and exits 0, before `run()` and its client branch — touching no file, lock or spool; MODES now describes `--retry-part`. Tested in `test_memory_retry.py` section 2.
- **`run_memory_suites.sh`** (carry 3) now runs `mutate_memory_fence.py` too: **six PASS lines** on Helsinki 06:18Z (ledger split, fence, fence mutations 14/14, trim, retry, retry mutations 7/7).

## Step 5 — CI
- `42178305136` at `f6ea3f3d3`, 4/4 per job (TypeScript Check, Test Suite, Build, Docker Build). It contains every reviewed two-workers change; the commits after `58e46376a` touching `comms-infra/` are the fence batch's carries (`38cc23ebc`) and records.

## Step 6 — install, part 1 (2026-11-06 ~07:10-07:20Z), no restart yet
1. `live-vs-sha.py f38220b83 bridges`: ROWS=15 DIFFER=0 — no box edit since the last install.
   `deploy.sh` brought from blob `58ff0e77…` (hash-object equal on the box), `--sha f6ea3f3d3099bd6e389252b7ca1683e650c94637 --only bridges`: 17 files installed, every one equal to its re-hashed blob (new: `langston-bridge-flag`, `langston-concurrency-smoke`). Neither bridge restarted. `discord-cc-bridge.py`, `discord_common.py`, `address_list.py` are unchanged since `f38220b83` (empty `git diff --stat`), so the CC bridge needs no restart.
2. `langston-bridge-flag one-worker on --by cc-infra` → `{"drain": false, "one-worker": true}`, before any restart.
3. `/var/log/langston-tasks.jsonl` created root:langston 0660, empty.
4. Writer and allowlist from the mirror's blobs, each re-hashed before install: `langston-memory-write` blob `e375c70e…` root:langston 0750 (188,984 B), `langston_memory_allowlist.py` blob `8127f1b3…` root:root 0644 (6,608 B); `git hash-object` of the installed files equals both blobs. **`run_memory_suites.sh` from the 24 blobs of `comms-infra/langston-memory/bin/` at `f6ea3f3d3`, in a root-owned 0700 dir, re-hashed: six PASS lines** — `test_ledger_split.py ALL PASS` · `test_memory_fence.py ALL PASS` · `mutate_memory_fence.py 14 of 14 mutations caught` · `test_memory_trim.py ALL PASS` · `test_memory_retry.py ALL PASS` · `mutate_memory_retry.py 7/7 caught`; rc 0.
- **Held:** the restart (step 5) waits for a window with no Langston review in flight; steps 6-8 follow it.

## Step 6 part 2 — the P6 smoke test PASS, and the rotation backstop deleted (D-2), for a short review
- **P6 (install step 7), 2026-11-06 07:24:58Z:** `langston-concurrency-smoke` — model `claude-opus-5[1m]` read from the installed bridge; both invokes rc 0, both answered "ok", overlapped (a 07:24:58.545→07:25:04.939, b 07:24:58.545→07:25:04.726), stderr 0 bytes each, `already_in_use` false for both; `pass: true`. Evidence `/root/langston-smoke-20261106T072458Z`.
- **D-2 deletion (rule 18):** the "already in use" UUID-rotation branch in `invoke_claude()` and its `state`/`_retry_count`/`_noted` parameters; the one caller and the test fake updated. The review-ref note is now added unconditionally (it was guarded only so the retry would not add it twice). State-write census: the branch wrote `state["session_id"]`, whose only other reader is the startup log line. Suites on Helsinki, bridge venv, from the working tree: lanes 27/0 · two-workers ALL PASS · `mutate_langston_lanes` 9/9 · `mutate_bridge_two_workers` 9/9 · `test_bridge_clean_stop` 0 failures. `DELETED_COMPONENTS_LOG` entry + archive copy.
- **The restart is held until ~13:56Z.** `langston-bridge-restart --dry-run` (07:24Z): floor 2026-11-05T11:14:03Z, because two of my own 11-05 dispatches never got a delivered reply (`1567859541456986184`, storage amendment 1 Step 4; `1567879226038816789`, wake Step 4 — both timed out, both later reviewed and closed). Recovery would re-feed them, and a re-fed stale review could re-act on closed work (e.g. set a closed card's `Review`). Once both are over the bridge's 24 h limit, `--accept-clamp` restarts and names exactly those two as what it gives up. The restart then installs this deletion too (deploy at the reviewed sha first).

## Step 6 part 2 r2 — Langston CHANGES on the deletion (msg `1568167450158178386`), folded
- **C-1:** the `state` parameter of `process_task()` and `task_worker()` removed — one dict, loaded once and handed to both workers, with no reader and no lock. `:919` and the worker start (`args=(task_q,)`) updated; the test (`test_bridge_two_workers.py` ×4 thread calls), the mutation runner's anchor, `langston_bridge_recovery_probe.py` and `langston_alert_lane_probe.py` (its unused `STATE13` dropped, its `invoke_claude` stub no longer takes `state`) updated.
- **C-2:** the `retry=` field dropped from the `invoking claude` log line (nothing parses it; a constant 0 would make A6's "0 rotations" true by construction).
- **C-3:** the log entry cites the surviving reader by text, `:1443`.
- **His attack, disposed:** the state file's removal is **P2b** on this batch, after the switch-on, not in this restart. `telegram-reference/langston-bridge.py:377` still holds the same branch — reference copy of a decommissioned system, noted in the log.
- **Carried, no ruling:** after the deletion an "already in use" exit is a bridge error, suppressed to a mirror-only row in `#general`, and nothing pages on a bridge error — the silence shape `B-AGENT-INVOKE-FAILURE-NOTICE` (`#1198`) already carries for the `:658` branch. No future silence may be cited as proof the path reports correctly.
- **Suites after C-1/C-2 (Helsinki, root, bridge venv):** lanes 27/0 · two-workers ALL PASS · both mutation runners 9/9 · clean-stop 0 · `langston_bridge_recovery_probe` 0 failures.
- **Found while re-running the probes — both probes were never updated for #1248, fixed here:** they built the old `TaskPriorityQueue` (no `take`), so the real `task_worker` errored on every pass; and they read the LIVE drain/one-worker flags, scratch root and task log. Now `LaneTaskQueue(alert_key=b.al.alert_key)`, and every live path (`DRAIN_FLAG`, `ONE_WORKER_FLAG`, `SCRATCH_ROOT`, `TASK_LOG`, and in the alert-lane probe `LOG_FILE`, which it never redirected) points into the probe's temp dir; the recovery probe's live-file check now covers `TASK_LOG`. Re-run: live bridge log +0 lines, scratch root +0 dirs, task log 0 bytes.
- **`langston_alert_lane_probe`: 8 failures, identical by name at the pre-batch code** (`f38220b83`, run the same way): all are the lane's live-row read over `ssh staging`, which root cannot resolve (only `/home/langston/.ssh/config` has the `staging` alias). The bridge runs as `langston` and logged 0 `live-row read exit` across 51 lane batches since 2026-11-05. Environmental, not this change; the probe reaching out to staging at all is a pre-existing probe defect, recorded, not fixed here.
- ⚠️ **MY PROBE RUNS POLLUTED THE LIVE BRIDGE LOG** (`/var/log/discord-langston-bridge.log`) — the population trap Langston named on 2026-10-17. Not edited (no deletion of log data). **Window A 2026-11-06 07:40:37Z–07:53:34Z: 638 lines, of which 14 are the real bridge's (equal to its journal for that window) and 624 probe output; window B 07:56:2xZ: ~64 probe lines, 1 real.** Probe lines carry fake msg ids (5001-5013, 9001-9004), `Thread-N (task_worker)`, `namespace(id=…)`, `alert lane:`/`alert spool:` lines and "model crashed". Any read of that log over those windows must use the journal instead. Two empty root-owned `inv-*-MainThread` dirs the recovery probe left in his scratch root were removed (empty, `rmdir`).

## Step 6 part 3 — the restart and his memory (2026-11-06 13:57-14:10Z)
- **Bridges at the reviewed `06e2e8079`** (Langston's CHANGES-1 PROCEED): `live-vs-sha.py f6ea3f3d3 bridges` ROWS=17 DIFFER=0; `deploy.sh` from its blob, `--only bridges`, all 17 files equal their re-hashed blobs; `git diff 06e2e8079 <head> -- comms-infra/discord/` empty.
- **`langston-bridge-restart --accept-clamp`, rc 0:** waited for the reply to `1568262622833418323` (posted 14:05:29), restarted **14:05:30Z**; it gave up exactly the two stale 11-05 dispatches (`1567859541456986184`, `1567879226038816789`, both later re-dispatched and answered). Recovery re-read the channel since 2026-11-05T14:06:30Z: 1,225 messages through the handler, 217 skipped as started-and-answered, **0 enqueued**. Startup: `task workers started: task-worker-1, task-worker-2`, one-worker flag **SET**; both workers alive, queue 0. The bridge's own log line no longer carries `retry=` (C-2).
- **His memory, one write through the tool** (part `8bb1bf86` → `2dd7d255`): the delivery-board section shortened, **his `Review` duty kept** (token, mutation, the paging/`totalCount` rule, the status-only boundary); the recipe line gains *"re-run the same write with `--retry-part` (merges whole-line changes, refuses an overlap)"* on exit 4; the RR-FLOOR pointer drops "and card position" (Langston's 11-06 finding). **Harness index** (`/home/langston/.claude/projects/-home-langston/memory/MEMORY.md`, edited as `langston`, owner and mode kept): lines 34 and 78 now name the per-review scratch dir, not `/tmp` / the shared root. **Loaded set 143,478 → 142,325 B** (net −1,153; ceiling 143,856; `langston-size-watch --status`).
- **Observation entered:** baseline = the first 3 qualifying days after 14:05:30Z on one worker (14-day fallback, pre-registration §3). The task log `/var/log/langston-tasks.jsonl` is still empty at 14:07Z (no task since the restart) — its first rows, and the positive control (log median wait vs the journal's `handling msg`, ≥20 tasks within 1 min), are checked once tasks accrue (scheduled alert below). Declared-open row filed in `GOVERNANCE_EXCEPTIONS.md`.

## Step 7 — first baseline check (alert `f3a9abd2-681e-4c39-8541-b6de34b91d09`, read 2026-11-07 ~15:13Z, Infra Claude)
Read-only on Helsinki; instruments named so each figure is re-derivable.
1. **Rows.** `/var/log/langston-tasks.jsonl`: 161 lines since the 11-06 14:05:30Z install, every pre-registered field present (message_id, posted, started, ended, worker, lane, class, kind, outcome, reply_len). All on `task-worker-1` (one-worker flag holds). By posted day and kind: 11-06 text 62 / escalated 20; 11-07 text 70 reply + 2 timeout / escalated 5. **2 rows have `posted: null`, both `kind: self_advance`** (one reply, one timeout) — no Discord message behind them, so no post time; they are outside the text population and are counted, not dropped.
2. **Positive control — PASS on the mechanics, bar ≥20 tasks within 1 min.** Each text task's log wait (started − posted) against the journal's `handling msg` time for the same message id (`journalctl -u discord-langston-bridge.service --since "2026-11-06 14:00" -o cat`, 161 lines): **134 of 134 matched, max |difference| 1.0 s, 0 with no journal line** (11-06: 62, 11-07: 72). ⚠️ The pre-registration wants the control ON A QUALIFYING DAY, and no day has qualified yet (3) — so it is repeated on the first qualifying day before any baseline figure counts.
3. **Qualifying days so far: ZERO.** `kind == "langston_inbound"` rows per UTC day in `/var/log/cc-discord-inbox.jsonl` (alerts are a separate kind, excluded). Counting control: 11-05 reads **201**, the pre-registration's own figure. **11-06: 188 over the day, but 62 after the install** (14:07:58Z → 23:36:58Z; equal to the 62 text tasks logged) — under 80, and a partial day. **11-07: 75 at 15:13Z**, so it very likely qualifies by midnight. **The 14-day fallback date is 2026-11-20 14:05:30Z.**
Wait figures were printed by the control and are NOT read as a baseline here (11-06 post-install median 9.2 min, 11-07 so far 0.0 min, neither a qualifying day). Next read: after 11-09 closes (three possible qualifying days 11-07..11-09) — the follow-up alert below.

## Step 7 — qualifying-day follow-up (alert `7ae5446f-e6f3-4a1b-a018-08a02dc97553`, read 2026-11-10 ~11:05Z, INFRA Codex)
Read-only on Helsinki; Langston remained inactive/disabled and no flag or file was changed.
1. **Day selection over the complete inbox log.** `/var/log/cc-discord-inbox.jsonl` held 37,166 JSON rows, with 0 malformed rows and 0 `langston_inbound` rows missing a timestamp. The counting control reproduces 2026-11-05 = **201**. Candidate-day `langston_inbound` rows: **11-07 = 159** (158 distinct message ids), **11-08 = 37** (35 distinct), **11-09 = 1** (1 distinct). The threshold is 80, so only 11-07 qualifies; counting distinct ids instead of rows does not change the verdict. The replayed `adv-*` ids account for the duplicate rows.
2. **Positive control on the qualifying day — PASS.** For all **161 of 161** text-task rows posted on 11-07, `/var/log/langston-tasks.jsonl` had a matching `journalctl -u discord-langston-bridge.service -o short-unix` `handling msg <id>` time; 0 were missing, 161/161 were within 60 seconds, and the maximum absolute difference was **0.057 s**. The task-log median wait was **6.2887 min** and the journal-derived median was **6.2887 min** (median difference 0.0005 s). All 161 tasks ran on `task-worker-1`.
3. **Decision: the three-day baseline gate is NOT met.** One of three candidate days qualifies, so there is no switch-on at this read. Scheduled alert `dab9c4e7-52ef-4932-bf70-1dcbab7c3ce2` for the 14-day fallback at `2026-11-20T14:05:30Z`. It requires the direction-only fallback baseline, then a fresh `crew-switch status`: if Langston is inactive/disabled, activation is parked and handed to Infra Claude at the next Claude-mode handover; the second worker is never enabled while Langston is off. The three after-window readers are minted only at an actual switch-on.
4. **Bound on the count.** The inbox file cannot prove that an upstream write never went missing or carried a wrong source timestamp. Reversing the qualification result would require at least 43 unrecorded 11-08 arrivals and 79 unrecorded 11-09 arrivals; the journal control proves task start timing, not inbox-capture completeness.

`REVIEWER: full inbox + task log + service journal · independently re-count the three candidate days and reproduce the qualifying-day timestamp control · HIT — only 11-07 qualifies; 161/161 control matches · re-derived yes`

## Step 7 — the 14-day read (alert `dab9c4e7-52ef-4932-bf70-1dcbab7c3ce2`, read 2026-11-20 ~18:25Z, Infra Claude)
Read-only on Helsinki; no flag or file changed.
1. **PREVIOUSLY STATED (11-10 read): the three-day gate is NOT met and the 14-day fallback applies. NOW: the gate WAS met, on 2026-11-14. REASON: the 11-10 read could see only 11-07..11-09; three more days qualified after it and nothing re-read until this alert.** Day selection over the whole inbox log (`/var/log/cc-discord-inbox.jsonl`, 41,401 rows, 0 malformed, 0 `langston_inbound` rows without a time; counting control 11-05 = **201**). `langston_inbound` per UTC day in the window 11-06 14:05:30Z → 11-20 14:05:30Z, threshold 80: 11-06 is a partial install day (62 after install, excluded as at the 11-07 read) · **11-07 159 · 11-13 82 · 11-14 108 · 11-16 107** qualify · 11-08 37, 11-09 1, 11-15 65, 11-19 4, 11-20 64 do not (11-10..11-12, 11-17, 11-18: none). Distinct message ids equal rows on every qualifying day except 11-07 (158, the replayed `adv-*` ids). **The baseline is therefore the primary one — the first 3 qualifying days, 11-07, 11-13, 11-14 — not the fallback.** The fallback alert fired on a premise that had already lapsed.
2. **Positive control on the new days — PASS.** Each text task's start against the journal's `handling msg` time (`journalctl -u discord-langston-bridge.service -o short-unix`): **11-13 82/82 matched, all within 60 s, max 0.084 s · 11-14 108/108, max 0.058 s** (11-07: 161/161, max 0.057 s, at the 11-10 read).
3. **Wait baseline (W), text tasks (`kind == "text"`, post → start), one worker:** 11-07 n=161 median **6.29 min** (p90 43.2) · 11-13 n=82 median **8.01 min** (p90 16.7) · 11-14 n=108 median **0.003 min** (p90 10.7). **Pooled 3 days: n=351, median 4.63 min.** ⚠️ That is already under the pre-registered pass mark of 20 min on one worker, so W can pass after switch-on whether or not a second worker helps; the after-window result is a DIRECTION only (§3) and must be read beside lane diversity. Reported, not acted on: 11-16 (the 4th qualifying day, outside the baseline) n=102 median 14.49 min, p90 48.0, shared lane 68.6 %.
4. **Lane diversity per baseline day (§2):** distinct lane keys **25 / 22 / 20**; text tasks in the shared lane **86/161 (53.4 %) · 27/82 (32.9 %) · 42/108 (38.9 %)**; share of the day both workers were busy **0** by construction. Every task row carries `class: 0`, so the class split adds nothing here.
5. **One-worker evidence:** all **796** rows in `/var/log/langston-tasks.jsonl` since install are `task-worker-1`, and **0 of 796** task intervals overlap an earlier one. Outcomes on the baseline days: 345 reply, 6 timeout, 0 bridge errors.
6. **`crew-switch status`, 18:2xZ:** crew mode **CLAUDE** (generation 3), Langston bridge **active/enabled**, Coltrane active/enabled, no open orders. So the alert's "if Langston inactive, park" branch does not apply.
7. **Decision owed:** the pre-registration says the switch-on proceeds once the baseline exists. It is taken to Langston as one gate before the flag is cleared (`langston-bridge-flag one-worker off --by cc-infra`), at a moment with no review in flight; the three readers are minted at that moment (§5).

## Step 7 — switch-on (2026-11-20)

1. **Gate cleared:** Langston PROCEED, msg `1573405021331259394`, with four conditions (progress report §4).
2. **Condition 4 (usage):** PM read weekly usage at 28% (msg `1573406161838018747`), below the KD-106 85% line.
3. **Idle check, then the flip:** `langston-bridge-flag one-worker off --by cc-infra` at **2026-11-20T18:36:29Z**, taken at an idle moment (queue depth 0, nothing running). Status read-back: one-worker OFF, flag file absent.
4. **Readers minted (progress report §6):** day-3 (q5/q6 stops, 11-23 18:36Z), day-7 (W, q1-q3, q5, q6; 11-27 18:36Z), day-21 (q4 descriptive; 12-11 18:36Z). Each body says resolve with evidence, never ack; the day-7 body carries condition 2 verbatim (a non-qualifying day is NOT a W pass).
5. **Deviation, recorded as PREVIOUSLY/NOW in the report:** the pre-registration named `--category observation`; the alert CLI refuses it (`ALERT_CATEGORIES`, `server/services/system-alerts.ts:69-77`). Minted as `verification`. The three refused attempts created no rows (read-back: exactly 3 alerts by title).
6. **Condition 1:** the q1 BEFORE sample is enumerated in progress report §5 (8 ids), labelled NOT RE-READ.
7. **Condition 3 PENDING:** the flip is confirmed only by read-back — a `task-worker-2` row AND a first overlapping interval in `langston-tasks.jsonl`. At 18:37:45Z: 0 rows after the switch-on. Recorded in the report when it lands.

## Step 9 fold (b) — release the dropped task's own hold

Langston's follow-up `1573434443270721617` clears this fold within #1248, after `021d015d4`. Code and tests are in `690bd8b4da2314c34c66c57a2627076b529d9fcc`, with parent `c0be595b485382c87268adbba889feec96a8a690`. This fold covers the task that drops before invoking. The Step 4 header and Step 2 source above still apply.

**MODIFIED** `discord-langston-bridge.py`, worker cleanup guard.

```python
# Before
if task.get("self_advance") or not task.get("_holds"):
    return []

# After
if not task.get("_holds"):
    return []
if task.get("self_advance") and task.get("_outcome") != "dropped_not_ready":
    return []
```

The worker still rejects a self-advance unless the queue item is ready and carries its hold. On rejection, the same worker now runs the existing release under the queue lock. Removal still requires a matching item ID and timestamp. Repository census found one production writer of this drop outcome and one production caller of the cleanup helper. A transient guard failure is covered once cleanup can acquire the lock. Continued lock failure leaves expiry as the fallback. Physical queue-file recovery and retry-cap eligibility on the next pick are outside this test.

**MODIFIED** `test_bridge_two_workers.py`, §11. The existing settled and replacement-holder cases now pair with an injected failure of the first queue lock operation and an actual worker invocation with a stubbed timeout. The tests read the worker's outcome, stub invocation count, queue state, hold value and timeout reason.

**Offline Windows evidence.** Python 3.13 ran the actual worker threads, invocation handling, lane queue and scratch queue file. It used local fixtures for Discord, the model, configuration and file locking. The candidate passed all 61 checks. The POSIX `0700` assertion was deferred to Linux.

**Offline Linux evidence, 2026-11-28.** Helsinki's bridge Python 3.12.3 ran the exact blobs from `690bd8b4d` as an unprivileged account in a private `0700` scratch directory, with native Linux file locking. Discord and model calls were stubbed, and configuration used fixture values. The runner blocked network calls, child commands and file writes outside scratch and confirmed cleanup. The candidate passed **62/62** worker assertions, including `0700` on both invoke directories. Using the same test blob, the original bridge failed only the two own-hold assertions (11a and 11d). Removing the new guard for attempted self-advances failed only the timeout-hold assertion (11e). The successful invocation and replacement-holder controls passed all three runs. Candidate CI is a separate gate.

**Single review gate.** Does the candidate release only the dropped task's own hold while preserving #1248 A4 for a self-advance that actually ran?

REVIEWER: claim-only · which observations distinguish a pre-invoke drop from an attempted review and a replacement holder? · identified the transient guard-operation, retry-cap and post-failure distinctions · re-derived y

### Fold (b) re-review — protect the queue on a failed read

Coltrane's 18:31:09 UTC reply to `1576303499569012879` sent back `bdd6ba0c2933fd0c0f8e17751c3ef21d8f273d9c`. In his isolated run, after the guard dropped a settled item, a denied cleanup read became an empty list and the worker saved it over both fixture rows. One row held a different task. The ordinary readable cases passed his 62 assertions.

The correction at `ab37ebd2975aff264e3177c089cf9d1fca6676e2` gives the drop cleanup a strict read inside the existing locked update. Unreadable or invalid queue contents raise before mutation and save. The same pre-invoke guard now reads under the lock without writing, so a transient error there can also drop the task while preserving both rows and let a later healthy cleanup release its hold. The strict option is used only in this self-advance path, and the existing default behavior and #1248 A4 timeout behavior are preserved.

```python
# After: pre-invoke guard
with lq.queue_lock(QUEUE_FILE):
    for it in lq.load_queue(QUEUE_FILE, strict=True):
        if it.get("id") == iid:
            return it.get("state") == "ready" and it.get(HOLD_KEY) == ts
# After: release only this dropped task's hold
released = lq.locked_update(QUEUE_FILE, lambda items: _release_holds(items, task),
                            strict=bool(task.get("self_advance")))
```

**Linux evidence.** The same isolated runner and native file locks passed **77/77** worker assertions at `ab37ebd29`, including both `0700` scratch directories. The test injected a transient read failure at the pre-invoke guard and separately injected permission denial, invalid JSON and a non-list document after a successful guard read. For each cleanup fault, both fixture rows and their hold values remained byte-for-byte intact, the worker recorded its drop and the model stub recorded no calls. The previous candidate failed the guard recovery check and all three queue-preservation checks. Disabling strictness in cleanup alone failed just the three preservation checks. Removing the attempted-invocation guard alone failed just the timeout-hold check. The private scratch tree was removed after all four variants.

**Single re-review gate.** Do the read-only guard and strict cleanup preserve the queue on read failure while retaining the owner-checked release on a healthy drop and #1248 A4 after invocation?

**Step 4 PASS, 2026-11-28 18:57:27 UTC.** Coltrane approved exact `0b6b035e591484f2c8a56dc963af1919db1f5330` in reply to Discord `1576310189722828854`. The reviewer ran all 77 Linux checks and confirmed that a real permission denial preserved the queue's inode, modification time and bytes. The healthy drop cleared only the matching hold. The replacement hold and attempted-invocation timeout both retained their holds. Disabling strict cleanup failed all three preservation checks. Removing the attempted-invocation guard failed the timeout check. [Exact CI 46176671354](https://github.com/kylegjordan/DawnTraderV3/actions/runs/46176671354) passed TypeScript Check, Test Suite, Build and Docker Build. The approved artifact remains on the review ref. Shared placement and installation require a separate release. Proposal (a), the blind review and both disclosures remain held.
