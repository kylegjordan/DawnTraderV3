# Pass 3 worklist

Each item: a failure handler, the cell text that claims where the failed value stops, and the cells it stands for. Read at the pin (the checkout path is in your brief).

## H01 · catch server/services/active-execution-engine.ts:8559
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:8560: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:8560
- AT: R2_HANDLERS_FILLED.md:398

## H02 · catch server/services/active-execution-engine.ts:1553
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:1554: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:1554
- AT: R2_HANDLERS_FILLED.md:237

## H03 · catch server/services/signal-orchestrator.ts:1542
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:1549: the signal is not queued; the null return is skipped by the caller)
- CITED TERMINUS: server/services/signal-orchestrator.ts:1549
- AT: R1_HANDLERS_FILLED.md:452

## H04 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the caller voids the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:301
- AT: R1_HANDLERS_FILLED.md:114

## H05 · catch server/services/signal-orchestrator.ts:2746
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/signal-orchestrator.ts:2761
- AT: R1_HANDLERS_FILLED.md:504

## H06 · catch server/services/signal-orchestrator.ts:2777
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2779
- AT: R2_HANDLERS_FILLED.md:602

## H07 · catch server/services/active-execution-engine.ts:1478
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:1479: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:1479
- AT: R2_HANDLERS_FILLED.md:223

## H08 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6235: void, dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6235
- AT: R1_PERITEM_P3_FILLED.md:88; R1_PERITEM_P3_FILLED.md:133; R1_PERITEM_P3_FILLED.md:184; R1_PERITEM_P3_FILLED.md:229; R1_PERITEM_P3_FILLED.md:310

## H09 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1498: diagnostic count only)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:1498
- AT: R2_PERITEM_P7_FILLED.md:469; R2_PERITEM_P7_FILLED.md:490; R2_PERITEM_P7_FILLED.md:499; R2_HANDLERS_FILLED.md:139

## H10 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1161: diagnostics only)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:1161
- AT: R2_HANDLERS_FILLED.md:153

## H11 · catch server/services/active-execution-engine.ts:7269
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:7270: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:7270
- AT: R1_HANDLERS_FILLED.md:282

## H12 · catch server/services/active-execution-engine.ts:7488
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:7489: error dropped; the finally's latch release and rerun check server/services/active-execution-engine.ts:7492-7497 run the same on a successful pass; nothing claimed or written by this call)
- CITED TERMINUS: server/services/active-execution-engine.ts:7489
- AT: R1_PERITEM_P1_FILLED.md:436; R1_PERITEM_P1_FILLED.md:439

## H13 · catch server/core/rtb/ready_to_buy_service.ts:3088
- CELL SINK TEXT:  contained (terminates at server/core/rtb/ready_to_buy_service.ts:3089: dropped)
- CITED TERMINUS: server/core/rtb/ready_to_buy_service.ts:3089
- AT: R2_HANDLERS_FILLED.md:209

## H14 · catch server/services/active-execution-engine.ts:5425
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:5426: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:5426
- AT: R2_HANDLERS_FILLED.md:279

## H15 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3002: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3002
- AT: R1_PERITEM_P2_FILLED.md:103; R1_PERITEM_P2_FILLED.md:115; R1_PERITEM_P2_FILLED.md:139; R1_PERITEM_P2_FILLED.md:151; R1_PERITEM_P2_FILLED.md:175; R1_PERITEM_P2_FILLED.md:187

## H16 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6216: void, dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6216
- AT: R1_PERITEM_P3_FILLED.md:85; R1_PERITEM_P3_FILLED.md:130; R1_PERITEM_P3_FILLED.md:181; R1_PERITEM_P3_FILLED.md:226; R1_PERITEM_P3_FILLED.md:307

## H17 · catch server/services/active-execution-engine.ts:6413
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6414: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6414
- AT: R2_HANDLERS_FILLED.md:293

## H18 · catch server/services/active-execution-engine.ts:9005
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:9006: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:9006
- AT: R2_HANDLERS_FILLED.md:427

## H19 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3099: error dropped; the void result at server/services/active-execution-engine.ts:6234 carries nothing)
- CITED TERMINUS: server/services/active-execution-engine.ts:3099
- AT: R2_PERITEM_P6_FILLED.md:49; R2_PERITEM_P6_FILLED.md:88; R2_PERITEM_P6_FILLED.md:115; R2_PERITEM_P6_FILLED.md:142; R2_PERITEM_P6_FILLED.md:196; R2_PERITEM_P6_FILLED.md:232

