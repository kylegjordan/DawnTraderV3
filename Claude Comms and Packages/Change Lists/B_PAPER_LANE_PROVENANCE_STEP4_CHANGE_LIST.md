# B-PAPER-LANE-PROVENANCE (row 106, #1059) — STEP 4 CHANGE LIST

**READY AT:** `origin/migration/aws-supabase` **`789a67043`** (one code commit; this file lands in the commit after it).
**CI:** not yet run at a ref containing it; Step 5 gates on it and I will cite the run.

| # | field | value |
|---|---|---|
| **i** | DECLARED CHANGE-CLASS | `architecture` (scope header, `B_PAPER_LANE_PROVENANCE_SCOPE.md:3`) |
| **ii** | DOC SET for `architecture` | SCOPE **present** · PRE_AUDIT **present** (r3 + the D-1/D-2 fold in this commit) · COMPLETION_REPORT, BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP **owed at Step 10** (P7) |
| **iii** | STEP-2 REFERENCE | `Claude Comms and Packages/Scope Files/B_PAPER_LANE_PROVENANCE_PRE_AUDIT.md`; Step-2 PROCEED `1585227088510713958`; r3 re-read PROCEED `1585231413886853131` (D-1, D-2 folded here; D-3 named for the Step-6 turn) |

**THE ONE GATE:** clear or send back the Step-3 diff below. No migration, no deploy in this step; Step 6 waits for row 100 (KD-185, KD-207 r4).

---

## 1. What was built, by plan item

| plan | file(s) | what |
|---|---|---|
| P1 crypto | `server/services/signal-orchestrator.ts` (`evaluateSymbol`, after `const ohlcAsAny = ohlcData as any[];`) | a lazy per-symbol base from the 1H cache candles converted by value (`cacheCandlesToProvenanceBars`: string prices → numbers, `time` seconds → ms) plus the `indicators` object the detects receive; `stampProvenance(rawSignal[, key])` on the line after each of the **18** `rawSignal.symbol = symbol;` sites; the eight pattern-input detects record the pattern `buildPatternInputForStrategy` picked |
| P1 pattern pool | same file, `evaluateMarket` pattern loop | base from that loop's own `candles` (already numeric, ms); pattern marked captured by construction (`foundOnRecordBars = true`) |
| P1 hybrid | `hybrid-integration.ts` (`QuantSignal.decisionProvenance?`, `HybridSignal.patternTimeframe?`, returned on the hybrid) · orchestrator quant map + `rawHybridSignal` | the parent's record rides `...q`; the hybrid gets a fresh copy plus the matched pattern and its own timeframe |
| P2 xStock | `eval-cycle.ts` (dispatch call passes `decisionProvenance: _provBase`) · `active-dispatch.ts` (input field; `attachDecisionProvenance(rawSignal, input.decisionProvenance)`) | |
| P3 | orchestrator A0 (`fill_policy`), A1 (`sqe`), admitted · `refusal-capture.ts` passthrough | `provenanceForWrite(dp, mode, class, stop, target)`: A0/A1 native `rawSignal.targetPrice`, admitted `_b2Target` |
| P4 | (a) orchestrator admitted `gateDecision.signalId` · (b) `ready_to_buy_service.ts` `enrichedMetadata.decisionSignalId` · (c) engine admitted `gateDecision.signalId` + `decisionSignalId` · (d) RTB pair-exclusivity `gateDecision.signalId` | |
| P5 | `signal-eval-archiver.ts` counters · `routes.ts` `GET /api/analytics/provenance-capture-status` | four causes keyed `<run mode>/<asset class>`; the F-7 comment at the provenance enqueue |
| shared helpers | `signal-eval-archiver.ts` | `DecisionPatternProvenance`, `patternProvenanceFor`, `attachDecisionProvenance`, `provenanceForWrite`, `cacheCandlesToProvenanceBars` |
| carrier type | `strategy-engine.ts` | `StrategySignal.decisionProvenance?`, commented never to be renamed `ohlcData` |
| P6 | `b-paper-lane-provenance.test.ts` (27) · `-rtb.test.ts` (4) · `-xstock.test.ts` (3) | below, §3 |

---

## 2. Deviations from the plan text — each declared, none silent

**(a) The pattern fields live on the archive row, not the provenance row.** P1 says *"record that pattern's timeframe, type and strength in the provenance"*. `signal_eval_provenance` has fixed typed columns and none for a pattern; adding them is a migration this batch did not plan. So the pattern goes on the 1:1 archive row the provenance row links to, at `features.provenance_pattern` = `{timeframe, type, strength, barsCaptured}` — written **only** when a provenance row is written (same `archiveId` gate). The join is one hop: `signal_eval_provenance.archive_id = signal_eval_archive.id`. If you want columns instead, that is a migration plus a backfill-free addition; say so and it becomes Step 9 work.

