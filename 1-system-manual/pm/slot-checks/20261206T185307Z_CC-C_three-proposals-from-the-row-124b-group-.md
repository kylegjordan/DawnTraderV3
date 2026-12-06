# PM slot check — CC-C

- ref: origin/migration/aws-supabase
- ref-sha: f5eb3c29f856213910bbe3972835349ef50d15c6
- origin-head: f5eb3c29f856213910bbe3972835349ef50d15c6
- freshness: FRESH
- owner: CC-C
- item: Three proposals from the row 124b group decision KD-225 for Kyle's list: (a) investigate why the xStock scan cycle reaches its 25 s timeout and what an overrun costs; (b) investigate event-loop stalls up to 74 s, clustered; (c) add the O-34(a) log line at the eval-cycle site
- generated: 2026-12-06T18:53:07.225Z

## 1. Open plan rows (plan order)

- section 4 row 1t (line 265) [queued] B-RTB-STALE-LEVELS (`#1168`) — ~~FOLDED 2026-10-07 into row 59 B-ENTRY-LEVEL-RECHECK (the same gap, placed by Langston 2026-09-18) — `#1168` am. 2~~ A queued signal must not open after the p… — status: QUEUED
- section 4 row 2 (line 266) [in_progress] B-XSTOCK-BID-TRIGGER-RELAND — B-XSTOCK-BID-TRIGGER-RELAND — ONE BATCH (Kyle 2026-10-09): xStock trades open and close only where a real trade could — status: ⏳ OPEN — 2026-11-28: retained-ring increment 1 and #961 completed Step 5 (share…
- section 4 row 3b (line 285) [queued] B-VTS-BOOKING-REFUSAL-VISIBILITY — Make the VTS entry-booking refusals visible: the five reasons a VTS entry or twin is refused at booking (a resting maker already marketable, no usable ask, an … — status: QUEUED
- section 4 row 4b (line 290) [in_progress] B-VTS-REST-DEADLINE (`#1073`; was the valve's increment 2, … — Measure whether a paper maker rest can fill after its deadline while a price is refused: persist placement time and deadline beside the fill, then measure the … — status: STEP 5 COMPLETE — shared `ee5d5a46c`, CI `45877237324` 4/4. Step 6 waits for a …
- section 4 row 4c (line 291) [queued] B-SHADOW-HOLD-CLOCK (`#1144`) — Decide whether the VTS shadow lane's 48 h hold should pause while xStock is shut: on wall-clock time a Friday-afternoon open gets about 3 h of market exposure … — status: QUEUED
- section 4 row 8 (line 295) [queued] — batch named at Step 1 — Define 'comfortable in paper' in numbers — status: QUEUED
- section 4 row 8a (line 296) [queued] B-OPEN-REFUSAL-DURABLE-ROW (`#1083`) — An open refused at the fill stage leaves a durable record — status: QUEUED
- section 4 row 8b (line 297) [queued] B-STALE-BOOK-DEPTH-REFUSAL (`#1085`) — Depth-gate refusals that come from our own stale book cache, not the venue — status: QUEUED
- section 4 row 9b (line 300) [queued] B-SETTINGS-REAL-TYPE (`#1106`) — Give the settings builder its real type — 24 fields code reads are never set — status: QUEUED
- section 4 row 9b1 (line 301) [queued] B-SIZING-FENCE-WALK-WIDEN (`#1182`) — Widen the sizing deletion fence's file walk so every block sees `shared/`, `types/`, `scripts/` and `.js`/`.mjs`, not only the two blocks where the gap was fou… — status: QUEUED
- section 4 row 9c (line 302) [queued] B-LIVE-READERS-CLOSED-TRADES (`#1108`, was `#668`) — Point live mode's balance, daily-loss and open-position reads at the table live writes — status: QUEUED
- section 4 row 9d (line 303) [queued] B-STRATEGY-SETTINGS-KNOBS (`#1109`) — Remove the per-strategy max-concurrent setting that nothing enforces — status: QUEUED
- section 4 row 9e (line 304) [queued] B-CLAMP-ESTIMAND-RESPEC (`#1110`) — Decide what Phase 25's ranker switch should measure — the old clamp number measured one scaling factor — status: QUEUED
- section 4 row 9g (line 306) [queued] B-M5D-HARNESS-CENSUS (`#1112`) — Audit the M5D test harness the same way the M5E one was audited — status: QUEUED
- section 4 row 9h (line 307) [queued] B-OPEN-POSITION-INDEX-TRUTH (`#1113`) — Make the code, the schema and the database agree on which unique index guards open positions — status: QUEUED
- section 4 row 10 (line 310) [queued] #628 — batch named at Step 1 — #628 — status: QUEUED
- section 4 row 14b (line 316) [queued] B-ONE-SYMBOL-TRANSLATOR (`#1176`) — One table of Kraken asset codes: today three separate tables translate Kraken's names (the shared canonicaliser, the symbol resolver, the pair-list service), a… — status: QUEUED
- section 4 row 17 (line 320) [in_progress] B-PRICE-SIDE-BY-JOB — B-PRICE-SIDE-BY-JOB — status: IN FLIGHT — per piece: `8a-P4c` incs 2-3 = row 3 `B-VTS-MARK-SIDE`, CLOSED 2026…
- section 4 row 31 (line 342) [queued] B-XSTOCK-LIVE-FEED — B-XSTOCK-LIVE-FEED — status: QUEUED
- section 4 row 34 (line 345) [queued] B-EQUITY-RECONNECT-STALL-TIMER — B-EQUITY-RECONNECT-STALL-TIMER — status: QUEUED
- section 4 row 36 (line 348) [queued] #506 — batch named at Step 1 — #506 — status: QUEUED
- section 4 row 37 (line 349) [queued] B-BOOK-SUBSCRIPTION-REACH — B-BOOK-SUBSCRIPTION-REACH — status: QUEUED
- section 4 row 38 (line 350) [queued] B-CRYPTO-MARK-AGE-GATE — B-CRYPTO-MARK-AGE-GATE — status: QUEUED — PRE-SPRINT stage 2, after row 2 (Kyle 2026-10-10)
- section 4 row 39 (line 351) [queued] #977 — batch named at Step 1 — #977 — status: QUEUED
- section 4 row 42 (line 354) [queued] B-DECIDED-INTENT-INDEX — B-DECIDED-INTENT-INDEX — status: QUEUED
- section 4 row 43 (line 355) [queued] B-POST-GRID-MUTATION-CENSUS — B-POST-GRID-MUTATION-CENSUS — status: QUEUED
- section 4 row 44 (line 356) [queued] plan row 7 — The VTS reads prices through the shared accessor — status: QUEUED
- section 4 row 45 (line 357) [queued] #1033 — batch named at Step 1 — #1033 — status: QUEUED
- section 4 row 48 (line 360) [queued] — batch named at Step 1 — Independent review of the pricing architecture (Codex) — status: QUEUED
- section 4 row 53 (line 376) [queued] B-TARGET-FABRICATION — B-TARGET-FABRICATION — status: QUEUED
- section 4 row 60 (line 398) [queued] B-INTENT-ENTRY-PARITY — B-INTENT-ENTRY-PARITY — status: QUEUED
- section 4 row 61 (line 399) [queued] B-GRID-LIVE-PATH-PARITY — B-GRID-LIVE-PATH-PARITY — status: QUEUED
- section 4 row 62 (line 400) [queued] — batch named at Step 1 — A resting order's deadline must run whether or not a price is usable — status: QUEUED
- section 4 row 63 (line 401) [queued] #630 — batch named at Step 1 — #630 — status: QUEUED
- section 4 row 65 (line 402) [queued] B-EXIT-TICKER-LEG-ADAPTER-SIDES — B-EXIT-TICKER-LEG-ADAPTER-SIDES — status: QUEUED
- section 4 row 67 (line 403) [queued] #204 — batch named at Step 1 — #204 — status: QUEUED
- section 4 row 68 (line 404) [queued] plan row 3h.b — Remove the second exit implementation — status: QUEUED
- section 4 row 69 (line 405) [queued] B-EXIT-LATCH-INVESTIGATION — B-EXIT-LATCH-INVESTIGATION — status: QUEUED
- section 4 row 70 (line 406) [queued] — batch named at Step 1 — Map EXIT_PATH_MACHINERY_AUDIT §10 items to their homes — status: QUEUED
- section 4 row 86 (line 425) [queued] plan row 8 — Fill-integrity detector — status: QUEUED
- section 4 row 87a (line 427) [queued] B-BALANCE-CORRECTNESS-PROOF (`#614`) — Prove the balance itself is right against the anchor events, first checking whether B-BALANCE-TRUTH (`#618`) already covered it — status: QUEUED
- section 4 row 89 (line 429) [queued] B-IMPLEMENTATION-SHORTFALL — B-IMPLEMENTATION-SHORTFALL — status: QUEUED
- section 4 row 90 (line 430) [queued] B-GRID-REFUSAL-RATE — B-GRID-REFUSAL-RATE — status: QUEUED
- section 4 row 111 (line 460) [queued] #513 — batch named at Step 1 — #513 — status: QUEUED
- section 4 row 112 (line 461) [queued] B-DECISION-INSTANT-QUOTE — B-DECISION-INSTANT-QUOTE — status: QUEUED
- section 4 row 113 (line 462) [queued] B-EXIT-DECISION-RUNG-STAMP — B-EXIT-DECISION-RUNG-STAMP — status: QUEUED
- section 4 row 118 (line 467) [queued] #1072 — batch named at Step 1 — #1072 — status: QUEUED
- section 4 row 124a (line 474) [queued] B-AMR-INPUT-INTEGRITY-ARC (`#600`, `#604` leg A, `#608`, `#… — Correct what the AMR observes, so it learns correctly while it stays watch-only — status: QUEUED
- section 4 row 124b (line 475) [queued] P19-B-DROUGHT-2 (`PHASE_19_PLAN.md:23`; roadmap `25-5`) — Fix the learning-data defects found in the 2026-08 drought work, and run the observational decision gate's seven untriggered items — status: QUEUED
- section 4 row 124c (line 476) [queued] B-NEWS-ALTDATA-LAYER (`STRATEGIC_DIRECTIONS_AND_AI_EDGE.md`… — Capture news and on-chain inputs per decision, so a news score can later be tested as a ranking input — status: QUEUED
- section 4 row 135b (line 496) [queued] B-CONCENTRATION-SCORE-UNITS — Rebuild the correlation-concentration score so it measures what it claims — status: QUEUED
- section 4 row 148c (line 516) [queued] `#399` (b) — Size by fractional Kelly on the calibrated pWin — status: QUEUED
- section 4 row 154a (line 524) [queued] B-MAKER-PFILL-CALIBRATION (`#738`) — Maker fill probability: replace the 0.50 assumption with the measured rate — status: QUEUED
- section 4 row 156 (line 531) [queued] roadmap 19-11 — batch named at Step 1 — 19-11 §19.1 Paper Trading Run The act of actually running paper-ac — status: QUEUED
- section 4 row 166 (line 555) [queued] #692 — batch named at Step 1 — #692 — status: QUEUED
- section 4 row 176 (line 568) [queued] #296 — batch named at Step 1 — #296 — status: QUEUED
- section 4 row 183a (line 582) [queued] B-MAKER-CANCEL-ON-DROP (`#1103`) — Cancel the venue order when an unfilled maker is dropped — status: QUEUED
- section 4 row 183b (line 583) [in_progress] B-LOSS-WINDOW-OPERATOR-CLOSES (`#1154`) — Keep operator closes (the paper reset's 'reset') out of the kill switch's daily loss count by their label, not only by the session start — status: STEP 7 OPEN — base fix deployed. Coltrane approved the proof contract with ride…
- section 4 row 183b1 (line 584) [queued] B-KILLSWITCH-REANCHOR-WINDOW (`#1171`) — The kill switch's loss window must notice a balance re-anchor that comes with no closes: the paper safety-net re-anchor (`reanchorToLive('paper','auto_divergen… — status: QUEUED
- section 4 row 183b2 (line 585) [queued] B-CLOSE-REASON-TYPED-WRITER (`#1172`) — A trade's close reason is free text a caller can set (`routes.ts:12660`, from the request body) while trade analytics read it as a fixed label (`routes.ts:1301… — status: QUEUED
- section 4 row 183b3 (line 586) [queued] B-RESET-POSITIONS-MODE-FENCE (`#1174`) — Audit and fence the Clear Data, Clear Trades and C14 validation-start position deletes so paper cleanup preserves live mode rows. The open-positions table now … — status: QUEUED
- section 4 row 183c (line 587) [queued] B-SIZING-SLIP-DETECTOR (`#1155`) — Notice a mistyped max position % (e.g. 0.5 for 5) in paper and live — nothing does since the size alert was removed — status: QUEUED
- section 4 row 189a (line 594) [queued] B-XSTOCK-BOOK-LADDER (`#949`, decision D3 of `PRICING_DECIS… — Subscribe the xStock 20-level order book when our trade size outgrows top-of-book — status: QUEUED — TRIGGER, not a date
- section 4 row 192 (line 597) [queued] B-KRAKEN-FEE-WATCH — B-KRAKEN-FEE-WATCH — status: QUEUED
- section 4 row 194 (line 604) [queued] — batch named at Step 1 — Confirm the live fee schedule — status: QUEUED
- section 4 row 196 (line 606) [queued] roadmap 21-3b — batch named at Step 1 — 21-3b (NEW, P19-B6.9 2026-06-30 — RUNNING_ISSUES #398/#396): calib — status: QUEUED
- section 4 row 196a (line 607) [in_progress] B-XSTOCK-ATR-RECORD — B-XSTOCK-ATR-RECORD — status: 🟦 STEP 7 of 11 (scope `Scope Files/B_XSTOCK_ATR_RECORD_SCOPE.md`, change-class…
- section 5 (line 620) B-COST-ENV-CAPTURE — closes: 2027-01-04 (retention read, alert `4a698c60`), after the 2026-12-05 weekend rea…

## 2. Pre-sprint rows

- stage 00 — data truth first (Kyle 2026-11-04, KD-2) order 2 (line 20) B-XSTOCK-BAR-AVAILABILITY — status: 🟨 IN OBSERVATION — Step 10 complete 20… — waiting on: data — R2prime starts 2026-11-30T01:00Z; final gate 2026-12…
- stage 0 — reset safety order 1 (line 27) B-LOSS-WINDOW-OPERATOR-CLOSES — plan row 183b — status: row — waiting on: nothing
- stage CC-C list order 2 (line 53) B-COST-ENV-CAPTURE: a capture-only table recording broad market friction (fee, spread, sl… — status: 🟦 OBSERVATION (Step 10 done 2026-12-04… — waiting on: KD-121 replay
- stage 2 — exit, in order order 2 (line 57) B-XSTOCK-BID-TRIGGER-RELAND — plan row 2 — status: row — waiting on: CC-C ((4b) deployed 2026-11-04 12:13Z — Step 7 PASS, Step 8…
- stage 2 — exit, in order order 4 (line 59) B-CRYPTO-MARK-AGE-GATE — plan row 38 — status: row — waiting on: nothing
- stage 2 — exit, in order order 5 (line 60) B-EXIT-TICKER-LEG-ADAPTER-SIDES — plan row 65 — status: row — waiting on: nothing
- stage 2 — exit, in order order 6 (line 61) B-STALE-BOOK-DEPTH-REFUSAL — plan row 8b — status: row — waiting on: nothing
- stage 2 — exit, in order order 7 (line 62) B-EXIT-DECISION-RUNG-STAMP — plan row 113 — status: row — waiting on: nothing
- stage 2 — exit, in order order 9 (line 64) [C3] with row 62 — plan row 62 — status: row — waiting on: nothing
- stage 4 — paper truth order 1 (line 71) B-OPEN-REFUSAL-DURABLE-ROW — plan row 8a — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-C) order 3 (line 87) B-PRICE-SIDE-BY-JOB — plan row 17 — status: row — waiting on: nothing
- stage 0 — clear the plates (CC-C) order 5 (line 89) B-VTS-REST-DEADLINE (was the valve's increment 2) — plan row 4b — status: row — waiting on: nothing

## 3. Task list

task-list: UNPARSEABLE (| # | item | when |)

First table, verbatim:

| # | item | when |
|---|---|---|
| 1 | Dated reads, protected: row 196a `B-XSTOCK-ATR-RECORD` Step 7 xStock cells after the 2026-12-07 reopen; alert `e0fbfef7` read; `B-XSTOCK-BAR-AVAILABILITY` grade (2026-12-10 00:15Z) then Step 11; KD-183 recovery drill (2026-12-10, after 00:45Z, before 14:45Z) | their dates |
| 2 | Row 124b READ-ONLY audit — first compatible slot before row 100 (after-124a clause waived for the audit only); returns the scope and cost of any capture shared with rows 112-113 and 152 to Kyle | **STARTED 2026-12-06, in the wait for item 1** |
| 3 | Row 17 KD-210 increment `xStock sided birth: levels + EV gate` | after row 196a closes, before KD-164's forward xStock study |
| 4 | Row 8 registration with Langston (consistent-profit definition, downside contract) and 156 Step 1 confirmation design, subject to KD-184/188; then 8 → 8a → 8b proof (8a durable fill-stage refusal and 8b stale-book attribution feed row 152) | eligible slot |
| 5 | Rows 112-113 quote and exit-price provenance; 183b reset/loss accounting (183b1 consumes 87a) — in the post-row-100 capture order | eligible slot |
| 6 | Row 124c forward capture | waits on Kyle's source and cost decision |
| 7 | Armed: cost-retention read 2027-01-04 (alert `4a698c60`); KD-194 Step 1 by 2027-01-11 in its own slot | armed |

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-221 (2026-12-06) [LAST 48 H] status RELAY 12-06 [also: Langston, Coltrane] — **Stop bringing Kyle questions the record answers. The four row-124b audit questions put to him 12-06 12:34Z are withdrawn from him and go back to ANALYST Claude with Langston and Coltrane: do the pr…
- KD-220 (2026-12-06) [LAST 48 H] status RELAY 12-06 — **Interrupting a batch for something more urgent is allowed, but PM tracks every interrupted or left-open batch, makes sure each has a recorded return point in the master plan, and makes sure the cre…
- KD-218 (2026-12-06) [LAST 48 H] status RELAY 12-06 — **PM owns the plan for every session. One master plan, built from what Langston, Coltrane and PM agreed (r4), is locked in as the canonical and absolute reference; the old sprint and pre-sprint plans…
- KD-216 (2026-12-06) [LAST 48 H] status RELAY 12-06 [also: Langston, Coltrane] — **The edge-finding method (KD-184) is NOT used to build all the tests now. It is used at the start of each calibration step, to design the tests that step needs. Two exceptions only: (1) where part o…
- KD-215 (2026-12-06) [LAST 48 H] status RELAY 12-06 [also: Langston, Coltrane] — **The calibration-first plan order (KD-186 r4, KD-207) is approved in full, including r4 section 3, the early-start exception: an item may start ahead of its place where the group agreed it can. OLD …
- KD-213 (2026-12-06) [LAST 48 H] status RELAY 12-06 [also: Langston, Coltrane] — **How the crew works, from now: (1) fix it right the first time; (2) PM checks each batch is going through the workflow steps properly, scope and audit above all, and raises a missing or thin step wi…
- KD-212 (2026-12-06) [LAST 48 H] status ADD-ON OFF 12-06 ~10:2xZ (set… [also: Langston] — **Code search: the dt-typescript-lsp add-on is turned off (Kyle's personal Claude settings, applies as each session restarts) and the crew uses only the recorded code search, `scripts/crew-tooling/co…
- KD-208 (2026-12-06) [LAST 48 H] status RELAYED 12-06 01:47Z; ACKED O… — **Usage line for this week only: the crew resumes now and runs to 97% weekly, then PM runs pm-usage-stop and Kyle uses his weekly reset (expires 2026-12-10). Replaces KD-106's 85% until that reset; K…
- KD-207 (2026-12-06) [LAST 48 H] status RELAYED 12-06 01:47Z; landed … [also: Langston, Coltrane] — **KD-186 APPROVED: the calibration-first plan order (r4, Langston-confirmed 2dcd85012) is adopted. PM lands it on the shared branch and relays it; each owner ACKs and works its task list in the new o…
- KD-204 (2026-12-05) [LAST 48 H] status RELAYED 12-05 - ACKED ANALYST… [also: Coltrane, Langston] — **Row 124b's audit adds the price floor (crypto min_price, and xStock with it) to the admission limits the method is applied to, as Langston ruled 19:28Z (fold into 124b, no new slot).**
- KD-202 (2026-12-05) [LAST 48 H] status RELAYED 12-05 - ACKED ANALYST… [also: Langston, Coltrane] — **No midpoint in anything that decides, acts or triggers a trade, the EV gate included. This is the standing reading of the 09-03 delegation (live fidelity), PRICING_DECISIONS D4 (09-11: the midpoint…
- KD-197 (2026-12-05) [LAST 48 H] status RELAYED 12-05 - awaiting r3 o… [also: Langston, Coltrane] — **Kyle checks KD-184 and KD-186 before approving either. KD-184 must be a framework for designing the testing, models and algorithms for everything the calibration section will calibrate (strategies,…
- KD-194 (2026-12-04) [LAST 48 H] status ACKED 12-04 (ANALYST 15:07Z, … [also: Langston, Coltrane] — **Record the five xStock perpetual futures we do not yet record (Amazon, Coinbase, Meta, SPCX, ANT: PF_AMZNXUSD, PF_COINXUSD, PF_METAXUSD, PF_SPCXXUSD, PF_ANTXUSD), and move perp recording onto Krake…
- KD-192 (2026-12-04) [LAST 48 H] status ACKED (every named session an… [also: Langston, Coltrane] — **The crew researches perpetual futures itself before bringing Kyle anything: xStock perpetual futures (Kyle believes a feed already comes in) and crypto futures (Kyle believes Kraken now offers them…
- KD-190 (2026-12-04) [LAST 48 H] status ACKED (every named session an… [also: Langston, Coltrane] — **Our Kraken fee tiers come from the account fee documents Kyle captured and the crew filed as a governed record: `1-system-manual/external-references/KRAKEN_FEE_SCHEDULE_REFERENCE.md` with the PDFs …
- KD-189 (2026-12-04) [LAST 48 H] status ACKED (every named session an… [also: Langston] — **KD-183 P6: keep the xStock bar intake's current 50,000-bar memory limit, as ANALYST recommends; no disk-overflow batch (Kyle approved ANALYST's recommendation).** The drill's known cost (a short bu…
- KD-183 (2026-12-03) status ACKED - CC-C 2026-12-03 ~22:0… [also: Langston, Coltrane] — **The xStock bar-history intake must recover from a fail-stop on its own, with no person or session watching for it and restarting it (Kyle directed; sets the done-test for KD-182 item 2).** Kyle's e…
- KD-182 (2026-12-03) status ACKED - CC-C 2026-12-03 ~22:0… [also: Langston, Coltrane] — **The xStock bar-history intake is restarted now (amends KD-181's "no repair now"), and the crew finds out why it did not recover automatically and fixes that.** Evidence PM put to Kyle at ~21:50Z: a…
- KD-181 (2026-12-03) status ACKED - Coltrane 21:42:51Z, C… [also: Coltrane, Langston] — **Coltrane stays on GPT-6.2-Astra at ultra until the KD-180 review and its iteration with Langston are complete (Kyle directed, amends KD-180, which had Sol restored once r2 was pushed). The xStock b…
- KD-179 (2026-12-03) status DECIDED - sent to ANALYST 202… [also: Langston] — **The Opening Range retest covers every product the study named, over all retained history (Kyle directed, widens KD-178).** Products from the R-KRAKEN-OPENING-RANGE intent (KD-130): SPYx and QQQx sp…
- KD-178 (2026-12-03) status DECIDED - sent to ANALYST 202… [also: Langston] — **ANALYST runs the Opening Range backtest on the S&P 500 and Nasdaq xStock perpetual futures now (Kyle directed, an exception to KD-177's hold).** Products PF_SPYXUSD and PF_QQQXUSD; the R-KRAKEN-OPE…
- KD-171 (2026-12-03) status ACTIVE — ACK CC-INFRA pending — **Kyle directed: the backtest he wants to see now is the Opening Range backtest (row 19a, R-KRAKEN-OPENING-RANGE, Infra Claude), not the xStock retrospective backtest. KD-170 is changed accordingly: …
- KD-170 (2026-12-03) status SUPERSEDED by KD-171 ~15:45Z … — **Kyle directed (not an approval): exception to the usage stop at 93% weekly. ANALYST Claude (CC-C) wakes now to run the xStock retrospective backtest (KD-164, KD-169), for the period with recorded d…
- KD-169 (2026-12-03) status ACKED - RECORDED — relay to C… [also: Coltrane] — **Timing correction to KD-161/164/165/166. (1) Row 196a (B-XSTOCK-ATR-RECORD, the ATR capture and routing) must be done before the FORWARD study, the new trades that the ongoing calibration observati…
- KD-165 (2026-12-03) status ACKED - CC-C 2026-12-03 ~23:1… [also: Langston, Coltrane] — **Row 196a (B-XSTOCK-ATR-RECORD, CC-C) widens from capture-only to routing: the decision-time ATR the system already computes (MCE, stored on every evaluation since 2026-06-01) is carried into every …
- KD-164 (2026-12-03) status DECIDED [also: Coltrane, Langston] — **Backtesting may use an xStock ATR recomputed from stored price bars for the period before decision-time ATR was captured. It is carried as its own named variable (recomputed, not as-seen), with the…
- KD-162 (2026-12-03) status DECIDED: TEC to cleanup; VTS … [also: Coltrane] — **The TEC settings showing blank (NaN%) on the Diagnostics tab is a display-only fault and waits for the cleanup phase. The VTS not saving enough to rebuild its pair ranking (ANALYST's replay-gaps it…
- KD-161 (2026-12-03) status DECIDED in principle; positio… [also: Coltrane] — **If the calibration study needs decision-time xStock ATR to run properly, capturing it in paper (row 196a, B-XSTOCK-ATR-RECORD) is done BEFORE the study starts, not at the end of ANALYST's queue as …
- KD-142 (2026-12-01) status ACKED — **#1263 placements: (1) B-COST-ENV-CAPTURE, the typed capture-only cost-environment table (fees, spread, slippage per asset class; no sizing, DSE or ranking consumer), is ANALYST's next item right af…
- KD-140 (2026-12-01) status DECIDED — **Return to Claude. Keep Coltrane available by name as a second reviewer.** The on-duty PM checks progress and all four approved plans hourly, keeps the task lists and register current, sends owners …
- KD-139 (2026-12-01) status DECIDED — crew receipt and ex… [also: Coltrane] — **Approve one bounded private Opening Range evidence sample on the existing DawnTrader staging server.** INFRA Codex may perform one reviewed five-minute read of recorded price, volume and decision-t…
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


## 6. Position evaluation (PM, added after the check; read from MASTER_PLAN.md sections 2-3 and the record above)

Basis: ANALYST list items 1-7 (MASTER_PLAN.md:49-55). Item 1 is protected dated reads (196a Step 7 after the 12-07 reopen, alert e0fbfef7 from 12-07 14:30Z, bar-availability grade 12-10 00:15Z, KD-183 drill 12-10). Item 2 (124b audit) is done; the 124b batch itself follows 124a (MASTER_PLAN.md:50). Section 3 owes ANALYST three return points (#1191, 8c-OFF-REMOVAL) and holds #961 Step 6 and #1073 behind item 1. No search of MASTER_PLAN.md, PRE_LIVE_SPRINT.md or DECISIONS.md found SCAN_TIMEOUT, O-34 or KD-225 as a placed item, so none of (a)-(c) has a slot today. The pilot's own definition and its Monday 12-07 15:00Z dry run were not found in the files read (hypothesis: they sit in the 124b scope/audit, not read here).

Ranking used: open trades, faulty closes, calibration data, KD-2 data truth, then everything else.

### P1 - fold into 124b / DROUGHT-2 pilot work before the 12-07 15:00Z dry run
- Open trades: a scan overrun or event-loop stall delays exit checks, so (a)/(b) are the only items that touch open trades. P1 reaches them soonest. (c) is a log line, none.
- Faulty closes: a 74 s stall can delay a stop or target decision. P1 finds out earliest. Same two items.
- Calibration data: the pilot counts SCAN_TIMEOUT and stalls (hypothesis, from the task wording). If (a)/(b) are not understood, the pilot's counts cannot be read as drought signal vs overrun noise. (c) adds the eval-cycle line the pilot reads.
- KD-2 data truth: (a) touches the xStock scan; the bar check is already in observation. Little.
- Pushes back: the protected 12-07 to 12-10 dated reads (item 1), the 124b batch start (after 124a), row 17 KD-210, rows 8/8a/8b. The window before 15:00Z is under 24 h, so (a)/(b) investigations realistically cannot finish. (c) fits.

### P2 - after live (PRE_LIVE_SPRINT.md after-live list)
- Open trades and faulty closes: P2 leaves a possible exit-delay cause uninvestigated through all of paper trading. Highest cost of the two.
- Calibration data: the pilot and later calibration carry unexplained timeouts and stalls into the data.
- KD-2: no change.
- Pushes back: nothing in section 2 or 3.
- Needs Kyle's agreement as a new slot (CLAUDE.md 9.4, 2026-10-19 rule); folding into agreed 124b work (disposition 1/2) does not.

### Bearing on the pilot
(a) and (b) bear on calibration data if the pilot measures SCAN_TIMEOUT count and stalls (hypothesis; not confirmed in files read). (c) bears on it directly.

### Ranked outcome (PM view, a proposal for Kyle's list)
(c) P1, (a) and (b) P1 as a bounded read-only look at existing logs, full investigation after 124a; the rest P2.

### 7. Group outcome and the position put to Kyle (PM, 2026-12-06 ~19:55Z)
Agreed by ANALYST, Langston (1579221489662828555) and Coltrane (19:45:11Z), recorded in the pack at e4cd41fab ("Placements agreed"): (c) is not folded, it stays disposition (5) and becomes the timeout leg's instrument; (a)/(b) bounded read stays inside 124b (disposition 1, two reads already in the pack, plus round-31 item 13 scan-timeout void); one proposal for Kyle, placed AFTER 124b (124b is at Step 2), not gating the pilot.
Position put to Kyle (P3): `B-XSTOCK-SCAN-STALLS`, owner CC-C, ANALYST's order immediately after 124b closes, ahead of row 17 KD-210. Pushes back: row 17 KD-210 (xStock sided birth), rows 8/8a/8b, rows 112-113, 183b, 124c, by the investigation's length. Protected dated reads (item 1) are not displaced. Ranking basis as section 6: it is the only item touching open trades and faulty closes (a 74 s stall can delay a stop or target decision); P2 (after live) leaves that open through paper and carries unexplained timeouts into calibration data.

- 2026-12-06 ~20:40Z: Kyle answered P3 with a conditional yes ("If they are confirmed real issues, then a full investigation can proceed"). PM checked the confirmation at the objects and recorded the placement as KD-226: after 124b closes, ahead of row 17.
