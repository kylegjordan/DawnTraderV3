# OBJ-2 class-A dominance check (commit 8c8b46bf6, all paths under server/)

Hypothesis: the row is missing (or the cache read throws) for the key the site asks for. C1 = same (module, constant) and same resolved key; C2 = E runs first on every path to S; C3 = E's failure does not continue on to S.

Count: DOMINATED-BY 0, BOOT-ONLY-BY 7, NOT DOMINATED 37 (44 rows).

**Settled by OLD Claude (2026-12-26), confirmed by Langston 1586432618881089704 (re-derived at the pin):** no row folds; the 7 BOOT-ONLY rows stay scored. The 36 NOT-DOMINATED verdicts other than the boot leg are the helper's, NOT RE-READ by me or Langston (RULED ON REPORTED FACT for any close that leans on "0 DOMINATED").

**Independent subset (Langston 1586440932478156802, his draw, `random.Random(103)`, stratified by the condition carrying each verdict):** A008 A009 A028 A030 A047 A096 A118 A119 A120 A200 A201 A202 A204, re-read at the pin: **13 of 13 confirmed, 0 verdicts moved**; the error direction tested was a false NOT-DOMINATED. RULED ON REPORTED FACT now comes off **14 of the 37** (these 13 plus A116); **the other 23 stay on it.** The write-up may say: *0 DOMINATED, independently re-read on a pre-registered stratified third of the non-boot set, all three condition types represented, 13/13 agreement*, and no more: a sample, not a census. Two strengthenings from that re-read: **A006-A009** fail C1 outright (`_XSTOCK_GK` at `eval-cycle.ts:114` is `assetClass: 'xstock_spot'`; the A214-A216 candidates read all-`*`), so that block never needed the path argument; **A200-A204** hold C1 because `PERP_UNIVERSE_MODULE` is `'passive_archive'` (`universe-loader.ts:504`).

## Can a row leave the cache after boot? (applies to every BOOT-ONLY)
Yes, on the next SUCCESSFUL refresh. All lines are `services/module-constants-service.ts` at the pin (byte-identical at 8c8b46bf6 and f62af1461). The background refresher `ensureBackgroundRefresher` (`:548-563`) runs a `setInterval` (`:552`) every `CACHE_TTL_MS` = 60 000 ms (`:51`) that calls `prefetchModule` for every cached module. `prefetchModule` (`:362-385`) reads the module from the database and replaces its whole row set with `cache.set` (`:378-382`), with no delete first, so a row deleted or re-keyed in the database is gone from the cache after the next successful read. A failed read is caught by the refresher's `.catch` (`:555-561`) and the previous entry keeps serving indefinitely (visible only through the stale-serve warning), so "within a minute" is the success-path bound only. `setConstant` also re-warms (`:612`, `await prefetchModule(moduleName)`), but that is a different leg: `prefetchModule` has no internal catch (`:362-385`) and `setConstant` (`:575-612`) has no `try`, so if the re-warm read fails after the upsert (`:582-609`) has committed, the write is durable, the cache keeps serving the old value until the next successful refresh, and the error reaches the caller. **The callers, by census at the pin** (`setConstant(` in non-test server/*.ts): four calls, all in `recomputeCryptoPerpUniverse` (`passive-archive/universe-loader.ts:655`, `:656`, `:679`, `:680`), which has two callers. (1) The monthly script `scripts/perpfeed-monthly-recompute.ts:56`: its `main().catch` logs `[perpfeed-recompute] failed:` and exits 1 (`:60-62`), so the operator is told the recompute failed while the rows up to that call are committed; the script's own cache dies with the process, so the stale-cache harm does not apply on this path (the app process refreshes its own cache). (2) The first-ever-start birth recompute (`universe-loader.ts:715-717`, inside `loadCryptoPerpUniverse`), whose error propagates out of the archiver's `start()` (`kraken-futures-archiver.ts:244`); the caller above that is NOT traced. A failure at `:655` also stops `:656`, `:679` and `:680`, a partial write; the restart path then finds the classified equity set absent and leaves the registries incomplete with a warning (`universe-loader.ts:727-733`), and finds no members and re-runs the birth recompute (`:715-717`). So the write-up states: a true write reported as a failure on the script path, plus a possible partial write that the next start detects; not a silent wrong value. That leg does not bear on dominance (it re-warms, it never drops a row) and is listed for the write-up. `invalidateModuleCache` only expires (`:297-300`). `clearModuleConstantsCache` (`:305`) has no non-test caller in server/.

## Table

