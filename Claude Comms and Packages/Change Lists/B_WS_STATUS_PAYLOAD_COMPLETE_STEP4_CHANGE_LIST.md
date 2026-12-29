# B-WS-STATUS-PAYLOAD-COMPLETE (row 2a0i, #1164, #214) — STEP 4 CHANGE LIST

**READY AT:** code `1a9976bb9` (Step 3), on `origin/migration/aws-supabase`. Pre-audit r5 `e51f0b7c7`. This list and the #297 note ride the next commit.

| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `non_architecture` (scope header) |
| ii | DOC SET | SCOPE **present** `Claude Comms and Packages/Scope Files/B_WS_STATUS_PAYLOAD_COMPLETE_SCOPE.md` · PRE_AUDIT **present** `…/B_WS_STATUS_PAYLOAD_COMPLETE_PRE_AUDIT.md` (r5) · COMPLETION_REPORT **absent** (Step 11, after the release that carries it) · BATCH_CATALOG, PHASE_HISTORY **absent** (Step 10) · SYSTEM_MANUAL, SIM **judged applicable**, owed at Step 10 (P-9: System Manual §5 table + §6 line, `PHASE9_FRONTEND_AND_UI_LAYER.md:257/:275`, SIM liveness model) · DELETED_COMPONENTS_LOG **present** (this commit) · RUNNING_ISSUES **#297 note present** (P-10) · shared/own MEMORY + Langston MEMORY at Step 10 |
| iii | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_WS_STATUS_PAYLOAD_COMPLETE_PRE_AUDIT.md` r5 at `e51f0b7c7` (PROCEED `1587252566801256592`; P-5 four items `1587253911092461569` folded) |

**Register row (KD-285):** DEPLOY_WINDOWS open row for this batch, **NO HOLD**. Still passes at this ref: the deciding quantity is the Step 7 UI read; nothing here carries evidence across a restart or a deploy.

## Files (11)
`server/services/trading-state-sync.ts` · `server/services/health-monitor.ts` · `server/services/active-engine-service.ts` · `shared/engine-active.ts` · `client/src/hooks/use-trading.tsx` · `client/src/components/monitoring/engine-telemetry.tsx` · NEW `server/tests/unit/b-ws-status-payload-complete.test.ts` · `1-system-manual/DELETED_COMPONENTS_LOG.md` · three NEW `_archive/deleted-code/*.20261228-B-WS-STATUS-PAYLOAD-COMPLETE.ts.removed` (UTC date corrected in the carry below).

## P-1 — both flags on every `trading_state_changed`
`trading-state-sync.ts` new private `readEngineFlags(source)`: both rows; a missing row raises `raiseSystemContextRowMissingAlert` (never throws) and leaves that flag **undefined**.
```ts
// S1 setEngineActive, after the awaited write
-        isEngineActivePaper: mode === 'paper' ? isActive : undefined,
-        isEngineActiveLive: mode === 'live' ? isActive : undefined,
+    const flags = await this.readEngineFlags('setEngineActive');
+        isEngineActivePaper: mode === 'paper' ? isActive : flags.isEngineActivePaper,
+        isEngineActiveLive: mode === 'live' ? isActive : flags.isEngineActiveLive,
// S2 setAssetClassActive
-        payload: { userId, mode, assetClassGate: …
+        payload: { userId, mode, ...(await this.readEngineFlags('setAssetClassActive')), assetClassGate: …
// S3 startup reconcile immediate send
-              isEngineActiveLive: false,
+              isEngineActiveLive,        // the live row's flag computed at the top of broadcastUserUpdate
```

## P-2 — 33.B deleted and the guard records on `true`
```ts
-  async broadcastUserUpdate(userId: string): Promise<void> {
+  async broadcastUserUpdate(userId: string): Promise<boolean> {
     if (!paperContext && !liveContext) { …; return false; }
     if (timeSinceLastBroadcast < BROADCAST_DEBOUNCE_MS && stateKey matches) { …; return true; } // 33.A cached pair matches
-    // Phase 33.B … if (this.lastPassiveState === passiveLearning) return; … setTimeout(…, 2000)
+    const passiveLearning = !isActive;
     … await contextBridge.broadcast(…); return true;
   } catch { …; return false; }
// guard
-            await this.broadcastUserUpdate(triggerUserId);
-            this.lastReconciliationState = currentStateFingerprint;
+            const sent = await this.broadcastUserUpdate(triggerUserId);
+            if (sent) { this.lastReconciliationState = currentStateFingerprint; … }
+            else { console.warn('… did not go out - retrying next tick'); }
```
`lastPassiveState` / `passiveStateResetTimer` fields removed.

## P-3 — client merge
`shared/engine-active.ts` new pure `mergeTradingStatus(prev, payload)`: keys the payload defines win; `undefined` keeps the cached value.
```ts
-      queryClient.setQueryData(['/api/trading/status'], payload);
+      queryClient.setQueryData(['/api/trading/status'], (prev: unknown) => mergeTradingStatus(prev, payload));
```
`useTradingStatus` unchanged (5 s poll, default replace).

## P-5 — health block on the live read (with your P5-1..P5-4)
```ts
// trading-state-sync.ts
+export async function readEngineRunning(mode, row: SystemContext | null | undefined)
+  : Promise<{ dbActive: boolean | null; engine: ActiveExecutionEngine | null }> {
+  const { getEngine } = await import('./mode-registry.js');
+  return { dbActive: row ? row.isEngineActive : null, engine: getEngine(mode) };
+}
// checkLivenessInvariants — keeps the snapshot it was handed
-        const dbActive = ctx?.isEngineActive ?? false;
-        const enginePresent = getEngine(mode) !== null;
+        const running = await readEngineRunning(mode, ctx);
+        const dbActive = running.dbActive ?? false;
+        const enginePresent = running.engine !== null;
```
`health-monitor.ts` `checkEngineHealth` rewritten: own `storage.getSystemContext(mode)` → `readEngineRunning` → `engine.getEngineStatusSnapshot()` (`isRunning`, `lastCycleAt` epoch ms). Order: missing row → `ok:false system_context_row_missing`; DB ≠ registry `isRunning` → `ok:false db_registry_disagree`; both stopped → `ok:true engine_not_running`; running → `lastTickAgeMs = now - lastCycleAt`, `ok = age < maxTickGapMs`, `details:{source:'mode-registry'}`.
- **P5-3:** `EngineHealth.lastSignalAgeMs/lastTradeAgeMs/sessionId` removed (and the panel type's `lastSignalAgeMs`).
- **P5-4(a):** `recoverIdleEngine` kept; 60 s = 40 × 1500 ms (`CURRENT_SETTINGS_REGISTRY.md:283`, DB-held; live value is new read **R-5**).
- **P5-4(b) / P-5d:** trade-pipeline-idle warning deleted with `lastTradeTs`, `engineActive` and the stamp in `handleTradeEvent` (`trade_error` branch stays).

## P-6 — S5 deleted
`active-engine-service.ts` resume path: the `clusterBus.emit('trading_state_changed', …)` block (no subscriber on the cluster bus) replaced by a three-line comment; `livePricingAdapter.setTradingMode('paper')` stays.

## P-7 — tests (14) and mutation check
`b-ws-status-payload-complete.test.ts`: (a) ×2, (b), (c) ×3 incl. a source pin that the WS path merges and the poll has no `select`/`structuralSharing`, (d), (e) ×2 incl. the guard under fake timers, (f) the mode-less 33.A residual, (g) ×4 incl. the invariant-snapshot leg and checkEngineHealth's four branches.
**Eight mutations, eight killed:** S1 back to `undefined`; S3 back to `false`; merge writes `undefined`; 33.A returns `false`; guard records unconditionally; invariant re-reads the DB; health ignores `isRunning`; missing row reported as not running.
Existing: 30 unit-test files that import these modules, 449 passed / 5 skipped. `check-tsc-baseline`: 301/301.

## Judgement calls — attack these
1. **P-5d deletes a warning** (outcome 3) rather than re-grading it. Alternative: keep it with a dedupe. I chose deletion because no threshold on "seconds since last trade" is meaningful under selection-not-frequency, and the engine's liveness already has its own check.
2. **33.A cache match returns `true`.** The cache contains the flag pair from the attempt, and the reconciliation fingerprint also covers `tradingMode`. Its mode part is display-only (`paperMode`/`liveMode` from rows). A resolved bridge call or a cache match can return `true` with zero deliveries.
3. **S4's own flags still read `|| false`** for one missing row (pre-existing; only both-missing returns `false`). Left; named as a residual.
4. **`overallOk` now includes a real engine `ok`**, so a stuck or disagreeing engine makes the heartbeat not-ok. Its only reader outside the monitor is the monitoring panel's OK/WARN card (`engine-telemetry.tsx:246-258`, `git grep` at the ref); nothing pages on it (`triggerAutoRecovery` acts on critical anomalies only).

## Dec 29 Step 4 carries, row 2a0i stays held before Step 6

Langston PROCEED `1587260519159697571` asked for these text carries. C-1 records one registry read site and two caller predicates. C-4 dates the deletion ledger and the three archive names to **Dec 28 UTC**, matching `1a9976bb9` at `23:50:38Z`. C-3 remains a Step 7 observation: `use-trading.tsx` re-merges the newest retained `trading_state_changed` message when the message list changes. Record any correct-then-reverted banner value with the message and poll order.

**Residual for the completion report and #214 / #297:** P-5d leaves no warning in this monitor for an engine that keeps starting monitoring cycles while the trade pipeline emits nothing. The liveness check observes cycle starts. The #297 note cross-references #214. The #214 entry points to row 2a0i.

**Coltrane readback (2026-12-29 13:47:57Z, request `1587466425357049937`, exact `5ffb89fd5`):** C-1 and C-4 confirmed. C-2 now says `true` means the bridge call resolved or Phase 33.A matched the cached flag pair within 250 ms. Mode is outside the key. The cache is populated before the send attempt and the bridge uses `Promise.allSettled` on client sends. Coltrane's replay reached one delivery with a working socket, `true` with zero deliveries when the socket rejected, and `true` on the same pair 1 ms after a bridge rejection without a second send attempt. The return value is the guard's disposition. Delivery counts come from the bridge. Step 6 remains held.

**Step 7 carries:** compare heartbeat latency against Langston's incumbent sample (5,041 beats, p50 26 ms, p95 44 ms, max 732 ms, warning 200 ms and critical 400 ms, NOT RE-READ here). On the release that carries 2a0i, verify p95 stays below 200 ms, count `[41F-C][RECOVERY][ENGINE]` with a positive control and retain a paper heartbeat with `details.source = 'mode-registry'` and a real `lastTickAgeMs`.
