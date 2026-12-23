import re,sys
IN=r"C:\DawnTraderV3-old\Claude Comms and Packages\Batch Completion\B_MECHANICS_AUDIT_EVIDENCE\OBJ5_CHECKLIST\ruled\chunks\C03_INPUT.md"
OUT=r"C03_FILLED.md"
def p(s):
    for a,b in (('SO:','server/services/signal-orchestrator.ts:'),('SQE:','server/core/filters/signal_quality_evaluator.ts:'),('RTB:','server/core/rtb/ready_to_buy_service.ts:'),('CM:','server/core/math/cost-model.ts:'),('AEE:','server/services/active-execution-engine.ts:'),('CC:','server/core/cache/cost-cache.ts:'),('VTS:','server/services/vts-runner.ts:'),('RPR:','server/core/rtb/rtb-price-retirement.ts:')):
        s=re.sub(r'(?<![A-Za-z/_-])'+a,b,s)
    return s
def norm(ref):
    return ref.replace('server/services/signal-orchestrator.ts:','SO:').replace('server/core/filters/signal_quality_evaluator.ts:','SQE:').replace('server/core/rtb/ready_to_buy_service.ts:','RTB:').replace('server/core/math/cost-model.ts:','CM:').replace('server/core/cache/cost-cache.ts:','CC:').replace('server/core/rtb/rtb-price-retirement.ts:','RPR:')
D={}  # (anchor,block,ref) -> tuple of values
def d(a,b,refs,*v):
    if isinstance(refs,str): refs=refs.split()
    for r in refs: D[(a,b,r)]=v
def rng(pre,nums): return [pre+str(n) for n in nums]

# ---------- shared texts ----------
SIZ_CALL="SO:3147 SO:3166 SO:3185 SO:3205 SO:3225 SO:3251 SO:3271 SO:3299 SO:3424 SO:3468 SO:3487 SO:3533 SO:3552 SO:3571 SO:3629".split()
def r3_sized(a):
    d(a,'R3','SO:607',"T: returned through dispatchExternalSignal to server/asset_classes/xstock_spot/active-dispatch.ts:296 (inside try); catch counts _dispatchErrors and console.errors DISPATCH_ERR (active-dispatch.ts:300-301), dispatch dropped (R)")
    d(a,'R3','SO:616',"T: promise returned by buildObservedSizedSignal (no-evaluation branch) to its callers (SO:2724, 3449, 3512, 3598, 3709): pattern catch logs and patternEvalErrors++ (SO:2746-2755) or evaluateSymbol catch logs (SO:3781-3790)")
    d(a,'R3','SO:618',"T: .then rejection handler records evaluation_end build_error and rethrows (SO:623-625), then same callers as SO:616 (SO:2746 or SO:3781)")
    d(a,'R3',SIZ_CALL,"R: caught at SO:3781; records evaluation_end outcomes, logs [37.A] error (SO:3790) and returns the signals built so far; this symbol's remaining strategies are skipped")
def r2_sized(a):
    d(a,'R2','SO:1995',"S: caught at SO:2020; logs, the pair-correlation factor is not applied and chain confidence keeps its prior value (SO:2020-2025)","SO:2161 emitAblationRecord (chain-final confidence written to factor-ablation rows), durable","log (SO:2021)")
    d(a,'R2','SO:2059 SO:2060',"S: caught at SO:2088; logs, the multi-TF factor is not applied to chain confidence (SO:2088-2092)","SO:2161 emitAblationRecord, durable","log (SO:2089)")
    d(a,'R2','SO:2188',"R: caught at SO:2222; warns, the admitted signal-eval archive row is not written","contained (terminates at SO:2222: dropped)","log (SO:2223)")

# ---------- C3.15#1 ----------
A='C3.15#1'; r2_sized(A); r3_sized(A)
d(A,'R4a','SO:1645',"R: atr is NaN; if the RR gate passes, `!(atr > 0)` returns invalid_atr (server/core/calculations/signal-target-normalizer.ts:116-119) and the plan is refused at SO:1665","server/core/calculations/signal-target-normalizer.ts:116 decision","log (SO:1658) + counter (SO:1664)")
d(A,'R4a','SO:1653',"R: recordNormalizerAtr returns on a non-finite atr, no sample recorded (server/strategies/guard-eval-tracker.ts:224)","contained (terminates at server/strategies/guard-eval-tracker.ts:224: dropped)","nothing")
d(A,'R5','SO:1665',"R: absent ATR returns null here (invalid_atr, or rr_below_min first if rr < minRR at signal-target-normalizer.ts:111-113)","log (SO:1658 or SO:1660) + counter (SO:1664, only when the class is in the funnel grid)")
d(A,'R5','SO:2296',"diverted at SO:1654 (`!_b2.ok` is true because atr is NaN) → takes exit at SO:1665","nothing")
d(A,'R5','SO:2297',"unreachable from the site: SO:2296 (unconditional return)","nothing")

# ---------- C3.17#1 ----------
A='C3.17#1'
d(A,'R3','CC:194',"P: setCostMetrics does not throw on this input (key errors are caught at CC:150-154 and return null); getOrSetCostMetrics substitutes the defaults on null (CC:197)")
d(A,'R3','server/services/market-scanner.ts:797',"P: nothing to land (setCostMetrics returns null rather than throwing, CC:150-154); result dropped; no try at the call")
d(A,'R3','server/services/fx5-scanner.ts:1038',"P: nothing to land (setCostMetrics returns null rather than throwing, CC:150-154); result dropped; no try at the call")
d(A,'R3','server/services/market-scanner.ts:8 server/services/fx5-scanner.ts:56',"none: import statement only, no call")
d(A,'R4a','CC:178',"S: an absent slippage/spread is replaced by DEFAULT_SLIPPAGE/DEFAULT_SPREAD (CC:175-176) and that value is cached","SO:1234 (cached value read back through getCachedCostMetrics into the maker/taker costs), decision","nothing")
d(A,'R4a','CC:179',"S: returns the substituted values","SO:1234 decision (getOrSetCostMetrics returns them at CC:194 into getCachedCostMetrics CM:232)","nothing")
d(A,'R5','CC:179',"S: returns the clamped object with DEFAULT_SLIPPAGE/DEFAULT_SPREAD in place of an absent field (fee is not held here)","nothing")
d(A,'R5','CC:180',"unreachable from the site: CC:179 (unconditional return)","nothing")

