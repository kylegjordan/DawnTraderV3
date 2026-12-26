# OBJ-2 class A — settled result (Step 2, pin `8c8b46bf6`)

Method: `Langston Design Asks/B_MECHANICS_AUDIT_OBJ2_METHOD_r4.md`, plus amendments 1-5. Evidence: `OBJ2_Q01_SETTLED.md` … `OBJ2_Q20_SETTLED.md`, `OBJ2_T3_COMPARE.md`, `OBJ2_DOMINANCE_CHECK.md`, `OBJ2_DYNAMIC_DOMINANCE.md`, `OBJ2_MECHANISM_COLUMN.md`.
**The question for every class-A row:** when the setting's database row is missing, or the read throws, does the site fail closed (A-CONFIRMED), use a different value (RECLASS-C), or skip a gate or guard (NOT-FAIL-CLOSED)?

## 1. Headline
**PREVIOUSLY STATED: the MCE per-group catch holds 55 rows (amendment 2, carried). NOW: 53. REASON: re-derived row by row from the settle files (`OBJ2_MECHANISM_COLUMN.md`); `OBJ2_Q10_SETTLED.md` and `OBJ2_Q11_SETTLED.md` over-added by 2; the rows are Q08 11 + Q09 15 + Q10 18 + Q11 9, with A147 an agreement and A148-A149 wildcard-only.**

Of 108 scored disagreements, the first-pass table was right on 5 and reader B on 102; 1 is neither. **The 102 rest on 25 distinct handlers, and 53 of them on one: the MCE per-group refresh catch** (`market-context-engine.ts:409-418`), which logs and keeps the prior cached value when a group's settings read fails, so the MCE runs on stale settings, not on none. Counting the partial-map comparison as one mechanism over seven lines, the 102 rest on 19 mechanisms.

**Framing (amendment 4):** the A:B figure measures how wrong the first-pass table was against the settled method. Reader B's brief absorbed each settlement as it was made, so B is not independent of the settlement. The independence evidence is the third reader (§3), not this tally.

## 2. Counts
| population | rows |
|---|---|
| lead chunks (Q01-Q17, R and N strata) | **292** of 323 |
| — agree on class and mark | 146 |
| — agree on class, mark differs (not tallied) | 6 |
| — wildcard-only (never tallied, amendment 1) | 23 |
| — scored disagreements | **108** |
| — unreadable | 0 |
| — dominated (not scored; folded into the dominating row, amendment 3) | 9: A218-A220 into A214-A216; A262-A267 into A261 |
| no-lead strata (Q18 N2, Q19 D, Q20 DS; readers B and C) | 31: 10/0, 10/0, 11/0 agree/disagree |

**Scored: 5 for A : 102 for B : 1 neither (A115), over 108.** For A: A059, A098, A109, A204, A205.
**Mechanism column (amendment 2):** | settled for | rows | distinct handlers | NOT-FAIL-CLOSED rows / handlers | RECLASS-C rows / handlers | A-CONFIRMED rows / handlers |
|---|---|---|---|---|---|
| B | 102 | 25 | 27 / 13 | 74 / 11 | 1 / 1 (A235) |
| A | 5 | 4 | 2 / 1 | 2 / 2 | 1 / 1 |

The next-largest handlers are the RTB retirement-ask catch (11 rows NOT-FAIL-CLOSED: the SQE then skips the entry window, `rtb-retirement-ask.ts:88`), the RTB at-ask re-price catch (6, `ready_to_buy_service.ts:1241`), the global-friction catch (5, `market-indicators.ts:380`) and the recorder-watch catch (5 NOT-FAIL-CLOSED, `recorder-connection.ts:498`). For the RTB retirement-ask group, the evidence is a contrast inside one function. When the read fails, the SQE sets `skip_price_refused` (`server/core/filters/signal_quality_evaluator.ts:357`), and `applyPlanGates` pushes no failure on that outcome (`:390-395`, "not judged (counted)"). Yet the same function refuses `settings_unresolved` at `:370-371`, "refused, never assumed". So it fails closed on one unresolved input and skips on another (Langston walked this path, 1586460267166830728). Per-row and grouped tables: `OBJ2_MECHANISM_COLUMN.md`.

## 3. Independence — third reader (amendment 4, drawn at `3240faee5` before it ran)
Population A (scored disagreements): **15 of 15** agree with the settled verdict and mark. Every drawn row had been settled for B, and none of the six rows settled for A or neither was drawn. Population B (agree rows): **8 of 10**. Misses:
- A092 was kept as A under Langston's boundary ruling (amendment 5).
- A264 was the third reader's correct catch: it exposed six rows dominated by `b72-warmup.ts:372` (`OBJ2_T3_COMPARE.md`).

