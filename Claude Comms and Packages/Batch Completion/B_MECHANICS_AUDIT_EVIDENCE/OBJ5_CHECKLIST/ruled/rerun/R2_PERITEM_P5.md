# R2 per-item reads · part 5 of 8 · 150 items

## catch server/services/active-execution-engine.ts:4722
handler row: LANDS P: logs and moves to the next position (server/services/active-execution-engine.ts:4722-4723) · SINK contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6 log server/services/active-execution-engine.ts:4723 · EXCEPTION E2 server/services/active-execution-engine.ts:4583
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 3
call: server/services/active-execution-engine.ts:3507 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 4
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 5
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 6
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 7
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 8
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 11
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 12
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 13
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 14
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 15
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 18
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 19
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 21
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 22
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 23
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 24
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 25
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 26
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 27
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 1
call: server/services/active-execution-engine.ts:3507 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 2
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 3
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 4
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 5
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 6
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 9
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 10
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 11
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 12
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 13
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 16
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 17
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 19
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 20
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 21
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 22
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 23
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 24
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 25
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 1
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 2
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 3
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 6
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 7
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 8
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 9
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 10
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 13
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 14
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 16
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 17
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 18
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 19
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 20
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 21
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 22
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 1
call: server/services/active-execution-engine.ts:3534 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 2
call: server/services/active-execution-engine.ts:3540 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 3
call: server/services/active-execution-engine.ts:3586 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 4
call: server/services/active-execution-engine.ts:3607 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 5
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 8
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 9
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 10
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 11
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 12
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 15
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 16
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 18
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 19
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 20
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 21
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 22
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 23
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 24
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 1
call: server/services/active-execution-engine.ts:3636 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 4
call: server/services/active-execution-engine.ts:3733 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 5
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 6
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 7
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 8
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 11
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 12
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 14
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 15
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 16
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 17
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 18
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 19
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 20
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 1
call: server/services/active-execution-engine.ts:3783 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 2
call: server/services/active-execution-engine.ts:3806 · callee server/services/active-execution-engine.ts this._recordBookStateEvent: no: catches its own throws and returns void (the persist failure is logged), letter P (server/services/active-execution-engine.ts:1718-1720)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 3
call: server/services/active-execution-engine.ts:3939 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 4
call: server/services/active-execution-engine.ts:4011 · callee server/services/active-execution-engine.ts livePricingAdapter.getPriceWithFallback: partly: keyOf is called outside any try and assetSymbolKey throws AssetSymbolKeyRefusal on an unknown asset class, an empty symbol, or a symbol containing the key separator (server/services/live-pricing-adapter.ts:1445, server/services/live-pricing-adapter.ts:1162-1164, server/markets/asset-symbol-key.ts:53-68) / a fetchPrice rejection is caught, only logged, and execution continues to the stale-cache reserve or null, letter P, the same tail a non-throwing fetch with no cache entry reaches (server/services/live-pricing-adapter.ts:1501-1518; compared arm server/services/live-pricing-adapter.ts:1503-1515 and the shared return server/services/live-pricing-adapter.ts:1526-1545)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 7
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 8
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 10
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 11
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 12
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 13
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 14
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 15
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 16
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 1
call: server/services/active-execution-engine.ts:4174 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 2
call: server/services/active-execution-engine.ts:4208 · callee server/services/active-execution-engine.ts this._processPendingMaker: yes: awaited drop and storage calls sit outside any try (server/services/active-execution-engine.ts:2674, server/services/active-execution-engine.ts:2802, server/services/active-execution-engine.ts:2835)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 4
call: server/services/active-execution-engine.ts:4435 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 5
call: server/services/active-execution-engine.ts:4445 · callee server/services/active-execution-engine.ts this.checkExitConditions: yes: throw statement outside try and unguarded awaits (server/services/active-execution-engine.ts:5031, server/services/active-execution-engine.ts:5153)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 6
call: server/services/active-execution-engine.ts:4563 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 7
call: server/services/active-execution-engine.ts:4583 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 8
call: server/services/active-execution-engine.ts:4605 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 9
call: server/services/active-execution-engine.ts:4664 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 10
call: server/services/active-execution-engine.ts:4706 · callee server/services/active-execution-engine.ts this.closePosition: yes: withPositionClose has try/finally with no catch, and the body awaits storage.getActiveOpenPosition outside any try (server/services/execution/position-close-latch.ts:158, server/services/active-execution-engine.ts:5890)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4166
handler row: LANDS P: classifies the failure, counts withoutPrice, records the skip, next position (server/services/active-execution-engine.ts:4166-4174) · SINK decision server/services/active-execution-engine.ts:1510 (price-skip streak against its threshold, after observePendingMaker server/services/active-execution-engine.ts:4173 which may first write refusal evidence at server/services/active-execution-engine.ts:2626) · R6 log server/services/active-execution-engine.ts:4171 + counter server/services/active-execution-engine.ts:4170 · EXCEPTION E2 server/services/active-execution-engine.ts:4118; E3 server/services/active-execution-engine.ts:4169
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 16
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 17
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 14
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 15
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 11
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 12
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 13
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 14
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 9
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 10
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 5
call: server/services/active-execution-engine.ts:4103 · callee server/services/active-execution-engine.ts resolveEngineRestFallback: partly: parseFloat(tickerData.a[0]), .b[0] and .c[0] are outside any try and throw TypeError if the returned ticker row is truthy but lacks `a`, `b` or `c` (server/services/market-data/engine-rest-fallback.ts:67-69) / a getTicker rejection is caught and returns {kind:'skip', reason:'rest_venue_rate_limited' | 'rest_failed', error}, letter R (server/services/market-data/engine-rest-fallback.ts:56-61; compared non-throw arms 'rest_token_exhausted' and 'rest_no_data' at server/services/market-data/engine-rest-fallback.ts:52-65). The caller's takeToken does not throw (server/services/market-data/rest-rate-limiter.ts:92-101)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 6
call: server/services/active-execution-engine.ts:4119 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:4382
handler row: LANDS P: counts ladderErrors, logs, exit evaluation continues (server/services/active-execution-engine.ts:4383-4387) · SINK contained (terminates at server/services/active-execution-engine.ts:4387: dropped) · R6 counter server/services/active-execution-engine.ts:4386 + log server/services/active-execution-engine.ts:4387 · EXCEPTION no
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 20
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#2 server/services/active-execution-engine.ts:3505 · item 18
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 15
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 17
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 13
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#2 server/services/active-execution-engine.ts:3782 · item 9
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 3
call: server/services/active-execution-engine.ts:4381 · callee server/services/active-execution-engine.ts this._ladderFlushIfDue: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1755)
LANDS: ___ · SINK: ___ · R6: ___

