# Direction-leg reading packet 4 of 4

For each entry, read the excerpt, the construct facts, the clause and the fork's conditions, and give ONE verdict with one line of reason naming the excerpt line(s) you used:
- **IMPLIES**: the fork conditions plus the clause's stated condition give the required outcome.
- **CONTRADICTS**: they give the opposite outcome.
- **DOES-NOT-DECIDE**: the code shown is enough to judge, and neither the clause nor the fork conditions settle the head.
- **OTHER-CONSTRUCT**: the stated condition is about a construct other than the one cited.
- **INSUFFICIENT-EXCERPT**: the excerpt does not show enough code to judge (say what is missing).
Wording is not an error if the fork's conditions settle the branch: such an entry is IMPLIES (say what the wording gets wrong in your reason).
Judge from this packet only. Do not open the repository or any other file: the excerpt is the code to judge.

## P4-01

- cut: `server/core/rtb/ready_to_buy_service.ts:1904` · read: line 1905 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'invalid_limit' || _p11 === 'age_unknown'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F6: not reached: ready_to_buy_service.ts:1904, the plan-age check is not invalid on this cell
- fork conditions (card C6.5#1): PATH F6 [price-age value null or invalid, plan not stale] · SHAPE-EXITS E5 (F6) [plan-age row absent · price-age value invalid; price-age value invalid · plan not stale]

```
1899             const k = `${mode}:${_p11Class ?? 'unresolved'}`;
1900             if (!this._planAgeOffLogged.has(k)) {
1901               this._planAgeOffLogged.add(k);
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904 >         } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907           } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
```

## P4-02

- cut: `server/services/active-execution-engine.ts:8338` · read: line 8340 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(_openFill.status !== 'filled' && _openFill.status !== 'partial'))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8338, the fill status is filled or partial
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8333       if (_openFill.status === 'rejected') {
8334         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} — skipping trade`);
8335         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFill.reason ?? 'no fillable book'}`);
8336         return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable book'}` };
8337       }
8338 >     if (!(!(_openFill.status !== 'filled' && _openFill.status !== 'partial'))) {
8339         // `delayed` is a live-only outcome paper never produces; any other status → skip.
8340         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} — skipping trade`);
8341         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${_openFill.status}`);
8342         return { opened: false, stage: 'FILL_REJECTED', reason: `fill non-filled status=${_openFill.status}` };
8343       }
8344       // P19-B4b.1 (Langston hold #1): SIZE DOWN to the ACTUAL filled qty. Reassigning
8345       // `quantity` here is the SINGLE point that makes every downstream consumer — trade +
8346       // open-position record writes, portfolio heat, risk-concentration weights, broadcasts,
8347       // SLAL — use the filled qty, never the requested qty (the partial-open exposure
8348       // split-brain). The EV/risk pre-checks ran earlier on the requested size, correctly.
8349       if (_openFill.status === 'partial') {
8350         console.warn(`[P19-B4b.1][OPEN_PARTIAL:${this.mode}] ${signal.symbol} requested=${quantity} filled=${_openFill.fillQty} remaining=${_openFill.remainingQty} — sizing position to filled qty`);
8351       }
8352       quantity = _openFill.fillQty;
8353       if (!(quantity > 0)) {
```

## P4-03

- cut: `server/core/rtb/ready_to_buy_service.ts:1904` · read: line 1905 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'invalid_limit' || _p11 === 'age_unknown'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: ready_to_buy_service.ts:1904, plan-age off or plan not stale, never invalid_limit
- fork conditions (card C6.5#1): PATH F2 [plan-age row absent and price-age row absent, park/cap setting unreadable] · SHAPE-EXITS E7 (F2) [plan-age row absent · price gate passes, a promotion setting unreadable; price-age row absent · plan not stale, a promotion setting unreadable]

```
1899             const k = `${mode}:${_p11Class ?? 'unresolved'}`;
1900             if (!this._planAgeOffLogged.has(k)) {
1901               this._planAgeOffLogged.add(k);
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904 >         } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907           } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
```

## P4-04

- cut: `server/services/active-execution-engine.ts:8055` · read: line 8082 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_gate.pass`
- exit in that arm: `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed readings ride  at :8060`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: active-execution-engine.ts:8055, the gate refusal returns first
- fork conditions (card C7.9#2): PATH F1 [config absent or book absent, so the gate returns pass=false] · SHAPE-EXITS E1 (F1) [config null · gate reached; snapshot null · gate reached and not in a venue pause]

```
8050       // config / cold / thin / insufficient book skips the open loudly (observable counter).
8051       // B-PRICE-FEED-COVERAGE increment 0, Step 7: count every evaluation BEFORE asking, so the block counter has a
8052       // denominator — zero blocks then means "evaluated N times, refused none", never "maybe never ran" (#661 leg 3).
8053       recordDepthGateEvaluation(_openClass);
8054       const _gate = await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity);
8055 >     if (!_gate.pass) {
8056         console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_gate.reason} — skipping open`);
8057         recordDepthGateBlock(_openClass, _gate.reason); // fine-grained per-class counter (unchanged)
8058         // P19-B6.5e: ALSO fold into the I3 invariant so the open no longer vanishes from attempts=opened+blocked+openFailed.
8059         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DEPTH_GATE', _gate.reason);
8060         return {
8061           opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind,
8062           // P5: the feed readings ride only the attach-set kinds of each class; the out-set kinds carry none (NULL).
8063           // B-STALE-BOOK-DEPTH-REFUSAL P-7: crypto's warmth kinds now attach too, and both readers get the ages the gate judged.
8064           ...(_openClass === 'xstock_spot' && depthKindTakesFeedReadings(_gate.kind)
8065             ? { audit: readXstockFeedReadings(signal.symbol, _gate.kind.startsWith('hollow_book:'), Date.now(), depthGateAges(_gate)) }
8066             : _openClass === 'crypto_spot' && cryptoDepthKindTakesFeedReadings(_gate.kind)
8067               ? { audit: readCryptoFeedReadings(signal.symbol, depthGateAges(_gate)) } : {}),
8068         };
8069       }
8070   
```

## P4-05

- cut: `server/services/rtb-retirement-ask.ts:63` · read: line 69 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(tick.raw.askQty !== null && tick.raw.askQty > 0)`
- exit in that arm: `return { ok: false, reason: 'xstock_ask_qty_absent' }; at :63`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: rtb-retirement-ask.ts:63, the ask-quantity refusal returns first
- fork conditions (card X4.2#1): PATH F4 [two-sided, ask quantity absent] · SHAPE-EXITS E4 (F4) [ask quantity unusable · sides usable]

```
58         const tick = getLatestEquityTick(signal.symbol);
59         if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };
60         if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };
61         const sides = xstockTransactableSides(tick.raw);
62         if (sides === null) return { ok: false, reason: 'xstock_not_two_sided' };
63 >       if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };
64         const ageMs = nowMs - tick.tsMs;
65         // σ is a pure-memory read; a miss lands the ceiling on its FLOOR — the exit's own fail-closed direction.
66         const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());
67         const ceiling = computeStalenessCeiling(
68           {
69             currentPrice: tick.price,
70             stopPrice: Number.isFinite(signal.stopPrice) ? signal.stopPrice : null,
71             sigmaRatePerSec: sigma?.sigmaRatePerSec ?? null,
72             sigmaAgeMs: sigma?.ageMs ?? null,
73           },
74           readXstockMarkStalenessConfig(),
75         );
76         if (!(ageMs >= 0) || ageMs > ceiling.ceilingMs) return { ok: false, reason: 'xstock_stale' };
77         const cfg = resolveBookStateConfigSync();
78         const spread = (sides.ask - sides.bid) / ((sides.ask + sides.bid) / 2);
```

## P4-06

- cut: `server/services/signal-orchestrator.ts:1261` · read: line 1262 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!_mtPolicyDecision.admitted`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1261, the fill policy admits under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1256         urgencyClass: entryUrgencyClassForFamily(STRATEGY_FAMILY_MAP[_canonicalStrategy]),
1257         haircut: resolveMakerTakerHaircut(sizingContext.assetClass),
1258       });
1259       const _entryFillPolicy = resolveFillPolicy(sizingContext.assetClass, 'entry');
1260       const _mtPolicyDecision = applyMakerTakerFillPolicy(_mtDecision, _entryFillPolicy, 0);
1261 >     if (!_mtPolicyDecision.admitted) {
1262         console.log(
1263           `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT] ${rawSignal.symbol}/${strategyId}: ` +
1264           `policy=${_entryFillPolicy} reason=${_mtPolicyDecision.reason} ` +
1265           `taker=${_mtDecision.takerNetEV.toFixed(6)} maker_adj=${_mtDecision.makerNetEVAdjusted.toFixed(6)}`,
1266         );
1267         // B-NETEV-REFUSAL-INSTRUMENT site A0 (row 152, P-2): the fill-policy refusal happens BEFORE the SQE,
1268         // so until now it reached the console only and no refusal record existed for it. One row per
1269         // refusal, keyed by the attempt's signalId (minted above at generateSignalId). No arm was chosen,
1270         // so net_ev is null by construction; both arms' prices are carried. Capture never throws and
1271         // never changes the decision (refusal-capture.ts header).
1272         captureArchivedRefusal({
1273           site: 'A0',
1274           signalId,
1275           mode: tradingModeToRunMode(this.mode),
1276           symbol: rawSignal.symbol,
```

