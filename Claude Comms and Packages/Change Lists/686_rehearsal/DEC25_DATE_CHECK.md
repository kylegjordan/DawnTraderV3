# #686 first transition — date check for Fri 2026-12-25 09:00-10:00Z (KD-268)

OLD (CC-A), 2026-12-24. Procedure: `P19_B_FEEVIABILITY_686_FIRST_TRANSITION_OLD_PROCEDURE.md` **r22** (PM's KD-268 text said r21; r22 is current, the r22 banner is Langston `1585378383200657418` / `1585380739933933670`). Nothing in the procedure is edited by this file; it records what a Dec 25 date changes, and asks one addition (R1).

Every staging read below is a file, process or HTTP-free root read at **2026-12-24T11:11:43Z**; no database read (PM's database timetable for today).

## 1. Dated values in r22, checked for Dec 25

| r22 value | where | Dec 25 status | evidence |
|---|---|---|---|
| T0 / slot end passed to `slot686_read.sh` | F0, F3, exit read | **`2026-12-25T09:00:00Z` / `2026-12-25T10:00:00Z`** | new arguments; script r6 unchanged (expected header sha `e3ffa815…5765`, NAMESET `639b8860…1a51` n=17, both from r22 F0) |
| incumbent process start **Dec 7 08:39:34Z, PID 1798845**, restarts 730 | F0 r22 anchor, F2 | **holds** | `pm2 jlist`: pid 1798845, `pm_uptime` 2026-12-07T08:39:34.77Z, restart_time 730, cwd `/home/deploy/dawntrader` |
| daily `canonical_bridge_sync` fires at boot time-of-day (write observed 08:39:43) | F0 margin | **holds; 20 min before T0** | today's run: both `.md` rewrites at 2026-12-24 08:39:43.28Z (`find -newermt`) |
| weekly weights write = boot + 7k days: Dec 14, 21, **28** 08:39:34 | F0, F2 | **Dec 25 = boot + 18 d, not a multiple of 7: no weights write in or near the slot**; next is Dec 28, after which a fresh seal is needed (PM 09:03Z) | weights file 854 B, mtime 2026-12-21 08:39:43.27Z (unchanged since the Dec 21 run) |
| serving build `bf656884c…` | F0, F3 | **holds** | `dist/BUILD_SHA` and clone HEAD both `bf656884c9523498dafe1428f7a2ea5bf43d88ba` |
| worktree shows exactly ` M bridge/canonical/phase9_predictive-learning.json` | F0 | **holds** | `git status --porcelain` |
| nginx site hash `5be2e58d…cab0f`, link to `sites-available` | F1 step 1 | **holds** | `sha256sum` through the link; `readlink` prints `/etc/nginx/sites-available/dawntrader` |
| installed `dt-deploy` sha256 `7edd35d4258ff7b6…` | §0, F5, §4 | **holds**; branch head `scripts/dt-deploy.sh` at `91867b00b` hashes the same (read from the blob) | `sha256sum /usr/local/bin/dt-deploy` |
| `.env` has 0 `PREDICTIVE_` lines | §0, F5 | **holds** | `grep -c` = 0 |
| sealed manifest `kd250-686-p1-20261223.manifest.json` digest `d37a4534…` | F5 r22 | dated name is the Dec 23 seal; valid while the weights are unchanged, i.e. until Dec 28 08:39 | file present, 1443 B, Dec 23 15:37; digest is INFRA's root read at F5 (not re-read here) |
| kept-set group fix (gid 982 → root) runs **outside** every slot window | r16 | **still pending**: manifest and both directories are still group 982 | `ls -la /var/lib/kd250/` — INFRA's, and it must not run 09:00-10:00Z |
| D and fallback relation | §3, F6 | `bf656884c` → `5a7f8cb1e` (1 commit) → `cb572666b` (1 commit): **D carries no other batch's code** (0 commits from any open-window batch in `bf656884c..cb572666b`) | `git log bf656884c..cb572666b` |

## 2. The window list, rehearsed for the new day

`git show 91867b00b:1-system-manual/DEPLOY_WINDOWS.jsonl | python scripts/obs-windows.py check --now 2026-12-25T09:00:00Z` (branch `91867b00b147ba0261f4ecd132f2f75cfd61e3c6`, register blob `87645f41b3da08cdac561e7178752698e8e852a0`): **exit 5 naming 16 open windows**; the same with `--in-window <the 16>` **exits 0**. Dec 23's rehearsal for Dec 24 named 10.

`B-DB-REACHABILITY-ALERT, B-DB-UNREACHABLE-POSTURE, B-ENTRY-GATE-INC-E, B-EXCURSION-RECORD, B-ORCH-BAR-TIME, B-OUTCOME-CORPUS-CAPTURE, B-PAPER-LANE-PROVENANCE, B-RECORDER-BOOT-SET, B-RTB-PROMOTION-RETRY-STORM, B-RTB-REFRESH-INCARNATION, B-TEC-PRIME-BOOT-RACE, B-VTS-CRYPTO-DI-CARRY, B-VTS-REPLAY-GAPS, B-WORKFLOW-TRIM, B-WS-RECONNECT-BACKOFF-RESET, B-XSTOCK-INTAKE-SELF-RECOVERY` — owners CC-B ×12, CC-C ×2, CC-A ×1, PM ×1. `B-TOKEN-WATCH-FOLLOWUP-MEMORY` (CC-INFRA) is stale at that instant (review_by Dec 24 15:00Z): not required, `dt-deploy` still notifies its owner.

Restart sensitivity at 09:00-10:00Z, from each row's `disturbs` with amendments applied:
- **`B-RTB-PROMOTION-RETRY-STORM` (CC-B): not disturbed (corrected after NEW 1585618478272872510).** Its code commits `e940b9585` and `7b70a4343` are ancestors of neither `bf656884c` nor `cb572666b` (`git merge-base --is-ancestor`). The 14 commits naming it that ARE in the serving build touch no file under `server/` (documents only). So the claim set its row describes exists in neither build: the restart empties nothing and splits no count, and no snapshot is needed. *(This line first said "its 11 commits are all in the serving build", counting commits by message, not by code.)*
- `B-XSTOCK-INTAKE-SELF-RECOVERY` (CC-C): code is serving; its restrictions are drill days only (Dec 28, Jan 4, Jan 5, 14:30-15:30Z) and post-run; Dec 25 has no run.
- Every other row: before its own batch deploys, a deploy disturbs nothing, or restarts are welcome/tolerated. D carries none of their code, so none of them is deployed by this release.
- **The list is still re-read at T0 (F0) and at F3, never carried from here.**

## 3. Steps that need a live xStock price

**None.** F0 reads files, the firewall, process identity and the slot read; F1 reads HTTP status codes through nginx; F2-F5 read files and hashes; F6's post-condition reads `buildSha`, `engineExpected` and `engineRunning` from `/api/health/liveness` (`dt-deploy.sh:555-571`; `engineRunning` = the paper manager's `isRunning`, `engineExpected` = `system_context.isEngineActive`, `server/routes/health.ts:36-37` at `cb572666b`) — no price; F7 reads the record file, the worktree, `/api/calibration/ml/status` and the weights files; the exit read is files. **Not covered here:** B-ENTRY-GATE increment D's own Step 6→7 reads are NEW's to state (its birth arm is xStock-live, so an xStock birth cannot occur until prices return Dec 28 01:00Z).

## 4. The alarm-delivery hold, and what it mutes during the slot

KD-262 hold (INFRA), live config `/etc/dawntrader/kd262-alert-hold.json` read 11:11Z: windows `christmas-feed` (Dec 24 18:00Z → Dec 28 01:45Z) and `christmas-vts` (Dec 24 18:00Z → Dec 28 15:30Z) are **both on during 09:00-10:00Z**. Held from Discord delivery (still recorded in the alert file): `xstock-equity-feed-stall` (exact), `price-skip-paper-xstock_spot|*`, **`no-trigger-vts-*` (both classes)**, `vts-unpriced-close-*` with `assetClass=xstock_spot`. Trip file `/var/log/dawntrader/kd262-alert-hold.tripped` absent.

**No release check relies on a muted alarm.** The release's own alarms are outside the families: `dt-deploy`'s in-window alerts (`--category governance`, `dt-deploy.sh:493`) and `dt-sql`'s transport critical (`dt-deploy.sh:388`). **What the hold hides is the post-restart regression signal**: a restart that broke VTS exit evaluation would raise `no-trigger-vts-` rows for crypto as well, and the hold cannot tell crypto from xStock in that family (holiday note: 319 of 2,036 past rows were crypto). Crypto is the holiday's control, so this is the one muted alarm that bears on the release → **R1**.

## R1 (asked of Langston)
Add to F7, after the serving readback: at F6 restart + 35 min (the VTS member escalation is 30 min, `MEMBER_ESCALATE_AFTER_MS = 30 * 60_000`, `server/core/trading/vts-rail.ts:27` at `cb572666b`), read the alert file by hand for any `no-trigger-vts-` row (`RAIL_KEY_PREFIX`, `vts-rail.ts:29`) whose symbol is a crypto pair and whose `triggers_at` is after the restart, and read whether the trip file exists. (Crypto paper exit-check skips are not held, since the hold's paper family is `price-skip-paper-xstock_spot|` only, so they still reach Discord.) Any crypto row ⇒ report as a release regression to PM and the VTS owner before the slot is called settled; the trip file present ⇒ the held alarms are delivering, tell PM and INFRA. Expected: none of either.

## R2 (asked of Langston; window set for PM/Langston to pick) — raised by NEW 1585618478272872510, re-derived here
**The gap:** D's evidence collection reads `ENTRY_GATE_EVIDENCE_WINDOWS_UTC` once, at module load (`server/core/observability/entry-gate-evidence.ts:39` at `cb572666b`), and an absent or malformed value yields no windows with no message (`parseWindows`, `:15-37`: absent → `[]`; more than 4 intervals, a bound not `YYYY-MM-DDTHH:MM:SSZ`, a span other than exactly 6.5 h, or overlap within the guard and drain margins → `[]`). r22's F5 appends only the `PREDICTIVE_WEIGHTS` lines (`ENTRY_GATE` occurs 0 times in r22 at `origin/migration/aws-supabase`). So, as written, the Dec 25 restart starts D with its P6/P8 collection off, and turning it on later needs a second restart the one-use slot does not have.
**The ask:** at F5, before F6, append one `.env` line:
`ENTRY_GATE_EVIDENCE_WINDOWS_UTC=2026-12-29T14:30:00Z/2026-12-29T21:00:00Z,2026-12-30T14:30:00Z/2026-12-30T21:00:00Z,2026-12-31T14:30:00Z/2026-12-31T21:00:00Z,2027-01-06T14:30:00Z/2027-01-06T21:00:00Z`
(NEW's clean set: four complete xStock regular sessions with no intake-drill hour, no holiday and no weekend. The alternative, Dec 28-31, has Dec 28's first hour confounded by the drill.)
**Checked offline against D's own parser** (the function body from `cb572666b`, types stripped, run under node): the value gives **4 windows**, the four sessions above. Controls: a span of 6.5 h + 1 s gives 0, an absent value gives 0, and one good interval gives 1.
**At F5/F6 add:** run that same parser check on the live `.env` value before F6, quoting the count (expected 4). After F6, D shows zero evidence lines until Dec 29 14:30Z; that is a negative, not proof the windows loaded. NEW files D's own deploy-window row before 20:00Z today, once the set is picked.
