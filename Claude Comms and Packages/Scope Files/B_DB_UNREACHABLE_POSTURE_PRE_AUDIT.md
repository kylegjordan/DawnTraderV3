# B-DB-UNREACHABLE-POSTURE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · batch #1260 · list item 2d · owner CC-B (NEW Claude) · Step 2 of 11 · amended r4 at Step 3 (KD-200, KD-198)
Scope: `B_DB_UNREACHABLE_POSTURE_SCOPE.md` r3 (Langston PROCEED `1578766030069833859` at `de2eb633f`; fixes `755f58116`). Options paper: `B_DB_UNREACHABLE_POSTURE_OPTIONS_PAPER.md` r13.
**Citation ref:** every `path:line` below is at `c52a79882` (`c52a798829b84142e39755fbbadcb0aaeaf6e192`). The nine `server/` files this document cites (aee, tec, tev, idx, `storage.ts`, `active-engine-service.ts`, `routes.ts`, `module-constants-service.ts`, `rtb-metrics-service.ts`) are byte-identical at `c52a79882` and `850630209` by blob comparison; that is nine files, not all of `server/`. Short names: **aee** = `server/services/active-execution-engine.ts`, **tec** = `server/services/trailing-exit-controller.ts`, **tev** = `server/services/tec-evaluator.ts`, **idx** = `server/index.ts`.

**r4 ref (KD-200, §13):** the r4 reads are at `2544aafb6` (`2544aafb6efc22884756dd12390d8d28085573e4`). Between `c52a79882` and `2544aafb6` only three of the nine files changed (aee, `storage.ts`, `active-engine-service.ts`); the other six are the same blob. A cite tagged **@2544** below is at `2544aafb6`; an untagged cite is still at `c52a79882`. Drift, for reading the old cites at the new ref: aee unchanged to :2561, +6 for :2562-5410, +7 for :5412-5627, +15 beyond; `storage.ts` +2 for :691-3372, :3373 → :3375-3380, +7 beyond; `active-engine-service.ts` +5 for :561-1282, +8 beyond.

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
| P23 | System Manual is silent on a DB outage (§1 source 4) | **System Manual is WRONG, not only silent:** SM:7681 and SM:7699 @2544 say the single-tenant check is "the only startup step that causes a hard crash"; idx:931-938 exits on ANY failure of that step, including a connection failure (`server/startup/invariants.ts:51-57` @2544 rethrows a non-SingleTenant error as `[BOOT] Database verification failed`), and §6 lists twelve more exits | KD-200 SM re-read |
| P24 | (none) | SM:141 **and SIM:832** (r6, Langston C1) say aee is ~2,308 lines (actual 8,514 @2544); SM:7521 and SIM:1011 say idx is ~1,260 lines (actual 1,751) | KD-200 SM/SIM re-read |
| P25 | SIM registry read as current (§1 source 3) | SIM:157 (S1 `global.globalPaperPortfolioManager`) and SIM:158 (S1-lock `globalPaperSimOperationLock` + `globalPaperSimBusyFlag`) are **STALE**: zero hits for either in `server/` @2544, with a positive control (`activeOperationQueue` hits routes.ts, active-engine-service.ts, health-monitor.ts and operation-queue.ts; the serialiser now lives at active-engine-service.ts:16/:105). SIM:406 "SIX CLOSE PATHS" counts writers, not entry points, and its cites are stale. SIM:1010-1012 "Only hard-stop: single-tenant DB invariant" is false, as P23 | KD-200 SIM re-read |
| P26 | Cold book: first warm book seen, else back to Kyle (§5.2) | **Decided by Kyle, KD-198(2):** a stop or target is hit only on a real price for that symbol; no real price at or through the level ⇒ nothing hit, the position stays open and watched, and an alert fires (option (a), keeps 3n.u). KD-202 (no midpoint in any decision) is consistent | KD-198, KD-202 |
| P27 | X1b price to Kyle (PL-4) | **Approved, outage copy only, KD-198(1)**, on condition the batch defines the file's whole life; defined in PL-4 and §13.4 | KD-198 |
| P28 | (ACK 18:21Z, `1578838644670603448`) "the file is only ever overwritten" | **With no outage the file is never written and does not exist;** during an outage each write is a whole overwrite | correction of my own ACK |
| P29 | Hard reset gated (PL-7 layer 2) | The reset gate covers only the reset's DATABASE step; the reset service has already stopped the engine and cleared memory before that step (position-close-latch.ts header) | Step 3 read |
| P30 | Slot gate cited at the TCL loop aee:1342 | The refusals are aee:6098-6101 and :6210-6213 @2544 (RTB promotion); the only open is `createActiveOpenPosition` aee:7742 @2544 | Step 3 re-derive |
| P31 | X1b file under `/var/lib` | `/var/lib/dawntrader` is the #126 EACCES failure (RUNNING_ISSUES #126); the file goes under the deploy user's home per #126 option 2, env-overridable; universe-service.ts:50 is cited only as the env-override pattern | KD-200 G1, #126 |
| P32 | (none) | routes.ts:5296-5310 `/api/paper/trade/test` mock-price fallback is already #928; cross-reference only, no work here | KD-200 ledger search |
| P33 | PL-5 `waitForDatabase` before idx:102; :102 = "first DB read"; :602 an exit; :937 "the outer catch" | The first DB read is the universe's `initializeFromDB` at idx:65, which on an outage falls to the file cache rather than exiting, so the wait moves before idx:63. :102 is the cron registration's DB job lock. :602 does not exit (its catch logs only) — the failure is a silent non-resume. :937 is the single-tenant check's catch, which reads the DB. :293 (`throw b72Err`) added | r4-3 object reader, each re-derived at @2544 |

---

## 1. THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what |
|---|---|---|---|
| 1 | Code at `c52a79882` | **Read** | aee, tec, tev, idx, storage, active-engine-service, trading-engine (legacy), order-placer, depth-source, depth-walk, `server/core/trading/crypto-touch.ts`, `server/core/trading/exit-price-age.ts`, equity-spot-archiver, module-constants-service, rtb-metrics-service, health-monitor, db-reachability-probe, trade-safety, ecosystem.config.cjs |
| 2 | Logs + database | **Read** | PM2 `error__2026-11-17` (11-16 outage); `dt-sql` reads of `closed_trades`, `crypto_spot_ohlc_1m`, xStock bars |
| 3 | `SYSTEM_IMPACT_MAP.md` | **Read; re-read per component at `2544aafb6` (r4, §13.1)** | §6.5 TEC, B79.TEC, §6.1, Cross-Cutting registry (table ~:155, S1–S32), :1978-1999; r4 adds §9.2 boot :1010-1012, §9.4 :1022, alerting :1100, PM2 :1485, :1624, :1855, :406, :157/:158 |
| 4 | `SYSTEM_MANUAL.md` | **Step-1 read only at Step 2 (stated then); RE-READ at `2544aafb6` per KD-200 (r4, §13.2)** | §3.4 :4963, §3.5 :4975, :4386 resume, boot :7521/:7675/:7681/:7699, §17.5 :8113, B72 :12411, :141. Silent on DB-outage behaviour AND wrong on the boot hard-stop (P23) — folded at Step 10 |
| 5 | Ledger | **Read** | RUNNING_ISSUES #732, #979, #1032, #1053, #1217; `BATCH_CATALOG.md:1740`; FEED_MISMATCH progress report; DB_POOL_GUARD pre-audit :124 |
| 6 | `bridge/canonical/` | **Consulted, no coverage of outage behaviour.** 14 files, 0 hits for outage / unreachable / ECONNREFUSED / "database down". Positive control: 28 database/postgres/supabase line hits and 7 files on stop-loss/monitoring — the search could see the subject area |

