# R1 re-pass C/D · part 5 of 5 · 18 items (Langston 1585465971458576556)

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
