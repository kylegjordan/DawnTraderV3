# Anchor-level SHAPE input · 65 anchors · 905 reads

**The fresh reader stood at the pin `8c8b46bf6`** (a checkout of that commit, read only); every path:line in this file refers to it, never to the branch head. Built by `shape_input.py`: anchors whose absent input names several members, or whose card ARM names a further shape. Reads grouped by identical card ARRIVES + fill ARM.

## H001 · C01 C1.3#1 server/services/fx5-scanner.ts:716
absent input: pattern filter row / fields
PATH: F1 [pattern row missing]: server/services/fx5-scanner.ts:716 null → server/services/fx5-scanner.ts:721 true, logs at server/services/fx5-scanner.ts:722 → server/services/fx5-scanner.ts:724 filters undefined → server/services/fx5-scanner.ts:764 true, patternConfigValid=false → server/services/fx5-scanner.ts:768 thresholds null → collectAdaptiveBatch skips its pattern pass (server/services/market-scanner.ts:974) → server/services/fx5-scanner.ts:1245 activePatternThresholds null → server/services/fx5-scanner.ts:1253 patternPoolSurvivors=[] → server/services/fx5-scanner.ts:1288 recount skipped → scan completes → E11 | F2 [row present, field null]: server/services/fx5-scanner.ts:716 row returned → server/services/fx5-scanner.ts:721 false → server/services/fx5-scanner.ts:724 true → server/services/fx5-scanner.ts:725 minVolume NaN, server/services/fx5-scanner.ts:726 spread NaN, server/services/fx5-scanner.ts:731 history NaN, server/services/fx5-scanner.ts:732 minPrice NaN, server/services/fx5-scanner.ts:733 maxPrice NaN, server/services/fx5-scanner.ts:737 excludeStablecoins undefined, server/services/fx5-scanner.ts:738 and server/services/fx5-scanner.ts:739 NaN → server/services/fx5-scanner.ts:764 false → server/services/fx5-scanner.ts:769 LQ_MIN NaN, server/services/fx5-scanner.ts:770 VN_MAX NaN, server/services/fx5-scanner.ts:771 DI_MIN NaN → pattern pass runs (server/services/market-scanner.ts:974) → server/services/fx5-scanner.ts:1245 thresholds non-null → server/services/fx5-scanner.ts:1270 and server/services/fx5-scanner.ts:1271 comparisons false, patternPoolSurvivors empty → server/services/fx5-scanner.ts:1288 recount runs → scan completes → E11 | F3 [a family filter row is missing]: → E1 | F4 [a survivor lacks volume or range]: → E2 | F5 [active_quant lqMin or vnMax null]: → E3 | F6 [family thresholds null]: → E5 | F7 [strong_trend family and pair not strong-DBS]: → E6 | F8 [other family and pair strong-DBS]: → E7 | F9 [LQ under minimum]: → E8 | F10 [VolNoise over maximum]: → E9 | F11 [DI outside range]: → E10 | F12 [a later call in the try throws]: → E12 | F13 [row present, field null, and a pattern survivor has no classified entry]: server/services/fx5-scanner.ts:1288 true → E4
- G1 (1 reads: A1 server/services/fx5-scanner.ts:721)
  card ARRIVES: raw absence: server/services/fx5-scanner.ts:716
  fill ARM: R: row absent: logs CRITICAL; the pattern path is disabled this cycle
- G2 (1 reads: A2 server/services/fx5-scanner.ts:724)
  card ARRIVES: raw absence: server/services/fx5-scanner.ts:716
  fill ARM: P: row absent gives activePatternGlobalFilters=undefined
- G3 (1 reads: A3 server/services/fx5-scanner.ts:725)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:725
  fill ARM: S: not evaluated when the row is absent (ternary at server/services/fx5-scanner.ts:724); a null minVolume parses to NaN and the volume floor rejects nothing
- G4 (1 reads: A4 server/services/fx5-scanner.ts:726)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:726
  fill ARM: S: not evaluated when row absent; null maxBidAskSpread is NaN and the spread ceiling rejects nothing
- G5 (1 reads: A5 server/services/fx5-scanner.ts:731)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:731
  fill ARM: S: not evaluated when row absent; null minHistoryDays is NaN, NaN > 0 is false and the history filter is skipped
- G6 (1 reads: A6 server/services/fx5-scanner.ts:732)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:732
  fill ARM: S: not evaluated when row absent; null minPrice is NaN (not nullish, so the quant fallback is not used) and the price floor rejects nothing
- G7 (1 reads: A7 server/services/fx5-scanner.ts:733)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:733
  fill ARM: S: not evaluated when row absent; null maxPrice is NaN and the 100000 default is not applied, so the price ceiling rejects nothing
- G8 (1 reads: A8 server/services/fx5-scanner.ts:737)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:737
  fill ARM: S: not evaluated when row absent; null excludeStablecoins becomes undefined and the quant setting is used
- G9 (1 reads: A9 server/services/fx5-scanner.ts:738)
  card ARRIVES: unaffected: MIN_LIQUIDITY has no reader in collectAdaptiveBatch beyond its type at server/services/market-scanner.ts:511
  fill ARM: none: MIN_LIQUIDITY is declared but never read by the pattern pass (server/services/market-scanner.ts:511)
- G10 (1 reads: A10 server/services/fx5-scanner.ts:739)
  card ARRIVES: unaffected: MIN_MARKET_CAP has no reader in collectAdaptiveBatch beyond its type at server/services/market-scanner.ts:512
  fill ARM: none: MIN_MARKET_CAP is declared but never read by the pattern pass (server/services/market-scanner.ts:512)
- G11 (1 reads: A11 server/services/fx5-scanner.ts:750)
  card ARRIVES: unaffected: in passive mode reads the vts_quant row, otherwise reuses filters; neither depends on the pattern row
  fill ARM: none: reads the vts_quant row or reuses filters, independent of the pattern row
- G12 (1 reads: A12 server/services/fx5-scanner.ts:764)
  card ARRIVES: raw absence: server/services/fx5-scanner.ts:716
  fill ARM: R: row absent: patternConfigValid=false, pattern IMF skipped
- G13 (1 reads: A13 server/services/fx5-scanner.ts:769)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:769
  fill ARM: S: not evaluated when row absent (null); a null lqMin is NaN and every pattern pair fails the LQ comparison
- G14 (1 reads: A14 server/services/fx5-scanner.ts:770)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:770
  fill ARM: S: not evaluated when row absent; a null vnMax is NaN and every pattern pair fails the VN comparison
- G15 (1 reads: A15 server/services/fx5-scanner.ts:771)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:771
  fill ARM: S: not evaluated when row absent; a null diMin is NaN and every pattern pair fails the DI comparison
- G16 (1 reads: A16 server/services/fx5-scanner.ts:782)
  card ARRIVES: unaffected: reads the family filter row from storage, independent of the pattern row
  fill ARM: none: a storage read of another row (vts_quant, family, strong_trend or active trades), unaffected by the pattern row
- G17 (1 reads: A17 server/services/fx5-scanner.ts:803)
  card ARRIVES: unaffected: reads the strong-trend filter row from storage, independent of the pattern row
  fill ARM: none: a storage read of another row (vts_quant, family, strong_trend or active trades), unaffected by the pattern row
- G18 (1 reads: A18 server/services/fx5-scanner.ts:856)
  card ARRIVES: unaffected: reads active trades from storage, independent of the pattern row
  fill ARM: none: a storage read of another row (vts_quant, family, strong_trend or active trades), unaffected by the pattern row
ANCHOR VERDICT: ___

## H002 · C01 C1.4#1 server/services/fx5-scanner.ts:803
absent input: strong-trend filter row / fields
PATH: F1 [strong-trend row missing]: server/services/fx5-scanner.ts:803 null → server/services/fx5-scanner.ts:804 strongTrendFilters undefined → server/services/fx5-scanner.ts:813 false, warns at server/services/fx5-scanner.ts:816 → collectAdaptiveBatch skips the DBS prefetch (server/services/market-scanner.ts:716) and uses standard globals (server/services/market-scanner.ts:855) → DBS recomputed locally at server/services/fx5-scanner.ts:1082 → scan completes → E10 | F2 [row present, field null]: server/services/fx5-scanner.ts:803 row returned → server/services/fx5-scanner.ts:804 true → server/services/fx5-scanner.ts:805 minVolume 250000, server/services/fx5-scanner.ts:806 minPrice 0.01, server/services/fx5-scanner.ts:807 maxPrice 99999999.99, server/services/fx5-scanner.ts:808 spread 1.50, server/services/fx5-scanner.ts:809 history 21, server/services/fx5-scanner.ts:810 liquidity 250000, server/services/fx5-scanner.ts:811 market cap 50000000 → server/services/fx5-scanner.ts:813 true, logs at server/services/fx5-scanner.ts:814 → DBS prefetch runs (server/services/market-scanner.ts:716) and strong-DBS pairs are filtered on these values (server/services/market-scanner.ts:857) → scan completes → E10 | F3 [a survivor lacks volume or range]: → E1 | F4 [active_quant lqMin or vnMax null]: → E2 | F5 [a pattern survivor has no classified entry]: → E3 | F6 [family thresholds null]: → E4 | F7 [strong_trend family and pair not strong-DBS]: → E5 | F8 [other family and pair strong-DBS]: → E6 | F9 [LQ under minimum]: → E7 | F10 [VolNoise over maximum]: → E8 | F11 [DI outside range]: → E9 | F12 [a later call in the try throws]: → E11
- G1 (1 reads: A1 server/services/fx5-scanner.ts:804)
  card ARRIVES: raw absence: server/services/fx5-scanner.ts:803
  fill ARM: P: row absent gives strongTrendFilters=undefined; DBS pre-routing disabled
- G2 (1 reads: A2 server/services/fx5-scanner.ts:805)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:805
  fill ARM: S: not evaluated when row absent; a null or empty minVolume is replaced by 250000
- G3 (1 reads: A3 server/services/fx5-scanner.ts:806)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:806
  fill ARM: S: not evaluated when row absent; a null or empty minPrice is replaced by 0.01
- G4 (1 reads: A4 server/services/fx5-scanner.ts:807)
  card ARRIVES: unaffected: the strong-trend maxPrice has no reader in collectAdaptiveBatch (only server/services/market-scanner.ts:857-860 read the profile)
  fill ARM: none: strongTrendFilters.maxPrice is not read by the scanner (only minVolume, minPrice, maxBidAskSpread, minHistoryDays at server/services/market-scanner.ts:857-860)
- G5 (1 reads: A5 server/services/fx5-scanner.ts:808)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:808
  fill ARM: S: not evaluated when row absent; a null or empty maxBidAskSpread is replaced by 1.50
- G6 (1 reads: A6 server/services/fx5-scanner.ts:809)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:809
  fill ARM: S: not evaluated when row absent; a null minHistoryDays is replaced by 21
- G7 (1 reads: A7 server/services/fx5-scanner.ts:810)
  card ARRIVES: unaffected: the strong-trend minLiquidity has no reader in collectAdaptiveBatch (only server/services/market-scanner.ts:857-860 read the profile)
  fill ARM: none: strongTrendFilters.minLiquidity is not read by the scanner
- G8 (1 reads: A8 server/services/fx5-scanner.ts:811)
  card ARRIVES: unaffected: the strong-trend minMarketCap has no reader in collectAdaptiveBatch (only server/services/market-scanner.ts:857-860 read the profile)
  fill ARM: none: strongTrendFilters.minMarketCap is not read by the scanner
- G9 (1 reads: A9 server/services/fx5-scanner.ts:856)
  card ARRIVES: unaffected: reads active trades from storage, independent of the strong-trend row
  fill ARM: none: active-trades storage read, unaffected by the strong_trend row
ANCHOR VERDICT: ___

## H003 · C01 C1.5#1 server/services/fx5-scanner.ts:1077
absent input: survivor DBS / ATR
PATH: F1 [survivor has no dbsScore, OHLC has at least 20 bars and atr>0]: server/services/fx5-scanner.ts:1077 dbsScore=0 → server/services/fx5-scanner.ts:1082 true → server/services/fx5-scanner.ts:1087 recomputed score → server/services/fx5-scanner.ts:1094 slope → E1 | F2 [survivor has no dbsScore and no usable OHLC or atr<=0]: server/services/fx5-scanner.ts:1077 0 kept, server/services/fx5-scanner.ts:1078 NEUTRAL, server/services/fx5-scanner.ts:1080 atr 0 → server/services/fx5-scanner.ts:1082/1084 false → E1
- G1 (1 reads: A1 server/services/fx5-scanner.ts:1087)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1077
  fill ARM: S: overwrites the 0 default with the local recompute when the survivor lacked dbsScore, OHLC has 20+ candles and ATR>0
- G2 (1 reads: A2 server/services/fx5-scanner.ts:1094)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1087
  fill ARM: S: slope taken from the local recompute in the same fallback branch
- G3 (1 reads: A3 server/services/fx5-scanner.ts:1104)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: none: only formats a log line
- G4 (1 reads: A4 server/services/fx5-scanner.ts:1122)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1077
  fill ARM: S: returns dbsScore=0 when both the pre-compute and the fallback are absent
ANCHOR VERDICT: ___

## H004 · C01 C1.5#2 server/services/fx5-scanner.ts:1326
absent input: survivor DBS / ATR
PATH: F1 [family=strong_trend]: server/services/fx5-scanner.ts:1326 pairDbs=0 → server/services/fx5-scanner.ts:1327 isStrongBullDbs false → server/services/fx5-scanner.ts:1329 excluded → E1 | F2 [other family, pair passes LQ, VN and DI]: server/services/fx5-scanner.ts:1327 false → passes routing, pushed at server/services/fx5-scanner.ts:1347; the VTS tagging loop reads the field again at server/services/fx5-scanner.ts:1638-1639 → E6 | F3 [other family, LQ under minimum]: → E3 | F4 [other family, VN over maximum]: → E4 | F5 [other family, DI outside range]: → E5 | F6 [a later call in the try throws]: → E7
- G1 (1 reads: A1 server/services/fx5-scanner.ts:1327)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1326
  fill ARM: S: absent DBS is 0, so isStrongBullDbs=false
- G2 (1 reads: A2 server/services/fx5-scanner.ts:1638)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1638
  fill ARM: S: second read of dbsScore, absent becomes 0
- G3 (1 reads: A3 server/services/fx5-scanner.ts:1639)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1638
  fill ARM: S: isStrongBullDbs=false, so the pair is not kept out of the pattern tag
ANCHOR VERDICT: ___

## H005 · C01 C1.6#1 server/services/fx5-scanner.ts:1335
absent input: LQ / VolNoise / DI
PATH: F1 [LQ missing and LQ_MIN>0]: server/services/fx5-scanner.ts:1335 lq=0 → server/services/fx5-scanner.ts:1342 0 below minimum, rejected → E1 | F2 [VolNoise missing, LQ passes]: server/services/fx5-scanner.ts:1336 vn=1 → server/services/fx5-scanner.ts:1343 over maximum → E2 | F3 [DI missing and 50 outside the family range]: server/services/fx5-scanner.ts:1337 di=50 → server/services/fx5-scanner.ts:1344 → E3 | F4 [DI missing and 50 inside range, others pass]: server/services/fx5-scanner.ts:1337 di=50 → pushed at server/services/fx5-scanner.ts:1347; the distribution stats drop an undefined LQ at server/services/fx5-scanner.ts:1517 → E4 | F5 [a later call in the try throws]: → E5
- G1 (2 reads: A1 server/services/fx5-scanner.ts:1342, A2 server/services/fx5-scanner.ts:1342)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1335
  fill ARM: R: absent LQ is 0, below LQ_MIN (if positive), so the pair is rejected from the family
- G2 (3 reads: A3 server/services/fx5-scanner.ts:1537, A4 server/services/fx5-scanner.ts:1542, A5 server/services/fx5-scanner.ts:1546)
  card ARRIVES: hole: server/services/fx5-scanner.ts:1517
  fill ARM: none: "lq" here is an object key in metricDistribution, not this variable
ANCHOR VERDICT: ___

## H006 · C01 C1.8#1 server/services/active-filter-pool.ts:346
absent input: DBS / DI on survivor
PATH: F1 [symbol already pooled but expired]: server/services/active-filter-pool.ts:349-353 copy undefined dbsScore/category/slope/di into newEntry → server/services/active-filter-pool.ts:362 stored → E1 | F2 [new symbol]: server/services/active-filter-pool.ts:372 newEntry copies the same undefined fields → server/services/active-filter-pool.ts:397 stored → E1
- G1 (1 reads: A1 server/services/active-filter-pool.ts:362)
  card ARRIVES: raw absence: server/services/active-filter-pool.ts:346
  fill ARM: P: undefined dbsScore/di are stored in the pool entry unchanged
- G2 (1 reads: A2 server/services/active-filter-pool.ts:372)
  card ARRIVES: raw absence: server/services/active-filter-pool.ts:372
  fill ARM: P: the new-symbol entry carries the same undefined DBS/DI fields
- G3 (1 reads: A3 server/services/active-filter-pool.ts:397)
  card ARRIVES: raw absence: server/services/active-filter-pool.ts:372
  fill ARM: P: undefined dbsScore/di are stored in the pool entry unchanged
ANCHOR VERDICT: ___

## H007 · C01 C2.8#1 server/services/market-context-engine.ts:1381
absent input: DBS category / slope
PATH: F4 [main]: server/services/market-context-engine.ts:1381 missing slope becomes 0 → server/services/market-context-engine.ts:1406 regime call (slope parameter not read by it) → context built, category defaulted at server/services/market-context-engine.ts:1304 → E4 | F1 [regime lookbacks not loaded]: → E1 | F2 [no lookbacks for the class]: → E2 | F3 [phase boundaries not loaded]: → E3
- G1 (1 reads: A1 server/services/market-context-engine.ts:1409)
  card ARRIVES: unaffected: calculatePairRegime declares dbsSlope at server/core/metrics/market-regime.ts:234 and never reads it
  fill ARM: S: absent slope is 0.0, so the Path B slope gate admits at the 0.0 seed
ANCHOR VERDICT: ___

