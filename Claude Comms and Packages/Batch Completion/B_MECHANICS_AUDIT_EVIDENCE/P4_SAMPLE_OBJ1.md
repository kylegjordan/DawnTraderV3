# P-4 re-derivation sample: OBJ-1 (gate census)

- **Leg:** OBJ-1. **Table under test:** `OBJ1_GATE_CENSUS_PIN.md` (287 rows).
- **Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, read from the `pin101m` scratchpad checkout. Code paths are under `server/`; `SM` = `1-system-manual/SYSTEM_MANUAL.md`, `SIM` = `SYSTEM_IMPACT_MAP.md`, `RI` = `RUNNING_ISSUES.md`.
- **Reader:** a second helper, not the author of the table. Code and documents only; no runtime, database or server.
- **Rule applied:** pre-audit section 3.2. Systematic selection in file order: every k-th row from the first. CLEARED verdict: CORRECT only if the cited governance text records THIS gate's decision; a bare mention, a different gate or an unresolved citation is an ERROR. FLAGGED verdict: genuinely unrecorded (grep of `1-system-manual` and `Claude Comms and Packages`), plus code citation, description and class. Probe: each stop/hold/change condition with no census row is an ERROR.
- **Counts re-made by script:** 287 rows = 248 RECORDED, 35 UNRECORDED, 4 UNDOCUMENTED (matches the helper). CLEARED k = floor(248/15) = 16; FLAGGED k = floor(39/10) = 3. No widening was needed: every stratum reached 2 or more errors at its original size.
- **This file says nothing about whether any gate is right.** It judges only whether table rows are accurate.

## Acceptance result
| stratum | drawn | errors | result |
|---|---|---|---|
| CLEARED (recorded) | 15 | 9 (6 with no record of the decision found, 2 recorded elsewhere but not where cited, 1 missed gate) | 2 or more: **re-run in full by another method; counts not quotable** |
| FLAGGED (unrecorded + undocumented) | 10 | 7 | 2 or more: **re-run in full** |
| False-negative probe | 2 files | 8 (7 detector, 1 close path) | 2 or more: **re-run in full** |

Code citations: all 25 drawn rows resolve at the pin.

## Stratum CLEARED (rows 1, 17, 33, ... 225 of the recorded rows)