## H20 · catch server/services/active-execution-engine.ts:8454
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:8456: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:8456
- AT: R2_HANDLERS_FILLED.md:384

## H21 · boundary computeContext @ server/services/market-context-engine.ts:1243
- CELL SINK TEXT: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path  [arm: P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]]
- AT: R2 R2_HANDLERS_FILLED.md:55 (handler row)

## H22 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3123: error dropped; the void result at server/services/active-execution-engine.ts:5904 carries nothing)
- CITED TERMINUS: server/services/active-execution-engine.ts:3123
- AT: R2_PERITEM_P6_FILLED.md:7; R2_PERITEM_P6_FILLED.md:289

## H23 · catch server/services/active-execution-engine.ts:9483
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:9484: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:9484
- AT: R2_HANDLERS_FILLED.md:476

## H24 · catch server/services/signal-orchestrator.ts:2777
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2779: error dropped; server/services/signal-orchestrator.ts:2781 passes 'error' to the entry-gate log only and the timer caller server/services/signal-orchestrator.ts:495 gets void)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2779
- AT: R2_PERITEM_P1_FILLED.md:154; R2_PERITEM_P1_FILLED.md:157; R2_PERITEM_P1_FILLED.md:160; R2_PERITEM_P1_FILLED.md:163; R2_PERITEM_P1_FILLED.md:166; R2_PERITEM_P1_FILLED.md:169

## H25 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- CELL SINK TEXT:  contained (terminates in scanner diagnostics: lastError server/asset_classes/xstock_spot/scanner.ts:1158 is overwritten by the next clean cycle at server/asset_classes/xstock_spot/scanner.ts:1155; lastErrorAt/errorCount server/asset_classes/xstock_spot/scanner.ts:1159-1160 are only served by server
- AT: R1_PERITEM_P4_FILLED.md:7; R1_PERITEM_P4_FILLED.md:10; R1_PERITEM_P4_FILLED.md:13; R1_PERITEM_P4_FILLED.md:16; R1_PERITEM_P4_FILLED.md:19; R1_PERITEM_P4_FILLED.md:22

## H26 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)  [arm: P: the stop write-back rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)]
- AT: R2 R2_PERITEM_P5_FILLED.md:442, R2 R2_PERITEM_P5_FILLED.md:451, R2 R2_PERITEM_P5_FILLED.md:472

## H27 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped; the caller discards the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:281
- AT: R1_PERITEM_P4_FILLED.md:238

## H28 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:2966: the shadow archive row is dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:2966
- AT: R2_PERITEM_P3_FILLED.md:199; R2_PERITEM_P3_FILLED.md:208; R2_PERITEM_P3_FILLED.md:235; R2_PERITEM_P3_FILLED.md:244; R2_PERITEM_P3_FILLED.md:262; R2_PERITEM_P3_FILLED.md:271

## H29 · catch server/services/active-execution-engine.ts:6781
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6782: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:6782
- AT: R1_HANDLERS_FILLED.md:234

## H30 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:224: void return, dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:224
- AT: R2_PERITEM_P7_FILLED.md:520; R2_PERITEM_P7_FILLED.md:529; R2_PERITEM_P7_FILLED.md:538; R2_PERITEM_P7_FILLED.md:544

## H31 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3070: error dropped; the void result at server/services/active-execution-engine.ts:6237 carries nothing)
- CITED TERMINUS: server/services/active-execution-engine.ts:3070
- AT: R2_PERITEM_P6_FILLED.md:52; R2_PERITEM_P6_FILLED.md:91; R2_PERITEM_P6_FILLED.md:118; R2_PERITEM_P6_FILLED.md:145; R2_PERITEM_P6_FILLED.md:199; R2_PERITEM_P6_FILLED.md:235

## H32 · boundary evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
- CELL SINK TEXT: open path: decision server/services/active-execution-engine.ts:7422; ranking path: decision server/services/active-execution-engine.ts:7492 (run-token test in the finally, then the rerun test at server/services/active-execution-engine.ts:7495); rank stamp: decision server/services/active-execution-engine.ts:7398, the absent rankAtPromote then reaching durable server/services/active-execution-engine.ts:8682; shadow capture: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2526: dr  [arm: P: shadow capture, its own .catch warns (server/core/rtb/ready_to_buy_service.ts:2525-2527; server/core/rtb/ready_to_buy_service.ts:2608)]
- AT: R2 R2_PERITEM_P4_FILLED.md:340

