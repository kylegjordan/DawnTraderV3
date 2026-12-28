# B-XSTOCK-BAR-AVAILABILITY — KD-286 standing recount check — DESIGN r1 (CC-B, for ANALYST review, then Langston)

Kyle decision KD-286 (relayed by PM): a standing recount of the stored bars against our one-minute record, classed match / cut / revised; owner CC-B, reviewer ANALYST; run report-only before the #707 fix. Langston's conditions (`1587076697902026874`) and PM's order (`1587076909437554743`: the crypto label rule first; the known-bad sample before the fix) are folded below. Nothing here is built yet beyond the before-fix read in the harness (`232849cc2`, `recountSql`).

## 1. The object, per asset class (they are different objects)

| asset class | what the engine reads | what the check compares it with | what a mismatch means |
|---|---|---|---|
| xStock 15m and 60m | the stored snapshot bars (`xstock_spot_ohlc_15m_snapshot`, `_60m_snapshot`), built by OUR aggregator from `xstock_spot_ohlc_1m` | our own whole recount of the same buckets from `xstock_spot_ohlc_1m`, newest version per minute | a fault in our aggregation or store: the #707 class |
| crypto 60m | Kraken's ready-made REST OHLC candles, held only in an in-memory TTL cache (`server/services/ohlc-cache.ts:6-7`, fetch at `:94`, `:106`); no stored copy exists | our recount from `crypto_spot_ohlc_1m` | vendor disagreement with our record. **It cannot detect a #707-type fault, because no crypto path aggregates our 1m record.** |

Langston keeps crypto in scope; it is kept, labelled as the second object. Because the engine's crypto bars are never stored, the check re-fetches the same Kraken endpoint at check time. That is a fresh copy of what the engine was served, not the copy itself. Stated as a limit.

## 2. Crypto label rule — pinned by measurement on day one, not assumed

- Our 1m rows carry the venue's own `interval_begin` field (`crypto-spot-archiver.ts:240`), so the 1m label is open time by the venue's own field name.
- Kraken's REST candle carries its time as `candle[0]` (`server/exchanges/kraken/kraken.ts`, `time: candle[0]` in `getOHLCData`). My understanding is that this is open time too, but nothing in our code states it.
- **The rule:** on the first run, recount every compared hour under both alignments, `[T, T+60m)` (open-time label) and `(T−60m, T]` (close-time label). Adopt the alignment whose match share is at least 0.95 while the other's is at most 0.5. If neither result is that clear, the check refuses and reports both shares. Kraken's newest candle is the uncommitted forming frame and is never graded. The adopted rule and both shares are recorded in the check's first report and written into the System Manual at the check's close.

## 3. The classes and the discriminator (Langston condition 1)

Per stored bar, `tail_j` = the largest j for which the bucket's last j minutes reproduce the stored volume, high and low (1e-9 relative, the harness's tolerance):

- **match:** j = every minute the record holds for the bucket.
- **cut:** 0 < j < minutes. The stored bar equals the bucket's tail: the #707 thinning signature, the one fault.
- **revised:** no tail reproduces it. Revision drift or a late minute; innocent.
- **no-source:** the 1m record holds no minute for the bucket.

Only buckets that closed at least 20 minutes before the run are graded, past the arrival lag (bars land ~15–16 min after their label). The forming bucket is never graded. **`source_bar_count` is never read**: the legacy overlay writes a literal 0 on insert and keeps it out of the conflict update. Certified and uncertified bars are counted separately.

## 4. Reach (Langston condition 2)

The recount reaches only as far back as the hot 1m record. Today that is the 365-day hot window; after Infra's agreed row 6 flip it is 30 days unless the check reads warm. Infra holds the flip until the Dec 29 03:20–08:00Z read has finished and PM has given a slot (`1587077683223724064`). The #707 rebuild itself reads 14 days (`session-lifecycle-controller.ts:382`, `:436`), so either window covers it. The check states its reach in every report.

## 5. The positive control — taken before the fix

Today's store is the only known-bad population this check will ever have. PM-cleared read after 15:30Z today, with the harness at `232849cc2` (`--recount-from/--recount-to`, under the pool rule, not while a `db-pool-wait` alert is active). It records the hit count per class (bars, symbols, certified share), the symbols and bars compared, and a deterministic sample of up to 50 cut bars with stored and recounted values. That record is the check's control. The first after-fix run (check A) is read against it: cut should go to zero on rebuilt buckets while match and revised behave as before.

## 6. What waits (Langston: no runtime effect today)

- The standing cadence and its scheduler.
- The alert row and its key. When built, it is **keyed per asset class and interval, never per symbol-bar**: ~468 xStock symbols with a per-bar key would flood the queue and invite an ack, and an ack would silence the key for every symbol.
- The exact-path arm (no live caller until P8).

## 7. Open, for ANALYST and Langston

1. The 0.95 / 0.5 thresholds in §2 are my proposal. They decide only which label is adopted, not any trading number.
2. Should crypto re-fetch at check time (a fresh copy, §1), or should the check wait for a stored crypto bar copy that does not exist today? I recommend the re-fetch, labelled.
3. Cadence, when built: daily, outside PM's busy windows, is my proposal.
