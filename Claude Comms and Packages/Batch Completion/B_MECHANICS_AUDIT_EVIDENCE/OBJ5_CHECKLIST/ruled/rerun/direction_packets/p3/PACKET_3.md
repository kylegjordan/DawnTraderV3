# Direction-leg reading packet 3 of 4

For each entry, read the excerpt, the construct facts, the clause and the fork's conditions, and give ONE verdict with one line of reason naming the excerpt line(s) you used:
- **IMPLIES**: the fork conditions plus the clause's stated condition give the required outcome.
- **CONTRADICTS**: they give the opposite outcome.
- **DOES-NOT-DECIDE**: the code shown is enough to judge, and neither the clause nor the fork conditions settle the head.
- **OTHER-CONSTRUCT**: the stated condition is about a construct other than the one cited.
- **INSUFFICIENT-EXCERPT**: the excerpt does not show enough code to judge (say what is missing).
Wording is not an error if the fork's conditions settle the branch: such an entry is IMPLIES (say what the wording gets wrong in your reason).
Judge from this packet only. Do not open the repository or any other file: the excerpt is the code to judge.

## P3-01

- cut: `server/services/active-execution-engine.ts:3679` · read: line 3779 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_next >= _c.hollowSkipCap`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: :3679, below the cap the test is false and takes the else at :3785
- fork conditions (card X4.8#1): PATH F3 [hollow book, below the cap] · SHAPE-EXITS E3 (F3) [bid unusable · hollow streak below the cap; ask unusable · hollow streak below the cap]

```
3674                 const _cmpV = `validated=${_bs.comparatorValidated ?? 'none'} framesSinceSeed=${_bs.comparatorFramesSinceSeed ?? 'none'}`;
3675                 const _streak = this._bookStateSkipStreak.get(position.id) ?? 0;
3676                 if (_r.state === 'hollow') {
3677                   const _next = _streak + 1;
3678                   const _inputs = JSON.stringify(_r.inputs);
3679 >                 if (_next >= _c.hollowSkipCap) {
3680                     // YIELD — the bounded withholding is over: act on the book as it is, loudly.
3681                     this._bookStateSkipStreak.delete(position.id);
3682                     // ⛔⛔ AND DROP THE REFERENCE (Langston Step-8 finding, 2026-09-03). Without this
3683                     // the comparator can NEVER leave a bad seed: the hollow branch `continue`s and
3684                     // this yield path falls through, so the advance below — in the `else` — is
3685                     // unreachable for as long as the bad reference stands. A healthy book then reads
3686                     // `mark_deviation` forever and the exit loop degrades from ~1.5 s to one look per
3687                     // yield, silently, until a restart. The yield IS the evidence the reference is
3688                     // unusable: it took `hollowSkipCap` CONSECUTIVE unactionable verdicts to get here.
3689                     // ⛔⛔ B-XSTOCK-BID-TRIGGER-RELAND increment A, P2 (Langston's KKR finding, alert `8a1eded8`) — A
3690                     // `seedImplausible` CHAIN IS NOT CLEARED HERE. The clear exists to drop a bad reference on a VALIDATED chain
3691                     // (the 09-03 latch fix, above) — a chain that is already implausible can never validate, so clearing it only
3692                     // re-seeds on the blown frame and THROWS AWAY its release progress (KKR/USD 2026-10-09: yield-clear 20:16:31Z
3693                     // → `SEED_IMPLAUSIBLE` ratio 270 two seconds later, run counts back to zero).
3694                     // ⛔ SAFE ONLY BECAUSE P1 SHIPS IN THE SAME INCREMENT: this removes the only non-escape reset of an implausible
```

## P3-02

- cut: `server/services/active-execution-engine.ts:6214` · read: line 6237 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `guardedClose && !await storage.getActiveOpenPosition('paper', positionId)`
- exit in that arm: `return; at :6214`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: active-execution-engine.ts:6214, the absent open row returns (a rejected open-row read leaves at the same line)
- fork conditions (card X4.11#5): PATH F1 [no open trade record, guarded close and the open row is gone] · SHAPE-EXITS E1 (F1) [open trade record unresolved · guarded close and open row absent; open position row absent · record unresolved on a guarded close; open position row read throws · record unresolved on a guarded close]

```
6209       // batch. The record refusal below is a DIFFERENT rail and is deliberately not counted into it: that rail's cap means
6210       // "walk the book anyway", which is meaningless for a missing record and would eventually book the close KD-17 forbids.
6211       if (!guardedClose) this._closeRefusalStreak.delete(positionId);
6212       const _rec = await this._resolveOpenTradeRecord(position);
6213       if (_rec.status !== 'one') {
6214 >       if (guardedClose && !await storage.getActiveOpenPosition('paper', positionId)) return;
6215         await this._refuseUnresolvedRecord(position, _rec.why, 'was due to close');
6216         return;
6217       }
6218       const trade = _rec.record;
6219   
6220       // Get entry costs from position (persisted at entry time).
6221       // ⛔ B-CLOSE-WRITER-COSTS P-14: a cost is never INVENTED. This used to RECOMPUTE a fee from the taker rate when the
6222       // position had none, and treat a missing slippage as 0 — a cost claim no fill produced (KD-17).
6223       // ★ Langston's P-14 ruling: the open path writes the RECORD first and the position second, from the SAME locals, so a
6224       // position missing its value has a resolved open record that HOLDS it (`fees` / `slippage` on an open record are its
6225       // entry values). Prefer the position; fall back to the record, LOUDLY (a warning alert names the source); refuse only
6226       // when NEITHER carries it — refusing with the answer in hand would leave the position with no exit path at all.
6227       const _num = (v: unknown) => (v == null ? NaN : parseFloat(String(v)));
6228       let entryFee = _num(position.entryFee);
6229       let entrySlippage = _num(position.entrySlippage);
```

## P3-03

- cut: `server/core/filters/signal_quality_evaluator.ts:234` · read: line 236 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `filters`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: signal_quality_evaluator.ts:234, no row
- fork conditions (card C4.5#2): PATH F3 [sqe_config present; screener row absent] · SHAPE-EXITS E2 (F3) [screener row absent · always]

```
229       };
230     }
231   
232     try {
233       const filters = await storage.getScreenerFilters({ mode, assetClass });
234 >     if (filters) {
235         return {
236           finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)),
237           regimeWeightMin: parseFloat(filters.regimeWeightMin || String(mcDefaults.minRegimeWeight)),
238         };
239       }
240     } catch (err) {
241       console.warn(`[SQE][CONFIG] Failed to load screener config for ${mode}, using module_constants defaults:`, err);
242     }
243   
244     return {
245       finalScoreMin: mcDefaults.minFinalScore,
246       regimeWeightMin: mcDefaults.minRegimeWeight,
247     };
248   }
249   
```

## P3-04

- cut: `server/asset_classes/xstock_spot/scanner.ts:849` · read: line 862 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `ohlc.length < minOhlcHistoryBars`
- exit in that arm: `continue; at :849`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F4: not reached: scanner.ts:849, short or absent history
- fork conditions (card X1.2#1): PATH F4 [too few bars, eval pass] · SHAPE-EXITS E4 (F4) [bars entry absent · eval pass; too few bars · eval pass]

```
844           // C1 cost-cache row. dbsBySymbol is loop-local.
845           const _yield46b = new ScanYielder('xstock_cycle');
846           for (const symbol of symbolList) {
847             await _yield46b.maybeYield(); // B-4.6-B chunk B: symbol boundary
848             const ohlc = ohlcBatch.get(symbol) ?? [];
849 >           if (ohlc.length < minOhlcHistoryBars) continue;
850             const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);
851             if (atr <= 0) continue;
852   
853             const registryEntry = XSTOCK_SPOT_REGISTRY.get(symbol);
854             const sector = registryEntry?.sector;
855             if (!sector) {
856               // Defense-in-depth: registry guarantees sector is required, but log
857               // if scanner ever encounters a symbol missing from registry.
858               console.warn(`[B-PHASE-A2][SECTOR_MISSING] ${symbol} not in XSTOCK_SPOT_REGISTRY; skipping DBS write`);
859               continue;
860             }
861   
862             const dbsResult = computeDirectionalBias(ohlc, atr, xstockDbsConfig);
863             let slope = 0;
864             const priorOHLC = ohlc.slice(0, -3);
```

## P3-05

- cut: `server/services/active-execution-engine.ts:8203` · read: line 8204 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_venueCheck.outcome === 'rejected'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8203, the venue does not reject
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8198           symbol: signal.symbol,
8199           quantity,
8200           limitPrice: _b72cLimit,
8201           addOrder: (p) => this.krakenService.addOrder(p),
8202         });
8203 >       if (_venueCheck.outcome === 'rejected') {
8204           console.error(`[PaperExecution:${this.mode}][VALIDATE_REJECTED] ${signal.symbol} venue said no: ${_venueCheck.detail} — skipping trade (no pretend fill on an order the venue would refuse)`);
8205           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'VALIDATE_REJECTED', `venue validate rejected: ${_venueCheck.detail}`);
8206           return { opened: false, stage: 'VALIDATE_REJECTED', reason: `venue validate rejected: ${_venueCheck.detail}` };
8207         }
8208         if (_venueCheck.outcome === 'skipped') {
8209           rtbMetricsService.recordValidateSkipped(signal.symbol, _venueCheck.detail);
8210         }
8211       }
8212   
8213       // P19-B4b.1: entry fill via the DEPTH-WALKED OrderPlacer port — the placer walks the
8214       // gate's ask snapshot → VWAP fill (replaces the flat 0.05% slippage). `partial` = the
8215       // book thinned between gate and fill (size the position down); `rejected` = no fillable book.
8216       // P19-B7.2c: SKIPPED for a pending maker — no fill happens now; the position rests at
8217       // the limit with the maker fee RESERVED (charged only if/when the monitor pre-pass fills it).
8218       let actualEntryPrice: number;
```

