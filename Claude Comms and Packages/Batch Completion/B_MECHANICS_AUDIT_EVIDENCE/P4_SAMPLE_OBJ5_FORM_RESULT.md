# P-4 sample, OBJ-5 form claim: result

CC-A, 2026-12-24. The rule was registered at `302fc9dd4` (`P4_SAMPLE_OBJ5_FORM.md`) and the draw committed at
`465ad6d63` (`OBJ5_CHECKLIST/ruled/rerun/P4_FORM_DRAW.py`, `_OUT.txt`), both before any row was read. All reads are
at the pin `8c8b46bf6`. **NOT RE-READ** by a fresh reader; Langston is the second pass.

## Headline
- **Clauses: 25 of 25 hold.** On its fork's stated PATH, every sampled read is not reached, for the reason the
  clause gives.
- **Form: 4 of 25 rows carry the wrong census form** (G0 and G1 in G; H5 and H11 in H). The two caused by census-rule
  shapes are counted over the WHOLE of both populations below.
- **Under the registered acceptance, each stratum has 2 errors, so each goes to a full re-read by a method other
  than the census rule.** I counted the form errors as errors, the conservative reading; see "Scoring". The full
  re-read is done for every clause with a defect shape (21 of 21 hold). For the other 774 it is NOT done; the
  method is put to Langston below.

## Stratum G: `guard-arm-terminates` (617 clauses on 15 cards; k = 1; 12 cards drawn, plus row 0)
| row | card · read · fork | cut → what the arm does | verdict |
|---|---|---|---|
| G0 | C1.6#1 A2 F2 | fx5 `:1342` `if (lq < LQ_MIN) { failedLQ++; if (isEngineActive) capturePreFilterReject(...); continue; }`. The read is the capture call **on the cut line, inside the arm**. F2: LQ present and passes, so the arm is not entered. | clause ✓ · **form ✗** |
| G1 | C1.6#1 A2 F4 | same line and read; F4: LQ passes (the path pushes the pair at `:1347`) | clause ✓ · **form ✗** |
| G2 | C3.2#1 A27 F3 | so `:706` `if (!_cb.ok) return _cbRefuse(...)`; F3 path `:706 → E2`; read `:1535` after | ✓ |
| G3 | C3.3#2 A11 F3 | so `:838` reject arm, `return null` at `:858` at the arm's top level; F3 path `:838 → :849 → E1`; read `:885` in the `:859` else arm | ✓ |
| G4 | C5.8#1 A26 F3 | rtb `:2403` class test returns; F3 path returns; read `:2418` after | ✓ |
| G5 | C5.8#2 A3 F3 | rtb `:2397` entry/stop test returns; F3 path returns; read `:2421` after | ✓ |
| G6 | C6.5#2 A8 F3 | aee `:7400` `if (_claim !== 'claimed') {`, `continue;` at `:7408` at the arm's top level; F3 path `:7400` true → E1; read `:7489` after | ✓ |
| G7 | C7.9#1 A3 F5 | aee `:1214` cold/stale return; F5 path `:1214 → E5`; read `:1239` after | ✓ |
| G8 | C7.9#2 A85 F27 | aee `:8055` `if (!_gate.pass) {`, `return {` at `:8060`; F27 path `:8055` true → E1; read `:9025` after | ✓ |
| G9 | C9.1#2 A2 F1 (read throws other error) | aee `:3270` `if (!isDbConnectionClassError(readErr)) throw readErr;`. The cell is the non-connection error, so it throws; read `:3334` after | ✓ — **CORRECTED (round 2): FORM ERROR.** `:3270` is in `_outageFallbackPositions`; `:3334` is in `checkOpenPositions` (the call is `:3329`). A cut and read in different functions is an error under the registered definition; right class `call-throw`. Clause holds. |
| G10 | X1.2#1 A5 F6 | scanner `:851` `if (atr <= 0) continue;` (the ATR-zero member; the sector member leaves at `:859`); read `:878` after | ✓ |
| G11 | X2.5#1 A2 F13 | eval-cycle `:1054` else arm of the `:1051` test, `continue;` at `:1087` at the arm's top level; F13 path `:1051 → E13`; read `:1234` after | ✓ |
| G12 | X3.4#1 A20 F3 | active-dispatch `:279` untyped error rethrown; F3 path `:279 → E3`; read `:292` after | ✓ |

