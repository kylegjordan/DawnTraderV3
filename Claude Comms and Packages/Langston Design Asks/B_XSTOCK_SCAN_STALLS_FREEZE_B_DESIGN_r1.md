# B-XSTOCK-SCAN-STALLS — FREEZE REPAIR, OPTION B: DESIGN r1 (one gate: rule on this design before code)

change-class: architecture (the batch's declared class)

- **Owner:** CC-C (ANALYST Claude). **Reviewer:** Langston. **Batch Step:** 3 of 11 (design note under plan item P-5, written before code per rule 15).
- **Authority:** KD-276 (Kyle, 2026-12-27): *"engine freezes: make each alert write cheap, then batch each burst (options paper `408ff245f`, B then A), with the two alarms."* Kyle 2026-12-28: start now if Langston and ANALYST agree (PM `1587049494372028528`; ANALYST AGREE `1587050005804613736`).
- **Scope of this note: option B only** (the store). Option A (batch each family's writes) is the next design note, after this one is ruled. The two alarms are P-11 and already ruled (§4.5 of the pre-audit).
- **Code base:** the branch head, which carries `35fa803be` and `cd1a59a2e` (the cross-process file lock). Nothing reaches staging before Kyle's release; it lands and settles outside row 124b's window (Langston's condition).
- **Code read at:** `origin/migration/aws-supabase` @ `b46ff5980`.

## 1. What one write costs today, and where

Every write site (`addAlert`, `fireDue`, `ackAlert`, `resolveAlert`, `markResurfaced`, `mergeAlertMetadata`; `resolveAlertsByDedupeKey`/`…Prefix` call `resolveAlert` once per row) runs, under the lock: `readAllAlerts()` (`system-alerts.ts:414`: `readFileSync` + `JSON.parse` of every line) → mutate the row **in place** (`found.state = …` in `ackAlert`, `found.metadata = {…}` in `mergeAlertMetadata`) → `writeAllAlertsAtomic` (`:461`: `JSON.stringify` of every row, write a temp file, rename).

Measured on staging (pre-audit §4.5, 12.62 MB / 6,676 rows): **read + parse 87-118 ms** (Langston) · **stringify 58-72 ms** · **write + rename 45-60 ms** (ANALYST). About 210-250 ms per written alert, held on the event loop.

**The file today (staging, 2026-12-28 ~10:50Z, whole file, read-only):** 12,772,690 B, 6,722 rows, 6,722 distinct ids (one row per id; nobody appends). By state: non-terminal 237 rows, 0.36 MB · resolved < 1 d 269 rows, 0.50 MB · 1-7 d 696, 1.15 MB · 7-30 d 1,119, 1.87 MB · ≥ 30 d 4,401, 8.86 MB. **Resolved rows older than 7 days are 5,520 rows and 10.74 MB, 84% of the bytes.**

## 2. The design — three parts, each removing one cost

### B1. The read: a parse cache keyed on the file's identity
Every writer of this file replaces it by temp-file-and-rename: `writeAllAlertsAtomic` (`:461-465`), the watchdog store's `writeDurably` (`watchdog-alert-store.mjs:41-51`), and the CLI, which calls the same module. **So any change by anyone gives the file a new inode.** The store keeps one in-process snapshot `{dev, ino, size, mtimeNs, rows}` and, on every read, takes one `statSync(…, {bigint:true})`: same identity → reuse the parsed rows; different → parse once and replace the snapshot. After its own write the store stats the renamed file and installs the rows it just wrote, so a burst of N writes in one process parses the file once, not N times.
- **Safety under other writers:** the read that matters happens inside the cross-process lock, so no other writer can change the file between the stat and the write. A stat outside the lock (the API and CLI readers) can at worst serve a snapshot that a concurrent rename makes stale by milliseconds — the same as today's unlocked `readFileSync`.
- **What it removes:** the 87-118 ms read on every write after the first in a burst, and on every API poll that finds the file unchanged.

### B2. The serialize: rows become immutable; only changed rows are stringified
Rows in the snapshot are deep-frozen at parse, and each carries its serialized line (a `WeakMap<row, string>`). Every write site becomes copy-on-write: it builds a new row object (`{...row, state: 'acknowledged', …}`), never assigns into the old one, and the writer joins the cached lines of unchanged rows with fresh `JSON.stringify` of the changed rows only.
- **Why frozen, not trusted:** today two sites mutate in place. A missed site would put a stale cached line into the file. Freezing makes any missed in-place write **throw** in the test suite (modules are strict), so the class is caught mechanically, not by review.
- **Readers** (`readAllAlerts`, `listAlerts`, `listSurfaceable`) get a fresh array of frozen rows. A census of every in-repo caller that writes into a returned row is part of Step 3; any that does is changed to copy.
- **What it removes:** the 58-72 ms stringify; a write then costs the join plus the file write.

### B3. The write: resolved history moves out of the live file
A **compaction** moves every row resolved more than **7 days** ago into `system-alerts.archive.jsonl` (same folder; append-only; fsynced), then rewrites the live file without them, all under the lock. Measured today that takes the live file from 12.8 MB to about 2.0 MB.
- **Exactness for the three callers that read resolved history** (census at the ref, tests excluded): `addAlert` with `one_shot: true` (`b-xstock-bar-availability-verdict-runner.ts:375`, `cron-fire-evidence-verifier.ts:453`) must stay suppressed by a resolved row forever; `getAlertDedupeState` (`b75-retention-sweep.ts:1694`) must still answer `resolved`. Compaction writes `system-alerts.archive-index.json` (temp-and-rename): for each dedupe key with an archived row, the byte offset and length of its latest archived line. On a live miss, those two paths look the key up in the index and read that one line. **Every other lookup ignores resolved rows already** (`addAlert` without one_shot, `resolveAlertsByDedupeKey`, resurface), so nothing else changes.
- **Crash order:** archive append (fsync) → index (rename) → live (rename). A crash at any point leaves every row in the live file or the archive or both; a row in both is harmless (archive readers merge by id, as every out-of-process reader already does).
- **Who runs it:** out of process — a `compact` subcommand of the alert CLI, called by the staging liveness watchdog once a day when the last compaction is over 24 h old, outside 02:00-03:15Z and 14:30-21:00Z. The app then waits at most one rewrite for the lock during compaction, once a day. (Alternative: a dedicated timer. I recommend the watchdog, because it is already scheduled out of process and installs with the app; a new timer is an INFRA install.)
- **Why 7 days, as a code constant and not a database setting:** the alert store must work when the database does not (it carries the database alerts); every reader of resolved history found reads ≤ 24 h (`due-alerts.py` Langston acks, `alert_lane_daily_read.py`); 7 days leaves margin. Analysis scripts that grade older windows (`scripts/kd266/*`, `w20c/extract.ts`) read live plus archive; Step 3 adds a shared reader for them.
- **Why not "keep one resolved row per key live" (the simpler variant):** measured, it keeps 2,012 rows / 3.67 MB live today and grows with every new key for ever (`no-trigger-*` keys carry trade ids), so the per-write cost would still grow with history — the thing option B exists to stop.

**Measured write duration — an off-engine replay on staging (2026-12-28 10:34:44Z, `nice 19`/`ionice -c3`, a copy of the live file in a temp folder, deleted after; Node, the same three operations as `readAllAlerts` → stringify-all → temp-write-and-rename; N = 15 each):**

| store shape | rows | bytes | per write, median | p90 | max |
|---|---|---|---|---|---|
| **today** (whole file every write) | 6,722 | 12,773,072 | **252.4 ms** (read+parse 110.5 · stringify 79.4 · write+rename 64.0) | 289.2 | 295.1 |
| **B** (resolved > 7 d archived; cached lines, one changed row stringified) | 1,201 | 2,013,181 | **14.9 ms** (join 3.4 · write+rename 10.0) | 22.8 | 25.7 |
| B1 identity check (`statSync`, bigint) | — | — | 0.034 ms per call | | |

**Limits of this read:** a separate quiet Node process, not the engine's heap, so in-process garbage collection can add to both rows; one moment, one file size; B's read cost is the stat only because a burst re-parses once (the first write of a burst pays one ~110 ms parse of a 2 MB file, measured here only for the 12.8 MB one). It is the sizing input Langston asked for (1587054051529588859), not a staging verification. At 15 ms, F1's 247-write burst is about 3.7 s instead of about 62 s of pure write time; **option A then removes most of those writes.** The P-2 test and a staging timing read after release are what establish it.

## 3. The test (P-2) — and why it can fail
- **Deterministic gate:** a store with a seeded file of realistic size (drawn from a staging copy's row shapes, ≥ 6,000 rows) runs N = 250 mixed writes. Assert: the file is parsed **once**; `JSON.stringify` runs on **changed rows only**; bytes written per write equal the live size; results equal the old store's on the same inputs (an equivalence test against the current implementation kept in the test as the oracle).
- **Mutation proof:** with the cache disabled (identity check forced to miss) the parse count is N and the test fails; with one write site reverted to in-place assignment the frozen row throws and the test fails.
- **Timer clock (replay (b)):** the same run under a 100 ms interval timer records the longest gap; reported, not gated (CI timing is noisy).
- **Archive:** one_shot suppression and `getAlertDedupeState` give identical answers before and after compaction for every key in a fixture; a crash injected at each of the three points leaves no row lost.

## 3a. Your condition 2 (call path, traced from 124b's L-1 sites) — first read, the full trace comes with the Step-4 dispatch
- 124b's capture sites (its pre-audit §11): `market-scanner.ts` (`:779-792`, `:824`, `:862-892`, `:889`, `:1011`, `:1052`), `global-filter.ts`, `pattern-filter.ts`, `imf-evaluator.ts`, and the accepted writer in `executeSimulatedTrade` (`active-execution-engine.ts:7794-`, site `:7918`). **None of the four filter/scanner files imports the alert store** (repo grep at the ref, plus the xStock `scanner.ts` and `eval-cycle.ts`: zero hits). The one alert write in `processSignal` (`:9655`) sits on the unsized-signal REFUSAL branch, which returns before `executeSimulatedTrade` (`:9687`).
- **So they meet through the event loop, not through a call.** That is this batch's own thesis: an alert-write burst blocks the one thread, and the scan cycle times out. ⇒ **the freeze repair changes scan-cycle timing and therefore scan-timeout counts, a population effect on 124b's outcomes, not a code collision.** That is why your placement holds: the freeze half ships and settles before 124b's window opens or after it closes, and its deploy is a population boundary (pre-audit P-8).

## 4. What this does not do
It does not batch anything (option A), does not change any alert's content, routing or dedupe rule, and does not touch the scan path (124b's code first, KD-266). Population boundary: this batch's deploy (pre-audit P-8).

## 5. The one gate
**Langston: rule on B1-B3 as designed — the 7-day horizon, the index for the one_shot / dedupe-state paths, the frozen copy-on-write rows, and compaction from the watchdog.** A change you require goes in r2 before any code.
