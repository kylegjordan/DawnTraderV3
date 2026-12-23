# OBJ-5 chain trace at the pin (B-MECHANICS-AUDIT, first pass)

**Commit `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. THIS IS A HELPER'S LEAD, not a verified finding. Every hop status is PROVISIONAL. No verdicts on whether anything is right, wrong or unused.**

Method: static read of the detached checkout only (no database, server or runtime). Read by section and by grep, not whole files. A search that returned nothing is not proof of absence.

Absent-input tags (the first tag in the Tag column):
- **THROWS** = raises.
- **REFUSES** = drops, skips or holds without raising (logged and/or counted). This fourth tag is added because most guards are neither a throw, a pass-through nor a substitute.
- **PASSES** = the absence travels on into the named field.
- **SUBSTITUTES** = a stand-in value is used (quoted).

Path abbreviations: `orch` = server/services/signal-orchestrator.ts; `aee` = server/services/active-execution-engine.ts; `rtb` = server/core/rtb/ready_to_buy_service.ts; `mce` = server/services/market-context-engine.ts; `xsEval` = server/asset_classes/xstock_spot/eval-cycle.ts; `xsDisp` = server/asset_classes/xstock_spot/active-dispatch.ts.

## 1. crypto_spot

### C1. FX5 scanner to survivor pool (PROVISIONAL)
`server/services/fx5-scanner.ts:654` `private async scanMode(mode: 'paper' | 'live')`; universe `server/services/market-scanner.ts:551-562`; pool write `fx5-scanner.ts:1408` `activeFilterPool.addSurvivors(mode, familyQualifiedUnion)` and `:1412` `addPatternPoolSurvivors`.
Hands on: symbol, price, volume24h, dailyRange, dbsScore/Category/Slope, di, pool, `assetClass: 'crypto_spot'` (`active-filter-pool.ts:347`), 5-minute TTL.

| id | absent input | Tag | behaviour, quoted |
|---|---|---|---|
| C1.1 | active_quant filter row | REFUSES | `No filters found for active_quant, skipping scan` / `return null` (fx5-scanner.ts:658-662) |
| C1.2 | system context read fails | SUBSTITUTES | `contextFailed ? false : !(earlyContext?.isEngineActive ?? true)` (:700): treated as not passive |
| C1.3 | pattern filter fields | PASSES | `parseFloat(patternDbRow.minVolume ?? 'NaN')` (:725-739): NaN carried into the pattern filters |
| C1.4 | strong-trend filter fields | SUBSTITUTES | `parseFloat(strongTrendDbRow.minVolume \|\| '250000')`, and `'0.01'`, `'1.50'`, `?? 21`, `'50000000'` (:805-811) |
| C1.5 | survivor DBS / ATR | SUBSTITUTES | `survivorAny.dbsScore ?? 0`, `?? 'NEUTRAL'`, `?? 0`, `atr ?? 0` (:1077-1080). Which consumer this block feeds was not traced |
| C1.6 | LQ / VolNoise / DI at family IMF | SUBSTITUTES | `s.LQ ?? 0`, `s.VolNoise ?? 1`, `s.DI ?? 50` (:1335-1337) |
| C1.7 | unparseable or non-admitted quote | REFUSES | `return 'symbol_unparseable'` (active-filter-pool.ts quoteRefusalReason) |
| C1.8 | DBS / DI on a survivor at pool write | PASSES | `dbsScore: survivor.dbsScore` ... `di: survivor.DI` (active-filter-pool.ts:348-352) |
| C1.9 | pattern survivor price / volume | SUBSTITUTES | `currentPrice: s.currentPrice ?? 0`, `volume24h ?? 0` (fx5-scanner.ts:1414-1416) |

### C2. Generation: pool to strategy / pattern signal (PROVISIONAL)
`orch:2299` `evaluateMarket`; `orch:2785` `evaluateSymbol`; MCE `orch:2889`; pattern loop `orch:~2543-2750`.
Hands on: symbol, strategy, entry/stop/target, confidence, metadata; SizingContext {portfolioValue, guardrails, mode, assetClass, atr, regime, pairDbs*}.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C2.1 | VN veto threshold | SUBSTITUTES | `parseFloat(activeQuantFilters?.vnMax ?? '0.93')` |
| C2.2 | money held | REFUSES | `scanOutcome = 'money_held_unavailable'` ... `return` (non-MoneyHeld errors rethrow) |
| C2.3 | empty FX5 pool | REFUSES | `Skipping signal generation – no FX5 survivors` |
| C2.4 | bars under 20 (quant) / 10 (pattern) | REFUSES | `return signals` / `continue` |
| C2.5 | cached price | REFUSES | `if (!rawPrice \|\| rawPrice === 0)` ... `return signals` |
| C2.6 | 24h volume | SUBSTITUTES | `cachedPrice?.volume24h \|\| 0` |
| C2.7 | pool DBS (crypto) | THROWS | `mce:1300` `[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violation.` Orchestrator passes `undefined` when the pool entry lacks dbsScore (orch:2870). The per-symbol catch around the call was not read here |
| C2.8 | DBS category / slope | SUBSTITUTES | `\|\| 'NEUTRAL'` (orch:2872); `propagatedDbs?.slope ?? 0` (mce ~:1380) |
| C2.9 | macro / regime config | THROWS | `[B67.1] macro context not initialized`, `[B67.3.5] regime config not initialized` |
| C2.10 | settings sma length | SUBSTITUTES | `settings.smaLength \|\| 20`; `settings` is a literal in code (`smaLength: 20`, `riskPerTradePercent: 2.0`, `dailyLossLimitPercent: 10.0`) |
| C2.11 | pattern ATR (absent, 0, NaN) | REFUSES | `usableAtrOrCount` returns null, `outcome: 'atr_refused'` |
| C2.12 | no strategy consumes the pattern in this regime | REFUSES | `if (!consuming) continue;`. The emitted strategy is `consuming.strategy` (canonical), no `pattern_*` name |
| C2.13 | pattern confidence | SUBSTITUTES | `tradeSignal.confidence ?? patternSig.strength` |
| C2.14 | pattern DNA fields | SUBSTITUTES | `parentHigh ?? (... : 0)`, `compressionRatio ?? 0.5`, `engulfRatio ?? 1.0` (orch:3385-3400) |
| C2.15 | ATR on the quant path | PASSES | `sizingContext.atr = mceContext.indicators.atr` (orch:3123). `mce:1745` `atrOrZero` turns "no ATR" into 0 |
| C2.16 | pair DBS / regime carriers | PASSES | `orchestratorDbs?.score ?? undefined` |
| C2.17 | entry/stop/target/confidence invalid on the final signal | REFUSES | `validateStrategySignal` (orch:3844-3860). Applies to signals returned to the loop, after the queue write |

### C3. Levels, sizing, scoring, maker/taker (PROVISIONAL)
`orch:639` `buildSizedSignalForStrategy`; sizing `orch:961`; metrics `:1014`; maker/taker `:1223`.
Hands on: sided entry/stop/target (crypto), quantity, notional, confidence, finalScore, regimeWeight, di/dbs at queue, chosenEntryMode, chosenNetEv.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C3.1 | raw signal | REFUSES | `if (!rawSignal) return null;` |
| C3.2 | touch quote / level stamp / knobs (crypto) | REFUSES | `_cbRefuse(...)` with a `level_<reason>` count; no midpoint fallback |
| C3.3 | venue grid tick | REFUSES | `decideGridAction` path returns null (orch:807-902) |
| C3.4 | stamped assetClass | THROWS | `[P19-B4a][STAMP_MISSING] sizingContext.assetClass absent on the active build path` (orch:917) |
| C3.5 | sizing guardrails / price / stop | REFUSES | `refusing signal, no fallback substitution` (active-position-sizing.ts), then `sizing_zero` |
| C3.6 | MCE regime inputs | REFUSES | `signal DROPPED rather than scored on a substituted constant` (orch:996-1010) |
| C3.7 | volatility | SUBSTITUTES | `signal.volatility ?? estimateVolatility(high24h, low24h, entry)` (quality_index.ts ~:270); then `?? 0.3` at orch:1365 |
| C3.8 | trendStrength | SUBSTITUTES | literal `trendStrength: 0.5` in sqeInput and queue input |
| C3.9 | stability inputs | SUBSTITUTES | `extendedMetrics.confidence \|\| 0.5` (orch:1135) |
| C3.10 | FX5 DI / DBS at queue (symbol left the pool) | PASSES | `diAtQueue: fx5Data?.di ?? null`, `dbsScoreAtQueue: ... ?? null`; `volume24h: ... ?? null` |
| C3.11 | pair DBS category for telemetry | SUBSTITUTES | `?? 'UNKNOWN'` (orch:1080) |
| C3.12 | hybridScore | SUBSTITUTES | `(rawSignal as any).hybridScore ?? extendedMetrics.confidence` |
| C3.13 | signalType | SUBSTITUTES | `\|\| rawSignal.metadata?.signalType \|\| 'QUANT'` |
| C3.14 | max holding | SUBSTITUTES | `DEFAULT_MAX_HOLDING_MS` (24 h) on unresolved or cold cache (strategy-engine.ts:86-88) |
| C3.15 | ATR at the target gate | REFUSES | `marketContext?.atr ?? sizingContext.atr`, `atr: _b2Atr ?? NaN`, drop `invalid_atr` (orch:1641-1660). This sits after the SQE |
| C3.16 | maker-entry stamp on a sided triple | REFUSES | `LEVEL_GEOMETRY_STAMP_MALFORMED` |
| C3.17 | cost measurement (crypto spread/slippage) | SUBSTITUTES | cache seed on miss (`getOrSetCostMetrics`, cost-model.ts ~:233); fee read is required |

### C4. SQE, exploration lane, RTB admission (PROVISIONAL)
`orch:1388`; `server/core/filters/signal_quality_evaluator.ts`; `rtb:2738` `queueSQESignal`; write `rtb:3048` `storage.upsertRtbSignal`.
Hands on: `rtb_signals` row (prices as strings, quantity, notional, confidence, risk, expectedReturn, metadata, assetClass, diAtQueue, dbsScoreAtQueue, chosenEntryMode, entryFillPolicy, chosenNetEv).

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C4.1 | chosenNetEv | REFUSES | `NetEVMissing: no finite net expectancy supplied ... refused, never assumed` (SQE:525) |
| C4.2 | finalScore / regimeWeight | SUBSTITUTES | `input.finalScore ?? 0`, `input.regimeWeight ?? 0`, with an explicit check following (SQE:480-490) |
| C4.3 | target not above entry | REFUSES | `InvalidTarget: plan target ... is absent` (SQE:351) |
| C4.4 | live price for EntryWindow | PASSES | `priced: {ok:false, reason}` carried; SQE outcome `skip_price_refused` |
| C4.5 | score thresholds in screener row | SUBSTITUTES | `parseFloat(filters.finalScoreMin \|\| String(mcDefaults.minFinalScore))` (SQE:236-237) |
| C4.6 | assetClass at queue | THROWS | `[B79.0n.RTB][STAMP_MISSING] queueSQESignal requires a stamped assetClass`; also `STAMP_INVALID` |
| C4.7 | mode / fill policy / EV snapshot | THROWS | `[B-CLASS-LEG-FILL-MODE][SNAPSHOT_INVALID]` |
| C4.8 | any throw above | REFUSES | caller `.catch` calls `recordQueueFailure` (orch:1793) |
| C4.9 | cooldown constant or query fails | SUBSTITUTES | `guard errored (queue proceeds — churn hygiene, not a safety gate)` |
| C4.10 | target / quantity / notional | PASSES | `input.targetPrice?.toString()`, `quantity?.toString()` |

### C5. RTB refresh / re-rank, TCL (PROVISIONAL)
`server/services/rtb-refresh-service.ts:536`; `rtb:945` `refreshAndRank`; re-SQE `rtb:1291`; `server/services/rtb-retirement-ask.ts`; `rtb:2430` `getRankedSignals`; `server/core/rtb/tcl_watchdog.ts:181`.
Hands on: updated rows; ranked list; `isActive(mode)` flag.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C5.1 | stored confidence | SUBSTITUTES | `parseFloat(signal.confidence \|\| '0.5')` |
| C5.2 | finalScore / regimeWeight / trendStrength metadata | SUBSTITUTES | `?? parseFloat(signal.finalScore \|\| '0.5')`, `?? 0.5`, `trendStrength ?? 0.5` |
| C5.3 | live ask | PASSES | `asks?.get(...) ?? { ok: false, reason: 'ask_not_supplied' }`; `consecutiveUnpricedPasses` incremented |
| C5.4 | refreshed regime inputs | REFUSES | `Not scored on a substituted constant, and NOT deleted` |
| C5.5 | refresh row throws | REFUSES | `SIGNAL_PROCESS_ERROR`, row pushed to `bulkDeletes` (row deleted) |
| C5.6 | entry/stop at geometry floor | REFUSES | `passesGeometryFloor` returns false, row left out of ranking |
| C5.7 | atr at geometry floor | SUBSTITUTES | `atr = null`, floor computed without ATR |
| C5.8 | target or class at rank | SUBSTITUTES | `r: -Infinity` |
| C5.9 | diAtQueue / dbs at rank | PASSES | `undefined` into the EV kernel, which applies C7.2 defaults |
| C5.10 | TCL: pool below threshold | REFUSES | stays inactive; `tcl_watchdog.ts` has 1 line matching assetClass/asset_class (grep count) |

### C6. Promotion / claim (PROVISIONAL)
`aee:7053` `checkRtbPromotion`; ranked read `:7111`; `rtb:1844` `promoteSignal`; `executePromotedSignal` (~aee:7500-7605).
Hands on: StrategySignal {entry, stop, target, confidence, quantity, estimatedValue, signalId, diAtQueue, dbsScoreAtQueue, chosenEntryMode, chosenNetEv, takerNetEv, metadata + rtbQueueId/queuedAt}.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C6.1 | class stamp at AMR re-check | PASSES | logged; AMR re-check not run; refused later at processSignal |
| C6.2 | AMR gate error | SUBSTITUTES | `AMR gate error (promotion continues)` |
| C6.3 | signal notional | SUBSTITUTES | `_signalNotional ?? bufferedTradeNotional(...)` (aee:7288), used for pre-claim caps |
| C6.4 | finalScore | SUBSTITUTES | `parseFloat(signal.finalScore \|\| '0')` (aee:7238) |
| C6.5 | plan-age setting | REFUSES | `'plan_age_unresolved'`, row stays queued |
| C6.6 | target | REFUSES | `INVALID_TARGET` (aee:7525) |
| C6.7 | quantity / notional | PASSES | `undefined` to processSignal |

### C7. AMR and open gates (PROVISIONAL)
`aee:9232` `processSignal`; AMR `:9384`; `executeSimulatedTrade` `:7618`; `_evaluateOpenDepthGate` `:1172`, called `:8054`.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C7.1 | confidence at AMR and floor shadow | SUBSTITUTES | `signalMetadata.regimeConfidence \|\| signal.confidence \|\| 0.5` |
| C7.2 | DI / VolNoise in EV kernel | SUBSTITUTES | `DI = DI ?? 50; VolNoise = VolNoise ?? 0.3;` (expectancy.ts:566-567) |
| C7.3 | class stamp | REFUSES | `STAMP_MISSING`, not re-derived |
| C7.4 | stability metadata | SUBSTITUTES | `driftScore \|\| 0.5`, `volZ \|\| 0`, `regimeConfidence \|\| 0.5` |
| C7.5 | AMR mode / overlay | SUBSTITUTES | multipliers `?? 1` for position size, stop and target distance |
| C7.6 | open-position count | PASSES | `slot gate skips this signal` |
| C7.7 | decision snapshot | REFUSES | `POLICY_SNAPSHOT_MISSING` |
| C7.8 | quantity | REFUSES | `signal.quantity ?? 0`, then `unsized at execution ... refused, not re-sized` |
| C7.9 | depth config / book / verdict | REFUSES | `depth_gate_config_missing`, `no_book`, `insufficient_depth`, `depth_verdict` |
| C7.10 | maker entry stamp | SUBSTITUTES | `makerEntryOf(signal.metadata) ?? signal.entryPrice` (the maker limit) |

### C8. Open / fill / booking (PROVISIONAL)
`aee:8316` `this.orderPlacer.openOrder`; `server/services/execution/order-placer.ts`; `createClosedTrade` `aee:8682`; `createActiveOpenPosition` `aee:8811`.
Hands on: position and open closed_trades row: entryPrice (= fill, `aee:8258` maker limit / `:8358` `_openFill.fillPrice`), quantity, entryFee, assetClass, strategyName, mode, sourcePool, signalType, patternType, calibrationEpoch, metadata stamps.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C8.1 | ask book | REFUSES | `{ status: 'rejected', reason: 'no_ask_book_for_open' }` |
| C8.2 | fee row | REFUSES | `FeeUnpricedError` caught, `FEE_UNPRICED`; other errors rethrow |
| C8.3 | partial book | SUBSTITUTES | `quantity = _openFill.fillQty` (position takes the filled size) |
| C8.4 | per-class target gate row | PASSES | `_entryFloor` unset inside try; logged `floor=n/a` |
| C8.5 | signalType / patternType | SUBSTITUTES | `sigMeta.signalType \|\| 'QUANT'`; `patternType \|\| null` |
| C8.6 | sourcePool | PASSES | `\|\| null` |
| C8.7 | ATR | PASSES | `atrAtOpenStamp` writes no key when not positive (atr-record.ts:51-54); `atr_provenance: 'missing'` |
| C8.8 | DI / VolNoise at open | SUBSTITUTES | `stampInput(..., 50).used`, `stampInput(..., 0.3).used`, with `*_provenance: 'defaulted'` |
| C8.9 | MCE context at open | PASSES | `regimeAtOpen: _b67_2_1_ctx?.regime.regime ?? null` (aee:8919); confidence-raw/modulated/phase null likewise |
| C8.10 | calibration epoch | THROWS | `getCalibrationEpoch` in `storage.ts:3366` (comment: cold cache or missing row throws; function body not read) |

### C9. TEC exit / trailing / stops (PROVISIONAL)
`aee:2192` interval; `:3317` `checkOpenPositions`; `:4445` `checkExitConditions`; `selectExitTrigger` `server/core/trading/exit-trigger.ts:69`; `server/services/tec-evaluator.ts:278`.
Hands on: exit condition {type, price, reason}, priceSource, provenance.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C9.1 | positions read fails (outage) | SUBSTITUTES | last good list `_outageFallbackPositions`; other errors rethrow |
| C9.2 | class stamp on position | REFUSES | skip and escalate (aee ~:3480) |
| C9.3 | bid (crypto trigger) | REFUSES | `price: null, basis: 'none'`, then `no_transactable_side` |
| C9.4 | current price | REFUSES | `no_usable_mark`; past maxHold returns `stale_timeout` with `exitPrice: input.entryPrice` (paper passes `maxHoldMs: Infinity`) |
| C9.5 | stopLoss / takeProfit on row | SUBSTITUTES | `stopPrice: stopLoss ?? -Infinity`, `targetPrice: takeProfit ?? Infinity` |
| C9.6 | atr_at_open | SUBSTITUTES | `readMeasuredOr(metadata?.atr_at_open, 0)` (aee:5016); 0 takes the hard stop/target floor (tec-evaluator `[ATR_FLOOR]`) |
| C9.7 | DI / VolNoise in trailing | SUBSTITUTES | `input.DI ?? 50`, `input.volNoise ?? 0.3` |
| C9.8 | TEC per-class config row | THROWS | `[TEC_MISSING_PER_CLASS_ROW]` (trailing-exit-controller.ts:431) |
| C9.9 | maxHoldingMs metadata | PASSES | undefined: max-hold branch not entered (aee:5551-5561) |

### C10. Close, trade record, cooldown, telemetry (PROVISIONAL)
`aee:5812` `_closePositionBody`; `closeOrder` `order-placer.ts`; `updateClosedTrade` `aee:6638`; `emitTradeClosed` `:6955`; `server/services/trade-safety.ts:236` cooldown; `server/services/daily-loss-budget.ts:165-200`.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| C10.1 | class on position | REFUSES | `_refuseUnresolvedRecord` (position stays open) |
| C10.2 | bids at close | REFUSES | `cold_book`, position stays open |
| C10.3 | bids at close, flatten or outage capture | SUBSTITUTES | `referenceFillPrice(coldBookReferencePrice, penaltyBps)`, reference = `_isFlatten ? exitPrice : _outageCap.price` |
| C10.4 | book depth short of quantity | SUBSTITUTES | `closeFillFull(quantity, bids, penaltyBps)` extrapolates the remainder (`extrapolatedQty`) |
| C10.5 | depth config / fee | REFUSES | `no_depth_config`; `CLOSE][FEE_UNPRICED] ... position left OPEN` |
| C10.6 | entry fee / slippage on position | SUBSTITUTES | taken from the trade record (`fees`, `slippage`), else `_refuseMissingEntryCost` |
| C10.7 | intendedEntryPrice | SUBSTITUTES | `: avgPrice; // Fallback for old positions` |
| C10.8 | priceSource | SUBSTITUTES | `priceSource ?? 'unknown'` |
| C10.9 | strategyName in events | SUBSTITUTES | `position.strategyName \|\| 'unknown'` |
| C10.10 | close record row | REFUSES | `updateClosedTrade` returns none: book nothing, emit no learning |
| C10.11 | regimeAtOpen | REFUSES | learning write skipped with reason (aee:6736-6775) |
| C10.12 | cooldown guardrail row or value | SUBSTITUTES | returns `ok: true` (trade-safety.ts:246-255) |
| C10.13 | guardrails row at daily-loss | PASSES | `if (!guardrails) return null;` no verdict |

