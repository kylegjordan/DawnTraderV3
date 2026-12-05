# Open batch register — 2026-11-05 09:40 UTC, built by PM Claude

> **CURRENT OVERLAY 2026-12-01, Claude return (KD-140):** the [handover sheet](handovers/2026-12-01_codex-to-claude.md) and its four owner records supersede the November position snapshots below. OLD returns to Universe Refresh Acts Step 7. Phase A requires INFRA's independent releases for P10 Follow-up Memory and Birth Cap. Guard's machine clear is separately required. OLD also carries the Dec 2 DB Size Relief checkpoint. NEW returns to Entry Gate P7 Step 11, then the approved gated price-feed and retry-storm work in its task list. ANALYST returns to #1263 Step 11 with explicit staging returns for the retained ring and 8c. INFRA retains separate Birth Cap and P10 Step 9 holds while advancing independent Opening Range Step 2 under order 19a. On each hourly wake, reconcile all four task lists, return triggers, protected staging windows and closeout evidence under `pm-crew-check`.

> **UPDATE 2026-11-06 ~13:0xZ (PM Claude):** six batches closed overnight/this morning and are struck below. The fuller, newer census is `1-system-manual/pm/reviews/2026-11-06_OPEN_WORK_LIST.md` (57a2f4a62); this register is rebuilt from it at the next full crew check. Also closed or moved since that list: B-VTS-TELEMETRY-AGGREGATES (row 4a) at Step 11 with Langston (ANALYST, 75aeb7fad); B-PRICE-FEED-TRUTH at Step 11 with Langston. Open follow-ups from #1235: F2's xStock half (own stop/target sizes for the strong-trend lane, decision pending on #1235) and #1249 (no warning when a deploy lands inside another batch's test window), surfaced for Kyle, not placed.

> **CURRENT OVERLAY 2026-11-13 07:17Z (PM Codex, Claude-return preparation):** all four Codex builders are on safe pushed KD-71 PM HOLDs and the Codex heartbeat is paused. OLD — B-DB-SIZE-RELIEF remains at Step 7 on binding `#1037` / row-119 archive-writer UI and deployment holds; its storage/archive proof is complete. NEW — B-PRICE-FEED-COVERAGE increment 0 remains Step 7; the Nov. 12 registered session was missed because the usage stop preceded the window, so the next qualifying uninterrupted session is required. B-SILENT-STRATEGY-CENSUS remains Step 10: the last registered SBT xStock read (15 filled closes, mean -0.337373%) means keep observing under the existing 20-close / -1.5%-early-stop / Nov. 28 rule. ANALYST — B-CRON-MISSED-CATCHUP Step-11 repair completed Step 4 at `59f9f13fae...`; Coltrane approved it after the stop, but five later recoveries failed on `unique_global_alert` and two stale-fire rows remain open, so Claude pickup records the approval and investigates that in-batch failure evidence before Step 5. INFRA — B-DISK-HEADROOM remains Step 9, legitimately gated by the Dec. 1 direct pre-sweep comparison; Claude mode separately unblocks B-AGENT-INVOKE-FAILURE-NOTICE Step 6. Complete operational record: `1-system-manual/pm/handovers/2026-11-13_codex-to-claude.md`.

> **FRIDAY/WEEKEND OVERLAY 2026-11-13 (KD-74/KD-75):** reserve 14:30-21:00Z for NEW's restart-free B-PRICE-FEED-COVERAGE evidence capture. After the close, INFRA performs row 166b's bounded read-only capacity read—xStock-held slots, crypto and unused slots, capacity-specific crypto refusals, hold duration and prior-weekend comparison—and hands the evidence to NEW, which retains technical/policy ownership. No close or cutoff is authorized. Across the crew, an armed observation wait does not consume the owner's work slot: move to the next independent recorded batch and return when the evidence is due.

