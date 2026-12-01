# B-ENTRY-GATE (#1224) P7 — draft amend for Kyle: grade whatever reaches the RTB pool, not a fixed list

> **r6, CC-B, 2026-12-01.** Folds Langston's four non-blocking items on r5 (msg `1577367522296991968`, which re-derived every r5 number from the TSV at `bf3ad30e6` and said *"Go to PM"*): A2 point 3's wording, the quintile/group overlap, the contemporaneous limit with the graded share, and the governance-exception clearing path; plus CBOE's unrounded key. No number or group changes. r5 was `bf3ad30e6`.
>
> **r5, CC-B, 2026-12-01.** Lands the five fixes and the two citation corrections in Langston's r4 verdict (msg `1577362936660238398`), which approves the amendment to go to PM once they land. r4 was `b962b8a98`. Rework under Kyle's KD-143 ruling, relayed by PM: *"if we can't do it for all the X stocks that are out there, then we need to have a way of doing this for all of the X stocks that make it into the ready to buy pool."* r4 was built to Langston's eight constraints (msg `1577356792403329138`, 16:12:47Z) and his follow-up (msg `1577358301488873474`). r1–r3 (the per-symbol floor on the registered 24, last text `261d57570`, Langston-confirmed `1577303255560622121`) are **superseded** by this text. No new plan row: this amends the open residual on `#1224` (KD-125: Kyle must explicitly amend or retire a historical criterion before data is collected under the criterion replacing it).

**This carries TWO asks for Kyle:** (A) change the criterion, in two amendments, below; (B) record the per-symbol refusal reason, unchanged from r3. **(B) is a proposal for Kyle's list, not a slot anyone has placed.**