## H008 · C01 C2.8#2 server/services/signal-orchestrator.ts:2569
absent input: DBS category / slope
PATH: F1 [main: score present, category/slope absent]: server/services/signal-orchestrator.ts:2569 category put in as NEUTRAL, slope passed undefined → server/services/signal-orchestrator.ts:2585 context → server/services/signal-orchestrator.ts:2707 category onto sizingContext → E7 | F2 [consumer not pattern/hybrid or duplicate type]: → E1 | F3 [strategy parent already planned]: → E2 | F4 [pattern has no canonical key]: → E3 | F5 [no planned parent]: → E4 | F6 [ATR unusable]: → E5 | F7 [no consuming strategy]: → E6
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:2585)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2569
  fill ARM: T: undefined propagatedDbs makes computeContext throw for crypto on a cache miss; caught at server/services/signal-orchestrator.ts:2746 and the symbol is skipped
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:2707)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2569
  fill ARM: P: reached only on a cache hit; pairDbsCategory stays undefined
- G3 (1 reads: A3 server/services/signal-orchestrator.ts:2708)
  card ARRIVES: unaffected: reads only the score, which is present
  fill ARM: P: reached only on a cache hit; pairDbsScore stays undefined
ANCHOR VERDICT: ___

## H009 · C01 C2.8#3 server/services/signal-orchestrator.ts:2872
absent input: DBS category / slope
PATH: F3 [main]: server/services/signal-orchestrator.ts:2872 category put in as NEUTRAL, slope undefined → server/services/signal-orchestrator.ts:2889 context → server/services/signal-orchestrator.ts:3113-3114 indicators → server/services/signal-orchestrator.ts:3129 sizingContext → E3 | F1 [a strategy has no family]: → E1 | F2 [no active strategies]: → E2
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:2889)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2872
  fill ARM: T: undefined orchestratorDbs makes computeContext throw on a cache miss; caught at server/services/signal-orchestrator.ts:3781
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:3112)
  card ARRIVES: unaffected: reads only the score, which is present
  fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined
- G3 (1 reads: A3 server/services/signal-orchestrator.ts:3113)
  card ARRIVES: unaffected: no detector reads indicators.dbsCategory (grep of server/strategies and the services returned no reader)
  fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined
- G4 (1 reads: A4 server/services/signal-orchestrator.ts:3114)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2872
  fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined
- G5 (1 reads: A5 server/services/signal-orchestrator.ts:3129)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2872
  fill ARM: P: reached only on a cache hit; the sizing-context DBS field is undefined
- G6 (1 reads: A6 server/services/signal-orchestrator.ts:3130)
  card ARRIVES: unaffected: reads only the score, which is present
  fill ARM: P: reached only on a cache hit; the sizing-context DBS field is undefined
ANCHOR VERDICT: ___

## H010 · C01 C2.9#1 server/services/market-context-engine.ts:1332
absent input: macro / regime config
PATH: F1 [macro context not loaded]: server/services/market-context-engine.ts:1332 true → server/services/market-context-engine.ts:1333 throws → E1 | F2 [macro loaded, regime config not loaded]: server/services/market-context-engine.ts:1332 false → server/services/market-context-engine.ts:1367 true → server/services/market-context-engine.ts:1368 throws → E2
- G1 (1 reads: A1 server/services/market-context-engine.ts:1338)
  card ARRIVES: not reached: server/services/market-context-engine.ts:1333
  fill ARM: none: not reached when macroCachedContext is null (server/services/market-context-engine.ts:1333 throws); if only regimeConfig is null it reads normally
ANCHOR VERDICT: ___

## H011 · C02 C2.16#1 server/services/signal-orchestrator.ts:2707
absent input: pair DBS / regime
PATH: F1 [pool pair has no dbsScore, propagatedDbs undefined]: server/services/signal-orchestrator.ts:2567 → server/services/signal-orchestrator.ts:2707 → E1 | F2 [dbsScore present, category empty]: server/services/signal-orchestrator.ts:2569 → server/services/signal-orchestrator.ts:2707 → E1
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:2708)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2567
  fill ARM: none: writes a different field
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:2720)
  card ARRIVES: unaffected: the line writes atr, a different field of sizingContext
  fill ARM: none: writes a different field
- G3 (1 reads: A3 server/services/signal-orchestrator.ts:2725)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2707
  fill ARM: P: undefined DBS category/score stays undefined, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570)
ANCHOR VERDICT: ___

## H012 · C02 C2.16#2 server/services/signal-orchestrator.ts:3129
absent input: pair DBS / regime
PATH: F1 [pool entry has no dbsScore, orchestratorDbs undefined]: server/services/signal-orchestrator.ts:2870 → server/services/signal-orchestrator.ts:3129 → E1 | F2 [dbsScore present, category empty]: server/services/signal-orchestrator.ts:2872 → server/services/signal-orchestrator.ts:3129 → E1
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:3130)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2870
  fill ARM: none: writes a different field
- G2 (18 reads: A2 server/services/signal-orchestrator.ts:3144, A4 server/services/signal-orchestrator.ts:3163, A6 server/services/signal-orchestrator.ts:3182, A8 server/services/signal-orchestrator.ts:3202, A10 server/services/signal-orchestrator.ts:3222, A12 server/services/signal-orchestrator.ts:3248, A14 server/services/signal-orchestrator.ts:3268, A16 server/services/signal-orchestrator.ts:3296, A18 server/services/signal-orchestrator.ts:3421, A20 server/services/signal-orchestrator.ts:3445, A22 server/services/signal-orchestrator.ts:3465, A24 server/services/signal-orchestrator.ts:3484, A26 server/services/signal-orchestrator.ts:3508, A28 server/services/signal-orchestrator.ts:3530, A30 server/services/signal-orchestrator.ts:3549, A32 server/services/signal-orchestrator.ts:3568, A34 server/services/signal-orchestrator.ts:3594, A36 server/services/signal-orchestrator.ts:3626)
  card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields
  fill ARM: none: reads only sizingContext.mode
- G3 (15 reads: A3 server/services/signal-orchestrator.ts:3147, A5 server/services/signal-orchestrator.ts:3166, A7 server/services/signal-orchestrator.ts:3185, A9 server/services/signal-orchestrator.ts:3205, A11 server/services/signal-orchestrator.ts:3225, A13 server/services/signal-orchestrator.ts:3251, A15 server/services/signal-orchestrator.ts:3271, A17 server/services/signal-orchestrator.ts:3299, A19 server/services/signal-orchestrator.ts:3424, A23 server/services/signal-orchestrator.ts:3468, A25 server/services/signal-orchestrator.ts:3487, A29 server/services/signal-orchestrator.ts:3533, A31 server/services/signal-orchestrator.ts:3552, A33 server/services/signal-orchestrator.ts:3571, A37 server/services/signal-orchestrator.ts:3629)
  card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields
  fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570)
- G4 (4 reads: A21 server/services/signal-orchestrator.ts:3449, A27 server/services/signal-orchestrator.ts:3512, A35 server/services/signal-orchestrator.ts:3598, A38 server/services/signal-orchestrator.ts:3709)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3129
  fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570)
ANCHOR VERDICT: ___

## H013 · C02 C2.17#1 server/services/signal-orchestrator.ts:2458
absent input: entry / stop / target / confidence
PATH: F1 [entryPrice absent]: server/services/signal-orchestrator.ts:3847 → server/services/signal-orchestrator.ts:3848 → server/services/signal-orchestrator.ts:2459 → server/services/signal-orchestrator.ts:2461 → E1 | F2 [stopPrice absent]: server/services/signal-orchestrator.ts:3849 → server/services/signal-orchestrator.ts:3850 → server/services/signal-orchestrator.ts:2459 → server/services/signal-orchestrator.ts:2461 → E1 | F3 [targetPrice absent]: server/services/signal-orchestrator.ts:3851 → server/services/signal-orchestrator.ts:3852 → server/services/signal-orchestrator.ts:2459 → server/services/signal-orchestrator.ts:2461 → E1 | F4 [confidence absent]: server/services/signal-orchestrator.ts:3857 → server/services/signal-orchestrator.ts:3858 → server/services/signal-orchestrator.ts:2459 → server/services/signal-orchestrator.ts:2461 → E1
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:2459)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:3848
  fill ARM: R: not-ok takes the branch: warn and continue, the signal is not forwarded to onSignalCallback or the hybrid check (signal-orchestrator.ts:2459-2469)
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:2461)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:3848
  fill ARM: none: only formats the warn line
ANCHOR VERDICT: ___

## H014 · C02 C3.2#1 server/services/signal-orchestrator.ts:669
absent input: quote / stamp / knobs
PATH: F1 [knobs unreadable]: server/services/signal-orchestrator.ts:676 → E1 | F2 [no transactable quote, not already sided]: server/services/signal-orchestrator.ts:694 → server/services/signal-orchestrator.ts:700 → server/core/trading/crypto-birth-levels.ts:162 → server/core/trading/crypto-birth-levels.ts:163 → server/services/signal-orchestrator.ts:706 → E2 | F3 [level stamp/spec absent, not already sided]: server/core/trading/crypto-birth-levels.ts:172 → server/services/signal-orchestrator.ts:706 → E2 | F4 [sided stamp malformed]: server/core/trading/crypto-birth-levels.ts:153 → server/services/signal-orchestrator.ts:706 → E2 | F5 [quote absent but already sided with valid stamp, grid rejects]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:838 → server/services/signal-orchestrator.ts:858 → E3 | F6 [quote absent but already sided with valid stamp, stop distance invalid after rounding]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:864 → server/services/signal-orchestrator.ts:873 → E4 | F7 [quote absent but already sided with valid stamp, symbol unmappable]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:899 → E5 | F8 [quote absent but already sided with valid stamp, strategy disabled for class]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:933 → E7 | F9 [quote absent but already sided with valid stamp, sizing zero]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:981 → E8 | F10 [quote absent but already sided with valid stamp, no live regime inputs]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:996 → E9 | F11 [quote absent but already sided with valid stamp, extended metrics null]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1050 → E10 | F12 [quote absent but already sided with valid stamp, fill policy refuses]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1261 → E12 | F13 [quote absent but already sided with valid stamp, sided RR floor refuses]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1305 → server/services/signal-orchestrator.ts:1313 → E13 | F14 [quote absent but already sided with valid stamp, SQE rejects]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1429 → E14 | F15 [quote absent but already sided with valid stamp, position cap refuses]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1536 → E15 | F16 [quote absent but already sided with valid stamp, position cap check throws]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1542 → E16 | F17 [quote absent but already sided with valid stamp, max holding invalid]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1620 → E17 | F18 [quote absent but already sided with valid stamp, target gate refuses]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1654 → E18 | F19 [quote absent but already sided with valid stamp, all gates pass]: server/core/trading/crypto-birth-levels.ts:151 → server/services/signal-orchestrator.ts:706 → server/services/signal-orchestrator.ts:712 → server/services/signal-orchestrator.ts:1793 → E19
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:676)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:676
  fill ARM: R: unreadable knobs: _cbRefuse returns null
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:706)
  card ARRIVES: typed negative: server/core/trading/crypto-birth-levels.ts:163
  fill ARM: R: no transactable quote or bad stamp: _cbRefuse returns null
- G3 (55 reads: A3 server/services/signal-orchestrator.ts:809, A4 server/services/signal-orchestrator.ts:832, A5 server/services/signal-orchestrator.ts:853, A6 server/services/signal-orchestrator.ts:869, A7 server/services/signal-orchestrator.ts:900, A8 server/services/signal-orchestrator.ts:934, A9 server/services/signal-orchestrator.ts:982, A10 server/services/signal-orchestrator.ts:987, A11 server/services/signal-orchestrator.ts:1006, A12 server/services/signal-orchestrator.ts:1051, A13 server/services/signal-orchestrator.ts:1059, A14 server/services/signal-orchestrator.ts:1219, A15 server/services/signal-orchestrator.ts:1262, A16 server/services/signal-orchestrator.ts:1286, A17 server/services/signal-orchestrator.ts:1314, A18 server/services/signal-orchestrator.ts:1319, A19 server/services/signal-orchestrator.ts:1419, A20 server/services/signal-orchestrator.ts:1421, A21 server/services/signal-orchestrator.ts:1425, A22 server/services/signal-orchestrator.ts:1430, A23 server/services/signal-orchestrator.ts:1447, A24 server/services/signal-orchestrator.ts:1481, A25 server/services/signal-orchestrator.ts:1508, A26 server/services/signal-orchestrator.ts:1513, A27 server/services/signal-orchestrator.ts:1535, A28 server/services/signal-orchestrator.ts:1547, A29 server/services/signal-orchestrator.ts:1607, A30 server/services/signal-orchestrator.ts:1649, A31 server/services/signal-orchestrator.ts:1658, A32 server/services/signal-orchestrator.ts:1660, A33 server/services/signal-orchestrator.ts:1785, A34 server/services/signal-orchestrator.ts:1786, A35 server/services/signal-orchestrator.ts:1846, A36 server/services/signal-orchestrator.ts:1878, A37 server/services/signal-orchestrator.ts:1900, A38 server/services/signal-orchestrator.ts:1919, A39 server/services/signal-orchestrator.ts:1923, A40 server/services/signal-orchestrator.ts:1941, A41 server/services/signal-orchestrator.ts:1960, A42 server/services/signal-orchestrator.ts:1966, A43 server/services/signal-orchestrator.ts:1973, A44 server/services/signal-orchestrator.ts:1999, A45 server/services/signal-orchestrator.ts:2014, A46 server/services/signal-orchestrator.ts:2021, A47 server/services/signal-orchestrator.ts:2029, A48 server/services/signal-orchestrator.ts:2033, A49 server/services/signal-orchestrator.ts:2036, A50 server/services/signal-orchestrator.ts:2041, A51 server/services/signal-orchestrator.ts:2083, A52 server/services/signal-orchestrator.ts:2089, A53 server/services/signal-orchestrator.ts:2096, A54 server/services/signal-orchestrator.ts:2119, A55 server/services/signal-orchestrator.ts:2223, A56 server/services/signal-orchestrator.ts:2249, A57 server/services/signal-orchestrator.ts:2275)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:706
  fill ARM: none: not reached when refused at signal-orchestrator.ts:676/706 (return null); this is a different log or a reason property
ANCHOR VERDICT: ___

## H015 · C02 C3.5#1 server/services/active-position-sizing.ts:192
absent input: guardrails / price / stop / portfolio value
PATH: F1 [portfolioValue absent]: server/services/active-position-sizing.ts:192 → E1 | F2 [entryPrice absent]: server/services/active-position-sizing.ts:192 → server/services/active-position-sizing.ts:197 → E2 | F3 [stopPrice absent]: server/services/active-position-sizing.ts:197 → server/services/active-position-sizing.ts:202 → E3 | F4 [guardrails row absent]: server/services/active-position-sizing.ts:226 → server/services/active-position-sizing.ts:227 → server/services/active-position-sizing.ts:231 → server/services/active-position-sizing.ts:232 → E5 | F5 [guardrails row present, field null]: server/services/active-position-sizing.ts:226 → server/services/active-position-sizing.ts:227 → server/services/active-position-sizing.ts:231 → server/services/active-position-sizing.ts:232 → E5
- G1 (1 reads: A1 server/services/active-position-sizing.ts:197)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: R: an absent entryPrice returns zero size at :199
- G2 (6 reads: A2 server/services/active-position-sizing.ts:198, A4 server/services/active-position-sizing.ts:203, A6 server/services/active-position-sizing.ts:209, A8 server/services/active-position-sizing.ts:233, A12 server/services/active-position-sizing.ts:270, A17 server/services/active-position-sizing.ts:290)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: R: only formats that guard's log line
- G3 (1 reads: A3 server/services/active-position-sizing.ts:202)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: R: an absent stopPrice returns zero size at :204
- G4 (1 reads: A5 server/services/active-position-sizing.ts:208)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: R: stopDistance 0 returns zero size (absent prices have already returned at :199/:204)
- G5 (1 reads: A7 server/services/active-position-sizing.ts:232)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: R: absent guardrail field (maxPositionPercentPct or maxTotalExposurePct): refuses, returns invalidResult
- G6 (7 reads: A9 server/services/active-position-sizing.ts:262, A10 server/services/active-position-sizing.ts:265, A13 server/services/active-position-sizing.ts:287, A14 server/services/active-position-sizing.ts:287, A19 server/services/active-position-sizing.ts:297, A20 server/services/active-position-sizing.ts:297, A21 server/services/active-position-sizing.ts:326)
  card ARRIVES: not reached: server/services/active-position-sizing.ts:194
  fill ARM: none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs
- G7 (4 reads: A11 server/services/active-position-sizing.ts:269, A15 server/services/active-position-sizing.ts:289, A16 server/services/active-position-sizing.ts:289, A18 server/services/active-position-sizing.ts:294)
  card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input
  fill ARM: none: diverted at active-position-sizing.ts:192-194 (returns invalidResult when portfolioValue is absent) or an earlier guard returns, so it is reached only with valid inputs
ANCHOR VERDICT: ___

## H016 · C02 C3.5#2 server/services/signal-orchestrator.ts:983
absent input: guardrails / price / stop / portfolio value
PATH: server/services/signal-orchestrator.ts:981 → E1
- G1 (12 reads: A1 server/services/signal-orchestrator.ts:1220, A2 server/services/signal-orchestrator.ts:1220, A3 server/services/signal-orchestrator.ts:1315, A4 server/services/signal-orchestrator.ts:1315, A5 server/services/signal-orchestrator.ts:1392, A6 server/services/signal-orchestrator.ts:1392, A7 server/services/signal-orchestrator.ts:1539, A8 server/services/signal-orchestrator.ts:1539, A9 server/services/signal-orchestrator.ts:1548, A10 server/services/signal-orchestrator.ts:1548, A11 server/services/signal-orchestrator.ts:1664, A12 server/services/signal-orchestrator.ts:1664)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:984
  fill ARM: none: diverted at signal-orchestrator.ts:984 (sizing_zero returns null)
ANCHOR VERDICT: ___

## H017 · C02 C3.9#1 server/services/signal-orchestrator.ts:1122
absent input: confidence, drift, volZ
PATH: F1 [sided stamp malformed]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1216 → E1 | F2 [fill policy refuses]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1261 → E2 | F3 [sided RR floor refuses]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1313 → E3 | F4 [SQE rejects]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1429 → E4 | F5 [position cap refuses]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1536 → E5 | F6 [position cap check throws]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1542 → E6 | F7 [max holding invalid]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1620 → E7 | F8 [target gate refuses]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1654 → E8 | F9 [stability computed from constants, all gates pass]: server/services/signal-orchestrator.ts:1133 → server/services/signal-orchestrator.ts:1134 → server/services/signal-orchestrator.ts:1135 → server/services/signal-orchestrator.ts:1137 → server/services/signal-orchestrator.ts:1366 → server/services/signal-orchestrator.ts:1793 → E9 | F10 [stability computation throws, all gates pass]: server/services/signal-orchestrator.ts:1138 → server/services/signal-orchestrator.ts:1366 → server/services/signal-orchestrator.ts:1793 → E9
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:1137)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1135
  fill ARM: S: stability is computed from constants driftScore 0.5, volZ 0 and confidence or 0.5 (signal-orchestrator.ts:1132-1136)
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:1366)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1135
  fill ARM: S: that stability goes into the SQE input; governance gate runs in shadow at birth (signal-orchestrator.ts:1388)
