# Direction-leg reading packet 2 of 4

For each entry, read the excerpt, the construct facts, the clause and the fork's conditions, and give ONE verdict with one line of reason naming the excerpt line(s) you used:
- **IMPLIES**: the fork conditions plus the clause's stated condition give the required outcome.
- **CONTRADICTS**: they give the opposite outcome.
- **DOES-NOT-DECIDE**: the code shown is enough to judge, and neither the clause nor the fork conditions settle the head.
- **OTHER-CONSTRUCT**: the stated condition is about a construct other than the one cited.
- **INSUFFICIENT-EXCERPT**: the excerpt does not show enough code to judge (say what is missing).
Wording is not an error if the fork's conditions settle the branch: such an entry is IMPLIES (say what the wording gets wrong in your reason).
Judge from this packet only. Do not open the repository or any other file: the excerpt is the code to judge.

## P2-01

- cut: `server/services/signal-orchestrator.ts:838` · read: line 883 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'reject'`
- exit in that arm: `return null; at :858`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F2: not reached: signal-orchestrator.ts:838, the reject arm returns at :858
- fork conditions (card C3.3#2): PATH F2 [published-grid class, service unready] · SHAPE-EXITS E1 (F2) [pairs service unready · always for a published class]

```
833           } };
834           // ⛔ AND NO POST-ROUND RE-CHECK ON THIS PATH. `fail()` echoes the inputs back verbatim, so
835           // `_r.entryPrice/_r.stopPrice` are the ORIGINAL unrounded floats — running the stop-distance
836           // floor on them and booking `grid_stop_distance_after_rounding` would name a rounding that
837           // never happened, and would attribute an upstream geometry refusal to the venue grid.
838 >       } else if (_decision.action === 'reject') {
839           // ⛔⛔ BLOCKER-12 — AN UNLOADED VENUE MAP IS AN INFRASTRUCTURE ALARM, NOT 300 SIGNAL
840           // REJECTIONS. `autoMap` is filled only by `initialize()` at boot, whose catch logs and
841           // continues, and NOTHING re-invokes it — so one failed boot fetch refuses every crypto
842           // signal until the next restart. Before this, that arrived as a pile of
843           // `grid_grid_unknown` pre-SQE rejects: a trading outage wearing signal-quality clothes.
844           // ⇒ It is still a REFUSAL (rule 10 — an invented tick emits an unplaceable order), but it
845           // announces itself as what it is, once per process rather than once per signal.
846           if (_decision.reason === 'venue_pairs_service_unready') {
847             void alertVenuePairsServiceUnready(sizingContext.assetClass);
848           }
849           _gridReject(_decision.reason);
850           // ⛔ REJECT, NEVER RE-ROUND. Rounding to nearest is deterministic, so "round again" could
851           // only mean rounding the OTHER way, and choosing the direction that lets a trade through
852           // is shopping for a pass. The rounded geometry IS the geometry.
853           console.warn(
      …
856             `entry=${rawSignal.entryPrice} stop=${rawSignal.stopPrice} target=${rawSignal.targetPrice}`,
857           );
858           return null;
859         } else {
860           // P2 — THE POST-ROUND RE-CHECK (Kyle's, and it is a CORRECTNESS requirement rather than a
```

## P2-02

- cut: `server/services/active-execution-engine.ts:1219` · read: line 1239 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!suff.sufficient`
- exit in that arm: `return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages }; at :1219`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F6: not reached: active-execution-engine.ts:1219, insufficient depth returns first
- fork conditions (card C7.9#1): PATH F6 [verdict absent, depth insufficient] · SHAPE-EXITS E7 (F6) [verdict undefined · depth insufficient]

```
1214       if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1215       // Unreachable: `assessWarmth` returns `no_book` for a null snapshot, so this arm is the type guard only, and a null
1216       // snapshot is a missing book by definition.
1217       if (!snapshot) return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1218       const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);
1219 >     if (!suff.sufficient) return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages };
1220       // ── B-XSTOCK-FEED-SANITY P9 (`#992`) — THE ENTRY SEAM READS BOTH SIDES, ON KYLE'S RULING. ────────
1221       // KYLE, 2026-09-03: ONE entry standard applied identically at every hour — *"hold the same standards
1222       // and protections … if those are not met, then we just don't enter trades in those hours for xStocks
1223       // … that's fine"* — and explicitly NOT a clock (he refused a flat off-hours blackout: a deep,
1224       // well-quoted off-hours book that clears the SQE and the RTB is one he wants traded). So there is NO
1225       // session term here and there must never be one: the test is the BOOK, at any hour.
1226       // WHY BOTH SIDES: the two checks above read the ASK only — the side we buy from — so a HOLLOW book
1227       // (bid collapsed, ask intact) passed entry, and B-XSTOCK-FEED-SANITY's OBJ-7(ii) below would then
1228       // have let a hollow-closed symbol re-queue straight into the book that just closed it (`#992`,
1229       // Langston's Step-2 coupling blocker: these two ship together or neither).
1230       // ⛔ xSTOCK ONLY, and deliberately: the book-state predicate is an xStock instrument (scope §17.1
1231       // constraint 3 — crypto depth is the venue's own published ladder). Crypto's entry behaviour is
1232       // BYTE-FOR-BYTE unchanged by this batch; widening it would be an unreviewed change to a class this
1233       // batch never audited.
1234       // ⛔ NEITHER ARM BELOW CALLS `recordDepthGateBlock` — THE OPEN-PATH CALLER IS THE SOLE WRITER (`executeSimulatedTrade`'s `[DEPTH_GATE_BLOCK]` branch — corrected B-PRICE-FEED-COVERAGE inc 0: this read `:3724`, which is unrelated entry-fill-look pruning; `recordDepthGateBlock` has three callers, depth gate / liveness / consumption, all in `executeSimulatedTrade`), as it
```

## P2-03

- cut: `server/core/calculations/expectancy.ts:585` · read: line 586 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: expectancy.ts:585, levelGeometry is valid, so the throw is not taken
- fork conditions (card C7.2#1): PATH F3 [prices present, at least 3] · SHAPE-EXITS E3 (F3) [DI undefined · prices at least 3; VolNoise undefined · prices at least 3]

```
580         score: 0, pWin: 0, pLoss: 0, meanCorrelation: 0, netRewardToRisk: 0, pWinFloored: false,
581         rejectionReason: `no asset-class stamp for ${symbol} — cannot price friction`,
582       };
583     }
584     const costMetrics = getCachedCostMetrics(symbol, _evAssetClass);
585 >   if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') {
586       throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.levelGeometry)}`);
587     }
588     // Row `8c` (P4): spread is geometry OR friction, never both.
589     const frictionPct = tradeMeta.levelGeometry === 'sided'
590       ? composeSidedFriction(costMetrics.fee, costMetrics.slippage)
591       : computeTotalRoundTripCost(costMetrics.fee, costMetrics.slippage, costMetrics.spread);
592     const friction = frictionPct * tradeMeta.entryPrice;
593     
594     // B72: Inject pWin parameters from module_constants so the kernel stays
595     // pure-math while values become DB-tunable. Modules: 'expectancy_kernel'
596     // (pwin_floor, pwin_ceiling) + 'directional_integrity' (di_pwin_factor).
597     // P19-B7.1 (OBJ-4): the pWin floor THIS call supplies to the kernel — captured so we can detect a
598     // floored pWin by comparing the kernel's output against it (see pWinFloored below).
599     const _minPWin = getCachedNumberRequired('expectancy_kernel', 'pwin_floor', _GLOBAL_KEY);
600     const kernelResult = computeNetExpectancyKernel({
```

