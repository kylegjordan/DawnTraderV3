# Crew handover, Claude to Codex, 2026-12-14

Drafted for PM Claude. Weekly Claude usage reached 86% at 2026-12-14T03:30Z (KD-106). PM Claude ran the usage stop: four sessions told to stop at a clean point, Langston's bridge switched off (`crew-switch langston off`, 03:30:46Z), scheduled tasks paused. Kyle now wants the crew handed to the Codex crew. The Claude allowance resets **2026-12-17 23:00Z**. Format follows `2026-11-23_claude-to-codex.md`.

Sources: memory files read at `origin/migration/aws-supabase:.claude/memory/MEMORY_CC_<A|B|C|INFRA>.md` (head at `5df5d315b`); the last 36 hours of `git log origin/migration/aws-supabase`; Discord inbox `/var/log/cc-discord-inbox.jsonl` (last 80 lines, read 2026-12-14); `1-system-manual/MASTER_PLAN.md` section 2; `MEMORY_PM.md` CURRENT POSITION; `node scripts/pm/alert-followup.mjs` (no `--record`). "not found in X" means X was read and does not say. Re-read every sha and id at the ref before acting.

**Read your own POSITION block first.** This sheet lists what a block can hide: held deploys, timed checks, unanswered reviews, items waiting on Kyle.

## UPDATE 2026-12-17 — READ THIS FIRST (Kyle 12-17 in the PM chat: "please initiate the handover process")

