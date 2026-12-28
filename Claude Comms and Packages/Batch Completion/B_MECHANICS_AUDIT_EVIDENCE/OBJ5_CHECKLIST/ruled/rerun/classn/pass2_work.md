# Pass-2 class N worklist: 249 cells/rows in 30 handler groups; skipped {'aee:8803 unreachable': 21}

## G01 · finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · 83 cells
- P ARM: P: cannot throw (self-caught, returns void, server/services/active-execution-engine.ts:3069-3071); the guarded close is already committed and continues to the learning emit (server/services/active-execution-engine.ts:6636); only the warning alert row is missing
  SINK: durable server/services/active-execution-engine.ts:6328 (continuation: learning capture unless learning-fenced, then the trade-log write server/services/active-execution-engine.ts:6655; nothing from the failed alert is consumed)
  AT (2): R1 R1_PERITEM_P3_FILLED.md:346, R1 R1_PERITEM_P3_FILLED.md:370
- P ARM: P: cannot throw (archive failure caught, server/services/active-execution-engine.ts:6413-6418; dataAggregator.capture has .catch); returns void and the close continues to the trade-log write (server/services/active-execution-engine.ts:6655); the record is already closed
  SINK: durable server/services/active-execution-engine.ts:6655 (continuation: trade-log write; nothing from the failed archive is consumed)
  AT (4): R1 R1_PERITEM_P3_FILLED.md:349, R1 R1_PERITEM_P3_FILLED.md:355, R1 R1_PERITEM_P3_FILLED.md:373, R1 R1_PERITEM_P3_FILLED.md:379
- P ARM: P: its committed arm (server/services/active-execution-engine.ts:2447-2448) || P: per-position catch (server/services/active-execution-engine.ts:4722-4723) || P: _bookOutageHits catch (server/services/active-execution-engine.ts:5752-5758) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: forceClosePosition: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · exit loop: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · outage booking: decision server/services/active-execution-engine.ts:5753 (i
  AT (1): R1 R1_HANDLERS_FILLED.md:558 (handler row)
- P ARM: P: exit-monitor per-position catch logs and goes on (server/services/active-execution-engine.ts:4722-4723) || P: outage-booking catch logs, the hit stays held (server/services/active-execution-engine.ts:5752-5758)
  SINK: force-close: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-exec
  AT (59): R2 R2_PERITEM_P7_FILLED.md:31, R2 R2_PERITEM_P7_FILLED.md:34, R2 R2_PERITEM_P7_FILLED.md:37, R2 R2_PERITEM_P7_FILLED.md:46 ...
- P ARM: P: force-close of a committed paper xStock returns {success:true, committed:true}, as a normal commit does (server/services/active-execution-engine.ts:2447-2448, set by server/services/active-execution-engine.ts:6631) || P: exit-monitor per-position catch logs and goes on (server/services/active-execution-engine.ts:4722-4723) || P: outage-booking catch logs, the hit stays held (server/services/active-execution-engine.ts:5752-5758)
  SINK: force-close: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-exec
  AT (17): R2 R2_PERITEM_P7_FILLED.md:52, R2 R2_PERITEM_P7_FILLED.md:76, R2 R2_PERITEM_P7_FILLED.md:100, R2 R2_PERITEM_P7_FILLED.md:124 ...

## G02 · catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · 3 cells
- P ARM: P: the pair loop body is abandoned, counted and logged, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498)
  SINK: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1497: counters.errors is only folded into lifetime diagnostics at server/asset_classes/xstock_spot/scanner.ts:1008-1027 and logged at server/asset_classes/xstock_spot/scanner.ts:1095-1120; no durable write or gate reads it; the pair loop at server/asset_classes/xstock_spot/scanner.ts:947 goes on to the next symbol)
  AT (3): R1 R1_PERITEM_P4_FILLED.md:172, R1 R1_PERITEM_P4_FILLED.md:184, R1 R1_PERITEM_P4_FILLED.md:214

