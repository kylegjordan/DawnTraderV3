# R2 handler table, FILLED (one fresh reader, 2026-12-24; file abbreviations expanded by CC-A, map in R2_RERUN_METHOD.md) · 91 landing places over 1579 items

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 194
LANDS: T → R3 | R: forceClosePosition returns {success:false}, or {success:true, committed:true} if the close had committed (server/services/active-execution-engine.ts:2439-2449) · P: per-position loop catch logs, next position, for the calls at server/services/active-execution-engine.ts:4583 and server/services/active-execution-engine.ts:4706 (server/services/active-execution-engine.ts:4722-4723) · P: _bookOutageHits catch warns and breaks on a connection-class error, else logs and continues (server/services/active-execution-engine.ts:5752-5758, call server/services/active-execution-engine.ts:5714)
SINK: force-close: committed, decision server/services/active-portfolio-manager.ts:458 (guarded: only a paper xStock close sets committedReason, server/services/active-execution-engine.ts:2423, and guarded is paper xStock, server/services/active-portfolio-manager.ts:397; result.committed reads true, as after a clean commit) [class N mark, committed arm: the value at its first reader is identical to a non-error outcome. R4: the catch path returns success and committed true with the close reason (server/services/active-execution-engine.ts:2447-2449), identical to the try-path return server/services/active-execution-engine.ts:2438-2440 after a clean commit; non-error producers server/services/active-execution-engine.ts:2438-2440 (the clean committed return). Amended per Langston 1585546943885615205 R2. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; was contained at the catch, a class-N contained form reverted under the same ruling; CC-A at the pin]; not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-execution-engine.ts:5760 (outage copy written at server/services/active-execution-engine.ts:5686; it catches its own write failure, server/services/active-execution-engine.ts:5688-5690) · exit monitor: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:2443; log server/services/active-execution-engine.ts:4723; log server/services/active-execution-engine.ts:5754 or server/services/active-execution-engine.ts:5757 [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5759; E4 server/services/active-execution-engine.ts:2447

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
items: 2
LANDS: T → R3 | R: processSignal catch logs, records the open failure and returns {opened:false} (server/services/active-execution-engine.ts:9509-9515; only caller server/services/active-execution-engine.ts:8054, inside executeSimulatedTrade from server/services/active-execution-engine.ts:9506)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome)
R6: log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 (i3.attempted set at server/services/active-execution-engine.ts:7699) + row server/services/active-execution-engine.ts:7437 (stage OTHER, block detail = the reason, server/services/active-execution-engine.ts:637-642) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: no

## boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450
items: 1
LANDS: T → R3 | P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; calls server/services/active-execution-engine.ts:3507-3939, server/services/active-execution-engine.ts:4174, and server/services/active-execution-engine.ts:5094 via checkExitConditions) · P: the call at server/services/active-execution-engine.ts:4119 lands in the REST-fallback catch, which puts nothing in a slot and `continue`s (server/services/active-execution-engine.ts:4166-4175). For this call the skip steps at server/services/active-execution-engine.ts:4117-4118 have already run, so the catch runs them a second time with different arguments: withoutPrice is counted again at server/services/active-execution-engine.ts:4172 (the cycle's EVAL_EXIT line at server/services/active-execution-engine.ts:4728 double-counts the position); observePendingMaker runs again at server/services/active-execution-engine.ts:4173 with reason classifyEngineRestFailure(<the _recordPriceSkip error>) = rest_failed (server/services/engine-rest-fallback.ts:39-41), which on a pending maker can reach the persisted evidence; _recordPriceSkip runs again at server/services/active-execution-engine.ts:4174, and server/services/active-execution-engine.ts:1451-1455 are unconditional, so for one tick the streak advances by 2 and _priceSkipReasons gains a spurious rest_failed key (an input to dominantReason server/services/active-execution-engine.ts:1517, familiesOf server/services/active-execution-engine.ts:1524 and the standing-record join test server/services/active-execution-engine.ts:1536). A throw from that second record at server/services/active-execution-engine.ts:4174 escapes to the per-position try (server/services/active-execution-engine.ts:3436) and lands at server/services/active-execution-engine.ts:4722-4723 (P: logs, next position). E1 note: the callee row is `no`, so under FORM-E1 the item letters the returned value; this throw-form row is not scored [rewritten whole per Langston 1585508935899553924, re-read at the pin by CC-A]
SINK: 4722 arm: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · 4166 arm: decision server/services/active-execution-engine.ts:2617 (shouldPersistPaperMakerRefusal, only for a live attempt on a pending maker, server/services/active-execution-engine.ts:2595-2601, and not while the first call left writePending set, server/services/active-execution-engine.ts:2605) then durable server/services/active-execution-engine.ts:2626 (recordPaperMakerRefusal); otherwise decision server/services/active-execution-engine.ts:1510 (the skip streak against its threshold) [rewritten whole per Langston 1585508935899553924, re-read at the pin by CC-A]
R6: log server/services/active-execution-engine.ts:4723 (4722 arm) · 4166 arm: log server/services/active-execution-engine.ts:4171 (prints 'Kraken REST failed (rest_failed)'; on rest_token_exhausted after 'Kraken NOT queried' at server/services/active-execution-engine.ts:4110) + counter withoutPrice server/services/active-execution-engine.ts:4172, counted twice for this position with server/services/active-execution-engine.ts:4117; the counter at server/services/active-execution-engine.ts:4170 (restVenueRateLimited) does not fire here, being gated on a venue rate-limit message a _recordPriceSkip fault does not carry [rewritten whole per Langston 1585508935899553924, re-read at the pin by CC-A]
EXCEPTION: E2 server/services/active-execution-engine.ts:1452 · E4 server/services/active-execution-engine.ts:4166 (the REST-leg call lands differently) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]

## boundary acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
items: 1
LANDS: T → R3 | R: refresh catch logs, counts a dropped signal and queues it for deletion (server/core/rtb/ready_to_buy_service.ts:1408-1420; only caller server/core/rtb/ready_to_buy_service.ts:1111)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1429 (bulkDeletes.includes keeps the isRefreshing latch set, so promotion cannot select the signal), then durable server/core/rtb/ready_to_buy_service.ts:1439 (deleteRtbSignalsByIds) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
R6: log server/core/rtb/ready_to_buy_service.ts:1412; the droppedError counter at server/core/rtb/ready_to_buy_service.ts:1418 does not fire for this call: _fCls is per signal (server/core/rtb/ready_to_buy_service.ts:1056) and is set only at server/core/rtb/ready_to_buy_service.ts:1173, after this call at server/core/rtb/ready_to_buy_service.ts:1111 [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: no

## boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
items: 27
LANDS: T → R3 | P: xStock dispatch catch counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301, reached through server/services/signal-orchestrator.ts:601-607 from server/asset_classes/xstock_spot/active-dispatch.ts:296) | S: evaluateSymbol catch records entry-gate evidence and logs, returns the partial signals array (server/services/signal-orchestrator.ts:3781-3793; buildObservedSizedSignal observes and rethrows at server/services/signal-orchestrator.ts:623-625) | P: pattern-loop catch records evidence, counts patternEvalErrors, logs (server/services/signal-orchestrator.ts:2746-2755) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/services/signal-orchestrator.ts:2754 patternEvalErrors, server/asset_classes/xstock_spot/active-dispatch.ts:300 _dispatchErrors)
EXCEPTION: E4 server/services/signal-orchestrator.ts:2454

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
items: 16
LANDS: T → R3 | P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; only caller server/services/active-execution-engine.ts:4445)
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
R6: log server/services/active-execution-engine.ts:4723; + log server/services/active-execution-engine.ts:4745 for a throw from server/services/active-execution-engine.ts:5330 or server/services/active-execution-engine.ts:5444 (counted as invoked at server/services/active-execution-engine.ts:5284 with no outcome arm, so the partition check fires later in the cycle, server/services/active-execution-engine.ts:4743-4745) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:5330

## boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317
items: 1
LANDS: T → R3 | P: monitoringCycle catch logs and writes an error row, then finally releases isCycleRunning (server/services/active-execution-engine.ts:2561-2583; caller server/services/active-execution-engine.ts:2557)
SINK: durable server/services/active-execution-engine.ts:2568 (createActiveTradeLog)
R6: log server/services/active-execution-engine.ts:2561-2567 + row server/services/active-execution-engine.ts:2568
EXCEPTION: E2 server/services/active-execution-engine.ts:4583

## boundary computeContext @ server/services/market-context-engine.ts:1243
items: 27
LANDS: T → R3 | P: eval-cycle catch counts counters.errors, warns, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:417-420) | P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755, call at server/services/signal-orchestrator.ts:2585) | S: evaluateSymbol catch (server/services/signal-orchestrator.ts:3781-3791, call at server/services/signal-orchestrator.ts:2889) | P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
SINK: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/asset_classes/xstock_spot/eval-cycle.ts:419, server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395) + counter (server/asset_classes/xstock_spot/eval-cycle.ts:418, server/services/signal-orchestrator.ts:2754)
EXCEPTION: no

## boundary computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
items: 1
LANDS: T → R3 | P: evaluateDailyLossBudgetOnClose catch counts and logs (server/services/daily-loss-budget.ts:382-383; only caller server/services/daily-loss-budget.ts:315)
SINK: contained (terminates at server/services/daily-loss-budget.ts:383: dropped)
R6: counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235
EXCEPTION: no

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
items: 7
LANDS: T → R3 | R: RTB batch refresh catch drops the row (bulkDeletes, droppedError counter) (server/core/rtb/ready_to_buy_service.ts:1408-1420, call at server/core/rtb/ready_to_buy_service.ts:1291) | S: evaluateSymbol catch (server/services/signal-orchestrator.ts:3781-3791, via server/services/signal-orchestrator.ts:1388) | P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755) | P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave PR; CC-A, letter-led re-pass 1585465971458576556]
SINK: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log (server/core/rtb/ready_to_buy_service.ts:1412, server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301) + counter (server/core/rtb/ready_to_buy_service.ts:1418, server/services/signal-orchestrator.ts:2754, server/asset_classes/xstock_spot/active-dispatch.ts:300)
EXCEPTION: E2 server/core/filters/signal_quality_evaluator.ts:517; E4 server/services/signal-orchestrator.ts:2454

## boundary evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
items: 1
LANDS: T → R3 | R: executeSimulatedTrade path, processSignal catch returns {opened:false} (server/services/active-execution-engine.ts:9509-9515, call server/services/active-execution-engine.ts:7844) · P: via signalRMultiple and getRankedSignals to the promotion-check catch, logged (server/services/active-execution-engine.ts:7488-7489, call server/services/active-execution-engine.ts:7111) · P: via captureShadowPool own catch (server/core/rtb/ready_to_buy_service.ts:2525, call server/core/rtb/ready_to_buy_service.ts:2608) · P: rank stamp via getDisplayRankKey, warns and the open proceeds (server/services/active-execution-engine.ts:7391-7392, call server/services/active-execution-engine.ts:7386) · R: display route returns 500 (server/routes.ts:4780-4782, call routes.ts:4740)
SINK: open path: decision server/services/active-execution-engine.ts:7422; promotion path: decision server/services/active-execution-engine.ts:7493 (latch release and rerun); shadow, rank-stamp and route paths contained (terminates at server/core/rtb/ready_to_buy_service.ts:2525, server/services/active-execution-engine.ts:7392, routes.ts:4782)
R6: log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514; log server/services/active-execution-engine.ts:7489; log server/services/active-execution-engine.ts:7392; log routes.ts:4781
EXCEPTION: E4 server/services/active-execution-engine.ts:9514

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
items: 68
LANDS: T → R3 | R: processSignal catch logs, records the open failure and returns {opened:false} (server/services/active-execution-engine.ts:9509-9515; only caller server/services/active-execution-engine.ts:9506)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome)
R6: log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 + row server/services/active-execution-engine.ts:7437
EXCEPTION: E2 server/services/active-execution-engine.ts:8422; E4 server/services/active-execution-engine.ts:9514

## boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72
items: 2
LANDS: T → R3 | R: SQE/fill-econ callers in refresh drop the signal (server/core/rtb/ready_to_buy_service.ts:1408, calls server/core/filters/signal_quality_evaluator.ts:543, server/core/rtb/ready_to_buy_service.ts:1222) · R: open path returns {opened:false} (server/services/active-execution-engine.ts:9509, calls server/services/active-execution-engine.ts:8259, server/services/active-execution-engine.ts:8645) · R: close maker leg leaves the position open (server/services/active-execution-engine.ts:5987-5991) · T: feePercentFor rethrows FeeUnpricedError (server/services/active-execution-engine.ts:1160-1161) · P: stop-cleanup catch keeps NaN fee and refuses later (server/services/active-engine-service.ts:499-501) · S: cost-environment writer records FEE_READ_FAILED (server/services/cost-environment-writer.ts:181-183) · S: global friction returns cached score (server/services/market-indicators.ts:380-383) · P: refusal-outcome resolver logs (server/services/data-archive/refusal-outcome-resolver.ts:790-791) · R: pre-execution validator returns canExecute:false (server/services/pre-execution-validator.ts:289-292) · P: sizing path via server/services/signal-orchestrator.ts:1210 (server/asset_classes/xstock_spot/active-dispatch.ts:298, server/services/signal-orchestrator.ts:2746, server/services/signal-orchestrator.ts:3781) · R: diagnostics routes return 500 (server/routes.ts:8489-8491, 8526-8528, 12102-12104); wrapper chains via cost-model.ts:132 and :234, slippage-fee-model.ts:182, telemetry-aggregator.ts:1034 UNTRACED [census: two P arms struck, neither can receive these throws: the eval-cycle call passes the constant xstock_spot (server/asset_classes/xstock_spot/eval-cycle.ts:126, :856), and the RTB re-run at server/core/rtb/ready_to_buy_service.ts:850 runs after getCachedCostMetrics at server/core/rtb/ready_to_buy_service.ts:815, which throws first; CC-A at the pin]
SINK: first sink depends on the caller: refresh durable server/core/rtb/ready_to_buy_service.ts:1439; open path decision server/services/active-execution-engine.ts:7422; close maker leg decision server/services/active-execution-engine.ts:5990 (refusal streak); wrapper chains UNTRACED beyond server/core/math/cost-model.ts:132
R6: log at each catch (server/core/rtb/ready_to_buy_service.ts:1412, server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:5989, market-indicators.ts:381) + counter (server/core/rtb/ready_to_buy_service.ts:1418, server/services/active-execution-engine.ts:9514) [census: two P arms struck, neither can receive these throws: the eval-cycle call passes the constant xstock_spot (server/asset_classes/xstock_spot/eval-cycle.ts:126, :856), and the RTB re-run at server/core/rtb/ready_to_buy_service.ts:850 runs after getCachedCostMetrics at server/core/rtb/ready_to_buy_service.ts:815, which throws first; CC-A at the pin]
EXCEPTION: E3 server/services/active-execution-engine.ts:5990