ANCHOR VERDICT: ___

## H018 · C02 C3.10#2 server/services/signal-orchestrator.ts:1155
absent input: FX5 DI / DBS / volume
PATH: F1 [sided stamp malformed]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1216 → E1 | F2 [fill policy refuses]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1261 → E2 | F3 [sided RR floor refuses]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1313 → E3 | F4 [SQE rejects]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1429 → E4 | F5 [position cap refuses]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1536 → E5 | F6 [position cap check throws]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1542 → E6 | F7 [max holding invalid]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1620 → E7 | F8 [target gate refuses]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1654 → E8 | F9 [symbol not in pool, all gates pass]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1594 → server/services/signal-orchestrator.ts:1601 → server/services/signal-orchestrator.ts:1697 → server/services/signal-orchestrator.ts:1701 → E9 | F10 [entry present with fields undefined, all gates pass]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1179 → server/services/signal-orchestrator.ts:1240 → server/services/signal-orchestrator.ts:1594 → server/services/signal-orchestrator.ts:1601 → server/services/signal-orchestrator.ts:1697 → server/services/signal-orchestrator.ts:1701 → E9
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:1179)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155
  fill ARM: P: crypto passes fx5 dbsScore undefined on; xStock reads the MCE context instead (signal-orchestrator.ts:387-392)
- G2 (1 reads: A2 server/services/signal-orchestrator.ts:1240)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155
  fill ARM: P: DI undefined, kernel default applies
- G3 (1 reads: A3 server/services/signal-orchestrator.ts:1594)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155
  fill ARM: P: no pool key stamped
- G4 (1 reads: A4 server/services/signal-orchestrator.ts:1594)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:1594
  fill ARM: P: no pool key stamped
- G5 (1 reads: A5 server/services/signal-orchestrator.ts:1601)
  card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1601
  fill ARM: P: with fx5Data absent and no xStock depth the liquidity stamp is skipped
- G6 (1 reads: A6 server/services/signal-orchestrator.ts:1602)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:1601
  fill ARM: none: diverted at signal-orchestrator.ts:1601 (fx5Data?.volume24h ?? 0 is not > 0)
- G7 (1 reads: A7 server/services/signal-orchestrator.ts:1697)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155
  fill ARM: S: volume24h is null
- G8 (1 reads: A8 server/services/signal-orchestrator.ts:1701)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155
  fill ARM: S: diAtQueue (and dbs for crypto) null
ANCHOR VERDICT: ___

## H019 · C02 C3.10#3 server/services/signal-orchestrator.ts:1701
absent input: FX5 DI / DBS / volume
PATH: F1 [symbol not in pool]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1701 → E1 | F2 [entry present, di undefined]: server/services/signal-orchestrator.ts:1155 → server/services/signal-orchestrator.ts:1701 → E1
- G1 (1 reads: A1 server/services/signal-orchestrator.ts:1793)
  card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1701
  fill ARM: S: diAtQueue, dbsScoreAtQueue and volume24h are written null
ANCHOR VERDICT: ___

## H020 · C03 C3.17#1 server/core/cache/cost-cache.ts:175
absent input: crypto spread / slippage / fee
PATH: F1 [data.slippage absent; both scanner writers pass spread only]: server/core/cache/cost-cache.ts:175 (`??` puts DEFAULT_SLIPPAGE) → server/core/cache/cost-cache.ts:178 → E1 | F2 [data.spread absent]: server/core/cache/cost-cache.ts:159 (`spreadIn !== undefined` false, crossed-quote branch skipped) → server/core/cache/cost-cache.ts:176 (`??` puts DEFAULT_SPREAD) → server/core/cache/cost-cache.ts:178 → E1. The fee is not a field of this cache, so its absence does not enter here
- G1 (1 reads: A1 server/core/cache/cost-cache.ts:178)
  card ARRIVES: substituted value: server/core/cache/cost-cache.ts:175
  fill ARM: S: an absent slippage/spread is replaced by DEFAULT_SLIPPAGE/DEFAULT_SPREAD (server/core/cache/cost-cache.ts:175-176) and that value is cached
- G2 (1 reads: A2 server/core/cache/cost-cache.ts:179)
  card ARRIVES: substituted value: server/core/cache/cost-cache.ts:175
  fill ARM: S: returns the substituted values
ANCHOR VERDICT: ___

## H021 · C03 C4.2#1 server/core/filters/signal_quality_evaluator.ts:480
absent input: finalScore / regimeWeight
PATH: F1 [finalScore absent]: server/core/filters/signal_quality_evaluator.ts:480 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:483 (tests undefined/null → warns) → server/core/filters/signal_quality_evaluator.ts:509 (0 below the floor) → server/core/filters/signal_quality_evaluator.ts:510 → server/core/filters/signal_quality_evaluator.ts:513 → server/core/filters/signal_quality_evaluator.ts:636 → server/core/filters/signal_quality_evaluator.ts:643 → server/core/filters/signal_quality_evaluator.ts:653 → server/core/filters/signal_quality_evaluator.ts:661 → E1 | F2 [regimeWeight absent]: server/core/filters/signal_quality_evaluator.ts:481 (`?? 0`) → server/core/filters/signal_quality_evaluator.ts:486 (tests undefined/null → warns) → server/core/filters/signal_quality_evaluator.ts:533 (0 below the floor → pushes a RegimeWeight failure) → server/core/filters/signal_quality_evaluator.ts:630 → server/core/filters/signal_quality_evaluator.ts:636 → server/core/filters/signal_quality_evaluator.ts:661 → E1
- G1 (1 reads: A1 server/core/filters/signal_quality_evaluator.ts:509)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: finalScore 0 is below the effective minimum, so the shadow branch is taken
- G2 (1 reads: A2 server/core/filters/signal_quality_evaluator.ts:510)
  card ARRIVES: unaffected: only formats a log line (the FINALSCORE_SHADOW text prints the substituted 0)
  fill ARM: S: logs would-have-rejected with FinalScore 0.0000
- G3 (1 reads: A3 server/core/filters/signal_quality_evaluator.ts:515)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: shadow row records final_score 0 and would_have_rejected true
- G4 (1 reads: A4 server/core/filters/signal_quality_evaluator.ts:556)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: a low-ROI skip entry records finalScore 0
- G5 (1 reads: A5 server/core/filters/signal_quality_evaluator.ts:636)
  card ARRIVES: unaffected: only formats a log line (SQE_EVAL)
  fill ARM: S: eval log shows finalScore 0.0000
- G6 (2 reads: A6 server/core/filters/signal_quality_evaluator.ts:643, A7 server/core/filters/signal_quality_evaluator.ts:643)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: capture carries finalScore 0
- G7 (2 reads: A8 server/core/filters/signal_quality_evaluator.ts:653, A9 server/core/filters/signal_quality_evaluator.ts:653)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: trace carries finalScore 0
- G8 (2 reads: A10 server/core/filters/signal_quality_evaluator.ts:661, A11 server/core/filters/signal_quality_evaluator.ts:661)
  card ARRIVES: substituted value: server/core/filters/signal_quality_evaluator.ts:480
  fill ARM: S: returned metrics.finalScore is 0
ANCHOR VERDICT: ___

## H022 · C03 C5.6#2 server/core/rtb/ready_to_buy_service.ts:2488
absent input: entry / stop
PATH: F1 [entry absent]: server/core/rtb/ready_to_buy_service.ts:2490 (passesGeometryFloor false) → server/core/rtb/ready_to_buy_service.ts:2493 → server/core/rtb/ready_to_buy_service.ts:2498 → server/core/rtb/ready_to_buy_service.ts:2499 → server/core/rtb/ready_to_buy_service.ts:2502 → server/core/rtb/ready_to_buy_service.ts:2504 → E1 | F2 [stop absent]: server/core/rtb/ready_to_buy_service.ts:2490 → server/core/rtb/ready_to_buy_service.ts:2493 → server/core/rtb/ready_to_buy_service.ts:2498 → server/core/rtb/ready_to_buy_service.ts:2499 → server/core/rtb/ready_to_buy_service.ts:2502 → server/core/rtb/ready_to_buy_service.ts:2504 → E1
- G1 (1 reads: A1 server/core/rtb/ready_to_buy_service.ts:2504)
  card ARRIVES: unaffected: only formats a log line (the GEO_DROP entries)
  fill ARM: R: one log line per dropped signal
ANCHOR VERDICT: ___

## H023 · C03 C5.6#3 server/core/rtb/ready_to_buy_service.ts:2490
absent input: entry / stop
PATH: F1 [entry absent]: server/core/rtb/ready_to_buy_service.ts:2490 (false) → server/core/rtb/ready_to_buy_service.ts:2491 → server/core/rtb/ready_to_buy_service.ts:2493 (not finite → NaN) → server/core/rtb/ready_to_buy_service.ts:2497 → server/core/rtb/ready_to_buy_service.ts:2498 → E2 | F2 [stop absent]: server/core/rtb/ready_to_buy_service.ts:2490 → server/core/rtb/ready_to_buy_service.ts:2492 → server/core/rtb/ready_to_buy_service.ts:2493 → server/core/rtb/ready_to_buy_service.ts:2498 → E2
- G1 (1 reads: A1 server/core/rtb/ready_to_buy_service.ts:2491)
  card ARRIVES: unaffected: only feeds the GEO_DROP log string (parsed entry)
  fill ARM: R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)
- G2 (1 reads: A2 server/core/rtb/ready_to_buy_service.ts:2492)
  card ARRIVES: unaffected: only feeds the GEO_DROP log string (parsed stop)
  fill ARM: R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)
- G3 (1 reads: A3 server/core/rtb/ready_to_buy_service.ts:2494)
  card ARRIVES: unaffected: reads s.metadata, not entry or stop, and only feeds the log string
  fill ARM: R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)
- G4 (1 reads: A4 server/core/rtb/ready_to_buy_service.ts:2498)
  card ARRIVES: unaffected: reads s.symbol, only formats the log string
  fill ARM: R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)
- G5 (1 reads: A5 server/core/rtb/ready_to_buy_service.ts:2498)
  card ARRIVES: unaffected: reads s.strategy, only formats the log string
  fill ARM: R: reached because passesGeometryFloor returned false; only builds the drop log line from the absent value (NaN)
ANCHOR VERDICT: ___

## H024 · C04 C5.8#1 server/core/rtb/ready_to_buy_service.ts:2397
absent input: entry / stop / target / class
PATH: F1 [entry or stop not finite]: server/core/rtb/ready_to_buy_service.ts:2397 tests entry/stop and returns → E1 | F2 [entry and stop finite, target null or not finite]: server/core/rtb/ready_to_buy_service.ts:2397 passes; server/core/rtb/ready_to_buy_service.ts:2400 tests target and returns → E2 | F3 [entry, stop, target valid, class absent]: server/core/rtb/ready_to_buy_service.ts:2397 and server/core/rtb/ready_to_buy_service.ts:2400 pass; server/core/rtb/ready_to_buy_service.ts:2403 tests assetClass and returns → E3
- G1 (3 reads: A1 server/core/rtb/ready_to_buy_service.ts:2400, A2 server/core/rtb/ready_to_buy_service.ts:2400, A3 server/core/rtb/ready_to_buy_service.ts:2400)
  card ARRIVES: raw absence: server/core/rtb/ready_to_buy_service.ts:2400
  fill ARM: R: target absent or non-finite returns -Infinity (entry/stop absent never reach this line, server/core/rtb/ready_to_buy_service.ts:2397)
- G2 (1 reads: A4 server/core/rtb/ready_to_buy_service.ts:2403)
  card ARRIVES: raw absence: server/core/rtb/ready_to_buy_service.ts:2403
  fill ARM: R: absent class returns -Infinity (entry/stop/target absent are cut at server/core/rtb/ready_to_buy_service.ts:2397 and server/core/rtb/ready_to_buy_service.ts:2400)
- G3 (24 reads: A5 server/core/rtb/ready_to_buy_service.ts:2404, A6 server/core/rtb/ready_to_buy_service.ts:2405, A7 server/core/rtb/ready_to_buy_service.ts:2406, A8 server/core/rtb/ready_to_buy_service.ts:2408, A9 server/core/rtb/ready_to_buy_service.ts:2409, A10 server/core/rtb/ready_to_buy_service.ts:2409, A11 server/core/rtb/ready_to_buy_service.ts:2409, A12 server/core/rtb/ready_to_buy_service.ts:2409, A13 server/core/rtb/ready_to_buy_service.ts:2410, A14 server/core/rtb/ready_to_buy_service.ts:2411, A15 server/core/rtb/ready_to_buy_service.ts:2412, A16 server/core/rtb/ready_to_buy_service.ts:2413, A17 server/core/rtb/ready_to_buy_service.ts:2413, A18 server/core/rtb/ready_to_buy_service.ts:2413, A19 server/core/rtb/ready_to_buy_service.ts:2413, A20 server/core/rtb/ready_to_buy_service.ts:2414, A21 server/core/rtb/ready_to_buy_service.ts:2415, A22 server/core/rtb/ready_to_buy_service.ts:2416, A23 server/core/rtb/ready_to_buy_service.ts:2416, A24 server/core/rtb/ready_to_buy_service.ts:2417, A25 server/core/rtb/ready_to_buy_service.ts:2418, A26 server/core/rtb/ready_to_buy_service.ts:2418, A27 server/core/rtb/ready_to_buy_service.ts:2418, A28 server/core/rtb/ready_to_buy_service.ts:2419)
  card ARRIVES: not reached: server/core/rtb/ready_to_buy_service.ts:2397
  fill ARM: none: reached only with entry, stop, target and class present; absent ones return at server/core/rtb/ready_to_buy_service.ts:2397 (entry/stop), server/core/rtb/ready_to_buy_service.ts:2400 (target), server/core/rtb/ready_to_buy_service.ts:2403 (class)
ANCHOR VERDICT: ___

## H025 · C04 C5.8#2 server/core/rtb/ready_to_buy_service.ts:2417
absent input: entry / stop / target / class
PATH: F1 [chosenNetEv null or not finite, or distStop not > 0]: Entry/stop/target/class absent return earlier at server/core/rtb/ready_to_buy_service.ts:2397, server/core/rtb/ready_to_buy_service.ts:2400, server/core/rtb/ready_to_buy_service.ts:2403, so at this site the absence is read as a non-finite netRewardToRisk derived from the inputs. Then: server/core/rtb/ready_to_buy_service.ts:2417 puts -Infinity into r; server/core/rtb/ready_to_buy_service.ts:2418 condition false; return → E1 | F2 [finite chosenNetEv and distStop > 0]: server/core/rtb/ready_to_buy_service.ts:2417 puts -Infinity into r; server/core/rtb/ready_to_buy_service.ts:2418 true; server/core/rtb/ready_to_buy_service.ts:2419 overwrites r → E1
- G1 (1 reads: A1 server/core/rtb/ready_to_buy_service.ts:2418)
  card ARRIVES: unaffected: reads chosenNetEv and distStop, not the substituted r; the write here replaces it
  fill ARM: none: reached only with entry, stop, target and class present; absent ones return at server/core/rtb/ready_to_buy_service.ts:2397 (entry/stop), server/core/rtb/ready_to_buy_service.ts:2400 (target), server/core/rtb/ready_to_buy_service.ts:2403 (class)
- G2 (1 reads: A2 server/core/rtb/ready_to_buy_service.ts:2419)
  card ARRIVES: unaffected: writes r from chosenNetEv/distStop without reading the substituted value
  fill ARM: none: reached only with entry, stop, target and class present; absent ones return at server/core/rtb/ready_to_buy_service.ts:2397 (entry/stop), server/core/rtb/ready_to_buy_service.ts:2400 (target), server/core/rtb/ready_to_buy_service.ts:2403 (class)
- G3 (1 reads: A3 server/core/rtb/ready_to_buy_service.ts:2421)
  card ARRIVES: substituted value: server/core/rtb/ready_to_buy_service.ts:2417
  fill ARM: none: reached only with entry, stop, target and class present; absent ones return at server/core/rtb/ready_to_buy_service.ts:2397 (entry/stop), server/core/rtb/ready_to_buy_service.ts:2400 (target), server/core/rtb/ready_to_buy_service.ts:2403 (class)
ANCHOR VERDICT: ___

## H026 · C04 C6.5#2 server/services/active-execution-engine.ts:7402
absent input: plan-age and price-age settings
PATH: F1 [read throws or value invalid, so _claim is 'plan_age_unresolved']: The site runs only on a refused claim. Then: server/services/active-execution-engine.ts:7400 true; server/services/active-execution-engine.ts:7401 restore_global; server/services/active-execution-engine.ts:7402; server/services/active-execution-engine.ts:7405 → E1 | F2 [rows absent, limits off, claim succeeds]: server/services/active-execution-engine.ts:7400 false → E2
- G1 (6 reads: A1 server/services/active-execution-engine.ts:7410, A2 server/services/active-execution-engine.ts:7425, A3 server/services/active-execution-engine.ts:7430, A4 server/services/active-execution-engine.ts:7432, A5 server/services/active-execution-engine.ts:7456, A6 server/services/active-execution-engine.ts:7469)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:7408
  fill ARM: none: only formats a log line; not reached for a refused claim (continue at server/services/active-execution-engine.ts:7408)
- G2 (2 reads: A7 server/services/active-execution-engine.ts:7487, A8 server/services/active-execution-engine.ts:7489)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:7408
  fill ARM: none: only formats a log line (summary counts or the pass error)
ANCHOR VERDICT: ___

