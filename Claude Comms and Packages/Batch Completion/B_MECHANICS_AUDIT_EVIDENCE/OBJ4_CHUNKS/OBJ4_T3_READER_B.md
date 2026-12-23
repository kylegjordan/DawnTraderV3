# OBJ-4 T3, reader B (pin 8c8b46bf6, checkout verified clean)

Paths under `server/`. "AEE" = services/active-execution-engine.ts; "AES" = services/active-engine-service.ts; "APM" = services/active-portfolio-manager.ts; "OBJ5" = exchanges/kraken/obj5-reconnect-host.ts.

Shared chains used below:
- **OBJ5-load**: module load of exchanges/kraken/kraken-websocket-adapter.ts:4732 `createObj5HostRecorder()`, :4734 `obj5Host?.start(...)` (adapter imported by the running server).
- **OBJ5-poll**: OBJ5:117 `setInterval(() => { void poll(armState) }, 250)` -> poll; catch OBJ5:105-106 calls `recorder.localAction('host_grant_or_ack_failure')` (seals the recording 'incomplete', exchanges/kraken/obj5-reconnect-recorder.ts:179-181) unless nothing was handled and the code is ENOENT; no rethrow; `finally` clears `polling`.
- **START**: APM.start <- AES:801, :867, :958 (all `await`, inside startActiveEngineWith AES:759) and AES:1718 (`await`, resumeActiveEngines).
  - job side: the :958 call also has an inner catch AES:1023-1025 that rethrows wrapped (`Failed to start trading engine: ...`); job catch AES:1073-1088 (stop failed manager, mark session 'failed', log, rethrow) -> queue rejects -> AES:1110-1117 logs and returns `{success:false}` (no rethrow). Reached from AES:742 startActiveEngine (routes.ts:3514, /trading/start) and AES:748 runPaperStartRequest (routes.ts:10973, /active-engine/start).
  - resume side: inner catch AES:1719-1721 (stopFailedPaperStart, rethrow) -> outer catch of resumeActiveEngines (rethrows only for a DB-connection-class error before paperStarted; else console.error, server continues) <- index.ts:628 inside withBootRetry, try at index.ts:619 with catch that logs and continues.
- **PROMO**: AEE:9232 processSignal <- AEE:7598 (`return await`, executePromotedSignal AEE:7515) <- AEE:7421 (checkRtbPromotion AEE:7053) <- AEE:1849/:1875 (TCL_ACTIVATED / TRADE_CLOSED handlers), AEE:1979 (continuous promotion loop), AEE:7497 (`void` self re-run).

