# P-4 sample, leg OBJ-2 (hardcoded-value sweep)

**Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`git rev-parse HEAD` in the clean checkout). **Table:** `OBJ2_HARDCODE_SWEEP_PIN.md`. **Reader:** second helper, not the table's author. No database was queried; "row exists" is not checked.

## Rule as applied
- Pre-audit §3.2: systematic draw in table order, rows 1, 1+k, ..., k = floor(size / target). Widening continues the sequence, then uses offset floor(k/2).
- Error: citation does not resolve at the pin, quoted value differs, or class / record status / absent-input behaviour is wrong. **The dispatching task also required the hop to be right.** The §3.2 error list does not name hop, so both readings are stated where it matters.
- Hop reference: `ACTIVE_PATH_FLOW.md` section 5 (B->D = generation, "strategy selection + sizing -> SQE input"; D->E = generation SQE -> RTB admission) and `HOP_MAP_PIN_8c8b46bf6.md` file table.
- Stratum sizes counted by script; all match the helper (D->E C+D 58, class A 292, class B 32, other-hop C+D 60).
- k: D->E 4, A 29, B 6, other C+D 7.
- Paths below are under `server/` unless stated.

## Stratum 1: D->E class C and D (58, target 12, k=4)

| row | re-read evidence | verdict |
|---|---|---|
| C013 | `config/canonical-regime-strategy-map.ts:1006` `...[regime]?.minConfidence ?? 0.55;` | **ERROR (hop):** file is B->D in the hop map (:529). Note: `getRegimeMinConfidence` has no non-test caller in `server/` (grep); the row does not say so. |
| C017 | `core/calculations/expectancy.ts:567` `VolNoise = VolNoise ?? 0.3;` | OK |
| C021 | `core/filters/signal_quality_evaluator.ts:481` `const regimeWeight = input.regimeWeight ?? 0;` (warns at :486-487) | OK |
| C025 | `services/signal-orchestrator.ts:1134` `0,   // volZ — unavailable in orchestrator scope; cold-start default` | OK |
| C029 | `services/signal-orchestrator.ts:1874` `const baseConf = extendedMetrics.confidence ?? 0.5;`; mirror `vts-runner.ts:2887` `?? 0.5` | OK |
| C033 | `services/signal-orchestrator.ts:2133` `?.b67_5PostCompositionFloor ?? 0.4;`; `core/metrics/market-regime.ts:92` `0.45` | OK |
| C037 | `services/strategy-engine.ts:337` `..., 'exit_type_default', ...) ?? 'target';` (also :486, :487, :730, :1045) | **ERROR (hop):** strategy detector; strategy-engine is B->D,F (:694). |
| C041 | `strategies/orb.ts:214` `c['target_range_multiple'] ?? 2.0;` | **ERROR (hop):** orb.ts is B->D (:719). |
| C045 | `strategies/orb.ts:218` `c['active_window_hours'] ?? 2;` | **ERROR (hop):** same file, B->D. |
| D005 | `core/filters/signal_quality_evaluator.ts:845` `const marginThreshold = 0.05;` | OK (`isMarginallySafe` has no other non-test caller seen) |
| D009 | `services/signal-orchestrator.ts:1364` `trendStrength: 0.5,` | OK |
| D013 | `services/strategy-filters.ts:212` `const clusterThreshold = 0.02; // 2%`; `:272` `volumeRatio > 1.5` | **ERROR (hop):** strategy-filters is B->D (:696); only importer is `strategy-engine.ts:4`. |

**Errors: 5 of 12, all hop. Result: 2 or more at original size -> RE-RUN IN FULL by another method.** No citation, value, class or absent-input error was found. Under the narrower §3.2 list (hop not counted) this stratum would be 0 errors. Hypothesis: hop letters on strategy-file rows were assigned by hand as D->E across the whole section, so other undrawn rows share it.

## Stratum 2: class A (292, target 10, k=29)

