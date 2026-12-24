# OBJ-5 second-reader draw · seed 202612248 · 10 per class · population R1 723 · R2 1579 · R3 1547 · R4a 2137 · R4b 93 · R5 1660 · R2 ONLY (reader input) · item draw over all 1,579 R2 items, agreements included, for the fresh check registered before the column re-write (R2_RERUN_METHOD.md, Langston 1585512258325455081 condition (e))

Work from the site at the pin alone. One answer per blank.

### K11 · R2 item 27 of anchor X4.11#1 server/services/active-execution-engine.ts:5895 (C08)
## X4.11#1 server/services/active-execution-engine.ts:5895
absent input: replay quote / guard state / records · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `const guardedClose = this.mode === 'paper' && position.assetClass === 'xstock_spot';`
  - server/services/active-execution-engine.ts:6740 `await import('./market-context-engine.js')` → try server/services/active-execution-engine.ts:6729, catch server/services/active-execution-engine.ts:6781 · LANDS: P: the catch warns and execution continues to the AJ19-B close block with nothing substituted (server/services/active-execution-engine.ts:6781-6786) · SINK: contained (terminates at server/services/active-execution-engine.ts:6786: dropped). R4: the outcome-feedback EMA update for this close is not made · R6: log (server/services/active-execution-engine.ts:6782)
  note: read server/services/active-execution-engine.ts:6725-6790. The record write and position close are already done above, so they are unaffected.

### K12 · R2 item 3 of anchor X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 (C07)
## X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438
absent input: DI · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateXstockPairForVTS @ server/asset_classes/xstock_spot/eval-cycle.ts:331
site: `laneRealDi = imfResult.metrics.DI ?? undefined;`
  - server/asset_classes/xstock_spot/eval-cycle.ts:1393 `await registerOpenVtsTrade(xOpenTrade)` → try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: R: E1, the callee catches its own persist failure and returns null, a typed negative that the call site branches on, so the VTS open stops (server/services/vts-runner.ts:5414-5420; branch server/asset_classes/xstock_spot/eval-cycle.ts:1402) · SINK: decision server/asset_classes/xstock_spot/eval-cycle.ts:1402 (`if (tradeId)`, null skips the correlation record). R4: no open VTS row or map entry, no tradesOpened count and no twin (the active dispatch still runs) · R6: log (server/services/vts-runner.ts:5415)
  note: read server/services/vts-runner.ts:5255-5440 and server/asset_classes/xstock_spot/eval-cycle.ts:1340-1500. The outer catch server/asset_classes/xstock_spot/eval-cycle.ts:1496-1499 (P: errors++ and log) would take only a throw outside the callee's inner try after its pre-checks; I found no realistic one, so it is not lettered. `counters.tradesOpened` (server/asset_classes/xstock_spot/eval-cycle.ts:1469) also stays unmoved; I did not list it as a counter trace because a venue pause or duplicate refusal does the same.

### K13 · R2 item 5 of anchor C3.2#1 server/services/signal-orchestrator.ts:669 (C02)
## C3.2#1 server/services/signal-orchestrator.ts:669
absent input: quote / stamp / knobs · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: P: the catch warns and leaves `_exploAdmit` null, so execution falls through to the normal SQE reject test (server/services/signal-orchestrator.ts:1424-1426) · SINK: decision server/services/signal-orchestrator.ts:1429 (`!sqeResult.passed && !_exploAdmit` reads the untouched null). R4: a lane admit that might have been granted is not · R6: log (server/services/signal-orchestrator.ts:1425)
  note: read server/services/signal-orchestrator.ts:1395-1440. Unsure on SINK: the catch is a bare log and a lane decline also leaves null, so the three-step rule could be read as `contained (terminates at server/services/signal-orchestrator.ts:1426: dropped)`. I chose the gate because null differs from the success outcome (an admit) and matches only a deliberate decline.

