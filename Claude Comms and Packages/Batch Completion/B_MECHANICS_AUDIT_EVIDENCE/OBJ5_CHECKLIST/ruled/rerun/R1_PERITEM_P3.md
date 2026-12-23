# R1 per-item reads · part 3 of 4 · 133 items

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
handler row: LANDS T → R3 | R: through the close latch (no catch) to three callers: forced close returns success:false, or success:true if a guarded close had committed (server/services/active-execution-engine.ts:2441-2448); exit loop logs and takes the next position (server/services/active-execution-engine.ts:4722-4723); outage booking breaks on a connection-class error, else logs, hit stays held (server/services/active-execution-engine.ts:5752-5757) · SINK decision server/services/active-execution-engine.ts:2447 (flatten result, read at server/services/active-portfolio-manager.ts:456); exit-loop path contained (terminates at server/services/active-execution-engine.ts:4724: dropped); outage path durable server/services/active-execution-engine.ts:5760 (outage copy) · R6 log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757) · EXCEPTION E1 server/services/active-execution-engine.ts:5990; E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5753; E4 server/services/active-execution-engine.ts:2447
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 3
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 4
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 5
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 28
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 31
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 1
call: server/services/active-execution-engine.ts:5890 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null, letter R (server/services/execution/depth-gate-config.ts:88-96)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null, letter R (server/services/execution/close-fill-contract-config.ts:98-103)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___

## catch server/services/active-execution-engine.ts:6074
handler row: LANDS R: FeeUnpricedError logs, counts a close refusal and leaves the position open; T: any other error is rethrown to the close callers (server/services/active-execution-engine.ts:6074-6078) · SINK decision server/services/active-execution-engine.ts:5596 (refusal streak; alert write at server/services/active-execution-engine.ts:5604) · R6 log + counter (server/services/active-execution-engine.ts:6076, server/services/active-execution-engine.ts:6077) · EXCEPTION E3 server/services/active-execution-engine.ts:6075
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 7
call: server/services/active-execution-engine.ts:6063 · callee server/services/active-execution-engine.ts this.orderPlacer.closeOrder: yes: no try; feePercentFor can throw, e.g. FeeUnpricedError (server/services/execution/order-placer.ts:151-154)
LANDS: ___ · SINK: ___ · R6: ___

## finally of try server/services/active-execution-engine.ts:6442, then boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
handler row: LANDS finally evicts the ladder accumulator, flushes spread-blown skips and near-miss log, and clears refusal and cold-mark maps, unless a guarded close did not commit (server/services/active-execution-engine.ts:6698-6723); then T → R3 | R: forced close returns failure or committed success, exit loop logs, outage booking keeps the hit held (server/services/active-execution-engine.ts:2441-2448, server/services/active-execution-engine.ts:4722-4723, server/services/active-execution-engine.ts:5752-5757) · SINK decision server/services/active-execution-engine.ts:6721 (cold-mark state cleared, when not an uncommitted guarded close); then as the close boundary: server/services/active-execution-engine.ts:2447 · R6 log (server/services/active-execution-engine.ts:2443, server/services/active-execution-engine.ts:4723, server/services/active-execution-engine.ts:5754, server/services/active-execution-engine.ts:5757) · EXCEPTION E1 server/services/active-execution-engine.ts:6635; E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5753; E4 server/services/active-execution-engine.ts:6698
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 17
call: server/services/active-execution-engine.ts:6453 · callee server/services/active-execution-engine.ts import('./trailing-exit-controller.js'): yes: module load can reject
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 18
call: server/services/active-execution-engine.ts:6626 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 19
call: server/services/active-execution-engine.ts:6627 · callee server/services/active-execution-engine.ts storage.closePaperXstockTrade: yes: transaction with no catch, plus explicit throws (server/storage.ts:3600, :3638-3639)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 20
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 21
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 23
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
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
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 20
call: server/services/active-execution-engine.ts:6635 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 21
call: server/services/active-execution-engine.ts:6636 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 22
call: server/services/active-execution-engine.ts:6638 · callee server/services/active-execution-engine.ts storage.updateClosedTrade: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:3385-3388)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#3 server/services/active-execution-engine.ts:6958 · item 23
call: server/services/active-execution-engine.ts:6647 · callee server/services/active-execution-engine.ts emitCloseLearningAndArchive: no: catches its own throws and returns void (archive failure is logged; dataAggregator.capture has .catch), letter P (server/services/active-execution-engine.ts:6413-6418)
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

## catch server/services/daily-loss-budget.ts:382
handler row: LANDS R: counts an evaluation failure and logs; no warning or kill from this close (server/services/daily-loss-budget.ts:382-383) · SINK contained (terminates at server/services/daily-loss-budget.ts:234: failure count read only by the stats accessor at :237) · R6 counter + log (server/services/daily-loss-budget.ts:234-235) · EXCEPTION E2 server/services/daily-loss-budget.ts:362
### C06 C10.13#2 server/services/daily-loss-budget.ts:316 · item 1
call: server/services/daily-loss-budget.ts:315 · callee server/services/daily-loss-budget.ts computeDailyLossVerdict: yes: guardrails read and 24h snapshot are awaited with no try (server/services/daily-loss-budget.ts:168, :175)
LANDS: ___ · SINK: ___ · R6: ___