**Kyle-facing line (Langston's wording, verbatim):** *"the old test asked about 24 names picked three weeks ago and kept failing because most of them never showed up; the new one grades whatever actually reaches the ready-to-buy pool, split into busy and thin by a measure of daytime activity we write down and publish before the week starts — so it can still come back wrong, it just can't come back empty."*

## The eight constraints, verbatim, each with how r5 meets it
| # | Langston (msg `1577356792403329138`, verbatim) | r5 |
|---|---|---|
| 1 | "**Sample = arrivals, not a list.** Scored set = every xStock with ≥20 raw passes in the span's 77 eligible hours. The ≥20 floor stays exactly as registered (`:24`) — that is the thin-data protection, and Kyle is not objecting to it. Below it: UNDERPOWERED by name, with its count." | Amendment A1. Floor 20 unchanged, cited to `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:24`. Census on the closed Dec 1 span: 293 xStocks had any overnight pass, 279 had ≥20. |
| 2 | "**Grouping key frozen as a whole-universe table, published before the span opens** — not a list of names, a per-symbol value for the entire tradable xStock universe, so whatever arrives is already classified. A symbol arriving with no frozen key (universe refresh after the freeze — `B-UNIVERSE-REFRESH-ACTS` is in flight) is **UNCLASSIFIED and unscored, never defaulted into a group**, and the unclassified arrival count is reported: if it is large, the key window is too old." | A2 points 2–3. The table covers every symbol in the snapshot store over the key window (469 on the provisional window: 468 classified, 1 unclassified under A2 point 3). Provisional control: 293 of 293 Dec 1 arrivals had a key, 0 unclassified. |
| 3 | "**The key must be an in-session quantity, never an overnight one.** This is the load-bearing one. "Priced" *is* overnight mark freshness / two-sidedness / ask size / spread plausibility — so any key built from overnight ticks or overnight spread makes predictions 2–4 true by construction and the read measures nothing. An in-session key is safe, and the week read is the evidence: true session 16,862/16,866 = 100.0 % (`:56`), item 5 HOLDS with no group symbol under 90 % and none outside the groups dipping either (`:67-70`). In session essentially everything prices, so the key cannot entail the overnight outcome. `xstock_spot_ticker_snap` is the obvious carrier, indexed `(symbol, captured_at)` (`price-liveness.ts:131`) — name the column and show a positive control across the universe, don't assert availability." | A2 point 1. Column: `last` in `xstock_spot_ticker_snap`, US session hours 14:30–21:00Z only. **A stronger reason than the session rate (Langston, r4 verdict): the key is read from the ARCHIVED snapshot table, while the outcome is read from the LIVE tick in `server/services/rtb-retirement-ask.ts`. They are different instruments, not only different windows.** Positive control below: 468 of 469 symbols have rows in every session hour-label; the one that does not is unclassified (A2 point 3). **Citations in the quote, corrected:** `:56` and `:67-70` are lines of `B_ENTRY_GATE_P7_XSTOCK_WEEK_READ.md`; the index comment is at `server/asset_classes/xstock_spot/price-liveness.ts:130-131`. |
| 4 | "**An absolute cut with a reported dead band, not a median split of the arrivals.** A rank split moves the group definition every read (no two reads comparable) and makes separation near-automatic. So: busy = key ≥ X, thin = key ≤ Y, X > Y, same X and Y every read, and everything between reported ungraded. The dead band is the anti-fitting device that replaces "half of each registered list" — a borderline name can't be pushed either way to make a leg pass." | A2 point 4: busy = moves ≥ **323** per real session-hour, thin = moves ≤ **81**, same every read; between is ungraded. |
| 5 | "**Disclose the key's distribution, and the re-sort.** Set X and Y off the key's universe-wide distribution (seeing the key is not seeing the answer; the answer is overnight priced share) and publish it. Then, before the first read: **state which of the Nov-5 24 the frozen key re-sorts, and in which direction.** If it moves PLTR / MSFT / META from busy to thin, that is exactly how this rework could launder the Dec 1 contradictions, and it has to be visible up front. Cheap — the key is frozen and the names are known." | Distribution and re-sort below. X and Y were set near the universe's 80th and 20th points; the cut is absolute, so they are stated as numbers, not as percentiles. PLTR, MSFT and META all **stay busy**. No registered name crosses between busy and thin. |
| 6 | "**Nov 5 is retired as the scored criterion and kept as a recorded subset.** Dec 1 stays UNSCORED with its covered evidence as recorded, and my outcome-(2) disposition stands: seed holds at 300,000 ms, no row rewrite. The new groups **may not re-grade Dec 1.** Each read still reports the 24 as a named subset where covered, so the registration isn't silently dropped. KD-125 wants an explicit amend-or-retire — put it to Kyle in those words: *retire the lists, keep the floor and the thresholds.*" | A1 point 4 and A2 point 7; the ask to Kyle is in those words. |
| 7 | "**Minimum scored members per group as an absolute count**, not a fraction of a fixed list — and note the problem it was invented for mostly dissolves, since the sample is now *defined* as the symbols that had passes, so "15 of 24 at zero" can't recur. Keep the three-read UNDERPOWERED-TERMINAL exit as a backstop but stop leaning on it; the `#1222` OBJ-6 exit stays as written. As a pre-registration input, report the realized arrival census for the already-closed Nov 24 – Dec 1 span: how many distinct xStocks cleared ≥20 overnight passes. That says whether the minimum is feasible, and it comes off a frozen span, so it can't be fitted forward." | A2 point 5: **10 scored members per group.** Census: 279 cleared ≥20 on the Dec 1 span; under the cut, 79 busy and 32 thin. Both exits kept, A2 point 8. |
| 8 | "**Outcome thresholds unchanged** — busy each ≥50 %, thin each ≤20 %, separation ≥20 pp on group medians, share = raw priced / raw total in eligible hours. Nothing about the limit itself moves." | A2 point 6, unchanged. |

**Follow-up (msg `1577358301488873474`):** the predictive-validity leg is the section below it; the timing is stated in its own section; the population change is its own amendment (A1), and the key is the membership function of A2.

## Ask (A) — two amendments, for Kyle's ruling in one breath: *retire the lists, keep the floor and the thresholds*

### A1 — POPULATION change: score every xStock with 20+ overnight passes
1. The scored set for a read is **every xStock with at least 20 raw total passes** in the span's 77 eligible hours (21:00–07:00Z labels). Floor as registered (`B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:24`).
2. An xStock with 1–19 passes is reported UNDERPOWERED by name, with its count, and not scored.
3. The registered lists of 2026-11-05 (group 2: 10 names, group 3: 14 names) are **retired as the scored criterion**.
4. They are **kept as a recorded subset**: every read reports each of the 24 that is covered, with its share and its group under the frozen key.

### A2 — the membership function and the rules around it
1. **The key** is the number of changes in `last` per US session-hour, read from `xstock_spot_ticker_snap` between 14:30 and 21:00Z. It is a daytime quantity only. Overnight ticks, overnight spread, ask size and mark age play no part in it, because those are what "priced" is made of.
   - **The denominator is real session-hours:** 6.5 per full session (14:30–21:00Z). The provisional window is 26 hours; the binding window (five sessions) is 32.5. The data is grouped into 7 hour-labels per session (14Z to 20Z, the first a half hour); a label is a bucket, never the divisor.
   - **The snapshot throttle is part of the key.** The writer keeps at most one row per symbol per `passive_archive.b74_ticker_snapshot_min_interval_ms`. The value in force is recorded beside the table's commit ref, with its source. **A change to that throttle invalidates the frozen cut**, because it rescales every key while X and Y stay put; the table is then recomputed and re-published before the next span, never during one.
2. **The key table** covers every xStock in the snapshot store over the key window. It is frozen and committed, with its commit ref, before the span it governs opens.
3. **Unclassified:** a symbol is UNCLASSIFIED, unscored and never placed in a group when either:
   - it has no row in the table (for example, it joined the universe after the freeze); or
   - **its key was not measured:** it has no snapshot rows in one or more hour-labels of the key window (28 labels on the provisional window; 5 sessions × 7 = 35 on the binding one, where the every-label test is strictly harder and not yet tested: 1 of 469 failed it at 28), or it has fewer moves than the window has session-hours (under 26 on the provisional window, under 33 on the binding one).
   - Why: rows measure the feed's presence in session; moves measure activity on top of it. A symbol dark by day would otherwise default into thin, the group that predicts "unpriced overnight", and darkness by day and unpricedness by night can be the same missing feed. That is the one way a daytime key could build in the answer. Below one move per session-hour the rate is a few isolated events, not a measurement.
   - Each read reports the unclassified count by name and by reason. If it is large, the key window is too old and the table is refreshed before the next span, not during one.
4. **The cut:** busy is a key of **323 or more**; thin is a key of **81 or less**. These numbers are the same for every read. A scored symbol between them is in the dead band; it is reported with its share and is not graded.
5. **The minimum:** prediction 4 (separation) is scored only when each group has at least **10 scored members**. Below that, prediction 4 is UNDERPOWERED for that read.
6. **The thresholds are unchanged:** each busy member at least 50% priced; each thin member at most 20%; separation of at least 20 points on group medians. The share is raw priced passes over raw total passes in the eligible hours. The registered sensitivity check for priced retirements stays.
7. **No re-grading:** these groups may not re-grade the Dec 1 read. It stays UNSCORED with its covered evidence as recorded. Langston's outcome-(2) disposition stands: the seed holds at 300,000 ms, with no row rewrite.
8. **Unchanged from r3:** the coverage checks (checklist items 1–3), the reviewer disposition of a covered contradiction, and the seed staying in force pending it. The residual closes when a read scores predictions 2, 3 and 4 and the reviewer disposes of the result. Both exits stay as backstops:
   - after three further reads where predictions 2 and 3 score and prediction 4 is UNDERPOWERED, it is UNDERPOWERED-TERMINAL;
   - the residual closes when `#1222` OBJ-6 replaces the seed (`B_PRICE_FEED_COVERAGE_SCOPE.md:46`).
   The read counter advances only on reads where predictions 2 and 3 score.

## The key, disclosed (provisional window; the binding table comes later)
**Provisional window:** US sessions on 2026-11-23, 24, 25 and 30, 14:30–21:00Z, which is **26 real session-hours** (28 hour-labels). r4 divided by the 28 labels; r5 divides by the 26 hours. That rescales every key by 28/26 and the cut with it, from 300/75 to 323/81. **No symbol changes group:** checked on all 469 at those exact integers. Nov 26 was the Thanksgiving holiday and is excluded. Nov 27 was a half-day and is not used.
- This window overlaps the Dec 1 read's span, which is why it is used **only to set X and Y and to run the checks below**.
- The table that binds a read is computed later, from other sessions (see Timing).
- Full per-symbol table: `B_ENTRY_GATE_P7_KEY_PROVISIONAL_TABLE.tsv`, beside this file.

**Universe distribution, 469 symbols** (moves per real session-hour: the minimum, then the sorted value at position ⌊p·469⌋ for p = 0.1 to 0.9, then the maximum): 0.0 · 55.7 · 79.9 · 115.1 · 138.8 · 171.4 · 213.3 · 266.7 · 323.1 · 460.6 · 860.0.
- **The minimum is a real symbol:** KRAQ/USD, 1 move, with rows in 23 of the 28 hour-labels. Under A2 point 3 it is **unclassified**, not thin. It had 0 overnight passes on Dec 1, so no Dec 1 count changes because of it.
- **Positive control:** the other 468 have rows in all 28 hour-labels. The lowest of them, TBLL/USD, has 51 moves; the next are VIDA 64, AMBR 133 and STRK 136. All clear the 26-move minimum.
- X = 323 and Y = 81 are the r4 cut converted to real hours. They sit near the 80th and 20th points, but the cut is **absolute**: the same number every read, whatever the distribution does.
- **The ceiling, disclosed:** the throttle in force is 4,000 ms (`passive_archive.b74_ticker_snapshot_min_interval_ms` = 4000 in staging `module_constants`, read 2026-12-01; also recorded at `1-system-manual/pm/decisions/2026-11-05_xstock-freshness-condition.md:15`). So the key cannot exceed 900 per hour. MU/USD sits at 860, 96% of it, so the top of the busy group is compressed. X is 36% of the ceiling, so compression cannot move a symbol across it.
- `1-system-manual/CURRENT_SETTINGS_REGISTRY.md:301` still shows 1000 and is stale; the binding-table commit corrects it.

**What I looked at, and what I did not.** Before choosing the key I looked at its distribution, at the re-sort of the registered 24, and at the validity leg below. Item 5 and the follow-up required all three. **I did not compute any symbol's overnight priced share against any candidate key.** Priced share is the outcome, and it has not been joined to the key.

**Rejected alternative: median daytime spread** (in-session, the median of hourly medians of `10000·(ask−bid)/mid`). It was rejected on item 5 and on the validity leg, without reference to the outcome:
- It measures how cheap a symbol is to trade, not how active it is. Six names registered as **thin** (PPL, DUK, EXC, FE, KDP, EWQ) fall at or under 3 bps, so they would land in **busy**. COIN would move from busy to thin.
- It does not order overnight passes: Spearman −0.049 across the universe, and −0.006 among arrivals.
- Its column is kept in the TSV.

**Re-sort of the Nov-5 24 under the move key** (moves per real session-hour, then the group):

| registered | busy (≥323) | dead band | thin (≤81) |
|---|---|---|---|
| group 2 (busy) | AMZN 772 · MSFT 738 · META 637 · AVGO 757 · NFLX 531 · PLTR 533 · MSTR 595 · MU 860 | COST 213 · COIN 321 | — |
| group 3 (thin) | — | KMB 148 · PPL 152 · DUK 198 · EXC 234 · FE 143 · CBOE 81.5 · ROP 84 · KDP 303 · A 126 · T 272 | ESS 40 · BALL 77 · PPLT 57 · EWQ 45 |

- **No registered name crosses from busy to thin, or the other way.**
- **PLTR, MSFT and META stay busy**, so the Dec 1 contradictions are not laundered.
- The key moves 12 names into the dead band, where they are not graded:
  - 2 from group 2: COST and COIN;
  - 10 from group 3: KMB, PPL, DUK, EXC, FE, CBOE, ROP, A and T, plus KDP (303).
- That is the dead band working as designed: those names do not sit clearly on either side of the cut.
- Values are rounded to whole numbers except where a name sits within rounding distance of a cut: CBOE is 81.5, half a point above the thin edge, and the grouping runs on the unrounded key.

## Predictive validity — does the daytime key order overnight passes?
Langston's sentence, verbatim: **"Overnight passes for a named symbol exist only while one of its signals sits in the RTB queue, which this read does not control."**

| population | measure | result |
|---|---|---|
| universe, 469, Dec 1 span (zeros included; rank figures, unchanged by the rescale) | Spearman, moves vs total overnight passes | **+0.286** |
| universe by moves quintile, Dec 1 span | share with ≥20 passes | 32/93 · 49/94 · 57/94 · 62/94 · 79/94 (monotonic) |
| universe by moves quintile, Dec 1 span | median total passes (mean of the two middle values for an even count) | 0 · 70 · 329 · 328.5 · 449 |
| arrivals with ≥20 only, 279, Dec 1 span | Spearman, moves vs total | **−0.113** |
| registered 24, Dec 1 span | Spearman, moves vs total | +0.097 |
| registered 24, Nov 23–25 span | Spearman, moves vs total | +0.101 |

**Reading:**
- The key orders **whether** a symbol reaches the pool: 84.0% of the busy group arrive (79 of 94), against 34.4% of the thin group (32 of 93).
- It does not order **how many passes** a symbol collects once it is there. The RTB queue sets that, and this read does not control it.
- So busy and thin are not noise for who gets graded. The depth of each graded symbol's sample stays outside the key.
- **The two end quintiles are the groups themselves, not separate evidence.** The busy group is exactly the top quintile. The thin group differs from the bottom quintile by one symbol each way: PSA/USD is in thin, and KRAQ/USD is in the bottom quintile. Both had 0 passes, so the ≥20 count is identical by construction. So 79/94 and 32/93 in the quintile row are the same sets as the 84.0% and 34.4% above. Only the interior quintiles (49, 57 and 62 of 94) show that the cut did not set the result.
- **This is contemporaneous, not forward.** The key window (Nov 23, 24, 25 and 30) and the outcome span (Nov 24 21Z → Dec 1 08Z) fall in the same calendar week. The binding table (Dec 1–7) grades the week after it (Dec 8 21Z → Dec 15 08Z). As with the minimum below, no second universe-wide draw exists to test the forward case.
- **Share graded:** the amend grades 111 of the 279 arrivals with ≥20 passes (79 busy + 32 thin). The other 168 sit in the dead band. The old test graded none.

**Population limits:**
- The Nov 23–25 row covers the 24 named symbols only, with totals from `B_ENTRY_GATE_PROGRESS_REPORT.md:150`.
- My captured log for that span holds only the Nov 24 night, so no universe-wide row exists for Nov 23–25.

**Dead-band members** (168 arrivals on Dec 1) are listed by name in the TSV, where `group` = `dead` and `scored_ge20` = `y`. Median total passes across all symbols in each group (arrived or not): dead band 323, busy 449, thin 0. The one unclassified symbol, KRAQ/USD, had 0.

**Feasibility of the minimum (item 7), off the closed Dec 1 span:**
- busy: 79 scored members;
- thin: 32 scored members;
- dead band: 168, ungraded;
- unclassified arrivals: 0 (KRAQ/USD is unclassified and had no passes).

The minimum of 10 per group is set below both counts, and it was set with this one draw in view. **No second universe-wide draw exists to test it against.** The three-read backstop is what keeps a short span from becoming an open-ended wait.

## What Dec 1's covered evidence already shows (recorded, not scored, not re-graded)
Unchanged from r3: 17 covered symbols, eligible hours only.
- Group 3 holds on all 8 covered members (median 1.4%).
- Group 2 holds on 6 of 9. It is **contradicted on PLTR 27.6%, MSFT 30.8% and META 33.9%** (median 67.6%).
- Separation is 66.2 points.
- Detail: `B_ENTRY_GATE_PROGRESS_REPORT.md`, "Dec 1 read result".

**Reviewer disposition (Langston, msg `1577300206498746470`):** bug-taxonomy outcome (2), a scope decision. The seed stays at 300,000 ms. The thin-names cost statement stays a **hypothesis** until ask (B) exists.

## Timing — stated, per the follow-up
Kyle's ruling is not on paper at the time of writing (16:26Z, Dec 1). KD-125 forbids collecting under a replacement before the amend is ruled. So:
- **The Dec 8 read (`f054bf64`, span Dec 1 21:00Z → Dec 8 08:00Z) is a third read under the retired text:**
  - the all-24 gate applies;
  - it is unscored if short;
  - the 24's covered evidence is recorded as before.
- **The first scorable read under this amend** covers Dec 8 21:00Z → Dec 15 08:00Z. **Its verdict is around Dec 15.**
- **The binding key table** is computed from the five complete US sessions before that span: Dec 1, 2, 3, 4 and 7.
  - Its cut is X = 323 and Y = 81, as set above, on a 32.5-hour denominator, with the 33-move minimum.
  - It is committed, with its ref and the throttle value in force, before **Dec 8 21:00Z**, and only after Kyle's ruling is on paper.
  - The same commit corrects `CURRENT_SETTINGS_REGISTRY.md:301` (1000 → 4000) and refreshes the owner's justification on the declared-open `B-ENTRY-GATE` row of `GOVERNANCE_EXCEPTIONS.md`, because the first scorable verdict moves to about Dec 15.
  - That refresh does **not** clear the open-batch age alert, and no wording can: the checker compares now against the row's open-since date (`scripts/governance-checker/poller.mjs:322`). The alert clears only at close, by retiring the row to `open-retired`, pushing, and then resolving by hand. The tiering precedent at `GOVERNANCE_EXCEPTIONS.md:55` gives the same order.
  - Write the re-justification date as a bare date. The checker takes the first full timestamp in the cell as the open-since date (`poller.mjs:718`, `:780`). A full timestamp placed ahead of the open-since date would silently restart the 7-day backstop.
- If the ruling is later than that, the first scorable span moves out one week. Nothing is collected under the amend before the ruling.
- **Scheduled carriers.** The Dec 8 read alert `f054bf64` does not recur, and this batch already lost weekly reads to a non-recurring manual chain (`#1074`). So both later steps are armed as staging alerts:
  - `a4d958c9` (dedupe `b-entry-gate-p7-binding-key-table`), fires Dec 8 09:00Z: commit the binding key table before 21:00Z, or re-date if Kyle has not ruled;
  - `7170a7d9` (dedupe `b-entry-gate-p7-first-scorable-verdict`), fires Dec 15 12:00Z: the first scorable read and its verdict.

**Re-read status:** Langston independently re-derived r4's numbers from the committed TSV (msg `1577362936660238398`). **NOT RE-READ:** the numbers new in r5 — the real-hour rescale (deciles, the 323/81 cut and its zero-change check, the re-sort values), the quintile medians on the conventional median, the thin arrival share 34.4%, and the low tail (KRAQ, TBLL, VIDA, AMBR, STRK). The regenerated TSV carries total moves and hour-labels observed per symbol, so all of them can be recomputed from it.

## Ask (B) — record WHY each xStock pass was unpriced, per symbol
- **The gap.** The hourly record keeps only priced or unpriced for each symbol (`server/core/rtb/ready_to_buy_service.ts:1365-1383`). The refusal counter beside it keeps the reason but no symbol (`:1385-1388`; its key is built at `:1386`). So no read can say why PLTR, MSFT or META went unpriced overnight.
- **Why it decides something.** Which side a refusal falls on decides whether the cost is ours to fix. Every reason the ask path can produce, as labelled at `server/services/rtb-retirement-ask.ts` at the ref:

| side | reason | where it is produced |
|---|---|---|
| ours | `xstock_no_tick` | `:59` |
| ours | `xstock_cold_mark` | `:60` |
| ours | `xstock_stale` | `:76` |
| ours | `xstock_yardstick_under_window`, `xstock_yardstick_read_failed` | `:80`, bases from `server/asset_classes/xstock_spot/entry-spread-plausibility.ts:35-36,60,63` |
| ours | `read_error` | `:90`; the record keeps the bare label, never the error text |
| ours | `class_unresolved` | `:45` |
| ours | `class_unsupported` | `:87` |
| ours | `ask_not_supplied` | the default at `server/core/rtb/ready_to_buy_service.ts:1054` |
| venue | `xstock_not_two_sided` | `:62` |
| venue | `xstock_ask_qty_absent` | `:63` |
| venue | `xstock_implausible_spread` | `:82` |

  (`crypto_*` at `:52` is the other class and never appears on an xStock pass.)
- **The change.** Carry `_rpAsk.reason` (`:1079-1080`) into the hourly per-symbol record, with `read_error:<text>` bucketed to `read_error`. The split between our side and the venue's side is made at read time, not built into the record.
- **Not already covered.** Searched at `origin/migration/aws-supabase`:
  - all six `B_PRICE_FEED_COVERAGE_*` files and `RUNNING_ISSUES.md`;
  - `#1222` OBJ-7 counts refusals per class and per checkpoint, not per symbol.
- **Status.** A proposal for Kyle's list; nobody has placed it. Ask (A) reads still score predictions 2–4 without it, but cannot say why a contradicted symbol was refused.