| id | path:line | function | throw (quoted) + guard | kind | paths (call chain -> terminus) | verdict | absorber kinds |
|---|---|---|---|---|---|---|---|
| U50 | exchanges/kraken/kraken.ts:490 | KrakenService.getOpenOrders | `throw new Error('Kraken API in cooldown mode and no cached data available')`; guard: rate-limit state locked and no cached entry | CONTRACT (fail-closed, nothing to return) | No caller. The only hits for the name in code are its definition and log strings in kraken.ts. UNREACHED-ASSERTED: `git grep -lw getOpenOrders` whole tree (other hits are old dumps under diagnostics/, audit*, attached_assets/); no hit in package.json, ecosystem.config.*, Dockerfile, .github, comms-infra, client | UNREACHED-ASSERTED / no-catch | none |
| U51 | exchanges/kraken/kraken.ts:521 | KrakenService.getClosedOrders | same message; guard: locked and no cached closed orders | CONTRACT | No caller. UNREACHED-ASSERTED: `git grep -lw getClosedOrders` whole tree, same result as U50 | UNREACHED-ASSERTED / no-catch | none |
| U52 | exchanges/kraken/kraken.ts:551 | KrakenService.addOrder | `throw new Error('SAFETY BLOCK: Leverage trading is prohibited. …')`; guard `params.leverage && params.leverage !== 'none'` | CONTRACT (unsupported input refused) | (a) services/execution/venue-validate.ts:147-148 (`await Promise.race([req.addOrder(...)])`), req.addOrder wired at AEE:8201, -> catch venue-validate.ts:152-156 returns `{outcome:'rejected' or 'skipped'}` <- AEE:8197 <- PROMO. (b) services/trading-engine.ts:327 executeTrade (`await`, live branch) <- :282 processSignal -> catch :290 (log, 'trade_error' telemetry, return null); processSignal <- :70 orchestrator callback set in start() <- routes.ts:3556 (`await globalLiveEngine.start()`, live gate). (c) trading-engine.ts:542, :554 placeStopAndTargetOrders -> catch :572 cancels placed orders, rethrows -> :286 -> catch :290. (d) trading-engine.ts:633 closeTrade <- routes.ts:4646 (`await`) -> catch :4650 log + 500. Unreached side paths: closeTrade <- services/command-router.ts:240 (routeCommand/confirmCommand have no caller; its catch :141 would not catch anyway, :129 returns handleAction un-awaited); closeTrade <- trading-engine.ts:703 <- :684 monitorActiveTrades (:677, no caller; catch :705) | ABSORBED | in-app (venue-validate, processSignal), route |
| U53 | exchanges/kraken/kraken.ts:556 | KrakenService.addOrder | `throw new Error('SAFETY BLOCK: Margin trading flags detected. …')`; guard `params.oflags && params.oflags.includes('viqc')` | CONTRACT | identical to U52 | ABSORBED | in-app, route |
| U54 | OBJ5:31 | parseGrant | `throw Error('invalid recorder grant')`; guard: grant keys/types/UUID/ref/time-window checks fail (:26-30) | CONTRACT (input shape refused) | parseGrant <- OBJ5:94 (poll, inner try/finally closes file) -> OBJ5-poll catch :105. poll <- OBJ5:117 <- OBJ5-load | ABSORBED | in-app |
| U55 | OBJ5:39 | verifyDirectory | `throw Error('invalid recorder directory')`; guard: not a directory, or uid/gid/mode mismatch | CONTRACT (fail-closed check) | verifyDirectory <- verifyPaths :70-72 (`await`). verifyPaths <- (a) :75 `void verifyPaths().then(...).catch(() => {})` (recorder persist callback): swallowed silently. (b) :84 `await` in poll -> catch :105. (c) :116 `void verifyPaths().then(...).then(setInterval).catch(() => {})` in start() <- OBJ5-load: swallowed silently, and the poll interval is then never armed | ABSORBED | in-app |
| U56 | OBJ5:90 | poll (in createObj5HostRecorder) | `throw Error('untrusted recorder grant')`; guard: not a regular file, uid not 0, gid, mode not 0640, nlink not 1, size out of range | CONTRACT | same function's catch :105 (after inner finally :95-97). poll <- OBJ5:117 <- OBJ5-load | ABSORBED | in-app |
| U57 | OBJ5:93 | poll (in createObj5HostRecorder) | `throw Error('recorder grant changed during read')`; guard `bytesRead !== stat.size` | CONTRACT (invariant) | as U56 | ABSORBED | in-app |
| U61 | routes.ts:132 | JWT_SECRET IIFE (module top level) | `throw new Error('FATAL: JWT_SECRET environment variable is not set. …')`; guard `!process.env.JWT_SECRET` | CONTRACT (required env absent) | Runs at module load of routes.ts. Imported statically by index.ts:8 (also startup/rate-limiter-reset.ts:2, itself imported later at index.ts:635). The static import evaluates before index.ts's body, so nothing catches; no `uncaughtException` handler found under server/ (the backstop installed at index.ts:291 is for unhandled rejections and runs later). Tests (listed): b-mutating-routes-auth, b-xstock-paper-reset-routes | NOT ABSORBED | module-load crash |
| U62 | routes.ts:141 | JWT_REFRESH_SECRET IIFE | `throw new Error('FATAL: JWT_REFRESH_SECRET … is not set. …')`; guard `!s` | CONTRACT | as U61 | NOT ABSORBED | module-load crash |
| U63 | routes.ts:148 | issueTokens | `throw new Error('Cannot issue token: user has no role assigned')`; guard `!user.role` | CONTRACT | (a) routes.ts:978 (/auth/login :946; a `!user.role` 500 return precedes the call) -> catch :994-996 log + 500. (b) routes.ts:1036 (/auth/refresh :1021; the argument is `{ id, username }` with no `role` property, so the guard is true on every call that reaches it) -> catch :1043-1044 returns 401 'Invalid or expired refresh token', no log | ABSORBED | route |
| U65 | routes.ts:4185 | coalesce callback in GET /portfolio/overview | `throw new Error('Paper portfolio state not found')`; guard `!portfolioState or !portfolioState.balance` (paper) | CONTRACT (required DB value absent) | callback -> services/cache.ts:80 `fn().finally(...)`, returned (not detached) -> `await coalesce` routes.ts:4170 -> route catch :4318-4320 log + 500. A piggybacked request awaits the same promise inside its own try | ABSORBED | route |
| U68 | routes.ts:8027 | GET /xstocks/freshness handler | `throw new Error('[B79.0i.a] freshness query returned non-array shape')`; guard `!Array.isArray(rawRows)` | CONTRACT (must-not-happen shape) | same handler's catch :8069-8071 log + 500 | ABSORBED | route |
| U69 | routes.ts:21680 | handleUpdateTradingPace | `throw new Error(`Portfolio state not found for ${mode} mode`)`; guard `!portfolioState or !portfolioState.balance` | CONTRACT | registered routes.ts:1329 (PUT /system/trading-pace); no other reference -> own catch :21732-21734 log + 500 | ABSORBED | route |
| U70 | AES:730 | closeLeftoverSessionRow | `throw new Error(`leftover running session ${sessionId} could not be closed: …`)`; guard: both update attempts failed (alert attempted first) | CONTRACT (refuses a second running row) | <- AES:854 (`await`) in startActiveEngineWith job -> job catch :1073-1088 (rethrows) -> queue -> catch AES:1110 returns `{success:false}`. Reached from routes.ts:3514 and :10973. At :3514 the route reads no `result.success` before going on to the context update (only `result?.data?.sessionId` at :3649) | ABSORBED | in-app |
| U83 | APM:198 | ActivePortfolioManager.start | `throw new Error(`Portfolio in critical state: …`)`; guard: not paper mode and `health.status === 'critical'` | CONTRACT (start refused) | START, both sides. Note: the constructions found (AES:864, :948, :1714) pass mode 'paper' (:1714 literally), and the guard is in the non-paper branch | ABSORBED | in-app, boot |
| U84 | APM:677 | getPortfolioMetrics | `throw new Error('[B8.2] portfolio metrics require a real startingCapital > 0')`; guard `c.rowCount > 0 && !(startingCapital > 0)` | CONTRACT | only caller of this class's method: routes.ts:12900 (`await`, GET /active-engine/metrics :12872) -> catch :12905-12907 log + 500. routes.ts:4931/:4961 call PaperMetricsService's same-named method (services/paper-metrics.ts:19), not this one. Note getStartingCapitalOrThrow (:823-832) has already refused a balance not > 0 | ABSORBED | route |
| U85 | APM:838 | calculateMaxDrawdown (private) | `throw new Error('[B8.2] calculateMaxDrawdown requires a real startingCapital > 0')`; guard `trades.length > 0 && !(startingCapital > 0)` | CONTRACT | only caller APM:730 in checkPortfolioHealth (:713). <- (a) APM:186 and :194 (`await`, start) -> START. (b) routes.ts:12977 (`await`, GET /active-engine/health) -> catch :12979-12981 log + 500. Note :727 getStartingCapitalOrThrow already refuses a balance not > 0 | ABSORBED | route, in-app, boot |
| U86 | services/active-position-sizing.ts:353 | validateActivePortfolioValue | `throw new Error(`Invalid paper portfolio value: …`)`; guard `!Number.isFinite(parsed) or parsed <= 0` | CONTRACT (value out of range) | No call. Only AEE:300 imports the name. UNREACHED-ASSERTED: `git grep -lw validateActivePortfolioValue` whole tree (code hits: the definition and that import; one .md change list); no tests | UNREACHED-ASSERTED / no-catch | none |

