# Class N verdicts, 50 groups, at pin 8c8b46bf6 (helper output; leads only)

Rules used: the verdict is about the value/variable the cell's first reader consumes. Logs and counters are not counted as part of the value. A marker or flag only the catch sets is DIFFERS even when the first reader collapses it (said so each time).

Note 1: in N05, N09, N15, N16 and the config arm of N07/N38 the only non-throw producer of the same null/refusal is a missing-or-out-of-range-config arm, which is itself a fail-closed branch. They are IDENTICAL only if that arm counts as a non-error path.

## N01 · VERDICT: DIFFERS (distinct flag, collapsed by its first reader)
value after failure: `contextFailed=true`, a flag only the catch sets (server/services/fx5-scanner.ts:695); `earlyContext` stays null (server/services/fx5-scanner.ts:689)
first reader: server/services/fx5-scanner.ts:700 tests `contextFailed`, forces isPassiveLearningMode=false. COLLAPSED: false is also what a running engine or a null context gives (`!(earlyContext?.isEngineActive ?? true)`). Downstream of :700 (incl. :706) nobody can tell; the flag itself is read only at :700 and the log at :701. earlyContext is re-read at server/services/fx5-scanner.ts:1145 and :1158 as `|| false` / class test
evidence: server/services/fx5-scanner.ts:685-701, :1143-1158

## N02 · VERDICT: IDENTICAL
value after failure: the symbol/timeframe is absent from the returned array (server/services/multi-timeframe-scanner.ts:163-164); the outer catch server/services/signal-orchestrator.ts:3351 is not reached
first reader: server/services/signal-orchestrator.ts:3341-3347 flatMap, then `cascadePatterns.length > 0`
non-error producers of the same value (only if IDENTICAL): interval disabled returns [] (server/services/multi-timeframe-scanner.ts:126-128); rate-limit `continue` (server/services/multi-timeframe-scanner.ts:136-139); empty OHLC `continue` (server/services/multi-timeframe-scanner.ts:144-146); symbol not qualifying for the next tier (server/services/multi-timeframe-scanner.ts:227-229, :239-241)
evidence: server/services/multi-timeframe-scanner.ts:125-170, :208-265; server/services/signal-orchestrator.ts:3320-3354

## N03 · VERDICT: IDENTICAL
value after failure: `null` (server/services/signal-orchestrator.ts:1549). The counter `position_cap_<why>` (server/services/signal-orchestrator.ts:1548) is telemetry only
first reader: server/services/signal-orchestrator.ts:3147-3148 `if (sizedSignal)` (same at the other direct sites; xStock drops the return)
non-error producers of the same value (only if IDENTICAL): `return null` at server/services/signal-orchestrator.ts:646, :673 (via `_cbRefuse`, :706; the :676 use of it is itself a catch, not counted), :858, :873, :902, :936, :984, :1010, :1055, :1221, :1297, :1316, :1510, :1540, :1665
evidence: server/services/signal-orchestrator.ts:639-676, :1517-1550, the return lines above

## N04 · VERDICT: IDENTICAL
value after failure: `'not_disposed'` (server/services/active-execution-engine.ts:7302); extra counter bucket `preClaimNotDisposed.threw` (server/services/active-execution-engine.ts:7301) is summary telemetry
first reader: server/services/active-execution-engine.ts:7323-7324 and :7350-7351 test `=== 'stop'` then `=== 'disposed'`
non-error producers of the same value (only if IDENTICAL): claimed_elsewhere/missing arm (server/services/active-execution-engine.ts:7309-7311)
evidence: server/services/active-execution-engine.ts:7295-7353

## N05 · VERDICT: IDENTICAL (see note 1: the only non-throw producer is a fail-closed config arm)
value after failure: `null`, cached for the null TTL (server/services/execution/depth-gate-config.ts:93-95)
first reader: server/services/active-execution-engine.ts:1178 `!config` (entry); server/services/active-execution-engine.ts:6067 `_closeCfg?.beyondDepthPenaltyBps` then server/services/execution/order-placer.ts:126, and server/services/active-execution-engine.ts:6081 `if (_closeCfg && ...)` (close)
non-error producers of the same value (only if IDENTICAL): missing/non-numeric keys arm (depth-gate-config.ts:74-79), and its cached copy (:64)
evidence: depth-gate-config.ts:59-97; order-placer.ts:112-131; server/services/active-execution-engine.ts:6000-6085

