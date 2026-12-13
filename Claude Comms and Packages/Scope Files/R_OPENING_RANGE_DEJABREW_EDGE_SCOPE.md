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
| status | STEP 1 of 11 |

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
| `server/strategies/orb.ts` | `260cc8cc5` "B79 Step 3 — xstock_spot scaffolding (dormant) + Langston-greenlit reconciliation"; real rules at B79.0d (design header "Langston B79.0d Q1-Q7 lock 2026-05-09") | 30-minute opening range at a **calendar-fixed 14:30–15:00 UTC**, breakout buffer 0.15×ATR, active window to 17:00 UTC, target 2× range. The code comment records that the fixed UTC window is one hour after the New York open in summer and that this "seasonal NYSE drift [is] accepted as Layer-1 noise to be calibrated in B79.x (Langston B79.0d Step 4 F3 fix)". | (1) still relevant and correct as a dormant, gated-off strategy. **The summer offset is a recorded, Langston-reviewed choice, not a defect (§9.5(b-ii)).** This study reproduces the shipped rules under their own ID, including that window, and tests the research rule separately (method :280). |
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
- **Window:** retained one-minute history from 2026-04-27. **Every date through 2026-12-02 has already been read by 19a and is discovery history** (method :373). Fresh dates are those after the last date any 19a receipt read; the exact cut is fixed in the pre-audit from the receipts, not from memory.
- **Censoring and gaps:** missing minutes are kept apart from quiet minutes; a perpetual range built from flat minutes is flagged (19a: 116 of 717 perpetual trades started from a flat range); unverified legacy months are reported apart, never pooled (as in kd179).
- **Overlap:** a trade appearing in more than one 19a receipt counts as one observation.

## 5. The prediction, written before any new number is read

Recorded now, before the pre-audit opens any re-cut:

1. **Opening Range, long only, BT1 rules:** the executable before-fee result per morning (rung 2) is **not distinguishable from the timing-matched control** in any pooled group; point estimates within ±0.05% per trade.
2. **TSLA perpetual, variant B (the 19a lead):** on fresh dates its long-only, before-fee mean is **below its discovery-period value**, consistent with selection on a strong run.
3. **Unusually active opening volume:** mornings with unusually active opening volume show a **larger before-fee follow-through** than ordinary mornings, but not enough to clear Kraken fees on crypto spot.
4. **DejaBrew (public rules as reconstructed):** **too few long signals** on retained data to grade; the read reports counts and the data it would need (per-price trades with aggressor side).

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

**The three price rungs** (method lines 78-110), all on the same fills: (1) mid-marked; (2) executable zero-fee: buy on the ask, sell on the bid, which is Kyle's "before our fees"; (3) Kraken net, adding the per-class fee (crypto 0.80%/0.40%, xStock 0.10%/−0.02%; perpetual fee read from the venue's published schedule and labelled external). Both ranked lists are kept (gross-first and net-first); the gross search gets its own claim ID and error allowance; the entry arm (maker or taker) is named. **Where quote history does not exist (most months before November), rung 2 cannot be priced and the result is labelled signal-only (rung 1) for those months.**

## 7. Objectives and how each is verified

**OBJ-1 — Practitioner baseline (KD-238).** A written baseline for Opening Range and DejaBrew: the setup, the filters, what traders skip, sizing, the strategy mix it sits in, and the results practitioners report. Sources: the published opening-range research the framework note cites (alexandria.unisg.ch), other public practitioner and academic material, the public Chart Champions / DejaBrew material, and Kyle's description of his colleague's setup. Every rule carries one source label: **public rule / Kyle's description / our inference**, and practitioner claims are labelled `INFERRED-FROM-EXTERNAL-PRACTICE`. The colleague's private rules are unknown and are never guessed at.
*Verified when:* the baseline document exists in the repo with a source on every claim, each rule labelled, and a short "bar to meet and beat" section stating the reported results in comparable units (per-trade return, win rate, and the cost assumption each source used).

**OBJ-2 — Early before-fee selection-edge read per instrument.** Using the 19a harness, re-cut to long-only, with the controls in §6: rungs 1-3 per product group, the active-vs-ordinary volume contrast, the shipped `orb` rules under their own ID, the TSLA perpetual lead treated as discovery history and checked on fresh dates, and DejaBrew signal counts with whatever can be graded. Data: the existing 19a bar extracts and receipts; any new read goes through `dt-sql` (database-enforced read-only) or the archive rehydration path 19a used, run under the deploy account with nothing written to the app's tables. ANALYST may be asked where the 12-03 extracts sit (KD-237).
*Verified when:* a receipt (results, script, trade list, completeness) is committed at a ref Langston can re-run, every figure names its object and population, and each instrument ends in one of KD-234's three outcomes.

**OBJ-3 — Plain-language read-out for Kyle, labelled PRELIMINARY.** What firms and traders do, what we tested, what we see before and after Kraken fees, and what we would test next. Written for Kyle to use with his colleague: no file paths, no code, numbers with their counts.
*Verified when:* it exists, carries the PRELIMINARY label on its first line, and every number in it traces to the OBJ-2 receipt.

## 8. Out of scope

Any change to `orb`, to the strategy gates, to the SQE, the RTB pool or sizing; any deploy; switching any strategy on; a calibration verdict. Short-side rules. Funding costs on perpetuals are noted but not modelled unless the pre-audit finds them material over a holding period of minutes.

## 9. Next step

Step 2: the pre-audit and plan. It names the data population and counts (rows, mornings, products, date range, source ref), freezes the fresh-date cut, the worthwhile gain and the variant list before any fresh date is opened, and writes the `STUDY_FRAMEWORK` plan record.
