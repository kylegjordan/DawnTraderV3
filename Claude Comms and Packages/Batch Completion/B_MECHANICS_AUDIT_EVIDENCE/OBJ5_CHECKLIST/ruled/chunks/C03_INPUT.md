# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C03 · RULED rows 10 · anchors 22 · blank slots 928
Rows (id · absent input · asset class):
- C3.15 · ATR · shared
- C3.17 · crypto spread / slippage / fee · shared
- C4.1 · chosenNetEv · shared
- C4.2 · finalScore / regimeWeight · shared
- C4.3 · plan entry / target · shared
- C4.5 · score thresholds · shared
- C4.8 · any throw above · shared
- C5.3 · live ask · shared
- C5.4 · regime inputs · shared
- C5.6 · entry / stop · shared

## C3.15#1 server/services/signal-orchestrator.ts:1641
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `const _b2Atr = marketContext?.atr ?? sizingContext.atr;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:607 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:618 .then · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3166 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3185 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3225 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3251 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3299 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3468 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3487 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3571 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3629 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of _b2Atr (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:1645 `const _b2 = normalizeAndGateTarget({ entryPrice: rawSignal.entryPrice, stopPrice: rawSignal.stopPrice, targetP` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1653 `recordNormalizerAtr(strategyId, sizingContext.assetClass, _b2Atr ?? NaN);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:1665 return `return null;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.17#1 server/core/cache/cost-cache.ts:175
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function setCostMetrics @ server/core/cache/cost-cache.ts:148
site: `const clamped: CostMetrics = { // The clamp bounds MEASURED quantities only (a bad tick can blow out a // spre`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/tests/integration/cost_cache.test.ts:72 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:85 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:111 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:127 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:142 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:156 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:168 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:185 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:203 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:253 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:264 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_telemetry.test.ts:47 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:52 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:103 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:119 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/core/cache/cost-cache.ts:194 value used · none to function boundary · LANDS: ___
  - server/services/market-scanner.ts:8 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/market-scanner.ts:797 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/services/fx5-scanner.ts:56 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/fx5-scanner.ts:1038 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:68 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:500 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:501 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:506 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:511 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:514 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of clamped, Math (reader: arm changed, first sink)
  - server/core/cache/cost-cache.ts:178 `cache.set(key, { v: clamped, t: Date.now(), assetClass, symbol });` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/cache/cost-cache.ts:179 `return clamped;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/cache/cost-cache.ts:179 return `return clamped;` · ARM: ___ · R6: ___
  - server/core/cache/cost-cache.ts:180 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.17#2 server/core/math/cost-model.ts:81
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getFrictionForAssetClass @ server/core/math/cost-model.ts:72
site: `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/math/cost-model.ts:90 `throw new Error( `[B79.0n.MCE][cost-model] assetClass='${assetClass}' has no friction model wired. ` + `Onboar` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/math/cost-model.ts:100 `throw new Error(`[B79.0n.MCE][cost-model] unreachable assetClass=${String(_exhaustive)}`);` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/cost-environment-writer.ts:233 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/routes.ts:8447 reference, not a call (passed or stored) · try server/routes.ts:8441, catch server/routes.ts:8489 · LANDS: ___
  - server/routes.ts:8501 reference, not a call (passed or stored) · try server/routes.ts:8497, catch server/routes.ts:8526 · LANDS: ___
  - server/routes.ts:13150 reference, not a call (passed or stored) · try server/routes.ts:13146, catch server/routes.ts:13226 · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:53 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:83 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/core/math/cost-model.ts:132 value used · none to function boundary · LANDS: ___
  - server/core/math/cost-model.ts:234 value used · none to function boundary · LANDS: ___
  - server/core/math/cost-model.ts:283 value used · none to function boundary · LANDS: ___
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/telemetry-aggregator.ts:1034 value used · none to function boundary · LANDS: ___
  - server/services/market-indicators.ts:42 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/market-indicators.ts:315 value used · try server/services/market-indicators.ts:285, catch server/services/market-indicators.ts:380 · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:20 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:543 value used · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:754 value used · none to function boundary · LANDS: ___
  - server/services/fill-econ-inputs.ts:9 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/fill-econ-inputs.ts:31 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:85 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:2204 value used · none to function boundary · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:850 value used · try server/core/rtb/ready_to_buy_service.ts:848, catch server/core/rtb/ready_to_buy_service.ts:894 · LANDS: ___
  - server/services/signal-orchestrator.ts:203 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:1210 value used · none to function boundary · LANDS: ___
  - server/services/active-engine-service.ts:25 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-engine-service.ts:499 value used · try server/services/active-engine-service.ts:499, catch server/services/active-engine-service.ts:500 · LANDS: ___
  - server/services/active-execution-engine.ts:698 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/active-execution-engine.ts:1159 value used · try server/services/active-execution-engine.ts:1158, catch server/services/active-execution-engine.ts:1160 · LANDS: ___
  - server/services/active-execution-engine.ts:5986 value used · try server/services/active-execution-engine.ts:5985, catch server/services/active-execution-engine.ts:5987 · LANDS: ___
  - server/services/active-execution-engine.ts:8259 value used · none to function boundary · LANDS: ___
  - server/services/active-execution-engine.ts:8645 value used · try server/services/active-execution-engine.ts:8578, catch server/services/active-execution-engine.ts:9161 · LANDS: ___
  - server/services/slippage-fee-model.ts:14 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/slippage-fee-model.ts:182 value used · none to function boundary · LANDS: ___
  - server/services/pre-execution-validator.ts:10 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/pre-execution-validator.ts:194 value used · try server/services/pre-execution-validator.ts:91, catch server/services/pre-execution-validator.ts:289 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:95 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:856 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/services/data-archive/refusal-outcome-resolver.ts:44 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/data-archive/refusal-outcome-resolver.ts:788 value used · try server/services/data-archive/refusal-outcome-resolver.ts:787, catch server/services/data-archive/refusal-outcome-resolver.ts:790 · LANDS: ___
  - server/routes.ts:81 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/routes.ts:11838 value used · none to function boundary · LANDS: ___
  - server/api/diagnostics/tec-costs.ts:27 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/api/diagnostics/tec-costs.ts:45 value used · none to function boundary · LANDS: ___
  - server/api/diagnostics/tec-costs.ts:93 value used · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-fee-contract-signed-fees.test.ts:16 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-xstock-fee-contract-signed-fees.test.ts:33 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-fee-contract-signed-fees.test.ts:36 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-xstock-fee-contract-signed-fees.test.ts:83 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:25 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:45 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:52 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:61 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:62 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:69 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:70 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:73 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:77 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:90 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:95 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:30 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:34 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:38 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:45 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:46 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:52 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-costmodel-perp-failhard.test.ts:53 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:34 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:67 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/math/cost-model.ts:81 return `return { ...CRYPTO_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:83 return `return { ...XSTOCK_SPOT_FRICTION, ...resolveFeeRates(assetClass) };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:90 throw `throw new Error( `[B79.0n.MCE][cost-model] assetClass='${assetClass}' has no friction model wired. ` + `Onboar` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:100 throw `throw new Error(`[B79.0n.MCE][cost-model] unreachable assetClass=${String(_exhaustive)}`);` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:103 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.17#3 server/core/math/cost-model.ts:115
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function resolveFeeRates @ server/core/math/cost-model.ts:115
site: `function resolveFeeRates(assetClass: AssetClass): { feeRateTaker: number; feeRateMaker: number } { const key =`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/math/cost-model.ts:81 value used · none to function boundary · LANDS: ___
  - server/core/math/cost-model.ts:83 value used · none to function boundary · LANDS: ___
**R4a forward reads** of key (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/math/cost-model.ts:117 return `return { feeRateTaker: getCachedNumberRequired('fee_model', 'spot_taker_fee', key), feeRateMaker: getCachedNum` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:121 fallthrough to function end `` · ARM: ___ · R6: ___

## C3.17#4 server/core/math/cost-model.ts:214
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getCachedCostMetrics @ server/core/math/cost-model.ts:214
site: `export function getCachedCostMetrics(symbol: string, assetClass: AssetClass): CostComponents { // B79.0n.MCE: `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/math/cost-model.ts:210 value used · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:217 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/cost_cache.test.ts:226 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/net_expectancy.test.ts:157 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/integration/net_expectancy.test.ts:173 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:53 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:69 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b7-2a-fee-consolidation.test.ts:104 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/core/calculations/expectancy.ts:37 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/calculations/expectancy.ts:584 value used · none to function boundary · LANDS: ___
  - server/services/telemetry-aggregator.ts:39 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/telemetry-aggregator.ts:1023 value used · none to function boundary · LANDS: ___
  - server/services/fill-econ-inputs.ts:9 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/fill-econ-inputs.ts:42 value used · none to function boundary · LANDS: ___
  - server/services/vts-service.ts:30 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/trailing-exit-controller.ts:27 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/trailing-exit-controller.ts:1124 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:85 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/vts-runner.ts:2168 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5291 value used · try server/services/vts-runner.ts:5287, catch server/services/vts-runner.ts:5293 · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:77 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:801 reference, not a call (passed or stored) · none to function boundary · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:815 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:203 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/signal-orchestrator.ts:1209 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:2237 value used · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3740 value used · none to function boundary · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:95 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:819 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:365, catch server/asset_classes/xstock_spot/eval-cycle.ts:1496 · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:26 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b45-fee-model.test.ts:102 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:70 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:235 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b5-amr-body.test.ts:241 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:20 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:34 returned to its caller [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:41 returned to its caller [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass-getcachedcostmetrics.test.ts:49 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of measured, defaults (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/math/cost-model.ts:233 return `return { fee: getFrictionForAssetClass('crypto_spot').feeRateTaker, slippage: measured.slippage, spread: measu` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:249 return `return { ...defaults, spread: measured, spreadSource: 'measured' };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:253 return `return getDefaultCostComponentsForAssetClass(assetClass, symbol);` · ARM: ___ · R6: ___
  - server/core/math/cost-model.ts:254 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.1#1 server/core/filters/signal_quality_evaluator.ts:525
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:588 `await import('../governance/amr-gates.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:805 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:895 await · none to function boundary · LANDS: ___
**R4a forward reads** of Number, failures, input (reader: arm changed, first sink)
  - server/core/filters/signal_quality_evaluator.ts:530 `applyPlanGates(input, options, failures);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:530 `applyPlanGates(input, options, failures);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:534 `failures.push(`RegimeWeight ${regimeWeight.toFixed(4)} < ${thresholds.regimeWeightMin}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:539 `if (input.entryPrice && input.targetPrice && input.regime) { // B79.0n.SCORING (2026-05-26): assetClass thread` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:541 `const predictiveConf = getPredictiveConfidence(input.assetClass, canonicalSymbol, input.regime, input.strategy` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:543 `const _b45Fee = getFrictionForAssetClass(input.assetClass).feeRateTaker;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:544 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, predictiveConf, _` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:545 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:546 `const dynamicROI = getDynamicROIThreshold(input.regime, input.assetClass, predictiveConf);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:546 `const dynamicROI = getDynamicROIThreshold(input.regime, input.assetClass, predictiveConf);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:547 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(dynamicROI * 100).toFixed(2)}% for ${input.regime} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:547 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(dynamicROI * 100).toFixed(2)}% for ${input.regime} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:551 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:554 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:555 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:560 `console.log(`[11.7C][SQE][ROI_Gate] Skipping ${canonicalSymbol}: ROI ${(expectedROI * 100).toFixed(2)}% < min ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:590 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:593 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:594 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:597 `for (const b of amr.blocks) failures.push(`AMR ${b.gate}: ${b.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:609 `if (!options.skipGovernanceGate && input.regimeStability) { const dependency = getStrategyDependency(input.str` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:610 `const dependency = getStrategyDependency(input.strategy);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:611 `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) { if (options.gateShadowMode) { //` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:622 `console.log(`[P19-B8.5][GOV_GATE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-BLOCK — ${dependency} dep` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:624 `failures.push(`Governance: ${input.strategy} (${dependency} dep) blocked in ${input.regimeStability}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:625 `console.log(`[11.7R-E][SQE] GOVERNANCE BLOCK: ${canonicalSymbol} ${input.strategy} (${dependency} dep) in ${in` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:630 `const passed = failures.length === 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:633 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:642 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:651 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:667 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:669 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:672 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:673 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.1#2 server/core/filters/signal_quality_evaluator.ts:744
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQualitySync @ server/core/filters/signal_quality_evaluator.ts:681
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/tests/unit/b-entry-gate-inc-b.test.ts:12 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-entry-gate-inc-b.test.ts:79 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-inc-b.test.ts:82 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:24 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:108 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:112 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:5 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:18 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:24 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:31 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:39 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:44 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:50 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/p19-b8-5a-sqe-gates.test.ts:56 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/sqe-config-dynamic.test.ts:10 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/sqe-config-dynamic.test.ts:25 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/sqe-config-dynamic.test.ts:43 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/sqe-config-dynamic.test.ts:60 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of Number, failures, input (reader: arm changed, first sink)
  - server/core/filters/signal_quality_evaluator.ts:749 `applyPlanGates(input, {}, failures);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:749 `applyPlanGates(input, {}, failures);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:752 `if (input.entryPrice && input.targetPrice && input.regime) { // B-4.5: fee REQUIRED; `undefined` keeps the pre` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:754 `if (!isSignalProfitable(input.entryPrice, input.targetPrice, input.regime, input.assetClass, undefined, getFri` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:755 `const expectedROI = (input.targetPrice - input.entryPrice) / input.entryPrice;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:756 `const minROI = getMinROIForRegime(input.regime, input.assetClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:756 `const minROI = getMinROIForRegime(input.regime, input.assetClass);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:757 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(minROI * 100).toFixed(2)}% for ${input.regime}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:757 `failures.push(`ROI ${(expectedROI * 100).toFixed(2)}% < ${(minROI * 100).toFixed(2)}% for ${input.regime}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:761 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:764 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:765 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI, sign` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:773 `const passed = failures.length === 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:776 `const reason = passed ? 'thresholds_met' : failures[0]?.split(' ')[0] || 'unknown';` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:778 `console.log(`[11.0D][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:778 `console.log(`[11.0D][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:784 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:786 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:792 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:793 `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:782 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: { final` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:795 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.2#1 server/core/filters/signal_quality_evaluator.ts:480
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `const finalScore = input.finalScore ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:492 `await getSQEThresholdsFromConfig(input.mode, input.assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:588 `await import('../governance/amr-gates.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:805 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:895 await · none to function boundary · LANDS: ___
**R4a forward reads** of finalScore (reader: arm changed, first sink)
  - server/core/filters/signal_quality_evaluator.ts:509 `if (finalScore < effectiveMinFinalScore) { console.log(`[P19-B8.5a][SQE][FINALSCORE_SHADOW] ${canonicalSymbol}` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:510 `console.log(`[P19-B8.5a][SQE][FINALSCORE_SHADOW] ${canonicalSymbol}/${input.strategy}: would-have-rejected — F` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:515 `emitSqeShadow( { symbol: canonicalSymbol, strategy: input.strategy, assetClass: input.assetClass ?? 'unknown',` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:556 `logSkippedSignal({ symbol: canonicalSymbol, reason: 'Low_ROI', regime: input.regime, expectedROI, minROI: dyna` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:636 `console.log(`[11.0B][SQE_EVAL] ${status} symbol=${canonicalSymbol} strategy=${input.strategy} assetClass=${inp` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:643 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:643 `dataAggregator.capture('SQE_EVAL', { symbol: canonicalSymbol, strategy: input.strategy, finalScore: finalScore` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:653 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:653 `diagnosticTrace.traceSQE( canonicalSymbol, input.strategy, { finalScore: finalScore, regimeWeight: regimeWeigh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:661 `const clampedMetrics = { finalScore: Math.max(0, Math.min(1, finalScore)), regimeWeight: Math.max(0, Math.min(` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:661 `const clampedMetrics = { finalScore: Math.max(0, Math.min(1, finalScore)), regimeWeight: Math.max(0, Math.min(` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.2#2 server/core/filters/signal_quality_evaluator.ts:513
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
site: `emitSqeShadow( { symbol: canonicalSymbol, strategy: input.strategy, assetClass: input.assetClass ?? 'unknown',`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/filters/signal_quality_evaluator.ts:492 `await getSQEThresholdsFromConfig(input.mode, input.assetClass)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:588 `await import('../governance/amr-gates.js')` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:805 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:895 await · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:675 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.3#1 server/core/filters/signal_quality_evaluator.ts:341
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function applyPlanGates @ server/core/filters/signal_quality_evaluator.ts:341
site: `export function applyPlanGates(input: SQEInput, options: SQEOptions, failures: string[]): EntryWindowOutcome |`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:530 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:749 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-inc-c.test.ts:14 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-entry-gate-inc-c.test.ts:28 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:24 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:29 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-entry-gate-plan-gates.test.ts:34 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of entry, phase, cls, t, Number, failures, outcome, w, err, console, r, why (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:342 return `return null;` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:396 return `return outcome;` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:397 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.5#1 server/core/filters/signal_quality_evaluator.ts:81
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEModuleDefaults @ server/core/filters/signal_quality_evaluator.ts:81
site: `function getSQEModuleDefaults(): { minFinalScore: number; minRegimeWeight: number } { return { minFinalScore: `
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/filters/signal_quality_evaluator.ts:205 value used · try server/core/filters/signal_quality_evaluator.ts:204, catch server/core/filters/signal_quality_evaluator.ts:206 · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:82 return `return { minFinalScore: getCachedNumberRequired('sqe_config', 'min_final_score', _SQE_GK), minRegimeWeight: ge` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:86 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.5#2 server/core/filters/signal_quality_evaluator.ts:203
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getSQEThresholdsFromConfig @ server/core/filters/signal_quality_evaluator.ts:198
site: `let mcDefaults: { minFinalScore: number; minRegimeWeight: number };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/filters/signal_quality_evaluator.ts:233 `await storage.getScreenerFilters({ mode, assetClass })` → try server/core/filters/signal_quality_evaluator.ts:232, catch server/core/filters/signal_quality_evaluator.ts:240 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/tests/unit/b79-0n-storage-sqe-asset-class-routing.test.ts:46 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-storage-sqe-asset-class-routing.test.ts:58 reference, not a call (passed or stored) [test] · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:492 await · none to function boundary · LANDS: ___
  - server/core/filters/signal_quality_evaluator.ts:889 await · none to function boundary · LANDS: ___
  - server/services/data-archive/would-admit-cache.ts:23 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/services/data-archive/would-admit-cache.ts:54 .then · none to function boundary · LANDS: ___
  - server/scripts/diagnostic-11.4G-5.ts:20 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/scripts/diagnostic-11.4G-5.ts:85 await · none to function boundary · LANDS: ___
  - server/scripts/diagnostic-11.4G-5.ts:86 await · none to function boundary · LANDS: ___
**R4a forward reads** of mcDefaults (reader: arm changed, first sink)
  - server/core/filters/signal_quality_evaluator.ts:205 `mcDefaults = getSQEModuleDefaults();` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:226 `mcDefaults = { minFinalScore: SQE_DEFAULT_THRESHOLDS.MIN_FINAL_SCORE, minRegimeWeight: SQE_DEFAULT_THRESHOLDS.` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:236 `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:237 `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:245 `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:246 `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/filters/signal_quality_evaluator.ts:235 return `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:244 return `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · ARM: ___ · R6: ___
  - server/core/filters/signal_quality_evaluator.ts:248 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.8#1 server/core/rtb/ready_to_buy_service.ts:588
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function recordQueueFailure @ server/core/rtb/ready_to_buy_service.ts:588
site: `recordQueueFailure(symbol: string, strategy: string, error: unknown): void { this.queueFailureCount++; this.la`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:1795 bare (not awaited, result dropped) · none to function boundary · LANDS: ___
  - server/tests/unit/b3b-landmine-rtb-drop-counter.test.ts:38 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b3b-landmine-rtb-drop-counter.test.ts:46 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b3b-landmine-rtb-drop-counter.test.ts:54 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b3b-landmine-rtb-drop-counter.test.ts:55 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
**R4a forward reads** of this.queueFailureCount, this.lastQueueFailure, Date, console (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.queueFailureCount ++ (root this.queueFailureCount) @ server/core/rtb/ready_to_buy_service.ts:589, this.lastQueueFailure = (root this.lastQueueFailure) @ server/core/rtb/ready_to_buy_service.ts:590
  - queueFailureCount binding write server/core/rtb/ready_to_buy_service.ts:584 `private queueFailureCount = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - queueFailureCount read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARM: ___ · SINK: ___ · R6: ___
  - lastQueueFailure binding write server/core/rtb/ready_to_buy_service.ts:585 `private lastQueueFailure: { at: number; symbol: string; strategy: string; error: string } | null = null;` · ARM: ___ · SINK: ___ · R6: ___
  - lastQueueFailure read server/core/rtb/ready_to_buy_service.ts:604 `return { count: this.queueFailureCount, last: this.lastQueueFailure };` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:600 fallthrough to function end `` · ARM: ___ · R6: ___

## C4.8#2 server/services/signal-orchestrator.ts:1793
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
site: `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => { observeEntryGateEvaluation(entryGateEvaluation`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:1124 `await import('../core/governance/regime-stability.js')` → try server/services/signal-orchestrator.ts:1123, catch server/services/signal-orchestrator.ts:1138 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1378 `await this._birthPriced(rawSignal.symbol, sqeAssetClass, rawSignal.stopPrice)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1388 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, entryWindowShadow: _birthEntryWindowSh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1410 `await import('./execution/exploration-lane.js')` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1412 `await checkExplorationAdmit({ assetClass: sizingContext.assetClass, chosenNetEv: _mtPolicyDecision.chosenNetEV` → try server/services/signal-orchestrator.ts:1409, catch server/services/signal-orchestrator.ts:1424 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1528 `await storage.getActiveOpenPositions(sizingContext.mode)` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1531 `await checkPerUnderlyingCap( { symbol: rawSignal.symbol, assetClass: sizingContext.assetClass }, openPositions` → try server/services/signal-orchestrator.ts:1523, catch server/services/signal-orchestrator.ts:1542 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:1621 `throw new Error( `[P19-B8.5f][MAXHOLD_STAMP_MISSING] rawSignal.metadata.maxHoldingMs absent or invalid on the ` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:1995 `await resolveCorrelationInputs(_pairAssetClass, ohlc, pairCorrelationConfig)` → try server/services/signal-orchestrator.ts:1994, catch server/services/signal-orchestrator.ts:2020 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2059 `await import('./ohlc-cache.js')` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2060 `await ohlcCache.getOHLCData( rawSignal.symbol, multiTfConfig.higherTfIntervalMinutes, )` → try server/services/signal-orchestrator.ts:2058, catch server/services/signal-orchestrator.ts:2088 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2188 `await import('./data-archive/signal-eval-archiver.js')` → try server/services/signal-orchestrator.ts:2187, catch server/services/signal-orchestrator.ts:2222 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:607 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:616 returned to its caller · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:618 .then · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:3147 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3166 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3185 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3205 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3225 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3251 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3271 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3299 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3424 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3468 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3487 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3533 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3552 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3571 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/services/signal-orchestrator.ts:3629 await · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
**R4a forward reads** of readyToBuyService (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2296 return `return sizedSignal;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2297 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.3#1 server/core/rtb/ready_to_buy_service.ts:1185
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `const _rpAsk: RetirementAsk = asks?.get(`${mode}:${signal.symbol}:${signal.strategy}`) ?? { ok: false, reason:`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/rtb/ready_to_buy_service.ts:1226 `throw new Error('row 8c: sided triple without a recorded maker entry');` → try server/core/rtb/ready_to_buy_service.ts:1221, catch server/core/rtb/ready_to_buy_service.ts:1241 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1291 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, phase: 'refresh' })` → try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of _rpAsk, asks (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:1191 `const _rp = decideRetirement({ assetClass: _rpClass, ask: _rpAsk, stopPrice: _rpStop, targetPrice: _rpTarget, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1195 `const _askQ = _rpAsk as Extract<RetirementAsk, { ok: true }>;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1209 `if (_rpAsk.ok) this._maybeArchivePriceShadow(mode, signal, sqeAssetClass, _rpAsk, _rpStop, _rpTarget, _refresh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1209 `if (_rpAsk.ok) this._maybeArchivePriceShadow(mode, signal, sqeAssetClass, _rpAsk, _rpStop, _rpTarget, _refresh` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1210 `_rpPriced = _rpAsk.ok ? { ok: true, price: _rpAsk.ask, ageMs: _rpAsk.ageMs, source: _rpAsk.basis } : { ok: fal` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1211 `this._tallyPricedHour(sqeAssetClass, normalizedSymbol, _rpAsk.ok);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1220 `if (_rpAsk.ok) { try { const _rpxInputs = resolveFillEconInputs(signal as any, sqeAssetClass); // Row `8c` (S4` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1231 `_rpx = repriceAtAsk({ inputs: _rpxInputs, planEntry: Number(signal.entryPrice), planEntryMaker: _rpxInputs.lev` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1238 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1240 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1240 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.3#2 server/core/rtb/ready_to_buy_service.ts:1357
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `bulkUpdates.push({ id: signal.id, updates: { status: 'reconfirmed', confidence: confidence.toString(), // B-EN`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/rtb/ready_to_buy_service.ts:1111 `await this.acquireRefreshedInputs( signal, normalizedSymbol, metadata, confidence, hybridScore, regimeWeight, ` → try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1226 `throw new Error('row 8c: sided triple without a recorded maker entry');` → try server/core/rtb/ready_to_buy_service.ts:1221, catch server/core/rtb/ready_to_buy_service.ts:1241 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1291 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, phase: 'refresh' })` → try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of bulkUpdates, confidence, originalFinalScore, Date (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.3#3 server/core/rtb/rtb-price-retirement.ts:56
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function decideRetirement @ server/core/rtb/rtb-price-retirement.ts:43
site: `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:57 reference, not a call (passed or stored) · top level · LANDS: ___
  - server/core/rtb/ready_to_buy_service.ts:1191 value used · try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:61 reference, not a call (passed or stored) [test] · top level · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:75 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:86 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:88 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:94 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:99 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:104 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:110 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:112 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:116 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:117 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-refresh-live-price.test.ts:118 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of input (reader: arm changed, first sink)
  - server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:58 `const ageNow = input.ask.ageMs + ((input.nowMs ?? Date.now()) - input.ask.readAtMs);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:59 `if (!(ageNow <= input.ask.ceilingMs)) return { decision: { action: 'unpriced', reason: 'ask_expired' }, nextBr` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:60 `if (!Number.isFinite(input.stopPrice) || input.stopPrice <= 0) { return { decision: { action: 'unpriced', reas` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:60 `if (!Number.isFinite(input.stopPrice) || input.stopPrice <= 0) { return { decision: { action: 'unpriced', reas` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:63 `const refusal = refuseTakerBooking(input.ask.ask, input.stopPrice, input.targetPrice ?? Number.NaN);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/rtb-price-retirement.ts:56 return `return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:59 return `return { decision: { action: 'unpriced', reason: 'ask_expired' }, nextBreach: null };` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:61 return `return { decision: { action: 'unpriced', reason: 'stop_not_finite' }, nextBreach: null };` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:64 return `return { decision: { action: 'inside' }, nextBreach: null };` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:66 return `return { decision: { action: 'retire', reason: refusal, passes }, nextBreach: null };` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:67 return `return { decision: { action: 'hold_breach', reason: refusal, passes }, nextBreach: { reason: refusal, passes }` · ARM: ___ · R6: ___
  - server/core/rtb/rtb-price-retirement.ts:68 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.4#1 server/core/rtb/ready_to_buy_service.ts:768
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function acquireRefreshedInputs @ server/core/rtb/ready_to_buy_service.ts:720
site: `const _refreshClass = asValidAssetClass(signal.assetClass);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/rtb/ready_to_buy_service.ts:777 `await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _dbsAtQueue)` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:854 `throw new Error('row 8c: sided triple without a recorded maker entry');` → try server/core/rtb/ready_to_buy_service.ts:848, catch server/core/rtb/ready_to_buy_service.ts:894 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:1111 await · try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___
**R4a forward reads** of _refreshClass (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:776 `const _regime = _refreshClass !== null ? await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _db` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:777 `const _regime = _refreshClass !== null ? await computeRefreshRegimeInputs(normalizedSymbol, _refreshClass, _db` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:779 `if (!_regime.inputs && _refreshClass !== null) { recordRegimeInputsMiss(normalizedSymbol, _refreshClass, _regi` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:780 `recordRegimeInputsMiss(normalizedSymbol, _refreshClass, _regime.miss!);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:854 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:926 return `return { currentVol, currentSpread, netExpectedEdge, geometryRefreshed, decayPenalty, refreshedFinalScore, ref` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:927 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.4#2 server/core/rtb/ready_to_buy_service.ts:1139
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
site: `if (refreshedRegimeWeight === null) { console.warn( `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/core/rtb/ready_to_buy_service.ts:1111 `await this.acquireRefreshedInputs( signal, normalizedSymbol, metadata, confidence, hybridScore, regimeWeight, ` → try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/core/rtb/ready_to_buy_service.ts:1226 `throw new Error('row 8c: sided triple without a recorded maker entry');` → try server/core/rtb/ready_to_buy_service.ts:1221, catch server/core/rtb/ready_to_buy_service.ts:1241 · LANDS: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1291 `await signalQualityEvaluator.evaluate(sqeInput, { gateShadowMode: true, phase: 'refresh' })` → try server/core/rtb/ready_to_buy_service.ts:1080, catch server/core/rtb/ready_to_buy_service.ts:1408 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of console, refreshedRegimeWeight (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:1164 `console.error(`[11.0E][SQE_SKIP][DATA_INTEGRITY][STAMP_MISSING] ${normalizedSymbol} — dropping from queue (no ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1196 `console.log(`[B-RTB-REFRESH-LIVE-PRICE][RETIRE] ${normalizedSymbol}/${signal.strategy} class=${sqeAssetClass} ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1238 `if (!_rpx.admitted || _rpx.chosenMode !== (signal as any).chosenEntryMode) console.log(`[B-ENTRY-GATE][P6][REP` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1242 `console.error(`[B-ENTRY-GATE][P6][REPRICE_UNRESOLVED:${mode}] ${normalizedSymbol}/${signal.strategy} class=${s` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1262 `const sqeInput: SQEInput = { signalId: signal.signalId, symbol: normalizedSymbol, strategy: signal.strategy, m` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1301 `console.log(`[P19-B8.5][EXPLORATION_REFRESH_PASS] ${normalizedSymbol}: NetEV-only batch-refresh failure on an ` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1303 `console.log(`[11.0E][SQE_REVALIDATION_FAIL] symbol=${normalizedSymbol} reason=${sqeResult.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1390 `bulkUpdates.push({ id: signal.id, updates: { status: 'reconfirmed', confidence: confidence.toString(), // B-EN` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1404 `console.log(`[11.0E][RECONFIRM_COMPLETE] pair=${normalizedSymbol} ${oldStatus}→reconfirmed FinalScore=${refres` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1412 `console.error(`[T3][SIGNAL_PROCESS_ERROR] signal=${signal.id}:`, err);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:1145 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1167 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1207 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1226 throw `throw new Error('row 8c: sided triple without a recorded maker entry');` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1346 return `return;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:1431 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.6#1 server/core/rtb/ready_to_buy_service.ts:2292
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function passesGeometryFloor @ server/core/rtb/ready_to_buy_service.ts:2292
site: `private passesGeometryFloor(signal: RtbSignal): boolean { const entry = parseFloat(signal.entryPrice); const s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/core/rtb/ready_to_buy_service.ts:2490 value used · none to function boundary · LANDS: ___
**R4a forward reads** of entry, stop, Number, riskPrice, Math, meta, atrRaw, atrNum, atr (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2295 return `return false;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2297 return `return false;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2302 return `return riskPrice >= rankRiskFloorPrice(entry, atr);` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2303 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function getRankedSignals @ server/core/rtb/ready_to_buy_service.ts:2430
site: `const _geoDropped: string[] = [];`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/active-execution-engine.ts:7111 await · try server/services/active-execution-engine.ts:7062, catch server/services/active-execution-engine.ts:7488 · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:175 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:183 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-rtb-promotion-retry-storm.test.ts:701 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-cold-boot.test.ts:93 await [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b79-0n-rtb-cold-boot.test.ts:113 value used [test] · none to function boundary · LANDS: ___
**R4a forward reads** of _geoDropped (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:2504 `for (const _d of _geoDropped) console.log(`[P19-B7.1][RANK][GEO_DROP] ${_d}`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2529 return `return validSignals.slice(0, limit);` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2530 fallthrough to function end `` · ARM: ___ · R6: ___

## C5.6#3 server/core/rtb/ready_to_buy_service.ts:2490
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:2489
site: `if (this.passesGeometryFloor(s)) return true;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of this.passesGeometryFloor, s (reader: arm changed, first sink)
  - server/core/rtb/ready_to_buy_service.ts:2491 `const _e = parseFloat(s.entryPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2492 `const _st = parseFloat(s.stopPrice);` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2494 `const _meta = (s.metadata ?? {}) as Record<string, any>;` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2498 `_geoDropped.push(`${s.symbol}/${s.strategy} entry=${_e} stop=${_st} riskPrice=${Number.isFinite(_risk) ? _risk` · ARM: ___ · SINK: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2498 `_geoDropped.push(`${s.symbol}/${s.strategy} entry=${_e} stop=${_st} riskPrice=${Number.isFinite(_risk) ? _risk` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/core/rtb/ready_to_buy_service.ts:2490 return `return true;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2499 return `return false;` · ARM: ___ · R6: ___
  - server/core/rtb/ready_to_buy_service.ts:2500 fallthrough to function end `` · ARM: ___ · R6: ___

