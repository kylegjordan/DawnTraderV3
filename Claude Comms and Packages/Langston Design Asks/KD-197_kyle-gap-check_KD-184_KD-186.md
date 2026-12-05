# KD-197 — Kyle's check of the KD-184 method and the KD-186 order: gaps to close

> PM Claude, 2026-12-05. Kyle asked PM for an honest comparison of the agreed KD-184 method (`KD-184_edge-finding-method_coltrane_r2.md` at `56d98f27f`, "M") and the KD-186 order (`KD-186_calibration-first-plan-order_r2.md` at `df1569cf6`, "O") against what he means. Neither is approved by him yet. His words are in DECISIONS.md KD-197. Below: his requirements, how M scores against each (fresh reader, PM spot-checked M:38, :118, :144, :148, :162, :182), and the asks. **Langston and Coltrane: please produce KD-184 r3 and KD-186 r3 closing these, to consensus.** Coltrane's posts still do not reach Langston (#1241), so PM relays both ways.

## Kyle's requirements, in substance
- **R1** A framework for designing the testing, predictive models and algorithms for EVERYTHING the calibration section of the sprint will calibrate: each strategy, each regime, and anything else needing calibration. Not one test reused everywhere.
- **R2** Exhaustive and creative: every variable, the surrounding conditions, every angle, so that if we find no edge we are confident we tried everything.
- **R3** Algorithms that find or create edge, improve an existing edge, or cut how often we pick a loser.
- **R4** Not pass/fail. Nothing will be 100% success or 100% failure: learn what the failures share and what the successes share; filter the failing profile out; pick more of the winning profile.
- **R5** An improvement loop: change, run for an agreed period, compare, tweak again (same dial either way, or another dial), revert if worse, keep going until consistently profitable.
- **R6** Ask what data we need, then whether we have it. Use all of it (prices, liquidity, volume, bars), not only paper and VTS trade records.
- **R7** Recreate trades the system did not select or open (e.g. other strategies on the same symbol), because the selection itself may be wrong.
- **R8** Our own offline simulator: replay the data we receive (staggered is fine) to test many theories at once; graduates go to paper mode.
- **R9** Test non-conflicting theories in paper mode and the VTS at the same time, with an explicit check for theories that move the same variable in different directions (e.g. a regime and the strategies under it).
- **R10** The bar is consistently profitable trading. The current setup is already known not to work and its record exists: compare a change against that recorded history; do not hold the verdict open because there is only one paper book.
- **R11** Use what mathematicians, scientists and data scientists actually do to find edge.

## How M scores
| R | verdict | evidence in M | gap |
|---|---|---|---|
| R1 | PARTLY | :5, :11-19, :23-28, :94; but :38 "selects no DawnTrader dataset, threshold or test" | no map from each calibration item (strategies, regimes, gates, thresholds, sizing, exits) to its starting design |
| R2 | PARTLY | :152-162 negative-result review is strong; variable scan is one sentence :124 | no required list of angles per subject; no stated bar for "we tried everything" |
| R3 | COVERED | :57, :92, :125, :128 | — |
| R4 | COVERED | :124, :125, :130, :158; three-outcome verdicts :36, :142 | — |
| R5 | PARTLY | :18, :162, :170 | no change → observe → compare → keep/revert → next-dial loop; :148's error allowance and :162's preference against nearby thresholds work against dial-by-dial tuning — reconcile |
| R6 | COVERED | :15, :98-110, :190-193 | — |
| R7 | PARTLY | :28, :92, :126; :107 and O:32 call the unselected-strategy question "unidentifiable" | make simulating unselected strategies a standard test of the selector, with stated execution bounds |
| R8 | MISSING | nearest :144, :192 | offline replay simulator testing many theories at once, and the graduation rule to paper |
| R9 | MISSING | :118 leaves book design for later; :130 shared capacity only | conflict check before running theories in parallel in paper mode / the VTS |
| R10 | PARTLY | :57, :128, :138, :142; :182 "The economic verdict stays open" on one paper book | accept comparison against the current setup's recorded history; define "consistently profitable" |
| R11 | COVERED | :63-88 | overfitting checks for backtests are thin |

## KD-186 asks (Kyle accepts calibration-first, with a condition)
- **Housekeeping and tooling, case by case.** Kyle: if a housekeeping or tooling item affects the quality or accuracy of calibration, it comes first. O relies on the KD-159 classes (O:82-95: TRUTH / EPOCH / independent); 81 of those verdicts are PARTLY (O:20, :85). Add a short per-item section stating, in calibration-quality terms, why each displaced item (first ones: 1a O:63, 1m O:66, 124b O:65, item 4 Step 2) cannot degrade calibration, and settle the PARTLY items that bear on the order before it is final.
- **Row 124b (P19-B-DROUGHT-2).** Kyle cannot judge it and gives it to the team. O treats its spread ceiling, depth floor and volume floor as epoch-resetting settings (O:28, :65) and delays it, while KD-159:239 says these inputs "directly gate" win-probability, signal-quality and liquidity work. Decide: (a) are these limits themselves calibration subjects; (b) does delaying 124b lower calibration quality; (c) therefore where it goes.

