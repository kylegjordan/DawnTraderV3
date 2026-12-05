# B-DB-UNREACHABLE-POSTURE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · batch #1260 · list item 2d · owner CC-B (NEW Claude) · Step 2 of 11
Scope: `B_DB_UNREACHABLE_POSTURE_SCOPE.md` r3 (Langston PROCEED `1578766030069833859` at `de2eb633f`; fixes `755f58116`). Options paper: `B_DB_UNREACHABLE_POSTURE_OPTIONS_PAPER.md` r13.
**Citation ref:** every `path:line` below is at `c52a79882` (`c52a798829b84142e39755fbbadcb0aaeaf6e192`). The nine `server/` files this document cites (aee, tec, tev, idx, `storage.ts`, `active-engine-service.ts`, `routes.ts`, `module-constants-service.ts`, `rtb-metrics-service.ts`) are byte-identical at `c52a79882` and `850630209` by blob comparison; that is nine files, not all of `server/`. Short names: **aee** = `server/services/active-execution-engine.ts`, **tec** = `server/services/trailing-exit-controller.ts`, **tev** = `server/services/tec-evaluator.ts`, **idx** = `server/index.ts`.

---

## 0. PREVIOUSLY STATED / NOW / REASON

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| P1 | Skill arguments: "four DEPLOY_WINDOWS open rows (objectives 1, 2, 3, 5)" | **ONE** open row, longest window, the four windows itemised in `detail` | `scripts/obs-windows.py:120-121` refuses a second open row for one batch; scope §6 r3 (Langston `1578767880445755554`) |
| P2 | Options paper K1 row (:156): "every read on the path goes through one lookup with one refusal point" | **Eight** refusal points, T1–T8 (§4.1) | Read of tec at the ref |
| P3 | Fill-safety settings are read at the open | **Not read at the open**; only `active-dispatch.ts:201` and `equity-spot-archiver.ts:612` | Census §7 |
| P4 | M-2 (an unguarded rejection somewhere) — cause to be stated | **NOT FOUND**: zero `unhandledRejection` / `uncaughtException` handlers repo-wide, and no single culprit identified | §8 |
| P5 | Trailing state governs the exit | Only when `atr > 0` (`useTrailing: true` aee:4357; arm (b)); otherwise arm (a) | §4.2 |
| P6 | Filter Diagnostics shows open-time refusals | **No open-refusal field exists** in either Filter Diagnostics handler (`server/routes/vts.ts:1480-1577`, `server/routes.ts:7341`); the open refusal lives in `recordOpenFailed` (`rtb-metrics-service.ts:236-253`), whose `openFailedByStage` count reaches two routes through `getSummary()` (`rtb-metrics-service.ts:559`): one spreads the summary verbatim (`...summaryRest`, `routes.ts:8833-8838`; its comment block is :8825-8829), the other maps it at :12264 | §7 |
| P7 | "Book at the price seen at detection" (Kyle) | That phrase is a **paraphrase**. Kyle 2026-09-20 verbatim: *"For the stop, if the price falls below the stop before we can stop it, we use the closest price to the stop that we can."* | §5.1 |
| P8 | The xStock raw-frame quote path books xStock exits | `server/services/execution/paper-xstock-exit-quote.ts` is imported (aee:415-420) but **inert**: the only construction, `new ActiveExecutionEngine(mode)` (`active-portfolio-manager.ts:95`), never passes `xstockExitReplayPolicy` (constructor aee:1270), so the gates at aee:4633 and :5015 never open | §5 |
| P9 | A short outage leaves taker closes unaffected | An outage over ~60–65 s refuses taker closes with `no_depth_config` (`order-placer.ts:124-128`) — **INFERENCE** from cache TTLs, not observed | §5.2 |
| P10 | One opening path | One open-positions insert site (`storage.ts:4403` from aee:7727) reached by **four triggers plus E-FILL**; the open record is written separately (`createClosedTrade` aee:7598, and the restore insert `storage.ts:4175` via `trade-record-restore.ts:101`) | §2 |
| P11 | SIM cite `:891` | `:1022` (line drift) | re-read |
| P12 | Scope cites aee `:1336` and `:6052-6080` | `:1337-1346`; at the pass, :6059 is the declaration, the reads are :6065-6066 inside the try, and the failure branch starts at :6070 | re-read |
| P13 | Reading 1 = stop in force at DB loss | Holds, **with the #732 caveat** that a plain target hit can be labelled `trailing_stop_hit` with trailing off (§4.4) | §4.4 |
| P14 | aee:2644-2648 comment ("no DB on the exit path") | True **only of the sigma refresh** | §3 |
| P15 | "718 ECONNREFUSED" (Step 1 figure) | **11,710** in the 11-16 error log. Different objects: 718 was one filtered log, 11,710 the whole error log for the window | §10 |
| P16 | Outage legs "PROVEN IN TEST, NOT OBSERVED ON STAGING" | Partly **observed** in the 11-16 error log (TEC fail-closed, zero paper closes); the new behaviour remains test-only | §10 |
| P17 | Eleven distinct exit entry points (r1 of this document) | **Nine distinct triggers converging on four close routines** — `closePosition` (aee:4828; paths 1 and 3, and 6/7/9 through 3), `_dropUnfilledMaker` (path 2), the hard-reset bulk close (path 8), `closeStaleRecordAtReference` (path 11) — plus the legacy writer (path 10). Numbering kept so the citations hold: paths 4 and 5 are the two stop-flow callers of path 11, not separate entry points | Fresh-reader r2: paths 4 and 5 cited `active-execution-engine.ts` lines that are opening-side code; the real lines are in `active-engine-service.ts` (§2) |
| P18 | Path 10 (`trading-engine.ts:677`) dead, no live caller | **Live-reachable** (route, command router, client card), but it writes the legacy `trades` table, which holds **0 rows** (2026-12-05) | §2; already on the ledger as #953 / #578 |
| P19 | Path 11 "closes only a record whose position is already gone" (r2) | For xStock with an open record it **closes the record and deletes the live position in one transaction** (`active-engine-service.ts:1245` → `closePaperXstockTrade` ~:557 → `storage.ts:3591` lock, :3592 guard, :3598 delete). "Record only" holds for the reconciler caller (:659) and the crypto branch (:1283; position deleted after, :1309) | Fresh-reader r3; §2 |
| P20 | Exits enumerated as closes only | Three routes **remove open positions without booking a close**, through mode-blind bulk deletes (§2), and `deleteAllActiveTradeLogs` (`storage.ts:4472-4474`, called `routes.ts:11470`) has the same mode-blind shape. **Already homed:** #1174 B-RESET-POSITIONS-MODE-FENCE, `SPRINT_TO_LIVE_PLAN` row 183b3, CC-C — a cross-reference, not a new finding | Fresh-reader r3; §2 |
| P21 | Control for the outage-hour zero: "53 in the hour before" | 1 in the hour before; 2 / 9 (24 h) / 44 (11-16, max 10 in one hour) by `dt-sql` on paper `closed_trades` | Langston Step 2 flagged the 53; re-derived by `dt-sql` at Step 2 (his read gave 0 for the two hours before, this read gives 2 — the measured figure is recorded); §10 |
| P22 | 2(b): PASS = no new reason | Admissible = the `TradeCloseReason` union; stop share over exit-monitor reasons only; operator reasons and never_filled reported, never FAIL | Langston Step 2 C1 |