**(b) The counters have their own read route, not "the existing archiver stats surface".** The only existing reader of the batch-writer stats at the ref is the Drift Dashboard aggregator (`git grep getArchiveStats` → `drift-dashboard-aggregator.ts:889,:1064`, nothing else outside tests), which runs database reads and is not opened on staging (#1037). The route is read-only, authenticated, in-process counters only, no database read; it also returns the batch writer's per-table stats for the two linked tables so Step 7 reads overflow from the same response.

**(c) The counters are keyed by run mode as well as asset class.** Not in P5's text. The VTS writes through the same `archiveSignalEval`, and the crypto VTS supplies provenance, so a class-only key would pool VTS drops into the paper figures P8 reads.

**(d) `no_bars` is counted at the write sites through `provenanceForWrite`**, as P5 says ("at the call sites"). A signal writes at most one of A0, A1 or the orchestrator admitted row (each refusal ends its path), so an unstamped signal counts once.

---

## 3. Evidence

- **tsc baseline:** `node scripts/check-tsc-baseline.mjs` by hand at the pre-rebase `f7272f6be` → 313 = baseline 313, no regressions. That run predates the rebase, so it is not evidence for the pushed commit; the gate for the pushed code is CI at a ref containing it — run `51332024615` at `2f929c902` (contains `789a67043` and the fold `11567e6cc`), cited per job in the Step-5 record. *(Struck at Langston Step-4 C-3: a wall-clock inference about the push guard, which cited no output.)*
- **New tests: 35, all pass** (the two-case `it.each` counts as two; first written as 34, Langston Step-4 C-3). Runtime: conversion (seconds → ms, a seconds value would fail), copy-not-reference (mutating the source bars, the base, or a sibling signal does not reach the record), no `ohlcData` key, per-class row equality with the detect inputs (forming bar, settled count and hash, all six indicator scalars, resolved levels), the four drop causes with a positive control each and the VTS/paper split, the pattern written / not captured / untagged cases, refusal-capture passthrough, the hybrid's `patternTimeframe` and carried record through the real `detectConfluence`, the xStock dispatch copy, **the re-issue chain through the real `queueSQESignal` twice and the real `executePromotedSignal`** (trade `originalSignalId` = birth 1, `decisionSignalId` = birth 2, levels from birth 2). Source fences only where a unit test cannot drive the market path: the 18-stamp-per-18-births count, the three `provenanceForWrite` calls and their targets, the admitted `signalId`, the upsert's conflict set, the engine literal.
- **Mutation-proved (each test shown able to fail):** sharing `formingBar` instead of copying → 2 failures; renaming the RTB `decisionSignalId` key → the re-issue test fails. Both restored byte-identical (`cmp`).
- **Full suite, local (Windows, all 549 files in parallel):** 22 files failed. With my server changes stashed, the same 22 run alone gave 15 failures. They fail without this batch. The other 7 pass when run alone with my changes in place; under full parallel load they hit 5 s test time limits, and one was an SQE cache read racing (0.35 against 0.55). Two runs of the full suite gave 25 and 22 failing files, which shows that load flakiness. **CI is the gate** (Step 5); I do not call the local suite clean.

---

## 4. What this diff does NOT establish

- That the 1H cache candles' last bar is the bar the detect treated as forming on every strategy — the record copies exactly what detect received, which is the claim; how each detect reads the last bar is unchanged and unexamined here.
- Live pairing and join rates — Step 7 (P8), after deploy.
- `#1275` (refresh writes back on the id alone) is not fixed; P8 detects its wrong-birth joins.
- The counters reset on restart (P8's per-boot reading rule).
- **Indicator parity for three crypto detects (Langston Step-4 C-1).** `detectABCDLong`, `detectBreakout` and `detectRangeTrading` (`strategy-engine.ts:333`, `:613`, `:827`) take the bars and no `TechnicalIndicators`, yet their rows carry the full `ind_*` set: for them those values are the symbol's decision-time MCE state, not detect inputs (`ind_atr` is still read, by the reachability guard, for every birth). Indicator parity is assertable only for the 15 detects that take `indicators`; a parity miss on these three is not a capture defect.
- **The `no_bars` counter counts decisions, not missing rows (C-2).** It ticks when a decision reaches a write site without provenance, before the write can return early (`refused_no_signal_id`, `stamp_missing`, `kill_switch_off`), so P8 compares it with row denominators as decisions, never as rows.