## 4. Dominance
Langston's permitted sentence for the keyed sweep, and nothing beyond it: **"0 DOMINATED, independently re-read on a pre-registered stratified third of the non-boot set, all three condition types represented, 13/13 agreement".** Reported fact is lifted on 14 of the 37 NOT-DOMINATED rows (13 plus A116); 23 stay RULED ON REPORTED FACT.
The DYNAMIC sweep (amendment 5) covers the 77 rows the keyed sweep left out. Reach: 10 / 11 / 2 / 41 / 13. It found 11 dominated: six on both arms (A262-A267), and five on the throw arm only (A224, A226, A227, A230, A234). Residue: A306. Row-level totals are the same under both partitions.
- **The test applied, by accessor class:**
  - For a `*Required` dominator, the test was same module, same name and same key. That match is necessary, because its throw covers both a cold module and a missing row.
  - For a bulk or `getCachedConstant` dominator, the same test was applied. Here the name match is stricter than the throw needs, since that throw is on a cold module only, so the test can only under-count dominated throw arms. **The arm-level figures are therefore a floor, not exhaustive;** an unmarked dominated arm stays classed, and a row takes its least safe arm, so **the under-count is conservative: a published verdict can only be equal to or harsher than the truth.** Whether any unmarked row's verdict is driven by its throw arm was not measured. A301 (`OBJ2_Q18_READER_C.md:21`) is one throw arm declined on the name test (Langston 1586454490037489795 condition 3; direction, 1586461909832433786).
- The five throw-only pairs, with each line's text at the pin (`server/services/strategy-engine.ts`; at `67780ea66` these sit 5-9 lines lower, 1821 → 1830 lines):
  - `:336` `const c = getCachedNumbersForModule('strategy.abcd_long', _SE_KEY('abcd_long', assetClass));` → `:337` `getCachedConstant<string>('strategy.abcd_long', 'exit_type_default', …) ?? 'target'`
  - `:485` `getCachedNumbersForModule('strategy.sma_trend_ride', …)` → `:486` `'entry_condition_default' … ?? 'above'`, and `:487` `'exit_condition_default' … ?? 'break'`
  - `:729` `getCachedNumbersForModule('strategy.mean_reversion', …)` → `:730` `'mean_type_default' … ?? 'vwap'`
  - `:1044` `getCachedNumbersForModule('strategy.liquidity_trap', …)` → `:1045` `'min_stop_zone_size' … ?? 'medium'`
Stated limits:
- "29 settings read at more than one site" is a lower bound.
- The dominance test is same-function only; the cross-function cases seen are listed in `OBJ2_DYNAMIC_DOMINANCE.md`.

## 5. Polarity — the partial-map mechanism
A detector that reads its levers in one bulk call and compares them raw has no handler: a missing key is `undefined`. In a PASS condition, `undefined` fails the comparison, so the signal is refused (A). In an EXCLUSION, the comparison is false, so the guard is skipped (NOT-FAIL-CLOSED). The mechanism is one, the outcome depends on the key's polarity, and each row carries its own (Q13 A222-A232, Q14 A235, Q16 A279/A280/A284).