## H027 · C04 C6.7#1 server/services/active-execution-engine.ts:7647
absent input: quantity / notional
PATH: F1 [dry-run flag on, either shape]: server/services/active-execution-engine.ts:7646 passes quantity and estimatedValue to a log; server/services/active-execution-engine.ts:7684 passes estimatedValue to the guardrail. Then: server/services/active-execution-engine.ts:7652 → E1 | F2 [guardrail refuses]: server/services/active-execution-engine.ts:7702 → E2 | F3 [settings stale]: server/services/active-execution-engine.ts:7781 → E3 | F4 [no class stamp]: server/services/active-execution-engine.ts:7792 → E4 | F5 [crypto levels not sided]: server/services/active-execution-engine.ts:7797 → E5 | F6 [decision snapshot incomplete]: server/services/active-execution-engine.ts:7891 → E6 | F7 [live mode, chosen EV not positive]: server/services/active-execution-engine.ts:7960 → E7 | F8 [quantity absent, all above pass]: server/services/active-execution-engine.ts:8028 gives 0; server/services/active-execution-engine.ts:8029 true → E8 | F10 [quantity present, estimatedValue absent: depth gate fails]: server/services/active-execution-engine.ts:8029 false → E10 | F11 [quantity present, estimatedValue absent: xStock not live]: server/services/active-execution-engine.ts:8029 false → E11 | F12 [quantity present, estimatedValue absent: maker marketable, policy forbids]: server/services/active-execution-engine.ts:8029 false → E12 | F13 [quantity present, estimatedValue absent: venue size too small]: server/services/active-execution-engine.ts:8029 false → E13 | F14 [quantity present, estimatedValue absent: venue rejects]: server/services/active-execution-engine.ts:8029 false → E14 | F15 [quantity present, estimatedValue absent: settings read throws]: server/services/active-execution-engine.ts:8029 false → E15 | F16 [quantity present, estimatedValue absent: maker limit inverted]: server/services/active-execution-engine.ts:8029 false → E16 | F17 [quantity present, estimatedValue absent: maker economics refuse]: server/services/active-execution-engine.ts:8029 false → E17 | F18 [quantity present, estimatedValue absent: depth stale at consumption]: server/services/active-execution-engine.ts:8029 false → E18 | F19 [quantity present, estimatedValue absent: placer throws a non-fee error]: server/services/active-execution-engine.ts:8029 false → E19 | F20 [quantity present, estimatedValue absent: placer throws fee unpriced]: server/services/active-execution-engine.ts:8029 false → E20 | F21 [quantity present, estimatedValue absent: fill rejected]: server/services/active-execution-engine.ts:8029 false → E21 | F22 [quantity present, estimatedValue absent: fill status not filled]: server/services/active-execution-engine.ts:8029 false → E22 | F23 [quantity present, estimatedValue absent: filled quantity 0]: server/services/active-execution-engine.ts:8029 false → E23 | F24 [quantity present, estimatedValue absent: taker geometry inverted]: server/services/active-execution-engine.ts:8029 false → E24 | F25 [quantity present, estimatedValue absent: entry window exceeded]: server/services/active-execution-engine.ts:8029 false → E25 | F26 [quantity present, estimatedValue absent: rebased level refusal]: server/services/active-execution-engine.ts:8029 false → E26 | F27 [quantity present, estimatedValue absent: taker economics refuse]: server/services/active-execution-engine.ts:8029 false → E27 | F28 [quantity present, estimatedValue absent: duplicate position]: server/services/active-execution-engine.ts:8029 false → E28 | F30 [quantity present, estimatedValue absent: paper engine stopped]: server/services/active-execution-engine.ts:8029 false → E30 | F31 [quantity present, estimatedValue absent: create returns created=false]: server/services/active-execution-engine.ts:8029 false → E31 | F32 [quantity present, estimatedValue absent: getMoneyHeld throws a non-refusal]: server/services/active-execution-engine.ts:8029 false → E32 | F33 [quantity present, estimatedValue absent: open succeeds]: server/services/active-execution-engine.ts:8029 false → E33 | F34 [quantity present, estimatedValue absent: throw after recordOpen]: server/services/active-execution-engine.ts:8029 false → E34 | F35 [quantity present, estimatedValue absent: insert throws]: server/services/active-execution-engine.ts:8029 false → E35. Under this shape server/services/active-execution-engine.ts:8568 logs estimatedValue || 0.
- G1 (1 reads: A1 server/services/active-execution-engine.ts:7652)
  card ARRIVES: unaffected: isDryRunNoGuardrails reads a flag, not the size
  fill ARM: none: reads the diagnostic dry-run flag, not quantity or notional
- G2 (1 reads: A2 server/services/active-execution-engine.ts:7653)
  card ARRIVES: unaffected: the diagnostic only logs and holds the values in memory
  fill ARM: P: when dry run, signal.quantity / estimatedValue are passed on undefined into the would-be-trade entry
ANCHOR VERDICT: ___

## H028 · C04 C7.2#1 server/core/calculations/expectancy.ts:557
absent input: DI / VolNoise
PATH: F1 [no asset class]: server/core/calculations/expectancy.ts:554 and server/core/calculations/expectancy.ts:555 read the absent DI/VolNoise as undefined. server/core/calculations/expectancy.ts:557 tests prices; server/core/calculations/expectancy.ts:558 and server/core/calculations/expectancy.ts:561 test undefined and compute when prices exist; server/core/calculations/expectancy.ts:566 and server/core/calculations/expectancy.ts:567 default what is still undefined. Then: server/core/calculations/expectancy.ts:576 → E1 | F2 [levelGeometry invalid]: server/core/calculations/expectancy.ts:585 → E2 | F3 [prices present, at least 3]: server/core/calculations/expectancy.ts:557 true → E3 | F4 [prices absent or short]: server/core/calculations/expectancy.ts:557 false; server/core/calculations/expectancy.ts:566, server/core/calculations/expectancy.ts:567 → E3
- G1 (2 reads: A1 server/core/calculations/expectancy.ts:566, A2 server/core/calculations/expectancy.ts:566)
  card ARRIVES: raw absence: server/core/calculations/expectancy.ts:554
  fill ARM: S: absent DI becomes 50
- G2 (2 reads: A3 server/core/calculations/expectancy.ts:567, A4 server/core/calculations/expectancy.ts:567)
  card ARRIVES: raw absence: server/core/calculations/expectancy.ts:555
  fill ARM: S: absent VolNoise becomes 0.3
- G3 (2 reads: A5 server/core/calculations/expectancy.ts:585, A6 server/core/calculations/expectancy.ts:585)
  card ARRIVES: unaffected: reads levelGeometry, not DI or VolNoise
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G4 (1 reads: A7 server/core/calculations/expectancy.ts:586)
  card ARRIVES: unaffected: only formats the error message about levelGeometry
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G5 (1 reads: A8 server/core/calculations/expectancy.ts:589)
  card ARRIVES: unaffected: reads levelGeometry to choose the friction formula
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G6 (2 reads: A9 server/core/calculations/expectancy.ts:592, A10 server/core/calculations/expectancy.ts:601)
  card ARRIVES: unaffected: reads entryPrice only
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G7 (1 reads: A11 server/core/calculations/expectancy.ts:602)
  card ARRIVES: unaffected: reads stopPrice only
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G8 (1 reads: A12 server/core/calculations/expectancy.ts:603)
  card ARRIVES: unaffected: reads targetPrice only
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G9 (1 reads: A13 server/core/calculations/expectancy.ts:605)
  card ARRIVES: substituted value: server/core/calculations/expectancy.ts:566
  fill ARM: S: the kernel receives DI=50 when it was absent
- G10 (1 reads: A14 server/core/calculations/expectancy.ts:606)
  card ARRIVES: substituted value: server/core/calculations/expectancy.ts:567
  fill ARM: P: the substituted 0.3 is passed to the kernel, where grep finds volNoise only at its declaration
- G11 (1 reads: A15 server/core/calculations/expectancy.ts:608)
  card ARRIVES: unaffected: reads sourcePool only
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G12 (1 reads: A16 server/core/calculations/expectancy.ts:609)
  card ARRIVES: unaffected: reads dbsScore only
  fill ARM: none: reads tradeMeta fields, not DI or VolNoise
- G13 (1 reads: A17 server/core/calculations/expectancy.ts:624)
  card ARRIVES: unaffected: the spread's DI and VolNoise keys are overwritten by the two names that follow
  fill ARM: S: the substituted DI / VolNoise are carried into enrichedMeta
- G14 (1 reads: A18 server/core/calculations/expectancy.ts:624)
  card ARRIVES: substituted value: server/core/calculations/expectancy.ts:566
  fill ARM: S: the substituted DI / VolNoise are carried into enrichedMeta
- G15 (1 reads: A19 server/core/calculations/expectancy.ts:624)
  card ARRIVES: substituted value: server/core/calculations/expectancy.ts:567
  fill ARM: S: the substituted DI / VolNoise are carried into enrichedMeta
- G16 (2 reads: A20 server/core/calculations/expectancy.ts:650, A21 server/core/calculations/expectancy.ts:650)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: S: the log prints the substituted values
ANCHOR VERDICT: ___

## H029 · C04 C7.4#1 server/services/active-execution-engine.ts:9315
absent input: drift / volZ / regimeConfidence
PATH: F1 [no class stamp]: server/services/active-execution-engine.ts:9315 substitutes 0.5 for driftScore, server/services/active-execution-engine.ts:9316 0 for volZ, server/services/active-execution-engine.ts:9317 0.5 for regimeConfidence; server/services/active-execution-engine.ts:9390 and server/services/active-execution-engine.ts:9399 also substitute confidence. Then: server/services/active-execution-engine.ts:9348 → E1 | F2 [AMR gate blocks]: server/services/active-execution-engine.ts:9393 → E2 | F3 [signal unsized]: server/services/active-execution-engine.ts:9393 false → E3 | F4 [open runs]: server/services/active-execution-engine.ts:9393 false → E4 | F5 [a later throw]: server/services/active-execution-engine.ts:9393 false → E5
- G1 (1 reads: A1 server/services/active-execution-engine.ts:9319)
  card ARRIVES: substituted value: server/services/active-execution-engine.ts:9315
  fill ARM: S: the stability class is built from 0.5 / 0 / 0.5 stand-ins for absent driftScore / volZ / regimeConfidence
ANCHOR VERDICT: ___

## H030 · C04 C7.9#1 server/services/active-execution-engine.ts:1178
absent input: config / book / verdict
PATH: F1 [config absent]: server/services/active-execution-engine.ts:1178 → E1 | F2 [config present, xStock venue pause]: server/services/active-execution-engine.ts:1183 → E2 | F3 [config present, book absent]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1204 false; server/services/active-execution-engine.ts:1213 no_book; server/services/active-execution-engine.ts:1214 → E5 | F4 [verdict absent, xStock tick absent]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1206 → E4 | F5 [verdict absent, asks cold or stale]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1214 → E5 | F6 [verdict absent, depth insufficient]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1219 → E7 | F7 [verdict absent, xStock bids cold]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1240 → E8 | F8 [verdict absent, hollow book]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1284 → E9 | F9 [verdict absent, implausible spread]: server/services/active-execution-engine.ts:1192 false; server/services/active-execution-engine.ts:1303 → E10 | F10 [verdict absent, all checks pass]: server/services/active-execution-engine.ts:1192 false → E11
- G1 (4 reads: A1 server/services/active-execution-engine.ts:1213, A2 server/services/active-execution-engine.ts:1218, A3 server/services/active-execution-engine.ts:1239, A4 server/services/active-execution-engine.ts:1316)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:1178
  fill ARM: none: not reached when config is absent; server/services/active-execution-engine.ts:1178 returns first
ANCHOR VERDICT: ___

## H031 · C04 C7.9#2 server/services/active-execution-engine.ts:8055
absent input: config / book / verdict
PATH: F1 [config absent or book absent, so the gate returns pass=false]: server/services/active-execution-engine.ts:8055 true → E1 | F2 [verdict absent, gate passes: xStock liveness fails]: server/services/active-execution-engine.ts:8055 false → E2 | F3 [verdict absent, gate passes: maker marketable, policy forbids]: server/services/active-execution-engine.ts:8055 false → E3 | F4 [verdict absent, gate passes: venue size too small]: server/services/active-execution-engine.ts:8055 false → E4 | F5 [verdict absent, gate passes: venue rejects]: server/services/active-execution-engine.ts:8055 false → E5 | F6 [verdict absent, gate passes: entry settings throw]: server/services/active-execution-engine.ts:8055 false → E6 | F7 [verdict absent, gate passes: maker limit inverted]: server/services/active-execution-engine.ts:8055 false → E7 | F8 [verdict absent, gate passes: maker economics refuse]: server/services/active-execution-engine.ts:8055 false → E8 | F9 [verdict absent, gate passes: depth stale at consumption]: server/services/active-execution-engine.ts:8055 false → E9 | F10 [verdict absent, gate passes: placer throws a non-fee error]: server/services/active-execution-engine.ts:8055 false → E10 | F11 [verdict absent, gate passes: fee unpriced]: server/services/active-execution-engine.ts:8055 false → E11 | F12 [verdict absent, gate passes: fill rejected]: server/services/active-execution-engine.ts:8055 false → E12 | F13 [verdict absent, gate passes: fill not filled]: server/services/active-execution-engine.ts:8055 false → E13 | F14 [verdict absent, gate passes: filled quantity 0]: server/services/active-execution-engine.ts:8055 false → E14 | F15 [verdict absent, gate passes: taker geometry inverted]: server/services/active-execution-engine.ts:8055 false → E15 | F16 [verdict absent, gate passes: entry window exceeded]: server/services/active-execution-engine.ts:8055 false → E16 | F17 [verdict absent, gate passes: rebased level refusal]: server/services/active-execution-engine.ts:8055 false → E17 | F18 [verdict absent, gate passes: taker economics refuse]: server/services/active-execution-engine.ts:8055 false → E18 | F19 [verdict absent, gate passes: duplicate position]: server/services/active-execution-engine.ts:8055 false → E19 | F21 [verdict absent, gate passes: paper engine stopped]: server/services/active-execution-engine.ts:8055 false → E21 | F22 [verdict absent, gate passes: create returns created=false]: server/services/active-execution-engine.ts:8055 false → E22 | F23 [verdict absent, gate passes: getMoneyHeld throws a non-refusal]: server/services/active-execution-engine.ts:8055 false → E23 | F24 [verdict absent, gate passes: open succeeds]: server/services/active-execution-engine.ts:8055 false → E24 | F25 [verdict absent, gate passes: throw after recordOpen]: server/services/active-execution-engine.ts:8055 false → E25 | F26 [verdict absent, gate passes: insert throws]: server/services/active-execution-engine.ts:8055 false → E26
SHAPE CENSUS (Langston 1585593704138407939): on the verdict-only shape the gate does not refuse (server/services/active-execution-engine.ts:1192). Tree-wide at the pin the only code reads of a snapshot verdict are server/services/active-execution-engine.ts:1192/:1194 (open gate) and :6044-:6050 (close path, another function; grep of `.verdict` over server/, tests excluded); server/services/execution/depth-source.ts is the producer. Nothing in executeSimulatedTrade reads it after the gate, so every read on this card is unaffected on that shape.
- G1 (102 reads: A1 server/services/active-execution-engine.ts:8082, A2 server/services/active-execution-engine.ts:8084, A3 server/services/active-execution-engine.ts:8111, A4 server/services/active-execution-engine.ts:8119, A5 server/services/active-execution-engine.ts:8121, A6 server/services/active-execution-engine.ts:8122, A7 server/services/active-execution-engine.ts:8131, A8 server/services/active-execution-engine.ts:8180, A9 server/services/active-execution-engine.ts:8185, A10 server/services/active-execution-engine.ts:8204, A11 server/services/active-execution-engine.ts:8205, A12 server/services/active-execution-engine.ts:8209, A13 server/services/active-execution-engine.ts:8253, A14 server/services/active-execution-engine.ts:8254, A15 server/services/active-execution-engine.ts:8266, A16 server/services/active-execution-engine.ts:8267, A17 server/services/active-execution-engine.ts:8291, A18 server/services/active-execution-engine.ts:8291, A19 server/services/active-execution-engine.ts:8294, A20 server/services/active-execution-engine.ts:8295, A21 server/services/active-execution-engine.ts:8297, A22 server/services/active-execution-engine.ts:8298, A23 server/services/active-execution-engine.ts:8303, A24 server/services/active-execution-engine.ts:8303, A25 server/services/active-execution-engine.ts:8304, A26 server/services/active-execution-engine.ts:8318, A27 server/services/active-execution-engine.ts:8320, A28 server/services/active-execution-engine.ts:8322, A29 server/services/active-execution-engine.ts:8323, A30 server/services/active-execution-engine.ts:8329, A31 server/services/active-execution-engine.ts:8330, A32 server/services/active-execution-engine.ts:8334, A33 server/services/active-execution-engine.ts:8335, A34 server/services/active-execution-engine.ts:8340, A35 server/services/active-execution-engine.ts:8341, A36 server/services/active-execution-engine.ts:8350, A37 server/services/active-execution-engine.ts:8354, A38 server/services/active-execution-engine.ts:8355, A39 server/services/active-execution-engine.ts:8360, A40 server/services/active-execution-engine.ts:8396, A41 server/services/active-execution-engine.ts:8399, A42 server/services/active-execution-engine.ts:8438, A43 server/services/active-execution-engine.ts:8444, A44 server/services/active-execution-engine.ts:8445, A45 server/services/active-execution-engine.ts:8456, A46 server/services/active-execution-engine.ts:8462, A47 server/services/active-execution-engine.ts:8465, A48 server/services/active-execution-engine.ts:8466, A49 server/services/active-execution-engine.ts:8476, A50 server/services/active-execution-engine.ts:8496, A51 server/services/active-execution-engine.ts:8497, A52 server/services/active-execution-engine.ts:8500, A53 server/services/active-execution-engine.ts:8507, A54 server/services/active-execution-engine.ts:8532, A55 server/services/active-execution-engine.ts:8557, A56 server/services/active-execution-engine.ts:8560, A57 server/services/active-execution-engine.ts:8562, A58 server/services/active-execution-engine.ts:8568, A59 server/services/active-execution-engine.ts:8590, A60 server/services/active-execution-engine.ts:8630, A61 server/services/active-execution-engine.ts:8631, A62 server/services/active-execution-engine.ts:8651, A63 server/services/active-execution-engine.ts:8671, A64 server/services/active-execution-engine.ts:8678, A65 server/services/active-execution-engine.ts:8703, A66 server/services/active-execution-engine.ts:8714, A67 server/services/active-execution-engine.ts:8717, A68 server/services/active-execution-engine.ts:8727, A69 server/services/active-execution-engine.ts:8766, A70 server/services/active-execution-engine.ts:8787, A71 server/services/active-execution-engine.ts:8795, A72 server/services/active-execution-engine.ts:8802, A73 server/services/active-execution-engine.ts:8804, A74 server/services/active-execution-engine.ts:8862, A75 server/services/active-execution-engine.ts:8863, A76 server/services/active-execution-engine.ts:8933, A77 server/services/active-execution-engine.ts:8937, A78 server/services/active-execution-engine.ts:8940, A79 server/services/active-execution-engine.ts:8950, A80 server/services/active-execution-engine.ts:9006, A81 server/services/active-execution-engine.ts:9016, A82 server/services/active-execution-engine.ts:9017, A83 server/services/active-execution-engine.ts:9019, A84 server/services/active-execution-engine.ts:9020, A85 server/services/active-execution-engine.ts:9025, A86 server/services/active-execution-engine.ts:9042, A87 server/services/active-execution-engine.ts:9064, A88 server/services/active-execution-engine.ts:9070, A89 server/services/active-execution-engine.ts:9073, A90 server/services/active-execution-engine.ts:9077, A91 server/services/active-execution-engine.ts:9087, A92 server/services/active-execution-engine.ts:9091, A93 server/services/active-execution-engine.ts:9112, A94 server/services/active-execution-engine.ts:9122, A95 server/services/active-execution-engine.ts:9137, A96 server/services/active-execution-engine.ts:9146, A97 server/services/active-execution-engine.ts:9146, A98 server/services/active-execution-engine.ts:9147, A99 server/services/active-execution-engine.ts:9158, A100 server/services/active-execution-engine.ts:9164, A101 server/services/active-execution-engine.ts:9168, A102 server/services/active-execution-engine.ts:9172)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:8055
  fill ARM: none: not reached; with config or book absent _gate.pass is false and server/services/active-execution-engine.ts:8055 returns DEPTH_GATE first; with only the verdict absent the gate does not refuse (server/services/active-execution-engine.ts:1192 `if (snapshot?.verdict && (` short-circuits) and this read is unaffected
