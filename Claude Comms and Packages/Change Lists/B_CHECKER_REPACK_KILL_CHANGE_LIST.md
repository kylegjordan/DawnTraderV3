# B-CHECKER-REPACK-KILL — Change List for Step 4 (row 1j2, KD-264, `#1278`)

Owner CC-INFRA. Written 2026-12-27 at the end of Step 3. Langston reviews at the ref named below.

## Dispatch header (workflow-04)

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header, line 3) |
| ii | that class's doc set | table below |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_CHECKER_REPACK_KILL_PRE_AUDIT.md`, r13 at `0c840c219` (r12 `a1fb8e119` PROCEED; r13 carries your `1586419496355106870` condition). OFF-BRANCH: on `migration/infra-1j2-step3`, not yet on the review branch. |

| document (non_architecture) | state |
|---|---|
| SCOPE | present: `Claude Comms and Packages/Scope Files/B_CHECKER_REPACK_KILL_SCOPE.md`, landed on review at `e0b551d86` |
| PRE_AUDIT | present: as (iii), off-branch |
| COMPLETION_REPORT | absent: Step 11 |
| BATCH_CATALOG.md | absent: Step 10 |
| PHASE_HISTORY.md | absent: Step 10 |
| SYSTEM_MANUAL.md | judged N/A: no trading-path effect (pre-audit A8: staging services only) |
| SYSTEM_IMPACT_MAP.md | judged required, present: Layer 9 "Checker clone upkeep", `dcc003b39` (P7) |
| CHANGES_AND_FIXES.md | judged at Step 10 (the defect and its fix get an entry) |
| RUNNING_ISSUES.md | `#1278`: HOME names row 1j2 (updated 12-26); leg 3 closes at Step 10 |
| DELETED_COMPONENTS_LOG.md | judged required at Step 10: the box-only OBJ-0 drop-in is replaced; its bytes' hash is kept below |
| POST_AUDIT_ROADMAP.md, ADJUSTMENT_FRAMEWORK.md, PHASE_19_PLAN.md | N/A (no roadmap item; no trading number; no Phase 19 row) |
| SPRINT_TO_LIVE_PLAN.md row 1j2 | present at the review head (batch cell carries the id); closed at Step 10 |
| MEMORY files, task list | Step 10 |

## The refs

| what | ref | where |
|---|---|---|
| **THE REVIEW OBJECT (P1-P4c, P6, P7)** | `migration/infra-1j2-step3` head (sha in the dispatch) | OFF-BRANCH topic |
| code commit | `11a235025` P1-P4c, P6 | topic |
| harness | `6479ff93b` | topic |
| System Impact Map + README | `dcc003b39` | topic |
| review branch merged into the topic | `840acf9e2` (CI 52123695208, 4/4 green, at that commit) | topic |
| **P5, HELD under `#1277`** | `267bc57001a8800902c266a7e7299435478ad2f6` on `migration/infra-1j2-p5` | separate branch, NOT merged into the topic (see Part C) |

