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

## Step 4 first return at `24903bf0e` — Coltrane 2026-12-20 12:55:26 UTC

Coltrane sent back `5359d654d654575f2781e477cfe0f63119743fdc` (dispatch `1584190909745070172`). P4 and P5 passed offline. The revised candidate adds five corrections to the previously reviewed diff and proves the shutdown path through the actual signal registrations. It is an offline code review return against the same implementation base. The delivery order and operational clearances above continue to apply.

| Finding | Before at the sent-back ref | Revised control and result |
|---|---|---|
| P1, withdrawn demand | Recovery still sent its pending subscribe after explicit unsubscribe and restored depth. | Last intent release and explicit unsubscribe each retire the attempt. The retained-demand control sends the paced subscribe and restores depth from its verified snapshot. An already handed-off snapshot stays fenced after unsubscribe and re-add on the same socket. |
| P1, startup rejection | Ticker ACK suppressed the restore path that retried the book. | An existing startup verification gets its own audit opportunity under the existing pacing, retry cap and snapshot boundary. Paired ACK and unACKed tests recover depth while sending one and two ticker subscriptions respectively. |
| P2, damaged alert projection | With no ordinary promotion the CLI held the fleet and reported a fault. With an ordinary row due, the shared rewrite dropped the damaged fleet line and the CLI sent the fleet too. | The ordinary writer retains raw unreadable bytes under the shared lock. The exact fleet remains held through the real child CLI, the ordinary warning delivers, and the CLI reports the fleet fault. The fixtures cover truncated JSON and otherwise parseable JSON containing invalid UTF-8. |
| P2, missing custody and activation marker | With the previous fleet still visible in the ledger, boot created fresh empty custody after both files disappeared. | Boot sees the existing fleet projection and refuses before creating either sidecar. The same fixture first boots normally beside an independent ordinary warning. It then verifies the old ledger bytes survive and neither sidecar reappears. |
| P3, single route mapping | Bulk revalidated the pair through settlement. The single route accepted a previously handed-off snapshot after the pair key changed. | Both routes pin the selected pair and wire symbol and revalidate them before and after the precision read, at handoff and at snapshot settlement. The single-route rekey and stable controls distinguish `resync_mapping_refused` from `snapshot_verified` under the same member and account. |

### P1 recovery demand and book retry

Before, last release only removed the intent key, and the restore audit exited without book work when the ticker had no candidate. The revised last-release and restore portions are:

```ts
if (reasons.size === 0) {
  this.subscriptionIntent.delete(key);
  this.withdrawBookRecoveryDemand([key]);
  return true;
}

if (this.bookFleetMode === 'verify' && !this.bookFleetClosing) {
  for (const [symbol, record] of this.bookTrust) {
    if (record.startupVerification && !record.recoveryDemandWithdrawn) this.requestStartupBookVerification(symbol);
  }
}
```

The explicit unsubscribe runs the same retirement before wire work. The snapshot cutoff uses the attempt's request ID or retired-snapshot evidence:

```ts
if (attempt.requestId !== null || attempt.retiredSnapshot) this.bookSnapshotBoundaryLost.add(symbol);
attempt.record.recheck = null;
this.settleBookRecheckResponse(attempt, false, 'demand_withdrawn');
this.recordBookRecheckFailure(attempt, 'demand_withdrawn');
this.clearBookResync(attempt, 'demand_withdrawn', false);
```

### P2 alert bytes, activation and the signal owner

Before, ordinary promotion read parsed rows and serialized those rows alone. The shared writer now reads parsed entries and raw skipped lines together. It writes the skipped lines at their original positions in the sequence:

```ts
for (const { before, bytes } of skipped) {
  while (index < before) chunks.push(Buffer.from(JSON.stringify(alerts[index++]) + '\n'));
  chunks.push(bytes);
  if (index < alerts.length && bytes.at(-1) !== 10) chunks.push(Buffer.from('\n'));
}
while (index < alerts.length) chunks.push(Buffer.from(JSON.stringify(alerts[index++]) + '\n'));
```

Both readers check UTF-8 validity before parsing. In the fleet projector, an unreadable line containing the authoritative UUID fails before revision or receipt mutation. Before, boot went from `readCustody` straight to normal reconciliation. The revised boot checks the ledger under the same lock before initializing:

