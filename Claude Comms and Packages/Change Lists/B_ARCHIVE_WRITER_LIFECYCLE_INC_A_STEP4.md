# B-ARCHIVE-WRITER-LIFECYCLE (row 119) — increment A — Step 4 change list

**READY AT:** `fbf34470a2d664299a6b0851e5e809962330fcf8` on `origin/migration/aws-supabase` (code in `6da0296ed` + `fbf34470a`).
**Compare:** `948c8924e..fbf34470a`, these two commits only (other sessions' commits in the range touch none of these paths).

## Dispatch header
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope line 3, unchanged) |
| ii | DOC SET (non_architecture) | SCOPE present `Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_SCOPE.md` · PRE_AUDIT present `Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_PRE_AUDIT.md` · COMPLETION_REPORT absent, Step 11 · BATCH_CATALOG absent, Step 10 · PHASE_HISTORY absent, Step 10 · SYSTEM_MANUAL judged, owed Step 10 (§23 / BUG-015, the C-5 derived rule) · SYSTEM_IMPACT_MAP judged, owed Step 10 (writer rows, minutes-of-cover note C-6) · CHANGES_AND_FIXES judged, owed Step 10 · RUNNING_ISSUES owed Step 10 (#918 close, #705 note) · DELETED_COMPONENTS_LOG **present in `6da0296ed`** · ADJUSTMENT_FRAMEWORK N/A, no tunable trading setting · PHASE_19_PLAN N/A, no row there · SPRINT_TO_LIVE_PLAN row 119 owed Step 10 · MEMORY files owed Step 10 · task list owed Step 10 |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_PRE_AUDIT.md` at `948c8924e` §5.1-§5.7 (your seven conditions, `1585277491013095508`; F10a fold `1585278649534251198`) |

## PREVIOUSLY STATED vs NOW
**PREVIOUSLY STATED:** one inner reserve of 300 ms inside the 2,800 ms flushes slice. **NOW:** two — no chunk STARTS within 300 ms of the flush deadline; the drain stops WAITING for the flush legs 150 ms before it. **REASON:** with one reserve, a chunk in flight at the stop could never land and be counted; the 150 ms gap lets it land (counted as committed, C-4) and still leaves the pages 150 ms.

## What landed, by plan item
- **P1** (`ohlc-batch-writer.ts` `INTAKE_BOUND`, `bufferOhlcBar`; `ticker-batch-writer.ts` `bufferTickerSnap`): bound checked at intake; the NEWEST row is refused and counted per writer:class; one `[REFUSED-AT-BOUND]` line per flush tick; `alertWriterRefusal` (C-6(a): cap = the class's `INTAKE_BOUND` entry) keeps dedupe key `${writer}-writer-shed-${cls}`. Bar shed deleted. xStock sites read `intakeBound('ohlc','xstock_spot')` (C-6(b), fenced).
- **P2**: `removeWrittenRows` (front splice, else by identity + `[IDENTITY-BREACH]` count). Ticker single-flight per class with a coalesced counter; each 1,000-row chunk removed as it commits; transient keeps the rest; permanent drops only the failing chunk and pages its size (C-1 ticker shed + `unshift` deleted, same commit as P1, C-3).
- **P3**: drain closes all eight intakes first (`refusedAtShutdown`, CC-A a/b/c); `SHUTDOWN_STEP_BUDGET_MS` table (2800/500/700/300/100/100/5000 = 9,500) + `SHUTDOWN_STEP_ENFORCEMENT`; between-chunk deadline in both writers; legs raced; handoff raced against its own instant and THROWS on a miss (C-2); `shutdownAllQueues(200)` (C-7); one `[SHUTDOWN-TIMING]` line on both exit paths (C-3's instrument); 1 ms spin deleted.
- **C-4**: `committedStillHeld` per class, set as each bar chunk commits, reset at flush start and when the snapshot leaves; the residue page reads "of which M already committed, upsert-safe".
- **P4**: pages raised during the drain are tracked and awaited until the flush deadline.
- **P5 (F10a)**: `DataAggregator.shutdown(maxWaitMs)` clears timers, races `flush()` against 100 ms (resolves, never throws), THEN sets the flag; one log line with written / missed and captured-during count; LOCKED header gains the dated line (C-5).

## Load-bearing hunks (at the ref)
```ts
// ticker-batch-writer.ts, doFlushTickerAssetClass (P2): save, then remove that chunk
if (tickerChunkDeadlineAt !== null && Date.now() >= tickerChunkDeadlineAt) { ...; return; }
await db.insert(table).values(chunk);
removeWrittenRows(buf, chunk, `ticker:${assetClass}`);
// permanent: removeWrittenRows(buf, chunk, ...) for the failing chunk only; trackPage(alertPermanentWriteFailure(..., chunk.length))
// transient: nothing put back (unshift deleted)
```
```ts
// ohlc-batch-writer.ts, drainArchiveBuffersForShutdown (P3/P4)
const chunkStopAt = deadlines.flushDeadlineAt - ARCHIVE_CHUNK_STOP_RESERVE_MS;   // 300
const legsStopAt  = deadlines.flushDeadlineAt - ARCHIVE_PAGE_RESERVE_MS;          // 150
const legs = await untilDeadline(Promise.allSettled([stopBatchWriter(), stopTickerWriter()]), legsStopAt);
trackPage(alertShutdownResidue(residueMarkMs, tickerResidue, { refusedAtShutdown, committedBeforeDeadline: {...committedStillHeld} }));
await untilDeadline(Promise.allSettled([...pendingPages]), deadlines.flushDeadlineAt);
const h = await untilDeadline(recordXstockWriterHandoff(handoffState), deadlines.handoffDeadlineAt);
if (h === DEADLINE_REACHED) throw new Error('... handoff record missed its deadline ...');
```
```ts
// data-aggregator.ts shutdown (P5)
const outcome = await Promise.race([this.flush().then(()=>'flushed',()=>'flushed'), new Promise(r => setTimeout(()=>r('missed'), maxWaitMs))]);
this.isShuttingDown = true;
```

## Tests (all CALL the code)
New `b-archive-writer-lifecycle.test.ts` (14): identity removal + breach; ticker keeps rows during write; transient on chunk 2 keeps 2-3 and does not re-queue 1; permanent on chunk 2 drops only 1,000 and pages 1000; single-flight coalescing; bar and ticker deadlines between chunks with committed share; insert held forever returns by deadline; handoff miss throws; page awaited; slow alert store does not hold the drain; aggregator writes then flags (mutation: flag first fails); slow aggregator flush resolves at bound. Budget fence in `b-xstock-bar-availability-lifecycle-trace.test.ts` (sum = 9,500; ringFlush = ring store's bound; operationQueues = 200 + one poll; the two DECLARED rows named). C-6(b) fence in `b-xstock-intake-self-recovery.test.ts`. Existing tests updated: network-retry OBJ-2 (refuse newest, keep oldest, metadata.refused), fence test's SHEDS case inverted, source-order checks for the new call forms. 13 files, 196 run, all pass (the pre-existing R1 kill_timeout fence times out only under parallel load, passes alone). tsc at baseline 313.

## Judgement calls — please attack these
1. **The two inner reserves** (above). Is 150 ms enough for the residue page + any flush page on a slow alert store? The page wait is itself bounded at the flush deadline, so a slow store costs pages, not the exit.
2. **The refusal alert keeps the `-writer-shed-` dedupe key.** Kept so any open row on that key still blocks/re-arms as before; the title and body now say "refused new rows". The cost is a key name that no longer describes the event.
3. **C-7 queue wait 200 ms** (your Step 2 carry): a queued, not-started paper-trading job is abandoned and logged; a running job runs until `process.exit`.
4. **C-4 counted per chunk commit, not at the deadline throw.** Needed because the drain can stop waiting while a chunk is still in flight; the throw-time count would miss a chunk that lands after the throw path is no longer reached.
5. **NOT RE-READ — C-4 test (iii) "the handler still reaches `process.exit(0)`"**: covered only by the test that the bounded `shutdown()` resolves and never throws; there is no handler-level test (the handler is not importable without booting the server). The handler's try continues to `exit(0)` when `shutdown()` resolves; quote `server/index.ts` at the ref if you want it checked.

## Not in this increment
Increment B (draft held; merges into the pre-audit after a clean census re-run). C-3's revisit happens at Step 7 from the `[SHUTDOWN-TIMING]` lines.
