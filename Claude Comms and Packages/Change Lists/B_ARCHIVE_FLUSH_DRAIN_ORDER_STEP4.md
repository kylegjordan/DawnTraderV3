# B-ARCHIVE-FLUSH-DRAIN-ORDER (row 120, #1078) — STEP 4 CHANGE LIST (r2)

**r2 (Step 4 confirmed, Langston 1585272982249537688).** The batch is two code commits: `7a91379f7` (five files, the r1 body below) and `f3d627851` (three files, Langston's conditions C-4, C-5 and C-6 from 1585255306986922058), plus one comment clause from his confirm's nit in the same commit as this r2. **Where r1 and the shipped code differ, the r2 sections are the record:** see "r2 — the conditions as shipped" below. The r1 text is kept as the history of what was first reviewed.

**Code commits:** `7a91379f7` (parent `339f245dd`, five files) then `f3d627851` (three files).

## Dispatch header (workflow-04)
| # | field | value |
|---|---|---|
| i | declared change-class | `non_architecture` (scope header) |
| ii | that class's doc set | SCOPE **present** `Claude Comms and Packages/Scope Files/B_ARCHIVE_FLUSH_DRAIN_ORDER_SCOPE.md` · PRE_AUDIT **present** `…/B_ARCHIVE_FLUSH_DRAIN_ORDER_PRE_AUDIT.md` (r1 `92396cd81`, PROCEED 1585243763779964950) · COMPLETION_REPORT **absent — Step 11** · BATCH_CATALOG **absent — Step 10** · PHASE_HISTORY **absent — Step 10** · SYSTEM_IMPACT_MAP **judged applicable, Step 10** (P8: B70 row 2) · SYSTEM_MANUAL **judged applicable, Step 10** (P8: "Writer pipeline") · CHANGES_AND_FIXES / RUNNING_ISSUES **judged, Step 10** (`#1037` am.5 amend, `#1078` close, `#1082` forward note) · DELETED_COMPONENTS_LOG **N/A — nothing removed** |
| iii | Step-2 reference | `Claude Comms and Packages/Scope Files/B_ARCHIVE_FLUSH_DRAIN_ORDER_PRE_AUDIT.md` at `92396cd81` |

## Files (`git show --stat 7a91379f7`)
| file | lines | plan item |
|---|---|---|
| `server/services/data-archive/archive-batch-writer.ts` | 48 (+43 −5) | P1 P2 P3 P4 P6 |
| `client/src/pages/analytics.tsx` | +32 | P4 / **C-1** |
| `server/services/data-archive/outcome-corpus-ledger.ts` | 7 (comment only) | P6 / **C-3** |
| `server/services/data-archive/refusal-capture.ts` | 7 (comment only) | P6 / **C-3** |
| `server/tests/unit/b-archive-flush-drain-order.test.ts` | NEW, 269 | P5 |

No untracked file belongs to the change set (`git status --porcelain` `??` = only `.claude/launch.json`, local config).

## Load-bearing hunks

### P1 + P2 + P3 — `flushTable` (archive-batch-writer.ts)
BEFORE (`339f245dd`):
```ts
async function flushTable(tableName: string, buf: TableBuffer): Promise<void> {
  if (buf.rows.length === 0) return;
  const drained = buf.rows.splice(0, buf.rows.length);
  let written = 0;
  try {
    await acquireSlot();
    try {
      for (...) { await insertChunk(...); written += ...; notifyWritten(...) }
```
AFTER (`7a91379f7`):
```ts
  if (buf.rows.length === 0) return;
  try {
    await acquireSlot();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    buf.slotTimeouts++;
    buf.lastError = msg;   // r1 only — REMOVED at C-6 (f3d627851); see r2 below
    console.warn(`[B70][ARCH] slot timeout table='${tableName}' — kept ${buf.rows.length} rows for the next flush`);
    return;
  }
  const drained = buf.rows.splice(0, Math.min(buf.rows.length, MAX_ROWS_PER_ACQUISITION));
  if (drained.length === 0) {
    releaseSlot();
    return;
  }
  let written = 0;
  try {
    try {
      for (...) { /* unchanged chunk loop */ }
      buf.lastFlushAt = Date.now(); buf.lastError = null;
    } finally { releaseSlot(); }
  } catch (err) { /* unchanged: drained.slice(written) reported flush_failed */ }
```
The catch around `acquireSlot()` can only see the slot timeout: `acquireSlot` rejects on nothing else (writer `:144-148` at the parent). The splice runs in the same synchronous run as the resumed await, so two overlapping flushes of one table take disjoint rows.

### P3 constant
```ts
const MAX_ROWS_PER_ACQUISITION = 5 * CHUNK_SIZE;
```
Its comment states the 7-day peak 1,656 (12-21) ⇒ 3.0x (your C-2), the provenance table's 589, and your P3 note (~333 rows/s if a third buffer turns heavy). *(r1 text; the ~333 figure was removed at C-5 — see r2.)*

### P4 + C-1 — the panel (analytics.tsx)
```ts
interface DataArchiveBatchWriterStat {
  ...
  flushFailedRows: number;   // NEW in the client interface
  slotTimeouts: number;      // NEW
```
Two new header cells ("Failed writes", "Slot waits", each with a title tooltip) between "Drops" and "Last error", and two body cells: `fmtN(bw.flushFailedRows)` (red when > 0) and `fmtN(bw.slotTimeouts)` (amber when > 0); `—` when the writer block is absent, same as the neighbours.

### C-3 — both grace comments
BEFORE (both files, identical):
```ts
/** A minute is closed this long after it ends: the writer flushes every 5 s and a slot waits at most 5 s. */
```
AFTER:
```ts
/**
 * A minute is closed this long after it ends. The writer flushes every 5 s. Since row 120 (#1078) a slot timeout no
 * longer drops rows, so a row can stay buffered across several flushes and its outcome is NOT bounded at 10 s after
 * enqueue. A minute whose rows are still pending at close carries them as pending_at_close and stays incomplete, so
 * the grace only decides how often a busy minute closes complete; it cannot make one read complete wrongly.
 */
```

## P5 tests — what each pins, and the mutation proofs
8 tests, real writer, faked `db.execute` driven by a per-call plan (`ok`/`fail`/`hang`); a `hang` on two other tables holds both slots; fake timers drive the 5 s slot timeout.
| test | pins |
|---|---|
| (a) | timeout keeps 3 rows: `bufferDepth` 3, `slotTimeouts` 1, `flushFailedRows` 0, no `lost`, warn line; next flush writes `[0,1,2]` once |
| (a) control | an INSERT rejection still reports both rows `flush_failed` |
| (b1) | first flush takes 0..2 and hangs; second takes 3..4; written = {0..4}, 5 distinct |
| (b2) | flush 1 takes row 0 and FAILS; flush 2 finds nothing: `lastError` 'insert failed', `lastFlushAt` null, one error line |
| (c) | 12,000 rows: execute ×5 then depth 7,000 → 2,000 → 0; execute ×12; written in order 0..11,999 |
| (c) boot | the boot line contains `max 5000 rows per slot` |
| (d) outcome | `EXIT_ARCHIVE_ENGINE`: after a timeout `written 0, lostFlush 0, pending 1`; then `written 1, pending 0, complete true`; a further flush changes nothing |
| (d) refusal | site `A1`: after a timeout `written 0, lost_flush 0, complete false`; then `written 1`; a further flush leaves `written 1`. The refusal archiver is mocked to the one hop that matters: it enqueues into the REAL writer. |

Mutation proofs, run by hand and restored (`cmp` clean): splice moved back above the await → 4 red including (a); zero-row guard removed → (b2) red; bound removed → (c) red.

## Checks run
- New file: 8/8 green.
- The nine existing files that import the writer: 118 passed. `b-db-pool-guard-p5` timed out on a cold import while the nine ran together; it mocks this writer out entirely (`vi.mock(...archive-batch-writer.js, () => ({ getArchiveStats: () => ({}) }))`) and passes 12/12 alone with `--testTimeout=30000`.
- `node scripts/check-tsc-baseline.mjs`: 313 vs 313, no regressions.
- CI on the head: Step 5 reads all four.

## Judgement calls to attack
1. **`lastError` on a slot timeout — RESOLVED at C-6: it is NOT set.** r1 set it to the timeout message. Langston ruled (1585255306986922058) that `lastError` holds the last real failure and a wait would overwrite it; the amber "Slot waits" column and the warn line carry the wait. Shipped in `f3d627851`.
2. **(d) refusal leg uses a mocked archiver.** The real `signal-eval-archiver` pulls the provenance, allocator and would-admit modules. The mock keeps the writer → listener → ledger hop real, which is the only hop this batch changed. If you want the real archiver in the loop, I add that fixture here, not later.
3. **No change to the 5 s slot timeout itself.** Out of scope per the plan; the bound now only decides how long a flush waits before it gives the rows back.

## Step 7 (P7, unchanged except C-1)
(i) the new boot line in `out.log`; (ii) the **panel** shows "Failed writes" and "Slot waits" for all six tables, with `Total flushed` advancing between two reads; (iii) a Claude-in-Chrome look at the Data Archive panel. Contention cannot be expected inside the window, so staging proves the code is live and harmless; the tests prove the behaviour.

---

## r2 — the conditions as shipped (`f3d627851`, three files)
| file | change | condition |
|---|---|---|
| `server/services/data-archive/archive-batch-writer.ts` | slot-timeout catch (below); bound comment rewritten | C-6, C-5 |
| `server/services/drift-dashboard-aggregator.ts` | +4: the writer stats type declares `flushFailedRows` and `slotTimeouts`, so it matches `ArchiveStats` field for field and the panel's two columns are fed | C-4 |
| `server/tests/unit/b-archive-flush-drain-order.test.ts` | +26 −2: test (b3) added; (a) asserts `lastError` null after a timeout | C-6 |

### C-6 — the slot-timeout catch, AFTER (`f3d627851`, writer `:276-287`; the code's comment block shortened to two inline notes here)
```ts
  try {
    await acquireSlot();
  } catch {
    if (buf.rows.length === 0) return;   // a timeout that kept nothing: not counted, not logged
    buf.slotTimeouts++;
    console.warn(`[B70][ARCH] slot timeout table='${tableName}' — kept ${buf.rows.length} rows for the next flush`);
    return;                              // no lastError: it holds the last real failure
  }
```

### C-5 — the bound comment, AFTER (writer `:44-53`)
States the 7-day peak 1,656 rows per table per 5 s (12-21) and the 3.0x margin, the provenance table's 589, that the rate assumes one acquisition finishes inside one tick, that **this file has no measurement of how long a 5,000-row acquisition holds a slot**, and both revisit triggers (a third heavy buffer; a climbing "Slot waits" count). The ~333 rows/s figure is gone. Confirm nit folded with this r2: the rate reads *per table* — about 1,000 rows/s each, about 2,000 rows/s across the two heavy buffers.

### Tests at r2 — 9
| test | pins |
|---|---|
| (a) | as r1, plus `lastError` null after the timeout |
| **(b3)** NEW | flush A takes the only freed slot and the row; flush B times out on an empty buffer: `slotTimeouts` 0, `lastError` null, no "slot timeout" warn; at the end `totalFlushed` 1, `slotTimeouts` 0. Deleting the zero-row return turns it red (two independent assertions). |
| others | unchanged from r1 |

### Pre-audit
The P1 row of `B_ARCHIVE_FLUSH_DRAIN_ORDER_PRE_AUDIT.md` prescribed setting `lastError`; it now carries a Step 4 amendment naming C-6 and `f3d627851`.

