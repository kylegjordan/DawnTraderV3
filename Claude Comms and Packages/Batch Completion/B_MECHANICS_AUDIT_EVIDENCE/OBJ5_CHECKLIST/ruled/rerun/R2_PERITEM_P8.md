# R2 per-item reads · part 8 of 8 · 10 items

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
handler row: LANDS P: MoneyHeldUnavailable warns and returns void (server/asset_classes/xstock_spot/active-dispatch.ts:279-281); any other error rethrows to the outer catch (T) · SINK contained (terminates at server/asset_classes/xstock_spot/active-dispatch.ts:281: dropped) · R6 log server/asset_classes/xstock_spot/active-dispatch.ts:280 · EXCEPTION E3 server/asset_classes/xstock_spot/active-dispatch.ts:279
### C07 X3.1#1 server/asset_classes/xstock_spot/active-dispatch.ts:175 · item 6
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#2 server/asset_classes/xstock_spot/active-dispatch.ts:185 · item 6
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.1#3 server/asset_classes/xstock_spot/active-dispatch.ts:190 · item 6
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.2#1 server/asset_classes/xstock_spot/active-dispatch.ts:201 · item 5
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.4#1 server/asset_classes/xstock_spot/active-dispatch.ts:233 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.5#1 server/asset_classes/xstock_spot/active-dispatch.ts:238 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/core/rtb/ready_to_buy_service.ts:3049
handler row: LANDS T: observes upsert_failed and rethrows (server/core/rtb/ready_to_buy_service.ts:3049-3054) to the caller .catch server/services/signal-orchestrator.ts:1793-1795, which records the failure (P) · SINK contained (terminates at server/core/rtb/ready_to_buy_service.ts:589-596: in-memory failure count, upsert not written) · R6 log server/core/rtb/ready_to_buy_service.ts:3052 + counter server/core/rtb/ready_to_buy_service.ts:589 + log server/core/rtb/ready_to_buy_service.ts:596 · EXCEPTION E3 server/core/rtb/ready_to_buy_service.ts:3051
### C08 X4.1#1 server/core/rtb/ready_to_buy_service.ts:3011 · item 1
call: server/core/rtb/ready_to_buy_service.ts:3048 · callee server/core/rtb/ready_to_buy_service.ts storage.upsertRtbSignal: yes: awaited db upsert with no try (server/storage.ts:5039)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N15#1 server/core/rtb/ready_to_buy_service.ts:2800 · item 8
call: server/core/rtb/ready_to_buy_service.ts:3048 · callee server/core/rtb/ready_to_buy_service.ts storage.upsertRtbSignal: yes: awaited db upsert with no try (server/storage.ts:5039)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/rtb-retirement-ask.ts:88
handler row: LANDS R: returns {ok:false, reason read_error} (server/services/rtb-retirement-ask.ts:88-90) · SINK decision server/core/rtb/rtb-price-retirement.ts:56 · R6 nothing server/services/rtb-retirement-ask.ts:88; log server/services/rtb-refresh-service.ts:549 · EXCEPTION no
### C08 X4.2#1 server/services/rtb-retirement-ask.ts:58 · item 1
call: server/services/rtb-retirement-ask.ts:79 · callee server/services/rtb-retirement-ask.ts resolveEntryYardstick: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#2 server/services/rtb-retirement-ask.ts:66 · item 1
call: server/services/rtb-retirement-ask.ts:79 · callee server/services/rtb-retirement-ask.ts resolveEntryYardstick: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)
LANDS: ___ · SINK: ___ · R6: ___
