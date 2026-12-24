# R2 per-item reads · part 4 of 8 · 112 items

## catch server/services/active-execution-engine.ts:9161
handler row: LANDS P: if the trade already opened, logs and returns {opened:true, postOpenError} (server/services/active-execution-engine.ts:9162-9165) · R: otherwise logs, records TRADE_INSERT_ERROR and returns {opened:false} (server/services/active-execution-engine.ts:9168-9173); finally settles the paper entry (server/services/active-execution-engine.ts:9174-9176) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome) · R6 log server/services/active-execution-engine.ts:9164 / server/services/active-execution-engine.ts:9168 + counter server/services/active-execution-engine.ts:9172 · EXCEPTION E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9162
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 22
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 28
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 31
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 20
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 22
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 28
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 31
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 16
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 18
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 24
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 27
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 10
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 12
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 18
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 21
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 10
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 12
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 18
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 21
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 10
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 12
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 18
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 21
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 12
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 14
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 20
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 23
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 9
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 11
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 17
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 20
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 3
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 5
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 11
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 14
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 2
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 8
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 11
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 6
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 9
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 2
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 8
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 11
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 6
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 9
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 6
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 9
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 6
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 9
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 3
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 5
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 11
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 14
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 6
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 9
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 15
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 17
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 23
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 26
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 14
call: server/services/active-execution-engine.ts:8682 · callee server/services/active-execution-engine.ts storage.createClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3369-3375)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 16
call: server/services/active-execution-engine.ts:8811 · callee server/services/active-execution-engine.ts storage.createActiveOpenPosition: partly: throws on a malformed carried epoch, rethrows a failed insert that is not the lost-race duplicate (or has no winner row), and the winner select inside the catch can reject (server/storage.ts:4424, server/storage.ts:4461, server/storage.ts:4445) / a lost-race duplicate returns {position: winner, created: false}, letter R (server/storage.ts:4455)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 22
call: server/services/active-execution-engine.ts:9046 · callee server/services/active-execution-engine.ts storage.createActiveTradeLog: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4525)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 25
call: server/services/active-execution-engine.ts:9136 · callee throw server/services/active-execution-engine.ts:9136: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:8803
handler row: LANDS P: warns, volume24h keeps its default (server/services/active-execution-engine.ts:8803-8804) · SINK durable server/services/active-execution-engine.ts:8811 (createActiveOpenPosition) · R6 log server/services/active-execution-engine.ts:8804 · EXCEPTION no
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 21
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 17
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 11
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 11
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 11
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 13
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 10
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 4
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 1
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 1
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 4
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 16
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 15
call: server/services/active-execution-engine.ts:8799 · callee server/services/active-execution-engine.ts marketVolumeCache.getVolume: no: a bad key is caught and returns refuse() = VERY_LOW, letter P, same as the non-throwing wrong-class refusal (server/services/market-volume-cache.ts:108-115); a fetch/parse throw is caught in fetchFromKraken and returns setVolume(key, 0), letter P, same as the non-throwing Kraken-error and no-ticker arms (server/services/market-volume-cache.ts:175-177; compared arms server/services/market-volume-cache.ts:153-163)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:9135
handler row: LANDS P: MoneyHeldUnavailable warns and leaves portfolioValue null in the audit (server/services/active-execution-engine.ts:9135-9137) · T: other errors rethrow (server/services/active-execution-engine.ts:9136) to the post-open catch server/services/active-execution-engine.ts:9161 · SINK durable server/services/active-execution-engine.ts:7437 (promotion attempt row carries the audit) · R6 log server/services/active-execution-engine.ts:9137 · EXCEPTION E3 server/services/active-execution-engine.ts:9136
### C04 C6.7#1 server/services/active-execution-engine.ts:7647 · item 30
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C6.7#2 server/services/active-execution-engine.ts:7661 · item 30
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#2 server/services/active-execution-engine.ts:8055 · item 26
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.1#1 server/services/active-execution-engine.ts:8334 · item 20
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.2#2 server/services/active-execution-engine.ts:8329 · item 20
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.3#1 server/services/active-execution-engine.ts:8350 · item 20
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#1 server/services/active-execution-engine.ts:8281 · item 22
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.4#2 server/services/active-execution-engine.ts:8425 · item 19
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#1 server/services/active-execution-engine.ts:8586 · item 13
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#2 server/services/active-execution-engine.ts:8705 · item 10
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.5#3 server/services/active-execution-engine.ts:8833 · item 8
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#1 server/services/active-execution-engine.ts:8739 · item 10
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.6#2 server/services/active-execution-engine.ts:8847 · item 8
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#1 server/services/active-execution-engine.ts:8877 · item 8
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.7#2 server/services/active-execution-engine.ts:8889 · item 8
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#1 server/services/active-execution-engine.ts:8605 · item 13
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C8.9#2 server/services/active-execution-engine.ts:8919 · item 8
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.6#1 server/services/active-execution-engine.ts:8079 · item 25
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N16#1 server/services/active-execution-engine.ts:8254 · item 24
call: server/services/active-execution-engine.ts:9134 · callee server/services/active-execution-engine.ts getMoneyHeld: yes: throws MoneyHeldUnavailable for a refusal, and its catch rethrows every read failure as one (server/services/guardrail-settings.ts:193, server/services/guardrail-settings.ts:223)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:9509
handler row: LANDS R: logs, records the open failure if attempted, returns {opened:false} (server/services/active-execution-engine.ts:9509-9515) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome) · R6 log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 · EXCEPTION E2 server/services/active-execution-engine.ts:8682; E4 server/services/active-execution-engine.ts:9514
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 3
call: server/services/active-execution-engine.ts:9499 · callee server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#1 server/services/active-execution-engine.ts:9390 · item 4
call: server/services/active-execution-engine.ts:9506 · callee server/services/active-execution-engine.ts this.executeSimulatedTrade: partly: awaits before the outer try reject through, and a non-FeeUnpricedError is rethrown (server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:8526, server/services/active-execution-engine.ts:8327) / the outer catch returns {opened: false, stage: 'TRADE_INSERT_ERROR'}, letter R (server/services/active-execution-engine.ts:9173), or after the open was counted {opened: true, postOpenError}, letter P (server/services/active-execution-engine.ts:9165)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#2 server/services/active-execution-engine.ts:9399 · item 3
call: server/services/active-execution-engine.ts:9499 · callee server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.1#2 server/services/active-execution-engine.ts:9399 · item 4
call: server/services/active-execution-engine.ts:9506 · callee server/services/active-execution-engine.ts this.executeSimulatedTrade: partly: awaits before the outer try reject through, and a non-FeeUnpricedError is rethrown (server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:8526, server/services/active-execution-engine.ts:8327) / the outer catch returns {opened: false, stage: 'TRADE_INSERT_ERROR'}, letter R (server/services/active-execution-engine.ts:9173), or after the open was counted {opened: true, postOpenError}, letter P (server/services/active-execution-engine.ts:9165)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.4#1 server/services/active-execution-engine.ts:9315 · item 4
call: server/services/active-execution-engine.ts:9384 · callee server/services/active-execution-engine.ts import('../core/governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.4#1 server/services/active-execution-engine.ts:9315 · item 7
call: server/services/active-execution-engine.ts:9499 · callee server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.4#1 server/services/active-execution-engine.ts:9315 · item 8
call: server/services/active-execution-engine.ts:9506 · callee server/services/active-execution-engine.ts this.executeSimulatedTrade: partly: awaits before the outer try reject through, and a non-FeeUnpricedError is rethrown (server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:8526, server/services/active-execution-engine.ts:8327) / the outer catch returns {opened: false, stage: 'TRADE_INSERT_ERROR'}, letter R (server/services/active-execution-engine.ts:9173), or after the open was counted {opened: true, postOpenError}, letter P (server/services/active-execution-engine.ts:9165)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.6#1 server/services/active-execution-engine.ts:9377 · item 2
call: server/services/active-execution-engine.ts:9384 · callee server/services/active-execution-engine.ts import('../core/governance/amr-gates.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.6#1 server/services/active-execution-engine.ts:9377 · item 5
call: server/services/active-execution-engine.ts:9499 · callee server/services/active-execution-engine.ts import('../core/governance/strategy-modes.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.6#1 server/services/active-execution-engine.ts:9377 · item 6
call: server/services/active-execution-engine.ts:9506 · callee server/services/active-execution-engine.ts this.executeSimulatedTrade: partly: awaits before the outer try reject through, and a non-FeeUnpricedError is rethrown (server/services/active-execution-engine.ts:7700, server/services/active-execution-engine.ts:8526, server/services/active-execution-engine.ts:8327) / the outer catch returns {opened: false, stage: 'TRADE_INSERT_ERROR'}, letter R (server/services/active-execution-engine.ts:9173), or after the open was counted {opened: true, postOpenError}, letter P (server/services/active-execution-engine.ts:9165)
LANDS: ___ · SINK: ___ · R6: ___

## boundary evaluateTradeExpectancy @ server/core/calculations/expectancy.ts:553
handler row: LANDS T → R3 | R: executeSimulatedTrade path, processSignal catch returns {opened:false} (server/services/active-execution-engine.ts:9509-9515, call server/services/active-execution-engine.ts:7844) · P: via signalRMultiple and getRankedSignals to the promotion-check catch, logged (server/services/active-execution-engine.ts:7488-7489, call server/services/active-execution-engine.ts:7111) · P: via captureShadowPool own catch (server/core/rtb/ready_to_buy_service.ts:2525, call server/core/rtb/ready_to_buy_service.ts:2608) · P: rank stamp via getDisplayRankKey, warns and the open proceeds (server/services/active-execution-engine.ts:7391-7392, call server/services/active-execution-engine.ts:7386) · R: display route returns 500 (server/routes.ts:4780-4782, call routes.ts:4740) · SINK open path: decision server/services/active-execution-engine.ts:7422; promotion path: decision server/services/active-execution-engine.ts:7493 (latch release and rerun); shadow, rank-stamp and route paths contained (terminates at server/core/rtb/ready_to_buy_service.ts:2525, server/services/active-execution-engine.ts:7392, routes.ts:4782) · R6 log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514; log server/services/active-execution-engine.ts:7489; log server/services/active-execution-engine.ts:7392; log routes.ts:4781 · EXCEPTION E4 server/services/active-execution-engine.ts:9514
### C04 C7.2#1 server/core/calculations/expectancy.ts:557 · item 1
call: server/core/calculations/expectancy.ts:586 · callee throw server/core/calculations/expectancy.ts:586: yes: throw statement
LANDS: ___ · SINK: ___ · R6: ___

## boundary _evaluateOpenDepthGate @ server/services/active-execution-engine.ts:1172
handler row: LANDS T → R3 | R: processSignal catch logs, records the open failure and returns {opened:false} (server/services/active-execution-engine.ts:9509-9515; only caller server/services/active-execution-engine.ts:8054, inside executeSimulatedTrade from server/services/active-execution-engine.ts:9506) · SINK decision server/services/active-execution-engine.ts:7422 (classifyOpenOutcome on the returned outcome) · R6 log server/services/active-execution-engine.ts:9510 + counter server/services/active-execution-engine.ts:9514 · EXCEPTION no
### C04 C7.9#1 server/services/active-execution-engine.ts:1178 · item 1
call: server/services/active-execution-engine.ts:1189 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C04 C7.9#1 server/services/active-execution-engine.ts:1178 · item 2
call: server/services/active-execution-engine.ts:1300 · callee server/services/active-execution-engine.ts resolveEntryYardstick: no: catches its own throws and returns {median: null, basis: 'read_failed'}, letter R (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:63)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:3328
handler row: LANDS S: the last good position list is put into openPositions as if read, with positionsReadFailed=true (server/services/active-execution-engine.ts:3331-3332) | P: returns void when there is no good list yet (server/services/active-execution-engine.ts:3330) | T: a non-outage error is rethrown (server/services/active-execution-engine.ts:3270) to monitoringCycle's catch, P (server/services/active-execution-engine.ts:2561-2580) · SINK S arm: decision server/services/active-execution-engine.ts:3297 (if outage), then durable write server/services/active-execution-engine.ts:3302 (_writeOutagePositionsFile) on the first outage cycle · P arm: contained (terminates at server/services/active-execution-engine.ts:3330: out of scope) · T arm: durable write server/services/active-execution-engine.ts:2568 · R6 log (server/services/active-execution-engine.ts:3285 or server/services/active-execution-engine.ts:3301; thrown arm server/services/active-execution-engine.ts:2562) + row (server/services/active-execution-engine.ts:2568 on the thrown arm) · EXCEPTION E3 server/services/active-execution-engine.ts:3271; E4 server/services/active-execution-engine.ts:2568
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 1
call: server/services/active-execution-engine.ts:3327 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___

## boundary checkOpenPositions @ server/services/active-execution-engine.ts:3317
handler row: LANDS T → R3 | P: monitoringCycle catch logs and writes an error row, then finally releases isCycleRunning (server/services/active-execution-engine.ts:2561-2583; caller server/services/active-execution-engine.ts:2557) · SINK durable server/services/active-execution-engine.ts:2568 (createActiveTradeLog) · R6 log server/services/active-execution-engine.ts:2561-2567 + row server/services/active-execution-engine.ts:2568 · EXCEPTION E2 server/services/active-execution-engine.ts:4583
### C05 C9.1#2 server/services/active-execution-engine.ts:3325 · item 2
call: server/services/active-execution-engine.ts:3334 · callee server/services/active-execution-engine.ts this._outageCycleTransition: no: catches its own throws and returns the open-positions list (a failed recovery booking is logged and the hit stays held; a file-write failure is logged), letter P (server/services/active-execution-engine.ts:5752-5761, :5688-5689, :3314)
LANDS: ___ · SINK: ___ · R6: ___
