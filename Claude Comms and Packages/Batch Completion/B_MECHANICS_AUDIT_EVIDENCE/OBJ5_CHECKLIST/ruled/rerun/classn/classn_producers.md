# Class N producers: 50 groups, 262 cells (CC-A, 2026-12-24, at the pin 8c8b46bf6)

## N01 · C · catch server/services/fx5-scanner.ts:693 · 6 cell(s)
- R1 R1_PERITEM_P1_FILLED.md:94 · handler catch server/services/fx5-scanner.ts:693 · call server/services/fx5-scanner.ts:692
  CELL: LANDS: P: the catch logs and sets contextFailed=true and puts nothing into earlyContext, which stays null (server/services/fx5-scanner.ts:693-696); the scan goes on · SINK: decision server/services/fx5-scanner.ts:700 (contextFailed reaches the ternary, giving isPassiveLearningMode=false, which then gates server/services/fx5-scanner.ts:706) · R6: log server/services/fx5-scanner.ts:694 + log server/services/fx5-scanner.ts:701 [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N02 · E1 · server/services/signal-orchestrator.ts cascadingScan · 2 cell(s)
- R1 R1_PERITEM_P1_FILLED.md:295 · handler catch server/services/signal-orchestrator.ts:3351 · call server/services/signal-orchestrator.ts:3333
  CELL: LANDS: P: cascadingScan's per-symbol catch logs and omits that symbol/timeframe, the same as the empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165, server/services/multi-timeframe-scanner.ts:144-146); the catch at server/services/signal-orchestrator.ts:3351 is not reached · SINK: decision server/services/signal-orchestrator.ts:3347 (cascadePatterns.length > 0 picks the cascade set or keeps the 1H patterns) · R6: log server/services/multi-timeframe-scanner.ts:164 [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N03 · C · catch server/services/signal-orchestrator.ts:1542 · 16 cell(s)
- R1 R1_PERITEM_P1_FILLED.md:376 · handler catch server/services/signal-orchestrator.ts:1542 · call server/services/signal-orchestrator.ts:1528
  CELL: LANDS: P: the catch classifies, logs, counts and returns null, the same value the cap-reached refusal returns (server/services/signal-orchestrator.ts:1540, server/services/signal-orchestrator.ts:1542-1550) · SINK: decision server/services/signal-orchestrator.ts:3148 (the caller's `if (sizedSignal)` gate, so nothing is pushed; same gate at the other direct sites, server/services/signal-orchestrator.ts:2728 pattern, server/services/signal-orchestrator.ts:3710 hybrid); xStock path: contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:296: return value dropped) · R6: log server/services/signal-orchestrator.ts:1547 + counter server/services/signal-orchestrator.ts:1548 (only when _fClass is set; checkpointed to file at server/core/observability/active-funnel-tracker.ts:353); on the xStock path _dispatched still advances (server/asset_classes/xstock_spot/active-dispatch.ts:297) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N04 · E1 · server/services/active-execution-engine.ts _park · 2 cell(s)
- R1 R1_PERITEM_P1_FILLED.md:442 · handler catch server/services/active-execution-engine.ts:7488 · call server/services/active-execution-engine.ts:7322
  CELL: LANDS: P: _park catches, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', the same value as the claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7299-7302, server/services/active-execution-engine.ts:7309-7311); the loop continues, row stays queued · SINK: decision server/services/active-execution-engine.ts:7323 (the returned value is tested against 'stop' and then 'disposed') · R6: log (server/services/active-execution-engine.ts:7300) + counter (preClaimNotDisposed.threw server/services/active-execution-engine.ts:7301, printed in the pass summary server/services/active-execution-engine.ts:7487) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]
- R1 R1_PERITEM_P1_FILLED.md:445 · handler catch server/services/active-execution-engine.ts:7488 · call server/services/active-execution-engine.ts:7349
  CELL: LANDS: P: _park catches, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', the same value as the claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7299-7302, server/services/active-execution-engine.ts:7309-7311); the loop continues, row stays queued · SINK: decision server/services/active-execution-engine.ts:7350 (the returned value is tested against 'stop' and then 'disposed') · R6: log (server/services/active-execution-engine.ts:7300) + counter (preClaimNotDisposed.threw server/services/active-execution-engine.ts:7301, printed in the pass summary server/services/active-execution-engine.ts:7487) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N05 · E1 · server/services/active-execution-engine.ts resolveFillDepthGateConfig · 12 cell(s)
- R1 R1_PERITEM_P1_FILLED.md:466 · handler boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172 · call server/services/active-execution-engine.ts:1177
  CELL: LANDS: P: the call gets null, the same value the missing-keys arm returns (server/services/execution/depth-gate-config.ts:75-96); the gate returns a `depth_gate_config_missing` refusal (server/services/active-execution-engine.ts:1178), and the null is cached for the null TTL (server/services/execution/depth-gate-config.ts:95) · SINK: decision: `!config` at server/services/active-execution-engine.ts:1178 · R6: log (server/services/execution/depth-gate-config.ts:89-92, on the uncached resolve; server/services/active-execution-engine.ts:8056) + counter (server/services/active-execution-engine.ts:8057, server/services/execution/depth-source.ts:370-375) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]
- R1 R1_PERITEM_P3_FILLED.md:16 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6000
  CELL: LANDS: P: cannot throw (self-caught, returns null, server/services/execution/depth-gate-config.ts:88-96); null leaves penaltyBps undefined (server/services/active-execution-engine.ts:6067), so closeOrder returns rejected no_depth_config (server/services/execution/order-placer.ts:126-130) and the close leaves the position open (counted server/services/active-execution-engine.ts:6101, return server/services/active-execution-engine.ts:6102; with a raw xStock exit quote it returns uncounted at server/services/active-execution-engine.ts:6092); a forced close then returns success:true with the position still open · SINK: decision server/services/execution/order-placer.ts:126 (missing-penalty refusal) · R6: log (server/services/execution/depth-gate-config.ts:89, server/services/execution/order-placer.ts:127, server/services/active-execution-engine.ts:6100; raw-quote path server/services/active-execution-engine.ts:6091) + counter (server/services/active-execution-engine.ts:5596) + row (close-refused alert at the cap, or first refusal on flatten or unseeded contract, server/services/active-execution-engine.ts:5634)
- R2 R2_PERITEM_P6_FILLED.md:13 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6000
  CELL: LANDS: P: the resolver returns null, the same value as its missing-keys arm (server/services/execution/depth-gate-config.ts:75-79), so _closeCfg is null · SINK: decision server/services/execution/order-placer.ts:126 (via the argument at server/services/active-execution-engine.ts:6067; a null config rejects the close), unless an earlier return between server/services/active-execution-engine.ts:6004 and server/services/active-execution-engine.ts:6052 drops it first · R6: log server/services/execution/depth-gate-config.ts:89-92; then log server/services/execution/order-placer.ts:127-129 and the refusal count at server/services/active-execution-engine.ts:6101

## N06 · E1 · server/services/active-execution-engine.ts this._evaluateOpenDepthGate · 14 cell(s)
- R1 R1_PERITEM_P2_FILLED.md:13 · handler boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · call server/services/active-execution-engine.ts:8054
  CELL: LANDS: P: no throw reaches the call. A config-read or xStock depth-query throw returns the same refusal as missing rows / no row, so the open is refused at server/services/active-execution-engine.ts:8055-8059 as DEPTH_GATE. A knob-read or yardstick-query throw on xStock returns, at the call, the same {pass:true} a normal pass gives (unless another arm refuses) and the open goes on (server/services/active-execution-engine.ts:1271-1313, server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65) · SINK: decision server/services/active-execution-engine.ts:8055 (!_gate.pass) · R6: refusal arms: log server/services/execution/depth-gate-config.ts:89-93 or server/services/execution/depth-source.ts:210, and server/services/active-execution-engine.ts:8056 + counter server/services/active-execution-engine.ts:8057, server/services/active-execution-engine.ts:8059 + row server/services/active-execution-engine.ts:7437. Yardstick arm: log server/services/active-execution-engine.ts:1310. Knob arm: nothing (server/asset_classes/xstock_spot/book-state-tracker.ts:683 returns without logging) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N07 · E1 · server/services/active-execution-engine.ts evaluateXstockPriceLiveness · 12 cell(s)
- R1 R1_PERITEM_P2_FILLED.md:25 · handler boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · call server/services/active-execution-engine.ts:8080
  CELL: LANDS: P: (liveness config-read throw) the resolver returns null, giving liveness_config_missing, the same value as missing rows (server/asset_classes/xstock_spot/price-liveness.ts:132-135, server/asset_classes/xstock_spot/price-liveness.ts:228) | R: (stats or other throw) returns {live:false} with a throw-only reason liveness_timeout / liveness_query_error / liveness_error (server/asset_classes/xstock_spot/price-liveness.ts:233-244). Both are refused at server/services/active-execution-engine.ts:8081-8086 as LIVENESS_GATE · SINK: decision server/services/active-execution-engine.ts:8081 (!_live.live) · R6: log server/asset_classes/xstock_spot/price-liveness.ts:133 (config arm) or server/asset_classes/xstock_spot/price-liveness.ts:236 / server/asset_classes/xstock_spot/price-liveness.ts:243, and server/services/active-execution-engine.ts:8082 + counter server/services/active-execution-engine.ts:8083-8084 + row server/services/active-execution-engine.ts:7437 [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N08 · E1 · server/services/active-execution-engine.ts this._outageCycleTransition · 6 cell(s)
- R1 R1_PERITEM_P2_FILLED.md:493 · handler boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317 · call server/services/active-execution-engine.ts:3334
  CELL: LANDS: P: the call does not throw (a failed recovery booking or file write is logged inside) and returns the position list the cycle goes on to check (server/services/active-execution-engine.ts:3334-3335, server/services/active-execution-engine.ts:3314) · SINK: decision server/services/active-execution-engine.ts:3342 (when refusals are held, else the openTrade membership at server/services/active-execution-engine.ts:3375) · R6: log server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757 (booking failures), server/services/active-execution-engine.ts:5689 (file write failure), server/services/active-execution-engine.ts:3301 / server/services/active-execution-engine.ts:3309 (posture on/off)
- R2 R2_PERITEM_P4_FILLED.md:361 · handler boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317 · call server/services/active-execution-engine.ts:3334
  CELL: LANDS: P: a failed recovery booking is logged, the hit stays held and the list comes back with the position still in it, as when the close merely refuses (server/services/active-execution-engine.ts:5747-5757) | P: a failed outage-file write is logged and the same list is returned (server/services/active-execution-engine.ts:5688-5689, server/services/active-execution-engine.ts:3314) · SINK: decision server/services/active-execution-engine.ts:3342 (pending-id test on the returned list, when maker refusals exist on a good read); otherwise the first exit test in the position loop at server/services/active-execution-engine.ts:3435 · R6: booking arm: log server/services/active-execution-engine.ts:5757 (or server/services/active-execution-engine.ts:5754 on a connection-class error); file arm: log server/services/active-execution-engine.ts:5689

## N09 · E1 · server/services/active-execution-engine.ts resolveCloseFillContractConfig · 12 cell(s)
- R1 R1_PERITEM_P3_FILLED.md:19 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6003
  CELL: LANDS: P: cannot throw (self-caught, returns null, server/services/execution/close-fill-contract-config.ts:98-103); null matters only on a walked, not-warm, non-outage taker fill with a witness bid: a non-flatten close is refused close_fill_contract_unavailable and returns (server/services/active-execution-engine.ts:6188-6195), a flatten books as flatten_walk_diverged and is kept out of learning (server/services/active-execution-engine.ts:6181-6186); the crypto witness vouch is also skipped (server/services/active-execution-engine.ts:6163); a warm walk books normally · SINK: decision server/services/active-execution-engine.ts:6180 (walk-above-reference gate not applied; conditional on a not-warm walk) · R6: log (server/services/execution/close-fill-contract-config.ts:99; on refusal server/services/active-execution-engine.ts:6193) + counter (server/services/active-execution-engine.ts:5596) + row (alert on the first refusal when the contract is null, server/services/active-execution-engine.ts:5634)
- R2 R2_PERITEM_P6_FILLED.md:16 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6003
  CELL: LANDS: P: the resolver returns null, the same value as its missing-keys and out-of-range arms (server/services/execution/close-fill-contract-config.ts:81-93), so _closeContract is null · SINK: decision server/services/active-execution-engine.ts:5625 (contract?.coldRefusalCap, reached through the refusal at server/services/active-execution-engine.ts:6050 or server/services/active-execution-engine.ts:6101), else decision server/services/active-execution-engine.ts:6163 / server/services/active-execution-engine.ts:6180 on a not-warm walk; on a warm filled walk contained (terminates at server/services/active-execution-engine.ts:6154: not consumed) · R6: log server/services/execution/close-fill-contract-config.ts:99

## N10 · E1 · server/services/active-execution-engine.ts getDepthSnapshot · 15 cell(s)
- R1 R1_PERITEM_P3_FILLED.md:22 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6036
  CELL: LANDS: P: cannot throw on xStock (self-caught, returns null, server/services/execution/depth-source.ts:209-212; the crypto branch is a synchronous book read); null gives no bids, so a non-flatten close is rejected cold_book (server/services/execution/order-placer.ts:142-146) and counted, position left open (server/services/active-execution-engine.ts:6101-6102); a flatten books at exitPrice worsened by the penalty (server/services/execution/order-placer.ts:136-137) as synthetic_reference, kept out of learning (server/services/active-execution-engine.ts:6152-6153); not called on an outage booking or with a raw exit quote · SINK: decision server/services/execution/order-placer.ts:132 (walk-or-cold-book branch) · R6: log (server/services/execution/depth-source.ts:210, server/services/execution/order-placer.ts:143 or :139, server/services/active-execution-engine.ts:6100) + counter (server/services/active-execution-engine.ts:5596, non-flatten) + row (close-refused alert at the cap, server/services/active-execution-engine.ts:5634; on a flatten that books, the close row with exit_fill_arm synthetic_reference)
- R2 R2_PERITEM_P4_FILLED.md:346 · handler boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172 · call server/services/active-execution-engine.ts:1189
  CELL: LANDS: P: xStock query throw returns null, the same as no row (server/services/execution/depth-source.ts:209-212); the null skips the verdict and tick-age tests and assessWarmth refuses it as no_book (server/services/active-execution-engine.ts:1213-1214) · SINK: decision server/services/active-execution-engine.ts:1192 (first test of the snapshot; the refusal is decided at server/services/active-execution-engine.ts:1214) · R6: log server/services/execution/depth-source.ts:210 + log server/services/active-execution-engine.ts:8056 + counter server/services/active-execution-engine.ts:8057 and server/services/active-execution-engine.ts:8059
- R2 R2_PERITEM_P6_FILLED.md:19 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6036
  CELL: LANDS: P: a snapshot failure returns null, the same value as no row (server/services/execution/depth-source.ts:209-212), so _closeSnap is null · SINK: decision server/services/active-execution-engine.ts:6044 (first comparison reading _closeSnap), then server/services/execution/order-placer.ts:132 (no bids: flatten books the reference price, otherwise the close is rejected) · R6: log server/services/execution/depth-source.ts:210

## N11 · E1 · server/services/active-execution-engine.ts getTickerWitness · 15 cell(s)
- R1 R1_PERITEM_P3_FILLED.md:73 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6120
  CELL: LANDS: P: cannot throw (self-caught, returns null, server/services/execution/depth-source.ts:273-276), same as no snapshot row; the close proceeds: on a walked not-warm taker fill the arm becomes walk_no_reference with no grading (server/services/active-execution-engine.ts:6178-6179), otherwise only the witness columns are stamped NULL · SINK: decision server/services/active-execution-engine.ts:6173 (_refBid null, not-warm walk only); otherwise durable close write with NULL witness columns (server/services/active-execution-engine.ts:6581) · R6: log (server/services/execution/depth-source.ts:275) + row (closed-trade row with NULL exit ticker columns, server/services/active-execution-engine.ts:6581, written at server/services/active-execution-engine.ts:6627 or server/services/active-execution-engine.ts:6638)
- R2 R2_PERITEM_P6_FILLED.md:34 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6120
  CELL: LANDS: P: a witness failure returns null, the same value as no snapshot row (server/services/execution/depth-source.ts:273-276), so _witness is null · SINK: decision server/services/active-execution-engine.ts:6163 on a not-warm non-outage taker walk (then _refBid at server/services/active-execution-engine.ts:6173); on every other leg durable server/services/active-execution-engine.ts:6638 or server/services/active-execution-engine.ts:6627 (NULL witness columns built at server/services/active-execution-engine.ts:6581), unless an earlier refusal return drops it · R6: log server/services/execution/depth-source.ts:275; row (exit ticker columns NULL)

## N12 · E1 · server/services/active-execution-engine.ts this._countCloseRefusal · 17 cell(s)
- R1 R1_PERITEM_P3_FILLED.md:76 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6188
  CELL: LANDS: P: cannot throw (an addAlert failure is caught, server/services/active-execution-engine.ts:5659-5661) and the boolean it returns is unchanged by that failure; false (under the cap, or contract null) returns with the position open (server/services/active-execution-engine.ts:6192-6195), true stamps walk_yield and the close proceeds (server/services/active-execution-engine.ts:6197) · SINK: decision server/services/active-execution-engine.ts:6192 (_yield) · R6: log (server/services/active-execution-engine.ts:5660 on alert failure; server/services/active-execution-engine.ts:6193 on refusal; server/services/active-execution-engine.ts:5665 on yield) + counter (server/services/active-execution-engine.ts:5596); no alert row for the failed write
- R2 R2_PERITEM_P6_FILLED.md:37 · handler boundary _closePositionBody @ server/services/active-execution-engine.ts:5812 · call server/services/active-execution-engine.ts:6188
  CELL: LANDS: P: _countCloseRefusal returns its usual boolean after an addAlert failure (server/services/active-execution-engine.ts:5659-5661), so _yield is what a normal call gives · SINK: decision server/services/active-execution-engine.ts:6192 (!_yield decides hold or walk_yield) · R6: log server/services/active-execution-engine.ts:5660; counter server/services/active-execution-engine.ts:5596; then log server/services/active-execution-engine.ts:6193 (refused) or log server/services/active-execution-engine.ts:5664 (yield)

## N13 · E1 · server/asset_classes/xstock_spot/scanner.ts loadXstockFilterConfigs · 1 cell(s)
- R1 R1_PERITEM_P4_FILLED.md:106 · handler catch server/asset_classes/xstock_spot/scanner.ts:1156 · call server/asset_classes/xstock_spot/scanner.ts:761
  CELL: LANDS: P: a failed row read is swallowed to null or left out of the family map; each filter presence-tests it and re-reads per pair (server/asset_classes/xstock_spot/global-filter.ts:90-101, server/asset_classes/xstock_spot/imf-evaluator.ts:127-140; loader server/asset_classes/xstock_spot/eval-cycle.ts:148-156) · SINK: decision server/asset_classes/xstock_spot/global-filter.ts:91 (per-pair presence test on the preloaded row; a failing re-read there gives config_lookup_failed) · R6: nothing from the loader's catch (server/asset_classes/xstock_spot/eval-cycle.ts:148-156)

## N14 · E1 · server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF · 6 cell(s)
- R1 R1_PERITEM_P4_FILLED.md:160 · handler catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · call server/asset_classes/xstock_spot/eval-cycle.ts:437
  CELL: LANDS: P: the returned result simply omits that family, the same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:136-140); no throw reaches the call · SINK: decision server/asset_classes/xstock_spot/eval-cycle.ts:483 (passedFamilies without the family feeds lane composition at server/asset_classes/xstock_spot/eval-cycle.ts:475 and the lanes.length gate) · R6: nothing (the catch at server/asset_classes/xstock_spot/imf-evaluator.ts:136-138 neither logs nor counts; only the family's evaluated counter at server/asset_classes/xstock_spot/imf-evaluator.ts:141 is not incremented) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]

## N15 · E1 · server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig · 4 cell(s)
- R1 R1_PERITEM_P4_FILLED.md:223 · handler catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · call server/asset_classes/xstock_spot/active-dispatch.ts:201
  CELL: LANDS: P: the returned null is what a missing-keys read also returns; the dispatch is counted as a config-closed skip and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:202-204) · SINK: decision server/asset_classes/xstock_spot/active-dispatch.ts:202 (!safety) · R6: log server/asset_classes/xstock_spot/fill-safety-config.ts:102 + counter server/asset_classes/xstock_spot/active-dispatch.ts:203 (read at server/routes.ts:13349) [re-pass, Langston 1585465971458576556; letters checked against the confirmed rows by CC-A]
- R2 R2_PERITEM_P7_FILLED.md:517 · handler catch server/asset_classes/xstock_spot/active-dispatch.ts:298 · call server/asset_classes/xstock_spot/active-dispatch.ts:201
  CELL: LANDS: P: the resolver returns null (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106), the same value as its missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:87-91); the dispatch is skipped (server/asset_classes/xstock_spot/active-dispatch.ts:202-204) · SINK: decision server/asset_classes/xstock_spot/active-dispatch.ts:202 (the null is also cached 5 s, server/asset_classes/xstock_spot/fill-safety-config.ts:105) · R6: log server/asset_classes/xstock_spot/fill-safety-config.ts:102 + counter server/asset_classes/xstock_spot/active-dispatch.ts:203

