# Blind confirmation read · 45 landing places (R2 handler rows) · pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded

## boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450
items: 1
LANDS: T → R3 | P: per-position catch logs and the loop goes to the next position (aee:4722-4723), for every call site outside the REST leg, including aee:5094 through checkExitConditions (aee:4445) | R: for the call at aee:4119 only, the REST catch classifies it as a REST failure reason, records another skip and `continue`s (aee:4166-4175); a throw from that second record lands at aee:4722
SINK: 4722 arm: contained (terminates at aee:4723: logged, dropped) | 4166 arm: aee:1510 decision (streak against threshold, inside the second _recordPriceSkip at aee:4174)
R6: log (aee:4723; aee:4171 on the 4166 arm); nothing else on the 4722 arm
EXCEPTION: E2 aee:1451 (streak and reason tally set before the awaits at aee:1469/1495/1537/1545); E4 aee:4166 (REST-leg call lands differently)

## boundary acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
items: 1
LANDS: T → R3 | R: per-signal catch at rtb:1408 logs, counts droppedError and pushes the row onto bulkDeletes (rtb:1412-1420), so the signal is dropped
SINK: rtb:1429 decision (bulkDeletes.includes keeps the isRefreshing latch), then rtb:1439 durable (deleteRtbSignalsByIds)
R6: log (rtb:1412) + counter (rtb:1418, only when _fCls is set; it is set after this call at rtb:1173, so for this call it is unset and nothing is counted)
EXCEPTION: E2 rtb:1209 (the handler's try archives before the later await at rtb:1291; not reached before this call)

## boundary evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
items: 1
LANDS: T → R3 | R: processSignal catch returns {opened:false, stage 'OTHER'} for the open-gate call (aee:7844 → aee:9509-9515) | P: rank path through getRankedSignals (rtb:2512) rejects to checkRtbPromotion, which logs (aee:7488-7489) | P: promote-rank stamp catch warns and the open proceeds (aee:7393-7394) | R: signals route returns 500 (server/routes.ts:4780-4782) | P: shadow-capture .catch warns (rtb:2525-2526, via rtb:2608 unless an inner try in captureShadowPool takes it first: not read)
SINK: open-gate arm: decision (classifyOpenOutcome on the returned outcome, aee:7422) | rank arm: contained (terminates at aee:7489: logged, pass abandoned, latch released at aee:7493) | stamp arm: contained (terminates at aee:7394) | route arm: contained (terminates at server/routes.ts:4782: HTTP response) | shadow arm: contained (terminates at rtb:2526)
R6: log (aee:9510, aee:7489, aee:7394, routes.ts:4781, rtb:2526) + counter (aee:9514 when an attempt was counted)
EXCEPTION: E4 aee:9509

## boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72
items: 2
LANDS: T → R3 | R: open path fill economics (fill-econ-inputs.ts:31 → aee:8251-8256, returns {opened:false, stage 'FILL_ECONOMICS'}) | R: maker-leg entry fee (aee:8259 → processSignal catch aee:9509-9515) | R: close maker leg (aee:5986 → 5987-5991, count refusal, return) | T: aee:1161 rethrows as FeeUnpricedError (its callers not followed) | R: open-trade insert catch (aee:8645 → aee:9161-9172) | P: RTB re-decide (rtb:850 → rtb:894) | P: RTB re-price (rtb:1222 → rtb:1241) | R: refresh SQE (sqe:543 → rtb:1408, row deleted) | P: birth build (signal-orchestrator.ts:1210 and the SQE at :1388 → :3781) | P: xStock birth via dispatch (same calls → active-dispatch.ts:298, counts _dispatchErrors) | P: xStock VTS eval (eval-cycle.ts:856 → :1496, counts errors) | P: VTS signal (vts-runner.ts:2204 → :6394) | P: cost-environment-writer.ts:181 records FEE_READ_FAILED and carries on | P: refusal-outcome-resolver.ts:790, feeRate stays null | P: active-engine-service.ts:499 keeps the reason text | S: market-indicators.ts:380-383 returns the cached friction score | R: pre-execution-validator.ts:289 returns canExecute:false (also via slippage-fee-model.ts:182) | R: routes return 500 (server/routes.ts:8489, :8526, :12102, :13226; :776 and :1799 via telemetry-aggregator.ts:1034) | T: server/api/diagnostics/tec-costs.ts:45,93 have no try, so it goes to Express. Not followed: indirect callers through cost-model.ts:132, :234, :283
SINK: by arm, first: aee:5601 decision (close-refusal streak) on the close leg; aee:7422 decision on the open arms; rtb:1118 decision on the re-decide arm; rtb:1429 decision on the refresh SQE arm; contained on the log/500 arms (terminates at the handler log or response)
R6: log (at each catch cited) + counter (eval-cycle errors, _dispatchErrors at active-dispatch.ts:300, recordOpenFailed at aee:8251-8256 block and aee:9514) + row (cost-environment-writer reason codes, hypothesis: written by that writer, not traced)
EXCEPTION: E4 aee:5986 (first sink differs by caller)

## boundary queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738
items: 7
LANDS: T → R3 | P: the sole caller's .catch observes rtb_error and calls recordQueueFailure (server/services/signal-orchestrator.ts:1793-1795)
SINK: contained (terminates at rtb:589-595: in-memory count and lastQueueFailure; getQueueFailureStats at rtb:603 has no production reader found)
R6: log (rtb:596) + counter (rtb:589, not exposed by any caller found)
EXCEPTION: E2 rtb:3048 (row upserted before the later awaits rtb:3107 and rtb:3114; a throw there leaves the row queued although it is counted as dropped)

## boundary selectExitTrigger @ server/core/trading/exit-trigger.ts:69
items: 1
LANDS: T → R3 | P: only the paper caller can reach the throw (both VTS callers pass armed:true, vts-runner.ts:4119, :4925); it passes through checkExitConditions (aee:5058) to the per-position catch, which logs and moves on (aee:4722-4723)
SINK: contained (terminates at aee:4723: logged, dropped; this position is not evaluated this cycle)
R6: log (aee:4723)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1435
items: 6
LANDS: P: warns and carries on to the active dispatch; the ablation record is simply not emitted (server/asset_classes/xstock_spot/eval-cycle.ts:1435-1437)
SINK: contained (terminates at eval-cycle.ts:1436: dropped)
R6: log (eval-cycle.ts:1436)
EXCEPTION: no

## catch server/core/filters/signal_quality_evaluator.ts:240
items: 1
LANDS: S: warns and returns the module-constant default thresholds, indistinguishable from the no-screener-row success path (sqe:240-247)
SINK: sqe:533 decision (regimeWeight against regimeWeightMin; finalScoreMin at sqe:501 is shadow only)
R6: log (sqe:241)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:2825
items: 1
LANDS: P: sets _lookupFailed and leaves _holdingStrategy null (rtb:2825)
SINK: rtb:2831 decision (suppresses the HOLDER_MISS warn), then rtb:2834 durable (archive with holdingStrategy null)
R6: row (rtb:2834-2846: holdingStrategy null, same as a lookup that found nothing)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:2849
items: 1
LANDS: P: warns, then the duplicate-pair refusal returns as it would anyway (rtb:2849-2855)
SINK: contained (terminates at rtb:2850: dropped)
R6: log (rtb:2850)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:2946
items: 4
LANDS: P: warns and the queueing proceeds without the cooldown check (rtb:2946-2948)
SINK: rtb:3048 durable (upsertRtbSignal)
R6: log (rtb:2947)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:3049
items: 2
LANDS: T: records upsert_failed / upsert_unconfirmed and rethrows (rtb:3049-3054) → signal-orchestrator.ts:1793 .catch
SINK: contained (terminates at rtb:589-595 through recordQueueFailure: in-memory count, no production reader found)
R6: log (rtb:596) + counter (rtb:589)
EXCEPTION: E3 rtb:3051 (error classified, label only; the throw on is the same)

## catch server/core/rtb/ready_to_buy_service.ts:3088
items: 2
LANDS: P: warns and continues; the book is not subscribed (rtb:3088-3090)
SINK: contained (terminates at rtb:3089: dropped)
R6: log (rtb:3089)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:894
items: 1
LANDS: P: warns; refreshedMT and policyRejection stay null (rtb:894-896)
SINK: rtb:1118 decision (policyRejection null reads as no rejection), then the refreshedMT fallback to the stored snapshot
R6: log (rtb:895)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1478
items: 2
LANDS: P: logs and returns as after a successful raise (aee:1478-1482); the position is already in _priceSkipEscalated, so it is not retried
SINK: contained (terminates at aee:1479: dropped)
R6: log (aee:1479; the loud log at aee:1468 precedes it)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1504
items: 2
LANDS: P: empty catch, falls through to the escalation (aee:1504)
SINK: contained (terminates at aee:1504: dropped)
R6: nothing (aee:1504)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:1553
items: 2
LANDS: P: logs and returns normally (aee:1553-1555); _priceSkipEscalated was already set at aee:1512, so no retry
SINK: contained (terminates at aee:1554: dropped)
R6: log (aee:1554; the escalation line at aee:1541 precedes it)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:4382
items: 7
LANDS: P: counts ladderErrors, logs, and the exit evaluation still runs (aee:4382-4388)
SINK: contained (terminates at aee:4728: ladderErrors goes into the EVAL_EXIT stdout line)
R6: counter (aee:4386, printed at aee:4728) + log (aee:4387)
EXCEPTION: E2 aee:4376 (_ladderAccumulate and the accept/refuse counts are written before the await at aee:4379)

## catch server/services/active-execution-engine.ts:5425
items: 6
LANDS: P: logs, then the no-decision path returns null as usual (aee:5425-5435)
SINK: contained (terminates at aee:5426: dropped)
R6: log (aee:5426)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6413
items: 1
LANDS: P: warns; the close continues without the exit-decision archive record (aee:6413-6418)
SINK: contained (terminates at aee:6417: dropped)
R6: log (aee:6414)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7423
items: 4
LANDS: P: sets openThrew and logs; outcome stays null and verdict stays at its initial RESTORE_CHEAP (aee:7423-7425)
SINK: rtb:1999 decision (finalizePromotion on verdict, called at aee:7428), then aee:592 durable (attempt row with errorText / OPEN_THREW)
R6: log (aee:7425) + row (aee:7437 → aee:592)
EXCEPTION: E1 aee:7599 (executePromotedSignal catches its own errors and returns an outcome)

## catch server/services/active-execution-engine.ts:7431
items: 4
LANDS: P: logs; finalizeResult stays null (aee:7431-7433)
SINK: aee:7437 → aee:592 durable (attempt row with finalize_result NULL)
R6: log (aee:7432) + row (aee:592)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7599
items: 1
LANDS: R: returns {opened:false, stage:'OTHER', reason, attempted} (aee:7599-7605)
SINK: aee:7422 decision (classifyOpenOutcome), then rtb:1999 decision (finalizePromotion) and aee:592 durable
R6: row (aee:592, stage OTHER with the reason); no log in this handler; log at aee:7430
EXCEPTION: E1 aee:9509 (processSignal catches its own errors)

## catch server/services/active-execution-engine.ts:8936
items: 19
LANDS: P: logs the failed delete and goes on to return the duplicate-position refusal, whose reason text still says the orphan was deleted (aee:8936-8941)
SINK: contained (terminates at aee:8937: dropped; the orphaned record remaining is a state effect, not the value)
R6: log (aee:8937); the counter at aee:8940 and the returned reason claim the record was deleted
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9005
items: 38
LANDS: P: warns; the open continues without the admit archive row (aee:9005-9007)
SINK: contained (terminates at aee:9006: dropped)
R6: log (aee:9006)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9041
items: 38
LANDS: P: logs; the open continues (aee:9041-9043)
SINK: contained (terminates at aee:9042: dropped)
R6: log (aee:9042)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9072
items: 19
LANDS: P: warns; the open continues and the RTB signal is not consumed here (aee:9072-9074)
SINK: contained (terminates at aee:9073: dropped)
R6: log (aee:9073)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9135
items: 19
LANDS: P: on MoneyHeldUnavailable warns and records portfolioValue null (aee:9135-9138) | T: any other error rethrows (aee:9136) to aee:9161, which, the trade already counted, returns {opened:true, postOpenError} (P, aee:9162-9165)
SINK: null arm: aee:592 durable (attempt row, portfolio_value NULL, via the audit built at aee:9143) | rethrow arm: aee:7422 decision, then aee:592 durable with errorText
R6: log (aee:9137; aee:9164 on the rethrow arm) + row (aee:592)
EXCEPTION: E3 aee:9136

## catch server/services/active-execution-engine.ts:9483
items: 8
LANDS: P: logs and returns the same SIZING_INVALID refusal (aee:9483-9486)
SINK: contained (terminates at aee:9484: dropped)
R6: log (aee:9484)
EXCEPTION: no

## catch server/services/daily-loss-budget.ts:331
items: 1
LANDS: P: releases the killInProgress latch, records the failure, fires a critical alert and returns (server/services/daily-loss-budget.ts:331-347)
SINK: daily-loss-budget.ts:339 → read at :306 and :327 decision (latch), then durable alert rows (:261, :292)
R6: counter (daily-loss-budget.ts:234, read only by getDailyLossEvalStats :237, no caller found) + log (:235) + row (:261, :292)
EXCEPTION: E2 daily-loss-budget.ts:396 (doKill trips the switch, durable, before the later alert await at :399)

## catch server/services/rtb-retirement-ask.ts:88
items: 2
LANDS: R: returns {ok:false, reason:'read_error:...'} (server/services/rtb-retirement-ask.ts:88-90)
SINK: refresh path: rtb:1191 decision (decideRetirement with ask not ok) | birth path: signal-orchestrator.ts:401 decision (a.ok), passed to the SQE at :1378
R6: counter (rtb:1193 price tally) + log (server/services/rtb-refresh-service.ts:550 askAdmissible count; the reason itself is not logged at the handler)
EXCEPTION: no

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 194
LANDS: T → R3 (through closePosition/withPositionClose, which only releases latches: aee:5808-5810, position-close-latch.ts:158-170) | R: forceClosePosition, not committed, returns {success:false, error} (aee:2441-2449) | S: forceClosePosition, after onPaperXstockCloseCommitted fired, returns the same success object as a clean close (aee:2447-2448) | P: exit-monitor calls at aee:4583 and aee:4706 land in the per-position catch, which logs (aee:4722-4723) | P: outage booking catch logs and keeps the hit held; breaks the loop on a connection-class error (aee:5752-5758)
SINK: not-committed arm: server/services/active-portfolio-manager.ts:462 decision (!result.success) | committed arm: apm:462 decision (reads as success) | monitor arm: contained (terminates at aee:4723) | outage arm: aee:5753 decision (error class), then aee:5760 durable (outage positions file)
R6: log (aee:2443, aee:4723, aee:5754 or aee:5757)
EXCEPTION: E2 aee:5812 (the close body writes durable records between its awaits); E3 aee:5753; E4 aee:2447

## catch server/services/active-execution-engine.ts:3730
items: 10
LANDS: P: logs; continues to record the book-state event (aee:3730-3733)
SINK: contained (terminates at aee:3731: dropped)
R6: log (aee:3731)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6074
items: 7
LANDS: R: on FeeUnpricedError logs, counts a close refusal with CLOSE_REFUSAL_FEE_UNPRICED and returns, position left OPEN (aee:6074-6078) | T: any other error rethrows (aee:6075) to closePosition's callers (aee:2441, aee:4722, aee:5752)
SINK: aee:5601 decision (refusal streak / reason in _countCloseRefusal), then aee:5604 durable alert | rethrow arm: as the _closePositionBody boundary
R6: log (aee:6076) + counter (aee:5596) + row (aee:5604, on the first refusal or a flatten)
EXCEPTION: E3 aee:6075

## catch server/services/active-execution-engine.ts:6781
items: 54
LANDS: P: warns; the close continues without the outcome-feedback update (aee:6781-6785)
SINK: contained (terminates at aee:6784: dropped)
R6: log (aee:6782)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6804
items: 18
LANDS: P: logs and goes on to delete the position (aee:6804-6806)
SINK: contained (terminates at aee:6805: dropped)
R6: log (aee:6805)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6831
items: 18
LANDS: P: records deleteError, logs, and carries on with the close (aee:6831-6833)
SINK: contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:242 when disabled, the default, otherwise at :255/:265: dropped)
R6: counter (aj19b-lifecycle-diagnostic.ts:261, only when enabled) + log (aee:6833)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6871
items: 18
LANDS: P: logs; the close continues (aee:6871-6873)
SINK: contained (terminates at aee:6872: dropped)
R6: log (aee:6872)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7336
items: 3
LANDS: R: notes a global cause 'guardrail_read', sets passFaultStop and breaks out of the pass (aee:7336-7339)
SINK: aee:6994 decision (settlePromotionGlobalStreaks on walked = !passFaultStop, called at aee:7486; streak compared at aee:7009)
R6: log (aee:7039, first occurrence per process only) + counter (aee:7036) + row (alert through aee:7011 once the streak limit is reached)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8454
items: 10
LANDS: P: logs; the ENTRY_GEOMETRY refusal returns as usual (aee:8454-8458)
SINK: contained (terminates at aee:8456: dropped)
R6: log (aee:8456)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8475
items: 10
LANDS: P: logs; the ENTRY_WINDOW refusal returns as usual (aee:8475-8478)
SINK: contained (terminates at aee:8476: dropped)
R6: log (aee:8476)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8559
items: 10
LANDS: P: warns; the DUP_POSITION refusal returns as usual (aee:8559-8563)
SINK: contained (terminates at aee:8560: dropped)
R6: log (aee:8560)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8803
items: 14
LANDS: S: warns; volume24h stays at its preset 0 and bucket 'Very Low', which the position row takes as real values (aee:8803-8804)
SINK: aee:8811 durable (createActiveOpenPosition with volume24h '0' / 'Very Low')
R6: log (aee:8804) + row (aee:8811)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:3781
items: 144
LANDS: P: logs and returns an empty signals list when nothing had been added (server/services/signal-orchestrator.ts:3781-3793) | S: returns the partial list built so far, not passed through the later NetEV filter if the throw came before it, indistinguishable from a full result (:3793)
SINK: signal-orchestrator.ts:2458 decision (validateStrategySignal over the returned signals; the count at caller :2456 is a log figure); on the empty arm contained (terminates at :3790: dropped)
R6: log (signal-orchestrator.ts:3790)
EXCEPTION: E2 signal-orchestrator.ts:3147 (earlier strategies are built and queued before later awaited calls)

## catch server/services/trade-safety.ts:333
items: 2
LANDS: R: returns {ok:false, code:'GUARDRAIL_READ_FAIL'} (server/services/trade-safety.ts:333-343)
SINK: trade-safety.ts:938 decision (!cooldownCheck.ok → recordBlock)
R6: log (trade-safety.ts:339) + counter (recordBlock, trade-safety.ts:940)
EXCEPTION: no
