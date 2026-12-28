# OBJ-5 path-card re-run, step 4 diff - chunks C01, C02 (PARTIAL)

Compared: 369 exits, 355 reads · differences: 306 items. Each difference is a lead, confirmed at the pin before any fill line changes.
Not scored (method convention, fill `none` / card not-reached with a letter): 128 reads.
Not scored (method convention, R6 on an exit not taken on either side): 88 exits.

### C01 C1.1#1 server/services/fx5-scanner.ts:658 · E13 server/services/fx5-scanner.ts:1808
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: throwing-read form only; catch at server/services/fx5-scanner.ts:1806 logs and returns null · R6: log (server/services/fx5-scanner.ts:1807)
  - card CLASS: diverted at server/services/fx5-scanner.ts:659 (`!filters` is true for the null row, so the function returns at 661) → takes E1 · R6: log (server/services/fx5-scanner.ts:660)

### C01 C1.1#1 server/services/fx5-scanner.ts:658 · A1 server/services/fx5-scanner.ts:659
- sink: fill ('server/services/fx5-scanner.ts', 'start') · card ('server/services/fx5-scanner.ts', 'scanMode')
  - fill ARM: R: row absent takes this branch, warns and returns null · SINK: contained (terminates at server/services/fx5-scanner.ts:591: dropped) · R6: log (server/services/fx5-scanner.ts:660)
  - card ARRIVES: raw absence: server/services/fx5-scanner.ts:658 · ARM: R: the null takes the refusing branch (warn, return null) · SINK: server/services/fx5-scanner.ts:659 decision · R6: log (server/services/fx5-scanner.ts:660)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · E1 server/services/fx5-scanner.ts:661
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: absent filters row takes this exit (warn then return null) · R6: log (server/services/fx5-scanner.ts:660)
  - card CLASS: diverted at server/services/fx5-scanner.ts:658 (the awaited row read throws, control leaves the try for the catch) → takes E13 · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B2 server/services/fx5-scanner.ts:328
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: the getter returns the previous cycle's diagnostics (or null before the first successful scan) because server/services/fx5-scanner.ts:1513 is not reached · SINK: server/services/vts-runner.ts:5782 decision (family tags used by the VTS; also server/routes/vts.ts:1484 response) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: this scan never writes lastScanDiagnostics, so the getter returns the previous scan value (null before the first good scan) · SINK: server/services/vts-runner.ts:5783 decision (also emitted at server/routes/vts.ts:1562) · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B4 server/services/fx5-scanner.ts:357
- sink: fill ('server/routes/vts.ts', 'requireAuth') · card ('server/services/fx5-scanner.ts', 'getRolling24hDiagnostics')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: the history lacks this cycle; the prune just runs on the older entries · SINK: contained (terminates at server/routes/vts.ts:1485: out of scope, API read only) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: the prune rewrites a history that lacks this scan; nothing compares it with an expected count · SINK: server/services/fx5-scanner.ts:362 decision · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B5 server/services/fx5-scanner.ts:357
- sink: fill ('server/routes/vts.ts', 'requireAuth') · card ('server/services/fx5-scanner.ts', 'getRolling24hDiagnostics')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: the history lacks this cycle; the prune just runs on the older entries · SINK: contained (terminates at server/routes/vts.ts:1485: out of scope, API read only) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: the filtered source lacks this scan entry · SINK: server/services/fx5-scanner.ts:362 decision · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B6 server/services/fx5-scanner.ts:361
- sink: fill ('server/routes/vts.ts', 'requireAuth') · card ('server/services/fx5-scanner.ts', 'getRolling24hDiagnostics')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: the 24h rollup omits this cycle · SINK: contained (terminates at server/routes/vts.ts:1485: out of scope, API read only) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: the 24h aggregate is taken over one scan fewer (empty-history zeros if every scan fails) · SINK: server/services/fx5-scanner.ts:362 decision · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B8 server/services/fx5-scanner.ts:1826
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: paper cycle count is not incremented (server/services/fx5-scanner.ts:1765 not reached) · SINK: contained (terminates at server/routes.ts:8276: out of scope, API read only) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: the cycle counter is not incremented for this failed scan, so the getter returns a lower count · SINK: server/routes.ts:8281 durable (emitted API response) · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.1#2 server/services/fx5-scanner.ts:1806 · B10 server/services/fx5-scanner.ts:1827
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: live cycle count is not incremented (server/services/fx5-scanner.ts:1765 not reached) · SINK: contained (terminates at server/routes.ts:8276: out of scope, API read only) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:658 · ARM: P: the cycle counter is not incremented for this failed scan, so the getter returns a lower count · SINK: server/routes.ts:8281 durable (emitted API response) · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E1 server/services/fx5-scanner.ts:787
- arm: fill `taken R` · card `taken S`
  - fill ARM: R: family skipped when its row is missing; absent context only selects the active_ path (server/services/fx5-scanner.ts:781) · R6: log (server/services/fx5-scanner.ts:785)
  - card CLASS: taken [F2]: S: family row skipped under the substituted passive=false path choice · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E2 server/services/fx5-scanner.ts:892
- arm: fill `taken P` · card `taken S`
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (volume24h or dailyRange null on the survivor, server/services/fx5-scanner.ts:892) · R6: nothing
  - card CLASS: taken [F3]: S: OHLC prefetch skipped for that pair; the batch was collected with substituted passive=false · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E3 server/services/fx5-scanner.ts:967
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (lqMin or vnMax null on the quant row, server/services/fx5-scanner.ts:965) · R6: log (server/services/fx5-scanner.ts:966)
  - card CLASS: taken [F4]: S: returns null; the row checked is the active_quant row kept because passive=false was substituted · R6: log (server/services/fx5-scanner.ts:966)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E4 server/services/fx5-scanner.ts:1292
- arm: fill `taken P` · card `taken S`
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (no classified metrics for the pattern symbol, server/services/fx5-scanner.ts:1292) · R6: nothing
  - card CLASS: taken [F5]: S: pattern pair skipped in the failure recount; isEngineActive=false substituted · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E5 server/services/fx5-scanner.ts:1317
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (family thresholds null, server/services/fx5-scanner.ts:1313) · R6: log (server/services/fx5-scanner.ts:1314)
  - card CLASS: taken [F6]: S: family skipped, path choice made on substituted passive=false · R6: log (server/services/fx5-scanner.ts:1314)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E6 server/services/fx5-scanner.ts:1329
- arm: fill `taken P` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (strong_trend family and DBS below threshold, server/services/fx5-scanner.ts:1329) · R6: counter + log (server/services/fx5-scanner.ts:1329 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F7]: S: pair excluded by routing; unchanged by the flag · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E7 server/services/fx5-scanner.ts:1331
- arm: fill `taken P` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (non-strong family and DBS at or above threshold, server/services/fx5-scanner.ts:1331) · R6: counter + log (server/services/fx5-scanner.ts:1331 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F8]: S: pair excluded by routing; unchanged by the flag · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E8 server/services/fx5-scanner.ts:1342
- arm: fill `taken P` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (LQ below LQ_MIN, server/services/fx5-scanner.ts:1342); isEngineActive is false here (server/services/fx5-scanner.ts:1145), so no pre_filter row is written · R6: counter + log (server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F9]: S: pair rejected; isEngineActive=false substitute suppresses the reject capture row · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E9 server/services/fx5-scanner.ts:1343
- arm: fill `taken P` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (VN above VN_MAX, server/services/fx5-scanner.ts:1343); isEngineActive is false here (server/services/fx5-scanner.ts:1145), so no pre_filter row is written · R6: counter + log (server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F10]: S: pair rejected; isEngineActive=false substitute suppresses the reject capture row · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E10 server/services/fx5-scanner.ts:1344
- arm: fill `taken P` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (DI outside range, server/services/fx5-scanner.ts:1344); isEngineActive is false here (server/services/fx5-scanner.ts:1145), so no pre_filter row is written · R6: counter + log (server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F11]: S: pair rejected; isEngineActive=false substitute suppresses the reject capture row · R6: log (server/services/fx5-scanner.ts:701)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · E12 server/services/fx5-scanner.ts:1808
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at server/services/fx5-scanner.ts:693 (context throw or timeout is caught; a null context does not throw) → takes return scanResult at server/services/fx5-scanner.ts:1805 · R6: log (server/services/fx5-scanner.ts:694)
  - card CLASS: taken [F12]: R: catch logs and returns null · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.2#1 server/services/fx5-scanner.ts:690 · A1 server/services/fx5-scanner.ts:695
- arm: fill `S` · card `P`
  - fill ARM: S: assigned only on the throwing or timeout form; a null context does not run it · SINK: server/services/fx5-scanner.ts:823 decision (via passive=false at server/services/fx5-scanner.ts:700) · R6: log (server/services/fx5-scanner.ts:694)
  - card ARRIVES: typed negative: server/services/fx5-scanner.ts:695 · ARM: P: the catch logs and continues after setting the failure flag · SINK: server/services/fx5-scanner.ts:700 decision · R6: log (server/services/fx5-scanner.ts:694)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E1 server/services/fx5-scanner.ts:787
- arm: fill `taken R` · card `taken P`
  - fill ARM: R: family skipped on its own condition, independent of the pattern row (server/services/fx5-scanner.ts:784) · R6: log (server/services/fx5-scanner.ts:785)
  - card CLASS: taken [F3]: P: independent family skip; the pattern absence is carried unchanged · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E2 server/services/fx5-scanner.ts:892
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (volume24h or dailyRange null on the survivor, server/services/fx5-scanner.ts:892) · R6: nothing
  - card CLASS: taken [F4]: P: independent pair skip in the OHLC prefetch · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E4 server/services/fx5-scanner.ts:1292
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/fx5-scanner.ts:1288 (row absent: thresholds null (server/services/fx5-scanner.ts:1245), the breakdown loop is skipped) → takes the code after the loop, to return scanResult at server/services/fx5-scanner.ts:1805 · R6: log (server/services/fx5-scanner.ts:765)
  - card CLASS: taken [F13]: S: the recount skips that pair while running on the NaN thresholds put in for the null fields · R6: log (server/services/fx5-scanner.ts:1278)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E6 server/services/fx5-scanner.ts:1329
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (strong_trend family and DBS below threshold, server/services/fx5-scanner.ts:1329) · R6: counter + log (server/services/fx5-scanner.ts:1329 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F7]: P: independent routing skip · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E7 server/services/fx5-scanner.ts:1331
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (non-strong family and DBS at or above threshold, server/services/fx5-scanner.ts:1331) · R6: counter + log (server/services/fx5-scanner.ts:1331 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F8]: P: independent routing skip · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E8 server/services/fx5-scanner.ts:1342
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (LQ below LQ_MIN, server/services/fx5-scanner.ts:1342) · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card CLASS: taken [F9]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E9 server/services/fx5-scanner.ts:1343
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (VN above VN_MAX, server/services/fx5-scanner.ts:1343) · R6: counter + log + row (server/services/fx5-scanner.ts:1343; row only when engine active)
  - card CLASS: taken [F10]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E10 server/services/fx5-scanner.ts:1344
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (DI outside range, server/services/fx5-scanner.ts:1344) · R6: counter + log + row (server/services/fx5-scanner.ts:1344; row only when engine active)
  - card CLASS: taken [F11]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · E11 server/services/fx5-scanner.ts:1805
