# B-TEC-PRIME-BOOT-RACE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · owner: CC-B (NEW Claude) · issue `#1053` · plan row 172 (`SPRINT_TO_LIVE_PLAN.md`), KD-185 list item 2b
Scope: `B_TEC_PRIME_BOOT_RACE_SCOPE.md` r2, Langston PROCEED r2 (`1578328690948046860`). All `path:line` below are read at `origin/migration/aws-supabase` = `6b556cebd` (2026-12-04), not the working tree.

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| N-1 | Langston carry (2): the boot prime is unbounded, ~134 s per class, ~9 min | **Already bounded by the main pool's own timeouts: at most ~174 s per class and ~11.6 min for four classes, then `process.exit(1)`.** | 134 s counted the 30 s query timeout but not the 10 s connection wait (`server/db.ts:100`, `connectionTimeoutMillis: 10_000`; `:91`, `query_timeout` = 30 s). Each attempt issues at most ONE query (§A3). |
| N-2 | `trailing-exit-controller.ts:1426` docstring / `PRIME_RETRY_DELAYS_MS` comment: "total 14s budget per class" | The 14 s is the sum of the three waits only; the per-class wall time is waits + up to four attempts. | The comment counts sleep, not work. Step 3 corrects the comment (P-4). |
| N-3 | Scope §6: the new position is "near `server/index.ts:509`" | **Right after the B72 warmup, between `:294` and `:296`** — before BOTH starters of exit passes. | `bootOrchestrator.initialize()` at `:356` can start the VTS, which evaluates TEC (§A2, census rows S-4/S-5). `:509` sits after it. |

---

## A. AUDIT

### A0. Sources read (all six)

1. **Code** at the ref: `server/index.ts`, `server/services/trailing-exit-controller.ts`, `trade-safety.ts`, `active-engine-service.ts`, `active-portfolio-manager.ts`, `active-execution-engine.ts`, `tec-evaluator.ts`, `vts-runner.ts`, `boot_orchestrator.ts`, `module-constants-service.ts`, `startup/invariants.ts`, `db.ts`, `db-pool-alerts.ts`, `shared/asset-classes.ts`.
2. **Runtime logs**: today's staging `error.log` / `out.log` — the scope §1 measurement (24 throw/error pairs at 4 boots; prime 28 ms; window ≈ 2-3 s). Not re-measured here; nothing in this audit depends on a new reading.
3. **System Impact Map**: `:152`, `:1624`, `:1636`, `:1641`, `:2018-2019`, `:2811`.
4. **System Manual**: `:4391`, `:5288`, `:8116`, `:12772`.
5. **Batch reports + ledger**: `RUNNING_ISSUES.md` `#1053`, `#1066`, `#512`, `#520`; `BATCH_CATALOG.md:446` and the `B_STAGING_LIVENESS_WATCH` completion report; `PHASE_19_PLAN.md` row `3n.c`; `pm/DECISIONS.md` KD-82, KD-185.
6. **Provenance**: `26964fb16` (resume, 2025-12-22) and `01fa39912` (B79.TEC, 2026-05-08), quoted verbatim in scope §2; `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487, :531`. `bridge/canonical/`: not consulted again — both components post-date nothing it covers; the resume is Replit-era and its intent is quoted from its own commit.

### A1. Entry-point enumeration FIRST (repo-wide, tests excluded) — who can reach the TEC cache or the trailing map

**The TEC cache is reached only through `evaluateTECExit` (3 call sites) and `resolveTECConfig`'s own internal callers.**