## N06 · VERDICT: IDENTICAL
value after failure: per arm: config throw gives {pass:false, depth_gate_config_missing} (server/services/active-execution-engine.ts:1178); depth-query throw gives a null snapshot, so warmth `no_book` (server/services/active-execution-engine.ts:1214); knob throw gives ok:false, so both book-state arms are skipped and it passes (server/services/active-execution-engine.ts:1284, :1296, :1316); yardstick throw gives median null and passes (server/services/active-execution-engine.ts:1308-1310, :1316)
first reader: server/services/active-execution-engine.ts:8055 `!_gate.pass`
non-error producers of the same value (only if IDENTICAL): missing config keys (depth-gate-config.ts:74-79); no snapshot row (server/services/execution/depth-source.ts:149); a book that passes (server/services/active-execution-engine.ts:1315-1316); yardstick `under_window` (server/asset_classes/xstock_spot/entry-spread-plausibility.ts:60). The `read_failed` basis/error string appears only in the log at server/services/active-execution-engine.ts:1310 and is not in the returned object
evidence: server/services/active-execution-engine.ts:1172-1317, :8053-8069; server/asset_classes/xstock_spot/book-state-tracker.ts:678-684; server/services/execution/depth-source.ts:133-212

## N07 · VERDICT: MIXED (config arm IDENTICAL, see note 1; stats/unexpected arms DIFFERS, collapsed)
value after failure: config arm: {live:false, reason/kind 'liveness_config_missing'} (server/asset_classes/xstock_spot/price-liveness.ts:132-135, :228), the same as missing rows (:117-122). Other arms: 'liveness_timeout' / 'liveness_query_error' / 'liveness_error' (:237-239, :244), tokens only catches produce
first reader: server/services/active-execution-engine.ts:8081 `!_live.live`, the same branch as no_data / sparse / flat_last (server/asset_classes/xstock_spot/price-liveness.ts:197-205). The distinct reason is then carried into the counter and outcome (server/services/active-execution-engine.ts:8083-8086)
non-error producers of the same value (only if IDENTICAL): config arm only: missing/mistyped keys (price-liveness.ts:117-122)
evidence: server/asset_classes/xstock_spot/price-liveness.ts:115-246; server/services/active-execution-engine.ts:8079-8087

## N08 · VERDICT: IDENTICAL
value after failure: the returned position list, still holding the position whose booking failed (server/services/active-execution-engine.ts:5752-5758, :3305-3314); a failed file write changes nothing returned (server/services/active-execution-engine.ts:5688-5689)
first reader: server/services/active-execution-engine.ts:3339-3342 (pending-id test), else the position loop server/services/active-execution-engine.ts:3435-3440 (`outageHits.has` continue)
non-error producers of the same value (only if IDENTICAL): close refused during recovery, hit stays held (server/services/active-execution-engine.ts:5749-5751); successful file write (server/services/active-execution-engine.ts:5684-5687)
evidence: server/services/active-execution-engine.ts:3283-3315, :3334-3440, :5677-5761

## N09 · VERDICT: IDENTICAL (see note 1: the only non-throw producer is a fail-closed config arm)
value after failure: `null` (server/services/execution/close-fill-contract-config.ts:98-103)
first reader: server/services/active-execution-engine.ts:5625 `contract?.coldRefusalCap` (via refusals :6050/:6101), else server/services/active-execution-engine.ts:6163 / :6180; not consumed on a warm walk (server/services/active-execution-engine.ts:6154)
non-error producers of the same value (only if IDENTICAL): missing keys (close-fill-contract-config.ts:81-86) and out-of-range values (:91-94); cached copy (:70)
evidence: close-fill-contract-config.ts:65-104; server/services/active-execution-engine.ts:5625, :6154-6190

## N10 · VERDICT: IDENTICAL
value after failure: `null` (server/services/execution/depth-source.ts:209-212; xStock only, the crypto branch has no catch here)
first reader: entry: server/services/active-execution-engine.ts:1192 `snapshot?.verdict` (then :1204, :1213 no_book). close: server/services/active-execution-engine.ts:6044/:6048 `_closeSnap?.verdict`, then :6058 and :6066 `?.bids`
non-error producers of the same value (only if IDENTICAL): no row (server/services/execution/depth-source.ts:149); on the flatten path no complete two-sided row (server/services/execution/depth-source.ts:187, :189)
evidence: server/services/execution/depth-source.ts:133-214; server/services/active-execution-engine.ts:1189-1214, :6033-6066

