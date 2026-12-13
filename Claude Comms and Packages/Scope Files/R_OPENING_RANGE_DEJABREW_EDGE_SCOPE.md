# R-OPENING-RANGE-DEJABREW-EDGE — SCOPE (Step 1)

change-class: non_architecture

| field | value |
|---|---|
| batch | `R-OPENING-RANGE-DEJABREW-EDGE` (plan row 19c) |
| owner | Infra Claude (CC-INFRA) · reviewer Langston |
| placement | `MASTER_PLAN.md` Infra item 5a (KD-237); `SPRINT_TO_LIVE_PLAN.md` row 19c (batch cell already carries this id) |
| decisions | KD-237 (this row), KD-238 (practitioner baseline first), KD-236 (19a result), KD-234 (edge presumption and the three allowed outcomes), KD-216 (method exception for the preliminary Opening Range / DejaBrew work), KD-176/177 (the two strategies by name), KD-184/209 (the method) |
| method | `EDGE_FINDING_METHOD.md` Revision 4 (approved under KD-209 at `5d11caf57`) and `STUDY_FRAMEWORK.md`; the `edge-finding-method` skill was loaded for this scope |
| kind | research only. **No trading-code change, no setting change, no deploy, no database write.** |
| status | STEP 1 of 11 — **r2** (r1 `89a59e7e1` sent back by Langston `1581648899452440657`; four edits, listed in §11) |

## 0. Kyle's intent (from `INTENT_REGISTER.md` §R-OPENING-RANGE-DEJABREW-EDGE, agreed 2026-12-13)

> *"I'd like to be able to talk to my colleague about what they're doing, what we tested, and what we see, and maybe by being able to have that discussion with him, we can exchange some more ideas, and I can help him with automation and he can help me with some other edge concepts."* and *"we at least have a baseline set for what we're trying to achieve and surpass if possible."*

The register defines done as: a written practitioner baseline, a method-based early read of before-fee selection edge (and after Kraken fees) per instrument, and a plain-language read-out labelled preliminary. It is **not** a strategy setting change; calibration decides that later.

**KD-216 note.** The preliminary Opening Range / DejaBrew work is an exception to the "method at every calibration step" rule. KD-237 nevertheless directs this read to use the method. So the scope applies all seven steps, but treats the result as **exploratory** (`STUDY_FRAMEWORK` §2): it can name a candidate and the fresh dates needed to confirm it, and it cannot confirm one.

## 1. Architectural read (1.a)

This batch changes no component. The reads below bound what it may say about the shipped system:

- **System Impact Map:** the `orb` strategy is gated OFF in `module_constants.strategy_gates.xstock_spot.orb.enabled` (rows "ORB disabled in strategy_gates (B-NEW-34)" and "ORB plumbing-ready at 15m, enable=FALSE (B.4)"); file entry `server/strategies/orb.ts` (NEW, B79).
- **System Manual:** "ORB plumbing-ready (activation deferred)" (B.4, 15-minute bars) and the strategy-enablement section: `orb` is gated OFF since 2026-05-18 (`B79_q_d_gated`), listed for routing only. Active trading never emits an `orb` signal today.
- **Consequence:** nothing this study finds reaches the SQE, the RTB pool, sizing or exits. A candidate rule goes forward only as an input to the calibration study (Phase 25), via PM and Kyle.

## 2. Provenance read (1.b)

Corpora searched: `BATCH_CATALOG.md`, `RUNNING_ISSUES.md`, `DECISIONS.md`, `SESSION_LOG.md`, `INTENT_REGISTER.md`, the 19a receipts under `Scope Files/`, and `git log` on each file below. Every item is **Tier 2** (read or reused, behaviour unchanged).

