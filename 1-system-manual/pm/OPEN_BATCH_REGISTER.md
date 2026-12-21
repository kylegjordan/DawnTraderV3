# Open batch register — 2026-11-05 09:40 UTC, built by PM Claude

> **Rebuilt 2026-12-07 by PM from MASTER_PLAN §2/§3 at 20014a8211f3d8b0c215c9944e4c4072973401af; 51 open, 18 closed since last rebuild.** Change log: rebuilt in place; struck rows moved to the closed list under Total.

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
| B-DB-SIZE-RELIEF | Cut the database's size by archiving and dropping old rows. | Step 10 · observation | Return: OLD item 2, reads Dec 30/31 and Jan 4 | `3c4cb292d` 2026-12-05 (Step 10; MASTER_PLAN §3) |
| B-XSTOCK-VOLUME-CARRY (row 19a, #1268) | Carry xStock liquidity into calibration's expected-friction check. | Step 2 · offline helper control passed, full HOLD | OLD item 5a. INFRA found no qualifying installed candidate. Reopen on an exact candidate for restored-state refusal, expiry at admission, pool attribution and custody. Both floor pins, execution, staging and Dec 21 booking stay held. Preserve Replay Step 6 and dated DB Size Relief returns | aab169c92, CI 50602501608 four green. Coltrane 08:49:28 UTC on 1584126911930433548. INFRA 1584128001099169893 |
| #761 comms outage; #982 alert-verb design | Two open issues carried by OLD. | open · interrupted | After live | PRE_LIVE_SPRINT; MASTER_PLAN §3 |
| B-RULES-1e | Crew tooling rules work. | Step 2 · parked | Return: after live (`PRE_LIVE_SPRINT.md`) | `ba57362fd` 2026-08-30; MASTER_PLAN §3 |
| B-MEASURE-GATE (legs beyond leg 2) | Further measurement-gate hooks beyond the closed leg 2. | Step 2 · parked | Return: after live (`PRE_LIVE_SPRINT.md`) | `574167f23` 2026-09-02 (leg 2 closed); MASTER_PLAN §3 |
| B-TICKER-OUTAGE-HOLD (row 119a) | Hold xStock ticker ticks through outages. | no Step commit · waiting | Waits on NEW's row 119 fix (MASTER_PLAN §2 OLD item 4) | MASTER_PLAN §2; no `B-TICKER-OUTAGE-HOLD` commit subject |
| B-VTS-REPLAY-GAPS | Nightly VTS replay stops mislabelling open trades. | Step 6 · interrupted by staging wait | OPEN declaration landed, deadline 8eeae64e resolved naturally. Separate stale-open 1395c5bb stays scheduled. Tool prerequisite passed at 19:50 UTC (1583209819454574694); resume Step 6 after Entry Gate parent close and PM exact staging slot | Dec 17 `34ad8215e`, CI `50116338049`, Discord `1583183070096527452` |

Open rows: 7

## NEW Claude (CC-B)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-VTS-CRYPTO-DI-CARRY (row 99a) | Give crypto VTS trades the real DI from the FX5 scanner. | Step 5 done · Step 6 held | Shared exact CI 50162956097 all four successful. Coltrane passed the corrected additive audit and POSITION update at f35becc72 at 23:49:38 UTC. Exact candidate 50183926413 and shared 50187419403 each passed all four jobs. Shared placement complete at f35becc72. Row 103 return confirmed; Step 6 remains held with live A12 and KD-185 staging order | 1583271282609491991 and 1583276640136466573; Coltrane 23:49:38 UTC on 1583269078636826746 |
| B-ENTRY-GATE (#1224) | Entry refused when the price has moved too far or profit after fees is not positive. | P7 Step 11 closed · parent open | Return: NEW item 1. NEW landed reviewed two-parent placement fa43992b7. Shared CI 50152981332 passed all four jobs. D-only qualified. INFRA tool drift passed at 19:50 UTC (1583209819454574694). ANALYST Phase B clear for the exact pair (1583223168623976459). OLD HOLD (1583223499957342310): applied #1263 migration outside the exact pair's manifests and tracked staging config #686 dirty. NEW/ANALYST own migration compatibility. Coltrane accepted the #686 HOLD and ANALYST owner at 20:51:47Z. KD-248 advances existing #686 ahead of D, with cutover review and clearance separate. Offline #1263 pair preparation permitted, final exact review held. Return on fresh exact review, OLD release, protected registered slot and Kyle's one-use authorization. KD-185 order still applies | Dec 17 `34d525709`, CI `50130786082`, Discord `1583200026052796427` |
| B-ACCUMULATION-GATE (row 125) | Define what data the calibration cells may count. | Step 11 · observation (Part A); Part B waiting | Part B after row 100 (NEW item 2) | `eaf55026b` 2026-12-07 |
| B-RTB-PROMOTION-RETRY-STORM (2a, row 9j, #1136) | Hold, classify, charge or park a refused promotion. | Step 5 done · Step 6 waiting on first qualifying staging deployment | Return: NEW item 3 after Entry Gate D in the KD-185 order. NEW owns the documentation-only amendment and proposes a Dec 23 12:00 UTC pre-anchor checkpoint. Alert 42a5819f stays active until the reviewed amendment is on shared. Register actual anchor plus 48 and 72 hours on first qualifying staging process | NEW 1584127139295531029, shared register c5cc69076 and staging bf656884c / restart 730 |
| B-TEC-PRIME-BOOT-RACE (2b, row 172, #1053) | Paper engine checks exits before TEC settings load; fix the order. | Step 5 done · waiting | Return: NEW item 3, KD-185 staging order, held deploy | `22942b742` 2026-12-04 (Step 5) |
| B-DB-REACHABILITY-ALERT (2c, row 59g4, #1217) | Page someone when the database stops answering. | Step 5 done (plan) · waiting | Return: NEW item 3, KD-185 staging order, held deploy | `dc846e24a` 2026-12-04 |
| B-DB-UNREACHABLE-POSTURE (2d, row 59g4a) | What the engine does while the database is unreachable. | Step 5 done (plan) · waiting | Return: NEW item 3, KD-185 staging order, held deploy | `27035b4e0` 2026-12-06 (latest Step commit: Step 4) |
| B-ALERT-QUEUE-INTEGRITY (#647(i), rows 3c1; then #994, 3c2) | Alert queue integrity; #994 follows at Step 3 once #647(i) is verified. | Step 5 done (#994 Step 2 approved) · waiting | Return: NEW item 3 staging order, next deploy after 2d, re-cut onto what is serving then (its Step 6 slot asked of PM then) | `58bd9c0cd` 2026-11-27 |
| B-PRICE-FEED-COVERAGE OBJ-5 | Price-feed coverage; item 3 and the reconnect / paper-close probe. | Step 7 · waiting (held) | Return: NEW item 4; needs Infra's install after 12-08 09:00Z and a released restart | `381bc3127` 2026-12-02 |
| B-PLAN-PRICE-BASIS (item 4) | Plan prices on the side we would actually trade. | Step 2 (plan) · waiting | Waits on ANALYST's A14 receipt (NEW item 5) | MASTER_PLAN §2; no `B-PLAN-PRICE-BASIS` commit subject |
| B-BOOK-TRUST-FLEET-GUARD (item 5a, #1226) | Make fleet book-trust holds and their Discord delivery survive restart. | Offline Step 4 complete · Step 5 interrupted | NEW item 5 after Plan Price Basis. Item 5a finished its offline work during staging waits. Step 4 offline is complete. Coltrane passed e487e2db3 at 16:07:58 UTC on 1584239981700980830 after all four exact CI jobs passed (50644097603). NEW published the verdict and return at c2b8aaafa (1584241716167315457). Step 5 returns after Plan Price Basis delivers, with a fresh shared base and exact placement review and CI. Delivery follows Plan Price Basis. Preserve Entry Gate D, 99a and 103 returns and installation gates | e487e2db3, CI 50644097603 four green, c2b8aaafa, 1584241716167315457 |
| B-EPOCH-PARITY-FENCE (row 99; 121 follows) | Epoch fence for the learning record. | Row 99 and 121 Step 5 done · Step 6 held | NEW item 6. Row 121 awaits row 99’s epoch stamp and the KD-185 staging release | Row 99 CI 47798048711 4/4; row 121 CI 49151482295 4/4 and Langston 1581758226217701587 |
| B-OUTCOME-CORPUS-CAPTURE (row 103, KD-215) | Save the outcomes used for trade study and calibration. | Step 5 done · Step 6 interrupted | Return to NEW item 6 at the C-7/C-8 and staging release. The key-seed and rollback passed offline controls. The remaining checks are at enablement. Trade-file tiering awaits the OLD rescore apply | bec1e4d9f, CI 49195769523 4/4, Langston 1581865270144933952 |
| B-ENGINE-STOP-DURATION-COLUMN (2a0, #1067) | An engine stop no longer crashes on a long session. | Step 7 · waiting | Return: the paper-reset decision (waiting on Kyle) | `ad5aebc8e` 2026-10-08 |
| B-FEED-MISMATCH-FIX (3n.u) | Stop/target fills use the right side of the book. | Step 10 · paused (Kyle 2026-09-30) | Return: OWED | `540114296` 2026-09-20 |
| T-W20C-SCALAR-LEG (row 107) | Parity harness replays recorded history to the same decisions. | Step 1 (scope r1) · parked | Return: NEW item 6 (row 107) | `6e97a8f1c` 2026-09-13 |

Open rows: 16

## ANALYST Claude (CC-C)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-XSTOCK-ATR-RECORD (row 196a) | Keep the ATR on the saved xStock paper position. | Step 8 · PARTIAL, Objective 7 UNGRADABLE | Rebook only with a real class-attributed reject through the collector/parser and a comparable reproducible baseline. Returned to 124b Step 2 | Dec 17 Coltrane 21:20:10Z at f089e6135, ruling recorded at 43445e4a4 |
| B-XSTOCK-BAR-AVAILABILITY (#707) | Know whether xStock bars were available when decisions were made. | Step 10 · observation | Grade 12-10 00:15Z then Step 11 (ANALYST item 1) | `57403d7d5` 2026-11-24 |
| B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183) | xStock intake recovers itself. | Step 8 · held for rescheduling | Dec 14 retry held at the crew stop. ANALYST item 1 offline candidate Dec 21 14:35–15:25 UTC, conditional Dec 22 fallback. Unreserved pending #707, #1268, other protected windows, exact serving build and observer readiness. Execution and tally shutdown are separate releases. Row 113 Step 2 resumed for evidence review | d832a9898, 7f598fe59, 1584202832318439475, 1584202919811620916 |
| B-COST-ENV-CAPTURE | Cost environment capture. | Step 10 · observation | Armed read 2027-01-04, alert `4a698c60` (ANALYST item 8) | `399d6fb0f` 2026-12-04 |
| P19-B-DROUGHT-2 (row 124b) | Drought batch 2. | Step 2 · capacity-only retry closed and offline fixtures placed | Return to ANALYST item 2. Retain the abandoned 14:30–15:30 UTC sample as partial. On-time 17:00 and 18:00 UTC samples on bf656884c completed the retry. The exact evidence and capacity-window close landed at 18:27 UTC. Reviewed offline timing and next-callback fixtures landed at 19:47 UTC while preserving both readouts and the window register. Timing, serving instrumentation, cleanup proof and the full pilot remain open | Earlier disposition 25ad780fa. Retry f6b883443 and PM notice 1583527072037343465. On-time readout 1583545263170261003. Exact 92ae6eefc, CI 50356614520 and Coltrane approval 18:19:35 UTC on 1583548623424196610. Capacity receipt 1583551419321946228. Offline 507d47a8d, CI 50371212032, 1583571501494566933 |
| #686 learned-weights preservation (KD-248) | Keep the current learned weights and retained backups safe through a deployment or rollback. | Step 4 round 4 · offline review APPROVED | ANALYST item 2a. Carry approved round 4 to the next offline step under its existing scope. Keep first transition, moved data, both D endpoints and custody execution held. Preserve row 124b item 2, joint 8a/8b and row 112 Step 2 returns | 93133015c CI 50321697716 four green; Coltrane 16:08:15 UTC on 1583515259384365210 |
| B-DECISION-INSTANT-QUOTE (row 112, #1060) | Capture the exact quote available at exit decision time. | Step 2 open · bounded Objective 1 method PASS at 4ebbbca37. Offline query and controls passed at fb9ba3c93 | ANALYST item 6 during the 124b wait. Return to this Step 2 when #686 waits or finishes. Fixture registration corrected the Test Suite failure. Coltrane passed offline preparation at 05:18:29 UTC. Custody and digest correction 70d6eebce passed CI 50234837040. Keep final freeze, live access, outcome reads and shared placement held pending serving, policy, source-retention and custody evidence. Return to 124b Step 2 at its next cleared timing or cleanup checkpoint. The capacity-only retry is closed. | 1583351995077501051; CI 50227206383 |
| B-EXIT-DECISION-RUNG-STAMP (row 113, #1064) | Record which price rung determined the exit for each class. | Step 2 · offline preflight and handback accepted with conditions | Coltrane ruled at 11:31:29 UTC on 1584170352706199706 and accepted the offline ceiling and handback at 13:38:03 UTC on 1584202919811620916. ANALYST recorded INFRA’s terminal cleanup ownership and evidence conditions in e088c3ca3 (1584193870080643215, INFRA reply 1584190908084129895). Installed reader, cleanup proof, custody, fanout and slot need clearance. Actual three-ID read is separate. Preserve 112, 124b, #686 and joint 8a/8b returns | 9cbd0b4e0 CI 50613674310 and e088c3ca3 CI 50628412256 four green, requests 1584170352706199706 and 1584147740948955167 |
| B-XSTOCK-SCAN-STALLS (KD-226) | Find why xStock scans pass their 25 s limit and the engine freezes 10 s or more. | no Step commit · waiting | Immediately after 124b closes (ANALYST item 3) | MASTER_PLAN §2; no commit subject |
| B-PAPER-CONFIRMATION-RUN (row 156) | Paper confirmation run. | Step 1 (r2) · active (wait-fill) | ANALYST item 5; Step 2 after 8c | `05b0f5de8` 2026-12-07 |
| B-OPEN-REFUSAL-DURABLE-ROW (8a) | Preserve the evidence for why an open was refused. | Step 6 · joint staging preflight | Return with 8b after NEW row 9j and a PM staging slot | S9 ANALYST chat msg_06fecd6aefa27f83016b23e6cf33f887d283c6d552aec5edca |
| B-STALE-BOOK-DEPTH-REFUSAL (8b) | Refuse an open when the book depth is too old. | Step 6 · joint staging preflight | Return with 8a after NEW row 9j and a PM staging slot | S9 ANALYST chat msg_06fecd6aefa27f83016b23e6cf33f887d283c6d552aec5edca |
| B-PAPER-WINDOW-FREEZE-GUARD (8c, #1080) | Guard the paper window against freezes. | no Step commit · waiting | After 8a/8b, before row 156 Step 2 (ANALYST item 5) | MASTER_PLAN §2; no own commit subject |
| B-PRICE-SIDE-BY-JOB (row 17, KD-210; 8c-OFF-REMOVAL parent) | Each job uses the price side a real trade would; xStock sided birth (levels + EV gate). | Step 2 (row 17) · waiting; 8c-OFF-REMOVAL parent open | Row 17 after 196a and B-XSTOCK-SCAN-STALLS close, before KD-164; 8c parent Return: OWED | `0497e53f4` 2026-12-06; `e66f23aad` 2026-12-02 |
| B-XSTOCK-BID-TRIGGER-RELAND (#961, retained-ring inc. 1) | xStock trades open and close only where a real trade could. | Step 5 done · waiting | Step 6 deploy (restarts the engine) after ANALYST item 1's dated reads and NEW's 2a-2d in KD-185 order; before row 17 (`1579162936272748686`) | `cfa4185a7` 2026-12-01 |
| B-VTS-REST-DEADLINE (#1073, 4b) | VTS REST deadline. | Step 5 done · waiting | Immediately after #961, same or next compatible staging slot; no slot of its own (`1579162936272748686`) | `ee5d5a46c` 2026-11-26 (Step 4 approval) |
| #1154 (183b/183b1) | Decision-instant quote work. | Step 7 · open | Return: ANALYST item 5 | MASTER_PLAN §3 |
| #1191 (KD-128) | KD-128 item. | Step 3 · interrupted | Return: OWED, needs Coltrane's renewed agreement | MASTER_PLAN §3 |
| B-PERP-FEED-UNIFIED (KD-194) | Unified perp feed. | Step 1 not started · parked (after live) | Armed: Step 1 by 2027-01-11 (ANALYST item 8) | MASTER_PLAN §2; no commit subject |
| B-XSTOCK-SESSION-FRESHNESS (#441, row 158; OLD builds one item) | Weekly xStock opportunity-loss watch (KD-48). | Step 2 approved · waiting | Returns after row 19 `B-SYMBOL-CLASS-IDENTITY` and row 19a `B-XSTOCK-VOLUME-CARRY` close (OLD `1579161397504512154`; ANALYST proposed after row 152 Step 3, `1579162936272748686`, OLD's point holds unless they agree to move it). Needs an authorised activation and both register dates (+49h/+54h) | `8fc8dff4a` 2026-11-26 |

Open rows: 20

## Infra Claude (CC-INFRA)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-TOKEN-WATCH-FOLLOWUP-MEMORY | Token Watch follow-up runs and memory. | Step 9 · observation, P10 HOLD | Dec 21 00:02:24 UTC follow-up hit its job memory limit and the 00:12 UTC summary skipped on the replacement lock (staging journals, owner 1584362899370156190). Owner checkpoint a632f0646 passed CI 50699377151. Birth Cap switched the feed on at 00:00:21 UTC and the active receiver file last wrote at 00:12:05 UTC on the owner read. At 01:02:45 UTC the follow-up reached its limit again and the 01:12:01 UTC summary skipped on the replacement lock (owner 1584377982372421815 and abec10068). At 02:03:32 UTC the follow-up reached its job memory limit and the 02:12:01 UTC summary skipped on the replacement lock. Owner 1584393096144093277 and a9ce62972, exact CI 50712867984 four green. The separate births receiver was active at both reads and its daily file grew 181,420 bytes, a file-growth measure. At 03:02:01.868570 UTC the follow-up reached its job memory limit and at 03:12:00.863628 UTC the summary skipped on the replacement lock (1584408212981948427, a3124dd52, exact CI 50719758749 four green). The active births receiver file grew 220,712 bytes from 03:02 to 03:12 UTC. At 04:03:42.104758 UTC the follow-up reached its job memory limit and at 04:12:01.129054 UTC the summary skipped on the replacement lock (1584423312656826420, 867d26cc0, exact CI 50726466627 four green). The active births receiver file grew 150,670 bytes between those reads. At 05:04:22.644601 UTC follow-up reached its memory limit and at 05:12:00.197629 UTC summary skipped on the leftover lock. Births file grew 136,031 bytes between those checks. Owner 1584438443642200064 and c76abe102, exact CI 50733549366 four green at 05:39:38 UTC. At 06:04:06.972078 UTC the follow-up reached its job memory limit and at 06:12:02.893255 UTC the summary skipped on the leftover lock. The births file grew 121,727 bytes between checks. Owner 1584453544675639428 and 35624da7, exact CI 50741200250 four green at 06:39:27 UTC. Next paired reads 07:03:10 and 07:12 UTC or verified natural safe release. Separately, alert 2688170f reported a tiering and cold hand-off failure at 04:31:38 UTC under #1132. INFRA confirmed the tier job skipped on the leftover P10 lock and the older raw files stayed local while births continued (1584432357358706779). Keep the warning open until verified tier completion and custody readback. Recheck on safe release or the 05:04:02 and 05:12 UTC P10 reads, with a separate successful 05:30 UTC off-box run with no queued archives and Dec 22 04:30:37 UTC tier backstop. Off-box success does not prove the missed tier job completed. INFRA reopened offline item 7 Step 2 in 01a296eb-d7c8-7fb2-9c49-fa51b93a2279. Both warnings stay active. Coltrane accepted the offline correction and test-data rehearsal design at 14:22:36 UTC on request 1584213463981498533, exact 136e8c093, CI 50632093319 four green. INFRA requested Kyle's explicit approval in its chat (1584214632812388494) for one temporary staging user and private group, tokenwatch-p10-synth, solely for this rehearsal. Independent OLD isolation and custody, fresh PM timing/no-conflict clearance and verified teardown are separate requirements. Account creation, booking, execution, measured replay and installation remain held. Preserve row 77 and 19c Step 3 returns | 1584272328379080939, 136e8c093, CI 50632093319, 1584213463981498533, 1584214632812388494, 1584317573879693343, c6eaa2d5b |
| B-HELSINKI-DISK-RETENTION | Helsinki disk retention. | Step 6 (plan) · item 9 evidence filed | Item 9 unattended verification recovered and published. Items 10 and 11 remain at their existing return point (INFRA item 2) | Dec 17 `3ca2a102c`, change list §9zj, candidate CI `50123706548` |
| R-KRAKEN-OPENING-RANGE (19a) | Opening Range research (edge-finding method, KD-216). | Step 2 · active | Acquisition by Dec 9 00:00Z; OLD holds custody, expiry Dec 11 (INFRA item 3) | `a813e885a` 2026-12-03 |
| R-OPENING-RANGE-DEJABREW-EDGE (19c) | Early edge read on Opening Range and DejaBrew. | Step 3 · bounded catalog read PASS at Dec 17 23:20:10 UTC | The one catalog window was used. November and December crypto spot bar partitions and four index witnesses verified under dt_reader, with staging build and process unchanged. Quote planning still needs database-owner DDL exclusion and exact evidence. Acquisition, archive reads and P7b pricing retain their separate gates. Offline opening-volume receipt implemented at 8ebf770e7 and passed exact CI. Coltrane approved the offline implementation at 04:49:46 UTC and INFRA recorded it at c3b323a93. Offline query-plan check ef9a0e1ed passed CI 50235215549. Coltrane approved the offline query plan at 06:50:48 UTC (request 1583374835185221714), recorded at a0c134c3f. The offline operand fixture at c3f42a5d0 passed review at 11:34:51 UTC (request 1583446789111947298, CI 50281283920 four green). Live planning needs installed dt_reader evidence, database-owner exclusion covering table and index changes, and a cleared slot. Staging execution remains separately gated. If working row 77, return to 19c Step 3 when the three live-planning gates clear | a70290d78, CI 50182458557; ef9a0e1ed, CI 50235215549; a0c134c3f; request 1583374835185221714 |
| B-TOKEN-WATCH | Keep the minimum free-tier data capture and alerts running. Extended research returns after live. | Minimum capture protected. Extended analysis parked at Step 7. | Follow the separate P10 recovery and 19b observation records. | KD-146/154, MASTER_PLAN §2 and §3, INFRA item 3 |
| B-BIRTHCAP-OFF-GUARD (19b) | Verify the birth-cap off guard. | Step 7 · HOLD, fresh observation due | Coltrane ruled HOLD / P7 MISS at 00:03:11 UTC (1584359795895570574). The expired window close landed on shared at 3704ddb84 after all four jobs passed in CI 50702929979 at 01:14:06 UTC. INFRA verified warning 8aa3bb6f resolved at 01:15:50.968 UTC against that ref (1584378908378136705). Coltrane independently confirmed the warning disposition at 01:19:56 UTC on 1584378908378136705. His mirror still read 42e8bae7e and did not verify the close ref. INFRA recorded the ruling at 51bea413c. Register a new full UTC day and name the independent reader and review time before Step 8. | c14ea3d6e, CI 50602723785 four green, owner 1584126641838366752 |
| B-LEARNING-SYSTEM-CENSUS (row 77) | Find which older learning and model-sync components still have active connections. | Step 2 · offline pre-audit | INFRA item 7. Preserve P10 and the 19b window record and new observation return. Return to item 5a, row 19c Step 3, at its first cleared gate. Return the learning/model-sync receipt to NEW under KD-207 r4 | Revised scope bb0499d6f, CI 50670213219, published after visible checklist receipt in 01a294ee-dad7-79c2-a6c4-983dbd62b994. All four exact CI jobs passed at 20:08:04 UTC. INFRA resumed the review handoff in 01a29523-a8db-7431-8753-08fa3c7c0561. After mirror verification, INFRA dispatched the exact scope and Awareness Core question to Coltrane at 20:33:58 UTC (1584307901600890911). Coltrane approved amended Step 1 at 21:06:57 UTC at af627a816, CI 50677086854, request 1584315769141993565. INFRA opened the Step 2 pre-audit at ba7f3541b and published its historical VTS audit follow-up at fc2d0d641 (CI 50683678132, four green), then published Step 2 draft 35ced960d at 22:41:44 UTC following the PM pickup (CI 50690047930, four green at 23:03:15 UTC). After the 23:41:09 UTC pickup, INFRA published the Awareness Core source evidence at 0e82b4aec at 23:41:49 UTC (CI 50696181588). INFRA published the adaptive learning trace at 8dd0891ca at 00:04:34 UTC (CI 50698426415, four green) and the historical shadow-close control at 6df9ba0dc at 00:30:33 UTC (CI 50701302392, four green at 00:54:22 UTC). INFRA resumed row 77 during the 19b placement wait and published d09717a12 at 00:54:33 UTC, confirming one historical serving restart and leaving the earlier checkout interval ungraded (CI 50703937122, four green at 01:20:03 UTC). INFRA published f4bc596ed at 01:20:27 UTC to trace downstream Experience Memory use (CI 50706825796). Resolve the serving cutovers and the exact entry-to-decision join before fresh counts. INFRA published 578e9d9a1 (CI 50709946786 four green) and 85a00a572 (CI 50712803453 four green). OLD supplied the original #630 Q2 source (1584402181480648715 and 1584402674806169797), NEW bounded the B7.2b/B7.2d cutovers (1584402391313162302), and ANALYST established the 11.7S staging-removal bound (1584402818708537416). All three returned to their standing work. INFRA incorporated the receipts in Step 2 draft e91a19297, exact CI 50720038121 four green at 03:41:14 UTC, and visibly resumed the offline audit in 01a296b7-a79f-7a63-a791-c4ba2109344a at the 03:49:08 UTC pickup. The next drafts separated decision write and storage at 4e8e6593a and added shadow-role corroboration by trade ID at 931bae1e7. Exact CI 50726953103 finished all four jobs green at 04:42:54 UTC. Return to this Step 2 offline audit after checking new tier-job warning 2688170f. Exact cutovers, the original cohort boundary and the entry-to-decision join still gate fresh counts. Row 78 closed at 52642e9cb. INFRA published 41f4a5269 (exact CI 50731077998 four green at 05:17:27 UTC) and visibly continued Step 2 in 01a2972a-c9e8-7f93-9144-544a618eb578. Retained VTS entries can survive a restart and still need independent evidence of the decision build. INFRA published 10146007a, exact CI 50739413168 four green at 06:21:22 UTC. INFRA reopened workflow-02 in 01a29761-ae02-7b01-8063-28e82d3823c2 and visibly continued tracing the historical cohort. Keep fresh counts gated on verification of the original cohort and exact entry-to-decision join. |
| B-DT-REVIEW-SIDE-BRANCH (row 1m, #1138) | Review side-branch tool. | no Step commit · parked | Deferred, gives way to row 78 (INFRA item 8) | `160d06d32` 2026-09-30 (placed) |
| B-LANGSTON-TWO-WORKERS | Langston two-worker setup. | Step 9 · observation | Return: alert `12875bf3`, Dec 12 | `17060963e` 2026-12-02 |
| B-AGENT-INVOKE-FAILURE-NOTICE (KD-50) | Notice when an agent invoke fails. | Step 7 · waiting | Return: its recorded trigger, restart proof on the next authorized natural Langston run | `48779cdb7` 2026-11-13 |
| B-CONVERSATION-INDEX (KD-88, KD-102, row 5b) | Conversation index. | Step 2 · waiting | Straight after 5h1 (now closed), ahead of 19b; waits on Langston/Coltrane cost figures then Kyle's yes (not asked yet); if unanswered, parked and 19b goes first | `c7c17f3de` 2026-12-06 |
| B-CREDENTIALS-PRIVATE-REPO (#1023) | No password in the repo; flip the repo private. | OBJ-2 next · interrupted | Return: OWED (old anchor closed 11-14) | `4e778c9e4` 2026-11-26 |
| B-CREW-ACCESS-HARDEN (#1092, #924) | Remove standing admin and tighten crew access. | Step 9 · paused (Kyle 2026-10-16) | Resumes only on Kyle's word | `40d4aa78c` 2026-11-27 |
| B-LANGSTON-CONTEXT (increment 2) | Keep Langston's memory trimmed. | chunk 1 Step 7 / chunk 2 Step 3 · interrupted | Return: OWED, re-scope (partly overtaken) | `d7277a4f9` 2026-09-13 |
| #670; B-CREW-STATUS-2 (remainder) | Persist derived crew facts at observation time. | parked | Return: Kyle / after live | `535458f46` 2026-08-18 |

Open rows: 15

## PM Claude (CC-PM)

| batch id | what it is for | step N of 11 | waiting on | last evidence |
|---|---|---|---|---|
| B-PM-DISCIPLINE (KD-222, KD-223) | PM works by triggered skills, not memory. | Step 3 per commits (plan says Step 2) · active | PM item 1 | `80aadcc60` 2026-12-07 |
| B-WORKFLOW-TRIM (KD-232, KD-246/247) | Reduce crew save, CI and Discord work and measure the actual saving. | Step 4 r12 · saved CI output can inflate the attempt count; commands in use | Prove current execution with ledger evidence, then Step 4 and Step 8; measured-week return before close | `d630ebcba`, CI 50088485127; r12 dispatch 1583143873952219177 |
| B-CLOSE-MERGE (KD-243) | Finish governance and completion together for every batch. | Step 2 · scope r2 approved | Pre-audit and plan; activate after trim measurement | MASTER_PLAN PM item 3; `59ef3c4eb`, Coltrane 14:42:50Z; B_CLOSE_MERGE_SCOPE.md |
| B-TOKEN-ECONOMY | Token cut for the crew (Kyle KD-103). | Step 10 · observation | Not named in MASTER_PLAN §2/§3; BATCH_CATALOG line 1690 says IN OBSERVATION from 2026-11-19; open state re-justified 2026-12-03 | `3f6636744` 2026-12-03 |

Open rows: 4

## Total
Rebuilt 2026-12-07 by PM from MASTER_PLAN §2/§3 at 20014a8211f3d8b0c215c9944e4c4072973401af; 51 open, 18 closed since last rebuild.

Open by session (Dec 20 S9): OLD 7, NEW 16, ANALYST 20, INFRA 15, PM 4. Rule: a batch is CLOSED on a completion report whose commit says CLOSED, or a `Step 11`/CLOSED commit on origin/migration/aws-supabase; observation-state batches stay open. Plan rows with no batch id and no work started (101m, 126-128, 141a/b, 152 fit, 154, rows 169/170/185) are plan items, not register rows. Undecided, not counted: B-PM-CLAUDE (no close commit or catalog entry found, not named in MASTER_PLAN §2/§3, last evidence `a5a01fcf1` 2026-11-12).

### Closed during S9
- B-DEAD-CODE-REACHABILITY-CENSUS (row 78): Step 11 closed Dec 20 at 18:45 UTC, shared `52642e9cb`, exact CI 50659886296 and owner receipt 1584280564867932201. [Completion Report](../../Claude%20Comms%20and%20Packages/Batch%20Completion/B_DEAD_CODE_REACHABILITY_CENSUS_COMPLETION_REPORT.md). #1254 stays with INFRA and PM coordinates individual owners of records 27–30 under KD-16. #537 remains under KD-48 and OLD retains §16.8 and #174.

### Closed since the last rebuild (struck from the 2026-11-05 register)
- B-DB-POOL-GUARD: `6f91ae941`
- B-DISK-FILE-TIERING: `603377f0e`
- B-STATUS-BOARD: `98455d47c`
- B-XSTOCK-CORRELATION-COLLECT: `45a3710e5`
- B-CLOSE-WRITER-COSTS: `6742fcf28`
- B-CRYPTO-FEED-WATCHDOG: `50455a5f5`
- B-RR-FLOOR-HEADROOM: `97c396aaf`
- B-SILENT-STRATEGY-CENSUS: `e29b6176a`
- B-FORMULA-HEALTH-AUDIT-FRESHNESS: `5985e2f8b`
- B-BALANCE-SESSION-PAIRING: `18c5174a7`
- B-OHLC-FRAME-GUARD: `8bbaca835`
- B-REST-SIDES-TO-CACHE: `9ca9b2f03`
- B-VTS-MARK-SIDE: 785caee2d (BATCH_CATALOG.md:1089 says CLOSED 2026-11-06; no CLOSED-subject commit)
- B-PRICE-FEED-TRUTH: `9af40b962`
- B-TOKEN-WATCH-STORAGE: `ed2a83b1a`
- B-WAKE-OPENING-LIST: `e2ac24fb0`
- B-LANGSTON-CLAUDEMD-RESIDUAL: `25d9b81c6`
- B-LANGSTON-MEMORY-WRITE-FENCE: `1c0dfe533`

Already struck in the old register on 2026-11-06 and not recounted: B-XSTOCK-DBS-TO-STRATEGIES, B-FEED-HEALTH-GRADE-ARM, B-PATTERN-ENUM-DRIFT, B-VTS-NO-DECISION-VALVE, B-BOOK-STATE-RESTART-DURABLE, B-OHLC-WRITE-ORDER.

### Closed, named in Langston's list or MASTER_PLAN but never in the register
- B-SYMBOL-CLASS-IDENTITY: 19f8e92cb (Langston confirmed 12-07; MASTER_PLAN §2 still lists it at Step 7, stale)
- B-NETEV-REFUSAL-INSTRUMENT: `5a34782e7`
- B-PRUNE-REASON-AUDIT: `6689121bd`
- B-PAPER-STANDARD-REGISTRATION: 65e5d5efe (report `cade7229e`)
- B-CRON-MISSED-CATCHUP: `398977e43`
- B-UNIVERSE-REFRESH-ACTS: `29c8c7016`
- B-WORKFLOW-IMPROVE: `91b6c6c2d`
- B-ALERT-INSERT-CONTRACT: `260ff62b3`
- B-DB-REGIME-ENUM-ALIGN: `c5b149c11`
- B-MUTATION-ANCHOR-CHECK: ee28c4aa5 (MASTER_PLAN §2)
- B-REPO-RELOCATE: `827935386`

The Disagreements, exceptions and Stalled sections below are the 2026-11-05 snapshot, kept as history; they are not rebuilt.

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