**Langston's row-0 hypothesis** (`1585708229558796392`: the arm "falls through") **does not hold.** The `continue;`
sits at the arm's top level and the nested `if (isEngineActive)` covers only the capture call, so the arm always
leaves. The real defect is different: the read is INSIDE the arm, on the cut line, so the census `guard-arm` form
is the wrong form. The census `head-contains` test requires the read strictly after the cut (`n < rline` in
`HAND_READ_LIST.py`), so a read inside a one-line block can only fall to `guard-arm`.

## Stratum H: `head-contains` (178 clauses on 28 cards; k = 2; 12 cards drawn)
| row | card · read · fork | cut → block | verdict |
|---|---|---|---|
| H1 | C1.5#1 A1 F2 | fx5 `:1082` `if (dbsScore === undefined && ohlc ... >= 20) {`, inner `:1084 if (atrValue > 0)`; F2 path `:1082/:1084 false → E1`; read `:1087` inside both | ✓ |
| H2 | C2.16#2 A36 F2 | so `:3610` `if (orbAssetClass === 'xstock_spot') {` on a crypto card (`:3609` takes the carried class); read `:3626` inside | ✓ |
| H3 | C3.3#2 A5 F1 | so `:808` passthrough arm taken; read `:838` is the chained `} else if` head, part of the construct `:808` heads but not inside its block | ✓ (form note: sibling-arm head) |
| H4 | C3.10#2 A6 F10 | so `:1601` `} else if ((fx5Data?.volume24h ?? 0) > 0) {`; F10 path passes `:1601` false → `:1697`; read `:1602` inside | ✓ |
| H5 | C5.8#1 A5 F3 | rtb `:2403` `if (!p.assetClass) return {...};`, a one-line guard: **the read `:2404` is after it, not inside**. F3 returns there. | clause ✓ · **form ✗** |
| H6 | C6.5#1 A2 F3/F4 | rtb `:1904` invalid-limit arm; plan-age `off` (`:1898`) on both forks; read `:1905` inside | ✓ |
| H7 | C7.2#1 A7 F3 | expectancy `:585` geometry test; F3 geometry valid; read `:586` (the throw) inside | ✓ |
| H8 | C9.2#3 A1 F3 | aee `:5020` `if (stopLoss !== null \|\| takeProfit !== null) {`; F3 both null, the path skips the block; read `:5230` inside | ✓ |
| H9 | C10.3#1 A12 F1 | aee `:6094` `if (_closeFill.status !== 'filled') {`; F1 path passes it to `:6086`/onward; read `:6101` inside | ✓ |
| H10 | C10.3#3 A1 F1 | aee `:6142` `if (options?.outageCapture) {`; F1 is a flatten with no outage capture; read `:6148` inside | ✓ |
| H11 | X1.2#1 A1 F1 | scanner `:849` `if (ohlc.length < min) continue;`, a one-line guard: **the read `:850` is after it, not inside**. F1 continues there. | clause ✓ · **form ✗** |
| H12 | X3.4#1 A16 F5 | active-dispatch `:278` `} catch (e) {`; F5 money read at `:277` succeeds; read `:280` inside the catch | ✓ |

**The H defect:** the census "inside" test is `all(...)` over `range(n, rline - 1)`. When the read is on the next line
that range is empty, so the test is vacuously true even when the cut is a one-line statement that encloses
nothing. It also never looks at the read line itself, so a read that is a sibling arm's head (H3) passes.

