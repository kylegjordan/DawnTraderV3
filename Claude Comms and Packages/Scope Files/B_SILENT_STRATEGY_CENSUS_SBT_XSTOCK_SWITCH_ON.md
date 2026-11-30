# B-SILENT-STRATEGY-CENSUS — strong_bull_trend ON for xStock (sprint row 52, `#1070`) — PRE-REGISTERED BEFORE THE SWITCH

change-class: non_architecture (one DB setting; no code)
**Authority:** Kyle 2026-09-30 (row 52): switch the five candidates on one or two at a time, **strong_bull_trend first**, each with a pass/fail written before it goes on. **Kyle 2026-10-16 (Desktop):** *"What's holding us back from switching on SBT for X-stocks now? … If it is just a matter of flipping the switch, please do so."*
⚠️ **Deviation from the 09-30 sequence, stated:** that decision also had the overdue per-strategy check of the nine already-on xStock strategies (Phase D.1) run first. Kyle's 10-16 instruction is taken as releasing that ordering for this one strategy; D.1 stays owed on row 52.

## 1. Readiness — read at `origin/migration/aws-supabase` and on staging, 2026-10-16
- **The ONE switch:** `module_constants` `strategy_gates` / `enabled` / `xstock_spot` / `strong_bull_trend` = `false` (`b79.0m.a`, 2026-05-11). Read by `isStrategyEnabledForAssetClass` (`canonical-regime-strategy-map.ts:1220`) at all three gates: the xStock loop (`eval-cycle.ts:497`), the SQE (`signal_quality_evaluator.ts:295`) and the orchestrator (`signal-orchestrator.ts:780`). `strategy_settings.enabled` is NOT consulted on these paths (it reads `false` for strategies that trade, e.g. vwap_pullback xStock).
- **Already routed:** strong_bull_trend is in the xStock regime map for TREND_FRIENDLY_STABLE and IMPULSE_EXPANSION, evaluated on its own strong-trend lane (`canonical-regime-strategy-map.ts:428-439`); only the switch skips it.
- **Its September settings already exist:** `reach_atr_max` 6.5 and `min_rr` 1.95 for `xstock_spot` / strong_bull_trend (`b-reach-baseline-adjust`) — the same two rows crypto strong_bull_trend runs on.
- **Takes effect without a deploy:** the settings cache refreshes every 60 s (`module-constants-service.ts:51`).

## 2. What the evidence says going in (analysis `ANALYSIS_2026-10-16_SIX_SETTINGS_LOSSES_AND_STOP_WIDTH.md`)
strong_bull_trend on crypto is roughly flat before fees (−0.26 % per trade) and loses after them; xStock trades lose most where stops fire outside US regular hours (1.59 % past the stop vs 0.03 % in session). **xStock fees are an order of magnitude lower than crypto's (~0.18 % vs ~1.45 % round trip), so the crypto result does not transfer directly — which is the point of running it.**

## 3. ⛔ PRE-REGISTERED CRITERION — written before the switch
**Population:** paper strong_bull_trend xStock trades OPENED after the switch time (recorded below), filled. **Window:** the first **20 filled closes**, or **21 days**, whichever comes first.
- **PASS (stays on):** average net P&L per filled trade **≥ 0 %** over the window.
- **FAIL (switched back off at window end):** average net per filled trade **< 0 %**.
- **At day 21 with 1-19 filled closes:** the verdict uses the mean of the closes accrued (PASS ≥ 0 %, FAIL < 0 %). *(Coltrane r1 correction 2.)*
- **At day 21 with ZERO filled closes:** insufficient evidence — no verdict; observation continues for one more 21-day window under the same rules, and if that also ends with zero closes it goes to Kyle with the evaluation counts (a strategy that never opens costs nothing but proves nothing).
- **EARLY STOP (switched off at once):** after **10 or more** filled closes, average net **≤ −1.5 %** per trade.
- **Reported each week, not a pass/fail input:** its share of xStock opens (crowding, `#1095` precedent: > 50 % is flagged to Kyle); how many of its stop-outs fired outside US regular hours and how far past the stop they filled.
**Read with:** the weekly six-settings read (successor `510a2e6a`, 2026-10-21), which adds this cell.