## P4-07

- cut: `server/services/active-execution-engine.ts:8292` · read: line 8294 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!_consumption.fresh`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8292, the consumption snapshot is fresh
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8287       // process-monotonic elapsed duration and reuses the exact threshold resolved by
8288       // `_evaluateOpenDepthGate`; there is no config reread and no awaited work between
8289       // this decision and `openOrder`.
8290       const _consumptionArm = _b72ChosenMode === 'maker' ? 'maker_to_taker' : 'direct_taker';
8291       const _consumption = assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs);
8292 >     if (!_consumption.fresh) {
8293         recordDepthGateBlock(_openClass, _consumption.reason);
8294         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'CONSUMPTION_FRESHNESS', _consumption.reason);
8295         console.warn(
8296           `[B-ENTRY-CONSUMPTION-FRESHNESS][CONSUMPTION_BLOCK] symbol=${signal.symbol} class=${_openClass} ` +
8297           `arm=${_consumptionArm} gateAgeMs=${_gate.snapshot.ageMs} elapsedMs=${_consumption.elapsedMs ?? 'invalid'} ` +
8298           `ageMs=${_consumption.ageMs ?? 'invalid'} limitMs=${_gate.warmthMaxAgeMs} reason=${_consumption.kind}`,
8299         );
8300         return {
8301           opened: false, stage: 'CONSUMPTION_FRESHNESS', reason: _consumption.reason, stageKind: _consumption.kind,
8302           // B-STALE-BOOK-DEPTH-REFUSAL P-7: the gate's ages on both classes; crypto now attaches too.
8303           ...(_openClass === 'xstock_spot' ? { audit: readXstockFeedReadings(signal.symbol, false, Date.now(), depthGateAges(_gate)) }
8304             : _openClass === 'crypto_spot' ? { audit: readCryptoFeedReadings(signal.symbol, depthGateAges(_gate)) } : {}),
8305         };
8306       }
8307       _entryBookConsumptionAgeMs = _consumption.ageMs;
```

## P4-08

