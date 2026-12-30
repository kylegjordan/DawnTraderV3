# B-REACH-BASELINE-ADJUST — COMPLETION REPORT · **✅ CLOSED 2026-09-29 — the pre-registered rollback trigger FIRED on arm 1; Kyle kept every row. The arm as written counted the wrong thing, and counted on trades opened it still fires narrowly (25.5 %)**

`PHASE_19_PLAN` row `3n.v` · owner **CC-B** · **CHANGE-CLASS: architecture** · deployed **`40f22a1bb0ac1f3073d926decd453c3ec10b8a2a`** 2026-09-20T21:19:40Z · **STEP: 11 of 11.** Converted from `B_REACH_BASELINE_ADJUST_PROGRESS_REPORT.md` (renamed in the same commit, history kept).

## 0. THE RESULT AND THE DECISION — read this first
**Window: 2026-09-20T21:19:40Z → 2026-09-27T21:19:40Z. Read by CC-B on 2026-09-28 on staging (queries named per line).**

### (a) What data came in, against the criterion as pre-registered
⚠️ **WHAT WAS WRITTEN WHEN.** The rollback trigger was pre-registered in `B_REACH_BASELINE_ADJUST_PRE_AUDIT.md:66`, before the deploy: *"if within 7 days of the deploy `strong_bull_trend` exceeds 25 % of all active-path signal ADMISSIONS on its class, or the active pool's realised 7-day P&L on that class falls below its pre-deploy 7-day figure by more than 2 percentage points, the two `reach_atr_max` rows are reverted to 4.0 by the rollback migration and the batch returns to Step 2."* **§4's PASS block (a)–(c), its "either class" wording and its "the geometry rows" consequence were written 22 minutes AFTER the restart** (`0043bdf9e`, 2026-09-20T21:41Z), while the gates were still unexercised, so no outcome could have shaped them. But §4's heading, "written BEFORE the deploy", overstates it. §4 is left exactly as written; this note corrects its heading.
⚠️ **ONE POPULATION (Langston's Step-11 condition 2):** `bc199185e` deployed inside the window, 2026-09-22T14:39Z. Its only `server/` changes are `8a-P4c` — `xstockTransactableSides` moved into the shared module, plus an xStock VTS telemetry instrument — so crypto is behaviourally unchanged across it and the crypto window is one population.
| arm / condition, as written | outcome | object |
|---|---|---|
| **Arm 1** — *"`strong_bull_trend` exceeds 25 % of all active-path signal ADMISSIONS on its class"* | ⛔ **FIRES on crypto: 49,626 of 78,013 admission rows = 63.6 %.** The same holds on every other count tried: 523 of 599 distinct symbol-days; **12 of 47 trades opened = 25.5 %** (one of the 12, CHIP/USD, never filled). xStock: 0 of 902 — **"not measured", as pre-registered**, never "passed". **Counted on what actually opened, it STILL FIRES, narrowly: 12 of 47 trades opened = 25.5 %** (`closed_trades` by `opened_at`; the engine's own admission rows in the archive, `source='active-execution-engine'`, `reject_stage='admitted'`, give the same 12 of 47). **On trades FILLED (`closed_trades.actual_entry_price IS NOT NULL`; 3 of the 47 never filled) it is 11 of 44 = 25.00 % — exactly at the line, not exceeding it. In no reading does it cleanly pass** (corrected at Langston's Step-11 condition 1: `entry_price` is NOT NULL on that table and cannot tell a fill from a non-fill). | `signal_eval_archive`, `source='signal-orchestrator'`, `mode='paper_sim'`, `reject_stage='admitted'`, captured in the window; trades from `closed_trades` `mode='paper'` by `opened_at` |
| **Arm 2** — *"the active lane's realised 7-day P&L on either class falls more than 2 percentage points below its baseline"* | ✅ **Does not fire.** Crypto **+1.35 %** mean net over **n=44** closes (21 of 44 above zero = 47.7 %) against the −0.8981 % baseline; xStock **+1.78 %** over **n=5**. ⚠️ The baseline re-derived for control on the same query came out −0.79 % (n=51) and −0.61 % (n=42): close, not exact, because the 09-21 read used a slightly different window end. ⚠️ **The 44 closes are a mixed cohort:** 4 were opened before the deploy and 2 never filled (booked at 0 %). Counting trades OPENED in the window instead, crypto is **+0.15 % (n=46, through today — 6 of them closed after the window)**, about 1 pp above the baseline, so the arm still does not fire. xStock's 5 closes include 1 never-filled, n≈4, which is **not measured**, the same standard arm 1 applies to xStock. | `closed_trades` `mode='paper'`, mean `net_pnl_percent`, `closed_at` in the window |
| **PASS (a)** — a `strong_bull_trend` signal reaches the active pipeline past the second gate | ✅ **12 crypto `strong_bull_trend` trades opened in the window, 11 of them filled** (17 opened by 2026-09-28). An opened trade is past every gate. | `closed_trades` by `opened_at`, `strategy_name` |
| **PASS (b)** — the post-deploy `reachDrops / evals` delta for `strong_bull_trend` is ~0 on both classes | ✅ **Crypto 9 reach drops in 19,556 evals (0.05 %)**, against **0 passes of 367,009** before; **xStock 0 of 7 (too few to judge).** ⚠️ Measured over the first 44 hours, not the full 7 days, from the guard's in-memory counters, which the archive tables cannot re-derive. | the guard's own counters, deltas from the deploy snapshot to 2026-09-22T17:26:51Z (§3) |
| **PASS (c)** — neither arm fires | ⛔ **Arm 1 fired**, so **§4's criterion is a FAIL.** ⚠️ The PASS/FAIL block is §4's, written after the deploy; the pre-audit's own terms are simpler and give the same answer: arm 1 fired, so the pre-registered consequence was to revert the two `strong_bull_trend` `reach_atr_max` rows to 4.0 and return to Step 2. **Kyle overrode that consequence.** | — |

**Context, not a criterion — PREVIOUSLY STATED: +3.02 % (n=12). NOW: +1.07 % over the 11 filled trades (5 above zero), all closed. REASON: the 09-28 read counted two still-open trades at zero; both stopped out on 2026-09-29 (PENGU/USD −11.99 %, S/USD −12.54 %), and CHIP/USD never filled.** The 11 range from −25.5 % to +34.3 %, so this is thin evidence either way. The other 35 opened in the window: **−0.14 %** over 34 closed. **The other three adjusted cells showed no measurable effect in the week:** crypto `vwap_pullback` admissions 361 → 383 and trades 1 → 0; crypto `vwap_bounce` passes the geometry guard (176 of 176) but reached **zero** SQE admissions in either week, so something downstream of this batch still stops it; xStock `vwap_pullback` admissions 299 → 265 and trades 17 → 0 — ⚠️ **but xStock opening fell on every strategy, and why is NOT established.** Coltrane measured the shared total-exposure cap refusing 43 of 43 xStock attempts on 09-17..18 (before this window) and 99.4 % of attempts since 09-22; the max-open-positions check is another candidate — it was running during the window and still is: CC-C's `e41359ee8` retires it in code (2026-09-29) but is not deployed. **The xStock cells are too thin to judge either way.**

### (b) What decision was taken on it, and by whom
**KYLE, 2026-09-28 (Desktop chat): keep `strong_bull_trend` as shipped, and every other row.** His reasoning, verbatim: *"There is no limit to its size, so 64% is a comment on the number of SBT signals passing the SQE relative to others. Once in the RTB, then the ranking system should take over. If I am correct, then we should leave SBT alone and look at how the other strategy adjustments look."* **The object, re-derived at the ref by a second reader and re-checked by CC-B:** the `admitted` row (`signal-orchestrator.ts:1854-1888`) is written AFTER the SQE and AFTER a fire-and-forget RTB enqueue (`:1486-1488`) whose outcome it does not wait for — so it is written even when the RTB refuses the signal (pair exclusivity, class gate, re-entry cooldown, or an existing kept row; in the window, 2,224 crypto `strong_bull_trend` pair-exclusivity refusals — `signal_eval_archive` rows with `reject_stage='sqe'` — each also carry an `admitted` row within seconds) — and a persisting setup re-mints it on every 30-second cycle (measured at about 1.3 rows per symbol per cycle). **So arm 1 counted how long `strong_bull_trend` setups stayed alive after passing the SQE — not how many entered the RTB, and not what the ranking opened.** ⚠️ **Counted on the right object it still fires, by half a point: 25.5 % of trades opened (25.00 % of trades filled, on the line).** The archive writer can drop rows on overflow, so the counts are a floor; the 63.6 % share is not.
**Reported to Kyle AFTER his decision, because both bear on it:** the `strong_bull_trend` figure he was shown (+3.02 %) is now +1.07 % over 11 filled trades, and counted on trades opened the crowding arm still fires, by half a point (25.5 %). **His call stands unless he reopens it.**
⇒ **NO ROLLBACK — A KYLE OVERRIDE OF THE PRE-REGISTERED CONSEQUENCE, recorded as one. The six rows stay. The pre-registered text is kept exactly as written, not rewritten to pass. The arm counted the wrong thing; counted on the right thing it still fires by half a point; Kyle's reason is not the count but the premise — the RTB ranking decides what opens.**
⛔ **The lesson, recorded because it is mine:** a crowding guard must count what the ranking OPENS, not SQE-pass rows that repeat every cycle; and a pre-registration must be the document written before the deploy, not a restatement added after it. `MISTAKE: wrong-object [B-REACH-BASELINE-ADJUST] — the pre-registered crowding arm counted SQE admission rows (re-counted every cycle into an unbounded RTB pool) instead of trades opened.`

### (d) AFTER THE CLOSE — KYLE 2026-09-30, AND THE FIRST READ OF ALL SIX SETTINGS
**Kyle, 2026-09-30:** *keep the strong_bull_trend override and keep observing it;* and the other adjusted strategies had no reporting — *"I would like to understand what's happened there."* ⇒ **the override stands, and a weekly read of all six rows is scheduled (`8a7b57c8`, first 2026-10-07T12:00Z, re-minted each week).** The pre-registered criterion covered only strong_bull_trend and the class P&L; nothing had been set for the other cells, which is why nothing was reported.
**First read, 2026-09-30, paper trades opened since the deploy (2026-09-20T21:19:40Z) against the same length of time before it** (queries: `B_REACH_BASELINE_ADJUST_EVIDENCE/paper_cells_pre_post.sql`, `paper_reject_reasons.sql`):
| setting | paper trades before → after | what happened |
|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 0 → 20 opened, 16 filled | 6 winners, average −0.42 % per filled trade, net −$12.61; 3 still open. **PREVIOUSLY STATED: +1.07 % over 11 filled. NOW: −0.42 % over 16 filled. REASON: the earlier figure covered the first seven days; the trades opened since were weaker.** |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 → 0 | unexercised |
| vwap_pullback crypto, min_rr 1.95 | 1 → 0 | its signals pass the SQE (431 admitted rows) but none was picked to open |
| vwap_bounce crypto, min_rr 1.95 | 0 → 0 | all 1,406 paper evaluations rejected at the SQE's Net Expectancy gate, just below zero after fees — the lower floor cannot help a signal the fees already sink |
| vwap_pullback xStock, reach 6.0 | 17 → 1 | xStock opening fell for every strategy (22 → 6), the shared exposure cap (Coltrane); not this setting |
**In the VTS the settings did open the gates** (simulated trades opened: vwap_pullback crypto 179 → 346, vwap_pullback xStock 645 → 726, strong_bull_trend crypto 832 → 29,120), but the simulated outcomes are thin in this window and straddle the 2026-09-15 change to how crypto VTS exits are priced, so they are not a verdict. ⚠️ The xStock strong_bull_trend VTS rows are the `#1068` contamination and are not read at all.
**KYLE'S TWO FOLLOW-UP QUESTIONS (2026-09-30), ANSWERED FROM THE OBJECTS:**
- **Why has strong_bull_trend never run on xStock?** ⛔ **It is switched OFF for xStock** — `module_constants` `strategy_gates` `xstock_spot` `strong_bull_trend` `enabled=false`, set 2026-05-11 by the xStock onboarding (`b79.0m.a`, 10 of 19 strategies off; `isStrategyEnabledForAssetClass`, `canonical-regime-strategy-map.ts:1220`). The xStock loop skips it before recording anything (`eval-cycle.ts:472-490`): since 2026-09-28 the xStock strong-trend lane ran 41,557 evaluations in the regime strong_bull_trend belongs to, all on morning_star and vwap_pullback. ⚠️ **So this batch's two xStock strong_bull_trend rows tune a strategy that cannot run.** The "xStock 7 of 7 guard passes" in §0 (c) were STX/USD and STRK/USD — two of the 17 names that are also Kraken crypto coins (`#1024`/`#1068`), evaluated on crypto prices — not xStock evidence. Whether to switch it on is a decision for Kyle; placed with `B-SILENT-STRATEGY-CENSUS` (sprint row 52), which already asks why wired strategies never evaluate.
- **Why does crypto vwap_pullback pass the SQE but never open?** ESTABLISHED: the shadow ranking record shows the ranker SELECTED it 293 times since the change (`rtb_shadow_pairings.promoted`, "rank < openSlots"), on eight small coins (PLAY/USD 163 times in two hours on 09-25; TREAD, TRAC, CAP, GNOT and others), and none produced a trade (`promoted_trade_id` null on all); no other position held those coins at the time. **NOT YET ESTABLISHED: what refuses it after selection** — the logs from those episodes have rotated away. A read-only capture of the promotion path is running on staging for 7 days (`/tmp/cc-b-vwp-catch.log`) to read the next occurrence.

⇒ **So far only strong_bull_trend crypto has produced evidence, and it is the thing to watch.** The weekly read carries it, alongside the successor test `#1095` (sprint row 135a).

**WEEKLY READ 2, 2026-10-07 (alert `8a7b57c8`; queries as above plus a reason-collapsed reject census and a split at the 2026-10-06 15:52:57Z paper reset — the reset flattened every position and restarted the balance at $820, so the two sides are different books and are not added together for anything but the cell totals).**
| setting | since the deploy (09-20 21:19Z → 10-07) | since the reset | where its signals stop |
|---|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 34 closed (30 filled), **10 winners, average −1.66 % per filled trade, net −$58.57**, 3 still open | 9 opened, 3 closed: 0 winners, average −5.49 %, net −$6.31 | — (it opens) |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 | 0 | **0 evaluations** — the strategy is switched off for xStock (see Kyle's question below); unexercised by construction |
| vwap_pullback crypto, min_rr 1.95 | 0 trades | 0 | 755 admitted by the SQE, 454 rejected at Net Expectancy (427 maker / 27 taker) — **and the open question from read 1 is now ANSWERED (below)** |
| vwap_bounce crypto, min_rr 1.95 | 0 trades | 0 | all 2,220 paper evaluations rejected at the SQE's Net Expectancy gate, just below zero after fees; 0 admitted |
| vwap_pullback xStock, reach 6.0 | 22 closed rows (9 filled): **0 winners, average −2.61 %, net −$10.72**; 13 still open | not split | 685 admitted; 1 duplicate pair, 1 regime weight |
**PREVIOUSLY STATED (read 1, 09-30): strong_bull_trend crypto −0.42 % over 16 filled, 6 winners, −$12.61. NOW: −1.66 % over 30 filled, 10 winners, −$58.57. REASON: 14 more filled trades, mostly before the reset; the strategy's per-trade result has worsened for two weeks running.**
**Its share of crypto opens (the crowding question, `#1095`, row 135a — held by Kyle 2026-10-05):** 28 of 78 between the deploy and the reset (35.9 %); **9 of 9 since the reset (100 %)**. Since the reset no other crypto strategy has opened a trade at all. xStock: 0 of 71.
**ANSWERED — why crypto vwap_pullback passes the SQE but never opens.** The 7-day read-only capture (`/tmp/cc-b-vwp-catch.log` on staging, 2026-09-29 23:37Z → 10-06 23:37Z, 306,964 lines) caught it: the ranker picked NIL/USD/vwap_pullback **305 times** (10-06 04:10Z → 07:04Z), and **every one of the 305 was refused at the trade-safety check by `MAX_TOTAL_EXPOSURE`** (e.g. *"$958.78 > $818.78 (100 % limit)"*) after the signal had already been removed from the RTB pool. Control: every `vwap_pullback` refusal in the capture, crypto and xStock together, is the same reason — 583 of 583. **So it is the shared exposure cap Coltrane found for xStock opens, not anything in this batch's settings.** Its fix is CC-C's `B-SIZING-DEC-RESTORE`, whose third increment rides the 2026-10-07 deploy; the next weekly read is the first that can show whether vwap_pullback crypto then opens.
⚠️ **Not established here:** why strong_bull_trend's three post-reset closes average −5.49 % (n = 3). The post-reset stop-outs as a population are being worked under the pre-sprint simulation-truth plan (`Scope Files/PRE_SPRINT_SIMULATION_TRUTH_PLAN.md`), not in this read.

**WEEKLY READ 3, 2026-10-16 09:11Z UTC (alert `7bda2e3e`, due 10-14 12:00Z — run two days late: the crew was on its Codex stand-ins 10-13 → 10-16 and the row was not picked up). Queries as read 2; population: paper trades OPENED since the deploy, split at the 2026-10-06 15:52:57Z reset; averages are per filled trade, equal-weight; `still open` counts open positions opened in the window. Reject census: `signal_eval_archive`, non-VTS, since read 2 (2026-10-07 13:00Z), reason numbers collapsed, no LIMIT.**
| setting | before the reset (deploy → 10-06) | since the reset (10-06 → 10-16) | where its signals stop (since read 2) |
|---|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 28 closed (27 filled), 10 winners, average −1.23 %, net −$52.26 | **32 closed (29 filled), 8 winners, average −2.12 %, net −$24.42**; 3 still open | — (it opens) |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 | 0 | 0 evaluations — switched off for xStock (read 1); unexercised by construction |
| vwap_pullback crypto, min_rr 1.95 | 0 | **1 opened and filled** (−6.72 %, −$2.63) — the first since the deploy | 300 admitted; 720 rejected at Net Expectancy (610 maker / 88 taker / 22 maker); 8 duplicate pair; 1 retired by the RTB price check |
| vwap_bounce crypto, min_rr 1.95 | 0 | 0 | **all 2,075 rejected at Net Expectancy** (maker mode, not positive after fees); 0 admitted |
| vwap_pullback xStock, reach 6.0 | 1 closed (1 filled), −1.14 % | **124 closed (105 filled), 18 winners, average −1.64 %, net −$67.59**; 15 still open | 563 admitted; 46 retired by the RTB price check (37 stop, 9 target); 6 duplicate pair; 1 regime weight |
**PREVIOUSLY STATED (read 2, 10-07): strong_bull_trend crypto since the reset 3 closed, 0 winners, −5.49 %; vwap_pullback crypto 0 trades. NOW: 29 filled since the reset, 8 winners, −2.12 %; vwap_pullback crypto 1 trade. REASON: nine more days of trading; the exposure-cap fix (`B-SIZING-DEC-RESTORE` inc 3, deployed 10-07) let vwap_pullback crypto open once.** *(Read 2's "since the deploy" row mixed both sides of the reset; this read keeps them apart in every cell.)*
**Crowding (`#1095`, row 135a, held by Kyle 2026-10-05):** strong_bull_trend opened **35 of 44 crypto trades since the reset (79.5 %)** — read 2: 9 of 9. Before the reset: 28 of 78 (35.9 %). The other 9 since the reset: reverse_impulse 3, morning_star 3, vwap_pullback 1, sma_trend_ride 1, volatility_edge 1. xStock: 0 of 230 (switched off).
⚠️ **New, and the largest cell now: vwap_pullback xStock opened 139 of 230 xStock trades since the reset (60.4 %)** and is losing on the same pattern — 18 winners in 105 filled (17 %), −1.64 % per filled trade. Before the reset it opened 1. **Not established here: whether the reach 6.0 setting is what lets these through, or whether xStock opening simply resumed for everyone after the exposure-cap fix** (read 1 traced the pre-reset drop to that cap). The question is for the xStock post-reset stop-out work under the pre-sprint simulation-truth plan, and is put to Kyle with this read.

**WEEKLY READ 4, 2026-11-04 ~14:20Z UTC (alert `510a2e6a`, due 10-21 12:00Z — run two weeks late: the crew was frozen 10-21 → 11-04, and the row had no repeat setting, `#1074`). Queries: the read-3 form, staging `/tmp/ccb_six4.sql` (cells split at the reset; shares of opens = closed + still open since the reset; reject census since read 3, non-VTS, reason numbers collapsed, no LIMIT).**
| setting | before the reset (deploy → 10-06) | since the reset (10-06 → 11-04) | where its signals stop (since read 3) |
|---|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 28 closed (27 filled), 10 winners, average −1.23 %, net −$52.26 | **58 closed (45 filled), 12 winners, average −3.47 %, net −$61.88**; 4 still open | 37,116 admitted; 5,167 RTB price shadow; 2,182 duplicate pair; 221 + 10 retired by the RTB price check (stop / target); 88 regime weight |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 | 0 | switched on 10-16; 0 trades — the gate refuses 615,386 of 615,386 (`B-SILENT-STRATEGY-CENSUS`, Kyle 11-04: no second window, trace the cause) |
| vwap_pullback crypto, min_rr 1.95 | 0 | 1 filled (−6.72 %, −$2.63) — unchanged since read 3 | 948 admitted; 114 RTB price shadow; 7 retired by the price check; 3 duplicate pair |
| vwap_bounce crypto, min_rr 1.95 | 0 | 0 | **NO paper rows of any stage since 2026-10-14** (VTS rows only); read 3 had 2,075 Net Expectancy rejects |
| vwap_pullback xStock, reach 6.0 | 1 closed (1 filled), −1.14 % | **271 closed (230 filled), 45 winners, average −0.93 %, net −$83.45**; 14 still open | 1,002 admitted; 5,842 RTB price shadow; 152 + 66 retired by the price check; 14 duplicate pair; 3 entry-fill refusals; 3 regime weight |
**PREVIOUSLY STATED (read 3, 10-16): strong_bull_trend crypto since the reset 29 filled, 8 winners, −2.12 %, −$24.42; vwap_pullback xStock 105 filled, 18 winners, −1.64 %, −$67.59. NOW: 45 filled, 12 winners, −3.47 %, −$61.88; and 230 filled, 45 winners, −0.93 %, −$83.45. REASON: 19 more days of trading. strong_bull_trend crypto's per-trade result worsened for the fourth read running; vwap_pullback xStock's improved per trade (17 % → 20 % winners) while its losses kept growing in dollars.**
**Shares of opens since the reset:** strong_bull_trend **62 of 85 crypto opens (72.9 %)** (read 3: 35 of 44, 79.5 %); vwap_pullback **285 of 537 xStock opens (53.1 %)** (read 3: 139 of 230, 60.4 %).
⚠️ **A SYMPTOM, NOT A CAUSE — not established here:** since about 2026-10-15 the archive holds **no paper Net Expectancy rejection for any crypto signal** (0 of 5,059 crypto paper SQE rows since 10-16 09:11Z carry a Net Expectancy reason), and vwap_bounce crypto stopped producing paper rows at all after 10-14 (paper SQE rows 18 / 9 / 128 on 10-12 / 13 / 14, then none). Either something changed what the SQE refuses or records around 10-14/15, or the strategy stopped being evaluated. **DISPOSITION: review scheduled — establish it at read 5 (2026-11-11), from the deploy record of 10-14/15 and the code at those shas, before anything is claimed.**

**WEEKLY READ 5, 2026-11-11 12:43:38.886Z UTC (alert `74bd6def`, due 12:00Z). Queries: the read-4 form, in one read-only repeatable-read snapshot; cells split at the reset; shares of opens = closed + still open since the reset; reject census since read 4 (`2026-11-04 14:20Z`), non-VTS, reason numbers collapsed, no LIMIT.**
| setting | before the reset (deploy → 10-06) | since the reset (10-06 → 11-11) | where its signals stop (since read 4) |
|---|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 28 closed (27 filled), 10 winners, average −1.23 %, net −$52.26 | **69 closed (55 filled), 14 winners, average −3.38 %, net −$72.45**; 3 still open | 10,762 admitted; 1,860 RTB price shadow; 1,181 duplicate pair; 50 + 1 retired by the RTB price check (stop / target); 2 friction-coverage shadows |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 | **36 closed (27 filled), 3 winners, average −1.22 %, net −$12.18**; 6 still open | 572 admitted; 1,386 RTB price shadow; 118 + 6 retired by the RTB price check (stop / target); 18 duplicate pair; 11 friction-coverage shadows; 1 regime weight |
| vwap_pullback crypto, min_rr 1.95 | 0 | 1 filled (−6.72 %, −$2.63) — unchanged since read 3 | 136 admitted; 37 RTB price shadow; 2 regime weight; 1 retired by the RTB price check |
| vwap_bounce crypto, min_rr 1.95 | 0 | 0 | 0 archived rows of any stage. The strategy is still evaluated: the complete `2026-11-09 19:23:50Z → 2026-11-10 00:00:02Z` log holds 25 vwap_bounce policy refusals, all `maker_not_positive` for INIT/USD, inside 3,247 policy refusals of all strategies. It stops before the SQE/archive. |
| vwap_pullback xStock, reach 6.0 | 1 closed (1 filled), −1.14 %, net −$1.92 | **316 closed (273 filled), 54 winners, average −0.92 %, net −$99.12**; 6 still open | 1,277 RTB price shadow; 377 admitted; 34 + 4 retired by the RTB price check (stop / target); 5 friction-coverage shadows; 4 duplicate pair; 2 regime weight; 1 entry-fill stop refusal |
**PREVIOUSLY STATED (read 4, 11-04): strong_bull_trend crypto since the reset 45 filled, 12 winners, −3.47 %, −$61.88; strong_bull_trend xStock 0; vwap_pullback xStock 230 filled, 45 winners, −0.93 %, −$83.45. NOW: 55 filled, 14 winners, −3.38 %, −$72.45; 27 filled, 3 winners, −1.22 %, −$12.18; and 273 filled, 54 winners, −0.92 %, −$99.12. REASON: seven more days of trading, and the switched-on strong_bull_trend xStock cell is now exercised.**
**Shares of opens since the reset:** strong_bull_trend **72 of 100 crypto opens (72.0 %)** (read 4: 62 of 85, 72.9 %); vwap_pullback **322 of 652 xStock opens (49.4 %)** (read 4: 285 of 537, 53.1 %).

**Read-4 cause established — the missing crypto paper Net Expectancy archive rows are working-as-designed after `B-CLASS-LEG-FILL-MODE`, not a silent SQE/archive failure.** Exact deployed ref `097306d1a91d5bb0dfc9cc9d376ec84887861aeb`, deployed `2026-10-15T16:29:18Z`: the fill-policy overlay first refuses a crypto `maker_only` choice unless adjusted maker Net Expectancy is positive (`maker-taker-decision.ts:209-220` at that ref), and the orchestrator returns before constructing or running the SQE input (`signal-orchestrator.ts:1097-1106`; SQE begins at `:1143-1166`). Every value that does reach the SQE is therefore already positive; the SQE's Net Expectancy failure requires that same value to be non-positive (`signal_quality_evaluator.ts:355-364`), so that failure is unreachable on this path. Before the deploy, read 3's registered positive control found 2,075 vwap_bounce crypto paper Net Expectancy rejections; after it, the retained archive scan found **24,683,796 crypto paper archive rows from 2026-10-27 onward, including 6,087 SQE rows, and 0 Net Expectancy reasons**. The log control above proves the replacement refusal is active for vwap_bounce itself. **DISPOSITION: established at read 5; no defect and no new work.**

**WEEKLY READ 6, 2026-11-19 23:25:16Z UTC (alert `f3dca179`, due 11-18 12:00Z; taken ~35 h late because of Kyle's usage stop 11-16 19:40Z → 11-19 23:00Z).**
- **Queries:** read 5's form, in one repeatable-read snapshot via `dt-sql` (KD-96, the sanctioned read). `dt-sql` is read-only by construction, so the read-only `SET` was removed.
- **Cells:** split at the reset; mode = paper.
- **Shares of opens:** closed + still open since the reset.
- **Reject census:** since read 5 (`2026-11-11 12:43:38Z`), non-VTS, numbers in reasons collapsed, no LIMIT.
- **Positive control for the census:** four of the five cells return rows, so the instrument reaches the archive.
- ⚠️ **Not a 7-day sample:** this window is **8.4 days** long, and it includes the 8c real-price switch-on for crypto (KD-91, 2026-11-16 09:45:01Z). Crypto cells after that instant are 8c-affected and are not separated here.

| setting | before the reset (deploy → 10-06) | since the reset (10-06 → 11-19) | where its signals stop (since read 5) |
|---|---|---|---|
| strong_bull_trend crypto, reach 6.5 | 28 closed (27 filled), 10 winners, average −1.23 %, net −$52.26 | **113 closed (88 filled), 24 winners, average −1.76 %, net −$64.59**; 5 still open | 3,772 admitted; 1,878 duplicate pair; 732 RTB price shadow; 44 friction-coverage shadows; 10 regime weight; 3 + 3 retired by the RTB price check (target / stop) |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | 0 | **122 closed (109 filled), 12 winners, average −1.00 %, net −$34.12**; 4 still open | 507 admitted; 438 RTB price shadow; 88 friction-coverage shadows; 19 duplicate pair; 11 + 2 retired by the RTB price check (stop / target); 2 regime weight; 1 entry window; 1 entry-fill stop |
| vwap_pullback crypto, min_rr 1.95 | 0 | 2 closed (2 filled), 1 winner, average +1.30 %, net −$0.16 | 32 admitted; 29 duplicate pair; 1 RTB price shadow; 1 friction-coverage shadow |
| vwap_bounce crypto, min_rr 1.95 | 0 | 0 | 0 archived rows. It still stops before the SQE on `maker_not_positive`, as established at read 5. |
| vwap_pullback xStock, reach 6.0 | 1 closed (1 filled), −1.14 %, net −$1.92 | **379 closed (334 filled), 62 winners, average −0.93 %, net −$114.41**; 1 still open | 346 admitted; 173 RTB price shadow; 68 friction-coverage shadows; 3 stop distance at fill; 3 retired by the RTB price check (stop); 2 duplicate pair; 1 entry-fill stop; 1 entry window |

**PREVIOUSLY STATED (read 5, 11-11):**
- strong_bull_trend crypto since the reset: 55 filled, 14 winners, −3.38 %, −$72.45;
- strong_bull_trend xStock: 27 filled, 3 winners, −1.22 %, −$12.18;
- vwap_pullback crypto: 1 filled, −$2.63;
- vwap_pullback xStock: 273 filled, 54 winners, −0.92 %, −$99.12.

**NOW:**
- strong_bull_trend crypto: 88 filled, 24 winners, −1.76 %, −$64.59;
- strong_bull_trend xStock: 109 filled, 12 winners, −1.00 %, −$34.12;
- vwap_pullback crypto: 2 filled, −$0.16;
- vwap_pullback xStock: 334 filled, 62 winners, −0.93 %, −$114.41.

**REASON:** 8.4 more days of trading. The 33 strong_bull_trend crypto trades filled since read 5 netted about +$7.86 between them, lifting the cell's average from −3.38 % to −1.76 %. The 82 strong_bull_trend xStock trades filled since read 5 netted about −$21.94.

**Shares of opens since the reset:**
- strong_bull_trend: **118 of 164 crypto opens (72.0 %)** (read 5: 72 of 100, 72.0 %);
- vwap_pullback: **380 of 914 xStock opens (41.6 %)** (read 5: 322 of 652, 49.4 %).

**WEEKLY READ 7, 2026-11-25 12:17:45.615271Z (alert `55ac2b76-fc3c-4008-bf35-86db6d6c7391`, due 12:00Z).**

One `dt-sql` repeatable-read snapshot. Paper entries are grouped by `opened_at`. The first interval begins at the September 20 deployment and ends at the paper reset on October 6 15:52:57Z. Crypto opens after the reset split at the November 16 09:45:01Z 8c switch. Terminal rows have a close timestamp. Count those once with current paper positions for opens, including attempts subsequently marked never filled. Compute returns and winners only from terminal rows with an actual entry price, excluding never-filled attempts. Every filled terminal row below has a non-null return. Still-open counts come from the position store. Across these cells, none of those positions was pending.

| setting | open-time interval | opened | filled and closed | winners | mean net % | net USD | still open |
|---|---|---:|---:|---:|---:|---:|---:|
| strong_bull_trend crypto, reach 6.5 | before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | since 8c | 52 | 38 | 12 | −2.0061 | −22.55 | 4 |
| vwap_bounce crypto, min_rr 1.95 | before reset | 0 | 0 | 0 | — | — | 0 |
| | reset to 8c | 0 | 0 | 0 | — | — | 0 |
| | since 8c | 1 | 1 | 0 | −2.9241 | −1.58 | 0 |
| vwap_pullback crypto, min_rr 1.95 | before reset | 0 | 0 | 0 | — | — | 0 |
| | reset to 8c | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | since 8c | 5 | 4 | 2 | +2.2145 | +3.66 | 0 |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | before reset | 0 | 0 | 0 | — | — | 0 |
| | since reset | 155 | 130 | 14 | −1.1764 | −55.65 | 13 |
| vwap_pullback xStock, reach 6.0 | before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | since reset | 391 | 345 | 62 | −0.9463 | −122.63 | 1 |

**Archive census, Nov 19 23:25:16Z through this snapshot.** No limit. Grouped by mode, class, strategy, stage, gate and the first 60 characters of the reason with numeric spans collapsed. All 4,343 matching non-VTS rows were `paper_sim`. An admission is an archive event and can repeat within a symbol. A shadow is an observation.

| cell | all matching rows | complete stage and reason counts |
|---|---:|---|
| strong_bull_trend crypto | 2,448 | 1,431 admitted; 582 duplicate pair; 361 RTB price shadow; 30 friction coverage shadow; 25 RTB ask at/through stop; 19 regime weight |
| vwap_bounce crypto | 9 | 6 admitted; 2 RTB price shadow; 1 friction coverage shadow |
| vwap_pullback crypto | 512 | 282 admitted; 179 duplicate pair; 45 RTB price shadow; 4 friction coverage shadow; 2 regime weight |
| strong_bull_trend xStock | 1,035 | 794 RTB price shadow; 172 admitted; 34 friction coverage shadow; 25 RTB ask at/through stop; 5 duplicate pair; 2 RTB ask at/through target; 1 entry-fill ask at/through stop; 1 entry window; 1 regime weight |
| vwap_pullback xStock | 339 | 266 RTB price shadow; 54 admitted; 12 friction coverage shadow; 6 RTB ask at/through stop; 1 duplicate pair |

**New direct carrier:** read 6 recorded zero archived rows for crypto VWAP Bounce. This window has one filled and closed paper trade, PEARL/USD (`eadf51c2-2029-4958-87c4-728d50a648b9`). Its maker placement was November 22 at 11:37:44.201Z. The later maker-fill stamp records decision ask 1.9900 against the filled limit 2.0081 and a 166 ms book quote age. `opened_at` is the placement timestamp. The trade closed at 12:13:44.552Z at 1.9732 with `stop_hit`, for −2.9241 % / −$1.58. The `position_closed` event binds the trade ID to position `1be3f765-ee69-4a4a-aaa1-f500661d145d`, which identifies the exit archive event at the same time and prices. All nine evaluation archive events were PEARL/USD, including the engine's admission at placement and one friction coverage shadow. Those evaluation events describe stages around placement. The durable fill and close establish the one outcome on the post-switch path. One outcome does not isolate the effect of 8c.

`REVIEWER: claim-only · what settles the paper crypto VWAP Bounce fill? · HIT: maker placement precedes fill, the entry-fill-labelled archive row is a shadow, and the exit archive uses the position ID · re-derived y`

**Tracked opens and counting control.** Strong Bull Trend was 143/215 (66.5 %) of counted crypto opens since the reset, with 91/128 (71.1 %) before 8c and 52/87 (59.8 %) after it. VWAP Pullback was 391/1,013 (38.6 %) of counted xStock opens since the reset. A follow-up read returned five crypto and fourteen xStock post-reset history rows without a close timestamp. All nineteen had a current position in the same mode, class, symbol and strategy. Excluding unclosed history rows from the opens union prevents double-counting. With this rule, a reconstruction of entries opened before read 6's timestamp returned 113/159 crypto Strong Bull Trend and 379/905 xStock VWAP Pullback. The numbers previously printed in read 6 were 118/164 and 380/914 respectively. The pre-reset result reproduces 28 crypto Strong Bull Trend opens with 27 filled closes and one filled xStock VWAP Pullback close. The six governed settings matched the deployed values at the start of this batch, including both Strong Bull Trend reach rows and its xStock floor. The weekly read made no settings change.

**WEEKLY READ 8, 2026-12-02 12:08:37.10846Z (alert `017a7eb9-6be3-4f01-a2da-d6e94bda37e6`, due 12:00Z).**

The read-7 method as written above, in one `dt-sql` read-only repeatable-read snapshot. The query is committed this time: `B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_8.sql`. It was rebuilt from the read-7 text because the read-7 query was never committed. **Control, in the same snapshot:** entries opened before read 7's timestamp, with outcomes limited to closes by that timestamp. This reproduced every opened, filled, winner and net USD figure in the read-7 table exactly, across all thirteen cell-intervals. Every filled terminal row has a non-null return. Every current position counted is in state `open`.

| setting | open-time interval | opened | filled and closed | winners | mean net % | net USD | still open |
|---|---|---:|---:|---:|---:|---:|---:|
| strong_bull_trend crypto, reach 6.5 | before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | since 8c | 61 | 44 | 14 | −2.2880 | −34.65 | 3 |
| vwap_bounce crypto, min_rr 1.95 | since 8c (none earlier) | 2 | 2 | 0 | −3.1356 | −3.28 | 0 |
| vwap_pullback crypto, min_rr 1.95 | reset to 8c (none before) | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | since 8c | 5 | 4 | 2 | +2.2145 | +3.66 | 0 |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | since reset (none before) | 213 | 174 | 30 | −0.9357 | −60.88 | 13 |
| vwap_pullback xStock, reach 6.0 | before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | since reset | 404 | 356 | 66 | −0.9207 | −123.51 | 1 |

**PREVIOUSLY STATED (read 7) → NOW, and the week's increment (trades that filled and closed since read 7):**
- strong_bull_trend crypto since 8c: 38 filled, 12 winners, −2.0061 %, −$22.55 → **44 filled, 14 winners, −2.2880 %, −$34.65.** REASON: 6 new fills, 2 winners, −$12.10 between them.
- vwap_bounce crypto since 8c: 1 filled, −$1.58 → **2 filled, 0 winners, −$3.28.** REASON: one more stop-out, −$1.70.
- vwap_pullback crypto: unchanged — no new crypto VWAP Pullback opens this week.
- strong_bull_trend xStock since reset: 130 filled, 14 winners, −1.1764 %, −$55.65 → **174 filled, 30 winners, −0.9357 %, −$60.88.** REASON: 44 new fills, 16 winners, −$5.23 between them. This is its best week by winner rate (16/44), but it is still net negative.
- vwap_pullback xStock since reset: 345 filled, 62 winners, −0.9463 %, −$122.63 → **356 filled, 66 winners, −0.9207 %, −$123.51.** REASON: 11 new fills, 4 winners, −$0.88 between them.

**Shares of counted opens since the reset:** Strong Bull Trend **152/231 (65.8 %)** of crypto, with 91/128 (71.1 %) before 8c and **61/103 (59.2 %)** after it (read 7: 143/215, 66.5 %; after 8c 52/87, 59.8 %). VWAP Pullback **404/1,107 (36.5 %)** of xStock (read 7: 391/1,013, 38.6 %).

**Archive census, read 7's timestamp through this snapshot (about 7 days; read 7 covered about 5.5).** No limit. Grouped by mode, class, strategy, stage, gate and the first 60 characters of the reason with numbers collapsed. All 14,000 matching non-VTS rows were `paper_sim`. An admission is an archive event and can repeat within a symbol. A shadow is an observation.

| cell | all matching rows | complete stage and reason counts |
|---|---:|---|
| strong_bull_trend crypto | 6,795 | 4,184 admitted; 1,866 RTB price shadow; 663 duplicate pair; 37 RTB ask at/through stop; 30 regime weight; 9 friction coverage shadow; 6 RTB ask at/through target |
| vwap_bounce crypto | 43 | 22 admitted; 15 RTB price shadow; 4 RTB ask at/through stop; 1 friction coverage shadow; 1 RTB ask at/through target |
| vwap_pullback crypto | 289 | 231 admitted; 57 RTB price shadow; 1 RTB ask at/through target |
| strong_bull_trend xStock | 6,147 | 5,203 RTB price shadow; 666 admitted; 133 RTB ask at/through stop; 67 RTB ask at/through target; 60 friction coverage shadow; 11 duplicate pair; 4 entry window; 2 entry-fill ask at/through stop; 1 regime weight |
| vwap_pullback xStock | 726 | 578 RTB price shadow; 106 admitted; 18 RTB ask at/through stop; 14 friction coverage shadow; 7 RTB ask at/through target; 2 duplicate pair; 1 entry-fill ask at/through stop |

⚠️ **Not established here:** why crypto VWAP Pullback, with 231 admissions this week, produced no paper open. Admissions are archive events, not picks; the read-2 exposure-cap finding is not re-tested by this query. The six governed setting values were not re-read this week. The weekly read made no settings change.

**WEEKLY READ 9, 2026-12-11 00:21:12.277295Z (alert `65f51e35`, due 2026-12-09 12:00Z; read late because sessions were stopped for the usage limit).**

`B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_9.sql`: `weekly_read_8.sql` with the control and the census moved to read 8's timestamp, plus a part E that re-reads the governed settings. One `dt-sql` read-only repeatable-read snapshot. **Control, in the same snapshot:** entries opened before read 8's timestamp, with outcomes limited to closes by that timestamp. This reproduced every opened, filled, winner and net USD figure in the read-8 table exactly, across all thirteen cell-intervals. Every filled terminal row has a non-null return. Every current position counted is in state `open`.

| setting | open-time interval | opened | filled and closed | winners | mean net % | net USD | still open |
|---|---|---:|---:|---:|---:|---:|---:|
| strong_bull_trend crypto, reach 6.5 | before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | since 8c | 87 | 63 | 19 | −2.9983 | −78.91 | 5 |
| vwap_bounce crypto, min_rr 1.95 | since 8c (none earlier) | 4 | 3 | 0 | −3.5894 | −5.42 | 0 |
| vwap_pullback crypto, min_rr 1.95 | reset to 8c (none before) | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | since 8c | 5 | 4 | 2 | +2.2145 | +3.66 | 0 |
| strong_bull_trend xStock, reach 6.5 + min_rr 1.95 | since reset (none before) | 311 | 257 | 48 | −0.9412 | −99.75 | 8 |
| vwap_pullback xStock, reach 6.0 | before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | since reset | 440 | 385 | 73 | −0.8983 | −132.09 | 3 |

**PREVIOUSLY STATED (read 8) → NOW, and the increment (trades that filled and closed since read 8, about 8.5 days):**
- strong_bull_trend crypto since 8c: 44 filled, 14 winners, −2.2880 %, −$34.65 → **63 filled, 19 winners, −2.9983 %, −$78.91.** REASON: 19 new fills, 5 winners, −$44.26 between them. Its worst week since 8c.
- vwap_bounce crypto since 8c: 2 filled, 0 winners, −$3.28 → **3 filled, 0 winners, −$5.42.** REASON: one more stop-out, −$2.14.
- vwap_pullback crypto: unchanged, no new crypto VWAP Pullback opens again this week.
- strong_bull_trend xStock since reset: 174 filled, 30 winners, −0.9357 %, −$60.88 → **257 filled, 48 winners, −0.9412 %, −$99.75.** REASON: 83 new fills, 18 winners, −$38.87 between them.
- vwap_pullback xStock since reset: 356 filled, 66 winners, −0.9207 %, −$123.51 → **385 filled, 73 winners, −0.8983 %, −$132.09.** REASON: 29 new fills, 7 winners, −$8.58 between them.

**Shares of counted opens since the reset:** Strong Bull Trend **178/282 (63.1 %)** of crypto, with 91/128 (71.1 %) before 8c and **87/154 (56.5 %)** after it (read 8: 152/231, 65.8 %; after 8c 61/103, 59.2 %). VWAP Pullback **440/1,301 (33.8 %)** of xStock (read 8: 404/1,107, 36.5 %).

**Governed settings, re-read this week (part E).** All six are unchanged since the batch deploy (`updated_by` `b-reach-baseline-adjust`, 2026-09-20 21:19:29Z): crypto `vwap_bounce` and `vwap_pullback` `min_rr` 1.95; Strong Bull Trend `reach_atr_max` 6.5 on crypto and on xStock; xStock Strong Bull Trend `min_rr` 1.95; xStock VWAP Pullback `reach_atr_max` 6.0. The class wildcards are unchanged (`min_rr` 2.0, `reach_atr_max` 4.0 in both classes).

**Archive census, read 8's timestamp through this snapshot.** No limit. Grouped by mode, class, strategy, stage, gate and the first 60 characters of the reason with numbers collapsed. All 23,434 matching non-VTS rows were `paper_sim`. An admission is an archive event and can repeat within a symbol. A shadow is an observation.

| cell | all matching rows | complete stage and reason counts |
|---|---:|---|
| strong_bull_trend crypto | 12,776 | 6,741 fill-policy maker not positive; 3,284 admitted; 1,914 RTB price shadow; 712 duplicate pair; 45 regime weight (SQE); 38 RTB ask at/through stop; 26 friction coverage shadow; 12 regime weight (RTB revalidation); 4 RTB ask at/through target |
| vwap_bounce crypto | 1,045 | 727 fill-policy maker not positive; 192 admitted; 77 RTB price shadow; 29 duplicate pair; 13 RTB ask at/through stop; 3 RTB ask at/through target; 2 friction coverage shadow; 2 regime weight |
| vwap_pullback crypto | 1,759 | 1,230 admitted; 366 duplicate pair; 139 fill-policy maker not positive; 23 RTB price shadow; 1 RTB ask at/through target |
| strong_bull_trend xStock | 6,453 | 5,192 RTB price shadow; 780 admitted; 223 RTB ask at/through stop; 104 friction coverage shadow; 86 RTB ask at/through target; 29 duplicate pair; 16 regime weight (RTB revalidation); 11 Net Expectancy (RTB revalidation, taker); 6 entry-fill ask at/through stop; 2 regime weight (SQE); 2 entry window; 2 fill-policy no admissible arm |
| vwap_pullback xStock | 1,401 | 1,038 RTB price shadow; 212 admitted; 54 RTB ask at/through stop; 40 friction coverage shadow; 24 RTB ask at/through target; 14 duplicate pair; 6 Net Expectancy (RTB revalidation, taker); 6 regime weight (RTB revalidation); 4 entry-fill stop distance; 2 fill-policy no admissible arm; 1 entry window |

**The census has two new stages and they are new recording, not new behaviour.** The `fill_policy` rows (refused by the class entry fill policy before the SQE) and the `rtb_revalidate` rows begin with B-NETEV-REFUSAL-INSTRUMENT (row 152, `2b4fbea57`, sites A0 and B1). The first `fill_policy` row since November 1 is 2026-12-07 05:47:59.711Z. Read 5 had already established from the log that VWAP Bounce stops at the fill policy on `maker_not_positive` before the archive saw it. **So the census totals are not comparable with read 8's 14,000:** of the 23,434, 7,611 are `fill_policy` (6,741 + 727 + 139 + 2 + 2) and 51 are `rtb_revalidate` (12 + 16 + 11 + 6 + 6), neither recorded before.

⚠️ **Not established here:** why crypto VWAP Pullback, with 1,230 admissions this week, again produced no paper open. Admissions are archive events, not picks, and the read-2 exposure-cap finding is not re-tested by this query. The weekly read made no settings change.

**WEEKLY READ 10, 2026-12-17 13:55:12.932725Z (alert `7d43ed67-ead8-4c82-ab07-da4ec4341939`, due Dec 16 at 12:00Z during the usage stop).**

One read-only repeatable-read `dt-sql` snapshot. Reused `weekly_read_9.sql` at `278358617`, replacing the six uses of the prior snapshot cutoff in parts C and D with 2026-12-11 00:21:12.277295Z. Part C reproduced the read-9 opened, filled, winner, and net USD aggregates across all 13 cell-intervals. Every filled terminal row in part A had `net_pnl_percent`, and every current position counted was in state `open`. The saved query has the executed statements with an updated header. The snapshot contains the retained aggregate output. [Query](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_10.sql) · [Snapshot](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_10_snapshot.txt)

| Setting | Open-time interval | Opened | Filled and closed | Winners | Mean net % | Net USD | Still open |
|---|---|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto, reach 6.5 | Before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | Reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | Since 8c | 110 | 83 | 26 | −2.6602 | −93.01 | 5 |
| VWAP Bounce crypto, min_rr 1.95 | Since 8c | 6 | 5 | 0 | −3.3075 | −7.98 | 0 |
| VWAP Pullback crypto, min_rr 1.95 | Reset to 8c | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | Since 8c | 6 | 5 | 3 | +5.0875 | +11.10 | 0 |
| Strong Bull Trend xStock, reach 6.5 and min_rr 1.95 | Since reset | 377 | 306 | 59 | −0.9138 | −116.80 | 10 |
| VWAP Pullback xStock, reach 6.0 | Before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | Since reset | 463 | 407 | 78 | −0.8796 | −137.77 | 0 |

The Dec 17 snapshot counts these additional rows as filled with a close after the Dec 11 cutoff. Crypto Strong Bull Trend added 20 (7 winners), crypto VWAP Bounce 2 (0 winners), crypto VWAP Pullback 1 (1 winner), xStock Strong Bull Trend 49 (11 winners), and xStock VWAP Pullback 22 (5 winners). The differences in the rounded cumulative net P&L totals were −$14.10, −$2.56, +$7.44, −$17.05, and −$5.68, respectively.

**Open shares:** Strong Bull Trend accounted for 201/319 (63.0%) crypto opens since reset, 91/128 (71.1%) before 8c and 110/191 (57.6%) after 8c. VWAP Pullback accounted for 463/1,450 (31.9%) xStock opens since reset. Part E returned all six batch-stamped settings at their deployed values, including the Strong Bull Trend override.

**Archive stages:** 23,408 matching events from read 9 to this snapshot, all `paper_sim`. The stage counts below are over the registered five cells. `fill_policy` and `rtb_revalidate` are counted at their own stages. An admission can recur and does not identify a trade.

| Cell | Admitted | Entry fill | Fill policy | RTB price | RTB price shadow | RTB revalidation | SQE |
|---|---:|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto | 1,888 | 23 | 15,425 | 4 | 718 | 4 | 399 |
| VWAP Bounce crypto | 184 | 2 | 1,636 | 8 | 40 | 0 | 15 |
| VWAP Pullback crypto | 421 | 1 | 1,190 | 1 | 35 | 0 | 176 |
| Strong Bull Trend xStock | 238 | 68 | 2 | 18 | 652 | 8 | 15 |
| VWAP Pullback xStock | 70 | 27 | 0 | 9 | 123 | 6 | 2 |

The read makes no settings change. Resolve the current carrier only after this evidence is pushed, then arm the Dec 23 12:00 UTC read.

REVIEWER: retained snapshot and report · which totals and interpretations does the snapshot support? · counts reconciled, scope of prior aggregate control and P&L deltas clarified · re-derived y.

**WEEKLY READ 11, 2026-12-23 12:38:29.488212Z (alert `b3605a36-2ac7-48d9-9b48-aca9f5dc9f34`, due Dec 23 at 12:00Z).**

One read-only repeatable-read `dt-sql` snapshot. Reused `weekly_read_10.sql` at `579470cb9`, replacing the six uses of the prior snapshot cutoff in parts C and D with 2026-12-17 13:55:12.932725Z; no other statement changed. Part C reproduced the read-10 opened, filled, winner, and net USD aggregates across all 13 cell-intervals. Every filled terminal row in part A had `net_pnl_percent`, and every current position counted was in state `open`. [Query](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_11.sql) · [Snapshot](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_11_snapshot.txt)

| Setting | Open-time interval | Opened | Filled and closed | Winners | Mean net % | Net USD | Still open |
|---|---|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto, reach 6.5 | Before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | Reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | Since 8c | 123 | 88 | 27 | −2.6306 | −97.65 | 5 |
| VWAP Bounce crypto, min_rr 1.95 | Since 8c | 7 | 5 | 0 | −3.3075 | −7.98 | 0 |
| VWAP Pullback crypto, min_rr 1.95 | Reset to 8c | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | Since 8c | 6 | 5 | 3 | +5.0875 | +11.10 | 0 |
| Strong Bull Trend xStock, reach 6.5 and min_rr 1.95 | Since reset | 455 | 362 | 81 | −0.6652 | −100.35 | 14 |
| VWAP Pullback xStock, reach 6.0 | Before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | Since reset | 469 | 412 | 78 | −0.8806 | −139.86 | 0 |

Against the Dec 17 snapshot, these rows were added as filled with a close after that cutoff: crypto Strong Bull Trend 5 (1 winner), crypto VWAP Bounce 0, crypto VWAP Pullback 0, xStock Strong Bull Trend 56 (22 winners), and xStock VWAP Pullback 5 (0 winners). The differences in the rounded cumulative net P&L totals were −$4.64, $0.00, $0.00, +$16.45, and −$2.09. xStock Strong Bull Trend's cumulative mean moved from −0.9138 % to −0.6652 %; the 56 new closes are one week of one strategy and carry no claim beyond that.

**Open shares:** Strong Bull Trend accounted for 214/334 (64.1%) crypto opens since reset, 91/128 (71.1%) before 8c and 123/206 (59.7%) after 8c. VWAP Pullback accounted for 469/1,548 (30.3%) xStock opens since reset; Strong Bull Trend 455/1,548 (29.4%). Part E returned all six batch-stamped settings at their deployed values, including the Strong Bull Trend override. Part E reads only the `reach_atr_max` and `min_rr` rows for these strategies and the wildcard; the latest `updated_at` among them is 2026-09-20 21:19:29, the batch's own write. It does not read the module's other constants and cannot show a deleted row.

**Archive stages:** 35,052 matching events from read 10 to this snapshot (5.95 days, against read 10's 6.57), all `paper_sim`. The stage counts below are over the registered five cells. `fill_policy` and `rtb_revalidate` are counted at their own stages. An admission can recur and does not identify a trade.

| Cell | Admitted | Entry fill | Fill policy | RTB price | RTB price shadow | RTB revalidation | SQE |
|---|---:|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto | 4,049 | 13 | 15,796 | 62 | 3,686 | 25 | 164 |
| VWAP Bounce crypto | 75 | 1 | 2,924 | 7 | 98 | 1 | 17 |
| VWAP Pullback crypto | 816 | 0 | 1,667 | 8 | 159 | 0 | 0 |
| Strong Bull Trend xStock | 602 | 80 | 6 | 145 | 3,973 | 143 | 17 |
| VWAP Pullback xStock | 67 | 10 | 2 | 14 | 413 | 10 | 2 |

Against read 10, the moves recorded for the next read are crypto Strong Bull Trend admissions (1,888 → 4,049) and RTB price shadow rows on both Strong Bull Trend cells (718 → 3,686 crypto; 652 → 3,973 xStock), and xStock Strong Bull Trend RTB revalidations (8 → 143: 72 `xstock_weekend_closure`, 57 non-positive Net Expectancy, 14 regime weight). They are not a ranking: by absolute change, crypto `fill_policy` rows also rose (VWAP Bounce +1,288, VWAP Pullback +477, Strong Bull Trend +371). These are archive event counts over unequal windows, not trades, and no cause is claimed here; the counts are recorded for the next read to compare.

The read makes no settings change. Resolve the current carrier only after this evidence is pushed, then arm the Dec 30 12:00 UTC read.

**WEEKLY READ 12, 2026-12-30 12:54:12.408091Z (alert `66cfd0bc-45b6-40a9-bd12-02b935415275`, due Dec 30 at 12:00Z).**

The noon read was recovered in the 12:54–13:08 UTC slot authorized in PM receipt `1587812789412692162`. INFRA cleared the exact query in `1587815669066629291` after the Birth Cap OFF check and ten main-pool minute reports, with no waits over one second or acquisition timeouts across 14,278 checkouts. The reader's immediate status check returned unlocked. The single read ran from 12:54:08.644556 to 12:55:22.483193 UTC, before both the 13:01:53 rotation and the PM cutoff. These results are for the actual 12:54:12.408091 UTC database snapshot.

The read used one read-only repeatable-read transaction. Only the six parts C and D cutoff literals changed from the read-11 query at `846604fff85c35d31fd17f6371229a90dcb05531`, advancing to the Dec 23 12:38:29.488212 UTC snapshot. The retained executed query carries the inherited read labels and preserves part E and the paper reset and crypto 8c boundaries. Part C reproduced all four prior aggregates across all 13 cell-intervals, including nonzero controls. All 1,043 filled terminal rows in part A carried a return, and all 19 current positions counted there were in state `open`. [Query](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_12.sql) · [Snapshot](B_REACH_BASELINE_ADJUST_EVIDENCE/weekly_read_12_snapshot.txt)

| Setting | Open-time interval | Opened | Filled and closed | Winners | Mean net % | Net USD | Still open |
|---|---|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto, reach 6.5 | Before reset | 28 | 27 | 10 | −1.2316 | −52.26 | 0 |
| | Reset to 8c | 91 | 77 | 20 | −1.9415 | −62.87 | 0 |
| | Since 8c | 132 | 97 | 31 | −2.1320 | −86.30 | 4 |
| VWAP Bounce crypto, min_rr 1.95 | Since 8c | 7 | 5 | 0 | −3.3075 | −7.98 | 0 |
| VWAP Pullback crypto, min_rr 1.95 | Reset to 8c | 1 | 1 | 0 | −6.7246 | −2.63 | 0 |
| | Since 8c | 6 | 5 | 3 | +5.0875 | +11.10 | 0 |
| Strong Bull Trend xStock, reach 6.5 and min_rr 1.95 | Since reset | 502 | 404 | 91 | −0.6648 | −112.15 | 14 |
| VWAP Pullback xStock, reach 6.0 | Before reset | 1 | 1 | 0 | −1.1390 | −1.92 | 0 |
| | Since reset | 484 | 426 | 83 | −0.8515 | −139.87 | 1 |

Against the Dec 23 snapshot, the filled-close counts increased by 9 (4 winners) for crypto Strong Bull Trend, 42 (10 winners) for xStock Strong Bull Trend and 14 (5 winners) for xStock VWAP Pullback. The differences in their rounded cumulative net P&L totals were +$11.35, −$11.80 and −$0.01, respectively. Crypto VWAP Bounce and Pullback had zero changes in filled-close counts, winners and rounded net USD. These are measured paper-mode results for the five registered cells.

**Open shares and stored settings.** Strong Bull Trend accounted for 223/348 (64.1%) of crypto opens since reset, 91/128 (71.1%) before 8c and 132/220 (60.0%) after 8c. xStock VWAP Pullback accounted for 484/1,617 (29.9%) since reset. xStock Strong Bull Trend was 502/1,617 (31.0%). Part E returned 13 stored `reach_atr_max` and `min_rr` rows for the named strategies and wildcard, including all six batch-stamped values, byte-for-byte unchanged from read 11. Those rows show the stored values at the snapshot. The Strong Bull Trend override remains in place under Kyle's instruction.

**Archive stages.** Part D returned 41 reason-collapsed groups totaling 33,392 matching `paper_sim` events across the five cells. The query applies the read-11 lower time bound and read-12 transaction visibility. The two snapshot clocks are 7.01 days apart, versus 5.95 days for read 11. The snapshot retains every group, including separate fill-policy and revalidation stages.

| Cell | Admitted | Entry fill | Fill policy | RTB price | RTB price shadow | RTB revalidation | SQE |
|---|---:|---:|---:|---:|---:|---:|---:|
| Strong Bull Trend crypto | 2,513 | 9 | 22,080 | 34 | 2,025 | 19 | 528 |
| VWAP Bounce crypto | 61 | 0 | 932 | 7 | 44 | 1 | 0 |
| VWAP Pullback crypto | 761 | 0 | 292 | 1 | 36 | 0 | 0 |
| Strong Bull Trend xStock | 486 | 49 | 22 | 82 | 2,790 | 179 | 12 |
| VWAP Pullback xStock | 73 | 17 | 1 | 14 | 306 | 18 | 0 |

Crypto Strong Bull Trend had 22,080 `maker_not_positive` fill-policy events versus 15,796 in read 11, while its admission count was 2,513 versus 4,049. That strategy's xStock revalidation was 179 versus 143, with 124 non-positive Net Expectancy, 45 weekend closure and 10 regime weight events. The adjacent windows differ in duration, event volume and composition. The archive counts track repeatable decisions and support neither a ranking of changes nor a cause for the paper outcomes.

REVIEWER: retained snapshot and report · Which prior controls reproduce and what can the two reads establish about settings and outcomes? · HIT: the controls reproduce four aggregates per interval, without prior mean or row identity, and the archive query uses a lower time bound plus snapshot visibility · re-derived y from parts A and C, the exact archive predicate and the independent stage and settings comparisons.

The read made no settings change. Leave the alert active until shared publication of this evidence. Then resolve with its exact published reference and schedule the Jan 6 12:00 UTC successor.

### (c) Objectives
| objective | result | evidence |
|---|---|---|
| **OBJ-1** unblock `strong_bull_trend`, both classes | **YES crypto · PARTIAL xStock** | crypto 99.90 % guard pass, 12 trades opened (11 filled, +1.07 % mean); xStock 7 of 7 guard passes but no SQE admission and no trade in the window — unexercised |
| **OBJ-2** re-seed `min_rr` where the floor sat above its own mean | **PARTIAL, by design** | crypto `vwap_pullback` 2.44 → 1.95 shipped (its rr drops went to 0); crypto `reverse_impulse` withdrawn on evidence and xStock `morning_star` on no evidence (Step 2) |
| **OBJ-3** ceilings for the continuous cells | **PARTIAL, by design** | xStock `vwap_pullback` 6.0 shipped (guard pass 9.20 % → 36.3 %); xStock `sma_trend_ride`, `vwap_bounce`, `range_trade` withdrawn; crypto `vwap_pullback` ceiling recorded and not acted on (`PRE_AUDIT:54`, the band sits at att ≈ 12) |
| **OBJ-4** strike the one-way lock, widen the spread rule | **YES** | `ADJUSTMENT_FRAMEWORK.md` (tier ledger §6) |
| **OBJ-5** record `dhma` as a decision at Phase-25 25-20 with both gates' numbers | **YES — landed at this conversion.** ⚠️ It was NOT in row 25-20 until now: `P-7` placed it, and the roadmap row never received it (found by re-reading the row). Now added to `POST_AUDIT_ROADMAP.md` row 25-20. | this commit |
| **OBJ-6** delete `target_floor_pct` with a replacement fail-hard | **YES** | 0 rows after deploy; `DELETED_COMPONENTS_LOG.md`; the replacement assertion's residual is `#1069` |
| **OBJ-7** correct the two stale statements | **YES** | `SYSTEM_IMPACT_MAP.md:232` struck with the original kept; row `2.4g-3` premise corrected at `3n.v` |

**Fresh-reader record (three rounds, each a new reader, the last reading the object at the ref and the live DB):**
- `REVIEWER r1: claim-only · what else is consistent with the mechanism and the window numbers · hits: admitted rows precede nothing and include RTB refusals; the +3.02 % counted two open trades at zero; the win rate was wrong · re-derived y · changed: mechanism rewritten, figures corrected`
- `REVIEWER r2: object · same · hits: 5 not 6 above zero; ~1.3 rows per cycle not 2; §4's PASS block post-dates the deploy; the right-object count sits at 25 %; arm 2's cohort is mixed; the xStock cause not established · re-derived y · changed: all six stated`
- `REVIEWER r3: object · same · hits: 12 of 47 = 25.53 % FIRES; the max-open-positions retirement is not deployed; the PASS/FAIL verdict is §4's, the pre-audit's consequence is the SBT revert; +0.15 % includes 6 post-window closes; name the 2,224 object · re-derived y · changed: all stated; loop capped at three rounds`
⚠️ **The narrowing across rounds was checkable-for-checkable, and it moved the finding AGAINST the batch** (the crowding arm fires even on the right object). That is recorded because it is the direction a report under pressure would not drift.

**LANGSTON, STEP 11, 2026-09-29T13:48Z: CLOSE CONFIRMED with two conditions, both landed above.** He re-derived every load-bearing number on staging and ruled the override **correctly recorded, not a reason to reopen**: the P&L arm fires in no reading, n=11 spanning −25.5 % to +34.3 % cannot carry a reversal, and strong_bull_trend was the better half (+1.07 % vs −0.14 %). **But Kyle's reason is a premise the window did not test** — nothing bounds one strategy's share of what opens — so the successor test is placed: `HOME: B-CROWDING-CRITERION-OBJECT (#1095), owner CC-B, placed in SPRINT_TO_LIVE_PLAN at row 135a after #221 (ranking) and in PHASE_19_PLAN at 3n.v6 after 3n.v5`. *An overridden trigger needs a successor test or it is a bypass* (his rule).
**Split out, each placed:** `3n.v2` `B-VTS-CLASS-LABEL-INTEGRITY` (`#1068`) · `3n.v3` `B-GATE-WILDCARD-REFUSE` (`#1069`) · `3n.v4` `B-SILENT-STRATEGY-CENSUS` (`#1070`) · `3n.v5` `B-OPEN-OBLIGATION-SWEEP` (`#1071`).
**CI:** run `35538205688` on the deployed head `40f22a1bb`, Build · Test Suite · TypeScript Check · Docker Build, 4/4 per job. No code changed at conversion.

## 1. What the batch is for
**Kyle, 2026-09-15**, striking the rule that blocked it: *"we are protecting a theoretical placeholder and not using all of the data that we've been gathering… this is just our new baseline placeholder from which we can still calibrate later."* **2026-09-20**, releasing the hold and widening it: *"strong bull trend and VWAP pullback settings aren't the only settings that should be adjusted. Please check the other strategies for adjustments."*
Two geometry gates stand between a strategy's signal and a trade — the **reward-to-risk floor** and the **reachability ceiling**. Neither had ever been set from realised outcomes. **Finished outcome: every gate value is either a placeholder with a stated falsifier and a rollback, or it is deliberately unchanged with its reason recorded where the next person will hit it.**

## 2. Every step, with its evidence
| step | evidence |
|---|---|
| 1 scope | `Scope Files/B_REACH_BASELINE_ADJUST_SCOPE.md` r4, change-class declared. Langston **APPROVED with six conditions**. Two fresh-reader rounds before dispatch caught the tail-counter denominator (a ratio across two windows) and an era claim — **both were errors I had already published.** |
| 2 audit+plan | `Scope Files/B_REACH_BASELINE_ADJUST_PRE_AUDIT.md` + **ADDENDUM r2**. Langston **PROCEED**. ⛔ **The audit overturned the scope's own plan: five of six proposed cells did not survive contact with outcomes.** |
| 3 implementation | `cb763da5a`. tsc baseline **377 = 377**; reach suite **28/28**; the replacement assertion **mutation-proved**; migration **dry-run on live staging in a rolled-back transaction** (INSERT 0 6, DELETE 2, six invariants pass) and **invariant (5) mutation-proved** (flip the expected multiplier → raises and aborts). |
| 4 code review | `Change Lists/B_REACH_BASELINE_ADJUST_CHANGE_LIST.md`. **FIVE ROUNDS.** CHANGES-NEEDED ×3 → a RULING that the xStock ceiling ships → **APPROVED with one condition**, landed at `40f22a1bb`. |
| 5 CI | run `35538205688` on the deployed head: Build · Test Suite · TypeScript Check (baseline gate) · Docker Build — **4/4 per job**. |
| 6 deploy | `dt-deploy … --by cc-b` — *"OK — live, engine resumed, identity asserted"*. `migrate_ran_at 21:19:28Z`, restart 21:19:40Z ⇒ **migration before restart, verified at the object.** Rollback: `2026-09-21-…-rollback.sql`, **in git**, ⛔ **SQL FIRST, THEN THE SHA**. |
| 7 verification | §3. **PARTIAL and stated as partial.** |
| 10 governance | §6. |

## 3. What is LIVE, measured — and what is NOT
✅ **The six rows read back at the DB after the deploy**, and `target_floor_pct` returns **0 rows**.
⛔ **AT DEPLOY + 15 MIN THE GATES WERE UNEXERCISED** — 3 `strong_bull_trend` evaluations, all dropping on `invalid_atr` before reaching either threshold, and zero evaluations elsewhere. **That was the post-restart indicator warm-up, and it is left here because it is what the record said at the time.**

✅✅ **AT DEPLOY + 44 HOURS THE FIX IS DECISIVE.** Deltas from the deploy snapshot to 2026-09-22T17:26:51Z:

| cell | evals | passes | reach drops | rr drops | was |
|---|---:|---:|---:|---:|---|
| crypto `strong_bull_trend` | 19,556 | **19,537 (99.90 %)** | 9 | 0 | **0 passes of 367,009** |
| xStock `strong_bull_trend` | 7 | **7** | 0 | 0 | **0 passes of 406** |
| crypto `vwap_bounce` | 176 | **176** | 0 | **0** | 0.75 % refused on float noise |
| crypto `vwap_pullback` | 12,835 | 435 | 12,400 | **0** | 88.35 % rr-refused |
| xStock `vwap_pullback` | 5,093 | **1,848 (36.3 %)** | 2,840 | 0 | 9.20 % pass |

⭐ **AND THE SEQUENTIAL-GATE FINDING (P-3) IS CONFIRMED IN THE LIVE DATA, WHICH IS THE PART TO KEEP:** crypto `vwap_pullback`'s rr drops went to **zero** and its reach drops became the binding constraint (12,400). **Lowering a floor did not admit the refused population — it released it into the ceiling behind it, exactly as predicted, and the naive single-gate estimate would have overstated the benefit ~4×.**
⚠️ **NOT YET SETTLED: PASS-arm (a) — a `strong_bull_trend` signal reaching the active pipeline PAST the second gate application. A guard pass is not a trade, and that arm is still unmeasured.**

## 4. ⛔ THE PRE-REGISTERED CRITERION — written BEFORE the deploy, in the audit and in the rollback file
**Window: 7 days from 2026-09-20T21:19:40Z.**
**BASELINES, CAPTURED BEFORE THE DEPLOY** (live lane, trailing 7 days): **crypto −0.8981 % over n=50 (38.0 % win) · xStock −0.6664 % over n=41 (31.7 % win).**
**ROLLBACK TRIGGER — either arm fires ⇒ revert the geometry rows and return to Step 2:**
1. `strong_bull_trend` exceeds **25 %** of all active-path signal ADMISSIONS on its class; **or**
2. the active lane's realised 7-day P&L on either class falls **more than 2 percentage points** below its baseline above.
⚠️ **ARM (1) MAY BE UNREADABLE ON xSTOCK for lack of volume — a zero there means "not measured", NEVER "passed".**
**PASS — all three:** (a) at least one `strong_bull_trend` signal reaches the active pipeline **past the second gate application** (a guard pass is not a trade); (b) the post-deploy `reachDrops / evals` delta for `strong_bull_trend` is **~0** on both classes; (c) neither rollback arm fires.
**FAIL — any one:** either trigger arm · or the reach-drop delta is unchanged, which would mean the ceiling is not being read at all.

## 5. What is unproven, and what would falsify it
- **The crypto leg's cohort is a mixture, and its segments are small.** Recut at every epoch bump: cohort −1.485 % (n=1,309) → −3.994 % (n=90) → +2.090 % (n=211) → **+0.710 % (n=158)**; the live-lane control over the same segments runs n=164 / 12 / 14 / 33 and swings **+2.556 % → −1.840 %.** ⇒ **At that resolution neither side supports a strong claim. What carries this leg is Kyle's replay evidence plus the trigger above — not the cohort.**
- **The xStock leg has NO outcome evidence at all.** Its cohort was withdrawn as an artifact. It ships on arithmetic — both multipliers are single `'*'` rows ⇒ class-invariant geometry ⇒ categorically off by construction — **ruled by Langston**, who also measured that the corpus a hold would wait for does not exist: all 256 rows in that cell, all-time, are three symbols priced ≤ $7.43.
- **The replacement fail-hard rests on a property of the DATA.** One wildcard-`asset_class` `min_rr` row defeats it. Invariant (4b) refuses to apply while one exists; the test **pins the gap rather than closing it**; `#1069` / row `3n.v3` is the durable fix.
- **Per-class VTS statistics over this window are contaminated** — `#1068`.
- **Duration is uncontrolled** between cohorts (crypto medians 295 / 1,739 / 1,045 min), so no percentage here is capital-time comparable.

## 6. Governance files changed — the tier ledger
**CHANGE-CLASS: architecture**

| # | document | WHEN IT APPLIES | verdict | one line |
|---|---|---|---|---|
| T1 | `BATCH_CATALOG.md` | every batch | ✅ | Entry added at deploy; **flipped to CLOSED at conversion** with the FAIL-as-written and Kyle's keep. |
| T1 | `PHASE_HISTORY.md` | every batch | ✅ | The narrative: an audit that overturned its own plan twice, and three corrections that were each a wrong OBJECT rather than a wrong number. |
| T1 | `PHASE_19_PLAN.md` | Phase 19 only, every batch | ✅ | `3n.v` → DEPLOYED/observation, then **CLOSED at conversion**; `3n.v2`–`3n.v5` placed with owners, positions and issue numbers. The Sprint to Live plan's section-0 plate line is marked closed too. |
| T1 | shared `MEMORY.md` + `MEMORY_CC_B.md` | every batch | ✅ | **The shared file WAS edited and it was a correction, not an addition:** its migration line said *"rollback files stay OUT"* of git — false against 94 tracked rollbacks, and acting on it shipped a batch whose rollback existed on one laptop. Own file updated with position and the traps. |
| T1 | the batch `SCOPE` | written at Step 1 | ✅ | r4, change-class declared before code existed. |
| T1 | the batch `PRE_AUDIT` | written at Step 2 | ✅ | Audit before plan, every plan item back-referenced, plus an ADDENDUM recording three of its own claims overturned. |
| T1 | the `COMPLETION_REPORT` | written at Step 11 | ✅ | **Converted from the progress report on 2026-09-29** (§0 added: the data against the pre-registered text, and Kyle's decision). |
| T1 | THE FOUR SESSION TASK LISTS | every batch close | ✅ mine / N/A ×3 | `CC_B_SESSION_TASK_LIST.md` updated (batch status + the four new rows); CC-A, CC-C and Infra are not mine to touch. |
| T1 | Langston's `MEMORY.md` | every batch | ✅ | **Written by Langston, 2026-09-29T13:48Z** (the close, both conditions, the override ruling and the home), plus two rules lifted into his reviewer ledger. ⚠️ This row was first ticked on the asking, one reply before the write existed — his nit, corrected. |
| T2 | `SYSTEM_MANUAL.md` | architecture · strategy logic · math | ✅ | New subsection: what both gates are set to and what carries each value; the refused-signal instrument and the three properties that bind it; why the deleted constant needed a replacement; the revert order. Two stale passages marked. |
| T2 | `SYSTEM_IMPACT_MAP.md` | components, cross-cutting state | ✅ | The gate entry described a floor-LIFT removed in June **while contradicting itself ten lines lower**; corrected, original kept struck because the drop reasons still carry its names. |
| T2 | `RUNNING_ISSUES.md` | issues opened or closed | ✅ | `#1068`–`#1071` filed, each pointing at its placed plan row. |
| T2 | `CHANGES_AND_FIXES.md` | bug / risk registry | ✅ | Five fixes with their before-numbers; four residuals, the first being that the gates are unexercised. |
| T2 | `ADJUSTMENT_FRAMEWORK.md` | parameter-adjustment governance | ✅ | **The no-loosening lock STRUCK per Kyle, with what it cost recorded beside it, replaced by the baseline-placeholder regime — plus three clauses: the spread rule widened to ANY geometry threshold, Langston's no-threshold-on-a-spike clause, and the control rule this batch earned.** |
| T2 | `DELETED_COMPONENTS_LOG.md` | a component removed | ✅ | `target_floor_pct` — census, the throw it silently carried, the replacement, the residual, and the revert order. |
| T2 | `POST_AUDIT_ROADMAP.md` | phase-level change | ✅ | **At conversion:** row 25-20 now carries `dhma` with both gates' numbers (OBJ-5 had not landed). |
| T2 | `AUTHORITY_BASELINE.md` | constitutional baseline | N/A | No authority or risk boundary moved. |
| T2 | `STORAGE_POLICY.md` | retention, tiers | N/A | No retention or tier change. |
| T2 | `MULTI_ASSET_VTS_EXPANSION_PLAN.md` | VTS expansion | N/A | No VTS expansion change. ⚠️ Its temporary xStock working list was reviewed and had no item this batch touches. |
| T2 | `ASSET_CLASS_ONBOARDING_WORKFLOW.md` | onboarding learnings | N/A | No new asset-class onboarding learning. |
| T2 | `BUILD_METHOD_PLAYBOOK.md` | the METHOD changed | N/A | No role, gate or rule of the method changed — five review rounds used the existing one. |
| T2 | `LANGSTON_ARCHITECTURE.md` | the reviewer's build | N/A | His model, runtime and read path unchanged. |
| T2 | `GOVERNANCE_EXCEPTIONS.md` | an exception granted | N/A | None granted. |
| T2 | `ALERT_HANDLING_PROTOCOL.md` | the alert process | N/A | Unchanged. One alert (`51f8e4b9`, deploy drift) was **resolved** by this deploy under the existing process. |
| T2 | `CLAUDE.md` / `CONDUCT.md` | a rule changed | N/A | No rule changed. |

## 7. The mistakes this batch produced, recorded because three are the same shape
- **`wrong-object` ×3** — a control from the wrong execution lane; an epoch asserted off a column default; a cohort read without asking why it was too clean.
- **`fix-follows-pointer` ×3** — grepped the literal a reviewer quoted, declared the class clean, and left the same claim standing two lines away. **The third instance was a withdrawal list whose TOTAL was right and whose membership was wrong in both directions** (`enumerator-blind-spot`).
- **A rollback file left out of git** on a note that contradicted the repo, and **a revert order written backwards** — in the same batch whose central argument is why that constant could not simply be deleted.