## P3-06

- cut: `server/services/signal-orchestrator.ts:1408` · read: line 1419 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(!sqeResult.passed && this.mode === 'paper'))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1408, the SQE passes under this cell so the exploration lane is not entered
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1403       // the #405 pattern) so Phase-25 separates the cohort and the anneal is
1404       // reconstructable per row. A lane ERROR falls through to the normal reject
1405       // (fail-closed: never an accidental admit).
1406       // ══════════════════════════════════════════════════════════════════════════════
1407       let _exploAdmit: import('./execution/exploration-lane.js').ExplorationAdmitDecision | null = null;
1408 >     if (!(!(!sqeResult.passed && this.mode === 'paper'))) {
1409         try {
1410           const { checkExplorationAdmit, isNetEvOnlyFailure } = await import('./execution/exploration-lane.js');
1411           if (isNetEvOnlyFailure(sqeResult.failures)) {
1412             const d = await checkExplorationAdmit({
1413               assetClass: sizingContext.assetClass,
1414               chosenNetEv: _mtPolicyDecision.chosenNetEV,
1415               entryPrice: rawSignal.entryPrice,
1416             });
1417             if (d.admit) {
1418               _exploAdmit = d;
1419               console.log(`[P19-B8.5][EXPLORATION_ADMIT] ${rawSignal.symbol}/${strategyId}: ${d.reason} (netEV=${_mtPolicyDecision.chosenNetEV.toFixed(6)}, organic gate UNTOUCHED — lane admit)`);
1420             } else {
1421               console.log(`[P19-B8.5][EXPLORATION_DECLINE] ${rawSignal.symbol}/${strategyId}: ${d.reason}`);
1422             }
1423           }
```

## P3-07

- cut: `server/services/fx5-scanner.ts:784` · read: line 785 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!familyRow`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F13: not reached: server/services/fx5-scanner.ts:784, every family row is present on this cell, so the missing-row branch is not entered
- fork conditions (card N1#1): PATH F13 [vts_quant row present with null lqMin or vnMax] · SHAPE-EXITS E3 (F13) [lqMin nullish · row present; vnMax nullish · row present]

```
779   
780       for (const family of familyFilterPaths) {
781         const familyPath = isPassiveLearningMode ? `vts_${family}` : `active_${family}`;
782         const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath });
783         familyDbRows[family] = familyRow;
784 >       if (!familyRow) {
785           console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family IMF filtering will be SKIPPED. Check screener_filters table.`);
786           familyImfThresholds[family] = null as any;
787           continue;
788         }
789         familyImfThresholds[family] = {
790           LQ_MIN: parseFloat(familyRow.lqMin!),
791           VN_MAX: parseFloat(familyRow.vnMax!),
792           DI_MIN: parseFloat(familyRow.diMin!),
793           DI_MAX: parseFloat(familyRow.diMax!),
794         };
795         console.log(`[22][FX5] Family filter '${familyPath}': LQ>=${familyImfThresholds[family]!.LQ_MIN} VN<=${familyImfThresholds[family]!.VN_MAX} DI=${familyImfThresholds[family]!.DI_MIN}-${familyImfThresholds[family]!.DI_MAX}`);
796       }
797   
798         // B63.3: Load strong_trend global filter config for DBS-aware pre-global routing.
799         // Pairs with |DBS|>=0.35 (positive, LONG-only) bypass the standard global filters
```

## P3-08

- cut: `server/services/active-execution-engine.ts:8251` · read: line 8253 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (settingsErr)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F24: not reached: active-execution-engine.ts:8251, the entry settings are read without a throw
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8241       // count it (the same hazard `_entryFloor` below was moved for). A failure is a COUNTED refusal — the I3 reconciliation
8242       // holds and nothing opens. Only the fill price is left to the arms.
8243       let _ewWorseSide: number;
8244       let _ewCheaperFloor: number;
8245       let _feInputs: FillEconInputs;
8246       try {
8247         const _ewKey = { exchange: '*', assetClass: _openClass, strategy: '*', regime: '*' };
8248         _ewWorseSide = getCachedNumberRequired('entry_gate', 'entry_window_worse_side_frac', _ewKey);
8249         _ewCheaperFloor = getCachedNumberRequired('entry_gate', 'entry_cheaper_side_floor_frac', _ewKey);
8250         _feInputs = this._resolveFillEconInputs(signal, _openClass);
8251 >     } catch (settingsErr) {
8252         const why = `entry_gate_settings_unresolved: ${settingsErr instanceof Error ? settingsErr.message : String(settingsErr)}`;
8253         console.error(`[B-ENTRY-GATE][SETTINGS_UNRESOLVED:${this.mode}] ${signal.symbol}/${signal.strategy} (${_openClass}): ${why} — not opened`);
8254         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_ECONOMICS', why);
8255         return { opened: false, stage: 'FILL_ECONOMICS', reason: why };
8256       }
8257       if (_b72cPendingMaker) {
8258         actualEntryPrice = _b72cLimit;
8259         entryFee = _b72cLimit * quantity * getFrictionForAssetClass(_openClass).feeRateMaker;
8260         totalSlippage = 0; // a maker fill at the resting limit pays no taker slippage
8261         // B-ENTRY-GATE (#1224) Step-4 C-3: the maker arm has no `refuseTakerBooking` gate of its own, and the kernel takes
8262         // ABSOLUTE distances, so a limit at or through the plan's stop or target would price as confidently positive. Refuse
8263         // an inverted triple here, with the same primitive and reason the taker arm uses.
8264         const _mg = refuseTakerBooking(_b72cLimit, signal.stopPrice, signal.targetPrice);
8265         if (_mg !== null) {
8266           console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strategy} limit=${_b72cLimit} stop=${signal.stopPrice} target=${signal.targetPrice} reason=${_mg} — not rested`);
```

## P3-09

- cut: `server/services/active-execution-engine.ts:8179` · read: line 8180 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_sizeKnown && _venueQty === null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8179, the venue size is accepted
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8174         // GAP, which is the same "drop arm on missing data" defect Langston refused for the VTS
8175         // lane. The no-fallback rule is right for a PRICE (an invented tick emits an unplaceable
8176         // order); it is wrong for a pre-filter whose only job is to save a round-trip.
8177         const _sizeKnown = _sizeLimits.lotDecimals != null
8178           && (_sizeLimits.ordermin != null || _sizeLimits.costmin != null);
8179 >       if (_sizeKnown && _venueQty === null) {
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

## P3-10

- cut: `server/services/signal-orchestrator.ts:899` · read: line 900 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!canonicalSymbol`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:899, the symbol maps under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
894       }
895       // ═════════════════════════════════════════
896   
897       // Directive 11.4H.1 Task 6: Validate and normalize symbol before event dispatch
898       const canonicalSymbol = normalizeToInternalSymbol(rawSignal.symbol);
899 >     if (!canonicalSymbol) {
900         console.warn(`[SignalOrchestrator] Dropped unmappable event: ${rawSignal.symbol}`);
901         if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'unmappable_symbol', strategyId);
902         return null;
903       }
904       // Ensure normalized symbol is used in signal
905       rawSignal.symbol = canonicalSymbol;
906   
907       // P19-B4a stamp-at-source fail-loud (Langston primary guard): the asset class is
908       // carried on sizingContext from the per-pipe dispatch chokepoint and is NEVER
909       // re-derived from the symbol here — re-derivation mislabels the collision-set tickers
910       // (exist as BOTH xStock and crypto with identical canonical form; the symbol alone
911       // can't disambiguate, only the pipe can). The required SizingContext.assetClass field
912       // makes a missing stamp a COMPILE error on the typed path; this runtime backstop catches
913       // an `as any` / JSON-boundary bypass and screams with full pipe + symbol + strategy
914       // context instead of a silent default deep in the RTB write.
```

## P3-11

- cut: `server/services/signal-orchestrator.ts:1654` · read: line 1658 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!_b2.ok`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1654, the target gate passes under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1649           { reason: _b2.ok ? undefined : _b2.reason, mode: sizingContext.mode, assetClass: sizingContext.assetClass });
1650       }
1651       // ★ #371 normalizer-side ATR capture (active path): the RAW atr this gate read, same
1652       // (strategy,class) bucket as the guard side so the divergence is within-bucket.
1653       try { recordNormalizerAtr(strategyId, sizingContext.assetClass, _b2Atr ?? NaN); } catch { /* never blocks the gate */ }
1654 >     if (!_b2.ok) {
1655         if (_b2.reason === 'invalid_atr') {
1656           // LOUD: a wiring/data bug (ATR absent on both the SizingContext carrier AND marketContext),
1657           // NEVER silently masked as a feasibility drop (Langston Step-4).
1658           console.error(`[reorg-B2][TARGET_GATE][active][INVALID_ATR] ${rawSignal.symbol}/${strategyId} — ATR unavailable on the active build path (sizingContext.atr + marketContext both missing). Wiring bug — investigate.`);
1659         } else {
1660           console.warn(`[reorg-B2][TARGET_GATE][active] drop ${rawSignal.symbol}/${strategyId}: ${_b2.reason} rr=${_b2.rr.toFixed(2)} atrs=${_b2.atrsToTarget.toFixed(2)}`);
1661         }
1662         // P19-B8.4b: POST-SQE reject (the target gate sits after the SQE) — recorded by the specific reason
1663         // (invalid_geometry / rr_below_min / invalid_atr / unreachable) so the drop is honest.
1664         if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, _b2.reason ?? 'target_gate_unknown');
1665         return null;
1666       }
1667       const _b2Target = _b2.targetPrice;
1668   
1669       // Phase 14: FinalScore computed in extended metrics — no duplicate calculation needed
```

## P3-12

- cut: `server/services/active-execution-engine.ts:8443` · read: line 8444 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_geom !== null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8443, the taker geometry passes
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8438       console.log(`[ENTRY_GEOMETRY][SHADOW] ${signal.symbol} strategy=${signal.strategy} class=${_openClass} arm=${_consumptionArm} fill=${actualEntryPrice} intended=${signal.entryPrice} stop=${signal.stopPrice} target=${signal.targetPrice} ` +
8439         `rr_fill=${_shadow.rrFill === null ? 'n/a' : _shadow.rrFill.toFixed(4)} floor=${_entryFloor ?? 'n/a'} adverse_r=${_shadow.adverseR === null ? 'n/a' : _shadow.adverseR.toFixed(4)} would_refuse=${_shadow.wouldRefuse ?? 'n/a'}${_entryFloorNote}`);
8440       // OBJ-1 LIVE: a taker fill at or through the signal's own stop or target is a trade dead or spent the moment it opens
8441       // (13 of 117 W1 xStock taker opens, pre-audit §1.1). The shared primitive the VTS and the xStock booking already use.
8442       const _geom = refuseTakerBooking(actualEntryPrice, signal.stopPrice, signal.targetPrice);
8443 >     if (_geom !== null) {
8444         console.error(`[ENTRY_GEOMETRY][REFUSED] ${signal.symbol} strategy=${signal.strategy} fill=${actualEntryPrice} stop=${signal.stopPrice} target=${signal.targetPrice} reason=${_geom} — not opened`);
8445         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _geom);
8446         try {
8447           const { archiveSignalEval } = await import('./data-archive/signal-eval-archiver.js');
8448           archiveSignalEval({
8449             mode: tradingModeToRunMode(this.mode), symbol: signal.symbol, exchange: 'kraken', assetClass: _openClass,
8450             source: 'active-execution-engine', strategy: signal.strategy, rejectStage: 'entry_fill', confidenceModulated: signal.confidence,
8451             gateDecision: { gate: 'entry_fill', accepted: false, reason: _geom, fillPrice: actualEntryPrice, entryPrice: actualEntryPrice, entryArm: 'taker',
8452               stopPrice: signal.stopPrice, targetPrice: signal.targetPrice, ...(_entryShadowRec ?? {}), ...(_fillEconRec ?? {}) },
8453           });
8454         } catch (archErr) {
8455           // The refusal above is already counted and logged; an archive failure must never read as "no refusal happened".
8456           console.error(`[ENTRY_GEOMETRY][ARCHIVE_FAILED] ${signal.symbol}:`, archErr instanceof Error ? archErr.message : archErr);
8457         }
8458         return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _geom, arm: 'taker' };
```

