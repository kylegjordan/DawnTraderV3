# B-ARCHIVE-FLUSH-DRAIN-ORDER — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

- **Batch:** `B-ARCHIVE-FLUSH-DRAIN-ORDER` (`#1078`), `SPRINT_TO_LIVE_PLAN` row 120 · owner CC-C (Analyst Claude) · reviewer Langston
- **change-class:** non_architecture (unchanged from the scope)
- **Scope:** `Scope Files/B_ARCHIVE_FLUSH_DRAIN_ORDER_SCOPE.md`, r2 approved (Langston PROCEED, Discord `1585215196673212417`); the r1 review is Discord `1585212382400086137`.
- **Audit ref:** `b7c2853a3b0aedb37e3171c6fb9b0533ba24d9b9`. `archive-batch-writer.ts` is byte-identical to the scope's code ref, so every line number cited in the scope still holds.
- **Edge-finding method:** N/A. This batch changes no trading number (scope header).

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope r1 and r2: zero `pool slot timeout` lines in the retained logs. | Zero from **this** writer. Two from the sibling writers on 2026-11-26, both of which kept their rows. | Langston `1585215196673212417`; already corrected in the scope at `b7c2853a3`. |
| 2 | Scope r1: *"the loss is rare at today's load"*. | **No rate is published.** The writer's own counter reads 0 failed rows out of 52,385,842 flushed in 16 days (§A3). The known trigger has been removed, so this zero is not a frequency. | Langston F-6 and Ask 3; `#661` leg 2. |
| 3 | Seven objectives (OBJ-1 … OBJ-7). | **Eight.** OBJ-8 adds a per-slot bound on rows written (§A5). OBJ-7 is closed as "leave to row 119 / `#1082`". | Langston F-3 asked for either an objective or a measured worst case. No instrument can measure the worst case (§A5), so it is an objective. OBJ-7 follows Langston Ask 1. |
| 4 | Scope §2 implied that one flush is one chunk. | A normal flush can be **two** chunks. On 2026-12-22, `signal_eval_archive` peaked at 1,140 rows in one 5-second window (p99 1,048). | Measured §A5. This sets the size of OBJ-8's bound. |

---

## 1. Sources read (the six)

