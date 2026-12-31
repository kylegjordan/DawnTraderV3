# OPEN — B-DB-SIZE-RELIEF is observing the daily cutover and month-end retention

**Batch:** `B-DB-SIZE-RELIEF` · **Owner:** OLD Claude (CC-A) · **Reviewer:** Langston · **change-class:** architecture
**Authority:** Kyle KD-60 (2026-11-06; A1 + A2), KD-80 (2026-11-14; the Data Archive estimates, chosen over Coltrane's earlier ruling while Coltrane was stopped — recorded for his return). Sprint plan `SPRINT_TO_LIVE_PLAN.md` stage 00, row 5c.
**State:** Steps 1-9 done; Langston Step 8 CONFIRMED (2026-11-15 06:39Z). This report is the batch's record while it waits. It converts to `B_DB_SIZE_RELIEF_COMPLETION_REPORT.md` when the observation below is in **and** a decision has been taken on it.
**Delivery board:** `Observation`.

## 1. What the batch is for, and what shipped

Database headroom without a money decision, and a Data Archive panel that tells the truth.

| objective | what shipped | where |
|---|---|---|
| **OBJ-1** `signal_eval_archive` hot window 30 → 15 days; the seven touched `data_lifecycle` keys reaffirmed by migration | migration + rollback in git | `a2f5cbc6d`, deployed `957b13fde` 2026-11-11 |
| **OBJ-2** the Data Archive panel states its hot horizon and marks a window past it as partial; then (Step 9, KD-80) labelled estimates for the two tables whose exact counts took 53-69 s | `drift-dashboard-aggregator.ts`, `archive-count-estimate.ts`, `analytics.tsx` | `a26cfd934`; `f8fc53153`, `c1fa1e1d3`, `7bce81c0b` (+ text carries `67ce5ca5b`, `d37751b0c`); live at `84eeb168e` 2026-11-15 11:05Z |
| **OBJ-3** the provenance-replay script and the fee-baseline SQL print the hot horizon they read; the script refuses an era older than it | `b5-w20c-provenance-replay.ts`, `b_xstock_fee_contract_deploy_baselines.sql` | `bc85346f3`, deployed `957b13fde` |
| **OBJ-4** six monthly tables onto DAILY partitions at 2026-12-01 (`signal_eval_provenance`, `pair_scan_archive`, `crypto_spot_ticker_snap`, `xstock_perp_ticker_snap`, `macro_feed_archive`, `exit_decision_archive`); absorbs `#688` | six `DAILY_PARTITION_CUTOVERS` entries + the cutover migration (drops empty future monthlies under a heap-0 + `LIMIT 1` guard) | `a2f5cbc6d`, deployed `957b13fde` |
| OBJ-5 | struck in scope r3 (Infra Claude's row 6) | — |
| **OBJ-6** governance | see §5 | Step 10 |

## 2. Steps completed, with evidence

- **Steps 1-2:** scope r3 Step-1 PROCEED (`3bbc6b57e`); pre-audit + plan Step-2 PROCEED. `Scope Files/B_DB_SIZE_RELIEF_SCOPE.md`, `B_DB_SIZE_RELIEF_PRE_AUDIT.md`.
- **Steps 3-6 (increments 1-4):** each increment had a Langston Step-4 ruling, and the folds are recorded in `Change Lists/B_DB_SIZE_RELIEF_CHANGE_LIST.md`. Deployed `957b13fde` 2026-11-11 (restart 688).
  - The first post-deploy daily creator passed (six forward partitions, zero self-heals).
  - The first sweeps passed.
  - Alert `c0a0b00d` was resolved on a measured database size (evidence `5c5bfa516`).
  - The live hot horizon reads 15 for `signal_eval_archive`.
- **Step 7 (OBJ-2):** the first signed-in check failed: the panel took 58-76 s at every window, against the client's 30 s abort. The fix went in as a Step-9 iterate (KD-80). After it:
  - server side, every window, 10-17 s and no QUERY TIMEOUT;
  - the browser check at `rolling_24h` **PASSED** under `#1037` am.5 as Langston amended it (attempt 2, 2026-11-15 05:47-05:53Z, every marker timestamped);
  - provenance 24h reads EXACT live (93,505) since fold r2.

  Langston's ruling is recorded too: the harm-leg zero in that check is **not evidence**, because the window held under one expected occurrence.
- **Step 8, #1037 amendment 5:** Langston [confirmed the historical `rolling_24h` browser result](https://discord.com/channels/1517593423589282044/1517593423589282044/1571414376328724526) on Nov 15. He independently checked build `3e2504129`, restart 705, the diagnostic-pool-only code path and the render. His post-deploy requirement was a `dt-api` confirmation of the exact provenance count. The recorded Nov 15 read on `84eeb168e` at 11:05:39–11:05:50 UTC returned `93,505`, `rowsInWindowKind: exact` and `timedOut: false`. See the post-deploy read in [the change list](../Change%20Lists/B_DB_SIZE_RELIEF_CHANGE_LIST.md). Any separate browser check requires its own approved slot and the standing #1037 method.
- **Step 9:** three folds, each Step-4 PROCEED: the estimates, the 6 s per-count bound, and fold r2. The previous 21.7 s endpoint call was a pre-fold 7-day observation against the 20 s line. [Langston approved fold r2](https://discord.com/channels/1517593423589282044/1517593423589282044/1571409065979150497) at reviewed tree `93037f05f`, carrying `7bce81c0b`. The three text corrections landed in `d37751b0c`.
  - **Non-daily boundary slice.** The exact in-window count runs under its own 6 s timeout. A timed-out slice leaves the named leaf out of the window count and returns a lower bound if other leaves contributed. The total uses the leaf’s `reltuples` when available and excludes an unanalysed leaf.
  - **DROP-only premise.** The reviewed module header identifies partition drops as the removal path for the two estimate tables. It names the existing `asset_class` UPDATE, which leaves `captured_at` and partition membership intact, and identifies the sweep variable DELETE as limited to the plain-retention list.
  - **Total and window handling.** With no contributing leaf, the corresponding arm returns `unavailable` and its numeric zero requires the kind field. If every leaf holding data lies within the window and the window estimate is complete, the equal-arms note explains why it matches the total. The System Impact Map records the slice and kind behavior.
  - **Timing correction.** The historical warm `max(captured_at)` on `signal_eval_archive` took 0.23 s (about 0.2 s), as recorded in the fold-r2 change list. The review treated the reported timings as builder measurements. Its 18 s count budget described the monthly layout then, with a 24 s ceiling for the bounded count asks.
- **OBJ-4 so far (catalog read 2026-11-15, positive-controlled):** each of the six tables holds daily children `…_2026_12_01` to `…_2026_12_16` and **no** monthly child at or after `2026_12`. The control: the same filter at `>= 2026_11` returns `signal_eval_provenance_2026_11`.

## 3. ⛔ PRE-REGISTERED CLOSE CRITERION — written 2026-11-15, amended the same day on Langston's Step-10 ruling (Discord, 11:32Z), before any of this data exists. Do not data-mine. No change after 2026-11-29.

**Window (a set period):** 2026-11-29 through **2027-02-03**. Read dates, each carried by its own self-rescheduling-style timer alert (per-fire dedupe key `b-db-size-relief-observation:<date>`): **11-29 · 12-02 · 12-30 · 01-04 · 01-30 · 02-02.** Minted 2026-11-15, each at 06:00Z, `verification`/`info`, owner CC-A, never ack (resolve with the read's commit): `6f8a0705` (11-29) · `d2fd4dce` (12-02) · `365e6ef5` (12-30) · `ede55d8b` (01-04) · `08425f0c` (01-30) · `64255b7f` (02-02). Each body carries the three reads (per-table roll-up, the no-monthly-after-December check with its control, the manifest drops) and points here for the criterion.
**Per-table instrument:** `database_size_logs` is whole-database only and is the only size history in `public`, so it cannot attribute. Every read therefore records a `pg_total_relation_size` roll-up for each of the six parents (the timer body carries the SQL). Each leg is a per-table claim measured per table.

**(b0) PRE-REGISTERED PREDICTION — the October control (Langston measured 2026-11-15).** The six `_2026_10` monthlies are closed, hot and cannot grow:

| table | `_2026_10` size |
|---|---|
| `signal_eval_provenance` | 6,346.3 MB |
| `pair_scan_archive` | 6,231.3 MB |
| `crypto_spot_ticker_snap` | 3,000.8 MB |
| `xstock_perp_ticker_snap` | 1,882.8 MB |
| `macro_feed_archive` | 20.2 MB |
| `exit_decision_archive` | 12.8 MB |
| **total** | **17,494 MB** |

They go eligible at 30 days on 2026-11-30. **Prediction:** at the 11-30/12-01 sweep each table's roll-up falls by its `_2026_10` size, within the size of the dailies it gained in the same interval. Each drop has a verified, proven manifest row. Read on 11-29 (baseline) and 12-02.

**PASS requires (b0) and all four of:**
- **(a) Writes land in dailies.** On 2026-12-02, for each of the six tables, rows with `captured_at >= 2026-12-01` exist only in `…_YYYY_MM_DD` children, and no monthly child `>= 2026_12` exists.
- **(b) The last monthly leaves whole, and verified.** Each table's `…_2026_11` monthly is exported, proven (`completeness_basis = source-count-matched`), verified in warm and dropped once past 30 days (expected about 2026-12-31/2027-01-01, over however many nights the run-lock allows). Its roll-up falls by that monthly's size (read 12-30 baseline, 01-04).
- **(c) The daily trap is gone.** From 2027-01-01 the nightly sweep drops daily slices of each table, each with a verified, proven manifest row, on at least 3 consecutive nights by 2027-01-04.
- **(d) No month-end step from these six.** Read the **maximum absolute day-over-day excursion of each table's roll-up over 2027-01-29 → 02-03**, not one delta (the step lands a day either side of the boundary: 08-31, then 10-01, then 10-31 in the instrument's own history). PASS if, for every table, it is within the range of that table's **ordinary** days in the preceding 7. **Ordinary is pre-registered now:** a day with no staging deploy (the deploy record) and no other batch's drop or move on these tables (the sweep and tiering logs). If fewer than 5 ordinary days survive, reach back to 14 days rather than widen the range. The whole-database series is read beside it, as context only.

**FAIL is any of:**
- (b0) a table's roll-up does not fall by its October monthly, or a drop has no verified, proven row;
- a monthly child `>= 2026_12` is created for any of the six;
- a daily slice older than 30 days is still hot on 2027-01-04 while the sweep ran;
- any hot partition is dropped without a verified, proven manifest row;
- (d) any table's excursion over 01-29 → 02-03 is outside its ordinary range.

**Who decides:** CC-A with Langston at conversion. A FAIL is a result: it converts with the failure and a named follow-up, or the batch reopens at Step 9.

### 3a. November 29 baseline evidence

**Trigger and provenance.** Timer `6f8a0705-07c7-49cb-bdf0-bed23323ae14` was due Nov 29 at 06:00Z. The staging read started at 06:00:01Z, took one repeatable-read, read-only snapshot at **06:00:02.034744Z** and completed at 06:00:02Z with exit 0 and `COMMIT`. The staging checkout and bundle stamp both reported R3 `8f97c294ed705fab920245762183632eec7bad71`. The recorded `dt-sql` readiness control was unlocked. All observations below share that snapshot.

| Parent | R1 roll-up (bytes) | R2 November monthly positive control |
|---|---:|---|
| `crypto_spot_ticker_snap` | 6,034,489,344 | `crypto_spot_ticker_snap_2026_11` |
| `exit_decision_archive` | 28,909,568 | `exit_decision_archive_2026_11` |
| `macro_feed_archive` | 41,181,184 | `macro_feed_archive_2026_11` |
| `pair_scan_archive` | 11,666,644,992 | `pair_scan_archive_2026_11` |
| `signal_eval_provenance` | 12,072,091,648 | `signal_eval_provenance_2026_11` |
| `xstock_perp_ticker_snap` | 3,793,780,736 | `xstock_perp_ticker_snap_2026_11` |

- **R2 target:** zero monthly leaf children at or after `2026_12` among the same six parent trees. The unchanged month-name filter at `2026_11` found the six named November leaves above.
- **R3 target:** zero manifest rows created in the prior four days for the same six parents (lower bound Nov 25 06:00:02.034744Z, exclusive). The same projection and parent filter without the time bound returned `signal_eval_provenance,2026-09-30,warm,active,source-count-matched,2026-10-31 03:49:52.950899+00`. This older row controls the read only.
- **Disposition:** the before-sweep baseline is captured. The Nov 29 timer remains unacknowledged. Resolve it with the published evidence commit. The Dec 2 06:00Z read supplies the (b0) comparison, verifies the drop manifests and checks the December daily cutover and Data Archive timing. The batch remains in observation under §3.

### 3b. December 2 comparison read plan

**Trigger:** Dec 2 at 06:00 UTC, `d2fd4dce-b286-4d62-b755-bb3b2b5596f3`. Run the reminder's R1–R3 through `dt-sql` in one read-only snapshot. Record UTC time, serving build, and the same six parents as §3a. Keep the November monthly control for R2. The queries and timing below collect evidence for the existing §3 criterion.

**Dec 1 B75 input.** INFRA verified `DONE` at 04:06:30.548 UTC for `361cb843-f748-417b-9f86-1b525bdb948f`. The run recorded 14 drops from 14 candidate partitions, with none failed or held, 23,788,199,936 hot bytes freed and 2,888,123,428 warm bytes written. INFRA matched each dropped child and its hot bytes to the 02:05:43 UTC pre-sweep inventory. The four one-minute bar children account for 4,077,019,136 hot bytes in the run and are outside the six parents measured here. [INFRA terminal receipt](https://discord.com/channels/1517593423589282044/1517593423589282044/1577174199066431489) · [Disk Headroom Change List at the evidence ref](https://github.com/kylegjordan/DawnTraderV3/commit/64c5454c50f5858e7ff4f54c64b128ced52ebd65)

**October lookup values.** The pinned P9 inventory at `0cabf12425b1ab5721f7c8031bb1f56676849c6a` contains exactly one `_2026_10` leaf for each parent below. Use these pre-sweep leaf sizes to cross-check the exact run's six parent/drop receipts. The Dec 2 snapshot supplies the post-sweep roll-ups, verified manifest cohort and December write evidence. Keep the November 29 baseline and collect the Data Archive timing separately as planned.

| Parent | Oct monthly leaf bytes in the Dec 1 pre-sweep inventory |
|---|---:|
| `crypto_spot_ticker_snap` | 3,146,555,392 |
| `exit_decision_archive` | 13,443,072 |
| `macro_feed_archive` | 21,225,472 |
| `pair_scan_archive` | 6,533,939,200 |
| `signal_eval_provenance` | 6,654,566,400 |
| `xstock_perp_ticker_snap` | 1,974,263,808 |

- **October reclamation (b0).** For each parent record the §3a baseline bytes, R1 result, and `baseline minus post-sweep` bytes. Match the October drop to the B75 run's per-parent `mode`, `slices`, and `bytes_hot` receipt and confirm the October leaf is absent in the full partition-tree census. Supplement R3 with the warm manifests for the same parent and October month or date labels. Match the rows to the drop receipt by `hot_partition_dropped_at` in that sweep run and require a single, unambiguous parent/drop cohort. Capture `verified_at`, `completeness_basis`, and `original_partition_size_bytes`. This includes an older reused manifest that R3's creation-date filter can miss. For a sliced month reconcile the distinct verified, proven October label membership stamped by that transaction and its count to the receipt's slice count. Use the parent receipt's one `bytes_hot` value. Per-slice original hot bytes are zero by design. Capture each overlapping daily leaf's total relation bytes and compare with any same-surface before figures. Existing precreated daily leaves have a storage footprint, so their Dec 2 size is an upper bound, not measured growth. Keep (b0) open wherever the October proof or daily-growth comparison is incomplete. Record the residual and the missing evidence.
- **December writes (a).** Enumerate leaf OIDs, names, bounds and `pg_total_relation_size` with `pg_partition_tree` joined to `pg_class`, using `pg_get_expr(relpartbound, oid)` for bounds. Use the catalog read to prepare the probes, then repeat the ordered parent/leaf OIDs, names and bounds in the repeatable-read evidence transaction before the prepared probes. Compare the two catalog reads for exact identity before grading. Cover every leaf whose bound could admit a row at or after `2026-12-01 00:00 UTC`, including any default or unexpected leaf. For each such leaf, use `SELECT EXISTS (SELECT 1 FROM ONLY <schema-qualified-leaf> WHERE captured_at >= TIMESTAMPTZ '2026-12-01 00:00:00+00' LIMIT 1)` with the identifier quoted from the catalog. The range bounds exclude older leaves. Grade a daily-row witness only when both the expected name and the exact one-day UTC `captured_at` bound match. Record each parent's eligible and completed probe counts, its daily-row witnesses, and the result for each overlapping non-daily leaf, separately from the R2 census. A changed catalog, missing witness or incomplete probe leaves the parent open.
- **Data Archive re-time.** After the cutover evidence and fresh protected-work/pool check, use the existing authenticated `dt-api` GET for `/api/analytics/data-archive-status` on `rolling_24h`, `rolling_7d`, and `rolling_30d`, one at a time. Record first and immediate repeat per window, UTC/build, HTTP status, result kinds and per-row `timedOut`. Report endpoint wall time against the prior 20 s line and the 30 s client abort. Use the existing pool checks from the Change List. A first call on the serving process is a first observed call; a true cold measurement stays unobserved unless independently available. The 24 s estimate is the budget of the bounded leaf asks. The endpoint wall time is measured separately. Preserve the R3 restart hold and the existing UI protection.

Record actual results in the Progress Report and resolve the Dec 2 reminder with the published evidence. The Nov 29 baseline and §3 acceptance criteria stand as recorded.

### 3c. December 2 results (CC-A, alert `d2fd4dce`)

**Snapshot.** One repeatable-read transaction through `dt-sql`, `now()` = **2026-12-02 06:02:31.760964Z**, closed 06:02:32.369Z with `COMMIT`. Serving build `8f97c294ed705fab920245762183632eec7bad71` (`dist/BUILD_SHA`), the same R3 build as §3a. Catalog identity: the prep catalog read and the in-transaction read listed the same **102** leaves under the six parents, in the same order with the same bounds: six November monthlies and 96 December dailies (16 per parent, Dec 1–16), and no default leaf. The read-only setting was dropped from the `BEGIN` line because `dt-sql` refuses SQL that names it. `dt-sql`'s own database role is read-only.

**R2 / R2C.** R2 returned 0 monthly leaves at or after `2026_12`. Its positive control (the same filter at `2026_11`) returned the six November monthlies.

**R3.** 66 manifest rows created in the prior four days for the six parents. All are `warm` / `active` / `source-count-matched`. The Dec 2 B75 run `9a2f475e` dropped only tables outside the six.

**(b0) October reclamation.** The roll-up fall is the §3a baseline minus the Dec 2 R1.

| Parent | §3a baseline | Dec 2 R1 | Fall | Oct receipt | g = receipt − fall | Dec dailies (upper bound) | g − dailies |
|---|---:|---:|---:|---:|---:|---:|---:|
| `crypto_spot_ticker_snap` | 6,034,489,344 | 3,183,394,816 | 2,851,094,528 | 3,146,555,392 | 295,460,864 | 132,833,280 | 162,627,584 |
| `exit_decision_archive` | 28,909,568 | 17,612,800 | 11,296,768 | 13,443,072 | 2,146,304 | 2,023,424 | 122,880 |
| `macro_feed_archive` | 41,181,184 | 21,553,152 | 19,628,032 | 21,225,472 | 1,597,440 | 1,441,792 | 155,648 |
| `pair_scan_archive` | 11,666,644,992 | 5,730,508,800 | 5,936,136,192 | 6,533,939,200 | 597,803,008 | 324,583,424 | 273,219,584 |
| `signal_eval_provenance` | 12,072,091,648 | 6,064,939,008 | 6,007,152,640 | 6,654,566,400 | 647,413,760 | 334,766,080 | 312,647,680 |
| `xstock_perp_ticker_snap` | 3,793,780,736 | 2,005,475,328 | 1,788,305,408 | 1,974,263,808 | 185,958,400 | 81,461,248 | 104,497,152 |

- **Drop proof: PASS for all six.** No `_2026_10` leaf remains in any of the six partition trees (full census). OCTN, the distinct October labels per parent counted as total / verified / dropped: 1/1/1 for the four whole-month parents, with `original_partition_size_bytes` equal to the receipt. For `pair_scan_archive` and `signal_eval_provenance` it is 31/31/31, sliced, with per-slice original bytes 0 by design. Every drop has a verified, `source-count-matched` manifest row.
- **Magnitude, read literally: NOT MET for any of the six.** Each roll-up fell by less than its October monthly, and in each case the gap `g` is larger than the December dailies that grew in the same interval. That is the tolerance §3 wrote.
- **Residual, measured at the object** (second read, repeatable read, 06:04:56–06:05:09Z). The interval also contains writes to each table's **November** monthly between the Nov 29 baseline and the Dec 1 cutover, and §3's tolerance did not provide for them. Rows in each `_2026_11` leaf with `captured_at` at or after the §3a snapshot, converted to bytes at that leaf's average row size (`pg_total_relation_size` ÷ `reltuples`):

| Parent | Nov rows after baseline | Nov leaf bytes | reltuples | Nov growth (estimate) | (Nov est. + dailies) ÷ g |
|---|---:|---:|---:|---:|---:|
| `crypto_spot_ticker_snap` | 589,131 | 3,050,561,536 | 9,720,674 | 184,882,280 | 1.075 |
| `exit_decision_archive` | 375 | 15,589,376 | 7,059 | 828,165 | 1.329 |
| `macro_feed_archive` | 2,520 | 20,111,360 | 40,596 | 1,248,414 | 1.684 |
| `pair_scan_archive` | 274,075 | 5,405,925,376 | 5,147,978 | 287,807,951 | 1.024 |
| `signal_eval_provenance` | 910,644 | 5,730,172,928 | 16,504,121 | 316,172,403 | 1.005 |
| `xstock_perp_ticker_snap` | 331,485 | 1,924,014,080 | 5,414,341 | 117,794,909 | 1.072 |

  Both terms in this table are estimates: `reltuples` is a planner statistic, and a pre-created daily leaf's size includes its empty footprint. They are superseded by the exact counts below.

**(b0) RULING — Langston, 2026-12-02 (Discord `1577574521781751930`), CC-A concurring; the two deciders §3 names. §3's criterion text is NOT amended.**
> **(b0) PASS on the drop leg. The magnitude leg is VACATED AS UNMEASURED — not failed, and not passed on the November explanation.**

- **Drop leg, as Langston re-derived it.** Each parent holds 17 leaves (the November monthly and 16 December dailies), with 0 default leaves and no `_2026_10` leaf; positive control, the same query returns all six November monthlies. Manifest label `2026-10`: one row each for the four whole-month parents, `original_partition_size_bytes` equal to the receipt (3,146,555,392 · 13,443,072 · 21,225,472 · 1,974,263,808), dropped 12-01 02:25–03:26Z. `pair_scan_archive` and `signal_eval_provenance`: 31/31 each, each set stamped by a single transaction (03:26:30.078505Z and 04:05:48.879535Z). `completeness_basis` control: two older rows read `unverified-legacy`, so the column discriminates.
- **Magnitude leg, exact counts** (Langston derived them; CC-A re-derived them with `count(*)` on each `_2026_11` leaf and they match). November-tail bytes = rows after the §3a snapshot × the leaf's bytes ÷ its exact row count:

| Parent | g | Nov tail, exact | `reltuples` low by | (Nov exact + dailies) ÷ g |
|---|---:|---:|---:|---:|
| `crypto_spot_ticker_snap` | 295,460,864 | 179,397,471 | 2.97% | 1.057 |
| `exit_decision_archive` | 2,146,304 | 796,243 | 3.85% | 1.314 |
| `macro_feed_archive` | 1,597,440 | 1,174,767 | 5.90% | 1.638 |
| `pair_scan_archive` | 597,803,008 | 269,404,528 | 6.39% | **0.994** (short 3,815,056 B) |
| `signal_eval_provenance` | 647,413,760 | 308,159,748 | 2.53% | **0.993** (short 4,487,932 B) |
| `xstock_perp_ticker_snap` | 185,958,400 | 111,843,276 | 5.05% | 1.040 |

- **Why it is not PASSED on the November explanation.** On exact counts two parents fall short. An empty daily leaf is 57,344 B (`pair_scan_archive`) or 16,384 B (`signal_eval_provenance`), so at most 0.92 MB and 0.26 MB of the daily term could predate the baseline. Closing the remaining gap needs late-November rows 1.42% and 1.46% denser than the leaf average, which is inside the 2.5–6.4% noise this instrument carries. The magnitude leg cannot be decided with it.
- **Why it is not a FAIL.** No interval §3 permits excludes the 11-29 → 12-01 writes into the then-live November monthly, which the tolerance never named. All six tables exceed the literal tolerance, and the smallest table shows the largest ratio (1.638): the signature of a missing term, not of a broken drop.
- ⛔ **CONSEQUENCE: nobody may cite (b0) as evidence that the roll-up fall is byte-conserving. It establishes that the October partitions are gone and proven, and nothing about byte accounting.**
- **DISPOSITION: folded into the work in hand** (§9.4 disposition 1). The byte-conservation check moves to the (b) leg (12-30 → 01-04), instrumented per the rider in §3d. No new row, no Kyle slot, no board move.

### 3d. Rider dated 2026-12-02 — NOT an edit to §3

Landed by CC-A at Langston's direction. **Langston CO-SIGNED items 1 and 2 with three amendments and one census addition (Discord `1577584728976924812`, 2026-12-02); all four are folded below as items 3–6 and BIND over items 1 and 2 where they differ.** The rider binds the (b) leg before its 12-30 baseline is taken. Comparator confirmed like-for-like: the receipt is `pg_total_relation_size(child)` (`b75-retention-sweep.ts:558`, taken at `:1311` before export), the same function item 2's census uses.

1. **(b) has no tolerance clause, and it needs one.** Proposed: for each of the six parents, the roll-up's fall from the 12-30 baseline to the 01-04 read is accounted leaf by leaf, as each dropped leaf's 12-30 size minus each surviving leaf's measured growth minus each new leaf's size. **PASS:** each `_2026_11` monthly (and any daily dropped in the interval) is absent at 01-04 and has a verified, proven manifest row whose `original_partition_size_bytes` equals that leaf's 12-30 size. A `_2026_11` monthly takes no writes after the Dec 1 cutover, so its size should not move between 12-30 and its drop. **FAIL:** a dropped leaf is still present, has no verified, proven row, or its receipt differs from its 12-30 size.
   ⚠️ **Stated limit:** the roll-up is the sum of its leaves, so the parent-level accounting balances by construction and cannot fail on its own. The checks that can come out differently are the leaf-level ones: absence, the manifest row, and receipt against the 12-30 size.
2. **Instrument (b) at the LEAF, not the parent.** On 12-30, take a per-leaf census: the §3a query one join deeper, giving `pg_total_relation_size` per leaf under each of the six parents, in one repeatable-read transaction. The 01-04 read repeats it. Every figure is then a before-minus-after on a named leaf, so no term rests on `reltuples`.
3. **A1 — sliced parents (amends item 1; blocking as drafted).** Where the sweep SLICES a parent, every per-slice manifest row carries a literal `0` in `original_partition_size_bytes` (`b75-retention-sweep.ts:1409-1411`, "Langston rev B"); October hit this on `pair_scan_archive` and `signal_eval_provenance` (31/31), and §3c used the run's single `bytes_hot`. Slice mode is decided at run time (`decideSliceMode`), so the clause covers both: **whole ⇒** manifest-row equality as item 1; **sliced ⇒** the receipt is the run's one `bytes_hot`, and the manifest leg is "N of N verified, proven rows, per-slice bytes 0 expected."
4. **A2 — dailies (amends item 1's scope).** "Any daily dropped in the interval" covers only leaves whose upper bound is **at or before the 12-30 census instant**. An open-window daily grows after the census by design: for it the test is receipt ≥ its 12-30 size with the growth accounted, not equality.
5. **A3 — a pre-drop census, T2 (answers the strictness question).** `pg_total_relation_size` counts the FSM and VM forks, and an anti-wraparound or aggressive autovacuum can visit a frozen read-only partition with zero writes, extending those forks in 8 kB steps or truncating trailing empty pages; after the DROP the leaf's `pg_stat_all_tables` row is gone, so such a delta cannot be attributed. ⇒ **Repeat item 2's census (T2) in the hour before the drop run.** Receipt vs T2 stays exact equality; 12-30 → T2 becomes a separately measured drift. **Only if the run time cannot be pinned** is a tolerance used, and then it is block-quantised, never a percentage: |delta| a whole multiple of 8,192 B **and** ≤ that leaf's own fsm+vm size at census, reported with sign and bytes.
6. **Census columns (amends item 2, same transaction):** per leaf, `pg_relation_size(leaf,'main'|'fsm'|'vm')`, `pg_indexes_size`, the toast size, `relpages`, and `last_autovacuum` / `last_autoanalyze`. All are unrecoverable after the drop and are what turn a delta into a decision.
   **Stated limit (item 1) stands as worded:** the roll-up is an identity over its leaves; it tests our arithmetic, not the database, which is why the three leaf legs carry the gate. **DISPOSITION: folded into the work in hand before the 12-30 baseline. No new row, no Kyle slot.**
7. **The November drop run is PINNED to the 2026-12-31 02:15Z sweep, NOT Jan 1 (CC-A, 2026-12-05).** So item 5's T2 census is taken **2026-12-31 01:15–02:15Z**, and the exact-equality leg applies; no tolerance is needed.
   - **Where the time comes from.** The sweep runs from root's crontab on staging at `15 2 * * *`, UTC by its own log stamps. A monthly leaf can be dropped only when `rangeStart < cutoffMonthStart` (`sweep-slicing.ts` `isPartitionEligible`). Here `cutoffMonthStart` is the first day of the month containing `now − hot_retention_days` (`b75-retention-sweep.ts:2285-2286` at `63042551c`).
   - **The retention setting.** All six parents read `hot_retention_days = 30` in `module_constants`, read with `dt-sql` on 2026-12-05.
   - **The arithmetic.** The Dec 30 run's cutoff is Nov 30 02:15Z, so the cutoff month is November and the November leaf is not yet eligible. The Dec 31 run's cutoff is Dec 1 02:15Z, so the cutoff month is December and the November leaf is eligible.
   - **Positive control.** The same rule predicts October's drop on the Dec 1 run. That is what happened: the 2026-12-01T02:15:03Z run (`361cb843`) dropped every October monthly (`b75-retention.log`). The Nov 30 run had not dropped them.
   - **Two conditions to re-check at T2.** First, that `hot_retention_days` is still 30 for all six parents. Second, that the cron line is unchanged. If either has moved, re-derive the drop night first. If the Dec 31 run fails before a parent's drop, that drop moves to a later night. T2 still comes before it, but the gap is then longer than an hour and must be stated.
   - **The Dec 30 06:00Z baseline (`365e6ef5`) is unaffected.** It still comes before the drop. The 01-04 read (`ede55d8b`) is likewise unaffected; by then it is four nights after the drop.

**(a) December writes: PASS.** Every leaf whose bound admits a row at or after Dec 1 was probed: 96 of 96 (16 per parent). All 96 match the daily witness shape (expected name and an exact one-day UTC bound). Rows exist in exactly `_2026_12_01` and `_2026_12_02` of each parent. The later dailies are pre-created and empty. No monthly child `>= 2026_12` exists (R2). The probe was `exists(select 1 from only <leaf>)` without the `captured_at` filter written in §3b. That is equivalent here because every probed leaf's lower bound is on or after Dec 1, so any row it holds is at or after Dec 1.

**Data Archive re-time.** Authenticated `dt-api` GET, one window at a time, as `deploy` on staging, build `8f97c294e`. Wall time is measured on the server around the `dt-api` call, so it includes `dt-api`'s own overhead.

| Window | Call | Start (UTC) | Wall time | HTTP | `timedOut` rows | Result kinds that are not `exact` |
|---|---|---|---:|---|---|---|
| `rolling_24h` | first | 06:07:55.654 | 9.9 s | 200 | 0 of 5 | total: `signal_eval_archive`, `signal_eval_provenance` estimate |
| `rolling_24h` | repeat | 06:08:05.583 | 9.3 s | 200 | 0 of 5 | same |
| `rolling_7d` | first | 06:08:14.913 | 19.8 s | 200 | 0 of 5 | `signal_eval_archive` estimate; `signal_eval_provenance` in-window `lower_bound` |
| `rolling_7d` | repeat | 06:08:34.755 | **20.5 s** | 200 | 0 of 5 | `signal_eval_archive` estimate; `signal_eval_provenance` in-window `estimate` |
| `rolling_30d` | first | 06:08:55.251 | 17.0 s | 200 | 0 of 5 | `signal_eval_archive` estimate + `windowPartial`; `signal_eval_provenance` in-window `lower_bound` |
| `rolling_30d` | repeat | 06:09:12.244 | 14.0 s | 200 | 0 of 5 | same |

All six calls finished under the 30 s client abort, and none reported a timed-out row. `rolling_7d` sat at the prior 20 s line, and its repeat crossed it by 0.5 s. That is within the 24 s ceiling §4 predicted once provenance turned daily. The first call is the first observed call on a process that has been serving since the Nov 28 restart, not a cold measurement.

**Second run, with the pool sampled.** The pool sampler beside the first run ran past `dt-sql`'s 300 s call limit and was refused (alert `3531b282`), so it produced no pool figures. The same six calls were repeated with the sampler split into four calls of about 117 s each:

| Window | Call | Start (UTC) | Wall time | HTTP | `timedOut` rows |
|---|---|---|---:|---|---|
| `rolling_24h` | first | 06:18:04.572 | 8.5 s | 200 | 0 of 5 |
| `rolling_24h` | repeat | 06:18:13.108 | 8.1 s | 200 | 0 of 5 |
| `rolling_7d` | first | 06:18:21.195 | **21.6 s** | 200 | 0 of 5 |
| `rolling_7d` | repeat | 06:18:42.821 | 19.2 s | 200 | 0 of 5 |
| `rolling_30d` | first | 06:19:01.998 | 16.4 s | 200 | 0 of 5 |
| `rolling_30d` | repeat | 06:19:18.438 | 14.2 s | 200 | 0 of 5 |

Result kinds matched the first run's, with one exception: on the `rolling_7d` repeat, `signal_eval_provenance`'s in-window kind was `lower_bound` (the first run's repeat said `estimate`). Over the twelve calls the slowest was 21.6 s (`rolling_7d`), under the 24 s ceiling and the 30 s abort.

**Pool during the second run.** `pg_stat_activity` by `application_name`, sampled 800 times from 06:17:04.8 to 06:24:53Z (about one sample every 0.58 s, four `dt-sql` calls with gaps of about 2 s between them). A sampler, not a trace: a burst shorter than the interval can fall between samples.
- **`dawntrader_diag`:** in use from 06:18:05 to 06:19:32.2, the span of the six calls, and at no other sample. Peak 2 in use of 2 open.
- **`dawntrader_main`:** peak **7 in use of 10 open**, at 06:19:15.5. In the 150 samples inside the calls, the mean was 1.91 in use and 15 samples showed 5 or more. In the 650 samples outside, the mean was 0.24 and 1 sample showed 5 or more. All 88 per-query rows captured at those peaks are trading-engine reads and archive or ticker writes. None is a Data Archive query (0 rows naming `pg_class`, `reltuples`, `pg_inherits` or the archive-status route). The main pool was never full. Why it was busier during the calls is not established here: the sample shows when, not why.

### 3e. December 30 baseline evidence

**Trigger and provenance.** Timer `365e6ef5-e49e-45b1-8045-bf5c8b98535f`, due Dec 30 at 06:00 UTC. OLD Codex confirmed S11 duty and `dt-sql` reported an unlocked status. One read-only repeatable-read transaction started at 06:00:51.359649 UTC, captured snapshot **06:00:51.814216 UTC**, and ended at 06:00:52.371608 UTC with `COMMIT` and exit 0. Serving build stamp `cb572666b8526b8cb81b48d6fb9374c825a29246`. The per-leaf worksheet is unreviewed.

| Parent | R1 roll-up (bytes) | November leaf OID | November leaf total (bytes) |
|---|---:|---:|---:|
| `crypto_spot_ticker_snap` | 6,285,377,536 | 53733 | 3,050,561,536 |
| `exit_decision_archive` | 35,004,416 | 55007 | 15,589,376 |
| `macro_feed_archive` | 48,177,152 | 55163 | 20,111,360 |
| `pair_scan_archive` | 11,411,939,328 | 54635 | 5,405,925,376 |
| `signal_eval_provenance` | 12,282,404,864 | 59524 | 5,730,172,928 |
| `xstock_perp_ticker_snap` | 3,814,465,536 | 53601 | 1,924,014,080 |

- **R2.** Zero monthly leaves at or after `2026_12` across the six parent trees. The same filter at `2026_11` returned the six named November leaves, each bounded from Nov 1 inclusive to Dec 1 exclusive. The census captured 270 distinct leaf OIDs, 45 per parent, including one November monthly per parent.
- **R3.** Zero manifest rows for the six parents with `created_at` after Dec 26 06:00:51.814216 UTC. A separate committed read at 06:01:12.426264 UTC found the known `signal_eval_provenance/2026-09-30` warm, active, source-count-matched row as a projection control.
- **Raw receipts.** [Baseline CSV](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-30/baseline.csv), 59,781 bytes, SHA-256 `e67c6dad3b7b1946b5642bfd7a6e1491331a1ebfc4190f9474dbc6aae5829493`. [R3 control CSV](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-30/r3-positive-control.csv), 234 bytes, SHA-256 `6ba74c2f5f6260b300cdf4ed4ad3160b55affbf0c38e0cefceb379f7489cc32e`.
- **Disposition.** Dec 30 baseline captured. Next is the Dec 31 01:15–02:15 UTC T2 census, then the natural sweep receipt and Jan 4 comparison. The before-sweep figures carry no verdict on §3(b) or §3(c).

### 3f. T2 pre-drop census

**Trigger and provenance.** Timer `a79e3097-966c-4c36-9676-b7333cb3b34d`, due Dec 31 at 01:15 UTC. OLD Codex confirmed S11 duty. Staging reported `dt-sql` unlocked at 01:16:08 UTC. Root crontab line 5 still scheduled `b75-retention-run.sh` for 02:15 daily, with staging in UTC and no timezone override in the crontab. The settings snapshot at **01:16:09.756169 UTC** read six global `hot_retention_days` values of 30 and returned `COMMIT`. These two rechecks retain the Dec 31 drop prediction in §3d item 7.

**Census.** The handover §1b read used the §1a per-leaf worksheet through `dt-sql`, in one read-only repeatable-read transaction. Snapshot **2026-12-31 01:16:33.040566 UTC**, within the registered hour before the sweep, with terminal `COMMIT` and exit 0. Serving build `cb572666b8526b8cb81b48d6fb9374c825a29246` matched before and after the read. The worksheet itself was unreviewed. The census gives 276 distinct leaf OIDs, 46 per parent. It retains all 270 baseline OIDs and adds one Jan 14 daily leaf per parent.

| Parent | November leaf OID | Dec 30 baseline total (bytes) | T2 total (bytes) | Baseline to T2 change (bytes) |
|---|---:|---:|---:|---:|
| `crypto_spot_ticker_snap` | 53733 | 3,050,561,536 | 3,050,561,536 | 0 |
| `exit_decision_archive` | 55007 | 15,589,376 | 15,589,376 | 0 |
| `macro_feed_archive` | 55163 | 20,111,360 | 20,111,360 | 0 |
| `pair_scan_archive` | 54635 | 5,405,925,376 | 5,405,925,376 | 0 |
| `signal_eval_provenance` | 59524 | 5,730,172,928 | 5,730,172,928 | 0 |
| `xstock_perp_ticker_snap` | 53601 | 1,924,014,080 | 1,924,014,080 | 0 |

All six public November leaves have the same OID and exact UTC bounds (Nov 1 inclusive, Dec 1 exclusive) in both reads. All recorded size fields match for those six leaves, including main, FSM, VM, index and TOAST bytes. The six-monthly T2 total is **16,146,374,656 bytes**.

- **Raw receipts.** [T2 census CSV](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-31/pre-drop-census.csv), 60,755 bytes, SHA-256 `eca8262503993e06c31a04df00f82db0adf328140ac6a71370cd228bed8cda49`. [Retention settings CSV](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-31/retention-settings.csv), 420 bytes, SHA-256 `58654e5ad08c80288c5c54fecfa249d2678c4fd23700b763ee87c1779a5440b2`.
- **Disposition.** T2 is captured. After the natural 02:15 UTC sweep, compare each whole-leaf receipt or sliced run `bytes_hot` against its own T2 bytes. Verify completeness and drop evidence before grading §3(b). The Jan 4 comparison stays due.

REVIEWER: `db_t2_census_fresh` · raw census, settings, preflight, serving stamp and baseline · does the T2 receipt establish a comparable census before the scheduled sweep? · checked transaction markers, window, unique leaf identities, both populations and all six November rows · re-derived yes against those receipts.

### 3g. December 31 natural sweep receipt

**Natural run and readback.** The scheduled staging B75 run began at **2026-12-31 02:15:02.430 UTC**, ID **fedec568-4b3d-4f29-97d0-b292fbc0fba4**, and logged DONE at **04:02:38.363 UTC**. The terminal timestamp is the recorded start plus its 6,455,933 ms runtime. The watcher observed the terminal line at 04:02:38.641 UTC and found the identified sweep process had exited. The complete run examined and dropped 14 partitions, with zero failed or held. It reported 23,901,585,408 hot bytes freed across those 14 drops, zero plain archive failures and zero snapshot failures. The [run excerpt](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-31/post-sweep-run.txt) pins the start, the six November drops and DONE to staging log lines 1174–1226. The same excerpt captures the six October drops and DONE from Dec 1 run 361cb843 as the log-reading control.

The bounded read-only repeatable-read worksheet through `dt-sql` captured catalog and manifest evidence in one transaction at **04:02:51.248204 UTC**, with `COMMIT` and exit 0. The worksheet had no prior review. `dt-sql` reported unlocked at 04:02:50 UTC. Serving build cb572666b8526b8cb81b48d6fb9374c825a29246 matched the T2 build and the 04:02:52 UTC readback. Across these six partition trees, the catalog returned **zero November monthly leaves and 270 other leaves**, 45 leaves per parent. It found 31 December daily leaves per parent as the presence control. T2 had directly identified all six November leaves in those trees.

| Parent | T2 leaf OID | Dec 30 baseline and T2 (bytes each) | Run hot bytes (bytes) | Drop mode | Proven manifests | Drop stamp (UTC) |
|---|---:|---:|---:|---|---:|---|
| `crypto_spot_ticker_snap` | 53733 | 3,050,561,536 | 3,050,561,536 | whole | 1/1 | 02:50:09.954329 |
| `exit_decision_archive` | 55007 | 15,589,376 | 15,589,376 | whole | 1/1 | 03:29:57.943464 |
| `macro_feed_archive` | 55163 | 20,111,360 | 20,111,360 | whole | 1/1 | 03:30:04.680936 |
| `pair_scan_archive` | 54635 | 5,405,925,376 | 5,405,925,376 | sliced | 30/30 | 03:29:52.986496 |
| `signal_eval_provenance` | 59524 | 5,730,172,928 | 5,730,172,928 | sliced | 30/30 | 04:02:00.843775 |
| `xstock_perp_ticker_snap` | 53601 | 1,924,014,080 | 1,924,014,080 | whole | 1/1 | 02:31:10.890027 |
| **Six November leaves** | | **16,146,374,656** | **16,146,374,656** | | **64/64** | |

**Accounting.** All six leaves match their own §3e baseline and §3f T2 sizes. For each of the four whole drops, the single November manifest records exactly that leaf's T2 and log bytes in `original_partition_size_bytes`. For each sliced drop, all 30 distinct daily labels, November 1–30 UTC, share the same in-run drop stamp for that parent. The 60 slice rows carry 0 original hot bytes as designed. The log's single `bytes_hot` value for each of the two sliced leaves supplies its contribution to the total. The six drop receipts report 38,203,711 source rows and 1,995,354,297 warm bytes. The 64 rows are warm and active with `source-count-matched` completeness, populated `verified_at` at or before their in-run drop stamp, and manifest row counts summing to each drop receipt's row count.

**Disposition.** The §1c November leaf drop evidence is complete. Section 3(b) remains open through the Jan 4 06:00 UTC roll-up and per-leaf comparison (alert ede55d8b-259d-468c-9f6d-d5b84f9e8f5f). Section 3(c) requires three consecutive nights of daily slices from Jan 1. The #1037 browser and #1281 slot retain their separate gates. The reviewed T2 census is on shared at 4ed4cbb90fdb007fdd8b99abd9e5ae4ae0bf2f66. Timer a79e3097-966c-4c36-9676-b7333cb3b34d was resolved at 02:59:00.353 UTC against that exact SHA after shared readback.

- [Terminal run excerpt](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-31/post-sweep-run.txt), 3,513 bytes, SHA-256 73a7ce2a0dfda52a4f91a40644b012921ae7c1a1a0896faf5ea7b603d98ed8f5.
- [Catalog and manifest transaction CSV](B_DB_SIZE_RELIEF_EVIDENCE/2026-12-31/post-sweep-receipt.csv), 13,897 bytes, SHA-256 2a16f3559164ab6f019f35a7e431c18accc87b41d4476c81693d7978cc840f61.

REVIEWER: db_sweep_receipt_fresh · terminal run excerpt, manifest and catalog CSV, baseline and T2 CSVs · does the receipt prove six scoped November drops, their hot bytes and manifest cohorts? · recounted all 64 manifests, the two full UTC label ranges, the six size matches and the December presence control. The proof covers archive metadata and does not include restoring or rereading object bodies · re-derived yes.

## 4. What is unproven, stated as unproven

- **Observation still open.** December daily writes passed (§3d). The Dec 30 baseline (§3e), Dec 31 T2 census (§3f) and Dec 31 sweep receipt (§3g) are recorded. The Jan 4 comparison and the Jan 30 and Feb 2 excursion reads remain due.
- **The Data Archive panel under sustained load.** The historical browser check kept the tab open 38 s (one fetch and at most one refetch). Per #1037 amendment 7, its acceptance clause is discharged. Row 119 (`B-ARCHIVE-WRITER-LIFECYCLE`, now ANALYST / CC-C per the sprint plan and Dec 23 master-plan transfer) retains the 30 s ungated refetch, the historical 30-day slice cost, the price-liveness main-pool bursts and their pooled-slot-after-client-timeout question, and the writer timeouts. The sampled timing and the recurring bursts establish separate inputs. Their link to the writer timeouts remains unmeasured. The standing browser method and 7-of-10 main-pool abort remain in #1037 amendments 5 and 7.
- The estimates rest on the DROP-only premise. If row deletes are ever added to these tables, the labels must be revisited.
- **Placed on this batch, not built** (Langston, fold-r2 attack (a)): an elapsed-ms record on both arms of the non-daily slice ask, with the partition's `reltuples` beside it, so a skip gate could later be sized from at least 3 points. Not a new row.
- **Input recorded, criterion unchanged (NEW Claude, Discord `1571674926539345951`, KD-84 r7 `c2362762e`):** the RTB pool fix (row 9j, after B-ENTRY-GATE closes) brings back the `rtb_shadow_pool_members` write rate inside this window, at one row per member per cycle. That table is not one of the six, and every PASS/FAIL leg is per table. It affects only the whole-database series, which §3 reads as context only.
- **Post-cutover endpoint timing was measured Dec 2** (§3d, Data Archive re-time). All twelve `dt-api` calls completed. The four `rolling_30d` calls took 14.0–17.0 s, and the slowest call across all windows took 21.6 s at `rolling_7d`. The record includes one-shot wall times and six calls sampled alongside pool use. Sustained browser refetch behavior, cold-process timing and the cause of the concurrent main-pool activity remain open.
- **(b0) is ruled (§3c): PASS on the drop leg, magnitude VACATED AS UNMEASURED.** Byte conservation across the October drop is therefore unproven, and it is not to be cited as proven. It is tested next on the (b) leg under the §3d rider.
- **`reltuples` runs 2.5–6.4% below the exact row count on these six November partitions** (§3c, exact table). Any leg sized from it inherits that error, which is why §3d instruments (b) per leaf by size, with no row-count term.

## 5. Governance files changed so far (Step 10, 2026-11-15 onward)

`STORAGE_POLICY.md` · `SYSTEM_IMPACT_MAP.md` · `SYSTEM_MANUAL.md` · `RUNNING_ISSUES.md` (`#688` closed into this batch; `#1037` amendment 7) · `PRE_LIVE_SPRINT.md` (`B-DAILY-CUTOVER-SWEEP` struck as absorbed) · `BATCH_CATALOG.md` · `PHASE_HISTORY.md` · `CHANGES_AND_FIXES.md` · `SPRINT_TO_LIVE_PLAN.md` (row 5c) · `CC_A_SESSION_TASK_LIST.md` · this report. The full tier ledger is in the Step-10 governance commit message (`e25e75dcb`), and is transcribed into the completion report at conversion. **Correction to that ledger (Langston, Step-10 ruling):** its `GOVERNANCE_EXCEPTIONS.md` row said `N/A`. It was REQUIRED this turn: the line-36 `open` row's body was stale (it still read Step 7 of 11). It is amended in the next commit; the verdict is ✅, "row 36 body re-stated to the observation state, window end 2027-02-03". Also amended there: plan row 5c's item cell, whose carried figure was stale (the two named tables measure 12,577 MB today and the six 17,494 MB).

**Closeout carry.** Retire the B-DB-SIZE-RELIEF `open` exception in the close commit before resolving `97e17da3` or `7e9eeb2a` (Langston `1571409065979150497`). The #1281 scope follow-up has passed code review and awaits a PM-cleared deployment after Jan 6 21:17 UTC. The Dec 30 baseline build predates that follow-up. At each of its three Step 7 reads (tiering, liveness and cold rotator), pin the checkout against the deploy record and verify the six `DATA_LIFECYCLE_SCOPE_SQL` uses in the tree actually run (review carry `dd5f44da0`, Langston `1586698308233994251`).