## 4. The change and the rollback
```sql
-- switch ON
UPDATE module_constants SET value='true'::jsonb, updated_by='b-silent-strategy-census', updated_at=now()
 WHERE module_name='strategy_gates' AND constant_name='enabled' AND asset_class='xstock_spot' AND strategy='strong_bull_trend'
   AND exchange='*' AND regime='*' AND value='false'::jsonb RETURNING *;
-- ⛔ KYLE-ONLY (2026-11-06, Langston + Coltrane): run this ONLY on Kyle's instruction. No end of the
--    strong_bull_trend xStock replacement window rolls it back automatically (Kyle P1 2026-10-17: keep all
--    xStock strategies on until calibration). Record: Batch Completion/B_SILENT_STRATEGY_CENSUS_COMPLETION_REPORT.md section 3a.
-- ROLLBACK (switch OFF)
UPDATE module_constants SET value='false'::jsonb, updated_by='b-silent-strategy-census-rollback', updated_at=now()
 WHERE module_name='strategy_gates' AND constant_name='enabled' AND asset_class='xstock_spot' AND strategy='strong_bull_trend'
   AND exchange='*' AND regime='*' RETURNING *;
```
**The activation gate (Coltrane r1 correction 1):** the UPDATE must return **exactly one row**; that row is re-read as `true`; the UTC time is recorded below. **That is the switch.** The first loop/SQE evidence after the 60 s refresh is **follow-up evidence, not the gate** — strong_bull_trend only reaches the SQE archive once a signal exists (`signal-orchestrator.ts:1166`) and the eval log line prints only when a trade opens (`eval-cycle.ts:1336`), so neither is guaranteed within minutes.
**Pre-switch zero, with its positive control** (`signal_eval_archive`, `asset_class='xstock_spot'`, non-VTS, last 24 h, read 2026-10-16 10:38:13Z): **strong_bull_trend 0 rows; vwap_pullback 527 rows** (the control — the same query sees an enabled xStock strategy).

## 5. Record
- **Coltrane APPROVED 2026-10-16 10:47:21Z at `b554b120fe3d8a8482984eca6583542011dd87fb`** (r1 send-back at `c043699bc`, two text corrections folded).
- **SWITCHED ON 2026-10-16 10:47:40.263Z UTC** on staging: `UPDATE 1`, the returned and re-read row `strong_bull_trend | true | b-silent-strategy-census` (before: `false`, `b79.0m.a`, 2026-05-11). **The window opens here: day 21 = 2026-11-06T10:47Z.**
- **Follow-up evidence (Langston, read 11:49:46Z, re-derived):** first xStock strong_bull_trend archive row **10:49:09.276Z, 89 s after the switch** (consistent with the 60 s cache); **2,049 rows, all `strategy_internal`, zero admitted, zero `paper_sim`** — the gate is open and the strategy's own detector is declining; control vwap_pullback in the same window reaches `tcl`/`sqe`/`admitted`/`rtb_price_shadow` with `paper_sim` rows. ⚠️ **The first regular-session opportunity is 13:30Z the same day — a pre-market zero is not read either way.**

