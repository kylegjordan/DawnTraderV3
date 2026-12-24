# R1 handler table · 66 landing places over 723 items

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 102
LANDS: T → R3 | R: forceClosePosition's catch returns the typed {success:false, error} when no close reason was committed (server/services/active-execution-engine.ts:2447-2449) | P: the same catch, when committedReason is set, returns the same {success:true, committed:true, closeReason} as the try's committed arm (server/services/active-execution-engine.ts:2447-2448, try arm server/services/active-execution-engine.ts:2436-2437) | P: per-position catch in checkOpenPositions logs and the loop continues, for the maker rest-fill and exit calls (server/services/active-execution-engine.ts:4722-4723) | P: _bookOutageHits catch keeps the hit held; it breaks on a DB-connection-class error, otherwise logs (server/services/active-execution-engine.ts:5752-5758) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: forceClosePosition path: committed, decision server/services/active-portfolio-manager.ts:458 (guarded: only a paper xStock close sets committedReason, server/services/active-execution-engine.ts:2423, and guarded is paper xStock, server/services/active-portfolio-manager.ts:397; result.committed reads true, as after a clean commit) [class N mark, committed arm: the value at its first reader is identical to a non-error outcome. R4: the catch path returns success and committed true with the close reason (server/services/active-execution-engine.ts:2447-2449), identical to the try-path return server/services/active-execution-engine.ts:2438-2440 after a clean commit; non-error producers server/services/active-execution-engine.ts:2438-2440 (the clean committed return). Amended per Langston 1585546943885615205 R2. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; was contained at the catch, a class-N contained form reverted under the same ruling; CC-A at the pin]; not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · exit-loop path: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · outage-booking path: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-execution-engine.ts:5760 (outage copy written at server/services/active-execution-engine.ts:5686; it catches its own write failure, server/services/active-execution-engine.ts:5688-5690) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757); counter none added by the handlers
EXCEPTION: E2 server/services/active-execution-engine.ts:6627 · E2 server/services/active-execution-engine.ts:6638 · E2 server/services/active-execution-engine.ts:6810 (durable writes, then later awaited calls such as server/services/active-execution-engine.ts:6655 and server/services/active-execution-engine.ts:6837) · E3 server/services/active-execution-engine.ts:5753 · E4 server/services/active-execution-engine.ts:2441 (the first sink differs by which caller receives the throw)
R4 out-of-function: forceClosePosition's {success:false} is consumed in server/services/active-portfolio-manager.ts:456-462; a throw after a durable close write leaves later steps (slot-count read, delete, logs) undone while the trade row is already closed (server/services/active-execution-engine.ts:6638, server/services/active-execution-engine.ts:6810)
Cannot see: the E1 status of each individual callee (no step-2 callee rows were available); which of the 102 items sit inside an inner try and so land elsewhere

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
items: 1
LANDS: T → R3 | R: the only caller (executeSimulatedTrade, server/services/active-execution-engine.ts:8054, in no try there) lets it reach processSignal's catch, which returns the typed {opened:false, stage:'OTHER', reason, attempted} (server/services/active-execution-engine.ts:9509-9515) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome), then durable write server/services/active-execution-engine.ts:7437 (promotion attempt row)
R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514, i3.attempted was set at server/services/active-execution-engine.ts:7699) + row (server/services/active-execution-engine.ts:7437)
EXCEPTION: no
R4 out-of-function: the outcome reason string is classified in the promotion-outcome-class module from the outcome built at server/services/active-execution-engine.ts:9515; recordDepthGateEvaluation (server/services/active-execution-engine.ts:8053) has already counted the evaluation
Cannot see: nothing further found by grep for another caller of _evaluateOpenDepthGate

## boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
items: 23
LANDS: T → R3 | P: xStock dispatch catch counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301, reached through server/services/signal-orchestrator.ts:601-607 from server/asset_classes/xstock_spot/active-dispatch.ts:296) | S: evaluateSymbol catch records entry-gate evidence and logs, returns the partial signals array (server/services/signal-orchestrator.ts:3781-3793; buildObservedSizedSignal observes and rethrows at server/services/signal-orchestrator.ts:623-625) | P: pattern-loop catch records evidence, counts patternEvalErrors, logs (server/services/signal-orchestrator.ts:2746-2755) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/services/signal-orchestrator.ts:2754 patternEvalErrors, server/asset_classes/xstock_spot/active-dispatch.ts:300 _dispatchErrors)
EXCEPTION: E2 server/services/signal-orchestrator.ts:1793 (queueSQESignal is issued before later steps that can throw) · E4 server/services/signal-orchestrator.ts:3781 (first sink differs by caller: server/services/signal-orchestrator.ts:2459, server/services/signal-orchestrator.ts:2557, server/asset_classes/xstock_spot/active-dispatch.ts:301)
R4 out-of-function: partial evaluateSymbol return skips the closing NetEV pre-filter at server/services/signal-orchestrator.ts:3767-3778 for signals already pushed; _dispatchErrors is read by getXstockActiveDispatchStats in server/asset_classes/xstock_spot/active-dispatch.ts
Cannot see: which of the 23 items can actually reject at run time

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
items: 13
LANDS: T → R3 | P: the per-position catch in checkOpenPositions logs and the loop goes on to the next position (server/services/active-execution-engine.ts:4722-4723) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:4723); + log server/services/active-execution-engine.ts:4745 for a throw from server/services/active-execution-engine.ts:5330 or server/services/active-execution-engine.ts:5444 (counted as invoked at server/services/active-execution-engine.ts:5284 with no outcome arm, so the partition check fires later in the cycle, server/services/active-execution-engine.ts:4743-4745) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:5330 · E2 server/services/active-execution-engine.ts:5444 (updateActiveOpenPosition durable writes before later awaited calls)
R4 out-of-function: the exit-evaluation partition counters tested at server/services/active-execution-engine.ts:4743-4746 can be left unbalanced by a throw inside the evaluation
Cannot see: which of the 13 items are reached before the durable writes on a given tick

## boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317
items: 5
LANDS: T → R3 | P: monitoringCycle's catch logs, writes a best-effort error row to the trade log (its own failure only logged), then finally clears isCycleRunning (server/services/active-execution-engine.ts:2561-2583) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: durable write server/services/active-execution-engine.ts:2568 (createActiveTradeLog)
R6: log (server/services/active-execution-engine.ts:2562) + row (server/services/active-execution-engine.ts:2568; log of a failed write at server/services/active-execution-engine.ts:2580)
EXCEPTION: E2 server/services/active-execution-engine.ts:3334 (_outageCycleTransition can book held hits durably and write the outage file before later calls)
R4 out-of-function: lastEvaluateAt was already set at server/services/active-execution-engine.ts:3319, so it reads as an evaluation that happened
Cannot see: none beyond the single caller found

## boundary checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181
items: 1
LANDS: T → R3 | P: refreshAndRank's catch logs; setRefreshComplete(true) already ran at server/core/rtb/ready_to_buy_service.ts:1487 (server/core/rtb/ready_to_buy_service.ts:1492-1497) | P: the queueSQESignal rejection reaches the orchestrator's .catch, which records evidence and calls recordQueueFailure (server/services/signal-orchestrator.ts:1793-1795, through server/core/rtb/ready_to_buy_service.ts:3112) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: refresh path: contained (terminates at server/core/rtb/ready_to_buy_service.ts:1493: dropped) · queue path: contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-599: in-memory queueFailureCount and lastQueueFailure)
R6: log (server/core/rtb/ready_to_buy_service.ts:1493, server/core/rtb/ready_to_buy_service.ts:596) + counter (server/core/rtb/ready_to_buy_service.ts:589)
EXCEPTION: E4 server/core/rtb/ready_to_buy_service.ts:1490 (two callers with different handling)
R4 out-of-function: state.lastThresholdCheckMs is set before the throwing call (server/core/rtb/tcl_watchdog.ts:199, call at :202), so the debounce read at :195 skips the next check inside the window
Cannot see: getQueueFailureStats readers were not found in production code by grep

