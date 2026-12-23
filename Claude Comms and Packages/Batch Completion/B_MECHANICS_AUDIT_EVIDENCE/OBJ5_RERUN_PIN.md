# OBJ-5 chain trace re-run at the pin

**Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (clean checkout; `git status --porcelain` empty when the trace started).

**Method:** for each row of `OBJ5_CHAIN_TRACE_PIN.md` (sections 1 and 2) the cited code, or the code found by search, was opened and every branch taken when the input is absent was listed. Static reading only. Nothing was run. No judgement is made about whether any behaviour is intended.

**Arms:** `T:` throws. `P:` passes the absence on. `S:` substitutes (what, and where it is written). `R:` refuses (skip, hold or return; logs or counts). Arms are separated by `<br>`.

**Status:** `SAME` = the original row holds (missing line numbers added). `CORRECTED` = what changed is stated. `NOT FOUND` = none.

**Files (under `server/`):** fx5=`services/fx5-scanner.ts`; afp=`services/active-filter-pool.ts`; orch=`services/signal-orchestrator.ts`; mce=`services/market-context-engine.ts`; sqe=`core/filters/signal_quality_evaluator.ts`; rtb=`core/rtb/ready_to_buy_service.ts`; aee=`services/active-execution-engine.ts`; op=`services/execution/order-placer.ts`; tec=`services/tec-evaluator.ts`; xsScan=`asset_classes/xstock_spot/scanner.ts`; xsEval=`asset_classes/xstock_spot/eval-cycle.ts`; xsDisp=`asset_classes/xstock_spot/active-dispatch.ts`.

## 1. crypto_spot

### C1. FX5 scanner to survivor pool

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C1.1 | scan | active_quant filter row | crypto | fx5:658-662, 1806-1808 | R: row absent; warns, returns null<br>R: the read throws; outer catch logs `Scan error`, returns null | `return null;` | SAME (throw arm added; same outcome) |
| C1.2 | scan | system context | crypto | fx5:690-701 | S: read fails; passive=false; memory and log<br>S: context or `isEngineActive` null; `?? true`, so not passive; memory and log | `contextFailed ? false : !(earlyContext?.isEngineActive ?? true)` | CORRECTED: null-context arm added |
| C1.3 | scan | pattern filter row / fields | crypto | fx5:716-744 | R: row absent; `[B54][CRITICAL] ... Pattern path DISABLED`, filters undefined<br>P: field null; NaN carried into the pattern filters (memory); `excludeStablecoins` stays undefined | `const activePatternGlobalFilters = patternDbRow ? {` | CORRECTED: row-absent arm added |
| C1.4 | scan | strong-trend filter row / fields | crypto | fx5:803-816 | S: row present, field empty; `'250000'`, `'0.01'`, `'99999999.99'`, `'1.50'`, `21`, `'50000000'` handed to `collectAdaptiveBatch` (memory)<br>P: row absent; filters undefined, warns `DBS-aware pre-global routing DISABLED` | `minVolume: parseFloat(strongTrendDbRow.minVolume \|\| '250000')` | CORRECTED: row-absent arm added |
| C1.5 | classify | survivor DBS / ATR | crypto | fx5:1077-1100, 1326 | S: `dbsScore` undefined and `ohlcFull>=20` and ATR>0; computed value replaces it<br>S: otherwise, or compute throws (`[B63][DBS_FAIL]`); `0`, `'NEUTRAL'`, `0`, `0`; memory (classified survivors, used by family routing and written to the pool entry) | `let dbsScore = survivorAny.dbsScore ?? 0;` | CORRECTED: consumer traced (family routing, pool write); recompute and throw arms added |
| C1.6 | family IMF | LQ / VolNoise / DI | crypto | fx5:1335-1344 | S: field absent; `0`, `1`, `50` used in the threshold tests only<br>R: test fails; counted, `capturePreFilterReject` when engine active | `const di = s.DI ?? 50;` | SAME |
| C1.7 | pool write | symbol quote | crypto | afp:258-262, 319-323 | R: unparseable or non-admitted quote; skipped, logged, counted `refusedQuote` | `if (refusal) { ... refusedQuote++;` | SAME |
| C1.8 | pool write | DBS / DI on survivor | crypto | afp:346-354 | P: `dbsScore`, `di`, `pool` undefined are stored as is (memory)<br>S: `sourcePool` absent; `'quant-trend'` stored in the pool entry | `dbsScore: survivor.dbsScore,` | CORRECTED: `sourcePool` arm added |
| C1.9 | pattern pool | price / volume / range | crypto | fx5:1414-1416 | S: absent; `0`; memory (pattern pool entry) | `currentPrice: s.currentPrice ?? 0,` | SAME |