## 2. xstock_spot (its own path; shared points cited)

### X1. Scanner to per-pair hand-off (PROVISIONAL)
`server/asset_classes/xstock_spot/scanner.ts:483` `runCycle`; `:850-872` DBS; `:947` `evaluateXstockPairForVTS(symbol, ohlc, price, volume24hUSD, 'paper', ...)`. No survivor pool.

| id | absent input | Tag | behaviour |
|---|---|---|---|
| X1.1 | DBS config constants | THROWS | `[B.4] missing xstock_spot module_constants directional_bias {...}` (scanner.ts ~:815-823) |
| X1.2 | ATR <= 0, short bars or no sector | PASSES | no `dbsBySymbol` entry, so `propagatedDbs` is undefined downstream |
| X1.3 | bid/ask spread, depth | SUBSTITUTES | `?? -1` sentinels (filters skip the depth gate) |
| X1.4 | 24h volume | SUBSTITUTES | `?? 0` |
| X1.5 | entry quote | PASSES | `enrich?.quote ?? null` |
| X1.6 | last bar close invalid | REFUSES | `continue`. The signal price basis here is `latestBar.close` |
| X1.7 | market closed | REFUSES | empty universe / `pairsFailedMarketHours` |

### X2. Generation, filters, scoring, VTS gates (PROVISIONAL)
`xsEval:331`; MCE `:416`; patterns `:505`; regime membership `:508`; DI `:435-438`; strategy detect `~:556-660`; levels `:699-701`; scoring `:712-719`; target gate `:777`; VTS register `~:1260-1300` (`atrAtOpen: mceContext.indicators.atr` `:1278`).