## boundary computeContext @ server/services/market-context-engine.ts:1243
items: 1
LANDS: T → R3 | P: eval-cycle catch counts counters.errors, warns, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:417-420) | P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755, call at server/services/signal-orchestrator.ts:2585) | S: evaluateSymbol catch (server/services/signal-orchestrator.ts:3781-3791, call at server/services/signal-orchestrator.ts:2889) | P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/asset_classes/xstock_spot/eval-cycle.ts:419, server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395) + counter (server/asset_classes/xstock_spot/eval-cycle.ts:418, server/services/signal-orchestrator.ts:2754)
EXCEPTION: E4 server/services/signal-orchestrator.ts:2889 (first sink differs by caller)
R4 out-of-function: counters.errors is copied to the scanner diagnostics at server/asset_classes/xstock_spot/scanner.ts:972
Cannot see: whether vts-runner.ts:5875 has a nearer try than the :6394 catch was taken from reading the loop, not proven by a brace match

## boundary computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
items: 1
LANDS: T → R3 | P: evaluateDailyLossBudgetOnClose's catch calls recordEvalFailure, which counts and logs; returns void (server/services/daily-loss-budget.ts:382-383) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/daily-loss-budget.ts:234: in-memory evalFailures map, no production reader found)
R6: log (server/services/daily-loss-budget.ts:235) + counter (server/services/daily-loss-budget.ts:234)
EXCEPTION: no
R4 out-of-function: no daily-loss verdict is evaluated for this close, so the kill switch is not tripped from it (server/services/daily-loss-budget.ts:315-316)
Cannot see: readers of getDailyLossEvalStats outside production code

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
items: 2
LANDS: T → R3 | R: RTB batch refresh catch drops the row (bulkDeletes, droppedError counter) (server/core/rtb/ready_to_buy_service.ts:1408-1420, call at server/core/rtb/ready_to_buy_service.ts:1291) | S: evaluateSymbol catch (server/services/signal-orchestrator.ts:3781-3791, via server/services/signal-orchestrator.ts:1388) | P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755) | P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/core/rtb/ready_to_buy_service.ts:1412, server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/core/rtb/ready_to_buy_service.ts:1418, server/services/signal-orchestrator.ts:2754, server/asset_classes/xstock_spot/active-dispatch.ts:300)
EXCEPTION: E4 server/core/rtb/ready_to_buy_service.ts:1408 (first sink differs by caller)
R4 out-of-function: SignalQualityEvaluator.evaluationCount at server/core/filters/signal_quality_evaluator.ts:897 is not incremented
Cannot see: external callers of evaluateSignalBatch / evaluateBatch found none by grep

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
items: 118
LANDS: T → R3 | R: processSignal's catch returns the typed {opened:false, stage:'OTHER', reason, attempted} (server/services/active-execution-engine.ts:9509-9515, call at server/services/active-execution-engine.ts:9506) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome), then durable write server/services/active-execution-engine.ts:7437 (promotion attempt row)
R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514 when i3.attempted, set at server/services/active-execution-engine.ts:7699) + row (server/services/active-execution-engine.ts:7437)
EXCEPTION: E1 server/services/active-execution-engine.ts:8799 (getVolume catches its own fetch errors) · E2 server/services/active-execution-engine.ts:8273 (shadow archive written before later awaited calls)
R4 out-of-function: i3.attempted (server/services/active-execution-engine.ts:7699) travels back to the caller in the outcome at server/services/active-execution-engine.ts:9515
Cannot see: E1 status of the other callees (no step-2 rows); which of the 118 items sit in inner trys that handle them before the boundary (server/services/active-execution-engine.ts:7755, :8251, :8326, :8803, :9072, :9161)

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
items: 1
LANDS: T → R3 | P: background refresh .catch increments tecRefreshFailCount and logs; stale cache stays (server/services/trailing-exit-controller.ts:316-330, call at server/services/trailing-exit-controller.ts:314) | P: primeOneAssetClass retries a transient error (server/services/trailing-exit-controller.ts:1471-1483) | T: non-transient or exhausted is rethrown (server/services/trailing-exit-controller.ts:1475-1478) | R: primeTECConfig records ready:false and pushes a failure, then throws the aggregate (server/services/trailing-exit-controller.ts:1548-1558, server/services/trailing-exit-controller.ts:1561-1570); server/index.ts:355-358 exits the process [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: background: contained (terminates at server/services/trailing-exit-controller.ts:323: dropped; nothing awaits the raced promise: server/services/trailing-exit-controller.ts:296 tests .has() only, :333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at server/services/trailing-exit-controller.ts:490), so, for a class that has succeeded at least once (the lastSuccess > 0 guard), the staleness ceiling predicate at server/services/trailing-exit-controller.ts:354 later fails the consult closed at server/services/trailing-exit-controller.ts:357-362; a never-primed class is never refreshed (server/services/trailing-exit-controller.ts:294) and fails closed at [TEC_CACHE_MISS_FATAL] instead; an absent write and not the catch's contents) [Langston 1585518742085963777, cites per 1585522800947626026] · boot: decision server/services/trailing-exit-controller.ts:1561 (failures.length), then process.exit at server/index.ts:358 [class N mark, boot retry arm: the value at its first reader is identical to a non-error outcome. R4: after a successful retry the same snapshot, expiry, last-success time and a fail count of 0 are written (server/services/trailing-exit-controller.ts:485-491); non-error producers server/services/trailing-exit-controller.ts:1466 (the first attempt succeeding). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log (server/services/trailing-exit-controller.ts:323, carrying the fail count; server/services/trailing-exit-controller.ts:1479, server/services/trailing-exit-controller.ts:1569, server/index.ts:356-357)
EXCEPTION: E3 server/services/trailing-exit-controller.ts:1474 (retry depends on isTransientError)
R4 out-of-function: tecConfigCache/ExpiresAt are not updated; resolveTECConfig fails closed once older than CONFIG_MAX_STALENESS_MS
Cannot see: the diagnostic route that exposes tecRefreshFailCount was not followed

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
items: 1
LANDS: P: on MoneyHeldUnavailable it warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:280-281) | T: anything else is rethrown (server/asset_classes/xstock_spot/active-dispatch.ts:279) to the dispatch catch, P (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: out of scope; the void-ed call at server/asset_classes/xstock_spot/eval-cycle.ts:1444 discards it) · thrown arm: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped)
R6: log (server/asset_classes/xstock_spot/active-dispatch.ts:280); gap: _dispatched (server/asset_classes/xstock_spot/active-dispatch.ts:297) and _dispatchErrors (server/asset_classes/xstock_spot/active-dispatch.ts:300) do not move, so the refusal is invisible in the counters read by getXstockActiveDispatchStats
EXCEPTION: E3 server/asset_classes/xstock_spot/active-dispatch.ts:279
R4 out-of-function: none: no field is set by the refusal
Cannot see: nothing

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
items: 5
LANDS: P: counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:300-301) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the caller voids the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
R6: log (server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/asset_classes/xstock_spot/active-dispatch.ts:300)
EXCEPTION: E2 server/asset_classes/xstock_spot/active-dispatch.ts:224 · E2 server/asset_classes/xstock_spot/active-dispatch.ts:227 (alert raised before later awaited calls; that arm returns) · E2 server/services/signal-orchestrator.ts:1793 (the signal can be queued inside server/asset_classes/xstock_spot/active-dispatch.ts:296 before a later throw)
R4 out-of-function: _dispatchErrors is read by getXstockActiveDispatchStats and exposed through server/routes.ts
Cannot see: whether any of the alert writes can precede a throw in the same call (the two alert arms return at server/asset_classes/xstock_spot/active-dispatch.ts:229)

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
items: 20
LANDS: P: counts counters.errors, logs, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1497: the pair's remaining work is dropped; counters.errors is only copied to diagnostics at server/asset_classes/xstock_spot/scanner.ts:972 and logged at server/asset_classes/xstock_spot/scanner.ts:1120)
R6: log (server/asset_classes/xstock_spot/eval-cycle.ts:1498) + counter (server/asset_classes/xstock_spot/eval-cycle.ts:1497)
EXCEPTION: E1 server/asset_classes/xstock_spot/eval-cycle.ts:1444 (dispatch never throws) · E1 server/asset_classes/xstock_spot/eval-cycle.ts:1481 (maybeOpenTwin isolates its own failures, per its comment) · E2 server/asset_classes/xstock_spot/eval-cycle.ts:655 · E2 server/asset_classes/xstock_spot/eval-cycle.ts:1393 (archive and VTS open are written before later calls)
R4 out-of-function: a throw after server/asset_classes/xstock_spot/eval-cycle.ts:1393 leaves the VTS trade open while counters.tradesOpened (server/asset_classes/xstock_spot/eval-cycle.ts:1469) is not incremented
Cannot see: whether archiveSignalEval and emitAblationRecord can throw synchronously