## G03 · catch server/services/active-execution-engine.ts:8670 · 2 cells
- P ARM: P: ratio stamp stays empty, NULL columns recorded, open proceeds (server/services/active-execution-engine.ts:8670-8672)
  SINK: durable server/services/active-execution-engine.ts:8682
  AT (1): R1 R1_HANDLERS_FILLED.md:346 (handler row)
- P ARM: P: logs, the stamp stays null (server/services/active-execution-engine.ts:8670-8671)
  SINK: durable server/services/active-execution-engine.ts:8682 (createClosedTrade)
  AT (1): R2 R2_HANDLERS_FILLED.md:405 (handler row)

## G04 · catch server/services/signal-orchestrator.ts:2020 · 1 cells
- P ARM: P: logs; no factor is multiplied and no b68_3 alternate is pushed (server/services/signal-orchestrator.ts:2020-2024) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: durable write server/services/signal-orchestrator.ts:2161 (emitAblationRecord; chain confidence from server/services/signal-orchestrator.ts:2142)
  AT (1): R1 R1_HANDLERS_FILLED.md:461 (handler row)

## G05 · catch server/services/signal-orchestrator.ts:2088 · 1 cells
- P ARM: P: logs; no multi-TF factor or alternate (server/services/signal-orchestrator.ts:2088-2092) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: durable write server/services/signal-orchestrator.ts:2161 (emitAblationRecord)
  AT (1): R1 R1_HANDLERS_FILLED.md:470 (handler row)

## G06 · catch server/core/rtb/ready_to_buy_service.ts:2825 · 1 cells
- P ARM: P: silent catch flags the lookup failed and continues (server/core/rtb/ready_to_buy_service.ts:2825)
  SINK: durable server/core/rtb/ready_to_buy_service.ts:2834 (archiveSignalEval with holdingStrategy null)
  AT (1): R2 R2_HANDLERS_FILLED.md:181 (handler row)

## G07 · catch server/core/rtb/ready_to_buy_service.ts:2946 · 1 cells
- P ARM: P: warns, queueing proceeds fail-open (server/core/rtb/ready_to_buy_service.ts:2946-2947)
  SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 (upsertRtbSignal)
  AT (1): R2 R2_HANDLERS_FILLED.md:195 (handler row)

## G08 · catch server/services/active-execution-engine.ts:7431 · 1 cells
- P ARM: P: logs, finalizeResult stays null (server/services/active-execution-engine.ts:7431-7432)
  SINK: durable server/services/active-execution-engine.ts:7437 (promotion attempt row)
  AT (1): R2 R2_HANDLERS_FILLED.md:349 (handler row)

## G09 · catch server/services/active-execution-engine.ts:9135 · 1 cells
- P ARM: P: MoneyHeldUnavailable warns and leaves portfolioValue null in the audit (server/services/active-execution-engine.ts:9135-9137) · T: other errors rethrow (server/services/active-execution-engine.ts:9136) to the post-open catch server/services/active-execution-engine.ts:9161
  SINK: durable server/services/active-execution-engine.ts:7437 (promotion attempt row carries the audit)
  AT (1): R2 R2_HANDLERS_FILLED.md:448 (handler row)

## G10 · catch server/services/signal-orchestrator.ts:3781 · 25 cells
- P ARM: P: [CC-A, ruling 1585487865020809227 Q3: S and P by arm; every earlier push in evaluateSymbol is guarded (server/services/signal-orchestrator.ts:3148 onwards, if (sizedSignal)), so this call can run with nothing pushed] if nothing had been pushed, [] as at the early exit (server/services/signal-orchestrator.ts:2812)
  SINK: S arm: decision server/services/signal-orchestrator.ts:2459 (validation.ok gate over the partial list); P arm: contained (terminates at server/services/signal-orchestrator.ts:2457: the loop runs zero times; 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767)
  AT (25): R1 R1_PERITEM_P1_FILLED.md:124, R1 R1_PERITEM_P1_FILLED.md:127, R1 R1_PERITEM_P1_FILLED.md:130, R1 R1_PERITEM_P1_FILLED.md:133 ...

