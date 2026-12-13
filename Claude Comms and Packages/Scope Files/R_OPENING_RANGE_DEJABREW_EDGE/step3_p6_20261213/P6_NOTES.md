# R-OPENING-RANGE-DEJABREW-EDGE — P6 design notes (row 19c, Step 3)

Owner Infra Claude. Written 2026-12-13. **Design only — nothing in this folder has been run against an archive object
yet; it goes to Langston before the run.** P6 computes no signal, return or outcome: it re-extracts quotes P4 did not
hold, so that every exit P7 prices has its quotes or is refused.

## 0. Previously stated vs now

**PREVIOUSLY STATED (P5_NOTES §1, P4_RECEIPT §5 first correction, AMD-4 revision 1): P6 re-extracts 235 xStock spot
keys over [signal + 100 min, open + 125 min]. NOW: 397 keys across all four groups — 229 xStock spot keys cut at
signal + 100 min and 168 keys cut at 16:00Z captured. REASON: both P4 extractors also stop at 16:00Z captured
(`step3_p4_20261213/p4_filter.py` drops `hm >= 16*60`; `hot_quotes_split.sql` reads `< 16:00:00`), and on EST dates
(from 2026-11-02, NY open 14:30Z) 16:00Z is only open + 90 min, before any expiry fill.** The 235 came from
`rerun2_trades.csv` (k < 21.2); 229 is the measured signal + 100 count once EST trades are classed under the 16:00Z cut
instead. Both earlier records carry an appended correction (P5_NOTES §1, P4_RECEIPT §5 second correction).
Entry coverage as graded in P4 is unaffected; the availability-variant xStock spot entry on EST dates (up to
open + 91.2 min captured) falls inside P6's EST windows, which start at 16:00Z.

## 1. What each exit needs, in captured time

| group | need | why |
|---|---|---|
| xStock spot | open + 125 min | availability variant: the last bar's stop/target is decided up to label open+89 + 1,022.9 s (measured `dec_max`, P5_NOTES §3) + 900 s capture offset + 10 s fill window = open + 121.2 min. Stated as a tolerance (Langston `1581797703073923114`): open + 125 tolerates a decision lag of 1,250 s (125 min − label open+89 − 900 s − 10 s), 227 s above the measured max, which covers any backward drift AMD-4's slope implies. Covers the label-time expiry (open + 105.2 min) too. |
| xStock perp, crypto spot, crypto perp | open + 95 min | expiry fills at the content close of bar open+89 = open + 90 min, within 10 s; their capture offsets are 0 or negative (−10 to −50 s). |

P4 held each key over [signal − 2 min, min(signal + 100 min, 16:00Z)], inclusive at signal + 100 (`p4_window.py:27`, `a <= c <= b`) and exclusive at 16:00Z (`p4_filter.py:24`, `hm >= 16*60` dropped; the hot SQL reads `< 16:00:00`). A key is **exposed** when need > held end;
its P6 window is [held end, need], bounds inclusive to the whole second (`p6_keys.py`).

## 2. The key list — `p6_keys.csv` (from `step3_p4_20261213/p4_cover989.csv`, 989 longs)

| group | source | cut | keys |
|---|---|---|---|
| xStock spot | archive | signal + 100 | 229 |
| xStock spot | archive | 16:00Z | 37 |
| xStock spot | hot | 16:00Z | 38 |
| xStock perp | hot | 16:00Z | 64 |
| crypto spot | hot | 16:00Z | 14 |
| crypto perp | archive | 16:00Z | 9 |
| crypto perp | hot | 16:00Z | 6 |
| **total** | | | **397** (275 archive, 122 hot) |

Cross-checks: xStock spot 304 exposed = 229 EDT (signal + 100) + 75 EST (16:00Z); 168 longs fall on EST dates and every
one is exposed; the 122 hot keys are all 122 of `step3_p4_20261213/hot_keys.csv` (dates 2026-11-02 … 2026-12-02, every one an EST
date) — none outside it. `p6_keys.py` refuses if any signal is outside open+15..59, or any non-xStock-spot offset is above 0.

## 3. Archive leg — `p6_need.py` → `p6_need.csv`, `p6_job.sh`, `p6_filter.py`

- `p6_need.csv` = the rows of `step3_p4_20261213/p4_need.csv` holding an archive key: **113 objects** —
  `xstock_spot_ticker_snap` 107 (453,281,383 rows, 29,433,415,690 B compressed), `crypto_perp_ticker_snap` 6
  (6,767,594 rows, 449,325,819 B); labels 2026-05-01 … 2026-11-12. Refuses if any archive key has no object.
  P4 restored these same objects once.
- `p6_job.sh` is P4's instrument unchanged except the key file, the archive-only patterns and the output names:
  restore one object at a time (`b75-rehydrate`, checksum required), lines read = manifest rows, filter and stream
  exit codes all 0, then `kept > 0` OK / `kept = 0, seen > 0` NO-WINDOW-ROWS / anything else INSTRUMENT-FAILED, and
  the restored object is deleted before the next. Resumable. Writes no table.
- `p6_filter.py` keeps a row only if (symbol, UTC date) is an archive key of THIS object (table and label match) and
  its captured second lies in [win_from, win_to]. **Synthetic test at the new key format:** of 7 lines it kept exactly
  the two in-window rows (16:00:00.000 and 16:35:00.900), and dropped 15:59:59.999, 16:35:01.000, a next-day row, a
  hot-key symbol and an archive key whose label belongs to another object; rc 0, seen 5, kept 2.

## 4. Hot leg — `p6_hot_sql.py` → `hot_quotes6_split.sql`

122 SELECTs, the same columns and form as `step3_p4_20261213/hot_quotes_split.sql`, over captured [win_from, win_to]
(upper bound written as `< win_to + 1 s`). **Retention checked 2026-12-13** on the first key of each table in that
file: crypto perp (PF_ETHUSD 11-25) 29 rows, crypto spot (BTC/USD 11-04) 67, xStock perp (PF_AAPLXUSD 11-03) 66,
xStock spot (AAPL/USD 11-17) 508 — the live tables still hold those windows. Run through `dt-sql --csv`; an empty or
`BUSY` read is retried, never taken as data.

## 5. Merge and refusal

P6 rows join P4's (`quotes.csv` + `hot_quotes.csv.gz`) on (table, symbol, captured_at). P4's 16:00Z cut is exclusive, but its
signal + 100 cut is inclusive (`p4_window.py:27`), so the 229 signal + 100 archive keys overlap P6 by that second's rows:
the same row on both sides. **De-duplicating on (table, symbol, captured_at) is therefore a requirement of the merge**
(Langston `1581797703073923114`). **After the merge P7 refuses —
never mid-fills — any exit whose required quote still lies outside the held window.** Each refusal is counted per
group and per variant in the P6 receipt.

## 6. Run plan (after Langston's read of this design)

As `deploy` in `/home/deploy/ic19c_p6/` (0700): copy `p6_keys.csv`, `p6_need.csv`, `p6_filter.py`, `p6_job.sh`;
check staging free disk first (one object at a time, largest 526,566,211 B compressed); `nohup setsid bash p6_job.sh`. Hot
leg via `dt-sql`. Then `P6_RECEIPT.md`: objects 113/113 checksum-OK, instrument classes, rows kept per group, and the
refusal count. `rm` of `/home/deploy/ic19c_p6/` at row close.