> **CURRENT OVERLAY 2026-11-12 12:42Z (PM Codex):** this is the authoritative current-position layer until the older 2026-11-05 census below is rebuilt. OLD — B-DB-SIZE-RELIEF remains on the binding `#1037` / row-119 UI and deployment holds. Recurrent B-DB-POOL-GUARD alert `bfc4d89c` self-cleared after ten quiet minutes without manual acknowledgement; OLD measured 36 same-key rows since November 8, five today and 35 naming the xStock ticker-snapshot path, and folded the recurrence into B-DB-POOL-GUARD Step 7 / existing `#1239` without a duplicate issue. NEW — B-PRICE-FEED-COVERAGE increment 0 remains at Step 7; Step 8 still requires the 2026-11-12 14:30–21:00Z uninterrupted session, positive exact-dispatch delta and natural `cold_tick` carrier. ANALYST — B-CRON-MISSED-CATCHUP deployed exact shared ref `cd2b794de`, the first automatic post-restart pass judged all six jobs healthy and the three false alerts are resolved. Coltrane sent the first Step-8 record back only because it mislabeled the 12:13Z two-stale transition as the three-stale positive control; ANALYST corrected the record at `3a2097653`, and Coltrane returned PROCEED. ANALYST is moving to the next workflow boundary. INFRA — B-DISK-HEADROOM Step 9 legitimately waits for its 2026-12-01 direct pre-sweep measurement; the 02:05Z alert carrier is armed and independently reviewed. No owner is stalled and no Kyle action is required. Sources: four authorized chat snapshots, four POSITION blocks, fetched branch/commit/dirt states, Discord through 12:45Z, the 12:42Z due queue, decision reconciliation, and Codex weekly allowance at 91% used.

> **QUEUED RESEARCH OVERLAY 2026-11-12 (KD-73):** `R-SBT-XSTOCK-PUBLISHED-BASELINE` is agreed and placed as a named prerequisite to sprint row 129 / roadmap 25-17, and as a gate on any row 131 / 25-20 action touching SBT's xStock `min_rr`. NEW owns mechanism/current-setting provenance and plan integration; ANALYST owns published-practice and empirical comparison; Coltrane reviews transferability. Research may begin without displacing the higher-priority work named in the two fresh slot checks, but its verdict waits for the clean post-entry-gate SBT window to end or return insufficient evidence. It does not gate O3's four candidates and makes no live change.

> **How this register is used (Kyle 2026-11-05, KD-29).** PM Claude re-reads it at EVERY crew check (the scheduled check and any slotting decision) and updates it the same turn.
> - Every open batch carries ONE of three states: **ACTIVE** (being worked now) · **OBSERVATION** (deployed, waiting on a dated read or window; the date is written) · **STALLED** (no recorded activity for 7 days, or an OBSERVATION read whose date has passed with no result).
> - A session may hold several batches at once and may switch between them (an urgent fix, a dependency, a wait). This is NOT restricted (Kyle 2026-11-05, ~11:25Z). The register only TRACKS each one and FOLLOWS UP: a STALLED batch is chased with its owner at the next crew check, and raised to Kyle only if it stays stalled with no recorded reason.
> - An OBSERVATION read is chased ON its date: if the read is not posted within a day of its date, the owner is nudged; a second miss goes to Kyle.
> - Deployed batches that only need their final verification and write-up are the first thing a session is pointed back to.

Built from the review branch at `5a14ac786` plus the pull at 09:27Z (working-tree reads; CRLF caveat applies to byte counts only, not to this register).
Sources, in order: `SPRINT_TO_LIVE_PLAN.md` (§0a table and §4 rows), the four session task lists, the five memory files (`.claude/memory/`), `GOVERNANCE_EXCEPTIONS.md` open rows, and the seven governance-checker "OPEN > 7d" ids you named.
Rule used: CLOSED = a `*_COMPLETION_REPORT.md` exists in `Claude Comms and Packages/Batch Completion/` or the plan/task list says CLOSED. Everything else started = OPEN. A `_PROGRESS_REPORT.md` is NOT a completion report.
Not counted: items that are only QUEUED with no scope or code started (for example B-PRICE-FEED-COVERAGE, B-PLAN-PRICE-BASIS, B-CRON-MISSED-CATCHUP, B-UNIVERSE-REFRESH-ACTS, B-SYMBOL-CLASS-IDENTITY, B-TOKEN-WATCH-FOLLOWUP-MEMORY).
Date column = last dated evidence I could find. "UNKNOWN" = I could not establish it.