## G11 · catch server/services/signal-orchestrator.ts:2525 · 6 cells
- P ARM: P: [CC-A, ruling 1585487865020809227 Q3: S and P by arm; the first reaching invocation of buildSizedSignalForStrategy is server/services/signal-orchestrator.ts:3147, before the first push at server/services/signal-orchestrator.ts:3148] a throw before the first push returns [], the same as the early exit (server/services/signal-orchestrator.ts:2812). The catch at server/services/signal-orchestrator
  SINK: S arm: decision server/services/signal-orchestrator.ts:2459 (validation.ok gate over the partial list); P arm: contained (terminates at server/services/signal-orchestrator.ts:2457: loop runs zero times, 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767)
  AT (6): R1 R1_PERITEM_P1_FILLED.md:238, R1 R1_PERITEM_P1_FILLED.md:247, R1 R1_PERITEM_P1_FILLED.md:256, R1 R1_PERITEM_P1_FILLED.md:265 ...

## G12 · boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639 · 37 cells
- P ARM: P: [CC-A, ruling 1585487865020809227 Q3: S and P by arm; the first reaching invocation of buildSizedSignalForStrategy is server/services/signal-orchestrator.ts:3147, before the first push at server/services/signal-orchestrator.ts:3148] a throw before any push returns [], the same as the early exit (server/services/signal-orchestrator.ts:2812); pattern-pool caller server/services/signal-orchestrato
  SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned; with none returned, contained: terminates at server/services/signal-orchestrator.ts:2457, the loop runs zero times) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count of patternEvalErrors) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset
  AT (15): R1 R1_PERITEM_P1_FILLED.md:307, R1 R1_PERITEM_P1_FILLED.md:310, R1 R1_PERITEM_P1_FILLED.md:316, R1 R1_PERITEM_P1_FILLED.md:319 ...
- P ARM: P: xStock dispatch catch counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301, reached through server/services/signal-orchestrator.ts:601-607 from server/asset_classes/xstock_spot/active-dispatch.ts:296) || P: pattern-loop catch records evidence, counts patternEvalErrors, logs (server/services/signal-orchestrator.ts:2746-2755) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation i
  AT (1): R1 R1_HANDLERS_FILLED.md:24 (handler row)
- P ARM: P: xStock dispatch catch counts, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) || P: with nothing pushed it returns [], the same as the early exit (server/services/signal-orchestrator.ts:2812); the evaluateSymbol catch logs, adds nothing, returns signals as accumulated (server/services/signal-orchestrator.ts:3781-3793; observed builds rethrow first at server/services/signal-orchestrator.ts:623-625) || P: pattern-loop catch counts and logs (server/services/signal-orchestrator.ts:2746-2755)
  SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (signals already pushed); if none, contained (terminates at server/services/signal-orchestrator.ts:2457: the loop runs zero times; 0 added to the in-memory stats server/services/signal-orchestrator.ts:2767) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped)
  AT (20): R2 R2_PERITEM_P2_FILLED.md:466, R2 R2_PERITEM_P2_FILLED.md:472, R2 R2_PERITEM_P2_FILLED.md:475, R2 R2_PERITEM_P2_FILLED.md:478 ...
- P ARM: P: xStock dispatch catch counts _dispatchErrors, logs CRITICAL, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301, reached through server/services/signal-orchestrator.ts:601-607 from server/asset_classes/xstock_spot/active-dispatch.ts:296) || P: pattern-loop catch records evidence, counts patternEvalErrors, logs (server/services/signal-orchestrator.ts:2746-2755) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
  SINK: evaluateSymbol path: decision server/services/signal-orchestrator.ts:2459 (validation of the signals already returned) · pattern path: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped; the call is void-ed at server/asset_classes/xstock_spot/eval-cycle.ts:1444) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation i
  AT (1): R2 R2_HANDLERS_FILLED.md:34 (handler row)

## G13 · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · 16 cells
- P ARM: P: (ambiguous error) {outcome:'skipped'}, the same outcome a missing pair map gives without throwing; it is counted and the open goes on to the fill (server/services/active-execution-engine.ts:8208-8209, server/services/execution/venue-validate.ts:124-126)
  SINK: decision server/services/active-execution-engine.ts:8203 (outcome tested)
  AT (12): R1 R1_PERITEM_P2_FILLED.md:28, R1 R1_PERITEM_P2_FILLED.md:46, R1 R1_PERITEM_P2_FILLED.md:61, R1 R1_PERITEM_P2_FILLED.md:79 ...
