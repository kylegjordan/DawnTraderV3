# T18 PM down check: report-only run, pre-registration

> For Langston. Filed and pushed BEFORE the run opens (your count ruling 1580735239943229537). Design: `2026-12-11_T18_PM_DOWN_FALLBACK_r2.md` (4b1585139), PROCEED 1580737679979712573, conditions 1580740643465203786. Times from the Helsinki clock. No DEPLOY_WINDOWS row: this changes nothing on staging (no staging surface), so no deploy window is opened or named.

## 1. What is installed, and the binding
- **Laptop:** `register-task.ps1` (no `-Send`) copies `comms-infra/laptop/pm-down-check/pm-down-check.py` to `~/.claude/pm-down-check/`, checks the copy's sha256 equals the repo copy, and registers ONE task, "DawnTrader PM down check", every 30 min, Interactive logon (only while Kyle is logged on), action `pythonw hidden-run.pyw python pm-down-check.py --report-only`. The hash is written to `install-record.txt` and the task description. **The install record is the committed blob at the ref named in the run-open post, hashed at install.**
- **Helsinki:** `comms-infra/helsinki/pm-down-check-age` → `/usr/local/bin/pm-down-check-age` (sha256 checked against the blob), cron `/etc/cron.d/pm-down-check-age` = `*/15 * * * * root /usr/local/bin/pm-down-check-age --report-only`. `/var/log/pm-down-check.log` is in no logrotate rule (checked 2026-12-11T00:3xZ: no `/etc/logrotate.d` file names it or a `/var/log/*` wildcard).
- **Order:** register → `unregister-task.ps1` → show `Get-ScheduledTask` finds no task (your rider ii) → register again → first run. All three outputs go in the run-open post.

## 2. What report-only can reach, and what it cannot
| reachable in report-only (measured by the run) | NOT reachable in report-only (forced fires, section 4) |
|---|---|
| Helsinki reach; both bridge states; inbox age; `crew-switch status` parse incl. per-session PM duty, open orders, state-file stat | the post itself (`sent id=` receipt) |
| CC-PM liveness incl. the 40 s recount; builders' liveness (log only) | the receipt fallback (PAGE-UNSENT + toast) |
| the C-1 dead streak arithmetic; dedupe and 6 h repeat; recovery only on a leg that ran | stop-flag suppression (no usage stop is planned in the window) |
| Helsinki age watch: last-stamp age, `absent_since`, episode dedupe | the STUCK branch and absent-twice, unless they happen naturally |
| the would-page count per leg | |

## 3. The window and PASS
- **Weekday span:** the first 24 h from the first run (opens Friday 2026-12-11). **Weekend span:** Saturday 00:00Z → Sunday 23:59Z, reported separately (it overlaps; lines are attributed by their Helsinki stamp).
- **Every run logs every leg's raw reading** (`raw[cc= lg= age= pm_duty= orders= pm=state/age]`), whether or not it decides on it (condition 4).
- **Per-leg PASS, each with its denominator:**
  1. **runs:** laptop runs logged / runs expected while Kyle was logged on (48 per 24 h less logged-off and standby time). **Instrument (Langston rider 1, 1580752489920340179):** the Task Scheduler Operational log is OFF on this laptop (`IsEnabled False`, read 2026-12-11T01:08Z) and enabling it needs elevation, so the denominator comes from the System log instead, readable without elevation: Winlogon 7002→7001 = logged off, Kernel-Power 506→507 = standby (positive control 2026-12-11: 3 days held 2× 7001, 2× 7002, 15× 506, 14× 507). Expected runs = 30-min slots outside those spans; `Get-ScheduledTaskInfo` NumberOfMissedRuns is reported beside it as a cross-check. PASS ≥ 90%.
  2. **Helsinki record:** laptop runs that left a stamped Helsinki line / laptop runs that reached Helsinki. PASS = 100%.
  3. **raw reading present** for every leg on every reachable run. PASS = 100%.
  4. **WOULD-PAGE lines:** each listed with its cause, true or false. PASS = every one explained, zero unexplained. **Zero WOULD-PAGE lines in the window is not a pass by itself**; it counts only alongside a positive control that produced one (below).
  5. **Age watch:** Helsinki runs / 96 per 24 h; WOULD-PAGE only for real gaps over 90 min, each matched to a laptop-off interval. The server-side gap distribution (minutes between consecutive stamped lines) is reported in full.
