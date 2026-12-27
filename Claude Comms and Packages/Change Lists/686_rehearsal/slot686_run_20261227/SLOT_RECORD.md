# #686 KD-273 first transition — OLD's slot record, Sun 2026-12-27 09:00-10:00Z

Procedure: P19_B_FEEVIABILITY_686_FIRST_TRANSITION_OLD_PROCEDURE.md r32.

## Pre-T0 rehearsal (08:16-08:25Z, read-only, NOT the F0 of record)
- f0_box.sh read at 08:16:39Z: BUILD_SHA and clone HEAD bf656884c…; pid 1798845, restart 730, pm_uptime 1796632774770 (2026-12-07T08:39:34.770Z); worktree ` M bridge/canonical/phase9_predictive-learning.json`; no [11.7D] line in the last 60 MB of out.log or error.log; weights 854 B mtime 2026-12-21 08:39:43Z; 40 pool lines 07:37-08:16Z all acquire_timeouts=0, 0 connect-timeout lines; ufw default deny/allow/disabled, allows 22/80/443 only; :5000 on 0.0.0.0 (node), :8080 on 127.0.0.1 (nginx); site link -> sites-available, both hashes 5be2e58d…cab0f; .env 0 PREDICTIVE_ / 0 ENTRY_GATE lines; dt-deploy 7edd35d4…2a89; KD-262 trip file absent (exit 2).
- Pool-wait alert at 07:42-07:47Z (3 waits >1 s, longest 1039 ms): resolved on staging per the alert lane (08:01:45Z).
- Register dry run as of 09:00Z at branch 2607ed629, register blob 7ed96059…: exit 5, 16 open + B-WORKFLOW-TRIM stale; same 16 names as DEC27_DATE_CHECK §2. INC-D row already reads "Until the Dec 27 KD-273 release".
- winpresence rehearsal (16 s) run at 08:2xZ.

## F0 (of record) — at T0
- 09:00:24Z fetch: head 7951b76843e58ab548df07cde54fb958166f229a; procedure blob sha256 4d97a7f7197cf357d013d5610b8aed2741b7d24eeb885be8b56c1194521fc2d6 (last change 1d1fe4ec5).
- 09:00:26Z box read (f0_rec.txt): identical to rehearsal; pool 40 lines 08:20:31-08:59:31Z, acquire_timeouts=0 x40, 0 connect-timeout; all 549 pool-key rows resolved (b76e820e wait key resolved 08:46:32Z; ba2d0ddd, 378fb285, 40b30b69 resolved).
- Windows: branch 7951b7684, register blob 7ed9605900358d4bb14a17599e56f6524b23fa65; check exit 5 (16 open + B-WORKFLOW-TRIM stale); --in-window <16 by name> exit 0. List: B-DB-REACHABILITY-ALERT,B-DB-UNREACHABLE-POSTURE,B-ENTRY-GATE-INC-D,B-ENTRY-GATE-INC-E,B-EXCURSION-RECORD,B-ORCH-BAR-TIME,B-OUTCOME-CORPUS-CAPTURE,B-PAPER-LANE-PROVENANCE,B-RECORDER-BOOT-SET,B-RTB-PROMOTION-RETRY-STORM,B-RTB-REFRESH-INCARNATION,B-TEC-PRIME-BOOT-RACE,B-VTS-CRYPTO-DI-CARRY,B-VTS-REPLAY-GAPS,B-WS-RECONNECT-BACKOFF-RESET,B-XSTOCK-INTAKE-SELF-RECOVERY
- winpresence (f0_winpres.txt) 16 rows, as rehearsal.
- Slot read: first run at 09:00:50 used ISO T/Z times and stopped at parse errors in 2b/2c/4 (read-only, wrote nothing). Correct runs 09:01:09 (entry) and 09:03:50 (digest): script e3ffa815…5765; NAMESET 639b8860…1a51 n=17; MATCH; RESULT canonical 0 changed; members as the custody note; CONTROL+/- PASS.
- Off box 09:03Z: :22 connects, :5000 and :8080 time out.
- F0 PASS posted 1586671299499921409 (09:05Z) with the C-5 notice; F1 GO to INFRA.