- cut: `server/services/fx5-scanner.ts:1082` · read: line 1087 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `survivorAny.dbsScore === undefined && ohlcEntry && ohlcEntry.ohlcFull && ohlcEntry.ohlcFull.length >= 20`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: server/services/fx5-scanner.ts:1082, no usable OHLC, or atr not above 0 at :1084
- fork conditions (card C1.5#1): PATH F2 [survivor has no dbsScore and no usable OHLC or atr<=0] · SHAPE-EXITS E1 (F2) [dbsScore undefined · OHLC unusable or atr not above 0]

```
1077           let dbsScore = survivorAny.dbsScore ?? 0;
1078           let dbsCategory = survivorAny.dbsCategory ?? 'NEUTRAL';
1079           let dbsSlope = survivorAny.dbsSlope ?? 0;
1080           let atrValue = survivorAny.atr ?? 0;
1081           // Fallback compute (B63 behavior) only if pre-compute missing
1082 >         if (survivorAny.dbsScore === undefined && ohlcEntry && ohlcEntry.ohlcFull && ohlcEntry.ohlcFull.length >= 20) {
1083             atrValue = computeATRFromOHLC(ohlcEntry.ohlcFull, 14);
1084             if (atrValue > 0) {
1085               try {
1086                 const dbsResult = computeDirectionalBias(ohlcEntry.ohlcFull, atrValue);
1087                 dbsScore = dbsResult.score;
1088                 dbsCategory = dbsResult.category;
1089                 const priorOHLC = ohlcEntry.ohlcFull.slice(0, -3);
1090                 if (priorOHLC.length >= 20) {
1091                   const priorAtr = computeATRFromOHLC(priorOHLC, 14);
1092                   if (priorAtr > 0) {
1093                     const priorDbs = computeDirectionalBias(priorOHLC, priorAtr);
1094                     dbsSlope = dbsScore - priorDbs.score;
1095                   }
1096                 }
1097               } catch (err) {
```

## P4-09

- cut: `server/services/rtb-retirement-ask.ts:59` · read: line 61 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!tick || !tick.raw`
- exit in that arm: `return { ok: false, reason: 'xstock_no_tick' }; at :59`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: rtb-retirement-ask.ts:59, no tick or raw frame returns first
- fork conditions (card X4.2#1): PATH F1 [no tick or no raw frame] · SHAPE-EXITS E1 (F1) [tick absent · always; raw frame absent · always]

```
54         return { ok: true, ask, bid, ageMs, basis: String(basis), readAtMs: nowMs, ceilingMs: EXIT_TRIGGER_MAX_AGE_MS };
55       }
56   
57       if (cls === 'xstock_spot') {
58         const tick = getLatestEquityTick(signal.symbol);
59 >       if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };
60         if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };
61         const sides = xstockTransactableSides(tick.raw);
62         if (sides === null) return { ok: false, reason: 'xstock_not_two_sided' };
63         if (!(tick.raw.askQty !== null && tick.raw.askQty > 0)) return { ok: false, reason: 'xstock_ask_qty_absent' };
64         const ageMs = nowMs - tick.tsMs;
65         // σ is a pure-memory read; a miss lands the ceiling on its FLOOR — the exit's own fail-closed direction.
66         const sigma = getCachedSigma(signal.symbol, readXstockSigmaCacheConfig());
67         const ceiling = computeStalenessCeiling(
68           {
69             currentPrice: tick.price,
70             stopPrice: Number.isFinite(signal.stopPrice) ? signal.stopPrice : null,
71             sigmaRatePerSec: sigma?.sigmaRatePerSec ?? null,
72             sigmaAgeMs: sigma?.ageMs ?? null,
73           },
74           readXstockMarkStalenessConfig(),
```

## P4-10

- cut: `server/services/active-execution-engine.ts:8670` · read: line 8671 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (stampErr: any)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F24: not reached: active-execution-engine.ts:8670, the ratio stamp does not throw
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8655         // ratio = current balance / the latest anchor event's balance, stamped
8656         // TOGETHER with that anchor's value + version so a later re-anchor can never
8657         // reinterpret this row. No anchor event (legacy-continue state) → HONEST
8658         // NULLs, never a guessed 1.0. A stamp failure never blocks the open.
8659         let _b82RatioStamp: { balanceRatioAtOpen: string; anchorBalanceAtOpen: string; anchorVersionAtOpen: number } | {} = {};
8660         try {
8661           const { getRatioStampInputs } = await import('./portfolio-anchor-service.js');
8662           const stampInputs = await getRatioStampInputs(this.mode as 'paper' | 'live');
8663           if (stampInputs) {
       …
8667               anchorVersionAtOpen: stampInputs.anchorVersion,
8668             };
8669           }
8670 >       } catch (stampErr: any) {
8671           console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);
8672         }
8673   
8674         if (this.mode === 'paper') {
8675           settlePaperEntry = paperEntryPublication.beginWrite(admittingRun);
8676           if (!settlePaperEntry) {
8677             const reason = 'Paper engine stopped before the entry could be written';
8678             rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);
8679             return { opened: false, stage: 'ENGINE_STOPPING', reason };
8680           }
8681         }
8682         const trade = await storage.createClosedTrade(this.mode, {
8683           symbol: signal.symbol,
8684           baseCurrency,
8685           // P19-B8.5 (Langston Step-4 ②): the honest class — WITHOUT this the column
```

## P4-11

- cut: `server/asset_classes/xstock_spot/eval-cycle.ts:1054` · read: line 1234 · form class: arm-leaves
- construct: if, the cut opens its **else** arm · head: `_xEntryFillPolicy === 'maker_preferred' && _xMtDecision.takerNetEV > VTS_NET_EV_FLOOR`
- exit in that arm: `continue; at :1087`
- **required for the clause to hold:** head FALSE (the else arm is taken and its exit runs)
- clause: F13: not reached: server/asset_classes/xstock_spot/eval-cycle.ts:1054, the else arm of the :1051 test drops the marketable maker and continues at :1087 (`continue;`) before the read
- fork conditions (card X2.5#1): PATH F13 [marketable maker dropped] · SHAPE-EXITS E13 (F13) [DI nullish · marketable maker dropped; IMF not run · marketable maker dropped]

```
1046           // paper's risk-derived age ceiling over the scanner's own quote, no spread ceiling on an entry leg. Never the bar
1047           // close, never the mark. `null` ⇒ a maker RESTS (P11, as paper and crypto) and a taker is REFUSED (P9, J4).
1048           const _xEntryAsk = selectVtsXstockEntryAsk(symbol, entryQuote, stopLoss, pairNowMs).ask;
1049           if (_xPolicyDecision.chosenMode === 'maker') {
1050             if (_xEntryAsk !== null && isMarketableAtPlacement({ side: 'buy', transactablePrice: _xEntryAsk, limit: entryPrice })) {
1051               if (_xEntryFillPolicy === 'maker_preferred' && _xMtDecision.takerNetEV > VTS_NET_EV_FLOOR) {
1052                 _xEffectiveMode = 'taker';
1053                 console.log(`[P19-B7.2c][VTS][MARKETABLE_TAKER_FALLBACK] ${symbol}/${strategyKey} (xstock_spot): maker limit ${entryPrice} already marketable (ask=${_xEntryAsk}) — maker_preferred takerNetEV=${_xMtDecision.takerNetEV.toFixed(6)}>${VTS_NET_EV_FLOOR} → opening as taker now`);
1054 >             } else {
1055                 console.log(`[P19-B7.2c][VTS][MAKER_MARKETABLE_DROPPED] ${symbol}/${strategyKey} (xstock_spot): maker limit ${entryPrice} marketable (ask=${_xEntryAsk}) policy=${_xEntryFillPolicy} takerNetEV=${_xMtDecision.takerNetEV.toFixed(6)} — policy forbids fallback or taker does not clear ${VTS_NET_EV_FLOOR}; dropped (non-trade)`);
1056                 counters.signalsRejectedBySQE++;
1057                 if (lane.kind === 'pattern') counters.patternSignalsRejected++;
1058                 else counters.quantSignalsRejected++;
1059                 counters.byStrategy[strategyKey].rejected++;
1060                 counters.nullReasonAggregate['maker_marketable_dropped'] =
1061                   (counters.nullReasonAggregate['maker_marketable_dropped'] ?? 0) + 1;
1062                 if (lane.kind === 'pattern') {
1063                   counters.patternNullReasonAggregate['maker_marketable_dropped'] =
1064                     (counters.patternNullReasonAggregate['maker_marketable_dropped'] ?? 0) + 1;
1065                 } else {
1066                   counters.quantNullReasonAggregate['maker_marketable_dropped'] =
1067                     (counters.quantNullReasonAggregate['maker_marketable_dropped'] ?? 0) + 1;
1068                 }
1069                 try {
       …
1085                   counters.signalsArchived++;
1086                 } catch { counters.archiveFailures++; /* hot path */ }
1087                 continue;
1088               }
1089             } else {
```

## P4-12

- cut: `server/services/active-execution-engine.ts:8081` · read: line 8082 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!_live.live`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8081, the liveness check passes
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8076       // (holiday / LULD halt / glitch / feed death) → block. Same recordDepthGateBlock
8077       // telemetry path; the reason codes (flat_last vs no_data/sparse/liveness_*) distinguish
8078       // a genuine dead market from a feed/config outage. Dormant until B7b (§9.1).
8079       if (_openClass === 'xstock_spot') {
8080         const _live = await evaluateXstockPriceLiveness(signal.symbol);
8081 >       if (!_live.live) {
8082           console.warn(`[P19-B6.6][LIVENESS_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_live.reason} — skipping open`);
8083           recordDepthGateBlock(_openClass, _live.reason); // distinct reason bucket from the depth gate
8084           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'LIVENESS_GATE', _live.reason);
8085           // P5: every liveness token is in the attach set (xStock-only gate).
8086           return { opened: false, stage: 'LIVENESS_GATE', reason: _live.reason, stageKind: _live.kind, audit: readXstockFeedReadings(signal.symbol, false) };
8087         }
8088       }
8089   
8090       // ── P19-B7.2c: post-promotion PENDING maker order (Kyle model, SIMPLIFIED 2026-07-02).
8091       // A maker-chosen promotion does NOT fill now — it RESTS as a state='pending' position
8092       // (holds a slot) at the maker limit (= the signal entry) until the real price trades
8093       // through it (monitor pre-pass → 'open' at limit + maker fee) or the hard-drop deadline
8094       // fires (→ DROPPED, period — no convert re-evaluation). EXCEPT: if the market is ALREADY
8095       // through the limit at placement (best ask ≤ limit for a buy), a real post-only would
8096       // REJECT — so run the stored-taker check instead: the gen-time takerNetEv (the kernel's
```

## P4-13

- cut: `server/services/signal-orchestrator.ts:1216` · read: line 1219 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(_mtGeometry === 'sided' && _mtMakerEntry === null))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1216, the valid stamp records the bid so the malformed-geometry branch is not taken
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1211       const _mtFeeRateMaker = _mtFriction.feeRateMaker;
1212       const _mtFeeRateTaker = _mtFriction.feeRateTaker; // single-source the taker−maker fee delta (Langston Q1)
1213       const _mtGlobalKey = { exchange: '*', assetClass: '*', strategy: '*', regime: '*' };
1214       const _mtGeometry = levelGeometryOf(rawSignal.metadata);
1215       const _mtMakerEntry = makerEntryOf(rawSignal.metadata);
1216 >     if (!(!(_mtGeometry === 'sided' && _mtMakerEntry === null))) {
1217         // Unreachable through the 8c seam (it writes both fields together); a sided flag without its bid is refused, never
1218         // decided on a guessed maker entry.
1219         console.warn(`[8c][LEVEL_GEOMETRY_STAMP_MALFORMED] ${rawSignal.symbol}/${strategyId} — sided without a recorded bid`);
1220         if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'level_geometry_stamp_malformed', strategyId);
1221         return null;
1222       }
1223       const _mtDecision = decideMakerTaker({
1224         entryPrice: rawSignal.entryPrice,
1225         // ⛔⛔ ROW `8c` SWITCH-ON — FLIPPED IN THE SAME COMMIT THAT SIDES THE LEVELS (the condition this comment carried).
1226         // A crypto triple built above is sided: the taker arm enters on the ASK (`rawSignal.entryPrice`), the maker arm
1227         // rests on the BID recorded at the build, and the exits are on the bid — so the spread is IN the geometry and
1228         // `composeSidedFriction` charges none. Every other triple (xStock, an unstamped row) reads 'mid' through the ONE
1229         // reader and keeps the historic arithmetic, where the two arms share one entry.
1230         levelGeometry: _mtGeometry,
1231         entryPriceMaker: _mtGeometry === 'sided' && _mtMakerEntry !== null ? _mtMakerEntry : rawSignal.entryPrice,
```

## P4-14

- cut: `server/services/active-execution-engine.ts:1178` · read: line 1213 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!config`
- exit in that arm: `return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', snapshot: null, warmthMaxA at :1178`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: active-execution-engine.ts:1178, the missing config returns first
- fork conditions (card C7.9#1): PATH F1 [config absent] · SHAPE-EXITS E1 (F1) [config null · always]

```
1173       symbol: string,
1174       assetClass: AssetClass,
1175       orderNotional: number,
1176     ): Promise<OpenDepthGateResult> {
1177       const config = await resolveFillDepthGateConfig(assetClass);
1178 >     if (!config) return { pass: false, reason: 'depth_gate_config_missing', kind: 'depth_gate_config_missing', snapshot: null, warmthMaxAgeMs: null };
1179       // ⛔ row 2 increment C (C-P3): inside a venue-transition pause an xStock entry is refused before any book is read —
1180       // the book at those minutes is the transient the pause exists for (pre-audit A1). Its own reason code.
1181       if (assetClass === 'xstock_spot') {
1182         const _vp = isXstockVenueTransitionPause(new Date());
1183         if (_vp.paused) {
1184           this._venuePauseEntriesRefused++;
1185           console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][ENTRY_GATE] ${symbol}: entry refused — venue_transition_pause ${_vp.window}`);
1186           return { pass: false, reason: `venue_transition_pause ${_vp.window}`, kind: 'venue_transition_pause', snapshot: null, warmthMaxAgeMs: null };
1187         }
1188       }
1189       let snapshot = await getDepthSnapshot(symbol, assetClass);
1190       // B-XSTOCK-BID-TRIGGER-RELAND increment A, P4 ([C5]): the NEWEST xStock row must hold BOTH sides with size. Its own
1191       // reason code (`depth_verdict`), separate from P3's `implausible_spread_entry` so Step 8 can count each.
1192       if (snapshot?.verdict && (snapshot.verdict.bid !== 'ok' || snapshot.verdict.ask !== 'ok' || snapshot.verdict.crossed)) {
1193         // Row 2 increment B (P5): a crossed book refuses here too, under the same reason code with `crossed=true`.
```

## P4-15

- cut: `server/core/rtb/ready_to_buy_service.ts:1904` · read: line 1905 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'invalid_limit' || _p11 === 'age_unknown'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F8: not reached: ready_to_buy_service.ts:1904, the plan is stale with a valid limit, so the :1907 branch is taken
- fork conditions (card C6.5#1): PATH F8 [only price-age row absent, plan-age present and stale] · SHAPE-EXITS E3 (F8) [price-age row absent · plan stale]

```
1899             const k = `${mode}:${_p11Class ?? 'unresolved'}`;
1900             if (!this._planAgeOffLogged.has(k)) {
1901               this._planAgeOffLogged.add(k);
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904 >         } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907           } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
```

## P4-16

- cut: `server/services/signal-orchestrator.ts:1261` · read: line 1702 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_mtPolicyDecision.admitted`
- exit in that arm: `return null; at :1297`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: signal-orchestrator.ts:1261, the fill policy refuses first
- fork conditions (card X3.9#2): PATH F1 [DBS undefined (a context lost between the check at signal-orchestrator.ts:995 and this read, or without directionalBias) or neutral 0; fill policy refuses] · SHAPE-EXITS E2 (F1) [context absent · fill policy refuses; bias absent · fill policy refuses; score nullish · fill policy refuses; neutral zero · fill policy refuses]

```
1256         urgencyClass: entryUrgencyClassForFamily(STRATEGY_FAMILY_MAP[_canonicalStrategy]),
1257         haircut: resolveMakerTakerHaircut(sizingContext.assetClass),
1258       });
1259       const _entryFillPolicy = resolveFillPolicy(sizingContext.assetClass, 'entry');
1260       const _mtPolicyDecision = applyMakerTakerFillPolicy(_mtDecision, _entryFillPolicy, 0);
1261 >     if (!_mtPolicyDecision.admitted) {
1262         console.log(
1263           `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT] ${rawSignal.symbol}/${strategyId}: ` +
1264           `policy=${_entryFillPolicy} reason=${_mtPolicyDecision.reason} ` +
1265           `taker=${_mtDecision.takerNetEV.toFixed(6)} maker_adj=${_mtDecision.makerNetEVAdjusted.toFixed(6)}`,
1266         );
1267         // B-NETEV-REFUSAL-INSTRUMENT site A0 (row 152, P-2): the fill-policy refusal happens BEFORE the SQE,
1268         // so until now it reached the console only and no refusal record existed for it. One row per
1269         // refusal, keyed by the attempt's signalId (minted above at generateSignalId). No arm was chosen,
1270         // so net_ev is null by construction; both arms' prices are carried. Capture never throws and
1271         // never changes the decision (refusal-capture.ts header).
1272         captureArchivedRefusal({
1273           site: 'A0',
1274           signalId,
1275           mode: tradingModeToRunMode(this.mode),
1276           symbol: rawSignal.symbol,
       …
1295           },
1296         });
1297         return null;
1298       }
1299       // ⛔⛔ ROW `8c` AMENDMENT 6 (Langston 22:49Z) — THE HELD FLOOR JUDGES THE LEVELS THAT TRADE. The post-strategy floor
```

