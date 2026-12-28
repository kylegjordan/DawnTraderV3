# R2 per-item reads · part 7 of 8 · 175 items

## catch server/services/active-execution-engine.ts:6074
handler row: LANDS P: on FeeUnpricedError it logs, counts the close refusal and returns void (server/services/active-execution-engine.ts:6076-6078) | T: anything else is rethrown (server/services/active-execution-engine.ts:6075) out of _closePositionBody, to its callers: R (server/services/active-execution-engine.ts:2447-2449), P (server/services/active-execution-engine.ts:4722-4723), P (server/services/active-execution-engine.ts:5752-5758) · SINK FeeUnpriced arm: decision server/services/active-execution-engine.ts:5601 (flatten or first streak), then durable write server/services/active-execution-engine.ts:5604 (alert) · thrown arm: as section 1 · R6 log (server/services/active-execution-engine.ts:6076) + counter (server/services/active-execution-engine.ts:5596 _closeRefusalStreak) + row (server/services/active-execution-engine.ts:5604 alert) · EXCEPTION E3 server/services/active-execution-engine.ts:6075
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 6
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 3
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 3
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 6
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 1
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
handler row: LANDS finally evicts the ladder shadow, miss, tally and cold-mark maps and flushes skips, then T → R3 | R: force-close returns failure or committed (server/services/active-execution-engine.ts:2439-2449) · P: per-position catch (server/services/active-execution-engine.ts:4722) · P: outage-booking catch (server/services/active-execution-engine.ts:5758-5764) · SINK contained (terminates at server/services/active-execution-engine.ts:6721: in-memory entries evicted); then on the force-close path decision server/services/active-execution-engine.ts:2447 · R6 log server/services/active-execution-engine.ts:2441; log server/services/active-execution-engine.ts:4723; log server/services/active-execution-engine.ts:5764 · EXCEPTION E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5759; E4 server/services/active-execution-engine.ts:2447
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 18
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 19
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 20
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 21
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 22
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 23
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 24
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 25
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 11
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 12
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 13
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 14
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 15
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 16
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 17
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 18
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 7
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 8
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 9
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 10
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 11
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 12
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 13
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 14
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 7
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 8
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 9
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 10
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 11
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 12
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 13
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 14
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 20
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 21
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 23
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 24
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 10
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 11
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 12
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 13
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 14
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 15
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 16
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 17
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 3
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 4
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 5
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 6
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 7
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 8
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 9
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 10
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 1
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 2
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 3
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 4
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 5
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 2
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 3
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 4
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 5
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 18
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 19
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 20
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 21
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 22
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 23
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 24
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 25
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 14
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 15
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 16
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 17
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 18
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 19
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 20
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 21
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 14
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 15
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 16
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 17
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 18
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 19
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 20
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 21
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 9
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 10
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 11
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 12
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 13
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 14
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 15
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 16
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 4
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 5
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 6
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 7
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 8
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 9
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 10
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 11
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 2
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 3
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 4
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 5
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 20
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 21
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 23
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 24
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 12
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 13
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 14
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 15
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 16
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 17
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 18
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 19
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/daily-loss-budget.ts:382
handler row: LANDS P: counts and logs, returns void (server/services/daily-loss-budget.ts:382-383) · SINK contained (terminates at server/services/daily-loss-budget.ts:383: diagnostic count only) · R6 counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235 · EXCEPTION E2 server/services/daily-loss-budget.ts:362
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 1
call: server/services/daily-loss-budget.ts:318 · callee server/services/daily-loss-budget.ts import('./active-execution-engine.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 3
call: server/services/daily-loss-budget.ts:341 · callee server/services/daily-loss-budget.ts fireAlert: no: catches its own throws and returns void after logging, letter P (server/services/daily-loss-budget.ts:271, server/services/daily-loss-budget.ts:292)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 4
call: server/services/daily-loss-budget.ts:364 · callee server/services/daily-loss-budget.ts fireAlert: no: catches its own throws and returns void after logging, letter P (server/services/daily-loss-budget.ts:271, server/services/daily-loss-budget.ts:292)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 5
call: server/services/daily-loss-budget.ts:374 · callee server/services/daily-loss-budget.ts fireAlert: no: catches its own throws and returns void after logging, letter P (server/services/daily-loss-budget.ts:271, server/services/daily-loss-budget.ts:292)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/daily-loss-budget.ts:331
handler row: LANDS P: rolls the kill latch back, counts, fires a critical alert, returns (server/services/daily-loss-budget.ts:331-347) · SINK decision server/services/daily-loss-budget.ts:306 (killInProgress pre-guard read on the next close) · R6 counter server/services/daily-loss-budget.ts:234 + log server/services/daily-loss-budget.ts:235 + row server/services/daily-loss-budget.ts:341 · EXCEPTION E2 server/services/daily-loss-budget.ts:396
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 2
call: server/services/daily-loss-budget.ts:330 · callee server/services/daily-loss-budget.ts doKill: yes: awaited import and tripKillSwitch with no try (server/services/daily-loss-budget.ts:396)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/scanner.ts:1156
handler row: LANDS P: records lastError and errorCount, logs; finally resets isScanning (server/asset_classes/xstock_spot/scanner.ts:1156-1164) · SINK contained (terminates at server/asset_classes/xstock_spot/scanner.ts:1161: diagnostics only) · R6 counter server/asset_classes/xstock_spot/scanner.ts:1160 + log server/asset_classes/xstock_spot/scanner.ts:1161 · EXCEPTION E2 server/asset_classes/xstock_spot/scanner.ts:729
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.2#1 server/asset_classes/xstock_spot/scanner.ts:849 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#1 server/asset_classes/xstock_spot/scanner.ts:929 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.3#2 server/asset_classes/xstock_spot/scanner.ts:945 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#1 server/asset_classes/xstock_spot/scanner.ts:877 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.4#2 server/asset_classes/xstock_spot/scanner.ts:930 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C06 X1.6#1 server/asset_classes/xstock_spot/scanner.ts:924 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 1
call: server/asset_classes/xstock_spot/scanner.ts:910 · callee server/asset_classes/xstock_spot/scanner.ts _yield46b.maybeYield: no: catches its own throws and returns void (there is no catch; its only await is a setImmediate promise with no reject path), letter P (server/services/scan-yield.ts:61-68)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N21#1 server/asset_classes/xstock_spot/scanner.ts:892 · item 2
call: server/asset_classes/xstock_spot/scanner.ts:947 · callee server/asset_classes/xstock_spot/scanner.ts evaluateXstockPairForVTS: no: catches its own throws and returns void after counting and logging EVAL_PAIR_ERROR, letter P (server/asset_classes/xstock_spot/eval-cycle.ts:1496)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/eval-cycle.ts:1496
handler row: LANDS P: counts errors, logs, pair evaluation returns void (server/asset_classes/xstock_spot/eval-cycle.ts:1496-1498) · SINK contained (terminates at server/asset_classes/xstock_spot/eval-cycle.ts:1498: diagnostic count only) · R6 counter server/asset_classes/xstock_spot/eval-cycle.ts:1497 + log server/asset_classes/xstock_spot/eval-cycle.ts:1498 · EXCEPTION E2 server/asset_classes/xstock_spot/eval-cycle.ts:1393
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#1 server/asset_classes/xstock_spot/eval-cycle.ts:438 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#2 server/asset_classes/xstock_spot/eval-cycle.ts:834 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.5#3 server/asset_classes/xstock_spot/eval-cycle.ts:1234 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.6#1 server/asset_classes/xstock_spot/eval-cycle.ts:509 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 2
call: server/asset_classes/xstock_spot/eval-cycle.ts:723 · callee server/asset_classes/xstock_spot/eval-cycle.ts import('../../services/data-archive/signal-eval-archiver.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.7#1 server/asset_classes/xstock_spot/eval-cycle.ts:577 · item 5
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 1
call: server/asset_classes/xstock_spot/eval-cycle.ts:1393 · callee server/asset_classes/xstock_spot/eval-cycle.ts registerOpenVtsTrade: no: catches its own throws (the awaited persist) and returns null, letter R (server/services/vts-runner.ts:5414)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X2.9#1 server/asset_classes/xstock_spot/eval-cycle.ts:777 · item 3
call: server/asset_classes/xstock_spot/eval-cycle.ts:1481 · callee server/asset_classes/xstock_spot/eval-cycle.ts maybeOpenTwin: no: catches its own throws and returns void after logging TWIN_FAIL, letter P (server/services/vts-runner.ts:5579)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
handler row: LANDS P: counts _dispatchErrors, logs, returns void (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) · SINK contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:301: diagnostic count only) · R6 counter server/asset_classes/xstock_spot/active-dispatch.ts:300 + log server/asset_classes/xstock_spot/active-dispatch.ts:301 · EXCEPTION no
### C07 X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:201 · callee server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:224 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175 · item 3
call: server/asset_classes/xstock_spot/active-dispatch.ts:227 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:201 · callee server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:224 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 · item 3
call: server/asset_classes/xstock_spot/active-dispatch.ts:227 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:201 · callee server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:224 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 · item 3
call: server/asset_classes/xstock_spot/active-dispatch.ts:227 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:224 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseColdTickFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:113-115)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:227 · callee server/asset_classes/xstock_spot/active-dispatch.ts raiseStaleFillAlert: no: catches its own throws and returns void (the alert failure is logged), letter P (server/asset_classes/xstock_spot/active-dispatch.ts:130-132)
LANDS: ___ · SINK: ___ · R6: ___
