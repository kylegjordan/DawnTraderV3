# B-ENTRY-GATE (#1224) P7 — draft amend for Kyle: grade whatever reaches the RTB pool, not a fixed list

> **r4, CC-B, 2026-12-01.** Rework under Kyle's KD-143 ruling, relayed by PM: *"if we can't do it for all the X stocks that are out there, then we need to have a way of doing this for all of the X stocks that make it into the ready to buy pool."* Built to Langston's eight constraints (msg `1577356792403329138`, 16:12:47Z) and his follow-up (msg `1577358301488873474`). r1–r3 (the per-symbol floor on the registered 24, last text `261d57570`, Langston-confirmed `1577303255560622121`) are **superseded** by this text. No new plan row: this amends the open residual on `#1224` (KD-125: Kyle must explicitly amend or retire a historical criterion before data is collected under the criterion replacing it).

**This carries TWO asks for Kyle:** (A) change the criterion, in two amendments, below; (B) record the per-symbol refusal reason, unchanged from r3. **(B) is a proposal for Kyle's list, not a slot anyone has placed.**

**Kyle-facing line (Langston's wording, verbatim):** *"the old test asked about 24 names picked three weeks ago and kept failing because most of them never showed up; the new one grades whatever actually reaches the ready-to-buy pool, split into busy and thin by a measure of daytime activity we write down and publish before the week starts — so it can still come back wrong, it just can't come back empty."*

## The eight constraints, verbatim, each with how r4 meets it
| # | Langston (msg `1577356792403329138`, verbatim) | r4 |
|---|---|---|
| 1 | "**Sample = arrivals, not a list.** Scored set = every xStock with ≥20 raw passes in the span's 77 eligible hours. The ≥20 floor stays exactly as registered (`:24`) — that is the thin-data protection, and Kyle is not objecting to it. Below it: UNDERPOWERED by name, with its count." | Amendment A1. Floor 20 unchanged, cited to `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:24`. Census on the closed Dec 1 span: 293 xStocks had any overnight pass, 279 had ≥20. |
| 2 | "**Grouping key frozen as a whole-universe table, published before the span opens** — not a list of names, a per-symbol value for the entire tradable xStock universe, so whatever arrives is already classified. A symbol arriving with no frozen key (universe refresh after the freeze — `B-UNIVERSE-REFRESH-ACTS` is in flight) is **UNCLASSIFIED and unscored, never defaulted into a group**, and the unclassified arrival count is reported: if it is large, the key window is too old." | A2 points 2–3. The table covers every symbol in the snapshot store over the key window (469 on the provisional window). Provisional control: 293 of 293 Dec 1 arrivals had a key, 0 unclassified. |
| 3 | "**The key must be an in-session quantity, never an overnight one.** This is the load-bearing one. "Priced" *is* overnight mark freshness / two-sidedness / ask size / spread plausibility — so any key built from overnight ticks or overnight spread makes predictions 2–4 true by construction and the read measures nothing. An in-session key is safe, and the week read is the evidence: true session 16,862/16,866 = 100.0 % (`:56`), item 5 HOLDS with no group symbol under 90 % and none outside the groups dipping either (`:67-70`). In session essentially everything prices, so the key cannot entail the overnight outcome. `xstock_spot_ticker_snap` is the obvious carrier, indexed `(symbol, captured_at)` (`price-liveness.ts:131`) — name the column and show a positive control across the universe, don't assert availability." | A2 point 1. Column: `last` in `xstock_spot_ticker_snap`, US session hours 14:30–21:00Z only. Positive control below: 469 symbols, none of them at zero moves. |
| 4 | "**An absolute cut with a reported dead band, not a median split of the arrivals.** A rank split moves the group definition every read (no two reads comparable) and makes separation near-automatic. So: busy = key ≥ X, thin = key ≤ Y, X > Y, same X and Y every read, and everything between reported ungraded. The dead band is the anti-fitting device that replaces "half of each registered list" — a borderline name can't be pushed either way to make a leg pass." | A2 point 4: busy = moves ≥ **300** per session-hour, thin = moves ≤ **75**, same every read; between is ungraded. |
| 5 | "**Disclose the key's distribution, and the re-sort.** Set X and Y off the key's universe-wide distribution (seeing the key is not seeing the answer; the answer is overnight priced share) and publish it. Then, before the first read: **state which of the Nov-5 24 the frozen key re-sorts, and in which direction.** If it moves PLTR / MSFT / META from busy to thin, that is exactly how this rework could launder the Dec 1 contradictions, and it has to be visible up front. Cheap — the key is frozen and the names are known." | Distribution and re-sort below. X = the universe 80th percentile (300.0), Y ≈ the 20th (74.2, rounded to 75). PLTR, MSFT and META all **stay busy**. No registered name crosses between busy and thin. |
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
2. **The key table** covers every xStock in the snapshot store over the key window. It is frozen and committed, with its commit ref, before the span it governs opens.
3. **Unclassified:** an arrival with no row in the table is UNCLASSIFIED, unscored and never placed in a group. Each read reports the count. If it is large, the key window is too old and the table is refreshed before the next span, not during one.
4. **The cut:** busy is a key of **300 or more**; thin is a key of **75 or less**. These numbers are the same for every read. A scored symbol between them is in the dead band; it is reported with its share and is not graded.
5. **The minimum:** prediction 4 (separation) is scored only when each group has at least **10 scored members**. Below that, prediction 4 is UNDERPOWERED for that read.
6. **The thresholds are unchanged:** each busy member at least 50% priced; each thin member at most 20%; separation of at least 20 points on group medians. The share is raw priced passes over raw total passes in the eligible hours. The registered sensitivity check for priced retirements stays.
7. **No re-grading:** these groups may not re-grade the Dec 1 read. It stays UNSCORED with its covered evidence as recorded. Langston's outcome-(2) disposition stands: the seed holds at 300,000 ms, with no row rewrite.
8. **Unchanged from r3:** the coverage checks (checklist items 1–3), the reviewer disposition of a covered contradiction, and the seed staying in force pending it. The residual closes when a read scores predictions 2, 3 and 4 and the reviewer disposes of the result. Both exits stay as backstops:
   - after three further reads where predictions 2 and 3 score and prediction 4 is UNDERPOWERED, it is UNDERPOWERED-TERMINAL;
   - the residual closes when `#1222` OBJ-6 replaces the seed (`B_PRICE_FEED_COVERAGE_SCOPE.md:46`).
   The read counter advances only on reads where predictions 2 and 3 score.

## The key, disclosed (provisional window; the binding table comes later)
**Provisional window:** US sessions on 2026-11-23, 24, 25 and 30, 14:30–21:00Z, which is 28 session-hours. Nov 26 was the Thanksgiving holiday and is excluded. Nov 27 was a half-day and is not used.
- This window overlaps the Dec 1 read's span, which is why it is used **only to set X and Y and to run the checks below**.
- The table that binds a read is computed later, from other sessions (see Timing).
- Full per-symbol table: `B_ENTRY_GATE_P7_KEY_PROVISIONAL_TABLE.tsv`, beside this file.

**Universe distribution, 469 symbols** (moves per session-hour, minimum then deciles to the maximum): 0.0 · 51.7 · 74.2 · 106.9 · 128.9 · 159.2 · 198.0 · 247.6 · 300.0 · 427.7 · 798.6.
- The minimum shown as 0.0 is the first decile point after rounding. **No symbol has zero moves**, so every symbol has a key: this is the positive control.
- X = 300 is the 80th percentile. Y = 75 is the 20th percentile (74.2) rounded.
- **The ceiling, disclosed:** the snapshot writer keeps at most one row per symbol every 4 s (`passive_archive.b74_ticker_snapshot_min_interval_ms`). So the key cannot exceed about 900 per hour, and the top of the busy group is compressed against that limit. That limit is 3× the busy cut, so it cannot move a symbol across X.

**What I looked at, and what I did not.** Before choosing the key I looked at its distribution, at the re-sort of the registered 24, and at the validity leg below. Item 5 and the follow-up required all three. **I did not compute any symbol's overnight priced share against any candidate key.** Priced share is the outcome, and it has not been joined to the key.

**Rejected alternative: median daytime spread** (in-session, the median of hourly medians of `10000·(ask−bid)/mid`). It was rejected on item 5 and on the validity leg, without reference to the outcome:
- It measures how cheap a symbol is to trade, not how active it is. Six names registered as **thin** (PPL, DUK, EXC, FE, KDP, EWQ) fall at or under 3 bps, so they would land in **busy**. COIN would move from busy to thin.
- It does not order overnight passes: Spearman −0.049 across the universe, and −0.006 among arrivals.
- Its column is kept in the TSV.

**Re-sort of the Nov-5 24 under the move key** (moves per session-hour, then the group):

| registered | busy (≥300) | dead band | thin (≤75) |
|---|---|---|---|
| group 2 (busy) | AMZN 717 · MSFT 685 · META 591 · AVGO 703 · NFLX 493 · PLTR 495 · MSTR 552 · MU 799 | COST 198 · COIN 298 | — |
| group 3 (thin) | — | KMB 137 · PPL 142 · DUK 184 · EXC 217 · FE 132 · CBOE 76 · ROP 78 · KDP 281 · A 117 · T 253 | ESS 37 · BALL 72 · PPLT 53 · EWQ 41 |

- **No registered name crosses from busy to thin, or the other way.**
- **PLTR, MSFT and META stay busy**, so the Dec 1 contradictions are not laundered.
- The key moves 12 names into the dead band, where they are not graded:
  - 2 from group 2: COST and COIN;
  - 10 from group 3: KMB, PPL, DUK, EXC, FE, CBOE, ROP, A and T, plus KDP (281).
- That is the dead band working as designed: those names do not sit clearly on either side of the cut.

## Predictive validity — does the daytime key order overnight passes?
Langston's sentence, verbatim: **"Overnight passes for a named symbol exist only while one of its signals sits in the RTB queue, which this read does not control."**

| population | measure | result |
|---|---|---|
| universe, 469, Dec 1 span (zeros included) | Spearman, moves vs total overnight passes | **+0.286** |
| universe by moves quintile, Dec 1 span | share with ≥20 passes | 32/93 · 49/94 · 57/94 · 62/94 · 79/94 (monotonic) |
| universe by moves quintile, Dec 1 span | median total passes | 0 · 120 · 329 · 329 · 449 |
| arrivals with ≥20 only, 279, Dec 1 span | Spearman, moves vs total | **−0.113** |
| registered 24, Dec 1 span | Spearman, moves vs total | +0.097 |
| registered 24, Nov 23–25 span | Spearman, moves vs total | +0.101 |

**Reading:**
- The key orders **whether** a symbol reaches the pool: 84% of the busy group arrive, against 34% of the thin group.
- It does not order **how many passes** a symbol collects once it is there. The RTB queue sets that, and this read does not control it.
- So busy and thin are not noise for who gets graded. The depth of each graded symbol's sample stays outside the key.

**Population limits:**
- The Nov 23–25 row covers the 24 named symbols only, with totals from `B_ENTRY_GATE_PROGRESS_REPORT.md:150`.
- My captured log for that span holds only the Nov 24 night, so no universe-wide row exists for Nov 23–25.

**Dead-band members** (168 arrivals on Dec 1) are listed by name in the TSV, where `group` = `dead` and `scored_ge20` = `y`. Median total passes across all symbols in each group (arrived or not): dead band 323, busy 449, thin 0.

**Feasibility of the minimum (item 7), off the closed Dec 1 span:**
- busy: 79 scored members;
- thin: 32 scored members;
- dead band: 168, ungraded;
- unclassified: 0.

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
  - Its cut is X = 300 and Y = 75, as set above.
  - It is committed, with its ref, before **Dec 8 21:00Z**, and only after Kyle's ruling is on paper.
- If the ruling is later than that, the first scorable span moves out one week. Nothing is collected under the amend before the ruling.

**NOT RE-READ:** every number in this draft was computed once by CC-B from the scratch capture and has not been put to a fresh reader. The TSV lets anyone recompute the groups, the counts and the re-sort.

## Ask (B) — record WHY each xStock pass was unpriced, per symbol (unchanged from r3)
- **The gap.** The hourly record keeps only priced or unpriced for each symbol (`server/core/rtb/ready_to_buy_service.ts:1365-1383`). The refusal counter beside it keeps the reason but no symbol (`:1385-1388`; its key is built at `:1386`). So no read can say why PLTR, MSFT or META went unpriced overnight.
- **Why it decides something.** Which side a refusal falls on decides whether the cost is ours to fix:
  - our side, which we can fix: `xstock_no_tick`, `xstock_cold_mark`, `xstock_stale`;
  - the venue's side, which is the market: `xstock_ask_qty_absent`, `xstock_implausible_spread`.
- **The change.** Carry `_rpAsk.reason` (`:1079-1080`) into the hourly per-symbol record. Reasons as produced at `server/services/rtb-retirement-ask.ts:58-90`. The split between our side and the venue's side is made at read time, not built into the record.
- **Not already covered.** Searched at `origin/migration/aws-supabase`:
  - all six `B_PRICE_FEED_COVERAGE_*` files and `RUNNING_ISSUES.md`;
  - `#1222` OBJ-7 counts refusals per class and per checkpoint, not per symbol.
- **Status.** A proposal for Kyle's list; nobody has placed it. Ask (A) reads still score predictions 2–4 without it, but cannot say why a contradicted symbol was refused.