### C2. Generation: pool to strategy / pattern signal

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C2.1 | evaluateMarket | VN veto threshold | crypto | orch:2335, 2858-2859 | S: `vnMax` or row absent; `'0.93'`; memory and log<br>P: unparseable; NaN, the veto comparison never fires | `parseFloat(activeQuantFilters?.vnMax ?? '0.93')` | CORRECTED: NaN arm added |
| C2.2 | evaluateMarket | money held | crypto | orch:2407-2408 | R: `MoneyHeldUnavailable`; `scanOutcome` recorded, logs, returns<br>T: any other error rethrows | `if (!(e instanceof MoneyHeldUnavailable)) throw e;` | SAME |
| C2.3 | evaluateMarket | FX5 survivors | crypto | orch:2343 | R: none; warns, returns | `Skipping signal generation – no FX5 survivors` | SAME |
| C2.4 | OHLC | bars | crypto | orch:2557, 2811 | R: pattern path under 10; `continue`, silent<br>R: quant path under 20; returns signals, silent | `if (!ohlcData \|\| ohlcData.length < 10) continue;` | SAME |
| C2.5 | quant | cached price | crypto | orch:2818 | R: absent or 0; logs invalid price, returns | `const rawPrice = cachedPrice?.price \|\| 0;` | SAME |
| C2.6 | quant | 24h volume | crypto | orch:2564, 2819 | S: absent; `0` passed to `computeContext` (memory context), both paths | `cachedPrice?.volume24h \|\| 0` | SAME |
| C2.7 | MCE | pool DBS | crypto | mce:1271, 1300; orch:3790 | P: unexpired cached context for the symbol; returned before the check<br>T: otherwise `[B63][MCE]`; quant path caught at orch:3790 (logs, returns signals); pattern path counted `patternEvalErrors` (orch:2754) | `if (cached && cached.expiresAt > now) { return cached.context; }` | CORRECTED: cache arm and catch added |
| C2.8 | MCE | DBS category / slope | crypto | orch:2569, 2872; mce:1381 | S: category absent; `'NEUTRAL'`; memory context<br>S: slope absent; `0`; regime calculation input | `category: ((poolEntry as any).dbsCategory as string) \|\| 'NEUTRAL',` | SAME |
| C2.9 | MCE | macro / regime config | crypto | mce:1332-1372 | T: macro context null `[B67.1]`<br>T: regime config null `[B67.3.5]`<br>T: per-class regime lookbacks unresolved `[B.4]` (lines below 1381; not re-pinned) | `if (this.macroCachedContext === null) {` | CORRECTED: lookbacks arm added |
| C2.10 | settings | SMA length | crypto | orch:2391, 2889 | S: falsy; `20`; the settings object is a literal `smaLength: 20`, so the fallback is not reached | `settings.smaLength \|\| 20` | SAME |
| C2.11 | pattern | ATR | crypto | orch:2646-2647 | R: absent, 0 or NaN; counted `patternAtrDrops`, `continue` | `const atr = usableAtrOrCount(context.indicators?.atr, patternAtrDrops);` | SAME |
| C2.12 | pattern | consuming strategy | crypto | orch:2669 | R: none; `continue`, tallied by the resolver | `if (!consuming) {` | SAME |
| C2.13 | pattern | confidence | crypto | orch:2688 | S: absent; `patternSig.strength`; raw signal (memory, then whatever the builder writes) | `tradeSignal.confidence ?? patternSig.strength` | SAME |
| C2.14 | quant eval | pattern DNA fields | crypto | orch:3392-3400 | S: absent; candle value or `0`, `0.5`, `1.0`, `false`, `0`; strategy input (memory)<br>P: `aPointLow`, `bPointHigh` stay undefined<br>P: no matched pattern; null pattern input | `compressionRatio: bp.metadata?.compressionRatio ?? 0.5,` | CORRECTED: undefined-field and no-pattern arms added |
| C2.15 | quant | ATR | crypto | orch:3123, 2720; mce:1745 region | S: MCE has no ATR; `atrOrZero` gives 0 (function line not re-read)<br>P: 0 stamped on `sizingContext.atr` (memory) | `sizingContext.atr = mceContext.indicators.atr;` | SAME |
| C2.16 | carriers | pair DBS / regime | crypto | orch:3129-3130, 2707-2708 | P: undefined passed on | `orchestratorDbs?.score ?? undefined` | SAME |
| C2.17 | loop | entry / stop / target / confidence | crypto | orch:2458, 3844-3865 | R: invalid; warns, `continue` (not counted); the queue write has already been started | `const validation = this.validateStrategySignal(signal);` | SAME |

### C3. Levels, sizing, scoring, maker/taker

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C3.1 | builder | raw signal | shared | orch:646 | R: null; silent return | `if (!rawSignal) return null;` | SAME |
| C3.2 | crypto levels | quote / stamp / knobs | crypto | orch:669-706 | R: knobs throw, `knobs_unreadable`<br>R: no quote or level build not ok; `[8c][LEVEL_BUILD_REFUSED]`, counted `level_<reason>` | `if (!_cb.ok) return _cbRefuse(_cb.reason);` | SAME |
| C3.3 | venue grid | grid tick | shared | orch:805-901; `markets/venue-grid-resolver.ts`:194-219 | P: grid unknown and class is derived (xStock); unrounded, `metadata.gridAtBirth {resolved:false}` stamped, pass-through counted in memory<br>R: published class and grid absent or service unready; counted and logged<br>R: after rounding, stop distance fails; `stop_distance_after_rounding`<br>R: symbol not mappable; `unmappable_symbol` (orch:901) | `const _decision = decideGridAction(sizingContext.assetClass, _r, _grid.provenance);` | CORRECTED: pass-through arm (xStock) added |
| C3.4 | builder | stamped assetClass | shared | orch:916-920 | T: absent; `[P19-B4a][STAMP_MISSING]`; the grid block at 805-901 runs first and can refuse before this | `sizingContext.assetClass absent on the active build path` | CORRECTED: order noted |
| C3.5 | sizing | guardrails / price / stop / portfolio value | shared | `services/active-position-sizing.ts`:192-234; orch:983 | R: portfolio value, entry or stop invalid; zero size, logged<br>R: guardrail field invalid; logged and `recordSizingGuardrailReadFail`<br>R: builder counts `sizing_zero`, returns null | `rtbMetricsService.recordSizingGuardrailReadFail(field, mode);` | SAME |
| C3.6 | metrics | MCE regime inputs | shared | orch:1005, 1050 | R: inputs missing; `recordRegimeInputsMiss`, warns, null<br>R: `!extendedMetrics`; warns, null | `recordRegimeInputsMiss(rawSignal.symbol, ...)` | SAME |
| C3.7 | score | volatility | shared | `core/metrics/quality_index.ts`:270, 207-213; orch:1365, 1695 | S: signal volatility absent; `estimateVolatility`, which returns 0.3 when high/low missing (memory)<br>S: orchestrator `?? 0.3`; SQE input and queue input | `const volatility = signal.volatility ?? estimateVolatility(` | SAME |
| C3.8 | SQE input | trendStrength | shared | orch:1364, 1694 | S: literal `0.5` always (not conditional on absence); SQE input and queue input | `trendStrength: 0.5,` | SAME |
| C3.9 | stability | confidence, drift, volZ | shared | orch:1122-1137 | S: confidence falsy; `0.5`; stability result (memory)<br>P: the computation throws; `sqeRegimeStability` undefined | `computeGlobalStability(` | CORRECTED: throw arm added |
| C3.10 | at queue | FX5 DI / DBS / volume | shared | orch:1155-1180, 1701-1702; afp:739-741 | P: symbol not in the pool; `null`, written to `rtb_signals` `diAtQueue` / `dbsScoreAtQueue` / volume (xStock DBS comes from the MCE context) | `diAtQueue: fx5Data?.di ?? null,` | SAME |
| C3.11 | telemetry | pair DBS category | shared | orch:1079-1080 | S: absent or throws; `'UNKNOWN'`; telemetry event | `mceCtx?.directionalBias?.category ?? 'UNKNOWN'` | SAME |
| C3.12 | queue input | hybridScore | shared | orch:1692 | S: absent; `extendedMetrics.confidence`; queue input and DB row | `hybridScore ?? extendedMetrics.confidence` | SAME |
| C3.13 | queue input | signalType | shared | orch:1712 | S: absent; `'QUANT'`; queue input, then `metadata.signalType` in `rtb_signals` | `\|\| rawSignal.metadata?.signalType \|\| 'QUANT'` | SAME |
| C3.14 | stamp | max holding | shared | `services/strategy-engine.ts`:44, 66-92; orch:1622 | S: constant throws or non-finite; `DEFAULT_MAX_HOLDING_MS`; written `signal.metadata.maxHoldingMs`<br>T: stamp absent at the active build path; `[P19-B8.5f][MAXHOLD_STAMP_MISSING]` | `typeof resolved === 'number' && isFinite(resolved) ? resolved : DEFAULT_MAX_HOLDING_MS;` | CORRECTED: throw guard added |
| C3.15 | target gate | ATR | shared | orch:1641-1658 | S: `marketContext.atr` absent; `sizingContext.atr`, else `NaN`<br>R: gate not ok (`invalid_geometry`, then `rr_below_min`, then `invalid_atr`); logged and counted; after the SQE | `const _b2Atr = marketContext?.atr ?? sizingContext.atr;` | CORRECTED: refusal order added |
| C3.16 | level stamp | maker-entry stamp on sided triple | shared | orch:1219, 1311 | R: sided without recorded bid; warns `LEVEL_GEOMETRY_STAMP_MALFORMED`, counted, null<br>R: RR floor cannot be resolved; `level_rr_floor_unresolved` | `LEVEL_GEOMETRY_STAMP_MALFORMED` | CORRECTED: floor arm added |
| C3.17 | cost | crypto spread / slippage / fee | shared | `core/math/cost-model.ts`:81-83, 115-119, 214-254; `core/cache/cost-cache.ts`:175-197 | S: cache miss; `DEFAULT_SLIPPAGE` / `DEFAULT_SPREAD`; written into the cost cache (memory)<br>T: fee row unreadable; `getCachedNumberRequired` throws | `feeRateTaker: getCachedNumberRequired('fee_model', 'spot_taker_fee', key),` | CORRECTED: fee throw stated as an arm |

