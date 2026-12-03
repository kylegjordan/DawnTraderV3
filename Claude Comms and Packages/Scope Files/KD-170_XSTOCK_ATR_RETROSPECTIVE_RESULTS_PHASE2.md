# KD-170 — xStock ATR retrospective: Phase 2 results (2026-06-01 to 2026-11-02 02:00Z)

Study record: `KD-170_XSTOCK_ATR_RETROSPECTIVE_STUDY_RECORD.md` (c1948c0a5, written before the run). Phase 1 (Nov 2 – Dec 3): `KD-170_XSTOCK_ATR_RETROSPECTIVE_RESULTS_PHASE1.md` (7153d257a). Directed by KD-170 and KD-172. Run 2026-12-03. Retrospective evidence only. Nothing here changes a setting.

Reproduction, all under `scripts/analysis/kd170/`:
- `p2_prov_job.sh` — warm-archive readback of `signal_eval_provenance` one day at a time via `b75-rehydrate`. It keeps xStock rows with a resolved stop and a positive `ind_atr` and deletes each raw object after filtering.
- `p2_exit_extract.py` — the xStock rows of the 5 warm `exit_decision_archive` objects.
- `p2_vts_trades.sql`, `p2_paper_trades.sql` — the trade populations, read with `dt-sql`.
- `p2_join.py` — the join and the tables, replicating the Phase 1 SQL rules in Python.

## Correction to the study record (read first)
- **Previously stated:** decision ATR (`ind_atr`) is available "from 2026-06-01".
- **Now:** for xStocks, from **2026-07-13**.
- **Reason:** `ind_atr` is null on every xStock provenance row before that date.
  - Measured on the 2026-07-10 object: 703,682 xStock rows, `ind_atr` null on all of them.
  - Measured on June: 10,965,381 xStock rows, none kept.
  - Jul 1–12: none kept. Jul 13: 5,289 kept. Jul 14: 15,290 kept.
- **Consequence:**
  - VTS trades opened Jun 1 – Jul 12 get only a **secondary read** that uses the trade's own `atrAtOpen`. That is a deviation from the record and is labelled as one below.
  - Paper trades in that period have **no ATR at all** (row 196a gap), so they fall into "unmatched".

## Populations and coverage
**Provenance kept (xStock, resolved stop, `ind_atr` > 0):** Jul 242,262 · Aug 375,370 · Sep 332,020 · Oct 370,220. Total 1,319,872 rows.
- Of those, 380,151 were exact duplicate rows and were dropped, leaving 939,721.
- Nov 1 has no manifest object, so trades opened Nov 1 – Nov 2 02:00Z cannot match.
- Oct 31 (a Saturday) held no xStock rows.

