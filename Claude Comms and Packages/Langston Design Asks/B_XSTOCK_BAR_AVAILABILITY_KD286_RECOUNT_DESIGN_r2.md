# B-XSTOCK-BAR-AVAILABILITY — KD-286 standing recount check — DESIGN r2 (CC-B; ANALYST reviewed r1, now for Langston)

r1 is `d47563a30`. **r2 folds ANALYST's review (12:31Z, six changes and three answers) and ANALYST's ABT read (12:40Z).** The before-fix code that runs today is on the scratch branch at `943120a41`. Kyle decision KD-286 (relayed by PM): owner CC-B, reviewer ANALYST, run report-only before the #707 fix. Langston's conditions (`1587076697902026874`) and PM's order (`1587076909437554743`) still stand.

## What changed from r1

| # | r1 | r2 | source |
|---|---|---|---|
| 1 | no head class | **head** class added | ANALYST 1 |
| 2 | "revised", presumed innocent | **unexplained**, sampled like cut | ANALYST 2 |
| 3 | control only on Dec 28 | **known-good arm on every run** | ANALYST 3 |
| 4 | crypto used the xStock classes | crypto gets **match / disagree / no-source** | ANALYST 4 |
| 5 | crypto label decided at 1e-9 on volume | label decided on **high and low only**; volume reported at 8 decimals | ANALYST 5 |
| 6 | reach stated for 1m only | crypto reach **720 candles (~30 days at 60m)**; after-fix grading **split into rewritten and legacy buckets** | ANALYST 6 |
| 7 | one graded population | graded set **split at the last prewarm** | ANALYST ABT read |

## 1. The object, per asset class (two different objects)

| asset class | what the engine reads | what the check compares it with | what a mismatch means |
|---|---|---|---|
| xStock 15m and 60m | the stored snapshot bars, built by OUR aggregator from `xstock_spot_ohlc_1m` | our whole recount of the same buckets from the 1m record, newest version per minute | a fault in our aggregation or store (the #707 class) |
| crypto 60m | Kraken's ready-made REST candles, held only in an in-memory cache (`server/services/ohlc-cache.ts:6-7`, `:94`, `:106`); no stored copy | our recount from `crypto_spot_ohlc_1m` | the venue disagreeing with our record. It cannot detect a #707-type fault, because no crypto path aggregates our 1m record. |

The engine's crypto candles are never stored, so the check re-fetches the same endpoint at check time: a fresh copy of what the engine was served, labelled as such. The re-fetch reaches at most 720 candles (about 30 days at 60m).

## 2. Crypto label rule — pinned by measurement on day one

- Our 1m rows carry the venue's own `interval_begin` (`crypto-spot-archiver.ts:240`), so they are open-time labelled. Kraken's REST candle carries `candle[0]` (`kraken.ts` `getOHLCData`). Nothing in our code states which end of the hour that is.
- **The rule:** on the first run, each compared hour is aggregated under both alignments, `[T, T+60m)` and `(T−60m, T]`. **The label is decided on high and low only**, which compare exactly: our websocket and the REST endpoint are different feeds, and a volume tolerance could sink the correct alignment and force a refusal. Adopt the alignment whose high-and-low match share is at least 0.95 while the other's is at most 0.5; otherwise refuse and report both shares. Volume agreement is reported separately at Kraken's published 8 decimals. The forming candle is never graded. The adopted rule and both shares go into the first report and the System Manual at the check's close.

## 3. The classes

**xStock**, per stored bar: `tail_j` / `head_j` = the largest j for which the bucket's last / first j minutes reproduce the stored volume, high and low (1e-9 relative).

| class | test | meaning |
|---|---|---|
| match | all the bucket's minutes reproduce it | sound |
| cut | 0 < tail_j < minutes | the #707 thinning signature |
| head | 0 < head_j < minutes | written mid-bucket and never rewritten; also a fault |
| unexplained | nothing reproduces it | late minutes, vendor revision, or anything else; **not presumed innocent**, sampled like cut |
| no-source | the 1m record holds no minute for the bucket | — |

Limit, stated: a cut or head whose lost minutes had zero volume and stayed inside the kept range reproduces the stored bar exactly and classes as match. It changed nothing the engine reads, so it is harmless, but it is not counted.

**Crypto:** match / disagree / no-source, never cut. §1 says a crypto mismatch cannot be a #707 fault, and a `cut` label would read as one.

Only buckets that closed at least 20 minutes before the run are graded. `source_bar_count` is never read: the legacy overlay writes a literal 0 on insert. Certified and uncertified bars are counted separately.

## 4. Every run checks itself: the known-good arm

Bars starting at or after bucketOf(first stored read) − 22 buckets were still whole in the store when read, because the write-back rewrites the newest 24 buckets each cycle and only the oldest of them is cut. They are summarised apart and must class match: no cut, no head, match share at least 0.95. If not, the run reports **the check as broken**, not the store.

## 5. Where cuts can be: the split at the last prewarm

ANALYST's ABT read (136 bars, all uncertified): 6/6 match under 6 h; 8 match and 2 exact tail cuts at 6–24 h; 120/120 match at 3–7 days. The weekend-restart prewarm at 01:05:05Z rebuilt 14 days whole (`[PREWARM_RESTART] OK upserts=138339`; `session-lifecycle-controller.ts` RESTART, lookbackDays 14). So **the cut resets at each prewarm and builds back up through the session.**

The first write-back after a prewarm at P rewrites from bucketOf(P) − 23 buckets. Every run therefore grades buckets at or after that boundary apart from older ones, so the clean history from before the prewarm never dilutes the cut rate. Every report states when the last prewarm ran.

## 6. Reach, and the after-fix populations

- **xStock:** bounded by the hot 1m record, 365 days today and 30 days after Infra's row 6 flip. Infra holds that flip until the Dec 29 03:20–08:00Z read is done and PM gives a slot (`1587077683223724064`). The #707 rebuild reads 14 days (`session-lifecycle-controller.ts:382`, `:436`).
- **Crypto:** 720 candles, about 30 days at 60m.
- **After the fix, cut goes to zero only on buckets rewritten after the fix or rebuilt by it.** Legacy buckets that were never rebuilt stay cut. Check A therefore grades the two populations apart: rewritten or rebuilt since the fix, and legacy.

## 7. The positive control — taken before the fix

PM-cleared read after 15:30Z today, with the harness at `943120a41`, under the pool rule. It records:
- the hit count per class: bars, symbols and certified share;
- the symbols and bars compared;
- deterministic samples of up to 50 cut, head and unexplained bars, with stored and recounted values;
- the known-good arm;
- the split at the 01:05:05Z prewarm.

This record is the check's control.

## 8. Settled by ANALYST's answers to r1 §7

1. The 0.95 / 0.5 label thresholds stand, on high and low (§2).
2. Crypto re-fetches at check time, labelled, with the 720-candle reach.
3. Cadence, when built: daily, outside 02:00–03:15Z, 08:00–10:30Z and 14:30–21:00Z.

## 9. What waits (no runtime effect today)

- The standing cadence and its scheduler.
- The alert row and its key: **one per asset class and interval, never per symbol-bar.** About 468 xStock symbols on a per-bar key would flood the queue, and acking one key would silence every symbol.
- The exact-path arm, which has no live caller until P8.
