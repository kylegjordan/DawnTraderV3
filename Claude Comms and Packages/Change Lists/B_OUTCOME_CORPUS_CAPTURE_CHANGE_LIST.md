# B-OUTCOME-CORPUS-CAPTURE — CHANGE LIST (P2, P3, P4) — Step 4

**READY AT:** `origin/migration/aws-supabase` — two commits: P2 `4c316c10e87cb2193cbd84f0d661e82ae5fbbe23` (CI 4/4, run 49174271960) and P3+P4 `43135352f19be40336795d1d9367e6a56e4e9fb4` plus four folds: `d2c76c9a3`, `9c7488833`, `03da519d6b1b447ae2f0a2e993c3b5af251dba16` (CI 4/4 per job, run 49184462646 at `e83bc1c4f`) and fold 4 `2acf2e984397450b66db44ea8f58f2c168f9043d` (Langston's C-1 sort and the does-not-establish items; CI 4/4 per job, run 49190279857 at that sha: TypeScript Check, Test Suite, Build, Docker Build = success).
**⚠️ NOT RE-READ:** folds 3 (`03da519d6`) and 4 (`2acf2e984`) came after the last allowed fresh-reader round (r3), so no fresh reader has seen them. Both are small and listed hunk by hunk below (fold 4: one sort line, two comments, change-list text).
**ONE GATE:** the code review of both commits. **Not in this dispatch:** the key-seed migration for `data_lifecycle.disk_file_hot_days_virtual_trades` (P2c). It is a separate, later commit that quotes both C-7 reads (the global `plannedResets = 0` dry run and the old-label rescore floor) at the moment it is written. Until it lands, P2 moves nothing: with no key, the trade-log folder is skipped and named on the DONE line.

## HEADER (workflow-04 three fields)

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header, `Scope Files/B_OUTCOME_CORPUS_CAPTURE_SCOPE.md`).

**(ii) THAT CLASS'S DOC SET**
| document | state at this ref |
|---|---|
| SCOPE | **present** — `Scope Files/B_OUTCOME_CORPUS_CAPTURE_SCOPE.md` |
| PRE_AUDIT | **present** — `Scope Files/B_OUTCOME_CORPUS_CAPTURE_PRE_AUDIT.md` (CLEARED `1581800074902507661`, r3 fold `7af9f04d0`) |
| SYSTEM_MANUAL | **absent** — Step 10 (owes the xStock signed-DI line, C-10) |
| SYSTEM_IMPACT_MAP | **absent** — Step 10 (owes the tiered-file / replay-drain coupling line, C-9, and the new ledger table) |
| BATCH_CATALOG · PHASE_HISTORY · PHASE_19_PLAN (2.4g-4 member (iii) annotation, C-10) · shared + own MEMORY · Langston's MEMORY | **absent** — Step 10 |
| COMPLETION_REPORT | **absent** — Step 11 |

**(iii) STEP-2 REFERENCE:** `Scope Files/B_OUTCOME_CORPUS_CAPTURE_PRE_AUDIT.md` §6 (P2a-e, P3, P4a-e), as folded at `7af9f04d0`.

## NUMBERS THAT MOVED SINCE STEP 2

**PREVIOUSLY STATED:** `RefusalSite` closed union at `refusal-capture.ts:55` (pre-audit P4e).
**NOW:** `server/services/data-archive/refusal-capture.ts:54` at the ref (`git grep -n "RefusalSite =" origin/migration/aws-supabase`).
**REASON:** citation off by one line; the substance (a closed four-member union) is unchanged. Recorded here, pre-audit text left as cleared.

No other number moved.

## THE STEP-2 CONDITIONS, AND WHERE EACH LANDED