## N16 · H · catch server/asset_classes/xstock_spot/fill-safety-config.ts:101 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:139 · handler catch server/asset_classes/xstock_spot/fill-safety-config.ts:101 · call (row)
  CELL: SINK: dispatch path: decision server/asset_classes/xstock_spot/active-dispatch.ts:202 · archiver path: decision server/services/passive-archive/equity-spot-archiver.ts:644

## N17 · H · catch server/asset_classes/xstock_spot/scanner.ts:716 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:157 · handler catch server/asset_classes/xstock_spot/scanner.ts:716 · call (row)
  CELL: SINK: decision server/asset_classes/xstock_spot/scanner.ts:729 (friction samples recorded with -1 depth)

## N18 · H · catch server/asset_classes/xstock_spot/scanner.ts:776 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:164 · handler catch server/asset_classes/xstock_spot/scanner.ts:776 · call (row)
  CELL: SINK: decision server/asset_classes/xstock_spot/scanner.ts:849 (ohlc.length < minOhlcHistoryBars in the DBS pre-loop)

## N19 · H · catch server/core/rtb/ready_to_buy_service.ts:1241 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:173 · handler catch server/core/rtb/ready_to_buy_service.ts:1241 · call (row)
  CELL: SINK: decision server/core/rtb/ready_to_buy_service.ts:1291 (SQE evaluate; chosenNetEv falls back to the stored or re-decided value at server/core/rtb/ready_to_buy_service.ts:1279-1280)
