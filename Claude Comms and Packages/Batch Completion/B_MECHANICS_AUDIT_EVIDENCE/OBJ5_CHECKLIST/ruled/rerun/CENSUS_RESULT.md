# OBJ-5 mechanical census · result · FOR LANGSTON'S RULING

Approved in `1585522800947626026` item 3 on seven conditions. Run by CC-A on 2026-12-24 against the pin `8c8b46bf6`. Order kept: the class-N re-pass ran first (`repass_tools/classn_pass.py`, 139 cells), the census second. Tools: `repass_tools/census.py` (layer 1), `repass_tools/census_run.py` (layer 2), `repass_tools/census_fix.py` (the fixes).

## Design, against the seven conditions
1. **Positive control.** The pre-fix tree is the 15 FILLED files at `6b38d8527`, kept in the scratchpad as `pre_kfix/`. Layer 2 on it returns **76 + 7 = 83** `R2_PERITEM_P7` cells missing aee:5754 (the K19 class) **and the 6** live `R1_PERITEM_P3` cells. It returned the same after every tokenizer change below. **Layer 1 alone FAILED this control**: the stragglers sit under other handlers that cite the boundary through a T arm, so a cell-against-its-own-row check never compares them. That failure is why layer 2 exists.
2. **Form-blind token sets.** Each SINK and R6 is reduced to a set of (file, line) tokens: a range a-b expands to every line (up to 60), a slash list a/b/c adds each, a bare `:N` inherits the last file named in the same field, a bare filename equals its full path, and the abbreviations aee/so/apm/tec/dlb resolve. **Limit, stated:** two files sharing a basename compare equal. Two of these rules were added mid-run after they produced false flags (slash lists and ranges read as one line; a bare `market-indicators.ts:381` inherited the previous file); the control was re-run after each.
3. **Anchor integrity.** In scope: R1 19 handler rows, R2 24. 27 carry a ruling or confirmation stamp. The other 16 were re-read blind at the pin (`R_ANCHOR16.md`, a fresh reader given only the landing place) and compared field by field; see "Anchors" below.
4. **Scope from the ruling texts.** The handlers in scope are those named in the 15 ruling texts pulled from the inbox (`ruling_texts.jsonl`), not those carrying a pass tag.
5. **Whole-cell rewrites.** Every changed cell had its whole field (SINK or R6) or whole arm rewritten, with a bracketed census note.
6. **Declared exclusions.** `REPASS_*` files are the raw re-pass answers (`repass_tools/writeC.py` reads `REPASS_C_PART*_FILLED.md` and writes into the live files), so they are provenance and are not edited; `REPASS_R2_PART7_RAW.md` likewise. E1 cells where the handler is not reached ("callee …: no: catches its own") are excluded from the comparison: R1 112, R2 205.
7. **Order.** Class N first, census second.

## What the census changed (`repass_tools/census_fix.py`, each lead re-derived at the pin before the edit)
| fix | cells | what, and the code |
|---|---|---|
| Z07 | 6 | the 6 live `R1_PERITEM_P3` cells: other-error arm R6 adds aee:5754 (aee:5752-5758) (`repass_tools/z07_r1_fix.py`) |
| A | 1 | R1 call aee:6837 runs after the guarded close commits at aee:6631, so its paper-xStock flatten arm is the committed arm: contained at aee:2443 |
| B | 15 | R1 `buildSizedSignalForStrategy` cells: SINK rewritten to the confirmed row (inverse Class-Q, `1585512258325455081`); the pattern arm had stopped at the loop instead of so:2761 |
| C | 25 | R1 catch so:3781 cells: R6 adds the evidence writes for evaluations still planned when the call throws: so:3784-3786 for calls between the direct plan (so:2950) and the last removal (so:3585); so:3787-3789 for the hybrid call so:3709 |
| D | 2 + row | R2 friction cells keep the row's untraced-wrapper note (cost-model.ts:132). **Row corrected:** its eval-cycle and RTB re-run P arms are struck, since neither can receive either throw (eval-cycle passes the constant `xstock_spot`, eval-cycle.ts:126/:856; the RTB re-run at rtb:850 runs after getCachedCostMetrics at rtb:815, which throws first) |
| E | 2 rows | R2 rows: the outage-booking catch is aee:5752-5758 at the pin, not 5758-5764 |
| F | row + 14 | **Row corrected:** catch so:2746's R6 named so:2747 a log; it is an evidence write, and so:2748-2753 were missing. The 14 cells at so:2724 add so:2751-2753 (children still planned; the child in hand was cleared at so:2723, the parents at so:2637). **Found by CC-A, not by the helper.** |
| G | 30 | R2 cells at aee:6214 (12) and aee:6789 (18) listed both manager outcomes. aee:6214 runs only on a guarded close (it short-circuits on guardedClose, aee:6213; guardedClose = paper xStock, aee:5895), so apm:462 cannot occur; aee:6789 is skipped on a guarded close (count taken at aee:6626), so apm:458 cannot occur. **Found by CC-A from a helper note, outside the flags.** |