---

## 1. THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what |
|---|---|---|---|
| 1 | Code at `c52a79882` | **Read** | aee, tec, tev, idx, storage, active-engine-service, trading-engine (legacy), order-placer, depth-source, depth-walk, `server/core/trading/crypto-touch.ts`, `server/core/trading/exit-price-age.ts`, equity-spot-archiver, module-constants-service, rtb-metrics-service, health-monitor, db-reachability-probe, trade-safety, ecosystem.config.cjs |
| 2 | Logs + database | **Read** | PM2 `error__2026-11-17` (11-16 outage); `dt-sql` reads of `closed_trades`, `crypto_spot_ohlc_1m`, xStock bars |
| 3 | `SYSTEM_IMPACT_MAP.md` | **Read** | §6.5 TEC, B79.TEC, §6.1, Cross-Cutting registry (table ~:155, S1–S32), :1978-1999 |
| 4 | `SYSTEM_MANUAL.md` | **Step-1 read only** (§3.4/§3.5, B72, §17.5). Not re-read at Step 2; stated honestly. Silent on DB-outage behaviour — **a governance gap**, folded at Step 10 |
| 5 | Ledger | **Read** | RUNNING_ISSUES #732, #979, #1032, #1053, #1217; `BATCH_CATALOG.md:1740`; FEED_MISMATCH progress report; DB_POOL_GUARD pre-audit :124 |
| 6 | `bridge/canonical/` | **Consulted, no coverage of outage behaviour.** 14 files, 0 hits for outage / unreachable / ECONNREFUSED / "database down". Positive control: 28 database/postgres/supabase line hits and 7 files on stop-loss/monitoring — the search could see the subject area |

Provenance (scope §4, re-confirmed): B79.TEC `01fa39912`; SWR `d64cca40d`; B72 `c1afdfac`; T3 `2f7d66fed`; loop `e3a4cd8bc`; halt `bf9a67a2b`; error handler `3bd227d1c`. Everything is disposition (2) *relevant, needs updating* except the crypto close writer, which is (1)-with-a-gap (§5.3).

---

## 2. ENTRY POINTS FIRST, THEN MUTUAL EXCLUSION