- R2 R2_HANDLERS_FILLED.md:167 · handler catch server/core/rtb/ready_to_buy_service.ts:1241 · call (row)
  CELL: SINK: decision server/core/rtb/ready_to_buy_service.ts:1279 (chosenNetEv into the SQE input)

## N20 · H · catch server/services/active-execution-engine.ts:4166 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:207 · handler catch server/services/active-execution-engine.ts:4166 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:2617 (pending maker: shouldPersistPaperMakerRefusal) then durable write server/services/active-execution-engine.ts:2626 [cite corrected from :2628, the rejection handler's warn line; CC-A at the pin 2026-12-24]; otherwise decision server/services/active-execution-engine.ts:1510 (skip streak against threshold)
- R2 R2_HANDLERS_FILLED.md:258 · handler catch server/services/active-execution-engine.ts:4166 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:2617 (shouldPersistPaperMakerRefusal, only for a live attempt on a pending maker, server/services/active-execution-engine.ts:2595-2601) then durable server/services/active-execution-engine.ts:2626 (recordPaperMakerRefusal); otherwise decision server/services/active-execution-engine.ts:1510 (skip streak against threshold) [aligned to the confirmed R1 row and Langston 1585508935899553924 (first sink :2617, conditional); CC-A at the pin]

## N21 · H · catch server/services/active-execution-engine.ts:7488 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:300 · handler catch server/services/active-execution-engine.ts:7488 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7492 (admittingRun === this.paperEntryRun)
- R2 R2_HANDLERS_FILLED.md:356 · handler catch server/services/active-execution-engine.ts:7488 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7493 (promotionInProgress release)

