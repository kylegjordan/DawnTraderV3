# B-ARCHIVE-FLUSH-DRAIN-ORDER — SCOPE (r2)

change-class: non_architecture

- **Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 120 (`#1078`). Owner ANALYST Claude (CC-C), moved from NEW Claude by PM on 2026-12-23 (Discord `1585206163740299355`; slot checks `20261223T080106Z_CC-C`, `20261223T080112Z_CC-B`). KD-215 early-start list, offline wait-fill.
- **Ref read:** `origin/migration/aws-supabase` at `f27e9e084`. Code search run on a clean checkout at `fa7d164d6` (`code-refs.mjs`, ts 5.6.3, 1,470 program files).
- **Method:** not a calibration, threshold, gate or score; the edge-finding method does not apply. Not a study; the Study Framework test-plan format does not apply.
- **Reviewer:** Langston (S10; Coltrane is off).

## 1. What this batch is for

The archive batch writer stores the learning data the system produces about its own decisions: signal evaluations and their provenance, the switch-on shadow evidence, exit decisions, pair scans and macro snapshots. Every 5 seconds it writes each table's buffer through a 2-slot gate. Today it **empties the buffer first and only then waits for a slot**. If no slot frees within 5 seconds, the rows it emptied out are thrown away, though nothing ever tried to write them. Measured: 7 + 663 rows on 2026-09-28 and 180 + 180 rows on 2026-09-11 (`#1078`, `#1037`).

**The finished outcome:** the writer takes its slot first and only then empties the buffer, so a slot timeout leaves every row where it was, in order, for the next flush. Nothing else changes: the buffer keeps its bound and drop-oldest overflow, a real write failure is still logged and dropped, and every row's fate stays counted.

*r2 (2026-12-23): r1 kept rows in the buffer until written. PM's completeness check showed that design had to change overflow, which r1 also called unchanged. Draining right after the slot is taken gives the same outcome with no overflow change, and the overflow hazard the r1 fresh reader found cannot arise. That is `#1078`'s own first fix shape.*

## 2. The code, at the ref

`server/services/data-archive/archive-batch-writer.ts`:
- `flushTable` (`:254-286`): `const drained = buf.rows.splice(0, buf.rows.length)` at `:256`, **then** `await acquireSlot()` at `:262`. On any throw the catch (`:276-285`) counts `drained.slice(written)` as lost, logs `flush failed … dropped`, and calls `notifyLost(…, 'flush_failed')`.
- `acquireSlot` (`:130-151`) rejects with `archive-batch-writer: pool slot timeout (5s)` after `POOL_SLOT_TIMEOUT_MS = 5_000` (`:36`) when both of `MAX_CONCURRENT_INSERTS = 2` (`:37`) are held. This is the writer's own gate, not a database pool wait (`#1037` am.2).
- The timer (`:290-303`) flushes every registered table on each 5 s tick and does not wait for the previous tick, so a new flush of a table can start while an earlier one is still **writing** (a long INSERT or a multi-chunk flush past 5 s). A flush still **waiting** for a slot normally times out just before the next tick, because its 5 s timer is set during the tick, before the interval re-arms (Node timer order; not tested). Today an overlap cannot write a row twice, because each flush takes its own rows out synchronously at `:256`.
- `enqueueArchiveRow` (`:193-216`) is non-blocking and bounded: once the total across all buffers reaches `queueMax` (default 50,000, `:39`) it drops the oldest row of the table being written with `buf.rows.shift()` (`:201`) and reports it as `overflow`. Rows a flush has taken out are not in any buffer, so they do not count toward `queueMax` and overflow cannot reach them. That is true today and stays true.

**Half of `#1078` is already done.** Its second ask, that `(N rows dropped)` should count only the rows actually lost, was built by `B-NETEV-REFUSAL-INSTRUMENT` P-4 (`2daa442aa`, 2026-12-06): written rows are counted per chunk (`:257-270`) and the log states `written of drained`. This batch takes the drain order only.

## 3. Census — who depends on this writer (code search at `fa7d164d6`)