| # | caller | reached from | when it can first run | placed relative to the moved block |
|---|---|---|---|---|
| E-1 | `active-execution-engine.ts:4312` `evaluateTECExit` inside `checkExitConditions` (`:4209`) | `checkOpenPositions` `:3696` ← `monitoringCycle` (`:1889`/`:1913`) ← `ActiveExecutionEngine.start` (`:1565` retry form, `:1569` immediate) | **THE BUG** — engine start via `resumeActiveEngines` (`index.ts:532` → `active-engine-service.ts:1630`, `manager.start` `:1698`, source `'internal'`) | after (moved block precedes `:356` and `:532`) |
| E-2 | `vts-runner.ts:4020` `evaluateTECExit` | the VTS simulation cycle | `bootOrchestrator.initialize()` `index.ts:356` → `initializeVTSWithAutoStart` (`server/core/boot_orchestrator.ts:90-135`) → `startAutonomousSimulation` (`vts-runner.ts:6339`), which awaits `runPhase10SimulationCycle` immediately (`:6365`). **Gated (Langston carry 3):** `isPassiveLearning` is derived at `boot_orchestrator.ts:102-104` and `:110` starts the VTS only in passive mode; staging runs active mode and logs `Trading active, VTS auto-start skipped`. The catch-fallback at `:126` starts it unconditionally when `getConfig` throws — finding F-3 | after |
| E-3 | `vts-runner.ts:4830` `evaluateTECExit` | same cycle | same | after |
| E-4 | `active-engine-service.ts:854`, `:945` `manager.start` (source `'api'`) | HTTP routes | only after `server.listen` (`index.ts:1004`) | after |
| E-5 | `resolveTECConfig` internals: `:505` `isMoonbagQualifier`, `:538` `canEnterMoonbag`, `:550` `getResolvedTECConfig`, `:1118` `updatePosition` (+`initializeTrailingState` `:1077`) | position management inside E-1..E-3, and routes `routes.ts:6506`, `:8394` | no earlier than E-1..E-4 | after |
| E-6 | `microExecutionService.start()` (`active-portfolio-manager.ts:219`), `SignalOrchestrator.start()` (`:236`) | inside `ActivePortfolioManager.start`, i.e. under E-1 | under E-1 | after. **No path from either to `evaluateTECExit`/`resolveTECConfig` was found in the import census** — stated as "no path found", not "proven absent". Both start after the moved block regardless. |

**Lookalike, named so nobody counts it:** `strategy-engine.ts:1129` `checkExitConditions` (called by `trading-engine.ts:696`) is a different function with no TEC call.

**How the two boot-time starters were established (callers, not a forward trace):** `evaluateTECExit` (defined `tec-evaluator.ts:277`) is called only at E-1..E-3. E-2/E-3 sit in `resolveOpenVirtualTrades` (`vts-runner.ts:3632`) and `resolveOpenShadowTrades` (`:4707`), called only from `runPhase10SimulationCycle` (`:5491`, `:5501`), which is called only from `startAutonomousSimulation` (`:6365` first cycle, `:6390` interval). `startAutonomousSimulation` callers: `server/core/boot_orchestrator.ts:110` (passive mode only), `:126` (catch-fallback, unconditional) (boot), `routes/vts.ts:543` (HTTP), and `startM5CValidationSession` (`vts-runner.ts:6557`) ← `routes/vts.ts:658` and `m5d-validation-service.ts:139` ← `startM5DValidationRun` ← `routes/vts.ts:826` (HTTP). E-1's `ActiveExecutionEngine.start` (`:1393`) is called only from `active-portfolio-manager.ts:216` (the manager start, E-4 and the resume); `command-router.ts:213` `engine.start()` is reached only through `routes.ts:117` (HTTP). `updatePosition` is reached only through `tec-evaluator.ts:76` (inside `evaluateTECExit`).
**So the boot-time starters of exit evaluation are `bootOrchestrator.initialize()` (`:356`, VTS) and `resumeActiveEngines()` (`:532`, paper engine); every other caller found is an HTTP route, after `server.listen`.**
**The placement does not depend on that census being complete for the code that runs between `:296` and `:897`** (central clock `:411`, RTB refresh `:427`, the mini-book monitor `:393`, `bootstrapTradingServices` `:640`, the node-cron registrations `:686-699`, and the rest — not traced to TEC): after P-1 all of it starts after the prime by construction. What the census does bear on is the P-3 runtime fence's placement (before the two named starters only). **Before `:294` the boot runs only the banner and the B72 warmup (`:271-294`, read); module-load side effects of `index.ts`'s imports were not enumerated — NOT RE-READ.**
Two concurrent entry points ⇒ mutual exclusion is not needed here: both are read-only consumers of an immutable-after-prime cache; the trailing map has its own writers (A2).

### A2. Component census at each hop

**TEC config cache (`tecConfigCache`, `trailing-exit-controller.ts`)**
- writes: `primeTECConfig` (`:1468`) → `primeOneAssetClass` (`:1426-1450`) → `refreshTECConfigForClass` (`:419`); background refresh `scheduleBackgroundRefresh` (`:285-330`, only for already-primed classes — `:293` returns for an unprimed class, the "no self-heal" invariant).
- reads: `resolveTECConfig` and E-5.
- deletes: none outside tests.
- schedulers: boot prime (one); background refresh (lazy, read-triggered, coalesced `:295`).

