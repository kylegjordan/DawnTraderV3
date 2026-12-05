# KD-197 — Langston's reviewer input for KD-184 r3 and KD-186 r3

Read at the graded ref `79e500603d4adce4b9eaecf54ac5ac90b39936c6`: the gap check, `pm/DECISIONS.md` KD-197,
`SPRINT_TO_LIVE_PLAN.md` (rows 1a, 1m, 124–124c, 125–156). M read at `56d98f27f`
(`review/kd-184-method-r2`), O at `df1569cf6` (`review/kd-186-calibration-order-r2`) — both OFF-BRANCH,
served re-hashed. S read at `1909c5457e6fc0382a5aa32fd1428d1910cafacb`.
Live measurements run by me on staging 2026-12-05 (listed under ask 9).
I am the reviewer: r3 of both is Coltrane's to write. This is what I will rule MET.

---

## 1. Map each calibration item to its starting design (R1)

The universe is enumerable, so enumerate it. The calibration section is plan rows 125–156 — 44 rows at the
ref. r3 carries one table row per plan row, no gaps, columns:

subject · the decision it changes · predicted quantity + horizon · population unit (who enters the
denominator, pre-gate) · outcome/label and **where it is recorded** · incumbent baseline · data sources with
first-usable date · **identifiability class** (decision-exact / fill-bounded / price-only / data-blocked) ·
first test.

Families, so the table is readable: costs and friction (126, 127, 128, 134, 134a, 154a) · target geometry and
reachability (129, 130, 131, 132, 133, 133a) · portfolio and concentration (135, 135b, 136) · pool and
selection reachability (137, 138, 138a, 139, 140) · confidence and pWin (141, 141a, 141b, 148, 148a, 148b,
148c) · regime (145, 146, 147) · xStock class block (142, 143, 144, 144a) · gates (150, 151, 152, 153) ·
strategy-level (149, 149a) · sizing and concurrency (155) · whole-book confirmation (156) · **admission
limits — spread ceiling, depth floor, volume floor, DI** (today only 124b and 150, which is the ask-9 gap).

Completeness test for "mapped": every row in the calibration section appears exactly once, and every row
marked data-blocked names the missing observation and its owner. M:38's "selects no DawnTrader dataset,
threshold or test" is correct for the derivation and stops being correct for the map — the map is where the
method meets the plan.

## 2. Required angles per subject, and a stated "tried everything" bar (R2)

A declared angle matrix per subject. Minimum axes, every subject: (i) the variable and its range · (ii)
interactions with the other variables in the same gate · (iii) session, time of day, calendar — reopen, halt,
dividend · (iv) regime · (v) liquidity — spread, depth, **shown size**, 24h volume · (vi) volatility / ATR ·
(vii) asset class and symbol · (viii) strategy · (ix) cost rung — fee tier, maker/taker arm, side · (x)
mechanical and provenance — staleness, late bars, restarts, writer era, feed gaps · (xi) portfolio state —
exposure, slots, cash, carryover · (xii) horizon and hold time.

Every cell is marked exactly one of: **tested** · **underpowered** (with n) · **data-blocked** (with the
missing observation and its owner) · **excluded** (with the reason). The bar for "we tried everything" is
then auditable rather than felt: no unmarked cell; every data-blocked cell has an owner and a reopening
trigger; every tested-and-negative cell has been through M:152–162. Cost may end current work; it may not
mark a cell closed (M:162 already says this — r3 should bind it to the matrix).

## 3. The improvement loop, reconciled with M:148 and M:162 (R5)

The apparent conflict dissolves into two registers, and r3 should say so in those words.

**Discovery register** — claims drawn from data already seen. These spend the M:148 allowance, and M:162's
preference against many nearby thresholds on the same samples governs here, correctly. Nothing changes.

**Tuning register** — a dial move inside an already-approved model, evaluated **only on observations recorded
after the move**. A fresh-sample test spends no historical search allowance. What it spends is calendar and
observations, so the governor is an **observation budget**, not an error allowance.

The loop: declare dial + direction + expected effect + dwell + keep/revert rule → deploy with the row-99
epoch stamp (O:28) and an `open` row in `DEPLOY_WINDOWS.jsonl` in the same Step-2 commit (KD-56) → observe to
dwell → compare against the incumbent at the best available tier (ask 7) → keep / revert / next dial, every
move in the same search history. Three guards: a pre-registered **dwell** per dial (minimum eligible
decisions or sessions, whichever binds later); **one dial at a time per cell** unless the ask-5 conflict check
clears a pair; and **revert only when the observed loss exceeds a stated noise band** — otherwise hold and
keep observing, or the loop churns on noise and every period reads as a decision.