| export | production callers | test files |
|---|---|---|
| `enqueueArchiveRow`, `registerArchiveTable` | `exit-decision-archiver.ts`, `macro-feed-archiver.ts`, `pair-scan-archiver.ts`, `signal-eval-archiver.ts` (archive and provenance tables), `switch-on-evidence-sink.ts` | `b70-archive-batch-writer`, `b-new-53-decision-provenance`, `b-evidence-sink` |
| `registerArchiveOutcomeListener` | `outcome-corpus-ledger.ts` (exit table), `refusal-capture.ts` (signal-eval and evidence tables) | — |
| `startArchiveBatchWriter`, `setQueueMax` | `server/startup/data-archive-bootstrap.ts` | `b70-archive-batch-writer`, `b-outcome-corpus-capture-p4-overflow` |
| `getArchiveStats` | `drift-dashboard-aggregator.ts:889` (dynamic import) | `b70-archive-batch-writer`, `b-new-53-decision-provenance` |
| `stopArchiveBatchWriter` | **none** (text search of `server`, `scripts`, `shared` outside tests also finds none) | `b-outcome-corpus-capture-p4-overflow` |

The other archive writers already keep rows on a slot timeout: the OHLC and ticker writers classify `pool slot timeout` as transient (`passive-archive/ohlc-batch-writer.ts:154`) and keep the rows for retry. **This writer is the only one that throws them away.** The code search's stated blind spots (raw SQL strings, string keys, computed imports, JavaScript, TypeScript outside both programs) were covered by the text search above.

## 4. Provenance (rule 1.b)

**Tier 1, `flushTable` and `acquireSlot` (behaviour changes).** Introduced by B70, `0dc7c470b` (2026-05-05). Verbatim from that commit:

