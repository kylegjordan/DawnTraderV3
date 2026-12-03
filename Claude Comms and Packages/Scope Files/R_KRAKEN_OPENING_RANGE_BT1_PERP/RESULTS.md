# R-KRAKEN-OPENING-RANGE — BT1 rules on the xStock perps (KD-178) — results (receipt)

Directive: PM Claude KD-178 (commit `8861208a3`), Kyle-directed. BT1 rules, blocks and variants are **unchanged** from the spot run (`../R_KRAKEN_OPENING_RANGE_BT1/RESULTS.md`, study record `../R_KRAKEN_OPENING_RANGE_BACKTEST_STUDY_RECORD.md` at `5134b79d3`).
Script: `scripts/analysis/kd178_bt1_perp_opening_range_backtest.py` (this commit) — a copy of `kd130_bt1_opening_range_backtest.py` in which **only `FEE_SIDE` and the output file names differ**. Run 2026-12-03 ~20:30Z by ANALYST Claude. **Exploratory, candle proxy, not decision-grade. Reviewed by Langston at `fca873ac4` (Discord 1578153485759946834): receipt confirmed, every figure re-derived; hand check not independently re-read.**

## Inputs (staging, `dt-sql`, read-only)
- Bars: `public.xstock_perp_ohlc_1m`, exchange `kraken-futures`, symbols `PF_SPYXUSD` and `PF_QQQXUSD`, `interval_begin` in [2026-11-02, 2026-12-04), time of day [10:45, 16:00) UTC, Mon–Fri — query in `bars_query.sql.txt`. 15,120 rows; local file sha256 `f0c4b04af52935192fcad2ea64462b2eec3c53041e67634ffad617612a17fb14` (not committed — re-pull with the query and compare).
- Quotes: `public.xstock_perp_ticker_snap`, exchange `kraken-futures`, asset class `xstock_perp`, last quote with bid > 0 and ask ≥ bid in (fill − 60 s, fill], one per needed fill — `quotes_query.sql.txt`, result `quotes_at_fills.csv` (**135 of 135 fills quoted**).
- Fill times: identical to BT1 (entry = open of the minute after the signal bar; exit A = close of the 10th held bar; exit B = close of the bar that touched stop or target, or the close of the bar opened 15:59 UTC).

## Fee — which one and where it comes from
**0.05% per side, 0.10% round trip: the Kraken Futures published default (lowest-volume tier) taker fee.** The repo holds **no perp fee** — searched `server/`, `asset-classes.ts`, the pricing/decision documents and `RUNNING_ISSUES`; the only xStock fee there is the spot one (`#1010`, 0.10% per side, the 0.20% round trip BT1 used). ⚠️ **The perp figure is external, from Kraken's published schedule as known to this session — NOT RE-READ against the live schedule in this run.** A maker fill or a higher volume tier would be cheaper; the spot rows beside it are at their own fee, so the per-product comparison mixes two fee levels (see the last section).

## Session window — does it still hold on a 24-hour product?
Yes. The rules slice fixed UTC minutes (range 14:30–14:44 UTC = 09:30–09:44 New York after the Nov 1 clock change; signal 14:45–15:29; B expiry 15:59), so a product that also trades outside those hours does not change which bars are used. The export is Mon–Fri only, so weekends never enter. **Nov 26 stays excluded** even though the perps traded that day — kept so the three blocks are the same days as BT1. **Funding is ignored**: every hold ends inside 90 minutes, and no funding settlement was modelled — stated, not measured.

## Bar completeness (checked before trusting the bars)
| symbol | window bars 14:30–16:00 | expected (24 weekdays × 90) | pre-window bars 10:45–14:30 | expected (24 × 225) |
|---|---|---|---|---|
| PF_SPYXUSD | 2,160 | 2,160 | 5,400 | 5,400 |
| PF_QQQXUSD | 2,160 | 2,160 | 5,400 | 5,400 |
Every minute present. ⚠️ **Complete is not the same as traded:** many perp minutes are flat (open = high = low = close, e.g. PF_SPYXUSD 2026-11-10 14:31–14:37 all 747.5), so a stored bar can be a carried price rather than a trade. The spot run had gaps instead; neither run separates the two.

## Coverage
| block | sessions | product-sessions | event | no_event | data_gap |
|---|---|---|---|---|---|
| discovery Nov 2–20 | 15 | 30 | 30 | 0 | 0 |
| holdout Nov 23–27 (Nov 26 excluded) | 4 | 8 | 8 | 0 | 0 |
| Nov 30–Dec 3 | 4 | 8 | 8 | 0 | 0 |
ATR non-null on 46 of 46 product-sessions (spot: 18 of 138). Spread known on every trade, so the fee and fee+spread lines are the **same population** here (unlike spot).

