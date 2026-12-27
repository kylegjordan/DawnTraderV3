# T-W20C-SCALAR-LEG — AS-OF BAR REBUILD: PRE-REGISTRATION DRAFT r0

> **Status: DRAFT for Langston, offline, written 2026-12-27 before any rebuild data exists.** Not approved. Nothing here runs before PM's go after Dec 30 (PM, 14:33Z). Row 107 stays at Step 9.
> Whether this is row 107 work or new work, and whether row 107 pauses instead, is PM's question 4, answered jointly by NEW and Langston after ANALYST's count. This document supplies the read plan either answer needs.

## 1. The question
When the replay is fed each decision's bars **as they stood when the decision was made**, rebuilt from the revision ledger instead of read from today's store, does it reproduce the live VTS xStock decisions at the floor?

**Why the rebuild is needed (evidence, not motive):** run F and its re-replay G graded 70 and 25 on the same 1,060 rows. The only thing that differed was when the store was read. The store's bars change after the decision, and not monotonically: 13 bars were fed fuller, then thinner, then fuller to decisions at different times (change list, "THE 64 REGRESSIONS").

## 2. Object and population, fixed now
- **Sample:** run 2b's extract (`sample.csv`, 2,000 drawn rows, VTS lane, xStock, decisions Dec 14-22). Not redrawn. Every number below is counted against these 2,000.
- **Code:** the replay, grader and hash check as they are at the ref the run is cut from. Only the bars input changes.
- **Ledger:** `xstock_bar_revision_event` (`drizzle/migrations/2026-10-14-b-xstock-bar-availability-capture.sql:46-86`), read from the B75 warm archive with `server/scripts/b75-rehydrate.ts` (or from hot storage where a label is still hot), one arrival-day label at a time.