## OLD Claude (CC-A)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-DB-POOL-GUARD (#1239) | Guard the app's 10 shared database connections: time limit to get one, page on a mid-transaction return, slots kept for writers. | Step 9 (memory); plan says Step 4; task list says Step 1 | 48 h of readings, then increment 3 (limits); Langston's gate-1 question | deployed `c0214c973` 2026-11-05 08:08Z (MEMORY_CC_A.md position line) |
| B-DISK-FILE-TIERING (#1233) | Move old files to cheaper storage on a schedule, plus trim the price-feed debug log (#1240). | Step 9 (memory); plan says Step 7 | OBJ-10 rotated-file PASS, H-1..H-3, Step 8, governance | O1 r3 deployed 2026-11-05 (MEMORY_CC_A.md); plan row 5a |
| B-STATUS-BOARD (#1227) | The phone status board that reads the plan. | Step 7 | Langston (shared-id fix); Kyle's phone check; absent-file and stale-banner renders at next restart | exception row 2026-11-05T03:40Z (GOVERNANCE_EXCEPTIONS.md:29); plan line 37 |
| B-XSTOCK-CORRELATION-COLLECT (plan row 105, roadmap 25-9) | Start collecting xStock pair-correlation data (collection only). | Step 4 (memory); plan says Step 1; task list says QUEUED | Langston on code `c74ff4dbf`; a US-hours repeat after 14:30Z | MEMORY_CC_A.md position line (2026-11-05 08:20Z) |
| B-CLOSE-WRITER-COSTS (plan row 72) | A close always finds its trade record; no invented zero fee; the three modes independent. | Step 2 (memory); plan and task list say QUEUED | Langston (scope r3 PROCEED, `e83fad625`); starts after rows 4-5 per KD-27 | MEMORY_CC_A.md position line; PM memory notes Langston ruling msg `1567679032332521534` |
| B-RULES-1e | Crew tooling rules work. | Step 2, PARKED (after live) | nothing until after live | task list 0a; plan line 110; pre-audit `650dd2209` |
| B-MEASURE-GATE (legs beyond leg 2) | Further measurement-gate hooks beyond the closed leg 2. | Step 2, PARKED (after live) | nothing until after live | task list 0a (Step 1 approved 2026-08-31; leg 2 closed 2026-09-02) |

Unstruck rows: 7 — rows of the 2026-11-05 census, NOT today's open set (see Total)

## NEW Claude (CC-B)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-TEC-PRIME-BOOT-RACE (#1053, plan row 172) | At boot the paper engine starts checking exits before the TEC settings are loaded, so open positions get no exit decision (stop, target or trailing) on those first passes; fix the order (folds CC-C's 3n.c boot half). | Step 1 (scope r1, change-class architecture) | KD-185: Step 1 as room allows; no deploy before B-ENTRY-GATE closes and item 2a deploys. Gov-deadline alert `9c2394b3` → declared `open` row owed in GOVERNANCE_EXCEPTIONS (Langston 2026-12-05 21:21Z) | SPRINT_TO_LIVE_PLAN row 172; added by PM 2026-12-05 on Langston's flag (1578884808657084520) |
| B-DB-REACHABILITY-ALERT (#1217, plan row 59g4) | Page someone when the database stops answering. | Step 2 (scope r2 approved by Langston 2026-12-04, msg 1578333255726538863) | pre-audit and plan; gov-deadline alert `d83009ab` → declared `open` row owed in GOVERNANCE_EXCEPTIONS | SPRINT_TO_LIVE_PLAN row 59g4; added by PM 2026-12-05 on Langston's flag |
| B-CRYPTO-FEED-WATCHDOG (#1232) | The crypto recorder notices a silent connection, reconnects and alerts. | Step 7 / WATCH WINDOW | 48 h watch to 2026-11-06 ~15:47Z (alert `d766f9b3`), then Langston Step 8 | deployed `b8685a453` 2026-11-04 15:47Z; plan row 33a |
| ~~B-XSTOCK-DBS-TO-STRATEGIES~~ ✅ CLOSED 2026-11-06 (Langston Steps 10-11 12:21Z) (#1235) | xStock strategies receive the direction score; then switch on four xStock strategies still off. | Step 7 (plan) | first US-session read 21:15Z (alert `dbc60600`), then Langston Step 8 | deployed `8636040255` 2026-11-05 05:36Z (plan line 20) |
| B-ENTRY-GATE (#1224) | Entry refused when the price has moved too far or profit after fees is not positive. | Step 1 (scope r1 sent back 2026-10-21; r2 not yet sent) | queue order: after the watchdog and #1235; Coltrane silent since 10-20 | plan line 32; MEMORY_CC_B.md 11-04 14:40Z entry |
| B-ENGINE-STOP-DURATION-COLUMN (#1067) | An engine stop no longer crashes on a long session (whole-number overflow at ~24.8 days). | Step 7 (task list) | the engine stop, run as the paper reset's first act | task list B 0; deployed 2026-10-07 |
| B-RR-FLOOR-HEADROOM (#1183) | Reward-to-risk floors get margin so a small fill slip does not breach them. | Step 10 / WATCH WINDOW | 21-day read from 2026-10-17T13:03Z; terminal alert `20bba77f` 2026-11-07 | progress report commit `34c0a6a7d` 2026-11-04 |
| B-SILENT-STRATEGY-CENSUS | Find strategies that never evaluate and decide which to switch on. | Step 10 / WATCH WINDOW | alert `dd588f0d` (20 xStock closes or 2026-11-06), then O3 — NOT discharged: #1235 only removed the reason to wait (Langston, 11-06). Replacement window likely ends at the 11-07 inc-A deploy; O3's four switch-ons proposed to follow inc-A, one at a time, after an amended feasibility check incl. stops and costs (NEW + Langston + Coltrane 11-06, to Kyle for timing) | progress report `18c5c517c` 2026-10-17 |
| ~~B-FEED-HEALTH-GRADE-ARM~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:39Z) (#1123) | Arm the feed-liveness grade that was read but never loaded. | Step 10 (task list); plan says Step 7 partial; exception row says Step 9 | one weekday of readings and the first real recovery; "one extension at most" | progress report `b41d5442d` 2026-10-18 |
| B-FORMULA-HEALTH-AUDIT-FRESHNESS (#1214) | The Formula Health card shows when the scheduled audit last ran. | PARKED (Kyle: AI pages off-limits) | the cleanup phase | parked 2026-10-19; deployed `ee0a3b0e4` |
| ~~B-PATTERN-ENUM-DRIFT~~ ✅ CLOSED 2026-11-06 (Langston 10:16Z) (hotfix, #1063, plan row 51) | volatility_edge's pattern path was silently dead. | Step 7, verification half-done | first `volatility_edge` open after deploy B, to read its `pattern_type` | task list B (as of 2026-11-04); no completion report found |
| B-FEED-MISMATCH-FIX (plan 3n.u) | Stop/target fills use the right side of the book. | Step 10 / PAUSED (Kyle 2026-09-30) | the 300-close window, ended 2026-10-10 | progress report `dea5f554a` 2026-09-30 |
| T-W20C-SCALAR-LEG (plan row 107) | Capture integrity: the parity harness replays recorded history to the same decisions. | Step 1 (scope r1 drafted, never ruled) PARKED | its turn, after B-PAPER-LANE-PROVENANCE | scope `6e97a8f1c` 2026-09-13 |

Unstruck rows: 10 — rows of the 2026-11-05 census, NOT today's open set (see Total)

## ANALYST Claude (CC-C)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-XSTOCK-ATR-RECORD (plan row 196a) | Keep the ATR (volatility measure) the xStock path computes on the saved paper position (xStock 0 of 7 carry it, crypto 5 of 5). | Step 7 (deployed `864127d7c` 2026-12-05 03:20:57Z; crypto cells read) | xStock cells after the Sunday 8pm ET reopen (first read 2026-12-07), then Langston Step 8; declared `open` row landed at GOVERNANCE_EXCEPTIONS.md:28, alert `b0ae4bdb` resolved by cc-c 21:42:49Z (`beff90f8d`) | SPRINT_TO_LIVE_PLAN row 196a; added by PM 2026-12-05 on Langston's flag |
| B-XSTOCK-BAR-AVAILABILITY (#707) | Know whether xStock bars were available when decisions were made. | Step 9 | R6b two-session read (11-05/11-06 US); re-registration plan with Langston | MEMORY_CC_C.md: deployed `10df95fb0` 2026-11-05 04:35Z |
| B-XSTOCK-BID-TRIGGER-RELAND | xStock trades open and close only where a real trade could. | (4c) Step 7 per memory; (4c) Step 2 per plan; (4b) Step 10 | five complete US sessions from 11-05; C-P5 read 11-16 | (4c) deployed `0abfd7102` 2026-11-05 09:17Z (MEMORY_CC_C.md); plan line 235 |
| B-BALANCE-SESSION-PAIRING (#618) | Fix sizing reading the $820 anchor against ~$610 held (~34% high). | Step 2 (memory, r3 `0abfd7102`); plan says Step 1 | Langston (Step 2 r3) | git log `0abfd7102` |
| B-PRICE-SIDE-BY-JOB (plan row 17) | Each job (trigger, fill, booking) uses the price side a real trade would. | UNKNOWN (plan gives no step; rows 8c, 8d still to build) | UNKNOWN; KD-19 (2026-11-04) added three objectives | latest exception re-justification 2026-10-11 (GOVERNANCE_EXCEPTIONS.md:67); plan line 289 edited after 11-04 |
| ~~B-VTS-NO-DECISION-VALVE~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:27Z) (plan row 4) | A VTS trade with no usable sell price stops booking at the midpoint. | Step 7 (plan); memory says Step 5 done, next 6 | weekend reopen count | exception row 2026-10-07T11:25Z (GOVERNANCE_EXCEPTIONS.md:62) |
| B-OHLC-FRAME-GUARD (#1028, row 13) | Guard the bar frame that signals are built from. | Step 7 (plan); memory says Step 5 done | the on-screen check | exception row 2026-09-30T02:45Z (:73) |
| B-REST-SIDES-TO-CACHE (row 14) | REST price sides go to the shared cache. | Step 7 | the Step-7 read, owed | plan line 283 ("status corrected 2026-10-21") |
| ~~B-BOOK-STATE-RESTART-DURABLE~~ ✅ CLOSED 2026-11-06 (Langston Step 11 01:05Z) (row 15) | Order-book state survives restarts. | Step 10 | Steps 10-11 | plan line 286; Step 8 confirmed 2026-10-09 |
| ~~B-OHLC-WRITE-ORDER~~ ✅ CLOSED 2026-11-06 (Langston Step 11, with F-G-1) (#1031, row 16) | The OHLC writer can no longer put an older bar over a newer one. | Step 10 | Steps 10-11 | plan line 287; Step 8 PASS 2026-10-02 |
| B-VTS-MARK-SIDE (row 3) | VTS xStock prices on the right side (8a-P4c increments 2-3). | UNKNOWN (plan text from 2026-09-30 says "Step 6 with the held release") | UNKNOWN | plan line 253; merge `6eaac010d` 2026-09-30 |
| B-PRICE-FEED-TRUTH | Price-feed truth fixes I1-I3. | Step 7 (memory, 2026-10-16 block) | I1 gated on a 2026-10-19 window | MEMORY_CC_C.md "(superseded) POSITION 2026-10-16"; no plan row |

Unstruck rows: 9 — rows of the 2026-11-05 census, NOT today's open set (see Total)
(B-VTS-TELEMETRY-AGGREGATES, row 4a, is UNKNOWN: the task list says Step 4 r2 as of 2026-10-17 but the plan row is struck through. Not counted.)

## Infra Claude (CC-INFRA)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-TOKEN-WATCH-STORAGE (#1132) | Move the token-watch backlog to cold storage and keep the store inside its limit. | Step 7 | re-download check after 00:00Z; nothing-to-move re-run after 11-06 05:30Z; design ruling on #1246 | MEMORY_CC_INFRA.md (11-05 05:30Z run: 86 files moved) |
| B-WAKE-OPENING-LIST (#1241) | Everyone named in a post's opening list of addressees wakes. | Step 1 (plan: Step 1 APPROVED, scope r4a) | Langston (memory says r3 at Langston) | plan line 76; PM memory |
| B-LANGSTON-CLAUDEMD-RESIDUAL (#974) | Cut Langston's always-loaded rules file under a falling ceiling. | Step 7 | two daily size-watch runs under the ceiling, then Step 8 | installed 2026-11-05 08:21Z (task list; plan line 78) |
| B-LANGSTON-MEMORY-WRITE-FENCE (#1234) | Langston's memory file writable only through the tool. | Step 1 (scope r1 `5a8a72793`) | dispatch held until the rules-file batch finishes | MEMORY_CC_INFRA.md |
| B-LANGSTON-CONTEXT (increment 2) | Keep Langston's memory trimmed by a standing system. | UNKNOWN (task list: chunk 1 Step 7 / chunk 2 Step 3; memory: chunk 1 CLOSED, next P-2) | the task list names runs of 2026-09-11 | progress report `b0c1d8223` 2026-09-13 |
| B-CREDENTIALS-PRIVATE-REPO (#1023) | No password in the repo; flip the repo private. | OBJ-1 closed; parent open, "Step 1 next" (memory); "GB-8 bridges next" (plan) | after B-LANGSTON-CLAUDEMD-RESIDUAL | progress report `c49bb5f24` 2026-10-13 |
| B-CREW-ACCESS-HARDEN (#1092, #924) | Remove standing admin and tighten crew access. | Step 9, PAUSED | Kyle (still paused 2026-11-04) | task list; plan line 82; P3a fixes `ddf7eafac` unreviewed |
| B-TOKEN-WATCH | Research token endpoint. | Step 7, PAUSED (after live) | Langston round 11; Helius feed not pointed at us | task list; plan line 145 |
| B-CREW-STATUS-2 (remainder) | Persist derived crew facts at observation time. | PARKED | Kyle (parked 2026-08-26) | task list 0a |

Unstruck rows: 9 — rows of the 2026-11-05 census, NOT today's open set (see Total)
(B-LANGSTON-RELIEF closed 2026-11-05. B-WAKE-LEAD-NAME is CLOSED: completion report exists and plan line 139 says so; see disagreements. B-COLTRANE is a Kyle-directed non-eleven-step interruption and is not counted.)

## PM Claude (CC-PM)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-PM-CLAUDE | PM Claude's own setup, in ten increments (P1b heartbeat, P1d slot check). | P1d: Step 2 (r5 `ab770a274` at Langston); P1b: Step 8 | Langston on r4/r5; Step 8 for P1b | exception row 2026-11-04T20:53Z (GOVERNANCE_EXCEPTIONS.md:32); MEMORY_PM.md |

Unstruck rows: 1 — rows of the 2026-11-05 census, NOT today's open set (see Total)

## Total
Open count: NOT CURRENT — rebuild owed by PM. Of the 36 unstruck rows (OLD 7, NEW 10, ANALYST 9, INFRA 9, PM 1), 3 were added 2026-12-05 (B-TEC-PRIME-BOOT-RACE, B-DB-REACHABILITY-ALERT, B-XSTOCK-ATR-RECORD); the other 33 are the 2026-11-05 census. By this register's own CLOSED rule, 17 of the 36 have an exact-name completion report (OLD 5, NEW 4, ANALYST 4, INFRA 4), leaving 19. Do not substring-match: B-RULES-1e, B-MEASURE-GATE legs beyond leg 2, the B-TOKEN-WATCH parent and B-CREW-STATUS-2 only match a sibling's report (that gives a false 21). Missing from the register: eight batches now in flight or observation (DB-SIZE-RELIEF, SYMBOL-CLASS-IDENTITY, TOKEN-WATCH-FOLLOWUP-MEMORY, TOKEN-ECONOMY, WORKFLOW-IMPROVE, ALERT-INSERT-CONTRACT, DB-REGIME-ENUM-ALIGN, PRICE-FEED-COVERAGE); B-CRON-MISSED-CATCHUP and B-UNIVERSE-REFRESH-ACTS closed without ever entering it. Langston 2026-12-05 22:15Z (1578897641956311052) and 22:20Z (1578898967079690366).

## Disagreements between sources

Step or status differs between the plan (P), the task list (T) and the memory file (M). All quotes verbatim.

- B-DB-POOL-GUARD: P "IN FLIGHT — Step 4 (OBJ-1/1b/1c deployed `93cead7f2` 2026-11-04 …"; T "IN FLIGHT, Step 1 (scope r1 with Langston)"; M "STEP: 9 of 11 — increment 2 r4 … Langston PROCEED + deployed".
- B-DISK-FILE-TIERING: P and T "Step 7"; M "STEP: 9 — O1 r3 PROCEED + deployed".
- B-XSTOCK-CORRELATION-COLLECT: P "IN FLIGHT — Step 1 (scope r1 …)"; T item 5 "QUEUED, before live, after items 1-2"; M "STEP: 4 — code `c74ff4dbf` with Langston".
- B-CLOSE-WRITER-COSTS: P row 72 "QUEUED"; T item 8 "QUEUED, after items 4-5"; M "STEP: 2 — scope r3 PROCEED + amendment folded".
- B-XSTOCK-BID-TRIGGER-RELAND: P "(4c) Step 2 r2 with Langston"; M "(4c) `STEP: 6 of 11` DONE — DEPLOYED `0abfd7102` … `NEXT: 7`"; M also has an older block reading "Row 2 `STEP: 7 of 11`".
- B-BALANCE-SESSION-PAIRING: P "IN FLIGHT — Step 1 (scope r1 …)"; M "Step 1 PROCEED; Step 2 audit+plan `a5135baa` with Langston … Step 2 r3 `0abfd7102`".
~~- B-XSTOCK-DBS-TO-STRATEGIES: P "IN FLIGHT — Step 7 (deployed `8636040255` …)"; T (CC_B, as of 2026-11-04) "own batch, named at Step 1"; M position block dated 2026-09-23 with the 11-04 20:45Z line "own batch, name at Step 1" (no 11-05 entry).~~ ✅ CLOSED 2026-11-06 (Langston Steps 10-11 12:21Z)
- B-ENGINE-STOP-DURATION-COLUMN: P row 2a0 "QUEUED — FIRST"; T "deployed 2026-10-07 — STEP 7"; P §0a table "row".
~~- B-FEED-HEALTH-GRADE-ARM: P "OPEN — deployed 2026-10-10, Step 7 partial"; T "STEP 10 — progress report, card Observation"; exception row 2026-10-17 "Step-9 fix deployed `162ae0537`".~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:39Z)
~~- B-VTS-NO-DECISION-VALVE: P "STEP 7 of 11"; M "`STEP: 5 of 11` DONE … `NEXT: 6`, rides deploy B".~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:27Z)
- B-OHLC-FRAME-GUARD: P "IN FLIGHT — Step 7"; M "`STEP: 5 of 11` … `NEXT: 6`".
- B-WAKE-LEAD-NAME: P line 139 "CLOSED 2026-09-11"; T "Step 10"; M "STEP 11 of 11 … BLOCKED-ON Kyle's acknowledgement". Completion report exists, so CLOSED; both the Infra task list and memory are stale.
- B-LANGSTON-CONTEXT: T "chunk 1: Step 7 … chunk 2 part 1 at Step 3"; M "chunk 1 CLOSED; NEXT: P-2 (Step 1/2)".
- B-WAKE-OPENING-LIST: P "Step 1 APPROVED 2026-11-05 (scope r4a …"; M "STEP: 1 of 11 r3 `51762457a` at Langston".
- B-HEALTH-CHECK-REMOVAL and B-DASHBOARD-STATS-BLANK: M (CC-B) "Steps 10-11 still owed"; both have completion reports in Batch Completion, so both are CLOSED (memory stale; not in the counts).
- B-TEC-SELFHEAL: GOVERNANCE_EXCEPTIONS.md:90 still "open"; `B_TEC_SELFHEAL_COMPLETION_REPORT.md` exists. Stale exception row.
- Task-list ages: CC_C task list header "as of 2026-10-17" and CC_A "as of 2026-09-29" (its section 00 was updated 2026-11-05); CC_C memory position block 2026-11-04 with a 2026-10-16 block below.

## Open rows in GOVERNANCE_EXCEPTIONS.md with no session position

Not counted in the totals; owner UNKNOWN unless stated.
- B-BOOK-TRUNCATE-HOTFIX: open since 2026-08-23, row owner "langston"; no completion report found.
- B-XSTOCK-FRESHNESS-MONITOR: open since 2026-07-08, "pending".
- B-RETIRED-SCORE-REMOVAL: open since 2026-07-25; row says re-homed to CC-B (Phase 16) by Kyle 2026-09-02; absent from CC-B's task list and memory.
- P19-B8.5: umbrella, legitimately open until Phase 19 closes (Kyle 2026-09-02).

## Stalled

Open batches with no recorded activity in 7+ days (as of 2026-11-05):
- B-FEED-MISMATCH-FIX (NEW): 36 days (progress report 2026-09-30); paused by Kyle.
- B-LANGSTON-CONTEXT (INFRA): 53 days (progress report 2026-09-13); task list text is stale.
- T-W20C-SCALAR-LEG (NEW): 53 days (scope 2026-09-13).
- B-OHLC-FRAME-GUARD (ANALYST): 36 days (exception row 2026-09-30); plan says only the on-screen check is left.
- B-VTS-MARK-SIDE (ANALYST): 36 days (plan text 2026-09-30); step UNKNOWN.
~~- B-VTS-NO-DECISION-VALVE (ANALYST): 29 days (exception row 2026-10-07).~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:27Z)
- B-ENGINE-STOP-DURATION-COLUMN (NEW): deployed 2026-10-07 (29 days); waits on an engine stop that nobody has scheduled.
- B-PRICE-FEED-TRUTH (ANALYST): last position 2026-10-16 (20 days); no plan row.
- B-BOOK-STATE-RESTART-DURABLE, B-OHLC-WRITE-ORDER, B-REST-SIDES-TO-CACHE (ANALYST): plan rows last corrected 2026-10-21 (15 days); Steps 10-11 or the Step-7 read owed. Each is deployed.
~~- B-FEED-HEALTH-GRADE-ARM (NEW): 18 days (progress report 2026-10-18); its "one extension at most" window has run out.~~ ✅ CLOSED 2026-11-06 (Langston Step 11 03:39Z)
- B-CREDENTIALS-PRIVATE-REPO (INFRA): 23 days (2026-10-13).
- B-FORMULA-HEALTH-AUDIT-FRESHNESS (NEW): 17 days, parked by Kyle's rule (2026-10-19); its Step-7 read lapsed unread.
- B-PRICE-SIDE-BY-JOB (ANALYST): 25 days since the last exception re-justification (2026-10-11); plan edited 2026-11-04 (KD-19) but rows 8c and 8d still unbuilt.
~~- B-PATTERN-ENUM-DRIFT (NEW): UNKNOWN date; still awaiting its first volatility_edge open.~~ ✅ CLOSED 2026-11-06 (Langston 10:16Z)
- B-CREW-STATUS-2 (INFRA): parked since 2026-08-26 (71 days) on Kyle.
- Paused on Kyle or after-live, deliberately: B-CREW-ACCESS-HARDEN (2026-10-16), B-TOKEN-WATCH, B-RULES-1e, B-MEASURE-GATE.
