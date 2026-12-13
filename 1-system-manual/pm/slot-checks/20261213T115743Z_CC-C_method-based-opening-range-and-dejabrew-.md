# PM slot check — CC-C

- ref: origin/migration/aws-supabase
- ref-sha: 8a86ed1d386e985bb14cb7969859586aea2d23d7
- origin-head: 8a86ed1d386e985bb14cb7969859586aea2d23d7
- freshness: FRESH
- owner: CC-C
- item: Method-based Opening Range and DejaBrew edge study (KD-236): first a practitioner baseline (how trading firms and retail traders actually run Opening Range and DejaBrew, in what strategy mix, with what reported results), then early signs of a before-fee selection edge on our crypto, xStock and perpetual instruments using the edge-finding method (KD-184), building on row 19a R-KRAKEN-OPENING-RANGE's 12-03 backtest (ANALYST ran its bar pull). Research only, no trading-code change, no deploy.
- generated: 2026-12-13T11:57:43.149Z

## 1. Open plan rows (plan order)

- section 4 row 1t (line 266) [queued] B-RTB-STALE-LEVELS (`#1168`) — ~~FOLDED 2026-10-07 into row 59 B-ENTRY-LEVEL-RECHECK (the same gap, placed by Langston 2026-09-18) — `#1168` am. 2~~ A queued signal must not open after the p… — status: QUEUED
- section 4 row 2 (line 267) [in_progress] B-XSTOCK-BID-TRIGGER-RELAND — B-XSTOCK-BID-TRIGGER-RELAND — ONE BATCH (Kyle 2026-10-09): xStock trades open and close only where a real trade could — status: ⏳ OPEN — 2026-11-28: retained-ring increment 1 and #961 completed Step 5 (share…
- section 4 row 3b (line 286) [queued] B-VTS-BOOKING-REFUSAL-VISIBILITY — Make the VTS entry-booking refusals visible: the five reasons a VTS entry or twin is refused at booking (a resting maker already marketable, no usable ask, an … — status: QUEUED
- section 4 row 4b (line 291) [in_progress] B-VTS-REST-DEADLINE (`#1073`; was the valve's increment 2, … — Measure whether a paper maker rest can fill after its deadline while a price is refused: persist placement time and deadline beside the fill, then measure the … — status: STEP 5 COMPLETE — shared `ee5d5a46c`, CI `45877237324` 4/4. Step 6 waits for a …
- section 4 row 4c (line 292) [queued] B-SHADOW-HOLD-CLOCK (`#1144`) — Decide whether the VTS shadow lane's 48 h hold should pause while xStock is shut: on wall-clock time a Friday-afternoon open gets about 3 h of market exposure … — status: QUEUED
- section 4 row 8a (line 297) [in_progress] B-OPEN-REFUSAL-DURABLE-ROW (`#1083`) — An open refused at the fill stage leaves a durable record — status: STEP 1 of 11 — scope r1 `Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_D…
- section 4 row 8b (line 298) [queued] B-STALE-BOOK-DEPTH-REFUSAL (`#1085`) — Depth-gate refusals that come from our own stale book cache, not the venue — status: QUEUED
- section 4 row 8c (line 299) [queued] B-PAPER-WINDOW-FREEZE-GUARD (`#1080`) — While the paper evidence window is open, a change to a frozen setting or a missed anchor event cannot pass unrecorded — status: QUEUED
- section 4 row 9b (line 302) [queued] B-SETTINGS-REAL-TYPE (`#1106`) — Give the settings builder its real type — 24 fields code reads are never set — status: QUEUED
- section 4 row 9b1 (line 303) [queued] B-SIZING-FENCE-WALK-WIDEN (`#1182`) — Widen the sizing deletion fence's file walk so every block sees `shared/`, `types/`, `scripts/` and `.js`/`.mjs`, not only the two blocks where the gap was fou… — status: QUEUED
- section 4 row 9c (line 304) [queued] B-LIVE-READERS-CLOSED-TRADES (`#1108`, was `#668`) — Point live mode's balance, daily-loss and open-position reads at the table live writes — status: QUEUED
- section 4 row 9d (line 305) [queued] B-STRATEGY-SETTINGS-KNOBS (`#1109`) — Remove the per-strategy max-concurrent setting that nothing enforces — status: QUEUED
- section 4 row 9e (line 306) [queued] B-CLAMP-ESTIMAND-RESPEC (`#1110`) — Decide what Phase 25's ranker switch should measure — the old clamp number measured one scaling factor — status: QUEUED
- section 4 row 9g (line 308) [queued] B-M5D-HARNESS-CENSUS (`#1112`) — Audit the M5D test harness the same way the M5E one was audited — status: QUEUED
- section 4 row 9h (line 309) [queued] B-OPEN-POSITION-INDEX-TRUTH (`#1113`) — Make the code, the schema and the database agree on which unique index guards open positions — status: QUEUED
- section 4 row 10 (line 312) [queued] #628 — batch named at Step 1 — #628 — status: QUEUED
- section 4 row 14b (line 318) [queued] B-ONE-SYMBOL-TRANSLATOR (`#1176`) — One table of Kraken asset codes: today three separate tables translate Kraken's names (the shared canonicaliser, the symbol resolver, the pair-list service), a… — status: QUEUED
- section 4 row 17 (line 322) [in_progress] B-PRICE-SIDE-BY-JOB — B-PRICE-SIDE-BY-JOB — status: IN FLIGHT — per piece: `8a-P4c` incs 2-3 = row 3 `B-VTS-MARK-SIDE`, CLOSED 2026…
- section 4 row 31 (line 344) [queued] B-XSTOCK-LIVE-FEED — B-XSTOCK-LIVE-FEED — status: QUEUED
- section 4 row 34 (line 347) [queued] B-EQUITY-RECONNECT-STALL-TIMER — B-EQUITY-RECONNECT-STALL-TIMER — status: QUEUED
- section 4 row 36 (line 350) [queued] #506 — batch named at Step 1 — #506 — status: QUEUED
- section 4 row 37 (line 351) [queued] B-BOOK-SUBSCRIPTION-REACH — B-BOOK-SUBSCRIPTION-REACH — status: QUEUED
- section 4 row 38 (line 352) [queued] B-CRYPTO-MARK-AGE-GATE — B-CRYPTO-MARK-AGE-GATE — status: QUEUED — PRE-SPRINT stage 2, after row 2 (Kyle 2026-10-10)
- section 4 row 39 (line 353) [queued] #977 — batch named at Step 1 — #977 — status: QUEUED
- section 4 row 42 (line 356) [queued] B-DECIDED-INTENT-INDEX — B-DECIDED-INTENT-INDEX — status: QUEUED
- section 4 row 43 (line 357) [queued] B-POST-GRID-MUTATION-CENSUS — B-POST-GRID-MUTATION-CENSUS — status: QUEUED
- section 4 row 44 (line 358) [queued] plan row 7 — The VTS reads prices through the shared accessor — status: QUEUED
- section 4 row 45 (line 359) [queued] #1033 — batch named at Step 1 — #1033 — status: QUEUED
- section 4 row 48 (line 362) [queued] — batch named at Step 1 — Independent review of the pricing architecture (Codex) — status: QUEUED
- section 4 row 53 (line 378) [queued] B-TARGET-FABRICATION — B-TARGET-FABRICATION — status: QUEUED
- section 4 row 60 (line 400) [queued] B-INTENT-ENTRY-PARITY — B-INTENT-ENTRY-PARITY — status: QUEUED
- section 4 row 61 (line 401) [queued] B-GRID-LIVE-PATH-PARITY — B-GRID-LIVE-PATH-PARITY — status: QUEUED
- section 4 row 62 (line 402) [queued] — batch named at Step 1 — A resting order's deadline must run whether or not a price is usable — status: QUEUED
- section 4 row 63 (line 403) [queued] #630 — batch named at Step 1 — #630 — status: QUEUED
- section 4 row 65 (line 404) [queued] B-EXIT-TICKER-LEG-ADAPTER-SIDES — B-EXIT-TICKER-LEG-ADAPTER-SIDES — status: QUEUED
- section 4 row 67 (line 405) [queued] #204 — batch named at Step 1 — #204 — status: QUEUED
- section 4 row 68 (line 406) [queued] plan row 3h.b — Remove the second exit implementation — status: QUEUED
- section 4 row 69 (line 407) [queued] B-EXIT-LATCH-INVESTIGATION — B-EXIT-LATCH-INVESTIGATION — status: QUEUED
- section 4 row 70 (line 408) [queued] — batch named at Step 1 — Map EXIT_PATH_MACHINERY_AUDIT §10 items to their homes — status: QUEUED
- section 4 row 86 (line 427) [queued] plan row 8 — Fill-integrity detector — status: QUEUED
- section 4 row 87a (line 429) [queued] B-BALANCE-CORRECTNESS-PROOF (`#614`) — Prove the balance itself is right against the anchor events, first checking whether B-BALANCE-TRUTH (`#618`) already covered it — status: QUEUED
- section 4 row 89 (line 431) [queued] B-IMPLEMENTATION-SHORTFALL — B-IMPLEMENTATION-SHORTFALL — status: QUEUED
- section 4 row 90 (line 432) [queued] B-GRID-REFUSAL-RATE — B-GRID-REFUSAL-RATE — status: QUEUED
- section 4 row 111 (line 462) [queued] #513 — batch named at Step 1 — #513 — status: QUEUED
- section 4 row 112 (line 463) [queued] B-DECISION-INSTANT-QUOTE — B-DECISION-INSTANT-QUOTE — status: QUEUED
- section 4 row 113 (line 464) [queued] B-EXIT-DECISION-RUNG-STAMP — B-EXIT-DECISION-RUNG-STAMP — status: QUEUED
- section 4 row 118 (line 469) [queued] #1072 — batch named at Step 1 — #1072 — status: QUEUED
- section 4 row 124a (line 476) [queued] B-AMR-INPUT-INTEGRITY-ARC (`#600`, `#604` leg A, `#608`, `#… — Correct what the AMR observes, so it learns correctly while it stays watch-only — status: QUEUED
- section 4 row 124b (line 477) [queued] P19-B-DROUGHT-2 (`PHASE_19_PLAN.md:23`; roadmap `25-5`) — Fix the learning-data defects found in the 2026-08 drought work, and run the observational decision gate's seven untriggered items — status: QUEUED
- section 4 row 124c (line 478) [queued] B-NEWS-ALTDATA-LAYER (`STRATEGIC_DIRECTIONS_AND_AI_EDGE.md`… — Capture news and on-chain inputs per decision, so a news score can later be tested as a ranking input — status: QUEUED
- section 4 row 135b (line 498) [queued] B-CONCENTRATION-SCORE-UNITS — Rebuild the correlation-concentration score so it measures what it claims — status: QUEUED
- section 4 row 148c (line 518) [queued] `#399` (b) — Size by fractional Kelly on the calibrated pWin — status: QUEUED
- section 4 row 154a (line 526) [queued] B-MAKER-PFILL-CALIBRATION (`#738`) — Maker fill probability: replace the 0.50 assumption with the measured rate — status: QUEUED
- section 4 row 156 (line 533) [in_progress] B-PAPER-CONFIRMATION-RUN — 19-11 §19.1 Paper Trading Run The act of actually running paper-ac — status: IN FLIGHT — Step 1 r2 (Langston SENT BACK r1, F1-F4 folded; scope `Claude Comms…
- section 4 row 166 (line 557) [queued] #692 — batch named at Step 1 — #692 — status: QUEUED
- section 4 row 176 (line 570) [queued] #296 — batch named at Step 1 — #296 — status: QUEUED
- section 4 row 183a (line 584) [queued] B-MAKER-CANCEL-ON-DROP (`#1103`) — Cancel the venue order when an unfilled maker is dropped — status: QUEUED
- section 4 row 183b (line 585) [in_progress] B-LOSS-WINDOW-OPERATOR-CLOSES (`#1154`) — Keep operator closes (the paper reset's 'reset') out of the kill switch's daily loss count by their label, not only by the session start — status: STEP 7 OPEN — base fix deployed. Coltrane approved the proof contract with ride…
- section 4 row 183b1 (line 586) [queued] B-KILLSWITCH-REANCHOR-WINDOW (`#1171`) — The kill switch's loss window must notice a balance re-anchor that comes with no closes: the paper safety-net re-anchor (`reanchorToLive('paper','auto_divergen… — status: QUEUED
- section 4 row 183b2 (line 587) [queued] B-CLOSE-REASON-TYPED-WRITER (`#1172`) — A trade's close reason is free text a caller can set (`routes.ts:12660`, from the request body) while trade analytics read it as a fixed label (`routes.ts:1301… — status: QUEUED
- section 4 row 183b3 (line 588) [queued] B-RESET-POSITIONS-MODE-FENCE (`#1174`) — Audit and fence the Clear Data, Clear Trades and C14 validation-start position deletes so paper cleanup preserves live mode rows. The open-positions table now … — status: QUEUED
- section 4 row 183c (line 589) [queued] B-SIZING-SLIP-DETECTOR (`#1155`) — Notice a mistyped max position % (e.g. 0.5 for 5) in paper and live — nothing does since the size alert was removed — status: QUEUED
- section 4 row 189a (line 596) [queued] B-XSTOCK-BOOK-LADDER (`#949`, decision D3 of `PRICING_DECIS… — Subscribe the xStock 20-level order book when our trade size outgrows top-of-book — status: QUEUED — TRIGGER, not a date
- section 4 row 192 (line 599) [queued] B-KRAKEN-FEE-WATCH — B-KRAKEN-FEE-WATCH — status: QUEUED
- section 4 row 194 (line 606) [queued] — batch named at Step 1 — Confirm the live fee schedule — status: QUEUED
- section 4 row 196 (line 608) [queued] roadmap 21-3b — batch named at Step 1 — 21-3b (NEW, P19-B6.9 2026-06-30 — RUNNING_ISSUES #398/#396): calib — status: QUEUED
- section 4 row 196a (line 609) [in_progress] B-XSTOCK-ATR-RECORD — B-XSTOCK-ATR-RECORD — status: 🟦 STEP 7 of 11 (scope `Scope Files/B_XSTOCK_ATR_RECORD_SCOPE.md`, change-class…
- section 5 (line 622) B-COST-ENV-CAPTURE — closes: 2027-01-04 (retention read, alert `4a698c60`), after the 2026-12-05 weekend rea…

## 2. Pre-sprint rows

- stage 00 — data truth first (Kyle 2026-11-04, KD-2) order 2 (line 20) B-XSTOCK-BAR-AVAILABILITY — status: 🟨 IN OBSERVATION — Step 10 complete 20… — waiting on: data — R2prime stored INCONCLUSIVE 2026-12-10 (gate defect;…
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

## 3. Task list (parsed: working-order section, KD-229)

- 1. Dated reads protected: 196a `B-XSTOCK-ATR-RECORD` Step 7 (xStock cells after 12-07 reopen); alert `e0fbfef7` read from 12-07 14:30Z; `B-XST… — status: open — decision: 
- 2. Row 124b `P19-B-DROUGHT-2` — **Step 2**; the four questions settled by the group (KD-225); pilot dry run 12-07 15:00Z. — status: open — decision: 
- 3. `B-XSTOCK-SCAN-STALLS` (KD-226) — find why xStock scans run past their 25-second limit and why the engine freezes for 10 seconds or more. I… — status: open — decision: 
- 4. Row 17 KD-210 xStock sided birth (levels + EV gate), after 196a and `B-XSTOCK-SCAN-STALLS` close, before KD-164. Its Step 2 carries a censu… — status: open — decision: 
- 5. Row 8 `B-PAPER-STANDARD-REGISTRATION` (registration with Langston) and row 156 `B-PAPER-CONFIRMATION-RUN` Step 1 design; then 8 → 8a → 8b →… — status: open — decision: 
- 6. Rows 112-113 (decision-instant quote, exit price rung); 183b/183b1 (#1154, Step 7 open). — status: open — decision: 
- 7. Row 124c forward capture, under its own gates. — status: open — decision: 
- 8. Armed: `B-COST-ENV-CAPTURE` read 2027-01-04 (alert `4a698c60`); KD-194 `B-PERP-FEED-UNIFIED` Step 1 by 2027-01-11 (after live). — status: open — decision: 

## 4. Decisions binding the owner and not DONE (newest first; last 48 h flagged)

- KD-236 (2026-12-13) [LAST 48 H] status RELAYED 12-13 (15816383002826… [also: Langston] — **A method-based Opening Range and DejaBrew study must be in the plan. Finding: MASTER_PLAN item 5 and KD-216 allow preliminary method work on both now, and EDGE_FINDING_METHOD already holds their st…
- KD-233 (2026-12-13) [LAST 48 H] status RELAYED 12-13 (15816298385933… [also: Langston] — **Kyle approves growing each Claude session's working window from 250k to about 350k (B-TOKEN-ECONOMY OBJ-2 compaction loop, option (a) in r2 1b6fd6551: optimum ~352k, band 287-486k), with (d) the de…
- KD-229 (2026-12-07) status RECORDED [also: PM Codex] — **PM owns every session's plan. MASTER_PLAN.md is the only order of work; PM makes every change to it, to each session's task list and to every return point. A session no longer keeps its own plan: i…
- KD-228 (2026-12-07) status RECORDED [also: Langston, Coltrane] — **Kyle wants the batch workflow reviewed and cut down: it costs time and tokens and still misses coding errors, omissions and work already built that new batches try to rebuild. PM brings him a revie…
- KD-226 (2026-12-06) status RELAY 12-06; ACK ANALYST (157… [also: Langston, Coltrane] — **`B-XSTOCK-SCAN-STALLS` is placed in ANALYST's order immediately after row 124b `P19-B-DROUGHT-2` closes and ahead of row 17 KD-210: a full investigation of two problems, (1) xStock scan cycles that…
- KD-225 (2026-12-06) status ACKED (CC-C, Discord ~19:25Z)… [also: Langston, Coltrane] — **Group decision (KD-34 protocol), the row-124b questions KD-221 returned from Kyle, settled by ANALYST Claude, Langston and Coltrane: G7 A; G4b A (with its scoped refusal); G4 B (the xStock filter r…
- KD-221 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **Stop bringing Kyle questions the record answers. The four row-124b audit questions put to him 12-06 12:34Z are withdrawn from him and go back to ANALYST Claude with Langston and Coltrane: do the pr…
- KD-220 (2026-12-06) status RELAY 12-06; ACK Infra (15792… — **Interrupting a batch for something more urgent is allowed, but PM tracks every interrupted or left-open batch, makes sure each has a recorded return point in the master plan, and makes sure the cre…
- KD-218 (2026-12-06) status RELAY 12-06; ACK Infra (15792… — **PM owns the plan for every session. One master plan, built from what Langston, Coltrane and PM agreed (r4), is locked in as the canonical and absolute reference; the old sprint and pre-sprint plans…
- KD-216 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **The edge-finding method (KD-184) is NOT used to build all the tests now. It is used at the start of each calibration step, to design the tests that step needs. Two exceptions only: (1) where part o…
- KD-215 (2026-12-06) status RELAY 12-06; ACK Infra (15792… [also: Langston, Coltrane] — **The calibration-first plan order (KD-186 r4, KD-207) is approved in full, including r4 section 3, the early-start exception: an item may start ahead of its place where the group agreed it can. OLD …
- KD-213 (2026-12-06) status RELAY 12-06 [also: Langston, Coltrane] — **How the crew works, from now: (1) fix it right the first time; (2) PM checks each batch is going through the workflow steps properly, scope and audit above all, and raises a missing or thin step wi…
- KD-212 (2026-12-06) status ADD-ON OFF 12-06 ~10:2xZ (set… [also: Langston] — **Code search: the dt-typescript-lsp add-on is turned off (Kyle's personal Claude settings, applies as each session restarts) and the crew uses only the recorded code search, `scripts/crew-tooling/co…
- KD-208 (2026-12-06) status RELAYED 12-06 01:47Z; ACKED O… — **Usage line for this week only: the crew resumes now and runs to 97% weekly, then PM runs pm-usage-stop and Kyle uses his weekly reset (expires 2026-12-10). Replaces KD-106's 85% until that reset; K…
- KD-207 (2026-12-06) status RELAYED 12-06 01:47Z; landed … [also: Langston, Coltrane] — **KD-186 APPROVED: the calibration-first plan order (r4, Langston-confirmed 2dcd85012) is adopted. PM lands it on the shared branch and relays it; each owner ACKs and works its task list in the new o…
- KD-204 (2026-12-05) status RELAYED 12-05 - ACKED ANALYST… [also: Coltrane, Langston] — **Row 124b's audit adds the price floor (crypto min_price, and xStock with it) to the admission limits the method is applied to, as Langston ruled 19:28Z (fold into 124b, no new slot).**
- KD-202 (2026-12-05) status RELAYED 12-05 - ACKED ANALYST… [also: Langston, Coltrane] — **No midpoint in anything that decides, acts or triggers a trade, the EV gate included. This is the standing reading of the 09-03 delegation (live fidelity), PRICING_DECISIONS D4 (09-11: the midpoint…
- KD-197 (2026-12-05) status RELAYED 12-05 - awaiting r3 o… [also: Langston, Coltrane] — **Kyle checks KD-184 and KD-186 before approving either. KD-184 must be a framework for designing the testing, models and algorithms for everything the calibration section will calibrate (strategies,…
- KD-194 (2026-12-04) status ACKED 12-04 (ANALYST 15:07Z, … [also: Langston, Coltrane] — **Record the five xStock perpetual futures we do not yet record (Amazon, Coinbase, Meta, SPCX, ANT: PF_AMZNXUSD, PF_COINXUSD, PF_METAXUSD, PF_SPCXXUSD, PF_ANTXUSD), and move perp recording onto Krake…
- KD-192 (2026-12-04) status ACKED (every named session an… [also: Langston, Coltrane] — **The crew researches perpetual futures itself before bringing Kyle anything: xStock perpetual futures (Kyle believes a feed already comes in) and crypto futures (Kyle believes Kraken now offers them…
- KD-190 (2026-12-04) status ACKED (every named session an… [also: Langston, Coltrane] — **Our Kraken fee tiers come from the account fee documents Kyle captured and the crew filed as a governed record: `1-system-manual/external-references/KRAKEN_FEE_SCHEDULE_REFERENCE.md` with the PDFs …
- KD-189 (2026-12-04) status ACKED (every named session an… [also: Langston] — **KD-183 P6: keep the xStock bar intake's current 50,000-bar memory limit, as ANALYST recommends; no disk-overflow batch (Kyle approved ANALYST's recommendation).** The drill's known cost (a short bu…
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

- task-list item 1 names B-XSTOCK-INTAKE-SELF-RECOVERY, which is in no plan row and no pre-sprint row
- task-list item 3 names B-XSTOCK-SCAN-STALLS, which is in no plan row and no pre-sprint row
- task-list item 4 names B-XSTOCK-SCAN-STALLS, which is in no plan row and no pre-sprint row
- task-list item 5 (B-PAPER-STANDARD-REGISTRATION) reads open (open); every plan row for it reads closed
- task-list item 8 names B-PERP-FEED-UNIFIED, which is in no plan row and no pre-sprint row
- plan row 1t (B-RTB-STALE-LEVELS) is open for CC-C and is on no line of the task-list order table
- plan row 2 (B-XSTOCK-BID-TRIGGER-RELAND) is open for CC-C and is on no line of the task-list order table
- plan row 3b (B-VTS-BOOKING-REFUSAL-VISIBILITY) is open for CC-C and is on no line of the task-list order table
- plan row 4b (B-VTS-REST-DEADLINE) is open for CC-C and is on no line of the task-list order table
- plan row 4c (B-SHADOW-HOLD-CLOCK) is open for CC-C and is on no line of the task-list order table
- plan row 8a (B-OPEN-REFUSAL-DURABLE-ROW) is open for CC-C and is on no line of the task-list order table
- plan row 8b (B-STALE-BOOK-DEPTH-REFUSAL) is open for CC-C and is on no line of the task-list order table
- plan row 9b (B-SETTINGS-REAL-TYPE) is open for CC-C and is on no line of the task-list order table
- plan row 9b1 (B-SIZING-FENCE-WALK-WIDEN) is open for CC-C and is on no line of the task-list order table
- plan row 9c (B-LIVE-READERS-CLOSED-TRADES) is open for CC-C and is on no line of the task-list order table
- plan row 9d (B-STRATEGY-SETTINGS-KNOBS) is open for CC-C and is on no line of the task-list order table
- plan row 9e (B-CLAMP-ESTIMAND-RESPEC) is open for CC-C and is on no line of the task-list order table
- plan row 9g (B-M5D-HARNESS-CENSUS) is open for CC-C and is on no line of the task-list order table
- plan row 9h (B-OPEN-POSITION-INDEX-TRUTH) is open for CC-C and is on no line of the task-list order table
- plan row 14b (B-ONE-SYMBOL-TRANSLATOR) is open for CC-C and is on no line of the task-list order table
- plan row 17 (B-PRICE-SIDE-BY-JOB) is open for CC-C and is on no line of the task-list order table
- plan row 31 (B-XSTOCK-LIVE-FEED) is open for CC-C and is on no line of the task-list order table
- plan row 34 (B-EQUITY-RECONNECT-STALL-TIMER) is open for CC-C and is on no line of the task-list order table
- plan row 37 (B-BOOK-SUBSCRIPTION-REACH) is open for CC-C and is on no line of the task-list order table
- plan row 38 (B-CRYPTO-MARK-AGE-GATE) is open for CC-C and is on no line of the task-list order table
- plan row 42 (B-DECIDED-INTENT-INDEX) is open for CC-C and is on no line of the task-list order table
- plan row 43 (B-POST-GRID-MUTATION-CENSUS) is open for CC-C and is on no line of the task-list order table
- plan row 53 (B-TARGET-FABRICATION) is open for CC-C and is on no line of the task-list order table
- plan row 60 (B-INTENT-ENTRY-PARITY) is open for CC-C and is on no line of the task-list order table
- plan row 61 (B-GRID-LIVE-PATH-PARITY) is open for CC-C and is on no line of the task-list order table
- plan row 65 (B-EXIT-TICKER-LEG-ADAPTER-SIDES) is open for CC-C and is on no line of the task-list order table
- plan row 69 (B-EXIT-LATCH-INVESTIGATION) is open for CC-C and is on no line of the task-list order table
- plan row 87a (B-BALANCE-CORRECTNESS-PROOF) is open for CC-C and is on no line of the task-list order table
- plan row 89 (B-IMPLEMENTATION-SHORTFALL) is open for CC-C and is on no line of the task-list order table
- plan row 90 (B-GRID-REFUSAL-RATE) is open for CC-C and is on no line of the task-list order table
- plan row 112 (B-DECISION-INSTANT-QUOTE) is open for CC-C and is on no line of the task-list order table
- plan row 113 (B-EXIT-DECISION-RUNG-STAMP) is open for CC-C and is on no line of the task-list order table
- plan row 124a (B-AMR-INPUT-INTEGRITY-ARC) is open for CC-C and is on no line of the task-list order table
- plan row 124c (B-NEWS-ALTDATA-LAYER) is open for CC-C and is on no line of the task-list order table
- plan row 135b (B-CONCENTRATION-SCORE-UNITS) is open for CC-C and is on no line of the task-list order table
- plan row 154a (B-MAKER-PFILL-CALIBRATION) is open for CC-C and is on no line of the task-list order table
- plan row 183a (B-MAKER-CANCEL-ON-DROP) is open for CC-C and is on no line of the task-list order table
- plan row 183b (B-LOSS-WINDOW-OPERATOR-CLOSES) is open for CC-C and is on no line of the task-list order table
- plan row 183b1 (B-KILLSWITCH-REANCHOR-WINDOW) is open for CC-C and is on no line of the task-list order table
- plan row 183b2 (B-CLOSE-REASON-TYPED-WRITER) is open for CC-C and is on no line of the task-list order table
- plan row 183b3 (B-RESET-POSITIONS-MODE-FENCE) is open for CC-C and is on no line of the task-list order table
- plan row 183c (B-SIZING-SLIP-DETECTOR) is open for CC-C and is on no line of the task-list order table
- plan row 189a (B-XSTOCK-BOOK-LADDER) is open for CC-C and is on no line of the task-list order table
- plan row 192 (B-KRAKEN-FEE-WATCH) is open for CC-C and is on no line of the task-list order table


## 6. Candidate position A - immediately after row 8a B-OPEN-REFUSAL-DURABLE-ROW closes, ahead of 8b

Source: MASTER_PLAN.md "### ANALYST Claude (CC-C)" lines 50-58. Position A sits inside item 5, so items 1-4 and 124b run first either way.

Pushed back, ranked on open trades, faulty closes, calibration data, KD-2 data truth, then the rest:
1. Open trades: none of the open-trade items is displaced. Item 6's 183b/183b1 (#1154 Step 7 open; kill-switch loss window) is pushed back behind items 5 and the study.
2. Faulty closes: row 8b B-STALE-BOOK-DEPTH-REFUSAL (pre-sprint stage 2 exit, order 6) and item 6's rows 112-113 (decision-instant quote, exit price rung; stage 2 order 7) move later by the study's length. Also the unconfirmed 38/65, 4b/62.
3. Calibration data: row 8c B-PAPER-WINDOW-FREEZE-GUARD (must land before row 156 Step 2) and row 156 B-PAPER-CONFIRMATION-RUN Step 2 move later. This is the heaviest cost of A: the paper evidence window stays open without its freeze guard.
4. KD-2 data truth: nothing displaced (bar availability and KD-183 are item 1, ahead of A).
5. Everything else: item 7 (124c forward capture), item 8 armed reads (dated, not displaced), 124a/3b/4c/9g/87a.

Protected / dated: KD-183 drill Monday 12-14 (the plan text at line 50 says 12-10 after 00:45Z; the brief says 12-14, so PM should reconcile); R2'' window (record shows only "R2prime stored INCONCLUSIVE 2026-12-10", pre-sprint stage 00 order 2; the "R2''" name is not in MASTER_PLAN); 196a Step 7; alert e0fbfef7; B-COST-ENV-CAPTURE read 2027-01-04; KD-194 Step 1 by 2027-01-11; #961 Step 6 deploy return point before row 17.

## 7. Candidate position B - immediately after row 124b P19-B-DROUGHT-2 closes, ahead of B-XSTOCK-SCAN-STALLS

Pushed back, same ranking:
1. Open trades: B-XSTOCK-SCAN-STALLS (KD-226; engine freezes of 10 s or more and scans past 25 s) is the first item displaced. A frozen engine delays exit handling on open trades, so B costs more here than A.
2. Faulty closes: row 17 KD-210 xStock sided birth (levels + EV gate, with the KD-202 midpoint census), then 8b, then rows 112-113, move later. Also #961 Step 6 deploy, which must precede row 17.
3. Calibration data: item 5 (row 8, 8a, 8c, row 156 Step 1 design and Step 2) all move later, and the in-work wait-fill batch (scopes 15550702a, aabf5ecf1) is displaced from the slot after 124b.
4. KD-2 data truth: nothing displaced.
5. Everything else: 183b/183b1, 124c, 124a/3b/4c/9g/87a.

Protected / dated: same list as A. B also sits directly on 124b's close, whose pilot dry run (12-07 15:00Z) is past; its Step 2 is the current step, so the slot start has no date yet. KD-226 states SCAN-STALLS is "immediately after 124b closes", so B needs PM to amend KD-226 and Kyle/PM agreement (KD-229: PM changes MASTER_PLAN).

Recommendation (hypothesis, not read): A costs less on the priority order (it displaces no open-trade item); B displaces the one item touching open trades.
