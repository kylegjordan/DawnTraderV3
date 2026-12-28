# OBJ-4 CONTRACT + CLEARED throws, chunk T2, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_T2_READER_A.md`; started on brief r2, rows follow r3), then B blind from the site on brief r3 (`OBJ4_T2_READER_B.md`, its own diff appended). OLD settled each difference at the code (Langston r4 (c)); the losing reading is kept verbatim. For every AGREE row the paths and evidence are reader A's row, which B matched; the chain legends (R, K, O and the rest) are in reader A's file.

**No verdict disagreement.** Four rows differ below the verdict: one hop (U32), two path lists (U41, U47), one absorber kind (U42). Each settled at the pin; none changes a verdict.

| id | site | kind | settled verdict | absorber kinds / note | readers | losing reading (verbatim) |
|---|---|---|---|---|---|---|
| U21 | asset_classes/xstock_spot/availability-aggregator.ts:635 | CONTRACT (ordering invariant) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U22 | same file:640 | CONTRACT (invariant) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U23 | same file:654 | CONTRACT (must-not-happen ordering) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U24 | asset_classes/xstock_spot/book-state-ring-boot.ts:22 | CONTRACT (fail-closed time budget) | ABSORBED | boot | AGREE |  |
| U26 | same file:76 | CONTRACT (must-commit) | ABSORBED | boot | AGREE |  |
| U27 | same file:94 | CONTRACT (lost claim) | ABSORBED | boot | AGREE |  |
| U29 | same file:109 | CONTRACT (fail-closed proof) | ABSORBED | boot | AGREE |  |
| U30 | asset_classes/xstock_spot/book-state-tracker.ts:767 | CONTRACT (must-not-happen) | ABSORBED | boot | AGREE |  |
| U32 | core/calculations/level-basis.ts:283 | CONTRACT (exhaustiveness) | **UNREACHED-ASSERTED / guard-unreachable (type-impossible): `role` is a literal at every call (`crypto-birth-levels.ts:53`, `:70`, `:156`, `:166-168`); the default arm is a `never` exhaustiveness check. 0 hops** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | in-app | AGREE on verdict; DIFFER one hop, ruled B | A: "absorbed by the catch at :7599 via :7598" (AEE:8109 placed in `processSignal`). OLD at the pin: AEE:8109 is inside `executeSimulatedTrade` (:7618-:9179), awaited at :9506 inside `processSignal`'s try, so catch :9509 absorbs first. |
| U34 | core/math/maker-taker-decision.ts:225 | CONTRACT (unsupported value) | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): `policy` in {maker_only, maker_preferred}: every caller takes it from `resolveFillPolicy` (`maker-taker-config.ts:83-93`), whose allowed set is enforced at `module-constants-service.ts:534`. 1 hop (2 via `fill-economics.ts:268` <- `ready_to_buy_service.ts:1227`)** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | in-app | AGREE |  |
| U35 | core/metrics/calibration-epoch.ts:68 | CONTRACT (required DB value) | ABSORBED | in-app | AGREE |  |
| U36 | core/rtb/ready_to_buy_service.ts:2784 | CONTRACT (required input) | **UNREACHED-ASSERTED / guard-unreachable (call-graph-today): mode, policy and EV valid: the sole caller (`signal-orchestrator.ts:1793`) builds the input from an admitted `applyMakerTakerFillPolicy` result (non-admitted returns `:1261-1298`), whose admitted arms set a literal mode and a finite EV (`maker-taker-decision.ts:209-246`); policy from `resolveFillPolicy` (`:1259`). 1 hop** (Corrected by `OBJ4_T13_GUARDPASS.md`; was ABSORBED) | in-app | AGREE |  |
| U38 | core/trading/level-build-config.ts:56 | CONTRACT (required DB rows) | NOT ABSORBED | boot exit | AGREE |  |
| U40 | exchanges/kraken/kraken-websocket-adapter.ts:350 | CONTRACT (required mapping absent) | ABSORBED | in-app | AGREE |  |
| U41 | exchanges/kraken/kraken.ts:102 | CONTRACT (fail-closed refusal) | ABSORBED | in-app, route, boot, script | AGREE on verdict; DIFFER paths, ruled A | B listed as caught paths `cost-metrics.ts:60`, `active-portfolio-manager.ts:610`, `risk-concentration.ts:302`, `strategy-features.ts:134,:331`, `trading-engine.ts:711`, `reb-2-14:488`, `stage-b-validator.ts:102`; A excludes them as having no non-test caller. B, after opening A, confirmed A by name grep. (Q-L, `OBJ4_QL_SCORE.md`, 2026-12-26: 80 further caller references the walk returns and no reader cites, all re-read at the pin, all end caught; class unchanged.) |
| U42 | exchanges/kraken/kraken.ts:128 | CONTRACT (refusal during lockout) | ABSORBED | in-app, route | AGREE on verdict; DIFFER kinds, ruled B | A: "in-app, route, boot". OLD at the pin: the boot path `startup/portfolio-initializer.ts:33` reaches `makePrivateRequest` only through `getAccountBalance`, which returns stale cache or throws at KR:453-460 whenever `isLocked`; when unlocked, `checkRateLimitLockout` (:121-129) cannot throw. So `boot` rests on a static edge no run takes. |
| U44 | exchanges/kraken/kraken.ts:203 | CONTRACT (required config absent) | ABSORBED | in-app, route, boot | AGREE |  |
| U47 | exchanges/kraken/kraken.ts:315 | CONTRACT (required venue data absent) | ABSORBED | in-app, route, script | AGREE on verdict; DIFFER paths, ruled A | B listed `risk-concentration.ts:302`, `strategy-features.ts:331`, `stage-b-validator.ts:102`, `reb-2-14:488` as caught paths; unreached, as under U41. |
| U49 | exchanges/kraken/kraken.ts:459 | CONTRACT (no data to serve) | ABSORBED | route, in-app, boot | AGREE |  |

