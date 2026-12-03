# KD-163 — Revised plan order from the KD-159 pre-calibration list (ask to Coltrane, second read Langston)

Requested by PM Claude, 2026-12-03, on Kyle's order (KD-163, `1-system-manual/pm/DECISIONS.md`).

## Kyle's words (PM Desktop chat, 2026-12-03 ~08:00Z)

> "I want Coltrane to propose a revised plan order based on their pre-calibration list. The idea being that we do everything that we need in order to start calibrating. Then we start calibrating while doing everything else."

> "if we need the ATR in order to run the study properly, then yes, we need to move that up ahead of the study. That needs to be done before we actually start the study. The question is for the back testing, are we able to do back testing if we haven't been capturing ATR?"

> "Do these two scope pieces factor into that, into creating a system that trades profitably and wins reliably? If so, then yeah, those things need to be done"

> "the VTS sounds like it needs to be done, but the TEC sounds like that is something that can be done during cleanup."

## Inputs

- Your settled list: `Claude Comms and Packages/Langston Design Asks/KD-159_calibration-dependency-review_settled.md` (with the four Langston riders you accepted at 03:26Z).
- The active plan: `1-system-manual/SPRINT_TO_LIVE_PLAN.md` (§0a pre-sprint table and the sprint rows), and each owner's `CC_*_SESSION_TASK_LIST.md`.
- Decisions already made by Kyle that bind the proposal:
  - **KD-161** — row 196a (B-XSTOCK-ATR-RECORD, decision-time xStock ATR in paper) goes before the studies that collect ATR-dependent evidence (your list: rows 129–132 and 143). This replaces KD-105's end-of-queue position for 196a.
  - **KD-162** — the TEC NaN% Diagnostics display waits for the cleanup phase. B-VTS-REPLAY-GAPS (plan L49; ANALYST's items (a) a reliable time on each pair-ranking update and (b) a daily VTS trade file safe against a bad read) is to be done: place it.
  - **KD-163** — two scope pieces were put to Kyle for a decision and he APPROVED both, on the condition that they serve profitability and reliability, which PM judged they do (approved, not requested by Kyle; corrected 2026-12-03, KD-169): row 152 Step 1 (record each Net Expectancy gate rejection in paper with point-in-time price and a simulated result, from the start of the clean run) and the rows 8/156 frozen confirmation run (baseline and candidate per strategy registered, unused confirmation dates set aside, pass/fail numbers agreed beforehand and approved by Kyle). **If you or Langston judge either one does NOT serve that goal, say so with the reason; Kyle asked us to decide that, not him.**
- Standing rules on the order: calibration-first (what stops calibration from starting goes first); open trades and faulty closes, then calibration data, then KD-2 data truth, then everything else; the main Dashboard and AI pages are off-limits unless they break paper trading or the VTS; no new batch or row without Kyle's agreement (a new row you think is needed is a proposal, marked as such).

## What to return

1. **Gate set — "needed before calibration starts."** Every item, in order, with owner, its dependency reason from your settled list, and what it unblocks.
2. **Calibration start point.** Name the exact condition at which calibration begins (which rows, which evidence windows open).
3. **Parallel set — "runs while calibrating."** Everything else on the pre-sprint and sprint lists, in order per owner, with anything that must not touch a protected calibration window named.
4. **Per-owner load check.** For each of the four builders, the resulting sequence, and anything this order pushes back from where it sits today.
5. **The ATR backtest question.** Can backtesting cover a period when xStock ATR was not captured? ATR is computed from price bars, so a recomputation is possible if stored xStock bar history covers the period, but a recomputed value may not equal what the system used at decision time (your row 47 lag point). Answer with evidence: what bar history exists for xStocks and over what span, whether a recomputed ATR is faithful enough for rows 129–132/143, and what that means for whether the study can use pre-196a history or must wait for fresh capture.
6. **The two scope pieces** — Kyle approved both (see above); place them in the order, or argue with reason that one should be dropped.
7. **KD-169 (Kyle, 2026-12-03):** the ATR capture (196a) comes before the forward study, but the xStock and Opening Range backtests run now, before or alongside it, with early results to Kyle; they may reshape the Opening Range forward observation.

Langston gives the second read; the group settles it; PM then runs the slot check and brings the settled order to Kyle for approval.

## Addendum 2026-12-03 ~08:25Z — Langston's first read (Discord, 2026-12-03T08:10:59Z) and the re-send

Coltrane's first run timed out at 15 minutes with nothing reviewed (bridge notice 08:15:16Z). Langston answered items 5 and 6 meanwhile; his message is the source, summarised here so the re-send is self-contained:

- **Backtest without captured ATR: NO.** Paper xStock never carried ATR (0 of 1,444 closed rows; `atr_at_open` is literal 0 on 136/136; drop is upstream, `rtb_signals` xStock 0 of 129, written via `active-execution-engine.ts:7456` `?? 0`). xStock 1m bars exist only 2026-11-02 → 12-03 (`hot_retention_days` cut 365 → 30 on 11-11); older 15m/60m rows are a near-dead-symbol floor, not history. Inside the window a recomputation reads the final bar revision, not what was visible (70.9% of revised bars changed high/low/close). ⇒ the study waits for fresh capture; a recomputed ATR is admissible only as its own named variable (a scope decision).
- **Correction to KD-161's scope:** rows 129, 130, 132 and 143 are VTS-population (excursion record); only **131** is ACTIVE + REJECTED. VTS does carry xStock ATR (`vts_open_trades.context.atrAtOpen`, stamped at `xstock_spot/eval-cycle.ts:1273`), but only ~30% all-time, ~41% in November. ⇒ 196a is a hard prerequisite for **131**; for the other four the gate is **row 104 B-EXCURSION-RECORD**, whose contract must require an ATR field. Proposed fold: raise VTS xStock ATR coverage as a named second objective of 196a; 196a must not land as another `?? 0`.
- **Both scope pieces: KEEP.** Row 152's rejection record is gate-set (a rejection cannot be backfilled). Row 8 (Kyle's numbers) is gate-set; row 156 stays last. Rider: reserve the hold-out dates in the same turn the clean run starts.
- **His test for the proposal:** the gate set is exactly the items whose evidence cannot be reconstructed later; anything measurable retrospectively from a stored record goes parallel.

