# B-XSTOCK-BAR-AVAILABILITY #707 — window-floor fix — CHANGE LIST (draft for ANALYST, then Langston)

Batch owner: ANALYST (CC-C). Fix written by NEW (CC-B) on PM's assignment 2026-12-28T10:08Z ("NEW writes the fix inside #707, offline ... ANALYST stays the batch owner and checks it before Langston"). MASTER_PLAN item 5h carries the four conditions.

Scratch branch: `migration/cc-b-707-floor` (own CI group). Nothing reaches the review branch until ANALYST has read it.

## Commits (separable, on top of `68c429975`)

| commit | content | expected CI |
|---|---|---|
| `fdd9455cb` | test only: `server/tests/integration/b-xstock-bar-window-floor.test.ts`; `aggregateLegacySymbol` exported (no new caller) | Test Suite RED on the five DB cases |
| `281055e04` | the fix, three SQL sites | 4/4 green (at `ffb166372`) |
| `ffb166372` | registers the new test with the helper-retire checker (`surface-baseline.json`, `typed-exclusions.json`) | 4/4 green |

**The red control, corrected.** Run `52275440533` at `fdd9455cb` went red at the helper-retire checker step, before vitest ran, so it never reached the five cases: the new test opens a pg Client and was not registered. `ffb166372` registers it. The red control is re-run on its own branch, `migration/cc-b-707-floor-red` = `fdd9455cb` + the registration (`de6e5e5df`), so it fails only if the five cases fail. Run ids are added here when they finish.

## The defect (one paragraph)

All three aggregators started their window at `cutoff - lookback`, which falls mid-bucket. So the oldest bucket was aggregated from only the minutes after the cutoff. The serving cache's narrow overlay (6 h for 15m, 24 h for 60m) merged live over the snapshot (live wins, `xstock-ohlc-cache.ts` mergeBars) and wrote the newest 24 buckets back. A bucket's last write happens when it is the oldest in that window, so the stored value was partial. The predicate is Langston's amendment 1: the overlay returns at most 24 buckets on that pass. A missing middle bucket exposes it the same way an empty forming bucket does, and with xStock minutes arriving about 15 min late it holds on almost every pass. Only uncertified rows can be thinned (`WHERE cur.aggregate_revision_id IS NULL` on the legacy upsert).

## The fix

Each window now starts at `floor((cutoff - lookback) / bucketSeconds) * bucketSeconds`, with `>=`, so every bucket the window touches is aggregated whole. The window grows by less than one bucket. Upper bounds are unchanged (the forming bar is still emitted, as before).

| site | path | intervals |
|---|---|---|
| serving aggregator (narrow overlay) | `server/asset_classes/xstock_spot/ohlc-aggregator.ts` | 15m (900 s), 60m (3600 s) |
| exact-path aggregator + availability prewarm | `server/asset_classes/xstock_spot/availability-aggregator.ts` | both |
| legacy weekend prewarm | `scripts/b-new-34b-prewarm-snapshot.ts` | both |

Census: every `floor(extract(epoch ...))` bucketing site in `server/` and `scripts/` at `68c429975`. The other `date_trunc` hits are analysis scripts. `aggregateXstockOHLCSingle` delegates to the batched form.

## The newest bucket (Langston 10:47Z, item 2)