```ts
const prior = await readCustody(paths);
if (!prior && await hasBookAlerts(ledger, true)) {
  throw new BookFleetCustodyFault('Book Trust Fleet Guard ledger proves prior fleet activation; owner recovery is required');
}
if (prior?.clean || prior?.fleet) await flushVisibleRevision(paths.custody);
if (prior?.fleet) await projectFleetAlert(ledger, prior.fleet);
```

The two signal tests load the actual shutdown owner and both `process.on` registrations from `server/index.ts`, substituting dependency bindings and the exit boundary. They run the real adapter, fleet store, archive drain and handoff caller. The socket is simulated, and archive persistence writes the actual handoff state to a temporary file only after release. Both signals wait while that receipt is absent, and a second signal cannot re-enter shutdown. With pending suspect recovery, the real drain observes one hold and one in-flight attempt and custody stays dirty. The settled control seals clean with an empty inventory. The archive writer's own tests exercise its real drain and handoff under other simulated persistence conditions. Operating-system signal delivery and database archive persistence remain staging evidence.

### P3 current pair through snapshot settlement

Before, the snapshot guard was conditional on the `target` carried by the bulk path. The revised guard checks the mapping associated with either operator request:

```ts
if (recovery?.operator && !this.hasCurrentBookRecheckMapping(internalSymbol, recovery.operator)) {
  this.bookSnapshotBoundaryLost.add(internalSymbol);
  this.refuseBookRecovery(recovery, 'resync_mapping_refused');
  bump(this.bookFramesIgnoredUntrusted);
  continue;
}
```

### Review evidence for this return

- At `5359d654d` with test-only probes, five adverse cases failed and four matching controls passed across the two targeted suites. The retained-demand, no-ticker-ACK, malformed-without-ordinary, and unchanged-mapping controls distinguish the failures from fixture failures. The otherwise-parseable invalid-UTF-8 variant reproduced a further exit-0 delivery after the first malformed-JSON correction. Its final test verifies original bytes, unchanged custody and ordinary-only delivery.
- On the amended package, the serial Windows run passed 374 tests across 21 suites, with four platform skips out of 378 discovered. It included the fleet, alert, shutdown, archive and reconnect controls. Parallel Windows runs hit timeouts in the incumbent filesystem and dispatcher fixtures. The passing run used one worker with a local 15-second test timeout and left the repository's test timeouts intact.
- REVIEWER: claim-only · Can ordinary promotion destroy unreadable fleet evidence before the same dispatcher grades it? · Hit on permissive UTF-8 decode in both readers · re-derived y.
- **NOT RE-READ** — the new demand, startup, activation, pair-settlement and signal-owner claims await independent exact-ref grading. The dispatcher proof covers unreadable bytes for the authoritative fleet UUID. A parseable row whose fleet identity fields have been replaced with ordinary values is a separate corruption shape and has no proof here.

## Step 4 second return at `b16629568` — Coltrane 2026-12-20 14:25:51 UTC

Coltrane independently reproduced eight failing-before and passing-after checks on `24903bf0e8786cd4e8b679c8b14210a60887a7f5` (dispatch `1584213549318930484`). P4 and P5 retain their offline passes. This return addresses the two remaining P1 demand withdrawals and the P2 combined-run fixture. The remaining delivery, host, staging and live-evidence gates still apply.

### P1 hard reset, late mismatches and fresh demand

Before, hard reset retired book recovery through explicit unsubscribe of the acknowledged set. A still-pending ticker could leave a paced recovery or a rejected startup book eligible. Withdrawal only marked an existing non-trusted book record, so a first mismatch after the last reason was released could still start automatic recovery.

```ts
if (this.isConnected && this.subscribedSymbols.size > 0) {
  const symbols = Array.from(this.subscribedSymbols);
  this.unsubscribeFromSymbols(symbols);
}
// Previous withdrawal
const record = this.bookTrust.get(symbol);
if (record && record.state !== 'trusted') record.recoveryDemandWithdrawn = true;
```

The reset snapshots the whole local cohort before retiring work. This includes book records and pending book requests that outlive the ticker bookkeeping. Withdrawal is recorded by symbol even before the first mismatch. A late subscription acknowledgement cannot restore withdrawn subscription membership. An explicitly requested operator recheck can still use the granted book depth for its own matching request.