| id | absent input | Tag | behaviour |
|---|---|---|---|
| X2.1 | propagated DBS | SUBSTITUTES | `score: 0, category: 'NEUTRAL', sentinelZero: true` (mce ~:1318) |
| X2.2 | propagated DBS in detect indicators | PASSES | `dbsScore: propagatedDbs?.score` (detect-indicators.ts:31-33) |
| X2.3 | macro modifier | SUBSTITUTES | `: 1.0` on missing or throw (mce ~:1345) |
| X2.4 | MCE throws | REFUSES | `[EVAL_MCE_FAIL]`, `counters.errors++`, return |
| X2.5 | IMF DI | PASSES | `laneRealDi = imfResult.metrics.DI ?? undefined`; used by the VTS lane and NOT included in the active dispatch |
| X2.6 | regime has no strategies | REFUSES | `no strategies mapped` |
| X2.7 | pattern DNA fields | SUBSTITUTES | same `?? 0.5 / 1.0 / candle` set (xsEval:577-585) |
| X2.8 | adx / volatility | SUBSTITUTES | `(mceContext.raw as any)?.adx ?? 0`, `volatility ?? 0` into regimeScore/finalScore |
| X2.9 | ATR at target gate | REFUSES | MCE `atrOrZero` 0 gives `invalid_atr`, `continue` (xsEval:777-812) |
| X2.10 | measured spread | SUBSTITUTES | `spreadSource: 'static_fallback'` (cost-model.ts ~:251) |
| X2.11 | guarded ask / ask size (taker) | REFUSES | `taker_no_entry_ask`, `taker_entry_size_unknown`, then `continue` |
| X2.12 | per-pair throw | REFUSES | `[EVAL_PAIR_ERROR]` |