- R6: fill ['log'] · card ['log', 'row']
  - fill ARM: S: normal completion with the pattern path disabled (no pattern survivors) · R6: log (server/services/fx5-scanner.ts:722, server/services/fx5-scanner.ts:765)
  - card CLASS: taken [F1,F2]: S: returns a normal scanResult with an empty pattern pool (put in at 1253 for a missing row, or left by the NaN comparisons for null fields), not distinguishable downstream from no pattern passing · R6: log (server/services/fx5-scanner.ts:722) + log (server/services/fx5-scanner.ts:765) for a missing row; log (server/services/fx5-scanner.ts:1278) for null fields

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · A1 server/services/fx5-scanner.ts:721
- arm: fill `R` · card `P`
- sink: fill ('server/services/market-scanner.ts', 'collectAdaptiveBatch') · card ('server/services/fx5-scanner.ts', 'scanMode')
  - fill ARM: R: row absent: logs CRITICAL; the pattern path is disabled this cycle · SINK: server/services/market-scanner.ts:974 decision (patternFilters undefined, so no pattern survivors reach the pool) · R6: log (server/services/fx5-scanner.ts:722)
  - card ARRIVES: raw absence: server/services/fx5-scanner.ts:716 · ARM: P: logs an error and continues · SINK: contained (terminates at server/services/fx5-scanner.ts:722: log only) · R6: log (server/services/fx5-scanner.ts:722)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · A13 server/services/fx5-scanner.ts:769
- R6: fill ['log', 'row'] · card ['log']
  - fill ARM: S: not evaluated when row absent (null); a null lqMin is NaN and every pattern pair fails the LQ comparison · SINK: server/services/fx5-scanner.ts:1269 decision · R6: log + row (server/services/fx5-scanner.ts:1278; row only when engine active, server/services/fx5-scanner.ts:1273)
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:769 · ARM: S: null lqMin parses to NaN, every pattern pair fails the LQ comparison (row missing: not reached) · SINK: server/services/fx5-scanner.ts:1270 decision · R6: log (server/services/fx5-scanner.ts:1278)

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · A14 server/services/fx5-scanner.ts:770
- R6: fill ['log', 'row'] · card ['nothing']
  - fill ARM: S: not evaluated when row absent; a null vnMax is NaN and every pattern pair fails the VN comparison · SINK: server/services/fx5-scanner.ts:1270 decision · R6: log + row (server/services/fx5-scanner.ts:1278; row only when engine active, server/services/fx5-scanner.ts:1273)
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:770 · ARM: S: null vnMax parses to NaN, every pattern pair fails the VN comparison (row missing: not reached) · SINK: server/services/fx5-scanner.ts:1270 decision · R6: nothing

### C01 C1.3#1 server/services/fx5-scanner.ts:716 · A15 server/services/fx5-scanner.ts:771
- R6: fill ['log', 'row'] · card ['nothing']
  - fill ARM: S: not evaluated when row absent; a null diMin is NaN and every pattern pair fails the DI comparison · SINK: server/services/fx5-scanner.ts:1271 decision · R6: log + row (server/services/fx5-scanner.ts:1278; row only when engine active, server/services/fx5-scanner.ts:1273)
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:771 · ARM: S: null diMin parses to NaN, every pattern pair fails the DI comparison (row missing: not reached) · SINK: server/services/fx5-scanner.ts:1271 decision · R6: nothing

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E1 server/services/fx5-scanner.ts:892
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (volume24h or dailyRange null on the survivor, server/services/fx5-scanner.ts:892) · R6: nothing
  - card CLASS: taken [F3]: P: independent pair skip · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E3 server/services/fx5-scanner.ts:1292
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (no classified metrics for the pattern symbol, server/services/fx5-scanner.ts:1292) · R6: nothing
  - card CLASS: taken [F5]: P: independent pattern recount skip · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E4 server/services/fx5-scanner.ts:1317
- arm: fill `taken R` · card `taken P`
  - fill ARM: R: the strong_trend family row is the same path (server/services/fx5-scanner.ts:781), so with it absent that family is skipped here · R6: log (server/services/fx5-scanner.ts:1314)
  - card CLASS: taken [F6]: P: independent family skip · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E5 server/services/fx5-scanner.ts:1329
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (strong_trend family and DBS below threshold, server/services/fx5-scanner.ts:1329) · R6: counter + log (server/services/fx5-scanner.ts:1329 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F7]: P: independent routing skip on locally computed DBS · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E6 server/services/fx5-scanner.ts:1331
- arm: fill `taken R` · card `taken P`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: R: with DBS computed by the fallback at server/services/fx5-scanner.ts:1083, strong-DBS pairs are excluded from the four non-strong families here · R6: counter + log (server/services/fx5-scanner.ts:1331 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F8]: P: independent routing skip on locally computed DBS · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E7 server/services/fx5-scanner.ts:1342
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (LQ below LQ_MIN, server/services/fx5-scanner.ts:1342) · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card CLASS: taken [F9]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E8 server/services/fx5-scanner.ts:1343
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (VN above VN_MAX, server/services/fx5-scanner.ts:1343) · R6: counter + log + row (server/services/fx5-scanner.ts:1343; row only when engine active)
  - card CLASS: taken [F10]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E9 server/services/fx5-scanner.ts:1344
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: P: independent of the absent input, taken only on its own condition (DI outside range, server/services/fx5-scanner.ts:1344) · R6: counter + log + row (server/services/fx5-scanner.ts:1344; row only when engine active)
  - card CLASS: taken [F11]: P: independent IMF reject · R6: log (server/services/fx5-scanner.ts:816)

### C01 C1.4#1 server/services/fx5-scanner.ts:803 · E10 server/services/fx5-scanner.ts:1805
- R6: fill ['log'] · card ['log', 'row']
  - fill ARM: S: normal completion with strong-DBS global routing disabled · R6: log (server/services/fx5-scanner.ts:816)
  - card CLASS: taken [F1,F2]: S: returns a normal scanResult; strong-DBS pairs were filtered by the standard globals (row missing) or by hard-coded defaults (null fields) put in place of the configured strong-trend profile · R6: log (server/services/fx5-scanner.ts:816) for a missing row; log (server/services/fx5-scanner.ts:814) for null fields

### C01 C1.5#1 server/services/fx5-scanner.ts:1077 · A2 server/services/fx5-scanner.ts:1094
- sink: fill ('server/services/signal-orchestrator.ts', 'evaluateSymbol') · card ('server/services/market-context-engine.ts', 'computeContext')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: S: slope taken from the local recompute in the same fallback branch · SINK: server/services/signal-orchestrator.ts:2889 decision (via pool entry at server/services/fx5-scanner.ts:1408) · R6: nothing
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:1087 · ARM: S: slope is derived from the fallback score · SINK: server/services/market-context-engine.ts:1409 decision (passed to the regime call) · R6: log (server/services/fx5-scanner.ts:1104)

### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · E1 server/services/fx5-scanner.ts:1329
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: R: absent DBS (0) is excluded from the strong_trend family here · R6: counter + log (server/services/fx5-scanner.ts:1329 excludedByRouting, server/services/fx5-scanner.ts:1355)
  - card CLASS: taken [F1]: S: pair excluded from strong_trend as if neutral · R6: log (server/services/fx5-scanner.ts:1355)

### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · E3 server/services/fx5-scanner.ts:1342
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: R: the absent-DBS pair is evaluated by the four non-strong families and rejected if LQ below LQ_MIN, server/services/fx5-scanner.ts:1342 · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card CLASS: taken [F3]: S: pair routed to a non-strong family on the zero DBS and rejected there · R6: log (server/services/fx5-scanner.ts:1355)

### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · E4 server/services/fx5-scanner.ts:1343
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: R: the absent-DBS pair is evaluated by the four non-strong families and rejected if VN above VN_MAX, server/services/fx5-scanner.ts:1343 · R6: counter + log + row (server/services/fx5-scanner.ts:1343; row only when engine active)
  - card CLASS: taken [F4]: S: pair routed to a non-strong family on the zero DBS and rejected there · R6: log (server/services/fx5-scanner.ts:1355)

### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · E5 server/services/fx5-scanner.ts:1344
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log', 'row'] · card ['log']
  - fill ARM: R: the absent-DBS pair is evaluated by the four non-strong families and rejected if DI outside range, server/services/fx5-scanner.ts:1344 · R6: counter + log + row (server/services/fx5-scanner.ts:1344; row only when engine active)
  - card CLASS: taken [F5]: S: pair routed to a non-strong family on the zero DBS and rejected there · R6: log (server/services/fx5-scanner.ts:1355)

### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · E7 server/services/fx5-scanner.ts:1808
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at server/services/fx5-scanner.ts:1326 (absent dbsScore yields 0 by ??, no throw) → takes return scanResult at server/services/fx5-scanner.ts:1805 · R6: nothing
  - card CLASS: taken [F6]: R: catch logs and returns null · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · E1 server/services/fx5-scanner.ts:1342
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log', 'row'] · card ['log', 'row']
  - fill ARM: R: absent LQ (0) takes this exit · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card CLASS: taken [F1]: S: pair rejected on a substituted LQ of 0 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1342, active only)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · E2 server/services/fx5-scanner.ts:1343
- arm: fill `taken R` · card `taken S`
- R6: fill ['counter', 'log', 'row'] · card ['log', 'row']
  - fill ARM: R: absent VolNoise becomes 1 and is rejected if VN_MAX < 1; if LQ is also absent it is stopped at server/services/fx5-scanner.ts:1342 · R6: counter + log + row (server/services/fx5-scanner.ts:1343; row only when engine active)
  - card CLASS: taken [F2]: S: pair rejected on a substituted VolNoise of 1 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1343, active only)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · E3 server/services/fx5-scanner.ts:1344
- R6: fill ['counter', 'log', 'row'] · card ['log', 'row']
  - fill ARM: S: absent DI becomes 50; this exit is taken only if 50 is outside the family DI range · R6: counter + log + row (server/services/fx5-scanner.ts:1344; row only when engine active)
  - card CLASS: taken [F3]: S: pair rejected on a substituted DI of 50 · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1344, active only)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · E4 server/services/fx5-scanner.ts:1805
- arm: fill `taken R` · card `taken S`
  - fill ARM: R: a rejected pair is left out of that family pool; the cycle completes · R6: log (server/services/fx5-scanner.ts:1789)
  - card CLASS: taken [F4]: S: pair passes the family gate on a substituted DI of 50 and is in the scan survivors · R6: log (server/services/fx5-scanner.ts:1355)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · E5 server/services/fx5-scanner.ts:1808
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at server/services/fx5-scanner.ts:1335 (absent metrics are replaced by ??, no throw) → takes return scanResult at server/services/fx5-scanner.ts:1805 · R6: nothing
  - card CLASS: taken [F5]: R: catch logs and returns null · R6: log (server/services/fx5-scanner.ts:1807)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · A1 server/services/fx5-scanner.ts:1342
- arm: fill `R` · card `S`
- R6: fill ['counter', 'log', 'row'] · card ['log', 'row']
  - fill ARM: R: absent LQ is 0, below LQ_MIN (if positive), so the pair is rejected from the family · SINK: server/services/fx5-scanner.ts:1342 decision (LQ comparison; pre_filter row also written when engine active) · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:1335 · ARM: S: zero LQ fails the minimum and the pair is rejected · SINK: server/services/fx5-scanner.ts:1342 decision · R6: log (server/services/fx5-scanner.ts:1355) + row (reject capture at server/services/fx5-scanner.ts:1342, active only)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · A2 server/services/fx5-scanner.ts:1342
- arm: fill `R` · card `S`
- R6: fill ['counter', 'log', 'row'] · card ['row']
  - fill ARM: R: absent LQ is 0, below LQ_MIN (if positive), so the pair is rejected from the family · SINK: server/services/fx5-scanner.ts:1342 decision (LQ comparison; pre_filter row also written when engine active) · R6: counter + log + row (server/services/fx5-scanner.ts:1342; row only when engine active)
  - card ARRIVES: substituted value: server/services/fx5-scanner.ts:1335 · ARM: S: the reject record carries observed LQ 0 as if measured · SINK: server/services/fx5-scanner.ts:1342 durable (reject capture) · R6: row (server/services/fx5-scanner.ts:1342, active only)

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · A3 server/services/fx5-scanner.ts:1537
- arm: fill `none` · card `P`
- sink: fill ('server/services/fx5-scanner.ts', 'scanMode') · card ('server/routes/vts.ts', 'requireAuth')
  - fill ARM: none: "lq" here is an object key in metricDistribution, not this variable · SINK: contained (terminates at server/services/fx5-scanner.ts:1537: out of scope) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:1517 · ARM: P: the combined LQ distribution is computed without this pair · SINK: server/routes/vts.ts:1562 durable (emitted API response) · R6: nothing

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · A4 server/services/fx5-scanner.ts:1542
- arm: fill `none` · card `P`
- sink: fill ('server/services/fx5-scanner.ts', 'scanMode') · card ('server/routes/vts.ts', 'requireAuth')
  - fill ARM: none: "lq" here is an object key in metricDistribution, not this variable · SINK: contained (terminates at server/services/fx5-scanner.ts:1542: out of scope) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:1517 · ARM: P: the quant LQ distribution is computed without this pair · SINK: server/routes/vts.ts:1562 durable (emitted API response) · R6: nothing

### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · A5 server/services/fx5-scanner.ts:1546
- arm: fill `none` · card `P`
- sink: fill ('server/services/fx5-scanner.ts', 'scanMode') · card ('server/routes/vts.ts', 'requireAuth')
  - fill ARM: none: "lq" here is an object key in metricDistribution, not this variable · SINK: contained (terminates at server/services/fx5-scanner.ts:1546: out of scope) · R6: nothing
  - card ARRIVES: hole: server/services/fx5-scanner.ts:1517 · ARM: P: the pattern LQ distribution is computed without this pair if it is a pattern survivor · SINK: server/routes/vts.ts:1562 durable (emitted API response) · R6: nothing

### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · E3 server/services/signal-orchestrator.ts:2407
- arm: fill `taken P` · card `taken T`
  - fill ARM: P: independent of the absent input, taken only on its own condition (non-MoneyHeld error from getMoneyHeld, server/services/signal-orchestrator.ts:2407) · R6: log (server/services/signal-orchestrator.ts:2779)
  - card CLASS: taken [F4]: T: rethrows to the method catch · R6: log (server/services/signal-orchestrator.ts:2779)

### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · E5 server/services/signal-orchestrator.ts:2469
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (signal fails validation, server/services/signal-orchestrator.ts:2459) · R6: log (server/services/signal-orchestrator.ts:2460)
  - card CLASS: taken [F6]: S: skips a signal from a run that used the 0.93 veto · R6: log (server/services/signal-orchestrator.ts:2460)

### C01 C2.1#2 server/services/signal-orchestrator.ts:2858 · E1 server/services/signal-orchestrator.ts:2860
- arm: fill `taken R` · card `taken S`
  - fill ARM: R: the symbol is skipped when VolNoise exceeds the substituted 0.93 (never taken if the threshold parsed to NaN) · R6: log (server/services/signal-orchestrator.ts:2859)
  - card CLASS: taken [F1]: S: vetoes on the substituted threshold and returns an empty list · R6: log (server/services/signal-orchestrator.ts:2859)

### C01 C2.1#2 server/services/signal-orchestrator.ts:2858 · E2 server/services/signal-orchestrator.ts:2910
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the threshold, fires on a strategy with no family (server/services/signal-orchestrator.ts:2910) · R6: nothing
  - card CLASS: taken [F2]: S: veto passed on the substituted threshold, strategy loop continues · R6: nothing

### C01 C2.1#2 server/services/signal-orchestrator.ts:2858 · E3 server/services/signal-orchestrator.ts:2944
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the threshold, fires when no strategy is enabled (server/services/signal-orchestrator.ts:2942) · R6: log (server/services/signal-orchestrator.ts:2943)
  - card CLASS: taken [F3]: S: veto passed on the substituted threshold, then returns empty for no strategies · R6: log (server/services/signal-orchestrator.ts:2943)

### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · E1 server/services/signal-orchestrator.ts:2407
- arm: fill `taken T` · card `diverted`
  - fill ARM: T: any non-MoneyHeld error is rethrown to the outer catch (server/services/signal-orchestrator.ts:2777) · R6: log (server/services/signal-orchestrator.ts:2779)
  - card CLASS: diverted at server/services/signal-orchestrator.ts:2407 (the instanceof test is false for MoneyHeldUnavailable, so no rethrow and the return at 2410 runs) → takes E2 · R6: log (server/services/signal-orchestrator.ts:2409)

### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · E11 server/services/signal-orchestrator.ts:2783
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: the unavailable path returns at server/services/signal-orchestrator.ts:2410; only a rethrown error, caught at server/services/signal-orchestrator.ts:2777, ends the function here · R6: log (server/services/signal-orchestrator.ts:2779)
  - card CLASS: diverted at server/services/signal-orchestrator.ts:2407 (the instanceof test is false for MoneyHeldUnavailable, so no rethrow and the return at 2410 runs) → takes E2 · R6: log (server/services/signal-orchestrator.ts:2409)

### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · A1 server/services/signal-orchestrator.ts:2409
- arm: fill `R` · card `none`
- sink: fill ('server/core/observability/entry-gate-evidence.ts', 'recordEvidence') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: a MoneyHeldUnavailable logs the reason and returns before sizing · SINK: server/core/observability/entry-gate-evidence.ts:244 durable (scan_end money_held_unavailable, only while a window is open; otherwise contained at server/services/signal-orchestrator.ts:2781: out of scope) · R6: log (server/services/signal-orchestrator.ts:2409)
  - card ARRIVES: unaffected: only formats a log line with the refusal reason · ARM: none: only formats a log line with the refusal reason · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E1 server/services/signal-orchestrator.ts:2609
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (consumer not PATTERN/HYBRID or already mapped, server/services/signal-orchestrator.ts:2608) · R6: nothing
  - card CLASS: taken [F2]: S: planning skip after the context was built with volume 0 · R6: nothing

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E2 server/services/signal-orchestrator.ts:2611
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (parent already planned, server/services/signal-orchestrator.ts:2611) · R6: nothing
  - card CLASS: taken [F3]: S: planning skip after the context was built with volume 0 · R6: nothing

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E3 server/services/signal-orchestrator.ts:2624
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (pattern has no canonical key, server/services/signal-orchestrator.ts:2624) · R6: nothing
  - card CLASS: taken [F4]: S: planning skip after the context was built with volume 0 · R6: nothing

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E4 server/services/signal-orchestrator.ts:2626
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (no planned parent for the strategy, server/services/signal-orchestrator.ts:2626) · R6: nothing
  - card CLASS: taken [F5]: S: planning skip after the context was built with volume 0 · R6: nothing

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E5 server/services/signal-orchestrator.ts:2651
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (ATR unusable, server/services/signal-orchestrator.ts:2648) · R6: counter + log (atr drop count, server/services/signal-orchestrator.ts:2761)
  - card CLASS: taken [F6]: S: pattern dropped on ATR; context carried volume 0 · R6: counter + log (server/services/signal-orchestrator.ts:2761)

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E6 server/services/signal-orchestrator.ts:2670
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (no consuming strategy in this regime, server/services/signal-orchestrator.ts:2669) · R6: counter + log (no-match drop tally, server/services/signal-orchestrator.ts:2761)
  - card CLASS: taken [F7]: S: pattern dropped for no consumer; context carried volume 0 · R6: counter + log (server/services/signal-orchestrator.ts:2761)

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · E7 server/services/signal-orchestrator.ts:2783
- R6: fill ['log'] · card ['row']
  - fill ARM: S: normal end of the tick with volume 0 substituted · R6: log (server/services/signal-orchestrator.ts:2775)
  - card CLASS: taken [F1]: S: cycle completes with a context and global-DBS weight built on volume 0 as if real · R6: row (pair-scan archive, server/services/market-context-engine.ts:1563)

### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · A1 server/services/signal-orchestrator.ts:2585
- sink: fill ('server/services/market-context-engine.ts', 'computeContext') · card ('server/core/metrics/directional-bias-store.ts', 'publishSnapshot')
  - fill ARM: S: absent volume24h is passed as 0; ignored on a context cache hit (server/services/market-context-engine.ts:1270) · SINK: server/services/market-context-engine.ts:1524 decision (global directional-bias weight; crypto only, cache miss) · R6: row (server/services/market-context-engine.ts:1563 pair-scan archive records volume24h 0, on a cache miss)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2564 · ARM: S: the context and DBS store get volume 0 as a real value · SINK: server/core/metrics/directional-bias-store.ts:317 decision (volume weight in global DBS) · R6: row (pair-scan archive)

### C01 C2.6#2 server/services/signal-orchestrator.ts:2819 · E3 server/services/signal-orchestrator.ts:2910
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of volume, fires on a strategy with no family (server/services/signal-orchestrator.ts:2910) · R6: nothing
  - card CLASS: taken [F3]: S: strategy filter continues on a context built with volume 0 · R6: nothing

### C01 C2.6#2 server/services/signal-orchestrator.ts:2819 · E4 server/services/signal-orchestrator.ts:2944
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of volume, fires when no strategy is enabled (server/services/signal-orchestrator.ts:2942) · R6: log (server/services/signal-orchestrator.ts:2943)
  - card CLASS: taken [F4]: S: returns empty after a context built with volume 0 · R6: log (server/services/signal-orchestrator.ts:2943)

### C01 C2.6#2 server/services/signal-orchestrator.ts:2819 · E5 server/services/signal-orchestrator.ts:3793
- R6: fill ['log'] · card ['row']
  - fill ARM: S: normal completion with volume 0 substituted · R6: log (server/services/strategy-engine.ts:225)
  - card CLASS: taken [F5]: S: returns signals evaluated with volume 0 as if real · R6: row (pair-scan archive)

### C01 C2.6#2 server/services/signal-orchestrator.ts:2819 · A1 server/services/signal-orchestrator.ts:2889
- sink: fill ('server/services/strategy-engine.ts', 'detectVWAPPullback') · card ('server/services/signal-orchestrator.ts', 'evaluateSymbol')
- R6: fill ['log'] · card ['row']
  - fill ARM: S: absent volume24h is passed as 0 (ignored on a cache hit, server/services/market-context-engine.ts:1270) · SINK: server/services/strategy-engine.ts:223 decision (VWAP volume confirmation reads indicators.volume, server/services/market-context-engine.ts:1456) · R6: log (server/services/strategy-engine.ts:225)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2819 · ARM: S: the context takes volume 0 as a real 24h volume · SINK: server/services/signal-orchestrator.ts:3108 decision (detectors compare indicators.volume) · R6: row (pair-scan archive)

### C01 C2.7#1 server/services/market-context-engine.ts:1271 · E1 server/services/market-context-engine.ts:1271
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: cache hit returns the earlier context without looking at propagatedDbs · R6: nothing
  - card CLASS: taken [F1]: S: caller receives an earlier context with an earlier DBS and cannot tell the absence · R6: nothing

### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · E1 server/services/signal-orchestrator.ts:3793
- arm: fill `taken R` · card `taken P`
  - fill ARM: R: returns the empty list, since the DBS-absent throw at server/services/market-context-engine.ts:1300 precedes any signal · R6: log (server/services/signal-orchestrator.ts:3790)
  - card CLASS: taken: P: catch logs and continues to return the signals list unchanged (empty) · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.8#1 server/services/market-context-engine.ts:1381 · E1 server/services/market-context-engine.ts:1389
- arm: fill `taken P` · card `taken T`
  - fill ARM: P: independent of the slope, taken only on its own missing config (server/services/market-context-engine.ts:1388) · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: taken [F1]: T: independent initialization error thrown to the caller · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.8#1 server/services/market-context-engine.ts:1381 · E2 server/services/market-context-engine.ts:1396
- arm: fill `taken P` · card `taken T`
  - fill ARM: P: independent of the slope, taken only on its own missing config (server/services/market-context-engine.ts:1395) · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: taken [F2]: T: independent initialization error thrown to the caller · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.8#1 server/services/market-context-engine.ts:1381 · E3 server/services/market-context-engine.ts:1421
- arm: fill `taken P` · card `taken T`
  - fill ARM: P: independent of the slope, taken only on its own missing config (server/services/market-context-engine.ts:1420) · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: taken [F3]: T: independent initialization error thrown to the caller · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.8#1 server/services/market-context-engine.ts:1381 · A1 server/services/market-context-engine.ts:1409