```ts
const resetSymbols = new Set([
  ...this.subscribedSymbols, ...this.pendingSubscriptions, ...this.subscriptionIntent.keys(),
  ...this.subscriptionRequests.keys(), ...this.bookResyncInFlight.keys(), ...this.bookTrust.keys(),
].map(normalizeToInternalSymbol));
for (const request of this.pendingBookSubscribes.values()) {
  for (const symbol of request.symbols) resetSymbols.add(symbol);
}
this.withdrawBookRecoveryDemand([...resetSymbols]);
```

Fresh demand can reopen automatic recovery through a newly added first reason or an explicit subscription request. A deferred health or channel refresh filters withdrawn symbols before using the subscription path. Hard reset also invalidates the previously captured health reconnect list. The reset proof grades local retirement, slot release, no new automatic handoff, and rejection of an ambiguous late snapshot. Venue-side cancellation of a previously sent but unacknowledged request is outside this offline proof.

```ts
private refreshSubscriptions(symbols: string[]): string[] {
  const wanted = symbols.filter((symbol) => !this.withdrawnBookDemand.has(normalizeToInternalSymbol(symbol)));
  if (wanted.length > 0) this.subscribeToSymbols(wanted);
  return wanted;
}
// In automatic book resync admission
if (this.bookFleetClosing || this.bookFleetMode === 'closed' || this.withdrawnBookDemand.has(symbol)
  || this.bookResyncInFlight.has(symbol) || this.bookSnapshotBoundaryLost.has(symbol)) return;
```

### P2 combined shutdown proof

The preceding single-route fixture now awaits pending imports before it releases the temporary bindings. The combined run asserts the actual owner ledger path and dirty boot ID at startup, before any simulated frames. The original archive-wait and custody assertions still run through both signal registrations. Coltrane's scratch control at `24903bf0e` passed the two signal cases alone, failed them when the archive `await` was removed, and reproduced the wrong ledger in the combined run before settling the pending imports.

```ts
await adapter.start();
expect(adapter.bookFleetOwner?.ledger).toBe(ledger);
expect(JSON.parse(await readFile(custody, 'utf8'))).toMatchObject({ clean: false, bootId: adapter.bookFleetOwner.bootId });
adapter.subscribeToSymbols([SYM]);
snapshot(adapter);
```

### Review evidence for this return

- Against the exact `24903bf0e` production code with test-only probes, five cases failed and five controls passed. The failures were the unacknowledged reset during pacing, rejected startup retry after reset, first mismatch after final intent release, first mismatch after explicit unsubscribe, and the first signal case after both single-route cases. The controls included acknowledged reset, retained demand and both single-route mapping outcomes.
- After the first correction, the new delayed-health hard-reset probe still sent a second book subscribe. The no-reset health control and the already-sent unacknowledged retirement case both passed in that same run. The updated controls cover those paths, late ticker and book acknowledgements, new demand requiring a fresh snapshot, and the actual channel-revert callback with and without withdrawal.
- The final serial Windows run passed 386 of 390 tests across 21 suites, with four platform-specific skips. It included both single-route mapping cases and both signal paths in the same suite, plus the reset, fresh-demand, delayed reconnect, channel revert, alert and archive controls. The run used one worker with a local 15-second timeout and left the repository's test timeouts intact.
- REVIEWER: claim-only · Can automatic recovery still begin after hard reset or first withdrawal? · Hit on trust-only restore and old health/channel subscription work · re-derived y, with the no-reset health control and both channel-revert arms.
- **NOT RE-READ** — the fixture binding change and the final author-run counts await Coltrane's exact-ref review. The operating-system signal delivery and database archive handoff remain staging evidence.

## Step 4 third return — Coltrane 2026-12-20 15:23:55 UTC

Coltrane independently reproduced six P1 failing-before and passing-after checks at `b1662956867e7143e10726b850eca5279224aaa5`, CI `50638983148`, reply to `1584228714802184383`. The P2 shutdown fixture passed. The combined run failed the SIGTERM ledger assertion when he removed the import wait, and both signal cases failed when he removed the archive await. The P4 and P5 offline passes carry forward. The remaining review covers two additional P1 reset paths.

### P1 fresh demand queued on a disconnected socket