## P4-17

- cut: `server/services/signal-orchestrator.ts:706` · read: line 809 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!_cb.ok)`
- exit in that arm: `return _cbRefuse(_cb.reason); at :706`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: signal-orchestrator.ts:706, the refusal returns first
- fork conditions (card C3.2#1): PATH F4 [sided stamp malformed] · SHAPE-EXITS E2 (F4) [quote null · triple already sided with a malformed stamp]

```
701             ? { bid: _cbSel.quote.bid, ask: _cbSel.quote.ask, basis: _cbSel.quote.basis, producer: _cbSel.quote.producer, ageMs: _cbSel.quote.ageMs,
702                 capturedAtMs: _cbNow - _cbSel.quote.ageMs }
703             : null,
704           knobs: _cbKnobs,
705         });
706 >       if (!(!_cb.ok)) return _cbRefuse(_cb.reason);
707         rawSignal = {
708           ...rawSignal,
709           entryPrice: _cb.entryPrice,
710           stopPrice: _cb.stopPrice,
711           targetPrice: _cb.targetPrice,
712           metadata: { ...(rawSignal.metadata ?? {}), ..._cb.stamp },
713         };
714       }
715   
716       // ⚠️ THE ORDERING HERE IS DELIBERATE AND WAS A DEFECT WHEN I FIRST WROTE IT. This block
717       // sat ABOVE `recordActiveSignalsGenerated`, so a grid-rejected signal was counted as a
718       // pre-SQE DROP without ever being counted as GENERATED -- rejects could exceed the
719       // denominator and the Filter Diagnostics funnel would not reconcile. Count it in at the
720       // top of the funnel FIRST, then drop it.
721       // ══ F-G-1 (OBJ-7 / OBJ-7b / P1-P3) — VENUE PRICE GRID ══════════════════════════════════
```

## P4-18

- cut: `server/services/signal-orchestrator.ts:867` · read: line 869 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!validateStopDistance(_r.entryPrice, _r.stopPrice)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:867, the stop distance is valid under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
862           // re-derives RR, reachability and ordering on the rounded numbers, so those three are
863           // already covered. `MIN_STOP_DISTANCE_BPS` is the ONE check with no downstream re-run —
864           // `validateStrategySignal` tests ordering, not distance.
865           // ⚠️ REACHED ONLY WHEN `_r.ok` — i.e. only when rounding ACTUALLY HAPPENED. A reason
866           // ending "after_rounding" must never be bookable on a path where nothing was rounded.
867 >         if (!validateStopDistance(_r.entryPrice, _r.stopPrice)) {
868             _gridReject('stop_distance_after_rounding');
869             console.warn(
870               `[F-G-1][GRID_REJECT] ${rawSignal.symbol}/${strategyId} reason=stop_distance_after_rounding ` +
871               `entry=${_r.entryPrice} stop=${_r.stopPrice} tick=${_grid.tick}`,
872             );
873             return null;
874           }
875           // ROUND ONCE, PERSIST ONLY THE ROUNDED VALUES. An unrounded shadow field would rebuild
876           // OBJ-2's defect: a second number under a name implying it is the one we use.
877           // ⛔ THE PRICES COME FROM THE DECISION, NOT FROM `_r`. That is deliberate and it is the
878           // fence: a mutation that discards the decision and hardcodes `{ action: 'apply' }` — the
879           // one Langston predicted would pass, and did — now has nothing to assign here and fails
880           // to COMPILE. Impossible beats intercepted.
881           rawSignal = {
882             ...rawSignal,
```