**Structural note (read at the pin):** `dispatchXstockActiveSignal` (`xsEval:1444`) sits after the VTS lane's `continue` exits (setup-hash dedupe `:695`, the gate rejects `~:783-1103`, booking refusals `:1136-1168`, `bookedQuantity` null). So an active xStock signal exists only when the VTS lane's gates let the lane reach that line. It does not depend on the VTS open succeeding (`if (tradeId)` comes after).

### X3. Active dispatch into the shared builder (PROVISIONAL)
`xsEval:1444-1470`; `xsDisp:170`; `orch:601` `dispatchExternalSignal`; then `buildSizedSignalForStrategy` (C3, C4 apply).
Fields handed: symbol, strategyKey, entry/stop/target (strategy plan), predictiveConfidence, signalType, sourcePool, levelSpec, `atr: mceContext.indicators?.atr` (`:1454`), high24h/low24h, regime, pairDbs*, entryLiquidity*.
**Not handed:** patternType, patternStrength, DI, VolNoise (xsDisp rawSignal metadata is a fixed list).

| id | absent input | Tag | behaviour |
|---|---|---|---|
| X3.1 | engine or class gate off, or no orchestrator | REFUSES | counted skips |
| X3.2 | fill-safety config | REFUSES | `_configClosedSkips++` |
| X3.3 | observed tick stale or cold | REFUSES | `DISPATCH_REFUSE` + alert |
| X3.4 | confidence outside [0,1] | THROWS | `predictiveConfidence ... out of [0,1]`, caught in the same function as `DISPATCH_ERR` |
| X3.5 | unknown strategy | THROWS | same catch. Alias `range_trade` to `'range_trading'` (`STRATEGY_ALIAS`), so the active label differs from the VTS label |
| X3.6 | money held | REFUSES | `XSTOCK_DISPATCH_REFUSED` |
| X3.7 | atr | PASSES | `marketContext.atr`; `sizingContext.atr` is not set, so target gate and metadata use `marketContext?.atr` |
| X3.8 | DI at queue (xStock not in FX5 pool) | PASSES | `diAtQueue: fx5Data?.di ?? null` is null; later C7.2 / C8.8 use 50 |
| X3.9 | DBS at queue | PASSES | `getCachedContext(...)?.directionalBias?.score` (60 s TTL; expired gives null) |