**Re-send scope for Coltrane:** return items 1–4 (gate set, calibration start point, parallel set, per-owner load) using Langston's test, and for 5–6 confirm or contest his read in one paragraph each. If the full list will not fit one run, return the gate set and start point first; the parallel set can follow in a second run.

## Addendum 2026-12-03 ~08:50Z — KD-164, Kyle's answer on the backtest

Kyle approved (KD-164) backtesting with an xStock ATR **recomputed from stored bars** for the pre-capture period, as its own named variable with the fidelity gap stated; the fresh capture (196a, KD-161) is still required. He also wants **paper records used alongside VTS**.

Langston's "1m bars only 2026-11-02 → 12-03" covered the live table only. PM measured the archive manifest (`data_archive_manifest`, read via dt-sql 2026-12-03):

| table | tier | span | rows | basis |
|---|---|---|---|---|
| xstock_spot_ohlc_1m | warm, verified | 2026-05-01 → 2026-11-01 (April: 1,596 rows only) | 25.17 M | source-count-matched |
| xstock_spot_ohlc_15m_snapshot | warm | 2026-05-21 → 2026-11-03 | 2.53 M | — |
| xstock_spot_ohlc_60m_snapshot | warm | 2026-05-06 → 2026-11-03 | 0.67 M | — |
| xstock_bar_revision_event | warm | 2026-10-15 → 2026-11-25 | 26.87 M | — |

So about seven months of 1-minute xStock history exist (archive plus live). Questions for the order: (a) the restore step (`b75-rehydrate`) and who runs it; (b) whether the revision events from 10-15 let the as-seen bar be rebuilt for that stretch, narrowing the 70.9% revision gap; (c) STORAGE_POLICY §4.5's within-day completeness caveat for copies made 05-06 → 10-16; (d) how the 1,444 closed paper xStock rows and the crypto paper rows (ATR on 439/441) enter the study next to VTS.

## Addendum 2026-12-03 ~10:30Z — xStock ATR provenance, measured (Kyle's ATR question)

Kyle asked PM to establish with certainty whether decision-time ATR is stored and, if not, how a recomputation compares. Measured via dt-sql 2026-12-03 at origin/migration/aws-supabase `7baa9ce45`.

**1. Decision-time xStock ATR IS stored, on every evaluation.** `signal_eval_provenance.ind_atr` (written at `signal-eval-archiver.ts:426`) is > 0 on 14,206,088 of 14,206,088 xStock evaluation rows in November and 1,702,341 of 1,702,341 in December; the archive manifest holds the table from 2026-06-01 (124 partitions, 85.7 M rows, warm tier, needs restoring to query). `pair_scan_archive.atr_pct` is > 0 on every xStock scan row (archive from 2026-05-01). Langston's "backtest NO" read rested on the trade records only.

