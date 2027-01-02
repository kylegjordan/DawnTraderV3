# B-ADX-TRUE-RANGE-SHARED — Step 1 scope

change-class: architecture

- **Owner:** CC-B (NEW Codex). **Reviewer:** Coltrane. **Home:** Sprint to Live row 2a1, after released row 2a. Delivery Board card `PVTI_lAHODmulEM4BfQP4zhXMfMg`.
- **Authority:** KD-298 and MASTER_PLAN NEW item 5j at `aeef72742036664964061efac857eee69f72d8ae` permit offline Step 1. PM's Jan 2 00:21 UTC relay and the CC-B slot check `20270102T001839Z_CC-B_during-entry-gate-d-observation-offline-.md` pin the return. Row 2a1 and `B_ATR_BAD_PRINT_COMPLETION_REPORT.md` §§4 and 6 supply the two existing objectives.
- **Read ref:** `ab2af3db68d84728c6dfafb027a89c90b021a649`. Step 1 used repository sources and synthetic candles.

## 1. What this batch is for

ADX still calculates true range separately from the shared ATR calculation. A wick that ends far outside the candle body can feed directional movement even though the established ATR clip already limits its effect on ATR. This batch scopes sharing the candle treatment and recording the raw and clipped ATR when those values differ, so a later measurement can identify the cases the clip acted on.

Row 2a deployed `0c8ef5da2582e03effd21070fb09b9ad5715ed77` on Oct 7 and closed on Oct 10. Its completion report §§2–4 records six ATR adapters, deliberate ADX and #866 replay carve-outs, and the unchanged threshold multiple of three. Its Step 8 read compared stored and externally recomputed ATR for all 17 post-deploy crypto opens. That is the predecessor's ATR result. Row 2a1 will establish its own comparison for ADX and its own receipt for ATR clipping.

## 2. Architectural read and scoped mechanism

| Surface | Current contract and downstream exposure |
|---|---|
| Candle input | System Impact Map §2.6 and §5.2.5a and System Manual “ATR — the one shared estimator (E3)” describe the caller-supplied OHLC windows, the crypto forming-hour policy, and the xStock inputs. The helper is pure. The bar source, spacing and availability policy belong to the upstream producer. |
| MCE and RTB refresh | System Impact Map Layer 5 and §5.2.5 describe `calculatePairRegime` for MCE consumers, including the signal orchestrator and VTS. The map's `regime-inputs.ts` entry and System Manual's regime gate sections document the separate pure RTB refresh entry and ADX-derived SQE weight at genesis and refresh. `market-regime.ts:139–181,224–240` confirms the latest-window DX calculation and class-specific configured period. Preserve class and caller inputs, momentum, volatility, DBS and the classifier thresholds. |
| Strategy series and diagnostic replay | System Impact Map §5.2.5a names `calculateADXSeries` as the second true-range carve-out. `strategy-helpers.ts:99–155` builds sliding DX then averages it, so it has a different output and warmup contract from the MCE scalar. The verified direct application uses are Adaptive Flow's maximum-ADX check and Pivot Shift's ADX slope. System Manual's B68 factor table and `regime-age-factor.ts:134–169` establish the diagnostic counterfactual and its separate Path A score check. Keep each consumer's own period, window alignment, output shape and role. |
| ATR and its evidence | System Impact Map §5.2.5a identifies the six adapters, the estimator's pure numeric contract, and the ATR path to sizing, DBS, VTS and the pattern gate. System Manual “ATR — the one shared estimator (E3)” and Adjustment Framework Appendix B record the observability gap and the bar on retuning the multiple. `true-range-atr.ts:48–89` shows the raw range is already computed to choose the clip, the returned estimator is the clipped mean, and `atrOrZero` maps unusable results to the existing sentinel. The observation field belongs on a bounded existing evidence record traced to a reader in Step 2. Candidate placement must connect a raw/clipped pair to the exact calculation that supplied the ATR. |

**Why a shared denominator alone is insufficient.** Both ADX implementations divide positive and negative directional movement by the same true-range sum, then form the ratio of their difference to their sum. For a finite positive denominator it cancels algebraically. Their directional movements are still based on differences between adjacent raw highs and lows. Sharing only `trueRange()` keeps the duplicate normalization consistent and has no mathematical bad-wick effect on DX. Edge cases and floating-point thresholds still need explicit checks.