### X4. RTB, promotion, open, exit, close: the class-specific differences
Shared code C4-C10 applies. Differences found:

| id | point | Tag | behaviour |
|---|---|---|---|
| X4.1 | queue volume24h | PASSES | `input.assetClass === 'xstock_spot' ? null : ...` |
| X4.2 | refresh ask (no tick, cold, one-sided, no ask size, stale, implausible spread) | PASSES | `{ok:false, reason: 'xstock_*'}` (rtb-retirement-ask.ts) |
| X4.3 | sigma for staleness ceiling | SUBSTITUTES | `sigma?.sigmaRatePerSec ?? null`, ceiling lands on its floor |
| X4.4 | re-entry cooldown, hollow-book stop | SUBSTITUTES | `COALESCE(exit_book_state, '') = 'hollow'`: NULL rows keep blocking |
| X4.5 | open: venue transition pause / cold tick | REFUSES | `venue_transition_pause`, `cold_tick` (aee:1180-1200) |
| X4.6 | open: liveness gate | REFUSES | `LIVENESS_GATE` |
| X4.7 | exit: equity mark stale or cold, staleness knobs cold | REFUSES | price skip recorded (aee ~:3500-3600) |
| X4.8 | exit: hollow book | REFUSES | position holds (`book_state_yield_refused`) |
| X4.9 | exit: judged bid while armed | REFUSES | `no_bid_side`; when unarmed the trigger is the mark, `basis: 'mark'` (exit-trigger.ts:76-83) |
| X4.10 | exit: unarmed without off-reason | THROWS | `selectExitTrigger: an unarmed xStock trigger must name its off-reason` |
| X4.11 | close: replay/guard failure (paper xstock) | REFUSES | `guardedClose` paths leave the position open |

