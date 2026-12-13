# R-OPENING-RANGE-DEJABREW-EDGE (row 19c) — Step 3, plan item P3 receipt

Author CC-INFRA, 2026-12-13. Plan item P3 (pre-audit Part 3, from A-3): the per-morning certification table for the holdout, with receipts, for the read-out (P13).

**What this reads and what it does not.** Two availability reads only: whether the vendor's bar revisions for each holdout morning were certified (A-3, already committed), and how many one-minute bars each product has in the opening window on each holdout morning (new here). **No price, return, signal or trade outcome on any holdout date was computed** — `p3_cov.py` counts rows by timestamp and never reads a price column. This stays inside the STUDY_FRAMEWORK §4 disclosure already carried in pre-audit A-2 and the P1 freeze.

## 1. The table

Window: [14:30, 16:00) UTC on each morning, 90 one-minute bars (US winter time; the whole holdout is after Nov 1). Population: the 18 products in the 19a trade list (19a `trades.csv`, by `tbl`, `sym`).

| holdout morning | xStock spot (8) — vendor revisions certified (A-3) | bars present, all 18 products (`p3_cov.csv`) | status in the read-out |
|---|---|---|---|
| Dec 4 | **unreadable** — `winner_missing` 90/90 for all 8 (revision partitions past the 8-day hot window when read) | 90/90 for all 18 | **reported apart, never pooled** (A-2) |
| Dec 7 | certified 90/90 for all 8; no late revision | 90/90 for all 18 | certified |
| Dec 8 | certified 90/90 for all 8; SPCX's last revision landed 12-09 01:04:47Z | 90/90 for all 18 | certified |
| Dec 9 | certified 90/90 for all 8 | 90/90 for all 18 | certified |
| Dec 10 | certified 90/90 for all 8 | 90/90 for all 18 | certified |
| Dec 11 | certified 90/90 for all 8; six of the 8 had late revisions 12-12 02:08–02:44Z, none changed a bar (`late_changed` 0) | 90/90 for all 18 | certified |

Receipts for the certification column: `step2_reads_20261213/elig.csv` (per day × symbol: `winner_cert`, `winner_missing`, `applied_revs`, `last_rev_arrived`; query `elig.sql`) and `late.csv` (`late.sql`), committed at Step 2.
**Certification exists only for xStock spot.** The other three classes have no revision ledger; their bar stamps are write-time (A-5.2), so for them "bars present" is the whole availability statement and the A-5.2 labelled assumption carries into P5.

## 2. Bar coverage — source and control

Source: ANALYST's pull on staging `/home/deploy/kd179/live_*.csv` (through `interval_begin < 2026-12-12`), the same four files P2 hashed: crypto perp `1d118968…`, crypto spot `96a6d3ae…`, xStock perp `e3148603…`, xStock spot `eceed082…` (re-hashed by CC-INFRA when this ran).
Script `p3_cov.py` (this folder), run read-only as root on staging; output `p3_cov.csv`.

**Positive control (`p3_ctl.csv`), same script, four non-holdout dates:** crypto perp PF_ETHUSD and PF_XBTUSD read **0** on Nov 4 and Nov 12 — the known retention gap that P2 found — and 90 on Nov 13 and Dec 3; ANT/USD reads **0** on Nov 4, 12 and 13, before its first bars (A-4: "ANT from 11-20"), and 90 on Dec 3. So the counter returns zero where bars are known to be missing; the all-90 holdout table is not an instrument that cannot fail.

## 3. What the table means for the read-out

- Five holdout mornings (Dec 7–11) are fully certified and fully covered; Dec 4 is covered but its xStock spot bars cannot be certified and it stays separate.
- No holdout morning loses a product to missing bars, so the holdout's long count is set by the rules alone.
- The certification reads were taken on 12-13, inside the 8-day window for Dec 7 onward (A-3 retention note). The Dec 7 partition leaves the hot window within days, so those receipts cannot be re-taken later — the committed `elig.csv` is the record.