# ---------- C3.17#2 ----------
A='C3.17#2'
d(A,'R2','CM:90',"T: leaves getFrictionForAssetClass to its callers (see R3); only for a class with no friction module, not the crypto fee/spread/slippage absence","UNTRACED beyond CM:90","nothing")
d(A,'R2','CM:100',"T: leaves getFrictionForAssetClass to its callers (see R3); reached only by an assetClass outside the type","UNTRACED beyond CM:100","nothing")
d(A,'R3','server/services/cost-environment-writer.ts:233',"S: reference bound into deps (:240); the call at cost-environment-writer.ts:175 is inside try and its catch (:181-183) sets FEE_READ_FAILED, leaving fees/slippage null in the row")
d(A,'R3','server/routes.ts:8447',"R: the call in the same try lands at server/routes.ts:8489 (console.error, 500)")
d(A,'R3','server/routes.ts:8501',"R: calls in the same try land at server/routes.ts:8526 (console.error, 500)")
d(A,'R3','server/routes.ts:13150',"R: calls in the same try land at server/routes.ts:13226 (console.error, 500)")
d(A,'R3','CM:132',"T: leaves getDefaultCostComponentsForAssetClass to CM:246/CM:253 (then getCachedCostMetrics callers, C3.17#4 R3) and to server/services/market-indicators.ts:411 (returned at :299 inside try, catch :380 returns the cached score)")
d(A,'R3','CM:234',"T: leaves getCachedCostMetrics to its callers (C3.17#4 R3)")
d(A,'R3','CM:283',"T: leaves getCostCacheStatsWithFee to server/core/telemetry/cost-telemetry.ts:77 (catch :134, returns null), server/routes.ts:8540 (catch :8562, 500), server/api/diagnostics/tec-costs.ts:120 (no try, Express handler), server/services/monitoring/cost-drift-monitor.ts:98 (no try; async setInterval at :202 has no catch)")
d(A,'R3','server/services/telemetry-aggregator.ts:1034',"T: leaves getRankedPairs to server/routes.ts:703 (catch :776, 500) and server/routes.ts:1749 (catch :1799, 500)")
d(A,'R3','server/services/market-indicators.ts:315',"S: caught at server/services/market-indicators.ts:380; warns and returns the cached global friction score (:381-383)")
d(A,'R3','SQE:543',"T: leaves evaluateSignalQuality to SO:1388 (no try; buildSizedSignalForStrategy rejects → SO:3781/SO:2746/active-dispatch.ts:300) or RTB:1291 (catch RTB:1408: droppedError, row deleted)")
d(A,'R3','SQE:754',"T: leaves evaluateSignalQualitySync; only test callers (C4.1#2 R3)")
d(A,'R3','server/services/fill-econ-inputs.ts:31',"T: leaves resolveFillEconInputs to RTB:1222 (catch RTB:1241: REPRICE_UNRESOLVED log, no decision on price) or AEE:8250 (catch AEE:8251: FILL_ECONOMICS refusal)")
d(A,'R3','server/services/vts-runner.ts:2204',"T: leaves generatePhase10Signal to VTS:6121, caught at VTS:6394 (warn; this strategy skipped)")
d(A,'R3','RTB:850',"S: caught at RTB:894; warns and keeps the gen-time maker/taker snapshot")
d(A,'R3','SO:1210',"T: leaves buildSizedSignalForStrategy to SO:3781 (quant), SO:2746 (pattern), or active-dispatch.ts:300 (xStock dispatch catch)")
d(A,'R3','server/services/active-engine-service.ts:499',"S: caught inline at server/services/active-engine-service.ts:500; _feeWhy set, the trade is reported as cannot-price (R)")
d(A,'R3','server/services/active-execution-engine.ts:1159',"T: caught at AEE:1160 and rethrown as FeeUnpricedError; lands at AEE:6074 (close: refusal counted, position left open) or AEE:8326 (open: FEE_UNPRICED refusal) via the order placer")
d(A,'R3','server/services/active-execution-engine.ts:5986',"R: caught at AEE:5987; logs FEE_UNPRICED, counts the close refusal, position left open")
d(A,'R3','server/services/active-execution-engine.ts:8259',"T: leaves executeSimulatedTrade to processSignal's catch AEE:9509 (logs; returns stage OTHER)")
d(A,'R3','server/services/active-execution-engine.ts:8645',"R: caught at AEE:9161; with no trade id yet it logs trade_insert_err, records TRADE_INSERT_ERROR and returns not opened")
d(A,'R3','server/services/slippage-fee-model.ts:182',"T: leaves calculateFees to server/services/pre-execution-validator.ts:180, caught at :289 (canExecute false)")
d(A,'R3','server/services/pre-execution-validator.ts:194',"R: caught at server/services/pre-execution-validator.ts:289; logs and returns canExecute false")
d(A,'R3','server/asset_classes/xstock_spot/eval-cycle.ts:856',"R: caught at eval-cycle.ts:1496; counters.errors++ and logs, this symbol's pass abandoned")
d(A,'R3','server/services/data-archive/refusal-outcome-resolver.ts:788',"S: caught at refusal-outcome-resolver.ts:790; logs FEE_UNAVAILABLE, feeRate stays null")
d(A,'R3','server/routes.ts:11838',"R: inside the map under try (server/routes.ts:11761); catch logs and returns 500")
d(A,'R3','server/api/diagnostics/tec-costs.ts:45 server/api/diagnostics/tec-costs.ts:93',"T: synchronous Express handler with no try; the throw goes to Express's default error handler")