## H33 · boundary computeContext @ server/services/market-context-engine.ts:1243
- CELL SINK TEXT: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path  [arm: P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 15854659714]
- AT: R1 R1_HANDLERS_FILLED.md:60 (handler row)

## H34 · boundary selectExitTrigger @ server/core/trading/exit-trigger.ts:69
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4723 / server/services/vts-runner.ts:6513: dropped)  [arm: P: monitor per-position catch logs, next position (server/services/active-execution-engine.ts:4722-4723, call server/services/active-execution-engine.ts:5058) · P: VTS open-trade resolve is not in a try and rejects the cycle, caught at vts-runner.ts:6488 / :6513 (call server/services/vts-runner.ts:4]
- AT: R2 R2_HANDLERS_FILLED.md:111 (handler row)

## H35 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)  [arm: P: the only caller server/services/active-execution-engine.ts:4445 is inside the per-position try, whose catch logs and goes to the next position (server/services/active-execution-engine.ts:4722-4724)]
- AT: R1 R1_PERITEM_P2_FILLED.md:433, R1 R1_PERITEM_P2_FILLED.md:436, R1 R1_PERITEM_P2_FILLED.md:442, R1 R1_PERITEM_P2_FILLED.md:445 ...

## H36 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped; the sizing context at server/asset_classes/xstock_spot/active-dispatch.ts:283 and the dispatch at server/asset_classes/xstock_spot/active-dispatch.ts:296 are never reached, and the caller discards the promise
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:281
- AT: R2_PERITEM_P8_FILLED.md:7; R2_PERITEM_P8_FILLED.md:10; R2_PERITEM_P8_FILLED.md:13; R2_PERITEM_P8_FILLED.md:16; R2_PERITEM_P8_FILLED.md:19; R2_PERITEM_P8_FILLED.md:22

## H37 · catch server/services/signal-orchestrator.ts:2406
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2410: void return; the finally at server/services/signal-orchestrator.ts:2781 only emits an evidence line and the callers server/services/signal-orchestrator.ts:490 / server/services/signal-orchestrator.ts:495 take no value)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2410
- AT: R1_PERITEM_P1_FILLED.md:217; R1_PERITEM_P1_FILLED.md:220; R1_PERITEM_P1_FILLED.md:223; R1_PERITEM_P1_FILLED.md:226; R1_PERITEM_P1_FILLED.md:229; R1_PERITEM_P1_FILLED.md:232

## H38 · catch server/services/signal-orchestrator.ts:2525
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2526: dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2526
- AT: R2_HANDLERS_FILLED.md:588

## H39 · catch server/services/signal-orchestrator.ts:2777
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2779: dropped; evaluateMarket returns void)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2779
- AT: R1_HANDLERS_FILLED.md:513

## H40 · catch server/services/active-execution-engine.ts:4722
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3783: void return dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3783
- AT: R1_PERITEM_P4_FILLED.md:280

## H41 · catch server/services/active-execution-engine.ts:3730
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3731: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:3731
- AT: R1_HANDLERS_FILLED.md:200

## H42 · catch server/services/active-execution-engine.ts:4382
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:4381: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:4381
- AT: R2_PERITEM_P5_FILLED.md:394; R2_PERITEM_P5_FILLED.md:397; R2_PERITEM_P5_FILLED.md:400; R2_PERITEM_P5_FILLED.md:403; R2_PERITEM_P5_FILLED.md:406; R2_PERITEM_P5_FILLED.md:409

## H43 · catch server/services/signal-orchestrator.ts:1542
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:1549: the signal is not queued; the null return is skipped by the caller)
- CITED TERMINUS: server/services/signal-orchestrator.ts:1549
- AT: R2_HANDLERS_FILLED.md:553

## H44 · catch server/services/signal-orchestrator.ts:2525
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2484: void result dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2484
- AT: R1_PERITEM_P1_FILLED.md:241; R1_PERITEM_P1_FILLED.md:250; R1_PERITEM_P1_FILLED.md:259; R1_PERITEM_P1_FILLED.md:268; R1_PERITEM_P1_FILLED.md:277; R1_PERITEM_P1_FILLED.md:286

