# Path cards · C01 · 26 anchors · exits 203 · R4a reads 133 · R4b uses 10

## C1.1#1 server/services/fx5-scanner.ts:658
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const filters = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'active_quant'`
R4a list: of filters, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:661 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:659 `if (!filters) { console.warn(`[FX5Scanner][${mode}] No filters found for active_quant, skipping scan`); return` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:669 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:670 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:671 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:672 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:673 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:674 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:675 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/fx5-scanner.ts:676 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/fx5-scanner.ts:677 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/fx5-scanner.ts:678 `console.log(`[REB2.9C][FX5][CycleStart] Cycle ${reb29cCycle}/${mode}:`, { minVolume: filters.minVolume, minLiq` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/fx5-scanner.ts:685 `const earlyContextPromise = storage.getSystemContext(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/fx5-scanner.ts:707 `const vtsQuantRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: 'vts_quant` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/fx5-scanner.ts:709 `Object.assign(filters, vtsQuantRow);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/fx5-scanner.ts:716 `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/fx5-scanner.ts:751 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A19 server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A20 server/services/fx5-scanner.ts:823 `const batchResult: BatchResult = await collectAdaptiveBatch( this.krakenService, filters, mode, { passiveLearn` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A21 server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A22 server/services/fx5-scanner.ts:965 `if (filters.lqMin == null || filters.vnMax == null) { console.error(`[B54][CRITICAL] Missing lqMin or vnMax in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A23 server/services/fx5-scanner.ts:965 `if (filters.lqMin == null || filters.vnMax == null) { console.error(`[B54][CRITICAL] Missing lqMin or vnMax in` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A24 server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A25 server/services/fx5-scanner.ts:966 `console.error(`[B54][CRITICAL] Missing lqMin or vnMax in active_quant DB row — cannot run scan. lqMin=${filter` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.1#2 server/services/fx5-scanner.ts:1806
absent input: active_quant filter row · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `try { // Batch 19G: Load quant filters (primary) — backward compatible default path // B79.0n.STORAGE (2026-05`
R4a list: of filters, storage, console, reb29cCycle, earlyContextPromise, earlyContextTimeout, earlyContext, contextFailed, Promise, err, isPassiveLearningMode, vtsQuantRow, Object, patternFilterPath, patternDbRow, activePatternGlobalFilters, quantFilterPath, quantDbRow, dbVtsImfThresholds, patternConfigValid
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of this.lastScanDiagnostics = (root this.lastScanDiagnostics) @ server/services/fx5-scanner.ts:1513, this.scanDiagnosticsHistory .push() (root this.scanDiagnosticsHistor
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:661 return `return null;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E14 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4b this-field uses:
  - B1 lastScanDiagnostics binding write server/services/fx5-scanner.ts:301 `private lastScanDiagnostics: ScanDiagnostics | null = null;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B2 lastScanDiagnostics read server/services/fx5-scanner.ts:328 `return this.lastScanDiagnostics;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B3 scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:302 `private scanDiagnosticsHistory: ScanDiagnostics[] = [];` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B4 scanDiagnosticsHistory binding write server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B5 scanDiagnosticsHistory read server/services/fx5-scanner.ts:357 `this.scanDiagnosticsHistory = this.scanDiagnosticsHistory.filter( d => new Date(d.timestamp).getTime() > cutof` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B6 scanDiagnosticsHistory read server/services/fx5-scanner.ts:361 `const history = this.scanDiagnosticsHistory;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B7 paperCycleCount binding write server/services/fx5-scanner.ts:289 `private paperCycleCount: number = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B8 paperCycleCount read server/services/fx5-scanner.ts:1826 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B9 liveCycleCount binding write server/services/fx5-scanner.ts:290 `private liveCycleCount: number = 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - B10 liveCycleCount read server/services/fx5-scanner.ts:1827 `return { isRunning: this.isRunning, isScanning: this.isScanning, paperCycles: this.paperCycleCount, liveCycles` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.2#1 server/services/fx5-scanner.ts:690
absent input: system context · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `let contextFailed = false;`
R4a list: of contextFailed
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:695 `contextFailed = true;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:700 `const isPassiveLearningMode = contextFailed ? false : !(earlyContext?.isEngineActive ?? true);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:701 `console.log(`[FX5Scanner][11.4H.4][${mode}] Passive learning mode: ${isPassiveLearningMode} (contextFailed=${c` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.3#1 server/services/fx5-scanner.ts:716
absent input: pattern filter row / fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const patternDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: patternFi`
R4a list: of patternDbRow, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:787 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E13 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:721 `if (!patternDbRow) { console.error(`[B54][CRITICAL] Pattern filter DB row missing for '${patternFilterPath}'. ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:724 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:725 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:726 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:731 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:732 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:733 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:737 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/fx5-scanner.ts:738 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/fx5-scanner.ts:739 `const activePatternGlobalFilters = patternDbRow ? { MIN_VOLUME_USD: parseFloat(patternDbRow.minVolume ?? 'NaN'` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/fx5-scanner.ts:750 `const quantDbRow = isPassiveLearningMode ? await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot',` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/fx5-scanner.ts:764 `if (!patternDbRow) { console.error('[BATCH34][CONFIG_MISSING] No DB row found for pattern filter path. Pattern` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/fx5-scanner.ts:769 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/fx5-scanner.ts:770 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/fx5-scanner.ts:771 `const patternImfThresholds = patternConfigValid ? { LQ_MIN: parseFloat(patternDbRow!.lqMin!), VN_MAX: parseFlo` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/fx5-scanner.ts:782 `const familyRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: familyPath }` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/fx5-scanner.ts:803 `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A18 server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.4#1 server/services/fx5-scanner.ts:803
absent input: strong-trend filter row / fields · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const strongTrendDbRow = await storage.getScreenerFilters({ mode, assetClass: 'crypto_spot', filterPath: stron`
R4a list: of strongTrendDbRow, storage
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:892 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:967 return `return null;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:1292 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1317 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E11 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E12 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:804 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:805 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:806 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:807 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:808 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/fx5-scanner.ts:809 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/fx5-scanner.ts:810 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/fx5-scanner.ts:811 `const strongTrendFilters = strongTrendDbRow ? { minVolume: parseFloat(strongTrendDbRow.minVolume || '250000'),` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/fx5-scanner.ts:856 `const activeTradesPromise = storage.getActiveTrades(mode);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.5#1 server/services/fx5-scanner.ts:1077
absent input: survivor DBS / ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:979
site: `let dbsScore = survivorAny.dbsScore ?? 0;`
R4a list: of dbsScore
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1112 return `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1137 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1087 `dbsScore = dbsResult.score;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1094 `dbsSlope = dbsScore - priorDbs.score;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1104 `console.log(`[9.1][FX5] ${s.symbol} LQ=${LQ.toFixed(1)} DI=${DI.toFixed(1)} VN=${VolNoise.toFixed(2)} σ=${Sigm` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1122 `return { ...s, symbol: normalizedSymbol, // Directive 11.4H: Use normalized symbol volumeClass, volumeUSD, LQ,` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.5#2 server/services/fx5-scanner.ts:1326
absent input: survivor DBS / ATR · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const pairDbs = (s as any).dbsScore ?? 0;`
R4a list: of pairDbs
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1329 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1331 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E7 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E8 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1327 `const isStrongBullDbs = pairDbs >= B63_STRONG_DBS_THRESHOLD;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1638 `const pairDbs = (s as any).dbsScore ?? 0;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1639 `const isStrongBullDbs = pairDbs >= B63_STRONG_DBS_THRESHOLD;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.6#1 server/services/fx5-scanner.ts:1335
absent input: LQ / VolNoise / DI · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function scanMode @ server/services/fx5-scanner.ts:654
site: `const lq = s.LQ ?? 0;`
R4a list: of lq
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1342 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/fx5-scanner.ts:1343 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/fx5-scanner.ts:1344 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/fx5-scanner.ts:1805 return `return scanResult;` · CLASS: ___ · R6: ___
  - E5 server/services/fx5-scanner.ts:1808 return `return null;` · CLASS: ___ · R6: ___
  - E6 server/services/fx5-scanner.ts:1810 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/fx5-scanner.ts:1342 `if (lq < thresholds.LQ_MIN) { failedLQ++; if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunM` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/fx5-scanner.ts:1342 `if (isEngineActive) capturePreFilterReject({ mode: tradingModeToRunMode(mode), symbol: s.symbol, exchange: 'kr` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/fx5-scanner.ts:1537 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/fx5-scanner.ts:1542 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/fx5-scanner.ts:1546 `(scanDiag as any).metricDistribution = { combined: { lq: computeDistStats(lqValues), di: computeDistStats(diVa` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.8#1 server/services/active-filter-pool.ts:346
absent input: DBS / DI on survivor · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function addSurvivors @ server/services/active-filter-pool.ts:273
site: `const newEntry: ActiveFilteredPair = { symbol: survivor.symbol, price: survivor.currentPrice, volume24h: survi`
R4a list: of newEntry
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/active-filter-pool.ts:405 return `return { added, updated, skipped, refusedQuote };` · CLASS: ___ · R6: ___
  - E2 server/services/active-filter-pool.ts:406 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/active-filter-pool.ts:362 `pool.set(survivor.symbol, newEntry);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/active-filter-pool.ts:372 `const newEntry: ActiveFilteredPair = { symbol: survivor.symbol, price: survivor.currentPrice, volume24h: survi` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/active-filter-pool.ts:397 `pool.set(survivor.symbol, newEntry);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C1.9#1 server/services/fx5-scanner.ts:1414
absent input: price / volume / range · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function (anonymous) @ server/services/fx5-scanner.ts:1412
site: `const patternStats = activeFilterPool.addPatternPoolSurvivors(mode, patternPoolSurvivors.map(s => ({ symbol: s`
R4a list: of patternStats, activeFilterPool, patternPoolSurvivors
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/fx5-scanner.ts:1426 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.1#1 server/services/signal-orchestrator.ts:2335
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const vnMaxVeto = parseFloat(activeQuantFilters?.vnMax ?? '0.93');`
R4a list: of vnMaxVeto
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2344 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2387 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2336 `console.log(`[19G_VN_HF][ORCHESTRATOR] VN veto threshold loaded from DB: ${vnMaxVeto}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2447 `const signals = await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamil` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.1#2 server/services/signal-orchestrator.ts:2858
absent input: VN veto threshold · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `if (VolNoise > vnMaxVeto) { console.log(`[Phase13][MCE] SKIP ${symbol}: Extreme Noise veto (volNoise=${VolNois`
R4a list: of console, VolNoise, vnMaxVeto
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2860 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2910 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2944 return `return signals;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2921 `console.log(`[22][ORCHESTRATOR] ${symbol}: families=${Array.from(pairFamilies).join(',')} strategies=${familyF` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:2943 `console.log(`[Phase13][MCE] SKIP ${symbol}: No enabled strategies for regime ${mceContext.regime.regime}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:2955 `console.log(`[Phase13][MCE] ${symbol}: activeStrategies=[${[...activeStrategies].join(',')}] for regime=${mceC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:3348 `console.log(`[10.7][CASCADE] ${symbol}: Found ${cascadePatterns.length} pattern(s) (1H: ${globalPatterns.lengt` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:3352 `console.log(`[10.7][CASCADE] ${symbol}: Cascade scan failed, using 1H patterns only`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:3635 `console.log(`[12.3.2][EVAL] ${symbol}: ${signals.length} signals from ${activeStrategies.size} strategies (pat` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:3728 `console.log(`[37.A][SIGNAL] ${symbol}: Generated ${signals.length} sized signal(s) - ${signals.map(s => s.stra` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:3775 `console.log(`[HF9][NetEV] ${symbol}: Filtered ${signals.length} → ${evFilteredSignals.length} signals by NetEV` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:3790 `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.2#1 server/services/signal-orchestrator.ts:2407
absent input: money held · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `if (!(e instanceof MoneyHeldUnavailable)) throw e;`
R4a list: of e, MoneyHeldUnavailable
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2409 `console.error(`[B6][SIZING_ERROR] money held unavailable: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.3#1 server/services/signal-orchestrator.ts:2343
absent input: FX5 survivors · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `console.warn(`[8.8.7][Orchestrator] Skipping signal generation – no FX5 survivors (mode=${this.mode})`);`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2344 return `return;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2387 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E12 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E13 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2349 `console.log(`[14.5][ORCHESTRATOR] Pattern pool: ${patternSymbols.length} pairs for pattern/hybrid strategy eva` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2357 `console.log(`[22][ORCHESTRATOR] ${family} pool: ${familyPools[family].length} pairs`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2376 `console.info(`[8.8.7][Orchestrator] Using FX5 Active Filter Pool – ${eligibleSymbols.length} eligible symbols.` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:2377 `console.log(`[37.A][SIGNAL] Evaluating ${eligibleSymbols.length} eligible symbols`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:2386 `console.error(`[37.A][SIGNAL] No user associated with ${this.mode} mode engine`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:2409 `console.error(`[B6][SIZING_ERROR] money held unavailable: ${e.reason}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:2424 `console.log(`[B6][CONTEXT] portfolioValue=$${portfolioValue.toFixed(2)}, guardrails=${guardrails ? 'loaded' : ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:2437 `console.log("[8.8.3-B][SELECTION]", JSON.stringify({ symbol, regime: null, selectedStrategies: "ALL_STRATEGIES` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:2460 `console.warn("[8.8.3-B][ROUTING] Dropped malformed StrategySignal", JSON.stringify({ reason: validation.reason` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:2472 `console.log("[B6][ROUTING] Sized StrategySignal accepted", JSON.stringify({ symbol: signal.symbol, strategy: s` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:2520 `console.log(`[19F][HYBRID] Confluence detected: ${signal.symbol} quant=${signal.strategy} + pattern=${patternS` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:2526 `console.error(`[37.A][SIGNAL] Error evaluating ${symbol}:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/signal-orchestrator.ts:2755 `console.error(`[14.5][ORCHESTRATOR][B-ATR-BAD-PRINT][PATTERN_EVAL_ERROR] Pattern pool eval failed for ${symbol` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/signal-orchestrator.ts:2761 `console.log(`[14.5][ORCHESTRATOR] Pattern pool complete: ${patternSignalsGenerated} signal(s) generated from $` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/signal-orchestrator.ts:2774 `console.log(`[37.A][SIGNAL] Ready-to-Buy list length: ${signalsGenerated}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A16 server/services/signal-orchestrator.ts:2775 `console.log(`[37.A][SIGNAL] Evaluation complete: ${symbolsEvaluated} symbols, ${signalsGenerated} signals, ${d` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A17 server/services/signal-orchestrator.ts:2779 `console.error(`[37.A][SIGNAL] Market evaluation error:`, error);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.5#1 server/services/signal-orchestrator.ts:2818
absent input: cached price · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const rawPrice = cachedPrice?.price || 0;`
R4a list: of rawPrice
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2823 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2860 return `return signals;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2910 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2944 return `return signals;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2821 `if (!rawPrice || rawPrice === 0) { console.log(`[37.A][SIGNAL] Invalid price for ${symbol} (not in priceCache)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2821 `if (!rawPrice || rawPrice === 0) { console.log(`[37.A][SIGNAL] Invalid price for ${symbol} (not in priceCache)` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2839 `const smoothedPrice = getSmoothedPrice(symbol, rawPrice, ER, VolNoise, cachedPrice?.lastUpdatedAt ?? undefined` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.6#1 server/services/signal-orchestrator.ts:2564
absent input: 24h volume · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const volume24h = poolPair?.volume24h ?? 0;`
R4a list: of volume24h
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2585 `const context = mce.computeContext(symbol, ohlcForContext, currentPrice, volume24h, undefined, propagatedDbs, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.6#2 server/services/signal-orchestrator.ts:2819
absent input: 24h volume · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const currentVolume = cachedPrice?.volume24h || 0;`
R4a list: of currentVolume
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2823 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2860 return `return signals;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2910 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2944 return `return signals;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2889 `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.7#1 server/services/market-context-engine.ts:1271
absent input: pool DBS · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `return cached.context;`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1271 return `return cached.context;` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1300 throw `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E7 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E8 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E9 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.7#2 server/services/market-context-engine.ts:1300
absent input: pool DBS · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati`
R4a list: of (the site assigns and branches on no name)
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1300 throw `throw new Error(`[B63][MCE] DBS not propagated for ${symbol} (asset_class=crypto_spot) — hard-contract violati` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E7 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E8 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.7#3 server/services/signal-orchestrator.ts:3790
absent input: pool DBS · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `console.error(`[37.A][SIGNAL] Error evaluating strategies for ${symbol}:`, error);`
R4a list: of console
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___

## C2.8#1 server/services/market-context-engine.ts:1381
absent input: DBS category / slope · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `const dbsSlope = propagatedDbs?.slope ?? 0;`
R4a list: of dbsSlope
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/market-context-engine.ts:1409 `const regimeResult = calculatePairRegime( ohlcData, directionalBias.score, dbsSlope, macroModifierValue, regim` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.8#2 server/services/signal-orchestrator.ts:2569
absent input: DBS category / slope · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const propagatedDbs = (poolPair as any)?.dbsScore !== undefined ? { score: (poolPair as any).dbsScore as numbe`
R4a list: of propagatedDbs
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2585 `const context = mce.computeContext(symbol, ohlcForContext, currentPrice, volume24h, undefined, propagatedDbs, ` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2707 `sizingContext.pairDbsCategory = propagatedDbs?.category ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2708 `sizingContext.pairDbsScore = propagatedDbs?.score ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.8#3 server/services/signal-orchestrator.ts:2872
absent input: DBS category / slope · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const orchestratorDbs = (poolEntry as any)?.dbsScore !== undefined ? { score: (poolEntry as any).dbsScore as n`
R4a list: of orchestratorDbs
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2910 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2944 return `return signals;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2889 `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:3112 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:3113 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:3114 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:3129 `sizingContext.pairDbsCategory = orchestratorDbs?.category ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:3130 `sizingContext.pairDbsScore = orchestratorDbs?.score ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.9#1 server/services/market-context-engine.ts:1332
absent input: macro / regime config · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function computeContext @ server/services/market-context-engine.ts:1243
site: `if (this.macroCachedContext === null) { throw new Error( `[B67.1] macro context not initialized for ${symbol}.`
R4a list: of this.macroCachedContext
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/market-context-engine.ts:1333 throw `throw new Error( `[B67.1] macro context not initialized for ${symbol}. ` + `MCE.start() must complete refreshM` · CLASS: ___ · R6: ___
  - E2 server/services/market-context-engine.ts:1368 throw `throw new Error( `[B67.3.5] regime config not initialized for ${symbol}. ` + `MCE.start() must complete refres` · CLASS: ___ · R6: ___
  - E3 server/services/market-context-engine.ts:1389 throw `throw new Error( `[B.4] regime lookbacks not initialized for ${symbol}. ` + `MCE.start() must complete refresh` · CLASS: ___ · R6: ___
  - E4 server/services/market-context-engine.ts:1396 throw `throw new Error( `[B.4] no regime lookbacks resolved for asset_class='${assetClass}' (${symbol}). ` + `Mark it` · CLASS: ___ · R6: ___
  - E5 server/services/market-context-engine.ts:1421 throw `throw new Error( `[B67.2] phase boundaries not initialized for ${symbol}. ` + `MCE.start() must complete refre` · CLASS: ___ · R6: ___
  - E6 server/services/market-context-engine.ts:1602 return `return context;` · CLASS: ___ · R6: ___
  - E7 server/services/market-context-engine.ts:1603 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/market-context-engine.ts:1338 `const macroContext = this.macroCachedContext;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.10#1 server/services/signal-orchestrator.ts:2391
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateMarket @ server/services/signal-orchestrator.ts:2299
site: `const settings = { smaLength: 20, riskPerTradePercent: 2.0, dailyLossLimitPercent: 10.0, whitelistedSymbols: [`
R4a list: of settings
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2407 throw `throw e;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2410 return `return;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:2469 continue `continue;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:2557 continue `continue;` · CLASS: ___ · R6: ___
  - E5 server/services/signal-orchestrator.ts:2609 continue `continue;` · CLASS: ___ · R6: ___
  - E6 server/services/signal-orchestrator.ts:2611 continue `continue;` · CLASS: ___ · R6: ___
  - E7 server/services/signal-orchestrator.ts:2624 continue `continue;` · CLASS: ___ · R6: ___
  - E8 server/services/signal-orchestrator.ts:2626 continue `continue;` · CLASS: ___ · R6: ___
  - E9 server/services/signal-orchestrator.ts:2651 continue `continue;` · CLASS: ___ · R6: ___
  - E10 server/services/signal-orchestrator.ts:2670 continue `continue;` · CLASS: ___ · R6: ___
  - E11 server/services/signal-orchestrator.ts:2783 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2446 `const signals = await this.evaluateSymbol( symbol, settings, filters, sizingContext, fx5Survivors, symbolFamil` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___

## C2.10#2 server/services/signal-orchestrator.ts:2889
absent input: SMA length · asset class crypto
PIN 8c8b46bf6ca88ab29d0cc719d508b5a646192ded · function evaluateSymbol @ server/services/signal-orchestrator.ts:2785
site: `const mceContext = mce.computeContext(symbol, ohlcForRegime, currentPrice, currentVolume, settings.smaLength |`
R4a list: of mceContext, mce
R4b list: (a use inside a nested function or callback within the function is listed here, not in R4a; whether a site has one is not counted) of (the site writes no this-field)
PATH: ___
exits:
  - E1 server/services/signal-orchestrator.ts:2910 continue `continue;` · CLASS: ___ · R6: ___
  - E2 server/services/signal-orchestrator.ts:2944 return `return signals;` · CLASS: ___ · R6: ___
  - E3 server/services/signal-orchestrator.ts:3793 return `return signals;` · CLASS: ___ · R6: ___
  - E4 server/services/signal-orchestrator.ts:3794 fallthrough to function end `` · CLASS: ___ · R6: ___
R4a reads:
  - A1 server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A2 server/services/signal-orchestrator.ts:2891 `console.log(`[Phase13][MCE] ${symbol}: regime=${mceContext.regime.regime}, weight=${mceContext.regime.regimeWe` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A3 server/services/signal-orchestrator.ts:2898 `const regimeStrategies = new Set(mceContext.regime.allowedStrategies);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A4 server/services/signal-orchestrator.ts:2943 `console.log(`[Phase13][MCE] SKIP ${symbol}: No enabled strategies for regime ${mceContext.regime.regime}`);` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A5 server/services/signal-orchestrator.ts:2955 `console.log(`[Phase13][MCE] ${symbol}: activeStrategies=[${[...activeStrategies].join(',')}] for regime=${mceC` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A6 server/services/signal-orchestrator.ts:3105 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A7 server/services/signal-orchestrator.ts:3106 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A8 server/services/signal-orchestrator.ts:3107 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A9 server/services/signal-orchestrator.ts:3108 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A10 server/services/signal-orchestrator.ts:3109 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A11 server/services/signal-orchestrator.ts:3110 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A12 server/services/signal-orchestrator.ts:3111 `const indicators = { vwap: mceContext.indicators.vwap, sma: mceContext.indicators.sma, currentPrice: mceContex` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A13 server/services/signal-orchestrator.ts:3123 `sizingContext.atr = mceContext.indicators.atr;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A14 server/services/signal-orchestrator.ts:3128 `sizingContext.regime = mceContext.regime?.regime ?? undefined;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
  - A15 server/services/signal-orchestrator.ts:3357 `const atr = mceContext.indicators.atr;` · ARRIVES: ___ · ARM: ___ · SINK: ___ · R6: ___