## catch server/asset_classes/xstock_spot/eval-cycle.ts:670
items: 3
LANDS: P: the reject-archive record is simply absent; archive-failure counter up, then continue (server/asset_classes/xstock_spot/eval-cycle.ts:670-671)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:670: counter)
R6: counter + log (server/asset_classes/xstock_spot/eval-cycle.ts:670, server/asset_classes/xstock_spot/scanner.ts:1117)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/fill-safety-config.ts:101
items: 1
LANDS: P: sets value=null, the same as the missing-keys arm, then caches it for 5 s (server/asset_classes/xstock_spot/fill-safety-config.ts:101-105; normal arm :91) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: dispatch path: decision server/asset_classes/xstock_spot/active-dispatch.ts:202 · archiver path: decision server/services/passive-archive/equity-spot-archiver.ts:644
R6: log (server/asset_classes/xstock_spot/fill-safety-config.ts:102) + counter (server/asset_classes/xstock_spot/active-dispatch.ts:203 _configClosedSkips) + row (server/services/passive-archive/equity-spot-archiver.ts:645, stall-config-missing alert)
EXCEPTION: E4 server/asset_classes/xstock_spot/active-dispatch.ts:202 (first sink differs by caller)
R4 out-of-function: peekXstockFillSafetyConfigCached returns the cached null to a records-only reader (server/asset_classes/xstock_spot/fill-safety-config.ts:64-66)
Cannot see: other callers of resolveXstockFillSafetyConfig beyond the two found

## catch server/asset_classes/xstock_spot/scanner.ts:1156
items: 49
LANDS: P: records lastError, lastErrorAt and errorCount, logs; finally clears isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1164) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: reaches getMarketIndicators: a throw before server/asset_classes/xstock_spot/scanner.ts:958 skips the rest of the cycle, so the xStock global DBS snapshot is not republished and server/services/market-indicators.ts:520-523 reads the previous one, with its old isStale flag (its age in seconds is still computed from snapshotTime, :523); the decision downstream is not traced. The diag fields at server/asset_classes/xstock_spot/scanner.ts:1158-1160 are diagnostics only [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1158-1160: diagnostic fields, read by the diagnostics route server/routes.ts:7889; no gate reads them)]
R6: log (server/asset_classes/xstock_spot/scanner.ts:1161) + counter (server/asset_classes/xstock_spot/scanner.ts:1160)
EXCEPTION: E2 server/asset_classes/xstock_spot/scanner.ts:947 (VTS opens and DBS store writes happen per symbol before later awaited calls)
R4 out-of-function: lastCycleEvalCounters and the lifetime accumulator (server/asset_classes/xstock_spot/scanner.ts:972 onward) are not updated for a cycle that threw before them
Cannot see: which item of the 49 throws after which write

## catch server/asset_classes/xstock_spot/scanner.ts:716
items: 8
LANDS: P: depth map stays empty, so every pair carries the -1 no-depth marker; cycle continues (server/asset_classes/xstock_spot/scanner.ts:716-721)
SINK: decision server/asset_classes/xstock_spot/scanner.ts:729 (friction samples recorded with -1 depth) [class N mark: the value at its first reader is identical to a non-error outcome. R4: the depth map stays empty or partial, so the -1 sentinel at server/asset_classes/xstock_spot/scanner.ts:720; non-error producers server/asset_classes/xstock_spot/scanner.ts:701-706 (no row for a symbol) and server/asset_classes/xstock_spot/scanner.ts:712-713 (no usable depth, stored as -1). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/asset_classes/xstock_spot/scanner.ts:720)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/scanner.ts:776
items: 16
LANDS: P: warns and keeps minOhlcHistoryBars=24, the same value the normal invalid-value arm leaves (server/asset_classes/xstock_spot/scanner.ts:776-777; normal arm server/asset_classes/xstock_spot/scanner.ts:775) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/asset_classes/xstock_spot/scanner.ts:849 (ohlc.length < minOhlcHistoryBars in the DBS pre-loop)
R6: log (server/asset_classes/xstock_spot/scanner.ts:777)
EXCEPTION: no
R4 out-of-function: the same value is read again in the eval loop at server/asset_classes/xstock_spot/scanner.ts:912
Cannot see: whether getConstant catches internally

## catch server/core/rtb/ready_to_buy_service.ts:1241
items: 1
LANDS: P: logs REPRICE_UNRESOLVED; _rpx stays null, the same as the no-ask arm (server/core/rtb/ready_to_buy_service.ts:1241-1243) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/core/rtb/ready_to_buy_service.ts:1291 (SQE evaluate; chosenNetEv falls back to the stored or re-decided value at server/core/rtb/ready_to_buy_service.ts:1279-1280)
R6: log (server/core/rtb/ready_to_buy_service.ts:1242)
EXCEPTION: no
R4 out-of-function: none found: _rpx is local to the refresh pass
Cannot see: later reads of _rpx after server/core/rtb/ready_to_buy_service.ts:1291 were not enumerated beyond the SQE input

## catch server/core/rtb/ready_to_buy_service.ts:1408
items: 3
LANDS: R: refuses the row: adds it to bulkDeletes, counts droppedError and expiredCount, logs; finally keeps its refreshing latch (server/core/rtb/ready_to_buy_service.ts:1408-1429) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 (deleteRtbSignalsByIds)
R6: log (server/core/rtb/ready_to_buy_service.ts:1412) + counter (server/core/rtb/ready_to_buy_service.ts:1418, server/core/rtb/ready_to_buy_service.ts:1420)
EXCEPTION: E2 server/core/rtb/ready_to_buy_service.ts:1209 (price shadow archive written before later awaited calls) · E4 server/core/rtb/ready_to_buy_service.ts:1429 (the finally reads bulkDeletes, set only by the catch or the earlier refusal arms)
R4 out-of-function: expiredCount reaches recordRTBRefresh at server/core/rtb/ready_to_buy_service.ts:1484
Cannot see: which other writes precede the throw on the sided path

