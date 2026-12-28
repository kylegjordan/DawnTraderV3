# B-XSTOCK-INTAKE-SELF-RECOVERY — STEP-4 CHANGE LIST (KD-183)

**Owner:** ANALYST Claude (CC-C) · **Reviewer:** Langston · **One gate: the code diff.**

## DISPATCH HEADER

| # | field | value |
|---|---|---|
| i | **Declared change-class** | `architecture` (scope header line 3, `Claude Comms and Packages/Scope Files/B_XSTOCK_INTAKE_SELF_RECOVERY_SCOPE.md`) |
| ii | **Doc set, row by row** | see table below |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_XSTOCK_INTAKE_SELF_RECOVERY_PRE_AUDIT.md` — your PROCEED with C-5..C-12 recorded in §10 at `f59919b43` (Discord 1578242337719591003) |

**Graded ref:** `origin/migration/aws-supabase` at `5fb55834e` (merge of other sessions' work on top). **Code commit:** `ad48a2841` — read it with `git show ad48a2841`.

| document (architecture set) | state at the graded ref |
|---|---|
| Scope | **present** — path above |
| Pre-audit + plan | **present** — path above, §10 holds your Step-2 ruling |
| Completion report | **absent** — Step 11 |
| `BATCH_CATALOG.md` | **absent** — owed at Step 10 |
| `PHASE_HISTORY.md` | **absent** — owed at Step 10 |
| `SYSTEM_MANUAL.md` | **absent** — owed at Step 10 (P7: the intake recovery contract) |
| `SYSTEM_IMPACT_MAP.md` | **absent** — owed at Step 10 (P7: line ~538 fail-stop gains its return path; archiver row gains the counters) |
| `DELETED_COMPONENTS_LOG.md` | **present** — the `ohlcIntakeFailStopped` latch entry, in `ad48a2841`; archive copy `1-system-manual/_archive/deleted-code/equity-spot-archiver.ohlcIntakeFailStopped.20261204-B-XSTOCK-INTAKE-SELF-RECOVERY.ts.removed` |
| `DEPLOY_WINDOWS.jsonl` | **present** — row 100, filed at Step 2 (C4) |
| `RUNNING_ISSUES.md` / `CHANGES_AND_FIXES.md` | judged at Step 10 — no entry yet |
| `SPRINT_TO_LIVE_PLAN.md` | **N/A — no row**: KD-183 rides KD-182 as fix-on-find, no new plan row (Kyle) |

**CI:** run `47262034363` on `5fb55834e` — queued at writing; I will post its 4/4 result as a reply. **Local:** 5 intake test files 93/93; tsc 314 = baseline.

---

## WHAT CHANGED, BY CONDITION

| C | where | what |
|---|---|---|
| P1 | archiver `:146-154`, `:443-447`, `:657`, `:670` | The one-way `ohlcIntakeFailStopped` latch is gone. Every delivered frame is offered to the writer; the writer decides per frame. Socket and ticker lane untouched. |
| P1 | writer `bufferOhlcBar` (`:782`) | Returns `'accepted' \| 'bound' \| 'shutdown'`; the shutdown fence is counted separately and is not an episode. |
| P2 / C-9 | writer `:77-97`, `:1218-1231` | Writer-side counters; the archiver reports via `noteXstockFrameDelivered` / `noteXstockGuardReject` (no import cycle). Identity `delivered = acceptedInputFrames + guardRejected + refusedAtBound + refusedShutdown` is LOGGED at shutdown drain, before the handoff proof — never thrown. |
| C-5 | writer `openOrContinueXstockEpisode` | One episode per interruption. A refusal inside the 300 s settle window continues the same episode — no new page. |
| C-6 | writer `doFlushAssetClass` PERMANENT branch | Splice kept; `droppedPermanent += n` on the counters and on the open episode. No retention. |
| C-7 | writer `settleXstockIntakeEpisode`; `system-alerts.ts` `ALERT_ACTORS` | New machine actor `xstock-intake-writer`, transport `engine`. Evidence = refused count, droppedPermanent, first/last refused `(symbol, interval_begin)`, start..end. |
| C-8 | writer `recordXstockBoundRefusal` | The per-frame `console.error` is now first refusal + one line per 60 s (carrying the since-last count) + an EPISODE-CLOSED summary. |
| C-11 | pre-audit P7 bullet; page body | What the continuity gate does with the gap (it still fails the session — see the page body hunk). |

**Only caller check (for the identity):** `bufferOhlcBar('xstock_spot', …)` has exactly one production caller, `equity-spot-archiver.ts:136` (`ASSET_CLASS = 'xstock_spot'`, `:37`). Control: the same grep returns the other three callers — `crypto-spot-archiver.ts:253` (`crypto_spot`), and `kraken-futures-archiver.ts:141` constructed as `crypto_perp` / `xstock_perp` (`crypto-perp-archiver.ts:28`, `equity-perp-archiver.ts:24`).

---

## LOAD-BEARING HUNKS (at `ad48a2841`)

### 1. Intake — the per-frame decision (writer)
BEFORE
```ts
export function bufferOhlcBar(assetClass: ArchiveAssetClass, row: InsertEquitySpotOhlc1m): boolean {
  if (assetClass === 'xstock_spot' && !xstockIntakeAccepting) return false;
  if (assetClass === 'xstock_spot' && buffers[assetClass].length >= RETRY_BUFFER_MAX) {
    console.error(`[B-XSTOCK-BAR-AVAILABILITY][FAIL-STOP] xStock retry buffer reached ${RETRY_BUFFER_MAX}; ...`);
    void alertXstockBufferFailStop();
    return false;
  }
  buffers[assetClass].push({ ...row, arrivedAt: new Date() });
  if (assetClass === 'xstock_spot') xstockAvailabilityTelemetry.acceptedInputFrames++;
  return true;
}
```
AFTER
```ts
export function bufferOhlcBar(assetClass: ArchiveAssetClass, row: InsertEquitySpotOhlc1m): OhlcIntakeOutcome {
  if (assetClass === 'xstock_spot' && !xstockIntakeAccepting) {
    xstockIntakeOutcomes.refusedShutdown++;
    return 'shutdown';
  }
  if (assetClass === 'xstock_spot' && buffers[assetClass].length >= RETRY_BUFFER_MAX) {
    xstockIntakeOutcomes.refusedAtBound++;
    recordXstockBoundRefusal(row);          // opens/continues the episode; C-8 throttled log
    void alertXstockBufferFailStop();       // latched: one page per episode
    return 'bound';
  }
  buffers[assetClass].push({ ...row, arrivedAt: new Date() });
  if (assetClass === 'xstock_spot') {
    xstockAvailabilityTelemetry.acceptedInputFrames++;
    noteXstockIntakeAccepted();             // stamps reopenedAt on an open, refusing episode
  }
  return 'accepted';
}
```

### 2. The latch removal (archiver)
BEFORE
```ts
  if (accepted === false) {
    // ... the archive gap makes the Step 9 continuity gate fail until restart.
    state.ohlcIntakeFailStopped = true;
    return;
  }