## P3-13

- cut: `server/services/fx5-scanner.ts:965` · read: line 966 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `filters.lqMin == null || filters.vnMax == null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: server/services/fx5-scanner.ts:965, the active_quant lqMin and vnMax are present, so the branch is not taken
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
960           console.log(`[19F][PATTERN_OHLC] Pre-fetched OHLC for ${patternOhlcFetched}/${patternGlobalSurvivorsForOhlc.length} pattern-only pairs`);
961         }
962   
963         // B54 Fix 4: Validate DB filter thresholds BEFORE processing pairs.
964         // These values are per-scan (same for all pairs), so check once up front.
965 >       if (filters.lqMin == null || filters.vnMax == null) {
966           console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filters.lqMin}, vnMax=${filters.vnMax}`);
967           return null;
968         }
969   
970         const classifiedSurvivors = survivors
971           .filter(s => {
972             // Directive 11.4H.1 Task 2: Skip pairs with incomplete metrics
973             if (s.volume24h === undefined || s.volume24h === null || s.dailyRange === undefined || s.dailyRange === null) {
974               console.debug(`[11.4H.1][FX5] Skipping ${s.symbol}: incomplete metrics (vol=${s.volume24h}, range=${s.dailyRange})`);
975               return false;
976             }
977             return true;
978           })
979           .map(s => {
980           // Directive 11.4H.1 Task 2: Normalize FIRST, then check for stablecoin (correct order)
```

## P3-14

- cut: `server/asset_classes/xstock_spot/scanner.ts:849` · read: line 862 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `ohlc.length < minOhlcHistoryBars`
- exit in that arm: `continue; at :849`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: scanner.ts:849, short or absent history
- fork conditions (card X1.2#1): PATH F1 [too few bars, DBS pass] · SHAPE-EXITS E1 (F1) [bars entry absent · DBS pass; too few bars · DBS pass]

```
844           // C1 cost-cache row. dbsBySymbol is loop-local.
845           const _yield46b = new ScanYielder('xstock_cycle');
846           for (const symbol of symbolList) {
847             await _yield46b.maybeYield(); // B-4.6-B chunk B: symbol boundary
848             const ohlc = ohlcBatch.get(symbol) ?? [];
849 >           if (ohlc.length < minOhlcHistoryBars) continue;
850             const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);
851             if (atr <= 0) continue;
852   
853             const registryEntry = XSTOCK_SPOT_REGISTRY.get(symbol);
854             const sector = registryEntry?.sector;
855             if (!sector) {
856               // Defense-in-depth: registry guarantees sector is required, but log
857               // if scanner ever encounters a symbol missing from registry.
858               console.warn(`[B-PHASE-A2][SECTOR_MISSING] ${symbol} not in XSTOCK_SPOT_REGISTRY; skipping DBS write`);
859               continue;
860             }
861   
862             const dbsResult = computeDirectionalBias(ohlc, atr, xstockDbsConfig);
863             let slope = 0;
864             const priorOHLC = ohlc.slice(0, -3);
```

## P3-15

- cut: `server/services/fx5-scanner.ts:1806` · read: line 1807 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (error)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F1: not reached: server/services/fx5-scanner.ts:1806, nothing throws on this cell, so the catch is not entered
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
 650     /**
 651      * Execute FX5 scan for a specific mode
 652      * REB 2.1: Uses batch-first architecture from Phase 8.6.7
 653      */
 654     private async scanMode(mode: 'paper' | 'live'): Promise<ScanResult | null> {
 655       try {
 656         // Batch 19G: Load quant filters (primary) — backward compatible default path
 657         // B79.0n.STORAGE (2026-05-21): FX5 is the crypto scanner; assetClass is explicit.
 658         const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' });
       …
1803         // This decouples RTB lifecycle from FX5 scan timing
1804   
1805         return scanResult;
1806 >     } catch (error) {
1807         console.error(`[FX5Scanner][${mode}] Scan error:`, error);
1808         return null;
1809       }
1810     }
1811   
1812     /**
1813      * REB 2.1: Old computeBreakdown() method removed
1814      * 
1815      * Replaced with batch-first collectMixedBatch() from market-scanner.ts
1816      * See Phase 8.6.7 truth state for architecture details
1817      */
1818   
1819     /**
1820      * R9.3.HF-5: Get diagnostic information for debugging
1821      */
```

## P3-16

- cut: `server/services/signal-orchestrator.ts:3610` · read: line 3626 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `orbAssetClass === 'xstock_spot'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: signal-orchestrator.ts:3610, the class gate if (orbAssetClass === 'xstock_spot') is false on this crypto_spot pipe (orbAssetClass = assetClass at :3609), so the block at :3610-3632 that holds this line is skipped
- fork conditions (card C2.16#2): PATH F2 [dbsScore present, category empty] · SHAPE-EXITS E1 (F2) [category falsy · veto passes]

```
3605         // the resolved asset class is xstock_spot. Detect's own guards then
3606         // enforce 24/7-symbol exclusion + DB gate. SQE whitelist (layer 3) ensures
3607         // any signal that does fire is kept off crypto_spot at the filter layer.
3608         if (activeStrategies.has('orb')) {
3609           const orbAssetClass = assetClass; // P19-B6.5d: reuse the carried stamp (was a throwing re-derive)
3610 >         if (orbAssetClass === 'xstock_spot') {
3611             // B-FILTER-DIAG-STANDARDIZE Step-4 (Langston): RESET BEFORE DETECT — the other half of the
3612             // null-reason-tracker contract ("reset before each detect call, read after null return").
3613             // WITHOUT THIS the read below inherits the LAST value set by ANY strategy, symbol, or even a
3614             // VTS cycle in this process, and records it confidently — silent mis-attribution, no error.
3615             resetNullReason();
3616             const rawSignal = this.strategyEngine.detectORB(
3617               symbol,
3618               ohlcAsAny,
3619               indicators,
3620               { assetClass: orbAssetClass, symbol },
3621             );
3622             if (!rawSignal) {
3623               // B-FILTER-DIAG-STANDARDIZE (Kyle 2026-08-07): the strategy declined — record WHY.
3624               // The reason is already set by the strategy via the shared null-reason-tracker; this is
3625               // the read the active path never performed. Non-throwing by construction.
```

## P3-17

- cut: `server/services/rtb-retirement-ask.ts:62` · read: line 64 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!(sides === null))`
- exit in that arm: `return { ok: false, reason: 'xstock_not_two_sided' }; at :62`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F3: not reached: rtb-retirement-ask.ts:62, the one-sided refusal returns first
- fork conditions (card X4.2#1): PATH F3 [observed tick, ask or bid missing or crossed] · SHAPE-EXITS E3 (F3) [sides unusable · observed tick]

```
57       if (cls === 'xstock_spot') {
58         const tick = getLatestEquityTick(signal.symbol);
59         if (!tick || !tick.raw) return { ok: false, reason: 'xstock_no_tick' };
60         if (tick.observed === false) return { ok: false, reason: 'xstock_cold_mark' };
61         const sides = xstockTransactableSides(tick.raw);
62 >       if (!(!(sides === null))) return { ok: false, reason: 'xstock_not_two_sided' };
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
75         );
76         if (!(ageMs >= 0) || ageMs > ceiling.ceilingMs) return { ok: false, reason: 'xstock_stale' };
77         const cfg = resolveBookStateConfigSync();
```

## P3-18

- cut: `server/services/signal-orchestrator.ts:2942` · read: line 2943 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `activeStrategies.size === 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: signal-orchestrator.ts:2942, strategies run, so the no-strategies test is false
- fork conditions (card C2.1#2): PATH F4 [passes veto, strategies run] · SHAPE-EXITS E4 (F4) [vnMax nullish · VolNoise at or below 0.93 and strategies run]

```
2937           // Replace activeStrategies with family-filtered set
2938           activeStrategies.clear();
2939           for (const s of familyFilteredStrategies) activeStrategies.add(s);
2940         }
2941   
2942 >       if (activeStrategies.size === 0) {
2943           console.log(`[Phase13][MCE] SKIP ${symbol}: No enabled strategies for regime ${mceContext.regime.regime}`);
2944           return signals;
2945         }
2946   
2947         if (entryGateScan) {
2948           plannedDirect = new Map();
2949           for (const strategy of activeStrategies) {
2950             const evaluation = planEntryGateEvaluation(entryGateScan, symbol, strategy, 'direct');
2951             if (evaluation) plannedDirect.set(strategy, evaluation);
2952           }
2953         }
2954   
2955         console.log(`[Phase13][MCE] ${symbol}: activeStrategies=[${[...activeStrategies].join(',')}] for regime=${mceContext.regime.regime}`);
2956   
2957         // Phase 13: Use MCE pre-computed indicators (eliminates duplicate VWAP/SMA)
```

## P3-19

- cut: `server/services/active-execution-engine.ts:1219` · read: line 1239 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!suff.sufficient)`
- exit in that arm: `return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages }; at :1219`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F6: not reached: active-execution-engine.ts:1219, insufficient depth returns first
- fork conditions (card C7.9#1): PATH F6 [verdict absent, depth insufficient] · SHAPE-EXITS E7 (F6) [verdict undefined · depth insufficient]

```
1214       if (!warmth.warm) return { pass: false, reason: warmth.reason, kind: warmth.kind, snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1215       // Unreachable: `assessWarmth` returns `no_book` for a null snapshot, so this arm is the type guard only, and a null
1216       // snapshot is a missing book by definition.
1217       if (!snapshot) return { pass: false, reason: warmth.reason, kind: 'no_book', snapshot: null, warmthMaxAgeMs: null, ages: _ages };
1218       const suff = assessSufficiency(snapshot, 'asks', orderNotional, config);
1219 >     if (!(!suff.sufficient)) return { pass: false, reason: suff.reason, kind: 'insufficient_depth', snapshot, warmthMaxAgeMs: null, ages: _ages };
1220       // ── B-XSTOCK-FEED-SANITY P9 (`#992`) — THE ENTRY SEAM READS BOTH SIDES, ON KYLE'S RULING. ────────
1221       // KYLE, 2026-09-03: ONE entry standard applied identically at every hour — *"hold the same standards
1222       // and protections … if those are not met, then we just don't enter trades in those hours for xStocks
1223       // … that's fine"* — and explicitly NOT a clock (he refused a flat off-hours blackout: a deep,
1224       // well-quoted off-hours book that clears the SQE and the RTB is one he wants traded). So there is NO
1225       // session term here and there must never be one: the test is the BOOK, at any hour.
1226       // WHY BOTH SIDES: the two checks above read the ASK only — the side we buy from — so a HOLLOW book
1227       // (bid collapsed, ask intact) passed entry, and B-XSTOCK-FEED-SANITY's OBJ-7(ii) below would then
1228       // have let a hollow-closed symbol re-queue straight into the book that just closed it (`#992`,
1229       // Langston's Step-2 coupling blocker: these two ship together or neither).
1230       // ⛔ xSTOCK ONLY, and deliberately: the book-state predicate is an xStock instrument (scope §17.1
1231       // constraint 3 — crypto depth is the venue's own published ladder). Crypto's entry behaviour is
1232       // BYTE-FOR-BYTE unchanged by this batch; widening it would be an unreviewed change to a class this
1233       // batch never audited.
1234       // ⛔ NEITHER ARM BELOW CALLS `recordDepthGateBlock` — THE OPEN-PATH CALLER IS THE SOLE WRITER (`executeSimulatedTrade`'s `[DEPTH_GATE_BLOCK]` branch — corrected B-PRICE-FEED-COVERAGE inc 0: this read `:3724`, which is unrelated entry-fill-look pruning; `recordDepthGateBlock` has three callers, depth gate / liveness / consumption, all in `executeSimulatedTrade`), as it
```

## P3-20

- cut: `server/services/signal-orchestrator.ts:1313` · read: line 1314 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_flReason !== null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1313, the sided RR floor passes under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1308         let _flMin: number | null = null;
1309         try { _flMin = getPerClassTargetGate(sizingContext.assetClass, strategyId).minRR; } catch { _flMin = null; }
1310         const _flReason = _flRr === null ? 'level_geometry_stamp_malformed'
1311           : _flMin === null ? 'level_rr_floor_unresolved'
1312           : !(_flRr.rr >= _flMin) ? 'level_rr_below_min_sided' : null;
1313 >       if (_flReason !== null) {
1314           console.warn(`[8c][SIDED_RR_FLOOR] ${rawSignal.symbol}/${strategyId} arm=${_flArm} entry=${_flRr?.entry} rr=${_flRr?.rr?.toFixed(4)} min_rr=${_flMin} — refused (${_flReason})`);
1315           if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, _flReason, strategyId);
1316           return null;
1317         }
1318       }
1319       console.log(
1320         `[P19-B7.2][MAKER_TAKER] ${rawSignal.symbol}/${strategyId}: chose ${_mtPolicyDecision.chosenMode} policy=${_entryFillPolicy} ` +
1321         `(taker netEV=${_mtDecision.takerNetEV.toFixed(6)}, maker-adj netEV=${_mtDecision.makerNetEVAdjusted.toFixed(6)}, ` +
1322         `A=${(_mtDecision.adverseSelectionPct * 100).toFixed(3)}% C=${(_mtDecision.nonFillCostPct * 100).toFixed(3)}% ` +
1323         `floor=${_mtDecision.hardFloorFired})`,
1324       );
1325       // B-EVIDENCE-SINK: durable capture of the maker/taker pick + the decision-time haircut snapshot
1326       // (chosen mode, both leg EVs, pFill/adverse/nonfill AS APPLIED) — the Phase-25 pFill-calibration
1327       // substrate (rtb_signals is transient + holds no haircut snapshot). Fire-and-forget, never throws.
1328       emitMakerTaker(
```

## P3-21

- cut: `server/services/active-execution-engine.ts:8265` · read: line 8266 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_mg !== null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8265, the maker geometry passes
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8260         totalSlippage = 0; // a maker fill at the resting limit pays no taker slippage
8261         // B-ENTRY-GATE (#1224) Step-4 C-3: the maker arm has no `refuseTakerBooking` gate of its own, and the kernel takes
8262         // ABSOLUTE distances, so a limit at or through the plan's stop or target would price as confidently positive. Refuse
8263         // an inverted triple here, with the same primitive and reason the taker arm uses.
8264         const _mg = refuseTakerBooking(_b72cLimit, signal.stopPrice, signal.targetPrice);
8265 >       if (_mg !== null) {
8266           console.error(`[B-ENTRY-GATE][MAKER_GEOMETRY][REFUSED:${this.mode}] ${signal.symbol} strategy=${signal.strategy} limit=${_b72cLimit} stop=${signal.stopPrice} target=${signal.targetPrice} reason=${_mg} — not rested`);
8267           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'ENTRY_GEOMETRY', _mg);
8268           return { opened: false, stage: 'ENTRY_GEOMETRY', reason: _mg, arm: 'maker' };
8269         }
8270         // B-ENTRY-GATE (#1224) P4: a resting maker pays its limit if it fills, so it is judged there, before it rests.
8271         const _feM = computeFillEconomics({ ..._feInputs, arm: 'maker', fillPrice: _b72cLimit });
8272         _fillEconRec = this._fillEconRecord(_feM, 'maker', _fillExplo);
8273         await this._archiveFrictionCoverageShadow(signal, _openClass, 'maker', _b72cLimit, signal.stopPrice, signal.targetPrice, _feM);
8274         if (_feM.refuse && !_fillExplo) {
8275           return await this._refuseFillEconomics(signal, _openClass, 'maker', _b72cLimit, _feM, _fillEconRec);
8276         }
8277       } else {
8278       // B-ENTRY-DISTANCE-GUARD OBJ-2 (shadow): the strategy's live `min_rr`, read ONCE per open and BEFORE the fill (Langston
8279       // Step-1 FINDING-1: `getPerClassTargetGate` throws on a missing class row, and a throw past the fill would leave an
8280       // open attempt that is neither opened nor counted). A read failure is logged on the shadow line, never thrown.
```

## P3-22

- cut: `server/core/rtb/ready_to_buy_service.ts:2418` · read: line 2419 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: ready_to_buy_service.ts:2418, chosenNetEv unusable or distStop not above 0, so the overwrite is skipped
- fork conditions (card C5.8#2): PATH F1 [chosenNetEv null or not finite, or distStop not > 0] · SHAPE-EXITS E1 (F1) [net RR not finite · chosenNetEv unusable or distStop not above 0]

```
2413         dbsScore: p.dbs !== undefined && Number.isFinite(p.dbs) ? p.dbs : undefined,
2414         levelGeometry: p.levelGeometry,
2415       }, p.assetClass, /* quiet */ true);
2416       const distStop = Math.abs(p.entry - p.stop);
2417       let r = Number.isFinite(result.netRewardToRisk) ? result.netRewardToRisk : -Infinity;
2418 >     if (p.chosenNetEv != null && Number.isFinite(p.chosenNetEv) && distStop > 0) {
2419         r = p.chosenNetEv / distStop;
2420       }
2421       return { r, pwinFloored: result.pWinFloored };
2422     }
2423   
2424     /**
2425      * Phase 8.8.4-C.14.B: Get ranked signals for multi-signal promotion.
2426      * P19-B7.1: ranked by the configured ranker (default = expected R-multiple; §5 r15 no hidden
2427      * default), after rejecting degenerate-geometry candidates (OBJ-3).
2428      * R9.3-C: expiresAt filter removed - lifecycle governed by SQE only
2429      */
2430     async getRankedSignals(mode: TradingMode, limit: number = 15, assetClass?: AssetClass): Promise<RtbSignal[]> {
2431       // B79.0n.RTB (2026-05-27): optional assetClass filter for per-class
2432       // ranked reads. Default-undefined preserves backwards-compat (global
2433       // top-N across all classes; current behavior). Per-class call returns
```

## P3-23

- cut: `server/services/active-execution-engine.ts:3330` · read: line 3332 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `fallback === null`
- exit in that arm: `return; at :3330`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: active-execution-engine.ts:3330, no fallback list so the cycle returns
- fork conditions (card C9.1#2): PATH F1 [connection error, no earlier list; other errors leave at active-execution-engine.ts:3270] · SHAPE-EXITS E1 (F1) [read throws connection error · no earlier good list; read throws other error · always]

```
3325       let positionsReadFailed = false;
3326       try {
3327         openPositions = await storage.getActiveOpenPositions(this.mode);
3328       } catch (readErr) {
3329         const fallback = this._outageFallbackPositions(readErr);
3330 >       if (fallback === null) return;
3331         openPositions = fallback;
3332         positionsReadFailed = true;
3333       }
3334       openPositions = await this._outageCycleTransition(openPositions, positionsReadFailed);
3335       const outage = this.outageCycle;
3336   
3337       // Both cleanups below drop state for positions ABSENT from the list. A list that is the last good copy (the read
3338       // failed) cannot prove an absence, so they run only on a good read.
3339       if (!positionsReadFailed && attempt && attempt.epoch === this.paperMakerMonitorEpoch && this.paperMakerRefusals.size) {
3340         const pendingIds = new Set(openPositions.filter((position) => position.state === 'pending').map((position) => position.id));
3341         for (const id of this.paperMakerRefusals.keys()) {
3342           if (!pendingIds.has(id)) this.paperMakerRefusals.delete(id);
3343         }
3344       }
3345   
```

## P3-24

- cut: `server/services/active-position-sizing.ts:202` · read: line 203 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(stopPrice) || stopPrice <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: active-position-sizing.ts:202, stopPrice is valid so the branch is not taken
- fork conditions (card C3.5#1): PATH F4 [guardrails row absent] · SHAPE-EXITS E5 (F4) [guardrails row absent · price and portfolio checks pass]

```
197     if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
198       console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);
199       return invalidResult;
200     }
201     
202 >   if (!Number.isFinite(stopPrice) || stopPrice <= 0) {
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208     if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
213     // P19-B8.8: DB-governed sizing inputs are read RAW — the hardcoded fallbacks
214     // ('1.50'/'10.00'/null→100) and the safe* re-default layer are retired. The schema
215     // makes both fields notNull-with-default and both live callers pass a full
216     // guardrails_v2 row or null, so a missing/unparseable/non-positive value can only
217     // mean a real fault (missing row, schema drift, out-of-range write). The old
```

## P3-25

- cut: `server/services/signal-orchestrator.ts:3610` · read: line 3626 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `orbAssetClass === 'xstock_spot'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: signal-orchestrator.ts:3610, the class gate if (orbAssetClass === 'xstock_spot') is false on this crypto_spot pipe (orbAssetClass = assetClass at :3609), so the block at :3610-3632 that holds this line is skipped
- fork conditions (card C2.16#2): PATH F1 [pool entry has no dbsScore, orchestratorDbs undefined] · SHAPE-EXITS E1 (F1) [pool dbsScore undefined · price valid and veto passes]

```
3605         // the resolved asset class is xstock_spot. Detect's own guards then
3606         // enforce 24/7-symbol exclusion + DB gate. SQE whitelist (layer 3) ensures
3607         // any signal that does fire is kept off crypto_spot at the filter layer.
3608         if (activeStrategies.has('orb')) {
3609           const orbAssetClass = assetClass; // P19-B6.5d: reuse the carried stamp (was a throwing re-derive)
3610 >         if (orbAssetClass === 'xstock_spot') {
3611             // B-FILTER-DIAG-STANDARDIZE Step-4 (Langston): RESET BEFORE DETECT — the other half of the
3612             // null-reason-tracker contract ("reset before each detect call, read after null return").
3613             // WITHOUT THIS the read below inherits the LAST value set by ANY strategy, symbol, or even a
3614             // VTS cycle in this process, and records it confidently — silent mis-attribution, no error.
3615             resetNullReason();
3616             const rawSignal = this.strategyEngine.detectORB(
3617               symbol,
3618               ohlcAsAny,
3619               indicators,
3620               { assetClass: orbAssetClass, symbol },
3621             );
3622             if (!rawSignal) {
3623               // B-FILTER-DIAG-STANDARDIZE (Kyle 2026-08-07): the strategy declined — record WHY.
3624               // The reason is already set by the strategy via the shared null-reason-tracker; this is
3625               // the read the active path never performed. Non-throwing by construction.
```

## P3-26

- cut: `server/core/rtb/ready_to_buy_service.ts:2397` · read: line 2400 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!Number.isFinite(p.entry) || !Number.isFinite(p.stop))`
- exit in that arm: `return { r: -Infinity, pwinFloored: false }; at :2397`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F1: not reached: ready_to_buy_service.ts:2397, the entry or stop test returns first
- fork conditions (card C5.8#1): PATH F1 [entry or stop not finite] · SHAPE-EXITS E1 (F1) [entry not finite · always; stop not finite · always; target nullish · entry or stop not finite; target not finite · entry or stop not finite; class falsy · entry or stop not finite]

```
2392       sourcePool?: string;
2393       assetClass?: AssetClass;
2394       /** Row `8c` P4 (S5): REQUIRED — a sided triple is ranked on sided costs, the same number the open gate uses. */
2395       levelGeometry: 'mid' | 'sided';
2396     }): { r: number; pwinFloored: boolean } {
2397 >     if (!(!Number.isFinite(p.entry) || !Number.isFinite(p.stop))) return { r: -Infinity, pwinFloored: false };
2398       // B-ENTRY-GATE (#1224) P5 (Kyle decision 7, "we shouldn't be doing anything with fallbacks"): a plan with no valid
2399       // target cannot be ranked. It ranks last, like a plan with no entry or stop; the 2 % target it used to be given is gone.
2400       if (p.target == null || !Number.isFinite(p.target)) return { r: -Infinity, pwinFloored: false };
2401       // B-SYMBOL-CLASS-IDENTITY (row 19, #1024): a row with no class stamp cannot be priced (the
2402       // kernel no longer re-derives it from the ticker). It ranks last, like an unpriceable plan.
2403       if (!p.assetClass) return { r: -Infinity, pwinFloored: false };
2404       const target = p.target;
2405       const result = evaluateTradeExpectancy(p.symbol, {
2406         entryPrice: p.entry,
2407         targetPrice: target,
2408         stopPrice: p.stop,
2409         DI: p.di !== undefined && Number.isFinite(p.di) ? p.di : undefined,
2410         VolNoise: p.VolNoise,
2411         prices: p.prices,
2412         sourcePool: p.sourcePool,
```

## P3-27

- cut: `server/core/filters/signal_quality_evaluator.ts:234` · read: line 236 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `filters`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: signal_quality_evaluator.ts:234, no row (and a throwing read goes to :240)
- fork conditions (card C4.5#2): PATH F2 [sqe_config missing; screener row absent or read throws] · SHAPE-EXITS E2 (F2) [sqe_config unavailable · screener row absent or read throws]

```
229       };
230     }
231   
232     try {
233       const filters = await storage.getScreenerFilters({ mode, assetClass });
234 >     if (filters) {
235         return {
236           finalScoreMin: parseFloat(filters.finalScoreMin || String(mcDefaults.minFinalScore)),
237           regimeWeightMin: parseFloat(filters.regimeWeightMin || String(mcDefaults.minRegimeWeight)),
238         };
239       }
240     } catch (err) {
241       console.warn(`[SQE][CONFIG] Failed to load screener config for ${mode}, using module_constants defaults:`, err);
242     }
243   
244     return {
245       finalScoreMin: mcDefaults.minFinalScore,
246       regimeWeightMin: mcDefaults.minRegimeWeight,
247     };
248   }
249   
```

## P3-28

- cut: `server/services/active-execution-engine.ts:8629` · read: line 8630 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_tradeClass === null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8629, the class stamp is valid
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8624         // P19-B4a (C4) + B-SYMBOL-CLASS-IDENTITY (row 19, #1024): authoritative position class = the signal stamp only.
8625         // Computed BEFORE any DB write so a stamp-less signal is refused rather than opening a position with a guessed class.
8626         // (The P19-FEEV mark-2 fence that stood here watched the ticker fallback returning a valid-but-wrong class; the
8627         // fallback is gone, so the silent hazard it measured can no longer occur and the fence is retired with it.)
8628         const _tradeClass = asValidAssetClass(signal.metadata?.assetClass);
8629 >       if (_tradeClass === null) {
8630           console.error('[B-SYMBOL-CLASS-IDENTITY][TRADE][STAMP_MISSING] ' + signal.symbol + ' — no valid asset-class stamp at trade-create; refused, not re-derived');
8631           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'STAMP_MISSING', 'no valid asset-class stamp at trade-create');
8632           return { opened: false, stage: 'STAMP_MISSING', reason: 'no valid asset-class stamp at trade-create — refused, not re-derived' };
8633         }
8634   
8635         // ── P19-B7.2b (OBJ-B): the maker/taker entry fee-mode + its per-side fee RATE for
8636         // this trade's asset class, carried onto the paper-active open-position + closed-trade
8637         // records so the UI can show WHICH fee the ENTRY paid. _b72ChosenMode is the decision
8638         // snapshot (from rtb_signals.chosen_entry_mode via the promoted signal). Missing
8639         // mode/policy provenance is refused above; it must never collapse to taker.
8640         // The rate is the class's per-side rate for that mode (fail-hard via cost-model). Once
8641         // the B7.2c pending maker-fill sim lands, a maker-chosen promotion fills at the maker
8642         // rate; a taker-chosen fills immediately at taker — so the recorded rate matches the
8643         // actual entry fill by construction (this code doesn't run until active trading is ON,
8644         // which is after B7.2c). Entry-leg only — the exit pays taker for both classes today.
```

