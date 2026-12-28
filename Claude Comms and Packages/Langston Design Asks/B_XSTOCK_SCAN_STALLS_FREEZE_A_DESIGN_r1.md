# B-XSTOCK-SCAN-STALLS — FREEZE REPAIR, OPTION A: DESIGN r1 (one gate: rule on this design before code)

change-class: architecture (the batch's declared class)

- **Owner:** CC-C (ANALYST Claude). **Reviewer:** Langston. **Batch Step:** 3 of 11 (design note under plan item P-5, written before code per rule 15).
- **Authority:** KD-276 (Kyle, 2026-12-27): make each alert write cheap, **then batch each burst** (options paper `408ff245f`, B then A), with the two alarms. Kyle 2026-12-28 (relayed by PM 1587049494372028528): start now if Langston and ANALYST agree; Langston AGREE 1587054051529588859.
- **Depends on:** option B (`B_XSTOCK_SCAN_STALLS_FREEZE_B_DESIGN_r1.md`, at `184e8409f`), dispatched 1587058886836494539. This note assumes B; §5 says what A alone would and would not do.
- **Code read at:** `origin/migration/aws-supabase` @ `542f75826`.

## 1. What is left after B, and why A is still needed

B makes one write about 15 ms instead of about 250 ms (measured, B note §2). Two problems survive it:

1. **A fire-and-forget burst still loses writes on the head lock.** The head lock (`system-alert-file-lock.mjs`, `withAlertFileLock`: `WAIT_MS = 5_000`, `RETRY_MS = 100`, throw after the deadline) makes every in-process writer contend for the file one at a time. The head-lock replay (pre-audit §2.3, 2026-12-27, the real lock imported from `05fdabe71`) measured it: 97 writers of 200 ms ⇒ **17 written, 80 threw** `failed to acquire lock after 5000ms`. The replay's 17 fits one write per (write time + about one 100 ms retry gap): 5,000 / (200 + 100) ≈ 17. By the same arithmetic B's 15 ms admits about 5,000 / (15 + 100) ≈ 43 writers per burst — an estimate, to be measured in §4's contention test — so the 66- and 97-mark bursts and the 450-row rail burst of Nov 26 still overrun it. Callers mostly log the throw and move on (e.g. `vts-rail-reporting.ts:138-139`, `[VTS_RAIL][DECIDED_MARK_FAILED]`), so a lost write is a lost alert or a lost mark. **A must remove in-process contention, not just shorten it.**
2. **Every write still pays one lock acquisition and one file replace.** 450 writes are 450 renames of a 2 MB file (B's shape): about 7 s of disk work in 15 ms slices. B removes the freeze; A removes the waste.

## 2. The design — group commit inside the store

**A1. One in-process writer: a queue and a flusher.** Every mutating function — `addAlert`, `fireDue`, `ackAlert`, `resolveAlert`, `markResurfaced`, `mergeAlertMetadata`, `resolveReceivedWatchdogAlert`, `__backfillResolveProvenance__` — stops taking the lock itself. It validates its arguments synchronously exactly as today (actor allowlist, evidence, category: every refusal still throws at the call), then **enqueues an operation** (a pure function `(rows, now) => { rows', result }`) and returns a promise.
- A single flusher drains the queue: **one** `withAlertFileLock`, **one** read (B1's cache), apply every queued operation **in enqueue order** against the snapshot, **one** `writeAllAlertsAtomic` (B2: only changed rows stringified), then resolve each operation's promise with its own result.
- Each operation sees the state left by the operations before it in the same batch, so dedupe (`addAlert` on a key minted earlier in the batch returns that row), one_shot suppression, resolve-of-a-row-minted-this-batch and merge-after-mint all behave exactly as they do today when the same calls run one after another.
- An operation that throws while applying (today's in-lock refusals, e.g. resolving an unknown id is `null`, not a throw — census at Step 3) rejects **its own** promise only; the rest of the batch is written.
- Operations arriving during a flush wait for the next flush. The flusher is scheduled with `setImmediate`, so a synchronous loop of fire-and-forget calls lands in one batch.
- **Batch cap: 500 operations.** Above it the flusher writes and starts another batch after yielding to the event loop (`setImmediate`), so no single flush becomes a long synchronous stall. 500 changed rows stringify in about 10 ms on B's measured rate (79 ms for 6,722 rows).

**A2. The two clearing helpers become one batch each.** `resolveAlertsByDedupeKey` and `…Prefix` (`system-alerts.ts:864`, `:888`) today call `resolveAlert` once per row and await each: N flushes. They enqueue all N resolves at once and await them together: one flush. This is the 66/60-mark clearing shape Langston named in r2 (1585653048154259528).

**A3. Awaited per-item loops at the call sites are left as they are.** The VTS rail sweep (`vts-rail-reporting.ts:276-325`) and the venue-quiet duration sweep (`venue-quiet-alerting.ts:308-444`) await each write before the next, often because the next step reads the previous result (`addAlert` then `mergeAlertMetadata` on the returned id, `:166-211`). Under A1 each awaited call is one flush of about 15 ms with an async lock acquisition between, so the clock runs between writes (the head-lock replay already shows acquisition yields: 147 ms worst drift at 200 ms per write). Rewriting those loops to fire concurrently would change their ordering logic for a saving of seconds of background time, not of clock time. **Not done; stated so it can be ruled.**

**What does NOT change:** the file format, the lock (still the cross-process guard against the CLI, the watchdog store and the deploy tooling), every function's signature and return value, every refusal, the reader functions (`readAllAlerts`, `listAlerts`, `listSurfaceable`, `getAlertDedupeState` — they read the B1 snapshot and never queue).

## 3. Read-your-writes, stated

A caller that awaits a write and then reads (`readAllAlerts`) sees its write: the promise resolves only after the batch is on disk and the B1 cache holds it. A caller that does **not** await (fire-and-forget) and then reads synchronously may not see it yet — **that is already true today** (an un-awaited `addAlert` has not taken the lock when the next line runs). Census of fire-and-forget-then-read at Step 3; any found is listed in the Step-4 change list with its disposition.

## 4. The test (P-2, extended)

- **Deterministic gate:** a store seeded as in B's test runs 250 fire-and-forget mixed writes in one synchronous loop. Assert: **one** lock acquisition, **one** parse, **one** file replace; every promise resolves with the same result a sequential run of the same calls gives (equivalence oracle against the old store, row for row, including ids returned by dedupe hits and nulls for resolved targets).
- **Contention:** the 97-writer head-lock replay re-run against the new store ⇒ **97 written, 0 threw** (today 17/80). A second process holding the lock for 1 s delays the batch, it does not split or drop it.
- **Ordering:** add → merge → resolve → add-same-key in one batch gives the same final file and the same four results as the sequential run.
- **Isolation:** one operation made to throw inside the batch rejects only its own promise; the other 249 are written.
- **Cap:** 1,200 queued operations ⇒ three writes, with an event-loop turn between them (a timer scheduled before the burst fires before the last batch is written).
- **Mutation proof:** with the queue bypassed (each operation takes the lock itself, i.e. today's path) the one-acquisition and 97/0 assertions fail.

## 5. If only one of A or B shipped

- **B without A:** no freeze (writes are short and each acquisition yields), but fire-and-forget bursts above a few dozen still lose writes at the 5 s deadline.
- **A without B:** no lost writes and one write per burst, but each write still costs about 250 ms of synchronous work while the file carries 30 days of resolved history; a 500-operation batch is one ~250 ms stall plus the stringify of every row. Not a freeze, not cheap either.
- **Both** is KD-276's order. Each lands with its own test; B first.

## 6. What this does not do

- It does not touch the cross-process lock or its 5 s deadline (`35fa803be`); other processes still contend at the file.
- It does not change which alerts any family mints, resolves or marks, or their dedupe keys.
- It does not move alert writing off the engine's thread (a worker would keep the writes but move the cost; not needed at B's cost).

## 7. The one gate

Rule on: group commit as the store's only in-process write path (A1), the 500-operation cap, A2's batched clearing helpers, and leaving the awaited call-site loops as they are (A3).