ANCHOR VERDICT: ___

## H032 · C05 C8.5#1 server/services/active-execution-engine.ts:8586
absent input: signalType / patternType
PATH: F1 [field absent]: active-execution-engine.ts:8586 substitutes QUANT and patternType takes null, no line tests either afterwards; engine stopping: active-execution-engine.ts:8675 → E2 | F2 [field absent]: lost position race: active-execution-engine.ts:8932 → E3 | F3 [field absent]: money-held read throws something that is not a refusal: active-execution-engine.ts:9136 → E4 | F4 [field absent]: open succeeds: active-execution-engine.ts:9092 → E5 | F5 [field absent]: another throw after the open was recorded: active-execution-engine.ts:9161, active-execution-engine.ts:9162 → E6 | F6 [field absent]: a write before the open was recorded throws: active-execution-engine.ts:9161 → E7
- G1 (1 reads: A1 server/services/active-execution-engine.ts:8590)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: S: prints Type=QUANT and Pattern=N/A for the defaulted values
- G2 (2 reads: A2 server/services/active-execution-engine.ts:8704, A3 server/services/active-execution-engine.ts:8704)
  card ARRIVES: substituted value: active-execution-engine.ts:8586
  fill ARM: S: the closed-trade row stores signalType "QUANT" (patternType null) as if measured
- G3 (2 reads: A4 server/services/active-execution-engine.ts:8832, A5 server/services/active-execution-engine.ts:8832)
  card ARRIVES: substituted value: active-execution-engine.ts:8586
  fill ARM: S: the position row stores signalType "QUANT" (patternType null) as if measured
ANCHOR VERDICT: ___

## H033 · C05 C8.5#2 server/services/active-execution-engine.ts:8705
absent input: signalType / patternType
PATH: F1 [field absent]: active-execution-engine.ts:8705 writes the trade row with the substituted signal type and the pattern type as given; no line tests them; lost position race: active-execution-engine.ts:8932 → E1 | F2 [field absent]: money-held read throws something that is not a refusal: active-execution-engine.ts:9136 → E2 | F3 [field absent]: open succeeds: active-execution-engine.ts:9092 → E3 | F4 [field absent]: another throw after the open was recorded: active-execution-engine.ts:9161, active-execution-engine.ts:9162 → E4 | F5 [field absent]: a write before the open was recorded throws: active-execution-engine.ts:9161 → E5
- G1 (8 reads: A1 server/services/active-execution-engine.ts:8766, A16 server/services/active-execution-engine.ts:8933, A19 server/services/active-execution-engine.ts:8937, A22 server/services/active-execution-engine.ts:8950, A31 server/services/active-execution-engine.ts:9025, A49 server/services/active-execution-engine.ts:9064, A67 server/services/active-execution-engine.ts:9112, A72 server/services/active-execution-engine.ts:9158)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: only formats a log line; what it prints does not depend on signalType/patternType
- G2 (1 reads: A2 server/services/active-execution-engine.ts:8811)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (the write call itself), which does not depend on signalType/patternType
- G3 (10 reads: A3 server/services/active-execution-engine.ts:8819, A4 server/services/active-execution-engine.ts:8819, A34 server/services/active-execution-engine.ts:9034, A35 server/services/active-execution-engine.ts:9034, A45 server/services/active-execution-engine.ts:9056, A46 server/services/active-execution-engine.ts:9056, A53 server/services/active-execution-engine.ts:9083, A63 server/services/active-execution-engine.ts:9104, A70 server/services/active-execution-engine.ts:9121, A71 server/services/active-execution-engine.ts:9121)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses quantity, which does not depend on signalType/patternType
- G4 (8 reads: A5 server/services/active-execution-engine.ts:8820, A6 server/services/active-execution-engine.ts:8821, A14 server/services/active-execution-engine.ts:8868, A36 server/services/active-execution-engine.ts:9036, A42 server/services/active-execution-engine.ts:9053, A52 server/services/active-execution-engine.ts:9082, A57 server/services/active-execution-engine.ts:9094, A69 server/services/active-execution-engine.ts:9120)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice, which does not depend on signalType/patternType
- G5 (4 reads: A7 server/services/active-execution-engine.ts:8822, A43 server/services/active-execution-engine.ts:9054, A54 server/services/active-execution-engine.ts:9084, A58 server/services/active-execution-engine.ts:9095)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _carriedStop, which does not depend on signalType/patternType
- G6 (4 reads: A8 server/services/active-execution-engine.ts:8823, A44 server/services/active-execution-engine.ts:9055, A55 server/services/active-execution-engine.ts:9085, A59 server/services/active-execution-engine.ts:9096)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _carriedTarget, which does not depend on signalType/patternType
- G7 (3 reads: A9 server/services/active-execution-engine.ts:8829, A10 server/services/active-execution-engine.ts:8829, A48 server/services/active-execution-engine.ts:9059)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses entryFee, which does not depend on signalType/patternType
- G8 (2 reads: A11 server/services/active-execution-engine.ts:8831, A47 server/services/active-execution-engine.ts:9058)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses totalSlippage, which does not depend on signalType/patternType
- G9 (1 reads: A12 server/services/active-execution-engine.ts:8851)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _b72EntryFeeRate, which does not depend on signalType/patternType
- G10 (7 reads: A13 server/services/active-execution-engine.ts:8867, A33 server/services/active-execution-engine.ts:9031, A38 server/services/active-execution-engine.ts:9047, A51 server/services/active-execution-engine.ts:9078, A56 server/services/active-execution-engine.ts:9092, A64 server/services/active-execution-engine.ts:9108, A68 server/services/active-execution-engine.ts:9117)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.id, which does not depend on signalType/patternType
- G11 (1 reads: A15 server/services/active-execution-engine.ts:8924)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.calibrationEpoch, which does not depend on signalType/patternType
- G12 (2 reads: A17 server/services/active-execution-engine.ts:8935, A18 server/services/active-execution-engine.ts:8935)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage and trade.id (orphan delete), which does not depend on signalType/patternType
- G13 (2 reads: A20 server/services/active-execution-engine.ts:8940, A21 server/services/active-execution-engine.ts:8941)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.id in the refusal reason, which does not depend on signalType/patternType
- G14 (2 reads: A23 server/services/active-execution-engine.ts:8952, A24 server/services/active-execution-engine.ts:8952)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses openPosition and trade.id (maker placement receipt), which does not depend on signalType/patternType
- G15 (6 reads: A25 server/services/active-execution-engine.ts:8995, A26 server/services/active-execution-engine.ts:8995, A27 server/services/active-execution-engine.ts:8995, A39 server/services/active-execution-engine.ts:9050, A40 server/services/active-execution-engine.ts:9050, A41 server/services/active-execution-engine.ts:9050)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice / _carriedStop / _carriedTarget, which does not depend on signalType/patternType
- G16 (2 reads: A28 server/services/active-execution-engine.ts:9003, A29 server/services/active-execution-engine.ts:9003)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses totalSlippage and entryFee, which does not depend on signalType/patternType
- G17 (1 reads: A30 server/services/active-execution-engine.ts:9024)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice (price-cache seed), which does not depend on signalType/patternType
- G18 (1 reads: A32 server/services/active-execution-engine.ts:9029)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (read of open positions), which does not depend on signalType/patternType
- G19 (1 reads: A37 server/services/active-execution-engine.ts:9046)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (trade-log write), which does not depend on signalType/patternType
- G20 (1 reads: A50 server/services/active-execution-engine.ts:9068)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (consume the RTB signal), which does not depend on signalType/patternType
- G21 (3 reads: A60 server/services/active-execution-engine.ts:9103, A61 server/services/active-execution-engine.ts:9103, A62 server/services/active-execution-engine.ts:9103)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses quantity, actualEntryPrice and _carriedStop, which does not depend on signalType/patternType
- G22 (2 reads: A65 server/services/active-execution-engine.ts:9109, A66 server/services/active-execution-engine.ts:9109)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.id and actualEntryPrice, which does not depend on signalType/patternType
- G23 (1 reads: A73 server/services/active-execution-engine.ts:9160)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.id in the success return, which does not depend on signalType/patternType
ANCHOR VERDICT: ___

## H034 · C05 C8.5#3 server/services/active-execution-engine.ts:8833
absent input: signalType / patternType
PATH: F1 [field absent]: active-execution-engine.ts:8833 writes the position row with the substituted signal type and the pattern type as given; no line tests them; lost position race: active-execution-engine.ts:8932 → E1 | F2 [field absent]: money-held read throws something that is not a refusal: active-execution-engine.ts:9136 → E2 | F3 [field absent]: open succeeds: active-execution-engine.ts:9092 → E3 | F4 [field absent]: another throw after the open was recorded: active-execution-engine.ts:9161, active-execution-engine.ts:9162 → E4 | F5 [field absent]: a write before the open was recorded throws: active-execution-engine.ts:9161 → E5
- G1 (1 reads: A1 server/services/active-execution-engine.ts:8932)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _posCreated (race branch), which does not depend on signalType/patternType
- G2 (1 reads: A2 server/services/active-execution-engine.ts:8935)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage and trade.id (orphan delete), which does not depend on signalType/patternType
- G3 (3 reads: A3 server/services/active-execution-engine.ts:8950, A12 server/services/active-execution-engine.ts:9025, A45 server/services/active-execution-engine.ts:9158)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: only formats a log line; what it prints does not depend on signalType/patternType
- G4 (2 reads: A4 server/services/active-execution-engine.ts:8952, A5 server/services/active-execution-engine.ts:8952)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses openPosition and trade.id (maker placement receipt), which does not depend on signalType/patternType
- G5 (6 reads: A6 server/services/active-execution-engine.ts:8995, A7 server/services/active-execution-engine.ts:8995, A8 server/services/active-execution-engine.ts:8995, A19 server/services/active-execution-engine.ts:9050, A20 server/services/active-execution-engine.ts:9050, A21 server/services/active-execution-engine.ts:9050)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice / _carriedStop / _carriedTarget, which does not depend on signalType/patternType
- G6 (2 reads: A9 server/services/active-execution-engine.ts:9003, A10 server/services/active-execution-engine.ts:9003)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses totalSlippage and entryFee, which does not depend on signalType/patternType
- G7 (1 reads: A11 server/services/active-execution-engine.ts:9024)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice (price-cache seed), which does not depend on signalType/patternType
- G8 (1 reads: A13 server/services/active-execution-engine.ts:9029)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (read of open positions), which does not depend on signalType/patternType
- G9 (1 reads: A14 server/services/active-execution-engine.ts:9032)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses openPosition.id, which does not depend on signalType/patternType
- G10 (8 reads: A15 server/services/active-execution-engine.ts:9034, A16 server/services/active-execution-engine.ts:9034, A25 server/services/active-execution-engine.ts:9056, A26 server/services/active-execution-engine.ts:9056, A31 server/services/active-execution-engine.ts:9083, A40 server/services/active-execution-engine.ts:9104, A43 server/services/active-execution-engine.ts:9121, A44 server/services/active-execution-engine.ts:9121)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses quantity, which does not depend on signalType/patternType
- G11 (5 reads: A17 server/services/active-execution-engine.ts:9036, A22 server/services/active-execution-engine.ts:9053, A30 server/services/active-execution-engine.ts:9082, A34 server/services/active-execution-engine.ts:9094, A42 server/services/active-execution-engine.ts:9120)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses actualEntryPrice, which does not depend on signalType/patternType
- G12 (1 reads: A18 server/services/active-execution-engine.ts:9046)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (trade-log write), which does not depend on signalType/patternType
- G13 (3 reads: A23 server/services/active-execution-engine.ts:9054, A32 server/services/active-execution-engine.ts:9084, A35 server/services/active-execution-engine.ts:9095)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _carriedStop, which does not depend on signalType/patternType
- G14 (3 reads: A24 server/services/active-execution-engine.ts:9055, A33 server/services/active-execution-engine.ts:9085, A36 server/services/active-execution-engine.ts:9096)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses _carriedTarget, which does not depend on signalType/patternType
- G15 (1 reads: A27 server/services/active-execution-engine.ts:9058)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses totalSlippage, which does not depend on signalType/patternType
- G16 (1 reads: A28 server/services/active-execution-engine.ts:9059)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses entryFee, which does not depend on signalType/patternType
- G17 (1 reads: A29 server/services/active-execution-engine.ts:9068)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses storage (consume the RTB signal), which does not depend on signalType/patternType
- G18 (3 reads: A37 server/services/active-execution-engine.ts:9103, A38 server/services/active-execution-engine.ts:9103, A39 server/services/active-execution-engine.ts:9103)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses quantity, actualEntryPrice and _carriedStop, which does not depend on signalType/patternType
- G19 (1 reads: A41 server/services/active-execution-engine.ts:9109)
  card ARRIVES: unaffected: reads a value the absent input does not feed, or only formats a log line
  fill ARM: none: this read uses trade.id and actualEntryPrice, which does not depend on signalType/patternType
ANCHOR VERDICT: ___

## H035 · C06 C10.3#1 server/services/active-execution-engine.ts:6072
absent input: bids, flatten or outage
PATH: F1 [stopped-engine flatten]: active-execution-engine.ts:6036 (depth read gives null or no bids), active-execution-engine.ts:6048 (refusal skipped on flatten), active-execution-engine.ts:6072 (reference = exitPrice), order-placer.ts:132 (walk skipped), order-placer.ts:136 true, order-placer.ts:137 (price = reference less penalty), order-placer.ts:138, active-execution-engine.ts:6086 (walked-book flag false), active-execution-engine.ts:6087 (no raw quote, short-circuits), active-execution-engine.ts:6094 (status filled, not taken), active-execution-engine.ts:6104, active-execution-engine.ts:6151 (arm synthetic_reference) → E11 | F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6034 (snapshot null), active-execution-engine.ts:6072 (reference = captured price), order-placer.ts:132, order-placer.ts:136, order-placer.ts:137, order-placer.ts:138, active-execution-engine.ts:6086, active-execution-engine.ts:6087, active-execution-engine.ts:6094, active-execution-engine.ts:6104, active-execution-engine.ts:6145 false, active-execution-engine.ts:6148 → E11 | F3 [second input: closeOrder throws FeeUnpricedError]: active-execution-engine.ts:6075 → E2 | F4 [second input: closeOrder throws any other error]: active-execution-engine.ts:6075 → E1 | F5 [second input: placer rejects (reference not positive, bad quantity or no depth config)]: order-placer.ts:146, active-execution-engine.ts:6094, active-execution-engine.ts:6100, active-execution-engine.ts:6101 → E4 | F6 [second input: guarded xStock close, record unresolved and position gone on re-read]: active-execution-engine.ts:6214 → E6 | F7 [second input: open record not exactly one]: active-execution-engine.ts:6213, active-execution-engine.ts:6215 → E7 | F8 [second input: entry cost in neither position nor record]: active-execution-engine.ts:6233 → E8 | F9 [second input: guarded commit refused]: active-execution-engine.ts:6628 → E9 | F10 [second input: crypto record already closed by another writer]: active-execution-engine.ts:6642 → E10
- G1 (2 reads: A1 server/services/active-execution-engine.ts:6087, A2 server/services/active-execution-engine.ts:6087)
  card ARRIVES: not reached: active-execution-engine.ts:6087
  fill ARM: none: rawExitFill is null on a flatten or outage close (set only by paperXstockExitQuote), so the test is false
- G2 (2 reads: A3 server/services/active-execution-engine.ts:6088, A4 server/services/active-execution-engine.ts:6088)
  card ARRIVES: not reached: active-execution-engine.ts:6087
  fill ARM: none: second line of the rawExitFill test; rawExitFill is null here
- G3 (3 reads: A5 server/services/active-execution-engine.ts:6089, A6 server/services/active-execution-engine.ts:6089, A7 server/services/active-execution-engine.ts:6090)
  card ARRIVES: not reached: active-execution-engine.ts:6087
  fill ARM: none: rawExitFill test; rawExitFill is null here
- G4 (1 reads: A8 server/services/active-execution-engine.ts:6094)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: none: the fill is status filled off the reference price, so the non-filled arm is not entered
- G5 (6 reads: A9 server/services/active-execution-engine.ts:6100, A10 server/services/active-execution-engine.ts:6100, A11 server/services/active-execution-engine.ts:6100, A12 server/services/active-execution-engine.ts:6101, A13 server/services/active-execution-engine.ts:6101, A14 server/services/active-execution-engine.ts:6101)
  card ARRIVES: not reached: active-execution-engine.ts:6094
  fill ARM: none: inside the non-filled arm, not entered
- G6 (1 reads: A15 server/services/active-execution-engine.ts:6104)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: S: actualExitPrice is the reference price worsened by the penalty, not a bid
- G7 (1 reads: A16 server/services/active-execution-engine.ts:6105)
  card ARRIVES: typed negative: order-placer.ts:138
  fill ARM: S: _fillSplit is the cold_reference split (walked 0, extrapolated = quantity)
- G8 (1 reads: A17 server/services/active-execution-engine.ts:6106)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: S: exit fee computed on the reference fill
- G9 (1 reads: A18 server/services/active-execution-engine.ts:6107)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: S: exit slippage computed against the reference fill
ANCHOR VERDICT: ___

