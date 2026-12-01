# B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 — 07eba4b2 summary stamp — Step-4 change list

**READY AT:** `9475e08790018e5b20da6a08aad1876fba11461f` on `origin/migration/aws-supabase`.
**Ruling being implemented:** Langston `1574004423271649361` — PROCEED on (a), call-site form, three conditions.

## Dispatch header (workflow-04)

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header, `B_TOKEN_WATCH_FOLLOWUP_MEMORY_SCOPE.md:15`) |
| ii | DOC SET, non_architecture | SCOPE — present, `Scope Files/B_TOKEN_WATCH_FOLLOWUP_MEMORY_SCOPE.md` · PRE_AUDIT — present, `Scope Files/B_TOKEN_WATCH_FOLLOWUP_MEMORY_PRE_AUDIT.md` · COMPLETION_REPORT — absent, batch in P10 observation (Step 9), written at Step 11 · BATCH_CATALOG, PHASE_HISTORY — owed at Step 10 · SYSTEM_MANUAL — judged N/A, token-watch is not trading architecture · SYSTEM_IMPACT_MAP — judged at Step 10 (Layer 9 token-watch entry; a timing fix, no new component) · the rest judged at Step 10 |
| iii | STEP-2 REFERENCE | `Scope Files/B_TOKEN_WATCH_FOLLOWUP_MEMORY_PRE_AUDIT.md`; this is a P10 iteration fix (Step 9 loop) under that audit, ruled on by `1574004423271649361` |

## The change (4 files, +45 −7)

### 1. `token-watch/follow_up.py` — the call site
```diff
         try:
-            stats["summary"] = {k: v for k, v in summary.build(now).items()
+            stats["summary"] = {k: v for k, v in summary.build(_clock()).items()
                                 if k in ("generated_at",)}
```
Comment added above it: cause, the 62m42s measurement, and **the exit-4 pairing**: the same clock feeds
`label_states` → `job_fault_exit_code`; safe because the lookback is `_hours_back(now, 3 * cycle_s)` (≥ 3 h), so
only a verdict already one bucket from flipping moves. `build(now)` stays injectable; every fixed-clock test and
double is unchanged.

### 2. `token-watch/summary.py` — condition 1, the `SKIP_STALE_AFTER` comment (BEFORE → AFTER)
BEFORE: *"follow-up publishes at ~:45-:50 … a normal skip sees a ~25-min-old file and the first page lands on the
third missed publish"* — false since the follow-up became back-to-back.
AFTER: publishes at the END of each run, stamped at publish time; runs 63-80 min back to back (journal 2026-11-22:
07:39:16→08:56:25 = 77 min, 08:56:25→09:59:08 = 63 min); a skip at :12 sees a file at most one run old, a 40-57 min
margin to 2 h; **NOT widened**; residual stated — a page is ambiguous between a missed publish and a single run over
2 h, and `store.last_refusal()` (`store.py:219`) names the holder.
**Population, corrected at Step 4 (Langston):** 63-80 min is the 3-run journal of 2026-11-22 only. This change list's
own record has ~95-min runs (`:841`) and one 3 h 01 m 28 s run (`:845`), so the 40-57 min margin is today's, not a
design margin, and the stated residual has already happened once. The comment now says so.

### 3. `token-watch/summary.py` — condition 2, `_follow_up_lag_s` docstring
~~New baseline: about one run length (~1-1.3 h).~~ **Corrected at Step 4 (Langston C-1):** the gauge is
`run_length + run_start_minute − 60 min`, a healthy band of ~3-79 min (Langston: L ∈ {63, 71, 80} × m ∈ {0..59});
it leaves the band only when the follow-up skips or the timer builds alone. +3548 s is the top of the band
(m=56, L=63). Measured: the live published file today carries
`follow_up_lag_s = -214` at `generated_at 08:56:25Z` with the cursor's consumed hour ending 09:00Z — negative, as
ruled. Rebuilt at 09:59:08Z the same cursor gives +3548 s.

