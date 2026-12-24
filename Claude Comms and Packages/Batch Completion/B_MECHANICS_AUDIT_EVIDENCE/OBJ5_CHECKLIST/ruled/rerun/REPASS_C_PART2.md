# R1 re-pass C/D · part 2 of 5 · 109 items (Langston 1585465971458576556)

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 8
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 8
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 8
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 14
call: server/services/active-execution-engine.ts:8487 · callee server/services/active-execution-engine.ts this._refuseLevelAtFill: no: catches its own throws and returns {opened:false, stage, reason}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:2983-2986)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 15
call: server/services/active-execution-engine.ts:8491 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 16
call: server/services/active-execution-engine.ts:8526 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: the function has no catch of its own, but each fallible awaited callee contains its throws and the synchronous code has no throw on its inputs (server/services/active-execution-engine.ts:1172-1330). Config read throw returns null, giving {pass:false, kind:'depth_gate_config_missing'}, letter P, same as missing rows (server/services/execution/depth-gate-config.ts:88-96, compared server/services/execution/depth-gate-config.ts:75-79). xStock depth query throw returns null, letter P, same as no row (server/services/execution/depth-source.ts:209-211, compared server/services/execution/depth-source.ts:149); the crypto book read is synchronous and does not throw (server/exchanges/kraken/kraken-websocket-adapter.ts:4117-4141). Book-state knob throw returns {ok:false, reason:'knobs_missing'}, letter R (server/asset_classes/xstock_spot/book-state-tracker.ts:682-683, compared server/asset_classes/xstock_spot/book-state-tracker.ts:685-688). Yardstick query throw returns {median:null, basis:'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63-65, compared server/asset_classes/xstock_spot/entry-spread-plausibility.ts:61)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason and kind 'liveness_timeout' | 'liveness_query_error' | 'liveness_error'}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-244; compared non-throw arms server/asset_classes/xstock_spot/price-liveness.ts:228 and server/asset_classes/xstock_spot/price-liveness.ts:241)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: no: the awaited venue call and timeout are inside a try whose catch returns {outcome:'rejected' | 'skipped', detail}, letter R (server/services/execution/venue-validate.ts:146-157; compared non-throw arms server/services/execution/venue-validate.ts:124-126 and server/services/execution/venue-validate.ts:151). The code before the try (map lookup, number formatting with in-range decimals) has no throw on its typed inputs (server/services/execution/venue-validate.ts:123-145, server/services/execution/venue-validate.ts:98-102)
LANDS: ___ · SINK: ___ · R6: ___

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
### C05 C9.8#2 server/services/trailing-exit-controller.ts:430 · item 1
call: server/services/trailing-exit-controller.ts:425 · callee server/services/trailing-exit-controller.ts hasExplicitAssetClassRow: yes: loadModule awaits the database query with no try (server/services/module-constants-service.ts:280, :123-126)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/active-dispatch.ts:278
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 5
call: server/asset_classes/xstock_spot/active-dispatch.ts:277 · callee server/asset_classes/xstock_spot/active-dispatch.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for non-paper mode and for every failed read or check; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/asset_classes/xstock_spot/active-dispatch.ts:298
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 1
call: server/asset_classes/xstock_spot/active-dispatch.ts:173 · callee server/asset_classes/xstock_spot/active-dispatch.ts storage.getSystemContext: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 2
call: server/asset_classes/xstock_spot/active-dispatch.ts:201 · callee server/asset_classes/xstock_spot/active-dispatch.ts resolveXstockFillSafetyConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:101-106; compared arm server/asset_classes/xstock_spot/fill-safety-config.ts:88-92)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#1 server/asset_classes/xstock_spot/active-dispatch.ts:283 · item 6
call: server/asset_classes/xstock_spot/active-dispatch.ts:279 · callee throw server/asset_classes/xstock_spot/active-dispatch.ts:279: yes: throw statement (server/asset_classes/xstock_spot/active-dispatch.ts:279)
LANDS: ___ · SINK: ___ · R6: ___
