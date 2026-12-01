# B-ENTRY-GATE (#1224) P7 — draft amend for Kyle: score the covered symbols, name the uncovered ones

> Drafted by CC-B on 2026-12-01 under Langston's ruling (msg `1577296872895291477`): *"Not a retire — an amend that splits thin-data protection from coverage."* Langston confirms the wording, then PM carries it to Kyle in plain language. No new plan row: this amends the open residual on `#1224` (KD-125: Kyle must explicitly amend or retire a historical criterion before data is collected under a criterion meant to replace it).

## Why it is needed
- **The criterion being amended:** Dec 1 read checklist item 4 (`B_ENTRY_GATE_PROGRESS_REPORT.md`): *"If coverage is unresolved or any of the 24 symbols has fewer than 20 raw total passes, leave P7 unscored under #1224 and arm the next dated check."*
- **What it does in practice:** an xStock row is only passed overnight while it sits in the RTB queue, so a symbol's overnight pass count depends on queue occupancy, not on the market's hours. Two reads have now come back short. Nov 23–25 had 15 of 24 symbols at zero passes. Nov 24–Dec 1 had 7 of 24 at zero. Under the all-24 gate, one symbol that never enters the queue holds the whole residual open indefinitely. A wider span does not fix this; it is a different draw of the same occupancy.
- **The registered prediction already separates the two.** `B_ENTRY_GATE_P7_XSTOCK_PREDICTION.md:23` reads: *"Symbols with fewer than 20 overnight passes in the week are reported UNDERPOWERED, not scored."* The checklist's all-24 gate is stricter than the prediction it grades.

## The amend (text for Kyle's ruling)
Applies from the **Dec 1 21:00Z – Dec 8 08:00Z read** (`f054bf64`) onward. The Dec 1 read stays recorded as UNSCORED, and is not rescored under this text.

1. **Per-symbol floor unchanged.** A named symbol is scored only if it has at least 20 raw total passes in the span's 77 eligible hours (21:00–07:00Z labels). A symbol below that is reported UNDERPOWERED by name, with its count, and is not scored.
2. **Predictions 2 and 3 are scored per covered symbol**, exactly as registered: group 2 each at least 50% priced, group 3 each at most 20% priced. The share is raw priced passes over raw total passes in the eligible hours. The registered sensitivity check for priced retirements stays as written.
3. **Prediction 4 (separation) is scored only if each group has enough covered members:** at least **5 of group 2's 10** and at least **7 of group 3's 14** (half of each group's registered list). Below that, prediction 4 is reported UNDERPOWERED for that read.
4. **Coverage checks (checklist items 1–3) are unchanged:** frozen span, rotation census, restart and missing-hour reconciliation, adjacent-record sensitivity. Unresolved coverage still leaves the read unscored.
5. **A covered contradiction goes to the reviewer**, as checklist item 4 already says. It is never averaged away by an uncovered symbol, and the 300,000 ms seed stays in force pending that disposition.
6. **The residual closes** when a read scores predictions 2–4 under this text and the reviewer disposes of the result. It also closes if Kyle retires it instead.

## Disclosed: the minimums were set with Dec 1 in view
The covered counts on Dec 1 were 9 of 10 (group 2) and 8 of 14 (group 3). Both clear the proposed minimums. The minimums are set at half of each registered list rather than from those counts, and they apply only from the Dec 8 read onward, so Dec 1 is not scored by a rule written after it.

## What Dec 1's covered evidence already shows (recorded, not scored)
Eligible hours only, 17 covered symbols. Group 3 holds on all 8 covered members (median 1.4%). Group 2 holds on 6 of 9 and is **contradicted on PLTR 27.6%, MSFT 30.8% and META 33.9%** (median 67.6%). Separation is 66.2 points. The contradiction is routed for reviewer disposition per checklist item 4. Detail: `B_ENTRY_GATE_PROGRESS_REPORT.md`, "Dec 1 read result".

## Timing
The Dec 8 read's span opens **Dec 1 21:00Z**. For the amend to bind that read prospectively, Kyle's ruling needs to land before then. If it lands later, the Dec 8 read is graded under whatever text stood at 21:00Z, and the amend applies from the following read.