# ---------- C3.17#3 ----------
A='C3.17#3'
d(A,'R3','CM:81 CM:83',"T: leaves getFrictionForAssetClass and lands at its callers (C3.17#2 R3)")
d(A,'R5','CM:117',"T: a missing fee row throws at server/services/module-constants-service.ts:497-500 before the object returns","nothing")
d(A,'R5','CM:121',"unreachable from the site: CM:117 (unconditional return)","nothing")

# ---------- C3.17#4 ----------
A='C3.17#4'
d(A,'R3','CM:210',"T: leaves computePairFrictionIndex to SO:1576 (inner try/catch: pairFriction left absent) and VTS:2664 (inside generatePhase10Signal, caught VTS:6394)")
d(A,'R3','server/core/calculations/expectancy.ts:584',"T: leaves evaluateTradeExpectancy to RTB:2405 (rank path, out of getRankedSignals to AEE:7111, caught AEE:7488: no promotion this pass) and AEE:7844 (to processSignal catch AEE:9509)")
d(A,'R3','server/services/telemetry-aggregator.ts:1023',"T: leaves getRankedPairs to server/routes.ts:703 (catch :776) and server/routes.ts:1749 (catch :1799), both 500")
d(A,'R3','server/services/fill-econ-inputs.ts:42',"T: leaves resolveFillEconInputs to RTB:1222 (catch RTB:1241: no decision on price) or AEE:8250 (catch AEE:8251: FILL_ECONOMICS refusal)")
d(A,'R3','server/services/trailing-exit-controller.ts:1124',"T: leaves updatePosition to server/services/tec-evaluator.ts:423 (evaluateTECExit) and on to AEE:5156 (caught AEE:4722 for that position), VTS:4125 (caught VTS:4242) or VTS:4936 (caught VTS:4964)")
d(A,'R3','server/services/vts-runner.ts:2168',"T: leaves generatePhase10Signal, caught at VTS:6394 (warn; strategy skipped)")
d(A,'R3','server/services/vts-runner.ts:5291',"S: caught at VTS:5293; pair friction is returned as undefined")
d(A,'R3','RTB:801',"none: type-only reference (`typeof getCachedCostMetrics`), no call")
d(A,'R3','RTB:815',"T: leaves acquireRefreshedInputs to RTB:1111, caught RTB:1408 (droppedError, row deleted)")
d(A,'R3','SO:1209 SO:2237',"T: leaves buildSizedSignalForStrategy to SO:3781 (quant), SO:2746 (pattern) or active-dispatch.ts:300 (xStock dispatch catch)")
d(A,'R3','SO:3740',"R: inside evaluateSymbol's try; caught at SO:3781 (log, returns the signals collected so far)")
d(A,'R3','server/asset_classes/xstock_spot/eval-cycle.ts:819',"R: caught at eval-cycle.ts:1496; counters.errors++ and logs, this symbol's pass abandoned")
for a in ['C3.17#2','C3.17#4']:
    pass
d(A,'R5','CM:233',"S: an absent crypto spread is DEFAULT_SPREAD seeded by getOrSetCostMetrics (CC:194-197); an absent fee row instead throws at CM:234 (T)","nothing")
for r in ['CM:249','CM:251','CM:253']:
    d(A,'R5',r,"unreachable from the site: CM:233 (the crypto_spot branch at CM:223 returns unconditionally)","nothing")
d(A,'R5','CM:254',"unreachable from the site: CM:233 (unconditional return in the crypto_spot branch)","nothing")

# ---------- C4.1#1 ----------
A='C4.1#1'
AMR_R2=("T: leaves evaluateSignalQuality to R3 (SO:1388 lane: buildSizedSignalForStrategy rejects; RTB:1291 lane: catch RTB:1408)","RTB:1439 deleteRtbSignalsByIds (refresh lane), durable; birth lane ends dropped at SO:3781","log (SO:3790 or RTB:1412) + counter (RTB:1418)")
def amr_r2(a): d(a,'R2','SQE:588',*AMR_R2)
def r3_eval(a):
    d(a,'R3','SQE:805',"T: evaluateSignalBatch rejects to evaluateBatch (SQE:909); no non-test caller of evaluateBatch found (grep server/)")
    d(a,'R3','SQE:895',"T: evaluate rejects to SO:1388 (no try: SO:3781/SO:2746/active-dispatch.ts:300) or RTB:1291 (catch RTB:1408: droppedError, row deleted)")
amr_r2(A); r3_eval(A)
def none4(a,ref,why,sink="SQE:630 (passed = failures.length === 0), decision"):
    d(a,'R4a',ref,"none: "+why,sink,"nothing")
none4(A,'SQE:530',"applyPlanGates never reads chosenNetEv; it appends its own reasons to the same failures array")
none4(A,'SQE:534',"the RegimeWeight check does not read chosenNetEv")
for r in ['SQE:539','SQE:541','SQE:543','SQE:544','SQE:545','SQE:546']:
    none4(A,r,"reads plan/regime/strategy fields, not chosenNetEv; same result with or without it")
none4(A,'SQE:547',"appends an ROI reason computed from entry/target; unaffected by chosenNetEv")
for r in ['SQE:551','SQE:554','SQE:555','SQE:560']:
    none4(A,r,"log content for a low-ROI skip; chosenNetEv not read","contained (terminates at SQE:560: dropped after log)")