**Archive status:**
- Jun–Aug are **unverified-legacy** months: the archive may be missing rows (#1195; Kyle: no recovery).
- Sep–Oct objects are source-count-matched.

**VTS** — primary trades only (`vts_…`, not twin, not shadow), closed xStock, opened in the window. **12,841 trades.**

| month opened | matched | ambiguous | unmatched | with exit row |
|---|---|---|---|---|
| 2026-06 | 0 | 0 | 2,535 | 2,511 |
| 2026-07 | 755 | 1 | 309 | 1,055 |
| 2026-08 | 802 | 0 | 87 | 881 |
| 2026-09 | 2,845 | 2 | 102 | 2,907 |
| 2026-10 | 5,324 | 4 | 72 | 4,849 |
| 2026-11 (Nov 1–2) | 0 | 0 | 3 | 0 |
| **all** | **9,726** | **7** | **3,108** | **12,203** |

- Most of the unmatched trades are the before-Jul-13 trades, which have no `ind_atr` to match. After Jul 13, 264 trades are unmatched (Aug 87, Sep 102, Oct 72, Nov 3) plus the post-Jul-13 part of July's 309. **Cause not established.**
- Five exit rows with a blank P&L or exit price are treated as "no exit row".
- **Usable (matched + exit row): 9,136.**
- Cross-check: on all 9,136, `atrAtOpen` agrees with `ind_atr` within 1%. That agreement is what licenses the secondary `atrAtOpen` read for the earlier period.

**PAPER** — `closed_trades` xStock, closed, opened in the window, not `phantom_fill_suspect`. **790 trades: 788 organic, 2 exploration.**
- Matched: 306 (organic 305, exploration 1).
- Ambiguous: 51 (organic).
- Unmatched: 433. This includes every paper trade before Jul 13.
- The matching rule is the pre-registered one from Phase 1: 15-minute window, stop and target within 0.5%, ATR spread ≤ 1%.

## Results — VTS, primary read (decision `ind_atr`, opened Jul 13 – Oct 31, n = 9,136)
Outcome: target = a `TP*` exit; stop = `SL_hit`; time = any other exit. P&L % is the booked `pnl_pct`. Travel = |exit − entry| in decision ATRs.

| target distance (decision ATRs) | n | target hit | stop hit | time exit | avg P&L % | median stop (ATRs) | median travel (ATRs) |
|---|---|---|---|---|---|---|---|
| <1 | 27 | — | — | — | underpowered | — | — |
| 1–2 | 114 | 28.1% | 71.9% | 0.0% | −0.51 | 0.72 | 0.94 |
| 2–3 | 3,470 | 31.9% | 68.0% | 0.1% | −0.47 | 1.43 | 1.75 |
| 3–5 | 1,858 | 26.0% | 73.5% | 0.4% | −0.73 | 1.50 | 2.02 |
| 5–10 | 2,428 | 25.8% | 68.5% | 5.6% | −1.13 | 3.31 | 3.95 |
| 10+ | 1,239 | 22.8% | 58.3% | 18.9% | −1.11 | 6.47 | 7.05 |

Over all 9,136 trades, the target was hit 27.8% of the time (2,542 trades) and the average P&L was −0.78%.

| strategy | n | target hit | stop hit | time exit | avg P&L % | target ATRs p10 / p50 / p90 | median stop (ATRs) |
|---|---|---|---|---|---|---|---|
| vwap_pullback | 2,997 | 23.9% | 65.1% | 11.0% | −1.01 | 4.50 / 8.00 / 15.11 | 3.84 |
| morning_star | 2,954 | 32.4% | 67.5% | 0.1% | −0.49 | 2.50 / 2.50 / 2.67 | 1.45 |
| sma_trend_ride | 1,682 | 28.5% | 68.5% | 3.0% | −1.25 | 3.33 / 6.15 / 10.86 | 2.98 |
| pivot_shift | 1,193 | 25.1% | 74.9% | 0.0% | −0.42 | 3.00 / 3.00 / 3.26 | 1.22 |
| vwap_bounce | 192 | 28.6% | 71.4% | 0.0% | −0.54 | 0.83 / 1.86 / 4.99 | 0.89 |
| range_trade | 101 | 26.7% | 73.3% | 0.0% | −0.28 | 2.92 / 4.31 / 6.30 | 1.13 |
| mean_reversion | 7 | — | — | — | underpowered | — | — |
| reverse_impulse | 7 | — | — | — | underpowered | — | — |
| strong_bull_trend | 3 | — | — | — | underpowered | — | — |

| month opened | n | target hit | stop hit | time exit | avg P&L % | median stop (ATRs) | median travel (ATRs) |
|---|---|---|---|---|---|---|---|
| 2026-07 (from Jul 13; legacy) | 750 | 27.9% | 63.2% | 8.9% | −1.94 | 3.71 | 4.16 |
| 2026-08 (legacy) | 796 | 25.3% | 60.7% | 14.1% | −1.79 | 3.91 | 4.12 |
| 2026-09 | 2,803 | 27.4% | 68.5% | 4.0% | −0.69 | 1.81 | 2.50 |
| 2026-10 | 4,787 | 28.5% | 69.6% | 1.9% | −0.49 | 1.58 | 2.50 |

- July and August used stops about twice as far away, measured in ATRs, as September and October. They also had more time exits and roughly 2.5 to 4 times the average loss.
- The strategy mix changed between those months. This run does not separate the two effects, so the month difference is not attributed to any cause.

## Results — VTS, SECONDARY read (DEVIATION: trade `atrAtOpen`, opened Jun 1 – Jul 12)
- 2,819 trades; 2,791 usable; 28 have no exit row.
- ⚠️ This read is **not on the pre-registered ruler**. It uses the trade's own `atrAtOpen` because no decision ATR was recorded in this period.
- The two agree on every post-Jul-13 trade where both exist, but that agreement is not proof for this earlier period.
- All of these months are unverified-legacy.

| target distance (open ATRs) | n | target hit | stop hit | time exit | avg P&L % | median stop (ATRs) | median travel (ATRs) |
|---|---|---|---|---|---|---|---|
| <1 | 10 | — | — | — | underpowered | — | — |
| 1–2 | 65 | 24.6% | 75.4% | 0.0% | −1.15 | 0.74 | 0.83 |
| 2–3 | 623 | 25.2% | 74.6% | 0.2% | −1.14 | 1.30 | 1.43 |
| 3–5 | 508 | 28.9% | 71.1% | 0.0% | −1.40 | 1.97 | 2.19 |
| 5–10 | 1,085 | 37.9% | 56.7% | 5.4% | −0.71 | 3.28 | 4.22 |
| 10+ | 500 | 21.2% | 50.6% | 28.2% | −1.30 | 6.31 | 6.25 |

| strategy | n | target hit | stop hit | time exit | avg P&L % |
|---|---|---|---|---|---|
| sma_trend_ride | 982 | 29.7% | 68.5% | 1.7% | −1.61 |
| vwap_pullback | 970 | 25.4% | 55.8% | 18.9% | −1.18 |
| morning_star | 473 | 25.6% | 74.2% | 0.2% | −1.06 |
| vwap_bounce | 135 | 31.9% | 68.1% | 0.0% | −1.08 |
| strong_bull_trend | 117 | **100.0%** | 0.0% | 0.0% | **+4.80** |
| pivot_shift | 86 | 20.9% | 79.1% | 0.0% | −1.11 |
| range_trade | 25 | — | — | — | underpowered |
| mean_reversion | 3 | — | — | — | underpowered |

**Observation, not interpreted:** all 117 `strong_bull_trend` trades in this period booked a target exit. Their median stop was 3.00 ATRs and their median travel exactly 6.00 ATRs, which is the strategy's fixed target distance. In Phase 1 the same strategy hit its target 20.1% of the time.
- Every other cell in this study loses on average. This one does not.
- These 117 trades are part of the 5–10 bucket and are why that bucket reads 37.9% target hit.
- The cause has not been investigated. **Do not read it as an edge.** It is a candidate booking artifact of the kind recorded in #1145 (crypto), but that is not established for these trades.

## Results — PAPER (decision `ind_atr`, matched trades only)
**Organic, n = 305 matched.**
- Exits: 220 stop hits, 69 target hits, 10 never filled, 4 manual stops, 2 resets.
- Of the 295 that filled: **target hit 23.4%**, **stop hit 74.6%**.
- Average net P&L: −0.84%.
- Median travel from entry to exit: 2.84 decision ATRs (p90 11.48).

| target distance (decision ATRs) | n | target hit (of filled) | stop hit (of filled) | avg net % | median target (ATRs) | median stop (ATRs) |
|---|---|---|---|---|---|---|
| 2–3 | 53 | 22.4% | 71.4% | −0.59 | 2.50 | 1.37 |
| 3–5 | 48 | 14.6% | 85.4% | −0.95 | 3.49 | 1.64 |
| 5–10 | 117 | 20.0% | 80.0% | −1.32 | 7.31 | 3.03 |
| 10+ | 87 | 33.7% | 62.7% | −0.28 | 12.88 | 6.52 |

| strategy | n | target hit (of filled) | stop hit (of filled) | avg net % | median target (ATRs) | median stop (ATRs) |
|---|---|---|---|---|---|---|
| vwap_pullback | 163 | 25.0% | 73.1% | −0.76 | 8.89 | 4.07 |
| sma_trend_ride | 76 | 25.0% | 75.0% | −1.21 | 7.00 | 3.67 |
| morning_star | 41 | 21.1% | 73.7% | −0.66 | 2.50 | 1.36 |
| pivot_shift | 23 | — | — | underpowered | — | — |
| vwap_bounce | 2 | — | — | underpowered | — | — |

| month opened | n | target hit (of filled) | stop hit (of filled) | avg net % |
|---|---|---|---|---|
| 2026-07 (from Jul 13) | 14 | — | — | underpowered |
| 2026-08 (legacy) | 54 | 32.1% | 67.9% | −0.56 |
| 2026-09 | 63 | 29.0% | 69.4% | −1.02 |
| 2026-10 | 174 | 17.4% | 79.6% | −0.83 |

**Exploration:** 1 matched trade (a target hit, +3.31%). Underpowered, not interpreted.

## Reading across both phases (descriptive)
- **No target-distance cell is profitable on average, in either population, in either phase.** The one exception is the uninvestigated `strong_bull_trend` secondary cell above.
- **VTS:** the 2–3 ATR target cell is the least bad in both phases (Jul–Oct −0.47%, n = 3,470; Nov −0.53%, n = 839). Targets beyond 5 ATRs average about −1.1% and rely more on time exits.
- **Over Jul–Oct, the median VTS trade moved about 1.75 to 4 decision ATRs between open and close**, depending on its target bucket. A stop near 1.4 ATRs was hit about two times in three.
- **Paper:** the 10+ cell (n = 87) has the smallest paper loss and the highest target rate. With fewer than 100 trades and a wide p90 travel, it is not a calibration signal on its own.
- The `r_multiple` column is still not interpreted (Phase 1 caveat stands).

## Not yet run / not established
- **Phase 3 (May):** needs OLD Claude's readback plus `atr_xstock_recomputed`.
- **Paper before Jul 13 and VTS on the pre-registered ruler before Jul 13:** need a recomputed ATR (`atr_xstock_recomputed`), the same route as May.
- **Not yet established:**
  - the cause of the post-Jul-13 unmatched trades;
  - the `strong_bull_trend` Jun–Jul 12 all-target result;
  - the cause of the Jul–Aug vs Sep–Oct difference;
  - the widened-window paper sensitivity;
  - the `r_multiple` check.