| id | answer | dominating site | evidence for conditions 1-3 |
|---|---|---|---|
| A001 | NOT DOMINATED | - | C1 fails vs A028: key assetClass `crypto_spot` (asset_classes/crypto_spot/pattern-pool-filters.ts:31) against `xstock_spot` (asset_classes/xstock_spot/pattern-pool-filters.ts:43, `const _PATTERN_KEY = { exchange: '*', assetClass: 'xstock_spot', strategy: 'pattern', regime: '*' };`; corrected from `:42`, a blank line, Langston 1586440932478156802), so different rows. No consumer of the getter found (note 1). |
| A002 | NOT DOMINATED | - | Same as A001, vs A029. |
| A003 | NOT DOMINATED | - | C1 fails vs A030 (same two keys). Consumed through asset_classes/pattern-pool-dispatch.ts:75-77 at core/filters/signal_quality_evaluator.ts:499-500, one class per input. |
| A028 | NOT DOMINATED | - | C1 fails vs A001. No consumer of the getter found (note 1). |
| A029 | NOT DOMINATED | - | C1 fails vs A002. Same note. |
| A030 | NOT DOMINATED | - | C1 fails vs A003. |
| A006 | NOT DOMINATED | - | C2 fails: the chain is scanner.ts:947 -> evaluateXstockPairForVTS (eval-cycle.ts:331) -> :874. It does not pass signal-orchestrator.ts:1243, and no earlier read of pwin_floor was found in it. |
| A007 | NOT DOMINATED | - | Same C2 as A006 for pwin_ceiling (:875). The earlier sibling :874 reads a different constant (C1). |
| A008 | NOT DOMINATED | - | Same, di_pwin_factor (:876). |
| A009 | NOT DOMINATED | - | Same C2, flat_pwin_base xstock_spot key (:881-882). |
| A046 | NOT DOMINATED | - | C2 fails vs A214: the engine open (services/active-execution-engine.ts:7844) and the ranking path (core/rtb/ready_to_buy_service.ts:2405) evaluate a queued or promoted signal, not the call chain that ran signal-orchestrator.ts:1243. core/calculations/expectancy.ts:599 is the first pwin_floor read in evaluateTradeExpectancy. |
| A047 | NOT DOMINATED | - | Same C2 (expectancy.ts:612). |
| A048 | NOT DOMINATED | - | Same C2 (expectancy.ts:613). |
| A078 | NOT DOMINATED | - | C2 fails: refreshAndRank (ready_to_buy_service.ts:945) -> :1111 -> acquireRefreshedInputs (:720) -> :871. No earlier pwin_floor read found in that pass; getRankedSignals (:2430), which reaches :2405, is a separate entry point. |
| A079 | NOT DOMINATED | - | Same C2 (:872). |
| A080 | NOT DOMINATED | - | Same C2 (:873). |
| A081 | NOT DOMINATED | - | Same C2 (:874-875). |
| A116 | NOT DOMINATED | - | Two callers: engine (active-execution-engine.ts:8250 -> :2900) and refresh (ready_to_buy_service.ts:1222). Engine path: no earlier flat_pwin_base read (:7844 reads pwin/di only). Refresh path: A081 (:874) is earlier but C3 fails, its throw is caught (ready_to_buy_service.ts:894-896) and the pass continues to :1222; it is also skipped when `_mtInputs` is null (:847). |
| A118 | NOT DOMINATED | - | Engine path alone IS dominated by A046 (expectancy.ts:599 via active-execution-engine.ts:7844, unconditional in the same function before :8250, all-`*` key both; the throw goes to processSignal's catch at :9509-9516, which returns). Refresh path is not: A078 (:871) is caught at :894-896 and conditional on :847, and fill-econ-inputs.ts:45 is still reached from :1222. |
| A119 | NOT DOMINATED | - | As A118: engine path dominated by A047 (expectancy.ts:612); refresh path fails C3 (A079 caught). |
| A120 | NOT DOMINATED | - | As A118: engine path dominated by A048 (expectancy.ts:613); refresh path fails C3 (A080 caught). |
| A248 | NOT DOMINATED | - | C2 fails: the chain is services/vts-runner.ts:6121 -> generatePhase10Signal (:1634) -> :2222. No earlier pwin_floor read found in it; signal-orchestrator.ts:1243 and expectancy.ts:599 are not called from it. |
| A249 | NOT DOMINATED | - | Same C2 (:2223). |
| A250 | NOT DOMINATED | - | Same C2 (:2224). |
| A251 | NOT DOMINATED | - | Same C2 (:2227-2228). |
| A082 | NOT DOMINATED | - | None of A010, A052, A096, A099, A252, A253 runs before ready_to_buy_service.ts:1232 in the refresh pass. A052 runs after it (SQE `evaluate` :1291 -> signal_quality_evaluator.ts:530 -> :365). The others are in the VTS or engine chains. |
| A010 | NOT DOMINATED | - | C2 fails: xStock VTS chain (eval-cycle.ts:1155, taker only, :1148). No earlier read of this constant in it. |
| A052 | NOT DOMINATED | - | Generation path: no earlier entry_window read found. Refresh path: A082 is earlier but C3 fails, its throw is caught (ready_to_buy_service.ts:1241-1243, REPRICE_UNRESOLVED) and the SQE still runs; A082 also runs only when `_rpAsk.ok` (:1220). |
| A096 | NOT DOMINATED | - | C2 fails: _processPendingMaker (active-execution-engine.ts:2652, read :2739) acts on an already-resting position in a later cycle, including positions that survive a restart (restart survival is inferred). |
| A099 | NOT DOMINATED | - | C2 fails: executeSimulatedTrade (:8248). No earlier entry_window read in that function or in processSignal's call to it (:9506). |
| A252 | NOT DOMINATED | - | C2 fails: crypto VTS chain (vts-runner.ts:2539, taker only, :2530). No earlier read of this constant in it. |
| A253 | NOT DOMINATED | - | C2 fails vs A252 and A010: maybeOpenTwin reaches :5542 only for a taker twin (:5535), which needs `pendingMaker` true (core/trading/pending-maker-logic.ts:221-223). `pendingMaker` is set only on the maker arm (vts-runner.ts:2486-2515, eval-cycle.ts:1043-1093), where the taker-only reads A252 and A010 are skipped. |
| A015 | BOOT-ONLY-BY A261 (also A265) | startup/b72-warmup.ts:372 (also :394) | C1: all-`*` exchange, `xstock_spot` key in both (mark-staleness-config.ts:17; b72-warmup.ts:364). C2 at boot only: warm-up is awaited at index.ts:312, before bootOrchestrator.initialize (:440) and the engine resume (:628). C3: the loop rethrows (:373-378); index.ts:315-317 rethrows; withBootRetry re-runs only database-connection errors (startup/db-boot-wait.ts:114). |
| A017 | BOOT-ONLY-BY A261 (also A262) | b72-warmup.ts:372 (also :383) | floor_ms; C1-C3 as A015. |
| A018 | BOOT-ONLY-BY A261 (also A263) | b72-warmup.ts:372 (also :384) | cap_ms; as A015. |
| A019 | BOOT-ONLY-BY A261 (also A267) | b72-warmup.ts:372 (also :399) | sigma_refresh_after_ms; as A015. |
| A020 | BOOT-ONLY-BY A261 (also A264) | b72-warmup.ts:372 (also :390) | cold_mark_max_ms; as A015. |
| A022 | BOOT-ONLY-BY A261 (also A267) | b72-warmup.ts:372 (also :399) | sigma_refresh_after_ms; as A015. |
| A023 | BOOT-ONLY-BY A261 (also A266) | b72-warmup.ts:372 (also :398) | sigma_max_age_ms; as A015. |
| A200 | NOT DOMINATED | - | vs A275 (same constant and crypto_perp key, passive-archive-bootstrap.ts:219): C3 fails, `getConstant` returns undefined for a missing row (module-constants-service.ts:195) and the bootstrap continues (:220). C2 also fails: scripts/perpfeed-monthly-recompute.ts:56 reaches universe-loader.ts:692 without the bootstrap. A198 and A199 read other constants (C1). |
| A201 | NOT DOMINATED | - | vs A274 (passive-archive-bootstrap.ts:212): C3 fails (`?? 1000`, continues). C2 fails on the script path. A198 and A199: C1. |
| A202 | NOT DOMINATED | - | A199 reads the same constant but runs AFTER A202 (universe-loader.ts:714 -> :717 -> :673), C2 fails. A198 reads another constant. A274/A275 read other constants. |
| A204 | NOT DOMINATED | - | vs A198 (same constant, `classified`): C2 fails, :627 runs only on the birth recompute (:715-717). C3 also fails (undefined, continues). A199, A274, A275: C1. |
| A282 | NOT DOMINATED | - | vs A032: C1 holds only for xstock_spot with strategy `orb`. C2 holds on the xStock VTS path (eval-cycle.ts:529 precedes detect) but not on the orchestrator path (detectORB at signal-orchestrator.ts:3616; the gate at :933 runs after) or vts-runner.ts:1627. C3 fails: a missing row returns `true` (config/canonical-regime-strategy-map.ts:1247-1249) and continues to strategies/orb.ts:183. |

## Notes
1. A001, A002, A028, A029: searching server/*.ts (non-test) for `PATTERN_POOL_THRESHOLDS`, `XSTOCK_PATTERN_POOL_THRESHOLDS`, `RSI_MIN` and `RSI_MAX` showed only the definitions and unrelated strategy locals; the two files are re-exported by index.ts and config/pattern-filter-profile.ts. These sites look unreached. That is a search result (client/ and shared/ not searched), not proof.
2. The "throw" arm differs from the "missing row" arm in two places. `getCachedConstant` throws only on a cold module (module-constants-service.ts:372-376), which also fails every sibling read of that module. For A282, a throw at A032 would propagate and never reach orb.ts, while a missing row does not. For A200/A201, a database error at A274/A275 would stop the bootstrap before the archiver starts, but the script path remains. The answers above follow the missing-row arm.

## Not settled
- Whether any production state actually reaches the engine path only (A118-A120) was not measured; the split answer is from code.
- "No earlier read" statements rest on text searches of server/*.ts for the constant names and on the call-site searches for the enclosing functions. Dynamic or computed constant names would not be found (b72-warmup.ts:372 is one such loop and was found by reading).
- ~~A096 restart survival of pending positions is inferred, not read.~~ Struck (Langston 1586440932478156802): `_processPendingMaker` has one caller (`:4208`), inside the position loop gated on `state === 'pending'`, a later monitor pass, so C2 fails without the restart premise; restart survival is surplus, not a gap.