## H45 · catch server/services/active-execution-engine.ts:7755
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:7756: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:7756
- AT: R2_HANDLERS_FILLED.md:370

## H46 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/scanner.ts:910: void return, dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/scanner.ts:910
- AT: R2_PERITEM_P7_FILLED.md:436; R2_PERITEM_P7_FILLED.md:448; R2_PERITEM_P7_FILLED.md:460

## H47 · catch server/services/active-execution-engine.ts:6871
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6872: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6872
- AT: R2_HANDLERS_FILLED.md:321

## H48 · catch server/services/active-execution-engine.ts:9041
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:9042: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:9042
- AT: R2_HANDLERS_FILLED.md:434

## H49 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/c5-financial-diagnostics.ts:141: error dropped; the void result at server/services/active-execution-engine.ts:6938 carries nothing)
- CITED TERMINUS: server/services/c5-financial-diagnostics.ts:141
- AT: R2_PERITEM_P6_FILLED.md:61; R2_PERITEM_P6_FILLED.md:100; R2_PERITEM_P6_FILLED.md:127; R2_PERITEM_P6_FILLED.md:154; R2_PERITEM_P6_FILLED.md:208; R2_PERITEM_P6_FILLED.md:244

## H50 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:2984: the archive row is dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:2984
- AT: R2_PERITEM_P3_FILLED.md:211; R2_PERITEM_P3_FILLED.md:247; R2_PERITEM_P3_FILLED.md:274; R2_PERITEM_P3_FILLED.md:286; R2_PERITEM_P3_FILLED.md:298; R2_PERITEM_P3_FILLED.md:310

## H51 · catch server/services/signal-orchestrator.ts:2525
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/signal-orchestrator.ts:2526
- AT: R1_HANDLERS_FILLED.md:495

## H52 · catch server/services/active-execution-engine.ts:8936
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:8937: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:8937
- AT: R2_HANDLERS_FILLED.md:419

## H53 · catch server/services/daily-loss-budget.ts:382
- CELL SINK TEXT:  contained (terminates at server/services/daily-loss-budget.ts:347: void return, dropped)
- CITED TERMINUS: server/services/daily-loss-budget.ts:347
- AT: R2_PERITEM_P7_FILLED.md:418

## H54 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1435
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1436: dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/eval-cycle.ts:1436
- AT: R2_HANDLERS_FILLED.md:132

## H55 · catch server/services/signal-orchestrator.ts:2525
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2484: void, nothing returned; server/services/signal-orchestrator.ts:2485 counts it as forwarded either way)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2484
- AT: R2_PERITEM_P1_FILLED.md:238; R2_PERITEM_P1_FILLED.md:247; R2_PERITEM_P1_FILLED.md:256; R2_PERITEM_P1_FILLED.md:265; R2_PERITEM_P1_FILLED.md:271; R2_PERITEM_P1_FILLED.md:280

## H56 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3123: error dropped; the void result at server/services/active-execution-engine.ts:6215 carries nothing)
- CITED TERMINUS: server/services/active-execution-engine.ts:3123
- AT: R2_PERITEM_P6_FILLED.md:46; R2_PERITEM_P6_FILLED.md:85; R2_PERITEM_P6_FILLED.md:112; R2_PERITEM_P6_FILLED.md:139; R2_PERITEM_P6_FILLED.md:193; R2_PERITEM_P6_FILLED.md:229

## H57 · catch server/services/active-execution-engine.ts:9072
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:9073: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:9073
- AT: R2_HANDLERS_FILLED.md:441

## H58 · catch server/services/active-execution-engine.ts:6781
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6782: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:6782
- AT: R2_HANDLERS_FILLED.md:300

## H59 · catch server/services/active-execution-engine.ts:3730
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3731: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3731
- AT: R2_HANDLERS_FILLED.md:251

## H60 · catch server/services/active-execution-engine.ts:6804
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6805: dropped) [cite normalised from :6806, the closing brace, per Langston 1585512258325455081]
- CITED TERMINUS: server/services/active-execution-engine.ts:6805
- AT: R2_HANDLERS_FILLED.md:307

## H61 · catch server/core/rtb/ready_to_buy_service.ts:2849
- CELL SINK TEXT:  contained (terminates at server/core/rtb/ready_to_buy_service.ts:2850: archive row dropped)
- CITED TERMINUS: server/core/rtb/ready_to_buy_service.ts:2850
- AT: R2_HANDLERS_FILLED.md:188