- P ARM: P: an ambiguous error returns {outcome:'skipped'}, the same as the no-pair-mapping arm, and the open goes on (server/services/active-execution-engine.ts:8208-8209)
  SINK: R arm: decision server/services/active-execution-engine.ts:8203; P arm: decision server/services/active-execution-engine.ts:8208
  AT (4): R2 R2_PERITEM_P3_FILLED.md:196, R2 R2_PERITEM_P3_FILLED.md:232, R2 R2_PERITEM_P3_FILLED.md:259, R2 R2_PERITEM_P3_FILLED.md:343

## G14 · boundary checkExitConditions @ server/services/active-execution-engine.ts:4966 · 28 cells
- P ARM: P: the only caller server/services/active-execution-engine.ts:4445 is inside the per-position try, whose catch logs and goes to the next position (server/services/active-execution-engine.ts:4722-4724)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (12): R1 R1_PERITEM_P2_FILLED.md:433, R1 R1_PERITEM_P2_FILLED.md:436, R1 R1_PERITEM_P2_FILLED.md:442, R1 R1_PERITEM_P2_FILLED.md:445 ...
- P ARM: P: the per-position catch in checkOpenPositions logs and the loop goes on to the next position (server/services/active-execution-engine.ts:4722-4723) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) [_closePositionBody landing re-written per Langston 1585512258325455081; CC-A at the pin]
  AT (1): R1 R1_HANDLERS_FILLED.md:33 (handler row)
- P ARM: P: the import rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (2): R2 R2_PERITEM_P5_FILLED.md:430, R2 R2_PERITEM_P5_FILLED.md:460
- P ARM: P: the getActiveOpenPositions rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (2): R2 R2_PERITEM_P5_FILLED.md:436, R2 R2_PERITEM_P5_FILLED.md:466
- P ARM: P: the evaluateTECExit rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (2): R2 R2_PERITEM_P5_FILLED.md:439, R2 R2_PERITEM_P5_FILLED.md:469
- P ARM: P: the stop write-back rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (3): R2 R2_PERITEM_P5_FILLED.md:442, R2 R2_PERITEM_P5_FILLED.md:451, R2 R2_PERITEM_P5_FILLED.md:472
- P ARM: P: the trade-mode write rejection leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (4): R2 R2_PERITEM_P5_FILLED.md:445, R2 R2_PERITEM_P5_FILLED.md:448, R2 R2_PERITEM_P5_FILLED.md:454, R2 R2_PERITEM_P5_FILLED.md:475
- P ARM: P: the thrown missing-class error (not reachable in practice: the caller already skips a null class at server/services/active-execution-engine.ts:3506) leaves checkExitConditions through server/services/active-execution-engine.ts:4445; the per-position catch logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (1): R2 R2_PERITEM_P5_FILLED.md:457
- P ARM: P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; only caller server/services/active-execution-engine.ts:4445)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723: dropped)
  AT (1): R2 R2_HANDLERS_FILLED.md:41 (handler row)

## G15 · catch server/services/active-execution-engine.ts:3328 · 8 cells
- P ARM: P: monitoringCycle logs and best-effort writes an error trade log (server/services/active-execution-engine.ts:3270, server/services/active-execution-engine.ts:2561-2581)
  SINK: S arm: durable server/services/active-execution-engine.ts:5686 on the first outage cycle (outage copy built from the substituted list, called from server/services/active-execution-engine.ts:3302), on later outage cycles decision in the per-position exit evaluation over that list; no-list arm: contained (terminates at server/services/active-execution-engine.ts:3330: nothing read or written this cycle); other-error arm: durable server/services/active-execution-engine.ts:2568 (createActiveTradeLog)
  AT (5): R1 R1_PERITEM_P2_FILLED.md:475, R1 R1_PERITEM_P2_FILLED.md:478, R1 R1_PERITEM_P2_FILLED.md:481, R1 R1_PERITEM_P2_FILLED.md:484 ...