## P4-19

- cut: `server/services/fx5-scanner.ts:1313` · read: line 1314 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!thresholds`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: server/services/fx5-scanner.ts:1313, every family has thresholds on this cell, so the branch is not taken
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
1308       const familyImfDiagnostics: Record<string, { failedLQ: number; failedVN: number; failedDI: number; passed: number; total: number; excludedByRouting?: number }> = {};
1309   
1310       for (const family of familyFilterPaths) {
1311         const thresholds = familyImfThresholds[family];
1312         // B54 Fix 4: If DB row was missing, thresholds is null — skip family entirely (fail loud)
1313 >       if (!thresholds) {
1314           console.error(`[B54][CRITICAL] Family '${family}' thresholds null (DB row missing) — entire family skipped from scan`);
1315           familyPoolSurvivors[family] = [];
1316           familyImfDiagnostics[family] = { failedLQ: 0, failedVN: 0, failedDI: 0, passed: 0, total: 0, excludedByRouting: 0 };
1317           continue;
1318         }
1319         let failedLQ = 0, failedVN = 0, failedDI = 0, passed = 0, excludedByRouting = 0, evaluated = 0;
1320         const survivors: typeof classifiedSurvivors = [];
1321   
1322         for (const s of classifiedSurvivors) {
1323           // B63: Exclusive routing. Pairs with |DBS|>=0.35 AND positive DBS route ONLY to strong_trend family.
1324           // - For 'strong_trend' family: accept ONLY strong-DBS pairs (DBS>=0.35 positive).
1325           // - For other 4 families: REJECT strong-DBS pairs (they belong exclusively to path 6).
1326           const pairDbs = (s as any).dbsScore ?? 0;
1327           const isStrongBullDbs = pairDbs >= B63_STRONG_DBS_THRESHOLD;
1328           if (family === 'strong_trend') {
```

