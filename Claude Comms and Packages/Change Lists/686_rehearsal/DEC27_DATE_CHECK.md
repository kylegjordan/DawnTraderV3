# #686 first transition — date check for Sun 2026-12-27 09:00-10:00Z

OLD (CC-A), 2026-12-26, for PM's KD-272 resume ask. The Dec 25 slot did not run (usage stop, KD-106). **Nothing here is approved: the date needs Kyle's yes through PM.** This file follows `DEC25_DATE_CHECK.md` row by row and records only what a Sunday date changes. The procedure moves to r29 for the date (§6).

Staging reads were taken at **2026-12-26 09:15-09:25Z**: files, the process table, timers and cron, and logs. There was no database read. The register was read at branch head `3614f6ff721a38c93c3aa9dd508389a15e141da0`, register blob `733dbdf65bad8e4b1ebfc911d50524e3e50cae67`.

## 1. Dated values, checked for Dec 27

| value | Dec 27 status | evidence (read 12-26) |
|---|---|---|
| T0 / slot end for `slot686_read.sh` | **`2026-12-27T09:00:00Z` / `2026-12-27T10:00:00Z`** | new arguments; script unchanged |
| incumbent pid 1798845, start Dec 7 08:39:34Z, restarts 730, build `bf656884c` | **holds** | `pm2 jlist`; `dist/BUILD_SHA` and clone HEAD both `bf656884c…` |
| worktree is exactly ` M bridge/canonical/phase9_predictive-learning.json` | **holds** | `git status --porcelain` |
| daily `canonical_bridge_sync` at boot time-of-day | **holds: 08:39:43, 20 min before T0** | today's two `.md` rewrites at 2026-12-26 08:39:43.28Z |
| weekly weights write at boot + 7k days | **Dec 27 is boot + 20 d, so there is no write in or near the slot. The next write is Dec 28 08:39:34Z, about 23.6 h after T0.** As on Dec 25, F6's restart moves it to about Jan 3, 09:xxZ. | weights file 854 B, mtime 2026-12-21 08:39:43.27Z, unchanged |
| sealed manifest `kd250-686-p1-20261223` | **valid at T0.** It stays valid until the next weights write. **If the slot aborts before F6, the Dec 28 08:39Z write voids it, and a re-seal is owed before any later slot.** | manifest present, 1443 B, Dec 23 15:37 |
| installed `dt-deploy` sha256 `7edd35d4…` | **holds** | `sha256sum` |
| nginx site hash `5be2e58d…cab0f`, link to `sites-available` | **holds** | `sha256sum`, `readlink` |
| `.env`: 0 `PREDICTIVE_` lines, 0 `ENTRY_GATE` lines | **holds** (F5 appends both) | `grep -c` |
| INFRA's kept-set group fix (gid 982 → root) runs outside the slot | **still pending** (manifest and both directories are group 982). **INFRA's Dec 24 confirmation (`1585645946396745910`) was for Dec 25 and must be given again for Dec 27.** | `ls -la /var/lib/kd250/` |
| D target `cb572666b`, fallback `5a7f8cb1e` | unchanged. D's window row still says "Until the Dec 25 KD-268 release" (amend `2026-12-24T11:59:57Z`); **NEW amends the date**. Its substance is unchanged: F5's evidence line, and the release must serve `cb572666b`. | register |

## 2. The window register at Dec 27 09:00Z (rehearsal only; F0 re-derives the list at T0)

`git show 3614f6ff7:1-system-manual/DEPLOY_WINDOWS.jsonl | python scripts/obs-windows.py check --now 2026-12-27T09:00:00Z` **exits 5, naming 16 open windows and 1 stale one**:
- Open: `B-DB-REACHABILITY-ALERT, B-DB-UNREACHABLE-POSTURE, B-ENTRY-GATE-INC-D, B-ENTRY-GATE-INC-E, B-EXCURSION-RECORD, B-ORCH-BAR-TIME, B-OUTCOME-CORPUS-CAPTURE, B-PAPER-LANE-PROVENANCE, B-RECORDER-BOOT-SET, B-RTB-PROMOTION-RETRY-STORM, B-RTB-REFRESH-INCARNATION, B-TEC-PRIME-BOOT-RACE, B-VTS-CRYPTO-DI-CARRY, B-VTS-REPLAY-GAPS, B-WS-RECONNECT-BACKOFF-RESET, B-XSTOCK-INTAKE-SELF-RECOVERY`.
- Stale: `B-WORKFLOW-TRIM` (PM). It is not required, and `dt-deploy` still notifies its owner.

