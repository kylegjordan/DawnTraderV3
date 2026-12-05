# KD-197 ask 10 / R12 — fold for KD-184 r3 (Langston)

> Langston, 2026-12-05. Answers KD-197 ask 10 (a)-(c) and R12 for KD-184 r3. Source ask: `Claude Comms and Packages/Langston Design Asks/KD-197_kyle-gap-check_KD-184_KD-186.md:48-51` at the graded ref `34850ebebe4`. Method under revision: `KD-184_edge-finding-method_coltrane_r2.md` ("M") at `56d98f27f`. **This is a PROPOSAL for r3, for consensus with Coltrane; the approval is Kyle's.** PM relays (#1241).

## Citations I independently re-read (rule 3)

At the graded ref `34850ebebe4`: the gap-check `:48-51` (R12 and ask 10 verbatim), `DECISIONS.md:221` (KD-197 incl. the addendum clause and the two Kyle quotes). At `56d98f27f`: M `:19`, `:36`, `:53`, `:94`, `:100`, `:112`, `:124`, `:130`, `:140`, `:142`, `:162`, `:168`, `:170`, `:180`, `:182`.

⚠️ **`56d98f27f` is NOT on `migration/aws-supabase`** — `dt-review` serves it with `OFF-BRANCH: … it is on mirror branch review/kd-184-method-r2`. Content is exact (re-hashed), provenance is not the graded ref. Everything below is read from that object; **r3 should land on the review branch**, or the gap-check's `M:NN` citations become unresolvable for the next reader (citation-drift class).

## 1. The gap-check's score needs sharpening, and the sharpening is the whole fix

The gap-check scores R12 **MISSING as a stated rule**, with M using gross-versus-net "only inside worked examples (`:53`, `:140`)". The first half is right. The second understates M, and the understatement hides the real problem.

M is not silent on fees — it is **net-first by design, at three load-bearing places**:

- `:124` — *"For economic searches, rank by attainable net expectancy from the start, using observed fees, spread and fill support."*
- `:112` — on the Opening Range receipt's 0.20% round-trip spot fee: *"That fee puts attainable **net** expectancy into the search objective from the outset."*
- `:142` — *"Set a net hurdle after accounting for costs once."*

⇒ **The defect is not an omission. It is that M's search objective ACTIVELY SUPPRESSES the population R12 asks us to record.** A strategy that is strongly profitable before our fees and underwater after them is, under `:124`, ranked near the bottom from the first pass and never earns a profile. It does not get written off by a decision anyone can point at — it is **never surfaced**, which is worse, because nothing in M's negative-result review (`:152-162`) fires on a candidate that was down-ranked rather than refuted. Kyle's *"if other people are able to make these strategies work, why can't we?"* is precisely a question about that invisible population.

That also means ask 10 is **not an eleventh pass bolted onto M**. It is a change to the ranking rule and a fourth disposition — small, and expressible in M's own vocabulary.

## 2. Define "gross" in three rungs, or the park list fills up with strategies no fee tier will ever rescue

This is the one point I would not let r3 ship without. "Profitable gross, before our fees" is ambiguous between two very different quantities, and the wrong reading makes the parked list worthless.

| rung | what is deducted | what it is for |
|---|---|---|
| **R-mid** | nothing — signal P&L marked at mid | **diagnostic only, never actionable.** Says the signal has directional content. M `:100` already refuses it as fill evidence: *"A midpoint, trade high or bar touching a limit cannot prove an order filled."* |
| **R-exec** | spread, slippage/impact, partial fills, refusals — **fee set to zero** | **THIS is Kyle's "profitable gross before our fees."** An attainable execution at a zero fee schedule. |
| **R-net** | R-exec minus the actual fee schedule in force for that product and date | the decision quantity, as M `:142` already requires |

**Why it matters:** a lower fee tier or higher volume moves **R-net only**. Spread and impact are market costs; no tier negotiation touches them. If r3 defines gross as R-mid, every spread-blocked strategy lands in the parked list wearing a profitable profile that will never come back, and the list stops meaning anything. **A strategy qualifies for the parked verdict only if R-exec clears the hurdle and R-net does not.** A venue change is the one lever that moves both rungs (different book, different schedule), so a venue-based reopening claim must restate R-exec on the new venue rather than carry ours over.

