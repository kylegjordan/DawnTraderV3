# Direction-leg reading packet 1 of 4

For each entry, read the excerpt, the construct facts, the clause and the fork's conditions, and give ONE verdict with one line of reason naming the excerpt line(s) you used:
- **IMPLIES**: the fork conditions plus the clause's stated condition give the required outcome.
- **CONTRADICTS**: they give the opposite outcome.
- **DOES-NOT-DECIDE**: the code shown is enough to judge, and neither the clause nor the fork conditions settle the head.
- **OTHER-CONSTRUCT**: the stated condition is about a construct other than the one cited.
- **INSUFFICIENT-EXCERPT**: the excerpt does not show enough code to judge (say what is missing).
Wording is not an error if the fork's conditions settle the branch: such an entry is IMPLIES (say what the wording gets wrong in your reason).
Judge from this packet only. Do not open the repository or any other file: the excerpt is the code to judge.

## P1-01

- cut: `server/asset_classes/xstock_spot/scanner.ts:924` · read: line 948 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!Number.isFinite(price) || price <= 0`
- exit in that arm: `continue; at :924`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F5: not reached: scanner.ts:924, the unusable last close returns first
- fork conditions (card X1.2#1): PATH F5 [ATR or sector absent, eval pass, last close unusable, a second input] · SHAPE-EXITS E5 (F5) [atr not positive · eval pass with unusable last close; sector missing · eval pass with unusable last close]

```
919             // evaluated pairs — same source the strategies use internally.
920             // Avoids ticker-vs-bar drift; matches crypto's pattern of pulling
921             // price from the OHLC array.
922             const latestBar = ohlc[ohlc.length - 1];
923             const price = latestBar.close;
924 >           if (!Number.isFinite(price) || price <= 0) continue;
925   
926             // Bid/ask + 24h-volume enrichment from ticker_snap side-query.
927             // Missing → use sentinels (-1 spread = skip-check; 0 volume = skip-check).
928             const enrich = tickerEnrichmentBySymbol.get(symbol);
929             const bidAskSpreadPct = enrich?.bidAskSpreadPct ?? -1;
930             const volume24hShares = enrich?.volume24hShares ?? 0;
931   
932             // 24h dollar-volume — Kraken's rolling 24h share volume × last price.
933             // Falls back to 0 when ticker enrichment missed (then global-filter
934             // Layer-1-passes the min_volume gate per the skip-check contract).
935             const volume24hUSD = Number.isFinite(volume24hShares) && volume24hShares > 0
936               ? volume24hShares * price
937               : 0;
938             // B-PHASE-A2: thread propagatedDbs from pre-cycle compute. When undefined
939             // (insufficient OHLC / ATR=0 / sector missing), MCE non-crypto branch
```

## P1-02

- cut: `server/services/active-execution-engine.ts:6142` · read: line 6148 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `options?.outageCapture`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: active-execution-engine.ts:6142, a flatten carries no outage capture
- fork conditions (card C10.3#3): PATH F1 [stopped-engine flatten with no bids] · SHAPE-EXITS E7 (F1) [snapshot null · stopped-engine flatten and close commits; bids empty · stopped-engine flatten and close commits]

```
6137       //    TABLE the walk read, so there a positive divergence means the walk used an OLDER row than the
6138       //    newest priced one — a consistency check, not corroboration. It does NOT catch a book and witness
6139       //    that went stale TOGETHER (both read 0.00 %) — that class is decision-side, `3b.f-c` / `#943`.
6140       let _learnExcluded = false;
6141       if (!options?.makerExitFill) {
6142 >       if (options?.outageCapture) {
6143           // B-DB-UNREACHABLE-POSTURE PL-2: graded on the CAPTURED book's warmth at the hit instant. The witness above is
6144           // today's and is not graded — comparing a hit-time walk with a recovery-time witness compares two instants.
6145           if (_fillWalkedBook && _fillWarm) {
6146             _fillArm = 'walk';
6147           } else {
6148             _fillArm = 'outage_capture_unwarm';
6149             _learnExcluded = true;
6150           }
6151         } else if (!_fillWalkedBook) {
6152           _fillArm = 'synthetic_reference'; // only reachable on a flatten — everyone else was rejected above
6153           _learnExcluded = true;
6154         } else if (_fillWarm) {
6155           _fillArm = _isFlatten ? 'flatten_walk' : 'walk';
6156         } else {
6157           // B-CRYPTO-FEED-WATCHDOG (#1232, P7): on crypto the witness is the recorder's — a dead recorder hands this gate a
```

## P1-03

- cut: `server/asset_classes/xstock_spot/eval-cycle.ts:934` · read: line 1234 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `_xPolicyDecision.chosenNetEV <= VTS_NET_EV_FLOOR`
- exit in that arm: `continue; at :984`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F11: not reached: eval-cycle.ts:934, the EV floor leaves the lane first
- fork conditions (card X2.5#1): PATH F11 [EV at or below the VTS floor] · SHAPE-EXITS E11 (F11) [DI nullish · EV at or below the VTS floor; IMF not run · EV at or below the VTS floor]

```
929             } catch { counters.archiveFailures++; }
930             continue;
931           }
932           console.log(`[P19-B7.2b][VTS][MAKER_TAKER] ${symbol}/${strategyKey}: chose ${_xPolicyDecision.chosenMode} policy=${_xEntryFillPolicy} (taker=${_xMtDecision.takerNetEV.toFixed(6)}, maker-adj=${_xMtDecision.makerNetEVAdjusted.toFixed(6)})`);
933   
934 >         if (_xPolicyDecision.chosenNetEV <= VTS_NET_EV_FLOOR) {
935             counters.signalsRejectedBySQE++;
936             if (lane.kind === 'pattern') counters.patternSignalsRejected++;
937             else counters.quantSignalsRejected++;
938             counters.byStrategy[strategyKey].rejected++;
939             // B-DIAG-387 (#387): record the net-EV-floor rejection so the dashboard
940             // "Net EV Below Floor" tile reflects reality. It was hard-zero because
941             // the endpoint read a dead `byReason` scaffold while this site bumped
942             // only signalsRejectedBySQE. The combined aggregate feeds the endpoint
943             // total via the lifetime accumulator (scanner.ts:1033); the per-lane
944             // 'net_ev_rejected' key feeds the panel's Quant/Pattern columns
945             // (machine-learning.tsx:3148-3149). Same key both places. NOTE:
946             // 'net_ev_rejected' is NOT in the Section-1 groupDefs, so it does not
947             // render or pollute the Setup-Nulls section total — it surfaces only
948             // in Section-3 via rejectedReasons.netEvBelowFloor.
949             counters.nullReasonAggregate['net_ev_rejected'] =
      …
982               counters.signalsArchived++;
983             } catch { counters.archiveFailures++; /* hot path; counter increment only — no log spam */ }
984             continue;
985           }
986   
```

## P1-04

- cut: `server/services/active-execution-engine.ts:3564` · read: line 3567 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_eqTick.observed === false`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: active-execution-engine.ts:3564, the mark is observed so the cold block is skipped
- fork conditions (card X4.3#1): PATH F3 [observed mark older than the floor] · SHAPE-EXITS E3 (F3) [sigma entry absent · observed mark older than the floor; sigma rate nullish · observed mark older than the floor]

```
3559             // receipt time, not a quote age. Inside `min(cold_mark_max_ms, ceiling)` — the ceiling a CAP, never the value —
3560             // it waits: no decision, counted, and it touches NEITHER the streak's increment (`_recordPriceSkip`) NOR its
3561             // reset below, so a streak in progress is left where it was. A cold tick cannot mask a book-state refusal:
3562             // both sit downstream of a usable mark. Past the allowance it is judged as an ordinary stale mark, with an
3563             // honest detail. Measured cost: 16 of 16 held symbols changed quote within 13.1 s at the last two reopens.
3564 >           if (_eqTick.observed === false) {
3565               // `_eqAge` IS the cold age here (now − the replay's receipt time). The bound is the knob: `ceilingMs` is never
3566               // below `floor_ms`, so at the seed (= floor_ms) the min() is constant; it binds only if the knob is raised.
3567               const _allowMs = Math.min(_coldMaxMs, _ceiling.ceilingMs);
3568               if (_eqAge <= _allowMs) {
3569                 this.observePendingMaker(position, attempt, 'venue_quiet_or_cold', false, 'replay_only_cold');
3570                 this._coldMarkTicks++;
3571                 const _cp = this._coldMarkPending.get(position.id);
3572                 if (_cp) _cp.ticks++;
3573                 else this._coldMarkPending.set(position.id, { symbol: position.symbol, sinceMs: _eqTick.tsMs, ticks: 1, expired: false });
3574                 withoutPrice++;
3575                 continue;
3576               }
3577               const _cpx = this._coldMarkPending.get(position.id);
3578               if (!_cpx?.expired) { // once per cold episode — the stale skips that follow carry their own lines
3579                 console.warn(`[B-PRICE-STALENESS-BOUND][EQUITY_MARK_COLD_EXPIRED] ${position.symbol} pos=${position.id} waitedMs=${_eqAge} coldTicks=${_cpx?.ticks ?? 0} allowMs=${_allowMs} — no update since the subscribe's replay; judged as a stale mark`);
```

## P1-05

- cut: `server/asset_classes/xstock_spot/scanner.ts:851` · read: line 862 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `atr <= 0`
- exit in that arm: `continue; at :851`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F2: not reached: scanner.ts:851, atr not above 0
- fork conditions (card X1.2#1): PATH F2 [ATR zero, DBS pass] · SHAPE-EXITS E2 (F2) [atr not positive · DBS pass with enough bars]

```
846           for (const symbol of symbolList) {
847             await _yield46b.maybeYield(); // B-4.6-B chunk B: symbol boundary
848             const ohlc = ohlcBatch.get(symbol) ?? [];
849             if (ohlc.length < minOhlcHistoryBars) continue;
850             const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);
851 >           if (atr <= 0) continue;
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
865             if (priorOHLC.length >= 20) {
866               const priorAtr = computeATRFromOHLC(priorOHLC, xstockDbsAtrPeriod);
```

## P1-06

- cut: `server/services/active-execution-engine.ts:9161` · read: line 9164 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err: any)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F24: not reached: active-execution-engine.ts:9161, no throw so the catch is not entered
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8573       // that double-counts the attempt — nor report "not opened" for a trade and position that exist.
8574       let _openedTradeId: string | null = null;
8575       // B-OPEN-REFUSAL-DURABLE-ROW P1/P3 (pre-audit §7): the OPENED row's sizing, set the moment the open is counted so a
8576       // later post-open throw (POST_OPEN_THROW) carries it too; `portfolioValue` is filled after the money-held read.
8577       let _openedAudit: OpenAuditPayload | undefined;
8578       try {
8579         // Directive 10.3: Extract signal type fields for persistence.
8580         // P19-B3b: signalType/patternType/patternStrength are not first-class on
8581         // StrategySignal — they are carried in signal.metadata (set by the pattern
       …
9158           console.log(`[8a-P4b][MAKER_PLACED:${this.mode}] ${signal.symbol} (${_openClass}): limit=${_b72cLimit} ask=${_b72cRestAsk ?? 'none'} tradeId=${trade.id}`);
9159         }
9160         return { opened: true, tradeId: trade.id, audit: _openedAudit };
9161 >     } catch (err: any) {
9162         if (_openedTradeId !== null) {
9163           // The open is already counted and both rows exist; this throw came from post-open bookkeeping.
9164           console.error(`[OPEN][POST_OPEN_THROW] ${signal.symbol} tradeId=${_openedTradeId}: ${err?.message ?? err}`);
9165           return { opened: true, tradeId: _openedTradeId, audit: _openedAudit, postOpenError: String(err?.message ?? err) };
9166         }
9167         // [27.F.14.DIAG] DIAGNOSTIC: Trade insert failed
9168         console.error(`[DB] trade_insert_err {symbol:${signal.symbol}, error:${err.message}}`);
9169         // P19-B6.5e: the trade/position insert threw — count it as a post-guardrail open
9170         // failure (TRADE_INSERT_ERROR) and return a typed outcome instead of re-throwing into
9171         // processSignal's swallowing catch. The open no longer vanishes on a DB error.
9172         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'TRADE_INSERT_ERROR', err?.message || 'trade/position insert threw');
9173         return { opened: false, stage: 'TRADE_INSERT_ERROR', reason: err?.message || 'trade/position insert threw' };
9174       } finally {
9175         settlePaperEntry?.();
9176       }
```

## P1-07

- cut: `server/services/active-execution-engine.ts:6094` · read: line 6100 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_closeFill.status !== 'filled'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: active-execution-engine.ts:6094, the reference fill is filled
- fork conditions (card C10.3#1): PATH F1 [stopped-engine flatten] · SHAPE-EXITS E11 (F1) [snapshot null · stopped-engine flatten and close commits; bids empty · stopped-engine flatten and close commits]

```
6089           || _closeFill.fillQty !== rawExitFill.filledQty || !Number.isFinite(_closeFill.fillPrice)
6090           || _closeFill.fillPrice.toFixed(8) !== rawExitFill.bid.toFixed(8))) {
6091           console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.frame.id}`);
6092           return;
6093         }
6094 >       if (_closeFill.status !== 'filled') {
6095           // C3 CLOSE-SEAM STATE RULE: a non-filled close leaves the position OPEN (close NOT
6096           // recorded), retried next exit-monitor cycle — never half-closed. Nothing above this
6097           // point has mutated the position.
6098           // ⛔ B-FEED-MISMATCH-FIX P1: paper now DOES return non-filled — a cold book with no observed
6099           // reference, or no depth config. The refusal is counted and bounded (`_countCloseRefusal`).
6100           console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status=${_closeFill.status}${_closeFill.status === 'rejected' ? ` code=${_closeFill.code ?? 'none'}` : ''} — position left OPEN, retry next cycle`);
6101           await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ?? 'rejected') : _closeFill.status, false, _isFlatten);
6102           return;
6103         }
6104         actualExitPrice = rawExitFill ? rawExitFill.bid : _closeFill.fillPrice;
6105         _fillSplit = _closeFill.closeSplit ?? null;
6106         exitFee = _closeFill.feeQuote;
6107         _takerCloseSlippage = _closeFill.slippageQuote;
6108       }
6109       
```

## P1-08

- cut: `server/services/active-execution-engine.ts:5020` · read: line 5230 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `stopLoss !== null || takeProfit !== null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F3: not reached: active-execution-engine.ts:5020, stop and target are both null so the block is skipped
- fork conditions (card C9.2#3): PATH F3 [both null, otherwise] · SHAPE-EXITS E13 (F3) [class not valid · stop and target both null, otherwise]

```
5015       // B-OUTCOME-CORPUS-CAPTURE P3: nullish, not truthy — a stored 0 is a measurement. Stand-ins unchanged.
5016       const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);
5017       const diAtOpen = readMeasuredOr(metadata?.di_at_open, 50);
5018       const volNoiseAtOpen = readMeasuredOr(metadata?.vol_noise_at_open, 0.3);
5019   
5020 >     if (stopLoss !== null || takeProfit !== null) {
5021         // B79.TEC (2026-05-08): assetClass MUST come from the position record,
5022         // not a hardcoded literal. active_open_positions.asset_class has
5023         // been populated since B69 — we read it directly. If a row somehow
5024         // lacks it (legacy data), throw rather than silently default to
5025         // crypto_spot (CLAUDE.md §11 NO_FALLBACK doctrine).
5026         // B-SYMBOL-CLASS-IDENTITY G3a r2 (B): the class is VALIDATED, not cast — a non-empty string that names no asset class
5027         // used to pass this check and fail later, at the instrument key, far from the row that carried it.
5028         const rawPositionAssetClass = (position as { assetClass?: unknown }).assetClass;
5029         const positionAssetClass = asValidAssetClass(rawPositionAssetClass);
5030         if (positionAssetClass === null) {
5031           throw new Error(
5032             `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` +
5033             `has no valid assetClass (${JSON.stringify(rawPositionAssetClass)}). Backfill via the B69 schema migration before retrying.`,
5034           );
5035         }
```

## P1-09

- cut: `server/services/active-execution-engine.ts:8326` · read: line 8329 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (feeErr)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F24: not reached: active-execution-engine.ts:8326, the fee is priced so the catch is not entered
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8310       // G2b r2 (Langston 1577611012897640470): the ONE production `openOrder` call site. The try wraps only
8311       // the existing statements — no awaited work is added between the decision above and the port call. A
8312       // fee leaf that cannot price the class refuses the open and counts it as FEE_UNPRICED; anything else
8313       // rethrows.
8314       let _openFill: Awaited<ReturnType<OrderPlacer['openOrder']>>;
8315       try {
8316         const _openFillPromise = this.orderPlacer.openOrder({
8317           symbol: signal.symbol, side: 'buy', quantity, intendedPrice: signal.entryPrice,
8318           mode: this.mode, assetClass: _openClass, bookAsks: _gate.snapshot.asks,
       …
8323           `ageMs=${_consumption.ageMs} limitMs=${_gate.warmthMaxAgeMs}`,
8324         );
8325         _openFill = await _openFillPromise;
8326 >     } catch (feeErr) {
8327         if (!(feeErr instanceof FeeUnpricedError)) throw feeErr;
8328         const _why = `fee unpriced: ${feeErr.message}`;
8329         console.error(`[B-SYMBOL-CLASS-IDENTITY][OPEN][FEE_UNPRICED] ${signal.symbol} class=${_openClass} — skipping trade: ${feeErr.message}`);
8330         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FEE_UNPRICED', _why);
8331         return { opened: false, stage: 'FEE_UNPRICED', reason: _why };
8332       }
8333       if (_openFill.status === 'rejected') {
8334         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_REJECTED] ${signal.symbol} reason=${_openFill.reason} — skipping trade`);
8335         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill rejected: ${_openFill.reason ?? 'no fillable book'}`);
8336         return { opened: false, stage: 'FILL_REJECTED', reason: `fill rejected: ${_openFill.reason ?? 'no fillable book'}` };
8337       }
8338       if (_openFill.status !== 'filled' && _openFill.status !== 'partial') {
8339         // `delayed` is a live-only outcome paper never produces; any other status → skip.
8340         console.error(`[PaperExecution:${this.mode}][OPEN_FILL_NONFILLED] ${signal.symbol} status=${_openFill.status} — skipping trade`);
8341         rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'FILL_REJECTED', `fill non-filled status=${_openFill.status}`);
```

## P1-10

- cut: `server/services/signal-orchestrator.ts:1601` · read: line 1602 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `(fx5Data?.volume24h ?? 0) > 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F9: not reached: signal-orchestrator.ts:1601, 0 is not above 0
- fork conditions (card C3.10#2): PATH F9 [symbol not in pool, all gates pass] · SHAPE-EXITS E9 (F9) [pool entry absent · later gates pass]

```
1596         // FX5 pool, so fx5Data has nothing for it); else the crypto 24h-volume source.
1597         const _xLiq = (rawSignal.metadata as { entryLiquidityValue?: number } | undefined)?.entryLiquidityValue;
1598         if (typeof _xLiq === 'number' && Number.isFinite(_xLiq) && _xLiq >= 0) {
1599           _dc.entryLiquidityValue = _xLiq;
1600           _dc.entryLiquidityKind = (rawSignal.metadata as { entryLiquidityKind?: string } | undefined)?.entryLiquidityKind ?? 'depth_usd';
1601 >       } else if ((fx5Data?.volume24h ?? 0) > 0) {
1602           _dc.entryLiquidityValue = fx5Data!.volume24h;
1603           _dc.entryLiquidityKind = 'volume_qty';
1604         }
1605         _displayContext = _dc;
1606       } catch (dcErr) {
1607         console.warn(`[P19-B8.10][GENESIS_CAPTURE] display-context stamp failed for ${rawSignal.symbol}/${strategyId} (queue proceeds, cells stay absent):`, dcErr instanceof Error ? dcErr.message : dcErr);
1608         _displayContext = {};
1609       }
1610   
1611       // ★ P19-B8.5f (OBJ-2, #550): runtime BACKSTOP for the typed `SQESignalMetadata.maxHoldingMs`
1612       // contract. The type is the primary gate — omitting the key below is now a COMPILE error —
1613       // and this throw catches only what a type cannot: an `as any` or JSON-boundary bypass that
1614       // delivers a rawSignal whose central stamp never ran. Mirrors the B4a `STAMP_MISSING` guard
1615       // at :496-509 (typed field = compile error, runtime throw = bypass backstop).
1616       // FAIL LOUD, never a silent default: a wrong-but-plausible max-hold silently changes when
```

## P1-11

- cut: `server/services/active-execution-engine.ts:3676` · read: line 3779 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_r.state === 'hollow'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: :3676, a book that is not hollow takes the else at :3810
- fork conditions (card X4.8#1): PATH F4 [comparator absent or unvalidated] · SHAPE-EXITS E4 (F4) [comparator absent · book not hollow; comparator unvalidated · book not hollow]

```
3671                 // BOOK_STATE line below so a `two_sided` verdict from a comparator that was never
3672                 // validated can be told apart from a trusted one when this batch's window is graded.
3673                 // ⚠️ It changes NO verdict — see the field's docstring. It stops the label lying.
3674                 const _cmpV = `validated=${_bs.comparatorValidated ?? 'none'} framesSinceSeed=${_bs.comparatorFramesSinceSeed ?? 'none'}`;
3675                 const _streak = this._bookStateSkipStreak.get(position.id) ?? 0;
3676 >               if (_r.state === 'hollow') {
3677                   const _next = _streak + 1;
3678                   const _inputs = JSON.stringify(_r.inputs);
3679                   if (_next >= _c.hollowSkipCap) {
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
```

## P1-12

- cut: `server/services/active-execution-engine.ts:3676` · read: line 3788 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_r.state === 'hollow'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: :3676, not hollow
- fork conditions (card X4.8#1): PATH F4 [comparator absent or unvalidated] · SHAPE-EXITS E4 (F4) [comparator absent · book not hollow; comparator unvalidated · book not hollow]

```
3671                 // BOOK_STATE line below so a `two_sided` verdict from a comparator that was never
3672                 // validated can be told apart from a trusted one when this batch's window is graded.
3673                 // ⚠️ It changes NO verdict — see the field's docstring. It stops the label lying.
3674                 const _cmpV = `validated=${_bs.comparatorValidated ?? 'none'} framesSinceSeed=${_bs.comparatorFramesSinceSeed ?? 'none'}`;
3675                 const _streak = this._bookStateSkipStreak.get(position.id) ?? 0;
3676 >               if (_r.state === 'hollow') {
3677                   const _next = _streak + 1;
3678                   const _inputs = JSON.stringify(_r.inputs);
3679                   if (_next >= _c.hollowSkipCap) {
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
```

## P1-13

- cut: `server/core/rtb/ready_to_buy_service.ts:1907` · read: line 1915 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(_p11 === 'stale')`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: ready_to_buy_service.ts:1907, plan-age off or plan not stale
- fork conditions (card C6.5#1): PATH F2 [plan-age row absent and price-age row absent, park/cap setting unreadable] · SHAPE-EXITS E7 (F2) [plan-age row absent · price gate passes, a promotion setting unreadable; price-age row absent · plan not stale, a promotion setting unreadable]

```
1902               console.log(`[B-ENTRY-GATE][P11][PLAN_AGE_LIMIT_OFF] mode=${mode} class=${_p11Class ?? 'unresolved'} — no entry_gate.rtb_plan_max_age_ms row; the stale-plan limit is OFF (value withdrawn: age does not separate outcome). Logged once per class per process.`);
1903             }
1904           } else if (_p11 === 'invalid_limit' || _p11 === 'age_unknown') {
1905             console.error(`[B-ENTRY-GATE][P11][PLAN_AGE_UNRESOLVED] symbol=${normalizedSymbol} id=${rowId} decision=${_p11} limit=${String(_p11Limit)} queuedAt=${String(signal.queuedAt)} — not opened, stays queued`);
1906             return 'plan_age_unresolved';
1907 >         } else if (!(_p11 === 'stale')) {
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
1920           // 2026-11-20-b-entry-gate-xstock-price-age.sql after its week read (r12 Q-4). A class with no row ⇒ OFF, logged once.
1921           let _p7Limit: unknown;
1922           try {
```

## P1-14

- cut: `server/services/active-execution-engine.ts:4752` · read: line 4753 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F16: not reached: active-execution-engine.ts:4752, the outage position adds nothing to the frame-count mismatch, so the branch is not taken on its account
- fork conditions (card C9.8#1): PATH F16 [row absent; outage cycle] · SHAPE-EXITS E16 (F16) [per-class row absent · outage cycle]

```
4747           + ` evaluator-scoped partition no longer closes. An arm has been added, moved or lost; until it`
4748           + ` is fixed, a ZERO in any arm is NOT evidence of absence and #661 leg 3 is NOT discharged.`);
4749       }
4750       // `3n.q7` increment 1 — the frame-line fence. Equal BY CONSTRUCTION today (the emit sits next to `invoked++`), so a
4751       // mismatch means the two lines have drifted apart in the code. It is a DRIFT DETECTOR, never proof of coverage.
4752 >     if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) {
4753         console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByClass.xstock.invoked}`
4754           + ` — the frame line and the xStock invocation count have drifted apart; the frame population is no longer the evaluated one.`);
4755       }
4756       const _xz = this._xsSizeCounts;
4757       // Printed on every cycle that evaluated an xStock position (its own denominator, `xsInvoked`), so a zero is a
4758       // measured zero on a cycle that looked — and a cycle with no xStock positions prints nothing (no log volume).
4759       // `console.warn` ⇒ error.log (~14-day retention), so the overnight leg of the Step-7 window survives to Step 8.
4760       if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][XS_SIZE] cycleId=${this.lastCycleAt} xsInvoked=${this._exitEvalByClass.xstock.invoked} x1Short=${_xz.x1Short} x1Unknown=${_xz.x1Unknown} ` +
4761         `x2Short=${_xz.x2Short} x2Unknown=${_xz.x2Unknown} trigShort=${_xz.trigShort} trigUnknown=${_xz.trigUnknown} invalidQty=${_xz.invalidQty} closeCrossedWalks=${_xz.closeCrossedWalks}`);
4762       this._xsSizeCounts = { x1Short: 0, x1Unknown: 0, x2Short: 0, x2Unknown: 0, trigShort: 0, trigUnknown: 0, invalidQty: 0, closeCrossedWalks: 0 };
4763       if (!outage) void this._runXsSizeTripwire();
4764       this._xsFramesEmitted = 0;
4765       this._xsFrameClassMismatch = 0;
4766       this._noTriggerRefusals = 0;
4767       this._exitEvalInvoked = 0;
```

## P1-15

- cut: `server/services/active-execution-engine.ts:3564` · read: line 3567 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_eqTick.observed === false`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F23: not reached: active-execution-engine.ts:3564, the mark is observed so the cold block is skipped
- fork conditions (card X4.3#1): PATH F23 [observed mark within the floor; the loop completes] · SHAPE-EXITS E25 (F23) [sigma entry absent · observed mark within the floor and the loop completes; sigma rate nullish · observed mark within the floor and the loop completes]

```
3559             // receipt time, not a quote age. Inside `min(cold_mark_max_ms, ceiling)` — the ceiling a CAP, never the value —
3560             // it waits: no decision, counted, and it touches NEITHER the streak's increment (`_recordPriceSkip`) NOR its
3561             // reset below, so a streak in progress is left where it was. A cold tick cannot mask a book-state refusal:
3562             // both sit downstream of a usable mark. Past the allowance it is judged as an ordinary stale mark, with an
3563             // honest detail. Measured cost: 16 of 16 held symbols changed quote within 13.1 s at the last two reopens.
3564 >           if (_eqTick.observed === false) {
3565               // `_eqAge` IS the cold age here (now − the replay's receipt time). The bound is the knob: `ceilingMs` is never
3566               // below `floor_ms`, so at the seed (= floor_ms) the min() is constant; it binds only if the knob is raised.
3567               const _allowMs = Math.min(_coldMaxMs, _ceiling.ceilingMs);
3568               if (_eqAge <= _allowMs) {
3569                 this.observePendingMaker(position, attempt, 'venue_quiet_or_cold', false, 'replay_only_cold');
3570                 this._coldMarkTicks++;
3571                 const _cp = this._coldMarkPending.get(position.id);
3572                 if (_cp) _cp.ticks++;
3573                 else this._coldMarkPending.set(position.id, { symbol: position.symbol, sinceMs: _eqTick.tsMs, ticks: 1, expired: false });
3574                 withoutPrice++;
3575                 continue;
3576               }
3577               const _cpx = this._coldMarkPending.get(position.id);
3578               if (!_cpx?.expired) { // once per cold episode — the stale skips that follow carry their own lines
3579                 console.warn(`[B-PRICE-STALENESS-BOUND][EQUITY_MARK_COLD_EXPIRED] ${position.symbol} pos=${position.id} waitedMs=${_eqAge} coldTicks=${_cpx?.ticks ?? 0} allowMs=${_allowMs} — no update since the subscribe's replay; judged as a stale mark`);
```

## P1-16

- cut: `server/services/active-execution-engine.ts:6094` · read: line 6100 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_closeFill.status !== 'filled'`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: active-execution-engine.ts:6094, the reference fill is filled
- fork conditions (card C10.3#1): PATH F2 [outage recovery booking with no captured book] · SHAPE-EXITS E11 (F2) [snapshot null · outage capture booking; bids empty · outage capture booking]

```
6089           || _closeFill.fillQty !== rawExitFill.filledQty || !Number.isFinite(_closeFill.fillPrice)
6090           || _closeFill.fillPrice.toFixed(8) !== rawExitFill.bid.toFixed(8))) {
6091           console.warn(`[#961][RAW_EXIT_FILL_MISMATCH] pos=${positionId} symbol=${position.symbol} frame=${rawExitFill.frame.id}`);
6092           return;
6093         }
6094 >       if (_closeFill.status !== 'filled') {
6095           // C3 CLOSE-SEAM STATE RULE: a non-filled close leaves the position OPEN (close NOT
6096           // recorded), retried next exit-monitor cycle — never half-closed. Nothing above this
6097           // point has mutated the position.
6098           // ⛔ B-FEED-MISMATCH-FIX P1: paper now DOES return non-filled — a cold book with no observed
6099           // reference, or no depth config. The refusal is counted and bounded (`_countCloseRefusal`).
6100           console.error(`[PaperExecution:${this.mode}][CLOSE_FILL_NONFILLED] ${position.symbol} pos=${positionId} status=${_closeFill.status}${_closeFill.status === 'rejected' ? ` code=${_closeFill.code ?? 'none'}` : ''} — position left OPEN, retry next cycle`);
6101           await this._countCloseRefusal(position, _closeContract, _closeFill.status === 'rejected' ? (_closeFill.code ?? 'rejected') : _closeFill.status, false, _isFlatten);
6102           return;
6103         }
6104         actualExitPrice = rawExitFill ? rawExitFill.bid : _closeFill.fillPrice;
6105         _fillSplit = _closeFill.closeSplit ?? null;
6106         exitFee = _closeFill.feeQuote;
6107         _takerCloseSlippage = _closeFill.slippageQuote;
6108       }
6109       
```

## P1-17

- cut: `server/services/active-execution-engine.ts:5020` · read: line 5230 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `stopLoss !== null || takeProfit !== null`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F2: not reached: active-execution-engine.ts:5020, stop and target are both null so the block is skipped
- fork conditions (card C9.2#3): PATH F2 [both null, max hold enabled and elapsed] · SHAPE-EXITS E12 (F2) [class not valid · stop and target both null, max hold enabled and elapsed]

```
5015       // B-OUTCOME-CORPUS-CAPTURE P3: nullish, not truthy — a stored 0 is a measurement. Stand-ins unchanged.
5016       const atrAtOpen = readMeasuredOr(metadata?.atr_at_open, 0);
5017       const diAtOpen = readMeasuredOr(metadata?.di_at_open, 50);
5018       const volNoiseAtOpen = readMeasuredOr(metadata?.vol_noise_at_open, 0.3);
5019   
5020 >     if (stopLoss !== null || takeProfit !== null) {
5021         // B79.TEC (2026-05-08): assetClass MUST come from the position record,
5022         // not a hardcoded literal. active_open_positions.asset_class has
5023         // been populated since B69 — we read it directly. If a row somehow
5024         // lacks it (legacy data), throw rather than silently default to
5025         // crypto_spot (CLAUDE.md §11 NO_FALLBACK doctrine).
5026         // B-SYMBOL-CLASS-IDENTITY G3a r2 (B): the class is VALIDATED, not cast — a non-empty string that names no asset class
5027         // used to pass this check and fail later, at the instrument key, far from the row that carried it.
5028         const rawPositionAssetClass = (position as { assetClass?: unknown }).assetClass;
5029         const positionAssetClass = asValidAssetClass(rawPositionAssetClass);
5030         if (positionAssetClass === null) {
5031           throw new Error(
5032             `[TEC_PE_MISSING_ASSET_CLASS] paper position id=${position.id} symbol=${position.symbol} ` +
5033             `has no valid assetClass (${JSON.stringify(rawPositionAssetClass)}). Backfill via the B69 schema migration before retrying.`,
5034           );
5035         }
```

## P1-18

- cut: `server/services/fx5-scanner.ts:1159` · read: line 1160 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `isEngineActive && !cryptoActivePoolEligible`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: server/services/fx5-scanner.ts:1159, passive mode means the engine is not active, so the branch is not taken
- fork conditions (card N1#1): PATH F1 [every loop iteration proceeds, active_quant lqMin/vnMax present, no throw] · SHAPE-EXITS E11 (F1) [row absent · every iteration proceeds and the active values are present]

```
1154         // pairs → the gate class is 'crypto_spot'. Gating pool population (+ enforcePassiveMode) on the
1155         // combined flag makes crypto-OFF route to passive/VTS and CLEAR the pool, structurally mirroring
1156         // the xstock active-dispatch gate. Master axis (passive-learning + B5a capture) stays on
1157         // `isEngineActive` — crypto keeps LEARNING while gated off the active path.
1158         const cryptoActivePoolEligible = isEngineActive && isAssetClassActiveInContext(earlyContext, 'crypto_spot');
1159 >       if (isEngineActive && !cryptoActivePoolEligible) {
1160           console.log(`[FX5Scanner][P19-B6.5b][#320][${mode}] master engine ACTIVE but crypto_spot gated OFF → active pool NOT populated (passive/VTS); orchestrator sees no crypto signal.`);
1161         }
1162   
1163         // REB 2.8.7: Enforce passive mode - clear pool if engine stopped OR crypto class gated off (B6.5b F1 / #320)
1164         activeFilterPool.enforcePassiveModeIfStopped(mode, cryptoActivePoolEligible);
1165   
1166         // Batch 43: Global quant IMF stage REMOVED.
1167         // classifiedSurvivors flow directly into the family fan-out (lines below).
1168         // Family-specific IMF filters (trend/reversal/breakout/oscillator) are the
1169         // operative quant IMF gate — no redundant global LQ/VN pre-filter.
1170   
1171         // Batch 19F: Pattern pool from dual global filter path
1172         // ALL 300 pairs went through pattern global filters in collectAdaptiveBatch()
1173         // Pattern global survivors are further filtered by pattern IMF thresholds here
1174         const patternGlobalSurvivors = batchResult.patternSurvivors || [];
```

## P1-19

- cut: `server/services/active-execution-engine.ts:4752` · read: line 4753 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F17: not reached: active-execution-engine.ts:4752, this position adds nothing to the frame-count mismatch (it throws at :5156, before the :5284 invoked count), so the branch is not taken on its account
- fork conditions (card C9.8#1): PATH F17 [row absent; evaluation throws] · SHAPE-EXITS E29 (F17) [per-class row absent · position reaches the exit check in a normal cycle]

```
4747           + ` evaluator-scoped partition no longer closes. An arm has been added, moved or lost; until it`
4748           + ` is fixed, a ZERO in any arm is NOT evidence of absence and #661 leg 3 is NOT discharged.`);
4749       }
4750       // `3n.q7` increment 1 — the frame-line fence. Equal BY CONSTRUCTION today (the emit sits next to `invoked++`), so a
4751       // mismatch means the two lines have drifted apart in the code. It is a DRIFT DETECTOR, never proof of coverage.
4752 >     if (this._xsFramesEmitted !== this._exitEvalByClass.xstock.invoked) {
4753         console.error(`[3n.q7][XS_FRAME_RECONCILE_BROKEN] emitted=${this._xsFramesEmitted} invoked=${this._exitEvalByClass.xstock.invoked}`
4754           + ` — the frame line and the xStock invocation count have drifted apart; the frame population is no longer the evaluated one.`);
4755       }
4756       const _xz = this._xsSizeCounts;
4757       // Printed on every cycle that evaluated an xStock position (its own denominator, `xsInvoked`), so a zero is a
4758       // measured zero on a cycle that looked — and a cycle with no xStock positions prints nothing (no log volume).
4759       // `console.warn` ⇒ error.log (~14-day retention), so the overnight leg of the Step-7 window survives to Step 8.
4760       if (this._exitEvalByClass.xstock.invoked > 0 || Object.values(_xz).some((v) => v > 0)) console.warn(`[B-XSTOCK-BID-TRIGGER-RELAND][XS_SIZE] cycleId=${this.lastCycleAt} xsInvoked=${this._exitEvalByClass.xstock.invoked} x1Short=${_xz.x1Short} x1Unknown=${_xz.x1Unknown} ` +
4761         `x2Short=${_xz.x2Short} x2Unknown=${_xz.x2Unknown} trigShort=${_xz.trigShort} trigUnknown=${_xz.trigUnknown} invalidQty=${_xz.invalidQty} closeCrossedWalks=${_xz.closeCrossedWalks}`);
4762       this._xsSizeCounts = { x1Short: 0, x1Unknown: 0, x2Short: 0, x2Unknown: 0, trigShort: 0, trigUnknown: 0, invalidQty: 0, closeCrossedWalks: 0 };
4763       if (!outage) void this._runXsSizeTripwire();
4764       this._xsFramesEmitted = 0;
4765       this._xsFrameClassMismatch = 0;
4766       this._noTriggerRefusals = 0;
4767       this._exitEvalInvoked = 0;
```

## P1-20

- cut: `server/services/active-execution-engine.ts:1240` · read: line 1316 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!(!bidWarmth.warm))`
- exit in that arm: `return { pass: false, reason: `one_sided_book ${bidWarmth.reason}`, kind: `one_sided_book:${bidWarmth.kind}`, snapshot,  at :1240`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F7: not reached: active-execution-engine.ts:1240, cold bids return first
- fork conditions (card C7.9#1): PATH F7 [verdict absent, xStock bids cold] · SHAPE-EXITS E8 (F7) [verdict undefined · xStock bids cold]

```
1235       // is for all four arms above. Both arms did call it in the first draft, so `xstock_spot:one_sided_book`
1236       // and `:hollow_book` incremented 2× per refusal while every other bucket incremented 1× — inside the
1237       // one per-reason counter Step 8 reads to say whether this gate fires (Langston Step-4 BLOCKER-1).
1238       if (assetClass === 'xstock_spot') {
1239         const bidWarmth = assessWarmth(snapshot, 'bids', config);
1240 >       if (!(!(!bidWarmth.warm))) return { pass: false, reason: `one_sided_book ${bidWarmth.reason}`, kind: `one_sided_book:${bidWarmth.kind}`, snapshot, warmthMaxAgeMs: null, ages: _ages };
1241         // The same predicate the exit guard uses, on the same live tick: the pair's own recent quotes only —
1242         // never a second venue, never the clock, never the session. `unknown` (no comparator yet) and a guard
1243         // that did not run both PASS: this seam may refuse an entry, never invent one from an absence (`#546`).
1244         // ⛔⛔ WHAT ACTUALLY REACHES THIS SEAM IS NARROWER THAN "THE SAME PREDICATE" SOUNDS, AND SAYING SO IS
1245         // THE POINT (Langston Step-4 FINDING-1, re-derived here): `advanceBookStateComparator` has exactly ONE
1246         // call site — the EXIT loop (`advanceBookStateComparator(position.symbol, …)`), keyed on the HELD
1247         // position — so `_comparators` only ever holds symbols we ALREADY HOLD. For a symbol we are about to
1248         // open there is no comparator, so `assessBookState` returns `unknown` on any two-sided quote
1249         // (`book-state.ts:192-195`). ⇒ REACHABLE HERE: `absent_bid`, `absent_ask`. UNREACHABLE HERE:
1250         // `bid_collapsed`, `ask_spiked`, `mark_deviation` — the relative-departure arms, i.e. the substance
1251         // of the predicate; eight of the twelve knobs are inert at this seam. A held name therefore gets a
1252         // STRICTER entry gate than an unheld one.
1253         // ⛔ AND THAT ASYMMETRY IS **NOT** "FAIL-SAFE IN DIRECTION" — an earlier draft of this comment said so
1254         // and it was wrong (Langston, Step-4 round 2): the WEAKER gate lands on the UNHELD name, which is the
1255         // one we are about to take risk on. What this seam has is fail-OPEN-ON-ABSENCE (the `#546` discipline
```

## P1-21

- cut: `server/services/active-execution-engine.ts:8932` · read: line 8933 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `!(!(!_posCreated))`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8932, the position is created
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8927         // createActiveOpenPosition returned the WINNER's row with created=false (the I8E dedup-return).
8928         // Our closed_trades record (createClosedTrade above) is now orphaned — its "position" is the
8929         // winner's row (linked to the winner's tradeId). Delete our record and bail. Balance-neutral:
8930         // the computed paper balance sums only closed_at-populated rows + live positions, and this
8931         // record has neither. Without this, the un-serialized promotion race strands the record.
8932 >       if (!(!(!_posCreated))) {
8933           console.warn(`[DUP-OPEN-RACE][${this.mode}] ${signal.symbol}: lost the concurrent position race (dedup-return) — deleting orphaned trade record ${trade.id}`);
8934           try {
8935             await storage.deleteClosedTrade(this.mode, trade.id);
8936           } catch (delErr: any) {
8937             console.error(`[DUP-OPEN-RACE][${this.mode}] failed to delete orphaned record ${trade.id}: ${delErr?.message}`);
8938           }
8939           // B-RTB-PROMOTION-RETRY-STORM (pre-audit A-6): the attempt was counted at the guardrail; close it (I3).
8940           rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'DUP_POSITION', `lost concurrent position race; orphaned trade record ${trade.id} deleted`);
8941           return { opened: false, stage: 'DUP_POSITION', reason: `lost concurrent position race for ${signal.symbol}; orphaned trade record ${trade.id} deleted` };
8942         }
8943   
8944         // Preserve the placement receipt even if the separate audit write fails or the slot changes immediately.
8945         const paperSpotRest = this.mode === 'paper' && _b72cPendingMaker
8946           && (_openClass === 'crypto_spot' || _openClass === 'xstock_spot');
8947         const makerReceipt = paperSpotRest
```

## P1-22

- cut: `server/services/signal-orchestrator.ts:1601` · read: line 1602 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `(fx5Data?.volume24h ?? 0) > 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F10: not reached: signal-orchestrator.ts:1601 for the nullish volume24h member; unaffected for the dbsScore and di members
- fork conditions (card C3.10#2): PATH F10 [entry present with fields undefined, all gates pass] · SHAPE-EXITS E9 (F10) [dbsScore undefined · later gates pass; di nullish · later gates pass; volume24h nullish · later gates pass]

```
1596         // FX5 pool, so fx5Data has nothing for it); else the crypto 24h-volume source.
1597         const _xLiq = (rawSignal.metadata as { entryLiquidityValue?: number } | undefined)?.entryLiquidityValue;
1598         if (typeof _xLiq === 'number' && Number.isFinite(_xLiq) && _xLiq >= 0) {
1599           _dc.entryLiquidityValue = _xLiq;
1600           _dc.entryLiquidityKind = (rawSignal.metadata as { entryLiquidityKind?: string } | undefined)?.entryLiquidityKind ?? 'depth_usd';
1601 >       } else if ((fx5Data?.volume24h ?? 0) > 0) {
1602           _dc.entryLiquidityValue = fx5Data!.volume24h;
1603           _dc.entryLiquidityKind = 'volume_qty';
1604         }
1605         _displayContext = _dc;
1606       } catch (dcErr) {
1607         console.warn(`[P19-B8.10][GENESIS_CAPTURE] display-context stamp failed for ${rawSignal.symbol}/${strategyId} (queue proceeds, cells stay absent):`, dcErr instanceof Error ? dcErr.message : dcErr);
1608         _displayContext = {};
1609       }
1610   
1611       // ★ P19-B8.5f (OBJ-2, #550): runtime BACKSTOP for the typed `SQESignalMetadata.maxHoldingMs`
1612       // contract. The type is the primary gate — omitting the key below is now a COMPILE error —
1613       // and this throw catches only what a type cannot: an `as any` or JSON-boundary bypass that
1614       // delivers a rawSignal whose central stamp never ran. Mirrors the B4a `STAMP_MISSING` guard
1615       // at :496-509 (typed field = compile error, runtime throw = bypass backstop).
1616       // FAIL LOUD, never a silent default: a wrong-but-plausible max-hold silently changes when
```

## P1-23

- cut: `server/services/active-position-sizing.ts:208` · read: line 209 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `stopDistance === 0 || !Number.isFinite(stopDistance)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F4: not reached: active-position-sizing.ts:208, entry and stop differ and are valid, so the zero-distance branch is not taken
- fork conditions (card C3.5#1): PATH F4 [guardrails row absent] · SHAPE-EXITS E5 (F4) [guardrails row absent · price and portfolio checks pass]

```
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208 >   if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
213     // P19-B8.8: DB-governed sizing inputs are read RAW — the hardcoded fallbacks
214     // ('1.50'/'10.00'/null→100) and the safe* re-default layer are retired. The schema
215     // makes both fields notNull-with-default and both live callers pass a full
216     // guardrails_v2 row or null, so a missing/unparseable/non-positive value can only
217     // mean a real fault (missing row, schema drift, out-of-range write). The old
218     // null→100 branch silently UNCAPPED portfolio exposure on exactly that fault.
219     // Contract: refuse the signal loudly (invalidResult → the engine's SIZING_INVALID
220     // path; loop intact, nothing sized on fabricated inputs) + rail the refusal so a
221     // persistently broken row alerts instead of silently starving trading.
222     const guardrailsAny = guardrails as any;
223     // B-SIZING-DEC-RESTORE increment 2c: Portfolio Risk per Trade is RETIRED (Kyle 2026-09-29) — it was a REQUIRED input
```

## P1-24

- cut: `server/asset_classes/xstock_spot/scanner.ts:851` · read: line 862 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `atr <= 0`
- exit in that arm: `continue; at :851`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F5: not reached: scanner.ts:851, atr not above 0 skips here; the missing-sector member skips at :859
- fork conditions (card X1.2#1): PATH F5 [ATR or sector absent, eval pass, last close unusable, a second input] · SHAPE-EXITS E5 (F5) [atr not positive · eval pass with unusable last close; sector missing · eval pass with unusable last close]

```
846           for (const symbol of symbolList) {
847             await _yield46b.maybeYield(); // B-4.6-B chunk B: symbol boundary
848             const ohlc = ohlcBatch.get(symbol) ?? [];
849             if (ohlc.length < minOhlcHistoryBars) continue;
850             const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);
851 >           if (atr <= 0) continue;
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
865             if (priorOHLC.length >= 20) {
866               const priorAtr = computeATRFromOHLC(priorOHLC, xstockDbsAtrPeriod);
```

## P1-25

- cut: `server/services/signal-orchestrator.ts:1542` · read: line 1547 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (err)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F19: not reached: signal-orchestrator.ts:1542, the cap check does not throw under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1518       // Counts currently-open trades sharing the signal's base currency.
1519       // Default disabled (shadow mode) at ship; activation is a module_constants
1520       // flip with no code change. In shadow mode, logs what would have been
1521       // rejected without actually rejecting. Cohort 1 (control) bypasses the
1522       // cap during the A/B observation window.
1523       try {
1524         // ⛔ B-SIZING-DEC-RESTORE 2d (fresh-reader round 1, folded): the count comes from the ENGINE'S open positions.
1525         // It used `storage.getActiveTrades`, which reads the legacy `trades` table — 0 rows on staging, never written by
1526         // the active engine — so this cap counted 0 opens on every active signal and never limited anything. Pending
       …
1539           if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, 'position_cap');
1540           return null; // hard reject; signal does not enter RTB queue
1541         }
1542 >     } catch (err) {
1543         // ⛔ B-SIZING-DEC-RESTORE 2d (P-9): FAIL-CLOSED. This used to let the signal through on any error, so a broken or
1544         // missing cap row silently removed the cap. A missing/malformed row (config_missing) and a failed lookup
1545         // (lookup_failed) both REFUSE, each under its own post-SQE reason so neither can hide inside the other.
1546         const why = classifyPerUnderlyingCapFailure(err);
1547         console.error(`[B-SIZING-DEC-RESTORE][PER_UNDERLYING_CAP_UNAVAILABLE reason=${why}] ${rawSignal.symbol}: refused —`, err instanceof Error ? err.message : err);
1548         if (_fClass) recordActivePostSqeReject(sizingContext.mode, _fClass, `position_cap_${why}`);
1549         return null;
1550       }
1551   
1552       // Phase 8.8.4-C.5: Queue SQE-qualified signal to RTB pool
1553       // All signals that pass SQE go into the unified pool regardless of capacity
1554       // L9: Fetch strategy weight for this signal's strategy (sync from cache)
1555       const strategyWeight = getStrategyWeight(strategyId);
1556       // L10: Fetch exposure bias multiplier for this strategy
1557       const exposureBias = getExposureMultiplierSync(strategyId);
```

## P1-26

- cut: `server/services/active-execution-engine.ts:8055` · read: line 8082 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `!(!_gate.pass)`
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
8055 >     if (!(!_gate.pass)) {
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

## P1-27

- cut: `server/services/active-execution-engine.ts:3597` · read: line 3598 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_eqAge > _ceiling.ceilingMs`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F23: not reached: active-execution-engine.ts:3597, the mark is within the ceiling, so the branch is not taken
- fork conditions (card X4.3#1): PATH F23 [observed mark within the floor; the loop completes] · SHAPE-EXITS E25 (F23) [sigma entry absent · observed mark within the floor and the loop completes; sigma rate nullish · observed mark within the floor and the loop completes]

```
3592               if (_cpd) {
3593                 console.warn(`[B-PRICE-STALENESS-BOUND][EQUITY_MARK_COLD_CLEARED] ${position.symbol} pos=${position.id} waitedMs=${Date.now() - _cpd.sinceMs} coldTicks=${_cpd.ticks} expired=${_cpd.expired}`);
3594                 this._coldMarkPending.delete(position.id);
3595               }
3596             }
3597 >           if (_eqAge > _ceiling.ceilingMs) {
3598               console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s (basis=${_ceiling.basis} σ=${_sigma ? _sigma.sigmaRatePerSec.toExponential(3) + '/s src=' + _sigma.source : 'UNAVAILABLE⇒floor'}${_ceiling.clamped ? ' clamped' : ''}${_ceiling.sigmaAgeInflation > 1 ? ` σ-age-inflated x${_ceiling.sigmaAgeInflation.toFixed(2)} (σ is ${Math.round((_sigma?.ageMs ?? 0) / 1000)}s old)` : ''}) — not actionable this tick`);
3599               withoutPrice++;
3600               // Skip reason carries the BASIS so the rail can distinguish "this symbol is
3601               // genuinely quiet" from "we never had a σ and are floored on every position".
3602               // A floor-bound near-stop skip gets its OWN countable reason — otherwise it is
3603               // indistinguishable from an ordinary calm-symbol floor, and #563's exposure stays
3604               // an argument instead of a number.
3605               const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_stale_${_ceiling.basis}`;
3606               this.observePendingMaker(position, attempt, 'upstream_refusal', false, staleReason);
3607               await this._recordPriceSkip(position,
3608                 staleReason,
3609                 // The two numbers Langston asked for, so the alert reader can judge without
3610                 // re-querying: how old the mark is, and the ceiling it crossed.
3611                 `mark ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s`);
3612               continue;
```

## P1-28

- cut: `server/services/active-execution-engine.ts:3597` · read: line 3605 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `_eqAge > _ceiling.ceilingMs`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F23: not reached: active-execution-engine.ts:3597, the mark age is within the floor so the stale block is skipped
- fork conditions (card X4.3#1): PATH F23 [observed mark within the floor; the loop completes] · SHAPE-EXITS E25 (F23) [sigma entry absent · observed mark within the floor and the loop completes; sigma rate nullish · observed mark within the floor and the loop completes]

```
3592               if (_cpd) {
3593                 console.warn(`[B-PRICE-STALENESS-BOUND][EQUITY_MARK_COLD_CLEARED] ${position.symbol} pos=${position.id} waitedMs=${Date.now() - _cpd.sinceMs} coldTicks=${_cpd.ticks} expired=${_cpd.expired}`);
3594                 this._coldMarkPending.delete(position.id);
3595               }
3596             }
3597 >           if (_eqAge > _ceiling.ceilingMs) {
3598               console.warn(`[P19-B8.5e][EQUITY_MARK] ${position.symbol}: mark is ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s (basis=${_ceiling.basis} σ=${_sigma ? _sigma.sigmaRatePerSec.toExponential(3) + '/s src=' + _sigma.source : 'UNAVAILABLE⇒floor'}${_ceiling.clamped ? ' clamped' : ''}${_ceiling.sigmaAgeInflation > 1 ? ` σ-age-inflated x${_ceiling.sigmaAgeInflation.toFixed(2)} (σ is ${Math.round((_sigma?.ageMs ?? 0) / 1000)}s old)` : ''}) — not actionable this tick`);
3599               withoutPrice++;
3600               // Skip reason carries the BASIS so the rail can distinguish "this symbol is
3601               // genuinely quiet" from "we never had a σ and are floored on every position".
3602               // A floor-bound near-stop skip gets its OWN countable reason — otherwise it is
3603               // indistinguishable from an ordinary calm-symbol floor, and #563's exposure stays
3604               // an argument instead of a number.
3605               const staleReason = _ceiling.floorBoundNearStop ? 'equity_tick_stale_floor_bound_near_stop' : `equity_tick_stale_${_ceiling.basis}`;
3606               this.observePendingMaker(position, attempt, 'upstream_refusal', false, staleReason);
3607               await this._recordPriceSkip(position,
3608                 staleReason,
3609                 // The two numbers Langston asked for, so the alert reader can judge without
3610                 // re-querying: how old the mark is, and the ceiling it crossed.
3611                 `mark ${Math.round(_eqAge / 1000)}s old, ceiling ${Math.round(_ceiling.ceilingMs / 1000)}s`);
3612               continue;
```

## P1-29

- cut: `server/services/active-execution-engine.ts:6142` · read: line 6149 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `options?.outageCapture`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F1: not reached: active-execution-engine.ts:6142, a flatten carries no outage capture
- fork conditions (card C10.3#2): PATH F1 [stopped-engine flatten with no bids] · SHAPE-EXITS E7 (F1) [snapshot null · stopped-engine flatten and close commits; bids empty · stopped-engine flatten and close commits]

```
6137       //    TABLE the walk read, so there a positive divergence means the walk used an OLDER row than the
6138       //    newest priced one — a consistency check, not corroboration. It does NOT catch a book and witness
6139       //    that went stale TOGETHER (both read 0.00 %) — that class is decision-side, `3b.f-c` / `#943`.
6140       let _learnExcluded = false;
6141       if (!options?.makerExitFill) {
6142 >       if (options?.outageCapture) {
6143           // B-DB-UNREACHABLE-POSTURE PL-2: graded on the CAPTURED book's warmth at the hit instant. The witness above is
6144           // today's and is not graded — comparing a hit-time walk with a recovery-time witness compares two instants.
6145           if (_fillWalkedBook && _fillWarm) {
6146             _fillArm = 'walk';
6147           } else {
6148             _fillArm = 'outage_capture_unwarm';
6149             _learnExcluded = true;
6150           }
6151         } else if (!_fillWalkedBook) {
6152           _fillArm = 'synthetic_reference'; // only reachable on a flatten — everyone else was rejected above
6153           _learnExcluded = true;
6154         } else if (_fillWarm) {
6155           _fillArm = _isFlatten ? 'flatten_walk' : 'walk';
6156         } else {
6157           // B-CRYPTO-FEED-WATCHDOG (#1232, P7): on crypto the witness is the recorder's — a dead recorder hands this gate a
```

## P1-30

- cut: `server/services/signal-orchestrator.ts:981` · read: line 982 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `sizingResult.quantity <= 0 || sizingResult.estimatedValue <= 0`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F19: not reached: signal-orchestrator.ts:981, sizing is non-zero under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
976         rawSignal.symbol,
977         strategyId,
978         sizingContext.portfolioValue
979       );
980   
981 >     if (sizingResult.quantity <= 0 || sizingResult.estimatedValue <= 0) {
982         console.log(`[B.3][SIZING_SKIP] Zero sizing result for ${rawSignal.symbol}/${strategyId}`);
983         if (_fClass) recordActivePreSqeReject(sizingContext.mode, _fClass, 'sizing_zero', strategyId);
984         return null;
985       }
986   
987       console.log(`[B.3][SIZING] ${rawSignal.symbol}/${strategyId}: qty=${sizingResult.quantity.toFixed(8)}, value=$${sizingResult.estimatedValue.toFixed(2)}`);
988   
989       // ── B-REGIME-INPUTS-LIVE (2026-07-19) — #543 + #538 ──────────────────────────
990       // Read BOTH RegimeWeight inputs LIVE from the MCE. Called fresh here rather than
991       // reusing the `mceCtx` local further up: that one is block-scoped inside a 3-line
992       // try and is DEAD by this point (Langston Step-1 flag 1 — the scope claimed
993       // otherwise and was wrong). getCachedContext is a pure map lookup, so a fresh call
994       // costs nothing.
995       const _regime = readRegimeInputs(rawSignal.symbol, sizingContext.assetClass as AssetClass);
996       if (!_regime.inputs) {
```

## P1-31

- cut: `server/services/active-execution-engine.ts:8530` · read: line 8532 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `existingPositionForSymbol`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F24: not reached: active-execution-engine.ts:8530, no duplicate position
- fork conditions (card C7.9#2): PATH F24 [verdict absent, gate passes: open succeeds] · SHAPE-EXITS E24 (F24) [verdict undefined · gate passes, later checks pass and the open succeeds]

```
8525       // DASH xStock while a DASH coin was held, which is the one case the new key exists to admit (OBJ-5).
8526       const existingPositions = await storage.getActiveOpenPositions(this.mode);
8527       const isSameOpenKey = (p: { symbol: string; assetClass: string; mode: string }) =>
8528         p.symbol === signal.symbol && p.assetClass === _openClass && p.mode === this.mode;
8529       const existingPositionForSymbol = existingPositions.find(isSameOpenKey);
8530 >     if (existingPositionForSymbol) {
8531         const existingCount = existingPositions.filter(isSameOpenKey).length;
8532         console.log(`[I7-PM-FOCUS][DUP_GUARD_BLOCK] symbol=${signal.symbol} existingCount=${existingCount} action="skip_new_position"`);
8533         // P19-B5a: TCL duplicate-position reject capture (active path; the paper
8534         // engine open only runs when paper-active → dormant by construction).
8535         // This is the ONLY active-path TCL reject: max_open_trades is a cycle-level
8536         // promotion DEFER (signals stay queued), not a per-signal reject, so it is
8537         // NOT captured (would be semantically-false telemetry). finalScore is not
8538         // threaded to the engine here; confidence_modulated (signal.confidence) is.
8539         try {
8540           // P19-B6.5d (OBJ-5) + B-SYMBOL-CLASS-IDENTITY: the carried stamp only; with no stamp
8541           // SKIP the archive row rather than mislabel it (a ticker cannot name its class).
8542           const _evalClass = asValidAssetClass(signal.metadata?.assetClass);
8543           if (_evalClass !== null) {
8544             const { archiveSignalEval } = await import('./data-archive/signal-eval-archiver.js');
8545             archiveSignalEval({
```

## P1-32

- cut: `server/asset_classes/xstock_spot/scanner.ts:851` · read: line 862 · form class: arm-leaves
- construct: if, the cut opens its **then** arm · head: `atr <= 0`
- exit in that arm: `continue; at :851`
- **required for the clause to hold:** head TRUE (the then-arm is taken and its exit runs)
- clause: F6: not reached: scanner.ts:851, atr not above 0 skips here; the missing-sector member skips at :859
- fork conditions (card X1.2#1): PATH F6 [ATR or sector absent, symbol evaluated without DBS] · SHAPE-EXITS E6 (F6) [atr not positive · eval pass with usable close; sector missing · eval pass with usable close]

```
846           for (const symbol of symbolList) {
847             await _yield46b.maybeYield(); // B-4.6-B chunk B: symbol boundary
848             const ohlc = ohlcBatch.get(symbol) ?? [];
849             if (ohlc.length < minOhlcHistoryBars) continue;
850             const atr = computeATRFromOHLC(ohlc, xstockDbsAtrPeriod);
851 >           if (atr <= 0) continue;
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
865             if (priorOHLC.length >= 20) {
866               const priorAtr = computeATRFromOHLC(priorOHLC, xstockDbsAtrPeriod);
```

## P1-33

- cut: `server/services/active-position-sizing.ts:208` · read: line 209 · form class: inside-arm
- construct: if, the cut opens its **then** arm · head: `stopDistance === 0 || !Number.isFinite(stopDistance)`
- **required for the clause to hold:** head FALSE (the then-arm holding the read is not taken)
- clause: F5: not reached: active-position-sizing.ts:208, entry and stop differ and are valid, so the zero-distance branch is not taken
- fork conditions (card C3.5#1): PATH F5 [guardrails row present, field null] · SHAPE-EXITS E5 (F5) [guardrail field nullish · price and portfolio checks pass; guardrail field not positive finite · price and portfolio checks pass]

```
203       console.log(`[B6][SIZING] Invalid stopPrice (${stopPrice}) for ${symbol} - returning 0`);
204       return invalidResult;
205     }
206     
207     const stopDistance = Math.abs(entryPrice - stopPrice);
208 >   if (stopDistance === 0 || !Number.isFinite(stopDistance)) {
209       console.log(`[B6][SIZING] Invalid stopDistance (${stopDistance}) for ${symbol} - returning 0`);
210       return invalidResult;
211     }
212     
213     // P19-B8.8: DB-governed sizing inputs are read RAW — the hardcoded fallbacks
214     // ('1.50'/'10.00'/null→100) and the safe* re-default layer are retired. The schema
215     // makes both fields notNull-with-default and both live callers pass a full
216     // guardrails_v2 row or null, so a missing/unparseable/non-positive value can only
217     // mean a real fault (missing row, schema drift, out-of-range write). The old
218     // null→100 branch silently UNCAPPED portfolio exposure on exactly that fault.
219     // Contract: refuse the signal loudly (invalidResult → the engine's SIZING_INVALID
220     // path; loop intact, nothing sized on fabricated inputs) + rail the refusal so a
221     // persistently broken row alerts instead of silently starving trading.
222     const guardrailsAny = guardrails as any;
223     // B-SIZING-DEC-RESTORE increment 2c: Portfolio Risk per Trade is RETIRED (Kyle 2026-09-29) — it was a REQUIRED input
```

## P1-34

- cut: `server/services/signal-orchestrator.ts:1606` · read: line 1607 · form class: inside-arm
- construct: catch, the cut opens its **catch** arm · head: `catch (dcErr)`
- **required for the clause to hold:** the try block does NOT throw to this catch
- clause: F19: not reached: signal-orchestrator.ts:1606, the display-context stamp does not throw under this cell
- fork conditions (card C3.2#1): PATH F19 [quote absent but already sided with valid stamp, all gates pass] · SHAPE-EXITS E19 (F19) [quote null · triple already sided with a valid stamp and later gates pass]

```
1560       // P19-B8.10 (OBJ-4): build the genesis display-context stamp. Each value comes
1561       // from the SAME source the VTS open-trade capture reads; a value that is not
1562       // honestly available HERE, at this signal's genesis, is left absent. The whole
1563       // block is defensive — a capture error must never block a qualified signal.
1564       let _displayContext: Record<string, unknown> = {};
1565       try {
1566         const _dcClass = sizingContext.assetClass;
1567         const _dc: Record<string, unknown> = {};
1568         if (sizingContext.regime) _dc.regime = sizingContext.regime;
       …
1603           _dc.entryLiquidityKind = 'volume_qty';
1604         }
1605         _displayContext = _dc;
1606 >     } catch (dcErr) {
1607         console.warn(`[P19-B8.10][GENESIS_CAPTURE] display-context stamp failed for ${rawSignal.symbol}/${strategyId} (queue proceeds, cells stay absent):`, dcErr instanceof Error ? dcErr.message : dcErr);
1608         _displayContext = {};
1609       }
1610   
1611       // ★ P19-B8.5f (OBJ-2, #550): runtime BACKSTOP for the typed `SQESignalMetadata.maxHoldingMs`
1612       // contract. The type is the primary gate — omitting the key below is now a COMPILE error —
1613       // and this throw catches only what a type cannot: an `as any` or JSON-boundary bypass that
1614       // delivers a rawSignal whose central stamp never ran. Mirrors the B4a `STAMP_MISSING` guard
1615       // at :496-509 (typed field = compile error, runtime throw = bypass backstop).
1616       // FAIL LOUD, never a silent default: a wrong-but-plausible max-hold silently changes when
1617       // every position exits, which is exactly the class of silent defect this batch exists to
1618       // close (§5 no-silent-fallback; the B8.8 sizing-fallback fail-loud sweep).
1619       const _rawMaxHoldingMs = (rawSignal.metadata as Record<string, unknown> | undefined)?.maxHoldingMs;
1620       if (typeof _rawMaxHoldingMs !== 'number' || !Number.isFinite(_rawMaxHoldingMs) || _rawMaxHoldingMs <= 0) {
1621         throw new Error(
```
