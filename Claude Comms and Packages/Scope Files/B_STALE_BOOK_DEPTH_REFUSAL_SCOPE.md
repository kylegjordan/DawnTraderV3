# B-STALE-BOOK-DEPTH-REFUSAL — SCOPE (Step 1)

change-class: architecture

| field | value |
|---|---|
| batch | `B-STALE-BOOK-DEPTH-REFUSAL` (`#1085`) |
| owner | ANALYST Claude (CC-C) · reviewer Langston |
| placement | `SPRINT_TO_LIVE_PLAN.md` §4 line 61 (part 2, item 6, Kyle 2026-10-07) and §5 row **8b**, after row 8a (`B-OPEN-REFUSAL-DURABLE-ROW`, `#1083`), its pair. `MASTER_PLAN` item 5 runs 8 → 8a → 8b → 8c. Started while 8a waits on its deploy slot (KD-75). |
| why architecture | **r2:** increment 1 (OBJ-1, OBJ-2) adds three recorded terms to the fill depth gate's refusal in the open path (`depth-source.ts`) and to row 8a's durable row, which the System Impact Map and System Manual describe; increment 2 (OBJ-3) may change how that gate decides a book is stale (`warmth_max_age_ms`, 5000 ms crypto / 15000 ms xStock). The class stays `architecture` for both increments, declared now, so no downward re-declaration happens at close (`#1245`). |
| increments | **1:** OBJ-1 (no deploy) then OBJ-2 (rides 8a's deploy). **2:** OBJ-3, with its own Step 1 and Step 2, opened only after OBJ-1's table exists (Langston, scope review r1, 1581678674086723676). |
| method | `EDGE_FINDING_METHOD.md` Revision 4 (KD-184/KD-209) and `STUDY_FRAMEWORK.md`; the `edge-finding-method` skill was loaded for this scope (rule 31) |
| intent record | none in `1-system-manual/pm/INTENT_REGISTER.md` for this batch. The intent below is `#1085`'s question as Langston put it, placed on Kyle's list 2026-10-07. PM may add a register entry; nothing here depends on one. |
| status | STEP 1 of 11 — r2 (sent back r1 1581678674086723676; four findings answered, §8) |

## 0. What this batch is for

When the fill depth gate refuses an open as `stale_book`, it is saying "our copy of the order book is too old to trust". `#1085` asks which of two things each refusal is: **(1) a defect** — our cache should have been fresher and we lost a trade for nothing — or **(2) a correct refusal** of a book we genuinely cannot trust. It cannot sit inside a graded paper window until that is ruled (`#1085`, Langston, 2026-09-28).

Done means: every `stale_book` refusal in the measured reach is attributed to a cause; any cause that is a defect gets a named fix (r1 credited the hours-old group to an existing fix; §3 shows that credit does not hold); and, in increment 2, the gate tells "quiet but alive" apart from "dead", using the three-term staleness rule, so it neither passes a dead book nor refuses a quiet live one without trying to recover it.

## 1. Architectural read (1.a)

| source | what it says that bounds this batch |
|---|---|
| System Manual lines 966-972 | the fill depth gate: an open needs a warm book — exists, younger than `warmth_max_age_ms`, at least `min_levels` valid levels on the side we take. A non-warm book is a loud block. |
| System Manual line 724 | book trust (`#1220`): a book whose checksum has not verified is withheld from decisions. |
| System Impact Map line 369 | `depth-source.ts` feeders (the Kraken WebSocket adapter for crypto, the xStock book rows plus the tick for xStock) and its one consumer, the ActiveExecutionEngine open path. |
| System Impact Map lines 84, 1162, 1164 | the Kraken WebSocket adapter's subscription state and the RTB queue that drives which symbols are subscribed. |

**The gate today, at the ref** (`server/services/execution/depth-source.ts`): `assessWarmth` (`:346-361`) returns `stale_book` when `snap.ageMs > config.warmthMaxAgeMs` (`:352-353`). For crypto, `ageMs` is the time since the adapter last changed that symbol's book. For xStock it is the larger of the book row's age and the tick's age (`:94-95`, from `72e7f35f6`, `#1222` increment 0). The refusal is recorded by `recordDepthGateBlock` (`:367`) and logged as `[DEPTH_GATE_BLOCK:paper] <SYM> (<class>) stale_book age=<n>ms><limit>ms` to the error stream.

**The one thing the gate cannot see:** Kraken's book channel sends a message only when the book changes. A book that has not changed for 10 s may be quiet and correct, or its subscription may be dead. Age alone cannot tell these apart.

## 2. Provenance read (1.b)

Tier 1 = behaviour this batch may change. Tier 2 = read only.

| component | tier | introducing commit, verbatim intent | disposition |
|---|---|---|---|
| `warmth_max_age_ms` and `assessWarmth` | 1 | `b74526dc3` / `4df898907` (2026-06-16), the fill depth gate: a stale book is refused rather than filled against. | in scope: the definition may change (objective 3) |
| xStock 15 s limit | 1 | `4b774e1fe` / `d66c856e7` (2026-07-08), xStock books update less often, so a longer limit. | in scope: the same question per class |
| xStock age = max(row, tick) | 1 | `72e7f35f6` (2026-11-11, `#1222` increment 0). | read; objective 2 records the two parts separately so the larger one can be named |
| book trust | 2 | `725a7f3f5` (`#1220`), checksum-unverified books withheld. | read only, no change |
| open-positions-only resubscribe after a reconnect | 2 | `git log -S'i8cResubscribeAllOpenPositions();'` gives `bcbea1896` (2026-05-07, "B78.1 — DI inversion…"), earliest in that range; the true origin may be older, from before the file moved. INFERRED-FROM-CODE: it protected open positions' exit prices after a reconnect; RTB-queued symbols were not considered. | already fixed by `b9205dcbb` (below) — cite and close (objective 4) |
| subscription intent survives every reconnect | 2 | `b9205dcbb` (2026-11-22), *"B-PRICE-FEED-COVERAGE Step 3 OBJ-5: subscription intent survives every reconnect path (#1222)"*; *"THE DEFECT (F-3): the crypto adapter's reconnect branch re-subscribed open positions only, so a symbol the RTB had queued and Kraken had ACKed was lost on every reconnect … Nothing retried it."* Deployed to staging in `e3a96a8126f0280a9568bb1823b9210783f0afe0`, reset at 2026-11-24 00:02:41Z (staging git reflog). | CC-B's (`#1222`), live. This batch relies on it and does not change it. |

**Duplicate and ledger check.** `#1085` is the only open item on this question. `#1083` (row 8a) makes each open refusal a durable row; this batch rides that row and does not duplicate it. `#994` / row `3b.f-c` (exit freshness, CC-C) carries the same three-term rule for the exit side; this batch applies it to the open side and changes nothing on exits. `#1222` (CC-B) owns the adapter's subscription logic.

## 3. The evidence (measured 2026-12-12/13, CC-C)

**Instrument and reach.** Every `DEPTH_GATE_BLOCK` line is `console.warn`, so it lands in the error stream. The archived error stream reaches 2026-11-13 07:30:03 → 2026-12-11 23:52:58 plus the live file (an archive named D+1 holds day D). The out stream, which holds the adapter's ordinary close and reconnect lines, reaches back only to about 12-06.

**Census, whole reach, 303 lines:**

| class | reason | count |
|---|---|---|
| crypto | stale_book | 25 |
| crypto | thin_book | 3 |
| crypto | no_book | 1 |
| xStock | venue_transition_pause | 168 |
| xStock | stale_book | 70 |
| xStock | hollow_book | 36 |

Only the two `stale_book` rows are this batch's. `thin_book`, `no_book`, `hollow_book` and `venue_transition_pause` are other reasons with other owners and are out of scope.

**Crypto, split at the OBJ-5 deploy (2026-11-24 00:02:41Z):**

| period | opens (`closed_trades` by `opened_at`) | stale_book | other depth refusals | stale ages |
|---|---|---|---|---|
| 11-13 07:30 → 11-24 00:02 | 107 | 17 | 4 (QCAD thin ×3, DOGE no_book) | **12 hours-old** (11-17 13:10 → 11-19 15:51: ATOM, PEAQ, SENT, TRUST ×2, INJ, VVV, XDC/USD, STX, XDC/USDC, USELESS, CHIP), plus 5.2 s, 10.4 s, 8.3 s, 5.2 s, 120 s |
| 11-24 00:02 → 12-12 | 83 (39 symbols) | 8 | 0 | all ≤ 35 s (LCX 35, 18, 11.5; CSPR 10.6; TEL 9.4; XTEN 10; Q 5.9, 5.1) |

**xStock stale_book ages (70):**

| period | < 30 s | 30 s - 2 m | 2 m - 1 h | ≥ 1 h | total | opens |
|---|---|---|---|---|---|---|
| before 11-24 | 6 | 5 | 15 | 6 | 32 | 279 |
| from 11-24 | 11 | 26 | 1 | 0 | 38 | 351 (194 symbols) |

From 11-24 the median age is 42 s (AMAT 18 s low, RBLX 158 s high). They spread across the day (UTC hours 00-14 and 21-23) and across symbols (RBLX 3, FFIV 3, no symbol above 3).

**PREVIOUSLY STATED** (`#1085`, 2026-09-28/29): crypto `stale_book` 314 against 114 crypto opens over 14 days; 49 of 67 in one week on UAI/USD at 7.8-12.0 s. **NOW:** crypto `stale_book` 25 against 190 crypto opens over about 28.7 days; 8 against 83 since the OBJ-5 deploy; no UAI line. **REASON:** a different window; the September shape (one quiet symbol re-tried every 30 s) is absent, and the hours-old shape ended with OBJ-5. The hours-old count is 12, not the 11 I first wrote in my notes.

**Candidate causes for the hours-old crypto group:**

| candidate | test | result |
|---|---|---|
| (a) subscription withheld or dropped by book trust | `BOOK_SUB_WITHHELD` lines in the error stream, 11-16 → 11-20 | none; the instrument holds such lines (one on 11-26 14:57:44) |
| (b) Kraken rejected the subscription | subscribe error lines, same days | none |
| (c) unsubscribed when a position closed | closes within ±10 min of each freeze time (`q8b12`) | **refuted**: zero |
| (d) a reconnect re-subscribed open positions only, and kept the old book (F-3) | nearest logged reconnect to each freeze instant. The error archives for 11-16 → 11-20 hold **45** `[B74][crypto-spot][shardN] reconnecting in` / `forcing reconnect` lines at **42** distinct instants (re-derived 12-13; Langston measured the same), including six `no data frame for > 120000 ms` lines on 11-17 | **not leading — non-coincidence.** The nearest logged reconnect is ≥ 8.7 min from the freeze instant in 11 of 12; the two clusters that carried (d) are the furthest (INJ + STX 03:14:25-26 → −141.2 min; SENT + XDC/USDC + XDC/USD 08:43:15-17 → +8.7 min); only TRUST's second refusal is close (+40 s). Consistent with: 12 of 12 had no paper open position at the freeze instant (Langston, `closed_trades` + `active_open_positions`) — true of any non-position symbol, so it does not discriminate. Bounded: server-initiated closes log to the out stream only, which no longer reaches those days, so this is non-coincidence with the logged subset, not refutation. |
| (e) the venue stopped one symbol's book channel while the socket stayed alive | no symbol-level instrument exists for those days | **open — the shape now points here.** This is the "old book, feed alive" cell OBJ-3 exists for, and `b9205dcbb` would not fix it. |

**The hours-old group ended well before OBJ-5, so "none since the fix" cannot credit the fix.** Crypto paper opens from `closed_trades` by `opened_at` (re-derived 12-13): group window 11-17 01:54 → 11-19 15:51 (2.6 days) **19 opens / 12 hours-old refusals**; gap window 11-19 15:51 → 11-24 00:02 (4.3 days, before the fix) **55 opens / 0**; after the fix to 12-13 **86 opens / 0**. The shape vanished 4.3 days, and 2.9× the group window's opens, before `b9205dcbb` deployed. Staging restarted six times between 11-20 00:03Z and 11-21 05:08Z; a restart clears every book — NOT RE-READ, and it is after the group ended, so it cannot be what ended it.

**The "hours-old" partition is > 30 minutes.** It splits the 25 crypto lines into exactly 12 (11 of them ≥ 1 h; TRUST 11-19 15:51:28 is 36.6 min) and 13 short. The r1 cut of > 2 minutes was wrong: QCAD/USD 11-20 23:32:02 at 120,111 ms also clears it.

`REVIEWER: claim-only · what other states are consistent · unsubscribe-at-close unproven; alternatives a) withheld/dropped sub b) Kraken reject c) reconnect-no-resub (F-3) d) freeze without close; stop unattributed · re-derived y (DB check q8b12)`

## 4. Objectives

### OBJ-1 — Attribute every stale_book refusal to a cause, in a committed table
Each refusal in the reach gets one class: **old book, feed alive**, **old book, feed dead**, **subscription loss at a logged reconnect** (a reconnect line within a window registered in the script before it is run), or **unattributed**. Feed alive/dead uses term 3 below, read from the error and out streams where they reach. **The 12 hours-old crypto refusals (> 30 min) take whatever class this evidence supports, and `unattributed` where it supports none** — r1's OBJ-4 is folded in here and no longer declares a cause (§3).
**PROOF:** instrument = a committed script over the archived error stream plus `dt-sql` reads, run on staging; PASS = every line in the reach has exactly one class and the table's row count equals the census (25 crypto + 70 xStock, plus any new lines to the read date); FAIL = any line without a class, or a count mismatch.

### OBJ-2 — Record the three terms at the moment of every refusal
On each `stale_book` refusal, record: **(term 1)** the book's age, and for xStock its row age and tick age separately; **(term 2)** that symbol's own expected gap between book updates, from its recent update history; **(term 3)** feed liveness as the number of distinct symbols whose books changed in the last few seconds, never the time of the last message (one chatty symbol must not keep the feed looking alive). Carried on row 8a's durable refusal row, not a new table.
**PROOF:** instrument = a unit test with a fake adapter (quiet-alive symbol, dead symbol, dead feed) plus, after deploy, a `dt-sql` read of the refusal rows; PASS = the test's three cases record the three terms correctly, and on staging every `stale_book` refusal row after the deploy carries all three; FAIL = any term missing or computed from recency.

### OBJ-3 — The gate uses the three cells (increment 2: its own Step 1 and Step 2, after OBJ-1's table)
| book (term 1 vs term 2) | feed (term 3) | the gate does |
|---|---|---|
| old | dead | refuse, and raise one whole-feed alert per outage |
| old | alive | **suspicion**: refuse this cycle, log it, and re-request that symbol's book so the next cycle can decide on fresh data. Never an automatic pass. |
| fresh for that symbol | either | the existing checks go on (levels, depth) |
"Old" is judged against the symbol's own expected gap (term 2) under a rule frozen before its test (§5). Until that rule passes its test, the current fixed limits stay as the floor: no book older than today's limit is passed.
**PROOF:** instrument = unit tests for each cell, plus after deploy the OBJ-2 rows and the open-refusal counts; PASS = each cell does what the table says in tests, and on staging a suspicion refusal is followed by a fresh book for that symbol within the registered time in at least the registered share of cases; FAIL = any automatic pass on an old book, any missing re-request, or the registered share not met.
**Carried into increment 2's Step 1, not decided here:** (i) **the re-request has no entry point today** — no book re-request call exists that the gate can reach, and the existing restorers know open positions only (`B_PRICE_FEED_COVERAGE_PRE_AUDIT.md:55`). Increment 2 either names a call reachable from the gate without changing adapter behaviour, or the recovery action is CC-B's (`#1222`) and goes to Kyle for a slot. (ii) Whether a re-request helps at all is what OBJ-1 measures (what the book did next), so the cell is designed after that table. (iii) The whole-feed alert's dedupe key is designed up front: a non-resolved row on a feed-wide key mutes the class for every symbol, so it is resolve-only, never acknowledged.

### OBJ-4 — withdrawn in r2, folded into OBJ-1
r1 cited `b9205dcbb` as the fix. §3 shows the group ended 4.3 days before that deploy and lines up with no logged reconnect, so the fix cannot be credited and OBJ-1 classes those 12 on the evidence. The script still reports the count of crypto `stale_book` refusals > 30 min after 2026-11-24 00:02:41Z (positive control: the same script returns exactly 12 before 11-20), as a measurement, not a closure.

## 5. Edge-finding method (KD-184, Revision 4)

**Step 1 — the decision.** Open or refuse at the fill depth gate, decided by the ActiveExecutionEngine on every open attempt, in paper mode now and live mode later. A **false pass** fills against a book that has moved: in paper the fill price is unrealistic (the test is fidelity to live trading), in live it is a real worse fill. A **false refusal** loses a trade the system chose as best; the cost is that trade's expected value and, for a symbol the RTB keeps re-promoting, repeated lost cycles. A false pass is the worse error, which is why "old + alive" never passes automatically.

**Step 2 — the cases.** One eligible case = one depth-gate evaluation of a crypto or xStock open (opens plus refusals). Since 11-24 to 12-12: crypto 91 (83 opens, 8 refusals), xStock 389 (351 opens, 38 refusals). Cases on one symbol in one quiet spell are linked, not independent, and are grouped. The refused cases have no outcome (nothing opened), so the pass/refuse outcome is measured by what the book did next (did a fresh book arrive, and how far had the price moved), not by trade P/L.

**Step 3 — what distinguishes the explanations.** Term 3 separates a dead feed from a quiet symbol; term 2 separates a quiet symbol from a dead subscription. Baseline: today's fixed limits.

**Step 4 — the model.** The candidate rule for "old" is a per-symbol limit from that symbol's own update gaps (for example a high percentile of its recent gaps, bounded below by today's limit). Training on history before the cut-off date, validation after it, final test on data recorded after the OBJ-2 deploy.