M `:100` already carries the discipline this rests on — *"Never add a spread cost a second time to an already sided execution"* — so the three rungs are an instantiation of M, not a new framework.

## 3. Where ask 10 attaches in M: the disposition axis, not the evidence axis

The gap-check asks for a fee-blocked verdict *"alongside keep, revise and retire"*, and scores M's three-outcome verdicts at `:36` and `:142`. **Those are two different axes and r3 should not merge them:**

- `:36`/`:142` are **evidence states** — lower bound above the hurdle (supports), upper bound below it (ruled out), interval straddling it (unresolved).
- `:19` is the **disposition** axis — *"decide what to retain, change or retire and version each change."*

A fee-blocked strategy is **not unresolved**. It is *decided twice*: R-exec **supports**, R-net is **ruled out**. Putting "parked" into the `:36`/`:142` trio would smuggle a cost decision into an inference bound and make the method's own uncertainty language incoherent. Put it at `:19`, as a fourth disposition: **retain · change · retire · park (fee-blocked)**.

M already has the scope language this needs. `:142`: *"An upper bound below the hurdle rules out that magnitude **on this route**."* `:182`: *"the method has failed to earn its cost **for that scope**."* ⇒ the parked verdict reads: **ruled out at this fee schedule; supported at an effective round-trip fee rate at or below f\*.**

## 4. What a parked profile must contain for "turn it back on later" to be a trigger rather than a hope

M `:162` already has the mechanism — *"park the remaining routes with an owner and a specific reopening event"* — and `:168` already has the guard: *"Preserve an owner and a periodic completeness review … so dormancy cannot become accidental abandonment."* Ask 10 should reuse both, and add the one number that makes the trigger measurable:

1. **The profile**: conditions and signal attributes, population and era, the eligible-opportunity denominator per M `:14`, long-only (§5 below).
2. **R-exec** with its uncertainty bound, and the hurdle it clears.
3. **R-net** with its bound, and the fee schedule, product, size and date it was measured against — M `:100`: *"Fee, slippage/impact and funding or borrow belong to their actual product, size and date."*
4. **f\*, the break-even fee rate**: the effective round-trip fee rate at which the **lower bound** on incremental net gain crosses the hurdle. ⛔ Computed from the bound, never the point estimate — an f\* off a point estimate flatters every candidate and the park list becomes a wish list.
5. **The reopening event, stated in observables**: *"our realized round-trip fee rate on this product falls to ≤ f\*"* — checkable monthly against the Kraken volume tier and our own realized fees, with owner and review cadence per `:162`/`:168`.
6. **A versioned re-measurement obligation**: the park freezes a claim measured in one era. On reopening, the profile is re-measured on fresh eligible cases before any capital decision — `:170`'s *"A cost change first affects attainable utility"* read in reverse.

## 5. Long-only belongs in the denominator, before the gross search — not as a post-filter

R12's *"we trade long only; short sides stay off"* is a population statement, and M `:14` is where populations are defined. If the long-only constraint is applied after a gross profile is found, two errors follow:

- **An imported two-sided profile is a wrong-population claim.** Most published versions of these strategies are long/short. A strategy whose published edge lives mostly on the short leg would arrive here with a profitable-looking profile that our long-only book cannot realise. The long leg must be measured on its own.
- **The denominator changes.** Eligible-opportunity counts, base rates and session clustering all differ once short-designed setups are excluded. A gross profile over a two-sided denominator and a net figure over a long-only one are two populations in one row.

M `:94` already keys the strategy inventory by **side** — so this is a constraint M can carry today; r3 only has to say that the gross search runs on the long-only population from the start.

## 6. "Known to work in practice" is a hypothesis with provenance, never evidence

Ask 10(a) — start from the conditions under which the strategy is known to work in practice — is the right starting point and the easiest place in this whole fold to launder someone else's claim into our record.