| row | re-read evidence | absent-value behaviour | verdict |
|---|---|---|---|
| A001 | `asset_classes/crypto_spot/pattern-pool-filters.ts:34` `getCachedNumberRequired('pattern_pool_gates', 'pattern_rsi_min', ...)` | throws (`services/module-constants-service.ts:491-508`) | OK |
| A030 | `asset_classes/xstock_spot/pattern-pool-filters.ts:70` `..'pattern_final_score_min'..` | throws; hop `B-D?` matches hop map :515 | OK |
| A059 | `core/governance/strategy-modes.ts:160` `getCachedNumberRequired('governance_modes', FLOOR_CONST_BY_MODE[mode], k),` | read throws. Caller `active-execution-engine.ts:9365-9366` catches, warns "AMR posture read failed (legacy path)", and leaves no overlay (`?? 1` at :9431-9455) | OK (logged, not silent; see note) |
| A088 | `core/trading/level-build-config.ts:39` `'level_build_max_age_ms'` | throws; `signal-orchestrator.ts:676` refuses (`:3076`, `vts-runner.ts:1838` null and skip a recording) | OK |
| A117 | `services/fill-econ-inputs.ts:37` `'entry_friction_coverage_k'` | throws; `active-execution-engine.ts:8251-8255` refuses the open | OK |
| A146 | `services/market-context-engine.ts:653` `getConstant<number>('regime_classifier', 'b67_3_5_tfs_dbs_scale', ...)` | undefined, then throws at `:657-668` | OK (column says "not determined"; it is fail-hard) |
| A175 | `services/market-context-engine.ts:897` `'b68_1_compatible_score'` | undefined, then throws at `:901-915` | OK (same) |
| A204 | `services/passive-archive/universe-loader.ts:727` `getConstant<...>(..., PERP_CLASSIFIED_CRYPTO_KEY, ...)` | `:729-734` warns, leaves registries incomplete, no default value | OK |
| A233 | `services/strategy-engine.ts:1044` `getCachedNumbersForModule('strategy.liquidity_trap', ...)` | cold throws; a missing key is `undefined` with no default substituted (`:1046-1064`) | OK. Note: a missing `min_history_bars` makes `:1052` pass silently (not a substitution) |
| A262 | `startup/b72-warmup.ts:383` `getCachedNumberRequired('mark_staleness', 'floor_ms', k);` | throws | OK |

**Errors: 0 of 10. Result: stands, BUT see the out-of-sample finding.**