### C4. SQE, exploration lane, RTB admission

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C4.1 | SQE | chosenNetEv | shared | sqe:525-526, 743-745 | R: absent or non-finite; `NetEVMissing` failure (exploration lane applies only to net-EV-only failures) | `NetEVMissing: no finite net expectancy supplied` | SAME |
| C4.2 | SQE | finalScore / regimeWeight | shared | sqe:480-481, 513 | S: absent; `0`; evaluation memory and the shadow record<br>R: regimeWeight 0 below the minimum fails; finalScore is logged and shadow-recorded only | `const finalScore = input.finalScore ?? 0;` | CORRECTED: finalScore no longer refuses |
| C4.3 | SQE | plan entry / target | shared | sqe:341-352 | P: `planEntry` undefined; plan gates skipped<br>R: target absent or not above entry; `InvalidTarget` failure | `if (input.planEntry === undefined) return null;` | CORRECTED: planEntry arm added |
| C4.4 | SQE | live price for EntryWindow | shared | sqe:354-396 | P: no `priced`; `skip_no_price`, counted<br>P: price not ok; `skip_price_refused`, counted and logged, not refused<br>P: mode absent or stop invalid; skip outcome counted<br>R: window setting unresolved and not shadow; failure `settings_unresolved` | `else if (!input.priced.ok) outcome = 'skip_price_refused';` | CORRECTED: other arms added |
| C4.5 | SQE | score thresholds | shared | sqe:81, 203-247 | S: module constants throw; code mirror `SQE_DEFAULT_THRESHOLDS` (counter, warn)<br>S: screener field empty, row absent or read throws; module defaults; in-memory thresholds | `parseFloat(filters.finalScoreMin \|\| String(mcDefaults.minFinalScore))` | CORRECTED: mirror and row/throw arms added |
| C4.6 | queue | assetClass | shared | rtb:2765, 2775 | T: absent `STAMP_MISSING`; unknown `STAMP_INVALID` | `queueSQESignal requires a stamped assetClass` | SAME |
| C4.7 | queue | mode / fill policy / EV | shared | rtb:2785 | T: `SNAPSHOT_INVALID` | `requires an explicit mode, fill policy, and finite selected EV` | SAME |
| C4.8 | queue | any throw above | shared | orch:1793-1795; rtb:588-589 | R: `.catch`; `recordQueueFailure` counts and logs | `readyToBuyService.queueSQESignal(sqeSignalInput).catch(err => {` | SAME |
| C4.9 | cooldown | constant or query | shared | rtb:2896-2947 | P: constant throws or query fails; warns, queue proceeds<br>P: constant undefined, non-number or <=0; guard skipped, silent | `if (typeof _cooldownMin === 'number' && ... && _cooldownMin > 0) {` | CORRECTED: these pass the absence, no substitute; silent arm added |
| C4.10 | insert | target / quantity / notional | shared | rtb:2992-3048 | P: undefined or null stored<br>T: confidence, entry, stop, riskScore or profitRate absent; `.toString()` throws (inferred from the call shape) | `targetPrice: input.targetPrice?.toString(),` | CORRECTED: throw arm added |

