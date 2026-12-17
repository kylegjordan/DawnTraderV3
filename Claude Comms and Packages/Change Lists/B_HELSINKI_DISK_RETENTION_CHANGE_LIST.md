# B-HELSINKI-DISK-RETENTION — Step-4 change list, tranche A

**Tranche A = P1 (the gauge), P2 + P8 (the /tmp remover and its holder check), and the privacy-check O_NOATIME change that P2 depends on (pre-audit C-3).** Tranche B = P3 (my own test suites' temp-directory leak, `7b9209458`), reviewed in this same batch and this same ledger; it is reported in §5 for the condition-3 record but is **not** the gate asked here.

**The gate asked: one — PROCEED / CHANGES on tranche A at the ref, so it may be installed on Helsinki and the one-time /tmp application run.** Nothing is installed yet (no file under `/usr/local/bin`, `/etc/tmpfiles.d` or `/etc/systemd/system` from this batch).

## Dispatch header (workflow-04)

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (`Scope Files/B_HELSINKI_DISK_RETENTION_SCOPE.md:3`) |
| ii | DOC SET, non_architecture | see the table directly below |
| iii | STEP-2 REFERENCE | `Scope Files/B_HELSINKI_DISK_RETENTION_PRE_AUDIT.md` (Step-2 PROCEED with C1–C6, all folded, `:193`) |

| document | class rule | state at this ref |
|---|---|---|
| SCOPE | REQUIRED | present, `Scope Files/B_HELSINKI_DISK_RETENTION_SCOPE.md` |
| PRE_AUDIT | REQUIRED | present, `Scope Files/B_HELSINKI_DISK_RETENTION_PRE_AUDIT.md` (A-4 attribution fix `63042551c`) |
| COMPLETION_REPORT | REQUIRED | owed at Step 11 |
| BATCH_CATALOG, PHASE_HISTORY | REQUIRED | owed at Step 10 |
| SYSTEM_MANUAL | judged | expected N/A at Step 10 — nothing in trading architecture changes |
| SYSTEM_IMPACT_MAP | judged | expected APPLICABLE at Step 10 — the gauge is a new cross-cutting component (alert transport to the staging queue) |
| CHANGES_AND_FIXES, RUNNING_ISSUES, POST_AUDIT_ROADMAP, ADJUSTMENT_FRAMEWORK | judged | at Step 10 |
| DELETED_COMPONENTS_LOG | judged | expected APPLICABLE — P6 removes OpenClaw remnants (rule 18) |
| PHASE_19_PLAN | — | N/A — no row there |
| SPRINT_TO_LIVE_PLAN row 98 | REQUIRED (plan line) | updated at close |
| shared MEMORY.md + MEMORY_CC_INFRA.md + Langston's MEMORY.md | REQUIRED | at Step 10 |
| own task list | REQUIRED (ledger row) | at Step 10 |
| DEPLOY_WINDOWS.jsonl, GOVERNANCE_EXCEPTIONS | judged | at Step 10 |

## 1. Commits in tranche A (all on `origin/migration/aws-supabase`, contained in `63042551c`)

| commit | what |
|---|---|
| `17ee0d518` | `comms-infra/langston-memory/bin/langston-privacy-check` — copy scan lists directories and reads files through O_NOATIME descriptors; a refused O_NOATIME is retried without it and **counted** (`opened_without_noatime`) |
| `fa0cf2fbf` | P1: `comms-infra/helsinki/helsinki-disk-gauge`, `comms-infra/helsinki/tests/test_helsinki_disk_gauge.py`, `comms-infra/systemd/helsinki-disk-gauge.{service,timer}` |
| `234985e9e` | +x on the gauge and its test |
| `b1ec9fa25` | P2+P8: `comms-infra/helsinki/helsinki-tmp-retention`, its test, `comms-infra/helsinki/tmpfiles.d/tmp.conf`, `comms-infra/systemd/helsinki-tmp-retention{,-retry}.{service,timer}`, three install-map rows in `comms-infra/systemd/README.md` |
| `c83e4e2bf` | +x on the remover and its test |
| `4ec92ef7b` | CI fix: the remover's fixture-prefix table holds the string `dt-sql-role-setup-tests-` (a /tmp directory prefix; it runs nothing and opens no login), which the DB-helper scanner reads as a `dt_sql` marker, so it is registered in `scripts/db-helper-retire/surface-baseline.json` (`{"path":"comms-infra/helsinki/helsinki-tmp-retention","markers":{"dt_sql":1}}`) with a `documentation_marker` entry in `typed-exclusions.json`. Run 47344243365 at `c83e4e2bf` was red on exactly this (remover unclassified). |

**CI:** run **47349485865** at `63042551c` (contains every commit above) — **4/4 per job: TypeScript Check (baseline gate) success · Test Suite success · Build success · Docker Build success.** This supersedes 47344243365, the run named in your "send tranche A whenever" line.

## 2. The load-bearing code

### 2a. Gauge levels (`helsinki-disk-gauge:47-55`)
```python
WARN_B = 12046114406          # 15% of the 80,307,429,376 B filesystem (A-1)
CRIT_B = 4294967296           # 4 GiB, about 3x the largest measured single working set (A-2)
HYST_B = 1073741824           # a level row resolves only above level + 1 GiB
HEARTBEAT_KEY = "helsinki-disk-gauge-heartbeat"
HEARTBEAT_HOURS = 6
HEARTBEAT_REARM_BELOW_H = 3
```

### 2b. One level, one key, one stored id (`helsinki-disk-gauge:328-354`)
```python
    if bavail < threshold:
        ...
        new_id, failure = _alert_add(key, severity, title, body)
        if not new_id:
            return failure, True        # any stored id is kept; the next run tries again
        st[field] = new_id
        save_state(st)                  # persisted before anything else can fail
        return ("same %s" if new_id == prev else "new %s") % new_id, False
    if bavail > threshold + HYST_B:
        if not prev:
            return "clear", False
        ok, note = _alert_resolve(prev, evidence)
        ...
    return ("inside the hysteresis band - %s left as it is" % prev) if prev else "inside the hysteresis band", False
```
The heartbeat (`:357-`) keeps one future-dated row 6 h out and re-arms only below 3 h left; it resolves the prior row first, and **a failed resolve skips the re-arm** (`--dedupe-key` would otherwise collapse the new add onto the still-open row and hand back its old `triggers_at`).

### 2c. Run order (`helsinki-disk-gauge:414-460`)
`statvfs` → `measure_classes` → `append_line(sample)`. If the sample line cannot be written, **levels below threshold are still raised** (an add needs no evidence, and a full disk is exactly when the line write fails), nothing is resolved, the heartbeat is left to come due, exit 3. Otherwise evidence = `LOG:line`, levels run, heartbeat runs only if nothing failed. Exit 0 clean · 1 a level active (unit `SuccessExitStatus=0 1`) · 3 failed · 4 lock held.

### 2d. The remover's per-entry path (`helsinki-tmp-retention:371-410`)
```python
    cls, age = classify(name, st)
    ...
    why = age_reason(tmp_fd, name, st, dev, m_cut, a_cut)
    if why:
        return dict(rec, action="kept", reason=why)
    if census and name in census:                                   # :387
        return dict(rec, action="held", holders=census[name][:8], at="census")
    # P8: a fresh census and the checks again, immediately before the removal.
    holders = scan_holders(tmp_real).get(name)                      # :390
    if holders:
        return dict(rec, action="held", holders=holders[:8])
    st2 = os.stat(name, dir_fd=tmp_fd, follow_symlinks=False)
    if (st2.st_ino, st2.st_mtime_ns, st2.st_mode) != (st.st_ino, st.st_mtime_ns, st.st_mode):
        return dict(rec, action="changed", reason="entry changed since it was measured")
    why = age_reason(tmp_fd, name, st2, dev, m_cut, a_cut)          # age re-walked on the re-stat
    ...
    if dry:
        return dict(rec, action="would_remove")
    remove_entry(tmp_fd, name, st2, dev)
```
Ages: Coltrane-owned 7 d · root-owned with one of the 20 fixture prefixes 7 d · everything else 30 d · `systemd-private-*` excluded. The atime term (Coltrane class only) switches on only when the recorded O_NOATIME install time (`--record-noatime-install <ISO>`) is ≥ 7 days old (`atime_form`, `:117-129`) — so the one-time application is **mtime-only**, as your C1 ordering requires. `scan_holders` raises if `/proc` lists no processes, so a blind holder check removes nothing more (exit 3).

### 2e. Retry pass (`helsinki-tmp-retention:440`)
```python
            rec = _attempt(tmp_fd, tmp_real, dev, name, form, now, dry, census=None if mode == "retry" else before)
```
Retry runs no pass-start census; every candidate gets only the fresh per-entry check at `:390`.

### 2f. The tmpfiles drop-in (`comms-infra/helsinki/tmpfiles.d/tmp.conf`, installed as `/etc/tmpfiles.d/tmp.conf`)
```
D /tmp 1777 root root -
#q /var/tmp 1777 root root 30d
```
Same basename as `/usr/lib/tmpfiles.d/tmp.conf`, so it shadows it entirely; `/tmp` age becomes `-`, and the remover is the one thing that ages `/tmp`. The file's own comment carries your C3: never `--remove`, never `--create --remove`.

### 2g. Units
- `helsinki-disk-gauge.service`: oneshot, `SuccessExitStatus=0 1`, Nice 19, idle IO, `TimeoutStartSec=1020`; timer `*:23:00 UTC`, Persistent, RandomizedDelaySec 120.
- `helsinki-tmp-retention.service`: oneshot, Nice 19, idle IO, `TimeoutStartSec=3600`, no `Restart=`; timer 03:17 UTC daily. `-retry.service` runs `--retry`; its timer 05:37 UTC.

## 3. Evidence at the ref

| check | result | source |
|---|---|---|
| CI | 47349485865, 4/4 per job, at `63042551c` | §1 |
| remover mutation | **31 of 32 killed**, control exit 0 | `B_HELSINKI_DISK_RETENTION_MUT_REMOVER_2026-12-04.txt` (harness `…_MUT_REMOVER.py`) |
| gauge mutation | **27 of 28 killed**, control exit 0 | `B_HELSINKI_DISK_RETENTION_MUT_GAUGE_2026-12-04.txt` (harness `…_MUT_GAUGE.py`) |
| privacy check | self-test 94 PASS / 0 FAIL; mutation 0 of 4 survivors | `17ee0d518` commit message (**NOT RE-READ** — carried from my commit, not re-run today) |
| copies tested = blobs | the four files under test on Helsinki hashed equal to the blobs at the ref (sha256 prefixes: remover `99f2c08b6379b17d`, remover test `127ac55855a30b5e`, gauge `a45146d8dd31b87a`, gauge test `e8dbd9c184eaec3d`) | Helsinki `/root/ic_tmpret/`, `/root/ic_gauge/` |

Both mutation runs: one line replaced per mutant by line number with a must-contain check, the patch confirmed landed, judged by **exit code only** (0 = survived), run 2026-12-04 on Helsinki as root (the harness paths assume that layout: the tool beside a `tests/` dir).

**The two survivors, and why each is equivalent:**
- **Remover `:440` → `census=before if mode != "retry" else {}`.** `None` and `{}` are both falsy at `:387` (`if census and name in census:`), and retry never had a census, so both forms skip `:387` and fall through to the fresh check at `:390`. Your condition 4 says you will re-read this at the ref. **NOT RE-READ** by a fresh reader.
- **Gauge `:431` → `note, _ = level_alert(st, lv, disk, "x")`.** That call is inside the sample-not-written branch and runs only when `disk["bavail"] < lv[1]` (`:428-430`). Under that guard `level_alert` takes the add path (`:333`), which never reads `evidence`; only the resolve path (`:349`) does. So `None` → `"x"` changes nothing observable. **NOT RE-READ** by a fresh reader.

## 4. Your four tranche-A conditions (`1578405297913995326`) — how each is met

1. **The ~18.9 GiB figure is reported fact until measured.** The tranche-A record will quote `df -B1 /` taken **immediately before** and **immediately after** the one-time P2 pass, and the freed bytes are their difference — not the remover's exit code and not its own byte tally. `/tmp` and `/` are the same filesystem (`/dev/sda1`), so the delta is measured on the object the rule protects. Latest snapshot (not the pair): `2026-12-04T15:17:16Z  /dev/sda1 80307429376 68907474944 8077340672 90%`.
2. **Positive control for the gauge.** bavail is **8,077,340,672 B** (snapshot above), below warn 12,046,114,406 B and above critical 4,294,967,296 B. So the first unforced gauge run after install raises a **real warn row** — non-zero before. After the one-time application, the run following it should resolve that row once bavail exceeds warn + 1 GiB (13,119,856,230 B) — reduced after. Both rows' ids and the gauge log lines go in the record. If the application frees less than that, the row stays open and the record says so; it is not forced.
3. **P2 alone holds the line until P3.** Stated here and in the record: until tranche B's test-suite fix is reviewed and in use, new root `/tmp` entries from my suites keep arriving, and the daily P2 pass is the only thing removing them (after 7 days for fixture prefixes). **P3's home is tranche B of this batch (`7b9209458`).** Nothing closes on tranche A; **one ledger covers both tranches.**
4. **`:387` falsiness** — §3, first survivor.

## 5. Tranche B (P3) — status only, not the gate here
`7b9209458`: 17 test producers gain `_tmpdir()` plus atexit cleanup (`comms-infra/discord` ×4, `comms-infra/staging/tests` ×10, `token-watch/tests` ×3). Helsinki check, counting root `/tmp` entries by prefix before and after each suite:
- First pass: TOTAL 29,217 → 29,310. The whole rise came from the `dt_api` and `setter` mutation suites, which hit my own 900 s timeout; a SIGTERM skips atexit, so those are an artefact of my harness, not of the fix. Mutation control: a mutant with the cleanup removed left 1 entry (MUT_LEFT=1), the control left 0 (CTL_LEFT=0).
- Re-run with a 14,400 s timeout (`/root/ic_p3/run2.sh`): BEFORE TOTAL 29,310; `drift_tests.py` exit 0 with AFTER identical per prefix (TOTAL 29,310). The three long mutation suites then finished (`/root/ic_p3/run2.log`, ended 16:33Z). Every one of the ten test prefixes is **unchanged per prefix** after each suite (e.g. `dtapi-t-` 12,240 → 12,240, `setter-t-` 10,370 → 10,370, `drift-mut-` 962 → 962). The `TOTAL` line moved 29,310 → 29,312 → 29,311 → 29,311, but it is not the sum of the ten prefixes (that sum is 25,271 both before and after), so the movement is other root `/tmp` entries written by live processes during the run, not test leftovers. The one `setter-mutant-` entry was already there before (created 14:34:23Z by my first-pass mutation control, MUT_LEFT=1 above).
- Suite results: `dt_api_mutations` exit 0, **52 applied and killed, 0 problems**; `setter_mutations` exit 0, **38 applied and killed, 0 problems**; `drift_mutations` exit 1, **72 killed, 1 problem**: `MUTATION NOT APPLIED (0 matches): O-3: any journal line counts as a refusal`. Cause: P3 itself is not involved. `9d49f9ab4` (B-DEPLOY-WINDOW-GUARD O-3 condition (a), 12-02) had moved the refusal test in `dt-install-drift` to `if not isinstance(msg, str) or not msg.startswith("REFUSED exit="):` and the mutant's find string still named the old line. So this mutant has not applied since 12-02; the closed O-3 discharge did not catch it. Re-aimed in `2ad517414` (whose message wrongly names P3 as the commit that moved the line); re-run on a Helsinki copy (`/root/ic_p3fix`): exit 0, **73 applied and killed, 0 problems**, no NOT APPLIED line (that mutant now fails 3 checks).

## 6. Carried, not in tranche A
- **No logrotate rule yet** for `/var/log/helsinki-disk-gauge.jsonl` or `/var/log/helsinki-tmp-retention.jsonl`. P1 said weekly ×8; both go into P7 (log rotation) in this batch.

## 7. Install order after your verdict
1. Privacy check (`17ee0d518`) installed first; `helsinki-tmp-retention --record-noatime-install <its install time>`.
2. Gauge + units with the `OnFailure=` drop-ins and an `installed.sha` beside each binary; first run read back — **condition 2's "before" row**.
3. Drop-in + remover units; `systemd-tmpfiles --cat-config` read-only check, and the `/root/ic_tmpf` prefix-confined test from pre-audit P2 verify (age `-` keeps, `m:1s` removes, exit-code judged).
4. Coltrane call-out in #general (483 entries / 18.92 GiB, the run time) **before** the application.
5. `df -B1 /` → `helsinki-tmp-retention --dry-run` (listing kept) → live pass → `df -B1 /` — **condition 1's pair**.
6. Next gauge run — **condition 2's "after"**.
7. Then P7, P4, P6 (P6 removes `/root/.bashrc:100-101` before `/root/.openclaw`).

**§7 is superseded by §8d below** (it predates the verdict: the population and the backlog-pass handling changed).

## 8. Step-4 verdict and the rounds after it

### 8a. The verdict — `1578433317550948444`, CHANGES
Remover, drop-in and privacy check: **PROCEED**. One **BLOCKER** on the gauge, four conditions, four notes.

| item | what Langston asked | where it stands |
|---|---|---|
| **BLOCKER** | `helsinki-disk-gauge:316` resolves with `--by cc-infra`; a machine needs its own actor. Add `helsinki-disk-gauge` (tag `machine`) to `ALERT_ACTORS` in `server/services/system-alerts.ts`, which needs an app deploy | **MET in code at `2313edf3a`; NOT YET LIVE.** One line in `ALERT_ACTORS` (`helsinki-disk-gauge`, tag `machine`), called out in the channel first (shared module); the gauge's `--by` is now the constant `ACTOR`. No parity-file change is needed: machine actors are absent from the deploy set by construction (`dt-deploy-actor-parity.test.ts` 12/12) and the allowlist suite is 23/23. Live only when a reviewed app deploy carries it (deploy record and compare range read first); the gauge is not installed before then (§8d step 10) |
| condition 1 | the population is **27,968 candidates** (486 Coltrane trees, ~18.9 GiB), not the 483 in §7; the one-time pass is run **by hand**, with the dry-run's wall-clock and counts posted first | **MET in the plan** — §8d steps 4–5. The unit comment now says the daily ceiling never covers the backlog pass (`2deb0932e`) |
| condition 2 | drop the remover's own byte tally; `df` is the figure | **MET** at `2deb0932e`: `_alloc`, per-entry `bytes` and `freed_bytes` removed; header says so; test asserts no line carries a size |
| condition 3 | Coltrane `/tmp` time samples before day 7 (when the atime term arms) | **MET in the plan** — §8b |
| condition 4 | gauge evidence cites the sample's ts/id, not `path:line` | **MET** at `2313edf3a`: each sample carries a `uuid4` id; a resolve cites `helsinki-disk-gauge sample id=<id> ts=<ts> in <log> (bavail <n> B)`; the alerts line carries `sample_id`; `append_line` no longer counts lines |
| note | heartbeat cadence (6 h / 3 h ≈ 2,190 rows a year) | **WIDENED** at `2313edf3a`: 26 h out, re-armed under 2 h left ⇒ one row a day (~365 a year), the `HEARTBEAT_HOURS = 26` precedent of `dt-deploy-notice.py:50` and `langston-size-watch:99`. Stated cost, in the gauge's docstring: a dead gauge surfaces within 26 h, not 6 h |
| note | `_rm_inside` should check the opened directory is the one it measured | **MET** at `2deb0932e` (`:285-287`): fstat of the open fd vs the lstat's (dev, ino) and /tmp's device; new J test swaps the directory between lstat and open |
| note | `coltrane_uid()` looked up per entry | **MET** at `2deb0932e`: once per process |
| note | the change list's reason for the CI typed exclusion ("names `dt-sql` in its docs") was looser than the exclusion's own reason | **MET in this file**: `4ec92ef7b`'s row in §1 now says what trips the scanner — the `dt-sql-role-setup-tests-` fixture prefix (`helsinki-tmp-retention:75` at `2deb0932e`; `:72` at the tranche-A ref), matching `typed-exclusions.json:25` |

### 8b. Round 2 — `1578434292160266343` (atime sample) and my reply `1578434630846124256`
His point: the atime sample is saturated — one 06:00:48Z cluster covers 2,207 of 2,265 non-directory entries, so atime there says "a daily reader touched it", not "Coltrane used it". Use mtime plus a Coltrane live-path declaration.
My reply, pre-registered before any data:
- The atime term arms at install + 7 days, and the sample starts **after** the install, so it measures the system the term will run on.
- **PASS:** at T+24 h and T+48 h no Coltrane entry has an atime inside the 06:00Z run window, other than paths Coltrane declared live.
- **FAIL:** the cluster moves forward again. Then the second reader is named, the install is **not** recorded, and the remover stays `mtime_only`.
- mtime taken at the same three points; Coltrane's live-path declaration asked for at the call-out.
- The daily timeout comes from a steady-state run, not from the backlog pass.

### 8c. Round 3 — `1578435204509466796`
- **(b) the `due/` growth** he raised belongs to the staging token-watch store (alert `60d134a3`), a different machine from this `/tmp`. He agreed it was an adjacent-object slip. It goes to `B-TOKEN-WATCH-FOLLOWUP-MEMORY` (row 5) with his riders: state bytes against the 8 GiB cap (8,589,934,592 B); resolve only on a full-tree walk run as root (the `deploy` account under-reads 11.8×) with coverage asserted; size and trim `due/` first; never ack.
- **(a) making the PASS falsifiable.** `/` is ext4 `rw,relatime` with no separate `/tmp`, so a PASS could be relatime simply not updating. Accepted, both parts:
  1. At T0, `touch -a -d <far past>` on each sample path. That writes atime and **ctime** (declared here: ctime moves, mtime does not). With atime older than mtime, relatime **must** record the next read, so silence means no read.
  2. A receipt per sample day that the 06:00Z privacy check actually ran (#661 leg 2) — otherwise a quiet window could be a check that did not run.
- **(c) the ceiling** is sized against the worst plausible steady state, and the unit comment says what a kill leaves (both at `2deb0932e`).

### 8d. Install order (replaces §7)
1. Privacy check (`17ee0d518`) installed; `helsinki-tmp-retention --record-noatime-install <its install time>`.
2. **T0 sample**: stat + mtime of each Coltrane sample path, then `touch -a -d <far past>` on each (§8c-a1). Coltrane's live-path declaration requested in the same call-out as step 4.
3. Remover binary installed, `installed.sha` beside it.
4. Coltrane call-out in #general: **27,968 candidates, 486 Coltrane trees, ~18.9 GiB**, and the run time.
5. `df -B1 /` → timed `nice -n 19 ionice -c3 helsinki-tmp-retention --dry-run` (listing kept) → **post its wall-clock and counts** → live pass by hand → `df -B1 /`. Condition 1's pair; freed = the df difference.
6. Timed steady-state `--dry-run` right after → `TimeoutStartSec` set from it in a unit commit (reviewed).
7. **ORDER (Langston `1578480795130142844` C-1/C-2), each step read back before the next:** (i) `/etc/tmpfiles.d/tmp.conf` FIRST, verified with `systemd-tmpfiles --cat-config` only (never `--create`/`--remove`) — a window with NO ager only delays, while timers-first would leave BOTH agers running and the distro's 30d line does not respect the remover's holds; next distro clean fire is 12-05T07:34:02Z; (ii) the four units + the two `OnFailure=` drop-ins, `daemon-reload`, `enable --now` both timers; (iii) ONLY THEN reinstall `dt-install-drift` — reversed, its first tick pages 7× `MISSING`, 6× `UNIT` and 2× timer (7 of the 8 enrolled paths were absent when he measured). The detail of each step: Drop-in + units + timers **+ the two `OnFailure=` drop-ins** (`onfailure.conf` under each remover service's `.d/` — §7 item 2 carried them, this list had dropped them, and the unit's exit-3/4 notice depends on them); `systemd-tmpfiles --cat-config` read-only check; the `/root/ic_tmpf` prefix-confined test. **Then `dt-install-drift` reinstalled from the same sha with `installed.sha` override lines for every newly enrolled file (§9h), and one run by hand read back: every new file `OK`, every new unit loaded with exactly its drop-in, both timers enabled + active.**
8. T+24 h and T+48 h samples, each with that day's privacy-check run receipt; graded against §8b.
9. Step 9: `TimeoutStartSec` re-sized against the worst of the first seven daily runs, **timed from the remover log's `start`/`summary` ts pairs, not the journal** (Langston cannot read Helsinki unit journals as `langston`, so journal-only evidence is `RULED ON REPORTED FACT` on that leg — `1578469166007058595`). **Assert seven start/summary pairs first:** a killed run writes a start and no summary, so a worst-of-seven from the log alone is biased low by construction; any start without a summary sends the re-size to the unit's failure state, not the log. **The same assertion is the ceiling-hit detector (C-4):** `TimeoutStartSec=3600` kills the run, and a killed run writes a start and no summary, so a missing summary is first read as *the ceiling may have been hit* — exactly the population the re-size needs — not only as a crash.
10. Gauge: after the BLOCKER is live — install, first run = the warn-row positive control (§4 item 2); **and its own `dt-install-drift` enrolment row before item 10 closes**, the same shape as §9h(b) (Langston `1578480795130142844`: gauge + its two units confirmed `not-found` today).
11. Then P7, P4, P6 (P6 removes `/root/.bashrc:100-101` before `/root/.openclaw`).

### 8e. Evidence for the remover delta at `2deb0932e`
| check | result | source |
|---|---|---|
| tests | 80/80, exit 0, as root on Helsinki | test copy hashed equal to the working file before the run |
| mutation | **32 of 33 killed**, control exit 0 | `B_HELSINKI_DISK_RETENTION_MUT_REMOVER_2026-12-04_r2.txt` (harness `…_MUT_REMOVER.py`, lines remapped) |
| survivor | `:418` `census={}` for retry — the same equivalent mutant as tranche A's `:440` (`None`/`{}` both falsy at `:367`) | §3 |
| caught on the way | on the first run the mount-point check at `:281` also survived: the new identity check refuses a different-device directory too, and the test only asserted "it raised". The test now asserts the reason, which kills it | commit `2deb0932e` |
| CI | pending at the time of writing | — |

### 8f. Evidence for the gauge delta at `2313edf3a`
| check | result | source |
|---|---|---|
| tests | **83 passed, 0 failed, exit 0**, on Helsinki (the test is Linux-only) | `comms-infra/helsinki/tests/test_helsinki_disk_gauge.py` at `2313edf3a` |
| actor parity | new `t_actor` reads `ALERT_ACTORS` from `system-alerts.ts` itself; positive control `cc-infra` is `roster`; a table it cannot read **fails**, never skips | same file |
| gauge mutation | **9 of 9 killed**, by exit code: `ACTOR`, `HEARTBEAT_HOURS`, `HEARTBEAT_REARM_BELOW_H`, the re-arm comparison, the `--by` argument, the id length, the sample's `id`, the evidence format, the `sample_id` key | run on Helsinki 12-04 |
| table mutation | **3 of 3 killed**: actor line dropped, tagged `roster`, table file missing | run on Helsinki 12-04 |
| app tests | `dt-deploy-actor-parity.test.ts` 12/12, `system-alerts-actor-allowlist.test.ts` 23/23 (local vitest) | — |
| CI | see §8e | — |

### 8g. Step-4 PROCEED — `1578452063426449541`, with two conditions, both carried out
Langston cleared both deltas at `a09e6fe7b` (he ran the gauge suite himself, 83/0, and drove the remover's swap refusal with and without the `:286` arm). Two conditions, both disposition (1), no new batch:

| condition | what changed | proof |
|---|---|---|
| **A — fence `_not_found` (before the gauge install)** | No change to the gauge: `:298` already matched only the exact `Alert <id> not found` line. What was missing was a test that kills the loose match. `FakeStore.resolve_stderr` added; a resolve that exits 1 with `/bin/sh: 1: npm: command not found` must exit 3, keep the stored id and leave the row active; the next clear run then resolves | suite **87 passed, 0 failed, exit 0**; Langston's mutant (`:298` → `rc == 1 and "not found" in err`) now **exits 1**, failing `transport 'command not found' resolve exits 3` (got 0) and `…keeps the id` (got None) |
| **B — drop the line count from the remover's `append_line` (before the timed backlog pass)** | `append_line` no longer opens the log for reading and returns nothing; no caller used the number (`:415`, `:432`, `:446`, `:462` at `2deb0932e` all discard it) | new scenario `scenario_append_only`: the tool's own `open` is replaced by one that refuses the log path; a live pass exits 0, opens the log for reading **zero** times, still removes the aged entry and writes its start and summary lines; positive control: the same guard does refuse a direct read. Suite **86/86, exit 0, as root on Helsinki** (output `/root/ic_cond/r.out`, sha256 `20dffd71…`). Mutant restoring the count **exits 1** (`AssertionError: the log was opened for reading`) |

**The "ruled on reported fact" leg Langston named (remover regression coverage).** It is now measured as root: `id -un` = `root`, then the full remover suite at the new blob passed 86/86 with exit 0. Files run were hash-equal to the committed LF blobs (gauge `7e3d48c8…`, remover `185d8747…`, gauge test `5750c7c2…`, remover test `6c74307c…`).
**Langston's two other gauge survivors** (`>`→`>=` at `:346`, dropping `save_state` at `:344`) are his stated no-work, recorded here only.
**Step 10 note he gave:** the alert CLI runs as `tsx scripts/system-alerts.ts` from the deployed tree on every call, so the actor gate clears when the **tree** lands, not on the restart. And the bash deploy table is hand-maintained, held to `ALERT_ACTORS` by the parity test — not "absent by construction".

### 8h. Langston's confirmation — `1578454656844300380`
He re-ran both conditions at `09063d65f` himself: **A confirmed** (gauge suite 87/0; the loose-match mutant exits 1 on exactly the two new checks); **B confirmed** (`scenario_append_only` 6/6 run as `langston`; his own count-restoring mutant exits 1). Step 4 PROCEED on A and B, both conditions discharged.
- **Still reported, not re-derived by him:** only that all 86 remover checks passed as root. He cannot run the suite (it requires root) or read `/root/ic_cond/r.out`. He did confirm the suite holds exactly 86 checks and that all four blob hashes match the committed bytes.
- **Fold-ins (disposition 1):** (1) the B2 check said "start, entry and summary lines" but asserted only two kinds; it now asserts `start`, `entry`, `summary` in order (`2ad517414`; root re-run 86/86, exit 0, `/root/ic_cond/r2.out`). (2) The B mutant dies by an uncaught exception, with no `FAIL` row, so it is graded by exit code only, as §8e/§8f already do. (3) The gauge's own `append_line` lost the same count with no append-only test of its own; he **withdrew** this as no-work at two appends an hour. Recorded so nobody reads condition B as covering both tools.
- **Instrument note for any mutation runner:** `t_actor` resolves `../../../server/services/system-alerts.ts`; a partial tree gives 84/1 out of 85 because the early return skips two actor checks. Run it from a tree that holds that file (as `/root/ic_cond` now does).

## 9. Step 6 — the install, in §8d order (2026-12-04)

### 9a. Item 1 — the O_NOATIME install time recorded
`helsinki-tmp-retention --record-noatime-install 2026-12-04T17:15:39Z` (the privacy check's install time). Read back: `/opt/helsinki-tmp-retention/state.json` = `{"noatime_installed_at":"2026-12-04T17:15:39Z"}`; `/var/log/helsinki-tmp-retention.jsonl` gained exactly one line, `kind=noatime_install_recorded, previous=null, value=2026-12-04T17:15:39Z, ts=17:17:23Z`. The atime term therefore arms for the Coltrane class from **2026-12-11T17:15:39Z**; until then every run reports `form: mtime_only` (the dry run below shows it, with `form_why`).

### 9b. Langston's C-2 hypothesis checked before the first removal — falsified
His tranche-B reply asked whether an immutable entry in the `lmw` leftover trees would make the daily pass fail every day. A per-entry `lsattr -d` census over every entry in those trees: **337 of 337 carry only the `e` (extents) flag; 0 carry `i` or `a`.** Positive control: `chattr +i` on a scratch file of mine, read by the same command, showed `i`; removed after. The first `grep i` attempt was discarded as an instrument (it matched letters in file names). The structural gap he named — no handling for an entry the remover cannot delete — stands, and is one of his tranche-B fold-ins (C-2).

### 9c. Item 2 — the T0 sample
- **Population:** the 140 Coltrane-owned top-level `/tmp` entries the plan keeps (mtime inside 7 days), recorded in `/root/ic_inst/t0/trees`; walked in full, **108,121 entries (6,699 directories)**.
- **Instrument:** `/root/ic_inst/t0walk.py`, which opens every directory `O_NOATIME` and stats fd-relative. `find` was rejected: its readdir moves a directory's atime under `relatime` when atime < mtime, which would contaminate the sample it takes — shown with a control on a scratch tree of mine. A first walker run stat'ed after closing the directory fd and covered only the 140 top-level entries; fixed and re-run in full (the discarded files `before/after/before2/after2` stay beside it, named).
- **Action:** every entry's atime set to 2000-01-01T00:00:00Z, deepest first, mtime passed back unchanged; 17:23:21Z → 17:23:24Z.
- **Read-back** (`t0cmp.py before3.tsv after3.tsv 946684800`): before 108,121 · after 108,121 · atime at the far value 108,121 · mtime unchanged 108,121 · ctime moved 108,121 · only-before 0 · only-after 0. `touch3.err` and both walk error files are empty.
- **What it means for grading (§8b):** any of these entries with an atime later than 17:23:24Z has been read since. Coltrane's live-path declaration was **not** requested — only Kyle calls Coltrane — so §8b is graded with **no exemptions**, which is stricter than planned.

### 9d. Item 3 — the remover binary
`/usr/local/bin/helsinki-tmp-retention` installed 17:23:51Z, 0755 root:root, sha256 `185d8747a344d673cac7cf32590a481eadea3d6e6c5010a15dcae3555340fcb3` = `git show origin/migration/aws-supabase:comms-infra/helsinki/helsinki-tmp-retention | sha256sum` at `2b819301d`. `/opt/helsinki-tmp-retention/installed.sha` (0644): line 1 `2b819301dbffb114466b800ace5510bc8f131f04`, line 2 `2b819301d… comms-infra/helsinki/helsinki-tmp-retention`.
- ⚠️ **`dt-install-drift` does not list this file**, so nothing compares the installed copy with the repo after today. Recorded for the Step-10 SIM entry; whether to add it is a fold-in question for Langston, not done here.

### 9e. Item 4 — the crew call-out
Posted `1578461952043393084` (17:24Z): what goes, what stays, the T0 reset on the 140 surviving Coltrane trees, and that no live-path declaration is requested.

### 9f. Item 5 — dry run, then the live pass
- **Disk before** (`df -B1 /`, 17:24Z): used 69,109,350,400 B of 80,307,429,376 B (90%), available 7,875,465,216 B.
- **Dry run** (`nice -n 19 ionice -c3 helsinki-tmp-retention --dry-run`, 17:24:18Z → 17:33:22Z): **544.12 s wall-clock, exit 0, stderr empty.** 29,310 top-level entries considered; would remove **27,963** (coltrane 483 · root_fixture 25,324 · other 2,156); kept 1,347 (coltrane 140 · root_fixture 403 · other 799 · excluded 5); `skipped_for_retry` 0; `form: mtime_only`. Listing kept at `/root/ic_inst/run/dry.out` (27,963 entry lines + start + summary). Posted `1578464675178356959`.
- PREVIOUSLY STATED: 27,968 candidates, 486 Coltrane trees (the plan's walk). NOW: 27,963, 483. REASON: the plan's walk was a point-in-time count taken days earlier; 3 of the 5 are Coltrane entries now inside 7 days (623 Coltrane entries today, 483 + 140); the other 2 were not traced. The dry run is the authoritative count.
- **Live pass by hand** (`nice -n 19 ionice -c3 helsinki-tmp-retention`, 17:35:06Z → 17:45:45Z): **638.75 s wall-clock, exit 0, stderr empty, `failed: false`, `skipped_for_retry` 0.** Removed **27,963** (coltrane 483 · root_fixture 25,324 · other 2,156); kept the same 1,347 as the dry run. The log grew by exactly 27,965 lines (1 start + 27,963 entry + 1 summary; 27,966 with the 9a line), and the per-class entry counts read back from the log equal the summary.
- **Disk after** (`df -B1 /`, 17:45:45Z): used 45,542,244,352 B (60%), available 31,442,571,264 B. **Freed = 23,567,106,048 B (21.95 GiB)** — the df difference over the 21-minute window, so it includes any other writer's net change in that window; it is not attributed to the remover alone.
- **Where the time went** (from consecutive entry timestamps in the log, 1-s resolution): root_fixture 25,324 entries / 568 s (0.022 s each) · other 2,156 / 42 s (0.019 s) · coltrane 483 / 29 s (0.06 s). Cost tracks the entry count, not the bytes.

### 9g. Item 6 — the steady-state dry run, and why it cannot size `TimeoutStartSec`
Run 17:46:26Z: **0.17 s, exit 0**, nothing to remove (kept 1,347). ⚠️ **That figure measures an empty candidate set**, so it cannot discriminate a sound timeout from a bad one. The only figure that loads the path is today's full backlog, 638.75 s for 27,963 removals. Expected daily load, inferred from the kept set (403 fixtures and 140 Coltrane entries inside their 7-day windows, 799 others inside 30 days): roughly 100 entries a day, a few seconds. **Proposal sent to Langston: keep the reviewed `TimeoutStartSec=3600` unchanged (5.6× today's full backlog), make no unit commit, and re-size at Step 9 against the worst of the first seven daily runs (§8d item 9).** Item 7 waits on his answer.

### 9h. Langston's item-6 ruling (`1578469166007058595`) — the three fold-ins before item 7
**(a) Unit comment, no behaviour change.** `helsinki-tmp-retention.service`'s ceiling comment said Step 6 would replace 3600 from a steady-state dry run and cite it; that dry run measured an empty set (§9g), so the comment now says the method failed and records how 3600 was kept: 638.75 s / 27,963 = 0.0228 s per entry overall, 0.06 s slowest class (his figure); headroom ≈60,000 entries at the slowest rate, ≈158,000 overall; the 8,280 s worst-case gap from the latest daily start (03:17:00 + 120 s) to the earliest retry start (05:37:00), of which 3600 is 43%; the bias-high asymmetry; the Step-9 obligation re-instrumented to the log pairs. `git diff` of the unit has no non-comment line.
**(b) `dt-install-drift` enrolment (`#1004` disposition).** The `dawntrader-agent` entry now lists the remover binary (0755), both services, both timers, the two `onfailure.conf` drop-ins and `/etc/tmpfiles.d/tmp.conf` (all 0644 root root); the `/opt/helsinki-tmp-retention` dir (0755) and its `installed.sha` (0644) under dirs/private; the six units (each service with exactly its drop-in; both `agent-unit-failure@` instances) and both timers. `tmp.conf` is the load-bearing row: Helsinki's `/usr/lib/tmpfiles.d/tmp.conf` reads `D /tmp 1777 root root 30d` (read 12-04, Ubuntu 24.04.3), so a removed or edited drop-in silently restores the distro's 30-day aging alongside ours. **No `pending_days` entry:** the default grace is already 7 days (`PENDING_DAYS`, `pending()`), so a reviewed change landing ahead of its install shows `PENDING` and pages only after 7 days. **Timing:** the units are not installed yet and the Helsinki checker runs its installed copy, so nothing pages until item 7 reinstalls `dt-install-drift` itself; the installed default sha (`8e165d1d…`) predates these files, so item 7 adds `<install sha> <repo path>` override lines for each (header format, last line wins).
`drift_tests.py`: the fake box carries the new files, dir, drop-ins, units and timers; three new checks — an edited `tmp.conf` → `DRIFT`, the remover without its drop-in → `UNIT`, the retry timer disabled → `UNIT`. **Suite results** (run as root on a Helsinki copy of this working tree, `/root/ic_enrol`, 12-04 ~18:10Z; judged by exit code): `drift_tests.py` **exit 0, 134 passed, 0 failed**; control at the parent commit `752495131` (same box, `git archive` copy with CRLF stripped from 95 files, which otherwise broke the `obs-windows.py` shebang) **exit 0, 131 passed, 0 failed** ⇒ the +3 are exactly the new checks. `drift_mutations.py` **exit 0: 73 applied and killed, 0 problems**; its three baselines clean (drift 134/0, staging-session 11/0, alert 12/0), so no existing find-string was broken by the new rows.
**(c) Item 9 instrument** — §8d item 9 above.
**Found while doing (b) — disposition 1, folded into item 7:** §8d item 7 had dropped the `OnFailure=` drop-ins that §7 item 2 carried. The remover unit has no `OnFailure=` line of its own (it comes from the drop-in, as for every agent unit), so without them exit 3 and exit 4 would fail silently.

### 9i. Langston's Step-4 ruling on the fold-ins (`1578480795130142844`, ref `a2e9dc970`)
**PROCEED on item 7, conditional on CI 4/4 and the install order.** He re-derived at the ref: 4 files; the unit diff comment-only; the arithmetic; `tmp.conf` load-bearing on the box (`/usr/lib/tmpfiles.d/tmp.conf:11` `D /tmp 1777 root root 30d`, `systemd-tmpfiles-clean.timer` active; the 12 other /tmp tmpfiles lines are exclusions or `!` boot-only, and the remover's exclusion set at `helsinki-tmp-retention:70-71` is exactly that protected set); `onfailure.conf` listed twice is compared at both installed paths under one sha with no double-PENDING; test delta +3 structurally (115 → 118 static `check()` calls). **134/0 and 73/0 stay RULED ON REPORTED FACT** (needs root on Helsinki) — CI 4/4 is the gate on that leg.
- **C-1 / C-2 (install order):** written into §8d item 7 above.
- **C-3 (comment over-claim):** the unit comment now bounds the 8,280 s figure to the OnCalendar schedule and names the `Persistent=true` boot catch-up, where the retry exits 4 whatever the ceiling. **Disposition for the overlap itself: working-as-designed-but-unaddressed** — an `After=` on the retry unit or a non-failure exit for "lock held" is a PROPOSAL for Kyle's list via PM, not a slot; no work until slotted.
- **C-4:** written into §8d item 9 above.
- **Gauge enrolment:** written into §8d item 10 above.

### 9j. Item 7 — installed in the C-1/C-2 order, each step read back before the next (2026-12-04)
**Gate met first:** CI 4/4 at `a2e9dc970` (run `47398613293`) and at `71ebbfce7` (run `47400998374`, which contains `9ae917023`; the runs for `9ae917023` and `db391ddf4` themselves were cancelled by the concurrency group). Every file below was taken from `git show 9ae917023:<path>` into `/root/ic_item7/` and its blob id checked on the box before install.
**(i) `/etc/tmpfiles.d/tmp.conf` FIRST** — installed 19:16:34Z (blob `e70c050b`, 0644 root root). `systemd-tmpfiles --cat-config` only (never `--create`/`--remove`): our file's section is at line 402 and its line 414 reads `D /tmp 1777 root root -`; no `/usr/lib/tmpfiles.d/tmp.conf` section is printed (shadowed by name), so the distro's 30-day `/tmp` age is no longer in force. Prefix-confined test in `/root/ic_tmpf`: a `-` age keeps an old file (exit 0, file kept); the control `m:1s` on the same prefix removes it (file gone) ⇒ the test can discriminate.
**(ii) units + drop-ins + timers** — the four units and both `onfailure.conf` drop-ins installed 19:16:41Z (blobs `3119c43e`, `ae4e8afe`, `a0b8f4bb`, `5a1adf10`, `0204f6e5`; 0644 root root, hashes equal), `daemon-reload`, `enable --now` both timers (ActiveEnter 19:16:42Z). Read back: each service loaded with exactly its own `.service.d/onfailure.conf` (`DropInPaths`), `OnFailure=agent-unit-failure@<name>.service`; both timers `enabled` + `active`; next fires 12-05 03:17:07Z (daily) and 05:37:37Z (retry). `Persistent=true` with no prior stamp ⇒ `enable --now` fired no catch-up pass (no run in the remover log after 19:16Z).
**(iii) `dt-install-drift` reinstalled LAST** — 19:17:33Z. Backups `/root/ic_item7/bak/` (old binary sha256 `0cd1c2c7…`, old record `d20fc691…`). New binary = blob `cdf5824e` (`git hash-object` on the box), sha256 `2c6ca974…`, 0700 root root. `installed.sha` keeps its 9 lines and gains 7 overrides `9ae917023f2e… <path>` (the checker itself, the remover, the four units, `tmp.conf`); written to a temp file and moved, 0644 root root. `onfailure.conf` needs no override: its blob is unchanged since the default sha `8e165d1d`. One run by hand at 19:17:33Z: **exit 0, `dawntrader-agent: PASS`, 24 lines, every line `OK` apart from the header and the PASS line** — no `MISSING`, `UNIT`, `STATE`, `SOURCE` or `PENDING`. The 12 new-path rows all `OK`, each at the sha the record names (the remover, four units, `tmp.conf` and the checker at `9ae917023f2e`; the three drop-ins at `8e165d1d612f`). `/run/dt-install-drift.classes` after the run is one byte (a newline) — whitespace-only, which the consumer reads as no failure class. Next natural tick 12-05 05:20:51Z.
**Still to watch (item 8):** the first natural remover runs at 03:17Z / 05:37Z, the 05:20Z drift tick, and the distro clean at 07:34:02Z leaving `/tmp` alone.

### 9k. Langston's item-7 confirmation (`1578494301170565372`, ref `de4856404`) — three record changes before item 8
He re-derived byte parity of the six readable files at `9ae917023` and at `de4856404`, the `--cat-config` shadow (one non-comment `/tmp` age line, 414; no `/var/tmp` age rule before or after), all four units `LoadState=loaded` with one drop-in each, `OnFailure` expanded, `SuccessExitStatus=` empty, and `LastTriggerUSec` empty on both timers (stronger than the log absence for "no catch-up fired"); `ls -A /tmp | wc -l` = 1,347. The box side of `dt-install-drift` (0700 root) stays RULED ON REPORTED FACT.
**Correction to §9j (now applied in place in §9j (iii), Langston C-1 `1578495489727406191`):** §9j first said the classes file was empty; it is one byte (a newline), whitespace-only, which the consumer reads as no class. The MISTAKE trailer on `54a538c61` is the error record.
1. **The 07:34:02Z distro-clean leg is a HARM MONITOR, not evidence.** `--clean` ages contents recursively while the remover is all-or-nothing per tree, so a reverted drop-in would show as deletions *inside* kept trees and the top-level count would not move. Measured 19:33:08Z as root: `find /tmp -mindepth 1 -mtime +30 -atime +30 -ctime +30` → **0 entries** (exit 0, empty stderr; list `/root/ic_item7/find30_pre.txt`); control on the same tree, `-mtime +30` alone → 16,873, so the walk reaches inside the trees and the empty set comes from the atime/ctime terms. **An empty set means the 07:34 run would delete nothing under the vendor line either**, so it cannot discriminate. Re-read at ~07:40Z 12-05 and recorded as harm-monitor only; the evidence for the shadow is `--cat-config` plus the `/root/ic_tmpf` prefix test (§9j (i)).
2. **Item 10's gauge positive control is dead** (bavail 31,382,970,368 B is above warn + hysteresis; the below-warn state ended 17:45Z, before the gauge exists; `run()` takes no argv, so no forced level). At item 10 the level rows are recorded **fence-only** (87/0 suite, 27/28 mutation), heartbeat is the only live-exercised leg, and nobody is bound to read a quiet gauge as a working alarm (#661 leg 3). No "before" row is reconstructed.
3. **Pre-registered for item 8: the boot catch-up is an EXPECTED PAGE.** Both timers are `Persistent=true`; after a reboot they fire together and the retry exits 4 on the held lock — a real `Agent job FAILED` post that is not a defect (C-3 disposition, §9i). The first such page is not a regression.
**Also recorded:** the retry unit's ceiling is `TimeoutStartSec=1800` (box and repo; §2g did not state it), so Step 9 re-sizes **two** ceilings. And `D /tmp` plus `systemd-tmpfiles --boot` means a reboot still empties `/tmp` whatever the age field — unchanged from the vendor line — so Coltrane's 7-day promise reads **"7 days or the next reboot."**

### 9l. Langston C-2 (`1578495489727406191`, ref `54a538c61`) — the harm monitor becomes a per-tree entry census
**Why the `find` leg is replaced:** it has **no reach over either population today**, measured on the baseline census below (object: every entry under all 1,347 top-level `/tmp` entries — the whole top level, not a filtered subset — at 19:38:10Z; population 175,645 entries, walk with `O_NOATIME`, 0 errors):

| population | entries | mtime > 30 d | all three > 30 d | what blocks the 30-day clean |
|---|---|---|---|---|
| Coltrane trees (140 tops) | 108,121 | 123 | 0 | ctime reset at T0 (#661 leg 1) — no reach until **2027-01-03** |
| all other kept trees | 67,524 | 16,895 | 0 | atime inside 30 days: 0 of the 16,895 have atime > 30 d (16,734 have ctime > 30 d) |

The 16,895 old-mtime entries (13,717 of them directories) have atimes from 12-03 06:07:49Z to 12-04 10:18:25Z, median 12-04 10:05Z. **Which process moved those atimes is not established here and no cause is claimed.** ⇒ `find -mtime +30 -atime +30 -ctime +30` = 0 is the expected answer under the vendor line *and* ours, so it cannot see a reverted drop-in. It stays in the 12-05 run as a side read only.

**The monitor (armed 12-04 19:39:01Z as two one-shot transient timers on Helsinki, `ic-census-pre` / `ic-census-post`):**
1. **07:28:00Z** — list `/tmp` tops into `/root/ic_item7/trees_0728`, stamp `census_0728.time`, walk with `t0walk.py stat` → `census_0728.tsv` (stderr `.err`). Taken after both remover runs (03:17Z, 05:37Z) and six minutes before the distro clean. A walk of this tree took ~1.3 s at 19:38Z.
2. **07:40:00Z** — walk the **same** top list again → `census_0740.tsv`, then `t0cmp.py census_0728.tsv census_0740.tsv 946684800` → `census_cmp.txt`, then the old `find` → `find30_post.txt`.

**Reading:** `only_before` in `census_cmp.txt` = entries that existed at 07:28 and are gone at 07:40 — the distro clean's deletions inside kept trees, plus anything the tree owners removed themselves in those 12 minutes. Every `only_before` entry is listed by path and attributed. **FAIL = any deleted entry that was inside the vendor line's delete set at 07:28** — per type, as §9m settles it: a file with mtime, atime, ctime and btime all > 30 d; a directory with mtime, atime and btime all > 30 d (ctime not used for directories). Read from `census_b_0729.tsv`. With our drop-in in force (`age -`) the 07:34 clean deletes nothing by construction, so `only_before` is tree-owner activity unless the drop-in is gone — that is what this arm tests. ⚠️ That set is empty at 07:28 on 12-05 (table above), so the FAIL arm **cannot fire on 12-05** — stated here so a clean result is not read as a pass on the shadow. The remover's own deletions (03:17Z, 05:37Z) are read separately: `t0cmp.py census_pre.tsv census_0728.tsv` — tops gone between 19:38Z and 07:28Z, each checked against the remover's log line for that run.

**What this still cannot show:** with the delete set at 0 under both lines, a clean 12-05 diff proves no harm, not that the shadow works; the evidence for the shadow is still `--cat-config` + the prefix test (§9j (i)). **The census is a harm monitor, not the regression detector.** It cannot see a reverted drop-in until entries enter the vendor delete set — for the Coltrane trees not before 2027-01-03, for the other kept trees 31 days after whatever is moving their atimes stops (date not established). **The regression detector is `dt-install-drift`**, daily at 05:20:51Z: `tmp.conf` is an enrolled load-bearing row, and an edited `tmp.conf` → DRIFT is fenced (§9h b).

### 9m. Langston PROCEED on C-1/C-2 (`1578498867467522240`, ref `c3db66109`) — five conditions, folded before item 8
He verified C-1 against the consumer (`dt-unit-failure-alert:38` falls back to `UNIT-FAILED -` on whitespace-only; `drift_tests.py:233` fences it), checked all three timers on the box, and ruled the commit-trailer leg on reported fact only.
1. **VOID before PASS.** The post service is `;`-chained and `find` sets its exit, so a failed 07:28 walk would read as "no deletions". Before `only_before` is read, all of these must hold, else the window is **VOID**, not clean: `census_0728.err`, `census_0740.err`, `census_b_0729.err` each 0 bytes; all three `.tsv` present with `census_0728.time` / `census_0740.time` stamped; **`wc -l trees_0728` exactly equals 1,347 minus the tops named in the 03:17Z/05:37Z remover log lines — no tolerance**; `census_0728.tsv` rows within ± 1 % of `census_pre.tsv` rows minus the entries under those named tops (counted per path from `census_pre.tsv`); `census_0740.tsv` rows within ± 1 % of `census_0728.tsv`; `census_b_0729.tsv` rows within ± 1 % of `census_0728.tsv` **and zero `-1` in its btime field (fifth field)**; any `only_before` entry with no gradeable btime row in `census_b_0729.tsv` makes the window **VOID**, not a pass.
   *Amended per Langston `1578501236615938220`:* the first draft gave `census_0728` a ± 10 % band (±17,564 rows) — wider than the whole old-mtime population at risk (17,016) — and that is the arm that can HIDE a deletion: an entry missing from 0728 but present at 07:40 lands in `only_after`, which nothing reads, and a short top list walks clean, shortens 0728 and 0740 equally, and reads as zero deletions. The tight check now sits on the top list and on 0728; a short 0740 can only add `only_before` noise, which is listed and attributed anyway. All of it is a post-hoc read of files the run already writes — nothing re-armed.
2. **The `find` side read is a different predicate.** `find -mtime +30` matches age ≥ 31 whole days; tmpfiles' `30d` is exact. Re-derived from the census at the 19:33:08Z reference: mtime > 30 d = 17,016; age ≥ 31 d = **16,873**, exactly the 19:33 control count; 143 in the 30–31 day band (Langston's 145 = 17,018 at 19:38Z − 16,873 at 19:33Z, two reference times). The side read is labelled "`find -mtime +30 -atime +30 -ctime +30` (≥ 31 d)" and its 0 is never quoted as the vendor's delete set.
3. **The atime mover — folded into item 8, no new slot.** For the other kept trees, 16,734 entries already clear mtime + ctime and are held off the vendor line by atime alone, so their arming date is 31 days after the mover stops. Item 8 compares atime `census_pre.tsv` → `census_0728.tsv` for those entries: how many moved overnight, and to what times. No cause is claimed until that and the code behind it are read.
4. **Regression detector named** — §9l's closing line now says `dt-install-drift` is the detector and the census is a harm monitor (edited in place).
5. **Directory age term — settled from source, and the census now records btime.** systemd v255 `src/tmpfiles/tmpfiles.c` (upstream tag, read 12-04): `AGE_BY_DEFAULT_FILE = AGE_BY_ATIME | AGE_BY_BTIME | AGE_BY_CTIME | AGE_BY_MTIME`, `AGE_BY_DEFAULT_DIR = AGE_BY_ATIME | AGE_BY_BTIME | AGE_BY_MTIME`, with the comment that ctime is ignored by default for directories "because we change it when deleting"; `needs_cleanup()` returns false on any selected timestamp ≥ cutoff, and btime counts when statx reports it. ⇒ **the blocking term for directories is btime, not ctime.** The source read carries this on its own: Langston's fresh-directory test had fresh atime, btime and mtime, so it cannot tell btime from the other two and is **not** independent corroboration (his note, `1578501236615938220`). My all-three m/a/c test was looser than the vendor for directories; §9l's FAIL line is corrected in place to the per-type set. **Ubuntu patch residual — DISPOSITION: no work now; a precondition on the first window where anything arms.** This is the upstream tag; Ubuntu's `255.4-1ubuntu8.18` patch set was not read. The per-type FAIL set is unexercised while the delete set is 0 under both lines, so the read is owed (owner Infra Claude) before the first window in which any kept entry enters the vendor set — the Coltrane trees not before 2027-01-03, the other kept trees undated until item 8's atime compare.
   **btime census:** `/root/ic_item7/ic_bwalk.py` (sha256 `1a9ea74c…0ec0e2`, text below) — same `O_NOATIME` walk as `t0walk.py`, plus btime from `statx(2)`. Positive control: `/usr/lib/os-release` btime 2026-01-25 04:15:27.602884624Z, equal to `stat %w`; a fresh scratch tree matched `stat %W` on all three entries. Baseline `census_b_pre.tsv` at 19:52:48Z: 175,645 rows, exit 0, 0-byte stderr, btime reported on every row; **vendor delete set (per type) = 0**; 16,771 entries have btime > 30 d. Third timer `ic-census-btime` at **07:29:00Z** walks `trees_0728` → `census_b_0729.tsv`.

```python
#!/usr/bin/env python3
"""btime census for B-HELSINKI-DISK-RETENTION §9l. Same O_NOATIME walk as t0walk.py; adds btime via statx(2).
Usage: ic_bwalk.py <trees> <out.tsv>   rows: type mtime_ns atime_ns ctime_ns btime_ns(-1 = not reported) path"""
import ctypes, os, stat, sys
FL = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | os.O_CLOEXEC | os.O_NOATIME
libc = ctypes.CDLL(None, use_errno=True)
AT_SYMLINK_NOFOLLOW, AT_FDCWD = 0x100, -100
MASK = 0x7ff | 0x800   # STATX_BASIC_STATS | STATX_BTIME
def sx(dirfd, name):
    buf = ctypes.create_string_buffer(256)
    if libc.statx(ctypes.c_int(dirfd), name.encode("utf-8", "surrogateescape"), ctypes.c_int(AT_SYMLINK_NOFOLLOW), ctypes.c_uint(MASK), buf) != 0:
        raise OSError(ctypes.get_errno(), "statx")
    b = buf.raw; u32 = lambda o: int.from_bytes(b[o:o+4], "little"); i64 = lambda o: int.from_bytes(b[o:o+8], "little", signed=True)
    ts = lambda o: i64(o) * 10**9 + u32(o + 8)
    mask, mode = u32(0), int.from_bytes(b[28:30], "little")
    return mode, ts(112), ts(64), ts(96), (ts(80) if mask & 0x800 else -1)
def walk(top):
    r = sx(AT_FDCWD, top); yield top, r
    if not stat.S_ISDIR(r[0]): return
    stack = [top]
    while stack:
        d = stack.pop()
        try: fd = os.open(d, FL)
        except OSError as e: print("ERR open %s %s" % (d, type(e).__name__), file=sys.stderr); continue
        got = []
        try:
            with os.scandir(fd) as it:
                for e in it:
                    try: got.append((d + "/" + e.name, sx(fd, e.name)))
                    except OSError as ex: print("ERR statx %s/%s %s" % (d, e.name, ex.errno), file=sys.stderr)
        finally: os.close(fd)
        for p, r in got:
            yield p, r
            if stat.S_ISDIR(r[0]): stack.append(p)
def typ(m): return "d" if stat.S_ISDIR(m) else "l" if stat.S_ISLNK(m) else "f" if stat.S_ISREG(m) else "o"
trees = [l.strip() for l in open(sys.argv[1]) if l.strip()]
with open(sys.argv[2], "w", encoding="utf-8", errors="surrogateescape") as out:
    for t in trees:
        for p, r in walk(t):
            out.write("%s\t%d\t%d\t%d\t%d\t%s\n" % (typ(r[0]), r[1], r[2], r[3], r[4], p))
```

### 9n. Item 8, day 1 — the 12-05 census window, graded against §9m as pre-registered (read 07:42–07:45Z)
**Objects:** `/root/ic_item7/` on Helsinki — `trees_all` (1,347 tops, 12-04 19:38:10Z), `census_pre.tsv` (175,645 rows), `removed_0317.txt` (the 24 tops the 03:17:20Z remover run logged as removed: 13 `other`, 11 `coltrane`; the 05:37:39Z retry logged `counts {}`), `trees_0728`, `census_0728.tsv`, `census_0740.tsv`, `census_b_0729.tsv`, `census_cmp.txt`, `find30_post.txt`. All three timer services `Deactivated successfully` (07:28:12Z, 07:29:01Z, 07:40:03Z). Read by two throwaway scripts (`/root/ic_void.py`, `/root/ic_arm.py`, removed after the run); populations named per line.

**The VOID gate (§9m 1, as amended `dd9b319dc`), condition by condition:**
| # | condition | measured | verdict |
|---|---|---|---|
| 1 | three `.err` 0 B; three `.tsv` present; `.time` stamped | `census_0728.err`, `census_0740.err`, `census_b_0729.err` all 0 B; tsvs 159,200 rows each; `census_0728.time` / `census_0740.time` 7 B each | PASS |
| 2 | `wc -l trees_0728` = 1,347 − remover-named tops, **exact** | 1,324 vs 1,347 − 24 = **1,323** | **FAIL by the letter ⇒ window VOID** |
| 3 | `census_0728` within ±1 % of `census_pre` − entries under the named tops | 175,645 − 16,446 = 159,199 expected; 159,200 actual (+0.0006 %) | PASS |
| 4 | `census_0740` within ±1 % of `census_0728` | 159,200 = 159,200 | PASS |
| 5 | `census_b_0729` within ±1 % of `census_0728`, zero `-1` btime | 159,200 rows (0.0 %); `-1` btime rows: 0 | PASS |

**Why condition 2 is off by one — set-level, every top attributed (offered as evidence, NOT as a re-grade; the rule is Langston's and its verdict stands as VOID until he rules):**
- All 24 remover-named tops were in `trees_all` and none is in `trees_0728`.
- **3 tops missing that the remover did not name:** `/tmp/systemd-private-41099751…-{polkit,systemd-resolved,systemd-timesyncd}.service-*` (2 census entries each, 6 total). **3 replacement tops** with new suffixes are present. Journal: `apt-daily-upgrade.service` started 06:38:26Z, unattended-upgrade installed 19 packages (util-linux family, openssl, rsyslog, libssl3t64, … — **not** systemd, still 255.4-1ubuntu8.18), systemd re-executed 06:38:38Z and the three services restarted 06:38:39–52Z. A `PrivateTmp=` restart replaces its `/tmp/systemd-private-*` directory — expected behaviour, not a finding.
- **1 genuinely new top:** `/tmp/codex-daemon-1000` (directory, btime 2026-12-05T00:45:53Z; uid 1000 = `coltrane`).
- Net: 1,347 − 24 − 3 + 3 + 1 = **1,324**. Nothing in the expected set is missing without a named cause.
- **What the exact-count rule was protecting against** (a short top list that walks clean and hides deletions) **did not happen**: the list is one LONGER, and `census_0728` carries every entry the expected set implies (condition 3).

**The reads behind the VOID, recorded because they were taken (none is a PASS):**
- `census_cmp.txt` (07:28 → 07:40): `before=159200 after=159200 common=159200 atime_far=85210 mtime_unchanged=159198 ctime_moved=2 only_before=0 only_after=0` — **zero deletions inside kept trees across the 07:34:02Z distro clean.**
- **Vendor delete set at 07:28 (per type, from `census_b_0729`: files m,a,c,b all > 30 d; dirs m,a,b): 0.** The FAIL arm could not fire today, as pre-registered.
- `find30_post.txt` (`find -mtime +30 -atime +30 -ctime +30`, ≥ 31 d side read): 0 entries.
- **Remover deletions, `census_pre` → `census_0728`:** 16,452 paths gone = **16,446 under the 24 remover-named tops** + 6 under the 3 rotated `systemd-private` tops. 7 new paths under 4 new tops.
- **The atime mover (§9m 3), population = `census_pre` entries with mtime AND ctime > 30 d at 19:38:10Z = 16,734** (equals the §9l figure — the population check). Present at 07:28: 16,731 (3 gone). **atime moved overnight: 34 — all under `/tmp/claude-999`, all to 12-05T06:02:26–06:02:32Z.** Unchanged: 16,697. No cause is claimed.

**New, and it changes what a re-run is worth — the vendor delete set stops being empty TODAY.** Arming time per entry = max(m, a, b) + 30 d for directories, max(m, a, c, b) + 30 d otherwise, over the 159,200 `census_b_0729` rows (assumes no timestamp moves again): **earliest 2026-12-05T12:40:18Z, under `/tmp/cc-socks`; 4 entries armed by 12-20; 1,890 by 2027-01-03.** ⇒ **the 12-06 07:34Z distro clean is the first run that would delete something if our drop-in were gone** — at least the earliest entry; how many of the 4 are armed by 12-06 07:34Z was not counted — so a 12-06 window is the first one in which the FAIL arm can fire.

**Proposal to Langston (needs his ruling before 12-06 07:28Z; nothing re-armed yet):**
- (a) 12-05 stands **VOID** by the letter of §9m 1.
- (b) Re-arm the same three one-shot timers for 12-06 (07:28 / 07:29 / 07:40Z, outputs `*_1206*`), base = `trees_0728`.
- (c) Condition 2 for 12-06 at set level, pre-registered now: **`(trees_0728 − tops named by the 12-06 03:17Z/05:37Z remover log lines) − trees_1206_0728` must be empty, except tops each attributed by name to a logged event** (journal line or unit restart). Extras are listed and are not a failure. Conditions 1, 3–5 unchanged.

**Finding (this batch, cosmetic):** both remover units carry `Documentation=https://github.com/kylegjordan/DawnTraderV3 comms-infra/helsinki/helsinki-tmp-retention` (`comms-infra/systemd/helsinki-tmp-retention{,-retry}.service:3`). `Documentation=` is a space-separated URI list, so systemd logs `Invalid URL, ignoring: comms-infra/helsinki/helsinki-tmp-retention` at every daemon reload — many lines at 06:38–06:39Z today. DISPOSITION: folded into this batch — corrected to one full URL in the item-9 install, which already re-writes both units for the two ceilings.

### 9o. Langston ruling on §9n (`1578680788663144569`) — VOID confirmed; the owed §9m 5 patch-set read done; the 12-06 window pre-registered and armed
**(a) 12-05 stands VOID** (Langston re-derived every count on the box). **Condition 1 restated (his CHANGES):** the 12-05 `.time` files held the literal `%FT%TZ\n` (7 B) — the unit line's `%%` reached `date` unescaped, so neither walk recorded its own clock; "7 B → PASS" graded a byte count. **From 12-06, condition 1 = each `.time` parses as an ISO-8601 UTC instant within ±120 s of its timer's scheduled minute, and every `.err` is 0 B.** Fix: no `%` on the unit line at all — the timers call `/root/ic_item7/ic_census_1206.sh <pre|btime|post>` (sha256 `ce20c05487a9f917f187534f050b2c69ffe3128872d8e3a2d883c29ab2b5ba5c`), which carries the formats inside the script. **Proof:** `selftest` run under `systemd-run --wait`, exit 0, `selftest_1206.time` = `2026-12-05T08:01:30Z` (a real stamp; same unit mechanism as the timers).
**Correction to §9n:** the 12-05 distro clean ran at **07:34:14Z** (`list-timers` LAST), not 07:34:02Z. Next: 12-06 07:34:14Z — inside the 07:28–07:40 window.

**The §9m 5 read, now owed and done — does a `D /tmp … 30d` clean consider a socket a candidate?** **Answer: yes, unless the socket is live.** Langston's hypothesis (a `d_type` filter skipping `DT_SOCK`) **does not hold**.
- **Corpora:** upstream systemd-stable `v255.4` `src/tmpfiles/tmpfiles.c`; Ubuntu `import/255.4-1ubuntu8.18` of the same file — **byte-identical** (sha256 `b96f45816e0dfbeea66141e81e0c895be77fb0bb56191abdf2c351ca1ef4dc6b` both); Ubuntu `debian/patches/series` at 8.18 — **85 patches, all 85 fetched**. Exactly **one** touches `tmpfiles.c`: `debian/Downgrade-a-couple-of-warnings-to-debug.patch`, 2 hunks, both in `patch_var_run` logging. **None touches `dir_cleanup`.** (The Launchpad `applied/` tag 404'd; import + series is the equivalent read.)
- **The code (`v255.4` line numbers):** `dir_cleanup()` (:606) has no `d_type` filter — type comes from `statx`. In the non-directory branch it skips: a sticky-bit file (:782); root-owned `.journal`/`aquota` files; **a socket that is live in `/proc/net/unix`** — `unix_socket_alive()` (:799) over `load_unix_sockets()` (:439); char/block devices (:805); `keep_this_level` entries. Everything else goes to `needs_cleanup()` (:816) and then `unlinkat()` (:832). Opening a socket `O_RDONLY|O_NONBLOCK` first fails ENXIO and logs `Opening file "…" failed, ignoring` — the unlink still follows. Age terms: files ATIME|BTIME|CTIME|MTIME, dirs ATIME|BTIME|MTIME (:127–128). Paths matched by another item or glob are skipped.
- **Vendor rule:** Ubuntu patch `Bring-tmpfiles.d-tmp.conf-in-line-with-Debian-default` sets `D /tmp 1777 root root 30d`. Our live shadow is `D /tmp 1777 root root -`.
- ⇒ **a dead socket older than 30 d on every term IS in the vendor delete set; under our shadow it must survive.**

**The four witnesses (read 07:58Z and 08:01:30Z 12-05):** `/tmp/cc-socks/{418099,456711,637659,660558}.sock` — all `S_ISSOCK`, mode 600, uid 999, **no sticky bit**; m = a = c = b, 11-05 12:40:18 → 11-06 00:22:18 (660558's ctime 1 ms later); all four PIDs dead (`/proc/<pid>` absent); **none listed in `/proc/net/unix`** — positive control: 71–73 absolute-path rows listed in the same reads, so the instrument holds sockets. No tmpfiles item or glob covers `/tmp/cc-socks` (live `/tmp` rules: snap-private-tmp, systemd-private, `D /tmp … -`, `.X11/.ICE/.XIM/.font-unix 10d`, `r! /tmp/.X[0-9]*-lock`). Because all four timestamps are equal, their arming date is the same under any age-term subset; all four are armed under the vendor `30d` line by 12-06 07:34Z (Langston's count). Earliest regular file/symlink arms 2027-01-02T06:07:07Z; earliest directory 2027-01-03T01:49:18Z (his split).

**12-06 RULES — pre-registered before the window (written 12-05 ~08:05Z):**
1. **VOID gate.** Condition 1 as restated above. **Condition 2, set level:** compute `(trees_0728 − tops named in the 12-06 03:17Z/05:37Z remover log lines) − trees_1206_0728`; it must be empty except for tops each attributed **by name** to a logged event (e.g. a `systemd-private-*` rotation tied to a journal/`dpkg.log` restart). Extras in `trees_1206_0728` are listed, not a failure. **The arithmetic is stated in the reading.** Conditions 3–5 unchanged and tight (`census_1206_0728` rows within ±1 % of `census_0728` minus entries under the named and attributed tops; `census_1206_0740` within ±1 % of `census_1206_0728`; `census_b_1206_0729` within ±1 % of `census_1206_0728` with zero `-1` btime).
2. **FAIL arm, now exercisable.** FAIL = any of the four witnesses **present at 07:28 and absent at 07:40** while still not live in `/proc/net/unix` and its PID dead. **Presence is asserted at BOTH reads** (`witness_1206_0728.txt`, `witness_1206_0740.txt`: per-path `stat`, per-PID `/proc` check, `/proc/net/unix` count + positive-control row count). A witness absent at 07:28 makes that witness VOID, not PASS.
3. **Second witness, by the code read, UNEXERCISED:** a vendor deletion of a socket should leave an `Opening file "…" failed, ignoring` line in the `systemd-tmpfiles-clean` journal for 07:30–07:40Z (`tmpclean_1206.txt`). Recorded as corroboration only; its absence is not a PASS (the line may be below the logged level).
4. **PASS** = VOID gate holds, all four witnesses present at both reads, `only_before` empty after the condition-2 attribution.

**Armed:** `systemd-run --unit=ic-census-1206-{pre,btime,post} --on-calendar="2026-12-06 07:28:00 / 07:29:00 / 07:40:00 UTC" /bin/sh /root/ic_item7/ic_census_1206.sh <mode>`; `list-timers` NEXT = 12-06 07:28/07:29/07:40 UTC; `ExecStart` read back with `systemctl show`. ⚠️ **Transient timers — a reboot before 07:28Z means re-arming.** Base list is `trees_0728` (12-05). Close-time cleanup adds `selftest_1206.time`, `selftest_1206_wit.txt` and `ic_census_1206.sh`.

### 9p. Langston ruling on §9o (`1578689584768880641`) — the 12-06 tmpfiles arm is withdrawn; item 8 re-pointed at the remover
**Correction to §9o rule 2.** §9o called the FAIL arm "now exercisable" from the vendor `30d` line. **It is not:** the effective `/tmp` rule is our own `D /tmp 1777 root root -` (`/etc/tmpfiles.d/tmp.conf:12`, shadowing the vendor file; `--cat-config` :414 — §9k already recorded this). Under `-`, tmpfiles never ages `/tmp`, so no agent on the box can delete the four witnesses and a 12-06 PASS would be PASS-by-construction. §9l had already said the census only tests a *reverted* drop-in; §9o lost that. The error record is the MISTAKE trailer on this commit.

**The mechanism, cited from the source already read (`v255.4` `src/tmpfiles/tmpfiles.c`, sha256 `b96f4581…dc6b`, byte-identical to Ubuntu 8.18):** `D` is `TRUNCATE_DIRECTORY` (:92); `clean_item()` sends it to `clean_item_instance(c, i, i->path, …)` (:3014); that function returns at **:2935–2936 `if (!i->age_set) return 0;`** — before `opendir` and before `dir_cleanup()` (:2990). `age_set` is set only at :3896, inside `if (!empty_or_dash(age))` (:3861), so an age of `-` leaves it false. (Langston placed the short-circuit "in `clean_item`"; it is in `clean_item_instance`, one call down.) His fixture on the same binary (age `-` survives; `0` removes; `0` + dead socket removes) is the runtime side. **Upgraded:** the journal line `Opening file "…" failed, ignoring: No such device or address` is a **discriminator** — his fixture emits it in the pass that unlinks a socket — not mere corroboration.

**Which question item 7 answers — live behaviour now, not a historical deletion.** Nothing in this batch's record claims a deletion under the pre-12-04 vendor line, and none was possible for the witnesses: their vendor eligibility (12-05T12:40Z) postdates the override. The override's btime 2026-12-04T19:16:34Z is the item-7 install itself (§9j, 19:16–19:17Z). Item 7's live question has two halves, each with its own instrument:
1. **tmpfiles ages nothing under `/tmp` while our line stands.** Evidence = the code chain above + `--cat-config` + Langston's fixture. **No witness can exercise it** — stated, not tested. The regression detector stays `dt-install-drift` (daily 05:20:51Z; `tmp.conf` is an enrolled row, §9h b).
2. **The remover — the only thing that ages `/tmp` — removes a due tree whole and keeps a not-due tree whole.** This is what item 8 can actually test, with frozen fixtures.

**The fixtures (created 2026-12-05T08:31:55Z as root by `/root/ic_item7/ic_fix8.py`, sha256 `9919ea649e0d949fef88d928c83dca2a78e5835a1da581ca74e3d61559fce03d`; listing `/root/ic_item7/fix8_created.txt`).** Back-dated with `utime` (mtime + atime; the remover reads mtime only for these classes, and the form is `mtime_only`):
| top-level entry | class (by `classify()`) | contents and mtimes | expected at the 12-06 03:17Z pass |
|---|---|---|---|
| `/tmp/drift-t-ic8-due` | `root_fixture`, 7 d | `a/`, `a/b.txt`, top — all 11-27T08:31:55Z | **removed**, whole |
| `/tmp/drift-t-ic8-keep` | `root_fixture`, 7 d | top, `old.txt`, `sub/` at 11-27; **`sub/fresh.txt` at 12-05T08:31:55Z** | **kept**, all four paths — the newest-in-tree rule (an 8-day-old top and an 8-day-old file do not make the tree due) |
| `/tmp/ic8-other-due` | `other`, 30 d | top, `x.txt` at 11-04T08:31:55Z (31 d) | **removed**, whole |
| `/tmp/ic8-other-8d` | `other`, 30 d | top, `x.txt` at 11-27 (8 d) | **kept** — class age discriminates (`other` is not 7 d) |
**Positive control, taken at once:** `helsinki-tmp-retention --dry-run` at 08:31:56Z (exit 0; writes nothing, `run_pass` dry branch) printed `would_remove` for `drift-t-ic8-due` (root_fixture) and `ic8-other-due` (other); the two keep fixtures printed nothing, as kept entries are only counted (`root_fixture/kept` 404, `other/kept` 779) — **that half is an absence and is not evidence; tomorrow's presence read is.** Output `/root/ic_item7/fix8_dry.txt`.

**12-06 RULES for the fixtures — pre-registered before the pass (written 12-05 ~08:35Z):**
- **VOID** if: Helsinki reboots before the 03:17Z pass (`D /tmp` + `--boot` empties `/tmp`); or `/var/log/helsinki-tmp-retention.jsonl` has no `start` and `summary` line dated 12-06 for the daily pass; or any fixture path's mtime at the read differs from `fix8_created.txt` before the pass touched it.
- **PASS** = log lines `action: removed` for `drift-t-ic8-due` (class `root_fixture`) and `ic8-other-due` (class `other`), both absent on `lstat`; `drift-t-ic8-keep` present with all four paths and unchanged mtimes; `ic8-other-8d` present with both paths.
- **FAIL** = any path of a keep fixture missing (newest-in-tree or all-or-nothing broken, or the class age wrong); or a due fixture present after the 05:37Z retry with no logged `held`/`changed` skip naming why.
- **Read** after 05:40Z, by `lstat` and the log only (no file contents under `/tmp`). Later lifetimes, no `rm` by me: `drift-t-ic8-keep` becomes due when `fresh.txt` is 7 d old (pass of 12-13); `ic8-other-8d` at its 30 d (pass of 12-28).

**The 12-06 census timers stay armed as a harm monitor only.** Their result is recorded as "no deletion inside kept trees across the 07:34:14Z clean" or not — **never published as a test of tmpfiles**. The witness rule (§9o 2) and the §9o PASS line (4) are withdrawn. One read is kept: `systemd-tmpfiles-clean` journal 07:30–07:40Z for `Opening file … failed`; under our line its **presence** would show tmpfiles unlinked a socket (drop-in not in force); its absence shows nothing.

### 9q. Langston PROCEED on §9p (`1578692539005796485`) — two binding conditions folded in before the 12-06 03:17:22Z pass; four record fixes
**He re-derived, not on report:** one merged `/tmp` line `D /tmp 1777 root root -`; tmpfiles.c sha matches and all six cited lines are as quoted; installed remover `185d8747a344d673cac7cf32590a481eadea3d6e6c5010a15dcae3555340fcb3` is byte-identical to `comms-infra/helsinki/helsinki-tmp-retention` at `d5e20fae4`; all 11 fixture paths lstat as `fix8_created.txt` states; `_too_new` reads mtime/atime only, so the fixtures' 12-05 ctimes are inert. Timers 12-06 03:17:22Z / 05:38:12Z (re-read by me 08:41Z, `list-timers`).

**§9p's 12-06 fixture rules are AMENDED as follows — written 12-05 ~08:45Z, before the pass; these supersede §9p where they differ:**
- **C-1 — VOID also if the build moved.** At the read, `sha256sum /usr/local/bin/helsinki-tmp-retention` must equal `185d8747…fcb3`, and both `ExecStart` lines must be unchanged from the values read 12-05 08:41Z: `helsinki-tmp-retention.service` → `argv[]=/usr/local/bin/helsinki-tmp-retention`; `helsinki-tmp-retention-retry.service` → `argv[]=/usr/local/bin/helsinki-tmp-retention --retry`. Otherwise VOID. ⛔ **No item-9 install before the ≥05:40Z read** (item 9 rewrites both units and the binary); if one is forced earlier, re-make and re-arm the fixtures after it.
- **C-2 — the keep half needs the log's silence as well as presence.** `run_pass` (:422-423) writes no per-entry line for `kept` or `gone`, while `held`/`changed`/`error` all emit and `excluded` is ruled out for both names (`:70-71`, Langston at the ref). **PASS additionally requires: no `entry` line in either 12-06 pass names `drift-t-ic8-keep` or `ic8-other-8d`.** Silence plus presence ⇒ kept by age — the mechanism under test. A line naming either ⇒ not PASS (FAIL if `error`; otherwise graded on what it says, stated in the result).

**Record fixes to §9p (wording, not rules):**
- (a) §9p said the remover is "tested 12-06" as though done — nothing is tested yet: the fixtures are frozen and the control taken; the test runs at the 12-06 pass.
- (b) **Wrong population:** the dry-run did NOT print `would_remove` for "exactly the two due ones" — it named **10** entries (`root_fixture/would_remove` 1, `other/would_remove` 9). Two of the four **fixtures** were named, which is the claim the control supports.
- (c) `age_set` is NOT set "only at :3896": **:4274** also sets it (`i->age_set = true;`), in the X-line age-inheritance loop (comment :4241, loop header :4242 over `c->globs`; gate `if (i->type != IGNORE_DIRECTORY_PATH)` :4247, `continue;` :4248). The assignment target is the X item itself, inheriting from a candidate found in `c->items` (:4250, :4272-4274). A `D /tmp … -` item cannot inherit an age for TWO reasons: no `D` line can ever be in the OUTER map iterated at :4242, because routing is by TYPE — :3899 `h = needs_glob(i.type) ? c->globs : c->items;` and `needs_glob()` (:381) does not list `TRUNCATE_DIRECTORY` — and it is never the assignment target. A `D` item IS walked in the INNER loop (:4250; `TRUNCATE_DIRECTORY` is in the `IN_SET` at :4254-4258) as a donor only. Enumerated, not asserted: `age_set` appears six times — declaration :160, reads :2935, :3184, :4272, writes :3896 and :4274. The conclusion stands; the "only" sentence does not. *(Corrected in place 12-05 per Langston `1578693455419412514`: first wording gave the gate as :4246-4247 and :4241 as the loop, and read as if `D` items were in the set being filtered. Line numbers re-read in my copy, same sha `b96f4581…dc6b`. Langston re-derived on his own fetch `1578694480255647775` and added the type-routing and donor precision folded in here.)*
- (d) **Left intentionally:** `drift-t-ic8-keep` and `ic8-other-8d` are not removed by me; the remover clears them at the passes of 12-13 (7 d after `fresh.txt`) and 12-28 (30 d) — the latter is after this window's `expected_by`, so the close lists it as a known leftover with its clearing date.

### 9r. §8d step 8 — the T+24 h access-time sample, graded against §8b as pre-registered: **FAIL** (read 12-05 17:29–18:10Z)
⚠️ **Not the §9p/§9q fixture read.** §9p re-used "item 8" for the remover fixtures (graded 12-06 after 05:40Z); this section is §8d step 8 — the T+24 h / T+48 h access-time samples graded against §8b.

**The criterion, quoted as pre-registered (§8b):** *"PASS: at T+24 h and T+48 h no Coltrane entry has an atime inside the 06:00Z run window, other than paths Coltrane declared live. FAIL: the cluster moves forward again. Then the second reader is named, the install is **not** recorded, and the remover stays `mtime_only`."* No Coltrane live-path declaration was received, so no path is exempt.

**Objects (Helsinki, all under `/root/ic_inst/`):** T0 = `t0/after3.tsv` (108,121 entries across the 140 trees in `t0/trees`, atime set to 946684800 = 2000-01-01 at 12-04 17:23:21–24Z, §8c-a1). T+24 h = `t24_20261205.tsv` (91,786 rows, written 12-05 17:29:26Z) + `t24_gone_20261205.txt`, by `t24walk.py` (sha256 `55681e6c…`): `walk()` copied verbatim from `t0walk.py`; the only change records a tree root absent at sample time instead of aborting (the first `t0walk.py` run aborted on the first missing root after 31 rows — instrument fault, discarded).
**Receipt, 12-05:** `langston-privacy-check.service` InvocationID `0082540c32bf4449b6b45d36caffeb73`, Result=success, exit 0, ran 06:01:25–06:02:39Z, "PASS: 0 finding(s)". Installed binary sha256 `6be64b4121ea8d74…` = the review-branch blob at `7ec0b974f`.

**Population:**
| measure | value |
|---|---|
| trees present / in T0 | 129 / 140 |
| trees gone | 11 — all 11 named `"removed"` in the 03:17:19–20Z daily remover run, class `coltrane` (summary `coltrane/removed: 11`). Expected: aged trees. (A first grep for `"/tmp/<name>"` returned 0 for all 11 — wrong instrument, the log stores the bare name; redone on `"name": "<bare>"`.) |
| entries common to T0 and T+24 h | 91,681 |
| common entries with atime ≠ 946684800 | 16,626 (10,711 non-directory) |
| atime hour histogram of those | 12-04T19 5,873 · 12-05T06 563 · T07 1 · T08 2 · T12 10,010 · T13 177 |
| **inside the run window 06:01:25–06:02:40Z** | **563**, atimes 06:01:30.08–06:02:39.56Z, all Coltrane-owned |
| …of which symlinks / regular files / directories | **563 / 0 / 0** |
| symlinks in the common set / moved into the window | 563 / 563 (every one) |
| regular files in the common set / moved into the window | 85,180 / **0** |
| present trees holding ≥1 symlink | 44 of 129 |
| privacy-check `sudo -u coltrane head -c 1` calls (journal) | 7, none under `/tmp`; 0 of the 563 |

The out-of-window moves (12-04T19, 12-05T07/08/12/13) are not graded by §8b and are **not attributed** here.

**Grade: FAIL**, by the letter — 563 Coltrane entries carry an atime inside the run window.

**The reader, named — not a second reader: the privacy check itself, through symlink resolution, which its O_NOATIME change (pre-audit A-3 C-3) does not cover.** At `6be64b41`: `copies_in` calls `os.path.realpath(p)` on every non-directory name (`:322`) **before** the `lstat` that would skip a non-regular entry (`:328`, `:332-334`); and `_walk_noatime` classifies each entry with `e.is_dir()` (`:282`), which follows a link. Both resolve the link, and resolving a link updates the link's own atime; neither goes through a descriptor, so O_NOATIME has nothing to apply to. The comment at `:240-245` is accurate for directory listings and file reads and silent on links. Zero regular files moved, which is the positive evidence that the O_NOATIME file opens work.
**Controls (same filesystem type and options as `/tmp`: `findmnt -T` → `ext4 rw,relatime` for both), `/root/ic_inst/ctl/`:** two links `lnk`, `lnk2` → `tgt`, atime set to 946684800 with `os.utime(…, follow_symlinks=False)`. `os.path.islink("lnk")` → atime unchanged; `os.path.realpath("lnk")` → atime 1796491943 (moved); `lnk2`, untouched → 946684800. A directory link `dl` → `d`, scanned with an O_NOATIME directory descriptor and `e.is_dir()` → True, atime moved to 1796491969. Re-runnable as written.

**Effect if the atime term arms unchanged.** The install record stands: `{"kind": "noatime_install_recorded", "ts": "2026-12-04T17:17:23Z", "value": "2026-12-04T17:15:39Z"}` ⇒ `atime_form()` (`helsinki-tmp-retention:126-138`) switches to `mtime_and_atime` at **2026-12-11T17:15:39Z**. `_tree_reason` reads every entry with `stat(follow_symlinks=False)` (`:159`) and `_too_new` (`:141-146`) keeps the tree on a newer atime, so any Coltrane tree holding a symlink would read "newer atime inside" on every run and **never age out** — 44 of the 129 sampled trees. The direction is safe (it keeps; it never deletes wrongly), but it defeats reclaim on exactly the `node_modules`-heavy trees that hold the bytes. Both 12-05 runs reported `form: mtime_only`, so nothing has been affected yet.

**What §8b requires, and the proposal (to Langston):**
1. **The term must not arm on the 12-04 record.** The remover has no clear command (`run()` `:466-475`). The existing `--record-noatime-install <time>` overwrites the value and logs the previous one (`record_noatime`, `:449-460`), so **re-recording at the install time of a fixed privacy check moves the arm date to that install + 7 days with no remover change.** Deadline: before 2026-12-11T17:15:39Z. If the fix is not installed by 2026-12-10T17:00Z, the fallback is a reviewed, logged hand edit removing `noatime_installed_at` from `/opt/helsinki-tmp-retention/state.json` (the summary would then read `mtime_only`, "no O_NOATIME install recorded").
2. **The fix, in the privacy check:** `lstat` first and skip a non-regular entry before any `realpath`; classify walk entries with `is_dir(follow_symlinks=False)` and count a link to a directory from the `lstat` (it is never descended today either). Same bytes scanned for every regular file.
3. **Then a fresh T0 and fresh T+24 h / T+48 h samples under the same §8b criterion, unchanged**, each with its receipt; the re-record in point 1 happens at that install.

# 🟨 FINDING — the privacy check can miss a copy reached through a link
The same ordering is a detection hole. `realpath` runs before the type check and its result goes into `seen` (`:322-325`); when a link is walked before the regular file it points to, the file's real path is already in `seen` and the file is **never scanned**. **Control** (`/root/ic_inst/ctl2/`, the installed module loaded with `SourceFileLoader` and `copies_in([root], live.md, "root")` called directly): a 40-line copy of a control `live.md` at `root/sub/copy.md` with a link `root/alink` → it (the root directory's files are processed before its subdirectories) ⇒ `([], walked 1, skipped_not_regular 1, text_scanned 0, matched 0)`; the link removed ⇒ `[{path: …/copy.md, shared_lines: 40}]`, matched 1.
**History and intent:** introduced by `a5273ad6d` (2026-09-11, B-LANGSTON-CONTEXT Step-4 r1), whose subject states the goal — *"the privacy check can no longer report clean on something it could not see"*; condition 1 there: "every file root can read is content-matched". Its 22-case self-test has no link case. ⇒ **a real defect against the code's own intent** (rule 24 outcome 1). Not an emergency: nothing has leaked, and an accidental hit needs a copy of Langston's memory with a link to it walked first.
DISPOSITION: folded into this batch — the §9r point 2 fix closes both (type check before resolve); a self-test case for the link-first order goes in with it.
NOT RE-READ: the mechanism claims above rest on the two controls and the code read, not on a fresh reader; Langston is the second pass.

### 9s. Langston ruling on §9r (`1578832238127218879`) — FAIL accepted, 4(b)/4(c) accepted, 4(a) CHANGES-NEEDED: answered and the fix committed for review at this ref

**⚠️ UNTIL THIS FIX IS INSTALLED, EVERY PASS FROM THE PRIVACY CHECK IS CONDITIONAL.** The installed check (`6be64b41`) can skip a copy of Langston's memory when a link to that copy is walked first (§9r FINDING). A clean result from it means "no copy found that was not hidden behind a link", nothing stronger.

**4(a) — what was asked and what the fix does.** Asked: classify with the entry's own type and keep symlinked directories on their own counter, distinct from `skipped_not_regular`; two self-test cases (link-first-hides-copy; copy-under-symlinked-dir still counted).
- **Classification** (`langston-privacy-check`, `_walk_noatime`): `e.is_dir(follow_symlinks=False)` — the entry's own type from the directory entry, never the target. Every link, whatever it points at, goes to `files`.
- **Counting** (`copies_in`): `lstat` first, then the seen-key `(st_dev, st_ino)` of the entry itself, then `S_ISLNK` ⇒ `skipped_symlink` (its own counter, separate from `skipped_not_regular`), then `S_ISREG`. No `realpath` anywhere in the scan; the live-memory exclusion compares `(st_dev, st_ino)` too.
- **Why one link counter, not a directory-link counter and a file-link counter:** telling a link to a directory from a link to a file needs the TARGET's type, and the only ways to get it (`stat` that follows, `realpath`, `is_dir()` that follows, a path walk through the link) resolve the link — which moves the link's own access time, the exact reader §9r found (control `/root/ic_inst/ctl/`, `dl` → `d`). A separate directory-link counter would put the reader back. So: **one counter, `skipped_symlink`, counting every link, never resolved.** It replaces `skipped_symlinked_dir`. **Reader census for the old key:** at `origin/migration/aws-supabase` the only reads of `skipped_symlinked_dir` are inside `langston-privacy-check` itself (`:310`, `:319`, `:907`); on Helsinki only the script and its dated backups in `/usr/local/bin/` carry it. No other consumer of the population keys was found by name in either place.
- **Self-test cases:** (1) FINDING-2 case: a symlinked directory in the scan root is counted (`skipped_symlink == 1`) **and not followed** (`matched == 0`: the copy behind it is not reached through the link); (2) NEW link-first case `scan-link-first`: a 0600 copy at `sub/the-copy.md` and a link to it in the root, which the walk reaches first ⇒ the copy is still matched (`matched_not_readable_by_reader == 1`) and the link is counted (`skipped_symlink == 1`); (3) C-3 additions: a link to a file and a link to a directory in `scan-aged`, both aged with `utime(..., follow_symlinks=False)` ⇒ their own access times unchanged after the scan, `skipped_symlink == 2`; the positive control now also resolves a control link and requires its access time to move (`[True, True, True]`).
- **Evidence (Helsinki `/root/ic_pcfix/`, run as root):** the fix, self-test **99 of 99**; mutant A (classification back to `e.is_dir()`, which follows) **3 checks FAIL**; mutant B (seen-key back to `realpath`) **2 checks FAIL**. Judged by exit code.

**The owed population number (Langston: "name the roots, the snapshot time, 129-of-what, and whether symlinked dirs were descended").**
- **Roots:** 140 trees = every top-level `/tmp` entry owned by `coltrane` holding anything modified in the 7 days before T0 (`/root/ic_inst/t0.sh`). **T0** 2026-12-04T17:23:21Z–17:23:24Z.
- **Walk:** `find` without `-L` at T0 and `t24walk.py` (`lstat` only, O_NOATIME directory descriptors) at T+24h — **symlinked directories were NOT descended** (e.g. a `node_modules` link counts as one link, nothing under it).
- **At T+24h:** 129 of the 140 trees present, 11 gone. Entry types in the 129: regular files 85,281 · directories 5,919 · symlinks 563 · other 23. **44 of the 129 trees hold at least one symlink, and in all 44 at least one link's access time sits inside the 06:00Z run window; 563 of 563 links do.**
- Langston's own view (184 entries, 9 link-holding trees) used a different population — all coltrane-class top-level `/tmp` entries, at a different time — so the two are not expected to agree.

**4(b), recorded as accepted, for the install:** after `--record-noatime-install <fixed install time>`, read `/opt/helsinki-tmp-retention/state.json` back and assert the next remover run reports `form: mtime_only` carrying the new value in its `why`. Fallback if the fix is not installed by **2026-12-10T17:00Z**: the reviewed, logged hand edit removing `noatime_installed_at`, naming the reviewer. Deadline it protects: the old record arms the access-time term at 2026-12-11T17:15:39Z.
**4(c), accepted:** fresh T0 at the install, then T+24h and T+48h under the unchanged §8b criterion, each with its receipt.
**FINDING-5 (the link-first hole):** folded into this batch per the ruling; no new plan row.
NOT RE-READ: the 4(a) "no way to learn the target type without resolving" claim rests on the kernel behaviour shown by the §9r controls, not a fresh reader; Langston is the second pass.

### 9t. Langston's riders on §9r (`1578834695825789105`) and his FINDING-6 on `a7a512d30` (`1578835860407984272`) — all answered in one change, for review at this ref

**⚠️ §9s's warning still stands: until this fix is installed, every PASS from the installed privacy check is conditional.**

**FINDING-6 — the seen-key is now the PATH (folded in, §13 disposition 1, no new plan row).** `a7a512d30` keyed `seen` on `(st_dev, st_ino)`, so a second hard link to an inode already walked was never passed to the reader test — but exposure is a property of the path (the reader needs +x on every component), so two names for one inode can differ. Now `copies_in` checks and records `p` itself (`:338`, `:341`) **before** the `lstat`; the live-memory test stays on `(dev, ino)` (`:355`) because that one is a content-identity test. A path key still closes the link-first hole (a link's path is never its target's path), handles a scan root nested inside another, and makes `walked` a count of paths again. Also removed: the `os.path.islink(q)` check in `_walk_noatime` — unreachable since `:286` classifies with `follow_symlinks=False`, so `dirs` holds real directories only (`:297`).

**R-2 — every listed entry lands in exactly one bucket, and the dedupe skip is counted.** New counters `entries`, `dirs_descended`, `dirs_unlistable`, `skipped_already_seen`, `skipped_live_memory`. Invariants, stated in the `copies_in` docstring and asserted by the self-test: `entries == dirs_descended + walked + skipped_already_seen`, and `walked == skipped_unreadable_by_root + skipped_symlink + skipped_not_regular + skipped_live_memory + skipped_binary + text_scanned`. `dirs_unlistable` counts a directory (scan root included) that fails to open (`:276`) or opens and then fails to list (`:291`). `skipped_already_seen` now fires only when the walk lists the same path twice.

**R-3 — no false zero.** Already answered by `a7a512d30`: there is no `skipped_symlinked_dir` any more — every link, to a directory or a file, goes to the one counter `skipped_symlink`, counted from the `lstat`, and the FINDING-2 dir-link fixture asserts it **non-zero** (`== 1`). A directory-only link count is not possible without resolving the link (§9s). The 498 on 12-05 was the old counter under the old classification (links in `dirs`); it is not comparable with `skipped_symlink`, which also counts links to files.

**R-1 — the O_NOATIME control goes in every receipt.** Cited: `/opt/langston-memory/state/privacy-check.jsonl` row 12-05T06:02:39Z, `text_scanned` 95,442, `opened_without_noatime` 0. Each T0/T+24h/T+48h receipt after the fixed install carries that run's population block (`entries`, `walked`, every bucket, `opened_without_noatime`) and both invariants evaluated.

**R-4 — the re-record is a DEVIATION from §8b, recorded as one; §8b's text stays as written.** §8b says on FAIL "the install is **not** recorded"; it already was (12-04T17:17:23Z) and the remover has no clear verb (`run()` `:466-477`). The move is `--record-noatime-install <fixed install time>` at the fixed install. **Read back, not exit code:** (1) `noatime_installed_at` in `/opt/helsinki-tmp-retention/state.json` equals the new time; (2) the next daily summary prints `form: mtime_only` with the new value in `why`. Same two read-backs if the 12-10T17:00Z hand-edit fallback is used, naming the reviewer.
**Record fix:** `record_noatime` spans `helsinki-tmp-retention:449-463` (§9r said `:449-460`).

**Self-test cases added or changed** (`langston-privacy-check`): two hard links to one root-only copy are each matched (`:945`, `(2, 0)` — matched twice, nothing already-seen); Langston's case — one 0644 copy linked under a reader-traversable directory and a root-only 0700 one: only `open/the-copy.md` is flagged, `matched == 2`, `matched_not_readable_by_reader == 1` (`:966`); nested scan roots count one already-seen path (`:955`); the live memory inside a scan root is counted as `skipped_live_memory`, not matched (`:972`); both `dirs_unlistable` arms (`:975`, `:985`, the second by a fixture `scandir` that raises); both invariants on every case above and on the aged C-3 run.

**Evidence (Helsinki `/root/ic_pcfix/pc_r4.py`, sha256 `c69935f26b0c3282…` = this blob, run as root):** self-test **108 PASS / 0 FAIL**, exit 0. Mutants, judged by exit code:

| mutant | exit | FAIL checks |
|---|---|---|
| `:276` open-failure `dirs_unlistable` not counted | 1 | 1 |
| `:291` list-failure `dirs_unlistable` not counted | 1 | 1 |
| `:339` `skipped_already_seen` not counted | 1 | 1 |
| `:356` `skipped_live_memory` not counted | 1 | 1 |
| seen-key back to `(st_dev, st_ino)` (`:338`/`:341`) | 1 | 3 |
| seen-key back to `realpath(p)` (`:338`/`:341`) | 1 | 4 |

**Next, on PROCEED:** CI 4/4 per job on a head containing this commit → install → `--record-noatime-install` → the two R-4 read-backs → fresh T0 → T+24h / T+48h receipts with the R-1 block, before 2026-12-11T17:15:39Z.
NOT RE-READ: FINDING-6's differing-traversability leg is now exercised by the `:966` fixture as root with `sudo -u coltrane`; no fresh reader was spawned for this change — Langston is the second pass.

### 9u. Langston CHANGES-NEEDED on §9t (`1578839400157151317`) — FINDING-7 fixed, the fixture and the mutant run, both nits folded in; install still held

**FINDING-7 — a hard link to the live memory is no longer hidden as "the live memory."** At `6200be5ce` the live-memory skip keyed on `(st_dev, st_ino)` alone, so a second NAME for the live file inside a scan root was skipped with it — while FINDING-6 established that exposure is per path. Fixed as he specified: the inode match is only the **trigger**; then `os.path.normpath(p) == os.path.normpath(live_memory)` → `skipped_live_memory` as before; otherwise the new counter `live_memory_alias` is incremented and the path **falls through** to the content scan and `reads_as()` like any copy (`copies_in`, `:363-371`). `normpath` only, never `realpath` (§9r: resolving moves access times). The R-2 invariants are unchanged: an alias lands in `text_scanned` (or a skip bucket), so `live_memory_alias` is an annotation, **not** a walked bucket — said in the docstring.

**The fixture (`:986-1004`).** The live file at `scan-live-alias/MEMORY.md` 0600, and a hard link to it at `scan-live-alias/sub/alias.md`, scanned with `live_memory` = the first path:
- root-only: `(skipped_live_memory, live_memory_alias, matched, matched_not_readable_by_reader, findings, invariants)` = `(1, 1, 1, 1, 0, (True, True))`;
- after `chmod 0644` on the inode: the only `readable-copy-of-memory` finding is `sub/alias.md`, and `skipped_live_memory` is still 1 — the live path itself is never flagged.

**Nits, folded into the `copies_in` docstring:** `dirs_descended` counts directories LISTED for descent, including any that then fail to open or list (those also count in `dirs_unlistable`); `opened_without_noatime` is an **upper bound** on access-time refreshes, not a count — it increments on every refused O_NOATIME, including a retry that then fails to open and refreshes nothing — and every R-1 receipt that quotes it says so.

**Evidence (Helsinki `/root/ic_pcfix/pc_r5.py`, sha256 `7d5101da093ad739…` = the worktree file committed here, `eol=lf`, 0 CR bytes; run as root):** self-test **110 PASS / 0 FAIL**, exit 0 (108 at §9t + the two FINDING-7 checks). Mutant, judged by exit code:

| mutant | exit | FAIL checks |
|---|---|---|
| bare inode test — `:367` `if os.path.normpath(p) == live_norm:` → `if True:` | 1 | 2 (both FINDING-7 checks: got `(2, 0, 0, 0, 0, …)` and `([], 2)`) |

**Next, on PROCEED:** CI run id pinned here, 4/4 per job, on a head containing this commit → install → `--record-noatime-install` → the two R-4 read-backs → fresh T0 → T+24h / T+48h receipts with the R-1 block (upper-bound caveat), before 2026-12-11T17:15:39Z. The 12-10T17:00Z hand-edit fallback stands.
NOT RE-READ: no fresh reader was spawned for this change — it implements the reviewer's own specified fix; Langston is the second pass.

**CI (pinned 2026-12-05):** run `47554687562` at head `56e583185` (contains `bc95dc406`), per job: TypeScript Check (baseline gate) success · Test Suite success · Build success · Docker Build success. The earlier run on `bc95dc406` itself (`47554207169`) was cancelled by the newer push, no jobs graded.
**What this CI green does NOT cover (Langston addendum `1578867006478876845`, measured by him):** `.github/workflows/ci.yml` is the only workflow at that sha and nothing under `.github` names `langston-privacy-check` (positive controls in the same file: 59 `python3 ` steps, 2 `langston` test hits). So the green means no repo-wide regression from the commit; it is **not** the 110 self-test checks. Nor can it be one CI step: `main()` refuses non-root (`REFUSED … run as root`, exit 3, `:1242`) above the `--self-test` dispatch (`:1245`), and the suite reads through `sudo -u <reader>`, an account a hosted runner does not have. The self-test is root-only by construction. The two intervening commits between `bc95dc406` and `56e583185` touch one Design Ask file plus a merge, and the checker is byte-identical at both (he compared `status: ahead`, `ahead_by 2`, `behind_by 0`).

### 9v. Langston PROCEED on §9u (`1578856619834347635`) — the fixed privacy check installed, the install re-recorded, both read-backs, fresh T0 (2026-12-05)

**His PROCEED, and what it does not cover.** Re-derived at `2544aafb6` (`bc95dc406` byte-identical, sha256 `7d5101da093ad739…`): the fix lines (`:322`, `:362`, `:367`, `:370`), the FINDING-7 tuples by calling `copies_in()` himself, the `:367 → if True:` mutant failing exactly the two FINDING-7 checks, 110 `check(` sites. **RULED ON REPORTED FACT, outside his PROCEED:** 0 FAIL on the other 108 checks (needs root) and CI (pinned in §9u).
**His notes, recorded as he asked:**
- **The two FINDING-7 checks are the SOLE coverage of the alias branch.** The R-2 bucket invariants survive the `if True:` mutant (an alias is not a walked bucket), so nothing else would catch a regression there.
- **Nit 5 is a discipline, not a mechanism.** The caveats sit at the counter's definition (`:310`, `:313`), but the receipt row (`:584`) carries `population` only, with no notes field: *"every R-1 receipt says so"* means each receipt I write quotes the upper-bound caveat by hand. Nothing enforces it.
- **Where the fixed branch can fire in production.** `scan_roots()` is `/tmp` plus root's tempdir and `LIVE_MEMORY` is `/home/langston/MEMORY.md`, so the alias branch triggers only on a **same-filesystem** hard link under a scan root. If `/tmp` is its own mount, `st_dev` differs and such a file is an ordinary content match. Narrow — and a total blind spot before.

**Install (Helsinki, 2026-12-05).**
- Source: `git show bc95dc406:comms-infra/langston-memory/bin/langston-privacy-check`, sha256 `7d5101da093ad739bf5a5f002ec38b1a348e7555b6896fd725d38caf186e05a4`, 0 CR bytes; same hash at `origin/migration/aws-supabase`. Staged `/root/ic_pcfix/install_lpc`, same hash.
- Service `inactive`, no process before the copy. Backup `/usr/local/bin/langston-privacy-check.pre-finding7-20261205-193338Z` = sha256 `6be64b41…` (the 12-04 install). `install -m 0750 -o root -g root` to a sibling, then `mv`.
- **Install time 2026-12-05T19:33:38Z** (`/root/ic_inst/lpc_install_time_finding7`). Read back **with both paths asserted present (`test -s`)**: installed file sha256 `7d5101da…` = the blob. `ExecStart` unchanged (`/usr/local/bin/langston-privacy-check`).
- Self-test from the INSTALLED path, as root: **110 PASS / 0 FAIL, exit 0** (`/root/ic_inst/lpc_selftest_finding7.out`), both FINDING-7 checks among them. This does **not** discharge the "other 108" leg: CI cannot run the self-test (§9u, root-only), so that leg stays **RULED ON REPORTED FACT permanently, by design** (Langston `1578867006478876845`). What this receipt adds is the self-test output and the sha it ran against (`7d5101da…`, installed path), for any later reader.

**R-4 re-record — a DEVIATION from §8b, recorded as one (§9t).** `helsinki-tmp-retention --record-noatime-install 2026-12-05T19:33:38Z`, exit 0.
- **Read-back 1:** `/opt/helsinki-tmp-retention/state.json` → `"noatime_installed_at": "2026-12-05T19:33:38Z"` (was `2026-12-04T17:15:39Z`). The log gained one line: `kind=noatime_install_recorded, previous=2026-12-04T17:15:39Z, value=2026-12-05T19:33:38Z, ts=19:33:55Z`.
- **Read-back 2, interim:** a `--dry-run` at 19:34:03Z prints `form: mtime_only`, `form_why: "O_NOATIME installed 2026-12-05T19:33:38Z, only 0.0 d ago"`. **The read-back §9t names — the next DAILY summary — is the 2026-12-06 06:00Z run;** it goes here when it lands.
- **The access-time term now arms at 2026-12-12T19:33:38Z** (was 2026-12-11T17:15:39Z).

**Fresh T0 (§9s 4(c)) — `/root/ic_inst/t0b/`.**
- **Population:** every top-level `/tmp` entry owned by `coltrane` holding anything modified in the 7 days before T0 — the §9c selection, unchanged — **183 trees**.
- **Instrument:** `t0walk.py` (`O_NOATIME` directory descriptors, `lstat` fd-relative), as in §9c; symlinked directories not descended.
- **Action:** 19:34:21Z → 19:34:31Z, every entry's atime set to 2000-01-01T00:00:00Z, deepest first, mtime passed back unchanged.
- **Result:** 224,618 entries before and after, 0 only-before, 0 only-after. **224,618 of 224,618 at the far atime, 224,618 of 224,618 mtime unchanged.** Types: files 213,024 · directories 10,992 · symlinks 581 · other 21. All three error files empty.
- **The old 12-04 T0 is VOID.** This reset overwrote its atimes, so the T+48h old sample due ≈ 12-06 17:23Z is not taken.

**Next.**
- 12-06 06:00Z daily run: read-back 2, plus that run's R-1 population block (`entries`, `walked`, every bucket, `opened_without_noatime` — **an upper bound, not a count** — and both invariants).
- **T+24h at or after 2026-12-06T19:34:31Z** and **T+48h at or after 2026-12-07T19:34:31Z**: `t24walk.py /root/ic_inst/t0b/trees`, then grade against the unchanged §8b criterion. Each receipt carries the R-1 block.
- **On a FAIL**, the access-time term must not arm on this record: a reviewed, logged hand edit removing `noatime_installed_at`, before **2026-12-12T19:33:38Z**, naming the reviewer.
NOT RE-READ: the install receipts are commands I ran with their outputs quoted; no fresh reader — Langston is the second pass.

### 9w. Tranche B — Langston's four fold-ins on P3 (`1578460496141615115`, ref `2b819301d`), the §5 sum made checkable, and his Ask (2) record (2026-12-06; repo and review only, nothing installed)
**Install rule, unchanged:** none of this is installed before the 12-06 05:40Z fixture read (§9p/§9q). The remover change rides item 9's install.

**C-1 — the prefix list is now a producer census.** `FIXTURE_PREFIXES` grows from 20 to **26**: Langston's four (`addr-gates-` `test_address_gates.py:65`, `drift-af-` `drift_tests.py:985`, `dt-sql-tests-` `dt_sql_tests.py:91`, `setter-mutant-` `setter_tests.py:263`), plus `langston-queue-t-` (C-3) and `gate-t-` (the C-2 rider below), each with its producer line in the comment above the tuple; `assert len == 26`. The A-4 attribution of `dt_sql_tests.py` is corrected in the pre-audit (row 75: its prefix is `dt-sql-tests-`).
- **Test, on Helsinki as root, at this tree:** `test_helsinki_tmp_retention.py` **99/99, exit 0** (an old 8-day and a young 6-day entry per new prefix, plus a `setter-mutant-` entry owned by another uid, which must be kept).
- **Controls, judged by exit code:** origin's 20-prefix remover under the 97-check test: **exit 1, 91/97, 6 FAIL**; a mutant of this remover with only `gate-t-` taken out: **exit 1, 97/99, 2 FAIL** (`gate-t-old` not removed; the removal log lacks it).

**C-2 — the producers P3 did not convert.**
- **`lmw-owner-` (127) and `lmw-selftest-` (27):** the immutable-file hypothesis is **falsified twice**: §9b's `lsattr` census found 0 of 337, and the installed remover **removed all 154 on 2026-12-04 at about 17:41Z**, class `root_fixture` — one `"action": "removed"` row per entry in `/var/log/helsinki-tmp-retention.jsonl`, searched by the `"name"` field. A directory holding a `chattr +i` file cannot be removed, so 154 removals is presence-evidence, not an absence. (The log holds 0 `"action": "error"` rows in 28,082 lines; that zero has no positive control and does not carry this.) **History:** every residue mtime falls in 2026-09-11 18:30:44–18:33:13Z, before `f25f056ec` (18:36Z, which introduced `lmw-owner-` with `rmtree(..., ignore_errors=True)` teardowns) and two months before `sweep()` arrived in `2a336946a` (2026-11-05). **The cause of that residue is unestablished and the objects are gone.** Today both sites end in `finally: sweep(...)` (`langston-memory-write:2961`, `:2994`). **No change.**
- **The `_rm_inside` "no clearing instrument" gap — proposed WITHDRAWN (disposition 5).** The remover's failure notice is not an alert row. Its `OnFailure=` comes from the drop-in `onfailure.conf` (installed sha `0dc45113…` = the repo copy; recorded at §9h, line 283), which starts `agent-unit-failure@%N`, and that runs `comms-infra/tools/agent-unit-failure-alert`, which **posts one Discord message per failed run** (`:9`). There is no persistent row to clear: an entry that can never be removed fails each daily run and posts each day, which is the reader the gap asked for. Langston rules on the withdrawal.
- **`gate_tests.py:20` (`gate-t-`), Langston's rider: converted.** It had no teardown at all; it now uses the shared helper (`gate_tests.py:59`) and its prefix is in the list. **Control, with a private `TMPDIR` on Helsinki:** origin's suite leaves **1** directory behind; the converted suite **16 passed, 0 failed, exit 0**, leaves **0**.
- **`kfw-mut-` (`scripts/analysis/kraken_fee_ladder_mutation_test.py:359`, 3 left):** already in the 7-day fixture class. Outside this lane; no producer change in this batch.
- **The singletons — `test-wake-filter-cuts.py` (its `wake*-` prefixes), `test-wake-state-unsaved.py:55`, `test-dt-deploy-windows.py:42`:** laptop-run tests; their Helsinki leftovers fall to the 30-day class, which removes them. This batch's subject is Helsinki `/tmp`, so no change here.
- **The token-watch tests' tail `rmtree`:** leaks only on a failing run, and every `token-watch-*` prefix is in the 7-day class. No change (Langston: not a leak now).

**C-3 — the file producer.** `discord/langston_queue_test.py:196` now makes `TemporaryDirectory(prefix="langston-queue-t-")` and puts the json (and so the lock beside it) inside, removed in `finally`; the racy `mktemp()` is gone. **Control on Helsinki:** the new test **102 passed, exit 0**, `/tmp/tmp*-q345.json.lock` count **3 → 3**; origin's test **3 → 4**. Pre-audit row 68 (bare `tmp*`) now says at least 15 of those are this test's zero-byte lock files, not directories.

**C-4 — a failed removal now moves the exit code.** All 18 converted files (the 17 plus `gate_tests.py`): when any removal fails, the helper still writes `TMP CLEANUP FAILED`, then flushes and leaves with **exit 70**. A pass becomes a failure, and a failing run's own code is replaced by 70.
| run (harness built from `drift_tests.py`'s block; `chattr +i` on a file inside one directory) | exit | `TMP CLEANUP FAILED` lines |
|---|---|---|
| clean, passing | 0 | 0 |
| clean, failing | 1 | 0 |
| immutable, passing | **70** | 1 |
| immutable, failing | **70** | 1 |
**Caveat:** `os._exit` skips any `atexit` handler registered before this one. Each of the 18 files registers exactly one (this one), so today it skips nothing.

**§5 — the 25,271 sum, made checkable.** The ten prefixes are line 4 of `/root/ic_p3/run2.sh` (mtime 2026-12-04 15:05:50Z), quoted: `PFX="drift-af- drift-g12- drift-mut- drift-t- drift-win- dtapi-mut- dtapi-t- setter-mut- setter-mutant- setter-t-"`. Each was counted with `ls -1A /tmp | grep -c "^$p"` in the BEFORE walk at about 15:05:50–15:06Z, against a `/tmp` TOTAL of 29,310:
`drift-af-` 0 · `drift-g12-` 2 · `drift-mut-` 962 · `drift-t-` 928 · `drift-win-` 7 · `dtapi-mut-` 477 · `dtapi-t-` 12,240 · `setter-mut-` 284 · `setter-mutant-` 1 · `setter-t-` 10,370 = **25,271**. (`^setter-mut-` does not match `setter-mutant-`, so no entry is counted twice.)

**Ask (2) — B-DEPLOY-WINDOW-GUARD.** Both record lines written: the completion report's O-3 section now records the vacuous mutant window (`9d49f9ab4` to `2ad517414`) and that the discharge did not re-run the mutation suite; the forward rule (*an edit to a line pinned by a mutation fixture re-runs that fixture's suite in the same turn*) is on `RUNNING_ISSUES` `#1261`, the open entry for the same class (a mutation anchor that stopped matching, in a harness CI does not run). **The lane-wide find-string check is a new plan row, so it goes to Kyle's list through PM Claude, as a sibling of `#744`; not placed here.**

**Forward rule applied to this tranche's own edit (Ask (2), `#1261`).** C-4 added ten lines to each of the three mutation harnesses (`drift_mutations.py`, `setter_mutations.py`, `dt_api_mutations.py`), so all three suites were re-run in the same piece of work, on Helsinki as root. The tree was built with `git -c core.autocrlf=false archive` from HEAD plus the 18 changed files, CR-stripped, git exec bits restored, and `git hash-object` equal to the laptop copy for all 18. Judged by exit code:
| harness | baseline | result | exit |
|---|---|---|---|
| `drift_mutations.py` | drift 133/0, alert 12/0, session 11/0 | **73 applied and killed, 0 problems** | 0 — derived: the harness ends `sys.exit(1 if bad else 0)` (`:203`) with `bad` = the printed problem count; no `TMP CLEANUP FAILED` line in the log; the shell's own exit line was not captured (detached run) |
| `setter_mutations.py` | 170 passed, 0 failed | **38 applied and killed, 0 problems** | **0** (rc file) |
| `dt_api_mutations.py` | 397 passed, 0 failed | **52 applied and killed, 0 problems** | **0** (rc file) |
**Discarded runs, and what they left:** the first attempts used a 1,700 s timeout, and all three hit it (exit 124 each). Those were the harness running out of time, not a failure: every mutant it reached was killed (drift 71, setter 36, dt_api 39), and each baseline passed. An earlier attempt failed only on its environment (Windows tar dropped exec bits, and the archive put CRs in a shebang). The SIGTERM from `timeout` skips `atexit` — the C-4 caveat — so the timed-out runs left directories behind: `/tmp` went from 1,395 to 1,611 entries. Of the entries made 04:00–05:12Z, 177 carry this lane's fixture prefixes (`dtapi-mut-` 40, `drift-mut-` 38, `setter-mut-` 37, `dtapi-t-` 33, `setter-t-` 27, `setter-mutant-` 1, `drift-t-` 1), all in the 7-day class, so the remover clears them at the pass of 12-13. I removed nothing by hand.

NOT RE-READ: the Helsinki runs are commands I ran with their outputs quoted; no fresh reader — Langston is the second pass.

### 9x. The 12-06 fixture read (§9p as amended by §9q) — PASS (read 2026-12-06T05:41:16Z, by `lstat` and the log only)
**VOID checks — none fires:**
- **No reboot:** `uptime -s` = 2026-04-09 07:00:02.
- **Build unchanged (C-1):** `sha256sum /usr/local/bin/helsinki-tmp-retention` = `185d8747a344d673cac7cf32590a481eadea3d6e6c5010a15dcae3555340fcb3`. Both `ExecStart` lines read as on 12-05: `argv[]=/usr/local/bin/helsinki-tmp-retention` and `argv[]=/usr/local/bin/helsinki-tmp-retention --retry`.
- **Daily pass logged:** `/var/log/helsinki-tmp-retention.jsonl` has the 12-06 daily `start` (03:17:36Z, 1,431 entries) and `summary` (03:17:40Z, `"failed": false`). The retry pass logged `start` and `summary` at 05:37:51Z with 0 entries and `"failed": false`.
- **Keep-fixture mtimes unchanged:** every surviving path `lstat`s at the mtime in `fix8_created.txt` (epoch 1795768315 = 2026-11-27T08:31:55Z, 1796459515 = 2026-12-05T08:31:55Z), uid 0.

**PASS — each leg:**
| fixture | expected | log (`grep ic8-` over the whole log) | `lstat` |
|---|---|---|---|
| `drift-t-ic8-due` | removed, whole | `"action": "removed", "class": "root_fixture"`, daily, 03:17:39Z | all 3 paths absent |
| `ic8-other-due` | removed, whole | `"action": "removed", "class": "other"`, daily, 03:17:39Z | both paths absent |
| `drift-t-ic8-keep` | kept, all four paths | **no line** in either pass (C-2) | all 4 present, mtimes unchanged |
| `ic8-other-8d` | kept | **no line** in either pass (C-2) | both present, mtimes unchanged |

**Why the silence counts for the keep half (C-2):** the same `grep ic8-` over the same file returned the two `removed` lines, so it can return a fixture name; a line about either keep fixture would match it too. The two keep fixtures are therefore kept because of their age — newest-in-tree for `drift-t-ic8-keep`, the 30-day `other` class for `ic8-other-8d` — which is the behaviour under test.

**R-4 read-back 2 (the daily summary's form):** the 12-06 daily `start` carries `"form": "mtime_only"`, `form_why` `"O_NOATIME installed 2026-12-05T19:33:38Z, only 0.3 d ago"`, as §9v expects.

**Consequences:**
- The item-9 install is no longer blocked by the fixture read; item 9's own conditions (re-size both ceilings from log pairs, assert 7, `Documentation=`) still apply.
- Left as stated in §9q (d): `drift-t-ic8-keep` clears at the pass of 12-13; `ic8-other-8d` at the pass of 12-28. That second date is after this window's `expected_by`, so it goes into the close as a known leftover.

NOT RE-READ: commands I ran, outputs quoted; no fresh reader — Langston is the second pass.

### 9y. Langston PROCEED on tranche B (`1579015716437360683`, ref `b5b46efb7`), his fold-ins, and the 12-06 R-1 receipt (2026-12-06)
**His ruling.** §9x PASS **confirmed by his own instruments** (build sha, boot time, both `ExecStart` lines, both units `Result=success`; `ic8-` returns exactly the two `removed` lines; both keep fixtures present, no line names either). Item 9 is unblocked. C-1 to C-4 PROCEED, with one fold-in owed before the remover installs.

**C-1 — five more producer prefixes, folded into item 9's remover change (disposition 1).** He found five root-owned `/tmp` entries outside the 26, each with a committed producer at the ref, all on the 30-day `other` age instead of 7: `warn-dedupe-selftest-` `scripts/crew-tooling/warn-dedupe.mjs:77` · `dtn-t-` `comms-infra/discord/test_dt_deploy_notice.py:61` · `dtd-win-` `scripts/test-dt-deploy-windows.py:42` · `token-watch-measure-` `token-watch/tests/test_measure_followup_memory.py:31` · `tw-birthcap-review-` `token-watch/tests/test_birthcap_review_export.py:19`. I re-read all five producer lines at `origin/migration/aws-supabase`. `FIXTURE_PREFIXES` grows to **31**, `assert len == 31` (set-unique too), the stale "25" in the docstring is now 31, and the test's `C1_PREFIXES` gains the five (each removed at 8 days, kept at 6, and a daemon-owned 8-day entry stays in `other`). **His limit, recorded as he stated it:** the assert fences the table against an accidental edit; it does not make the census complete. Any name-keyed table misses a temp dir created with no prefix.

**C-2 — the withdrawal stands (disposition 5), on his citation, not mine.** In his words: `agent-unit-failure-alert:9` is a single `cc-send` with no row write, and both units' drop-ins point at `agent-unit-failure@%N.service`, which exists — so the post is stateless and there is nothing to clear. A persistent row would be strictly worse: one ack on that dedupe key would mute a remover that has stopped removing (`system-alerts.ts:388-389`). **It is NOT withdrawn on "no instance exists":** `lsattr` 0/337 and 28,072 clean removals are an absence, and the OnFailure chain has never fired for this unit (5/5 summaries `failed:false`), so its silence may never be cited as proof that it delivers (#661 leg 3).
- **Residual — a reporting-reach limit, folded into item 9:** a failed run leaves no row, so the §10.5 queue read cannot see it and the lane cannot route it; delivery is one fire-and-forget post. Run-level failure has exactly two durable carriers — `failed: true` in a summary, and a start with no summary — and item 9's seven-pair assertion reads both.

**C-3 — verified by him at the ref** (`langston_queue_test.py:196`, json and sidecar lock inside the directory). The old form's leftover, `tmpiozglstm-q345.json.lock` (root, bare prefix), is still in `/tmp` as corroboration.

**C-4 — caveat restated for the right reason (his correction).** §9w's caveat ("`os._exit` skips any `atexit` handler registered before this one … today it skips nothing") is true, but the reason that survives a later edit is **LIFO**: each file registers `_tmp_cleanup` at import, so it runs **last** among that file's own handlers; the only handlers `os._exit(70)` can skip are ones registered by imports ahead of it (`logging.shutdown` and the like), and both streams are flushed first. Two notes he verified: exit 70 replacing exit 1 is safe in CI (no workflow compares an exit code: 0 matches for `$? -eq`/`$? -ne` under `.github`, positive control 6 hits for `staging/tests/` in `ci.yml`); and `alert_owner_route_test.py:291` is a 19th atexit **register site**, not a 19th helper — it registers a handler that is not `_tmp_cleanup`.

**§5 cross-check — now checkable, and consistent by his independent instrument:** the 29,310 `/tmp` total matches the remover's own 12-04 start line; the ten-prefix sum 25,271 against its `root_fixture` total 25,727 (25,324 removed + 403 kept) leaves 456 on the other ten.

**Ask (2)** — accepted, **RULED ON REPORTED FACT** until he reads the DWG completion report O-3 row and `RUNNING_ISSUES` #1261 at Step 10. The find-string scale evidence goes to PM with the harness proposal (sibling of #744), as he directs: 187 distinct prefix literals at temp-creation sites (positive control 26/26 table prefixes found), 33 sites with no prefix, 421 root-owned bare-`tmp` dirs in `/tmp` (420 minted within ~5 ms on 2026-11-09, all on the 30-day class, clearing ~12-10, no action).

**12-06 06:00Z R-1 receipt — the first daily run after the FINDING-7 install.** Source `/opt/langston-memory/state/privacy-check.jsonl`, last row, `ts` 2026-12-06T06:04:20Z; unit `langston-privacy-check.service` invocation `827e8874344b4050bf2c2c42c3af4126`, start 06:01:44Z, exit 06:04:20Z, `Result=success`, status 0; journal `PASS: 0 finding(s)`, all three controls true (`reader_reads_own_folder`, `reader_refused_token_file`, `account_database_enumerable`), no alerts. Installed binary sha256 `7d5101da093ad739…` = the §9v blob.
| field | value |
|---|---|
| `entries` | 311,438 |
| `dirs_descended` | 47,891 |
| `dirs_unlistable` | 0 |
| `walked` | 263,547 |
| `text_scanned` | 236,544 |
| `skipped_binary` | 26,820 |
| `skipped_unreadable_by_root` · `skipped_live_memory` · `live_memory_alias` · `skipped_already_seen` | 0 · 0 · 0 · 0 |
| `skipped_not_regular` · `skipped_symlink` | 24 · 159 |
| `matched` · `matched_not_readable_by_reader` | 0 · 0 |
| `opened_without_noatime` | **0 — an upper bound on access-time refreshes, not a count** (it increments on every refused O_NOATIME, including a retry that then fails to open; §9u nit) |
| `public_lines` | 18 excluded, `/srv/dawntrader-backup.git` `migration/aws-supabase` at `47d04c73f` |
- **Invariant 1:** `entries` = `walked` + `dirs_descended`: 263,547 + 47,891 = **311,438** ✓.
- **Invariant 2:** `walked` = `text_scanned` + `skipped_binary` + `skipped_unreadable_by_root` + `skipped_live_memory` + `skipped_not_regular` + `skipped_symlink`: 236,544 + 26,820 + 0 + 0 + 24 + 159 = **263,547** ✓.
- R-4 read-back 2 (the remover's daily summary form) is already recorded in §9x.

**The C-1 fold-in, tested (Helsinki, as root, `/root/ic_tr9/`; both files 0 CR bytes, `git hash-object` remover `832cd4bf3…`, test `e78e8dbc6…` — the bytes committed with this section):** `tests/test_helsinki_tmp_retention.py` **109/109 PASS, exit 0**. Mutant, judged by exit code: the tool with `tw-birthcap-review-` replaced by `zz-mutant-` (`RETENTION_PATH`) **exit 1, 107/109** — `removed - tw-birthcap-review-old: got False` and the removal-log list missing exactly that entry. So the suite fails when one of the new prefixes is missing from the table.

**Next:** finish item 9 (re-size both ceilings from log pairs, assert 7, `Documentation=`, the C-2 residual sentence); bring item 9 whole to Langston. T+24h at or after 2026-12-06T19:34:31Z, T+48h at or after 2026-12-07T19:34:31Z, each with its R-1 block.
NOT RE-READ: commands I ran with outputs quoted, and Langston's findings as he reported them; no fresh reader — Langston is the second pass.

### 9z. Item 9 prepared: the pair reader, the corrected C-2 residual, `Documentation=`, and the install window (2026-12-06; repo and review only, nothing installed, both ceilings unchanged until the seventh pair)
**Correction to §9y's C-2 residual (mine, on the code; it widens Langston's sentence, it does not dispute his ruling).** §9y says run-level failure has "exactly two durable carriers", a summary with `failed: true` and a start with no summary. **There is a third shape, and it has no carrier at all: a run that fails before its start line writes nothing to the log.** At `origin/migration/aws-supabase`, `comms-infra/helsinki/helsinki-tmp-retention`:
- `run():494-498` — the lock is held: `BlockingIOError`, exit **4**, returned before any log write.
- `run_pass():406`, `:415-418` — `os.open(TMP)`, the `scandir`, or the pre-pass holder census raises `OSError`; `run():505-507` maps it to exit **3**, and `append_line(start)` at `:424` has not run yet.
- `run_pass():424` — the start line itself cannot be written: exit **3** (its own comment says so).
- `run():491-492`, `:500` — `os.makedirs(STATE_DIR)`, the lock `os.open`, or `load_state()` raises: **uncaught**, Python exits **1**.
All of these are unit failures, so `OnFailure=` posts for each; none writes a row the §10.5 read can see, and none leaves a log line. **So a pair count cannot see them; only a count of starts per UTC day can.** The reader below counts both.

**The reader — `Claude Comms and Packages/Change Lists/B_HELSINKI_DISK_RETENTION_PAIRS.py`** (`git hash-object` `1dd029fd0a53…`, 0 CR bytes). Usage `<log> <first-day> <days>`. For each UTC day it requires exactly one `daily` and one `retry` start, each followed by a same-mode summary with `failed` false; only then does it print the worst duration per mode. Defects: `MISSING-START`, `EXTRA` (a by-hand or catch-up run; a human decides), `NO-SUMMARY`, `FAILED`, `ORPHAN-SUMMARY`, `BAD-LINE` (a torn write). Exit 0 pass, 1 defect, 2 bad input. The log is 0644, so Langston can run it as himself.
- **Live, Helsinki, 06:2xZ** (`/root/ic_pairs.py`, the same bytes): `2026-12-05 7` → **exit 1**, ten `MISSING-START` (12-07 to 12-11, both modes) — the expected refusal at 2 of 7. `2026-12-05 2` → **exit 0**: daily 2 s (1,348 entries) and 4 s (1,431), retry 0 s and 0 s (0 entries). **Positive control** `2026-12-04 1` → **exit 1**: the by-hand backlog pass (17:35:06 → 17:45:45Z, 639 s, logged as `daily`) is printed and that day's missing retry is flagged — so the by-hand pass is outside the population only because the window starts on 12-05, and the reader would flag it if the window included it. *(corrected in §9za: it would not be flagged; it would be counted as that day's daily run)*
- **Six synthetic logs, judged by exit code** (scratch, never committed): clean → 0; summary deleted → 1 `NO-SUMMARY`; `failed` true → 1 `FAILED`; a second daily that day → 1 `EXTRA`; start deleted → 1 `ORPHAN-SUMMARY` + `MISSING-START`; torn last line → 1 `BAD-LINE`.

**Pre-registered now, before the data, for Langston to rule on — what the seven pairs decide.** Written before 12-11 so the numbers cannot choose the rule. The unit comment already sizes 3600 high on purpose (too tight costs a half-emptied entry and a class age; too loose costs at most an hour of held lock, ended before 05:37 on schedule), and the 8,280 s worst-case gap to the retry is the hard bound. Proposed:
1. Reader exit 1 on the window 2026-12-05 + 7 → **no re-size**; the item goes to the unit's failure state and its `OnFailure` post, and the window restarts after the defect day.
2. Reader exit 0, worst daily ≤ 360 s (10% of 3600) **and** worst retry ≤ 180 s → **both ceilings stay** (3600 / 1800), recorded as re-sized-and-kept with the two worsts quoted. A lower ceiling buys only an earlier kill of a hung run, which already ends before the retry.
3. Reader exit 0 and either worst above 10% of its ceiling → that ceiling becomes 10× its worst, **capped at 3600 daily** (43% of the 8,280 s gap); a cap hit goes to Langston, not into the unit.

**`Documentation=` fixed in both units** (`comms-infra/systemd/helsinki-tmp-retention.service:3`, `…-retry.service:3`) to one full URL. Measured before the change: `systemd-analyze verify` on Helsinki printed `Invalid URL, ignoring: comms-infra/helsinki/helsinki-tmp-retention` for both installed units, and `systemctl show -p Documentation` kept only the repo URL. After: the edited pair, copied to `/root/ic_unit9/` and verified there, prints nothing for either unit (verify exit 0), and the only non-comment line that differs from the installed copies is `Documentation=`. The daily unit's STILL-OWED comment now names the reader, the per-day assertion, the before-start shape, and the C-2 residual. **The ceilings are deliberately unchanged in this commit** — they change on 12-11 under the rule above.

**The install window.** Opens after the seventh daily pair and its retry: **2026-12-11 03:17Z daily + 05:37Z retry**, then the reader run. Closes at the first drift `PENDING-STALE`: `pending()` (`comms-infra/staging/dt-install-drift`, `PENDING_DAYS` 7) dates each path from the first commit after its install that touches it. The remover's is `b5b46efb7` (2026-12-06T05:54:04Z) → **stale 2026-12-13T05:54:04Z**. Both unit files are enrolled (`dt-install-drift:264`, `:267`), so this commit starts their clock too, about 40 minutes later — the remover's deadline binds. Window: **12-11 ~05:38Z to 12-13 05:54Z**.

**Finding, out of scope — nine more units carry the same split `Documentation=` line** (`systemd-analyze verify`, same run): seven Langston-memory units (`langston-memory-spoold.path`/`.service`, `langston-size-watch`, `langston-selfmemory-backup`, `langston-privacy-check`, `langston-memory-trim`, `langston-memory-fence-check`, each `comms-infra/langston-memory/`) and two Coltrane units (`coltrane-selfmemory-backup`, `coltrane-repo-refresh`, each `repo` + a path). systemd keeps the valid URL and drops the rest; nothing breaks.
DISPOSITION: added to B-LANGSTON-CONTEXT (mine, in flight) — fix all nine at that batch's next unit install, Coltrane's with Langston's.

**Next:** Langston reviews this section at its ref. On 12-11 after 05:37Z: run the reader on `2026-12-05 7`, apply the rule, commit the ceilings, review, install inside the window with the C-1 remover change.
NOT RE-READ: the per-day-count claim and the before-start code lines are mechanism claims I did not route to a fresh reader; Langston is the second pass and has the lines cited.

### 9za. Item 9 amended per Langston's ruling (2026-12-06, `1579025719776772167`): split exit classes, the entries > 0 rule, both caps, the corrected positive control, census 11
Items 2 and 3 of §9z: **PROCEED** as written. Item 1 (the reader and the rule) and item 4 (the census) changed as below. The install window is unchanged: **12-11 ~05:38Z to 12-13 05:54Z**.

**§9z's positive-control sentence was wrong (his catch).** I wrote that the 12-04 by-hand pass "would be flagged if the window included it". It would not: the timer did not fire a daily on 12-04 (the install came after 03:17Z), so the by-hand pass is that day's **one** `daily` start and the reader counts it as the day's run. Re-run at the ref below, live: `2026-12-04 1` flags only `MISSING-START 2026-12-04 retry`; the daily is not flagged. Had the window included it, its 639 s would have set the daily worst, and §9z's rule 3 would have written **6,390 s** into the unit. The 3600 cap is what stops that, and rule 3 below now caps both ceilings.

**The reader, amended — `B_HELSINKI_DISK_RETENTION_PAIRS.py`, `git hash-object` `793d22d9648c…` (0 CR bytes; the Helsinki copy `/root/ic_pairs.py` has the same bytes, sha256 prefix checked on both sides before each live run).**
- **Load-bearing invariant, now in the docstring:** the pairing is one open-start state machine over the whole log, correct only because the remover holds `flock(LOCK_EX|LOCK_NB)` across the whole run (`run():494-498`), so two passes can never interleave lines. If that lock becomes per-mode or blocking, the reader mis-pairs silently; change the reader in the same commit.
- **Two defect classes, two exit codes.** Exit **1** = unit failure (`MISSING-START`, `NO-SUMMARY`, `FAILED`): no re-size; read the unit's failure state and its `OnFailure` post. Exit **3** = a human decides (`EXTRA`, `BAD-LINE`, `ORPHAN-SUMMARY`, and none of exit 1's): no unit failure state exists to read.
- **`BAD-LINE` and `ORPHAN-SUMMARY` are judged inside the window only.** A torn line takes the UTC day of the last good line before it, else the first good line after it; a log with no good line is flagged (fail-closed).
- **A worst duration is MEASURED only from runs with `entries > 0`.** A mode with no such run prints `WORST <mode> UNMEASURED`.
- **Exit 2** on bad arguments, `days < 1`, an unreadable log, or a window ending after today (UTC). The last guard is new since his ruling: on 12-06, `2026-12-05 7` printed ten `MISSING-START` rows for days that had not happened, which reads as a unit failure. It now refuses instead. On 12-11 the last day is today, so run it only after that day's 05:37Z retry.
- **Synthetic logs, judged by exit code** (scratch, never committed; window 12-05 + 2): clean → 0 · summary deleted → 1 · `failed` true → 1 · start deleted → 1 (`MISSING-START` + `ORPHAN-SUMMARY`) · a second daily on a clean day → **3** · torn line on 12-03 (outside) → **0** · torn line inside → **3** · torn last line → **3** · orphan summary on 12-03 (outside) → **0** · retry `entries` 0 on every day → **0** with `WORST retry UNMEASURED` · `days 0` → 2 · window ending 12-11 → 2 · wrong argument count → 2. 13/13 as expected.
- **Live, Helsinki** (`/var/log/helsinki-tmp-retention.jsonl`, 28,084 lines): `2026-12-05 2` → **exit 0**, `WORST daily 4 s` (12-06 03:17:36Z, 1,431 entries), `WORST retry UNMEASURED` (both retries had 0 entries). `2026-12-05 7` → **exit 2**, window not complete. `2026-12-04 1` → exit 1 as above.

**The rule, amended — pre-registered before the data; this is the text applied on 12-11.**
1. **(a)** Reader exit **1** on `2026-12-05 7` → **no re-size**. Read the unit's failure state and its `OnFailure` post; the window restarts after the defect day. **(b)** Reader exit **3** → **no re-size until Langston and the owner decide** whether the window stands; there is no failure state to read.
2. Reader exit 0, worst daily ≤ 360 s and worst retry ≤ 180 s → both ceilings stay (3600 / 1800), recorded as re-sized-and-kept with both worsts quoted. **If the retry is `UNMEASURED`** (no retry in the seven days had `entries > 0`), the retry ceiling is recorded **UNMEASURED-AND-KEPT at 1800**, with the reason: a 0-entry run times process start-up, not the walk, so there is nothing to size it against.
3. Reader exit 0 and either measured worst above 10% of its ceiling → that ceiling becomes 10× its worst, **capped at 3600 for both daily and retry**. A cap hit goes to Langston, not into the unit. A by-hand pass on a day the timer did not fire is counted as that day's run (above), so the cap is also what stops one long by-hand pass from writing itself into the unit.

**Census of split `Documentation=` lines: 11, not 9 (his count).** §9z's nine, plus `helsinki-disk-gauge.service:3` and `coltrane-bridge.service:3`.
- **`comms-infra/systemd/helsinki-disk-gauge.service:3` is this batch's (item 10) and is fixed in this commit** to one full URL (`…/blob/migration/aws-supabase/comms-infra/helsinki/helsinki-disk-gauge`). Only `fa0cf2fbf` had touched the file, and the unit has never been installed, so nothing live changes; it installs with item 10.
- `coltrane-bridge.service:3` joins the other nine.
DISPOSITION: added to B-LANGSTON-CONTEXT (mine, in flight) — now ten units, fixed at that batch's next unit install, Coltrane's with Langston's.

**Next:** Langston reviews this section at its ref with a green CI run id. On 12-11 after 05:37Z: run the reader on `2026-12-05 7`, apply the rule above, commit the ceilings, review, install inside the window with the C-1 remover change.
NOT RE-READ: the synthetic and live exit codes are quoted from my own runs; no fresh reader — Langston is the second pass.

### 9zb. Langston PROCEED at `ad99cd6d1` (`1579039108779479174`) with three binding fold-ins and two nits — C-1 as a mechanism, rules 2 and 3 restated, the f3a7c153a record fixed (2026-12-06; repo and review only, nothing installed, both ceilings unchanged)
**C-1 — the last-day hole is now a refusal in the reader, not a docstring.** On 12-11 a run before that day's 05:37Z retry would have printed `MISSING-START 2026-12-11 retry`, exit 1, and restarted the window on a day nothing failed. The reader now refuses with exit 2 when the window's last day is today (UTC) and the log holds no `retry` summary line dated today. It is self-sourced from the log (no clock cut-off), so a late or slow retry is waited for rather than guessed. Reader `git hash-object` **`3473df2757c7…`** (0 CR bytes); the Helsinki copy `/root/ic_pairs.py` was replaced from this file before the live runs below.
- **Synthetic, judged by exit code** (scratch; window 12-05 + 2, today being 12-06): the 10 log cases of §9za unchanged (clean 0 · summary deleted 1 · `failed` true 1 · second daily 3 · torn line outside 0 · torn line inside 3 · orphan outside 0 · start deleted 1 · retry entries 0 → 0 with UNMEASURED · torn last line 3), plus two new: **retry start and summary both absent on today → 2**, **retry start present but no summary yet (running) → 2**. Argument checks: `days 0` → 2, window ending 12-11 → 2, wrong argument count → 2. 15/15 as expected.
- **Live, Helsinki, 2026-12-06T07:39Z, re-run with the final file (sha256 prefix 7dde7a085c5a matched on both sides):** `2026-12-05 2` → exit 0 (today 12-06 has its retry summary at 05:37:51Z, so the guard passes it), `WORST daily 4 s`, `WORST retry UNMEASURED`. `2026-12-06 1` → exit 0, same. `2026-12-04 1` → exit 1, `MISSING-START 2026-12-04 retry` only (the install-day positive control, unchanged).
- **What the guard can hide, and how it is not hidden:** a retry killed on the last day writes a start and no summary, so the guard would keep refusing instead of printing `NO-SUMMARY`. The refusal text therefore says that a refusal still standing after 06:08 UTC (05:37 plus the retry's 1800 s ceiling) is a unit failure — read the retry unit's failure state and its `OnFailure` post (rule 1a). The time is in the message only; the logic stays log-sourced.
- **N-1 is in the docstring:** if 12-11 returns exit 1 with `MISSING-START` as its only defect, read the timer's `LastTriggerUSec` and the service's `ExecMainStatus` before chasing a failure state; both timers are `Persistent=true` (`helsinki-tmp-retention.timer:12`, `-retry.timer:7`), so a day the box was down arrives as `EXTRA`, not `MISSING-START`. The class stays; the remedy is the same.

**The rule, restated — this supersedes §9za's rules 2 and 3; rule 1 is unchanged. Pre-registered before the data; this is the text applied on 12-11.** Each mode is judged on its own; neither mode's outcome changes the other's.
1. **(a)** Reader exit **1** → no re-size of either ceiling; read the unit's failure state and its `OnFailure` post; the window restarts after the defect day. **(b)** Reader exit **3** → no re-size until Langston and the owner decide whether the window stands. **(c)** Reader exit **2** → the read did not happen; fix the cause and run it again.
2. **A mode printed `UNMEASURED`** (no run of that mode in the seven days had `entries > 0`) → that ceiling is recorded **UNMEASURED-AND-KEPT** at its current value (daily 3600, retry 1800), with the reason: a 0-entry run times process start-up, not the walk. This applies whatever the other mode's outcome is.
3. **A measured worst at or below 10% of its ceiling** (daily ≤ 360 s, retry ≤ 180 s) → that ceiling stays, recorded as re-sized-and-kept with its worst quoted.
4. **A measured worst above 10% of its ceiling** → the new value is 10× that worst. **If that value is at or below 3600 s and does not raise the ceiling, it is written to the unit. Otherwise nothing is written for that mode and it goes to Langston.** No measurement ever raises a ceiling by this rule: for the daily, 10× above 3600 is a hand-off; for the retry, any 10× above 1800 is a hand-off, because a value above the current ceiling says the ceiling was too tight, which is Langston's question, not a formula's.
5. The live-likely case, stated so it is not left to reading: worst daily above 360 s and retry `UNMEASURED` → the daily goes by clause 4, and the retry is UNMEASURED-AND-KEPT at 1800 by clause 2.

**N-2 — WITHDRAWN: `f3a7c153a`'s record was right, and my correction of it was wrong (Langston `1579048924763787325`, measured).** I reasoned from the edited comment's own tokens against the marker list (`validate.mjs:178-186`). The deciding code is the stateful quote scanner `failClosedSourceText` (`validate.mjs:102`+): the apostrophe in *"a failing run's own code"* flips its quote parity for the rest of the file, so `dt_sql_role_setup_tests.py:124` (`# The stand-in psql runs through a shim…`) is read as comment in one version and as string in the other. He ran `detectConnectionSurfaceCounts` both ways at the ref: `direct_psql` **11 → 12**. `f3a7c153a`'s body already said so (*"flips the validator's fail-closed quote tracker and hides one real psql line"*). Its subject stands, and so does the JSON registration. The `MISTAKE: claim-without-object` trailer on `d15ab6b6b` is itself the error; its correction record is the trailer on this section's commit. The completion report takes nothing from the withdrawn text.

**Langston's ruling on §9zb (`1579048924763787325`): CONFIRMED for C-1, the five clauses and the tests; PROCEED to 12-11.** He re-derived the hash, 0 CR, sha256 prefix, all three live runs and ten synthetic shapes of his own. Four fold-ins ride the 12-11 ceilings commit (no new batch):
1. **N-1's sentence is inverted — fix the docstring (`pairs.py:37-39`) and the `MISSING-START` defect text (`pairs.py:118-119`).** On a boot catch-up both timers fire seconds apart, the retry finds the lock held, exits 4 and writes no line (`helsinki-tmp-retention.service:27-28`, his C-3 `1578480795130142844`). So a down day reads `MISSING-START` (daily and retry), and the recovery day's retry can read `MISSING-START` too; `EXTRA` is the unlikely outcome. A `MISSING-START` must send the reader to `LastTriggerUSec`/`ExecMainStatus` **and** to whether the box was down, not rule that out.
2. **N-2 record** — done in this section.
3. **Clause 4's write branch cannot fire, for either mode.** 10% is exactly break-even: a worst above 10% of its ceiling makes 10× that worst larger than the ceiling, which is a raise, which is a hand-off. **So the rule never re-sizes anything automatically: each ceiling is either KEPT (clauses 2, 3) or handed to Langston (clause 4).** The completion report says so in those words.
4. **Exit 3 prints no worsts** (`return 3` comes before the worst block). Move the worst lines above the defect returns, so a window Langston and the owner decide to keep does not need a re-run.

**Next:** on 12-11 after that day's retry summary is in the log: make fold-ins 1 and 4 in the reader, re-test, run it on `2026-12-05 7`, apply the five clauses, commit (reader + ceilings or keeps + fold-in 3 wording), review, install inside the window (12-11 ~05:38Z to 12-13 05:54Z).
NOT RE-READ: the synthetic and live exit codes are from my own runs; no fresh reader — Langston is the second pass.

### 9zc. §8d step 8 on the fresh T0 — the T+24 h access-time sample, graded against §8b as pre-registered: **PASS** (read 2026-12-06T19:59–20:10Z)
**The criterion, quoted as pre-registered (§8b), unchanged:** *"PASS: at T+24 h and T+48 h no Coltrane entry has an atime inside the 06:00Z run window, other than paths Coltrane declared live."* No live-path declaration was received; no path is exempt.

**Objects (Helsinki, `/root/ic_inst/`).** T0 = `t0b/after.tsv` (224,618 entries, 183 trees, atime set to 2000-01-01 at 12-05 19:34:21–31Z, §9v). T+24 h = `t24_20261206.tsv` (220,668 rows, walk started 19:59:27Z) + `t24_gone_20261206.txt`, by `t24walk.py` (sha256 `55681e6c…`, the §9r instrument, unchanged). Grader `t24grade2.py` (sha256 `fa5af988…`): joins the two files on path and counts entries whose `atime_ns` lies in `[start, end)`; arguments `t0b/after.tsv t24_20261206.tsv 2026-12-06T06:01:44Z 2026-12-06T06:04:21Z`.
**The run graded:** the 12-06 `langston-privacy-check.service` run, invocation `827e8874…`, 06:01:44–06:04:20Z, exit 0. **Its R-1 block is §9y's 12-06 receipt** (same run): both invariants hold; `opened_without_noatime` 0, **an upper bound on access-time refreshes, not a count**.

| measure | value |
|---|---|
| trees present / in T0 | 151 / 183 |
| trees gone | 32 — each named exactly once in `/var/log/helsinki-tmp-retention.jsonl`, `"action": "removed"`, class `coltrane`, in the 12-06 03:17Z daily run (its summary: `coltrane/removed: 52`, `form: mtime_only`, `failed: false`) |
| entries common to T0 and T+24 h | 220,668 (only-T0 3,950, all in gone trees; only-T+24 h 0) |
| types in the common set | files 209,796 · directories 10,746 · symlinks 106 · other 20 |
| common entries with atime moved | 21,072 (directories 10,746 · files 10,288 · symlinks 38) |
| atime hour histogram of those | 12-05T19 10,648 · 12-06T07 10,350 · T08 48 · T15 26 |
| **inside the run window [06:01:44Z, 06:04:21Z)** | **0** (non-directory 0) |
| mtime changed | 2 (one non-directory) |

**Grade: PASS**, by the letter.
- **The instrument can see a hit (positive control).** Same files, same grader: the 12-06T07 hour holds 10,350 moved entries, and 38 symlinks moved outside the window — so a link touched in the window would have been counted.
- **Thinner than the 12-05 FAIL population, stated so it is not read as more.** The symlinks that failed in §9r were 581 at this T0; 106 remain, because the 32 gone trees held most of them. 106 of 106 links present carry no in-window atime.
- **No entry carries an atime in the 03Z or 05Z hour**, the remover's 03:17Z daily and 05:37Z retry passes. That matches its code — directories opened `O_NOATIME|O_NOFOLLOW` (`helsinki-tmp-retention:93`), entries only `lstat`'d (`:20`) — but how much of each tree those passes walked is not measured here.

**The out-of-window moves, attributed only where established.**
- **12-05T19 (10,648), mostly `kd-r3-pm-final-method`** (10,659 moved entries in that tree across all hours): atimes 19:39–19:40Z, after T0, a tree Coltrane was working in. Consistent with his own live use; not attributed by process.
- ⚠️ **12-06T07 (10,350, directories only) — my own census, the instrument perturbing the object.** My one-shot unit `ic-census-1206-post.service` ran 07:40:01–07:40:08Z (journal); its `post` step ends with `find /tmp -mindepth 1 -mtime +30 -atime +30 -ctime +30`, which lists directories without `O_NOATIME`. The atimes sit at 07:40:06–08Z. **Control** (Helsinki, `/root`, same ext4 `relatime`): a directory and a subdirectory with atime set to 2000-01-01, then that exact `find` → both atimes moved to the run time. The unit is gone (0 `ic-*` units loaded, no `ic-` or census timer).
  - **Effect on the remover:** `_tree_reason` applies the atime cutoff to every entry, directories included, so once the term arms (2026-12-12T19:33:38Z) a tree holding one of these directories is kept until 2026-12-13T07:40Z (7 days, `COLTRANE_AGE_S`) — at most about 12 hours of delayed reclaim, in the safe direction (keeps, never deletes wrongly).
  - **Effect on T+48 h — it blinds part of the next sample.** Under `relatime` an access refreshes atime only when atime ≤ mtime/ctime or atime is over 24 h old. Every entry whose atime moved at or after 2026-12-06T06:01:44Z — **10,424 now** (07Z 10,350 + 08Z 48 + 15Z 26), more if Coltrane keeps working — will not record an access during the 12-07 06:00Z run, whatever that run does. The 12-05T19 moves are over 24 h old by then and stay sensitive.
- **12-06T08/T15 (74):** not attributed.

**Proposal for T+48 h (to Langston — a deviation from the pre-registered method, so it needs his ruling):** before 2026-12-07T05:30Z, re-set to 2000-01-01 the atime of every entry in the 151 present trees with the §9v `t0walk.py` mechanism (`O_NOATIME` descriptors, mtime passed back unchanged), recorded with before/after counts as T0c; then take T+48 h at or after 2026-12-07T19:34:31Z exactly as planned and grade the 12-07 run window against §8b unchanged. This restores the sample's sensitivity to the whole population without moving the window or the criterion. **Without a ruling by 05:30Z** I take T+48 h on the current state and record the directory/file leg as blind for the entries above, by count.
**Discipline until T+48 h and the arming:** no walk of `/tmp` by me that does not use `O_NOATIME`.

**Next:** Langston's ruling on the T0c proposal → T+48 h at or after 2026-12-07T19:34:31Z with its R-1 block (the 12-07 run) → item 9 on 12-11 (§9zb).
NOT RE-READ: the census-`find` attribution rests on the timing match and one control, not a fresh reader; the relatime blinding is the kernel's documented rule, not tested on these entries. Langston is the second pass.

### 9zd. Staging install record repaired — `dt-install-drift` alerts `03d7a84e` / `e6a44885` resolved on a clean run (2026-12-11T02:06Z)

**What fired.** The staging `dt-install-drift` unit failed with two classes: `DRIFT /etc/dawntrader/logrotate-app.conf` (`03d7a84e-052e-40ae-8db4-4212aca33fa1`) and `PENDING-STALE comms-infra/staging/logrotate-dawntrader-app.conf` (`e6a44885-b5da-47f4-8dfe-d82fb95f90c1`). **Cause (Langston measured it himself, `1580767391665627321` §2):** line 10 of `/var/lib/dt-install-drift/installed.sha` dated the conf at `4456f515`, whose conf blob is `276985f7…`; the installed bytes are blob `041be082…` = blob at `ca1aab07f` = blob at HEAD `4d7fd521c`. **The installed file was right; the record's provenance was wrong** — bug taxonomy (1), a record defect, repaired with provenance-true shas. Neither alert was cleared by fiat.

**The fix (`ic_drift.sh`, under Langston PROCEED `1580748108046930091` C-1..C-4 and `1580767391665627321` C-1..C-3, deadline corrected to before 05:15:00Z because `RandomizedDelaySec` re-rolls on re-activation).** Run 02:06:47Z, tag `drift-20261211T020647Z`:
1. Tagged backups of the record and the checker in `/root` on staging (kept).
2. Two per-file overrides appended to the record, atomically (temp in the same directory, 0644 root:root, rename): `ca1aab07fab008cdac7d10e8f4179419f519d419 comms-infra/staging/logrotate-dawntrader-app.conf` and `a2e9dc970e2d43a6ec0c7e69805203ae151f055e comms-infra/staging/dt-install-drift`. Overrides are last-wins in file order (checker `:1105`).
3. The checker swapped from live blob `8ede8b5f` (= blob at `6c5f985e`) to the committed blob `cdf5824e` (= blob at `a2e9dc970` = blob at HEAD), via a 0700 root:root temp and rename. **Per Langston, the swap does not change how staging grades** (the staging box dict is byte-identical between the two copies; the whole 53-line diff is in the `dawntrader-agent` block); its purpose is to stop the checker itself going `PENDING-STALE` under the default `PENDING_DAYS = 7`.

**Readback (all asserted in-script, exit 4 on any miss):**

| check | result |
|---|---|
| record mode / owner | `644 root:root`, 3,231 B |
| checker mode / owner / blob | `700 root:root`, 75,738 B, blob `cdf5824efdbc…`, sha256 `2c6ca974465f…` |
| record parsed by the new checker's own reader | default `8e165d1d612f…`, 27 overrides, **0 problems**; both new lines read back as their exact shas |
| tail-2 lines | both 40-hex, both paths present in the checker's `files` list |

**The grading run (hand-started 02:06:48Z).** `systemctl start` rc 0, `Result=success`, `ExecMainStatus=0`, exit 02:06:50Z. The journal shows every enrolled path `OK`, including `/etc/dawntrader/logrotate-app.conf = … at ca1aab07fab0` and `/usr/local/sbin/dt-install-drift = … at a2e9dc970e2d`, and ends `dt-install-drift dawntrader-staging: PASS`. **Positive control for the classes file:** before the fix the same file held exactly the two failing rows (`DRIFT …logrotate-app.conf`, `PENDING-STALE …logrotate-dawntrader-app.conf`); after the run it was readable, had no `CRASH` line (so the run graded rather than died — `main()` writes `CRASH -` first, `:1212`) and held **0 lines**.
- **C-2 (bytes still match the record after the run):** conf blob `041be08259666cf0f71ed2da312ed6876a429467`, checker blob `cdf5824efdbc2ba693cdcd5b02af82bfee5d09d8` — both as the overrides say.
- **C-3 (no ack; resolve only on a classes file free of both paths, run named):** resolved `--by cc-infra` at 02:07:19.921Z (`03d7a84e`) and 02:07:21.397Z (`e6a44885`), evidence `dt-install-drift-PASS-20261211T020648Z-classes-empty-record-ca1aab07f+a2e9dc970-checker-cdf5824e-C2-rehash-ok-Langston-1580767391665627321`. Both read back `state=resolved`. (The resolve CLI stamps `acknowledged_at` = `resolved_at` on an unacked row; that is not a separate ack.) No fresh `dt-unit-failure@` row was minted, because the run passed.

**Cleanup.** Removed from staging: `/root/ic_drift.sh`, `/root/ic_dtid_new`, `/root/ic_rdr.py`. Kept until this batch closes: the two `drift-20261211T020647Z` backups and `/root/ic_drift.log`.

**Next:** the 05:15Z scheduled run is the first unattended confirmation; then the `#1004` RUNNING_ISSUES items, then item 9 in its window (12-11 ~05:38Z → 12-13 05:54Z).
NOT RE-READ: none load-bearing here beyond what Langston measured at `4d7fd521c` and the in-script assertions above.

### 9ze. Item 9 read on 2026-12-13: seven pairs PASS, both ceilings KEPT by the rule, fold-ins 1 and 4 made; the install window was missed during a laptop outage (2026-12-13; repo only, nothing installed)
**The window was missed, and why.** §9z planned the read and the install for 12-11 after the retry, inside **12-11 ~05:38Z to 12-13 05:54Z**. Kyle's laptop restarted on 12-12 and the Claude sessions were not running again until 12-13; I resumed after 05:54Z. Nothing was read, committed or installed in the window. Helsinki itself was not affected: `uptime -s` 2026-04-09 07:00:02, `last -x reboot` shows no boot since, so the seven pairs below ran on schedule. **What the window's close actually is:** §9z defines it as "the first drift `PENDING-STALE`" and dates it 12-13T05:54:04Z. The 12-13 drift run (05:23:39Z, `dt-install-drift: PASS`) printed `PENDING` for the remover, `helsinki-tmp-retention.service` and `-retry.service`, each "7.0 days ago" from install `9ae917023f2e`. The next run is **2026-12-14 05:22:44Z** (`systemctl list-timers`), where those paths are past `PENDING_DAYS` 7. So the date in §9z has passed, and the first `PENDING-STALE` event has not happened yet. Which of the two binds is Langston's call (proposal below), not mine.

**The read.** Reader at this commit (`git hash-object` `cd3c97f3bee4…`; the LF copy `/root/ic_pairs2.py` on Helsinki, sha256 `ce4346971373…`, same value on both sides), on `/var/log/helsinki-tmp-retention.jsonl`, `2026-12-05 7` → **exit 0**, `RESULT PASS - 7 day(s) from 2026-12-05, one daily and one retry pair each, none failed`. The pre-fold-in reader (`/root/ic_pairs.py`, sha256 `7dde7a085c5a…`) gave the same 14 lines and exit 0 before the edit.
| day | daily start → summary | s | entries | retry s | retry entries |
|---|---|---|---|---|---|
| 12-05 | 03:17:18Z → 03:17:20Z | 2 | 1,348 | 0 | 0 |
| 12-06 | 03:17:36Z → 03:17:40Z | 4 | 1,431 | 0 | 0 |
| 12-07 | 03:18:23Z → 03:18:27Z | 4 | 1,671 | 0 | 0 |
| 12-08 | 03:18:39Z → 03:18:40Z | 1 | 1,632 | 0 | 0 |
| 12-09 | 03:17:59Z → 03:18:00Z | 1 | 1,559 | 0 | 0 |
| 12-10 | 03:18:57Z → 03:19:17Z | **20** | 1,548 | 0 | 0 |
| 12-11 | 03:18:40Z → 03:18:41Z | 1 | 840 | 0 | 0 |
`WORST daily 20 s (run started 2026-12-10T03:18:57Z, entries=1548; 1-s log resolution)` · `WORST retry UNMEASURED`. All 14 summaries `failed=False`.

**The rule, applied as written in §9zb (not re-derived):**
- **Daily — clause 3: KEPT at 3600, recorded as re-sized-and-kept, worst 20 s** (at or below 360 s, 10% of 3600).
- **Retry — clause 2: UNMEASURED-AND-KEPT at 1800** (no retry in the seven days had `entries > 0`; a 0-entry run times start-up, not the walk).
- Clause 4 not reached. **Fold-in 3, in the words Langston asked for: the rule never re-sizes anything automatically — each ceiling is either KEPT (clauses 2, 3) or handed to Langston (clause 4).** Both were kept.
- So no `TimeoutStartSec=` value changes. Both unit comments now record the result (`helsinki-tmp-retention.service:31-35`, `helsinki-tmp-retention-retry.service:13-14`); the daily's "STILL OWED, Step 9" line is replaced by the kept figure.

**Fold-ins 1 and 4, made in the reader (`B_HELSINKI_DISK_RETENTION_PAIRS.py`):**
1. **N-1 corrected** (docstring `:37-42`, `MISSING-START` text `:121-123`): a down day reads `MISSING-START` (daily and retry) because on a boot catch-up both Persistent timers fire seconds apart and the retry finds the lock held, exits 4, writes no line; the recovery day's retry can read `MISSING-START` too; `EXTRA` is the unlikely outcome. The defect text now sends the reader to `LastTriggerUSec`, `ExecMainStatus`, the `OnFailure` post **and** whether the box was down.
4. **Worst lines moved above the defect returns** (`:141-148`), so exit 1 and exit 3 print them too (as information, never a re-size); the docstring's first paragraph (`:6-7`) says so.
**Re-test, judged by exit code** (synthetic logs built on Helsinki from the real 12-05/12-06 lines, run as `2026-12-05 2`, then removed): clean → **0** with both WORST lines; a duplicated 12-06 daily → **3** `EXTRA` **and both WORST lines printed** (fold-in 4's positive control: the old reader printed none on exit 3); the 12-06 retry lines removed → **1** `MISSING-START` with the new text **and both WORST lines printed**. Live `2026-12-05 7` → 0 as above.

**Proposal for Langston — the install.** Item 9's install is the three files whose clocks are running: the remover (C-1 five prefixes, `ba4306380`; tranche-B fold-ins `b5b46efb7`) and both units (`Documentation=` `43454c5c2`, and this commit's comments), all at this commit, by the §9 form (`git show <ref>:<path>` → `/root/ic_*`, hash parity, copy, `daemon-reload`, `systemd-analyze verify`, `installed.sha` lines for the three paths moved to the ref, `dt-install-drift` run by hand reading PASS with no `PENDING` for them). **Proposed timing: after your review, and before the 2026-12-14 03:17Z daily pass** — so the first pass under the new remover is a scheduled one, and the install lands before the 05:22:44Z drift run would raise `PENDING-STALE`. If you rule that §9z's date binds and the window is closed, the alternative is a fresh window stated by you, and the 12-14 05:22Z `PENDING-STALE` is expected: routed to me, never acked, resolved on the PASS run after the install.
NOT RE-READ: the rule application is arithmetic against §9zb's text; the "first PENDING-STALE is the 12-14 run" reading is a mechanism claim from `PENDING_DAYS` and the 12-13 journal, not routed to a fresh reader — Langston is the second pass.

**Next:** Langston rules on the fold-ins, the rule application and the window; then the install, then items 10 and 11.

### 9zf. Item 9 INSTALLED at `106d010f6` inside Langston's fresh window (2026-12-13T10:45Z), C-1/C-2/C-3 met; the §9zd record corrected

**Ruling carried out:** Langston `1581612927960621118` — PROCEED on the read, the rule application and fold-ins 1 and 4 at `106d010f6`; old window closed 2026-12-13T05:54:04Z; **fresh window now → 2026-12-14T03:17:00Z** (the daily remover timer); conditions C-1..C-3.

**C-1 (a 4/4-green CI run whose head contains `106d010f6`):** run `49094625931` at `106d010f6` itself — Test Suite, TypeScript Check (baseline gate), Build, Docker Build all `success` per job. (Also `49095228808` at descendant `dbd009adc`, 4/4 per job.)

**The install (`/root/ic_i9.sh`, tag `i9-20261213T104539Z`, every step asserted in-script, exit 4 on any miss; log kept at `/root/ic_i9.log`):**
1. Preconditions: both retention services `inactive`; mirror `/srv/dawntrader-backup.git` head `e2123449f120`; for each path the live blob equals the recorded old blob, and the blob at `106d010f6` **equals** the blob at the mirror head (so the install is also current, not only reviewed); `git show 106d010f6:<path>` copy re-hashed to the same blob.
2. **Positive control for the PENDING reading, same instrument:** the 12-13 05:23Z Helsinki drift run printed exactly **3** `PENDING` lines — these three paths, each "7.0 days ago" from `9ae917023f2e`.
3. Tagged backups of the three files and the record in `/root/ic_i9/bak/` (kept to batch close).
4. Copy into place via a temp in the same directory and rename:

| path | old blob | new blob = blob at `106d010f6` | mode | sha256 |
|---|---|---|---|---|
| `/usr/local/bin/helsinki-tmp-retention` | `c93e8102032f` | `832cd4bf3b3a` | 755 root:root | `892eaee104a9…` |
| `/etc/systemd/system/helsinki-tmp-retention.service` | `3119c43ea6eb` | `087f1dd44875` | 644 root:root | `af2a6a79432b…` |
| `/etc/systemd/system/helsinki-tmp-retention-retry.service` | `a0b8f4bb833b` | `1e294873c397` | 644 root:root | `3b5c10482765…` |

5. `daemon-reload` rc 0; `systemd-analyze verify` on both units rc 0 (it printed only the pre-existing `Invalid URL` notices for the relative `Documentation=` lines of seven `langston-*` and two `coltrane-*` units — not these two, not new). Loaded values: daily `TimeoutStartSec=1h`, retry `30min`, `NeedDaemonReload=no` on both — the kept ceilings.
6. Timers after the reload: remover **2026-12-14 03:18:06Z**, retry 05:37:55Z, `dt-install-drift` **re-rolled to 05:15:23Z** (from 05:22:44Z — the re-roll you predicted). The install landed ~16.5 h before the remover's next pass, so **its first pass under the new binary is a scheduled one**.
7. Record: the three lines for these paths moved from `9ae917023…` to `106d010f6f7636155e7ebf61d94de369ed9b0a44`, atomically (temp in the same directory, fsync, 0644 root:root, rename). Both timer lines stay at `9ae917023…` (their blobs did not change).

**C-2 — the record read back through the checker's own reader** (the live `/usr/local/sbin/dt-install-drift`, blob `cdf5824e…` = blob at the branch head, loaded as a module, `read_installed_shas(BOXES[hostname])`): `default 8e165d1d612f, 10 overrides, problems 0`; the three overrides read back as `106d010f6f76…` exactly. **The grading run, hand-started 10:45:40Z:** `systemctl start` rc 0, `Result=success`, `ExecMainStatus=0`, exit 10:45:41Z. Journal: all seven retention paths `OK` (the three at `106d010f6f76`, both timers at `9ae917023f2e`, both `onfailure.conf` at `8e165d1d612f`), ending `dt-install-drift dawntrader-agent: PASS`. **`PENDING` lines in this run: 0**, against 3 in the control run above; every non-`OK` journal line of the run (143) is a `pam_unix` session line, the header, the `PASS` line or a systemd start/stop line. `/run/dt-install-drift.classes` is 1 byte, a single newline — no class. After the run the three files still hash to the new blobs and the reader still reads 0 problems.

**C-3 — no ack anywhere.** No alert was acked or resolved by this install; none was minted (the run passed). If anything item-9-shaped fires at the 12-14 runs it is routed to me and resolved only on a named PASS run.

**Langston's nit, carried to the completion report:** on exit 3 the reader's WORST lines may include the run being excluded — keep "information only", and never copy an exit-3 WORST into a unit comment without re-running on the decided window.

**§9zd record corrections (Langston `1581612927960621118`, re-derived here from the staging journal):**
- **What I said in the dispatch was an adjacent-object join.** The staging run on 12-13 exited **05:15:21Z** `PASS`. The **05:23:39Z** run, and the three `PENDING` lines, are **Helsinki's** (`dawntrader-agent`) — §9ze reports them correctly as Helsinki's; pairing them with the staging run was wrong.
- **The first unattended staging pass was 12-11 05:18Z, not a future one** (§9zd's "Next" line was written before it ran). **Three consecutive unattended passes, all three now read directly** from `journalctl -u dt-install-drift` on staging: **12-11 05:18:47Z PASS · 12-12 05:15:19Z PASS · 12-13 05:15:21Z PASS**, each followed by "Deactivated successfully". **Positive control, same command:** it shows the 12-10 05:19:33Z `FAIL (2 problems)` run (the one that minted `03d7a84e`/`e6a44885`) and the 12-11 02:06:50Z hand-started PASS. **PREVIOUSLY STATED (Langston's form): one pass directly measured, two inferred from zero install-drift / `dt-unit-failure@` rows since 12-10 among 5,273 queue rows. NOW: all three read from the journal; the queue read 5,274 rows at ~10:47Z. REASON: the journal reaches back to 12-10, so the indirect leg is not needed.**

**Helsinki files:** removed `/root/ic_i9.sh`, `/root/ic_i9rec.py`; kept to batch close `/root/ic_i9/` (backups + staged copies) and `/root/ic_i9.log`.

NOT RE-READ: none load-bearing beyond in-script assertions and journal lines quoted above; Langston is the second pass.

**Next:** Langston confirms the install; the 12-14 03:18Z remover pass and the 05:15Z drift run are read as the first unattended confirmation; then items 10 and 11.

### 9zg. Langston's item-9 fold-ins (`1581625596553986081`): the dry run on the installed copy, the remover suite into CI, the stale `installed.sha` retired (2026-12-13; dry run measured on Helsinki, the rest repo and review only)

**Fold-in (1a) â€” `helsinki-tmp-retention --dry-run` on the INSTALLED copy, before the first real pass (12-14 03:18:06Z).** Run 2026-12-13T10:56:25Z as root, `/usr/local/bin/helsinki-tmp-retention --dry-run`, stdout to `/root/ic_i9/dryrun.out`, stderr to `/root/ic_i9/dryrun.err`.
- **Object:** the installed binary. `git hash-object /usr/local/bin/helsinki-tmp-retention` = `832cd4bf3b3a927a2918a95d02ad662f08c99d40` = `git rev-parse 106d010f6:comms-infra/helsinki/helsinki-tmp-retention` (same surface both sides: git's blob hash).
- **Result:** exit **0**, **5 s**, stderr **0** lines, stdout 272 lines = 1 `start` + 270 `entry` + 1 `summary`. Start: `entries 671, form mtime_and_atime, form_why "O_NOATIME installed 2026-12-05T19:33:38Z (7.6 d ago)", retry_too_early []`. Summary counts: `root_fixture/would_remove 267 Â· coltrane/would_remove 3 Â· coltrane/kept 28 Â· excluded/kept 5 Â· other/kept 368`, `failed false`, `skipped_for_retry 0`. Entry lines (population: all 270 entry lines in the file): 267 `root_fixture`/`would_remove` + 3 `coltrane`/`would_remove`, nothing else. The 267 root fixtures are leftover test directories (`drift-mut-*`, `addr-gates-*` â€¦, read from the entry names only; /tmp contents not read).
- **It wrote nothing (read after the run):** `/var/log/helsinki-tmp-retention.jsonl` last line is still the 05:38:09Z `retry` summary, mtime 05:38:09.491Z, 4,043,680 B; `/opt/helsinki-tmp-retention/state.json` mtime 05:38:09.489Z (both predate the dry run by 5 h 18 m). Matches the code at `106d010f6`: dry mode prints instead of `append_line`, skips `save_state`, returns `would_remove` before `remove_entry`.
- **PREVIOUSLY STATED (Langston, and my handover note): "~10 min at the item-5 rate". NOW: 5 s. REASON: measured; 671 entries, and no holder census was slow today. It decides nothing â€” the real pass also removes.**

**Fold-in (1b) â€” the remover suite now runs in CI.** `.github/workflows/ci.yml`, job `test`, step "Access-hardening tool tests": `sudo python3 comms-infra/helsinki/tests/test_helsinki_tmp_retention.py`. **`sudo` because** the suite refuses unless root (`test_helsinki_tmp_retention.py:495-496`: it chowns fixtures to `nobody`/`daemon`); every path it writes is under `$HOME`, never /tmp. **Portability read before pushing:** the same file at `HEAD` passed **109/109, exit 0** as root on staging (Ubuntu 24.04.3, Python 3.12.3, `HOME=/root/ic_rt/home`) and on Helsinki. Not run on a GitHub runner yet â€” the first CI run is that proof.

**Fold-in (2) â€” `/opt/helsinki-tmp-retention/installed.sha` is retired; the one record is `dt-install-drift`'s (Â§15, Langston's preference).** The file reads `2b819301dbffb114466b800ace5510bc8f131f04` / `2b819301â€¦ comms-infra/helsinki/helsinki-tmp-retention` (126 B, written 12-04 17:23:51Z), which is stale since `106d010f6`. **Nothing reads it:** `git grep installed.sha -- comms-infra` names exactly two references to this path â€” the checker's mode/owner enrolment `dt-install-drift:282` and the test fixture `drift_tests.py:166-167` â€” and the remover never opens it (`STATE_DIR` holds `state.json` and `run.lock`). **So deleting the file alone would raise `MISSING` on the next drift run.** The change: drop the `private` entry and fix the comment at `dt-install-drift:278`; drop the two fixture lines.
- **Test:** `drift_tests.py` on Helsinki against the edited tree: **134 passed, 0 failed**. **Control:** the same new tests with `DRIFT_SRC` pointed at the checker at `HEAD` (still enrolling the file the fixture no longer creates): **128 passed, 6 failed**, first fail "clean install: exit 0, PASS, every file OK" â€” so the suite does see the enrolment.
- **Install order, after review + 4/4 CI:** (i) install the new `dt-install-drift` on **both boxes** (the checker is one script and staging runs it too — left alone, staging's copy reads as `PENDING` against the new blob), hash = blob at the reviewed sha, and append `<sha> comms-infra/staging/dt-install-drift` to each box's `/var/lib/dt-install-drift/installed.sha`; (ii) only then `rm /opt/helsinki-tmp-retention/installed.sha` (a copy kept in `/root/ic_i9/bak/`); (iii) run `dt-install-drift` by hand â†’ expect `PASS`, empty classes file. Doing (ii) before (i) would page.

**Nit (3):** the Helsinki drift timer's next run is **12-14 05:21:26Z**, not 05:15:23Z (read-site: `systemctl list-timers dt-install-drift.timer`; it moves daily, so the completion report quotes a read, never a carried figure).

**Helsinki files:** added `/root/ic_i9/dryrun.{out,err}` (kept to close), `/root/ic_dt/` (test tree, removed after this section's install). Staging `/root/ic_rt/` (portability run) removed.

NOT RE-READ: the "nothing reads it" absence rests on the `git grep` above (positive control: the same grep finds the two enrolment/fixture hits); Langston is the second pass.

## 9zh. Langston's review of §9zg, and the FINDING-1 fix (Infra Claude, 2026-12-13)

**Ruling (`1581629273775542283`, at `c78d5e54a`):** PROCEED on fold-in (2) (installed.sha retirement) and the §9zg record; CHANGES-NEEDED on fold-in (1b). He widened the "nothing reads it" absence repo-wide (`dt-review grep @c78d5e54a 'installed\.sha'`, ~50 hits, zero code references to `/opt/helsinki-tmp-retention/installed.sha`) and confirmed that all seven scenarios call `fresh()` first, so a root run cannot reach the real `/tmp`.

**FINDING-1, fixed here:** the remover suite sat 2nd of 14 commands in the "Access-hardening tool tests" `run: |` block, which Actions runs under `bash -e`; a red there would abort the step and skip the 12 checks after it, with nothing saying so. It now has its own step, "Helsinki /tmp remover tests", with `if: ${{ !cancelled() }}`, the same pattern as "Token-watch storage tests". The access-hardening block is back to its pre-§9zg contents.

**FINDING-2, pre-registered disposition (not a code change):** the likeliest first red is the positive control `A: positive control - a plain listing of an aged directory moves its access time`, which tests the runner's atime behaviour (holds under `relatime`, fails under `noatime`). If that is the red, it is a test-environment issue: gate the control on `/proc/mounts` for the fixture's filesystem and skip it where atime is off. The tool and its `O_NOATIME` assertion are not weakened or dropped.

**Binding condition on landing (shared CI surface):** if the first run whose head contains this commit is red in "Helsinki /tmp remover tests", the next push reverts that step only (keeping the two repo-only changes from §9zg), and it re-lands after the portability fix. C-1 reads "a 4/4 run whose head contains this commit"; a pending or cancelled run is not that run.

**Install order unchanged from §9zg**, held until 4/4. **Step-10 ask:** a `DELETED_COMPONENTS_LOG.md` entry for the retired `/opt/helsinki-tmp-retention/installed.sha`, with the enrolment removal, the repo-wide census above and the rollback copy in `/root/ic_i9/bak/`, same form as the 11-24 remover retirement entry. Written at install, when the file is actually removed.

## 9zi. Fold-in (2) INSTALLED on both boxes, in §9zg order (Infra Claude, 2026-12-13 ~11:48Z box clock)

**Gate:** CI run `49103024707` at `149214b9a` (contains `c78d5e54a` and `97fa00fe5`): Build, Test Suite, TypeScript Check (baseline gate), Docker Build all success; steps "Helsinki /tmp remover tests", "Access-hardening tool tests" and "Token-watch storage tests" all success. So the §9zh binding condition (revert on red) did not fire, and FINDING-2's atime control passed on the runner.
- **(i)** Pre-install, both boxes ran blob `cdf5824efdbc` (= the checker at `a2e9dc970`/`9ae917023`). Installed `git show c78d5e54a:comms-infra/staging/dt-install-drift` to `/usr/local/sbin/dt-install-drift` (the path the unit's `ExecStart` names), 0700 root:root, 75,812 B. Git blob hash of the installed file on each box = `55222a817fe9ebd484d805610d7de5772096dba2` = `git rev-parse c78d5e54a:comms-infra/staging/dt-install-drift` (same surface: git blob hash). Appended `c78d5e54a71593c5028af51519ed0610f24a1c97 comms-infra/staging/dt-install-drift` to each `/var/lib/dt-install-drift/installed.sha`. Backups in each box's `/root/ic_i9/bak/`.
- **(ii)** Helsinki `/opt/helsinki-tmp-retention/installed.sha` copied to `/root/ic_i9/bak/`, `cmp` equal, removed. The directory now holds `run.lock` and `state.json` only.
- **(iii)** `systemctl start dt-install-drift.service`, both boxes: `dawntrader-staging: PASS` (44 OK lines), `dawntrader-agent: PASS` (22 OK lines), `Result=success`, `ExecMainStatus=0`, `/run/dt-install-drift.classes` = one `\n` (`write_classes` joins zero failure lines, `:1220`). Both list `/usr/local/sbin/dt-install-drift … at c78d5e54a715` OK; Helsinki lists the remover binary, both units, both timers and both onfailure drop-ins OK.
- **Step-10 ask done:** `DELETED_COMPONENTS_LOG.md` entry, 2026-12-13.
- Helsinki `/root/ic_dt/` removed. Next unattended runs (read 12-14): remover 03:18:06Z; drift Helsinki 05:21:26Z, staging 05:24:48Z (read from `systemctl list-timers` today; they move daily).

## 9zj. Item 9 first unattended verification, recovered Dec 17

The Dec 14 Helsinki daily retention process started at 03:18:07 UTC and completed at 03:18:15 UTC. The journal and retained JSONL both record the same start and summary. The daily scan removed 295 of 725 entries: 267 root fixtures, 6 Coltrane entries, and 22 other entries. It reported no failure and no entries deferred to retry. The scheduled retry completed at 05:38:58 UTC with an empty input. The first run's nonempty removal census is the positive control for the same retained ledger.

Dec 14–17 recorded four daily start/summary pairs and four retry start/summary pairs. The daily removals were 295/725, 28/437, 6/413, and 18/408 entries, respectively. All eight summaries had `failed=false`. The current remover and the two service unit Git blob hashes match `106d010f6`. The drift checker hash on both hosts matches the installed `c78d5e54a` blob. Helsinki drift ran at Dec 14 05:23:28 UTC and checked all seven enrolled retention paths OK, then passed each of the next three morning runs. At the Dec 17 read, Helsinki's class file contained one newline. Staging's Dec 14 checker passed at 05:18:10 UTC. Its Dec 17 checker failed on the existing `PENDING-STALE scripts/dt-deploy.sh` warning tracked with OLD in `1583133968193163446`.

This is a headless service verification with systemd and the retained remover ledger as its evidence surfaces. Owner read, NOT RE-READ for final step completion. The next work remains items 10 and 11 in the existing plan.