## H62 · catch server/services/active-execution-engine.ts:7488
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:7489: error dropped; no claim is returned, so no open, finalize or attempt row for this candidate; the finally server/services/active-execution-engine.ts:7492-7497 runs the same on success)
- CITED TERMINUS: server/services/active-execution-engine.ts:7489
- AT: R1_PERITEM_P1_FILLED.md:448

## H63 · catch server/services/active-execution-engine.ts:7488
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:590: the row is dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:590
- AT: R2_PERITEM_P3_FILLED.md:115; R2_PERITEM_P3_FILLED.md:127; R2_PERITEM_P3_FILLED.md:139; R2_PERITEM_P3_FILLED.md:142

## H64 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: out of scope; the void-ed call at server/asset_classes/xstock_spot/eval-cycle.ts:1444 discards it) · thrown arm: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:281
- AT: R1_HANDLERS_FILLED.md:105

## H65 · catch server/services/signal-orchestrator.ts:2746
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2755: error dropped, this symbol yields no pattern signal; only the error count reaches the cycle log server/services/signal-orchestrator.ts:2761)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2755
- AT: R2_PERITEM_P1_FILLED.md:307; R2_PERITEM_P1_FILLED.md:310; R2_PERITEM_P1_FILLED.md:313; R2_PERITEM_P1_FILLED.md:316; R2_PERITEM_P1_FILLED.md:319; R2_PERITEM_P1_FILLED.md:322

## H66 · catch server/services/active-execution-engine.ts:4722
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:4723
- AT: R1_HANDLERS_FILLED.md:216

## H67 · catch server/services/signal-orchestrator.ts:1542
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:1549: signal not queued; the null is skipped by the caller's presence test, server/services/signal-orchestrator.ts:3148: dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:1549
- AT: R2_PERITEM_P3_FILLED.md:7; R2_PERITEM_P3_FILLED.md:10; R2_PERITEM_P3_FILLED.md:13; R2_PERITEM_P3_FILLED.md:16; R2_PERITEM_P3_FILLED.md:19; R2_PERITEM_P3_FILLED.md:22

## H68 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the caller discards the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:301
- AT: R1_PERITEM_P4_FILLED.md:220; R1_PERITEM_P4_FILLED.md:232

## H69 · catch server/services/active-execution-engine.ts:4382
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:4387: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:4387
- AT: R2_HANDLERS_FILLED.md:265

## H70 · catch server/services/signal-orchestrator.ts:2525
- CELL SINK TEXT: S arm: decision server/services/signal-orchestrator.ts:2459 (validation.ok gate over the partial list); P arm: contained (terminates at server/services/signal-orchestrator.ts:2457: loop runs zero times, 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767)  [arm: P: [CC-A, ruling 1585487865020809227 Q3: S and P by arm; the first reaching invocation of buildSizedSignalForStrategy is server/services/signal-orchestrator.ts:3147, before the first push at server/services/signal-orchestrator.ts:3148] a throw before the first push returns [], the same as the early ]
- AT: R1 R1_PERITEM_P1_FILLED.md:238, R1 R1_PERITEM_P1_FILLED.md:247, R1 R1_PERITEM_P1_FILLED.md:256, R1 R1_PERITEM_P1_FILLED.md:265 ...

## H71 · catch server/services/signal-orchestrator.ts:2406
- CELL SINK TEXT:  refusal arm: contained (terminates at server/services/signal-orchestrator.ts:2410: out of scope; scanOutcome ends in the entry-gate evidence at server/services/signal-orchestrator.ts:2781) · thrown arm: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2410
- AT: R1_HANDLERS_FILLED.md:486

## H72 · catch server/services/active-execution-engine.ts:4722
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:4723
- AT: R2_PERITEM_P5_FILLED.md:43; R2_PERITEM_P5_FILLED.md:46; R2_PERITEM_P5_FILLED.md:49; R2_PERITEM_P5_FILLED.md:52; R2_PERITEM_P5_FILLED.md:55; R2_PERITEM_P5_FILLED.md:58

## H73 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:5095: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:5095
- AT: R1_PERITEM_P2_FILLED.md:439

## H74 · catch server/services/signal-orchestrator.ts:2746
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2761
- AT: R2_HANDLERS_FILLED.md:595

## H75 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:281
- AT: R2_HANDLERS_FILLED.md:118

