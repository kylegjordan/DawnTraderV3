# R1 per-item reads · part 1 of 4 · 143 items

## catch server/services/fx5-scanner.ts:1806
handler row: LANDS R: logs and returns null for the scan (server/services/fx5-scanner.ts:1806-1808) · SINK contained (terminates at server/services/fx5-scanner.ts:586: scan promise result dropped) · R6 log (server/services/fx5-scanner.ts:1807) · EXCEPTION E1 server/services/fx5-scanner.ts:860; E2 server/services/fx5-scanner.ts:1697
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 3
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 3
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 4
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 5
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 6
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 3
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 4
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 5
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 6
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 7
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 8
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 9
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 3
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 4
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 5
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 6
call: server/services/fx5-scanner.ts:782 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 7
call: server/services/fx5-scanner.ts:803 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 8
call: server/services/fx5-scanner.ts:821 · callee server/services/fx5-scanner.ts collectAdaptiveBatch: yes: ticker/pairs Promise.all and the active-trades read are awaited with no try (server/services/market-scanner.ts:551, :664)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 9
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 1
call: server/services/fx5-scanner.ts:658 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 3
call: server/services/fx5-scanner.ts:707 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 4
call: server/services/fx5-scanner.ts:716 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 5
call: server/services/fx5-scanner.ts:750 · callee server/services/fx5-scanner.ts storage.getScreenerFilters: yes: the database query is awaited with no try (server/storage.ts:1212-1219)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/fx5-scanner.ts:693
handler row: LANDS S: context stays null with contextFailed true, so the scan runs as active (passive learning false) (server/services/fx5-scanner.ts:693-700) · SINK decision server/services/fx5-scanner.ts:700 · R6 log (server/services/fx5-scanner.ts:694, :701) · EXCEPTION E1 server/services/fx5-scanner.ts:692
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: partly: the context race at server/services/fx5-scanner.ts:692 has no .catch, so a query rejection or the 5s timeout rejects to the call site (the try at :691-696 takes it) (:685-692) / the scan race (:591-593) catches, logs and resolves void, letter P; the active-trades race (:860-863) catches and returns [], letter S
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:3781
handler row: LANDS S: closes entry-gate evaluations as errors, logs, and returns the partial signals array, skipping the rest of the block including the NetEV filter (server/services/signal-orchestrator.ts:3781-3793) · SINK decision server/services/signal-orchestrator.ts:2457 (returned signals consumed) · R6 log (server/services/signal-orchestrator.ts:3790) · EXCEPTION E2 server/services/signal-orchestrator.ts:3148
### C01 C2.1#2 server/services/signal-orchestrator.ts:2858 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 2
call: server/services/signal-orchestrator.ts:3147 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 3
call: server/services/signal-orchestrator.ts:3166 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 4
call: server/services/signal-orchestrator.ts:3185 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 5
call: server/services/signal-orchestrator.ts:3205 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 6
call: server/services/signal-orchestrator.ts:3225 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 7
call: server/services/signal-orchestrator.ts:3251 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 8
call: server/services/signal-orchestrator.ts:3271 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 9
call: server/services/signal-orchestrator.ts:3299 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 11
call: server/services/signal-orchestrator.ts:3424 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 12
call: server/services/signal-orchestrator.ts:3449 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 13
call: server/services/signal-orchestrator.ts:3468 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 14
call: server/services/signal-orchestrator.ts:3487 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 15
call: server/services/signal-orchestrator.ts:3512 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 16
call: server/services/signal-orchestrator.ts:3533 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 17
call: server/services/signal-orchestrator.ts:3552 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 18
call: server/services/signal-orchestrator.ts:3571 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 19
call: server/services/signal-orchestrator.ts:3598 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 20
call: server/services/signal-orchestrator.ts:3629 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 21
call: server/services/signal-orchestrator.ts:3709 · callee server/services/signal-orchestrator.ts this.buildObservedSizedSignal: yes: returns buildSizedSignalForStrategy, whose rejection is rethrown (server/services/signal-orchestrator.ts:616, :623-625)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.10#2 server/services/signal-orchestrator.ts:2889 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#3 server/services/signal-orchestrator.ts:3123 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#2 server/services/signal-orchestrator.ts:3129 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 1
call: server/services/signal-orchestrator.ts:2808 · callee server/services/signal-orchestrator.ts ohlcCache.getOHLCData: yes: the Kraken fetch is awaited with no try (server/services/ohlc-cache.ts:91, :103)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 2
call: server/services/signal-orchestrator.ts:3147 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 3
call: server/services/signal-orchestrator.ts:3166 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 4
call: server/services/signal-orchestrator.ts:3185 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 5
call: server/services/signal-orchestrator.ts:3205 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 6
call: server/services/signal-orchestrator.ts:3225 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 7
call: server/services/signal-orchestrator.ts:3251 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 8
call: server/services/signal-orchestrator.ts:3271 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 9
call: server/services/signal-orchestrator.ts:3299 · callee server/services/signal-orchestrator.ts this.buildSizedSignalForStrategy: yes: throw statements outside any catch reject to the caller (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2406
handler row: LANDS R: MoneyHeldUnavailable marks the scan money_held_unavailable, logs and returns; T: other errors go to the catch at 2777 (server/services/signal-orchestrator.ts:2406-2411) · SINK contained (terminates at server/services/signal-orchestrator.ts:2781: scan outcome handed to entry-gate telemetry) · R6 log (server/services/signal-orchestrator.ts:2409) · EXCEPTION E3 server/services/signal-orchestrator.ts:2407
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 6
call: server/services/signal-orchestrator.ts:2405 · callee server/services/signal-orchestrator.ts getMoneyHeld: yes: throws MoneyHeldUnavailable; its catch rethrows as that type (server/services/guardrail-settings.ts:193, :222-224)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:2525
handler row: LANDS R: logs and moves to the next symbol; this symbol's remaining signals are not forwarded (server/services/signal-orchestrator.ts:2525-2527) · SINK contained (terminates at server/services/signal-orchestrator.ts:2527: dropped) · R6 log (server/services/signal-orchestrator.ts:2526) · EXCEPTION E1 server/services/signal-orchestrator.ts:2445
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: catches its own throws and returns the signals array as built so far (partial or empty), letter S (server/services/signal-orchestrator.ts:3781-3793)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 9
call: server/services/signal-orchestrator.ts:2484 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 10
call: server/services/signal-orchestrator.ts:2518 · callee server/services/signal-orchestrator.ts this.onSignalCallback: no: catches its own throws and returns nothing (the paper callback only logs; the TradingEngine callback is processSignal, which catches and returns null), letter P (server/services/active-portfolio-manager.ts:236-240; server/services/trading-engine.ts:68-70, :290-301)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:3351
handler row: LANDS S: continues with the 1H patterns only (server/services/signal-orchestrator.ts:3351-3353) · SINK decision server/services/signal-orchestrator.ts:3380 · R6 log (server/services/signal-orchestrator.ts:3352) · EXCEPTION E1 server/services/signal-orchestrator.ts:3333
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 10
call: server/services/signal-orchestrator.ts:3333 · callee server/services/signal-orchestrator.ts cascadingScan: no: catches its own throws and returns partial scan results (a symbol whose fetch threw is left out), letter S (server/services/multi-timeframe-scanner.ts:163-165)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 10
call: server/services/signal-orchestrator.ts:3333 · callee server/services/signal-orchestrator.ts cascadingScan: no: catches its own throws and returns partial scan results (a symbol whose fetch threw is left out), letter S (server/services/multi-timeframe-scanner.ts:163-165)
LANDS: ___ · SINK: ___ · R6: ___

## boundary buildSizedSignalForStrategy @ server/services/signal-orchestrator.ts:639
handler row: LANDS T → R3 | R: evaluateSymbol's catch logs and returns the signals built so far (server/services/signal-orchestrator.ts:3781-3793); pattern-pool catch counts the pair and logs (server/services/signal-orchestrator.ts:2746-2755); xStock dispatch catch counts and logs (server/asset_classes/xstock_spot/active-dispatch.ts:298-301) · SINK decision server/services/signal-orchestrator.ts:2457 (partial signal list consumed); pattern and xStock paths contained (terminates at server/services/signal-orchestrator.ts:2756 and server/asset_classes/xstock_spot/active-dispatch.ts:302: dropped) · R6 log + counter (server/services/signal-orchestrator.ts:3790, server/services/signal-orchestrator.ts:2754-2755, server/asset_classes/xstock_spot/active-dispatch.ts:300-301) · EXCEPTION E1 server/services/signal-orchestrator.ts:1378
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 2
call: server/services/signal-orchestrator.ts:1378 · callee server/services/signal-orchestrator.ts this._birthPriced: no: catches its own throws and returns {ok:false, reason: ask_read_threw}, letter R (server/services/signal-orchestrator.ts:402-403)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 3
call: server/services/signal-orchestrator.ts:1388 · callee server/services/signal-orchestrator.ts signalQualityEvaluator.evaluate: yes: evaluate awaits evaluateSignalQuality with no try, which has an unwrapped dynamic import (server/core/filters/signal_quality_evaluator.ts:895, :588)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 8
call: server/services/signal-orchestrator.ts:1621 · callee throw server/services/signal-orchestrator.ts:1621: yes: throw statement (server/services/signal-orchestrator.ts:1621)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:1542
handler row: LANDS R: classifies the cause, logs, records a post-SQE reject and returns null (server/services/signal-orchestrator.ts:1542-1549) · SINK decision server/services/signal-orchestrator.ts:1549 (null returned to the caller) · R6 log + counter (server/services/signal-orchestrator.ts:1547-1548) · EXCEPTION E3 server/services/signal-orchestrator.ts:1546
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.7#4 server/services/signal-orchestrator.ts:1695 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.10#3 server/services/signal-orchestrator.ts:1701 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#1 server/services/signal-orchestrator.ts:1692 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.12#2 server/services/signal-orchestrator.ts:2267 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.13#1 server/services/signal-orchestrator.ts:1712 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C02 C3.14#1 server/services/signal-orchestrator.ts:1622 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C03 C4.8#2 server/services/signal-orchestrator.ts:1793 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 6
call: server/services/signal-orchestrator.ts:1528 · callee server/services/signal-orchestrator.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C07 X3.7#3 server/services/signal-orchestrator.ts:1775 · item 7
call: server/services/signal-orchestrator.ts:1531 · callee server/services/signal-orchestrator.ts checkPerUnderlyingCap: yes: explicit throw on a missing class stamp and an unwrapped config read (server/services/per-underlying-cap.ts:140, :146)
LANDS: ___ · SINK: ___ · R6: ___

## boundary evaluateSignalQuality @ server/core/filters/signal_quality_evaluator.ts:399
handler row: LANDS T → R3 | R: through evaluate (no try): at birth it leaves buildSizedSignalForStrategy (server/services/signal-orchestrator.ts:1388) to its callers' catches (server/services/signal-orchestrator.ts:3781, server/services/signal-orchestrator.ts:2746); at refresh the per-signal catch counts it and queues the row for delete (server/core/rtb/ready_to_buy_service.ts:1408-1420) · SINK decision server/services/signal-orchestrator.ts:2457 (birth, partial signals); refresh path durable server/core/rtb/ready_to_buy_service.ts:1439 · R6 log + counter (server/services/signal-orchestrator.ts:3790, server/core/rtb/ready_to_buy_service.ts:1412, :1418) · EXCEPTION E1 server/core/filters/signal_quality_evaluator.ts:492
### C03 C4.2#2 server/core/filters/signal_quality_evaluator.ts:513 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: catches its own throws and returns the module_constants or static default thresholds, letter S (server/core/filters/signal_quality_evaluator.ts:206-247)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N13#1 server/core/filters/signal_quality_evaluator.ts:539 · item 1
call: server/core/filters/signal_quality_evaluator.ts:492 · callee server/core/filters/signal_quality_evaluator.ts getSQEThresholdsFromConfig: no: catches its own throws and returns the module_constants or static default thresholds, letter S (server/core/filters/signal_quality_evaluator.ts:206-247)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7488
handler row: LANDS R: logs; the rest of the pass is abandoned and finally releases the single-flight flag (server/services/active-execution-engine.ts:7488-7499) · SINK contained (terminates at server/services/active-execution-engine.ts:7490: dropped) · R6 log (server/services/active-execution-engine.ts:7489) · EXCEPTION E1 server/services/active-execution-engine.ts:7322; E2 server/services/active-execution-engine.ts:7428
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 3
call: server/services/active-execution-engine.ts:7111 · callee server/services/active-execution-engine.ts readyToBuyService.getRankedSignals: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 3
call: server/services/active-execution-engine.ts:7111 · callee server/services/active-execution-engine.ts readyToBuyService.getRankedSignals: yes: getQueuedSignals is awaited outside any try (server/core/rtb/ready_to_buy_service.ts:2435)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 7
call: server/services/active-execution-engine.ts:7322 · callee server/services/active-execution-engine.ts _park: no: catches its own throws and returns 'not_disposed' (a parkUnclaimed throw is counted), letter R (server/services/active-execution-engine.ts:7299-7303)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 9
call: server/services/active-execution-engine.ts:7349 · callee server/services/active-execution-engine.ts _park: no: catches its own throws and returns 'not_disposed' (a parkUnclaimed throw is counted), letter R (server/services/active-execution-engine.ts:7299-7303)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 10
call: server/services/active-execution-engine.ts:7399 · callee server/services/active-execution-engine.ts readyToBuyService.promoteSignal: yes: the outer try has only a finally, so a storage read throw propagates (server/core/rtb/ready_to_buy_service.ts:1858-1859, :1970)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:9509
handler row: LANDS R: logs, records open-failed if an attempt was counted, returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515) · SINK decision server/services/active-execution-engine.ts:7422 · R6 log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437) · EXCEPTION E2 server/services/active-execution-engine.ts:9500; E4 server/services/active-execution-engine.ts:9514
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 1
call: server/services/active-execution-engine.ts:9283 · callee server/services/active-execution-engine.ts storage.getSystemContext: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4955-4958)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 2
call: server/services/active-execution-engine.ts:9289 · callee server/services/active-execution-engine.ts buildSettingsFromGuardrails: yes: guardrails read unwrapped, throws on no row, and rethrows non-MoneyHeldUnavailable errors (server/services/guardrail-settings.ts:261, :263, :274)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 6
call: server/services/active-execution-engine.ts:9384 · callee server/services/active-execution-engine.ts import('../core/governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
handler row: LANDS T → R3 | R: leaves through executeSimulatedTrade (server/services/active-execution-engine.ts:8054) to processSignal's catch, which logs, records open-failed and returns opened:false stage OTHER (server/services/active-execution-engine.ts:9509-9515) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome) · R6 log + counter + row (server/services/active-execution-engine.ts:9510, server/services/active-execution-engine.ts:9514, server/services/active-execution-engine.ts:7437) · EXCEPTION E1 server/services/active-execution-engine.ts:1177
### C04 C7.9#1 server/services/active-execution-engine.ts:1178 · item 1
call: server/services/active-execution-engine.ts:1177 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