## P2-04

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:238` · read: line 239 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(input.strategyKey in STRATEGY_DISPLAY_NAMES)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: active-dispatch.ts:238, the strategy is known
- fork conditions (card X3.4#1): PATH F3 [confidence null; money read throws an untyped error] · SHAPE-EXITS E3 (F3) [confidence null · money read throws an untyped error]

```
233       if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) {
234         throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);
235       }
236   
237       // ── Q2 strategy: validate canonical SSOT membership PRE-alias, then alias to the union name. ──
238 >     if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) {
239         throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);
240       }
241       const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;
242   
243       const rawSignal: StrategySignal = {
244         symbol: input.symbol,
245         strategy: mappedStrategy as StrategySignal['strategy'],
246         entryPrice: input.entryPrice,
247         stopPrice: input.stopPrice,
248         targetPrice: input.targetPrice,
249         confidence: input.predictiveConfidence, // 0–1, matches the crypto build input
250         metadata: {
251           assetClass: 'xstock_spot',
252           sourcePool: input.sourcePool,
253           signalType: input.signalType,
```

## P2-05

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:298` · read: line 301 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err: any)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F5: not reached: active-dispatch.ts:298, the dispatch completes without a throw, so the catch is not entered
- fork conditions (card X3.4#1): PATH F5 [confidence null; dispatch runs] · SHAPE-EXITS E5 (F5) [confidence null · dispatch runs]

```
166   /**
167    * Route an xStock signal onto the active paper pipeline IF active trading is authoritatively
168    * ON. Fire-and-forget safe: never throws into the caller; failures are counted + loud-logged.
169    */
170   export async function dispatchXstockActiveSignal(input: XstockActiveDispatchInput): Promise<void> {
171     try {
172       // ── Q3 dormancy-by-authority: the flag B7b flips (NOT manager presence). ──────────────
173       const paperCtx = await storage.getSystemContext('paper');
174       if (!paperCtx?.isEngineActive) {
      …
295   
296       await orch.dispatchExternalSignal(rawSignal, mappedStrategy as StrategyType, sizingContext, marketContext);
297       _dispatched++;
298 >   } catch (err: any) {
299       // Observable, never silent (B3b discipline) — and never thrown into the eval-cycle loop.
300       _dispatchErrors++;
301       console.error(`[P19-B4a][C2][DISPATCH_ERR][CRITICAL] ${input.symbol}/${input.strategyKey}: ${err?.message ?? err}`);
302     }
303   }
304   
```

## P2-06

- cut: `server/asset_classes/xstock_spot/eval-cycle.ts:895` · read: line 1234 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_xPolicyDecision.admitted`
- exit in that arm: `continue; at :930`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F10: not reached: eval-cycle.ts:895, the fill-policy refusal leaves the lane first
- fork conditions (card X2.5#1): PATH F10 [fill policy refuses] · SHAPE-EXITS E10 (F10) [DI nullish · fill policy refuses; IMF not run · fill policy refuses]

```
890             console.warn(`[B79.0m.b2][EVAL_KERNEL_FAIL] ${symbol}/${strategyKey} lane=${lane.sourcePool}: ${kernelErr instanceof Error ? kernelErr.message : kernelErr}`);
891             continue;
892           }
893           const _xEntryFillPolicy = resolveFillPolicy(ASSET_CLASS, 'entry');
894           const _xPolicyDecision = applyMakerTakerFillPolicy(_xMtDecision, _xEntryFillPolicy, VTS_NET_EV_FLOOR);
895 >         if (!_xPolicyDecision.admitted) {
896             counters.signalsRejectedBySQE++;
897             if (lane.kind === 'pattern') counters.patternSignalsRejected++;
898             else counters.quantSignalsRejected++;
899             counters.byStrategy[strategyKey].rejected++;
900             counters.nullReasonAggregate['fill_policy_rejected'] =
901               (counters.nullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
902             if (lane.kind === 'pattern') {
903               counters.patternNullReasonAggregate['fill_policy_rejected'] =
904                 (counters.patternNullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
905             } else {
906               counters.quantNullReasonAggregate['fill_policy_rejected'] =
907                 (counters.quantNullReasonAggregate['fill_policy_rejected'] ?? 0) + 1;
908             }
909             try {
910               archiveSignalEval({
      …
928               counters.signalsArchived++;
929             } catch { counters.archiveFailures++; }
930             continue;
931           }
932           console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategyKey}: chose ${_xPolicyDecision.chosenMode} policy=${_xEntryFillPolicy} (taker=${_xMtDecision.takerNetEV.toFixed(6)}, maker-adj=${_xMtDecision.makerNetEVAdjusted.toFixed(6)})`);
```

## P2-07

- cut: `server/services/active-execution-engine.ts:8292` · read: line 8294 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!_consumption.fresh)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8292, the consumption snapshot is fresh
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8287       // process-monotonic elapsed duration and reuses the exact threshold resolved by
8288       // `_evaluateOpenDepthGate`; there is no config reread and no awaited work between
8289       // this decision and `openOrder`.
8290       const _consumptionArm = _b72ChosenMode === 'maker' ? 'maker_to_taker' : 'direct_taker';
8291       const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);
8292 >     if (!(!_consumption.fresh)) {
8293         recordDepthGateBlock(_openClass, _consumption.reason);
8294         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reason);
8295         console.warn(
8296           `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` +
8297           `arm=${_consumptionArm} gateAgeMs=${_gate.snapshot.ageMs} elapsedMs=${_consumption.elapsedMs ?? 'invalid'} ` +
8298           `ageMs=${_consumption.ageMs ?? 'invalid'} limitMs=${_gate.warmthMaxAgeMs} reason=${_consumption.kind}`,
8299         );
8300         return {
8301           opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.kind,
8302           // B-STALE-BOOK-DEPTH-REFUSAL P-7: the gate's ages on both classes; crypto now attaches too.
8303           ...(_openClass === 'xstock_spot' ? { audit: readXstockFeedReadings(signal.symbol, false, Date.now(), depthGateAges(_gate)) }
8304             : _openClass === 'crypto_spot' ? { audit: readCryptoFeedReadings(signal.symbol, depthGateAges(_gate)) } : {}),
8305         };
8306       }
8307       _entryBookConsumptionAgeMs = _consumption.ageMs;
```

## P2-08

- cut: `server/services/active-execution-engine.ts:4744` · read: line 4745 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_evalResidual !== 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F16: not reached: active-execution-engine.ts:4744, the outage position adds nothing to the partition residual, so the branch is not taken on its account
- fork conditions (card C9.8#1): PATH F16 [row absent; outage cycle] · SHAPE-EXITS E16 (F16) [per-class row absent · outage cycle]

```
4739       // `invoked === refused + noMark + noHit + hit` is exact BY EVALUATOR SCOPE. If it ever stops,
4740       // an arm has been added, moved, or lost — and the failure mode of a broken partition is that
4741       // **every arm still looks plausible** while the total silently stops meaning anything.
4742       // ★ A PARTITION IN A COMMENT IS A CLAIM; A PARTITION IN CODE IS A FENCE. This is the fence.
4743       const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHit - this._exitEvalNoMark;
4744 >     if (_evalResidual !== 0) {
4745         console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} `
4746           + `refused=${this._noTriggerRefusals} noHit=${this._exitEvalNoHit} hit=${this._exitEvalHit} noMark=${this._exitEvalNoMark} — the`
4747           + ` evaluator-scoped partition no longer closes. An arm has been added, moved or lost; until it`
4748           + ` is fixed, a ZERO in any arm is NOT evidence of absence and #661 leg 3 is NOT discharged.`);
4749       }
4750       // `3n.q7` increment 1 — the frame-line fence. Equal BY CONSTRUCTION today (the emit sits next to `invoked++`), so a
4751       // mismatch means the two lines have drifted apart in the code. It is a DRIFT DETECTOR, never proof of coverage.
4752       if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) {
4753         console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByClass.xstock.invoked}`
4754           + ` — the frame line and the xStock invocation count have drifted apart; the frame population is no longer the evaluated one.`);
4755       }
4756       const _xz = this._xsSizeCounts;
4757       // Printed on every cycle that evaluated an xStock position (its own denominator, `xsInvoked`), so a zero is a
4758       // measured zero on a cycle that looked — and a cycle with no xStock positions prints nothing (no log volume).
4759       // `console.warn` ⇒ error.log (~14-day retention), so the overnight leg of the Step-7 window survives to Step 8.
```

## P2-09

