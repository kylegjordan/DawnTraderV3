# S-BUY-HOLD-TARGET-2: results (PM Claude, 2026-12-29, KD-290)

Exploratory; changes no trading number. Plan r2 `ea9e4acab` run as written; workbook beside this file; scripts in `2026-12-29_scripts/`.

**Main case (xStock, 5 x $45, 5% target after costs, 20% stop, random pick, sell at target, US session), median of 500 accounts, open trades at the last bid:**
| window | 5 slots | 5th to 95th | 20 slots ($800) | 5th to 95th |
|---|---|---|---|---|
| 90 days (Sep 30 to Dec 28) | -$10.38 (-4.6%) | -26.9 to 10.8 | -$35.37 (-4.4%) | -65.3 to 1.8 |
| 15 weeks (Sep 14 to Dec 28) | -$10.49 (-4.7%) | -29.1 to 10.4 | -$41.99 (-5.2%) | -71.7 to -6.5 |

- **Pre-set bar NOT met.** Same 50 names held equally -4.3% (90 days), SPYx -3.8%, QQQx -8.5%, BTC -42.4%.
- Random pick: all 30 target and stop pairs are below zero in both accounts and both windows. 2% target is the worst over 90 days.
- 80% of closed trades win at 5%, but one 20% stop ($9.09) costs four wins ($2.25), and the losers stay open.
- Cheap on P/E and P/S (29 companies ranked): +0.4% and 0.0% over 90 days, -7.1% and -3.3% over 15 weeks. Rebound pick alone is worse than random. Cheap and rebounding rests on 11 to 23 trades.
- **Ratchet, CORRECTED 2026-12-29 (Kyle's design: stop locked at the target after fees, then trailing).** The first version was checked hourly and sold at the next hour, so about 72% of its sales fell below the target. Watched by the minute, trail 2%, 5% target, 20% stop: 90 days -$8.93 and -$25.20 (sell at target: -$10.38 and -$35.37); 15 weeks -$9.32 and -$32.35 (-$10.49 and -$41.99). Of the locked trades about 70% sell at the target, 15% above, 15% below (mostly slippage of about 0.3 points; a few overnight gaps); +0.4 points a trade on average. Second script agrees on 3,200 of 3,200 trades.
- Costs hardly matter for xStocks: twice the spread -$10.72, flat 0.25% -$12.06, 24/5 -$8.83 (200 accounts).
- Per name: 23 of 50 above zero at 5% and 20%. No trait passed 99% in both periods. Closest: follows SPYx less, 97% (Jul 1 to Sep 13) and 99.7% (Sep 14 to Dec 27).
- **Crypto gate failed:** main case -46% and -51% over 90 days, below zero in both halves. Mix skipped.

**Checks:** 11 known-answer checks pass; a second script written from the plan and conventions by a fresh helper that had not seen the first matched 102,400 of 102,400 trade outcomes and gave the same -$10.38; closed plus open equals the account change in every run; ten trades re-derived from raw minutes, including a gapped stop and a near miss. No bar touched both target and stop on xStocks; two crypto cases were read by hand.
**Deviations:** no daily block on spreads over three times September's; trait find results run Jul 1 to Sep 13 (May and June are the trait history); trade-built check used 200 xStock bars but only 36 crypto bars; crypto ran sell-at-target only, 200 accounts; crypto May to August not fetched. 6 of 468 xStocks quoted in September are gone, none among the 50.
**Not reviewed by Langston or Coltrane.** A Coltrane read is owed before anyone builds on it.

## Winning and losing periods (Kyle, 2026-12-29; averages over 500 accounts, 5% target, 20% stop, sell at target, open trades included)
| | up | average gain | down | average loss |
|---|---|---|---|---|
| 62 days, 5 slots | 32.0 | $1.85 | 29.9 | -$2.28 |
| 62 days, 20 slots | 32.3 | $5.61 | 29.7 | -$7.20 |
| 15 weeks, 5 slots | 7.4 | $4.33 | 7.6 | -$5.49 |
| 15 weeks, 20 slots | 6.9 | $14.22 | 8.1 | -$17.20 |

Averaged over all accounts, 7 of the 15 weeks were up and 8 down; worst week to Nov 20 (-$14.87 and -$56.04), best to Nov 27 (+$9.19 and +$34.87).

## How long trades stay open (KD-292; last 90 days, 5 slots, sell at target, 500 accounts, calendar time)
| 5% target | sold within 5 days | 5 days to 1 month | over 1 month | still open | sold: average / middle days |
|---|---|---|---|---|---|
| no stop | 11% | 45% | 5% | 39% | 13.4 / 11.0 |
| 20% stop | 13% | 48% | 11% | 28% | 16.1 / 12.0 |
| 30% stop | 12% | 47% | 8% | 33% | 15.0 / 12.0 |
| 40% stop | 11% | 46% | 7% | 36% | 14.4 / 12.0 |
| 50% stop | 11% | 45% | 6% | 37% | 14.2 / 12.0 |

All buckets, targets and both accounts: workbook sheet "How long trades stay open". Separate script: 719 of 719 holding times agree.

## Conditions at the buy (KD-292; rules in 2026-12-29_ENTRY_CONDITIONS_PLAN.md)
**None of the nine conditions passed.** SPYx over 20 days was closest in July-August (p 0.024) and faded in September-December (p 0.66, same direction). SPYx daily range passed the first period (p 0.048) and reversed in the second. The nearest in the second period was the share of names above their 20-day average (p 0.092; 0.67 in the first).
**One lean, not proof:** for all six price-move conditions the lowest third beat the highest third in both periods (buys after weakness did better). They overlap, so it is one clue. Because nothing passed, no filter was run on the accounts, as the rules said.
**Regime (our own reading, September-December only):** no regime with 100 or more buys was positive in either half, and the ranking flipped between halves.
**Checks:** 1,945 entry rows rebuilt by a separate script, no value differs (3 rows differ only in how a missing value is written); the correlations recomputed with a library match to three decimals. **Limits:** about 4 and 6 separate two-week stretches; quarterly reports known for 34 of 50. Not reviewed yet.
