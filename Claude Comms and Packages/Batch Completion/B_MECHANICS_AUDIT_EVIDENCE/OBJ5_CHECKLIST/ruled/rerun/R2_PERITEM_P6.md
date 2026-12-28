# R2 per-item reads · part 6 of 8 · 194 items

## boundary _closePositionBody @ server/services/active-execution-engine.ts:5812
handler row: LANDS T → R3 | R: forceClosePosition returns {success:false}, or {success:true, committed:true} if the close had committed (server/services/active-execution-engine.ts:2439-2449) · P: per-position loop catch logs, next position, for the calls at server/services/active-execution-engine.ts:4583 and server/services/active-execution-engine.ts:4706 (server/services/active-execution-engine.ts:4722-4723) · P: _bookOutageHits catch warns and breaks on a connection-class error, else logs and continues (server/services/active-execution-engine.ts:5758-5764, call server/services/active-execution-engine.ts:5714) · SINK decision server/services/active-execution-engine.ts:2447 (committedReason chooses the returned result) on the force-close path; the monitor and outage-booking paths are contained (terminates at server/services/active-execution-engine.ts:4723 / server/services/active-execution-engine.ts:5764: dropped) · R6 log server/services/active-execution-engine.ts:2441; log server/services/active-execution-engine.ts:4723; log server/services/active-execution-engine.ts:5764 · EXCEPTION E2 server/services/active-execution-engine.ts:6638; E3 server/services/active-execution-engine.ts:5759; E4 server/services/active-execution-engine.ts:2447
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 1
call: server/services/active-execution-engine.ts:5904 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 17
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 29
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 32
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C05 C10.1#2 server/services/active-execution-engine.ts:5902 · item 34
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 1
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 2
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 3
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 4
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 5
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 6
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 7
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 8
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 9
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 10
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 22
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 25
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#1 server/services/active-execution-engine.ts:6072 · item 27
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 1
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 2
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 3
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 4
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 5
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 6
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 18
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 21
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#2 server/services/active-execution-engine.ts:6140 · item 23
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 1
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 2
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 3
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 4
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 5
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 6
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 18
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 21
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.3#3 server/services/active-execution-engine.ts:6146 · item 23
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 1
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 2
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 3
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 4
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 5
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 7
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 8
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 9
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 10
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 11
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 12
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 13
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 14
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 15
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 16
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 28
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 31
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#1 server/services/active-execution-engine.ts:5989 · item 33
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 1
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 2
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 3
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 4
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 5
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 6
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 7
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 8
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 9
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 21
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 24
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.5#2 server/services/active-execution-engine.ts:6076 · item 26
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 1
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 2
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 14
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 17
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.6#1 server/services/active-execution-engine.ts:6227 · item 19
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 4
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 7
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.9#2 server/services/active-execution-engine.ts:6682 · item 9
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 9
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 12
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#1 server/services/active-execution-engine.ts:6627 · item 14
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 9
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 12
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C06 C10.10#2 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 1
call: server/services/active-execution-engine.ts:5904 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 2
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 3
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 4
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 5
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 6
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 8
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 9
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 10
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 11
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 12
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 13
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 14
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 15
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 16
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 17
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 29
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 32
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#1 server/services/active-execution-engine.ts:5895 · item 34
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 1
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 2
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 4
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 5
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 6
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 7
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 8
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 9
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 10
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 11
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 12
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 13
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 25
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 28
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#2 server/services/active-execution-engine.ts:6006 · item 30
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 1
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 2
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 4
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 5
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 6
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 7
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 8
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 9
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 10
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 11
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 12
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 13
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 25
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 28
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#3 server/services/active-execution-engine.ts:6013 · item 30
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 1
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 2
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 3
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 4
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 5
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 6
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 7
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 8
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 20
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 23
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#4 server/services/active-execution-engine.ts:6084 · item 25
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 1
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 2
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 3
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 15
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 18
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#5 server/services/active-execution-engine.ts:6214 · item 20
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 9
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 12
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C08 X4.11#6 server/services/active-execution-engine.ts:6628 · item 14
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 1
call: server/services/active-execution-engine.ts:5990 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 2
call: server/services/active-execution-engine.ts:6000 · callee server/services/active-execution-engine.ts resolveFillDepthGateConfig: no: catches its own throws and returns null (cached 5 s), letter P; the same null is assigned by the non-throwing missing-keys arm (server/services/execution/depth-gate-config.ts:88-96; compared arm server/services/execution/depth-gate-config.ts:75-79)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 3
call: server/services/active-execution-engine.ts:6003 · callee server/services/active-execution-engine.ts resolveCloseFillContractConfig: no: catches its own throws and returns null (cached), letter P; null is also what the non-throwing missing-keys and out-of-range arms leave (server/services/execution/close-fill-contract-config.ts:98-103; compared arms server/services/execution/close-fill-contract-config.ts:81-93)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 4
call: server/services/active-execution-engine.ts:6036 · callee server/services/active-execution-engine.ts getDepthSnapshot: no: catches its own throws and returns null on an xStock query throw, the same form as no row (the crypto branch is a synchronous book read with no catch and no await), letter P (server/services/execution/depth-source.ts:209-212)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 5
call: server/services/active-execution-engine.ts:6050 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 7
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 8
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 9
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 10
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 11
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 12
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 13
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 14
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 15
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 16
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 28
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 31
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N18#1 server/services/active-execution-engine.ts:5984 · item 33
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 2
call: server/services/active-execution-engine.ts:6075 · callee throw server/services/active-execution-engine.ts:6075: yes: throw statement (server/services/active-execution-engine.ts:6075)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 3
call: server/services/active-execution-engine.ts:6077 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 4
call: server/services/active-execution-engine.ts:6101 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 5
call: server/services/active-execution-engine.ts:6120 · callee server/services/active-execution-engine.ts getTickerWitness: no: catches its own throws and returns null, the same form as no snapshot row, letter P (server/services/execution/depth-source.ts:273-276)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 6
call: server/services/active-execution-engine.ts:6188 · callee server/services/active-execution-engine.ts this._countCloseRefusal: no: catches its own throws and returns its usual boolean (an addAlert failure is logged and the function continues), letter P (server/services/active-execution-engine.ts:5619-5621, :5659-5667)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 7
call: server/services/active-execution-engine.ts:6212 · callee server/services/active-execution-engine.ts this._resolveOpenTradeRecord: yes: storage reads and the stamp write are awaited with no try (server/services/active-execution-engine.ts:3031, :3036, :3040)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 8
call: server/services/active-execution-engine.ts:6214 · callee server/services/active-execution-engine.ts storage.getActiveOpenPosition: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4475-4477)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 9
call: server/services/active-execution-engine.ts:6215 · callee server/services/active-execution-engine.ts this._refuseUnresolvedRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3122-3124)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 10
call: server/services/active-execution-engine.ts:6234 · callee server/services/active-execution-engine.ts this._refuseMissingEntryCost: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3098-3100)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 11
call: server/services/active-execution-engine.ts:6237 · callee server/services/active-execution-engine.ts this._warnEntryCostFromRecord: no: catches its own throws and returns void (the alert failure is logged), letter P (server/services/active-execution-engine.ts:3069-3071)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 23
call: server/services/active-execution-engine.ts:6789 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 26
call: server/services/active-execution-engine.ts:6837 · callee server/services/active-execution-engine.ts storage.getActiveOpenPositions: yes: the database query is awaited with no try, so a query failure rejects to the caller (server/storage.ts:4484-4487)
LANDS: ___ · SINK: ___ · R6: ___
### C09 N20#1 server/services/active-execution-engine.ts:6051 · item 28
call: server/services/active-execution-engine.ts:6938 · callee server/services/active-execution-engine.ts c5FinancialDiagnostics.logBalanceReconciliation: no: catches its own throws and returns void after logging, letter P (server/services/c5-financial-diagnostics.ts:140)
LANDS: ___ · SINK: ___ · R6: ___
