# B-XSTOCK-ATR-RECORD (KD-165, sprint row 196a) — Step 4 change list

**Owner:** ANALYST Claude (CC-C) · **Code commit:** `a850263212a79d72ec5d59a34dc4a61ba3a48d37` · **Test top-up:** the commit that carries this file · **Review at:** `origin/migration/aws-supabase` at the sha named in the dispatch.

## Dispatch header (workflow-04, three fields)

| # | field | value |
|---|---|---|
| i | **Declared change-class** | `architecture` (scope header line 3) |
| ii | **Doc set, row by row** | see table below |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_XSTOCK_ATR_RECORD_PRE_AUDIT.md` r2 — PROCEED 1578364047584268289 (C-1..C-4 folded, B-1 row filed) |

| document (architecture class) | state now |
|---|---|
| batch `SCOPE` | **present** — `Scope Files/B_XSTOCK_ATR_RECORD_SCOPE.md` |
| batch `PRE_AUDIT` | **present** — `Scope Files/B_XSTOCK_ATR_RECORD_PRE_AUDIT.md` r2 |
| `COMPLETION_REPORT` | **absent** — Step 11 |
| `BATCH_CATALOG.md` | **absent** — owed Step 10 |
| `PHASE_HISTORY.md` | **absent** — owed Step 10 |
| `SYSTEM_MANUAL.md` | **absent** — owed Step 10 (pre-audit §10 lines named; plus your riders: snapshot items are jsonb keys, only `atr_at_exit` is a column) |
| `SYSTEM_IMPACT_MAP.md` | **absent** — owed Step 10 (pre-audit §10; rider: §5 hop 8 "five internal readers") |
| `CHANGES_AND_FIXES.md` | judged — owed Step 10 (record defect: stored 0 for absent ATR; xStock opens stamping undefined) |
| `RUNNING_ISSUES.md` | judged — owed Step 10 (#972 close with CC-B's explicit ACK; B-1 row filed at Step 2) |
| `POST_AUDIT_ROADMAP.md` | judged N/A — no roadmap item moves |
| `DELETED_COMPONENTS_LOG.md` | judged N/A — the removed `?? 0` is a literal default, not a component |
| `ADJUSTMENT_FRAMEWORK.md` | judged at Step 10 — candidate: the 5-minute consumer filter on `atrAtExitAsOf` (C-1) |
| `PHASE_19_PLAN.md` | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` row 196a | **required** at Step 10 |
| shared `MEMORY.md` / `MEMORY_CC_C.md` / Langston `MEMORY.md` | **required** at Step 10 |
| session task list | **required** ledger row at Step 10 |

## What changed (P1–P7 against pre-audit §9)

| plan | file | change |
|---|---|---|
| P1 | `server/services/signal-orchestrator.ts` | `atr: marketContext?.atr ?? sizingContext.atr` — the same resolution as the reorg-B2 target gate and the reject stamp |
| P2 | `server/services/active-execution-engine.ts` | `...atrAtOpenStamp(signal.metadata.atr)` replaces `atr_at_open: … ?? 0` — key only for a positive finite ATR |
| P3 | `server/services/market-context-engine.ts` | new read-only `getLastContextAtr(symbol, assetClass)` — ignores `expiresAt`, no write, no eviction; C-4 comment correction |
| P4 | `server/services/active-execution-engine.ts` (exit archive) | `atrAtExit` + snapshot `atrAtOpen`, `atrAtExitSource`, `atrAtExitAsOf`, `atrAtExitStaleValue` from ONE helper call |
| P5 | `server/services/vts-runner.ts` (`archiveVtsExit`) | same helper; carried class resolved once (`exitAssetClass`) and used for both the archive row and the MCE read; `atrAtOpen` left as the raw carried value |
| P6 | `vts-runner.ts:1154`, `:4032`, `:4841` | **unchanged** — `?? 0` for the TEC input stays (governed floor for a genuinely absent ATR) |
| P7 | RTB contract, floor code, KD-36 settings, `sizingContext` | **unchanged** |
| new | `server/services/atr-record.ts` | `ATR_AT_EXIT_MAX_AGE_MS` (30 min), `atrAtOpenStamp`, `buildAtrAtExitRecord` — the only place the bound is applied |

