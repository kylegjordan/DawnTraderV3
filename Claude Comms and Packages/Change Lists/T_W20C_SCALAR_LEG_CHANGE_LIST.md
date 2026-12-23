# T-W20C-SCALAR-LEG — STEP 3 CHANGE LIST (row 107, owner CC-B)

Scope `Scope Files/T_W20C_SCALAR_LEG_SCOPE.md`; pre-audit and plan `Scope Files/T_W20C_SCALAR_LEG_PRE_AUDIT.md` (Step 2 PROCEED, Langston `1585393449220177941`). Offline only: no extract runs until PM gives a slot.

## COMMITS SO FAR

| commit | what | plan item |
|---|---|---|
| `01759f693` | `server/scripts/w20c/`: `dt-sql-client.ts` (the governed read, exit handling, call budget), `build-window.ts` (reflog parse, one-build bound, horizon guard), `parity-stats.ts` (Clopper-Pearson lower bound, the k → n floors), `hash-leg.ts` (settled-window hash recompute and tally), `extract-sql.ts` (sample, cell count, coverage and bar queries); unit test `server/tests/unit/t-w20c-scalar-leg-harness-lib.test.ts` (34 cases) | P1, P1a, P8, OBJ-0, OBJ-1 |
| `7dc6e6ed3` | registered the client and its test with the KD-100 connection-marker register (`surface-baseline.json`, `typed-exclusions.json`) | P1 (CI) |

MISTAKE recorded on `7dc6e6ed3`: the pre-push validator was read by its last two lines only, so `01759f693` reached CI unregistered.

## P5 — THE LANE SETTINGS TRACE (done at `7dc6e6ed3`, server code unchanged from `6c5527cc1`)

**Question (pre-audit §4, P5):** which settings object reaches each lane's detector call, so the replay can use each lane's own.

**Every live detector call site, tests excluded** (`git grep` for `strategyEngine.detect*(` and `callStrategyDetect(` over `server/`):

| site | reached by | settings passed | guard disposition |
|---|---|---|---|
| `signal-orchestrator.ts:3199`, `:3219`, `:3239` (vwap_pullback, abcd_long, sma_trend_ride) | the crypto paper pipe only: `evaluateMarket` (`:2319`) → `evaluateSymbol` (`:2465`, its only caller) | the literal built at `:2410-2417` (`smaLength 20`, `riskPerTradePercent 2.0`, `dailyLossLimitPercent 10.0`, three empty lists) | default `'enforce'` |
| `signal-orchestrator.ts:3260`-`:3699` (the other fifteen) | same | `{}` or `buildPatternInputForStrategy(...)`; these detectors read their levers from `module_constants` (`strategy.<name>`) | default `'enforce'` |
| `vts-runner.ts:1931` → `callStrategyDetect` (`:1526`) | the crypto VTS | `STRATEGY_CALL_SETTINGS` (`:346-353`), field for field the same literal | `'tag'` |
| `xstock_spot/eval-cycle.ts:602` → `callStrategyDetect` | **every xStock evaluation, both pools** | `STRATEGY_CALL_SETTINGS` | `'tag'` |
| `routes.ts:10819-10825`, `:14737-14739`; `active-scan-diagnostic.ts:464-466`; `historic-signal-generator.ts:291-295`; `stage-b-validator.ts:293-301`; `strategy-validator.ts:248` | diagnostic and validation routes, not the trading paths | various | default |

**Result:**
1. **The three settings-taking strategies receive identical values on both lanes.** The orchestrator literal and `STRATEGY_CALL_SETTINGS` carry the same six fields and values; the VTS comment at `vts-runner.ts:345` names its origin as the orchestrator's defaults. The lanes differ in the guard disposition (`'enforce'` on crypto paper, `'tag'` on both VTS lanes), not in settings.
2. **★ An xStock paper signal is not a separate detection.** `eval-cycle.ts` runs one detect per (lane, strategy) at `:602`, writes its archive row with `mode: 'vts'` and `source: 'vts-runner'` (`:656`, `:660` on the declined path; `:728` on the signal path), and then hands the same signal to the paper pipe through `dispatchXstockActiveSignal` (`:1444`; `active-dispatch.ts:174`, which forwards to `signal-orchestrator.ts:611` `dispatchExternalSignal`). Row 106 copies the eval cycle's provenance record onto that signal (`active-dispatch.ts:273`, `attachDecisionProvenance`). So the detect decision behind an xStock paper trade IS the VTS detect decision, made once, with VTS settings and `'tag'`.
3. **Bars exist only for xStock** (`extract-sql.ts` `barsSql` refuses crypto; only `xstock_spot_ohlc_15m_snapshot` is stored), so the replay is xStock-only, as the retired harness was. The crypto paper call site (`'enforce'`, orchestrator literal) cannot be replayed from stored data at all.

