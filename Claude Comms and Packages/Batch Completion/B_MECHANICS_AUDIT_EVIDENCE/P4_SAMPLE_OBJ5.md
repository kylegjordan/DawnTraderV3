# P-4 re-derivation sample: OBJ-5 (chain trace)

- **Leg:** OBJ-5. **Table under test:** `OBJ5_CHAIN_TRACE_PIN.md`.
- **Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Read from the `pin101m` scratchpad checkout (HEAD confirmed at the pin, `git status --porcelain` empty). Paths below are relative to `server/`.
- **Reader:** a second helper, not the author of the trace. Code read only; no runtime, database or server.
- **Rule applied:** pre-audit section 3.2. Systematic selection in file order, every k-th row from the first. Outcome-field substitution rows (pre-audit 1.5 table) all read. Error = citation does not resolve at the pin, or class or absent-input behaviour wrong. A `~` line resolves within 15 lines. Acceptance: 0 stands; 1 patch and widen; 2 or more, re-run. Whether any behaviour is right is not judged.

## Stratum 1: all hop rows, both classes

151 hop rows in sections 1 and 2 (crypto 112, xStock 39). The section 3 H1-H18 table is not counted. Target 12, k = floor(151/12) = 12, rows 1, 13, ... 145 = **13 rows drawn**.

| # | row | class | tag | verdict | evidence |
|---|---|---|---|---|---|
| 1 | C1.1 | crypto ok | REFUSES | OK | `services/fx5-scanner.ts:657-662` `getScreenerFilters(... filterPath: 'active_quant' })`, `if (!filters) { console.warn(...No filters found for active_quant...); return null; }` |
| 13 | C2.4 | crypto ok | REFUSES | OK | `services/signal-orchestrator.ts:2557` `if (!ohlcData \|\| ohlcData.length < 10) continue;` (pattern); `:2811-2812` `... length < 20) { return signals;` (quant). Neither site logs or counts; the drop itself is as stated. Row has no line number of its own. |
| 25 | C2.16 | crypto ok | PASSES | OK | `signal-orchestrator.ts:3129-3130` `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined; sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` Pattern path the same at `:2707-2708`. |
| 37 | C3.11 | shared ok | SUBSTITUTES | OK | `signal-orchestrator.ts:1080` `_phase15bDbsCategory = mceCtx?.directionalBias?.category ?? 'UNKNOWN';` (initialized `'UNKNOWN'`, so a throw also leaves it). |
| 49 | C4.6 | shared ok | THROWS | OK | `core/rtb/ready_to_buy_service.ts:2762-2767` `if (!input.assetClass) { ... throw new Error(...[B79.0n.RTB][STAMP_MISSING]...)`; `:2772-2777` `if (!resolvedAssetClass) throw ...STAMP_INVALID`. |
| 61 | C5.8 | shared ok | SUBSTITUTES | OK | `ready_to_buy_service.ts:2400` `if (p.target == null \|\| !Number.isFinite(p.target)) return { r: -Infinity, ...}`; `:2403` `if (!p.assetClass) return { r: -Infinity, ...}`. Not stated by the row: class first falls back `signal.assetClass` to `meta.assetClass` to the caller's `assetClass` (`:2354-2356`); `-Infinity` only when all three are absent. |
| 73 | C7.3 | shared ok | REFUSES | OK | `services/active-execution-engine.ts:9347-9352` `const _amrStamp = asValidAssetClass(signal.metadata?.assetClass); if (!_amrStamp) { ... return { opened: false, stage: 'STAMP_MISSING', ...` |
| 85 | C8.5 | shared ok | SUBSTITUTES | OK | `active-execution-engine.ts:8586-8587` `sigMeta.signalType \|\| 'QUANT'`; `sigMeta.patternType \|\| null`. |
| 97 | C9.7 | shared ok | SUBSTITUTES | OK | `services/tec-evaluator.ts:438-439` `DI: input.DI ?? 50, VolNoise: input.volNoise ?? 0.3`. Upstream, the engine has already substituted the same values (`active-execution-engine.ts:5017-5018` `readMeasuredOr(metadata?.di_at_open, 50)`, `..vol_noise_at_open, 0.3`), so for that caller the cited `??` does not receive an absent value. |
| 109 | C10.10 | shared ok | REFUSES | OK | `active-execution-engine.ts:6638-6644` `_persistedTrade = await storage.updateClosedTrade(...)`; `if (!_persistedTrade) { console.warn(...CLOSE_ALREADY_BOOKED...); return; }` before learning emit. The paper-xStock guarded path returns on `!result.committed` (`:6628`). |
| 121 | X2.2 | xStock ok | PASSES | OK | `asset_classes/xstock_spot/detect-indicators.ts:31-33` `dbsScore: propagatedDbs?.score, dbsCategory: ..., dbsSlope: ...` |
| 133 | X3.2 | xStock ok | REFUSES | OK | `asset_classes/xstock_spot/active-dispatch.ts:201-204` `const safety = await resolveXstockFillSafetyConfig(); if (!safety) { _configClosedSkips++; return; }`; resolver returns null on missing keys or a throw (`fill-safety-config.ts:86-103`). |
| 145 | X4.5 | xStock ok | REFUSES | **ERROR** (session ruling) | `active-execution-engine.ts:1182-1187` venue pause returns `pass: false`; cold tick at `:1205-1206` (`applyXstockEntryTickAge`; `if (!_tickAge.ok) return { pass: false, ...`), which is 5-6 lines past the cited `aee:1180-1200` (the range does hold the cold_tick comment at `:1197`). Reasons at `services/execution/depth-source.ts:86-89`. The range is unmarked and misses this code, so the citation does not resolve; the 15-line tolerance applies to `~` lines only. Behaviour tag REFUSES is correct. |