## F1 (INFRA 1586671545034612747, 09:05:26-55Z) — OLD verified 09:06:34Z
- link -> sites-available; 172f4c57…f009 both ways; nginx -t ok; /root/686 empty; /root/ic_ngx686 absent. 10 spellings: 403 x5 (run, mixed, //, trailing /, archive trigger); 404 running, triggers, run.; 200 health; 401 ml/status.
- before.codes 28af41d2…4a5d, after.codes efe7457c…31cb8 (INFRA), 32 rows each, 15/3/14; files dated Dec 23 11:47:17/18Z (re-run under candidate gate, not the 10:13Z run).
## F2 — no run in flight; members steady 09:01/09:03/09:06/09:07.
## F3 (09:06:53-09:07:30Z, f3_rec.txt, f3_slot.txt)
- members cb4e7dd2 / 0b731900 / 95c5a05b / c9b1d48d; windows --in-window list exit 0, IN_WINDOW same as F0; branch 7951b7684 blob 7ed96059…; deploy HEAD bf656884c; ls-tree bridge/canonical identical at cb572666b and bf656884c (14 each); slot read digest MATCH, 0 changed, controls PASS; pool 40 lines 08:27-09:06:31Z all 0, 0 connect-timeout.
- Posted 1586672532847861841 (09:10Z): F4/F5 GO to INFRA; F6 command to NEW (--by cc-b).
## F4/F5 (INFRA 1586672676657954958, 09:10:26Z) — OLD verified 09:11:10Z
- weights 95c5a05b…9036, porcelain empty; .env %Y 1798362626 deploy:deploy 600; PREDICTIVE_ x3 (ROOT/MODE held/PIN cb4e7dd2…1264), ENTRY_GATE_EVIDENCE_WINDOWS_UTC value 167 B sha256 4737e7d1…b6aa. INFRA custody 4/4 vs d37a4534; r2 PASS.
- Pre-F6 pool 08:56:31-09:10:31Z 15 lines all 0, 0 connect-timeout: GO. Posted 1586672855419191418 (09:11:27Z) F6 GO to NEW.
## F6 (NEW, started 09:12Z) — record: deployed_at 09:12:44Z by cc-b, register_blob 7ed96059 = F3, migrate_ms 827, check_failure_window_s 16, window_notice alerted.
## F7 (09:14:28Z, f7_rec.txt) PASS — pid 153873 restart 731 start 09:12:34.489Z; porcelain empty, weights 95c5a05b; ml/status 200 held true pin cb4e7dd2/854/3; current.json exact; (a) 128 s margin, file PASS; (b) node v20.20.0 PASS 4 windows; (c) NODE_ENV 1 PORT 1 EG 0; LIFECYCLE x3 09:12:43Z, row 122804 success; TEC_CACHE_MISS_FATAL x12 09:12:40-42 pre-prime (Dec 7 boots same); trip file absent exit 2.
## F8 (09:15:21Z, f8_slot.txt) PASS — NAMESET MATCH, one CHANGED IN SLOT (phase9 file 09:10:26, F4); 5 events = ML Calibration scheduler boot run (same as Dec 7 boots, every 8 h). Release-done posted 1586674589235417191 at 09:18Z.
- Owed: R1 VTS read at >= 09:47:35Z; slot alert read (pool-wait rows, checker-silent row).
## R1 (09:48:13Z, r1_rec.txt; re-run with branch copy 5d787c83 at 09:48:24Z) — crypto 1 (826f2c3d EVAA strong_bull_trend trade 1798245630434, implausible_spread; same trade paged 25x on old build Dec 26 01:09Z-Dec 27 08:52:33Z), unclassified 0, xstock 0; trip absent exit 2. /root stale copy 17e55e1a gave same.
## Release-hour alerts 09:00-09:48Z: 17 deploy-in-window resolved; db-pool-wait 406186fa resolved (not acked); EVAA row; no checker-silent row; no acquire-timeout row. Posted to PM + ANALYST.
## Close
- ANALYST 1586682968573870082 (09:51Z): EVAA 826f2c3d working as designed, no work owed (venue spread 2.32% vs the 2% VTS exit ceiling, plausibility check level-basis.ts:236-239; bid 2.7% above stop). Not acked.
- PM release-done 1586682503610245264 (09:49:48Z): F0-F8, R1 and the release-hour alert read pass; fallback not used; push hold and register hold lifted. Sequence 1586683336321925162: no app deploy before 2027-01-06T21:17Z.
- After: PART C HOLD line removed from the daily-claude-currency-check task (~09:55Z; Langston software check resumes on its next run). B-VTS-REPLAY-GAPS window dates amended past the freeze (c99ee03bf).
- Still standing: the F1 nginx fence and D's held mode, until the separately reviewed end-of-pin lift (procedure F8, r12-r15).

## Files committed with this record (raw outputs, as run)
f0_rec.txt + f0_rec_alerts.txt (F0 box + alert reads), f0_winpres.txt, f0_slot1.txt (the bad-time-format run, kept), f0_slot1b.txt (entry), f0_slot2.txt (digest), f3_rec.txt, f3_slot.txt, f7_rec.txt, f8_slot.txt (exit), r1_rec.txt, and the three box scripts f0_box.sh, f3_box.sh, f7_box.sh with f0_alerts.py. Not committed: f0_dry.txt (the pre-T0 rehearsal dry run, not of record). Note: f7_box.sh's (a) file-check call omitted the .env path and printed usage; it was re-run by hand as node /root/r2_windows_check.cjs /home/deploy/dawntrader/.env, RESULT PASS (in f7_rec.txt's notes above, not in the file).