## 6. ➕ AMENDMENTS AFTER THE SWITCH — Langston's post-hoc ratification, 2026-10-16 11:52Z (RATIFIED, no rollback)
⚠️ **These NAME the read-sites the criterion already meant; no threshold moves.** The original §3 text stands as written above; each amendment quotes it.
1. **"filled"** (§3: *"paper strong_bull_trend xStock trades OPENED after the switch time … filled"*) **means `closed_trades.actual_entry_price IS NOT NULL`.** `entry_price` is NOT NULL by declaration (0 nulls in 536 xStock rows) and cannot discriminate a fill; `actual_entry_price IS NULL` is 34 of 536 (6.3 %) — about 1.3 trades at n = 20, enough to move an average sitting on 0 %.
2. **"average net P&L per filled trade"** (§3) **is `closed_trades.net_pnl_percent`, a PERCENT** (−18.26 → +20.89, average −0.978 over 536 xStock rows), equal-weighted per trade. PASS/FAIL at 0 % is sign-only and unit-robust; **the EARLY STOP at ≤ −1.5 % is not** — read off a fraction-valued field (the VTS sink's `netProfit`, ~100× smaller) it would never trigger, failing in the direction that leaves a losing strategy on.
3. **The zero-closes branch's "evaluation counts" has a read-site:** the xStock loop's `byStrategy {evaluated, nulls, signals, rejected, trades}` (`eval-cycle.ts:234`) and `byStrategyNullReasons` (`:611`), accumulated in `xstock_spot/scanner.ts:1073-1086`, served at `routes.ts:7888/7890`. ⛔ **Not** the Machine Learning page's strong_bull_trend panel (`client/src/pages/machine-learning.tsx:932-937`) — it reads a different lane.
4. **§2 reasoned from crypto while xStock-native strong_bull_trend history exists — stated with its bounds:** 273 xStock strong_bull_trend **VTS** trades, all closed, 2026-05-21 → 10-05. `exit_decision_archive` covers only **49** of them — **all 49 `TP_target_hit`, zero stops, zero time stops** — against a positive control in the same table and class that records losses copiously (morning_star 1,264 `SL_hit`; vwap_pullback 1,052 `SL_hit` + 167 `time_stop`). ⇒ **its +10.57 % average is the average WIN, not expectancy — never quote it as the edge.** Coverage is era-cut (45 rows September + 4 October; the 214 May-August trades have none). In the covered era (59 trades, 83 % covered) even counting every uncovered close as a loss the mean stays positive — but 78 % of the population is unmeasured there, and the VTS JSON sink was not read. reverse_impulse shows the same 20/20-target signature: a class, cause not established.
5. **What the D.1 deviation costs, measured:** every incumbent xStock strategy with n ≥ 29 is net negative on `closed_trades` (vwap_pullback 296 @ −0.90 %, sma_trend_ride 146 @ −1.32 %, morning_star 56 @ −0.84 %, pivot_shift 29 @ −0.62 %; lane average −0.978 %; 3 of the 10 enabled have never traded). **So "PASS = average ≥ 0 %" makes strong_bull_trend the only xStock strategy held to clearing its own bar, while a FAIL switches it off and leaves four negative incumbents on.** Not a reason to change the criterion — the argument for D.1 not slipping further.
6. **Record item for row 52:** `b79-0b-strategy-asset-class-gate.test.ts` mocks the cache from hardcoded fixtures that now disagree with production on two members (fixture-enabled carries `orb`, live `false` since 05-18; excludes strong_bull_trend, live `true` today) while its count-lock assertions still pass by coincidence — **a count is not a set**; nothing tests live gate membership. Pre-existing comment drift too: `signal_quality_evaluator.ts:289-290` still says only six strategies are enabled for xStock. **Disposition 2: carried by row 52's census.**
   ⛔ **RE-DISPOSITIONED 2026-10-16 after a provenance read (Kyle asked): the test is NOT a weak spot — it does what it was built to do.** Its header (`b79-0b-strategy-asset-class-gate.test.ts`, written `54201bd32` 2026-05-09, rewritten `b8c642206` 2026-05-11 by B79.0m.a) states the intent: *"These tests mock the module-constants-service cache to verify the gating helper's logic in isolation from real DB state."* And B79.0m.a moved the list from code into the database precisely so it could change by data (*"adapts naturally to B82+ ablation evidence by UPDATEing rows instead of editing code"*). **A test that locked live membership would fight that design.** The two fixture lists and the *"regression-lock on migration row count"* line only describe the 05-11 seed — dated wording, not a gap. ⇒ **§9.4 disposition 5 — no work, withdrawn, citing that header.** The one real drift is the comment at `signal_quality_evaluator.ts:289-290` (*"only the 6 … are enabled for xstock_spot"*), false since the list moved to the database — **disposition 2: corrected when row 52's census next touches the gate.**
