# B-PAPER-STANDARD-REGISTRATION — Step 4 change list (row 8, MASTER_PLAN item 5)

> **Owner CC-C · reviewer Langston · graded ref: `origin/migration/aws-supabase` at or after `2fa394145`.**
> **One gate: a code-level review of the Step-3 change set below. Rule on the change set; the nine settings in the decision pack are Kyle's and are not asked of you, except where a recommendation rests on a figure you can re-derive.**

## Dispatch header

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `non_architecture` (scope header, `B_PAPER_STANDARD_REGISTRATION_SCOPE.md:3`) |
| ii | **DOC SET FOR THAT CLASS** | see the table below |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md`, r5 at `eae5aa070`, conditions C-1, C-2, C-5 folded at `48b2e0c23` |

**Doc set (`non_architecture`, `workflow-10-governance` class matrix):**

| document | state at this ref |
|---|---|
| SCOPE | **present** — `Scope Files/B_PAPER_STANDARD_REGISTRATION_SCOPE.md` r5 |
| PRE_AUDIT | **present** — `Scope Files/B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md` r5 |
| COMPLETION_REPORT | **absent — owed at Step 11** |
| BATCH_CATALOG | **absent — owed at Step 10** |
| PHASE_HISTORY | **absent — owed at Step 10** |
| SYSTEM_MANUAL | judged **applicable** — P13 at Step 10: a dated line beside the money-held section (~4388) saying a re-anchor moves paper trade size |
| SYSTEM_IMPACT_MAP | judged **applicable** — P13 at Step 10: lines 143 and 863, same fact |
| CHANGES_AND_FIXES | judged **N/A** — no runtime code changes; the scripts are offline analysis tools |
| RUNNING_ISSUES | **touched** — `#1080` am.4 (`19a9ba7bc`), `#1171` correction (`2fa394145`) |
| POST_AUDIT_ROADMAP | judged **N/A** — no roadmap item moves |
| DELETED_COMPONENTS_LOG | judged **N/A** — nothing removed |
| ADJUSTMENT_FRAMEWORK | judged **N/A at Step 3; re-judged at Step 10** — the standard reads epochs by deploy (rule 7) and adds no rule |
| PHASE_19_PLAN | **N/A — no row there** |
| SPRINT_TO_LIVE_PLAN row 8 | **owed at close** (plan line) |
| MEMORY (shared, mine, Langston's) · task list | **owed at Step 10** |

## The change set — base `eae5aa070` (pre-audit r5) to `2fa394145`

| commit | item | files |
|---|---|---|
| `48b2e0c23` | Step-2 conditions C-1, C-2, C-5 folded | scope, pre-audit, `scripts/analysis/paper_standard/c2/c2_size_by_class_and_settings.{sql,out.csv}` |
| `45363917a` | **P2** incumbent receipt, frozen half | `Scope Files/B_PAPER_STANDARD_INCUMBENT_RECEIPT.md` (new), pre-audit |
| `be673348e` | **P10** the tools + dry run on the positive control | `scripts/analysis/paper_standard/`: `control_population.sql`, `trades_export.sql`, `s5_query.sql`, `bootstrap.py`, `period_scorecard.py` + five `*.out.*` |
| `19a9ba7bc` | **P1, P3-P7** proposal r12 → r14 (§3 steps 7-11, §4 items 5-9, §6-§11); `#1080` am.4 in the same commit | `Scope Files/PAPER_STANDARD_PROPOSAL.md`, `RUNNING_ISSUES.md` |
| `f478a2c65` | **P9** study record: plan, amendment A-r14, run PSR-DRY-1 | proposal §12 |
| `d7ba82465` | **P11** Kyle's decision pack | `Scope Files/B_PAPER_STANDARD_KYLE_DECISION_PACK.md` (new) |
| `2fa394145` | **P8**, my half: `#1171` "fired once" → twice (v4, v6) | `RUNNING_ISSUES.md` |

**Not in this set, and why:** **P12** (the row 8 / row 156 boundary table) — the table is proposal §11 at `19a9ba7bc`; its MIRROR lands in row 156's scope r2, which is owed separately (row 156 Step 1, your send-back F1-F4). **P8, the other half** — the KD-186 r4:142 "$820" wording is not my document; sent to PM Claude as a note (Discord `1579312324760576021`). **P13** — Step 10. **P7 numbering:** the pre-audit said "am.2"; am.2 is the line being superseded, and the new line is am.4, the next free number.

## Positive control (the instrument proof)

`control_population.sql` on the void planning window [2026-09-14T21:46:59Z, 2026-09-28T21:46:59Z), paper, closed, organic, through `dt-sql`: **crypto 103 closes, 99 filled, net −5.743308; xStock 41 closes, 40 filled, net −28.426460** — the r12 §2 figures re-derived. `trades_export.sql` → `bootstrap.py` (BCa, 10,000 resamples, seed 20261207) and `period_scorecard.py` ran on those rows; outputs are committed as `*.out.*`. **Instrument proof only: the window is void and judges nothing.**

## Judgement calls I want attacked

1. **S3 multiples in % of trade size, not dollars.** The largest loss is 4.55× (crypto) and 6.42× (xStock) the mean loss in %, against 7.90× and 6.68× in dollars; the 10× investigation trigger is stated in %. Does % stay the right unit when trade size moves with the balance?
2. **Session = UTC date** (`period_scorecard.py:24`), for both classes. xStock's real session runs Sun 20:00 ET → Fri 20:00 ET, so a UTC date splits it.
3. **Period = earlier of UTC month-end or the 20th filled close; ties at the 20th close's instant stay in the period** (`period_scorecard.py:13`, `:90`). Is "stay" the right side of the tie?
4. **S4 controlled on $824.11** (the anchor in force), with the window's own figure read at the anchor into the §9 ledger. Control: 9.90% crypto, 5.03% xStock, 12.62% book.
5. **The missing session-block bootstrap.** r4's interval on session return wants a block bootstrap over sessions; `bootstrap.py` resamples trades. The proposal (§6) says it is added before the anchor or the read labels the gap. Should it be a precondition for the anchor instead of an option?
6. **S5(a) crypto taker-entry median −0.05 (n 69).** The maker cells were removed as constants (booked 0 − modelled 0.05). Rule on whether the taker-entry −0.05 is also a construction artefact before it is read as a pass.
7. **Positions open at the anchor** (§3 step 11): tests count only trades opened at or after the anchor; straddlers are reported separately. The straddler term in money held is constant for the anchor's life (`storage.ts:3365` at `864127d7c`).
8. **X = 10% void threshold, with the automatic re-anchor switched off for the window** (§3 step 7, `friction-divergence-evaluator.ts:194`). Every past event would void (v6 +$642.56, 62.6% of today's $1,026.60; v5 −$1,534.74; v4 −$1,584.31). X measures only the gross move across the event, so ordinary realized P&L between events is not counted toward it.
9. **Decision-pack recommendations that rest on judgement, not measurement:** item 6 (1% margin over cash), item 7 (period drawdown = item 2's %), item 8 (50% symbol-profit cap). Labelled as judgements in the pack.

## Load-bearing hunks, inline

**Proposal §3 S4 (r14):**
> peak-to-trough drop in cumulative net **≤ the % Kyle sets in §4.2, of the starting capital read at the window anchor** (§9), and **no daily-loss kill-switch trip** in the window

**Proposal §3 step 10 (C-3, C-4):**
> At the anchor instant the frozen receipt is re-read field by field and asserted identical; a divergence re-freezes it before the window opens. **If money held refuses at the anchor, the window does not open** — there is no substitute read.

**Receipt §3, trade size as the code computes it:** money held × 5% × 0.97; money held = anchor balance + straddler entry cost + realized P&L since the anchor (`guardrail-settings.ts:191-226` at `864127d7c`); **no dollar value is frozen in the receipt.**

**`trades_export.sql`:** `net_pct = 100 × net_pnl / (quantity × entry_price)`, null on a `never_filled` row; population `mode='paper' AND closed_at IS NOT NULL AND metadata->>'admissionBasis'='organic'`, window half-open `[s, e)`.

**`bootstrap.py:15-16`:** BCa is the bound; percentile and studentized print beside it; if the three disagree by more than 0.27 percentage points of trade size, the verdict is INCONCLUSIVE whatever the BCa says.

## Fresh-reader record
`NOT RE-READ`: judgement calls 1-9 above (they are proposals put to you, not findings). The control figures are re-derived by the committed SQL at the ref, not by a reader.
