# R2 per-item reads · part 1 of 8 · 118 items

## catch server/services/fx5-scanner.ts:1806
handler row: LANDS R: logs and returns null to callers that discard it (server/services/fx5-scanner.ts:1806-1807; server/services/fx5-scanner.ts:581, server/services/fx5-scanner.ts:586, server/services/fx5-scanner.ts:621) · SINK contained (terminates at server/services/fx5-scanner.ts:621: dropped) · R6 log server/services/fx5-scanner.ts:1807 · EXCEPTION E2 server/services/fx5-scanner.ts:1408
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 2
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 3
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 4
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 5
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 6
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 7
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 8
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 11
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.1#1 server/services/fx5-scanner.ts:658 · item 12
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 2
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 3
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 4
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 5
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 6
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 7
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 8
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 11
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.2#1 server/services/fx5-scanner.ts:690 · item 12
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 1
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 2
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 3
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 4
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 5
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 8
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 9
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 1
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 2
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 5
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 6
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 1
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 2
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 1
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 2
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 1
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 2
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 3
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 4
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 5
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 6
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 9
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 10
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 1
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 2
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 3
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 6
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 7
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N3#1 server/services/fx5-scanner.ts:892 · item 3
call: server/services/fx5-scanner.ts:1697 · callee server/services/fx5-scanner.ts updateStage3Cache: no: no catch; synchronous in-memory state merge with no await or throw, returns the new Stage3State, letter P (server/services/stage3-state-cache.ts:145)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N3#1 server/services/fx5-scanner.ts:892 · item 4
call: server/services/fx5-scanner.ts:1719 · callee server/services/fx5-scanner.ts emitStage3Events: no: no catch; synchronous in-memory emit with no await or throw (the broadcast promise is not awaited), returns void, letter P (server/services/stage3-emitter.ts:268)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2777
handler row: LANDS P: sets scan outcome error and logs; finally ends the gate scan (server/services/signal-orchestrator.ts:2777-2781) · SINK contained (terminates at server/services/signal-orchestrator.ts:2779: dropped) · R6 log server/services/signal-orchestrator.ts:2779 · EXCEPTION E2 server/services/signal-orchestrator.ts:2484
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 1
call: server/services/signal-orchestrator.ts:2352 · callee server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 2
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 4
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 1
call: server/services/signal-orchestrator.ts:2352 · callee server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 2
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 4
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 1
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 3
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 1
call: server/services/signal-orchestrator.ts:2325 · callee server/services/signal-orchestrator.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 2
call: server/services/signal-orchestrator.ts:2334 · callee server/services/signal-orchestrator.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 3
call: server/services/signal-orchestrator.ts:2352 · callee server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 4
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 6
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 1
call: server/services/signal-orchestrator.ts:2334 · callee server/services/signal-orchestrator.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 2
call: server/services/signal-orchestrator.ts:2352 · callee server/services/signal-orchestrator.ts import('../config/canonical-regime-strategy-map.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 3
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 5
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 1
call: server/services/signal-orchestrator.ts:2399 · callee server/services/signal-orchestrator.ts storage.getGuardrailsV2: yes: the database query is awaited with no try (server/storage.ts:1007-1010)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 3
call: server/services/signal-orchestrator.ts:2407 · callee throw server/services/signal-orchestrator.ts:2407: yes: throw statement (server/services/signal-orchestrator.ts:2407)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2406
handler row: LANDS P: MoneyHeldUnavailable sets the scan outcome, logs, returns; finally ends the gate scan (server/services/signal-orchestrator.ts:2406-2409) · T: other errors rethrow to the scan catch server/services/signal-orchestrator.ts:2777 · SINK contained (terminates at server/services/signal-orchestrator.ts:2781: entry-gate log only) · R6 log server/services/signal-orchestrator.ts:2409 · EXCEPTION E3 server/services/signal-orchestrator.ts:2407
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 3
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 3
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 2
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 5
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 4
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 2
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2525
handler row: LANDS P: logs and goes to the next symbol (server/services/signal-orchestrator.ts:2525-2526) · SINK contained (terminates at server/services/signal-orchestrator.ts:2526: dropped) · R6 log server/services/signal-orchestrator.ts:2526 · EXCEPTION E2 server/services/signal-orchestrator.ts:2484
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 5
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 6
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 7
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · item 1
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · item 2
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · item 3
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 5
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 6
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 7
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 4
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 5
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 6
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · item 1
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · item 2
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 7
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 8
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 9
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 6
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 7
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 8
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 4
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop).
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 5
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 6
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2746
handler row: LANDS P: observes evidence, counts patternEvalErrors, logs, next symbol (server/services/signal-orchestrator.ts:2746-2755) · SINK contained (terminates at server/services/signal-orchestrator.ts:2761: cycle log count) · R6 log server/services/signal-orchestrator.ts:2747 + counter server/services/signal-orchestrator.ts:2754 + log server/services/signal-orchestrator.ts:2755 · EXCEPTION E2 server/services/signal-orchestrator.ts:2734
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 8
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.1#1 server/services/signal-orchestrator.ts:2335 · item 9
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · item 4
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.2#1 server/services/signal-orchestrator.ts:2407 · item 5
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 8
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.3#1 server/services/signal-orchestrator.ts:2343 · item 9
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 7
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#1 server/services/signal-orchestrator.ts:2391 · item 8
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 1
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · item 3
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.17#1 server/services/signal-orchestrator.ts:2458 · item 4
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 10
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#1 server/services/signal-orchestrator.ts:2315 · item 11
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 9
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#2 server/services/signal-orchestrator.ts:2327 · item 10
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 7
call: server/services/signal-orchestrator.ts:2556 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N9#3 server/services/signal-orchestrator.ts:2385 · item 8
call: server/services/signal-orchestrator.ts:2724 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