| object | introduced by (verbatim subject, ref) | original intent | disposition |
|---|---|---|---|
| `server/strategies/orb.ts` | `260cc8cc5` "B79 Step 3 — xstock_spot scaffolding (dormant) + Langston-greenlit reconciliation"; real rules at B79.0d (design header "Langston B79.0d Q1-Q7 lock 2026-05-09") | 30-minute opening range at a **calendar-fixed 14:30–15:00 UTC**, breakout buffer 0.15×ATR, active window to 17:00 UTC, target 2× range. The code comment records that the fixed UTC window is one hour after the New York open in summer and that this "seasonal NYSE drift [is] accepted as Layer-1 noise to be calibrated in B79.x (Langston B79.0d Step 4 F3 fix)". | (1) still relevant and correct as a dormant, gated-off strategy. **The summer offset is a recorded, Langston-reviewed choice, not a defect (§9.5(b-ii)).** This study reproduces the shipped rules under their own ID, including that window, and tests the research rule separately (method :280). **r2 (Langston Q1):** (a) the reproduction runs on **xStock spot only** — `orb.ts:9` excludes 24/7 names by design ("no open bell"), so a shipped-rule figure on crypto or perpetuals would describe something that does not exist; (b) the fixed 14:30 UTC window coincides with the New York open on **23 of the 154 mornings** (Nov 1 onward) and builds its range an hour late on the other **131** — so an `orb`-vs-BT1 difference on those 131 mixes the window offset with the rule differences (15-bar vs 30-minute range, 0.15×ATR buffer, 2× range target); **the clean contrast is the 23 Nov+ mornings (plus every fresh morning, all after Nov 1), reported on its own**; (c) "target 2× range" is a target *distance*, not a realised reward-to-risk (`orb.ts:31-41`: it drifts to about 1.3:1 because the stop sits at the range low — B79.0d Step-4 F1, `#90`); BT1-B is a 1R target with an opposite-boundary stop. |
| `R_KRAKEN_OPENING_RANGE_BACKTEST_STUDY_RECORD.md` | `5134b79d3` "R-KRAKEN-OPENING-RANGE: backtest study record before the run (KD-166, KD-171)" — body: "Population, frozen rules, ATR source …, costs and splits, written before any result is read." | the frozen BT1 rules (15-bar range from 09:30 NY, first close beyond it 09:45–10:29, variants A and B) | (1) reused unchanged as the reference rule |
| `scripts/analysis/kd130_bt1_opening_range_backtest.py` | `a813e885a` "R-KRAKEN-OPENING-RANGE: KD-130-BT1 backtest results on stored candles (KD-171)" | BT1 on six xStock spot products, Nov 2–Dec 3 | (1) reused |
| `scripts/analysis/kd178_bt1_perp_opening_range_backtest.py` | `fca873ac4` "PM KD-178: Opening Range BT1 rules on the PF_SPYXUSD / PF_QQQXUSD perps - results" | BT1 on two perps | (1) reused |
| `scripts/analysis/kd179_bt1_wide_opening_range_backtest.py` + `kd179/` | `8a30adeb4` "PM KD-179: Opening Range BT1 retest on every named product over all retained history" — body: "kd130 copy; signal/entry/exit logic untouched; adds per-table fee, holidays, DST open, per-object verification basis, cross-file de-dup" | 18 products, 154 mornings 2026-04-27..12-03, 1,941 verified trades | (1) reused as the starting harness; long-only filter, controls and the rung-2 price are additions |
| DejaBrew pilot (ANALYST, `SESSION_LOG.md` 2026-11-29) | session log entry, not a commit | 16–27 Nov replay on SPYx and QQQx: ten long signals across nine cash sessions; at a 20 bp round trip SPYx +11.1 bp (2 of 5 wins), QQQx −21.0 bp (1 of 5). The log states the test is "ungraded without per-price venue trades with aggressor side and fixed rules". | (1) prior evidence; its dates are discovery history |

**Ledger check:** no open `RUNNING_ISSUES` entry covers this study. `#102` (the shipped `orb` early returns do not tag a null reason) concerns the dormant strategy's telemetry and is untouched here.