## N22 · H · catch server/services/active-execution-engine.ts:7755 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:309 · handler catch server/services/active-execution-engine.ts:7755 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7422

## N23 · H · catch server/services/active-execution-engine.ts:8454 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:325 · handler catch server/services/active-execution-engine.ts:8454 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7422

## N24 · H · catch server/services/active-execution-engine.ts:8475 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:332 · handler catch server/services/active-execution-engine.ts:8475 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7422

## N25 · H · catch server/services/active-execution-engine.ts:8559 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:339 · handler catch server/services/active-execution-engine.ts:8559 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7422

## N26 · H · catch server/services/active-execution-engine.ts:9365 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:371 · handler catch server/services/active-execution-engine.ts:9365 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:9393 (AMR execution-entry gate); the posture value itself first reaches the stop/target multipliers at server/services/active-execution-engine.ts:9425 and then decision server/services/active-execution-engine.ts:7700
- R2 R2_HANDLERS_FILLED.md:462 · handler catch server/services/active-execution-engine.ts:9365 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:9431 (mode overlay multiplier on the stop)

## N27 · H · catch server/services/active-execution-engine.ts:9381 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:380 · handler catch server/services/active-execution-engine.ts:9381 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:9391
- R2 R2_HANDLERS_FILLED.md:469 · handler catch server/services/active-execution-engine.ts:9381 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:9391 (evaluateAmrGates)