### C5. RTB refresh / re-rank, TCL

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C5.1 | refresh | stored confidence | shared | rtb:1086, 1354 | S: absent; `0.5`; SQE input, and written to `rtb_signals.confidence` | `parseFloat(signal.confidence \|\| '0.5')` | CORRECTED: DB write added |
| C5.2 | refresh | finalScore / regimeWeight / trendStrength metadata | shared | rtb:1087, 1099, 1263, 1386 | S: finalScore from column or `0.5`; written `originalFinalScore` (DB)<br>S: `0.5` regimeWeight; refreshed score input<br>S: `0.5` trendStrength; SQE input | `metadata.finalScore ?? parseFloat(signal.finalScore \|\| '0.5')` | CORRECTED: sinks added |
| C5.3 | refresh | live ask | shared | rtb:1185, 1357-1358; `core/rtb/rtb-price-retirement.ts`:56 | P: `{ok:false, reason:'ask_not_supplied'}`; decision `unpriced`, not retired, `consecutiveUnpricedPasses` +1 written to DB | `?? { ok: false, reason: 'ask_not_supplied' }` | SAME |
| C5.4 | refresh | regime inputs | shared | rtb:1139 | R: null; warns, stays queued, not deleted | `if (refreshedRegimeWeight === null) {` | SAME |
| C5.5 | refresh | row processing throws | shared | rtb:1412, 1439 | R: `SIGNAL_PROCESS_ERROR`; row deleted through `bulkDeletes` | `await storage.deleteRtbSignalsByIds(bulkDeletes);` | SAME |
| C5.6 | ranking | entry / stop | shared | rtb:2292-2303, 2490-2504 | R: non-finite or below floor; left out of ranking, logged `[GEO_DROP]`, row kept | `return riskPrice >= rankRiskFloorPrice(entry, atr);` | SAME |
| C5.7 | ranking | ATR | shared | rtb:290, 2298-2302 | S: absent; `null`, floor computed without the ATR term (memory)<br>T: floor constants unreadable (`getCachedNumberRequired`) | `function rankRiskFloorPrice(entryPrice: number, atr: number \| null)` | CORRECTED: throw arm added |
| C5.8 | ranking | entry / stop / target / class | shared | rtb:2397-2403, 2417 | S: any absent; `r = -Infinity`, sorts last; shown as null<br>S: row class absent falls back to metadata class then caller class (rtb:2574, default `'crypto_spot'`, on the shadow-ranking path) | `if (!p.assetClass) return { r: -Infinity, pwinFloored: false };` | CORRECTED: entry/stop and class chain added |
| C5.9 | ranking | DI / DBS | shared | rtb:2405; `core/calculations/expectancy.ts`:556-567 | P: undefined into the kernel<br>S: kernel computes DI from prices if 3 or more, else `50`; VolNoise `0.3` | `evaluateTradeExpectancy(p.symbol, {` | CORRECTED: price-computed arm added |
| C5.10 | TCL | pool below threshold | shared | `core/rtb/tcl_watchdog.ts`:37-38, 104-115, 203-209 | R: below 15; not activated by count<br>S: failsafe activates TCL after 120 s whatever the count, unless disabled | `if (ticksElapsed >= TCL_FAILSAFE_SECONDS) {` | CORRECTED: failsafe arm added |

### C6. Promotion / claim

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C6.1 | promotion | class stamp at AMR re-check | shared | aee:7250-7254 | P: absent; logged, re-check not run; refused later at processSignal | `const _promoClass = asValidAssetClass(signal.metadata?.assetClass);` | SAME |
| C6.2 | promotion | AMR gate error | shared | aee:7270 | P: throws; warns, gate skipped | `AMR gate error (promotion continues)` | CORRECTED: passes; nothing is substituted |
| C6.3 | promotion | signal notional | shared | aee:7285-7288 | S: absent; `bufferedTradeNotional(...)`; pre-claim caps and park only | `_signalNotional ?? bufferedTradeNotional(` | SAME |
| C6.4 | promotion | finalScore | shared | aee:7238, 7542 | S: absent; `'0'`; log, and the StrategySignal `reason` string | `parseFloat(signal.finalScore \|\| '0')` | CORRECTED: second sink added |
| C6.5 | claim | plan-age and price-age settings | shared | rtb:1891-1943; aee:7402 | R: read throws, limit invalid or age unknown; `plan_age_unresolved`, logged, stays queued<br>P: setting row absent; that limit OFF, logged once per class<br>R: no recent priced pass; `unpriced`<br>R: claim not `claimed`; warns `CLAIM_REFUSED`, counted | `no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF` | CORRECTED: row-absent pass and price-age arms added |
| C6.6 | promotion | target | shared | aee:7526-7527 | R: invalid; `INVALID_TARGET`, logged, `attempted:false` | `stage: 'INVALID_TARGET'` | SAME |
| C6.7 | promotion | quantity / notional | shared | aee:7647, 7661 | P: undefined passed to processSignal (refused at C7.8) | `quantity: signal.quantity,` | SAME |

### C7. AMR and open gates

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C7.1 | processSignal | confidence at AMR and floor shadow | shared | aee:9390, 9399 | S: absent; `0.5`; gate input and shadow log | `signalMetadata.regimeConfidence \|\| signal.confidence \|\| 0.5` | SAME |
| C7.2 | EV kernel | DI / VolNoise | shared | `core/calculations/expectancy.ts`:556-567 | S: DI from prices when 3 or more exist<br>S: else DI `50`, VolNoise `0.3` (memory, flows into the EV result) | `DI = DI ?? 50;` | CORRECTED: price arm added |
| C7.3 | open | class stamp | shared | aee:9349-9352, 7793-7795, 8043-8045 | R: absent; `STAMP_MISSING`, logged, `recordOpenFailed` | `stage: 'STAMP_MISSING'` | SAME |
| C7.4 | stability | drift / volZ / regimeConfidence | shared | aee:9315-9317 | S: absent or 0; `0.5`, `0`, `0.5`; `signalAny.regimeStability` (memory) | `signalMetadata.driftScore \|\| 0.5,` | SAME |
| C7.5 | AMR | mode / overlay | shared | aee:9339, 9431-9455 | S: AMR null or read throws; `INTERIM_NO_POSTURE_MODE`, overlay null; `strategyMode` stamped on the signal<br>S: multipliers `?? 1`; stop, target, quantity, estimatedValue on the signal (flow to DB rows) | `signalAny.quantity = originalQty * (modeOverlay?.positionSizeMultiplier ?? 1);` | CORRECTED: mode substitute and sinks added |
| C7.6 | AMR | open-position count | shared | aee:9377-9391 | P: fetch throws; count undefined, slot gate skips | `let _sameClassCount: number \| undefined;` | SAME |
| C7.7 | open | decision snapshot | shared | aee:7897-7898 | R: `POLICY_SNAPSHOT_MISSING`, logged, `recordOpenFailed` | `stage: 'POLICY_SNAPSHOT_MISSING'` | SAME |
| C7.8 | open | quantity | shared | aee:9460-9486, 8028-8033 | R: processSignal, no quantity and no estimated value; `recordAttempt`, `recordOpenFailed` `SIZING_INVALID`, system alert written<br>R: at execution, `signal.quantity ?? 0` <=0; `SIZING_INVALID`, counted | `let quantity: number = signal.quantity ?? 0;` | CORRECTED: first refusal site and alert added |
| C7.9 | depth gate | config / book / verdict | shared | aee:1178-1219, 8055-8061 | R: `depth_gate_config_missing`, `depth_verdict`, warmth kinds, `insufficient_depth`, xStock pause and `cold_tick`; warns, block recorded, `recordOpenFailed` `DEPTH_GATE` | `if (!config) return { pass: false, reason: 'depth_gate_config_missing'` | SAME |
| C7.10 | maker | maker entry stamp / best ask | shared | aee:8109-8133 | S: stamp absent; `signal.entryPrice` is the maker limit (order, closed_trades and position price if it rests or fills)<br>P: no best ask; treated as not marketable, order rests | `makerEntryOf(signal.metadata) ?? signal.entryPrice` | CORRECTED: best-ask arm added |

