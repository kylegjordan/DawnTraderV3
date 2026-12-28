# B-ARCHIVE-WRITER-LIFECYCLE (row 119) — increment B — Step 4 change list

**READY AT:** `09201c94e01f077e01c61ed873ae3e52b28141a1` on `origin/migration/aws-supabase`. The code is two commits: `5f5d856ca` (the change, 10 files, +1,184 / −135) and `09201c94e` (a comment-only fix so the C-2 trace names both deleted branches).
**Compare:** `git diff 47e66df3a 09201c94e -- <the 10 paths>`. The other sessions' commits in that range touch none of these paths.

## Dispatch header
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope line 3; pre-audit §12.5; your r2 "Class `non_architecture` stands") |
| ii | DOC SET (non_architecture) | SCOPE present `Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_SCOPE.md` · PRE_AUDIT present `Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_PRE_AUDIT.md` §12 · COMPLETION_REPORT absent, Step 11 · BATCH_CATALOG absent, Step 10 · PHASE_HISTORY absent, Step 10 · SYSTEM_MANUAL judged, owed Step 10 (§23 shutdown order gains `b70Drain`; Writer pipeline B70 paragraph; the refusal ledger's `not_enqueued` meaning) · SYSTEM_IMPACT_MAP judged, owed Step 10 (B70 inventory row 2: single-flight, connection per chunk, shutdown drain; both ledgers: shutdown close, partial last minute) · CHANGES_AND_FIXES judged, owed Step 10 · RUNNING_ISSUES owed Step 10 (`#1034` fourth edge, `#1037` B70 shutdown leg, `#918`) · DELETED_COMPONENTS_LOG owed Step 10 (`stopArchiveBatchWriter`, deleted in this commit) · POST_AUDIT_ROADMAP N/A, no roadmap item · ADJUSTMENT_FRAMEWORK N/A, no tunable trading setting · PHASE_19_PLAN N/A, no row there · SPRINT_TO_LIVE_PLAN row 119 owed Step 10 · MEMORY files owed Step 10 · task list owed Step 10 |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_ARCHIVE_WRITER_LIFECYCLE_PRE_AUDIT.md` §12 at `abce7e3ce`, cleared by your r2 `1585362874958876797` |

## PREVIOUSLY STATED vs NOW
**PREVIOUSLY STATED (§12.4 P8):** the ledger close is "called by P7", that is, from inside the writer's drain. **NOW:** called by a new `shutdownDataArchive(deadlineAt)` in `server/startup/data-archive-bootstrap.ts`, which runs drain → both ledger closes → page; the handler calls that one function. **REASON:** both ledgers import the writer (`registerArchiveOutcomeListener`), so the writer importing them would be a cycle; the bootstrap already owns the layer's start, so it now owns its stop. The order and the reserves are as planned.

**PREVIOUSLY STATED (§12.4 P9):** the handler awaits `drainArchiveBatchWriterForShutdown(...)`. **NOW:** `shutdownDataArchive(...)` with the same absolute deadline. **REASON:** the row above.

## Your r2 conditions
**C-1 (binding): P6 moves the splice grain.**
- (a) The old comment at `:289` ("The splice is synchronous with the slot just taken…") is gone: the whole old `runFlush` body is replaced. The header's design-properties list and the `MAX_ROWS_PER_ACQUISITION` docstring were rewritten in the same commit, so no copy of the old rule survives (`git grep "synchronous with the slot" 5f5d856ca -- server` → 0 hits).
- (b) **Disjointness moved from splice ordering to `buf.flushing`.** Two flushes of one table can no longer both be inside `runFlush`, so they cannot take overlapping rows. The flag is set synchronously in `flushTable` before the first await (the slot). **Held by:** `b-archive-flush-drain-order.test.ts` (b3) and `b-archive-writer-lifecycle-incb.test.ts` P6 (v); dropping the skip (mutation M3 below) turns both red. (b1) asserts the outcome (every row written once under a mid-flush tick).
- (c) **The 5,000 bound is counted by `takenThisSlot`**, local to one `runFlush`, incremented by each spliced chunk; the loop condition is `takenThisSlot < MAX_ROWS_PER_ACQUISITION`. Named in the constant's docstring. (c) in the drain-order file still passes: 12,000 rows go out as 5,000 + 5,000 + 2,000.

**C-2 (binding): branches made unreachable by single-flight.** Both deleted; one comment in the slot-timeout catch names both and the trace (completed in `09201c94e`): the `drained.length === 0` branch (there is no pre-splice any more; the loop tests `buf.rows.length > 0` before each connect), and `if (buf.rows.length === 0) return;` in the slot-timeout catch (single-flight means no other flush of this table can have emptied the buffer while this one waited). The catch now returns only when `writerClosed`; otherwise it counts `slotTimeouts` and logs "kept N rows for the next flush".

**C-3 (answer): the third option in call 3**, clear the timer at shutdown start and leave intake open, so the ~168 rows of the 3,300 ms B74 window buffer and ride into `b70Drain`.
- **What it removes:** B70's contention with the B74 step. That contention is bounded: `MAX_CONCURRENT_INSERTS = 2` (`archive-batch-writer.ts:49`) caps B70 at 2 of the pool's 10 connections (`db.ts:102`), and the 5 s tick fires at most once inside 3,300 ms, so it is at most one flush of up to two connections.
- **What it costs:** the 168 rows would then wait for `b70Drain`'s 250 ms chunk window. That is one chunk, so one connect and one statement. The pool is loaded now: alert `9aeb225b` counts 96 waits over 1 s in five minutes, the longest 2,072 ms. One wait of that size inside 250 ms turns all 168 into certain `shutdown` loss. Today those rows get the whole 3,300 ms, and a 1–2 s connect wait still lands them.
- **Ruling asked:** keep as built. The third option swaps a contention bounded at 2 of 10 connections for a likely loss under the pool's measured load. If the Step-7 `[SHUTDOWN-TIMING]` readings show the B74 step running near its row with B70 active, the third option is the right follow-up, and the readings will say so.

**C-4: build sha beside each `[SHUTDOWN-TIMING]` reading.** Agreed for Step 7. Each reading quotes the timing line together with the `dist/BUILD_SHA` of the process that printed it (the deploy record names it). The line itself does not carry the sha; adding it would be a code change. Say if you want it in the line.

**Ask on test (vi): the fake client must not settle its own query on the `'error'` emission.** It does not. In P6 (vi) the statement plan is `'forever'`, a promise that never settles. The client's `emitError` calls only the listeners the writer registered. The chunk can fail only through the writer's own `onError` → `failStatement` path, and removing the listener (mutation M2) leaves the test hanging red.

**§12.1's "no lost row in 16 days":** noted. It stays a statement about one window and will not become a loss-rate bound in the completion report.

## What landed, by plan item
- **P6** (`archive-batch-writer.ts`): `flushTable` → single-flight (`flushing`, `inFlight`); `runFlush`: one slot, then per chunk `pool.connect()` (rejection caught by phase: rows kept, `acquireFailures++`, stop) → check `mayStartChunk()` and a non-empty buffer, else release and stop → splice ≤ 1,000 → `insertChunkOnClient` → statement failure is `flush_failed` for that chunk only, later chunks stay buffered. `buildInsertStatement` extracted unchanged from the old `insertChunk`. `flushAllTables()` is the tick body; the timer catches and logs.
- **pg-pool release discipline (r2 C-3):** `insertChunkOnClient` registers `once('error')` with a `released` flag, races the statement against the client error, removes the listener on every path and releases once (with the error on failure, as `pg-pool` `query` does at `index.js:404-424`).
- **P7:** `drainArchiveBatchWriterForShutdown(deadlineAt)`: close intake (`refusedAtShutdown`), clear the timer, `chunkStopAt = deadlineAt − 450`, drain every table (await the running flush, then flush while progress is made), all raced to `deadlineAt − 300`, then `writerClosed`. Buffered rows go out as `shutdown`; the unreported running chunk as `shutdown_indeterminate`, marked reported, so a late landing counts `lateAfterShutdownReport` and emits nothing. One stderr line, then return the residue. `stopArchiveBatchWriter` deleted.
- **P8:** `closeRefusalCaptureLedgerForShutdown` / `closeOutcomeCorpusLedgerForShutdown(deadlineAt, nowMs)`: stop the timer, record `shutdownAtMs`, build every open minute with the existing builder (the not-yet-ended minute `partial_minute` through a new term in the partial rule), insert raced to the deadline, a miss counts `shutdownCloseMissed`, never throw.
- **P9:** `index.ts`: `await shutdownDataArchive(shutdownStartedAt + archiveDrainFlushes + archiveDrainHandoff + b70Drain)`, then `endStep('b70Drain')`, after the xStock handoff and before the operation queues. The reserves: chunk stop at −450 (landing 150 + ledger 150 + page 150), statement stop at −300, ledger close by −150, page by the deadline. `SHUTDOWN_STEP_ENFORCEMENT.b70Drain` takes your wording verbatim.
- **Additions not in the plan:** `ArchiveStats.flushing` (so the archive panel can show a running flush; P6 (v) reads it); `_runFlushTickForTests()` (the re-pointed tests' driver); exported `DEADLINE_REACHED` / `untilDeadline` (the same shape as increment A's helper, used by the ledgers and the bootstrap).

## Load-bearing hunks (at the ref)
```ts
// archive-batch-writer.ts — single-flight (C-1(b))
function flushTable(tableName: string, buf: TableBuffer): Promise<void> {
  if (buf.flushing || buf.rows.length === 0 || writerClosed) return Promise.resolve();
  buf.flushing = true;
  const run = runFlush(tableName, buf).finally(() => { buf.flushing = false; buf.inFlight = null; });
  buf.inFlight = run;
  return run;
}
```
```ts
// runFlush — connect before splice; catch by phase (P6, C-1(c))
while (takenThisSlot < MAX_ROWS_PER_ACQUISITION && buf.rows.length > 0 && mayStartChunk()) {
  let client: PoolClient;
  try { client = await pool.connect(); }
  catch (err) { buf.acquireFailures++; console.warn(`... kept ${buf.rows.length} rows for the next flush ...`); break; }
  if (!mayStartChunk() || buf.rows.length === 0) { client.release(); break; }
  const chunk = buf.rows.splice(0, Math.min(CHUNK_SIZE, MAX_ROWS_PER_ACQUISITION - takenThisSlot));
  takenThisSlot += chunk.length;
  const running: RunningChunk = { rows: chunk, reported: false };
  buf.runningChunk = running;
  ... await insertChunkOnClient(client, ...) ... finally { buf.runningChunk = null; }
  if (running.reported) { buf.lateAfterShutdownReport += chunk.length; continue; }
  if (insertError !== null) { ...; notifyLost(tableName, chunk, 'flush_failed'); failed = true; break; }
  written += chunk.length; buf.totalFlushed += chunk.length; notifyWritten(tableName, chunk);
}
```
```ts
// insertChunkOnClient — pg-pool release discipline (r2 C-3)
client.once('error', onError);            // onError: removeListener, release(err), failStatement(err)
await Promise.race([drizzle({ client }).execute(stmt), clientFailed]);
client.removeListener('error', onError); release();          // catch: removeListener, release(err), throw
```
```ts
// data-archive-bootstrap.ts — the step the handler calls (P9)
const residue = await drainArchiveBatchWriterForShutdown(deadlineAt);   // returns by deadline − 300
await Promise.all([closeRefusalCaptureLedgerForShutdown(deadlineAt - 150),
                   closeOutcomeCorpusLedgerForShutdown(deadlineAt - 150)]);
if (residue.certain + residue.indeterminate > 0) await untilDeadline(raiseShutdownResiduePage(residue), deadlineAt);
// whole body in try/catch: never throws
```

## Tests
**New: `server/tests/unit/b-archive-writer-lifecycle-incb.test.ts`, 23 cases, all pass.** It runs the real writer, the real ledgers and the real bootstrap, with `pool.connect`, the client and `drizzle({client}).execute` faked per call.
- **P6:** (i) a connect rejection keeps all rows, `acquireFailures` 1, the next flush writes each once · (ii) the same with a different message (no text arm) · (iii) a statement rejection carrying the acquire-timeout text is `flush_failed` for that chunk only, and the client is released with that error · (iv) a failure on chunk 1 of 3 leaves 2,000 buffered for the next flush · (v) `flushing` is true synchronously, and a second tick does not enter (one client used) · (vi) a client `'error'` fails the chunk once, the client is released once with that error, the listener set is empty · control: a clean 2,500-row flush releases three clients once each with no error.
- **P7:** (i) 12,000 rows drain inside the deadline, residue 0 · (ii) a held INSERT gives 1,000 `shutdown_indeterminate`, 1,000 `shutdown` and 1,000 written; releasing it afterwards gives no second outcome (`lateAfterShutdownReport` 1,000) · (iii) enqueue after the drain starts returns false and is counted per table · (iv) a connect still waiting at the stop point, resolved after the report: released, nothing sent · (iv-b) the same connect resolving between the chunk stop and the statement stop: released, nothing sent, the drain stops waiting at once · (v) slot held by never-ending flushes, and a connect that never resolves: the drain returns at exactly deadline − 300 (not at 399 ms, yes at 400) · (vi) the stderr line before the page; control: a clean drain raises no page.
- **P8:** (i) both ledgers write every open minute with `partial_minute` only on the last, and no partial row reads complete · (ii) precondition first (the residue row's minute is open, its counters live), then its loss appears as `lost_flush` 1, `pending_at_close` 0, partial, not complete, `lateOutcomes` 0 · (iii) a held insert returns at its 150 ms reserve (not at 149) and counts the miss, on both ledgers · (iv) same-minute restart: the shutdown rows and the new process's boot-minute rows both read partial and incomplete.
- **P9:** (i) a failing drain insert plus a failing ledger insert: `shutdownDataArchive` still resolves · (ii) source order in `index.ts`: handoff → `shutdownDataArchive` → `endStep('b70Drain')` → `shutdownAllQueues`, with the deadline expression. (iii) and (iv) are in `b-xstock-bar-availability-lifecycle-trace.test.ts`: the fence sums to 9,500, the enforcement string carries both parts, and the reserve partition is asserted (chunk stop = landing + ledger + page; b70Drain − chunk stop = 250).

**Honest limits of these tests:** P8 (iv) proves both rows read incomplete and that the insert is `ON CONFLICT (minute_start, site) DO NOTHING`; that the database keeps the first row is the database's behaviour, which a fake cannot show. P9 (i) proves the step never throws; it does not run the handler to `process.exit(0)`. Nothing here measures timing on the real pool; that is Step 7's `[SHUTDOWN-TIMING]`.

**Mutations, each by hand at Step 3, each turning its named test red** (with the real code restored and green after each):
| # | mutation | turned red |
|---|---|---|
| M1 | connect catch also wraps the statement (statement errors keep rows) | P6 (iii), (iv), (vi); drain-order (b2) and the (a) control |
| M2 | no client `'error'` listener | P6 (vi) |
| M3 | no `flushing` skip | P6 (v); drain-order (b3) |
| M4 | splice one row before the connect | P6 (i), (ii); P7 (iv), (v), (vi); P8 (ii); drain-order (a), (b1), (b2), (b3), both (d) |
| M5 | no `mayStartChunk()` after the connect | P7 (iv-b) (added after M5 first passed everything: the original (iv) resolves its connect after the report, when `writerClosed` already stops it) |
| M6 | no `running.reported` suppression | P7 (ii) |
| M7 | no shutdown term in the refusal ledger's partial rule | P8 (i) refusal ledger, (ii), (iv) |

**Re-pointed tests (r2 C-8): every old assertion, with the invariant it protects.**
| old (at `3fcec27d8`) | invariant | now |
|---|---|---|
| (a) slot timeout keeps every row; the next flush writes each once | a slot timeout loses nothing | unchanged, driven by `_runFlushTickForTests` |
| (a) control: an INSERT failure reports `flush_failed` | the control can fire | unchanged, same driver |
| (b1) two flushes take disjoint rows, no row written twice | no row written twice | **rewritten:** a tick during a running flush skips the table; the next tick writes the rest; each row once. Old expectation (disjoint splices) named beside it; disjointness is now held by `flushing` (C-1(b)) |
| (b2) a flush that finds the buffer empty after its slot touches neither `lastFlushAt` nor `lastError` | an empty flush is not a success | **rewritten:** that branch is deleted (C-2). Now: a failed chunk drops only itself, the second tick skips while the first runs, `lastFlushAt` stays unset |
| (b3) a slot timeout that kept nothing is not recorded | a timeout counter means rows were kept | **rewritten:** the empty-buffer timeout cannot happen under single-flight (C-2). Now: a tick during a slot wait skips the table and counts no timeout; only the waiting flush takes the rows |
| (c) 5,000 + 5,000 + 2,000, in order; boot line states the bound | the per-slot bound | unchanged, same driver |
| (d) both ledgers: a kept row reads pending, then written 1 and complete | a kept row is counted once | unchanged, same driver |
| p4-overflow: positive control; forced overflow; failed flush → `lost_flush` | outcomes reach the ledger | unchanged; the mocks gained `pool.connect` and the `drizzle-orm/node-postgres` mock |

**Runs:** the new file 23/23; drain-order 9/9; p4-overflow 3/3; lifecycle-trace 8/8. The 42 archive, ledger, shutdown and pool test files together: 547 of 550; the 3 failures were 5 s load timeouts in files this commit does not touch (`b-db-pool-guard-p3`, `-p5`, `b-xstock-bar-availability-archive`) and pass alone, 23/23. TypeScript baseline 313 = 313 (test files are outside the tsc program). CI for the branch head is pending at dispatch.

## Judgement calls I want attacked
1. **C-3's ruling** above: is a bounded 2-of-10 contention the right thing to keep, given the pool's measured waits?
2. **The ledger close's `partial` term** marks the minute holding the shutdown instant partial even when the shutdown lands in its last second. That is correct for completeness: the minute did not run to its end. Say so if you read the rule differently.
3. **`release(err)` on a plain statement error destroys that connection**, as `pg-pool`'s own `query` does. Before this change, B70 went through `pool.query`, so the behaviour is unchanged: each failed statement costs one reconnect, then and now.