## 3. The decision this read changes (method step 1)

- **Decision:** which Opening Range and DejaBrew profiles, on which instruments, the Phase 25 calibration study should start from, and what Kyle can tell his colleague we tested and saw.
- **Who acts and when:** PM places the follow-up for Kyle when this read closes; the calibration batch for these strategies applies the method again at its own start (KD-205).
- **Alternatives:** carry a named profile forward to calibration; park it as fee-blocked and state the fee level that would make it work; or record "edge not yet found", with what was tried and what to try next (KD-234). **"Cannot be made to work" is not an allowed outcome.**
- **Cost of each error:** a false positive spends calibration time, and later paper-mode exposure, on a lucky rule. A false negative drops a strategy that firms and retail traders use, often inside a mix. The second is cheaper to recover from, because calibration re-tests everything, so this read leans toward naming candidates with honest bounds rather than declaring absences.

## 4. Eligible cases and whose outcomes we see (method step 2)

- **Side:** long only. Short setups are structurally ineligible (method lines 78-110). **BT1 traded both directions**, so every BT1 figure is re-cut to longs before it is compared with anything here.
- **Unit:** the trading morning (US cash session day) is the independent unit; trades on one morning across products share one event and count once in the uncertainty estimate.
- **Products:** the 18 BT1_WIDE products, grouped as xStock spot, xStock perpetual, crypto spot and crypto perpetual, each keyed by venue + product + symbol so spot and perpetual cannot collide. The "US open" rule on crypto is its own hypothesis.
- **Window:** retained one-minute history from 2026-04-27. **Every date through 2026-12-03 (kd179 RESULTS.md:32, its last morning) has already been read by 19a and is discovery history** (method :373). Fresh dates are those after the last date any 19a receipt read; the exact cut is fixed in the pre-audit from the receipts, not from memory. **Its consequence is knowable now (Langston Q2):** kd179's last read date is Dec 3, so the fresh holdout begins Dec 4 and holds **6 mornings** through Dec 11 (Dec 4, 7, 8, 9, 10, 11). The holdout is frozen at the last complete morning before the pre-audit is dispatched, so it will hold **at most about 10 mornings**, and every §5 item is written for that size. At the TSLA perpetual's own event rate (123 trades over 154 mornings, 0.80 a morning) that is about 5 trades; pooled xStock perpetuals (717 over 154, 4.66 a morning) about 28 trades, still only 6–10 independent blocks. **These are 6 calendar dates, not 6 eligible mornings (Langston F1).** 19a ended its citable window at Dec 2 because Dec 3 carried xStock bar-certification failures (alert `bbbe4b01`, still active) and a re-pull of the same filter returned +156 rows (RESULTS.md:35, :187, :189); the governed window holding the whole holdout graded INCONCLUSIVE (`ef6190ce`). So the pre-audit sets per-morning eligibility for every holdout date — certified / pending / revised-after-pull — on kd179's per-object verification basis, plus a re-pull-and-compare per morning, **before** any §5 figure is read off it. An uncertified morning is reported apart and never pooled. **No certification-failure row for a date is NOT certification** — that row mints only on failure. A holdout that shrinks to zero costs item 2 and the holdout column of items 1, 3 and 4, not the study.
- **Censoring and gaps:** missing minutes are kept apart from quiet minutes; a perpetual range built from flat minutes is flagged (19a: 116 of the 717 verified xStock perp trades started from a flat range, RESULTS.md:164); unverified legacy months are reported apart, never pooled (as in kd179).
- **Overlap:** a trade appearing in more than one 19a receipt counts as one observation.
- **Never pool across the price-rung axis either (r2, Langston Q4)** — the same never-pool rule as unverified months: a rung-1 (mid) figure and a rung-2 (ask/bid) figure are never averaged into one number.

## 5. The prediction, written before any new number is read

Recorded now, before the pre-audit opens any re-cut. **r2 adds a grading rule to every item, so none can be graded after the result is seen.**

