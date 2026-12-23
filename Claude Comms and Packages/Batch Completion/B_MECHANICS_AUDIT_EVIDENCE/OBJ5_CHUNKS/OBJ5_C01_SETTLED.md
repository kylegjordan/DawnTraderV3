# OBJ-5 chunk 01: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (the `pin101m` checkout, porcelain empty). Every deciding line below was re-read by OLD at the pin on 2026-12-23; a row says so where a reader's line number was off.
**Both readings are kept verbatim in `OBJ5_C01_READER_B.md` § Disagreements** (columns "your reading" = reader B, "first reader's reading" = reader A); this file does not restate them, it rules on them. The row number is the row's order in that table.
Rule (Langston r4): the assembled table takes the winning reading; the losing one stays in the reader file, unedited.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | C1.1 | passive-mode `vts_quant` row absent | **A**: a silent substitution on the same `filters` object (active_quant values stand, no log) | fx5:707-711 `if (vtsQuantRow) { Object.assign(filters, vtsQuantRow); …}` with no else |
| 2 | C1.2 | 24h-window calls when the engine is stopped | **B**: contained, with sinks traced: both functions return without recording (fx5-24h-window.ts:89-92, :121-124); `getCyclesPerHour` at fx5:1693 then excludes the cycle and feeds the stage-3 broadcast (stage3-emitter.ts:123, event) | as cited |
| 3 | C1.3 | `excludeStablecoins` null: arm label | **same behaviour, label P** (A): a value is substituted downstream by `??` | ms:981 `patternFilters.EXCLUDE_STABLECOINS ?? excludeStablecoins`. Line note accepted: the history guard is ms:1051 |
| 4 | C1.4 | missing strong-trend row also removes the family row | **B**: same DB row name (`active_strong_trend` / `vts_strong_trend`), so the family is skipped with `console.error` and the NaN-threshold arm applies when fields are null | fx5:781 (B cited :786) `const familyPath = isPassiveLearningMode ? \`vts_${family}\` : \`active_${family}\`` over `'strong_trend'` (fx5:776); skip at fx5:1313-1317 |
| 5 | C1.5 | DBS compute throws | **A**: "defaults kept" holds only if the first compute throws; a throw in the prior-window compute leaves score and category set | fx5:1086-1088 assign before the prior-window compute, same `try` (catch fx5:1097-1098) |
| 6 | C1.5 | VTS tagging as a sink | **A**: `pairDbs ?? 0` decides `isStrongBullDbs` | fx5:1638-1639 |
| 7 | C1.6 | NaN pass-through | **arm recorded, reach UNTRACED**: `??` does not catch NaN and all three comparisons are false, so a NaN pair passes; VN is guarded to 0.6 when non-finite (fx5:1066-1069), LQ and DI are not guarded at the producer | fx5:1335-1344; fx5:1066-1069 |
| 8 | C1.6 | are the `??` arms reached | **A**: survivors from that producer always carry numbers, so the `??` arms are not reached from it | loop over `classifiedSurvivors` at fx5:1335; producer fx5:1052-1070 |
| 9 | C1.6 | DI sinks to VTS and the event | **B**: DI also reaches the VTS batch and the VTS signal call | fx5:1893 `di: s.DI`; vts-runner.ts:3352, :6121 |
| 10 | C1.8 | a writer that supplies no DBS/DI | **A**: the unified-filter-gateway writer builds survivors with no DBS or DI | unified-filter-gateway.ts:172-179 |
| 11 | C1.8 | RTB read-back and VTS cold-start DI | **A**: read back as `undefined` (ready_to_buy_service.ts:869-870); B's VTS cold-start path also stands | as cited |
| 12 | C1.9 | price / dailyRange of pattern entries | **B**: `getActivePool` never returns pattern-map entries, so routes.ts:4662, the stage-3 pool and the gateway do not carry them; A's sinks on those paths fall | active-filter-pool.ts:509-515 (`getPool` only); pattern map read only at :520-524 and `findEntry` :700 |
| 13 | C1.9 | routes.ts:11921 as a path | **A**: `getSymbolVolumeInfo` → `findEntry` reaches the pattern map | routes.ts:11921; active-filter-pool.ts:708-709 |
| 14 | C2.1 | row absent at the VN veto | **A**: the earlier read is the same row (default path `active_quant`) and returns first; vnMax null still reaches `'0.93'` | orch:2325-2331; storage.ts:1211 `params.filterPath \|\| 'active_quant'`; orch:2335 |
| 15 | C2.2 | money read failure | **A**: a read failure is wrapped into `MoneyHeldUnavailable`, the R arm | guardrail-settings.ts:224 |
| 16 | C2.3 | throw from `getActivePool` | **A**: in-memory Map read; no concrete throw identified, B's T arm is dropped | orch:2340; active-filter-pool.ts:509-515 |
| 17 | C2.5 | throw from `getCachedPrice` | **B's T arm stands as a conditional** (assetSymbolKey refuses a bad class or symbol); reach from this caller UNTRACED | price-cache.ts:616 |
| 18 | C2.6 | DBS store weight and pair-scan archive | **B**: both are sinks | market-context-engine.ts:1524 `updatePair(…)`, :1563 `archivePairScan({` |
| 19 | C2.7 | detectors on the cache-hit arm | **A**: the list is longer (defensive-hedge, morning-star, reverse-impulse, volatility-edge) | strategies/defensive-hedge.ts:122, morning-star.ts:104, reverse-impulse.ts:98, volatility-edge.ts:105 |
| 20 | C2.8 | slope 0 into `calculatePairRegime` | **A**: contained; the parameter is never read | core/metrics/market-regime.ts: `dbsSlope` only at :216, :222, :234, :315, :434 (docs, parameter, comments) |
| 21 | C2.8 | archive of slope and category | **B**: both written durably | market-context-engine.ts:1571 `dbsCategory`, :1589 `dbs_slope` |
| 22 | C2.8 | orch:2105 slope | **A**: `directionalBias` has no `slope`, so `?? 0` always feeds the b68_5 counterfactual | orch:2105 |
| 23 | C2.9 | failed refresh keeps the prior value | **A** | market-context-engine.ts:413-420 |
| 24 | C2.10 | `\|\| 20` and short bars | **A**: `settings.smaLength` is the literal 20 (orch:2391), so `\|\| 20` is not reached; short bars give SMA 0 and the SMA ride returns `insufficient_data` (se:503) | orch:2390-2391, :2889 |
| 25 | C2.10 | SMA archive | **B**: the SMA is written durably on a cache miss | market-context-engine.ts:1563 (`sma` in features) |

**AGREE (no ruling needed):** C1.7, C2.4, C2.11 (log line orch:2761).
**Tally:** A 16 · B 7 · conditional / UNTRACED 2 (rows 7, 17); 25 rows. The tally is a description of this chunk, not an error rate: under r4 SAME/CORRECTED is not graded.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).