## N11 · VERDICT: IDENTICAL
value after failure: `null` (server/services/execution/depth-source.ts:273-276)
first reader: server/services/active-execution-engine.ts:6163/:6173 (`_witness ?`), else server/services/active-execution-engine.ts:6581-6586 writes NULL ticker columns
non-error producers of the same value (only if IDENTICAL): asset class with no table (server/services/execution/depth-source.ts:253, not reachable for the two classes); no row (:269); non-positive side (:271)
evidence: server/services/execution/depth-source.ts:245-278; server/services/active-execution-engine.ts:6110-6186, :6573-6586

## N12 · VERDICT: IDENTICAL
value after failure: the normal boolean; the streak is set before the alert try (server/services/active-execution-engine.ts:5595-5596) and the addAlert catch only logs (:5659-5661)
first reader: server/services/active-execution-engine.ts:6192 `!_yield`
non-error producers of the same value (only if IDENTICAL): a successful or not-attempted addAlert: server/services/active-execution-engine.ts:5623, :5665, :5667
evidence: server/services/active-execution-engine.ts:5586-5668, :6188-6197

## N13 · VERDICT: IDENTICAL
value after failure: `null` for globalQuant/pattern, family left out of the map (server/asset_classes/xstock_spot/eval-cycle.ts:148-155)
first reader: server/asset_classes/xstock_spot/global-filter.ts:91 `if (!config)` (same test at pattern-filter.ts:148; family at imf-evaluator.ts:128), which re-reads
non-error producers of the same value (only if IDENTICAL): no row: getScreenerFilters returns `result || null` (server/storage.ts:1220), and a falsy family row is not set (eval-cycle.ts:154)
evidence: server/asset_classes/xstock_spot/eval-cycle.ts:147-157, :381-384; global-filter.ts:88-106; imf-evaluator.ts:126-140

## N14 · VERDICT: IDENTICAL
value after failure: family omitted from the result, `continue` (server/asset_classes/xstock_spot/imf-evaluator.ts:136-137)
first reader: server/asset_classes/xstock_spot/eval-cycle.ts:475 loop over passedFamilies, then :483 `lanes.length === 0`
non-error producers of the same value (only if IDENTICAL): no row (server/asset_classes/xstock_spot/imf-evaluator.ts:140); a family evaluated and failing its gates (absent from passedFamilies). The per-family `evaluated` counter differs from a failed-gates family, not from the no-row one
evidence: server/asset_classes/xstock_spot/imf-evaluator.ts:126-146; eval-cycle.ts:436-486

## N15 · VERDICT: IDENTICAL (see note 1: the only non-throw producer is a fail-closed config arm)
value after failure: `null`, cached 5 s (server/asset_classes/xstock_spot/fill-safety-config.ts:101-105)
first reader: server/asset_classes/xstock_spot/active-dispatch.ts:202 `!safety`
non-error producers of the same value (only if IDENTICAL): missing keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:86-91), cached copy (:76)
evidence: fill-safety-config.ts:74-107; active-dispatch.ts:201-205

## N16 · VERDICT: IDENTICAL (see note 1: the only non-throw producer is a fail-closed config arm)
value after failure: `null` (server/asset_classes/xstock_spot/fill-safety-config.ts:103)
first reader: dispatch: server/asset_classes/xstock_spot/active-dispatch.ts:202; archiver: server/services/passive-archive/equity-spot-archiver.ts:644 `!safety`
non-error producers of the same value (only if IDENTICAL): missing keys arm (server/asset_classes/xstock_spot/fill-safety-config.ts:86-91)
evidence: same as N15; equity-spot-archiver.ts:643-647

## N17 · VERDICT: IDENTICAL
value after failure: `depthBySymbol` stays empty, or partial if the throw is mid-loop (server/asset_classes/xstock_spot/scanner.ts:695, :708-721)
first reader: server/asset_classes/xstock_spot/friction-sample-store.ts:108-113 `depth?.askDepthUsd ?? -1`
non-error producers of the same value (only if IDENTICAL): query returning no row for a symbol (scanner.ts:701-706), or a row with no usable depth, stored as -1 (:712-713)
evidence: server/asset_classes/xstock_spot/scanner.ts:695-732; friction-sample-store.ts:102-119