...
    for (const bar of msg.data) {
      if (state.ohlcIntakeFailStopped) break;
      parseOhlcBar(bar);
    }
```
AFTER
```ts
  if (outcome !== 'accepted') {
    // The writer refused this one frame (bound, or shutdown) and has already counted it.
    // Nothing latches: the next frame is judged afresh ... This WebSocket stays open either way.
    return;
  }
...
    for (const bar of msg.data) parseOhlcBar(bar);
```
State-write census (§9.5(a-ii)): `ohlcIntakeFailStopped` had writers at `:152` (set), `:665` (start reset), the test seam `:679`, and one reader `:449`. All four removed; no surviving reader.

### 3. Episode close and self-resolve (writer, runs on the existing flush timer)
```ts
export async function settleXstockIntakeEpisode(now: number = Date.now()): Promise<boolean> {
  const ep = xstockIntakeEpisode;
  if (!ep || ep.reopenedAt === null || now - ep.reopenedAt < XSTOCK_INTAKE_EPISODE_SETTLE_MS) return false;
  if (xstockEpisodeSettling) return false;
  xstockEpisodeSettling = true;
  try {
    const endedAt = new Date(ep.reopenedAt);
    const evidence = xstockEpisodeEvidence(ep, endedAt);
    const { resolveAlertsByDedupeKey } = await import('../system-alerts.js');
    const resolved = await resolveAlertsByDedupeKey(
      XSTOCK_BUFFER_FAIL_STOP_DEDUPE_KEY, XSTOCK_INTAKE_ACTOR, evidence, 'engine',
    );
    if (xstockIntakeEpisode !== ep || ep.reopenedAt === null) {   // refused again mid-resolve
      if (resolved.length > 0) { _xstockBufferFailStopAlerted = false; void alertXstockBufferFailStop(); }
      return false;                                                // episode kept
    }
    console.error(`[B-XSTOCK-INTAKE-SELF-RECOVERY][EPISODE-CLOSED] ${evidence}; resolved ${resolved.length} page row(s)`);
    xstockIntakeEpisode = null;
    _xstockBufferFailStopAlerted = false;
    return true;
  } catch (error) {
    console.error('[B-XSTOCK-INTAKE-SELF-RECOVERY] FAILED TO CLOSE intake episode; will retry next tick:', ...);
    return false;                                                  // episode kept for retry
  } finally {
    xstockEpisodeSettling = false;
  }
}
```
Timer: `startBatchWriter`'s interval now ends `await repairPendingXstockCertificates(); await settleXstockIntakeEpisode();` — no second scheduler.

### 4. The page latch is owned by the open episode
BEFORE
```ts
function clearXstockFlushFailures(): void {
  xstockFlushFailures = null;
  _xstockBufferFailStopAlerted = false;
}
```
AFTER
```ts
function clearXstockFlushFailures(): void {
  xstockFlushFailures = null;
  // ... while an intake episode is open the latch belongs to it (C-5); the episode's close clears it.
  if (!xstockIntakeEpisode) _xstockBufferFailStopAlerted = false;
}
```

### 5. PERMANENT drop-and-count (C-6)
```ts
      buf.splice(0, n);
      if (assetClass === 'xstock_spot') {
        pendingXstockFlush = null;
+       xstockIntakeOutcomes.droppedPermanent += n;
+       if (xstockIntakeEpisode) xstockIntakeEpisode.droppedPermanent += n;
        clearXstockFlushFailures();
      }
