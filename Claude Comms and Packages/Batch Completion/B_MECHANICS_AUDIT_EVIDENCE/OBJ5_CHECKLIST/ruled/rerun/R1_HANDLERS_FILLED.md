# R1 handler table · 66 landing places over 723 items

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 102
LANDS: T → R3 | R: through the close latch (no catch) to three callers: forced close returns success:false, or success:true if a guarded close had committed (server/services/active-execution-engine.ts:2441-2448); exit loop logs and takes the next position (server/services/active-execution-engine.ts:4722-4723); outage booking breaks on a connection-class error, else logs, hit stays held (server/services/active-execution-engine.ts:5752-5757)
SINK: decision server/services/active-execution-engine.ts:2447 (flatten result, read at server/services/active-portfolio-manager.ts:456); exit-loop path contained (terminates at server/services/active-execution-engine.ts:4724: dropped); outage path durable server/services/active-execution-engine.ts:5760 (outage copy)
R6: log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757)
EXCEPTION: E1 server/services/active-execution-engine.ts:5990; E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5753; E4 server/services/active-execution-engine.ts:2447

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
items: 1
LANDS: T → R3 | R: leaves through executeSimulatedTrade (server/services/active-execution-engine.ts:8054) to processSignal's catch, which logs, records open-failed and returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome)
R6: log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437)
EXCEPTION: E1 server/services/active-execution-engine.ts:1177

## boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
items: 23
LANDS: T → R3 | R: evaluateSymbol's catch logs and returns the signals built so far (server/services/signal-orchestrator.ts:3781-3793); pattern-pool catch counts the pair and logs (server/services/signal-orchestrator.ts:2746-2755); xStock dispatch catch counts and logs (server/asset_classes/xstock_spot/active-dispatch.ts:298-301)
SINK: decision server/services/signal-orchestrator.ts:2457 (partial signal list consumed); pattern and xStock paths contained (terminates at server/services/signal-orchestrator.ts:2756 and server/asset_classes/xstock_spot/active-dispatch.ts:302: dropped)
R6: log + counter (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2754-2755, server/asset_classes/xstock_spot/active-dispatch.ts:300-301)
EXCEPTION: E1 server/services/signal-orchestrator.ts:1378

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
items: 13
LANDS: T → R3 | R: only caller is the exit loop (server/services/active-execution-engine.ts:4445); its per-position catch logs and skips this position for the tick (server/services/active-execution-engine.ts:4722-4723)
SINK: contained (terminates at server/services/active-execution-engine.ts:4724: dropped)
R6: log (server/services/active-execution-engine.ts:4723)
EXCEPTION: E1 server/services/active-execution-engine.ts:5094; E2 server/services/active-execution-engine.ts:5330

## boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317
items: 5
LANDS: T → R3 | R: monitoringCycle's catch logs and writes an error trade-log row; no positions are checked further this cycle (server/services/active-execution-engine.ts:2561-2580)
SINK: durable server/services/active-execution-engine.ts:2568
R6: log + row (server/services/active-execution-engine.ts:2562, server/services/active-execution-engine.ts:2568)
EXCEPTION: E1 server/services/active-execution-engine.ts:3334

## boundary checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181
items: 1
LANDS: T → R3 | R: from the enqueue path, queueSQESignal rejects after the row insert and the .catch records a queue failure (server/services/signal-orchestrator.ts:1793-1796); from the refresh path, the refresh catch logs and reports the barrier closed (server/core/rtb/ready_to_buy_service.ts:1492-1497)
SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:600 and :1498: in-memory failure count and log only)
R6: log + counter (server/core/rtb/ready_to_buy_service.ts:589-599, :1493)
EXCEPTION: no

