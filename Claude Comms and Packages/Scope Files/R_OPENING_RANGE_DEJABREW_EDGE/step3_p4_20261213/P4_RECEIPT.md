# R-OPENING-RANGE-DEJABREW-EDGE — P4 RECEIPT (rung-2 quote coverage of the 989 discovery longs)

Row 19c, Step 3, phase P4. Freeze 19c-FREEZE-1 + AMD-1 (pre-audit §F). Owner Infra Claude. Written 2026-12-13.
Langston's P4 fold (`1581735806610047047`): every key dispositioned, covered count from quotes, uncovered by cause.

## 1. Result

**978 of 989 discovery longs have a rung-2 fill quote** (first quote with bid>0 and ask>0 whose content time is in
[decision instant, decision instant + 10 s]). 11 are uncovered and stay uncovered under the frozen rule.

| group | trades | covered | uncovered | class-offset arm (sensitivity only, never pooled) |
|---|---|---|---|---|
| xStock spot | 444 | 443 | 1 | — |
| xStock perp | 371 | 368 | 3 | 369 / 371 at the class −10 s offset |
| crypto spot | 128 | 124 | 4 | — |
| crypto perp | 46 | 43 | 3 | — |
| **total** | **989** | **978** | **11** | |

Object: `p4_cover989.csv` (one row per trade), produced by `p4_cover.py` over the archive extract plus the hot
extract (`hot_quotes.csv.gz`, committed at `366757968`). Staging copy sha256
`274cd82b2fe24c98d5b9d330e90a89eb683d8b1f4e69af202a2cba8dcaf64fa9` (bytes as written on staging; the git blob is
normalized for line endings and will hash differently).
Population: the 989 = trades.csv side=1, excluding bar basis `unverified-legacy` / `gate-deployed-unrecorded` and
2026-12-03 (the p4_cover filter). 867 trades read warm-archive quote objects, 122 read hot (Supabase) quotes.

## 2. The 11 uncovered, each with its cause

Gap = seconds from decision instant to the first two-sided quote. Rule: >10 s or no quote ⇒ uncovered.

| group | symbol | date | gap s | quote object | object completeness | cause |
|---|---|---|---|---|---|---|
| xStock spot | GOOGL/USD | 05-13 | 10.012 | day 2026-05-13 | unverified-legacy | just past the 10 s edge |
| xStock perp | PF_AAPLXUSD | 04-30 | — | 2026-04 month | unverified-legacy | span-outside: object holds only 22:39:56.748→23:59:59.932Z, decision 14:11Z (re-run below) |
| xStock perp | PF_AAPLXUSD | 07-15 | 240.095 | 2026-07 month | unverified-legacy | 4-minute hole (class arm 200.095, still out) |
| xStock perp | PF_SPYXUSD | 05-19 | 12.246 | day 2026-05-19 | unverified-legacy | per-symbol offset −30 s; class arm −10 s covers (0.247) |
| crypto spot | BTC/USD | 05-12 | 23.500 | 2026-05 month | unverified-legacy | hole |
| crypto spot | BTC/USD | 05-14 | 12.953 | 2026-05 month | unverified-legacy | hole |
| crypto spot | ETH/USD | 06-26 | 20.086 | 2026-06 month | unverified-legacy | hole |
| crypto spot | ETH/USD | 08-18 | 14.310 | 2026-08 month | unverified-legacy | hole |
| crypto perp | PF_ETHUSD | 12-02 | 10.914 | hot | live table | feed cadence ~10.1–10.2 s |
| crypto perp | PF_XBTUSD | 10-26 | 10.367 | day 2026-10-26 | source-count-matched | feed cadence |
| crypto perp | PF_XBTUSD | 12-02 | 10.549 | hot | live table | feed cadence |