- arm: fill `S` · card `none`
- sink: fill ('server/services/market-context-engine.ts', 'computeContext') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: S: absent slope is 0.0, so the Path B slope gate admits at the 0.0 seed · SINK: server/services/market-context-engine.ts:1409 decision (regime classification) · R6: row (server/services/market-context-engine.ts:1589 archives dbs_slope 0)
  - card ARRIVES: unaffected: calculatePairRegime declares dbsSlope at server/core/metrics/market-regime.ts:234 and never reads it · ARM: none: calculatePairRegime declares dbsSlope at server/core/metrics/market-regime.ts:234 and never reads it · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E1 server/services/signal-orchestrator.ts:2609
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F2]: S: planning skip after a context built on NEUTRAL/slope 0 · R6: nothing

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E2 server/services/signal-orchestrator.ts:2611
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F3]: S: planning skip after a context built on NEUTRAL/slope 0 · R6: nothing

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E3 server/services/signal-orchestrator.ts:2624
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F4]: S: planning skip after a context built on NEUTRAL/slope 0 · R6: nothing

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E4 server/services/signal-orchestrator.ts:2626
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F5]: S: planning skip after a context built on NEUTRAL/slope 0 · R6: nothing

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E5 server/services/signal-orchestrator.ts:2651
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F6]: S: pattern dropped on ATR · R6: counter + log (server/services/signal-orchestrator.ts:2761)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E6 server/services/signal-orchestrator.ts:2670
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes the pattern-loop catch at server/services/signal-orchestrator.ts:2746 and the next symbol (on a cache hit the exit keeps its own condition) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card CLASS: taken [F7]: S: pattern dropped for no consumer · R6: counter + log (server/services/signal-orchestrator.ts:2761)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · E7 server/services/signal-orchestrator.ts:2783
- arm: fill `taken R` · card `taken S`
- R6: fill ['log'] · card ['row']
  - fill ARM: R: the symbol's pattern evaluation is skipped and the function still completes · R6: log (server/services/signal-orchestrator.ts:2761)
  - card CLASS: taken [F1]: S: cycle completes with NEUTRAL category carried as if measured · R6: row (pair-scan archive)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · A1 server/services/signal-orchestrator.ts:2585
- arm: fill `T` · card `S`
- sink: fill ('server/services/signal-orchestrator.ts', 'evaluateMarket') · card ('server/services/market-context-engine.ts', 'computeContext')
- R6: fill ['counter', 'log'] · card ['row']
  - fill ARM: T: undefined propagatedDbs makes computeContext throw for crypto on a cache miss; caught at server/services/signal-orchestrator.ts:2746 and the symbol is skipped · SINK: contained (terminates at server/services/signal-orchestrator.ts:2761: dropped, counted and logged) · R6: log + counter (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:2754)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2569 · ARM: S: context takes category NEUTRAL (slope defaulted to 0 inside) · SINK: server/services/market-context-engine.ts:1571 durable (pair-scan archive dbsCategory) · R6: row (pair-scan archive)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · A2 server/services/signal-orchestrator.ts:2707
- arm: fill `P` · card `S`
- R6: fill ['nothing'] · card ['row']
  - fill ARM: P: reached only on a cache hit; pairDbsCategory stays undefined · SINK: server/services/signal-orchestrator.ts:1569 durable (display context carried on the signal; omitted) · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2569 · ARM: S: NEUTRAL is stamped as the pair DBS category · SINK: server/services/signal-orchestrator.ts:1569 durable (signal decision context) · R6: row (signal decision context)

### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · A3 server/services/signal-orchestrator.ts:2708
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['nothing'] · card ['n/a']
  - fill ARM: P: reached only on a cache hit; pairDbsScore stays undefined · SINK: server/services/signal-orchestrator.ts:1570 durable (display context carried on the signal; omitted) · R6: nothing
  - card ARRIVES: unaffected: reads only the score, which is present · ARM: none: reads only the score, which is present · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · E1 server/services/signal-orchestrator.ts:2910
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes catch server/services/signal-orchestrator.ts:3781 then return at server/services/signal-orchestrator.ts:3793 (on a cache hit, taken on its own condition) · R6: log (server/services/signal-orchestrator.ts:3790)
  - card CLASS: taken [F1]: S: strategy filter continues on a context built with NEUTRAL/slope 0 · R6: nothing

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · E2 server/services/signal-orchestrator.ts:2944
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at server/services/market-context-engine.ts:1300 (absent DBS throws for crypto on a cache miss) → takes catch server/services/signal-orchestrator.ts:3781 then return at server/services/signal-orchestrator.ts:3793 (on a cache hit, taken on its own condition) · R6: log (server/services/signal-orchestrator.ts:3790)
  - card CLASS: taken [F2]: S: returns empty after a context built with NEUTRAL/slope 0 · R6: log (server/services/signal-orchestrator.ts:2943)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · E3 server/services/signal-orchestrator.ts:3793
- arm: fill `taken R` · card `taken S`
- R6: fill ['log'] · card ['row']
  - fill ARM: R: returns the empty list after the catch (cache miss); on a cache hit returns normally with DBS undefined · R6: log (server/services/signal-orchestrator.ts:3790)
  - card CLASS: taken [F3]: S: returns signals carrying NEUTRAL category as if measured · R6: row (pair-scan archive)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A1 server/services/signal-orchestrator.ts:2889
- arm: fill `T` · card `S`
- sink: fill ('server/services/signal-orchestrator.ts', 'evaluateSymbol') · card ('server/services/market-context-engine.ts', 'computeContext')
- R6: fill ['log'] · card ['row']
  - fill ARM: T: undefined orchestratorDbs makes computeContext throw on a cache miss; caught at server/services/signal-orchestrator.ts:3781 · SINK: contained (terminates at server/services/signal-orchestrator.ts:3793: dropped, empty list) · R6: log (server/services/signal-orchestrator.ts:3790)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2872 · ARM: S: context takes category NEUTRAL (slope defaulted to 0 inside) · SINK: server/services/market-context-engine.ts:1571 durable (pair-scan archive dbsCategory) · R6: row (pair-scan archive)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A2 server/services/signal-orchestrator.ts:3112
- arm: fill `P` · card `none`
- sink: fill ('server/services/strategy-engine.ts', 'detectVWAPPullback') · card ('n/a', '')
- R6: fill ['nothing'] · card ['n/a']
  - fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined · SINK: server/services/strategy-engine.ts:172 decision (strategy detect guards read dbsScore ?? 0) · R6: nothing
  - card ARRIVES: unaffected: reads only the score, which is present · ARM: none: reads only the score, which is present · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A3 server/services/signal-orchestrator.ts:3113
- arm: fill `P` · card `none`
- sink: fill ('server/services/strategy-engine.ts', 'detectVWAPPullback') · card ('n/a', '')
- R6: fill ['nothing'] · card ['n/a']
  - fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined · SINK: server/services/strategy-engine.ts:172 decision (strategy detect guards read dbsScore ?? 0) · R6: nothing
  - card ARRIVES: unaffected: no detector reads indicators.dbsCategory (grep of server/strategies and the services returned no reader) · ARM: none: no detector reads indicators.dbsCategory (grep of server/strategies and the services returned no reader) · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A4 server/services/signal-orchestrator.ts:3114
- sink: fill ('server/services/strategy-engine.ts', 'detectVWAPPullback') · card ('server/strategies/strong-bull-trend.ts', 'detectStrongBullTrend')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: reached only on a cache hit; the indicator DBS field is undefined · SINK: server/services/strategy-engine.ts:172 decision (strategy detect guards read dbsScore ?? 0) · R6: nothing
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2872 · ARM: P: the undefined slope goes into indicators; strong_bull_trend puts 0 in at server/strategies/strong-bull-trend.ts:79 · SINK: server/strategies/strong-bull-trend.ts:197 durable (signal metadata) · R6: log (server/strategies/strong-bull-trend.ts:170)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A5 server/services/signal-orchestrator.ts:3129
- arm: fill `P` · card `S`
- R6: fill ['nothing'] · card ['row']
  - fill ARM: P: reached only on a cache hit; the sizing-context DBS field is undefined · SINK: server/services/signal-orchestrator.ts:1569 durable (display context on the signal; omitted) · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2872 · ARM: S: NEUTRAL is stamped as the pair DBS category · SINK: server/services/signal-orchestrator.ts:1569 durable (signal decision context) · R6: row (signal decision context)

### C01 C2.8#3 server/services/signal-orchestrator.ts:2872 · A6 server/services/signal-orchestrator.ts:3130
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['nothing'] · card ['n/a']
  - fill ARM: P: reached only on a cache hit; the sizing-context DBS field is undefined · SINK: server/services/signal-orchestrator.ts:1570 durable (display context on the signal; omitted) · R6: nothing
  - card ARRIVES: unaffected: reads only the score, which is present · ARM: none: reads only the score, which is present · SINK: n/a (arm none) · R6: n/a (arm none)

### C01 C2.9#1 server/services/market-context-engine.ts:1332 · E3 server/services/market-context-engine.ts:1389
- arm: fill `taken T` · card `diverted`
  - fill ARM: T: with macro and regimeConfig present and regimeLookbacksByClass null this throws · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: diverted at server/services/market-context-engine.ts:1332 (the macro context null test is true and line 1333 throws) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.9#1 server/services/market-context-engine.ts:1332 · E4 server/services/market-context-engine.ts:1396
- arm: fill `taken T` · card `diverted`
  - fill ARM: T: with a class missing from the lookback map this throws · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: diverted at server/services/market-context-engine.ts:1332 (the macro context null test is true and line 1333 throws) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.9#1 server/services/market-context-engine.ts:1332 · E5 server/services/market-context-engine.ts:1421
- arm: fill `taken T` · card `diverted`
  - fill ARM: T: with phase boundaries null this throws · R6: log (server/services/signal-orchestrator.ts:2755, server/services/signal-orchestrator.ts:3790, server/services/vts-runner.ts:6395)
  - card CLASS: diverted at server/services/market-context-engine.ts:1332 (the macro context null test is true and line 1333 throws) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790)

### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · E1 server/services/signal-orchestrator.ts:2407
- arm: fill `taken P` · card `taken T`
  - fill ARM: P: independent of the absent input, taken only on its own condition (non-MoneyHeld error from getMoneyHeld, server/services/signal-orchestrator.ts:2407) · R6: log (server/services/signal-orchestrator.ts:2779)
  - card CLASS: taken [F2]: T: rethrows to the method catch · R6: log (server/services/signal-orchestrator.ts:2779)

### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · E3 server/services/signal-orchestrator.ts:2469
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the absent input, taken only on its own condition (signal fails validation, server/services/signal-orchestrator.ts:2459) · R6: log (server/services/signal-orchestrator.ts:2460)
  - card CLASS: taken [F4]: S: skips a signal from a run that used the literal 20 · R6: log (server/services/signal-orchestrator.ts:2460)

### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · E11 server/services/signal-orchestrator.ts:2783
- R6: fill ['log'] · card ['row']
  - fill ARM: S: normal end with the hard-coded smaLength 20 · R6: log (server/services/signal-orchestrator.ts:2775)
  - card CLASS: taken [F1]: S: signals evaluated with the literal 20 as if configured · R6: row (pair-scan archive)

### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · A1 server/services/signal-orchestrator.ts:2446
- sink: fill ('server/services/market-context-engine.ts', 'computeContext') · card ('server/services/strategy-engine.ts', 'detectSMATrendRide')
- R6: fill ['nothing'] · card ['row']
  - fill ARM: S: SMA length is not read from any store here; the literal 20 is the value · SINK: server/services/market-context-engine.ts:1276 decision (SMA used by strategies) · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2391 · ARM: S: evaluateSymbol receives smaLength 20 as the configured value · SINK: server/services/strategy-engine.ts:507 decision (SMA trend test) · R6: row (pair-scan archive)

### C01 C2.10#2 server/services/signal-orchestrator.ts:2889 · E1 server/services/signal-orchestrator.ts:2910
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the SMA length, fires on a strategy with no family (server/services/signal-orchestrator.ts:2910) · R6: nothing
  - card CLASS: taken [F1]: S: strategy filter continues on a context whose SMA used the substituted 20 · R6: nothing