## boundary computeContext @ server/services/market-context-engine.ts:1243
items: 1
LANDS: T → R3 | R: orchestrator pattern catch counts and logs (server/services/signal-orchestrator.ts:2746-2755); evaluateSymbol catch returns partial signals (server/services/signal-orchestrator.ts:3781-3793); VTS runner catch logs per pair (server/services/vts-runner.ts:6394-6395); the eval-cycle catch is xStock only and this throw is crypto only (server/asset_classes/xstock_spot/eval-cycle.ts:417, server/services/market-context-engine.ts:1298)
SINK: decision server/services/signal-orchestrator.ts:2457 (evaluateSymbol path); other callers contained (terminates at server/services/signal-orchestrator.ts:2756 and server/services/vts-runner.ts:6396: dropped)
R6: log + counter (server/services/signal-orchestrator.ts:2754-2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
EXCEPTION: no

## boundary computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167
items: 1
LANDS: T → R3 | R: only caller's catch counts an evaluation failure and logs; no tier is acted on for this close (server/services/daily-loss-budget.ts:382-383)
SINK: contained (terminates at server/services/daily-loss-budget.ts:234: failure count read only by the stats accessor at :237)
R6: counter + log (server/services/daily-loss-budget.ts:234-235)
EXCEPTION: no

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
items: 2
LANDS: T → R3 | R: through evaluate (no try): at birth it leaves buildSizedSignalForStrategy (server/services/signal-orchestrator.ts:1388) to its callers' catches (server/services/signal-orchestrator.ts:3781, server/services/signal-orchestrator.ts:2746); at refresh the per-signal catch counts it and queues the row for delete (server/core/rtb/ready_to_buy_service.ts:1408-1420)
SINK: decision server/services/signal-orchestrator.ts:2457 (birth, partial signals); refresh path durable server/core/rtb/ready_to_buy_service.ts:1439
R6: log + counter (server/services/signal-orchestrator.ts:3790, server/core/rtb/ready_to_buy_service.ts:1412, :1418)
EXCEPTION: E1 server/core/filters/signal_quality_evaluator.ts:492

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
items: 118
LANDS: T → R3 | R: processSignal's catch logs, records open-failed (attempted is true past 7699) and returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515)
SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome)
R6: log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437)
EXCEPTION: E1 server/services/active-execution-engine.ts:8054; E2 server/services/active-execution-engine.ts:7974

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
items: 1
LANDS: T → R3 | R: background refresh .catch increments the fail count and logs (server/services/trailing-exit-controller.ts:317-327); the boot prime retries a transient error, else rethrows to primeTECConfig's per-class try (server/services/trailing-exit-controller.ts:1471-1482)
SINK: contained (terminates at server/services/trailing-exit-controller.ts:319: fail count, read by status accessors at :604 and :1399)
R6: log + counter (server/services/trailing-exit-controller.ts:319, :323, :1479)
EXCEPTION: E3 server/services/trailing-exit-controller.ts:1473

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
items: 1
LANDS: R: on MoneyHeldUnavailable logs and returns, no dispatch; T: any other error rethrown to the dispatch catch at 298 (server/asset_classes/xstock_spot/active-dispatch.ts:279-281)
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped)
R6: log (server/asset_classes/xstock_spot/active-dispatch.ts:280)
EXCEPTION: E3 server/asset_classes/xstock_spot/active-dispatch.ts:279

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
items: 5
LANDS: R: counts a dispatch error and logs CRITICAL; the signal is not dispatched and nothing is thrown on (server/asset_classes/xstock_spot/active-dispatch.ts:300-301)
SINK: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:300: diagnostic counter)
R6: counter + log (server/asset_classes/xstock_spot/active-dispatch.ts:300-301)
EXCEPTION: E1 server/asset_classes/xstock_spot/active-dispatch.ts:201; E2 server/asset_classes/xstock_spot/active-dispatch.ts:183

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
items: 20
LANDS: R: counts an error and logs; this pair's evaluation ends (server/asset_classes/xstock_spot/eval-cycle.ts:1497-1498)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1497: cycle diagnostic counter, summed into scanner diag at server/asset_classes/xstock_spot/scanner.ts:1027)
R6: counter + log (server/asset_classes/xstock_spot/eval-cycle.ts:1497-1498, server/asset_classes/xstock_spot/scanner.ts:1120)
EXCEPTION: E1 server/asset_classes/xstock_spot/eval-cycle.ts:381; E2 server/asset_classes/xstock_spot/eval-cycle.ts:1393

