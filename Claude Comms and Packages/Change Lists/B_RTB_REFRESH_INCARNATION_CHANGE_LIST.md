# B-RTB-REFRESH-INCARNATION — Step-4 change list (row 99b, `#1275`, KD-258)

change-class: architecture (as the scope header declares).
Plan: `Scope Files/B_RTB_REFRESH_INCARNATION_PRE_AUDIT.md` §9 (P1-P9) with the §9b fold of Langston's Step-2 ruling `1585289389117014189` (C-1..C-6).
Graded ref: the commit carrying this file on `origin/migration/aws-supabase`. Every `path:line` below is quoted at that ref, with the line text beside it.

## What changed, in one paragraph
The RTB refresh pass reads the queue, works, then writes back or deletes what it read. The upsert re-issues a row in place (same `id`, same `signalId`, new `queued_at`, `#1190`), so both writers, matched on `id` alone, landed on a copy the pass never read. Both are now scoped to ONE incarnation, `(id, mode, queued_at)`. A write that matches nothing is re-read ONCE (one statement for the whole list) and sorted into three buckets: re-issued, removed elsewhere, re-read failed. Each bucket is logged per row and counted per (mode, class) in the active funnel tracker, outside its balance identity. Promotion is handed the incarnation the engine ranked and refuses a different one as `reissued` (defer). The refresh state records the incarnation it last saw and resets only the xStock breach count on a change (C-1).

## Files (8 modified, 1 new test, this change list)
| file | plan item |
|---|---|
| `server/storage.ts` | P1, P2, C-6, P8 |
| `server/core/rtb/ready_to_buy_service.ts` | P1-P6 |
| `server/core/observability/active-funnel-tracker.ts` | P5 / C-4 |
| `server/services/active-execution-engine.ts` | P6, C-4, P8 comment |
| `server/tests/unit/b-rtb-refresh-incarnation.test.ts` (NEW) | P1-P6 behaviour + fences |
| `server/tests/unit/b-rtb-refresh-live-price.test.ts` | C-3 fakes, P6 call sites, one fence re-pin |
| `server/tests/unit/b-rtb-promotion-retry-storm.test.ts` | C-3 fakes, P6 call sites, one fence re-pin |
| `server/tests/unit/p19-b8-4-active-funnel-tracker.test.ts` | P5 exact-shape re-pin (two) |
| `server/tests/unit/b-entry-gate-priced-pass.test.ts` | P7 |

⚠️ `server/storage.ts` has MIXED line endings in the index (4,938 of 5,273 lines CRLF at HEAD). My first write flattened it (a 9,958-line diff); it was rebuilt line by line from the HEAD blob so only the changed lines differ (56+/24- before the P8 comment). Read `git diff --stat` on it before anything else.

## Load-bearing hunks

### P1 — the write-back (`server/storage.ts`, `async updateRtbSignalsBatch(`)
BEFORE: `updateRtbSignalsBatch(updates: Array<{ id; updates }>): Promise<number>` — per row `.where(eq(rtbSignals.id, id))`, no `returning`, returned the attempt count.
AFTER:
```ts
async updateRtbSignalsBatch(
  mode: 'live' | 'paper',
  updates: Array<{ id: string; queuedAt: Date; updates: Partial<RtbSignal> }>,
): Promise<RtbBatchUpdateResult> {
  const result: RtbBatchUpdateResult = { updated: 0, unmatched: [], failed: 0 };
  for (const { id, queuedAt, updates: signalUpdates } of updates) {
    try {
      const rows = await db.update(rtbSignals).set(signalUpdates)
        .where(and(eq(rtbSignals.id, id), eq(rtbSignals.mode, mode), eq(rtbSignals.queuedAt, queuedAt)))
        .returning({ id: rtbSignals.id });
      if (rows.length === 1) result.updated++;
      else result.unmatched.push(id);
    } catch (error) { result.failed++; console.error(...); }
  }
  return result;
}
```
Per row, no transaction (Step-1 Q3). `id` is the primary key, so `rows.length` is 0 or 1.