## N18 · VERDICT: IDENTICAL -- DISAGREES WITH THE STATED CONTROL, please re-check
value after failure: `minOhlcHistoryBars` stays 24 (server/asset_classes/xstock_spot/scanner.ts:768; catch :776-777 assigns nothing)
first reader: server/asset_classes/xstock_spot/scanner.ts:849 `ohlc.length < minOhlcHistoryBars`
non-error producers of the same value (only if IDENTICAL): row missing/invalid arm keeps the same 24 (server/asset_classes/xstock_spot/scanner.ts:775); a successful read of the seeded value, which is '24' (drizzle/migrations/2026-04-22b-initial-seed-data.sql:532; live DB value NOT read)
evidence: server/asset_classes/xstock_spot/scanner.ts:768-778, :846-849. It would be DIFFERS only if the live row is not 24 AND the :775 arm is not counted as a non-error path

## N19 · VERDICT: IDENTICAL (for `_rpx`)
value after failure: `_rpx` stays null (server/core/rtb/ready_to_buy_service.ts:1182; catch :1241-1243 only logs)
first reader: server/core/rtb/ready_to_buy_service.ts:1279 `_rpx ? ... : refreshedMT?.chosenNetEV ?? stored`
non-error producers of the same value (only if IDENTICAL): no usable ask, so the try is not entered (server/core/rtb/ready_to_buy_service.ts:1220), including when the price block is not entered at all (:1182 initial null)
evidence: server/core/rtb/ready_to_buy_service.ts:1182, :1209-1288. Caveat: `priced` is ok:true alongside (:1210, :1287), a combination a non-error pass does not produce; a reader of chosenNetEv alone cannot tell

## N20 · VERDICT: DIFFERS (distinct reason, collapsed by its first readers)
value after failure: reason `rest_failed` / `rest_venue_rate_limited` (server/services/active-execution-engine.ts:4169; contained arm server/services/market-data/engine-rest-fallback.ts:58-60). No success path yields either; non-error skips give `rest_no_data` / `rest_token_exhausted`
first reader: server/services/active-execution-engine.ts:4173/:4118 `observePendingMaker` -> :2617 (server/core/trading/paper-maker-refusal-evidence.ts:97 reads only `observation`, so the same as any skip), otherwise server/services/active-execution-engine.ts:1510 streak >= threshold (reason-blind). COLLAPSED there; the reason is persisted in the evidence (:2626) and the alert copy (server/services/active-execution-engine.ts:1516-1517)
evidence: server/services/active-execution-engine.ts:4103-4175, :1505-1518, :2595-2630

## N21 · VERDICT: IDENTICAL
value after failure: the catch only logs (server/services/active-execution-engine.ts:7489); `admittingRun` and the latch are untouched
first reader: server/services/active-execution-engine.ts:7492 `admittingRun === this.paperEntryRun`
non-error producers of the same value (only if IDENTICAL): normal completion after server/services/active-execution-engine.ts:7487; the non-error early returns inside the try (server/services/active-execution-engine.ts:7068, :7105, :7115). (:7098 and :7207 return from inner catches; :7398 returns only when the run differs)
evidence: server/services/active-execution-engine.ts:7061-7115, :7486-7500

## N22 · VERDICT: IDENTICAL
value after failure: the catch only logs; the same GUARDRAIL_BLOCK outcome is returned as when the write succeeds
first reader: server/services/active-execution-engine.ts:7422 `classifyOpenOutcome(outcome)` (reads stage/code/reason, none set by the catch)
non-error producers of the same value (only if IDENTICAL): the successful log/archive write, then the same return (same lines)
evidence: server/services/active-execution-engine.ts:7755-7773

## N23 · VERDICT: IDENTICAL
value after failure: the catch only logs; the same ENTRY_GEOMETRY outcome is returned as when the write succeeds
first reader: server/services/active-execution-engine.ts:7422 `classifyOpenOutcome(outcome)` (reads stage/code/reason, none set by the catch)
non-error producers of the same value (only if IDENTICAL): the successful log/archive write, then the same return (same lines)
evidence: server/services/active-execution-engine.ts:8442-8458

## N24 · VERDICT: IDENTICAL
value after failure: the catch only logs; the same ENTRY_WINDOW outcome is returned as when the write succeeds
first reader: server/services/active-execution-engine.ts:7422 `classifyOpenOutcome(outcome)` (reads stage/code/reason, none set by the catch)
non-error producers of the same value (only if IDENTICAL): the successful log/archive write, then the same return (same lines)
evidence: server/services/active-execution-engine.ts:8464-8478

## N25 · VERDICT: IDENTICAL
value after failure: the catch only logs; the same DUP_POSITION outcome is returned as when the write succeeds
first reader: server/services/active-execution-engine.ts:7422 `classifyOpenOutcome(outcome)` (reads stage/code/reason, none set by the catch)
non-error producers of the same value (only if IDENTICAL): the successful log/archive write, then the same return (same lines)
evidence: server/services/active-execution-engine.ts:8539-8563