## catch server/asset_classes/xstock_spot/eval-cycle.ts:670
items: 3
LANDS: P: the reject-archive record is simply absent; archive-failure counter up, then continue (server/asset_classes/xstock_spot/eval-cycle.ts:670-671)
SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:670: counter)
R6: counter + log (server/asset_classes/xstock_spot/eval-cycle.ts:670, server/asset_classes/xstock_spot/scanner.ts:1117)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/fill-safety-config.ts:101
items: 1
LANDS: R: logs and sets null, cached 5 s and returned; the dispatcher refuses the fill (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106)
SINK: decision server/asset_classes/xstock_spot/active-dispatch.ts:202
R6: log + counter (server/asset_classes/xstock_spot/fill-safety-config.ts:102, server/asset_classes/xstock_spot/active-dispatch.ts:203)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/scanner.ts:1156
items: 49
LANDS: R: records lastError, error time and count, logs; the rest of the scan cycle is abandoned and finally clears the scanning flags (server/asset_classes/xstock_spot/scanner.ts:1156-1165)
SINK: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1160: scanner diagnostics, read by status routes)
R6: counter + log (server/asset_classes/xstock_spot/scanner.ts:1158-1161)
EXCEPTION: E1 server/asset_classes/xstock_spot/scanner.ts:761; E2 server/asset_classes/xstock_spot/scanner.ts:729

## catch server/asset_classes/xstock_spot/scanner.ts:716
items: 8
LANDS: P: depth map stays empty, so every pair carries the -1 no-depth marker; cycle continues (server/asset_classes/xstock_spot/scanner.ts:716-721)
SINK: decision server/asset_classes/xstock_spot/scanner.ts:729 (friction samples recorded with -1 depth)
R6: log (server/asset_classes/xstock_spot/scanner.ts:720)
EXCEPTION: no

## catch server/asset_classes/xstock_spot/scanner.ts:776
items: 16
LANDS: S: keeps minOhlcHistoryBars = 24 and continues (server/asset_classes/xstock_spot/scanner.ts:768, :776-778)
SINK: decision server/asset_classes/xstock_spot/scanner.ts:849
R6: log (server/asset_classes/xstock_spot/scanner.ts:777)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:1241
items: 1
LANDS: S: logs; no reprice, so the row goes to SQE with the refreshed or stored mode and net EV (server/core/rtb/ready_to_buy_service.ts:1241-1244, :1279-1282)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1291
R6: log (server/core/rtb/ready_to_buy_service.ts:1242)
EXCEPTION: no

## catch server/core/rtb/ready_to_buy_service.ts:1408
items: 3
LANDS: R: logs, counts droppedError, queues the row for delete (server/core/rtb/ready_to_buy_service.ts:1408-1420)
SINK: durable server/core/rtb/ready_to_buy_service.ts:1439
R6: log + counter (server/core/rtb/ready_to_buy_service.ts:1412, :1418)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:3328
items: 5
LANDS: S: connection-class error with an earlier good list watches that list; with none, returns without checking (R); any other error is thrown on (T) to monitoringCycle's catch (server/services/active-execution-engine.ts:3328-3332, server/services/active-execution-engine.ts:3270-3275)
SINK: decision server/services/active-execution-engine.ts:3293 (outage posture set for this cycle)
R6: log (server/services/active-execution-engine.ts:3272, server/services/active-execution-engine.ts:3299)
EXCEPTION: E3 server/services/active-execution-engine.ts:3270

## catch server/services/active-execution-engine.ts:3730
items: 2
LANDS: P: the hollow-book alert is not raised; logs and carries on to record the yield event (server/services/active-execution-engine.ts:3730-3733)
SINK: durable server/services/active-execution-engine.ts:1715 (position metadata, when not in outage)
R6: log (server/services/active-execution-engine.ts:3731)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:4166
items: 1
LANDS: R: classifies the reason, counts no-price, records the refused maker look and the price skip, skips this position (server/services/active-execution-engine.ts:4166-4175)
SINK: durable server/services/active-execution-engine.ts:4173 (pending-maker observation; then server/services/active-execution-engine.ts:4174 price-skip record)
R6: log + counter (server/services/active-execution-engine.ts:4170-4172)
EXCEPTION: E1 server/services/active-execution-engine.ts:4103; E3 server/services/active-execution-engine.ts:4169