### The helper (new file, whole decision)
```ts
export function buildAtrAtExitRecord(lookup: { atr: number; asOf: number } | null, atrAtOpen: unknown, nowMs: number): AtrAtExitRecord {
  const open = positiveFinite(atrAtOpen);
  const atr = lookup ? positiveFinite(lookup.atr) : null;
  const asOf = lookup && Number.isFinite(lookup.asOf) ? lookup.asOf : null;
  if (atr === null || asOf === null) {
    return { atrAtExit: null, snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_no_context', atrAtExitAsOf: asOf, atrAtExitStaleValue: null } };
  }
  if (nowMs - asOf <= ATR_AT_EXIT_MAX_AGE_MS) {
    return { atrAtExit: atr, snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_context', atrAtExitAsOf: asOf, atrAtExitStaleValue: null } };
  }
  return { atrAtExit: null, snapshot: { atrAtOpen: open, atrAtExitSource: 'mce_context_stale', atrAtExitAsOf: asOf, atrAtExitStaleValue: atr } };
}
export function atrAtOpenStamp(atr: unknown): { atr_at_open?: number } {
  const v = positiveFinite(atr);
  return v === null ? {} : { atr_at_open: v };
}
```

### Code diff at the ref (`git diff f4d5eeb01 a85026321 -- <four service files>`)
```diff
diff --git a/server/services/active-execution-engine.ts b/server/services/active-execution-engine.ts
index 0eb9e34e3..b78865635 100644
--- a/server/services/active-execution-engine.ts
+++ b/server/services/active-execution-engine.ts
@@ -291,6 +291,8 @@ import { classifyOpenOutcome, type PromotionVerdict } from './promotion-outcome-
 import { assignCohortHash as assignCohortHashForPersistence } from './per-underlying-cap';
 // B67.2.1: read regime confidence + macro modifier + phase from MCE at trade-open
 import { getMarketContextEngine } from './market-context-engine';
+// B-XSTOCK-ATR-RECORD (KD-165): the one helper that turns an ATR into the open stamp and the exit record.
+import { atrAtOpenStamp, buildAtrAtExitRecord } from './atr-record';
 import { aj16Diagnostic } from './aj16-rtb-diagnostic';
 import { aj17DiagnosticRunner } from './aj17-diagnostic-runner';
 import { aj19bDiagnostic } from './aj19b-lifecycle-diagnostic';
@@ -5360,6 +5362,13 @@ export class ActiveExecutionEngine {
         if (assetClass === null) {
           console.warn(`[B70][ARCH] paper exit-decision archive skipped — unclassifiable ${position.symbol} (no valid asset class)`);
         } else {
+        // B-XSTOCK-ATR-RECORD P4 (KD-165): the ATR at exit and its as-of come from ONE MCE read, built
+        // by the one helper so the value can never be written without its as-of (Langston C-2).
+        const _atrExit = buildAtrAtExitRecord(
+          getMarketContextEngine().getLastContextAtr(position.symbol, assetClass),
+          (position.metadata as Record<string, unknown> | null)?.atr_at_open,
+          Date.now(),
+        );
         archiveExitDecision({
           mode: tradingModeToRunMode(this.mode), // ITEM-4 step 2 (D1): this engine's OWN mode
           tradeId: positionId,
@@ -5374,6 +5383,7 @@ export class ActiveExecutionEngine {
           pnlPct: netPnlPercent,
           rMultiple,
           durationMin: holdDurationMs / 60000,
+          atrAtExit: _atrExit.atrAtExit ?? undefined, // archiver maps undefined → SQL NULL (:123), never 0
           stateSnapshot: {
             mode: this.mode,
             quantity,
@@ -5386,6 +5396,8 @@ export class ActiveExecutionEngine {
             netPnl,
             priceSource,
             sourcePool: (position as any).sourcePool,
+            // P4: atrAtOpen, atrAtExitSource, atrAtExitAsOf, atrAtExitStaleValue — jsonb keys, not columns.
+            ..._atrExit.snapshot,
           },
         });
         } // P19-B4a (C4): end assetClass-present guard
@@ -7774,7 +7786,11 @@ export class ActiveExecutionEngine {
           expectancyEV: expectancyResult.ev, // Directive 11.8B: Net expectancy
           // B65.2 (2026-04-23): volatility snapshot at open, consumed by the
           // trailing-exit engine at every subsequent exit-check cycle.
-          atr_at_open: (signal as any)?.metadata?.atr ?? 0,
+          // B-XSTOCK-ATR-RECORD P2 (KD-165): write the key ONLY when the signal carried a positive
+          // finite ATR. The old `?? 0` stored a literal 0 that every reader (exit check :4254, the
+          // TEC's floor test, storage's carried-key list) already treats as "no ATR" — but a stored 0
+          // reads as a MEASURED zero in any study, which is the record defect this batch removes.
+          ...atrAtOpenStamp((signal as any)?.metadata?.atr),
           // reorg-B3.1 (#378): read the at-queue DI carried on the promoted signal (reorg-B3) so the
           // trailing-exit engine sees the REAL routing-time DI, not the constant 50 that the dead
           // metadata.DI read always produced. Falls back to the legacy metadata.DI then 50 for any
diff --git a/server/services/market-context-engine.ts b/server/services/market-context-engine.ts
index 25f189191..329317614 100644
--- a/server/services/market-context-engine.ts
+++ b/server/services/market-context-engine.ts
@@ -1048,12 +1048,35 @@ export class MarketContextEngine {
     return entry.context;
   }
 
+  /**
+   * B-XSTOCK-ATR-RECORD P3 (KD-165): READ-ONLY last computed ATR for a symbol, WITH its as-of.
+   *
+   * Unlike `getCachedContext`, this IGNORES `expiresAt` on purpose: the 60s TTL governs whether a
+   * context may DRIVE a decision, but the exit archive records what the ATR last WAS and when. xStock
+   * recompute gaps run p50 ~209 s (pre-audit §7.3), so a TTL-gated read would miss most exits. Nothing
+   * is evicted before stop (the five internal readers only filter on `expiresAt`; none delete), so an
+   * expired entry is still the last value computed. The caller judges freshness from `asOf` — see
+   * `buildAtrAtExitRecord` in `atr-record.ts`, which is the ONLY place that bound is applied.
+   *
+   * No cache write, no TTL check, no side-effect. Returns null when no entry exists or when the entry
+   * carries no ATR number (a test seed, for instance).
+   */
+  getLastContextAtr(symbol: string, assetClass: AssetClass): { atr: number; asOf: number } | null {
+    const entry = this.cache.get(assetSymbolKey(assetClass, symbol));
+    const ctx = entry?.context;
+    const atr = ctx?.indicators?.atr;
+    const asOf = ctx?.timestamp;
+    if (typeof atr !== 'number' || typeof asOf !== 'number') return null;
+    return { atr, asOf };
+  }
+
   /**
    * B-REGIME-REFRESH-PIPE (2026-07-21) — PURE regime-inputs compute for the RTB REFRESH path.
    *
    * ═══ WHY THIS EXISTS ═══
-   * The MCE computes regime context ONLY for FX5 survivors + xStock survivors; the scanner
-   * DELIBERATELY excludes queued/traded pairs (market-scanner.ts:773), so a queued pair cycles
+   * The MCE computes regime context ONLY for FX5 survivors + xStock survivors; the CRYPTO scanner
+   * DELIBERATELY excludes queued/traded pairs (market-scanner.ts:773 — crypto only; the xStock
+   * survivor path has no such exclusion, B-XSTOCK-ATR-RECORD C-4), so a queued crypto pair cycles
    * out of the survivor set and its 60s context cache goes cold. The 30s RTB refresh then misses
    * `getCachedContext` and rejects (B-REGIME-INPUTS-LIVE, 6d22a9b63 — live: 54/55 rejecting).
    * The refresh needs FRESH regime for exactly those pairs, which the survivor-only pipe won't
diff --git a/server/services/signal-orchestrator.ts b/server/services/signal-orchestrator.ts
index 2c9a58387..34db846dd 100644
--- a/server/services/signal-orchestrator.ts
+++ b/server/services/signal-orchestrator.ts
@@ -1718,11 +1718,16 @@ export class SignalOrchestrator {
         // so it held the last quant symbol's atr). That is fixed at :~1949 (`sizingContext.atr =
         // context.indicators?.atr` per pattern-symbol), so the value is now per-symbol-correct for
         // every consumer. Fed to atr_at_open → Open Trades display, RTB ranking, replay, VTS-parity.