## boundary queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
items: 7
LANDS: T → R3 | P: caller .catch observes rtb_error and records the queue failure (server/services/signal-orchestrator.ts:1793-1795; only caller)
SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-596: in-memory failure count, signal not written)
R6: counter server/core/rtb/ready_to_buy_service.ts:589 + log server/core/rtb/ready_to_buy_service.ts:596
EXCEPTION: no

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
items: 1
LANDS: T → R3 | P: background refresh .catch increments tecRefreshFailCount and logs; stale cache stays (server/services/trailing-exit-controller.ts:316-330, call at server/services/trailing-exit-controller.ts:314) | P: primeOneAssetClass retries a transient error (server/services/trailing-exit-controller.ts:1471-1483) | T: non-transient or exhausted is rethrown (server/services/trailing-exit-controller.ts:1475-1478) | R: primeTECConfig records ready:false and pushes a failure, then throws the aggregate (server/services/trailing-exit-controller.ts:1548-1558, server/services/trailing-exit-controller.ts:1561-1570); server/index.ts:355-358 exits the process [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
SINK: background: contained (terminates at server/services/trailing-exit-controller.ts:323: dropped; nothing awaits the raced promise: server/services/trailing-exit-controller.ts:296 tests .has() only, :333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at server/services/trailing-exit-controller.ts:490), so, for a class that has succeeded at least once (the lastSuccess > 0 guard), the staleness ceiling predicate at server/services/trailing-exit-controller.ts:354 later fails the consult closed at server/services/trailing-exit-controller.ts:357-362; a never-primed class is never refreshed (server/services/trailing-exit-controller.ts:294) and fails closed at [TEC_CACHE_MISS_FATAL] instead; an absent write and not the catch's contents) [Langston 1585518742085963777, cites per 1585522800947626026] · boot: decision server/services/trailing-exit-controller.ts:1561 (failures.length), then process.exit at server/index.ts:358 [class N mark, boot retry arm: the value at its first reader is identical to a non-error outcome. R4: after a successful retry the same snapshot, expiry, last-success time and a fail count of 0 are written (server/services/trailing-exit-controller.ts:485-491); non-error producers server/services/trailing-exit-controller.ts:1466 (the first attempt succeeding). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log (server/services/trailing-exit-controller.ts:323, carrying the fail count; server/services/trailing-exit-controller.ts:1479, server/services/trailing-exit-controller.ts:1569, server/index.ts:356-357)
EXCEPTION: E3 server/services/trailing-exit-controller.ts:1473

## boundary selectExitTrigger @ server/core/trading/exit-trigger.ts:69
items: 1
LANDS: T → R3 | P: monitor per-position catch logs, next position (server/services/active-execution-engine.ts:4722-4723, call server/services/active-execution-engine.ts:5058) · P: VTS open-trade resolve is not in a try and rejects the cycle, caught at vts-runner.ts:6488 / :6513 (call server/services/vts-runner.ts:4115) · P: shadow resolve catch logs (vts-runner.ts:5623 catch, call :4921)
SINK: contained (terminates at server/services/active-execution-engine.ts:4723 / server/services/vts-runner.ts:6513: dropped)
R6: log server/services/active-execution-engine.ts:4723; log server/services/vts-runner.ts (catch at :6488, :6513 and after :5623)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
items: 6
LANDS: P: MoneyHeldUnavailable warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:279-281); any other error rethrows to the outer catch (T)
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped)
R6: log server/asset_classes/xstock_spot/active-dispatch.ts:280
EXCEPTION: E3 server/asset_classes/xstock_spot/active-dispatch.ts:279

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
items: 39
LANDS: P: counts _dispatchErrors, logs, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301)
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: diagnostic count only)
R6: counter server/asset_classes/xstock_spot/active-dispatch.ts:300 + log server/asset_classes/xstock_spot/active-dispatch.ts:301
EXCEPTION: no

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1435
items: 6
LANDS: P: warns and continues to dispatch (server/asset_classes/xstock_spot/eval-cycle.ts:1435-1436)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1436: dropped)
R6: log server/asset_classes/xstock_spot/eval-cycle.ts:1436
EXCEPTION: no

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
items: 15
LANDS: P: counts errors, logs, pair evaluation returns void (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1498: diagnostic count only)
R6: counter server/asset_classes/xstock_spot/eval-cycle.ts:1497 + log server/asset_classes/xstock_spot/eval-cycle.ts:1498
EXCEPTION: E2 server/asset_classes/xstock_spot/eval-cycle.ts:1393

## catch server/asset_classes/xstock_spot/eval-cycle.ts:670
items: 3
LANDS: P: counts archiveFailures and continues (server/asset_classes/xstock_spot/eval-cycle.ts:670)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:670: cycle diagnostic only)
R6: counter server/asset_classes/xstock_spot/eval-cycle.ts:670
EXCEPTION: no

## catch server/asset_classes/xstock_spot/scanner.ts:1156
items: 10
LANDS: P: records lastError and errorCount, logs; finally resets isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1164)
SINK: reaches getMarketIndicators: a throw before server/asset_classes/xstock_spot/scanner.ts:958 skips the rest of the cycle, so the xStock global DBS snapshot is not republished and server/services/market-indicators.ts:520-523 reads the previous one, with its old isStale flag (its age in seconds is still computed from snapshotTime, :523); the decision downstream is not traced. The diag fields at server/asset_classes/xstock_spot/scanner.ts:1158-1160 are diagnostics only [pass 3d re-trace, Langston 1585557700107046963; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1161: diagnostics only)]
R6: counter server/asset_classes/xstock_spot/scanner.ts:1160 + log server/asset_classes/xstock_spot/scanner.ts:1161
EXCEPTION: E2 server/asset_classes/xstock_spot/scanner.ts:729

## catch server/core/filters/signal_quality_evaluator.ts:240
items: 1
LANDS: S: logs and returns module-constant default thresholds (server/core/filters/signal_quality_evaluator.ts:240-247)
SINK: durable server/core/filters/signal_quality_evaluator.ts:513 (emitSqeShadow, only when finalScore is below the substituted minimum: the finalScore gate is retired to shadow at :503-509), otherwise decision server/core/filters/signal_quality_evaluator.ts:533 (regimeWeight against the substituted regimeWeightMin) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]; the earlier row named :513 as a decision
R6: log server/core/filters/signal_quality_evaluator.ts:241
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:1241
items: 2
LANDS: P: logs, refreshed price inputs stay null (server/core/rtb/ready_to_buy_service.ts:1241-1243)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1279 (chosenNetEv into the SQE input)
R6: log server/core/rtb/ready_to_buy_service.ts:1242
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:1408
items: 2
LANDS: R: logs, counts the dropped signal, queues it for delete (server/core/rtb/ready_to_buy_service.ts:1408-1420)
SINK: durable server/core/rtb/ready_to_buy_service.ts:1439
R6: log server/core/rtb/ready_to_buy_service.ts:1412 + counter server/core/rtb/ready_to_buy_service.ts:1418
EXCEPTION: E2 server/core/rtb/ready_to_buy_service.ts:1209

## catch server/core/rtb/ready_to_buy_service.ts:2825
items: 1
LANDS: P: silent catch flags the lookup failed and continues (server/core/rtb/ready_to_buy_service.ts:2825)
SINK: durable server/core/rtb/ready_to_buy_service.ts:2834 (archiveSignalEval with holdingStrategy null)
R6: nothing server/core/rtb/ready_to_buy_service.ts:2825
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:2849
items: 1
LANDS: P: warns and continues (server/core/rtb/ready_to_buy_service.ts:2849-2850)
SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2850: archive row dropped)
R6: log server/core/rtb/ready_to_buy_service.ts:2850
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:2946
items: 4
LANDS: P: warns, queueing proceeds fail-open (server/core/rtb/ready_to_buy_service.ts:2946-2947)
SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 (upsertRtbSignal) [class N mark, cooldown arm: the value at its first reader is identical to a non-error outcome. R4: the re-entry cooldown guard is skipped and queueing reaches upsertRtbSignal server/core/rtb/ready_to_buy_service.ts:3048 as when no stop-out is recent; non-error producers server/core/rtb/ready_to_buy_service.ts:2939-2944 (no recent stop_hit row: falls through to the same upsert). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log server/core/rtb/ready_to_buy_service.ts:2947
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:3049
items: 2
LANDS: T: observes upsert_failed and rethrows (server/core/rtb/ready_to_buy_service.ts:3049-3054) to the caller .catch server/services/signal-orchestrator.ts:1793-1795, which records the failure (P)
SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-596: in-memory failure count, upsert not written)
R6: log server/core/rtb/ready_to_buy_service.ts:3052 + counter server/core/rtb/ready_to_buy_service.ts:589 + log server/core/rtb/ready_to_buy_service.ts:596
EXCEPTION: E3 server/core/rtb/ready_to_buy_service.ts:3051

