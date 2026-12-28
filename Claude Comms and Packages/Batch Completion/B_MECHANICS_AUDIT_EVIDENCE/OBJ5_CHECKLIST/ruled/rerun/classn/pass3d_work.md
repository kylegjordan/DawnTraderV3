# Pass 3d worklist: sink correctness only, one arm per item

Read every path:line at the pin checkout (8c8b46bf6). Each item names ONE arm: the ARM line is what the failure does at the handler; the CELL SINK TEXT is the claim about where that arm's value stops. Judge that arm only.

## D01 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: the helper returns void whether or not its addAlert failed (server/services/active-execution-engine.ts:3069-3071); the close goes on
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3070: error dropped; the void result at server/services/active-execution-engine.ts:6237 carries nothing)

## D02 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- ARM: LANDS: P: records lastError, lastErrorAt and errorCount, logs; finally clears isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1164)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1158-1160: diagnostic fields, read by the diagnostics route server/routes.ts:7889; no gate reads them)

## D03 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1435
- ARM: LANDS: P: warns and continues to dispatch (server/asset_classes/xstock_spot/eval-cycle.ts:1435-1436)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1436: dropped)

## D04 · catch server/services/fx5-scanner.ts:1806
- ARM: P: the catch logs and returns null, the same null the normal refusal arms return (server/services/fx5-scanner.ts:661, server/services/fx5-scanner.ts:967) (server/services/fx5-scanner.ts:1806-1808)
- CELL SINK TEXT: contained (terminates at server/services/fx5-scanner.ts:581, server/services/fx5-scanner.ts:586, server/services/fx5-scanner.ts:621: every caller of scanMode discards the null)

## D05 · catch server/services/active-execution-engine.ts:8454
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:8454-8456)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:8456: dropped)

## D06 · catch server/services/active-execution-engine.ts:6871
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:6871-6872)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6872: dropped)

## D07 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: the helper returns void whether or not its addAlert failed (server/services/active-execution-engine.ts:3122-3124), so the refusal completes and the return at server/services/active-execution-engine.ts:6216 runs
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3123: error dropped; the void result at server/services/active-execution-engine.ts:6215 carries nothing)

## D08 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: cannot throw (self-caught, returns void, server/services/active-execution-engine.ts:3122-3124); the site returns at server/services/active-execution-engine.ts:6216 with the position kept and no critical alert row; a forced close then returns success:true with the position still open
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6216: void, dropped)

## D09 · catch server/services/active-execution-engine.ts:4382
- ARM: LANDS: P: counts ladderErrors, logs, exit evaluation continues (server/services/active-execution-engine.ts:4383-4387)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4387: dropped)

## D10 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- ARM: P: the archive throw is caught and logged inside _refuseFillEconomics and the same FILL_ECONOMICS refusal is returned (server/services/active-execution-engine.ts:3001-3004)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3002: dropped)

## D11 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
- ARM: P: the throw lands at server/asset_classes/xstock_spot/eval-cycle.ts:1496, which counts, logs and returns void; this pair's remaining lane and strategy fan-out is abandoned
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1498: diagnostic count only)

## D12 · catch server/services/signal-orchestrator.ts:2222
- ARM: LANDS: P: warns, archive row lost (server/services/signal-orchestrator.ts:2222-2223)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2223: dropped)

## D13 · catch server/services/active-execution-engine.ts:8559
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:8559-8560)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:8560: dropped)

## D14 · boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450
- ARM: P: _joinVenueQuietStanding catches its own failure and returns void at server/services/active-execution-engine.ts:1538; the return that follows is the same as on success
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:1538: dropped)

## D15 · catch server/services/active-execution-engine.ts:9483
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:9483-9484)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:9484: dropped)

## D16 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- ARM: P: _refuseFillEconomics returns the same FILL_ECONOMICS refusal whether or not the archive succeeds (server/services/active-execution-engine.ts:3001-3004)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3002: the archive row is dropped)

