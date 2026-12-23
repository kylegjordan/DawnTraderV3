# R1 per-item reads · part 4 of 4 · 92 items

## catch server/asset_classes/xstock_spot/scanner.ts:1156
handler row: LANDS R: records lastError, error time and count, logs; the rest of the scan cycle is abandoned and finally clears the scanning flags (server/asset_classes/xstock_spot/scanner.ts:1156-1165) · SINK contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1160: scanner diagnostics, read by status routes) · R6 counter + log (server/asset_classes/xstock_spot/scanner.ts:1158-1161) · EXCEPTION E1 server/asset_classes/xstock_spot/scanner.ts:761; E2 server/asset_classes/xstock_spot/scanner.ts:729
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
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:847 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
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
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:847 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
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
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:847 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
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
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 6
call: server/asset_classes/xstock_spot/scanner.ts:761 · callee server/asset_classes/xstock_spot/scanner.ts loadXstockFilterConfigs: no: catches its own throws and returns a bundle with null rows or missing families, the same form as absent rows, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:148-156)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:805 · callee server/asset_classes/xstock_spot/scanner.ts import('../../services/module-constants-service.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:807 · callee server/asset_classes/xstock_spot/scanner.ts Promise.all: yes: rejects if any of the four getConstant reads rejects (server/asset_classes/xstock_spot/scanner.ts:807-812, server/services/module-constants-service.ts:184)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 11
call: server/asset_classes/xstock_spot/scanner.ts:847 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.5#1 server/asset_classes/xstock_spot/scanner.ts:951 · item 12
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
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
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 9
call: server/asset_classes/xstock_spot/scanner.ts:847 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 10
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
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

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
handler row: LANDS R: counts an error and logs; this pair's evaluation ends (server/asset_classes/xstock_spot/eval-cycle.ts:1497-1498) · SINK contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1497: cycle diagnostic counter, summed into scanner diag at server/asset_classes/xstock_spot/scanner.ts:1027) · R6 counter + log (server/asset_classes/xstock_spot/eval-cycle.ts:1497-1498, server/asset_classes/xstock_spot/scanner.ts:1120) · EXCEPTION E1 server/asset_classes/xstock_spot/eval-cycle.ts:381; E2 server/asset_classes/xstock_spot/eval-cycle.ts:1393
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:381 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockGlobalFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/global-filter.ts:165, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, failureReason:config_lookup_failed}, letter R (server/asset_classes/xstock_spot/global-filter.ts:98-100)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:384 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockPatternFilter: partly: getConstant is awaited outside any try and rejects to the caller (server/asset_classes/xstock_spot/pattern-filter.ts:247, server/services/module-constants-service.ts:184) / a config lookup throw returns {passed:false, pattern_config_lookup_failed_*}, letter R (server/asset_classes/xstock_spot/pattern-filter.ts:155-165)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:437 · callee server/asset_classes/xstock_spot/eval-cycle.ts evaluateXstockFamilyIMF: no: catches its own throws and returns a normal FamilyIMFResult with the family whose config lookup threw skipped (continue), letter S (server/asset_classes/xstock_spot/imf-evaluator.ts:130-138)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
handler row: LANDS R: counts a dispatch error and logs CRITICAL; the signal is not dispatched and nothing is thrown on (server/asset_classes/xstock_spot/active-dispatch.ts:300-301) · SINK contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:300: diagnostic counter) · R6 counter + log (server/asset_classes/xstock_spot/active-dispatch.ts:300-301) · EXCEPTION E1 server/asset_classes/xstock_spot/active-dispatch.ts:201; E2 server/asset_classes/xstock_spot/active-dispatch.ts:183
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:173 · callee server/asset_classes/xstock_spot/active-dispatch.ts storage.getSystemContext: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:201 · callee server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig: no: catches its own throws and returns null, letter R (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 3
call: server/asset_classes/xstock_spot/active-dispatch.ts:224 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 4
call: server/asset_classes/xstock_spot/active-dispatch.ts:227 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 6
call: server/asset_classes/xstock_spot/active-dispatch.ts:279 · callee throw server/asset_classes/xstock_spot/active-dispatch.ts:279: yes: throw statement (server/asset_classes/xstock_spot/active-dispatch.ts:279)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
handler row: LANDS R: on MoneyHeldUnavailable logs and returns, no dispatch; T: any other error rethrown to the dispatch catch at 298 (server/asset_classes/xstock_spot/active-dispatch.ts:279-281) · SINK contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped) · R6 log (server/asset_classes/xstock_spot/active-dispatch.ts:280) · EXCEPTION E3 server/asset_classes/xstock_spot/active-dispatch.ts:279
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 5
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4722
handler row: LANDS R: logs and skips this position for the tick; loop continues (server/services/active-execution-engine.ts:4722-4723) · SINK contained (terminates at server/services/active-execution-engine.ts:4724: dropped) · R6 log (server/services/active-execution-engine.ts:4723) · EXCEPTION E1 server/services/active-execution-engine.ts:3534; E2 server/services/active-execution-engine.ts:4435
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 3
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 4
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 3
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 4
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 5
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 6
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 3
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 4
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 5
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 6
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 7
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 10
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 11
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 12
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 13
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 14
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: no: catches its own throws and returns the cached quote tagged source 'last_known_good', or null when nothing is cached, letter R (server/services/live-pricing-adapter.ts:1516-1535; the exit monitor rejects that source, server/services/active-execution-engine.ts:4030)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4166
handler row: LANDS R: classifies the reason, counts no-price, records the refused maker look and the price skip, skips this position (server/services/active-execution-engine.ts:4166-4175) · SINK durable server/services/active-execution-engine.ts:4173 (pending-maker observation; then server/services/active-execution-engine.ts:4174 price-skip record) · R6 log + counter (server/services/active-execution-engine.ts:4170-4172) · EXCEPTION E1 server/services/active-execution-engine.ts:4103; E3 server/services/active-execution-engine.ts:4169
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 15
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: takeToken and the parsing of the ticker payload are outside the try and can throw (server/services/market-data/engine-rest-fallback.ts:52, :67-70) / a getTicker rejection returns {kind:skip, reason, error}, letter R (:58-60)
LANDS: ___ · SINK: ___ · R6: ___