**Exit entry points (nine distinct triggers over four close routines plus the legacy writer, repo-wide, tests excluded; numbered 1-11 so earlier citations hold — 4 and 5 are path 11's callers; P17):**
1. Monitoring cycle — `setInterval` aee:1564-1567 (first pass :1571) → `monitoringCycle` (try :1909 / catch :1919 / finally :1934) → `checkOpenPositions` :2594.
2. `_dropUnfilledMaker` aee:2486 (pending entry that never filled; callers aee:2026, :2234, and :2584 in the engine stop). Paper writes go through `transitionPaperXstockPendingMaker` (`storage.ts:3381`) and `transitionPaperCryptoPendingMaker` (`storage.ts:3513`), cancel arm `closeReason: 'never_filled'`. **Both lock, one transaction each, filtered `closed_at IS NULL`:** xStock takes `FOR UPDATE` on the open record only (:3394-3395), then updates or deletes the position in the same transaction (~:3400-3405); crypto takes the advisory record lock `lockOpenTradeRecord` (:3526), then `FOR UPDATE` on the position (:3531) and the record (:3538). Live mode writes through `updateClosedTrade` at aee:2543.
3. Stop flatten — `forceClosePosition` :1747.
4. *Not a separate entry point* — the stop flow's orphan cleanup in `server/services/active-engine-service.ts` (loop ~:1222-1310): it branches by class. **xStock:** an already-closed record → `removeClosedPaperXstockPosition` (`storage.ts:3633`, delete :3639); an open record → path 11 (:1245), which closes the record and deletes the position in one transaction (P19). **Crypto:** path 11 closes the record (:1283), then the position row is deleted separately (`deleteActiveOpenPosition` :1309). *(r1 cited aee:1309, which is `checkRtbPromotion`, opening-side.)*
5. *Not a separate entry point* — `reconcileIncompleteTrades('paper', …)` called at `active-engine-service.ts:1336` (defined :588), writing through path 11 (:659). *(r1 cited aee:1336, which is in `startContinuousPromotionLoop`, opening-side.)*
6. Manual close — `routes.ts:12570-12580`.
7. Close-all — `routes.ts:13128`.
8. Hard reset — `hardResetActiveEngineTables` (`storage.ts:5215`; callers `routes.ts:11102`, `active-session-reset.ts:283`) → `resetActiveEngineTables` :902 → `closeOpenTradesForHardReset` :894-899: one bulk update stamping `closedAt` = now and `closeReason` = `'hard_reset'` on every open record of the mode, then the mode's positions are deleted. Paper needs a reset permit and `isQuiescent` (:907), which bounds openings, not exits; the only lock is `pg_advisory_xact_lock` on `engine-reset:<mode>` (:911, `` await executor.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`engine-reset:${mode}`}))`) ``; :910 is its comment), which excludes restores only.
9. Kill switch → path 3.
10. Legacy manual close — `TradingEngine.closeTrade` (`server/services/trading-engine.ts:599`), reached from `POST /api/trades/:id/close` (`routes.ts:4784`), the command router (`server/services/command-router.ts:240`) and the client Active Trades card (`client/src/hooks/use-trading.tsx:254`, used at `active-trades.tsx:27,:48`). It reads and writes the **legacy `trades` table** (`storage.getTrades` :1736, `storage.closeTrade` :1842), not `closed_trades` or the open-positions table. **Measured 2026-12-05 via `dt-sql`: `trades` = 0 rows** (control: `closed_trades` = 2,382 in the same session; row-level security off on both). It cannot reach a paper position, so it is **outside PL-7**; its live-mode hazard is already homed (#578 annotation 2026-09-29, #953 → `B-INTENT-ENTRY-PARITY`, plan row 60, CC-C) and `#573` (mine) owns the card's table. *(r1 wrongly said dead; :677 is `monitorActiveTrades`, which calls `closeTrade` at :703 but has no reference in `server/` outside its own definition — not an automatic caller.)*
11. Engine-stop record reconciler — `closeStaleRecordAtReference` (`server/services/active-engine-service.ts:421`, write :560 `engine_stop_cleanup`), called from `reconcileIncompleteTrades` :659 (path 5) and the stop flow's orphan step :1245/:1283 (path 4). For xStock with an open record it also deletes the live position in the same transaction (P19); it closes a record alone only for the reconciler caller (:659) and the crypto branch.

**Exits without a close (P20):** `POST /active-engine/clear-data` (`routes.ts:11450`, deletes :11456/:11460), `DELETE /active-engine/clear-trades` (:11726-11727) and the C14 validation start (`c14-validation-service.ts:73` → `sanitizeEnvironment` :153, deletes :162-163; its only non-server caller is `scripts/run-c14-validation.ts`, the client does not call it) remove rows through `deleteAllActiveOpenPositions` (`storage.ts:4468`) and `deleteAllClosedTrades` (:4476), which ignore mode; `deleteAllActiveTradeLogs` (:4472-4474, called `routes.ts:11470`) is the same shape and is included in the #1174 cross-reference. They book nothing, so they are not close routines and are outside PL-7, but they can remove a position the outage copy still holds — so PL-2's recovery booking re-reads the position and record before booking (PL-4's re-verify) and refuses if either is gone. **Already homed:** #1174 B-RESET-POSITIONS-MODE-FENCE (`SPRINT_TO_LIVE_PLAN` row 183b3, CC-C, after 183b2; scope clarified at #961 Step 2 `0ade6d315`) — a cross-reference, not a new finding. `deleteClosedTrade` (:4489) is the #508 compensation for an unclosed row, not an exit.

**Opening entry points:** one insert (`storage.ts:4403` from aee:7727); four triggers — TCL listener :1289, TRADE_CLOSED :1309, `setInterval` :1330, re-run :6461; plus E-FILL `_processPendingMaker` :2004 (sole caller :3463).

**Mutual exclusion:** there is **no mutex** between the cycle and paths 3, 6, 7, 8, 11 (path 2 is serialised against itself by its row locks, but the cycle's crypto close does not take them). `closePosition` re-reads the position first and returns if it is gone (aee:4900-4904), but that is check-then-act, not a lock: two closes that both read before either deletes (crypto deletes at :5790, after the trade write at :5627) both pass. Whether path 11 can overlap an in-flight cycle is **UNAUDITED** — PL-7 settles it before the latch is written. `isCycleRunning` guards only cycle-vs-cycle. Paths 3/6/7/8 can overlap a cycle on the same position; path 8's bulk update runs under a reset-only advisory lock (:911), so it does not exclude the cycle either. Today the xStock close is protected by `FOR UPDATE` inside one transaction (`closePaperXstockTrade`, lock `storage.ts:3591`, guard :3592); the crypto close (`updateClosedTrade`, `storage.ts:3373`) has **no `closed_at` guard**, so two concurrent crypto closes can both book. The outage makes this worse: a recovery booking (X1) is a new, tenth distinct entry point and must not race the cycle or a manual close.

---

## 3. PER-CLASS EXIT PATH — EVERY DATABASE READ BEFORE THE DECISION

Awaited database touches before an exit decision (both classes):

| line | what | scope | effect if the DB is down |
|---|---|---|---|
| aee:1911 | cycle prologue read | CYCLE | cycle throws to catch :1919 |
| aee:2599 | open-position list (re-read every cycle) | CYCLE | **no positions → nothing watched** |
| aee:3689 | P/L write | POSITION | throws → evaluation for that position **skipped** |
| aee:4264 | slot count (inside `if` :4260) | POSITION | throws → skipped |
| aee:4286 | dynamic import | — | none (module cached) |

Conditional touches: crypto ladder flush :3636 → :1202-1222; `_recordPriceSkip` :918; `_recordBookStateEvent` :3064; hollow-yield `addAlert` :2979-2990 (file, not DB); `getPriceWithFallback` :3269 (REST, not DB).

**Stop and target source:** read from the position row at aee:3670-3671 and passed at :4321-4322 (`?? -Infinity` / `?? Infinity`); ATR and DI from metadata :4255-4258. The ratcheted stop is written back at :4487-4491. **There is no engine-level position cache**; `lastExitChecks` (:2597/:3746) holds symbol and price only. ⇒ **A memory-only comparison is not possible today**, for three reasons: (a) the list is re-read every cycle; (b) :3689/:4264 are awaited first; (c) nothing iterates `trailingStates` independently. `closePosition` re-reads the row at :4900.

**Live price and its freshness check, per class:**
- **Crypto:** `CRYPTO_EXIT_PRICE_MAX_AGE_MS` 2000 (`server/core/trading/exit-price-age.ts:19`) judged aee:3302-3317; REST fallback :3351-3434 (`priceObservedAtMs` null :3394, age-exempt :3402). Trigger `selectTouchPrice` :3566-3607 over `getBookForFill` :3482 + price cache :3554; `EXIT_TRIGGER_MAX_AGE_MS` 2000 (`server/core/trading/crypto-touch.ts:152`), spread 0.02 (:224). Null trigger → `no_transactable_side` (aee:4525-4593). **No DB read.**
- **xStock:** `getLatestEquityTick` aee:2769 (`equity-spot-archiver.ts:237`, in-memory); knobs :2786-2788 (catch :2789); ceiling :2804-2814; refused :2855-2871; cold :2822-2847; book guard :2888-3239; trigger :2926-2927, :3717-3723. Sigma refresh not awaited :2654. **The ceiling knobs are a settings read** (cached; served stale on failure).

**Pending entries:** handled at :3462-3470 by `_processPendingMaker` — excluded from X1 (objective 2).

---

## 4. TEC — REFUSAL POINTS, EXIT SETTINGS READS, K1 (i)–(v)

### 4.1 Refusal points (B-K1 (i), re-run repo-wide)
| id | where | what |
|---|---|---|
| T1 | tec:354-362 | STALE — config older than 5×60 000 ms throws |
| T2 | tec:365-374 | CACHE_MISS |
| T3 | tec:425-438 | MISSING_PER_CLASS_ROW (`hasExplicitAssetClassRow` :425; `2f7d66fed`) |
| T4 | tec:453-463 | MISSING_KEY (13 keys, :468-482) |
| T5 | tec:441 | `getModuleConstants` throws |
| T6 | tec:1566 | BOOTSTRAP (prime :1507, refresh :1468) |
| T7 | tec:1435 | BOOT_ORDER (`assertTECPrimed`, exit :1439) |
| T8 | tec:1017-1034 | UPDATE_MISSING_* |
Background refresh :346 → :314. Plus the import at tec:28.

### 4.2 Exit-path settings reads (B-K1 (ii))
`resolveTECConfig` call sites: :505 (from tev:407, `isMoonbagQualifier` :498), :538 (tev:414, `canEnterMoonbag` :530), :550 (**no caller**), :1118 (tev:422); tev:251 called at tev:279 **first**. `evaluateTECExit` callers: aee:4314, vts-runner:4033, vts-runner:4843. Getter aee:787-790: **staleness not checked**.
- **Arm (a)** tev:365-386: stop `triggerPrice <= input.stopPrice` → `stop_hit`; target `>=` → `target_hit`. **Zero settings reads** — but reached only after tev:279/:284/:308/:338.
- **Arm (b)** (atr>0): `isTargetLockTriggered` tec:1212; `target_hit_no_trailing` :1238-1244; `shouldClosePosition` tec:1604-1636 — missing state → false; discontinuity → false (:1626-1633); else `currentPrice <= state.currentStopPrice` :1635. Ratchets :1143/:1233/:1261/:1288/:1301/:1307. Moon-bag branch :1215.
- **Finding: no settings field is needed for a stop hit or an original-target hit.** `resolvedConstants` consumers on the path: **UNAUDITED** (not fully enumerated; plan K1 carries it).

### 4.3 K1 (iii)–(v)
- (iii) `price-discontinuity-detector.ts` is settings-free and DB-free (its one file read, the dividend calendar :164-190, is cached and wrapped in a try) — but its only non-test caller is tev:403, inside arm (b) (:392), so it does not run on the outage path unless that path calls it (PL-3).
- (iv) Paper booking: §5.
- (v) A hit seen and then erased by a restart is **not** "cannot detect"; it is a detected exit whose record was lost (§6, X1b).

### 4.4 #732 — the label caveat on Reading 1
`targetLatched` is set outside the moon-bag gate, so a plain target hit is labelled `trailing_stop_hit` with trailing off. Database (this turn): three rows after 2026-08-22, all `trade_mode=TARGET`, `ladder_rungs_hit=0`, stop unmoved — DOS/USD 2026-10-23, PEARL/USD 2026-11-18, DRV/USD 2026-11-21 (`01d29ce6-3035-43bd-a348-a69d1ccaa8d8`). The ledger said the symptom stopped 08-22; it did not. HOME already exists: B-EXIT-LATCH-INVESTIGATION, SPRINT_TO_LIVE_PLAN row 69, owner CC-C. **DISPOSITION: added to B-EXIT-LATCH-INVESTIGATION** (amendment on #732, one post to ANALYST). This batch's K1 compare uses arm (a) labels and does not touch the latch.

### 4.5 §1a boundaries and restart cases, per class
- **Freshness boundary:** crypto 2 s (trigger) / xStock ceiling (§3). A price older than the ceiling is "a hit that cannot be detected" — the outage does not change this; both price sources are in memory.
- **Memory boundary:** stop and target are **not** held in memory per class today (§3) — X1 must add it.
- **Restart before a hit:** no copy survives (trailing state lives in `/tmp/trailing-states.json`, `trade-safety.ts:1022`, non-atomic write :1027-1036, load idx:340; positions are in the DB only). Without X1b the restarted engine waits for the DB.
- **Restart after a hit, before booking:** the hit record is lost unless X1b; with X1b it books once on recovery; without, back to Kyle with the X1b price (objective 4).
- Paper books on recovery; live (L1) — the resting stop fills at the venue (out of scope, rows 190/191).

---

## 5. BOOKING, THE DETECTION RECORD, AND THE COLD BOOK

### 5.1 Close prologue today (aee `closePosition` :4828)
re-read row :4900 → `_refuseUnresolvedRecord` :4914 → `resolveFillDepthGateConfig` :5010 (60 s / 5 s; null → `no_depth_config`, `order-placer.ts:124-128`) → `resolveCloseFillContractConfig` :5013 → `getDepthSnapshot` :5041 (`depth-source.ts:103`; crypto in-memory :110-121; xStock DB `xstock_spot_ticker_snap … LIMIT 1` :129-137, one level; flatten fallback :164-170; a throw gives null) → `closeOrder` :5068 (`order-placer.ts:110`; `closeFillFull` `depth-walk.ts:100`; `cold_book` :140-144; `synthetic_reference` only for flatten :135) → FeeUnpriced :5078-5081 → `getTickerWitness` :5123 (fail-open :271-275) → `_countCloseRefusal` :5104/:5182 → :4745 (alert at cap 60; `canYield=false` for cold_book/no_depth_config) → `_resolveOpenTradeRecord` :5206 → :2373 → refuse :5208-5210 (critical, dedupe `close-record-unresolved` :2472) → `_refuseMissingEntryCost` :5228 → archiver :5340/:5411 → TES :5443.
Writers: crypto `updateClosedTrade` :5627 (`storage.ts:3373`, **no `closed_at` guard**) + `createActiveTradeLog` :5635 + delete :5790 as a separate statement; xStock `guardedClose` :4905/:4906 → `closePaperXstockTrade` :5617 (`storage.ts:3584`, one transaction, `FOR UPDATE`).
**Kyle's criterion (09-20, verbatim):** "Nothing gets stuck. If trying to close out of a position, if the target or stop are not hit, then the trade doesn't close. For the stop, if the price falls below the stop before we can stop it, we use the closest price to the stop that we can."

### 5.2 What the detection record must contain (scope §5 / objective 2)
Floor (objective 2): **time, level, price seen.** Sizes are recorded as absent or a number, never coerced to zero (alert `e0fbfef7`: 223 of 223 rows carry size unknown). Full list: quantity; the bid ladder at detection (crypto ≤10 levels from the in-memory book; xStock 1 level — **xStock depth is a DB read, so in an outage the xStock book is ABSENT**, recorded as absent); `penaltyBps`; warmth/contract settings in force (from cache); symbol, class, mode, position id, trade id, side; `exitCondition` (stop_hit / target_hit); `priceSource`; mark; provenance (`_exitProvenanceBase` :3470-3480); book age; ticker witness; fee rate; entry costs.
**Cold book in an outage:** today there is no booking, the close retries, and an alert fires at 60 refusals; an outage over ~60–65 s also expires the depth-gate config (INFERENCE, P9). Plan: book from the **first warm book seen during the outage** for that position; if none, the case goes **back to Kyle** — K1 and 3n.u criterion 2 cannot both be honoured, which the scope names as the back-to-Kyle trigger, not a tie for this document to break.
**Duplicate booking:** xStock strong (transaction + lock); crypto weak — X1 needs a crypto idempotency key.

---

## 6. BOOT (idx) — R1

Order and failure handling: :64-65 universe [exit :87 only if all five layers fail] · :102 `registerXstockUniverseCron` [**no try**] · :289 B72 warm, 74 modules [**rethrow** :291-294] · :331 `primeTECConfig` [retries 2/4/8 s, ~696 s worst case, then exit :332-336] · :340 `loadTrailingStates` [file] · :417 `bootOrchestrator` [one retry :125-134] · :498-512 RTB [exit :511] · :543 `registerRoutes` [uncaught] · :602 `resumeActiveEngines` [caught :1760-1763, **no retry**] · :703 `strategySync` [uncaught] · :719 `contextLoader` [rethrow] · :746-750 `memoryLifecycle` [outer `import().then()` chain unterminated; the inner `.catch` :747 covers `initialize()` only] · :934 `assertSingleTenantDB` [exit :937] · :1000-1021 scanner [exit :1007/:1021] · :1650 health monitor (the only writer of the reachability probe).
`process.exit` sites: idx :45, :54, :87, :335, :347, :511, :937, :944, :1007, :1021, :1732, :1745; tec:1439. **No `unhandledRejection` handler.**
PM2 (`ecosystem.config.cjs`): script `dist/index.js` :19, autorestart :23, kill 10 000 :36, listen 30 000 :37, restart_delay 5 000 :39, **max_restarts 10** :40, min_uptime 30 s :41. Pool: connect 10 000, query 30 000, statement 25 000, max 10.
`addAlert` is file-based (`system-alerts.ts:497-541`) and usable from idx:271 with no DB. Out-of-process watchdog: `staging-liveness-watchdog.mjs`. Liveness route `routes/health.ts:29-56`.
**HYP (not observed):** a DB-down boot crashes at :102 or :289 → PM2 restart loop → PM2 gives up after 10 unstable restarts. **HYP:** `resetStaleEngineFlagsOnStartup` (`trading-state-sync.ts:174-201`) runs after resume and can clear the engine-active flag if resume failed.

## 7. OPENING — E1

Chain: `checkRtbPromotion` :6033 → `getRankedSignals` :6091 → `promoteSignal` :6372 → `executePromotedSignal` → `processSignal` :8159 → `executeSimulatedTrade` :6568 → insert :7727.
Settings read per stage (the full list objective 1 asks for, both classes): loop :1337-1346 · pass :6059-6075 · pre-claim :6137-6176 · AMR :6229-6240 · promoteSignal :1871-1938 · processSignal :8210-8222 · posture :8277-8295 · guardrails :6649 · fee :625-640 · depth :656 · book-state :658-740 · liveness :7000-7012 · maker_taker :7779 · entry gate :7172-7179 · consumption :7211-7218 · `getMoneyHeld` :8024-8029. Class-specific branches inside these stages read per-class keys from the same cache; no stage reads settings outside the module-constants cache.
Cache: `module-constants-service.ts` — cache :61; **stale served with no cutoff** by the sync readers :373-380, :395-401 and :437-443, which test only that the entry exists, never `expiresAt` (only a log-only `STALE_SERVE` warning past 5 min, `STALE_WARN_MS` :62-80); :349-362 is the refresher's swap-on-success; `lastRefreshedAt` :53-59 with **no accessor**. ⇒ today an opening proceeds on settings of unbounded age during an outage.
Refusal recording: `recordOpenFailed` (`rtb-metrics-service.ts:236-253`); stages `OPEN_FAIL_STAGES` :49-77; verdicts `STAGE_VERDICT` (`promotion-outcome-class.ts:111-147`).

## 8. LOOPS AND M-2 (objective 6)

**M-2's cause: NOT FOUND.** Zero rejection handlers repo-wide; no single unguarded promise identified as the cause. Unguarded sites found: the cycle `setInterval` :1564 (its catch :1919 awaits `createActiveTradeLog` :1923 — `storage.ts:4496-4499` — with no catch around it, so a DB-down cycle error produces a second, unhandled rejection); the opening `setInterval` :1330; event-bus listeners :1289/:1309; idx :746-750 (outer `import().then()` unterminated; the inner `.catch` :747 covers `initialize()` only); idx :1186-1191 (READ, not hypothesis): the async `setTimeout` callback :1185 awaits `lazyLoadServices` :1186-1187 and the adaptive-profiler import :1190-1191 outside any try; per-service try/catches follow (e.g. :1214).

## 9. RUNTIME-STATE CENSUS (Cross-Cutting registry, SIM :67, table ~:155, S1–S32)

Only S23 covers this path. **Missing from the registry:** `isCycleRunning`, `paperMakerRefusals`, `_ladderShadow`, `_exitRefusalTally`, `_coldMarkPending`, `xstockReplayRefusals`, `_makerWouldCancel`, `_xsBidDivergence`, `trailingStates`, `tecConfig*`, `wsSubClasslessWarned`. This batch adds `lastGoodPositions` and `outageHits`. All are folded into SIM at Step 10.

## 10. THE 2026-11-16 OUTAGE — WHAT ACTUALLY HAPPENED

Window 04:20:40Z → 05:20:28Z. Error log `error__2026-11-17`: 11,710 ECONNREFUSED; 1,409 cycle errors; `TEC_STALE_FAIL_CLOSED` xStock 17,973 / crypto 1,962; 1,452 `createActiveTradeLog` failures; XS_FRAME 0. **Paper closes in the window: 0.** Control (`dt-sql`, paper `closed_trades` by `closed_at`): 1 in the hour before (03:20:40Z–04:20:40Z), 2 in the two hours before that, 9 in the previous 24 h (~0.4/h), 44 on 11-16 with a maximum of 10 in one hour. Against that base rate a zero in one hour carries little, so "the exit monitor stopped watching" rests on the mechanism evidence (17,973 + 1,962 `TEC_STALE_FAIL_CLOSED`, 1,409 cycle errors), not on the zero. Nine positions spanned the outage; all later closed `stop_hit`.
Did any of them cross a level during the outage? Bars 04:21–05:20 (dt-sql; population: paper `closed_trades` opened before 04:20:40Z and closed after 05:20:28Z on 11-16):

| symbol | class | stop | target | bars | min low | max high |
|---|---|---|---|---|---|---|
| APO/USD | xStock | 121.6264 | 125.8372 | 0 | — | — |
| BRK.B/USD | xStock | 592.4296 | 601.0407 | 12 | 593.77 | 594.98 |
| DRV/USD | crypto | 0.27699 | 0.34614 | 0 | — | — |
| GS/USD | xStock | 902.4943 | 918.8834 | 1 | 910.27 | 910.27 |
| MDB/USD | xStock | 321.9269 | 342.8482 | 10 | 329.87 | 332.08 |
| META/USD | xStock | 623.382 | 651.8521 | 50 | 633.34 | 636.99 |
| NIGHT/USD | crypto | 0.04348 | 0.05775 | 0 | — | — |
| NTAP/USD | xStock | 177.3765 | 182.5437 | 1 | 180.89 | 181.21 |
| SPCX/USD | xStock | 138.8223 | 143.0885 | 59 | 139.51 | 140.68 |

No xStock with bars crossed its stop or target. **Crypto is UNKNOWN, not clean:** the crypto bar writer itself degraded during the outage (553 bars / 197 symbols vs 5,764 / 395 the hour before; DRV+NIGHT had 91 bars the hour before, 0 during). So this outage cost no observed exit, but the instrument cannot see the two crypto positions. **DISPOSITION (crypto bar gap): folded into this batch** — the X1 outage record keeps its own in-memory price trail per watched position, which is the evidence the bar table could not provide.

## 11. THE EIGHT BLIND-SPOT LINES

1. **Value lists:** `OPEN_FAIL_STAGES` (:49-77) vs `STAGE_VERDICT` (:111-147) compared by hand — a new `SETTINGS_STALE` stage needs a row in both; exit reasons `stop_hit`/`target_hit` compared against `closed_trades.close_reason` values in the DB.
2. **Literal copies:** the 5×60 000 ms TEC ceiling (tec:354-362) is a literal; E1's 360 000 ms is seeded as a setting, not a second literal.
3. **Properties/fields:** `stop_loss`/`take_profit`/`original_stop_price` read by hand at :3670-3671; `trailingStates` fields :703-755; `lastRefreshedAt` :53-59.
4. **Sibling producers:** nine distinct exit triggers over four close routines, and five opening triggers enumerated (§2). Close writers on `closed_trades`: `updateClosedTrade` (crypto; callers aee:5627 close, :2543 live never-filled drop, `active-engine-service.ts:560` stop reconciler, aee:2204 an entry fill stamp, not a close), `closePaperXstockTrade` (xStock), the two paper pending-maker transitions (`storage.ts:3381`, `:3513`, cancel arm `never_filled`; fill arm aee:2154/:2173), and the hard-reset bulk close `closeOpenTradesForHardReset` (`storage.ts:894-899`, path 8) — five on `closed_trades`. A sixth, `storage.closeTrade` (:1842), books the legacy `trades` table (path 10). The P20 bulk deletes remove rows without booking.
5. **Site meaning:** a null depth snapshot means *failed read* at `depth-source.ts` (throw → null), not *empty book*; the plan records it as "book absent", never "no bids".
6. **Error paths:** every awaited DB call on the exit path traced to its catch (§3, §8).
7. **Library behaviour:** Node's crash-on-unhandled-rejection default and PM2's `max_restarts` semantics are **general knowledge, not read in repo** — labelled HYP in §6.
8. **Files outside TS programs:** `ecosystem.config.cjs`, `staging-liveness-watchdog.mjs`, `scripts/obs-windows.py` read by hand.

## 12. AUDIT AID "CANNOT SEE" LINES (census.mjs --path server/index.ts, verbatim)
- type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)
- string-keyed access (obj[name], route strings, config keys, JSON)
- shell, Python and systemd files are read for entry-point lines only, never as importers
- import() with a computed path, and require() of a computed path (no edge in the reach graph)
- routes reached by HTTP string (an API path is reach by request, not by import)
- systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption
- entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)

**My own `scripts/` exclusion line:** the census and code-search aids do not read `scripts/` (outside the TypeScript programs) and do not say so; `scripts/obs-windows.py` and `scripts/due-alerts.py` were read by hand, and the one other `scripts/` hit for `monitoringCycle`/`primeTECConfig`/`closePosition` is `scripts/inventory/items_v3.json`, a static inventory listing, not a caller (`git grep -l -e monitoringCycle -e primeTECConfig -e closePosition c52a79882 -- scripts/`; positive control: the same search finds 17 `closePosition` lines in aee).

---

# IMPLEMENTATION PLAN (each item cites the finding it falls out of)

**PL-0 Outage predicate** (§3, §6): a database call fails with a connection-class error (ECONNREFUSED / ETIMEDOUT / pool connect timeout) **or** the reachability probe (`server/db-reachability-probe.ts`, `lastProbe` :36) reports `ok:false` within 15 s. Limit stated: the probe exists only after idx:1650 and is off when `ENGINE_HEALTH_MONITOR_ENABLED=false`, so the connection-class arm is primary.

**PL-1 E1 — refuse an opening on stale settings (objective 1; §7):** add an age accessor over `lastRefreshedAt` (:53-59); seed `active_execution.settings_max_age_ms` = 360 000 (TEC 5 min + 1 min grace; a missing row refuses — no code default); add `SETTINGS_STALE` to `OPEN_FAIL_STAGES` and a `STAGE_VERDICT` row (blind-spot 1); check at aee:1337 (loop) and :6065 (pass; the reads at :6065-6066 sit inside the try whose failure branch starts at :6070). Note: the async loader `loadModule` (`module-constants-service.ts:116-135`) re-queries after expiry and **throws** on a database failure, with no stale fallback; only the sync readers serve stale. The age check is therefore for the sync readers; async callers already fail during an outage. Filter Diagnostics wiring of the new reason: **not in this batch** (Langston Step 2, §9.4 disposition 5 — display-only); if wanted it goes to Kyle's list via PM as cleanup-phase work. The new stage reaches the two existing surfaces through `getSummary()` (`rtb-metrics-service.ts:559`), and 1(b) reads from there. **Test control fix:** `_seedModuleCacheForTests` (`module-constants-service.ts:316-321`) sets `expiresAt` and `lastRefreshedAt` to `Number.MAX_SAFE_INTEGER`, which makes `SETTINGS_STALE` unreachable in test; the seeder gains an optional age (real-timestamp) parameter so the control can reach the stage.

**PL-2 X1 — watch held positions from the last good read (objective 2; §3, §4.5, §5):** keep `lastGoodPositions` per (mode, class), pending entries excluded (:3462-3470); during an outage skip :1911, :2599 (the per-cycle position-list read), :3689 and :4264 and evaluate from that copy; on a hit write an `outageHits` record carrying the §5.2 list; on recovery book once through `closePosition` using the captured book and settings, with a crypto idempotency key (§2, §5.1 — the crypto writer has no `closed_at` guard). Refuse-and-keep with the critical `close-record-unresolved` alert if the booking cannot honour the record. Cold book: first warm book seen during the outage, else back to Kyle (§5.2).

**PL-3 K1 — TEC on the outage path only (objective 3; §4):** during an outage skip T1–T4 and tev:279 and use the arm-(a) comparison; stop = `state.currentStopPrice` if TEC state exists, else the row stop; target = the original target when break-even/trailing/moon-bag settings are unreadable; the discontinuity check: arm (a) has no consult today — the only call is tev:403, inside arm (b) :392 — and skipping tev:279 means `tecUpdatePosition` never runs, so the 2-tick deferral (tev:327-331) never advances. The outage path therefore calls `isDiscontinuityActive` directly (sync, DB-free, settings-free; §4.3 (iii)), naming its lane through `resolveSentinelLane` as every production caller must, from `tec-evaluator.ts` and never from `trailing-exit-controller.ts` (fence: `b-price-side-8a-p4b-paper-xstock.test.ts:272-275`); the verdict is recorded in `outageHits`, and a deferral means no booking that tick. Outside an outage nothing changes — measured by objective 3(b): zero change in `TEC_STALE_FAIL_CLOSED`. `resolvedConstants` consumers: **UNAUDITED** — enumerated during Step 3 before the first edit.

**PL-4 X1b — survive a restart (objective 4; §4.5):** an atomic file under `/var/lib` (tmp + rename) holding `lastGoodPositions` and `outageHits`, loaded before resume, keyed on trade id and re-verified against the database before booking. **Price to Kyle (via PM):** at most ~0.6 KB per position (an upper bound, dominated by the ≤10-level crypto bid ladder; an xStock record is smaller — INFERENCE from the record fields in §5.2); one small writer and one boot reader; overlaps B-TEC-STATE-DURABILITY (placed very last) and 3n.c (CC-C), and #979 → B-SHARED-TMP-ISOLATION (CC-INFRA). Without it, a restart during an outage loses the copy and any unbooked hit. His answer goes in `DECISIONS.md`.

**PL-5 R1 — boot waits instead of crashing (objective 5; §6):** a `waitForDatabase` before idx:102 with an early file `addAlert` (usable from :271); `withBootRetry` around :102, :289 and :602; the paper session resumed and confirmed through the liveness route. Same boot order; restarts +1 at most.

**PL-6 Loops (objective 6; §8):** catches on the cycle `setInterval` :1564, the opening `setInterval` :1330 and the event-bus listeners; the :1923 log write made best-effort; terminating catches on idx :746-750 and :1185-1191; and a process-level `unhandledRejection` backstop (log plus a file `addAlert`), the handler already on record at `MULTI_ASSET_VTS_EXPANSION_PLAN.md:649`. With a handler installed the process no longer exits on an unhandled rejection (the Node default), so that behaviour change goes to Step 4 review explicitly. M-2 reported as NOT FOUND.

**PL-7 Mutual exclusion (§2):** **primary control — a writer-level guard:** `updateClosedTrade` (`storage.ts:3373-3379`) gains `isNull(closedAt)` and a mode fence in its WHERE and returns the rows booked; 0 means already closed, so no double booking. Callers read before the first edit: aee:5627, aee:2543, `active-engine-service.ts:560`, and aee:2204 (an entry-fill stamp on an open record, which the guard must not break). **Defence in depth:** a **module-level** per-position close latch, keyed by position, because `ActivePortfolioManager` is constructed at three sites (`active-engine-service.ts:851`, :935, :1695) and path 11 is a module-level function — an instance field would not cover them. One mode gate replaces "take every latch": per-position acquisitions take it shared, the bulk close (path 8) takes it exclusive, built on the :907 permit/`isQuiescent` and the :911 lock. Langston searched: zero close writers under `scripts/` or `server/scripts/`. Paths 8 and 11 have zero bookings all-time: their complexity stays minimal and no silence is cited for them. Path 11's overlap with a cycle is read first (§2). Outside it: path 10 (a different, empty table, P18) and the P20 bulk deletes (homed at #1174).

**PL-8 Plan row 59g4a (objective 7):** updated by hand in `SPRINT_TO_LIVE_PLAN.md` (the checker does not cover it).

**PL-9 Governance folds (Step 10, scope §3):** SIM §6.5 TEC, B79.TEC incl. `:1624`, registry `:67` (charter `:71`) with the §9 state list, §6.1 `:831-840`; System Manual §3.4/§3.5, B72, §17.5 plus a new outage-posture statement (the silence in §1 source 4).

**PL-10 Staging exercise — proposal to Kyle, not assumed:** the outage legs are labelled **PROVEN IN TEST, NOT OBSERVED ON STAGING** unless Kyle approves a controlled exercise (block the database port from the app for ~3 minutes in a quiet window with paper positions open). Proposed through PM after Step 4.

## Observation window (DEPLOY_WINDOWS, filed in this commit)
ONE open row, owner `cc-b`, until "deploy + up to 21 days of normal operation". Pre-registered in its `detail`: **1(b)** 24 h with zero `SETTINGS_STALE` refusals on normal settings (plus a control: the stage is reachable in test) — the zero means "did not misfire", never proof; **2(b)** closes by class and reason against the 14-day baseline (crypto 74: stop 46 / target 14 / never_filled 13 / trailing 1; xStock 247: stop 151 / target 54 / never_filled 42) — admissible reasons = the ten-member `TradeCloseReason` union; stop share computed over exit-monitor reasons only (crypto stop 46 of 61; xStock 151 of 205); FAIL = a reason outside the union, or stop share |z| ≥ 1.96; operator reasons (manual_stop, reset, hard_reset, engine_stop_cleanup, guardrail) and never_filled are reported, never FAIL; fewer than 30 exit-monitor closes in a class = UNDER-POPULATED (Langston C1); **3(b)** `TEC_STALE_FAIL_CLOSED` count unchanged; **5(b)** boot order unchanged, restarts +1.

## Fresh-reader record
REVIEWER r1: claim-only · three claims (no rejection handlers in server/; no lock between the exit cycle and other close paths, crypto close unguarded; settings cache serves stale with no accessor) · "what other states are consistent?" · HIT ×3 · re-derived y at `c52a79882`. Changed: an eleventh exit entry point added (engine-stop reconciler, `active-engine-service.ts:421`/:560); the check-then-act re-read at aee:4900-4904 stated; "stale served indefinitely" narrowed to "no cutoff, log-only warning past 5 min"; the sibling-writer line now lists `updateClosedTrade`'s callers. Claim A unchanged (control: `process.on` signal handlers found at `server/index.ts:1749-1750`); limit stated by the reader: only `server/` searched.
REVIEWER r2: object at `d4b16028e` · "what other states are consistent?" over §2 and the census lines · HIT ×3 (+1 minor) · re-derived y at `c52a79882`. Changed: paths 4 and 5 re-cited to `active-engine-service.ts` and folded into path 11 (count eleven → nine distinct, P17); path 10 is live-reachable, not dead, and writes the empty legacy `trades` table (P18, measured with a control); the two paper pending-maker transitions added as close writers; bare filenames qualified (minor). One r2 lead **not** confirmed: the crypto transition does take `FOR UPDATE` (`storage.ts:3526-3542`). Added from my own re-read: the async settings loader throws on DB failure (PL-1 note).
REVIEWER r3: object at `3a41a9cb4` · "what other states are consistent?" over §0, §2, §11 line 4, PL-1, PL-2, PL-7 · HIT ×4 (+12 minor) · re-derived y at `c52a79882`. Changed: path 11 also deletes the xStock position (P19); the hard reset is a fifth `closed_trades` writer, cited in full (path 8); three bulk deletes exit without a close, cross-referenced to #1174 (P20); the latch is module-level with a mode-wide form for path 8 (PL-7); P17 restated as nine triggers over four close routines. Minor: P6, P8, P10, P12 re-cited; path 2's per-class locks; path 4 split by class; the xStock lock cite; PL-2 adds :2599. Not taken: the reader's item 11 (`monitorActiveTrades` has no reference in `server/` outside its definition). Cap reached (three rounds): the r3 corrections are unreviewed and go to Langston as such.
LANGSTON Step 2 (fourth read; first of the r3 corrections): PROCEED `1578822047759474800` at `850630209`; conditions C1–C5 folded in this commit.

---

## PLAIN-LANGUAGE SUMMARY

**What the audit found.** When the database drops out today, the engine stops watching open positions altogether: every cycle starts by asking the database for the list of positions, and the TEC refuses to work once its settings are five minutes old. On November 16 the database was gone for an hour, no position was closed, and nine positions sat unwatched; the xStock ones did not cross a stop or target in that hour, and for the two crypto ones we cannot tell, because the price history for that hour was also lost. Opening new trades has the opposite problem — it carries on using settings of any age.

**The plan.** Stop new trades when the settings are stale; keep watching held positions from the last list the engine saw, against the stop and the original target, which need no settings at all; when a stop or target is hit, write down what was seen and book it once the database is back; let the server wait for the database at start-up instead of crashing in a loop. Two pieces need Kyle: whether to pay for keeping that list on disk so it survives a restart, and what to do when a stop is hit with no prices to book against.
