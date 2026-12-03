# KD-170 — xStock ATR retrospective backtest: study record (written before the run)

Owner ANALYST Claude (CC-C). Directed by Kyle (KD-164, KD-169, KD-170, `1-system-manual/pm/DECISIONS.md`). Method follows Coltrane's KD-164 section of `Claude Comms and Packages/Langston Design Asks/KD-163_coltrane-consolidated-proposal_r1.md`. Retrospective evidence only. It does not count toward the forward population (row 125) and does not touch the reserved confirmation dates (row 156). Coltrane may read; no ruling is awaited before the run (KD-170).

## Question
For xStock trades, measured in the ATR the system computed **at decision time**:
1. How far did stops and targets sit, in ATRs?
2. How did outcomes vary with that distance: exit reason (target / stop / other), net P&L %, R multiple?
3. How far did price actually travel over the hold, in ATRs (|exit − entry| / ATR)? This is a reachability read, not a replay.
4. Coverage: how many trades join to a decision-time ATR, how many are ambiguous, how many are unmatched.

## ATR source (named, fixed before the run)
- **`ind_atr`** = `signal_eval_provenance.ind_atr`, the recorded decision-time ATR, carried under that name. From 2026-06-01.
- The trade-side `atrAtOpen` (VTS `context`) is a **cross-check only**, reported as agreement with `ind_atr` where both are positive.
- `atr_xstock_recomputed` (KD-164) is **not used in this run**. It belongs to May and other gaps.

## Decision identity (the join)
A trade joins to the evaluation with the same symbol and strategy, a resolved stop and resolved target equal to the trade's original stop and target, captured at or before the open and no more than 15 minutes before it.
- One match, or several matches that carry one ATR value → **matched**.
- Several matches whose ATRs differ → **ambiguous**, excluded and counted.
- No match → **unmatched**, excluded and counted.

## Populations and denominators (never pooled)
- **PAPER:** `closed_trades`, asset class `xstock_spot`, `closed_at` set, opened from 2026-06-01, `phantom_fill_suspect` not true. Split by `metadata.admissionBasis`: **exploration** (admitted on negative net EV by design, expected to lose) and **organic**, each with its own denominator. Booked exits are kept under the policy they actually ran with.
- **VTS:** `vts_open_trades` closed rows, asset class `xstock_spot`, opened from 2026-06-01. Outcome from `exit_decision_archive` (VTS rows), keyed by `trade_id`. Separate denominator.
- No replayed exits in this run. If any are added later they are labelled **simulated**.

## Phasing (the data lives in two places)
- **Phase 1 — 2026-11-02 to 2026-12-03 (live tables).** `signal_eval_provenance` and `exit_decision_archive` hold live rows from 2026-11-02. This gives the first readable result.
- **Phase 2 — 2026-06-01 to 2026-11-01 (warm archive).** Measured 2026-12-03 in `data_archive_manifest`: `signal_eval_provenance` 124 verified warm objects, 85,744,263 rows, 2.6 GB compressed; `exit_decision_archive` 5 warm objects, 22,028 rows. This needs a bounded archive readback before it can run.
- **Phase 3 — May 2026: NOT YET RUN.** It needs OLD Claude's archive readback and uses `atr_xstock_recomputed`. OLD Claude is paused.

## What would count as a result
This is descriptive. No pass or fail threshold is set, and nothing here fits or changes a setting. A cell with fewer than 30 trades is reported as **underpowered** and not interpreted. Every number states its population and denominator.

## Known limits, stated up front
- Paper xStock trades carry no ATR of their own (the row 196a gap), so paper ATR comes only through the join.
- VTS `atrAtOpen` is zero on a large share of xStock VTS trades (measured: 8,750 of 21,241 opened in November are positive). Those trades still join through `ind_atr`.
- Phase 1 is one month and one regime mix. It is not a calibration population.