## catch server/core/rtb/ready_to_buy_service.ts:3088
items: 2
LANDS: P: warns, symbol left unsubscribed (server/core/rtb/ready_to_buy_service.ts:3088-3089)
SINK: decision at the open's depth gate: no warm book for the symbol (server/services/execution/depth-source.ts:353 no_book; server/exchanges/kraken/kraken-websocket-adapter.ts:4128-4130 getBookForFill null) [class N mark, subscribe arm: the value at its first reader is identical to a non-error outcome. R4: a failed queue-time subscribe leaves the symbol with no book, as the ACKed-but-no-book-yet state does: subscribedSymbols.add runs only on the venue ACK (server/exchanges/kraken/kraken-websocket-adapter.ts:990 v1, :1059 v2), the book map is created at the first book frame (server/exchanges/kraken/kraken-websocket-adapter.ts:1401) and stamped at :1470, so that state is produced, not inferred; both refuse on the same lines and land in one counter key crypto_spot:no_book (server/services/execution/depth-source.ts:371-375). The duration differs, not the identity: a throw after the intent at server/core/rtb/ready_to_buy_service.ts:3084 leaves a restore candidate the 5 s audit re-sends (server/exchanges/kraken/kraken-websocket-adapter.ts:3696-3698, 3511-3513, :3540); a throw at the import server/core/rtb/ready_to_buy_service.ts:3082 records no intent and nothing retries. non-error producers server/exchanges/kraken/kraken-websocket-adapter.ts:990/:1059 before the first book frame server/exchanges/kraken/kraken-websocket-adapter.ts:1401. Rule 24 outcome 2, by design, not a finding. Langston 1585553879305556071 R1 (traced chain, not the comment at server/core/rtb/ready_to_buy_service.ts:3073-3075); CC-A at the pin]
R6: log server/core/rtb/ready_to_buy_service.ts:3089
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:894
items: 1
LANDS: P: warns, keeps the generation-time snapshot (server/core/rtb/ready_to_buy_service.ts:894-895)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1118 (policyRejection test) [class N mark: the value at its first reader is identical to a non-error outcome. R4: refreshedMT and policyRejection stay unset at server/core/rtb/ready_to_buy_service.ts:895; non-error producers server/core/rtb/ready_to_buy_service.ts:847 (no maker/taker inputs: the try is skipped) and server/core/rtb/ready_to_buy_service.ts:881-889 (admitted: policyRejection unset). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/core/rtb/ready_to_buy_service.ts:895
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1478
items: 2
LANDS: P: logs and returns; the escalation is already marked (server/services/active-execution-engine.ts:1478-1479)
SINK: decision: the escalated flag is set before the raise (server/services/active-execution-engine.ts:1467), so after a failed raise no critical stamp-missing alert row exists while server/services/active-execution-engine.ts:1466 skips every later raise for this position; the flag clears only when the position is priced (server/services/active-execution-engine.ts:4182) or by the clearing sweep's clearLatch (server/services/active-execution-engine.ts:1658) [pass 3d re-trace, Langston 1585557700107046963; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:1479: dropped)]
R6: log server/services/active-execution-engine.ts:1479
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1504
items: 2
LANDS: P: silent catch, escalation continues (server/services/active-execution-engine.ts:1504)
SINK: contained (terminates at server/services/active-execution-engine.ts:1504: dropped)
R6: nothing server/services/active-execution-engine.ts:1504
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1553
items: 2
LANDS: P: logs and continues (server/services/active-execution-engine.ts:1553-1554)
SINK: decision: the escalated flag is set before the raise (server/services/active-execution-engine.ts:1512), so after a failed raise no price-skip alert row exists while server/services/active-execution-engine.ts:1511 skips every later raise in this streak; the flag clears only when the position is priced (server/services/active-execution-engine.ts:4182) or by the clearing sweep's clearLatch (server/services/active-execution-engine.ts:1658) [pass 3d re-trace, Langston 1585557700107046963; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:1554: dropped)]
R6: log server/services/active-execution-engine.ts:1554
EXCEPTION: no

## catch server/services/active-execution-engine.ts:3328
items: 1
LANDS: S: the last good position list is put into openPositions as if read, with positionsReadFailed=true (server/services/active-execution-engine.ts:3331-3332) | P: returns void when there is no good list yet (server/services/active-execution-engine.ts:3330) | T: a non-outage error is rethrown (server/services/active-execution-engine.ts:3270) to monitoringCycle's catch, P (server/services/active-execution-engine.ts:2561-2580) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave RS; CC-A, letter-led re-pass 1585465971458576556]
SINK: S arm: decision server/services/active-execution-engine.ts:3297 (if outage), then durable write server/services/active-execution-engine.ts:3302 (_writeOutagePositionsFile) on the first outage cycle · P arm: contained (terminates at server/services/active-execution-engine.ts:3330: out of scope) · T arm: durable write server/services/active-execution-engine.ts:2568
R6: log (server/services/active-execution-engine.ts:3285 or server/services/active-execution-engine.ts:3301; thrown arm server/services/active-execution-engine.ts:2562) + row (server/services/active-execution-engine.ts:2568 on the thrown arm)
EXCEPTION: E3 server/services/active-execution-engine.ts:3271; E4 server/services/active-execution-engine.ts:2568

## catch server/services/active-execution-engine.ts:3730
items: 10
LANDS: P: logs that the alert raise failed, continues (server/services/active-execution-engine.ts:3730-3731)
SINK: contained (terminates at server/services/active-execution-engine.ts:3731: dropped)
R6: log server/services/active-execution-engine.ts:3731
EXCEPTION: no

## catch server/services/active-execution-engine.ts:4166
items: 12
LANDS: P: classifies the failure, counts withoutPrice, records the skip, next position (server/services/active-execution-engine.ts:4166-4174)
SINK: decision server/services/active-execution-engine.ts:2617 (shouldPersistPaperMakerRefusal, only for a live attempt on a pending maker, server/services/active-execution-engine.ts:2595-2601) then durable server/services/active-execution-engine.ts:2626 (recordPaperMakerRefusal); otherwise decision server/services/active-execution-engine.ts:1510 (skip streak against threshold) [aligned to the confirmed R1 row and Langston 1585508935899553924 (first sink :2617, conditional); CC-A at the pin]
R6: log server/services/active-execution-engine.ts:4171 + counter withoutPrice server/services/active-execution-engine.ts:4172 + counter restVenueRateLimited server/services/active-execution-engine.ts:4170 (only when the failure is a venue rate limit) [aligned to the confirmed R1 row and Langston 1585508935899553924 (first sink :2617, conditional); CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:4118; E3 server/services/active-execution-engine.ts:4169

## catch server/services/active-execution-engine.ts:4382
items: 7
LANDS: P: counts ladderErrors, logs, exit evaluation continues (server/services/active-execution-engine.ts:4383-4387)
SINK: contained (terminates at server/services/active-execution-engine.ts:4387: dropped)
R6: counter server/services/active-execution-engine.ts:4386 + log server/services/active-execution-engine.ts:4387
EXCEPTION: no

## catch server/services/active-execution-engine.ts:4722
items: 113
LANDS: P: logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
R6: log server/services/active-execution-engine.ts:4723
EXCEPTION: E2 server/services/active-execution-engine.ts:4583

## catch server/services/active-execution-engine.ts:5425
items: 6
LANDS: P: logs the failed alert raise (server/services/active-execution-engine.ts:5425-5426)
SINK: decision: the streak is already stored at the threshold (server/services/active-execution-engine.ts:5377) and the raise is one-shot on strict equality (server/services/active-execution-engine.ts:5382), so after a failed raise no later refusal in this streak raises it; the streak resets only when a cycle decides (server/services/active-execution-engine.ts:5438) [pass 3d re-trace, Langston 1585557700107046963; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:5426: dropped)]
R6: log server/services/active-execution-engine.ts:5426
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6074
items: 7
LANDS: P: on FeeUnpricedError it logs, counts the close refusal and returns void (server/services/active-execution-engine.ts:6076-6078) | T: anything else is rethrown (server/services/active-execution-engine.ts:6075) out of _closePositionBody, to its callers: R (server/services/active-execution-engine.ts:2447-2449), P (server/services/active-execution-engine.ts:4722-4723), P (server/services/active-execution-engine.ts:5752-5758) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave R; CC-A, letter-led re-pass 1585465971458576556]
SINK: FeeUnpriced arm: decision server/services/active-execution-engine.ts:5601 (flatten or first streak), then durable write server/services/active-execution-engine.ts:5604 (alert) · thrown arm: as section 1
R6: log (server/services/active-execution-engine.ts:6076) + counter (server/services/active-execution-engine.ts:5596 _closeRefusalStreak) + row (server/services/active-execution-engine.ts:5604 alert)
EXCEPTION: E3 server/services/active-execution-engine.ts:6075