## 3. P19-B6.5 H1-H18 against the pin (PROVISIONAL)

| H | status | what differs / citation |
|---|---|---|
| H1 | MOVED | gate at `fx5-scanner.ts:548-566` and a second at `:1158` |
| H2 | CHANGED | universe now `market-scanner.ts:551-562` (tickers joined to `getTradablePairs`, no class filter seen in that block). `XSTOCK_SPOT_KRAKEN_COLLISIONS` moved to `shared/asset-classes.ts:533` and is larger (venue-grid-resolver.ts:134 comment says 32 entries). The 2026-06-17 empirical claim was not re-tested |
| H3 | CHANGED | pool population now keys on `cryptoActivePoolEligible` (`fx5-scanner.ts:1158-1164`) |
| H4 | MOVED | `crypto_spot` stamp at `active-filter-pool.ts:347,382,481` |
| H5 | CHANGED | stamp check now throws at `orch:917`; levels re-based on the touch for crypto; queue call `orch:1793` |
| H6 | CHANGED | SQE now refuses on missing/non-positive chosenNetEv and runs EntryWindow; the old `MIN_FINAL_SCORE` gate was not re-located (RTB comment calls the finalScore gate retired) |
| H7 | MOVED | `rtb:2738`; throws on absent stamp (same), plus snapshot and class-validity throws; upsert `:3048` |
| H8 | CHANGED | per-class re-check exists at queue admission (`rtb:2871`). grep for `isAssetClassActive` in rtb/, aee, rtb-refresh-service and orch found no other call at refresh or promotion |
| H9 | MOVED | watchdog `tcl_watchdog.ts:181-262`; capacity checks in `trade-safety.ts:~937-990` |
| H10 | CHANGED | class is stamp-only; no resolve fallback: missing stamp is `STAMP_MISSING` |
| H11 | MOVED | depth gate `aee:1172/8054`; placer `order-placer.ts`; fill `aee:8316`; the gate now serves both classes with extra xStock refusals |
| H12 | MOVED | `cost-model.ts:118-119` `getCachedNumberRequired('fee_model', ...)` |
| H13 | MOVED | hard-fail at `trailing-exit-controller.ts:420-471` |
| H14 | CHANGED | the ATR-zero case now has a hard stop/target floor (`tec-evaluator.ts`, `atrUnavailableForTrailing`) |
| H15 | CHANGED | `paper_sim_trades` replaced by `closed_trades`; row is created at OPEN with `assetClass: _tradeClass` and `mode`, and updated at close |
| H16 | CHANGED | cooldown reads `storage.getLastClosedAtForSymbol(mode, symbol, assetClass)` over closed_trades (`trade-safety.ts:283`, `storage.ts:4257`) |
| H17 | MOVED | `emitTradeClosed` `aee:6955`; exit-decision archive `aee:6346-6380` (not run without a class stamp, per comment) |
| H18 | CHANGED | paper reads `storage.getRealizedPnlSince(mode, windowStart)`; live still reads `getTrades` (`daily-loss-budget.ts:150-160`) |

