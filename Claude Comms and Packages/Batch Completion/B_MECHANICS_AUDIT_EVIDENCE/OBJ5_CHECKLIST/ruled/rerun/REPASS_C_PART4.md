# R1 re-pass C/D · part 4 of 5 · 97 items (Langston 1585465971458576556)

## catch server/services/fx5-scanner.ts:1806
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
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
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
call: server/services/fx5-scanner.ts:860 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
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
### C01 C1.3#1 server/services/fx5-scanner.ts:716 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.4#1 server/services/fx5-scanner.ts:803 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.5#2 server/services/fx5-scanner.ts:1326 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C01 C1.6#1 server/services/fx5-scanner.ts:1335 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N1#1 server/services/fx5-scanner.ts:706 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___
### C08 N2#1 server/services/fx5-scanner.ts:782 · item 2
call: server/services/fx5-scanner.ts:692 · callee server/services/fx5-scanner.ts Promise.race: yes: Promise.race rejects when a raced promise rejects first: the 'Scan timeout' timer at the scan site (chained .catch logs it), and the getSystemContext / getActiveTrades rejection or 5 s timeout at the other two sites (server/services/fx5-scanner.ts:573-575, server/services/fx5-scanner.ts:591, server/services/fx5-scanner.ts:685-692, server/services/fx5-scanner.ts:856-860)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:1542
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

## catch server/services/signal-orchestrator.ts:2406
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
### C01 C2.6#1 server/services/signal-orchestrator.ts:2564 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___
### C01 C2.8#2 server/services/signal-orchestrator.ts:2569 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.12#1 server/services/signal-orchestrator.ts:2669 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.13#1 server/services/signal-orchestrator.ts:2688 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.15#2 server/services/signal-orchestrator.ts:2720 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___
### C02 C2.16#1 server/services/signal-orchestrator.ts:2707 · item 8
call: server/services/signal-orchestrator.ts:2445 · callee server/services/signal-orchestrator.ts this.evaluateSymbol: no: everything that can throw is inside the outer try (server/services/signal-orchestrator.ts:2806); its catch records entry-gate evidence, logs, and falls through to `return signals` with the list as built so far, letter S: a throw after some strategies have pushed returns a partial list, which no non-throwing arm returns, and the caller uses it as the complete set (server/services/signal-orchestrator.ts:3781-3793; compared arms server/services/signal-orchestrator.ts:2812, early exit with the list still empty, and :3793 after the full loop). [CC-A: the re-pass reader gave P; not accepted. so:3781 is S per Langston draw 3, re-affirmed in 1585465971458576556. Only a throw before the first push returns what the early-exit arm returns.]
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:3351
### C01 C2.7#3 server/services/signal-orchestrator.ts:3790 · item 10
call: server/services/signal-orchestrator.ts:3333 · callee server/services/signal-orchestrator.ts cascadingScan: no: the only catch is scanTimeframe's per-symbol one around the OHLC fetch, which logs and omits that symbol, letter P, same as the non-throwing empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165; compared arm server/services/multi-timeframe-scanner.ts:144-146). The rest (token wait, weight and strength arithmetic) has no throw on its inputs (server/services/multi-timeframe-scanner.ts:86-98, server/services/multi-timeframe-scanner.ts:172-260)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N10#1 server/services/signal-orchestrator.ts:3352 · item 10
call: server/services/signal-orchestrator.ts:3333 · callee server/services/signal-orchestrator.ts cascadingScan: no: the only catch is scanTimeframe's per-symbol one around the OHLC fetch, which logs and omits that symbol, letter P, same as the non-throwing empty-OHLC `continue` (server/services/multi-timeframe-scanner.ts:163-165; compared arm server/services/multi-timeframe-scanner.ts:144-146). The rest (token wait, weight and strength arithmetic) has no throw on its inputs (server/services/multi-timeframe-scanner.ts:86-98, server/services/multi-timeframe-scanner.ts:172-260)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/signal-orchestrator.ts:3781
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