- P ARM: P: returns void when there is no good list yet (server/services/active-execution-engine.ts:3330)
  SINK: S arm: decision server/services/active-execution-engine.ts:3297 (if outage), then durable write server/services/active-execution-engine.ts:3302 (_writeOutagePositionsFile) on the first outage cycle · P arm: contained (terminates at server/services/active-execution-engine.ts:3330: out of scope) · T arm: durable write server/services/active-execution-engine.ts:2568
  AT (2): R1 R1_HANDLERS_FILLED.md:191 (handler row), R2 R2_HANDLERS_FILLED.md:244 (handler row)
- P ARM: P: outage-class error with no good list yet: returns void (server/services/active-execution-engine.ts:3330)
  SINK: S arm: decision server/services/active-execution-engine.ts:3330, then on the first outage cycle durable server/services/active-execution-engine.ts:3302 (_writeOutagePositionsFile); P arm: contained (terminates at server/services/active-execution-engine.ts:3330: out of scope); T arm: durable server/services/active-execution-engine.ts:2568
  AT (1): R2 R2_PERITEM_P4_FILLED.md:355

## G16 · boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419 · 4 cells
- P ARM: P: at the background refresh the .catch logs, counts and returns void, leaving the cached snapshot and its last-success time unchanged (server/services/trailing-exit-controller.ts:317-328)
  SINK: background: contained (terminates at server/services/trailing-exit-controller.ts:323: dropped; nothing awaits the raced promise: server/services/trailing-exit-controller.ts:296 tests .has() only, :333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at server/services/trailing-exit-controller.ts:490), so, for a class that has succeeded at least once (the lastSuccess > 0 guard), the staleness ceiling predicate at server/services/trailing-exit-controller.ts:3
  AT (1): R1 R1_PERITEM_P2_FILLED.md:511
- P ARM: P: background refresh .catch increments tecRefreshFailCount and logs; stale cache stays (server/services/trailing-exit-controller.ts:316-330, call at server/services/trailing-exit-controller.ts:314) || P: primeOneAssetClass retries a transient error (server/services/trailing-exit-controller.ts:1471-1483)
  SINK: background: contained (terminates at server/services/trailing-exit-controller.ts:323: dropped; nothing awaits the raced promise: server/services/trailing-exit-controller.ts:296 tests .has() only, :333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at server/services/trailing-exit-controller.ts:490), so, for a class that has succeeded at least once (the lastSuccess > 0 guard), the staleness ceiling predicate at server/services/trailing-exit-controller.ts:3
  AT (2): R1 R1_HANDLERS_FILLED.md:96 (handler row), R2 R2_HANDLERS_FILLED.md:104 (handler row)
