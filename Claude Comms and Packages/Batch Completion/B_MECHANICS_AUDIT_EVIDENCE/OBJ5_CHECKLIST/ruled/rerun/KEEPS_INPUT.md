# Kept-S re-check under Langston 1585591094224355410 · 61 items

**The fresh reader stood at the pin `8c8b46bf6`** (a checkout of that commit, read only); every path:line in this file refers to it, never to the branch head.

## K001 · KEEP-S · card C01 C1.5#1 site server/services/fx5-scanner.ts:1077 · exit E1 server/services/fx5-scanner.ts:1112
absent input: survivor DBS / ATR · asset class crypto
taken on: F1 [survivor has no dbsScore, OHLC has at least 20 bars and atr>0]: server/services/fx5-scanner.ts:1077 dbsScore=0 → server/services/fx5-scanner.ts:1082 true → server/services/fx5-scanner.ts:1087 recomputed score → server/services/fx5-scanner.ts:1094 slope → E1 || F2 [survivor has no dbsScore and no usable OHLC or atr<=0]: server/services/fx5-scanner.ts:1077 0 kept, server/services/fx5-scanner.ts:1078 NEUTRAL, server/services/fx5-scanner.ts:1080 atr 0 → server/services/fx5-scanner.ts:1082/1084 false → E1
exit line: server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: taken [F1,F2]: S: survivor object carries a locally recomputed or a zero/NEUTRAL DBS that the consumer cannot tell from a precomputed one · R6: log (server/services/fx5-scanner.ts:1104)
re-pass evidence: server/services/fx5-scanner.ts:1123 `dbsScore,` (with `dbsCategory,` `dbsSlope,` `atr: atrValue`) in the returned object
VERDICT: ___

## K002 · KEEP-S · card C01 C1.6#1 site server/services/fx5-scanner.ts:1335 · exit E1 server/services/fx5-scanner.ts:1342
absent input: LQ / VolNoise / DI · asset class crypto
taken on: F1 [LQ missing and LQ_MIN>0]: server/services/fx5-scanner.ts:1335 lq=0 → server/services/fx5-scanner.ts:1342 0 below minimum, rejected → E1
exit line: server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: taken [F1]: S: pair rejected on a substituted LQ of 0 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1342, active only)
re-pass evidence: server/services/fx5-scanner.ts:1342 `capturePreFilterReject(... gateDetail: { observed: lq ...` on the exit line (active only)
VERDICT: ___

## K003 · KEEP-S · card C01 C1.6#1 site server/services/fx5-scanner.ts:1335 · exit E2 server/services/fx5-scanner.ts:1343
absent input: LQ / VolNoise / DI · asset class crypto
taken on: F2 [VolNoise missing, LQ passes]: server/services/fx5-scanner.ts:1336 vn=1 → server/services/fx5-scanner.ts:1343 over maximum → E2
exit line: server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: taken [F2]: S: pair rejected on a substituted VolNoise of 1 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1343, active only)
re-pass evidence: server/services/fx5-scanner.ts:1343 `capturePreFilterReject(... gateDetail: { observed: vn ...` on the exit line (active only)
VERDICT: ___

## K004 · KEEP-S · card C01 C1.6#1 site server/services/fx5-scanner.ts:1335 · exit E3 server/services/fx5-scanner.ts:1344
absent input: LQ / VolNoise / DI · asset class crypto
taken on: F3 [DI missing and 50 outside the family range]: server/services/fx5-scanner.ts:1337 di=50 → server/services/fx5-scanner.ts:1344 → E3
exit line: server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: taken [F3]: S: pair rejected on a substituted DI of 50 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1344, active only)
re-pass evidence: server/services/fx5-scanner.ts:1344 `capturePreFilterReject(... gateDetail: { observed: di ...` on the exit line (active only)
VERDICT: ___

## K005 · KEEP-S · card C01 C2.7#1 site server/services/market-context-engine.ts:1271 · exit E1 server/services/market-context-engine.ts:1271
absent input: pool DBS · asset class crypto
taken on: F1 [unexpired cached context for the symbol]: server/services/market-context-engine.ts:1270 true → server/services/market-context-engine.ts:1271 returns the cached context, the DBS argument is never looked at → E1
exit line: server/services/market-context-engine.ts:1271 return `return cached.context;` · CLASS: taken [F1]: S: caller receives an earlier context with an earlier DBS and cannot tell the absence · R6: nothing
re-pass evidence: server/services/market-context-engine.ts:1271 `return cached.context;`
VERDICT: ___

## K006 · KEEP-S · card C01 C2.8#1 site server/services/market-context-engine.ts:1381 · exit E4 server/services/market-context-engine.ts:1602
absent input: DBS category / slope · asset class crypto
taken on: F4 [main]: server/services/market-context-engine.ts:1381 missing slope becomes 0 → server/services/market-context-engine.ts:1406 regime call (slope parameter not read by it) → context built, category defaulted at server/services/market-context-engine.ts:1304 → E4
exit line: server/services/market-context-engine.ts:1602 return `return context;` · CLASS: taken [F4]: S: context returned with slope 0 (archived) and category NEUTRAL put in · R6: row (pair-scan archive, server/services/market-context-engine.ts:1589)
re-pass evidence: server/services/market-context-engine.ts:1602 `return context;` carries `directionalBias` with category NEUTRAL (set at 1304-1320)
VERDICT: ___

## K007 · KEEP-S · card C01 C2.8#3 site server/services/signal-orchestrator.ts:2872 · exit E3 server/services/signal-orchestrator.ts:3793
absent input: DBS category / slope · asset class crypto
taken on: F3 [main]: server/services/signal-orchestrator.ts:2872 category put in as NEUTRAL, slope undefined → server/services/signal-orchestrator.ts:2889 context → server/services/signal-orchestrator.ts:3113-3114 indicators → server/services/signal-orchestrator.ts:3129 sizingContext → E3
exit line: server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: taken [F3]: S: returns signals carrying NEUTRAL category as if measured · R6: row (pair-scan archive)
re-pass evidence: server/services/signal-orchestrator.ts:3793 `return signals;`; each carries `_dc.pairDirectionalBias = sizingContext.pairDbsCategory` (server/services/signal-orchestrator.ts:1569, stamped from 3129)
VERDICT: ___