### C01 C2.10#2 server/services/signal-orchestrator.ts:2889 · E2 server/services/signal-orchestrator.ts:2944
- arm: fill `taken P` · card `taken S`
  - fill ARM: P: independent of the SMA length, fires when no strategy is enabled (server/services/signal-orchestrator.ts:2942) · R6: log (server/services/signal-orchestrator.ts:2943)
  - card CLASS: taken [F2]: S: returns empty after computing SMA with the substituted 20 · R6: log (server/services/signal-orchestrator.ts:2943)

### C01 C2.10#2 server/services/signal-orchestrator.ts:2889 · E3 server/services/signal-orchestrator.ts:3793
- R6: fill ['nothing'] · card ['row']
  - fill ARM: S: normal completion with SMA period 20 substituted · R6: nothing
  - card CLASS: taken [F3]: S: returns signals evaluated on a 20-period SMA as if configured · R6: row (pair-scan archive)

### C01 C2.10#2 server/services/signal-orchestrator.ts:2889 · A7 server/services/signal-orchestrator.ts:3106
- sink: fill ('server/services/strategy-engine.ts', 'detectVWAPPullback') · card ('server/services/strategy-engine.ts', 'detectSMATrendRide')
- R6: fill ['nothing'] · card ['row']
  - fill ARM: S: sma computed with period 20 when smaLength is absent (on a cache hit the cached period is used) · SINK: server/services/strategy-engine.ts:172 decision (indicators passed to the strategy detect calls) · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2889 · ARM: S: sma is computed over the substituted 20 bars · SINK: server/services/strategy-engine.ts:507 decision (SMA trend test) · R6: row (pair-scan archive)

### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · E1 server/services/signal-orchestrator.ts:2670
- R6: fill ['counter', 'row'] · card ['counter', 'log']
  - fill ARM: R: the pattern is skipped before any signal is built (no consuming strategy in this regime) · R6: counter (per-(pattern,regime,class) drop tally, config/canonical-regime-strategy-map.ts:924-936, printed at signal-orchestrator.ts:2761; an unrecognized pattern is not tallied) + row (route_mismatch evidence signal-orchestrator.ts:2666, only if a child evaluation exists)
  - card CLASS: taken: R: no signal; the pattern is skipped (continue) · R6: counter (server/config/canonical-regime-strategy-map.ts:977, server/config/canonical-regime-strategy-map.ts:986) [recognized pattern only] + log (server/services/signal-orchestrator.ts:2761)

### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · E2 server/services/signal-orchestrator.ts:2783
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: the function completes normally after the loop; this pattern contributed no signal · R6: log (signal-orchestrator.ts:2761)
  - card CLASS: diverted at server/services/signal-orchestrator.ts:2669 (tests consuming) → takes E1 · R6: counter (server/config/canonical-regime-strategy-map.ts:977, server/config/canonical-regime-strategy-map.ts:986) [recognized pattern only] + log (server/services/signal-orchestrator.ts:2761)

### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · A1 server/services/signal-orchestrator.ts:2725
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/governance/regime-stability.ts', 'classifyStability')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: confidence = patternSig.strength when tradeSignal.confidence is absent (signal-orchestrator.ts:2688 literal), and it feeds calculateExtendedSignalMetrics baseConfidence · SINK: extendedMetrics.confidence -> sqeInput.confidence (signal-orchestrator.ts:1361) decision · R6: log (signal-orchestrator.ts:1059)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2688 · ARM: S · SINK: decision server/core/governance/regime-stability.ts:87 · R6: nothing

### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · E1 server/services/signal-orchestrator.ts:2783
- R6: fill ['counter', 'row'] · card ['counter', 'log']
  - fill ARM: R: diverted at signal-orchestrator.ts:2647-2651 (usableAtrOrCount returns null: atr_refused evidence, counter, continue) -> takes the next pattern; the function end is reached after the loop with this pattern dropped · R6: counter (patternAtrDrops, printed at signal-orchestrator.ts:2761) + row (entry-gate evidence signal-orchestrator.ts:2649, window only)
  - card CLASS: taken [F1,F2]: R: the pattern is dropped before the site and counted · R6: counter (server/core/calculations/true-range-atr.ts:100) + log (server/services/signal-orchestrator.ts:2761)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · E1 server/services/signal-orchestrator.ts:3793
- arm: fill `taken R` · card `taken P`
- R6: fill ['log'] · card ['counter', 'log']
  - fill ARM: R: returns signals without any built signal that the ATR gate refused · R6: log (signal-orchestrator.ts:1658)
  - card CLASS: taken: P: 0 passes on unchanged in sizingContext.atr to each builder call, which refuses it as invalid_atr · R6: log (server/services/signal-orchestrator.ts:1658) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A5 server/services/signal-orchestrator.ts:3147
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A7 server/services/signal-orchestrator.ts:3166
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A9 server/services/signal-orchestrator.ts:3185
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A11 server/services/signal-orchestrator.ts:3205
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A13 server/services/signal-orchestrator.ts:3225
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A15 server/services/signal-orchestrator.ts:3251
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A17 server/services/signal-orchestrator.ts:3271
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A19 server/services/signal-orchestrator.ts:3299
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A21 server/services/signal-orchestrator.ts:3424
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A23 server/services/signal-orchestrator.ts:3449
- arm: fill `R` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/signal-target-normalizer.ts', 'normalizeAndGateTarget')
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3123 · ARM: P · SINK: decision server/core/calculations/signal-target-normalizer.ts:116 · R6: log (server/services/signal-orchestrator.ts:1658) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A25 server/services/signal-orchestrator.ts:3468
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A27 server/services/signal-orchestrator.ts:3487
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A29 server/services/signal-orchestrator.ts:3512
- arm: fill `R` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/signal-target-normalizer.ts', 'normalizeAndGateTarget')
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3123 · ARM: P · SINK: decision server/core/calculations/signal-target-normalizer.ts:116 · R6: log (server/services/signal-orchestrator.ts:1658) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A31 server/services/signal-orchestrator.ts:3533
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A33 server/services/signal-orchestrator.ts:3552
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A35 server/services/signal-orchestrator.ts:3571
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A37 server/services/signal-orchestrator.ts:3598
- arm: fill `R` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/signal-target-normalizer.ts', 'normalizeAndGateTarget')
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3123 · ARM: P · SINK: decision server/core/calculations/signal-target-normalizer.ts:116 · R6: log (server/services/signal-orchestrator.ts:1658) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A39 server/services/signal-orchestrator.ts:3629
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: unaffected: the line reads or writes another field of sizingContext, not atr · ARM: none: the line reads or writes another field of sizingContext, not atr · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · A40 server/services/signal-orchestrator.ts:3709
- arm: fill `R` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/signal-target-normalizer.ts', 'normalizeAndGateTarget')
  - fill ARM: R: with ATR 0 the target gate returns invalid_atr (core/calculations/signal-target-normalizer.ts:117-121, after the rr test at :111) and the signal is dropped (signal-orchestrator.ts:1653-1665), if it passed the SQE · SINK: contained (terminates at signal-orchestrator.ts:1665: dropped) · R6: log (signal-orchestrator.ts:1658) + counter (signal-orchestrator.ts:1664)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3123 · ARM: P · SINK: decision server/core/calculations/signal-target-normalizer.ts:116 · R6: log (server/services/signal-orchestrator.ts:1658) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · A1 server/services/signal-orchestrator.ts:2708
- arm: fill `none` · card `P`
- sink: fill ('no-loc', 'none') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['nothing'] · card ['row']
  - fill ARM: none: writes a different field · SINK: none (read does not change) · R6: nothing
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2567 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · A3 server/services/signal-orchestrator.ts:2725
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: P: undefined DBS category/score stays undefined, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2707 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · E1 server/services/signal-orchestrator.ts:3793
- R6: fill ['nothing'] · card ['row']
  - fill ARM: P: returns signals; absent DBS does not change the list · R6: nothing
  - card CLASS: taken [F1,F2]: P: the absent category stays absent on sizingContext (F1); under F2 NEUTRAL is carried · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A1 server/services/signal-orchestrator.ts:3130
- arm: fill `none` · card `P`
- sink: fill ('no-loc', 'none') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: none: writes a different field · SINK: none (read does not change) · R6: nothing
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:2870 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A3 server/services/signal-orchestrator.ts:3147
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A5 server/services/signal-orchestrator.ts:3166
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A7 server/services/signal-orchestrator.ts:3185
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A9 server/services/signal-orchestrator.ts:3205
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A11 server/services/signal-orchestrator.ts:3225
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A13 server/services/signal-orchestrator.ts:3251
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A15 server/services/signal-orchestrator.ts:3271
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A17 server/services/signal-orchestrator.ts:3299
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A19 server/services/signal-orchestrator.ts:3424
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A21 server/services/signal-orchestrator.ts:3449
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['log']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3129 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A23 server/services/signal-orchestrator.ts:3468
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A25 server/services/signal-orchestrator.ts:3487
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A27 server/services/signal-orchestrator.ts:3512
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['log']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3129 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A29 server/services/signal-orchestrator.ts:3533
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A31 server/services/signal-orchestrator.ts:3552
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A33 server/services/signal-orchestrator.ts:3571
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A35 server/services/signal-orchestrator.ts:3598
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['log']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3129 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A37 server/services/signal-orchestrator.ts:3629
- arm: fill `P` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['row'] · card ['n/a']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: unaffected: the line reads sizingContext.mode only, not the DBS fields · ARM: none: the line reads sizingContext.mode only, not the DBS fields · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · A38 server/services/signal-orchestrator.ts:3709
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['log']
  - fill ARM: P: undefined DBS category is carried, so the display stamp omits pairDirectionalBias (signal-orchestrator.ts:1569-1570) · SINK: rtb signal metadata written by queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row (rtb_signals metadata lacks the key)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:3129 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E2 server/services/signal-orchestrator.ts:2557
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2557 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E3 server/services/signal-orchestrator.ts:2609
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2609 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E4 server/services/signal-orchestrator.ts:2611
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2611 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E5 server/services/signal-orchestrator.ts:2624
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2624 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E6 server/services/signal-orchestrator.ts:2626
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2626 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E7 server/services/signal-orchestrator.ts:2651
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2651 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E8 server/services/signal-orchestrator.ts:2670
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:2469 (absent value: continue to the next signal) -> takes signal-orchestrator.ts:2469; line 2670 is in the later pattern loop and depends on that loop's own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2542 exit belongs to the separate pattern-pool loop, which holds with the input present · R6: nothing

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · E9 server/services/signal-orchestrator.ts:2783
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: the function completes; the dropped signal is not forwarded · R6: log (signal-orchestrator.ts:2460)
  - card CLASS: diverted at server/services/signal-orchestrator.ts:2459 (tests validation.ok) → takes E1 · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · A2 server/services/signal-orchestrator.ts:2461