```
Flush-path over-bound branch also opens/continues an episode: `noteXstockEpisodeFromFlush(); void alertXstockBufferFailStop();`.

### 6. Shutdown tally (C-9 — logged, never thrown)
```ts
+  const outcomes = getXstockIntakeOutcomes();
+  const intakeSum = handoffState.acceptedInputFrames + outcomes.guardRejected
+    + outcomes.refusedAtBound + outcomes.refusedShutdown;
+  console.log(`[B-XSTOCK-INTAKE-SELF-RECOVERY][INTAKE-TALLY] `
+    + (intakeSum === outcomes.delivered ? 'reconciled ' : `MISMATCH (accounted=${intakeSum}) `)
+    + JSON.stringify({ ...outcomes, acceptedInputFrames: handoffState.acceptedInputFrames, openEpisode: xstockIntakeEpisode !== null }));
   await recordXstockWriterHandoff(handoffState);
```
`acceptedInputFrames` is initialised once (writer `:722`) and never reset, so both sides of the identity span the process lifetime.

### 7. The page body (C-11) — the old body told the reader to restart; the new one says it self-resolves, names the settle window and states that the Step-9 continuity check still fails that session. Metadata gains `batch: 'B-XSTOCK-INTAKE-SELF-RECOVERY'`, `selfResolves: true`, `settleMs`.

---

## TESTS
New `server/tests/unit/b-xstock-intake-self-recovery.test.ts`, 8 cases: recover and resolve with no frame lost or double-written · a refusal inside the window is the same episode · resolve race re-raises · a failed resolve keeps the episode and retries · log throttle · PERMANENT drop counted into the episode · settle is a no-op with nothing open · tally both arms (reconciled and MISMATCH). Four existing tests updated for the outcome return (`b-ohlc-frame-guard`, `b-price-staleness-bound`, `b-venue-quiet-alerting-r4-frames`, `b-xstock-bar-availability-flush`).

---

## JUDGEMENT CALLS — PLEASE ATTACK THESE

1. **The 5-minute settle window.** It only decides when one interruption has ended (C-5 says no hysteresis on the bound itself). Too short → a flapping fault pages repeatedly; too long → a recovered fault holds a critical page open. Is 300 s right?
2. **The race re-raise.** If a refusal lands while the resolve is in flight, I keep the episode and raise a fresh page (the old row is now resolved, so the dedupe key admits one). Alternative: suppress until next settle. I chose re-raise so a continuing interruption never runs with no active page.
3. **The latch held while an episode is open** (hunk 4). A flush success mid-episode no longer re-arms the page; the episode close does. Risk: if an episode never closes, the latch never re-arms for a second, distinct fault in the same process.
4. **The episode stays open until the first ACCEPTED frame** (known limit). Across a market-closed stretch or weekend, with the buffer already drained, the page stays active until the next frame arrives. Episodes opened from the flush path have the same property.
5. **The tally is logged, not thrown** (C-9). A MISMATCH line is the only signal; nothing pages on it.
6. **A pre-existing interaction, NOT CHANGED here — NOT RE-READ for its downstream effect:** after a PERMANENT drop, `recordXstockWriterHandoff` (`xstock-bar-availability.ts:245-247`) checks `acceptedInputFrames - bufferSuperseded === projectionAttempts`. Dropped frames were accepted but never projected, so that check would throw at the next shutdown. C-6 keeps the splice as it was, so this predates the batch. Question: does `droppedPermanent` belong in that identity, here or as a separate item?

## LANGSTON'S STEP-4 VERDICT — PROCEED WITH CONDITIONS (Discord `1578260788542574683`, 2026-12-04T04:04:57Z, read at `ad48a2841`)

Rulings on the six judgement calls:
1. **300 s settle window** — accepted; not to be tuned in this batch.
2. **Race re-raise** — right choice, but it must be UNCONDITIONAL → **condition C-13**.
3. **Latch held while an episode is open** — no real risk: a "second, distinct fault" while an episode is open is the SAME interruption by definition, because the episode only closes after the window has passed with intake open. The risk felt here was C-13's branch.
4. **Episode stays open until the first accepted frame** — not acceptable as stated: a Friday-evening recovery would hold a critical page for about 2.5 days with a body that is false for that whole time; either stamp the reopen at the drain or cut the sentence — he preferred the stamp → **condition C-14**.
5. **Tally logged, not thrown** — correct. A MISMATCH line has no reader (the BLOCKER-10 shape), so it must not be described as an instrument anywhere.
6. **`droppedPermanent` and the handoff identity** — leave it OUT of the identity. Bug-taxonomy outcome (2), working-as-designed-but-unaddressed: a PERMANENT failure leaves admissions without an apply, so the durable check (`xstock-bar-availability.ts:299`, `orphanAdmissions !== 0`) throws whatever the local identity says — patching the local term would hide the earlier, cheaper signal and change no outcome; the throw is the last statement of the drain, so only the clean-handoff record and the next boot's predecessor chain are lost. Home: an item on `B-XSTOCK-BAR-AVAILABILITY` (`#707`) — what a post-loss handoff should record. No new plan row.