- P ARM: P: background refresh .catch counts and logs, the old cache stays (server/services/trailing-exit-controller.ts:317-328) || P: at boot a transient error is retried (server/services/trailing-exit-controller.ts:1471-1483)
  SINK: background: contained (terminates at server/services/trailing-exit-controller.ts:323: dropped; nothing awaits the raced promise: server/services/trailing-exit-controller.ts:296 tests .has() only, :333 deletes, :636 clears; R4: repeated failure leaves lastSuccessAt unwritten (written only at server/services/trailing-exit-controller.ts:490), so, for a class that has succeeded at least once (the lastSuccess > 0 guard), the staleness ceiling predicate at server/services/trailing-exit-controller.ts:3
  AT (1): R2 R2_PERITEM_P5_FILLED.md:484

## G17 · catch server/services/active-execution-engine.ts:7088 · 2 cells
- P ARM: P: MoneyHeldUnavailable is contained in the builder, the returned settings carry portfolioValue null and the pass goes on (server/services/guardrail-settings.ts:271-277), to be refused by the pre-claim gate (server/services/active-execution-engine.ts:7170-7173, server/services/active-execution-engine.ts:7202-7207) if the pass gets that far
  SINK: throw arm: decision server/services/active-execution-engine.ts:7091 · contained arm: decision server/services/active-execution-engine.ts:7171 (NaN money held → money_held_unavailable); unread if the pass returns earlier at capacity or on an empty queue
  AT (2): R1 R1_PERITEM_P5_FILLED.md:6, R1 R1_PERITEM_P5_FILLED.md:9

## G18 · boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · 1 cells
- P ARM: P: the same catch, when committedReason is set, returns the same {success:true, committed:true, closeReason} as the try's committed arm (server/services/active-execution-engine.ts:2447-2448, try arm server/services/active-execution-engine.ts:2436-2437) || P: per-position catch in checkOpenPositions logs and the loop continues, for the maker rest-fill and exit calls (server/services/active-execution-engine.ts:4722-4723) || P: _bookOutageHits catch keeps the hit held; it breaks on a DB-connection-class error, otherwise logs (server/services/active-execution-engine.ts:5752-5758) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: forceClosePosition path: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · exit-loop path: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · outage-booking path: decision server/services/active-execution-en
  AT (1): R1 R1_HANDLERS_FILLED.md:6 (handler row)

## G19 · boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317 · 2 cells
- P ARM: P: monitoringCycle's catch logs, writes a best-effort error row to the trade log (its own failure only logged), then finally clears isCycleRunning (server/services/active-execution-engine.ts:2561-2583) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: durable write server/services/active-execution-engine.ts:2568 (createActiveTradeLog)
  AT (1): R1 R1_HANDLERS_FILLED.md:42 (handler row)
- P ARM: P: monitoringCycle catch logs and writes an error row, then finally releases isCycleRunning (server/services/active-execution-engine.ts:2561-2583; caller server/services/active-execution-engine.ts:2557)
  SINK: durable server/services/active-execution-engine.ts:2568 (createActiveTradeLog)
  AT (1): R2 R2_HANDLERS_FILLED.md:48 (handler row)

## G20 · boundary checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181 · 1 cells
- P ARM: P: refreshAndRank's catch logs; setRefreshComplete(true) already ran at server/core/rtb/ready_to_buy_service.ts:1487 (server/core/rtb/ready_to_buy_service.ts:1492-1497) || P: the queueSQESignal rejection reaches the orchestrator's .catch, which records evidence and calls recordQueueFailure (server/services/signal-orchestrator.ts:1793-1795, through server/core/rtb/ready_to_buy_service.ts:3112) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: refresh path: contained (terminates at server/core/rtb/ready_to_buy_service.ts:1493: dropped) · queue path: contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-599: in-memory queueFailureCount and lastQueueFailure)
  AT (1): R1 R1_HANDLERS_FILLED.md:51 (handler row)

## G21 · boundary computeContext @ server/services/market-context-engine.ts:1243 · 2 cells
- P ARM: P: eval-cycle catch counts counters.errors, warns, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:417-420) || P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755, call at server/services/signal-orchestrator.ts:2585) || P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path
  AT (1): R1 R1_HANDLERS_FILLED.md:60 (handler row)
- P ARM: P: eval-cycle catch counts counters.errors, warns, returns void (server/asset_classes/xstock_spot/eval-cycle.ts:417-420) || P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755, call at server/services/signal-orchestrator.ts:2585) || P: vts-runner per-pair catch warns and continues (server/services/vts-runner.ts:6394-6395; calls at :1680 via :6121, and :5875) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave P; CC-A, letter-led re-pass 1585465971458576556]
  SINK: eval-cycle: contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:420: dropped) · pattern loop: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 (signals returned) · vts-runner: contained (terminates at server/services/vts-runner.ts:6395: dropped; next pair) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the success path
  AT (1): R2 R2_HANDLERS_FILLED.md:55 (handler row)

## G22 · boundary computeDailyLossVerdict @ server/services/daily-loss-budget.ts:167 · 2 cells
- P ARM: P: evaluateDailyLossBudgetOnClose's catch calls recordEvalFailure, which counts and logs; returns void (server/services/daily-loss-budget.ts:382-383) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: contained (terminates at server/services/daily-loss-budget.ts:234: in-memory evalFailures map, no production reader found)
  AT (1): R1 R1_HANDLERS_FILLED.md:69 (handler row)
