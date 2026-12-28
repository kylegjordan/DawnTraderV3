# OBJ-2 dominance check: DYNAMIC rows as dominators

Pin: `8c8b46bf6` (read-only checkout `pin101m`); every path:line below is from it.
Positive control: **FOUND**. A261 (`server/startup/b72-warmup.ts:372`, list :365-370, catch :373-379 throws) dominates A262-A267 on both arms.
Scope of the search: as instructed, later reads in the SAME FUNCTION only. Cross-function cases seen along the way are listed separately and are not counted.

## Reach (each of the 77 DYNAMIC rows once)

| category | count | ids |
|---|---|---|
| (a) literal list or literal set in the same function | 10 | A098 A125 A130 A255 A256 A257 A258 A259 A261 A268 |
| (b) module-level const | 11 | A053 A054 A055 A056 A057 A058 A059 A060 A061 A062 A304 |
| (c) imported array or object | 2 | A004 A316 |
| (d) bulk module read | 41 | A005 A065 A092 A222 A223 A225 A228 A229 A231 A232 A233 A235 A236 A254 A276 A277 A279 A280 A283 A284 A285 A287 A289 A290 A291 A293 A294 A295 A296 A297 A298 A299 A300 A301 A302 A303 A307 A309 A313 A315 A318 |
| (e) other | 13 | A085 A106 A115 A191 A306 A308 A310 A311 A317 A319 A320 A322 A323 |
| **total** | **77** | |

Classification notes:
- A053 and A054 take their prefix from module const `MODE_PREFIX`; A053's suffix is the parameter `which` (a two-value union, amr-gates.ts:72).
- A098 (:4958) and A130 (:89) are two-literal ternaries. A125's names are the seven literal calls to the local closure `g` (maker-taker-config.ts:33-39).
- A316's array (b75-cold-audit.ts:151) mixes literals with module consts and the imported `COLD_LIMIT_KEYS`.

## Result for (a), (b), (c): names listed, same function searched
- **A261**: six candidates (table below).
- **A255** (`spot_taker_fee`, `spot_maker_fee`), **A256** (`<mode>_<dial>`), **A257** (`<mode>_mode_confidence_floor`), **A258** (8 rule names), **A259** (3 names), **A268** (5 names): no later read of the same module in `warmModuleConstantsForSyncCallers`. The later `roi_gating` read at :461 is a different module.
- **A056-A060**: the later reads in `getModeOverlayForClass` use disjoint names (different suffix, or module `governance_modes` with a different name list from the `amr_response_dials` rows). No same-name candidate.
- **A004, A053, A054, A055, A061, A062, A098, A125, A130, A304, A316**: no other later read of the same module and name in the function.

## Candidates

"Handler" means the catch that could let control continue past a failed D to S.

| dominator (accessor) | candidate (accessor) | arms | handler | suspension check | verdict |
|---|---|---|---|---|---|
| A261 b72-warmup.ts:372 (getCachedNumberRequired) | A262 :383 (same) | throw, absent | :373-379 rethrows | :372-:383, no await/callback/timer (nearest await is :363, before D) | DOMINATED-BY both (`floor_ms` in list) |
| A261 | A263 :384 (getCachedNumberRequired) | throw, absent | :373-379 rethrows | :372-:384, none | DOMINATED-BY both (`cap_ms`) |
| A261 | A264 :390 (getCachedNumberRequired) | throw, absent | :373-379 rethrows | :372-:390, none | DOMINATED-BY both (`cold_mark_max_ms`) |
| A261 | A265 :394 (getCachedNumberRequired) | throw, absent | :373-379 rethrows | :372-:394, none | DOMINATED-BY both (`budget_k`) |
| A261 | A266 :398 (getCachedNumberRequired) | throw, absent | :373-379 rethrows | :372-:398, none | DOMINATED-BY both (`sigma_max_age_ms`) |
| A261 | A267 :399 (getCachedNumberRequired) | throw, absent | :373-379 rethrows | :372-:399, none | DOMINATED-BY both (`sigma_refresh_after_ms`) |
| A223 strategy-engine.ts:336 (getCachedNumbersForModule) | A224 :337 (getCachedConstant) | throw | no try/catch | :336-:337, none | DOMINATED-BY throw only |
| A225 :485 (getCachedNumbersForModule) | A226 :486 (getCachedConstant) | throw | no try/catch | :485-:486, none | DOMINATED-BY throw only |
| A225 :485 | A227 :487 (getCachedConstant) | throw | no try/catch | :485-:487, none | DOMINATED-BY throw only |
| A229 :729 (getCachedNumbersForModule) | A230 :730 (getCachedConstant) | throw | no try/catch | :729-:730, none | DOMINATED-BY throw only |
| A233 :1044 (getCachedNumbersForModule) | A234 :1045 (getCachedConstant) | throw | no try/catch | :1044-:1045, none | DOMINATED-BY throw only |
| A295 archive-config.ts:62 (getModuleConstants) | A296 :71 (getModuleConstants) | none | catch :119 does not continue to S | D is itself awaited (:62) before S | NOT DOMINATED: scope key differs (assetClass `*` vs `xstock_spot`/`crypto_spot`, :31 and :73), and there is an await between |
| A313 b75-retention-sweep.ts:331 (SQL) | A314 :358 (SQL) | none | no try/catch around either | awaits at :343 / :352 | NOT DOMINATED: D selects non-`*` scope rows (:333-334), S selects all-`*` rows (hot-horizon.ts:25-26), and there are awaits between |