| row | code at the pin | cited text | verdict |
|---|---|---|---|
| A01 | `services/market-scanner.ts:808` `if (poolSymbols.has(pair.symbol) \|\| activeTradeSymbols.has(pair.symbol)) {` | SM:2912 "Already active \| In pool or open trade? \| `already_active`"; SM:2927 benchmarks "still check for already-active duplicates" | **ERROR (missed gate).** Doc records the check. But :808 is inside `if (isPassiveLearning && isBenchmarkPair)` (:804), which the row does not say, and the main-path check `market-scanner.ts:817` (same condition, non-benchmark branch) has no row (A02 starts at :824). |
| A17 | `services/fx5-scanner.ts:1329` `if (!isStrongBullDbs) { excludedByRouting++; continue; }` | `ACTIVE_TRADING_PIPELINE_AUDIT_AS_OF_2026-06-18.md:135` row A6: `market-scanner.ts:778`, "strong-DBS -> relaxed globals" | **ERROR (citation).** Cited text records the scanner's relaxed-filter routing, a different gate, not family exclusivity. The exclusivity is recorded elsewhere: SIM:726 "routes exclusively to quant-strong_trend family". |
| X10 | `asset_classes/xstock_spot/global-filter.ts:117` `if (maxPrice > 0 && lastPrice > maxPrice) {` | RI:6357, a diagnostics-counter overwrite defect that lists `failed_max_price` among keys | **ERROR.** Mention only; no price-ceiling decision. SIM:3129 names max_price for the pattern filter, a different file. |
| O03 | `services/signal-orchestrator.ts:2326` `if (!filters) {` | SM:13856-13886, config layering and the required `assetClass` parameter of `getScreenerFilters` | **ERROR.** Records nothing about skipping the tick when no row exists. |
| D04 | `services/signal-orchestrator.ts:867` `if (!validateStopDistance(_r.entryPrice, _r.stopPrice)) {` (log at :870) | RI:6367, a log measurement of 144 refusals on three fiat symbols | **ERROR.** An observation of the reason code, not the decision. No record found in SM or SIM (grep `stop_distance_after_rounding\|after rounding\|post-round`). `PHASE_19_PLAN.md:95` also only measures the refusal rate. |
| E11 | `core/filters/signal_quality_evaluator.ts:611` `if (!isStrategyEligible(input.strategy, input.regimeStability, dependency)) {` | SM:1339 "Governance Gate (11.7R-E) ... HIGH-dependency strategies blocked in UNSTABLE regime" | CORRECT (the shadow mode in the row is not in that line; RI:372 `#514` records it). |
| X28 | `asset_classes/xstock_spot/eval-cycle.ts:416` `mceContext = mce.computeContext(...)`, catch :417-420 returns | SM:1795/1858/6496 `computeContext` as the regime provider | **ERROR.** No text records that an MCE failure drops the xStock pair (grep `EVAL_MCE_FAIL` in `1-system-manual/*.md`: none). |
| X44 | `asset_classes/xstock_spot/eval-cycle.ts:1172` `if (!validateStopDistance(_xBookedEntry, _xCarriedStop)) {` | SM:255 and :1092 `MIN_STOP_DISTANCE_BPS` as the strategy-emit floor | **ERROR.** A different gate. No text records the at-fill re-check of the VTS xStock taker (grep `stop_distance_at_fill` in SM, SIM: none). |
| F04 | `core/rtb/ready_to_buy_service.ts:779-780` `recordRegimeInputsMiss(...)`; row left queued at :1139-1145 | SM:600 "A missing input REFUSES the signal ... on all three genesis sites and on refresh"; SM:602 | CORRECT. |
| T03 | `core/rtb/tcl_watchdog.ts:184` `const DEBOUNCE_MS = 5000;` used at :195 | SM `debounce` hits :5429, :8186, :9924, :10330 (trailing persistence, watchdog ticks, UI invalidation) | **ERROR.** Generic word; no record of the TCL threshold debounce found (grep `debounce` near `tcl\|threshold\|watchdog` in SM, SIM, `sections/`). |
| K21 | `services/active-execution-engine.ts:7400` `if (_claim !== 'claimed') {` | SM:6057 "any other outcome = no open, no charge" | CORRECT. |
| G12 | `services/active-execution-engine.ts:7700-7702` `checkGuardrailRisk(...)` / `if (!riskCheck.ok) {` | SM:3709 "sole runtime pre-trade enforcer"; SM:5195 guardrail check in the open path | CORRECT. |
| D-5 | `services/active-execution-engine.ts:1214` `if (!warmth.warm) return { pass: false, ... }` | RI:1348 "ENTRY ... `assessWarmth` ... `if (!warmth.warm) return { pass:false }`", `warmth_max_age_ms = 15000` | CORRECT (borderline: an issue entry describing the gate; SM:966 is the stronger home). |
| G32 | `services/active-execution-engine.ts:8349-8352` `if (_openFill.status === 'partial') {` ... `quantity = _openFill.fillQty;` | SM:961 "the engine sizes the position down to the filled qty" | CORRECT. |
| H05 | `services/active-execution-engine.ts:3597` `if (_eqAge > _ceiling.ceilingMs) {` | `CLAUDE_CODE_FEATURE_WATCH.md:106-108`, routine-run log lines naming an "exit-check-skip" alert | **ERROR (citation).** Mention only. The ceiling is recorded at SM:5015-5020, which the row does not cite. |

## Stratum FLAGGED (rows 1, 4, 7, ... 28 of the 39)

Search command: `grep -rE "<pattern>" 1-system-manual` and the same on `'Claude Comms and Packages'`, then targeted `grep -niE` on `1-system-manual/*.md` (excluding `_archive`).