## N26 · VERDICT: IDENTICAL (for `modeOverlay`, the value the cells read)
value after failure: `modeOverlay` stays null (server/services/active-execution-engine.ts:9340); `strategyMode` stays the interim default (:9339) unless the throw is inside getModeOverlayForClass, after :9361
first reader: server/services/active-execution-engine.ts:9412 `modeOverlay !== null`, :9431/:9434 `modeOverlay?.… ?? 1` (the :9385-9393 gate reads neither)
non-error producers of the same value (only if IDENTICAL): `getActiveModeForClass` returning null (server/services/active-execution-engine.ts:9360)
evidence: server/services/active-execution-engine.ts:9339-9443; server/core/governance/strategy-modes.ts:153-162 (getCachedNumberRequired throws). In that one sub-arm the `strategyMode` stamp (:9442) is an amrMode with a null overlay, which no success path produces

## N27 · VERDICT: DIFFERS (collapsed by its first reader)
value after failure: `_sameClassCount` stays undefined (server/services/active-execution-engine.ts:9377-9382); a successful read always gives a number (:9380)
first reader: server/core/governance/amr-gates.ts:167 `!== undefined`: the slot-cap check is skipped, the same result as a count under the cap; then server/services/active-execution-engine.ts:9393
evidence: server/services/active-execution-engine.ts:9377-9393; amr-gates.ts:107-199. Cross-site note: the SQE call (server/core/filters/signal_quality_evaluator.ts:589-595) passes no count as a normal path, so if other call sites count as producers this is IDENTICAL

## N28 · VERDICT: DIFFERS (distinct flag, collapsed by its first reader)
value after failure: `contextFailed=true`, a flag only the catch sets (server/services/fx5-scanner.ts:695); `earlyContext` stays null (server/services/fx5-scanner.ts:689)
first reader: server/services/fx5-scanner.ts:700 tests `contextFailed`, forces isPassiveLearningMode=false. COLLAPSED: false is also what a running engine or a null context gives (`!(earlyContext?.isEngineActive ?? true)`). Downstream of :700 (incl. :706) nobody can tell; the flag itself is read only at :700 and the log at :701. earlyContext is re-read at server/services/fx5-scanner.ts:1145 and :1158 as `|| false` / class test
evidence: server/services/fx5-scanner.ts:685-712 (same as N01)

## N29 · VERDICT: IDENTICAL
value after failure: no `ohlcDataMap` entry for the symbol (server/services/fx5-scanner.ts:917-919)
first reader: server/services/fx5-scanner.ts:1043-1044 `ohlcEntry ? … : ticker prices`
non-error producers of the same value (only if IDENTICAL): survivor skipped for missing metrics (server/services/fx5-scanner.ts:892); OHLC absent or under 10 bars (server/services/fx5-scanner.ts:896)
evidence: server/services/fx5-scanner.ts:890-920, :1043-1055

## N30 · VERDICT: IDENTICAL
value after failure: no `ohlcDataMap` entry (server/services/fx5-scanner.ts:956-958)
first reader: server/services/fx5-scanner.ts:1190-1191 `ohlcEntry ? … : []`
non-error producers of the same value (only if IDENTICAL): OHLC absent or under 10 bars (server/services/fx5-scanner.ts:936)
evidence: server/services/fx5-scanner.ts:926-961, :1187-1199

## N31 · VERDICT: DIFFERS (collapsed by its first reader)
value after failure: `sqeRegimeStability` stays undefined (server/services/signal-orchestrator.ts:1122, :1138); classifyStability always returns a stability (server/core/governance/regime-stability.ts:80, :117), so success never gives undefined here
first reader: server/core/filters/signal_quality_evaluator.ts:609 `&& input.regimeStability`: the gate is skipped. At birth it is shadow-only (:612-622, gateShadowMode true at server/services/signal-orchestrator.ts:1388), so the pass/fail result is unaffected
evidence: server/services/signal-orchestrator.ts:1122-1139, :1366, :1388; signal_quality_evaluator.ts:609-628. Cross-site note: the refresh SQE input feeds no regimeStability (server/core/rtb/ready_to_buy_service.ts:1248-1288), so if that counts as a producer this is IDENTICAL

## N32 · VERDICT: IDENTICAL
value after failure: `_exploAdmit` stays null (server/services/signal-orchestrator.ts:1407; catch :1424-1426)
first reader: server/services/signal-orchestrator.ts:1429 `!sqeResult.passed && !_exploAdmit`
non-error producers of the same value (only if IDENTICAL): block not entered (live mode, :1408); failure not NetEV-only (:1411); lane declines (:1420-1421)
evidence: server/services/signal-orchestrator.ts:1407-1429

