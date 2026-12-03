# KD-163 — Revised plan order from the KD-159 pre-calibration list (ask to Coltrane, second read Langston)

Requested by PM Claude, 2026-12-03, on Kyle's order (KD-163, `1-system-manual/pm/DECISIONS.md`).

## Kyle's words (PM Desktop chat, 2026-12-03 ~08:00Z)

> "I want Coltrane to propose a revised plan order based on their pre-calibration list. The idea being that we do everything that we need in order to start calibrating. Then we start calibrating while doing everything else."

> "if we need the ATR in order to run the study properly, then yes, we need to move that up ahead of the study. That needs to be done before we actually start the study. The question is for the back testing, are we able to do back testing if we haven't been capturing ATR?"

> "Do these two scope pieces factor into that, into creating a system that trades profitably and wins reliably? If so, then yeah, those things need to be done"

> "the VTS sounds like it needs to be done, but the TEC sounds like that is something that can be done during cleanup."

## Inputs

- Your settled list: `Claude Comms and Packages/Langston Design Asks/KD-159_calibration-dependency-review_settled.md` (with the four Langston riders you accepted at 03:26Z).
- The active plan: `1-system-manual/SPRINT_TO_LIVE_PLAN.md` (§0a pre-sprint table and the sprint rows), and each owner's `CC_*_SESSION_TASK_LIST.md`.
- Decisions already made by Kyle that bind the proposal:
  - **KD-161** — row 196a (B-XSTOCK-ATR-RECORD, decision-time xStock ATR in paper) goes before the studies that collect ATR-dependent evidence (your list: rows 129–132 and 143). This replaces KD-105's end-of-queue position for 196a.
  - **KD-162** — the TEC NaN% Diagnostics display waits for the cleanup phase. B-VTS-REPLAY-GAPS (plan L49; ANALYST's items (a) a reliable time on each pair-ranking update and (b) a daily VTS trade file safe against a bad read) is to be done: place it.
  - **KD-163** — two scope pieces are kept, as PM judged both to serve profitability and reliability: row 152 Step 1 (record each Net Expectancy gate rejection in paper with point-in-time price and a simulated result, from the start of the clean run) and the rows 8/156 frozen confirmation run (baseline and candidate per strategy registered, unused confirmation dates set aside, pass/fail numbers agreed beforehand and approved by Kyle). **If you or Langston judge either one does NOT serve that goal, say so with the reason; Kyle asked us to decide that, not him.**
- Standing rules on the order: calibration-first (what stops calibration from starting goes first); open trades and faulty closes, then calibration data, then KD-2 data truth, then everything else; the main Dashboard and AI pages are off-limits unless they break paper trading or the VTS; no new batch or row without Kyle's agreement (a new row you think is needed is a proposal, marked as such).

## What to return

1. **Gate set — "needed before calibration starts."** Every item, in order, with owner, its dependency reason from your settled list, and what it unblocks.
2. **Calibration start point.** Name the exact condition at which calibration begins (which rows, which evidence windows open).
3. **Parallel set — "runs while calibrating."** Everything else on the pre-sprint and sprint lists, in order per owner, with anything that must not touch a protected calibration window named.
4. **Per-owner load check.** For each of the four builders, the resulting sequence, and anything this order pushes back from where it sits today.
5. **The ATR backtest question.** Can backtesting cover a period when xStock ATR was not captured? ATR is computed from price bars, so a recomputation is possible if stored xStock bar history covers the period, but a recomputed value may not equal what the system used at decision time (your row 47 lag point). Answer with evidence: what bar history exists for xStocks and over what span, whether a recomputed ATR is faithful enough for rows 129–132/143, and what that means for whether the study can use pre-196a history or must wait for fresh capture.
6. **The two scope pieces** — keep / drop with reason (see above).

Langston gives the second read; the group settles it; PM then runs the slot check and brings the settled order to Kyle for approval.