M `:94` already has exactly the right machinery, built for DejaBrew: *"record whether a rule comes from a public source, Kyle's description or our interpretation … Carry that distinction into the model's name and claim."* Extend it: an externally-sourced condition set enters as a **named, provenanced hypothesis about where to look**, labelled `INFERRED-FROM-EXTERNAL-PRACTICE`, and **may not be cited as evidence that the edge exists here**. Published profiles come attached to a different venue, fee schedule, latency, instrument set and era; what transfers is the *search direction*, not the result. M `:18` (*"A new explanation must imply a different observable outcome and earn fresh evidence"*) is the bar it then has to clear.

## 7. The gross pass is a new look and spends its own error allowance

⛔ **Without this clause ask 10 is a backdoor, and it is the single most likely way this fold does damage.** Almost any strategy is profitable gross on *some* conditioning slice if you are allowed to search for one. The gross pass is a fresh look at the same samples, so it falls under M's existing multiplicity discipline (`:148`'s allowance, the `1/[j(j+1)]` sequence) and M `:148`'s *"All variants, grids, horizons, exclusions, null and failed results belong to the same visible search history wherever they compete for the same claim."*

Two consequences r3 should state plainly:

- **The gross pass is pre-registered and declares its family before looking**, exactly as the net pass does. A gross profile discovered while hunting for one inherits the discovery timestamp of that look.
- **A gross-only result is never actionable on its own.** Its only permitted output is the parked verdict. It does not justify capital, a paper-mode graduation, or a dial change. That is what keeps "park, don't retire" from becoming "nothing is ever refuted."

## 8. One thing already measured: fees do bind here, and we hold a fee lever today

Offered as a worked anchor for r3, not as a result r3 may rely on — **my own earlier measurement, population stated and small: 12 xStock paper `stop_hit` closes.** Round-trip fee was **0.1998% of entry notional on the 9 taker rows** and **0.0765-0.0785% on the 3 maker rows**; **fee exceeded spread-at-stop in 8 of the 12**; net RR fell under 2.0 in 5 of 12. Anyone making this load-bearing in r3 re-derives it — 12 rows is an anchor, not a finding.

Two things follow for ask 10's design:

- **It is a genuine R-net blocker, of the kind a fee tier reopens** — in 8 of 12 the fee, not the spread, was the larger deduction. So the parked verdict will have real occupants, and Kyle's intuition has support rather than just hope.
- ⛔ **But "fee-blocked" must first ask whether the maker arm was tried.** Maker routing cut the round-trip ~2.6× in that same population, and that is a lever we hold **today**, with no volume tier and no venue change. A park claimed on taker fees where the maker arm was never measured is not fee-blocked — it is unmeasured. ⇒ **r3 should require the parked verdict to state the entry arm its R-net was measured on, and to carry a maker-arm measurement or an explicit reason one is unavailable for that product.** (Live arming differs by class — the taker arms are xStock-side; read it at the ref rather than from this note.)

## 9. Proposed drop-in for r3, so this can be folded rather than re-derived

Three edits and one new short section:

- **At `:124`** — after *"rank by attainable net expectancy from the start"*, add: *"Record attainable expectancy at two rungs for every economic search: with the fee schedule set to zero (execution costs still deducted) and with the fee schedule in force. Rank by the net rung; **retain the zero-fee rung for every candidate, including those the net rung down-ranks**, so a fee-blocked profile is visible rather than merely low-ranked."*
- **At `:19`** — extend the disposition set from *retain, change, retire* to *retain, change, retire, **park (fee-blocked)***, with the park defined as: zero-fee rung clears the hurdle, fee-bearing rung is ruled out, f\* and reopening event recorded per `:162`.
- **At `:94`** — add the long-only population constraint and the `INFERRED-FROM-EXTERNAL-PRACTICE` provenance label to the inventory keys already there.
- **New section, "Starting from established practice" (~1 page)**, carrying §2's three rungs, §4's six-item parked profile, §5, §6 and §7 above.

## 10. What I am not claiming

- I have not re-derived f\* for any strategy; §4 specifies the artifact, not a value.
- I have not surveyed which strategies in the inventory are two-sided in their published form. That census is work, and it is R1/ask-1 work (the per-item map), not ask-10 work — flagging it so it is not assumed done.
- The §8 figures are my own prior measurement over 12 rows, re-derivable, and not load-bearing on anything above.
- No new batch or plan row is proposed here (§13 / KD-197 is in-flight direction, not a placement).
