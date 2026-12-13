# R-OPENING-RANGE-DEJABREW-EDGE — Step 2 reads, 2026-12-13 (CC-INFRA)

Raw receipts for the Step-2 pre-audit (`../../R_OPENING_RANGE_DEJABREW_EDGE_PRE_AUDIT.md`).
Every read went through `dt-sql` (staging, `dt_reader`) on 2026-12-13 between ~13:20Z and ~14:30Z. Each `.csv` is the
unedited output of the `.sql` of the same name (first line `SET` is the statement_timeout echo).
**Committed now because the xStock revision ledger keeps 8 days hot (`b75-retention-sweep.ts:201`): the Dec 7 partition
drops within about 2–3 days, after which `elig`/`lag`/`arr` can no longer be re-run for that day.**

| file | object · population | what it shows |
|---|---|---|
| `elig.sql/.csv` | `xstock_spot_ohlc_1m` ⋈ `xstock_bar_revision_event`, 8 xStock spot symbols (SPY QQQ NVDA AAPL TSLA GOOGL ANT SPCX /USD), 14:30–16:00Z, holdout days Dec 2–4 and Dec 7–11 | per morning: bars, winner present/certified, revisions. Dec 2–4 winners are past retention (`winner_missing` 90/90) ⇒ certification there is **unreadable, not failed** |
| `late.sql/.csv` | `pg_inherits` bounds of the revision-ledger partitions | which daily partitions still exist (first live: 2026-12-05) |
| `lag.sql/.csv` | revision ledger, same 8 symbols × 90 bars, Dec 7–11 (40 symbol-days) | first time the winning payload became visible minus `interval_begin`: all 3,600 bars (40 symbol-days × 90) > 15 min; per-day p50 960.7–964.6 s, max 970.1 s |
| `arr.sql/.csv` | SPY/USD 14:45 + 14:46 bars on Dec 10 (every revision), + first-arrival lag over 720 bars that day | revisions arrive every ~5 s from +15:03.9 to +15:59.8, final visible +16:04.5; first-arrival quantiles over 720 bars (8 symbols × 90) p0/p1/p50/p99 = +15:00.1 / +15:00.3 / +15:03.9 / +15:06.1 |
| `align.sql/.csv` | bar close vs per-minute mean **xStock spot ticker** mid, SPY/NVDA/TSLA, Dec 10 14:30–15:30Z, offsets −5…+20 min, n = 60 bars per offset | closest at +15/+16 min |
| `perp.sql/.csv` | same bars vs **xStock perp ticker** (PF_SPYXUSD etc.), offsets −3…+18 | closest at **0** — the control |
| `align8.sql/.csv` | Dec 8 replication, both tickers, offsets 0/15/16 | same shape on a second day |
| `open.sql/.csv` | Dec 10 bar volume by label 14:00–15:00Z (6 symbols) + SPY spot ticker spread by capture minute | the US-open volume spike sits on label **14:30** |
| `rung2_days.sql/.csv` | ticker-snap tables × symbol × UTC day, rows and bad (bid/ask ≤ 0 or crossed) | rung-2 (executable bid/ask) availability |
| `rung2_crypto_spot_ticker_snap.csv` | `crypto_spot_ticker_snap` BTC/ETH per day | crypto spot rung-2 availability (query run inline, not saved) |
| `qd_cov.sql/.csv` | `xstock_qd_probe_history`, the same 8 symbols, 14:30–16:00Z, per symbol per UTC day, all days held | qd_probe coverage in summer-time-less hours: 7 symbols × 90 days (09-14..12-12), 65 weekdays, 64 with ≥17 of 18 five-minute buckets ok (57 of them through 12-02); ANT 23 / 16 / 15 / 8 (from 11-20). Re-run with a symbol filter on 2026-12-13 (the first inline run had none) |
| `qd_cov_dst.sql/.csv` | same table, 13:30–15:00Z, weekdays 09-14..10-30 (US summer time) | 7 symbols × 35 days, 630 buckets, 630 ok (SPY 629) — the summer open is covered too |
| `partitions.sql/.csv` | `pg_inherits` per ticker-snap table + `xstock_bar_revision_event`; `data_lifecycle` hot retention | hot partitions: crypto_perp and xstock_spot ticker 11-13→12-27 (45); crypto_spot and xstock_perp ticker 11-01→ (28); revision ledger 12-05→ (23); qd_probe not partitioned. Hot retention 30 d (ticker, 1m bars), 8 d (revision ledger), 90 d (qd_probe) |
| `warm_archive.sql/.csv` | `data_archive_manifest` per source table and partition | warm objects (state active): crypto_perp ticker 87 (08-18..11-13, 110.8 M rows; 08-18 is empty), crypto_spot ticker 36 (04-01..11-01, 54.7 M), revision ledger 51 (10-15..12-05, 33.3 M), xstock_perp ticker 65 (04-01..11-01, 55.4 M), xstock_spot ticker 195 (04-01..11-13, 569.3 M). Gaps: xstock_perp 05-30; xstock_spot 05-30 and 06-14 |
| `rung2_xperp.sql/.csv` | `xstock_perp_ticker_snap`, 6 perps × 42 days (11-01..12-12), 14:30–16:00Z | ~1,177 rows a day per perp, 0 bad |
| `warm_completeness.sql/.csv` | `data_archive_manifest`, per source table × `completeness_basis` × month | proven (`source-count-matched`) warm copies start mid-September; April–August and Sept 1–15 are `unverified-legacy` (#1195) |
| `tier.sql/.csv` | `data_archive_manifest`, the four ticker tables × tier × state × basis, with cold-readback count | all 383 ticker objects warm and active; 0 cold-readback rows |

## What the alignment reads mean — and what they are NOT

- **The bar LABELS are true trade time.** The bar labelled T matches the live perp mid at T (`perp`, `align8`), and the open's volume spike lands on label 14:30 (`open`).
- **The xStock spot feed (bars and ticker) reaches us ~15–16 minutes late.** Bars first arrive at T+15 (`arr`, `lag`); the spot ticker captured at T+15 matches bar T (`align`, `align8`).
- ⛔ **NOT A NEW FINDING.** It is already recorded at `B_XSTOCK_FEED_SANITY_SCOPE.md:430` ("the whole feed runs a quarter-hour late"; p50 952 s over 205,581 bars, 2026-09-01; Kraken-side cause unread) and cited at `RUNNING_ISSUES.md:7672`. These reads re-measure it on the holdout days and add the perp control. Disposition: **no work — withdrawn, citing those two lines.**
- **What it means for THIS study (folded in, §9.4 disposition 1):** neither 19a's `RESULTS.md` nor the 19c scope accounts for it. A strategy running on this feed learns the xStock spot opening range ~15 min after the label says, so 19a's xStock spot fills at the label-time close are not fills a live or paper strategy could have had. The pre-audit carries an availability-aware variant (entry at the first price visible after the signal bar, per the #707 availability contract) and pairs rung-2 ticker rows to bars at +15 min, not 0. Perps and crypto are unaffected.

`NOT RE-READ`: none of the above has been through a fresh reader; the pre-audit (§R) records which load-bearing claims were routed.
