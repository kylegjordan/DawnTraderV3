# B-BOOK-TRUST-FLEET-GUARD — Step 4 offline code review

**#1226 · CC-B · Declared change-class `architecture`.** Review the exact published candidate named in the dispatch, against the offline implementation base `5fc04c897146456bc38e24a837b268b8a3949b2d`. The implementation is isolated on `migration/b-book-trust-fleet-guard-step3-recut`. This gate grades the offline diff.

The Step 2 pre-audit is `Claude Comms and Packages/Scope Files/B_BOOK_TRUST_FLEET_GUARD_PRE_AUDIT.md`. Coltrane approved offline P1–P3 at `9e215a736ec9192ea6dcb39d44a6f2db6f3fc6ff`, in reply to `1583593903897059520`, 2026-12-18 21:19:37 UTC. The prior P4, P5 and dispatcher-transition plan approvals stand.

| Class document | Status at Step 4 |
|---|---|
| Scope | Present, `Claude Comms and Packages/Scope Files/B_BOOK_TRUST_FLEET_GUARD_SCOPE.md`. |
| Pre-audit | Present at the path above. |
| Completion report | Absent, due at Step 11 after serving verification. |
| BATCH_CATALOG | Batch entry absent, required at Step 10. |
| PHASE_HISTORY | Batch entry absent, required at Step 10. |
| System Manual | Batch entry absent, required at Step 10. |
| System Impact Map | Batch entry absent, required at Step 10. |
| CHANGES_AND_FIXES | Conditional, adjudicate at Step 10. |
| RUNNING_ISSUES | Present at #1226, final disposition due at Step 10. |
| POST_AUDIT_ROADMAP | N/A. Master Plan §2, CC-B item 5, is the placed home. |
| DELETED_COMPONENTS_LOG | N/A. Recovery changes replace internal behavior in retained components. No standalone component is removed. |
| PHASE_19_PLAN | N/A. Govern the existing Master Plan placement. |

## P1 — Recovery admission and clear evidence of an attempt

Before, the resync marked an attempt and started the clock before the subscribe handoff in `kraken-websocket-adapter.ts`.

```ts
this.bumpMap(this.bookResyncsSent, symbol);
this.bookResyncInFlight.set(symbol, setTimeout(() => this.onBookResyncTimeout(symbol), this.BOOK_RESYNC_TIMEOUT_MS));
if (mode === 'sub_only') {
  this.sendBookSubscribe([symbol]);
  return;
}
this.sendBookUnsubscribe([symbol]);
```

After, recovery uses one bounded reservation per member, two slots in the offline candidate and one monotonic 500 ms frame budget. The clock follows a successful current subscribe handoff. A failed send and mapping refusal have explicit outcomes. A same-socket precision follow-up needs a strictly newer venue timestamp than the preceding snapshot. Unanswered or ambiguous handoffs retain the hold until a fresh boundary is proved.

```ts
if (attempt.requestId === null) {
  this.refuseBookRecovery(attempt, 'resync_mapping_refused');
  return;
}
this.bumpMap(this.bookResyncsSent, symbol);
attempt.phase = 'snapshot';
attempt.timer = setTimeout(() => this.onBookResyncTimeout(attempt), this.BOOK_RESYNC_TIMEOUT_MS);
this.settleBookRecheckResponse(attempt, true, 'book_subscribe_sent');
```

Grade stale frame ownership through cancellation and precision, and independently eligible fresh ticker and REST poll for the held member. The fake-socket fixtures replay 71 held members per cap and scenario, and drive exact producer sides through the production touch-price reader.

## P2 — Custody, shutdown and one fleet delivery lifecycle

The base process exit owner closes the server and hands off archive state; it has no fleet inventory or custody seal. The new owner fences early, uses the existing deadline, retains the first frozen demand cohort before adapter teardown and evaluates the seal at its final boundary. On a subsequent boot, a pending shutdown guard or untrusted custody leaves book serving closed while unknown members enter bounded verification.

REVIEWER: claim-only · what could a clean seal coexist with after the shutdown fence? · HIT: at `90b79e981`, late direct, replacement and already-awaited position requests could still add intent outside the frozen roster while wire admission was closed · re-derived y. The same fixture failed with the earlier intent preserved only in part and three late symbols recorded. The amended entry points refuse new intent after the fence. Existing demand still stays in the inventory through cleanup. A locally graceful exit code alone cannot prove custody is clean; use the explicit seal result, matching boot and revision, and pending-guard state.

```ts
await writeDurably(paths.shutdownPending, bootId);
if (!canSeal()) return false;
const clean = JSON.stringify(custodySchema.parse({ ...current, revision: current.revision + 1, clean: true }));
await writeDurably(paths.custody, clean);
if (await readOptional(paths.custody) !== clean) throw new BookFleetCustodyFault('Book fleet clean shutdown readback differs');
if (!canSeal()) return false;
unlinkSync(paths.shutdownPending);
committed = true;
```

Fleet custody owns membership, revision, request histories and receipts. Tagged delivery uses the canonical ledger lock to repair projection and claim an occurrence. The HTTP call runs outside the lock. The ordinary dispatcher still processes independent warnings. A successful response whose receipt cannot be proved can produce a repeated post for the same occurrence.