- cut: `server/services/active-execution-engine.ts:7652` · read: line 7653 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `aj19Diagnostic.isDryRunNoGuardrails()`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: active-execution-engine.ts:7652, the dry-run flag is off on this cell
- fork conditions (card C6.7#1): PATH F2 [guardrail refuses] · SHAPE-EXITS E2 (F2) [estimatedValue nullish · guardrail refuses; quantity nullish · guardrail refuses; quantity not positive · guardrail refuses]

```
7647         quantity: signal.quantity,
7648         mode: this.mode
7649       });
7650   
7651       // [AJ19] DryRunNoGuardrails mode: Skip guardrails and trade creation, just log
7652 >     if (aj19Diagnostic.isDryRunNoGuardrails()) {
7653         aj19Diagnostic.logWouldBeTrade({
7654           symbol: signal.symbol,
7655           strategy: signal.strategy,
7656           entryPrice: signal.entryPrice,
7657           stopPrice: signal.stopPrice,
7658           targetPrice: signal.targetPrice,
7659           confidence: signal.confidence,
7660           estimatedValue: signal.estimatedValue,
7661           quantity: signal.quantity,
7662           // B-BALANCE-SESSION-PAIRING (pre-audit P3, Langston C-3): Number(null) is 0, which would render a refusal as a $0
7663           // portfolio; an unavailable money-held figure stays absent here.
7664           portfolioValue: settings.portfolioValue == null ? undefined : Number(settings.portfolioValue),
7665           mode: this.mode,
7666           reason: 'Signal passed filters and strategies - would open trade in normal mode'
7667         });
```

## P2-10

- cut: `server/services/signal-orchestrator.ts:838` · read: line 853 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'reject'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: server/services/signal-orchestrator.ts:838, the grid decision passes under this cell so the reject arm (`} else if (_decision.action === 'reject') {`) is not entered
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
833           } };
834           // ⛔ AND NO POST-ROUND RE-CHECK ON THIS PATH. `fail()` echoes the inputs back verbatim, so
835           // `_r.entryPrice/_r.stopPrice` are the ORIGINAL unrounded floats — running the stop-distance
836           // floor on them and booking `grid_stop_distance_after_rounding` would name a rounding that
837           // never happened, and would attribute an upstream geometry refusal to the venue grid.
838 >       } else if (_decision.action === 'reject') {
839           // ⛔⛔ BLOCKER-12 — AN UNLOADED VENUE MAP IS AN INFRASTRUCTURE ALARM, NOT 300 SIGNAL
840           // REJECTIONS. `autoMap` is filled only by `initialize()` at boot, whose catch logs and
841           // continues, and NOTHING re-invokes it — so one failed boot fetch refuses every crypto
842           // signal until the next restart. Before this, that arrived as a pile of
843           // `grid_grid_unknown` pre-SQE rejects: a trading outage wearing signal-quality clothes.
844           // ⇒ It is still a REFUSAL (rule 10 — an invented tick emits an unplaceable order), but it
845           // announces itself as what it is, once per process rather than once per signal.
846           if (_decision.reason === 'venue_pairs_service_unready') {
847             void alertVenuePairsServiceUnready(sizingContext.assetClass);
848           }
849           _gridReject(_decision.reason);
850           // ⛔ REJECT, NEVER RE-ROUND. Rounding to nearest is deterministic, so "round again" could
851           // only mean rounding the OTHER way, and choosing the direction that lets a trade through
852           // is shopping for a pass. The rounded geometry IS the geometry.
853           console.warn(
```

## P2-11

- cut: `server/services/signal-orchestrator.ts:838` · read: line 883 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'reject'`
- exit in that arm: `return null; at :858`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: signal-orchestrator.ts:838, the reject arm returns at :858
- fork conditions (card C3.3#2): PATH F3 [published-grid class, tick unpublished] · SHAPE-EXITS E1 (F3) [pair entry absent · service ready; tickSize nullish · service ready; tick not positive finite · service ready]

```
833           } };
834           // ⛔ AND NO POST-ROUND RE-CHECK ON THIS PATH. `fail()` echoes the inputs back verbatim, so
835           // `_r.entryPrice/_r.stopPrice` are the ORIGINAL unrounded floats — running the stop-distance
836           // floor on them and booking `grid_stop_distance_after_rounding` would name a rounding that
837           // never happened, and would attribute an upstream geometry refusal to the venue grid.
838 >       } else if (_decision.action === 'reject') {
839           // ⛔⛔ BLOCKER-12 — AN UNLOADED VENUE MAP IS AN INFRASTRUCTURE ALARM, NOT 300 SIGNAL
840           // REJECTIONS. `autoMap` is filled only by `initialize()` at boot, whose catch logs and
841           // continues, and NOTHING re-invokes it — so one failed boot fetch refuses every crypto
842           // signal until the next restart. Before this, that arrived as a pile of
843           // `grid_grid_unknown` pre-SQE rejects: a trading outage wearing signal-quality clothes.
844           // ⇒ It is still a REFUSAL (rule 10 — an invented tick emits an unplaceable order), but it
845           // announces itself as what it is, once per process rather than once per signal.
846           if (_decision.reason === 'venue_pairs_service_unready') {
847             void alertVenuePairsServiceUnready(sizingContext.assetClass);
848           }
849           _gridReject(_decision.reason);
850           // ⛔ REJECT, NEVER RE-ROUND. Rounding to nearest is deterministic, so "round again" could
851           // only mean rounding the OTHER way, and choosing the direction that lets a trade through
852           // is shopping for a pass. The rounded geometry IS the geometry.
853           console.warn(
      …
856             `entry=${rawSignal.entryPrice} stop=${rawSignal.stopPrice} target=${rawSignal.targetPrice}`,
857           );
858           return null;
859         } else {
860           // P2 — THE POST-ROUND RE-CHECK (Kyle's, and it is a CORRECTNESS requirement rather than a
```

## P2-12

- cut: `server/services/active-execution-engine.ts:8353` · read: line 8354 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(quantity > 0)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8353, the filled quantity is above 0
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8348       // split-brain). The EV/risk pre-checks ran earlier on the requested size, correctly.
8349       if (_openFill.status === 'partial') {
8350         console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill.fillQty} remaining=${_openFill.remainingQty} — sizing position to filled qty`);
8351       }
8352       quantity = _openFill.fillQty;
8353 >     if (!(quantity > 0)) {
8354         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_ZERO] ${signal.symbol} filledQty=0 — skipping`);
8355         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', 'filled quantity = 0');
8356         return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };
8357       }
8358       actualEntryPrice = _openFill.fillPrice;
8359       if (this.mode === 'paper' && _openClass === 'xstock_spot') {
8360         paperXstockEntryFill = { method: 'taker', filledAtMs: Date.now() };
8361       }
8362       entryFee = _openFill.feeQuote;
8363       totalSlippage = _openFill.slippageQuote;
8364       // B-ENTRY-DISTANCE-GUARD (sprint row 59 increment 1). The fill is a pure book walk (`openOrder` writes nothing), so
8365       // judging it here, before any write, leaves nothing behind. A fourth sibling of the three FILL_REJECTED returns above.
8366       // OBJ-2 SHADOW first, on EVERY taker open, so the refused ones are in the same population as the admitted ones.
8367       const _shadow = entryFillShadow({ fill: actualEntryPrice, intended: signal.entryPrice, stop: signal.stopPrice, target: signal.targetPrice, floor: _entryFloor });
8368       // B-ENTRY-GATE (#1224) increment A, P1 + P1b (Kyle KD-10). The WORSE-side window: a taker fill more than
```

## P2-13

- cut: `server/asset_classes/xstock_spot/eval-cycle.ts:783` · read: line 786 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: eval-cycle.ts:783, invalid_atr takes the drop branch
- fork conditions (card X2.9#1): PATH F1 [valid geometry and rr at or above the minimum] · SHAPE-EXITS E1 (F1) [atr not above zero · geometry valid and rr at or above the minimum]

```
778           });
779           // ★ #371 normalizer-side ATR capture (xStock VTS lane).
780           try { recordNormalizerAtr(strategyKey, ASSET_CLASS, mceContext.indicators.atr); } catch { /* never blocks */ }
781           let vtsGateVerdict: 'passed' | 'rr_below_min' | 'unreachable' = 'passed';
782           if (!_b3x.ok) {
783 >           if (_b3x.reason === 'rr_below_min' || _b3x.reason === 'unreachable') {
784               // QUALITY/EV gate → TAG-AND-SIMULATE on the VTS learning path (native target retained; positive-narrow
785               // on the two quality reasons so `vtsGateVerdict` assigns type-safely — TargetNormalizeResult is flat).
786               vtsGateVerdict = _b3x.reason;
787               console.log(`[reorg-B3.3x][VTS][TAG_NO_DROP] ${symbol}/${strategyKey} would-gate=${_b3x.reason} rr=${_b3x.rr.toFixed(2)} — simulating anyway for learning data (active path still suppresses).`);
788             } else {
789               // DATA-VALIDITY (invalid_atr, invalid_geometry) → DROP; simulating garbage isn't learning signal.
790               if (_b3x.reason === 'invalid_atr') {
791                 console.error(`[reorg-B2][TARGET_GATE][VTS][INVALID_ATR] ${symbol}/${strategyKey} — ATR unavailable (mceContext.indicators.atr missing). Wiring bug — investigate.`);
792               }
793               counters.signalsRejectedBySQE++;
794               if (lane.kind === 'pattern') counters.patternSignalsRejected++;
795               else counters.quantSignalsRejected++;
796               counters.byStrategy[strategyKey].rejected++;
797               const _b3xNull = _b3x.reason === 'invalid_atr' ? 'target_invalid_atr' : 'target_invalid_geometry';
798               counters.nullReasonAggregate[_b3xNull] = (counters.nullReasonAggregate[_b3xNull] ?? 0) + 1;
```

## P2-14

- cut: `server/services/active-position-sizing.ts:197` · read: line 198 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(entryPrice) || entryPrice <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: active-position-sizing.ts:197, entryPrice is valid so the branch is not taken
- fork conditions (card C3.5#1): PATH F3 [stopPrice absent] · SHAPE-EXITS E3 (F3) [stopPrice not positive finite · portfolioValue and entryPrice valid]

```
192     if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) {
193       console.log(`[B6][SIZING] Invalid portfolioValue (${portfolioValue}) for ${symbol} - returning 0`);
194       return invalidResult;
195     }
196     
197 >   if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
198       console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);
199       return invalidResult;
200     }
201     
202     if (!Number.isFinite(stopPrice) || stopPrice <= 0) {
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208     if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
```

## P2-15

- cut: `server/services/signal-orchestrator.ts:808` · read: line 809 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'passthrough'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:808, a crypto grid failure is never passthrough (venue-grid-resolver.ts:207)
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
803         // The round before that had extracted the predicate and fenced it — which fenced the
804         // FUNCTION and left the CALL unguarded: the same gap, moved one line.
805         // ⇒ `decideGridAction` is pure, it is the ONE home of published-vs-derived, and a test can
806         // CALL it. What is left here is dispatch, with no judgement of its own to get wrong.
807         const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);
808 >       if (_decision.action === 'passthrough') {
809           console.warn(
810             `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/${strategyId} — no DERIVED grid for this ` +
811             `symbol (coverage gap in our own archive, not a venue fact). Proceeding UNROUNDED rather than ` +
812             `refusing a valid signal. This is a data-coverage problem: see the xstock-grid-refresher.`,
813           );
814           // ⛔ A PASSTHROUGH IS NOT A REJECT (Langston BLOCKER-6). `preSqeRejects` holds the sites
815           // that DROP a built signal before the SQE, "so they are a true subset of signalsGenerated".
816           // This one is not dropped — it continues and is counted again at the SQE.
817           if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason);
818           else _gridUncountable(`passthrough_${_decision.reason}`);
819           // ⛔⛔ STAMP WHAT THIS SIGNAL SAW AT BIRTH — DO NOT PLAN TO RE-DERIVE IT LATER.
820           // Langston's two catches, and one stamp closes both:
821           //  • The cold-start boundary was only in STDOUT, which rotates ~2-daily against a 7-day
822           //    window — so at close time a missing boundary line would read as "no cold-start
823           //    window" rather than "unreadable". Silence with no reach.
```

## P2-16

- cut: `server/core/rtb/ready_to_buy_service.ts:2397` · read: line 2418 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(p.entry) || !Number.isFinite(p.stop)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2397`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: ready_to_buy_service.ts:2397, a non-finite entry or stop returns first
- fork conditions (card C5.8#2): PATH F3 [entry or stop not finite] · SHAPE-EXITS E3 (F3) [entry not finite · always; stop not finite · always; target nullish · entry or stop not finite; target not finite · entry or stop not finite; class falsy · entry or stop not finite]

```
2392       sourcePool?: string;
2393       assetClass?: AssetClass;
2394       /** Row `8c` P4 (S5): REQUIRED — a sided triple is ranked on sided costs, the same number the open gate uses. */
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397 >     if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
```

## P2-17

- cut: `server/core/rtb/ready_to_buy_service.ts:2397` · read: line 2421 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(p.entry) || !Number.isFinite(p.stop)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2397`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: ready_to_buy_service.ts:2397, the entry or stop test returns first
- fork conditions (card C5.8#2): PATH F3 [entry or stop not finite] · SHAPE-EXITS E3 (F3) [entry not finite · always; stop not finite · always; target nullish · entry or stop not finite; target not finite · entry or stop not finite; class falsy · entry or stop not finite]

```
2392       sourcePool?: string;
2393       assetClass?: AssetClass;
2394       /** Row `8c` P4 (S5): REQUIRED — a sided triple is ranked on sided costs, the same number the open gate uses. */
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397 >     if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
```

## P2-18

- cut: `server/services/active-execution-engine.ts:8333` · read: line 8334 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(_openFill.status === 'rejected'))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8333, the fill is not rejected
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8328         const _why = `fee unpriced: ${feeErr.message}`;
8329         console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping trade: ${feeErr.message}`);
8330         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);
8331         return { opened: false, stage: 'FEE_UNPRICED', reason: _why };
8332       }
8333 >     if (!(!(_openFill.status === 'rejected'))) {
8334         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} — skipping trade`);
8335         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFill.reason ?? 'no fillable book'}`);
8336         return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable book'}` };
8337       }
8338       if (_openFill.status !== 'filled' && _openFill.status !== 'partial') {
8339         // `delayed` is a live-only outcome paper never produces; any other status → skip.
8340         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} — skipping trade`);
8341         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${_openFill.status}`);
8342         return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };
8343       }
8344       // P19-B4b.1 (Langston hold #1): SIZE DOWN to the ACTUAL filled qty. Reassigning
8345       // `quantity` here is the SINGLE point that makes every downstream consumer — trade +
8346       // open-position record writes, portfolio heat, risk-concentration weights, broadcasts,
8347       // SLAL — use the filled qty, never the requested qty (the partial-open exposure
8348       // split-brain). The EV/risk pre-checks ran earlier on the requested size, correctly.
```

## P2-19

- cut: `server/core/rtb/ready_to_buy_service.ts:2400` · read: line 2403 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `p.target == null || !Number.isFinite(p.target)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2400`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F2: not reached: ready_to_buy_service.ts:2400, the target test returns first
- fork conditions (card C5.8#1): PATH F2 [entry and stop finite, target null or not finite] · SHAPE-EXITS E2 (F2) [target nullish · entry and stop finite; target not finite · entry and stop finite; class falsy · entry and stop finite and target invalid]

```
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397       if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400 >     if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
```

## P2-20

- cut: `server/services/active-execution-engine.ts:1214` · read: line 1218 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!warmth.warm`
- exit in that arm: `return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages }; at :1214`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F5: not reached: active-execution-engine.ts:1214, cold or stale asks return first
- fork conditions (card C7.9#1): PATH F5 [verdict absent, asks cold or stale] · SHAPE-EXITS E5 (F5) [verdict undefined · asks cold or stale]

```
1209         _tickAgeMs = _tickAge.tickAgeMs;
1210       }
1211       // P-5: the age warmth judges below (the merged one for xStock), carried out on every later refusal and on the pass.
1212       const _ages: OpenGateAges = { bookAgeMs: snapshot ? snapshot.ageMs : null, bookRowAgeMs: _rowAgeMs, bookTickAgeMs: _tickAgeMs };
1213       const warmth = assessWarmth(snapshot, 'asks', config);
1214 >     if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1215       // Unreachable: `assessWarmth` returns `no_book` for a null snapshot, so this arm is the type guard only, and a null
1216       // snapshot is a missing book by definition.
1217       if (!snapshot) return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1218       const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);
1219       if (!suff.sufficient) return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages };
1220       // ── B-XSTOCK-FEED-SANITY P9 (`#992`) — THE ENTRY SEAM READS BOTH SIDES, ON KYLE'S RULING. ────────
1221       // KYLE, 2026-09-03: ONE entry standard applied identically at every hour — *"hold the same standards
1222       // and protections … if those are not met, then we just don't enter trades in those hours for xStocks
1223       // … that's fine"* — and explicitly NOT a clock (he refused a flat off-hours blackout: a deep,
1224       // well-quoted off-hours book that clears the SQE and the RTB is one he wants traded). So there is NO
1225       // session term here and there must never be one: the test is the BOOK, at any hour.
1226       // WHY BOTH SIDES: the two checks above read the ASK only — the side we buy from — so a HOLLOW book
1227       // (bid collapsed, ask intact) passed entry, and B-XSTOCK-FEED-SANITY's OBJ-7(ii) below would then
1228       // have let a hollow-closed symbol re-queue straight into the book that just closed it (`#992`,
1229       // Langston's Step-2 coupling blocker: these two ship together or neither).
```

## P2-21

- cut: `server/core/filters/signal_quality_evaluator.ts:206` · read: line 226 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F4: not reached: server/core/filters/signal_quality_evaluator.ts:206, the catch is not entered: getSQEModuleDefaults at :205 returns
- fork conditions (card C4.5#2): PATH F4 [screener row present with a null or empty field] · SHAPE-EXITS E1 (F4) [screener field empty · row present]

```
199     // B72 precedence chain: screener_filters → module_constants → static mirror.
200     // Layer 2 (module_constants) is the new B72-introduced authority: when
201     // screener_filters has no row OR has a missing field, the seeded
202     // 'sqe_config' module rows are used as the DB fallback default.
203     let mcDefaults: { minFinalScore: number; minRegimeWeight: number };
204     try {
205       mcDefaults = getSQEModuleDefaults();
206 >   } catch (err) {
207       // module_constants not warm or row missing — fall back to static mirror.
208       // This is the only place in SQE where the static const is consulted at runtime.
209       //
210       // B79.0n.SCORING (2026-05-26 OBJ-4): observable counter. The 48h verify-gate
211       // before B79.0n.SCORING.b wildcard retirement REQUIRES this counter to stay
212       // at zero across at least one weekend transition + one full UTC-day cycle.
213       // Any non-zero count is a signal that the per-class resolver chain has a
214       // gap (cache-key bug, asset-class string mismatch, dropped param) — investigate
215       // before retiring the wildcard safety net.
216       _b79nScoringStaticMirrorFallbackCount++;
217       _b79nScoringStaticMirrorLastFireMs = Date.now();
218       if (_b79nScoringStaticMirrorFallbackCount % SQE_STATIC_MIRROR_LOG_EVERY === 1) {
219         console.warn(
220           `[B79.0n.SCORING][SQE_STATIC_MIRROR_FALLBACK] count=${_b79nScoringStaticMirrorFallbackCount} ` +
221           `mode=${mode} assetClass=${assetClass} — module_constants cache cold or row missing. ` +
```

## P2-22

- cut: `server/core/rtb/ready_to_buy_service.ts:2397` · read: line 2400 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(p.entry) || !Number.isFinite(p.stop)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2397`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: ready_to_buy_service.ts:2397, the entry or stop test returns first
- fork conditions (card C5.8#1): PATH F1 [entry or stop not finite] · SHAPE-EXITS E1 (F1) [entry not finite · always; stop not finite · always; target nullish · entry or stop not finite; target not finite · entry or stop not finite; class falsy · entry or stop not finite]

```
2392       sourcePool?: string;
2393       assetClass?: AssetClass;
2394       /** Row `8c` P4 (S5): REQUIRED — a sided triple is ranked on sided costs, the same number the open gate uses. */
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397 >     if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
```

## P2-23

- cut: `server/services/rtb-retirement-ask.ts:60` · read: line 63 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `tick.observed === false`
- exit in that arm: `return { ok: false, reason: 'xstock_cold_mark' }; at :60`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F2: not reached: rtb-retirement-ask.ts:60, the cold mark returns first
- fork conditions (card X4.2#1): PATH F2 [tick present but replay-only, ask missing] · SHAPE-EXITS E2 (F2) [replay only tick · raw frame present]

```
55       }
56   
57       if (cls === 'xstock_spot') {
58         const tick = getLatestEquityTick(signal.symbol);
59         if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };
60 >       if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };
61         const sides = xstockTransactableSides(tick.raw);
62         if (sides === null) return { ok: false, reason: 'xstock_not_two_sided' };
63         if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };
64         const ageMs = nowMs - tick.tsMs;
65         // σ is a pure-memory read; a miss lands the ceiling on its FLOOR — the exit's own fail-closed direction.
66         const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());
67         const ceiling = computeStalenessCeiling(
68           {
69             currentPrice: tick.price,
70             stopPrice: Number.isFinite(signal.stopPrice) ? signal.stopPrice : null,
71             sigmaRatePerSec: sigma?.sigmaRatePerSec ?? null,
72             sigmaAgeMs: sigma?.ageMs ?? null,
73           },
74           readXstockMarkStalenessConfig(),
75         );
```

## P2-24

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:238` · read: line 239 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(input.strategyKey in STRATEGY_DISPLAY_NAMES)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: active-dispatch.ts:238, the strategy is known
- fork conditions (card X3.4#1): PATH F4 [confidence null; money held unavailable] · SHAPE-EXITS E4 (F4) [confidence null · money held unavailable]

```
233       if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) {
234         throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);
235       }
236   
237       // ── Q2 strategy: validate canonical SSOT membership PRE-alias, then alias to the union name. ──
238 >     if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) {
239         throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);
240       }
241       const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;
242   
243       const rawSignal: StrategySignal = {
244         symbol: input.symbol,
245         strategy: mappedStrategy as StrategySignal['strategy'],
246         entryPrice: input.entryPrice,
247         stopPrice: input.stopPrice,
248         targetPrice: input.targetPrice,
249         confidence: input.predictiveConfidence, // 0–1, matches the crypto build input
250         metadata: {
251           assetClass: 'xstock_spot',
252           sourcePool: input.sourcePool,
253           signalType: input.signalType,
```

## P2-25

- cut: `server/services/active-execution-engine.ts:1214` · read: line 1218 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!warmth.warm`
- exit in that arm: `return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages }; at :1214`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: active-execution-engine.ts:1214, no_book returns first
- fork conditions (card C7.9#1): PATH F3 [config present, book absent] · SHAPE-EXITS E5 (F3) [snapshot null · config present and not in a venue pause]

```
1209         _tickAgeMs = _tickAge.tickAgeMs;
1210       }
1211       // P-5: the age warmth judges below (the merged one for xStock), carried out on every later refusal and on the pass.
1212       const _ages: OpenGateAges = { bookAgeMs: snapshot ? snapshot.ageMs : null, bookRowAgeMs: _rowAgeMs, bookTickAgeMs: _tickAgeMs };
1213       const warmth = assessWarmth(snapshot, 'asks', config);
1214 >     if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1215       // Unreachable: `assessWarmth` returns `no_book` for a null snapshot, so this arm is the type guard only, and a null
1216       // snapshot is a missing book by definition.
1217       if (!snapshot) return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1218       const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);
1219       if (!suff.sufficient) return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages };
1220       // ── B-XSTOCK-FEED-SANITY P9 (`#992`) — THE ENTRY SEAM READS BOTH SIDES, ON KYLE'S RULING. ────────
1221       // KYLE, 2026-09-03: ONE entry standard applied identically at every hour — *"hold the same standards
1222       // and protections … if those are not met, then we just don't enter trades in those hours for xStocks
1223       // … that's fine"* — and explicitly NOT a clock (he refused a flat off-hours blackout: a deep,
1224       // well-quoted off-hours book that clears the SQE and the RTB is one he wants traded). So there is NO
1225       // session term here and there must never be one: the test is the BOOK, at any hour.
1226       // WHY BOTH SIDES: the two checks above read the ASK only — the side we buy from — so a HOLLOW book
1227       // (bid collapsed, ask intact) passed entry, and B-XSTOCK-FEED-SANITY's OBJ-7(ii) below would then
1228       // have let a hollow-closed symbol re-queue straight into the book that just closed it (`#992`,
1229       // Langston's Step-2 coupling blocker: these two ship together or neither).
```

## P2-26

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:238` · read: line 239 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(input.strategyKey in STRATEGY_DISPLAY_NAMES)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F5: not reached: active-dispatch.ts:238, the strategy is known so the throw branch is not taken
- fork conditions (card X3.4#1): PATH F5 [confidence null; dispatch runs] · SHAPE-EXITS E5 (F5) [confidence null · dispatch runs]

```
233       if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) {
234         throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);
235       }
236   
237       // ── Q2 strategy: validate canonical SSOT membership PRE-alias, then alias to the union name. ──
238 >     if (!(input.strategyKey in STRATEGY_DISPLAY_NAMES)) {
239         throw new Error(`unknown strategy '${input.strategyKey}' (not in STRATEGY_DISPLAY_NAMES SSOT)`);
240       }
241       const mappedStrategy = STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey;
242   
243       const rawSignal: StrategySignal = {
244         symbol: input.symbol,
245         strategy: mappedStrategy as StrategySignal['strategy'],
246         entryPrice: input.entryPrice,
247         stopPrice: input.stopPrice,
248         targetPrice: input.targetPrice,
249         confidence: input.predictiveConfidence, // 0–1, matches the crypto build input
250         metadata: {
251           assetClass: 'xstock_spot',
252           sourcePool: input.sourcePool,
253           signalType: input.signalType,
```

## P2-27

- cut: `server/core/filters/signal_quality_evaluator.ts:206` · read: line 226 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F3: not reached: server/core/filters/signal_quality_evaluator.ts:206, the catch is not entered: getSQEModuleDefaults at :205 returns
- fork conditions (card C4.5#2): PATH F3 [sqe_config present; screener row absent] · SHAPE-EXITS E2 (F3) [screener row absent · always]

```
199     // B72 precedence chain: screener_filters → module_constants → static mirror.
200     // Layer 2 (module_constants) is the new B72-introduced authority: when
201     // screener_filters has no row OR has a missing field, the seeded
202     // 'sqe_config' module rows are used as the DB fallback default.
203     let mcDefaults: { minFinalScore: number; minRegimeWeight: number };
204     try {
205       mcDefaults = getSQEModuleDefaults();
206 >   } catch (err) {
207       // module_constants not warm or row missing — fall back to static mirror.
208       // This is the only place in SQE where the static const is consulted at runtime.
209       //
210       // B79.0n.SCORING (2026-05-26 OBJ-4): observable counter. The 48h verify-gate
211       // before B79.0n.SCORING.b wildcard retirement REQUIRES this counter to stay
212       // at zero across at least one weekend transition + one full UTC-day cycle.
213       // Any non-zero count is a signal that the per-class resolver chain has a
214       // gap (cache-key bug, asset-class string mismatch, dropped param) — investigate
215       // before retiring the wildcard safety net.
216       _b79nScoringStaticMirrorFallbackCount++;
217       _b79nScoringStaticMirrorLastFireMs = Date.now();
218       if (_b79nScoringStaticMirrorFallbackCount % SQE_STATIC_MIRROR_LOG_EVERY === 1) {
219         console.warn(
220           `[B79.0n.SCORING][SQE_STATIC_MIRROR_FALLBACK] count=${_b79nScoringStaticMirrorFallbackCount} ` +
221           `mode=${mode} assetClass=${assetClass} — module_constants cache cold or row missing. ` +
```

## P2-28

- cut: `server/services/fx5-scanner.ts:1406` · read: line 1409 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `cryptoActivePoolEligible`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: server/services/fx5-scanner.ts:1406, passive mode means the engine is not active, so the pool is not populated
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
1401         console.log(`[43][ScanFlow] Global: ${classifiedSurvivors.length} | Family-qualified (unique): ${familyQualifiedUnion.length} | Family-qualified (sum): ${totalFamilySurvivors} | Benchmarks: ${benchmarkCountUnique} unique / ${benchmarkCount} fan-out`);
1402   
1403         // REB 2.8.7: Single-gate pattern - populate pool ONLY when engine ACTIVE
1404         // P19-B6.5b (F1 / #320): AND the per-class crypto gate so crypto-OFF clears the active pool
1405         // rather than feeding the orchestrator past the entry gate.
1406 >       if (cryptoActivePoolEligible) {
1407           // Batch 43: Active pool built from family-qualified union (not global quant IMF)
1408           const poolStats = activeFilterPool.addSurvivors(mode, familyQualifiedUnion);
1409           console.log(`[REB 2.8.7][ActivePool] Pool populated: added=${poolStats.added}, updated=${poolStats.updated}, skipped=${poolStats.skipped} (refusedQuote=${poolStats.refusedQuote}), survivors=${familyQualifiedUnion.length} (family-qualified)`);
1410           // Phase 14.5: Add pattern pool survivors
1411           if (patternPoolSurvivors.length > 0) {
1412             const patternStats = activeFilterPool.addPatternPoolSurvivors(mode, patternPoolSurvivors.map(s => ({
1413               symbol: s.symbol,
1414               currentPrice: s.currentPrice ?? 0,
1415               volume24h: s.volume24h ?? 0,
1416               dailyRange: s.dailyRange ?? 0,
1417               // P19-B8.7 rider (Kyle 2026-07-17): patternPoolSurvivors are built by
1418               // merging the B63-CLASSIFIED pair (spread at :1267), so the scanner's
1419               // DBS + DI are in hand RIGHT HERE — the old map dropped them at the
1420               // pool door, which is why pattern signals queued with NULL dbs/di.
1421               dbsScore: (s as any).dbsScore,
```

## P2-29

- cut: `server/services/active-execution-engine.ts:7652` · read: line 7653 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `aj19Diagnostic.isDryRunNoGuardrails()`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F33: not reached: active-execution-engine.ts:7652, the dry-run flag is off on this cell
- fork conditions (card C6.7#1): PATH F33 [quantity present, estimatedValue absent: open succeeds] · SHAPE-EXITS E33 (F33) [estimatedValue nullish · quantity positive and the open succeeds]

```
7647         quantity: signal.quantity,
7648         mode: this.mode
7649       });
7650   
7651       // [AJ19] DryRunNoGuardrails mode: Skip guardrails and trade creation, just log
7652 >     if (aj19Diagnostic.isDryRunNoGuardrails()) {
7653         aj19Diagnostic.logWouldBeTrade({
7654           symbol: signal.symbol,
7655           strategy: signal.strategy,
7656           entryPrice: signal.entryPrice,
7657           stopPrice: signal.stopPrice,
7658           targetPrice: signal.targetPrice,
7659           confidence: signal.confidence,
7660           estimatedValue: signal.estimatedValue,
7661           quantity: signal.quantity,
7662           // B-BALANCE-SESSION-PAIRING (pre-audit P3, Langston C-3): Number(null) is 0, which would render a refusal as a $0
7663           // portfolio; an unavailable money-held figure stays absent here.
7664           portfolioValue: settings.portfolioValue == null ? undefined : Number(settings.portfolioValue),
7665           mode: this.mode,
7666           reason: 'Signal passed filters and strategies - would open trade in normal mode'
7667         });
```

## P2-30

- cut: `server/core/rtb/ready_to_buy_service.ts:1907` · read: line 1915 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'stale'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3/F4: not reached: ready_to_buy_service.ts:1907, plan-age off or fresh, never stale
- fork conditions (card C6.5#1): PATH F3 [both rows absent, settings readable] · PATH F4 [only plan-age row absent, price-age present and fresh]

```
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904           } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907 >         } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
1920           // 2026-11-20-b-entry-gate-xstock-price-age.sql after its week read (r12 Q-4). A class with no row ⇒ OFF, logged once.
1921           let _p7Limit: unknown;
1922           try {
```

## P2-31

- cut: `server/core/rtb/ready_to_buy_service.ts:2403` · read: line 2405 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!p.assetClass`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2403`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: ready_to_buy_service.ts:2403, the class test returns first
- fork conditions (card C5.8#1): PATH F3 [entry, stop, target valid, class absent] · SHAPE-EXITS E3 (F3) [class falsy · entry, stop and target valid]

```
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403 >     if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
2416       const distStop = Math.abs(p.entry - p.stop);
2417       let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;
2418       if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) {
```

## P2-32

- cut: `server/services/active-execution-engine.ts:8464` · read: line 8465 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(_ewRefusal !== null))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8464, the entry window passes
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8459       }
8460       // B-ENTRY-GATE (#1224) increment A, P1 + P1b (Kyle KD-10): act on the window computed with the shadow above.
8461       if (_ewCheaper.belowFloor === true) {
8462         console.log(`[B-ENTRY-GATE][CHEAPER_FLOOR][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} fill=${actualEntryPrice} intended=${signal.entryPrice} stop=${signal.stopPrice} remaining_risk=${_ewCheaper.remainingRiskFrac?.toFixed(4)} floor=${_ewCheaperFloor} — recorded, not refused`);
8463       }
8464 >     if (!(!(_ewRefusal !== null))) {
8465         console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][REFUSED] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} fill=${actualEntryPrice} intended=${signal.entryPrice} stop=${signal.stopPrice} adverse_r=${_shadow.adverseR?.toFixed(4)} window=${_ewWorseSide} — not opened`);
8466         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_WINDOW', _ewRefusal);
8467         try {
8468           const { archiveSignalEval } = await import('./data-archive/signal-eval-archiver.js');
8469           archiveSignalEval({
8470             mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetClass: _openClass,
8471             source: 'active-execution-engine', strategy: signal.strategy, rejectStage: 'entry_fill', confidenceModulated: signal.confidence,
8472             gateDecision: { gate: 'entry_fill', accepted: false, reason: _ewRefusal, fillPrice: actualEntryPrice, entryPrice: actualEntryPrice, entryArm: 'taker',
8473               stopPrice: signal.stopPrice, targetPrice: signal.targetPrice, ...(_entryShadowRec ?? {}), ...(_fillEconRec ?? {}) },
8474           });
8475         } catch (archErr) {
8476           console.error(`[B-ENTRY-GATE][ENTRY_WINDOW][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message : archErr);
8477         }
8478         return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };
8479       }
```

## P2-33

- cut: `server/core/calculations/expectancy.ts:585` · read: line 586 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: expectancy.ts:585, levelGeometry is valid, so the throw is not taken
- fork conditions (card C7.2#1): PATH F4 [prices absent or short] · SHAPE-EXITS E3 (F4) [DI undefined · prices absent or short; VolNoise undefined · prices absent or short]

```
580         score: 0, pWin: 0, pLoss: 0, meanCorrelation: 0, netRewardToRisk: 0, pWinFloored: false,
581         rejectionReason: `no asset-class stamp for ${symbol} — cannot price friction`,
582       };
583     }
584     const costMetrics = getCachedCostMetrics(symbol, _evAssetClass);
585 >   if (tradeMeta.levelGeometry !== 'mid' && tradeMeta.levelGeometry !== 'sided') {
586       throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.levelGeometry)}`);
587     }
588     // Row `8c` (P4): spread is geometry OR friction, never both.
589     const frictionPct = tradeMeta.levelGeometry === 'sided'
590       ? composeSidedFriction(costMetrics.fee, costMetrics.slippage)
591       : computeTotalRoundTripCost(costMetrics.fee, costMetrics.slippage, costMetrics.spread);
592     const friction = frictionPct * tradeMeta.entryPrice;
593     
594     // B72: Inject pWin parameters from module_constants so the kernel stays
595     // pure-math while values become DB-tunable. Modules: 'expectancy_kernel'
596     // (pwin_floor, pwin_ceiling) + 'directional_integrity' (di_pwin_factor).
597     // P19-B7.1 (OBJ-4): the pWin floor THIS call supplies to the kernel — captured so we can detect a
598     // floored pWin by comparing the kernel's output against it (see pWinFloored below).
599     const _minPWin = getCachedNumberRequired('expectancy_kernel', 'pwin_floor', _GLOBAL_KEY);
600     const kernelResult = computeNetExpectancyKernel({
```

## P2-34

- cut: `server/services/signal-orchestrator.ts:706` · read: line 809 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_cb.ok`
- exit in that arm: `return _cbRefuse(_cb.reason); at :706`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: signal-orchestrator.ts:706, the refusal returns first
- fork conditions (card C3.2#1): PATH F4 [sided stamp malformed] · SHAPE-EXITS E2 (F4) [quote null · triple already sided with a malformed stamp]

```
701             ? { bid: _cbSel.quote.bid, ask: _cbSel.quote.ask, basis: _cbSel.quote.basis, producer: _cbSel.quote.producer, ageMs: _cbSel.quote.ageMs,
702                 capturedAtMs: _cbNow - _cbSel.quote.ageMs }
703             : null,
704           knobs: _cbKnobs,
705         });
706 >       if (!_cb.ok) return _cbRefuse(_cb.reason);
707         rawSignal = {
708           ...rawSignal,
709           entryPrice: _cb.entryPrice,
710           stopPrice: _cb.stopPrice,
711           targetPrice: _cb.targetPrice,
712           metadata: { ...(rawSignal.metadata ?? {}), ..._cb.stamp },
713         };
714       }
715   
716       // ⚠️ THE ORDERING HERE IS DELIBERATE AND WAS A DEFECT WHEN I FIRST WROTE IT. This block
717       // sat ABOVE `recordActiveSignalsGenerated`, so a grid-rejected signal was counted as a
718       // pre-SQE DROP without ever being counted as GENERATED -- rejects could exceed the
719       // denominator and the Filter Diagnostics funnel would not reconcile. Count it in at the
720       // top of the funnel FIRST, then drop it.
721       // ══ F-G-1 (OBJ-7 / OBJ-7b / P1-P3) — VENUE PRICE GRID ══════════════════════════════════
```

## P2-35

- cut: `server/services/signal-orchestrator.ts:808` · read: line 817 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'passthrough'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: signal-orchestrator.ts:808, a reject decision skips the passthrough arm
- fork conditions (card C3.3#2): PATH F3 [published-grid class, tick unpublished] · SHAPE-EXITS E1 (F3) [pair entry absent · service ready; tickSize nullish · service ready; tick not positive finite · service ready]

```
803         // The round before that had extracted the predicate and fenced it — which fenced the
804         // FUNCTION and left the CALL unguarded: the same gap, moved one line.
805         // ⇒ `decideGridAction` is pure, it is the ONE home of published-vs-derived, and a test can
806         // CALL it. What is left here is dispatch, with no judgement of its own to get wrong.
807         const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);
808 >       if (_decision.action === 'passthrough') {
809           console.warn(
810             `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/${strategyId} — no DERIVED grid for this ` +
811             `symbol (coverage gap in our own archive, not a venue fact). Proceeding UNROUNDED rather than ` +
812             `refusing a valid signal. This is a data-coverage problem: see the xstock-grid-refresher.`,
813           );
814           // ⛔ A PASSTHROUGH IS NOT A REJECT (Langston BLOCKER-6). `preSqeRejects` holds the sites
815           // that DROP a built signal before the SQE, "so they are a true subset of signalsGenerated".
816           // This one is not dropped — it continues and is counted again at the SQE.
817           if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason);
818           else _gridUncountable(`passthrough_${_decision.reason}`);
819           // ⛔⛔ STAMP WHAT THIS SIGNAL SAW AT BIRTH — DO NOT PLAN TO RE-DERIVE IT LATER.
820           // Langston's two catches, and one stamp closes both:
821           //  • The cold-start boundary was only in STDOUT, which rotates ~2-daily against a 7-day
822           //    window — so at close time a missing boundary line would read as "no cold-start
823           //    window" rather than "unreadable". Silence with no reach.
```

## P2-36

- cut: `server/core/rtb/ready_to_buy_service.ts:1907` · read: line 1915 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'stale'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: ready_to_buy_service.ts:1907, plan-age off or plan not stale
- fork conditions (card C6.5#1): PATH F2 [plan-age row absent and price-age row absent, park/cap setting unreadable] · SHAPE-EXITS E7 (F2) [plan-age row absent · price gate passes, a promotion setting unreadable; price-age row absent · plan not stale, a promotion setting unreadable]

```
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904           } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907 >         } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
1920           // 2026-11-20-b-entry-gate-xstock-price-age.sql after its week read (r12 Q-4). A class with no row ⇒ OFF, logged once.
1921           let _p7Limit: unknown;
1922           try {
```

## P2-37

- cut: `server/services/signal-orchestrator.ts:1050` · read: line 1051 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!extendedMetrics`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1050, extended metrics are present under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1045       // which is exactly the enforcement that would have stopped the `= 0` sentinel from
1046       // being written at all. (2) Defence in depth: if a future edit adds another path into
1047       // these metrics that does NOT come through the guard above, this refuses instead of
1048       // scoring. An unreachable guard that makes absence unrepresentable is worth more than
1049       // a reachable one that has to be remembered.
1050 >     if (!extendedMetrics) {
1051         console.warn(
1052           `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: extended metrics ` +
1053           `unavailable (regimeWeight could not be computed) — signal DROPPED, not scored.`
1054         );
1055         return null;
1056       }
1057   
1058       // Directive 12.3.3: Deterministic confidence + FinalScore from extended metrics
1059       console.log(`[12.3.3][METRICS] ${rawSignal.symbol}/${strategyId}: confidence=${extendedMetrics.confidence.toFixed(4)}, finalScore=${extendedMetrics.finalScore.toFixed(4)}, volatility=${(extendedMetrics.volatility ?? 0.3).toFixed(4)}`);
1060   
1061       // B62: Dormant DBS confidence modifier removed. Was a dead consumer wire —
1062       // computeBiasConfidenceModifier was called but never executed against a live cycle
1063       // (active trading OFF since 2026-01-12). See B61 provisional findings report.
1064   
1065       // Phase 15b B61: observational telemetry emit (no-op unless DT_PHASE15B_DBS_TELEMETRY=1).
```

## P2-38

- cut: `server/services/active-position-sizing.ts:197` · read: line 198 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(entryPrice) || entryPrice <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F5: not reached: active-position-sizing.ts:197, entryPrice is valid so the branch is not taken
- fork conditions (card C3.5#1): PATH F5 [guardrails row present, field null] · SHAPE-EXITS E5 (F5) [guardrail field nullish · price and portfolio checks pass; guardrail field not positive finite · price and portfolio checks pass]

```
192     if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) {
193       console.log(`[B6][SIZING] Invalid portfolioValue (${portfolioValue}) for ${symbol} - returning 0`);
194       return invalidResult;
195     }
196     
197 >   if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
198       console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);
199       return invalidResult;
200     }
201     
202     if (!Number.isFinite(stopPrice) || stopPrice <= 0) {
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208     if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
```

## P2-39

- cut: `server/services/signal-orchestrator.ts:808` · read: line 817 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_decision.action === 'passthrough'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: signal-orchestrator.ts:808, a reject decision skips the passthrough arm
- fork conditions (card C3.3#2): PATH F2 [published-grid class, service unready] · SHAPE-EXITS E1 (F2) [pairs service unready · always for a published class]

```
803         // The round before that had extracted the predicate and fenced it — which fenced the
804         // FUNCTION and left the CALL unguarded: the same gap, moved one line.
805         // ⇒ `decideGridAction` is pure, it is the ONE home of published-vs-derived, and a test can
806         // CALL it. What is left here is dispatch, with no judgement of its own to get wrong.
807         const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);
808 >       if (_decision.action === 'passthrough') {
809           console.warn(
810             `[F-G-1][GRID_UNRESOLVED_PASSTHROUGH] ${_gridSymbol}/${strategyId} — no DERIVED grid for this ` +
811             `symbol (coverage gap in our own archive, not a venue fact). Proceeding UNROUNDED rather than ` +
812             `refusing a valid signal. This is a data-coverage problem: see the xstock-grid-refresher.`,
813           );
814           // ⛔ A PASSTHROUGH IS NOT A REJECT (Langston BLOCKER-6). `preSqeRejects` holds the sites
815           // that DROP a built signal before the SQE, "so they are a true subset of signalsGenerated".
816           // This one is not dropped — it continues and is counted again at the SQE.
817           if (_fc2) recordActiveGridPassthrough(sizingContext.mode, _fc2, _decision.reason);
818           else _gridUncountable(`passthrough_${_decision.reason}`);
819           // ⛔⛔ STAMP WHAT THIS SIGNAL SAW AT BIRTH — DO NOT PLAN TO RE-DERIVE IT LATER.
820           // Langston's two catches, and one stamp closes both:
821           //  • The cold-start boundary was only in STDOUT, which rotates ~2-daily against a 7-day
822           //    window — so at close time a missing boundary line would read as "no cold-start
823           //    window" rather than "unreadable". Silence with no reach.
```

## P2-40

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:278` · read: line 280 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (e)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F5: not reached: server/asset_classes/xstock_spot/active-dispatch.ts:278, the catch is not entered: the money read at :277 succeeds
- fork conditions (card X3.4#1): PATH F5 [confidence null; dispatch runs] · SHAPE-EXITS E5 (F5) [confidence null · dispatch runs]

```
271       // returns `any`, so include ALL four fields explicitly.
272       // B-BALANCE-SESSION-PAIRING (#618 leg 1, pre-audit P3): xStock entries are sized against the MONEY HELD (capital at
273       // cost), read HERE, above the literal, so a refusal is named and refuses this dispatch rather than landing in the
274       // catch below as a CRITICAL dispatch error. The sizer never sees a refused value (pre-audit P12).
275       let moneyHeld: number;
276       try {
277         moneyHeld = await getMoneyHeld('paper');
278 >     } catch (e) {
279         if (!(e instanceof MoneyHeldUnavailable)) throw e;
280         console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.reason}`);
281         return;
282       }
283       const sizingContext = {
284         portfolioValue: moneyHeld,
285         guardrails: await storage.getGuardrailsV2({ mode: 'paper' }),
286         mode: 'paper' as const,
287         assetClass: 'xstock_spot' as AssetClass, // 🔒 one sizingContext = one class = one pipe
288         // P19-B8.10 (OBJ-4): display-context carriers from the eval-cycle's genesis
289         // values (regime + pair DBS); undefined stays undefined — honest absence.
290         regime: input.regime,
291         pairDbsCategory: input.pairDbsCategory,
292         pairDbsScore: input.pairDbsScore,
293       };
```

## P2-41

- cut: `server/services/active-execution-engine.ts:1206` · read: line 1213 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_tickAge.ok`
- exit in that arm: `return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind, snapshot: null, warmthMaxAgeMs: null }; at :1206`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: active-execution-engine.ts:1206, the tick-age check returns first
- fork conditions (card C7.9#1): PATH F4 [verdict absent, xStock tick absent] · SHAPE-EXITS E4 (F4) [verdict undefined · xStock entry tick age refuses]

```
1201       // B-STALE-BOOK-DEPTH-REFUSAL P-5 (#1085): the xStock row and tick ages are kept beside the merged one. Records-only.
1202       let _rowAgeMs: number | null = null;
1203       let _tickAgeMs: number | null = null;
1204       if (assetClass === 'xstock_spot' && snapshot) {
1205         const _tickAge = applyXstockEntryTickAge(snapshot, getLatestEquityTick(symbol));
1206 >       if (!_tickAge.ok) return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind, snapshot: null, warmthMaxAgeMs: null };
1207         snapshot = _tickAge.snapshot;
1208         _rowAgeMs = _tickAge.rowAgeMs;
1209         _tickAgeMs = _tickAge.tickAgeMs;
1210       }
1211       // P-5: the age warmth judges below (the merged one for xStock), carried out on every later refusal and on the pass.
1212       const _ages: OpenGateAges = { bookAgeMs: snapshot ? snapshot.ageMs : null, bookRowAgeMs: _rowAgeMs, bookTickAgeMs: _tickAgeMs };
1213       const warmth = assessWarmth(snapshot, 'asks', config);
1214       if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1215       // Unreachable: `assessWarmth` returns `no_book` for a null snapshot, so this arm is the type guard only, and a null
1216       // snapshot is a missing book by definition.
1217       if (!snapshot) return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1218       const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);
1219       if (!suff.sufficient) return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages };
1220       // ── B-XSTOCK-FEED-SANITY P9 (`#992`) — THE ENTRY SEAM READS BOTH SIDES, ON KYLE'S RULING. ────────
1221       // KYLE, 2026-09-03: ONE entry standard applied identically at every hour — *"hold the same standards
```

## P2-42

- cut: `server/services/active-position-sizing.ts:197` · read: line 198 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(entryPrice) || entryPrice <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: active-position-sizing.ts:197, entryPrice is valid so the branch is not taken
- fork conditions (card C3.5#1): PATH F4 [guardrails row absent] · SHAPE-EXITS E5 (F4) [guardrails row absent · price and portfolio checks pass]

```
192     if (!Number.isFinite(portfolioValue) || portfolioValue <= 0) {
193       console.log(`[B6][SIZING] Invalid portfolioValue (${portfolioValue}) for ${symbol} - returning 0`);
194       return invalidResult;
195     }
196     
197 >   if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
198       console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);
199       return invalidResult;
200     }
201     
202     if (!Number.isFinite(stopPrice) || stopPrice <= 0) {
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208     if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
```

## P2-43

- cut: `server/services/active-execution-engine.ts:3597` · read: line 3598 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(_eqAge > _ceiling.ceilingMs)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F23: not reached: active-execution-engine.ts:3597, the mark is within the ceiling, so the branch is not taken
- fork conditions (card X4.3#1): PATH F23 [observed mark within the floor; the loop completes] · SHAPE-EXITS E25 (F23) [sigma entry absent · observed mark within the floor and the loop completes; sigma rate nullish · observed mark within the floor and the loop completes]

```
3592               if (_cpd) {
3593                 console.warn(`[B-PRICE-STALENESS-BOUND][EQUITY_MARK_COLD_CLEARED] ${position.symbol} pos=${position.id} waitedMs=${Date.now() - _cpd.sinceMs} coldTicks=${_cpd.ticks} expired=${_cpd.expired}`);
3594                 this._coldMarkPending.delete(position.id);
3595               }
3596             }
3597 >           if (!(_eqAge > _ceiling.ceilingMs)) {
3598               console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s (basis=${_ceiling.basis} σ=${_sigma ? _sigma.sigmaRatePerSec.toExponential(3) + '/s src=' + _sigma.source : 'UNAVAILABLE⇒floor'}${_ceiling.clamped ? ' clamped' : ''}${_ceiling.sigmaAgeInflation > 1 ? ` σ-age-inflated x${_ceiling.sigmaAgeInflation.toFixed(2)} (σ is ${Math.round((_sigma?.ageMs ?? 0) / 1000)}s old)` : ''}) — not actionable this tick`);
3599               withoutPrice++;
3600               // Skip reason carries the BASIS so the rail can distinguish "this symbol is
3601               // genuinely quiet" from "we never had a σ and are floored on every position".
3602               // A floor-bound near-stop skip gets its OWN countable reason — otherwise it is
3603               // indistinguishable from an ordinary calm-symbol floor, and #563's exposure stays
3604               // an argument instead of a number.
3605               const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_stale_${_ceiling.basis}`;
3606               this.observePendingMaker(position, attempt, 'upstream_refusal', false, staleReason);
3607               await this._recordPriceSkip(position,
3608                 staleReason,
3609                 // The two numbers Langston asked for, so the alert reader can judge without
3610                 // re-querying: how old the mark is, and the ceiling it crossed.
3611                 `mark ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s`);
3612               continue;
```

## P2-44

- cut: `server/core/rtb/ready_to_buy_service.ts:2403` · read: line 2418 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!p.assetClass`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2403`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F5: not reached: ready_to_buy_service.ts:2403, a missing class stamp returns first
- fork conditions (card C5.8#2): PATH F5 [no class stamp] · SHAPE-EXITS E5 (F5) [class falsy · entry, stop and target valid]

```
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403 >     if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
2416       const distStop = Math.abs(p.entry - p.stop);
2417       let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;
2418       if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) {
```

## P2-45

- cut: `server/core/rtb/ready_to_buy_service.ts:2403` · read: line 2421 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!p.assetClass`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2403`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F5: not reached: ready_to_buy_service.ts:2403, the class test returns first
- fork conditions (card C5.8#2): PATH F5 [no class stamp] · SHAPE-EXITS E5 (F5) [class falsy · entry, stop and target valid]

```
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403 >     if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
2416       const distStop = Math.abs(p.entry - p.stop);
2417       let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;
2418       if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) {
```

## P2-46

- cut: `server/core/rtb/ready_to_buy_service.ts:2400` · read: line 2418 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `p.target == null || !Number.isFinite(p.target)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2400`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: ready_to_buy_service.ts:2400, an unusable target returns first
- fork conditions (card C5.8#2): PATH F4 [target absent or not finite] · SHAPE-EXITS E4 (F4) [target nullish · entry and stop finite; target not finite · entry and stop finite; class falsy · entry and stop finite and target invalid]

```
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397       if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400 >     if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
```

## P2-47

- cut: `server/core/rtb/ready_to_buy_service.ts:2400` · read: line 2421 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `p.target == null || !Number.isFinite(p.target)`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2400`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: ready_to_buy_service.ts:2400, the target test returns first
- fork conditions (card C5.8#2): PATH F4 [target absent or not finite] · SHAPE-EXITS E4 (F4) [target nullish · entry and stop finite; target not finite · entry and stop finite; class falsy · entry and stop finite and target invalid]

```
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397       if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400 >     if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
```

## P2-48

- cut: `server/core/rtb/ready_to_buy_service.ts:1907` · read: line 1915 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'stale'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F6: not reached: ready_to_buy_service.ts:1907, the plan is not stale on this cell
- fork conditions (card C6.5#1): PATH F6 [price-age value null or invalid, plan not stale] · SHAPE-EXITS E5 (F6) [plan-age row absent · price-age value invalid; price-age value invalid · plan not stale]

```
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904           } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907 >         } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
1920           // 2026-11-20-b-entry-gate-xstock-price-age.sql after its week read (r12 Q-4). A class with no row ⇒ OFF, logged once.
1921           let _p7Limit: unknown;
1922           try {
```

## P2-49

- cut: `server/services/fx5-scanner.ts:753` · read: line 754 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!quantDbRow`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F13: not reached: server/services/fx5-scanner.ts:753, the vts_quant row is present, so the missing-row branch is not entered
- fork conditions (card N1#1): PATH F13 [vts_quant row present with null lqMin or vnMax] · SHAPE-EXITS E3 (F13) [lqMin nullish · row present; vnMax nullish · row present]

```
748         const quantFilterPath = isPassiveLearningMode ? 'vts_quant' : 'active_quant';
749         const quantDbRow = isPassiveLearningMode
750           ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })
751           : filters; // Active quant is already loaded as 'filters'
752         // B54: DB is sole authority — no hardcoded fallbacks for quant IMF.
753 >       if (!quantDbRow) {
754           console.error(`[B54][CRITICAL] Quant filter DB row missing for '${quantFilterPath}'. Quant IMF thresholds unavailable.`);
755         }
756         const dbVtsImfThresholds = quantDbRow ? {
757           LQ_MIN: parseFloat(quantDbRow.lqMin ?? 'NaN'),
758           VN_MAX: parseFloat(quantDbRow.vnMax ?? 'NaN'),
759           CORR_MAX: parseFloat(quantDbRow.corrMax ?? 'NaN'),
760         } : null;
761   
762         // Batch 19G: Load pattern IMF thresholds from DB for pattern pool filtering
763         let patternConfigValid = true;
764         if (!patternDbRow) {
765           console.error('[BATCH34][CONFIG_MISSING] No DB row found for pattern filter path. Pattern IMF filtering will be SKIPPED this cycle. Check screener_filters table.');
766           patternConfigValid = false;
767         }
768         const patternImfThresholds = patternConfigValid ? {
```

## P2-50

- cut: `server/services/signal-orchestrator.ts:706` · read: line 809 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_cb.ok`
- exit in that arm: `return _cbRefuse(_cb.reason); at :706`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: signal-orchestrator.ts:706, the refusal returns first
- fork conditions (card C3.2#1): PATH F3 [level stamp/spec absent, not already sided] · SHAPE-EXITS E2 (F3) [level spec absent · quote accepted and not already sided]

```
701             ? { bid: _cbSel.quote.bid, ask: _cbSel.quote.ask, basis: _cbSel.quote.basis, producer: _cbSel.quote.producer, ageMs: _cbSel.quote.ageMs,
702                 capturedAtMs: _cbNow - _cbSel.quote.ageMs }
703             : null,
704           knobs: _cbKnobs,
705         });
706 >       if (!_cb.ok) return _cbRefuse(_cb.reason);
707         rawSignal = {
708           ...rawSignal,
709           entryPrice: _cb.entryPrice,
710           stopPrice: _cb.stopPrice,
711           targetPrice: _cb.targetPrice,
712           metadata: { ...(rawSignal.metadata ?? {}), ..._cb.stamp },
713         };
714       }
715   
716       // ⚠️ THE ORDERING HERE IS DELIBERATE AND WAS A DEFECT WHEN I FIRST WROTE IT. This block
717       // sat ABOVE `recordActiveSignalsGenerated`, so a grid-rejected signal was counted as a
718       // pre-SQE DROP without ever being counted as GENERATED -- rejects could exceed the
719       // denominator and the Filter Diagnostics funnel would not reconcile. Count it in at the
720       // top of the funnel FIRST, then drop it.
721       // ══ F-G-1 (OBJ-7 / OBJ-7b / P1-P3) — VENUE PRICE GRID ══════════════════════════════════
```

## P2-51

- cut: `server/services/signal-orchestrator.ts:706` · read: line 809 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_cb.ok`
- exit in that arm: `return _cbRefuse(_cb.reason); at :706`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F2: not reached: signal-orchestrator.ts:706, the refusal returns first
- fork conditions (card C3.2#1): PATH F2 [no transactable quote, not already sided] · SHAPE-EXITS E2 (F2) [quote null · knobs readable and triple not already sided]

```
701             ? { bid: _cbSel.quote.bid, ask: _cbSel.quote.ask, basis: _cbSel.quote.basis, producer: _cbSel.quote.producer, ageMs: _cbSel.quote.ageMs,
702                 capturedAtMs: _cbNow - _cbSel.quote.ageMs }
703             : null,
704           knobs: _cbKnobs,
705         });
706 >       if (!_cb.ok) return _cbRefuse(_cb.reason);
707         rawSignal = {
708           ...rawSignal,
709           entryPrice: _cb.entryPrice,
710           stopPrice: _cb.stopPrice,
711           targetPrice: _cb.targetPrice,
712           metadata: { ...(rawSignal.metadata ?? {}), ..._cb.stamp },
713         };
714       }
715   
716       // ⚠️ THE ORDERING HERE IS DELIBERATE AND WAS A DEFECT WHEN I FIRST WROTE IT. This block
717       // sat ABOVE `recordActiveSignalsGenerated`, so a grid-rejected signal was counted as a
718       // pre-SQE DROP without ever being counted as GENERATED -- rejects could exceed the
719       // denominator and the Filter Diagnostics funnel would not reconcile. Count it in at the
720       // top of the funnel FIRST, then drop it.
721       // ══ F-G-1 (OBJ-7 / OBJ-7b / P1-P3) — VENUE PRICE GRID ══════════════════════════════════
```

## P2-52

- cut: `server/services/signal-orchestrator.ts:996` · read: line 1006 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!_regime.inputs`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:996, live regime inputs are present under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
 991       // reusing the `mceCtx` local further up: that one is block-scoped inside a 3-line
 992       // try and is DEAD by this point (Langston Step-1 flag 1 — the scope claimed
 993       // otherwise and was wrong). getCachedContext is a pure map lookup, so a fresh call
 994       // costs nothing.
 995       const _regime = readRegimeInputs(rawSignal.symbol, sizingContext.assetClass as AssetClass);
 996 >     if (!_regime.inputs) {
 997         // ★ FAIL LOUD, NEVER SUBSTITUTE (OBJ-3; Kyle's standing rule, CLAUDE.md §11).
 998         // The predecessor defect was precisely a silent substitution: an unfilled cache
 999         // returned a hardcoded 0.015 one hundred percent of the time with no log and no
1000         // alarm, which is why a dead admission gate survived months. A missing market
1001         // context means we CANNOT honestly score this signal, so we drop it and say so.
1002         // The per-signal disposition is REJECT; the "is the MCE down?" question is a
1003         // SYSTEM-level concern handled by the miss-rate circuit breaker, not by quietly
1004         // admitting the signal here (Langston Q4 — explicitly NOT admit-and-alarm).
1005         recordRegimeInputsMiss(rawSignal.symbol, sizingContext.assetClass as AssetClass, _regime.miss!);
1006         console.warn(
1007           `[B-REGIME-INPUTS-LIVE][REJECT] ${rawSignal.symbol}/${strategyId}: no live market context ` +
1008           `(${_regime.miss}) — signal DROPPED rather than scored on a substituted constant.`
1009         );
1010         return null;
1011       }
```

## P2-53

- cut: `server/services/active-execution-engine.ts:4744` · read: line 4745 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_evalResidual !== 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F17: not reached: active-execution-engine.ts:4744, this position adds nothing to the partition residual (it throws at :5156, before the :5284 invoked count), so the branch is not taken on its account
- fork conditions (card C9.8#1): PATH F17 [row absent; evaluation throws] · SHAPE-EXITS E29 (F17) [per-class row absent · position reaches the exit check in a normal cycle]

```
4739       // `invoked === refused + noMark + noHit + hit` is exact BY EVALUATOR SCOPE. If it ever stops,
4740       // an arm has been added, moved, or lost — and the failure mode of a broken partition is that
4741       // **every arm still looks plausible** while the total silently stops meaning anything.
4742       // ★ A PARTITION IN A COMMENT IS A CLAIM; A PARTITION IN CODE IS A FENCE. This is the fence.
4743       const _evalResidual = this._exitEvalInvoked - this._noTriggerRefusals - this._exitEvalNoHit - this._exitEvalHit - this._exitEvalNoMark;
4744 >     if (_evalResidual !== 0) {
4745         console.error(`[8a-P2][EVAL_PARTITION_BROKEN] residual=${_evalResidual} invoked=${this._exitEvalInvoked} `
4746           + `refused=${this._noTriggerRefusals} noHit=${this._exitEvalNoHit} hit=${this._exitEvalHit} noMark=${this._exitEvalNoMark} — the`
4747           + ` evaluator-scoped partition no longer closes. An arm has been added, moved or lost; until it`
4748           + ` is fixed, a ZERO in any arm is NOT evidence of absence and #661 leg 3 is NOT discharged.`);
4749       }
4750       // `3n.q7` increment 1 — the frame-line fence. Equal BY CONSTRUCTION today (the emit sits next to `invoked++`), so a
4751       // mismatch means the two lines have drifted apart in the code. It is a DRIFT DETECTOR, never proof of coverage.
4752       if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) {
4753         console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByClass.xstock.invoked}`
4754           + ` — the frame line and the xStock invocation count have drifted apart; the frame population is no longer the evaluated one.`);
4755       }
4756       const _xz = this._xsSizeCounts;
4757       // Printed on every cycle that evaluated an xStock position (its own denominator, `xsInvoked`), so a zero is a
4758       // measured zero on a cycle that looked — and a cycle with no xStock positions prints nothing (no log volume).
4759       // `console.warn` ⇒ error.log (~14-day retention), so the overnight leg of the Step-7 window survives to Step 8.
```

## P2-54

- cut: `server/services/active-execution-engine.ts:7652` · read: line 7653 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `aj19Diagnostic.isDryRunNoGuardrails()`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F8: not reached: active-execution-engine.ts:7652, the dry-run flag is off on this cell
- fork conditions (card C6.7#1): PATH F8 [quantity absent, all above pass] · SHAPE-EXITS E8 (F8) [quantity nullish · earlier gates pass and not dry-run; quantity not positive · earlier gates pass and not dry-run]

```
7647         quantity: signal.quantity,
7648         mode: this.mode
7649       });
7650   
7651       // [AJ19] DryRunNoGuardrails mode: Skip guardrails and trade creation, just log
7652 >     if (aj19Diagnostic.isDryRunNoGuardrails()) {
7653         aj19Diagnostic.logWouldBeTrade({
7654           symbol: signal.symbol,
7655           strategy: signal.strategy,
7656           entryPrice: signal.entryPrice,
7657           stopPrice: signal.stopPrice,
7658           targetPrice: signal.targetPrice,
7659           confidence: signal.confidence,
7660           estimatedValue: signal.estimatedValue,
7661           quantity: signal.quantity,
7662           // B-BALANCE-SESSION-PAIRING (pre-audit P3, Langston C-3): Number(null) is 0, which would render a refusal as a $0
7663           // portfolio; an unavailable money-held figure stays absent here.
7664           portfolioValue: settings.portfolioValue == null ? undefined : Number(settings.portfolioValue),
7665           mode: this.mode,
7666           reason: 'Signal passed filters and strategies - would open trade in normal mode'
7667         });
```

## P2-55

- cut: `server/core/filters/signal_quality_evaluator.ts:206` · read: line 226 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F5: not reached: server/core/filters/signal_quality_evaluator.ts:206, the catch is not entered: getSQEModuleDefaults at :205 returns, since F5 has sqe_config present (both unavailable is F2)
- fork conditions (card C4.5#2): PATH F5 [screener read throws, sqe_config present] · SHAPE-EXITS E2 (F5) [screener read throws · sqe_config present]

```
199     // B72 precedence chain: screener_filters → module_constants → static mirror.
200     // Layer 2 (module_constants) is the new B72-introduced authority: when
201     // screener_filters has no row OR has a missing field, the seeded
202     // 'sqe_config' module rows are used as the DB fallback default.
203     let mcDefaults: { minFinalScore: number; minRegimeWeight: number };
204     try {
205       mcDefaults = getSQEModuleDefaults();
206 >   } catch (err) {
207       // module_constants not warm or row missing — fall back to static mirror.
208       // This is the only place in SQE where the static const is consulted at runtime.
209       //
210       // B79.0n.SCORING (2026-05-26 OBJ-4): observable counter. The 48h verify-gate
211       // before B79.0n.SCORING.b wildcard retirement REQUIRES this counter to stay
212       // at zero across at least one weekend transition + one full UTC-day cycle.
213       // Any non-zero count is a signal that the per-class resolver chain has a
214       // gap (cache-key bug, asset-class string mismatch, dropped param) — investigate
215       // before retiring the wildcard safety net.
216       _b79nScoringStaticMirrorFallbackCount++;
217       _b79nScoringStaticMirrorLastFireMs = Date.now();
218       if (_b79nScoringStaticMirrorFallbackCount % SQE_STATIC_MIRROR_LOG_EVERY === 1) {
219         console.warn(
220           `[B79.0n.SCORING][SQE_STATIC_MIRROR_FALLBACK] count=${_b79nScoringStaticMirrorFallbackCount} ` +
221           `mode=${mode} assetClass=${assetClass} — module_constants cache cold or row missing. ` +
```