### P2 + C-6 — the delete and the re-read, one statement per arm, so at most two per pass (`server/storage.ts`)
`deleteRtbSignalsByIds(ids)` (`inArray(id)`) is DELETED; its only caller was the refresh. Replaced by:
```ts
async deleteRtbSignalsByIncarnation(mode, pairs): Promise<string[]> {
  if (pairs.length === 0) return [];
  const match = pairs.map((p) => and(eq(rtbSignals.id, p.id), eq(rtbSignals.queuedAt, p.queuedAt))!);
  const rows = await db.delete(rtbSignals).where(and(eq(rtbSignals.mode, mode), or(...match))).returning({ id: rtbSignals.id });
  return rows.map((r) => r.id);
}
async getRtbSignalIncarnations(mode, ids) {   // ONE statement however many ids; a throw propagates
  if (ids.length === 0) return [];
  return db.select({ id: rtbSignals.id, queuedAt: rtbSignals.queuedAt }).from(rtbSignals)
    .where(and(eq(rtbSignals.mode, mode), inArray(rtbSignals.id, ids)));
}
```
`or` added to the drizzle import. The `or(...)` holds one `and` per attempted row; a pass deletes at most the pool size.

### P3 / C-2 — the `finally` after the bulk delete (`ready_to_buy_service.ts`, the block beginning `const _passRead = new Map(`)
BEFORE: `finally { for (sig of deduplicatedSignals) if (_deleting.has(sig.id)) this.signalRefreshStates.delete(key) }`.
AFTER (abridged):
```ts
const _keep = new Set<string>();          // filled ONLY on the success path
try {
  const _pairs = [..._deleting].map((id) => ({ id, queuedAt: new Date(_passRead.get(id)!.queuedAt) }));
  const deletedIds = await storage.deleteRtbSignalsByIncarnation(mode, _pairs);
  performanceMonitor.recordQueueRemove(deletedIds.length);           // partial reports as partial
  const _notDeleted = [..._deleting].filter((id) => !_deleted.has(id));
  const _cls = await this._classifyUnmatched(mode, 'delete', _notDeleted.map((id) => _passRead.get(id)!));
  for (const id of _cls.reissued) _keep.add(id);
} finally {
  for (const sig of deduplicatedSignals) {
    if (!_deleting.has(sig.id)) continue;
    if (_keep.has(sig.id)) { const st = this.signalRefreshStates.get(key);      // never created here
      if (st) { st.isRefreshing = false; st.priceBreach = null; st.queuedAtMs = null; } }
    else this.signalRefreshStates.delete(key);
  }
}
```
The delete throws ⇒ `_keep` empty ⇒ every attempted entry removed, as before. The re-read throws ⇒ `_classifyUnmatched` catches it and returns everything in `readFailed`, so `_keep` stays empty for those. `queuedAtMs = null` on a kept entry makes P4's next pass adopt the new value without a second reset. `bulkDeletes` stays `string[]` (its five push sites untouched); the pairs are built at delete time from the pass's own read (`_passRead`), so the incarnation is the one the pass decided on.

### `_classifyUnmatched` (new private method, `ready_to_buy_service.ts`)
Present with a different `queued_at` ⇒ `reissued` (`[REISSUED_MID_PASS]`, `reissuedMidPassUpdate` or `reissuedMidPassDelete`). Absent ⇒ `removed` (`[REMOVED_MID_PASS]`, `removedMidPass`). Re-read threw, OR present with the SAME `queued_at` (no known cause; reachable only by a sub-millisecond `queued_at`, a SQL or driver defect, or an unmatched report the driver swallowed. A mode change CANNOT reach it: the re-read filters on mode, so such a row is absent and counts as `removed`. Corrected per Langston Step 4 C-2) ⇒ `readFailed` (`[UNMATCHED_UNEXPLAINED]` warn, `reissueReadFailed`). ⚠️ The same-incarnation case is a widening of C-6's third bucket beyond "the re-read throws": I put it there rather than claim a re-issue or a removal I cannot see. Flagging it for your ruling.
Counting uses the row's persisted `assetClass` through `asValidAssetClass`; a row of any other class logs but is not counted (the tracker has no bucket for it — same rule as `_fCls`).

### P1 caller (`ready_to_buy_service.ts`)
```ts
bulkUpdates.push({ id: signal.id, queuedAt: new Date(signal.queuedAt), updates: { status: 'reconfirmed', ... } });
...
const _upd = await storage.updateRtbSignalsBatch(mode, bulkUpdates);
const _cls = await this._classifyUnmatched(mode, 'update', _upd.unmatched.map((id) => _passRead.get(id)!));
console.log(`[T3][BATCH_UPDATE] updated=${_upd.updated} of ${bulkUpdates.length} failed=${_upd.failed} reissued=... removedElsewhere=... reReadFailed=...`);
```
The update arm needs no state handling: the per-signal `finally` already released the latch for a non-deleted row.

