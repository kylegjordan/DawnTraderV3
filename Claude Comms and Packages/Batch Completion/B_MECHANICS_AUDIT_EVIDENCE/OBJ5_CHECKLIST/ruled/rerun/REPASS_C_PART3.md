# R1 re-pass C/D · part 3 of 5 · 100 items (Langston 1585465971458576556)

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'config_lookup_failed'}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100; compared non-throw arm 'config_row_missing' at server/asset_classes/xstock_spot/global-filter.ts:103-105)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: `await getConstant` is outside any try and rejects if the module_constants select fails on a cache miss (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:116-126, server/services/module-constants-service.ts:184) / a getScreenerFilters rejection is caught and returns {passed:false, failureReason:'pattern_config_lookup_failed_<msg>'}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-164; compared non-throw arm 'pattern_config_row_missing' at server/asset_classes/xstock_spot/pattern-filter.ts:167-175)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: the only catch (storage.getScreenerFilters lookup) does `continue`, skipping that family, letter P; same as the non-throwing `if (!row) continue` arm (server/asset_classes/xstock_spot/imf-evaluator.ts:130-140). The other code (depth LQ, VolNoise, Correlation, DI) is pure arithmetic with no throw on its inputs (server/asset_classes/xstock_spot/imf-evaluator.ts:113-122, server/asset_classes/xstock_spot/imf-liquidity.ts:52-61, server/core/metrics/imf-metrics.ts:74-84)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/scanner.ts:1156
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 8
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 8
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 8
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 5
call: server/asset_classes/xstock_spot/scanner.ts:754 · callee server/asset_classes/xstock_spot/scanner.ts import('./eval-cycle.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 8
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:581 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/xstock-ohlc-cache.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:595 · callee server/asset_classes/xstock_spot/scanner.ts xstockOhlcCache.getOHLCDataBatch: yes: snapshot read and live aggregation are awaited with no try; also throws for unsupported intervals (server/services/xstock-ohlc-cache.ts:343, :346, :272, :372)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 3
call: server/asset_classes/xstock_spot/scanner.ts:636 · callee server/asset_classes/xstock_spot/scanner.ts db.execute: yes: a drizzle query promise rejects on a database error; nothing wraps the client call (server/db.ts:111)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 7
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:3328
### C05 C9.8#1 server/services/active-execution-engine.ts:4722 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4166
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 15
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4722
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 14
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:6074
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7488
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 3
call: server/services/active-execution-engine.ts:7111 · callee server/services/active-execution-engine.ts readyToBuyService.getRankedSignals: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 3
call: server/services/active-execution-engine.ts:7111 · callee server/services/active-execution-engine.ts readyToBuyService.getRankedSignals: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 7
call: server/services/active-execution-engine.ts:7322 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 9
call: server/services/active-execution-engine.ts:7349 · callee server/services/active-execution-engine.ts _park: no: the local closure catches a parkUnclaimed throw, logs, bumps preClaimNotDisposed.threw and returns 'not_disposed', letter P; the same value is returned by the non-throwing claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7297-7303; compared arm server/services/active-execution-engine.ts:7309-7312). The code after the try is logging, Set/object updates and returns (server/services/active-execution-engine.ts:7304-7313, server/services/active-execution-engine.ts:7034-7041)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 10
call: server/services/active-execution-engine.ts:7399 · callee server/services/active-execution-engine.ts readyToBuyService.promoteSignal: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:8326
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 7
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 7
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 7
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 9
call: server/services/active-execution-engine.ts:8325 · callee server/services/active-execution-engine.ts awaited value _openFillPromise: yes: the promise is orderPlacer.openOrder (server/services/active-execution-engine.ts:8316); it rejects when feePercentFor throws, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:76; caught and others rethrown at server/services/active-execution-engine.ts:8326-8327)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:8803
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:9161
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:9509
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 1
call: server/services/active-execution-engine.ts:9283 · callee server/services/active-execution-engine.ts storage.getSystemContext: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 2
call: server/services/active-execution-engine.ts:9289 · callee server/services/active-execution-engine.ts buildSettingsFromGuardrails: yes: guardrails read unwrapped, throws on no row, and rethrows non-MoneyHeldUnavailable errors (server/services/guardrail-settings.ts:261, :263, :274)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 6
call: server/services/active-execution-engine.ts:9384 · callee server/services/active-execution-engine.ts import('../core/governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/daily-loss-budget.ts:382
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 1
call: server/services/daily-loss-budget.ts:315 · callee server/services/daily-loss-budget.ts computeDailyLossVerdict: yes: guardrails read and 24h snapshot are awaited with no try (server/services/daily-loss-budget.ts:168, :175)
LANDS: ___ · SINK: ___ · R6: ___