## P4-20

- cut: `server/core/rtb/ready_to_buy_service.ts:1904` · read: line 1905 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_p11 === 'invalid_limit' || _p11 === 'age_unknown'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3/F4: not reached: ready_to_buy_service.ts:1904, plan-age off or fresh, so the invalid-limit branch is not entered
- fork conditions (card C6.5#1): PATH F3 [both rows absent, settings readable] · PATH F4 [only plan-age row absent, price-age present and fresh]

```
1899             const k = `${mode}:${_p11Class ?? 'unresolved'}`;
1900             if (!this._planAgeOffLogged.has(k)) {
1901               this._planAgeOffLogged.add(k);
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904 >         } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907           } else if (_p11 === 'stale') {
1908             // Incarnation-scoped (gate B-1(ii)): a re-issue that landed after the read is a different plan and is not deleted.
1909             const removedStale = await storage.deleteRtbSignals({ mode, id: rowId, queuedAt });
1910             if (removedStale > 0) {
1911               this._dropState(mode, signal.signalId);
1912               performanceMonitor.recordQueueRemove(removedStale);
1913             }
1914             this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'deleted', 'stale_plan');
1915             console.log(`[B-ENTRY-GATE][P11][STALE_PLAN] symbol=${normalizedSymbol} id=${rowId} ageMs=${_p11AgeMs} limitMs=${String(_p11Limit)} removed=${removedStale} — not opened`);
1916             return 'stale_plan';
1917           }
1918           // ⭐ B-ENTRY-GATE (#1224) P7: promotion needs a PRICED pass recently — a plan the refresh could not price against an
1919           // admissible ask is not promoted on old economics. Per class: crypto seeded by the inc-B migration, xStock by
```

## P4-21

- cut: `server/services/active-execution-engine.ts:8179` · read: line 8180 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(_sizeKnown && _venueQty === null)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8179, the venue size is accepted
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8174         // GAP, which is the same "drop arm on missing data" defect Langston refused for the VTS
8175         // lane. The no-fallback rule is right for a PRICE (an invented tick emits an unplaceable
8176         // order); it is wrong for a pre-filter whose only job is to save a round-trip.
8177         const _sizeKnown = _sizeLimits.lotDecimals != null
8178           && (_sizeLimits.ordermin != null || _sizeLimits.costmin != null);
8179 >       if (!(_sizeKnown && _venueQty === null)) {
8180           console.error(
8181             `[PaperExecution:${this.mode}][VPG_SIZE_REJECT] ${signal.symbol} qty=${quantity} @ ${signal.entryPrice} ` +
8182             `is not placeable at this venue (lotDecimals=${_sizeLimits.lotDecimals} ordermin=${_sizeLimits.ordermin} ` +
8183             `costmin=${_sizeLimits.costmin}) — refused locally, no pretend fill.`,
8184           );
8185           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED',
8186             'VPG: rounded size below venue minimum');
8187           return { opened: false, stage: 'VALIDATE_REJECTED', reason: 'VPG: rounded size below venue minimum' };
8188         }
8189         // ⛔ WRITE THE ROUNDED SIZE BACK, so the probe, the fill, the fee and the position record
8190         // are ONE number. My first version sent the venue the ROUNDED quantity at :3398 and then
8191         // filled with the RAW one at :3426 — reproducing, on the size axis and in the same commit,
8192         // the exact defect I had just fixed on the price axis: asking the venue about an order we
8193         // do not place. It is self-sealing for the same reason too — a size-precision rejection can
8194         // never surface, because the probe is pre-corrected. Langston caught it 28 lines below the
```

## P4-22

- cut: `server/services/active-execution-engine.ts:8055` · read: line 8082 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!_gate.pass`
- exit in that arm: `return { opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind, // P5: the feed readings ride  at :8060`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F27 (snapshot null/verdict undefined): not reached: active-execution-engine.ts:8055, the pause or another gate refusal returns first
- fork conditions (card C7.9#2): PATH F27 [book absent in an xStock venue pause, or verdict absent and another depth-gate check refuses] · SHAPE-EXITS E1 (F27) [snapshot null · xStock venue pause; verdict undefined · another depth-gate check refuses]

```
8050       // config / cold / thin / insufficient book skips the open loudly (observable counter).
8051       // B-PRICE-FEED-COVERAGE increment 0, Step 7: count every evaluation BEFORE asking, so the block counter has a
8052       // denominator — zero blocks then means "evaluated N times, refused none", never "maybe never ran" (#661 leg 3).
8053       recordDepthGateEvaluation(_openClass);
8054       const _gate = await this._evaluateOpenDepthGate(signal.symbol, _openClass, signal.entryPrice * quantity);
8055 >     if (!_gate.pass) {
8056         console.warn(`[P19-B4b.1][DEPTH_GATE_BLOCK:${this.mode}] ${signal.symbol} (${_openClass}) ${_gate.reason} — skipping open`);
8057         recordDepthGateBlock(_openClass, _gate.reason); // fine-grained per-class counter (unchanged)
8058         // P19-B6.5e: ALSO fold into the I3 invariant so the open no longer vanishes from attempts=opened+blocked+openFailed.
8059         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DEPTH_GATE', _gate.reason);
8060         return {
8061           opened: false, stage: 'DEPTH_GATE', reason: _gate.reason, stageKind: _gate.kind,
8062           // P5: the feed readings ride only the attach-set kinds of each class; the out-set kinds carry none (NULL).
8063           // B-STALE-BOOK-DEPTH-REFUSAL P-7: crypto's warmth kinds now attach too, and both readers get the ages the gate judged.
8064           ...(_openClass === 'xstock_spot' && depthKindTakesFeedReadings(_gate.kind)
8065             ? { audit: readXstockFeedReadings(signal.symbol, _gate.kind.startsWith('hollow_book:'), Date.now(), depthGateAges(_gate)) }
8066             : _openClass === 'crypto_spot' && cryptoDepthKindTakesFeedReadings(_gate.kind)
8067               ? { audit: readCryptoFeedReadings(signal.symbol, depthGateAges(_gate)) } : {}),
8068         };
8069       }
8070   
```

## P4-23

- cut: `server/services/signal-orchestrator.ts:933` · read: line 934 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!isStrategyEnabledForAssetClass(_canonicalStrategy, _stampedAssetClass)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:933, the strategy is enabled for the class under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
928       // rows + STRATEGY_DISPLAY_NAMES use the canonical name ('range_trade'). normalizeStrategy()
929       // does NOT bridge this (its legacy map is PascalCase + 'range_trading' is not a
930       // STRATEGY_DISPLAY_NAMES key → returns unchanged → silent default-open), so an explicit
931       // one-entry reverse-alias is required (mirror of the C2 forward-alias).
932       const _canonicalStrategy = strategyId === 'range_trading' ? 'range_trade' : (strategyId as string);
933 >     if (!isStrategyEnabledForAssetClass(_canonicalStrategy, _stampedAssetClass)) {
934         console.log(`[P19-B4a][C5][STRATEGY_GATE] blocked ${rawSignal.symbol}/${_canonicalStrategy} — disabled for assetClass=${_stampedAssetClass} (strategy_gates DB).`);
935         if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'strategy_gate', _canonicalStrategy);
936         return null;
937       }
938   
939       // W2.1 (2026-06-06): central max-holding-ms stamp for the active dispatch
940       // path. Guarantees every active-path signal carries an unambiguous
941       // metadata.maxHoldingMs (milliseconds) before it reaches the paper-execution
942       // enforcer. No-op if the strategy's builder already set it. Forward-prep
943       // only — active trading is OFF; this changes no live behavior today.
944       stampMaxHoldingMs(rawSignal, sizingContext.assetClass);
945   
946       // P19-B8.10 (OBJ-2): signalId mint relocated to the pure util — the SLAL audit
947       // layer (Phase 8.8.4-A) was purged with its sole reader, the Ready-tab panel.
948       const signalId = generateSignalId(rawSignal.symbol, strategyId);
```

## P4-24

- cut: `server/asset_classes/xstock_spot/active-dispatch.ts:279` · read: line 290 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(e instanceof MoneyHeldUnavailable)`
- exit in that arm: `throw e; at :279`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: active-dispatch.ts:279, the untyped error is rethrown first
- fork conditions (card X3.4#1): PATH F3 [confidence null; money read throws an untyped error] · SHAPE-EXITS E3 (F3) [confidence null · money read throws an untyped error]

```
274       // catch below as a CRITICAL dispatch error. The sizer never sees a refused value (pre-audit P12).
275       let moneyHeld: number;
276       try {
277         moneyHeld = await getMoneyHeld('paper');
278       } catch (e) {
279 >       if (!(e instanceof MoneyHeldUnavailable)) throw e;
280         console.warn(`[B-BALANCE-SESSION-PAIRING][XSTOCK_DISPATCH_REFUSED] ${input.symbol}/${input.strategyKey}: ${e.reason}`);
281         return;
282       }
283       const sizingContext = {
284         portfolioValue: moneyHeld,
285         guardrails: await storage.getGuardrailsV2({ mode: 'paper' }),
286         mode: 'paper' as const,
287         assetClass: 'xstock_spot' as AssetClass, // 🔒 one sizingContext = one class = one pipe
288         // P19-B8.10 (OBJ-4): display-context carriers from the eval-cycle's genesis
289         // values (regime + pair DBS); undefined stays undefined — honest absence.
290         regime: input.regime,
291         pairDbsCategory: input.pairDbsCategory,
292         pairDbsScore: input.pairDbsScore,
293       };
294       const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };
```

## P4-25

- cut: `server/services/active-execution-engine.ts:8676` · read: line 8678 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!settlePaperEntry`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8676, the paper entry can settle
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8671           console.error(`[B8.2][ratio-stamp] stamp failed (open proceeds, NULLs recorded): ${stampErr?.message}`);
8672         }
8673   
8674         if (this.mode === 'paper') {
8675           settlePaperEntry = paperEntryPublication.beginWrite(admittingRun);
8676 >         if (!settlePaperEntry) {
8677             const reason = 'Paper engine stopped before the entry could be written';
8678             rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENGINE_STOPPING', reason);
8679             return { opened: false, stage: 'ENGINE_STOPPING', reason };
8680           }
8681         }
8682         const trade = await storage.createClosedTrade(this.mode, {
8683           symbol: signal.symbol,
8684           baseCurrency,
8685           // P19-B8.5 (Langston Step-4 ②): the honest class — WITHOUT this the column
8686           // fell to its schema default 'crypto_spot' for EVERY trade (xStock rows
8687           // misclassed; the exploration anneal + any per-class read off this table
8688           // was crypto-only by accident). Same _tradeClass the open-position row gets.
8689           assetClass: _tradeClass,
8690           strategyName: signal.strategy,
8691           side: 'buy',
```