Provenance (scope §4, re-confirmed): B79.TEC `01fa39912`; SWR `d64cca40d`; B72 `c1afdfac`; T3 `2f7d66fed`; loop `e3a4cd8bc`; halt `bf9a67a2b`; error handler `3bd227d1c`. Everything is disposition (2) *relevant, needs updating* except the crypto close writer, which is (1)-with-a-gap (§5.1).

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
- **Restart after a hit, before booking:** the hit record is lost unless X1b; with X1b it books once on recovery; without, back to Kyle with the X1b price (objective 4). **r4: X1b approved, KD-198(1); the file's life is PL-4 / §13.4.**
- Paper books on recovery; live (L1) — the resting stop fills at the venue (out of scope, rows 190/191).

---

## 5. BOOKING, THE DETECTION RECORD, AND THE COLD BOOK

### 5.1 Close prologue today (aee `closePosition` :4828)
re-read row :4900 → `_refuseUnresolvedRecord` :4914 → `resolveFillDepthGateConfig` :5010 (60 s / 5 s; null → `no_depth_config`, `order-placer.ts:124-128`) → `resolveCloseFillContractConfig` :5013 → `getDepthSnapshot` :5041 (`depth-source.ts:103`; crypto in-memory :110-121; xStock DB `xstock_spot_ticker_snap … LIMIT 1` :129-137, one level; flatten fallback :164-170; a throw gives null) → `closeOrder` :5068 (`order-placer.ts:110`; `closeFillFull` `depth-walk.ts:100`; `cold_book` :140-144; `synthetic_reference` only for flatten :135) → FeeUnpriced :5078-5081 → `getTickerWitness` :5123 (fail-open :271-275) → `_countCloseRefusal` :5104/:5182 → :4745 (alert at cap 60; `canYield=false` for cold_book/no_depth_config) → `_resolveOpenTradeRecord` :5206 → :2373 → refuse :5208-5210 (critical, dedupe `close-record-unresolved` :2472) → `_refuseMissingEntryCost` :5228 → archiver :5340/:5411 → TES :5443.
Writers: crypto `updateClosedTrade` :5627 (`storage.ts:3373`, **no `closed_at` guard**) + `createActiveTradeLog` :5635 + delete :5790 as a separate statement; xStock `guardedClose` :4905/:4906 → `closePaperXstockTrade` :5617 (`storage.ts:3584`, one transaction, `FOR UPDATE`).
**Kyle's criterion (09-20, verbatim):** "Nothing gets stuck. If trying to close out of a position, if the target or stop are not hit, then the trade doesn't close. For the stop, if the price falls below the stop before we can stop it, we use the closest price to the stop that we can."

### 5.2 What the detection record must contain (scope §5 / objective 2)
Floor (objective 2): **time, level, price seen.** Sizes are recorded as absent or a number, never coerced to zero (alert `e0fbfef7`: 223 of 223 rows carry size unknown). Full list: quantity; the bid ladder at detection (crypto ≤10 levels from the in-memory book; xStock 1 level — **xStock depth is a DB read, so in an outage the xStock book is ABSENT**, recorded as absent); `penaltyBps`; warmth/contract settings in force (from cache); symbol, class, mode, position id, trade id, side; `exitCondition` (stop_hit / target_hit); `priceSource`; mark; provenance (`_exitProvenanceBase` :3470-3480); book age; ticker witness; fee rate; entry costs.
**Cold book in an outage:** today there is no booking, the close retries, and an alert fires at 60 refusals; an outage over ~60–65 s also expires the depth-gate config (INFERENCE, P9). Plan: book from the **first warm book seen during the outage** for that position; if none, the case goes **back to Kyle** — K1 and 3n.u criterion 2 cannot both be honoured, which the scope names as the back-to-Kyle trigger, not a tie for this document to break. **r4 — DECIDED, KD-198(2):** a hit is recorded only with the real price for that symbol that reached or crossed the level, and the booking uses that captured price. No real price ⇒ nothing is hit: the position stays open and watched, and the alert fires through the existing price-skip streak (PL-2, §13.3). The "first warm book" plan is withdrawn.
**Duplicate booking:** xStock strong (transaction + lock); crypto weak — X1 needs a crypto idempotency key.

---

## 6. BOOT (idx) — R1

Order and failure handling: :64-65 universe [exit :87 only if all five layers fail] · :102 `registerXstockUniverseCron` [**no try**] · :289 B72 warm, 74 modules [**rethrow** :291-294] · :331 `primeTECConfig` [retries 2/4/8 s, ~696 s worst case, then exit :332-336] · :340 `loadTrailingStates` [file] · :417 `bootOrchestrator` [one retry :125-134] · :498-512 RTB [exit :511] · :543 `registerRoutes` [uncaught] · :602 `resumeActiveEngines` [caught :1760-1763, **no retry**] · :703 `strategySync` [uncaught] · :719 `contextLoader` [rethrow] · :746-750 `memoryLifecycle` [outer `import().then()` chain unterminated; the inner `.catch` :747 covers `initialize()` only] · :934 `assertSingleTenantDB` [exit :937] · :1000-1021 scanner [exit :1007/:1021] · :1650 health monitor (the only writer of the reachability probe).
`process.exit` sites: idx :45, :54, :87, :335, :347, :511, :937, :944, :1007, :1021, :1732, :1745; tec:1439. **No `unhandledRejection` handler.** **r4 re-run @2544 (G2): no change** — the same twelve idx sites and tec:1439. Excluded with reasons: universe-service.ts:22 is a comment; vite.ts:36 is dev-only; `server/db/` and `server/scripts/` are CLIs; `shared/` has 0 hits. idx:937 is the single-tenant step (P23) and is handled by PL-5.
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