**Grading population.** Items 1, 3 and 4 are graded on the long-only re-cut over **all retained mornings**, labelled **exploratory** (19a already read these dates, both directions, so the cut is not blind). The fresh holdout (§4, 6–10 mornings) is reported beside each as its own bound, never pooled with the rest. Decision figures come from **rung-2-priced cells only** (§6); a rung-1-only cell is reported, never graded.

1. **Opening Range, long only, BT1 rules:** the executable before-fee result per morning (rung 2) is **not distinguishable from the timing-matched control** in any pooled group; point estimates within ±0.05% per trade. *Falsified if* any pooled group's rung-2 difference from the control has a block-resampled lower bound above 0, or a point estimate outside ±0.05%.
2. **TSLA perpetual, variant B (the 19a lead): declared UNGRADEABLE on this holdout.** About 5 trades on 6–10 mornings cannot test a per-product mean. The read-out reports its fresh-date figure **labelled ungraded** and states that the check belongs to the calibration study, which applies the method afresh on a holdout of its own (KD-205). No verdict on it is drawn here, in either direction.
3. **Unusually active opening volume:** mornings with unusually active opening volume show a **larger before-fee follow-through** than ordinary mornings, but not enough to clear Kraken fees on crypto spot. *"Larger" holds if* the active-minus-ordinary rung-2 difference per morning has a block-resampled lower bound above 0; *"not enough" holds if* the crypto-spot rung-3 (net) upper bound on active mornings is below 0. **"Unusually active" is frozen in the pre-audit** as a stated percentile of opening volume built only from earlier sessions of the same product, and the pre-audit shows the share of control mornings it fires on — **a threshold set at the control arm's own high percentile fires on that fraction of control mornings by construction**, so that share is reported, not read as a finding.
4. **DejaBrew (public rules as reconstructed):** **too few long signals to grade** — *meaning* fewer than **30 long signals, or fewer than 20 distinct mornings**, per instrument across the retained data that carries the inputs the reconstructed rules need. *Falsified if* any instrument reaches both counts; it is then graded like item 1.

Baseline for every comparison: the timing-matched control and the time-shifted placebo (§6, step 3). Score: mean return per eligible morning and per filled trade, with a lower and upper bound from blocks of consecutive mornings resampled together.

## 6. The seven method steps — how each is met

| step | how it is met here |
|---|---|
| 1 decision | §3 |
| 2 whose outcomes | §4 |
| 3 distinguishing observation | **Timing-matched control:** a long entry at the same minute on mornings without a break, same holding rule. **Time-shifted placebo:** the same rule with the range built one hour later. **Contrast:** unusually active vs ordinary opening volume (method :286), thresholds built only from earlier sessions. Rival explanations named up front: ordinary opening volatility, time of day, one product's trend. |
| 4 fit and choose | No model is fitted. Discovery = dates already read by 19a; fresh dates are held back and opened once, after the rules and the worthwhile gain are frozen in the pre-audit. Nearby settings (range length, break definition) are explored on discovery dates only, and every variant tried is logged. |
| 5 worthwhile gain | Frozen in the pre-audit **before** fresh dates are opened: the per-instrument break-even fee `G/E` and the reopening fee budget `f* = (L − H)/E` per method lines 78-110. Brier score and a reliability curve do not apply (no probability is forecast); stated so. |
| 6 what the next cases taught | Results by regime and by month, the strongest day and symbol removed as a diagnostic, and a log of every variant and every look. |
| 7 what to do with the rule | Per instrument: retain as a calibration candidate, change, park as fee-blocked (gross lower bound above 0 **and** net upper bound below 0), or "edge not yet found: tried / try next". The bounds are set against the hurdle. |

