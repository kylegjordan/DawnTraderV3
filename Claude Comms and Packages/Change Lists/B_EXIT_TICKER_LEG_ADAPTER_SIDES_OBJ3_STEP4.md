# B-EXIT-TICKER-LEG-ADAPTER-SIDES — OBJ-3 telemetry increment — Step 4 change list

**Graded ref:** `origin/migration/aws-supabase` at `59c9620e44a8bcfaf9ece5c8ab8a1f8ed9e60fde` (code commit `59c9620e4`).

| field | value |
|---|---|
| **(i) declared change-class** | `non_architecture` (scope header, `Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md:5`) |
| **(ii) doc set** | SCOPE — present (`Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md`) · PRE_AUDIT — present (`Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_PRE_AUDIT.md`, §I r2) · COMPLETION_REPORT — absent, Step 11 · BATCH_CATALOG — absent, Step 10 · PHASE_HISTORY — absent, Step 10 · SYSTEM_IMPACT_MAP — judged REQUIRED (your ruling: new component and route field), Step 10 · SYSTEM_MANUAL — judged N/A (pure telemetry; your ruling) |
| **(iii) Step-2 reference** | pre-audit §I r2 at `c4d97210b` (your APPROVED 1586753193654751336, C-1..C-5 folded) |

## Step 4 return — P10 r4 restart-tolerant REST timing (KD-285)

Review the commit carrying this section against base `5e85b053875ee12e73fec5fbd6159f7f0722cded`. Class and doc set are in the header. The Step 2 reference for the amended observation is pre-audit §I P10 r4, implementing the Dec 28 register amendments and Langston ruling `1587202932523139144`.

`server/index.ts` starts the timer and registers the flush before the REST writers start. `server/services/market-data/rest-rtt-telemetry.ts` writes the same cumulative snapshot object the diagnostics already expose, with the serving build and capture time:

```ts
const snapshot = getRestRtt();
const line = Buffer.from(`[REST-RTT][SNAPSHOT] ${JSON.stringify({ reason, ...snapshot })}\n`);
if (writeSync(2, line) !== line.length) {
  console.error(`[REST-RTT][SNAPSHOT_FAILED] ${reason} short write at ${snapshot.capturedAtMs}`);
}
```

The one-hour timer is unref'd. The named synchronous shutdown hook clears it before writing the final receipt. Both existing shutdown branches call the registry before exit. Direct crashes or process kills can leave a tail gap. A receipt with a missing build stamp, missing fields, malformed line or absent boundary cannot establish that coverage. The telemetry change does not alter the price or trading paths.

`REVIEWER: claim-only · Does the startup/shutdown path preserve the timing evidence, and can P10 join boots safely? · hit: registration followed the first possible REST activity, and the diagnostics lacked the serving build and boot link · re-derived y — price-cache initializes before listen and may send from its refresh timer; the old diagnostic snapshot only held pid/times. Registered before both writers start and added the shared serving build, boot and capture time to the same snapshot returned by diagnostics and stderr.`

**Local controls:** `b-exit-ticker-leg-rest-rtt-snapshots.test.ts` drives the timer and the actual flush registry. It proves no premature write, a cumulative hourly record after a poller sample, a final record after a new adapter sample, matching diagnostics at both times, and visible failure with a later final write tried. Together with the existing row 65 telemetry suite and the build-stamp writer suite, 47 tests passed across three files. TypeScript baseline 301 existing against 301 allowed. The staging carrier and retention are Step 7 evidence.

**Review question:** can the exact same-build evidence be joined across ordinary restarts using §I P10 r4 without losing the identity of a boot, double-counting cumulative lines or treating a missing tail as an observed zero? Step 6 still owes the exact date amendments, coordinated placement and the separately released staging slot.

**Step 4 r4 ruling, 2026-12-29 14:09:41 UTC.** Coltrane PROCEED at `c4600856c9ac77f6bc0fea6f408d971211c1a470` on request `1587471746833846273`, CI `52533503723` seven jobs passed. Both new tests passed independently and failed with the terminal write removed. His separate three-process fixture found five completions across two closed boots, versus nine from summing cumulative lines, and two checkpointed completions with an uncovered tail on the killed boot. Use a terminal receipt per fully covered boot and boundary deltas for partial boots. Record `neverReturned` at both boundaries, distinct pair counts by writer and boot, and partial-boot lifetime maxima as bounds. Missing receipts and boot boundaries are coverage gaps. The accompanying two register amendments spell out the arithmetic, rotation limit and crash coverage. Step 6 still owes the unconditional `expected_by` and `review_by` amendments. Step 7 must verify the serving stderr carrier, rotation reach and boot coverage.