**Consequence for the extract (folded, P5 → OBJ-0):** the `LANE_SQL` rule (`source = 'vts-runner'` → vts; `signal-orchestrator` + paper → paper) labels every xStock eval-cycle row `vts`, including rows whose signal went on to paper. The pool is in `features.sourcePool` on the archive row (`eval-cycle.ts:665`). The paper stratum, once row 106 is live, is the orchestrator's paper rows carrying the copied provenance.

**Open for Langston at Step 4 (disposition 1, folded into this batch; no code depends on the answer yet):** for xStock, OBJ-3's "one figure per lane" compares one detect call with itself, because paper reuses the VTS detection. The question is whether OBJ-3's paper figure for xStock means (a) parity of the shared detect decision on rows whose signal reached the paper pipe (selected by `features.sourcePool` or by the row-106 copy), or (b) something downstream of detect, which this harness does not replay. The harness is built so either reading is one filter, not a redesign.

## THIS COMMIT — THE NO-DATABASE GUARD (P3) AND THE SHARED DBS RECIPE

**P3, done.** `vitest.w20c.config.ts` (include `server/scripts/w20c/**/*.w20c.ts`, which the main include never matches) carries a resolver plugin that swaps `server/db.ts` for `server/scripts/w20c/throwing-db.ts` after resolution, so every specifier form is caught. The stand-in has all seven exports of the real module; any read of a database handle throws `W20C: database touched (<what>) at <stack>`. **Positive control** `server/scripts/w20c/no-database.w20c.ts`, 4 of 4 pass under the replay config: a static and an extension-less import both get the stand-in, a settings read for an unseeded module fails with the marker, a seeded module is served with no database touch. The stand-in itself is also covered in the main suite (`t-w20c-pair-dbs.test.ts`), so CI runs it.
**P2, how "a key the snapshot lacks throws" is met:** `getConstant` on a SEEDED module returns `undefined` for a missing key (`module-constants-service.ts:179-199`) rather than throwing. The replay therefore seeds EVERY module in the `module_constants` snapshot; a module absent from the snapshot reaches the database and throws (the control above). A key missing from a seeded module was missing from the live table at snapshot time too, so the replay sees what the engine would see. Stated so it is not read as a per-key throw.

**★ PLAN ADDITION — `UNAUDITED` in the pre-audit, raised here for Step 4: the xStock scanner's DBS recipe is moved into one function.** The live eval receives the scanner's per-pair DBS (`scanner.ts`, the DBS pre-compute loop; threaded to the eval at `propagatedDbs`), and `signal_eval_provenance` does not store it (its columns: `2026-06-07-b-new-53-decision-provenance.sql`, `2026-07-13-p19-b8-5b-provenance-scalars.sql`). The retired harness rebuilt it with a hand copy (`reconstructDbs`); a hand copy cannot tell a replay divergence from a copy that has drifted, and the recipe had already moved since that copy (its ATR is now the shared `atrOrZero`, B-ATR-BAD-PRINT #1153). So: `server/asset_classes/xstock_spot/pair-dbs.ts` `computeXstockPairDbs(ohlc, atrPeriod, config)` holds the recipe verbatim; the scanner calls it at the same point in its loop, with the same order (no usable ATR skips the symbol before the sector check, as before); the scanner's now-unused local `computeATRFromOHLC` and its two imports are removed (rule 18; their only use was this recipe). **Behaviour-neutral by construction** (same expressions, same order, the store write and the `dbsBySymbol` entry take the same values), so KD-207 r4 stays outcome-neutral. Tests: `t-w20c-pair-dbs.test.ts` (5); the B-ATR-BAD-PRINT fence (`b-atr-bad-print.test.ts`) follows the call to `pair-dbs.ts`; the seven scanner-touching suites pass (82 of 82 after the fence edit); tsc baseline 313 = 313.

## NEXT PIECES (Step 3, offline)
- `vitest.w20c.config.ts`: the throwing database module (P3) with its positive control; the replay suite skips when the extract folder env var is absent, so CI never runs it.
- The replay suite on synthetic fixtures: settings seeded from the snapshot through `_seedModuleCacheForTests` (P2), a key missing from the snapshot throws; per-row resets (MCE cache, regime-phase store, `resetNullReason()`), fake clock at capture time, persistence pointed at a temp folder (P4); xStock call shape from the trace above (`computeContext` with the archived DBS, `scanPatterns`, the per-strategy pattern input, `callStrategyDetect(..., 'xstock_spot', 'tag')`).