## N28 · H · catch server/services/fx5-scanner.ts:693 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:414 · handler catch server/services/fx5-scanner.ts:693 · call (row)
  CELL: SINK: decision server/services/fx5-scanner.ts:706 (if isPassiveLearningMode)

## N29 · H · catch server/services/fx5-scanner.ts:917 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:423 · handler catch server/services/fx5-scanner.ts:917 · call (row)
  CELL: SINK: decision server/services/fx5-scanner.ts:1043
- R2 R2_HANDLERS_FILLED.md:518 · handler catch server/services/fx5-scanner.ts:917 · call (row)
  CELL: SINK: decision server/services/fx5-scanner.ts:1043 (ohlcDataMap lookup finds nothing)

## N30 · H · catch server/services/fx5-scanner.ts:956 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:430 · handler catch server/services/fx5-scanner.ts:956 · call (row)
  CELL: SINK: decision server/services/fx5-scanner.ts:1190
- R2 R2_HANDLERS_FILLED.md:525 · handler catch server/services/fx5-scanner.ts:956 · call (row)
  CELL: SINK: decision server/services/fx5-scanner.ts:1190 (OHLC lookup finds nothing)

## N31 · H · catch server/services/signal-orchestrator.ts:1138 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:437 · handler catch server/services/signal-orchestrator.ts:1138 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:1366 (SQE input)
- R2 R2_HANDLERS_FILLED.md:539 · handler catch server/services/signal-orchestrator.ts:1138 · call (row)
  CELL: SINK: decision server/core/filters/signal_quality_evaluator.ts:609

