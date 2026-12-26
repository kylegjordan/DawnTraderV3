# B-NEWS-ALTDATA-LAYER — STUDY RECORD, S-124c-MACRO-RETEST (row 124c objective 8)

Owner: ANALYST Claude (CC-C). Registered plan: `B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md` §S-124c (r1) with the B5 r3 amendments and plan items P8-1 to P8-5. Study script `scripts/analysis/s124c-macro-retest.py` (Langston PROCEED at `59b0204da`, fence `22a4f516d`); quotes extract `scripts/analysis/s124c-quotes-extract.py` (PROCEED at `98bac712b`, 1(b) closed `1586402063108145297`).

This file is append-only: plan, run index, every look, dead ends included. Amendments are appended, never rewritten.

---

## 1. Run index

### 1.1 Data cutoff
**2026-12-26T00:00:00Z** — the UTC midnight before the data window that read the inputs (PM window 2026-12-26 16:35-22:00Z, PM order of 16:35Z). Every database-half statement is bounded `< 2026-12-26T00:00:00Z`. Fixed here before any feature is built.

### 1.2 Code refs
- Study script: `scripts/analysis/s124c-macro-retest.py` at `22a4f516d`.
- Quotes extract: `scripts/analysis/s124c-quotes-extract.py` at `98bac712b` (unchanged at `22a4f516d`).

### 1.3 Extract files (staging, deploy home `~/r124c/`, mode 700; laptop copies for compute)

**Macro, warm half — through the archive read path (`server/scripts/b75-rehydrate.ts`, SELECTs only), 2026-12-26 ~16:40Z.** Named by month; manifest object id beside each.