## D17 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: cannot throw (self-caught, returns void, server/services/active-execution-engine.ts:3098-3100); the site returns at server/services/active-execution-engine.ts:6235 with the position kept and no critical alert row; a forced close then returns success:true with the position still open
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6235: void, dropped)

## D18 · catch server/services/signal-orchestrator.ts:2746
- ARM: LANDS: P: records entry-gate evidence, counts patternEvalErrors and logs, then next symbol (server/services/signal-orchestrator.ts:2746-2755)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count)

## D19 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- ARM: P: the archive throw is caught and logged inside _refuseLevelAtFill and the same level refusal is returned (server/services/active-execution-engine.ts:2983-2986)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:2984: dropped)

## D20 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- ARM: LANDS: P: on MoneyHeldUnavailable it warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:280-281)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: out of scope; the void-ed call at server/asset_classes/xstock_spot/eval-cycle.ts:1444 discards it)

## D21 · catch server/services/active-execution-engine.ts:7755
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:7755-7756)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:7756: dropped)

## D22 · catch server/services/signal-orchestrator.ts:2777
- ARM: P: the scan catch sets scanOutcome 'error' and logs; evaluateMarket returns void (server/services/signal-orchestrator.ts:2777-2781)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2779: error dropped; server/services/signal-orchestrator.ts:2781 passes 'error' to the entry-gate log only and the timer caller server/services/signal-orchestrator.ts:495 gets void)

## D23 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- ARM: LANDS: P: counts _dispatchErrors, logs, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: diagnostic count only)

## D24 · catch server/services/signal-orchestrator.ts:2525
- ARM: LANDS: P: logs and goes to the next symbol (server/services/signal-orchestrator.ts:2525-2526)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped)

## D25 · catch server/services/active-execution-engine.ts:4722
- ARM: LANDS: P: logs and the loop continues with the next position (server/services/active-execution-engine.ts:4722-4723)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)

## D26 · catch server/services/signal-orchestrator.ts:2777
- ARM: LANDS: P: sets scan outcome error and logs; finally ends the gate scan (server/services/signal-orchestrator.ts:2777-2781)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)

## D27 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- ARM: P: MoneyHeldUnavailable (the only type getMoneyHeld throws, so the rethrow at server/asset_classes/xstock_spot/active-dispatch.ts:279 is not taken for this call) is warned and the dispatch returns void (server/asset_classes/xstock_spot/active-dispatch.ts:278-281)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped; the caller discards the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)

## D28 · catch server/services/active-execution-engine.ts:4722
- ARM: P: _recordBookStateEvent catches the persist failure and returns void at server/services/active-execution-engine.ts:3733; nothing is put in a slot
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3733: dropped)

## D29 · catch server/services/active-execution-engine.ts:6871
- ARM: LANDS: P: the diagnostic close record is missing; logs and continues (server/services/active-execution-engine.ts:6871-6873)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6872: dropped)

## D30 · catch server/services/active-execution-engine.ts:8475
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:8475-8476)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:8476: dropped)

## D31 · catch server/services/signal-orchestrator.ts:2406
- ARM: LANDS: P: on MoneyHeldUnavailable sets scanOutcome='money_held_unavailable', logs and returns void (server/services/signal-orchestrator.ts:2408-2410)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2410: out of scope; scanOutcome ends in the entry-gate evidence at server/services/signal-orchestrator.ts:2781)

## D32 · catch server/services/active-execution-engine.ts:9072
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:9072-9073)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:9073: dropped)

## D33 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- ARM: P: _archiveFrictionCoverageShadow catches and returns void (server/services/active-execution-engine.ts:2965-2967); the open continues
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:2966: the shadow archive row is dropped)

## D34 · catch server/services/active-execution-engine.ts:5425
- ARM: LANDS: P: logs the failed alert raise (server/services/active-execution-engine.ts:5425-5426)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:5426: dropped)

