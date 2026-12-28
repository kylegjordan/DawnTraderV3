# B-ARCHIVE-WRITER-LIFECYCLE — SCOPE (r4)

change-class: non_architecture

- **Batch:** `B-ARCHIVE-WRITER-LIFECYCLE`, `SPRINT_TO_LIVE_PLAN` row 119 · owner CC-C (Analyst Claude; moved from CC-B by PM 2026-12-23 09:26Z, `3c9f7334a`) · reviewer Langston (S10, KD-254)
- **Why now:** an approved early-start row (KD-215). Row 119a `B-TICKER-OUTAGE-HOLD` (CC-A, KD-104) cannot start until this batch fixes `#1032`.
- **STEP 1 APPROVED TWICE — on r2 at 10:01Z (`1585235824528855071`, C-1 to C-6, §9; r2's additions reviewed) and on r1 at 09:50Z, 2026-12-23 09:50Z (`1585233172961038398`), with C-1 to C-5 (§8).** r3 folds the ruling. r4 folds the r2 ruling (§9). Where both rulings speak to one point they agree.
- **r2 (2026-12-23):** §4 provenance completed per PM's step check — bar-writer tier-1 entry, completion reports, former filenames, introducing commits quoted for the drain and B70. Also: the `#705` shutdown late-arrival item folded into OBJ-3, and Langston's 09:46Z placement of `#1082`'s connect-timeout retry recorded in §6.
- **Code ref read:** `3c9f7334ab5800b301238cd0c0fce55e5f5d3001`, clean tree. Every `path:line` below is at that ref.
- **Edge-finding method:** N/A. No trading number, gate, threshold or score changes; these writers record market data and decision records for later study.
- **KD-207 r4:** declared at Step 2 (`outcome-neutral` or `epoch-resetting`, with streams and cells named). Expected: outcome-neutral, since no decision input changes.

---

## 1. What the batch is for

The archive writers save market data (one-minute bars and price snapshots) and decision records in batches every 5 seconds. Their failure, retry and shutdown paths still have edges where rows are saved twice, a buffer grows without limit, or rows are lost at a restart without a page. This batch closes those edges for the three writers:
- the **bar writer** (`passive-archive/ohlc-batch-writer.ts`);
- the **ticker writer** (`passive-archive/ticker-batch-writer.ts`);
- the **B70 decision-record writer** (`data-archive/archive-batch-writer.ts`).

It also closes two scheduled reviews homed at this Step 1 (`#1036`, `#1037`).

## 2. Inputs, re-read at the ref (what still stands)

| input | ledger | still stands at `3c9f7334a`? |
|---|---|---|
| Ticker writer re-inserts already-saved chunks after a later chunk fails, plus the crash ceiling on the re-buffer | `#1032` + rider 2026-11-16 | **Yes, unchanged.** `ticker-batch-writer.ts:128` empties the buffer before the write; the transient catch puts the **whole** batch back with `buf.unshift(...rows)` (`:176`), committed chunks included. Langston's 2026-11-16 measurement on Node v20.20.0: a 125,000-argument spread throws `RangeError`. |
| Leg 1: the database connection wait has no limit | `#1034` | **Discharged by `B-DB-POOL-GUARD` P3** (`server/db.ts`: `connectionTimeoutMillis: 10_000`, `statement_timeout` 25 s, `idle_in_transaction_session_timeout` 60 s). pg-pool's acquire-timeout text is classified transient (`ohlc-batch-writer.ts`, `isTransientWriteError`, the `timeout exceeded when trying to connect` arm). Commit `2b66b53d3` is an ancestor of the deployed `bf656884c` (checked 2026-12-23). ⚠️ This bounds each connection *acquire*, not a whole flush: every 1,000-row chunk acquires again and can then run up to the 30 s client query timeout, so a flush's total time grows with its chunk count. That matters for OBJ-3. Closed at Step 10 with these citations. |
| Leg 2: the buffer cap holds only in the transient catch | `#1034` | **Partly.** The xStock bar buffer is bounded at intake (`ohlc-batch-writer.ts:800-807`, `B-XSTOCK-INTAKE-SELF-RECOVERY`). The other three bar classes push with no cap (`:809`), and so do all four ticker classes (`ticker-batch-writer.ts:121`). In both writers the cap is enforced only in the transient catch (`ohlc-batch-writer.ts:1113-1123`, `ticker-batch-writer.ts:177-186`). |
| Leg 3: the shutdown drain can be cut off | `#1034` + 11-16 re-citation | **Yes, moved.** The drain is now the first step of the one shutdown owner that reaches `process.exit` (`server/index.ts:1722-1723`). It still has no deadline (`ohlc-batch-writer.ts:1192-1251`), and PM2 kills at `kill_timeout: 10000` (`ecosystem.config.cjs:36`). A budget constant already exists: `SHUTDOWN_BUDGET_MS = PM2_KILL_TIMEOUT_MS - 500` (`xstock-bar-availability.ts:453-455`). Today it bounds only the failure trace. |
| The drain's other pages are fire-and-forget | `#1034` item 2026-11-16 | **Yes.** Only `alertShutdownResidue` is awaited (`ohlc-batch-writer.ts:1229`). The pages reachable from the final flushes are still `void`: `alertPermanentWriteFailure` (`:1091`, ticker `:172`), `alertWriterShed` (`:1123`, ticker `:185`), `alertXstockBufferFailStop` (`:806`, `:1112`). |
| The B70 writer has no shutdown flush at all | `#1034` item 2026-12-23 | **Yes.** `stopArchiveBatchWriter` (`archive-batch-writer.ts:305`) has only test callers. `server/index.ts`'s shutdown handler (`:1712-1785`) never calls it. |
| Writer-side remainder of the panel/pool review | `#1037` (am.5-am.8) | **The review is homed here** (HOME line, §9.4 #4); see OBJ-7. |
| Unroutable bar drops its whole chunk | `#1036` | **Scheduled review homed here** (HOME line, §9.4 #4, "Step 1, owner CC-C"); see OBJ-6. *Not listed in PM's brief; found by searching the ledger for the batch id.* |
| Connect-timeout keep rule for the B70 writer | row 120 scope OBJ-7 → here (Langston r2 Ask 1, `1585215196673212417`) | see OBJ-8. |
| Rows arriving during the final flushes are lost at exit (about 2 s of ticker snapshots per restart) | `#705` item 2026-11-16 (CC-A; Langston `1571904974428831926`) | **Yes.** Its disposition: "the shape (stop the crypto and futures feeds before the final flush, as the equity-spot one already is) is decided when this issue's writer work is next slotted" (`RUNNING_ISSUES:3997`). That is this batch, so it folds into OBJ-3. CC-A owns the item, so its fold-in is agreed with CC-A at Step 2. |
| Transient retry has no backoff | `#1082` | Its home is `PHASE_19_PLAN` row `3b.h-9`. That plan is becoming history, and the row has no `SPRINT_TO_LIVE_PLAN` row. See §6, Q1. |

**Out of scope:** `#1062` (moved to `B-DB-POOL-GUARD`, KD-2) · the `#705` network-retry item, which is fixed (live `ecbdf882e`). Its late-arrival item is in scope, above (`B-ARCHIVE-NETWORK-RETRY`, KD-97) · `#1072` (narrowed to row 118 `B-RECORDER-BOOT-SET`; its row-119 disposition is superseded) · the drain order inside the B70 flush (row 120 `B-ARCHIVE-FLUSH-DRAIN-ORDER`).

## 3. Objectives (each with its verification)

**OBJ-1 — the ticker writer removes rows only after their chunk is written (`#1032` + rider).**
- A row leaves the ticker buffer only after the INSERT for its chunk succeeds.
- A transient failure on chunk *k* leaves chunk *k* and later chunks at the front of the buffer. Nothing is put back, so there is no spread of the buffer, at any size.
- Because the rows now stay in the buffer during the write, two flushes of one class must never read the same rows. **This can happen today:** the ticker timer fires every 5 s with no in-flight guard (`ticker-batch-writer.ts:234-241`), the writer has two slots, and `tickerInFlight` only tracks flushes (`:223-230`). The ticker writer gets the bar writer's per-class single-flight (`ohlc-batch-writer.ts:886-895`), or an equivalent, decided at Step 2. The retry-path shed, which removes from the front, must not shift rows that an in-flight flush is counting on.
- A PERMANENT error drops the failed chunk. Whether it also drops the not-yet-attempted chunks after it (as the bar writer does today: "up to N rows dropped") is a Step 2 decision, and the page states the count either way.
- *Verification (unit):*
  - With chunk 2 failing transient, chunk-1 rows are inserted exactly once across the two flushes, and the rows of chunks 2+ are inserted once, on the retry.
  - A mutation that restores the pre-write splice fails the test.
  - A transient failure on a 150,000-row flush does not throw. The spread's size is the drained batch, which today is the whole buffer (`:128`), and the 50,000 cap applies only after the spread (`:177`).
  - Two overlapping timer ticks on one class insert disjoint rows.
  - Fixtures are sized to the real population (a 5-second xStock ticker flush), read at Step 2.
- ⚠️ **Residual stated, not fixed here:** a connection that drops after the server committed a chunk (`connection terminated`, `ECONNRESET`, both transient) re-offers a chunk that may already be saved. The ticker key `(captured_at, symbol, id)` with a serial `id` stores that as a silent duplicate. Deciding which errors are safe to retry is `#1082`'s count-once note (§6, Q1).

**OBJ-2 — every writer:class buffer is bounded at intake, not only on retry (`#1034` leg 2).**
- The four ticker classes and the three non-xStock bar classes enforce their bound when a row arrives, with the existing counted, logged and paged shed (`alertWriterShed`, resolve-only).
- The xStock bar class keeps its own intake refusal, unchanged.
- The bound stays per writer:class, so row 119a can raise the xStock ticker hold on its own.
- Which policy applies at intake for these seven classes is a Step 2 decision: drop the oldest, which keeps today's retry-catch semantics, or refuse the newest.
- *Verification (unit):*
  - Pushing past the bound while a flush is held in flight keeps the buffer at the bound, counts the excess and raises one shed page per latch window.
  - A mutation that removes the intake check fails the test.

**OBJ-3 — the shutdown drain has a deadline inside PM2's kill window (`#1034` leg 3).**
- The bar and ticker drain stops waiting at a deadline taken from the existing `SHUTDOWN_BUDGET_MS`, not a new constant, leaving room for the steps that follow it in `shutdownHandler`.
- At the deadline it counts what is still held, including rows spliced into a flush that has not finished, awaits the residue page, and returns.
- Bar and ticker rows from the crypto and perp feeds keep arriving during the drain, because only xStock intake and the equity archiver are stopped (`ohlc-batch-writer.ts:1210-1212`). This is `#705`'s 2026-11-16 item. Its recorded shape is to stop the crypto and Kraken-futures feeds before the final flush, as the equity one already is. Step 2 confirms that shape, or counts post-mark arrivals as residue, so that no row is lost at exit uncounted.
- The xStock writer handoff still refuses on xStock residue (exit 1 with the lifecycle trace), as `B-XSTOCK-BAR-AVAILABILITY` designed. The deadline changes **when** the drain gives up, never what a clean handoff means.
- *Verification (unit):*
  - With an INSERT held forever, the drain returns within the deadline, the residue page carries the held count, and `shutdownHandler` reaches `process.exit`.
  - A normal drain is unchanged.

**OBJ-4 — every page the final flushes can raise is awaited, inside the deadline (`#1034` 11-16 item).**
- During the drain, a permanent failure, a shed and the xStock fail-stop each await their page, bounded by OBJ-3's deadline, instead of a `void` raise that races `process.exit`.
- Outside the drain they stay fire-and-forget, as now, so the 5-second timer is never held by a page.
- *Verification (unit):* a permanent failure on the final flush produces an awaited page before the drain returns. A mutation back to `void` fails the test.

**OBJ-5 — the B70 writer is flushed at shutdown (`#1034` 12-23 item). Follows row 120 (§5).**
- `shutdownHandler` stops the B70 timer, waits out any flush in flight, then flushes in a loop until the buffers are empty or OBJ-3's deadline arrives.
- The loop is needed because row 120 caps one flush at 5,000 rows per slot acquisition.
- Rows still buffered at the deadline are counted, reported once to the outcome listeners as lost (so the two capture ledgers do not leave them `pending` forever), and named in one awaited page.
- Whether that loss gets its own cause (`shutdown`) or reuses `flush_failed` is a Step 2 decision that keeps the ledgers' `complete` rule intact.
- *Verification (unit):* a 12,000-row backlog drains fully inside the deadline. A held INSERT leaves a counted residue, with exactly one lost outcome per residue row and none for written rows.

**OBJ-6 — `#1036` scheduled review: the unroutable bar (decide).**
- The options from the issue:
  - (a) a partition-routing check in the frame guard;
  - (b) the writer isolates the unroutable row instead of dropping its chunk;
  - (c) no work.
- **Proposed: (c), withdrawn with citations.**
  - An out-of-range bar is a PERMANENT error, so the bar writer drops that snapshot and **pages** (`alertPermanentWriteFailure`, `ohlc-batch-writer.ts:1091`). That is loud, not silent.
  - The one rolling-partition table (`crypto_perp`, daily) is monitored: `b74-create-daily-partitions.ts` keeps 14 days ahead, and `b-storage-archival-health.ts` alerts below 4 days of runway.
  - ~~A seconds-for-milliseconds change on a feed would page on every flush~~ **(refuted, C-1).** The permanent page latches for 6 h per writer:class (`ohlc-batch-writer.ts:537-539`, `ALERT_RE_ARM_MS` `:172`), and the latch clears only on a successful flush (`:1057`), which a persistently unroutable class never has. So a broken feed pages **once**, critical and resolve-only, and stays visible until someone resolves it. That is the corrected basis for (c): loud and unresolved, not repeated.
  - Option (b) would add per-row retry machinery to the bulk upsert to protect against an event never yet observed.
- *Verification:* Step 2 confirms the permanent page fires for a "no partition" error on a non-xStock class (unit, real error text from the issue), and re-reads the partition runway.

**OBJ-7 — `#1037` scheduled review: the writer side, dispositioned piece by piece.**
- **Panel counts:** done (`B-DB-SIZE-RELIEF`, am.5/am.7; live `84eeb168e`).
- **Drain order inside the B70 flush:** row 120.
- **B70 shutdown flush:** OBJ-5.
- **Pool headroom for writers** (the third guard): owned by CC-A's reopened item on `B-DB-POOL-GUARD` (`RUNNING_ISSUES` 2026-12-23, "the carried reopen condition has fired"). That item has the measurement planned. No code here.
- **am.6's question,** whether an abandoned liveness read keeps its connection, **answered from the code.**
  - pg-pool 3.7.0 `Pool.query` releases the client only in the query's own callback (`node_modules/pg-pool/index.js:417-425`). The race in `server/asset_classes/xstock_spot/price-liveness.ts` abandons only the await (`:171`, timer cleared at `:184`).
  - So the connection stays checked out until the statement ends. If the race gives up while the query is still waiting for a connection (up to 10 s), the query then runs anyway. The hold after the caller leaves is therefore bounded by roughly 10 s of acquire wait plus the 25 s `statement_timeout`. If the server does not honor that setting, the 30 s client query timeout releases the connection with an error, and the server statement may continue. Whether the connection string or a pooler overrides `statement_timeout` is checked at Step 2.
  - The drizzle hop (`db.execute` → `Pool.query`) is to be confirmed at Step 2.
- **am.8** (pool waits naming the xStock scanner's ticker read, since 2026-12-19): same owner as the pool headroom item. This batch takes no code for it unless that look finds the writers are the cause.
- ⇒ `#1037` closes at this batch's close with these citations.
- *Verification:* Step 2 confirms the drizzle hop and CC-A's agreement that the headroom and am.8 measurements sit on his item, recorded on `#1037`.

**OBJ-8 — the B70 writer keeps rows on a connection-acquire timeout (row 120 OBJ-7, moved here).**
- A pg-pool acquire timeout (`timeout exceeded when trying to connect`) happens before any statement runs, so no row of that chunk can have been written.
- The B70 writer keeps those rows buffered, as row 120 keeps them on its own slot timeout, instead of reporting them `flush_failed`.
- Only failures proven to come before the statement are kept. Anything after a statement started stays `flush_failed`, because a commit cannot be ruled out, and each row is counted once.
- *Verification (unit):* an acquire timeout on chunk 1 leaves every row buffered with no lost outcome, and the next flush writes each row once. An error raised after the statement started still reports `flush_failed`.

## 4. Provenance (1.b)

**Ticker writer flush (tier 1; behaviour changes).**
- Built by B74 `ce4a7e408` (2026-05-01). The commit, quoted: *"Continuous 1-min OHLC + ticker-snapshot capture … NO signal-pipeline impact, NO admission gates, NO consumers in v1 — pure passive accumulation."*
- Its original catch logged `flush failed (${rows.length} rows dropped)`: log and drop (`git show ce4a7e408:server/services/passive-archive/ticker-batch-writer.ts:116-118`). The splice before the write was harmless then, because a failure dropped everything anyway.
- The retry that turned it into a duplicate came from `F-G-1` `68c7a72db` (2026-08-28), which re-added the whole batch.
- The bar writer was moved to remove-after-write in the `F-G-1` reopen (P1). The ticker writer was not; that is `#1032`.
- **Disposition (2):** relevant, needs updating to today's intent. "Keep and retry" (KD-97) requires removal only after the write.

**Bar writer (tier 1; its intake bound, retry-catch shed and drain pages change).**
- Built by B74 `ce4a7e408` with the ticker writer. That commit lists a *"Wrapper-layer 2-slot semaphore in each batch writer"* and *"5-second batch flush windows"*, and its catch was log and drop.
- `F-G-1` `98640f00a` added retry, the bound and the pages. Quoted: *"Transient means the rows would likely succeed later -- deadlock, pool-slot timeout, dropped connection -- and those are retained. UNKNOWN ERRORS ARE PERMANENT BY DEFAULT, deliberately."* And on the bound: *"A bound that drops quietly is the defect; a bound that drops loudly is the design."*
- The `F-G-1` reopen P1 moved it to remove-after-write. `B-XSTOCK-INTAKE-SELF-RECOVERY` bounded xStock at intake. `B-ARCHIVE-NETWORK-RETRY` widened the transient family.
- `F-G-1`'s completion report §4 deferred exactly this batch's edges, *"the unbounded checkout, the in-flight buffer cap and the shutdown drain (`#1034`)"*, to `3b.h-8`, which became row 119.
- **Disposition (2):** keep the design. Move the bound to intake for the three non-xStock classes, and await pages during the drain. The loud-drop policy is unchanged.

**Shutdown drain (tier 1).**
- `drainArchiveBuffersForShutdown` came out of `F-G-1` OBJ-9. Its first commit is `98640f00a` (2026-08-28), quoted: *"#918 FIXED IN THE SAME PLACE. stopBatchWriter was exported, documented as draining pending buffers, and called by nothing -- the live shutdown handler stopped at stopVTSRunner."* The commit then factored the drain out (`773e1a21f`, `01b54cf03`).
- `F-G-1`'s report: *"#918's measured impact is NIL at n=4. It ships because wiring an existing function into shutdown is trivially correct."* A deadline was never part of that intent. It was moved into the one shutdown owner that reaches `process.exit` by `B-XSTOCK-BAR-AVAILABILITY`, whose comment at `server/index.ts:1718-1721` explains why.
- `B-ARCHIVE-NETWORK-RETRY` added the awaited residue page (C-1).
- **Disposition (2):** add a deadline and await its pages; keep the owner and the order.

**B70 writer stop (tier 1).**
- `stopArchiveBatchWriter` was written by B70 `0dc7c470b` (2026-05-05), whose message reads: *"Generic per-table buffered writer mirroring B74 pattern … Bounded queue (default 50k) with drop-OLDEST + [B70][ARCH][OVERFLOW] log."* The message mentions no shutdown. The function sits at `0dc7c470b:server/services/data-archive/archive-batch-writer.ts:211`, and its only callers have ever been tests.
- B70's scope states the failure mode as *"log + drop, never block the live path"* (`BATCH_70_SCOPE.md:108`). `BATCH_70_COMPLETION_REPORT.md` holds no shutdown or `stopArchiveBatchWriter` entry (grep for `shutdown|stopArchiveBatchWriter|SIGTERM`, no hits; the same grep finds hits in `F_G_1_COMPLETION_REPORT.md`, so the instrument works).
- **Disposition (3):** disconnected, should be reconnected, through the existing shutdown owner and bounded like the other drains.

**Second shutdown handler (tier 2).**
- `boot_orchestrator.ts:51` also listens for SIGTERM and only calls `stopVTSRunner()`. It does not exit, so it cannot cut the drain off.
- The System Manual's "Graceful Shutdown" chapter (§23) and BUG-015 describe an older handler: the wrong lines, an ML service step, and no archive drain. That is a **governance gap**, corrected at Step 10. This batch changes no behaviour there.

**Corpora searched:**
- `RUNNING_ISSUES` (by batch id, file names and `#1032`/`#1034`/`#1036`/`#1037`/`#1082`/`#1072`);
- `BATCH_CATALOG` (`ticker-batch-writer`, `drainArchiveBuffersForShutdown`, `stopArchiveBatchWriter`, the batch id);
- `history.mjs` on `ticker-batch-writer.ts`: 14 commits, 6 batches, 5 unattributed `F-G-1` commits;
- **completion reports** citing the three writer files or the drain: `BATCH_69`, `BATCH_70`, `BATCH_74`, `BATCH_79_0e`, `BATCH_B_NEW_53`, `B_NEW_35`, `B_OHLC_FRAME_GUARD`, `F_G_1`, and `B_ARCHIVE_NETWORK_RETRY` (that one by `#705`/`#1032`, not by file name). The two that bear on intent are quoted above. `B_ARCHIVE_NETWORK_RETRY` §2 is the source of the late-arrival item;
- **former filenames: none.** `git log --follow --diff-filter=R` shows no rename for any of the three writer files. Each was born at its current path (`ce4a7e408` twice, `0dc7c470b`);
- `git log -S` for the pre-write splice;
- System Impact Map (bar writer entry, lines 559-564; B70 row 2, line 2400; ticker row 5, line 2527);
- System Manual ("Writer pipeline", 12383; "Graceful Shutdown", 8328; BUG-015, 7606).

`bridge/canonical/`: not required, since every component here postdates the 2026-01/02 governance change.

**Fresh reader:** `REVIEWER: claim-only · three claims (#1032 duplicate + crash ceiling; no unbounded connection wait; liveness hold bound) plus hazards for remove-after-write · 5 hits (same-class ticker overlap today; per-chunk re-acquire; the hold tail beyond 25 s; feeds still running during the drain; permanent drops later chunks) · re-derived y (each at the cited line at 3c9f7334a; deploy ancestry checked)`.
**NOT RE-READ:** the OBJ-6 (c) claims about partition runway (`b74-create-daily-partitions.ts:41`, 14 days; `b-storage-archival-health.ts:99`, 4 days) were checked at the constants only. Their schedule and live state are read at Step 2.

## 5. Order with row 120 (same file)

Row 120 `B-ARCHIVE-FLUSH-DRAIN-ORDER` (CC-C, Step 2 at Langston) rewrites `flushTable` in `archive-batch-writer.ts`: it takes the slot first and caps rows per acquisition. OBJ-5 and OBJ-8 edit the same function and the stop path.
- **Proposed order:** this batch's B70 work is written **on top of row 120's code**, after row 120 clears Step 4. OBJ-5 depends on row 120's per-acquisition cap (the loop), and OBJ-8 extends row 120's keep-on-slot-timeout path.
- OBJ-1 to OBJ-4, OBJ-6 and OBJ-7 touch other files and can proceed independently.
- If row 120 is delayed, this batch may split: OBJ-5 and OBJ-8 become a second increment.
- Row 120's Step 10 amends `#1037` am.5's "Row 119 keeps … `#1078` drain order".

## 6. Questions for Langston

- **Q1 — `#1082` (retry backoff). PARTLY ANSWERED:** in `1585232082311848010` (09:46Z) Langston places the connect-timeout retry inside this batch's existing class, with no new slot needed; PM agrees it is an addition to an agreed batch. Still open: does the **wider** backoff objective (`#1082` proper, plus OBJ-1's count-once residual) come in too, or stay at `3b.h-9`?
- **Q2 — OBJ-6 (c).** Is "withdrawn because loud and monitored" sufficient for `#1036`?
- **Q3 — one batch or two.** Should OBJ-5 and OBJ-8 ride as a second increment behind row 120?

## 7. Plain language

These writers save the system's market data and decision records every few seconds. The batch fixes five things:
- one writer that saves some price snapshots twice after a hiccup;
- buffers that can grow without limit while a save is slow;
- a restart that can cut off the final save with no warning;
- warnings raised during a restart that can be lost;
- one writer that never does a final save at all.

It also closes two open reviews, mostly by pointing to work already done elsewhere. Nothing here changes how the system trades.

## 8. Langston's Step 1 ruling (PROCEED, 09:50Z, `1585233172961038398`). Each condition is carried to Step 2.

- **C-1:** folded above (OBJ-6, corrected basis). Step 2 completes the partition-runway read declared NOT RE-READ: that the job is scheduled and runs, and the live runway, not only the constants.
- **C-2:** am.6 is answered on BOTH branches. pg 8.13.1's `query_timeout` errors the caller but sends no cancel and does not destroy the connection (`db.ts:72-76`). So if `statement_timeout` is not honored end to end, the hold is **unbounded**, not 30 s. Step 2 proves whether the setting survives the connection string and any pooler, or `#1037` closes naming the unbounded branch. The "30 s releases it" sentence in OBJ-7 is withdrawn.
- **C-3:** OBJ-2 must not add a third writer to the front of the bar buffer. `doFlushAssetClass` captures `n` before the await (`:980`) and splices `n` after (`:1049`), and the invariant at `:976-978` holds only while nothing else removes from the front. Step 2 picks an intake policy that keeps that invariant (refuse the newest, or a shed that coordinates with the in-flight count). OBJ-2's verification adds a written/unwritten accounting assertion: no unwritten row removed, no written row left.
- **C-4:** OBJ-3's deadline is set from an **enumerated split** of the 9,500 ms handler budget, with each follower's own bound: `shutdownAllQueues`, `dataAggregator.shutdown`, the ring flush (5 s internal) at `index.ts:1729/1739/1763`. OBJ-5 spends from the same budget. No number is chosen before the split adds up.
- **C-5:** OBJ-5's "waits out any flush in flight" is **new code.** The B70 writer has no in-flight tracking, its `setInterval` ticks can overlap (`archive-batch-writer.ts:292-298`), and the stop path just fires another flush (`:305-315`). It needs the equivalent of `tickerInFlight`.
- **Q1:** `#1082` is not folded in; OBJ-1's count-once residual stays a stated residual. Its home on `PHASE_19_PLAN` `3b.h-9` is dissolving, so it is proposed to Kyle via PM as its own row (Kyle's agreed-list rule): `HOME (proposed): B-ARCHIVE-RETRY-BACKOFF, owner CC-C, SPRINT_TO_LIVE_PLAN after row 119a`. OBJ-8 (the B70 acquire-timeout keep) stays here, as Langston placed it at 09:46Z.
- **Q2:** (c) for `#1036`, on C-1's corrected basis.
- **Q3: two increments, required.** **Increment A** = OBJ-1, 2, 3, 4, 6, 7, so row 119a (Kyle-placed, KD-104) waits only on OBJ-1. **Increment B** = OBJ-5 and OBJ-8, behind row 120's Step 4.
- **Also for Step 2:**
  - Every verification is unit-only, so no `DEPLOY_WINDOWS` row is owed unless Step 2 adds a staging observation (KD-56).
  - Re-examine `non_architecture` before Step 4. OBJ-5 reconnects a disconnected component into the one shutdown owner that reaches `process.exit`, which changes the lifecycle of a component registered in the System Impact Map.
  - The SIM update for the B70 writer gaining a shutdown drain is owed either way.

## 9. Langston's ruling on r2 (APPROVED to Step 2, 10:01Z, `1585235824528855071`). Each condition is carried to Step 2.

- **C-1:** OBJ-3's deadline is a **sub-budget** of `SHUTDOWN_BUDGET_MS`, not the constant itself. The drain shares the try arm with `shutdownAllQueues()` and `dataAggregator.shutdown()`, both unbounded today, and with the 5 s ring flush (`index.ts:1759-1765`). Name the drain's sub-budget, and extend the fence in `b-xstock-bar-availability-lifecycle-trace.test.ts:86/:91/:92` from asserting each consumer individually to asserting the **sum** of the try arm's bounded steps. (This is the same point as the r1 ruling's C-4.)
- **C-2:** the deadline is checked **between chunks**, not once around the flush, because every 1,000-row chunk re-acquires a connection. The drain must be able to return with a flush still in flight and count what it holds.
- **C-3:** **OBJ-2 ships with or before OBJ-1.** Once rows stay in the buffer during the write and flushes are single-flight, a slow but successful flush lets arrivals pile up with no bound, because only the transient catch enforces one today. Inside increment A, the order is OBJ-2 then OBJ-1, or both in one change.
- **C-4:** removal after the write is **by row identity, not position.** Both sheds splice from the front (`ticker-batch-writer.ts:179`, `ohlc-batch-writer.ts:1116`). The design names identity-based removal and adds the interleave test: a shed between the INSERT resolving and the removal. This is the r1 ruling's C-3, extended to the ticker writer.
- **C-5:** OBJ-8's "before any statement ran" test is **structural**: a catch around the acquire phase, which pg-pool dispatches before `client.query` (`index.js:417`, release `:424`), and which row 120 already separates by taking the slot first. **No new error-text arm.**
- **C-6:** OBJ-6 (c)'s "monitored" leg needs the partition creator's **last successful run**, not its schedule line. `#438` is the precedent: these creators once failed every run on `DATABASE_URL must be set`. Langston confirmed that both crypto_perp tables are in `DAILY_PARTITION_CUTOVERS` (`daily-partition-cutover.ts:49-50`) and that the loudness claim survives the latch.
- **OBJ-1 residual:** it is not expanded. After OBJ-1 a commit-then-drop re-offers only the failing chunk, where today it re-offers the whole batch, so it is strictly improved. It stays named and scoped out, and rides with `B-ARCHIVE-RETRY-BACKOFF`.
- **Q1 / Q2 / Q3:** same answers as §8. The backoff work stays out, and its sprint placement goes to Kyle via PM (sent 10:12Z). (c) stands, subject to C-6. Two increments.