### C8. Open / fill / booking

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C8.1 | fill | ask book | shared | op:67, 71; aee:8334-8336 | R: rejected `no_ask_book_for_open` / `ask_book_unfillable`; `FILL_REJECTED`, logged, counted | `reason: 'no_ask_book_for_open'` | SAME |
| C8.2 | fill | fee row | shared | aee:1161, 8329-8331 | R: `FeeUnpricedError`; `FEE_UNPRICED`, counted<br>T: other errors rethrow | `stage: 'FEE_UNPRICED'` | SAME |
| C8.3 | fill | partial book | shared | aee:8350-8356 | S: filled quantity replaces requested; written to both records<br>R: filled 0; `FILL_REJECTED` | `quantity = _openFill.fillQty;` | CORRECTED: zero-fill arm added |
| C8.4 | fill | per-class target gate row | shared | aee:8281-8284, 8425 | P: throws; floor null, logged `floor=n/a`, `rrFloorUnresolved` recorded | `try { _entryFloor = getPerClassTargetGate(...).minRR; }` | SAME |
| C8.5 | booking | signalType / patternType | shared | aee:8586-8587, 8705, 8833 | S: `'QUANT'`; closed_trades and open position<br>P: patternType `null` | `const signalType = sigMeta.signalType \|\| 'QUANT';` | SAME |
| C8.6 | booking | sourcePool | shared | aee:8739, 8847 | P: `null` in both rows | `metadata?.sourcePool \|\| ... \|\| null` | SAME |
| C8.7 | booking | ATR | shared | `services/atr-record.ts`:51-53; aee:8877, 8889 | P: no key written; `atr_provenance: 'missing'` in position metadata | `return v === null ? {} : { atr_at_open: v };` | SAME |
| C8.8 | booking | DI / VolNoise | shared | aee:8883-8888; `services/input-provenance.ts`:28-35 | S: `50` / `0.3`, marked `defaulted`; open position metadata | `stampInput((signal as any)?.metadata?.VolNoise, 0.3).used` | SAME |
| C8.9 | booking | MCE context | shared | aee:8605-8622, 8919 | P: no class, engine or cache; `regimeAtOpen`, phase, confidences null in both rows | `regimeAtOpen: _b67_2_1_ctx?.regime.regime ?? null,` | SAME |
| C8.10 | booking | calibration epoch | shared | storage.ts:3366; `core/metrics/calibration-epoch.ts`:62-68 | T: constant cold, missing or not a whole number >=1 | `if (!Number.isFinite(epoch) \|\| !Number.isInteger(epoch) \|\| epoch < 1) {` | SAME (function body now read) |

### C9. TEC exit / trailing / stops

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C9.1 | monitor | positions read | shared | aee:3266-3273, 3325-3334 | T: non-connection errors rethrow<br>S: connection failure with an earlier good list; that list (memory)<br>R: connection failure with no earlier list; null, the cycle returns, logged | `positionsReadFailed = true;` | CORRECTED: no-earlier-list arm added |
| C9.2 | monitor | class stamp on position | shared | aee:3505-3507, 1468-1479, 5032 | R: skip `stamp_missing`; logged, escalates once with an alert<br>T: `checkExitConditions` with stop or target and no class `[TEC_PE_MISSING_ASSET_CLASS]` | `await this._recordPriceSkip(position, 'stamp_missing');` | CORRECTED: cited line was about 27 lines off; throw arm added |
| C9.3 | trigger | bid | crypto | `core/trading/exit-trigger.ts`:74; tec:336-345; aee:5367 | R: price null, basis none; `no_transactable_side`, counted, streak alert | `: { price: null, basis: 'none', reason: input.bidRefusal ?? 'no_bid_side' };` | SAME |
| C9.4 | evaluate | current price | shared | tec:285-303; aee:5173-5174, 5455 | R: `no_usable_mark`, counted<br>S: past max hold, `stale_timeout` with exit price = entry price (not reachable from paper, which passes `maxHoldMs: Infinity`) | `maxHoldMs: Infinity, // disable global timeout branch here` | SAME |
| C9.5 | evaluate | stopLoss / takeProfit | shared | aee:5020, 5079-5080, 5163-5164 | S: one absent; `-Infinity` / `Infinity` evaluator input<br>P: both absent; neither evaluator runs, max-hold still checked | `if (stopLoss !== null \|\| takeProfit !== null) {` | CORRECTED: both-absent arm added |
| C9.6 | evaluate | atr_at_open | shared | aee:5016; `services/input-provenance.ts`:44-47; tec:366-379 | S: `0`; evaluator input<br>S: ATR not above 0; hard stop/target check instead of trailing, warns `[ATR_FLOOR]` on a hit | `const atrUnavailableForTrailing = !(input.atr > 0);` | SAME |
| C9.7 | trailing | DI / VolNoise | shared | aee:5017-5018; tec:438-439 | S: paper path substitutes `50` / `0.3` before the evaluator<br>S: evaluator `?? 50`, `?? 0.3` (memory) | `const diAtOpen = readMeasuredOr(metadata?.di_at_open, 50);` | CORRECTED: upstream substitute added |
| C9.8 | TEC config | per-class row | shared | `services/trailing-exit-controller.ts`:430-434; aee:4722-4724 | T: `[TEC_MISSING_PER_CLASS_ROW]` or missing key; in the monitor loop the per-position catch logs and goes to the next position | `} catch (error) { ... Error checking position` | CORRECTED: catch added |
| C9.9 | max hold | maxHoldingMs | shared | aee:5551-5561 | P: undefined; branch not entered<br>P: max hold disabled; not entered | `if (maxHoldingMs !== undefined && this.isMaxHoldEnabled()) {` | SAME |