**Out-of-sample finding (not drawn, found by grep of the table's own behaviour column).** Twelve class-A rows carry a silent fallback beside the read, which by the tasked test makes them class C:
- Ten say `FALLBACK` in the table itself: A224, A226, A227, A230, A234 (`strategy-engine.ts:337,486,487,730,1045`), A270-A274 (`startup/passive-archive-bootstrap.ts:204,205,206,211,212`).
- Two more have `?? []` in the quoted line: A199, A203 (`universe-loader.ts:673,719`).
- A224/A226/A227/A230/A234 duplicate curated row C037 and its note, so the same sites are counted in both A and C.
- A083-A085 use `getCachedConstant` in `ready_to_buy_service.ts`; their use sites were NOT READ.
- The systematic draw missed all of these. The class-A count of 292 should not be quoted until they are re-classed.

## Stratum 3: class B (32, target 5, k=6; widened to 10)

| row | site | cited decision check | verdict |
|---|---|---|---|
| B001 | `services/fx5-scanner.ts:77` `B63_STRONG_DBS_THRESHOLD = 0.35;` (dup `market-scanner.ts:26`) | `git log b7d4e0f82` = B63 Phase 1; `1-system-manual/BATCH_CATALOG.md:175` "\|DBS\|>=0.35" | OK |
| B007 | `services/market-context-engine.ts:165` `MIN_CLASS_VOTE_PAIRS = 5;` | comment :160-164; `BATCH_CATALOG.md:359` B-4.7 MIN-5; `git log 26be9a8c2` | OK |
| B013 | `config/system-guards.ts:55` `MIN_SCORE: 0.65,`; LAMBDA 0.15, FLOOR 0.3 | Directive 10.4/10.5 headers; `ADJUSTMENT_FRAMEWORK.md` HYBRID_PARAMS table lists 0.65 / 0.15 / 0.3 / 5 | OK |
| B019 | `strategies/strategy-helpers.ts:20` `MIN_RR_RATIO: 1.5,` (:20-28) | Row cites "Batch 18H/18J comments". In this file the only such comment is `:26` (18J, the 30 bps value). The 1.5 decision is GUARD-4 in `Claude Comms and Packages/Scope Files/STRATEGY_SPECIFICATION_12.3.2_FINAL.md:24,122`. `:365` and `SYSTEM_IMPACT_MAP.md:292` say 1.5 no longer gates | **ERROR (cited decision does not cover the quoted value)**. Class B itself holds. |
| B025 | `core/trading/exit-price-age.ts:19` `CRYPTO_EXIT_PRICE_MAX_AGE_MS = 2000;` | Row says "comment in file not read / UNVERIFIED". File comment `:4-9,18` cites D6/D7; `PRICING_DECISIONS_2026-09-11.md:99-121`; `SYSTEM_IMPACT_MAP.md:469` records 2000. D6 itself names the 2 s window only at :110 | OK (class right; patch the justification) |
| B031 (widen) | `asset_classes/xstock_spot/vts-xs-instrument.ts:46` `= 0.01115;` | comment :40-45 pre-registration derivation; `git log da65fda23` = 8a-P4c | OK |
| B004 (widen) | `asset_classes/crypto_spot/regime-thresholds.ts:16` `RBS_VOL_MAX = 0.012;` | `SYSTEM_MANUAL.md:1861` records volatility < 0.012 | OK |
| B010 (widen) | `asset_classes/xstock_spot/friction.ts:39-40` `0.0012`, `0.0005` | header :12-16 (B79 / F-G-2) | OK |
| B016 (widen) | `core/calculations/net-expectancy-kernel.ts:114` `minPWin + (absDbs / 2)` | comment :108-110 (B63) | OK |
| B022 (widen) | `services/active-execution-engine.ts:1324` `RTB_TTL_SECONDS = 30;` | inline REB 8.8.3-I; `SYSTEM_MANUAL.md:4953`. Grep of that file shows only the declaration | OK |

**Errors: 1 of 5 (B019); widened to 10 with no further error. Result: patch B019 and B025 justifications; stratum stands.** Strict alternative: if B025's "no decision cited" also counts, this is 2 at original size and the stratum is re-run.

## Stratum 4: C and D on other hops (60, target 8, k=7; widened to 16)

| row | site and text | verdict |
|---|---|---|
| C001 | `asset_classes/xstock_spot/global-filter.ts:168` `... ? minBarsRaw : 24;` (A->B; same at `pattern-filter.ts:250`) | OK |
| C008 | `services/fx5-scanner.ts:1263` `s.VolNoise ?? 1.0;` | OK |
| C050 | `core/rtb/ready_to_buy_service.ts:380` `metadata.spread ?? 0.001;` (E->E) | OK |
| C057 | `services/active-execution-engine.ts:9315` `signalMetadata.driftScore \|\| 0.5,` (E->F) | OK. Note: the decision column says "size/stop/TP overlay input"; the row's own note and the code (`:9319`, `:9444` only) show it now only labels. Patch the column |
| C064 | `services/active-execution-engine.ts:9454` `?.positionSizeMultiplier ?? 1` | OK |
| C071 | `services/tec-evaluator.ts:438-439` `?? 50`, `?? 0.3` (G) | OK |
| D003 | `services/multi-timeframe-scanner.ts:186` `trendScore * 0.7 + volumeScore * 0.3` | OK (line is inside `calculateRegimeWeight`; the row calls it "pattern cascade score") |
| D033 | `config/system-guards.ts:171` `FINAL_SCORE: 0.4,` | **ERROR (hop):** row says E->F. These weights are read at `services/telemetry-aggregator.ts:661` for the ideal-pool pair score (`adaptive-scan-manager.ts:208,285`), which is scanner selection (A->B); hop map :534 gives the file A-B,B-D. Value also omits the fourth weight .1 (:174) |
| D040 (widen) | `services/strategy-engine.ts:1190` `entryPrice * 0.995` (G) | OK |
| C004 (widen) | `services/fx5-scanner.ts:1015` `\|\| 100;` | OK |
| C011 (widen) | `config/canonical-regime-strategy-map.ts:659` `?? 'STRUCTURAL_TRANSITION';` | OK |
| C053 (widen) | `core/rtb/ready_to_buy_service.ts:1263` `trendStrength ?? 0.5,` | OK |
| C060 (widen) | `services/active-execution-engine.ts:9390` `regimeConfidence \|\| signal.confidence \|\| 0.5` | OK |
| C067 (widen) | `services/active-execution-engine.ts:2698` `?? 'crypto_spot'` | OK (hop G is arguable: it is a pending entry fill) |
| C074 (widen) | `services/vts-runner.ts:4147-4148`, `:4957-4958` `?? 50`, `?? 0.3` | OK |
| D029 (widen) | `core/rtb/ready_to_buy_service.ts:253` `2 * 60 * 1000`; `:3155-3157` log "300s"/"5-minute" | OK |

**Errors: 1 of 8 (D033); widened to 16 with no further error. Result: patch D033; stratum stands.**

## Acceptance summary

| stratum | drawn (original + widen) | errors | result |
|---|---|---|---|
| D->E C/D | 12 | 5 | re-run in full (on the hop test) |
| class A | 10 | 0 | stands in sample; 12 undrawn rows are mis-classed |
| class B | 5 + 5 | 1 | patch, stands |
| other-hop C/D | 8 + 8 | 1 | patch, stands |