**Restart sensitivity.**
- The serving build is the same `bf656884c`, so the Dec 25 presence read (§2 of `DEC25_DATE_CHECK.md`) carries for the 15 windows it covered.
- **The two rows written since are not disturbed on Dec 27:**
  - **D's own window:** a restart is at risk only from Dec 29 14:28Z.
  - **The intake drill:** its next date is Dec 28 14:35Z. Its preflight re-pins the build, pid and restart count at 14:35Z ("last-wins"), so a Dec 27 restart lands before the lock and voids nothing. Its `ENTRY_GATE` check needs the set disjoint from 14:30-15:30Z on the drill date, and the set holds no Dec 28.
- F0 and F3 still re-do the presence read at T0, never carried from here.

## 3. What a Sunday changes: the weekend window

**Dec 27 09:00-10:00Z is inside the xStock weekend window** (closed Fri 8PM ET → Sun 8PM ET, `market-hours.ts:83` at `bf656884c`). The reopen is 01:00Z Dec 28, 15 h after the slot. On Dec 25, by contrast, the code read the market as open (a holiday it does not encode).
- **What the F6 restart does differently:** at boot, the lifecycle controller's `init()` sees `insideWeekendWindow=true`. It marks open xStock VTS trades weekend-suspended (already true since the Fri 01:00Z shutdown), pauses the xStock scanner, and writes one `boot_state_reconciliation` audit row (`session-lifecycle-controller.ts:200-260` at `bf656884c`; the file and `market-hours.ts` are unchanged in D `cb572666b`, by `git diff --stat`, control: `signal-orchestrator.ts` shows +193).
  - This is the designed crash-mid-weekend path ("Mode A"), not a fault.
  - It does not touch the paper engine, so F6's `engineRunning` / `engineExpected` post-condition is unaffected.
- **Expected after F6:** three boot lines (`LIFECYCLE_INIT`, `LIFECYCLE_INIT_OK … insideWindow=true … scanner=paused`, `LIFECYCLE_INIT_DONE`) and that audit row. The row is written on both arms, so F7 records its `status` (Langston `1586315849768112204`, who also confirmed both files byte-identical at `bf656884c` and `cb572666b` by sha256).
  - **`LIFECYCLE_INIT_FAIL` is a report to PM and CC-C, not a release fault.** The 30 s poll-reconcile is the continuous driver and re-applies the weekend state.
- **No weekend timer fires in the slot:** the restart side is the poll-reconcile crossing at 01:00Z Dec 28.
- **R1 (crypto VTS rows at restart + 35 min) is unaffected:** crypto trades through the weekend and remains the control.

## 4. Timers, cron and the checker pause

- **System timers firing in 09:00-10:00Z on a Sunday** are the same recurring set as any day:
  - watchdog, alerts dispatcher, token-watch jobs, hourly logrotate at about :00;
  - `ic-storesplit-retake`, every 2 h at about :35;
  - the checker every 30 min, and its heartbeat every 15 min.
  - **None is Sunday-only in the slot.** The Monday-only ones (`dawntrader-watchdog-heartbeat` Mon 09:00, `fstrim`, the cold-liveness cron Mon 04:00) are not Sunday.
