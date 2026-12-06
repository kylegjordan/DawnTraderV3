# B-HELSINKI-DISK-RETENTION — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (unchanged from the scope)
owner: Infra Claude · reviewer: Langston · scope: `B_HELSINKI_DISK_RETENTION_SCOPE.md` (r3 `f4d5eeb01`) · plan: `SPRINT_TO_LIVE_PLAN.md` §0a Infra order 5h (line 98) · decision KD-191 · Step 2 r2 2026-12-04 (Langston PROCEED with six conditions, `1578378468469641267`, folded in — §L)

> **Ordering:** the audit (§A) comes first and the plan (§P) falls out of it. Every plan item names the audit finding it rests on (`← A-n`). Anything without audit treatment is marked `UNAUDITED`; any load-bearing claim not routed to a fresh reader is marked `NOT RE-READ`.
> **Every free-space figure in this document names its quantity and its time** (Langston's condition 1). `bavail` = `statvfs` `f_bavail × f_frsize` = what `df` prints as *Avail* and what a non-root process (Coltrane, Langston) can actually use. `bfree` additionally includes the root reserve (≈3.09 GiB on this filesystem).

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | scope §1a line 39: my 10:17Z walk "refreshed 59 entries" | **4,877** top-level entries | Langston's measurement (`1578366416871096373`, §8 item 2); line 39 is corrected in this commit |
| 2 | scope §2 OBJ-9: PASS at ≥ 30 GiB free | **pre-registered here (§P9): bavail ≥ 30 GiB**, priced on the aged subset | Step-1 number withdrawn (§8 item 6); the aged subset is now measured (A-6) |
| 3 | scope §2 OBJ-1: critical "below the Langston memory harness floor plus a margin" | **critical below 4 GiB bavail**, anchored on the largest measured Helsinki working set | C-1: the 10 GiB constant was written for the staging run and does not apply to Helsinki (A-2); line 54 is corrected in this commit |
| 4 | scope §8b C-2: producers name 20,860 of 28,513 root entries (73.2%) | **every prefix with 3+ entries attributed** to a producer at `path:line`; the residue is 710 bare `tmp*` entries + 2,167 singletons (0.035 GiB), named | exhaustive prefix enumeration (A-4) |
| 5 | scope §1 table: root `/tmp` 28,513 entries / ≈3.70 GB | **28,512 entries / 3.53 GiB** allocated (root walk 11:15:25Z) | re-measured as root; scope figure was bytes in GB, this is allocated GiB |
| 6 | scope §1 table: Coltrane `/tmp` ≈24.07 GB | **623 entries / 22.46 GiB** allocated (same walk) | same: GB vs GiB, allocated blocks |
| 7 | scope §1 line 16: "8,348,495,872 free (7.78 GiB)" at 10:42:37Z; elsewhere "9.20 GB free" | **bavail 8,313,024,512 B (7.74 GiB) at 11:15:25Z**; bavail 8,311,349,248 / bfree 11,633,963,008 at 11:28:07Z | "free" did not name its quantity; the 9.20 GB figure matches neither bavail nor bfree and is dropped |
| 8 | scope §1 table: scratch fixtures "1.85 GB aged 7–30 days" | **2,910 non-`inv-*` dirs, 1.789 GiB; only 107 dirs / 0.044 GiB are ≥ 30 days old** (2,675 / 1.683 GiB are ≥ 28 days) | re-measured; most of this class crosses 30 days around 12-05/12-06, so a 30-day rule will remove it within days, not now |
| 9 | scope §1 line 33: `langston-bridge.log` and `cc-discord-inbox.jsonl` had no logrotate rule | **confirmed: neither is rotated.** My facts probe printed "rotated-by" hits for both; both were false matches (a substring of `discord-langston-bridge.log`, and a comment line in `/etc/logrotate.d/discord-langston-bridge` that excludes the inbox) | read the rule file directly |
| 10 | scope §8 item 1: `measure_followup_memory.py` "only warning at `:541`" | **`:541-543` prints WARNING and `return 2`** | Langston's second review; corrected in the scope in this commit |
| 11 | scope §8b C-1 cited `capture_followup_bodies.py:265` for "the run is meant for the staging box" | **`measure_followup_memory.py:265`**, which is a comment (intent, not current practice); the current-practice read is that `/var/lib/token-watch` (`PRODUCTION_ROOT`, `:125`) exists on staging and not on Helsinki | wrong file named; corrected in the scope in this commit |
| 12 | A-4 r1: 2,167 singletons; table rows summed to 28,509 against a stated 28,512 | **2,162 singletons + 4 two-entry test prefixes (8 entries)**; rows now close exactly at 28,512 root-owned | Langston C2; re-counted from the same 11:15:25Z walk (`/root/ic_s2m.json`) |
| 13 | A-2 r1: the 10 GiB constant "does not bind this box" | **it does refuse on Helsinki** (measures whichever box runs it; 7.71 GiB bavail < 10.74 GB now); it is not a disk-health floor | Langston C4 |
| 14 | A-3 r1: the 02:00Z atime reader "unattributed" | **attributed to a crew root SSH session** (two automated candidates ruled out by permission and by code read) | Langston C6; A-3 |

## 1. Sources read (the six, plus the census)

| # | source | read |
|---|---|---|
| 1 | code at `origin/migration/aws-supabase` | `langston-privacy-check`, `langston-size-watch` (`_alerts` :252-278, `heartbeat()` :289-365), the producers in A-4, `dt-backup-sync.sh`, `discord-langston-bridge.py` `sweep_scratch()` |
| 2 | runtime (Helsinki, as root) | one O_NOATIME, no-file-open walk of `/tmp` + scratch at 11:15:25Z (`/root/ic_s2m.json`); facts probe at 11:28Z (systemd 255, tmpfiles rules, mount options, atime readers, crontabs, logrotate.d, journald, process/socket reads); `journalctl` for the OpenClaw gateway |
| 3 | `SYSTEM_IMPACT_MAP.md` | `langston-privacy-check` (:4185-4192), the size-watch alarm rows (:4239-4242), the Langston server row (:1488), the voice archive row (:3218) |
| 4 | `SYSTEM_MANUAL.md` | no coverage of Helsinki disk, tmpfiles or the privacy check (`grep -c` 0 for each; the same grep returns 23 lines for "openclaw", so the instrument reads the file). **Silence noted as a governance gap: judged at Step 10 (Helsinki host operations are SIM-scope, not System-Manual-scope).** |
| 5 | ledger | `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, completion reports, by path name: no earlier Helsinki retention decision besides KD-191 and the 11-30 census. OpenClaw: `RUNNING_ISSUES` #42/#47/#88 are pre-decommission operations; no entry records the gateway being stopped. |
| 6 | `bridge/canonical/` | predates Helsinki; no coverage (recorded as a finding, per the rule). |
| census | writers / readers / deleters / schedulers per class | A-3 to A-9 below |

## §A — AUDIT

### A-1. The disk, in the right quantity
- Filesystem `/dev/sda1`, total 80,307,429,376 B, mounted `relatime`. `/tmp` is on it.
- 11:15:25Z: bavail 8,313,024,512 B (7.74 GiB). 11:28:07Z: bavail 8,311,349,248, bfree 11,633,963,008 ⇒ root reserve 3,322,613,760 B (3.09 GiB).
- 15% of total = 12,046,114,406 B. **bavail is under it now** (7.74 < 11.22 GiB).
- ⇒ The gauge must read **bavail**: Coltrane and Langston cannot use the reserve, so a gauge on bfree would report 3 GiB of room that their reviews do not have.

### A-2. The 10 GiB constant is a precondition, not a disk-health floor (C-1, Langston C4)
`measure_followup_memory.py:125` `PRODUCTION_ROOT = "/var/lib/token-watch"`; `:129` `FLOOR_BYTES`; `_free(path="/")` `:304` reads the root filesystem of whichever box runs it. `:265` is a comment stating the staging intent. Current practice: `/var/lib/token-watch` exists on staging and **does not exist on Helsinki** (measured 12-04). **The constant does refuse on Helsinki:** `_free("/")` measures whichever box runs it, and at 7.71 GiB bavail (~12:05Z) it is below 10,737,418,240 B (10.74 GB), so that arm is refused right now. What it is **not** is a disk-health floor: it was written as a precondition for the staging run, which is why it is not the critical basis below. **Supporting fact:** the warn level (11.22 GiB, P1) sits above the 10.74 GB precondition, so the gauge warns *before* that arm starts refusing. If it is ever cited as "the" floor, both copies are swept (`measure_followup_memory.py:129`, `capture_followup_bodies.py:71`).
- **Helsinki basis instead:** the largest single working set measured on the box is one Coltrane review checkout, `b-db-map-step9.8cMNHk`, 1,346,859,008 B (1.25 GiB). The `copytree` and transcript-pass working sets are **not measured**; they are named as unmeasured.

### A-3. Why 30-day `/tmp` aging removes nothing (scope §1a, confirmed)
- Distro rule `D /tmp 1777 root root 30d` (`/usr/lib/tmpfiles.d/tmp.conf:11`), `#q /var/tmp 1777 root root 30d` at `:12`. systemd 255; default age-by `abcmABM`; `/etc/tmpfiles.d/` holds no `tmp.conf`.
- Langston measured it (§8 item 2): 26,250 entries with mtime > 30 d, of which 26,239 had atime < 2 d; positive control 0 with atime > 30 d.
- **Atime readers on Helsinki (C-3).** Searched (regex `-atime|-amin|st_atime|getatime|O_NOATIME|noatime|abcm|[^a-z_]atime[^a-z_]`, `venv` and `*.pre-*`/`*.bak*` excluded) in `/etc/cron.{d,daily,weekly,hourly,monthly}`, `/var/spool/cron/crontabs`, `/etc/crontab`, `/etc/systemd/system`, `/usr/local/bin`, `/usr/local/sbin`, `/opt/langston-memory/bin`, `/opt/discord-bridges`, `/etc/tmpfiles.d`. **One hit: `/etc/cron.daily/man-db:35`** (`find /var/cache/man -type f -name '*.gz' -atime +6`), which ages `/var/cache/man`, not `/tmp`. Plus systemd-tmpfiles itself (default `abcmABM`). **Limit, stated:** a reader whose code does not use one of those words (e.g. a tool that reads files and so *refreshes* atime without *consulting* it) is invisible to this search; the privacy check is such a refresher and is known by measurement, not by this grep. `NOT RE-READ` for the claim "no other atime consumer exists in unnamed directories".
- **Added at the fresh-reader pass:** `/etc/cron.weekly/man-db` was searched and has no atime line. **An unidentified atime REFRESHER exists:** `/root/.openclaw/{credentials,workspace,delivery-queue}` carry atime 2026-12-04 02:00:52Z and `/tmp/alert-t-m9n6uq12` 02:02:43Z. No cron or timer fires then except `dt-push-notice.sh` (root cron, every 2 min), Langston's `dt-backup-sync.sh` (02:00:01Z, as `langston`) and `dt-deploy-notice.service` (02:00:53Z); a crew root SSH session (journal session 280234) opened at 02:00:47Z. With `relatime` an atime moves at most once a day per file, so this shows *a* read, not how often.
- **Attribution (Langston C6), settled from source, no observation window:** (i) `dt-backup-sync.sh` runs as `langston`; `/root/.openclaw` is mode 700 root (`stat`), so it cannot traverse it — **ruled out by permission**. (ii) `dt-deploy-notice.service` runs `User=langston` — **ruled out by the same permission**. (iii) `dt-push-notice.sh` (root, 220 lines): every reference to `/tmp`, `openclaw`, `alert-t`, `HOME`, `/root`, `find`, `cd` and `rm` in the file is its own `mktemp /tmp/dt-push-notice-cmp-XXXXXX` (`:144`) and the matching `rm -f "$CMP"` (`:173`) — **ruled out by code read**. (iv) The SSH log shows short root sessions from the crew key starting 01:59:38Z; one opened 02:00:47Z (sshd 3309110, journal session 280234), five seconds before the 02:00:52Z atime on `/root/.openclaw`, and another opened 02:02:02Z, forty seconds before the 02:02:43Z atime on `/tmp/alert-t-m9n6uq12`. My own transcript shows my Helsinki disk-size survey (`du -xs` over `/root`, `/tmp` and their children) issued at 02:00:30Z, 02:00:42Z and 02:01:59Z. ⇒ **the reader is a crew session — mine, measuring the disk — not an automated reader.** `du` reads directory entries, which refreshes directory atime under `relatime`. Route (a) is unaffected (mtime only); P6 item 2 is no longer held on it.

### A-4. Root `/tmp` — exhaustive producer table (C-2)
**Population: root-owned top-level entries in `/tmp`** — root walk 11:15:25Z: 28,512 entries, 3.53 GiB. (All owners: 29,219 = root 28,512 + Coltrane 623 + `langston` 7 + `nobody` 77; the last three are outside this table.) Prefix → producer (`comms-infra/` unless absolute):

| prefix | entries | producer |
|---|---|---|
| `dtapi-t-` | 12,204 | `staging/tests/dt_api_tests.py:66` |
| `setter-t-` | 10,353 | `staging/tests/setter_tests.py:69` |
| `drift-mut-` | 962 | `staging/tests/drift_mutations.py:150` |
| `drift-t-` | 928 | `staging/tests/drift_tests.py:36` |
| bare `tmp*` | 710 | `tempfile.mkdtemp()` with no prefix: `staging_session_tests.py:37`-family callers and ad-hoc runs; **not attributed to one line** (corrected 2026-12-06, tranche B C-3: at least 15 of these are not directories but zero-byte `tmp*-q345.json.lock` files left by `discord/langston_queue_test.py`, whose `finally` removed the json and not its lock - see the C-1 addendum below) |
| `dtapi-mut-` | 457 | `staging/tests/dt_api_mutations.py:101` |
| `setter-mut-` | 265 | `staging/tests/setter_mutations.py:86` |
| `ass-t-` | 150 | `staging/tests/staging_session_tests.py:37` |
| `lmw-owner-` | 127 | `langston-memory/bin/langston-memory-write:2908` |
| `alert-t-` | 93 | `staging/tests/alert_tests.py:28` |
| `lmw-selftest-` | 27 | `langston-memory/bin/langston-memory-write:2623` |
| `dt-sql-role-setup-tests-` | 17 | `staging/tests/dt_sql_role_setup_tests.py:54` (corrected 2026-12-06, tranche B C-1: this row also named `dt_sql_tests.py:52`, but that line makes `dt-sql-tests-`, a different prefix - see the C-1 addendum below; line numbers are as of `ae12c03e2`) |
| `lane-probe-` | 14 | `discord/langston_alert_lane_probe.py:30` |
| `clean-stop-` | 11 | `discord/test_bridge_clean_stop.py:41` |
| `probe-bridge-` | 9 | `discord/langston_bridge_recovery_probe.py:23` |
| `drift-win-` | 7 | `staging/tests/drift_tests.py:556` (corrected 2026-12-04 at Step 3: `discord/dt-deploy-drift.sh:152` makes `dt-drift-XXXXXX` and removes it with `trap ... EXIT` at `:153`, so it is not a producer of this prefix) |
| `kfw-mut-` | 3 | `scripts/analysis/kraken_fee_ladder_mutation_test.py:359` (repo root) |
| `drift-g12-` | 2 | `staging/tests/drift_tests.py:418` |
| `token-watch-census-` | 2 | `token-watch/tests/test_census_correction.py:43` (repo root) |
| `token-watch-creator-` | 2 | `token-watch/tests/test_creator_stake.py:34` (repo root) |
| `token-watch-p11-` | 2 | `token-watch/tests/test_p11_cold_census.py:23` (repo root) |
| singletons | 2,162 (0.035 GiB) | one-off names (`discord/test_address_gates.py:26`, `test-wake-filter-cuts.py:237/:330/:374/:402`, `test-wake-state-unsaved.py:55`, `test-dt-deploy-windows.py:42`, hand runs); **residue, named** |
| `systemd-private-*`, X11 dirs | 5 | systemd / X — **excluded from every rule** |

**Reconciliation (closes exactly):** 12,204 + 10,353 + 962 + 928 + 710 + 457 + 265 + 150 + 127 + 93 + 27 + 17 + 14 + 11 + 9 + 7 + 3 (17 rows, 26,337) + 8 (four two-entry prefixes) + 2,162 singletons + 5 excluded = **28,512** = root-owned total. OBJ-3's gate counts this population.

Other owners, outside the 28,512: `langston` 7 entries / 0.16 GiB; `nobody` 77 / 0.01 GiB.

**C-1 addendum (tranche B, 2026-12-06; Langston 1578460496141615115 C-1). The table above is a RESIDUE census: it lists the prefixes found in `/tmp` on 12-03, not every prefix a test can make. A PRODUCER census - every root test that names a temporary-directory prefix - adds four that left no residue that day, so they sit inside the singletons row or nowhere:** `addr-gates-` (`discord/test_address_gates.py:65`), `drift-af-` (`staging/tests/drift_tests.py:985`), `dt-sql-tests-` (`staging/tests/dt_sql_tests.py:91`), `setter-mutant-` (`staging/tests/setter_tests.py:263`); line numbers at the tranche-B commit. **C-3 adds a fifth, from a FILE producer:** `discord/langston_queue_test.py` used `tempfile.mktemp(suffix="-q345.json")` and its `finally` unlinked the json but not the lock beside it (`langston_queue.py` `_lock_path` = path + `.lock`), so every run left one root-owned `tmp*-q345.json.lock`; Langston counted 15 (2026-10-08 to 2026-11-08), all inside the bare `tmp*` row above. The test now puts the queue file inside `TemporaryDirectory(prefix="langston-queue-t-")` (`:196`), so the json, its lock and its archive go together on pass and fail, and a killed run leaves a prefixed directory the remover can age at 7 days. Control on Helsinki 2026-12-06: the new test 102 passed, lock files in `/tmp` 3 before and 3 after; the old test, same run, 3 before and 4 after. **The C-2 rider adds a sixth:** `staging/tests/gate_tests.py` made `gate-t-` directories with no teardown at all (residue 0 on 12-03, so no residue census could see it); it now uses the shared helper (`:59`). The remover's fixture list grows from 20 to 26 prefixes. **The counts and the reconciliation above are unchanged** - they describe the 12-03 walk, and a re-count would describe a different day. Helsinki `/tmp` at 2026-12-06 03:3xZ held, top level by name: `addr-gates-` 1 (root), `drift-af-` 0, `dt-sql-tests-` 1 (root), `setter-mutant-` 1 (root), of 1,346 entries.

### A-5. Coltrane `/tmp`
623 entries, 22.46 GiB, in 405 name groups. 31 groups exceed 100 MiB (21.03 GiB); 26 of those are older than 7 days (18.05 GiB). Largest: `b-db-map-step9.8cMNHk` 1.25 GiB. About 52 Chromium/Playwright profile directories, 4 KiB–260 KiB each. Coltrane's units and wrapper set no `TMPDIR` (grep of `/etc/systemd/system/coltrane*`, `/usr/local/bin/coltrane*`: no match), so he uses `/tmp`. A private `TMPDIR` for him is **UNAUDITED** and not proposed.

### A-6. The one-time removal set, by class (from the 11:15:25Z walk)

| class | rule | entries | bytes | GiB |
|---|---|---|---|---|
| Coltrane, all groups | > 7 d by mtime | 483 | 20,315,136,000 | 18.920 |
| root test fixtures (20 prefixes in A-4) | > 7 d | 25,324 | 3,481,288,704 | 3.242 |
| root, everything else (bare `tmp*`, singletons) | > 30 d | 2,067 | 29,106,176 | 0.027 |
| other owners | > 30 d | 77 | 6,410,240 | 0.006 |
| excluded (`systemd-private-*`, X11) | never | 5 | 36,864 | 0.000 |

The four two-entry test prefixes found at the C2 reconciliation join the fixture class (20 prefixes; r1 read 16 prefixes, 25,319 entries, 3,481,116,672 B): +5 entries / 172,032 B over 7 d, and at most 8 entries leave the "everything else" row. No GiB figure changes at three decimals.

Outside `/tmp`: `/root/.npm` 6,735,118,336 · `/root/.cache` 734,470,144 · `/root/.openclaw` 679,985,152 (blocked on A-9) · journald 1.7 G with a 1 G cap ⇒ ≈0.7 GiB.
Not removed: Langston transcripts 5,014,478,848 (OBJ-5 withdrawn) · scratch (A-7) · `/home/coltrane/.codex` 1,673,240,576 (Coltrane's own store, out of scope) · backup mirror 794,570,752 (A-8).

### A-7. Scratch outside the sweep
`sweep_scratch()` (`discord-langston-bridge.py:1100-1113`, `SCRATCH_KEEP_S` 7 d at `:82`) covers `inv-*` only and is working. Non-`inv-*`: 2,910 dirs, 1.789 GiB; ≥ 30 d: 107 / 0.044 GiB; ≥ 28 d: 2,675 / 1.683 GiB. ⇒ OBJ-4's 30-day rule removes almost nothing today and ≈1.64 GiB about 12-05/12-06. It is **excluded from the OBJ-9 threshold** so the threshold does not depend on the calendar.

### A-8. Backup mirror auto-gc (scope §7 item 5)
`comms-infra/helsinki/dt-backup-sync.sh:45-46` (comment) and `:137`: fetches run with `gc.auto=0` so gc cannot delete packs under a running clone; `:231` runs `git -c gc.autoDetach=false gc --auto` synchronously inside the lock after the reproduction gate. **gc runs; no change.** The 3,388 loose objects are under git's default `gc.auto` threshold (6,700), which is why it has not packed them.

### A-9. Open-file holders at measurement time (OBJ-8 evidence)
`/proc/*/fd` + cwd census at 11:15:25Z, `/tmp` only: `openclaw-0` held by PID 2304407 (`openclaw-gatewa`); a deleted file `#128391` held by PIDs 4119647 `cron` / 4119648 `sh`; `dt-drift-BQclKz` held by PID 4119682 `curl` (the drift checker mid-run). ⇒ live holders exist during normal operation; the OBJ-8 check is not hypothetical.

# 🟨 FINDING — decommissioned OpenClaw gateway still running

`/root/.config/systemd/user/openclaw-gateway.service` (v2026.4.14) is **enabled and active since 2026-05-06 12:16:57 UTC** — the decommission day in `CLAUDE.md` §8.1. Main PID 2304407, 219.6 M memory + 254.2 M swap, 9 h 19 min CPU. Listens on `127.0.0.1:18791`, `127.0.0.1:18789`, `[::1]:18789`; two established outbound connections to Cloudflare IPv6 on 443 (**purpose not established**). cwd `/root`; holds `/root/.openclaw/tasks/runs.sqlite` (+wal/shm) and a deleted lock under `/tmp/openclaw-0/`. Journal shows a daily "update available" line, the last on 12-02. The System Impact Map (`:1488`) records OpenClaw as decommissioned. No local client connections to 18789/18791 were seen (`NOT RE-READ`: one sample, not a census over time).
**Consequence for this batch:** OBJ-6 cannot remove `/root/.openclaw` while the gateway holds its database; rule 18 needs the service stopped and disabled first, with a blast-radius read.
**DISPOSITION: folded into this batch (OBJ-6, §P6).**

## §P — PLAN

**Objective → plan coverage (Langston C5).** Every scope objective is named here, so none is unaudited at a later step.

| objective | plan item |
|---|---|
| OBJ-1 gauge + reader of its silence | P1 |
| OBJ-2 `/tmp` aging | P2 |
| OBJ-3 my tests clean up | P3 |
| OBJ-4 scratch outside the sweep | P4 |
| OBJ-5 Langston transcripts | **WITHDRAWN at Step 1** — scope §2 and §8 item 5; no plan item, nothing removed (A-6 "Not removed") |
| OBJ-6 caches and legacy | P6 |
| OBJ-7 logs | P7 |
| OBJ-8 safe at the moment of deletion | P8 |
| OBJ-9 threshold, pre-registered | P9 |

### P1. OBJ-1 — gauge, with a named reader of its silence ← A-1, A-2, C-4
1. **Sampler** `helsinki-disk-gauge` (new, `comms-infra/helsinki/`), root, hourly systemd timer: `statvfs("/")` → bavail, bfree, total, timestamp, plus per-class sizes by `lstat` walk only (O_NOATIME directory fds, no file opens, same `st_dev`). Appends one JSON line to `/var/log/helsinki-disk-gauge.jsonl` (root, logrotated weekly ×8).
2. **Levels, on bavail, explicitly ordered warn > critical:**
   - **warn:** bavail < 12,046,114,406 B (15% of total, 11.22 GiB).
   - **critical:** bavail < 4,294,967,296 B (4 GiB) = about 3 × the largest measured single working set (1.25 GiB, A-2). The multiplier is a judgement, and the `copytree`/transcript working sets are unmeasured.
   - 12.05 GB > 4.29 GB, so the levels cannot invert.
3. **Alert path:** the existing `_alerts` transport pattern from `langston-size-watch` (`:252-278`: `sudo -u langston ssh … staging` + `shlex.quote`, timeout 180, never raises), `--by cc-infra`, category `health_check`. Level-triggered, one dedupe key per level (`helsinki-disk-warn`, `helsinki-disk-critical`), id persisted at once. Resolves with evidence `RUNLOG:<line>` when bavail exceeds the level + 1 GiB (hysteresis).
4. **True on arrival (Langston condition 2):** the gauge is armed **before** the one-time application. warn is true on arrival (7.74 < 11.22 GiB), so it fires once as a real, **unforced** row. That row is OBJ-1's positive control for verify (a): no temporary threshold is needed. It resolves itself after the application. If critical is also true at arm time, it fires once at critical severity, and the application is the action on it.
5. **C-4 — the reader of the gap:** a dead-man row on the size-watch `heartbeat()` pattern (`:289-365`): `add --triggers-at now+6h --dedupe-key helsinki-disk-gauge-heartbeat`, re-armed each run when less than 3 h remain (≈ 8 rows a day); the prior row is resolved with `RUNLOG:<next line>` first, a not-found prior counts as discharged, and **a failed resolve skips the re-arm** (else the dedupe collapses onto the old row). If the sampler or its transport dies — including a full disk where it cannot write — the row comes due within 6 h and surfaces in every CC turn's due-alerts hook, off-box. The hourly series itself is read by me at Step 7 and at the 7-day close (OBJ-9(b)).
- *Verify:* (a) the arrival warn row exists, unforced, with its id; (b) it routes to Infra in the hook; (c) series has no gap > 2 h over 7 days; (d) a mutation run with the transport broken shows the heartbeat row coming due (driven through the production entry point, judged by exit code).

### P2. OBJ-2 — `/tmp` aging, route (a) ← A-3, A-4, A-5, §8 item 4
- **Route (a):** one remover, `helsinki-tmp-retention` (root, daily timer), with per-class ages: Coltrane-owned **mtime > 7 d AND atime > 7 d** (standing rule; see C1 below); root test-fixture prefixes (the 20 in A-4) mtime > 7 d; everything else mtime > 30 d. Excludes `systemd-private-*`, `snap-private-tmp`, `.X11-unix`, `.ICE-unix`, `.XIM-unix`, `.font-unix`, `.Test-unix`. Each candidate goes through the OBJ-8 check (P8).
- **Distro aging switched off** by a drop-in `/etc/tmpfiles.d/tmp.conf` (same basename, shadows `/usr/lib`): `D /tmp 1777 root root -` plus the `#q /var/tmp 1777 root root 30d` line reproduced, so `/var/tmp` is unchanged.
- **This departs from §8 item 3's `mM:` drop-in, with the reason:** tmpfiles has no owner or prefix selector (so it cannot give Coltrane 7 d and the rest 30 d), and it respects only a BSD flock, never open files or working directories (§8 item 4). Routes (b) and (c) would leave Coltrane's checkouts depending on every creator taking a lock.
- **C-3 composes:** `langston-privacy-check` opens files with `O_NOATIME` (root may) — hygiene, so it stops falsifying atime for any atime-based tool. Its detection is unchanged.
- **Langston C1 — the idle-but-live checkout.** The OBJ-8 check (P8) is a point-in-time open-handle test; it cannot see a Coltrane checkout read yesterday and due to be read tomorrow with nothing open now. Once `O_NOATIME` is live on the privacy check, atime under `relatime` is an honest "last read" again, so the standing Coltrane rule takes the second term **atime > 7 d**. **Ordering:** the second term means something only ≥ 7 days after `O_NOATIME` is live (every atime was refreshed by the 06:00Z privacy check on 12-04), so: (1) `O_NOATIME` ships first; (2) the **one-time application stays mtime-only**, protected by the A-9/P8 check plus its retry pass; (3) the remover enables the atime term automatically only when the recorded `O_NOATIME` install time is ≥ 7 days old, and logs which form it applied. **Call-out:** before the one-time application I post in #general to Coltrane, naming the 483 entries / 18.92 GiB and the run time, because he owns them and is the only one who would notice a missing checkout.
- *Verify (Langston C3):* ⛔ **never `systemd-tmpfiles --remove`, and never `--create --remove`** — on a `D` line that empties `/tmp` on the spot, live checkouts and OBJ-9's evidence with it. Langston named `systemd-tmpfiles --clean --dry-run`; **this box's systemd 255.4 has no `--dry-run`** (its `--help` lists `--clean`, `--remove`, `--cat-config`, `--prefix`, `--root`, and no dry-run flag). So the drop-in is verified two read-only ways: (i) `systemd-tmpfiles --cat-config`, showing our `/etc/tmpfiles.d/tmp.conf` shadows `/usr/lib` and the effective `/tmp` line carries age `-`; (ii) a discriminating test confined to my own scratch: a config file naming only `/root/ic_tmpf/tmp`, run as `systemd-tmpfiles --clean --prefix=/root/ic_tmpf <that file>` (given files are the only rules read; `--prefix` confines them again), with an aged entry inside — the line with age `-` keeps it, the same line mutated to `m:1s` removes it (exit-code judged). Then the remover's own `--dry-run` listing before its first live run; after it, one named entry older than its age is gone and one fresh entry survives; the next 06:00Z privacy check passes with `O_NOATIME` (exit 0, its own row).

### P3. OBJ-3 — my tests clean up ← A-4
Each producer in A-4 removes its directory on pass and fail (`try/finally` / `trap`). Verify: per-prefix delta 0 per suite **and the total root `/tmp` entry count** unchanged after a full run (C-2); a mutation that removes one cleanup makes the count rise (exit-code judged).

### P4. OBJ-4 — scratch outside the sweep ← A-7
Manifest (name, size, mtime) of non-`inv-*` scratch dirs older than 30 d committed before removal; keep-list named; `inv-*` untouched. Expect ≈0.044 GiB now, ≈1.6 GiB once the class ages.

### P6. OBJ-6 — caches and legacy ← A-6, FINDING
1. `/root/.npm`, `/root/.cache`: cleaned monthly by the P2 remover's sibling job; nothing backed up.
2. **OpenClaw, rule 18:** blast-radius read (listeners 18789/18791 — local clients over a sample window, not one sample; anything on the box referencing the ports or `/root/.openclaw`, the 02:00Z reader of A-3 is attributed to my own crew session (Langston C6), so it does not hold this item); **remove the two lines at `/root/.bashrc:100-101` (`# OpenClaw Completion` + `source "/root/.openclaw/completions/openclaw.bash"`) BEFORE the directory goes, or every root login prints an error**; add the disabled, inactive system unit `/etc/systemd/system/openclaw-ccdt.service` to the rule-18 set; `systemctl --user stop` then `disable openclaw-gateway`; wait one day for anything that complains; then archive and delete `/root/.openclaw`, the unit, and the two Telegram-era logs (`cc-comms-bridge.log`, `cc-bridge-inbox.jsonl`). `DELETED_COMPONENTS_LOG.md` entry; SIM `:1488` corrected.
3. **Tarball route: `UNAUDITED`.** The nightly Drive bundle is made on the laptop side, so "the existing nightly backup location" is not reachable from Helsinki as written. Step 3 does not delete until the route is named and agreed with Langston; never the I.T.-and-Security folder.

### P7. OBJ-7 — logs ← scope §1, row 9 of §0
- logrotate rules (weekly, compress, delaycompress, rotate 8, missingok, notifempty; `copytruncate` only where the writer keeps its handle and cannot reopen — read per writer at Step 3): `discord-cc-bridge.log`, `dt-deploy-drift.log`, `dt-push-notice.log`. `langston-bridge.log` is stale since 2026-07-02 (no writer) ⇒ rule 18 with the Telegram-era logs, not a rotation rule.
- journald: `/etc/systemd/journald.conf.d/size.conf` `SystemMaxUse=1G` (today: default cap = min(10% of fs, 4 G), 1.7 G used).
- `cc-discord-inbox.jsonl` stays unrotated (its existing rule file excludes it on purpose).
- *Verify:* `logrotate -d`, one forced rotation per rule, writer still writing; `journalctl --disk-usage` ≤ 1 G after vacuum.

### P8. OBJ-8 — safe at the moment of deletion ← A-9
Before each unlink/rmtree: scan `/proc/*/fd` and `/proc/*/cwd` (root) for any path under the target; skip and log if held; re-check immediately before the unlink. Directory trees are removed with `O_NOFOLLOW` fds, same `st_dev`. Skipped items get one retry pass ≥ 2 h later. *Verify:* a held-open file and a process with cwd inside a target are both skipped (test drives the production entry point).

### P9. OBJ-9 — threshold, pre-registered ← A-1, A-6
- **Planned (bavail):** 7.74 (now) + 18.92 (Coltrane > 7 d) + 3.24 (fixtures > 7 d) + 0.03 (other root > 30 d) + 6.27 (npm) + 0.68 (`.cache`) + ≈0.7 (journald) = **≈ 37.6 GiB**. OpenClaw (0.63) and scratch (A-7) are excluded so the threshold depends on neither the tarball route nor the calendar.
- **PASS (a):** bavail ≥ **30 GiB**, measured as root within 1 h after the application **including** the single retry pass of OBJ-8-skipped items. The 7.6 GiB margin absorbs held items and growth between 11:15Z and the application.
- **PASS (b):** over the 7 days after install, the hourly bavail series never crosses the warn level (11.22 GiB), and has no gap > 2 h.
- **FAIL:** either one fails. That is a result: it reopens the rule that missed and is not extended.

### P10. Owed items from scope §7
- item 3 (Coltrane producer table): A-5 by size group; per-name producer lines for Coltrane are his review tooling and are covered by the owner rule, not by prefix — **stated, not enumerated**.
- item 5: A-8, no change.
- item 7: `DEPLOY_WINDOWS.jsonl` `open` row for the 7-day window, in this commit (owner `cc-infra`).
- item 8: A-6.

## §L — Langston's Step-2 ruling (`1578378468469641267`, 11:52:36Z)
PROCEED to Step 3 with six conditions; all six are folded in this revision: **C1** atime second term + ordering + #general call-out (P2) · **C2** A-4 population defined and reconciled exactly (A-4, §0 row 12) · **C3** never `--remove`; his literal dry-run command does not exist on systemd 255.4, so two read-only verifications replace it (P2) · **C4** A-2 reworded, warn-above-precondition stated (A-2, §0 row 13) · **C5** objective → plan table, OBJ-5 WITHDRAWN with citation (§P) · **C6** 02:00Z reader settled from source (A-3, §0 row 14). Carried from his ruling: CI green on `ae12c03e2` before the Step-3 push; the OpenClaw receipt carries root-side evidence at Step 4; he grades the 30 GiB PASS from `statvfs` himself.

## Fresh reader
REVIEWER: claim-only · A/B/C, other consistent states · hits: `.bashrc:100-101` source of `/root/.openclaw`; `cron.weekly/man-db` unread; `openclaw-ccdt` unit; 02:00Z atime reader on `/root/.openclaw` + `/tmp`; true-on-arrival needs the gauge installed before the application · re-derived y (all five at Helsinki; the 02:00Z reader attributed at r2 from source, A-3)

## Plain-language summary
The cleanup can free about 30 GB on the Helsinki server: almost all of it is Coltrane's old review copies, my own test leftovers, and a package cache. A gauge goes in first, warns the crew while the disk is still filling, and has a backstop alarm if the gauge itself stops. The check also found the old OpenClaw service still running months after it was retired, so the plan shuts it down properly before deleting its files.