**At the original size: 1 error in 13 (X4.5).** Acceptance row fired: **"1 error"**: the row is patched and the stratum is widened to twice its target.

**Corrected text, X4.5:** `venue_transition_pause` (`aee:1182-1187`), `cold_tick` (`aee:1205-1206`).

### Widening to 24 rows

The same sequence with offset floor(k/2) = 6 (rows 7, 19, 31, ...), first 11 taken (rows 7 to 127; 139 and 151 not needed).

| # | row | class | tag | verdict | evidence |
|---|---|---|---|---|---|
| 7 | C1.7 | crypto ok | REFUSES | OK | `services/active-filter-pool.ts:258-263` returns `'symbol_unparseable'` / `quote_not_admitted:`; `:320-326` logs and `continue`. |
| 19 | C2.10 | crypto ok | SUBSTITUTES | OK | `signal-orchestrator.ts:2390-2393` literal `settings`; `:2889` `settings.smaLength \|\| 20`. |
| 31 | C3.5 | shared ok | REFUSES | OK | `services/active-position-sizing.ts:233-235` guardrail refusal; `:197-204` price and stop return `invalidResult`; `signal-orchestrator.ts:981-984` `sizing_zero`, `return null`. |
| 43 | C3.17 | crypto ok | SUBSTITUTES | OK | `core/math/cost-model.ts:232` (cited `~:233`) `getOrSetCostMetrics`; `core/cache/cost-cache.ts:184-197` seeds default slippage and spread on a miss; fee via `getCachedNumberRequired` (`cost-model.ts:118-119`). |
| 55 | C5.2 | shared ok | SUBSTITUTES | OK | `ready_to_buy_service.ts:1087` `metadata.finalScore ?? parseFloat(signal.finalScore \|\| '0.5')`; `:1099` `regimeWeight ?? 0.5`; `:1263` `trendStrength ?? 0.5`. |
| 67 | C6.4 | shared ok | SUBSTITUTES | OK | `active-execution-engine.ts:7238` `parseFloat(signal.finalScore \|\| '0')`. |
| 79 | C7.9 | shared ok | REFUSES | OK | `active-execution-engine.ts:8054-8062` `if (!_gate.pass) { ... return { opened: false, stage: 'DEPTH_GATE'`; reasons set in `:1180-1220`. |
| 91 | C9.1 | shared ok | SUBSTITUTES | OK, incomplete | `active-execution-engine.ts:3270` non-connection errors rethrow; else the last good list. Not stated by the row: with no earlier good list it returns `null` (`:3271-3273`) and the cycle returns without checking (`:3330`). |
| 103 | C10.4 | shared ok | SUBSTITUTES | OK | `order-placer.ts:133` `closeFillFull(...)`; `depth-walk.ts:105-118` extrapolates the remainder. |
| 115 | X1.3 | xStock ok | SUBSTITUTES | OK | `asset_classes/xstock_spot/scanner.ts:929, 945-946` `?? -1`; depth gate skips on the sentinel (`global-filter.ts:137-138`, `pattern-filter.ts:226-227`). |
| 127 | X2.8 | xStock ok | SUBSTITUTES | OK | `asset_classes/xstock_spot/eval-cycle.ts:714-715` `adx ?? 0`, `volatility ?? 0` into `calculateRegimeScore`, then `finalScore` (`:719`). |