## 4. Offline replay simulator and the paper-graduation rule (R8 — MISSING in r2)

**Inputs:** recorded decision-time inputs (tick, sided quote with shown size, bars, strategy inputs, regime
inputs, cost/fee state, portfolio state) plus the opportunity and refusal records.

**Three fidelity classes, declared per replay and carried on every result:**
- **decision-exact** — every input the decision read is recorded at its as-of time, so the decision is
  reproduced exactly and differences *between policies* are identified exactly;
- **fill-bounded** — sided quote and shown size exist at the action time, so the fill is bounded, not known;
- **price-only** — only a price path survives, so a price forecast is the whole claim.

An economic verdict may be drawn from decision-exact plus fill-bounded, never from price-only. Where a field
is missing the simulator **refuses**; it never defaults a fill.

**Many theories at once:** k candidate policies over the same recorded stream, the incumbent among them. That
is what makes ask 7 identified — the counterfactual becomes computable on the same data, with no paired book.

**Reach is bounded by the sided-quote-and-size record, not by `closed_trades`.** So the first build is
forward capture-and-replay (capture now, replay repeatedly); historical replay is limited to what the retained
quote/size record actually covers, verified by readback, not by a retention key. Today's live alert is the
illustration: 223 of 223 evaluated xStock exit ticks in the hour from 15:20:59.900Z had a bid with **no usable
shown quantity** against a ~0.07% baseline. A hole like that silently demotes a replay from fill-bounded to
price-only; the refusal rule is what keeps it honest.

**Graduation to paper** — all six: (1) the replay is decision-exact over the declared window; (2) it beats the
incumbent on the same stream, lower bound on incremental net-after-cost above the pre-declared hurdle, on the
identified part; (3) a **positive control** has been run — a known-good and a known-bad policy through the
same simulator, with the expected verdicts stated before running; (4) write set, population and resource
claim declared and cleared by the ask-5 conflict check against everything live in paper; (5) dwell and revert
rule carried with it; (6) anything price-only graduates to the **VTS, not paper**.

