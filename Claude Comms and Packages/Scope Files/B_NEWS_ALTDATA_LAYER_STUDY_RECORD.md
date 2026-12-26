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

### 2.3 Langston's ruling on the condition (iv) return (2026-12-26 17:16Z, Discord 1586432477331726347; re-derived by him at `82fde211d`)
**All three accepted with conditions. Every condition below was fixed BEFORE any outcome was computed and before the warm download.**

**Correction to §2.1(c), recorded rather than rewritten:** 299,857 zero + 33,190 nonzero = 333,047, not 336,335. The other **3,288 minutes have `mcap_momentum` null**, and in every month that count equals the minutes with no `totalMarketCapUsd`: May 3,192, Jun 2, Jul 6, Aug 7, Sep 3, Oct 72, database half 6. 3,037 of them fall before the 2026-05-15 epoch; **251 are after it (0.08%).**

**A — the population.**
1. The result is reported with its effective denominator **at the headline**: measured on the share of the registered bar universe that carries a serving quote (53.3% on Nov-Dec). The test entry carries `headline_population` (in-universe, serving snapshot, substituted close, unpriced). "Unpriced" (no serving snapshot in (hour−300 s, hour] and no fallback close, 46.7%) is **not** condition (ii) (a coin with no eligible snapshot in any window, 1.5%, the 0.985 overlap).
2. **Pre-registered here, before the warm download — the trading-universe sensitivity.**
   - **Population:** coin-hours whose coin carried a regime label that hour (the scanner's trading universe), inside the same test split, with a known outcome and a known feature.
   - **Look:** the decision look (24 h, test, spread) at block lengths 1 and 2.
   - **Minimum:** at least 20 test days AND at least 2,000 coin-hours (`SENS_MIN_DAYS`, `SENS_MIN_COIN_HOURS`); below that it **refuses** and publishes no arm.
   - **Reading rule:** *consistent* if both block lengths have the primary decision's sign and the block-1 intervals overlap; otherwise *inconsistent*. It never changes the decision.
   - **What it can settle:** whether the result is an artefact of mixing scanned and unscanned coins. **What it cannot:** what the coin-hours without a serving quote would have done. Nothing in this data can, and no one may write that the exclusion was "validated".
3. The per-month real-snapshot share for all eight months (the extract emits `per_month_real_share`) goes back to Langston as a second condition (iv) return if the warm months drift materially outside the Nov-Dec 0.527-0.540 band.

**B — the scans gate.** A new shape, not the snapshot gate's: it refuses only when labelled scans share **no** symbol with the bars (a form fault). A partial share is the scanner's coverage: the 123 scan-only symbols are 114 non-bar quote currencies, and 236 of 237 `/USD` scan symbols are bar symbols. The decision is overall-only (`s124c-macro-retest.py` `family`: `decision = (h == 24 and reg is None and leg == 'spread')`), so the 80.3% regime-unknown cannot reach it. Kept: the exact all-unknown refusal, unchanged. Added: the sensitivity's own minimum (A2); every look publishes its coin-hour denominator (`n_coin_hours`, `n_coin_hours_per_day`) beside the overall arm; the recorded scans overlap is renamed `symbol_overlap_scans_windowed` (only rows inside a serving window are read; §1.3: 229 → 218 on 12-20).

**C — the market-cap input. FENCED.**
- **Original definition (registered, not rewritten):** the stored `mcap_momentum` value of the latest row at `t − 1 s`.
- **Amended definition:** `mcap_change_60m = total_t / total_(t − 60 min) − 1`, where each `total` is `snapshot.totalMarketCapUsd` on the latest row at or before that instant minus 1 s, and each endpoint must pass the same freshness test as every other input (row within 300 s of the instant, `lastSuccessAt` lag at most 300 s, value not null). A direct ratio, not a product of poll changes: it needs no assumption that the chain is complete, and it fails when either end is missing instead of splicing across a gap.
- **Null rows:** a missing or stale endpoint makes the hour **unknown and counted** (`null_now`, `gap_60m_ago`, …), never 0. The 251 post-epoch null-total minutes are handled by that rule.
- **Why it is admissible:** it was decided on covariate coverage alone, with no outcome computed. **It is closed:** if the 60-minute form also disappoints, there is no third definition.
- My proposed "unknown if fewer than 50 rows in the window" is dropped: the direct ratio reads two endpoints and does not depend on the rows between them.

**Not verified (Langston, stated):** the four `unverified-legacy` warm macro objects stay unproven-complete (`#1195`). The zero pattern is not affected: it reproduces at 89-90% in every month, including the two proven months and the database half.

### 2.4 The warm objects not proven complete — Langston's ruling and what is registered (2026-12-26, Discord 1586439733205143574)
**Asked by PM (16:58Z) before Kyle decides on the warm download. Registered here before any warm object is downloaded and before any outcome is computed.**

**Correction to my question file:** "a skipped row cannot invent a price" was false. A lost snapshot does not only leave an hour unpriced: with a fallback close it becomes a **substituted** quote whose half-spread is the median of earlier same-hour-of-week real snapshots (calm-weighted, so it flatters a volatile hour), and with any other in-window snapshot it silently promotes an **older** one (age rises; the row still reads as real). A lost scan row likewise promotes an older regime label.

**The objects (manifest re-read 2026-12-26 about 18:00Z with `dt-sql`, identical to the earlier read; query below, output committed as `Change Lists/S124C_WARM_MANIFEST_2026-12-26.csv`, 197 rows):**
```sql
select source_table, partition_label, completeness_basis, row_count, bytes_compressed, min_ts, max_ts
from data_archive_manifest
where tier = 'warm' and state = 'active'
  and source_table in ('crypto_spot_ticker_snap', 'pair_scan_archive', 'crypto_spot_ohlc_1m')
order by source_table, min_ts, partition_label;
```
| store | not proven (`unverified-legacy`) | proven (`source-count-matched`) | unproven share of the kept warm ROWS |
|---|---|---|---|
| snapshots | 4 monthly objects, 2026-05-01 → 08-31, 32,883,575 rows | 31 objects, 09-01 → 10-31, 21,797,711 rows | 60.1% of 54,681,286 |
| scans | 93 objects, 05-04 → 08-31, 18,408,672 rows | 61 daily objects, 09-01 → 10-31, 13,734,069 rows | 57.3% of 32,142,741 |
| bars | none | 6 objects, 05-01 → 10-31, 23,713,533 rows | 0% |
(Kept set = objects with `max_ts` on or after 2026-05-15; the April objects are dropped.)

**Where those months sit in the registered split (`split_days`: first half of days train, next quarter validation, last quarter test).** With the run's cutoff at 2026-12-28, the 226 days from the 2026-05-16 epoch split as train 05-16 → 09-05 (113 days), validation 09-06 → 10-31 (56), test 11-01 → 12-27 (57). Validation starts in September for any cutoff from 2026-12-18 on (computed over calendar days; the split is over days present in the data, so a day with no outcome row shifts the edges by that day). **So every unproven object falls in TRAIN: 108 of the 113 train days; validation reads only proven warm objects and test only the database half.** Train feeds: the frozen tertile bounds (input values at train hours that carry an outcome row), sigma_d and the placebo minimum detectable gap (published power figures), the train looks, baselines and the drop-one model (descriptive). **No decision leg reads a May-August quote.** ~~The bounds can move only if an entire hour loses every coin's quote~~ — corrected in §2.6: an hour enters or leaves the study only through the bars, which are proven, so **a lost snapshot or scan row cannot move the bounds**; the macro values behind them are a separate store (§2.3, not verified).

**Registered checks (run on the pulled data, before the study load phase):**
- **L1 — loss estimated directly, per (symbol, UTC day), on every row of each object** (`s124c-warm-filter.py`, `OUT.csv.intervals.json`): the modal interval and its share; intervals binned by round(interval / modal) (an excess at 2, 3, … = rows lost one at a time); the longest gap (a lost chunk); head and tail gaps to the day's edges (truncation — meaningful for a monthly object only on its first and last day). Cross-midnight intervals are dropped so monthly and daily objects are measured the same way. Day statistics: `excess_multiple_share`, `max_gap_s`, tail and head gap p90.
- **L2 — the loss channels against movement** (`s124c-quotes-extract.py`, `loss_by_move_tertile`): per month and per day, by the coin-hour's move tertile — the move is the hour's **range**, max close / min close − 1 over every 1-minute bar (§2.6 call 4; bars are proven), the substituted, unpriced and regime-unknown shares and the snapshot and scan serving ages p50/p90. Day statistic: top tertile minus bottom tertile, for each of those.
- **The band** (Langston: a band from day-level dispersion, not a two-month range): for each statistic, the proven days (09-01 → 10-31) set the reference. A day exceeds the band when its value is above the largest proven-day value. Under no difference each day exceeds with probability at most p0 = 1/(n_proven + 1). **An unproven month is FLAGGED on a statistic when its count of exceeding days has a binomial(n_days, p0) upper-tail probability below 0.01.**
- **Precondition for L1:** ~~a day whose modal-share p10 across symbols is below 0.5~~ a day whose modal-share p10 across symbols is below the lowest proven-day value (§2.6 call 2) is counted as *degraded*; a month with more than 20% degraded days is reported as one L1 cannot see into, and L2 carries it.
- **Confound, stated:** proven objects are daily and Sep-Oct; unproven are monthly and May-Aug, so proof status, object granularity, season and pipeline version vary together. L1 is per (symbol, day) in both, which takes object granularity out of the statistic except at object edges; season and pipeline version are not separable here, and a flag is read as "these months differ", not "these months lost rows".
- **Consequence of a flag:** the flagged months and statistics are published beside the result; sigma_d, the placebo minimum detectable gap and the train looks are recomputed on train days from unflagged months only and **both versions are published**. The decision legs are untouched (they read no May-August quote). No flag: the gaps are reported as counted unknowns, and L1 and L2 are still published.
- **Spread and validation legs both ways** (Langston, folded into the work in hand): the decision now also reports the two test spread looks and the validation look with substituted quotes excluded (`spread_observed_only`). ~~Reported, not decision-bearing~~ — **now decision-bearing** (§2.6 call 1).
- **Snapshots have no second source** (#1195): no row-for-row cross-check exists, and the study says so.

### 2.5 Langston's Step-4 PROCEED on the condition (iv) ruling, and its folds (2026-12-26, Discord 1586448153580675083, graded at 6ef1b1bb6)
The five judgement calls stand as written (50-row rule stays dropped; no near-zero floor at the extract; 20 days / 2,000 coin-hours; the primary is `decide()`'s first look; substituted closes are not serving quotes). Folded before the test phase, which is single-shot:
- **F1:** the per-day coverage now counts `mcap_change_60m_known`, `mcap_change_60m_exact_zero` and the exact-zero share, beside `null_total_mcap`. A vendor total frozen across the whole hour gives an exact 0 that is not unknown; this is the instrument that would have found the old definition's degeneracy before load. The synthetic vendor total now holds for 10 minutes (as the real one does, which Langston read in the B70 sample) and for 2 hours on one day, and the selftest asserts the frozen day counts zeros and the 10-minute day counts none.
- **F2:** the trading-universe sensitivity's `inconsistent` reading is now exercised: a sign flip (intervals overlapping) and a disjoint interval (same sign) each read `inconsistent` on their own. Its label now says a `consistent` reading means **not contradicted at this precision, never confirmed** (call 3).
Folded at the same time: **F3** frozen bounds whose inputs differ from the script's input list refuse with a named reason; **F4** the headline population's "substituted" (entry hour) is distinguished in its label from `exclude_substituted` (either end); **F5** the extract's sidecar key is `symbol_overlap_min_snapshots`; **F6** the overlap test carries the same missing-value guard as the rest of the file.
**Step-10 note (Langston):** `architecture` requires the System Manual and the System Impact Map and a required row takes no N/A; the batch's other objectives touch both, and if objective 8 were the only content the honest options are an `na-skip` row or a re-declaration before close, never at it (`#1245`). The ledger names `SPRINT_TO_LIVE_PLAN.md` row 124c; `PHASE_19_PLAN` is N/A for a sprint row.

### 2.6 Langston's Step-4 PROCEED on the unproven-object fold, and its folds (2026-12-26, Discord 1586451867813285961, graded at 0014e82af)
He re-derived every selftest and every manifest figure. Folded into the work in hand before load (none of it has seen data):
- **Call 1 — the spread and validation legs decide on both versions.** Retain needs the lower of the two intervals above the hurdle at block length 1 and 2 (all quotes, and substituted quotes excluded); retire needs the higher of the two below it; sign agreement with validation must hold under both versions. A missing substituted-excluded look refuses like any other (eight looks now). Expect more park outcomes. Code: `outcome_of()` in `s124c-macro-retest.py`, seven-case selftest; a mutant that drops the union fails it.
- **Call 3 — the recompute list, corrected.** A flag recomputes sigma_d, the placebo minimum detectable gap, the train looks **and the controls (`run_controls`, hence `void`)**: the positive control's noise uses all hours, the bounds use train hours, and the negative control maps test hours onto permuted train days, so a train-day change can move `void`. The bounds sentence in §2.4 was wrong and is struck there: hours are set by the bars alone (the extract writes in-universe rows with no price), so snapshot or scan loss leaves the hour set — and therefore the bounds — unchanged.
- **Call 4 — the move is the hour's range, not close-to-close.** The filter keeps only the hour's first bar and its last six minutes, so the close-to-close proxy missed every round trip. `s124c-warm-filter.py` now keeps per (symbol, hour) the min and max close over every bar and writes `<csv>.hourrange.csv` (sha in the result); the extract reads it, and a bar input without one gives its hours no move and is named in the sidecar (`move_basis`) — never a silent fallback. The selftest uses a 3 → 5 → 2 → 3 round trip (close-to-close 0, range 1.5).
- **Calls 2 and 5 — the band, dry-run on the macro store already held** (`s124c-loss-band.py macro 2026-09-01 <the six monthly macro objects>`; May-Aug unverified, Sep-Oct source-count-matched, 61 proven days; no download, no database read):

| statistic | band (max over proven days) | May (in window 05-16 → 31) | Jun | Jul | Aug |
|---|---|---|---|---|---|
| max_gap_s | 142.0 | 2 of 15 exceed, p 0.024 | 1/30, p 0.39 | 1/31 (07-15), p 0.40 | 1/31, p 0.40 |
| gaps over 90 s | 1 | **3 of 15, p 0.0017 — FLAGGED** | 0 | 0 | 1/31, p 0.40 |
| gaps over 300 s | 0 | 2/15, p 0.024 | 0 | 1/31 (07-15), p 0.40 | 0 |
| missing minutes | 2 (60 proven days: the store's last covered day, 10-31, is a coverage edge and left out) | **4 of 15, p 0.00009 — FLAGGED** | 0 | 1/31 (07-15), p 0.40 | 0 |
| stale share | 0.0188 | 0 | 0 | 0 | 0 |
| modal share (negated) | −0.9951 | 1/15, p 0.22 | 0 | 1/31, p 0.40 | 1/31, p 0.40 |
| 60-min mcap change exact-zero share | 0.0 | 0 | 0 | 0 | 0 |

  **The known event does not flag:** 07-15 (one 16,718 s gap against a proven maximum of 142 s) exceeds on four statistics and flags none, P(X ≥ 1) = 0.40 under binomial(31, 1/62), as Langston computed. **May flags on two statistics:** 05-18/19/20/29/31 carry gaps and missing minutes beyond any proven day. Read as "May differs", which is all a flag means (the confound line in §2.4 applies); it touches the train days only. Over the full calendar May (27 days, the store's own coverage), six of the seven statistics flag (all but the exact-zero share). Modal interval is 60 s on every day, proven and unproven, so the modal leg is usable on this store.
  **Family weight, stated:** the tool computes each test's exact chance of flagging under no difference and reports the chance of at least one flag in the family: **0.041 for these 28 tests** (in window), 0.090 over full months. Langston's 47% is the ceiling for 64 tests at α = 0.01 if each test could reach its nominal level; with the discrete tails at these day counts most tests cannot, so the real family figure is far lower — the tool prints it for every run rather than quoting either. A single flag still carries little weight on its own, and acts only through the §2.4 consequence.
  **Undefined days:** a day whose statistic is undefined (for example an empty move-tertile cell in a top-minus-bottom statistic) is left out of n_days and counted beside it as `undefined_days`; it neither exceeds nor dilutes.
  **Modal-share threshold:** set from the proven days (the band rule above), not 0.5. Proven macro days run 0.9951 to 0.9997.
- **Fleet silence added to L1 (my addition, same fold) — SUPERSEDED by §2.7: secondary, not primary; two statistics dropped, day edges added.** Crypto snapshots are written when a coin's ticker updates, throttled to one per second per coin (`ticker-batch-writer.ts`, `b74_ticker_snapshot_min_interval_ms`, seeded 1000 in the 2026-05-01 migration and unchanged in git since), so a coin's own interval may have no stable modal and the multiple-of-modal statistic may fail its precondition on every day, proven included. A lost chunk still shows as a stretch in which **no** coin has a row; a quiet market thins each coin, not the whole fleet at once. ~~Day statistics `fleet_max_gap_s`, `fleet_gaps_gt60s`, `fleet_silent_s_gt60s` join the band.~~ (§2.7)
- **The July/August prediction, registered before any warm object is opened.** Snapshot rows per day: May 291.6k, Jun 331.9k, Jul 216.1k, Aug 231.8k, Sep 386.6k, Oct 329.0k; scans rose month on month. Discriminators: (a) **activity** — fewer rows per coin, intervals longer and spread wider, no excess fleet silence; (b) **universe** — fewer symbols per day at an unchanged per-coin rate; (c) **loss** — excess fleet silence or excess multiples at an unchanged modal. **Expected: (a)**, because the snapshot stream is update-driven and the throttle constant did not change in git over the summer. Caveats: symbols per day is not in the manifest; a database-side change to the throttle or the universe would not show in git and is read only after the database window (not before 21:30Z today).
- **Object-edge truncation is already ruled out:** snapshot heads ≤ 0.2 s and tails ≤ 1.4 s across all 35 objects, scan tails ≤ 43.9 s across all 154 (Langston's measurement in the ruling, manifest `min_ts`/`max_ts` against the partition edges). The L1 head and tail legs therefore reach only truncation inside a day.
- **Nits folded:** both new scripts use the interpolated quantile (the macro-retest estimator); the filter docstring no longer claims nothing is held in memory (it keeps one 8-byte timestamp per snapshot or scan row and one small cell per bar hour).

### 2.7 Langston's PROCEED on §2.6 and its folds (2026-12-26, Discord 1586460996313284771, graded at c3172dff2)
He re-derived all four selftests, both mutants (union dropped: 35/36, the call-1 check only; overlap ignored + zero counter forced: 34/36, F1 and F2 only — §2.6's "33/35" was the count at 6ef1b1bb6), every §2.6 table figure and the family numbers. Folded:
- **Fleet silence is a SECONDARY statistic, not the primary.** It measured gaps between rows only, so a whole fleet truncated at either end of the day read clean (his three-case table). Now: `fleet_max_gap_s`, `fleet_head_gap_s`, `fleet_tail_gap_s`; `fleet_gaps_gt60s` and `fleet_silent_s_gt60s` dropped (a threshold is inert under a max-over-proven band, and they were extra tests on one phenomenon: 40 tests would put the family at 0.058). It is blind to row-at-a-time loss (the per-coin 2× bin's job), so if the per-coin modal precondition fails on snapshots, §2.4's degraded-day rule stands: L1 is declared blind on that store and L2 carries it. Selftest adds his whole-fleet head-truncation case (69,120 s) and the 10,000 s fixture now asserts its tail edge.
- **Finding 1:** `coverage()` `max_gap_s` is now the day's largest gap, not the largest over 90 s (it matches the warm filter's twin).
- **Finding 2:** `load_hour_range` merges an hour split across two bar objects (min of mins, max of maxes) instead of refusing; selftest added. `load_bars` already refuses a restated bar with a different close.
- **Finding 3:** `missing_minutes` is undefined on the macro store's first and last covered day (05-04, 10-31), which are partial by construction.
- **Dry run re-run after the folds** (same command): the table in §2.6 is unchanged except missing minutes (May p 0.00009, band from 60 proven days) and the full-month family figure (0.090); in-window family 0.0414. Full calendar May still flags six of seven statistics (missing minutes on 26 defined days).
- Selftests: warm-filter 4/4, quotes-extract 31/31, macro-retest 36/36, loss-band 4/4.
