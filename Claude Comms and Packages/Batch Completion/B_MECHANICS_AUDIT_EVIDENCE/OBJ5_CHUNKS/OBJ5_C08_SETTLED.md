# OBJ-5 chunk 08: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23, where the row says so; where reader B re-read the line and conceded, the concession is accepted and marked. **Both readings are kept verbatim in `OBJ5_C08_READER_B.md` § Disagreements.** Abbreviations as in the chunk site list (`aee` = `services/active-execution-engine.ts`, `rtb` = `core/rtb/ready_to_buy_service.ts`, `fx5` = `services/fx5-scanner.ts`, `orch` = `services/signal-orchestrator.ts`, `rra` = `services/rtb-retirement-ask.ts`, `xt` = `core/trading/exit-trigger.ts`). Rules: first sink per path, every path; contained needs the path traced to its end; an arm must belong to the site's own input.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | X4.1 | T arm: the upsert throws | **dropped (own-input rule)**: a write failure is not an arm of the input (`volume24h`); B says so in its row. A's S and P arms stand | rtb:3048 `storage.upsertRtbSignal(insertData)` |
| 2 | X4.2 | unpriced-pass counter and promotion refusal | **B**: a durable row update and a later decision A did not list | rtb:1356-1358; rtb:1941-1944 |
| 3 | X4.2 | non-finite stop; no price-shadow row | **A** (B concedes) | rra:72; rtb:1209 |
| 4 | X4.3 | knob read throws; expired cache entry | **A** (B concedes the knob arm, which belongs to resolving sigma). The expiry arm is A's reading alone: **NOT RE-READ by a second reader** | aee:3527-3535 |
| 5 | X4.6 | `liveness_error` arm | **A** (B concedes) | price-liveness.ts, outer catch |
| 6 | X4.7 | sinks of the refusal arms | **A** (B concedes): the price-skip streak, its comparison with the setting and the alert are real effects | aee:1450-1460 |
| 7 | X4.8 | hollow below cap: price-skip or not | **B**, re-read by OLD: the hollow branch records a book-state event and continues; it does not call `_recordPriceSkip` | aee:3785-3809 (one `continue`, no `_recordPriceSkip`) |
| 8 | X4.8 | unvalidated price-skip | **A** (B concedes) | aee:3939-3941 |
| 9 | X4.8 | validated but crossed or non-finite sides | **A** (B concedes) | aee:3976 |
| 10 | X4.8 | shared price cache and pending-maker paths | **A's paths** (B concedes), **with A's line corrected**: the cache write is aee:4006, not :3982 | aee:4006 `livePricingAdapter.updateCache(…)`; aee:4208-4212 |
| 11 | X4.9 | armed with no bid: R or P-then-R | **A (P, then the evaluator refuses)**, with its sinks; the evaluator lines are A's alone (B did not open the evaluator): **NOT RE-READ by a second reader** | xt:87 |
| 12 | X4.9 | B's own cite | **B's correction accepted**, re-read by OLD: the ordinary evaluation passes the trigger at aee:5171, the outage evaluation at aee:5082 (same expression on both lines) | aee:5082, aee:5171 `triggerPrice: exitTrigger.price,` |
| 13 | X4.11 | row absent; no quote; storage throw | **A** (B concedes) | aee:5890-5893; aee:6004 |
| 14 | X4.11 | replay-refusal state: contained or read later | **A** (B concedes): the refusal map is read later and ends the replay hold | aee:4486; aee:1820 |
| 15 | N1 | `passesMetricFilter`: contained or UNTRACED | **A (UNTRACED beyond fx5:1126)**: B's "no other reader found" is a grep, which the rules do not accept as containment | fx5:1126 |
| 16 | N2 | VTS family tagging | **B**, re-read by OLD: the scan diagnostics reach the VTS runner's family tagging, so A's UNTRACED closes on a decision input | vts-runner.ts:5782-5785 |
| 17 | N3 | pattern pool `?? 0` | **B**: a path A did not list | fx5:1415-1416 |
| 18 | N5 | null spread becomes 0 | **A** on the code (B concedes); whether any survivor carries null was not measured | fx5:1028-1033 |
| 19 | N5 | readers of the cost cache | **B**, re-read by OLD: the scanner writes the cache as `('crypto_spot', symbol)` and the governed reader reads the same key, which feeds the RTB geometry and expectancy, so A's UNTRACED closes on a decision | fx5:1038 `setCostMetrics('crypto_spot', normalizedSymbol, { spread })`; core/math/cost-model.ts:232; rtb:815 |
| 20 | N6 | pool object to the orchestrator's VN veto | **B**, re-read by OLD: the pool entry carries no VolNoise, and the orchestrator computes its own from its candles before the veto, so the scanner's value does not reach it. A's path is dropped | orch:2833 `const VolNoise = calculateVolNoise(closePrices);`; orch:2858 |
| 21 | N6 | fewer than 3 prices gives 0.5 | **A** (B concedes) | utils/analysis-utils.ts:140 |
| 22 | N9 | missing `vnMax` gives 0.93 | **A** (B concedes) | orch:2335 `parseFloat(activeQuantFilters?.vnMax ?? '0.93')`; orch:2858 |

**AGREE:** X4.4, X4.5, X4.10, N4, N7, N8.
**Tally (description, not an error rate):** A 14 (rows 3, 4, 5, 6, 8, 9, 10, 11, 13, 14, 15, 18, 21, 22) · B 7 (rows 2, 7, 12, 16, 17, 19, 20) · dropped by rule 1 (row 1); 22 rows.
**Reader A's UNTRACED list for this chunk** (X4.5, X4.6, X4.8, X4.9 partial; N1, N2, N5-N9): N2 and N5 now end in decisions (rows 16, 19); N6's orchestrator path is dropped (row 20); the rest stay UNTRACED, including N1 (row 15).
**Two legs rest on one reader** (rows 4 and 11) and are labelled NOT RE-READ; the third-reader sample should include one of them.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).