for r in ['SQE:590','SQE:592','SQE:593','SQE:594']:
    none4(A,r,"AMR gate inputs (class, strategy, pool, confidence) do not include chosenNetEv")
none4(A,'SQE:597',"appends AMR block reasons, independent of chosenNetEv")
for r in ['SQE:609','SQE:610','SQE:611','SQE:624','SQE:625']:
    none4(A,r,"governance check on strategy/stability, independent of chosenNetEv")
none4(A,'SQE:622',"shadow log of the governance check; chosenNetEv not read","contained (terminates at SQE:622: dropped after log)")
d(A,'R4a','SQE:630',"R: failures holds NetEVMissing (SQE:526), so passed=false","SO:1429 (birth) or RTB:1302 (refresh) reject branch, decision","log (SQE:636) + counter (SO:1392 / RTB:1294)")
d(A,'R4a','SQE:633',"R: reason becomes 'NetEVMissing:' when it is the first failure (log only)","contained (terminates at SQE:636: dropped after log)","log (SQE:636)")
d(A,'R4a','SQE:636',"R: logs FAIL with reason","contained (terminates at SQE:636: dropped after log)","log (SQE:636)")
d(A,'R4a','SQE:642',"R: capture records passed=false, sqeScore=0","server/services/data-aggregator.ts:113 (buffered, flushed to logs/data_aggregates at :135), durable","log (file write, data-aggregator.ts:135)")
d(A,'R4a','SQE:651',"R: trace records passed=false","server/core/diagnostics/trace_service.ts:152 (trace buffer flushed to file when tracing is enabled), durable","log (trace_service.ts:151)")
for r in ['SQE:667','SQE:669','SQE:672','SQE:673']:
    d(A,'R4a',r,"R: returned result has passed=false, failures/reason containing NetEVMissing","SO:1429 (birth) or RTB:1302 (refresh), decision","log (SO:1430 / RTB:1303) + counter (SO:1392 / RTB:1294) + row (SO:1440 / RTB:1314 archive)")
d(A,'R5','SQE:665',"R: returns passed=false with NetEVMissing","log (SQE:636) + counter (SO:1392 / RTB:1294) + row (reject archive SO:1440 / RTB:1314; refresh also deletes the queued row RTB:1439)")
d(A,'R5','SQE:675',"unreachable from the site: SQE:665 (unconditional return)","nothing")

# ---------- C4.1#2 ----------
A='C4.1#2'
ss="contained (terminates at SQE:794: returned to test callers only)"
for r in ['SQE:749','SQE:752','SQE:754','SQE:755','SQE:756','SQE:757','SQE:761','SQE:764','SQE:765']:
    d(A,'R4a',r,"none: does not read chosenNetEv (plan/ROI gates and their logging); the NetEVMissing refusal was already pushed at SQE:745",ss,"nothing")
d(A,'R4a','SQE:773',"R: failures holds NetEVMissing, so passed=false",ss,"counter (SQE:780)")
d(A,'R4a','SQE:776',"R: reason becomes 'NetEVMissing:' when first (log only)",ss,"log (SQE:778)")
d(A,'R4a','SQE:778',"R: logs FAIL",ss,"log (SQE:778)")
for r in ['SQE:784','SQE:786','SQE:792','SQE:793']:
    d(A,'R4a',r,"R: returns passed=false with the NetEVMissing reason",ss,"log (SQE:778) + counter (SQE:780)")
d(A,'R5','SQE:782',"R: returns passed=false with NetEVMissing","log (SQE:778) + counter (SQE:780)")
d(A,'R5','SQE:795',"unreachable from the site: SQE:782 (unconditional return)","nothing")

# ---------- C4.2#1 ----------
A='C4.2#1'
d(A,'R2','SQE:492',"P: does not reject in practice (both reads are caught inside getSQEThresholdsFromConfig, SQE:206 and SQE:240)","contained (terminates at SQE:240: both reads caught, defaults returned)","log (SQE:219 or SQE:241)")
amr_r2(A); r3_eval(A)
d(A,'R4a','SQE:509',"S: finalScore 0 is below the effective minimum, so the shadow branch is taken","SQE:513 emitSqeShadow enqueue, durable","log (SQE:510) + row (switch-on-evidence-sink.ts:95)")
d(A,'R4a','SQE:510',"S: logs would-have-rejected with FinalScore 0.0000","contained (terminates at SQE:510: dropped after log)","log (SQE:510)")
d(A,'R4a','SQE:515',"S: shadow row records final_score 0 and would_have_rejected true","server/services/data-archive/switch-on-evidence-sink.ts:95 enqueueArchiveRow, durable","row (switch-on-evidence-sink.ts:95)")
d(A,'R4a','SQE:556',"S: a low-ROI skip entry records finalScore 0","server/core/logging/skipped-signals-logger.ts:84 (file write), durable","log (skipped-signals-logger.ts:84)")
d(A,'R4a','SQE:636',"S: eval log shows finalScore 0.0000","contained (terminates at SQE:636: dropped after log)","log (SQE:636)")
d(A,'R4a','SQE:643',"S: capture carries finalScore 0","server/services/data-aggregator.ts:113 (buffered, flushed at :135), durable","log (file write, data-aggregator.ts:135)")
d(A,'R4a','SQE:653',"S: trace carries finalScore 0","server/core/diagnostics/trace_service.ts:152 (when tracing is enabled), durable","log (trace_service.ts:151)")
d(A,'R4a','SQE:661',"S: returned metrics.finalScore is 0","contained (terminates at SQE:670: returned metrics; signal-orchestrator and RTB service do not read sqeResult.metrics, grep)","nothing")
d(A,'R5','SQE:665',"S for finalScore (retired gate adds no failure); R for an absent regimeWeight (0 < min pushes a failure at SQE:533-534, passed=false)","log (SQE:636) + counter (SO:1392 / RTB:1294)")
d(A,'R5','SQE:675',"unreachable from the site: SQE:665 (unconditional return)","nothing")

