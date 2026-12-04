# B-TOKEN-WATCH — PRE-REGISTRATION

> **★ THIS DOCUMENT IS WRITTEN BEFORE ANY DATA EXISTS, AND THAT IS ITS ENTIRE POINT.**
> Langston's condition, verbatim: *"Hypothesis, predictor set, outcome definition, decision rule, all written before data arrives. Otherwise you'll fit the cohort."*
> ⛔ **AMENDING THIS AFTER DATA ARRIVES IS PERMITTED ONLY AS AN APPENDED, DATED AMENDMENT THAT STATES WHAT CHANGED AND WHY.** Editing it in place would destroy the only thing it does.

**Owner:** CC-INFRA · **Written:** 2026-08-28, before a single row was collected · **Status:** pre-data

---

## 1. THE QUESTION

**Is anything observable at or very near a token's creation predictive of whether it survives — at a rate that beats the base rate, out of sample?**

Not *"do winners share traits"* — they trivially will. The question is whether those traits **separate winners from the thousands of failures that looked the same on day one.**

## 2. WHY THIS IS WORTH RUNNING EVEN IF THE ANSWER IS NO

Langston's reframe, adopted: the published survival result is **already published**, so re-discovering it is replicating a paper. The durable output is the **case-control survival machinery**, built where a **published answer key exists to check our work against**, then pointed at our own strategy population — `#594` (six strategies never traded), `#596` (outcome corpus not representative), `#597` (ranking on pre-trade estimates from a single observation) — which are all the same statistical problem, on data that is scarce, expensive, and has no answer key. **The machinery is what we keep.** A null result here still validates the machinery.

## 3. HYPOTHESES, STATED BEFORE DATA

- **H1 (replication).** Advertised social presence at creation is associated with higher survival. *Published comparator: Telegram presence 1.485% vs 0.166% graduation, an 8.94× lift; all three channels 1.919% vs 0.110%, 17.4×.* **If our cohort does not reproduce a lift of this order, our instrument is suspect before our conclusion is.**
- **H2 (replication).** Initial size above the platform default is associated with higher survival. *Published comparator: HR 4.51.*
- **H3 (novel).** Creator-wallet history — whether the same wallet has launched before, and how those launches ended — separates outcomes independently of H1/H2.
- **H4 (novel).** Early trade *composition* in the first hour — distinct buyers, and buy/sell balance — separates outcomes independently of H1/H2.

**H3 and H4 are the ones worth running.** H1/H2 exist to prove the instrument works.

## 4. PREDICTORS — FIXED NOW, NOT CHOSEN LATER

Recorded at birth for **every** token: on-chain creation timestamp · first-sight timestamp · advertised Telegram / website / social presence · initial size · initial liquidity · creator wallet · launch venue.
Recorded at each follow-up: still trading · price · liquidity · 24h volume · buy count · sell count · distinct-trader proxy.

⛔ **NO PREDICTOR MAY BE ADDED AFTER DATA COLLECTION BEGINS** except as a dated amendment (§9), and any such predictor is reported **separately** as exploratory, never pooled with the above.

## 5. OUTCOMES — DEFINED BEFORE WE CAN SEE THEM

- **Primary:** still trading at **90 days** (at least one trade in the trailing 24h at the 90-day checkpoint).
- **Secondary:** graduation to a standard trading pool.
- **Death class**, recorded not inferred: **faded** (volume decays to nil) vs **liquidity-pulled** (removed in a single transaction). ★ Both end at zero, so a win/lose column would treat them identically — but they may differ on day one, and **that difference is a primary object of the study, not a footnote.**

## 6. SAMPLING POLICY — STATED UP FRONT, NOT TUNED TO BUDGET

Langston: *"Don't tune the schedule to the budget — that makes coverage 'whatever we could afford,' which is unstateable."*

- **Census on birth. No sampling.** The birth record IS the predictor; a sampled birth record destroys the base rate irrecoverably.
- **Case-control on follow-up:** **100% of trait-carriers**, plus a **fixed random control sample of non-carriers**. ⛔ The control is not optional — without it, trait-carrier follow-up has no comparison and we are studying winners again.
- **Fixed observation grid: 1h · 6h · 24h · 3d · 7d · 30d · 90d.** Fixed ages, not an adaptive taper, so cohorts pool across launch days and censoring is uniform.
- **Death defined ex ante; dead tokens are never re-checked.**

## 7. THE KNOWN LEAK, AND HOW IT IS MEASURED RATHER THAN ASSUMED AWAY