## K008 · KEEP-S-COMPUTED · card C01 C2.10#2 site server/services/signal-orchestrator.ts:2889 · exit E3 server/services/signal-orchestrator.ts:3793
absent input: SMA length · asset class crypto
taken on: F3 [main]: server/services/signal-orchestrator.ts:2889 `settings.smaLength
exit line: server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: taken [F3]: S: returns signals evaluated on a 20-period SMA as if configured; a sma_trend_ride signal carries the SMA computed from the substitute in its metadata · R6: row (pair-scan archive)
re-pass evidence: strategy-engine.ts:565 `sma,` in sma_trend_ride signal metadata, sma computed at server/services/market-context-engine.ts:1276; leaves at server/services/signal-orchestrator.ts:3793 `return signals;`
VERDICT: ___

## K009 · KEEP-S · card C02 C2.14#1 site server/services/signal-orchestrator.ts:3392 · exit E1 server/services/signal-orchestrator.ts:3386
absent input: pattern DNA fields · asset class crypto
taken on: F1 [bp.metadata absent]: server/services/signal-orchestrator.ts:3392 → server/services/signal-orchestrator.ts:3393 → server/services/signal-orchestrator.ts:3394 → server/services/signal-orchestrator.ts:3395 → server/services/signal-orchestrator.ts:3396 → server/services/signal-orchestrator.ts:3398 → server/services/signal-orchestrator.ts:3399 → server || F2 [bp.metadata present, field absent]: server/services/signal-orchestrator.ts:3392 → server/services/signal-orchestrator.ts:3393 → server/services/signal-orchestrator.ts:3394 → server/services/signal-orchestrator.ts:3395 → server/services/signal-orchestrator.ts:3396 → server/services/signal-orchestrator.ts:3398 → server/services/signal-orchestrator.t
exit line: server/services/signal-orchestrator.ts:3386 return `return { pattern: normalizePatternToCanonical(bp.pattern) ?? bp.pattern, direction: bp.direction as 'BUY' | 'S` · CLASS: taken [F1,F2]: S: defaults (candle highs/lows or 0, 0.5, 1.0, false) fill the DNA fields; aPointLow..cPointHigh pass undefined · R6: nothing
re-pass evidence: server/services/signal-orchestrator.ts:3386 `return { pattern: ..., metadata: {` with the `??` defaults
VERDICT: ___

## K010 · KEEP-S · card C02 C3.7#1 site server/core/metrics/quality_index.ts:207 · exit E1 server/core/metrics/quality_index.ts:213
absent input: volatility · asset class shared
taken on: F1 [24h range or price absent]: server/core/metrics/quality_index.ts:212 → E1
exit line: server/core/metrics/quality_index.ts:213 return `return DEFAULT_VOLATILITY;` · CLASS: taken [F1]: S: DEFAULT_VOLATILITY 0.3 as the volatility · R6: nothing
re-pass evidence: server/core/metrics/quality_index.ts:213 `return DEFAULT_VOLATILITY;`
VERDICT: ___

## K011 · KEEP-S · card C02 C3.7#1 site server/core/metrics/quality_index.ts:207 · exit E2 server/core/metrics/quality_index.ts:221
absent input: volatility · asset class shared
taken on: F2 [24h range present]: server/core/metrics/quality_index.ts:212 → E2
exit line: server/core/metrics/quality_index.ts:221 return `return Math.round(volatility * 10000) / 10000;` · CLASS: taken [F2]: S: a 24h-range estimate as the volatility · R6: nothing
re-pass evidence: server/core/metrics/quality_index.ts:221 `return Math.round(volatility * 10000) / 10000;`
VERDICT: ___

## K012 · KEEP-S · card C02 C3.14#3 site server/services/strategy-engine.ts:66 · exit E3 server/services/strategy-engine.ts:91
absent input: max holding · asset class shared
taken on: F1 [signal metadata absent]: server/services/strategy-engine.ts:71 → server/services/strategy-engine.ts:72 → server/services/strategy-engine.ts:75 → server/services/strategy-engine.ts:80 → server/services/strategy-engine.ts:89 → server/services/strategy-engine.ts:90 → E3 || F2 [metadata present, maxHoldingMs absent, constant resolves]: server/services/strategy-engine.ts:75 → server/services/strategy-engine.ts:80 → server/services/strategy-engine.ts:89 → server/services/strategy-engine.ts:90 → E3 || F3 [constant read throws or returns a non-number]: server/services/strategy-engine.ts:75 → server/services/strategy-engine.ts:85 → server/services/strategy-engine.ts:87 → server/services/strategy-engine.ts:89 → server/services/strategy-engine.ts:90 → E3
exit line: server/services/strategy-engine.ts:91 return `return signal;` · CLASS: taken [F1,F2,F3]: S: signal stamped with the configured constant, or DEFAULT_MAX_HOLDING_MS when that is unavailable · R6: nothing
re-pass evidence: server/services/strategy-engine.ts:91 `return signal;` with `metadata.maxHoldingMs` set at 89-90
VERDICT: ___

## K013 · KEEP-S · card C03 C3.17#1 site server/core/cache/cost-cache.ts:175 · exit E1 server/core/cache/cost-cache.ts:179
absent input: crypto spread / slippage / fee · asset class shared
taken on: F1 [data.slippage absent; both scanner writers pass spread only]: server/core/cache/cost-cache.ts:175 (`??` puts DEFAULT_SLIPPAGE) → server/core/cache/cost-cache.ts:178 → E1 || F2 [data.spread absent]: server/core/cache/cost-cache.ts:159 (`spreadIn !== undefined` false, crossed-quote branch skipped) → server/core/cache/cost-cache.ts:176 (`??` puts DEFAULT_SPREAD) → server/core/cache/cost-cache.ts:178 → E1. The fee is not a field of this cache, so its absence does not enter here
exit line: server/core/cache/cost-cache.ts:179 return `return clamped;` · CLASS: taken [F1,F2]: S: the returned CostMetrics carries DEFAULT_SLIPPAGE and/or DEFAULT_SPREAD, indistinguishable from a measurement · R6: nothing
re-pass evidence: server/core/cache/cost-cache.ts:179 `return clamped;`
VERDICT: ___

## K014 · KEEP-S · card C03 C3.17#4 site server/core/math/cost-model.ts:214 · exit E1 server/core/math/cost-model.ts:233
absent input: crypto spread / slippage / fee · asset class shared
taken on: F1 [no fresh cache entry for the symbol: spread and slippage absent]: server/core/math/cost-model.ts:223 → server/core/math/cost-model.ts:232 → server/core/cache/cost-cache.ts:186 (`if (cached)` false) → server/core/cache/cost-cache.ts:194 (seeds DEFAULT_SLIPPAGE / DEFAULT_SPREAD) → server/core/math/cost-model.ts:234 → server/core/math/cost-model.ts:2 || F2 [fee row missing]: server/core/math/cost-model.ts:223 → server/core/math/cost-model.ts:232 → server/core/math/cost-model.ts:234 → server/core/math/cost-model.ts:118 → server/services/module-constants-service.ts:497 (throws) → E1 || F3 [fee value not a number]: server/core/math/cost-model.ts:234 → server/core/math/cost-model.ts:118 → server/services/module-constants-service.ts:502 (throws) → E1
exit line: server/core/math/cost-model.ts:233 return `return { fee: getFrictionForAssetClass('crypto_spot').feeRateTaker, slippage: measured.slippage, spread: measu` · CLASS: taken [F1,F2,F3]: S: on F1 the seeded default spread and slippage are returned as if measured (on F2/F3 the letter is T: the fee read throws out through this return expression) · R6: nothing
re-pass evidence: server/core/math/cost-model.ts:235-236 `slippage: measured.slippage, spread: measured.spread`
VERDICT: ___

## K015 · KEEP-S · card C03 C4.2#1 site server/core/filters/signal_quality_evaluator.ts:480 · exit E1 server/core/filters/signal_quality_evaluator.ts:665
absent input: finalScore / regimeWeight · asset class shared
taken on: F1 [finalScore absent]: server/core/filters/signal_quality_evaluator.ts:480 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:483 (tests undefined/null → warns) → server/core/filters/signal_quality_evaluator.ts:509 (0 below the floor) → server/core/filters/signal_quality_evaluator.ts:510 → server/core/filters/signal_quality_evaluator.ts:513 → || F2 [regimeWeight absent]: server/core/filters/signal_quality_evaluator.ts:481 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:486 (tests undefined/null → warns) → server/core/filters/signal_quality_evaluator.ts:533 (0 below the floor → pushes a RegimeWeight failure) → server/core/filters/signal_quality_evaluator.ts:630 → server/core/filters
exit line: server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: taken [F1,F2]: S: the result is computed on a substituted 0 (F1: metrics.finalScore 0, the retired gate does not reject; F2: a RegimeWeight 0.0000 failure that reads like a real low weight) · R6: log (server/core/filters/signal_quality_evaluator.ts:484 or server/core/filters/signal_quality_evaluator.ts:487, server/cor
re-pass evidence: server/core/filters/signal_quality_evaluator.ts:665 return carries `metrics: clampedMetrics` (finalScore / regimeWeight 0, built at 654-657)
VERDICT: ___

## K016 · KEEP-S · card C03 C4.2#2 site server/core/filters/signal_quality_evaluator.ts:513 · exit E1 server/core/filters/signal_quality_evaluator.ts:665
absent input: finalScore / regimeWeight · asset class shared
taken on: F1 [finalScore absent]: server/core/filters/signal_quality_evaluator.ts:480 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:483 → server/core/filters/signal_quality_evaluator.ts:509 (0 below the floor) → server/core/filters/signal_quality_evaluator.ts:513 (shadow row with 0) → E1 || F2 [regimeWeight absent]: server/core/filters/signal_quality_evaluator.ts:481 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:486 → server/core/filters/signal_quality_evaluator.ts:533 (pushes a RegimeWeight failure; this site is not affected by it) → E1
exit line: server/core/filters/signal_quality_evaluator.ts:665 return `return { passed, signalId: input.signalId, symbol: canonicalSymbol, strategy: input.strategy, metrics: clamped` · CLASS: taken [F1,F2]: S: the result is returned with the substituted 0 (and on F1 the shadow row carries final_score 0) · R6: log (server/core/filters/signal_quality_evaluator.ts:484 or server/core/filters/signal_quality_evaluator.ts:487, server/core/filters/signal_quality_evaluator.ts:636) + counter (server/core/filters/sig
re-pass evidence: server/core/filters/signal_quality_evaluator.ts:665 return carries `metrics: clampedMetrics` (finalScore / regimeWeight 0, built at 654-657)
VERDICT: ___

## K017 · KEEP-S · card C03 C4.5#2 site server/core/filters/signal_quality_evaluator.ts:203 · exit E1 server/core/filters/signal_quality_evaluator.ts:235
absent input: score thresholds · asset class shared
taken on: F1 [sqe_config missing or cold; screener row present]: server/core/filters/signal_quality_evaluator.ts:205 (throws) → server/core/filters/signal_quality_evaluator.ts:206 → server/core/filters/signal_quality_evaluator.ts:216 → server/core/filters/signal_quality_evaluator.ts:226 (static mirror) → server/core/filters/signal_quality_evaluator.ts:233 → ser || F4 [screener row present with a null or empty field]: server/core/filters/signal_quality_evaluator.ts:234 → server/core/filters/signal_quality_evaluator.ts:236 (`
exit line: server/core/filters/signal_quality_evaluator.ts:235 return `return { finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)), regimeWeightMin` · CLASS: taken [F1,F4]: S: thresholds built with a module or static-mirror default, indistinguishable from configured values · R6: log (server/core/filters/signal_quality_evaluator.ts:219) + counter (server/core/filters/signal_quality_evaluator.ts:216) on F1; nothing on F4
re-pass evidence: server/core/filters/signal_quality_evaluator.ts:235 `return { finalScoreMin: ...mcDefaults...`
VERDICT: ___

## K018 · KEEP-S · card C03 C4.5#2 site server/core/filters/signal_quality_evaluator.ts:203 · exit E2 server/core/filters/signal_quality_evaluator.ts:244
absent input: score thresholds · asset class shared
taken on: F2 [sqe_config missing; screener row absent]: server/core/filters/signal_quality_evaluator.ts:205 → server/core/filters/signal_quality_evaluator.ts:226 → server/core/filters/signal_quality_evaluator.ts:233 → server/core/filters/signal_quality_evaluator.ts:234 (false) → E2 || F3 [sqe_config present; screener row absent]: server/core/filters/signal_quality_evaluator.ts:205 → server/core/filters/signal_quality_evaluator.ts:234 (false) → E2 || F5 [screener read throws]: server/core/filters/signal_quality_evaluator.ts:233 → server/core/filters/signal_quality_evaluator.ts:240 → server/core/filters/signal_quality_evaluator.ts:241 → E2
exit line: server/core/filters/signal_quality_evaluator.ts:244 return `return { finalScoreMin: mcDefaults.minFinalScore, regimeWeightMin: mcDefaults.minRegimeWeight, };` · CLASS: taken [F2,F3,F5]: S: the module or static-mirror defaults are returned as the thresholds · R6: log (server/core/filters/signal_quality_evaluator.ts:219 on F2, server/core/filters/signal_quality_evaluator.ts:241 on F5) + counter (server/core/filters/signal_quality_evaluator.ts:216 on F2); nothing on F3
re-pass evidence: server/core/filters/signal_quality_evaluator.ts:244 `return { finalScoreMin: ...mcDefaults...`
VERDICT: ___

## K019 · KEEP-S · card C04 C5.8#2 site server/core/rtb/ready_to_buy_service.ts:2417 · exit E1 server/core/rtb/ready_to_buy_service.ts:2421
absent input: entry / stop / target / class · asset class shared
taken on: F1 [chosenNetEv null or not finite, or distStop not > 0]: Entry/stop/target/class absent return earlier at server/core/rtb/ready_to_buy_service.ts:2397, server/core/rtb/ready_to_buy_service.ts:2400, server/core/rtb/ready_to_buy_service.ts:2403, so at this site the absence is read as a non-finite netRewardToRisk derived from the inputs. Then: server/co || F2 [finite chosenNetEv and distStop > 0]: server/core/rtb/ready_to_buy_service.ts:2417 puts -Infinity into r; server/core/rtb/ready_to_buy_service.ts:2418 true; server/core/rtb/ready_to_buy_service.ts:2419 overwrites r → E1
exit line: server/core/rtb/ready_to_buy_service.ts:2421 return `return { r, pwinFloored: result.pWinFloored };` · CLASS: taken [F1,F2]: S: r=-Infinity is substituted at server/core/rtb/ready_to_buy_service.ts:2417 and returned (F1), or overwritten by chosenNetEv/distStop (F2) · R6: nothing (display key null at server/core/rtb/ready_to_buy_service.ts:2338 in F1)
re-pass evidence: server/core/rtb/ready_to_buy_service.ts:2421 `return { r, ...` (r = -Infinity under F1)
VERDICT: ___

## K020 · KEEP-S · card C04 C6.4#2 site server/services/active-execution-engine.ts:7542 · exit E1 server/services/active-execution-engine.ts:7598
absent input: finalScore · asset class shared
taken on: F1 [no throw]: server/services/active-execution-engine.ts:7542 substitutes '0' for the absent finalScore into the reason string of promotedSignal. Then: processSignal result is returned → E1
exit line: server/services/active-execution-engine.ts:7598 return `return await this.processSignal(promotedSignal, admittingRun);` · CLASS: taken [F1]: S: reason string carries 'FinalScore: 0'; no reader of signal.reason was found in the engine · R6: nothing
re-pass evidence: server/services/active-execution-engine.ts:7598 `return await this.processSignal(promotedSignal, ...)` (reason: FinalScore 0, built at 7542)
VERDICT: ___

## K021 · KEEP-S · card C04 C6.7#1 site server/services/active-execution-engine.ts:7647 · exit E2 server/services/active-execution-engine.ts:7763
absent input: quantity / notional · asset class shared
taken on: F2 [guardrail refuses]: server/services/active-execution-engine.ts:7702 → E2
exit line: server/services/active-execution-engine.ts:7763 return `return { opened: false, stage: 'GUARDRAIL_BLOCK', reason: riskCheck.reason || riskCheck.code || 'guardrail_blo` · CLASS: taken [F2]: S: an absent estimatedValue is replaced by a fixed-notional size inside the guardrail (server/services/trade-safety.ts:454); quantity is not read · R6: log (server/services/active-execution-engine.ts:7710) + row (trade_rejected, server/services/active-execution-engine.ts:7744)
re-pass evidence: server/services/active-execution-engine.ts:7764 `reason: riskCheck.reason` carries `$${positionValue.toFixed(2)}` from server/services/trade-safety.ts (MAX_POSITION case only)
VERDICT: ___

## K022 · KEEP-S-COMPUTED · card C04 C7.2#1 site server/core/calculations/expectancy.ts:557 · exit E3 server/core/calculations/expectancy.ts:653
absent input: DI / VolNoise · asset class shared
taken on: F3 [prices present, at least 3]: server/core/calculations/expectancy.ts:557 true → E3 || F4 [prices absent or short]: server/core/calculations/expectancy.ts:557 false; server/core/calculations/expectancy.ts:566, server/core/calculations/expectancy.ts:567 → E3
exit line: server/core/calculations/expectancy.ts:653 return `return result;` · CLASS: taken [F3,F4]: S: the result carries netEV, pWin and score computed from the substitute (a computed or default DI/VolNoise), which the caller cannot tell from measured · R6: log (server/core/calculations/expectancy.ts:650) unless quiet
re-pass evidence: server/core/calculations/expectancy.ts:653 `return result;` (netEV, pWin, score computed with DI/VolNoise)
VERDICT: ___

## K023 · KEEP-S · card C05 C8.3#1 site server/services/active-execution-engine.ts:8350 · exit E11 server/services/active-execution-engine.ts:9160
absent input: partial book · asset class shared
taken on: F9 [partial fill; open succeeds]: active-execution-engine.ts:9092 → E11
exit line: server/services/active-execution-engine.ts:9160 return `return { opened: true, tradeId: trade.id, audit: _openedAudit };` · CLASS: taken [F9]: S: the returned audit carries position size and risk computed from the partial fill quantity · R6: log active-execution-engine.ts:8350
re-pass evidence: server/services/active-execution-engine.ts:9104 `positionSize: quantity.toString()` (filled qty) in `audit: _openedAudit` at 9160
VERDICT: ___

## K024 · KEEP-S · card C05 C8.3#1 site server/services/active-execution-engine.ts:8350 · exit E12 server/services/active-execution-engine.ts:9165
absent input: partial book · asset class shared
taken on: F10 [partial fill; another throw after the open was recorded]: active-execution-engine.ts:9161, active-execution-engine.ts:9162 → E12
exit line: server/services/active-execution-engine.ts:9165 return `return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err` · CLASS: taken [F10]: S: the returned audit carries position size and risk computed from the partial fill quantity · R6: log active-execution-engine.ts:8350
re-pass evidence: server/services/active-execution-engine.ts:9104 `positionSize: quantity.toString()` (filled qty) in `audit: _openedAudit` at 9165
VERDICT: ___

## K025 · KEEP-S · card C05 C9.1#1 site server/services/active-execution-engine.ts:3266 · exit E3 server/services/active-execution-engine.ts:3275
absent input: positions read · asset class shared
taken on: F3 [connection error, earlier list present]: active-execution-engine.ts:3270 passes, active-execution-engine.ts:3271 passes → E3
exit line: server/services/active-execution-engine.ts:3275 return `return this.lastGoodPositions;` · CLASS: taken [F3]: S: the last good list is returned in place of the current positions · R6: nothing: active-execution-engine.ts:3275 returns silently
re-pass evidence: server/services/active-execution-engine.ts:3275 `return this.lastGoodPositions;`
VERDICT: ___

## K026 · KEEP-S · card C05 C9.4#3 site server/services/tec-evaluator.ts:285 · exit E1 server/services/tec-evaluator.ts:287
absent input: current price · asset class shared
taken on: F1 [hold limit exceeded]: tec-evaluator.ts:285 price unusable, tec-evaluator.ts:286 true → tec-evaluator.ts:287 returns → E1
exit line: server/services/tec-evaluator.ts:287 return `return { shouldExit: true, exitReason: 'stale_timeout', exitPrice: input.entryPrice, resolvedConstants, };` · CLASS: taken [F1]: S: a stale_timeout exit is returned with the entry price standing in for the missing price · R6: counter active-execution-engine.ts:5455
re-pass evidence: server/services/tec-evaluator.ts:290 `exitPrice: input.entryPrice`
VERDICT: ___

## K027 · KEEP-S-COMPUTED · card C06 C10.2#1 site server/services/execution/order-placer.ts:143 · exit E2 server/services/execution/order-placer.ts:155
absent input: bids · asset class shared
taken on: F2 [cold-book reference supplied, a second input]: order-placer.ts:132 (walk skipped), order-placer.ts:136 true, order-placer.ts:137 prices from the reference → E2
exit line: server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: taken [F2]: S: status filled with fillPrice computed from the substitute (the cold-book reference price less the penalty); closeSplit carries branch cold_reference · R6: log order-placer.ts:139
re-pass evidence: server/services/execution/order-placer.ts:155 `fillPrice`, computed at 137 `referenceFillPrice(req.coldBookReferencePrice, ...)`
VERDICT: ___

## K028 · KEEP-S-COMPUTED · card C06 C10.3#1 site server/services/active-execution-engine.ts:6072 · exit E11 server/services/active-execution-engine.ts:6964
absent input: bids, flatten or outage · asset class shared
taken on: F1 [stopped-engine flatten]: active-execution-engine.ts:6036 (depth read gives null or no bids), active-execution-engine.ts:6048 (refusal skipped on flatten), active-execution-engine.ts:6072 (reference = exitPrice), order-placer.ts:132 (walk skipped), order-placer.ts:136 true, order-placer.ts:137 (price = reference less penalty), order-placer.ts:138,  || F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6034 (snapshot null), active-execution-engine.ts:6072 (reference = captured price), order-placer.ts:132, order-placer.ts:136, order-placer.ts:137, order-placer.ts:138, active-execution-engine.ts:6086, active-execution-engine.ts:6087, active-execution-engine.ts:6094, active-
exit line: server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row and the emitted close · R6: row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) with exit_fill_arm stamped + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202 + log order-placer.ts:139
re-pass evidence: server/services/active-execution-engine.ts:6500 `exitPrice: actualExitPrice.toString()` (6104 from the reference-priced fill), written on the way to the function end
VERDICT: ___

## K029 · KEEP-S-COMPUTED · card C06 C10.3#2 site server/services/active-execution-engine.ts:6140 · exit E7 server/services/active-execution-engine.ts:6964
absent input: bids, flatten or outage · asset class shared
taken on: F1 [stopped-engine flatten with no bids]: active-execution-engine.ts:6086 (walked-book flag false), active-execution-engine.ts:6140, active-execution-engine.ts:6151 true, active-execution-engine.ts:6152, active-execution-engine.ts:6153 → E7 || F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6086, active-execution-engine.ts:6140, active-execution-engine.ts:6145 false, active-execution-engine.ts:6148, active-execution-engine.ts:6149 → E7
exit line: server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with learning fenced off · R6: row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
re-pass evidence: server/services/active-execution-engine.ts:6500 `exitPrice: actualExitPrice.toString()` (6104 from the reference-priced fill), written on the way to the function end
VERDICT: ___

## K030 · KEEP-S-COMPUTED · card C06 C10.3#3 site server/services/active-execution-engine.ts:6146 · exit E7 server/services/active-execution-engine.ts:6964
absent input: bids, flatten or outage · asset class shared
taken on: F1 [stopped-engine flatten with no bids]: active-execution-engine.ts:6086 (walked-book flag false), active-execution-engine.ts:6146 (site, reached only with a warm walked book), active-execution-engine.ts:6151 true, active-execution-engine.ts:6152, active-execution-engine.ts:6153 → E7 || F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6086, active-execution-engine.ts:6146 (site, reached only with a warm walked book), active-execution-engine.ts:6145 false, active-execution-engine.ts:6148, active-execution-engine.ts:6149 → E7
exit line: server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: taken [F1,F2]: S: the close is booked at a price computed from the substitute (reference price less penalty), which leaves in the closed row, with the fill arm stamped from the absence · R6: row active-execution-engine.ts:6638 (or active-execution-engine.ts:6627) + log active-execution-engine.ts:6326 + log active-execution-engine.ts:6202
re-pass evidence: server/services/active-execution-engine.ts:6500 `exitPrice: actualExitPrice.toString()` (6104 from the reference-priced fill), written on the way to the function end
VERDICT: ___

## K031 · KEEP-S-COMPUTED · card C06 C10.3#4 site server/services/execution/order-placer.ts:136 · exit E2 server/services/execution/order-placer.ts:155
absent input: bids, flatten or outage · asset class shared
taken on: F1 [flatten or outage, reference supplied]: order-placer.ts:132 (bids absent or empty, walk skipped), order-placer.ts:136 true, order-placer.ts:137, order-placer.ts:138, order-placer.ts:139 warns → E2
exit line: server/services/execution/order-placer.ts:155 return `return { status: 'filled', fillPrice, fillQty: req.quantity, feeQuote, slippageQuote, closeSplit };` · CLASS: taken [F1]: S: status filled with fillPrice computed from the substitute (the cold-book reference price less the penalty); closeSplit carries branch cold_reference · R6: log order-placer.ts:139
re-pass evidence: server/services/execution/order-placer.ts:155 `fillPrice`, computed at 137 `referenceFillPrice(req.coldBookReferencePrice, ...)`
VERDICT: ___

## K032 · KEEP-S · card C06 C10.6#1 site server/services/active-execution-engine.ts:6227 · exit E4 server/services/active-execution-engine.ts:6964
absent input: entry fee / slippage · asset class shared
taken on: F1 [position lacks the value, open record holds it]: active-execution-engine.ts:6228, active-execution-engine.ts:6229, active-execution-engine.ts:6231 (fee fallback), active-execution-engine.ts:6232 (slippage fallback), active-execution-engine.ts:6233 false, active-execution-engine.ts:6237 warns (crypto) → E4
exit line: server/services/active-execution-engine.ts:6964 fallthrough to function end `` · CLASS: taken [F1]: S: the record value fills the entry-cost slot and leaves in the closed row · R6: log active-execution-engine.ts:3055 + row active-execution-engine.ts:3058 (alert) + row active-execution-engine.ts:6638
re-pass evidence: server/services/active-execution-engine.ts:6508 `entryFee: entryFee.toString()` (and 6513 entrySlippage) in the closed row, written on the way to the function end
VERDICT: ___

## K033 · KEEP-S · card C06 C10.9#1 site server/services/active-execution-engine.ts:6330 · exit E1 server/services/active-execution-engine.ts:6419
absent input: strategyName · asset class shared
taken on: F1 [learning not fenced, a second input]: active-execution-engine.ts:6328 gate passes, active-execution-engine.ts:6330 puts unknown in place of the missing strategy, active-execution-engine.ts:6385 (archive passes undefined) → E1 || F2 [learning fenced]: active-execution-engine.ts:6325, active-execution-engine.ts:6328 false, active-execution-engine.ts:6345 false → E1
exit line: server/services/active-execution-engine.ts:6419 fallthrough to function end `` · CLASS: taken [F1,F2]: S: the string unknown is captured as the strategy name (on F2 nothing is captured) · R6: row data-aggregator.ts:136 (buffered file) + log active-execution-engine.ts:6317
re-pass evidence: server/services/active-execution-engine.ts:6330 `strategy: position.strategyName || 'unknown'` written by capture in this closure (F1)
VERDICT: ___

## K034 · KEEP-S · card C06 C10.12#1 site server/services/trade-safety.ts:246 · exit E1 server/services/trade-safety.ts:255
absent input: guardrail row or value · asset class shared
taken on: F1 [guardrails row missing]: trade-safety.ts:245, trade-safety.ts:246 true, trade-safety.ts:248 logs the check, trade-safety.ts:255 returns ok → E1 || F2 [row present, symbolCooldownMinutes null or undefined]: trade-safety.ts:246 true on the value test, trade-safety.ts:255 → E1
exit line: server/services/trade-safety.ts:255 return `return { ok: true };` · CLASS: taken [F1,F2]: S: returns ok true, indistinguishable from a passed cooldown check · R6: log trade-safety.ts:240 + counter/in-memory buffer aj16-rtb-diagnostic.ts:199
re-pass evidence: server/services/trade-safety.ts:255 `return { ok: true };`
VERDICT: ___

## K035 · KEEP-S · card C06 X2.1#1 site server/services/market-context-engine.ts:1311 · exit E6 server/services/market-context-engine.ts:1602
absent input: propagated DBS · asset class xStock
taken on: F1 [propagatedDbs undefined]: market-context-engine.ts:1311 false, neutral built at market-context-engine.ts:1320, market-context-engine.ts:1372 slope 0, market-context-engine.ts:1523 (crypto-only store write skipped) → E6 || F2 [propagatedDbs present with a non-finite score]: market-context-engine.ts:1311 false, market-context-engine.ts:1320, market-context-engine.ts:1372, market-context-engine.ts:1523 → E6
exit line: server/services/market-context-engine.ts:1602 return `return context;` · CLASS: taken [F1,F2]: S: a neutral zero score is returned inside the context (marked sentinelZero) · R6: row market-context-engine.ts:1563 (pair-scan archive carries the zero score)
re-pass evidence: server/services/market-context-engine.ts:1602 `return context;` carries the neutral `directionalBias`
VERDICT: ___

## K036 · KEEP-S-COMPUTED · card C07 X2.3#1 site server/services/market-context-engine.ts:1351 · exit E5 server/services/market-context-engine.ts:1602
absent input: macro modifier · asset class xStock
taken on: F1 [mce_config module not warm, the read throws; other MCE config ready]: market-context-engine.ts:1351 (throws) → market-context-engine.ts:1358 (catch) → market-context-engine.ts:1360 (1.0) → market-context-engine.ts:1410 → E5 || F2 [no macro_modifier row, the read returns undefined; other config ready]: market-context-engine.ts:1351 → market-context-engine.ts:1357 (typeof test false, 1.0) → market-context-engine.ts:1410 → E5 || F3 [row present with a null, non-number or non-finite value; other config ready]: market-context-engine.ts:1351 → market-context-engine.ts:1357 (typeof or isFinite test false, 1.0) → market-context-engine.ts:1410 → E5
exit line: server/services/market-context-engine.ts:1602 return `return context;` · CLASS: taken [F1,F2,F3]: S: returns a context whose regime confidence was computed from the substitute (the neutral 1.0 multiplier, market-regime.ts:359), indistinguishable from a configured 1.0 · R6: row: market-context-engine.ts:1588 (pair-scan archive, modulators.macro_modifier_value 1.0, queued at :1563); no log of the substitution
re-pass evidence: server/services/market-context-engine.ts:1602 `return context;`; `regime.confidence` computed at 1408-1416 with `macroModifierValue`
VERDICT: ___

## K037 · KEEP-S-COMPUTED · card C07 X2.5#1 site server/asset_classes/xstock_spot/eval-cycle.ts:438 · exit E10 server/asset_classes/xstock_spot/eval-cycle.ts:930
absent input: DI · asset class xStock
taken on: F10 [fill policy refuses]: eval-cycle.ts:438 (`?? undefined` turns a null DI into undefined) → eval-cycle.ts:834 → eval-cycle.ts:872 (kernel takes its default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:895 → E10
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: taken [F10]: S: the refusal row carries takerNetEv and makerNetEvAdjusted computed from the substitute (the default DI 50) · R6: row + counter: eval-cycle.ts:910 and :896
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:919 `takerNetEv: _xMtDecision.takerNetEV`, written in the exit branch
VERDICT: ___

## K038 · KEEP-S-COMPUTED · card C07 X2.5#1 site server/asset_classes/xstock_spot/eval-cycle.ts:438 · exit E11 server/asset_classes/xstock_spot/eval-cycle.ts:984
absent input: DI · asset class xStock
taken on: F11 [EV at or below the VTS floor]: eval-cycle.ts:438 (`?? undefined` turns a null DI into undefined) → eval-cycle.ts:834 → eval-cycle.ts:872 (kernel takes its default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:934 → E11
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: taken [F11]: S: the refusal row carries netEv and takerNetEv computed from the substitute (the default DI 50) · R6: row + counter: eval-cycle.ts:959 and :935
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:971 `netEv: _xPolicyDecision.chosenNetEV`, written in the exit branch
VERDICT: ___

## K039 · KEEP-S-COMPUTED · card C07 X2.5#1 site server/asset_classes/xstock_spot/eval-cycle.ts:438 · exit E13 server/asset_classes/xstock_spot/eval-cycle.ts:1087
absent input: DI · asset class xStock
taken on: F13 [marketable maker dropped]: eval-cycle.ts:438 (`?? undefined` turns a null DI into undefined) → eval-cycle.ts:834 → eval-cycle.ts:872 (kernel takes its default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:1051 → E13
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: taken [F13]: S: the refusal row carries takerNetEv computed from the substitute (the default DI 50) · R6: row + log + counter: eval-cycle.ts:1070, :1055 and :1056
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1078 `takerNetEv: _xMtDecision.takerNetEV`, written in the exit branch
VERDICT: ___

## K040 · KEEP-S-COMPUTED · card C07 X2.5#1 site server/asset_classes/xstock_spot/eval-cycle.ts:438 · exit E21 server/asset_classes/xstock_spot/eval-cycle.ts:1500
absent input: DI · asset class xStock
taken on: F21 [lanes and strategies run to the end]: eval-cycle.ts:438 (`?? undefined` turns a null DI into undefined) → eval-cycle.ts:834 → eval-cycle.ts:872 (kernel takes its default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:1234 (`?? null` for realDiAtOpen) → E21
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: taken [F21]: S: the trade record carries netEvAtOpen and predictedPwinAtOpen computed from the substitute (the default DI 50; its DI field is marked defaulted); realDiAtOpen is written null · R6: row + log + counter: eval-cycle.ts:1393 (trade row with realDiAtOpen null and the kernel DI stamped as defaulted, vts-runner.ts:5322), :1477 and :1469
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1393 `registerOpenVtsTrade(xOpenTrade)` (netEvAtOpen, predictedPwinAtOpen), written in the exit branch
VERDICT: ___

## K041 · KEEP-S-COMPUTED · card C07 X2.5#2 site server/asset_classes/xstock_spot/eval-cycle.ts:834 · exit E2 server/asset_classes/xstock_spot/eval-cycle.ts:930
absent input: DI · asset class xStock
taken on: F2 [fill policy refuses]: eval-cycle.ts:438 → eval-cycle.ts:834 (copies undefined) → eval-cycle.ts:872 (kernel default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:895 → E2
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: taken [F2]: S: the refusal row carries takerNetEv and makerNetEvAdjusted computed from the substitute (the default DI 50) · R6: row + counter: eval-cycle.ts:910 and :896
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:919 `takerNetEv: _xMtDecision.takerNetEV`, written in the exit branch
VERDICT: ___

## K042 · KEEP-S-COMPUTED · card C07 X2.5#2 site server/asset_classes/xstock_spot/eval-cycle.ts:834 · exit E3 server/asset_classes/xstock_spot/eval-cycle.ts:984
absent input: DI · asset class xStock
taken on: F3 [EV at or below the VTS floor]: eval-cycle.ts:438 → eval-cycle.ts:834 (copies undefined) → eval-cycle.ts:872 (kernel default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:934 → E3
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: taken [F3]: S: the refusal row carries netEv and takerNetEv computed from the substitute (the default DI 50) · R6: row + counter: eval-cycle.ts:959 and :935
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:971 `netEv: _xPolicyDecision.chosenNetEV`, written in the exit branch
VERDICT: ___

## K043 · KEEP-S-COMPUTED · card C07 X2.5#2 site server/asset_classes/xstock_spot/eval-cycle.ts:834 · exit E5 server/asset_classes/xstock_spot/eval-cycle.ts:1087
absent input: DI · asset class xStock
taken on: F5 [marketable maker dropped]: eval-cycle.ts:438 → eval-cycle.ts:834 (copies undefined) → eval-cycle.ts:872 (kernel default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:1051 → E5
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: taken [F5]: S: the refusal row carries takerNetEv computed from the substitute (the default DI 50) · R6: row + log + counter: eval-cycle.ts:1070, :1055 and :1056
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1078 `takerNetEv: _xMtDecision.takerNetEV`, written in the exit branch
VERDICT: ___

## K044 · KEEP-S-COMPUTED · card C07 X2.5#2 site server/asset_classes/xstock_spot/eval-cycle.ts:834 · exit E13 server/asset_classes/xstock_spot/eval-cycle.ts:1500
absent input: DI · asset class xStock
taken on: F13 [open proceeds to the end]: eval-cycle.ts:438 → eval-cycle.ts:834 (copies undefined) → eval-cycle.ts:872 (kernel default 50 at net-expectancy-kernel.ts:97) → eval-cycle.ts:1235 → E13
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: taken [F13]: S: the trade record carries netEvAtOpen and predictedPwinAtOpen computed from the substitute (the default DI 50; its DI field is marked defaulted); realDiAtOpen is written null · R6: row + log + counter: eval-cycle.ts:1393 (trade row with realDiAtOpen null and the kernel DI stamped as defaulted, vts-runner.ts:5322), :1477 and :1469
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1393 `registerOpenVtsTrade(xOpenTrade)` (netEvAtOpen, predictedPwinAtOpen), written in the exit branch
VERDICT: ___

## K045 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E4 server/asset_classes/xstock_spot/eval-cycle.ts:812
absent input: DNA fields · asset class xStock
taken on: F4 [pattern detected with fields missing, then normalizer validity drop]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E4
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:812 continue `continue;` · CLASS: taken [F4]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + counter: eval-cycle.ts:800 and :793
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:807 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K046 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E6 server/asset_classes/xstock_spot/eval-cycle.ts:930
absent input: DNA fields · asset class xStock
taken on: F6 [pattern detected with fields missing, then fill policy refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E6
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:930 continue `continue;` · CLASS: taken [F6]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + counter: eval-cycle.ts:910 and :896
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:925 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K047 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E7 server/asset_classes/xstock_spot/eval-cycle.ts:984
absent input: DNA fields · asset class xStock
taken on: F7 [pattern detected with fields missing, then EV at or below the floor]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E7
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:984 continue `continue;` · CLASS: taken [F7]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + counter: eval-cycle.ts:959 and :935
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:979 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K048 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E8 server/asset_classes/xstock_spot/eval-cycle.ts:1032
absent input: DNA fields · asset class xStock
taken on: F8 [pattern detected with fields missing, then pre-open gate refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E8
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1032 continue `continue;` · CLASS: taken [F8]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + counter: eval-cycle.ts:1015 and :1000
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1027 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K049 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E9 server/asset_classes/xstock_spot/eval-cycle.ts:1087
absent input: DNA fields · asset class xStock
taken on: F9 [pattern detected with fields missing, then marketable maker dropped]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E9
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1087 continue `continue;` · CLASS: taken [F9]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1070, :1055 and :1056
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1082 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K050 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E10 server/asset_classes/xstock_spot/eval-cycle.ts:1127
absent input: DNA fields · asset class xStock
taken on: F10 [pattern detected with fields missing, then taker with no ask]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E10
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1127 continue `continue;` · CLASS: taken [F10]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1126 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K051 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E11 server/asset_classes/xstock_spot/eval-cycle.ts:1136
absent input: DNA fields · asset class xStock
taken on: F11 [pattern detected with fields missing, then taker ask size short or unknown]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E11
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1136 continue `continue;` · CLASS: taken [F11]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1134 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K052 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E12 server/asset_classes/xstock_spot/eval-cycle.ts:1152
absent input: DNA fields · asset class xStock
taken on: F12 [pattern detected with fields missing, then booked price inverts the trade]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E12
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1152 continue `continue;` · CLASS: taken [F12]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1151 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K053 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E13 server/asset_classes/xstock_spot/eval-cycle.ts:1159
absent input: DNA fields · asset class xStock
taken on: F13 [pattern detected with fields missing, then entry window refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E13
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1159 continue `continue;` · CLASS: taken [F13]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1158 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K054 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E14 server/asset_classes/xstock_spot/eval-cycle.ts:1168
absent input: DNA fields · asset class xStock
taken on: F14 [pattern detected with fields missing, then level re-base refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E14
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1168 continue `continue;` · CLASS: taken [F14]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1167 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K055 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E15 server/asset_classes/xstock_spot/eval-cycle.ts:1174
absent input: DNA fields · asset class xStock
taken on: F15 [pattern detected with fields missing, then stop too close at fill]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E15
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1174 continue `continue;` · CLASS: taken [F15]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1173 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K056 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E16 server/asset_classes/xstock_spot/eval-cycle.ts:1201
absent input: DNA fields · asset class xStock
taken on: F16 [pattern detected with fields missing, then booked price cannot size]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E16
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1201 continue `continue;` · CLASS: taken [F16]: S: the row carries stop and target levels computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them; the fill cannot be told from a detector value) · R6: row + log + counter: eval-cycle.ts:1111, :1099 and :1100
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1200 `_xRefuseBooking(...)` called by this branch; the closure body (1110-1123) writes the row at :1118 `resolvedStopPrice: stopLoss, resolvedTargetPrice: takeProfit` in the row written by this branch
VERDICT: ___

## K057 · KEEP-S-COMPUTED · card C07 X2.7#1 site server/asset_classes/xstock_spot/eval-cycle.ts:577 · exit E17 server/asset_classes/xstock_spot/eval-cycle.ts:1500
absent input: DNA fields · asset class xStock
taken on: F17 [pattern detected with fields missing, then run to the end]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E17
exit line: server/asset_classes/xstock_spot/eval-cycle.ts:1500 fallthrough to function end `` · CLASS: taken [F17]: S: the trade record carries stop and target computed from the substitute (a signal built with the filled-in fields, where the strategy derives levels from them) · R6: row + log + counter: eval-cycle.ts:1393, :1477 and :1469
re-pass evidence: server/asset_classes/xstock_spot/eval-cycle.ts:1393 `registerOpenVtsTrade(xOpenTrade)` stop/target from the built signal
VERDICT: ___

## K058 · KEEP-S · card C07 X2.10#1 site server/core/math/cost-model.ts:245 · exit E2 server/core/math/cost-model.ts:251
absent input: measured spread · asset class xStock
taken on: F1 [no sample for the symbol]: friction-sample-store.ts:134 → cost-model.ts:247 (null) → cost-model.ts:248 (not-null test false) → cost-model.ts:251 → E2 || F2 [sample older than the freshness window]: friction-sample-store.ts:135 → cost-model.ts:247 (null) → cost-model.ts:248 (not-null test false) → cost-model.ts:251 → E2 || F3 [negative sentinel or NaN spread]: friction-sample-store.ts:136 → cost-model.ts:247 (null) → cost-model.ts:248 (not-null test false) → cost-model.ts:251 → E2
exit line: server/core/math/cost-model.ts:251 return `return { ...defaults, spreadSource: 'static_fallback' };` · CLASS: taken [F1,F2,F3]: S: returns the static default spread in the spread slot; the only mark is the spreadSource field · R6: nothing logged; the returned object carries spreadSource static_fallback (cost-model.ts:251)
re-pass evidence: server/core/math/cost-model.ts:251 `return { ...defaults, spreadSource: 'static_fallback' };`
VERDICT: ___

## K059 · KEEP-S-COMPUTED · card C08 X4.3#1 site server/services/active-execution-engine.ts:3551 · exit E2 server/services/active-execution-engine.ts:3588
absent input: sigma · asset class xStock
taken on: F2 [cold mark past the allowance]: server/services/active-execution-engine.ts:3551 passes sigmaRatePerSec null, server/asset_classes/xstock_spot/mark-staleness.ts:182 returns the floor ceiling (basis no_sigma), server/services/active-execution-engine.ts:3564, server/services/active-execution-engine.ts:3567, server/services/active-execution-engine.ts:3
exit line: server/services/active-execution-engine.ts:3588 continue `continue;` · CLASS: taken [F2]: S: the alert detail carries a ceiling computed from the substitute, presented as a measured ceiling · R6: row (price-skip alert, server/services/active-execution-engine.ts:1544, past threshold) + log (server/services/active-execution-engine.ts:3579)
re-pass evidence: server/services/active-execution-engine.ts:3587 `ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s` in the price-skip detail of this branch
VERDICT: ___

## K060 · KEEP-S-COMPUTED · card C08 X4.3#2 site server/services/rtb-retirement-ask.ts:66 · exit E4 server/services/rtb-retirement-ask.ts:84
absent input: sigma · asset class xStock
taken on: F4 [within floor, plausible]: server/services/rtb-retirement-ask.ts:66, server/services/rtb-retirement-ask.ts:71, server/services/rtb-retirement-ask.ts:76 false, server/services/rtb-retirement-ask.ts:84 → E4
exit line: server/services/rtb-retirement-ask.ts:84 return `return { ok: true, ask: sides.ask, bid: sides.bid, ageMs, basis: 'xstock_equities_tick', readAtMs: nowMs, ceil` · CLASS: taken [F4]: S: the ok result carries ceilingMs computed from the substitute, which the retirement age check reads as a real ceiling · R6: nothing
re-pass evidence: server/services/rtb-retirement-ask.ts:84 `ceilingMs: ceiling.ceilingMs`
VERDICT: ___

## K061 · KEEP-S · card C08 N6#2 site server/services/fx5-scanner.ts:1197 · exit E1 server/services/fx5-scanner.ts:1228
absent input: VN out of range · asset class crypto
taken on: F1 [no OHLC closes for the pair]: server/services/fx5-scanner.ts:1197 length test false, VolNoise is set to 0.6 directly, server/services/fx5-scanner.ts:1198 range test false → E1 || F2 [closes present, computed VN out of range or non-finite]: server/services/fx5-scanner.ts:1197 computes it, server/services/fx5-scanner.ts:1198 range test true → VolNoise = 0.6 → E1
exit line: server/services/fx5-scanner.ts:1228 return `return { ...s, symbol: normalizedSymbol, LQ, VolNoise, DI, volumeUSD, dbsScore, dbsCategory, dbsSlope, atr: at` · CLASS: taken [F1,F2]: S: the returned object carries VolNoise 0.6, indistinguishable from a measured 0.6 · R6: nothing: server/services/fx5-scanner.ts:1198 substitutes silently
re-pass evidence: server/services/fx5-scanner.ts:1228 `return { ...s, ..., VolNoise, ...`
VERDICT: ___
