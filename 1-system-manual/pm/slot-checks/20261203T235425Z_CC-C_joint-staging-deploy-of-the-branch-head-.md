# PM slot check — CC-C

- ref: origin/migration/aws-supabase
- ref-sha: 5ff4150b71726cec2004a1575f68f0b32f1011d4
- origin-head: 5ff4150b71726cec2004a1575f68f0b32f1011d4
- freshness: FRESH
- owner: CC-C
- item: Joint staging deploy of the branch head on Dec 4 06:00Z-12:00Z (outside the 14:30-21:00Z entry-gate window), carrying ANALYST's undeployed runtime work; ANALYST answers by 06:00Z whether B-COST-ENV-CAPTURE (Step 4) rides or ANALYST deploys the head, and whether the B-ENTRY-GATE inc D Phase B handoff lets inc D ride; else the deploy moves to after 21:00Z Dec 4
- generated: 2026-12-03T23:54:25.376Z

## 1. Open plan rows (plan order)

- section 4 row 1t (line 261) [queued] B-RTB-STALE-LEVELS (`#1168`) — ~~FOLDED 2026-10-07 into row 59 B-ENTRY-LEVEL-RECHECK (the same gap, placed by Langston 2026-09-18) — `#1168` am. 2~~ A queued signal must not open after the p… — status: QUEUED
- section 4 row 2 (line 262) [in_progress] B-XSTOCK-BID-TRIGGER-RELAND — B-XSTOCK-BID-TRIGGER-RELAND — ONE BATCH (Kyle 2026-10-09): xStock trades open and close only where a real trade could — status: ⏳ OPEN — 2026-11-28: retained-ring increment 1 and #961 completed Step 5 (share…
- section 4 row 3b (line 281) [queued] B-VTS-BOOKING-REFUSAL-VISIBILITY — Make the VTS entry-booking refusals visible: the five reasons a VTS entry or twin is refused at booking (a resting maker already marketable, no usable ask, an … — status: QUEUED
- section 4 row 4b (line 286) [in_progress] B-VTS-REST-DEADLINE (`#1073`; was the valve's increment 2, … — Measure whether a paper maker rest can fill after its deadline while a price is refused: persist placement time and deadline beside the fill, then measure the … — status: STEP 5 COMPLETE — shared `ee5d5a46c`, CI `45877237324` 4/4. Step 6 waits for a …
- section 4 row 4c (line 287) [queued] B-SHADOW-HOLD-CLOCK (`#1144`) — Decide whether the VTS shadow lane's 48 h hold should pause while xStock is shut: on wall-clock time a Friday-afternoon open gets about 3 h of market exposure … — status: QUEUED
- section 4 row 8 (line 291) [queued] — batch named at Step 1 — Define 'comfortable in paper' in numbers — status: QUEUED
- section 4 row 8a (line 292) [queued] B-OPEN-REFUSAL-DURABLE-ROW (`#1083`) — An open refused at the fill stage leaves a durable record — status: QUEUED
- section 4 row 8b (line 293) [queued] B-STALE-BOOK-DEPTH-REFUSAL (`#1085`) — Depth-gate refusals that come from our own stale book cache, not the venue — status: QUEUED
- section 4 row 9b (line 296) [queued] B-SETTINGS-REAL-TYPE (`#1106`) — Give the settings builder its real type — 24 fields code reads are never set — status: QUEUED
- section 4 row 9b1 (line 297) [queued] B-SIZING-FENCE-WALK-WIDEN (`#1182`) — Widen the sizing deletion fence's file walk so every block sees `shared/`, `types/`, `scripts/` and `.js`/`.mjs`, not only the two blocks where the gap was fou… — status: QUEUED
- section 4 row 9c (line 298) [queued] B-LIVE-READERS-CLOSED-TRADES (`#1108`, was `#668`) — Point live mode's balance, daily-loss and open-position reads at the table live writes — status: QUEUED
- section 4 row 9d (line 299) [queued] B-STRATEGY-SETTINGS-KNOBS (`#1109`) — Remove the per-strategy max-concurrent setting that nothing enforces — status: QUEUED
- section 4 row 9e (line 300) [queued] B-CLAMP-ESTIMAND-RESPEC (`#1110`) — Decide what Phase 25's ranker switch should measure — the old clamp number measured one scaling factor — status: QUEUED
- section 4 row 9g (line 302) [queued] B-M5D-HARNESS-CENSUS (`#1112`) — Audit the M5D test harness the same way the M5E one was audited — status: QUEUED
- section 4 row 9h (line 303) [queued] B-OPEN-POSITION-INDEX-TRUTH (`#1113`) — Make the code, the schema and the database agree on which unique index guards open positions — status: QUEUED
- section 4 row 10 (line 306) [queued] #628 — batch named at Step 1 — #628 — status: QUEUED
- section 4 row 14a (line 311) [in_progress] B-KRAKEN-PRIMARY-KEY-RESOLUTION (`#1076`, `#1146`) — Measure REST writes that replace a newer WebSocket side and break down the price-source funnel by Kraken symbol — status: STEP 5 COMPLETE — shared `2dbc2b568`, CI `45724236582` 4/4. Step 6 waits for a …
- section 4 row 14b (line 312) [queued] B-ONE-SYMBOL-TRANSLATOR (`#1176`) — One table of Kraken asset codes: today three separate tables translate Kraken's names (the shared canonicaliser, the symbol resolver, the pair-list service), a… — status: QUEUED
- section 4 row 17 (line 316) [in_progress] B-PRICE-SIDE-BY-JOB — B-PRICE-SIDE-BY-JOB — status: IN FLIGHT — per piece: `8a-P4c` incs 2-3 = row 3 `B-VTS-MARK-SIDE`, CLOSED 2026…
- section 4 row 31 (line 338) [queued] B-XSTOCK-LIVE-FEED — B-XSTOCK-LIVE-FEED — status: QUEUED
- section 4 row 34 (line 341) [queued] B-EQUITY-RECONNECT-STALL-TIMER — B-EQUITY-RECONNECT-STALL-TIMER — status: QUEUED
- section 4 row 36 (line 344) [queued] #506 — batch named at Step 1 — #506 — status: QUEUED
- section 4 row 37 (line 345) [queued] B-BOOK-SUBSCRIPTION-REACH — B-BOOK-SUBSCRIPTION-REACH — status: QUEUED
- section 4 row 38 (line 346) [queued] B-CRYPTO-MARK-AGE-GATE — B-CRYPTO-MARK-AGE-GATE — status: QUEUED — PRE-SPRINT stage 2, after row 2 (Kyle 2026-10-10)
- section 4 row 39 (line 347) [queued] #977 — batch named at Step 1 — #977 — status: QUEUED
- section 4 row 42 (line 350) [queued] B-DECIDED-INTENT-INDEX — B-DECIDED-INTENT-INDEX — status: QUEUED
- section 4 row 43 (line 351) [queued] B-POST-GRID-MUTATION-CENSUS — B-POST-GRID-MUTATION-CENSUS — status: QUEUED
- section 4 row 44 (line 352) [queued] plan row 7 — The VTS reads prices through the shared accessor — status: QUEUED
- section 4 row 45 (line 353) [queued] #1033 — batch named at Step 1 — #1033 — status: QUEUED
- section 4 row 48 (line 356) [queued] — batch named at Step 1 — Independent review of the pricing architecture (Codex) — status: QUEUED
- section 4 row 53 (line 372) [queued] B-TARGET-FABRICATION — B-TARGET-FABRICATION — status: QUEUED
- section 4 row 60 (line 393) [queued] B-INTENT-ENTRY-PARITY — B-INTENT-ENTRY-PARITY — status: QUEUED
- section 4 row 61 (line 394) [queued] B-GRID-LIVE-PATH-PARITY — B-GRID-LIVE-PATH-PARITY — status: QUEUED
- section 4 row 62 (line 395) [queued] — batch named at Step 1 — A resting order's deadline must run whether or not a price is usable — status: QUEUED
- section 4 row 63 (line 396) [queued] #630 — batch named at Step 1 — #630 — status: QUEUED
- section 4 row 65 (line 397) [queued] B-EXIT-TICKER-LEG-ADAPTER-SIDES — B-EXIT-TICKER-LEG-ADAPTER-SIDES — status: QUEUED
- section 4 row 67 (line 398) [queued] #204 — batch named at Step 1 — #204 — status: QUEUED
- section 4 row 68 (line 399) [queued] plan row 3h.b — Remove the second exit implementation — status: QUEUED
- section 4 row 69 (line 400) [queued] B-EXIT-LATCH-INVESTIGATION — B-EXIT-LATCH-INVESTIGATION — status: QUEUED
- section 4 row 70 (line 401) [queued] — batch named at Step 1 — Map EXIT_PATH_MACHINERY_AUDIT §10 items to their homes — status: QUEUED
- section 4 row 86 (line 420) [queued] plan row 8 — Fill-integrity detector — status: QUEUED
- section 4 row 87a (line 422) [queued] B-BALANCE-CORRECTNESS-PROOF (`#614`) — Prove the balance itself is right against the anchor events, first checking whether B-BALANCE-TRUTH (`#618`) already covered it — status: QUEUED
- section 4 row 89 (line 424) [queued] B-IMPLEMENTATION-SHORTFALL — B-IMPLEMENTATION-SHORTFALL — status: QUEUED
- section 4 row 90 (line 425) [queued] B-GRID-REFUSAL-RATE — B-GRID-REFUSAL-RATE — status: QUEUED
- section 4 row 111 (line 454) [queued] #513 — batch named at Step 1 — #513 — status: QUEUED
- section 4 row 112 (line 455) [queued] B-DECISION-INSTANT-QUOTE — B-DECISION-INSTANT-QUOTE — status: QUEUED
- section 4 row 113 (line 456) [queued] B-EXIT-DECISION-RUNG-STAMP — B-EXIT-DECISION-RUNG-STAMP — status: QUEUED
- section 4 row 118 (line 461) [queued] #1072 — batch named at Step 1 — #1072 — status: QUEUED
- section 4 row 124a (line 469) [queued] B-AMR-INPUT-INTEGRITY-ARC (`#600`, `#604` leg A, `#608`, `#… — Correct what the AMR observes, so it learns correctly while it stays watch-only — status: QUEUED
- section 4 row 124b (line 470) [queued] P19-B-DROUGHT-2 (`PHASE_19_PLAN.md:23`; roadmap `25-5`) — Fix the learning-data defects found in the 2026-08 drought work, and run the observational decision gate's seven untriggered items — status: QUEUED
- section 4 row 124c (line 471) [queued] B-NEWS-ALTDATA-LAYER (`STRATEGIC_DIRECTIONS_AND_AI_EDGE.md`… — Capture news and on-chain inputs per decision, so a news score can later be tested as a ranking input — status: QUEUED
- section 4 row 135b (line 491) [queued] B-CONCENTRATION-SCORE-UNITS — Rebuild the correlation-concentration score so it measures what it claims — status: QUEUED
- section 4 row 148c (line 511) [queued] `#399` (b) — Size by fractional Kelly on the calibrated pWin — status: QUEUED
- section 4 row 154a (line 519) [queued] B-MAKER-PFILL-CALIBRATION (`#738`) — Maker fill probability: replace the 0.50 assumption with the measured rate — status: QUEUED
- section 4 row 156 (line 526) [queued] roadmap 19-11 — batch named at Step 1 — 19-11 §19.1 Paper Trading Run The act of actually running paper-ac — status: QUEUED
- section 4 row 166 (line 550) [queued] #692 — batch named at Step 1 — #692 — status: QUEUED
- section 4 row 176 (line 563) [queued] #296 — batch named at Step 1 — #296 — status: QUEUED
- section 4 row 183a (line 577) [queued] B-MAKER-CANCEL-ON-DROP (`#1103`) — Cancel the venue order when an unfilled maker is dropped — status: QUEUED
- section 4 row 183b (line 578) [in_progress] B-LOSS-WINDOW-OPERATOR-CLOSES (`#1154`) — Keep operator closes (the paper reset's 'reset') out of the kill switch's daily loss count by their label, not only by the session start — status: STEP 7 OPEN — base fix deployed. Coltrane approved the proof contract with ride…
- section 4 row 183b1 (line 579) [queued] B-KILLSWITCH-REANCHOR-WINDOW (`#1171`) — The kill switch's loss window must notice a balance re-anchor that comes with no closes: the paper safety-net re-anchor (`reanchorToLive('paper','auto_divergen… — status: QUEUED
- section 4 row 183b2 (line 580) [queued] B-CLOSE-REASON-TYPED-WRITER (`#1172`) — A trade's close reason is free text a caller can set (`routes.ts:12660`, from the request body) while trade analytics read it as a fixed label (`routes.ts:1301… — status: QUEUED
- section 4 row 183b3 (line 581) [queued] B-RESET-POSITIONS-MODE-FENCE (`#1174`) — Audit and fence the Clear Data, Clear Trades and C14 validation-start position deletes so paper cleanup preserves live mode rows. The open-positions table now … — status: QUEUED
- section 4 row 183c (line 582) [queued] B-SIZING-SLIP-DETECTOR (`#1155`) — Notice a mistyped max position % (e.g. 0.5 for 5) in paper and live — nothing does since the size alert was removed — status: QUEUED
- section 4 row 189a (line 589) [queued] B-XSTOCK-BOOK-LADDER (`#949`, decision D3 of `PRICING_DECIS… — Subscribe the xStock 20-level order book when our trade size outgrows top-of-book — status: QUEUED — TRIGGER, not a date
- section 4 row 192 (line 592) [queued] B-KRAKEN-FEE-WATCH — B-KRAKEN-FEE-WATCH — status: QUEUED
- section 4 row 194 (line 599) [queued] — batch named at Step 1 — Confirm the live fee schedule — status: QUEUED
- section 4 row 196 (line 601) [queued] roadmap 21-3b — batch named at Step 1 — 21-3b (NEW, P19-B6.9 2026-06-30 — RUNNING_ISSUES #398/#396): calib — status: QUEUED
- section 4 row 196a (line 602) [queued] B-XSTOCK-ATR-RECORD — B-XSTOCK-ATR-RECORD — status: QUEUED

## 2. Pre-sprint rows

- stage 00 — data truth first (Kyle 2026-11-04, KD-2) order 2 (line 18) B-XSTOCK-BAR-AVAILABILITY — status: 🟨 IN OBSERVATION — Step 10 complete 20… — waiting on: data — R2prime starts 2026-11-30T01:00Z; final gate 2026-12…
- stage 0 — reset safety order 1 (line 25) B-LOSS-WINDOW-OPERATOR-CLOSES — plan row 183b — status: row — waiting on: nothing
- stage 1 — feed truth under the exits order 2 (line 28) B-KRAKEN-PRIMARY-KEY-RESOLUTION — plan row 14a — status: row — waiting on: nothing
- stage CC-C list order 2 (line 51) B-COST-ENV-CAPTURE: a capture-only table recording broad market friction (fee, spread, sl… — status: STEP 1 of 11 (2026-12-03; scope `Scope … — waiting on: KD-121 replay
- stage 2 — exit, in order order 2 (line 55) B-XSTOCK-BID-TRIGGER-RELAND — plan row 2 — status: row — waiting on: CC-C ((4b) deployed 2026-11-04 12:13Z — Step 7 PASS, Step 8…
- stage 2 — exit, in order order 4 (line 57) B-CRYPTO-MARK-AGE-GATE — plan row 38 — status: row — waiting on: nothing
- stage 2 — exit, in order order 5 (line 58) B-EXIT-TICKER-LEG-ADAPTER-SIDES — plan row 65 — status: row — waiting on: nothing
- stage 2 — exit, in order order 6 (line 59) B-STALE-BOOK-DEPTH-REFUSAL — plan row 8b — status: row — waiting on: nothing
- stage 2 — exit, in order order 7 (line 60) B-EXIT-DECISION-RUNG-STAMP — plan row 113 — status: row — waiting on: nothing
- stage 2 — exit, in order order 9 (line 62) [C3] with row 62 — plan row 62 — status: row — waiting on: nothing
- stage 4 — paper truth order 1 (line 69) B-OPEN-REFUSAL-DURABLE-ROW — plan row 8a — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-C) order 3 (line 85) B-PRICE-SIDE-BY-JOB — plan row 17 — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-C) order 5 (line 87) B-VTS-REST-DEADLINE (was the valve's increment 2) — plan row 4b — status: row — waiting on: nothing

## 3. Task list

task-list: UNPARSEABLE (| plan row | batch | where it stands (2026-09-30) |)

First table, verbatim:

| plan row | batch | where it stands (2026-09-30) |
|---|---|---|
| 13 | `B-OHLC-FRAME-GUARD` (`#1028`) | ✅ CLOSED 2026-11-06 — Step 11 CONFIRMED by Langston (`Batch Completion/B_OHLC_FRAME_GUARD_COMPLETION_REPORT.md`) |
| 16 | `F-G-1` reopened (`#1031`) = `B-OHLC-WRITE-ORDER` | ✅ CLOSED 2026-11-06 — `Batch Completion/F_G_1_COMPLETION_REPORT.md` |
| 17 · 3 · 2 | `B-PRICE-SIDE-BY-JOB` | `8a-P4c` incs 2-3 (row 3) CLOSED 2026-11-06 (Step 11 confirmed by Langston); 8c first-week verdict **NO-RESULT, no stop trigger, operational hold discharged** (`34fec1121`). OFF-removal Phase A proved at `5ecd7ee24`. Phase B (+ follow-up 1) DEPLOYED `dffd30c0e` 2026-12-02 (restart 719); Step 8 PROCEED (Discord `1577658914516901961`); Step 10 governance 2026-12-02 (cutover gate retired `6e74c4b59`; `dt-deploy` installed at `76f80739b`, `#1004`); **Step 11 CONFIRMED, Phase B CLOSED** (Discord `1577719557991309354`); natural crypto `sided` stamp carried by alert `db22b96b` (owner CC-C). Next: the KD-121 bounded replay. `8d` CLOSED 2026-11-07 (absorbed by `8a-P3`, Langston); KD-19 (b)/(c) exit leg **DONE — Step 11 confirmed by Langston 2026-11-13**, including the P-8e split between fills against visible bids and estimated fills (Step 9 event met: first live unpriced close carries no `exitWalk`; record progress report §9.11); KD-121 places the bounded VTS replay proof after full 8c OFF-removal and before the remaining KD-19 entry increment, with dated xStock reads and higher-priority open-trade or faulty-close work protected. The xStock exit half is row 2. #1250 midnight report repair Step 11 confirmed at `fc0aaa3e2`. |
| CC-C list 1 | `B-DB-REGIME-ENUM-ALIGN` (`#1263`) | ✅ CLOSED 2026-12-01 — Step 11 CONFIRMED by Langston at `3af7261dd`. KD-121 placed the replay proof; KD-142 placed typed cost capture (CC-C list 2, below) and the dormant-code cleanup (after-live list). Report `Batch Completion/B_DB_REGIME_ENUM_ALIGN_COMPLETION_REPORT.md` |
| row 17 return order | `B-VTS-RESTART-REPLAY-PROOF` (KD-121, `#1263`) | ✅ CLOSED 2026-12-04 — B7 valid on restart 721, Langston Step-11 confirmed with amendment. Report `Batch Completion/B-VTS-RESTART-REPLAY-PROOF_COMPLETION_REPORT.md`. B5 waits on Kyle's list |
| CC-C list 2 | `B-COST-ENV-CAPTURE` (`#1263` pack row 9's replacement) | STEP 2 of 11 (pre-audit and plan) — scope `bd0086a29`. KD-142 (Kyle 2026-12-01): right after the KD-121 saved VTS restart replay in the row-17 return order, ahead of rows 124b/124c and B-XSTOCK-ATR-RECORD. A capture-only table of broad market friction (fee, spread, slippage) per asset class, with units, paper/live mode, provenance and its own retention; no sizing, DSE or ranking consumer. Proposal `824a254f2`. |
| Stage 00 order 2 | `B-XSTOCK-BAR-AVAILABILITY` (`#707`) | 🟨 IN OBSERVATION — Step 10 complete 2026-11-24; exact aggregate `e3a96a8126f0` live, R2prime starts 2026-11-30T01:00Z and first due grade is 2026-12-10T00:15Z; progress report `Batch Completion/B_XSTOCK_BAR_AVAILABILITY_PROGRESS_REPORT.md`; nonblocking, return for evidence decision + Step 11 |
| 14 · 15 | `B-REST-SIDES-TO-CACHE`, `B-BOOK-STATE-RESTART-DURABLE` | Row 14: ✅ CLOSED 2026-11-06 — Step 11 CONFIRMED by Langston (`Batch Completion/B_REST_SIDES_TO_CACHE_COMPLETION_REPORT.md`). Row 15: ✅ CLOSED 2026-11-06 (Step 11 confirmed by Langston) |
| 9 | `B-SIZING-DEC-RESTORE` | ✅ CLOSED 2026-10-09 (Step 11 CONFIRMED by Langston 2026-10-09 07:42Z) |
| 40 | `B-XSTOCK-SESSION-FRESHNESS` | ➕ KD-48 (2026-11-06): the weekly xStock opportunity-loss watch is an item of this batch, CC-A building it (spec §20 of the registration). P1b `B-ENTRY-CONSUMPTION-FRESHNESS` ✅ CLOSED 2026-10-15: deployed `3a2cd4ee5`, Coltrane Step 11 confirmed at `c3c8d7ce1`. Umbrella residual alert/exit/dedupe work remains separately placed. |
| P1c | `B-CLASS-LEG-FILL-MODE` (`#1170` + `[C3]`) | ✅ CLOSED 2026-10-15; final runtime `30af855f2`, Coltrane Step-11 confirmed at `c8c185e63`, CI `38778491511` four of four; no observation or deployment hold. (`B-PRICE-FEED-TRUTH` closed 2026-11-06.) |
| — | `F-G-2` | ✅ closed as absorbed into `B-PRICE-SIDE-BY-JOB` (2026-09-28, `0ccad12f5`) |
| Stage 1 | `B-PRICE-FEED-TRUTH` (`#1047`, `#1076`, `#1146`, `#1173`) | ✅ CLOSED 2026-11-06 at Step 10 (I2 + I3 live 2026-10-10, Coltrane-approved 2026-10-15; I1 shipped as `B-PRICE-STALENESS-BOUND`, I4 moved to row 31) — `Batch Completion/B_PRICE_FEED_TRUTH_COMPLETION_REPORT.md`; Step 11 APPROVED by Langston 2026-11-06 |
| Stage 00 order 6 | `B-BALANCE-SESSION-PAIRING` (`#618` sizing/exposure leg) | ✅ CLOSED 2026-11-10 — deployed `e0e68dfdb`; Coltrane CONFIRMED Step 8 at exact corrected ref `368b60401` and Step 11 at exact ref `391ba05d5`; CI `42874563623` four of four. §4a closed PARTIAL; four named `#618` follow-ups plus the corrected proof method remain placed under row 87a. |
| Plan row 87a | `B-BALANCE-CORRECTNESS-PROOF` (`#614`, `#618`, `#620`) | QUEUED — now explicitly owns the four residual `#618` items: automatic-anchor semantics under KD-34, audit-cast removal, canonical retention-key resolution, and a persistent money-held refusal page; its proof must also distinguish candidates eligible to reach the balance guardrail from upstream capacity blocks. |

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-183 (2026-12-03) [LAST 48 H] status ACKED - CC-C 2026-12-03 ~22:0… [also: Langston, Coltrane] — **The xStock bar-history intake must recover from a fail-stop on its own, with no person or session watching for it and restarting it (Kyle directed; sets the done-test for KD-182 item 2).** Kyle's e…
- KD-182 (2026-12-03) [LAST 48 H] status ACKED - CC-C 2026-12-03 ~22:0… [also: Langston, Coltrane] — **The xStock bar-history intake is restarted now (amends KD-181's "no repair now"), and the crew finds out why it did not recover automatically and fixes that.** Evidence PM put to Kyle at ~21:50Z: a…
- KD-181 (2026-12-03) [LAST 48 H] status ACKED - Coltrane 21:42:51Z, C… [also: Coltrane, Langston] — **Coltrane stays on GPT-6.2-Astra at ultra until the KD-180 review and its iteration with Langston are complete (Kyle directed, amends KD-180, which had Sol restored once r2 was pushed). The xStock b…
- KD-179 (2026-12-03) [LAST 48 H] status DECIDED - sent to ANALYST 202… [also: Langston] — **The Opening Range retest covers every product the study named, over all retained history (Kyle directed, widens KD-178).** Products from the R-KRAKEN-OPENING-RANGE intent (KD-130): SPYx and QQQx sp…
- KD-178 (2026-12-03) [LAST 48 H] status DECIDED - sent to ANALYST 202… [also: Langston] — **ANALYST runs the Opening Range backtest on the S&P 500 and Nasdaq xStock perpetual futures now (Kyle directed, an exception to KD-177's hold).** Products PF_SPYXUSD and PF_QQQXUSD; the R-KRAKEN-OPE…
- KD-171 (2026-12-03) [LAST 48 H] status ACTIVE — ACK CC-INFRA pending — **Kyle directed: the backtest he wants to see now is the Opening Range backtest (row 19a, R-KRAKEN-OPENING-RANGE, Infra Claude), not the xStock retrospective backtest. KD-170 is changed accordingly: …
- KD-170 (2026-12-03) [LAST 48 H] status SUPERSEDED by KD-171 ~15:45Z … — **Kyle directed (not an approval): exception to the usage stop at 93% weekly. ANALYST Claude (CC-C) wakes now to run the xStock retrospective backtest (KD-164, KD-169), for the period with recorded d…
- KD-169 (2026-12-03) [LAST 48 H] status ACKED - RECORDED — relay to C… [also: Coltrane] — **Timing correction to KD-161/164/165/166. (1) Row 196a (B-XSTOCK-ATR-RECORD, the ATR capture and routing) must be done before the FORWARD study, the new trades that the ongoing calibration observati…
- KD-165 (2026-12-03) [LAST 48 H] status ACKED - CC-C 2026-12-03 ~23:1… [also: Langston, Coltrane] — **Row 196a (B-XSTOCK-ATR-RECORD, CC-C) widens from capture-only to routing: the decision-time ATR the system already computes (MCE, stored on every evaluation since 2026-06-01) is carried into every …
- KD-164 (2026-12-03) [LAST 48 H] status DECIDED [also: Coltrane, Langston] — **Backtesting may use an xStock ATR recomputed from stored price bars for the period before decision-time ATR was captured. It is carried as its own named variable (recomputed, not as-seen), with the…
- KD-162 (2026-12-03) [LAST 48 H] status DECIDED: TEC to cleanup; VTS … [also: Coltrane] — **The TEC settings showing blank (NaN%) on the Diagnostics tab is a display-only fault and waits for the cleanup phase. The VTS not saving enough to rebuild its pair ranking (ANALYST's replay-gaps it…
- KD-161 (2026-12-03) [LAST 48 H] status DECIDED in principle; positio… [also: Coltrane] — **If the calibration study needs decision-time xStock ATR to run properly, capturing it in paper (row 196a, B-XSTOCK-ATR-RECORD) is done BEFORE the study starts, not at the end of ANALYST's queue as …
- KD-142 (2026-12-01) [LAST 48 H] status ACKED — **#1263 placements: (1) B-COST-ENV-CAPTURE, the typed capture-only cost-environment table (fees, spread, slippage per asset class; no sizing, DSE or ranking consumer), is ANALYST's next item right af…
- KD-140 (2026-12-01) [LAST 48 H] status DECIDED — **Return to Claude. Keep Coltrane available by name as a second reviewer.** The on-duty PM checks progress and all four approved plans hourly, keeps the task lists and register current, sends owners …
- KD-139 (2026-12-01) [LAST 48 H] status DECIDED — crew receipt and ex… [also: Coltrane] — **Approve one bounded private Opening Range evidence sample on the existing DawnTrader staging server.** INFRA Codex may perform one reviewed five-minute read of recorded price, volume and decision-t…
- KD-138 (2026-11-30) status DECIDED — publication and rol… — **Use the DawnTrader Study Framework as the canonical first reference for studies and planned evaluations of systems, strategies and methods.** Register the test and decision rules before results, pr…
- KD-122 (2026-11-26) status IN PLAN — **Queue `B-XSTOCK-HOLIDAY-CALENDAR` (#392) in sprint Wave B2, row 166b1, immediately after Weekend Posture row 166b. NEW owns the cross-mode change, with ANALYST for VTS verification, OLD for Live Mo…
- KD-121 (2026-11-25) status DECIDED — owner ACKed the con… — **Place ANALYST's bounded restart-replay proof immediately after full 8c OFF-removal and before the remaining KD-19 entry increment.** The reviewer agreed the 24-hour saved VTS trade/outcome replay t…
- KD-120 (2026-11-25) status ACKED — OLD recorded release — **Release OLD's inherited B-UNIVERSE-REFRESH-ACTS Step 6 staging hold if its originating condition has cleared.** The Nov 8 database-migration sequencing restriction must be traced and checked agains…
- KD-119 (2026-11-24) status DECIDED — investigation/no-de… [also: Coltrane] — **Do not delete any of B-DB-REGIME-ENUM-ALIGN's twelve dormant components yet. ANALYST owns a provenance and data-continuity investigation, reviewed by Coltrane, before the group recommends a disposi…
- KD-113 (2026-11-22) status DECIDED — **KD-75 restated and made always-loaded: a pause is not a stop.** During any wait (observation window, xStock trading, reviewer, timed read) the owner arms what the wait needs, moves to its next agre…
- KD-110 (2026-11-22) status DECIDED — **`B-DB-REGIME-ENUM-ALIGN`, owner ANALYST Claude (CC-C list 1): align the database's allowed regime names with the five canonical regimes before live mode, with regime names, pattern types and strate…
- KD-106 (2026-11-20) status DECIDED — **Weekly Claude usage rule (replaces KD-99's 90% line): at 85% weekly, PM tells every session to finish what it is working on and reach a clean stop (pm-usage-stop); everyone is stopped by 90% (endin…
- KD-105 (2026-11-20) status DECIDED — **`B-XSTOCK-ATR-RECORD`, owner ANALYST Claude: the xStock path drops ATR before the paper position is saved (xStock 0 of 7 carry it, crypto 5 of 5); a bug investigation first. Placed at the END of AN…
- KD-99 (2026-11-16) status REPLACED by KD-106 — **This week's Claude usage stop line is 90% (raised from 85%).** Sessions keep working, reach a safe stopping point as 90% nears, then everything that bills Claude stops (pm-usage-stop) while Kyle de…
- KD-98 (2026-11-16) status DECIDED — **Amends KD-92: a session may verify any KD row against Kyle's own words in the PM Claude transcript (path in the row) and act on it without asking him again.** The safety-rule exceptions stay (creat…
- KD-95 (2026-11-16) status DECIDED — **Delegated to the crew, not Kyle: (a) which scheduled jobs should stop or keep running through a database outage (the six self-locking sites, ANALYST's #691 area) is decided by the owning session wi…
- KD-92 (2026-11-16) status DECIDED — **Kyle's decisions given to PM Claude bind the crew: a session acts on a KD row in this ledger (Kyle's verbatim, time, chat) without asking Kyle again in its own chat.** Stated limit: the Claude safe…
- KD-91 (2026-11-16) status DECIDED — **Switch crypto fully onto real prices: turn on 8c (`level_basis.crypto_birth_sided_enabled`), so a new crypto signal's stop and target are built from the price we could actually trade at, not the mi…
- KD-84 (2026-11-15) status DECIDED — **NEW Claude investigates the ready-to-buy pool collapse now** (weekday median 30-145 signals Oct 12-Nov 6, 1-2 from Nov 9; before B-ENTRY-GATE incs A/B; lead, untested: the 11-08 01:31Z deploy that …
- KD-75 (2026-11-13) status RELAYED — **A timed observation never leaves an owner idle.** After safely arming the boundary capture or watcher, the owner moves to its next independent recorded batch; if the nominal next item depends on th…
- KD-73 (2026-11-12) status RELAYED [also: PM Codex] — **Preserve KD-57, O3, the active strong_bull_trend xStock observation and every live setting. Add `R-SBT-XSTOCK-PUBLISHED-BASELINE` as a named prerequisite to sprint row 129 / roadmap 25-17 and as a …
- KD-71 (2026-11-10) status IN WORK [also: PM Codex] — **Keep the Codex crew working until the weekly account meter reaches 92% used, then stop all Codex-side allowance consumers at safe boundaries and keep them stopped through the weekly reset. PM Codex…
- KD-64 (2026-11-09) status DECIDED — **The whole building crew switches to ChatGPT (Codex) now, not after PM Codex is built, because the Claude crew is stopped until the 11-12 23:00Z reset. OLD Codex builds PM Codex first and coordinate…
- KD-48 (2026-11-06) status ACKED (CC-A ~11:1xZ, CC-C ~11… — **#441, Kyle's July xStock capture-rate condition: option A.** The weekly xStock opportunity-loss watch is built as an item of ANALYST's `B-XSTOCK-SESSION-FRESHNESS` (row 3b.f-c), CC-A building it, C…
- KD-43 (2026-11-05) status IN PROGRESS — **Every batch closes with proper and complete governance. PM Claude checks each completion report's governance-files-changed list against the batch's class doc set (`workflow-10-governance`) before c…
- KD-36 (2026-11-05) status DECIDED — **Trailing exits and break-even exits stay OFF in paper mode and the VTS until after live mode is running normally; work on them waits until then.** The dormant VTS-to-paper trailing write (`PRICING_…
- KD-34 (2026-11-05) status DECIDED — **Technical decisions are made by the owning session + Langston + Coltrane to consensus, on a full provenance pack PM Claude assembles (original intent back to the pre-governance records, what is bui…
- KD-19 (2026-11-04) status ACKED — VTS exit pricing matches paper: (a) finish VTS xStock exits on the real sell side instead of the midpoint; (b) book VTS exits with the same order-book walk paper uses, not the single best price; (c) …
- KD-18 (2026-11-04) status ACKED — `#914` keeps its slot; first confirm what the VTS now books at exit (exit-pricing work), so the cost study measures real slippage instead of assuming it.
- KD-8 (2026-11-04) status ACKED — The fix for the paper balance snapping back to $820 at each restart (`B-BALANCE-SESSION-PAIRING`) moves up to straight after the five front fixes.
- KD-4 (2026-11-04) status IN PLAN — **Kyle works through PM Claude; PM Claude relays decisions, records them here and makes sure they are implemented where and when agreed.**
- KD-2 (2026-11-04) status ACKED — **Five data-truth fixes lead the pre-sprint table, in order:** (1) finish the crypto price-feed watchdog; (2) finish the xStock bar check; (3) new batch, guard the shared database connections, owner …

## 5. Plan vs task list disagreements

NOT COMPARABLE: the task list is UNPARSEABLE, so nothing was compared (this is not an agreement).


## Push-back by candidate position

Ranking used: open trades, faulty closes, calibration data, KD-2 data truth, then everything else. Items are read from sections 1-4 above; effects are inferred from them (hypotheses), not measured.

### P1 deploy Dec 4 06:00-12:00Z
1. Open trades: a restart lands with positions open, but entries are gated off (outside 14:30-21:00Z), so no new entry is caught mid-restart. Row 183b (loss-window operator closes, Step 7 open) is not delayed.
2. Faulty closes: pushes back least. Rows 2 (xStock bid-trigger, in progress), 4b and 14a (both Step 5 complete, Step 6 waiting for a deploy) reach staging about 15 h sooner than P2.
3. Calibration data: the ANALYST answer is due by 06:00Z, so P1 risks a deploy before the answer. Rows 196a/KD-165/KD-169 (ATR before the forward study) and the KD-121 replay (closed today, restart 721) are not carried by a restart. B-COST-ENV-CAPTURE is capture-only and its stage is unsettled (see below), so it likely cannot ride.
4. KD-2 data truth: row 4b and 14a are feed-truth measurement; earlier deploy starts their capture sooner. The xStock bar-availability R2prime observation (first grade Dec 10) is unaffected unless the restart interrupts the intake (KD-182/183 are open).
5. Everything else: rows waiting on the deploy slot (Step 6) proceed. Risk: no ride decision from inc D.

### P2 after 21:00Z Dec 4
1. Open trades: pushes back most here. 21:00Z is near the Friday xStock close and weekend shutdown (hypothesis from rule 17), so a restart lands on weekend-boundary state with positions open.
2. Faulty closes: rows 2, 4b and 14a wait roughly 9-15 h more, and into the weekend.
3. Calibration data: ANALYST's answer is already in, so the ride decision is known; the capture start for any rider slips by the same delay.
4. KD-2 data truth: feed-truth measurement from rows 4b and 14a starts later, so less weekday data is captured before the weekend.
5. Everything else: Step 6 rows queue behind the weekend.

### Record inconsistency
B-COST-ENV-CAPTURE shows STEP 1 of 11 (section 2) and STEP 2 of 11 (section 3). The item text says Step 4.