## What changed (telemetry only: no stamp, ceiling, refusal or decision moves)

**NEW `server/services/market-data/rest-rtt-telemetry.ts` (P7).** Per writer `rest_poller` / `rest_adapter`:
`restRttSend` counts the poll at the send instant and returns a ticket; `restRttOk` (processed to the write step: one R sample, pairs added) and `restRttFailed` settle it once, idempotently; `restRttNeverSent` counts the poller's rate-budget refusal, which is not a poll. Snapshot `getRestRtt()`:

```ts
neverReturned: s.polls - (s.rSamples + s.sentFailed),   // C-1 residual
flightHist / queueHist: [lower, edge) at 25/50/100/250/500/1000/2000/5000, last bucket gte5000
pid, startedAtMs, sinceMs                                // C-3: self-dating; void a window read if pid or startedAtMs differ
distinctRestPairs                                         // C-2: union covered, never a denominator
```
Durations use `performance.now()`.

**MODIFIED `server/services/price-cache.ts` `refreshBucket` (the poller):**
```ts
      const queuedAtMono = performance.now();
      let rtt: RestRttTicket | null = null;
      try {
        await this.safeFetch(1, async () => {
          rtt = restRttSend('rest_poller', queuedAtMono);      // first line inside fn = the send instant
          const data = await this.krakenService.getTicker(chunk.join(','));
          unresolved += this.fileRestResponse(data, sent, 'rest_poller', now, writes);
          restRttOk(rtt, chunk);
          ...
      } catch (err: any) {
        if (rtt) restRttFailed(rtt); else restRttNeverSent('rest_poller');   // the two objects in one catch, split by control flow
```

**MODIFIED `server/services/live-pricing-adapter.ts` `fetchFromKrakenRest`:** `let _rtt = null` before the `try`; `_rtt = restRttSend('rest_adapter')` immediately before `fetch(..., { signal: AbortSignal.timeout(5000) })`; `restRttFailed(_rtt)` on the four post-send `return null` exits (HTTP non-OK, error body, empty result, invalid price) and in the `catch` (a throw before the send leaves `_rtt` null, so nothing is counted); `restRttOk(_rtt, [krakenPair])` right after `priceCache.updateFromRest(...)`. The rate-limited early return is before the send and is not counted.

**MODIFIED `server/routes.ts`:** `restRtt: getRestRtt()` beside `venueTimestampPresence` on `GET /api/xstocks/filter-diagnostics`, emitted on every read (small), not behind `includePriceSourceBySymbol`.

**NEW `server/core/trading/accepted-age-hist.ts` (P8):** edges `[c-1000, c-500, c-200, c-100, c-50, c]` from `EXIT_TRIGGER_MAX_AGE_MS`; labels `lt1000`, `1000-1500`, …, `1900-1950` half-open; `1950-2000incl` includes the ceiling; `over2000` is the structural-zero invariant.

**MODIFIED `server/services/active-execution-engine.ts`:** `LadderShadowAcc.acceptedTickerAgeHist: Record<string, number>` (flat); in `_ladderAccumulate`, after the max:
```ts
    if (leg === 'ticker') {
      const k = acceptedAgeKey(sel.quote.basis, sel.quote.producer, sel.quote.ageMs);
      acc.acceptedTickerAgeHist[k] = (acc.acceptedTickerAgeHist[k] ?? 0) + 1;
    }
```
and in `_ladderSnapshot`: `acceptedTickerAgeHist: { ...acc.acceptedTickerAgeHist }, acceptedTickerAgeCeilingMs: EXIT_TRIGGER_MAX_AGE_MS`.

## Tests and the mutation proof (C-5, run)
> **REFRESHED at Step 4 close (Langston r7 carry 2, `fix-follows-pointer`):** this section read 15/15 with M1-M3 only, written at `59c9620e4`. The suite now has 18 `it(` blocks (18/18) after the Step-4 folds: test 9d (the r1 C-2 never-sent fold), tests 13 and 14 (the source-text fence class). The rows below are the full record; the test file's header points here.

`server/tests/unit/b-exit-ticker-leg-obj3-telemetry.test.ts`, 18/18 (was 15/15 at `59c9620e4`). Hung-request tests drive the real `refreshBucket` (a `getTicker` that never resolves) and the real `fetchFromKrakenRest` (a `fetch` that never resolves).

