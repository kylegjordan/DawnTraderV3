# Crew handover, Claude to Codex: 2026-12-29

**Written by:** PM Claude. **Kyle, Desktop chat, about 09:44Z Dec 29:** "Please have the sessions prepare thorough handover notes with everything we have discussed and approved. Once done, I will hand over to the CODEX crew."
**Kyle gave the word about 12:45Z Dec 29 (KD-294): "once that's done, then we can do the handover."** **Ordered 12:54:54Z Dec 29 as S11; mode CODEX, generation 8.** Each incoming session confirms with `crew-switch ack S11 "<name>"`.

**Pickup update, 13:09 UTC:** Kyle authorized Coltrane for this shift (KD-295). Crew switch reports Coltrane active/enabled and Langston inactive/disabled. All five incoming S11 receipts are recorded. Signed-in Codex weekly usage at pickup was 1% used. Both paused Codex automations were resumed. See PM_BOARD and SESSION_LOG for each builder's first action.
**Owners' notes:** `2026-12-29_claude-to-codex/NEW.md`, `OLD.md`, `ANALYST.md`, `INFRA.md`. **What was paused:** `2026-12-29_usage-stop.md`.
**Read order for PM Codex:** this file, the four notes, `PM_BOARD.md`, `MASTER_PLAN.md`, then `PM_TASK_LIST.md` row T6 (the full text of every question below).

## 1. Where the project stands
- **Staging** serves `cb572666b8526b8cb81b48d6fb9374c825a29246` since 09:12:44Z Dec 27 (first release after the holiday, KD-268/273). The only usable rollback is `5a7f8cb1e4116e6e909c45978f9421ac3c88e2c2`; using it is Kyle's call through PM, unless money or data is being lost.
- **No application deploy before 2027-01-06 21:17Z.** Increment D measures four US sessions in one process each: Dec 29, 30, 31 and Jan 6. A restart inside 14:28 to 21:17Z on those days spoils that session. Between sessions a restart on the same build is allowed and recorded; the D line in `.env` stays.
- **New Year hold (KD-262)** turns itself on Dec 31 21:00Z and Jan 1 01:00Z, off Jan 4 01:45Z and 15:30Z. `1-system-manual/pm/HOLIDAY_NOTE_2026-12.md` says which alarms are still real.
- **Codex allowance:** the Codex usage stop of Dec 22 (KD-251) lapses with Kyle's switch. The return line is the standing 92% (KD-71) unless he gives a newer one. Resume only the two automations it paused: `coltrane-weekly-codex-cli-check` and `pm-codex-crew-heartbeat`.
- **Claude allowance** resets 2026-12-31T23:00Z.

## 2. Calendar (UTC)
| when | what | who |
|---|---|---|
| Dec 29 14:28 to 21:17 | increment D session 1 of 4: no restart | all |
| **Dec 29, 30, 31 and Jan 6 by 23:59** | copy and hash increment D's session logs the same day (`NEW.md` section 5.2, D-2). Logs last about 7 days | NEW |
| Dec 29 14:40, 14:46 | connection-drill rehearsal runs by itself; alert `194856db` fires: read the output, RESOLVE it | ANALYST |
| Dec 30 06:00 | size baseline read, alert `365e6ef5` | OLD |
| Dec 30 07:00, 12:00 | weekly alerts `be47e04f` and `66cfd0bc`: do the read, resolve each, mint its successor | NEW |
| Dec 30 07:15 | database map alert `3b286502` returns; known, waits for Kyle (item 33) | INFRA |
| Dec 30 and 31, 14:28 to 21:17 | increment D sessions 2 and 3 | all |
| Dec 31 01:15, 02:15 | census before the partition drop (`a79e3097`), then the drop | OLD |
| Dec 31 10:00 | carrier `0c234cae` | ANALYST |
| Dec 31 20:07 | PM holiday check before the hold | PM |
| Jan 1 15:03 | PM holiday check | PM |
| Jan 2 14:07, or Jan 4 before 13:30 | drill condition B | ANALYST |
| Jan 3 12:00 | `7d01ae6b` | OLD |
| Jan 4 01:20, 01:25, 01:45 | PM check; carrier `fb845859`; first prices after the closure | PM, ANALYST |
| Jan 4 06:00 | size read, alert `ede55d8b` | OLD |
| Jan 4 and 5, 14:35 to 15:25 | the two connection drills (KD-183) | ANALYST |
| Jan 5 18:00 | freeze repair ready to release | ANALYST |
| Jan 6 14:28 to 21:17 | increment D session 4, then its verdict | NEW |
| Jan 6 21:30 | replay of the freeze repair | ANALYST |
| Jan 7 03:20 to 08:00 | binding risk read for the bar fix. Nothing deploys from Jan 6 21:17 until NEW says it is done | NEW |