### K14 · R2 item 25 of anchor C10.3#1 server/services/active-execution-engine.ts:6072 (C06)
## C10.3#1 server/services/active-execution-engine.ts:6072
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_closeFill = await this.orderPlacer.closeOrder({ symbol: position.symbol, side: 'sell', quantity, requestedPri`
  - server/services/active-execution-engine.ts:6837 `await storage.getActiveOpenPositions(this.mode)` → none to function boundary · LANDS: T → R3 | forceClosePosition catch, non-guarded close: R: returns {success:false,error} (server/services/active-execution-engine.ts:2441-2449); same catch, guarded xStock paper close already committed: S: returns {success:true, committed:true}, the success value (server/services/active-execution-engine.ts:2447-2448) | exit-loop catch (maker rest fill and normal exit): P: logs and goes to the next position (server/services/active-execution-engine.ts:4722-4723) | outage-booking catch: P: connection-class error logs and breaks, any other logs, and the hit stays held (server/services/active-execution-engine.ts:5752-5757) · SINK: decision server/services/active-portfolio-manager.ts:462 (`!result.success` returns status failed, although the position row was already deleted); guarded flatten: contained (terminates at server/services/active-execution-engine.ts:2448: identical to success); exit loop: contained (terminates at server/services/active-execution-engine.ts:4723: dropped); outage booking: durable server/services/active-execution-engine.ts:5760. R4: the AJ19-B close event, the close lifecycle logs and both reconciliations are skipped · R6: log (server/services/active-execution-engine.ts:2443; server/services/active-execution-engine.ts:4723; server/services/active-execution-engine.ts:5754 or server/services/active-execution-engine.ts:5757)
  note: read server/services/active-execution-engine.ts:2381-2450, 4560-4725, 5702-5830, 6600-6880; server/services/active-portfolio-manager.ts:440-465; server/storage.ts:4481-4488 (getActiveOpenPositions has no catch of its own); position-close-latch.ts:158-170 (finally only). The boot caller of the outage booking (server/services/active-execution-engine.ts:5794) is covered by the inner catch.

### K15 · R2 item 13 of anchor C2.10#2 server/services/signal-orchestrator.ts:2889 (C01)
## C2.10#2 server/services/signal-orchestrator.ts:2889
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |`
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: P when no earlier strategy had added a signal (returns the empty list) / S when earlier signals were added (returns a partial list as if complete): the catch logs and falls through to `return signals` (server/services/signal-orchestrator.ts:3781-3793) · SINK: P arm: contained (terminates at server/services/signal-orchestrator.ts:3793: an empty list, identical to no signals); S arm: decision server/services/signal-orchestrator.ts:2458 (each partial signal is validated, then forwarded). R4: later strategies are not evaluated and the HF9 NetEV filter at the end of the try is skipped · R6: log (server/services/signal-orchestrator.ts:3790; entry-gate upstream_error lines at server/services/signal-orchestrator.ts:3785 or server/services/signal-orchestrator.ts:3788 when planned evaluations remain)
  note: read server/services/signal-orchestrator.ts:2430-2520, 2800-2815, 3440-3500, 3760-3794. Earlier pushes are all conditional, so both arms exist. buildSizedSignalForStrategy has no function-wide try.

### K16 · R2 item 11 of anchor X3.9#2 server/services/signal-orchestrator.ts:1177 (C07)
## X3.9#2 server/services/signal-orchestrator.ts:1177
absent input: DBS · asset class xStock
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const resolvedDbsScoreAtQueue = resolveDbsScoreAtQueue( sizingContext.assetClass, fx5Data?.dbsScore, () => get`
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: P: the catch warns and execution continues past the archive block with nothing substituted (server/services/signal-orchestrator.ts:2222-2227) · SINK: contained (terminates at server/services/signal-orchestrator.ts:2227: dropped). R4: the admitted signal-eval archive row is not enqueued · R6: log (server/services/signal-orchestrator.ts:2223)
  note: read server/services/signal-orchestrator.ts:2170-2240.

### K17 · R2 item 10 of anchor C10.5#1 server/services/active-execution-engine.ts:5989 (C06)
## C10.5#1 server/services/active-execution-engine.ts:5989
absent input: depth config / fee · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
  - server/services/active-execution-engine.ts:6120 `await getTickerWitness(position.symbol, _closeClass)` → none to function boundary · LANDS: P: E1, getTickerWitness catches its own query failure, warns and returns null, so `_witness` is null and the close proceeds (server/services/execution/depth-source.ts:273-276) · SINK: decision server/services/active-execution-engine.ts:6163 (first read of `_witness`, on the taker leg when the walked book is not warm; it leads to `walk_no_reference` at server/services/active-execution-engine.ts:6179). On the other arms the first use is the durable close record (server/services/active-execution-engine.ts:6583, witness columns null) · R6: log (server/services/execution/depth-source.ts:275) + row (server/services/active-execution-engine.ts:6583, witness columns null)
  note: read server/services/execution/depth-source.ts:245-278 and server/services/active-execution-engine.ts:6110-6200, 6576-6600. Unsure on SINK: null is also what a successful query with no row returns, so the identical-value rule could be read as `contained`. I treated no-row as an absence rather than a success.

### K18 · R2 item 3 of anchor C8.7#2 server/services/active-execution-engine.ts:8889 (C05)
## C8.7#2 server/services/active-execution-engine.ts:8889
absent input: ATR · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `const { position: openPosition, created: _posCreated } = await storage.createActiveOpenPosition(this.mode, { s`
  - server/services/active-execution-engine.ts:9002 `await import('./data-archive/decision-provenance.js')` → try server/services/active-execution-engine.ts:8984, catch server/services/active-execution-engine.ts:9005 · LANDS: P: the catch warns and execution continues to the WebSocket subscribe with nothing substituted (server/services/active-execution-engine.ts:9005-9007) · SINK: contained (terminates at server/services/active-execution-engine.ts:9007: dropped). R4: the paper-open admit signal-eval row is not enqueued, because the import is evaluated while its argument object is built · R6: log (server/services/active-execution-engine.ts:9006)
  note: read server/services/active-execution-engine.ts:8980-9010.

### K19 · R2 item 9 of anchor C10.3#3 server/services/active-execution-engine.ts:6146 (C06)
## C10.3#3 server/services/active-execution-engine.ts:6146
absent input: bids, flatten or outage · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _closePositionBody @ server/services/active-execution-engine.ts:5812
site: `_fillArm = 'walk';`
  - server/services/active-execution-engine.ts:6627 `await storage.closePaperXstockTrade(trade, position, close)` → try server/services/active-execution-engine.ts:6442, no catch (finally only) · LANDS: T → R3 (the finally evicts nothing on an uncommitted guarded close) | forceClosePosition catch: R: returns {success:false,error} (server/services/active-execution-engine.ts:2441-2449) | exit-loop catch: P: logs and goes to the next position (server/services/active-execution-engine.ts:4722-4723) | outage-booking catch: P: connection-class error logs and breaks, any other logs, and the hit stays held (server/services/active-execution-engine.ts:5752-5757) · SINK: decision server/services/active-portfolio-manager.ts:458 (`result.committed` false takes readPaperXstockFlattenOutcome at server/services/active-portfolio-manager.ts:460); exit loop: contained (terminates at server/services/active-execution-engine.ts:4723: dropped); outage booking: durable server/services/active-execution-engine.ts:5760. R4: the close is not recorded here and the AJ19-B close block is never reached · R6: log (server/services/active-execution-engine.ts:2443; server/services/active-execution-engine.ts:4723; server/services/active-execution-engine.ts:5754 or server/services/active-execution-engine.ts:5757)
  note: read server/services/active-execution-engine.ts:6420-6470, 6600-6640, the finally block near 6700-6730, and the three caller catches; server/storage.ts:3595-3700 (closePaperXstockTrade runs a transaction with no swallowing catch seen; grep only for try/catch).

### K20 · R2 item 11 of anchor C2.1#2 server/services/signal-orchestrator.ts:2858 (C01)
## C2.1#2 server/services/signal-orchestrator.ts:2858
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: P when no earlier strategy had added a signal / S when earlier signals were added (partial list returned as if complete): buildObservedSizedSignal logs and rethrows (server/services/signal-orchestrator.ts:623-625), then the evaluateSymbol catch logs and falls through to `return signals` (server/services/signal-orchestrator.ts:3781-3793) · SINK: P arm: contained (terminates at server/services/signal-orchestrator.ts:3793: an empty list, identical to no signals); S arm: decision server/services/signal-orchestrator.ts:2458 (each partial signal is validated, then forwarded). R4: later strategies are not evaluated and the HF9 NetEV filter is skipped · R6: log (server/services/signal-orchestrator.ts:3790; build_error at server/services/signal-orchestrator.ts:624 when an evaluation is attached; upstream_error at server/services/signal-orchestrator.ts:3785 or server/services/signal-orchestrator.ts:3788 when planned evaluations remain)
  note: read server/services/signal-orchestrator.ts:610-630, 2430-2520, 3430-3450, 3781-3794. `enteredDetector` is cleared at server/services/signal-orchestrator.ts:3440 before the build, so line 3782 emits nothing for this evaluation.