| file | manifest object id | rows | completeness basis | sha256 |
|---|---|---|---|---|
| `macro_feed_archive_2026-05.jsonl.gz` | `136e9adb-0d1a-41a4-86f7-c3bacbeb6652` | 37,057 | unverified-legacy (#1195) | `5f1682b209ef435d11ee33a2dd04a8ff39c88dff206f13a606312df3f9e99c5b` |
| `macro_feed_archive_2026-06.jsonl.gz` | `5b9779a6-8bfa-4866-bf39-a7388f89802b` | 43,233 | unverified-legacy (#1195) | `e881116deee157dcc48ceef398f4a5defe5279ed74318c8a5fb124d4cd556a14` |
| `macro_feed_archive_2026-07.jsonl.gz` | `1818f3e8-e855-4cc0-ab6d-362ae5d468ea` | 44,391 | unverified-legacy (#1195) | `51fcc89f1bded41b41a07544836a46f44b0c9c6e0a545a6c9bd5d3dfabc665d3` |
| `macro_feed_archive_2026-08.jsonl.gz` | `f3585457-8929-40ef-b293-d815a57a1c22` | 44,650 | unverified-legacy (#1195) | `160b16db1a330f66db79b65112ebf1253a9a963ef676bb37808ed1b9a2125909` |
| `macro_feed_archive_2026-09.jsonl.gz` | `d7e02bea-2559-4b4d-95fb-4892890381d7` | 43,214 | source-count-matched | `037bb9ab10dd074e4a70dfb050edc46978b653a9148c6d0eb59d79f8e7071bf3` |
| `macro_feed_archive_2026-10.jsonl.gz` | `e630718a-1fcb-432a-b326-2ee8c8dc03ea` | 44,647 | source-count-matched | `8825fe405cb5cf974d012cd42b3f847be60809c1d436487275ffdf5a1d41d3e8` |

Every object's byte count and newline count matched the manifest at rehydration. **4 of 6 are unproven-complete:** `unverified-legacy` means rows may be missing inside the object and nothing in the manifest can show it (#1195).

**Database half — `dt-sql` (`dt_reader`), one bounded statement at a time, 2026-12-26 16:47-16:54Z.** Main-pool `acquire_timeouts=0` on every pool-minute line read across the pull.

| file | rows | statements | sha256 (of the file as copied; `.csv.gz` for the price stores) |
|---|---|---|---|
| `macro_feed_archive_db-2026-11-01-2026-12-26.csv` | 79,143 (ids 257193-336335) | 1 | `4c090fdcaa9836fa0b8b58a549d14f75f246becc8b16bfdd88f4885f18188bb4` |
| `snap-db-2026-11-01-2026-12-26.csv.gz` | 1,511,772 | 55 (one per UTC day) | `e83b4f3c8c49432c54ff2429a48be5d285f3323f0259cb09f3d1b9e18fdc5068` |
| `scan-db-2026-11-01-2026-12-26.csv.gz` | 1,429,544 | 55 | `c2ac71098b7ec94f7ee23573ef1b63f3b079d5b150fefd0e190e298a54e33cd9` |
| `bar-db-2026-11-01-2026-12-26.csv.gz` | 1,128,080 | 55 | `1eace73a2a32ed3c12819ea5b60eaef0cb5c154347c5e9d8145dfd9cd4ff3377` |

**CHOICE — the three price stores were filtered in SQL to the rows the extract can serve from** (snapshots captured in (hour−300 s, hour]; scans in (hour−900 s, hour], `asset_class = 'crypto_spot'`; bars beginning after :54:00, plus the first bar of each coin-hour for universe membership). By the extract's own windows (`s124c-quotes-extract.py:30-32`) the dropped rows can never serve a quote, a fallback close, a regime label or a universe membership. **One count does move:** the extract's scan-symbol set (input to its scans overlap gate) counts every labelled scan read. Measured on 2026-12-20: 229 distinct labelled crypto scan symbols over the whole day, 218 inside the serving windows. Stated so a reader knows the gate input is the windowed set.

**Warm price objects — NOT downloaded (PM order: count and size first).** `crypto_spot_ticker_snap` 36 objects, 54.7M rows, 2.90 GB compressed (5 unverified-legacy); `pair_scan_archive` 154 objects, 32.1M rows, 3.84 GB (93 unverified-legacy); `crypto_spot_ohlc_1m` 7 objects, 23.7M rows, 0.92 GB (all source-count-matched). Sent to PM 2026-12-26 ~17:00Z; waiting on the answer.

---

## 2. Looks

### 2.1 PRELIMINARY — NOT THE REGISTERED RUN. Pipeline dry runs on what is in hand, no outcome computed (2026-12-26 ~17:30Z)
No return, no tertile, no split was computed. These exist because pre-audit B5 condition (iv) sends partial snapshot coverage back to Langston before features are built, and the database half is in hand while the warm half waits on PM.

**(a) Quotes extract on the database half (Nov 1 01:00Z → Dec 26 00:00Z).** The committed extract REFUSED:
> `REFUSED: only 40.8% of bar symbols appear in the scans - check the symbol form`

The symbol form is not the cause. Bars carry 686 symbols (601 `/USD`, 43 `/USDT`, 42 `/USDC`); scans carry 403 (237 `/USD`, 79 `/EUR`, 22 `/USDT`, 22 `/USDC`, 8 `/GBP`, 8 `/CAD`, …). 236 of the 237 `/USD` scan symbols are bar symbols, and all 280 scan symbols in a bar quote currency are bar symbols. The scanner covers the trading universe (about 230 coins a day), the bars cover every coin with a trade (about 600). The gate measures coverage and names form.

With that one gate disabled in a scratch copy (no committed change), the extract wrote 498,426 rows:
- coin-hours in the bar universe 497,522; **real snapshot 265,129 (53.3%)**; substituted 72; **unpriced 232,321 (46.7%)** — 230,850 with no bar close in the last 5 minutes, 1,471 with too little half-spread history.
- per month real share: Nov 0.527 (139,192 / 264,313), Dec 0.540 (125,937 / 233,209).
- **regime unknown 399,313 of 497,522 in-universe coin-hours = 80.3%.**
- snapshot serving age p50 66 s, p90 233 s; scan label age p50 40 s, p90 89 s.
- symbol overlap bars-to-eligible-snapshots 0.985.

**(b) The study's own P8-2 coverage code (`load_macro` + `coverage`, imported unmodified) on all seven macro files.** 336,335 minutes, 2026-05-04 22:33Z → 12-25 23:59Z, 0 duplicates.

| month | minutes | stale > 300 s | fallback | gaps > 90 s | gaps > 300 s | max gap s |
|---|---|---|---|---|---|---|
| 2026-05 | 37,057 | 2,902 | 3,192 | 94 | 8 | 108,611 |
| 2026-06 | 43,233 | 0 | 3 | 1 | 0 | 185 |
| 2026-07 | 44,391 | 0 | 7 | 2 | 1 | 16,718 (07-15) |
| 2026-08 | 44,650 | 0 | 7 | 3 | 0 | 180 |
| 2026-09 | 43,214 | 0 | 3 | 0 | 0 | 0 |
| 2026-10 | 44,647 | 27 | 90 | 2 | 0 | 142 |
| 2026-11 | 43,141 | 0 | 7 | 5 | 2 | 3,660 (11-16) |
| 2026-12 | 36,002 | 0 | 13 | 0 | 0 | 0 |

Source labels: May 14,563 rows `coingecko-global` (pre-Pro, before the epoch) and 22,494 `coingecko-pro-global`; every later month `coingecko-pro-global` only.

**(c) `mcap_momentum` is exactly 0.0 on 299,857 of 336,335 minutes (89.2%).** Nonzero 33,190 minutes, about 4,300-4,450 a month; zero runs between nonzero values have median 9 minutes and p90 9. The feed computes it poll over poll (`server/services/external-macro-feed.ts:428-435`: `(totalMarketCapUsd − prevTotalMarketCapUsd) / prevTotalMarketCapUsd`), polled about every 60 s, and the vendor total changes about once every 10 minutes, so nine polls in ten read zero. Under the registered feature (the latest row at `t − 1 s`), about nine hours in ten read 0 for this input. `btc_dominance_pct` has 0 zeros and `funding_rate` 8.

### 2.2 Sent to Langston — condition (iv) coverage return (2026-12-26)
The three items above and the proposed changes go to Langston before the warm download and before any feature: (A) the priced share of the bar universe, (B) the scans gate and the regime-unknown share, (C) the `mcap_momentum` feature definition. His ruling is appended here.
