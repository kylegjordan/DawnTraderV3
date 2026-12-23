# R1 per-item reads · part 2 of 4 · 162 items

## boundary executeSimulatedTrade @ server/services/active-execution-engine.ts:7618
handler row: LANDS T → R3 | R: processSignal's catch logs, records open-failed (attempted is true past 7699) and returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome) · R6 log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437) · EXCEPTION E1 server/services/active-execution-engine.ts:8054; E2 server/services/active-execution-engine.ts:7974
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 7
call: server/services/active-execution-engine.ts:8273 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 8
call: server/services/active-execution-engine.ts:8275 · callee server/services/active-execution-engine.ts this._refuseFillEconomics: no: catches its own throws and returns {opened:false, stage:FILL_ECONOMICS}, the same refusal as when the archive succeeds, letter P (server/services/active-execution-engine.ts:3001-3004)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 10
call: server/services/active-execution-engine.ts:8327 · callee throw server/services/active-execution-engine.ts:8327: yes: throw statement (server/services/active-execution-engine.ts:8327)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 11
call: server/services/active-execution-engine.ts:8422 · callee server/services/active-execution-engine.ts this._archiveFrictionCoverageShadow: no: catches its own throws and returns void (archive failure is logged), letter P (server/services/active-execution-engine.ts:2965-2967)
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
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 1
call: server/services/active-execution-engine.ts:7700 · callee server/services/active-execution-engine.ts checkGuardrailRisk: yes: buildSettingsFromGuardrails is awaited with no try (server/services/trade-safety.ts:883)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 3
call: server/services/active-execution-engine.ts:7974 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 4
call: server/services/active-execution-engine.ts:8054 · callee server/services/active-execution-engine.ts this._evaluateOpenDepthGate: no: catches its own throws and returns {pass:false, reason} when the config is unresolved or the depth read is null; the callees do the catching (a failed yardstick read instead lets the entry pass, letter S, :1308-1310); synchronous helpers were not traced, letter R (server/services/active-execution-engine.ts:1177-1178, :1213-1217; server/services/execution/depth-gate-config.ts:88-96; server/services/execution/depth-source.ts:209-212; server/asset_classes/xstock_spot/entry-spread-plausibility.ts:62-64)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 5
call: server/services/active-execution-engine.ts:8080 · callee server/services/active-execution-engine.ts evaluateXstockPriceLiveness: no: catches its own throws and returns {live:false, reason: liveness_timeout / liveness_query_error / liveness_error}, letter R (server/asset_classes/xstock_spot/price-liveness.ts:233-245)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 6
call: server/services/active-execution-engine.ts:8197 · callee server/services/active-execution-engine.ts validatePaperOrderWithVenue: partly: pair lookup and decimal formatting are outside the try and can throw (server/services/execution/venue-validate.ts:123, :144-145) / an addOrder rejection or timeout returns {outcome: rejected or skipped}, letter R (:152-156)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:8326
handler row: LANDS R: FeeUnpricedError logs, records open-failed, returns opened:false FEE_UNPRICED; T: other errors rethrown to processSignal's catch (server/services/active-execution-engine.ts:8326-8331) · SINK decision server/services/active-execution-engine.ts:7422 · R6 log + counter + row (server/services/active-execution-engine.ts:8329, server/services/active-execution-engine.ts:8330, server/services/active-execution-engine.ts:7437) · EXCEPTION E3 server/services/active-execution-engine.ts:8327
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

## catch server/services/active-execution-engine.ts:9161
handler row: LANDS R: if a position already opened, returns opened:true with postOpenError; else logs, records open-failed and returns opened:false TRADE_INSERT_ERROR (server/services/active-execution-engine.ts:9161-9173) · SINK decision server/services/active-execution-engine.ts:7422 · R6 log + counter (server/services/active-execution-engine.ts:9164, server/services/active-execution-engine.ts:9168, server/services/active-execution-engine.ts:9172) · EXCEPTION E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9162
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

## catch server/services/active-execution-engine.ts:8803
handler row: LANDS S: volume stays 0 with bucket 'Very Low'; warns and the open continues (server/services/active-execution-engine.ts:8780-8781, server/services/active-execution-engine.ts:8803-8805) · SINK durable server/services/active-execution-engine.ts:8811 · R6 log (server/services/active-execution-engine.ts:8804) · EXCEPTION E1 server/services/active-execution-engine.ts:8799
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: catches its own throws and returns a usable-looking volume (0 on a fetch error, VERY_LOW on a key or class refusal), letter S (server/services/market-volume-cache.ts:175-177, :110-115, :94)
LANDS: ___ · SINK: ___ · R6: ___