-        // Exit-neutral (B8.5k T1/T2; trailing off). Gated by the ≥2-distinct-atr-per-cycle fence
-        // test (p19-b8-5l). No fail-loud here, and this value CAN be undefined: the reorg-B2 target gate above
-        // (B-ENTRY-GATE P8) reads `marketContext?.atr ?? sizingContext.atr`, so a present marketContext.atr with an
-        // absent sizingContext.atr passes the gate and still stamps undefined here (Langston inc-B Step-4 C-2).
-        atr: sizingContext.atr,
+        // Gated by the ≥2-distinct-atr-per-cycle fence test (p19-b8-5l). No fail-loud here: this value
+        // CAN still be undefined when neither source holds an ATR (the engine then stores no key — P2).
+        // B-XSTOCK-ATR-RECORD P1 (KD-165): resolve exactly as the reorg-B2 target gate above and the
+        // reject stamp at :~1445 do — `marketContext?.atr ?? sizingContext.atr`. active-dispatch builds
+        // no sizingContext.atr, so xStock opens stamped undefined while the gate had passed on
+        // marketContext.atr (Langston inc-B Step-4 C-2). With an ATR present the TEC leaves its floor
+        // branch for its state machine; under KD-36 (break-even/trailing/moonbag off) that exits at the
+        // same stop and target prices and reasons — the stated differences are in the batch pre-audit §6
+        // (B_XSTOCK_ATR_RECORD_PRE_AUDIT.md), which replaces the B8.5k T1/T2 exit-neutral claim here.
+        atr: marketContext?.atr ?? sizingContext.atr,
         // P19-B8.10 (OBJ-4): genesis capture of the display-context fields the VTS
         // records at open (regime / global regime / pair+global friction / pair+
         // global DBS / pattern name / entry-liquidity). KEEP-AS-DATA transit — read