## N32 · H · catch server/services/signal-orchestrator.ts:1424 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:444 · handler catch server/services/signal-orchestrator.ts:1424 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:1429
- R2 R2_HANDLERS_FILLED.md:546 · handler catch server/services/signal-orchestrator.ts:1424 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:1429 (pass-or-exploratory test)

## N33 · H · catch server/services/signal-orchestrator.ts:2222 · 1 cell(s)
- R1 R1_HANDLERS_FILLED.md:479 · handler catch server/services/signal-orchestrator.ts:2222 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:2296 (sized signal returned)

## N34 · H · catch server/services/signal-orchestrator.ts:3351 · 2 cell(s)
- R1 R1_HANDLERS_FILLED.md:522 · handler catch server/services/signal-orchestrator.ts:3351 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:3380 (patternSignals filtered by expected pattern)
- R2 R2_HANDLERS_FILLED.md:609 · handler catch server/services/signal-orchestrator.ts:3351 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:3381 (pattern signals filtered into strategy input)

## N35 · C · catch server/services/signal-orchestrator.ts:2525 · 7 cell(s)
- R2 R2_PERITEM_P1_FILLED.md:235 · handler catch server/services/signal-orchestrator.ts:2525 · call server/services/signal-orchestrator.ts:2445
  CELL: LANDS: P: [CC-A, ruling 1585487865020809227 Q3: S and P by arm; the first reaching invocation of buildSizedSignalForStrategy is server/services/signal-orchestrator.ts:3147, before the first push at server/services/signal-orchestrator.ts:3148] a throw before any push returns the empty list, the same as the normal empty arm server/services/signal-orchestrator.ts:2812 (server/services/signal-orchestrator.ts:3781-3793); S: a throw after pushes returns the partial list, not passed through the NetEV pre-filter, used as the symbol's complete set (server/services/signal-orchestrator.ts:3793) · SINK: P arm: contained (terminates at server/services/signal-orchestrator.ts:2457: zero iterations); S arm: server/services/signal-orchestrator.ts:2458-2459 decision · R6: log server/services/signal-orchestrator.ts:3790

## N36 · C · catch server/services/signal-orchestrator.ts:3351 · 7 cell(s)
- R2 R2_PERITEM_P2_FILLED.md:442 · handler catch server/services/signal-orchestrator.ts:3351 · call server/services/signal-orchestrator.ts:3333
  CELL: LANDS: P: the per-symbol fetch catch omits the symbol from that timeframe's returned array, the same as an empty-OHLC continue (server/services/multi-timeframe-scanner.ts:163-165, server/services/multi-timeframe-scanner.ts:144-146) · SINK: decision server/services/signal-orchestrator.ts:3347 (cascadePatterns.length test on the patterns from the returned arrays) · R6: log (server/services/multi-timeframe-scanner.ts:164, server/services/multi-timeframe-scanner.ts:168)

## N37 · C · catch server/services/active-execution-engine.ts:7488 · 9 cell(s)
- R2 R2_PERITEM_P3_FILLED.md:106 · handler catch server/services/active-execution-engine.ts:7488 · call server/services/active-execution-engine.ts:7322
  CELL: LANDS: P: _park returns 'not_disposed', the same value as the claimed_elsewhere/missing arm; the loop moves to the next candidate (server/services/active-execution-engine.ts:7299-7302, server/services/active-execution-engine.ts:7309-7311) · SINK: decision server/services/active-execution-engine.ts:7323 (_o === 'stop' test) · R6: log (server/services/active-execution-engine.ts:7300) + counter (server/services/active-execution-engine.ts:7301, reported in the summary server/services/active-execution-engine.ts:7137-7139)
- R2 R2_PERITEM_P3_FILLED.md:109 · handler catch server/services/active-execution-engine.ts:7488 · call server/services/active-execution-engine.ts:7349
  CELL: LANDS: P: _park returns 'not_disposed', the same value as the claimed_elsewhere/missing arm; the loop moves to the next candidate (server/services/active-execution-engine.ts:7299-7302, server/services/active-execution-engine.ts:7309-7311) · SINK: decision server/services/active-execution-engine.ts:7350 (_o === 'stop' test) · R6: log (server/services/active-execution-engine.ts:7300) + counter (server/services/active-execution-engine.ts:7301, reported in the summary server/services/active-execution-engine.ts:7137-7139)