# ---------- C4.2#2 ----------
A='C4.2#2'
d(A,'R1','SQE:492',"P: does not reject in practice (both reads caught inside getSQEThresholdsFromConfig, SQE:206 and SQE:240)","contained (terminates at SQE:240: both reads caught, defaults returned)","log (SQE:219 or SQE:241)")
amr_r2(A); r3_eval(A)
d(A,'R5','SQE:665',"S: the shadow emit (finalScore 0) does not change the return; the finalScore gate is retired (SQE:503-517)","row (shadow row, switch-on-evidence-sink.ts:95) + log (SQE:510)")
d(A,'R5','SQE:675',"unreachable from the site: SQE:665 (unconditional return)","nothing")

# ---------- C4.3#1 ----------
A='C4.3#1'
d(A,'R3','SQE:530',"P: no throw path (the only throwing read is caught at SQE:366); an absent target is pushed to the caller's failures (SQE:351), so passed=false at SQE:630")
d(A,'R3','SQE:749',"P: no throw path (caught at SQE:366); an absent target is pushed to failures (SQE:351), passed=false at SQE:773 (sync variant, test callers only)")
d(A,'R5','SQE:342',"P: planEntry undefined returns null; no plan gate runs and nothing is pushed or tallied","nothing")
d(A,'R5','SQE:396',"R: an absent planTarget with planEntry present pushes InvalidTarget (SQE:350-351) and returns the outcome (an absent planEntry is diverted at SQE:342)","counter (SQE:389 tally) + log (caller logs the failure reason, SO:1430 / RTB:1303)")
d(A,'R5','SQE:397',"unreachable from the site: SQE:396 (unconditional return)","nothing")

# ---------- C4.5 ----------
A='C4.5#1'
d(A,'R3','SQE:205',"S: caught at SQE:206; counter++ and a sampled warn, static SQE_DEFAULT_THRESHOLDS substituted (SQE:226-229)")
d(A,'R5','SQE:82',"T: getCachedNumberRequired throws for a missing row (server/services/module-constants-service.ts:497-500), caught at SQE:206","counter (SQE:216) + log (SQE:219)")
d(A,'R5','SQE:86',"unreachable from the site: SQE:82 (the return is the only statement)","nothing")
A='C4.5#2'
d(A,'R2','SQE:233',"S: caught at SQE:240; warns and falls through to return mcDefaults (SQE:244-247)","SQE:533 (RegimeWeight comparison), decision","log (SQE:241)")
d(A,'R3','SQE:492 SQE:889',None)
d(A,'R3','SQE:492',"P: no rejection in practice (reads caught at SQE:206 and SQE:240); if one escaped it would reach evaluate's callers (SO:1388; RTB:1291, catch RTB:1408)")
d(A,'R3','SQE:889',"P: no rejection in practice (reads caught at SQE:206 and SQE:240); getThresholds has no non-test caller (grep server/)")
d(A,'R3','server/services/data-archive/would-admit-cache.ts:23 server/scripts/diagnostic-11.4G-5.ts:20',"none: import statement only, no call")
d(A,'R3','server/services/data-archive/would-admit-cache.ts:54',"R: .catch at would-admit-cache.ts:59 records the failure time and warns; the stale value or null is served (:66)")
d(A,'R3','server/scripts/diagnostic-11.4G-5.ts:85 server/scripts/diagnostic-11.4G-5.ts:86',"T: loadLiveThresholds rejects up to runNormalizationDiagnostics, which has .catch(console.error) (diagnostic-11.4G-5.ts:398)")
d(A,'R4a','SQE:205',"T: getSQEModuleDefaults throws (missing row), so the assignment does not happen and SQE:226 substitutes (S)","SQE:533 (RegimeWeight comparison, via mcDefaults), decision","counter (SQE:216) + log (SQE:219)")
d(A,'R4a','SQE:226',"S: static mirror values assigned to mcDefaults","SQE:533 (RegimeWeight comparison), decision","counter (SQE:216) + log (SQE:219)")
d(A,'R4a','SQE:236',"S: a missing filters.finalScoreMin falls back to mcDefaults via `||`","SQE:513 emitSqeShadow (finalScore threshold is shadow-only), durable","nothing")
d(A,'R4a','SQE:237',"S: a missing filters.regimeWeightMin falls back to mcDefaults via `||`","SQE:533 (RegimeWeight comparison), decision","nothing")
d(A,'R4a','SQE:245',"S: returns mcDefaults as finalScoreMin (no filters row, or the read threw)","SQE:513 emitSqeShadow (finalScore shadow), durable","nothing")
d(A,'R4a','SQE:246',"S: returns mcDefaults as regimeWeightMin (no filters row, or the read threw)","SQE:533 (RegimeWeight comparison), decision","nothing")
d(A,'R5','SQE:235',"S: missing fields are replaced from mcDefaults","nothing")
d(A,'R5','SQE:244',"S: returns mcDefaults (no row, or the read threw and was caught at SQE:240)","log (SQE:241, only when the read threw)")
d(A,'R5','SQE:248',"unreachable from the site: SQE:244 (every path returns)","nothing")

# ---------- C4.8#1 ----------
A='C4.8#1'
d(A,'R3','SO:1795',"T: called inside the .catch handler at SO:1793; a throw would reject the handler's promise with nothing attached (SO:1793-1796), an unhandled rejection")
d(A,'R4a','x',None)
for r,w in [('RTB:584','queueFailureCount'),('RTB:585','lastQueueFailure')]:
    D[(A,'R4b',r)]=("none: field declaration (initial value), not a runtime read of the recorded failure",f"contained (terminates at {r}: overwritten)","nothing")