## N33 · VERDICT: IDENTICAL
value after failure: the catch only logs (server/services/signal-orchestrator.ts:2222-2226); `sizedSignal` is built afterwards
first reader: server/services/signal-orchestrator.ts:2296 returned, read by the caller's `if (sizedSignal)`
non-error producers of the same value (only if IDENTICAL): a successful archive enqueue
evidence: server/services/signal-orchestrator.ts:2187-2296

## N34 · VERDICT: IDENTICAL
value after failure: `patternSignals` keeps the 1H set (server/services/signal-orchestrator.ts:3318; assigned only at :3349)
first reader: server/services/signal-orchestrator.ts:3379-3381 filter by expected pattern
non-error producers of the same value (only if IDENTICAL): cascade finds nothing (server/services/signal-orchestrator.ts:3347 false); cascade disabled (server/services/signal-orchestrator.ts:3323)
evidence: server/services/signal-orchestrator.ts:3318-3385

## N35 · VERDICT: IDENTICAL (both arms; see caveat)
value after failure: `signals` returned empty or partial (server/services/signal-orchestrator.ts:3781-3793)
first reader: P: server/services/signal-orchestrator.ts:2457 zero iterations; S: server/services/signal-orchestrator.ts:2458-2459 per-signal validation
non-error producers of the same value (only if IDENTICAL): empty: short OHLC (server/services/signal-orchestrator.ts:2812), or normal completion with nothing (:3793). Partial: normal completion that produced just those signals (:3793)
evidence: server/services/signal-orchestrator.ts:2445-2466, :2800-2813, :3727-3794. Caveat: the partial list has skipped the NetEV pre-filter (:3727-3778), so it can hold a signal a complete run would drop; no reader at :2458 tests that. The caller catch :2525 is not reached

## N36 · VERDICT: IDENTICAL
value after failure: same producer as N02: symbol omitted from that timeframe (server/services/multi-timeframe-scanner.ts:163-164)
first reader: server/services/signal-orchestrator.ts:3347 `cascadePatterns.length > 0`
non-error producers of the same value (only if IDENTICAL): server/services/multi-timeframe-scanner.ts:126-128, :136-139, :144-146, :227-229, :239-241
evidence: server/services/multi-timeframe-scanner.ts:125-170; server/services/signal-orchestrator.ts:3333-3350

## N37 · VERDICT: IDENTICAL (all three call arms)
value after failure: :7322/:7349: `'not_disposed'` (server/services/active-execution-engine.ts:7299-7302, caught inside _park; :7488 not reached). :7399: a promoteSignal throw leaves the loop to :7488, which only logs
first reader: :7322/:7349: server/services/active-execution-engine.ts:7323/:7350 `=== 'stop'`. :7399: server/services/active-execution-engine.ts:7492 `admittingRun === this.paperEntryRun`
non-error producers of the same value (only if IDENTICAL): park arms: server/services/active-execution-engine.ts:7309-7311. latch: normal completion (after server/services/active-execution-engine.ts:7487) and returns server/services/active-execution-engine.ts:7068, :7105, :7115
evidence: server/services/active-execution-engine.ts:7295-7409, :7486-7500

## N38 · VERDICT: MIXED (depth-gate cells IDENTICAL; liveness cells as N07: config arm IDENTICAL, other arms DIFFERS-collapsed)
value after failure: :8054 as N06; :8080 as N07
first reader: server/services/active-execution-engine.ts:8055 `!_gate.pass`; server/services/active-execution-engine.ts:8081 `!_live.live`
non-error producers of the same value (only if IDENTICAL): as N06 (depth) and N07 config arm (liveness)
evidence: see N06, N07

## N39 · VERDICT: DIFFERS (distinct field, collapsed by its first reader)
value after failure: returned `{opened:true, tradeId, audit, postOpenError}` (server/services/active-execution-engine.ts:9165); the success return has no `postOpenError` (server/services/active-execution-engine.ts:9160)
first reader: server/services/active-execution-engine.ts:7422 -> server/services/promotion-outcome-class.ts:153 `if (o.opened) return 'OPENED'`. COLLAPSED there; server/services/active-execution-engine.ts:635 then writes postOpenError into the durable row's errorText (unless finalize threw)
evidence: server/services/active-execution-engine.ts:9136, :9160-9166, :613-645; promotion-outcome-class.ts:152-159. The rethrow from :9136 is defensive; the cell itself says getMoneyHeld wraps every failure

