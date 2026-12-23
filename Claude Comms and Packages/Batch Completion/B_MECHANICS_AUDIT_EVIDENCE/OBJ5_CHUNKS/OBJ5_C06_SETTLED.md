# OBJ-5 chunk 06: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23. **Both readings are kept verbatim in `OBJ5_C06_READER_B.md` § Disagreements**; OLD's earlier note on C10.4 is `OBJ5_C06_OLD_NOTES.md`. Rules: first sink per path, every path; contained needs the path traced to its end; an arm must belong to the site's own input.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | C10.2 | T arm on the close's depth read | **A (structural)**: the depth read sits before the `try` that guards the close, so a throw would leave `closePosition` (B concedes). OLD found no throwing read in the crypto branch (`getBookForFill`: map reads and filters) and the xStock branch catches; the arm stands as reachable only through an unseen throw | aee:6032-6033 (`_closeSnap` built) before aee:6061 `try {`; depth-source.ts:121-123 |
| 2 | C10.3 | sinks after the close event | **B**: the event is the first sink on that path; the daily-loss handler takes the mode, not the P/L. A's walk-above-witness grade and outcome EMA are separate paths and stay | aee:1871 `evaluateDailyLossBudgetOnClose(_dlbMode)` |
| 3 | C10.3 / C10.6 / C10.9 | i1 and C5 stores: contained or UNTRACED | **A (UNTRACED)** for i1: the store is read by a route and termination through the response is not proven. C5 is a log line only: contained | i1-trade-lifecycle-diagnostics.ts:335-337 |
| 4 | C10.4 | price-0 fill on a bid list with no positive price | **A on the code; UNREACHABLE from every current producer** (OLD traced all four: crypto book, xStock snapshot, raw xStock exit proof, cold reference). Recorded as **contained, no producer**; reopens only if a producer stops filtering | depth-walk.ts:111/117 `?? 0`; full trace in `OBJ5_C06_OLD_NOTES.md` |
| 5 | C10.5 | null depth config: S or R | **B's split stands**: an S arm (warmth check skipped, `_fillWarm` stays true) and the R end state (`no_depth_config`) are both real | aee:6084 `if (_closeCfg && !rawExitFill) {`; op:126 |
| 6 | C10.9 | how far past the first sink | **B**: the bounded rule stops at the first sink; A's c13/c14 listeners are further subscribers of the same event and are not separate paths | data-aggregator.ts:136; lib/event-bus.ts:112 |
| 7 | C10.10 | accumulators on the unguarded arm | **B**: the unguarded close evicts them; A covered only the guarded arm | aee:6709 `if (!guardedClose \|\| committedGuardedClose) {` |
| 8 | C10.12 | AJ16 ring: contained or UNTRACED | **A (UNTRACED)** (B concedes): a summary reader exists and was not followed | aj16-rtb-diagnostic.ts:392-393 |
| 9 | C10.13 | extra arm; catch line | **A** (B concedes): the kill-switch read returns false for a missing row; `recordEvalFailure` at :383 (defined :233). B's 386-388 and 249-252 not used | guardrail-policy.ts:506; daily-loss-budget.ts:383, :233 |
| 10 | X1.2 | slope S arm | **A** (B concedes): short prior window or non-positive prior ATR gives slope 0, which feeds the DBS store and the MCE | xsScan ~862-869 |
| 11 | X1.2 | stale store entry expiry | **A**: the earlier entry stays until the pair hard expiry | core/metrics/directional-bias-store.ts:209, :229 |
| 12 | X1.3 | friction-store and DBS-weight sink paths | **B**: two extra paths A did not list (static spread fallback in the cost model, decision; weight 0 into the DBS median, decision) | core/math/cost-model.ts:247-251; xsScan:895 |
| 13 | X1.3 | spread-gate line | **A**: global-filter.ts:180 | `if (maxBidAskSpread > 0 && bidAskSpreadPct >= 0 && bidAskSpreadPct > maxBidAskSpread) {` |
| 14 | X1.4 | strategy gate and MCE cache path | **A**: both paths exist; the cache path is UNTRACED | strategy-engine.ts:223, :976; mce:1495 |
| 15 | X1.5 | taker twin skipped | **A** (B concedes): a decision sink path | xsEval:1481-1492; core/trading/pending-maker-logic.ts:235 `return { kind: 'skip', reason: 'no_entry_ask' };` |
| 16 | X1.6 | bad last close still feeds DBS | **A** (B concedes): decision sink via the store and `dbsBySymbol` | xsScan:861, :895 |
| 17 | X2.1 | detect-input path and cache readers | **union**: B traced the at-queue score and detect paths; A's cache-reader list stands but its vts-runner cite is wrong — the call is at vts-runner.ts:2896, not :3107 | orch:1180-1183; active-dispatch.ts:291-292; vts-runner.ts:2896 |

**AGREE:** C10.7, C10.8, C10.11, X1.1, X1.7.
**Tally (description, not an error rate):** A 11 (rows 1, 3, 4, 8, 9, 10, 11, 13, 14, 15, 16) · B 5 (rows 2, 5, 6, 7, 12) · union 1 (row 17); 17 rows.
**Carried to the assembled table:** row 1 is an arm with no seen throw site; row 4 is contained with no producer; rows 3, 8 and 14 stay UNTRACED.
**Reader A's UNTRACED list for this chunk** (C10.3, C10.4, C10.6, C10.9, C10.12, X1.4, X2.1): C10.4 is now traced (row 4); C10.9's further listeners are out of bound (row 6); the rest stay UNTRACED.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).

## Patched after the third-reader sample (OLD, 2026-12-23)

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 18 | X1.5 | the ticker read throwing | **ADDED, re-read by OLD:** a T arm the record omitted. The read that produces the entry quote has no local catch; a throw abandons the whole xStock scan cycle in `runCycle`'s catch, which logs and counts it (`diag.errorCount`) and does not rethrow. No pair is evaluated that cycle. Found by the third reader (`OBJ5_THIRD_READER_SAMPLE.md`); the one RECORD WRONG in that sample, so the RULED stratum is widened (pre-audit §3.2) | asset_classes/xstock_spot/scanner.ts:643 `const tickerResult = await db.execute<TickerSnapRow>(sql\``, inside the `try` opened at :488; :1156 `} catch (err) {` … :1160 `this.diag.errorCount += 1;` |
