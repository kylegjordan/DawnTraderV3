# OBJ-4 chunk T5, reader B

Pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded (HEAD verified, `git status --porcelain` empty). Paths are under `server/` unless they start with `scripts/` or `shared/` (repo root).

Short names used in path cells: `TEC` = services/trailing-exit-controller.ts, `TE` = services/tec-evaluator.ts, `AEE` = services/active-execution-engine.ts, `VTS` = services/vts-runner.ts, `AES` = services/active-engine-service.ts, `XOC` = services/xstock-ohlc-cache.ts. Path lists L1 to L3 follow the table.

| id | path:line | function | throw (quoted) + guard | kind | paths (each: call chain path:line -> terminus, and what the terminus does) | verdict | absorber kinds |
|---|---|---|---|---|---|---|---|
| U155 | services/trailing-exit-controller.ts:373 | `resolveTECConfig` | `throw new Error(msg)` (`[TEC_CACHE_MISS_FATAL] …`) if `!cached` | CONTRACT: required cached DB config absent | L1 from TEC:505 (`isMoonbagQualifier`), :538 (`canEnterMoonbag`), :1118 (`updatePosition`), TE:252 (`resolveTECConstants` <- TE:280). All reach `evaluateTECExit` and end at AEE:4722, VTS:4242 or VTS:4964. TEC:550 `getResolvedTECConfig` has no non-test caller. | ABSORBED | in-app |
| U156 | services/trailing-exit-controller.ts:1023 | `updatePosition` | `throw new Error(msg)` (`[TEC_UPDATE_MISSING_ASSET_CLASS] …`) if `!update.assetClass` | CONTRACT: required input absent | TE:423 (`tecUpdatePosition`, bare sync call whose value is used, inside async `evaluateTECExit`) -> L1 | ABSORBED | in-app |
| U157 | services/trailing-exit-controller.ts:1033 | `updatePosition` | `throw new Error(msg)` (`[TEC_UPDATE_MISSING_TRADE_ID] …`) if `!update.tradeId` | CONTRACT: required input absent | same as U156: TE:423 -> L1 | ABSORBED | in-app |
| U159 | services/trailing-exit-controller.ts:1570 | `primeTECConfig` | `throw new Error(aggregate)` (`[TEC_BOOTSTRAP_FAIL] …`) if `failures.length > 0` | CONTRACT: fail-closed boot check | index.ts:354 (`await`, boot function) -> catch index.ts:355 logs, `process.exit(1)` at :358. No other non-test caller (searched `primeTECConfig` over server, shared, scripts). | NOT ABSORBED | (boot exit) |
| U160 | services/vts-runner.ts:4220 | `resolveOpenVirtualTrades` | `throw new Error('rail deps unavailable')` if `!_rd` | CONTRACT: required dependency absent (fail-closed for the page) | local `catch (alertErr)` VTS:4238 logs, loop continues. Function reached: VTS:5613 <- `runPhase10SimulationCycle` <- VTS:6487 (first cycle) / :6512 (interval) <- `startAutonomousSimulation` <- core/boot_orchestrator.ts:110,126, routes/vts.ts:543, VTS:6679. | ABSORBED | in-app |
| U161 | services/xstock-ohlc-cache.ts:372 | `getOHLCDataBatch` | `throw new Error('[B-XSTOCK-BAR-AVAILABILITY] unreachable xStock interval …')` when no interval branch returned (240 refused earlier; fall-through past the 60 and 15 branches) | CONTRACT: unsupported value / must-not-happen | (a) asset_classes/xstock_spot/scanner.ts:595 (`await`, `runCycle`) -> catch scanner.ts:1156 records diag error, logs (entry: clock tick, scanner started index.ts:1049). (b) XOC:234 `getOHLCData` (`await`) <- core/metrics/pair-correlation.ts:129 <- `resolveCorrelationInputs` <- asset_classes/xstock_spot/eval-cycle.ts:1412 (catch :1435, warn), services/signal-orchestrator.ts:1995 (catch :2020, log), VTS:3021 (catch :3046, log). (c) `getOHLCData` <- core/metrics/regime-inputs.ts:145 (`computeRefreshRegimeInputs`) -> bare `catch` :161 returns a miss; reached from core/rtb/ready_to_buy_service.ts:777 <- `refreshAndRank` <- services/rtb-refresh-service.ts:536. | ABSORBED | in-app |
| U162 | services/xstock-ohlc-cache.ts:620 | `writeBackAvailabilitySnapshot` | `throw new Error('[B-XSTOCK-BAR-AVAILABILITY] snapshot map key/symbol mismatch')` if `bar.symbol !== symbol` | CONTRACT: invariant broken | (a) XOC:423 (`void` + `.catch`, detached; warn) in `getAvailabilityDataBatch` <- only XOC:439 `getAvailabilityData`, which has no non-test caller. (b) XOC:459 (`await`) in `prewarmAvailabilitySnapshot` <- bound at scripts/b-new-34b-prewarm-snapshot.ts:444, called :484 (`await`) inside `runAvailabilityPrewarm` (:397) -> per-interval catch :495 counts `symbolErrors`, warns, continues. `runAvailabilityPrewarm` has no non-test caller: the file's `main()` (run by package.json:25) calls `runPrewarm` (:570), and services/session-lifecycle-controller.ts:148 imports `runPrewarm` only. Reach statement below the table. | UNREACHED-ASSERTED / latent-absorber: services/xstock-ohlc-cache.ts:423 (detached `void`), scripts/b-new-34b-prewarm-snapshot.ts:495 | (none reached) |
| U163 | startup/b72-warmup.ts:286 | `warmModuleConstantsForSyncCallers` | `if (railViolation) throw new Error(railViolation)` | CONTRACT: DB value out of range | index.ts:312 (returned by arrow to `withBootRetry`, which is awaited) -> startup/db-boot-wait.ts:114 rethrows a non-connection error -> index.ts:314 catch logs and rethrows :316 -> index.ts:1792 `.catch(handleBootFailure)` -> unhandled-rejection-backstop.ts:149 `deps.exit(1)` (= `process.exit`, :161) | NOT ABSORBED | (boot exit) |
| U164 | startup/b72-warmup.ts:293 | `warmModuleConstantsForSyncCallers` | `if (makerAboveTaker) throw new Error(makerAboveTaker)` | CONTRACT: invariant broken (maker fee above taker) | same chain as U163 | NOT ABSORBED | (boot exit) |
| U165 | storage.ts:3443 | `transitionPaperXstockPendingMaker` | `if (!written) throw new Error('Pending maker trade … changed during its position transition')` | CONTRACT: must-not-happen state (transaction) | (a) AEE:2802 (`await`, `_processPendingMaker`) <- AEE:4208 (`await`) -> per-position catch AEE:4722. (b) AEE:3152 (`await`, `_dropUnfilledMakerBody`) <- AEE:3141 (returned through `withPositionClose`, which does not catch: services/execution/position-close-latch.ts:160-169) <- `_dropUnfilledMaker` <- AEE:2674, :2882 (`await`, inside `_processPendingMaker` -> AEE:4722) and AEE:3248 (`await`, `dropPendingMakerOnFlatten`) -> catch AEE:3253 returns `{success:false}`; reached AES `_flattenOne` / services/active-portfolio-manager.ts:401. | ABSORBED | in-app |
| U166 | storage.ts:3590 | `transitionPaperCryptoPendingMaker` | `if (!written) throw new Error('Pending crypto maker trade … changed during its position transition')` | CONTRACT: must-not-happen state | (a) AEE:2821 (`await`, `_processPendingMaker`) -> AEE:4208 -> AEE:4722. (b) AEE:3169 (`await`, `_dropUnfilledMakerBody`) -> same callers as U165(b) -> AEE:4722 or AEE:3253. | ABSORBED | in-app |
| U167 | storage.ts:3638 | `closePaperXstockTrade` | `if (!closed) throw new Error('Trade … changed during its close transition')` | CONTRACT: must-not-happen state | L2 (all end at a non-rethrowing catch) | ABSORBED | in-app |
| U168 | storage.ts:4198 | `restoreOpenTradeRecordForPosition` | `if (!updated) throw new Error('Restore could not link record to position …')` | CONTRACT: invariant broken (transaction) | services/trade-record-restore.ts:101 (`await`, `restoreOpenTradeRecord`) <- (a) routes.ts:12481 (`await`, route) -> catch routes.ts:12484 logs, HTTP 500. (b) UNABSORBED: scripts/restore-trade-record.ts:38 (`await`, `main`; the try at :31-35 covers only the actor check) -> scripts/restore-trade-record.ts:51 `main().then(…, rejection => { log; process.exit(1) })`. (Script is at server/scripts/restore-trade-record.ts, run by hand with `npx tsx`.) | PARTIAL | route; unabsorbed: script exit |
| U169 | storage.ts:4229 | `setScoreboardEpoch` | `if (!(startedAt instanceof Date) \|\| Number.isNaN(startedAt.getTime())) throw new Error('[setScoreboardEpoch] startedAt is not a valid date')` | CONTRACT: input invalid | only non-test caller server/scripts/paper-reset-3000.ts:294 (`await`, `main`, no surrounding try) -> `main().catch` :355 logs, `process.exit(1)` :358 | NOT ABSORBED | (script exit) |
| U170 | storage.ts:4243 | `setScoreboardEpoch` | `if (!row?.ts) throw new Error('[setScoreboardEpoch] the epoch row did not read back')` | CONTRACT: fail-closed read-back | same chain as U169: server/scripts/paper-reset-3000.ts:294 -> :355 -> :358 exit | NOT ABSORBED | (script exit) |
| U171 | storage.ts:4424 | `createActiveOpenPosition` | `if (!Number.isInteger(epoch.carry.epoch) \|\| epoch.carry.epoch < 0) throw new Error('[B-EPOCH-PARITY-FENCE] …')` | CONTRACT: value out of range | only non-test caller AEE:8811 (`await`, `executeSimulatedTrade`) -> catch AEE:9161 logs, records open-failed, returns `TRADE_INSERT_ERROR` (no rethrow on either arm). Reached: AEE:9506 `processSignal` <- AEE:7598 `executePromotedSignal` <- AEE:7421 `checkRtbPromotion` <- AEE:1849, :1875, :1979 (listeners and interval). | ABSORBED | in-app |
| U174 | shared/asset-classes.ts:706 | `resolveAssetClass` | `if (!symbol) throw new Error('[B69][resolver] empty symbol; …')` | CONTRACT: required input absent | L3 | ABSORBED | in-app, script |
| U175 | shared/asset-classes.ts:730 | `resolveAssetClass` | `throw new Error('[perpfeed][resolver][UNCLASSIFIED] …')` on kraken-futures when both registries complete and symbol in neither | CONTRACT: unsupported value, fail-closed | L3 | ABSORBED | in-app, script |
| U176 | shared/asset-classes.ts:788 | `resolveAssetClass` | `throw new Error('[B69][resolver] kraken spot symbol=… did not match any registered pattern')` after all patterns miss | CONTRACT: unsupported value | L3 | ABSORBED | in-app, script |

