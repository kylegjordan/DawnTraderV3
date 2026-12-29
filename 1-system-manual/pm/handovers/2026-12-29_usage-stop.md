# Usage stop, 2026-12-28 23:52Z (KD-106 line 85% under KD-272; weekly allowance resets 2026-12-31T23:00Z)

Nothing restarts without Kyle's yes.

## What was paused
- Langston's bridge: off 00:06:46Z Dec 29, `inactive/disabled`, no model process left. The alert lane runs inside it.
- Scheduled tasks turned off: `daily-claude-currency-check`, `freshness-log-review`, `transcript-bloat-check`. (`wake-watcher-heartbeat` is retired, stays off. `cashflow-workbench-gardening` is another project, left on.)
- PM guard cron 7321e894 (:17 hourly) and PM's three holiday one-shots deleted: Dec 31 20:07Z, Jan 1 15:03Z, Jan 4 01:20Z (checks per `HOLIDAY_NOTE_2026-12.md`). PM wake watcher not re-armed.
- Coltrane was already off. PM down check stays on; both stop flags written.

## Where each session stopped (nothing mid-deploy; staging serves `cb572666b`)
| who | stop line | position | runs by itself during the stop |
|---|---|---|---|
| OLD | 1587258943577792618 | no batch mid-step; row 1e closed; ACK KD-285 | none. The Dec 30 06:00Z size baseline (`365e6ef5`) and Dec 31 01:15Z pre-drop census (`a79e3097`) are live reads and will be MISSED: Step 10 of B-DB-SIZE-RELIEF reads the drop's own record alone and marks both legs MISSED |
| NEW | 1587258809397682177 | 2a0i Step 4 of 11; code `1a9976bb9` | the #707 preview read, 03:20Z Dec 29, Windows task on Kyle's laptop; results in NEW's scratch folder: `707-1229-a<N>/run.json`, `707-1229-a<N>-engine.log`, `707-1229-job.log`, `707-1229-pool.log` |
| ANALYST | 1587258514244636834 | freeze repair Step 5 done, Step 6 waits for Kyle; prediction note final at `dc87afcff`, its figure waits for the resume; 124c Step 2 | KD-183 rehearsal 14:40Z Dec 29, output `/root/kd183/rehearse_2026-12-29.out`; alert 194856db fires 14:46Z and stays open |
| INFRA | 1587258957892943924 | B-DEPLOY-WINDOW-DEPENDENCIES Step 8 of 11; tool installed; form at `390baeec3` | Token Watch (records kept); the New Year alert hold turns on Dec 31 21:00Z / Jan 1 01:00Z and off Jan 4 by itself; drift check 05:24Z daily |

## Resume, only on Kyle's yes
1. Check the allowance has reset. Record the yes as the next KD row.
2. `crew-switch langston on`; re-enable the three tasks; remove both stop flags; clear USAGE STOP SENT in MEMORY_PM.
3. Langston asks that three queue items be cleared first, or his bridge re-feeds settled reviews: 1531463072454152414, 1541050918118883398, 1560878043533414522 (his note 1587257837946671237).
4. Start a turn in all four sessions: pull, re-arm the watcher, carry on. Then the token-economy smoke check (pm-usage-stop).
5. PM: re-arm the watcher; re-create the guard at :17 and the holiday checks still ahead.
6. Tell these what landed at or after their stop:
   - NEW: copy the preview read's files out of scratch FIRST. Then Langston 1587260519159697571: 2a0i Step 4 PROCEED, carries C-1 to C-4 and three Step 7 conditions; Test Suite result still to be cited for Step 5.
   - INFRA: Langston 1587258609371193478 (C-17 stands, two folds, scoped citation only) and 1587257837946671237 (four conditions). The Step 8 ask 1587258262372352181 was cut off by the switch-off at 00:06:46Z with NO ruling: send it again. Grade Token Watch runs 2 onward. Read CI on a commit containing `390baeec3`.
   - ANALYST: read the rehearsal output, resolve 194856db; condition B on Jan 2 about 14:07Z, or Jan 4 before 13:30Z.
   - OLD: `7d01ae6b` Jan 3 12:00Z.

## Clock if resumed after the reset
Jan 2 14:07Z condition B; Jan 4 01:20Z PM holiday check, 14:35Z drill; Jan 5 14:35Z drill, 18:00Z freeze repair ready; no deploy before Jan 6 21:17Z. The release question for Jan 7 is still to be put to Kyle; it needs NEW's preview read graded and ANALYST's figure.

## Waiting on Kyle at the stop
The declined 20:59Z command (records, Discord note on the test rules, tidy-up); whether the laptop stays on for the 03:20Z read. The question about pausing INFRA lapsed with this stop.

## Line replaced in MEMORY_PM, kept verbatim
- **RESUMED 2026-12-26 09:13Z (KD-272).** Allowance 0%, reset 12-31 23:00Z, line 85%. Guard cron 7321e894 (:17). First release LIVE Dec 27 09:12Z (KD-273 done). No deploy before Jan 6 21:17Z. Stop and resume record: `1-system-manual/pm/handovers/2026-12-24_usage-stop.md`.