- arm: fill `none` · card `R`
- sink: fill ('no-loc', 'none') · card ('server/services/signal-orchestrator.ts', 'evaluateMarket')
- R6: fill ['nothing'] · card ['log']
  - fill ARM: none: only formats the warn line · SINK: none (read does not change) · R6: nothing
  - card ARRIVES: typed negative: server/services/signal-orchestrator.ts:3848 · ARM: R · SINK: contained (terminates at server/services/signal-orchestrator.ts:2461: dropped, the reason is only logged) · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.17#2 server/services/signal-orchestrator.ts:3844 · E1 server/services/signal-orchestrator.ts:3845
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:3845 (tests symbol/strategy only; passes when a price or confidence is absent) -> takes the later price/confidence returns · R6: nothing
  - card CLASS: taken [F1]: R: {ok:false, missing symbol} · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C2.17#2 server/services/signal-orchestrator.ts:3844 · E2 server/services/signal-orchestrator.ts:3846
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:3846 (tests symbol/strategy only; passes when a price or confidence is absent) -> takes the later price/confidence returns · R6: nothing
  - card CLASS: taken [F2]: R: {ok:false, missing strategy} · R6: log (server/services/signal-orchestrator.ts:2461)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E3 server/services/signal-orchestrator.ts:858
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F5]: R: null; refused because grid rejects · R6: log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E4 server/services/signal-orchestrator.ts:873
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F6]: R: null; refused because stop distance invalid after rounding · R6: log (server/services/signal-orchestrator.ts:869)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E5 server/services/signal-orchestrator.ts:902
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F7]: R: null; refused because symbol unmappable · R6: log (server/services/signal-orchestrator.ts:900) + counter (server/services/signal-orchestrator.ts:901)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E7 server/services/signal-orchestrator.ts:936
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F8]: R: null; refused because strategy disabled for class · R6: log (server/services/signal-orchestrator.ts:934) + counter (server/services/signal-orchestrator.ts:935)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E8 server/services/signal-orchestrator.ts:984
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F9]: R: null; refused because sizing zero · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E9 server/services/signal-orchestrator.ts:1010
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F10]: R: null; refused because no live regime inputs · R6: log (server/services/signal-orchestrator.ts:1006) + counter (server/services/signal-orchestrator.ts:1005)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E10 server/services/signal-orchestrator.ts:1055
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F11]: R: null; refused because extended metrics null · R6: log (server/services/signal-orchestrator.ts:1051)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E12 server/services/signal-orchestrator.ts:1297
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F12]: R: null; refused because fill policy refuses · R6: row (server/services/signal-orchestrator.ts:1272) + log (server/services/signal-orchestrator.ts:1262)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E13 server/services/signal-orchestrator.ts:1316
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F13]: R: null; refused because sided RR floor refuses · R6: log (server/services/signal-orchestrator.ts:1314) + counter (server/services/signal-orchestrator.ts:1315)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E14 server/services/signal-orchestrator.ts:1510
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F14]: R: null; refused because SQE rejects · R6: row (server/services/signal-orchestrator.ts:1440) + log (server/services/signal-orchestrator.ts:1430)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E15 server/services/signal-orchestrator.ts:1540
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F15]: R: null; refused because position cap refuses · R6: log (server/services/signal-orchestrator.ts:1535) + counter (server/services/signal-orchestrator.ts:1539)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E16 server/services/signal-orchestrator.ts:1549
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F16]: R: null; refused because position cap check throws · R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E17 server/services/signal-orchestrator.ts:1621
- arm: fill `unreachable` · card `taken T`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F17]: T: throws to the caller (max holding invalid) · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E18 server/services/signal-orchestrator.ts:1665
- arm: fill `unreachable` · card `taken R`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F18]: R: null; refused because target gate refuses · R6: log (server/services/signal-orchestrator.ts:1658, server/services/signal-orchestrator.ts:1660) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · E19 server/services/signal-orchestrator.ts:2296
- arm: fill `unreachable` · card `taken P`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:676/706 (the refusal returns null) · R6: nothing
  - card CLASS: taken [F19]: P: sizedSignal returned; the sided levels come from the earlier stamp, the absent quote is not used · R6: nothing

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · A1 server/services/signal-orchestrator.ts:676
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/observability/active-funnel-tracker.ts', 'recordActivePreSqeReject')
  - fill ARM: R: unreadable knobs: _cbRefuse returns null · SINK: contained (terminates at signal-orchestrator.ts:676: dropped) · R6: log (signal-orchestrator.ts:670) + counter (signal-orchestrator.ts:672)
  - card ARRIVES: typed negative: server/services/signal-orchestrator.ts:676 · ARM: R · SINK: durable server/core/observability/active-funnel-tracker.ts:379 · R6: log (server/services/signal-orchestrator.ts:670) + counter (server/services/signal-orchestrator.ts:672)

### C02 C3.2#1 server/services/signal-orchestrator.ts:669 · A2 server/services/signal-orchestrator.ts:706
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/observability/active-funnel-tracker.ts', 'recordActivePreSqeReject')
  - fill ARM: R: no transactable quote or bad stamp: _cbRefuse returns null · SINK: contained (terminates at signal-orchestrator.ts:706: dropped) · R6: log (signal-orchestrator.ts:670) + counter (signal-orchestrator.ts:672)
  - card ARRIVES: typed negative: server/core/trading/crypto-birth-levels.ts:163 · ARM: R · SINK: durable server/core/observability/active-funnel-tracker.ts:379 · R6: log (server/services/signal-orchestrator.ts:670) + counter (server/services/signal-orchestrator.ts:672)

### C02 C3.3#1 server/markets/venue-grid-resolver.ts:194 · E2 server/markets/venue-grid-resolver.ts:211
- arm: fill `taken S` · card `taken P`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: passthrough (prices left unrounded) for grid_unknown on a derived-grid class · R6: nothing
  - card CLASS: taken [F1]: P: {action: passthrough, reason: grid_unknown}; the price goes on unrounded · R6: log (server/services/signal-orchestrator.ts:809) + counter (server/services/signal-orchestrator.ts:817)

### C02 C3.3#1 server/markets/venue-grid-resolver.ts:194 · E3 server/markets/venue-grid-resolver.ts:217
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: R: reject as venue_pairs_service_unready (published class, map not loaded) · R6: nothing
  - card CLASS: taken [F2]: R: {action: reject, venue_pairs_service_unready} · R6: log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)

### C02 C3.3#1 server/markets/venue-grid-resolver.ts:194 · E4 server/markets/venue-grid-resolver.ts:219
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: R: reject with the roundTripleToGrid reason · R6: nothing
  - card CLASS: taken [F3]: R: {action: reject, reason} · R6: log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E3 server/services/signal-orchestrator.ts:902
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F4]: R: null; refused because symbol unmappable · R6: log (server/services/signal-orchestrator.ts:900) + counter (server/services/signal-orchestrator.ts:901)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E4 server/services/signal-orchestrator.ts:917
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:916 assetClass is stamped on this path, which holds with the input present · R6: nothing

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E5 server/services/signal-orchestrator.ts:936
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F5]: R: null; refused because strategy disabled · R6: log (server/services/signal-orchestrator.ts:934) + counter (server/services/signal-orchestrator.ts:935)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E6 server/services/signal-orchestrator.ts:984
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F6]: R: null; refused because sizing zero · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E7 server/services/signal-orchestrator.ts:1010
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F7]: R: null; refused because no live regime inputs · R6: log (server/services/signal-orchestrator.ts:1006) + counter (server/services/signal-orchestrator.ts:1005)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E8 server/services/signal-orchestrator.ts:1055
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F8]: R: null; refused because metrics null · R6: log (server/services/signal-orchestrator.ts:1051)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E9 server/services/signal-orchestrator.ts:1221
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:1216 the sided seam writes the sided flag and bid together, which holds with the input present · R6: nothing

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E10 server/services/signal-orchestrator.ts:1297
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F9]: R: null; refused because fill policy refuses · R6: row (server/services/signal-orchestrator.ts:1272) + log (server/services/signal-orchestrator.ts:1262)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E11 server/services/signal-orchestrator.ts:1316
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:1305 the sided floor is crypto_spot only, not the derived class, which holds with the input present · R6: nothing

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E12 server/services/signal-orchestrator.ts:1510
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F10]: R: null; refused because SQE rejects · R6: row (server/services/signal-orchestrator.ts:1440) + log (server/services/signal-orchestrator.ts:1430)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E13 server/services/signal-orchestrator.ts:1540
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F11]: R: null; refused because position cap refuses · R6: log (server/services/signal-orchestrator.ts:1535) + counter (server/services/signal-orchestrator.ts:1539)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E14 server/services/signal-orchestrator.ts:1549
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F12]: R: null; refused because position cap check throws · R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E15 server/services/signal-orchestrator.ts:1621
- arm: fill `diverted` · card `taken T`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F13]: T: throws to the caller, max holding invalid · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E16 server/services/signal-orchestrator.ts:1665
- arm: fill `diverted` · card `taken R`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F14]: R: null; refused because target gate refuses · R6: log (server/services/signal-orchestrator.ts:1658, server/services/signal-orchestrator.ts:1660) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E17 server/services/signal-orchestrator.ts:2296
- arm: fill `diverted` · card `taken P`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F1]: P: sizedSignal with unrounded levels, stamped gridAtBirth resolved:false · R6: row (server/core/rtb/ready_to_buy_service.ts:3048) + counter (server/services/signal-orchestrator.ts:817) + log (server/services/signal-orchestrator.ts:809)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · E18 server/services/signal-orchestrator.ts:2297
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at signal-orchestrator.ts:858 (published class returns null) -> takes signal-orchestrator.ts:858; on the passthrough arm unrounded prices flow on and this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2296 unconditional return, which holds with the input present · R6: nothing

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A1 server/services/signal-orchestrator.ts:808
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/observability/active-funnel-tracker.ts', 'recordActivePreSqeReject')
  - fill ARM: S: derived-class grid absent: passthrough branch, prices stay unrounded and are stamped gridAtBirth resolved:false · SINK: rawSignal prices -> sizing (signal-orchestrator.ts:961) decision · R6: log (signal-orchestrator.ts:809) + counter (signal-orchestrator.ts:817)
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:211 · ARM: P · SINK: durable server/core/observability/active-funnel-tracker.ts:379 · R6: log (server/services/signal-orchestrator.ts:809) + counter (server/services/signal-orchestrator.ts:817)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A2 server/services/signal-orchestrator.ts:817
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/observability/active-funnel-tracker.ts', 'recordActivePreSqeReject')
- R6: fill ['counter', 'log'] · card ['counter']
  - fill ARM: S: passthrough counted (not a reject) · SINK: contained (terminates at signal-orchestrator.ts:818: out of scope; in-memory funnel counter) · R6: counter (signal-orchestrator.ts:817), or log (uncountable class, signal-orchestrator.ts:818)
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:211 · ARM: P · SINK: durable server/core/observability/active-funnel-tracker.ts:379 · R6: counter (server/services/signal-orchestrator.ts:817)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A3 server/services/signal-orchestrator.ts:818
- arm: fill `S` · card `P`
- R6: fill ['counter', 'log'] · card ['log']
  - fill ARM: S: passthrough counted (not a reject) · SINK: contained (terminates at signal-orchestrator.ts:818: out of scope; in-memory funnel counter) · R6: counter (signal-orchestrator.ts:817), or log (uncountable class, signal-orchestrator.ts:818)
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:211 · ARM: P · SINK: contained (terminates at server/services/signal-orchestrator.ts:818: dropped, log only) · R6: log (server/services/signal-orchestrator.ts:818)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A4 server/services/signal-orchestrator.ts:832
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['log', 'row']
  - fill ARM: S: stamps gridAtBirth resolved:false with the reason · SINK: rtb signal metadata gridAtBirth via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:211 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048) + log (server/services/signal-orchestrator.ts:809)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A6 server/services/signal-orchestrator.ts:846
- sink: fill ('server/services/signal-orchestrator.ts', 'alertVenuePairsServiceUnready') · card ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy')
- R6: fill ['row'] · card ['log']
  - fill ARM: R: service unready additionally raises a critical system alert once per process · SINK: system alert written by addAlert (signal-orchestrator.ts:109-121) durable · R6: row (system alert)
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:217 · ARM: R · SINK: durable server/services/signal-orchestrator.ts:846 · R6: log (server/services/signal-orchestrator.ts:853)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A7 server/services/signal-orchestrator.ts:849
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/observability/active-funnel-tracker.ts', 'recordActivePreSqeReject')
  - fill ARM: R: rejection counted under grid_* · SINK: contained (terminates at signal-orchestrator.ts:858: dropped) · R6: counter (signal-orchestrator.ts:796), or log for an uncountable class
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:219 · ARM: R · SINK: durable server/core/observability/active-funnel-tracker.ts:379 · R6: log (server/services/signal-orchestrator.ts:853) + counter (server/services/signal-orchestrator.ts:849)