- R2 R2_PERITEM_P3_FILLED.md:112 · handler catch server/services/active-execution-engine.ts:7488 · call server/services/active-execution-engine.ts:7399
  CELL: LANDS: P: the throw leaves the loop to the outer catch, which logs; the finally releases the latch and may rerun (server/services/active-execution-engine.ts:7488-7499) · SINK: decision server/services/active-execution-engine.ts:7492 (admittingRun test before the latch release) · R6: log (server/services/active-execution-engine.ts:7489)

## N38 · C · boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · 5 cell(s)
- R2 R2_PERITEM_P3_FILLED.md:190 · handler boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · call server/services/active-execution-engine.ts:8054
  CELL: LANDS: P: every contained throw returns what a normal outcome returns: config read -> {pass:false, depth_gate_config_missing} as for missing rows; depth query -> null as for no row; book-state knob and yardstick -> {pass:true} as a passing book (server/services/active-execution-engine.ts:1177-1178, server/services/active-execution-engine.ts:1296-1316) · SINK: decision server/services/active-execution-engine.ts:8055 (!_gate.pass) · R6: log + counter on a refusal (server/services/active-execution-engine.ts:8056-8059); on the pass arms only the yardstick NOT JUDGED log (server/services/active-execution-engine.ts:1310), book-state knob arm nothing at the call
- R2 R2_PERITEM_P3_FILLED.md:193 · handler boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618 · call server/services/active-execution-engine.ts:8080
  CELL: LANDS: P: a config-resolver throw returns {live:false, liveness_config_missing}, the same as missing rows (server/asset_classes/xstock_spot/price-liveness.ts:228) | R: a stats-read or other throw returns {live:false} with a throw-only reason (liveness_timeout / liveness_query_error / liveness_error) and the open is refused (server/asset_classes/xstock_spot/price-liveness.ts:233-244) · SINK: decision server/services/active-execution-engine.ts:8081 (!_live.live) · R6: log (server/asset_classes/xstock_spot/price-liveness.ts:236, 243; server/services/active-execution-engine.ts:8082) + counter (server/services/active-execution-engine.ts:8083-8084) + row (server/services/active-execution-engine.ts:7437)

## N39 · C · catch server/services/active-execution-engine.ts:9161 · 19 cell(s)
- R2 R2_PERITEM_P4_FILLED.md:16 · handler catch server/services/active-execution-engine.ts:9161 · call server/services/active-execution-engine.ts:9136
  CELL: LANDS: P: rethrown to the outer catch with _openedTradeId set (server/services/active-execution-engine.ts:9092), which logs and returns {opened:true, tradeId, audit, postOpenError} (server/services/active-execution-engine.ts:9162-9165); the audit keeps portfolioValue null. Not reachable from getMoneyHeld as written, which wraps every failure as MoneyHeldUnavailable (server/services/guardrail-settings.ts:222-224) · SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome returns OPENED), then durable server/services/active-execution-engine.ts:7437 · R6: log server/services/active-execution-engine.ts:9164 + row server/services/active-execution-engine.ts:7437 (error_text from postOpenError, server/services/active-execution-engine.ts:635)

## N40 · C · catch server/services/active-execution-engine.ts:9135 · 19 cell(s)
- R2 R2_PERITEM_P4_FILLED.md:247 · handler catch server/services/active-execution-engine.ts:9135 · call server/services/active-execution-engine.ts:9134
  CELL: LANDS: P: MoneyHeldUnavailable is caught at once, warns, leaves portfolioValue null and the open continues (server/services/active-execution-engine.ts:9135-9138); getMoneyHeld can throw nothing else, so the rethrow arm is not reachable from this call · SINK: decision server/services/active-execution-engine.ts:7422 (first decision on the returned outcome; it does not read the value), then durable server/services/active-execution-engine.ts:7437 (attempt row carries the null portfolio value) · R6: log server/services/active-execution-engine.ts:9137

## N41 · C · catch server/services/active-execution-engine.ts:4722 · 6 cell(s)
- R2 R2_PERITEM_P5_FILLED.md:37 · handler catch server/services/active-execution-engine.ts:4722 · call server/services/active-execution-engine.ts:4011
  CELL: LANDS: P: throw arm (keyOf refusal, server/services/live-pricing-adapter.ts:1445) lands in the per-position catch, which logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723) | P: contained arm (fetchPrice rejection caught at server/services/live-pricing-adapter.ts:1516-1517) returns null, or the stale entry honestly tagged last_known_good (server/services/live-pricing-adapter.ts:1526-1542), which fails the venue test at server/services/active-execution-engine.ts:4044 and goes to the direct REST leg like no price · SINK: throw arm: contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · contained arm: decision server/services/active-execution-engine.ts:4044 (_venueMarkOk) · R6: throw arm: log server/services/active-execution-engine.ts:4723 · contained arm: log server/services/live-pricing-adapter.ts:1517, plus log server/services/active-execution-engine.ts:4087 on the last_known_good value

