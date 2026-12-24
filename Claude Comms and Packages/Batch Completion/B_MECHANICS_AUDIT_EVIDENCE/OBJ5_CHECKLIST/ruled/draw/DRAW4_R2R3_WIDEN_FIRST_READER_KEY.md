# OBJ-5 second-reader draw · seed 202612244 · 10 per class · WIDEN of seed 20261224 x10 for R2,R3 (prior items excluded) · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660

### V01 · R2 item 1 of anchor C2.7#1 server/services/market-context-engine.ts:1271 (C01)
  - server/services/market-context-engine.ts:1300 `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` → none to function boundary · LANDS: T: no try in computeContext, the throw leaves the function (→ R3) · SINK: contained (terminates at the R3 catches server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3793, server/services/vts-runner.ts:6395: dropped) · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395; xstock server/asset_classes/xstock_spot/eval-cycle.ts:419)

### V02 · R2 item 4 of anchor C4.8#2 server/services/signal-orchestrator.ts:1793 (C03)
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: R: caught at server/services/signal-orchestrator.ts:2222; warns, the admitted signal-eval archive row is not written · SINK: contained (terminates at server/services/signal-orchestrator.ts:2222: dropped) · R6: log (server/services/signal-orchestrator.ts:2223)

### V03 · R2 item 12 of anchor C2.16#2 server/services/signal-orchestrator.ts:3129 (C02)
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: the rest of this symbol's strategies are skipped; signals already collected are returned at signal-orchestrator.ts:3793 without the NetEV filter (signal-orchestrator.ts:3731) (catch signal-orchestrator.ts:3781) · SINK: collected signals returned to evaluateMarket -> validateStrategySignal (signal-orchestrator.ts:2458) decision; entry-gate evidence (signal-orchestrator.ts:3782-3789) durable inside a window · R6: log (signal-orchestrator.ts:3790) + row (entry-gate evidence, window only)

### V04 · R2 item 10 of anchor C10.3#2 server/services/active-execution-engine.ts:6140 (C06)
  - server/services/active-execution-engine.ts:6635 `await this._warnEntryCostFromRecord(position, trade.id, _fromRecord)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: T: try :6442 has no catch; finally :6698 runs, then rejects out of _closePositionBody (the close row is already written at this point) → R3 · SINK: per caller: exit loop contained (terminates at active-execution-engine.ts:4723: dropped); flatten path: forceClosePosition returns failure/committed, stop flow orphan cleanup active-engine-service.ts:1298 durable; outage path: hit kept held, written at active-execution-engine.ts:5760 durable · R6: log (active-execution-engine.ts:4723, :2443, :5757)

### V05 · R2 item 2 of anchor N10#1 server/services/signal-orchestrator.ts:3352 (C09)
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as server/services/signal-orchestrator.ts:3147 · SINK: as server/services/signal-orchestrator.ts:3147 · R6: as server/services/signal-orchestrator.ts:3147

### V06 · R2 item 11 of anchor C2.1#2 server/services/signal-orchestrator.ts:2858 (C01)
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: P: evaluateSymbol catch logs and returns the signals already collected; the NetEV filter at server/services/signal-orchestrator.ts:3731 is skipped (server/services/signal-orchestrator.ts:3790) · SINK: server/services/signal-orchestrator.ts:2484 decision (any already-collected signals are forwarded to the signal callback; none collected means dropped) · R6: log (server/services/signal-orchestrator.ts:3790)

### V07 · R2 item 18 of anchor X4.11#4 server/services/active-execution-engine.ts:6084 (C08)
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: P: catch :6781 console.warn (outcome feedback skipped), close continues · SINK: contained (terminates at :6782: dropped) · R6: log

### V08 · R2 item 3 of anchor C8.1#1 server/services/active-execution-engine.ts:8334 (C05)
  - server/services/active-execution-engine.ts:8468 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/active-execution-engine.ts:8467, catch server/services/active-execution-engine.ts:8475 · LANDS: R: catch at server/services/active-execution-engine.ts:8475 logs ARCHIVE_FAILED; the already-counted ENTRY_WINDOW refusal still returns (server/services/active-execution-engine.ts:8478), only the refusal archive row is lost · SINK: contained (terminates at server/services/active-execution-engine.ts:8476: dropped) · R6: log (server/services/active-execution-engine.ts:8476)

### V09 · R2 item 2 of anchor N15#1 server/core/rtb/ready_to_buy_service.ts:2800 (C09)
  - server/core/rtb/ready_to_buy_service.ts:2822 `await storage.getActiveOpenPositions(input.mode)` → try server/core/rtb/ready_to_buy_service.ts:2821, catch server/core/rtb/ready_to_buy_service.ts:2825 · LANDS: S: catch server/core/rtb/ready_to_buy_service.ts:2825 sets _lookupFailed, so holdingStrategy is recorded as null (duplicate branch only) · SINK: durable server/core/rtb/ready_to_buy_service.ts:2815 branch (archiveSignalEval row) · R6: row (the archive row); no log of the lookup failure

### V10 · R2 item 10 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: S: multi-TF factor skipped, modulatedConfChain unchanged (signal-orchestrator.ts:2088-2093) · SINK: modulatedConfChain -> archiveSignalEval confidenceModulated (signal-orchestrator.ts:2203) durable · R6: log (signal-orchestrator.ts:2089)

### V11 · R3 item 15 of anchor C3.9#1 server/services/signal-orchestrator.ts:1122 (C02)
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as signal-orchestrator.ts:3147

### V12 · R3 item 2 of anchor X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 (C07)
  - server/asset_classes/xstock_spot/eval-cycle.ts:1444 void · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: T: not awaited (void), so the catch at server/asset_classes/xstock_spot/eval-cycle.ts:1496 cannot receive a rejection; the function self-catches at server/asset_classes/xstock_spot/active-dispatch.ts:298 and resolves

### V13 · R3 item 12 of anchor C3.12#1 server/services/signal-orchestrator.ts:1692 (C02)
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as signal-orchestrator.ts:3147

### V14 · R3 item 2 of anchor X3.7#2 server/services/signal-orchestrator.ts:1641 (C07)
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: T: returned promise; a rejection goes to whoever awaits buildObservedSizedSignal. An absent input at this site produces no rejection by itself.

### V15 · R3 item 4 of anchor X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 (C07)
  - server/tests/unit/p19-b4a-c2-xstock-dispatch.test.ts:100 await [test] · none to function boundary · LANDS: test caller

### V16 · R3 item 4 of anchor C6.5#2 server/services/active-execution-engine.ts:7402 (C04)
  - server/services/active-execution-engine.ts:7497 void · none to function boundary · LANDS: T: void call, no catch here; a rejection reaches the process backstop (server/unhandled-rejection-backstop.ts:103), which logs, counts and raises a critical alert

### V17 · R3 item 16 of anchor C3.14#1 server/services/signal-orchestrator.ts:1622 (C02)
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: as signal-orchestrator.ts:3147

### V18 · R3 item 11 of anchor C3.17#4 server/core/math/cost-model.ts:214 (C03)
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: none: import statement only, no call

### V19 · R3 item 31 of anchor C9.4#3 server/services/tec-evaluator.ts:285 (C05)
  - server/tests/unit/b65-tec-parity.test.ts:280 await [test] · none to function boundary · LANDS: test caller

### V20 · R3 item 4 of anchor C3.5#2 server/services/signal-orchestrator.ts:983 (C02)
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: R: rest of this symbol's strategies skipped, collected signals returned unfiltered by NetEV, log (signal-orchestrator.ts:3781-3793)