**At the widened size: 1 error in 24, no further error.** Acceptance row fired: **"1 error"** (row patched, stratum widened; the "2 or more" row did not fire). **Result: the stratum stands, with X4.5 patched in the trace.**

## Stratum 2: outcome-field substitution rows (pre-audit 1.5), all read

The 1.5 table has 5 field rows holding 8 substitutions; each is read below.

| # | field: substitution | verdict | evidence |
|---|---|---|---|
| 1 | entry price: maker limit `?? signal.entryPrice` | OK | `active-execution-engine.ts:8109` `const _b72cLimit = makerEntryOf(signal.metadata) ?? signal.entryPrice;` booked as `actualEntryPrice = _b72cLimit` when resting as maker. `makerEntryOf` is null for a non-sided triple or an absent stamp (`core/trading/crypto-birth-levels.ts:50-53`). |
| 2 | exit: missing stop or target becomes -/+Infinity | OK | `active-execution-engine.ts:5079-5080` (outage) and `:5163-5164` `stopPrice: stopLoss ?? -Infinity, targetPrice: takeProfit ?? Infinity`. These are the trigger levels, not a booked price. Guard `:5020` `if (stopLoss !== null \|\| takeProfit !== null)`: with both missing neither call runs. |
| 3 | exit: flatten or outage booking with no bids uses a reference price | OK | `active-execution-engine.ts:6072` `coldBookReferencePrice: _isFlatten ? exitPrice : _outageCap ? _outageCap.price : undefined`; `services/execution/order-placer.ts:132-137` used only when bids are empty; `core/math/trade-pnl.ts:167-168` worsens it by `penaltyBps`. |
| 4 | exit: short depth is extrapolated | OK | `services/execution/depth-walk.ts:105-118` `if (!walked.exhausted) return ...`; else remainder priced at the deepest touched level `* (1 - bps/10_000)`. |
| 5 | quantity: partial book shrinks the position to the fill | OK | `active-execution-engine.ts:8349-8352` `if (_openFill.status === 'partial') {warn} quantity = _openFill.fillQty;` |
| 6 | cost: entry fee and slippage fall back to the trade record | OK | `active-execution-engine.ts:6231-6232` position value non-finite and record finite: take `trade.fees` / `trade.slippage`; `:6233-6235` neither: refuse. |
| 7 | label: `signalType \|\| 'QUANT'` | OK | `active-execution-engine.ts:8586`; also `signal-orchestrator.ts:1712`. |
| 8 | label: `strategyName \|\| 'unknown'` (event only) | **ERROR** (session ruling: C10.9) | `active-execution-engine.ts:6958` `emitTradeClosed({... strategy: position.strategyName \|\| 'unknown'`. The same substitution is also at `:6330` (`dataAggregator.capture('TRADE_OUTCOME'`, which appends to a file, `services/data-aggregator.ts:136`), `:6682` (a `PaperTradeRecord` for `recordPaperTrade`), and `:6898/:6908` (diagnostics). So "(event only)" is wrong: the fallback also writes the TRADE_OUTCOME capture and the paper-trade audit record. |

**1 error in 8 (row 8, trace row C10.9).** Acceptance row fired: **"1 error"**: patched; widening not possible, the stratum was already read in full. No second error, so the "2 or more" row did not fire.

**Corrected text, C10.9:** `position.strategyName || 'unknown'` is substituted in the trade-closed event (`aee:6958`), in the TRADE_OUTCOME capture (`aee:6330`) and in the paper-trade audit record (`aee:6682`). The pre-audit 1.5 "(event only)" is wrong for the same reason.

## Not settled
- C9.1 (the no-earlier-list arm) and C5.8 (the class fallback chain) leave something out; nothing they state was found false, so neither is counted. The session may rule otherwise; a further error in stratum 1 would force a full re-run.
- Only the drawn rows were re-read (24 of 151 in stratum 1).
- `OBJ5_CHAIN_TRACE_PIN.md` was not edited; the session patches it.