## H036 · C06 C10.3#2 server/services/active-execution-engine.ts:6140
absent input: bids, flatten or outage
PATH: F1 [stopped-engine flatten with no bids]: active-execution-engine.ts:6086 (walked-book flag false), active-execution-engine.ts:6140, active-execution-engine.ts:6151 true, active-execution-engine.ts:6152, active-execution-engine.ts:6153 → E7 | F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6086, active-execution-engine.ts:6140, active-execution-engine.ts:6145 false, active-execution-engine.ts:6148, active-execution-engine.ts:6149 → E7 | F3 [second input: guarded close, record unresolved and position gone]: active-execution-engine.ts:6214 → E2 | F4 [second input: open record not exactly one]: active-execution-engine.ts:6213, active-execution-engine.ts:6215 → E3 | F5 [second input: entry cost in neither]: active-execution-engine.ts:6233 → E4 | F6 [second input: guarded commit refused]: active-execution-engine.ts:6628 → E5 | F7 [second input: crypto record already closed]: active-execution-engine.ts:6642 → E6
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6149)
  card ARRIVES: typed negative: active-execution-engine.ts:6086
  fill ARM: S: on an outage close with no bids, _learnExcluded is set true (walked and warm not met)
- G2 (1 reads: A2 server/services/active-execution-engine.ts:6153)
  card ARRIVES: typed negative: active-execution-engine.ts:6086
  fill ARM: S: on a flatten with no bids (book not walked) _learnExcluded is set true
- G3 (1 reads: A3 server/services/active-execution-engine.ts:6186)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: the walk_above_reference branch is not reached; the no-walk arm :6150 is taken
- G4 (1 reads: A4 server/services/active-execution-engine.ts:6738)
  card ARRIVES: typed negative: active-execution-engine.ts:6153
  fill ARM: R: outcome-feedback update skipped because _learnExcluded is true; else arm logs (:6778)
ANCHOR VERDICT: ___

## H037 · C06 C10.3#3 server/services/active-execution-engine.ts:6146
absent input: bids, flatten or outage
PATH: F1 [stopped-engine flatten with no bids]: active-execution-engine.ts:6086 (walked-book flag false), active-execution-engine.ts:6146 (site, reached only with a warm walked book), active-execution-engine.ts:6151 true, active-execution-engine.ts:6152, active-execution-engine.ts:6153 → E7 | F2 [outage recovery booking with no captured book]: active-execution-engine.ts:6086, active-execution-engine.ts:6146 (site, reached only with a warm walked book), active-execution-engine.ts:6145 false, active-execution-engine.ts:6148, active-execution-engine.ts:6149 → E7 | F3 [second input: guarded close, record unresolved and position gone]: active-execution-engine.ts:6214 → E2 | F4 [second input: open record not exactly one]: active-execution-engine.ts:6213, active-execution-engine.ts:6215 → E3 | F5 [second input: entry cost in neither]: active-execution-engine.ts:6233 → E4 | F6 [second input: guarded commit refused]: active-execution-engine.ts:6628 → E5 | F7 [second input: crypto record already closed]: active-execution-engine.ts:6642 → E6
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6148)
  card ARRIVES: typed negative: active-execution-engine.ts:6086
  fill ARM: S: outage close with no bids records arm outage_capture_unwarm instead of walk
- G2 (1 reads: A2 server/services/active-execution-engine.ts:6152)
  card ARRIVES: typed negative: active-execution-engine.ts:6086
  fill ARM: S: flatten with no bids records arm synthetic_reference
- G3 (1 reads: A3 server/services/active-execution-engine.ts:6155)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: the warm-walk arm is not reached; :6150 is taken
- G4 (1 reads: A4 server/services/active-execution-engine.ts:6175)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: witness-vouching arm sits in the else branch not reached
- G5 (1 reads: A5 server/services/active-execution-engine.ts:6179)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: witness-vouching arm not reached
- G6 (1 reads: A6 server/services/active-execution-engine.ts:6181)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: walkAboveReference gate not reached
- G7 (1 reads: A7 server/services/active-execution-engine.ts:6185)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: flatten_walk_diverged arm not reached
- G8 (1 reads: A8 server/services/active-execution-engine.ts:6197)
  card ARRIVES: not reached: active-execution-engine.ts:6151
  fill ARM: none: walk_yield arm not reached
- G9 (1 reads: A9 server/services/active-execution-engine.ts:6202)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: S: the FILL_DEPTH_AGE log records the substituted arm
- G10 (1 reads: A10 server/services/active-execution-engine.ts:6576)
  card ARRIVES: typed negative: active-execution-engine.ts:6152
  fill ARM: S: the row carries the substituted arm (synthetic_reference or outage_capture_unwarm)
ANCHOR VERDICT: ___

## H038 · C06 C10.3#4 server/services/execution/order-placer.ts:136
absent input: bids, flatten or outage
PATH: F1 [flatten or outage, reference supplied]: order-placer.ts:132 (bids absent or empty, walk skipped), order-placer.ts:136 true, order-placer.ts:137, order-placer.ts:138, order-placer.ts:139 warns → E2 | F2 [second input: reference not a positive number]: order-placer.ts:132, order-placer.ts:136 false, order-placer.ts:143 → E1
- G1 (1 reads: A1 server/services/execution/order-placer.ts:152)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: S: fee and slippage are computed on the reference fill price, not a walked price
- G2 (1 reads: A2 server/services/execution/order-placer.ts:155)
  card ARRIVES: substituted value: order-placer.ts:137
  fill ARM: S: returns status filled with a reference price and cold_reference split
- G3 (1 reads: A3 server/services/execution/order-placer.ts:155)
  card ARRIVES: typed negative: order-placer.ts:138
  fill ARM: S: returns status filled with a reference price and cold_reference split
ANCHOR VERDICT: ___

## H039 · C06 C10.5#1 server/services/active-execution-engine.ts:5989
absent input: depth config / fee
PATH: active-execution-engine.ts:5986 (maker rate read throws on an unpriceable class), active-execution-engine.ts:5987 catches it, active-execution-engine.ts:5989 logs, active-execution-engine.ts:5990 counts a fee_unpriced refusal, active-execution-engine.ts:5991 returns → E1 (depth config is not read on the maker leg)
- G1 (30 reads: A1 server/services/active-execution-engine.ts:5998, A2 server/services/active-execution-engine.ts:6016, A3 server/services/active-execution-engine.ts:6046, A4 server/services/active-execution-engine.ts:6049, A5 server/services/active-execution-engine.ts:6076, A6 server/services/active-execution-engine.ts:6091, A7 server/services/active-execution-engine.ts:6100, A8 server/services/active-execution-engine.ts:6176, A9 server/services/active-execution-engine.ts:6193, A10 server/services/active-execution-engine.ts:6202, A11 server/services/active-execution-engine.ts:6285, A12 server/services/active-execution-engine.ts:6302, A13 server/services/active-execution-engine.ts:6643, A14 server/services/active-execution-engine.ts:6693, A15 server/services/active-execution-engine.ts:6695, A16 server/services/active-execution-engine.ts:6712, A17 server/services/active-execution-engine.ts:6777, A18 server/services/active-execution-engine.ts:6782, A19 server/services/active-execution-engine.ts:6805, A20 server/services/active-execution-engine.ts:6812, A21 server/services/active-execution-engine.ts:6822, A22 server/services/active-execution-engine.ts:6823, A23 server/services/active-execution-engine.ts:6825, A24 server/services/active-execution-engine.ts:6828, A25 server/services/active-execution-engine.ts:6829, A26 server/services/active-execution-engine.ts:6833, A27 server/services/active-execution-engine.ts:6872, A28 server/services/active-execution-engine.ts:6876, A29 server/services/active-execution-engine.ts:6916, A30 server/services/active-execution-engine.ts:6952)
  card ARRIVES: not reached: active-execution-engine.ts:5991
  fill ARM: none: unreachable: the unpriced maker fee returns at :5991 before this line
ANCHOR VERDICT: ___

## H040 · C06 C10.5#2 server/services/active-execution-engine.ts:6076
absent input: depth config / fee
PATH: F1 [the fee model cannot price the class]: active-execution-engine.ts:6063 closeOrder, order-placer.ts:153 (feePercentFor throws), active-execution-engine.ts:6075 (FeeUnpricedError, so not rethrown), active-execution-engine.ts:6076 logs, active-execution-engine.ts:6077, active-execution-engine.ts:6078 returns → E1 | F2 [depth config absent]: order-placer.ts:126, order-placer.ts:130 (rejected no_depth_config), active-execution-engine.ts:6081 (no warmth assessment), active-execution-engine.ts:6094, active-execution-engine.ts:6100, active-execution-engine.ts:6101, active-execution-engine.ts:6102 → E3 | F3 [depth config absent on a raw-quote replay close]: order-placer.ts:130, active-execution-engine.ts:6087, active-execution-engine.ts:6091, active-execution-engine.ts:6092 → E2
- G1 (25 reads: A1 server/services/active-execution-engine.ts:6091, A2 server/services/active-execution-engine.ts:6100, A3 server/services/active-execution-engine.ts:6176, A4 server/services/active-execution-engine.ts:6193, A5 server/services/active-execution-engine.ts:6202, A6 server/services/active-execution-engine.ts:6285, A7 server/services/active-execution-engine.ts:6302, A8 server/services/active-execution-engine.ts:6643, A9 server/services/active-execution-engine.ts:6693, A10 server/services/active-execution-engine.ts:6695, A11 server/services/active-execution-engine.ts:6712, A12 server/services/active-execution-engine.ts:6777, A13 server/services/active-execution-engine.ts:6782, A14 server/services/active-execution-engine.ts:6805, A15 server/services/active-execution-engine.ts:6812, A16 server/services/active-execution-engine.ts:6822, A17 server/services/active-execution-engine.ts:6823, A18 server/services/active-execution-engine.ts:6825, A19 server/services/active-execution-engine.ts:6828, A20 server/services/active-execution-engine.ts:6829, A21 server/services/active-execution-engine.ts:6833, A22 server/services/active-execution-engine.ts:6872, A23 server/services/active-execution-engine.ts:6876, A24 server/services/active-execution-engine.ts:6916, A25 server/services/active-execution-engine.ts:6952)
  card ARRIVES: not reached: active-execution-engine.ts:6078
  fill ARM: none: unreachable: the fee catch returns at :6078 before this line
ANCHOR VERDICT: ___

## H041 · C06 C10.5#3 server/services/execution/order-placer.ts:126
absent input: depth config / fee
PATH: order-placer.ts:126 (penaltyBps not a number), order-placer.ts:127 logs, order-placer.ts:130 returns the typed rejection → E1 (the fee rate is not read before this return)
- G1 (5 reads: A1 server/services/execution/order-placer.ts:133, A2 server/services/execution/order-placer.ts:137, A3 server/services/execution/order-placer.ts:139, A4 server/services/execution/order-placer.ts:140, A5 server/services/execution/order-placer.ts:143)
  card ARRIVES: not reached: order-placer.ts:130
  fill ARM: none: unreachable: closeOrder returns rejected at order-placer.ts:130 before this line
ANCHOR VERDICT: ___

## H042 · C06 C10.6#1 server/services/active-execution-engine.ts:6227
absent input: entry fee / slippage
PATH: F1 [position lacks the value, open record holds it]: active-execution-engine.ts:6228, active-execution-engine.ts:6229, active-execution-engine.ts:6231 (fee fallback), active-execution-engine.ts:6232 (slippage fallback), active-execution-engine.ts:6233 false, active-execution-engine.ts:6237 warns (crypto) → E4 | F2 [neither holds a usable value]: active-execution-engine.ts:6228, active-execution-engine.ts:6229, active-execution-engine.ts:6231, active-execution-engine.ts:6232, active-execution-engine.ts:6233 true, active-execution-engine.ts:6234 → E1 | F3 [second input: record holds it, guarded commit refused]: active-execution-engine.ts:6628 → E2 | F4 [second input: record holds it, crypto record already closed]: active-execution-engine.ts:6642 → E3
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6228)
  card ARRIVES: raw absence: active-execution-engine.ts:6228
  fill ARM: S: a null position entry fee becomes NaN, which sends it to the record fallback :6231
- G2 (1 reads: A2 server/services/active-execution-engine.ts:6229)
  card ARRIVES: raw absence: active-execution-engine.ts:6229
  fill ARM: S: a null position entry slippage becomes NaN, which sends it to the record fallback :6232
- G3 (1 reads: A3 server/services/active-execution-engine.ts:6231)
  card ARRIVES: raw absence: active-execution-engine.ts:6231
  fill ARM: S: the open record fees value replaces the missing entry fee and is noted in _fromRecord (if the record lacks it too, :6233 refuses)
- G4 (1 reads: A4 server/services/active-execution-engine.ts:6231)
  card ARRIVES: substituted value: active-execution-engine.ts:6231
  fill ARM: S: the open record fees value replaces the missing entry fee and is noted in _fromRecord (if the record lacks it too, :6233 refuses)
- G5 (1 reads: A5 server/services/active-execution-engine.ts:6232)
  card ARRIVES: raw absence: active-execution-engine.ts:6232
  fill ARM: S: the open record slippage value replaces the missing entry slippage and is noted in _fromRecord (else :6233 refuses)
- G6 (1 reads: A6 server/services/active-execution-engine.ts:6232)
  card ARRIVES: substituted value: active-execution-engine.ts:6232
  fill ARM: S: the open record slippage value replaces the missing entry slippage and is noted in _fromRecord (else :6233 refuses)
ANCHOR VERDICT: ___

## H043 · C06 C10.12#1 server/services/trade-safety.ts:246
absent input: guardrail row or value
PATH: F1 [guardrails row missing]: trade-safety.ts:245, trade-safety.ts:246 true, trade-safety.ts:248 logs the check, trade-safety.ts:255 returns ok → E1 | F2 [row present, symbolCooldownMinutes null or undefined]: trade-safety.ts:246 true on the value test, trade-safety.ts:255 → E1 | F3 [the guardrail read throws]: trade-safety.ts:245, trade-safety.ts:333 catch, trade-safety.ts:339 logs → E6
- G1 (6 reads: A1 server/services/trade-safety.ts:258, A2 server/services/trade-safety.ts:261, A3 server/services/trade-safety.ts:288, A4 server/services/trade-safety.ts:305, A5 server/services/trade-safety.ts:313, A6 server/services/trade-safety.ts:323)
  card ARRIVES: not reached: trade-safety.ts:255
  fill ARM: none: returns ok:true at :255 before this line
ANCHOR VERDICT: ___

## H044 · C06 C10.12#2 server/services/trade-safety.ts:280
absent input: guardrail row or value
PATH: trade-safety.ts:245 (the guardrail read throws), trade-safety.ts:333 catch, trade-safety.ts:339 logs → E4 (a missing row or null value returns at trade-safety.ts:246 before this site, which is not a listed exit)
- G1 (9 reads: A1 server/services/trade-safety.ts:283, A2 server/services/trade-safety.ts:283, A3 server/services/trade-safety.ts:290, A4 server/services/trade-safety.ts:302, A5 server/services/trade-safety.ts:302, A6 server/services/trade-safety.ts:307, A7 server/services/trade-safety.ts:313, A8 server/services/trade-safety.ts:318, A9 server/services/trade-safety.ts:325)
  card ARRIVES: not reached: trade-safety.ts:245
  fill ARM: none: not reached: an absent guardrails row or value returns at :255 (assumed absent input)
- G2 (2 reads: A10 server/services/trade-safety.ts:339, A11 server/services/trade-safety.ts:339)
  card ARRIVES: unaffected: only formats a log line; trade.symbol does not depend on the guardrail input
  fill ARM: none: not reached: an absent guardrails row or value returns at :255 (assumed absent input)
ANCHOR VERDICT: ___

## H045 · C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849
absent input: ATR, bars, sector
PATH: F1 [too few bars, DBS pass]: scanner.ts:848 (empty array when the symbol has none), scanner.ts:849 → E1 | F2 [ATR zero, DBS pass]: scanner.ts:850, scanner.ts:851 → E2 | F3 [sector missing, DBS pass]: scanner.ts:855, scanner.ts:859 → E3 | F4 [too few bars, eval pass]: scanner.ts:911, scanner.ts:912, scanner.ts:913, scanner.ts:914 → E4 | F5 [ATR or sector absent, eval pass, last close unusable, a second input]: scanner.ts:924 → E5 | F6 [ATR or sector absent, symbol evaluated without DBS]: scanner.ts:941 (no dbsBySymbol entry), scanner.ts:949 → E6
- G1 (5 reads: A1 server/asset_classes/xstock_spot/scanner.ts:850, A2 server/asset_classes/xstock_spot/scanner.ts:862, A3 server/asset_classes/xstock_spot/scanner.ts:864, A4 server/asset_classes/xstock_spot/scanner.ts:878, A5 server/asset_classes/xstock_spot/scanner.ts:878)
  card ARRIVES: not reached: scanner.ts:849
  fill ARM: none: a short-bar symbol is skipped at :849 before this line
- G2 (1 reads: A6 server/asset_classes/xstock_spot/scanner.ts:911)
  card ARRIVES: substituted value: scanner.ts:911
  fill ARM: S: missing bars read as an empty array
- G3 (1 reads: A7 server/asset_classes/xstock_spot/scanner.ts:912)
  card ARRIVES: substituted value: scanner.ts:911
  fill ARM: R: short history skips the pair and counts insufficientHistory
- G4 (1 reads: A8 server/asset_classes/xstock_spot/scanner.ts:912)
  card ARRIVES: unaffected: the bar floor is a per-cycle constant that does not depend on this symbol
  fill ARM: R: short history skips the pair and counts insufficientHistory
- G5 (3 reads: A9 server/asset_classes/xstock_spot/scanner.ts:922, A10 server/asset_classes/xstock_spot/scanner.ts:922, A11 server/asset_classes/xstock_spot/scanner.ts:948)
  card ARRIVES: not reached: scanner.ts:914
  fill ARM: none: the pair is skipped at :914 (continue) before this line
ANCHOR VERDICT: ___

## H046 · C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929
absent input: spread / depth
PATH: scanner.ts:928, scanner.ts:929 puts -1 in place of the missing spread, scanner.ts:949 passes it on, eval-cycle.ts:381 hands it to the filter, global-filter.ts:180 skips the spread gate when it is below zero → E1
- G1 (1 reads: A1 server/asset_classes/xstock_spot/scanner.ts:949)
  card ARRIVES: substituted value: scanner.ts:929
  fill ARM: S: passes spread -1, so the max-spread checks are skipped (global-filter.ts:180, pattern-filter.ts:267)