## catch server/services/active-execution-engine.ts:6413
items: 1
LANDS: P: logs and continues (server/services/active-execution-engine.ts:6413-6414)
SINK: contained (terminates at server/services/active-execution-engine.ts:6414: dropped)
R6: log server/services/active-execution-engine.ts:6414
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6781
items: 54
LANDS: P: warns and continues (server/services/active-execution-engine.ts:6781-6782)
SINK: durable: the outcome-feedback EMA store keeps no update from this close (server/services/active-execution-engine.ts:6754 updateEma not reached), read by later signal evaluation (server/core/metrics/outcome-feedback-store.ts:447) [class N mark, feedback arm: the value at its first reader is identical to a non-error outcome. R4: the store is left as a close that skips the update by design leaves it; non-error producers server/services/active-execution-engine.ts:6738 false on a learn-excluded close (the flatten fence); the missing-config arm (server/services/active-execution-engine.ts:6742) and the no-regimeAtOpen arm are not counted. Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:6782
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6804
items: 18
LANDS: P: logs and continues (server/services/active-execution-engine.ts:6804-6805)
SINK: durable: the position's trailing state is not cleared (server/services/trailing-exit-controller.ts:1644-1661 not reached or stopped before the delete at :1657), so it stays in the persisted trailing-state map and, for a TRAILING_TAKE position, the concurrent-moonbag count can stay raised, read by the moonbag cap test server/services/trailing-exit-controller.ts:536-542 [pass 3 re-trace, Langston 1585546943885615205 R1, pass 3; failure-only value, so no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:6805: dropped)] [cite normalised from :6806, the closing brace, per Langston 1585512258325455081]
R6: log server/services/active-execution-engine.ts:6805
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6831
items: 18
LANDS: P: keeps deleteError and deleteSuccessful false, logs, continues (server/services/active-execution-engine.ts:6831-6833)
SINK: durable: the active_open_positions row survives (server/services/active-execution-engine.ts:6810 delete failed) after the close record was written; the next monitor cycle reads the surviving position (loop server/services/active-execution-engine.ts:3435) and its close is refused with a critical alert (server/services/active-execution-engine.ts:6212-6217, reader-traced) [pass 3 re-trace, Langston 1585546943885615205 R1, pass 3; failure-only value, so no mark; CC-A at the pin; was: contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:255: in-memory diagnostic list)]
R6: log server/services/active-execution-engine.ts:6833 + counter server/services/aj19b-lifecycle-diagnostic.ts:255/:265 (only when the diagnostic is enabled; aligned to the confirmed R1 row) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6871
items: 18
LANDS: P: logs and continues (server/services/active-execution-engine.ts:6871-6872)
SINK: contained (terminates at server/services/active-execution-engine.ts:6872: dropped)
R6: log server/services/active-execution-engine.ts:6872
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7269
items: 1
LANDS: P: warns, promotion continues (server/services/active-execution-engine.ts:7269-7270)
SINK: decision: the candidate goes on to the pre-claim gate and the claim server/services/active-execution-engine.ts:7399, as when the AMR gate allows it [class N mark, gate-error arm: the value at its first reader is identical to a non-error outcome. R4: the catch, reachable only through a failed dynamic import at server/services/active-execution-engine.ts:7256 (evaluateAmrGates cannot throw: its own catch fails closed under enforce, server/core/governance/amr-gates.ts:173-180), logs and falls through (server/services/active-execution-engine.ts:7269-7271), the same continuation as gate.allowed true (server/services/active-execution-engine.ts:7264-7268 not taken); non-error producers server/core/governance/amr-gates.ts:114-116 (flag disabled: allowed, skipped; cite corrected per Langston 1585553879305556071 R2) and the shadow evaluation, allowed true by design (server/core/governance/amr-gates.ts:103). Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin] [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:7270
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7336
items: 3
LANDS: R: notes the global cause, marks the pass fault-stopped and breaks (server/services/active-execution-engine.ts:7336-7339)
SINK: decision server/services/active-execution-engine.ts:7009 (streak, reached through settlePromotionGlobalStreaks at server/services/active-execution-engine.ts:7486), then durable write server/services/active-execution-engine.ts:7019 (aligned to the confirmed R1 row) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
R6: log (server/services/active-execution-engine.ts:7039 first occurrence, server/services/active-execution-engine.ts:7487 summary) + counter (server/services/active-execution-engine.ts:7036) + row (server/services/active-execution-engine.ts:7019 alert after the streak) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7423
items: 4
LANDS: P: keeps the error, logs; verdict stays restore-cheap and finalize runs (server/services/active-execution-engine.ts:7423-7425)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1999 (finalizePromotion verdict test)
R6: log server/services/active-execution-engine.ts:7425 + row server/services/active-execution-engine.ts:7437
EXCEPTION: E2 server/services/active-execution-engine.ts:8682

## catch server/services/active-execution-engine.ts:7431
items: 4
LANDS: P: logs, finalizeResult stays null (server/services/active-execution-engine.ts:7431-7432)
SINK: durable server/services/active-execution-engine.ts:7437 (promotion attempt row)
R6: log server/services/active-execution-engine.ts:7432 + row server/services/active-execution-engine.ts:7437
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7488
items: 13
LANDS: P: logs; finally releases the latch and may rerun (server/services/active-execution-engine.ts:7488-7499)
SINK: decision server/services/active-execution-engine.ts:7493 (promotionInProgress release) [class N mark: the value at its first reader is identical to a non-error outcome. R4: only logs; the run and the latch are untouched at server/services/active-execution-engine.ts:7489; non-error producers normal completion after server/services/active-execution-engine.ts:7487 and the early returns server/services/active-execution-engine.ts:7068, server/services/active-execution-engine.ts:7105, server/services/active-execution-engine.ts:7115. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/active-execution-engine.ts:7489
EXCEPTION: E2 server/services/active-execution-engine.ts:7421

## catch server/services/active-execution-engine.ts:7599
items: 1
LANDS: R: returns {opened:false, stage OTHER, promoted_signal_exception} (server/services/active-execution-engine.ts:7599-7605)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome)
R6: row server/services/active-execution-engine.ts:7437 (recordPromotionAttemptRow) + log server/services/active-execution-engine.ts:7430 (finalize line with the verdict) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: E4 server/services/active-execution-engine.ts:7605

## catch server/services/active-execution-engine.ts:7755
items: 2
LANDS: P: logs and continues (server/services/active-execution-engine.ts:7755-7756)
SINK: contained (terminates at server/services/active-execution-engine.ts:7756: dropped)
R6: log server/services/active-execution-engine.ts:7756
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8326
items: 6
LANDS: R: FeeUnpricedError records the open failure and returns {opened:false, FEE_UNPRICED} (server/services/active-execution-engine.ts:8328-8331) · T: other errors rethrow (server/services/active-execution-engine.ts:8327) to processSignal catch server/services/active-execution-engine.ts:9509 (R)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome)
R6: FeeUnpriced arm: log server/services/active-execution-engine.ts:8329 + counter server/services/active-execution-engine.ts:8330; thrown arm: log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514; both row server/services/active-execution-engine.ts:7437 [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E3 server/services/active-execution-engine.ts:8327

## catch server/services/active-execution-engine.ts:8454
items: 10
LANDS: P: logs and continues (server/services/active-execution-engine.ts:8454-8456)
SINK: contained (terminates at server/services/active-execution-engine.ts:8456: dropped)
R6: log server/services/active-execution-engine.ts:8456
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8475
items: 10
LANDS: P: logs and continues (server/services/active-execution-engine.ts:8475-8476)
SINK: contained (terminates at server/services/active-execution-engine.ts:8476: dropped)
R6: log server/services/active-execution-engine.ts:8476
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8559
items: 10
LANDS: P: logs and continues (server/services/active-execution-engine.ts:8559-8560)
SINK: contained (terminates at server/services/active-execution-engine.ts:8560: dropped)
R6: log server/services/active-execution-engine.ts:8560
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8670
items: 24
LANDS: P: logs, the stamp stays null (server/services/active-execution-engine.ts:8670-8671)
SINK: durable server/services/active-execution-engine.ts:8682 (createClosedTrade)
R6: log server/services/active-execution-engine.ts:8671
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8803
items: 14
LANDS: P: warns, volume24h keeps its default (server/services/active-execution-engine.ts:8803-8804) [UNREACHABLE: getVolume cannot throw. Refusals return at server/services/market-volume-cache.ts:111 and :114, values at :120, :127, :136, fetchFromKraken catches everything at server/services/market-volume-cache.ts:175-178 and returns setVolume(key,0), and the helpers it calls are synchronous and throwless (server/services/market-volume-cache.ts:51-95); the header states it at server/services/market-volume-cache.ts:104. Recorded on the R4 output as an unreachable handler; an OBJ-6 fix-on-find candidate inside this batch. The real identity (a genuine zero and a no-data zero write the same volume24h 0 and Very Low to server/services/active-execution-engine.ts:8811) belongs to the pool fallback at server/services/active-execution-engine.ts:8780-8807. Langston 1585539380389347391 R4; CC-A at the pin]
SINK: durable server/services/active-execution-engine.ts:8811 (createActiveOpenPosition)
R6: log server/services/active-execution-engine.ts:8804
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8936
items: 19
LANDS: P: logs and continues (server/services/active-execution-engine.ts:8936-8937)
SINK: durable: the losing open's closed_trades record survives with closed_at null (server/services/active-execution-engine.ts:8935 delete not done); first reader server/storage.ts:4203-4216 (findOpenTradeRecord), where it and the winner's record give status many, so a later close of that symbol is refused [pass 3 re-trace, Langston 1585546943885615205 R1, pass 3; failure-only value, so no mark; CC-A at the pin; was: contained (terminates at server/services/active-execution-engine.ts:8937: dropped)]
R6: log server/services/active-execution-engine.ts:8937 [identical-value reading, Langston 1585512258325455081: the counter at server/services/active-execution-engine.ts:8940 and the attempt row's block_detail (server/services/active-execution-engine.ts:640-642) carry the same text whether or not the delete threw, so neither discriminates the failure; counter struck, row not added]
R4: FINDING (folded into OBJ-5's findings list) — the recordOpenFailed reason (server/services/active-execution-engine.ts:8940) and the durable block_detail (server/services/active-execution-engine.ts:642) both say the orphaned trade record was deleted, on the one path whose premise is an orphaned record, even when deleteClosedTrade threw; the orphaned record stays
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9005
items: 38
LANDS: P: logs and continues (server/services/active-execution-engine.ts:9005-9006)
SINK: contained (terminates at server/services/active-execution-engine.ts:9006: dropped)
R6: log server/services/active-execution-engine.ts:9006
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9041
items: 38
LANDS: P: logs and continues (server/services/active-execution-engine.ts:9041-9042)
SINK: contained (terminates at server/services/active-execution-engine.ts:9042: dropped)
R6: log server/services/active-execution-engine.ts:9042
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9072
items: 19
LANDS: P: logs and continues (server/services/active-execution-engine.ts:9072-9073)
SINK: contained (terminates at server/services/active-execution-engine.ts:9073: dropped)
R6: log server/services/active-execution-engine.ts:9073
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9135
items: 19
LANDS: P: MoneyHeldUnavailable warns and leaves portfolioValue null in the audit (server/services/active-execution-engine.ts:9135-9137) · T: other errors rethrow (server/services/active-execution-engine.ts:9136) to the post-open catch server/services/active-execution-engine.ts:9161
SINK: durable server/services/active-execution-engine.ts:7437 (promotion attempt row carries the audit)
R6: log server/services/active-execution-engine.ts:9137 + row server/services/active-execution-engine.ts:7437 (promotion attempt row with portfolio value null) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: E3 server/services/active-execution-engine.ts:9136

## catch server/services/active-execution-engine.ts:9161
items: 64
LANDS: P: if the trade already opened, logs and returns {opened:true, postOpenError} (server/services/active-execution-engine.ts:9162-9165) · R: otherwise logs, records TRADE_INSERT_ERROR and returns {opened:false} (server/services/active-execution-engine.ts:9168-9173); finally settles the paper entry (server/services/active-execution-engine.ts:9174-9176)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome); then durable server/services/active-execution-engine.ts:7428 (finalizePromotion; on the P arm the OPENED verdict deletes the queue row, server/core/rtb/ready_to_buy_service.ts:2002) and durable server/services/active-execution-engine.ts:7437 (attempt row) [P arm, class N mark: the value at its first reader is identical to a non-error outcome. R4: server/services/active-execution-engine.ts:9165 returns opened true with postOpenError, and classifyOpenOutcome returns OPENED off o.opened alone (server/services/promotion-outcome-class.ts:153), so server/services/active-execution-engine.ts:7422 reads a clean open; the verdict is blind to postOpenError by design (server/services/active-execution-engine.ts:9163); non-error producer server/services/active-execution-engine.ts:9160 (the clean open). The arm ships whichever audit was current: a throw inside server/services/active-execution-engine.ts:9141-9148 returns the server/services/active-execution-engine.ts:9093 version, so portfolio_value and the feed readings are absent from the attempt row without a trace. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R2; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:9164 or server/services/active-execution-engine.ts:9168 + counter server/services/active-execution-engine.ts:9172 (R arm only) + row server/services/active-execution-engine.ts:7437 (R arm: stage TRADE_INSERT_ERROR; P arm: error_text = postOpenError, server/services/active-execution-engine.ts:635) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9162

## catch server/services/active-execution-engine.ts:9365
items: 2
LANDS: P: warns, strategyMode and overlay keep defaults (server/services/active-execution-engine.ts:9365-9366)
SINK: decision server/services/active-execution-engine.ts:9431 (mode overlay multiplier on the stop) [class N mark: the value at its first reader is identical to a non-error outcome. R4: modeOverlay stays null at server/services/active-execution-engine.ts:9366; non-error producers server/services/active-execution-engine.ts:9360 (getActiveModeForClass returns null). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/active-execution-engine.ts:9366
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9381
items: 2
LANDS: P: warns, same-class count stays undefined (server/services/active-execution-engine.ts:9381-9382)
SINK: decision server/services/active-execution-engine.ts:9391 (evaluateAmrGates)
R6: log server/services/active-execution-engine.ts:9382
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9483
items: 8
LANDS: P: logs and continues (server/services/active-execution-engine.ts:9483-9484)
SINK: contained (terminates at server/services/active-execution-engine.ts:9484: dropped)
R6: log server/services/active-execution-engine.ts:9484
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9509
items: 10
LANDS: R: logs, records the open failure if attempted, returns {opened:false} (server/services/active-execution-engine.ts:9509-9515)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome)
R6: log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 (when i3.attempted) + row server/services/active-execution-engine.ts:7437 (stage OTHER, block detail = the reason, server/services/active-execution-engine.ts:637-642) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9514

## catch server/services/daily-loss-budget.ts:331
items: 1
LANDS: P: rolls the kill latch back, counts, fires a critical alert, returns (server/services/daily-loss-budget.ts:331-347)
SINK: decision server/services/daily-loss-budget.ts:306 (killInProgress pre-guard read on the next close)
R6: counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235 + row server/services/daily-loss-budget.ts:341
EXCEPTION: E2 server/services/daily-loss-budget.ts:396

## catch server/services/daily-loss-budget.ts:382
items: 4
LANDS: P: counts and logs, returns void (server/services/daily-loss-budget.ts:382-383)
SINK: contained (terminates at server/services/daily-loss-budget.ts:383: diagnostic count only)
R6: counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235
EXCEPTION: E2 server/services/daily-loss-budget.ts:362

## catch server/services/fx5-scanner.ts:1806
items: 48
LANDS: P: logs and returns null, the same value the no-filters arm returns (server/services/fx5-scanner.ts:1806-1808; normal arm server/services/fx5-scanner.ts:661) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave R; CC-A, letter-led re-pass 1585465971458576556]
SINK: decision: a throw before server/services/fx5-scanner.ts:1687 skips updateCurrentBatch, so the previous scan batch stays in currentBatch, which carries no age (server/services/fx5-scanner.ts:1844-1846); VTS takes it as its pool when it holds at least 10 pairs (server/services/vts-runner.ts:3310-3312). The null itself is discarded (server/services/fx5-scanner.ts:581, :586, :621). Every listed call (658-821) is before 1687; a throw after it skips the pool, stage-3 and scan-completion writes instead (not traced) [pass 3c re-trace, Langston 1585553879305556071 R3; failure-only value, no mark; CC-A at the pin; was: contained (terminates at server/services/fx5-scanner.ts:591: the scan promise's value is discarded; the initial call at server/services/fx5-scanner.ts:621 ignores it too)]
R6: log (server/services/fx5-scanner.ts:1807)
EXCEPTION: E2 server/services/fx5-scanner.ts:1408

## catch server/services/fx5-scanner.ts:693
items: 2
LANDS: P: logs, sets contextFailed=true and leaves earlyContext null; isPassiveLearningMode becomes false, the same value the engine-active arm gives (server/services/fx5-scanner.ts:693-700) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave S; CC-A, letter-led re-pass 1585465971458576556]
SINK: decision server/services/fx5-scanner.ts:706 (if isPassiveLearningMode)
R6: log (server/services/fx5-scanner.ts:694, server/services/fx5-scanner.ts:701)
EXCEPTION: no

## catch server/services/fx5-scanner.ts:917
items: 7
LANDS: P: silent catch, falls back to ticker data (server/services/fx5-scanner.ts:917)
SINK: decision server/services/fx5-scanner.ts:1043 (ohlcDataMap lookup finds nothing) [class N mark: the value at its first reader is identical to a non-error outcome. R4: no OHLC entry for the symbol at server/services/fx5-scanner.ts:917-919; non-error producers server/services/fx5-scanner.ts:892 (skipped for missing metrics) and server/services/fx5-scanner.ts:896 (OHLC absent or under 10 bars). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: nothing server/services/fx5-scanner.ts:917
EXCEPTION: no

## catch server/services/fx5-scanner.ts:956
items: 7
LANDS: P: silent catch, falls back to ticker data (server/services/fx5-scanner.ts:956)
SINK: decision server/services/fx5-scanner.ts:1190 (OHLC lookup finds nothing) [class N mark: the value at its first reader is identical to a non-error outcome. R4: no OHLC entry at server/services/fx5-scanner.ts:956-958; non-error producers server/services/fx5-scanner.ts:936 (OHLC absent or under 10 bars). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: nothing server/services/fx5-scanner.ts:956
EXCEPTION: no

## catch server/services/rtb-retirement-ask.ts:88
items: 2
LANDS: R: returns {ok:false, reason read_error} (server/services/rtb-retirement-ask.ts:88-90)
SINK: refresh path: decision server/core/rtb/rtb-price-retirement.ts:56 (decideRetirement, called at server/core/rtb/ready_to_buy_service.ts:1191) · birth path: decision server/services/signal-orchestrator.ts:401 (a.ok, inside _birthPriced) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
R6: counter server/core/rtb/ready_to_buy_service.ts:1193 (_tallyPriceOutcome; its key carries the reason, <class>:unpriced:read_error:<message>, server/core/rtb/rtb-price-retirement.ts:56, server/core/rtb/ready_to_buy_service.ts:1553); nothing at the handler [step (d) re-check per Langston 1585512258325455081, :8803 discriminator: the refresh summary log (server/services/rtb-refresh-service.ts:550, not :549) is struck, because it carries only the askAdmissible count, which drops the same way for any unusable ask; CC-A at the pin]
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1138
items: 5
LANDS: P: silent catch, regime stability stays undefined (server/services/signal-orchestrator.ts:1138)
SINK: contained (terminates at server/core/filters/signal_quality_evaluator.ts:609: an undefined regimeStability makes the test false and the governance gate is skipped; even entered, the one call server/services/signal-orchestrator.ts:1388 passes gateShadowMode true, so the only reachable arm is the shadow log server/core/filters/signal_quality_evaluator.ts:622, failures is untouched and passed at server/core/filters/signal_quality_evaluator.ts:630 is byte-identical) [CONTINGENT ON CONFIG, NOT STRUCTURAL: gateShadowMode is the standing Kyle decision #514 (server/core/filters/signal_quality_evaluator.ts:614-620); if it is turned live this sink becomes decision server/core/filters/signal_quality_evaluator.ts:609 then failures.push at server/core/filters/signal_quality_evaluator.ts:624. regimeStability is read only at server/core/filters/signal_quality_evaluator.ts:609, :611, :622, :624, :625; the confidence floor the server/services/signal-orchestrator.ts:1366 comment names was deleted (server/core/filters/signal_quality_evaluator.ts:568-578), so that comment is stale. Was decision server/core/filters/signal_quality_evaluator.ts:609; Langston 1585539380389347391 R3; CC-A at the pin]
R6: nothing server/services/signal-orchestrator.ts:1138
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1424
items: 16
LANDS: P: warns and falls through to the reject path (server/services/signal-orchestrator.ts:1424-1425)
SINK: decision server/services/signal-orchestrator.ts:1429 (pass-or-exploratory test) [class N mark: the value at its first reader is identical to a non-error outcome. R4: _exploAdmit stays at its initial null (so:1407) at server/services/signal-orchestrator.ts:1425; non-error producers server/services/signal-orchestrator.ts:1408 (not paper), server/services/signal-orchestrator.ts:1411 (not NetEV-only), server/services/signal-orchestrator.ts:1420-1421 (the lane declines). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/signal-orchestrator.ts:1425
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1542
items: 16
LANDS: P: classifies the failure, logs, counts it under its own post-SQE reason position_cap_<why> and returns null, the same value the cap-reached arm returns, so no consumer can tell the two apart; the reason is evidence only (server/services/signal-orchestrator.ts:1542-1550; compared arm server/services/signal-orchestrator.ts:1536-1540) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave R; CC-A, letter-led re-pass 1585465971458576556]
SINK: decision at the caller's presence test (server/services/signal-orchestrator.ts:3148 and the sibling `if (sizedSignal)` tests in evaluateSymbol; server/services/signal-orchestrator.ts:607/616-618 pass the null up) [class N mark, refusal arm: the value at its first reader is identical to a non-error outcome. R4: the fail-closed catch returns null (server/services/signal-orchestrator.ts:1549), as the cap-reached refusal does (server/services/signal-orchestrator.ts:1540), so the caller drops the signal the same way; the reason stays distinguishable as the post-SQE funnel reason position_cap_<why> (server/services/signal-orchestrator.ts:1548; server/core/observability/active-funnel-tracker.ts:389-392, checkpointed to file). Fail-closed by design (B-SIZING-DEC-RESTORE P-9, server/services/signal-orchestrator.ts:1543-1545); non-error producers server/services/signal-orchestrator.ts:1536-1540 (the cap refusing). Rule 24 outcome 2, by design, not a finding. Langston 1585546943885615205 R1, pass 3; CC-A at the pin]
R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)
EXCEPTION: E3 server/services/signal-orchestrator.ts:1546

## catch server/services/signal-orchestrator.ts:2020
items: 19
LANDS: P: logs, the factor is not applied (server/services/signal-orchestrator.ts:2020-2021)
SINK: decision server/services/signal-orchestrator.ts:2134 (floor clamp of the modulated confidence chain) [class N mark: the value at its first reader is identical to a non-error outcome. R4: the chain is left unmultiplied at server/services/signal-orchestrator.ts:2020-2024; non-error producers server/services/signal-orchestrator.ts:1996-2000 (interval unsupported), server/services/signal-orchestrator.ts:2009 (applyFactor false), server/services/signal-orchestrator.ts:2026-2030 (series short), server/services/signal-orchestrator.ts:2038-2042 (no symbol context). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/signal-orchestrator.ts:2021
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2088
items: 38
LANDS: P: logs, the factor is not applied (server/services/signal-orchestrator.ts:2088-2089)
SINK: decision server/services/signal-orchestrator.ts:2134 (floor clamp of the modulated confidence chain) [class N mark: the value at its first reader is identical to a non-error outcome. R4: the chain is left unmultiplied at server/services/signal-orchestrator.ts:2088-2093; non-error producers server/services/signal-orchestrator.ts:2057 false (not crypto or no OHLC) and server/services/signal-orchestrator.ts:2052 false (no symbol context). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/signal-orchestrator.ts:2089
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2222
items: 19
LANDS: P: warns, archive row lost (server/services/signal-orchestrator.ts:2222-2223)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2223: dropped)
R6: log server/services/signal-orchestrator.ts:2223
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2406
items: 6
LANDS: P: MoneyHeldUnavailable sets the scan outcome, logs, returns; finally ends the gate scan (server/services/signal-orchestrator.ts:2406-2409) · T: other errors rethrow to the scan catch server/services/signal-orchestrator.ts:2777
SINK: contained (terminates at server/services/signal-orchestrator.ts:2781: entry-gate log only)
R6: log server/services/signal-orchestrator.ts:2409
EXCEPTION: E3 server/services/signal-orchestrator.ts:2407

## catch server/services/signal-orchestrator.ts:2525
items: 23
LANDS: P: logs and goes to the next symbol (server/services/signal-orchestrator.ts:2525-2526)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped)
R6: log server/services/signal-orchestrator.ts:2526
EXCEPTION: E2 server/services/signal-orchestrator.ts:2484

## catch server/services/signal-orchestrator.ts:2746
items: 22
LANDS: P: observes evidence, counts patternEvalErrors, logs, next symbol (server/services/signal-orchestrator.ts:2746-2755)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count)
R6: evidence server/services/signal-orchestrator.ts:2747-2753 (pattern_error on the pattern child and parents in flight, upstream_error on the children still planned; paper crypto inside an evidence window only, server/core/observability/entry-gate-evidence.ts:230-232) + counter server/services/signal-orchestrator.ts:2754 + log server/services/signal-orchestrator.ts:2755 [census: so:2747 is an evidence observe, not a log, and so:2748-2753 were omitted; CC-A at the pin]
EXCEPTION: E2 server/services/signal-orchestrator.ts:2734

## catch server/services/signal-orchestrator.ts:2777
items: 19
LANDS: P: sets scan outcome error and logs; finally ends the gate scan (server/services/signal-orchestrator.ts:2777-2781)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)
R6: log server/services/signal-orchestrator.ts:2779 + evidence server/services/signal-orchestrator.ts:2781 (scan_end with outcome error, server/core/observability/entry-gate-evidence.ts:241-245; paper crypto inside an evidence window only, server/core/observability/entry-gate-evidence.ts:230-232) [census anchor read, Langston 1585522800947626026 condition 3; CC-A at the pin]
EXCEPTION: E2 server/services/signal-orchestrator.ts:2484

## catch server/services/signal-orchestrator.ts:3351
items: 7
LANDS: P: logs, the 1H patterns are kept (server/services/signal-orchestrator.ts:3351-3352)
SINK: decision server/services/signal-orchestrator.ts:3381 (pattern signals filtered into strategy input) [class N mark: the value at its first reader is identical to a non-error outcome. R4: patternSignals keeps the 1H set at server/services/signal-orchestrator.ts:3351; non-error producers server/services/signal-orchestrator.ts:3347 false (the cascade finds nothing) and server/services/signal-orchestrator.ts:3323 (cascade disabled). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 (the mark replaces the contained rewrite of 1585522800947626026 item 4); CC-A at the pin]
R6: log server/services/signal-orchestrator.ts:3352
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:3781
items: 144
LANDS: S: records entry-gate evidence, logs and returns the partial signals array as the result (server/services/signal-orchestrator.ts:3781-3793) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
SINK: decision server/services/signal-orchestrator.ts:2459 (validation of the returned signals)
R6: evidence lines (server/services/signal-orchestrator.ts:3782-3789) + log (server/services/signal-orchestrator.ts:3790)
EXCEPTION: E2 server/services/signal-orchestrator.ts:3147; E4 server/services/signal-orchestrator.ts:2454

## catch server/services/trade-safety.ts:333
items: 2
LANDS: R: returns {ok:false, code GUARDRAIL_READ_FAIL} (server/services/trade-safety.ts:333-344)
SINK: decision server/services/trade-safety.ts:938 (cooldown check refusal)
R6: log server/services/trade-safety.ts:339 + log server/services/trade-safety.ts:939 + counter server/services/trade-safety.ts:940 (recordBlock → rtbMetricsService.recordBlock, :910) [blind confirmation read 2026-12-24, confirmed at the pin by CC-A]
EXCEPTION: no

## finally of try server/core/rtb/ready_to_buy_service.ts:1858, then boundary promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
items: 1
LANDS: finally deletes the claimed row id when not held, then T → R3 | P: promotion-check catch logs (server/core/rtb/ready_to_buy_service.ts:1970-1972; server/services/active-execution-engine.ts:7488-7489; only caller server/services/active-execution-engine.ts:7399)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1971 (claimedRows release) [class N mark, claim arm: the value at its first reader is identical to a non-error outcome. R4: held stays false, so the finally deletes the claim at server/core/rtb/ready_to_buy_service.ts:1971; non-error producers every return of promoteSignal before held is set (server/core/rtb/ready_to_buy_service.ts:1844-1966). Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:7489
EXCEPTION: no

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 127
LANDS: finally evicts the ladder shadow, miss, tally and cold-mark maps and flushes skips, then T → R3 | R: force-close returns failure or committed (server/services/active-execution-engine.ts:2439-2449) · P: per-position catch (server/services/active-execution-engine.ts:4722) · P: outage-booking catch (server/services/active-execution-engine.ts:5752-5758)
SINK: contained (terminates at server/services/active-execution-engine.ts:6721: in-memory entries evicted); then force-close: committed, decision server/services/active-portfolio-manager.ts:458 (guarded: only a paper xStock close sets committedReason, server/services/active-execution-engine.ts:2423, and guarded is paper xStock, server/services/active-portfolio-manager.ts:397; result.committed reads true, as after a clean commit) [class N mark, committed arm: the value at its first reader is identical to a non-error outcome. R4: the catch path returns success and committed true with the close reason (server/services/active-execution-engine.ts:2447-2449), identical to the try-path return server/services/active-execution-engine.ts:2438-2440 after a clean commit; non-error producers server/services/active-execution-engine.ts:2438-2440 (the clean committed return). Amended per Langston 1585546943885615205 R2. Rule 24 outcome 2, by design, not a finding. Langston 1585539380389347391 R4, second pass; was contained at the catch, a class-N contained form reverted under the same ruling; CC-A at the pin]; not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-execution-engine.ts:5760 (outage copy written at server/services/active-execution-engine.ts:5686; it catches its own write failure, server/services/active-execution-engine.ts:5688-5690) · exit monitor: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
R6: log server/services/active-execution-engine.ts:2443; log server/services/active-execution-engine.ts:4723; log server/services/active-execution-engine.ts:5754 or server/services/active-execution-engine.ts:5757 [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
EXCEPTION: E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5759; E4 server/services/active-execution-engine.ts:2447

