# PM slot check — CC-B

- ref: origin/migration/aws-supabase
- ref-sha: 034df96bc633de9d4b479575f2ef47d44e8f1a4e
- origin-head: 034df96bc633de9d4b479575f2ef47d44e8f1a4e
- freshness: FRESH
- owner: CC-B
- item: Proposed B-ORCH-BAR-TIME (#1274): small fix so the signal orchestrator converts crypto bar times once at fetch; today paper crypto ABCD Long can never signal. Changes which paper signals exist, so it needs its own epoch declaration
- generated: 2026-12-23T07:32:56.498Z

## 1. Open plan rows (plan order)

- section 4 row 2a0 (line 271) [queued] B-ENGINE-STOP-DURATION-COLUMN (`#1067`) — An engine stop must not crash on a long-running session: it stores elapsed time in a whole-number field that overflows after ~24.8 days — status: QUEUED — FIRST
- section 4 row 2a0i (line 274) [queued] B-WS-STATUS-PAYLOAD-COMPLETE — Every engine-status update sent to the dashboard carries BOTH engines' on/off state (or the dashboard merges updates instead of replacing them), so a paper upd… — status: QUEUED
- section 4 row 2a0j (line 275) [queued] B-SYSTEM-CONTEXT-ROW-INVARIANT — The engine on/off record for each mode must exist before it is written: today a missing record makes the write silently do nothing, so a start or stop is lost … — status: QUEUED
- section 4 row 3a2 (line 279) [queued] B-WS-RECONNECT-BACKOFF-RESET (`#1209`) — The Kraken WebSocket's heartbeat-timeout backoff never resets, so after about six lifetime reconnects it always waits the full 60 s cap — status: QUEUED
- section 4 row 2a0e (line 282) [queued] B-CLUSTER-LAYER-REACHABILITY — Find out whether the old multi-server coordination services (node registry, task router, rebalancer, per-server circuit breaker, learning/model sync) can run a… — status: QUEUED
- section 4 row 2a0f (line 283) [queued] R-XSTOCK-PATTERN-TYPE (review) — Review: xStock trades never record which candle pattern they traded on (every crypto pattern-strategy trade does) — decide whether that is by design or a gap, … — status: QUEUED
- section 4 row 2a1 (line 284) [queued] B-ADX-TRUE-RANGE-SHARED — The regime's trend-strength reading (ADX) uses the same shared true range as the ATR — status: QUEUED
- section 4 row 2a1a (line 285) [queued] B-RISK-INDEX-ORPHAN-REMOVAL — Remove the orphaned risk-index module (zero importers; a dead duplicate of the live correlation/concentration code) and the docs that still call it active — status: QUEUED
- section 4 row 2a2 (line 286) [queued] B-VOLATILITY-CACHE-RETIRE — Retire the dead volatility cache and its 0.015 fallback (B-REGIME-INPUTS-LIVE's OBJ-4, rule 18) — status: QUEUED
- section 4 row 2b (line 287) [parked] B-CROWDING-CRITERION-OBJECT (`#1095`, widened) — Paper trade turnover becomes a governed quantity: nothing bounds one strategy's share of what opens or of the money-hours it holds, and nothing governs trades … — status: HELD — Kyle 2026-10-05 objects to speed-based limits; scope re-decided after th…
- section 4 row 3c (line 290) [queued] B-DISPLAY-TRIGGER-PRICE (`#1152`) — Show the price that decides the trade: the Open Trades price, distance to stop/target and unrealized P&L read the exit trigger's price (the bid for crypto), an… — status: QUEUED
- section 4 row 9i (line 313) [queued] B-EXPOSURE-CLASS-ALLOCATION (`#1135`) — Give xStock a real share of the paper pot, if Kyle's one shared pot still starves it after the sizing change — status: QUEUED — opens after deploy B
- section 4 row 9j (line 314) [in_progress] B-RTB-PROMOTION-RETRY-STORM (`#1136`) — Stop a guardrail-refused promotion from re-minting every cycle, or count it once — status: IN FLIGHT — Step 3 (KD-185, Kyle 2026-12-03: build, code review and CI now; sta…
- section 4 row 39a (line 357) [queued] B-CRYPTO-BIRTH-FEED (`#1060` am. 4; the Kyle scope call rid… — Crypto signal birth reads a stale quote — status: QUEUED
- section 4 row 46 (line 363) [queued] #972 — batch named at Step 1 — #972 — status: QUEUED
- section 4 row 47 (line 364) [queued] #566 — batch named at Step 1 — #566 — status: QUEUED
- section 4 row 49 (line 371) [queued] #233 — batch named at Step 1 — #233 — status: QUEUED
- section 4 row 50 (line 372) [queued] #199 — batch named at Step 1 — #199 — status: QUEUED
- section 4 row 51 (line 373) [in_progress] plan row 3m-ENUM · hotfix `B-PATTERN-ENUM-DRIFT` — volatility_edge's pattern path is silently dead — status: hotfix `B-PATTERN-ENUM-DRIFT` ✅ DEPLOYED with deploy B (2026-10-06) and ✅ CLOSE…
- section 4 row 51c (line 376) [queued] B-DUP-ROUTE-SHADOW (`#1150`) — The same API path is registered more than once, so the later handlers are dead (one returns hardcoded "all fine" health values) — status: QUEUED
- section 4 row 52a (line 378) [queued] B-NULL-REASON-LOCAL (`#1178`) — The "why no signal" reason the crypto VTS records can belong to another evaluation: one shared value, and the VTS reads it across an `await` — correct the thre… — status: QUEUED
- section 4 row 52b (line 379) [queued] B-XSTOCK-EQUITY-BAR-DETECTION — dhma and abcd_long detect on 15-minute xStock bars: a detection test before either can be a candidate to switch on (Kyle 2026-09-30) — status: QUEUED
- section 4 row 52c (line 380) [queued] B-STRATEGY-NAME-ALIAS — One strategy, two spellings: the SSOT already maps `range_trading` → `range_trade` (`normalizeStrategy`), but the deletion log still says it does not (`DELETED… — status: QUEUED
- section 4 row 54 (line 382) [queued] #574 — batch named at Step 1 — #574 — status: QUEUED
- section 4 row 55 (line 383) [in_progress] B-RTB-REFRESH-CONSOLIDATE — B-RTB-REFRESH-CONSOLIDATE — status: OBJ-1 done; `#535` and OBJ-2b-6 (`#532`) open
- section 4 row 56 (line 384) [queued] #570 — batch named at Step 1 — #570 — status: QUEUED
- section 4 row 57 (line 385) [queued] #699 — batch named at Step 1 — #699 — status: QUEUED
- section 4 row 59 (line 387) [in_progress] B-ENTRY-LEVEL-RECHECK — B-ENTRY-LEVEL-RECHECK — status: increment 1 `B-ENTRY-DISTANCE-GUARD` ✅ CLOSED 2026-10-12 — deployed `a52f16a52`…
- section 4 row 59g3 (line 395) [parked] B-DUP-HEALTH-ROUTE-SHADOW (`#1212`) — The server's health check address is registered three times, so only the first answers and the other two — including the only one that requires a login — never… — status: ⏸ PARKED 2026-10-19 (Kyle: no batch off the agreed list) — cleanup phase
- section 4 row 59g4 (line 396) [in_progress] B-DB-REACHABILITY-ALERT (`#1217`) — Nothing raises an alert when the database stops answering: the health monitor checks it on a timer but pages no one, and the database monitor only checks its s… — status: IN FLIGHT — Step 2 (scope r2 approved by Langston 2026-12-04, msg 1578333255726…
- section 4 row 59g4a (line 397) [in_progress] B-DB-UNREACHABLE-POSTURE (`#1260`) — When the database stops answering, the engine stops watching open paper positions, keeps opening on settings of any age, and a restart during the outage shuts … — status: IN FLIGHT — Step 1: Kyle decided the posture 2026-12-05 (KD-196, `DECISIONS.md`…
- section 4 row 59g5 (line 398) [parked] B-CRON-SUBGRACE-CADENCE (`#1218`) — The cron verifier can never judge the two jobs that run every five minutes (they always sit inside its ten-minute grace, so a stopped one is never flagged), an… — status: ⏸ PARKED 2026-10-19 (Kyle: no batch off the agreed list) — cleanup phase unless…
- section 4 row 59b (line 400) [queued] B-MAKER-CANCEL-ON-STOP (`#1184`) — Decide whether a resting entry order is cancelled when the market passes through its stop before it fills — ⚠️ rider from row 59a: moving crypto to `maker_pref… — status: QUEUED
- section 4 row 59c (line 401) [queued] B-ENTRY-BAND-SHADOW (`#1186`) — Log, at every taker open, how far the fill landed from the plan against the market's own noise (spread and ATR) — the check that could later move before the or… — status: QUEUED
- section 4 row 59d (line 402) [queued] B-NO-TARGET-FAIL-CLOSED (`#1187`) — A signal with no target is given a made-up 2 % target at three places; make all three refuse it instead — status: QUEUED
- section 4 row 80 (line 421) [queued] B-SQE-DEADCODE-PURGE — B-SQE-DEADCODE-PURGE — status: QUEUED
- section 4 row 80a (line 422) [queued] B-NORMALIZER-RETIRE (`#371`, `#373`, `#374` OBJ-C, `#376`) — Retire the signal-target normalizer — status: QUEUED
- section 4 row 97a (line 443) [queued] B-PAPER-LEGACY-TABLE-REWIRE (`#573`) — Paper screens read the retired paper_trades table — status: QUEUED — its pre-sprint home (the §0a "main Dashboard 0-trades read") was WITHD…
- section 4 row 99 (line 445) [queued] B-EPOCH-PARITY-FENCE — B-EPOCH-PARITY-FENCE — status: QUEUED
- section 4 row 121 (line 446) [queued] B-ROLLBACK-EPOCH-FORWARD — B-ROLLBACK-EPOCH-FORWARD — status: QUEUED
- section 4 row 99a (line 447) [queued] B-VTS-CRYPTO-DI-CARRY — B-VTS-CRYPTO-DI-CARRY — status: QUEUED
- section 4 row 100 (line 449) [queued] plan row 9 — The learning-record restart — status: QUEUED
- section 4 row 103 (line 457) [queued] B-OUTCOME-CORPUS-CAPTURE — B-OUTCOME-CORPUS-CAPTURE — status: QUEUED
- section 4 row 104 (line 458) [queued] B-EXCURSION-RECORD — B-EXCURSION-RECORD — status: QUEUED
- section 4 row 106 (line 460) [queued] B-PAPER-LANE-PROVENANCE — B-PAPER-LANE-PROVENANCE — status: QUEUED
- section 4 row 107 (line 461) [queued] T-W20C-SCALAR-LEG — T-W20C-SCALAR-LEG — status: QUEUED
- section 4 row 107a (line 462) [queued] B-FEE-BASIS-STAMP (`#1097`) — Record which fee each xStock maker/taker decision used — status: QUEUED
- section 4 row 108 (line 463) [queued] #515 — batch named at Step 1 — #515 — status: QUEUED
- section 4 row 109 (line 464) [queued] #631 — batch named at Step 1 — #631 — status: QUEUED
- section 4 row 110 (line 465) [queued] #504 — batch named at Step 1 — #504 — status: QUEUED
- section 4 row 114 (line 469) [queued] B-TRADE-RECORD-JOINABILITY — B-TRADE-RECORD-JOINABILITY — status: QUEUED
- section 4 row 115 (line 470) [queued] B-VPNL-WRITER-BOUND — B-VPNL-WRITER-BOUND — status: QUEUED
- section 4 row 116 (line 471) [queued] #658 — batch named at Step 1 — #658 — status: QUEUED
- section 4 row 117 (line 472) [queued] #220 — batch named at Step 1 — #220 — status: QUEUED
- section 4 row 119 (line 474) [queued] B-ARCHIVE-WRITER-LIFECYCLE — B-ARCHIVE-WRITER-LIFECYCLE — status: QUEUED
- section 4 row 120 (line 476) [queued] B-ARCHIVE-FLUSH-DRAIN-ORDER (`#1078`) — B-ARCHIVE-FLUSH-DRAIN-ORDER — status: QUEUED
- section 4 row 122 (line 477) [queued] #590 — batch named at Step 1 — #590 — status: QUEUED
- section 4 row 123 (line 478) [queued] B-PROVENANCE-LOSS-CENSUS — B-PROVENANCE-LOSS-CENSUS — status: QUEUED
- section 4 row 124 (line 479) [queued] #231 — batch named at Step 1 — #231 — status: QUEUED
- section 4 row 125 (line 488) [observation] B-ACCUMULATION-GATE — Accumulation gate between the clean learning-record restart and tuning — status: OBSERVATION — Part A done 2026-12-06 (Langston Step-8 PASS `1579251017831284737…
- section 4 row 129 (line 492) [queued] roadmap 25-17 — batch named at Step 1 — 25-17 TARGET-GEOMETRY CALIBRATION — ALL 19 CANONICAL STRATEGIES, B — status: QUEUED
- section 4 row 130 (line 493) [queued] roadmap 25-17b — batch named at Step 1 — 25-17b CRYPTO reach_atr_max DECISION — the reachability-ceiling que — status: QUEUED
- section 4 row 131 (line 494) [queued] roadmap 25-20 — batch named at Step 1 — 25-20 Per-strategy × per-class minRR (reward-vs-risk floor) RECALI — status: QUEUED
- section 4 row 132 (line 495) [queued] B-TARGET-MULTIPLE-VS-HORIZON — B-TARGET-MULTIPLE-VS-HORIZON — status: QUEUED
- section 4 row 133 (line 496) [queued] roadmap 25-26 — batch named at Step 1 — 25-26 Trade HOLD-TIME / timeframe study — do slower (multi-day) tr — status: QUEUED
- section 4 row 133a (line 497) [queued] B-BLUECHIP-TRADEABILITY (`#1149`) — Why the large coins (BTC, ETH, SOL …) almost never pass the profit check, though they move plenty — status: QUEUED
- section 4 row 134 (line 498) [queued] B-EXIT-MAKER-VS-TAKER-REVIEW — B-EXIT-MAKER-VS-TAKER-REVIEW — status: QUEUED
- section 4 row 134a (line 499) [queued] #1124 — batch named at Step 1 — Should shadow-trade outcomes carry trading costs? Today the shadow sink's net profit is gross — and (item added 2026-10-17, row 59g §13) its `promoted_trade_id… — status: QUEUED
- section 4 row 135 (line 500) [queued] #221 — batch named at Step 1 — #221 — status: QUEUED
- section 4 row 136 (line 503) [queued] #149 — batch named at Step 1 — #149 — status: QUEUED
- section 4 row 137 (line 504) [queued] B-FAMILY-POOL-REACHABILITY — B-FAMILY-POOL-REACHABILITY — status: QUEUED
- section 4 row 138 (line 505) [queued] B-IDEAL-POOL-STARVATION — B-IDEAL-POOL-STARVATION — status: QUEUED
- section 4 row 139 (line 507) [queued] #648 — batch named at Step 1 — #648 — status: QUEUED
- section 4 row 140 (line 508) [queued] #201 — batch named at Step 1 — #201 — status: QUEUED
- section 4 row 141 (line 509) [queued] #529 — batch named at Step 1 — #529 — status: QUEUED
- section 4 row 164a (line 554) [queued] B-ROLLBACK-LEDGER-CLEAR (`#1129`) — Every rollback file clears its own migration-ledger row — status: QUEUED
- section 4 row 166b (line 563) [queued] B-XSTOCK-WEEKEND-POSTURE (`#531`, folding `#583`(a)) — xStock weekend posture: stop opening new positions before a scheduled closure — status: QUEUED — evidence leg due after 2026-11-13 close (KD-74)
- section 4 row 166b1 (line 564) [queued] B-XSTOCK-HOLIDAY-CALENDAR (`#392`, KD-122) — xStock holiday calendar: use the weekend shutdown and reopening procedure for confirmed market closures in VTS, paper and live — status: QUEUED — Wave B2, after 166b
- section 4 row 172 (line 570) [in_progress] B-TEC-PRIME-BOOT-RACE (`#1053`) — B-TEC-PRIME-BOOT-RACE — status: IN FLIGHT — Step 1 (KD-185, Kyle 2026-12-03: Step 1 as room allows; no deploy b…
- section 5 (line 623) B-FEED-MISMATCH-FIX — closes: 300 taker closes or 2026-10-10 (paused for the sprint start, Kyle 2026-09-30)
- section 5 (line 624) B-XSTOCK-FEE-CONTRACT — closes: 2026-10-02T20:09:47Z, not extended (Langston 2026-09-29)

## 2. Pre-sprint rows

- stage 0 — reset safety order 2 (line 28) B-ENGINE-STOP-DURATION-COLUMN (row 173 is an alias) — plan row 2a0 — status: row — waiting on: nothing
- stage CC-B list order 2 (line 35) B-ENTRY-GATE — status: ⏳ STEP 10 COMPLETE — all three incremen… — waiting on: Increment A: worse-side 25% window live; cheaper-side 40% f…
- stage CC-B list order 2a (line 36) B-RTB-PROMOTION-RETRY-STORM, re-scoped to carry the KD-84 pool fix: check free slots AND … — plan row 9j — status: row — waiting on: B-ENTRY-GATE (deploy only)
- stage CC-B list order 2b (line 37) B-TEC-PRIME-BOOT-RACE (folds CC-C's `3n.c` boot half) — plan row 172 — status: row — waiting on: 2a
- stage CC-B list order 2c (line 38) B-DB-REACHABILITY-ALERT: page someone when the database stops answering (un-parked as fil… — plan row 59g4 — status: row — waiting on: 2b
- stage CC-B list order 2d (line 39) B-DB-UNREACHABLE-POSTURE: what the engine may do on settings and positions it cannot chec… — plan row 59g4a — status: row — waiting on: 2c
- stage CC-B list order 3 (line 40) B-PRICE-FEED-COVERAGE — status: IN FLIGHT — increment 0 at Step 10 (gov… — waiting on: review — Coltrane's fresh read of the Step-2 Part 1
- stage CC-B gap work order 3c1 (line 44) B-ALERT-QUEUE-INTEGRITY — watchdog write safeguard only (phase 19 row 2.4b item i) — status: QUEUED — approved to start in available… — waiting on: Scope, independent review and verification of the watchdog …
- stage CC-B gap work order 3c2 (line 45) B-PAPER-EXIT-EPISODE-NOTIFY — one Discord notice for a paper xStock episode; retain each … — status: Step 2 approved at `167e37cef`; Step 3 … — waiting on: #647(i), row 3c1
- stage CC-B list order 4 (line 46) B-PLAN-PRICE-BASIS — status: IN FLIGHT — Step 2 (absorbs B-STRATEGY-… — waiting on: ANALYST's A14 decision-linked serving receipt
- stage CC-B list order 5 (line 47) B-BOOK-TRUST-FLEET-GUARD — status: QUEUED — waiting on: nothing
- stage 2 — exit, in order order 8 (line 63) B-DISPLAY-TRIGGER-PRICE — plan row 3c — status: row — waiting on: nothing
- stage 5 — the reset, both halves order 1 (line 73) PAPER-RESET-3000 at $820 and a new dashboard epoch — status: QUEUED — waiting on: Kyle (it runs only by his deliberate decision)
- stage 5 — the reset, both halves order 2 (line 74) the learning-record restart (plan row 9 in the pre-sprint plan) — plan row 100 — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-B) order 2 (line 81) B-FEED-MISMATCH-FIX — status: PARKED by Kyle 2026-09-30 (its window e… — waiting on: CC-B
- stage 0 — clear the plates (CC-B) order 5 (line 84) T-W20C-SCALAR-LEG — plan row 107 — status: row — waiting on: nothing

## 3. Task list (parsed: working-order section, KD-229)

- 1. `B-ENTRY-GATE` P7 Step 11 observation closed on Dec 17 at `80bbcd963`; the parent remains open for independently verified increment D P6/P8… — status: open — decision: 
- 2. Row 125 `B-ACCUMULATION-GATE` — define what data the calibration cells may count. EARLY. **Part A Step 11 confirmed, in Observation** (`eaf… — status: open — decision: 
- 3. Staging deploys held in the KD-185 staging order, all at Step 5 done: 2a `B-RTB-PROMOTION-RETRY-STORM` (9j), 2b `B-TEC-PRIME-BOOT-RACE` (17… — status: open — decision: 
- 4. `B-PRICE-FEED-COVERAGE` item 3 and the reconnect / paper-close probe. OBJ-5 Step 7. **Held:** needs Infra's install after 12-08 09:00Z and … — status: open — decision: 
- 5. Item 4 `B-PLAN-PRICE-BASIS` (plan prices on the side we would actually trade; Step 2, waits on ANALYST's A14 receipt), then item 5 `B-BOOK-… — status: open — decision: 
- 6. Rows 99 + 121 (epoch fence; **row 99 `B-EPOCH-PARITY-FENCE` Step 5 done (CI 4/4 run 47798048711), Step 6 next; row 121 Step 5 done**, 121 f… — status: open — decision: 
- 7. Row 125 feeds OLD's 126-128; then 129-134/134a, reachability and ranking. — status: open — decision: 

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-255 (2026-12-22) [LAST 48 H] status DECIDED [binds UNRESOLVED: "PM"] — PM may open Kyle's Supabase dashboard in Chrome, look only and change nothing, to answer two facts only the project owner can read: whether any saved query, report or export still reads `user_goals_a…
- KD-254 (2026-12-22) [LAST 48 H] status DECIDED — Switch DawnTrader to Claude now to use its remaining weekly allowance and save the newly reset Codex allowance. Plan to return to Codex after Claude’s Thursday reset on Kyle’s explicit word.
- KD-248 (2026-12-18) status IN PLAN [also: Coltrane, PM Codex] — **Advance ANALYST's existing #686 learned-weights preservation work from P19-B-FEEVIABILITY close-out to before Entry Gate D. Proceed with offline preparation on the PM, ANALYST and Coltrane alignmen…
- KD-247 (2026-12-17) status RELAYED 12-17 (15831009397730… [also: PM Codex, Coltrane] — **(a) The B-WORKFLOW-TRIM commands are written into the PM Codex handover (12-07 PM sheet §8.5), and PM Codex makes every Codex session use them for saves, CI waits and Discord posts from its first c…
- KD-243 (2026-12-15) status RELAYED 12-15 (15823533838790… [also: PM Codex, Coltrane, Langston] — **C6 goes ahead: Steps 10 (governance updates) and 11 (completion report) merge into one close, permanently, for every batch (KD-242 test met: Langston and Coltrane both YES unconditionally 12-14; C3…
- KD-240 (2026-12-13) status RELAYED 12-13 (NEW send_messa… [also: Langston] — **The crypto DI fix is approved: row 99a `B-VTS-CRYPTO-DI-CARRY`, owner NEW Claude, so crypto VTS trades open on the real DI from the FX5 scanner instead of the default 50 (the July P19-B8.5b carry n…
- KD-233 (2026-12-13) status RELAYED 12-13 (15816298385933… [also: Langston] — **Kyle approves growing each Claude session's working window from 250k to about 350k (B-TOKEN-ECONOMY OBJ-2 compaction loop, option (a) in r2 1b6fd6551: optimum ~352k, band 287-486k), with (d) the de…
- KD-229 (2026-12-07) status RECORDED [also: PM Codex] — **PM owns every session's plan. MASTER_PLAN.md is the only order of work; PM makes every change to it, to each session's task list and to every return point. A session no longer keeps its own plan: i…
- KD-228 (2026-12-07) status RECORDED [also: Langston, Coltrane] — **Kyle wants the batch workflow reviewed and cut down: it costs time and tokens and still misses coding errors, omissions and work already built that new batches try to rebuild. PM brings him a revie…
- KD-221 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **Stop bringing Kyle questions the record answers. The four row-124b audit questions put to him 12-06 12:34Z are withdrawn from him and go back to ANALYST Claude with Langston and Coltrane: do the pr…
- KD-220 (2026-12-06) status RELAY 12-06; ACK Infra (15792… — **Interrupting a batch for something more urgent is allowed, but PM tracks every interrupted or left-open batch, makes sure each has a recorded return point in the master plan, and makes sure the cre…
- KD-218 (2026-12-06) status RELAY 12-06; ACK Infra (15792… — **PM owns the plan for every session. One master plan, built from what Langston, Coltrane and PM agreed (r4), is locked in as the canonical and absolute reference; the old sprint and pre-sprint plans…
- KD-216 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **The edge-finding method (KD-184) is NOT used to build all the tests now. It is used at the start of each calibration step, to design the tests that step needs. Two exceptions only: (1) where part o…
- KD-215 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **The calibration-first plan order (KD-186 r4, KD-207) is approved in full, including r4 section 3, the early-start exception: an item may start ahead of its place where the group agreed it can. OLD …
- KD-213 (2026-12-06) status RELAY 12-06 [also: Langston, Coltrane] — **How the crew works, from now: (1) fix it right the first time; (2) PM checks each batch is going through the workflow steps properly, scope and audit above all, and raises a missing or thin step wi…
- KD-212 (2026-12-06) status ADD-ON OFF 12-06 ~10:2xZ (set… [also: Langston] — **Code search: the dt-typescript-lsp add-on is turned off (Kyle's personal Claude settings, applies as each session restarts) and the crew uses only the recorded code search, `scripts/crew-tooling/co…
- KD-208 (2026-12-06) status RELAYED 12-06 01:47Z; ACKED O… — **Usage line for this week only: the crew resumes now and runs to 97% weekly, then PM runs pm-usage-stop and Kyle uses his weekly reset (expires 2026-12-10). Replaces KD-106's 85% until that reset; K…
- KD-207 (2026-12-06) status RELAYED 12-06 01:47Z; landed … [also: Langston, Coltrane] — **KD-186 APPROVED: the calibration-first plan order (r4, Langston-confirmed 2dcd85012) is adopted. PM lands it on the shared branch and relays it; each owner ACKs and works its task list in the new o…
- KD-200 (2026-12-05) status RELAYED 12-05 - ACKED Langsto… [also: Langston] — **A pre-audit that did not re-read the System Manual or read the System Impact Map for each affected component has not followed the audit skill. It is not 'mostly followed' unless the skill names an …
- KD-198 (2026-12-05) status RELAYED 12-05 - ACKED Langsto… [also: Langston, Coltrane] — **Kyle's answers to NEW's two #1260 questions (B-DB-UNREACHABLE-POSTURE, Discord 1578825369958481922). (1) X1b, the small open-position file kept for a database outage: approved as recommended (outag…
- KD-196 (2026-12-05) status DECIDED - relayed 15787541201… [also: Langston, Coltrane] — **Database outage: Kyle approves the KD-195 settled answer (E1, X1 with X1b priced at Step 2, L1, R1) and sets the exit rule himself: while the database cannot be reached, a stop is a stop and the or…
- KD-195 (2026-12-04) status ACKED 12-04 (NEW, Coltrane, L… [also: Langston, Coltrane] — **Database-outage response: the crew models it on what the system already does when price feeds stop, data goes stale or the system restarts. Detect it as fast as possible, never trade into it, and d…
- KD-190 (2026-12-04) status ACKED (every named session an… [also: Langston, Coltrane] — **Our Kraken fee tiers come from the account fee documents Kyle captured and the crew filed as a governed record: `1-system-manual/external-references/KRAKEN_FEE_SCHEDULE_REFERENCE.md` with the PDFs …
- KD-185 (2026-12-03) status ACKED (NEW 00:02:32Z) — **New Claude uses the B-ENTRY-GATE Step 11 wait (its binding read runs after Dec 7 21:00Z) on his agreed list instead of waiting (Kyle directed; amends KD-87's start, not its staging order).** Now: l…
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

- task-list item 6 names P19-B8.5b, which is in no plan row and no pre-sprint row
- plan row 2a0 (B-ENGINE-STOP-DURATION-COLUMN) is open for CC-B and is on no line of the task-list order table
- plan row 2a0i (B-WS-STATUS-PAYLOAD-COMPLETE) is open for CC-B and is on no line of the task-list order table
- plan row 2a0j (B-SYSTEM-CONTEXT-ROW-INVARIANT) is open for CC-B and is on no line of the task-list order table
- plan row 3a2 (B-WS-RECONNECT-BACKOFF-RESET) is open for CC-B and is on no line of the task-list order table
- plan row 2a0e (B-CLUSTER-LAYER-REACHABILITY) is open for CC-B and is on no line of the task-list order table
- plan row 2a1 (B-ADX-TRUE-RANGE-SHARED) is open for CC-B and is on no line of the task-list order table
- plan row 2a1a (B-RISK-INDEX-ORPHAN-REMOVAL) is open for CC-B and is on no line of the task-list order table
- plan row 2a2 (B-VOLATILITY-CACHE-RETIRE) is open for CC-B and is on no line of the task-list order table
- plan row 2b (B-CROWDING-CRITERION-OBJECT) is open for CC-B and is on no line of the task-list order table
- plan row 3c (B-DISPLAY-TRIGGER-PRICE) is open for CC-B and is on no line of the task-list order table
- plan row 9i (B-EXPOSURE-CLASS-ALLOCATION) is open for CC-B and is on no line of the task-list order table
- plan row 39a (B-CRYPTO-BIRTH-FEED) is open for CC-B and is on no line of the task-list order table
- plan row 51c (B-DUP-ROUTE-SHADOW) is open for CC-B and is on no line of the task-list order table
- plan row 52a (B-NULL-REASON-LOCAL) is open for CC-B and is on no line of the task-list order table
- plan row 52b (B-XSTOCK-EQUITY-BAR-DETECTION) is open for CC-B and is on no line of the task-list order table
- plan row 52c (B-STRATEGY-NAME-ALIAS) is open for CC-B and is on no line of the task-list order table
- plan row 55 (B-RTB-REFRESH-CONSOLIDATE) is open for CC-B and is on no line of the task-list order table
- plan row 59 (B-ENTRY-LEVEL-RECHECK) is open for CC-B and is on no line of the task-list order table
- plan row 59g3 (B-DUP-HEALTH-ROUTE-SHADOW) is open for CC-B and is on no line of the task-list order table
- plan row 59g5 (B-CRON-SUBGRACE-CADENCE) is open for CC-B and is on no line of the task-list order table
- plan row 59b (B-MAKER-CANCEL-ON-STOP) is open for CC-B and is on no line of the task-list order table
- plan row 59c (B-ENTRY-BAND-SHADOW) is open for CC-B and is on no line of the task-list order table
- plan row 59d (B-NO-TARGET-FAIL-CLOSED) is open for CC-B and is on no line of the task-list order table
- plan row 80 (B-SQE-DEADCODE-PURGE) is open for CC-B and is on no line of the task-list order table
- plan row 80a (B-NORMALIZER-RETIRE) is open for CC-B and is on no line of the task-list order table
- plan row 97a (B-PAPER-LEGACY-TABLE-REWIRE) is open for CC-B and is on no line of the task-list order table
- plan row 121 (B-ROLLBACK-EPOCH-FORWARD) is open for CC-B and is on no line of the task-list order table
- plan row 106 (B-PAPER-LANE-PROVENANCE) is open for CC-B and is on no line of the task-list order table
- plan row 107 (T-W20C-SCALAR-LEG) is open for CC-B and is on no line of the task-list order table
- plan row 107a (B-FEE-BASIS-STAMP) is open for CC-B and is on no line of the task-list order table
- plan row 114 (B-TRADE-RECORD-JOINABILITY) is open for CC-B and is on no line of the task-list order table
- plan row 115 (B-VPNL-WRITER-BOUND) is open for CC-B and is on no line of the task-list order table
- plan row 119 (B-ARCHIVE-WRITER-LIFECYCLE) is open for CC-B and is on no line of the task-list order table
- plan row 120 (B-ARCHIVE-FLUSH-DRAIN-ORDER) is open for CC-B and is on no line of the task-list order table
- plan row 123 (B-PROVENANCE-LOSS-CENSUS) is open for CC-B and is on no line of the task-list order table
- plan row 132 (B-TARGET-MULTIPLE-VS-HORIZON) is open for CC-B and is on no line of the task-list order table
- plan row 133a (B-BLUECHIP-TRADEABILITY) is open for CC-B and is on no line of the task-list order table
- plan row 134 (B-EXIT-MAKER-VS-TAKER-REVIEW) is open for CC-B and is on no line of the task-list order table
- plan row 137 (B-FAMILY-POOL-REACHABILITY) is open for CC-B and is on no line of the task-list order table
- plan row 138 (B-IDEAL-POOL-STARVATION) is open for CC-B and is on no line of the task-list order table
- plan row 164a (B-ROLLBACK-LEDGER-CLEAR) is open for CC-B and is on no line of the task-list order table
- plan row 166b (B-XSTOCK-WEEKEND-POSTURE) is open for CC-B and is on no line of the task-list order table
- plan row 166b1 (B-XSTOCK-HOLIDAY-CALENDAR) is open for CC-B and is on no line of the task-list order table
- plan row (section 5) (B-FEED-MISMATCH-FIX) is open for CC-B and is on no line of the task-list order table
- plan row (section 5) (B-XSTOCK-FEE-CONTRACT) is open for CC-B and is on no line of the task-list order table


## Push-back per position

Appended by a helper. "Open trades none" is a hypothesis: the fix is on the entry/detector path (RUNNING_ISSUES #1274); no exit or open-position path was read.

Cross-cutting: row 106 sits after row 100 (SPRINT_TO_LIVE_PLAN row 99: capture items 103, 104, 106 ... deploy after row 100), so any deploy at or after (a) is epoch-resetting, not before the learning-record restart.

### (a) Next CC-B offline batch after row 106, later staging release
1. Open trades: none.
2. Faulty closes: none.
3. Calibration data: rows 107, 108, 114, 119, 120, 123 (MASTER_PLAN section 2, NEW item 6) each start one small batch later. The deploy starts a new epoch in the crypto paper abcd_long cell (row 99 per-item rule); it may reach all cells through ready-to-buy pool competition (hypothesis). Until then that cell stays empty.
4. KD-2 data truth: none of the stage-00 rows moves.
5. Else: one extra staging slot and epoch declaration.

### (b) Folded into agreed row 139 (#648)
1. Open trades: none.
2. Faulty closes: none.
3. Calibration data: crypto paper abcd_long stays at zero until row 139, which is after row 125; rows 129, 131, 150 are earlier in plan order (131 and 150 use ACTIVE + REJECTED, so that cell is empty; 129 uses VTS, which converts correctly). Later reset of the epoch after row 100. Row 139's verdict for this cell would be on a dead detector unless fixed first.
4. KD-2 data truth: none.
5. Else: no new slot; row 139 grows, and rows after it in CC-B's order start later.

### (c) After go-live
1. Open trades: none.
2. Faulty closes: none.
3. Calibration data: paper crypto abcd_long never accumulates; row 139's Phase 25 abcd_long question cannot be judged on paper crypto; row 156's run cannot include it as a crypto survivor (inference).
4. KD-2 data truth: unfixed bar-time defect carried into live, including the smaller MCE regime-age reach (#1274).
5. Else: nothing pushed back.

### Does a planned window, epoch or study need it live before it starts?
- No plan line names #1274 or this fix as a precondition. Rows 8, 8a-8c, 99, 125, 156 do not mention it. 0 "abcd" hits in PAPER_STANDARD_PROPOSAL.md, B_PAPER_STANDARD_REGISTRATION_SCOPE.md, B_PAPER_CONFIRMATION_RUN_SCOPE.md.
- Row 8 is closed (2026-12-07).
- ABCD Long IS graded: SPRINT_TO_LIVE_PLAN row 139 names it ("Phase 25 crypto entry calibration ... (2) abcd_long"); EDGE_FINDING_METHOD.md:273 has its study question; row 129 covers all 19 strategies (population VTS).
- So (inference) it must be live before the data row 139 (2) reads on paper is collected; preferably before row 100 to avoid a reset.

> 2026-12-23 12:09Z: Kyle approved this placement (KD-260), after row 99b and before row 100. PM re-read the record: since 07:32Z row 106 moved to Step 4 and row 99b was added ahead of it (KD-258).