| row | code at the pin | pattern searched; result | verdict |
|---|---|---|---|
| X08 (xStock) | `global-filter.ts:91` `if (!config) {` ... `:98-100` `counters.failed_config_missing = 1; return { passed: false, failureReason: 'config_lookup_failed' }` | `failed_config_missing\|config_lookup_failed\|no_config`: only unrelated `pm/decisions` hits | CORRECT |
| O05 (crypto) | `signal-orchestrator.ts:2384` `if (!systemContext.lastStartedBy) {` | `lastStartedBy\|no engine owner\|no_engine_owner`: no hit in either tree | CORRECT |
| D05 (both) | `signal-orchestrator.ts:899-902` `if (!canonicalSymbol) { ... recordActivePreSqeReject(..., 'unmappable_symbol', ...); return null;` | `Dropped unmappable\|unmappable_symbol\|unmappable`: BATCH_CATALOG:438 names an "unmappable" telemetry bucket; batch reports also | CORRECT (the manual hit is a counter mention, not a decision; under the table's own text-hit rule it is arguable) |
| E03 (xStock) | `signal_quality_evaluator.ts:459` `if (!isStrategyEnabledForAssetClass(input.strategy, resolvedAssetClass)) {` | `ACTIVE_TRADING_PIPELINE_AUDIT_AS_OF_2026-06-18.md:158` "B8 \| Per-class strategy gate \| :458 \| ... block non-enabled"; `DELETED_COMPONENTS_LOG.md:434-436` records the design | **ERROR.** Recorded. |
| A-6 (both) | `core/governance/amr-gates.ts:155` `blocks.push({ gate: 'roster_strategy', ...` | Identifiers `roster_strategy\|allowed_strategy_families`: no manual hit. The row itself shows commit `6abda9e6b` (resolves at the pin). `ADAPTIVE_MARKET_RESPONSE_CONCEPT.md:69,160` describes per-mode strategy allowance | **ERROR (record status).** The table's own rule makes "commit id exists, no text hit" UNRECORDED, not UNDOCUMENTED. A-3, A-7 and O02 show the same shape (not drawn; not judged). |
| Q02 (both) | `ready_to_buy_service.ts:2773-2774` `if (!resolvedAssetClass) { throw new Error(` | `DELETED_COMPONENTS_LOG.md:1125` "the RTB writer rejects an invalid stamp (`#1096`)" | **ERROR.** Recorded. |
| T02 (both) | `core/rtb/tcl_watchdog.ts:37` `Number(process.env.TCL_FAILSAFE_SECONDS ?? 120)`; used :112 | `TCL_FAILSAFE_SECONDS`: no hit. SM:4967 "TCL Watchdog ... (2-min failsafe)"; SIM:694 "2-minute failsafe" | **ERROR.** Recorded under another wording. |
| K14 (both) | `active-execution-engine.ts:7327` `if (assetPositionConflict(positions!, signal.symbol)) {` | SM:6055 "position already open / cooldown / max-position -> DEFER" | **ERROR.** Recorded. |
| K22 (both) | `ready_to_buy_service.ts:1850` `return 'claimed_elsewhere';` | SM:6057, :6066, :6075, :584 record the claim refusals | **ERROR.** Recorded (only the literal `claimed_elsewhere` is absent). |
| G12d (both) | `services/trade-safety.ts:182` `if (assetPositionConflict(activePositions, trade.symbol)) {` | SM:3880 "Max 1 Position Per Asset \| No existing open position for normalized symbol \| POSITION_LIMIT" | **ERROR.** Recorded. |

## False-negative probe

Files read in full: `strategies/support-bounce.ts` (336 lines) and `services/execution/position-close-latch.ts` (198 lines), both on the hop map. The census header line 68 declares detector conditions as not enumerated, so the detector misses are a declared gap; they are counted because the probe rule counts every missed gate.

**Detector, no census row for any of these (7 errors):**
1. `support-bounce.ts:186` `if (ohlc.length < SB_LOOKBACK_CANDLES) {` -> `return null`.
2. `:194` `if (effectiveATR === null) {` -> `return null`.
3. `:202` `if (supportLevels.length === 0) {` -> `return null` (fed by the filters at `:133-136`: touch count, level below price, max distance).
4. `:214` `if (proximityDistance > SB_PROXIMITY) {` -> `return null`.
5. `:234` `if (lastCandle.close <= lastCandle.open) {` -> `return null` (when no BUY pattern).
6. `:242` `if (hasBullishPattern && patternSignal!.strength < 0.40) {` -> `return null` (literal 0.40).
7. `:271` `if (guardForcesDrop(_gr, gateDisposition)) {` -> `return null`.

Also alters output, not counted: `:297` confidence clamped `Math.max(0, Math.min(0.93, rawConfidence))`.

**Close path (1 error):**
1. `position-close-latch.ts:79` `while (this.exclusive || this.exclusiveWaiting > 0) await this.park();` holds every new close of a mode while a hard reset runs or waits. Row Z00 covers only the per-position serialisation.

Not counted: `:96` `if (left <= 0) throw new CloseGateTimeoutError(...)` refuses a hard reset after `RESET_GATE_WAIT_MS` (30,000). It stops a reset, not a signal, order or trade close.

## Limits
- "Not recorded" rests on grep patterns over the two trees named; a record under other wording may exist.
- The verdicts on D-5 and D05 are judgement calls; changing either does not change any stratum's result.
- Undrawn rows were not judged.