- **Root cron:** nothing scheduled 09:00-10:00Z. One leftover, out of scope (§7): `/etc/cron.d/b-entry-gate-r6-freeze` runs hourly at :17 and exits at once, because its script stops after Dec 17.
- **The checker pause (r26):**
  - Today the checker ticks at about :12/:42 and the heartbeat at :03/:18/:33/:48.
  - With an 08:55Z pause, the last tick is about 08:42Z, so the expected `governance-checker-silent` warning opens at the first heartbeat after about 09:42Z, **about 09:42-09:50Z**.
  - Tick times drift. **INFRA's 08:30Z read on the day sets the real time**, and the pause itself needs PM's go again.

## 5. Database quiet hours (main pool, `[POOL_MINUTE_V2] pool=dawntrader_main` lines in `error.log` and its archives)

**A forecast, not the gate:** F0, F3 and the pre-F6 read re-run the pool read live with its own instrument check. Before T0 the one active acquire-timeout row on the main pool, `40b30b69` (Dec 25 14:58:25Z), was resolved with evidence (09:33:38Z Dec 26) so a fresh burst mints a row again.

Per hour: acquire timeouts, connect-timeout lines, and minutes with waits over 5 s. The 09Z hour has 60 of 60 lines on each full day. **Instrument control:** the same read shows Dec 25 14Z with 223 acquire timeouts, 1 connect timeout and a 73,100 ms worst wait (the predicted 14:57Z freeze), so a bad hour is visible.

| hour | Sun Dec 20 | Fri Dec 25 | Sat Dec 26 (to 09:16Z) |
|---|---|---|---|
| 08Z | 0 / 0 / 0, worst 1,032 ms | 0 / 0 / 0, worst 1,966 ms | 0 / 0 / 0, worst 1,086 ms |
| 09Z | 0 / 0 / 0, worst 1,270 ms | 0 / 0 / 0, worst 1,734 ms | 0 / 0 / 0, worst 1,274 ms (17 lines) |
| 10Z | 0 / 0 / 0, worst 1,155 ms | 0 / 0 / 0, worst 2,436 ms | — |

**No timeout in 08-10Z on any of the three days.** The F0/F3/pre-F6 pool read and its hold (r28) are unchanged. (#1239 note: waits over 1 s were 1,000-1,540 per hour on Dec 25 15-17Z, against 25-611 per hour on Dec 26 to date and 6-233 on Dec 20. The worst wait per hour is back to about 1.1-1.4 s.)

## 6. Holiday hold, drill and the D boundary

- **KD-262 hold:** both Christmas windows are on throughout the slot (live config read 12-26): `christmas-feed` to Dec 28 01:45Z and `christmas-vts` to Dec 28 15:30Z. The trip file is absent. §4 of `DEC25_DATE_CHECK.md` holds unchanged: no release check relies on a muted alarm, and R1 is the read that covers the muted VTS family.
- **Dec 28 14:35Z intake drill:** outside the slot, and not disturbed (§2).
- **No deploy from Dec 29 14:28Z** (D's window): Dec 27 is before it.
- **The next day is not a clean fallback.** Dec 28 has the 08:39Z weights write (a re-seal first), the drill hour 14:30-15:30Z, and D's own heavy read 16:00-16:30Z. **If Dec 27 slips, there is no clean slot before Dec 29 14:28Z without a re-seal.** The re-seal is INFRA's and PM's call.

## 7. Out of scope, found in passing

`/etc/cron.d/b-entry-gate-r6-freeze` (installed 2026-12-11) still runs hourly. Its script exits on its first line after Dec 17, and its frozen copies are kept under `/var/lib/dawntrader-frozen/b-entry-gate-r6/`. It is harmless but lingering (rule 18).
**DISPOSITION: added to B-ENTRY-GATE (NEW's): retire the cron entry. Keeping or archiving the frozen copies is NEW's call against that batch's evidence.**

## Result

**GO from OLD for Sun Dec 27 09:00-10:00Z**, subject to:
1. Kyle's yes (PM).
2. INFRA re-confirming the group fix stays outside 09:00-10:00Z.
3. NEW amending D's window date.
4. Langston clearing procedure r29.

**F0 blob: procedure r29** (the commit that carries this file). r29 changes the date and folds Langston's `1585769597502623746` notes. Nothing in the method changes.