## Cannot see
- U50, U51, U86: a computed-name call (`obj[name]()`) would not show in a name search; none was found for `krakenService[` / `kraken['`.
- U52, U53: none of the call sites read passes `leverage` or `oflags`; whether any value could arrive there at run time was judged from the object literals only. The live-engine chain depends on the DB gate `live_engine_enabled`, not readable here.
- U54-U57: the recorder exists only on Linux with `DT_PFC_OBJ5_RECONNECT_RECORDER=1`; whether staging sets it was not read. A throw from `recorder.localAction` inside the catch would be an unhandled rejection; its body was not walked past seal.
- U55, U70, U83: `isDbConnectionClassError` was not read; it is assumed not to match these messages (hypothesis), and if it did, the boot retry would take the error.
- U83: that no manager is ever built in live mode rests on the `new ActivePortfolioManager` search over server/ (hypothesis as to any dynamic construction).
- U61, U62: crash behaviour is read from ESM import order, not run.

## Diff against reader A

No row differs on kind, verdict or absorber kinds. Small differences in path detail are noted.

| id | AGREE / DIFFER | notes |
|---|---|---|
| U50 | AGREE | |
| U51 | AGREE | |
| U52 | AGREE | A also lists services/command-router.ts:213 (`engine.start()` on resume) as an unreached route into the orchestrator-callback chain; confirmed at :213, not listed in my row. |
| U53 | AGREE | as U52 |
| U54 | AGREE | A adds that `localAction` does nothing when no recording is active (recorder :148-150); I did not read that. |
| U55 | AGREE | |
| U56 | AGREE | |
| U57 | AGREE | |
| U61 | AGREE | A adds that PM2 autorestart restarts the crashed process (ecosystem.config.cjs; not re-read by me). |
| U62 | AGREE | |
| U63 | AGREE | |
| U65 | AGREE | |
| U68 | AGREE | |
| U69 | AGREE | |
| U70 | AGREE | A notes the queue retries a failed job once. Confirmed at utils/operation-queue.ts (catch: one retry after 500 ms, then reject), so on the queued path (AES:743) the job and this throw can run twice before AES:1110. The retry also applies to START job-side paths (U83, U85). A says nothing of the route at routes.ts:3514 not reading `result.success`. |
| U83 | AGREE | A cites AES:786 as a manager construction; :786 is `if (existingSession && existingManager) {`. The constructions are :864, :948, :1715. Does not change the row. |
| U84 | AGREE | |
| U85 | AGREE | |
| U86 | AGREE | |