### 4. `client/src/pages/token-watch/TokenWatchPage.tsx` — condition 3, rendered
Beside "Updated …": *"· checks read through N min before this update"* (≥ 2 h shown in hours; ≤ 0 "the current
hour"). Rides the next app deploy; the field had a type at :66 and no reader.

### 5. `token-watch/tests/test_p10_tier_tail.py` — T10, the fence
`s_build` records the `now` it receives. T10 drives `run_hour(08:56)` with the clock at 09:59 and asserts the build
got 09:59 and the published stamp is 09:59. **Mutant** (revert to `build(now)`) → exit 1, `FAIL T10 … [08:56]` —
killed; restored.

## Tests
`test_p10_tier_tail` 29/0 · `test_summary` 41/0 on the laptop with 2 skipped (the two directory-mode checks; NTFS reports 0o777), **43/0 on the box** (corrected at Step 4) · `test_p7_obs_fold`, `test_p7_states`, `test_p4_lock`,
`test_p5_error_requeue`, `test_p7_birth_stamp` exit 0. Full run on the laptop: 32 of 38 exit 0; the other 6 fail
identically at HEAD with this change stashed (Windows file locks, box-only paths) — not this change.

## Step-4 ride-along (Langston PROCEED at `9475e0879`, no new review round)
- **C-1** — `_follow_up_lag_s` docstring rewritten to the formula and band above.
- **C-2** — the second 2 h reader of `generated_at`, `server/routes/token-watch.ts` `STALE_AFTER_MS` (the page's
  stale banner), is named beside `SKIP_STALE_AFTER`, with a comment-only cross-reference at its own definition.
  Before the fix its age just before a publish was previous run + current run (≥ 125 min), so it false-fired on
  healthy cycles; it now peaks at one run, and it changes with the token-watch install (it reads the file).
- **C-3** — 14th mutant *"the summary is stamped with the run-start now"* added to `mutate_p10_tier_tail.py`
  (anchor `summary.build(_clock())`, count 1). Harness: 14 KILLED, exit 0.
- Records: the population note and `test_summary` 43/0 above.

## Judgement calls to attack
1. **Render vs drop** — rendered in the header line, not in the rose banner, so it shows when healthy too.
2. **The 2 h threshold kept** — 40 min margin at the measured worst run; a run over 80 min shrinks it.

## Discharge plan (after PROCEED)
Install `follow_up.py` + `summary.py` on staging; read `summary.json` mtime − `generated_at` across a day — expect
~60 min → seconds, today's 62m42s as the positive control; quote one :12 skip line with a fresh age; then resolve
07eba4b2 with that evidence (never acked).

## P10 alert disposition — 2026-11-25

- **Follow-up `11d7e194-c665-48f7-bae5-1cae25fe9804` resolved.** The staging journal recorded five failed sweeps ending 2026-11-24 19:06:37 UTC through 2026-11-25 02:20:20 UTC. All eight checkpoint errors were requeued and none were abandoned. Seven subsequent sweeps ended successfully between 03:29:54 and 10:02:37 UTC with no checkpoint or stage errors. Read back the resolved row at 10:12:48 UTC under `codex-infra`.
- **Summary `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` remains active.** Both installed Python files match `9ff39a260`; the 2026-11-24 21:12 UTC check saw a genuinely old publish (2 h 05 min 34 s) while the sweep that started at 19:06:37 UTC held the lock through 21:19 UTC. This exercises the long-run residual above. The next 13 hourly checks through 2026-11-25 10:12 UTC all skipped with a fresh file, with the latest age 9 min 33 s. At that check, the published stamp was 10:02:26.823 UTC, about 11 s before file mtime, and the checkpoint lag was 3,746 s. Keep the row open for the existing P10 observation to determine whether publish cadence has settled. Journal sources are `token-watch-followup.service` and `token-watch-summary.service` on staging.

## P10 follow-up warning `5f9268f4` — 2026-11-25 UTC

- **Cause.** The sweep that ended at `23:10:16Z` exited 1 after a single DexScreener HTTP read timeout on a 24h checkpoint. The sweep processed 4,302 due entries and recorded 3,973 observed checkpoints, one observation error requeued, zero abandoned and no stage errors. The `21:57:14Z` traceback and the sweep's own result tie the warning to that read. The sweep also published at `23:10:05.009Z`. The separate credit projection warning was shedding liquidity.
- **Exact recovery evidence.** In the November 25 observation file, mint `GaqUAWL2w9jD1RFvr5gm8fFot9FHscCvchF6dBvJXou8`, 24h age, creation `2026-11-24T21:06:54Z`, changed from an `observed=false` timeout in the `21:55:44.496Z` cycle to `observed=true` in the `23:10:16.756Z` cycle. The 22:00 UTC bucket contains the same checkpoint with `attempts=1`. These establish the retry succeeded even while the service was completing the later sweep.
- **Completed natural recovery.** The retry sweep finished successfully at `2026-11-26T00:20:12Z`. It found 5,054 due entries and recorded 3,206 observations, with zero checkpoint errors, error requeues, abandonments or stage errors. It published a new summary at `00:20:00.546Z`, then the next natural sweep started. The `00:12Z` freshness check before that publish showed age 1 h 1 min 55 s, below the two-hour limit. Together with the exact recovered checkpoint above, this is the evidence to resolve the follow-up warning by `codex-infra`.
- **Alert `5f9268f4-2fe0-4642-beb3-a5286f4ba333` resolved.** Independent staging alert-log readback at `00:23Z` confirmed terminal state, timestamp `00:23:05.533Z`, `codex-infra` via CLI, and evidence `/var/lib/token-watch/observations/2026-11-25.jsonl:55220` (the successful retry row). Disposition posted to PM and ANALYST in Discord `1575305927546896485`.
- **Phase A and P10.** The 23:12 UTC summary check saw age 1 min 55 s, below the 2 h threshold. The current exact Phase A ref and installed units leave these three Token Watch services outside the app restart. INFRA's clearance remains conditional on the original exact-ref, sweep, window-owner and preflight gates. PM and ANALYST notified in Discord `1575295740627132540`. Keep both protected Token Watch windows and the snapshot, take the freshness reading after the actual restart, and retain the seven-day read scheduled for 2026-11-27 00:05 UTC. The separate summary warning stays open for P10.

## P10 Phase A post-restart freshness — 2026-11-26 UTC

- **Restart provenance.** ANALYST's Discord receipt `1575338499127640085` reports restart 716 at `02:32:06.222Z`. The staging deploy record names exact Phase A `5ecd7ee24fb7a741e8e015e0e6a262a464e7d016`, deploy recorded `02:32:16Z`, including both Token Watch windows.
- **Follow-up and published summary.** The natural sweep started `01:30:03Z` and finished `02:45:23.884Z`, spanning the restart. Its final journal row recorded 4,428 observations out of 6,036 due entries with zero checkpoint errors, error requeues, abandonments or stage errors. The previous publish at `01:29:52.354Z` was about 75 min 20 s old at the next publish stamp, within the two-hour threshold. The new stamp `02:45:12.780Z` was 13 min 6.558 s after the app restart and 21.159 s old at the `02:45:33.939Z` read. File mtime was `02:45:23.880Z`, about 11 s after the stamp, with checkpoint lag 2,712 s. The next natural sweep began after successful completion.
- **Protected observations.** The eight scheduled birth-cap ticks from `02:30:20Z` through `02:37:20Z`, including the first tick 14 s after restart, completed with no feed action or page. The existing birth-cap snapshot manifest still matches `4ee27c10124a2cb8b95d382c55c74b5c6aad89a8a98684d1fce008de913a9ba9`; its read-only verification matched all eight payload files, 71,715 rows and 47,106,018 bytes. Both protected readings continue. The P10 seven-day alert `88fc097f-b903-4a3e-9720-7f9c353dadbd` remains scheduled for `2026-11-27T00:05:00Z`. The separate summary warning `6f9fa1d3` stays active for the P10 follow-through. Posted the result to PM and ANALYST in Discord `1575341769447440448`.

## P10 natural lock and summary read — 2026-11-29 08:12 UTC

Previous follow-up PID 2668700 published a summary stamped 07:52:43.764 UTC with 14,025 observations across 14,326 due entries and zero reported checkpoint or stage errors. The service finished at 07:52:57.186 and the successor started at 07:52:57.200. The 08:12 summary skipped with exit 0 under successor PID 2730556 and the published summary was 19 min 16.595 s old. At 08:12:08.956 the process was live, the lock heartbeat was 08:10:58.268, and the derived window file was absent.

The seven-day read was not available in a safe gap. The exact reminder `88fc097f`, stale-window row `c5f5b562` and existing summary warning `6f9fa1d3` remain open. P10 withholds staging recovery clearance. Return at natural safe release or after the 09:12 UTC scheduled summary.

## P10 natural summary and successor lock — 2026-11-29 09:12–09:41 UTC

The scheduled 09:12 summary service started at 09:12:00.148 UTC. At 09:12:00.199 it skipped building because follow-up PID 2730556 held the periodic lock. It exited 0. The published summary was 1 h 19 min 16.436 s old at the skip.

PID 2730556 finished at 09:30:46.908 UTC with 9,858 observations across 10,317 due entries and zero checkpoint errors, error requeues or stage errors. It published a summary stamped 09:30:33.307 UTC, with file mtime 09:30:46.815. The next follow-up started at 09:30:46.924. At the 09:40:44.872 read, successor PID 2782209 held the lock, its heartbeat was 09:39:47.371, and the derived observation window file was absent. The reads found no usable safe gap for the seven-day window.

The 09:41 UTC ledger read showed reminder `88fc097f-b903-4a3e-9720-7f9c353dadbd`, summary warning `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` and stale-window warning `c5f5b562-9e22-4570-8b03-45538a61ca80` active, unacknowledged and unresolved. P10 staging recovery remains held. Return at natural safe release or after the 10:12 UTC summary. The separate Birth Cap reads remain at 10:09:20 and 10:28:20 UTC.

## P10 10:12 summary and live lock read — 2026-11-29 UTC

The scheduled summary service started at 10:12:00.146 UTC and skipped the build at 10:12:00.220 because follow-up PID 2782209 held the lock. The service finished successfully. The 09:30 UTC publish was 41 min 26.914 s old at the skip.

At 10:41:09.653 UTC the same live follow-up still held the lock. Its heartbeat was 10:39:49.677 and the derived observation window file was absent. The 10:41 UTC ledger read confirmed `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` and `c5f5b562-9e22-4570-8b03-45538a61ca80` active, unacknowledged and unresolved.

P10 staging recovery stays held. Return at natural safe release or after the 11:12 UTC summary, confirmed on the timer. OLD and PM coordination is Discord `1576548857855082496`.

## P10 11:12 summary and stale-register reconciliation — 2026-11-29 UTC

Follow-up PID 2782209 published a summary stamped 10:58:32.684 UTC and finished successfully at 10:58:46.775. It recorded 7,626 observations across 10,679 due entries, with zero checkpoint or stage errors. Its successor started at 10:58:46.785. The 11:12 summary service ran and skipped at 11:12:00.197 under successor PID 2827405, with the published summary 13 min 27.513 s old. The service exited successfully.

At 11:37:21.099 UTC PID 2827405 still held the lock, heartbeat 11:34:48.574, and the derived observation window file was absent. The exact 11:37 ledger read found `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` and `c5f5b562-9e22-4570-8b03-45538a61ca80` active, unacknowledged and unresolved.

The installed parser classified P10 as stale when given the exact shared register at `10697d2d1f215973da723b35374f2a321e2870fe`, blob `5613c1400b6aff72740466508c4cdc245eb18e75`. The governance checkout had that exact blob. The prior reviewed amendment `f148e4536` moved only the expected checkpoint to November 28 09:00 UTC, the existing review cutoff. Both dates elapsed. The same parser listed the separately renewed Universe Refresh window open, confirming that it read the current file. Keep `c5f5b562` open until a reviewed renewal is effective and verified or the event can close on evidence. A renewal needs to cover both elapsed dates while retaining the existing event. The local parser matched the installed parser byte for byte. In five offline replays, the current record and either single-field change stayed stale, both fields moved together opened the window, and the same two-field replay became stale again one second after the tested cutoff. The live register was read only.

P10 owner clearance remains held. INFRA posted the disposition to OLD and PM in Discord `1576563018307997697`. Return at natural safe lock release or after the verified 12:12 UTC summary. The independent Birth Cap OFF and ON reads remain at 12:09:20 and 12:28:20 UTC.

## P10 12:12 summary and live lock read — 2026-11-29 UTC

The 12:12 summary service ran and skipped the build at 12:12:00.197 UTC under follow-up PID 2827405. It exited successfully, with the then-current publish 1 h 13 min 27.513 s old. That follow-up published a summary stamped 12:34:40.582 UTC and finished at 12:34:51.490 with 9,389 observations across 9,524 due entries and zero checkpoint or stage errors. Its successor started at 12:34:51.500.

At 12:38:01.570 UTC the successor PID 2877332 held the live lock with heartbeat 12:37:51.902. The derived observation window file was absent. Exact rows `88fc097f`, `6f9fa1d3` and `c5f5b562` remained active, unacknowledged and unresolved. The last verified stale-register ruling remains recorded above.

P10 owner clearance remains held. INFRA posted to OLD and PM in Discord `1576578116585914419`. Return on natural safe lock release or after the 13:12 UTC summary. Birth Cap returns separately at 14:09:20 and 14:28:20 UTC.

## P10 13:12 summary and live lock read — 2026-11-29 UTC

The scheduled 13:12 summary started at 13:12:00.399 UTC. It skipped the build at 13:12:00.454 under follow-up PID 2877332 and exited successfully. The published summary was 37 min 19.872 s old.

At 13:12:10.180 UTC the same live process still held the lock. The heartbeat was 13:10:53.727 UTC and the derived observation window file was absent. Exact rows `88fc097f`, `6f9fa1d3` and `c5f5b562` remained due and were still due after the separate Database Map read. P10 recovery remains held. INFRA posted the disposition to OLD and PM in Discord `1576590064987799723`.

Return on natural safe lock release or after the scheduled 14:12 UTC summary. The independent Birth Cap returns remain 14:09:20 and 14:28:20 UTC.

## P10 14:12 summary and live lock read — 2026-11-29 UTC

At 14:12:00.449123 the scheduled summary skipped under live successor follow-up PID 2926920. The published stamp was 14:11:27.838819, 32.61 seconds old. Prior PID 2877332 completed at 14:11:39.732010 with 9,334 of 12,629 due entries observed, 3,313 shed and 967 unclassified-at-90-day entries, with zero checkpoint or stage errors. The success exit does not establish complete follow-up coverage.

At 14:12:15.579823 PID 2926920 still held the live lock, heartbeat 14:11:39.959502. The derived observation window file remained absent. The seven-day read and recovery remain held. OLD and PM received the disposition in Discord 1576601829867786404. Return on natural safe release or at the 15:12 UTC summary. The natural Birth Cap checks remain independent.

The 14:28:59.303683 read confirmed the same live holder, with 14:26:40.343203 heartbeat and derived file still absent. Exact reminders 88fc097f and c5f5b562 were still active, unacknowledged and unresolved at 14:29:29. Updated OLD/PM in 1576606075921240319.

## P10 15:12 summary and live lock read — 2026-11-29 UTC

At 15:12:00.199712 UTC the scheduled summary skipped its build under follow-up PID 2926920 and exited successfully. The published summary was 1 h 00 min 32.360847 s old and remained stamped 14:11:27.838819. At 15:12:14.991046 the same process held the lock with a 15:11:41.622172 heartbeat. The derived seven-day observation file was absent. The prior completed follow-up was still the 14:11:39 result documented above.

Keep the seven-day read and P10 recovery held. No alert disposition changed. OLD and PM received the evidence and next return in Discord `1576616857031418008`. Return at a natural safe lock release or after the next verified 16:12 UTC summary. Keep the separate Birth Cap OFF and ON reads at 16:09:20 and 16:28:20 UTC.

## P10 16:12 summary and live lock read — 2026-11-29 UTC

Follow-up PID 2926920 published the 15:58:41.945690 UTC summary and finished at 15:58:53.382804. It observed 11,399 of 17,623 due entries, with 3,697 shed, 3,192 reported unclassified and no checkpoint or stage errors. PID 2982805 began immediately afterward.

The scheduled 16:12:00.447877 UTC summary skipped its build under PID 2982805. It exited successfully, with the published file 13 min 18.502174 s old. At 16:12:13.516363 UTC the same live process held the lock, heartbeat 16:10:54.212753, and the derived observation window file remained absent. Exact rows `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `c5f5b562-9e22-4570-8b03-45538a61ca80` and `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` all read active, unacknowledged and unresolved.

Seven-day read and staging recovery remain held. OLD and PM disposition `1576632207848775785`. Next natural safe lock release or the verified 17:12 UTC summary. The Birth Cap return at 16:28:20 UTC is independent.

The 16:29:37.579083 UTC read confirmed PID 2982805 still held the live follow-up lock, with a 16:28:54.621207 heartbeat. The summary still showed 15:58:41.945690 UTC and the derived window file remained absent. No disposition changed. OLD and PM have the continued hold in `1576636317779890349`. Return on natural safe lock release or the verified 17:12 UTC summary.

## P10 18:12 summary and live lock read — 2026-11-29 UTC

The 18:12:00.202036 UTC scheduled summary skipped under PID 2982805. The prior summary was 2 h 13 min 18 s old, so the scheduled run exited 75/TEMPFAIL. PID 2982805 subsequently published generation 18:13:39.996089 UTC and exited successfully at 18:13:51.598040. It observed 16,397 of 16,621 due entries, with 4,673 shed, 5,183 reported unclassified and zero reported checkpoint or stage errors. The successor started at 18:13:51.608252.

At 18:47:02 UTC the successor PID 3051813 held the live lock with a 18:46:54.090997 heartbeat. The refreshed summary was readable and the derived seven-day window file was absent. Alerts `88fc097f`, `c5f5b562` and `6f9fa1d3` remained active and unacknowledged. P10 recovery and the seven-day read stay held. OLD and PM receipt `1576670939842871327`. Return at natural safe release or the confirmed 19:12 UTC summary. The separate Birth Cap checks are projected for 20:09:20 and 20:28:20 UTC.

## P10 19:12 scheduled summary and lock read — 2026-11-29 UTC

The scheduled 19:12:00.451376 UTC summary skipped its build under follow-up PID 3051813 and exited successfully at 19:12:00.463533. The published generation was 58 min 20.455270 s old at the skip. Its generation and file modification times were still 18:13:39.996089 and 18:13:51.503739 at the subsequent read.

At 19:50:19.525043 the same live holder was present on both sides of the snapshot, with a 19:49:58.068534 heartbeat. The derived seven-day observation file was absent. The reminder `88fc097f-b903-4a3e-9720-7f9c353dadbd`, stale-window warning `c5f5b562-9e22-4570-8b03-45538a61ca80` and summary failure `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` were still active and unacknowledged.

Seven-day read and staging recovery remain held. OLD and PM receipt `1576687141612691549`. Return on natural safe release or after the scheduled 20:12 UTC summary. The independent Birth Cap projected OFF and ON reads remain at 20:09:20 and 20:28:20 UTC.

## P10 20:12 scheduled summary and 20:29 lock confirmation — 2026-11-29 UTC

The scheduled 20:12:00.410676 UTC summary skipped with follow-up PID 3051813 holding the lock. The existing published file was 1 h 58 min 20.415214 s old. The service exited successfully at 20:12:00.421952 without publishing a new generation.

PID 3051813 was live on both sides of the 20:12:24.644306 evidence read, and again at 20:29:37.725556. The later heartbeat was 20:29:00.423619. The published generation remained 18:13:39.996089 UTC and the seven-day observation file was absent. The reminder 88fc097f, stale-window warning c5f5b562 and summary failure 6f9fa1d3 remained active and unacknowledged.

P10 recovery and the seven-day read stay held. OLD and PM disposition 1576696711709983053. Return on natural safe release or after the confirmed 21:12 UTC summary. The independent Birth Cap observations are projected for 22:09:20 and 22:28:20 UTC.

## P10 natural lock and summary read — 2026-11-29 21:12 UTC

PID 3051813 finished its sweep at 21:02:05.252 UTC. The completed sweep reported 22,309 observed checkpoints across 29,623 due entries and three hourly buckets, with 6,866 shed and no reported checkpoint or stage errors. Its promotion pass reported one malformed birth line skipped. The published summary generation moved to 21:01:53.619377 UTC and the new file modification time was 21:02:05.214846 UTC. The successor started at 21:02:05.262 UTC.

The 21:12:00.457263 UTC scheduled summary skipped under follow-up PID 3139647 and left a previous publish aged 10 min 06.838 s. The scheduled run finished successfully with exit 0. At 21:12:17.178 UTC the same live holder bracketed the read and the heartbeat was 21:11:07.079625 UTC. The derived observation file remained absent. Reminder `88fc097f-b903-4a3e-9720-7f9c353dadbd`, stale window `c5f5b562-9e22-4570-8b03-45538a61ca80`, and summary failure `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` were active and unacknowledged.

Keep the P10 recovery hold and seven-day read. Return on natural safe release or after the confirmed 22:12 UTC summary. OLD and PM receipt `1576707452756426783`. Birth Cap `d1013250` remains open. The next independent Birth Cap reads are projected at 22:09:20 and 22:28:20 UTC.

## P10 natural lock and summary read — 2026-11-29 22:12 UTC

At 22:12:00.203447 UTC the scheduled summary took the lock-held skip under follow-up PID 3139647. It exited successfully at 22:12:00.212550. The existing generation 21:01:53.619377 UTC remained published, aged 1 h 10 min 06.584 s at the skip. Both sides of the 22:12:15.563806 UTC read showed the same live holder and heartbeat 22:11:10.155249. The seven-day evidence file was absent.

The due queue still listed `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `c5f5b562-9e22-4570-8b03-45538a61ca80` and `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa`. Keep the recovery hold, the separate seven-day evidence requirement and these active unacknowledged rows. OLD and PM receipt `1576722548090077297`. Return on natural safe release or after the confirmed 23:12 UTC summary. Birth Cap remains independent.

## P10 natural lock and summary read — 2026-11-29 23:12 UTC

At 23:12:00.198528 UTC the scheduled summary skipped under follow-up PID 3139647. At 23:12:00.199292 UTC the published generation from 21:01:53.619377 was 2 h 10 min 06.579 s old, past the two-hour limit. The summary exited with status 75 at 23:12:00.207148 UTC. The configured failure handler ran; at 23:12:01.179267 UTC it recorded a mint or open-row match for the summary failure key and finished successfully. That is the handler receipt.

At 23:12:18.605754 UTC both lock reads returned the same live follow-up process, started 21:02:05.417845 UTC, heartbeat 23:11:14.596934 UTC. The derived seven-day evidence file was absent. The due queue still listed `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `c5f5b562-9e22-4570-8b03-45538a61ca80` and `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa`. Keep P10 recovery HOLD and leave all three rows active and unacknowledged. OLD and PM receipt `1576737649622909009`. Return on natural safe release or after the confirmed Nov 30 00:12 UTC summary. Take the separate Birth Cap rollover read only after its actual tick around Nov 30 00:00:20 UTC.

## P10 natural summary and successor lock — 2026-11-30 00:12 UTC

Recovered at 00:55:04.036137 UTC. The scheduled summary skipped at 00:12:00.448311 UTC behind live follow-up PID 3139647. Its prior published generation, 21:01:53.619377 UTC, was 3 h 10 min 06.828925 s old. The summary exited 75 and invoked its failure handling. PID 3139647 later published a new generation at 00:25:35.912044 UTC and finished at 00:25:48.311550 UTC. The successor follow-up started immediately.

At the actual read, successor PID 3251482 held the lock before and after the read. Its start was 00:25:48.511258 UTC and heartbeat was 00:52:50.369091 UTC. The 00:25 summary was readable and the derived seven-day evidence file was absent. P10 recovery HOLD. The due queue retained `88fc097f-b903-4a3e-9720-7f9c353dadbd`, `c5f5b562-9e22-4570-8b03-45538a61ca80` and `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa`; leave them active and unacknowledged. OLD and PM disposition `1576763695021695067`. Next natural safe lock release or after the 01:12 UTC summary. OLD's shared `910fa0b3d` completes its separate same-process proof. Staging recovery still needs both INFRA releases, a fresh authorized recovery slot and ANALYST immediate readback.

## Nov 30 P10 01:12 UTC summary and 01:57 UTC lock read

The 01:12:00.457219 UTC scheduled summary skipped under live follow-up PID 3251482. The prior generation was 46m24.544283s old. The summary exited 0 without writing a new generation. At the 01:57:07.472661 UTC read, PID 3251482 was still live on both sides of the read with heartbeat 01:55:53.111786. The published generation remained 00:25:35.912044 UTC and the derived seven-day observation file was absent.

**HOLD** the seven-day read and staging recovery. The 88fc097f reminder, c5f5b562 stale-window warning and 6f9fa1d3 summary warning remain active and unacknowledged. OLD and PM receipt 1576779369936846870. Return on natural safe release or after the 02:12 UTC scheduled summary. The independent Birth Cap returns are projected for 03:23:20 and 03:43:20 UTC.

## Nov 30 P10 02:12 UTC summary and 02:57 UTC lock read

The 02:12:00.206169 UTC summary skipped under live follow-up PID 3251482. Its previous published generation was 1h46m24.294123s old. The scheduled service completed successfully without publishing. At 02:57:19.390444 UTC the same PID was still live on both sides of the lock read, heartbeat 02:55:56.444508. The published file still held generation 00:25:35.912044, with no later natural publication or safe release observed and no derived seven-day evidence file.

**HOLD** the seven-day read and staging recovery. 88fc097f, c5f5b562 and 6f9fa1d3 remain active and unacknowledged. OLD and PM disposition 1576794286366662819. Next on natural safe release or after the scheduled 03:12 UTC summary. Birth Cap HOLD and the actual-tick reads projected 03:23:20 and 03:43:20 UTC remain independent.

## Nov 30 P10 03:12 UTC summary, 03:53 natural publication and 03:57 lock read

The 03:12:00.189524 UTC summary skipped behind follow-up PID 3251482 and exited 75. Its previous published generation was 2h46m24.277478s old. That follow-up logged a new generation at 03:53:09.421019 and completed at 03:53:22.700028. The next sweep started immediately. At 03:57:59.566231 the fresh publication was readable, but successor PID 3360629 held the live lock on both sides, with heartbeat 03:56:22.919869 and the derived seven-day artifact absent.

**HOLD** the seven-day read and staging recovery. 88fc097f, c5f5b562 and 6f9fa1d3 remain active and unacknowledged. OLD/PM receipt 1576809688211923077. Next natural safe release or after the 04:12 UTC scheduled summary. Birth Cap next actual ticks are projected 05:23:20 and 05:43:20 UTC.

## Nov 30 P10 04:12 UTC summary and 04:58 UTC lock read

The 04:12:00.460901 UTC scheduled summary skipped behind live follow-up PID 3360629. Its prior publication was 18m51.039876s old. The service exited 0 without a new generation. At actual read 04:58:36.556311 UTC that PID was live on both sides with heartbeat 04:56:26.393677. The published generation was still 03:53:09.421019, and the seven-day artifact was absent.

**HOLD** the seven-day read and staging recovery. The active 88fc097f reminder, c5f5b562 stale-window warning and 6f9fa1d3 summary warning remain unacknowledged. OLD and PM disposition 1576824828734873731. Next on natural safe release or after the 05:12 UTC summary. The separate Birth Cap HOLD and projected 05:23:20 UTC OFF and 05:43:20 UTC ON actual-tick reads remain.

## Nov 30 P10 05:12 UTC summary and 06:02 UTC lock read

The 05:12:00.206793 UTC summary skipped with follow-up PID 3360629 holding the lock. Its prior published generation was 1h18m50.785560s old. The service returned 0 and published no new generation. At the actual 06:02:16.187723 UTC read, PID 3360629 was live on both sides, heartbeat 05:59:29.777431 and summary generation still 03:53:09.421019. The seven-day artifact was absent.

**HOLD** P10 recovery and the seven-day read. The 88fc097f, c5f5b562 and 6f9fa1d3 alerts remain active and unacknowledged. OLD/PM 1576841012805107773. Next natural safe release or after the 06:12 UTC summary. The independent Birth Cap checks are projected 07:23:20/07:43:20 UTC.

## Nov 30 P10 06:12 UTC summary and 07:03 UTC lock read

The 06:12:00.200222 UTC scheduled summary skipped behind live follow-up PID 3360629. Its prior generation was 2h18m50.779147s old. The service exited 75 at 06:12:00.208611 UTC and invoked failure handling. At the actual read, 07:03:13.856382 UTC, that PID was live on both sides with heartbeat 07:02:33.471111 UTC. Generation 03:53:09.421019 UTC remained readable, no later publication was found, and the derived seven-day artifact was absent.

**HOLD** P10 recovery and the seven-day read. The exact 88fc097f, c5f5b562 and 6f9fa1d3 rows remain active and unacknowledged. OLD/PM disposition 1576856178833498153. Next natural safe release or after the 07:12 UTC summary. Separately preserve the 07:23:20 and 07:43:20 actual Birth Cap tick reads.

## Nov 30 P10 07:04 UTC natural publication and 07:12 UTC lock read

The follow-up completed at 07:04:54.477934 UTC after publishing generation 07:04:04.580871 UTC. The 07:12:00.447974 UTC scheduled summary skipped under successor PID 3460825 and exited 0. It cited a 7m55.867671s old publication and wrote no newer generation. At the actual 07:12:11.534855 UTC read, the same successor held the lock on both sides, with heartbeat 07:10:54.891591 UTC. The publication was readable and the seven-day observation file remained absent.

**HOLD** P10 recovery and the seven-day read. Freshness recovered at this tick. The 88fc097f, c5f5b562 and 6f9fa1d3 rows remain active and unacknowledged. OLD/PM disposition 1576858422262104197. Next natural safe release or after the 08:12 UTC summary. The 07:23:20 and 07:43:20 UTC actual Birth Cap tick reads are separate.

## Nov 30 P10 08:12 UTC retained summary and safe-lock check

The scheduled 08:12:00.448029 UTC summary skipped while follow-up PID 3460825 held the lock and exited 0. The previous 07:04:04.580871 UTC publication was 1h 07m 55.867588s old at the tick. The invocation wrote no new generation.

At the actual 09:07:14.822996 UTC retained read, PID 3460825 was live on both sides of the read with the same start and a 09:05:00.578069 heartbeat. The 07:04 generation remained readable and the seven-day evidence file was absent. Exact ledger readback confirmed 88fc097f, c5f5b562 and 6f9fa1d3 active and unacknowledged.

**HOLD** P10 recovery and the seven-day read. OLD and PM disposition 1576887395607912599. Next natural safe release or the confirmed 09:12 UTC summary. Preserve the separate Birth Cap HOLD and projected 09:23:20/09:43:20 UTC OFF/ON checks, and the other recorded gates.


## Nov 30 P10 09:12 UTC summary and safe-lock check

The 09:12:00.216964 UTC summary skipped while follow-up PID 3460825 held the lock. The previous 07:04:04.580871 UTC publication was 2h 07m 55.635136s old, beyond the two-hour limit. The service exited 75 and systemd triggered its failure dependencies. This establishes the service outcome. Delivery was outside this read.

At the actual 09:12:49.879161 UTC read, the same follow-up PID and start were live on both sides, with heartbeat 09:11:00.710983 UTC. The same 07:04 publication was readable and the seven-day evidence file remained absent.

**HOLD** P10 recovery and the seven-day read. OLD and PM disposition 1576888775953612921. Next natural safe release or the confirmed 10:12 UTC summary. Birth Cap retains its independent HOLD and actual OFF/ON checks projected for 09:23:20 and 09:43:20 UTC.

## Nov 30 P10 09:36 UTC natural refresh and 10:12 UTC safe-lock check

The previous follow-up invocation finished at 09:36:18.572597 UTC after the publication refreshed to generation 09:36:04.683990 UTC, file mtime 09:36:18.487804. The 10:12:00.319504 UTC scheduled summary skipped under successor follow-up PID 3539752 and exited 0. It reported the refreshed publication was 35m55.635380s old.

At the actual 10:12:25.002029 UTC read the successor PID was live before and after, started 09:36:18.753037 with heartbeat 10:12:20.563039. The seven-day evidence file remained absent.

**HOLD** P10 recovery and the seven-day read. OLD and PM disposition 1576903766576210032. Next natural safe release or after the confirmed 11:12 UTC summary. Birth Cap remains separately held with projected 11:23:20 and 11:43:20 UTC observations.

## P10 natural lock and summary read — 2026-11-30 11:12 UTC

The 10:48:36.098893 UTC natural-release check found the same live follow-up PID 3539752 before and after, with a 10:48:22.510206 heartbeat and the seven-day evidence file absent. The scheduled 11:12:00.195900 UTC summary skipped under that holder. It exited 0 and the published 09:36:04.683990 UTC generation was 1h35m55.511903s old at the skip. At 11:12:22.989049 UTC the same lock holder was live on both sides of the read, with a heartbeat at 11:09:23.691786 UTC, the same published generation and the seven-day file still absent.

**HOLD** P10 staging recovery and the seven-day read. OLD and PM disposition `1576918875927351338`. Keep `88fc097f`, `c5f5b562` and `6f9fa1d3` under their own event rules. Return on natural safe release or after the confirmed 12:12 UTC summary. Preserve the separate 11:23:20 and 11:43:20 UTC projected Birth Cap reads and the KD-135 return points.

## Nov 30 P10 11:42 UTC natural refresh and successor lock

The follow-up published generation 11:42:35.861116 UTC and finished successfully at 11:42:49.731563. A successor started at 11:42:49.885411. At the actual 11:44:38.508544 read, successor PID 3605518 was live on both sides with heartbeat 11:42:49.884646 and the seven-day evidence file absent. The 11:12 summary disposition remains recorded above. Freshness recovered on the later natural follow-up.

**HOLD** P10 staging recovery and the seven-day read. OLD and PM disposition `1576927009521533082`. No alert transition or service action. Return on natural safe release or after the confirmed 12:12 UTC summary; Birth Cap retains its separate disposition and projected 13:23:20 and 13:43:20 UTC checkpoints.

## Nov 30 P10 12:12 UTC summary and safe-lock check

The scheduled summary skipped at 12:12:00.455632 UTC under follow-up PID 3605518 and exited 0. The published 11:42:35.861116 UTC generation was 29m24.594507s old. At 12:12:22.571355 the holder was live before and after the read with a 12:09:51.140020 UTC heartbeat. The seven-day observation file was absent.

**HOLD** P10 staging recovery and the seven-day read. OLD and PM disposition `1576933990747742230`. Next natural safe release or confirmed 13:12 UTC summary. Birth Cap, the 13:45 UTC Opening Range comparison and the 16:12 UTC P10 check before the 16:20 UTC Opening Range census retain their own conditions.


## Nov 30 P10 13:12 UTC summary and safe-lock check

The scheduled summary skipped at 13:12:00.197993 UTC under the same follow-up PID 3605518 and exited 0. Its published 11:42:35.861116 UTC generation was 1h29m24.336874s old at the skip. At 13:12:26.248917 UTC, the holder was live before and after the read with its heartbeat advanced to 13:09:53.791597 UTC. The seven-day observation file was absent.

**HOLD** P10 staging recovery and the seven-day read. OLD and PM disposition `1576949070109343805`. The next return is natural safe release or the confirmed 14:12 UTC summary. No alert state changed. Birth Cap OFF and ON checks and the KD-135 comparison clearance remain independent.

## Nov 30 P10 14:12 UTC summary and retained catch-up

The natural follow-up published 13:34:54.188742 UTC and the prior run finished at 13:35:07.790673. The scheduled summary skipped at 14:12:00.198250 UTC under successor follow-up PID 3664108 and exited 0. The published summary was 37m06.009939s old at the skip. At the actual 14:18:48.907194 UTC read, PID 3664108 was live before and after with a 14:17:10.226799 UTC heartbeat. The seven-day observation file was absent.

**HOLD** staging recovery and the seven-day read. OLD and PM disposition `1576965975897538601`. Next natural safe release or 15:12 UTC, with the separate 16:12 UTC checkpoint before the Opening Range 16:20–16:25 UTC read. No alert state changed.

## Nov 30 P10 15:12 UTC summary

The scheduled summary skipped at 15:12:00.453102 UTC under follow-up PID 3664108 and exited 0. The 13:34:54.188742 UTC published generation was 1h37m06.264891s old at the skip. The actual 15:12:23.325655 UTC read found the same live holder before and after, 15:11:15.053806 UTC heartbeat and no seven-day observation file.

**HOLD** on P10 staging recovery and seven-day read. OLD and PM disposition `1576979262274015243`. Return on natural safe release or the confirmed 16:12 UTC summary, before the 16:20–16:25 UTC Opening Range census. The registered 15:23/15:43 Birth Cap reads and active alerts remain independently governed.

A natural follow-up finished at 15:39:45.998378 UTC and refreshed the visible summary generation to 15:39:32.235819 UTC. The successor followed immediately, with the 15:39:46.178103 UTC lock start. At 15:45:17.831681 UTC, the live successor PID 3729128 held the lock before and after, heartbeat 15:42:46.538381 UTC and seven-day artifact absent. This refreshed ordinary summary evidence. The independent HOLD and 16:12 UTC checkpoint remain.

## Nov 30 P10 16:12 UTC summary and safe-lock check

The scheduled summary skipped at 16:12:00.215823 UTC under live follow-up 3729128 and exited 0. The published generation remained 15:39:32.235819 UTC and was 32m27.979995s old at the skip. At the actual 16:12:17.162314 UTC read, the same holder was live on both sides with a 16:09:47.430688 UTC heartbeat and the seven-day evidence file was absent.

**HOLD** P10 staging recovery and the seven-day read. OLD and PM disposition `1576994328159719425`. The 16:12 owner read satisfied the timing prerequisite for the separately cleared Opening Range census. Return on natural safe release or at the confirmed 17:12 UTC summary. The Birth Cap and existing alert dispositions are independent.

## Nov 30 P10 17:12 UTC summary and retained catch-up

The contemporaneous 17:12 UTC owner read was missed. At the actual 17:34:51.716342 UTC read, the journal showed the summary skipped at 17:12:00.211020 UTC under follow-up PID 3729128 and completed successfully with exit 0. Its generation stayed at 15:39:32.235819 UTC, 1h32m27.975185s old at the skip. The same holder was live before and after the catch-up, its heartbeat was 17:33:54.313440 UTC and the seven-day artifact was absent. At 17:40:19.409842 UTC the same holder was live on both sides, heartbeat 17:39:54.925221 UTC, with the same generation and absent artifact. At 17:44:49.952501 UTC the same holder remained live before and after with heartbeat 17:42:55.306111 UTC, unchanged generation and absent artifact.

**HOLD** staging recovery and the seven-day read. OLD and PM disposition `1577015564143038606`. Return on natural safe lock release or after the scheduled 18:12 UTC summary. Birth Cap remains an independent hold. Alert state was unchanged.

## Nov 30 P10 18:12 UTC summary and retained catch-up

The contemporaneous 18:12 UTC read was missed. At the actual 18:33:58.539997 UTC read, the journal showed the scheduled summary skipped at 18:12:00.386959 UTC under live follow-up PID 3729128. The prior 15:39:32.235819 UTC generation was 2h32m28.151013s old at the skip, past the two-hour limit. The unit result was exit-code with status 75. The same holder was live before and after the read with heartbeat 18:31:01.928165 UTC, unchanged generation and no seven-day artifact.

**HOLD** P10 staging recovery and the seven-day read. The exact 88fc097f, c5f5b562 and 6f9fa1d3 rows remained due. OLD and PM disposition `1577030027457986642`. Next on safe natural lock release or the scheduled 19:12 UTC summary. The independent Birth Cap HOLD and projected 19:23:20 / 19:43:20 UTC actual-tick checks remain.

## Nov 30 P10 19:12 UTC summary and retained catch-up

The contemporaneous 19:12 UTC owner read was missed. The journal showed a skipped summary at 19:12:00.458565 UTC with exit 0 under follow-up PID 3835587. The previous sweep had published generation 19:06:30.486082 UTC, 5m29.972474s old per the summary journal. At the actual 19:31:25.573138 UTC read the same holder was live before and after, with heartbeat 19:31:19.771400 UTC. The seven-day artifact was absent.

**HOLD** staging recovery and the seven-day read. OLD/PM interim disposition `1577045034182778883`. Return on natural safe lock release or after the 20:12 UTC summary. The exact follow-up failure warning `e8ba57f4` has its own recovery evidence requirement. Birth Cap remains independent.

At 19:43:42.006342 UTC the same follow-up holder was live before and after the read, heartbeat 19:43:20.108936 UTC, generation unchanged and seven-day artifact absent. The independent P10 hold and 20:12 UTC or natural safe-release return were sent to OLD and PM in `1577047746484109525`.

## Nov 30 P10 20:12 UTC summary and retained catch-up

The contemporaneous owner read was missed. At the actual 20:36:36.703650 UTC read, the journal showed the scheduled summary skipped at 20:12:00.202738 UTC under follow-up PID 3835587 and finished successfully at 20:12:00.213436 UTC. The 19:06:30.486082 UTC generation was 1h05m29.716650s old at the skip. The same holder was live before and after the catch-up, with heartbeat 20:34:44.540590 UTC, the same summary generation and the seven-day artifact absent.

**HOLD** staging recovery and the seven-day read. OLD/PM receipt `1577060939973271606`. Return on natural terminal/safe lock release or after the 21:12 UTC summary. The retry failure warning `e8ba57f4` remains governed separately in the Storage Change List. The Birth Cap recovery hold and its 21:23:20/21:43:20 UTC projected checks remain independent.

## Nov 30 P10 21:12 UTC summary check

At the actual 21:13:04.446629 UTC read, the scheduled summary had skipped at 21:12:00.224584 UTC while follow-up PID 3835587 held the lock. The 19:06:30.486082 UTC generation was 2h05m29.739030s old at the skip. The summary exited 75 at 21:12:00.235832 UTC. The same holder was live before and after, with heartbeat 21:11:18.909624 UTC and the seven-day evidence file absent.

**HOLD** P10 recovery and the seven-day read, independently of Birth Cap. The natural retry was still active and alert e8ba57f4 remains active, unacknowledged. OLD/PM Discord `1577070066661335122`. Return on a verified natural terminal or safe lock release, or at 22:12 UTC after the scheduled summary. Retain the separate 21:23:20 and 21:43:20 UTC Birth Cap returns.

## Nov 30 P10 22:12 UTC summary check and retained catch-up

The contemporaneous owner read was missed. At the actual 22:37:20.272116 UTC catch-up, the journal showed the scheduled summary skipped at 22:12:00.217524 UTC behind live follow-up PID 3835587 and exited 75 at 22:12:00.230433 UTC. The published 19:06:30.486082 UTC generation was 3h05m29.731441s old. The same holder was live before and after the read with heartbeat 22:35:36.066225 UTC. The published generation was unchanged and the seven-day evidence file was absent.

**HOLD** P10 recovery and the seven-day read, independently of Birth Cap. The natural retry was still active and the exact e8ba57f4 due row remains unacknowledged. The separate P10 alert rows remain governed. OLD/PM receipt `1577091246441103411`. Next verified natural terminal or safe release, otherwise 23:12 UTC. Preserve the 23:23:20 and 23:43:20 UTC Birth Cap returns and Dec 1 00:00:20 UTC rollover, 02:05 UTC Disk Headroom and conditional 05:23:04 UTC Guard.

## Nov 30 P10 23:12 UTC summary check and retained catch-up

The owner recovered the result at 23:41:10.232275 UTC. The scheduled summary started at 23:12:00.021564 UTC, skipped at 23:12:00.109719 UTC behind follow-up PID 3835587 and exited 75 at 23:12:00.126959 UTC. The published 19:06:30.486082 UTC generation was 4h05m29.623468s old at the skip. The same holder was live before and after the read, with heartbeat 23:38:50.803837 UTC. The seven-day evidence file was absent.

**HOLD** staging recovery and the seven-day read. The exact e8ba57f4 alert remains active and unacknowledged, with follow-up evidence in the Storage Change List. OLD/PM receipt `1577107696069640224`. Return at a verified natural terminal or safe lock release, otherwise after the Dec 1 00:12 UTC summary. Birth Cap and the 02:05 UTC Disk Headroom and conditional 05:23:04 UTC Guard checks remain separate.

At the Dec 1 00:00:33.232454 UTC natural release check, live PID 3835587 still held the lock before and after the read, heartbeat 23:59:52.255055 UTC. The generation and missing seven-day result were unchanged. **HOLD**, OLD/PM `1577112457091096597`. Next verified terminal or safe release, otherwise 00:12 UTC.

## Dec 1 P10 00:12 UTC summary check and retained catch-up

The owner recovered the result at 00:39:12.998036 UTC. The summary started at 00:12:00.400601 UTC, skipped at 00:12:00.464563 UTC behind follow-up PID 3835587 and exited 75 at 00:12:00.475254 UTC. The Nov 30 19:06:30.486082 UTC generation was 5h05m29.978477s old at the skip. The same holder was live before and after the read, heartbeat 00:36:12.428371 UTC. The seven-day evidence file was absent.

**HOLD** staging recovery and the seven-day read. The live queue listed reminder 88fc097f and follow-up warning e8ba57f4. Both stay active and unacknowledged. The retry details are in the Storage Change List. OLD/PM receipt `1577122011375870005`. Next verified natural terminal or safe release, otherwise 01:12 UTC. The Birth Cap, 02:05 UTC Disk Headroom and conditional 05:23:04 UTC Guard checks remain separate.

At 00:55:59.861710 UTC the same follow-up holder was live before and after the read, heartbeat 00:54:18.508550 UTC. The published generation was unchanged and the seven-day evidence file remained absent. **HOLD**, OLD/PM `1577126754018005135`. Next verified terminal or safe release, otherwise 01:12 UTC.

## Dec 1 P10 01:12 UTC summary check and retained catch-up

At 01:25:20.100580 UTC the owner recovered the 01:12 summary from the journal. It started at 01:12:00.150403 UTC, skipped at 01:12:00.221325 UTC behind follow-up PID 3835587 and exited 75 at 01:12:00.231855 UTC. The Nov 30 19:06:30.486082 UTC generation was 6h05m29.735226s old at the skip. The same holder was live before and after the read with heartbeat 01:24:27.421303 UTC. The generation was unchanged and the seven-day evidence file was absent.

**HOLD** P10 recovery and the seven-day read. The live queue listed 88fc097f and e8ba57f4. Both stay active and unacknowledged. OLD/PM receipt `1577133617857953923`. Return on verified natural terminal or safe lock release, otherwise at 02:12 UTC. The 02:05 UTC Disk Headroom check, projected 02:38:20 and 02:57:20 UTC Birth Cap actual-tick reads and conditional 05:23:04 UTC Guard check remain separate.

### Dec 1 natural retry terminal and 01:48 UTC readback

The exact retry `be58f1d7a8004bb6892253653d5a0cc1` (PID 3835587) published the fresh generation at 01:43:59.853355 UTC and exited 1 at 01:44:16.139021 UTC. Its terminal counters recorded 45,712 due entries across four buckets, 40 error requeues, zero abandoned entries and no stage errors. At the 01:48:56.035695 UTC read, live successor `92a6b863d7b348c6a3153113253d4c18` (PID 4040893) held the lock before and after the read with heartbeat 01:47:17.825637 UTC. The seven-day artifact remained absent.

**HOLD** P10 recovery and seven-day disposition. Summary freshness recovered, and the failed-entry recovery and natural safe lock remain to be verified. Alerts 88fc097f and e8ba57f4 stay active and unacknowledged. OLD/PM receipt `1577139448724987939`. Return on verified natural safe release or terminal, otherwise after the 02:12 UTC summary. Keep the 02:05 UTC Disk Headroom and judged actual Birth Cap ticks separate.

### Dec 1 P10 02:12 UTC natural summary

Invocation `ad885185fd02449fbd40ad69aa41fae5` started at 02:12:00.398917 UTC, skipped publication at 02:12:00.465849 UTC while live successor PID 4040893 held the lock, and finished successfully at 02:12:00.479220 UTC. At 02:12:20.154550 UTC the same holder was live before and after the read, heartbeat 02:11:23.848006 UTC. The published generation remained 01:43:59.853355 UTC and the seven-day evidence file was absent. The skip did not create an artifact or prove recovery of the four original failed checkpoints. Keep the P10 recovery hold and existing alert dispositions, with next read at verified natural terminal/safe-lock release or after 03:12 UTC. OLD/PM receipt `1577145331794051188`. Separate Birth Cap checks remain tied to actual ticks projected 02:38:20/02:57:20 UTC.

### Dec 1 P10 03:12 UTC natural summary and retained catch-up

Invocation `1cd5f58337c04ec4a1f590dc39ecb263` began at 03:12:00.149083 UTC. It skipped publication at 03:12:00.204381 UTC behind follow-up PID 4040893 and finished at 03:12:00.215383 UTC. At the 03:49:17.684900 UTC catch-up, the same holder was live before and after the read, heartbeat 03:47:43.074100 UTC. The published generation remained 01:43:59.853355 UTC. The seven-day evidence file was absent. Follow-up invocation `92a6b863d7b348c6a3153113253d4c18` had 14 timeout log records through 03:45:54.699901 UTC and was still running. Its terminal disposition remains unknown.

**HOLD** P10 recovery and the seven-day read. Alerts `e8ba57f4-473e-4562-8e30-148d8578eb98` and `88fc097f-b903-4a3e-9720-7f9c353dadbd` remain active and unacknowledged. OLD/PM receipt `1577169743612215411`. Next verified natural terminal or safe release, otherwise the 04:12 UTC summary. Keep Birth Cap's actual ticks projected at 04:38:20 and 04:57:20 UTC and the conditional 05:23:04 UTC Guard check separate.

### Dec 1 P10 04:12 UTC natural summary

Invocation `715ba06c9dcf414f98202a793b212905` started at 04:12:00.151735 UTC and skipped under follow-up PID 4040893 at 04:12:00.211002 UTC. It exited 75 at 04:12:00.222574 UTC because the generation was 2h28m00.357643s old, over the two-hour threshold. At the 04:12:08.395065 UTC read, the same holder was live before and after the read, heartbeat 04:11:46.377218 UTC, and publication remained 01:43:59.853355 UTC. The seven-day evidence file remained absent. Active follow-up invocation `92a6b863d7b348c6a3153113253d4c18` had 18 timeout log records through 04:11:36.501910 UTC and had yet to reach terminal.

**HOLD** P10 recovery and seven-day disposition. The e8ba57f4 and 88fc097f evidence conditions have yet to clear. OLD/PM receipt `1577175486189011057`. Next verified natural terminal or safe release, otherwise 05:12 UTC. Keep the 04:38:20/04:57:20 UTC projected Birth Cap checks tied to their actual ticks and 05:23:04 UTC conditional Guard separate.

### Dec 1 P10 05:12 UTC natural summary

Invocation `ce144000bb92417b896fa9a1de23308a` started at 05:12:00.400540 UTC and skipped under follow-up PID 4040893 at 05:12:00.466242 UTC. It exited 75 at 05:12:00.476851 UTC. The published generation was 3h28m00.612753s old at the skip. At 05:12:15.768659 UTC, the same holder was live before and after the read, heartbeat 05:12:02.228871 UTC, and the published generation remained 01:43:59.853355 UTC. The seven-day evidence file remained absent. Active follow-up invocation `92a6b863d7b348c6a3153113253d4c18` had 23 timeout log records through 04:54:29.411752 UTC and was still running.

**HOLD** P10 recovery and seven-day disposition. The e8ba57f4 and 88fc097f evidence conditions have yet to clear. OLD/PM receipt `1577190611659006067`. Next verified natural terminal or safe release, otherwise 06:12 UTC. Separate Birth Cap checks project to 06:38:20 and 06:57:20 UTC. The conditional Guard census remains 05:23:04 UTC.

### Dec 1 P10 06:12 UTC natural summary

Invocation `e3f168fb642c49adbf49c017bfbd256c` started at 06:12:00.400150 UTC and skipped under follow-up PID 4040893 at 06:12:00.450169 UTC. It exited 75 at 06:12:00.459638 UTC with the published generation 4h28m00.596809s old. At 06:12:14.808882 UTC, both reads showed the same live lock and 06:09:22.455795 UTC heartbeat. The generation remained 01:43:59.853355 UTC and the seven-day evidence file was absent. Follow-up invocation `92a6b863d7b348c6a3153113253d4c18` was still starting without a terminal timestamp. The journal for that exact invocation contained 27 timeout log records through 06:08:13.983638 UTC. These do not establish terminal counts or recovery of the original four failed checkpoints.

**HOLD** P10 recovery and seven-day disposition. At 06:12:14.759313 UTC the exact ledger read showed `e8ba57f4-473e-4562-8e30-148d8578eb98` and `88fc097f-b903-4a3e-9720-7f9c353dadbd` both active and unacknowledged. OLD/PM receipt `1577205722851053602`. Next verified natural terminal or safe release, otherwise the confirmed 07:12 UTC summary. Keep separate Birth Cap checks at the actual ticks projected 06:38:20 and 06:57:20 UTC. The conditional Guard candidate is Dec 2 05:20:39 UTC.

### Dec 1 P10 07:12 UTC natural summary

Invocation `fd62889a365e40459cbd3f971ea974a0` started at 07:12:00.149884 UTC, skipped publication behind follow-up PID 4040893 at 07:12:00.202613 UTC and exited 75 at 07:12:00.212262 UTC. The published summary was 5h28m00.349252s old at the skip. At 07:12:12.310873 UTC both samples showed the same live lock, heartbeat 07:09:27.438550 UTC, unchanged 01:43:59.853355 UTC generation and no seven-day evidence file. The exact follow-up invocation `92a6b863d7b348c6a3153113253d4c18` was still running without a terminal timestamp. The original four failed checkpoints remain unverified.

**HOLD** P10 recovery and seven-day disposition. The 07:12:12.351159 UTC exact ledger read showed `e8ba57f4-473e-4562-8e30-148d8578eb98`, `88fc097f-b903-4a3e-9720-7f9c353dadbd` and `6f9fa1d3-0aa6-4ac2-aa29-61fd3b5428aa` active and unacknowledged. OLD/PM receipt `1577220817719132232`. Next on verified natural terminal or safe release, otherwise the confirmed 08:12 UTC summary. Keep separate Birth Cap checks at the actual ticks projected 08:38:20 and 08:57:20 UTC. The Guard Dec 2 05:20:39 UTC candidate remains conditional.