### C10. Close, trade record, cooldown, telemetry

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| C10.1 | close | class on position | shared | aee:5902-5905, 3104 | R: `_refuseUnresolvedRecord`; position kept, logged, critical alert | `await this._refuseUnresolvedRecord(position, ...)` | SAME |
| C10.2 | close fill | bids | shared | op:143-146 | R: `cold_book`; position open, warns, close refusal counted | `return { status: 'rejected', reason: 'no live bids and no observed reference', code: 'cold_book' };` | SAME |
| C10.3 | close fill | bids, flatten or outage | shared | op:136-139; aee:6146-6153 | S: reference price less penalty; fill price in the trade record; excluded from learning (`synthetic_reference` / `outage_capture_unwarm`) | `fillPrice = referenceFillPrice(req.coldBookReferencePrice, penaltyBps);` | SAME |
| C10.4 | close fill | depth short | shared | op:132-135 | S: remainder extrapolated; `extrapolatedQty`; fill price written | `const walked = closeFillFull(req.quantity, bids, penaltyBps);` | SAME |
| C10.5 | close | depth config / fee | shared | op:126-130; aee:5989-5990, 6076-6077 | R: `no_depth_config`, position open<br>R: `FEE_UNPRICED`, position open, counted | `code: 'no_depth_config'` | SAME |
| C10.6 | close | entry fee / slippage | shared | aee:6222-6237 | S: from the trade record; trade close values<br>R: absent there too; `_refuseMissingEntryCost`, position kept | `await this._refuseMissingEntryCost(position, trade.id, ...)` | SAME |
| C10.7 | close | intendedEntryPrice | shared | aee:5932-5934 | S: `avgPrice`; persisted on the close row (aee:6511) | `: avgPrice; // Fallback for old positions` | SAME |
| C10.8 | close | priceSource | shared | aee:5921, 6296 | S: `'unknown'`; log lines | `priceSourceParam: priceSource ?? 'unknown',` | SAME |
| C10.9 | close | strategyName | shared | aee:6330, 6682, 6958 | S: `'unknown'`; TRADE_OUTCOME capture (file), paper trade record, diagnostics, `emitTradeClosed` event | `strategy: position.strategyName \|\| 'unknown',` | CORRECTED: sinks are more than events |
| C10.10 | close record | row update | shared | aee:6628-6641 | R: no row updated; warns, books nothing, no learning<br>R: paper xStock guarded close not committed; silent return | `if (!result.committed) return;` | CORRECTED: guarded arm added |
| C10.11 | learning | regimeAtOpen | shared | aee:6736-6778 | R: absent or non-finite pnl; learning write skipped, logged | `'no regimeAtOpen (pre-deploy position or cold MCE at open)'` | SAME |
| C10.12 | cooldown | guardrail row or value | shared | `services/trade-safety.ts`:246-264, 280-282, 342 | S: row or value absent, or 0; `ok: true`<br>S: class absent; matches the symbol in any class, warns<br>R: the check throws; `GUARDRAIL_READ_FAIL` | `if (!guardrails \|\| guardrails.symbolCooldownMinutes === null \|\| ...) {` | CORRECTED: class and throw arms added |
| C10.13 | daily loss | guardrails row | shared | `services/daily-loss-budget.ts`:169, 316 | P: null verdict; evaluator returns, silent | `if (!guardrails) return null;` | SAME |

## 2. xstock_spot

### X1. Scanner to per-pair hand-off

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| X1.1 | scan | DBS config constants | xStock | xsScan:818-822, 1156-1161 | T: `[B.4] missing ...`; caught by the cycle catch, logged, `errorCount` | `if (dbsMissing.length > 0) {` | CORRECTED: catch added |
| X1.2 | DBS | ATR, bars, sector | xStock | xsScan:849-857 | P: short bars or ATR<=0; no entry, `propagatedDbs` undefined, silent<br>P: no sector; no entry, warns | `if (atr <= 0) continue;` | SAME |
| X1.3 | enrich | spread / depth | xStock | xsScan:929, 945-946 | S: `-1` sentinels; filters skip those gates (memory) | `enrich?.bidAskSpreadPct ?? -1` | SAME |
| X1.4 | enrich | 24h volume | xStock | xsScan:877, 930 | S: `0`; filter input; DBS store | `enrich?.volume24hShares ?? 0` | SAME |
| X1.5 | enrich | entry quote | xStock | xsScan:951 | P: `null` | `enrich?.quote ?? null,` | SAME |
| X1.6 | price | last bar close | xStock | xsScan:924 | R: `continue`, silent | `if (!Number.isFinite(price) \|\| price <= 0) continue;` | SAME |
| X1.7 | market | market closed | xStock | xsScan:513, 553; xsEval:367-369 | R: empty universe; cycle counted, logged periodically<br>R: per pair; `pairsFailedMarketHours` | `symbolList = []; // weekend close` | SAME |