## catch server/services/active-execution-engine.ts:4722
items: 16
LANDS: R: logs and skips this position for the tick; loop continues (server/services/active-execution-engine.ts:4722-4723)
SINK: contained (terminates at server/services/active-execution-engine.ts:4724: dropped)
R6: log (server/services/active-execution-engine.ts:4723)
EXCEPTION: E1 server/services/active-execution-engine.ts:3534; E2 server/services/active-execution-engine.ts:4435

## catch server/services/active-execution-engine.ts:6074
items: 6
LANDS: R: FeeUnpricedError logs, counts a close refusal and leaves the position open; T: any other error is rethrown to the close callers (server/services/active-execution-engine.ts:6074-6078)
SINK: decision server/services/active-execution-engine.ts:5596 (refusal streak; alert write at server/services/active-execution-engine.ts:5604)
R6: log + counter (server/services/active-execution-engine.ts:6076, server/services/active-execution-engine.ts:6077)
EXCEPTION: E3 server/services/active-execution-engine.ts:6075

## catch server/services/active-execution-engine.ts:6781
items: 3
LANDS: P: the outcome-feedback update is skipped, the store keeps its prior value; logs and the close continues (server/services/active-execution-engine.ts:6781-6786)
SINK: durable server/services/active-execution-engine.ts:6810 (position delete, next write on the continuing close)
R6: log (server/services/active-execution-engine.ts:6782)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6804
items: 1
LANDS: P: trailing state is left in memory; logs and the close continues (server/services/active-execution-engine.ts:6804-6806)
SINK: durable server/services/active-execution-engine.ts:6810
R6: log (server/services/active-execution-engine.ts:6805)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6831
items: 1
LANDS: R: records deleteSuccessful=false with the error, logs, and the close continues; the position row is not deleted (server/services/active-execution-engine.ts:6831-6834)
SINK: durable server/services/active-execution-engine.ts:6955 (trade-closed event, next emitted after the in-memory diagnostic at server/services/active-execution-engine.ts:6858)
R6: log (server/services/active-execution-engine.ts:6833)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:6871
items: 1
LANDS: P: the diagnostic close record is missing; logs and continues (server/services/active-execution-engine.ts:6871-6873)
SINK: durable server/services/active-execution-engine.ts:6955
R6: log (server/services/active-execution-engine.ts:6872)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7088
items: 4
LANDS: R: marks the slot read failed, notes a global cause, settles streaks and halts the promotion pass before the queue is read (server/services/active-execution-engine.ts:7088-7098)
SINK: decision server/services/active-execution-engine.ts:7096 (global-cause streak; alert after the threshold at server/services/active-execution-engine.ts:7011)
R6: log (server/services/active-execution-engine.ts:7092, server/services/active-execution-engine.ts:7097)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7198
items: 4
LANDS: R: sets global cause guardrail_read and the pass returns before any claim (server/services/active-execution-engine.ts:7198-7207)
SINK: decision server/services/active-execution-engine.ts:7204 (global-cause streak)
R6: log (server/services/active-execution-engine.ts:7205-7206)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7269
items: 2
LANDS: S: the AMR gate is treated as not deferring; warns and the promotion goes on (server/services/active-execution-engine.ts:7269-7271)
SINK: durable server/services/active-execution-engine.ts:7399 (claim, unless a later pre-claim check stops it)
R6: log (server/services/active-execution-engine.ts:7270)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7336
items: 1
LANDS: R: notes a global cause, flags the pass as fault-stopped and breaks the loop (server/services/active-execution-engine.ts:7336-7339)
SINK: decision server/services/active-execution-engine.ts:7486 (streak settled with walked=false)
R6: log + counter (server/services/active-execution-engine.ts:7039, server/services/active-execution-engine.ts:7036, server/services/active-execution-engine.ts:7487)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:7488
items: 5
LANDS: R: logs; the rest of the pass is abandoned and finally releases the single-flight flag (server/services/active-execution-engine.ts:7488-7499)
SINK: contained (terminates at server/services/active-execution-engine.ts:7490: dropped)
R6: log (server/services/active-execution-engine.ts:7489)
EXCEPTION: E1 server/services/active-execution-engine.ts:7322; E2 server/services/active-execution-engine.ts:7428