## N40 · VERDICT: DIFFERS (null only on the error path, ignored by the first decision)
value after failure: `portfolioValue = null` (server/services/active-execution-engine.ts:9138); success gives a number (server/services/active-execution-engine.ts:9134)
first reader: server/services/active-execution-engine.ts:9143 writes it into the audit as null; server/services/active-execution-engine.ts:7422 does not read it; persisted in the attempt row (server/services/active-execution-engine.ts:7437)
evidence: server/services/active-execution-engine.ts:9098, :9132-9148. The only other null is the initial :9098 value surviving a post-open throw, itself an error path

## N41 · VERDICT: MIXED (throw arm IDENTICAL; contained null IDENTICAL; contained last_known_good DIFFERS, collapsed)
value after failure: throw arm: position skipped, nothing recorded (server/services/active-execution-engine.ts:4722-4724). contained: null, or the stale entry with source 'last_known_good' (server/services/live-pricing-adapter.ts:1516-1539)
first reader: contained: server/services/active-execution-engine.ts:4044 `_venueMarkOk` (null and a non-venue source take the same false branch); server/services/active-execution-engine.ts:4086 then logs a non-venue source
non-error producers of the same value (only if IDENTICAL): null: no cache entry and fetchPrice returning without writing one (live-pricing-adapter.ts:1502-1504, :1539). throw arm: a plain `continue` (e.g. server/services/active-execution-engine.ts:3440)
evidence: live-pricing-adapter.ts:1443-1540; server/services/active-execution-engine.ts:4044-4089, :4722-4724. Inferred: with a cache entry present, a non-throwing fetch returns the entry under its own source, so the last_known_good tag arises here only from the throw

## N42 · VERDICT: DIFFERS (distinct reason, collapsed by its first readers)
value after failure: reason `rest_failed` / `rest_venue_rate_limited` (server/services/active-execution-engine.ts:4169; contained arm server/services/market-data/engine-rest-fallback.ts:58-60). No success path yields either; non-error skips give `rest_no_data` / `rest_token_exhausted`
first reader: server/services/active-execution-engine.ts:4173/:4118 `observePendingMaker` -> :2617 (server/core/trading/paper-maker-refusal-evidence.ts:97 reads only `observation`, so the same as any skip), otherwise server/services/active-execution-engine.ts:1510 streak >= threshold (reason-blind). COLLAPSED there; the reason is persisted in the evidence (:2626) and the alert copy (server/services/active-execution-engine.ts:1516-1517)
evidence: same as N20; contained arm server/services/active-execution-engine.ts:4107-4120

## N43 · VERDICT: MIXED (per arm)
value after failure: FeeUnpriced arm: refusal reason CLOSE_REFUSAL_FEE_UNPRICED (server/services/active-execution-engine.ts:6077), then void return (:6078). Rethrow arm: see below
first reader: FeeUnpriced: server/services/active-execution-engine.ts:5600 `reason === CLOSE_REFUSAL_FEE_UNPRICED`: DIFFERS (only the fee-failure sites :5990 and :6077 pass it). Callers of closePosition: the void return is IDENTICAL to any normal refusal (server/services/active-execution-engine.ts:6051, :6102, :6195), so outage booking (server/services/active-execution-engine.ts:5744-5750), exit monitor and force close (server/services/active-execution-engine.ts:2438-2440, success:true) cannot tell. Rethrow to force close: {success:false, error} (server/services/active-execution-engine.ts:2447-2449), produced only by a catch: DIFFERS; outage and exit-monitor catches keep the position held/open, as a refusal does: IDENTICAL
non-error producers of the same value (only if IDENTICAL): for the identical caller arms: cold_book / depth-verdict / non-filled refusals returning void, as above
evidence: server/services/active-execution-engine.ts:5600-5624, :6062-6103, :2409-2450; server/services/active-portfolio-manager.ts:456-468

