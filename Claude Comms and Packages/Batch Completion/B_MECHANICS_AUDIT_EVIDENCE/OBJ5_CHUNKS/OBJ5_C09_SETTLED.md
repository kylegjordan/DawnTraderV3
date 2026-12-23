# OBJ-5 chunk 09: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23, where the row says so; where reader B re-read the line and conceded, the concession is accepted and marked. **Both readings are kept verbatim in `OBJ5_C09_READER_B.md` § Disagreements.** Abbreviations as in the chunk site list (`orch` = `services/signal-orchestrator.ts`, `mce` = `services/market-context-engine.ts`, `sqe` = `core/filters/signal_quality_evaluator.ts`, `rtb` = `core/rtb/ready_to_buy_service.ts`, `aee` = `services/active-execution-engine.ts`). Rules: first sink per path, every path; contained needs the path traced to its end; an arm must belong to the site's own input.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | N10 | arm class; per-pair fetch failure; detector count | **A** (B concedes): nine detectors, and the per-pair fetch failure is a real absence arm inside the scanner | orch:3588 (ninth detector); services/multi-timeframe-scanner.ts:163-164 |
| 2 | N11 | phase consumer; mapper lines | **A** (B concedes): the phase goes on to `applyPhasePreference`; mapper at kraken.ts:318-327 | orch:1886; exchanges/kraken/kraken.ts:318-319 |
| 3 | N11 | **a durable path both readers missed** | **NEW, found by B in Phase 2, re-read by OLD:** the phase and phase age are written to the pair-scan archive | mce:1563 `archivePairScan({`, mce:1583-1584 `phase,` `phaseAgeSeconds,` |
| 4 | N12 | line cites; cap reached as an R arm | **A** on the cites (B concedes); A's R arm for cap reached stands | per-underlying-cap.ts:151, :159, :167; orch:1528, :1542 |
| 5 | N13 | the `passed` line | **A** (B concedes) | sqe:630 `const passed = failures.length === 0;` |
| 6 | N14 | zeroed metrics and thresholds: contained, or folded into R | **B (an S arm, contained)**, **widened by OLD**: B grepped only the orchestrator and RTB. Inside the SQE file three helpers read `.metrics`/`.thresholds`: `getPrimaryFailureReason` (sqe:824), `isMarginallySafe` (sqe:842, returns false for a failed result) and `evaluateBatch` (sqe:908). `git grep -n "getPrimaryFailureReason\|evaluateSignalBatch\|isMarginallySafe\|\.evaluateBatch("` over `server shared scripts` (tests included) finds only their own definitions and sqe:909 → **UNREACHED-ASSERTED** for those readers; contained on every reached path | sqe:423-424; sqe:824, :842, :908-909 |
| 7 | N15 | holder lookup substitutes null | **B**: an S arm on the same existing-position read, written to the durable eval archive; A listed only the decision | rtb:2819-2825, :2845 |
| 8 | N16 | durable record of the refusal | **A** (B concedes): the promotion path writes an attempt-audit row; the same row applies to N17's refusal | aee:7437; aee:585 |
| 9 | N18 | alert condition | **union**: A's alert rule stands, and B's note is also true — the streak is keyed by position across refusal reasons, so an earlier refusal of another kind raises it | aee:5595 `const streak = (this._closeRefusalStreak.get(key) ?? 0) + 1;` |
| 10 | N19 | pending-maker refusal write; line cites | **B** for the write A did not list; cites per B's code column | aee:2628 (`recordPaperMakerRefusal`); aee:4164, :4166, :4445 |
| 11 | N20 | flatten's older row: S or P; raw exit fill | **union**: an older real row in place of the newest is a substitution (B's S); A is right that a raw exit fill gives a null snapshot (B concedes) | services/execution/depth-source.ts `allowLastTwoSided` branch; aee `: !rawExitFill ? await getDepthSnapshot(...) : null;` |
| 12 | N21 | weather-report consumer | **A** (B concedes): a decision (storm/chop triggers) and a durable ledger insert | services/amr-weather-report.ts:428, :497 |

**AGREE:** N17, N22.
**Tally (description, not an error rate):** A 6 (rows 1, 2, 4, 5, 8, 12) · B 3 (rows 6, 7, 10) · union 2 (rows 9, 11) · new to both 1 (row 3); 12 rows.
**Carried:** row 3 is a sink neither reader listed; it is the kind of miss the third-reader sample exists to measure, and is counted there as found by the double-read, not by the sample.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).