## 6. Findings for the report (no change proposed here; each is a proposal for Kyle's list)
**False fail-closed assurances** — places that read as a safety check and are not one:
- **A067:** `server/core/metrics/directional-bias-store.ts` `getSectorCoverageFloor` throws on a missing row. The throw lands in the xStock scanner's cycle catch (`server/asset_classes/xstock_spot/scanner.ts:958` publish, `:1156-1161` catch), so the scan cycle aborts at publish every tick, and `server/services/market-indicators.ts:517-523` keeps serving the prior snapshot. Stale, not refused. The comment is corrected at the next work on that file (Langston's disposition).
- **`server/core/governance/amr-gates.ts:164`:** the confidence-floor test is `if (input.confidence !== undefined && …)`, so an absent confidence pushes no block and `:187` returns `allowed = blocks.length === 0`, which is **true under enforce as well as dry_run**. It contradicts the assurance comment at `:174-175`; the `:173-179` block itself does fail closed under enforce (A059's trace; Langston 1586460267166830728). **It is not reading-only: at the RTB promotion site, `server/services/active-execution-engine.ts:7258-7262` (`site: 'rtb_promotion'`) passes no `confidence` at all, so the confidence floor is skipped on every promotion call, enforce included.** The SQE caller (`server/core/filters/signal_quality_evaluator.ts:589`) passes an optional `input.confidence` (`:110`). The execution-entry caller (`server/services/active-execution-engine.ts:9390`) coalesces `regimeConfidence || confidence || 0.5`: an absent confidence becomes a valid-looking 0.5, the absent-as-valid shape (#546), and a real 0 becomes 0.5 too (Langston 1586466514201092228).
- **`server/services/exit-strategy-replay-service.ts:95`:** a `required` list that is empty and never checked. It is the root of A300's NOT-FAIL-CLOSED.
**A DB-governed setting shadowed by a coded literal:** A212, `signal_orchestrator.evaluation_interval_ms`, has a live row, but both production constructions pass `30000` (`server/services/active-portfolio-manager.ts:229`; `server/services/trading-engine.ts:60`, the legacy `TradingEngine`, `#578`). The read never runs.
**Substitute, then refused:** A319, A320, A322 (capacity gate). `num()` turns absent into 0, and later equality checks refuse it. The refusal is non-vacuous only because the expected values are 204_800, 0.80 and 60 (`server/scripts/b-xstock-bar-availability-capacity-gate.ts:56-58`). C under the method.
**By design, recorded with intent:** A083 (stale-plan limit OFF, KD-34), A085 (no row is OFF, `server/core/rtb/ready_to_buy_service.ts:2200-2201`), A310 (display read, "No row => null, trades or not", `server/storage.ts:3974`, in the B-EPOCH-PARITY-FENCE P1 block `:3971-3974`), A309 (warn-only by design, `server/startup/calibration-epoch-ledger-check.ts:25-26`).
**setConstant (the perp-universe recompute), three write boundaries:**
- The script path reports a committed write as failed (`server/scripts/perpfeed-monthly-recompute.ts:60-62`).
- The birth path swallows a failure under a success line (`server/startup/passive-archive-bootstrap.ts:308-310`, `:318`).
- A failure at `server/services/passive-archive/universe-loader.ts:680` is caught by nothing and skips the 28-day self-gate once (`server/scripts/perpfeed-monthly-recompute.ts:39`).
**Comment and log defects:**
- `server/services/signal-orchestrator.ts:1201-1203` cites SQE `server/core/filters/signal_quality_evaluator.ts:327` (a catch brace); the guard is at `:539` and `:752`.
- `server/startup/b72-warmup.ts:403` logs `'[P19-B8.5e][warmup] mark_staleness knobs verified for xstock_spot (10 rows + floor<cap, 0<budget_k<1, refresh<maxAge)'`. The `:365-370` list asserts **11** names: the count outlived its premise when `cold_mark_max_ms` was added at `:369`. It has no behavioural effect. The one-line fix is outside this batch; Langston proposes it for Kyle's list and does not place it (1586454490037489795).
**F-0 (narrowed, amendment 1):**
- A boot prefetch failure never yields a running server with a cold module.
- The live upstream of a cold-module throw is a module read sync but absent from `PREFETCH_MODULES` (the list at `server/startup/b72-warmup.ts:29-200` at the pin, from `const PREFETCH_MODULES = [` to its closing `];` (`:29-199` at `44fae70e3`)), plus the cold-start window.

## 7. Configuration lines (rule 15; bug-taxonomy outcome 2, working as designed and unaddressed; recorded only)
- Crypto and xStock share `expectancy_kernel.pwin_floor` (0.40), `pwin_ceiling` (0.60) and `directional_integrity.di_pwin_factor` (200): all-`*` live rows only (Q01).
- Crypto live mode reads the global `calibration_epoch` row (Q04 A065).
- Crypto reads the all-`*` row for every `macro_modifier` and `regime_phase` constant in Q08. The per-class seed wrote the xStock row only, against the code comment's per-class description (`server/services/market-context-engine.ts:570-576` at the pin `8c8b46bf6`, the `refreshPhaseConfig` doc comment: *"per-class JSONB blob — crypto_spot has 18 strategies × 3 phases"*; at `44fae70e3` the same comment is `:436-442`). Whether that is deliberate is a provenance question.
- The crypto spot and Kraken futures recorders share one all-`*` row for each of the five recorder-watch settings (Q11).
- Strategy max-hold and detector levers exist only as `(*,*,<strategy>,*)` rows (Q13, Q16).

## 8. Not re-read
- The mechanism column: compiled by a helper from the settle files with every handler line opened at the pin (0 mismatch); I re-read the MCE catch text and the 53-row arithmetic, not each row's call path to its handler.
- The 23 NOT-DOMINATED keyed rows outside Langston's subset (RULED ON REPORTED FACT, amendment 4).
- The DYNAMIC census rows other than the 11 dominated.
- The configuration lines' live-row reads (`OBJ2_LIVE_KEYS.csv`, 2026-12-26 15:05Z snapshot; key columns only).
