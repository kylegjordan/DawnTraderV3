# R5 path cards · C04 · 19 anchors · 196 exits

## C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397
absent input: entry / stop / target / class · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `if (!Number.isFinite(p.entry) || !Number.isFinite(p.stop)) return { r: -Infinity, pwinFloored: false };`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2397 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2400 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:2403 return `return { r: -Infinity, pwinFloored: false };` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.8#2 server/core/rtb/ready_to_buy_service.ts:2417
absent input: entry / stop / target / class · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function rMultipleCore @ server/core/rtb/ready_to_buy_service.ts:2382
site: `let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:2422 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.10#2 server/core/rtb/tcl_watchdog.ts:104
absent input: pool below threshold · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/core/rtb/tcl_watchdog.ts:103
site: `if (state.isActive || state.failsafeDisabled) return;`
PATH: ___
  - E1 server/core/rtb/tcl_watchdog.ts:104 return `return;` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/tcl_watchdog.ts:116 fallthrough to function end `` · CLASS: ___ · R6: ___

## C5.10#3 server/core/rtb/tcl_watchdog.ts:203
absent input: pool below threshold · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkSignalThresholdLive @ server/core/rtb/tcl_watchdog.ts:181
site: `console.log(`[A3.R9.3][TCL] Pool count=${currentPoolSize} threshold=${TCL_SIGNAL_THRESHOLD}`);`
PATH: ___
  - E1 server/core/rtb/tcl_watchdog.ts:212 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.2#1 server/services/active-execution-engine.ts:7270
absent input: AMR gate error · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-5][RTB] AMR gate error (promotion continues): ${gateErr instanceof Error ? gateErr.message : `
PATH: ___
  - E1 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.3#1 server/services/active-execution-engine.ts:7285