## Path lists

**L1, the three `evaluateTECExit` call sites** (`evaluateTECExit` is async and every site awaits it):
- AEE:5156 in `checkExitConditions` (no try of its own) <- AEE:4445 (`await`) <- `checkOpenPositions`, per-position `try` AEE:3436, `catch` AEE:4722 logs, goes to the next position. Entry: interval AEE:2190-2203 and initial cycle AEE:2205.
- VTS:4125 -> `catch (tecExitErr)` VTS:4242 logs, `continue`.
- VTS:4936 -> `catch (tecErr)` VTS:4964 logs, `continue`.
- TE `evaluateTECExitDuringOutage` is a separate function and is not on these paths.

**L2, callers of `closePaperXstockTrade`:**
- AEE:6627 in `_closePositionBody` (the enclosing `try` at AEE:6442 has `finally` only) <- `closePosition` AEE:5809 (returned through `withPositionClose`) <- AEE:2419 `forceClosePosition` (`await`; catch AEE:2441 returns a result object); AEE:4583, :4706 (`await`; per-position catch AEE:4722); AEE:5714 `_bookOutageHits` (`await`; catch AEE:5752 logs, keeps the hit held or breaks).
- AES:565 in `closeStaleRecordAtReferenceBody` <- AES:425 (returned through `withPositionClose` / `withModeShared`) <- `closeStaleRecordAtReference` <- AES:672 (`await`; catch AES:676 logs, counts error; `reconcileIncompleteTrades` called at AES:1352); AES:1258 (`await`; catch AES:1266 logs, keeps orphan); AES:1298 (`await`; catch AES:1345 logs). The last three sit under `stopActiveEngine` (routes.ts:3711, :3810, :11197).