## boundary _recordPriceSkip @ server/services/active-execution-engine.ts:1450
handler row: LANDS T → R3 | P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; calls server/services/active-execution-engine.ts:3507-3939, server/services/active-execution-engine.ts:4174, and server/services/active-execution-engine.ts:5094 via checkExitConditions) · P: the call at server/services/active-execution-engine.ts:4119 lands in the REST-fallback catch, which counts, calls _recordPriceSkip again and continues (server/services/active-execution-engine.ts:4166-4174) · SINK contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6 log server/services/active-execution-engine.ts:4723; log server/services/active-execution-engine.ts:4171 + counter server/services/active-execution-engine.ts:4170 · EXCEPTION E2 server/services/active-execution-engine.ts:1452
### C05 C9.2#1 server/services/active-execution-engine.ts:1468 · item 5
call: server/services/active-execution-engine.ts:1538 · callee server/services/active-execution-engine.ts this._joinVenueQuietStanding: no: catches its own throws and returns void after logging, letter P (server/services/active-execution-engine.ts:1600)
LANDS: ___ · SINK: ___ · R6: ___

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
handler row: LANDS T → R3 | P: per-position loop catch logs, next position (server/services/active-execution-engine.ts:4722-4723; only caller server/services/active-execution-engine.ts:4445) · SINK contained (terminates at server/services/active-execution-engine.ts:4723: dropped) · R6 log server/services/active-execution-engine.ts:4723 · EXCEPTION E2 server/services/active-execution-engine.ts:5330
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 1
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 2
call: server/services/active-execution-engine.ts:5094 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 3
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 4
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 5
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.2#3 server/services/active-execution-engine.ts:5032 · item 8
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 1
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 1
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 4
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 1
call: server/services/active-execution-engine.ts:5031 · callee throw server/services/active-execution-engine.ts:5031: yes: throw statement (server/services/active-execution-engine.ts:5031)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 2
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 3
call: server/services/active-execution-engine.ts:5094 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 4
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 5
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 6
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.6#1 server/services/active-execution-engine.ts:5016 · item 9
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
handler row: LANDS T → R3 | P: background refresh .catch increments tecRefreshFailCount and logs; stale cache stays (server/services/trailing-exit-controller.ts:316-330, call at server/services/trailing-exit-controller.ts:314) | P: primeOneAssetClass retries a transient error (server/services/trailing-exit-controller.ts:1471-1483) | T: non-transient or exhausted is rethrown (server/services/trailing-exit-controller.ts:1475-1478) | R: primeTECConfig records ready:false and pushes a failure, then throws the aggregate (server/services/trailing-exit-controller.ts:1548-1558, server/services/trailing-exit-controller.ts:1561-1570); server/index.ts:355-358 exits the process · SINK background: decision server/services/trailing-exit-controller.ts:354 (staleness ceiling on the next consult, since lastSuccessAt did not advance) · boot: decision server/services/trailing-exit-controller.ts:1561 (failures.length), then process.exit at server/index.ts:358 · R6 log (server/services/trailing-exit-controller.ts:325, server/services/trailing-exit-controller.ts:1479, server/services/trailing-exit-controller.ts:1569, server/index.ts:356-357) + counter (server/services/trailing-exit-controller.ts:319) · EXCEPTION E3 server/services/trailing-exit-controller.ts:1473
### C05 C9.8#2 server/services/trailing-exit-controller.ts:430 · item 1
call: server/services/trailing-exit-controller.ts:441 · callee server/services/trailing-exit-controller.ts getModuleConstants: yes: no try; loadModule awaits a db select that can reject (server/services/module-constants-service.ts:123)
LANDS: ___ · SINK: ___ · R6: ___