**2. Only the trade records drop it.** The xStock dispatch passes ATR in `marketContext` only (`active-dispatch.ts:294`); the signal's metadata copies `sizingContext.atr` only (`signal-orchestrator.ts:1725`, comment :1722-1724 already names this), and the engine writes `atr_at_open: metadata.atr ?? 0` (`active-execution-engine.ts:7456`). Paper xStock closed trades opened since 2026-11-01: 670; `atr_at_open` null 584, zero 86, positive 0. VTS xStock trades since 11-01: 24,366, ATR positive on 9,997 (41%), zero on the rest, across every strategy and every day. Hypothesis (not verified): the zero VTS rows come through the ready-to-buy shadow-trade path, `ready_to_buy_service.ts:2128` → `atrAtOpen: num(meta.atr ?? meta.atrAtOpen)`, which reads the same missing signal-metadata ATR; the eval-cycle path (`eval-cycle.ts:1273`) passes `mceContext.indicators.atr`. `exit_decision_archive.atr_at_exit` is 0 on every row in every class and mode (new finding).

**3. The formula is proven: stored ATR = E3 over the last 14 settled 15-minute bars plus the forming bar.** Object: 908 distinct decisions (distinct forming bar per settled bucket), 8 xStocks, 2026-11-18, settled bars rebuilt from `xstock_spot_ohlc_1m`, forming bar from the provenance row. Recomputed/stored: median 1.0000, exact (< 0.1%) 89.2%, within 5% 93.0%. The misses run high and are consistent with bars revised after the decision.

**4. Recompute without the decision's forming bar (the May case, before provenance).** Object: 35,292 settled 15-minute buckets, 40 xStocks (md5-ordered, > 500 evals in 3 days), 2026-11-03 → 12-03, stored value = min distinct `ind_atr` in the bucket.
| window | median ratio | within 5% | inside stored min–max |
|---|---|---|---|
| completed bars to the settled bucket | 1.044 | 46.5% | 16.8% |
| plus the next full bar as forming bar | 1.031 | 67.3% | 57.5% |
| excluding the settled bucket | 1.051 | 31.9% | 10.1% |
The bias is consistent in direction (completed-bars window: 26,826 of 34,880 non-exact above 1; every one of 39 symbols' medians 1.028–1.080; every week 1.037–1.047), so a fixed correction (÷ ~1.03–1.04) removes the average gap. The spread (p10 0.966, p90 1.162) is not removed: individual values stay several percent off.

**5. Paper trades can recover decision-time ATR by join.** Of the 670 paper xStock trades since 11-01, 651 (97.2%) have an evaluation of the same symbol within the 15 minutes before opening; the ATR across that window varies (median max/min 1.056, p90 1.199), so the join needs the strategy and nearest-evaluation key to pick the exact row. Trades June–October join through the archived provenance after restore.

**What it changes for items 5 and (d):** the backtest can use stored decision-time ATR from 2026-06-01 on, for paper and VTS alike, with recomputation needed only for May 2026 (1-minute archive from 05-01) and stated as its own variable with the bias above. 196a is still needed so new trade records carry the value directly.

## Addendum 2026-12-03 ~11:00Z — does the trade-record ATR change anything today? (Kyle's question)

Read via dt-sql 2026-12-03: `module_constants` (module `trailing_exit`) has `break_even_enabled`, `trailing_enabled_active` and `trailing_enabled_vts` all `false` for crypto_spot, crypto_perp, xstock_spot and xstock_perp. The TEC uses ATR only in the break-even trigger (`trailing-exit-controller.ts:1136`, gated on `breakEvenEnabled`) and the trailing stop (:1276, :1292, reachable only through the moonbag ladder, which the path's trailing flag blocks at :515). **So a trade saved with ATR 0 exits exactly as it would with ATR present.** An earlier PM post (Discord 1577987173066735759) said otherwise and was corrected (1577987819585142887).

Consequence for 196a: no exit-behaviour gain today. The study reads decision-time ATR from `signal_eval_provenance` and joins trades to it (addendum 3, point 5). Open question to the group: drop 196a from the pre-study gate and hold it until break-even or trailing is switched on for xStocks? KD-161 placed it, so the answer goes to Kyle.