## catch server/services/active-execution-engine.ts:3328
items: 5
LANDS: S: the last good position list is put into openPositions as if read, with positionsReadFailed=true (server/services/active-execution-engine.ts:3331-3332) | P: returns void when there is no good list yet (server/services/active-execution-engine.ts:3330) | T: a non-outage error is rethrown (server/services/active-execution-engine.ts:3270) to monitoringCycle's catch, P (server/services/active-execution-engine.ts:2561-2580) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: S arm: decision server/services/active-execution-engine.ts:3297 (if outage), then durable write server/services/active-execution-engine.ts:3302 (_writeOutagePositionsFile) on the first outage cycle · P arm: contained (terminates at server/services/active-execution-engine.ts:3330: out of scope) · T arm: durable write server/services/active-execution-engine.ts:2568
R6: log (server/services/active-execution-engine.ts:3285 or server/services/active-execution-engine.ts:3301; thrown arm server/services/active-execution-engine.ts:2562) + row (server/services/active-execution-engine.ts:2568 on the thrown arm)
EXCEPTION: E3 server/services/active-execution-engine.ts:3329 (branches on the error class at server/services/active-execution-engine.ts:3270)
R4 out-of-function: outageCycle and outageSince are set (server/services/active-execution-engine.ts:3293, server/services/active-execution-engine.ts:3299) and read by the exit paths
Cannot see: nothing

## catch server/services/active-execution-engine.ts:3730
items: 2
LANDS: P: the hollow-book alert is not raised; logs and carries on to record the yield event (server/services/active-execution-engine.ts:3730-3733)
SINK: contained (terminates at server/services/active-execution-engine.ts:3731: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:3731)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:4166
items: 1
LANDS: P: classifies the reason, counts, records the price skip and continues, the same steps as the non-throwing skip arm (server/services/active-execution-engine.ts:4166-4175; normal arm server/services/active-execution-engine.ts:4117-4120) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:2617 (pending maker: shouldPersistPaperMakerRefusal) then durable write server/services/active-execution-engine.ts:2626 [cite corrected from :2628, the rejection handler's warn line; CC-A at the pin 2026-12-24]; otherwise decision server/services/active-execution-engine.ts:1510 (skip streak against threshold)
R6: log (server/services/active-execution-engine.ts:4171) + counter (server/services/active-execution-engine.ts:4170, server/services/active-execution-engine.ts:4172) + row (price-skip alert from _recordPriceSkip when the streak crosses, server/services/active-execution-engine.ts:1510)
EXCEPTION: no
R4 out-of-function: _priceSkipStreak and _priceSkipReasons are updated (server/services/active-execution-engine.ts:1451-1455)
Cannot see: nothing

## catch server/services/active-execution-engine.ts:4722
items: 16
LANDS: P: logs and the loop continues with the next position (server/services/active-execution-engine.ts:4722-4723) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:4723)
EXCEPTION: E2 server/services/active-execution-engine.ts:5330 (durable writes from checkExitConditions and the close can precede the throwing call)
R4 out-of-function: the exit-evaluation partition test at server/services/active-execution-engine.ts:4743-4746 can flag the unbalanced counts
Cannot see: which of the 16 items run before the first durable write

## catch server/services/active-execution-engine.ts:6074
items: 6
LANDS: P: on FeeUnpricedError it logs, counts the close refusal and returns void (server/services/active-execution-engine.ts:6076-6078) | T: anything else is rethrown (server/services/active-execution-engine.ts:6075) out of _closePositionBody, to its callers: R (server/services/active-execution-engine.ts:2447-2449), P (server/services/active-execution-engine.ts:4722-4723), P (server/services/active-execution-engine.ts:5752-5758) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: FeeUnpriced arm: decision server/services/active-execution-engine.ts:5601 (flatten or first streak), then durable write server/services/active-execution-engine.ts:5604 (alert) · thrown arm: as section 1
R6: log (server/services/active-execution-engine.ts:6076) + counter (server/services/active-execution-engine.ts:5596 _closeRefusalStreak) + row (server/services/active-execution-engine.ts:5604 alert)
EXCEPTION: E3 server/services/active-execution-engine.ts:6075
R4 out-of-function: forceClosePosition returns {success:true} after this void return (server/services/active-execution-engine.ts:2436-2438), so a refused flatten reads as a success to server/services/active-portfolio-manager.ts:462
Cannot see: nothing

## catch server/services/active-execution-engine.ts:6781
items: 3
LANDS: P: the outcome-feedback update is skipped, the store keeps its prior value; logs and the close continues (server/services/active-execution-engine.ts:6781-6786)
SINK: durable: the outcome-feedback EMA store keeps no update from this close (server/services/active-execution-engine.ts:6754 updateEma not reached), read by later signal evaluation (server/core/metrics/outcome-feedback-store.ts:447) [class N mark, feedback arm: the value at its first reader is identical to a non-error outcome. R4: the store is left as a close that skips the update by design leaves it; non-error producers server/services/active-execution-engine.ts:6738 false on a learn-excluded close (the flatten fence); the missing-config arm (server/services/active-execution-engine.ts:6742) and the no-regimeAtOpen arm are not counted. Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin] [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:6782)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6804
items: 1
LANDS: P: trailing state is left in memory; logs and the close continues (server/services/active-execution-engine.ts:6804-6806)
SINK: durable: the position's trailing state is not cleared (server/services/trailing-exit-controller.ts:1644-1661 not reached or stopped before the delete at :1657), so it stays in the persisted trailing-state map and, for a TRAILING_TAKE position, the concurrent-moonbag count can stay raised, read by the moonbag cap test server/services/trailing-exit-controller.ts:536-542 [pass 3 re-trace, Langston 1585546943885615205 R1, pass 3; failure-only value, so no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:6805: dropped)] [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:6805)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6831
items: 1
LANDS: P: records deleteError, logs and goes on (server/services/active-execution-engine.ts:6831-6833) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: durable: the active_open_positions row survives (server/services/active-execution-engine.ts:6810 delete failed) after the close record was written; the next monitor cycle reads the surviving position (loop server/services/active-execution-engine.ts:3435) and its close is refused with a critical alert (server/services/active-execution-engine.ts:6212-6217, reader-traced) [pass 3 re-trace, Langston 1585546943885615205 R1, pass 3; failure-only value, so no mark; CC-A at the pin; was: contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265: dropped)]
R6: counter + log (server/services/active-execution-engine.ts:6833; counter at server/services/aj19b-lifecycle-diagnostic.ts:255/:265 when enabled)
EXCEPTION: no
R4 out-of-function: the delete did not happen: the active_open_positions row survives, and slotCountAfter at server/services/active-execution-engine.ts:6837 counts it
Cannot see: nothing

## catch server/services/active-execution-engine.ts:6871
items: 1
LANDS: P: the diagnostic close record is missing; logs and continues (server/services/active-execution-engine.ts:6871-6873)
SINK: contained (terminates at server/services/active-execution-engine.ts:6872: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:6872)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7088
items: 4
LANDS: R: types the failure into slotReadFail, the path halts the promotion pass and returns (server/services/active-execution-engine.ts:7088-7098) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7091, then decision server/services/active-execution-engine.ts:7009 (streak against PROMOTION_GLOBAL_ALERT_PASSES), then durable write server/services/active-execution-engine.ts:7019 (alert)
R6: log (server/services/active-execution-engine.ts:7092, server/services/active-execution-engine.ts:7097) + counter (server/services/active-execution-engine.ts:7036 restoredGlobal) + row (server/services/active-execution-engine.ts:7019 alert after the streak)
EXCEPTION: no
R4 out-of-function: promotionGlobalStreak (server/services/active-execution-engine.ts:7008) carries the cause to later passes; the finally at server/services/active-execution-engine.ts:7490-7499 releases the latch
Cannot see: nothing