## catch server/services/active-execution-engine.ts:7755
items: 14
LANDS: P: the rejection log row is missing; logs and returns the same GUARDRAIL_BLOCK refusal (server/services/active-execution-engine.ts:7755-7764)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log (server/services/active-execution-engine.ts:7756)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8326
items: 10
LANDS: R: FeeUnpricedError logs, records open-failed, returns opened:false FEE_UNPRICED; T: other errors rethrown to processSignal's catch (server/services/active-execution-engine.ts:8326-8331)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log + counter + row (server/services/active-execution-engine.ts:8329, server/services/active-execution-engine.ts:8330, server/services/active-execution-engine.ts:7437)
EXCEPTION: E3 server/services/active-execution-engine.ts:8327

## catch server/services/active-execution-engine.ts:8454
items: 7
LANDS: P: the reject-archive record is missing; logs and returns the same ENTRY_GEOMETRY refusal (server/services/active-execution-engine.ts:8454-8458)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log + counter (server/services/active-execution-engine.ts:8456, server/services/active-execution-engine.ts:8445)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8475
items: 7
LANDS: P: the reject-archive record is missing; logs and returns the same ENTRY_WINDOW refusal (server/services/active-execution-engine.ts:8475-8478)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log + counter (server/services/active-execution-engine.ts:8476, server/services/active-execution-engine.ts:8466)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:8559
items: 7
LANDS: P: the reject-archive record is missing; warns, then records open-failed and returns DUP_POSITION (server/services/active-execution-engine.ts:8559-8563)
SINK: decision server/services/active-execution-engine.ts:7422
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
LANDS: S: volume stays 0 with bucket 'Very Low'; warns and the open continues (server/services/active-execution-engine.ts:8780-8781, server/services/active-execution-engine.ts:8803-8805)
SINK: durable server/services/active-execution-engine.ts:8811
R6: log (server/services/active-execution-engine.ts:8804)
EXCEPTION: E1 server/services/active-execution-engine.ts:8799

## catch server/services/active-execution-engine.ts:9161
items: 5
LANDS: R: if a position already opened, returns opened:true with postOpenError; else logs, records open-failed and returns opened:false TRADE_INSERT_ERROR (server/services/active-execution-engine.ts:9161-9173)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log + counter (server/services/active-execution-engine.ts:9164, server/services/active-execution-engine.ts:9168, server/services/active-execution-engine.ts:9172)
EXCEPTION: E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9162

## catch server/services/active-execution-engine.ts:9365
items: 2
LANDS: S: posture stays at the interim no-posture mode with a null overlay (multipliers 1); warns and continues (server/services/active-execution-engine.ts:9339-9340, server/services/active-execution-engine.ts:9365-9367)
SINK: decision server/services/active-execution-engine.ts:9431
R6: log (server/services/active-execution-engine.ts:9366)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9381
items: 1
LANDS: P: same-class count stays undefined, so the slot-cap gate is skipped; warns and continues (server/services/active-execution-engine.ts:9381-9383, server/core/governance/amr-gates.ts:167)
SINK: decision server/services/active-execution-engine.ts:9391
R6: log (server/services/active-execution-engine.ts:9382)
EXCEPTION: no

## catch server/services/active-execution-engine.ts:9509
items: 3
LANDS: R: logs, records open-failed if an attempt was counted, returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515)
SINK: decision server/services/active-execution-engine.ts:7422
R6: log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437)
EXCEPTION: E2 server/services/active-execution-engine.ts:9500; E4 server/services/active-execution-engine.ts:9514

## catch server/services/daily-loss-budget.ts:382
items: 1
LANDS: R: counts an evaluation failure and logs; no warning or kill from this close (server/services/daily-loss-budget.ts:382-383)
SINK: contained (terminates at server/services/daily-loss-budget.ts:234: failure count read only by the stats accessor at :237)
R6: counter + log (server/services/daily-loss-budget.ts:234-235)
EXCEPTION: E2 server/services/daily-loss-budget.ts:362

