# Hop-table population from OBJ-5: distinct functions named by the settled rows

Rows read: 173 · distinct (file, function): 75 · located by definition grep at the pin (tests excluded).

| file | function | definition line | sites |
|---|---|---|---|
| asset_classes/xstock_spot/active-dispatch.ts | dispatchXstockActiveSignal | 170 | X3.1, X3.2, X3.3, X3.4, X3.5, X3.6, X3.7 |
| asset_classes/xstock_spot/detect-indicators.ts | buildXstockDetectIndicators | 25 | X2.2 |
| asset_classes/xstock_spot/eval-cycle.ts | evaluateXstockPairForVTS | 331 | N22, X1.5, X1.7, X2.11, X2.12, X2.4, X2.5, X2.6, X2.7, X2.8, X2.9 |
| asset_classes/xstock_spot/fill-safety-config.ts | resolveXstockFillSafetyConfig | 74 | X3.2 |
| asset_classes/xstock_spot/scanner.ts | runCycle | 483 | N21, X1.1, X1.2, X1.3, X1.4, X1.5, X1.6, X1.7 |
| core/cache/cost-cache.ts | getOrSetCostMetrics | 184 | C3.17 |
| core/cache/cost-cache.ts | setCostMetrics | 148 | C3.17 |
| core/calculations/expectancy.ts | evaluateTradeExpectancy | 553 | C5.9, C7.2 |
| core/filters/signal_quality_evaluator.ts | applyPlanGates | 341 | C4.3, C4.4 |
| core/filters/signal_quality_evaluator.ts | evaluateSignalQuality | 399 | C4.1, C4.2, N13, N14 |
| core/filters/signal_quality_evaluator.ts | getSQEModuleDefaults | 81 | C4.5 |
| core/filters/signal_quality_evaluator.ts | getSQEThresholdsFromConfig | 198 | C4.5 |
| core/math/cost-model.ts | getCachedCostMetrics | 214 | C3.17, X2.10 |
| core/math/cost-model.ts | getFrictionForAssetClass | 72 | C3.17 |
| core/math/cost-model.ts | resolveFeeRates | 115 | C3.17 |
| core/metrics/calibration-epoch.ts | getCalibrationEpoch | 60 | C8.10 |
| core/metrics/quality_index.ts | calculateExtendedSignalMetrics | 234 | C3.7 |
| core/metrics/quality_index.ts | estimateVolatility | 207 | C3.7 |
| core/rtb/ready_to_buy_service.ts | getRankedSignals | 2430 | C5.6 |
| core/rtb/ready_to_buy_service.ts | passesGeometryFloor | 2292 | C5.6, C5.7 |
| core/rtb/ready_to_buy_service.ts | promoteSignal | 1844 | C6.5 |
| core/rtb/ready_to_buy_service.ts | queueSQESignal | 2738 | C4.10, C4.6, C4.7, C4.9, N15, X4.1, X4.4 |
| core/rtb/ready_to_buy_service.ts | rMultipleCore | 2382 | C5.8, C5.9 |
| core/rtb/ready_to_buy_service.ts | rankRiskFloorPrice | 290 | C5.7 |
| core/rtb/ready_to_buy_service.ts | recordQueueFailure | 588 | C4.8 |
| core/rtb/ready_to_buy_service.ts | refreshAndRank | 945 | C5.1, C5.2, C5.3, C5.4, C5.5 |
| core/rtb/ready_to_buy_service.ts | signalRMultiple | 2351 | C5.8 |
| core/rtb/rtb-price-retirement.ts | decideRetirement | 43 | C5.3 |
| core/rtb/tcl_watchdog.ts | (top level) | — | C5.10 |
| core/rtb/tcl_watchdog.ts | checkSignalThresholdLive | 181 | C5.10 |
| core/rtb/tcl_watchdog.ts | getStatus | 255 | C5.10 |
| core/rtb/tcl_watchdog.ts | start | — | C5.10 |
| core/trading/exit-trigger.ts | selectExitTrigger | 69 | C9.3, X4.10, X4.9 |
| markets/venue-grid-resolver.ts | decideGridAction | 194 | C3.3 |
| markets/venue-grid-resolver.ts | resolveVenueGrid | 222 | C3.3 |
| services/active-execution-engine.ts | _closePositionBody | 5812 | C10.1, C10.10, C10.11, C10.5, C10.6, C10.7, C10.8, C10.9, N18, N20, X4.11 |
| services/active-execution-engine.ts | _evaluateOpenDepthGate | 1172 | C7.9, X4.5 |
| services/active-execution-engine.ts | _outageCycleTransition | 3284 | C9.1 |
| services/active-execution-engine.ts | _outageFallbackPositions | 3266 | C9.1 |
| services/active-execution-engine.ts | _recordPriceSkip | 1450 | C9.2 |
| services/active-execution-engine.ts | _refuseUnresolvedRecord | 3104 | C10.1 |
| services/active-execution-engine.ts | checkExitConditions | 4966 | C9.2, C9.3, C9.4, C9.5, C9.6, C9.7, C9.9 |
| services/active-execution-engine.ts | checkOpenPositions | 3317 | C9.1, C9.2, C9.4, C9.8, N19, X4.7, X4.8 |
| services/active-execution-engine.ts | checkRtbPromotion | 7053 | C6.1, C6.2, C6.3, C6.4 |
| services/active-execution-engine.ts | closePosition | 5808 | X4.11 |
| services/active-execution-engine.ts | executePromotedSignal | 7515 | C6.4, C6.6 |
| services/active-execution-engine.ts | executeSimulatedTrade | 7618 | C6.7, C7.10, C7.2, C7.3, C7.7, C7.8, C7.9, C8.1, C8.2, C8.3, C8.4, C8.5, C8.6, C8.7, C8.8, C8.9, N16, N17, X4.6 |
| services/active-execution-engine.ts | feePercentFor | 1146 | C8.2 |
| services/active-execution-engine.ts | processSignal | 9232 | C7.1, C7.3, C7.4, C7.5, C7.6, C7.8 |
| services/active-filter-pool.ts | addSurvivors | 273 | C1.7, C1.8 |
| services/active-filter-pool.ts | quoteRefusalReason | 258 | C1.7 |
| services/active-position-sizing.ts | sizeActivePositionForSignal | 187 | C3.5 |
| services/atr-record.ts | atrAtOpenStamp | 51 | C8.7 |
| services/daily-loss-budget.ts | computeDailyLossVerdict | 167 | C10.13 |
| services/daily-loss-budget.ts | evaluateDailyLossBudgetOnClose | 303 | C10.13 |
| services/execution/order-placer.ts | closeOrder | 112 | C10.2, C10.3, C10.4, C10.5 |
| services/execution/order-placer.ts | openOrder | 64 | C8.1 |
| services/fx5-scanner.ts | scanMode | 654 | C1.1, C1.2, C1.3, C1.4, C1.5, C1.6, C1.9, N1, N2, N3, N4, N5, N6, N7 |
| services/fx5-scanner.ts | start | — | N8 |
| services/market-context-engine.ts | computeATR | 1744 | C2.15 |
| services/market-context-engine.ts | computeContext | 1243 | C2.7, C2.8, C2.9, X2.1, X2.3 |
| services/rtb-retirement-ask.ts | readRetirementAsk | 39 | X4.2, X4.3 |
| services/signal-orchestrator.ts | buildPatternInputForStrategy | 3377 | C2.14 |
| services/signal-orchestrator.ts | buildSizedSignalForStrategy | 639 | C3.1, C3.10, C3.11, C3.12, C3.13, C3.15, C3.16, C3.2, C3.3, C3.4, C3.5, C3.6, C3.7, C3.8, C3.9, C4.8, N12, X3.7, X3.8, X3.9 |
| services/signal-orchestrator.ts | evaluateMarket | 2299 | C2.1, C2.10, C2.11, C2.12, C2.13, C2.15, C2.16, C2.17, C2.2, C2.3, C2.4, C2.6, N9 |
| services/signal-orchestrator.ts | evaluateSymbol | 2785 | C2.10, C2.15, C2.16, C2.4, C2.5, C2.6, C2.8, N10, N11 |
| services/signal-orchestrator.ts | getFX5DataForSymbol | 1155 | C3.10 |
| services/signal-orchestrator.ts | resolveDbsScoreAtQueue | 387 | X3.9 |
| services/signal-orchestrator.ts | validateStrategySignal | 2458 | C2.17 |
| services/strategy-engine.ts | stampMaxHoldingMs | 66 | C3.14 |
| services/tec-evaluator.ts | evaluateTECExit | 278 | C9.3, C9.4, C9.6, C9.7 |
| services/trade-safety.ts | checkSymbolCooldown | 236 | C10.12 |
| services/trailing-exit-controller.ts | refreshTECConfigForClass | 314 | C9.8 |
| services/trailing-exit-controller.ts | resolveTECConfig | 338 | C9.8 |
| storage.ts | createClosedTrade | 3350 | C8.10 |

## To resolve by hand
- none