ANCHOR VERDICT: ___

## H047 · C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945
absent input: spread / depth
PATH: scanner.ts:944, scanner.ts:945 puts -1 in place of the missing ask depth, scanner.ts:950 passes it on, global-filter.ts:137 (two-way depth -1, depth gate skipped), imf-evaluator.ts:116 (depth LQ not computable), eval-cycle.ts:1464 omits the field on the opened record → E1
- G1 (1 reads: A1 server/asset_classes/xstock_spot/scanner.ts:950)
  card ARRIVES: substituted value: scanner.ts:945
  fill ARM: S: passes depth -1, so the min-depth gate and depth LQ are skipped (global-filter.ts:139, imf-evaluator.ts:116)
ANCHOR VERDICT: ___

## H048 · C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577
absent input: DNA fields
PATH: F1 [the site tests only bestDetectedPattern, the missing fields are filled inside the object; pattern detected with fields missing, detect throws]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E1 | F2 [pattern detected with fields missing, then detect returns null]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E2 | F3 [pattern detected with fields missing, then duplicate setup]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E3 | F4 [pattern detected with fields missing, then normalizer validity drop]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E4 | F5 [pattern detected with fields missing, then kernel call throws]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E5 | F6 [pattern detected with fields missing, then fill policy refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E6 | F7 [pattern detected with fields missing, then EV at or below the floor]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E7 | F8 [pattern detected with fields missing, then pre-open gate refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E8 | F9 [pattern detected with fields missing, then marketable maker dropped]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E9 | F10 [pattern detected with fields missing, then taker with no ask]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E10 | F11 [pattern detected with fields missing, then taker ask size short or unknown]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E11 | F12 [pattern detected with fields missing, then booked price inverts the trade]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E12 | F13 [pattern detected with fields missing, then entry window refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E13 | F14 [pattern detected with fields missing, then level re-base refuses]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E14 | F15 [pattern detected with fields missing, then stop too close at fill]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E15 | F16 [pattern detected with fields missing, then booked price cannot size]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E16 | F17 [pattern detected with fields missing, then run to the end]: eval-cycle.ts:571 → eval-cycle.ts:577 (lines 577-585 fill missing fields through `??`; 586-589 pass undefined) → eval-cycle.ts:606 → E17 | F18 [second shape, no pattern at all, so no fields; the detect returns null]: eval-cycle.ts:571 (no detected pattern, stratPatternInput is null) → eval-cycle.ts:606 → E2
- G1 (1 reads: A1 server/asset_classes/xstock_spot/eval-cycle.ts:606)
  card ARRIVES: substituted value: eval-cycle.ts:577
  fill ARM: S: pattern DNA fields absent from the detected pattern are replaced by candle-derived values or constants (server/asset_classes/xstock_spot/eval-cycle.ts:573-583: parentHigh/Low, compressionRatio 0.5, pinbarLow, engulfingLow, engulfRatio 1.0, hasGap false, recoveryRatio 0); aPoint/bPoint/cPoint stay undefined (:584-587). Assumed absent input = the metadata DNA fields; with no pattern at all the input is null (:589)
ANCHOR VERDICT: ___

## H049 · C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777
absent input: ATR
PATH: F1 [valid geometry and rr at or above the minimum]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:116 → signal-target-normalizer.ts:119 (invalid_atr) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:790 → E1 | F2 [rr below the minimum, then kernel call throws]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E2 | F3 [rr below the minimum, then fill policy refuses]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E3 | F4 [rr below the minimum, then EV at or below the floor]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E4 | F5 [rr below the minimum, then pre-open gate refuses]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E5 | F6 [rr below the minimum, then marketable maker dropped]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E6 | F7 [rr below the minimum, then taker with no ask]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E7 | F8 [rr below the minimum, then taker ask size short or unknown]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E8 | F9 [rr below the minimum, then booked price inverts the trade]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E9 | F10 [rr below the minimum, then entry window refuses]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E10 | F11 [rr below the minimum, then level re-base refuses]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E11 | F12 [rr below the minimum, then stop too close at fill]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E12 | F13 [rr below the minimum, then booked price cannot size]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E13 | F14 [rr below the minimum, then run to the end]: eval-cycle.ts:774 → signal-target-normalizer.ts:109 (atr greater than 0 is false, so atrsToTarget is infinite) → signal-target-normalizer.ts:111 → signal-target-normalizer.ts:113 (rr_below_min returned first) → eval-cycle.ts:780 → eval-cycle.ts:782 → eval-cycle.ts:783 → eval-cycle.ts:786 → E14
- G1 (1 reads: A1 server/asset_classes/xstock_spot/eval-cycle.ts:782)
  card ARRIVES: typed negative: signal-target-normalizer.ts:119
  fill ARM: R: with geometry and RR ok, absent ATR gives ok:false reason invalid_atr (server/core/calculations/signal-target-normalizer.ts:116-119) so this branch is taken and drops; if RR is below minimum the reason is rr_below_min instead (:111-113) and is tagged
- G2 (2 reads: A2 server/asset_classes/xstock_spot/eval-cycle.ts:783, A3 server/asset_classes/xstock_spot/eval-cycle.ts:783)
  card ARRIVES: typed negative: signal-target-normalizer.ts:119
  fill ARM: R: for invalid_atr this condition is false, so the validity-drop else branch runs
- G3 (3 reads: A4 server/asset_classes/xstock_spot/eval-cycle.ts:786, A5 server/asset_classes/xstock_spot/eval-cycle.ts:787, A6 server/asset_classes/xstock_spot/eval-cycle.ts:787)
  card ARRIVES: not reached: eval-cycle.ts:783
  fill ARM: none: only on rr_below_min/unreachable; with absent ATR the reason here is invalid_atr (the rr_below_min tag arm is not decided by ATR)
- G4 (1 reads: A7 server/asset_classes/xstock_spot/eval-cycle.ts:790)
  card ARRIVES: typed negative: signal-target-normalizer.ts:119
  fill ARM: R: true for invalid_atr -> wiring-bug console.error
- G5 (1 reads: A8 server/asset_classes/xstock_spot/eval-cycle.ts:797)
  card ARRIVES: typed negative: signal-target-normalizer.ts:119
  fill ARM: R: _b3xNull = 'target_invalid_atr'
- G6 (1 reads: A9 server/asset_classes/xstock_spot/eval-cycle.ts:804)
  card ARRIVES: typed negative: signal-target-normalizer.ts:119
  fill ARM: R: reason invalid_atr is written on the reject row
ANCHOR VERDICT: ___

## H050 · C07 X3.4#1 server/asset_classes/xstock_spot/active-dispatch.ts:233
absent input: confidence
PATH: F1 [confidence undefined or NaN]: active-dispatch.ts:233 (range test fails) → active-dispatch.ts:234 → E1 | F2 [confidence null, which passes the range test because null compares as 0; strategy unknown]: active-dispatch.ts:233 → active-dispatch.ts:238 → E2 | F3 [confidence null; money read throws an untyped error]: active-dispatch.ts:233 → active-dispatch.ts:279 → E3 | F4 [confidence null; money held unavailable]: active-dispatch.ts:233 → E4 | F5 [confidence null; dispatch runs]: active-dispatch.ts:233 → active-dispatch.ts:249 → E5
- G1 (22 reads: A1 server/asset_classes/xstock_spot/active-dispatch.ts:238, A2 server/asset_classes/xstock_spot/active-dispatch.ts:239, A3 server/asset_classes/xstock_spot/active-dispatch.ts:241, A4 server/asset_classes/xstock_spot/active-dispatch.ts:241, A5 server/asset_classes/xstock_spot/active-dispatch.ts:244, A6 server/asset_classes/xstock_spot/active-dispatch.ts:246, A7 server/asset_classes/xstock_spot/active-dispatch.ts:247, A8 server/asset_classes/xstock_spot/active-dispatch.ts:248, A10 server/asset_classes/xstock_spot/active-dispatch.ts:252, A11 server/asset_classes/xstock_spot/active-dispatch.ts:253, A12 server/asset_classes/xstock_spot/active-dispatch.ts:257, A13 server/asset_classes/xstock_spot/active-dispatch.ts:258, A14 server/asset_classes/xstock_spot/active-dispatch.ts:260, A15 server/asset_classes/xstock_spot/active-dispatch.ts:260, A16 server/asset_classes/xstock_spot/active-dispatch.ts:280, A17 server/asset_classes/xstock_spot/active-dispatch.ts:280, A18 server/asset_classes/xstock_spot/active-dispatch.ts:290, A19 server/asset_classes/xstock_spot/active-dispatch.ts:291, A20 server/asset_classes/xstock_spot/active-dispatch.ts:292, A21 server/asset_classes/xstock_spot/active-dispatch.ts:294, A22 server/asset_classes/xstock_spot/active-dispatch.ts:294, A23 server/asset_classes/xstock_spot/active-dispatch.ts:294)
  card ARRIVES: not reached: active-dispatch.ts:234
  fill ARM: none: unreachable from the site: server/asset_classes/xstock_spot/active-dispatch.ts:234 throws first
- G2 (1 reads: A9 server/asset_classes/xstock_spot/active-dispatch.ts:249)
  card ARRIVES: raw absence: active-dispatch.ts:233
  fill ARM: none: unreachable from the site: server/asset_classes/xstock_spot/active-dispatch.ts:234 throws first
- G3 (2 reads: A24 server/asset_classes/xstock_spot/active-dispatch.ts:301, A25 server/asset_classes/xstock_spot/active-dispatch.ts:301)
  card ARRIVES: unaffected: only formats the dispatch error log, reading symbol or strategy key
  fill ARM: none: only formats the error log line (reached through the catch at :298)
ANCHOR VERDICT: ___

## H051 · C08 X4.2#1 server/services/rtb-retirement-ask.ts:58
absent input: ask (tick / book)
PATH: F1 [no tick or no raw frame]: server/services/rtb-retirement-ask.ts:58 returns null, server/services/rtb-retirement-ask.ts:59 true → E1 | F2 [tick present but replay-only, ask missing]: server/services/rtb-retirement-ask.ts:59, server/services/rtb-retirement-ask.ts:60 `observed === false` true → E2 | F3 [observed tick, ask or bid missing or crossed]: server/services/rtb-retirement-ask.ts:59, server/services/rtb-retirement-ask.ts:60, server/services/rtb-retirement-ask.ts:61 returns null, server/services/rtb-retirement-ask.ts:62 true → E3 | F4 [two-sided, ask quantity absent]: server/services/rtb-retirement-ask.ts:59, server/services/rtb-retirement-ask.ts:62, server/services/rtb-retirement-ask.ts:63 true → E4
- G1 (2 reads: A1 server/services/rtb-retirement-ask.ts:59, A2 server/services/rtb-retirement-ask.ts:59)
  card ARRIVES: raw absence: server/services/rtb-retirement-ask.ts:58
  fill ARM: R: returns {ok:false,'xstock_no_tick'}
- G2 (3 reads: A3 server/services/rtb-retirement-ask.ts:60, A7 server/services/rtb-retirement-ask.ts:64, A8 server/services/rtb-retirement-ask.ts:69)
  card ARRIVES: not reached: server/services/rtb-retirement-ask.ts:59
  fill ARM: none: not reached - :59 returns when there is no tick
- G3 (3 reads: A4 server/services/rtb-retirement-ask.ts:61, A5 server/services/rtb-retirement-ask.ts:63, A6 server/services/rtb-retirement-ask.ts:63)
  card ARRIVES: raw absence: server/services/rtb-retirement-ask.ts:58
  fill ARM: none: not reached - :59 returns when there is no tick
ANCHOR VERDICT: ___

## H052 · C08 X4.6#1 server/services/active-execution-engine.ts:8079
absent input: liveness (snapshots / config)
PATH: F1 [liveness config rows missing, incomplete or unreadable]: server/asset_classes/xstock_spot/price-liveness.ts:122 or server/asset_classes/xstock_spot/price-liveness.ts:134 gives null, server/asset_classes/xstock_spot/price-liveness.ts:228 returns liveness_config_missing, server/services/active-execution-engine.ts:8081 true → server/services/active-execution-engine.ts:8082, server/services/active-execution-engine.ts:8083, server/services/active-execution-engine.ts:8084 → E1 | F2 [no snapshots in the window]: server/asset_classes/xstock_spot/price-liveness.ts:197 true, server/asset_classes/xstock_spot/price-liveness.ts:198 returns no_data, server/services/active-execution-engine.ts:8081 true → E1 | F3 [the snapshot query throws]: server/asset_classes/xstock_spot/price-liveness.ts:239 returns a not-live reason, server/services/active-execution-engine.ts:8081 true → E1
- G1 (112 reads: A1 server/services/active-execution-engine.ts:8119, A2 server/services/active-execution-engine.ts:8119, A3 server/services/active-execution-engine.ts:8121, A4 server/services/active-execution-engine.ts:8121, A5 server/services/active-execution-engine.ts:8122, A6 server/services/active-execution-engine.ts:8131, A7 server/services/active-execution-engine.ts:8131, A8 server/services/active-execution-engine.ts:8167, A9 server/services/active-execution-engine.ts:8180, A10 server/services/active-execution-engine.ts:8185, A11 server/services/active-execution-engine.ts:8204, A12 server/services/active-execution-engine.ts:8205, A13 server/services/active-execution-engine.ts:8209, A14 server/services/active-execution-engine.ts:8247, A15 server/services/active-execution-engine.ts:8250, A16 server/services/active-execution-engine.ts:8253, A17 server/services/active-execution-engine.ts:8253, A18 server/services/active-execution-engine.ts:8254, A19 server/services/active-execution-engine.ts:8259, A20 server/services/active-execution-engine.ts:8266, A21 server/services/active-execution-engine.ts:8267, A22 server/services/active-execution-engine.ts:8273, A23 server/services/active-execution-engine.ts:8275, A24 server/services/active-execution-engine.ts:8283, A25 server/services/active-execution-engine.ts:8293, A26 server/services/active-execution-engine.ts:8294, A27 server/services/active-execution-engine.ts:8295, A28 server/services/active-execution-engine.ts:8296, A29 server/services/active-execution-engine.ts:8303, A30 server/services/active-execution-engine.ts:8304, A31 server/services/active-execution-engine.ts:8318, A32 server/services/active-execution-engine.ts:8320, A33 server/services/active-execution-engine.ts:8321, A34 server/services/active-execution-engine.ts:8329, A35 server/services/active-execution-engine.ts:8329, A36 server/services/active-execution-engine.ts:8330, A37 server/services/active-execution-engine.ts:8334, A38 server/services/active-execution-engine.ts:8335, A39 server/services/active-execution-engine.ts:8340, A40 server/services/active-execution-engine.ts:8341, A41 server/services/active-execution-engine.ts:8350, A42 server/services/active-execution-engine.ts:8354, A43 server/services/active-execution-engine.ts:8355, A44 server/services/active-execution-engine.ts:8359, A45 server/services/active-execution-engine.ts:8379, A46 server/services/active-execution-engine.ts:8380, A47 server/services/active-execution-engine.ts:8396, A48 server/services/active-execution-engine.ts:8399, A49 server/services/active-execution-engine.ts:8422, A50 server/services/active-execution-engine.ts:8438, A51 server/services/active-execution-engine.ts:8438, A52 server/services/active-execution-engine.ts:8444, A53 server/services/active-execution-engine.ts:8445, A54 server/services/active-execution-engine.ts:8449, A55 server/services/active-execution-engine.ts:8456, A56 server/services/active-execution-engine.ts:8462, A57 server/services/active-execution-engine.ts:8462, A58 server/services/active-execution-engine.ts:8465, A59 server/services/active-execution-engine.ts:8465, A60 server/services/active-execution-engine.ts:8466, A61 server/services/active-execution-engine.ts:8470, A62 server/services/active-execution-engine.ts:8476, A63 server/services/active-execution-engine.ts:8483, A64 server/services/active-execution-engine.ts:8487, A65 server/services/active-execution-engine.ts:8491, A66 server/services/active-execution-engine.ts:8496, A67 server/services/active-execution-engine.ts:8497, A68 server/services/active-execution-engine.ts:8500, A69 server/services/active-execution-engine.ts:8532, A70 server/services/active-execution-engine.ts:8557, A71 server/services/active-execution-engine.ts:8560, A72 server/services/active-execution-engine.ts:8562, A73 server/services/active-execution-engine.ts:8568, A74 server/services/active-execution-engine.ts:8590, A75 server/services/active-execution-engine.ts:8630, A76 server/services/active-execution-engine.ts:8631, A77 server/services/active-execution-engine.ts:8671, A78 server/services/active-execution-engine.ts:8678, A79 server/services/active-execution-engine.ts:8766, A80 server/services/active-execution-engine.ts:8787, A81 server/services/active-execution-engine.ts:8795, A82 server/services/active-execution-engine.ts:8802, A83 server/services/active-execution-engine.ts:8804, A84 server/services/active-execution-engine.ts:8863, A85 server/services/active-execution-engine.ts:8933, A86 server/services/active-execution-engine.ts:8937, A87 server/services/active-execution-engine.ts:8940, A88 server/services/active-execution-engine.ts:8946, A89 server/services/active-execution-engine.ts:8946, A90 server/services/active-execution-engine.ts:8948, A91 server/services/active-execution-engine.ts:8950, A92 server/services/active-execution-engine.ts:9006, A93 server/services/active-execution-engine.ts:9016, A94 server/services/active-execution-engine.ts:9017, A95 server/services/active-execution-engine.ts:9019, A96 server/services/active-execution-engine.ts:9020, A97 server/services/active-execution-engine.ts:9025, A98 server/services/active-execution-engine.ts:9042, A99 server/services/active-execution-engine.ts:9064, A100 server/services/active-execution-engine.ts:9070, A101 server/services/active-execution-engine.ts:9073, A102 server/services/active-execution-engine.ts:9077, A103 server/services/active-execution-engine.ts:9091, A104 server/services/active-execution-engine.ts:9112, A105 server/services/active-execution-engine.ts:9137, A106 server/services/active-execution-engine.ts:9146, A107 server/services/active-execution-engine.ts:9147, A108 server/services/active-execution-engine.ts:9158, A109 server/services/active-execution-engine.ts:9158, A110 server/services/active-execution-engine.ts:9164, A111 server/services/active-execution-engine.ts:9168, A112 server/services/active-execution-engine.ts:9172)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:8086
  fill ARM: none: not reached - the liveness refusal returns at :8086
ANCHOR VERDICT: ___

## H053 · C08 X4.7#1 server/services/active-execution-engine.ts:3528
absent input: equity mark / staleness knobs
PATH: F1 [staleness knobs missing]: server/services/active-execution-engine.ts:3528 throws, server/services/active-execution-engine.ts:3531 catches → server/services/active-execution-engine.ts:3532, server/services/active-execution-engine.ts:3534 → E1 | F2 [knobs present, no usable equity mark]: server/services/active-execution-engine.ts:3537 true → server/services/active-execution-engine.ts:3539, server/services/active-execution-engine.ts:3540 → E2
- G1 (1 reads: A1 server/services/active-execution-engine.ts:3555)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:3535
  fill ARM: none: not reached - catch at :3530 continues at :3535 before the ceiling is computed
ANCHOR VERDICT: ___

## H054 · C08 X4.8#1 server/services/active-execution-engine.ts:3635
absent input: hollow book / book-state inputs
PATH: F1 [book-state knobs unavailable]: server/services/active-execution-engine.ts:3630, server/services/active-execution-engine.ts:3631 true, server/services/active-execution-engine.ts:3632 true → server/services/active-execution-engine.ts:3634, server/services/active-execution-engine.ts:3636 → E1 | F2 [hollow book, streak at the cap]: server/services/active-execution-engine.ts:3630, server/services/active-execution-engine.ts:3631 false, server/services/active-execution-engine.ts:3676 true, server/services/active-execution-engine.ts:3679 true → server/services/active-execution-engine.ts:3714, server/services/active-execution-engine.ts:3782, server/services/active-execution-engine.ts:3783 → E2 | F3 [hollow book, below the cap]: server/services/active-execution-engine.ts:3676 true, server/services/active-execution-engine.ts:3679 false → server/services/active-execution-engine.ts:3805, server/services/active-execution-engine.ts:3806 → E3 | F4 [comparator absent or unvalidated]: server/services/active-execution-engine.ts:3676 false, server/services/active-execution-engine.ts:3879 true → server/services/active-execution-engine.ts:3938 → E4
- G1 (3 reads: A1 server/services/active-execution-engine.ts:3779, A2 server/services/active-execution-engine.ts:3788, A3 server/services/active-execution-engine.ts:3881)
  card ARRIVES: unaffected: the counter only feeds the EVAL_EXIT log line
  fill ARM: none: not reached for this position (:3637 continue); the counter is only shared across the loop
- G2 (2 reads: A4 server/services/active-execution-engine.ts:4117, A5 server/services/active-execution-engine.ts:4172)
  card ARRIVES: unaffected: the counter only feeds the EVAL_EXIT log line
  fill ARM: none: crypto branch, unreachable for an xStock position (split at :4007)
- G3 (1 reads: A6 server/services/active-execution-engine.ts:4728)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: S: withoutPrice includes this position's increment in the EVAL_EXIT line
ANCHOR VERDICT: ___

## H055 · C08 X4.11#1 server/services/active-execution-engine.ts:5895
absent input: replay quote / guard state / records
PATH: the site line tests no absent input; the shape that changes its flag is a position with no asset-class stamp: server/services/active-execution-engine.ts:5895 guardedClose false, server/services/active-execution-engine.ts:5896 `guardedClose &&` false, server/services/active-execution-engine.ts:5902, server/services/active-execution-engine.ts:5903 `!_closeClass` true → server/services/active-execution-engine.ts:5904 → E2
- G1 (1 reads: A1 server/services/active-execution-engine.ts:5896)
  card ARRIVES: substituted value: server/services/active-execution-engine.ts:5895
  fill ARM: none: not reached - :5896 returns when the state is not 'open'
- G2 (8 reads: A2 server/services/active-execution-engine.ts:6006, A3 server/services/active-execution-engine.ts:6211, A4 server/services/active-execution-engine.ts:6214, A5 server/services/active-execution-engine.ts:6237, A6 server/services/active-execution-engine.ts:6625, A7 server/services/active-execution-engine.ts:6703, A8 server/services/active-execution-engine.ts:6709, A9 server/services/active-execution-engine.ts:6810)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:5905
  fill ARM: none: not reached - :5896 returns when the state is not 'open'
ANCHOR VERDICT: ___

## H056 · C08 X4.11#2 server/services/active-execution-engine.ts:6006
absent input: replay quote / guard state / records
PATH: server/services/active-execution-engine.ts:6004 quote supplied, server/services/active-execution-engine.ts:6006 `!policy` true (replay policy absent) → E1
- G1 (19 reads: A1 server/services/active-execution-engine.ts:6009, A2 server/services/active-execution-engine.ts:6015, A3 server/services/active-execution-engine.ts:6036, A4 server/services/active-execution-engine.ts:6046, A5 server/services/active-execution-engine.ts:6048, A6 server/services/active-execution-engine.ts:6050, A7 server/services/active-execution-engine.ts:6072, A8 server/services/active-execution-engine.ts:6077, A9 server/services/active-execution-engine.ts:6101, A10 server/services/active-execution-engine.ts:6155, A11 server/services/active-execution-engine.ts:6181, A12 server/services/active-execution-engine.ts:6182, A13 server/services/active-execution-engine.ts:6211, A14 server/services/active-execution-engine.ts:6214, A15 server/services/active-execution-engine.ts:6237, A16 server/services/active-execution-engine.ts:6625, A17 server/services/active-execution-engine.ts:6703, A18 server/services/active-execution-engine.ts:6709, A19 server/services/active-execution-engine.ts:6810)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:6006
  fill ARM: none: not reached - :6006 returns silently
ANCHOR VERDICT: ___

## H057 · C08 X4.11#3 server/services/active-execution-engine.ts:6013
absent input: replay quote / guard state / records
PATH: no prior refusal record for the position: server/services/active-execution-engine.ts:6004, server/services/active-execution-engine.ts:6011 `!grade.ok` true, server/services/active-execution-engine.ts:6012 substitutes {count:0}, server/services/active-execution-engine.ts:6013 → 1, server/services/active-execution-engine.ts:6014 stores it, server/services/active-execution-engine.ts:6015 count === 1 → server/services/active-execution-engine.ts:6016 → E1
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6014)
  card ARRIVES: substituted value: server/services/active-execution-engine.ts:6012
  fill ARM: S: the refusal episode (count+1) is stored
- G2 (2 reads: A2 server/services/active-execution-engine.ts:6015, A3 server/services/active-execution-engine.ts:6015)
  card ARRIVES: substituted value: server/services/active-execution-engine.ts:6012
  fill ARM: S: count/cap test decides whether to warn
- G3 (2 reads: A4 server/services/active-execution-engine.ts:6016, A5 server/services/active-execution-engine.ts:6016)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: none: only formats the warning
ANCHOR VERDICT: ___

## H058 · C08 X4.11#4 server/services/active-execution-engine.ts:6084
absent input: replay quote / guard state / records
PATH: F1 [fill completes and books]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false → E9 | F2 [fill not filled]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6094 → E2 | F3 [walk refused against the witness]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6192 → E3 | F4 [no open trade record and the row is gone]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6213, server/services/active-execution-engine.ts:6214 → E4 | F5 [no open trade record, row present]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6213 → E5 | F6 [entry cost missing]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6233 → E6 | F7 [paper xStock close not committed]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6628 → E7 | F8 [record already booked by another writer]: the site tests no absent input; it runs only without a replay quote: server/services/active-execution-engine.ts:6035 takes the depth snapshot, server/services/active-execution-engine.ts:6081 `!rawExitFill` true, server/services/active-execution-engine.ts:6082, server/services/active-execution-engine.ts:6084, server/services/active-execution-engine.ts:6087 rawExitFill null so the mismatch guard is false, server/services/active-execution-engine.ts:6642 → E8
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6193)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: none: needs a walked book; with no snapshot the close is refused at :6102, or a flatten takes synthetic_reference at :6150s
- G2 (1 reads: A2 server/services/active-execution-engine.ts:6202)
  card ARRIVES: unaffected: only formats a log line
  fill ARM: P: warmth=no_book printed (flatten/outage paths only; others return at :6102)
- G3 (1 reads: A3 server/services/active-execution-engine.ts:6575)
  card ARRIVES: unaffected: the warmth written to the close record is the measured depth verdict, not a stand-in for the replay quote
  fill ARM: P: exitFillBookWarmth 'no_book' goes on the close object (flatten/outage paths only)
ANCHOR VERDICT: ___

## H059 · C08 X4.11#5 server/services/active-execution-engine.ts:6214
absent input: replay quote / guard state / records
PATH: F1 [no open trade record, guarded close and the open row is gone]: server/services/active-execution-engine.ts:6212, server/services/active-execution-engine.ts:6213 true, server/services/active-execution-engine.ts:6214 true → E1 | F2 [no open trade record, row still there or not guarded]: server/services/active-execution-engine.ts:6213 true, server/services/active-execution-engine.ts:6214 false, server/services/active-execution-engine.ts:6215 → E2
- G1 (22 reads: A1 server/services/active-execution-engine.ts:6237, A2 server/services/active-execution-engine.ts:6625, A3 server/services/active-execution-engine.ts:6626, A4 server/services/active-execution-engine.ts:6627, A5 server/services/active-execution-engine.ts:6630, A6 server/services/active-execution-engine.ts:6633, A7 server/services/active-execution-engine.ts:6638, A8 server/services/active-execution-engine.ts:6643, A9 server/services/active-execution-engine.ts:6655, A10 server/services/active-execution-engine.ts:6657, A11 server/services/active-execution-engine.ts:6657, A12 server/services/active-execution-engine.ts:6703, A13 server/services/active-execution-engine.ts:6709, A14 server/services/active-execution-engine.ts:6789, A15 server/services/active-execution-engine.ts:6810, A16 server/services/active-execution-engine.ts:6810, A17 server/services/active-execution-engine.ts:6810, A18 server/services/active-execution-engine.ts:6812, A19 server/services/active-execution-engine.ts:6833, A20 server/services/active-execution-engine.ts:6837, A21 server/services/active-execution-engine.ts:6860, A22 server/services/active-execution-engine.ts:6860)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:6216
  fill ARM: none: not reached - :6214 returns when the position row is absent
ANCHOR VERDICT: ___

## H060 · C08 X4.11#6 server/services/active-execution-engine.ts:6628
absent input: replay quote / guard state / records
PATH: server/services/active-execution-engine.ts:6625 guarded close, server/services/active-execution-engine.ts:6627 closePaperXstockTrade finds no open record and returns committed false, server/services/active-execution-engine.ts:6628 `!result.committed` true → E1
- G1 (1 reads: A1 server/services/active-execution-engine.ts:6632)
  card ARRIVES: not reached: server/services/active-execution-engine.ts:6628
  fill ARM: none: not reached - :6628 returns when committed is false
ANCHOR VERDICT: ___

## H061 · C08 N3#1 server/services/fx5-scanner.ts:892
absent input: survivor volume24h / dailyRange
PATH: F1 [OHLC prefetch loop, that survivor]: server/services/fx5-scanner.ts:892 tests volume24h/dailyRange and skips it → E1 | F2 [the function completes]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:973 drops it from classifiedSurvivors (server/services/fx5-scanner.ts:974 log, server/services/fx5-scanner.ts:975 return false) → E10 | F3 [active_quant lqMin or vnMax null]: server/services/fx5-scanner.ts:892 → E2 | F4 [a pattern survivor has no classified metrics]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E3 | F5 [a family has null thresholds]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E4 | F6 [strong_trend loop, another pair not strong-DBS]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E5 | F7 [other family loop, another pair strong-DBS]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E6 | F8 [another pair below LQ_MIN]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E7 | F9 [another pair above VN_MAX]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E8 | F10 [another pair outside DI range]: server/services/fx5-scanner.ts:892, server/services/fx5-scanner.ts:975 → E9 | F11 [a call in the try throws]: server/services/fx5-scanner.ts:892 → E11
- G1 (1 reads: A1 server/services/fx5-scanner.ts:893)
  card ARRIVES: not reached: server/services/fx5-scanner.ts:892
  fill ARM: none: not reached for this survivor (:892 continue)
- G2 (2 reads: A2 server/services/fx5-scanner.ts:1289, A3 server/services/fx5-scanner.ts:1290)
  card ARRIVES: unaffected: walks patternGlobalSurvivors, separate objects built by the pattern path; the quant survivor fields are not read through this s
  fill ARM: P: if the pair is also a pattern-global survivor it is still tallied here (classified via patternOnlyClassified, volumeUSD 0 at :1189)
- G3 (13 reads: A4 server/services/fx5-scanner.ts:1322, A5 server/services/fx5-scanner.ts:1326, A6 server/services/fx5-scanner.ts:1335, A7 server/services/fx5-scanner.ts:1336, A8 server/services/fx5-scanner.ts:1337, A9 server/services/fx5-scanner.ts:1342, A10 server/services/fx5-scanner.ts:1343, A11 server/services/fx5-scanner.ts:1344, A12 server/services/fx5-scanner.ts:1347, A13 server/services/fx5-scanner.ts:1363, A14 server/services/fx5-scanner.ts:1364, A15 server/services/fx5-scanner.ts:1365, A16 server/services/fx5-scanner.ts:1366)
  card ARRIVES: hole: server/services/fx5-scanner.ts:975
  fill ARM: none: the survivor is dropped from classifiedSurvivors at :973, so this loop never sees it
- G4 (4 reads: A17 server/services/fx5-scanner.ts:1634, A18 server/services/fx5-scanner.ts:1635, A19 server/services/fx5-scanner.ts:1636, A20 server/services/fx5-scanner.ts:1638)
  card ARRIVES: hole: server/services/fx5-scanner.ts:975
  fill ARM: P: a pair present via the pattern pool passes with volume24h still absent (inQuant false, inPattern true)
- G5 (6 reads: A21 server/services/fx5-scanner.ts:1643, A22 server/services/fx5-scanner.ts:1646, A23 server/services/fx5-scanner.ts:1650, A25 server/services/fx5-scanner.ts:1661, A26 server/services/fx5-scanner.ts:1664, A27 server/services/fx5-scanner.ts:1667)
  card ARRIVES: hole: server/services/fx5-scanner.ts:975
  fill ARM: none: quant or fallback branch, which this pair cannot take (dropped from the quant path at :973)
- G6 (1 reads: A24 server/services/fx5-scanner.ts:1655)
  card ARRIVES: hole: server/services/fx5-scanner.ts:975
  fill ARM: P: tagged sourcePool 'pattern' with volume24h still absent
ANCHOR VERDICT: ___

## H062 · C08 N5#1 server/services/fx5-scanner.ts:1019
absent input: bid/ask spread
PATH: server/services/fx5-scanner.ts:1019 default 0.001 placed; server/services/fx5-scanner.ts:1022 `ask && bid && bid > 0` false, server/services/fx5-scanner.ts:1025 `s.spread` falsy, server/services/fx5-scanner.ts:1028 `bidAskSpread !== undefined` false, so spread keeps 0.001; server/services/fx5-scanner.ts:1038 writes it to the cost cache → E1
- G1 (1 reads: A1 server/services/fx5-scanner.ts:1024)
  card ARRIVES: not reached: server/services/fx5-scanner.ts:1022
  fill ARM: none: branch not taken without both ask and bid
- G2 (1 reads: A2 server/services/fx5-scanner.ts:1027)
  card ARRIVES: not reached: server/services/fx5-scanner.ts:1025
  fill ARM: S: uses s.spread if present, else falls to the next branch
- G3 (1 reads: A3 server/services/fx5-scanner.ts:1033)
  card ARRIVES: not reached: server/services/fx5-scanner.ts:1028
  fill ARM: S: uses bidAskSpread/100 if present, else spread stays 0.001
- G4 (1 reads: A4 server/services/fx5-scanner.ts:1038)
  card ARRIVES: substituted value: server/services/fx5-scanner.ts:1019
  fill ARM: S: with no spread source the default 0.001 is written to the cost cache
ANCHOR VERDICT: ___

## H063 · C08 N9#1 server/services/signal-orchestrator.ts:2315
absent input: system context / filters / engine owner
PATH: server/services/signal-orchestrator.ts:2314 `!systemContext` is true → server/services/signal-orchestrator.ts:2315, server/services/signal-orchestrator.ts:2316, server/services/signal-orchestrator.ts:2318 → E1
- G1 (5 reads: A1 server/services/signal-orchestrator.ts:2327, A2 server/services/signal-orchestrator.ts:2342, A3 server/services/signal-orchestrator.ts:2385, A4 server/services/signal-orchestrator.ts:2408, A5 server/services/signal-orchestrator.ts:2778)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:2318
  fill ARM: none: not reached - :2318 returns first
- G2 (1 reads: A6 server/services/signal-orchestrator.ts:2781)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:2315
  fill ARM: P: finally passes the refusal outcome to endEntryGateScan
ANCHOR VERDICT: ___

## H064 · C08 N9#2 server/services/signal-orchestrator.ts:2327
absent input: system context / filters / engine owner
PATH: server/services/signal-orchestrator.ts:2326 `!filters` is true → server/services/signal-orchestrator.ts:2327, server/services/signal-orchestrator.ts:2328, server/services/signal-orchestrator.ts:2330 → E1
- G1 (4 reads: A1 server/services/signal-orchestrator.ts:2342, A2 server/services/signal-orchestrator.ts:2385, A3 server/services/signal-orchestrator.ts:2408, A4 server/services/signal-orchestrator.ts:2778)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:2330
  fill ARM: none: not reached - :2330 returns first
- G2 (1 reads: A5 server/services/signal-orchestrator.ts:2781)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:2327
  fill ARM: P: finally passes the refusal outcome to endEntryGateScan
ANCHOR VERDICT: ___

## H065 · C08 N9#3 server/services/signal-orchestrator.ts:2385
absent input: system context / filters / engine owner
PATH: server/services/signal-orchestrator.ts:2384 `!systemContext.lastStartedBy` is true → server/services/signal-orchestrator.ts:2385, server/services/signal-orchestrator.ts:2386, server/services/signal-orchestrator.ts:2387 → E1
- G1 (2 reads: A1 server/services/signal-orchestrator.ts:2408, A2 server/services/signal-orchestrator.ts:2778)
  card ARRIVES: not reached: server/services/signal-orchestrator.ts:2387
  fill ARM: none: not reached - :2387 returns first
- G2 (1 reads: A3 server/services/signal-orchestrator.ts:2781)
  card ARRIVES: typed negative: server/services/signal-orchestrator.ts:2385
  fill ARM: P: finally passes the refusal outcome to endEntryGateScan
ANCHOR VERDICT: ___