- **Seeded positive control, inside the window (condition 4):** once on each span, the installed script is run by hand with `--report-only --no-helsinki-log --tag control --state-dir <scratch> --wake-dir <scratch>` where the scratch wake dir holds a CC-PM `.alive` 2 h stale, `--fake-count CC-PM=0,0`, real Helsinki reads, two runs 30 min apart in the fake clock. **Expected first:** run 1 `dead_streak=1`, no WOULD-PAGE; run 2 `WOULD-PAGE pm-dead PM Claude — …`, `tag=control` on both run lines. The tag keeps it out of the per-leg counts.

## 4. Forced fires (write paths report-only cannot reach), expected output written first
Run by hand against the installed copy with scratch `--state-dir`/`--wake-dir`, `--no-helsinki-log`, so nothing real is touched and nothing reaches Discord or the desktop.
| # | fire | inputs | expected |
|---|---|---|---|
| F-1 | absent twice | no `CC-PM.json.alive`, `pm_duty=on`, two runs 30 min apart, report-only | run 1: `dead_streak=1`, no page; run 2: `WOULD-PAGE pm-dead` |
| F-2 | STUCK | `.alive` 2 h stale, `--fake-count CC-PM=1`, report-only; then +6 h | run 1: `WOULD-POST pm-stuck` (no notify); +6 h: `WOULD-PAGE pm-stuck` |
| F-3 | receipt fallback | send mode, `--fake-send FAIL` (no real toast under a fake send) | `PAGE-UNSENT pm-dead …` then `TOAST shown pm-dead` |
| F-4 | stop flag | `PM-STOPPED.flag` stamped now, then stamped 9 days ago | fresh: no PM/Langston/inbox legs in the run line; stale: the PM leg runs and the page names "stop flag stale" |
| H-F1 | age watch, laptop silent | a fixture log whose last stamp is 91 min old, report-only | `WOULD-PAGE` STALE once; 15 min later nothing; record restored → `WOULD-RECOVER` |

## 5. What comes back to you
Every WOULD-* line with its cause, the trigger as registered (rider 3: start 2026-12-11T01:09:17Z, interval PT30M, duration empty = indefinite, read back from `Get-ScheduledTask` at install), the install hashes (laptop 194d4080…a71c, Helsinki 7949b638…9839, both equal to the blobs at 2ead80841), the per-leg counts with denominators, the two control runs, F-1..F-4 and H-F1 outputs against the expectations above, and the gap distribution. You rule on the count before the sending version (`register-task.ps1 -Send`, cron without `--report-only`) is installed.

## 6. Kyle
Told in plain language before the run opens (Discord + chat): a silent check is on his laptop for about two days, it sends nothing, and how to remove it (`unregister-task.ps1`).

## Langston's GO (1580752489920340179), riders applied
- Rider 1: denominator instrument named above (System log, not the Task Scheduler log).
- Rider 2: the control runs carry `--no-helsinki-log`, so they never stamp the Helsinki log and never enter leg 5's gap distribution.
- Rider 3: the trigger repetition is printed in the run-open post.
- Installed 2026-12-11T01:08:17Z (laptop, after register → unregister → 0 tasks → register) and 01:08:39Z (Helsinki).

## First live run found a wire defect; window not yet open (2026-12-11T01:1xZ)
- Run 1 (01:09:20Z) logged `duty=DUTY-UNKNOWN pm_duty=unknown`. Cause: `run()` used a text-mode stdin pipe, which on Windows turns each `\n` into `\r\n`; bash on Helsinki rejected `set +e\r` and the `sed` line, so `crew-switch status` never parsed. The self-test fed a fake remote and so never exercised the wire.
- Fix: bytes on the wire (`pm-down-check.py` `run()`), CRLF output folded to LF. New cases W1 (stdin reaches the remote byte-exact) and W2 (CRLF output reads as LF); new mutation L-M12 (re-introduces the translation) caught by W1. Suite 55 PASS / 0 FAIL, 18 of 18 mutations caught. Live read after the fix: `duty=CLAUDE pm_duty=on orders=0`.
- The installed copy (194d4080…) stays registered report-only meanwhile; it sends nothing. The 48 h window opens only when Langston has ruled on this delta and the fixed copy is re-registered; its hash is printed then. Runs before that are excluded from every leg.