The bias here is **left-truncation, not survivorship** (Langston's correction — the name changes the fix). We see a token only once it enters our feed. With ~68.67% of tokens dying on launch day, any discovery delay removes a large and **non-random** slice — precisely the rug class we most want to characterise. Worse, size-at-birth is the strongest published predictor, and a delayed first sight silently converts it into *size-at-discovery* while we call it the published variable.

**Controls, both mandatory:**
1. **Record both timestamps** — on-chain creation and first sight. Their difference is the **discovery-lag distribution**, converting an unknown bias into a stated bound. *(Chain-direct capture should make this near-zero; the measurement proves it rather than assuming it.)*
2. **Positive control on coverage** — cross-check our daily indexed launch count against an independently sourced count for the same day. If we index 60% of what the chain produced, we know our denominator. **A discovery feed's silence is worth nothing until it is shown able to speak.**

## 8. DECISION RULE — WHAT COUNTS AS A FINDING

Declared now so it cannot be chosen to fit the result:

1. **Instrument check first.** If H1/H2 do not reproduce a lift of the published order, **we report an instrument problem, not a finding.**
2. **Out-of-sample or it does not count.** The cohort is split by launch date; predictors are fit on the earlier half and evaluated on the later. **An in-sample separation is not a result.**
3. **A finding requires the out-of-sample separation to hold with the control group included** — trait-carriers versus matched non-carriers, not trait-carriers versus the population.
4. **A null result is a result** and gets written up identically. The machinery (§2) is the deliverable either way.

## 9. WHAT WOULD MAKE US STOP

- Discovery lag large enough that the earliest deaths are systematically missed, with no control available.
- Coverage materially below the independent count with no explanation.
- Out-of-sample separation indistinguishable from the base rate.

## 10. READ-OUT

**One read-out, at 90 days from first collected row.** Langston's cost constraint, adopted: *"One batch to stand it up, then zero governance drip until a stated readout date. If it needs iterating, it's not cheap."* No interim reporting, no dashboards, no partial conclusions.

## 11. AMENDMENTS

### AMENDMENT 1 - 2026-08-28, STILL PRE-DATA (Langston Step-1, BLOCKER-2 and answers (a) and (c))

> **Appended, not edited.** Sections 1-10 above stand exactly as written on 2026-08-28. **This amendment is itself pre-data** - no row has been collected, no collector exists - so it changes the design, not the interpretation of a result. That distinction is the whole reason for the append-only rule, and it is the last moment at which it is true.

**WHY THIS AMENDMENT EXISTS, stated plainly because it is the document's own justification:** Langston found that **the primary outcome as written was unobservable for most of the cohort**, and that the out-of-sample test was therefore unevaluable. That defect becomes invisible the moment data starts arriving; it would have surfaced at the 90-day read-out, costing 90 days instead of an afternoon. **This is the property the document was bought for.**

#### A1.1 - THE OUTCOME HIERARCHY IS RESTRUCTURED (BLOCKER-2)

**The defect.** Read-out is 90 days from the first collected row; §5's primary outcome was *still trading at 90 days*. A token born on day *d* has only 90-*d* days of observation, so a day-45 token's primary outcome **never exists**. §8.2 splits by launch date and evaluates on the later half - **which contains zero tokens with an observed primary outcome.**

⛔ **AND §6's CLAIM THAT "censoring is uniform" IS WITHDRAWN AS FALSE.** Fixed ages make the *attempted* observations uniform. Administrative censoring is `read-out - launch date`, which is maximally NON-uniform **and correlated with the split** - the evaluation half is systematically the less-observed half, so outcomes are depressed there by construction and a model that generalised perfectly would read as failing.

**The replacement, adopting Langston's options 1 + 2 together:**
- **PRIMARY, for the out-of-sample test: GRADUATION.** Fast, near-fully observed across the whole cohort, and - decisively - **the H1/H2 published comparators are already stated in graduation terms** (1.485% vs 0.166%; 1.919% vs 0.110%). The instrument check in §8.1 already runs on this outcome, so the hierarchy now matches the only external answer key we have.
- **SECONDARY: 90-day survival, treated as RIGHT-CENSORED**, not as a missing value and never as a negative. A token observed for 45 days without dying is *censored at 45 days*; scoring it as "did not survive 90" would be a fabricated negative.
- **METHOD: explicit survival analysis with launch-date entry** (Kaplan-Meier / Cox), rather than a binary outcome at a fixed horizon.

★ **THIS IS THE MORE IMPORTANT HALF OF THE FIX, and it is about §2 rather than about tokens.** The stated durable prize is case-control **survival** machinery to point at `#596`/`#597` - which are themselves censored problems. **A design that assumes censoring away builds the wrong machinery**, and we would have carried that defect into the population that has no answer key to catch it.

#### A1.2 - TRAIT-CARRIER DEFINITION, IMPORTED NOT INVENTED (answer (a))

**A carrier is a token with ANY advertised social channel present OR initial size above the platform default** - the union of H1 and H2, exactly as the published comparators define them.

★ **The property that matters is not that this definition is better, but that it CANNOT HAVE BEEN FITTED: it was set by other people before our cohort existed.** Anything derived from first principles by me or by Langston is arguable; this is not.

⚠️ **THE ASSUMED PREVALENCE IS PUBLISHED HERE, because §5 of the scope depends on it and the causality was unstated.** The scope's ~19,000 follow-ups/day is *derived from* an assumed carrier prevalence of **~20% of ~20,700 daily launches (~4,140 carriers), plus a 500/day control, each followed across the seven-point grid with attrition.** **If measured prevalence materially exceeds 20%, the traffic rises - the DEFINITION DOES NOT NARROW.** A trait definition quietly tightened to fit a traffic ceiling is trimming with the label moved, and §6's "nothing is trimmed to fit" would become uncheckable.

#### A1.3 - CONTROL GROUP: 500 PER DAY, FIXED NUMBER, WITH ITS ARITHMETIC (answer (a))

**500 non-carriers per day, a fixed count rather than a fixed fraction.** Because §6 takes a **census at birth**, the base rate and denominator come from the census, not the control; the control need only estimate follow-up outcomes among non-carriers, for which stable absolute *n* per day is what is wanted.

**The arithmetic, recorded before day one so the number is derived rather than chosen:** at the published non-carrier graduation rate of 0.166%, **45,000 controls over 90 days yields ~75 expected events** - enough to bound the non-carrier base rate and support §8.3's matched comparison. That is ~2.4% of daily births and ~1,200 follow-up calls/day. ⚠️ **Attrition is accounted for, not ignored: with 68.67% dying on day one, a nominal control of *n* is ~0.31*n* by the 3-day checkpoint.**

**Three binding conditions:**
1. **Record the daily inclusion probability** (`control_n / non_carrier_births` that day) - a fixed count means unequal inclusion probability across days.
2. **Inverse-probability weighting is PRE-REGISTERED NOW for any pooled analysis.** Discovering this at analysis time and correcting it then would be a choice that looks fitted - the exact thing this document exists to prevent.
3. If the arithmetic above proves wrong, **the replacement number must be shown, not asserted.**

#### A1.4 - THE TEMPORAL SPLIT IS KEPT, WITH TWO CONFOUNDS NOW CONTROLLED (answer (c))

Splitting by launch date stands, and a random split is **rejected**: two tokens launched in the same hour share market conditions, and **a serial creator's launches would land on both sides - direct leakage into H3**, the most interesting hypothesis. Temporal is also the honest analogue of deployment.

- **DRIFT CHECK, pre-registered now:** report the base rate and predictor distributions in each half. ⛔ **If the base rate moves between halves beyond the threshold in A1.5, a failed out-of-sample test is declared UNINTERPRETABLE, NOT A NULL.** Declared now precisely because declared later it is an excuse.
- **WALLET LEAKAGE:** each creator wallet is assigned **entirely to the side of its first launch**. Boundary-crossing wallets are **not dropped** - serial launchers *are* the H3 signal.

#### A1.5 - THE STOP RULES GET NUMBERS (Langston condition 3)

§9's conditions were adjectives - *"large enough"*, *"materially below"*, *"indistinguishable from"* - and an unquantified stopping rule can be satisfied after the fact, which is the one thing this document exists to prevent. Replaced, before any data:

| §9 condition | now |
|---|---|
| discovery lag too large | **median first-sight minus on-chain-creation > 60s**, or **>5% of births exceeding 300s** |
| coverage materially below the independent count | **indexed count < 95%** of the audited count in the §A1.6 window, on **3 or more days in any rolling 7** |
| separation indistinguishable from base rate | out-of-sample graduation lift **< 2.0x** with a 95% interval spanning 1.0 |
| drift makes the split uninterpretable (A1.4) | between-half base-rate ratio **outside 0.5x-2.0x** |

#### A1.6 - THE COVERAGE CONTROL IS REPLACED (answer (d))

**§7's control does not reach, and it fails in the flattering direction.** The aggregator proposed as the independent count **cannot see bonding-curve tokens' pools** - which is the entire cohort at birth - so it plausibly under-indexes exactly the population being audited, making our coverage look **better** than it is.

**And it misses the failure that will actually happen: births arrive by webhook, and a push drops SILENTLY** - no local error. That is the same class as `#704`, already paid for once.

**Replacement - a windowed chain re-census.** One random N-minute window per day: enumerate **every** creation instruction on the launchpad program in that window directly from the chain, and compare against what the webhook actually delivered for the same window. Affordable because it is sampled - the §5 cost finding killed *continuous* unfiltered ingestion and says nothing about a windowed audit - and it detects delivery loss immediately as a window deficit.

⚠️ **STATED REACH, because a control that covers one leg must never be described as covering three:** auditing a provider's webhook against **that same provider's** archival RPC is a different code path and **catches delivery loss**, but **does NOT catch provider-side indexing gaps**. If a second provider's free RPC is available it covers both and should be used; if not, that gap is a known, written limitation rather than an implied absence. The aggregator is retained as a **secondary cross-check only** - a divergence is informative, but it is not the control.


### AMENDMENT 2 - 2026-08-28, STILL PRE-DATA (Langston Step-1 approval, CONDITION 1 and CONDITION 3)

> **Appended, not edited. Sections 1-10 and AMENDMENT 1 stand exactly as written.** Still pre-data: no row collected, no collector built. ⚠️ **This window closes ONCE** - the moment the collector runs, a correction here stops being a design change and becomes a re-interpretation of a result.

#### A2.1 - ⛔ RETRACTION: A1.6's CAPABILITY CLAIM IS FALSE

**A1.6 states:** *"The aggregator proposed as the independent count **cannot see bonding-curve tokens' pools** - which is the entire cohort at birth."*

**THAT IS WRONG, and it is refuted by my own measurement.** Langston probed the live API (`pumpfun` is a first-class indexed venue: 30/30 pairs on a venue query; six of eight freshly-profiled Solana tokens carry a live `pumpfun` pair; **zero of eight returned zero pairs**). I re-derived it against the same real token the cost work used:

| field | value |
|---|---|
| pairs returned | **1 - the pair IS indexed** |
| dexId | `pumpfun` |
| priceUsd | populated |
| volume h24 | populated |
| **liquidity.usd** | **null** |

**THE ERROR, NAMED:** I observed **one null field** (`liquidity.usd`) and generalised it into **blindness to the whole venue.** The true statement is *"it reports no liquidity figure for bonding-curve pools"*, which is a **field gap, not a visibility gap.** That is the `wrong-object` pattern in `CONDUCT.md` §13 - right name, wrong thing - committed inside the one document that is append-only by design.
**MISTAKE: wrong-object [B-TOKEN-WATCH] - claimed the aggregator cannot see bonding-curve pools; it sees them and returns price and volume, only the liquidity field is null.**

**AND THE AMBIGUITY IS RESOLVED: the aggregator is DEXSCREENER, named.** A bare noun was indefensible in a document whose §5 makes DexScreener load-bearing for the entire follow-up leg - a future reader would have taken A1.6 as indicting §5's own source.

#### A2.2 - WHAT SURVIVES, AND WHY THE CONTROL DOES NOT CHANGE

**OBJ-3's windowed chain re-census STANDS, on legs untouched by the retraction.** Its justification was never the aggregator's eyesight: **births arrive by webhook, and a push drops SILENTLY with no local error** - the `#704` class, already paid for once. A count-vs-count comparison against any third-party index cannot isolate that. **The design was right for a reason I stated badly.**

**Reach, restated honestly** (this is the part the retraction changes):
- **Capability: REFUTED** - DexScreener can see bonding-curve pairs. Measured.
- **Coverage: UNMEASURED.** The probe used a promoted-list endpoint, which is biased toward traction, **not a random sample of births.** Whether it indexes ~all launches is unknown.
- **Latency: UNMEASURED, and it is the one that bites** - our 1h checkpoint and OBJ-2's discovery lag both sit inside it.
⇒ DexScreener remains a **secondary cross-check**, and the reason is now *coverage and latency unmeasured*, **not** the false capability claim.

#### A2.3 - CONTROL GROUP: BOTH POPULATIONS STATED (CONDITION 3)

A1.3's *"45,000 controls -> ~75 expected events"* is across the **full 90 days**. §8.2 evaluates on the **later half only**, so the **operative control for the primary out-of-sample test is ~22,500 -> ~37 expected events.**

**500/day still stands** - the carrier arm is event-rich, so ~37 non-carrier events bound the base rate adequately against A1.5's 2.0x threshold. **Both figures are recorded because a single number without its population is the exact failure this document polices, and I had written the flattering one.**


### AMENDMENT 3 - 2026-08-28, STILL PRE-DATA (Langston Step-4 conditions on items 1 and 2)

> **Appended, not edited. Sections 1-10 and AMENDMENTS 1-2 stand exactly as written.**
> ⚠️ **PRE-DATA VERIFIED AT THE OBJECT, not assumed:** `/var/lib/token-watch` does not exist on the collector host and no `token-watch*` unit is installed. **No row has been collected.** This is the last moment at which a change here is a design decision rather than a re-interpretation of a result.
> ⛔ **A DIFFERENT "AMENDMENT 3" WAS PROPOSED AND WITHDRAWN BEFORE IT LANDED** - a 12-point superset observation grid. Kyle withdrew the *requirement* instead of accepting the amendment (*"three and seven days are fine"*), so **the grid has never been amended and section 6 stands unchanged.** That proposal is recorded in the Step-2 document; it never entered this one. **This is the first amendment to bear the number.**

#### A3.1 - THE TRAIT DEFINITION IS PROVISIONAL PENDING EXTRACTION VERIFICATION

**Langston's Step-4 condition, and his reframing is the load-bearing part.** I had put forward the *threshold* as the weakest thing in the batch. He agreed it was weak and pointed out I was **attacking the recoverable half**: `initial_size` is persisted on every birth row, so if the platform default is really 0.5 or 2.0 the split can be re-derived at analysis time and amended honestly.

⛔ **WHAT IS NOT RECOVERABLE IS THE MEASURAND.** Section 4 fixes `initial size` as a predictor. It does not say **which quantity that is**, and the code's extraction of it has never been verified against a real provider payload - the "verified against a real token" evidence covers the event-type filter, not this field. **If the extracted number is a platform fee or account rent rather than the creator's own buy, then every token records a near-constant value, the size limb of the trait definition fires for everyone or for nobody, and it does so silently with a plausible number attached.**

★ **AND THE FAILURE HAS A DIRECTION.** An unresolvable size collapses to *not a carrier* and lands the token in the ~3% control arm - so an **extraction failure would be indistinguishable from a genuinely small launch**, and the bias runs one way.

⇒ **THE TRAIT DEFINITION IN SECTION 4 IS HEREBY MARKED PROVISIONAL** in its size limb. It becomes final only when all three hold, in this order:
1. The extraction selects the creator's own transfer **by role, verified against captured real creation events** - not by position and not by first match. *(Both of those were tried and both were wrong; the current code takes the largest transfer from the fee payer and records `size_source` on every row.)*
2. An unresolvable size is recorded as **null with its `size_source`**, so a failure is loud rather than silently becoming a non-carrier.
3. **Only then** is the platform default set from the first day's observed distribution, **by a further dated amendment**.

⛔ **THE ORDER IS NOT NEGOTIABLE, and Langston's reason is why:** setting the default before the measurand is verified *"measures the wrong thing precisely."* **Until (1) and (2) are evidenced in the Phase-3 proving run, no analysis may report the size limb as a pre-registered predictor.** The social-channel limb is unaffected and remains final.

⚠️ **AND THE PROVENANCE IS STATED PLAINLY: the threshold value is MINE, not the literature's.** Section 3's protection - *a threshold set before our cohort existed cannot have been fitted to it* - **does not attach to it.** That argument protects figures imported from published work. This one was set before our cohort existed **by the person who will analyse it**, which buys none of that.

#### A3.2 - OBSERVATION TIMING: NOMINAL AGE IS A LABEL, TRUE AGE IS THE DATUM

**Langston's item 2, and my stated bound was wrong.** I claimed the 1h checkpoint bounded the exposure of the death-classification ambiguity. **It does not, because the observation does not happen at one hour.**

**MEASURED against the shipped scheduler and timer.** The job reads a whole hour-bucket at the top of the hour, while the entries inside it fall due at different minutes. True age at observation, for tokens born at :02, :10, :30, :55 and :59:

| born at | nominal age | TRUE age observed |
|---|---|---|
| :02 | 60 min | 60 min |
| :10 | 60 min | 52 min |
| :30 | 60 min | 32 min |
| :55 | 60 min | **7 min** |
| :59 | 60 min | **3 min** |

⛔ **EARLY IS WORSE THAN LATE, AND NOT SYMMETRICALLY SO.** With 68.67% dying on day one, a token read at three minutes looks alive - **and the entry is then consumed, so the real one-hour checkpoint never happens.** The observation is not merely noisy; it is spent.

**FIXED IN CODE, not documented around:** an entry that is not yet due is **re-queued to the next bucket** rather than observed. ⇒ **observations are LATE-BUT-NEVER-EARLY**, with true age falling in roughly `[nominal, nominal + 1h]`.

⇒ **PRE-REGISTERED NOW, so it cannot be chosen later:**
1. **The analysis uses TRUE age**, computed from `created_at` and `observed_at`, **never the nominal label.** The grid label identifies which checkpoint a row belongs to; it is **not** a measurement.
2. **Cohorts pool on the LABEL** - which is what section 6's fixed-ages requirement is for - **while every survival computation uses the true age.** These are different roles for the same row and were previously conflated.
3. **The true-age distribution is reported at read-out**, per checkpoint, as a stated property of the instrument rather than a footnote. If it is materially wider than `[nominal, nominal + 1h]`, that is an instrument finding and is reported as one.

⚠️ **A THIRD MECHANISM FOR THE SAME ONE-DIRECTIONAL BIAS, recorded because Langston found it and I had not:** the prior-sighting state the death classifier relies on is written once per run, so an exception escaping the per-token handler loses that hour's prior sightings while the observations are already on disk - and next hour a genuine liquidity pull reads as unclassified. **Same under-count, third route.** The per-age unclassified counts are now persisted, so the residual is **quantified rather than described**.


### AMENDMENT 4 - 2026-08-28, STILL PRE-DATA (Langston Step-4 r2, condition 3)

> **Appended, not edited. Sections 1-10 and AMENDMENTS 1-3 stand exactly as written.**
> ⚠️ **PRE-DATA RE-VERIFIED AT THE OBJECT, not carried over from AMENDMENT 3:** `/var/lib/token-watch` still does not exist on the collector host and no `token-watch*` unit is installed. **No row collected.**

#### A4.1 - THE REALISED AGE OF EACH CHECKPOINT, MEASURED AND PRE-REGISTERED

**AMENDMENT 3 established that observations are late-but-never-early. Langston's condition is that *recoverable* is not the same as *comparable to the published hazard*, and he is right — so the distribution is stated here BEFORE data exists rather than discovered at read-out.**

**MEASURED over all 60 birth-minutes x the timer's 0-5 minute jitter (n=360), for the `1h` checkpoint:**

| | minutes |
|---|---|
| minimum | **60** |
| 25th percentile | 75 |
| **median** | **90** |
| 75th percentile | 105 |
| maximum | **119** |
| **mean** | **89.5** |
| **observations EARLIER than nominal** | **0** |

⇒ **the `1h` label's realised age is uniform on roughly [60, 120] minutes, mean ~90 - a +49% overshoot** on the grid point that carries the day-one signal, where **68.67%** of the cohort dies. The same mechanism applies at every checkpoint, but the *proportional* distortion falls away with age: +49% at 1h, ~+2% at 3d, and under 0.1% at 90d.

⛔ **PRE-REGISTERED CONSEQUENCES, so none of these can be chosen after the fact:**
1. **The `1h` checkpoint is reported as a `[60, 120] min` window, never as "1 hour".** Any comparison against a published 1-hour hazard states this and is labelled **not directly comparable**.
2. **The analysis uses TRUE age** (A3.2) - this amendment does not change that; it bounds the label's meaning for the reader who sees only the grid.
3. **The realised distribution is reported at read-out** alongside the discovery-lag distribution, as a property of the instrument.

#### A4.2 - WHY THE SWEEP IS NOT RUN FINER, STATED AS A JUDGEMENT RATHER THAN A CONSTRAINT

**Langston offered the alternative: run the `1h` leg finer than hourly. Follow-ups cost zero credits and we sit under 5% of the provider's rate limit, so cost is not the obstacle — and he said so.**

⛔ **I AM NOT TAKING IT, AND THE REASON IS THIS BATCH'S OWN MEASURED PATTERN.** A sub-hourly sweep requires **consumption tracking**: the job would re-read the same bucket several times an hour, so it needs to know which entries it has already observed. That is new state, a new writer, and a new way for "already observed" and "never observed" to become indistinguishable - **the exact failure class this batch has now produced five times**, most recently in the catch-up limb where "no unread buckets" and "read this hour again" collapsed into one path.

★ **A +49% overshoot that is MEASURED, BOUNDED and PRE-REGISTERED is a weaker instrument than a 15-minute sweep. An unmeasured consumption-tracking bug is a CORRUPT one.** Given that the deliverable is the machinery rather than the token result, I take the weaker-but-honest instrument.

⚠️ **AND THE DECISION IS REVERSIBLE ON EVIDENCE, WITH THE TRIGGER NAMED NOW:** if the read-out shows the `1h` leg is materially less informative than the published comparator - i.e. if H1/H2 reproduce at 6h and later but NOT at 1h - **that is an instrument finding under §8.1, and the sweep granularity is the first thing to change.** It is a stated hypothesis about our own instrument, not an open question we will re-litigate from taste.

### AMENDMENT 5 - 2026-08-31, STILL PRE-DATA (the census is empty; the feed is not yet connected)

**DISCHARGES THE RISK NAMED IN THIS DOCUMENT AS UNRECOVERABLE.** Section 10 stated: *"the code's extraction of [initial size] has never been verified against a real provider payload - the 'verified against a real token' evidence covers the event-type filter, not this field. If the extracted number is a platform fee or account rent rather than the creator's own buy, then every token records a near-constant value, the size limb of the trait definition fires for everyone or for nobody, and it does so silently with a plausible number attached."**

**MEASURED, 2026-08-31, against 8 REAL creations pulled from the launchpad program with the provider's own `type=CREATE` filter, run through the PRODUCTION parser (`receiver.parse_creation`):**

| | result |
|---|---|
| creations parsed | **8 of 8** — none refused |
| size resolved | **8 of 8** — zero `unresolved` |
| distinct values | **8 of 8** |
| range | **0.01 to 3.457 SOL** |
| `size_source` | `feePayer_largest_of_10` … `_of_12` — every creation carries **10-12** creator transfers |

⇒ **THE VALUES ARE NOT NEAR-CONSTANT, so the extractor is NOT reading a FIXED fee or rent.** The named failure did not occur.

⚠️ **AND THAT IS ALL IT ESTABLISHES — the original wording said ‘so the extractor is reading the creator's own buy’, and that DOES NOT FOLLOW (Langston, 2026-08-31).** Not-near-constant excludes a fixed fee. It does NOT exclude a different VARIABLE quantity — a proportional fee, the bonding-curve seed, an LP deposit, a same-transaction swap leg — each of which varies with launch size and would produce eight distinct values in a plausible range while being the WRONG MEASURAND. **One failure mode of the measurand was excluded; the measurand itself was not established, and there is no ground truth anywhere in this amendment.**

⇒ **A3.1 CONDITION 1 asked for selection by role ‘verified against captured real creation events’. `feePayer_largest_of_10` is role-FILTERED then MAGNITUDE-selected — met procedurally, unmet substantively ⇒ A3.1 CONDITION 3 HAS NOT UNLOCKED, and `PROVISIONAL` stands for a second reason.** Discharge is cheap and is not yet done: cross-check the extracted SOL against an independent report of the creator's initial buy for 5-10 mints.

⛔⛔ **AND THE COUNTERFACTUAL IS THE PART THAT MATTERS, because it measures how close this came to happening.** The pre-fix code took `nativeTransfers[0]`. Against the same 8 real creations, the first creator transfer would have recorded **0.0000000010, 0.00001, 0.0022, 0.00251952, 0.00251952, 0.003, 0.008, 0.03 SOL** — **wrong in 8 of 8.**

★ **EVERY ONE OF THOSE WRONG VALUES IS BELOW `PLATFORM_DEFAULT_SIZE` (1.0 SOL). The size limb of the trait definition would therefore have fired for NOBODY**, the study would have degraded to socials-only, and it would have done so silently with a plausible number attached — which is precisely the sentence above, realised. The fix from position-0 to largest-creator-transfer was load-bearing, and this is the first evidence of it against real data rather than synthetic events.

⚠️ **WHAT THIS DOES NOT DISCHARGE, STATED SO THE AMENDMENT IS NOT READ AS WIDER THAN IT IS:**
- **n = 8.** It refutes *near-constant*; it does not establish the DISTRIBUTION of launch sizes, and no rate in this study may be computed from it.
- **`PLATFORM_DEFAULT_SIZE = 1.0` REMAINS MY ASSUMPTION, NOT THE LITERATURE'S.** 3 of these 8 sit above it and 5 below, which is the first real-data signal that the threshold splits the population at all rather than degenerately — but 8 observations cannot calibrate it, and **AMENDMENT 3's PROVISIONAL marking on the trait definition STANDS UNCHANGED.**
- The sample is 8 consecutive creations from one moment, so it carries whatever composition that moment had.

### AMENDMENT 6 - 2026-08-31, POST-FEED. THE CENSUS WAS RESET TO MAKE IT PRE-DATA AGAIN, AND THAT IS THE POINT

⛔⛔ **THIS AMENDMENT IS NOT PRE-DATA IN THE ORIGINAL SENSE AND MUST NOT BE READ AS IF IT WERE.** The feed went live at 05:12Z and 4,381 launches were recorded before this change. **The census was RESET rather than carried forward**, so the study's DATA is once again wholly downstream of its design — but the reset itself is a fact this document is obliged to carry.

**WHAT WAS ARCHIVED, NOT DELETED:** `/root/token-watch-preswitch-archive-2026-08-31` on staging — births 4,381 · raw provenance 4,381 · follow-up payloads 2,771 · observations 963 · deaths 7 · social checks 1,885. Read back and confirmed non-empty before the reset.

**WHY:** two design defects were found by the first hours of real traffic, and fixing either mid-stream would have left a permanent seam in hour four of a ninety-day study.

#### (a) THE SOCIALS LIMB WAS STRUCTURALLY DEAD (`#973`)

Section 4 defines a trait carrier as *"any advertised channel OR initial size above the platform default."* **MEASURED on 116 real launches: ZERO carried any channel, and the carrier count equalled the above-threshold count EXACTLY.** The provider's creation event has no social fields — both branches the parser reads are empty on every real payload, `events` is an empty object, and the handles live in the token's off-chain profile. **The first limb could never fire, so the definition in force was size-only.**

★ **The document predicted this SHAPE and got the half wrong.** Section 10 warned an extraction break would make *"the size limb switch off silently"* leaving socials-only. **The reverse happened.**

⇒ **RESOLVED, AT NO COST.** The follow-up provider we already call returns the channels in its `info` block — verified on a token 12 minutes old, the age at which we check. ~43k requests/day against a 432k/day ceiling and **zero credits**. Nothing is rationed and no launch is excluded.

#### (b) THE CONTROL ARM WAS DRAWN FROM THE WRONG POPULATION

`follow_decision` tested the carrier limbs first and drew the random control from the remainder. **But at birth SIZE is the only knowable fact, so "the remainder" meant "not big enough" — which is NOT "not a carrier."** A control token later found to have a channel is **a carrier inside the comparison group**, biasing every reported rate silently.

⛔ **MY PROPOSED FIX WAS TO RECLASSIFY SUCH TOKENS. KYLE REJECTED IT AND HE WAS RIGHT:** do not make the wrong assignment and then correct it — do not make it yet. *A logged reclassification is honest and still an artifact a reviewer is right to distrust; a single assignment made once has nothing to explain.*

⇒ **THE ASSIGNMENT RULE, AS NOW IN FORCE:**
| at | what happens |
|---|---|
| **birth** | size above the platform default ⇒ `trait_carrier`, followed immediately and **never reconsidered** (size is final). Everything else ⇒ **`deferred` — recorded in the census, in NO arm.** |
| **first hourly sweep** | channels fetched. **ONE arm assigned, for good:** `trait_carrier` if any channel, else the control draw over **confirmed non-carriers** ⇒ `control_sample` or `not_sampled`. |
| **ever after** | **nothing moves.** A resolved token is never re-examined, even if its channels later change. |

⚠️ **THE COST, STATED RATHER THAN GLOSSED: a deferred token starts being observed ~1h later than a size-carrier, so the arms carry different left-truncation.** That is unavoidable without a sub-hourly sweep, which **AMENDMENT 4 rejected on measured grounds**, and it is now **MEASURED, not unknown** — every socials check records `observed_at_age_s`, so the analysis can condition on it.

⚠️ **AND `socials` IS NOW *OBSERVED AT FIRST CHECK*, NOT *AT LAUNCH*.** A token can add a channel on day three. The field carries the age it was taken at, and no analysis may read it as a birth characteristic.

#### WHAT IS UNCHANGED, SO THE AMENDMENT IS NOT READ AS WIDER THAN IT IS

The observation grid, the death definitions, the census-on-birth rule, `PLATFORM_DEFAULT_SIZE`, and `CONTROL_INCLUSION_P` are all **untouched**. ★ The control's realised inclusion rate is still logged daily and **the analysis uses the log, not the constant** — a decision made before any data, and the reason the drawn rate differing from the planned one is self-correcting rather than a defect.

### AMENDMENT 7 - 2026-08-31, POST-FEED (Langston's ruling on AMENDMENT 6: two blockers, one correction, one condition)

⛔⛔ **AMENDMENT 6 WAS NOT RATIFIED. This amendment carries what it got wrong and what it left open.** The socials sweep was STOPPED at 10:20:59Z (timer disabled, receiver left running so the census is unbroken) before the 11:00:28Z fire, so no further token was assigned under the defective rule.

#### (a) ⛔ MY STATEMENT OF THE RESIDUAL WAS WRONG, IN THE FLATTERING DIRECTION

AMENDMENT 6 said: *"a deferred token starts being observed ~1h later than a size-carrier, so the arms carry different left-truncation."*

**THAT IS FALSE, and I built the thing that makes it false.** `store.schedule_grid` anchors every checkpoint on **`created_at`**, never on when scheduling happened — `due = created_at + delta`, re-read at the ref. So a carrier born 08:30 and a deferred token born 08:30 and promoted at the 09:00 sweep BOTH have their `1h` point due at 09:30, both read from the 10:00 bucket, both observed at a true age of 90 minutes. **Identical. In normal operation there is NO differential truncation between the arms.**

★ I wrote the cost down as though I had not built the fix. **A residual invented is as damaging as one concealed: it invites a design answer to a problem that does not exist, and it makes the real one harder to see.**

⇒ **THE REAL RESIDUAL IS NARROWER AND SHARPER:** a promotion delayed past age 60 minutes (backlog, per-run bound, or shed) means the `1h` point is recorded as `scheduled_in_the_past`. **That is a COUNTED data gap and it is analysable.** It applies to deferred tokens only.

#### (b) ⛔ TWO BLOCKERS RE-OPENED 6(b)'s CONTAMINATION THROUGH THE ERROR PATH

**BLOCKER-A — a lookup that resolved NOTHING was assigned as a CONFIRMED non-carrier.** `token_state`'s no-pair branch returned no `socials` key; the caller's `state.get("socials") or {}` turned an ABSENT key into an EMPTY dict into `had_channel: False`. But **no-pairs is what an INDEXING GAP looks like as well as a dead token** — `providers.py` says so in its own comment — and the provider's indexing latency is **UNMEASURED (A2.2)**. ⚠️ **The direction is ADVERSE: no-pairs correlates with dying fast, which is the outcome under study**, so the control arm was being enriched with unknown-status early deaths.
**MEASURED BLAST RADIUS, from the raw follow-up provenance: 4 of 385 resolved checks (1.0%) rested on an unresolved lookup.** Those four are identifiable by mint and excludable by name.
⇒ **FIXED:** the no-pair branch now returns `socials: None` explicitly; every check records `socials_status ∈ {resolved, no_pairs, error}`; **an unresolved lookup assigns NO arm** and is retried up to 3 times, after which the token becomes **`unresolved` — neither carrier nor control**, so it can never contaminate the comparison group.

**BLOCKER-B — the error path dropped a token out of every arm, permanently and silently.** It logged a counter, advanced the cursor and wrote no record, so the token stayed `deferred` in the census for ever: in no arm, never scheduled, with no row saying why, and the only trace an integer that cannot be joined to a mint. **It contradicted this module's own stated invariant 170 lines above it.** ★ And the loss was **SELECTIVE**, falling hardest on tokens the provider cannot resolve — disproportionately the dead. A uniform offset would have been harmless; a selection effect is not.
⇒ **FIXED:** a failed check writes its record, with the error, before any retry-or-abandon decision.

#### (c) OUTCOME-BLINDNESS DECLARATION (Langston's condition on ratifying AMENDMENT 6)

**What outcome data existed when these design changes were decided:** 963 observations and 7 deaths, from the pre-reset window, inventoried in AMENDMENT 6 as *what was archived*.

⛔ **NONE OF IT INFORMED EITHER FIX, AND BOTH ARE DERIVABLE WITHOUT IT:**
- **6(a)** is a **payload-schema fact** — a field absent from every creation event. Establishable from one event and zero outcomes.
- **6(b)** is a **set-membership error** — the control was drawn from *"not big enough"* rather than *"not a carrier"*. Derivable from the code alone, with no data at all.
- **BLOCKER-A and BLOCKER-B** were raised by a reviewer reading the source, not the results.

★ **THE LINE THIS DECLARATION EXISTS TO DRAW (Langston's, and it generalises past this batch): a mid-collection design change motivated by a defect discoverable WITHOUT looking at outcomes is legitimate; one motivated by an outcome PATTERN is not.** The declaration is what makes that checkable instead of merely trusted.
⚠️ **AND MY ORIGINAL ARGUMENT FOR AMENDMENT 6 WAS THE WRONG ONE.** I argued the reset made the data downstream of the design again. **That is true of the DATA and false of the ANALYST** — discarding rows does not discard knowledge, and pre-registration binds the analyst, not the rows.

#### (d) A1.2's PREVALENCE CLAUSE HAS FIRED, AND IT IS RECORDED HERE

A1.2: *"If measured prevalence materially exceeds 20%, the traffic rises — THE DEFINITION DOES NOT NARROW."*

**MEASURED, WITH ITS POPULATION STATED (the earlier 31.8% was quoted with no `n`, which Langston rightly bounced):**
| object | value |
|---|---|
| population | **post-reset census, n = 863 launches over 0.7h** |
| above `PLATFORM_DEFAULT_SIZE` (1.0 SOL) | **292 = 33.8%** of that n |
| observed launch rate | **27,813/day** |
| implied carriers | **~9,411/day** against the modelled 4,140 — **2.27×** |

⇒ **THE DEFINITION DOES NOT NARROW, per A1.2.** The traffic re-derivation: follow-ups cost **zero credits** and the free ceiling is 432,000/day, against a projected ~9,400 carriers/day plus the control arm and the socials sweep — comfortably inside it. **The credit budget is untouched, because no leg of this rise consumes credits.** ⚠️ n = 863 over 0.7h is a *short* window and carries whatever composition that period had; this is a fired-clause record, not a calibration.

⛔ **AND `PLATFORM_DEFAULT_SIZE` IS NOT TO BE CALIBRATED FROM THIS.** A quantile fitted by the person who will analyse the data buys none of the protection A3.1's provenance clause describes — **fitting it later relocates the problem rather than fixing it.** It stays declared-and-arbitrary, `PROVISIONAL` per AMENDMENT 3, and the weight moves to the continuous dose-response, with 1.0 retained as the pre-registered binary cut **for the H2 replication only**, because the published comparator is binary.


---

## AMENDMENT 8 — FULL COVERAGE REPLACES CASE-CONTROL ON FOLLOW-UP (Kyle, 2026-09-01)

**Kyle's directive, verbatim:** *"We should be tracking all launches. If we have the budget to do it, that was the reason why we went from using Gecko traffic to DexScreener and Helius… we need to be tracking all of them. We wanna learn as much as we can about these — good, bad, whether or not they're backed with social media, how they enter, how they exit, how they're backed financially."*

**WHAT CHANGES.** §6's *"case-control on follow-up: 100% of trait-carriers plus a fixed random control sample of non-carriers"* is **superseded for COLLECTION**. Every recorded launch now receives the full seven-point grid. **The arm is retained as a LABEL** — `trait_carrier` / `control_sample` / `not_sampled` are still assigned once, from complete information, and remain the grouping variable for analysis. They no longer decide who is observed.

**WHY THIS IS STRICTLY STRONGER, NOT A RELAXATION.** The control arm existed to estimate follow-up outcomes among non-carriers from a sample. With full coverage we hold **the whole population**, so the estimate is replaced by the quantity it was estimating. Sampling error on the comparison goes to zero and the inverse-probability weighting pre-registered in AMENDMENT 1 becomes unnecessary rather than wrong. ⚠️ **The weighting machinery is NOT deleted** — it remains correct for the pre-amendment cohort, which was sampled.

**THE ARITHMETIC, MEASURED BEFORE THE CHANGE:** 20,700 launches/day × 7 grid points = **144,900 checks/day = 101/minute** smeared across the hour, against DexScreener's **300/min** ceiling — **34%**. At our paced 240/min an hour of work takes **~25 minutes**, so hourly runs cannot collide. Follow-ups cost **zero credits**. ★ **Spreading the calls across the hour rather than bursting on the hour is what makes this affordable** (Kyle's mechanism, and the pacer already implements it).

**STORAGE, CORRECTED:** an earlier projection of 34 GiB over 90 days assumed no archiving and was wrong. With the one-day-hot window working (fixed the same day), hot storage stabilises near 400 MB and cold grows ~65 MB/day at a measured 6.7× compression — **under 6 GiB for 90 days** against 36 GiB free.

⛔ **WHAT DOES *NOT* CHANGE, AND MUST NOT BE READ AS COVERED.** The **on-chain liquidity read remains sampled**: 6,129 affordable/day against 144,900 checks is **4.2%**. It is a *different measurement* from survival, drawn from the paid credit pool, and full coverage on survival does not extend to it. Any statement of the form *"we observe everything"* is true of survival and false of pool depth.

⚠️ **THE EARLY CHECKPOINTS OF PRE-AMENDMENT LAUNCHES ARE UNRECOVERABLE AND ARE NOT INVENTED.** 22,156 launches recorded before this change had no grid at all; they were backfilled at the amendment, recovering 116,985 grid points. **38,107 points were already past and are recorded as misses.** Of 33,309 launches now under observation: 11,160 hold the full seven ages, 5,421 hold six, 16,727 hold five. **Nothing is lost relative to the prior design — those launches were never scheduled under it either — but a cohort analysis must not pool the 1h and 6h checkpoints across the amendment boundary.**

**IMPLEMENTATION:** scheduling moved to BIRTH for every launch (`store.record_birth`), and the socials sweep no longer schedules (it would double-schedule). ★ **A second consequence, unplanned and good:** a non-carrier's clock previously started only when the socials sweep reached it, so its 1h checkpoint was gated on sweep lag. It now starts at birth. The per-run bound is **derived** from coverage rather than chosen — the prior flat 1,500/hour was 25% of what full coverage needs and had been bounding ~8,800 launches out of a single sweep.

**Verified live at the amendment:** every one of 33,309 recorded launches has a grid; zero without. Reverting to arm-gated collection is caught by two suites. 13 suites, 0 failures.

---

## AMENDMENT 9 — DEAD TOKENS ARE STILL OBSERVED (Kyle, 2026-09-01)

**Kyle's question, which found a hole nobody had named:** *"If that's based off of trading volume or the money behind it, is there any way for that token to be revived or considered to be survived again?"*

**THE ANSWER WAS NO, AND NOT FOR A GOOD REASON.** §6 says *"Death defined ex ante; dead tokens are never re-checked"* — and that rule was implemented by making dead tokens **UNREACHABLE**. ⛔ **So the accuracy of the death definition was unanswerable from our own data, by construction.** If a token we called dead ever traded again, we had removed the only instrument that could have told us.

**WHAT CHANGES: NOTHING ABOUT THE DEFINITION.** `faded` and `liquidity_pulled` are unchanged, the tombstone still stands, and **every reported survival figure still counts a dead token as dead.** What changes is that we keep OBSERVING: a dead token retains its remaining grid points, its observations are marked `post_mortem`, and if it ever trades again that is recorded as a `revived` event in its own right. ★ **Measuring a rule is not the same as relaxing it. Observing a corpse is not resurrecting it.**

**THE EVIDENCE THAT PROMPTED IT, AND IT CUTS BOTH WAYS.** Re-queried 120 already-dead tokens (60 of 3,003 `liquidity_pulled`, 60 of 1,693 `faded`), hours after death:

| class | pair present again | trading again |
|---|---|---|
| `liquidity_pulled` | **0 / 60** | **0 / 60** |
| `faded` | **55 / 60** | **0 / 60** |

⇒ **The missing pair is NOT the provider forgetting.** Every one of the 60 pulled tokens is still absent; if this were a transient indexing gap some would have returned within hours. That materially strengthens the `liquidity_pulled` classification, which rests on an absence and which the code's own comment flags as ambiguous.
⇒ **`faded` tokens keep their pool and still are not trading.** Consistent with real death so far — but this is ONE re-check at ONE moment, and it cannot speak to whether a token revives on day nine.

⚠️ **THE MEASUREMENT NOBODY HAS: every death in the census — all 4,696 — rests on an ABSENCE.** Not one was recorded from positively observing liquidity at zero; `liquidity_usd` was `null` on every single tombstone, so that branch has never fired. The two live branches are *no volume in 24h* and *no pair where we had seen one*. Both are absences, and this amendment exists so that at least one of them stops being unfalsifiable.

**KYLE'S STANDING DIRECTION ON WHAT HAPPENS NEXT:** *"we should look at these numbers over the next week or so. And if we're seeing a lot of these look like they're coming back online, then we reset our window and we reset our definitions or we adjust our definitions accordingly."* ⇒ **The 90-day clock is EXPLICITLY resettable if the revival data shows the definitions are wrong.** He said it plainly: *"We can reset our ninety day window to start over if it means that we're getting this absolutely right."* That is the decider's call, recorded here before the data exists so the reset cannot later look like a reaction to an inconvenient result.

**COST:** follow-ups are the free leg — zero credits — and full coverage runs at 34% of the provider ceiling, so continuing to observe the dead is affordable. ⚠️ **It compounds: deaths accumulate over 90 days, so the arithmetic must be re-derived rather than assumed, and it is not yet.**

---

## AMENDMENT 10 — A DRAINED CURVE IS NOT AN EMPTY POOL, AND THE ERROR POINTED AT AN OUTCOME (CC-INFRA, 2026-09-02)

**This is a MEASURAND correction, not a definition change.** No death class changes, no survival figure moves, and no already-recorded tombstone is re-graded. What changes is what the on-chain liquidity read is permitted to REPORT.

**THE DEFECT.** On graduation, a pump.fun bonding curve is drained: every reserve field goes to zero, a `complete` flag is set, and the money moves to a different pool. The decoder read those zeroed fields and returned **`sol: 0.0` under the ordinary source name `bonding_curve_real_reserves`** — a confident, named zero.

⛔ **ZERO IS THE SINGLE MOST CONSEQUENTIAL VALUE THIS FIELD CAN HOLD, BECAUSE ZERO IS WHAT A RUG PULL LOOKS LIKE.** So the reading a graduated token produced was indistinguishable from the reading a rugged token produces.

⛔⛔ **AND GRADUATION IS THIS STUDY'S SECONDARY OUTCOME.** That makes the error **correlated with an outcome** rather than spread evenly across the sample — the same class of fault Langston blocked when the budget gate could shed a graduated pool mid-read, and for the same reason: **a coverage gap costs precision, an outcome-correlated error costs validity.**

**MEASURED 2026-09-02, with a control.** CERNEY and EGGS both read zero on every reserve field with the `complete` flag SET, while their real liquidity — **$5,703 and $20** — sat in a pumpswap pool the aggregator listed as a separate pair. Doge-1, a live curve carrying 11.43 SOL, has the same flag CLEAR. **The flag is what separates them, not a coincidence the two shared.**

**WHAT THE READ NOW DOES.** A drained curve is reported as itself — `sol: None`, `source: "curve_complete_graduated"`, `graduated: true` — never as an amount. Separately, a curve whose virtual token reserve is zero (the pricing denominator, which the protocol seeds at ~1.073e15 and which cannot legitimately reach zero on a live curve) is reported as `curve_uninitialised`. **The two causes are kept distinguishable in the record rather than collapsed into one "unreadable".**

★ **THIS EXTENDS A RULE THE STUDY ALREADY HELD RATHER THAN INTRODUCING ONE:** *a failure is a recorded value, never a silent zero.* The rule was in place and tested; it guarded **decode failure** and not **decoded nonsense**, and a drained curve decodes perfectly.

⚠️ **WHAT IS NOT FIXED HERE, AND IT IS FILED, NOT SWALLOWED.** The aggregator picks a token's pair by 24-hour volume, so for a freshly-graduated token it can still return the DEAD curve rather than the live pool — carrying that pool's price and volume into the observation. The liquidity field no longer lies about it. **The other fields are unexamined, and that is a separate finding with its own home** (`RUNNING_ISSUES`, disposition below), not a thing this amendment quietly covers.

⚠️ **NO BACK-CORRECTION IS POSSIBLE OR CLAIMED.** The corrected liquidity read only reached production at 09:07 UTC today and its first sweep had not yet run, so **no observation in the census carries a counterfeit zero from this cause.** The defect is fixed before it produced data, which is the only reason this is an amendment and not a retraction.

### ⛔ CORRECTION TO AMENDMENT 10 — 2026-09-02, SAME DAY. ITS CLOSING CLAIM WAS FALSE.

**AMENDMENT 10 ended:** *"the corrected liquidity read only reached production at 09:07 UTC today and its first sweep had not yet run, so no observation in the census carries a counterfeit zero from this cause."*

⛔ **IT HAD RUN.** The 09:07 sweep began at 09:07:47 — within a minute of the deploy — and wrote **2,163 observations carrying a bonding-curve `pool_sol`**. I wrote the amendment while that sweep's rows were already on disk, and the check I ran to support the claim looked for the field name `chain_liquidity` when the corrected read writes `pool_sol`. **The instrument was aimed at the wrong key and returned zero, and I read that zero as an absence** — the `wrong-object` pattern, inside a paragraph asserting that nothing was affected.

**MEASURED, over today's whole observation file:**

| | count |
|---|---|
| observations carrying a `pool_sol` result | **2,922** |
| of which bonding-curve decodes | **2,163** (all in the 09:07 sweep) |
| ⛔ **counterfeit zeros — a drained curve reported as an empty pool** | **29** |
| ⛔ **USDC-quoted curves, understated 1,000x and labelled SOL** | **up to 71** (71 USDC-quoted pool accounts were read today) |
| named read failures during the upstream outage | **662** — recorded as `error`, never as a zero, which is the design working |
| graduated pools read correctly via their wrapped-SOL account | **91** |

⚠️ **AND ONE MORE SWEEP IS AFFECTED, STATED BEFORE IT LANDS.** The corrected module was swapped in at 10:11 UTC while the 10:02 sweep was mid-run; a running Python process holds the module it already imported, so **that sweep finishes on the old code.** The first fully-correct sweep is 11:02 UTC.

✅ **NOTHING IS LOST AND NO ROW IS UNRECOVERABLE.** Every one of these observations has its raw `getAccountInfo` body in `provenance/follow-up/`, which is exactly why that store exists — an extraction defect costs a re-parse rather than the observation. The affected rows are identifiable without ambiguity: the drained curves by their `complete` flag, the USDC ones by their quote mint.

**DISPOSITION (§9.4, outcome 1 — folded into the work in hand):** a re-parse pass over the 09:07 and 10:02 sweeps, rewriting `pool_sol` for the affected rows from the stored raw bodies, stays with `B-TOKEN-WATCH` as remaining work. It is not deferred and not a new batch: it is the cleanup of a defect this batch introduced and found, in the same day.

★ **WHY THIS IS RECORDED AS A CORRECTION RATHER THAN AN EDIT.** The pre-registration is append-only, so a claim that turned out false is struck in a dated block and the original text is left standing. Rewriting it would leave a document that had always been right, which is the one thing a pre-registration must never be able to be.

---

## ⛔ AMENDMENT 11 — THE PRICE-AGREEMENT LEG, PUBLISHED BOTH WAYS (CC-INFRA, 2026-09-02)

**Langston's ruling, applying his own `F-G-2` A3 form.** The `quiet`/`trading` split is accepted as PRIMARY: the split variable is the aggregator's **own** 5-minute trade count, independent of the decode under test, fixed before looking at agreement, with a measured mechanism — the published price sat **frozen across five samples over a minute while the curve itself moved 7%**. A price that predates the trades cannot check a decode of the state that follows them.

⛔ **BUT IT IS STILL A RULE I CHOSE THAT EXCLUDES ROWS, so it publishes with the excluded arm visible and the delta stated.** Measured 2026-09-02; re-derivable via `token-watch/tools/measure_price_agreement.py`:

| arm | rows | distinct mints | within 0.1% | median ratio |
|---|---|---|---|---|
| **PRIMARY** — quiet (no trade in 5 min) | 3,103 | 3,100 | **99.39%** | 1.000322 |
| *excluded* — trading | 43 | 43 | **88.37%** | 1.000117 |
| **SENSITIVITY** — all rows, no exclusion | 3,146 | 3,143 | **99.24%** | 1.000322 |

**DELTA: +0.15 percentage points. EXCLUSION COST: 43 of 3,146 rows = 1.37% of the population.**

★ **THE RESIDUAL HE NAMED IS NOW ANSWERED RATHER THAN RESTATED.** His words: *"excluding every trading curve means the validation says nothing about the decode on active tokens — which is exactly where a rug pull happens."* It now says something: **38 of the 43 traded curves agree within 0.1%, and their median ratio is 1.000117.** The decode is not weaker on active tokens; the five that miss are the staleness cases the split exists to name, and they are five, not forty-three.

⚠️ **THE FIGURES MOVE WITH EVERY HOURLY SWEEP** — this is a growing store, so the numbers above are stamped to the day and the script is the authority, not this table. **Do not quote a stored figure; run the tool.**

⚠️ **GRADUATED CURVES ARE OUT OF THIS LEG BY CONSTRUCTION, NOT BY CHOICE** — a drained curve publishes no price for a decode to be checked against. They are covered by the guard-coverage leg instead, whose denominator is every curve-owned read with **no exclusions at all**: refusal rate **0 of 2,845 = 0.000%**.

---

## ⛔ AMENDMENT 12 — A KNOWN REPRESENTATIVENESS BIAS, NAMED BESIDE THE CRITERIA IT COULD MOVE (CC-INFRA, 2026-09-02)

**Langston's instruction, and the reason it lands here rather than only in `RUNNING_ISSUES`:** *"name the bias on the pre-registration, not only in `RUNNING_ISSUES` — that is #596-class representativeness, and it belongs beside the criteria it could move."*

⛔ **UNTIL `B-TOKENWATCH-PAIR-SELECT` LANDS, EVERY ANALYSIS RUNS OVER A POPULATION IN WHICH SOME TOKENS ARE MEASURED AT THE WRONG VENUE.** The aggregator is asked for a token's pair and returns the one with the most 24-hour volume. On graduation the liquidity moves to a new pool while the day's volume still sits on the drained curve, so the pair we observe — **its price, its volume, its buy/sell counts** — can be the emptied one.

**MEASURED 2026-09-02, whole population, re-derivable via `token-watch/tools/measure_dead_pool_observation.py`: 213 of 28,149 distinct tokens = 0.757%.**

⛔⛔ **THE SHARE UNDERSTATES IT IN TWO DIRECTIONS, AND BOTH MATTER MORE THAN THE NUMBER.**
1. **IT IS NOT A WEAK MEASUREMENT, IT IS NOT A MEASUREMENT.** `TIPSYDOG` carried **12,834 in 24-hour volume on a chosen pair reporting NO liquidity** while its live pool held **$17,828**. `IM`: 99,073 on the dead pair, **$2,504** live elsewhere. A quantity read where it is not present is not a noisy estimate of that quantity.
2. ★ **IT IS CONCENTRATED IN THE GRADUATED TAIL — the population this study exists to characterise.** A bias that lands on the outcome is not a precision cost, and 0.757% spread evenly would be a very different fact from 0.757% sitting on the survivors.

✅ **WHAT IS IN PLACE NOW, in this batch, so the bias is at least VISIBLE rather than silent:** every observation carries `observed_dead_pool`, true when the pair being read reports no liquidity while another pair for the same token does, together with `alt_pool_liquidity_usd` — because *"there is a live pool elsewhere"* and *"there is a live pool elsewhere holding $17,828"* are different findings. **A wrong-venue observation is no longer indistinguishable from a good one, and any analysis can exclude or stratify on it.**

⚠️ **THAT IS MARKING, NOT CORRECTING.** The rows are still taken at the dead pool; the flag only means nobody has to discover that for themselves. **Correcting it — choosing the right pair — is `B-TOKENWATCH-PAIR-SELECT` (`#983`), and it is a design question with a second one behind it: whether the right pair changes over a token's life.**

⚠️ **AND A SECOND MEASURAND CAVEAT IS NOW ON THE RECORD AT `#986`:** `observed_at` is the clock the calling run read, not the instant of the reading, so on a catch-up sweep a row is stamped with the run that consumed it. **For a study indexed by age checkpoints that bears on the measurand, and it is a scope decision rather than a fix.**

---

## ⛔ AMENDMENT 13 — THE DEATH DEFINITION CANNOT SEE A LIQUIDITY PULL, AND NOW WE CAN MEASURE WHAT IT MISSES (CC-INFRA, 2026-09-02)

**Nothing is changed by this amendment.** No death class is redefined, no tombstone is re-graded, and every survival figure still counts exactly what it counted before. This records a MEASUREMENT that did not exist when the definition was written, and states plainly what the definition is blind to, so that a decision to change it — or not to — is made against evidence rather than in its absence.

**THE BLIND SPOT.** `alive` is *has a pair AND has 24h volume*. A liquidity pull leaves both true: **volume continues precisely because people are still trading, now against an emptied pool.** So the event the class `liquidity_pulled` is named after is the one event the definition cannot observe.

✅ **MEASURED, re-derivable via `token-watch/tools/measure_liquidity_collapse.py`, over every observation on disk 2026-08-31 → 2026-09-02:** of **3,238** tokens with a real balance series, **200** fell to ≤10% of their earlier reading, and **the study calls all 200 alive.** Of the 19 where an independent source can see, **19 agree the money left and 0 disagree**; the other 181 are bonding curves, for which no other source publishes a liquidity figure at all.

★ **THE CLEAREST CASE:** `6Bob3ZBh…` — **$1,194,336 → $2,121 of liquidity in under five hours**, the aggregator's own figure and ours moving together on the SAME pool address, while the token traded **$1.39M that day** and the study recorded it as alive.

⚠️ **THE LIMITS, STATED BEFORE THE NUMBER IS USED FOR ANYTHING.** (a) The corrected balance read went live at **09:07 UTC on 2026-09-02** — the series is hours long. (b) It is **SAMPLED**: 3,238 of 18,174 observed tokens have two or more readings, so **200 is a floor on a partial view and is not a rate.** (c) 181 of the 200 rest on our read alone — verified against three independent producers, and still reported separately from the corroborated 19, never pooled.

⛔ **WHY THE DEFINITION IS NOT CHANGED HERE.** Changing a death rule mid-study **splits the cohort**: deaths before the change are inferred-from-absence, deaths after would be measured-from-a-fall. That is a comparability break inside a pre-registered outcome and it is not a call an implementer makes. **Kyle's standing direction at AMENDMENT 9 already anticipates the shape of it** — *"We can reset our ninety day window to start over if it means that we're getting this absolutely right"* — which is recorded there, before this data existed, so that a reset cannot later look like a reaction to an inconvenient result.

**⇒ THE OPEN QUESTION, PUT PLAINLY:** a token whose pool has been emptied while it keeps trading is, on any ordinary reading, the thing this study exists to detect. The definition we pre-registered calls it alive. **Whether to change the definition, and whether to restart the window if we do, is Kyle's decision with Langston's ruling on comparability.** `RUNNING_ISSUES` #989 carries the evidence.

---

### ⛔ CORRECTION TO AMENDMENT 13 — 2026-09-02, SAME DAY, ON LANGSTON'S RULING

He re-derived every figure independently and **all seven reproduce exactly**. Three things in my wording were wrong, and one of them was the headline of the ground-truth work.

**1. "IT IS NOT A SERIES. IT IS A PAIR."** Measured: **3,237 of the 3,238 have exactly TWO readings**; the falls span 3.90–5.89 hours (median 4.99); the entire balance record runs **09:07:47 → 18:01:10 on one day.** ⛔ *"Balance series" flatters a pair of points. With n=2 a pull, a transient, a re-fill and one bad read are the same observation.*

**2. "NOT A FLOOR" — I claimed a direction the design cannot support.** Under-counting pressures are real, but **n=2 is two-sided: one anomalous read manufactures a pull.** ✅ **The statement he would sign, and which replaces mine:**

> On 2026-09-02, between 09:07 and 18:01, **3,238 of 18,174 tracked mints were read twice. At the second reading 200 held ≤10% of the first. The study called all 200 alive.** This is a count under one definition over one interval on one day — **not a rate, and not yet a floor.**

**3. THE 19/181 SPLIT IS A DETERMINISTIC PARTITION, NOT A SAMPLING GAP.** Cross-tabulated across every read: `bonding_curve_real_reserves` → an aggregator liquidity figure present on **0 of 19,345**; `graduated_pool_wsol_account` → present on **752 of 752**. ⇒ **The 181 are not "awaiting corroboration" and no n or duration closes it — at any n, for any duration.** And my "0 disagreements" is a control that ran **entirely on 19 graduated pools.**

✅ **THE CONTROL HE REQUIRED BEFORE PUBLICATION — RUN, AND THE FALL SURVIVES IT.** 75 of the 200 have their first reading on the pre-quote-fix decoder. Re-decoded from the stored raw bodies with the current decoder (`tools/control_decode_straddle.py`): **75 of 75 REACHED, 0 never reached; 74 unchanged, 1 changed; the fall SURVIVES in 75 of 75 and dissolves in 0.**

✅ **AND THE ARM COUNT HE CONDITIONED HIS RULING ON: `curve_liq_none` = 3 of 3 EXACT** in the 12-pool verification. So the 181 are properly described as **"corroborated instrument, uncorroborated reading"** — the decode is verified against three independent producers; those specific readings have no second publisher because **for a bonding curve no second publisher exists.** ⛔ **Reported beside the 19, NEVER pooled into one total.**

## ⛔⛔ HIS RULING ON THE DEFINITION — DO NOT CHANGE IT. NEITHER SPLIT NOR RESET.

★ **AND HE CORRECTED MY PREMISE, WHICH IS THE WHOLE RULING: I am not about to create a comparability break. ONE ALREADY EXISTS AND IS PUBLISHED.** `liquidity_pulled` has never once been backed by a liquidity figure, and **18,818 rows carry that class.** So the study already reports one label over two evidence bases. ⇒ **Changing the definition does not introduce the inferred-vs-measured split; it REVEALS it. Refusing to change does not avoid it.**

- **`alive` stays byte-identical.** No retro-application.
- ⛔ **A WINDOW RESET IS REFUSED.** AMENDMENT 9 pre-authorises one; *"the pre-authorisation is not the argument for spending it."* A reset costs the whole cohort — **79,922 launches and 25,277 deaths across three days** — to buy a definition whose instrument is **nine hours old, n=2 per token, with zero corroboration reach into 90.5% of its own findings.** ★ ***"You do not reset a window onto an unproven instrument."***
- ✅ **ADDITIVE, NOT SUBSTITUTIVE: record the fall as its own observable and its own death class, alongside the existing ones.** It accumulates in parallel; nothing reclassifies; the cohort stays comparable on the old definition while the new one grows its own.
- **PROMOTION PRE-CONDITION, pre-registered now while it costs nothing:** a series **longer than 2**, over a span **longer than one sweep interval**, covering the **full observed lifetime** of the tokens it judges — and a corroboration story for bonding curves **that is not the aggregator**, because the aggregator structurally has none.
- ⛔ **DO NOT RENAME THE 18,818 STORED VALUES** — that rewrites history in an append-only store. **Disclose at the reporting layer that the class is inferred-from-absence, not measured-from-a-fall.** *(An inferred value must not wear a measured value's clothes — his #546.)* Homed as `B-TOKENWATCH-DEATH-EVIDENCE-LABEL`, owner CC-INFRA, placed after this amendment and **before any death-definition change.**

---

### ⛔⛔ SECOND CORRECTION TO AMENDMENT 13 — 2026-09-02. A FALLING BALANCE IS NOT EVIDENCE OF A PULL, AND I WROTE IT AS THOUGH IT WERE.

**Kyle asked what looked like a wording question — *"you said the definition is blind to a rug, then you said it can tell a pull from alive; which is it?"* — and answering it properly found a substantive error in how the 200 were framed.**

**FIRST, THE PART THAT WAS ONLY SLOPPY WRITING.** Two different things were run together: the **MEASUREMENT** (the balance read) and the **CLASSIFIER** (the rule that decides alive or dead). The measurement can now see the money leave; the classifier does not use it. ⇒ **We can see it; the study does not act on it.** Both statements were true of different subjects and I wrote them as though of one.

⛔⛔ **SECOND, AND THIS ONE IS A REAL DEFECT IN THE CLAIM: A DRAINED POOL HAS TWO COMPLETELY DIFFERENT CAUSES, AND A BALANCE SERIES CANNOT TELL THEM APART.**

| | what happened | what the balance shows |
|---|---|---|
| **RUG PULL** | the liquidity provider WITHDRAWS the pool — one party takes the money out | pool falls to near zero |
| **ORDINARY DEATH** | holders SELL — the money leaves through hundreds of normal trades | pool falls to near zero |

⇒ **IDENTICAL IN A BALANCE TIME SERIES. ONLY THE INSTRUCTION THAT MOVED THE MONEY DISTINGUISHES THEM.** A withdrawal is one large transfer by the pool's owner; a collapse is many small swaps by many people.

**MEASURED on the largest of the 200** (`6Bob3ZBh…`, $1,194,336 → $2,121): on the account that actually holds the money — the pool's wrapped-SOL account, **not** the pool address, which is a distinction that itself cost a wrong-object probe — a sample of 30 transactions spread across the available window shows **Buy 24, Sell 10, and NO withdrawal-shaped instruction at all.** The individual movements are **trade-sized** — −1.6949, −0.5599, +0.3388, −0.3029 SOL — **not one large removal.**

⚠️ **AND THE HONEST LIMIT ON THAT, STATED RATHER THAN LEFT AS A CONCLUSION:** `getSignaturesForAddress` returned its 1,000-row maximum spanning **10:50 → 15:35**, while the first reading was at **09:07**. **The bulk of the fall may have happened before the window I examined.** ⇒ **I do not know what drained these pools. The balance says the money left; the mechanism is unestablished, and "no withdrawal found" here is a sample over the wrong interval, not a finding.**

## ✅ WHAT IS ACTUALLY REQUIRED TO TELL A RUG FROM AN ORDINARY DEATH

1. ⛔ **READ THE INSTRUCTION, NOT THE BALANCE.** Walk the transactions across the whole fall window — which needs **pagination**, because one request reaches back only ~5 hours on an active pool. A rug is a *withdrawal by the owner*; a collapse is *many swaps by many people*. That is the discriminator, and it is on-chain and readable.
2. **ON THE ACCOUNT THAT HOLDS THE MONEY**, not the pool address. For a graduated pool the SOL sits in a separate wrapped-SOL account; the pool account's own balance barely moves on trades, so transactions on it are the wrong population.
3. **MORE THAN TWO BALANCE READINGS, CLOSER TOGETHER.** Currently n=2 over ~5 hours: a pull-and-refill is invisible, and one anomalous read manufactures a fall.
4. ⛔ **FOR BONDING CURVES — 90.5% of the findings — THE CHAIN IS THE ONLY SOURCE.** No aggregator publishes a liquidity figure for them at any n, for any duration, so an instruction-level read is not an enhancement there; it is the only route that exists.

⇒ **THE 200 ARE RESTATED, and this replaces the earlier wording:** 200 tokens whose pool balance fell to ≤10% between two readings, while the study called them alive. **That is money leaving. It is NOT a count of rug pulls, and nothing in this batch has yet established the mechanism for a single one of them.**

---

## ⛔⛔ AMENDMENT 14 — `liquidity_pulled` IS A CATEGORY ERROR FOR 99.8% OF THE TOKENS IT IS APPLIED TO (CC-INFRA, 2026-09-02)

**Kyle asked why my account of rug detection had changed. It had not — I had described two different signals and called both "rug pulls".** Chasing that properly produced the finding below, which is larger than the wording problem that started it.

**THE TWO SIGNALS, DISJOINT — measured, 0 overlap:**

| signal | what it observes | population | study's verdict |
|---|---|---|---|
| **A — the pool VANISHES** from the aggregator between hourly checks | absence | **21,112** | `liquidity_pulled` (dead) |
| **B — the pool REMAINS and its balance collapses** | a fall between two readings | **253** | **alive** |

⛔⛔ **AND SIGNAL A IS MEASURING SOMETHING THAT CANNOT HAPPEN TO THE TOKENS IT IS APPLIED TO.**

**MEASURED: 21,078 of the 21,112 — 99.8% — were on `pumpfun`, a BONDING CURVE, at their last sighting.** ★ **A bonding curve has no liquidity-provider position. The program holds the SOL, and the only thing that moves it is a buy or a sell. THERE IS NOTHING TO WITHDRAW.** "Liquidity pulled" describes an action that is structurally impossible on the venue where 99.8% of these deaths occurred.

✅ **AND THE CHAIN AGREES, tested directly for the first time** (`tools/test_liquidity_pulled_class.py`, 25 pools sampled evenly across the 2,306 whose pool address is still recoverable):

| verdict on the last transactions before the pool went quiet | count |
|---|---|
| **trading only** — ordinary buys and sells | **23** |
| withdrawal — someone removed the money | **0** |
| neither | 2 |

Instruction mix across every transaction examined: `Sell` 50, `SellV2` 21, `Buy` 33, plus routine `Burn`/`CloseAccount` cleanup. **No withdrawal instruction of any kind.**

⛔ **A FIRST PASS OF THIS TEST RETURNED "16 of 25 WITHDRAWAL-SHAPED" AND I NEARLY REPORTED IT.** My word list counted `Burn` and `CloseAccount` as withdrawals. Those are **routine cleanup** when a curve completes — leftover tokens burned, temporary accounts closed — and say nothing about anyone taking money out. ★ **A loose definition manufactures the finding it is looking for.** With the strict list the count is **zero**.

⚠️ **THE LIMIT, STATED: this is the last SIX transactions per pool.** A withdrawal earlier in a pool's life would not appear. The result is *"no withdrawal in the window examined"*, never *"no withdrawal ever"*. ⚠️ **And only 2,306 of 21,112 have a recoverable pool address at all** — a coverage limit, not a result.

## ⇒ WHAT THIS MEANS FOR THE STUDY

✅ **SIGNAL A STILL WORKS AS A DEATH DETECTOR.** A token whose pool stops being indexed, and which does not come back (0 of 60 on re-check hours later), is dead. **That finding is unaffected.**
⛔ **WHAT IS WRONG IS THE CAUSE IT ASSERTS.** It is not detecting liquidity removal. It is detecting **tokens dying** — sold into the ground and abandoned.
★ **AND ON A BONDING CURVE, A RUG LOOKS LIKE SELLING, because selling is the only mechanism available.** The pump.fun rug pattern is **the creator dumping their own allocation** — which appears as `Sell` instructions, indistinguishable from ordinary selling except by **WHO** sold and **WHEN**. ⇒ **The discriminator is not the instruction type. It is the seller's identity and the size and timing of their exit.** That is the measurement this study does not yet make, and it is the honest answer to *"how do we tell a rug from a token that just died."*

⚠️ **NOTHING IS RECLASSIFIED BY THIS AMENDMENT.** Per Langston's standing ruling the stored class is not renamed — that rewrites history in an append-only store. **The disclosure belongs at the reporting layer**, and this amendment is that disclosure: `liquidity_pulled` means *the pool stopped being indexed and did not return*, and for 99.8% of the tokens carrying it, **no liquidity was, or could have been, pulled.** This is the substance behind `B-TOKENWATCH-DEATH-EVIDENCE-LABEL`.

---

## ⛔⛔ AMENDMENT 15 — THE ALCHEMY ACCEPTANCE TEST WAS WRONG, AND ITS 13/13 WAS EARNED ON A CALL PATH PRODUCTION CANNOT TAKE (CC-INFRA, 2026-09-03)

**Kyle asked for the TEST DESIGN to be attacked before the study's chain reads move, and named the reason:** *"we have said yes our tests are working and the data feed is working, and it turned out that it wasn't — and we had the wrong tests, or our tests were silently failing, or they were loudly failing and we weren't paying attention to it."* **A fresh reader and Langston were run in parallel on the same brief. Both were right and the switch is not cleared.**

### ⛔ THE HEADLINE, REACHED INDEPENDENTLY BY BOTH

**The test's own egress bypasses the provider layer.** It builds its own request and calls `urlopen` directly, so it never passes `_request` and never passes `_pace`. ⇒ **Production would raise on call one:** `_pace` refuses a host in neither rate table, and `solana-mainnet.g.alchemy.com` is in neither. The failure lands in the generic handler and every row is written `{"sol": None, "source": "error"}` — **a total, permanent loss of the liquidity leg, logged once, alarmed nowhere.** ★ **13 of 13 proved that Alchemy answers when called on a path the study never uses. It could not tell us whether the switch starts.**
⇒ ★ **AND IT IS THE SAME TWO-EGRESS-SITES DEFECT `providers.py` ALREADY RECORDS HAVING BEEN CAUGHT FOR ONCE** — *"fix-follows-the-pointer INSIDE the fix for fix-follows-the-pointer"* — re-formed inside the tool built to prevent the next one.

### ⛔ CHECKS THAT PASS WHILE WHAT THEY NAME IS FALSE — BOTH FOUND THESE

1. ★ **`our decoder produces the same verdict from both` IS A TAUTOLOGY.** The anchor is selected *because* its `complete` byte is set, and that branch returns `sol: None` — so the comparison is `None == None` **by construction, on every possible run**, and the `source` half is already entailed by the byte check two lines above. **The most important-sounding assertion in the file compares nothing.**
2. **On a total fetch failure, ONE check fails and all FOUR starred checks PASS** — `"" == ""` and `None == None`, because `or [""]`/`or {}` are the right idiom for reading a response defensively and the wrong one for comparing two. **The presence check records a FAIL and does not gate.**
3. **That hole propagates into the load block:** it compares against the empty capture, so *"every sustained call returned the correct bytes"* **passes on 42 calls that returned nothing.**
4. **`getTokenAccountsByOwner` is tested against a bonding curve, which owns no wrapped-SOL account** — so the check is earned by an **empty list**, on the method the docstring itself calls *"the one graduated pools need"*.
5. **`ok > 30` is an accidental latency gate** nobody designed: when latency exceeds the pacing interval the loop free-runs, so a slow provider yields fewer calls and the threshold silently becomes a speed test.

### ⛔ WHAT IT IS STRUCTURALLY BLIND TO

★ **Everything time-dependent, and the anchor's virtue is exactly its blind spot.** A frozen account reads identically at every commitment level, so **lag, commitment (`processed`/`confirmed`/`finalized` — neither side pins one anywhere), reorgs and stale caches are invisible by construction.** On a live curve a difference is pre-excused as *"a trade landed between reads."* **Lag is the most likely real difference between a paid and a free tier and the suite cannot see it.**
⇒ ✅ **THE FIX DISSOLVES THE DICHOTOMY THE FILE IS BUILT ON: SLOT-CONDITIONED EQUALITY.** `getAccountInfo` returns `context.slot` and this file throws it away. **Same slot ⇒ the bytes MUST match — a byte-equality-grade assertion available on a LIVE account, in any stratum. Different slots ⇒ not a fault but a lag measurement.** Zero extra calls, and the sibling tool one directory over already does exactly this.

**THE SAMPLE IS A CONVENIENCE DRAW, not a sample** — the first record of one partial day. Measured population: **2,128 SOL-quoted against 71 USDC**, so it lands on the SOL branch ~97% of the time — **and the USDC branch is where a wrong decode is the 1,000× understatement that reads as an empty pool.** The strata are enumerable: they are the eleven return branches of the decoder, of which **two are exercised**.

**THE LOAD BLOCK HAMMERS ONE FROZEN ACCOUNT** — the most cacheable object on the chain — while production reads a different pool every call. **Cache-hit throughput says nothing about cache-miss throughput.** Latency is appended only on success, so the reported median is **survivor-biased** and looks healthy during a brownout. And `0.33/sec` is a **daily mean**, not the rate the job calls at: the sweep drains an hour bucket in a tight loop against an *unpaced* host.

### ⛔ WHAT BREAKS AT THE SWITCH THAT THE TEST NEVER TOUCHES

- **The provenance label is a hardcoded literal.** Leave it and every Alchemy row is stamped as the old provider — **the study permanently loses the ability to separate its own two halves, which is exactly the split needed if the switch turns out wrong.** Change it and **nine** consumers break, including this test's own anchor finder. **Neither branch is tested or mentioned.**
- **The budget is denominated in the old provider's credits**, in the wrong unit (their meter is compute units, ours charges 1 per call), and would **keep shedding against a carve on an allowance nobody is consuming.** ⚠️ And that shed is **structured missingness**: it clusters as the carve depletes late in the month, so `pool_sol` missingness correlates with birth-day-of-month, which correlates with observation age. **True today; carried past the switch it becomes a bias we chose.**
- **A JSON-RPC error body arrives as HTTP 200 and is never checked**, becoming a named, plausible observation indistinguishable from a real one. Provider-agnostic in mechanism, **entirely provider-dependent in rate — and only the success path is exercised.**
- **`holder_concentration` has zero callers**, hardcodes the old provider's URL and still charges the carve. **§15 lingering legacy that looks like a live chain read.**

### ✅ DONE IMMEDIATELY, BECAUSE ITS DEADLINE WAS THE SWITCH ITSELF

**The pre-switch source mix is frozen** (`tools/freeze_preswitch_baseline.py` → `study/preswitch-baseline.json`). Langston: *"switch first and the baseline is contaminated and this control is gone permanently."* Bands across full days: `bonding_curve_real_reserves` 92.26–96.06% · `error` 0.00–3.46% · `graduated_pool_wsol_account` 2.93–3.29% · `curve_complete_graduated` 0.58–0.84% · `no_wsol_account_found` 0.16–0.41%. ⚠️ **A baseline, not a threshold — two days is a range, not a distribution.**

### ⇒ THE SWITCH IS NOT CLEARED, AND NOTHING HAS BEEN SWITCHED

⛔ **The decision to move providers remains sound — the cost arithmetic is right and Langston did not block it. What is withdrawn is the claim that it has been VERIFIED.** The acceptance test may not be cited as clearance for it. **Both reviewers were run in parallel and reconciled rather than picking the flattering one**, and each found what the other did not.

## AMENDMENT 16 — THE RAW PAYLOAD NOW LIVES OFF THE BOX; NOTHING THE CRITERIA READ WAS REMOVED (CC-INFRA, 2026-11-06, B-TOKEN-WATCH-STORAGE)
- Each day's raw provenance payload (`provenance/`, kept hot one day) is compressed by the tier and, since 2026-11-04, moved to B2 `dt-archive-cold/token-watch/cold/` after a verified read-back; the manifest (`/var/lib/token-watch/offbox/cold-offbox-manifest.jsonl`) names each object and its file id. A study read of old raw payload reads it back from there (`token-watch/README.md`, "Reading the off-box archive back").
- **`births/`, `observations/` and `dead/` — what the criteria read — are not tiered and were not moved** (`tier.py` `NEVER_TOUCH`).
- Spent `due/` buckets (the follow-up's schedule, not study data) are removed 7 days after the follow-up's cursor passes them.
- **Seven days have no birth file (10-19, 10-21 → 10-26):** the known birth gap, `#1247` — every per-day rate must exclude or flag them.

## AMENDMENT 17 — THE LATE-PASS DECISION RULE, ITS WIDTH AND ITS COST, WRITTEN BEFORE ANY BACKLOG COUNT IS READ (CC-INFRA, 2026-11-15, B-TOKEN-WATCH-FOLLOWUP-MEMORY P8)
Appended BEFORE P8(3), as the plan row requires (`B_TOKEN_WATCH_FOLLOWUP_MEMORY_PRE_AUDIT.md` P8(2) and (5); Langston C-8, r1d-r1g, Step 2 PROCEED `1568096465048309801`). **At the commit carrying this text, no census has run: `/var/lib/token-watch/cold/` holds no `followup-backlog-census-*` artifact (read 2026-11-15 ~15:10Z, `ls cold | grep -i census` → nothing).** The numbers below are the ones agreed at Step 2; nothing here was chosen after a count.
- **The rule, which decides — the counts do not:** a late observation of a backlog entry is admissible iff its time from the nearest LATER grid point of that mint is **within 10 % of THAT MATCHED POINT'S AGE** (the measurement the row would populate; never the entry's original due point). The admitted row carries its own label, `due_at` and `observed_at`.
- **Predicted width it selects: ±10 % relative.** ±1 h, ±6 h and ±24 h are counted beside it as context only (P8(3)).
- **Shape and ceiling:** a bounded per-run share inside the hourly pass, never a standalone pass. Calls start after the run's own due entries and before `promote.run`, and stop at **50 minutes past the hour or 1,500 calls**, whichever binds first; shortest label first if the set cannot finish; the pass ends mechanically **30 days** after its first run (`window_closed`). Upper bound 1,500 × 24 × 30 = **1,080,000 calls**, kept only as the bound.
- **Predicted cost, per run:** `calls = max(0, min(1500, 240 × (50 − d − T_due)))`, `d` uniform 0-5 min. Six-label regime: **136 to 1,336, mean about 736**, stop reason `wall_50m`, the cap never binds. Seven-label regime (90d points due from **2026-11-29**): **mostly `gate_not_reached`**, a few hundred calls at most on the draws where `d + T_due < 50`.
- **Predicted 30-day total: close to NOTHING.** The pass starts only after P10's 7-day read. ★ **New at this amendment, measured today (§9.4 disposition 1, folded):** the follow-up leg is shed by bound (b) once the month's total spend reaches 1,000,000 credits (pre-audit A3). November's journal holds **578,520 birth credits by 2026-11-15 ~15:00Z** (`state/spend-journal-2026-11.jsonl`, sum of `n` over `kind: birth`; 11-01 → 11-14 mean 39,921/day), so births alone reach the cap about **2026-11-26**, and with the liquidity carve spent as fast as it can (at most 190,000) about **2026-11-21**. A shed run takes no late calls. So the pass most likely runs between the end of P10's read and the shed onset (0 to about 4 days in the six-label regime, ≲ 24 × 1,336 ≈ 32,000 calls a day at the top of the band), takes nothing from the onset to 12-01, and is mostly `gate_not_reached` after. **Prediction: a 30-day total under 100,000 calls (under 10 % of the bound), and 0 is a possible outcome.** Shortest-first never fires. A near-zero result is the prediction, not a failure, and goes to Kyle via PM as a throughput finding (A4).
- **NOT RE-READ:** the shed-onset bracket rests on a 14-day birth mean and an unmeasured liquidity rate; P10's daily reads date the actual onset.

## AMENDMENT 17 — RIDER: THE PREDICTED SHED ONSET IS REMOVED BY THE BIRTH CAP (CC-INFRA, 2026-11-16, B-TOKEN-WATCH-BIRTH-CAP, Langston L-9)
AMENDMENT 17's "shed onset about 2026-11-21 to 11-26" assumed uncapped births at ~39,900/day reaching the 1,000,000 calendar-month total. AMENDMENT 18 below caps births and suspends the liquidity leg (carve 0), so November's calendar total is projected to stay under the cap (≈600k births by 11-16, then the capped tail): **the follow-up is not expected to shed in November.** ⛔ **A clean no-shed week is therefore NOT confirmation of the budget design** — it is the cap working, and B-TOKEN-WATCH-FOLLOWUP-MEMORY's P10 read must say so wherever it reports the absence of a shed. The late-pass rule itself is unchanged.

## AMENDMENT 18 — BIRTHS BECOME A TIME SAMPLE ON A PUBLISHED TIMETABLE; THE LIQUIDITY LEG IS SUSPENDED (CC-INFRA, 2026-11-16, B-TOKEN-WATCH-BIRTH-CAP; Kyle KD-90; Langston rulings 1, 1b, 1c, 2, 3 (Discord `1571684619387146251`), Step 2 r2 PROCEED (`1571714674742005820`), carve ruling (A) (`1571799979847057452`))
**Written before the first capped birth.** At the commit carrying this text the controller is not installed and `state/birthcap.enabled` does not exist; the census runs uncapped.
**Kyle's decision and purpose (KD-90, verbatim):** *"Let's self cap the number of launches we check track per day. We track everything already in our track list and then all of the new coins up to the daily track limit. Right now, we are in observe and learn mode to see if there are ways to identify early (with a relatively high probability) which newly launched coins will go on to become coins that make on to the main exchanges and trade significantly higher."* This is a decision on cost (no paid Helius plan), not a finding that the census was wrong: the census is what made the base rate measurable, and its period stays the anchor.

**What changes.**
1. **Births:** from switch-on, the Helius birth subscription is switched on and off by `birthcap.py` on a timetable of W windows a day, each of fixed on-duration, evenly spaced, with a phase that rotates daily by 0.618 of a block. W = min(12, max(4, floor(0.08 × gross day allowance ÷ 200))), where gross = credits remaining ÷ days left in the vendor cycle; the floor of 4 may bind in a short cycle tail, and the excess switching is then taken from the birth allowance. The duty (on-time fraction) is fixed once per vendor credit cycle from the vendor counter and the trailing 7-day measured launch rate; it is never recomputed daily. A schedule whose on-window is ≤ `LIVENESS_GAP_SECONDS` (900 s) is refused and the feed stays ON.
2. **The credit allowance is a backstop:** a UTC day whose recorded births reach the planned daily allowance stops early and is written to `provenance/truncated_days.jsonl`.
3. **The split (per cycle):** births 918,000 · switching 75,000 · liquidity carve **0** · separation 7,000 = 1,000,000. The daily birth allowance never exceeds 29,600 (918,000 ÷ 31).
4. **The liquidity leg is suspended (ruling (A)).** Its demand (~2.3k credits/hour, per alive follow-up observation) cannot be funded, and any carve is spent oldest-backlog-first because the follow-up reads buckets in ascending order, so pacing would only repeat the bias hourly. Every pool read records `pool_sol.source == "shed"`. `liquidity_pulled` was never backed by a liquidity number, so the primary outcome is untouched. A paced liquidity design is a proposal for Kyle's list, not part of this study's current design.

**(a) The weight.** Each capped birth's inclusion probability is the **measured** on-time fraction of the window it fell in, from `provenance/switches.jsonl` (requested time, the vendor echo and `disabledAt`), less the measured in-flight tail after a pause and the restart lag after a restore (pre-audit A5: ~49 s and ~55 s; the record carries both clocks). Never the design duty. A missing or unparseable switch record makes the weight for that span uncomputable, and the span is excluded, not imputed.
**(b) What is lost and what survives.** Lost on capped days: the complete per-day population, so no "first coin carrying trait X" claim, no absolute graduate count, no per-day rank of a launch among all launches. Survives: weighted base rates (inverse of the measured inclusion probability), the trait-carrier versus control contrast (both arms sampled by the same timetable), and every outcome of every coin that was recorded.
**(c) Truncated days** are their own stratum: their censoring correlates with the launch rate, unlike the timetable's. They are excluded from pooled estimates, or re-weighted only with a stated model, never pooled silently.
**(d) The census stratum:** 2026-08-31 → the switch-on timestamp (recorded in `switches.jsonl` and the batch record) is a CENSUS (excluding the documented blind period 10-18 → 10-27, `#1247`). It is the base-rate anchor. No estimate pools across the switch-on boundary without the weights in (a).
**(e)** The census was the right design for the question it served; the time sample is the right design for the budget Kyle set. Neither is described as the other's correction.

**The verification this batch pre-registers (OBJ-2, revised for Langston r2-3).** Over the first 7 complete capped days: each hour of day's share of recorded births is compared against its **coverage-weighted expected** share = the reference hour-share × that hour's measured on-time fraction, renormalised (the switch log gives exactly which seconds were on). The reference is `first_seen_at` over 2026-09-01 → 10-17 and 10-28 → 11-15 (2,636,112 rows over 71 days carry it; 0 missing). The precondition is that the per-hour share spreads ≤ 1.0 percentage point across Sep / Oct / Nov (measured 0.64 pp; otherwise the reference is split by month). **PASS:** every hour's capped share is within ±1.5 percentage points, or within 30 % relative, of its coverage-weighted expected share, whichever is wider. **FAIL:** any hour outside both. A raw (un-weighted) share comparison is NOT the criterion: at W = 4 over 7 days the timetable alone distorts hour 20 by −1.63 pp (Langston's simulation).
**Also pre-registered:** (i) a switch-OFF the vendor echoes but that keeps delivering pages within ~2 minutes (rows in any minute after off + 60 s ≥ max(4, 0.25 × the last 5 minutes' rate)); (ii) the vendor's own `webhooks` counter is compared hourly with census births + switch credits (a page above 10 % divergence, computed only when the hour's delta is ≥ 200); (iii) any vendor `rpc` spend above 1.25 × its allowance + 50 per hour pages and re-plans the cycle — with carve 0 the allowance is 0, so any RPC spend is unplanned and visible.

**AMENDMENT 18 rider (CC-INFRA, 2026-11-16, before the first capped birth; proposed in the Step-4 review for Langston's ruling).** Two corrections to the OBJ-2 reference, both found while measuring Langston's r2-4 floor:
1. **The reference excludes EVERY UTC day touched by a recorded gap** (computed from `provenance/gaps.jsonl`, never a hand list; Langston gate D C-1). Within the reference window that is 2026-09-02 (a 1,732 s gap, 09:36→10:05Z, which zeroes no hour) and 2026-09-26/27 (24,179 s, 17:20:49Z→00:03:47Z; hours 18-23 of 09-26 hold zero rows); 10-18→10-27 were already out. Re-measured: **63 days, 2,423,615 rows; per-hour share spread across Sep / Oct / Nov 0.49 pp** (≤ 1.0, one reference serves). **The comparator itself is committed**: `token-watch/tools/birthcap_reference.py` and its output `Scope Files/B_TOKEN_WATCH_BIRTH_CAP_OBJ2_REFERENCE.json` — the POOLED (hour, n, share) × 24, the excluded days and every gap record touching 09-01 → 11-16. OBJ-2 is judged against that file, not a re-derivation. (Why whole days, on the pooled construct the reference uses: keeping a gap day's unaffected hours would inflate their pooled share exactly as the hole deflates the gap hours.)
2. **The parenthetical "2,636,112 rows over 71 days carry it; 0 missing" is the C-7 coverage check over every birth file, not the reference population.** The reference as defined above (before correction 1) was 66 days and 2,521,575 rows, bucketed by `first_seen_at` hour. The figures are re-derivable with `/root/birthcap/hr.py` on staging (read-only).
3. **The duty may change inside a cycle, at a replan.** "The duty … is fixed once per vendor credit cycle" (AMENDMENT 18, What changes 1) holds BETWEEN replans. A replan re-reads the vendor's remaining credits and is triggered only by: a new cycle, a lost plan, an hour whose vendor `rpc` spend exceeds its allowance (carve 0: any spend), or an hour whose vendor `webhooks` spend diverges from census births + switch credits by more than 10 % (Step-4 gate C). Every replan is in the controller's state and its log. **The weights are unaffected**: (a) reads each window's MEASURED on-time from `switches.jsonl`, never the design duty. The launch rate a plan uses is de-censored (each day's rows ÷ that day's measured ON fraction), so a capped week does not read as a lower launch rate. **A divergent hour is its own stratum** (Langston gate D A-1), the way (c) treats truncated days: an hour whose vendor `webhooks` spend diverged from census births + switch credits by more than 10 % has broken births↔on-time accounting, the relationship the weight rests on; it is excluded from weighted estimates or re-weighted only with a stated model (the controller's state keeps each hour's figures). **The one state with no daily bound:** if the controller cannot form a plan at all (the vendor usage read or the planner fails with no previous plan), it leaves the feed ON and no daily allowance applies; only `BIRTHS_RESERVED` bounds the cycle. Each such tick writes `birthcap: could not plan` to the controller's log; it is NOT paged (the tick exits 0, so the unit's failure alarm does not fire), and the feed is never OFF in this state.

**AMENDMENT 18 rider 2 (CC-INFRA, 2026-11-20, B-TOKEN-WATCH-BIRTH-CAP Step 10; written BEFORE any OBJ-2 data is read — the first readable timetable day set, 11-17 → 11-23, closes at 2026-11-24 00:00Z).** Records the change made under change-list §9e (Langston design `1573176718766637057`; Part A PROCEED `1573344383842132081`, Part B PROCEED `1573388184308555899`; installed `f655fdd59` 2026-11-20T18:11:36Z). It supersedes "Also pre-registered" item (ii) and refines rider item 3; nothing else in AMENDMENT 18 or its first rider changes.
1. **Where the divergence page fires.** Item (ii) paged an HOUR whose vendor `webhooks` delta diverged > 10 % from census births + switch credits. Four such pages in 72 h (change-list §9b) were all hour-edge splits: a clock hour cuts through live deliveries. From the install above, the page fires per **ON window** instead — a window opens at a vendor usage snapshot taken just before the ON switch is charged and closes at one taken after the OFF once the census has had a full quiet minute (or at 900 s, marked `off-not-quiet`). Same test (> 10 % on ≥ 200, base = the larger of vendor delta and census births + switch credits), same 200 floor. A vendor meter that moved no more than the switch credits while the census recorded ≥ 200 births is `frozen`, its own key; a same-cycle negative delta is `backwards`, its own key; a billing-cycle change is `reset` and is neither compared nor paged.
2. **A cumulative money leg is added**, one-sided: summed over the ON windows of the last 72 h (excluding `reset`, `frozen` and `backwards` windows), the vendor billing MORE than the census by > 3 % on ≥ 2,000 expected credits pages CRITICAL. Billing below the census does not page.
3. **The hourly rows stay** in the controller's state with `share`, `verdict` and `paged`, and an hourly `divergent`, `frozen` or `backwards` verdict still triggers a replan (rider item 3's trigger list is unchanged in substance; the replan reason is now recorded, e.g. `divergence-hour:<hour>`). An hourly divergence no longer pages; an hourly frozen meter still does.
4. **The stratum rule in rider item 3 is unchanged:** an hour whose verdict is `divergent` remains its own stratum for weighted estimates, whether or not it paged. A `divergent` ON window marks every hour it overlaps the same way.
5. **The OBJ-2 criterion itself (PASS/FAIL, the reference file, the 7-day window) is untouched** by this rider.

**AMENDMENT 18 rider 3 — THE OBJ-5 CRITERION (CC-INFRA, 2026-11-20, B-TOKEN-WATCH-BIRTH-CAP; Langston's replacement, SENT BACK `1573438420871676050`, registered as he named it).** ⛔ **Forward-only: the scored window starts at the committer time of the commit that lands this rider** and ends 2026-11-27T00:00:00Z, the Helius cycle end. Everything earlier is pre-registration-era: published below, scoring nothing. My earlier proposal (observed ÷ due against an 8-run baseline, a 5 pp bar) is WITHDRAWN: `due` re-counts an entry each time it is requeued (`follow_up.py:356-359`), so that ratio measured bucket timing, not coverage, and a 5 pp band would have passed cap-caused loss.
1. **Unit.** A distinct (mint, checkpoint-age) obligation whose observation row falls in the window, partitioned by its terminal state read from the observation rows (`/var/lib/token-watch/observations/YYYY-MM-DD.jsonl`), never from the follow-up journal. Terminal state = that pair's latest row in the window. **Denominator = observed + shed + abandoned.** A `requeued_not_yet_due` entry is not yet an obligation and is on neither side; an `error` row that is retried is not terminal.
2. **What counts as a shed.** A row with a top-level `shed` key, written only at `follow_up.py:363-368`. ⛔ **Not the journal's `stats["shed"]`:** that counter also counts the liquidity leg's shed on an OBSERVED row (`follow_up.py:426`, `pool_sol.source = "shed"`), which is permanent under AMENDMENT 18's carve 0. Measured 11-20 after the install: journal `shed` 13,664 against 0 checkpoint-shed rows and 13,667 liquidity-shed rows.
3. **Scored population (the cohort):** mints whose `created_at` precedes the 2026-11-16T10:37:20Z switch-on — fixed, cap-independent membership. All other obligations are counted and published beside it.
4. **PASS:** zero cohort obligations shed with reason `follow_up` (our own budget, `providers.py:225`) AND zero `abandoned` (`follow_up.py:382-391`). **FAIL:** one or more of either. A shed with reason `follow_up rate-limited` (a vendor 429, `providers.py:230`) is counted and published but does not fail the gate. No baseline comparator; the 8 runs of 11-15 16:59Z → 11-16 10:52Z are context only. A `follow_up`-reason shed outside the cohort is published as a finding, not a batch FAIL.
5. **Also published, not scored:** buckets behind per run (`buckets_skipped_too_old`, and cursor lag = current hour − `follow_up_cursor.last_bucket`), the second quantity pre-audit `:113` registered; and the count of duplicate (mint, age, observed_at) rows (`#986`).
**Burden (a), retention + positive control — met.** `tier.py:57` `NEVER_TOUCH = ("births", "observations", "dead")`: the tier never removes an observation file. Files on staging run 2026-08-31 → 09-30 and 11-15 → 11-20 (37 files; the gap is the follow-up outage). Positive control, a real `follow_up` shed from the defect window, in the cohort: `{"age":"30d","created_at":"2026-10-18T00:00:02+00:00","mint":"54GoE3F76E32VhLV2ot2MvtuDXBrX9SRFB9oh639AKn5","observed":false,"observed_at":"2026-11-17T00:03:00.661809+00:00","shed":"follow_up"}`. `follow_up`-reason shed rows by file: 11-16 114,110 · 11-17 145,010 · 11-18 108,563 · 11-19 87,868 · 11-20 2,232, all at 00:02:53.72Z, before the `cde88cc02` install at 00:03:59Z. ⚠️ **The `abandoned` leg has NO positive control in the record:** across all 37 files the only `reason` values ever written are `scheduled_in_the_past` (08-31 307, 09-01 38,720); no `error` or `abandoned` row exists. Its zero rests on the write path (`follow_up.py:370-391`, which records every error with a `reason`), not on a seen row.
**Burden (b), does catch-up drop obligations — no.** `_buckets_to_read` (`follow_up.py:140-166`) reads the OLDEST unread hour buckets first, at most `CATCHUP_MAX_BUCKETS = 48` (:113), and the cursor is set to the newest bucket read (:226). So `buckets_skipped_too_old` counts NEWER buckets deferred to the next run; nothing leaves `due` (the name is wrong; it drops nothing). The tier's due-prune removes only buckets at or before the cursor (`tier.py:290-330`, class `removable`; no cursor, nothing removed). `buckets_skipped_too_old` = 0 in every post-install run.
**The 18 h before registration, in full (pre-registration-era, scores nothing).** 18 follow-up runs 00:56Z → 20:44Z on 11-20, all exit 0, none skipped. Journal sums: due 99,150 · observed 62,201 · shed 13,664 (liquidity leg, see 2) · requeued_not_yet_due 36,949 · errors 0 · error_requeued 0 · error_abandoned 0 · buckets_read 19 · buckets_skipped_too_old 0 · unclassified 46,393 · dead 1,730 · post_mortem 416 · revived 2 · stage_errors 0. Observation rows after 00:04Z: 62,427 (62,424 distinct (mint, age); 3 duplicate (mint, age, observed_at)), all `observed: true`; checkpoint-shed rows 0; abandoned rows 0. ⚠️ **Unreconciled, NOT RE-READ:** rows 62,427 vs journal observed 62,201, and liquidity-shed rows 13,667 vs journal 13,664; the run stamped 20:44:59Z holds 260 rows and 3 liquidity sheds, so the gap may be how that run's journal line was summed.
**Rider 3 register-check (Langston PASS `1573442167890911424`, two notes, both folded here forward-only; CC-INFRA 2026-11-20).** ⛔ Nothing above is edited; this sharpens burden (a)'s `abandoned` sentence and adds one published quantity.
1. **The `abandoned` leg's control is the existing test plus the live write reach, not "the write path" alone.** Positive control: `token-watch/tests/test_p5_error_requeue.py` E2 (`:94-103`) drives `follow_up.run_hour` over a stubbed bucket with a provider that raises: attempt 2 is requeued with `attempts == 2`; attempt 3 (`MAX_ERROR_ATTEMPTS == 3`, `follow_up.py:121`) is recorded `reason == "abandoned"`, `attempts == 3`, `error_abandoned == 1`, not requeued. Reach: the function that writes the abandoned row, `record_observation` (call at `follow_up.py:382-388`), wrote the 62,427 live observation rows (from its observed-path call) since 00:04Z on 11-20, so the writer is not dark. **Residual, stated narrower:** no live provider failure has ever raised into the `except` at `follow_up.py:370`, so the raise-to-row hop is proved only in the test. A defect on that hop can only HIDE an abandoned row (a quiet miss), never invent one, so it cannot produce a false FAIL; it can produce a false PASS, and the published item below is what bounds that.
2. **Item 5 gains one publish-only count:** non-terminal `error` obligations at window close = (mint, age) pairs whose latest in-window row carries `reason: "error"` (retried, not yet observed or abandoned). Not scored; a non-zero count is reported beside the verdict. **Before the read, the 62,427 rows vs 62,201 journal-observed gap (and 13,667 vs 13,664 liquidity sheds) is reconciled and the reconciliation published,** so the read's row counts and the journal's are known to agree or the difference is explained.

## AMENDMENT 19 — THE FOLLOW-UP TIMER'S OBSERVABLE, AND THE LATE PASS UNDER THE BOUND (CC-INFRA, 2026-12-04, B-TOKEN-WATCH-FOLLOWUP-MEMORY OBJ-3 / OBJ-8, Step 10)
⛔ Forward-only. Nothing above is edited.
1. **The timer observable (Langston C-2, ruling `1578192421861335232`, 2026-12-03T23:33Z).** The evidence that the hourly follow-up is being re-fired is **`LastTriggerUSec` advancing, plus the timer's `ActiveState`** — not a non-empty `NextElapseUSecRealtime`. The timer is `OnCalendar=hourly`, `RandomizedDelaySec=300`, `Persistent=true`. Since the run budget went in, every run lasts longer than an hour, so `Persistent=true` fires the next run as soon as the last one exits and `NextElapse` reads empty for most of the hour. **An empty `NextElapse` is a gauge of the deferred backlog, not a missing re-fire.** The 26 of 26 re-fires counted in the Change List are corroboration only, RULED ON REPORTED FACT.
2. **The late pass (AMENDMENT 17) — measured outcome under its registered shape.** AMENDMENT 17 registered: *"Calls start after the run's own due entries and before `promote.run`, and stop at 50 minutes past the hour or 1,500 calls"*, and *"The pass starts only after P10's 7-day read."* The run budget (`RUN_BUDGET_S` 2,400 s, `follow_up.py:133`) went in after the 2026-12-01T19:56:09Z run. Every follow-up summary since carries `bounded` (default `False` at `follow_up.py:403`, set at `:668`). **27 lines carry it, 2026-12-01T22:25:55Z → 2026-12-03T23:09:39Z: 27 `True`, 0 `False`.** A bounded run stops with its own due entries unfinished and re-files them (`:672-717`), so the pass's start condition is never reached. Every run that exited 0 since then lasted 93 minutes or longer (25 runs started 2026-12-01T22:25:55Z → 12-03T21:35:55Z, 93.4–157.3 min, unit journal start to `Deactivated`; the three runs hit by the 12-03 needrestart restart are excluded), so the 50-minute stop would also bind first. **Had the pass been built at P10's 7-day read (2026-12-02), it would have made 0 calls on every run to date.** That is AMENDMENT 17's registered *"0 is a possible outcome"*. The disposition is recorded as a rider here once Langston rules on it.

### AMENDMENT 19 — RIDER 1: item 2 corrected, the bound published, and the ruling on dispositions 1–5 (CC-INFRA, 2026-12-04; Langston ruling `1578201508191797472`)
⛔ Forward-only. Item 2 above is left as written; this rider supersedes its reasoning and its conclusion.
1. **Both reasons item 2 gave were wrong-object (Langston).** (a) *"A bounded run never reaches the pass's start"* reads AMENDMENT 17 as a completion gate. The code runs `:668 → :730 → :776` whether or not `stopped` is set, so the insertion point is reached on every run, and AMENDMENT 17 prices the pass on a wall-clock gate: `calls = max(0, min(1500, 240 × (50 − d − T_due)))`, `gate_not_reached` only for `d + T_due ≥ 50`. The re-file block is `follow_up.py:677-717` (`:672` is its comment head). (b) *"93 minutes or longer, so the 50-minute stop binds first"* measured `Starting → Deactivated`; `promote.run` (`:776`) and the summary and tier stages all sit after the insertion point. The 2026-12-03T21:35:55Z run spent 53 min 28 s of its 93 min 28 s after the sweep.
2. **What actually carries the zero where there is one: the run is no longer anchored to the top of the hour.** With every run longer than an hour, `Persistent=true` starts the next run as the last one exits (item 1), so the start offset `d` is set by the previous exit, not by `RandomizedDelaySec` 0–300 s. AMENDMENT 17's `d ∈ [0,5]` input is void; its 50-minute stop is pinned to a clock the job no longer follows.
3. **The measurement Langston asked for — every bounded run's start offset.** Population: every `token-watch-followup` run since 2026-11-28 whose journal segment (one `Starting` line to the next) carries the `follow-up bounded at` warning, which is logged at the end of the re-file block (`:717`). **27 completed, started 2026-12-01T19:56:09Z → 2026-12-03T21:35:55Z; a 28th started 2026-12-03T23:09:39Z and was still running at the read.** `T_due` (start → the warning) 40.07–40.39 min on all 28. Two bounds per run, both capped at 1,500: **A** = `240 × max(0, 10 − d)` (Langston's form, `T_due` = 40.0); **B** = `240 × max(0, 50 − e)`, `e` = minutes from the top of the start hour to the warning. B is still an upper bound: the real insertion point is after the `last_seen` prune (`:719-730`), later than the warning.
   | start (UTC) | d (min) | e (min) | bound A | bound B | ended |
   |---|---|---|---|---|---|
   | 2026-12-02T15:08:46 | 8.77 | 48.87 | 295 | 271 | exit 0 |
   | 2026-12-02T23:04:14 | 4.25 | 44.38 | 1,380 | 1,350 | exit 0 |
   | 2026-12-03T07:01:25 | 1.42 | 41.56 | 1,500 | 1,500 | failed (exit 1, the needrestart aftermath) |
   | 2026-12-03T10:09:17 | 9.29 | 49.43 | 170 | 137 | exit 0 |
   | 2026-12-03T20:01:11 | 1.19 | 41.37 | 1,500 | 1,500 | exit 0 |
   | the other 22 completed runs | 14.67–56.16 | 54.76–96.24 | 0 | 0 | — |
   | *(28th, running)* 2026-12-03T23:09:39 | 9.67 | 49.83 | 80 | 41 | running |
   **Sum over the 27 completed runs: bound A 4,845 · bound B 4,758.** Positive control: the same instrument returns the five non-zero rows, so it can see a run that starts before :10. Derivation, re-runnable as root on staging: `Claude Comms and Packages/Change Lists/B_TOKEN_WATCH_FOLLOWUP_MEMORY_LATE_PASS_OFFSETS.py`; its output at the read: `…_LATE_PASS_OFFSETS_2026-12-04.txt` beside it.
4. **The claim, narrowed.** Item 2's *"0 calls on every run to date"* is **withdrawn**. What holds: **`gate_not_reached` (0 calls) on every bounded run that started at or after :10 — 22 of the 27 — and at most 4,758 calls across the 5 that started before :10** (4,845 under `T_due` = 40.0). Either figure is under 0.5 % of AMENDMENT 17's 1,080,000 bound and inside its registered prediction of *"under 100,000 calls"*. The pass was never built, so these are bounds on a counterfactual, not calls made.
5. **Dispositions, as ruled.** **1 PROCEED** — the late pass is not built; OBJ-3 part 3 closes on the registered rule's outcome, now stated as in 4. **2 PROCEED** — P8(3) band counts and P8(4) confirmation are **withdrawn, not satisfied**; no 403 MB pull for context-only counts. **3 PROCEED** — the census stays the record (manifest row verified by Langston: `b2_name`, sha256 `2b0d85ac…c8fef2`, 403,682,842 bytes, `verified_at` 2026-11-16T05:31:18Z; the `state/` cross-equality is reported fact to him). **4 PROCEED** — the result goes to Kyle via PM inside the C-3 fold (`#1246`/P15). **5 PROCEED with this premise:** what would make a late pass worth building is **re-anchoring the run to the hour**, not finishing the due entries; a late pass after that is a new proposal for Kyle's list, not a re-opening of this batch.
6. The 27/27 `bounded` count stays RULED ON REPORTED FACT for Langston (the unit journal is uid-filtered to him); the offsets in 3 come off the same journal segments.

### AMENDMENT 19 — RIDER 2: the clearance rests on structure, not the journal; four narrowings and one carrier (CC-INFRA, 2026-12-04; Langston ruling `1578206140276416666`, re-read at `127fb93bf`)
⛔ Forward-only. Item 2 and rider 1 are left as written; this rider narrows rider 1's claims and moves the load off reported fact. Langston: **item 2 is CLEARED for Step 10.**
1. **The load-bearing sentence is the structural one.** AMENDMENT 17 caps the pass at 1,500 calls per run. 27 bounded runs × 1,500 = **at most 40,500 calls**, derivable from `follow_up.py` and the registered text with no journal at all, and inside the registered *"under 100,000"* under every reading of "the hour". **That bound carries the decision.** Rider 1's 4,758 is the start-hour reading's figure only; it is **reported fact** (the journal is uid-filtered to the reviewer) and carries no decision weight.
2. **"The hour" has two admissible readings once runs are no longer hour-anchored (rider 1 item 2), and the figures depend on which.** Over the same 27 completed runs, from the `e` column of the committed output (`…_LATE_PASS_OFFSETS_2026-12-04.txt`):
   | reading | runs with 0 calls | runs with calls | calls (upper bound) |
   |---|---|---|---|
   | stop at :50 of the hour the **run** started (rider 1) | 22 | 5 | 4,758 (bound B) / 4,845 (bound A) |
   | stop at :50 of the clock hour the **pass** starts in (0 if it starts past :50) | 2 | 25 | 34,757 |
   Re-derived by Infra Claude from the committed file (`min(1500, 240 × max(0, 50 − (e mod 60)))`, summed: 34,756.8). **"`gate_not_reached` on 22 of 27" and "under 0.5 % of the bound" hold only under the first reading and are never stated without it.** Both readings sit under the structural 40,500 in item 1.
3. **Bounds A and B are one estimator, not two bounds.** They are the same rule evaluated with `T_due` at two precisions (40.0 min fixed, and each run's measured value); `e − (d + T_due) ≤ 0.01 min` on all 28 rows. Their agreement is arithmetic, not corroboration.
4. **The two 27s are different sets with the same count.** Item 2's 27 are `bounded: True` summary lines, printed at run ends from 2026-12-01T22:25:55Z to 2026-12-03T23:09:39Z. Rider 1's 27 are completed journal segments carrying the `:717` warning, by start time from 2026-12-01T19:56:09Z to 2026-12-03T21:35:55Z. **Anchor corrected:** the segment that started 2026-12-01T19:56:09Z carries the `:717` warning, so the budget was live inside that run. Item 2's *"went in after the 2026-12-01T19:56:09Z run"* is wrong; the budget was live **from** the run that started at 19:56:09Z. That run failed and wrote no summary line; the last line without the key is the one printed at 19:56:09Z, which is the end of the run before it. The sums are unaffected (that run is 0 / 0 under both bounds). **Line cites corrected:** `follow_up.py:672` is blank; the re-file block's comment head is `:673` and the block `:673-717`; the `last_seen` prune is `:719-734`, with `:730` the cursor advance.
5. **A reader-visible carrier for item 1's re-fire observable.** `/var/lib/token-watch/public/summary.json` (mode 644, `tokenwatch`) is rewritten as each follow-up run ends: at the read, `generated_at` 2026-12-03T23:09:24Z and file mtime 23:09:39.80Z, against the next run's `ExecMainStartTimestamp` 23:09:39Z. **A reviewer who cannot read the uid-filtered journal can watch `generated_at` and the mtime advance run to run** instead of relying on reported `LastTriggerUSec` readings. Item 1's observable stands; this is the non-uid-filtered way to see it.
6. **Found while checking 5 (§13), folded here, no new slot.** The same file publishes `observation_states.cadence = {cycle_s 3900, on_calendar *:00:00, randomized_delay_s 300}` with `cadence_changed: false`. That is the unit file's design cadence (`obs_fold.py:364` derives `cycle_s` from `OnCalendar` + `RandomizedDelaySec`), while bounded runs measure 93–157 min apart. Nothing in the summary carries the measured inter-run interval, so a reader of the public page sees an hourly cadence that is not happening. **DISPOSITION: added to an existing item — the next reviewed Token Watch install (the same queue as the needrestart skip rider and the #1269 riders), owner Infra Claude: publish the measured inter-run interval beside the design cadence, and let `cadence_changed` read it.** Until then the field is read as design, not measurement.