Only S23 covers this path. **Missing from the registry:** `isCycleRunning`, `paperMakerRefusals`, `_ladderShadow`, `_exitRefusalTally`, `_coldMarkPending`, `xstockReplayRefusals`, `_makerWouldCancel`, `_xsBidDivergence`, `trailingStates`, `tecConfig*`, `wsSubClasslessWarned`. This batch adds `lastGoodPositions` and `outageHits`. All are folded into SIM at Step 10. **r4 @2544: the SIM has zero hits for `db-reachability-probe`, `updateClosedTrade` and `resetActiveEngineTables`** — three components this batch touches with no SIM entry; also folded at Step 10, with the stale S1/S1-lock rows (P25).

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

**PL-0 Outage predicate** (§3, §6): a database call fails with a connection-class error (ECONNREFUSED / ETIMEDOUT / pool connect timeout) **or** the reachability probe (`server/db-reachability-probe.ts`, `lastProbe` :36) reports `ok:false` within 15 s. Limit stated: the probe exists only after idx:1650 and is off when `ENGINE_HEALTH_MONITOR_ENABLED=false`, so the connection-class arm is primary. **r4:** `CircuitBreaker` is defined twice (circuit-breaker.ts:25, resilience.ts:179); PL-0 uses neither as its predicate and the duplication is flagged for Step 4, not changed here.

**PL-1 E1 — refuse an opening on stale settings (objective 1; §7):** add an age accessor over `lastRefreshedAt` (:53-59); seed `active_execution.settings_max_age_ms` = 360 000 (TEC 5 min + 1 min grace; a missing row refuses — no code default); add `SETTINGS_STALE` to `OPEN_FAIL_STAGES` and a `STAGE_VERDICT` row (blind-spot 1); check at aee:1337 (loop) and :6065 (pass; the reads at :6065-6066 sit inside the try whose failure branch starts at :6070). Note: the async loader `loadModule` (`module-constants-service.ts:116-135`) re-queries after expiry and **throws** on a database failure, with no stale fallback; only the sync readers serve stale. The age check is therefore for the sync readers; async callers already fail during an outage. Filter Diagnostics wiring of the new reason: **not in this batch** (Langston Step 2, §9.4 disposition 5 — display-only); if wanted it goes to Kyle's list via PM as cleanup-phase work. The new stage reaches the two existing surfaces through `getSummary()` (`rtb-metrics-service.ts:559`), and 1(b) reads from there. **Test control fix:** `_seedModuleCacheForTests` (`module-constants-service.ts:316-321`) sets `expiresAt` and `lastRefreshedAt` to `Number.MAX_SAFE_INTEGER`, which makes `SETTINGS_STALE` unreachable in test; the seeder gains an optional age (real-timestamp) parameter so the control can reach the stage.

**PL-2 X1 — watch held positions from the last good read (objective 2; §3, §4.5, §5):** keep `lastGoodPositions` per (mode, class), pending entries excluded (:3462-3470); during an outage skip :1911, :2599 (the per-cycle position-list read), :3689 and :4264 and evaluate from that copy; on a hit write an `outageHits` record carrying the §5.2 list; on recovery book once through `closePosition` using the captured book and settings, with a crypto idempotency key (§2, §5.1 — the crypto writer has no `closed_at` guard). Refuse-and-keep with the critical `close-record-unresolved` alert if the booking cannot honour the record. ~~Cold book: first warm book seen during the outage, else back to Kyle (§5.2).~~ **r4, KD-198(2):** a hit needs a real price that reached or crossed the level, and books at that price; with none the position stays open and watched and a tick with no real price goes to `_recordPriceSkip` (aee:918 @2544) with a new outage reason, so the existing streak (threshold `exit_integrity.max_consecutive_price_skips`, aee:955) escalates through `addAlert` (aee:1011-1012). The emitter is shown free of the database in §13.3.

**PL-3 K1 — TEC on the outage path only (objective 3; §4):** during an outage skip T1–T4 and tev:279 and use the arm-(a) comparison; stop = `state.currentStopPrice` if TEC state exists, else the row stop; target = the original target when break-even/trailing/moon-bag settings are unreadable; the discontinuity check: arm (a) has no consult today — the only call is tev:403, inside arm (b) :392 — and skipping tev:279 means `tecUpdatePosition` never runs, so the 2-tick deferral (tev:327-331) never advances. The outage path therefore calls `isDiscontinuityActive` directly (sync, DB-free, settings-free; §4.3 (iii)), naming its lane through `resolveSentinelLane` as every production caller must, from `tec-evaluator.ts` and never from `trailing-exit-controller.ts` (fence: `b-price-side-8a-p4b-paper-xstock.test.ts:272-275`); the verdict is recorded in `outageHits`, and a deferral means no booking that tick. Outside an outage nothing changes — measured by objective 3(b): zero change in `TEC_STALE_FAIL_CLOSED`. `resolvedConstants` consumers: **UNAUDITED** — enumerated during Step 3 before the first edit. **r4 facts:** `isDiscontinuityActive` returns inactive for every non-xStock symbol (price-discontinuity-detector.ts:269-271 @2544), so the crypto outage path gets no discontinuity verdict; the halt check is a gap over `HALT_GAP_SECONDS_THRESHOLD` = 300 s with |Δ%| ≥ `HALT_PCT_THRESHOLD` (:100, :362), so `halt_resume_gap` will fire on xStocks after any outage longer than 5 minutes — flagged for Step 4.

**PL-4 X1b — survive a restart (objective 4; §4.5) — APPROVED, outage copy only (KD-198(1)); its whole life, each clause naming its site (Langston 18:39Z (b)):** **Written** (i) at the first PL-0 outage fire, from the last good position read of `checkOpenPositions` (aee:2600, the read at :2605 @2544), and (ii) on every change to `outageHits`. **Content:** only the positions open now, pending entries excluded, plus their `outageHits` — every write is a whole overwrite (tmp + rename), never an append. **Cleared** by unlink after the recovery booking, against a re-verified database read. **Boot:** if present, load, re-verify each row against the database, book or discard, then unlink. **Stays small — a BOUND, not a habit:** with no outage the file is never written and does not exist; during one, rows ≤ open positions ≤ `deriveSlotCount` = `floor(100 / effectivePositionPct)` (active-position-sizing.ts:59-61 @2544), enforced at the only open paths (refusals aee:6098-6101, :6210-6213; the only open aee:7742 @2544). Measured on staging 12-05 by `dt-sql`: paper 20 slots / 20 open, live 3 slots / 0 open. At ~0.6 KB per record and at most two records per position, the file stays under ~24 KB (INFERENCE from the §5.2 record fields). **Path:** env `DT_OUTAGE_POSITIONS_PATH` (name final at Step 3), default `${HOME}/.dawntrader-cache/open-positions-outage.json`, per #126 option 2 (P31). **Residuals, stated:** no copy exists if the process restarts before the first write, or if the outage began while the process was down; a lowered slot setting can leave more positions open than the new cap (the bound is then the open count). Overlaps B-TEC-STATE-DURABILITY (placed very last), 3n.c (CC-C) and #979 → B-SHARED-TMP-ISOLATION (CC-INFRA).