## catch server/services/fx5-scanner.ts:1806
items: 28
LANDS: R: logs and returns null for the scan (server/services/fx5-scanner.ts:1806-1808)
SINK: contained (terminates at server/services/fx5-scanner.ts:586: scan promise result dropped)
R6: log (server/services/fx5-scanner.ts:1807)
EXCEPTION: E1 server/services/fx5-scanner.ts:860; E2 server/services/fx5-scanner.ts:1697

## catch server/services/fx5-scanner.ts:693
items: 6
LANDS: S: context stays null with contextFailed true, so the scan runs as active (passive learning false) (server/services/fx5-scanner.ts:693-700)
SINK: decision server/services/fx5-scanner.ts:700
R6: log (server/services/fx5-scanner.ts:694, :701)
EXCEPTION: E1 server/services/fx5-scanner.ts:692

## catch server/services/fx5-scanner.ts:917
items: 2
LANDS: P: the symbol gets no entry in the OHLC map; loop continues silently (server/services/fx5-scanner.ts:917-919)
SINK: decision server/services/fx5-scanner.ts:1043
R6: log (server/services/fx5-scanner.ts:921, count only)
EXCEPTION: no

## catch server/services/fx5-scanner.ts:956
items: 2
LANDS: P: the pattern-only symbol gets no entry in the OHLC map; loop continues silently (server/services/fx5-scanner.ts:956-958)
SINK: decision server/services/fx5-scanner.ts:1190
R6: log (server/services/fx5-scanner.ts:960, count only)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1138
items: 9
LANDS: P: regime stability stays undefined, so the SQE stability gate is skipped (server/services/signal-orchestrator.ts:1122, server/services/signal-orchestrator.ts:1138)
SINK: decision server/services/signal-orchestrator.ts:1366 (SQE input)
R6: nothing (server/services/signal-orchestrator.ts:1138, empty handler)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:1424
items: 16
LANDS: P: the lane throw writes nothing; _exploAdmit stays at its null initialiser (server/services/signal-orchestrator.ts:1407; it is written only on d.admit at :1418), and the consumer's presence test !_exploAdmit at :1429 takes the reject branch that !sqeResult.passed already entailed before the try (server/services/signal-orchestrator.ts:1408, :1424-1429)
SINK: decision server/services/signal-orchestrator.ts:1429
R6: log (server/services/signal-orchestrator.ts:1425 the lane-error warn; server/services/signal-orchestrator.ts:1430 the ordinary SQE reject line)
EXCEPTION: no
RE-READ: 2026-12-24 by CC-A at the pin, row re-written whole (not patched), on Langston 1585447378729701519 Q1-C: both the fill (S) and the first re-run row (R) lettered this wrong.

## catch server/services/signal-orchestrator.ts:1542
items: 16
LANDS: R: classifies the cause, logs, records a post-SQE reject and returns null (server/services/signal-orchestrator.ts:1542-1549)
SINK: decision server/services/signal-orchestrator.ts:1549 (null returned to the caller)
R6: log + counter (server/services/signal-orchestrator.ts:1547-1548)
EXCEPTION: E3 server/services/signal-orchestrator.ts:1546

## catch server/services/signal-orchestrator.ts:2020
items: 1
LANDS: S: the correlation factor is left out of the confidence chain; logs and continues (server/services/signal-orchestrator.ts:2020-2025)
SINK: durable server/services/signal-orchestrator.ts:2161 (ablation record)
R6: log (server/services/signal-orchestrator.ts:2021)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2088
items: 2
LANDS: S: the multi-timeframe factor is left out of the confidence chain; logs and continues (server/services/signal-orchestrator.ts:2088-2093)
SINK: durable server/services/signal-orchestrator.ts:2161 (ablation record)
R6: log (server/services/signal-orchestrator.ts:2089)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2222
items: 1
LANDS: P: the admitted signal-eval archive record is missing; warns and continues (server/services/signal-orchestrator.ts:2222-2227)
SINK: decision server/services/signal-orchestrator.ts:2296 (sized signal returned)
R6: log (server/services/signal-orchestrator.ts:2223)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2406
items: 6
LANDS: R: MoneyHeldUnavailable marks the scan money_held_unavailable, logs and returns; T: other errors go to the catch at 2777 (server/services/signal-orchestrator.ts:2406-2411)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2781: scan outcome handed to entry-gate telemetry)
R6: log (server/services/signal-orchestrator.ts:2409)
EXCEPTION: E3 server/services/signal-orchestrator.ts:2407