### X2. Generation, filters, scoring, VTS gates

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| X2.1 | MCE | propagated DBS | xStock | mce:1311-1325 | S: `score 0`, `'NEUTRAL'`, `sentinelZero true`; memory context | `: { score: 0, category: 'NEUTRAL' as any, sentinelZero: true,` | SAME |
| X2.2 | detect | DBS in indicators | xStock | `asset_classes/xstock_spot/detect-indicators.ts`:31-33 | P: undefined | `dbsScore: propagatedDbs?.score,` | SAME |
| X2.3 | MCE | macro modifier | xStock | mce:1351-1360 | S: missing, non-finite or throws; `1.0`; regime input | `macroModifierValue = 1.0;` | SAME |
| X2.4 | eval | MCE throws | xStock | xsEval:416-420 | R: `[EVAL_MCE_FAIL]`, `errors++`, return | `} catch (mceErr) {` | SAME |
| X2.5 | IMF | DI | xStock | xsEval:438, 834, 1234 | P: undefined; used by the VTS lane (stored `?? null`), not passed to the active dispatch | `laneRealDi = imfResult.metrics.DI ?? undefined;` | SAME |
| X2.6 | regime | no strategies | xStock | xsEval:509-511 | R: logs, return | `no strategies mapped` | SAME |
| X2.7 | pattern | DNA fields | xStock | xsEval:577-585 | S: candle value or `0`, `0.5`, `1.0`, `false`, `0`; strategy input<br>P: point fields stay undefined | `compressionRatio: (bestDetectedPattern as any).metadata?.compressionRatio ?? 0.5,` | CORRECTED: undefined arm added |
| X2.8 | score | adx / volatility | xStock | xsEval:714-715 | S: `0`; regimeScore, finalScore (archive and VTS trade fields) | `adx: (mceContext.raw as any)?.adx ?? 0,` | SAME |
| X2.9 | target gate | ATR | xStock | xsEval:777-812 | R: `invalid_atr`; logged, counted, archived, `continue`<br>P: `rr_below_min` / `unreachable` are tagged and simulated anyway | `if (_b3x.reason === 'rr_below_min' \|\| _b3x.reason === 'unreachable') {` | CORRECTED: tag-only arm added |
| X2.10 | cost | measured spread | xStock | `core/math/cost-model.ts`:245-251 | S: static spread, `spreadSource: 'static_fallback'`; cost figures on the VTS trade | `return { ...defaults, spreadSource: 'static_fallback' };` | SAME |
| X2.11 | booking | guarded ask / size (taker) | xStock | xsEval:1125-1136 | R: `taker_no_entry_ask`<br>R: `taker_entry_size_short` / `_unknown`; booking refused, `continue` | `if (_xEffectiveMode === 'taker' && _xEntryAsk === null) {` | SAME |
| X2.12 | pair | per-pair throw | xStock | xsEval:1498 | R: `[EVAL_PAIR_ERROR]`, logged | `console.error(\`[B79.0m.b2][EVAL_PAIR_ERROR] ${symbol}:\`` | SAME |

### X3. Active dispatch into the shared builder

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| X3.1 | dispatch | engine / class gate / orchestrator | xStock | xsDisp:175, 185, 190 | R: counted skips (orchestrator case also warns) | `_dormantSkips++;` | SAME |
| X3.2 | dispatch | fill-safety config | xStock | xsDisp:201-204; `asset_classes/xstock_spot/fill-safety-config.ts`:86-103 | R: counted `_configClosedSkips`; resolver logs | `if (!safety) {` | SAME |
| X3.3 | dispatch | observed tick | xStock | xsDisp:217-229 | R: absent, cold or stale; `DISPATCH_REFUSE`, counted, alert | `if (_tickJudge.arm !== 'ok') {` | CORRECTED: absent-tick arm added |
| X3.4 | dispatch | confidence | xStock | xsDisp:233-234, 299-301 | T: caught in the same function, `DISPATCH_ERR`, counted | `out of [0,1] (silent-clamp landmine)` | SAME |
| X3.5 | dispatch | strategy | xStock | xsDisp:238-241 | T: unknown; same catch<br>S: `range_trade` mapped to `range_trading` | `STRATEGY_ALIAS[input.strategyKey] ?? input.strategyKey` | SAME |
| X3.6 | dispatch | money held | xStock | xsDisp:276-281 | R: `XSTOCK_DISPATCH_REFUSED`, warns<br>T: other errors, same catch as X3.4 | `if (!(e instanceof MoneyHeldUnavailable)) throw e;` | CORRECTED: rethrow arm added |
| X3.7 | dispatch | atr | xStock | xsDisp:283-294; orch:1641, 1775 | P: `marketContext.atr` undefined; `sizingContext.atr` not set, so the gate gets `NaN` | `const marketContext = { atr: input.atr, ...` | SAME |
| X3.8 | queue | DI (not in FX5 pool) | xStock | orch:1701 | P: `diAtQueue` null (later C7.2 / C8.8 use 50) | `diAtQueue: fx5Data?.di ?? null,` | SAME |
| X3.9 | queue | DBS | xStock | orch:387, 1177-1182 | P: MCE cached context absent or expired; null | `.getCachedContext(rawSignal.symbol, sizingContext.assetClass)` | SAME |

### X4. RTB, promotion, open, exit, close

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| X4.1 | queue | volume24h | xStock | rtb:3011 | S: always `null` for xStock; DB row | `input.assetClass === 'xstock_spot' ? null : input.volume24h?.toString(),` | SAME |
| X4.2 | refresh | ask | xStock | `services/rtb-retirement-ask.ts`:58-90 | P: `{ok:false, reason}` for no tick, cold, one-sided, no ask size, stale, no yardstick, implausible spread, read error | `if (!tick \|\| !tick.raw) return { ok: false, reason: 'xstock_no_tick' };` | CORRECTED: yardstick and error arms added |
| X4.3 | staleness | sigma | xStock | `services/rtb-retirement-ask.ts`:66-75; aee:3551 | S: `null`; ceiling lands on its floor | `sigmaRatePerSec: sigma?.sigmaRatePerSec ?? null,` | SAME |
| X4.4 | cooldown | hollow-book stop label | xStock | rtb:2933-2937 | S: `''` for a null label, so the row still blocks | `AND COALESCE(exit_book_state, '') = 'hollow'` | SAME |
| X4.5 | open | venue pause / cold tick | xStock | aee:1185-1186, 1205-1206 | R: `venue_transition_pause`, warns<br>R: tick absent or unobserved, `cold_tick` | `return { pass: false, reason: _tickAge.reason, kind: _tickAge.kind,` | CORRECTED: range did not contain the cold-tick code |
| X4.6 | open | liveness | xStock | aee:8079-8086 | R: not live (fail-closed); warns, block and `recordOpenFailed` `LIVENESS_GATE` | `if (!_live.live) {` | SAME |
| X4.7 | exit | equity mark / staleness knobs | xStock | aee:3526-3607 | R: knobs cold `equity_age_knob_missing`<br>R: tick missing `equity_tick_missing`<br>P: cold within allowance; held, counted, not recorded as a skip<br>R: cold beyond allowance or stale; skip recorded | `await this._recordPriceSkip(position, 'equity_tick_missing');` | CORRECTED: within-allowance arm added |
| X4.8 | exit | hollow book | xStock | aee:3635-3636, 3782-3803 | R: under the cap, held (`book_state_hollow`), counted<br>R: at the cap, `book_state_yield_refused`, alert except for spread-only<br>R: knobs missing `book_state_knob_missing` | `await this._recordPriceSkip(position, 'book_state_yield_refused');` | CORRECTED: two arms added |
| X4.9 | exit | judged bid | xStock | `core/trading/exit-trigger.ts`:76-87 | R: armed, no bid; price null, `no_bid_side`<br>S: unarmed; the mark is the trigger, `basis: 'mark'` | `return { price: input.mark, basis: 'mark', reason: off };` | SAME |
| X4.10 | exit | off-reason | xStock | `core/trading/exit-trigger.ts`:80-81 | T: per-position catch holds (aee:4722) | `selectExitTrigger: an unarmed xStock trigger must name its off-reason` | SAME |
| X4.11 | close | replay / guard | xStock | aee:5895-5896, 6006, 6013-6025, 6084-6091, 6214, 6628 | R: state not open; silent<br>R: policy missing or flatten; silent<br>R: quote grade not ok; held, logged at first and cap<br>R: raw fill mismatch; warns<br>R: commit not made; silent | `if (guardedClose && position.state !== 'open') return;` | CORRECTED: arms listed |