Diff to review: `git diff e0b551d86...<topic head> -- scripts/governance-checker/ 1-system-manual/SYSTEM_IMPACT_MAP.md`
(the merge `840acf9e2` brings in other sessions' review-branch work; the three-dot form shows only this batch).

## What changed, in one paragraph

The checker's tick now runs as one script, `tick.sh`, under a lock held for the whole tick, with git's automatic
cleanup switched off for every git command in it (the fetch, the merge and the poller's own fetch). The cleanup moves
to its own hourly unit, `governance-checker-gc.service`, which runs it in the foreground under the same lock, at the
lowest priority, capped at 1.5 GiB and killed by the kernel before the app. A failed or killed cleanup pages through a
templated `OnFailure=` handler. On the alert side, every checker add now carries the store's duplicate guard, so a
tick killed between an add and its state save cannot leave an orphan row (P4); the one site where that changes
behaviour, the fetch-fail escalation, keeps the old row if its resolve did not land (P4 condition 2); and every checker
body tells the reader not to acknowledge (P4c).

---

# PART A — the tick and the alert path (P1, P3, P4, P4c)

## A.1 NEW `scripts/governance-checker/tick.sh` (59 lines; installed by copy to `/usr/local/bin/governance-checker-tick`)

```bash
CLONE="${GOV_CLONE:-/opt/governance-checker/DawnTraderV3}"
LOCK="${GOV_LOCK:-/var/lock/governance-checker.lock}"
WAIT_S="${GOV_LOCK_WAIT_S:-90}"
BRANCH="${GOV_MERGE_REF:-origin/migration/aws-supabase}"
POLLER=(/usr/bin/node scripts/governance-checker/poller.mjs)
if [ -n "${GOV_POLLER_CMD:-}" ]; then read -r -a POLLER <<< "$GOV_POLLER_CMD"; fi

cd "$CLONE" || { echo "[gov-tick] cannot enter the clone $CLONE; tick not run" >&2; exit 1; }

exec 9>>"$LOCK" || { echo "[gov-tick] cannot open the lock $LOCK; tick not run" >&2; exit 1; }
if ! flock -w "$WAIT_S" 9; then
  echo "[gov-tick] gc running, tick skipped (lock $LOCK held for ${WAIT_S}s)"
  exit 0
fi

export GIT_CONFIG_COUNT=2
export GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0
export GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false
got_gc=$(git config --get gc.auto); got_mt=$(git config --get maintenance.auto)
if [ "$got_gc" != "0" ] || [ "$got_mt" != "false" ]; then
  echo "[gov-tick] REFUSED: automatic cleanup not off in this environment (...)" >&2
  exit 78
fi

git fetch --quiet origin || echo "[gov-tick] fetch failed (non-fatal; ...)" >&2
git merge --ff-only --quiet "$BRANCH" || echo "[gov-tick] merge --ff-only failed (non-fatal; ...)" >&2

exec "${POLLER[@]}"
```
- The lock is inherited by the poller through `exec`, so it is released only when the poller exits.
- 90 s wait inside `TimeoutStartSec=300`, set in the drop-in (Step 4 C-2; see A.7). The base unit's 120 s left 30 s
  after a full wait, and the poller alone has run 29.0 s (your read: max of 1,083 spans, 12-05 to 12-27). Whole unit,
  re-derived 12-28 over the same window (1,087 invocations, 12-05 08:58Z to 12-27 23:48Z, start to end line, 0 incomplete):
  max 32.5 s (12-27 18:48:53Z, the tick in which the clone's own automatic gc ran), next 22.0 s, p50 12.3 s, p99 18.3 s (nearest rank; 17.8 s linear-interpolated; this read 17.7 s, no named convention, until
  Step 4).
  So 90 s + 32.5 s = 122.5 s overran the base 120 s; inside 300 s it leaves 177.5 s. Also, one invocation (12-26 06:41:58Z, `f754f51c`) ran the poller and wrote no tick line: systemd stopped it with TERM
  at 06:42:07Z among the service restarts of that morning's `apt-daily-upgrade` and started a fresh tick 0.04 s later,
  which hit a name-resolution failure and ticked `opened=0` (its fetch-failure alert `6c0155b3` minted and is resolved).
  The unit instrument counts it complete (its end line is `Failed with result 'signal'`), so "0 incomplete" holds and
  "0 failed" does not on this window: 1 failed. The cleanup job's same case pages as `signal` by design
  (`checker_gc.py:67`). A `system.slice` "killed by the OOM killer" notice at 06:42:02Z is not a kill: the kernel log
  holds kill lines (that day 02:04:54Z to 06:04:46Z, all in `token-watch-followup`'s own memory group) and has none
  from 06:40Z to 06:43Z; all four such notices since 11-01 (12-18, 12-23, 12-26, 12-27) sit within two minutes after a
  systemd reload or re-exec, none with a kernel kill line. The check anyone can re-run without root:
  `/sys/fs/cgroup/system.slice/memory.events.local` reads `oom_kill 0` while the slice's hierarchical `memory.events`
  reads `oom_kill 940` (staging up since 03-30, no reboot; Langston, Step 4), so nothing in `system.slice` itself
  was ever killed. No work; the headroom premise is unchanged.
- The assertion is your r5 fence: `GIT_CONFIG_COUNT` replaces the list wholesale and a `-c` (`GIT_CONFIG_PARAMETERS`)
  outranks it, so the values in effect are read back.
- The `GOV_*` overrides exist for the harness only; the units set none.

## A.2 REPLACED box-only drop-in `governance-checker.service.d/20-auto-redeploy.conf` (now in the repo)

BEFORE (on the box, read 2026-12-27 ~18:25Z: sha256 `41c2a4b556fec011f64ccf214c58a5e11af5280ab46f06b33a8e71a885b24e55`,
526 B; OBJ-0, 2026-07-11): an `ExecStartPre` running a non-fatal `git fetch` + `git merge --ff-only`, then the base unit's
`ExecStart` (the poller).

AFTER (with `TimeoutStartSec=300` from Step 4 round 1, A.7):
```ini
[Service]
TimeoutStartSec=300
ExecStartPre=
ExecStart=
ExecStart=/usr/local/bin/governance-checker-tick
```
The two empty assignments are load-bearing (scope C-7): `Type=oneshot` composes `ExecStart` lines, so without the
reset the unit would run `[poller, tick]`. Install proof: `systemctl show -p ExecStart -p ExecStartPre` shows exactly
one `ExecStart` and no `ExecStartPre`. `go-live.conf` (`a848a240…`, the other drop-in, `#1004`) is untouched.

## A.3 MODIFIED `scripts/governance-checker/poller.mjs` (P4, P4c, condition 2)

**P4 — one place, not eight.** Rather than adding `storeDedupeKey` at each of the eight add sites the r3 census named,
the sink derives it:
```js
export const RESOLVE_ONLY_NOTE = 'Do not acknowledge this alert: an acknowledgement silences this condition permanently. ' +
  'Resolve it, or leave it active until the checker resolves it.';
export function sinkIntent(intent) {
  const storeDedupeKey = intent.storeDedupeKey ?? intent.dedupeKey;
  const body = /do not acknowledge/i.test(intent.body ?? '') ? intent.body : `${intent.body} ${RESOLVE_ONLY_NOTE}`;
  return { ...intent, storeDedupeKey, body };
}
const alertSink = {
  add(intent, nowMs) {
    const { dedupeKey, severity, title, body, category, metadata, storeDedupeKey } = sinkIntent(intent);
```
An explicit `storeDedupeKey` (the weekly legs, `:998` at the parent) is kept as given. `buildAddCommand` is unchanged,
so its byte-identity test against the pre-P41 literal still holds for a call with no key.

**P4c — the `gov-staleopen` body:**
```diff
- body: `Batch ${s.batchId} is declared OPEN (deadline suspended) but has been open over the backstop. Confirm it is still legitimately open or close it.`,
+ body: `... over the backstop. If it is still legitimately open, leave this alert ACTIVE and keep its justification current in GOVERNANCE_EXCEPTIONS.md; if it has closed, ` +
+   `close it there and resolve this alert. Do not acknowledge it: an acknowledgement silences this condition permanently.`,
```
Every other checker body gets `RESOLVE_ONLY_NOTE` appended by `sinkIntent` (the same check P4c asked for, done once).

**Condition 2 — the fetch-fail escalation, lifted out of `tick()` into an exported function so it can be driven:**
```js
export function applyFetchFailAlert(state, want, payload, sink, nowMs) {
  if (!state.openAlerts[FETCH_KEY]) {
    const id = sink.add(payload(want), nowMs);
    if (id) { state.openAlerts[FETCH_KEY] = id; state.fetchFailSev = want; }
    return id ? 'opened' : 'none';
  }
  if (!(state.fetchFailSev === 'info' && want === 'warning')) return 'held';
  const oldId = state.openAlerts[FETCH_KEY];
  sink.resolve(oldId); delete state.openAlerts[FETCH_KEY];
  const id = sink.add(payload('warning'), nowMs);
  if (id && id !== oldId) { state.openAlerts[FETCH_KEY] = id; state.fetchFailSev = 'warning'; return 'escalated'; }
  state.openAlerts[FETCH_KEY] = oldId; state.fetchFailSev = 'info';
  console.warn(`[gov-checker] fetch-fail escalation NOT applied: ...; retrying on the next failed tick`);
  return 'escalation-refused';
}
```
BEFORE (inside `tick()`): the same branches inline, and on the escalation path `if (id) { ...; state.fetchFailSev = 'warning'; }`
— which, with the guard on, would record "warning" against the old info row.

**The tick killed between an add and its state save** (pre-audit A4, the "saveState on kill" case): with the key on
every add, the next tick's add for the same condition gets the existing row's id back and saves it, so no orphan copy.
This holds only for rows minted after install (coverage below).

## A.4 MODIFIED `scripts/governance-checker/poller.test.mjs` (+52/-1)

`sinkIntent` key derivation and explicit-key pass-through; the note appended once and not doubled; the P4c body (no
"Confirm it is still legitimately open or close it.", has the do-not-acknowledge sentence); `applyFetchFailAlert`
opened / held / escalated, and **escalation-refused with a sink whose resolve does not land** (the add returns the same
row: state keeps the info row and `info`). Run at the topic head, laptop: `Poller logic tests: 514 passed, 0 failed`.

PREVIOUSLY STATED: 514 passed at `53df421e1`, cause of the gap to Langston's 517 not established. NOW: on Linux (CI,
Langston) 517 at `53df421e1`, 522 at `b12d1cfdb`, 524 after round 2; on the Windows laptop always 3 fewer. REASON: the
three BLOCKER-2 assertions (`poller.test.mjs`, the `process.platform !== 'win32'` block) run on Linux only. The mutant
deltas are the review artifact; the absolute total depends on the platform.

## A.5 P4 condition 1 — the collision check, RE-RUN for Step 4 (the store is mutable)

Staging, `/var/log/dawntrader/system-alerts.jsonl`, read 2026-12-27 18:35:59Z, rows merged by id (script
`scratchpad/ic_1j2_coll.py`, run as `python3 -I -` on staging; it can be re-sent):
- 6,695 lines, 0 unparsed, 6,695 rows by id, 454 non-terminal.
- Column keys with more than one non-terminal row: **0**.
- Metadata-only non-terminal keys that also exist as a column key (any state): **0**.
- Open checker rows (`metadata.source = governance-checker`): **23 active + 3 acknowledged, column null on all 26**;
  0 metadata keys with more than one open row.
- Positive control: 26 checker rows carry a column key, all resolved (the weekly legs).

PREVIOUSLY STATED (pre-audit r7, Dec 26 12:30Z): 21 active + 3 acknowledged open checker rows. NOW: 23 + 3. REASON:
the store is live; two more conditions opened since. Every open checker row is uncovered (next section).

## A.6 Coverage, stated (the System Impact Map entry carries the same)

- **Covered:** every checker condition whose first add after install mints a new row.
- **Uncovered:** the conditions open at install — read the count live at install (26 here at 18:35:59Z; 27 at
  22:51Z, Langston). **P4b falls back: declared uncovered** (PM: no app deploy
  before Jan 6 21:17Z, and P4b's backfill function would reach staging only with one). For an uncovered row a
  state-file loss mints a fresh row beside it, which is visible. `7051cf96` stays acknowledged and excluded (your r8
  disposition).
- **Uncovered:** the weekly database-map job (P5, held — Part C).
- **After install, checker governance rows are RESOLVE-ONLY.** The gc's folded page: an ack mutes it until the UTC date
  turns; resolve it instead.

## A.7 Step 4 round 1 — Part A fixes (Langston `1586877155197849803`, CHANGES-NEEDED C-1, C-2, C-3)

- **C-1, the sink wiring is now fenced.** `poller.mjs`: the sink is built by `export function makeAlertSink(run,
  shadow)` with the runner injected; `const alertSink = makeAlertSink()` keeps production identical (same `runCli`,
  same `SHADOW_MODE`). `poller.test.mjs` drives the real `add` with a recording runner and asserts the command carries
  `--dedupe-key 'gov-test-key'` and `--body 'Body. <note>'`, that an explicit `storeDedupeKey` is sent as given and a
  body that already says it is not doubled. **Mutant: `sinkIntent(intent)` → `intent` in `add` = 2 FAIL, exit 1**
  (suite 517 passed, 2 failed). Unmutated: 519 passed, 0 failed.
- **C-2, the start timeout.** The drop-in now sets `TimeoutStartSec=300` (kept the 90 s wait, as you preferred);
  `tick.sh`'s comment and the System Impact Map name 300 s and the 29 s maximum. Install proof gains
  `systemctl show -p TimeoutStartUSec` = `5min`.
- **C-3, the open-row count is a read-site.** The System Impact Map no longer freezes a count; it says what to read at
  install. Your 24 active + 3 acknowledged = 27 is the latest read.
- **Judgement call 3, your one field.** `applyFetchFailAlert` adds 1 to `state.fetchFailEscalationRefused` on each
  refusal; a good fetch clears it. **Mutant: drop the increment = 1 FAIL, exit 1.**
- **Judgement calls 1 and 2, your SIM sentences.** The `scheduled`-row adoption caveat and the 1,900-character cut
  (0 bodies cross it; `decideMalformedAlerts` the one unbounded body) are in the System Impact Map entry.

### A.7b Step 4 round 2 (Langston `1586882217374777427`: C-1, C-2, C-3 CLEAR; C-4 CHANGES-NEEDED)

- **C-4, the clear is now fenced.** The good-fetch bookkeeping moves out of `tick()` into `export function
  applyFetchOk(state, sink)` (streak, severity and refusal count reset; an open fetch-fail row resolved); `tick()` calls
  it at the same point. Test: a refusal, then `applyFetchOk`, asserts the count is 0, the streak and severity reset and
  the row resolved. **Mutant: drop `state.fetchFailEscalationRefused = 0` = 1 FAIL, exit 1.** Not fenced: deleting the
  `applyFetchOk` call from `tick()` (tick is not driven by the suite; the same was true of the streak reset before).
- **The comment and the SIM now say who reads the count:** no code reads it — the heartbeat reads `lastTick`, the
  weekly-gate anchors and `gradedRefSha`, none of them this field — so its reader is a person opening `state.json`
  (corrected at C-5, Langston: an earlier wording said the heartbeat reads `lastTick` alone, which is false).
- **A.6 no longer freezes a count** (read it at install).
- **Held, per your ruling:** Part C's `CHECKER_LOCK_WAIT_S = '300'` premise is corrected below from "worst 22.0 s" to
  the whole-unit 32.5 s (A.1, re-derived 12-28). PREVIOUSLY STATED (c66b36bc5): 29.0 s. NOW: 32.5 s. REASON: 29.0 s is
  the poller alone, written into a whole-tick slot (Langston caught it). 32.5 s plus a 9-10 s cleanup is about 43 s,
  still about 7x inside 300 s, so P5's conclusion stands. P5 itself stays held under `#1277`.

---

# PART B — the cleanup unit and its page (P2, P6)

## B.1 NEW `governance-checker-gc.service` + `.timer`

```ini
[Unit]
OnFailure=checker-gc-failed@%n.service
[Service]
Type=oneshot
User=deploy
WorkingDirectory=/opt/governance-checker/DawnTraderV3
Environment=GC_BASIS_BYTES=563178777
ExecCondition=/bin/sh -c '! systemctl is-active --quiet token-watch-summary.service'
ExecStart=/usr/bin/python3 -I /usr/local/lib/governance-checker/checker_gc.py run
Nice=19
IOSchedulingClass=idle
MemoryMax=1536M
OOMScoreAdjust=500
TimeoutStartSec=300
```
Timer `OnCalendar=*-*-* 00,01,03..07,10..23:40:00 UTC`, `Persistent=false`, `AccuracySec=1min`.

## B.2 NEW `checker_gc.py run`

```python
basis = int(environ["GC_BASIS_BYTES"])            # missing or <= 0 -> exit 78
lock_fd = os.open(LOCK, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o666)
fcntl.flock(lock_fd, fcntl.LOCK_EX | fcntl.LOCK_NB)  # held -> log "tick running, skipped", exit 0
before = pack_state(CLONE)
r = run(["git", "-c", "gc.autoDetach=false", "-c", "pack.threads=1", "gc", "--auto", "--quiet"],
        cwd=CLONE, env=git_env(environ))           # git_env drops inherited GIT_CONFIG_*
after = pack_state(CLONE)
log("rc=%s wall=%.2fs packs %d->%d main_pack=%d basis=%d tmp_files %d->%d gc_log_bytes=%d free %d->%d" % ...)
for key, title, body in conditions(after, started, basis):     # new-tmp, gc-log, packs > 50, main pack > 1.5 x basis
    ok = mint_fn(severity="warning", dedupe_key="governance-checker-gc:%s" % key, ...)
if r.returncode != 0: return r.returncode           # the unit fails; checker-gc-failed@ pages it
return 1 if failed_mint else 0
```
Alerts are added through `npm --prefix /home/deploy/dawntrader run --silent system-alerts -- add ...` as an argument
list, never a shell string.

## B.3 NEW `checker-gc-failed@.service` + `checker_gc.py failed <unit>`

Refuses a wrong unit (exit 2) or missing `MONITOR_SERVICE_RESULT`/`MONITOR_INVOCATION_ID` (exit 3). Reads the store
whole (rows by id, unparseable lines counted; an unreadable store fails the page, exit 1, leaving the gc unit failed
with the kill in its journal). Key: kills 1-3 of a UTC day `<unit>:<date>:occ:<invocation>`; from the 4th,
`<unit>:<date>:<result>`, and only while no store line failed to parse. The count is an enumeration of parsed
`dedupe_key` fields, never a text match. A folded body says it is a fold and lists the earlier kills.

## B.4 NEW `test_repack_kill.py` (`6479ff93b`, Linux only, all in a temporary directory)

Run on staging in `/root/ic_1j2t` (Python 3.12.3, git 2.43.0): **28/28 OK**; `--mutants`: **13 of 13 KILLED**, each by
the suite's exit code with its patch confirmed applied exactly once; re-run under `-W error::ResourceWarning`: 28/28.
The run covered the files at `6479ff93b`: test `dddfbfc3…`, `tick.sh` `ecc5a5e1…`, `checker_gc.py` `56a4a9e9…` (staging
copies equalled the laptop copies). Since round 1 `tick.sh` is `65d0428c…` (comment-only); Langston re-ran the suite at
`e340d1bfa`: 28/28, `--mutants` 13 of 13 KILLED.
Covers: the lock (tick waits, gc skips), both refusals (78), the env assertion, the poller
seeing `gc.auto=0` and the lock held, a real `gc --auto` on a real clone, each of the four conditions, the fold at the
4th kill, the unparsed-line block, the unreadable store.

**Not yet exercised, owed before close (pre-audit P6(3), `#661` leg 3):** one gc run killed under its cap on purpose
on staging, its page shown, then resolved. That is an install-slot action, not a Step-4 one.

---

# PART C — P5, held (the weekly database-map job)

`267bc57001a8800902c266a7e7299435478ad2f6` on `migration/infra-1j2-p5`, **not merged into the topic**: merged and
pushed, the staging drift checker would compare the installed runner against a changed blob while `#1277` holds the
job. `comms-infra/staging/dt-db-map-runner.mjs`, the one fetch:
```diff
-    run('/usr/bin/git', ['-C', REPO, 'fetch', '--no-tags', 'origin', 'migration/aws-supabase']);
+    run('/usr/bin/flock', ['-w', CHECKER_LOCK_WAIT_S, CHECKER_LOCK,
+      '/usr/bin/git', '-C', REPO, 'fetch', '--no-tags', 'origin', 'migration/aws-supabase'],
+      { env: { ...process.env, ...GIT_UPKEEP_ENV } });
```
with `CHECKER_LOCK = '/var/lock/governance-checker.lock'`, `CHECKER_LOCK_WAIT_S = '300'` (a whole tick, worst 32.5 s,
plus a cleanup, 9-10 s; this read 22.0 s until Step 4), and `GIT_UPKEEP_ENV` the tick's two keys. Your r5 `flock -w`, not `-n`. The job runs
~35-40 s on Sundays ~06:34Z; `/var/lock` is a symlink to `/run/lock`, already in the unit's `ReadWritePaths`. Unlike
the tick it does not read the values back (the environment is set on that one child, not inherited). Test:
`schedule.test.mjs` +3 checks; three mutants red by exit code; `drift-enrollment.test.py` and
`db-helper-retire/validate.mjs` pass.

---

# The install, and the window row

Install is two moments (pre-audit r13): the **merge onto the review branch installs P4/P4c** (the clone fast-forwards
on its next tick), and the **units are hand-run in a PM slot** (README "Clone upkeep": copy from `git show <sha>:<path>`,
hash each, `daemon-reload`, the `ExecStart` proof and `TimeoutStartUSec=5min`, enable the timer; rollback restores the saved drop-in).
P4b does not run (declared uncovered).

**The clone cleaned itself once on 12-27, and what that does and does not show** (Langston 1586829120933863517,
re-derived as `deploy`; every figure below is his or reproduced by both of us):
- The 18:48:53Z tick fetched the 51st pack and git started its background cleanup. Its last action was the
  `objects/info` write at 18:49:24.001Z (after the pack writes, the old-pack unlinks, `info/refs` and
  `commit-graph`); the tick ended 18:49:26Z. **Margin 2.0 s** (I first said 3.5 s, timing it from the last pack
  file, which is not the last step).
- The margin came from a slow tick (32.5 s whole unit, 18:48:53 to 18:49:26; this read 29 s, the poller alone, until
  Step 4), not a fast cleanup (~27 s). The next tick took 11 s (19:18:56 to
  19:19:07Z). On a tick that short the cleanup dies with the tick, every time; nothing controls tick length.
- The 15 leftover temp files (12-23 16:39:26Z to 23:09:42Z, about one per 30-min tick, 57 MB growing to
  553 MB) are about 14 attempts that did not finish, against this one that did: roughly 1 finish in 15.
- The trigger is spent: no `gc.*` setting exists anywhere, so the defaults hold (50 packs, 6,700 loose
  objects) and today there are 2 packs and about 45 loose. Waiting will not show the race again for an
  unmeasured time. The install's deliberate-kill proof (Part B) stages it instead of waiting for it.

**Two install rules from the same read:**
- `GC_BASIS_BYTES` is compared with the **main pack file** (`conditions`, B.2: main pack > 1.5 x basis). Three
  different numbers fit a loose label today: main pack 563,178,777 B, both packs 567,087,574 B, and
  `count-objects -v` size-pack 559,237 KiB = 572,658,688 B. The basis is COMMITTED at the main pack's size,
  563,178,777 B (read 12-27; it replaced 553,989,325 B at Step 4 Part B, Langston C-1). The install only confirms it:
  past 1.5× the committed basis it stops and re-times, and never edits the unit in place.
- `git count-objects -v` now prints 15 `warning: garbage found:` lines on every call (the temp files). No
  install step reads success from a pipeline whose stderr is hidden or filtered.

**DEPLOY_WINDOWS row** — committed on the topic immediately before the merge, so it reaches the review branch in the
same push as the checker code, with `opened_at` the time of that commit (drafted, not yet committed):
```json
{"type": "open", "batch": "B-CHECKER-REPACK-KILL", "owner": "cc-infra", "opened_at": "<merge time>",
 "until_event": "the merge onto the review branch is the install of P4/P4c (the checker clone fast-forwards at its next tick); the window closes after the first tick on the new code has added or re-adopted alerts with the store guard, the units are installed in PM's slot with the ExecStart proof, the first timer cleanup has run, and one deliberate cleanup kill has paged and been resolved; then Langston's pass",
 "expected_by": "<set with PM's slot>", "review_by": "<set with PM's slot>",
 "disturbs": "a dt-deploy whose chain overlaps a checker tick can make that tick's alert writes fail (the checker adds and resolves through npm run system-alerts in /home/deploy/dawntrader); the tick is then re-read. dt-deploy never touches the checker clone.",
 "detail": "Claude Comms and Packages/Scope Files/B_CHECKER_REPACK_KILL_PRE_AUDIT.md (r13 install note) and this Change List"}
```

# Judgement calls to attack

1. **P4 done in the sink, not at the eight sites.** Any add the tick makes — including a future one — carries the key.
   Is there an add that must NOT be guarded (two rows that should coexist under one key)? The collision check says
   none today.
2. **`RESOLVE_ONLY_NOTE` appended to every checker body** by a case-insensitive "do not acknowledge" test. Too broad,
   too narrow?
3. **`applyFetchFailAlert` keeps "info" when the add returns the old row.** The alternative, "warning" with the old
   id, is what we are avoiding; is "retry on the next failed tick" enough, given a persistent store refusal would log
   the warning every tick and never escalate?
4. **The tick's 90 s wait vs a cleanup whose timeout is 300 s.** A cleanup past 90 s skips a tick; at 9-10 s measured
   that needs a 9× slowdown. Accepted as a skipped tick, paged by the heartbeat only on two in a row.
5. **P5's 300 s wait and no read-back of the config.** Acceptable for a weekly job, or should it mirror the tick's
   assertion?
6. **The window row's shape** (one row for both install moments, opened at the merge).

NOT RE-READ by a fresh reader: the coverage claim in A.6 (an absence claim about which open rows the guard can see; it
rests on A.5's column-null count and the column-only guard at `server/services/system-alerts.ts:531-533`, which you
re-derived at `86bdee197`).