| mutation | result |
|---|---|
| M1 R edge 100 → 101 | tests 1, 2 fail |
| M2 age edge 1950 → 1951 | tests 10, 11, 12 fail |
| M3 poll counted at completion (moved from `restRttSend` to `restRttOk`/`restRttFailed`) | tests 3, 7, 9c fail |
| M4 drop the adapter's `restRttNeverSent` | test 9d fails |

**The source-text fence class (tests 13 and 14).** No behavioural fence reaches these: `_ladderSnapshot` returns `Record<string, unknown>`, so tsc cannot see its keys, and the snapshot is persisted (`ladderShadow`, the close carry), where a reader never sees a source comment. Test 13 pins the ticker-age wiring and the flat copy; test 14 pins `maximaBound` (carry 3, folded at `657a85d28`; the false boolean `maximaAreWindowBounds: true` it replaced shipped with row 8a-P1). Test 14 reads `_ladderSnapshot`'s own body (declaration to its first column-0 `}`), strips comments, slices from the body's top-level `  return {`, and requires the field as an uncommented property line at the literal's own four-space indent (r8). It does not run the function, and it assumes the file's two-space indentation. Each mutation re-run on a fresh copy of the engine, restored after each:

| mutation | test 13 | test 14 |
|---|---|---|
| old key `maximaAreWindowBounds: true` restored | fail | fail |
| value reworded | pass | fail |
| field commented out in place, literal kept (r6) | pass | fail |
| field moved to an object between the function and `const LADDER_FLUSH_WALKS` (r6) | pass | fail |
| field moved to an object after `const LADDER_FLUSH_WALKS` | pass | fail |
| field moved to a local object inside the body, above the return (r7) | fail, incidentally: its end anchor is the field | fail |
| field nested one level inside the returned literal, `bounds: { maximaBound: … }` (r8; it persists a value where no reader looks) | pass | fail |
| behaviour-neutral line above the return, `const walks = acc.walks;`, field untouched (r8; correct code must stay green) | pass | pass |

History of the fence, so the record matches the reviews: r5 (end anchor resolved to `undefined`, whole file below the function) → r6 (slice to the next declaration; comment form and between-object passed) → r7 (function body, comments stripped; a local object above the return passed) → r7 final (`return {` must be the first code line; a nested field passed and a neutral hoist went red) → r8, this version (slice from the top-level return, field at the literal's indent; Langston's form, run by him and re-run here: all eight rows above, engine restored after each, 18/18 on the real code).

tsc baseline 301 = 301. Neighbouring suites (i2 rest batch, inc2, 8a-p1 exit fence, obj8c ladder funnel, price-source diagnostics, exit provenance fence) 124/124. `b-root-duplicate-scanner-retire` fails 2/19 locally with and without this change (checked by stashing it).

## Judgement calls to attack
1. **What counts as an R sample at the adapter.** Only a response processed to the write step. HTTP non-OK, an error body, an empty result and an invalid price are `sentFailed`, though they did return. So `rSamples + sentFailed + neverReturned = polls` holds, but the flight histogram describes writes only, not every returned response.
2. **`restRtt` is emitted on every route read**, not behind the opt-in flag that gates `restReceiptOrdering`.
3. **Pair names are each writer's own REST query names** (poller: the venue's REST pair; adapter: its own naive conversion), so the two `distinctRestPairs` are not comparable with each other. Stated in the module header.

## Step 5 record (Langston confirmed 2026-12-27)

- **Run** `52162704345`, push, created 2026-12-27T19:52:53Z, head `f2673aed892175a3ca2a270458f4ba1924ccca55`, 4 of 4 jobs success. The four commits from `ae4b279e6` to `f2673aed8` touch no code and no tests, so the graded code equals `ae4b279e6`'s.
- **Counts, and their carrier:** `597/597 files, 8371 passed, 3 skipped` were read from the run's log, which only a repository admin can open. Langston could not reach them (HTTP 403), so they are reported fact. The close cites the required `Run tests` step's success, not these counts, unless a readable carrier exists by then.
- **The advisory `Enum parity` step** (`continue-on-error: true`, `ci.yml:177`): its suite has five tests, four of them instrument controls. The one that failed is the real assertion, `every declared enum matches the database in both directions`, with all four controls passing. The mismatch it printed: code-only `tuning_status.reverted`; database-only `strategy_type` × 8 (`momentum_breakout`, `volatility_squeeze`, `trend_following`, `range_bound`, `breakout_pullback`, `divergence`, `accumulation_distribution`, `order_flow`), `trading_mode.passive`, `trading_mode.learning`, `tuning_status.pending`. Row 65 touches no enum and no schema, so none of this is row 65's.
