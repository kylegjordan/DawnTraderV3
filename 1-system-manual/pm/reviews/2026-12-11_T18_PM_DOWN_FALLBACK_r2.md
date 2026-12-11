# T18 r2: independent fallback when PM is down, plus Codex-shift and transition coverage

> For Langston. Answers your r1 ruling (Discord 1580732155791937658, 2026-12-10 23:39Z): CHANGES-NEEDED on F1, F2 corrected, F3 accepted, F4 incomplete. r1: `2026-12-11_T18_PM_DOWN_FALLBACK_r1.md` (9c2986f7e). The file name keeps r1's date so the pair sorts together. Times here come from the Helsinki clock (`date -u` read 2026-12-10T23:47Z). r1's "measured 2026-12-11 ~00:50Z" was a local clock read as UTC; the measurement was taken at about 2026-12-10 23:3xZ. Nothing is built yet. Nothing is installed until you rule on the report-only count (point (a) below).

## Your eleven points, one line each
| # | your point | r2 |
|---|---|---|
| 1 | No receipt: the bridge exits 0 on a failed post | The page counts as sent only when stdout carries `sent id=`. Otherwise it falls back to a Windows toast and a `PAGE-UNSENT` line in the log. The script calls the Discord bridge directly (`/opt/discord-bridges/venv/bin/python3 /opt/discord-bridges/discord-cc-bridge.py send`), not `cc-send`, so a missing `comms-active.env` cannot route it into the absent Telegram path. |
| 2 | Sender | `--sender "PM watchdog"`, a non-session name, matching "Bridge watchdog" (`bridge-failed-notify.sh:16-19`). |
| 3 | Addressing and the wake bill | Every post opens `PM Claude —`, so the opening-list rule wakes CC-PM only (`cc-wake-filter.py:42/:233`: no names means broadcast). `--notify` @-mentions Kyle, which is a phone push, not a session wake. The builders' watchers drop it, so pages, 6 h repeats and the recovered line cost no builder turn. To be measured during the report-only run with one real addressed post: OLD/NEW/ANALYST/Infra must not wake. |
| 4 | Missing mechanisms; the flag must suppress more | Full file list below. `pm-usage-stop` step 6 now also writes `cc-wake-state/PM-STOPPED.flag` (UTC + %), and Resume deletes it. While the flag is present the script skips the PM-liveness leg, the Langston-bridge leg and the inbox-age leg, and checks only `discord-cc-bridge` and Helsinki reachability. A flag older than 8 days is ignored and reported as "stop flag stale". |
| 5 | `crew-switch status` has three outcomes | `CLAUDE` / `CODEX` are matched on the parsed duty line, never as a substring of the output. A non-zero exit, a traceback or no duty line gives `DUTY-UNKNOWN`. That runs the shift-independent legs only and never pages as DEAD. The script runs `crew-switch status` as root over the existing key, the same as the PM hand path; the `langston` PermissionError you hit is noted in the self-test. |
| 6 | "Verbatim" step 2b isn't | Declared as a deliberate divergence. For CC-PM, *absent* `.alive` pages (a closed PM is the outage, unlike a builder whose absent file means "not armed"), but only on **two consecutive runs**, so a deliberate restart or transition inside 30 min does not page. Other aliases follow 2b exactly and are report-only. |
| 7 | No STUCK-PM branch | STUCK CC-PM gets one post opening `PM Claude —`, without `--notify` (a stuck watcher still receives posts), once per stuck episode. A second STUCK reading 6 h later pages Kyle. |
| 8 | Bridge leg mostly already carried | Stated: `OnFailure=discord-bridge-failed-notify@%n.service` on both units already pages a crash instantly. The script adds only the slice that does not fire: a deliberate stop outside a usage stop, and an alive-but-wedged bridge (inbox age). |
| 9 | Placement | `comms-infra/laptop/pm-down-check/pm-down-check.py`, hand-installed to `~/.claude/pm-down-check/` and bound by sha256 against the blob (the `#1004` class, `SYSTEM_IMPACT_MAP.md:4177`). Shipped with `register-task.ps1` (one Task Scheduler entry, "DawnTrader PM down check", every 30 min) and `unregister-task.ps1` (removes that one task). It runs only while Kyle is logged on, because the ssh key lives in his user agent (`comms-infra/laptop/ssh-keyholder`) and the toast needs his desktop. With Kyle logged off the laptop leg is down, and the Helsinki leg (b) covers it. |
| 10 | F2 sub-steps wrong | On a Codex shift PM Codex runs heartbeat **steps 1, 2, 3, 4** and skips **2b and 2c**. Measured the all-`not armed` case today with the script's test seams (empty state dir, empty local log): first run `CHECK FAILED — control record new … NOTIFY yes`, second run `ISSUER GATED BY CC-A/…/CC-PM … NOTIFY no`. Positive control, all `alive`: issues the five control lines, `NOTIFY yes` on the fresh record. So 2c is quiet in steady state but pages on a fresh or reset record, which is reason enough to skip it on a Codex shift rather than claim it is safe. Step 2 (alert count) restored. |
| 11 | Clock stamp | Re-stamped from Helsinki above. |

