# OBJ-5 checklists · PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · TS 5.6.3 · program 1469 files · rows 220 · unmatched sites-file lines 0 · not in the program 0

CHUNK C01 · RULED rows 17 · anchors 26 · blank slots 1734
Rows (id · absent input · asset class):
- C1.1 · active_quant filter row · crypto
- C1.2 · system context · crypto
- C1.3 · pattern filter row / fields · crypto
- C1.4 · strong-trend filter row / fields · crypto
- C1.5 · survivor DBS / ATR · crypto
- C1.6 · LQ / VolNoise / DI · crypto
- C1.8 · DBS / DI on survivor · crypto
- C1.9 · price / volume / range · crypto
- C2.1 · VN veto threshold · crypto
- C2.2 · money held · crypto
- C2.3 · FX5 survivors · crypto
- C2.5 · cached price · crypto
- C2.6 · 24h volume · crypto
- C2.7 · pool DBS · crypto
- C2.8 · DBS category / slope · crypto
- C2.9 · macro / regime config · crypto
- C2.10 · SMA length · crypto

## C1.1#1 server/services/fx5-scanner.ts:658
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of filters, storage (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:659 `if (!filters) { console.warn(`[FX5Scanner][${mode}] No filters found for active_quant, skipping scan`); return` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:669 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:670 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:671 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:672 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:673 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:674 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:675 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:676 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:677 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:678 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:685 `const earlyContextPromise = storage.getSystemContext(mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:709 `Object.assign(filters, vtsQuantRow);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:751 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:823 `const batchResult: BatchResult = await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearn` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:965 `if (filters.lqMin == null || filters.vnMax == null) { console.error(`[B54][CRITICAL] Missing lqMin or vnMax in` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:965 `if (filters.lqMin == null || filters.vnMax == null) { console.error(`[B54][CRITICAL] Missing lqMin or vnMax in` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:661 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.1#2 server/services/fx5-scanner.ts:1806
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of filters, storage, console, reb29cCycle, earlyContextPromise, earlyContextTimeout, earlyContext, contextFailed, Promise, err, isPassiveLearningMode, vtsQuantRow, Object, patternFilterPath, patternDbRow, activePatternGlobalFilters, quantFilterPath, quantDbRow, dbVtsImfThresholds, patternConfigValid, patternImfThresholds, familyFilterPaths, familyDbRows, familyImfThresholds, family, familyPath, familyRow, strongTrendFilterPath, strongTrendDbRow, strongTrendFilters, batchResult, survivors, evaluatedSymbols, breakdown, metrics, evaluatedCount, eligibleCount, ineligibleCount, idealCount, rotationalCount, krakenUniverseSize, activeTradesPromise, activeTradesTimeout, activeTrades, activePoolCount, scanResult, ohlcDataMap, s, sym, ohlc, ohlcCache, closePrices, totalPriceVolume, c, tp, avgVolumeUSD, ohlcFull, Date, patternGlobalSurvivorsForOhlc, patternOhlcFetched, ps, classifiedSurvivors, normalizedSymbol, volumeUSD, isStablePair, isStable, isBlueChip, volatility, isStableVol, isBenchmark, bypassVolatilityReject, bypassBoringReject, forceInclude, benchmarkForceInclude, assetType, volumeClass, prices, tradeCount, spread, ask, bid, bap, ohlcEntry, ohlcPrices, imfSource, LQ, Math, VolNoise, dbLqMin, dbVnMax, passesMetricFilter, Number, DI, Sigma, survivorAny, dbsScore, dbsCategory, dbsSlope, atrValue, dbsResult, priorOHLC, priorAtr, priorDbs, isEngineActive, cryptoActivePoolEligible, activeFilterPool, patternGlobalSurvivors, classifiedSymbolSet, patternOnlySurvivors, normalizedSym, patternOnlyClassified, allClassifiedForPatternLookup, activePatternThresholds, patternPoolSurvivors, classified, lq, vn, di, passed, patternImfFailedLQ, patternImfFailedVN, patternImfFailedDI, patternImfTotal, passedAll, familyPoolSurvivors, familyImfDiagnostics, thresholds, failedLQ, failedVN, failedDI, excludedByRouting, evaluated, pairDbs, isStrongBullDbs, familyQualifiedSymbolSet, familyQualifiedUnion, pairsFailedDiAllFamilies, t, patternBenchmarkBypassed, familyRejectedCount, benchmarkCountUnique, benchmarkCount, arr, benchmarkSymbols, imfMetricsCount, totalFamilySurvivors, poolStats, patternStats, activeFilteredPoolEntries, cycleStartTimestamp, cycleEndTimestamp, aggFamilyFailedLQ, aggFamilyFailedVN, aggFamilyFailedDI, scanDiag, strongDbsClassified, strongTrendPassed, totalClassified, this.lastScanDiagnostics, allSurvivors, lqValues, diValues, vnValues, quantLqValues, quantDiValues, patternLqValues, patternDiValues, min, max, median, p25, p75, this.scanDiagnosticsHistory, diagCutoff, volumeStats, dataAggregator, vtsQuantSurvivors, vtsQuantSymbolSet, patternOnlyImfSurvivors, vtsFilteredSurvivors, quantSymbols, patternSymbolSet, taggedVtsSurvivors, bothPoolsCount, symbolFamilyMap, sv, inQuant, inPattern, families, b62BenchmarkCount, scanCycleId, cyclesPerHour, survivedSymbols, completedAt, survivedSet, ineligibleSymbols, filterFailures, cycleNumber, this.paperCycleCount, this.liveCycleCount, summary24h, mode, sampleSurvivors, surv, cachedMetrics, error (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.lastScanDiagnostics = (root this.lastScanDiagnostics) @ server/services/fx5-scanner.ts:1513, this.scanDiagnosticsHistory .push() (root this.scanDiagnosticsHistory) @ server/services/fx5-scanner.ts:1551, this.scanDiagnosticsHistory = (root this.scanDiagnosticsHistory) @ server/services/fx5-scanner.ts:1554, this.paperCycleCount ++ (root this.paperCycleCount) @ server/services/fx5-scanner.ts:1765, this.liveCycleCount ++ (root this.liveCycleCount) @ server/services/fx5-scanner.ts:1765
  - lastScanDiagnostics binding write server/services/fx5-scanner.ts:301 `private lastScanDiagnostics: ScanDiagnostics | null = null;` · ARM: ___ · SINK: ___ · R6: ___
  - lastScanDiagnostics read server/services/fx5-scanner.ts:328 `return this.lastScanDiagnostics;` · ARM: ___ · SINK: ___ · R6: ___
  - scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:302 `private scanDiagnosticsHistory: ScanDiagnostics[] = [];` · ARM: ___ · SINK: ___ · R6: ___
  - scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARM: ___ · SINK: ___ · R6: ___
  - scanDiagnosticsHistory read server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARM: ___ · SINK: ___ · R6: ___
  - scanDiagnosticsHistory read server/services/fx5-scanner.ts:361 `const history = this.scanDiagnosticsHistory;` · ARM: ___ · SINK: ___ · R6: ___
  - paperCycleCount binding write server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - paperCycleCount read server/services/fx5-scanner.ts:1826 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARM: ___ · SINK: ___ · R6: ___
  - liveCycleCount binding write server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0;` · ARM: ___ · SINK: ___ · R6: ___
  - liveCycleCount read server/services/fx5-scanner.ts:1827 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARM: ___ · SINK: ___ · R6: ___
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:661 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.2#1 server/services/fx5-scanner.ts:690
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `let contextFailed = false;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of contextFailed (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:695 `contextFailed = true;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:700 `const isPassiveLearningMode = contextFailed ? false : !(earlyContext?.isEngineActive ?? true);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:701 `console.log(`[FX5Scanner][11.4H.4][${mode}] Passive learning mode: ${isPassiveLearningMode} (contextFailed=${c` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.3#1 server/services/fx5-scanner.ts:716
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of patternDbRow, storage (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:721 `if (!patternDbRow) { console.error(`[B54][CRITICAL] Pattern filter DB row missing for '${patternFilterPath}'. ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:724 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:725 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:726 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:731 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:732 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:733 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:737 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:738 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:739 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:764 `if (!patternDbRow) { console.error('[BATCH34][CONFIG_MISSING] No DB row found for pattern filter path. Pattern` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:769 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:770 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:771 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:787 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.4#1 server/services/fx5-scanner.ts:803
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of strongTrendDbRow, storage (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:804 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:805 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:806 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:807 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:808 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:809 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:810 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:811 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:892 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:967 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1292 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1317 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.5#1 server/services/fx5-scanner.ts:1077
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `let dbsScore = survivorAny.dbsScore ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of dbsScore (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1087 `dbsScore = dbsResult.score;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1094 `dbsSlope = dbsScore - priorDbs.score;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1122 `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1137 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.5#2 server/services/fx5-scanner.ts:1326
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const pairDbs = (s as any).dbsScore ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of pairDbs (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1327 `const isStrongBullDbs = pairDbs >= B63_STRONG_DBS_THRESHOLD;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1638 `const pairDbs = (s as any).dbsScore ?? 0;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1639 `const isStrongBullDbs = pairDbs >= B63_STRONG_DBS_THRESHOLD;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1329 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1331 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.6#1 server/services/fx5-scanner.ts:1335
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const lq = s.LQ ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/fx5-scanner.ts:658 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:692 `await Promise.race([earlyContextPromise, earlyContextTimeout])` → try server/services/fx5-scanner.ts:691, catch server/services/fx5-scanner.ts:693 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:707 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:716 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:750 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant' })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:782 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:803 `await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: strongTrendFilterPath })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:821 `await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearning: isPassiveLearningMode, // Di` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:860 `await Promise.race([activeTradesPromise, activeTradesTimeout]).catch(err => { console.error(`[FX5Scanner][R9.3` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:895 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:894, catch server/services/fx5-scanner.ts:917 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:935 `await ohlcCache.getOHLCData(sym, 60)` → try server/services/fx5-scanner.ts:934, catch server/services/fx5-scanner.ts:956 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/fx5-scanner.ts:1697 `await updateStage3Cache(mode, { scanCycleId, cycleStartTimestamp, cycleEndTimestamp, krakenUniverseSize, evalu` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1719 `await emitStage3Events(mode, breakdown, { evaluatedSymbols, survivedSymbols })` → try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:581 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:586 .catch · try server/services/fx5-scanner.ts:543, no catch (finally only) · LANDS: ___
  - server/services/fx5-scanner.ts:621 await · try server/services/fx5-scanner.ts:620, catch server/services/fx5-scanner.ts:623 · LANDS: ___
**R4a forward reads** of lq (reader: arm changed, first sink)
  - server/services/fx5-scanner.ts:1342 `if (lq < thresholds.LQ_MIN) { failedLQ++; if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunM` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1342 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1537 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1542 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/fx5-scanner.ts:1546 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1342 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1343 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1344 continue `continue;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1805 return `return scanResult;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1808 return `return null;` · ARM: ___ · R6: ___
  - server/services/fx5-scanner.ts:1810 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.8#1 server/services/active-filter-pool.ts:346
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function addSurvivors @ server/services/active-filter-pool.ts:273
site: `const newEntry: ActiveFilteredPair = { symbol: survivor.symbol, price: survivor.currentPrice, volume24h: survi`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/fx5-scanner.ts:1408 value used · try server/services/fx5-scanner.ts:655, catch server/services/fx5-scanner.ts:1806 · LANDS: ___
  - server/services/unified-filter-gateway.ts:179 value used · try server/services/unified-filter-gateway.ts:140, catch server/services/unified-filter-gateway.ts:183 · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:46 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:52 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:58 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:64 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:74 value used [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:82 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-price-side-obj8-quote-admission-gate.test.ts:89 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:17 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:29 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/b-symbol-class-identity-volume.test.ts:38 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/reorg-b3-ev-input-thread.test.ts:26 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
  - server/tests/unit/reorg-b3-ev-input-thread.test.ts:38 bare (not awaited, result dropped) [test] · none to function boundary · LANDS: ___
**R4a forward reads** of newEntry (reader: arm changed, first sink)
  - server/services/active-filter-pool.ts:362 `pool.set(survivor.symbol, newEntry);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-filter-pool.ts:372 `const newEntry: ActiveFilteredPair = { symbol: survivor.symbol, price: survivor.currentPrice, volume24h: survi` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/active-filter-pool.ts:397 `pool.set(survivor.symbol, newEntry);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/active-filter-pool.ts:405 return `return { added, updated, skipped, refusedQuote };` · ARM: ___ · R6: ___
  - server/services/active-filter-pool.ts:406 fallthrough to function end `` · ARM: ___ · R6: ___

## C1.9#1 server/services/fx5-scanner.ts:1414
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:1412
site: `const patternStats = activeFilterPool.addPatternPoolSurvivors(mode, patternPoolSurvivors.map(s => ({ symbol: s`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - COULD NOT ENUMERATE: anonymous function: no name to search; the reader names its caller
**R4a forward reads** of patternStats, activeFilterPool, patternPoolSurvivors (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/fx5-scanner.ts:1426 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.1#1 server/services/signal-orchestrator.ts:2335
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const vnMaxVeto = parseFloat(activeQuantFilters?.vnMax ?? '0.93');`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of vnMaxVeto (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2336 `console.log(`[19G_VN_HF][ORCHESTRATOR] VN veto threshold loaded from DB: ${vnMaxVeto}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2447 `const signals = await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamil` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2344 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2387 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.1#2 server/services/signal-orchestrator.ts:2858
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of console, VolNoise, vnMaxVeto (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2921 `console.log(`[22][ORCHESTRATOR] ${symbol}: families=${Array.from(pairFamilies).join(',')} strategies=${familyF` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2943 `console.log(`[Phase13][MCE] SKIP ${symbol}: No enabled strategies for regime ${mceContext.regime.regime}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2955 `console.log(`[Phase13][MCE] ${symbol}: activeStrategies=[${[...activeStrategies].join(',')}] for regime=${mceC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3348 `console.log(`[10.7][CASCADE] ${symbol}: Found ${cascadePatterns.length} pattern(s) (1H: ${globalPatterns.lengt` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3352 `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3635 `console.log(`[12.3.2][EVAL] ${symbol}: ${signals.length} signals from ${activeStrategies.size} strategies (pat` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3728 `console.log(`[37.A][SIGNAL] ${symbol}: Generated ${signals.length} sized signal(s) - ${signals.map(s => s.stra` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3775 `console.log(`[HF9][NetEV] ${symbol}: Filtered ${signals.length} → ${evFilteredSignals.length} signals by NetEV` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3790 `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2860 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2910 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2944 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.2#1 server/services/signal-orchestrator.ts:2407
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!(e instanceof MoneyHeldUnavailable)) throw e;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of e, MoneyHeldUnavailable (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2409 `console.error(`[B6][SIZING_ERROR] money held unavailable: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.3#1 server/services/signal-orchestrator.ts:2343
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `console.warn(`[8.8.7][Orchestrator] Skipping signal generation – no FX5 survivors (mode=${this.mode})`);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2349 `console.log(`[14.5][ORCHESTRATOR] Pattern pool: ${patternSymbols.length} pairs for pattern/hybrid strategy eva` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2357 `console.log(`[22][ORCHESTRATOR] ${family} pool: ${familyPools[family].length} pairs`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2376 `console.info(`[8.8.7][Orchestrator] Using FX5 Active Filter Pool – ${eligibleSymbols.length} eligible symbols.` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2377 `console.log(`[37.A][SIGNAL] Evaluating ${eligibleSymbols.length} eligible symbols`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2386 `console.error(`[37.A][SIGNAL] No user associated with ${this.mode} mode engine`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2409 `console.error(`[B6][SIZING_ERROR] money held unavailable: ${e.reason}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2424 `console.log(`[B6][CONTEXT] portfolioValue=$${portfolioValue.toFixed(2)}, guardrails=${guardrails ? 'loaded' : ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2437 `console.log("[8.8.3-B][SELECTION]", JSON.stringify({ symbol, regime: null, selectedStrategies: "ALL_STRATEGIES` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2460 `console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ reason: validation.reason` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2472 `console.log("[B6][ROUTING] Sized StrategySignal accepted", JSON.stringify({ symbol: signal.symbol, strategy: s` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2520 `console.log(`[19F][HYBRID] Confluence detected: ${signal.symbol} quant=${signal.strategy} + pattern=${patternS` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2526 `console.error(`[37.A][SIGNAL] Error evaluating ${symbol}:`, error);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2755 `console.error(`[14.5][ORCHESTRATOR][B-ATR-BAD-PRINT][PATTERN_EVAL_ERROR] Pattern pool eval failed for ${symbol` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2761 `console.log(`[14.5][ORCHESTRATOR] Pattern pool complete: ${patternSignalsGenerated} signal(s) generated from $` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2774 `console.log(`[37.A][SIGNAL] Ready-to-Buy list length: ${signalsGenerated}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2775 `console.log(`[37.A][SIGNAL] Evaluation complete: ${symbolsEvaluated} symbols, ${signalsGenerated} signals, ${d` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2779 `console.error(`[37.A][SIGNAL] Market evaluation error:`, error);` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2344 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2387 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.5#1 server/services/signal-orchestrator.ts:2818
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const rawPrice = cachedPrice?.price || 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of rawPrice (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2821 `if (!rawPrice || rawPrice === 0) { console.log(`[37.A][SIGNAL] Invalid price for ${symbol} (not in priceCache)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2821 `if (!rawPrice || rawPrice === 0) { console.log(`[37.A][SIGNAL] Invalid price for ${symbol} (not in priceCache)` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2839 `const smoothedPrice = getSmoothedPrice(symbol, rawPrice, ER, VolNoise, cachedPrice?.lastUpdatedAt ?? undefined` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2823 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2860 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2910 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2944 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.6#1 server/services/signal-orchestrator.ts:2564
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const volume24h = poolPair?.volume24h ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of volume24h (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2585 `const context = mce.computeContext(symbol, ohlcForContext, currentPrice, volume24h, undefined, propagatedDbs, ` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.6#2 server/services/signal-orchestrator.ts:2819
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const currentVolume = cachedPrice?.volume24h || 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of currentVolume (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2889 `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2823 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2860 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2910 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2944 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.7#1 server/services/market-context-engine.ts:1271
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `return cached.context;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1300 `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1333 `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1271 return `return cached.context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1300 throw `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.7#2 server/services/market-context-engine.ts:1300
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1333 `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of (the site assigns and branches on no name) (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1300 throw `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.7#3 server/services/signal-orchestrator.ts:3790
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - enumerated: none to function boundary
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of console (reader: arm changed, first sink)
  - enumerated: none to function boundary
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.8#1 server/services/market-context-engine.ts:1381
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `const dbsSlope = propagatedDbs?.slope ?? 0;`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of dbsSlope (reader: arm changed, first sink)
  - server/services/market-context-engine.ts:1409 `const regimeResult = calculatePairRegime( ohlcData, directionalBias.score, dbsSlope, macroModifierValue, regim` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.8#2 server/services/signal-orchestrator.ts:2569
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const propagatedDbs = (poolPair as any)?.dbsScore !== undefined ? { score: (poolPair as any).dbsScore as numbe`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2313 `await storage.getSystemContext(this.mode)` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2325 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2334 `await storage.getScreenerFilters({ mode: this.mode, assetClass: DEFAULT_ASSET_CLASS, filterPath: 'active_quant` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2352 `await import('../config/canonical-regime-strategy-map.js')` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of propagatedDbs (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2585 `const context = mce.computeContext(symbol, ohlcForContext, currentPrice, volume24h, undefined, propagatedDbs, ` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2707 `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2708 `sizingContext.pairDbsScore = propagatedDbs?.score ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.8#3 server/services/signal-orchestrator.ts:2872
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const orchestratorDbs = (poolEntry as any)?.dbsScore !== undefined ? { score: (poolEntry as any).dbsScore as n`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of orchestratorDbs (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2889 `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3112 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3113 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3114 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3129 `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2910 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2944 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.9#1 server/services/market-context-engine.ts:1332
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `if (this.macroCachedContext === null) { throw new Error( `[B67.1] macro context not initialized for ${symbol}.`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/market-context-engine.ts:1368 `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` → none to function boundary · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/vts-runner.ts:1680 value used · none to function boundary · LANDS: ___
  - server/services/vts-runner.ts:5875 value used · try server/services/vts-runner.ts:5813, catch server/services/vts-runner.ts:6394 · LANDS: ___
  - server/services/signal-orchestrator.ts:2585 value used · try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___
  - server/services/signal-orchestrator.ts:2889 value used · try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___
  - server/asset_classes/xstock_spot/eval-cycle.ts:416 value used · try server/asset_classes/xstock_spot/eval-cycle.ts:415, catch server/asset_classes/xstock_spot/eval-cycle.ts:417 · LANDS: ___
  - server/tests/unit/b79-0n-mce-required-assetclass.test.ts:59 returned to its caller [test] · none to function boundary · LANDS: ___
**R4a forward reads** of this.macroCachedContext (reader: arm changed, first sink)
  - server/services/market-context-engine.ts:1338 `const macroContext = this.macroCachedContext;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1602 return `return context;` · ARM: ___ · R6: ___
  - server/services/market-context-engine.ts:1603 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.10#1 server/services/signal-orchestrator.ts:2391
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const settings = { smaLength: 20, riskPerTradePercent: 2.0, dailyLossLimitPercent: 10.0, whitelistedSymbols: [`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - enumerated: none to function boundary
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:2399 `await storage.getGuardrailsV2({ mode: this.mode })` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2405 `await getMoneyHeld(this.mode)` → try server/services/signal-orchestrator.ts:2404, catch server/services/signal-orchestrator.ts:2406 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2407 `throw e;` → try server/services/signal-orchestrator.ts:2312, catch server/services/signal-orchestrator.ts:2777 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2445 `await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamilies, STRATEGY_FA` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2484 `await this.onSignalCallback(signal)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2518 `await this.onSignalCallback(hybridSignal as any)` → try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2556 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2724 `await this.buildObservedSizedSignal( rawSignal, consuming.strategy as StrategyType, sizingContext, evaluation,` → try server/services/signal-orchestrator.ts:2546, catch server/services/signal-orchestrator.ts:2746 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:490 .catch · none to function boundary · LANDS: ___
  - server/services/signal-orchestrator.ts:495 await · none to function boundary · LANDS: ___
**R4a forward reads** of settings (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2446 `const signals = await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamil` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2407 throw `throw e;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2410 return `return;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2469 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2557 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2609 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2611 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2624 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2626 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2651 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2670 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · ARM: ___ · R6: ___

## C2.10#2 server/services/signal-orchestrator.ts:2889
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |`
**R1 upstream throw** (awaits/throws producing the site's inputs; reader: where each throw lands, its first sink)
  - server/services/signal-orchestrator.ts:2808 `await ohlcCache.getOHLCData(symbol, 60)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R2 unguarded stretch** (every await/throw after the site; reader: same)
  - server/services/signal-orchestrator.ts:3147 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_pullback', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3166 `await this.buildSizedSignalForStrategy(rawSignal, 'abcd_long', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3185 `await this.buildSizedSignalForStrategy(rawSignal, 'sma_trend_ride', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3205 `await this.buildSizedSignalForStrategy(rawSignal, 'breakout', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3225 `await this.buildSizedSignalForStrategy(rawSignal, 'mean_reversion', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3251 `await this.buildSizedSignalForStrategy(rawSignal, 'range_trading', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3271 `await this.buildSizedSignalForStrategy(rawSignal, 'vwap_bounce', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3299 `await this.buildSizedSignalForStrategy(rawSignal, 'dhma', sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3333 `await cascadingScan( this.kraken, [symbol], { preloadedGlobalData } )` → try server/services/signal-orchestrator.ts:3324, catch server/services/signal-orchestrator.ts:3351 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3424 `await this.buildSizedSignalForStrategy(rawSignal, 'morning_star' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3449 `await this.buildObservedSizedSignal(rawSignal, 'inside_bar_reversal' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3468 `await this.buildSizedSignalForStrategy(rawSignal, 'support_bounce' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3487 `await this.buildSizedSignalForStrategy(rawSignal, 'pivot_shift' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3512 `await this.buildObservedSizedSignal(rawSignal, 'reverse_impulse' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3533 `await this.buildSizedSignalForStrategy(rawSignal, 'defensive_hedge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3552 `await this.buildSizedSignalForStrategy(rawSignal, 'adaptive_flow' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3571 `await this.buildSizedSignalForStrategy(rawSignal, 'volatility_edge' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3598 `await this.buildObservedSizedSignal(rawSignal, 'strong_bull_trend' as any, sizingContext, evaluation)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3629 `await this.buildSizedSignalForStrategy(rawSignal, 'orb' as any, sizingContext)` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3709 `await this.buildObservedSizedSignal(rawHybridSignal as any, hybrid.strategy as StrategyType, sizingContext, ev` → try server/services/signal-orchestrator.ts:2806, catch server/services/signal-orchestrator.ts:3781 · LANDS: ___ · SINK: ___ · R6: ___
**R3 caller handling** (reader: where the function's rejection lands, per caller)
  - server/services/signal-orchestrator.ts:2445 await · try server/services/signal-orchestrator.ts:2432, catch server/services/signal-orchestrator.ts:2525 · LANDS: ___
**R4a forward reads** of mceContext, mce (reader: arm changed, first sink)
  - server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2898 `const regimeStrategies = new Set(mceContext.regime.allowedStrategies);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2943 `console.log(`[Phase13][MCE] SKIP ${symbol}: No enabled strategies for regime ${mceContext.regime.regime}`);` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2955 `console.log(`[Phase13][MCE] ${symbol}: activeStrategies=[${[...activeStrategies].join(',')}] for regime=${mceC` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3105 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3106 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3107 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3108 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3109 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3110 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3111 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3123 `sizingContext.atr = mceContext.indicators.atr;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3128 `sizingContext.regime = mceContext.regime?.regime ?? undefined;` · ARM: ___ · SINK: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3357 `const atr = mceContext.indicators.atr;` · ARM: ___ · SINK: ___ · R6: ___
**R4b this-field uses outside the function's own body** (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
  - enumerated: none to function boundary
**R5 exits after the site** (textual position after the site, not reachability; one arm per exit) · **R6** on every arm and every sink above: SINK OBSERVABLE row / counter / log / nothing
  - server/services/signal-orchestrator.ts:2910 continue `continue;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:2944 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3793 return `return signals;` · ARM: ___ · R6: ___
  - server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · ARM: ___ · R6: ___