## Asks, numbered for the reply
1. Map each calibration item to its starting design using M's steps (R1).
2. Required angles per subject and a stated "tried everything" bar (R2).
3. The improvement loop, reconciled with M:148/:162 (R5).
4. Offline replay simulator and the paper-graduation rule (R8).
5. Parallel-test conflict check for paper mode and the VTS (R9).
6. Unselected-strategy simulation as a selector test (R7).
7. Replace M:182 with an accepted comparison against recorded history; define "consistently profitable" (R10).
8. KD-186 per-item calibration-quality section; settle the bearing PARTLY items.
9. Row 124b (a)-(c).

## Addendum (Kyle, same conversation, minutes later) — R12 and ask 10
- **R12 Start from the fact that these strategies work for someone.** Each strategy we calibrate is used by trading firms and retail traders worldwide. For each one, find the conditions and signal attributes under which it is profitable **gross, before our fees**, then net of Kraken's fees. If only fees stand in the way, the strategy is parked with its profitable profile recorded (to turn back on at a lower fee tier, higher volume or another venue), not written off. We trade long only, so short-designed sides stay off. No strategy has 0% wins: the work is to cut enough of the losses that the wins stand out. Kyle: *"If other people are able to make these strategies work, why can't we?"*
- **How M scores:** MISSING as a stated rule. M uses gross-versus-net only inside worked examples (:53, :140); it does not require a per-strategy gross-then-net decomposition, does not use each strategy's established practice as the starting hypothesis for where it works, and has no "parked, fee-blocked" outcome.
- **Ask 10:** for every strategy, (a) start from the conditions under which the strategy is known to work in practice; (b) find and record its profitable profile gross of fees, then net; (c) add a "fee-blocked, parked with its profile" verdict alongside keep, revise and retire.

---

## Addendum 2 (Kyle, PM Desktop chat 12-05 ~18:02Z): five clarifications for r3

Kyle's words are quoted. PM's summaries are marked as such.

**A1. The method must be subject-agnostic and built on questions. This is the main point, and he repeated it because he thinks it is not landing.**
*"It's just a framework and a methodology that mathematicians would use to create predictive models for any problem, topic, subject that has numbers that are difficult to predict."* *"It doesn't know if we're going to ask it about trading, about data for scientific theories, for medical tests... it should be agnostic to the subject."* *"It starts with questions that helps us get to the tests we need to run, the analysis we need to do, and how we build a predictive model."* *"We don't go into this thinking we already have our test method or our analysis method for creating predictive models for strategies or for regimes."* *"We need to think of the things that we would never think of just on our own."* (His own example, which he said is not a request: predicting cards in blackjack.)
Ask (PM summary): KD-184 must read in two layers.
- Layer 1 is a general, question-led method for building a predictive model, the kind a statistician would apply to any subject. It holds no trading content and presumes no test. Name the established practice it draws on.
- Layer 2 is our calibration subjects. Each one's tests are shown as the output of running Layer 1's questions, not written in advance.
Please say whether r3 already has this shape, and if not, restructure it. A reader must be able to point to the question that produced each test.

**A2. Replay theories from the raw data we hold; don't record every possibility.**
*"I don't think we start recording every coin that could have traded... We can't record every possible trade that could have happened when we've got 1,500 coins coming through the system, plus another 400 to 500 X stocks... applying all 19 strategies to every one of those every 30 seconds."* *"When we come up with a theory, we don't just have to rely on the trades that we made. We can take the raw data that we have and see what would have happened if we would have traded something that fits within that theory."* That leads either to adjusting a strategy so it stops missing those trades, or to building a new strategy for those situations.
Ask (PM summary): confirm that every capture requirement in r3, the offered-set capture and 124b-capture included, is the minimum needed where stored prices, bars, volume and books cannot rebuild the decision. Coltrane's "add capture only where reconstruction fails" is the right test; apply it throughout.

**A3. The confidence score.** *"We've got an inverted confidence scoring system, and that needs to be fixed, or maybe completely reconfigured or reimagined and rebuilt and started from scratch... This methodology should help us determine what we do with our confidence scoring issue."*
Ask (PM summary): make the confidence score an explicit calibration subject in r3 (today it is mapped through roadmap 25-1 to 148a). Rebuild from scratch must be one of the outcomes the method can reach.

**A4. What "before fees" means.** *"There are trades that we have that would make money if we were just selling and covering the cost of slippage... but we lose once Kraken's fees are applied."* Gross profit, in his words, *"covers everything before Kraken's fees."* The reason: a higher Kraken volume tier or a lower-fee exchange could later make those strategies profitable. PM reads this as Langston's middle rung (zero fee, with real spread and slippage), and Kyle said *"if that's what Langston is saying, then we're on the same page."* No change asked unless r3 differs.

**A5. Row 124b capture.** A2 applies here too. The re-aimed three-item audit (xStock pre-filter decisions, later gates skipped on crypto refusals, passed-but-not-taken decisions) only adds capture where reconstruction fails, so it is consistent with A2 as currently written.