Tally: CONFIRMED 0, MOVED 8 (H1, H4, H7, H9, H11, H12, H13, H17), CHANGED 10 (H2, H3, H5, H6, H8, H10, H14, H15, H16, H18), RETIRED 0. No hop was found unchanged in place; all line numbers from 2026-06-17 have drifted.

## 4. ACTIVE_PATH_FLOW.md section 5: stale points seen
- Line numbers drifted (examples in HOP_MAP_PIN section 2, "claims not matching"; not all re-checked here).
- HOP D to E's "one best signal per cycle" versus code that queues each passing candidate (`orch:1793`).
- HOP E to E is a STUB ("under active reconstruction"); `refreshAndRank` with live-ask retirement exists at `rtb:945`.
- HOP E to F says no class divergence: the open depth gate has xStock-only refusals (venue pause, cold tick, depth verdict) and a liveness gate.
- No hop text seen for: xStock active dispatch being downstream of VTS-lane gates (X2 note). Section 5 prose was not read line by line.

## 5. Not determined
- The catch around `evaluateSymbol` / `computeContext` on the crypto quant path (what happens to the DBS throw in C2.7). That is OBJ-4's ground.
- Individual strategy detectors, pattern recognizer, IMF/global/pattern filter internals, AMR gate internals, `checkGuardrailRisk` beyond cooldown, `getMoneyHeld`, `getDepthSnapshot`, `assessConsumptionFreshness`, maker-pending fill/drop paths, trailing state machine internals, VTS-gate lines between `xsEval:721` and `:1103` (seen by grep only).
- Live mode paths. Whether any configured row exists in the database (every SUBSTITUTES on a settings read may or may not ever fire).
- Line numbers marked `~` are from section reads or filtered output and need re-citing.
