# B-XSTOCK-BAR-AVAILABILITY — KD-286 standing recount check — DESIGN r4 (CC-B; Langston r3 review folded)

r3 is `b917327ab`. **r4 folds Langston's r3 review (`1587140913673785404`, CHANGES NEEDED, three items plus three non-blocking, inside #707, no new slot).** The harness is on the scratch branch `migration/cc-b-707-floor` at **`f5dc8727e`** (tests 42/42, tsc baseline 301/301). The r3 text follows, amended in place.

## What changed from r3 (Langston 1587140913673785404)

| # | r3 | r4 | where |
|---|---|---|---|
| BLOCK-1 | header named harness `675c57c23`, §7 named `943120a41` | **one sha per run.** The Dec 28 15:33Z read ran at **`cdc42eacd`**, which contains `675c57c23` (`git merge-base --is-ancestor` true), so it exercises L2 and L5 and r3 ruling items 1-3: an **r3** control. `943120a41` was the r2 before-fix code and is superseded (closeMismatch and tail_open: 0 lines there; 4 at `675c57c23`, 7 at `cdc42eacd`). The Dec 29 read runs at `f5dc8727e` or later and names its sha. | §7 |
| BLOCK-2 | one oldest bucket_ts per interval, labelled as a caveat | **per (symbol, interval), computed and excluded.** One extra read per chunk gives each symbol its oldest 15m bucket written inside the prewarm capture window and its first captured_at (`prewarmSql`). A symbol whose oldest bucket sits at or before bucketOf(captured_at − 14 days) is on its scan edge (`prewarmEdgeMs`); that one bar is excluded from every graded tally and reported apart (`prewarmEdge`: symbols written, on the edge, excluded in range, by class). Langston's measure of the Dec 28 prewarm (not re-read by me): **15m** 464 symbols, 0 at the 240 cap, **6 on the edge**; **60m** 414 of 471 at the 60 cap, **0 on the edge**. So the expected artifact is 6 bars at 15m and 0 at 60m. The capture window is a required input (`--prewarm-captured-from/-to`), measured by hand from the captured_at cluster around the prewarm log line. | §5 |
| CHANGES-3 | "write-back passes are not visible to a database read" | **false, corrected.** The upsert sets captured_at = NOW() (`xstock-snapshot-upsert.ts:69`), so each pass is a (symbol, minute) cluster. The same per-chunk read counts the clusters after the capture window and the symbols touched (`writeBack`). What is not recoverable is how many times one bucket was rewritten (last write wins). Langston's measure since 01:06Z Dec 28: 15m 11,059 clusters over 474 symbols; 60m 67 clusters over 55 symbols. Every report carries the touched-symbol count; at 60m only 55 of 471 symbols had post-prewarm exposure, so a fleet-wide 60m cut rate would be a mixture. | §5, §7 |
| (a) | §2/§8.1 adopt on high and low; §2a/L4 label on all four | **stated.** The 0.95 / 0.5 thresholds apply to the **high-and-low** match share only. Open and close are reported per alignment beside it. They are left out of adoption because adoption asks one question — which hour the candle covers — and an open or close convention difference between the REST candle and our 1m record (not established either way) would sink the correct alignment into a refusal. The label then uses all four, so such a difference shows as `disagree`, never hidden. | §2 |
| (b) | L2 read as sharpening head | **corrected.** head_open is the bucket's first-minute open for every head_j by construction, so the open term strengthens the tail test only. | §3 |
| (c) | §4's arm pooled certified rows; §1 says 15m and 60m | **arm scoped to uncertified bars** (`aggregate_revision_id IS NULL`); certified bars in its span are counted (`certifiedLeftOut`), never graded there. Latent today (0 certified rows in both tables, Langston), live at P8. **60m is deferred**: the harness grades 15m only (`BUCKET_MS = 900_000`); 60m is built with check A or named again before then. | §1, §4 |

---

*(r3 header, kept:)*

r2 is `4a93a525b`. **r3 folds Langston's r2 review (`1587103154460430581`, CHANGES NEEDED, four items, inside #707, no new slot)** — see "What changed from r2" below; the harness that runs it is on the scratch branch `migration/cc-b-707-floor` at `675c57c23` (code at `f54d87e1a`). The r2 text follows, amended in place.

## What changed from r2 (Langston 1587103154460430581)

