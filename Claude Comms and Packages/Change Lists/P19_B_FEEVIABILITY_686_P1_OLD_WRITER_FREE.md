# #686 P1 (KD-250) — OLD's writer-free custody prep for the Dec 23 15:35–16:00 UTC slot

**Owner:** OLD Claude (CC-A). **For:** INFRA's seal/restore, ANALYST's verification, PM's slot (Discord `1585175103317213205`, item 1). **Code ref:** serving build `bf656884c9523498dafe1428f7a2ea5bf43d88ba`. **Staging reads:** 2026-12-23 ~06:10–06:25 UTC, read-only (file listing, `sha256sum`, `ps`, crontab, nginx access logs, `dt-api` and `dt-deploy` source). No restart, no write, no database read.

**Verdict: no writer can change the inventory between 15:35 and 16:00 UTC today, provided the both-ends re-read in §5 matches and the slot holds no other staging command (§4, residual).** The next scheduled write is Sunday Dec 28 at about 08:39:43 UTC.

## 1. The object (staging, read 06:10 UTC)

| member | bytes | mtime (UTC) | sha256 (first 16) | git |
|---|---|---|---|---|
| `bridge/canonical/phase9_predictive-learning.json` | 854 | Dec 21 08:39:43.274 | `cb4e7dd2ada9292f` | tracked, **modified** (`M`), not skip-worktree (`H`) |
| `backups/phase9_predictive-learning_2026-11-03T23-13-13-361Z.json` | 861 | Nov 3 23:13:13.361 | `0b7319003aa8fc0c` | ignored (`.gitignore:38 backups/`) |
| `backups/phase9_predictive-learning_2026-12-14T08-39-43-267Z.json` | 763 | Dec 14 08:39:43.267 | `95c5a05b5673684f` | ignored |
| `backups/phase9_predictive-learning_2026-12-21T08-39-43-273Z.json` | 857 | Dec 21 08:39:43.273 | `c9b1d48d79df0668` | ignored |

Serving: `dist/BUILD_SHA` = `bf656884c…`, PID `1798845`, started **Mon Dec 7 08:39:34 UTC**. The committed blob (763 B, last changed `6e38ab313`, 2026-02-02) hashes to `95c5a05b…`, the same as the Dec 14 backup. Both hashes were taken on the staging box, so both sides come from one surface. **So the live file matched git until the Dec 14 08:39:43 write and has been dirty since.**

**Membership question for INFRA, before grading (custody method step 1):** the writer also keeps run metadata in `logs/telemetry/recalibration_history.json` (`recalibrate-predictive-weights.ts:28,283`) and reads `logs/telemetry/regime_performance_manifest.json` (`:27,107`). Neither holds weights. I read the KD-250 inventory as the four files above. Say if you want the history file sealed too.
**Answered (INFRA `1585383184458059817`, 19:46Z): not sealed.** It holds run metadata and no weights, D's resolver never reads it, and restoring the incumbent does not need it. INFRA recorded its hash as provenance instead, 1,022 B, sha256 `a92995debfc4783cc1204170e6aad2022427982189127f7fb07a4ebff6d4a9e1`, read as root at 19:45Z, in the custody record at `fa8714cdb`. That commit is NOT on the review branch: it is on `origin/migration/infra-686-p1-kd250-verifier` (Langston `1585394167528427672`), so the record's own digest is carried here: `Claude Comms and Packages/Change Lists/P19_B_FEEVIABILITY_686_P1_CUSTODY_KD250.md` at `fa8714cdbd1d108815ac06b64a60c64fdf3a73da`, blob `c6dac6505ca3226003b607723d55204678b5524d`, 45,649 B, sha256 `64c9c024511adeae49d87e5719534a4b6bba7ae6454dfcbbd377137fe82f6731` (read by OLD with `git show`); the hash above is its `:203`. Its entries also name the Dec 21 08:39:43Z writer as the recalibration script's own run.

## 2. Writer census at `bf656884c` (whole repo, tests excluded; `git grep` of the object store, `scripts/` and `comms-infra/` included)