Totals: 13 candidates; 11 dominated (6 both, 5 throw only); 2 not dominated.

The five throw-only S rows use `getCachedConstant(...) ?? default`, so their absent arm does not throw anyway. Scope keys match for them: the same `_SE_KEY(strategy, assetClass)` (strategy-engine.ts:36-38).

## Result for the other (d) rows: no later read of the same module in the same function
A005 A065 A092 A222 A228 A231 A232 A235 A236 A254 A289 A290 A293 A294 A297 A298 A299 A300 A301 A302 A303 A307 A309 A315 A318; A276 A279 A283 A284 (no later settings read); A277 A280 A285 A287 A291 (the only later read is module `strategy_dbs_routing_guards`). A296 has no later read after its loop.

## Seen outside the same-function rule (not counted; for the parent to decide)
- **A290 -> A289**: `detectSupportBounce` reads `strategy.support_bounce` at support-bounce.ts:172 and then calls `identifySupportLevels` (:201), which reads it at :93. A grep of `server` shows :201 as the only caller, the keys are the same shape, and support-bounce.ts has no try or await. So A289's throw arm appears dominated by A290.
- **A005 -> A004**: `assertBookStateKnobsAtBoot` reads the module at book-state-config.ts:59 and calls `readBookStateKnobs` (:65). Boot path only; `resolveBookStateConfigSync` (:27) reaches :21 without A005, so A004 is not dominated overall.
- **A302 -> A088-A090**: level-build-config.ts:48, then :60 calls the reader (:39-41). Boot path only; signal-orchestrator and vts-runner call the reader directly.
- **A222 -> A235**: reached from `detectVWAPPullback` (:195) after A222, but also from `detectMeanReversion` (:764) without it. Not dominated overall.

## Residue: rows whose name could not be listed from the function (all of category (e))

| id | site | why | what could still be said |
|---|---|---|---|
| A085 | ready_to_buy_service.ts:2207 | name is the parameter `name` of `_promotionSetting` | only settings read in the function |
| A106 | amr-weather-report.ts:138 | parameter `name` of `rule()` | only read in the function |
| A115 | external-macro-feed.ts:75 | parameter `name` of `readConstStrict` | only read in the function |
| A191 | recorder-connection.ts:492 | `this.opts.silenceConstant`, set by the constructor caller | the two non-test callers pass `crypto_spot_silence_ms` and `futures_silence_ms`; A192-A195 (:493-496) read other literal names, so no same-name candidate |
| A308 | exploration-lane.ts:142 | template `'closed_count_archived.' + assetClass` (parameter) | no later `exploration_lane` read inside the closure |
| A306 | xstock-revision-verdict-hold.ts:60 | **not a read**: a module-level SQL string (name `graded_window_start` is literal). It is executed at b75-retention-sweep.ts:1682 and b-xstock-bar-availability-verdict-runner.ts:527 | **not tested**: there is no function or execution point at the row's site |
| A310 | storage.ts:3987 | name is literal in SQL (`epoch_started_at`), so it looks mis-marked DYNAMIC | one statement; no later read in the function |
| A311 | storage.ts:4239 | literal `epoch_started_at` in SQL | no later read in the function |
| A317 | b75-cold-liveness.ts:45 | literal `cold_bucket` in SQL | no later read of that name in `loadColdBucket` (:51 reads other keys, in another function) |
| A319 A320 A322 A323 | b-xstock-bar-availability-capacity-gate.ts:536, :540, :548, :553 | literal names; scalar subqueries of one SQL statement in `main` | a grep of the file shows no later read of the same module and name |

## Re-derived by the parent (CC-A) at the pin, before use

- **The six A261 candidates**: re-derived earlier at the pin, before this census ran (`OBJ2_T3_COMPARE.md`, f9dd91bae), and independently confirmed by Langston (1586448986019987518). Both arms.
- **The five throw-only candidates**: re-read at `server/services/strategy-engine.ts:336-337`, `:485-487`, `:729-730`, `:1044-1045`. In each, D is `const c = getCachedNumbersForModule('strategy.<s>', _SE_KEY('<s>', assetClass))` and S is the next line(s), `getCachedConstant<string>('strategy.<s>', '<name>', _SE_KEY('<s>', assetClass)) ?? '<default>'`. The module and key are the same (`_SE_KEY`, `:36-38`). The lines are consecutive, so no handler or `await` can come between D and S. The bulk read throws on a cold module and does not throw on a missing key, so **only S's throw arm is dominated**. S's absent arm (`?? default`) is classed at the site and is C, as both readers had it. The prior verdicts (`OBJ2_DIFF.py`) were AGREE RECLASS-C/absent (absent=C; throw=A) for A224, A226, A227, A230 and A234. Same form as A289 (throw arm dominated, absent arm classed at the site).
- **Effect on the counts:** the A261 fold removes six rows (already counted in `OBJ2_T3_COMPARE.md`). The five throw-only rows stay in the denominator on their absent arm, so **no row-level count moves**; five throw arms move from A to DOMINATED-BY.
- **Residue, genuinely untested:** A306 only. It is a module-level SQL string with no read at the row's site. For A085, A106, A115, A191, A308, A310, A311, A317, A319, A320, A322 and A323, the name could not be listed, but the census shows no later read of the same module in the function. With no candidate site, there is nothing they can dominate, whatever the name is. **Scope limit, stated:** same function only. Four cross-function cases were seen. A290→A289 was already settled in-batch. A005→A004, A302→A088-A090 and A222→A235 are boot-only or are reached by another path without D, so none of them is dominated overall.