## 3. NEW absent-input points (no row in the original)

| id | hop | input | class | path:line | arms | code | status |
|---|---|---|---|---|---|---|---|
| N1 | scan | vts_quant row in passive mode | crypto | fx5:706-710 | S: absent; active_quant row stays; memory | `const vtsQuantRow = await storage.getScreenerFilters(` | NEW |
| N2 | scan | family filter row | crypto | fx5:782-787 | R: absent; family skipped | `continue;` | NEW |
| N3 | scan | survivor volume24h / dailyRange | crypto | fx5:892 | R: absent; skipped | `if (s.volume24h == null \|\| s.dailyRange == null) continue;` | NEW |
| N4 | classify | trade count | crypto | fx5:1015 | S: `100` | `s.trades24h \|\| s.tradeCount \|\| 100` | NEW |
| N5 | classify | bid/ask spread | crypto | fx5:1019 | S: `0.001`; written to the cost cache | `let spread = 0.001; // Default fallback` | NEW |
| N6 | classify | VN out of range | crypto | fx5:1065-1067, 1197-1198 | S: `0.6`; survivor values | `VolNoise = 0.6;` | NEW |
| N7 | pattern filter | LQ / VolNoise / DI | crypto | fx5:1262-1264, 1293-1295 | S: `0`, `1.0`, `0` | `const di = s.DI ?? 0;` | NEW |
| N8 | tick | system context at mode check | crypto | fx5:548-564 | S: `tradingActive` false; memory | `let tradingActive = false;` | NEW |
| N9 | evaluateMarket | system context / filters / engine owner | crypto | orch:2315, 2327, 2385 | R: scan outcome recorded, return | `scanOutcome = 'no_system_context';` | NEW |
| N10 | cascade | cascade scan failure | crypto | orch:3352 | S: 1H patterns only | `Cascade scan failed, using 1H patterns only` | NEW |
| N11 | OHLC | bar timestamp | crypto | orch:2853 | S: `Date.now()`; in-memory bars | `parseFloat(c.timestamp \|\| c[0]) \|\| Date.now()` | NEW |
| N12 | builder | per-underlying position cap read | shared | orch:1539, 1548 | R: check fails or not allowed; `position_cap[_why]`, counted | `'position_cap'` | NEW |
| N13 | SQE | ROI gate inputs | shared | sqe:539 | P: entry, target or regime absent from the input; gate skipped | `if (input.entryPrice && input.targetPrice && input.regime) {` | NEW |
| N14 | SQE | class stamp | shared | sqe:425-426 | R: `unclassifiable_asset_class` | `failures: ['unclassifiable_asset_class'],` | NEW |
| N15 | queue | existing active position for pair | shared | rtb:2800 | R: not queued | `const hasActivePosition = await storage.hasActivePair(` | NEW |
| N16 | execute | fill economics settings | shared | aee:8254-8255 | R: `FILL_ECONOMICS`, counted | `stage: 'FILL_ECONOMICS'` | NEW |
| N17 | execute | consumption freshness | shared | aee:8294-8301 | R: `CONSUMPTION_FRESHNESS`, counted | `stage: 'CONSUMPTION_FRESHNESS'` | NEW |
| N18 | execute | maker fee at close | shared | aee:5984-5991 | R: `FEE_UNPRICED`, position open | `_mRate = getFrictionForAssetClass(_closeClass).feeRateMaker;` | NEW |
| N19 | monitor | crypto REST price fallback | crypto | aee:4119 | R: no data, budget empty or failed; skip recorded | `await this._recordPriceSkip(position, _rest.reason);` | NEW |
| N20 | close | depth verdict not ok | shared | aee:6051-6054 | R: position open, refusal counted | `depth_verdict_` | NEW |
| N21 | scan | depth for DBS weight | xStock | xsScan:889-891 | S: weight `0`; DBS store | `? Math.min(depthInfo.askDepthUsd, depthInfo.bidDepthUsd)` | NEW |
| N22 | eval | detect throws | xStock | xsEval:614 | R: `[EVAL_DETECT_FAIL]`, counted | `[B79.0m.b2][EVAL_DETECT_FAIL]` | NEW |

## 4. Totals

Original rows: 151 (crypto/shared 112, xStock 39). **SAME 97, CORRECTED 54, NOT FOUND 0. NEW 22.**

Arm counts, over all 173 rows (original and NEW), by the class column:

| class | THROWS | PASSES | SUBSTITUTES | REFUSES |
|---|---|---|---|---|
| crypto | 5 | 9 | 24 | 20 |
| shared | 12 | 28 | 49 | 52 |
| xStock | 5 | 12 | 13 | 29 |

Arms are counted as written: one marker can cover several like conditions.

## 5. Cannot see

- Database values: whether any filter, constant or settings row named here exists at runtime, and therefore which arms ever fire.
- Whether the deployed build equals the pin.
- Errors thrown inside storage, database drivers and libraries not opened; only visible `try`/`catch` and explicit throws were followed.
- Downstream readers of substituted values beyond the sinks named; a sink list may be incomplete.
- Inside the xStock strategy detectors, pattern scanner and the family IMF evaluators: absent-input handling there was not traced.
- The resting-maker fill, convert and cancel paths (aee about 2700-3200) and the outage recovery booking were not traced as rows.
- The live-mode order path.
- Rows marked "region" or "not re-pinned" or "not re-read" carry an approximate line or an unread helper.
- NEW rows are those met on the traced path; the search for them was not exhaustive.
