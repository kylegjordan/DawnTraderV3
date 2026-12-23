# OBJ-5 chunk 04: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23. **Both readings are kept verbatim in `OBJ5_C04_READER_B.md` § Disagreements**; this file only rules. Row number = order in that table. Rules: first sink per path; contained needs the path traced to its end, so a grep-only "contained" is UNTRACED.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | C5.8 | non-finite `netRewardToRisk`; absent metadata | **A**: both S arms exist | rtb:2417 `Number.isFinite(…) ? … : -Infinity`; rtb:2352 `signal.metadata ?? {}` |
| 2 | C5.10 | `TCL_ACTIVATED` also written to a trace file | **A**: durable append | lib/event-bus.ts:112-113 `appendFileSync(… tcl_event_trace_${dateStr}.log …)` |
| 3 | C5.10 | T arm out of `queueSQESignal` | **B**: the only non-test caller catches it | grep at the pin: sole caller signal-orchestrator.ts:1793 `.catch(err => …)` |
| 4 | C6.2 | dry-run would-blocks: memory or durable (also C7.1, C7.6) | **A**: drained into a ledger insert | services/amr-weather-report.ts:583 `void writeLedgerRow(report, drainWouldBlocks(assetClass));`, :497 insert |
| 5 | C6.3 | T arm catcher | **A**: the pass-level catch logs it | aee:7489 |
| 6 | C6.4 | the 7542 path: contained or UNTRACED | **A (UNTRACED)**: both readings rest on greps; contained is not shown | aee:7542 |
| 7 | C6.5 | absent class keys settings at `'*'` | **B**: the class falls back to the `'*'` wildcard key on both settings reads | rtb:1891, :1923 `assetClass: _p11Class ?? '*'` (`_p11Class = asValidAssetClass(signal.assetClass)`, rtb:1887) |
| 8 | C6.7 | notional absent at the guardrail candidate | **B (conditional)**: reached only if a caller skips `processSignal`'s refusal | aee:7684 `preComputedNotional: signal.estimatedValue,` |
| 9 | C6.7 | dry-run would-be-trade list | **neither complete; corrected**: held in memory, served by `getDryRunNoGuardrailsSummary` (A's name is right), **and written to a file by `exportDryRunToFile`** (durable), which a route calls | services/aj19-max-position-diagnostic.ts:224, :408, :435 `fs.writeFileSync(filepath, …)`; routes.ts:2976 |
| 10 | C7.1 | AMR disabled / enforce-below-floor as arms | **same behaviour, A's presentation** (arms, not sinks) | aee:9393-9395 |
| 11 | C7.2 | line of the pass/fail decision | **B**: aee:7900 (7911 is a comment) | aee:7900 |
| 12 | C7.4 | does `cachedStability` reach a live decision | **A**: `applyGovernance` and `replayDeferredUpdates` have no non-test caller, so B's two "decision" reads are not reached; UNTRACED beyond the route response | grep at the pin: definitions only, governance-engine.ts:76, learning-cooldown.ts:131 |
| 13 | C7.6 | unstamped positions: S or P | **A (P)**: left out of the count, nothing substituted | aee:9380 |
| 14 | C7.9 | arms inside the gate after the site range | **A** on the arms, at the corrected lines aee:1296-1312 (A's cites run late) | aee:1296 `if (bs.ok && _noUsableRef) {`, :1298 |
| 15 | C7.9 | B's depth-source cites | **A's cites hold**; correct lines are 149, 152-154 and the catch at about 209-212. B's 187 / 228-230 / 191-192 are not used | depth-source.ts:149, :152-154 |

**AGREE:** C5.9, C6.1, C6.6, C7.3, C7.5, C7.7, C7.8, C7.10.
**Tally (description, not an error rate):** A 10 (rows 1, 2, 4, 5, 6, 10, 12, 13, 14, 15; row 10 presentation only) · B 4 (rows 3, 7, 8, 11) · corrected beyond both 1 (row 9); 15 rows.
**Carried to the assembled table:** row 9 adds the file export as a durable sink; rows 6 and 12 stay UNTRACED.
**Reader A's UNTRACED list for this chunk** (C5.10, C6.4, C6.7, C7.4, C7.9): C5.10 is now traced (row 3); C6.4 and C7.4 stay UNTRACED; C6.7 is traced to the file export (row 9); C7.9's arms are placed (row 14).

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).
