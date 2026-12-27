# B-EXIT-TICKER-LEG-ADAPTER-SIDES — OBJ-3 telemetry increment — Step 4 change list

**Graded ref:** `origin/migration/aws-supabase` at `59c9620e44a8bcfaf9ece5c8ab8a1f8ed9e60fde` (code commit `59c9620e4`).

| field | value |
|---|---|
| **(i) declared change-class** | `non_architecture` (scope header, `Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md:5`) |
| **(ii) doc set** | SCOPE — present (`Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md`) · PRE_AUDIT — present (`Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_PRE_AUDIT.md`, §I r2) · COMPLETION_REPORT — absent, Step 11 · BATCH_CATALOG — absent, Step 10 · PHASE_HISTORY — absent, Step 10 · SYSTEM_IMPACT_MAP — judged REQUIRED (your ruling: new component and route field), Step 10 · SYSTEM_MANUAL — judged N/A (pure telemetry; your ruling) |
| **(iii) Step-2 reference** | pre-audit §I r2 at `c4d97210b` (your APPROVED 1586753193654751336, C-1..C-5 folded) |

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
`server/tests/unit/b-exit-ticker-leg-obj3-telemetry.test.ts`, 15/15. Hung-request tests drive the real `refreshBucket` (a `getTicker` that never resolves) and the real `fetchFromKrakenRest` (a `fetch` that never resolves).

| mutation | result |
|---|---|
| M1 R edge 100 → 101 | tests 1, 2 fail |
| M2 age edge 1950 → 1951 | tests 10, 11, 12 fail |
| M3 poll counted at completion (moved from `restRttSend` to `restRttOk`/`restRttFailed`) | tests 3, 7, 9c fail |

tsc baseline 301 = 301. Neighbouring suites (i2 rest batch, inc2, 8a-p1 exit fence, obj8c ladder funnel, price-source diagnostics, exit provenance fence) 124/124. `b-root-duplicate-scanner-retire` fails 2/19 locally with and without this change (checked by stashing it).

## Judgement calls to attack
1. **What counts as an R sample at the adapter.** Only a response processed to the write step. HTTP non-OK, an error body, an empty result and an invalid price are `sentFailed`, though they did return. So `rSamples + sentFailed + neverReturned = polls` holds, but the flight histogram describes writes only, not every returned response.
2. **`restRtt` is emitted on every route read**, not behind the opt-in flag that gates `restReceiptOrdering`.
3. **Pair names are each writer's own REST query names** (poller: the venue's REST pair; adapter: its own naive conversion), so the two `distinctRestPairs` are not comparable with each other. Stated in the module header.