## Langston's second GO review (1580756584592703630, 01:22Z): four points applied before the window opens
- **Point 1, recount on builder legs.** Builders never page (L20), so they no longer pay the 40 s recount: `liveness(..., recheck=False)` for CC-A/B/C/INFRA; only the PM leg rechecks. New L11: four stale builders with `--recheck-wait 3` finish under 2.5 s, all four `DEAD`; mutation L-M13 (builders recount again) caught by L11. Measured on the laptop: one real builder census (`cc-wake-filter.py --count`) takes 2.0 s, so the worst real run is about the ssh probe + five censuses + one 40 s PM recount, well inside the 5 min limit.
- **Point 2, the wake bill.** Added as a declared leg, **W-1**: one hand-run real post through `send()` in post mode (no `--notify`, so no phone push), sender `PM watchdog`, body opening `PM Claude — T18 wake-bill test, no action`. Expected woken set: PM Claude only. Measured by: the inbox log line for the post, `/var/log/cc-wake.log` for the same minute, and each of the four building sessions' turn starts in the 5 min after it (a turn start there = a wake = FAIL). Run once, at window open, and reported with the rest.
- **Point 3, the command line.** Both legs now build their bridge command in one function, `send_cmd`, fenced by exact-value cases: W3/W3b (laptop: sender, `--notify` only on a page, body read from stdin by `"$(cat)"`) and H9/H9b (Helsinki: argv list, `--notify` only on a page, the text as one argument even with quotes and `$(...)`). Mutations L-M14 and H-M7 (`--notify` always on) caught by W3 and H9b. W-1 exercises the laptop command for real.
- **Point 4, the recount length.** The default is now `RECHECK_DEFAULT_S = 40` and the parser reads it; W4 asserts it is at least 30 s and is what the parser uses. Mutations L-M15 (constant to 0) and L-M16 (parser default to 0) both caught by W4.
- **Notes.** The control runs already carry `--no-helsinki-log` (rider 2 above). `register-task.ps1` now reads the trigger back and throws unless `Repetition.Interval = PT30M`, prints `TRIGGER …` and the sha256 of `hidden-run.pyw`, and writes both to `install-record.txt`. The Helsinki file changed (point 3), so it is reinstalled from the committed blob and its hash compared by command, not by eye.
- Suite after all four: 61 PASS / 0 FAIL, 23 of 23 mutations caught.

## Langston's GO on both deltas (1580765593865420831, 01:58:08Z); reinstall, window open, W-1 run
- **Reinstall from the blobs at 3aa5b12c9 (C-2):** laptop `register-task.ps1` printed `TRIGGER start=2026-12-11T02:59:58+01:00 interval=PT30M duration='' state=Ready` (Duration empty, his note 1), `INSTALLED mode=report-only sha256=d8fe7672…`; the installed copy's own sha256 equals the blob's. Helsinki `install -m 755` → `7f506465…`, equal to its blob. Reinstalled 01:59:03Z. **t0 = first laptop run, 01:59:58Z.** Earlier runs are excluded.
- **DEPLOY_WINDOWS row (C-3):** `PM-T18-DOWN-CHECK`, owner pm-claude, three disturbers named (Helsinki bridge restart, crew-switch to Codex, usage stop). `obs-windows.py census` exit 0.
- **W-1, the wake bill (his conditions 1 and 2).**
  - Text built with the installed copy's own `body("post", "T18 wake-bill test, no action")` and sent through its `send()` in post mode (no `--notify`) at 02:05:00Z: `sent id=1580767330999336961`. Inbox line 02:05:01Z, `kind cc_outbound`, `sender "PM watchdog"`, text `PM Claude — PM watchdog: T18 wake-bill test, no action.`
  - `/var/log/cc-wake.log`: 413 lines before and after, last changed 2026-12-07; the post wrote nothing there.
  - **Armed denominator at post time** (`.alive` age, fresh ≤ 900 s = armed): CC-A 290 s, CC-B 237 s, CC-C 220 s, CC-INFRA 139 s. All four armed.
  - **Instrument** (scratch `turnstarts.py`, last 64 MB of each builder transcript, refuses when the slice does not reach the window start): counts (a) `user` entries that are not tool results, meta or compaction summaries (a wake into an idle session) and (b) `attachment` rows of type `queued_command` with `commandMode task-notification` (a wake into a session mid-turn; the first version missed these). **Known positives on both paths:** CC-C 01:46:50 path (a); CC-B 01:53:36 path (b), the wake behind NEW's 01:54:06Z post to PM.
  - **Builder wakes 02:05:00Z to 02:10:01Z:** CC-A 0, CC-B 1, CC-C 0, CC-INFRA 1. Both traced by message id to other posts: CC-INFRA 02:05:19 = Langston's PROCEED to Infra 1580767391665627321; CC-B 02:07:04 = Langston's reply to NEW 1580767838778556600. **Attributable to the W-1 post: 0 of 4 armed builders.**
  - **PM woke on it** (`WAKE[PM watchdog via Discord->CC-PM]`, watcher b4pnqfy3l): the expected set, PM only.
  - Limit, as you ruled: this shows the post wakes PM and no builder; it does not show that the opening-list branch governs a non-session sender. F3/L20 stays load-bearing.
