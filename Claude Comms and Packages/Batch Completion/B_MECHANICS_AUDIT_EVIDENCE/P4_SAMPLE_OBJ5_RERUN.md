# P-4 sample of OBJ5_RERUN_PIN.md

**Pin:** `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (scratchpad `pin101m`; `git rev-parse HEAD` matched, `git status --porcelain` printed nothing).
**Rule:** pre-audit §3.2, with hop added to the error definition (§3.3). Static reading only; nothing run; `code-refs.mjs` not used. No judgement on behaviour.
Paths are under `server/`. Abbreviations as in the table.

## Result

| stratum | rows | drawn | errors | row fired | result |
|---|---|---|---|---|---|
| 1: all rows | 173, k=14 | 13 (rows 1, 15, ..., 169) | **8** | "2 or more at the original size" | **re-run in full** |
| 2: NEW rows | 22, k=3 | 6 (N1, N4, N7, N10, N13, N16) | **2** | "2 or more at the original size" | **re-run in full** |

No stratum had 0 errors. No widening is called for by either count.

**Selection note.** "Every k-th from row 1" gives 13 rows, not 12 (row 169 = 12*14+1), so all 13 were read. Stratum 2 was cut at the instructed 6 (the literal every-3rd rule would also reach N19 and N22; not drawn).

**Robustness.** Some errors are judgement calls about the definition (marked below). Stratum 1 still has 3 or more without them (C2.6, C3.17, X2.8), with or without row 169. Stratum 2 has one undisputed error (N7); see the last section if N1 is not accepted.

## Stratum 1

| # | row | verdict | what was read |
|---|---|---|---|
| 1 | C1.1 | **ERROR (mark only)** | Arms and lines correct (`fx5:658-662`, `:1806-1808`). Marked SAME while the row itself says a throw arm was added; `OBJ5_CHAIN_TRACE_PIN.md` has one REFUSES arm. By the table's own status definition an added arm is CORRECTED. |
| 15 | C2.6 | **ERROR (sinks incomplete)** | `orch:2564`, `:2819` correct. The substituted `0` is not only "memory context": `computeContext` puts it in `indicators.volume` (`mce:1456`), feeds it as the weight to `directionalBiasStore.updatePair(..., volume24h ?? 0)` for crypto (`mce:1524-1529`), and writes it to the pair-scan archive (`mce:1582`, `features.volume24h`). |
| 29 | C3.3 | CORRECT | `orch:736-737`, `:807-901`; `markets/venue-grid-resolver.ts:194-219`, `:222-245`. Passthrough, reject, stop-distance and unmappable arms present. |
| 43 | C3.17 | **ERROR (arm condition wrong, sinks incomplete)** | The default-slippage substitution is conditioned on "cache miss" only. `setCostMetrics` also does `slippage: Math.min(data.slippage ?? DEFAULT_SLIPPAGE, MAX_COST_BOUND)` on every write, and both scanner writers pass `{ spread }` only (`fx5:1038`, `services/market-scanner.ts:797`), so it is substituted on cache hits too. An unkeyable symbol gets the defaults uncached (`cost-cache.ts:194-197`). Sink named is the cache only; `getCachedCostMetrics` serves it onward (`cost-model.ts`, crypto branch). Observation, not counted: the input says "crypto spread / slippage" and the cache is crypto only, class column says shared (the fee leg is shared). |
| 57 | C5.4 | CORRECT | `rtb:1139-1146` warns and returns; row stays queued. |
| 71 | C7.1 | **ERROR (arm missing / condition wrong; judgement call)** | `aee:9390` is `signalMetadata.regimeConfidence \|\| signal.confidence \|\| 0.5`. The only arm is "absent; 0.5". With `regimeConfidence` absent and `signal.confidence` present, `signal.confidence` is substituted; no arm says so (compare C2.13 and C5.8, which list cross-field fallbacks). The code column does show the chain. |
| 85 | C8.5 | CORRECT | `aee:8586-8587`; sinks `:8704-8705`, `:8832-8833`. |
| 99 | C9.9 | **ERROR (mark only; judgement call)** | `aee:5551-5561` arms correct. A "max hold disabled" arm was added relative to the original row, and it is marked SAME. |
| 113 | X1.1 | CORRECT | `xsScan:818-822` throws; `:1156-1161` logs and counts. |
| 127 | X2.8 | **ERROR (sinks incomplete and partly wrong)** | `xsEval:713-719`. The `0`s also flow through `regimeWeight`, which the row does not name: `:1270` (VTS open record) and `:1355` (features payload). `finalScore` is not a VTS trade field (`:1267` says it is omitted); it goes to the archive only. |
| 141 | X4.1 | **ERROR (wrong SAME mark)** | `rtb:3011` correct and `S: null` matches the code. The original row says PASSES; the arm class changed to SUBSTITUTES and the row is marked SAME. |
| 155 | N4 | CORRECT | `fx5:1015`. Note: `tradeCount` appears nowhere else in `fx5-scanner.ts` (grep), so the substituted `100` has no reader in that file; the row names no sink. |
| 169 | N18 | **ERROR (wrong hop)** | Arms and lines correct (`aee:5984-5991`). Hop says "execute"; the code is inside `_closePositionBody` (`aee:5812` onward), the close path (hop map "F->closed"). Also noted, not separately counted: `aee:5989-5990` is already cited by original row C10.5, so "NEW" is doubtful. |

## Stratum 2

| row | verdict | what was read |
|---|---|---|
| N1 | **ERROR (arm missing; judgement call)** | `fx5:705-710`. Row lists only the absent-row substitution. A throwing `getScreenerFilters` goes to the outer catch (`:1806-1808`, logs `Scan error`, returns null). The table lists that arm on C1.1. |
| N4 | CORRECT | As row 155 above. |
| N7 | **ERROR (arm missing, sinks absent)** | `fx5:1262-1275`. After substituting `0`, `1.0`, `0` the threshold test drops the pair (a REFUSES arm, not listed; compare C1.6), and the substituted values are written to the pre-filter reject row when the engine is active (`:1273`, `gateDetail: { lq, vn, di, ... }`). No sink is named. |
| N10 | CORRECT | `orch:3352`. |
| N13 | CORRECT | `sqe:539`. |
| N16 | CORRECT | `aee:8254-8255` logs, counts, returns. |

## Silent refusals (REFUSES with no log and no count at the site)

In the drawn rows: **none**.

Seen outside the draw, read at the site only (callers not traced):

- C2.4: `orch:2557` `continue`; `:2811-2812` `return signals`.
- C3.1: `orch:646` `return null`.
- X1.6: `xsScan:924` `continue`.
- X4.11: `aee:5896` (guarded close, state not open); `:6011` (replay policy missing or flatten); `:6629` (`!result.committed`).

This is not a full search of the 173 rows.

## Seen while reading, outside the registered draw (not part of any verdict)

Relevant only if N1 is not accepted, when stratum 2 would widen:

- N2 (`fx5:784`): the same read-throw arm is not listed.
- N8 (`fx5:550-567`): on a context-read throw `activeMode` also stays `'paper'` (the log says "defaulting to paper"); the row lists `tradingActive` false only.
