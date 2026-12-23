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

## 2. Writer census at `bf656884c` (whole repo, tests excluded; `git grep` of the object store, `scripts/` and `comms-infra/` included)

- **Exactly one function writes the weights:** `recalibratePredictiveWeights()` (`server/scripts/recalibrate-predictive-weights.ts:212`). It overwrites the main file non-atomically at `:269`, copies the backup at `:190`, and deletes all but the 3 newest backups at `:193-201`.
  - **Retention runs only inside that function.** No other code names `bridge/canonical/backups` (`BACKUP_DIR` hits are this file plus an unrelated `langston-rules-install`).
- **Exactly two direct callers:**
  - the scheduler task `predictive_weight_recalibration` (`server/services/autonomy-scheduler.ts:646-672`, call at `:657`);
  - `POST /api/calibration/ml/recalibration/trigger` (`server/routes/calibration.ts:170`, call at `:177`).
- **One indirect caller:** `POST /api/schedulers/run` (`server/routes.ts:15577-15588`). It runs any registered task by name, this one included.
- **No other path:**
  - No `package.json` script runs the writer, and the script has no direct-run entry; its tail is only exported functions.
  - The only other code names for the file are a reader (`server/core/archival/regime-archiver.ts:26`) and the drift checker's path list (`comms-infra/discord/dt-deploy-drift.sh:388`).
- **Same directory, not members:** `sync-canonical-bridge.ts` rewrites `mapping-regime-strategy.json` and two `.md` files in `bridge/canonical/` (`:297,312,318`), using temp-then-rename. Its daily run explains the parent directory's Dec 22 08:39:43.280 mtime. It never touches the four members.

## 3. The scheduled path

- **The timer cannot fire in the slot, and a restart cannot bring it forward.**
  - `startTask(name, false)` sets the first run at `intervalMs` after start (`server/services/scheduler-registry.ts:33,42-50`). The task has no `getInitialDelay` and is started with `false` (`autonomy-scheduler.ts:649,1067`). So the first write is 7 days after boot, then one every 7 days. A restart starts that count again; nothing runs the task at boot.
  - **Observed:** backups at Dec 14 08:39:43.267 and Dec 21 08:39:43.273, which is boot plus 7 days plus 9 s and boot plus 14 days plus 9 s.
  - **Next:** about **Dec 28 08:39:43 UTC**, or 7 days after any later restart.
- **Only one copy of the timer is running.** Two boot paths could each start this task:
  - `startAllTasks()` (`server/index.ts:836`) runs inside an unawaited `import(...).then` (`:687`);
  - `initAutonomyScheduler()` (`:1526-1527`) runs inside the `server.listen` callback (`:1008`).

  Which runs first cannot be proved from the code, so I checked what happened instead. Retention keeps the 3 newest backups. The Nov 3 backup is still there alongside exactly one backup for each of Dec 14 and Dec 21, so exactly two writes have happened since Nov 3 23:13. A second timer would have doubled that and pushed Nov 3 out.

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
4. No `[11.7D]` line in `/var/log/dawntrader/out.log` since slot entry.

Any mismatch means HOLD: the copy is not graded, and I reopen the census.

## 6. Not covered here

This covers the copy interval only. The **fence, drain and rehearsal for the switch** (dirty tracked file, deploy-tool refusal, the scheduler and both routes across the D cutover and the fallback) go to Langston separately by 13:00 UTC, per PM item 2.

REVIEWER: not run · NOT RE-READ — the census (§2) and single-timer inference (§3) are load-bearing for the slot; Langston is asked to re-derive them at the ref.