diff --git a/server/services/vts-runner.ts b/server/services/vts-runner.ts
index 9f27a3541..4970afcd9 100644
--- a/server/services/vts-runner.ts
+++ b/server/services/vts-runner.ts
@@ -164,6 +164,8 @@ import { SCORE_WEIGHTS } from '../config/score-weights.config.js';
 import { calculatePairRegime, getRegimeWeight, calculateRegimeScore, getNormalizedRegimeWithDetails } from '../core/metrics/market-regime.js';
 // Phase 13: Market Context Engine for centralized indicator + regime computation
 import { getMarketContextEngine } from './market-context-engine.js';
+// B-XSTOCK-ATR-RECORD (KD-165): the one helper that builds the exit ATR record.
+import { buildAtrAtExitRecord } from './atr-record.js';
 // Phase 14 HF6: StrategyEngine for strategy-specific detect functions
 import { StrategyEngine, type StrategySignal, stampMaxHoldingMs } from './strategy-engine.js';
 import type { PatternInput, GateDisposition } from '../strategies/strategy-helpers.js';
@@ -3370,14 +3372,19 @@ async function archiveVtsExit(
       exitPrice !== null && Number.isFinite(exitPrice) && trade.entryPrice && trade.stopLoss && trade.entryPrice !== trade.stopLoss
         ? (exitPrice - trade.entryPrice) / Math.abs(trade.entryPrice - trade.stopLoss)
         : undefined;
+    // ⛔ `3n.q3` P9 (`#1075`): the CARRIED class — the ticker re-derivation labelled every collision-ticker xStock close
+    // (MET, DASH, CVX, …) `crypto_spot`. The ticker resolver is only the fallback for a missing or invalid stamp.
+    // Resolved ONCE here so the archive row and the P5 MCE read below use the same class.
+    const exitAssetClass = asValidAssetClass(trade.assetClass) ?? vtsResolveClassOrLoggedDefault(trade.symbol);
+    // B-XSTOCK-ATR-RECORD P5 (KD-165): same helper as the engine (P4) — value and as-of from ONE MCE read (C-2).
+    const atrExit = buildAtrAtExitRecord(getMarketContextEngine().getLastContextAtr(trade.symbol, exitAssetClass), trade.atrAtOpen, now);
     archiveExitDecision({
       mode: 'vts', // ITEM-4 step 2 (D1): carried entry-stamp
       tradeId: trade.id,
       symbol: trade.symbol,
       exchange: 'kraken',
-      // ⛔ `3n.q3` P9 (`#1075`): the CARRIED class — the ticker re-derivation labelled every collision-ticker xStock close
-      // (MET, DASH, CVX, …) `crypto_spot`. The ticker resolver is only the fallback for a missing or invalid stamp.
-      assetClass: asValidAssetClass(trade.assetClass) ?? vtsResolveClassOrLoggedDefault(trade.symbol),
+      // ⛔ `3n.q3` P9 (`#1075`): the CARRIED class (resolved above as `exitAssetClass`).
+      assetClass: exitAssetClass,
       source: 'vts-runner',
       strategy: trade.strategy,
       exitReason: mappedReason,
@@ -3386,6 +3393,7 @@ async function archiveVtsExit(
       pnlPct: pnlPercent !== null ? Number(pnlPercent) : undefined,
       rMultiple,
       durationMin,
+      atrAtExit: atrExit.atrAtExit ?? undefined, // archiver maps undefined → SQL NULL (:123), never 0
       regimeAtEntry: trade.regime,
       dbsAtEntry: trade.pairDirectionalBiasScore,
       // B70.2 (2026-05-05) — full closed-trade context per Kyle directive.
@@ -3442,6 +3450,11 @@ async function archiveVtsExit(
         pairIdHash: trade.pairIdHash,
         // ATR at open (B73.1)
         atrAtOpen: trade.atrAtOpen,
+        // B-XSTOCK-ATR-RECORD P5: source, as-of and stale value — jsonb keys, not columns. `atrAtOpen` above is
+        // kept as the runner always wrote it (raw carried value); the helper's normalized copy is not spread here.
+        atrAtExitSource: atrExit.snapshot.atrAtExitSource,
+        atrAtExitAsOf: atrExit.snapshot.atrAtExitAsOf,
+        atrAtExitStaleValue: atrExit.snapshot.atrAtExitStaleValue,
         // ── B-TRADE-RECORD-RETENTION leg 2 (2026-07-30) — entry-mode preservation ──
         // These four live ONLY as typed columns on vts_open_trades (split out of the
         // `context` residue by splitTradeForPersist), and that table's closed rows are
```

## Tests (35 pass; tsc baseline gate 314 = 314)

- `server/tests/unit/b-xstock-atr-record.test.ts` (21): T1 (source fence on P1), T2 (stamp cases + engine uses helper, literal 0 gone), T4 (VTS shadow `?? 0` and `useTrailing: true` kept; VTS open ATR source untouched), T5 (getter: fresh, **expired still returned** with control that `getCachedContext` refuses it, missing/other class/no ATR ⇒ null, no write/evict), T6 (three sources; C-3 stale value; `atrAtOpen` never 0; **C-2 fence with a mutant that drops the as-of and must fail**; P5 driven through the real `closeVtsTradeUnpriced`, including the carried-class read; the real archiver maps undefined to SQL NULL; P4 single-getter source fence).
- `server/tests/unit/b-xstock-atr-record-tec.test.ts` (14): T3 drives the **real** `evaluateTECExit` + trailing controller (DB mocked to the KD-36 seed) in `paper` and `vts`: atr 0 (floor) vs atr 2 (state machine) give identical ticks on in-band, stop-cross, target-cross and +1R-and-back paths; no deferral; no break-even/trail/moonbag reason; **(d) state written by the machine, never by the floor**; **T4 crypto paper control** (atr 2) gives the same ticks as the xStock machine on all four paths; **(e)** `[ATR_FLOOR]` fires once on atr 0 and never on atr 2; **(a)** 10% gap through the stop: floor exits at 95 at once; machine either exits stop_hit at 95 or defers on that tick.
- Related suites green: b65-tec-parity 32, p19-b6-5b-tec-atr-floor 4, b-vts-no-decision-valve 19, b79-0n-mce-cache-isolation + mce-required-assetclass 8.

## Deviations from the plan's test wording — stated, for you to rule on

1. **T1 is a source-text fence, not an orchestrator run.** Driving `SignalOrchestrator` end to end needs the full pipeline mocked; the fence asserts the exact resolution line and the absence of the bare `sizingContext.atr`. Post-deploy objective 1 (`dt-sql` on rows opened after deploy) is the behavioural proof.
2. **T3 (a) accepts either outcome on the gap tick** — exit at the same stop and price, or an explicit defer. Pre-audit §6 (a) lists the defer as the expected difference; the test forbids any third outcome (a different reason or price).
3. **T4 controls are a crypto paper replay plus source fences on the VTS-own path**, not a VTS-own xStock replay — VTS-own already carries ATR (2,549/2,549 positive per pre-audit) and its code is untouched.

## Judgement calls to attack

1. **`getLastContextAtr` ignores `expiresAt`.** Safe only if nothing evicts an expired entry before exit. Pre-audit §5 hop 8 says the five internal readers filter on `expiresAt` and none delete. Re-read `market-context-engine.ts` for any `cache.delete` / `cache.clear` / size cap at the ref.
2. **P5 resolves the class once** and uses it for both the archive row and the MCE read. Behaviour of the archive `assetClass` is identical to before (same expression, hoisted).
3. **VTS snapshot keeps raw `atrAtOpen`; the engine snapshot gets the helper's normalized copy** (positive finite or null). The engine had no `atrAtOpen` key before, so nothing reads it yet; the VTS key keeps its prior meaning (3,211/3,211 present today) so no consumer sees a change.
4. **`atrAtExit: … ?? undefined`** — the archiver maps undefined to SQL NULL (`exit-decision-archiver.ts:123`); T6 asserts it through the real archiver.
5. **P1 flips the TEC branch for xStock paper and shadow.** T3 is the evidence that under KD-36 the exits are the same; the stated differences are (a) the gap defer, (d) state written, (e) no `ATR_FLOOR` line.

## Step 6 re-cut onto `27e33d6c9` (Coltrane hold on `cdddc437e`) — Langston PROCEED 1578580524161826927

- **Candidate:** `864127d7c896435dedc9c39d2f502f2481b81605` = `27e33d6c9` + one commit, same 9 paths, +690/−13. Branch `migration/b-xstock-atr-record-recut`; CI run 47458310826. Review file: `/home/langston/inbox/B-XSTOCK-ATR-RECORD/KD165_RECUT_STEP4.md`.
- **Equivalence (Langston re-derived at the ref):** against the true reviewed parent `3ccc16b367 → 74dce4102` (my stated `f4d5eeb01` was not `a85026321`'s parent; the 9 files are identical at both, so the result stands). 8 of 9 diff-sets equal; AEE equal after leading-whitespace strip; every hunk re-diffed with 4 lines of context lands on the same anchor in both bases. The 9th is the TEC test adaptation below.
- **TEC test adaptation — RE-CUT ONLY, never to ride back onto the branch.** At `27e33d6c9` the TEC result has no `priceLevelChecksDeferred` (0 matches in `server/`; 11 at `74dce4102`). The re-cut copy wraps the detector's `isDiscontinuityActive` pass-through and reads `deferred = lastDiscontinuity.active && !shouldExit` when the field is absent. Langston: at this base that reconstructs the field exactly (single consult at `tec-evaluator.ts:401`; the other disjunct, the xStock market-closed freeze, is unreachable from this fixture's Wednesday in-session clock).
  ⚠️ **Coverage loss, stated:** `&& !shouldExit` makes `deferred: false` true by construction on every exit tick, so six cells (`:211 :212 :226 :234 :242 :245`) cannot fail and the two `.some(t => t.deferred)` sweeps are partly vacuous. **Green on those six cells is not evidence.** The leg still holds because the same `toMatchObject` pins `exitReason: 'stop_hit'` and `exitPrice: STOP`, which require the price-level check to have run; the four `deferred: true` cells still bite. The branch keeps its own unadapted copy (the placement merge is tree-unchanged).
- **Riders:** (1) tree-unchanged merge onto the review branch BEFORE the deploy (`dt-deploy` refuses a sha not on the branch); (2) Test Suite `success` first; (3) `--in-window` names every open window from a `census` run at the deploy instant; (4) this is the last deploy/restart until the objective-4 fill read (≥30 min) and no build change before the objective-5 count.

### Step 6 DONE — deployed 2026-12-05T03:20:57Z (CC-C)

- **Order held:** OLD deployed `27e33d6c9c9f1c5ed567911b62b1c840979c6f07` at 03:19:30Z (restart 727) and posted ENGINE RESUMED (Discord 1578611781239185541). Serving `dist/BUILD_SHA` read back as `27e33d6c9…` before this deploy.
- **Riders:** (1) placement merge `15ac0d59c` on the branch; (2) CI 47458310826 4/4; (3) `obs-windows.py census` over `DEPLOY_WINDOWS.jsonl` at `origin/migration/aws-supabase` (`f74512040`) at 03:19:59Z returned 8 open windows, all named in `--in-window`; (4) this is the last deploy/restart I make before both Step-7 reads.
- **Record:** `sha=864127d7c896435dedc9c39d2f502f2481b81605` · `restart_time=728` · `deployed_at=2026-12-05T03:20:57Z` · `deployed_by_claimed=cc-c` · `migrate` no pending (904 ms) · `check_failure_window_s=21` · `register_sha=f7451204000581347496b1f211a41eea2cd2c320` · `dt-deploy: OK — … live, engine resumed, identity asserted.`
- **Step-7 anchors:** objective 4 fill read not before **03:50:57Z** with `restart_time` still 728; objective 5 counts over `[03:20:57Z, read]` on this build. Rollback = `dt-deploy 27e33d6c9c9f1c5ed567911b62b1c840979c6f07`.

### Alert `6f777312-a39c-4c78-a53b-cf8cbffc19a3` (OMC/USD stale-fill block) — resolved after this deploy, as told to PM (Discord 1578602796620583055)

OMC priced through to the Friday close: last tick 2026-12-05T02:00:25Z, so the stale-price episode that raised it on 2026-11-24 is over. Resolving re-arms the shared dedupe key so a new episode can fire. The structural fix stays in #441 B-XSTOCK-SESSION-FRESHNESS (row 3b.f-c); this resolution is not that fix.