### P4 — the incarnation stamp (`ready_to_buy_service.ts`, right after `_refreshState.isRefreshing = true;`)
```ts
const _rowQueuedAtMs = new Date(signal.queuedAt).getTime();
if (_refreshState.queuedAtMs !== null && _refreshState.queuedAtMs !== _rowQueuedAtMs) {
  if (_refreshState.priceBreach !== null) console.log(`[B-RTB-REFRESH-INCARNATION][BREACH_RESET] ...`);
  _refreshState.priceBreach = null;                 // rrFloor + the three shadow fields kept (C-1)
}
_refreshState.queuedAtMs = _rowQueuedAtMs;
```
Synchronous, before the price check reads `priceBreach`. `SignalRefreshState` gains `queuedAtMs: number | null`; the getter seeds `null`.

### P6 — promotion (`ready_to_buy_service.ts` `async promoteSignal(`, and the engine)
```ts
async promoteSignal(signalId: string, rankedQueuedAt: Date): Promise<PromoteOutcome> {
  ...
  const queuedAt = new Date(signal.queuedAt);
  if (queuedAt.getTime() !== rankedQueuedAt.getTime()) {
    console.warn(`[B-RTB-REFRESH-INCARNATION][REISSUED_AT_CLAIM] ...`);
    return 'reissued';            // hold released by the existing finally
  }
  // Gate B-1 owed-delete check, then the park checks, unchanged below
```
`PromoteOutcome` gains `'reissued'`; `PROMOTE_REFUSAL_KIND.reissued = 'defer'` (the `satisfies` makes the union and the map agree at compile time; the union-keyed test passed unchanged).
Engine (`active-execution-engine.ts`):
```ts
const _claim = await readyToBuyService.promoteSignal(signal.id, new Date(signal.queuedAt));
if (_claim !== 'claimed') {
  const _kind = PROMOTE_REFUSAL_KIND[_claim];
  if (_claim === 'reissued') {
    const _fRe = asValidAssetClass(signal.assetClass);
    if (_fRe === 'crypto_spot' || _fRe === 'xstock_spot') recordActiveRtbRefresh(this.mode, _fRe, { reissuedAtClaim: 1 });
  }
```
⚠️ `_fRe` reads the row's `assetClass` column, not `signal.metadata?.assetClass` as `_fProm` does: the metadata read is typed `{}` there and added one tsc error above baseline. The column is the class of record (B-SYMBOL-CLASS-IDENTITY), so it is the better source anyway; `_fProm` is left as it was.

### P5 — the funnel tracker (`active-funnel-tracker.ts`)
Five fields on `RtbRefreshCounters`, documented as outside the balance identity: `reissuedMidPassUpdate`, `reissuedMidPassDelete`, `removedMidPass`, `reissueReadFailed`, `reissuedAtClaim`. Blank init and `recordActiveRtbRefresh` adds. No key-schema bump: the reload merges `{ ...b.rtbRefresh, ...(v.rtbRefresh ?? {}) }`, so a checkpoint written before these fields existed loads them at 0 — the existing reload test at `p19-b8-4-active-funnel-tracker.test.ts` (`absent nested fields fill from blank`) is that fence and is re-pinned to the new shape. `rtbRefreshPassResidual` is unchanged (none of the five enter it).
Client: the two diagnostics panels type `rtbRefresh` with the old fields; the new fields arrive on the wire and are not rendered. No client change in this batch (the main Dashboard/AI pages carve-out does not apply — these are VTS/funnel diagnostics — but Step 7 reads the endpoint, not a panel).