## The defect shapes, counted over the whole of both populations (`P4_FORM_DEFECT_COUNT.py`, `_OUT.txt`)
| shape | definition | count |
|---|---|---|
| **G-same-line** | a G clause whose read is on the cut line | **8 on 2 cards** (C1.6#1 A2 F2/F3/F4; C3.2#1 A1 F2/F3/F4/F19, A2 F19) |
| H-adjacent | an H clause whose read is on the next line: 71, of which **59 open a block** (`{` ends the cut line, so the read IS inside: form holds) and **12 are one-line guards** | 12 on 5 cards |
| **H-sibling** | an H clause whose read line sits at the cut's own indent (one-line guards plus chained sibling heads) | **13 on 6 cards** (the 12 one-line, plus C3.3#2 A5) |

**All 21 defect-shape clauses (8 G + 13 H) hand-read at the pin against their forks' PATH: 21 of 21 hold.**
- G: C1.6#1 A2 F2/F3/F4 (LQ present and passing on all three); C3.2#1 A1 (the catch's own return on `:676`; the knobs read succeeds on F2/F3/F4/F19); C3.2#1 A2 F19 (`:706`'s return; the already-sided triple returns ok).
- H: C5.8#1 A5 F3; X1.2#1 A1 F1/F4 (too few bars); X3.4#1 A16/A17 F3 (untyped error rethrown at `:279`); X4.2#1 A3 F1, A4 F2, A5/A6 F3, A7 F4 (each fork's own one-line return at `:59`/`:60`/`:62`/`:63`); N3#1 A1 F1/F2 (`:892` skips a null volume or range); C3.3#2 A5 F1 (passthrough taken).

## Scoring
- I count the four form-label rows as errors. The registered G definition reads "the arm the cited line opens does
  not leave on every path through it **before the read**", and in G0/G1 the read is inside the arm. The registered H
  definition reads "the read is not inside the construct the cited line heads", and in H5/H11 it is not. H3 I count
  as a note, not an error: `:838` is inside the if/else-if construct `:808` heads, which is what that definition says.
- So **G has 2 errors (G0, G1) and H has 2 (H5, H11). The registered consequence is a full re-read of each stratum by
  a method other than the census rule.** I am not changing a definition after the result (Langston r4).
- **Done of that re-read:** every clause with a defect shape, 21 of 21, by hand. **Not done:** G 609 and H 165. The
  sample's 20 non-defect-shape rows (11 G; 9 H, since H3 is H-sibling) held on both form and clause.

## Proposed method for the rest of the re-read (for Langston's ruling; not started)
The census decides containment by INDENT and stops one line short of the read, which is where both defects live.
The other method: for every G and H clause, find the cut construct's extent by BRACE MATCHING from the cut line
(string and comment text stripped, one-line guards with no `{` given an extent of the cut line alone), then:
- H holds when the read line falls inside that extent and is not a sibling arm's head;
- G holds when the read falls after the extent and every arm of the construct ends in return, throw, continue or break at its top level.
Every clause where brace matching and the census disagree is hand-read at the pin against its fork's PATH.
Controls before it is trusted: the 25 sampled rows (known answers, 4 known form errors) and the 21 defect-shape rows must come out as read here.

## Langston's ruling (`1585737116493553726`)
- The method is approved for the **FORM leg only**. It answers containment, not direction, so it buys the form half
  of the registered full re-read. Nothing may read "each stratum re-read in full by a method other than the census
  rule" without that qualifier. The direction leg needs its own named method and acceptance before OBJ-5 closes.
- Conditions: (a) a fresh pre-registered draw from the 774, hand-read before the method runs on it
  (`P4_SAMPLE_OBJ5_FORM_R2.md`); (b) seeded failures the method must call FAIL; use the TypeScript parser, not a
  hand-rolled brace matcher (the one-line-guard rule above is wrong for a brace-less body on the next line); publish
  the G disagreement count as a named prediction before any hand-reading of disagreements; the method may MOVE a
  clause between classes (G0/G1 belong in `not-entered`).
- **G's 2 errors are one defect sampled twice:** row 0 was not excluded from the per-card draw, and G0 and G1 are two
  forks of one clause (`PATH_CARDS_C01_FILLED.md:243`). H's 2 are independent. Not re-scored: both strata reach the
  full re-read either way. Do not cite G as two independent defects. The round-2 draw has no forced row.

## Correction found in round 2 (`P4_SAMPLE_OBJ5_FORM_R2_RESULT.md`)
G9 was misread as holding. Its cut (`active-execution-engine.ts:3270`) and read (`:3334`) are in different functions, which the registered definition counts as an error; G2-8 in round 2 is the same clause shape. The definition did not change; my reading missed it. Round 1's G stratum therefore has two distinct defects (G0/G1, one clause sampled twice; and G9), and H has two (H5, H11). The acceptance outcome is unchanged: both strata were already owed the full re-read.

## What this does not establish
- Nothing about the 774 clauses not yet re-read, beyond the 21 sampled from them.
- The direction gap (`HAND_READ_49.md`) stays open for every lexically checked `not-entered` / `guard-arm` clause
  outside these reads.
- Function identity in each row comes from path_check's finder (FN_FINDER_CONTROL 205/205), not a separate read.