## N44 · VERDICT: DIFFERS (rollback plus a critical alert)
value after failure: latch rolled back to false (server/services/daily-loss-budget.ts:339), failure counter (:340), alert 'TRIP FAILED' (:341-345)
first reader: durable alert (server/services/daily-loss-budget.ts:261-269, :280); later server/services/daily-loss-budget.ts:306 `killInProgress`
evidence: server/services/daily-loss-budget.ts:303-347, :387-405. Note: the boolean at :306 alone reads false, the same as never latched; the distinct thing is the alert (the cell's first sink)

## N45 · VERDICT: IDENTICAL
value after failure: `refreshedMT` and `policyRejection` stay unset (server/core/rtb/ready_to_buy_service.ts:894-895 only logs)
first reader: server/core/rtb/ready_to_buy_service.ts:1118 `if (_acq.policyRejection)`
non-error producers of the same value (only if IDENTICAL): no `_mtInputs`, so the try is skipped (server/core/rtb/ready_to_buy_service.ts:847); decision admitted, which sets refreshedMT only and leaves policyRejection unset (server/core/rtb/ready_to_buy_service.ts:881-889)
evidence: server/core/rtb/ready_to_buy_service.ts:845-897, :1118

## N46 · VERDICT: IDENTICAL (for `verdict`, what the cell reads)
value after failure: `verdict` stays 'RESTORE_CHEAP' (server/services/active-execution-engine.ts:7415); `outcome` stays null and `openThrew` is set (:7424)
first reader: server/core/rtb/ready_to_buy_service.ts:1999 / :2017 / :2021 verdict tests in finalizePromotion
non-error producers of the same value (only if IDENTICAL): classifyOpenOutcome returning RESTORE_CHEAP (server/services/promotion-outcome-class.ts): GUARDRAIL_BLOCK with no code (:117) or a RESTORE_CHEAP code (:67-71, :79-81); EV_REJECT (:118); DEPTH_GATE, LIVENESS_GATE, MAKER_MARKETABLE_DROPPED, DUP_POSITION (:130-133); ENTRY_GEOMETRY with no arm (:144); OTHER not global (:149); unknown stage fallback (:158)
evidence: server/services/active-execution-engine.ts:7414-7437; promotion-outcome-class.ts:60-159. Elsewhere the failure IS visible: openThrew/outcome null give OPEN_THREW in the row (server/services/active-execution-engine.ts:625-630) and at server/services/active-execution-engine.ts:7468-7469

## N47 · VERDICT: DIFFERS (distinct field, collapsed by its first reader)
value after failure: post-open arm as N39 (server/services/active-execution-engine.ts:9165); pre-open arm returns a TRADE_INSERT_ERROR outcome (server/services/active-execution-engine.ts:9169 onward)
first reader: server/services/active-execution-engine.ts:7422 -> server/services/promotion-outcome-class.ts:153 `if (o.opened) return 'OPENED'`. COLLAPSED there; server/services/active-execution-engine.ts:635 then writes postOpenError into the durable row's errorText (unless finalize threw)
evidence: server/services/active-execution-engine.ts:9161-9170, :635; promotion-outcome-class.ts:147, :153. TRADE_INSERT_ERROR (DISCARD_PARTIAL) is a stage named only for a failed insert (inferred from the comment at :9169; other emitters not searched)

## N48 · VERDICT: DIFFERS by the rollback rule; see note
value after failure: `killInProgress` rolled back to false (server/services/daily-loss-budget.ts:339) plus counter and alert (:340-345)
first reader: server/services/daily-loss-budget.ts:306 `stateMap.get(mode)?.killInProgress`
evidence: server/services/daily-loss-budget.ts:306, :327-347, :405; server/services/guardrail-policy.ts:483. Note: the value read at :306 is plain false, the same as never tripped or after a reset (:202, guardrail-policy.ts:483); if the test is strictly the value at the first read, this is IDENTICAL

## N49 · VERDICT: IDENTICAL
value after failure: `modulatedConfChain` unmultiplied, nothing pushed to alternateInputs (server/services/signal-orchestrator.ts:2020-2024)
first reader: server/services/signal-orchestrator.ts:2134 floor clamp of `modulatedConfChain`
non-error producers of the same value (only if IDENTICAL): interval unsupported (:1996-2000); applyFactor false (:2009); series short (:2026-2030); config null (:2032-2037); symbolCtx null (:2038-2042). The catch alone records no skip counter
evidence: server/services/signal-orchestrator.ts:1990-2043, :2133-2134

## N50 · VERDICT: IDENTICAL
value after failure: `modulatedConfChain` unmultiplied, nothing pushed (server/services/signal-orchestrator.ts:2088-2093)
first reader: server/services/signal-orchestrator.ts:2134 floor clamp of `modulatedConfChain`
non-error producers of the same value (only if IDENTICAL): non-crypto class or no OHLC (:2057 false); multiTfConfig null (:2095-2096); symbolCtx null (:2052 false)
evidence: server/services/signal-orchestrator.ts:2051-2097, :2133-2134