D[(A,'R4b','RTB:604')]=("R: the recorded count/last failure is exposed by getQueueFailureStats","contained (terminates at RTB:604: no non-test caller found by grep)","counter (RTB:589, in memory) + log (RTB:596)")
d(A,'R5','RTB:600',"R: the drop is recorded (count, last) and logged; the signal is not retried","log (RTB:596) + counter (RTB:589)")

# ---------- C4.8#2 ----------
A='C4.8#2'
d(A,'R1','SO:1124',"S: caught at SO:1138 (empty catch); stability stays undefined, so the SQE governance gate is skipped","SQE:609 (governance condition), decision","nothing")
d(A,'R1','SO:1378',"S: _birthPriced catches its own read (SO:403-405) and returns {ok:false, reason:ask_read_threw}","SQE:357 (EntryWindow outcome), decision","log (SQE:394) + counter (SQE:389)")
for r in ['SO:1388','SO:1621']:
    d(A,'R1',r,"T: leaves buildSizedSignalForStrategy (R3: SO:3781, SO:2746 or active-dispatch.ts:300); the signal is not queued","contained (terminates at SO:3781 or caller catch: dropped)","log (SO:3790 / SO:2755 / active-dispatch.ts:301) + counter (SO:2754 / active-dispatch.ts:300)")
for r in ['SO:1410','SO:1412']:
    d(A,'R1',r,"R: caught at SO:1424; warns, the lane does not admit and the normal SQE reject runs (fail-closed)","SO:1440 captureArchivedRefusal, durable","log (SO:1425) + row (SO:1440)")
for r in ['SO:1528','SO:1531']:
    d(A,'R1',r,"R: caught at SO:1542; refuses the signal (return null)","SO:1549 return null (never reaches the queue), decision","log (SO:1547) + counter (SO:1548)")
r2_sized(A); r3_sized(A)
d(A,'R5','SO:2296',"P: the queue rejection is handled in .catch (SO:1793-1796) and does not change the return; sizedSignal is returned although the row was not queued","log (RTB:596) + counter (RTB:589)")
d(A,'R5','SO:2297',"unreachable from the site: SO:2296 (unconditional return)","nothing")

# ---------- C5.3#1 ----------
A='C5.3#1'
TH1241=("R: caught at RTB:1241; logs REPRICE_UNRESOLVED, _rpx stays null and the SQE uses the refreshed or stored chosenNetEv","RTB:1279 (chosenNetEv into the SQE), decision","log (RTB:1242)")
TH1408=("T: caught at RTB:1408; logs, counts droppedError and queues the row for delete","RTB:1439 deleteRtbSignalsByIds, durable","log (RTB:1412) + counter (RTB:1418) + row (RTB:1439 delete)")
d(A,'R2','RTB:1226',*TH1241)
d(A,'R2','RTB:1291',*TH1408)
d(A,'R4a','RTB:1191',"S: ask record is {ok:false, reason:'ask_not_supplied'}, so decideRetirement returns unpriced (RPR:56)","RTB:1194 (retire comparison), decision","counter (RTB:1193) + log (RTB:1452)")
d(A,'R4a','RTB:1195',"none: inside the retire branch, not reached because the action is unpriced","contained (terminates at RTB:1194: out of scope)","nothing")
d(A,'R4a','RTB:1209',"R: `_rpAsk.ok` is false so no price-shadow row is written","contained (terminates at RTB:1209: dropped)","nothing")
d(A,'R4a','RTB:1210',"P: _rpPriced = {ok:false, reason} carried into sqeInput.priced","SQE:357 (EntryWindow outcome skip_price_refused), decision","counter (SQE:389) + log (SQE:394)")
d(A,'R4a','RTB:1211',"S: tallied as unpriced in the hourly priced/unpriced record","contained (terminates at RTB:1542: dropped after the hourly log)","counter (RTB:1548) + log (RTB:1542)")
d(A,'R4a','RTB:1220',"R: the at-ask re-price block is skipped, _rpx stays null","RTB:1279 (chosenNetEv falls back to refreshed/stored), decision","nothing")
for r in ['RTB:1231','RTB:1238','RTB:1240']:
    d(A,'R4a',r,"none: inside the block guarded at RTB:1220, not reached","contained (terminates at RTB:1220: out of scope)","nothing")
d(A,'R5','RTB:1207',"diverted at RPR:56 (unpriced returned when the ask is not ok, so the action is never retire at RTB:1194) → takes the continue path at RTB:1209","nothing")
d(A,'R5','RTB:1226',"diverted at RTB:1220 (`if (_rpAsk.ok)` is false, the block is skipped) → continues at RTB:1248","nothing")
d(A,'R5','RTB:1346',"P: the absent ask adds no SQE failure (EntryWindow records skip_price_refused); this exit is taken only if another gate fails","row (RTB:1314 archive, RTB:1439 delete) + counter (RTB:1345) + log (RTB:1303)")
d(A,'R5','RTB:1431',"P: the row is reconfirmed on stored/refreshed economics with consecutiveUnpricedPasses+1 (RTB:1356-1358)","row (RTB:1456 batch update) + log (RTB:1404)")

# ---------- C5.3#2 ----------
A='C5.3#2'
d(A,'R1','RTB:1111',*TH1408)
d(A,'R1','RTB:1226',*TH1241)
d(A,'R1','RTB:1291',*TH1408)
d(A,'R5','RTB:1431',"S: with no priced ask the update writes consecutiveUnpricedPasses+1 instead of lastPricedAt (RTB:1356-1358); row stays reconfirmed","row (RTB:1456) + log (RTB:1404)")