| condition (r3) | where |
|---|---|
| C-7 — P2c needs BOTH reads (dry run AND the rescore floor) | the key-seed commit, not yet written; P2 ships inert (no key ⇒ folder skipped) |
| C-8 — the dry run names one global number, `plannedResets = 0`, as a sanity check only | the key-seed commit |
| P2e — the union-floor guard is required | **in P2:** `vts-replay-floor.ts` (new) reads `min(evaluated_at)` over the pending and the old-label completed `vts_trade` populations; every file dated on or after (that day − 1) is kept; a failed or unplaceable read skips this folder only; the floor is printed on the DONE line every run. The old-label predicate now lives once there and `replay-rescore.ts` imports it |
| C-9 — a tiered file: archive arms unreachable, rescore refuses, the drain is the unguarded reader | SIM coupling line, Step 10 |
| C-10 — two `realDiAtOpen` formulas (crypto direction-blind, xStock signed) | code comment at the xStock write + the P4a snapshot comment; Step-10 annotation on 2.4g-4 member (iii) + System Manual xStock line |
| P4e — a sibling table | **in P3+P4:** `outcome_corpus_capture_ledger`. The Step-3 read of the refusal ledger confirmed reuse would need three widenings (site check, `complete` check in refusal terms, the closed union at `:54`), so `complete` could not stay honest without making one table mean two things |

## WHAT CHANGED

### Commit P2 (6 files, +340 / −11) — already at the ref, CI green
| P | file | change |
|---|---|---|
| P2a | `server/scripts/b-disk-file-tiering.ts` | `logs/virtual_trades` joins `DISK_FILE_SPECS` (exact `YYYY-MM-DD.json`; `.bak` copies refused) |
| P2b/c/e | `server/services/data-archive/disk-file-tiering.ts` | `planSpecWindows` moved here so it is unit-tested: own window key, missing or non-positive ⇒ this folder skipped and named (never the global 35); today's UTC file never selected; the replay floor applied before selection |
| P2e | `server/services/data-archive/vts-replay-floor.ts` (new) | the floor read; `server/scripts/replay-rescore.ts` imports its old-label predicate |
| P2d | `server/scripts/b70-b62-relabel-runner.ts` | operator note: rehydrate a moved day before relabelling it |
| — | `server/tests/unit/b-outcome-corpus-capture-p2.test.ts` (new) | 21 tests, incl. the DONE-line field order archival-health parses |