**Step 5 — the worthwhile gain.** Frozen at Step 2, before the final period opens: the minimum fall in false refusals that justifies the change, with zero tolerance for passing a book later shown dead.

**Step 6 — what the next cases teach.** Compare the frozen rule's calls with what each book did next, per class.

**Step 7 — what we do with it.** Keep, change, park or retire the per-symbol limit; if parked, the fixed limits stay.

**Prediction written first (exploratory, to be frozen at Step 2):** for crypto, most post-OBJ-5 `stale_book` refusals are "old + alive" on a quiet symbol and a re-requested book arrives within 5 s; for xStock, most refusals from 11-24 are driven by the tick age, not the book row's age.

**STUDY_FRAMEWORK plan record:** written in the Step-2 pre-audit (question, population and source, design and controls, measures and decision rules, run and recovery).

## 6. Out of scope
- the adapter's subscription logic (`#1222`, CC-B); exit-side freshness (`#994`, row `3b.f-c`);
- `thin_book`, `no_book`, `hollow_book`, `venue_transition_pause`;
- the main Dashboard and AI pages.

## 7. Dependencies and order
OBJ-1 needs no deploy and runs first. Row 8a must deploy before OBJ-2 can record anything (OBJ-2 writes onto its row). OBJ-3 is increment 2, opened after OBJ-1's table exists; its rule is frozen before its final test.

## 8. Self-review against the objects
- Counts re-derived from the error archives and `dt-sql` on 12-12/13; the census sums to 303.
- The OBJ-5 deploy time is read from the staging git reflog, not a document.
- Any claim not checked by a fresh reader is labelled NOT RE-READ.
- **r2 (Langston scope review r1, 1581678674086723676):** F-1 the candidate-(d) absence sentence replaced by the non-coincidence measurement, candidate (e) added; F-2 the hours-old cut moved to > 30 min; F-3 OBJ-4 folded into OBJ-1 with the gap-window measurement; F-4 OBJ-3 split into increment 2 with the missing re-request entry point carried. Reconnect counts (45 / 42), the > 30 min partition (12 / 13) and the window opens (19 / 55) re-derived 12-13.
