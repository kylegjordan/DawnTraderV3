# Leg-B blind reader input · 25 items

**The fresh reader stood at the pin `8c8b46bf6`** (a checkout of that commit, read only); every path:line in this file refers to it, never to the branch head.

## B01
site server/services/execution/order-placer.ts:126 · function closeOrder @ server/services/execution/order-placer.ts:112
absent input: depth config / fee · asset class shared
site: `if (typeof penaltyBps !== 'number') { console.error( `[PaperOrderPlacer][CLOSE_NO_DEPTH_CONFIG] ${req.symbol} `
read server/services/execution/order-placer.ts:137 `fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps);`
ANSWER: The site tests only `penaltyBps` (the depth config), not the fee. depth config absent (`penaltyBps` not a number): not reached: server/services/execution/order-placer.ts:130 `return { status: 'rejected', reason: 'fill_depth_gate config unavailable', code: 'no_depth_config' };` | fee absent (config present): reached (when bids are empty and `coldBookReferencePrice > 0`, :136-137). The fee is not consulted until `this.feePercentFor(...)` at :153, so the read sees values unaffected by it (`coldBookReferencePrice`, `penaltyBps`).

## B02
site server/asset_classes/xstock_spot/active-dispatch.ts:233 · function dispatchXstockActiveSignal @ server/asset_classes/xstock_spot/active-dispatch.ts:170
absent input: confidence · asset class xStock
site: `if (!(input.predictiveConfidence >= 0 && input.predictiveConfidence <= 1)) { throw new Error(`predictiveConfid`
read server/asset_classes/xstock_spot/active-dispatch.ts:292 `const sizingContext = { portfolioValue: moneyHeld, guardrails: await storage.getGuardrailsV2({ mode: 'paper' }`
ANSWER: undefined / NaN (or out of 0-1): not reached: server/asset_classes/xstock_spot/active-dispatch.ts:234 `throw new Error(`predictiveConfidence ${input.predictiveConfidence} out of [0,1] (silent-clamp landmine)`);` | null: reached, because `null >= 0 && null <= 1` is true, so the test at :233 passes. The read at :292 (`pairDbsScore: input.pairDbsScore`, inside the `sizingContext` literal) sees a value unaffected by confidence.

## B03
site server/services/tec-evaluator.ts:285 · function evaluateTECExit @ server/services/tec-evaluator.ts:278
absent input: current price · asset class shared
site: `if (input.currentPrice === null || !Number.isFinite(input.currentPrice) || input.currentPrice <= 0) { if (inpu`
read server/services/tec-evaluator.ts:425 `const update: TrailingUpdateResult = tecUpdatePosition({ // B80 (2026-05-13): per-trade keying. tradeId is req`
ANSWER: not reached: server/services/tec-evaluator.ts:287 `return { shouldExit: true, exitReason: 'stale_timeout', ...` (when `holdDurationMs > maxHoldMs`) or :303 `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_usable_mark', resolvedConstants };`. This holds for null, undefined, NaN and <= 0 (`!Number.isFinite` at :285).

## B04
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8303 `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k`
ANSWER: The site tests `_gate.pass`, not the named inputs directly. config absent: not reached: server/services/active-execution-engine.ts:8060 `return { opened: false, stage: 'DEPTH_GATE', ...` (gate returns `pass: false` at :1178 `if (!config) return { pass: false, reason: 'depth_gate_config_missing', ...`) | book absent (null snapshot): not reached: server/services/active-execution-engine.ts:8060 (gate returns `pass: false` at :1214 `if (!warmth.warm) return ...`; `assessWarmth` gives `no_book` at server/services/execution/depth-source.ts:353) | verdict absent (snapshot with no `verdict` field, as on crypto): reached. `if (snapshot?.verdict && ...` at :1192 is skipped, so the gate can pass (:1316). The read (the CONSUMPTION_FRESHNESS return, :8300-8305) is then reached on the non-resting-maker arm when `!_consumption.fresh`; its values (`_openClass`, `_gate`, `_consumption`) do not depend on the verdict.

## B05
site server/services/signal-orchestrator.ts:669 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: quote / stamp / knobs · asset class crypto
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
read server/services/signal-orchestrator.ts:2119 `console.log( `[B68.5][gate] pair=${rawSignal.symbol} dbs=${dbsScore.toFixed(3)} ` + `slope=${dbsSlope.toFixed(`
ANSWER: The site line only defines the `_cbRefuse` closure and tests nothing; the inputs are tested at :676 and :706. knobs absent/unreadable: not reached: server/services/signal-orchestrator.ts:676 `try { _cbKnobs = readCryptoLevelBuildKnobs(); } catch { return _cbRefuse('knobs_unreadable'); }` | quote absent, triple not already `sided`: not reached: server/services/signal-orchestrator.ts:706 `if (!_cb.ok) return _cbRefuse(_cb.reason);` (`no_transactable_basis`, server/core/trading/crypto-birth-levels.ts:27-28) | quote absent, triple already `sided` with a well-formed stamp: reached; the quote is not used (crypto-birth-levels.ts:16-23) and the read sees `rawSignal.symbol` / `dbsScore`, unaffected | stamp absent, `sided` triple with no/malformed `levelBasisAtBirth`: not reached: server/services/signal-orchestrator.ts:706 (`level_geometry_stamp_malformed`) | stamp absent, unsided triple with no `levelSpec`: not reached: server/services/signal-orchestrator.ts:706 (`level_spec_absent`, or `no_transactable_basis` first) | stamp absent, no `levelGeometry` marker but a good quote and `levelSpec`: reached; it is treated as unsided and re-based (:707-713), and the read's values (symbol, DBS) are unaffected.

## B06
site server/services/fx5-scanner.ts:706 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: vts_quant row in passive mode · asset class crypto
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
read server/services/fx5-scanner.ts:1355 `console.log(`[22][FX5] Family '${family}' IMF: ${passed} passed / ${evaluated} evaluated (LQ=${failedLQ} VN=${`
ANSWER: row missing: reached. `if (vtsQuantRow)` at server/services/fx5-scanner.ts:708 is skipped, `filters` keeps the `active_quant` values (:658), and the read at :1355 sees counts computed against the family rows' thresholds with `filters` not overridden | row present with null `lqMin` or `vnMax`: not reached: server/services/fx5-scanner.ts:967 `return null;` (`Object.assign` at :709 copies the nulls over, and `if (filters.lqMin == null || filters.vnMax == null)` at :965 fires) | row present with other fields null: reached (the nulls overwrite those `filters` fields).

## B07
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8456 `console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message`
ANSWER: The site tests `_gate.pass`, not the named inputs directly. config absent: not reached: server/services/active-execution-engine.ts:8060 `return { opened: false, stage: 'DEPTH_GATE', ...` (gate returns `pass: false` at :1178 `if (!config) return { pass: false, reason: 'depth_gate_config_missing', ...`) | book absent (null snapshot): not reached: server/services/active-execution-engine.ts:8060 (gate returns `pass: false` at :1214 `if (!warmth.warm) return ...`; `assessWarmth` gives `no_book` at server/services/execution/depth-source.ts:353) | verdict absent (snapshot with no `verdict` field, as on crypto): reached. `if (snapshot?.verdict && ...` at :1192 is skipped, so the gate can pass (:1316). The read (:8456) is then reached on the taker arm when `refuseTakerBooking` refuses and the archive call throws; it sees `signal.symbol` and `archErr`, unaffected by the verdict.

## B08
site server/core/filters/signal_quality_evaluator.ts:525 · function evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
absent input: chosenNetEv · asset class shared
site: `if (input.chosenNetEv == null || !Number.isFinite(input.chosenNetEv)) { failures.push(`NetEVMissing: no finite`
read server/core/filters/signal_quality_evaluator.ts:592 `const amr = evaluateAmrGates({ assetClass: input.assetClass, site: 'sqe_admission', strategy: input.strategy, `
ANSWER: reached. The test at server/core/filters/signal_quality_evaluator.ts:525 only pushes a `NetEVMissing` string to `failures` (:526) and does not return. The read at :592 (`evaluateAmrGates` arguments) sees values unaffected by `chosenNetEv` (assetClass, strategy, sourcePool, confidence). Holds for null, undefined and non-finite.

## B09
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8350 `console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill`
ANSWER: The site tests `_gate.pass`, not the named inputs directly. config absent: not reached: server/services/active-execution-engine.ts:8060 `return { opened: false, stage: 'DEPTH_GATE', ...` (gate returns `pass: false` at :1178 `if (!config) return { pass: false, reason: 'depth_gate_config_missing', ...`) | book absent (null snapshot): not reached: server/services/active-execution-engine.ts:8060 (gate returns `pass: false` at :1214 `if (!warmth.warm) return ...`; `assessWarmth` gives `no_book` at server/services/execution/depth-source.ts:353) | verdict absent (snapshot with no `verdict` field, as on crypto): reached. `if (snapshot?.verdict && ...` at :1192 is skipped, so the gate can pass (:1316). The read (:8350) is then reached on the taker arm when `_openFill.status === 'partial'`; it sees `quantity` and `_openFill` fields, not the verdict.

## B10
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8940 `rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position r`
ANSWER: not reached: server/services/active-execution-engine.ts:8086 `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, ...` (absent config or snapshots comes back `live:false`: `if (!config) return { live: false, reason: 'liveness_config_missing', ...` at server/asset_classes/xstock_spot/price-liveness.ts:228, `if (stats.snapCount <= 0) { return { live: false, reason: 'no_data ...` at :197-198). Every refusal shape of liveness (missing/incomplete config, no or sparse snapshots, timeout/query error) takes this same return.

## B11
site server/core/rtb/ready_to_buy_service.ts:1139 · function (anonymous) @ server/core/rtb/ready_to_buy_service.ts:1051
absent input: regime inputs · asset class shared
site: `if (refreshedRegimeWeight === null) { console.warn( `[B-REGIME-INPUTS-LIVE][REFRESH_REJECT] ${normalizedSymbol`
read server/core/rtb/ready_to_buy_service.ts:1404 `console.log(`[11.0E][RECONFIRM_COMPLETE] pair=${normalizedSymbol} ${oldStatus}→reconfirmed FinalScore=${refres`
ANSWER: not reached: server/core/rtb/ready_to_buy_service.ts:1145 `return;` (inside `if (refreshedRegimeWeight === null)`), or earlier at :1123 `return;` if a policy rejection was set. Absent regime inputs give `{ ok: false }` (server/core/utils/score-calculator.ts:151-158), which becomes `null` at ready_to_buy_service.ts:924.

## B12
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8946 `const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker && (_openClass === 'crypto_spot' || _openClas`
ANSWER: not reached: server/services/active-execution-engine.ts:8086 `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, ...` (absent config or snapshots comes back `live:false`: `if (!config) return { live: false, reason: 'liveness_config_missing', ...` at server/asset_classes/xstock_spot/price-liveness.ts:228, `if (stats.snapCount <= 0) { return { live: false, reason: 'no_data ...` at :197-198). Every refusal shape of liveness (missing/incomplete config, no or sparse snapshots, timeout/query error) takes this same return.

## B13
site server/services/fx5-scanner.ts:706 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: vts_quant row in passive mode · asset class crypto
site: `if (isPassiveLearningMode) { const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_`
read server/services/fx5-scanner.ts:785 `console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family `
ANSWER: row missing: reached | row present with null fields: reached. The read at server/services/fx5-scanner.ts:785 comes before the `lqMin`/`vnMax` check at :965. It executes when a `vts_<family>` row is itself missing, and sees `familyPath`, unaffected by `vts_quant`.

## B14
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:8119 `console.log(`[P19-B7.2c][MARKETABLE_TAKER_FALLBACK:${this.mode}] ${signal.symbol} (${_openClass}): maker limit`
ANSWER: not reached: server/services/active-execution-engine.ts:8086 `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, ...` (absent config or snapshots comes back `live:false`: `if (!config) return { live: false, reason: 'liveness_config_missing', ...` at server/asset_classes/xstock_spot/price-liveness.ts:228, `if (stats.snapCount <= 0) { return { live: false, reason: 'no_data ...` at :197-198). Every refusal shape of liveness (missing/incomplete config, no or sparse snapshots, timeout/query error) takes this same return.

## B15
site server/services/signal-orchestrator.ts:669 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: quote / stamp / knobs · asset class crypto
site: `const _cbRefuse = (reason: string): null => { console.warn(`[8c][LEVEL_BUILD_REFUSED] ${_cbSigSym}/${strategyI`
read server/services/signal-orchestrator.ts:1513 `console.log(_exploAdmit ? `[B.3][SQE_PASS] ${rawSignal.symbol}/${strategyId}: EXPLORATION-LANE admit (organic `
ANSWER: The site line only defines the `_cbRefuse` closure and tests nothing; the inputs are tested at :676 and :706. knobs absent/unreadable: not reached: server/services/signal-orchestrator.ts:676 `return _cbRefuse('knobs_unreadable');` | quote absent, triple not already `sided`: not reached: server/services/signal-orchestrator.ts:706 `if (!_cb.ok) return _cbRefuse(_cb.reason);` | quote absent, triple already `sided` with a well-formed stamp: reached; the read at :1513 sees `rawSignal.symbol`, unaffected | stamp absent (`sided` with no/malformed `levelBasisAtBirth`, or unsided with no `levelSpec`): not reached: server/services/signal-orchestrator.ts:706 | stamp absent as no `levelGeometry` marker, with a good quote and `levelSpec`: reached; treated as unsided and re-based (:707-713), symbol unaffected.

## B16
site server/services/tec-evaluator.ts:339 · function evaluateTECExit @ server/services/tec-evaluator.ts:278
absent input: bid · asset class crypto
site: `if (input.triggerPrice === null || !Number.isFinite(input.triggerPrice) || input.triggerPrice <= 0) { return {`
read server/services/tec-evaluator.ts:418 `const moonbagAllowed = canEnterMoonbag( input.context.assetClass, callerMode, input.currentSlotTotal ?? Number`
ANSWER: not reached: server/services/tec-evaluator.ts:340 `return { shouldExit: false, exitReason: null, exitPrice: 0, noDecisionReason: 'no_transactable_side', ...`. The bid arrives as `input.triggerPrice`; null, undefined, NaN and <= 0 all take this return.

## B17
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:9146 `_openedAudit = { ..._openedAudit, portfolioValue: portfolioValue === null ? null : portfolioValue.toString(), `
ANSWER: The site tests `_gate.pass`, not the named inputs directly. config absent: not reached: server/services/active-execution-engine.ts:8060 `return { opened: false, stage: 'DEPTH_GATE', ...` (gate returns `pass: false` at :1178 `if (!config) return { pass: false, reason: 'depth_gate_config_missing', ...`) | book absent (null snapshot): not reached: server/services/active-execution-engine.ts:8060 (gate returns `pass: false` at :1214 `if (!warmth.warm) return ...`; `assessWarmth` gives `no_book` at server/services/execution/depth-source.ts:353) | verdict absent (snapshot with no `verdict` field, as on crypto): reached. `if (snapshot?.verdict && ...` at :1192 is skipped, so the gate can pass (:1316). The read (:9146) is then reached after a successful open; it spreads the feed readings chosen by `_openClass` with `depthGateAges(_gate)`, which do not depend on the verdict (crypto: `readCryptoFeedReadings`).

## B18
site server/services/active-execution-engine.ts:8079 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: liveness (snapshots / config) · asset class xStock
site: `if (_openClass === 'xstock_spot') { const _live = await evaluateXstockPriceLiveness(signal.symbol); if (!_live`
read server/services/active-execution-engine.ts:9073 `console.warn(`[8.8.3-I][RTB_CONSUMED] Failed to consume signal for ${signal.symbol}:`, consumeError);`
ANSWER: not reached: server/services/active-execution-engine.ts:8086 `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, ...` (absent config or snapshots comes back `live:false`: `if (!config) return { live: false, reason: 'liveness_config_missing', ...` at server/asset_classes/xstock_spot/price-liveness.ts:228, `if (stats.snapCount <= 0) { return { live: false, reason: 'no_data ...` at :197-198). Every refusal shape of liveness (missing/incomplete config, no or sparse snapshots, timeout/query error) takes this same return.

## B19
site server/services/active-execution-engine.ts:6076 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: depth config / fee · asset class shared
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: `
read server/services/active-execution-engine.ts:6285 `console.error(`[B8.PNL][ANOMALOUS_CLOSE]`, JSON.stringify({ symbol: position.symbol, strategy: position.strate`
ANSWER: The site is the taker-leg `FeeUnpricedError` catch; it does not test the depth config. fee absent (unpriceable): not reached: server/services/active-execution-engine.ts:6078 `return;` | depth config absent: control does not arrive through the site line; `closeOrder` returns `rejected` (`no_depth_config`, server/services/execution/order-placer.ts:126-130), so not reached: server/services/active-execution-engine.ts:6102 `return;` under `if (_closeFill.status !== 'filled')` (with a raw replay fill, server/services/active-execution-engine.ts:6092 `return;`).

## B20
site server/services/active-execution-engine.ts:6214 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: replay quote / guard state / records · asset class xStock
site: `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;`
read server/services/active-execution-engine.ts:6812 `console.log(`[AJ19-B][DELETE_SUCCESS] positionId=${positionId} | symbol=${position.symbol}`);`
ANSWER: records absent (`_rec.status !== 'one'`, the block that holds the site): not reached: server/services/active-execution-engine.ts:6214 `if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;` or :6216 `return;`. The site line itself tests the position row for a guarded close, not a replay quote or the records; the records are tested at :6213 `if (_rec.status !== 'one') {`. Both outcomes of the site test return, so no path from the site reaches :6812, whatever the replay quote or guard state.

## B21
site server/services/active-execution-engine.ts:8055 · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
absent input: config / book / verdict · asset class shared
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
read server/services/active-execution-engine.ts:8082 `console.warn(`[P19-B6.6][LIVENESS_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_live.reason} — skipp`
ANSWER: The site tests `_gate.pass`, not the named inputs directly. config absent: not reached: server/services/active-execution-engine.ts:8060 `return { opened: false, stage: 'DEPTH_GATE', ...` (gate returns `pass: false` at :1178 `if (!config) return { pass: false, reason: 'depth_gate_config_missing', ...`) | book absent (null snapshot): not reached: server/services/active-execution-engine.ts:8060 (gate returns `pass: false` at :1214 `if (!warmth.warm) return ...`; `assessWarmth` gives `no_book` at server/services/execution/depth-source.ts:353) | verdict absent (snapshot with no `verdict` field, as on crypto): reached. `if (snapshot?.verdict && ...` at :1192 is skipped, so the gate can pass (:1316). The read (:8082) is then reached for `_openClass === 'xstock_spot'` when `_live.live` is false; it sees `_live.reason`, unaffected by the verdict. (In `getDepthSnapshot` every xStock return carries a `verdict`, depth-source.ts:173/197/207, so only crypto lacks it, and crypto does not enter this xStock-only block; the code would not stop a verdict-less xStock snapshot.)

## B22
site server/services/signal-orchestrator.ts:807 · function buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
absent input: grid tick · asset class shared
site: `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);`
read server/services/signal-orchestrator.ts:849 `_gridReject(_decision.reason);`
ANSWER: The site does not test the tick; an absent tick arrives in `_r` as a failed rounding with `grid_unknown` (server/core/calculations/venue-price-grid.ts:292), after the shape checks. derived-grid class (xstock_spot / xstock_perp), well-formed triple: not reached: server/services/signal-orchestrator.ts:808 `if (_decision.action === 'passthrough') {` takes the passthrough branch and skips `} else if (_decision.action === 'reject') {` (:838), where the read sits | published-grid class (e.g. crypto), well-formed triple: reached; the read sees `_decision.reason` = `grid_unknown`, or `venue_pairs_service_unready` when provenance is `service_unready` | any class with a badly shaped or invalid triple: reached; the shape reason is returned before the tick is looked at, so the read sees that reason.

## B23
site server/services/fx5-scanner.ts:716 · function scanMode @ server/services/fx5-scanner.ts:654
absent input: pattern filter row / fields · asset class crypto
site: `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi`
read server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',`
ANSWER: row missing: reached | row present with null fields: reached. Missing row: server/services/fx5-scanner.ts:721 only logs and `activePatternGlobalFilters` becomes `undefined`; null fields become NaN/undefined (:724-744). The read at :750 sees values unaffected by the pattern row (`isPassiveLearningMode`, `mode`, `filters`).

## B24
site server/services/active-execution-engine.ts:5989 · function _closePositionBody @ server/services/active-execution-engine.ts:5812
absent input: depth config / fee · asset class shared
site: `console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} maker leg: `
read server/services/active-execution-engine.ts:6016 `console.warn(`[#961][RAW_EXIT_HELD] pos=${positionId} symbol=${position.symbol} reason=${grade.reason} attempt`
ANSWER: The site is the maker-leg fee catch; it does not test the depth config. fee absent: not reached: server/services/active-execution-engine.ts:5991 `return;` | depth config absent: the maker leg never consults it, and the read at :6016 is in the `else` (taker) arm of `if (options?.makerExitFill)`, so from the maker leg it is not reached: server/services/active-execution-engine.ts:5999 `} else {` is the end of the maker branch, and control there skips the whole block that holds :6016.

## B25
site server/core/rtb/rtb-price-retirement.ts:56 · function decideRetirement @ server/core/rtb/rtb-price-retirement.ts:43
absent input: live ask · asset class shared
site: `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };`
read server/core/rtb/rtb-price-retirement.ts:65 `const passes = input.prior && input.prior.reason === refusal ? input.prior.passes + 1 : 1;`
ANSWER: not reached: server/core/rtb/rtb-price-retirement.ts:56 `if (!input.ask.ok) return { decision: { action: 'unpriced', reason: input.ask.reason }, nextBreach: null };` (or :53 `return` for an unsupported class before it).