# ---------- C5.3#3 ----------
A='C5.3#3'
d(A,'R3','RTB:57',"none: import statement only, no call")
d(A,'R3','RTB:1191',"T: decideRetirement has no throw of its own; a throw would be caught at RTB:1408 (droppedError, row deleted)")
for r in ['RPR:58','RPR:59','RPR:60','RPR:63','RPR:65']:
    d(A,'R4a',r,"none: not reached when the ask is not ok, because of the unconditional return at RPR:56","contained (terminates at RPR:56: out of scope)","nothing")
d(A,'R5','RPR:56',"R: unpriced with the ask's reason, no retirement decision, breach streak reset (nextBreach null)","counter (RTB:1193) + log (RTB:1452)")
for r in ['RPR:59','RPR:61','RPR:64','RPR:66','RPR:67']:
    d(A,'R5',r,"diverted at RPR:56 (returns unpriced when the ask is not ok) → takes exit at RPR:56","nothing")
d(A,'R5','RPR:68',"unreachable from the site: RPR:67 (every path returns)","nothing")

# ---------- C5.4#1 ----------
A='C5.4#1'
d(A,'R2','RTB:777',"T: leaves acquireRefreshedInputs to RTB:1111 (R3), caught at RTB:1408","RTB:1439 deleteRtbSignalsByIds, durable","log (RTB:1412) + counter (RTB:1418) + row (RTB:1439)")
d(A,'R2','RTB:854',"S: caught at RTB:894; warns, refreshedMT stays null and the gen-time snapshot is kept","RTB:1279 (chosenNetEv into the SQE), decision","log (RTB:895)")
d(A,'R3','RTB:1111',"T: caught at RTB:1408; logs, droppedError counted, row deleted")
for r in ['RTB:776','RTB:777']:
    d(A,'R4a',r,"P: a null class gives {inputs:null, miss:'mce_context_absent'} without computing; a compute miss also passes inputs:null on, making refreshedRegimeWeight null (RTB:924)","RTB:1139 (`refreshedRegimeWeight === null`), decision","log (RTB:1141)")
d(A,'R4a','RTB:779',"R: with absent inputs and a valid class a miss is recorded; a null class records nothing","server/core/metrics/regime-inputs.ts:240 (system alert once misses in window reach the threshold), durable","counter (regime-inputs.ts:231) + row (alert at regime-inputs.ts:240)")
d(A,'R4a','RTB:780',"R: miss recorded for the valid class","server/core/metrics/regime-inputs.ts:240 (alert on threshold), durable","counter (regime-inputs.ts:231) + row (alert at regime-inputs.ts:240)")
d(A,'R5','RTB:854',"S: not an exit of the function (caught at RTB:894); absent inputs force the geometry branch (RTB:794, RTB:808), so it can be reached","log (RTB:895)")
d(A,'R5','RTB:926',"P: returns refreshedRegimeWeight null (RTB:924) and fallback currentVol (RTB:795); caller rejects at RTB:1139","log (RTB:1141)")
d(A,'R5','RTB:927',"unreachable from the site: RTB:926 (unconditional return)","nothing")

# ---------- C5.4#2 ----------
A='C5.4#2'
d(A,'R1','RTB:1111',*TH1408)
d(A,'R2','RTB:1226',*TH1241)
d(A,'R2','RTB:1291',*TH1408)
for r in ['RTB:1164','RTB:1196','RTB:1238','RTB:1242','RTB:1262','RTB:1301','RTB:1303','RTB:1390','RTB:1404','RTB:1412']:
    d(A,'R4a',r,"none: not reached when the weight is null (unconditional return at RTB:1145)","contained (terminates at RTB:1145: out of scope)","nothing")
d(A,'R5','RTB:1145',"R: signal left queued (not deleted, not reconfirmed); latch released at RTB:1429","log (RTB:1140)")
for r in ['RTB:1167','RTB:1207','RTB:1226','RTB:1346','RTB:1431']:
    d(A,'R5',r,"unreachable from the site: RTB:1145","nothing")

# ---------- C5.6 ----------
A='C5.6#1'
d(A,'R3','RTB:2490',"R: false makes the filter callback drop the row from the ranked pool and log it (RTB:2498, RTB:2504)")
d(A,'R5','RTB:2295',"R: returns false for a non-finite entry or stop","log (RTB:2503-2504)")
d(A,'R5','RTB:2297',"diverted at RTB:2295 (returns false for a non-finite entry/stop) → takes exit at RTB:2295","nothing")
d(A,'R5','RTB:2302',"diverted at RTB:2295 (returns false for a non-finite entry/stop) → takes exit at RTB:2295","nothing")
d(A,'R5','RTB:2303',"unreachable from the site: RTB:2302 (unconditional return)","nothing")
A='C5.6#2'
d(A,'R3','server/services/active-execution-engine.ts:7111',"T: caught at AEE:7488; logs 'Error during promotion check', nothing promoted this pass")
d(A,'R4a','RTB:2504',"R: one log line per dropped signal","contained (terminates at RTB:2504: dropped after log)","log (RTB:2504)")
d(A,'R5','RTB:2529',"R: returns the ranked pool without the dropped rows (they are not promoted this pass and stay queued)","log (RTB:2503-2504)")
d(A,'R5','RTB:2530',"unreachable from the site: RTB:2529 (unconditional return)","nothing")
A='C5.6#3'
for r in ['RTB:2491','RTB:2492','RTB:2494','RTB:2498']:
    d(A,'R4a',r,"R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)","contained (terminates at RTB:2504: pushed to _geoDropped, logged, out of scope)","log (RTB:2504)")
d(A,'R5','RTB:2490',"diverted at RTB:2295 (passesGeometryFloor returns false for a non-finite entry/stop) → takes exit at RTB:2499","nothing")
d(A,'R5','RTB:2499',"R: returns false, row excluded from ranking","log (RTB:2504)")
d(A,'R5','RTB:2500',"unreachable from the site: RTB:2499 (unconditional return)","nothing")

