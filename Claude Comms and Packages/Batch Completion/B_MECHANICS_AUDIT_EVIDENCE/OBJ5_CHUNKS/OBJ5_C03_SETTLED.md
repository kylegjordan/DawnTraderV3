# OBJ-5 chunk 03: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23, except where a row says "not re-read". **Both readings are kept verbatim in `OBJ5_C03_READER_B.md` § Disagreements** (rows D1-D22); this file only rules. Rules applied: first sink per path; contained needs the path traced to its end; an arm must be an arm of the site's own input.

| row | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| D1 | C3.15 | `metadata.atr` to the queue | **A**: a second expression of the same resolution reaches the queue row | orch:1775 `atr: marketContext?.atr ?? sizingContext.atr,` |
| D2 | C3.15 | normalizer stats: UNTRACED or durable | **B**: `_stats` is written to disk | strategies/guard-eval-tracker.ts:164 `fs.writeFileSync(tmp, JSON.stringify({ … stats: Object.fromEntries(_stats) }))` |
| D3 | C3.15 | line cites for the gate arms | **B**: the file has 127 lines; invalid geometry :93, `rr < minRR` :111, `!(atr > 0)` :116. **A's :133-143 do not exist at the pin**; A's arms stand, its cites are replaced | core/calculations/signal-target-normalizer.ts (`wc -l` 127) |
| D4 | C3.17 | writer-side substitutions | **A**: both are S arms whose values join the same sinks | fx5-scanner.ts:1019 `let spread = 0.001;`; market-scanner.ts:793 `bidPrice > 0 ? … : 0` |
| D5 | C3.17 | throw for a class with no friction model | **B**: not an arm of this input (a missing spread/slippage/fee); the classes in scope have models. Not re-read; the ruling holds on scope either way | cost-model.ts (as A cites) |
| D6 | C3.17 | VTS sinks; ROI functions gate or log | **B**: the ROI check logs and does not return, so it is contained; B's maker/taker decision and booked-friction record are the sinks | vts-runner.ts:2285-2287 (`console.log(…VTS BYPASS…)`, no `return`) |
| D7 | C3.17 | VTS `pairFriction` | **A (UNTRACED beyond :5291)**: B cited the record field (:5394) but not the write call | vts-runner.ts:5394 `pairFriction: resolvedPairFriction,` |
| D8 | C3.17 | `frictionScore` past `getRankedPairs` | **B**: the only callers are routes.ts:703 (HTTP response, :752) and :1749 (reads regime only) | grep at the pin: callers routes.ts:703, :1749 only |
| D9 | C3.17 | market-indicators path | **B**: a path A missed (global friction, cached, then to orch metadata and VTS) | market-indicators.ts:325-331 |
| D10 | C3.17 | cost-environment percentiles | **B**: durable insert | cost-environment-writer.ts:255 `await db.insert(costEnvironmentSnapshots)` |
| D11 | C3.17 | aee:7844 a decision? | **B**: the open gate reads the stored `chosenNetEv` at aee:7900, not the expectancy result | active-execution-engine.ts:7900 `let _b72IsTradeable = _b72ChosenNetEv > 0;` |
| D12 | C3.17 | aee:8250 | **B**: traced; the try at :8250 is caught at :8251, and the economics feed `computeFillEconomics` (:8271, :8417), a decision | aee:8250-8251 |
| D13 | C3.17 | drift monitor: event? | **A**: `emitAlert` prepends to an in-memory list and writes to the console; no event | services/monitoring/cost-drift-monitor.ts:76-77, `console.warn` |
| D14 | C3.17 | fee-throw catchers | **both, union**: B's (aee:8251 wraps :8250; aee:7488 closes the try opened at :7062) and A's xStock dispatch catcher (active-dispatch.ts:299-302, counts `_dispatchErrors`) | as cited |
| D15 | C4.1 | S arm upstream of the refresh input | **B**: reprice, else refreshed, else stored, else undefined | rtb:1279-1280 |
| D16 | C4.2 | `logSkippedSignal` reachable? | **A**: only inside the ROI block, which neither production caller enters | sqe:539 `if (input.entryPrice && input.targetPrice && input.regime) {` |
| D17 | C4.3 | NaN plan entry | **B**: NaN passes the `=== undefined` check | sqe:342; rtb:1284 `planEntry: Number(signal.entryPrice)` |
| D18 | C4.5 | would-admit path | **A**: durable `would_admit_threshold` | would-admit-cache.ts:54; signal-eval-archiver.ts:407 |
| D19 | C4.8 | fire-and-forget P arm | **A**: not awaited, so the build returns the sized signal as if queued | orch:1793 (no `await`); orch:2279 |
| D20 | C5.3 | arm class and plan-price sink | **A**: P (nothing is refused; no retirement, row continues), and the extra path to the SQE Net EV gate stands | core/rtb/rtb-price-retirement.ts:56; rtb:1279-1280 |
| D21 | C5.4 | the retained row afterwards | **A**: left queued and still rankable; the ranker's other filters were not re-read by either reader, so "rankable" is conditional on them | rtb:1139-1146 (`return`, "signal left queued for retry … NOT deleted"); rtb:1429 |
| D22 | C5.6 | T arm on missing floor constants | **B**: the required getter throws out of `getRankedSignals` | rtb:291 `getCachedNumberRequired('rtb_ranking', 'min_atr_fraction_floor', _RTB_GK)` |

**AGREE:** C3.16, C4.4, C4.6, C4.7, C4.9, C4.10, C5.1, C5.2, C5.5, C5.7. Line note on C3.16: reason string orch:1311, return orch:1316.
**Tally (description, not an error rate):** A 9 (D1, D4, D7, D13, D16, D18, D19, D20, D21) · B 12 (D2, D3, D5, D6, D8, D9, D10, D11, D12, D15, D17, D22) · union 1 (D14); 22 rows.
**Carried to the assembled table:** D3 replaces reader A's normalizer line cites; D7 stays UNTRACED; D21 is conditional on the ranker filters.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).

## Patched after the widened third-reader sample (OLD, 2026-12-23)

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| D-P1 | C4.8 | "Signal not queued" holds only for a throw before the upsert | **CORRECTED, re-read by OLD:** after the RTB row is written, two awaited calls run outside any `try` in `queueSQESignal`; a throw from either rejects to the orchestrator's `.catch`, which counts and logs `[RTB_QUEUE_DROP][CRITICAL]` for a signal whose row IS committed. The R arm's sink is therefore a drop counted for a queued signal on that path (the pre-audit's P-1 note already named this for the counter; the record's arm text did not) | rtb:3048 `signal = await storage.upsertRtbSignal(insertData);` (try :3047-3054); rtb:3106 `await this.getPoolSize(input.mode)`, rtb:3112 `await tclWatchdog.checkSignalThresholdLive(input.mode);`; orch:1793 `.catch(err => {` → `recordQueueFailure` |