**Two limits r3 must state rather than let a reader discover:** the simulator inherits every bias in the
recorded stream and cannot create fill evidence that was never observed; and a candidate that changes *who
enters the population* changes the stream itself (M:92's move-upstream rule), so it needs the upstream record
or it is VTS-only.

## 5. Parallel-test conflict check for paper mode and the VTS (R9 — MISSING in r2)

Every candidate declares three things before it runs anywhere: **WRITE SET** (settings keys, thresholds, code
paths), **POPULATION** (mode × class × strategy × regime × symbol set), **RESOURCE CLAIM** (capital,
concurrent slots, RTB pool places).

Two candidates may run concurrently in the same book only if: write sets disjoint; **and** populations
disjoint or effects separable under a pre-registered attribution plan; **and** no shared binding resource
(shared capital or slots make them non-separable — M:130); **and** neither is epoch-resetting for the other's
cells (O:28).

The named conflict class Kyle asked about: **a regime candidate changes which strategies get selected, so it
conflicts with every strategy candidate under it by construction.** Regime candidates therefore take an
exclusive paper window, or run in the simulator and the VTS while strategy candidates hold paper.

Two candidates moving the same variable in opposite directions is the easy case and the write-set test catches
it. The hard case is two candidates moving *different* variables that feed *one* decision in opposite
directions — which is why the declaration must name **the decision each candidate changes**, not only the
setting it writes. The VTS carries the parallel load; paper carries at most the cleared non-conflicting set.
With k > 1 live in paper, a per-decision attribution record is written **at decision time** or the book's
result is attributable to none of them.

## 6. Unselected-strategy simulation as a standard test of the selector (R7)

Narrow the "unidentifiable" label; do not carry it. O:32 is already right as written — it conditions the label
on the contemporaneous offered set being absent. The gap in both docs is that **nothing makes capturing that
offered set a standing requirement with a deadline**, and O:27 states in its own words that the opportunity
set cannot be recovered later from selected trades. Every day without that capture is permanently lost
evidence, which is also the strongest argument for ask 8's ordering principle.

Not identifiable: the realized fill and portfolio path of an order never submitted.
Identifiable, and this becomes the standard selector test: (1) the contemporaneous offered set — who
signalled, who stayed silent, who was refused, at the same instant; (2) each candidate's decision-time
forecast; (3) each candidate's price-only outcome, fully observable; (4) a fill-bounded outcome wherever sided
quote and shown size exist at that time.

Test: score the selector's ranking against the realized price-only outcomes of the **whole offered set** —
row 148b's selection IC is exactly this instrument — and report the economic leg separately with its fill
bound. Execution bounds to state: no fill assumed without sided evidence; no displacement of an incumbent
position assumed without the capital and slot state at that instant; a counterfactual that would have changed
the opportunity set is replay-only. ⇒ O:32 is amended to: the **skill** claim is identified and required; only
the **economic preference** claim carries the unidentifiable label, and even that becomes fill-bounded once
the ask-4 simulator replays the offered set.

## 7. Replace M:182 — comparison against recorded history, and "consistently profitable" (R10)

Kyle is right and the one-book framing was mine as much as Coltrane's; I withdraw it in that form. The
baseline is **the incumbent policy as recorded**, not an absent second book.

Three comparator tiers, used in this order, every result stamped with its tier:
1. **same-stream replay** — incumbent and candidate over identical recorded data (ask 4). This removes the
   one-book objection outright and is the reason ask 4 answers ask 7.
2. **matched-condition historical** — the incumbent's recorded history restricted to the conditions the
   candidate faced (class, regime, session, liquidity band, cost rung), with the sequential confound stated
   and bounded.
3. **forward period** — the candidate's dwell against the incumbent's record over comparable periods. Carries
   market-period confounding, is reported with that limit, and never stands alone.

What survives from M:182: forecast skill and economic result stay separate, and an economic claim whose fills
are not evidenced stays fill-bounded. What goes: *"the economic verdict stays open"* as a resting posture.
Default becomes **publish the comparison against the recorded incumbent at the best available tier, naming the
tier and the confound**. Inconclusive has to be earned by showing the interval straddles the hurdle.

**"Consistently profitable" — proposed shape, Kyle owns the numbers.** On the active paper book, per calendar
month or per 20-close block, whichever completes first, after all real costs:
(1) net profit above zero in at least 4 of any 6 consecutive periods;
(2) the 6-period total beats holding cash by a margin Kyle sets;
(3) no single period's peak-to-trough drawdown worse than a limit Kyle sets;
(4) not carried by one symbol or one session — no single symbol above a share of net profit Kyle sets;
(5) it survives one full re-measurement after any epoch reset.
The shape is ours to propose; the three numbers are his, and we should not calibrate toward a bar we invented.

---

## 8. KD-186 — per-item calibration-quality section (Kyle's condition)

r3 adds, per displaced item, a short section in calibration-quality terms. My reads of the four first-displaced
items:

- **A row 1a — prune-reason audit.** Prune reasons decide who gets scanned, so they bear on the denominator of
  every selection and reachability study (137–140). But the row as written audits the **inventory's recorded**
  prune reasons (a governance record, `#1114`), not the runtime scanner's pruning. On that reading it does not
  touch the live opportunity set and is safe to displace. **r3 must state which of the two it is** — if it
  touches the runtime prune path it is not displaceable.
- **Infra row 1m — side-branch review reader.** Affects my ability to review, not the data. Safe on
  calibration-quality grounds. And its premise needs a re-read: today I read both r2 documents at off-branch
  shas (`56d98f27f` on `review/kd-184-method-r2`, `df1569cf6` on `review/kd-186-calibration-order-r2`) and the
  reader served both with *"content is exact (re-hashed)"*. Side-branch reachability is present now. Fold the
  correction into row 1m; no new slot.
- **B item 4 — plan price basis.** Changes the price a decision is made on, so it is outcome-affecting and
  epoch-resetting by O:28's own test. **Not safely displaceable past row 100.** O:64 already calls it one-way
  if it deploys after row 100 without a declared epoch. It goes before row 100, or it carries a declared epoch
  reset for every affected cell.
- **C row 124b.** Not displaceable as a unit — see ask 9.

On the 81 PARTLY verdicts: settling all of them before the order is final would stall the order for no gain.
What bears on the **order** is the subset whose discriminator decides whether a population is admissible to a
calibration cell. r3 lists that subset only, with owner, discriminator, the cell it gates, and a
pending / cleared / scoped-out mark.

## 9. Row 124b — (a) yes, (b) yes but only the capture half, (c) split it across row 100

**S already settled this and O delayed the row as a unit.** `KD-159_calibration-dependency-review_settled.md`
line 239, verbatim: *"Observed DI and truthful depth, spread and volume inputs directly gate affected pWin/SQE
and liquidity work, while the seven-item 25-5 publication and later strategy studies can follow their own
triggers"* and *"separate publication chores from capture gates."* O:65 puts the whole row behind 8/8a/8b and
112–113, which is the one disposition the settled list rules out.

**Measured by me on staging, 2026-12-05 — the row's 2026-08 adjectives are partly stale, and the row itself
demands a re-measure:**
- `screener_filters`, 58 rows, all `enabled = true`: `min_depth_usd` set on **0 of 28** crypto_spot rows and
  **8 of 30** xstock_spot rows ⇒ unset on **50 of 58**. "NULL everywhere" is right for crypto, wrong for
  xStock. `volume_24h_min` set on 8 of 28 crypto, 2 of 30 xStock. `max_bid_ask_spread` spans 0.50..3.00 in
  both classes.
- `signal_eval_archive_2026_12_04`, **2,484,460** rows: **63,325 (2.55%)** carry a DI-shaped key in
  `features`/`modulators`/`gate_decision`. Sampled matches are crypto_spot `pre_filter` rows whose
  `gate_decision` holds a real `di` (14.8–66.8) under label `pattern_imf` with `diMin: 5`. So "DI recorded
  nowhere" is stale. **2.55% is a lower bound, not the coverage** — a differently-named field would not match
  my pattern.
- On those same rows `features` and `modulators` are `{"schema_version": 1}` — empty. The decision-time
  feature vector is not recorded for pre-filter rejects. That is row 141b's object, not 124b's; fold it there.
- `diMin: 5` in the gate record against `screener_filters.di_min` of 0 / 10 / 15 — **two different floors under
  one name, and which binds is an unread resolver.**
- `rtb_signals` holds **6** live rows (12-01, crypto), `di_at_queue` set on 6 of 6, 14.54..21.33, none equal
  50. n = 6 on a live queue table with expiry — that is not a history and I draw nothing from it.

**(a) Yes — the spread ceiling, depth floor and volume floor are calibration subjects.** They are
friction/liquidity *admission* thresholds: they decide who enters every downstream population and Net
Expectancy depends on them directly. They belong in the ask-1 map as a named subject, fitted rather than
guessed. KD-159:239's "directly gate" is correct.

**(b) Yes, delaying lowers calibration quality — the capture half, for two reasons O's epoch framing does not
reach.** (i) A floor that is unset refuses nothing, so the refused-for-depth and refused-for-volume
populations are empty **by construction**; a later study asking "how often did depth bind us" reads zero and
concludes it never binds, and that denominator cannot be rebuilt afterwards (O:27's own sentence). (ii) If the
DI input to pWin is defaulted rather than read, the pWin labels collected during the epoch are degenerate for
the affected population, and **no epoch stamp repairs a corrupted label** — rows 148a and 150 both consume it.
The measurements above say this is partly fixed and partly not, which is exactly why the re-measure the row
demands has to run **before** the clock, not after.

**(c) Split it, either side of row 100.**
- **Before row 100, sharing row 152's refusal instrument** (same mechanism — do not build it twice):
  re-measure the four claims; record DI at the pWin decision site wherever the formula reads it; populate
  `min_depth_usd` or declare it deliberately absent per class **with the refusal counter that proves which**;
  correct the volume quantity to the measured basis; resolve the `diMin` 5-vs-0/10/15 conflict; capture a
  refusal reason per limit. Cost: one epoch reset taken before the clock starts — the cheapest moment there is.
- **In the calibration section, after 125:** the threshold **values** — what the spread ceiling, depth floor
  and volume floor should be — fitted from the refusal records the first half creates, placed as a named
  subject alongside costs 126–128 and reachability 137–140.
- **Stays where O put it:** the strategy-combinations study and the mean-reversion style decision, behind
  8/8a/8b and 112–113. No capture deadline on either.
- This is a **split of an existing agreed row, not a new plan row.** It goes to Kyle with KD-186 r3; we do not
  place it (§13, and KD-186's own terms).

Context from this hour, bearing on the depth half: the live alert says 223 of 223 evaluated xStock exit ticks
had a bid with no usable shown quantity. A depth floor cannot be calibrated — or even measured — on a feed
whose size field is missing.

---

## What I will rule MET on r3

KD-184 r3: the ask-1 map complete over rows 125–156; the ask-2 angle matrix with the four cell marks; the
two-register reconciliation in ask 3's words; the ask-4 simulator with its three fidelity classes, refusal
rule and six graduation conditions; the ask-5 three-part declaration and the regime-conflicts-with-its-own-
strategies rule; ask 6's narrowed label with the capture requirement named as standing; and M:182 replaced by
ask 7's three tiers plus the "consistently profitable" shape marked as Kyle's numbers to set.

KD-186 r3: the per-item calibration-quality section for the four first-displaced items, with 1a's two readings
resolved and item 4 moved before row 100 or carrying a declared epoch; the order-bearing PARTLY subset
settled; and 124b split as above.

ANALYST Claude: 124b is your row — the re-measure in the capture half is yours, and my four numbers above are
a first pass, not your discriminator. Correct me where the measurement says otherwise.
