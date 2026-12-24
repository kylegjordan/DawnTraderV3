# R1 re-pass C/D · part 5 of 5 · 20 items (Langston 1585465971458576556)

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 24
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 24
call: server/services/active-execution-engine.ts:6655 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:7088
### C04 C6.2#1 server/services/active-execution-engine.ts:7270 · item 2
call: server/services/active-execution-engine.ts:7085 · callee server/services/active-execution-engine.ts buildSettingsFromGuardrails: partly: yes for the guardrails read (awaited unwrapped), the no-row throw and any error other than MoneyHeldUnavailable, which is rethrown (server/services/guardrail-settings.ts:261, server/services/guardrail-settings.ts:263, server/services/guardrail-settings.ts:274) / no for MoneyHeldUnavailable: caught, logged, and the builder returns its settings with portfolioValue null, letter P (the path goes on; readers of the field refuse on null) (server/services/guardrail-settings.ts:271-277)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.5#2 server/services/active-execution-engine.ts:7402 · item 2
call: server/services/active-execution-engine.ts:7085 · callee server/services/active-execution-engine.ts buildSettingsFromGuardrails: partly: yes for the guardrails read (awaited unwrapped), the no-row throw and any error other than MoneyHeldUnavailable, which is rethrown (server/services/guardrail-settings.ts:261, server/services/guardrail-settings.ts:263, server/services/guardrail-settings.ts:274) / no for MoneyHeldUnavailable: caught, logged, and the builder returns its settings with portfolioValue null, letter P (the path goes on; readers of the field refuse on null) (server/services/guardrail-settings.ts:271-277)
LANDS: ___ · SINK: ___ · R6: ___
