# B-ARCHIVE-WRITER-LIFECYCLE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN (increment A)

change-class: non_architecture

- **Batch:** `B-ARCHIVE-WRITER-LIFECYCLE`, `SPRINT_TO_LIVE_PLAN` row 119 · owner CC-C · reviewer Langston (S10, KD-254)
- **Scope:** r4 at `4fbc65f99`, approved twice (Langston `1585233172961038398` r1, `1585235824528855071` r2). Its §8 and §9 conditions are answered here, each by name.
- **This document covers increment A only** (OBJ-1, 2, 3, 4, 6, 7), as the r1 ruling's Q3 requires. Increment B (OBJ-5, OBJ-8, the B70 writer) is written on top of row 120's code, which cleared Step 4 with conditions at 12:0xZ today (`1585255306986922058`; folded at `f3d627851`). Increment B gets its own Step 2 section later.
- **Code ref read:** `a23ae3305` (clean tree apart from an untracked local launch file). Every `path:line` below is at that ref. The three writer files, `server/index.ts`, `operation-queue.ts`, `data-aggregator.ts` and the lifecycle-trace fence test are unchanged between `4fbc65f99` and `a23ae3305` (`git diff --stat` empty).
- **KD-207 r4:** `outcome-neutral` (§7).
- **`DEPLOY_WINDOWS`:** no row. Every verification is a unit test (§8).

---

## 0. Previously stated vs now

- **PREVIOUSLY STATED:** OBJ-3's deadline is "taken from the existing `SHUTDOWN_BUDGET_MS`". **NOW:** a named sub-budget of it, `archiveDrain` 3,300 ms, inside a table whose sum is fenced at 9,500 ms (§5.3). **REASON:** r1 C-4 and r2 C-1.
- **PREVIOUSLY STATED:** OBJ-1's fixtures are "sized to the real population, read at Step 2". **NOW:** a 5-second xStock ticker flush is p50 450 / p90 480 / p99 513 / max 606 rows (n = 4,324 flushes, staging out log 12-22 15:00–21:00Z). **REASON:** measured; one flush is normally one chunk, so the multi-chunk cases are tested with fixtures sized to a backlog, and the normal case with ~500 rows.
- **PREVIOUSLY STATED (scope OBJ-7):** the liveness hold "is bounded by roughly 10 s of acquire wait plus the 25 s `statement_timeout`", subject to a Step 2 check. **NOW:** the bounded branch holds (§4.6). **REASON:** the setting is honored end to end on staging's direct database host.
- **PREVIOUSLY STATED (scope §4):** the partition runway constants (14 days ahead, alert under 4). **NOW:** the creator last ran Dec 23 01:00 and created the 2027-01-06 partitions, 14 days ahead (§4.5). **REASON:** r1 C-1 and r2 C-6 asked for the last run, not the schedule.
- **PREVIOUSLY STATED (scope OBJ-2):** the intake policy is "drop the oldest or refuse the newest". **NOW:** refuse the newest (§5.1). **REASON:** r1 C-3 and r2 C-4.

## 1. What the audit found, in one paragraph

The ticker writer still empties its buffer before it writes and puts the whole batch back on a transient failure, so chunks that already landed are written again, and a large re-buffer can throw (`#1032`). Its timer can run two flushes of one class at once. Seven of the eight writer:class buffers have no bound at intake; their bound lives only in the retry catch. The shutdown drain has no deadline, the operation queues after it wait up to 10 s each (longer than the 10 s PM2 allows for the whole stop), and the one shutdown we know overran (12-05) was killed by PM2 before the ring flush ran. Pages raised inside the drain race `process.exit`. The two reviews homed here (`#1036`, `#1037`) close on evidence, with no code.

## 2. The six sources read

| # | source | read | for |
|---|---|---|---|
| 1 | code at `a23ae3305` | the three writers; `server/index.ts:1712-1788`; `core/boot_orchestrator.ts:39-52`; `utils/operation-queue.ts:226,257-263`; `services/data-aggregator.ts:272-287`; `xstock-bar-availability.ts:451-455`; `book-state-ring-store.ts:77`; `db.ts:72-100`; drizzle-orm 0.39.1 `node-postgres/session.js:80,89`; pg-pool 3.7.0 `index.js:417-425` | every finding below |
| 2 | staging logs and host | `/home/deploy/.pm2/pm2.log` stop/exit pairs; `out__2026-12-22_21-00-57` ticker flush sizes; `error__*` 12-17..12-23 statement-timeout cancels; `/var/log/dawntrader/b74-daily-partitions.log`; the cron line | §4.3, §4.5, §4.6 |
| 3 | System Impact Map | bar writer entry (lines 555-564, incl. the shed routing rule and minutes-of-cover table); the writer latches and ticker in-flight set (line 80); B70 row 2 (2400); ticker row 5 (2527) | §3 |
| 4 | System Manual | "Writer pipeline" (12383); "Graceful Shutdown" §23 (8328-8350); BUG-015 (7606-7608) | §3, §9 |
| 5 | ledger and reports | `RUNNING_ISSUES` `#1032`, `#1034`, `#1036`, `#1037`, `#705`, `#918`, `#1082`; `F_G_1_COMPLETION_REPORT`, `B_ARCHIVE_NETWORK_RETRY_COMPLETION_REPORT`, `B_XSTOCK_INTAKE_SELF_RECOVERY` records | §4, §6 |
| 6 | provenance | done at Step 1 (scope §4, introducing commits quoted). `bridge/canonical/`: not required, every component postdates the 2026-01/02 change | — |