- P ARM: P: evaluateDailyLossBudgetOnClose catch counts and logs (server/services/daily-loss-budget.ts:382-383; only caller server/services/daily-loss-budget.ts:315)
  SINK: contained (terminates at server/services/daily-loss-budget.ts:383: dropped)
  AT (1): R2 R2_HANDLERS_FILLED.md:62 (handler row)

## G23 · boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399 · 9 cells
- P ARM: P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755) || P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [CC-A: S, not the reader's P: a throw after some strategies have pushed returns a partial list that no non-throwing arm returns; Langston draw 3, re-affirmed in 1585465971458576556] [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the 
  AT (1): R1 R1_HANDLERS_FILLED.md:78 (handler row)
- P ARM: P: the same catch when nothing was pushed yet (server/services/signal-orchestrator.ts:3779-3791) || P: pattern-loop catch logs and counts (server/services/signal-orchestrator.ts:2746-2755) || P: xStock dispatch catch logs and counts (server/asset_classes/xstock_spot/active-dispatch.ts:298-301)
  SINK: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429 then durable server/core/rtb/ready_to_buy_service.ts:1439; evaluateSymbol: decision server/services/signal-orchestrator.ts:2459; pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count); xStock dispatch: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped)
  AT (5): R2 R2_PERITEM_P3_FILLED.md:67, R2 R2_PERITEM_P3_FILLED.md:73, R2 R2_PERITEM_P3_FILLED.md:76, R2 R2_PERITEM_P3_FILLED.md:79 ...
- P ARM: P: on a getScreenerFilters rejection the call returns mcDefaults, the same return as the no-row arm (server/core/filters/signal_quality_evaluator.ts:232-246)
  SINK: decision server/core/filters/signal_quality_evaluator.ts:509 (finalScore shadow comparison, quant pool; durable shadow server/core/filters/signal_quality_evaluator.ts:513), then decision server/core/filters/signal_quality_evaluator.ts:533 (regimeWeight gate)
  AT (2): R2 R2_PERITEM_P3_FILLED.md:70, R2 R2_PERITEM_P3_FILLED.md:82
- P ARM: P: pattern-loop catch (server/services/signal-orchestrator.ts:2746-2755) || P: xStock dispatch catch (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) [R2 row re-lettered to the re-passed R1 row for the same handler, same code at the pin; the R2 reader gave PR; CC-A, letter-led re-pass 1585465971458576556]
  SINK: refresh: decision server/core/rtb/ready_to_buy_service.ts:1429, then durable write server/core/rtb/ready_to_buy_service.ts:1439 · evaluateSymbol: decision server/services/signal-orchestrator.ts:2459 · pattern: contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · xStock: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: dropped) [inverse Class-Q sweep per Langston 1585512258325455081: the catch only logs, the continuation is the 
  AT (1): R2 R2_HANDLERS_FILLED.md:69 (handler row)

## G24 · finally of try server/core/rtb/ready_to_buy_service.ts:1858, then boundary promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844 · 2 cells
- P ARM: P: checkRtbPromotion's catch logs and its finally releases the latch (server/services/active-execution-engine.ts:7488-7499, call at server/services/active-execution-engine.ts:7399) [re-pass, Langston 1585465971458576556; confirmed at the pin by CC-A]
  SINK: decision server/services/active-execution-engine.ts:7492 (admittingRun === this.paperEntryRun)
  AT (1): R1 R1_HANDLERS_FILLED.md:549 (handler row)
- P ARM: P: promotion-check catch logs (server/core/rtb/ready_to_buy_service.ts:1970-1972; server/services/active-execution-engine.ts:7488-7489; only caller server/services/active-execution-engine.ts:7399)
  SINK: decision server/core/rtb/ready_to_buy_service.ts:1971 (claimedRows release)
  AT (1): R2 R2_HANDLERS_FILLED.md:630 (handler row)

## G25 · boundary getFrictionForAssetClass @ server/core/math/cost-model.ts:72 · 2 cells
- P ARM: P: stop-cleanup catch keeps the fee NaN and the row is left open later (server/services/active-engine-service.ts:499-511)
  SINK: depends on the caller: refresh decision server/core/rtb/ready_to_buy_service.ts:1429 then durable server/core/rtb/ready_to_buy_service.ts:1439; open path decision server/services/active-execution-engine.ts:7422; close maker leg decision server/services/active-execution-engine.ts:5990; FeeUnpriced open decision server/services/active-execution-engine.ts:7422; stop cleanup decision server/services/active-engine-service.ts:502-509; global friction UNTRACED beyond server/services/market-indicators.t
  AT (2): R2 R2_PERITEM_P3_FILLED.md:58, R2 R2_PERITEM_P3_FILLED.md:61

## G26 · catch server/services/active-execution-engine.ts:9509 · 4 cells
- P ARM: P: contained post-open return {opened:true, postOpenError}, passed up unchanged (server/services/active-execution-engine.ts:9506-9507)
  SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome), all three arms
  AT (4): R2 R2_PERITEM_P4_FILLED.md:310, R2 R2_PERITEM_P4_FILLED.md:316, R2 R2_PERITEM_P4_FILLED.md:325, R2 R2_PERITEM_P4_FILLED.md:334