**Which aggregator feeds the write-back:** the legacy `aggregateXstockOHLC` overlay (`xstock-ohlc-cache.ts:353`), merged over the snapshot with live winning (`mergeBars`, `:745-759`), then the newest 24 of the merged series are written (`writeBackSnapshot`, tail at `:801`). **It does not exclude the forming bucket:** the aggregator emits it by design ("no end-of-bucket gating, so the currently-forming bucket is included", `ohlc-aggregator.ts` R2#2 comment). The 60m path is the same shape (`:311`, `:328`). The prewarm has no forming-bar exclusion either (`b-new-34b-prewarm-snapshot.ts`, `ORDER BY bucket_ts DESC LIMIT $3`).

**Why the floor still closes the lasting defect:** what persists in a stored row is its LAST write. The newest bucket is rewritten on every pass (5-minute cache life) for as long as it stays in the newest 24, which is about 6 h after it closes. xStock minutes land about 15 minutes after their label, so a pass more than about 15 minutes after the close writes it whole, and later passes keep it whole. The oldest-end cut was lasting because a bucket's last write happened at exactly the moment it was cut. After the floor, every bucket's last write in normal running is whole.

**What remains, all transient or healed:**
- At any moment the newest stored row per symbol may be partial. That is existing behaviour, unchanged by this fix. Check A and check B therefore exclude each symbol's newest stored bucket, plus any bucket that closed under 30 minutes before the read, not only the bucket containing now.
- A bucket whose last pass ran before all its minutes landed: the last pass before a symbol leaves the scan set, or before a stop. At Friday close the SHUTDOWN prewarm can write the final bucket before its last minutes land. The Sunday RESTART prewarm rewrites the newest 240 and heals it. A restart under 6 h is healed by the boot pass. **Not always healed:** a symbol that leaves the scan set, or a process down longer than 6 h, leaves that bucket short by the minutes that had not landed, at most about 15, until the next prewarm, and for good if it is already older than the newest 240 by then. This is rare and bounded at the newest end, unlike the #707 cut, which hit every thin name on every pass.
- **Recommendation: no code change for the newest bucket in this fix.** Dropping the forming bucket from the write-back would change what cold reads see and is outside #707's defect. If check B finds a newest-end mismatch on a bucket that closed more than 30 minutes before its last write, that is the second thinning source the check B wording already covers.

## The test

Real PostgreSQL (CI's service), one dedicated client. TEMP tables named `xstock_spot_ohlc_1m` and `xstock_bar_revision_event` shadow the real ones, so nothing shared is written and the projection-contract guard is not involved. Fixture: three minutes, the first and last of bucket B plus the first of B+1, with `cutoff - lookback` inside B.

- Serving aggregator, 15m (lookback 1 h) and 60m (2 h), DB clock: the oldest bar is B, volume 107, OHLC from both minutes. The test waits if `now - lookback` is within 10 s of a boundary.
- Exact-path aggregator, 15m and 60m, fixed historical cutoff (no clock dependence): same assertions plus `sourceBarCount = 2`.
- Legacy prewarm query, 15m, 1-day lookback: same assertions.
- Each case carries a positive control: the OLD predicate on the same fixture returns bucket B with volume below 107. That proves the fixture really sits across the old cutoff, so a pass is not vacuous.
- Locally the DB cases skip (no PostgreSQL on the laptop). In CI a missing or unreachable database throws.

## DEPLOY STEPS (PM 10:22Z: the order is a step with its own check)

1. **Deploy the fix alone** (`dt-deploy <sha> --by <owner>`, naming every open window). **Check:** the serving sha contains `281055e04`. **And (PM 10:50Z): before the rebuild, prove the fix is serving on a bar the rebuild has not touched.** Recount one thin name's stored 15m bucket whose last write came after the boot and that was the oldest bucket in a ≤24-bucket overlay on that pass. Its volume, high and low match 1m.
2. **Then rebuild:** run the legacy prewarm (`npm run b-new-34b:prewarm`), which rewrites the newest 240 bars per symbol per interval, skipping certified rows. **Order check:** the rebuild's start time is after step 1's boot. Nobody runs the prewarm by hand between the deploy and the rebuild; the scheduled carriers are only the Friday-close and Sunday-reopen hooks (`session-lifecycle-controller.ts:382`, `:436`). Before scheduling the deploy, read `DEPLOY_WINDOWS.jsonl` at branch head (Langston 10:47Z). A rebuild that runs while the old code serves gets re-thinned in its newest 24 buckets.
3. **Epoch stamp — moved after check A (Langston 11:30Z item 2).** The epoch's VALUE is the rebuild's completion instant, recorded at step 2. Its ROW is written only after A passes, carrying that earlier instant. Writing it before A would leave a published boundary that a failed A makes untrustworthy and nothing can clear. **Open question for Langston:** KD-207 and the B-EPOCH-PARITY-FENCE migration fence put the boundary row in the bump migration, which ships with a deploy. So the row ships in the first release after A passes, as a migration that carries the recorded rebuild instant as a literal. The bar fix's own deploy carries no epoch migration. Until that release, the stream is marked as an epoch-pending gap and nothing is pooled across it.
4. **Check A (ends the settle; runs BEFORE step 3):** **Positive control, a condition and not an option (Langston 11:30Z item 3, ANALYST 11:03Z): the same recount, same instrument, same symbols, run read-only BEFORE the fix (today's early-week read and the Dec 29 US-session read). If that before-run does not return a non-zero cut count on those symbols, A's zero cannot be read and A does not pass.** for every xStock with a bar in the last hour, the stored 15m and 60m bars in the newest 240 match volume, high and low recounted from 1m. Excluded: certified rows, each symbol's newest stored bucket, and any bucket that closed under 30 minutes before the read (see "The newest bucket"). Pass = zero mismatches **among graded bars**. **Langston 11:25Z item 4: a bar thinned at write and a 1m set short over the same minutes agree, so a match alone can be a false pass.** Every compared bar carries minutes present / minutes expected (15 for 15m, 60 for 60m) from the 1m table; a bar whose 1m coverage is incomplete is **UNGRADED**, never a pass. Late and never-arrived minutes are told apart: a late minute is a 1m row whose arrival stamp is after the stored bar's last write; a never-arrived minute is **no 1m row at all** (in a LEFT JOIN its null is an absent row, not a null value). Both are counted beside the result. ~~Only after A may the next release (the freeze repair) go.~~ **Order (Langston 1587066502753030270, PM 11:18Z): the freeze repair goes first, alone; the bar fix follows in its own deploy, earliest Jan 8 (a Friday).**
5. **Check B (confirmation, holds nothing):** at fix + 25 h, the same recount on bars written after the fix. 25 h covers a 60m bar's last write; 15m needs 6 h 15. **If B fails, nothing comes off staging and the fix is not rolled back** (my rollback withdrawal `1587055353160278021`, confirmed by Langston 11:30Z). A failure means a second thinning source the fix did not reach: hunt that source, then retract the epoch row and re-stamp it once the second source is fixed. Reverting the fix would remove nothing (see the mechanism below) and would bring back the first source.

   **The mechanism, cited (Langston's caveat 11:30Z):** (i) the fix only lowers each aggregator's lower bound from `interval_begin > c` to `interval_begin >= floor(c / bucket) * bucket`. Every 1m row that met the old predicate meets the new one, and no other predicate changes (`281055e04`: `ohlc-aggregator.ts`, `availability-aggregator.ts`, `b-new-34b-prewarm-snapshot.ts`). So each bucket's source minutes are a superset: volume can only rise, the high only rise, the low only fall. (ii) The live 15m write overwrites an uncertified row unconditionally and leaves a certified row alone (`xstock-snapshot-upsert.ts:60-71`, `WHERE cur.aggregate_revision_id IS NULL`; callers `xstock-ohlc-cache.ts:821` and `b-new-34b-prewarm-snapshot.ts:204`). It has no arrival rule that could refuse the fuller bar. (iii) Which 1m rows exist is set by the xStock event arm, which the fix does not touch: `apply_xstock_bar_revision_events` (`drizzle/migrations/2026-10-14-b-xstock-bar-availability-capture.sql:217`) keeps exactly one row per minute (`ON CONFLICT (symbol, interval_begin) DO NOTHING`, `:308`), only INSERTs or UPDATEs that row (`:298-308`, `:330-344`; no DELETE in the function), and its arrival rule (`:327`, `prior_arrived_at IS NULL OR prior_arrived_at <= in_arrived_at`) decides only which revision of a minute wins. So at any read instant both predicates read the same table state and the floored one selects a superset of its rows. **Stated assumption:** "volume can only rise" needs minute volumes ≥ 0; the high/low half needs nothing. A later revision of a minute can lower that minute's values, but it does so equally under both predicates; that is revision, not thinning, and KD-286 counts it separately. **Not claimed:** anything about `ohlc-batch-writer.ts`, which never sees an xStock row (`SYSTEM_IMPACT_MAP.md:563`). The certified upsert (`:80-118`, no WHERE) has no live caller until P8.

## Langston 11:25Z (1587069024200691713, on `ed1e3432e`) — folded

1. **Windows.** A (rebuild + check A) and B (fix + 25 h) each read an observation window on staging, so each gets an `open` row in `DEPLOY_WINDOWS.jsonl`. They are filed on the review branch in the same commit that brings this fix there, before any deploy. Drafts:
   - `{"type":"open","batch":"B-XSTOCK-BAR-AVAILABILITY-707-CHECK-A","owner":"cc-b","opened_at":<filing time>,"until_event":"the #707 bar fix is serving, the rebuild has run after its boot, and check A has been read (graded/ungraded counts recorded)","expected_by":<deploy + 24h>,"review_by":<deploy + 48h>,"disturbs":"a deploy or restart between the fix's boot and check A re-runs the rebuild question: name this window and re-read check A after it","detail":"#707 window-floor fix settle; MASTER_PLAN 5h; change list B_XSTOCK_BAR_AVAILABILITY_707_WINDOW_FLOOR_CHANGE_LIST.md"}`
   - `{"type":"open","batch":"B-XSTOCK-BAR-AVAILABILITY-707-CHECK-B","owner":"cc-b",…,"until_event":"check B read at fix + 25 h","expected_by":<deploy + 26h>,"review_by":<deploy + 72h>,"disturbs":"a restart inside the 25 h is harmless to the bars (a floored window only makes a bar more complete) but shortens the post-fix write history B reads: name this window and state the restart time beside B's result",…}`
   `disturbs` is display text, not scope (`obs-windows.py:253-269`): a deploy that names every open window lands whatever this text says.
2. **CC-C's `B-XSTOCK-INTAKE-SELF-RECOVERY` row** says no #707 graded window is accumulating. Opening A falsifies that. ANALYST amends it (11:27Z) once A's row is filed; A's start time goes to ANALYST then. A and every read here stay outside 14:30-15:30Z on Dec 28, Jan 4 and Jan 5.
3. **Fence:** the bar fix deploys after 2027-01-06T21:17Z (increment D), after the freeze repair.
4. **Check A** — folded above (coverage beside every bar; incomplete = UNGRADED; late vs never-arrived).
5. **Mechanism claim, xStock arm.** For xStock the 1m write does not go through `upsertOhlcRows` (it returns early for `xstock_spot`, `SYSTEM_IMPACT_MAP.md:563`); it goes `writeXstockProjectionAttempts` → `apply_xstock_bar_revision_flush` → `apply_xstock_bar_revision_events`. The fix does not touch that 1m path: it changes only where the 15m/60m **aggregators** start reading 1m rows. Any statement about when a stored 15m bar is written cites the aggregator write sites in this list, and any statement about the 1m rows' arrival cites the xStock event arm; neither cites `ohlc-batch-writer.ts`. Until read there, "every write starts on a bar boundary" is a HYPOTHESIS and is not claimed.
6. **Rebuild run time:** sized from the Dec 26 prewarm log with the symbol × interval count it covered stated beside the duration (a weekend prewarm does not size a weekday pass without it). Owed in the Dec 29 answer.

## PM 11:18Z — Friday Jan 8

The bar fix lands Jan 8 at the earliest, a Friday, and the scheduled prewarm runs at the Friday close (`session-lifecycle-controller.ts:382`). Whether that helps or hinders the rebuild is answered by 08:00Z Dec 29.

## Effect on other batches' Step 7

Any Step 7 BEFORE window driven by xStock signal volume starts from the step-3 epoch stamp, not from an earlier date. The known ones are row 9j's promotion counts and ANALYST's 124b. The fix changes xStock ATR, regime inputs and stop/target distances, which changes how many xStock signals form and promote.

## Measurement plan (reads are NEW's, each cleared by PM on the day, under the pool rule)

1. **Today after 15:30Z, early week:** one real 240-bar decision window. How many of its bars are cut, and the ATR ratio. Label: "early week, no US-session bars cut yet". Not a US-hours number.
2. **Dec 29 03:20-08:00Z, the Dec 28 US session:** per bucket, volume, high and low against the 1m recount. ATR-14 and ATR-56 ratios, reported separately (ATR-56 is Langston's 0.62; ATR-14 sets stops), split by whether the newest 15 bars sit inside 6 h, 6 h-6 h 15, or past 6 h 15 (ANALYST's split). Hours since the last rebuild beside each ratio.
3. **Regime A/B, same slot (method checked by ANALYST 10:45Z at `3b550ffc7`, all seven points adopted):** per symbol and moment t, the newest 240 non-empty 15m buckets before t (sized by bar count, not hours; DBS needs 192 plus EMA-104 warm-up), in two arms:
   - **A, the engine's input:** stored bars for buckets older than the 6 h live window. Inside it, buckets recounted from 1m rows with `arrived_at <= t`. The oldest live bucket is built exactly as the unfloored aggregator built it: only minutes with `interval_begin > t - 6 h`.
   - **B, whole bars:** every bucket recounted from 1m with `arrived_at <= t`.
   - Both arms run the engine's own code: `computeXstockPairDbs` (`xstock_spot/pair-dbs.ts`, ATR-56, xStock `directional_bias` constants), whose slope is pure (score minus score without the last 3 bars), then `calculatePairRegime` with the xStock `momentum_lookback`/`adx_period` from `regime_classifier` and `assetClass = 'xstock_spot'`. The regime is taken unsmoothed.
   - Output: the two regime mixes, the share of moments whose regime differs, and the direction of the change. Moments are per-moment, not decision-weighted, so the mix will not reproduce the 65.20% TFS figure; both arms share the same moments. It changes no threshold. With A built this way, the remaining limit is pass timing only.

4. **ATR windows (PM 10:50Z):** print the first and last bar time of every ATR window. ATR-14 ends at 21:00Z Dec 28 so all 14 bars are US session. ATR-56 is labelled as mixed hours.

5. **Per-name ATR-14 export for ANALYST's prediction (`84f100bee`):** a CSV of symbol, stored ATR-14, whole-bar ATR-14 (rebuilt from 1m), and the first and last bar time of the window, on the window ending 21:00Z Dec 28 (14 US-session bars). ANALYST reports k = whole ÷ stored, median, p90 and max.
6. **Langston 1587064131356196885, ask 1: k for the names that actually opened.** The population that decides a stop is entries, not names with a bar. For every xStock that opened a paper or VTS position in the read's window: k, the stop distance in %, and the round-trip fee in %, side by side. His reason: `min_rr` does not move when stop and target scale together, but Net Expectancy does, because the fee is fixed in price. That link to row 52's friction finding is a HYPOTHESIS until this read.
7. **Langston ask 2: the gap fraction of the newest 15 bars, per symbol**, beside the wall-clock buckets. ATR-14 reads the last 15 bars as a run, so a gap inside them matters per symbol and a band table does not show it.
8. **ANALYST 11:03Z, KD-286: the recount is the before count.** Items 1 and 2 are run as the standing check's first output: each stored bar graded **match**, **cut** (stored range inside the recount, fewer 1m rows) or **revised** (a 1m row arrived after the stored bar's last write). Only cut is this fault. The same instrument runs again after the fix (check A), so before and after are one measurement.

## Not established

- The US-session size of the effect: the Dec 29 03:20-08:00Z read, ATR-14 and ATR-56 separately, with hours since the last rebuild. The early-week read is after 15:30Z today.
- The rebuild's run time.
- That the old predicate was the only source of thinning. Check B is the instrument for that.