## 3. The as-of rule
For a decision with `captured_at = d` on symbol `s`:
1. **Eligible revisions:** rows with `symbol = s`, `visible_by IS NOT NULL`, `visible_by <= d`. A revision with `visible_by` null (uncertified; the table's CHECK at `:81-86` ties it to no certificate) has no visibility time, so it can never be eligible.
2. **Winner per bar:** for each `interval_begin`, the eligible revision with the greatest `visible_seq`. Two eligible revisions with the same `(interval_begin, visible_seq)` **refuse the row** (`asof-tie`); no tie-break is invented.
3. **The window:** the newest `min(settled_bar_count, 240)` bars with `interval_begin <= settled_bucket_ts` that have a winner. Fewer than that are `asof-short` (the rebuild's own `history_unavailable`).
4. **Values:** OHLCV of the winner, rendered through the archiver's recipe v1 (`signal-eval-archiver.ts` `settledWindowHash`), then hashed and compared with the row's `settled_window_hash` exactly as now.
5. **Not used:** `projection_applied` (true on 2,746,154 of 2,746,154 rows, Langston's measurement; it separates nothing), `observed_winner_revision_id`, `exchange`. If several `exchange` values occur for one bar, the run **refuses** and comes back for a ruling rather than picking one.

## 4. The read plan
- **Which labels:** labels are arrival days (`arrived_at`), and a bar's revisions can arrive on later days than the bar itself. For each row, the labels needed are **every arrival day from the day of the oldest bar its window could reach, through the decision day**. The union across rows is the read set. The window's reach is not known before reading (it depends on which bars have winners), so the run walks **backwards one label at a time** from Dec 22 until every row's window is complete, or a row reaches the ledger's first label (2026-10-15, the archive manifest's first row).
- **One later label, as a fence:** the label after each decision day is also read, only to show that no revision in it has `visible_by <= d` for any row decided that day (control 5).
- **Expected size, an estimate and labelled as one:** a 240-bar window reaches a median of about 9.5 calendar days back, and at most 77 (STRK/USD, run 2b density; change list, warm-up r2). So the read set is about Dec 4 to Dec 23 for most rows (about 20 labels, each 116-127 MB compressed and 0.85-0.92 M rows for Dec 15-18), reaching toward Oct 15 only for the sparse tail. A label is read once and used for every row.
- **Handling:** on staging as `deploy`, at low priority, into a private 0700 folder, with the main pool checked before each label under PM's pool rule. Files are deleted once the result is recorded. Nothing is written to the database; the manifest is only SELECTed.

## 5. Controls, in run order
| # | control | passes when | if it fails |
|---|---|---|---|
| **C0** | **each label read back** | restored row count = manifest `row_count`, and sha256 = manifest `checksum` | that label's rows count as `restore-failed`, **the only permitted exclusion** (Langston). Rows needing that label are counted, never silently dropped |
| **C1** | **no-cutoff rebuild equals today's store** | the rule with no `visible_by` cutoff (latest `visible_seq` overall) reproduces leg R's stored bars on every key the ledger covers | the rule does not describe how the store picks its winner: **stop, no grade** |
| **C2** | ★ **as-of reproduces what decisions were fed, on rows revised after their decision (the gate, Langston)** | (a) the 13 back-and-forth bars: as-of at 12-21 02:56Z gives the fuller version and at 12-22 06:53Z the thinner (ARKG/USD 12-21 02:00Z volume 6,338 then 400), and likewise for the other 12; (b) the 64 rows that matched on the Dec 24 read and not on Dec 27: all hash-match under as-of; (c) the 30 that matched only on Dec 27: all hash-match under as-of | as-of state does not equal what the decision was handed, so **stop, no grade, and row 107 parks behind `#707`** (its fidelity question, CC-C) |
| **C3** | **mismatch arm** | one revision's volume changed by +1 in a copy turns exactly the rows whose windows hold that bar into mismatches (as run H did) | the hash check cannot fail on this path: stop |
| **C4** | **visibility ordering** | `visible_by >= arrived_at` on every revision read, and `visible_by` rises with `visible_seq` within each bar (it did on all 1,621 multi-revision bars of the Dec 5 read) | if `visible_by < arrived_at` occurs, later labels can hold revisions visible earlier: widen the read to every later label up to the run date before grading |
| **C5** | **no look-ahead** | per row, no winner has `visible_by > d`, and the fence label after each decision day adds no eligible revision | stop |

**What C2 settles that nothing else does:** the archived hash is taken over the bar array the decision was handed (`buildBarProvenance`, `signal-eval-archiver.ts:420`), not over the store at that moment. The as-of rule rebuilds the store. The two are equal only if the decision's bars came from store state at that time. C2 tests this directly, on bars known to have changed. **Owed before the run, a source read:** which array the xStock VTS decision is handed on the path that archives it (`vts-runner.ts`, the `generatePhase10Signal` call site with its `ohlcData`) and where that array is filled from. A source that is not the store predicts that C2 fails.

## 6. Counting and grading
- The funnel keeps the harness's stages and adds the rebuild's own: `restore-failed`, `pre-ledger` (window reaches before 2026-10-15), `asof-tie`, `asof-short`. Each is counted, never folded into another. **`pre-ledger` is a limit of the ledger, not a restore failure. It is counted and not graded. Langston to rule on whether that is acceptable under his coverage rule.**
- **Grade:** unchanged. Graded = hash-match, input-agree, replayed, settings-same; floor 300 per cell; `k` = graded rows that disagree; verdict from the harness's own `grade`.
- **Expected graded rows, a range and not a prediction.** Lower bound: 0 (C2 fails, or the ledger cannot place most bars). Upper bound: about 1,750 (all 2,000 drawn assembled, times the 70/80 input-agree share seen where a hash matched in run F). The gap is exactly what C2 and the funnel measure, so no point estimate is registered.

## 7. Decision rule, fixed before any rebuild exists
- **C0-C5 all pass, graded >= 300 in each cell:** the harness verdict is row 107's parity result.
- **C0-C5 pass, graded < 300:** `UNDER_FLOOR` stands, with the shortfall attributed stage by stage from the funnel above. No second sample is drawn to reach the floor without a new pre-registration.
- **C1, C2, C3 or C5 fails:** no grade. The reason is recorded and row 107's parity objective goes to Kyle via PM: park behind `#707`, or drop it.

## 8. Where the code lives
A new offline module beside the harness (`server/scripts/w20c/`). It reads restored label files and writes a `bars.csv` per row window in the format `replay.w20c.ts` already loads, plus the new funnel counts. It does not touch the bar aggregator, `previewAvailableXstockOHLC` (Langston sent that route back: it returns today's winner), app code or the database. Its tests carry the five controls as fixtures, including the ARKG/USD back-and-forth case.

## 9. Not established by this draft
- That the decision's bars came from store state (C2 and the owed source read).
- That `visible_by` is the moment a reader could first have seen a revision, rather than a certificate time set later. If it is set later, C2(a) separates the two, because the fuller version was fed before the thinner.
- The read cost beyond the estimate in §4.