## Results — mean return per trade, percent of entry (full lines in `run_output.txt`)
| block | A gross | A after fee | A after fee+spread | B gross | B after fee | B after fee+spread |
|---|---|---|---|---|---|---|
| discovery | +0.009% (17/30 win) | −0.091% (12/30) | −0.146% (10/30) | +0.137% (17/30) | +0.037% (16/30) | −0.012% (13/30) |
| holdout | −0.022% (3/8) | −0.122% (2/8) | −0.162% (2/8) | −0.662% (1/8) | −0.762% (0/8) | −0.804% (0/8) |
| Nov 30–Dec 3 | +0.053% (5/8) | −0.047% (4/8) | −0.082% (4/8) | −0.108% (3/8) | −0.208% (3/8) | −0.243% (3/8) |
| all | +0.012% (25/46) | −0.088% (18/46) | −0.137% (16/46) | −0.045% (21/46) | −0.145% (19/46) | −0.190% (16/46) |
- Quoted spread at the fills (full width): median 0.044%, 90th percentile 0.074%, max 0.182% (n = 135). Spot BT1: median 0.019%.
- B exits, all: 23 expiry, 11 target, 12 stop; 0 bars touched both.
- Per morning (A after fee, mean over that morning's two products): 9 of 23 mornings positive, mean −0.088%.
- Long vs short (after fee): long A −0.076% (13/31), B −0.252%; short A −0.113% (5/15), B +0.077% (7/15). Short side is directional research only (protocol item 2), and n = 15.

## Per product, beside BT1's spot rows (all blocks)
| product | fee round trip | n | A gross | A after fee | A after fee+spread | B gross | B after fee | B after fee+spread |
|---|---|---|---|---|---|---|---|---|
| **PF_SPYXUSD** (perp) | 0.10% | 23 | +0.062% (15/23) | −0.038% | −0.082% | +0.048% | −0.052% | −0.093% |
| SPY/USD (spot, BT1) | 0.20% | 23 | +0.047% | −0.153% | −0.157% | +0.077% | −0.123% | −0.137% |
| **PF_QQQXUSD** (perp) | 0.10% | 23 | −0.039% | −0.139% | −0.193% | −0.138% | −0.238% | −0.287% |
| QQQ/USD (spot, BT1) | 0.20% | 21 | +0.024% | −0.176% | −0.199% | −0.164% | −0.364% | −0.425% |

B after fee by block — PF_SPYXUSD +0.134% (10/15) / −0.527% (0/4) / −0.273%; SPY spot +0.094% / −0.746% / −0.315%; PF_QQQXUSD −0.061% / −0.996% / −0.143%; QQQ spot −0.123% / −1.217% / −0.293% (discovery / holdout / Nov 30–Dec 3).
Long/short per product (after fee) — PF_SPYXUSD long A −0.037%, B −0.152% (n 15), short A −0.039%, B +0.137% (n 8); PF_QQQXUSD long A −0.114%, B −0.345% (n 16), short A −0.198%, B +0.008% (n 7).
⚠️ **The per-product rows are NOT matched pairs** (Langston): perp and spot pick different trades (same signal minute on 6 of 23 SPY days, 2 of 21 QQQ days), and QQQ perp n = 23 sits beside spot n = 21. Paired on common days, perp minus spot A gross: SPY mean +0.016%, median +0.014%, perp better on 12 of 23; QQQ mean −0.041% (outlier-driven), median +0.015%; QQQ perp A gross on the 21 common days is −0.017%. **Quote these paired figures for “gross moves are no bigger,” not the unmatched rows.**
Same-day agreement with spot — SPY: both had an event on 23 days, same side on 22, same signal minute on 6. QQQ: 21 days, same side on 19, same signal minute on 2.

## Check made before posting
PF_SPYXUSD 2026-11-10 re-derived by hand from the raw bars: range high 749.0 (14:38), low 747.5 (14:30); first close above is 14:56 (749.9); entry 14:57 open 749.9; A exit 15:06 close 752.1 = **+0.293%** gross. B: stop 747.5, target 752.3; no bar reaches 752.3 (highest 752.1); the 15:48 bar's low 747.2 touches the stop = **−0.320%** gross. Both match `trades.csv`. **NOT RE-READ by a second reader.**

## What this does and does not show
Shows: on stored candles for these two perps over the same 23 mornings, **neither variant clears even the halved 0.10% round-trip fee** (A −0.088%, B −0.145% per trade); the before-cost move is near zero (A +0.012%, B −0.045%), and the one block where B looked positive after fees (discovery, +0.037%) did not hold in the holdout (−0.762%, 0 of 8). PF_SPYXUSD loses less than SPY spot **because the fee is half, not because the move is bigger** (gross A +0.062% vs +0.047%, B +0.048% vs +0.077%). Does not show: executability (no depth walk; perp spreads are about twice spot's at the fills), funding cost, whether flat minutes are trades, anything about other symbols or months, or a decision-grade edge in either direction.
