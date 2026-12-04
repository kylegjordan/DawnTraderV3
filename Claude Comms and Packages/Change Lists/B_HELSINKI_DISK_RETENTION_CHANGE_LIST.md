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
| `4ec92ef7b` | CI fix: the remover names `dt-sql` in its docs, so it is registered in `scripts/db-helper-retire/surface-baseline.json` (`{"path":"comms-infra/helsinki/helsinki-tmp-retention","markers":{"dt_sql":1}}`) with a `documentation_marker` entry in `typed-exclusions.json`. Run 47344243365 at `c83e4e2bf` was red on exactly this (remover unclassified). |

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
- Re-run with a 14,400 s timeout (`/root/ic_p3/run2.sh`): BEFORE TOTAL 29,310; `drift_tests.py` exit 0 with AFTER identical per prefix (TOTAL 29,310). The three long mutation suites were still running at 15:17Z; their results go into this file when done.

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