## boundary checkExitConditions @ server/services/active-execution-engine.ts:4966
handler row: LANDS T → R3 | R: only caller is the exit loop (server/services/active-execution-engine.ts:4445); its per-position catch logs and skips this position for the tick (server/services/active-execution-engine.ts:4722-4723) · SINK contained (terminates at server/services/active-execution-engine.ts:4724: dropped) · R6 log (server/services/active-execution-engine.ts:4723) · EXCEPTION E1 server/services/active-execution-engine.ts:5094; E2 server/services/active-execution-engine.ts:5330
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 1
call: server/services/active-execution-engine.ts:5031 · callee throw server/services/active-execution-engine.ts:5031: yes: throw statement (server/services/active-execution-engine.ts:5031)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 2
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 3
call: server/services/active-execution-engine.ts:5094 · callee server/services/active-execution-engine.ts this._recordPriceSkip: no: catches its own throws and returns void (knob and alert failures are logged or classified), letter P (server/services/active-execution-engine.ts:1478-1480, :1490-1492, :1504, :1553-1555, :1600-1602)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 4
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 5
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.3#2 server/services/active-execution-engine.ts:5367 · item 6
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 1
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#1 server/services/active-execution-engine.ts:5173 · item 2
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 1
call: server/services/active-execution-engine.ts:5040 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 2
call: server/services/active-execution-engine.ts:5153 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 3
call: server/services/active-execution-engine.ts:5156 · callee server/services/active-execution-engine.ts evaluateTECExit: yes: async with no try; resolveTECConstants calls resolveTECConfig, which throws (server/services/tec-evaluator.ts:280, :252; server/services/trailing-exit-controller.ts:338)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 4
call: server/services/active-execution-engine.ts:5330 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C9.4#2 server/services/active-execution-engine.ts:5455 · item 5
call: server/services/active-execution-engine.ts:5444 · callee server/services/active-execution-engine.ts storage.updateActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4467-4470)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:3328
handler row: LANDS S: connection-class error with an earlier good list watches that list; with none, returns without checking (R); any other error is thrown on (T) to monitoringCycle's catch (server/services/active-execution-engine.ts:3328-3332, server/services/active-execution-engine.ts:3270-3275) · SINK decision server/services/active-execution-engine.ts:3293 (outage posture set for this cycle) · R6 log (server/services/active-execution-engine.ts:3272, server/services/active-execution-engine.ts:3299) · EXCEPTION E3 server/services/active-execution-engine.ts:3270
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

## boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317
handler row: LANDS T → R3 | R: monitoringCycle's catch logs and writes an error trade-log row; no positions are checked further this cycle (server/services/active-execution-engine.ts:2561-2580) · SINK durable server/services/active-execution-engine.ts:2568 · R6 log + row (server/services/active-execution-engine.ts:2562, server/services/active-execution-engine.ts:2568) · EXCEPTION E1 server/services/active-execution-engine.ts:3334
### C05 C9.8#1 server/services/active-execution-engine.ts:4722 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.3#1 server/services/active-execution-engine.ts:3551 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.7#1 server/services/active-execution-engine.ts:3528 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.8#1 server/services/active-execution-engine.ts:3635 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N19#1 server/services/active-execution-engine.ts:4119 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___

## boundary refreshTECConfigForClass @ server/services/trailing-exit-controller.ts:419
handler row: LANDS T → R3 | R: background refresh .catch increments the fail count and logs (server/services/trailing-exit-controller.ts:317-327); the boot prime retries a transient error, else rethrows to primeTECConfig's per-class try (server/services/trailing-exit-controller.ts:1471-1482) · SINK contained (terminates at server/services/trailing-exit-controller.ts:319: fail count, read by status accessors at :604 and :1399) · R6 log + counter (server/services/trailing-exit-controller.ts:319, :323, :1479) · EXCEPTION E3 server/services/trailing-exit-controller.ts:1473
### C05 C9.8#2 server/services/trailing-exit-controller.ts:430 · item 1
call: server/services/trailing-exit-controller.ts:425 · callee server/services/trailing-exit-controller.ts hasExplicitAssetClassRow: yes: loadModule awaits the database query with no try (server/services/module-constants-service.ts:280, :123-126)
LANDS: ___ · SINK: ___ · R6: ___