## 3. System Impact Map and System Manual read

- **Bar writer** (SIM 555-564): four ordering rules, of which rule 2 (remove after the write) and rule 3 (one flush per class) are process-local. This batch keeps both and adds no writer to the front of the buffer. The shed alert routing rule (seven keys, resolve-only, owner CC-A until a writer owner is named) still applies; its body changes wording (§5.1). The minutes-of-cover table is the bound's meaning in time: ticker:xstock_spot covers ~9 minutes at the US-session rate.
- **Writer latches and ticker in-flight set** (SIM line 80): `tickerInFlight` is replaced by a per-class single-flight map in the ticker writer (§5.2). The SIM entry is rewritten at Step 10.
- **Downstream of the bar tables:** the xStock scanner, the OHLC aggregator, the VTS runner and the bar cache read them. None reads write order. This batch changes stored content only under overflow (§7).
- **Shutdown:** the SIM has no entry for the shutdown handler's budget. The System Manual's §23 and BUG-015 describe an older handler (wrong lines, an ML service step that no longer exists, no archive drain). **Governance gap, flagged:** both are corrected at Step 10, and §23 gains the budget table.
- **Contradiction check:** none between scope and System Manual. The System Manual is silent on the writers' intake bound and on the drain deadline; that silence is the gap Step 10 fills.

## 4. Findings