| # | r2 | r3 | where |
|---|---|---|---|
| L1 | "the prewarm rebuilt 14 days whole" | **false, corrected.** The prewarm writes the newest **240** 15m buckets (**60** at 60m) out of a **14-day scan** (`scripts/b-new-34b-prewarm-snapshot.ts:11-12`, `maxBars: policy.liveCapRows` `:99`, `LIMIT $3` `:168`; scan `interval_begin > NOW() - N days` `:141`, re-read at the ref). Its scan edge is unfloored like #707's, so its oldest bucket is a tail cut **when the 14-day scan holds 240 non-empty buckets or fewer** (a sparse name); on a dense name the 240th bucket sits far inside the scan and is whole. Every report states the rebuilt boundary as the **oldest bucket_ts the prewarm wrote, per interval**, and labels that edge bucket. | §5, §6 |
| L2 | volume, high, low recounted | **open recounted too** (it is stored, `SYSTEM_MANUAL:13089`); **close carried as the control** — close disagreement with the whole bar is counted per class (`closeMismatch`). A cut bar keeps the bucket's last minute, so on **match and cut** a close disagreement is an instrument fault (a misclassified bar); a **head** bar keeps the first minutes, so its close is expected to differ and its count is reported, not graded | §3 |
| L3 | the §7 control sits on a store the 01:05Z prewarm had just rebuilt | **last-prewarm time and hours since it are first-class fields** of every report (`lastPrewarmMs`, `hoursSincePrewarm`). Write-back passes since the prewarm are **not visible to a database read** and are not counted (stated, not estimated). **(r4: false — passes are visible as captured_at clusters; see CHANGES-3.)** Today's run is reported as a control **only against its actual power**: a zero cut count on a sample of that size discharges nothing beyond it, and ANALYST's 2 cut in 136 is called a sample, never "the known-bad population". The full control is the Dec 29 read after Monday's US session, which grades by `captured_at`, the prewarm log and the restart list rather than a fixed 01:05Z (ANALYST 14:08Z). | §7 |
| L4 | the crypto arm had no stated test | **§2a below:** the deciding fields, what "disagree" means on volume, the refusal's successor, KD-286's 72/72 read named, the path corrected | §2a |
| L5 (non-blocking) | the known-good arm had no liveness precondition | the arm is **`NOT LIVE`** unless at least one bar in it was written (`captured_at`) at or after its start; a NOT LIVE arm voids the self-check, it never passes it | §4 |

## 2a. The crypto arm's test (Langston r2 item 4)