## H76 · boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
- CELL SINK TEXT: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the   [arm: P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave PR; CC-A, letter-led re-pass 1585465971458576556]]
- AT: R2 R2_HANDLERS_FILLED.md:69 (handler row)

## H77 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:2984: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:2984
- AT: R1_PERITEM_P2_FILLED.md:112; R1_PERITEM_P2_FILLED.md:148; R1_PERITEM_P2_FILLED.md:184; R1_PERITEM_P2_FILLED.md:220; R1_PERITEM_P2_FILLED.md:256; R1_PERITEM_P2_FILLED.md:292

## H78 · catch server/services/active-execution-engine.ts:6831
- CELL SINK TEXT:  contained (terminates at server/services/aj19b-lifecycle-diagnostic.ts:255: in-memory diagnostic list)
- CITED TERMINUS: server/services/aj19b-lifecycle-diagnostic.ts:255
- AT: R2_HANDLERS_FILLED.md:314

## H79 · catch server/services/signal-orchestrator.ts:2222
- CELL SINK TEXT:  contained (terminates at server/services/signal-orchestrator.ts:2223: dropped)
- CITED TERMINUS: server/services/signal-orchestrator.ts:2223
- AT: R2_HANDLERS_FILLED.md:574

## H80 · catch server/services/fx5-scanner.ts:1806
- CELL SINK TEXT:  contained (terminates at server/services/fx5-scanner.ts:591 on the clock path and server/services/fx5-scanner.ts:621 on the initial scan: the null is dropped)
- CITED TERMINUS: server/services/fx5-scanner.ts:591
- AT: R1_PERITEM_P1_FILLED.md:7; R1_PERITEM_P1_FILLED.md:10; R1_PERITEM_P1_FILLED.md:13; R1_PERITEM_P1_FILLED.md:16; R1_PERITEM_P1_FILLED.md:19; R1_PERITEM_P1_FILLED.md:22

## H81 · catch server/services/active-execution-engine.ts:8475
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:8476: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:8476
- AT: R2_HANDLERS_FILLED.md:391

## H82 · boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
- CELL SINK TEXT: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation i  [arm: P: pattern-loop catch records evidence, counts patternEvalErrors, logs (server/services/signal-orchestrator.ts:2746-2755) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]]
- AT: R2 R2_HANDLERS_FILLED.md:34 (handler row)

## H83 · catch server/services/active-execution-engine.ts:6804
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6805: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:6805
- AT: R1_HANDLERS_FILLED.md:241

## H84 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: diagnostic count only)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:301
- AT: R2_HANDLERS_FILLED.md:125

## H85 · catch server/services/active-execution-engine.ts:7269
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:7270: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:7270
- AT: R2_HANDLERS_FILLED.md:328

## H86 · catch server/services/active-execution-engine.ts:6871
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:6872: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path; CC-A at the pin]
- CITED TERMINUS: server/services/active-execution-engine.ts:6872
- AT: R1_HANDLERS_FILLED.md:257

## H87 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3002: the archive row is dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3002
- AT: R2_PERITEM_P3_FILLED.md:202; R2_PERITEM_P3_FILLED.md:214; R2_PERITEM_P3_FILLED.md:238; R2_PERITEM_P3_FILLED.md:250; R2_PERITEM_P3_FILLED.md:265; R2_PERITEM_P3_FILLED.md:277

## H88 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- CELL SINK TEXT:  contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:227: void return dropped)
- CITED TERMINUS: server/asset_classes/xstock_spot/active-dispatch.ts:227
- AT: R1_PERITEM_P4_FILLED.md:229

## H89 · catch server/services/active-execution-engine.ts:4722
- CELL SINK TEXT:  contained (terminates at server/services/active-execution-engine.ts:3540: dropped)
- CITED TERMINUS: server/services/active-execution-engine.ts:3540
- AT: R2_PERITEM_P5_FILLED.md:13; R2_PERITEM_P5_FILLED.md:73; R2_PERITEM_P5_FILLED.md:181

## H90 · finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- CELL SINK TEXT: forceClosePosition: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · exit loop: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · outage booking: decision server/services/active-execution-engine.ts:5753 (i  [arm: P: per-position catch (server/services/active-execution-engine.ts:4722-4723)]
- AT: R1 R1_HANDLERS_FILLED.md:558 (handler row)