### 4.1 Ticker writer: remove-before-write, whole-batch re-buffer, no single-flight (OBJ-1)
- **F1.** `flushTickerAssetClass` empties the buffer before any write (`ticker-batch-writer.ts:128`), loops 1,000-row chunks under one slot (`:139-142`), and on a transient failure puts the **whole** batch back (`:176`). Chunks before the failing one are written twice. The ticker key is `(captured_at, symbol, id)` with `id` a serial (database map catalog: that primary key is the only constraint on the ticker tables), so a second write is a silent duplicate, not a conflict. A duplicate needs an earlier chunk to have committed, so a flush over 1,000 rows or a commit whose acknowledgement was lost.
- **F2.** The re-buffer spreads the whole drained batch into `unshift`; the 50,000 cap applies only afterwards (`:177`). A 125,000-argument spread throws `RangeError` on Node v20.20.0 (Langston's 2026-11-16 measurement, on `#1032`).
- **F3.** The timer fires every 5 s with no in-flight guard (`:234-241`). `tickerInFlight` (`:223-230`) only lets the drain wait; it does not stop a second flush of the same class. Today that is harmless only because each flush owns the rows it spliced out. Once rows stay in the buffer during the write (OBJ-1), two flushes of one class would read the same rows.
- **F4.** A permanent failure drops the whole drained batch ("up to N rows dropped … earlier chunks may have landed", `:168-172`).
- **Census:** `flushTickerAssetClass` has exactly one caller (`:224`, via `trackedTickerFlush`) and exactly one entry point, the timer at `:234`. `stopTickerWriter` is reached from the drain (`ohlc-batch-writer.ts:1213`) and tests only.

### 4.2 Intake bounds (OBJ-2)
- **F5.** The xStock bar class refuses at intake (`ohlc-batch-writer.ts:800-807`). The other three bar classes push with no cap (`:809`), and so do all four ticker classes (`ticker-batch-writer.ts:121`).
- **F6.** The only bound for those seven is in the retry catch: bars `:1113-1123` (splice the oldest at `:1117`), ticker `:177-185` (`:179`). Both pages go through `alertWriterShed` (`ohlc-batch-writer.ts:633`; 12 uses in 3 files, all writer code or its test).
- **F7.** The bar catch-shed runs inside the only in-flight flush of its class, so today it does not break the single-front-writer invariant (`:976-978`). An intake-side drop-oldest **would**: it would remove rows from the front while a flush holds `n` (`:980`) and later splices `n` (`:1049`). That is r1 C-3.
- **F8.** Producers ignore the ticker return value (`crypto-spot-archiver.ts:273`, `equity-spot-archiver.ts:391`, `kraken-futures-archiver.ts:184`). For bars, only the equity archiver reads the outcome (`equity-spot-archiver.ts:137`); the crypto (`:254`) and futures (`:141`) producers ignore it. So a new `'bound'` outcome on a non-xStock bar class changes no caller.

### 4.3 The shutdown drain and the handler budget (OBJ-3)
- **F9.** The drain (`ohlc-batch-writer.ts:1192-1251`) has no deadline. It awaits every in-flight bar flush, one final flush per class, two certificate repairs (`:1176-1177`), the ticker leg, the residue page (`:1229`) and the xStock handoff record, a database transaction (`:1247`). None is bounded by the shutdown budget.
- **F10.** The handler's try arm (`server/index.ts:1717-1767`) runs, in order: the drain; `shutdownAllQueues` (each queue `shutdown(timeoutMs = 10000)`, `operation-queue.ts:226`, so 10 s each, longer than PM2's whole window); synchronous stops; `dataAggregator.shutdown`, which takes no time: it sets its shutting-down flag (`data-aggregator.ts:274`) before its "final flush" (`:285`), and `flush` returns at once when that flag is set (`:124`); `persistTrailingStates` (synchronous); the ring flush, bounded at 5,000 ms inside (`book-state-ring-store.ts:77`). Then `process.exit(0)`.
- **F10a (outside scope).** That same ordering means the aggregator's final flush never writes: up to one flush interval of its passive telemetry file is dropped at every stop, uncounted. Not an archive writer and not on this batch's path. **DISPOSITION: decision required — proposed to Kyle through PM as a fold into this batch (one line: flush before setting the flag, bounded by its budget row); no work until he slots it.**
- **F11.** The budget constant exists: `SHUTDOWN_BUDGET_MS = PM2_KILL_TIMEOUT_MS - 500` = 9,500 (`xstock-bar-availability.ts:453-455`). Today it bounds only the failure trace. The fence (`b-xstock-bar-availability-lifecycle-trace.test.ts:86-92`) asserts each consumer individually, never the sum.
- **F12 (measured).** `pm2.log`, stop-to-exit pairs since 2026-11-20: 22 pairs; 1 s ×1, 2 s ×3, **3 s ×16**, 4 s ×1, and **one SIGKILL at 10 s** (2026-12-05 03:20:47). In that one, the equity feed disconnect (the drain's first act) is logged at 03:20:37 and no ring-flush line follows: the drain or a step after it overran and the ring flush never ran. The prior clean stop (03:19:17) logged a 113 ms ring flush. Resolution is one second (pm2 stamps). **Per-step timings are out of reach:** the app's out log reaches back to 12-16 and the last stop was 12-07 (no restart since), so no step-level timing exists for any stop in reach.
- **F13.** `#705`'s late-arrival item: the crypto spot and Kraken futures feeds are not stopped during the drain (`:1204-1206` stops xStock intake and the equity archiver only), so rows arrive during the final flushes and are lost at exit, uncounted. The residue page counts only rows held from before the mark (`:1208-1215`, the 1 ms spin at `:1215`).
- **F14.** A second SIGTERM listener exists (`core/boot_orchestrator.ts:51-52`). It only stops the VTS runner and never exits, so it cannot cut the drain off. Repo-wide, the only other signal listener in `server/` is a hand-run script (`server/scripts/phase7-observation-logger.ts:87`).

### 4.4 Pages during the drain (OBJ-4)
- **F14a (residual, no work).** `shutdownHandler` has no re-entry guard, so a second signal would start a second drain. PM2 sends one signal and then kills, so it is not reached in our stops; recorded, not built.
- **F15.** Only the residue page is awaited (`:1229`). These are `void` and race `process.exit`: `alertPermanentWriteFailure` (bars `:1091`, ticker `:172`), `alertWriterShed` (`:1123`, ticker `:185`), `alertXstockBufferFailStop` (`:373`, `:806`, `:1112`), `alertXstockStuckFlush` (`:445`).

### 4.5 `#1036` — the unroutable bar (OBJ-6)
- **F16.** "no partition of relation … found for row" matches no arm of `isTransientWriteError` (`ohlc-batch-writer.ts:144-170`), so for the three non-xStock bar classes it is permanent: the snapshot drops and `alertPermanentWriteFailure` pages once per writer:class per 6 h, critical and resolve-only, and the latch clears only on a successful flush (`:537-539`, `:1057`). Earlier chunks may already have landed. **xStock bars differ**: a partition miss during admission is marked unconfirmed and retried (`xstock-bar-availability.ts:764-789`); `#1036` is about the non-xStock classes, so OBJ-6's test uses one of them.
- **F17 (r1 C-1, r2 C-6 — last successful run).** The cron line on staging runs the creator daily at 01:00. Its log (`/var/log/dawntrader/b74-daily-partitions.log`) was last written Dec 23 01:00 and ends "done. 12 new partitions created", including `crypto_perp_ohlc_1m_2027_01_06` and `crypto_perp_ticker_snap_2027_01_06`: 14 days ahead. Both tables are in `DAILY_PARTITION_CUTOVERS` (`daily-partition-cutover.ts:49-50`, Langston r2).

### 4.6 `#1037` — the writer side (OBJ-7)
- **F18 (drizzle hop, confirmed).** drizzle-orm 0.39.1 `node-postgres/session.js:80` and `:89` call `client.query` where `client` is the app's `Pool`, so `db.execute` goes to pg-pool `Pool.query` (`index.js:417-425`), which releases the client only in the query's own callback.
- **F19 (r1 C-2 — is `statement_timeout` honored?).** Yes, on staging. The database URL points at the direct host (`db.<ref>.supabase.co:5432`, no pooler) and carries no `options` or `statement_timeout` override (count 0; only one database URL variable). The server cancels at 25 s: error logs 12-17..12-23 hold "canceling statement due to statement timeout" lines (0, 1, 0, 0, 0, 2, 3, and 1 in the current file), and `B-DB-POOL-GUARD`'s completion report measured `pg_sleep(26)` cancelled with 57014 at 25,027 ms. pg 8.13.1's own "Query read timeout" (`client.js:545`) appears 0 times in the same files. **So am.6's hold after an abandoned liveness read is bounded:** up to ~10 s of acquire wait, then up to 25 s of statement.
- **F20.** The pool headroom item and am.8 (pool waits naming the xStock scanner's ticker read since 12-19) sit on CC-A's reopened `B-DB-POOL-GUARD` item. **CC-A agreed** (OLD Claude `1585254581083045991`): nothing beyond the record; am.7 (4)(a)-(c) and am.8 are inputs to his item, and my pool-timing evidence goes with them.

## 5. The plan (increment A). Every item names the finding it falls out of.

### 5.1 P1 — intake bound, refuse the newest (OBJ-2) · from F5, F6, F7, F8 · ships first (r2 C-3)
- `bufferTickerSnap` (four classes) and `bufferOhlcBar` (crypto_spot, crypto_perp, xstock_perp) refuse a row when the buffer is at its bound. The row is not buffered and is counted per writer:class (`refusedAtBound`). A refused bar returns the existing `'bound'` outcome; a refused ticker row returns `false` as a throttled one does today (no caller reads it, F8).
- **The bound is per writer:class** in one code map, `INTAKE_BOUND`, defaulting every entry to `RETRY_BUFFER_MAX` (50,000). Row 119a raises the xStock ticker entry on its own. The xStock bar class keeps its own refusal and fail-stop, unchanged.
- **Why refuse the newest (r1 C-3, r2 C-4):** it never touches the front of the buffer, so the in-flight flush's `n` stays exact and no shed can interleave with a removal. It is the policy `B-XSTOCK-INTAKE-SELF-RECOVERY` already uses for xStock bars. During a long outage it keeps the oldest rows instead of the newest; the count lost is the same, and ticker rows have no re-fetch either way.
- ⚠️ **Departure, flagged for attack:** `F-G-1` `98640f00a` chose "shed the OLDEST" in the retry catch. This keeps its loud-drop principle ("a bound that drops loudly is the design") and changes which rows drop.
- **The page:** the first refusal per writer:class per latch window raises `alertWriterShed` with the body reworded to "refused N new rows at the bound" (same seven keys, same resolve-only routing, same latch). Refusals are logged once per flush tick with the running count, not per row.
- **Rule 18 deletion — the BAR shed only (Step 2 C-1):** the bar writer's transient branch has no `unshift`, so with intake bounded its retry-catch shed (`ohlc-batch-writer.ts:1113-1123`, non-xStock arm) is unreachable and is deleted with P1, logged in `DELETED_COMPONENTS_LOG`. ⛔ **The ticker shed is NOT deleted here:** `ticker-batch-writer.ts:176` still `unshift`s the whole batch until P2, so the shed is reachable until then. It goes in P2. The xStock fail-stop arm stays (an invariant alarm, not a shed).
- *Tests:* push past the bound while a flush is held → the buffer stays at the bound, the excess is counted, one page per latch window; a mutation removing the intake check fails; the accounting assertion (r1 C-3): offered = written + still buffered + refused, with no written row left and no unwritten row removed.

### 5.2 P2 — ticker writer: single-flight, remove each chunk after it is written (OBJ-1) · from F1, F2, F3, F4 · r2 C-4
- **Single-flight per class**, copied from the bar writer's `flushAssetClass` (`ohlc-batch-writer.ts:886-895`): a call that lands mid-flush joins the running one and is counted. `tickerInFlight` and `trackedTickerFlush` are replaced by it, and `stopTickerWriter` awaits the in-flight flush, then runs one final flush, as `stopBatchWriter` does.
- **Snapshot, write, remove.** The flush reads the first `n` rows without removing them. After each chunk's INSERT succeeds, that chunk's rows are removed **by identity**: a shared helper checks that the buffer's front holds exactly those row objects (by reference) and splices them; if not, it removes them by identity from wherever they are and counts and logs an invariant breach. With P1 and single-flight nothing else removes from the front, so the breach counter should stay zero; the check makes a future regression visible instead of silent.
- **Transient failure on chunk k:** chunks before k are already gone; chunk k and later stay in place. Nothing is put back, so there is no spread at any size (F2 dissolves).
- **Permanent failure on chunk k (scope OBJ-1's Step 2 decision):** drop **only chunk k**, counted and paged with its exact size; chunks after k stay for the next tick. A row-level bad value then costs its chunk, not the batch. A systemic permanent fault still loses every chunk, one per tick, under one latched page. ⚠️ The bar writer keeps dropping its whole snapshot on a permanent error (unchanged); flagged as an asymmetry.
- **Rule 18 deletion — the ticker shed (Step 2 C-1):** with the `unshift` gone, the ticker shed (`ticker-batch-writer.ts:177-185`) is unreachable and is deleted in this item, logged in `DELETED_COMPONENTS_LOG`. **P1 and P2 land in ONE commit** (r2 C-3 permits it), so no build ever has a capped intake beside a whole-batch re-buffer.
- **The bar writer gets the same identity check** on its existing `buf.splice(0, n)` (`:1049`, `:1069`), so both writers assert what they remove. Its removal stays whole-snapshot after the write (rule 2 unchanged).
- *Tests:* chunk 2 failing transient → chunk-1 rows inserted once across two flushes, chunks 2+ once on the retry; mutation restoring the pre-write splice fails; a transient failure on a 150,000-row flush does not throw; two overlapping timer ticks on one class insert disjoint rows; interleave: rows pushed and rows refused while an INSERT is held do not disturb the removal; normal-case fixture ~500 rows (F-measured p50 450).
- **Residual kept, not expanded (r2):** a connection drop after the server committed a chunk re-offers that one chunk, where today it re-offers the whole batch. Rides with `B-ARCHIVE-RETRY-BACKOFF` (proposed to Kyle via PM).

### 5.3 P3 — the drain deadline and the handler budget (OBJ-3) · from F9, F10, F11, F12, F13 · r1 C-4, r2 C-1, C-2
- **The budget table**, one exported constant beside `SHUTDOWN_BUDGET_MS`, each entry the worst case its step may take:

| step | budget (ms) | ENFORCED / DECLARED — the mechanism |
|---|---|---|
| `archiveDrain.flushes` — bars, ticker, pages | 2,800 | **ENFORCED:** `deadlineAt` passed into the drain and checked between chunks |
| `archiveDrain.handoff` — the xStock handoff record | 500 | **ENFORCED:** raced against its own instant, `flushDeadline + 500` (Step 2 C-2) |
| `b70Drain` — increment B | 700 | **DECLARED** in increment A; increment B enforces it |
| `operationQueues` | 300 | **ENFORCED:** `shutdownAllQueues(200)`; the loop polls every 100 ms and tests after the sleep (`operation-queue.ts:226-243`), so worst case ~300 (Step 2 C-7) |
| `aggregatorFlush` — P5 | 100 | **ENFORCED:** P5's race, which resolves with a logged miss and never throws (F10a C-1, C-3) |
| synchronous stops + trailing states | 100 | **DECLARED — no mechanism.** `persistTrailingStates` is a synchronous disk write; the stops are synchronous |
| `ringFlush` | 5,000 | **ENFORCED:** `RING_SHUTDOWN_FLUSH_TIMEOUT_MS` |
| **sum** | **9,500** | **= `SHUTDOWN_BUDGET_MS`.** The lifecycle trace draws on the unspent tail; do not add a trace row |

- The fence in `b-xstock-bar-availability-lifecycle-trace.test.ts` gains one assertion: the table's sum ≤ `SHUTDOWN_BUDGET_MS`, and `ringFlush` = `RING_SHUTDOWN_FLUSH_TIMEOUT_MS` (r2 C-1). The handler logs each step's elapsed time in one line, so the next restart measures what F12 could not.
- ⚠️ **Judgement call, the main one:** 3,300 ms is what remains after the ring flush's fixed 5,000. Typical whole stops take ~3 s at one-second resolution (F12), so most drains fit, but a drain slower than 3.3 s now ends in a counted residue and, if xStock rows are held, in the designed refused handoff (exit 1 with the lifecycle trace) instead of completing. The alternative is to let the ring flush take what remains, capped at 5,000, which gives the drain more room; that changes 3n.q8's fixed bound. I recommend the fixed table as written and the per-step timing line, then revisiting the split on measured numbers. **Langston to rule.**
- **The drain takes `deadlineAt`.** `drainArchiveBuffersForShutdown(deadlineAt)`; the handler passes `shutdownStartedAt + archiveDrain`.
- **Checked between chunks (r2 C-2):** both writers' chunk loops check a module-level drain deadline before each chunk. Past it, the loop stops and the flush takes its retained branch (rows stay in the buffer, counted as residue). The drain also races its legs against the deadline, so it can return with a flush still in flight; that flush's rows are still in the buffer (P2 and the bar writer's rule 2) and are counted.
- ⚠️ **Bar residue may over-count.** The bar writer removes its snapshot only after every chunk, so chunks written before the deadline still count as held. That is the loud side, and the upsert makes a rewrite harmless; stated, not fixed.
- **Late arrivals (`#705`, F13) — writer-side intake close, as agreed with CC-A (`1585254581083045991`).** At the drain's start, before the final flushes, all eight buffers stop accepting rows (xStock bars already do, `:1204`). A refused row is counted per class as refused-at-shutdown and shown **on the residue page, separately from the held-from-before count** (CC-A condition a); the close happens **before** the final flushes (condition b); a test sends a row after the close and asserts it is counted, not silently dropped (condition c). This replaces stopping the crypto and Kraken feeds, which would add a third and fourth feed-stop path for no extra coverage. The old shape is recorded as superseded on `#705`, citing CC-A's answer. **With intake closed before the mark, the 1 ms spin at `:1215` has nothing left to separate and is deleted** (rule 18).
- **The handoff record is bounded too.** `recordXstockWriterHandoff` is raced against `deadlineAt`; a miss throws, which the handler's catch already turns into the lifecycle trace and exit 1. The deadline changes **when** the drain gives up, never what a clean handoff means.
- *Tests:* an INSERT held forever → the drain returns by its deadline, the residue page carries the held count, and the handler reaches `process.exit`; a normal drain is unchanged; the late-arrival test (condition c); the fence sum.

### 5.4 P4 — pages awaited during the drain (OBJ-4) · from F15
- While the drain runs, the writers put each page promise (permanent failure, refusal at bound, xStock fail-stop) into a pending set instead of `void`. The drain awaits the set, bounded by `deadlineAt`, before the residue page. Outside the drain nothing changes: the 5-second timer never waits on a page.
- *Test:* a permanent failure on the final flush produces an awaited page before the drain returns; a mutation back to `void` fails.

### 5.5 OBJ-6 — `#1036`: (c) no work, withdrawn · from F16, F17
- Loud (one critical resolve-only page per writer:class that stays until resolved) and monitored (the creator ran Dec 23 01:00, 14 days ahead; health alert under 4 days). Recorded on `#1036` with these citations at Step 10.
- *Test (Step 3):* the permanent page fires for the real "no partition of relation … found for row" text on a non-xStock bar class.

### 5.6 OBJ-7 — `#1037` writer side · from F18, F19, F20
- No code. `#1037` closes at this batch's close with: panel counts done (`B-DB-SIZE-RELIEF`); drain order = row 120; B70 shutdown flush = increment B; am.6 answered, bounded branch (F19); drizzle hop confirmed (F18); headroom and am.8 on CC-A's item, agreed (F20).

### 5.7 Langston's Step 2 conditions (CLEARED to Step 3, `1585277491013095508`), and where each lands
- **C-1 (blocking):** the ticker shed is deleted in P2 with its `unshift`; P1 deletes the bar shed only; P1+P2 land in one commit. Folded into §5.1 and §5.2.
- **C-2:** `archiveDrain` splits into flushes 2,800 / handoff 500, each its own row, both in the fence. Folded into the §5.3 table. The handoff races `flushDeadline + 500`, not the flush deadline.
- **C-3:** **3,300 (now 2,800 + 500) is PROVISIONAL, set against a gauge coarser than its margin.** F12 is 1 s PM2 resolution on the whole stop and cannot tell a 2.1 s drain from a 3.4 s one; "most drains fit" is withdrawn as unestablished. **The revisit is a named item inside this batch (disposition 1):** Step 7 reads the per-step timing line from the deploy restart and every restart until Step 11, and records flushes and handoff times; if either exceeds 80 % of its row, Step 9 re-splits the table on those numbers before close.
- **C-4:** whole-snapshot removal stays (`:1049`). The between-chunk check carries `committedBeforeDeadline` per class, and the residue page reads "held N, of which M already committed (upsert-safe)".
- **C-5:** the chunk-drop asymmetry is written as a DERIVED RULE in both writers' comments and the System Manual: **the writer whose loss is permanent gets the finer-grained drop.** Bar rows are re-offered and the upsert makes a rewrite harmless; ticker snapshots have no re-fetch path (`ticker-batch-writer.ts:155-163`).
- **C-6:** refuse-the-newest approved. (a) The refusal page's body and `metadata.cap` (`:646`, `:655`) take the refusing class's `INTAKE_BOUND` entry, not `RETRY_BUFFER_MAX`. (b) The xStock fail-stop compare (`:1103`) reads the same `INTAKE_BOUND` entry as xStock intake, fenced by a test that a raised entry moves both. The SIM's minutes-of-cover note gains: after P2 the in-flight snapshot occupies the bound.
- **C-7:** `operationQueues` gets `shutdownAllQueues(200)` against its 300 row (⚠️ judgement call carried to Step 4: today each queue may wait up to 10 s for a queued paper-trading job, which already exceeds the kill; a 200 ms wait stops waiting sooner, while a running job keeps running until `process.exit`. Queue depth at past shutdowns was not measurable in the out-stream reach.); every row is marked ENFORCED or DECLARED; the fence asserts the sum and names the two DECLARED rows so it cannot be read as end-to-end proof.
- **F10a:** FOLD APPROVED by Langston (`1585278649534251198`, relayed by PM `1585278805419888642`) with five conditions; it is **P5** below, with its own 100 ms row split out of the old 200 (F10a C-3).

### 5.6a P5 — the aggregator's final flush actually writes (F10a) · from F10, F10a · Langston F10a C-1…C-5
- **Defect (outcome 1):** `dataAggregator.shutdown()` sets `isShuttingDown` (`data-aggregator.ts:274`) before the "final flush" (`:286`), and `flush()` returns early on that flag (`:124`), so the named step writes nothing. Intent is stated twice (`// Final flush`; `index.ts:1739` "Flush pending data before shutdown"). Lines re-cited with their text at the implementing ref.
- **Magnitude (Langston, measured on staging 12:48Z):** per-30 s p50 25, p90 28, max 42 records, about 6 KB. **Nothing reads the content** (only `aggregate()` itself and `disk-file-tiering.ts` move the files). ⛔ **The completion report may not describe this as recovering data a model uses** — it is correctness housekeeping on a retained corpus.
- **Shape (C-2):** clear both timers → final flush → set the flag. Rows captured during the final flush's await are counted and logged in the same line (one `console.warn`, no alert), matching this batch's refused-at-shutdown standard.
- **Bound (C-1, C-3):** the flush is raced against 100 ms; on a miss the race **resolves** with a logged miss and `shutdown()` keeps its own catch, so a slow write can never send the handler to its failure trace and `exit 1`.
- **Locked-module header (C-5):** `data-aggregator.ts:1-20` reads "LOCKED MODULE … DO NOT MODIFY without architectural review". No CI fence covers the file. Langston's F10a ruling is the review: the header gains a dated line naming it, and Step 10 records it. Class stays `non_architecture`.
- *Tests (C-4):* (i) records captured before `shutdown()` are in the file after it resolves; (ii) mutation: flag-before-flush fails; (iii) a held `appendFile` makes `shutdown()` return by its bound **and the handler still reaches `process.exit(0)`**, not the catch.
- §13 side note from Langston's census: `dataAggregator.setMode` has zero callers, so `mode` is permanently `passive`; disposition 5, no work, dissolved by that citation.

### 5.8 Nothing in this plan is UNAUDITED.

## 6. Ledger items this batch closes or amends (Step 10)
- `#1032` (P2); `#1034` legs 2 and 3 and its 11-16 page item (P1, P3, P4; leg 1 already discharged); `#1036` (5.5); `#1037` writer side (5.6, final close after increment B); `#705` late-arrival item superseded (P3); **`#918` — fixed by `F-G-1` OBJ-9, heading still reads open (`RUNNING_ISSUES` line 5787): closed with that citation** (disposition 1, found by `history.mjs`).

## 7. KD-207 r4 — outcome-neutral
- **Streams touched:** the four `*_ohlc_1m` tables and the four `*_ticker_snap` tables. The bar tables are decision inputs (scanner, OHLC aggregator, VTS runner, bar cache).
- **Why neutral:** in normal operation every stored row is unchanged — same rows, same values, same upsert. Content differs only under overflow (which rows survive an outage longer than the bound) and at shutdown (rows refused after the close instead of lost unseen). Both are counted and paged. No decision input, threshold or model changes, so no `calibration_epoch_boundaries` row.

## 8. Verification, deploy and class
- Unit only: the tests listed under P1-P4 and OBJ-6. No staging observation window, so no `DEPLOY_WINDOWS` row (r1 "Also"). Step 7 reads the next restart's per-step timing line and residue page as evidence, not as a window.
- **Class:** stays `non_architecture` for increment A. It bounds existing steps and adds no component. Re-examined at increment B's Step 4 (r1 "Also").

## 9. Governance owed at Step 10 (increment A)
System Impact Map (bar writer entry; ticker writer row and the line-80 latch/in-flight entry; a shutdown-budget entry) · System Manual ("Writer pipeline"; §23 "Graceful Shutdown" and BUG-015 rewritten to today's handler with the budget table) · `DELETED_COMPONENTS_LOG` (two retry-catch sheds, the spin, `tickerInFlight`) · `RUNNING_ISSUES` (§6) · `CHANGES_AND_FIXES` · `BATCH_CATALOG`, `PHASE_HISTORY`, `SPRINT_TO_LIVE_PLAN` row 119.

## 10. AUDIT AIDS RUN

**Census and code search** — run at `a23ae3305`, census header `CENSUS <symbol> at a23ae3305 (working tree)` for each; code search on the same clean tree (`git rev-parse HEAD` = `a23ae3305…`). Output kept at the session scratchpad `census119b.txt`.

| symbol (`--file`) | census | followed into |
|---|---|---|
| `flushTickerAssetClass` (ticker writer) | 1 use, 1 file; entry `[setInterval] ticker-batch-writer.ts:234` | F1, F3 |
| `bufferTickerSnap` | 22 uses, 6 files; producers crypto-spot `:273`, equity-spot `:391`, kraken-futures `:184`; 2 tests | F5, F8 |
| `stopTickerWriter` | 14 uses, 3 files; reached from the drain (`index.ts:1722`); test | F9, P2 |
| `drainArchiveBuffersForShutdown` | 14 uses, 5 files; `index.ts` start file; 3 tests | F9, F13 |
| `bufferOhlcBar` | 80 uses, 9 files; producers crypto-spot, equity-spot, kraken-futures; 5 tests | F5, F8 |
| `doFlushAssetClass` | 1 use, 1 file; entry `[setInterval] ohlc-batch-writer.ts:1144` | F7 |
| `alertWriterShed` | 12 uses, 3 files (both writers, one test) | F6, P1 |
| `shutdownAllQueues` | 1 use, 2 files (`index.ts:1728`); 0 entry points | F10 |

Every hit is followed; test files are accounted as tests. **Entry points enumerated first:** one timer per writer (`:234`, `:1144`); the shutdown is a signal listener, which census cannot see, so the listeners were enumerated by hand (F14: `index.ts:1787-1788`, `boot_orchestrator.ts:51-52`, and one hand-run script).

**History** (`node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase`, run at `eeb37af29`): ticker writer 14 commits, 9 attributed to 6 batches, 5 unattributed; bar writer 36 commits, 10 batches; `server/index.ts` 196 commits, 47 batches. The lead it produced: `#918`'s stale open heading (§6).

**Census "cannot see" lines, quoted:** raw SQL strings · string-keyed access · dynamic `import()` or `require()` with a computed path · JavaScript, shell, Python and systemd files ("scripts/ holds most of the JavaScript, including the crew tooling itself") · TypeScript outside both tsconfig includes ("scripts/ is the largest") · routes reached by HTTP string · systemd units and cron on a host · "entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)".

**The eight blind-spot lines:**
1. **Two value lists agreeing:** the eight writer:class names appear in both writers' buffer maps and in `INTAKE_BOUND`; P1 types the map as `Record<ArchiveAssetClass, number>` per writer so a missing class fails to compile. The shed alert's seven keys (SIM 563) were compared by hand with the eight classes minus xStock bars: they agree.
2. **Literal copies of a list:** `ALL_ARCHIVE_CLASSES` (bar timer and `stopBatchWriter`) and the ticker timer's four literal calls (`:236-239`) are two copies; P2 replaces the literal calls with the same derived list.
3. **Properties and fields:** `tickerBuffers[...]`, `buffers[...]`, `inFlight[...]` are object fields the symbol modes cannot see; all writes to them were found by hand in the two files (intake, flush, shed, drain).
4. **Sibling producers of one label or panel:** the "writer stats" the panel reads come from both writers' telemetry getters; P1 adds `refusedAtBound` to both, in one change.
5. **What a site means:** the residue count is "held from before the mark"; the new refused-at-shutdown count is a different quantity and is shown separately (CC-A a).
6. **Error paths:** the permanent and transient branches of both writers and the handler's catch were read line by line (F4, F9, F11); the "no partition" text was checked against the classifier (F16).
7. **A library's own behaviour:** drizzle and pg-pool read at their installed versions (F18); pg's query timeout and the server's statement timeout distinguished by their messages (F19).
8. **Files outside the TypeScript programs (`scripts/`):** the census output does not say it excludes `scripts/`; it does. The partition creator (`scripts/b74-create-daily-partitions.ts`) is there, so its behaviour was read on the host (F17), not through the aids.

**Fresh reader:** `REVIEWER: claim-only · eight mechanism and absence claims (F1, F3, F5-F7, F8, F10, F14, F16) — what other states are consistent? · 6 consistent, F10 inconsistent (the aggregator's final flush is a no-op, not unbounded), F16 incomplete (xStock admission retries) · re-derived y (`data-aggregator.ts:124,274,285` read; F10, F10a, the budget table and F16 corrected).` Not re-read by a reader: the F12 restart timings (from the PM2 log, my own read) and F19 (my own read of the error logs and the database URL).

## 11. Plain language

The audit confirmed every gap the scope named. One price-snapshot saver writes some rows twice after a hiccup and can run two saves of the same data at once; seven of the eight save queues have no size limit until something has already gone wrong; and a restart can run long enough that the server is killed before its last steps, which happened once, on December 5.

The plan: cap every queue when a row arrives and say so loudly when the cap is hit; make the snapshot saver remove rows only after they are saved and run one save at a time per queue; give the restart a fixed time budget, step by step, that adds up to less than the kill limit; count the rows that arrive after saving stops instead of losing them unseen; and make sure the warnings raised during a restart are actually sent. Two open reviews close with evidence and no code. Nothing here changes how the system trades.