## N42 · C · catch server/services/active-execution-engine.ts:4166 · 6 cell(s)
- R2 R2_PERITEM_P5_FILLED.md:352 · handler catch server/services/active-execution-engine.ts:4166 · call server/services/active-execution-engine.ts:4103
  CELL: LANDS: P: throw arm (TypeError from parsing, server/services/market-data/engine-rest-fallback.ts:67-69) is caught at server/services/active-execution-engine.ts:4166, classified rest_failed, counted, the skip recorded and the position passed over (server/services/active-execution-engine.ts:4166-4175) | R: contained arm (getTicker rejection) returns kind skip with its reason; the engine counts, records the skip and continues (server/services/active-execution-engine.ts:4107-4120) · SINK: throw arm: pending maker position, decision server/services/active-execution-engine.ts:2617 (persist test) then durable server/services/active-execution-engine.ts:2626; otherwise decision server/services/active-execution-engine.ts:1510 (skip streak against threshold) · contained arm: pending maker position, decision server/services/active-execution-engine.ts:2617 then durable server/services/active-execution-engine.ts:2626; otherwise decision server/services/active-execution-engine.ts:1510 · R6: throw arm: log server/services/active-execution-engine.ts:4171 + counter server/services/active-execution-engine.ts:4172 · contained arm: log server/services/active-execution-engine.ts:4115 + counter server/services/active-execution-engine.ts:4117 (and server/services/active-execution-engine.ts:4114 when rate limited)

## N43 · C · catch server/services/active-execution-engine.ts:6074 · 7 cell(s)
- R2 R2_PERITEM_P7_FILLED.md:7 · handler catch server/services/active-execution-engine.ts:6074 · call server/services/active-execution-engine.ts:6063
  CELL: LANDS: P: on FeeUnpricedError (the only throw feePercentFor raises, server/services/active-execution-engine.ts:1154-1162) it logs, counts the close refusal and returns void (server/services/active-execution-engine.ts:6074-6078) | T: any other error is rethrown (server/services/active-execution-engine.ts:6075; no other thrower found in closeOrder) → R3 | R: force-close returns {success:false, error} (server/services/active-execution-engine.ts:2441-2449) | P: exit-monitor per-position catch logs and goes on (server/services/active-execution-engine.ts:4722-4723) | P: outage-booking catch logs, the hit stays held (server/services/active-execution-engine.ts:5752-5758); the maker-leg caller server/services/active-execution-engine.ts:4583 never reaches this call · SINK: P arm: decision server/services/active-execution-engine.ts:5601 (flatten or first streak), then durable server/services/active-execution-engine.ts:5604 (alert) · T arm: force-close: committed, contained (terminates at server/services/active-execution-engine.ts:2443: dropped; the false success goes on R4); not committed, decision server/services/active-portfolio-manager.ts:458 (guarded, result.committed) or server/services/active-portfolio-manager.ts:462 (not guarded, !result.success) · outage booking: decision server/services/active-execution-engine.ts:5753 (isDbConnectionClassError: break, or log and take the next hit), then durable server/services/active-execution-engine.ts:5760 (outage copy written at server/servi

## N44 · C · catch server/services/daily-loss-budget.ts:331 · 1 cell(s)
- R2 R2_PERITEM_P7_FILLED.md:430 · handler catch server/services/daily-loss-budget.ts:331 · call server/services/daily-loss-budget.ts:330
  CELL: LANDS: P: the catch rolls the kill latch back, counts, fires a critical alert and returns void (server/services/daily-loss-budget.ts:331-347) · SINK: durable server/services/daily-loss-budget.ts:341 (alert written at server/services/daily-loss-budget.ts:261), then decision server/services/daily-loss-budget.ts:306 (latch read on the next close) · R6: counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235 + row server/services/daily-loss-budget.ts:341

## N45 · H · catch server/core/rtb/ready_to_buy_service.ts:894 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:216 · handler catch server/core/rtb/ready_to_buy_service.ts:894 · call (row)
  CELL: SINK: decision server/core/rtb/ready_to_buy_service.ts:1118 (policyRejection test)

## N46 · H · catch server/services/active-execution-engine.ts:7423 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:342 · handler catch server/services/active-execution-engine.ts:7423 · call (row)
  CELL: SINK: decision server/core/rtb/ready_to_buy_service.ts:1999 (finalizePromotion verdict test)

## N47 · H · catch server/services/active-execution-engine.ts:9161 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:455 · handler catch server/services/active-execution-engine.ts:9161 · call (row)
  CELL: SINK: decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome)

## N48 · H · catch server/services/daily-loss-budget.ts:331 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:490 · handler catch server/services/daily-loss-budget.ts:331 · call (row)
  CELL: SINK: decision server/services/daily-loss-budget.ts:306 (killInProgress pre-guard read on the next close)

## N49 · H · catch server/services/signal-orchestrator.ts:2020 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:560 · handler catch server/services/signal-orchestrator.ts:2020 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:2134 (floor clamp of the modulated confidence chain)

## N50 · H · catch server/services/signal-orchestrator.ts:2088 · 1 cell(s)
- R2 R2_HANDLERS_FILLED.md:567 · handler catch server/services/signal-orchestrator.ts:2088 · call (row)
  CELL: SINK: decision server/services/signal-orchestrator.ts:2134 (floor clamp of the modulated confidence chain)