**Kind:** CONTRACT on all 19 by both readers.
**Counts:** ABSORBED 15 · NOT ABSORBED 1 (U38: `assertLevelBuildKnobsAtBoot` rethrows wrapped at `:62` to `startup/b72-warmup.ts:433` and `index.ts:312` `withBootRetry`, which rethrows a non-database error, so boot fails; a fail-closed boot check) · UNREACHED-ASSERTED 3 (U21-U23), all `/ no-catch`.
**Counts after the guard pass (`OBJ4_T13_GUARDPASS.md`, 2026-12-23):** ABSORBED 12 · NOT ABSORBED 1 (U38) · UNREACHED-ASSERTED 6: no-catch 3 (U21-U23), guard-unreachable 3 (U32, U34, U36). Total 19. The line above is the count as settled before the 13:39Z `guard-unreachable` field, kept as the record of that reading. **Guard-unreachable split (Langston `1585399406155407371` item 1, 2026-12-23):** type-impossible 1 (U32); call-graph-today 2 (U34, U36).
**Population for U21-U23 (r3), at the pin `8c8b46bf6`:** `git grep -n -w buildEligibleXstockWindowEvidence` over the whole tree returns four lines: its declaration `server/asset_classes/xstock_spot/availability-aggregator.ts:624` and three in one test file (`server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:27`, `:179`, `:258`); no other caller. Exact commands, raw output and the positive control are in the section "Reach for U21-U23" below. *(Dated note: the first search, OLD 2026-12-23 at the moving `origin/migration/aws-supabase` head, tests excluded, was recorded as "its declaration and evidence files only"; the pinned read above replaces it as the evidence.)* Non-import entry surfaces: the only script naming `availability-aggregator` is `scripts/b-new-34b-prewarm-snapshot.ts` (`:57` type import, `:439` dynamic import of `previewAvailableXstockOHLC`, not this function); none in `package.json`, PM2, Dockerfile, workflows or `comms-infra`. Asserted absence, with that search as its evidence.