## catch server/services/active-execution-engine.ts:7198
items: 4
LANDS: R: types globalCause='guardrail_read' and the pass returns before any claim (server/services/active-execution-engine.ts:7198-7207) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7202, then decision server/services/active-execution-engine.ts:7009 (streak), then durable write server/services/active-execution-engine.ts:7019
R6: log (server/services/active-execution-engine.ts:7205, server/services/active-execution-engine.ts:7206) + counter (server/services/active-execution-engine.ts:7036) + row (server/services/active-execution-engine.ts:7019 alert after the streak)
EXCEPTION: no
R4 out-of-function: promotionGlobalStreak (server/services/active-execution-engine.ts:7008)
Cannot see: nothing

## catch server/services/active-execution-engine.ts:7269
items: 2
LANDS: P: warns and promotion continues without the AMR re-check (server/services/active-execution-engine.ts:7269-7270) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision: the candidate goes on to the pre-claim gate and the claim server/services/active-execution-engine.ts:7399, as when the AMR gate allows it [class N mark, gate-error arm: the value at its first reader is identical to a non-error outcome. R4: the catch, reachable only through a failed dynamic import at server/services/active-execution-engine.ts:7256 (evaluateAmrGates cannot throw: its own catch fails closed under enforce, server/core/governance/amr-gates.ts:173-180), logs and falls through (server/services/active-execution-engine.ts:7269-7271), the same continuation as gate.allowed true (server/services/active-execution-engine.ts:7264-7268 not taken); non-error producers server/core/governance/amr-gates.ts:114-116 (flag disabled: allowed, skipped; cite corrected per Langston 1585553879305556071 R2) and the shadow evaluation, allowed true by design (server/core/governance/amr-gates.ts:103). Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin] [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:7270)
EXCEPTION: no
R4 out-of-function: none found: no deferred count is bumped
Cannot see: whether evaluateAmrGates writes a shadow ledger before throwing

## catch server/services/active-execution-engine.ts:7336
items: 1
LANDS: R: types a guardrail_read global refusal, sets passFaultStop and breaks (server/services/active-execution-engine.ts:7336-7339) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7009 (streak, reached through server/services/active-execution-engine.ts:7486), then durable write server/services/active-execution-engine.ts:7019
R6: log (server/services/active-execution-engine.ts:7039 first occurrence, server/services/active-execution-engine.ts:7487 summary) + counter (server/services/active-execution-engine.ts:7036) + row (server/services/active-execution-engine.ts:7019 alert after the streak)
EXCEPTION: no
R4 out-of-function: passFaultStop=true makes server/services/active-execution-engine.ts:7486 settle the streaks as not walked
Cannot see: nothing

## catch server/services/active-execution-engine.ts:7488
items: 5
LANDS: P: logs; finally releases the latch and may re-run (server/services/active-execution-engine.ts:7488-7499) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7492 (admittingRun === this.paperEntryRun) [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the run and the latch are untouched at server/services/active-execution-engine.ts:7489; non-error producers normal completion after server/services/active-execution-engine.ts:7487 and the early returns server/services/active-execution-engine.ts:7068, server/services/active-execution-engine.ts:7105, server/services/active-execution-engine.ts:7115. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:7489)
EXCEPTION: E2 server/services/active-execution-engine.ts:7437 (durable promotion rows and parks happen per candidate before later awaited calls)
R4 out-of-function: settlePromotionGlobalStreaks (server/services/active-execution-engine.ts:7486) and the summary line are skipped
Cannot see: which of the 5 items throws after which write

## catch server/services/active-execution-engine.ts:7755
items: 14
LANDS: P: the rejection log row is missing; logs and returns the same GUARDRAIL_BLOCK refusal (server/services/active-execution-engine.ts:7755-7764)
SINK: decision server/services/active-execution-engine.ts:7422 [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the same outcome is returned as when the write succeeds at the catch at server/services/active-execution-engine.ts:7755; non-error producers the successful write, then the same return. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:7756)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8326
items: 10
LANDS: R: on FeeUnpricedError returns the typed {opened:false, stage:'FEE_UNPRICED'} (server/services/active-execution-engine.ts:8328-8331) | T: anything else is rethrown (server/services/active-execution-engine.ts:8327) to processSignal's catch, R (server/services/active-execution-engine.ts:9509-9515) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome), both arms, then durable write server/services/active-execution-engine.ts:7437
R6: log (server/services/active-execution-engine.ts:8329; thrown arm server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:8330; thrown arm server/services/active-execution-engine.ts:9514) + row (server/services/active-execution-engine.ts:7437)
EXCEPTION: E3 server/services/active-execution-engine.ts:8327
R4 out-of-function: the outcome stage is read by writePromotionAttemptRow (call at server/services/active-execution-engine.ts:7512)
Cannot see: nothing