absent input: signal notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const _gateClass = asValidAssetClass((signal.metadata as { assetClass?: unknown } | null | undefined)?.assetCl`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.4#1 server/services/active-execution-engine.ts:7238
absent input: finalScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `const finalScore = parseFloat(signal.finalScore || '0');`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7267 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7323 break `break;` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7325 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7330 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7339 break `break;` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7345 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7350 break `break;` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:7352 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:7362 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:7367 break `break;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:7398 return `return;` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.4#2 server/services/active-execution-engine.ts:7542
absent input: finalScore · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executePromotedSignal @ server/services/active-execution-engine.ts:7515
site: `const promotedSignal: StrategySignal = { symbol: signal.symbol, strategy: signal.strategy, type: 'LONG', entry`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7598 return `return await this.processSignal(promotedSignal, admittingRun);` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7605 return `return { opened: false, stage: 'OTHER', reason: `promoted_signal_exception: ${msg}`, attempted: enteredProcess` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7607 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.5#1 server/core/rtb/ready_to_buy_service.ts:1891
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function promoteSignal @ server/core/rtb/ready_to_buy_service.ts:1844
site: `_p11Limit = getCachedConstant('entry_gate', 'rtb_plan_max_age_ms', { exchange: '*', assetClass: _p11Class ?? '`
PATH: ___
  - E1 server/core/rtb/ready_to_buy_service.ts:1894 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E2 server/core/rtb/ready_to_buy_service.ts:1906 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E3 server/core/rtb/ready_to_buy_service.ts:1916 return `return 'stale_plan';` · CLASS: ___ · R6: ___
  - E4 server/core/rtb/ready_to_buy_service.ts:1926 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E5 server/core/rtb/ready_to_buy_service.ts:1938 return `return 'plan_age_unresolved';` · CLASS: ___ · R6: ___
  - E6 server/core/rtb/ready_to_buy_service.ts:1944 return `return 'unpriced';` · CLASS: ___ · R6: ___
  - E7 server/core/rtb/ready_to_buy_service.ts:1955 return `return 'promotion_setting_unresolved';` · CLASS: ___ · R6: ___
  - E8 server/core/rtb/ready_to_buy_service.ts:1969 return `return 'claimed';` · CLASS: ___ · R6: ___
  - E9 server/core/rtb/ready_to_buy_service.ts:1973 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function checkRtbPromotion @ server/services/active-execution-engine.ts:7053
site: `console.warn(`[B-RTB-REFRESH-LIVE-PRICE][CLAIM_REFUSED] ${signal.symbol}/${signal.strategy} id=${signal.id} ou`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7408 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7501 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.7#1 server/services/active-execution-engine.ts:7647
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logSignalGenerated({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entry`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E30 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E31 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E32 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E33 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E34 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E35 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E36 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C6.7#2 server/services/active-execution-engine.ts:7661
absent input: quantity / notional · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `aj19Diagnostic.logWouldBeTrade({ symbol: signal.symbol, strategy: signal.strategy, entryPrice: signal.entryPri`
PATH: ___
  - E1 server/services/active-execution-engine.ts:7671 return `return { opened: false, stage: 'DRY_RUN', reason: 'dry-run-no-guardrails' };` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:7784 return `return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:7795 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp before the EV gate — refus` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:7810 return `return { opened: false, stage: 'LEVEL_GEOMETRY_NOT_SIDED', reason: 'level_geometry_not_sided' };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:7898 return `return { opened: false, stage: 'POLICY_SNAPSHOT_MISSING', reason: 'decision snapshot missing mode, entry polic` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:7990 return `return { opened: false, stage: 'EV_REJECT', reason: _b72RejReason };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8033 return `return { opened: false, stage: 'SIZING_INVALID', reason: `unsized at execution (quantity=${signal.quantity})` ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8045 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at open — refused, not re-` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E28 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E29 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E30 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E31 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E32 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E33 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E34 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E35 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E36 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.1#1 server/services/active-execution-engine.ts:9390
absent input: confidence at AMR and floor shadow · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const gate = evaluateAmrGates({ assetClass: _amrClass, site: 'execution_entry', strategy: signal.strategy, sou`
PATH: ___
  - E1 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.1#2 server/services/active-execution-engine.ts:9399
absent input: confidence at AMR and floor shadow · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const signalConfidence = signalMetadata.regimeConfidence || signal.confidence || 0.5;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.2#1 server/core/calculations/expectancy.ts:557
absent input: DI / VolNoise · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
site: `if (tradeMeta.prices && tradeMeta.prices.length >= 3) { if (DI === undefined) { DI = calculateDirectionalInteg`
PATH: ___
  - E1 server/core/calculations/expectancy.ts:578 return `return { isTradeable: false, ev: 0, netEV: 0, rawEV: 0, friction: 0, score: 0, pWin: 0, pLoss: 0, meanCorrelat` · CLASS: ___ · R6: ___
  - E2 server/core/calculations/expectancy.ts:586 throw `throw new Error(`evaluateTradeExpectancy: levelGeometry must be 'mid' or 'sided', got ${String(tradeMeta.level` · CLASS: ___ · R6: ___
  - E3 server/core/calculations/expectancy.ts:653 return `return result;` · CLASS: ___ · R6: ___
  - E4 server/core/calculations/expectancy.ts:654 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.4#1 server/services/active-execution-engine.ts:9315
absent input: drift / volZ / regimeConfidence · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `const stabilityResult = computeGlobalStability( signalMetadata.driftScore || 0.5, signalMetadata.volZ || 0, si`
PATH: ___
  - E1 server/services/active-execution-engine.ts:9352 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at execution entry — refus` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.6#1 server/services/active-execution-engine.ts:9377
absent input: open-position count · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function processSignal @ server/services/active-execution-engine.ts:9232
site: `let _sameClassCount: number | undefined;`
PATH: ___
  - E1 server/services/active-execution-engine.ts:9395 return `return { opened: false, stage: 'OTHER', reason: `AMR execution-entry gate block: ${gate.blocks.map(b => b.gate` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:9486 return `return { opened: false, stage: 'SIZING_INVALID', reason: 'signal arrived unsized — sizing happens at signal bi` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:9507 return `return { ..._r, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:9515 return `return { opened: false, stage: 'OTHER', reason, attempted: i3.attempted };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:9517 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.9#1 server/services/active-execution-engine.ts:1178
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
site: `if (!config) return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', sna`
PATH: ___
  - E1 server/services/active-execution-engine.ts:1178 return `return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', snapshot: null, ` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:1186 return `return { pass: false, reason: `venue_transition_pause ${_vp.window}`, kind: 'venue_transition_pause', snapshot` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:1194 return `return { pass: false, reason: `depth_verdict bid=${snapshot.verdict.bid} ask=${snapshot.verdict.ask} crossed=$` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:1206 return `return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind, snapshot: null, warmthMaxAgeMs: null };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:1214 return `return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _a` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:1217 return `return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _age` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:1219 return `return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:1240 return `return { pass: false, reason: `one_sided_book ${bidWarmth.reason}`, kind: `one_sided_book:${bidWarmth.kind}`, ` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:1288 return `return { pass: false, reason: _why, kind: `hollow_book:${bs.result.decisive}`, snapshot, warmthMaxAgeMs: null,` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:1306 return `return { pass: false, reason: _why, kind: 'implausible_spread_entry', snapshot, warmthMaxAgeMs: null, ages: _a` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:1316 return `return { pass: true, reason: 'ok', snapshot, warmthMaxAgeMs: config.warmthMaxAgeMs };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:1317 fallthrough to function end `` · CLASS: ___ · R6: ___

## C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict · asset class shared
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
site: `if (!_gate.pass) { console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) $`
PATH: ___
  - E1 server/services/active-execution-engine.ts:8060 return `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed read` · CLASS: ___ · R6: ___
  - E2 server/services/active-execution-engine.ts:8086 return `return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstock` · CLASS: ___ · R6: ___
  - E3 server/services/active-execution-engine.ts:8123 return `return { opened: false, stage: 'MAKER_MARKETABLE_DROPPED', reason: 'maker marketable at placement; policy forb` · CLASS: ___ · R6: ___
  - E4 server/services/active-execution-engine.ts:8187 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };` · CLASS: ___ · R6: ___
  - E5 server/services/active-execution-engine.ts:8206 return `return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` }` · CLASS: ___ · R6: ___
  - E6 server/services/active-execution-engine.ts:8255 return `return { opened: false, stage: 'FILL_ECONOMICS', reason: why };` · CLASS: ___ · R6: ___
  - E7 server/services/active-execution-engine.ts:8268 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };` · CLASS: ___ · R6: ___
  - E8 server/services/active-execution-engine.ts:8275 return `return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);` · CLASS: ___ · R6: ___
  - E9 server/services/active-execution-engine.ts:8300 return `return { opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.k` · CLASS: ___ · R6: ___
  - E10 server/services/active-execution-engine.ts:8327 throw `throw feeErr;` · CLASS: ___ · R6: ___
  - E11 server/services/active-execution-engine.ts:8331 return `return { opened: false, stage: 'FEE_UNPRICED', reason: _why };` · CLASS: ___ · R6: ___
  - E12 server/services/active-execution-engine.ts:8336 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable boo` · CLASS: ___ · R6: ___
  - E13 server/services/active-execution-engine.ts:8342 return `return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };` · CLASS: ___ · R6: ___
  - E14 server/services/active-execution-engine.ts:8356 return `return { opened: false, stage: 'FILL_REJECTED', reason: 'filled quantity = 0' };` · CLASS: ___ · R6: ___
  - E15 server/services/active-execution-engine.ts:8458 return `return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };` · CLASS: ___ · R6: ___
  - E16 server/services/active-execution-engine.ts:8478 return `return { opened: false, stage: 'ENTRY_WINDOW', reason: _ewRefusal };` · CLASS: ___ · R6: ___
  - E17 server/services/active-execution-engine.ts:8487 return `return await this._refuseLevelAtFill(signal, _openClass, _levelRefusal, actualEntryPrice, _carriedStop, _carri` · CLASS: ___ · R6: ___
  - E18 server/services/active-execution-engine.ts:8491 return `return await this._refuseFillEconomics(signal, _openClass, 'taker', actualEntryPrice, _feT, { ...(_entryShadow` · CLASS: ___ · R6: ___
  - E19 server/services/active-execution-engine.ts:8563 return `return { opened: false, stage: 'DUP_POSITION', reason: `duplicate position (existingCount=${existingCount})` }` · CLASS: ___ · R6: ___
  - E20 server/services/active-execution-engine.ts:8632 return `return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused,` · CLASS: ___ · R6: ___
  - E21 server/services/active-execution-engine.ts:8679 return `return { opened: false, stage: 'ENGINE_STOPPING', reason };` · CLASS: ___ · R6: ___
  - E22 server/services/active-execution-engine.ts:8941 return `return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; or` · CLASS: ___ · R6: ___
  - E23 server/services/active-execution-engine.ts:9136 throw `throw e;` · CLASS: ___ · R6: ___
  - E24 server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: ___ · R6: ___
  - E25 server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: ___ · R6: ___
  - E26 server/services/active-execution-engine.ts:9173 return `return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };` · CLASS: ___ · R6: ___
  - E27 server/services/active-execution-engine.ts:9177 fallthrough to function end `` · CLASS: ___ · R6: ___