## P3-29

- cut: `server/services/signal-orchestrator.ts:3610` · read: line 3626 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `orbAssetClass === 'xstock_spot'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: signal-orchestrator.ts:3610, the class gate if (orbAssetClass === 'xstock_spot') is false on this crypto_spot pipe (orbAssetClass = assetClass at :3609), so the block at :3610-3632 that holds this line is skipped
- fork conditions (card C2.16#2): PATH F3 [regime nullish] · SHAPE-EXITS E1 (F3) [regime nullish · veto passes]

```
3605         // the resolved asset class is xstock_spot. Detect's own guards then
3606         // enforce 24/7-symbol exclusion + DB gate. SQE whitelist (layer 3) ensures
3607         // any signal that does fire is kept off crypto_spot at the filter layer.
3608         if (activeStrategies.has('orb')) {
3609           const orbAssetClass = assetClass; // P19-B6.5d: reuse the carried stamp (was a throwing re-derive)
3610 >         if (orbAssetClass === 'xstock_spot') {
3611             // B-FILTER-DIAG-STANDARDIZE Step-4 (Langston): RESET BEFORE DETECT — the other half of the
3612             // null-reason-tracker contract ("reset before each detect call, read after null return").
3613             // WITHOUT THIS the read below inherits the LAST value set by ANY strategy, symbol, or even a
3614             // VTS cycle in this process, and records it confidently — silent mis-attribution, no error.
3615             resetNullReason();
3616             const rawSignal = this.strategyEngine.detectORB(
3617               symbol,
3618               ohlcAsAny,
3619               indicators,
3620               { assetClass: orbAssetClass, symbol },
3621             );
3622             if (!rawSignal) {
3623               // B-FILTER-DIAG-STANDARDIZE (Kyle 2026-08-07): the strategy declined — record WHY.
3624               // The reason is already set by the strategy via the shared null-reason-tracker; this is
3625               // the read the active path never performed. Non-throwing by construction.
```

## P3-30

- cut: `server/services/fx5-scanner.ts:784` · read: line 785 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!familyRow`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: server/services/fx5-scanner.ts:784, every family row is present on this cell, so the missing-row branch is not entered
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
779   
780       for (const family of familyFilterPaths) {
781         const familyPath = isPassiveLearningMode ? `vts_${family}` : `active_${family}`;
782         const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath });
783         familyDbRows[family] = familyRow;
784 >       if (!familyRow) {
785           console.error(`[BATCH34][CONFIG_MISSING] No DB row found for family filter path '${familyPath}' \u2014 family IMF filtering will be SKIPPED. Check screener_filters table.`);
786           familyImfThresholds[family] = null as any;
787           continue;
788         }
789         familyImfThresholds[family] = {
790           LQ_MIN: parseFloat(familyRow.lqMin!),
791           VN_MAX: parseFloat(familyRow.vnMax!),
792           DI_MIN: parseFloat(familyRow.diMin!),
793           DI_MAX: parseFloat(familyRow.diMax!),
794         };
795         console.log(`[22][FX5] Family filter '${familyPath}': LQ>=${familyImfThresholds[family]!.LQ_MIN} VN<=${familyImfThresholds[family]!.VN_MAX} DI=${familyImfThresholds[family]!.DI_MIN}-${familyImfThresholds[family]!.DI_MAX}`);
796       }
797   
798         // B63.3: Load strong_trend global filter config for DBS-aware pre-global routing.
799         // Pairs with |DBS|>=0.35 (positive, LONG-only) bypass the standard global filters
```

## P3-31

- cut: `server/services/signal-orchestrator.ts:1429` · read: line 1430 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!sqeResult.passed && !_exploAdmit`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:1429, the SQE passes under this cell so the reject block is not entered
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1424         } catch (laneErr) {
1425           console.warn(`[P19-B8.5][EXPLORATION_ERR] ${rawSignal.symbol}/${strategyId}: lane error — falling through to normal reject (fail-closed):`, laneErr instanceof Error ? laneErr.message : laneErr);
1426         }
1427       }
1428   
1429 >     if (!sqeResult.passed && !_exploAdmit) {
1430         console.log(`[11.0E][SQE_REJECT] ${rawSignal.symbol}/${strategyId}: ${sqeResult.reason}`);
1431         // P19-B5a: SQE-reject capture (active path; dormant until paper-active —
1432         // this emit branch only runs when the active orchestrator emits). Langston
1433         // NO-PATCHES: capture the failing FinalScore (the below-floor score is the
1434         // most analytically valuable number on the row), NOT null. Fire-and-forget.
1435         // B-NETEV-REFUSAL-INSTRUMENT site A1 (row 152, P-2): the same archive row as before, now written
1436         // through captureArchivedRefusal so it carries the attempt's signalId (the R-4 join key), the
1437         // decision fields of the row-125 contract and the calibration epoch, and is COUNTED in the capture
1438         // ledger. Every pre-existing field below is unchanged.
1439         try {
1440           captureArchivedRefusal({
1441             site: 'A1',
1442             signalId,
1443             netEv: _mtPolicyDecision.chosenNetEV,
1444             netEvTaker: _mtDecision.takerNetEV,
```

## P3-32

- cut: `server/services/active-execution-engine.ts:6087` · read: line 6091 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk' || _closeFill.closeSplit.walkedQty !== rawExitFill.filledQty || _closeFill.closeSplit.extrapolatedQty !== 0 || _closeFill.fillQty !== rawExitFill.filledQty || !Number.isFinite(_closeFill.fillPrice) || _closeFill.fillPrice.toFixed(8) !== rawExitFill.bid.toFixed(8))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: active-execution-engine.ts:6087, rawExitFill is null so the mismatch branch is not entered
- fork conditions (card C10.5#2): PATH F2 [depth config absent] · SHAPE-EXITS E3 (F2) [depth config absent · not a raw-quote replay; fee read throws · depth config absent and not a raw-quote replay]

```
6082           const _w = assessWarmth(_closeSnap, 'bids', _closeCfg);
6083           _fillWarm = _w.warm;
6084           _fillBookWarmth = _w.kind; // the discriminated verdict — never a split of the display `reason` (C1)
6085         }
6086         _fillWalkedBook = rawExitFill !== null || !!(_closeSnap?.bids && _closeSnap.bids.length > 0);
6087 >       if (rawExitFill && (_closeFill.status !== 'filled' || _closeFill.closeSplit?.branch !== 'walk'
6088           || _closeFill.closeSplit.walkedQty !== rawExitFill.filledQty || _closeFill.closeSplit.extrapolatedQty !== 0
6089           || _closeFill.fillQty !== rawExitFill.filledQty || !Number.isFinite(_closeFill.fillPrice)
6090           || _closeFill.fillPrice.toFixed(8) !== rawExitFill.bid.toFixed(8))) {
6091           console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.frame.id}`);
6092           return;
6093         }
6094         if (_closeFill.status !== 'filled') {
6095           // C3 CLOSE-SEAM STATE RULE: a non-filled close leaves the position OPEN (close NOT
6096           // recorded), retried next exit-monitor cycle — never half-closed. Nothing above this
6097           // point has mutated the position.
6098           // ⛔ B-FEED-MISMATCH-FIX P1: paper now DOES return non-filled — a cold book with no observed
6099           // reference, or no depth config. The refusal is counted and bounded (`_countCloseRefusal`).
6100           console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status=${_closeFill.status}${_closeFill.status === 'rejected' ? ` code=${_closeFill.code ?? 'none'}` : ''} — position left OPEN, retry next cycle`);
6101           await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ?? 'rejected') : _closeFill.status, false, _isFlatten);
6102           return;
```

## P3-33

- cut: `server/services/active-position-sizing.ts:202` · read: line 203 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(stopPrice) || stopPrice <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F5: not reached: active-position-sizing.ts:202, stopPrice is valid so the branch is not taken
- fork conditions (card C3.5#1): PATH F5 [guardrails row present, field null] · SHAPE-EXITS E5 (F5) [guardrail field nullish · price and portfolio checks pass; guardrail field not positive finite · price and portfolio checks pass]

```
197     if (!Number.isFinite(entryPrice) || entryPrice <= 0) {
198       console.log(`[B6][SIZING] Invalid entryPrice (${entryPrice}) for ${symbol} - returning 0`);
199       return invalidResult;
200     }
201     
202 >   if (!Number.isFinite(stopPrice) || stopPrice <= 0) {
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208     if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
213     // P19-B8.8: DB-governed sizing inputs are read RAW — the hardcoded fallbacks
214     // ('1.50'/'10.00'/null→100) and the safe* re-default layer are retired. The schema
215     // makes both fields notNull-with-default and both live callers pass a full
216     // guardrails_v2 row or null, so a missing/unparseable/non-positive value can only
217     // mean a real fault (missing row, schema drift, out-of-range write). The old
```