## catch server/services/active-execution-engine.ts:8454
items: 7
LANDS: P: the reject-archive record is missing; logs and returns the same ENTRY_GEOMETRY refusal (server/services/active-execution-engine.ts:8454-8458)
SINK: decision server/services/active-execution-engine.ts:7422 [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the same outcome is returned as when the write succeeds at the catch at server/services/active-execution-engine.ts:8454; non-error producers the successful write, then the same return. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log + counter (server/services/active-execution-engine.ts:8456, server/services/active-execution-engine.ts:8445)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8475
items: 7
LANDS: P: the reject-archive record is missing; logs and returns the same ENTRY_WINDOW refusal (server/services/active-execution-engine.ts:8475-8478)
SINK: decision server/services/active-execution-engine.ts:7422 [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the same outcome is returned as when the write succeeds at the catch at server/services/active-execution-engine.ts:8475; non-error producers the successful write, then the same return. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log + counter (server/services/active-execution-engine.ts:8476, server/services/active-execution-engine.ts:8466)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8559
items: 7
LANDS: P: the reject-archive record is missing; warns, then records open-failed and returns DUP_POSITION (server/services/active-execution-engine.ts:8559-8563)
SINK: decision server/services/active-execution-engine.ts:7422 [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the same outcome is returned as when the write succeeds at the catch at server/services/active-execution-engine.ts:8559; non-error producers the successful write, then the same return. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log + counter (server/services/active-execution-engine.ts:8560, server/services/active-execution-engine.ts:8562)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8670
items: 14
LANDS: P: ratio stamp stays empty, NULL columns recorded, open proceeds (server/services/active-execution-engine.ts:8670-8672)
SINK: durable server/services/active-execution-engine.ts:8682
R6: log + row (server/services/active-execution-engine.ts:8671, server/services/active-execution-engine.ts:8682)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8803
items: 5
LANDS: P: warns; volume24h=0 and volumeBucket='Very Low' stay, the same values the no-data arms of getVolume return (server/services/active-execution-engine.ts:8803-8804; server/services/market-volume-cache.ts:155-176) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A] [UNREACHABLE: getVolume cannot throw. Refusals return at server/services/market-volume-cache.ts:111 and :114, values at :120, :127, :136, fetchFromKraken catches everything at server/services/market-volume-cache.ts:175-178 and returns setVolume(key,0), and the helpers it calls are synchronous and throwless (server/services/market-volume-cache.ts:51-95); the header states it at server/services/market-volume-cache.ts:104. Recorded on the R4 output as an unreachable handler; an OBJ-6 fix-on-find candidate inside this batch. The real identity (a genuine zero and a no-data zero write the same volume24h 0 and Very Low to server/services/active-execution-engine.ts:8811) belongs to the pool fallback at server/services/active-execution-engine.ts:8780-8807. Langston 1585539380389347391 R4; CC-A at the pin]
SINK: durable write server/services/active-execution-engine.ts:8811 (createActiveOpenPosition, volume fields server/services/active-execution-engine.ts:8827-8828)
R6: log (server/services/active-execution-engine.ts:8804)
EXCEPTION: E1 server/services/active-execution-engine.ts:8799 (getVolume catches its own fetch errors and returns a zero entry)
R4 out-of-function: the stored volume24h/volumeBucket columns are read later by position views
Cannot see: nothing (see the UNREACHABLE note on LANDS)

## catch server/services/active-execution-engine.ts:9161
items: 5
LANDS: P: after the open is counted, returns {opened:true, tradeId, audit} with postOpenError (server/services/active-execution-engine.ts:9162-9165) | R: before that, returns the typed {opened:false, stage:'TRADE_INSERT_ERROR'} (server/services/active-execution-engine.ts:9168-9173) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome), both arms; then durable server/services/active-execution-engine.ts:7428 (finalizePromotion; on the P arm the OPENED verdict deletes the queue row, server/core/rtb/ready_to_buy_service.ts:2002) and durable write server/services/active-execution-engine.ts:7437 (P arm: postOpenError into error_text, server/services/active-execution-engine.ts:635) [P arm, class N mark: the value at its first reader is identical to a non-error outcome. R4: server/services/active-execution-engine.ts:9165 returns opened true with postOpenError, and classifyOpenOutcome returns OPENED off o.opened alone (server/services/promotion-outcome-class.ts:153), so server/services/active-execution-engine.ts:7422 reads a clean open; the verdict is blind to postOpenError by design (server/services/active-execution-engine.ts:9163); non-error producer server/services/active-execution-engine.ts:9160 (the clean open). The arm ships whichever audit was current: a throw inside server/services/active-execution-engine.ts:9141-9148 returns the server/services/active-execution-engine.ts:9093 version, so portfolio_value and the feed readings are absent from the attempt row without a trace. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R2; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:9164 or server/services/active-execution-engine.ts:9168) + counter (server/services/active-execution-engine.ts:9172 on the R arm) + row (server/services/active-execution-engine.ts:7437; postOpenError copied into error_text at server/services/active-execution-engine.ts:635)
EXCEPTION: E2 server/services/active-execution-engine.ts:8811 (position and trade rows written before later awaited calls; the branch is chosen by _openedTradeId) · E4 server/services/active-execution-engine.ts:9162
R4 out-of-function: finally at server/services/active-execution-engine.ts:9174-9175 settles the paper entry publication
Cannot see: nothing

## catch server/services/active-execution-engine.ts:9365
items: 2
LANDS: P: warns; strategyMode and modeOverlay keep their interim values (a throw in getModeOverlayForClass would leave strategyMode set and the overlay null) (server/services/active-execution-engine.ts:9365-9367) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:9393 (AMR execution-entry gate); the posture value itself first reaches the stop/target multipliers at server/services/active-execution-engine.ts:9425 and then decision server/services/active-execution-engine.ts:7700 [class N mark: the value at its first reader is identical to a non-error outcome. R4: strategyMode and modeOverlay keep the no-posture values at server/services/active-execution-engine.ts:9366; non-error producers server/services/active-execution-engine.ts:9360 (getActiveModeForClass returns null). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:9366)
EXCEPTION: no
R4 out-of-function: recordModeExecutionForClass at server/services/active-execution-engine.ts:9500 counts the interim or partial strategyMode
Cannot see: whether getModeOverlayForClass can throw

## catch server/services/active-execution-engine.ts:9381
items: 1
LANDS: P: same-class count stays undefined, so the slot-cap gate is skipped; warns and continues (server/services/active-execution-engine.ts:9381-9383, server/core/governance/amr-gates.ts:167)
SINK: decision server/services/active-execution-engine.ts:9391
R6: log (server/services/active-execution-engine.ts:9382)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9509
items: 3
LANDS: R: returns the typed {opened:false, stage:'OTHER', reason, attempted} (server/services/active-execution-engine.ts:9509-9515) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome), then durable write server/services/active-execution-engine.ts:7437
R6: log (server/services/active-execution-engine.ts:9510) + counter (server/services/active-execution-engine.ts:9514 when i3.attempted) + row (server/services/active-execution-engine.ts:7437)
EXCEPTION: E2 server/services/active-execution-engine.ts:9506 (executeSimulatedTrade writes durable rows before later awaited calls)
R4 out-of-function: recordModeExecutionForClass at server/services/active-execution-engine.ts:9500 may already have counted
Cannot see: nothing

## catch server/services/daily-loss-budget.ts:382
items: 1
LANDS: P: recordEvalFailure counts and logs; returns void (server/services/daily-loss-budget.ts:382-384) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/daily-loss-budget.ts:234: in-memory evalFailures, no production reader found)
R6: log (server/services/daily-loss-budget.ts:235) + counter (server/services/daily-loss-budget.ts:234)
EXCEPTION: no
R4 out-of-function: no kill verdict is applied for this close
Cannot see: whether writes inside the try precede the throwing call on the warn path