### Commit P3+P4 (18 files)
| P | file | change |
|---|---|---|
| P3 | `server/services/input-provenance.ts` (new) | `stampInput(value, standIn?)` → `{used, measured, provenance}`; `measured` / `defaulted` / `missing`, nullish-tested so a measured 0 stays measured. `readMeasuredOr`. `paperAtOpenSnapshot` / `paperAtOpenMetadata` (omit an absent key, never invent one) |
| P3 | `server/core/calculations/net-expectancy-kernel.ts` | `export const KERNEL_DEFAULT_DI = 50`; the kernel's default parameter now names it (same value) |
| P3 | `server/services/vts-runner.ts` | provenance fields on `OpenVirtualTrade`; stamped at the three open builders (shadow, `generatePhase10Signal`, `registerOpenVtsTrade`). Every consumed value unchanged |
| P3 | `server/services/active-execution-engine.ts` | the paper open record gets `di_provenance`, `vol_noise_provenance`, `atr_provenance`; the exit reader switches truthy → `readMeasuredOr` (A10: a stored 0 now reads as 0) |
| P3 | `server/asset_classes/xstock_spot/eval-cycle.ts` | `realDiAtOpen: laneRealDi ?? null` (was a hardcoded null under a pre-#500 comment). Record-only |
| P4a | `vts-runner.ts` `archiveVtsExit` | 8 at-open keys onto the exit snapshot (`volNoiseAtOpenMeasured` deliberately not carried — always null today) |
| P4b | `active-execution-engine.ts` paper exit archive | `...paperAtOpenSnapshot(position.metadata)` under the VTS key names |
| P4c | `server/services/data-archive/exit-decision-archiver.ts` | `schema_version: 2`, written AFTER the caller spread so no caller can override it |
| P4d | `active-execution-engine.ts` | `mergeAtOpenInputsIntoClosedTrade` on BOTH committed-close arms (the normal close and `CLOSE_ALREADY_BOOKED`'s sibling arm that still emits learning) |
| P4e | `server/services/data-archive/outcome-corpus-ledger.ts` (new) | the per-minute ledger: three sites, close 120 s after the minute ends, insert-once, zero minutes written |
| P4e | `drizzle/migrations/2026-12-14-b-outcome-corpus-capture-ledger.sql` + `-rollback.sql` (new), `MANIFEST.txt` | the table (15 columns, 4 constraints) and the 30-day `data_lifecycle` constant |
| P4e | `server/startup/data-archive-bootstrap.ts` | `startOutcomeCorpusLedger()` beside `startRefusalCaptureLedger()` |
| P4e | `server/scripts/b75-retention-sweep.ts` | plain-lane registration, `archive: true` |
| P4e | `server/services/data-archive/archive-count-estimate.ts` | header list of plain-lane tables gains the new one (comment only) |
| tests | `b-outcome-corpus-capture-p3.test.ts` (18), `-p4.test.ts` (32 after the three folds), `-p4-overflow.test.ts` (3, real writer + ledger + archiver; only the db and archive config mocked); `b-db-size-relief-archive-count-estimate.test.ts` and `b-xstock-atr-record.test.ts` updated for the new table and the v2 snapshot | |

### Fold 4 — Langston's C-1 (3 files: one sort, two comments)
| P | file | change |
|---|---|---|
| F2 (pre-audit, folded into P2, never landed until now) | `server/services/vts-service.ts` `loadHistoricalTrades` | `files.filter(f => f.endsWith('.json')).sort()` before `slice(-30)`. Measured on staging 2026-12-14: 257 entries in `logs/virtual_trades`, and raw readdir order is hash order (first three: 05-16, a `.bak`, 08-29), so today's `slice(-30)` takes 30 arbitrary days. Names are `YYYY-MM-DD.json` (`logTrade`), so a lexical sort is chronological. **This changes behaviour at deploy, not only once P2 moves files:** the three readers — `getRecentTrades` → ml-calibration's recommend-only scheduler (`#174`), the export route, and the retrain route's sample count — read the newest 30 days instead of 30 arbitrary ones. The one non-date name (`2026-05-13.json.bak.2026-05-13-bnew27`) does not end in `.json` and stays filtered out |
| note | `server/services/data-archive/outcome-corpus-ledger.ts` `MAX_OPEN_MINUTES` | comment only: the first tick writes the whole backlog in ONE insert at 3 sites × 13 bound parameters a minute; 1,440 × 39 = 56,160 < 65,535; past about 1,680 minutes the insert fails whole. **Fold 5 corrected the mechanism (Langston, Discord `1581850533591777445`):** the constant caps the map's KEY COUNT, not the walk's SPAN — the walk is contiguous from the oldest key, so one old key alone makes it long; what holds the walk is the pre-start window (boot is the only start), and `openCounters` refuses a stamp older than the constant at record time |
| note | `server/scripts/b-disk-file-tiering.ts` `foldersSeen === 0` | comment only: an all-specs-skipped run would throw the wrong-cause "wrong working directory?" message |

## THE LOAD-BEARING HUNKS

### P3 — the stamp (values unchanged; only the label is new)
```ts
export function stampInput<T>(value: T | null | undefined, standIn?: T): StampedInput<T> {
  if (value !== null && value !== undefined) return { used: value, measured: value, provenance: 'measured' };
  if (standIn !== undefined) return { used: standIn, measured: null, provenance: 'defaulted' };
  return { used: null, measured: null, provenance: 'missing' };
}
```
VTS `generatePhase10Signal`, BEFORE / AFTER:
```ts
-    kernelDiInputAtOpen: DI,                       // == propagatedDi post-#500 (proxy DELETED)
+    kernelDiInputAtOpen: _vtsKernelDi.used as number,   // stampInput(DI, KERNEL_DEFAULT_DI)
+    kernelDiProvenance: _vtsKernelDi.provenance,
```
⚠️ **One record VALUE changes here, and it is a record, not a decision:** `kernelDiInputAtOpen` used to be written `undefined` (so the key was absent) when no DI was carried; it is now written as 50 with `defaulted`. 50 is what the kernel consumed in that case (`DI = KERNEL_DEFAULT_DI`), so the record now says what happened instead of nothing. The kernel's own input `DI` is untouched. Same at `registerOpenVtsTrade`.

Paper exit reader, BEFORE / AFTER (A10):
```ts
-    const atrAtOpen = metadata?.atr_at_open ? parseFloat(metadata.atr_at_open) : 0;
-    const diAtOpen = metadata?.di_at_open ? parseFloat(metadata.di_at_open) : 50;
-    const volNoiseAtOpen = metadata?.vol_noise_at_open ? parseFloat(metadata.vol_noise_at_open) : 0.3;
+    const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);
+    const diAtOpen = readMeasuredOr(metadata?.di_at_open, 50);
+    const volNoiseAtOpen = readMeasuredOr(metadata?.vol_noise_at_open, 0.3);
```
⚠️ **This is the one line that can move a value a decision reads:** a stored `di_at_open = 0` or `vol_noise_at_open = 0` used to become 50 / 0.3 and now stays 0. ATR is unaffected (its stand-in is 0 either way). A10 measured the population where it differs; that read is the pre-audit's, and the Step-7 read re-counts it.

### P4c — the version cannot be overridden
```ts
-    state_snapshot: { schema_version: 1, ...(input.stateSnapshot ?? {}) },
+    state_snapshot: { ...(input.stateSnapshot ?? {}), schema_version: 2 },
```
The pre-audit's full `git grep schema_version` found no caller key and no branching reader, so moving it after the spread changes no row today; it closes the door for later.

### P4d — merge on both committed arms, fire-and-forget
```ts
function mergeAtOpenInputsIntoClosedTrade(mode: 'live' | 'paper', position: any, tradeId: string): void {
  try {
    trackClosedTradeInputMerge(paperAtOpenMetadata(position?.metadata), (patch) =>
      storage.mergeClosedTradeMetadata(mode, tradeId, patch),
    );
  } catch (err) {
    console.error(`[B-OUTCOME-CORPUS-CAPTURE][MERGE_FAILED] ...`);
  }
}
```
A module function, not an engine method. Guarded arm: called on the line AFTER `this._closeRefusalStreak.delete(positionId);` (which follows `_persistedTrade = result.trade;`); unguarded arm: after the already-booked early return, before `emitCloseLearningAndArchive()`. **Why this shape:** the first cut was a private method called BEFORE the streak clear; the full suite caught it — `b-feed-mismatch-fix` test 2 (FINDING-1) drives `closePosition` on a stand-in engine that has no such method, so the call threw after the close committed and the refusal streak was never cleared. In production the method exists, but the ordering meant any throw at that line would have skipped the clear. Now the clear runs first and the call cannot throw past its own try. A merge, never a set. Nothing it does can fail the close: the tracker returns synchronously, never throws or rejects, and a false / rejected / throwing write is counted `lost_write`. **Stated exactly:** the cheap synchronous part (a key count and building one update statement) runs on the close path; only the database round trip is detached. A write that never settles has no timeout and stays `pending_at_close`, a third state beside `written` and `lost_write`.

### P4e — the ledger's rule, and the table enforcing the same rule
Writer (`buildOutcomeLedgerRows`):
```ts
    const complete = !partial && pending === 0 && c.lostOverflow === 0 && c.lostFlush === 0 &&
      c.lostWrite === 0 && c.killSwitchOff === 0 && c.written + c.skippedEmpty === c.attempted;
```
Table:
```sql
  CONSTRAINT outcome_ledger_complete_chk CHECK (NOT complete OR (written + skipped_empty = attempted
        AND lost_overflow = 0 AND lost_flush = 0 AND lost_write = 0
        AND kill_switch_off = 0 AND pending_at_close = 0 AND NOT partial_minute)),
  CONSTRAINT outcome_ledger_minute_site_uniq UNIQUE (minute_start, site)
```
Archiver: every attempt is counted against the row's own `captured_at` minute — a kill-switch refusal as `kill_switch_off`, an enqueue as `enqueued`. Written / overflow / flush-loss outcomes arrive through the archive writer's outcome listener on `exit_decision_archive` and are charged to the same minute. An outcome arriving after its minute closed is counted in a `lateOutcomes` stat, never written into a closed row (rows are insert-once). **Fold `d2c76c9a3`:** an attempt whose capture time is not a real time is counted `unplaceableOutcomes` (it used to key a minute the tick never reaches, so its count vanished); and a failed ledger insert, which is not retried, now counts its rows in `ledgerRowsLost`, so a missing row reads as "process down OR insert failed, and the stats say which" (the header used to say only the first).

**Fold 2 `9c7488833`** (from reader r2): a writer outcome whose row carries an unreadable capture time is counted `unplaceableOutcomes` too; a capture time more than 1,440 minutes old or more than a minute in the future is unplaceable (it would otherwise make the first tick walk every minute since it, or open a minute the tick never reaches); and each minute is built in its own try, so one minute that fails to build counts its three rows in `ledgerRowsLost` and logs LEDGER_BUILD_FAILED without losing the minutes already built.

**Fold 3 `03da519d6`** (from reader r3; NOT RE-READ):
```ts
-  await db.execute(sql`...ON CONFLICT (minute_start, site) DO NOTHING`);
-  return rows.length;
+  const res = await db.execute(sql`...ON CONFLICT (minute_start, site) DO NOTHING`);
+  const inserted = (res as { rowCount?: unknown } | undefined)?.rowCount;
+  return typeof inserted === 'number' ? inserted : rows.length;
...
       .then((n) => {
         ledgerRowsWritten += n;
+        ledgerRowsDuplicate += rows.length - n;
```
`db` is drizzle over node-postgres (`server/db.ts:1-2,:111`), whose result carries `rowCount` for an INSERT; a row skipped on conflict now lands in `ledgerRowsDuplicate`, not in `ledgerRowsWritten`. The `rows.length` fallback applies only if the driver reports no number. The build-failure log line prints the raw minute in epoch ms instead of formatting it, so it cannot throw a second time inside its own catch. The module header now lists the four causes of a missing row and every count that cannot reach a row (below, under WHAT THIS DOES NOT ESTABLISH).

**Reading a row:** `enqueueArchiveRow` returns false only for an unregistered table (`archive-batch-writer.ts:192-197`), and `archiveExitDecision` calls `ensureExitDecisionArchiverRegistered()` at `exit-decision-archiver.ts:108`, two lines before the enqueue at `:110`, so `attempted − enqueued − kill_switch_off` should read 0; a non-zero gap there is itself the signal.

**Positive controls (the pre-audit's P4e ask):** `-p4-overflow.test.ts` forces a real overflow through the real writer and sees `lost_overflow` move and `complete = false`; `-p4.test.ts` makes the merge return false, reject and throw synchronously and sees `lost_write` move each time.

## LOCAL GATES (my clone; CI is the gate)
- tsc baseline: 313 = 313.
- After fold 3: the four outcome-corpus test files 74/74; tsc baseline 313 = 313.
- After fold 4: tsc baseline 313 = 313; the four outcome-corpus files plus the three VTS-service test files 114/114. No new test for the sort: it is one call on a string list, and no existing test imports `loadHistoricalTrades`.
- Targeted vitest, 19 files (at `43135352f`): 406 passed, 3 skipped, 8 failed — all 8 in `b-disk-file-tiering-amendment1.test.ts`, a CRLF checkout of `server/scripts/staging-liveness-watchdog.mjs` on this laptop (unchanged here; the same 8 fail before P3/P4, and P2's CI ran that file green).
- Full suite: the run with P3+P4 (Dec 14, this laptop) failed 43 tests in 37 files against 24 in 23 files before P3+P4. Of the 22 tests new to the P4 list, 20 were 5 s timeouts under full-suite load and 2 were assertions. Re-running the 18 newly failing files alone: 440 passed, 4 skipped, 1 failed — `b-feed-mismatch-fix` test 2, a real ordering bug in my P4d first cut (see P4d above), now fixed; that file, the three new test files and `-p3` then ran 73/73. The rest of the remaining failures were failing before P3+P4 too (local CRLF and a missing jsdom package).

## FRESH-READER RECORD (WORKFLOW_SHARED_CONTRACT §1)
- `REVIEWER r1: claim-only · three claims (merge cannot fail the close; complete agrees with the table; the exit-site gap reads 0) — "what other states are consistent?" · hits · re-derived y` — two hits re-derived at `43135352f` and fixed in `d2c76c9a3` (the missing-row comment; the NaN capture time); one wording correction folded into P4d above (the synchronous part runs on the close path). The rest are recorded as residuals below, not fixed.
- `REVIEWER r2: object (d2c76c9a3) · "what other states of the world are consistent with this code?" · hits (an unreadable writer-outcome time uncounted; far-past/far-future times open minutes the tick never reaches or walks; one failing minute build drops the batch) · re-derived y` — all three fixed in `9c7488833`.
- `REVIEWER r3: object (9c7488833) · same question · hits (one bad-time record counted twice; a throw inside the build catch escapes; ledgerRowsWritten overstates under ON CONFLICT; the header says three causes then names four and omits late outcomes, eviction and unknown sources) · re-derived y` — the overstated count and the header fixed in `03da519d6`; the catch-log throw hardened there (practically unreachable: the minute is always a placed one); the double count documented as event-count semantics, not changed. r3 was the third and last allowed round, so the fold is NOT RE-READ.
- Reader test-gap notes left open: no test for a VTS-source unplaceable time, a bad time on a lost (not written) outcome, or clock skew on the merge path. Each runs through a path a written test already exercises.

## WHAT THIS DOES NOT ESTABLISH
- **Insert-once keeps the first row.** If two app processes ever overlap on one minute, the second process's row for that minute is dropped, and counts are never summed. Since fold 3 the dropping process counts it in `ledgerRowsDuplicate`, but that counter is in its memory only. A PM2 restart stops the old process first, and the new process marks its first minute `partial`.
- **Before the ledger starts** (data-archive bootstrap), counts accumulate in memory up to 1,440 minutes and the oldest are evicted without a row (the cap is on how many minutes are held, not how far back the oldest reaches). Boot starts it, so the window is the boot gap.
- **A throw before the count** (in the archiver's own snapshot spread, say) leaves that attempt uncounted; the exit-site gap still reads 0 because the attempt is missing from both sides.
- **An insert that never settles** has no timeout: its rows are absent and counted nowhere.
- **Every counter is in process memory** (`ledgerRowsLost`, `ledgerRowsDuplicate`, `lateOutcomes`, `unplaceableOutcomes`): a restart clears them, and the log line is the only durable trace. A crash between closing a minute and its insert settling loses that minute's rows with no count at all.
- **A process stopped or restarted** leaves a gap of missing rows, and the restarted process's first minute is `partial`.
- **Late and unplaceable counts are EVENT counts, not row counts:** one exit record with a bad capture time is counted once for its attempt and again for its writer outcome.
- **Exit records from any other source** are not part of this corpus and are not counted anywhere.
- **The insert error path may overcount:** if an insert committed but the driver reported an error, its rows are counted lost although they are present.
- That any of this works on staging: nothing is deployed (R2'' hold). The ledger's first real rows, the v2 snapshot keys and the merge are all Step-7 reads.
- That P2 moves anything: it cannot until the key-seed commit, by design.
- The A10 population (stored zeros) is the pre-audit's count, not re-read for this list.
- **The exit-site counts will not match filled closes, and no counter names why** (Langston, Step 4): two deliberate upstream skips return before `archiveExitDecision` is called, so no `attempted` row exists for them — `_learnExcluded` (`active-execution-engine.ts:6345`, B-FEED-MISMATCH-FIX P2) and a null `asValidAssetClass(position.assetClass)` (`:6368-6370`). The Step-7 read of `EXIT_ARCHIVE_ENGINE.attempted` against filled closes must expect that shortfall and attribute it to those two skips, not to capture loss.
- **Site name:** the pre-audit's P4d text says `CLOSED_TRADE_INPUT_MERGE`; the shipped name is `CLOSED_TRADE_MERGE` (writer and `outcome_ledger_site_chk`). Every Step-7 enumeration uses the shipped name.
- **The refusal ledger (row 152, closed) has the same one-insert walk with a tighter bound:** 4 sites × 16 bound parameters = 64 a minute, so its insert fails past about 1,023 minutes while its `MAX_OPEN_MINUTES` is also 1,440 (`refusal-capture.ts:178`, insert `:458-466`). Unreachable today for the same reason as this ledger's: boot is the only start, and a failed bootstrap is never retried, so a backlog that large is never walked. **Ruled (Langston, Discord `1581850533591777445`):** no comment there. Unlike this ledger, the refusal ledger has NO record-time age guard (`chargeOutcome` `:230` opens any finite, not-closed minute, and nothing is closed before start), so its `MAX_OPEN_MINUTES` caps key count only and the walk has no pinned span; 1,440 × 64 = 92,160 is over the limit on paper. Working-as-designed-but-unaddressed, a scope decision. DISPOSITION: decision required — no work, recorded under `RUNNING_ISSUES` `#1265` (owner CC-A, fold 5); Langston takes it to Kyle's list through PM Claude.