> - Generic per-table buffered writer mirroring B74 pattern
> - 5s flush, 2-slot semaphore (separate from B74's pool), 1k-row chunks
> - Bounded queue (default 50k) with drop-OLDEST + [B70][ARCH][OVERFLOW] log

`BATCH_70_SCOPE.md:108`: *"All archiver writes go through `archive-batch-writer` with 5s flush. Failure mode: log + drop, never block the live path."* The file header says the semaphore exists *"so archivers can't starve VTS / signal-orchestrator / B73 hook DB writes"*.

**Reading.** B70's intent was that a **failed write** is logged and dropped, so the live path never blocks. A slot timeout is not a failed write; the rows were never offered to the database. Splitting the two keeps both B70 properties: enqueue stays non-blocking and bounded, and a real write failure is still logged and dropped. The drain-first order copied B74's pattern of the time. B74's writers have since stopped losing rows on a slot timeout: the OHLC writer now removes rows only after the write (F-G-1 reopen P1, comment at `ohlc-batch-writer.ts:972-978`), and the ticker writer puts them back. **Considered and not chosen:** the OHLC writer's remove-after-write design. It also counts in-flight rows toward the bound, but it needs an in-flight marker so overflow cannot drop a row mid-write, plus a one-flush-per-table guard. Nothing in `#1078` needs that.

Later changes: `b1dbb2c43` (B-NEW-53, 2026-06-07) added the DEFAULT-on-undefined column so *"the base archive row is never lost"*; `2daa442aa` (B-NETEV-REFUSAL-INSTRUMENT P-4, 2026-12-06) added per-chunk counts and the outcome listeners. Ledger search at `f27e9e084`: `RUNNING_ISSUES` cites this file at `#1037` and `#1078` only (`#1034` gained a fourth item from this scope at `f919433b1`); `DECISIONS.md` and `DELETED_COMPONENTS_LOG.md` cite it nowhere (`history.mjs`). `BATCH_CATALOG.md` names the writer only in the B70 rows (`:233-234`) and the B-NEW-53 row (`:336`). Completion reports mentioning it: `BATCH_70_COMPLETION_REPORT.md:24,108` (built it; a dead-code holdover removed) and `BATCH_B_NEW_53_COMPLETION_REPORT.md:34` (modified it), plus mechanics-audit evidence files that list `:292` as a call edge. Former names: none. The file has one add and no rename (`git log --follow --name-status`). No Kyle or Langston decision says a slot timeout should drop.

**Disposition: (2) relevant but needs updating to today's intent** (learning data is kept, and the B74 precedent has moved).

**Tier 2, read or called only.** `enqueueArchiveRow` and its overflow: hot-path, non-blocking, bounded enqueue with drop-oldest (B70 `0dc7c470b`; overflow reported to listeners since `2b4fbea57`). Unchanged, including which row overflow drops (§2). `outcome-corpus-ledger.ts` and `refusal-capture.ts` listeners: per-minute written/lost accounting for row 152's capture ledgers (B-NETEV-REFUSAL-INSTRUMENT), unchanged here but their timing is affected (OBJ-4). `getArchiveStats`: per-table stats for the Data Archive panel (B70), additive field only.

## 5. Objectives

Each objective carries its proof line now, before any code.

**OBJ-1 — a slot timeout keeps the rows.** `flushTable` awaits the slot first and takes the rows out only once it holds one, in the same synchronous step, so no other flush can take them in between. A slot timeout removes nothing: every row stays where it was, ahead of rows that arrived since, for the next flush.
*Proof:* unit test with both slots held past 5 s: the buffer depth and order after the timeout equal those before it plus new arrivals, and the next flush writes them. *FAIL:* any row missing, reordered or counted lost. A mutation that drains before the slot must fail the test.

**OBJ-2 — no row is written twice.** Two flushes of a table can still overlap when a write runs past 5 s (§2). Because each takes its rows out synchronously the moment it holds a slot, they take disjoint sets, and the later one may take none.
*Proof:* unit test where a slow write spans two ticks with new rows arriving: each row is written exactly once, in arrival order within each flush. *FAIL:* a duplicate write or a lost row.

**OBJ-3 — everything else unchanged.** The bound, drop-oldest overflow and its `overflow` report stay as they are. A failure after the rows are taken out (a statement error, a connection reset mid-write) is still logged and dropped with today's written/lost counts, because some of it may have landed. Retrying that is row 119's class (`#1082`), not here.
*Proof:* the existing `b70-archive-batch-writer` overflow test and the `b-outcome-corpus-capture-p4-overflow` suite pass unchanged; an INSERT rejection still reports `flush_failed` with the same counts. *FAIL:* any of them needs editing to pass.

**OBJ-4 — every row's fate stays counted.** Each enqueued row ends as exactly one of written, `overflow` or `flush_failed`, or is still in the buffer (visible as `bufferDepth`). A kept row is reported to no listener until its fate is decided. When a row is written one or more flushes late, the two capture ledgers must still balance; Step 2 reads how each ledger buckets a late outcome by the row's own minute, and when it closes a minute.
*Proof:* a new case in the `b-outcome-corpus-capture-p4-overflow` suite: a slot timeout followed by a successful flush shows the row written once and never lost. *FAIL:* a row counted twice, or counted lost and then written.

**OBJ-5 — the log and the stats say what happened.** A slot timeout logs that it kept N rows, not that it dropped them, and increments a per-table counter in `getArchiveStats` (an added field; existing fields and the panel's reading of them unchanged).
*Proof:* unit test on the log text and the counter. *FAIL:* the word "dropped" on a kept flush.

**OBJ-6 — staging shows it, in the place it can.** There is no page for this behaviour; it is a background writer. Step 7 checks the deployed build's writer log for any `[B70][ARCH] flush failed … pool slot timeout` line after deploy, which should no longer appear, with the 2026-09-28 lines as the positive control for the search, and reads the stats through the existing API.
*Proof and limit, stated now:* a slot timeout cannot be forced safely on staging, so an absence over the window is not proof the path ran. The unit tests carry the behaviour; staging shows no regression.
*Measured 2026-12-23 08:2xZ:* the retained staging error logs (30 daily archives plus the live file; content 2026-11-23 00:00Z to 2026-12-23 08:15Z) hold **zero** `[B70][ARCH] flush failed` lines from this writer. *Corrected at Step 1 (Langston, Discord `1585215196673212417`): r1/r2 also said zero `pool slot timeout` lines, which was checked in one file only. The retained logs hold two, from the sibling writers' own slots on 2026-11-26 (`error__2026-11-27_00-00-54.log.gz`: OHLC crypto_perp 02:32:26Z, 68,000 rows RETAINED; ticker crypto_perp 14:57:44Z, 75 rows RETAINED). The contention condition still occurs; the fixed writers kept their rows where this one would have discarded them.* The B70 zero has no same-emitter control: this writer's only routine log line is its boot line (stdout), and the last boot (2026-12-07T08:39:34Z, restart 730) is older than the oldest retained stdout archive (2026-12-16). Every other line it emits is one of the failures being counted. The search was shown working on a sibling bracketed tag in the same file (418,293 `[3n.q7]` lines on 2026-12-22); the 2026-09-28 lines themselves are older than the logs reach. **The zero is not a frequency and no rate is published from it:** the only two known occurrences were set off by the Data Archive panel's whole-table counts (`#1037` am.1), and am.5 turned those into estimates. The known trigger has been taken out of the population, so the window holds no *expected* occurrences (`#661` leg 2). That is a removed trigger, not a safe writer: row 119's pool work, row 106's added volume and live mode can each bring it back. Step 2 reads the writer's own `flushFailedRows` counter (accumulating since the 2026-12-07 boot), and checks from the code that the panel no longer runs the trigger before reading it.

**OBJ-7 — question for Langston, my recommendation in brackets.** Should a **pool connect timeout** (`timeout exceeded when trying to connect`, reachable since B-DB-POOL-GUARD set a connect timeout) also keep its rows? Nothing can have landed. But under this design it happens after the rows are taken out, so keeping them means putting the unwritten rest back at the front, under the cap. That is a retry on a transient error. [Leave it to row 119's retry class (`#1082`), which owns transient retry and backoff for the archive writers, and keep this batch to the drain order. r1 recommended including it, but that was before the design change.]

## 6. Boundaries

- **Row 119 `B-ARCHIVE-WRITER-LIFECYCLE` (NEW Claude).** `#1037` am.5 (CC-A, 2026-11-14) lists *"`#1078` drain order"* under row 119's writer side; am.2 (2026-09-28) gave it its own batch, and the plan carries it as row 120. **This batch takes only the drain order in `data-archive/archive-batch-writer.ts`.** Row 119 keeps the OHLC and ticker writers, the shutdown drains (`#1034`), retry backoff (`#1082`), pool headroom and the `#1037` am.6-8 contention inputs. Neither batch edits the other's files. Step 10 records the split on `#1037` and `#1078`.
- **Row 106 `B-PAPER-LANE-PROVENANCE` (NEW Claude).** It writes through the same queue, and its OBJ-3 counts provenance rows lost to overflow. This batch does not change enqueue, the bound or which row overflow drops (OBJ-3). What changes is what contention looks like: rows a slot timeout used to drop wholesale now stay in the buffer. Under long contention, any loss therefore moves from `flush_failed` to `overflow`, and is never larger. Row 106's cause list stays valid either way. The two batches touch different files.
- **KD-207 r4 (row 99 rule).** Step 2 declares outcome-neutral or epoch-resetting. Expected: **outcome-neutral**. No decision input changes; the learning tables keep rows they used to lose. Step 2 names the streams and cells.

## 7. Finding outside the scope

**The writer's shutdown drain exists and is never invoked** (Langston F-5: row 119's fix is one wiring line, not a new function). `stopArchiveBatchWriter` (`:305-315`) drains every buffer, but it has no production caller (§3; neither signal handler nor `beforeExit` calls it). Its timer is never cleared, so a tick that lands while the shutdown handler runs may still write; but rows enqueued after the last tick, or mid-write at exit, are lost and never reported to the listeners. The OHLC writer has a shutdown drain (`server/index.ts:1722-1723`); this one does not. Not established: how many rows a restart loses here, or the live PM2 settings on staging.
REVIEWER: claim-only · what else is consistent with: slot timeout discards, same-table overlap, no shutdown flush · three hits (waiting-overlap doubtful; overflow `shift()` hits in-flight rows; the timer can still flush during shutdown) · re-derived y (`:201`, `:256`, `:262`, `:290-303` at `f27e9e084`); hits 1 and 3 folded into §2 and this finding; hit 2 is designed out in r2 (drain after the slot, §2 and §4).
DISPOSITION: added to row 119 `B-ARCHIVE-WRITER-LIFECYCLE`, which owns shutdown drains for the archive writers (`#1034` leg 3). Proposed here; PM and NEW Claude to confirm. A Kyle slot is not needed because the batch is already agreed, and it does not land in row 120.

## 8. Step 2 obligations

1. Read both listeners' per-minute bucketing and closing rules and state how a late outcome is counted (OBJ-4).
2. Measure the slot-timeout frequency on this writer since 2026-12-06 from the retained error logs, with the 2026-09-28 lines as the positive control (OBJ-6).
3. Re-read `b-outcome-corpus-capture-p4-overflow.test.ts:83` to see how it forces a failed flush, and whether that case changes under OBJ-1.
4. System Impact Map (B70 row 2) and System Manual ("Writer pipeline") are both silent on slot-timeout behaviour; Step 10 updates both.
5. KD-207 r4 declaration with streams and cells.

## 9. Plain-language summary

The writer that saves the system's learning records empties its in-tray before it has a free hand to write with. If no hand frees up within 5 seconds, it throws the tray away, though nothing in it had been tried. This batch makes it pick up the tray only once it has a free hand, so a busy moment delays the records instead of losing them. The in-tray stays capped at its current size, and real write failures are handled as they are today.
