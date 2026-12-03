# KD-170 — xStock ATR retrospective: Phase 1 results (2026-11-02 to 2026-12-03)

Study record: `KD-170_XSTOCK_ATR_RETROSPECTIVE_STUDY_RECORD.md` (c1948c0a5, written before the run). Queries: `scripts/analysis/kd170/*.sql`. Read on staging via `dt-sql` on 2026-12-03. This is retrospective evidence only. Nothing here changes a setting.

## Populations and coverage
**VTS.** `vts_open_trades`, closed xStock, opened 2026-11-02 02:00Z onward, **primary VTS trades only** (id `vts_…`, not `…_twin`). Excluded and counted: 2,226 twin rows and 15,026 `shadow_…` rows. Neither kind has an exit row in `exit_decision_archive`.
- 7,649 trades.
- Decision ATR (`ind_atr`) matched: **4,820**. Ambiguous: 12. Unmatched: 2,817 (cause not established).
- 6,531 have an exit row. **Usable (matched + exit row): 3,730.**
- Cross-check: on all 4,820 matched trades the trade's own `atrAtOpen` equals `ind_atr` (within 1%).
- Join detail: stop and target are matched after rounding the decision prices to 8 decimals, because the trade table stores 8 and the decision table 10.

**PAPER.** `closed_trades` xStock, closed, opened 2026-11-02 02:00Z onward, not `phantom_fill_suspect`.
- 672 trades, all in the **organic** lane. The exploration lane had no xStock trades in this window.
- Matched under the pre-registered 15-minute rule (stop and target within 0.5%; ATR spread ≤ 1%): **379**. Ambiguous: 32. Unmatched: 261.
- Lag diagnostic (same match, window widened to 4 h): ≤15 min 411 · 15–60 min 88 · 1–4 h 63 · none within 4 h 110.
  - **About a fifth of paper trades open 15 min to 4 h after their decision**, which fits signals waiting in the RTB pool.
  - The headline stays on the pre-registered 15-minute rule. A widened window is a follow-up sensitivity, not done here.

## Results — VTS (n = 3,730)
| target distance (decision ATRs) | n | target hit | stop hit | time exit | avg P&L % |
|---|---|---|---|---|---|
| <1 | 18 | — | — | — | underpowered |
| 1–2 | 89 | 13.5% | 86.5% | 0% | −0.96 |
| 2–3 | 839 | 27.9% | 72.0% | 0.1% | −0.53 |
| 3–5 | 581 | 18.4% | 80.7% | 0.9% | −0.77 |
| 5–10 | 1,948 | 19.8% | 76.9% | 3.3% | −0.85 |
| 10+ | 255 | 12.9% | 74.5% | 12.5% | −1.65 |

Per strategy:

| strategy | n | median target (ATRs) | median stop (ATRs) | target hit | avg P&L % |
|---|---|---|---|---|---|
| strong_bull_trend | 1,271 | 6.00 (fixed) | 3.00 | 20.1% | −0.83 |
| vwap_pullback | 767 | 6.79 | 2.58 | 16.2% | −1.03 |
| morning_star | 668 | 2.54 | 1.50 | 28.9% | −0.58 |
| sma_trend_ride | 485 | 6.74 | 3.13 | 21.0% | −1.04 |
| pivot_shift | 262 | 3.00 | 1.23 | 17.2% | −0.55 |
| vwap_bounce | 250 | 2.49 | 1.22 | 21.6% | −0.63 |
| range_trade | 17 | — | — | — | underpowered |
| mean_reversion | 10 | — | — | — | underpowered |

The `r_multiple` column is not interpreted: its cell means disagree in sign with P&L in the 1–2 ATR bucket, so it is not trusted until checked.

## Results — PAPER, organic (n = 379 matched)
- Exits: 303 stop hits, 52 target hits, 21 never filled, 3 manual.
  - Of the 358 that filled, **target hit 14.5%** and **stop hit 84.6%**.
- Average net P&L: −0.72%.
- Median price travel from entry to exit: 2.0 decision ATRs (p90 4.6).

| strategy | n | median target (ATRs) | median stop (ATRs) | avg net % |
|---|---|---|---|---|
| strong_bull_trend | 123 | 6.00 | 3.00 | −0.80 |
| vwap_pullback | 94 | 5.03 | 2.16 | −0.65 |
| morning_star | 63 | 2.47 | 1.41 | −0.60 |
| pivot_shift | 46 | 2.97 | 0.97 | −0.45 |
| vwap_bounce | 34 | 2.23 | 1.26 | −0.89 |
| sma_trend_ride | 15 | — | — | underpowered |
| mean_reversion | 4 | — | — | underpowered |

## Corrections to the study record
- **Previously stated:** "VTS `atrAtOpen` is zero on a large share of xStock VTS trades." **Now:** among primary VTS trades since 2026-11-02, zero of 7,649 carry a zero `atrAtOpen`. **Reason:** the zero-ATR rows counted in the earlier figure are the twin and shadow rows, not primary VTS trades.
- **Previously stated:** a 15-minute window covers paper decision identity. **Now:** it covers 411 of 672 paper trades. **Reason:** RTB dwell time; see the lag diagnostic above.

## Not yet run
- **Phase 2 (2026-06-01 to 2026-11-01):** needs a warm-archive readback of `signal_eval_provenance` (124 objects, 85.7M rows) and of `exit_decision_archive` (5 objects).
- **Phase 3 (May):** needs OLD Claude's readback plus `atr_xstock_recomputed`.
- **Not yet established:**
  - the cause of the 2,817 unmatched VTS trades;
  - the widened-window sensitivity for paper;
  - the `r_multiple` check.