The crew stayed stopped from 12-14 to 12-17; this sheet was not used until now. What changed since it was written (re-read 2026-12-17 ~12:4xZ):
- **NEW, row 99a B-VTS-CRYPTO-DI-CARRY:** Langston ruled **PROCEED** on the Step 2 pre-audit and plan on 12-14 at 12:04Z (`1582005309927596084`), with items A9-A13 (A9, A10, A12 required before Step 3 closes; A11 optional; A13 record). **Do NOT re-send it to Coltrane: read that ruling in full and start Step 3.** The review table below is superseded for this row.
- **INFRA, row 19c plan-P7 design notes (D1-D6, `0b11dc1b5`):** still no ruling found in Langston's replies since 12-14 03:30Z. **Re-send to Coltrane** as below.
- **B-ENTRY-GATE verdict alert `7170a7d9`** was due 12-15 12:00Z while the crew was stopped. NEW Codex reads it first. The KD-185 date has passed, but every held deploy still needs PM's slot, one at a time, in the KD-185 order (ANALYST 8a + 8b together, after row 9j).
- **Clone check 12-17 (after `git fetch`):** no clone is ahead or has uncommitted tracked changes. OLD 39, NEW 24, ANALYST 31, INFRA 33 commits behind: **pull before anything else.** The only untracked file is `.claude/launch.json` (the Claude app's local preview setting) in OLD, NEW and ANALYST; leave it.
- **Use the trim commands for every save, CI wait and Discord post** (`B-WORKFLOW-TRIM`, KD-246, KD-247): PM sheet `2026-12-07_claude-to-codex_PM.md` §8.5. PM Codex tells each session at the first check.
- **Models (KD-247):** no session moves to Astra 6.3; stay on the current model.
- **Kyle decisions since this sheet:** KD-243 (`B-CLOSE-MERGE` is PM Codex's first batch), KD-244/245 (Langston on for one trim ruling, then off again), KD-246 (the trim must work on both crews), KD-247 (above). Rows in `1-system-manual/pm/DECISIONS.md`.
- **Claude side:** the usage stop stays in force (Langston off, scheduled tasks paused); the Claude allowance resets 12-17 23:00Z, which changes nothing for this shift.

## Ground rules for this shift
- **Reviewer:** Coltrane (start a post with `Coltrane`). Langston is OFF. His last reply is not in the lines read.
- **KD-185 deploy hold:** no deploys before B-ENTRY-GATE closes. Verdict alert `7170a7d9` is due 2026-12-15 12:00Z (NEW's memory, B-ENTRY-GATE line). The r6 read span is Dec 8 21:00Z to Dec 15 08:00Z. Any sha past `bf656884c` splits that read (Langston, PM memory "12-11 DEPLOY TIME SET", msg `1580762745878618113`). No deploy in the 14:30-21:00Z or 05:25-05:45Z windows; none in 02:00-04:30Z for R2''. `dt-deploy` ships the whole branch: read `/home/deploy/dawntrader-deploy.record` and open `DEPLOY_WINDOWS` rows first.
- **Alerts:** read due alerts by hand (`ssh root@188.245.193.8 'python3 -' < scripts/due-alerts.py`). Never ack an event-wait or persistent-condition alert. Resolve only at close, with evidence, after the `GOVERNANCE_EXCEPTIONS.md` row is flipped open-retired and pushed.
- **No staging browser on the Codex side:** mark Step 7 page checks "UI not yet checked" and ask Kyle.
- **Nothing is mid-deploy.** PM checked staging at 03:31Z (MEMORY_PM CURRENT POSITION).

## Clone check (read-only, after `git fetch`, 2026-12-14)
| Clone | Branch | Behind origin | Ahead of origin | Dirty files |
|---|---|---|---|---|
| `C:\DawnTraderV3-old` | migration/aws-supabase | 8 | 0 | `?? .claude/launch.json` (local, keep) |
| `C:\DawnTraderV3-new` | migration/aws-supabase | 9 | 0 | `?? .claude/launch.json` (local, keep) |
| `C:\DawnTraderV3-analyst` | migration/aws-supabase | 0 | 0 | `?? .claude/launch.json` (local, keep) |
| `C:\DawnTraderV3-infra` | migration/aws-supabase | 2 | 0 | none |

Nothing unpushed in any clone. Pull first. Each clone holds old stashes (all labelled keep-until-cause-known); do not drop them.

## OLD (CC-A) - MASTER_PLAN OLD item 5
1. **B-VTS-REPLAY-GAPS (#1265/#1266): STEP: 5 of 11 DONE · NEXT STEP: 6 of 11** (A memory, CURRENT POSITION). Langston verified the folds (`1581672385520730164`). CI run 49132534311 on `06bc3c5e5` 4/4.
   - **Step 6** = `dt-deploy` after B-ENTRY-GATE closes Dec 15, outside 14:30-21:00Z and 05:25-05:45Z, `--by cc-a`, the reviewed head sha. Check `DEPLOY_WINDOWS` open rows first. Deploy sha: not found in A memory.
   - **Owed:** name NEW Claude on Discord when the Step-7 rescore `--apply` completes. Row 103 holds its trade-file tiering until then (`1581785765191618682`).
2. **Closed:** row 152 (12-07), row 1a (12-07), row 19 (12-07) (A memory).
3. **B-DB-SIZE-RELIEF: STEP: 10 of 11 OBSERVATION · NEXT: 11.** Preserve timers: Dec 30 `365e6ef5`, Jan 4 `ede55d8b`, Jan 30 `08425f0c`, Feb 2 `64255b7f`; census alert `a79e3097` Dec 31 01:15Z; November drop pinned Dec 31 02:15Z. Flip `GOVERNANCE_EXCEPTIONS.md` row 36 to open-retired before resolving `97e17da3` and `7e9eeb2a`.
4. **#441 B-XSTOCK-SESSION-FRESHNESS: STEP: 2 of 11 REVIEWED · NEXT: 3** in ANALYST's order, exact sha `ecc395cbe511079e6c48a2a002864d1fbd5fbb57`.
5. **Owed to Langston, now Coltrane:** alert-verb design (#982), a `held` state with `hold`/`unhold`, two open questions (A memory).
6. **Waiting on Kyle:** G4(8)/#1270 via PM (A memory). Nothing else found in A memory.
7. **Stop line:** yes. OLD post `1581876625434480693` (03:32:57Z): stopped clean, nothing in flight, memory pushed (commit `66c851415`).
8. **Uncommitted/unpushed:** none (clone check above).

## NEW (CC-B) - MASTER_PLAN NEW item 6
1. **Row 99a B-VTS-CRYPTO-DI-CARRY (#1273, KD-240): STEP: 2 of 11 DISPATCHED 12-14T03:28Z · NEXT STEP: 3 of 11** on a Langston PROCEED (B memory). Pre-audit and plan at `3f88e4dc4` (merge `4910c3e31`), file `Claude Comms and Packages/Scope Files/B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md`, plus a `DEPLOY_WINDOWS` open row. Dispatch msg `1581875480171257857`. Card `PVTI_lAHODmulEM4BfQP4zhRKgus`, Blocked on Langston. **No reply in the inbox lines read; Langston went off two minutes later.** On PROCEED: set Review=Approved, post the STEP 2 notice in both channels, then Step 3 (P1-P6). Deploy after row 2d, before row 100.
2. **Row 103 B-OUTCOME-CORPUS-CAPTURE: STEP: 5 of 11 DONE · NEXT: 6 (held).** CI 4/4 run 49195769523 at `bec1e4d9f`, Langston confirmed `1581865270144933952`. Resumes after 99a Step 5. Row 103 waits on OLD's rescore `--apply` for its trade-file tiering.
3. **Row 121: STEP: 5 of 11 DONE · NEXT: 6 (held).** Langston confirmed `1581758226217701587`, CI 4/4 run 49151482295.
4. **Row 99 B-EPOCH-PARITY-FENCE: Step 6(b) done, 6(c) after Dec 15 08:00Z.** PM slots it. At B-ENTRY-GATE close NEW **posts the close sha to PM**.
5. **B-ENTRY-GATE: STEP: 11 of 11 IN PROGRESS.** First r6 read Dec 8 21:00Z to Dec 15 08:00Z, verdict alert `7170a7d9` Dec 15 12:00Z (never edit its condition text). Name restarts in the span. Keep `9d1acdd9` and `0db1c8eb` active. Dispose at close: r6 freeze at `/var/lib/dawntrader-frozen/b-entry-gate-r6/` (`chattr -i`, rm, rm cron `/etc/cron.d/b-entry-gate-r6-freeze`).
6. **Held deploys, KD-185 order (all Step 5 done, B memory):** 2a row 9j B-RTB-PROMOTION-RETRY-STORM (card `PVTI_lAHODmulEM4BfQP4zhJJFBw`), 2b row 172 B-TEC-PRIME-BOOT-RACE, 2c row 59g4 B-DB-REACHABILITY-ALERT, 2d B-DB-UNREACHABLE-POSTURE. PFC OBJ-5 and B-ALERT-QUEUE-INTEGRITY are also at Step 6 or later. Deploy shas: not found in B memory.
7. **Waiting on Kyle:** PM holds the bundle (see below). Nothing else found in B memory.
8. **Stop line:** yes. NEW post `1581876573424975906` (03:32:45Z): stopped clean, nothing unpushed, no deploy in flight (commit `dc420646d`).
9. **Uncommitted/unpushed:** none.

## ANALYST (CC-C) - MASTER_PLAN ANALYST item 5 (8 to 8a to 8b to 8c)
1. **Row 8b B-STALE-BOOK-DEPTH-REFUSAL (#1085): STEP: 5 of 11 DONE · NEXT: 6.** CI 49145130733 4/4 at `39e08ee94`, Langston PROCEED `1581727114745614417` (C memory; PM memory). **Row 8a B-OPEN-REFUSAL-DURABLE-ROW: STEP: 5 of 11 DONE · NEXT: 6.** PROCEED r2 `1581658822756536413`, CI 49122932682 4/4. 8a carries a migration. **They wait for one staging slot together, after row 9j** (ANALYST `1581745950354047189`; PM names the slot). Step 7 for 8b owes the `xstock_venue_session` NULL rate per class and the epoch-bump gap.
2. **B-XSTOCK-BAR-AVAILABILITY: STEP: 9 of 11 (R2'').** Window **2026-12-16T01:00Z**, gate 12-25T01:10Z, fire 12-26 00:15Z. Sequence: NEW posts the B-ENTRY-GATE close sha (Dec 15 12Z), PM sets the slot (before 12-16T00:30Z, not 02:00-04:30Z), CI 4/4, `dt-deploy --in-window B-XSTOCK-BAR-AVAILABILITY,B-ENTRY-GATE`, read back `graded_window_start`, resolve `ef6190ce`, then NEW mints an event-wait alert ~12-26 00:45Z. Keep `ba8b42e2` and `8bd256bc` unacked.
3. **KD-183 B-XSTOCK-INTAKE-SELF-RECOVERY: STEP: 8 of 11 PARTIAL · NEXT: the drill.** **The drill was set for today, 12-14 14:45Z (hold 270s). It is HELD by the stop and needs a new date;** its reminder timer was stopped. Plan in `Change Lists/B_XSTOCK_INTAKE_SELF_RECOVERY_STEP7.md` sections 5-5.9. Order: census `DEPLOY_WINDOWS`, D0, drill, section 6, Langston Step 8. Resolve `bbbe4b01` with the verdict. Window re-date `d832a9898`.
4. **Row 124b KD-225 (P19-B-DROUGHT-2): STEP: 2 of 11.** The 12-07 dry run was held under an earlier usage stop; current state not found in C memory. Row 156 B-PAPER-CONFIRMATION-RUN: Step 1 done, Step 2 after 8c. KD-165 row 196a: Step 8 of 11, reads after 12-07 21:00Z. Rows 8c-OFF-REMOVAL Phase B closed Dec 2. `#677` due Dec 16 (C memory).
5. **Waiting on Kyle:** row 8 pack answers due at row 156 Step 2 (C memory). Nothing else found.
6. **Stop line:** yes. ANALYST post `1581876413085262006` (03:32:06Z): row 8b Step 5 done, no deploy in progress, KD-183 drill held, memory commit `29fb24579` pushes when shared CI is idle. Check that `29fb24579` is on origin: it is (log above).
7. **Uncommitted/unpushed:** none.

## INFRA (CC-INFRA) - MASTER_PLAN Infra items 5 and 5a
1. **Row 19c R-OPENING-RANGE-DEJABREW-EDGE (KD-236/237/238): STEP: 3 of 11 · NEXT: 4 of 11** (INFRA memory). P6 receipt `8ae6045f0` PROCEED to P7 (`1581871721328156744`). Trades file `fd7c40613`. **P7 design notes r1 `0b11dc1b5` sent to Langston `1581877065173569557` at 03:34:43Z, after his bridge was off: unread.** Re-send to Coltrane (rulings D1-D6, one item per request; Langston's timeout is 900 s). CI run `49206191816` on `0b11dc1b5` was queued (docs-only): check it. Next after rulings: P7a re-rehydration (p4_job.sh, 363 no-break mornings), then P7, P11, P8, P10, P9, P12, P13. At close remove `/home/deploy/ic19c_p6`, `ic19c_keep`, `ic19c_p6b`.
2. **Row 19b B-BIRTHCAP-OFF-GUARD (KD-141): STEP: 7 of 11 · NEXT: 8 of 11.** Installed `d9cb93d1d`. Step 7 = one UTC day of observation plus OBS-2. Close: flip GOV_EXCEPTIONS to open-retired, push, THEN hand-resolve `31ea0432` and openmaxage; `b22507fa` resolve two keys. Gov-openmaxage expected 12-13 19:26:32Z (INFRA memory).
3. **B-HELSINKI-DISK-RETENTION (row 98):** item 9 installed `106d010f6` and confirmed. **Due 12-14: read the remover window (03:17-03:19Z) and drift window (05:15-05:25Z) per box** off `ExecMainExitTimestamp` as the first unattended confirmation. Then items 10 and 11.
4. **B-TOKEN-WATCH-FOLLOWUP-MEMORY: STEP: 9 of 11 · NEXT: 10.** Daily carrier read; grade 12-12T06:00Z decided P15 (outcome not found in INFRA memory). KD-217: alerts `46682afc` and `6ad4cc9b` HOLD, route never ack; daily manual read until the emitter ships (18-day ship window from 12-13). Item B install rides a later app deploy: read the deploy record and compare ranges first.
5. **Held deploy:** none of Infra's pieces ride a deploy now. Item B install (above) and the Token Watch page fix ride someone else's deploy.
6. **Waiting on Kyle:** Birth Cap guard proposal plus the 76 h page; Opening Range A25 and #1102; KD-201 ask 3 and A6 (INFRA memory, "owed to Kyle via PM").
7. **Stop line:** yes. Infra post `1581877902096732183` (03:38:01Z): nothing running on staging or Helsinki, row 19c request unread, will re-post on resume, all work pushed (`2b839d9ec`).
8. **Uncommitted/unpushed:** none.

## Langston reviews open at the switch (Codex re-sends each to Coltrane)
| Owner | Item | Sent | State |
|---|---|---|---|
| NEW | Row 99a Step 2 pre-audit and plan, `3f88e4dc4` | `1581875480171257857`, 03:28:25Z | no reply found in the inbox lines read · **12-17: Langston PROCEED `1582005309927596084` (12-14 12:04Z) — do not re-send; see UPDATE** |
| INFRA | Row 19c plan-P7 design notes r1, `0b11dc1b5`, rulings D1-D6 | `1581877065173569557`, 03:34:43Z | sent after the bridge was off |
No other review was found outstanding in the four memory files or the last 80 inbox lines. Not searched: Langston's own queue at `/home/langston/inbox/`. Stage context in a file; Coltrane is stateless per invoke.

## Open alerts by owner
`alert-followup.mjs` (no `--record`) printed `COUNT|34|5310|3` and three follow-ups:
- **CC-A:** `c00423a2-58ac-462a-803a-f6292f0f7509` (deploy drift rung 4, 72h behind); `3bb19878-5b37-436d-ae1f-0fbb96738f91` (deploy drift rung 2, 17h behind). Both over 24 h with no citation. OLD memory says never ack or resolve the drift alerts (`d92423ce`, `0e066248`, `c00423a2`, `3bb19878`); NEW memory says NEW owns the operational follow-through for them (see inconsistencies).
- **CC-C:** `ea881125-68bc-4346-a2fe-a020dde62685` (VTS shadow lane: trades closed with no price, crypto_spot).
Other owned alerts are named in each section above. The full due list needs the by-hand read (`due-alerts.py`); not run for this sheet.

## Waiting on Kyle (PM holds)
- Kyle's "resume" is not needed for Codex: the stop was Claude usage only. Kyle's word switched the crew to Codex.
- Bundle held by PM (MEMORY_PM, items 20 ff.): NEW 12-06 #1260 notes (TCL watchdog double start, PL-10 outage drill, CircuitBreaker duplicate); Infra items above; #1261 (test repair) decision.
- Row 19 or any new batch needs Kyle's agreed list (CLAUDE.md section 9.4).

## Order of work
`1-system-manual/MASTER_PLAN.md` section 2. Current items per session: OLD item 5 (B-VTS-REPLAY-GAPS); NEW item 6 (rows 99, 99a, 103, 121; held deploys at item 3); ANALYST item 5 (8, 8a, 8b, 8c) with 124b waiting at item 2; Infra item 5a (row 19c) beside 5 (row 19b, observation). Section 2 states its own status date as 2026-12-06 and is partly behind the memory files; where they differ, the memory file and the commit at the ref win, and PM updates the plan.

## Usage-stop record
Full record (what is paused, what is restored on the Claude return): `MEMORY_PM.md` CURRENT POSITION, first bullet ("USAGE STOP SENT 2026-12-14T03:30Z at 86%"). Paused: freshness-log-review, transcript-bloat-check, daily-claude-currency-check, hourly guard cron `6ada3abb` (deleted), PM watcher not re-armed. Token-economy settings on the Claude side stay untouched on the Codex shift.

## PM
PM Codex reads, in this order: (1) `2026-12-07_claude-to-codex_PM.md`, the PM sheet, and above all its **§8**, which carries the decisions of 12-10 to 12-13: the predictive-model framework with KD-234 (fee presumption) and KD-238 (practitioner baseline), both not yet folded into `EDGE_FINDING_METHOD.md`; the Opening Range and DejaBrew early edge read (row 19c, KD-236/237); the workflow trim (KD-232, concepts C1-C10 for Coltrane); and **§8.5, the built trim commands every Codex session must use (KD-246, KD-247)**; (2) `MEMORY_PM.md` CURRENT POSITION; (3) `PM_TASK_LIST.md`. PM Codex coordinates from the start.
- **Infra working 19c while 19b sits at Step 7 is by design:** KD-237 runs 19c in Infra's waits and makes it the main item once 19b closes.