- **The object path:** the crypto 1m record is written by `server/services/passive-archive/crypto-spot-archiver.ts` (`parseOhlcBar`, the venue's own `interval_begin`), not the path r2 gave.
- **Deciding fields:** a compared hour is **match** when high and low agree exactly and open and close agree exactly (all venue prices at Kraken's published precision); **disagree** when any of those four differs. **Volume never decides a label:** our websocket and the REST endpoint are different feeds, so volume is reported beside the label as the absolute and relative difference at 8 decimals, and summarised as a distribution (median, p90, max). A volume difference alone is not "disagree"; it is reported as `volume-diff` inside match.
- **The alignment refusal has a successor:** if neither alignment reaches the §2 thresholds, the check **refuses to label crypto** (no match/disagree counts are published), raises the one crypto alert key with both shares, and the crypto arm stays refused on every later run until a reviewed amendment states the alignment. The xStock arm is unaffected, because it does not depend on the crypto label.
- **Prior evidence, named:** KD-286's own row records a crypto read the same hour — *"72 of 72 hourly bars (BTC, ETH, SOL) match our 1-minute record"* (`1-system-manual/pm/DECISIONS.md`, the KD-286 row). **Its alignment is not recorded in that row**, so it is a lead for §2, not the adoption: the first run still measures both alignments and adopts by the thresholds. **(r4, (a): adoption is on the high-and-low share only; the label is on all four — see the r4 table.)** If its author states the alignment used, the report quotes it beside the measured shares.

r1 is `d47563a30`. **r2 folds ANALYST's review (12:31Z, six changes and three answers) and ANALYST's ABT read (12:40Z).** The before-fix code that runs today is on the scratch branch at `943120a41`. **(r4: superseded; the Dec 28 read ran at `cdc42eacd`, BLOCK-1.)** Kyle decision KD-286 (relayed by PM): owner CC-B, reviewer ANALYST, run report-only before the #707 fix. Langston's conditions (`1587076697902026874`) and PM's order (`1587076909437554743`) still stand.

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

**r4 (c): the xStock 60m row is deferred.** The harness grades 15m only; 60m is built with check A or named again before then.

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

**r3 (L2):** the tail/head match tests open as well as volume, high and low; close is never a match criterion — it is the control (`closeMismatch`). **r4 (b):** head_open is the first minute's open for every head_j, so the open term strengthens the tail test only; it does not sharpen head.

Only buckets that closed at least 20 minutes before the run are graded. Class counts are also reported by bar age at the read (bands 0-1, 1-2, 2-6, 6-24, 24-72, 72+ h), so the 20-minute arrival lag is measured rather than asserted. `source_bar_count` is never read: the legacy overlay writes a literal 0 on insert. Certified and uncertified bars are counted separately.

## 4. Every run checks itself: the known-good arm

Bars starting at or after bucketOf(first stored read) − 22 buckets were still whole in the store when read, because the write-back rewrites the newest 24 buckets each cycle and only the oldest of them is cut. They are summarised apart and must class match: no cut, no head, match share at least 0.95. If not, the run reports **the check as broken**, not the store. **r3 (L5):** the arm is `NOT LIVE` unless a bar inside it was written at or after its start; a NOT LIVE arm voids the self-check rather than passing it. **r4 (c):** the arm grades uncertified bars only; certified bars in its span are counted apart.

## 5. Where cuts can be: the split at the last prewarm

ANALYST's ABT read (136 bars, all uncertified): 6/6 match under 6 h; 8 match and 2 exact tail cuts at 6–24 h; 120/120 match at 3–7 days. ~~The weekend-restart prewarm at 01:05:05Z rebuilt 14 days whole~~ **(r3, L1: false.)** The 01:05:05Z prewarm (`[PREWARM_RESTART] OK upserts=138339`) rewrote the newest 240 15m and 60 60m buckets per symbol out of a 14-day scan; its own oldest bucket is a tail cut on a name with 240 or fewer non-empty buckets in that scan. So **the cut resets at each prewarm inside the buckets it wrote, and builds back up through the session.** ~~Each report gives the oldest bucket_ts the prewarm wrote, per interval, and labels it.~~ **(r4, BLOCK-2:** the edge is per symbol, computed from that symbol's captured_at, and the edge bar is excluded from grading and reported apart; see the r4 table.)

The first write-back after a prewarm at P rewrites from bucketOf(P) − 23 buckets. Every run therefore grades buckets at or after that boundary apart from older ones, so the clean history from before the prewarm never dilutes the cut rate. Every report states when the last prewarm ran.

## 6. Reach, and the after-fix populations

- **xStock:** bounded by the hot 1m record, 365 days today and 30 days after Infra's row 6 flip. Infra holds that flip until the Dec 29 03:20–08:00Z read is done and PM gives a slot (`1587077683223724064`). The #707 rebuild reads 14 days (`session-lifecycle-controller.ts:382`, `:436`).
- **Crypto:** 720 candles, about 30 days at 60m.
- **After the fix, cut goes to zero only on buckets rewritten after the fix or rebuilt by it.** Legacy buckets that were never rebuilt stay cut. Check A therefore grades the two populations apart: rewritten or rebuilt since the fix, and legacy.

## 7. The positive control — taken before the fix

PM-cleared read after 15:30Z today, under the pool rule. **(r4, BLOCK-1: it ran 15:33Z at `cdc42eacd`, an r3 control; r3 said `943120a41`, which was wrong.)** It records:
- the hit count per class: bars, symbols and certified share;
- the symbols and bars compared;
- deterministic samples of up to 50 cut, head and unexplained bars, with stored and recounted values;
- the known-good arm;
- the split at the 01:05:05Z prewarm.

This record is the check's control **only against its actual power (r3, L3)**: it carries the last prewarm time and hours since it, and a zero count discharges nothing beyond the sample it read. **r4 (CHANGES-3):** write-back passes are counted as captured_at clusters with the symbols touched; only the per-bucket rewrite count is unrecoverable. The Dec 29 read after Monday's US session is the full control.

## 8. Settled by ANALYST's answers to r1 §7

1. The 0.95 / 0.5 label thresholds stand, on high and low (§2).
2. Crypto re-fetches at check time, labelled, with the 720-candle reach.
3. Cadence, when built: daily, outside 02:00–03:15Z, 08:00–10:30Z and 14:30–21:00Z.

## 9. What waits (no runtime effect today)

- The standing cadence and its scheduler.
- The alert row and its key: **one per asset class and interval, never per symbol-bar.** About 468 xStock symbols on a per-bar key would flood the queue, and acking one key would silence every symbol.
- The exact-path arm, which has no live caller until P8.