## 3. Release order after Jan 6 (agreed by the group; THE DATE IS KYLE'S AND HAS NOT BEEN ASKED)
1. NEW's binding read, Jan 7 03:20 to 08:00Z.
2. Freeze repair, alone, Jan 7 08:00 to about 14:20Z (KD-279). First check 14:30 to 15:30Z. INFRA installs `130fc0b52` on Helsinki with its first staging deploy.
3. xStock bar fix and the rebuild of the stored bars (KD-286), after 21:00Z at the earliest, once the freeze repair's two gating checks pass and ANALYST's re-pricing on the Jan 6 session is published. The new calibration epoch starts at the end of the first complete weekend rebuild, about Jan 9 01:06Z.
4. Then the releases in `1-system-manual/pm/reviews/2026-12-27_RELEASE_PLAN_DRAFT.md`.

**The question to Kyle must carry:** NEW's measured effect on risk per trade and cost per day; ANALYST's worst case in dollars (paper balance read, not inferred); the regime result; Langston's conditions (1587182301761114218); the settle rule (1587092229812650071, 1587100024188440597); the Jan 7 morning option he may prefer. For the four-fix release (KD-280) also: KD-185's sentence "amends KD-87's start, not its staging order"; that one bad fix takes all four off, and putting them back costs forward epoch steps; and row 99a (KD-240), whose order one release removes and a rollback of 2d re-opens. Never quote "1,692 writes".

## 4. Kyle's decisions of Dec 28 and 29 that bind the shift
| KD | in one line |
|---|---|
| KD-278 | Token Watch memory repair installed on new terms. A run stopped for memory keeps the new version and tries again, Kyle told each time. Two memory stops in a row, or one at the four-hour limit: pause and bring it to him. The old version returns only if the new one damages study files or ends with a real error. |
| KD-279 | The freeze repair may be written now; it is, and waits at Step 6. |
| KD-280 | 2a, 2b, 2c and 2d go together in NEW's first release. |
| KD-281 | Row 107 paused at Step 9 until 300 gradable decisions after the bar rebuild; seven days is only the earliest look. |
| KD-282 | Four named free outside sources, with storage, archiving, scoring and a review plan written down. Not approved: any cost, account, key, headlines or other source. |
| KD-283, 284 | The deployment plan. New batches: `B-MEASUREMENT-BUILD-STAMP` (NEW 5i) and `B-DEPLOY-WINDOW-DEPENDENCIES` (INFRA 7-0). Two fixed release times a week once both are live. |
| KD-285 | `1-system-manual/TEST_PERIOD_STANDARD.md` is in force. No test blocks restarts by default. Over 72 hours is rare and needs Langston (Coltrane on this shift) and PM. PM tells Kyle the count once a month, first at the end of January. |
| KD-286 | The xStock bar fault gets a systematic fix, plus a standing daily recount check inside #707. |
| KD-287 | Kyle's own address is the SEC contact, SEC only, held as a setting. Never in code, a commit, a log or Discord. |
| KD-288 | DawnTrader trades only Kyle's own money. |
| KD-289 | Handover notes, then the switch about 13:30Z Dec 29, once PM tells Kyle it is okay and Kyle says switch. |
| KD-290 | Run the buy-and-hold test now in the PM session. Done; section 5. |
| KD-291 | Find out exactly what the damaged xStock bars did to our trades. PM's first read: `1-system-manual/pm/reviews/2026-12-29_BAR_FAULT_TRADE_EFFECT.md`. **Owed: Coltrane's review, then NEW and ANALYST carry it inside #707**, with the parts it lists as not settled (blocked signals, regime, VTS). |
| KD-292 | Test what was happening at each buy, and show how long trades stay open. Done; section 5. |
| KD-293 | Buy-and-hold study recorded in full; its review is the last item after live (`S-BUY-HOLD-REVIEW`). No more work on it now. |
| KD-294 | Switch to the Codex crew. |
| Dec 29 | Handover notes from all sessions; NEW on only to finish the preview check; Langston on briefly only for the buy-and-hold plan; the buy-and-hold study (section 5). |