**Eight of the 11 sit in `unverified-legacy` objects (#1195: rows may be missing inside them).** For those, "no quote
within 10 s" cannot be told apart from "a quote existed and the archive lost it". They are reported as uncovered,
never as a feed gap.

## 3. What the coverage rests on — and the caveat it carries

Quote objects by completeness basis, per trade:

| group | source-count-matched | unverified-legacy | gate-deployed-unrecorded | hot | none |
|---|---|---|---|---|---|
| xStock spot | 128 | 273 | 5 | 38 | 0 |
| xStock perp | 111 | 195 | 0 | 64 | 1 |
| crypto spot | 42 | 72 | 0 | 14 | 0 |
| crypto perp | 40 | 0 | 0 | 6 | 0 |

**540 of 989 trades (54.6%) take their fill quote from an `unverified-legacy` object.** A quote that is present is a
real quote, so coverage there is real. But "first quote in the window" is only the first quote *the archive kept*: if an
earlier one was lost, the true fill was that one. On those trades the gap is an upper bound and the fill price is the
first *observed* two-sided quote. This is stated for the P6–P8 rung-2 read-out; no rule changes.

Gap distribution, seconds, linear-interpolated percentiles over every trade with a quote (uncovered included; the one
no-quote trade excluded), then covered only:

| group | n | p50 | p90 | p99 | max | covered n | p50 | p90 | p99 | max |
|---|---|---|---|---|---|---|---|---|---|---|
| crypto spot | 128 | 2.28 | 6.01 | 18.53 | 23.50 | 124 | 2.16 | 5.03 | 7.61 | 9.10 |
| crypto perp | 46 | 4.25 | 9.29 | 10.75 | 10.91 | 43 | 4.10 | 8.94 | 9.52 | 9.67 |
| xStock spot | 444 | 1.30 | 3.65 | 4.02 | 10.01 | 443 | 1.29 | 3.63 | 4.00 | 5.47 |
| xStock perp | 370 | 1.55 | 3.79 | 6.77 | 240.10 | 368 | 1.54 | 3.78 | 5.24 | 7.71 |

(Recomputed from `p4_cover989.csv` for this receipt; figures quoted in chat earlier used a different percentile method
and differ in the second decimal.)
**Observation for Langston, rule unchanged:** crypto perp quotes arrive every ~10.1–10.2 s, so a 10 s window is
right at the feed cadence and 3 of 46 fall just outside it.

## 4. Archive extraction — 213 objects, every one checksum-proven

- `p4_objects.csv`: 213 objects (xStock spot 124, xStock perp 41, crypto perp 27, crypto spot 21); checksum_ok = yes on
  all 213; manifest_rows = lines_read on all 213. Completeness basis: source-count-matched 83, unverified-legacy 129,
  gate-deployed-unrecorded 1.
- `p4_posthoc4.csv`: 212 OK + 1 INSTRUMENT-FAILED (`xstock_perp_ticker_snap,2026-04`: kept 0, lines_read = manifest
  36,203). Re-run alone (`p4_rerun_apr_rehydrate.log`, `_kept.txt`, `_s.csv`, `_q.csv`): rehydrate rc 0, checksum OK,
  seen 21,650, kept 0, window_rows 0 for all six xStock perp symbols. True status **NO-WINDOW-ROWS, cause
  span-outside**: the object spans 2026-04-30T22:39:56.748Z → 23:59:59.932Z only, after the 14:11Z decision. It is the
  one trade with no quote at all (row 2 of §2).
- `p4_job.log` (1,938 lines; END 2026-12-13T18:46:27Z), `p4_symstats.csv` (per object × symbol row counts).
- Full extract on staging: `/home/deploy/ic19c_p4/quotes.csv`, 431,517,061 B, sha256
  `2a290dca635f523e735f213e6f8b77453f27d0133cff8e38c15cebb2749bdbde`, 2,918,889 data rows. Removed at P4 close (below).

## 5. The window cut, and proof it loses nothing

The full extract is too large to keep. `p4_window.py` (sha256 `84ac5bbd…185b189f`) keeps a quote row only if its
(table, symbol, date) belongs to a discovery long and its **captured** time lies in [signal − 2 min, signal + 100 min].
Why +100: expiry is the close of bar open+89 = content ≤ signal + 75 min, and xStock spot captured = content + 900 s,
so exits need captured up to ≈ +90 min. (An earlier +80 cut was rejected for exactly that reason even though it also
reproduced the entry coverage.)

> ⚠️ **CORRECTION (appended 2026-12-13, after P5 measured the availability lag).** "+100 covers every exit" holds
> for the **label-time** variant only. In the **availability** variant (xStock spot) a stop or target seen on bar L
> is decided at label L + the first-visible lag of L+1 (max 1,024 s on Dec 7–11), so its fill quote is captured up
> to label + 1,024 + 900 + 10 s. For an exit on the last bar (open+89) that is open + 121.2 min, past this window's
> end (signal + 100 min) whenever the signal came **< 21.2 min after the open**: 235 of the 444 xStock spot longs
> (k = 15…21 min). A clock expiry (content open+90 min) is decided by the clock, needs no lag, and is covered for
> all 444. Entry coverage (this receipt's result) is unaffected. **Disposition: folded into P6** — before any
> availability-variant exit is priced, re-extract those 235 keys' quotes over [signal + 100 min, open + 125 min]
> (archive per `p4_job.sh`, hot per `hot_quotes`) and refuse, never mid-fill, any exit still outside.
> `step3_p5_20261213/P5_NOTES.md` §1 holds the count.
>
> ⚠️ **SECOND CORRECTION (appended 2026-12-13, P6 design).** "+100 covers every exit" and "a clock expiry … is covered
> for all 444" are also false on **EST dates for every group**: this window, and `hot_quotes_split.sql`, both stop at
> **16:00Z captured**, which from 2026-11-02 (open 14:30Z) is open + 90 min, before any expiry fill. 168 of the 989
> longs are on EST dates. Entry coverage as graded here (label-time decision instants) is unaffected: the latest entry
> quote is captured by open + 75.2 min. An availability-variant xStock spot entry reaches open + 91.2 min captured on
> the latest signals (label open+59 + 1,022.9 s + 900 s + 10 s), past 16:00Z on EST dates; P6's EST windows start at
> 16:00Z and include it. **Disposition: folded into P6**, which now re-extracts 397 keys over all four groups (`step3_p6_20261213/P6_NOTES.md`).

- rows_in 2,918,889 → rows_kept **1,988,383**, keys 989.
- **Proof:** `p4_cover.py` on (window file + hot_quotes) reproduces `p4_cover989.csv` **byte-identical** (`cmp`,
  staging, 2026-12-13). Checked at [−60,+120], [−2,+80] and [−2,+100]; all identical.
- **Where it lives:** `/home/deploy/ic19c_keep/quotes_window.csv.gz` on staging, 24,639,218 B, sha256
  `0fd4318b39e1ee31ded8eeae933889f3d5e73782b2da1cf30b9ab98d9f4f6e2f` (deploy-owned, readable by reviewers as deploy;
  alongside `cover989.csv`). **Not committed:** 24.6 MB is 8× the largest evidence file in this folder and
  STORAGE_POLICY has no rule for large evidence files, so I did not put it in git unilaterally. Rebuild: re-extract per
  `p4_job.sh` + `p4_need.csv`, then `python3 p4_window.py trades.csv quotes.csv quotes_window.csv.gz`, then check its
  sha. Removed at row 19c close.

## 6. Cleanup at P4 close

`/home/deploy/ic19c_p4/`, `/root/ic_p4*`, `/home/deploy/ic19c_r5` removed after this receipt is pushed.
`/home/deploy/ic19c_keep/` stays to row 19c close.

## 7. What P4 does not establish

- Fill *prices* and P/L — P6–P8.
- Whether an unverified-legacy object lost the true first quote (§3) — not knowable from the archive.
- Availability (when the reader could see a bar) — P5 / AMD-4, `step3_p5_20261213/`.