**PL-5 R1 — boot waits instead of crashing (objective 5; §6):** a `waitForDatabase` before the universe block at idx:63 (**r4-3, P33: was "before idx:102"** — the universe's DB read at :65 comes first and on an outage silently falls back to the file cache) with an early file `addAlert` (usable from :271); `withBootRetry` around :102, :289 and :602 (:602 does not exit today — its failure is a silent non-resume); the paper session resumed and confirmed through the liveness route. Same boot order; restarts +1 at most. **r4 (P23):** the single-tenant step at idx:931-938 becomes a classifier — a connection-class failure waits and retries; a `SingleTenantViolation` keeps the hard exit.

**PL-6 Loops (objective 6; §8):** catches on the cycle `setInterval` :1564, the opening `setInterval` :1330 and the event-bus listeners; the :1923 log write made best-effort; terminating catches on idx :746-750 and :1185-1191; and a process-level `unhandledRejection` backstop (log plus a file `addAlert`), the handler already on record at `MULTI_ASSET_VTS_EXPANSION_PLAN.md:649`. With a handler installed the process no longer exits on an unhandled rejection (the Node default), so that behaviour change goes to Step 4 review explicitly. M-2 reported as NOT FOUND.

**PL-7 Mutual exclusion (§2):** **primary control — a writer-level guard:** `updateClosedTrade` (`storage.ts:3373-3379`) gains `isNull(closedAt)` and a mode fence in its WHERE and returns the rows booked; 0 means already closed, so no double booking. Callers read before the first edit: aee:5627, aee:2543, `active-engine-service.ts:560`, and aee:2204 (an entry-fill stamp on an open record, which the guard must not break). **Defence in depth:** a **module-level** per-position close latch, keyed by position, because `ActivePortfolioManager` is constructed at three sites (`active-engine-service.ts:851`, :935, :1695) and path 11 is a module-level function — an instance field would not cover them. One mode gate replaces "take every latch": per-position acquisitions take it shared, the bulk close (path 8) takes it exclusive, built on the :907 permit/`isQuiescent` and the :911 lock. Langston searched: zero close writers under `scripts/` or `server/scripts/`. Paths 8 and 11 have zero bookings all-time: their complexity stays minimal and no silence is cited for them. Path 11's overlap with a cycle is read first (§2). Outside it: path 10 (a different, empty table, P18) and the P20 bulk deletes (homed at #1174).

**PL-8 Plan row 59g4a (objective 7):** updated by hand in `SPRINT_TO_LIVE_PLAN.md` (the checker does not cover it).

**PL-9 Governance folds (Step 10, scope §3):** SIM §6.5 TEC, B79.TEC incl. `:1624`, registry `:67` (charter `:71`) with the §9 state list, §6.1 `:831-840`; System Manual §3.4/§3.5, B72, §17.5 plus a new outage-posture statement (the silence in §1 source 4). **r4 adds:** correct SM:7681/:7699 and SIM:1010-1012 (P23), SM:141/:7521 and SIM:832/:1011 line counts (P24), retire or re-cite SIM:157/:158 and re-cite SIM:406 (P25), add SIM entries for `db-reachability-probe`, `updateClosedTrade`, `resetActiveEngineTables` and the close latch, and annotate RUNNING_ISSUES #126 with the X1b path (P31).

**PL-10 Staging exercise — proposal to Kyle, not assumed:** the outage legs are labelled **PROVEN IN TEST, NOT OBSERVED ON STAGING** unless Kyle approves a controlled exercise (block the database port from the app for ~3 minutes in a quiet window with paper positions open). Proposed through PM after Step 4.

## Observation window (DEPLOY_WINDOWS, filed in this commit)
ONE open row, owner `cc-b`, until "deploy + up to 21 days of normal operation". Pre-registered in its `detail`: **1(b)** 24 h with zero `SETTINGS_STALE` refusals on normal settings (plus a control: the stage is reachable in test) — the zero means "did not misfire", never proof; **2(b)** closes by class and reason against the 14-day baseline (crypto 74: stop 46 / target 14 / never_filled 13 / trailing 1; xStock 247: stop 151 / target 54 / never_filled 42) — admissible reasons = the ten-member `TradeCloseReason` union; stop share computed over exit-monitor reasons only (crypto stop 46 of 61; xStock 151 of 205); FAIL = a reason outside the union, or stop share |z| ≥ 1.96; operator reasons (manual_stop, reset, hard_reset, engine_stop_cleanup, guardrail) and never_filled are reported, never FAIL; fewer than 30 exit-monitor closes in a class = UNDER-POPULATED (Langston C1); **3(b)** `TEC_STALE_FAIL_CLOSED` count unchanged; **5(b)** boot order unchanged, restarts +1.

## Fresh-reader record
REVIEWER r1: claim-only · three claims (no rejection handlers in server/; no lock between the exit cycle and other close paths, crypto close unguarded; settings cache serves stale with no accessor) · "what other states are consistent?" · HIT ×3 · re-derived y at `c52a79882`. Changed: an eleventh exit entry point added (engine-stop reconciler, `active-engine-service.ts:421`/:560); the check-then-act re-read at aee:4900-4904 stated; "stale served indefinitely" narrowed to "no cutoff, log-only warning past 5 min"; the sibling-writer line now lists `updateClosedTrade`'s callers. Claim A unchanged (control: `process.on` signal handlers found at `server/index.ts:1749-1750`); limit stated by the reader: only `server/` searched.
REVIEWER r2: object at `d4b16028e` · "what other states are consistent?" over §2 and the census lines · HIT ×3 (+1 minor) · re-derived y at `c52a79882`. Changed: paths 4 and 5 re-cited to `active-engine-service.ts` and folded into path 11 (count eleven → nine distinct, P17); path 10 is live-reachable, not dead, and writes the empty legacy `trades` table (P18, measured with a control); the two paper pending-maker transitions added as close writers; bare filenames qualified (minor). One r2 lead **not** confirmed: the crypto transition does take `FOR UPDATE` (`storage.ts:3526-3542`). Added from my own re-read: the async settings loader throws on DB failure (PL-1 note).
REVIEWER r3: object at `3a41a9cb4` · "what other states are consistent?" over §0, §2, §11 line 4, PL-1, PL-2, PL-7 · HIT ×4 (+12 minor) · re-derived y at `c52a79882`. Changed: path 11 also deletes the xStock position (P19); the hard reset is a fifth `closed_trades` writer, cited in full (path 8); three bulk deletes exit without a close, cross-referenced to #1174 (P20); the latch is module-level with a mode-wide form for path 8 (PL-7); P17 restated as nine triggers over four close routines. Minor: P6, P8, P10, P12 re-cited; path 2's per-class locks; path 4 split by class; the xStock lock cite; PL-2 adds :2599. Not taken: the reader's item 11 (`monitorActiveTrades` has no reference in `server/` outside its definition). Cap reached (three rounds): the r3 corrections are unreviewed and go to Langston as such.
LANGSTON Step 2 (fourth read; first of the r3 corrections): PROCEED `1578822047759474800` at `850630209`; conditions C1–C5 folded in this commit.
r4 (KD-200): the SIM and System Manual re-read per component, G1-G3, and Langston's 18:39Z (a)/(b)/(c) — §13. REVIEWER records for r4 are in §13.7.

---

## 13. AMENDMENT r4 (KD-200, KD-198) — at `2544aafb6`

KD-200: *"A pre-audit that did not re-read the System Manual or read the System Impact Map for each affected component has not followed the audit skill… NEW amends the pre-audit with what changed (or 'no change' with the evidence), and Langston re-checks the amendment."* Langston 18:39Z (`1578843156915691521`) set the re-check: (a) the alert emitter shown reachable with the database down; (b) each X1b life clause names a write or clear site, and "stays small" is a bound; (c) the SIM registry read per component, the SM re-read against the chapters those components live in, the three gaps, and quoted evidence for every "no change".

### 13.1 SIM, per affected component (@2544)
| component | SIM line | what it says | verdict |
|---|---|---|---|
| aee (paper engine) | §6.1 :831-832 | "Paper Execution Engine — PRIMARY"; "`server/services/active-execution-engine.ts` (~2,308 lines)" | role current; **the :832 line count is stale (8,514), P24** (r6, Langston C1); no outage posture — fold (PL-9) |
| TEC | §6.5 :866, :1624 | `primeTECConfig` boot, retry 2s/4s/8s, hard-fail per class | current; outage path not described — fold |
| boot (idx) | §9.2 :1010-1012 | "~1,260 lines … Only hard-stop: single-tenant DB invariant" | **WRONG** (P23, P24) |
| trading bootstrap | §9.4 :1022 | bootstrap sequence | no change needed; :891→:1022 drift is #1053's |
| alert emitter | :1100 | `addAlert()` → `system-alerts.jsonl` → per-turn check + Discord | **current** — and it is the file path PL-2 relies on (§13.3) |
| process | :1485 | PM2 single `dawntrader` process | current; restarts +1 at most under PL-5 |
| universe file cache | :1855 | `writeFileCache` EACCES per #126 | current; the reason X1b does not go under `/var/lib` (P31) |
| close writers | :406 | "SIX CLOSE PATHS WRITE `closed_trades`" | counts writers, not entry points; cites stale (P25) |
| S1 / S1-lock | :157 / :158 | global portfolio manager; sim operation lock + busy flag at active-engine-service.ts:44-61 | **STALE** — zero hits in `server/`, control positive (P25) |
| reachability probe · `updateClosedTrade` · `resetActiveEngineTables` | — | **zero SIM hits** | gap — add at Step 10 |

### 13.2 System Manual, re-read against the chapters those components live in (@2544)
| chapter | line | says | verdict |
|---|---|---|---|
| component table | :141 | aee "~2,308 lines" | stale count (8,514) — P24 |
| §3.4 Monitoring Cycle | :4963 | the cycle | silent on an outage — fold |
| §3.5 `checkOpenPositions()` | :4975 | exit evaluation | silent on an outage — fold; PL-2 lives here |
| resume | :4386 | "`mode='continue'` … an outage never blocks resume" | **consistent** with PL-5 (resume needs no exchange; it does need the DB, which PL-5 waits for) |
| lifecycle | :7521 | idx "~1,260 lines" | stale count (1,751) — P24 |
| boot table row 27 | :7675 | single-tenant check `process.exit(1)` | accurate for that row |
| boot | :7681, :7699 | "the only startup step that causes a hard crash" / "the only hard-crash invariant" | **FALSE** — P23 |
| §17.5 boot disposition | :8113 | engine boot disposition and out-of-process liveness | consistent; PL-5 confirms resume through it |
| B72 | :12411 | b72-warmup before `bootOrchestrator.initialize()` | consistent; PL-5 keeps the boot order |

### 13.3 Langston (a) — the alert emitter is reachable with the database down
Path: a tick with no real price → `_recordPriceSkip` (aee:918) → threshold `getCachedNumberRequired('exit_integrity','max_consecutive_price_skips')` (aee:955; module-constants-service.ts:472 is synchronous and reads the cache only) → crossing aee:978-980 → `addAlert` aee:1011-1012. `system-alerts.ts` imports only `node:fs`, `node:path`, `node:crypto`, `system-alert-file-lock.mjs` and `watchdog-alert-store.mjs` (:42-46); those two import only `node:` modules and each other; `ALERTS_FILE` (:50) is a file path. **No database on the path.** Caveats, each a Step-4 flag: an unclassed position PAGES at once at aee:933-946 (critical `addAlert`, dedupe `position-stamp-missing-${mode}-${id}`), a second paging path rather than a silent return; the NOT_WARM grace returns at :961; the xStock cold-count hold returns at :977; `_priceSkipEscalated` is in memory, so a restart re-arms it; and an xStock streak that `joinsStandingRecord` (aee:1004-1007) joins the venue-quiet standing record (`_joinVenueQuietStanding` :1033) and does not page. **Question for Langston:** should the outage reason bypass that standing-record join, so an outage on xStocks pages?

### 13.4 Langston (b) — X1b's life, each clause with its site
| clause | site | note |
|---|---|---|
| written (first) | first PL-0 fire; positions from `checkOpenPositions` aee:2600 (read :2605) | new code at Step 3 |
| written (again) | each change to `outageHits` | whole overwrite, tmp + rename |
| holds | open, non-pending positions + their hits only | never appended |
| cleared | unlink after the recovery booking, against a re-verified read | new code |
| boot | load → re-verify → book or discard → unlink | before resume |
| no outage | never written; does not exist | KD-198 "stays small" |
| bound | rows ≤ open ≤ `floor(100 / effectivePositionPct)` (active-position-sizing.ts:59-60), enforced at aee:6081/:6096 @`96b8af8b9` (:6103 onward @`906b922de`, which shifted aee by the latch) on `modeSettings.maxOpenTrades` — **the same number only because `guardrail-settings.ts:305` sets `maxOpenTrades: deriveSlotCount(resolveEffectivePositionPct(...))`** (r5, Langston's missing link); open only at :7742 (plus the `storage.ts:4398` implementation); 12-05: paper 20/20, live 3/0. **Scope of the bound (r6, Langston C2): a per-pass read-then-act, not a transactional invariant** — `openSlots` is computed once (aee:6096 @`96b8af8b9`), decremented in the loop (:6211), and the insert is a separate await (:7742) with no transaction spanning the decision; a concurrent opener can overshoot by a row or two. "Stays small" holds; this is never to be cited as a proven cap | ≤ ~24 KB (INFERENCE) |
| residual | no copy before the first write, or for an outage that began while down; lowered slot setting | stated, not solved |

### 13.5 The three gaps PM sent (G1-G3)
**G1 git history** (`git log -S`, not path-limited): `updateClosedTrade` 41 commits, first `1c5c8839f`; `maybeWarnStaleServe` 8, first `d64cca40d`; `loadTrailingStates` 40, first `37041af27`; `XSTOCK_UNIVERSE_CACHE_PATH` 5, first `230348507`; `withBootRetry` 1, `d4b16028e` (this batch). Zero hits, each with a control that does hit: `waitForDatabase`, `unhandledRejection`, `SETTINGS_STALE`, `settings_max_age_ms`, `lastGoodPositions`, `outageHits`, `open-positions-outage`, `RESET_GATE_TIMEOUT` — all new names this batch introduces.
**G2 boot-exit census:** no change from §6 (:155) — quoted there with its exclusions.
**G3 census cannot-see lines:** `census --path` on aee reaches it from idx:597 through active-engine-service.ts:9, entry points :1330, :1436, :1503, :1564; its seven cannot-see lines are identical to §12; the `scripts/` line is added by hand (§12). `census --symbol updateClosedTrade` returned rc=2, so its callers were read by hand (PL-7: aee:5627, :2543, :2204; active-engine-service.ts:560, all at `c52a79882`).

### 13.6 Open question carried to Step 4
**r5 — the xStock standing-record join is ANSWERED (Langston `1578886313153663041`, read at `96b8af8b9`): no outage bypass.** The join (aee:1033-1071 @`96b8af8b9`) runs with the database down — `addAlert` + `mergeAlertMetadata`, an in-memory count (`equity-spot-archiver.ts:253-259`), cached sync config reads and pure verdict functions. A new reason already falls to family `'other'` (`venue-quiet-alerting.ts:81-85`), which never joins (:94, :95, :102), so an outage reason pages on its own and vetoes a mixed streak's join. **Step-3 obligation, negative:** the new outage reason is NOT added to `isQuietMarketReason` (:68-70) or `isBookStateHoldReason` (:76-78); a fence test asserts `reasonFamilyOf('<new reason>') === 'other'` and the join false on `closed`. Folded into the work in hand (disposition 1).
Still carried: PL-6 no-exit backstop; path-11 overlap; the `resolvedConstants` census; the reset gate covers the DB step only (P29); the latch is not re-entrant; `_dropUnfilledMaker` generic arm; `dropPendingMakerOnFlatten` is unlatched; operation queue vs gate; `CircuitBreaker` ×2; NOT_WARM_GRACE_MS; lowered slot setting; the X1b no-copy residual; `halt_resume_gap` after 5 minutes; the X1b path (#126).

### 13.7 Fresh-reader record (r4)
REVIEWER r4-1: claim-only · "what other states are consistent?" over four claims (emitter DB-free; idx:931 exits on a connection failure; the slot bound; no `unhandledRejection` handler) · HIT ×4 leads (xStock helpers on the escalation path unread; the SINGLE_TENANT early return; :1342 is not the gate and the count is non-atomic; `uncaughtException` unsearched) · re-derived y at `2544aafb6`. Changed: the caveats in §13.3; the gate re-cited (P30); the classifier in PL-5.
REVIEWER r4-2: object (§13.1-13.7 at the working file) · "what other states are consistent?" over five claims · HIT ×4 leads (aee:933 PAGES at once, critical `addAlert`, dedupe `position-stamp-missing-${mode}-${id}` — not a silent return; a disk fault is the emitter's only failure mode; a hang-without-throw is bounded by the pool's 10 s connect timeout; the slot bound is non-atomic, already P30) · re-derived y at `2544aafb6`. Changed: the §13.3 caveat; §13.8 added.
REVIEWER r4-3: object (§13.8 at the working file, against `2544aafb6`) · "what other states are consistent?" over the boot-exit lines, the DB-free rows, the uncaught-throw claim and the commit quotes · HIT ×5 leads (:937 is the single-tenant catch and reads the DB; :602 is caught and logs only; the first DB read is :65, not :102; :87 is reached only after the :65 read fails; :293 rethrow unlisted), commit subjects and PM2 bounds matched · re-derived y at `2544aafb6` (idx:60-105, :280-296, :590-615, :925-948; invariants.ts:24; cron-occurrence-runner.ts:1023-1056; rate-limiter-reset.ts) · Changed: item-4 table rows :87/:102/:289/:602/:609/:937, PL-5 wait moved before idx:63 (P33), the SIM boot row. Reader did NOT cover :543/:711/:719/:1021 (already UNAUDITED) or the ledger control; round cap reached, carried to Langston as-is.

### 13.8 PM's 17:25Z workflow-02 check — five items (@2544)
PM Claude listed five audit-skill items not visibly met at `3a05968ee`. Each is answered here, at `2544aafb6`.

**Item 1 — System Manual re-read at Step 2.** Met by §13.2 (re-read against each affected component's chapter, at the ref, with a verdict per row).

**Item 2 — per-component SIM pass (the skill's five questions).**
| component (SIM) | upstream feeders | downstream consumers | shared state | background execution | blast radius in an outage |
|---|---|---|---|---|---|
| settings cache, `module-constants-service` (SIM :187, :1960, :1737, :3972) | `module_constants` rows | every sync reader: TEC, aee (:955 skip threshold), RTB cadence idx:502-511, the B72 DBS routing guards | per-module in-memory cache + `lastRefreshedAt`; "the shared-in-memory-state change EVERY module_constants consumer inherits" (SIM :187) | 60 s refresher; swap-on-success, a failed refresh keeps the previous entry (P19-B8.1, `111b9d349`) | sync readers keep serving (stale; `[STALE_SERVE]` past 5 min); async `loadModule` throws; boot refuses a cold cache. PL-1 adds the age stage `SETTINGS_STALE` (360000 ms) |
| boot sequence, `server/index.ts` (SIM §9.2; process row :1485) | the DB at idx:65 (universe, falls back), :102 (cron job lock), :289 (B72 warm), :335 (TEC prime), :602, :703, :707, :934 (single-tenant) | `server.listen`; PM2 | the warmed caches above; TEC `tecBootstrap.ready` | none until listen; then every starter | today an outage at boot exits (§6); PL-5 waits instead; item 4 below dispositions every exit |
| close writers (SIM :406; §2 paths) | engine cycle, never-filled drop, operator closes, stop-flow orphan step, hard reset | `closed_trades`, `active_trade_logs`, the position delete | the position row; the trade record | engine cycle; operator queue | a second booking of one record (fixed by PL-7 layer 1, `387038894`); two closes of one position interleaving (PL-7 layer 2) |
| depth source (SIM :84, :368, :412, :444, :1152, :1154) | crypto: in-memory books (`bookUpdatedAt`); xStock: the DB at `depth-source.ts:129-137` | the close prologue `getDepthSnapshot` (aee:5041); xStock `_evaluateOpenDepthGate` | (a) `bookUpdatedAt` Map, (b) `_gateBlocks`, (c) `depth-gate-config.ts` `_cache` per-class fail-closed — all mode-invariant (SIM :84) | the WS adapter | crypto unaffected; xStock depth read fails, so the close refuses and the position stays open and watched (KD-198(2)) |
| `rtb-metrics-service` (SIM :168, S16; :102, :132, :671, :839, :853) | the open path's attempt/blocked/opened/failed calls | Filter Diagnostics, the I3 invariant | one global in-memory counter set, mode-invariant | none | in-memory only; no DB write, so an outage changes no counter except through `recordOpenFailed` on an open that fails (P6) |

**Item 3 — fresh provenance for components first surfaced at Step 2** (`git log -S <symbol> --reverse`, not path-limited, at the ref):
- `prefetchModule` (the async settings loader's sync side): 45 commits; introduced `924a7c18b` 2026-05-05, "B72 Step 3 Commit A — DBS routing guards group migration", whose body says: "Add sync-read API to module-constants-service.ts (prefetchModule, getCachedConstant, getCachedNumberRequired) + 60s background refresher. Hard-fail on cold cache / missing row / non-numeric value." and "Re-throws on failure: server refuses to start if sync-read modules cannot warm." Disposition (2): the boot refusal stays; PL-5 waits for the DB before it.
- `reconcileIncompleteTrades` (path 11): 25 commits; first `0dcc22b2e` 2025-12-07, "Improve trade status consistency and metrics accuracy after engine stop" — Replit-era, it attached a 267-line directive under `attached_assets/`, so it predates governance. `bridge/canonical/` consulted (`git grep -i` for the symbol, "incomplete trade" and "reconcil" at the ref): no coverage of this component — the only hits are balance reconciliation (`DawnTrader_System_Invariants_Design_Guarantees.md:130`), a different thing; that absence is itself the finding. Intent beyond the commit subject is INFERRED-FROM-CODE; the overlap with PL-7 is carried to Step 4 (§13.6).
- `closeOpenTradesForHardReset` (hard-reset bulk close): 6 commits; first `78d85f5d6` 2026-10-07, "B-LOSS-WINDOW-OPERATOR-CLOSES Step-3: the kill switch's loss window starts no earlier than the last operator re-anchor (#1154)". `resetActiveEngineTables`: 2 commits; first `2d8635ed6` 2026-11-26, "B-XSTOCK-BID-TRIGGER-RELAND #961 promote reviewed paper writer and reset corrections". Disposition (1); PL-7 layer 2 gates it exclusive.
- `updateClosedTrade` (crypto close writer without the guard): 41 commits; first under this name `1c5c8839f` 2026-07-03, "P19-B-RENAME W3-B1: paper_sim_trades -> closed_trades" (a rename; the original predates it). Disposition (1)-with-a-gap, fixed by PL-7 layer 1.
- The citation PM found: §1 cited a "§5.3" that does not exist. Corrected to §5.1 (the close prologue and its writers).

**Item 4 — every boot exit, planned or marked.** No `unhandledRejection` or `uncaughtException` handler exists in `server/` or `shared/` (`git grep` at the ref; positive control: `SIGTERM` found in idx). On Node 20 (Dockerfile :13/:26/:42; staging `v20.20.0`) an uncaught throw in the boot function at idx:271-1751 ends the process with code 1, so every uncaught boot step is an exit too.
| idx | step | DB? | disposition |
|---|---|---|---|
| :45, :54 | null-reason-tracker smoke test | no | no change — bundle integrity, not reachability |
| :87 | universe, five fallback layers exhausted | reached only AFTER the DB read at :65 (`initializeFromDB`) fails AND the file cache (:81) and bootstrap (:84) both miss | no change to the exit; but an outage alone lands the universe on the file cache, so PL-5's wait moves before :63 (P33) |
| :102 | `registerXstockUniverseCron` → `prepareJob` takes a DB job lock (cron-occurrence-runner.ts:1046) and rethrows (:1056); no try at idx | yes | PL-5: `withBootRetry` around it |
| :289 / :293 | B72 warm; its catch rethrows at :293 (`throw b72Err`), so a failure is an uncaught exit | yes | PL-5: `withBootRetry` around :289 |
| :602 | `resumeActiveEngines()` — **NOT an exit:** its catch (:603-605) only logs "Reset failed" and boot continues with the paper session NOT resumed | yes | PL-5: `withBootRetry` around it, because the failure today is silent, not a crash |
| :609 | `resetRateLimiter` — returns at once in production; its DB write is in a swallowing catch | non-production only | no change |
| :335 | `primeTECConfig` (retries inside) | yes | covered by the PL-5 precondition; a drop after the wait exits through the existing retry, PM2 restarts into the wait |
| :347 | `loadTrailingStates` import | no (file) | no change |
| :511 | RTB cadence `getCachedNumberRequired` ×4 classes | cache only | depends on :289 warm, which PL-5 wraps; no change |
| :699, :703, :707 | `seedEthicalPrinciples`, `syncAllUsers`, `initializePortfolioState` (reads `portfolio_state`), all uncaught | yes | covered by the PL-5 precondition; a drop in between exits, PM2 restarts into the wait. Named, not wrapped. **Step-4 flag** whether to wrap |
| :543 | `registerRoutes` — r5: its registration-time body (routes.ts:364 to :9670) has two top-level awaits, both dynamic imports (`./services/context-bridge` :376, `./core/diagnostics/trace_service.js` :7202) whose module init is constructors only (context-bridge.ts:68-74 starts an hourly `setInterval` at :399-403; trace_service.ts:53-55 creates a log directory) | no DB at registration | no change |
| :711 | `bootstrapTradingServices` — r5: **swallows its own DB error** (trading-bootstrap.ts:51-74: the per-mode `storage.getSystemContext(mode)` :52 sits in a catch that only logs, :72-74, and `bootstrapped = true` :77 is set regardless). Not a silent non-start: the TCL watchdog it starts (:65) is also started by the engine's own start (aee:1504, `setEngineStartTime` :1499, both @`906b922de`), reached through `resumeActiveEngines` at :602, which PL-5 wraps; a swallowed read loses only the second, redundant start | yes, swallowed | no change; the swallow is covered by PL-5 at :602 |
| :719 | `contextLoader.initialize` — r5: its catch logs and **rethrows** (context-loader.ts:35-44; the one DB read is `storage.getAllUsers()` in `persistRecords` :292) | yes | uncaught exit, PM2 restarts into the wait; no change |
| :937 | the single-tenant check's catch (:931-938); `assertSingleTenantDB` reads the DB (`db.execute`, invariants.ts:24) | yes | PL-5 turns it into the classifier (connection-class → wait and retry; `SingleTenantViolation` → exit) |
| :944 | EADDRINUSE | no | no change |
| :1007 | AssetClassInstances pre-warm — r5 (Langston): explicit `process.exit(1)` in its catch | — | exit, PM2 restarts into the wait; no change |
| :1021 | `xstockSpotScanner.start()` — r5 (Langston): explicit `process.exit(1)` in its catch | — | exit, PM2 restarts into the wait; no change |
| :1732, :1745 | graceful shutdown (0) / shutdown error (1) | — | no change |
The bound on restarts: PM2 `max_restarts` 10, `min_uptime` 30 s, `restart_delay` 5 s. A restart only counts toward the 10 if the process lived under 30 s; a process that waits in `waitForDatabase` for 30 s or more is stable. So unstable restarts need the database to flap faster than about 35 s, ten times in a row.
**Flapping boundary, stated (Langston Step-4 Gate A flag 6):** PL-5 removes the restart spend for a database that is DOWN, not for one that FLAPS. A boot that passes `waitForDatabase`, then crashes on a drop inside its first 30 s (a step outside `withBootRetry`, e.g. :699-:707 above), is an unstable restart and counts toward the 10. Ten such crashes in a row and PM2 gives up exactly as before this batch; the liveness watchdog then pages (~10 min).

**Item 5 — census "cannot see" lines, the ledger search, owners.**
- `census.mjs --symbol resolveTECConfig`: declared `trailing-exit-controller.ts:338`; 25 uses in 4 files; reached from idx:963 → `vts-runner.ts:65` and idx:591; entry `setInterval` tec:231. Cannot see (the aid's standing list, quoted in §12 for the idx run, applies verbatim): value-list agreement, literal copies, properties and fields, sibling producers, meaning, error paths, library behaviour, and `scripts/` (not stated by the tool).
- `census.mjs --path server/services/active-execution-engine.ts`: the same seven printed lines as §12, plus the `scripts/` exclusion written in by hand.
- Ledger search for the crypto close guard (`RUNNING_ISSUES`, `BATCH_CATALOG`, `CHANGES_AND_FIXES`, completion reports, by symbol `updateClosedTrade` and by "closed_at IS NULL"): no prior guard and no decision against one. Positive control (`git grep` at the ref, the three ledgers): four hits — CHANGES_AND_FIXES :294 and RUNNING_ISSUES :2088, :2187, :3247 — so the instrument sees the symbol; :2088 and :2187 list `updateClosedTrade`'s discarded return row as unreachable state, and none records a guard or a decision against one. DISPOSITION: (1) folded into this batch as PL-7 layer 1, `387038894`.
- Owners of the new runtime state, all cc-b: `lastGoodPositions`, `outageHits`, the X1b file, the close latch (mode gates + position tails), the settings-age stage.


**PL-7 layer 2** (the close latch): cleared by Langston's r4 PROCEED (`1578886313153663041`), committed `906b922de`.

### 13.9 r5 — Langston's r4 PROCEED folded
- (a), (b), (c) CONFIRMED at `96b8af8b9`; (b)'s missing link `guardrail-settings.ts:305` is now in the §13.4 bound row.
- §13.6 answered: no bypass; the negative obligation and its fence are Step-3 work (§13.6).
- The UNAUDITED five are closed in the item-4 table: none can be a silent non-start. The one internal swallow (`bootstrapTradingServices`) loses only a redundant second start of the TCL watchdog.
- **Out-of-scope observation, disposition 4 (review at Step 4):** the TCL watchdog has two boot starters (aee:1504 @`906b922de` via idx:602, and trading-bootstrap.ts:65 via :711), and `start()` is not a no-op on a second call — it resets activation state and the failsafe clock (tcl_watchdog.ts:79-92). The two starters are already named in `RTB_REFRESH_AUDIT_2026-07-18.md:22`. Its effect today is a failsafe clock moved later by the seconds between :602 and :711. Carried to Langston to say whether it is already homed; a new row would need Kyle's agreement.


### 13.10 r6 — Langston's round-2 reply folded (`1578888214897496217`, 21:38Z, answering the 20:26Z re-poke)
PROCEED on (a), (b), (c) again; three conditions, all folded here or carried into Step 3:
- **C1:** SIM:832 carries the same stale `~2,308` as SM:141; added to P24, the §13.1 aee row and PL-9.
- **C2:** the bound's scope is stated in the §13.4 bound row (per-pass read-then-act, not transactional). Correction to the record: the r4-1 and r4-2 lines attribute the non-atomic caveat to P30, which carries only the re-cite; the caveat now lives in the bound row itself.
- **C3 (Step-3 obligation, naming):** PL-1's refusal is keyed on settings AGE, so it cannot tell a database outage from our own stall. ⇒ the `SETTINGS_STALE` copy and the X1b file must say "settings older than the ceiling" and "positions not checked" — never assert the database is down. Same rule as the aee price-skip comment block (aee:905-918).
- Withdrawn: the dispatch line "with the database down that join cannot run" — the whole join path is database-free (Langston, (a)); §13.6 r5 already states it correctly.

---

## PLAIN-LANGUAGE SUMMARY

**What the audit found.** When the database drops out today, the engine stops watching open positions altogether: every cycle starts by asking the database for the list of positions, and the TEC refuses to work once its settings are five minutes old. On November 16 the database was gone for an hour, no position was closed, and nine positions sat unwatched; the xStock ones did not cross a stop or target in that hour, and for the two crypto ones we cannot tell, because the price history for that hour was also lost. Opening new trades has the opposite problem — it carries on using settings of any age.

**The plan.** Stop new trades when the settings are stale; keep watching held positions from the last list the engine saw, against the stop and the original target, which need no settings at all; when a stop or target is hit, write down what was seen and book it once the database is back; let the server wait for the database at start-up instead of crashing in a loop. Kyle has decided both open pieces (KD-198): the list is kept on disk only during an outage, and a stop or target counts as hit only on a real price — with none, the position stays open and watched and an alert fires.