**L3, callers of `resolveAssetClass`:**
- shared/asset-classes.ts:850 `safeResolveAssetClass` (returned inside `try`) -> catch shared/asset-classes.ts:851 counts, warns, calls the hook inside its own try, returns null. Non-test callers found: services/pre-execution-validator.ts:160; VTS:338, :1660, :2467, :3195 (dynamic import), :5856, :6139, :6230; services/vts-service.ts:1102; services/vts-trade-persistence.ts:501; scripts/b5-amr-correctness-audit.ts:312; scripts/symbol-class-friction-sample-read.ts:51, :63.
- scripts/b79-0n-rtb-backfill-asset-class.ts:111 (bare sync call inside `try`; package.json:26) -> catch :116 logs, row counted unresolvable, loop continues.
- VTS:43 imports `resolveAssetClass`; no call of it found in that file (the other hits are comments).
- Absorber kinds: the shared catch runs in the server process (in-app) and in the two scripts that call `safeResolveAssetClass`; the backfill catch is a script catch.

## Reach statement for U162 (r4)
- Searched: `git grep -nwE "writeBackAvailabilitySnapshot|prewarmAvailabilitySnapshot|getAvailabilityData(Batch)?|runAvailabilityPrewarm"` over the whole tree (leaving out docs, server/tests, Claude Comms and Packages, 1-system-manual), plus `git grep -nw runAvailabilityPrewarm` over everything but docs: the only callers of `runAvailabilityPrewarm` are unit tests; the other hit is a scope document. File entry surfaces checked for the prewarm script: package.json, Dockerfile, .github, comms-infra, scripts, ecosystem config: package.json:25 only.
- Former names: `git log --follow --diff-filter=AR` on XOC shows only its add (756b64e49) and on the prewarm script only its add (d9031fe8d), no renames. `P19_B_RENAME_INVENTORY_MERGED.md` (42 lines) has no match for availability, writeBack, prewarm or xstock-ohlc-cache.
- Positive control: the same search finds the non-test reference scripts/b-new-34b-prewarm-snapshot.ts:444.

