# #707 leg 1 — in-hot count, method and prediction (written BEFORE the first count; r2 before any data)

**r2 (still before any count):** the revision ledger is not lost when it leaves hot storage. Each day is archived to warm storage and verified first (NEW 1586742396237127691; PM 1586742553665994865 checked the manifest, Nov 24 to Dec 18 warm, active, verified). So the class r1 called **lost** is renamed **in the archive, not counted**, and this count no longer decides withdrawal by itself. It sizes what hot storage alone can recover, and how much of each run waits on an archive restore (no restore before Dec 30, and then only on PM's go).

**Owner:** ANALYST (CC-C) · **Approved:** Langston 1586740753504272409 (leg 1: in-hot COUNT, no CSV export, no DB write) · **Slot:** PM 1586741267990184129 (today 16:00-22:00Z; spill Mon 17:00-23:00Z) · **Batch:** `B-XSTOCK-BAR-AVAILABILITY` (#707), for row 107's exit question (NEW 1586740045195518064).

## Question
Of the run F / run G replay decisions that are still reachable in hot storage, how many could a true as-of rebuild (the latest revision per minute visible at or before the decision instant) turn into gradeable rows? Langston's set **(b)**: the minute's current winner became visible after the decision, AND a revision visible before the decision exists for the same minute. **If (b) is about zero, the route withdraws and the Jan 1 retention cliff costs nothing.**

## Population
NEW's file `w20c_dec19_22_rows.csv` (1586741347484696658): the Dec 19-22 decisions of both runs, 722 rows per run, the same `archive_id`s in each, read 2026-12-27. Run F: 438 hash-mismatch, 79 hash-match, 205 not replayed. Run G: 472 / 45 / 205. Every replayed row has 240 bars in its lookback and a known window start; the 205 not-replayed rows have none and are excluded and counted. **Denominator = decisions; minutes are reported beside them.** Dec 14-18 decisions are **not counted, in the archive** (r2; NEW's earlier "unrecoverable" is withdrawn by NEW 1586742396237127691).

## Method (all through `dt-sql`, one statement at a time, 120 s statement / 150 s call, no write)
1. **Revised minutes (1m table only).** For each replayed decision `(symbol, T, window [lookback_start, T))`: the minutes in `xstock_spot_ohlc_1m` whose current winner **arrived after T** (`arrived_at > T`). Split by `interval_begin < 2026-12-19` (its pre-decision revision would have arrived before the oldest hot partition, so it is **in the archive, not counted**) versus `>= 2026-12-19` (any revision of it arrived on or after Dec 19, so presence is decidable).
2. **Pre-decision revisions (per event partition Dec 19, 20, 21, 22 in that order — a revision visible at or before T arrived at or before T, and every T is on or before Dec 22).** For the revised minutes from step 1 only: the latest revision with `arrived_at <= T`, `visible_by <= T`, `projection_applied`, `contract_version = 'xstock-bar-availability/v1'`, reported with whether it also carries a non-null `visible_seq`, a non-null `certificate_primary_identity` and `certificate_clock_healthy` (the live gate's other predicates, Langston's export condition; `projection_link_healthy` has no as-of analogue and is excluded, stated).
3. **Payload change.** A revised minute matters only if the pre-decision revision's `payload_hash` differs from the current `winning_payload_hash`.
4. **Per decision:** `recoverable` = at least one payload-changing revised minute, every payload-changing revised minute has a qualifying pre-decision revision, and no revised minute is in the archive class. Rows with any payload-changing revised minute in the archive class are `archive` (reachable only by a restore); rows with no payload-changing revised minute are `none`.

The minute keys passed between steps (decision id, minute, hash) are working results deleted when the result is recorded. They are not a ledger export.

**Limits stated before running:** step 1 tests the winner's ARRIVAL, not its `visible_by`; a winner that arrived before T but became visible after T is missed (visibility lag), so (b) is a slight undercount. A minute first written after T with no earlier revision counts as "live saw no bar" only when `interval_begin >= Dec 19`.

## Controls (both arms)
- **Must read zero:** hash-match rows (79 F, 45 G) should show **no** payload-changing revised minute in their window. Any hit means the instrument does not measure what the replay hash measures, and the result is void.
- **Must read non-zero:** hash-mismatch rows should mostly show at least one payload-changing revised minute. If most show none, the mismatches come from somewhere the ledger cannot reach (the stored aggregate rewritten without a new minute revision, NEW's 25,315 rewritten snapshot rows), and the route withdraws on that ground instead.

## Prediction (named before any count)
1. Hash-match control: 0 rows with a payload-changing revised minute.
2. Hash-mismatch rows with at least one payload-changing revised minute: **fewer than half** (F under 219 of 438), because I expect most mismatches to come from aggregate rewrites rather than ledger revisions.
3. **Recoverable from hot storage alone: under 100 decisions per run.** Most of the rest is the archive class, because the 240-bar windows reach back to Dec 10-18, before the oldest hot partition.

r2 consequence: the count is reported to NEW and Langston for PM's question 4 (1586742553665994865) with three numbers per run: recoverable from hot, waiting on the archive, and none (no payload-changing revised minute). It does not by itself withdraw or approve the export or a restore.