### P7 — the fence (`b-entry-gate-priced-pass.test.ts`)
The old anchor `const removed = await storage.deleteRtbSignals({ mode, id: signal.id });` no longer existed (#1136), so `indexOf` returned -1 and the P7 segment ran to the end of the file. Re-anchored on `this.claimedRows.set(rowId, {`, with a new test asserting `claim > p`.

### P8 — comments
`storage.ts` doc comments on all three writers; the upsert's omission list gains the `lastPricedAt` / `consecutiveUnpricedPasses` carry line naming the P7 fence as its contract and that the counter is logged only. `active-funnel-tracker.ts:124` and `active-execution-engine.ts` (the NetEV backstop note) now quote `deleteRtbSignalsByIncarnation`. System Manual §19.0 and System Impact Map S6 are Step 10.

## Tests
- New `b-rtb-refresh-incarnation.test.ts`, 16 tests. Fakes derive from the store on `(id, mode, queuedAt)` and return COPIES (a first run let the store's re-issue reach into the object the pass held, which a database never does; two tests passed wrongly-for-the-right-reason until fixed).
- C-3: the copy semantics are in the new suite only (corrected per Langston Step 4: `getRtbSignalById`/`getRtbSignals` in the two existing suites still alias the store object; nothing re-issues mid-pass there, so no test is wrong); P6 call sites go through `promoteRanked(id)` (the stored row's `queuedAt`); two source fences re-pinned to the two-argument call.
- Runs (my clone): the five directly affected files 138/138 before the last additions; new file + priced-pass 24/24; five other RTB suites 40/40; tsc baseline 313 = 313.

### Mutation checks (each applied alone, test run, file restored from a byte copy)
| # | mutation | result |
|---|---|---|
| M1 | keep set never filled | 1 red |
| M2 | P4 reset removed | 1 red |
| M3 | promotion compare removed | 1 red |
| M4 | kept entry deleted anyway (C-1 state lost) | 1 red |
| M5 | re-issued bucket disabled | 2 red |
| M6 | keep filled from ALL not-deleted ids | 2 red |
| M7 | `queued_at` dropped from the update WHERE | 1 red — **caught by the source fence only** |
| M8 | `queued_at` dropped from the delete WHERE | 1 red — **caught by the source fence only** |
| M9 | P7 anchor string changed | 1 red |
Honest limit on M7/M8: the storage fakes model the incarnation match themselves, so behaviour tests cannot see a dropped SQL term; only the source fences do. No DB-backed test of the two writers exists in this batch.

## Precision risk, measured (staging, `dt-sql`, 2026-12-23 14:08Z)
`queued_at` is `timestamptz` (microseconds); the driver returns a JS `Date` (milliseconds). If a stored value carried sub-millisecond digits, the pass-read `Date` could never equal it and EVERY write-back and delete would match nothing. Object: `rtb_signals`, all rows. Population: 80 (paper crypto 10, paper xStock 70; oldest 2026-12-19 02:00Z). **Rows with sub-millisecond digits: 0 of 80.** Positive control: the same expression returns 456 for `'…10:00:00.123456+00'` and true for `now()`. Why: the upsert writes `queuedAt` from `new Date()` on insert and re-issue (fenced at `b-rtb-promotion-retry-storm.test.ts`, `queuedAt: new Date(),` / `queuedAt: now,`); the column default `defaultNow()` is never reached by that writer. #1136's incarnation-scoped deletes already rely on the same equality. **If a writer ever lands a microsecond value, the failure is loud, not silent:** the re-read sees the same millisecond `queued_at`, so the row goes to `[UNMATCHED_UNEXPLAINED]` / `reissueReadFailed`, which is the reason that sub-case sits in the third bucket.

## Not established here
- No test drives the real `upsertRtbSignal` into a live pass (P1's plan line names one): the re-issue is simulated in the store. The DB-level behaviour is Step 7's read.
- The same-`queued_at` "unexplained" sub-case of the third bucket is my widening (above).
- Arm reach on staging (the three per-arm counts, positive control or UNEXERCISED per arm) is P9 / Step 7.

## Step-4 folds (Langston `1585306879154851931`, PROCEED with C-1..C-4)

- **C-1:** `active-execution-engine.ts` claim block comment now states the class column is nullable until the Phase-4 SET NOT NULL gate and that a NULL leaves `reissuedAtClaim` unticked. Behaviour unchanged. (The comment sits on its own line: a longer inline comment pushed the match past the source fence's 400-character window, which the fence caught.)
- **C-2:** the same-incarnation bucket's causes corrected above (a mode change lands in `removed`, not here).
- **C-3:** new test `C-6 third bucket — present at the SAME incarnation` calls `_classifyUnmatched('paper','update',[row])` directly, row present at its read `queued_at`: `readFailed`, `reissueReadFailed: 1`. Mutation: dropping `&& nowMs !== readMs` turns it red (1 failed); restored.
- **C-4:** discharged by the first green CI run on the sha carrying C-1..C-3 (cited on dispatch).
- **Step-7 pre-registration, stated:** if `queued_at` were dropped from either WHERE, `reissuedMidPassUpdate` / `reissuedMidPassDelete` would be structurally zero. So a non-zero on an arm is that arm's positive control for its WHERE term; a zero leaves M7/M8 resting on the source fence and is reported UNEXERCISED, not passed.
- **Not taken (Langston: optional):** the `_deleting` filter on the update arm. It matters only when a log or tracker call throws after the `bulkUpdates.push`; recorded here so a `[REMOVED_MID_PASS]` on a row this pass deleted is read with that in mind. The `.toSQL()` assertion is also not taken; M7/M8 stay on the source fence plus the Step-7 entailment above.
- **Correction:** the copy semantics are in the new suite only (C-3 line above).