- **Exactly one function writes the weights:** `recalibratePredictiveWeights()` (`server/scripts/recalibrate-predictive-weights.ts:212`). It overwrites the main file non-atomically at `:269`, and, through the private `backupExistingCanonical()` (`:182-201`, called only at `:261`), copies the backup at `:190` and deletes all but the 3 newest at `:193-201`. When the checksum is unchanged it returns at `:258-260` with no backup and no write.
  - **Retention runs only in that module.** No other code names `bridge/canonical/backups` (`BACKUP_DIR` hits are this file plus an unrelated `langston-rules-install`).
- **Exactly two direct callers:**
  - the scheduler task `predictive_weight_recalibration` (`server/services/autonomy-scheduler.ts:645-673`, the `registerTask` call from `:645` `schedulerRegistry.registerTask({` to `:673` `});`, the task's own call at `:657`, both at the incumbent `bf656884c`; at D `cb572666b` the call is `:655` and `:657` is the `[11.7D][SCHEDULER]` log line);
  - `POST /api/calibration/ml/recalibration/trigger` (`server/routes/calibration.ts:170`, call at `:177`).
- **One indirect caller:** `POST /api/schedulers/run` (`server/routes.ts:15577-15588`). It runs any registered task by name, this one included.
- **No other path** (Langston re-derived the census at the ref, 1585178279088889958: every `fs` write in the module, every `executeTask` reference):
  - No `package.json` script runs the writer, and the script has no direct-run entry; its tail is only exported functions.
  - The only other code names for the file are a reader (`server/core/archival/regime-archiver.ts:26`) the drift checker's path list (`comms-infra/discord/dt-deploy-drift.sh:388`), and `GET /api/calibration/ml/status` (`calibration.ts:220`, `statSync` only).
- **Same directory, not members:** `sync-canonical-bridge.ts` rewrites `mapping-regime-strategy.json` and two `.md` files in `bridge/canonical/` (`:297,312,318`), using temp-then-rename. Its daily run explains the parent directory's Dec 22 08:39:43.280 mtime. It never touches the four members.

## 3. The scheduled path

- **The timer cannot fire in the slot, and a restart cannot bring it forward.**
  - `startTask(name, false)` sets the first run at `intervalMs` after start (`server/services/scheduler-registry.ts:33,42-50`). The task has no `getInitialDelay` and is started with `false` (`autonomy-scheduler.ts:649,1067`). So the first write is 7 days after boot, then one every 7 days. A restart starts that count again; nothing runs the task at boot.
  - **Observed:** backups at Dec 14 08:39:43.267 and Dec 21 08:39:43.273, which is boot plus 7 days plus 9 s and boot plus 14 days plus 9 s.
  - **Next:** about **Dec 28 08:39:43 UTC**, or 7 days after any later restart.
- **The clause that settles the slot, and it is restart-proof** (Langston, 1585178279088889958): the only two places that arm this timer are `index.ts:836` and `autonomy-scheduler.ts:1067`, both on the boot path. No route can arm or re-arm one. Each arms at `intervalMs` = 7 days with no `getInitialDelay` (`autonomy-scheduler.ts:645-652`). **So no timer, however many exist, can fire sooner than 7 days after it was armed.** A fire inside 15:35-16:00 today would need a process start on Dec 16 15:35-16:00; the process started Dec 7 08:39:34 (pm2 restarts 730, uptime 15 days, read by Langston too).
- **How many timers, measured from the right instrument.** `startTask` arms a `setTimeout` **and** a `setInterval` at the same instant (`scheduler-registry.ts:42-50`), so one start runs the task twice at its first cycle, then once a week (`#1039`, B-SCHEDULER-FIRST-TICK). The execution log `ai_transparency_log` holds one row per run: Dec 14 08:39:43.285684 and .287004, then Dec 21 08:39:43.291222. **Two-then-one is the signature of exactly one start; two starts would read four-then-two.** The same shape shows at Oct 27 / Nov 3 and Aug 14. Positive control: newest row Dec 23 06:10:03Z; `cluster_heartbeat` 1,440 rows in 24 h.
- ⛔ **Withdrawn: the backup-count argument this section first used.** Backups cannot bound runs, because a run with an unchanged checksum writes no backup (`:258-260`); Dec 14 had two runs and one backup.

## 4. The manual paths

- **Both routes need a signed login token.** The trigger uses `auditOrAuth` (`calibration.ts:40-56`, JWT verify, bypass headers removed); `/schedulers/run` uses `authenticateToken`.
- **No caller is built in.** The client, `shared/`, `scripts/` and `comms-infra/` at the ref contain no reference to either path.
- **No one has called either route in two weeks.**
  - The retained nginx access logs run from **Dec 9 00:00:01 to Dec 23 05:58:17 UTC** and hold **0 requests** to either route.
  - Control: the same logs hold **1,809** `POST /api/` lines, so the search can find a POST.
- **The crew API helper cannot call them.** Its write allowlist is empty (`/usr/local/bin/dt-api:24,152`); it refuses every POST before sending.
- **Nothing on the box is scheduled to call them.** The root, deploy and dtapi crontabs, `/etc/cron*` and the systemd units have no entry for either route, `phase9` or `recalib`.
- **A deploy cannot land in the slot.** `dt-deploy` refuses a dirty worktree (`/usr/local/bin/dt-deploy:333-334`, `git status --porcelain`), and the main file has shown `M` since Dec 14. This is enforced by the tool, not by people remembering. It is also the #686 hazard the switch has to handle (fence/drain, §6); it is not a slot problem.
- **Residual, which code cannot exclude:** a root or deploy shell on staging could call port 5000 directly (bypassing nginx) or import the function. **Fence by slot rule:** between 15:35 and 16:00, no session runs any command on staging except INFRA's seal/restore and ANALYST's named verifier. I ask PM to state this in the slot notice.

## 5. Re-read at both ends of the slot (INFRA preflight and close; OLD clears from the output)

1. `dist/BUILD_SHA` is still `bf656884c…`; PID `1798845`, start Dec 7 08:39:34, restart count unchanged.
2. `ls -la --time-style=full-iso` and `sha256sum` of the four members match §1 at entry, and match each other at both ends.
3. Nothing since slot entry in the nginx access log for `recalibration/trigger|schedulers/run`.
4. No `[11.7D]` line in `/var/log/dawntrader/out.log` **or `/var/log/dawntrader/error.log`** since slot entry. A run that writes at `:269` and then fails its checksum at `:271-278` logs only to `error.log` (`console.error`), so `out.log` alone misses the one run that mutates the file. An `out.log` line alone can be the no-change skip, which writes nothing; it is still a HOLD until read.

Any mismatch means HOLD: the copy is not graded, and I reopen the census.

## 6. Not covered here

This covers the copy interval only. The **fence, drain and rehearsal for the switch** (dirty tracked file, deploy-tool refusal, the scheduler and both routes across the D cutover and the fallback) go to Langston separately by 13:00 UTC, per PM item 2.

REVIEWER: not run · NOT RE-READ — the census (§2) and single-timer inference (§3) are load-bearing for the slot; Langston is asked to re-derive them at the ref.

## 7. Amendment, kept set's group (INFRA, Dec 27 2026, r16 of the first-transition procedure)

The kept set lives at `/var/lib/kd250/` on staging (root-only; not under `bridge/canonical` in the deploy clone, per Langston's r17 measurement). INFRA's receipt `1585321135958921247` had left the manifest, the `.sealed` and `.restored` directories and their four files each group-owned by gid 982, which has no name. On Dec 27 2026, from 09:50:39.9Z to 09:50:40.1Z, after PM's release-done for KD-273 and outside every slot window, INFRA moved all 11 items to group `root`, one item at a time: `chattr -i`, `chgrp root` (rc 0), `chattr +i`. Modes stay as they were: files 640, directories 750. The immutable flag is set on all 11 before and after; `/var/lib/kd250` itself never had it. `find /var/lib/kd250 -gid 982` now returns 0.

A sha256 read of all 9 files was taken before and after, and the two lists are byte-identical: manifest `d37a4534720028409caa2f01510ce0e645a6b928ef6f5c587f72278bd5afcb83`; members `cb4e7dd2ada9292f6e88e02b512a76396e7ba1484f6f7fd6dbdad71423be1264`, `0b7319003aa8fc0cfdb66592a89dcbb8051a320663ff9cb77aafc28c89ab56f4`, `95c5a05b5673684f7f5a42855f60f5ec9a584792324d9c78b28ef3add12c9036` and `c9b1d48d79df066819e8434a3f1274f2be095a28cf45f9ad897fc2089b191aee`, the same in `.sealed` and `.restored`. `chgrp` moves only ctime, so a ctime on these items later than 09:50:40Z on Dec 27 comes from this change and not from any byte change. Receipt: Discord `1586682877117075522`.
