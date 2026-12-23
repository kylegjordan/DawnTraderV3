# OBJ-5 chunk 02: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23. **Both readings are kept verbatim in `OBJ5_C02_READER_B.md` § Disagreements**; this file only rules. Row number = order in that table. `orch` = services/signal-orchestrator.ts (reader A writes `so`).
Two rules applied throughout (Langston r4): a path stops at its **first sink**; **contained** needs a trace to the end of the path, so a grep of one file leaves the path **UNTRACED**.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | C2.12 | regime default on this routing call | **A** (B concedes): absent regime → `''` → `normalizeRegime` → `'STRUCTURAL_TRANSITION'`, feeding strategy routing, sizing and the queue | orch:2663-2664 |
| 2 | C2.13 | NaN confidence | **B**: NaN passes `??` (score-calculator.ts:47-48), `calculateFinalScore` throws (:59-61), caught at orch:2746 | as cited |
| 3 | C2.13 | sink paths | **both, union**: B's paths (global stability, ablation emit orch:2161, PRICE_CALC, validate range check) and A's (SQE input + AMR floor, `rtb_signals.confidence`, archive rows) are distinct paths; each keeps its first sink | orch:1135 `extendedMetrics.confidence \|\| 0.5`; orch:2161 |
| 4 | C2.14 | sinks past the first gate | **B**: first sink is the compression gate; A's :189-204 and metadata :231-232 are reached only past it and fall | strategies/inside-bar-reversal.ts:119 |
| 5 | C2.15 | cached-context P arm and throw T arm | **B**: a live cache hit returns before compute (no throw); a compute throw is caught by the caller | market-context-engine.ts:1268-1271 |
| 6 | C2.15 | strong-bull-trend sink | **A**: `atr <= 0` refuses | strategies/strong-bull-trend.ts:120 |
| 7 | C2.16 | can absent DBS reach the `?? undefined` lines without a throw | **B**: on a live cache hit `computeContext` returns the cached context and does not throw, so `orchestratorDbs` undefined reaches `?? undefined` and on to the detectors. **A's reading missed this path** | market-context-engine.ts:1268-1271; orch:3129-3130 |
| 8 | C2.17 | queue call line; pattern-pool and buffer HYBRID; valid-signal continuation | **A** on all three: the call is orch:1793 (B's 1798 is wrong); pattern-pool and buffer HYBRID skip this check; the TradingEngine continuation is UNTRACED beyond trading-engine.ts:70 | orch:1793, :2517 |
| 9 | C3.2 | arms | **both, union**: B's ticker fallback (S) and already-sided skip (P); A's metadata `{}` (S, orch:712) and not-sided telemetry (P) | orch:712 `metadata: { ...(rawSignal.metadata ?? {}), …}` |
| 10 | C3.2 | line cites | **A**: `knobs_unreadable` at orch:676, symbol at orch:679 | orch:676, :679 |
| 11 | C3.3 | levelSpec-absent `targetIsCap`; `r.reason ?? 'unknown'`; engine read of the stamp | **split**: `r.reason ?? 'unknown'` (**A**) is an S arm on this input (markets/venue-grid-resolver.ts:219). The `targetIsCap` default (**B**) belongs to the levelSpec input, not the grid stamp, and moves to that site's row. The engine read at active-execution-engine.ts:8384-8390 is past the first sink (the queue write, orch:1753) and falls | as cited |
| 12 | C3.4 | unmappable symbol returns first | **B** on the arm; the line is orch:898-902 (B cited 908-912) | orch:898-902 |
| 13 | C3.5 | T arm for other read failures | **B**: anything not `MoneyHeldUnavailable` is rethrown | orch:2407 |
| 14 | C3.7 | sized signal's volatility past the callback | **A (UNTRACED)**: `services/trading-engine.ts` has 0 lines matching `volatility\|hybridScore\|maxHoldingMs`, but that is one file, not the path | grep count 0 at the pin; trading-engine.ts:70 |
| 15 | C3.9 | cached stability classification | **A**: it has readers (governance-engine.ts:81, learning-cooldown.ts:132, :169) | as cited |
| 16 | C3.10 | missing pool entry: R or P | **B (P)**: `findEntry` returns null and the caller carries on with undefined fields; nothing is refused | active-filter-pool.ts:741 |
| 17 | C3.12 | `sizedSignal.hybridScore` past the callback | **A (UNTRACED)**, same reason as row 14 | as row 14 |
| 18 | C3.13 | which path | **both**: A's path stops at its first sink, the queue write (the engine reads at :8586 and on fall); B adds a second path, the returned sized signal read as QUANT | orch:3654 |
| 19 | C3.14 | VTS caller and TradingEngine metadata spread | **both**: A's VTS stamp (vts-runner.ts:1557, UNTRACED beyond) and B's metadata spread into trade metadata (trading-engine.ts:372, 425, 466) are separate paths | vts-runner.ts:1557 |

**AGREE:** C3.1, C3.6, C3.8, C3.11.
**Tally (description, not an error rate):** A 7 (rows 1, 6, 8, 10, 14, 15, 17) · B 7 (rows 2, 4, 5, 7, 12, 13, 16) · union or split 5 (rows 3, 9, 11, 18, 19); 19 rows.
**Carried to the assembled table:** row 11 moves the `targetIsCap` default to the levelSpec site's row; rows 14 and 17 stay UNTRACED, not contained.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).