## catch server/services/fx5-scanner.ts:1806
items: 28
LANDS: P: logs and returns null, the same value the no-filters arm returns (server/services/fx5-scanner.ts:1806-1808; normal arm server/services/fx5-scanner.ts:661) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision: a throw before server/services/fx5-scanner.ts:1687 skips updateCurrentBatch, so the previous scan batch stays in currentBatch, which carries no age (server/services/fx5-scanner.ts:1844-1846); VTS takes it as its pool when it holds at least 10 pairs (server/services/vts-runner.ts:3310-3312). The null itself is discarded (server/services/fx5-scanner.ts:581, :586, :621). Every listed call (658-821) is before 1687; a throw after it skips the pool, stage-3 and scan-completion writes instead (not traced) [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/services/fx5-scanner.ts:591: the scan promise's value is discarded; the initial call at server/services/fx5-scanner.ts:621 ignores it too)]
R6: log (server/services/fx5-scanner.ts:1807)
EXCEPTION: E2 server/services/fx5-scanner.ts:1408 (the active filter pool, a decision input, is written before later awaited calls)
R4 out-of-function: the 24h window and scan-completion records (server/services/fx5-scanner.ts:1726, server/services/fx5-scanner.ts:1749) are skipped when the throw is before them
Cannot see: which of the 28 items fall before server/services/fx5-scanner.ts:1408

## catch server/services/fx5-scanner.ts:693
items: 6
LANDS: P: logs, sets contextFailed=true and leaves earlyContext null; isPassiveLearningMode becomes false, the same value the engine-active arm gives (server/services/fx5-scanner.ts:693-700) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/fx5-scanner.ts:706 (if isPassiveLearningMode)
R6: log (server/services/fx5-scanner.ts:694, server/services/fx5-scanner.ts:701)
EXCEPTION: no
R4 out-of-function: earlyContext stays null, so server/services/fx5-scanner.ts:1145 reads isEngineActive=false and server/services/fx5-scanner.ts:1158 makes the crypto active pool ineligible for this cycle, although server/services/fx5-scanner.ts:700 treated the scan as active
Cannot see: nothing

## catch server/services/fx5-scanner.ts:917
items: 2
LANDS: P: the symbol gets no entry in the OHLC map; loop continues silently (server/services/fx5-scanner.ts:917-919)
SINK: decision server/services/fx5-scanner.ts:1043 [class N mark: the value at its first reader is identical to a non-error outcome. R4: no OHLC entry for the symbol at server/services/fx5-scanner.ts:917-919; non-error producers server/services/fx5-scanner.ts:892 (skipped for missing metrics) and server/services/fx5-scanner.ts:896 (OHLC absent or under 10 bars). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/fx5-scanner.ts:921, count only)
EXCEPTION: no

## catch server/services/fx5-scanner.ts:956
items: 2
LANDS: P: the pattern-only symbol gets no entry in the OHLC map; loop continues silently (server/services/fx5-scanner.ts:956-958)
SINK: decision server/services/fx5-scanner.ts:1190 [class N mark: the value at its first reader is identical to a non-error outcome. R4: no OHLC entry at server/services/fx5-scanner.ts:956-958; non-error producers server/services/fx5-scanner.ts:936 (OHLC absent or under 10 bars). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/fx5-scanner.ts:960, count only)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1138
items: 9
LANDS: P: regime stability stays undefined, so the SQE stability gate is skipped (server/services/signal-orchestrator.ts:1122, server/services/signal-orchestrator.ts:1138)
SINK: contained (terminates at server/core/filters/signal_quality_evaluator.ts:609: an undefined regimeStability makes the test false and the governance gate is skipped; even entered, the one call server/services/signal-orchestrator.ts:1388 passes gateShadowMode true, so the only reachable arm is the shadow log server/core/filters/signal_quality_evaluator.ts:622, failures is untouched and passed at server/core/filters/signal_quality_evaluator.ts:630 is byte-identical) [CONTINGENT ON CONFIG, NOT STRUCTURAL: gateShadowMode is the standing Kyle decision #514 (server/core/filters/signal_quality_evaluator.ts:614-620); if it is turned live this sink becomes decision server/core/filters/signal_quality_evaluator.ts:609 then failures.push at server/core/filters/signal_quality_evaluator.ts:624. regimeStability is read only at server/core/filters/signal_quality_evaluator.ts:609, :611, :622, :624, :625; the confidence floor the server/services/signal-orchestrator.ts:1366 comment names was deleted (server/core/filters/signal_quality_evaluator.ts:568-578), so that comment is stale. Was decision server/core/filters/signal_quality_evaluator.ts:609; Langston 1585539380389347391 R3; CC-A at the pin]
R6: nothing (server/services/signal-orchestrator.ts:1138, empty handler)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1424
items: 16
LANDS: P: the lane throw writes nothing; _exploAdmit stays at its null initialiser (server/services/signal-orchestrator.ts:1407; it is written only on d.admit at :1418), and the consumer's presence test !_exploAdmit at :1429 takes the reject branch that !sqeResult.passed already entailed before the try (server/services/signal-orchestrator.ts:1408, :1424-1429)
SINK: decision server/services/signal-orchestrator.ts:1429 [class N mark: the value at its first reader is identical to a non-error outcome. R4: _exploAdmit stays at its initial null (so:1407) at server/services/signal-orchestrator.ts:1425; non-error producers server/services/signal-orchestrator.ts:1408 (not paper), server/services/signal-orchestrator.ts:1411 (not NetEV-only), server/services/signal-orchestrator.ts:1420-1421 (the lane declines). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:1425 the lane-error warn; server/services/signal-orchestrator.ts:1430 the ordinary SQE reject line)
EXCEPTION: no
RE-READ: 2026-12-24 by CC-A at the pin, row re-written whole (not patched), on Langston 1585447378729701519 Q1-C: both the fill (S) and the first re-run row (R) lettered this wrong.

## catch server/services/signal-orchestrator.ts:1542
items: 16
LANDS: P: classifies the failure, logs, counts it under its own post-SQE reason position_cap_<why> and returns null, the same value the cap-reached arm returns, so no consumer can tell the two apart; the reason is evidence only (server/services/signal-orchestrator.ts:1542-1550; compared arm server/services/signal-orchestrator.ts:1536-1540) [re-pass C correction: a fresh reader (part 4) lettered it P under the exact-same-value test; I had confirmed R in B; confirmed at the pin by CC-A]
SINK: decision at the caller's presence test (server/services/signal-orchestrator.ts:3148 and the sibling `if (sizedSignal)` tests in evaluateSymbol; server/services/signal-orchestrator.ts:607/616-618 pass the null up) [class N mark, refusal arm: the value at its first reader is identical to a non-error outcome. R4: the fail-closed catch returns null (server/services/signal-orchestrator.ts:1549), as the cap-reached refusal does (server/services/signal-orchestrator.ts:1540), so the caller drops the signal the same way; the reason stays distinguishable as the post-SQE funnel reason position_cap_<why> (server/services/signal-orchestrator.ts:1548; server/core/observability/active-funnel-tracker.ts:389-392, checkpointed to file). Fail-closed by design (B-SIZING-DEC-RESTORE P-9, server/services/signal-orchestrator.ts:1543-1545); non-error producers server/services/signal-orchestrator.ts:1536-1540 (the cap refusing). Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)
EXCEPTION: no
R4 out-of-function: the funnel counter written by recordActivePostSqeReject is read by the funnel diagnostics
Cannot see: the letter depends on whether a distinct counter reason counts as typing; the returned value equals the normal reject arm

## catch server/services/signal-orchestrator.ts:2020
items: 1
LANDS: P: logs; no factor is multiplied and no b68_3 alternate is pushed (server/services/signal-orchestrator.ts:2020-2024) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: durable write server/services/signal-orchestrator.ts:2161 (emitAblationRecord; chain confidence from server/services/signal-orchestrator.ts:2142) [class N mark, factor arm: the value at its first reader is identical to a non-error outcome. R4: the confidence chain is left unmultiplied and no b68_3 alternate is pushed, so emitAblationRecord server/services/signal-orchestrator.ts:2161 records what an unapplied factor records; non-error producers server/services/signal-orchestrator.ts:1999 (interval_unsupported) and server/services/signal-orchestrator.ts:2029 (series_short); the missing-data arms server/services/signal-orchestrator.ts:2036 and :2041 are not counted. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:2021)
EXCEPTION: no
R4 out-of-function: alternateInputs lacks b68_3, read at server/services/signal-orchestrator.ts:2151
Cannot see: the signal was already queued at server/services/signal-orchestrator.ts:1793, before this block

## catch server/services/signal-orchestrator.ts:2088
items: 2
LANDS: P: logs; no multi-TF factor or alternate (server/services/signal-orchestrator.ts:2088-2092) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: durable write server/services/signal-orchestrator.ts:2161 (emitAblationRecord) [class N mark, factor arm: the value at its first reader is identical to a non-error outcome. R4: no multi-timeframe factor and no alternate, so emitAblationRecord server/services/signal-orchestrator.ts:2161 records what a skipped factor records; non-error producers server/services/signal-orchestrator.ts:2057 false (no OHLC attached: silent skip). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:2089)
EXCEPTION: no
R4 out-of-function: alternateInputs lacks b68_1, read at server/services/signal-orchestrator.ts:2151
Cannot see: whether ohlcCache.getOHLCData can reject for every failure mode

## catch server/services/signal-orchestrator.ts:2222
items: 1
LANDS: P: the admitted signal-eval archive record is missing; warns and continues (server/services/signal-orchestrator.ts:2222-2227)
SINK: decision server/services/signal-orchestrator.ts:2296 (sized signal returned) [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the sized signal is built afterwards at server/services/signal-orchestrator.ts:2222-2226; non-error producers a successful archive enqueue. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:2223)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2406
items: 6
LANDS: P: on MoneyHeldUnavailable sets scanOutcome='money_held_unavailable', logs and returns void (server/services/signal-orchestrator.ts:2408-2410) | T: anything else is rethrown (server/services/signal-orchestrator.ts:2407) to evaluateMarket's outer catch, P (server/services/signal-orchestrator.ts:2777-2779) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: refusal arm: contained (terminates at server/services/signal-orchestrator.ts:2410: out of scope; scanOutcome ends in the entry-gate evidence at server/services/signal-orchestrator.ts:2781) · thrown arm: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)
R6: log (server/services/signal-orchestrator.ts:2409, server/services/signal-orchestrator.ts:2781 evidence line; thrown arm server/services/signal-orchestrator.ts:2779)
EXCEPTION: E3 server/services/signal-orchestrator.ts:2407
R4 out-of-function: no signals are evaluated this cycle and this.stats (server/services/signal-orchestrator.ts:2764) is not updated
Cannot see: whether the scanOutcome label is read by anything besides the evidence line

## catch server/services/signal-orchestrator.ts:2525
items: 18
LANDS: P: logs and the loop goes to the next symbol (server/services/signal-orchestrator.ts:2525-2527) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:2526)
EXCEPTION: E2 server/services/signal-orchestrator.ts:1793 · E2 server/services/signal-orchestrator.ts:2518 (signals queued or forwarded before later calls)
R4 out-of-function: symbolsEvaluated and signalsGenerated (server/services/signal-orchestrator.ts:2449-2455) are skipped when the throw is in evaluateSymbol, and reach this.stats at server/services/signal-orchestrator.ts:2764
Cannot see: which of the 18 items run after a signal was already forwarded

## catch server/services/signal-orchestrator.ts:2746
items: 4
LANDS: P: records entry-gate evidence, counts patternEvalErrors and logs, then next symbol (server/services/signal-orchestrator.ts:2746-2755) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:2755) + counter (server/services/signal-orchestrator.ts:2754)
EXCEPTION: E2 server/services/signal-orchestrator.ts:1793 · E2 server/services/signal-orchestrator.ts:2734 (hybridConfluenceBuffer is written before later calls)
R4 out-of-function: patternEvalErrors is printed in the pool summary at server/services/signal-orchestrator.ts:2761
Cannot see: nothing

