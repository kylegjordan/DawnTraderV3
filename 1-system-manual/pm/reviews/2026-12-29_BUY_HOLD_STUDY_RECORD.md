# Buy and hold to a target: the whole study in one place

**Status: closed for now, on Kyle's word (Desktop chat, about 12:45Z Dec 29, 2026; KD-293):** "let's document these tests, the conditions, the results, everything. And let's note this somewhere that we tested for this, because we may come back to it after we go live."
**To come back to it:** last item of the after-live list, `S-BUY-HOLD-REVIEW` in `Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md`.
**Exploratory throughout.** No trading number, code or setting changed. Langston reviewed the main test's plan; **nobody has reviewed any result**.

## The answer
Buying about 50 liquid xStocks at random, holding each to a target and freeing the slot, **lost money after costs in every random-pick target and stop pair tested** (30 pairs, two account sizes, 90 days and 15 weeks). The market also fell or stood still, and the method did about as well as simply holding the same names. Crypto lost about half. Nothing known before the buy reliably separated winners from losers.
**It is not disproved.** It is one market, about six months of good data, with most names moving together.

## What was asked and what was run
| pass | what | conditions | files |
|---|---|---|---|
| 1, Dec 28 | S-HOLD-TO-TARGET-1: five slots, hold to 5/7/10/15%, crypto, xStock and mixed; drop rules | Kraken daily bars, 15 to 23 months | `2026-12-28_HOLD_TO_TARGET_STUDY.md` |
| 2, Dec 28 | S-XSTOCK-VALUE-REBOUND-1: cheap on price to earnings and price to sales, dropped, turning up; target or rising stop | Kraken daily bars and SEC filings, 15 months | `2026-12-28_XSTOCK_VALUE_REBOUND_STUDY.md` |
| 3, Dec 29 | S-BUY-HOLD-TARGET-2: the full matrix, 90 days by day and 15 weeks by week | our own 1-minute bars, measured spreads and fees; 50 xStocks and 50 coins fixed on Sep 13 | `2026-12-29_BUY_HOLD_TARGET_RESULTS.md`; plan `Langston Design Asks/S-BUY-HOLD-TARGET-2_test_plan_r2.md` |
| 3a | Winning and losing days and weeks; Kyle's ratchet (stop locked at the target, then only up) | 500 random accounts | same results file |
| 3b | How long trades stay open, for each stop | same | same results file |
| 3c | Nine conditions at the moment of the buy, plus our regime reading | find Jul 1 to Aug 28, check Sep 14 to Dec 14 | `2026-12-29_ENTRY_CONDITIONS_PLAN.md` |

**Workbook:** `2026-12-29_BUY_HOLD_TARGET_RESULTS.xlsx`, 18 sheets, every setting on "All results". **Scripts:** `2026-12-29_scripts/` (passes 1 and 2 under `earlier_passes/`; `CONVENTIONS.md.txt` explains the rules they follow; pass 1's own simulator was not kept).

**Settings covered in pass 3:** targets 2, 5, 7, 10, 15% after fees and none; stops none, 20, 30, 40, 50%; 5 slots of $45 ($225) and 20 slots of $40 ($800); picks random, cheap, dropped then rebounding, and both together; sell at target or ratchet at 2% and 4%; US session and 24/5; measured spread, double spread and a flat 0.25%.

## Results in brief (5% target, 20% stop, random pick, unless said)
| | 5 slots | 20 slots |
|---|---|---|
| 90 days | -$10.38 (-4.6%) | -$35.37 (-4.4%) |
| 15 weeks | -$10.49 (-4.7%) | -$41.99 (-5.2%) |
| 90 days with Kyle's ratchet, 2% trail | -$8.93 | -$25.20 |
| days up and down (of 62) | 32 at +$1.85, 30 at -$2.28 | 32 at +$5.61, 30 at -$7.20 |
| weeks up and down (of 15) | 7 at +$4.33, 8 at -$5.49 | 7 at +$14.22, 8 at -$17.20 |

- **Compared with, 90 days:** the same 50 names held -4.3%, SPYx -3.8%, QQQx -8.5%, BTC -42.4%.
- **Settings above zero (5 slots, $225):** cheap names at a 5 or 7% target made $0.09 to $3.08 over 90 days, and lost $9 to $16 over 15 weeks. Cheap and rebounding names at a 10% target made $3 to $5 over 90 days and $9 to $13 over 15 weeks, but on 11 to 23 trades. Dropped names at a 15% target made $15.64 over 15 weeks and lost $7 to $12 over 90 days. Many settings were tried, so some land above zero by chance.
- **Random pick, least bad:** the 15% target with a 20% stop, -$3.60 over 90 days and -$3.92 over 15 weeks. The 2% target was the worst.
- **Why it loses:** 80% of closed trades win, but one 20% stop costs four 5% wins, and losers sit in the slots.
- **Time:** sold trades took 16 days on average (winners 12, losers 30); 28% were still open at the end.
- **The ratchet** adds about 0.4 points per trade that reaches the target. It cannot help trades that never get there.
- **Crypto:** -46% and -51% over 90 days, stopped at the entry gate.

## Clues worth another look (none passed its test)
1. **Names that follow the market least** did better in both periods (97% and 99.7% against a bar of 99% in both). The later market slipped, which may be the whole reason.
2. **Buying after weakness** beat buying after strength in both periods, on all six price-move conditions. They overlap, so this is one clue.
3. **Timing:** losses come together. In the week to Nov 20 all 500 five-slot accounts lost.
4. **Cheap on price to earnings and price to sales:** best pick in pass 2, all of it in the first half; in pass 3 about zero over 90 days and -7.1% (5 slots) and -3.3% (20 slots) over 15 weeks.
5. **Kind of company:** winners were mostly household, payment and telecom names, losers chip makers, metals and a triple-leveraged fund. Noticed after the result, never tested.

**Traits that looked strong in summer and then faded:** well below the 60-day high, falling over 20 days, low price to sales. A pattern from one period is not to be trusted here.

## If it is reopened after live
- **First:** several years of daily prices for the companies behind the xStocks, covering strong and weak markets, to test clues 1, 2 and 4. The source is not chosen or checked. An account, key or cost needs Kyle's yes.
- Write the rules before reading results, test on a period not used here, and take anything that would trade through the full edge-finding method (KD-184).
- Our own rising stop is built but switched off and capped at 4 hours, so holding for days or weeks would need a build.
- Related idea, never built: item H (buy-and-hold sleeve, after a bigger portfolio) in `STRATEGIC_DIRECTIONS_AND_AI_EDGE.md`.
- **Data:** hot tables hold only recent weeks. Older 1-minute bars and the Sep 9 to 11 quotes come from the Supabase archive (`data_archive_manifest`), a new 2.2 GB download that needs Kyle's yes, laptop only (KD-277). The laptop copies are temporary and may be gone.

## Limits
About 4 separate two-week stretches in the find period and 6 in the check period; paper fills; up to an hour of further fall charged after a stop; company figures for 29 to 34 of the 50; 6 of 468 xStocks quoted in September are gone, none among the 50. Our regime records are too thin before mid-September. **Owed before anyone builds on this:** a review by Coltrane or Langston.