| # | source | read |
|---|---|---|
| 1 | **Code at the ref** | `archive-batch-writer.ts` read in full; `outcome-corpus-ledger.ts:100-180, 270-295, 319-378`; `refusal-capture.ts:176-246, 414-432, 480, 533`; `drift-dashboard-aggregator.ts:861-905, 1001-1002, 1040-1070`; `data-archive-bootstrap.ts:15-70`; `routes.ts:8895-8902`; `db.ts` pool configuration; the 9 test files that import the writer (§A7). |
| 2 | **Runtime and database** | The writer's live counters through `GET /api/analytics/data-archive-status` (this endpoint runs on the separate diagnostic pool); `pm2 jlist` (`dawntrader` restart 730, up since 2026-12-07T08:39:34.770Z); `dt-sql` reads of the six tables' key constraints, the per-day partition estimates, and per-minute and per-5-second input for 2026-12-22; the absence of `pg_stat_statements` (query refused: *relation does not exist*); the retained error and out logs (scope §5 OBJ-6, Langston's sweep). |
| 3 | **System Impact Map** | The B70 component inventory (rows 1-17, line 2400 onward) and the refusal-capture writer line (2502). |
| 4 | **System Manual** | "Writer pipeline" (12383-12387) and "Retention + partition crons". |
| 5 | **Batch reports and ledger** | `history.mjs` (§3): B70 `0dc7c470b`, B-NEW-53 `b1dbb2c43`, and B-NETEV-REFUSAL-INSTRUMENT `2daa442aa`/`2b4fbea57`, each with its scope, audit and completion documents. RUNNING_ISSUES `#1034` (:9214), `#1037` (:9240), `#1078` (:10431). The writer file is cited by no DECISIONS row and no DELETED_COMPONENTS_LOG row (positive control: the same run found 3 RUNNING_ISSUES rows). |
| 6 | **`bridge/canonical/`** | Not required: B70 (2026-05) came after the 2026-01/02 governance change. Checked anyway: a grep of the corpus for the writer and for "batch writer" returns nothing. The corpus does not cover this component. |

---

## 2. Audit findings

**A1 — what the code does now** (`archive-batch-writer.ts` at the ref)
- `flushTable` (:254-286) runs `buf.rows.splice(0, buf.rows.length)` at :256 and only then awaits `acquireSlot()` at :262.
- A slot timeout rejects at :147 ("pool slot timeout (5s)"). It lands in the catch at :276-285, which treats all drained rows as lost: `flushFailedRows` is incremented, the "flush failed … dropped" line is logged, and `notifyLost('flush_failed')` is called.
- Rows that have not been drained stay in `buf.rows`. There they can still be removed by the overflow `shift()` (:201), which reports them as `overflow`.
- The timer (:292-298) calls `flushTable` for every table through `Promise.all`, and it does not await the previous tick.

**A2 — entry points first, then the per-step census** (census output in §3)
- **Schedulers:** exactly one, the `setInterval` at :292. It is started by `startArchiveBatchWriter`, whose only production caller is `data-archive-bootstrap.ts:62`. That is reached from `server/index.ts:1271` through a dynamic import.
- `stopArchiveBatchWriter` (:305) has only test callers: `b-outcome-corpus-capture-p4-overflow.test.ts` :69, :79, :88. No second scheduler exists.
- **Writers into the buffer:** `enqueueArchiveRow`, with 13 production call sites in 5 files:
  - `exit-decision-archiver.ts:110`
  - `macro-feed-archiver.ts:61`
  - `pair-scan-archiver.ts:88`
  - `signal-eval-archiver.ts:370` (archive table) and `:429` (provenance table)
  - `switch-on-evidence-sink.ts:95, :115, :141`
- **Six buffers are registered** (the live stats list all six).
- **What deletes from the buffer:**
  - the `splice` at :256 (flush);
  - the `shift()` at :201 (overflow);
  - `_resetForTests` (test-only).
- **Mutual exclusion between those two production deleters:** both run synchronously on Node's single thread and neither awaits mid-operation, so they never interleave. Under the plan, the splice still runs synchronously, in the same microtask as the slot grant (Langston confirmed this in the r2 review).
- **Readers:**
  - `getArchiveStats` has one production reader, `drift-dashboard-aggregator.ts:889` → `:1064`.
  - The outcome listeners are `outcome-corpus-ledger.ts:182` (exit table) and `refusal-capture.ts:250` (signal-evaluation and evidence tables).

**A3 — runtime: the writer's own counter covers the whole window**
- **Population:** the six buffers of the one `dawntrader` process, up since 2026-12-07T08:39:34.770Z (restart 730, `pm2 jlist`). Counters read at 2026-12-23T08:46:35Z.

  | table | totalFlushed | flushFailedRows | overflowDrops | bufferDepth |
  |---|---:|---:|---:|---:|
  | `signal_eval_archive` | 37,864,010 | 0 | 0 | 0 |
  | `signal_eval_provenance` | 10,514,214 | 0 | 0 | 0 |
  | `pair_scan_archive` | 3,451,353 | 0 | 0 | 0 |
  | `switch_on_shadow_evidence` | 529,549 | 0 | 0 | 1 |
  | `macro_feed_archive` | 23,047 | 0 | 0 | 0 |
  | `exit_decision_archive` | 3,669 | 0 | 0 | 0 |

- **Controls:**
  - `totalFlushed` moves, and it lives on the same struct and is read the same way.
  - `flushFailedRows` is incremented at :280 on *both* failure routes: a slot timeout and an INSERT rejection.
- **Limit:** this counter has never been non-zero since boot, so no control has shown *it* incrementing. Its increment path was read at :276-280.
- **Why the zero is not a rate:** the panel that set off the 2026-09-28 loss now reads only the diagnostic pool:
  - `drift-dashboard-aggregator.ts:886` → `diagDb`, from B-DB-POOL-GUARD P5;
  - the two big tables have read estimates since B-DB-SIZE-RELIEF (`:861-862`);
  - the archive writer writes through `db` on `dawntrader_main` (`archive-batch-writer.ts` imports `db`, :31).

  So the known trigger was removed from the population. That was established from the code, as Langston required before the counter was read.
- **Same-emitter log control:** none exists (Langston Ask 3, item 2). The plan makes one (P7).

**A4 — the two capture ledgers under the change (Langston F-4: a possible blocker; it is not one)**
- **How both ledgers bucket and close:**
  - Both bucket an outcome by the **row's own** `captured_at` minute: `outcome-corpus-ledger.ts:159-161`, `:136-148`; `refusal-capture.ts:211-215`, `:230-243`.
  - A minute closes `CLOSE_GRACE_MS` = 2 minutes after it ends (`:63` in both; the tick closes minutes before `minuteStart(now − grace)`).
  - An outcome for a closed minute is not applied. It is counted in `lateOutcomes`, which is exposed in both ledgers' stats (`outcome-corpus-ledger.ts:378`, `refusal-capture.ts:533`).
  - `complete` requires `pending = enqueued − written − lostOverflow − lostFlush = 0`, and also `lostFlush = 0` and `lostOverflow = 0` (`outcome-corpus-ledger.ts:283-292`, `refusal-capture.ts:426-432`).
- **The cases:**

  | case | today | after the plan |
  |---|---|---|
  | no slot timeout | written in the same tick | **identical** (the code path does not change) |
  | slot timeout; the row is later written inside grace | `lostFlush` 1 → minute **incomplete** | written → minute **complete** |
  | slot timeout; the row is written after its minute closed | `lostFlush` 1 → **incomplete** | the minute closes with `pending` 1 → **incomplete**; the later `written` → `lateOutcomes` +1 |
  | slot timeout; the row is later shifted out by overflow | `lostFlush` → **incomplete** | `lostOverflow` → **incomplete** |

  ⇒ **No minute that reads complete today can read incomplete after the change, provided per-table input stays below the drain rate P3 sets: 1,000 rows/s per table, against a measured peak of about 228/s (§A5).** The only verdict that moves is incomplete → complete. A kept row is never notified at the slot timeout, so each row still gets exactly one outcome.
- **Why the proviso is needed (reader hit, re-derived at the ref):** under the bound, rows beyond 5,000 stay in the buffer. If input ever outran the drain without any slot timeout, a backlog would build until overflow (W:200-202), and a minute that reads complete today would read `lostOverflow`. Today's code has no such route, because every tick drains the whole buffer. At the measured peak tick (1,140 rows), an ordinary flush stays far below 5,000, so no backlog forms without contention. Under contention the minute is already incomplete today.
- **What does change:** the cause column. A row that waits past its minute's close reads as `pending_at_close` instead of `lost_flush`, which is accurate: it was not lost.
- **Fresh-reader check:** see the REVIEWER line in §2.1.

**A5 — how long a slot is held once rows can accumulate (Langston F-3)**
- **Input, from one full day (2026-12-22):**
  - `signal_eval_archive`: 1,836 rows/min on average, peak 2,708/min, peak 1,140 per 5-second window (p99 1,048).
  - `signal_eval_provenance`: peak 513 per 5 s (p99 431).
  - `pair_scan_archive`: peak 275/min.
  - These are bucketed by `captured_at`, which only approximates the enqueue tick.
- **Today:** the drain-before-slot discards rows, so a flush never holds more than one tick's input: one or two 1,000-row INSERTs.
- **Under r2 alone:** a backlog can grow to `queueMax` 50,000, and one flush would then run up to 50 INSERTs in a row while holding one of the two slots. That breaks the semaphore's purpose stated at :9-11: *"archivers can't starve VTS / signal-orchestrator / B73 hook DB writes"*.
- **No instrument can measure the worst-case hold:**
  - `pg_stat_statements` is not installed (measured: *relation does not exist*);
  - the writer records no per-flush timing;
  - the counters show no slot timeout since boot.

  So Langston's "no-work disposition carrying the measured worst case" cannot be met, and this becomes **OBJ-8**.
- **The bound:** at most `MAX_ROWS_PER_ACQUISITION = 5 × CHUNK_SIZE` (5,000 rows) per slot acquisition. The rest stays in the buffer for the next tick.
- **Why 5,000:**
  - It is 4.4× the measured peak tick, so an ordinary flush is never split.
  - A backlog drains at 1,000 rows/s per table, about 33× the busiest table's average input.
  - One acquisition can never exceed 5 INSERTs, where r2 alone allowed 50.
- **Two qualifications to "the buffer stays inside the cap"** (from the reader, re-derived at the ref):
  - The cap can already be exceeded by about one row per table: when the enqueuing table's own buffer is empty, nothing is shifted out and the row is pushed anyway (W:200, W:214). Unchanged.
  - The rows not counted against the cap are everything spliced into the two in-flight flushes, up to 2 × 5,000, not only the chunk being inserted.
  - Also: overflow only evicts from the table doing the enqueuing, so a quiet table that keeps timing out holds its kept rows until a slot frees. Today those rows are lost. Their fate is delayed, never dropped from the count.
- **The memory cost of filling to the cap** (Langston's r2 note): reaching 50,000 needs about 20 minutes of continuous slot denial at the combined average input of ~42 rows/s. A 50,000-row JSONB backlog in the heap is **NOT MEASURED**. Estimated at a few hundred MB from the on-disk ~460 B/row of `signal_eval_archive`, with the JS-object overhead unknown. `queueMax` is DB-governed and unchanged.

**A6 — a defect r2 introduced (Langston, r2 review)**
- After the reorder, a flush can pass the empty-buffer guard at :255, wait, and splice zero rows, because a concurrent flush emptied the buffer first.
- With zero rows, :271-272 would still stamp `lastFlushAt` and clear `lastError = null`. That wipes the previous failed flush's error from the panel (:322-323, :334-335).
- Fix: after the splice, if nothing was taken, release the slot and return (P2).

**A7 — tests**
- 9 test files import the writer.
- `b-outcome-corpus-capture-p4-overflow.test.ts:83-88` forces a failed flush by **rejecting `db.execute`** (`:85`). That is an INSERT rejection, after the slot. It still reports `flush_failed` under the plan, so it **passes unedited**.
- No test at the ref exercises a slot timeout. A grep of the nine files for *slot* or *timeout* turned up only listener-level `lost(…,'flush_failed')` calls in `b-netev-refusal-capture-ledger.test.ts` and `b-outcome-corpus-capture-p4.test.ts`, which call the listener directly and never go through the writer.
- `b70-archive-batch-writer.test.ts` (6 cases: register, enqueue, overflow, JSONB, stats) touches no changed line.
- ⇒ OBJ-3's "existing tests pass unedited" holds by construction, and the new behaviour gets its own test file (P5).

**A8 — the tables' keys** (asked in r1 F-2; recorded for row 119 / `#1082`, not used here)

| table | primary key |
|---|---|
| `signal_eval_archive` | `(captured_at, symbol, strategy, id)` |
| `pair_scan_archive` | `(captured_at, symbol, id)` |
| `exit_decision_archive` | `(captured_at, trade_id, id)` |
| `macro_feed_archive` | `(captured_at, source, id)` |
| `signal_eval_provenance` | `(captured_at, archive_id)` |
| `switch_on_shadow_evidence` | `(captured_at, evidence_id)` |

- The first four include the sequence `id` that B-NEW-53's `DEFAULT` supplies, so re-inserting a committed chunk would **silently duplicate** it.
- The last two are app-keyed, so a re-insert would be **refused**, and the whole chunk with it.
- This plan never re-inserts: a kept row has never reached a statement.

**A9 — System Impact Map and System Manual**
- Both describe the writer (System Impact Map B70 row 2; System Manual "Writer pipeline").
- **Both are silent** on what a slot timeout does to rows and on any bound per acquisition. That silence is a governance gap the batch closes at Step 10 (P8).
- Neither contradicts the scope: "drop-OLDEST overflow" stays true.
- The System Manual sentence *"separate from B74's pool so neither archive layer can starve the other"* means separate **semaphores**. Both writers use the main database pool. Step 10 words it that way.

**A10 — KD-207 r4 declaration (row 120's cell): `outcome-neutral`**
- No decision input, gate, score or cost stream changes. The SQE, the RTB pool, sizing, exits and the VTS read nothing this writer controls at decision time.
- The six learning tables keep rows they used to lose, and only during slot contention, which the counter shows did not happen in 16 days (§A3).
- **Streams and cells named:**
  - none of the `calibration_epoch`-governed cost or outcome streams;
  - the archive tables' completeness under contention;
  - the two capture ledgers' `complete` verdicts, which can only move from incomplete to complete (§A4).
- No `calibration_epoch_boundaries` row is written.

**A11 — provenance** (scope §4, re-read): B70's design is *"log + drop, never block the live path"* (`BATCH_70_SCOPE.md:108`). The plan keeps the half that mattered: `enqueueArchiveRow` stays synchronous and non-blocking, unchanged. It changes the half that was a side effect: "drop" was the result of the drain order, not a choice. Keeping drained rows until written was considered and not chosen (scope §4).

**A12 — no observation window**: OBJ-6 is a single read after the deploy (P7), not a soak, so no `DEPLOY_WINDOWS.jsonl` row is filed.

### 2.1 Fresh reader
`REVIEWER: claim-only · A4 "no complete minute becomes incomplete; one outcome per row" + B "kept rows stay inside the cap; one fate each" · 3 hits (a backlog under the bound can overflow if input outruns the drain; the cap ignores spliced-not-started rows and already overshoots by about one row per table; a starved quiet table waits indefinitely) + test-hygiene notes; no double-notification path found · re-derived y`. All three were folded into §A4/§A5 as provisos. The reader's zero-row and timeout notes (release the slot on the zero-row return; no release after a failed acquire; expose the timeout, because `lastError` alone can look healthy) are already P1/P2/P4. Its `_resetForTests` note is a P5 obligation: the new test resets each ledger as well as the writer.

---

## 3. AUDIT AIDS RUN

**Code search** (`git rev-parse HEAD` = `b7c2853a3b0aedb37e3171c6fb9b0533ba24d9b9`, clean tree; code search prints no ref):
- `node scripts/crew-tooling/code-refs.mjs <symbol> --file server/services/data-archive/archive-batch-writer.ts`, run once per symbol. Every hit is accounted for in §A2.

| symbol | hits (uses) | where |
|---|---|---|
| `flushTable` | 2 | :295 (timer), :312 (stop) |
| `acquireSlot` | 1 | :262 |
| `enqueueArchiveRow` | 36 | 13 production sites (listed in §A2) + 23 in tests (b-evidence-sink, b-new-53, b70) |
| `startArchiveBatchWriter` | 2 | `data-archive-bootstrap.ts:21` (import), `:62` (call) |
| `stopArchiveBatchWriter` | 3 | all in tests (`p4-overflow` :69, :79, :88) |
| `getArchiveStats` | 9 | `drift-dashboard-aggregator.ts:889`; 8 in tests (b-new-53, b70) |
| `registerArchiveOutcomeListener` | 4 | `outcome-corpus-ledger.ts:49`, `:182`; `refusal-capture.ts:46`, `:250` |

- **Cannot see**, as printed: *"raw SQL strings … string-keyed access … dynamic import() with a computed path … JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files … TypeScript outside both tsconfig includes … scripts/ is the largest"*.

**Census:**
- `node scripts/crew-tooling/census.mjs --path server/services/data-archive/archive-batch-writer.ts` → header `CENSUS archive-batch-writer at b7c2853a3 (working tree)`.
- Result: 1 reached (via `server/index.ts:1271` → `data-archive-bootstrap.ts:23`); 1 entry point (`[setInterval] archive-batch-writer.ts:292`).
- **Cannot see**, as printed: *"type-aware uses … string-keyed access … shell, Python and systemd files are read for entry-point lines only … import() with a computed path … routes reached by HTTP string … systemd units and cron on a host but not in this repo … entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)"*.
- The `acquireSlot` 5-second `setTimeout` (:144) is a timer the census cannot see. It was read by hand.
- **Not stated in census output:** the census does not cover `scripts/`. The writer has no importer there: `git grep archive-batch-writer -- scripts` at the ref returns nothing; control: the same grep over `server/` returns the 9 tests and 7 services.

**History:**
- `node scripts/crew-tooling/history.mjs server/services/data-archive/archive-batch-writer.ts --ref origin/migration/aws-supabase` → header *"HISTORY … at origin/migration/aws-supabase (b7c2853a3b0a; no fetch performed): 4 commits, 4 attributed to 3 batches, 0 unattributed"*. Content in §1 row 5.
- **Cannot see**, as printed: *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path …"*.
- `#1078`, `#1034` and `#1037` were also read directly (§1).

**The eight blind-spot classes:**
1. **Two value lists agreeing:** N/A. No enum or literal list changes. The `ArchiveLossCause` union (`'overflow' | 'flush_failed'`) is unchanged, and both listeners branch on exactly those two (read by hand: `outcome-corpus-ledger.ts:175-177`, `refusal-capture.ts:240-242`).
2. **Literal copies of a list:** N/A. `JSONB_COLUMN_NAMES` is untouched.
3. **Properties and fields:** **touched.** `TableBuffer` and `ArchiveStats` gain `slotTimeouts`. Readers of `ArchiveStats` fields, read by hand: `drift-dashboard-aggregator.ts:1064` passes the object through whole. The client panel `analytics.tsx:DataArchiveSection` reads named fields, and a new field is additive.
4. **Sibling producers of one label or panel:** **touched.** The panel's `batchWriter` block has one producer (`getArchiveStats`). The "flush failed" log line has one producer (:283). The new "kept N" line is new.
5. **What a site MEANS:** **touched.** `flushFailedRows` will now mean *"rows an INSERT failed to write"*. Today it also counts slot-timeout rows. Step 10 records the meaning change in the System Manual. The panel label is unchanged.
6. **Error paths:** **touched, and they are the subject.** The slot timeout (:147) and the INSERT rejection (:276) are separated in P1. The `notifyWritten` / `notifyLost` listener errors are caught at :106-111 and :117-122, unchanged.
7. **A library's own behaviour:** N/A beyond `db.execute` rejecting; no library call changes.
8. **Files outside the TypeScript programs (`scripts/`):** checked by grep (above): no importer.

---

## 4. IMPLEMENTATION PLAN (each item points at its finding)

| # | item | from | objective |
|---|---|---|---|
| **P1** | `flushTable`: await `acquireSlot()` **first**. On a slot timeout, take nothing out of the buffer and report no loss; increment the table's `slotTimeouts`; log `[B70][ARCH] slot timeout table='…' — kept N rows for the next flush`; return. Only after the slot is held, splice synchronously. An INSERT failure keeps today's path: the failed chunk plus the rest of *that splice* are reported `flush_failed` (`:276-285`). **Amended at Step 4 (C-6, Langston 1585255306986922058; shipped `f3d627851`): a slot timeout does NOT write `lastError`, which keeps the last real failure; and a timeout that kept zero rows is not counted or logged.** | A1, A4 | OBJ-1, OBJ-4 |
| **P2** | After the splice, if it took zero rows: release the slot and return before `lastFlushAt` / `lastError` are touched. | A6 | OBJ-2 |
| **P3** | `MAX_ROWS_PER_ACQUISITION = 5 * CHUNK_SIZE` (a code constant like `CHUNK_SIZE`, not a DB setting). The splice takes `min(buf.rows.length, MAX_ROWS_PER_ACQUISITION)` from the front; the rest stays visible to overflow and goes out on later ticks. Consequence for OBJ-3: rows beyond the bound are not drained, so a failing INSERT cannot report them lost. They stay buffered until a later flush writes them or overflow removes them, and each outcome is still counted once. | A5 | **OBJ-8** (new) |
| **P4** | `slotTimeouts` on `TableBuffer` and in `getArchiveStats`. The boot line (`:299-302`) also prints `max ${MAX_ROWS_PER_ACQUISITION} rows per slot`. | A3, A9 | OBJ-5 |
| **P5** | New `server/tests/unit/b-archive-flush-drain-order.test.ts`, fake timers, `db.execute` mocked to hold both slots with pending promises. **The tests:** (a) a slot timeout keeps every row (`bufferDepth` unchanged, no `lost`, `slotTimeouts` 1), then the next flush writes them and each gets exactly one `written`; mutation: moving the splice back before the await must fail (a); (b) two overlapping flushes on one table write disjoint rows, no row is written twice, and a zero-row flush leaves an earlier `lastError` in place; (c) a 12,000-row backlog drains as ≤ 5,000 per acquisition, in order; (d) the refusal and outcome ledgers record `written` for kept rows exactly once; (e) an INSERT rejection still reports `flush_failed`. The existing 9 files are unedited (A7). P5 resets each ledger together with the writer between cases, because `_resetForTests` clears the writer's listeners (W:344) while each ledger's registered flag survives. | A4, A5, A6, A7 | OBJ-1…5, 8 |
| **P6** | The file's header docblock: drop "failures log + drop" for a slot timeout and state the per-acquisition bound. | A9 | OBJ-5 |
| **P7** | **Step 7, one read, no window:** (i) after deploy, the new boot line in `out.log`. This is the same-emitter control the old code never had: it proves the deployed process runs this code. (ii) The panel route's `batchWriter` block shows `slotTimeouts` for all six tables, `totalFlushed` still advancing between two reads, and `flushFailedRows` / `overflowDrops` reported as read. (iii) A UI look at the Data Archive panel (Claude-in-Chrome) to confirm it still renders. Stated limit, from §A3: a contention event cannot be expected in the window, so staging proves the code is live and harmless, while the tests prove the behaviour. | A3, A12 | OBJ-6 |
| **P8** | **Step 10:** System Impact Map B70 row 2 (slot-timeout behaviour, the per-acquisition bound, the new counter); System Manual "Writer pipeline" (the same, plus the semaphore-vs-pool wording, A9); `#1037` am.5's text **amended** so it no longer gives `#1078` to row 119 (Langston r1 Ask 2); `#1078` closed with citations; `#1082` and row 119 given the forward notes below. | A9 | — |

**Forward notes, recorded on their owners' items at Step 10 (no new slots):**
- **Row 119 (shutdown drain, `#1034`):** once wired, `stopArchiveBatchWriter` inherits P3, so one call drains at most 5,000 rows per table. It needs a loop, plus a bounded drop-at-exit path for rows still kept when the deadline arrives (Langston F-5).
- **`#1082` (connect-timeout retry):** the keys in §A8 decide what a retry does: silent duplicate on four tables, chunk refusal on two. A connect timeout on chunk 1 reports the whole splice `flush_failed`, so a retry must not let a row be counted lost and then written (Langston r2 Ask 1).

**UNAUDITED items:** none. Every plan row cites a finding.

---

## 5. Plain-language summary

**What the audit found.** The writer saves the system's learning records in batches. When the database is too busy to give it a slot within 5 seconds, it throws that batch away. It has done that before, but not in the last 16 days: 52 million rows saved, none lost. The old trigger, a heavy dashboard count, now runs on its own database connection. The two ledgers that track whether every record landed can only get *more* accurate from this fix, never less. One new risk surfaced: once rows are kept instead of thrown away, a backlog could build, and one save could then hold a slot for a long time.

**The plan.** Wait for the slot before taking the rows, so a busy database delays them instead of losing them. Cap one save at 5,000 rows, about four times the busiest normal batch, so a backlog drains steadily without crowding out other database work. Add a counter and a log line that say "kept", not "dropped". Prove it with new tests and leave the existing tests untouched. On staging, prove the new code is running. Update the System Impact Map and the System Manual at Step 10.