Full check after every step: R2 P1-P8 and R1 P1-P5, 0 mismatches; accepted counts unchanged (R2 P7 7, P8 2, R1 P3 6).

## What remains flagged, and why each is a legitimate per-call difference (re-derived at the pin)
**Layer 1** (each cell against its own handler row):
| group | count | reason |
|---|---|---|
| catch aee:9161 R6, missing aee:9164 / 9168+9172 / 635 | 45 + 19 + 5 | `_openedTradeId` is set only at aee:9092. Calls before it take only the insert-failure arm (aee:9167-9173: log, counter, typed return); the call at aee:9136 takes only the post-open arm (aee:9162-9165) |
| boundary _closePositionBody SINK, missing aee:2443 / apm:458 / apm:462 | 25 + 20 + 18 + 18 + 12 + 5 + 1 + 1 | the committed arm exists only after aee:6631, so earlier calls cannot reach aee:2443; aee:6214 is guarded-only and aee:6789 unguarded-only (fix G) |
| catch so:3781 R6, missing so:3782-3789 by position | 24 + 8 + 1 | so:3782/3783 write only an evaluation in hand (set so:3437-3440, :3500-3503, :3586-3589, :3681-3708; no call sits inside those); so:3784-3786 only between so:2950 and so:3585; so:3787-3789 only after so:3673 |
| catch so:3781 SINK, missing so:2459 | 8 + 7 | the call at so:3147 precedes the first push at so:3148, so only the empty-list arm exists |
| boundary buildSizedSignalForStrategy SINK (R2), missing eval-cycle.ts:1444 | 20 | FORM: same xStock terminus (active-dispatch.ts:301); eval-cycle.ts:1444 is the row's note that the caller voids the promise |
| catch so:2746 R6 | 14 + 8 | so:2556 calls precede any plan (parents first set so:2606): no evidence; so:2724 calls: see fix F; entry-gate-evidence.ts:230-232 in the row is the window condition, not a trace |
| catch aee:8803 R6, missing aee:8804 | 14 | the only item is getVolume at aee:8799, which catches its own failures and returns a refusal value (market-volume-cache.ts:101-102 and its catches), so aee:8804 is never written. **Lead for Langston, not acted on:** this catch has no item that can reach it |
| boundary getFrictionForAssetClass R6 | 2 | the missing tokens are citations inside the row's struck-arm note (fix D), not traces |
| catch active-dispatch.ts:278 SINK, missing :301 | 1 | getMoneyHeld always throws as MoneyHeldUnavailable (guardrail-settings.ts:193), which returns at :281; the :301 arm is for other errors |

**Layer 2** (landing signatures, any field anywhere that carries all but one token of a scoped handler's R6):
| group | count | reason |
|---|---|---|
| catch aee:9161 | 45 | as layer 1 |
| R1 `_countCloseRefusal` cells near catch aee:6074, missing aee:5604 | 6 | the failure IS the addAlert write failing (caught at aee:5620), so its alert row cannot be in R6 |
| R1 rows catch aee:8326 and aee:9509 near the depth gate, missing aee:7699 | 2 | aee:7699 (`i3.attempted = true`) is a condition cite in the gate's R6, not a trace |
| dlb:341 | 3 | only catch dlb:331 writes the trip-failed alert at :341; catch dlb:382 and the computeDailyLossVerdict boundary land at :383 |

**Unexplained: 0** (pending the anchor comparison below).

## Anchors
(Filled when the blind read of the 16 unstamped rows is compared.)