Previously, `subscribeToSymbols` queued the input and returned while disconnected. After a reset, `handleOpen` saw the pending symbol as still withdrawn and filtered it out. The queue branch now records a fresh mapped request when it accepts the pending input. The open handler still performs the send.

```ts
// Before
symbols.forEach(s => this.pendingSubscriptions.add(s));
// After
for (const input of symbols) {
  const symbol = normalizeToInternalSymbol(input);
  // Record a new mapped request now. The open handler will send it on the new socket.
  if (this.withdrawnBookDemand.has(symbol) && this.normalToKrakenSymbol(symbol)) {
    this.withdrawnBookDemand.delete(symbol);
  }
  this.pendingSubscriptions.add(input);
}
```

### P1 asynchronous position reads that span a reset

The provider can answer after a hard reset. Startup, reconnect and the subscription audit now capture the existing reset generation before awaiting the provider, and refuse an outdated response before declaring intent or sending a subscription. The audit still separately considers current intent. The fourth provider read is the read-only subscription health response and has no subscription or intent side effects.

```ts
// Before: reconnect and audit applied the results after checking for an empty list.
const openPositions = await this.i8cOpenPositionsProvider();
if (openPositions.length === 0) {
  return;
}
// After: audit example
const resetGeneration = this.subscriptionResetGeneration;
const openPositions = await this.i8cOpenPositionsProvider();
if (this.bookFleetClosing || resetGeneration !== this.subscriptionResetGeneration) return;
if (openPositions.length === 0) {
  return;
}
```

### Review evidence for this return

- Against the exact `b16629568` production code with test-only probes, four of nine cases failed. The fresh disconnected request remained pending through socket open, and each of the three pre-reset reads reintroduced SOL/USD `open` intent. Five controls passed. They were the disconnected request without reset, the reset with no new demand, and fresh reads begun after reset for all three callers.
- The socket-open cases check the queued state and confirm the instrument subscription on every open. The fresh case requires one ticker and one book request on the opened socket. The reset-only case requires zero ticker or book requests for that symbol. The asynchronous read cases require provider entry before resolution, check intent is empty after reset, and distinguish zero new subscriptions for old reads from one ticker and one book request for fresh reads.
- The final serial Windows run passed 395 of 399 tests across the same 21 suites, with four platform-specific skips. It reran the approved combined signal fixture and the previous reset and fresh-demand controls alongside the nine new cases.
- **NOT RE-READ** — the third return's queue bookkeeping and position-read generation checks await Coltrane's exact-ref grading. Plan Price Basis remains first in delivery. Host capacity, dispatcher compatibility, fallback, installation, staging and live observations have separate authorizations.

## Step 4 offline approval — 2026-12-20 16:07:58 UTC

Coltrane issued **PASS** on `e487e2db3d656de94c1996c4b6d50c16e1dae46f` (`review/new-b-book-trust-fleet-guard-step4-r4`), in reply to Discord `1584239981700980830`. CI `50644097603` passed TypeScript Check, Test Suite, Build and Docker Build. Coltrane accounted for the architecture document set and passed 329 of 332 focused tests across 14 suites, with three skips.

He independently ran the nine return cases against both revisions. Four failed and five passed at `b16629568`. All nine passed at `e487e2db3`. The disconnected request sent one ticker and one book subscription. His additional held-book control required fresh demand and a matching snapshot on the new socket. With no fresh demand, the book stayed held. The three pre-reset position reads left intent and subscriptions empty, and their fresh counterparts subscribed. The prior P2 signal-proof result and P4/P5 offline passes carry forward.

Step 5 is held behind Plan Price Basis delivery under Master Plan §2, CC-B item 5. At this checkpoint, shared `904e172979325b8816bc9d42a142910bc2dd5417` still named ANALYST's A14 receipt as the Plan Price Basis wait. The delivery card `PVTI_lAHODmulEM4BfQP4zhCPS5o` now reads `CI + Deploy` and `Blocked on = External`. The Review field is unset on the card and belongs to Coltrane. The first Step 5 placement action is to fetch and verify the actual shared base once the predecessor is delivered, then obtain the required review and CI on the exact placement. Host capacity, effective dispatcher compatibility, fallback qualification, installation, staging and live observation keep their separate clearances.
