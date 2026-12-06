# PM slot check — CC-B

- ref: origin/migration/aws-supabase
- ref-sha: b9f02283e5335ef86620e2f145e3ec2f8b17d17f
- origin-head: b9f02283e5335ef86620e2f145e3ec2f8b17d17f
- freshness: FRESH
- owner: CC-B
- item: KD-186 r3 calibration-first plan order (ref 72edc5c123cc6cd8cfe06a6d4246cbf02b3a9cf4): for CC-B, use the A14 wait for the row 125 extract design; when §0a item 4 (plan price basis) becomes actionable it resumes precedence, then item 5 (book trust); item 4's operative price-basis change goes before row 100.
- generated: 2026-12-05T19:58:56.665Z

## 1. Open plan rows (plan order)

- section 4 row 2a0 (line 264) [queued] B-ENGINE-STOP-DURATION-COLUMN (`#1067`) — An engine stop must not crash on a long-running session: it stores elapsed time in a whole-number field that overflows after ~24.8 days — status: QUEUED — FIRST
- section 4 row 2a0i (line 267) [queued] B-WS-STATUS-PAYLOAD-COMPLETE — Every engine-status update sent to the dashboard carries BOTH engines' on/off state (or the dashboard merges updates instead of replacing them), so a paper upd… — status: QUEUED
- section 4 row 2a0j (line 268) [queued] B-SYSTEM-CONTEXT-ROW-INVARIANT — The engine on/off record for each mode must exist before it is written: today a missing record makes the write silently do nothing, so a start or stop is lost … — status: QUEUED
- section 4 row 3a2 (line 272) [queued] B-WS-RECONNECT-BACKOFF-RESET (`#1209`) — The Kraken WebSocket's heartbeat-timeout backoff never resets, so after about six lifetime reconnects it always waits the full 60 s cap — status: QUEUED
- section 4 row 2a0e (line 275) [queued] B-CLUSTER-LAYER-REACHABILITY — Find out whether the old multi-server coordination services (node registry, task router, rebalancer, per-server circuit breaker, learning/model sync) can run a… — status: QUEUED
- section 4 row 2a0f (line 276) [queued] R-XSTOCK-PATTERN-TYPE (review) — Review: xStock trades never record which candle pattern they traded on (every crypto pattern-strategy trade does) — decide whether that is by design or a gap, … — status: QUEUED
- section 4 row 2a1 (line 277) [queued] B-ADX-TRUE-RANGE-SHARED — The regime's trend-strength reading (ADX) uses the same shared true range as the ATR — status: QUEUED
- section 4 row 2a1a (line 278) [queued] B-RISK-INDEX-ORPHAN-REMOVAL — Remove the orphaned risk-index module (zero importers; a dead duplicate of the live correlation/concentration code) and the docs that still call it active — status: QUEUED
- section 4 row 2a2 (line 279) [queued] B-VOLATILITY-CACHE-RETIRE — Retire the dead volatility cache and its 0.015 fallback (B-REGIME-INPUTS-LIVE's OBJ-4, rule 18) — status: QUEUED
- section 4 row 2b (line 280) [parked] B-CROWDING-CRITERION-OBJECT (`#1095`, widened) — Paper trade turnover becomes a governed quantity: nothing bounds one strategy's share of what opens or of the money-hours it holds, and nothing governs trades … — status: HELD — Kyle 2026-10-05 objects to speed-based limits; scope re-decided after th…
- section 4 row 3c (line 283) [queued] B-DISPLAY-TRIGGER-PRICE (`#1152`) — Show the price that decides the trade: the Open Trades price, distance to stop/target and unrealized P&L read the exit trigger's price (the bid for crypto), an… — status: QUEUED
- section 4 row 9i (line 305) [queued] B-EXPOSURE-CLASS-ALLOCATION (`#1135`) — Give xStock a real share of the paper pot, if Kyle's one shared pot still starves it after the sizing change — status: QUEUED — opens after deploy B
- section 4 row 9j (line 306) [in_progress] B-RTB-PROMOTION-RETRY-STORM (`#1136`) — Stop a guardrail-refused promotion from re-minting every cycle, or count it once — status: IN FLIGHT — Step 3 (KD-185, Kyle 2026-12-03: build, code review and CI now; sta…
- section 4 row 39a (line 349) [queued] B-CRYPTO-BIRTH-FEED (`#1060` am. 4; the Kyle scope call rid… — Crypto signal birth reads a stale quote — status: QUEUED
- section 4 row 46 (line 355) [queued] #972 — batch named at Step 1 — #972 — status: QUEUED
- section 4 row 47 (line 356) [queued] #566 — batch named at Step 1 — #566 — status: QUEUED
- section 4 row 49 (line 363) [queued] #233 — batch named at Step 1 — #233 — status: QUEUED
- section 4 row 50 (line 364) [queued] #199 — batch named at Step 1 — #199 — status: QUEUED
- section 4 row 51 (line 365) [in_progress] plan row 3m-ENUM · hotfix `B-PATTERN-ENUM-DRIFT` — volatility_edge's pattern path is silently dead — status: hotfix `B-PATTERN-ENUM-DRIFT` ✅ DEPLOYED with deploy B (2026-10-06) and ✅ CLOSE…
- section 4 row 51c (line 368) [queued] B-DUP-ROUTE-SHADOW (`#1150`) — The same API path is registered more than once, so the later handlers are dead (one returns hardcoded "all fine" health values) — status: QUEUED
- section 4 row 52a (line 370) [queued] B-NULL-REASON-LOCAL (`#1178`) — The "why no signal" reason the crypto VTS records can belong to another evaluation: one shared value, and the VTS reads it across an `await` — correct the thre… — status: QUEUED
- section 4 row 52b (line 371) [queued] B-XSTOCK-EQUITY-BAR-DETECTION — dhma and abcd_long detect on 15-minute xStock bars: a detection test before either can be a candidate to switch on (Kyle 2026-09-30) — status: QUEUED
- section 4 row 52c (line 372) [queued] B-STRATEGY-NAME-ALIAS — One strategy, two spellings: the SSOT already maps `range_trading` → `range_trade` (`normalizeStrategy`), but the deletion log still says it does not (`DELETED… — status: QUEUED
- section 4 row 54 (line 374) [queued] #574 — batch named at Step 1 — #574 — status: QUEUED
- section 4 row 55 (line 375) [in_progress] B-RTB-REFRESH-CONSOLIDATE — B-RTB-REFRESH-CONSOLIDATE — status: OBJ-1 done; `#535` and OBJ-2b-6 (`#532`) open
- section 4 row 56 (line 376) [queued] #570 — batch named at Step 1 — #570 — status: QUEUED
- section 4 row 57 (line 377) [queued] #699 — batch named at Step 1 — #699 — status: QUEUED
- section 4 row 59 (line 379) [in_progress] B-ENTRY-LEVEL-RECHECK — B-ENTRY-LEVEL-RECHECK — status: increment 1 `B-ENTRY-DISTANCE-GUARD` ✅ CLOSED 2026-10-12 — deployed `a52f16a52`…
- section 4 row 59g3 (line 387) [parked] B-DUP-HEALTH-ROUTE-SHADOW (`#1212`) — The server's health check address is registered three times, so only the first answers and the other two — including the only one that requires a login — never… — status: ⏸ PARKED 2026-10-19 (Kyle: no batch off the agreed list) — cleanup phase
- section 4 row 59g4 (line 388) [in_progress] B-DB-REACHABILITY-ALERT (`#1217`) — Nothing raises an alert when the database stops answering: the health monitor checks it on a timer but pages no one, and the database monitor only checks its s… — status: IN FLIGHT — Step 2 (scope r2 approved by Langston 2026-12-04, msg 1578333255726…
- section 4 row 59g4a (line 389) [in_progress] B-DB-UNREACHABLE-POSTURE (`#1260`) — When the database stops answering, the engine stops watching open paper positions, keeps opening on settings of any age, and a restart during the outage shuts … — status: IN FLIGHT — Step 1: Kyle decided the posture 2026-12-05 (KD-196, `DECISIONS.md`…
- section 4 row 59g5 (line 390) [parked] B-CRON-SUBGRACE-CADENCE (`#1218`) — The cron verifier can never judge the two jobs that run every five minutes (they always sit inside its ten-minute grace, so a stopped one is never flagged), an… — status: ⏸ PARKED 2026-10-19 (Kyle: no batch off the agreed list) — cleanup phase unless…
- section 4 row 59b (line 392) [queued] B-MAKER-CANCEL-ON-STOP (`#1184`) — Decide whether a resting entry order is cancelled when the market passes through its stop before it fills — ⚠️ rider from row 59a: moving crypto to `maker_pref… — status: QUEUED
- section 4 row 59c (line 393) [queued] B-ENTRY-BAND-SHADOW (`#1186`) — Log, at every taker open, how far the fill landed from the plan against the market's own noise (spread and ATR) — the check that could later move before the or… — status: QUEUED
- section 4 row 59d (line 394) [queued] B-NO-TARGET-FAIL-CLOSED (`#1187`) — A signal with no target is given a made-up 2 % target at three places; make all three refuse it instead — status: QUEUED
- section 4 row 80 (line 413) [queued] B-SQE-DEADCODE-PURGE — B-SQE-DEADCODE-PURGE — status: QUEUED
- section 4 row 80a (line 414) [queued] B-NORMALIZER-RETIRE (`#371`, `#373`, `#374` OBJ-C, `#376`) — Retire the signal-target normalizer — status: QUEUED
- section 4 row 97a (line 435) [queued] B-PAPER-LEGACY-TABLE-REWIRE (`#573`) — Paper screens read the retired paper_trades table — status: QUEUED — its pre-sprint home (the §0a "main Dashboard 0-trades read") was WITHD…
- section 4 row 99 (line 437) [queued] B-EPOCH-PARITY-FENCE — B-EPOCH-PARITY-FENCE — status: QUEUED
- section 4 row 100 (line 439) [queued] plan row 9 — The learning-record restart — status: QUEUED
- section 4 row 103 (line 447) [queued] B-OUTCOME-CORPUS-CAPTURE — B-OUTCOME-CORPUS-CAPTURE — status: QUEUED
- section 4 row 104 (line 448) [queued] B-EXCURSION-RECORD — B-EXCURSION-RECORD — status: QUEUED
- section 4 row 106 (line 450) [queued] B-PAPER-LANE-PROVENANCE — B-PAPER-LANE-PROVENANCE — status: QUEUED
- section 4 row 107 (line 451) [queued] T-W20C-SCALAR-LEG — T-W20C-SCALAR-LEG — status: QUEUED
- section 4 row 107a (line 452) [queued] B-FEE-BASIS-STAMP (`#1097`) — Record which fee each xStock maker/taker decision used — status: QUEUED
- section 4 row 108 (line 453) [queued] #515 — batch named at Step 1 — #515 — status: QUEUED
- section 4 row 109 (line 454) [queued] #631 — batch named at Step 1 — #631 — status: QUEUED
- section 4 row 110 (line 455) [queued] #504 — batch named at Step 1 — #504 — status: QUEUED
- section 4 row 114 (line 459) [queued] B-TRADE-RECORD-JOINABILITY — B-TRADE-RECORD-JOINABILITY — status: QUEUED
- section 4 row 115 (line 460) [queued] B-VPNL-WRITER-BOUND — B-VPNL-WRITER-BOUND — status: QUEUED
- section 4 row 116 (line 461) [queued] #658 — batch named at Step 1 — #658 — status: QUEUED
- section 4 row 117 (line 462) [queued] #220 — batch named at Step 1 — #220 — status: QUEUED
- section 4 row 119 (line 464) [queued] B-ARCHIVE-WRITER-LIFECYCLE — B-ARCHIVE-WRITER-LIFECYCLE — status: QUEUED
- section 4 row 120 (line 466) [queued] B-ARCHIVE-FLUSH-DRAIN-ORDER (`#1078`) — B-ARCHIVE-FLUSH-DRAIN-ORDER — status: QUEUED
- section 4 row 121 (line 467) [queued] B-ROLLBACK-EPOCH-FORWARD — B-ROLLBACK-EPOCH-FORWARD — status: QUEUED
- section 4 row 122 (line 468) [queued] #590 — batch named at Step 1 — #590 — status: QUEUED
- section 4 row 123 (line 469) [queued] B-PROVENANCE-LOSS-CENSUS — B-PROVENANCE-LOSS-CENSUS — status: QUEUED
- section 4 row 124 (line 470) [queued] #231 — batch named at Step 1 — #231 — status: QUEUED
- section 4 row 125 (line 479) [queued] — batch named at Step 1 — Accumulation gate between the clean learning-record restart and tuning — status: QUEUED
- section 4 row 129 (line 483) [queued] roadmap 25-17 — batch named at Step 1 — 25-17 TARGET-GEOMETRY CALIBRATION — ALL 19 CANONICAL STRATEGIES, B — status: QUEUED
- section 4 row 130 (line 484) [queued] roadmap 25-17b — batch named at Step 1 — 25-17b CRYPTO reach_atr_max DECISION — the reachability-ceiling que — status: QUEUED
- section 4 row 131 (line 485) [queued] roadmap 25-20 — batch named at Step 1 — 25-20 Per-strategy × per-class minRR (reward-vs-risk floor) RECALI — status: QUEUED
- section 4 row 132 (line 486) [queued] B-TARGET-MULTIPLE-VS-HORIZON — B-TARGET-MULTIPLE-VS-HORIZON — status: QUEUED
- section 4 row 133 (line 487) [queued] roadmap 25-26 — batch named at Step 1 — 25-26 Trade HOLD-TIME / timeframe study — do slower (multi-day) tr — status: QUEUED
- section 4 row 133a (line 488) [queued] B-BLUECHIP-TRADEABILITY (`#1149`) — Why the large coins (BTC, ETH, SOL …) almost never pass the profit check, though they move plenty — status: QUEUED
- section 4 row 134 (line 489) [queued] B-EXIT-MAKER-VS-TAKER-REVIEW — B-EXIT-MAKER-VS-TAKER-REVIEW — status: QUEUED
- section 4 row 134a (line 490) [queued] #1124 — batch named at Step 1 — Should shadow-trade outcomes carry trading costs? Today the shadow sink's net profit is gross — and (item added 2026-10-17, row 59g §13) its `promoted_trade_id… — status: QUEUED
- section 4 row 135 (line 491) [queued] #221 — batch named at Step 1 — #221 — status: QUEUED
- section 4 row 136 (line 494) [queued] #149 — batch named at Step 1 — #149 — status: QUEUED
- section 4 row 137 (line 495) [queued] B-FAMILY-POOL-REACHABILITY — B-FAMILY-POOL-REACHABILITY — status: QUEUED
- section 4 row 138 (line 496) [queued] B-IDEAL-POOL-STARVATION — B-IDEAL-POOL-STARVATION — status: QUEUED
- section 4 row 139 (line 498) [queued] #648 — batch named at Step 1 — #648 — status: QUEUED
- section 4 row 140 (line 499) [queued] #201 — batch named at Step 1 — #201 — status: QUEUED
- section 4 row 141 (line 500) [queued] #529 — batch named at Step 1 — #529 — status: QUEUED
- section 4 row 164a (line 545) [queued] B-ROLLBACK-LEDGER-CLEAR (`#1129`) — Every rollback file clears its own migration-ledger row — status: QUEUED
- section 4 row 166b (line 554) [queued] B-XSTOCK-WEEKEND-POSTURE (`#531`, folding `#583`(a)) — xStock weekend posture: stop opening new positions before a scheduled closure — status: QUEUED — evidence leg due after 2026-11-13 close (KD-74)
- section 4 row 166b1 (line 555) [queued] B-XSTOCK-HOLIDAY-CALENDAR (`#392`, KD-122) — xStock holiday calendar: use the weekend shutdown and reopening procedure for confirmed market closures in VTS, paper and live — status: QUEUED — Wave B2, after 166b
- section 4 row 172 (line 561) [in_progress] B-TEC-PRIME-BOOT-RACE (`#1053`) — B-TEC-PRIME-BOOT-RACE — status: IN FLIGHT — Step 1 (KD-185, Kyle 2026-12-03: Step 1 as room allows; no deploy b…
- section 5 (line 614) B-FEED-MISMATCH-FIX — closes: 300 taker closes or 2026-10-10 (paused for the sprint start, Kyle 2026-09-30)
- section 5 (line 615) B-XSTOCK-FEE-CONTRACT — closes: 2026-10-02T20:09:47Z, not extended (Langston 2026-09-29)

## 2. Pre-sprint rows

- stage 0 — reset safety order 2 (line 26) B-ENGINE-STOP-DURATION-COLUMN (row 173 is an alias) — plan row 2a0 — status: row — waiting on: nothing
- stage CC-B list order 2 (line 33) B-ENTRY-GATE — status: ⏳ STEP 10 COMPLETE — all three incremen… — waiting on: Increment A: worse-side 25% window live; cheaper-side 40% f…
- stage CC-B list order 2a (line 34) B-RTB-PROMOTION-RETRY-STORM, re-scoped to carry the KD-84 pool fix: check free slots AND … — plan row 9j — status: row — waiting on: B-ENTRY-GATE (deploy only)
- stage CC-B list order 2b (line 35) B-TEC-PRIME-BOOT-RACE (folds CC-C's `3n.c` boot half) — plan row 172 — status: row — waiting on: 2a
- stage CC-B list order 2c (line 36) B-DB-REACHABILITY-ALERT: page someone when the database stops answering (un-parked as fil… — plan row 59g4 — status: row — waiting on: 2b
- stage CC-B list order 2d (line 37) B-DB-UNREACHABLE-POSTURE: what the engine may do on settings and positions it cannot chec… — plan row 59g4a — status: row — waiting on: 2c
- stage CC-B list order 3 (line 38) B-PRICE-FEED-COVERAGE — status: IN FLIGHT — increment 0 at Step 10 (gov… — waiting on: review — Coltrane's fresh read of the Step-2 Part 1
- stage CC-B gap work order 3c1 (line 42) B-ALERT-QUEUE-INTEGRITY — watchdog write safeguard only (phase 19 row 2.4b item i) — status: QUEUED — approved to start in available… — waiting on: Scope, independent review and verification of the watchdog …
- stage CC-B gap work order 3c2 (line 43) B-PAPER-EXIT-EPISODE-NOTIFY — one Discord notice for a paper xStock episode; retain each … — status: Step 2 approved at `167e37cef`; Step 3 … — waiting on: #647(i), row 3c1
- stage CC-B list order 4 (line 44) B-PLAN-PRICE-BASIS — status: QUEUED (absorbs B-STRATEGY-INPUT-FIXES) — waiting on: nothing
- stage CC-B list order 5 (line 45) B-BOOK-TRUST-FLEET-GUARD — status: QUEUED — waiting on: nothing
- stage 2 — exit, in order order 8 (line 61) B-DISPLAY-TRIGGER-PRICE — plan row 3c — status: row — waiting on: nothing
- stage 5 — the reset, both halves order 1 (line 71) PAPER-RESET-3000 at $820 and a new dashboard epoch — status: QUEUED — waiting on: Kyle (it runs only by his deliberate decision)
- stage 5 — the reset, both halves order 2 (line 72) the learning-record restart (plan row 9 in the pre-sprint plan) — plan row 100 — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-B) order 2 (line 79) B-FEED-MISMATCH-FIX — status: PARKED by Kyle 2026-09-30 (its window e… — waiting on: CC-B
- stage 0 — clear the plates (CC-B) order 5 (line 82) T-W20C-SCALAR-LEG — plan row 107 — status: row — waiting on: nothing

## 3. Task list

task-list: UNPARSEABLE (| batch | step | waiting on |)

First table, verbatim:

| batch | step | waiting on |
|---|---|---|
| **`B-PRICE-FEED-COVERAGE` OBJ-5** (`#1222`) | **STEP 7 of 11 IN PROGRESS** — full session: all five observed crypto reconnects had a terminal restore attempt. Coltrane withdrew the xStock callback rate as a crypto loss comparator. | Controlled nonempty crypto RTB set conservation across a reconnect, and a pre-agreed paper close confirming retained RTB ownership and subscription. |
| **`B-ALERT-INSERT-CONTRACT`** (pre-sprint item 3a, `#1255`) | **✅ CLOSED 2026-11-22 at Step 11** — Langston confirmed Step 11 2026-11-22 (Discord `1574044299778195468`); report `Batch Completion/B_ALERT_INSERT_CONTRACT_COMPLETION_REPORT.md` | R-1 → Kyle **KD-116** (2026-11-22): carried as `B-ALERT-ORPHAN-ROWS`, row below |
| **`B-AI-BRIEF-OFF`** (list 3b, `#1264`, KD-111/KD-127) | **✅ CLOSED 2026-11-27 at Step 11**, Coltrane exact `11bca11f9`. Timed observation closed at `ad3ef150b`. | Keep scheduling off. #1264 code removal stays after live. |
| **`B-ALERT-ORPHAN-ROWS`** (list 3c, KD-116/KD-126, `#1255` R-1) | **✅ CLOSED 2026-11-27 at Step 11**, Coltrane exact `11bca11f9`. Database and UI confirmed. Historical C-2 remains independently unproved under KD-126. | Retain the rollback. #1267 stays after live. |
| **#647(i) — Alert Queue Integrity watchdog safeguard (KD-123)** | **STEP 5 of 11 DONE · NEXT STEP: 6 of 11**. Coltrane approved `70290ae75`, which landed at `cdf3356af`. Reviewed [cutover and rollback checklist](../Claude%20Comms%20and%20Packages/Change%20Lists/B_ALERT_QUEUE_INTEGRITY_STEP4_CHANGE_LIST.md#step-6-preparation--p5-cutover-and-rollback-checklist) `ae0b59e1c` is on shared and passed all four CI jobs (`46159195622`). | Step 6 awaits exact cleared staging and rollback targets, a compatible #1191 dispatcher or cleared restoration, a protected slot, and a fresh P5 writer drain for cutover and rollback. Include the OBJ-5 retention notifier if enabled. #994 Step 3 follows verification. Other 2.4b items remain after live. |
| **`B-RTB-PROMOTION-RETRY-STORM`** (list 2a, `#1136`, KD-84 pool fix) | **STEP 3 of 11 IN PROGRESS** (KD-185) — Step 2 Langston r2 PROCEED, PARK design, R3 baseline `563c68db5` | Staging deploy waits for B-ENTRY-GATE to close (KD-87). |
| **`B-PAPER-EXIT-EPISODE-NOTIFY` (#994)** | Step 2 approved at `167e37cef` | Step 3 after #647(i) verification. |
| **`B-B75-SCRIPT-TEST-HARNESS`** (stage 3, `#1208`) | **✅ CLOSED 2026-11-11 at Step 11** — all 7/7 objectives green; Coltrane confirmed exact completion ref `86d0c8377995532de6e986915eb36ceabea377cf` | separate `#169` stays open |
| **`B-ENTRY-GATE`** (pre-sprint item 2, `#1224`) | **STEP 11 of 11 IN PROGRESS** — increment-C PROCEED at `65c5926e8`, 263/263 affected tests and all 10 live settings exact; progress report `Batch Completion/B_ENTRY_GATE_PROGRESS_REPORT.md` | Historical P6 and P8 remain unproved. Increment D is placed under this item for prospective evidence; Step 5 complete. KD-125 authorizes the prospective P6/P8 evidence for sign-off. Keep the historical gaps and staging gates. P7 stays OPEN on #1224. Dec 1 read UNSCORED (`fe11dd42a`). **KD-144 (2026-12-01): amend r6 `31ac48b14` approved** — binding key table before Dec 8 21:00Z (`a4d958c9`), Dec 8 is the third old-text read (`f054bf64`), first r6 read Dec 8 21:00Z → Dec 15 08:00Z (`7170a7d9`). KD-145: Ask B is after live (below). |
| **`B-CRYPTO-FEED-WATCHDOG`** (row 33a, `#1232`) | **✅ CLOSED 2026-11-07 at Step 11, Langston confirmed** — deployed `b8685a453` 2026-11-04; Step 9 (objective 4's display half) `c0fe598a0` deployed 2026-11-07 13:35Z, Step 8 PROCEED 13:55Z; report `Batch Completion/B_CRYPTO_FEED_WATCHDOG_COMPLETION_REPORT.md` | Langston's Step-11 confirm. Carried on `#1232`: leg 3, the acting half and the silent panel arms never fired live (successor: the first real half-open connection); the recorder-arm carrier gap, the 6 h witness ceiling and objective 6's STATUS line (proposals for Kyle's list, not placed) |
| **`B-ENGINE-STOP-DURATION-COLUMN`** (row 2a0, `#1067`) | **deployed 2026-10-07 — STEP 7** | the engine stop, run as the pre-sprint reset's first act (Langston ruled; five conditions in `Change Lists/RELEASE_DEPLOY_2026-10-07_PLAN.md`) |
| **`B-RTB-ADMISSION-TIEBREAK-LIVE`** (row 59f) | ✅ **CLOSED 2026-10-17 (Langston confirmed Step 11, ~08:47Z)** | carried: `#1204` row 59g, `#378`; the legacy tail drains |
| **`B-RTB-QUEUED-STATUS-SWEEP`** (row 59g, `#1204`) | ✅ **CLOSED 2026-10-17 (Langston confirmed Step 11, ~15:30Z)** | carried: `#1124` row 134a, `#1006` |
| **`B-ORCHESTRATOR-ROUTES-REMOVAL`** (row 59g1, `#1210`) | ✅ **CLOSED 2026-10-17 (Langston confirmed Step 11)** | carried: `#1212` row 59g3, `#1214` row 59g1a, `#1213` row 59g1b (CC-C) |
| **`B-FORMULA-HEALTH-AUDIT-FRESHNESS`** (row 59g1a, `#1214`) | ✅ **CLOSED 2026-11-10** — Coltrane confirmed Step 11 at `6b43579c3`; deployed `ee0a3b0e4`; report `Batch Completion/B_FORMULA_HEALTH_AUDIT_FRESHNESS_COMPLETION_REPORT.md` | Historical UI/restart leg remains unread, not a pass; no deferred batch |
| **`B-CRON-VERIFIER-QUERY-FAIL`** (row 59g2, `#1211`) | ✅ CLOSED 2026-10-18 (Langston confirmed Step 11, ~06:05Z) | carried: forward read on `#1211`, `#1217` row 59g4, `#1218` row 59g5 |
| **`B-RR-FLOOR-HEADROOM`** (row 59a) | **✅ CLOSED 2026-11-07 Langston confirmed Steps 10-11, 2026-11-07** — FAIL (b) / INSUFFICIENT (a): the fill-time RR check stays in shadow; report `Batch Completion/B_RR_FLOOR_HEADROOM_COMPLETION_REPORT.md` | Langston's Step-11 confirm, then resolve whichever of alerts `07df291f` / `20bba77f` is still open (and any open-max-age nag, `#1074`). Carried: the floor question on `#372` (row 131) with the 1.54 % figure; crypto's own read starts if row 59b moves crypto to `maker_preferred`; Step 7's archive → log arm reconciliation NOT RUN (for Langston's ruling) |
| **`B-FEED-HEALTH-GRADE-ARM`** (row 3a) | **✅ CLOSED 2026-11-06** (Langston confirmed Step 11) | leg 3 carried in row 33a `#1232`; reconnect thresholds in row 3a2 |
| **`B-VENUE-QUIET-ALERTING`** (row 3a1) | ✅ **CLOSED 2026-10-17 (Langston confirmed Step 11, ~05:45Z)**; F1 deployed `7600476c5` | carried: the genuine-`firstJoin` read on alert `5b71b7ab` (2026-10-18 02:00Z, pre-registered); criterion 4 (duration page) unproven |
| hotfix **`B-PATTERN-ENUM-DRIFT`** (row 51, `#1063`) | **✅ CLOSED 2026-11-06** (Langston confirmed the close 2026-11-06 (Discord `1568207436995760219`)) — first ABCD-labelled `volatility_edge` paper open 2026-10-12T11:47:28Z | row 51's remainder stays queued (raw-vs-canonical labels, `'UNKNOWN'` fallback, TRI_STAR calibration watch) |
| **`B-FEED-MISMATCH-FIX`** (row `3n.u`) | **STEP 10 of 11 — observation window · ⏸ PAUSED for the sprint start (Kyle 2026-09-30)** | the data: 300 taker closes or 2026-10-10T00:02:43Z, whichever first. How it is read (per side of each boundary, the short-n rule, the reset excluded) is fixed in amendment 4a (`0c8918c5d`), Langston-confirmed. Then the progress report converts to the completion report. |
| **`T-W20C-SCALAR-LEG`** (sprint row 107) | **scope r1 drafted 2026-09-13 (`6e97a8f1c`), never ruled** | its turn in the sprint, after row 106 `B-PAPER-LANE-PROVENANCE` |

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-200 (2026-12-05) [LAST 48 H] status RELAYED 12-05 - ACK owed NEW,… [also: Langston] — **A pre-audit that did not re-read the System Manual or read the System Impact Map for each affected component has not followed the audit skill. It is not 'mostly followed' unless the skill names an …
- KD-198 (2026-12-05) [LAST 48 H] status RELAYED 12-05 - ACK owed NEW,… [also: Langston, Coltrane] — **Kyle's answers to NEW's two #1260 questions (B-DB-UNREACHABLE-POSTURE, Discord 1578825369958481922). (1) X1b, the small open-position file kept for a database outage: approved as recommended (outag…
- KD-196 (2026-12-05) [LAST 48 H] status DECIDED - relayed 15787541201… [also: Langston, Coltrane] — **Database outage: Kyle approves the KD-195 settled answer (E1, X1 with X1b priced at Step 2, L1, R1) and sets the exit rule himself: while the database cannot be reached, a stop is a stop and the or…
- KD-195 (2026-12-04) [LAST 48 H] status ACKED 12-04 (NEW, Coltrane, L… [also: Langston, Coltrane] — **Database-outage response: the crew models it on what the system already does when price feeds stop, data goes stale or the system restarts. Detect it as fast as possible, never trade into it, and d…
- KD-190 (2026-12-04) [LAST 48 H] status ACKED (every named session an… [also: Langston, Coltrane] — **Our Kraken fee tiers come from the account fee documents Kyle captured and the crew filed as a governed record: `1-system-manual/external-references/KRAKEN_FEE_SCHEDULE_REFERENCE.md` with the PDFs …
- KD-185 (2026-12-03) [LAST 48 H] status ACKED (NEW 00:02:32Z) — **New Claude uses the B-ENTRY-GATE Step 11 wait (its binding read runs after Dec 7 21:00Z) on his agreed list instead of waiting (Kyle directed; amends KD-87's start, not its staging order).** Now: l…
- KD-149 (2026-12-02) status ACKED (NEW 2026-12-02 17:24Z,… — **B-ENTRY-GATE's timed collection (the P7 binding key table: xStock price-change counts per US session-hour, Dec 1, 2, 3, 4 and 7, read after Dec 7 21:00Z) gets a once-a-day health check so it cannot…
- KD-145 (2026-12-01) status ACKED (NEW 20:08:25Z, task li… — **B-ENTRY-GATE Ask B goes on the after-live list as B-XSTOCK-REFUSAL-REASON-RECORD, owner NEW Claude:** record, per xStock symbol, the reason the overnight price check refused a price (computed today…
- KD-144 (2026-12-01) status ACKED — **B-ENTRY-GATE P7: amend r6 approved.** The xStock overnight price-age check is graded on every xStock with at least 20 overnight passes, split busy/thin by the frozen daytime key (changes in last pr…
- KD-140 (2026-12-01) status DECIDED — **Return to Claude. Keep Coltrane available by name as a second reviewer.** The on-duty PM checks progress and all four approved plans hourly, keeps the task lists and register current, sends owners …
- KD-138 (2026-11-30) status DECIDED — publication and rol… — **Use the DawnTrader Study Framework as the canonical first reference for studies and planned evaluations of systems, strategies and methods.** Register the test and decision rules before results, pr…
- KD-127 (2026-11-27) status DECIDED — Accept the bounded historical effect of disabling the legacy Daily AI Brief on the displayed Autonomy Confidence badge (up to 0.8 displayed points in replay). Keep the legacy schedule off and complet…
- KD-126 (2026-11-27) status DECIDED — Accept the single Alert Orphan Rows C-2 evidence exception. Proceed to closeout with the historical pre-deploy ordered rollback comparison recorded as reported but independently unproved because the …
- KD-125 (2026-11-27) status DECIDED — Use approved prospective Entry Gate D evidence for the two remaining B-ENTRY-GATE closeout criteria P6/P8. P6 measures the whole queue by asset class and mode over fixed eligible cycles including emp…
- KD-123 (2026-11-27) status DECIDED — Bring forward **only #647(i)**, the watchdog alert write safeguard, as NEW's approved gap work immediately ahead of #994 Paper Exit Episode Notify Step 3. Protect open trades, faulty closes, calibrat…
- KD-122 (2026-11-26) status IN PLAN — **Queue `B-XSTOCK-HOLIDAY-CALENDAR` (#392) in sprint Wave B2, row 166b1, immediately after Weekend Posture row 166b. NEW owns the cross-mode change, with ANALYST for VTS verification, OLD for Live Mo…
- KD-120 (2026-11-25) status ACKED — OLD recorded release — **Release OLD's inherited B-UNIVERSE-REFRESH-ACTS Step 6 staging hold if its originating condition has cleared.** The Nov 8 database-migration sequencing restriction must be traced and checked agains…
- KD-117 (2026-11-22) status DECIDED — **RUNNING_ISSUES #1267 user-link census goes AFTER LIVE, owner NEW Claude (CC-B), on the after-live list (PRE_LIVE_SPRINT.md) with the legacy user-ID cleanup (CLAUDE.md rule 18 theme).** The code dec…
- KD-116 (2026-11-22) status DECIDED — **Remove the 12 orphaned operator-alert rows on staging that point at deleted users (B-ALERT-INSERT-CONTRACT completion report R-1; NEW Discord 1574043229207265302), owner NEW Claude (CC-B), as gap w…
- KD-113 (2026-11-22) status DECIDED — **KD-75 restated and made always-loaded: a pause is not a stop.** During any wait (observation window, xStock trading, reviewer, timed read) the owner arms what the wait needs, moves to its next agre…
- KD-111 (2026-11-22) status DECIDED — **`B-AI-BRIEF-OFF`, owner NEW Claude (CC-B list 3b): switch off the legacy daily AI brief now, proving nothing current depends on it and it raises no alerts; worked as gap work (position A) while B-E…
- KD-106 (2026-11-20) status DECIDED — **Weekly Claude usage rule (replaces KD-99's 90% line): at 85% weekly, PM tells every session to finish what it is working on and reach a clean stop (pm-usage-stop); everyone is stopped by 90% (endin…
- KD-99 (2026-11-16) status REPLACED by KD-106 — **This week's Claude usage stop line is 90% (raised from 85%).** Sessions keep working, reach a safe stopping point as 90% nears, then everything that bills Claude stops (pm-usage-stop) while Kyle de…
- KD-98 (2026-11-16) status DECIDED — **Amends KD-92: a session may verify any KD row against Kyle's own words in the PM Claude transcript (path in the row) and act on it without asking him again.** The safety-rule exceptions stay (creat…
- KD-94 (2026-11-16) status DECIDED — **Two items go on NEW Claude's list before live, after B-ENTRY-GATE's xStock week read (11-20) and list items 2a/2b: (1) row 59g4 `B-DB-REACHABILITY-ALERT` (#1217) un-parked as filed, page when the d…
- KD-92 (2026-11-16) status DECIDED — **Kyle's decisions given to PM Claude bind the crew: a session acts on a KD row in this ledger (Kyle's verbatim, time, chat) without asking Kyle again in its own chat.** Stated limit: the Claude safe…
- KD-87 (2026-11-16) status DECIDED — **The KD-84 ready-to-buy pool fix folds into row 9j `B-RTB-PROMOTION-RETRY-STORM` (#1136)**, re-scoped at its Step 1 with Kyle's design intent (check free slots AND money at promotion; never consume …
- KD-86 (2026-11-16) status DECIDED — **The Guardrail Max slot count is recalculated from money held**: the $820 anchor plus closed-trade profit and loss, without open-trade swings (~$567 on 11-15), the same figure sizing and the money c…
- KD-84 (2026-11-15) status DECIDED — **NEW Claude investigates the ready-to-buy pool collapse now** (weekday median 30-145 signals Oct 12-Nov 6, 1-2 from Nov 9; before B-ENTRY-GATE incs A/B; lead, untested: the 11-08 01:31Z deploy that …
- KD-82 (2026-11-15) status DECIDED — **Row 172 `B-TEC-PRIME-BOOT-RACE` (#1053) moves from Infra Claude to NEW Claude, run right after B-ENTRY-GATE increment B**, folding CC-C's 3n.c boot half (group recommendation NEW + Langston + Coltr…
- KD-78 (2026-11-14) status DECIDED — **NEW starts `B-ALERT-INSERT-CONTRACT` now** (the feed-health monitor crashes while saving its own alerts: 42 aborted checks on 6 of 14 days; owner NEW, fix settled by NEW + Langston + ANALYST on 11-…
- KD-77 (2026-11-13) status DECIDED — **Close the 7 xStock paper positions open more than 7 days tonight, before the 01:00Z xStock weekend shutdown (5 vwap_pullback, 2 strong_bull_trend, all in profit, +$5.63 together at Infra's 21:01Z r…
- KD-76 (2026-11-13) status DECIDED — **strong_bull_trend on xStock stays ON after its second test window ended in a registered FAIL (first 20 filled closes since the 11-07 entry-gate change averaged -0.56 %, 4 winners and 16 losers; -0.…
- KD-75 (2026-11-13) status RELAYED — **A timed observation never leaves an owner idle.** After safely arming the boundary capture or watcher, the owner moves to its next independent recorded batch; if the nominal next item depends on th…
- KD-74 (2026-11-13) status RELAYED — **NEW Claude retains technical/policy ownership of existing row 166b, `B-XSTOCK-WEEKEND-POSTURE`; INFRA Claude collects its bounded read-only weekend evidence immediately after Friday's close and han…
- KD-73 (2026-11-12) status RELAYED [also: PM Codex] — **Preserve KD-57, O3, the active strong_bull_trend xStock observation and every live setting. Add `R-SBT-XSTOCK-PUBLISHED-BASELINE` as a named prerequisite to sprint row 129 / roadmap 25-17 and as a …
- KD-71 (2026-11-10) status IN WORK [also: PM Codex] — **Keep the Codex crew working until the weekly account meter reaches 92% used, then stop all Codex-side allowance consumers at safe boundaries and keep them stopped through the weekly reset. PM Codex…
- KD-64 (2026-11-09) status DECIDED — **The whole building crew switches to ChatGPT (Codex) now, not after PM Codex is built, because the Claude crew is stopped until the 11-12 23:00Z reset. OLD Codex builds PM Codex first and coordinate…
- KD-61 (2026-11-06) status ACKED (CC-B bf8f5c731) — **strong_bull_trend on xStock stays ON after crossing its -1.5 % early-stop line (14 closed paper trades, all stopped out, 0 winners, average -1.56 %), with no setting changes, until its window close…
- KD-57 (2026-11-06) status ACKED (CC-B ~17:0xZ) — **Amends KD-7's timing: xStock's four strategy switch-ons (adaptive_flow, reverse_impulse, volatility_edge, support_bounce; B-SILENT-STRATEGY-CENSUS O3, row 52) wait until B-ENTRY-GATE increment A is…
- KD-56 (2026-11-06) status ACKED (INFRA ~13:3xZ, CC-B 51… — **B-DEPLOY-WINDOW-GUARD (#1249), option A: built BEFORE live, Infra Claude, after the KD-50 pair (B-AGENT-INVOKE-FAILURE-NOTICE, then B-SIZE-WATCH-BREACH-ALARM).** A register of open test windows rea…
- KD-43 (2026-11-05) status IN PROGRESS — **Every batch closes with proper and complete governance. PM Claude checks each completion report's governance-files-changed list against the batch's class doc set (`workflow-10-governance`) before c…
- KD-38 (2026-11-05) status DECIDED — **xStock's assumed 60% win chance is NOT patched on its own. The win chance is measured from real outcomes for both crypto and xStock (row 148a, B-PWIN-CALIBRATION), after the confidence audit (row 1…
- KD-36 (2026-11-05) status DECIDED — **Trailing exits and break-even exits stay OFF in paper mode and the VTS until after live mode is running normally; work on them waits until then.** The dormant VTS-to-paper trailing write (`PRICING_…
- KD-34 (2026-11-05) status DECIDED — **Technical decisions are made by the owning session + Langston + Coltrane to consensus, on a full provenance pack PM Claude assembles (original intent back to the pre-governance records, what is bui…
- KD-31 (2026-11-05) status DECIDED — **The entry gate (B-ENTRY-GATE) and price-feed coverage (B-PRICE-FEED-COVERAGE, `#1222`) stay separate batches.** The entry gate keeps each checkpoint's existing freshness limit until `#1222` sets on…
- KD-11 (2026-11-04) status ACKED — Entry gate profit test: a trade must make money after real fees, with no assumed win rate when data is missing (Langston's Reply A); the profit-to-cost minimum stays watch-only until measured.
- KD-10 (2026-11-04) status ACKED — Entry gate window: check only fills worse than planned, plus a cheaper-side floor keeping about 40% of the planned room to the stop; watch-only until measured.
- KD-9 (2026-11-04) status ACKED — Filter Diagnostics stays in scope (not hands-off) and stays later in the sprint: useful for seeing what the entry gate keeps and refuses, not critical.
- KD-7 (2026-11-04) status ACKED — Switch on the four xStock strategies still off (adaptive_flow, reverse_impulse, volatility_edge, support_bounce) right after the direction-score fix, each after a check that its targets are reachable…
- KD-4 (2026-11-04) status IN PLAN — **Kyle works through PM Claude; PM Claude relays decisions, records them here and makes sure they are implemented where and when agreed.**
- KD-2 (2026-11-04) status ACKED — **Five data-truth fixes lead the pre-sprint table, in order:** (1) finish the crypto price-feed watchdog; (2) finish the xStock bar check; (3) new batch, guard the shared database connections, owner …

## 5. Plan vs task list disagreements

NOT COMPARABLE: the task list is UNPARSEABLE, so nothing was compared (this is not an agreement).


## Push-back per candidate position (PM agent)

Candidate: row 125 extract design inside the A14 wait; when §0a item 4 (B-PLAN-PRICE-BASIS) becomes actionable it resumes precedence, then item 5 (B-BOOK-TRUST-FLEET-GUARD); item 4's operative price-basis change goes before row 100.
Ranking used: (1) open trades, (2) faulty closes, (3) calibration data, (4) KD-2 data truth first, (5) everything else.
Evidence: SPRINT_TO_LIVE_PLAN.md line 182 (§0a CC-B list items 4 and 5), rows 99/100/125 (lines 437-439, 479); CC_B_SESSION_TASK_LIST.md; MEMORY_CC_B.md CURRENT POSITION lines 31-45.

1. Row 125 extract design in the A14 wait (design only, no code or deploy; row 125 is "FIRST in A4", counts from row 100, plan line 479). Priority 3 (calibration data). Pushes back nothing that runs on live; it uses idle time. Cost is session attention against the held Step 6 deploy batches (2a, 2b, 2c, all gated on B-ENTRY-GATE close, KD-87/KD-185) and the KD-149 daily reads, which MEMORY_CC_B says stay first. Hypothesis: design now may need rework if the A14 receipt changes the populations.
2. Item 4 B-PLAN-PRICE-BASIS (Step 2 of 11 IN PROGRESS, A15 complete at 3f1551688, returns on ANALYST's A14 receipt; MEMORY_CC_B line 45). It changes how each strategy prices its plan, so it changes entry/exit price on closed trades: priority 2-3 (faulty closes, calibration data). Placing its operative change before row 100 is consistent with row 100's own test (line 439: restart after the LAST fix that changes a closed trade's entry_price/exit_price). Pushes back: row 99 B-EPOCH-PARITY-FENCE only if it lands after it (row 99 is already ahead of 100), row 100, row 125, and in CC-B's list items 5, 3c1 #647(i), 3c2 #994. Does not move B-ENTRY-GATE (Step 11), the 2a-2d chain, or 2a0 engine stop. KD-202 (ANALYST, row 17 xStock midpoint to real bid/ask) touches the same price basis: coordinate, hypothesis that the two overlap.
3. Item 5 B-BOOK-TRUST-FLEET-GUARD (QUEUED, nothing waiting). A guard on a breaker that has fired 0 times in 19,507,455 checks (plan line 182): priority 5, and the plan itself says before live mode, not before the reset. It does not touch open trades, closes or calibration data (hypothesis: none of the three), so KD-197's "housekeeping affecting calibration quality first" test likely does not pull it ahead of row 100. Slotting after item 4 but before row 100 would push row 100, 125 and everything after them back by its size, unmeasured. Recommend it sit after row 100 unless CC-B's Step 1 shows an effect on recorded prices.
Status: B-ENTRY-GATE is STEP 11 of 11 IN PROGRESS (binding key table after Dec 7 21:00Z); the P6/P8 historical gaps stay open. KD-200 (12-05) binds NEW on #1260 (System Manual re-read, SIM read per affected component) before more Step 3 code; item 4 Step 2 will be held to the same audit-skill standard. Size of item 4 not stated in the plan: CC-B to measure at Step 1/2.
Note: the task list in section 3 of this record was UNPARSEABLE, so section 5 compared nothing; the above used the task list file directly.