### C02 C3.3#2 server/services/signal-orchestrator.ts:807 · A8 server/services/signal-orchestrator.ts:854
- sink: fill ('no-loc', 'none') · card ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy')
  - fill ARM: R: only formats the reject log line · SINK: none (log only) · R6: log (signal-orchestrator.ts:853)
  - card ARRIVES: typed negative: server/markets/venue-grid-resolver.ts:219 · ARM: R · SINK: contained (terminates at server/services/signal-orchestrator.ts:854: dropped, log only) · R6: log (server/services/signal-orchestrator.ts:853)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E2 server/services/signal-orchestrator.ts:936
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E3 server/services/signal-orchestrator.ts:984
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E4 server/services/signal-orchestrator.ts:1010
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E5 server/services/signal-orchestrator.ts:1055
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E6 server/services/signal-orchestrator.ts:1221
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E7 server/services/signal-orchestrator.ts:1297
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E8 server/services/signal-orchestrator.ts:1316
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E9 server/services/signal-orchestrator.ts:1510
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E10 server/services/signal-orchestrator.ts:1540
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E11 server/services/signal-orchestrator.ts:1549
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E12 server/services/signal-orchestrator.ts:1621
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E13 server/services/signal-orchestrator.ts:1665
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.4#1 server/services/signal-orchestrator.ts:916 · E14 server/services/signal-orchestrator.ts:2296
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:917 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:916 (tests _stampedAssetClass) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · E1 server/services/active-position-sizing.ts:194
- R6: fill ['log'] · card ['counter', 'log']
  - fill ARM: R: returns {quantity 0, estimatedValue 0}: portfolioValue absent · R6: log (active-position-sizing.ts:193)
  - card CLASS: taken [F1]: R: invalidResult (zero size) · R6: log (server/services/active-position-sizing.ts:193) + counter (server/services/signal-orchestrator.ts:983) by the caller

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · E2 server/services/active-position-sizing.ts:199
- R6: fill ['log'] · card ['counter', 'log']
  - fill ARM: R: returns {quantity 0, estimatedValue 0}: entryPrice absent · R6: log (active-position-sizing.ts:198)
  - card CLASS: taken [F2]: R: invalidResult (zero size) · R6: log (server/services/active-position-sizing.ts:198) + counter (server/services/signal-orchestrator.ts:983) by the caller

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · E3 server/services/active-position-sizing.ts:204
- R6: fill ['log'] · card ['counter', 'log']
  - fill ARM: R: returns {quantity 0, estimatedValue 0}: stopPrice absent · R6: log (active-position-sizing.ts:203)
  - card CLASS: taken [F3]: R: invalidResult (zero size) · R6: log (server/services/active-position-sizing.ts:203) + counter (server/services/signal-orchestrator.ts:983) by the caller

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · E4 server/services/active-position-sizing.ts:210
- arm: fill `taken R` · card `diverted`
  - fill ARM: R: returns {quantity 0, estimatedValue 0}: stop distance zero (absent prices return earlier at :199/:204) · R6: log (active-position-sizing.ts:209)
  - card CLASS: diverted at server/services/active-position-sizing.ts:202 (tests stopPrice presence) → takes E3 · R6: log (server/services/active-position-sizing.ts:203)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A1 server/services/active-position-sizing.ts:197
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: an absent entryPrice returns zero size at :199 · SINK: contained (terminates at signal-orchestrator.ts:981: signal dropped, sizing_zero) · R6: log (active-position-sizing.ts:198) + counter (signal-orchestrator.ts:983)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A2 server/services/active-position-sizing.ts:198
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:198)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A3 server/services/active-position-sizing.ts:202
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: an absent stopPrice returns zero size at :204 · SINK: contained (terminates at signal-orchestrator.ts:981: signal dropped) · R6: log (active-position-sizing.ts:203) + counter (signal-orchestrator.ts:983)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A4 server/services/active-position-sizing.ts:203
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:203)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A5 server/services/active-position-sizing.ts:208
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log'] · card ['n/a']
  - fill ARM: R: stopDistance 0 returns zero size (absent prices have already returned at :199/:204) · SINK: contained (terminates at signal-orchestrator.ts:981: signal dropped) · R6: log (active-position-sizing.ts:209) + counter (signal-orchestrator.ts:983)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A6 server/services/active-position-sizing.ts:209
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:209)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A7 server/services/active-position-sizing.ts:232
- arm: fill `R` · card `none`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('n/a', '')
- R6: fill ['counter', 'log', 'row'] · card ['n/a']
  - fill ARM: R: absent guardrail field (maxPositionPercentPct or maxTotalExposurePct): refuses, returns invalidResult · SINK: contained (terminates at signal-orchestrator.ts:981: signal dropped) · R6: log (active-position-sizing.ts:233) + counter (rtb-metrics-service.ts:362, alert row after threshold) + counter (signal-orchestrator.ts:983)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A8 server/services/active-position-sizing.ts:233
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:233)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A12 server/services/active-position-sizing.ts:270
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:270)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#1 server/services/active-position-sizing.ts:192 · A17 server/services/active-position-sizing.ts:290
- arm: fill `R` · card `none`
- sink: fill ('no-loc', 'none') · card ('n/a', '')
- R6: fill ['log'] · card ['n/a']
  - fill ARM: R: only formats that guard's log line · SINK: none (log only) · R6: log (active-position-sizing.ts:290)
  - card ARRIVES: unaffected: this read is of the global Number or console object, which carries none of the absent input · ARM: none: this read is of the global Number or console object, which carries none of the absent input · SINK: n/a (arm none) · R6: n/a (arm none)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E2 server/services/signal-orchestrator.ts:1010
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E3 server/services/signal-orchestrator.ts:1055
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E4 server/services/signal-orchestrator.ts:1221
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E5 server/services/signal-orchestrator.ts:1297
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E6 server/services/signal-orchestrator.ts:1316
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E7 server/services/signal-orchestrator.ts:1510
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E8 server/services/signal-orchestrator.ts:1540
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E9 server/services/signal-orchestrator.ts:1549
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E10 server/services/signal-orchestrator.ts:1621
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E11 server/services/signal-orchestrator.ts:1665
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.5#2 server/services/signal-orchestrator.ts:983 · E12 server/services/signal-orchestrator.ts:2296
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:984 (unconditional return in the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:981 (tests the zero sizing result) → takes E1 · R6: log (server/services/signal-orchestrator.ts:982) + counter (server/services/signal-orchestrator.ts:983)

### C02 C3.7#1 server/core/metrics/quality_index.ts:207 · E2 server/core/metrics/quality_index.ts:221
- arm: fill `diverted` · card `taken S`
  - fill ARM: diverted at quality_index.ts:212 (guard true when an input is absent) -> takes :213 · R6: nothing
  - card CLASS: taken [F2]: S: a 24h-range estimate as the volatility · R6: nothing

### C02 C3.7#2 server/core/metrics/quality_index.ts:270 · A1 server/core/metrics/quality_index.ts:277
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/governance/regime-stability.ts', 'classifyStability')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: default/estimated volatility drives expectedDuration and profitRate · SINK: profitRate -> sqeSignalInput (signal-orchestrator.ts:1689) -> rtb row durable · R6: log (quality_index.ts:296 confidence, :324 metrics)
  - card ARRIVES: substituted value: server/core/metrics/quality_index.ts:270 · ARM: S · SINK: decision server/core/governance/regime-stability.ts:87 · R6: nothing

### C02 C3.7#2 server/core/metrics/quality_index.ts:270 · A2 server/core/metrics/quality_index.ts:289
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/governance/regime-stability.ts', 'classifyStability')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: default/estimated volatility drives baseConfidence · SINK: confidence -> sqeInput (signal-orchestrator.ts:1361) decision · R6: log (quality_index.ts:296 confidence, :324 metrics)
  - card ARRIVES: substituted value: server/core/metrics/quality_index.ts:270 · ARM: S · SINK: decision server/core/governance/regime-stability.ts:87 · R6: nothing

### C02 C3.7#2 server/core/metrics/quality_index.ts:270 · A3 server/core/metrics/quality_index.ts:301
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/utils/score-calculator.ts', 'calculateRegimeWeight')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: default/estimated volatility drives regimeWeight · SINK: regimeWeight -> sqeInput (signal-orchestrator.ts:1361-1366) decision · R6: log (quality_index.ts:296 confidence, :324 metrics)
  - card ARRIVES: substituted value: server/core/metrics/quality_index.ts:270 · ARM: S · SINK: decision server/core/utils/score-calculator.ts:151 · R6: nothing

### C02 C3.7#2 server/core/metrics/quality_index.ts:270 · A4 server/core/metrics/quality_index.ts:332
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/services/data-aggregator.ts', 'flush')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: the substituted volatility is returned in the metrics object · SINK: volatility -> sqeInput.volatility (signal-orchestrator.ts:1365) decision · R6: log (quality_index.ts:296 confidence, :324 metrics)
  - card ARRIVES: substituted value: server/core/metrics/quality_index.ts:270 · ARM: S · SINK: durable server/services/data-aggregator.ts:136 · R6: nothing

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E1 server/services/signal-orchestrator.ts:1510
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['log', 'row']
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F1]: R: null; SQE refusal · R6: row (server/services/signal-orchestrator.ts:1440) + log (server/services/signal-orchestrator.ts:1430)

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E2 server/services/signal-orchestrator.ts:1540
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F2]: R: null; position cap · R6: log (server/services/signal-orchestrator.ts:1535) + counter (server/services/signal-orchestrator.ts:1539)

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E3 server/services/signal-orchestrator.ts:1549
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F3]: R: null; cap check failed closed · R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E4 server/services/signal-orchestrator.ts:1621
- arm: fill `taken S` · card `taken T`
- R6: fill ['nothing'] · card ['log']
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F4]: T: throws to the caller · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E5 server/services/signal-orchestrator.ts:1665
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F5]: R: null; target gate · R6: log (server/services/signal-orchestrator.ts:1658, server/services/signal-orchestrator.ts:1660) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C3.7#3 server/services/signal-orchestrator.ts:1365 · E7 server/services/signal-orchestrator.ts:2297
- arm: fill `taken S` · card `unreachable`
  - fill ARM: S: the 0.3 stand-in is in sqeInput; this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2296 unconditional return, which holds with the input present · R6: nothing

### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · E1 server/services/signal-orchestrator.ts:2296
- R6: fill ['row'] · card ['nothing']
  - fill ARM: S: returns the sized signal; the queued copy holds the 0.3 stand-in · R6: row (rtb signal)
  - card CLASS: taken: S: sizedSignal; 0.3 sits in the queue input where volatility is absent · R6: nothing

### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · A1 server/services/signal-orchestrator.ts:1793
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['nothing']
  - fill ARM: S: volatility 0.3 is queued (signal-orchestrator.ts:1695) · SINK: rtb signal row via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1695 · ARM: S · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:3048: dropped, the insert carries no volatility) · R6: nothing

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E1 server/services/signal-orchestrator.ts:1221
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F1]: R: null; refused: malformed sided stamp · R6: log (server/services/signal-orchestrator.ts:1219) + counter (server/services/signal-orchestrator.ts:1220)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E2 server/services/signal-orchestrator.ts:1297
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['log', 'row']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F2]: R: null; refused: fill policy · R6: row (server/services/signal-orchestrator.ts:1272) + log (server/services/signal-orchestrator.ts:1262)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E3 server/services/signal-orchestrator.ts:1316
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F3]: R: null; refused: sided RR floor · R6: log (server/services/signal-orchestrator.ts:1314) + counter (server/services/signal-orchestrator.ts:1315)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E4 server/services/signal-orchestrator.ts:1510
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['log', 'row']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F4]: R: null; refused: SQE · R6: row (server/services/signal-orchestrator.ts:1440) + log (server/services/signal-orchestrator.ts:1430)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E5 server/services/signal-orchestrator.ts:1540
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F5]: R: null; refused: position cap · R6: log (server/services/signal-orchestrator.ts:1535) + counter (server/services/signal-orchestrator.ts:1539)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E6 server/services/signal-orchestrator.ts:1549
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F6]: R: null; refused: cap check failed closed · R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E7 server/services/signal-orchestrator.ts:1621
- arm: fill `taken S` · card `taken T`
- R6: fill ['nothing'] · card ['log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F7]: T: throws to the caller: max holding missing · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E8 server/services/signal-orchestrator.ts:1665
- arm: fill `taken S` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: taken [F8]: R: null; refused: target gate · R6: log (server/services/signal-orchestrator.ts:1658, server/services/signal-orchestrator.ts:1660) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · E10 server/services/signal-orchestrator.ts:2297
- arm: fill `taken S` · card `unreachable`
  - fill ARM: S: the default-based stability has been used; this exit is decided by its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2296 unconditional return, which holds with the input present · R6: nothing

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · A1 server/services/signal-orchestrator.ts:1137
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/filters/signal_quality_evaluator.ts', 'evaluateSignalQuality')
  - fill ARM: S: stability is computed from constants driftScore 0.5, volZ 0 and confidence or 0.5 (signal-orchestrator.ts:1132-1136) · SINK: sqeInput.regimeStability (signal-orchestrator.ts:1366) decision · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1135 · ARM: S · SINK: decision server/core/filters/signal_quality_evaluator.ts:609 · R6: nothing

### C02 C3.9#1 server/services/signal-orchestrator.ts:1122 · A2 server/services/signal-orchestrator.ts:1366
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/filters/signal_quality_evaluator.ts', 'evaluateSignalQuality')
  - fill ARM: S: that stability goes into the SQE input; governance gate runs in shadow at birth (signal-orchestrator.ts:1388) · SINK: SQE evaluate (signal-orchestrator.ts:1388) decision · R6: nothing
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1135 · ARM: S · SINK: decision server/core/filters/signal_quality_evaluator.ts:609 · R6: nothing

### C02 C3.10#1 server/services/active-filter-pool.ts:739 · E1 server/services/active-filter-pool.ts:741
- arm: fill `taken R` · card `taken P`
  - fill ARM: R: returns null when the pool has no entry · R6: nothing
  - card CLASS: taken [F1]: P: null (no FX5 data) to the caller · R6: nothing

### C02 C3.10#1 server/services/active-filter-pool.ts:739 · E2 server/services/active-filter-pool.ts:743
- arm: fill `diverted` · card `taken P`
  - fill ARM: diverted at active-filter-pool.ts:741 (no entry returns null) -> takes :741; with an entry lacking di/dbsScore it is P: undefined fields returned · R6: nothing
  - card CLASS: taken [F2]: P: object whose absent fields stay undefined · R6: nothing

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E1 server/services/signal-orchestrator.ts:1221
- arm: fill `taken P` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: taken [F1]: R: null; refused: malformed sided stamp · R6: log (server/services/signal-orchestrator.ts:1219) + counter (server/services/signal-orchestrator.ts:1220)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E2 server/services/signal-orchestrator.ts:1297
- arm: fill `taken S` · card `taken R`
- R6: fill ['log'] · card ['log', 'row']
  - fill ARM: S: kernel default DI/DBS go into netEV, on which this exit depends · R6: log (signal-orchestrator.ts:1319 or the refusal log)
  - card CLASS: taken [F2]: R: null; refused: fill policy · R6: row (server/services/signal-orchestrator.ts:1272) + log (server/services/signal-orchestrator.ts:1262)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E3 server/services/signal-orchestrator.ts:1316
- arm: fill `taken S` · card `taken R`
- R6: fill ['log'] · card ['counter', 'log']
  - fill ARM: S: kernel default DI/DBS go into netEV, on which this exit depends · R6: log (signal-orchestrator.ts:1319 or the refusal log)
  - card CLASS: taken [F3]: R: null; refused: sided RR floor · R6: log (server/services/signal-orchestrator.ts:1314) + counter (server/services/signal-orchestrator.ts:1315)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E4 server/services/signal-orchestrator.ts:1510
- arm: fill `taken S` · card `taken R`
- R6: fill ['log'] · card ['log', 'row']
  - fill ARM: S: kernel default DI/DBS go into netEV, on which this exit depends · R6: log (signal-orchestrator.ts:1319 or the refusal log)
  - card CLASS: taken [F4]: R: null; refused: SQE · R6: row (server/services/signal-orchestrator.ts:1440) + log (server/services/signal-orchestrator.ts:1430)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E5 server/services/signal-orchestrator.ts:1540
- arm: fill `taken P` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: taken [F5]: R: null; refused: position cap · R6: log (server/services/signal-orchestrator.ts:1535) + counter (server/services/signal-orchestrator.ts:1539)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E6 server/services/signal-orchestrator.ts:1549
- arm: fill `taken P` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: taken [F6]: R: null; refused: cap check failed closed · R6: log (server/services/signal-orchestrator.ts:1547) + counter (server/services/signal-orchestrator.ts:1548)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E7 server/services/signal-orchestrator.ts:1621
- arm: fill `taken P` · card `taken T`
- R6: fill ['nothing'] · card ['log']
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: taken [F7]: T: throws to the caller: max holding missing · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E8 server/services/signal-orchestrator.ts:1665
- arm: fill `taken P` · card `taken R`
- R6: fill ['nothing'] · card ['counter', 'log']
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: taken [F8]: R: null; refused: target gate · R6: log (server/services/signal-orchestrator.ts:1658, server/services/signal-orchestrator.ts:1660) + counter (server/services/signal-orchestrator.ts:1664)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · E10 server/services/signal-orchestrator.ts:2297
- arm: fill `taken P` · card `unreachable`
  - fill ARM: P: fx5 absence does not decide this exit; it is taken on its own condition · R6: nothing
  - card CLASS: unreachable: server/services/signal-orchestrator.ts:2296 unconditional return, which holds with the input present · R6: nothing

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A1 server/services/signal-orchestrator.ts:1179
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/net-expectancy-kernel.ts', 'computeNetExpectancyKernel')
- R6: fill ['log', 'row'] · card ['row']
  - fill ARM: P: crypto passes fx5 dbsScore undefined on; xStock reads the MCE context instead (signal-orchestrator.ts:387-392) · SINK: decideMakerTaker dbsScore (signal-orchestrator.ts:1242) decision · R6: row (rtb dbs_score_at_queue null) + log (signal-orchestrator.ts:1319)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155 · ARM: P · SINK: decision server/core/calculations/net-expectancy-kernel.ts:113, then durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A2 server/services/signal-orchestrator.ts:1240
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/calculations/net-expectancy-kernel.ts', 'computeNetExpectancyKernel')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: P: DI undefined, kernel default applies · SINK: chosenNetEv from decideMakerTaker (signal-orchestrator.ts:1240-1261) decision · R6: log (signal-orchestrator.ts:1319)
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155 · ARM: P · SINK: decision server/core/calculations/net-expectancy-kernel.ts:116 · R6: nothing

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A3 server/services/signal-orchestrator.ts:1594
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: P: no pool key stamped · SINK: rtb signal metadata via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A4 server/services/signal-orchestrator.ts:1594
- arm: fill `P` · card `R`
- R6: fill ['row'] · card ['nothing']
  - fill ARM: P: no pool key stamped · SINK: rtb signal metadata via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: not reached: server/services/signal-orchestrator.ts:1594 · ARM: R · SINK: contained (terminates at server/services/signal-orchestrator.ts:1594: the pool stamp is not written) · R6: nothing

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A5 server/services/signal-orchestrator.ts:1601
- arm: fill `P` · card `S`
- R6: fill ['row'] · card ['nothing']
  - fill ARM: P: with fx5Data absent and no xStock depth the liquidity stamp is skipped · SINK: rtb signal metadata (signal-orchestrator.ts:1793) durable · R6: row (key absent)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1601 · ARM: S · SINK: decision server/services/signal-orchestrator.ts:1601 · R6: nothing

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A7 server/services/signal-orchestrator.ts:1697
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: S: volume24h is null · SINK: rtb signal row (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.10#2 server/services/signal-orchestrator.ts:1155 · A8 server/services/signal-orchestrator.ts:1701
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: S: diAtQueue (and dbs for crypto) null · SINK: rtb signal row (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1155 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · E1 server/services/signal-orchestrator.ts:2296
- arm: fill `taken S` · card `taken P`
  - fill ARM: S: returns the sized signal; the queued row carries null at-queue inputs · R6: row (rtb signal)
  - card CLASS: taken [F1,F2]: P: sizedSignal; queue input carries diAtQueue null · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · A1 server/services/signal-orchestrator.ts:1793
- arm: fill `S` · card `P`
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: S: diAtQueue, dbsScoreAtQueue and volume24h are written null · SINK: rtb signal row via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: raw absence: server/services/signal-orchestrator.ts:1701 · ARM: P · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · E1 server/services/signal-orchestrator.ts:2296
- R6: fill ['row'] · card ['nothing']
  - fill ARM: S: returns the sized signal with the same substitute (signal-orchestrator.ts:2267) · R6: row (rtb signal)
  - card CLASS: taken: S: sizedSignal; confidence stands in for hybridScore in the queue input · R6: nothing

### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · A1 server/services/signal-orchestrator.ts:1793
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
- R6: fill ['row'] · card ['nothing']
  - fill ARM: S: hybridScore = extendedMetrics.confidence (signal-orchestrator.ts:1692) · SINK: rtb signal row via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1692 · ARM: S · SINK: contained (terminates at server/core/rtb/ready_to_buy_service.ts:3048: dropped, the insert carries no hybridScore) · R6: nothing

### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · E1 server/services/signal-orchestrator.ts:2296
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: returns the signal with the substitute hybridScore · R6: log (signal-orchestrator.ts:2275)
  - card CLASS: taken: S: sizedSignal carrying confidence as hybridScore · R6: nothing

### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · A1 server/services/signal-orchestrator.ts:2296
- sink: fill ('server/services/signal-orchestrator.ts', 'evaluateSymbol') · card ('server/services/active-portfolio-manager.ts', 'start')
- R6: fill ['log'] · card ['nothing']
  - fill ARM: S: the returned signal carries hybridScore = confidence · SINK: sizedSignal -> signals -> validateStrategySignal/NetEV filter (signal-orchestrator.ts:3731) decision; the hybrid path overwrites it at signal-orchestrator.ts:3712-3714 · R6: log (signal-orchestrator.ts:2275)
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:2267 · ARM: S · SINK: contained (terminates at server/services/active-portfolio-manager.ts:236: dropped, the paper callback only logs) · R6: nothing

### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · A1 server/services/signal-orchestrator.ts:1793
- sink: fill ('server/services/signal-orchestrator.ts', 'buildSizedSignalForStrategy') · card ('server/core/rtb/ready_to_buy_service.ts', 'queueSQESignal')
  - fill ARM: S: signalType 'QUANT' when neither rawSignal.signalType nor metadata.signalType is set (signal-orchestrator.ts:1712) · SINK: rtb signal row via queueSQESignal (signal-orchestrator.ts:1793) durable · R6: row
  - card ARRIVES: substituted value: server/services/signal-orchestrator.ts:1712 · ARM: S · SINK: durable server/core/rtb/ready_to_buy_service.ts:3048 · R6: row (server/core/rtb/ready_to_buy_service.ts:3048)

### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · E2 server/services/signal-orchestrator.ts:1665
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:1621 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:1620 (tests _rawMaxHoldingMs) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · E3 server/services/signal-orchestrator.ts:2296
- arm: fill `unreachable` · card `diverted`
  - fill ARM: unreachable from the site: signal-orchestrator.ts:1621 (unconditional throw inside the guard) · R6: nothing
  - card CLASS: diverted at server/services/signal-orchestrator.ts:1620 (tests _rawMaxHoldingMs) → takes E1 · R6: log (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2755, server/asset_classes/xstock_spot/active-dispatch.ts:301)

### C02 C3.14#3 server/services/strategy-engine.ts:66 · E1 server/services/strategy-engine.ts:70
- arm: fill `diverted` · card `unreachable`
  - fill ARM: diverted at strategy-engine.ts:70 (signal is present, guard false; an absent max-hold does not take this return) -> takes the stamping path at :89-91 · R6: nothing
  - card CLASS: unreachable: server/services/strategy-engine.ts:70 the signal object is non-null, which holds with the input present · R6: nothing