## D35 · catch server/services/signal-orchestrator.ts:2746
- ARM: P: the per-symbol pattern catch counts, logs and goes to the next symbol (server/services/signal-orchestrator.ts:2746-2755)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2755: error dropped, this symbol yields no pattern signal; only the error count reaches the cycle log server/services/signal-orchestrator.ts:2761)

## D36 · catch server/services/active-execution-engine.ts:4722
- ARM: P: _processPendingMaker rejects out of the call; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)

## D37 · catch server/services/active-execution-engine.ts:3730
- ARM: LANDS: P: logs that the alert raise failed, continues (server/services/active-execution-engine.ts:3730-3731)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3731: dropped)

## D38 · catch server/services/signal-orchestrator.ts:2406
- ARM: LANDS: T: anything else is rethrown (server/services/signal-orchestrator.ts:2407) to evaluateMarket's outer catch, P (server/services/signal-orchestrator.ts:2777-2779)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped)

## D39 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- ARM: LANDS: P: MoneyHeldUnavailable warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:279-281); any other error rethrows to the outer catch (T)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped)

## D40 · catch server/services/daily-loss-budget.ts:382
- ARM: P: fireAlert catches each of its two surfaces and returns void (server/services/daily-loss-budget.ts:270-272, server/services/daily-loss-budget.ts:291-293)
- CELL SINK TEXT: contained (terminates at server/services/daily-loss-budget.ts:347: void return, dropped)

## D41 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
- ARM: P: the call does not throw (knob and alert failures are caught inside) and returns void; the outage arm returns null either way, so no exit this tick (server/services/active-execution-engine.ts:5095)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:5095: dropped)

## D42 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- ARM: P: the MoneyHeldUnavailable throw is caught at server/asset_classes/xstock_spot/active-dispatch.ts:278, warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:280-281); the rethrow at server/asset_classes/xstock_spot/active-dispatch.ts:279 is not reachable from this call, which passes 'paper' and whose reads all rethrow as that type (server/services/guardrail-settings.ts:192-194, server/services/guardrail-settings.ts:222-224)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped; the sizing context at server/asset_classes/xstock_spot/active-dispatch.ts:283 and the dispatch at server/asset_classes/xstock_spot/active-dispatch.ts:296 are never reached, and the caller discards the promise

## D43 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: the helper returns void whether or not its addAlert failed (server/services/active-execution-engine.ts:3122-3124), so the refusal completes as normal and the return at server/services/active-execution-engine.ts:5905 runs
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3123: error dropped; the void result at server/services/active-execution-engine.ts:5904 carries nothing)

## D44 · catch server/services/active-execution-engine.ts:1553
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:1553-1554)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:1554: dropped)

## D45 · catch server/services/active-execution-engine.ts:7488
- ARM: P: the pass is abandoned at this candidate, logged, and the finally releases the latch (server/services/active-execution-engine.ts:7488-7499)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:7489: error dropped; no claim is returned, so no open, finalize or attempt row for this candidate; the finally server/services/active-execution-engine.ts:7492-7497 runs the same on success)

## D46 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- ARM: LANDS: P: counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:300-301)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the caller voids the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)

## D47 · catch server/services/active-execution-engine.ts:6413
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:6413-6414)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:6414: dropped)

## D48 · catch server/services/active-execution-engine.ts:3730
- ARM: LANDS: P: the hollow-book alert is not raised; logs and carries on to record the yield event (server/services/active-execution-engine.ts:3730-3733)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3731: dropped)

## D49 · catch server/services/active-execution-engine.ts:9005
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:9005-9006)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:9006: dropped)

## D50 · catch server/asset_classes/xstock_spot/active-dispatch.ts:278
- ARM: LANDS: T: anything else is rethrown (server/asset_classes/xstock_spot/active-dispatch.ts:279) to the dispatch catch, P (server/asset_classes/xstock_spot/active-dispatch.ts:298-301)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped)