**Trailing-state map (`trailingStates`)**
- writers: `importStates` (`:1647`, `trailingStates.clear()` then rebuild — full replace) via `loadTrailingStates` (`trade-safety.ts:1040-1053`); `initializeTrailingState`/`updatePosition` (E-5).
- readers via `getTrailingState`: `active-execution-engine.ts:4284`, `:5431`; `vts-runner.ts:68`, `:3614`, `:3942`, `:4454`, `:4771`.
- deleters via `clearTrailingState`: `active-execution-engine.ts:5768`; `vts-runner.ts:3579`, `:4687`.
- persistence writers: `schedulePersistence` (`:644-658`, 5 s debounce → `persistTrailingStates` `trade-safety.ts:1027` → `exportAllStates`); shutdown flush `index.ts:1673-1674` inside `shutdownHandler`, registered on SIGTERM/SIGINT at `:1708-1709` (end of the boot sequence).

**The save/read race (Langston carry 1, second consequence of today's order):** today an engine pass that creates or updates trailing state before `:907` runs (E-1 throws before reaching `updatePosition` while the cache is empty, so this needs the cache primed but the load not yet run — today that gap is `:898` → `:907`, about 2 ms with no await between them) would be wiped by `importStates`' full replace, and a 5 s debounce write in that gap would overwrite the saved file with the partial map. **After the move nothing that can write the map runs before the load,** so both are closed by construction. **Positive control for the "nothing earlier" claim:** the B72 warmup (`index.ts:280-294`) reads `module_constants` before the move point today, so database access at that position is already exercised on every boot.

### A3. The prime's own bound (Langston carry 2)

- `primeTECConfig` runs the four `ACTIVE_ASSET_CLASSES` (defined `trailing-exit-controller.ts:1357` from `getActiveAssetClasses()`; the four active classes are in the static `ASSET_CLASS_REGISTRY`, `shared/asset-classes.ts:66-147`, derived at `:152-156`) **sequentially**, accumulating failures, then throws one aggregate; `tecBootstrap.ready` is set only on full success (`getTECBootstrapStatus()` `:1385`).
- Each attempt calls `hasExplicitAssetClassRow` + `getModuleConstants('trailing_exit')`, both through `loadModule` (`module-constants-service.ts:116-134`, a 60 s per-module cache; `cache.set` runs only after the awaited query returns, so a failed query caches nothing): **one DB query on a cache miss, none on a hit** (B72 has usually warmed it).
- Each query is bounded by the main pool: connection wait ≤ 10 s (`db.ts:100`) + query ≤ 30 s (`db.ts:91`; the `:72-80` invariant explains why `query_timeout` errors the caller). Timeout errors match `TRANSIENT_ERROR_PATTERNS` (`:1412-1419`, `/timeout/i`), so they retry `[2s, 4s, 8s]` (`:1411`). **Transient errors only:** a non-matching error rethrows at once (`primeOneAssetClass`, `:1422-1432` and its catch), so the bound below is the transient-error worst case.
- **Worst case: 4 × 40 s + 14 s = 174 s per class; a failed load is not cached, so every class pays it: ≈ 11.6 min, then `process.exit(1)`.**
- **Recommendation: do NOT add the B-NEW-40 45 s race.** It would never fire first — the pool's 40 s per-attempt bound is tighter — so it adds code that cannot change behaviour. Justify instead, and correct the misleading comment (P-4). A per-attempt race earns its place only if the pool timeouts are ever removed; that is recorded as the dependency in the comment.
- **What a slow prime now costs:** after the move it delays the engines and the VTS (they start after it) and `server.listen`; no exit pass runs on an unprimed cache. The out-of-process liveness watchdog (A4) sees HTTP down and pages.

### A4. Consequences of `process.exit(1)` at the new position (Langston carry, scope §6)

1. **Before `assertSingleTenantDB` (`:863-864`).** That check is a read-only schema check (`startup/invariants.ts:5-40`, refuses if `user_id` columns remain on five operational tables). The prime is read-only too (`refreshTECConfigForClass` only reads). Consequence: on a box that fails both, the prime's exit message is seen first; diagnosis order only. *Observation: today the engines already resume (`:532`) before this check runs — see finding F-2.*
2. **Before the pool alerts arm (`:670-672`).** The in-process pool alerts cannot report a boot that never gets that far — their own header says so (`db-pool-alerts.ts:22-24`: a failed boot is "the liveness watch's"). **Paging split, stated:**
   - **transient failure** (next boot succeeds) → that boot passes `:672` and raises the `app-unplanned-restart:` incident (`RESTART_PREFIX`, `db-pool-alerts.ts:161`);
   - **persistent failure** (crash loop) → the out-of-process watchdog `server/scripts/staging-liveness-watchdog.mjs` (B-STAGING-LIVENESS-WATCH, `#512`/`#520`, `BATCH_CATALOG.md:446`): 5-minute systemd timer, HTTP + PM2 + engine checks, 2-tick debounce ⇒ a page after about 10 minutes.
   - **This is not new:** the B72 warmup's `throw b72Err` (`:293`) and today's prime exit (`:898-903`) both already fail before `:672`.
3. **`importStates` full replace holds across the move:** it clears and rebuilds (`:1647-1655`); at the new position nothing has seeded the map, so nothing is lost.
4. **No empty-map overwrite on an early exit:** `persistTrailingStates` on shutdown runs only from the SIGTERM/SIGINT handler registered at `:1708-1709`; `process.exit(1)` fires neither, and the 5 s debounce has nothing scheduled before any writer runs.
5. **The staleness ceiling (Langston carry 1).** Moving the prime earlier lengthens the time between prime-complete and the first exit pass. `CONFIG_MAX_STALENESS_MS` is 5 × the 60 s TTL (`trailing-exit-controller.ts:198`); a consult past it fails closed with `[TEC_STALE_FAIL_CLOSED]` (`:354-362`). The self-heal refresh is scheduled first (`:344`, before either throw), so the worst cost is one failed consult per class, and a background refresh after the 60 s TTL is normal, not drift. The new gap is the boot work between the B72 warmup and the two starters; it is expected to be seconds, far under 300 s, but that is measured at Step 7 (P-7), not asserted here.

### A5. Comments that become false (scope §6)

- `index.ts:511-514` (ring restore): says the trailing load "runs AFTER the engines … homed on plan row 3n.c as a hypothesis" → becomes false; re-point to the new order.
- `index.ts:885-895` (B79.TEC block comment): moves with the block; its "before `server.listen`" rationale is kept and extended to "before the first exit pass (VTS and paper engine)".
- `index.ts:917-919` (VTS rehydrate): "Must run AFTER loadTrailingStates … BEFORE scanner.start" stays TRUE in order; re-point its reference to the new location of the load.
- `index.ts:940-952` (xStock telemetry pre-warm) and `asset-class-instances.ts:78`: read, stay true.

### A6. Governance targets (Step 10)

System Impact Map `:1624` (live subsystem bullet — add the resume and the VTS start to the boot order), `:1636` (cache-miss signature — add "or a starter ran before the prime"), `:2811` (boot sequence), `:1641`; `MULTI_ASSET_VTS_EXPANSION_PLAN.md:486-487` (five-step canonical order gains the two starters); System Manual `:5288`, `:12772` judged at Step 10.

### A7. Findings outside the batch

- **F-1 — passive-mode VTS cycle 1 runs before `rehydrateOpenVtsTrades` (`:923`)**, contradicting the `:917-919` comment. Staging runs active mode, so it is not exercised there; whether cycle 1 reaches TEC with an empty map is not established. **UNAUDITED.** `DISPOSITION: review scheduled at this batch's Step 10 — decide whether it is a defect (then a proposal for Kyle's list) or withdrawn with its citation.`
- **F-2 — the engines resume (`:532`) before `assertSingleTenantDB` (`:863`)**, so a schema-invariant failure exits after trading has started. Not investigated beyond the line order; the check is a Phase-2C-era guard and may be legacy. **UNAUDITED.** `DISPOSITION: review scheduled at this batch's Step 10, same treatment as F-1.`
- **F-3 — the boot VTS catch-fallback starts the VTS regardless of mode (Langston carry 3).** `server/core/boot_orchestrator.ts:119-126`: when `systemConfigService.getConfig()` throws, the catch retries `startAutonomousSimulation()` "assuming passive mode", even if paper trading is active. Read only; its intent (Batch 52 Fix 16C, per the comment at `:120-121`) not yet traced. **UNAUDITED.** `DISPOSITION: review scheduled at this batch's Step 10, same treatment as F-1.`

---

## B. IMPLEMENTATION PLAN

| # | change | falls out of |
|---|---|---|
| **P-1** | Move the whole B79.TEC block (`index.ts:885-913`: comment, `primeTECConfig` try with `exit(1)`, `loadTrailingStates` try with `exit(1)`) to directly after the B72 warmup (after `:294`, before `:296`). Order inside unchanged: prime, then load. `loadTrailingStates`' swallow-on-error is unchanged (scope §1 item 6, OBJ-3b). | A1 (two starters, both after `:294`), A2, A3 dependencies (DB + static registry only), N-3 |
| **P-2** | **OBJ-5 static fence:** a vitest test that reads `server/index.ts` source and asserts the offsets of `await primeTECConfig()` and `loadTrailingStates()` are both lower than `bootOrchestrator.initialize()` and `resumeActiveEngines()`. Precedent: 13 existing tests read `index.ts` source (e.g. `b-db-app-tls-boot-check.test.ts`, `b8c-switch-on-wiring.test.ts`). **Mutation-proved:** fails against `6b556cebd`'s order, passes after P-1. | A1, OBJ-5 |
| **P-3** | **OBJ-5 runtime fence, outside the swallowing catch — BOTH sites (Langston ruled, `1578343880309481505`):** immediately before `bootOrchestrator.initialize()` (`:356`) and immediately before the resume `try` (`:526`), call the new exported `assertTECPrimedBeforeStarter(<starter>)`, which logs `[TEC_BOOT_ORDER_FATAL]` and calls `process.exit(1)` unless `tecBootstrap.ready`. The alert path for a refusal is the crash loop → liveness watchdog page (A4.2); it is not inside `:533-535`. **Both fences are mutation-proved** (static test fails with either fence missing or the prime moved past the VTS start; runtime test fails if the helper never exits or always exits). **Reach, stated:** it covers the two traced starters only; their silence on a clean boot is not evidence of order. `[TEC_CACHE_MISS_FATAL]` stays the universal instrument and is not made fatal. | A1, A4.2, scope OBJ-5 trap |
| **P-4** | Correct the `PRIME_RETRY_DELAYS_MS` / `primeOneAssetClass` comment: per class = waits (14 s) + up to four attempts each bounded by the pool (≤ 40 s); name the pool timeouts as the bound it depends on. **No timeout race added.** | A3, N-1, N-2 |
| **P-5** | Re-point the three comments in A5. | A5 |
| **P-6** | **DONE** at Step 2 (`DEPLOY_WINDOWS.jsonl:105`, KD-56): deploy boot + 3 further boots or 72 h, restarts welcome, only a rollback past the deploy voids it. | scope §4 |
| **P-7** | Step 7 verification adds: (a) the two ordering lines also precede `[BOOT][VTS] State check` and `[BOOT_ORCHESTRATOR][INIT_OK]` — staging is in active mode, so expect `Trading active, VTS auto-start skipped`, **not** a VTS start; (b) on all four boots, the interval from `[TEC_PRIME] bootstrap complete` to the first `evaluateTECExit` pass (`evaluateTECExit` logs nothing itself, so the marker is the first paper-engine monitoring-cycle line after the resume; named at Step 7), against the 300 s ceiling (A4.5); a background refresh after the 60 s TTL is not drift. | A1 (E-2/E-3), A4.5 |
| **P-8** | Step 10: A6 targets; F-1, F-2 and F-3 reviews; CC-C writes the `3n.c` items at my close ref (ANALYST `1578327939819380767`: (a) the boot item closes at the OBJ-1 staging-verified ref; (b) the swallow moves to `3n.c`). | A6, A7, OBJ-3 |

**Unchanged by this batch:** the trailing state's storage (`/tmp`, CC-C `3n.c`), the swallow policy, the background refresh, any route.

**Test impact:** P-2 adds one test file; P-1 changes no exported surface, so DB-mocking TEC fixtures are unaffected (no new `requireKey`). P-3 adds one exported function, `assertTECPrimedBeforeStarter` (no new `requireKey`, so the DB-mocking TEC fixtures are unaffected).

---

## C. Plain-language summary

Today, when staging restarts, the paper engine starts checking exits about two seconds before the exit settings are loaded, so for those first passes each open position gets no exit decision at all. The audit found one more early starter than the scope named — the VTS start in the boot orchestrator — so the fix moves the settings load to just after the first database warm-up, ahead of both. It adds a test that fails if anyone reorders it again, and a boot check that stops the app loudly instead of trading blind. The settings load is already time-limited by the database's own timeouts, so no extra timer is needed.

REVIEWER: claim-only · "the moved block runs before every boot-time path that reaches evaluateTECExit/resolveTECConfig or writes the trailing map; only two boot-time starters exist; name the settling objects and the other consistent states" · hits: (1) did not find the `vts-runner` call sites; (2) untraced starters between `:293` and `:897` (central clock, RTB refresh, cron, `bootstrapTradingServices`, …); (3) module-load side effects unenumerated; (4) `loadTrailingStates`' exit guard can fire only on an import throw · re-derived y: (1) found at `:4020`/`:4830` via `resolveOpenVirtualTrades`/`resolveOpenShadowTrades`; (2) caller census of `startAutonomousSimulation` and `ActiveExecutionEngine.start` added to A1, and stated the placement does not depend on it; (3) labelled NOT RE-READ; (4) consistent with A4.4, no change.