## Cannot see
- U155: whether `getResolvedTECConfig` is reached through a computed property name; no textual reference found.
- U161: the line 372 throw needs an interval other than 15, 60 or 240. Every non-test caller read passes 15 or 60 (or a variable narrowed to those); the verdict is about static reach only.
- U162: a call built from a string (computed member name) would not show in grep.
- U163, U164: that `isDbConnectionClassError` returns false for these two messages is inferred from `classifyDbError` (db-pool-alerts.ts:269-278: no code, no ssl/tls/certificate word, no matching message); it was not executed.
- U165 to U167: whether the `finally` blocks or log calls on the way up can themselves throw was not traced.
- U168 to U170: manual runs of the two scripts from outside the repository (operator shell, staging cron) cannot be seen.
- U175: reach to the futures branch depends on which `exchange` values the `safeResolveAssetClass` callers pass at run time.

## Diff against reader A

Reader A's file was opened only after the table above was written. Kind and verdict agree on all 19. Absorber kinds agree on all 19 (wording only on U159 to U164).

| id | AGREE / DIFFER | if DIFFER: what each says, and the deciding line |
|---|---|---|
| U155 | AGREE | |
| U156 | AGREE | |
| U157 | AGREE | |
| U159 | AGREE | |
| U160 | AGREE | |
| U161 | AGREE | |
| U162 | AGREE | Same verdict and latent absorbers. A cites session-lifecycle-controller.ts:149 (the call), B cites :148 (the import); both lines exist. |
| U163 | AGREE | |
| U164 | AGREE | |
| U165 | AGREE | |
| U166 | AGREE | |
| U167 | DIFFER (one cited hop) | B also lists server/routes.ts:3810 as a caller of `stopActiveEngine`; A lists :3711 and :11197 only. The code supports three: `const stopped = await stopActiveEngine(userId);` at routes.ts:3810. No effect on the verdict. |
| U168 | AGREE | B's path cell writes the script as `scripts/restore-trade-record.ts` with a note that it is at server/scripts/. By the file's convention read it as server/scripts/restore-trade-record.ts:38 and :51, as A has it. |
| U169 | AGREE | |
| U170 | AGREE | |
| U171 | AGREE | |
| U174 | DIFFER (cited paths, L3) | B's L3 lists VTS:3195, :6139 and :6230 as callers of `safeResolveAssetClass`; A does not. A is right: each of those lines is only a dynamic `await import` that binds the name, and no call follows (the next lines use `openVirtualTrades` / `vtsResolveClassOrLoggedDefault`, whose own call is VTS:338). Drop the three from L3. Verdict unchanged. |
| U175 | DIFFER (cited paths, and a Cannot-see point) | Same L3 correction as U174. A states no non-test call passes 'kraken-futures'; B left it as depending on run-time values. A is right: `git grep "safeResolveAssetClass("` filtered to lines without `'kraken')` leaves only comments and the definition (shared/asset-classes.ts:845), and the backfill passes 'kraken' at :111. The verdict still follows call paths. |
| U176 | DIFFER (cited paths) | Same L3 correction as U174. |