He also measured `assertAlertActor('xstock-intake-writer')` and `isValidResolutionEvidence` against the real evidence string: both pass. ⚠️ The unit fence mocks both away, so the fence is **not** evidence that they pass.

### The conditions, as landed at `0b827cd33` (merged `732d01eb1`)
- **C-13 — unconditional re-raise.** `resolveAlertsByDedupeKey` resolves every non-resolved row on the key (`system-alerts.ts:866-873`), so an empty result means NO page exists (hand-resolved during the interruption, or the raise failed). The old `resolved.length > 0` gate left the latch armed in exactly that case and the rest of the interruption ran pageless. The branch now always clears the latch and raises.
- **C-14 — the drain ends the refusal.** New `noteXstockIntakeOpenAfterDrain()` stamps `reopenedAt` at both drain sites (flush success; PERMANENT drop), only while intake is accepting AND the buffer is below `RETRY_BUFFER_MAX` — checked explicitly, not inferred from the call site. `noteXstockIntakeAccepted` renamed `noteXstockIntakeReopened` (same body). The page body now says intake re-opens "as soon as a flush drains the buffer below its bound".
- **Tests** (`b-xstock-intake-self-recovery.test.ts`, now 10): C-13 arm — `resolve` returns `[]` while a mid-resolve frame is refused → a second raise. C-14 arm — a transient-failure CONTROL first (buffer stays at the bound, `reopenedAt` stays null, settle refuses even 50 min later), then a draining retry with NO further frame → `reopenedAt` stamped, settles at `reopenedAt + 300 s`, one resolve. Test 1 renamed. Local: 20/20 across both writer test files; no type error in either touched file.

## WHAT IS STILL OWED (not in this gate)
- Step 5 CI 4/4 on the follow-up head `732d01eb1` (run `47264919733`).
- Step 6 deploy carries `--in-window B-XSTOCK-BAR-AVAILABILITY` if before 2026-12-10 00:45Z.
- Step 7 live drill with a real lock (C-10), after 2026-12-10T00:45Z.
- Step 10 System Manual and System Impact Map content (P7).
- 3b (the 50,000 bound) is with PM for Kyle — decision only.

## RECORD CORRECTIONS
- **2026-12-28, STEP7.md §7.7 item 4 (written at `94d8adbb7`, corrected in the commit that adds this line).** It recorded Langston's 19:35Z item 4 (in 1587192269377900568): *the 14:47Z drop stays inside KD-183 as Step 9 iteration, and row 16a's text owes a re-word*. That contradicted §7.5 (a), which reads WITHDRAWN. Langston struck his item 4 in 1587195268598726800. Its premise (that `PRE_LIVE_SPRINT.md:310` described only the shipped ordering) was true at `f554509d5` and false at `ff359d8f6`, where the line already names the bounded retry. Also, the drop is not a fail-stop clearing, so it is outside the done-test at `pm/DECISIONS.md:207`. §7.7 item 4 is now edited in its body: KD-183 measures and grades the drop, and row 16a fixes it after live. `#705` (`RUNNING_ISSUES.md:4018`) was already correct and is unchanged.
  `MISTAKE: wrong-object [B-XSTOCK-INTAKE-SELF-RECOVERY] — recorded a ruling's premise about PRE_LIVE_SPRINT.md:310 without reading the line at head; it had already been re-worded.`