**Compiler caller walk (supplied second, read after both readers):** `obj4_callwalk.mjs` at the pin over these 19 sites (`head 8c8b46bf6 program 1469 excluded 178`; sites 19, errors 0; node stops: expanded 73, SEEN 43, ANONYMOUS 8, NO REFERENCES 6, FINDREFS-ERROR 1). Diffed both ways:
- walk -> readers: 220 distinct non-test caller references; 160 cited by line in a reader file. The 60 uncited are all hops inside chains the readers settled: book-state ring boot internals and `book-state-ring-store.ts:386/:396` (= set R's `:385/:398` calls, one to two lines off); kraken.ts internal hops and `reb-2-12-test-harness.ts` call sites, entered only from `routes.ts` inside a try (route kind, already carried); `signal-orchestrator.ts` call sites above an absorbing catch (U32), plus one chain ending in a function with no references. None reaches a throw on a path without an absorbing catch, so none changes a verdict.
- readers -> walk: the walk stops short where the readers continued: `getCalibrationEpoch` (U35) is a FINDREFS-ERROR (stack overflow) and was walked by both readers (**re-walked under r5, 2026-12-23**, `walks/walk_U35.json`, 0 errors, diff `walks/walkdiff_U35.txt`: 41 distinct non-test caller references, 15 cited, 26 uncited. The 26: 5 on the excursion-record path (`excursion-job.ts:386`, `:408`, `:427`, `excursion-cron.ts:57`, and the interface member `excursion-job.ts:140`), whose only call of the job's `run` is `cron-occurrence-runner.ts:861`, inside the try whose catch `:868-871` records the failure and logs, which is absorbed; the interface members `cron-registry.ts:89` and `storage.ts:701`; and 19 that are other cron jobs' own `run` properties and their registration chains (`formula-auto-audit.ts:235`, `feed-integrity-auto-check.ts:321`/`:383`, `xstock-universe-cron.ts:51`, `xstock-qd-probe-cron.ts:86`, `crypto-universe-refresh-cron.ts:53`, `awareness-scheduler.ts:49`/`:69`, `passive-archive-bootstrap.ts:293`, `index.ts:113`/`:128`/`:803`/`:804`/`:1611`, `b-cron-missed-catchup-harness.ts:69`/`:117`/`:119`/`:124`/`:339`), which the compiler matches to the shared interface member and which do not call this job. ABSORBED stands); U40's caller is a field default (`precisionReader`, `kraken-websocket-adapter.ts:494`), which the walk cannot follow and both readers did; U36, U42 and U44-U49 stop at SEEN because an earlier site in the run expanded the same function. U21-U23: walk finds no non-test caller, matching the readers.

## Reach for U21-U23: exact commands and raw output (Langston 12:04Z, condition (c))

Run by OLD on 2026-12-23 in the checkout pinned at 8c8b46bf6, so a re-run is one command each. The population line above said "evidence files only" for the search at `origin/migration/aws-supabase`; at the pin the whole-tree hits are the declaration and one test file, no evidence file. The last command is the positive control: the same instrument finds the script's real dynamic import of this module (of a different function).

```
$ git -C <pin 8c8b46bf6 checkout> grep -n -w buildEligibleXstockWindowEvidence
server/asset_classes/xstock_spot/availability-aggregator.ts:624:export async function buildEligibleXstockWindowEvidence(
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:27:  buildEligibleXstockWindowEvidence,
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:179:    const exact = await buildEligibleXstockWindowEvidence([settled, forming]);
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:258:      buildEligibleXstockWindowEvidence([settled, forming]),
$ git grep -n -l availability-aggregator -- package.json 'ecosystem.config.*' Dockerfile .github comms-infra scripts
scripts/b-new-34b-prewarm-snapshot.ts
$ git grep -n -w buildEligibleXstockWindowEvidence -- scripts/b-new-34b-prewarm-snapshot.ts   # 0 lines expected
$ git grep -n -w previewAvailableXstockOHLC -- scripts   # positive control, same instrument
scripts/b-new-34b-prewarm-snapshot.ts:438:  const previewAvailableXstockOHLC = dryRun
scripts/b-new-34b-prewarm-snapshot.ts:439:    ? (await import('../server/asset_classes/xstock_spot/availability-aggregator.js')).previewAvailableXstockOHLC
scripts/b-new-34b-prewarm-snapshot.ts:469:          const preview = await previewAvailableXstockOHLC!(
```

**Conditions (a) and (b):** both T2 readers wrote the r3 field themselves (each file carries the `no-catch` / `latent-absorber` field on its unreached rows), so no field was added at settle from one reader's set, and no field difference needs attributing to a brief revision. Reader A started on r2 and its rows follow r3, as line 3 records.

## U41 and U47 exclusions: the per-function basis (Langston 12:23Z, record only)

The exclusions are per FUNCTION, not per module: each module below is live-imported in `server/` (positive control at the end: `riskConcentrationAnalyzer` is imported by `active-execution-engine.ts:2158` and used at `:2159`), but the function holding the excluded line has no non-test caller, directly or through the chain shown. Paths are under `server/`.

| excluded line | enclosing function | its callers at the pin (tests excluded) |
|---|---|---|
| `core/metrics/cost-metrics.ts:60` | `getCurrentSpread` (`:51`) | none: declaration and a doc comment (`:20`) only |
| `services/active-portfolio-manager.ts:610` | `refreshWatchlistData` (`:580`, private) | none: declaration only |
| `services/risk-concentration.ts:302` | `updateFromMarketData` (`:296`) | `:332`, `:337`, both in `startPeriodicUpdates` (`:327`), which has none (declaration and a comment `:317`) |
| `services/strategy-features.ts:134` | `calculateLiquidityFactor` (`:130`) | `:295`, in `applyStrategyFeatures` (`:283`), which has none |
| `services/strategy-features.ts:331` | `getHistoricalCandles` (`:324`) | `:50` in `checkTrend` (`:48`) and `:205` in `calculateVolatilityWeight` (`:198`); `checkTrend` is called at `:94`, `:100` in `confirmMultiTimeframe` (`:86`); `calculateVolatilityWeight` at `:296` and `confirmMultiTimeframe` at `:294`, both in `applyStrategyFeatures`, which has none. `strategy-engine.ts:6` imports `confirmMultiTimeframe` and never calls it. The `export` at `:367` has no importer outside tests |
| `services/trading-engine.ts:711` | `getCurrentPrice` (`:710`, private) | `:690` in `checkTradeExitConditions` (`:688`) <- `:684` in `monitorActiveTrades` (`:677`), which has none |
| `services/reb-2-14-historical-test.ts:488` | `validateMinHistoryDays` (`:475`) | none: declaration only |
| `services/stage-b-validator.ts:102` | `runHistoricReplay` (`:48`) | none: declaration only |

Exact commands and raw output, run by OLD on 2026-12-23 in the checkout pinned at 8c8b46bf6 (`git grep -w` matches `this.name(` and bare `name(` alike):

```
$ git grep -n -w getCurrentSpread -- server shared scripts ':!server/tests'
server/core/metrics/cost-metrics.ts:20: * - getCurrentSpread(): Fetches live spread from order book
server/core/metrics/cost-metrics.ts:51:export async function getCurrentSpread(symbol: string): Promise<number> {
$ git grep -n -w refreshWatchlistData -- server shared scripts ':!server/tests'
server/services/active-portfolio-manager.ts:580:  private async refreshWatchlistData(): Promise<void> {
$ git grep -n -w updateFromMarketData -- server shared scripts ':!server/tests'
server/services/risk-concentration.ts:296:  async updateFromMarketData(symbols: string[]): Promise<void> {
server/services/risk-concentration.ts:317:      // startPeriodicUpdates/updateFromMarketData); recalc the paper mode by default.
server/services/risk-concentration.ts:332:    this.updateFromMarketData(symbols).catch(err => {
server/services/risk-concentration.ts:337:      this.updateFromMarketData(symbols).catch(err => {
$ git grep -n -w startPeriodicUpdates -- server shared scripts ':!server/tests'
server/services/risk-concentration.ts:317:      // startPeriodicUpdates/updateFromMarketData); recalc the paper mode by default.
server/services/risk-concentration.ts:327:  startPeriodicUpdates(symbols: string[]): void {
$ git grep -n -w calculateLiquidityFactor -- server shared scripts ':!server/tests'
server/services/strategy-features.ts:130:export async function calculateLiquidityFactor(symbol: string): Promise<LiquidityFactorResult> {
server/services/strategy-features.ts:295:    calculateLiquidityFactor(symbol),
$ git grep -n -w getHistoricalCandles -- server shared scripts ':!server/tests'
server/services/strategy-features.ts:50:    const candles = await getHistoricalCandles(symbol, timeframe, 20);
server/services/strategy-features.ts:205:    const candles = await getHistoricalCandles(symbol, timeframe, 24);
server/services/strategy-features.ts:324:async function getHistoricalCandles(
server/services/strategy-features.ts:367:  getHistoricalCandles,
$ git grep -n -w checkTrend -- server shared scripts ':!server/tests'
server/services/strategy-features.ts:48:export async function checkTrend(symbol: string, timeframe: TimeFrame): Promise<TrendDirection> {
server/services/strategy-features.ts:94:  const primaryTrend = await checkTrend(symbol, primaryTf);
server/services/strategy-features.ts:100:    const secondaryTrend = await checkTrend(symbol, tf);
$ git grep -n -w calculateVolatilityWeight -- server shared scripts ':!server/tests'
server/services/strategy-features.ts:198:export async function calculateVolatilityWeight(
server/services/strategy-features.ts:296:    calculateVolatilityWeight(symbol, '1h'),
$ git grep -n -w confirmMultiTimeframe -- server shared scripts ':!server/tests'
server/services/strategy-engine.ts:6:import { confirmMultiTimeframe } from './strategy-features.js';
server/services/strategy-features.ts:86:export async function confirmMultiTimeframe(
server/services/strategy-features.ts:294:    confirmMultiTimeframe(symbol, primaryTimeframe),
$ git grep -n -w applyStrategyFeatures -- server shared scripts ':!server/tests'
server/services/strategy-features.ts:283:export async function applyStrategyFeatures(
$ git grep -n -w checkTradeExitConditions -- server shared scripts ':!server/tests'
server/services/trading-engine.ts:684:      await this.checkTradeExitConditions(trade);
server/services/trading-engine.ts:688:  private async checkTradeExitConditions(trade: Trade): Promise<void> {
$ git grep -n -w monitorActiveTrades -- server shared scripts ':!server/tests'
server/services/trading-engine.ts:677:  async monitorActiveTrades(): Promise<void> {
$ git grep -n -w validateMinHistoryDays -- server shared scripts ':!server/tests'
server/services/reb-2-14-historical-test.ts:475:  async validateMinHistoryDays(
$ git grep -n -w runHistoricReplay -- server shared scripts ':!server/tests'
server/services/stage-b-validator.ts:48:  async runHistoricReplay(userId: string, daysBack = 90): Promise<StageBResults> {
$ git grep -n -w getCurrentPrice -- server/services/trading-engine.ts
server/services/trading-engine.ts:690:      const currentPrice = await this.getCurrentPrice(trade.symbol);
server/services/trading-engine.ts:710:  private async getCurrentPrice(symbol: string): Promise<number> {
$ git grep -n -w riskConcentrationAnalyzer -- server ':!server/tests' | head -3   # positive control: the module IS live-imported
server/services/active-execution-engine.ts:2158:          const { riskConcentrationAnalyzer } = await import('./risk-concentration.js');
server/services/active-execution-engine.ts:2159:          riskConcentrationAnalyzer.recalculateScores(this.mode); // P19-B4b D5: per-mode scores
server/services/risk-concentration.ts:410:export const riskConcentrationAnalyzer = new RiskConcentrationAnalyzer();
```