A='C3.17#2'
d(A,'R5','CM:81',"T: the returned object takes fees from resolveFeeRates, which throws when a fee row is missing (server/services/module-constants-service.ts:497-500); spread/slippage come from the static CRYPTO_SPOT_FRICTION","nothing")
d(A,'R5','CM:83',"unreachable from the site: CM:81 (sibling case that returns unconditionally)","nothing")
for r in ['CM:90','CM:100','CM:103']:
    d(A,'R5',r,"unreachable from the site: CM:81 (the crypto_spot case returns unconditionally)","nothing")

# R4 out-of-function / Cannot see per anchor
EXTRA={
'C3.15#1':("`_b2Atr` is also recomputed as `marketContext?.atr ?? sizingContext.atr` for the queued metadata (SO:1774 area, `atr:` key) and the reject stamp (SO:1490); downstream reads of that field are not enumerated.","whether sizingContext.atr is ever absent for a given pipe at runtime; the grep reading covers code paths only."),
'C3.17#1':("The cached value is read by getCostMetrics (CC:115) from market-indicators, cost-environment-writer, routes, tec-costs, telemetry-aggregator and fx5-scanner:1796; those reads were not traced.","what the scanners pass when a ticker field is missing or NaN; fee never enters this cache."),
'C3.17#2':("not enumerated","whether Express default handling logs for the two tec-costs handlers."),
'C3.17#3':("not enumerated","whether boot warm-up makes a missing fee row unreachable at runtime."),
'C3.17#4':("not enumerated","test callers are answered as 'test caller' without reading them."),
'C4.1#1':("`passed=false` and `failures` travel to the reject archive rows and counters (SO:1440, RTB:1314); not further enumerated.","whether any consumer reads sqeResult.failures beyond SO/RTB."),
'C4.1#2':("not enumerated","none beyond the grep that found only test callers."),
'C4.2#1':("An absent finalScore is not re-checked elsewhere in this function; values stored on the queued row were not traced.","whether cognitive-tuner reads this result's metrics (it reads a `result.metrics` of its own)."),
'C4.2#2':("not enumerated","whether the archive-row consumer filters on final_score = 0."),
'C4.3#1':("not enumerated","none."),
'C4.5#1':("The substituted thresholds flow through getSQEThresholdsFromConfig to the RegimeWeight gate (SQE:533) and would-admit-cache.","none."),
'C4.5#2':("would-admit-cache serves finalScoreMin to getPaperFinalScoreMinSync (server/services/data-archive/would-admit-cache.ts:46).","none."),
'C4.8#1':("not enumerated","whether anything reads the in-memory counter outside server/ (grep covered server/ only)."),
'C4.8#2':("The queue row is absent, so RTB ranking/promotion never sees the signal; not traced further.","whether observeEntryGateEvaluation 'rtb_error' is persisted."),
'C5.3#1':("consecutiveUnpricedPasses written at RTB:1456 is read elsewhere; not enumerated.","the content of the `asks` map build by the caller (rtb-retirement-ask.ts) was not traced."),
'C5.3#2':("consecutiveUnpricedPasses/lastPricedAt are read by other functions; not enumerated.","the anonymous callback's caller is the group.map at RTB:1051 inside the refresh try (RTB:951, catch RTB:1492)."),
'C5.3#3':("_refreshState.priceBreach (RTB:1192) is read on the next pass (RTB:1191).","none."),
'C5.4#1':("not enumerated","whether computeRefreshRegimeInputs can reject rather than return a miss."),
'C5.4#2':("A null weight also leaves lastRefreshedAt unwritten for the row, so age-based reads elsewhere see it stale; not enumerated.","the callback's caller is the group.map at RTB:1051."),
'C5.6#1':("not enumerated","none."),
'C5.6#2':("The filtered pool also goes to captureShadowPool (RTB:2525), which therefore omits dropped rows.","none."),
'C5.6#3':("not enumerated","the callback is `validSignals.filter` at RTB:2489."),
}

# ---------- apply ----------
lines=open(IN,encoding='utf-8').read().split('\n')
out=[]; anchor=None; block=None; used=set(); missing=[]
def emit_extra():
    if anchor:
        a,b=EXTRA[anchor]
        while out and out[-1]=='': out.pop()
        out.append("R4 out-of-function: "+p(a)); out.append("Cannot see: "+p(b)); out.append('')
for ln in lines:
    if ln.startswith('## '):
        emit_extra(); anchor=ln.split()[1]; block=None
    m=re.match(r'\*\*(R1|R2|R3|R4a|R4b|R5)\b',ln)
    if m: block=m.group(1)
    n=ln.count('___')
    if n and ln.startswith('  - '):
        mm=re.search(r'(server/[^ `]+?:\d+)',ln)
        ref=norm(mm.group(1))
        vals=None
        if block=='R3' and '[test]' in ln:
            vals=('test caller',)
        elif block=='R3' and 'reference, not a call' in ln and '· top level ·' in ln:
            vals=('none: import statement only, no call',)
        else:
            vals=D.get((anchor,block,ref))
        if vals is None or vals==(None,) or len(vals)!=n:
            missing.append((anchor,block,ref,n,vals)); out.append(ln); continue
        used.add((anchor,block,ref))
        parts=ln.split('___')
        s=parts[0]
        for v,pt in zip(vals,parts[1:]): s+=p(v)+pt
        out.append(s)
    else:
        out.append(ln)
emit_extra()
open(OUT,'w',encoding='utf-8',newline='\n').write('\n'.join(out))
print('missing',len(missing))
for x in missing[:80]: print(x)
unused=[k for k,v in D.items() if k not in used and v!=(None,)]
print('unused',unused)
