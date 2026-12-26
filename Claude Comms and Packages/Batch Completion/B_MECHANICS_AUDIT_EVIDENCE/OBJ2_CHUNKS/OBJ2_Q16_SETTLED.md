# OBJ-2 class A — chunk Q16 settled (method r4 + amendments 1 and 2, correction 1)

Pin `8c8b46bf6`. Inputs `inputs/Q16.tsv` (20 rows); reader A = `OBJ2_RERUN_PIN.md`; reader B = `OBJ2_Q16_READER_B.md`; diff `python OBJ2_DIFF.py Q16`. Live-key legs from `OBJ2_DEPLOY_GAP.tsv` (deployed `bf656884c`, read 2026-12-26T16:09:38Z, re-run with `seeded_at_pin`): 14 READABLE, 6 STAMPED (A270-A275, passive archive bootstrap), none UNREADABLE. Every DISAGREE settled by me at the pin; losing readings verbatim.

## Counts
| class | rows |
|---|---|
| AGREE | 15 (A270-A272, A274-A278, A281, A283, A285-A289) |
| AGREE on class, marker differs (not tallied) | 1 (A273: `?? false` at `passive-archive-bootstrap.ts:211`; reader B counts the disabled line at `:314` as a log) — **marker settled SILENT** under Langston 1586448986019987518: the `:314` line is the same for a stored `false`, so it is not a record of the failure. Class C unchanged |
| DISAGREE, settled for A | **0** |
| DISAGREE, settled for B | **4** (A279, A280, A282, A284) — 2 mechanisms |

**Running total (Q01-Q16, amendment 2 + correction 1):** 5 for A : 104 for B, 1 neither, over 110 scored disagreements (rows); 1 unreadable live-key leg excluded (A085). Stop rule not triggered.

## Settled rows
| id | lead | reader B | settled | handler · basis at the pin |
|---|---|---|---|---|
| A279 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Handler: none — partial-map read, exclusion polarity.** `inside-bar-reversal.ts:80-82` bulk read; `:119` `if (compressionRatio > IB_MAX_COMPRESSION)` is an EXCLUSION, false on `undefined`, so the compression guard is skipped; `:152` `breakoutVolume < avgVolume * IB_VOL_MULT` is likewise false on `undefined`, so the volume guard is skipped. The `?? 1` toggle at `:85` is the C leg the lead saw; the skipped guards are least safe. |
| A280 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Same mechanism.** `morning-star.ts:83-85`; `:133` `if (patternSignal.strength < MS_MIN_STRENGTH)` exclusion skipped on `undefined`. Toggle `?? 1` at `:88` is the C leg. |
| A284 | RECLASS-C silent | NOT-FAIL-CLOSED | **NOT-FAIL-CLOSED (for B)** | **Same mechanism.** `pivot-shift.ts:78-80`; `:117` `if (rsi < PS_RSI_LOW \|\| rsi > PS_RSI_HIGH)` both comparisons false on `undefined`, the RSI band is skipped. Toggle `?? 1` at `:85` is the C leg. |
| A282 | A-CONFIRMED | RECLASS-C logged | **RECLASS-C logged (for B)** | **Handler: `orb.ts:181-189`** — the catch sets `enabled = undefined`; `:190` `if (enabled !== true)` logs "dormant — DB flag ... !== true" once and returns null. The outcome is a refusal, but the branch cannot tell a missing row (or a throw) from a stored `false` and does not name the missing row, so under the brief's rule it is a substitution: the Q06 A098 class, not the Q07 A109 one. Only `xstock_spot` reaches it (`:164`). |

## Mechanism note
A279, A280 and A284 are the Q13/Q14 partial-map mechanism outside `strategy-engine.ts` — each detector in `server/strategies/` reads its levers in one bulk call and compares them raw. The write-up's handler column carries it as one mechanism over three sites here (plus Q13's three in `strategy-engine.ts`), each with its polarity. The other constants have only `(*,*,<strategy>,*)` rows: the configuration line from Q13 (asset class dropped).

## Spot-check (amendment 1)
A278 (agreement, A-CONFIRMED): `defensive-hedge.ts:117-121` is `getCachedNumberRequired` with no enclosing catch in the detector; the strategy handlers substitute nothing. Holds.

## Losing readings, verbatim
| A279 | RECLASS-C | `strategies/inside-bar-reversal.ts:80` `const c = getCachedNumbersForModule('strategy.inside_bar_reversal', {` ; `strategies/inside-bar-reversal.ts:85` `const IB_VOL_CONFIRM        = (c.volume_confirmation_enabled ?? 1) !== 0; // B3.1b: per-class volume toggle (x…` | silent | REACHED: services/strategy-engine.ts:1687 .. index.ts:620 |
| A280 | RECLASS-C | `strategies/morning-star.ts:83` `const c = getCachedNumbersForModule('strategy.morning_star', {` ; `strategies/morning-star.ts:88` `const MS_VOL_CONFIRM       = (c.volume_confirmation_enabled ?? 1) !== 0; // B3.1b: per-class volume toggle (xs…` | silent | REACHED: services/strategy-engine.ts:1673 .. index.ts:620 |
| A282 | A-CONFIRMED | `strategies/orb.ts:183` `enabled = getCachedConstant<boolean>(` ; `strategies/orb.ts:190` `if (enabled !== true) {` | strategy stays dormant | REACHED: services/strategy-engine.ts:1805 .. index.ts:620 |
| A284 | RECLASS-C | `strategies/pivot-shift.ts:78` `const c = getCachedNumbersForModule('strategy.pivot_shift', {` ; `strategies/pivot-shift.ts:85` `const PS_VOL_CONFIRM       = (c.volume_confirmation_enabled ?? 1) !== 0; // B3.1b: per-class volume toggle (xs…` | silent | REACHED: services/strategy-engine.ts:1715 .. index.ts:620 |