**How Kyle wants to be spoken to:** explain the thing itself. No grading labels ("not fixed"), no "because you approved it", no phase numbers; say staging. A problem reaches him only after its provenance is checked, as problem, cause, history, why it was not caught, fix. Technical choices are the group's. Test periods over 72 hours are not routed to him. A yes for one item never covers another.

## 5. Buy and hold study (Kyle's, newest)
- **CLOSED FOR NOW (KD-293). Read only `1-system-manual/pm/reviews/2026-12-29_BUY_HOLD_STUDY_RECORD.md`:** everything asked, run and found. Start nothing from it; the review waits for after live.
- First two passes: `1-system-manual/pm/reviews/2026-12-28_HOLD_TO_TARGET_STUDY.md` and `2026-12-28_XSTOCK_VALUE_REBOUND_STUDY.md`.
- **Run Dec 29 by PM (KD-290).** Plan: `Claude Comms and Packages/Langston Design Asks/S-BUY-HOLD-TARGET-2_test_plan_r2.md`. Results: `1-system-manual/pm/reviews/2026-12-29_BUY_HOLD_TARGET_RESULTS.md` and the workbook beside it. Main case loses 4 to 5% in both accounts; the bar set beforehand is not met. A reviewer's read is owed only before anyone builds on it. Nothing is built from it without Kyle.
- He asked for an Excel workbook (delivered): 90 days by day, 15 weeks by week; 5 slots at $40 to $50 and 20 slots from $800; targets 2, 5, 7, 10% after fees; stops none, 20, 30, 40, 50%; the ratchet; each of about 50 coins and 50 xStocks alone; what winners and losers have in common. No rising-market filter. Not the full framework yet.

## 6. PM's own work
- **B-WORKFLOW-TRIM: STEP 8 of 11, NEXT 9.** `migration/pm-trim-r13` at `1168568e92662b5f1d6be25c1f62ae0cc3eb09e7`; record `Change Lists/B_WORKFLOW_TRIM_CHANGE_LIST.md`. Comms measure closed. The save measure is paused (798 attempts, 72 mistakes, line 55.2): the scripts `stage.sh` and `commit-push.sh` are not used. CI measure closed at 148 of 204. The repair waits for a slot from Kyle (item 40). Its window: expected by Jan 10, review by Jan 11. Crew stops to exclude: 21:18Z Dec 24 to 09:13Z Dec 26, and from 23:52Z Dec 28.
- **B-CLOSE-MERGE: STEP 5 of 11, NEXT 6.** `migration/pm-close-merge-step3` at `c29771092ea52d0b4770d7a7b7816307227fd8ac`, PROCEED 1585143223955755050, CI 51236741035. Waits for the trim's measured week.
- **Test-period standard, edits owed:** the header says two additions and there are three plus the source list. When INFRA's 5h3 closes: R3 bullet 1, R10 bullets 1 and 2, and R9's line citations.
- **Langston's model replay (T24):** design `85bc45074` has PROCEED (1587145608311996518). Runs only after the Dec 31 23:00Z reset; 9 cases, 18 runs. No model has been switched, and a switch needs Langston on capability and Kyle on cost.
- **PM down check (T18):** owes a fresh window, a seeded control, F-1 to F-4, H-F1 and the send switch.
- **Alerts owned by PM:** `c89ccf67` and `a1ecb6e9`; only their batches' closes clear them. Never ack: `46682afc`, `41a65c27`, `3b286502`, `4fdb21b2`, `8dc19443`, `6ad4cc9b`, `4a72db62`, `0db1c8eb`, `9d1acdd9`, `0d333b43`. `9affee9f` is paused by Kyle.
- **New alert, INFRA's:** `d067612c` (the guard on Langston's memory index was checked for Claude Code 2.1.318; 2.1.358 is installed). Not urgent while Langston is off.
- **Weekly count** of opened and closed work: last `1-system-manual/pm/reviews/2026-12-27_OPENED_VS_CLOSED.md`.

