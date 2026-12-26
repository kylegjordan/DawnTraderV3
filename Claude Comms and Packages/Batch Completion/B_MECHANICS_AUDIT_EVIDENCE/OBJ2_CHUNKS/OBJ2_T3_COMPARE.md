# OBJ-2 third reader — comparison and settlement (method r4 amendment 4)

Draw committed `3240faee5` before the reader started; reader output `OBJ2_T3_READER.md` (pin `8c8b46bf6`). Compared row by row with the settled verdict (and mark for RECLASS-C). Every miss settled at the pin below.

## Result

| population | drawn | agree with settled | miss |
|---|---|---|---|
| A — scored disagreements (108) | 15 | **15** | 0 |
| B — AGREE rows (183) | 10 | **8** | 2 (A092, A264) |

Population A: all 15 drawn rows were settled for reader B, and the third reader independently landed on B's verdict in all 15 (A017, A087, A222 NOT-FAIL-CLOSED; the other twelve RECLASS-C with B's mark). None of the six rows settled for A or neither (A059, A098, A109, A115, A204, A205) was drawn, so this sample says nothing about those.

## The two misses, settled at the pin

**A092 (`routes.ts:3534`, the live-engine gate): settled verdict A-CONFIRMED STANDS.** The third reader said RECLASS-C logged, citing the brief's clause that a catch returning `false` is a substitution (Q06 A098). At the pin (`routes.ts:3528-3550`): `liveEngineEnabled` starts `false`; the read sets it to `gate.live_engine_enabled === 1`; the catch logs `[ITEM4][LIVE_GATE] constant read failed — failing CLOSED` and sets `false`; then `if (!liveEngineEnabled)` logs `live start REFUSED` and returns 409 `LIVE_ENGINE_PHASE21_GATED` before any engine is touched. The `false` is not handed onward as the setting's value; it is the refusal, named, at the same site. **RULED (Langston 1586448986019987518): A stands, on a different test from the one I proposed.** The boundary question is the THROW arm only: the absent arm is the partial-map PASS mechanism (A235), which the third reader itself classed A (`OBJ2_T3_READER.md`, A092 row); my "both clauses touch this row" overstated it. The test is whether the failure arm leaves a record a stored falsy value would not leave. The throw arm's `console.warn('[ITEM4][LIVE_GATE] constant read failed — failing CLOSED:' …)` (`routes.ts:3541-3543`) fires on that arm only, every time: A. My proposed wording (a literal refused on at the same site with the refusal named) was rejected because it would flip A282 (`strategies/orb.ts:187-193`: silent catch, then a `!== true` line shared with a stored `false` and suppressed after the first occurrence by `_disabledLogCount === 1`), which stays C, as does A098 (`return false`, no log).

**Re-test of the rows the brief's old `=== true` sub-clause reached** (the brief now restricts it to single-constant accessor reads): A247 (`vts-runner.ts:1412-1418`, `getCachedConstant(...) === true`, catch `return false` silently): C silent, unchanged. A282: C, unchanged (as ruled). A273 (`passive-archive-bootstrap.ts:211`, `?? false`): class C unchanged; **marker settled silent**, the `:314` disabled line being shared with a stored `false` (`OBJ2_Q16_SETTLED.md`). No verdict moved.

**A264 (`b72-warmup.ts:390`): the third reader is RIGHT — the row is DOMINATED, and so are five siblings.** At the pin (`b72-warmup.ts:362-400`), inside `warmModuleConstantsForSyncCallers`, one block fixes `k = { exchange: '*', assetClass: 'xstock_spot', strategy: '*', regime: '*' }` (`:364`) and loops over a literal list of `mark_staleness` names (`:365-370`), calling `getCachedNumberRequired('mark_staleness', c, k)` (`:372`, row A261) inside a `try` whose `catch` **throws** (`:373-379`). Every later read in the block uses the same module and the same `k` for a name in that list, on the only path, after the loop: A262 `floor_ms` (`:383`), A263 `cap_ms` (`:384`), A264 `cold_mark_max_ms` (`:390`), A265 `budget_k` (`:394`), A266 `sigma_max_age_ms` (`:398`), A267 `sigma_refresh_after_ms` (`:399`). Under amendment 3 each is **DOMINATED-BY `b72-warmup.ts:372`** and folds into A261. All six were AGREE A-CONFIRMED, so **no verdict and no tally changes**; the lead AGREE count falls 152 → 146 and dominated rises 3 → 9.
**Why the dominance sweep missed it:** A261 reads its constant name from the loop variable, so it is one of the 77 DYNAMIC rows amendment 4 stated were not swept (the "29 settings read at more than one site" is a lower bound). The sweep checked runtime reads against this warm-up (A015-A023 BOOT-ONLY-BY A261) but never the warm-up's own later reads against its loop. **This is the stated limit producing a real miss.**

## Re-cut counts (lead chunks Q01-Q17)

292 = 146 agree + 6 class-agree/marker-differs + 23 wildcard-only + 108 scored + 0 unreadable + 9 dominated (A218-A220, A262-A267). **A:B tally unchanged: 5 A : 102 B : 1 neither over 108.**

## Open, for Langston

1. **The DYNAMIC rows as dominators.** 77 rows read a computed constant name; any of them can dominate a later literal read, as A261 does. Proposed (folded into this batch): for each DYNAMIC row whose name list is a literal in the same function, list the later reads of the same module and key in that function and apply the dominance test. Bound by construction: it changes the denominator, never a verdict, unless a dominated row was a scored disagreement.
2. ~~The A098 / A109 boundary.~~ Ruled, see A092 above; brief edited.
3. **Dynamic dominator sweep: APPROVED** (Langston 1586448986019987518) with four conditions: dominance per arm by accessor, the dominator's handler read, no suspension point asserted per candidate, the reach counted with its residue enumerated. **DONE: `OBJ2_DYNAMIC_DOMINANCE.md`.**
   - Reach over the 77 DYNAMIC rows: literal list in the function 10, module-level const 11, imported list 2, bulk module read 41, other 13.
   - 11 dominated: A262-A267 on both arms (the positive control), and A224, A226, A227, A230 and A234 on the throw arm only.
   - Genuine residue: A306 only (not a read).
   - **Both partitions:** before and after the sweep, the row-level figures are identical — 292 = 146 + 6 + 23 + 108 + 0 + 9, and the tally is 5 A : 102 B : 1 neither over 108 — because the five throw-only rows stay counted on their absent arm. Arm level: 6 rows dominated on both arms, and 5 more throw arms dominated.

## Carried finding (rule-18-style disposition: folded into this batch's write-up, no new row)

`b72-warmup.ts:403` logs `mark_staleness knobs verified for xstock_spot (10 rows + floor<cap, 0<budget_k<1, refresh<maxAge)`; the `:365-370` list asserts **11** names (`cold_mark_max_ms` added at `:369` without updating the log). No behavioural effect; a boot census that undercounts what it just verified. For whoever next touches the file (Langston 1586448986019987518).

NOT RE-READ by a second reader: the A092 settlement and the A262-A267 extension (A264 itself is the third reader's finding, re-derived by me at the pin).
