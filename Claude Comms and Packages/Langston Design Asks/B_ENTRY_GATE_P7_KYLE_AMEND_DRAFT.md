# B-ENTRY-GATE (#1224) P7 — draft amend for Kyle: score the covered symbols, name the uncovered ones

> Drafted by CC-B on 2026-12-01 under Langston's ruling (msg `1577296872895291477`): *"Not a retire — an amend that splits thin-data protection from coverage."* r2 folds Langston's CHANGES-NEEDED (msg `1577300206498746470`): the citation, both coverage draws side by side, a terminal exit for point 6, and a second ask. Langston confirms the wording, then PM carries it to Kyle in plain language. No new plan row: this amends the open residual on `#1224` (KD-125: Kyle must explicitly amend or retire a historical criterion before data is collected under a criterion meant to replace it).

**This carries TWO asks for Kyle:** (A) amend the criterion, below; (B) add the per-symbol refusal reason to the hourly record, further below. **(B) is a proposal for Kyle's list, not a slot anyone has placed.**

## Why it is needed
- **The criterion being amended:** Dec 1 read checklist item 4 (`B_ENTRY_GATE_PROGRESS_REPORT.md`): *"If coverage is unresolved or any of the 24 symbols has fewer than 20 raw total passes, leave P7 unscored under #1224 and arm the next dated check."*
- **What it does in practice:** an xStock row is only passed overnight while it sits in the RTB queue, so a symbol's overnight pass count depends on queue occupancy, not on the market's hours. Two reads have now come back short. Nov 23–25 had 15 of 24 symbols at zero passes. Nov 24–Dec 1 had 7 of 24 at zero. Under the all-24 gate, one symbol that never enters the queue holds the whole residual open indefinitely. A wider span does not fix this; it is a different draw of the same occupancy.
- **The registered prediction already separates the two.** `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:24` reads: *"(Symbols with fewer than 20 overnight passes in the week are reported UNDERPOWERED, not scored.)"* The checklist's all-24 gate is stricter than the prediction it grades.

## Ask (A) — the amend (text for Kyle's ruling)
Applies from the **Dec 1 21:00Z – Dec 8 08:00Z read** (`f054bf64`) onward. The Dec 1 read stays recorded as UNSCORED, and is not rescored under this text.