```ts
if (!ownsFleetClaim(fleet, claim, nowMs)) return false;
const receipts = delivered ? [...fleet.delivery.receipts, {
  token: claim.token, occurrence: claim.occurrence, deliveredAt: new Date(nowMs).toISOString(),
}] : fleet.delivery.receipts;
const recorded = {
  ...fleet,
  revision: fleet.revision + (delivered ? 1 : 0),
  delivery: { ...fleet.delivery, claim: null, receipts, retryUncertain: !delivered && fleet.delivery.retryUncertain },
};
await commitFleetDelivery(ledger, custody, settledFleet(recorded, automaticFleetResolution(fleet, 'cli'), nowMs));
```

Grade dirty/clean and deadline ambiguity, missing/stale projection across real process loss, stale claim refusal, receipt-based early reminder, independent warning, and manual/automatic resolve through the same authoritative evidence. Local CLI tests use a temporary ledger and loopback delivery. The host timer, mount power-loss semantics, fresh writer drain, installed compatibility and rollback remain separate gates.

## P3 — Operator routes and exact outcome attribution

The base offers only the single symbol route. The new bulk route has a separate literal stem and requires `manage_system` before adapter access. The existing single route retains its original permission contract. Both share the pre-await reservation. Bulk snapshots the current confirmed crypto member occurrences on the server and keeps separate authenticated account and canonical actor evidence.

```ts
apiRouter.post('/active-engine/book-rechecks', authenticateToken, requirePermission('manage_system'), async (req: AuthenticatedRequest, res) => {
  try {
    const { normaliseAlertActor } = await import('./services/system-alerts.js');
    const by = normaliseAlertActor(req.body?.by);
    if (!by || Object.keys(req.body).some((key) => key !== 'by')) {
      return res.status(400).json({ error: 'Body must contain only by, a canonical alert actor' });
    }
    const { krakenWebSocketAdapter } = await import('./exchanges/kraken/kraken-websocket-adapter.js');
    const members = await krakenWebSocketAdapter.requestBookFleetRecheck(req.user!.id, by);
    res.status(202).json({ members });
```

Grade route precedence and permission with the mounted Express registrations, twice-issued single/bulk requests, membership changes during admission, the exact per-member terminal record and continued eligibility of ordinary warnings. The mounted fixture supplies storage and adapter dependencies. The adapter and store fixtures exercise the production code paths with fake frames and a local ledger.

## P4 and P5 — Precision identity and record-only trust exclusion

The base projected a shared Kraken answer onto the map available after the await and cached the projection by internal symbol. The new reader retains raw pair rows and the eligible map as of the request. A cached raw row can answer a current key. An absent row without the earlier eligible identity is a local refusal. When the request fails, a stable caller retains the original transport error and a rekeyed caller gets a local refusal before any retry.

```ts
let answer: AssetPairPrecisionSnapshot;
try {
  answer = await fetchAssetPairsPrecisionSnapshot();
} finally {
  // A replacement pair must not inherit the original attempt's transport retry.
  if (!sameBookPair(pair, resolveBookPair(internalSymbol))) {
    throw new BookPrecisionMappingFault(`${internalSymbol} mapping changed while reading AssetPairs`);
  }
}
if (!Object.hasOwn(answer.rows, pair.key)) {
  if (!sameBookPair(pair, answer.requestedPairs.get(internalSymbol))) {
    throw new BookPrecisionMappingFault(`${internalSymbol} current mapping has no row in the earlier AssetPairs answer`);
  }
  return null;
}
```

The base ticker handler skipped held books before calling the instrument. The new handler passes book trust into the existing eligibility checks. Only otherwise-eligible held comparisons reach the new count.

```ts
if (!bookTrusted) {
  _counts.trustExcluded++;
  return { verdict: 'trust_excluded', bidTicks: null, askTicks: null, streak };
}
_counts.aligned++;
const bidTicks = Math.abs(o.tickerBid - o.bookBid) / o.tick;
const askTicks = Math.abs(o.tickerAsk - o.bookAsk) / o.tick;
```

Grade one shared answer for stable, changed and removed mappings, exact cached add/rekey rows, local absence, covered venue absence, out-of-range precision and real reader transport classification. The ticker tests start from a nonzero streak, exercise otherwise eligible held agree and disagree plus ineligible controls, then drive a verified recovery to the ordinary third-disagreement record. The existing diagnostics response serializes the instrument stats directly.

## Offline evidence and carrying gates

- The final focused run covered the checksum and route tests, fleet custody and real child CLI, existing resurface/dedupe/actor and watchdog behavior, xStock archive lifecycle and flush, mutating route auth, P-7e and the four adjacent adapter regression files. All 15 suites passed, with 222 passing and four Windows skips of 226 discovered tests. The final TypeScript comparison measured 313 current diagnostics and 313 in the saved baseline.
- Bulk checkpoint `90b79e981`, CI `50614795021`, passed application tests and failed the blocking mutation-harness discovery step. The route fixture used a broad string replacement to bind imports. The replacement candidate uses the TypeScript AST to bind actual dynamic import nodes, exercises the same mounted route behavior, and recuts the offline changes from `76b063cc0` (four green jobs in `50610309516`). The mutation checker and its manifest are unchanged.
- Returning a shared response without the post-await identity check made both blocked-request cases resolve with the retired pair's precision. Skipping the P-7e trust exit caused the held comparison to be graded. Both mutations were removed, with the tested source bytes restored.
- **NOT RE-READ** — an independent exact-candidate reader has yet to grade P1/P3–P5. The production capacity and host claims remain open for their distinct controls.
- Plan Price Basis remains first in delivery. Production cap, exact owned dispatcher and fallback, physical ledger/lock identity, bidirectional fresh drain, install, staging and live observation remain separate. Entry Gate D, 99a and 103 keep their recorded return gates.