## 7. Waiting on Kyle
**Ready to ask:**
1. The release dates (section 3), once NEW's and ANALYST's figures are in.
2. Outside market data (124c): move the funding figures from Binance to Kraken Futures (recommended), keep Binance, or ask Binance in writing; the reader that can send snapshots to OpenAI; the CoinGecko parts; how far back history goes; Kraken's terms. Langston cleared it (1587113055614017660) subject to four small edits; `19dc4c00f` still needs that check.
3. How long closed virtual trades are kept (item 77): one year with the reason written down (recommended), 30 days, or in between. Nothing is due before 2027-05-12.
4. Langston's two workers (item 69, KD-44): run the quality test with Coltrane (INFRA recommends) or close it unmeasured. It lapses Jan 6 21:17Z.
5. The database map check that fires every week (item 33): fix built at `b50835db2`, five corrections owed.
6. The save-script repair (item 40).
7. xStock pattern trades never store which candle pattern they traded (item 55): small, changes no trade, needed for calibration.
8. Old scripts holding an old password (#1023 OBJ-2): delete 25 and keep a blanked archive (recommended).
9. Row 5b: include Langston's and Coltrane's conversations in the index (recommended yes).
10. The row 123 package as one plain list (`1-system-manual/pm/reviews/2026-12-23_ROW123_PACKAGE_PM_VET.md`).
11. How to count trades that straddle an epoch reset: quarantine and label (recommended).

**In T6, still to vet or slot, do not ask yet:** 34 to 37, 41, 42, 44 to 47, 49, 51 to 54, 56 to 58, 60, 62 to 64, 66 to 68, 71, 73, 75, 78 to 81, #1270, #1261. **65 is withdrawn.** The 15 leftover checker files are NOT approved for deletion; git drops them by itself from about Jan 6.
**Added Dec 28, not vetted, slot checks owed:**
- **82** (CC-B): #297, a registry nobody fills; a dead method, an engine-status reader that feeds only a log row, a dormant state route. Small deletion batch after 2a0i. NEW 1587249531509022760, Langston 1587248543440052315.
- **83** (CC-B): the listener at `vts-mode-audit.ts:113` has never fired, so one leg of the safety check for paper and live running together never updates and would stay blocked. A hypothesis until NEW's read R-3. Then retire or redefine.
- **84** (CC-INFRA): in the new deploy tool a declared hold lapses silently after its review date; refuse such a row when written.
- **85** (CC-INFRA): an emergency deploy's start notice looks like a routine one.

**Conditional (KD-183):** if the Jan 5 drill is spoiled, a longer hold is a new decision for Kyle. A price snapshot dropped during a drill fails it; then bring him moving row 16a forward.

## 8. Reviews that Coltrane must pick up
- **INFRA, B-DEPLOY-WINDOW-DEPENDENCIES Step 8:** ask 1587258262372352181 was cut off with no ruling (again at 09:59Z Dec 29, when Langston was on only for Kyle's plan). Send it again.
- **INFRA, Token Watch memory repair:** the grader reads FIXED, the first three counted runs all under the line; not yet reviewed. Run `b3235f9a`, the one INFRA's note calls still running, ended by itself at 10:08:58Z after 1 h 35 min: PASS, peak 275 MB (300.9 MB the run before), so no steady climb is shown. No memory stops, no time stop. The study-file damage check is still owed by hand.
- **ANALYST:** the installed drill script resolves alerts as `cc-c`; settle the actor name before 13:30Z Jan 4 (`ANALYST.md` section 1a).
- **NEW, increment D's timing bound (rule on it before the Dec 30 14:28Z session if possible):** the Dec 28 16:00-16:30Z read never ran and no bound exists. NEW set none, because a quiet-hour read from outside the app would measure something else. The snapshot-tie leg is UNUSABLE for session 1 under pre-registration item 5; NEW reads sessions 2 to 4 the same way and asks Coltrane to rule. Raw timings are still reported; the other legs are unaffected. Record: `df7bb8145`, increment D change list, last section.
- **Turn Coltrane on first.** `crew-switch start codex` does not do it; his switch has been off since 20:56Z Dec 28.
- **NEW, the preview read of Dec 29:** graded by NEW, not yet reviewed (section 9).
- **ANALYST:** the four edits in `19dc4c00f`.
- Langston asks that three old queue items be cleared before he is next switched on: 1531463072454152414, 1541050918118883398, 1560878043533414522.

## 9. Preview read of the xStock bar fix (Dec 29, 03:20Z)
It ran on Kyle's laptop 03:20:02 to 03:29:07Z, first attempt, exit 0. NEW graded it; **no reviewer has seen it**. Evidence and write-up: branch `migration/cc-b-707-floor` at `a2c18242f5e82dd40276b969a3b88790629a4d7b`, folder `Change Lists/evidence/707-read-2026-12-29-0320/`. Numbers marked * were recomputed by PM from the raw files.
- **The fault is confirmed over a full US session:** 16,617 of 20,796 stored 15-minute xStock bars were cut* (79.9%), on 470 of 471 names. The control passed (0 cut bars where none were expected).
- **Risk size from the stored bars is understated:** the average-range measure is 1.32 times larger on whole bars (median*; 1.20 to 1.52 for the middle 80% of names).
- **The regime comparison did NOT pass its own control:** 1,328 of 1,331 bars agreed; three TSM bars had lower stored volume. By the rule set beforehand that part does not count. It has to be explained and run again before the release question can say anything about regimes. Of 626 comparable strategy outputs, 63 stop distances differed*, record only.
- **Still owed before the release question:** the regime part; the risk factor on names that really opened, with cost; ANALYST's dollar figure re-priced with 1.32 (`scripts/analysis/atr-prediction-reprice.py`); the rebuild's run time; Coltrane's review.
- The binding read of Jan 7 needs its own new window row. Settle the TSM volume miss with Coltrane BEFORE it runs, or it can void the same way.

## 10. Standing limits that carry over
- Kyle's private Google Drive folder stays closed to every agent, by any route. No sweeps over his Google Drive.
- No session types a password, creates an account, trial or key, buys anything or moves money.
- Supabase dashboard: look only, and each look needs a new yes (KD-255/256). No session changes its logging.
- Downloads from the archive (KD-277): Kyle, "just make sure that we're not leaving that data that you download in the hot storage so that hot storage gets filled."
- Binance archive data and anything derived from it never goes into an AI service whose terms allow training on inputs (Langston).
- Temporary staging access: PM may approve it for a rehearsal or verification, with recipient, purpose, resource, permissions and cutoff (KD-253). None is live.
- B-CREW-ACCESS-HARDEN stays paused. Desktop Computer Use plugins stay disabled. The main Dashboard and the AI pages stay off-limits.
- `dt-sql` is the only hand query path; never unlock it without finding why it locked. No heavy reads 14:30 to 15:30Z.
- No model or effort change for any session (Kyle: "We will not switch to Astra 6.3 for any of the sessions").

## 11. Claude settings to check on the return
`.claude/settings.local.json` (350,000 window, idle compaction off), `.claude/agents/`, the hooks named in `pm-usage-stop`. Resume steps: `2026-12-29_usage-stop.md`.

## 11a. What Kyle asked on Dec 29: past restart-blocking tests under the new rules

Judged after the fact from report text and the register's own wording, not from code; keyword search, so counts can be low.
- **Completion reports, Apr to Aug:** 2 of 241 held restarts; under the new rules 0.
- **Completion reports, Sep to Dec:** 10 of 111 by the first count. The re-count re-found 8: none clearly needs a hold, 1 not graded (a same-day window of about 6 hours).
- **Register, Nov 13 to Dec 29:** 68 entries, 41 that a restart or deploy could spoil, from 28 batches. Under the new rules 14 entries from 9 batches keep a hold: eight batches about an hour or one night, one (increment D) a named-build hold to Jan 6 with restarts allowed between sessions.

## 12. Clones at handover
**Read again 12:50Z Dec 29: all four clean, 0 ahead, behind by PM's own commits only. Pull first.**
**Alert follow-up at 12:50Z, items due over 24 hours and still waiting while the crew was stopped:** OLD `0e066248`, `c00423a2`, `3bb19878` (staging is behind the branch, expected under the deploy hold); INFRA `6ad4cc9b`, `46682afc` (Token Watch store size, standing, never ack); ANALYST `ea881125` (VTS crypto trades closed with no price). Run `node scripts/pm/alert-followup.mjs` for the full list.
Read 10:05Z Dec 29 after a fetch in each folder: `C:\DawnTraderV3-old`, `-new`, `-analyst` and `-infra` hold no uncommitted tracked edits and nothing unpushed; each is only behind by the other sessions' handover commits, so **pull first**. The untracked `.claude/launch.json` in three of them is the Claude app's own file. The five record files PM held were saved on Kyle's yes at `d450c0b9c`; the PM clone holds nothing uncommitted.