## catch server/services/signal-orchestrator.ts:2777
items: 48
LANDS: P: sets scanOutcome='error', logs; finally ends the entry-gate scan (server/services/signal-orchestrator.ts:2777-2782) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped; evaluateMarket returns void)
R6: log (server/services/signal-orchestrator.ts:2779, evidence line at server/services/signal-orchestrator.ts:2781)
EXCEPTION: E2 server/services/signal-orchestrator.ts:1793 · E2 server/services/signal-orchestrator.ts:2518 (signals queued or forwarded earlier in the same cycle)
R4 out-of-function: this.stats (server/services/signal-orchestrator.ts:2764) keeps the previous cycle's values
Cannot see: which of the 48 items fall before the first queued signal

## catch server/services/signal-orchestrator.ts:3351
items: 2
LANDS: P: logs; patternSignals keeps the 1H patterns, the same as when the cascade finds nothing (server/services/signal-orchestrator.ts:3351-3352) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/signal-orchestrator.ts:3380 (patternSignals filtered by expected pattern) [class N mark: the value at its first reader is identical to a non-error outcome. R4: patternSignals keeps the 1H set at server/services/signal-orchestrator.ts:3351; non-error producers server/services/signal-orchestrator.ts:3347 false (the cascade finds nothing) and server/services/signal-orchestrator.ts:3323 (cascade disabled). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:3352)
EXCEPTION: no
R4 out-of-function: patternSignals is read again at server/services/signal-orchestrator.ts:3408 and server/services/signal-orchestrator.ts:3668
Cannot see: nothing

## catch server/services/signal-orchestrator.ts:3781
items: 33
LANDS: S: records entry-gate evidence, logs and returns the partial signals array as the result (server/services/signal-orchestrator.ts:3781-3793) [CC-A: S, not the reader's P; a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/signal-orchestrator.ts:2459 (validation of the returned signals)
R6: evidence lines (server/services/signal-orchestrator.ts:3782-3789) + log (server/services/signal-orchestrator.ts:3790)
EXCEPTION: E2 server/services/signal-orchestrator.ts:1793 (signals queued inside earlier strategy builds)
R4 out-of-function: the closing NetEV pre-filter (server/services/signal-orchestrator.ts:3767-3778) is skipped for signals already pushed
Cannot see: which of the 33 items run after a signal was pushed

## catch server/services/trade-safety.ts:333
items: 1
LANDS: R: returns the typed {ok:false, code:'GUARDRAIL_READ_FAIL', reason} and logs (server/services/trade-safety.ts:333-345) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/trade-safety.ts:938 (if !cooldownCheck.ok)
R6: log (server/services/trade-safety.ts:341)
EXCEPTION: no
R4 out-of-function: the block is recorded by recordBlock at server/services/trade-safety.ts:940 and returned to checkGuardrailRisk's caller at server/services/active-execution-engine.ts:7700-7702
Cannot see: what recordBlock writes was not opened

## finally of try server/core/rtb/ready_to_buy_service.ts:1858, then boundary promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
items: 1
LANDS: finally releases the hold when the row was not claimed (claimedRows.delete), then T → R3 | P: checkRtbPromotion's catch logs and its finally releases the latch (server/services/active-execution-engine.ts:7488-7499, call at server/services/active-execution-engine.ts:7399) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: decision server/services/active-execution-engine.ts:7492 (admittingRun === this.paperEntryRun) [class N mark, latch arm: the value at its first reader is identical to a non-error outcome. R4: the finally releases the latch at server/services/active-execution-engine.ts:7492-7497 exactly as after a normal pass; non-error producers server/services/active-execution-engine.ts:7485-7499 (the same finally after any pass that completes or returns early). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:7489)
EXCEPTION: no
R4 out-of-function: the remaining candidates of the pass, the streak settle at server/services/active-execution-engine.ts:7486 and the summary line are skipped
Cannot see: only one caller found by grep

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 24
LANDS: finally evicts _ladderShadow and the refusal tallies (when not guarded or committed), then T → R3 | R: forceClosePosition returns {success:false, error} (server/services/active-execution-engine.ts:2447-2449) | P: its committed arm (server/services/active-execution-engine.ts:2447-2448) | P: per-position catch (server/services/active-execution-engine.ts:4722-4723) | P: _bookOutageHits catch (server/services/active-execution-engine.ts:5752-5758) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
SINK: forceClosePosition: committed, decision server/services/active-portfolio-manager.ts:458 (guarded: only a paper xStock close sets committedReason, server/services/active-execution-engine.ts:2423, and guarded is paper xStock, server/services/active-portfolio-manager.ts:397; result.committed reads true, as after a clean commit) [class N mark, committed arm: the value at its first reader is identical to a non-error outcome. R4: the catch path returns success and committed true with the close reason (server/services/active-execution-engine.ts:2447-2449), identical to the try-path return server/services/active-execution-engine.ts:2438-2440 after a clean commit; non-error producers server/services/active-execution-engine.ts:2438-2440 (the clean committed return). Amended per Langston 1585546943885615205 R2. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; was contained at the catch, a class-N contained form reverted under the same ruling; CC-A at the pin]; not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · exit loop: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-execution-engine.ts:5760 (outage copy written at server/services/active-execution-engine.ts:5686; it catches its own write failure, server/services/active-execution-engine.ts:5688-5690) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757; near-miss flush at server/services/active-execution-engine.ts:6712)
EXCEPTION: E2 server/services/active-execution-engine.ts:6627 · E2 server/services/active-execution-engine.ts:6638 · E3 server/services/active-execution-engine.ts:5753 · E4 server/services/active-execution-engine.ts:2441
R4 out-of-function: a guarded close that did not commit keeps its accumulators (server/services/active-execution-engine.ts:6703, server/services/active-execution-engine.ts:6709)
Cannot see: the E1 status of the 24 items' callees (no step-2 rows)