**The three price rungs** (method lines 78-110), all three pricing **one rule's** fills — the shipped `orb` rules and BT1 produce different fills **and** different exits, so each is reported under its own ID with its exit rule named, and they are never put in one mean: (1) mid-marked; (2) executable zero-fee: buy on the ask, sell on the bid, which is Kyle's "before our fees"; (3) Kraken net, adding the per-class fee (crypto 0.80%/0.40%, xStock 0.10%/−0.02%; perpetual fee read from the venue's published schedule and labelled external). Both ranked lists are kept (gross-first and net-first); the gross search gets its own claim ID and error allowance; the entry arm (maker or taker) is named. **Rung-2 availability (r2, Langston Q4).** All four snapshot tables take one shared column object, `tickerSnapColumns` (`shared/schema.ts:5266`; bid `:5277`, bidQty `:5278`, ask `:5279`, askQty `:5280`), passed verbatim at `:5295`/`:5299`/`:5303`/`:5308`, so the columns are the same by identity, so rung 2 is structurally priceable for every group. What 19a actually pulled was narrower: `xstock_spot_ticker_snap` (6 symbols) and `xstock_perp_ticker_snap` (2 symbols), Nov 2–Dec 3 only, and its receipt says no crypto perpetual spread was measured. **The r1 phrase "most months before November" was an asserted absence with no positive control and is withdrawn.** The pre-audit measures availability per **table × symbol × month** (first and last captured row per table per symbol, with a known-present control). Then:
- the **decision figure** comes from rung-2-priced cells only;
- a **rung-1-only cell** is kept (its signal rate and follow-through are what the colleague conversation needs) and carries a **stated band** for the mid-to-executable gap, bounded per product from the overlap months where both rungs exist;
- a rung-1 number is **never called "before our fees"** — that is rung 2 by Kyle's definition, and marking a breakout long at the mid flatters it, because the break is bought on the ask;
- **crypto perpetual variant B** (the cell 19a itself flagged as most likely to be over-read: +0.053% through Dec 2, n≈100) has no spread measurement on any date, so it gets no decision figure unless the pre-audit finds a measured spread source for it.
- **Folded in (§9.4 disposition 1):** `xstock_qd_probe_history` (`shared/schema.ts:5326`), a capture-only 5-minute bid/ask/depth series from the xStock spot snapshots, stated to be kept 90 days for exactly this kind of friction work. The pre-audit evaluates it as the rung-2 bound source for xStock spot — xStock spot only, 5-minute cadence (not per fill), first row and retention **not yet measured** (a retention setting is not a measured drop). At 90 days it reaches back only to about mid-September, so at best it bounds the last quarter of the retained window and cannot bound the April–October gap; the OBJ-2 budget is set with that in front of it. Read through `dt-sql` inside OBJ-2; no new batch.

## 7. Objectives and how each is verified

**OBJ-1 — Practitioner baseline (KD-238).** A written baseline for Opening Range and DejaBrew: the setup, the filters, what traders skip, sizing, the strategy mix it sits in, and the results practitioners report. Sources: the published opening-range research the framework note cites (alexandria.unisg.ch), other public practitioner and academic material, the public Chart Champions / DejaBrew material, and Kyle's description of his colleague's setup. Every item carries one source label: **public rule / published result / Kyle's description / our inference** (r2, Langston Q5: a public *rule* and a published *result* are different objects). **A published result counts as a bar to meet only when it states its sample, period and cost basis; otherwise it is listed as an unqualified claim, never a bar.** and practitioner claims are labelled `INFERRED-FROM-EXTERNAL-PRACTICE`. The colleague's private rules are unknown and are never guessed at.
*Verified when:* the baseline document exists in the repo with a source on every claim, each rule labelled, and a short "bar to meet and beat" section stating the reported results in comparable units (per-trade return, win rate, and the cost assumption each source used), with the unqualified claims listed apart.

**OBJ-2 — Early before-fee selection-edge read per instrument.** Using the 19a harness, re-cut to long-only, with the controls in §6: rungs 1-3 per product group, the active-vs-ordinary volume contrast, the shipped `orb` rules under their own ID, the TSLA perpetual lead treated as discovery history and checked on fresh dates, and DejaBrew signal counts with whatever can be graded. Data: the existing 19a bar extracts and receipts; any new read goes through `dt-sql` (database-enforced read-only) or the archive rehydration path 19a used, run under the deploy account with nothing written to the app's tables. ANALYST may be asked where the 12-03 extracts sit (KD-237).
*Verified when:* a receipt (results, script, trade list, completeness) is committed at a ref Langston can re-run, every figure names its object and population, and each instrument ends in one of KD-234's three outcomes.

**OBJ-3 — Plain-language read-out for Kyle, labelled PRELIMINARY.** What firms and traders do, what we tested, what we see before and after Kraken fees, and what we would test next. Written for Kyle to use with his colleague: no file paths, no code, numbers with their counts.
*Verified when:* it exists, carries the PRELIMINARY label on its first line, and every number in it traces to the OBJ-2 receipt.

## 8. Out of scope

Any change to `orb`, to the strategy gates, to the SQE, the RTB pool or sizing; any deploy; switching any strategy on; a calibration verdict. Short-side rules. Funding costs on perpetuals are noted but not modelled unless the pre-audit finds them material over a holding period of minutes.

## 9. Governance this batch will owe (declared now, r2)

- **Closes on** `Batch Completion/R_OPENING_RANGE_DEJABREW_EDGE_COMPLETION_REPORT.md` — a COMPLETION-named file (the checker matches basenames on COMPLETION/COMPLETE). The OBJ-3 read-out is a separate document and does not stand in for it. If the batch ever closes on any other name, it first owes a declared-open `GOVERNANCE_EXCEPTIONS` row, flipped to open-retired **before** any nag it raised is hand-resolved.
- **Plan line:** `SPRINT_TO_LIVE_PLAN.md` row 19c is the **required** plan row; `PHASE_19_PLAN.md` is `N/A — no row there`.
- **Deploy windows:** no deploy and no observation window on a deployed change ⇒ **no `DEPLOY_WINDOWS` row owed**. If the pre-audit sets a fresh-date wait instead, a row is filed then.

## 10. Next step

Step 2: the pre-audit and plan. It names the data population and counts (rows, mornings, products, date range, source ref), freezes the fresh-date cut, the worthwhile gain and the variant list before any fresh date is opened, and writes the `STUDY_FRAMEWORK` plan record.

## 11. r2 changes (Langston `1581648899452440657` on r1 `89a59e7e1`)

1. **Q1** — shipped `orb` reproduction limited to xStock spot; the 131/23 window split and the clean 23-morning contrast; exits named per rule, never pooled (§2, §6).
2. **Q2** — holdout size stated now (6 mornings, at most about 10 at freeze); item 2 declared ungradeable on it (§4, §5).
3. **Q3** — every §5 item carries its grading rule; item 3's threshold construction and the self-latching check; item 4's counts (§5).
4. **Q4** — never-pool on the rung axis; decision figures from rung-2 cells only; rung-1 band; the asserted absence withdrawn and measured in the pre-audit; `xstock_qd_probe_history` folded into Step 2 (§4, §6).
5. **Q5** — fourth source label (published result) and the sample/period/cost-basis bar rule (OBJ-1).
6. Governance owed, declared now (§9).

## 12. r2 conditions folded (Langston `1581656058449887272`, PROCEED at `c41541ed4`)

1. **F1** — holdout dates are not eligible mornings; per-morning eligibility + re-pull-and-compare owed in Step 2 before any §5 figure (§4).
2. **F2** — schema cite corrected to the shared `tickerSnapColumns` object and its real lines; `xstock_qd_probe_history` at `:5326` (§6).
3. **F3** — "perpetual" → "verified xStock perp" for the 116 of 717 (§4).
4. **F4** — the probe table's 90-day reach stated ahead of the OBJ-2 budget (§6).