1. **Per-symbol floor unchanged.** A named symbol is scored only if it has at least 20 raw total passes in the span's 77 eligible hours (21:00–07:00Z labels). A symbol below that is reported UNDERPOWERED by name, with its count, and is not scored.
2. **Predictions 2 and 3 are scored per covered symbol**, exactly as registered: group 2 each at least 50% priced, group 3 each at most 20% priced. The share is raw priced passes over raw total passes in the eligible hours. The registered sensitivity check for priced retirements stays as written.
3. **Prediction 4 (separation) is scored only if each group has enough covered members:** at least **5 of group 2's 10** and at least **7 of group 3's 14** (half of each group's registered list). Below that, prediction 4 is reported UNDERPOWERED for that read.
4. **Coverage checks (checklist items 1–3) are unchanged:** frozen span, rotation census, restart and missing-hour reconciliation, adjacent-record sensitivity. Unresolved coverage still leaves the read unscored.
5. **A covered contradiction goes to the reviewer**, as checklist item 4 already says. It is never averaged away by an uncovered symbol, and the 300,000 ms seed stays in force pending that disposition.
6. **The residual closes** when a read scores predictions 2, 3 and 4 under this text and the reviewer disposes of the result. **Terminal exit, counted in reads, not dates:** after **three** further reads in which predictions 2 and 3 score and prediction 4 is UNDERPOWERED, prediction 4 is reported **UNDERPOWERED-TERMINAL** and the residual closes on predictions 2 and 3 plus the class-level hour shape. It also closes if Kyle retires it instead.

**Why the terminal exit costs nothing on the seed.** The prediction's own fallback for a failed separation (`B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:22`) is that *"the seed is set from the class-level hour shape alone (one value for the class), not from any symbol list."* The 300,000 ms seed already is one value for the class. So closing without a scored separation leaves the seed exactly where it is; it only stops a thin group from holding the residual open forever, which is the same hold this amend removes for a thin symbol.

## Disclosed: the minimums were set with Dec 1 in view — and the only other draw fails them
| read | group 2 covered (minimum 5 of 10) | group 3 covered (minimum 7 of 14) |
|---|---|---|
| Nov 23–25 diagnostic | **4 of 10** — NFLX, PLTR, COIN, MU → **fails** | **5 of 14** — KMB, DUK, ROP, A, T → **fails** |
| Dec 1 read (Nov 24 21Z – Dec 1 08Z) | **9 of 10** — all but COST → clears | **8 of 14** — KMB, EXC, ESS, BALL, ROP, KDP, A, T → clears **by one symbol** |

These are the only two draws there are. The minimums are set at half of each registered list, not fitted to either row, and they apply only from the Dec 8 read onward, so Dec 1 is not scored by a rule written after it. **Kyle is approving a minimum that one of two observations met and one did not.** The terminal exit in point 6 is what keeps that from becoming an open-ended wait.

## What Dec 1's covered evidence already shows (recorded, not scored)
Eligible hours only, 17 covered symbols. Group 3 holds on all 8 covered members (median 1.4%). Group 2 holds on 6 of 9 and is **contradicted on PLTR 27.6%, MSFT 30.8% and META 33.9%** (median 67.6%). Separation is 66.2 points. Detail: `B_ENTRY_GATE_PROGRESS_REPORT.md`, "Dec 1 read result".
**Reviewer disposition (Langston, msg `1577300206498746470`):** bug-taxonomy outcome (2), working as designed but unaddressed — a scope decision, not a fix. The seed stays at 300,000 ms with no row rewrite. Prediction 4's *"the symbol story is wrong"* fork is not triggered: three memberships were wrong, not the direction. The seed's expected-cost statement (*"the overnight refusals land on thin names"*) stays a **hypothesis** until ask (B) exists.

## Ask (B) — record WHY each xStock pass was unpriced, per symbol
- **The gap.** The hourly record (`server/core/rtb/ready_to_buy_service.ts:1365-1383`) keeps, per symbol, only priced or unpriced. The refusal counter beside it (`:1384-1387`) keeps the reason but no symbol. So no read can say why PLTR, MSFT or META went unpriced overnight.
- **Why it decides something.** Prediction 2 is a claim about whether an ask is admissible. A refusal on our side (no mark yet, a mark too old) is a cost we could fix; a refusal on the venue's side (no size on the ask, a spread out of line with the symbol's own history) is the market, and a cost we accept. Which one those three names fail on decides which.
- **The change.** The reason is already in hand one line above the hourly tally (`_rpAsk.reason`, `:1079-1080`). Carry it into the hourly per-symbol record. The admission check returns these reasons for xStock (`server/services/rtb-retirement-ask.ts:58-90`): `xstock_no_tick`, `xstock_cold_mark`, `xstock_not_two_sided`, `xstock_ask_qty_absent`, `xstock_stale`, `xstock_yardstick_<basis>`, `xstock_implausible_spread`, and `read_error:<message>`. The our-side / venue-side split is made at read time from those, not built into the record.
- **Not already covered.** `#1222` B-PRICE-FEED-COVERAGE increment 0 does not record this. Searched at `origin/migration/aws-supabase`: all six `B_PRICE_FEED_COVERAGE_*` files under `Scope Files/` (scope, pre-audit, method, age census, seam census, live constants) and `RUNNING_ISSUES.md`. Those files name `xstock_cold_mark` only as the existing admission template (pre-audit A0-5) and in the exit-mark age census rows; none carries a per-symbol refusal reason on the RTB refresh. Repo-wide, the four Langston-named reasons appear in server code only at `rtb-retirement-ask.ts:60,:63,:76,:82`, where they are produced.
- **Status.** A proposal for Kyle's list. Nobody has placed it. Until it ships, ask (A)'s reads still score predictions 2–4; they just cannot say why a contradicted symbol was refused.

## Timing
The Dec 8 read's span opens **Dec 1 21:00Z**. For the amend to bind that read prospectively, Kyle's ruling needs to land before then. If it lands later, the Dec 8 read is graded under whatever text stood at 21:00Z, and the amend applies from the following read. Ask (B) has no such deadline.