## D51 · catch server/asset_classes/xstock_spot/active-dispatch.ts:298
- ARM: P: the catch counts, logs and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-302)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the caller discards the promise at server/asset_classes/xstock_spot/eval-cycle.ts:1444)

## D52 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: the helper returns void whether or not its addAlert failed (server/services/active-execution-engine.ts:3098-3100), so the refusal completes and the return at server/services/active-execution-engine.ts:6235 runs
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:3099: error dropped; the void result at server/services/active-execution-engine.ts:6234 carries nothing)

## D53 · catch server/services/active-execution-engine.ts:7488
- ARM: P: the whole promotion pass is abandoned, logged, and the finally releases the latch (server/services/active-execution-engine.ts:7488-7499)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:7489: error dropped; the finally's latch release and rerun check server/services/active-execution-engine.ts:7492-7497 run the same on a successful pass; nothing claimed or written by this call)

## D54 · catch server/asset_classes/xstock_spot/scanner.ts:1156
- ARM: LANDS: P: records lastError and errorCount, logs; finally resets isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1164)
- CELL SINK TEXT: contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1161: diagnostics only)

## D55 · catch server/services/signal-orchestrator.ts:2777
- ARM: LANDS: P: sets scanOutcome='error', logs; finally ends the entry-gate scan (server/services/signal-orchestrator.ts:2777-2782)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2779: dropped; evaluateMarket returns void)

## D56 · catch server/services/active-execution-engine.ts:9041
- ARM: LANDS: P: logs and continues (server/services/active-execution-engine.ts:9041-9042)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:9042: dropped)

## D57 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
- ARM: P: _refuseLevelAtFill returns the same refusal whether or not the archive succeeds (server/services/active-execution-engine.ts:2983-2986)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:2984: the archive row is dropped)

## D58 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
- ARM: P: the diagnostic catches, logs and returns void (server/services/c5-financial-diagnostics.ts:140-142); the close goes on to the TRADE_CLOSED emit
- CELL SINK TEXT: contained (terminates at server/services/c5-financial-diagnostics.ts:141: error dropped; the void result at server/services/active-execution-engine.ts:6938 carries nothing)

## D59 · catch server/services/active-execution-engine.ts:7488
- ARM: P: writePromotionAttemptRow catches, counts the lost row and returns void (server/services/active-execution-engine.ts:584-590)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:590: the row is dropped)

## D60 · catch server/services/active-execution-engine.ts:1478
- ARM: LANDS: P: logs and returns; the escalation is already marked (server/services/active-execution-engine.ts:1478-1479)
- CELL SINK TEXT: contained (terminates at server/services/active-execution-engine.ts:1479: dropped)

## D61 · catch server/core/rtb/ready_to_buy_service.ts:2849
- ARM: LANDS: P: warns and continues (server/core/rtb/ready_to_buy_service.ts:2849-2850)
- CELL SINK TEXT: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2850: archive row dropped)

## D62 · catch server/services/signal-orchestrator.ts:2525
- ARM: LANDS: P: logs and the loop goes to the next symbol (server/services/signal-orchestrator.ts:2525-2527)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2526: dropped)

## D63 · catch server/services/signal-orchestrator.ts:2406
- ARM: P: the MoneyHeldUnavailable arm sets scanOutcome='money_held_unavailable', logs and returns void (server/services/signal-orchestrator.ts:2406-2410); the `throw e` line cannot fire because getMoneyHeld throws only that type (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:222-224)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2410: void return; the finally at server/services/signal-orchestrator.ts:2781 only emits an evidence line and the callers server/services/signal-orchestrator.ts:490 / server/services/signal-orchestrator.ts:495 take no value)

## D64 · catch server/services/signal-orchestrator.ts:2746
- ARM: LANDS: P: observes evidence, counts patternEvalErrors, logs, next symbol (server/services/signal-orchestrator.ts:2746-2755)
- CELL SINK TEXT: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count)