## catch server/services/signal-orchestrator.ts:2525
items: 18
LANDS: R: logs and moves to the next symbol; this symbol's remaining signals are not forwarded (server/services/signal-orchestrator.ts:2525-2527)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2527: dropped)
R6: log (server/services/signal-orchestrator.ts:2526)
EXCEPTION: E1 server/services/signal-orchestrator.ts:2445

## catch server/services/signal-orchestrator.ts:2746
items: 4
LANDS: R: closes entry-gate evaluations as errors, counts the pattern eval error, logs, next symbol (server/services/signal-orchestrator.ts:2746-2756)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2756: dropped; count logged at server/services/signal-orchestrator.ts:2761)
R6: counter + log (server/services/signal-orchestrator.ts:2754-2755, server/services/signal-orchestrator.ts:2761)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:2777
items: 48
LANDS: R: marks the scan outcome error and logs; the evaluation pass ends, stats not updated (server/services/signal-orchestrator.ts:2777-2782)
SINK: contained (terminates at server/services/signal-orchestrator.ts:2781: scan outcome handed to entry-gate telemetry)
R6: log (server/services/signal-orchestrator.ts:2779)
EXCEPTION: no

## catch server/services/signal-orchestrator.ts:3351
items: 2
LANDS: S: continues with the 1H patterns only (server/services/signal-orchestrator.ts:3351-3353)
SINK: decision server/services/signal-orchestrator.ts:3380
R6: log (server/services/signal-orchestrator.ts:3352)
EXCEPTION: E1 server/services/signal-orchestrator.ts:3333

## catch server/services/signal-orchestrator.ts:3781
items: 33
LANDS: S: closes entry-gate evaluations as errors, logs, and returns the partial signals array, skipping the rest of the block including the NetEV filter (server/services/signal-orchestrator.ts:3781-3793)
SINK: decision server/services/signal-orchestrator.ts:2457 (returned signals consumed)
R6: log (server/services/signal-orchestrator.ts:3790)
EXCEPTION: E2 server/services/signal-orchestrator.ts:3148

## catch server/services/trade-safety.ts:333
items: 1
LANDS: R: logs and returns a GUARDRAIL_READ_FAIL block, refusing the trade (server/services/trade-safety.ts:333-344)
SINK: decision server/services/trade-safety.ts:938
R6: log + counter + row (server/services/trade-safety.ts:339, :910, server/services/active-execution-engine.ts:7744)
EXCEPTION: no

## finally of try server/core/rtb/ready_to_buy_service.ts:1858, then boundary promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
items: 1
LANDS: finally releases the claim hold because none was taken (server/core/rtb/ready_to_buy_service.ts:1970-1972); then T → R3 | R: the promotion-pass catch logs and abandons the pass (server/services/active-execution-engine.ts:7488-7489)
SINK: decision server/core/rtb/ready_to_buy_service.ts:1971 (claim hold deleted); then contained (terminates at server/services/active-execution-engine.ts:7490: dropped)
R6: log (server/services/active-execution-engine.ts:7489)
EXCEPTION: no

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
items: 24
LANDS: finally evicts the ladder accumulator, flushes spread-blown skips and near-miss log, and clears refusal and cold-mark maps, unless a guarded close did not commit (server/services/active-execution-engine.ts:6698-6723); then T → R3 | R: forced close returns failure or committed success, exit loop logs, outage booking keeps the hit held (server/services/active-execution-engine.ts:2441-2448, server/services/active-execution-engine.ts:4722-4723, server/services/active-execution-engine.ts:5752-5757)
SINK: decision server/services/active-execution-engine.ts:6721 (cold-mark state cleared, when not an uncommitted guarded close); then as the close boundary: server/services/active-execution-engine.ts:2447
R6: log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757)
EXCEPTION: E1 server/services/active-execution-engine.ts:6635; E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5753; E4 server/services/active-execution-engine.ts:6698