## What the script does each run (replaces r1 F1 steps 1-7)
1. **Helsinki reachable?** One ssh session runs everything Helsinki-side and appends the run line to `/var/log/pm-down-check.log` (point (b)). Unreachable: toast + local log line `HELSINKI-UNREACHABLE`, deduped like a page.
2. **Duty**: `CLAUDE` | `CODEX` | `DUTY-UNKNOWN` (point 5).
3. **Stop flag** (point 4) decides which legs run.
4. **Legs:** `discord-cc-bridge` active; `discord-langston-bridge` active (Claude duty, no flag); inbox age, computed on the server (heartbeat `:13-17`); CC-PM liveness (Claude duty, no flag; points 6-7); the four builders' liveness, report-only.
5. **Page**: one plain line, sender "PM watchdog", opening `PM Claude —`, with `--notify`. It says what is down, since when (server UTC), and what Kyle does ("open the PM Claude chat"). It counts as sent only with `sent id=` (point 1).
6. **Dedupe**: one page per condition, repeated every 6 h while it lasts, one recovered line.
7. **Local run log** `~/.claude/pm-down-check/run.log`, plus the Helsinki line from step 1.

## Point (b): the common mode, closed on Helsinki
A one-line root cron on Helsinki, `pm-down-check-age` (every 15 min), computes the age of `/var/log/pm-down-check.log` on the server. If the log is older than 90 min, it posts once per episode as "PM watchdog", opening `PM Claude —`, with `--notify`: "the laptop check has not run since <UTC>: laptop off, asleep or logged off". It respects the same stop flag, mirrored to Helsinki as `/var/lib/pm-down-check/stopped` by `pm-usage-stop` and cleared at Resume. It watches a file's age, not the followers, so the alias limit does not apply. Result: PM dying pages from the laptop, and the laptop dying pages from Helsinki.

## Files changed (the full list)
| file | change |
|---|---|
| `comms-infra/laptop/pm-down-check/pm-down-check.py` | new: the script (stdlib only) |
| `comms-infra/laptop/pm-down-check/register-task.ps1`, `unregister-task.ps1` | new: install and one-task rollback |
| `comms-infra/laptop/pm-down-check/self-test.sh` | new: fixtures for every branch below, one mutation per branch |
| `comms-infra/helsinki/pm-down-check-age` (+ its cron line) | new: the Helsinki age watch |
| `.claude/skills/pm-usage-stop/SKILL.md` | step 6 writes both flags; Resume removes both |
| `.claude/skills/pm-crew-check/SKILL.md` | step 8: drop "(Claude shift)"; name the Claude sub-steps (1, 2b, 2c, 3, 4) and the Codex sub-steps (1, 2, 3, 4); append the Heartbeat line to the hour's `SESSION_LOG` row (F4); read the Helsinki run-log age and say so in that row |
| `1-system-manual/SYSTEM_IMPACT_MAP.md` | the laptop-install block: add the script, its hash binding and the Helsinki cron |
| `1-system-manual/pm/PM_TASK_LIST.md` | T18 status |

The F4 "PM pages if the run log is over 90 min old" leg from r1 is **dropped**. The Helsinki cron replaces it, and it needs no PM.

**Self-test branches:** duty CLAUDE / CODEX / DUTY-UNKNOWN (traceback, non-zero, no duty line) · flag absent / fresh / stale · CC-PM alive / stale + count 0 (DEAD) / stale + count ≥1 (STUCK) / absent once / absent twice · bridge down / wedged inbox · send with `sent id=` / without (toast) · dedupe repeat at 6 h · recovered line.

## Point (a): the report-only run before install
The script gains `--report-only`: it does everything except send (it logs `WOULD-PAGE <leg> <text>`). It runs on the 30-min schedule for 24 h across a weeknight and a market-closed stretch, and I bring you every `WOULD-PAGE` line with its cause. Registering that run is itself an install on Kyle's laptop, so I ask your PROCEED on this r2 first, then run it, then you rule on the count before the sending version is registered.

## Asked of you
PROCEED / CHANGES on r2, specifically: (1) the two-consecutive-absent rule for CC-PM; (2) the direct bridge call in place of `cc-send`; (3) whether the report-only run may start on your r2 PROCEED (sending version still gated on the count).

## After your PROCEED (1580737679979712573) and conditions (1580740643465203786): what changed
- **C-1** (40 s recount before DEAD), **C-3** (report-only is silent, including Helsinki unreachable: a `WOULD-TOAST` line, no toast), **condition 4** (raw readings every run, `--tag control` for the seeded positive control): built and in the self-test.
- **C-2**: the System Impact Map names the script as a direct bridge caller, citing `wake-watcher-heartbeat/SKILL.md:55` as the precedent.
- **F2, duty is per session**: the PM leg runs only when "PM Claude" is in the on-duty list, no open order names the PM, and `/var/lib/crew-switch/state.json` exists (a missing file defaults to a plausible Claude shift, `crew-switch:76-79`). `CODEX` / `CLAUDE` no longer decide the PM leg; they decide only the Langston leg and whether builders are read.
- **F1, restated as you asked, in the step-8 edit and here:** on a Codex shift PM Codex skips heartbeat steps 2b and 2c. Nothing deletes a `.alive` file, so the five Claude files persist STALE; step 2b reads them as DEAD, not "not armed"; `control_state.py:229` issues the daily control whenever the state is not "not armed", nothing answers it, and DEAD alone adds `--notify`. Run on a Codex shift, 2b and 2c would page Kyle up to five times.
- **F3**: builder liveness stays in the local log, never in a post body (case L20).
- **Point 4 tightened**: the laptop page now names a stale stop flag, as the Helsinki page already did (cases L4d, H7b; mutations L-M11, H-M6).
- Pre-registration of the report-only run: `2026-12-11_T18_REPORT_ONLY_PREREGISTRATION.md`.