## G27 · boundary evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553 · 1 cells
- P ARM: P: ranking path, rejects getRankedSignals to the promotion-check catch, logged (server/services/active-execution-engine.ts:7488-7489; server/core/rtb/ready_to_buy_service.ts:2512) || P: shadow capture, its own .catch warns (server/core/rtb/ready_to_buy_service.ts:2525-2527; server/core/rtb/ready_to_buy_service.ts:2608) || P: rank stamp, warns and the promotion goes on (server/services/active-execution-engine.ts:7391-7393; server/services/active-execution-engine.ts:7386)
  SINK: open path: decision server/services/active-execution-engine.ts:7422; ranking path: decision server/services/active-execution-engine.ts:7492 (run-token test in the finally, then the rerun test at server/services/active-execution-engine.ts:7495); rank stamp: decision server/services/active-execution-engine.ts:7398, the absent rankAtPromote then reaching durable server/services/active-execution-engine.ts:8682; shadow capture: contained (terminates at server/core/rtb/ready_to_buy_service.ts:2526: dr
  AT (1): R2 R2_PERITEM_P4_FILLED.md:340

## G28 · boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450 · 1 cells
- P ARM: P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; calls server/services/active-execution-engine.ts:3507-3939, server/services/active-execution-engine.ts:4174, and server/services/active-execution-engine.ts:5094 via checkExitConditions) · P: the call at server/services/active-execution-engine.ts:4119 lands in the REST-fallback catch, which puts no
  SINK: 4722 arm: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · 4166 arm: decision server/services/active-execution-engine.ts:2617 (shouldPersistPaperMakerRefusal, only for a live attempt on a pending maker, server/services/active-execution-engine.ts:2595-2601, and not while the first call left writePending set, server/services/active-execution-engine.ts:2605) then durable server/services/active-execution-engine.ts:2626 (recordPaperMakerRefusal); otherwise decision
  AT (1): R2 R2_HANDLERS_FILLED.md:20 (handler row)

## G29 · boundary queueSQESignal @ server/core/rtb/ready_to_buy_service.ts:2738 · 1 cells
- P ARM: P: caller .catch observes rtb_error and records the queue failure (server/services/signal-orchestrator.ts:1793-1795; only caller)
  SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-596: in-memory failure count, signal not written)
  AT (1): R2 R2_HANDLERS_FILLED.md:97 (handler row)

## G30 · boundary selectExitTrigger @ server/core/trading/exit-trigger.ts:69 · 1 cells
- P ARM: P: monitor per-position catch logs, next position (server/services/active-execution-engine.ts:4722-4723, call server/services/active-execution-engine.ts:5058) · P: VTS open-trade resolve is not in a try and rejects the cycle, caught at vts-runner.ts:6488 / :6513 (call server/services/vts-runner.ts:4115) · P: shadow resolve catch logs (vts-runner.ts:5623 catch, call :4921)
  SINK: contained (terminates at server/services/active-execution-engine.ts:4723 / server/services/vts-runner.ts:6513: dropped)
  AT (1): R2 R2_HANDLERS_FILLED.md:111 (handler row)

