# OBJ-5 chunk 05: disagreements settled at the code (OLD)

Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded` (`pin101m`, porcelain empty). Deciding lines re-read by OLD at the pin, 2026-12-23. **Both readings are kept verbatim in `OBJ5_C05_READER_B.md` § Disagreements**; this file only rules. Rules: first sink per path, every path; contained needs the path traced to its end, so a grep-only "contained" is UNTRACED; an arm must belong to the site's own input.

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| 1 | C8.1 | maker with no best ask | **B**: an arm exists. An absent best ask skips the marketable test and the order rests as pending; A's note (the pending-maker branch books at the limit) is the same branch's later step, not a contradiction | aee:8111 `const _b72cBestAsk = _gate.snapshot.asks[0]?.price;`, :8112 `if (_b72cBestAsk != null && isMarketableAtPlacement(…`; aee:8257-8259 `if (_b72cPendingMaker) { actualEntryPrice = _b72cLimit;` |
| 2 | C8.2 | which fee read comes first on open | **B**: `evaluateTradeExpectancy` (aee:7844) runs before `_resolveFillEconInputs` (aee:8250), and both reach the same throwing read. A's R arm still exists but is second | aee:7844; cost-model.ts:234 `getFrictionForAssetClass('crypto_spot').feeRateTaker` → :81/:83 `resolveFeeRates(assetClass)` → :118-119 `getCachedNumberRequired(…)`. Crypto path read; the xStock branch of `getCachedCostMetrics` not followed |
| 3 | C8.3 | depth refusal arm; `active_trade_opened` broadcast | **union**: B's `insufficient_depth` refusal is an arm; A's aee:9121 broadcast is a sink path B missed (B concedes). B's close-side arm (op:132-135) is not at this site's input: **dropped** under the own-input rule | aee:9121 `quantity: quantity,`; depth gate `kind: 'insufficient_depth'` |
| 4 | C8.4 | S or P when the target-gate read throws | **A (P)**: nothing stands in; the variable keeps its initial null and the note records the error | aee:8281-8284 |
| 5 | C8.5 | `patternStrength` S or P | **A (S)**: `undefined` becomes `null` by the `|| null` | aee:8588 `sigMeta.patternStrength?.toString() \|\| null` |
| 6 | C8.6 | arm enumeration | **B**: two S arms (fallback to `signal.sourcePool`, then null); A's single arm merges them | aee:8739 |
| 7 | C8.7 | divergence path: how far traced | **B**: traced past A's UNTRACED point; `atr` 0 passes the input check and gives `sigmaBps = 0` (decision) | friction-divergence-evaluator.ts:134, :138 |
| 8 | C8.9 | T arm on the context reads | **union**: B is right that the macro and phase reads are plain field reads; **A is right that a T arm exists on `getCachedContext`**, through `assetSymbolKey`, which throws on an empty symbol (the class is already validated at aee:8609). Narrow: empty symbol only | aee:8610; market-context-engine.ts:1044-1045 `this.cache.get(assetSymbolKey(assetClass, symbol))`; markets/asset-symbol-key.ts:53-59 `throw new AssetSymbolKeyRefusal(\`empty symbol …\`)` |
| 9 | C9.1 | in-memory prune on the substituted list | **A** (B concedes): a sink path, contained (in-memory set deletes) | aee:4781 |
| 10 | C9.2 | `assetClass ?? 'crypto_spot'` arm | **B**: an S arm exists at this site; A listed none | aee:3374 |
| 11 | C9.3 | resting target sale reads the null bid | **A** (B concedes): no fill, then `drop` at the deadline, rest fields cleared, position stays open | aee ~4558; core/trading/pending-maker-logic.ts:67-69 |
| 12 | C9.4 | REST substitute vs VTS `stale_timeout` | **union**: A's REST substitute is an S arm with its own sinks (cache write, durable P/L update, exit decision); B's VTS `stale_timeout` arm stands | aee ~4050-4161, :4432-4437, :4445; tec:287-293 |
| 13 | C9.6 | separate close-time read of the absent key | **B**: a second read at close puts `atrAtOpen` null into the exit archive (durable) | aee:6375 `(position.metadata …)?.atr_at_open,` |
| 14 | C9.8 | VTS shadow arm | **B**: traced; A left VTS consumers untraced | vts-runner.ts:4964-4966 `catch (tecErr) { console.error(\`[reorg-B4][SHADOW_EXIT_EVAL_ISOLATED] …\`); continue;` |
| 15 | C10.1 | void return to callers | **A** (B concedes): `forceClosePosition` reports success; its caller re-reads and reports `left_open`; two callers ignore the return | aee ~2425-2431; services/active-portfolio-manager.ts:456-469 |

**AGREE:** C8.8, C8.10, C9.5, C9.7, C9.9.
**Tally (description, not an error rate):** A 5 (rows 4, 5, 9, 11, 15) · B 7 (rows 1, 2, 6, 7, 10, 13, 14) · union 3 (rows 3, 8, 12); 15 rows.
**Carried to the assembled table:** row 2 notes the xStock fee branch is not followed; row 3 drops B's close-side arm; row 8 adds the narrow T arm.
**Reader A's UNTRACED for this chunk** (C8.7, C9.1 partial, C9.5): C8.7 is traced (row 7); C9.1's prune is placed (row 9); C9.5 was agreed by both and stays as the agreed row records it.

REVIEWER: not run on this file · the third-reader sample over the assembled table is the check (r4).

## Patched after the widened third-reader sample (OLD, 2026-12-23)

| # | id | point | ruling | deciding line at the pin |
|---|---|---|---|---|
| P1 | C9.1 | what the outage cycle skips on the substituted list | **ADDED, re-read by OLD:** besides the cleanups and sweeps, the outage cycle skips the per-position P/L write (durable) and everything after the exit check — the maker target-rest lifecycle and the stop / max-hold closes — which run on the first good cycle instead | aee:3335 `const outage = this.outageCycle;`; aee:4434 `if (!outage) {` `await storage.updateActiveOpenPosition(`; aee:4504 `if (outage) continue;` |