**Offline discriminator at the read ref.** A no-I/O TypeScript probe extracted and executed the current `computeADX`, `calculateADXSeries`, `trueRange` and `computeAtr` function bodies. Its one 120-bar alternating fixture uses closes of 100 and 101, body at the close and ordinary highs/lows one unit away. It adds one last-bar high of 401 while holding that close fixed. The shared E3 clip changes the last high to 107. A separately calculated denominator-only control keeps raw directional movement.

| Lookback | Raw / clipped true-range sum | Clean / raw-wick MCE reading | Denominator-only MCE reading | MCE reading after using bounded edges for both movements | Strategy-series last value, raw / bounded edges |
|---:|---:|---:|---:|---:|---:|
| 14 | 327 / 33 | 0 / 95.5272 | 95.5272 | 26.3158 | 6.8234 / 1.8797 |
| 56 | 411 / 117 | 0 / 84.2254 | 84.2254 | 8.1967 | 1.5040 / 0.1464 |

Denominator-only matched each raw MCE reading to within 1e-12. The bounded-edge contrast proves sensitivity to the directional-movement inputs. These are synthetic score observations. Regime labels, ordinary-market impact and affected-decision rates remain to be tested under Step 2.

## 3. Provenance

Searched `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, the released ATR completion report and B79.0n MCE completion report by symbol/file and checked introduction with unbounded-path `git log -S`. Checked the January-era `bridge/canonical/` corpus for the ADX symbol and name, then read the introducing code itself. The original commit messages below are quoted from the objects, with author and automation trailers omitted.

- **Tier 1, MCE `computeADX` and its classifier handoff, disposition (2).** Introduced at `e3822f81e4e3945f5718f424636dd6a9c00c2a05`. Original purpose was canonical per-pair regime and strategy selection. The precise one-window DX contract is established in the body and current caller. A changed candle treatment updates the input while keeping the regime authority and scalar contract.

  > Update trading system to use new market regime calculations
  >
  > Refactors VTS Runner to integrate Phase 10 canonical metrics, including per-pair market regime calculation and dynamic strategy mapping. Updates log files, audit reports, and startup configurations to reflect these changes.

  The MCE linkage at `8f26369a5ddbdd514585155c17d1943c13a636ca` reads:

  > Batch 14: Phase 13 MCE Installation + L12-L20 Legacy Removal. Market Context Engine created (centralized VWAP/SMA/ATR/regime computation). Signal-orchestrator and VTS-runner wired to MCE. 29 legacy files deleted (17 L-series services, 9 routes, 1 M-series, 2 utilities). RISK-002 addressed. Net -8,200 lines.

- **Tier 1, strategy `calculateADXSeries` through `calculateADX`, disposition (2).** Introduced at `67afdc1e0f5f7a1ded0faa3983a08d66f1fda2d0`. The specific intent of returning a series for slope comes from the introduced helper comment `Returns array of ADX values for slope calculation` and the Pivot Shift use. Preserve that series and Adaptive Flow's latest-value adapter as separate contracts.

  > Update trading platform to include new strategies and market regime analysis
  >
  > Integrates 8 new strategy modules, refactors the dynamic strategy selector to use canonical market regimes, and updates logging and metrics for improved analysis.

- **Tier 1, shared `trueRange` and `computeAtr`, disposition (1) for the calculation and (2) for the missing evidence.** Introduced at `ef4c7c8be4e5e2b9025dc6f8c4d99e51fb3c5882`. Original estimator contract from the commit:

  > B-ATR-BAD-PRINT Step-3: one shared E3 ATR for every live call site; fallbacks fail closed (#1153)
  >
  > What: one ATR estimator, server/core/calculations/true-range-atr.ts (E3, returned-wick clip, Langston
  > ruling pre-audit §1d): the last period+1 bars, m = median true range, each bar's high clipped to
  > max(o,c)+3m and low to min(o,c)-3m, plain mean of the clipped true ranges. Too few bars or any
  > non-finite input -> NaN; atrOrZero maps NaN/<=0 to 0, the sentinel every caller already fails closed on.
  >
  > All six former plain-mean copies switch in this one commit (#371 identity, audit A5):
  >   market-context-engine.ts computeATR · strategy-engine.ts computeATR · strategy-helpers.ts calculateATR
  >   · fx5-scanner.ts computeATRFromOHLC · market-scanner.ts computeATR14 · xstock_spot/scanner.ts
  >   computeATRFromOHLC (period 56 kept). No caller contract changes: each adapter still returns a number,
  >   0 meaning "no ATR".
  >
  > Langston Step-2 conditions:
  >   C1 getEffectiveATR returns null on a non-finite ATR (NaN slipped the old `atr < floor` test);
  >      clampEffectiveATR also rejects non-finite.
  >   C2 the MCE now returns 0 under 15 bars where it used to average the short window -> a new listing
  >      produces no signal until 15 hourly bars, deliberately (0 of 632 Kraken USD pairs are under 20 today).
  >   C3 the pattern branch makes a COUNTED drop on a missing/unusable ATR (patternAtrDrops, reported on
  >      the pattern-pool-complete line as [B-ATR-BAD-PRINT][PATTERN_ATR_DROPS]).
  >   Ruling (e) fail closed:
  >      - signal-orchestrator: `indicators?.atr ?? currentPrice*0.02` and `stopPrice ?? *0.97 /
  >        targetPrice ?? *1.03` removed (all dead today, audit A6/A7).
  >      - pattern-recognizer patternToTradeSignal: the 1%/2% fallback removed; throws RangeError without
  >        a positive finite ATR (the only production caller drops first).
  >      - strategy-engine vwap_pullback + detectBullishReversal: the `(high24h-low24h) *
  >        atr_fallback_daily_range_frac` "ATR" removed -> null / false. The 0.10 row loses its readers and
  >        is retired under rule 18 by drizzle/migrations/2026-10-06-b-atr-bad-print-retire-daily-range-frac.sql
  >        (registered in MANIFEST; the -rollback.sql is tracked, not registered).
  >
  > A12 short-history check (owed by the pre-audit): the old scanner computeATR14 already returned 0 under 15
  > bars (HEAD market-scanner.ts:20) and computeDirectionalBias treats atr<=0 as insufficient
  > (directional-bias.ts:64) -> no DBS change.
  >
  > Labels: market-scanner.ts and LEVER_INVENTORY.md:168 no longer call the plain mean "Wilder".
  > Docs: SYSTEM_IMPACT_MAP (new 5.2.5a shared ATR; MCE ATR bullet + stale line counts removed; 1.2a
  > pattern branch bypasses the clamp; 2.6 forming bar + no candle sanity check; DBS ATR source corrected;
  > the false "no production callers" for patternToTradeSignal corrected) · SYSTEM_MANUAL (new Chapter 1 §9
  > "ATR — the one shared estimator", TOC, MCE authority row) · RUNNING_ISSUES (#1153 Step 3; #371 identity
  > now by construction; #373 condition 3 narrows, condition 1 still unbuilt).
  > Evidence: Scope Files/B_ATR_BAD_PRINT_evidence/ (est.py, rescore.py, the frozen 163-open population).
  >
  > Tests: server/tests/unit/b-atr-bad-print.test.ts (18 — pre-registered fixtures a/b/c, a real GBP/USD
  > window, fail-closed edges, C1 clamp helpers, #371 identity, pattern throws, a census fence over server/
  > with four named carve-outs: the shared file, #866 replay ATR, and ADX in market-regime.ts /
  > calculateADXSeries -> row 2a1). Mutation check: 5 tests fail against HEAD's pattern-recognizer,
  > strategy-engine and strategy-helpers. b79-0n-pattern-detect-required-assetclass: the omit-atr case now
  > expects the RangeError; b79-0n-strategy-se-key-factory drops the retired key from its mock.
  > Local: tsc baseline 338 = 338; unit suite 3,578 pass / 20 skipped; 4 files fail to load locally and are
  > untouched by this diff (2 need a local Postgres, 2 hit a Windows-only .mjs import parse error) — CI is the
  > gate.
  >
  > Deploy not before 2026-10-07T15:53Z (#1154 no-restart window after the paper reset).

- **Tier 2, read or consume.** MCE `computeContext` owns the per-symbol context and regime, and `computeRegimeInputsOnly` supplies RTB without context side effects (System Impact Map §5.2.5 and regime-inputs entry). The SQE reads ADX-derived strength and volatility from those paths. `buildB68_5Alternate` measures what removing its Path B gate would have changed, alongside a distinct Path A diagnostic (System Manual B68 factor table and function comments). Adaptive Flow uses current ADX as a trend exclusion and Pivot Shift uses the last three series points to test rising trend strength. The existing ATR consumers still read the same numeric ATR. Step 2 must enumerate actual calls, distinguish imports from execution, choose the evidence carrier and reader, and pin the expected reach of any future change.

## 4. Objectives and verification criteria

1. **One shared candle treatment for the two ADX paths.** Review the smallest reuse of E3's bounded edges and range. The proposed criterion is that both true range and directional movement use the selected candle treatment consistently, including the previous candle used for movement. Retain the scalar MCE calculation and the strategy series calculation and their distinct contracts. Coltrane's Step 1 ruling determines whether the bounded-edge change fits the existing row or needs separate authority.
   - **Proof:** Exact-ref offline comparison of the current code, shared true-range-only control and reviewed bounded-edge candidate against the same ordered candles. On ordinary unclipped fixtures, the incumbent's values, warmup outcomes and downstream decisions agree within a preregistered numeric tolerance, with explicit checks of boundary classifications. Returned upper/lower wick fixtures must show the expected difference through the movement inputs, and gap-and-hold and sustained movement controls must still register. Cover invalid, short, flat and zero-range inputs, crypto and xStock periods, previous-edge transitions, both scalar and series paths, regime and SQE consumers, and the direct strategy and diagnostic uses. No future bar may move an earlier series value. FAIL if the shared-range-only arm is the sole proof, a clean decision unexpectedly moves, a genuine move is masked, a prior output uses later bars, or a gap is represented as exercised.
2. **Make the existing ATR clip observable.** Record one optional raw/clipped ATR pair from the same calculation when the estimates differ. Preserve E3, its multiple, ATR numeric consumers, invalid-input behavior and the strategy guard's separate price-relative clamp. Select the existing carrier, bounded write rate, readback and attribution keys during Step 2.
   - **Proof:** Drive a clip, an ordinary equal-ATR window and invalid input through the chosen surface. Show one attributable raw/clipped pair on the changed estimate, no pair on equal or invalid estimates, numeric identity for the ATR returned to consumers and distinct treatment of the separate price clamp. Confirm the reader can count eligible evaluations and changed pairs at the reviewed grain. FAIL if the record mixes windows, changes the trading value, floods an unbounded consumer, or offers no re-readable sample. If a positive live event never occurs, carry that as unexercised with the driven offline control.
3. **Attribute changes to row 2a1.** Register distinct comparisons for the immutable input window, the ADX change and the ATR evidence addition. Test the dependency boundaries below.
   - **Proof:** Pin upstream candle semantics, class, window, build and available process identity for each compared arm. Compare identical candles offline. Before any later live collection, preregister before/after boundaries on a qualified base and require a verified active consumer. FAIL if a bar-source transition, a pending Build Stamp release, or an unexplained carrier or sample change could account for the difference. Grade evidence availability separately from ADX or ATR behavior.

## 5. Scope and release boundaries

- **Row 2a is a technical predecessor and is complete.** Reuse its shared primitive and E3 policy. Use it as the ATR regression baseline and retain its released evidence as its own result.
- **#707 Bar Availability.** Its 15-minute and 60-minute xStock window and availability repair can change which candles arrive and when (`B_XSTOCK_BAR_AVAILABILITY_SCOPE.md` §§3–4, MASTER_PLAN NEW 5h). That changes the xStock comparison boundary. The pure ADX calculation can be scoped against a fixed input today. Qualify the serving candle semantics and rebuild/epoch boundary before a later xStock observational comparison and keep #707 and 2a1 effects separately attributable.
- **Measurement Build Stamp.** KD-284 and MASTER_PLAN NEW 5i make build/boot provenance available on supported records after its own release. It is an evidence dependency where Step 2 selects a stamped record. The ATR/ADX math can be scoped without it. Pin the verified serving build, actual available receipt fields and reader before any later observation.
- **Order.** Keep #707, Measurement Build Stamp and row 2a0i ahead of 2a1 in delivery. Preserve the Jan 2 #707 18:00 UTC return, Jan 7 binding gate and Entry Gate D Jan 6 S4 pre-pin, capture and same-day seal. This scope introduces no special deploy or restart hold (Test Period Standard R2 default). Apply existing staging protections and review later collection or release separately.
- **Outside this row:** threshold or strategy retuning, bar sourcing or rebuild, Build Stamp changes, the deliberate #866 1-minute exit replay, #972 ATR-at-open missing-value remediation, and row 2a2 volatility-cache retirement. Live prevalence and any sample-size or decision bands belong in the Step 2 registration before collection.

## 6. Edge Finding Method applicability

Loaded `.claude/skills/edge-finding-method/SKILL.md` and read the approved **Edge Finding Method, KD-184 revision 4** (approval under KD-209, landed `5d11caf57`, with the Dec 23 amendment) and the DawnTrader Study Framework at `aeef72742036664964061efac857eee69f72d8ae`. Both ADX paths can change a trading decision, so the method governs the score change. The raw/clipped ATR record has a separate correctness check because it does not supply a new trading value. The fixture in §2 is development evidence of the mechanism. This scope opened no historical or live evaluation sample.

| Method step | Application to row 2a1 |
|---|---|
| 1. Decision | At each eligible paper-mode decision, MCE supplies trend strength for the regime and SQE, including RTB refresh, and the strategy series can affect Adaptive Flow or Pivot Shift admission where that consumer is in use. Preserve and test the VTS consumer contract and grade its virtual decisions separately. The incumbent and candidate use the same inputs available at that time and the existing action thresholds. The candidate must reduce unwarranted score movements from a returned bad wick without masking a genuine move. Either error can change which signal is admitted, refused or favored and can miss a good entry or admit a weak one. Costs and attainable fills are required for an economic claim. |
| 2. Observable cases | Use one eligible evaluation per timestamp, instrument and actual consumer route, including refusals and unavailable outcomes. Keep crypto and xStock separate and subgroup by ordinary, changed-edge and ambiguous inputs. Count eligible evaluations, retained decision inputs and independent later outcomes. Group overlapping lookbacks and shared market events together by session or an approved time block. Score changes can be observed without a fill. A completed-trade sample alone cannot measure decisions the incumbent refused. |
| 3. Distinguish the mechanisms | Compare the raw incumbent, a shared-range-only arm and a bounded-edge arm on the identical candle window. Use returned upper/lower wicks as positive controls, ordinary windows as no-change controls, and genuine gap-and-hold or sustained movement as controls against clipping a real move. Trace a qualifying held-out case from decision inputs through the actual consumer to an independent later market observation. Carry missing source or decision links as data-blocked. |
| 4. Fit and choose | No score fitting, threshold search or new strategy is in this scope. For any market comparison, use time-ordered development, validation and untouched confirmation blocks, grouped by the shared inputs and market events. Purge overlapping outcome windows and register any embargo the lookback dependence requires. Freeze one reviewed candle treatment and preserve the existing insufficient-history behavior. |
| 5. Worthwhile gain and scoring | Write the prediction before opening any untouched sample. Proposed prediction: among evaluations with both arms available and a returned wick, a bounded-edge score produces fewer changes in the existing consumer's decision attributable only to that wick, while preserving decisions on verified genuine-move and ordinary controls. For a predictive claim, register confirmation through the next two completed effective bars as a proposed horizon, with independently retained price observations and a fixed directional-confirmation rule. Baselines are the exact incumbent and the shared-range-only control. Freeze the worthwhile paired reduction in false changes, permitted loss of genuine-move decisions, coverage, uncertainty and missing-case policy in Step 2. ADX is a trend-strength score, so probability calibration does not apply unless a separate probability model is authorized. |
| 6. Learn from later cases | Report paired decision changes, their direction, controls and coverage by class, route, decision-time regime and clip status. Count incorrect changes avoided and genuine decisions lost where the independent observation supports the label. Retain unknown outcomes and log every variant and look. Distinguish fixture correctness, predictive outcomes and economic evidence. A surprise in confirmation gets a fresh test. |
| 7. Disposition | Recommend change only if the registered correctness, coverage and downside bounds hold and the comparison supports the registered gain. Keep the incumbent or park the unsupported claim with an owner and a specific reopening source. No strategy-level finding, practitioner baseline or strategy enablement applies because this row corrects a shared input and observes existing ATR clipping. |

Step 2 will use the Study Framework plan records for the exact decision population, data and code pins, controls, decision rule and recovery. Confirmatory dates, sources, numeric margins and independent labels are still owed. If those are unavailable, preserve the proof limited to correctness and record the missing evidence. The table registers the question for scope review. Collection and implementation require their own gates.

## 7. Step 1 review

Request Coltrane's ruling on the directional-movement correction, preservation of scalar/series and class contracts, and the bounded single-field ATR evidence. Step 2 eligibility follows the exact Step 1 ruling and PM's existing offline scope limits.
