# R-KRAKEN-OPENING-RANGE — backtest KD-130-BT1 v1 results (receipt)

Study record (committed before the run): `../R_KRAKEN_OPENING_RANGE_BACKTEST_STUDY_RECORD.md` at `5134b79d3`.
Script: `scripts/analysis/kd130_bt1_opening_range_backtest.py` (this commit). Run 2026-12-03 ~16:50Z by Infra Claude. **Exploratory, candle proxy, not decision-grade. Not yet reviewed (Coltrane may read; Langston after the reset).**

## Inputs (staging, `dt-sql`, read-only)
- Bars: `public.xstock_spot_ohlc_1m`, exchange `kraken-equities`, asset class `xstock_spot`, the six symbols, `interval_begin` in [2026-11-02, 2026-12-04), time of day [10:45, 16:00) UTC, Mon–Fri. 39,902 rows; local file sha256 `a5a08bd29becf333f150ee7549cd42bcd813ffbd12ad97c57e16a3d2e6e46106` (not committed — re-pull with the query in the study record's bar census and compare). 10:45 start = the 15 pre-open 15-minute candles the ATR needs.
- Quotes: `public.xstock_spot_ticker_snap`, same exchange and class, last quote with bid > 0 and ask ≥ bid in (fill − 60 s, fill], one per needed fill — `quotes_query.sql.txt`, result `quotes_at_fills.csv` (334 of 357 fills quoted).
- Fill times: entry = open of the minute after the signal bar; exit A = close of the 10th held bar; exit B = close of the bar that touched stop or target, or 11:00 NY (close of the bar opened 10:59 NY = 15:59 UTC).

## Coverage
| block | sessions | product-sessions | event | no_event | data_gap |
|---|---|---|---|---|---|
| discovery Nov 2–20 | 15 | 90 | 77 | 13 | 0 |
| holdout Nov 23–27 (Nov 26 closed) | 4 | 24 | 22 | 2 | 0 |
| Nov 30–Dec 3 | 4 | 24 | 20 | 4 | 0 |
ATR `atr_recomputed_15m_from_1m` non-null on 18 of 138 product-sessions (pre-market minutes without trades leave candles incomplete) — too thin for the range-in-ATR description; reported as coverage only.
Spread unknown (no quote in the 60 s before the fill): A 6 trades, B 11 trades; all of Nov 2 has no quotes. Those trades are in the fee-only lines and out of the fee+spread lines, so the two lines are different populations.

## Results — mean return per trade, percent of entry (full lines in `run_output.txt`)
| block | A gross | A after fee | A after fee+spread | B gross | B after fee | B after fee+spread |
|---|---|---|---|---|---|---|
| discovery | +0.056% (50/77 win) | −0.144% (33/77) | −0.175% (29/71) | +0.188% (43/77) | −0.012% (38/77) | +0.028% (36/71) |
| holdout | −0.067% (8/22) | −0.267% (7/22) | −0.296% (7/22) | −0.416% (7/22) | −0.616% (7/22) | −0.643% (5/22) |
| Nov 30–Dec 3 | −0.028% (9/20) | −0.228% (6/20) | −0.254% (6/20) | +0.039% (10/20) | −0.161% (8/20) | −0.178% (6/15) |
| all | +0.019% (67/119) | −0.181% (46/119) | −0.213% (42/113) | +0.051% (60/119) | −0.149% (53/119) | −0.137% (47/108) |
- Fee 0.20% round trip (`#1010`) is the cost that matters; quoted spread at the fills: median 0.019%, 90th percentile 0.058%, max 0.230% (full width).
- B exits, all: 81 expiry, 21 target, 17 stop; 0 bars touched both.
- Per morning (A after fee, mean over that morning's products): 5 of 23 mornings positive, mean −0.197%. One market morning drives all six products, so the effective sample is 23.
- Per product and long/short: `run_output.txt`. Short side is directional research only (protocol item 2).

## Check made before posting
SPY/USD 2026-11-10 re-derived by hand from the raw bars: range high 749.61 (14:40), low 747.06 (14:32); first close above 14:56 (749.74); entry 14:57 open 749.77; A exit 15:06 close 751.33 = +0.208% gross — matches `trades.csv`. NOT RE-READ by a second reader.

## What this does and does not show
Shows: on stored candles for these six xStocks over 23 mornings, neither variant clears the 0.20% round-trip fee; the before-cost move is near zero (A +0.02%, B +0.05% per trade) and the one block where B looked flat after fees (discovery) did not hold in the holdout. Does not show: executability (no depth walk), anything about other symbols or months, or a decision-grade edge in either direction.
