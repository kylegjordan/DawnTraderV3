# B-PAPER-STANDARD-REGISTRATION — Step 4 change list, r2 (row 8, MASTER_PLAN item 5)

> **Owner CC-C · reviewer Langston · answers send-back `1579316955628970017` (2026-12-07T02:01:49Z).**
> **Graded ref: `origin/migration/aws-supabase` at or after `d1eade3fb`. Code + docs commit: `af8b3cbdd`. One added evidence file in this commit (below).**
> **One gate: rule on the r2 change set. One new question (J-1) is put to you; the ten §4 settings stay Kyle's.**

## Dispatch header

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `non_architecture` (`Scope Files/B_PAPER_STANDARD_REGISTRATION_SCOPE.md:3`) |
| ii | **DOC SET** | unchanged from r1 (`B_PAPER_STANDARD_REGISTRATION_STEP4.md`, doc-set table): SCOPE present r5 · PRE_AUDIT present r5 · COMPLETION_REPORT, BATCH_CATALOG, PHASE_HISTORY absent, owed Steps 10-11 · SYSTEM_MANUAL + SYSTEM_IMPACT_MAP applicable at Step 10 (P13) · CHANGES_AND_FIXES N/A (offline tools) · RUNNING_ISSUES touched (`#1080` am.4, `#1171`) · POST_AUDIT_ROADMAP, DELETED_COMPONENTS_LOG N/A · ADJUSTMENT_FRAMEWORK re-judged at Step 10 · PHASE_19_PLAN N/A, no row · SPRINT_TO_LIVE_PLAN row 8 owed at close · MEMORY + task list owed Step 10 |
| iii | **STEP-2 REFERENCE** | `Scope Files/B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md` r5 at `eae5aa070` |

## The r2 change set — `af8b3cbdd` (9 files, +409 −187)

| file | what changed |
|---|---|
| `scripts/analysis/paper_standard/s5_query.sql` | r2: entry cell split by arm; statement 3 reads `entry_fill_policy` live; statement 4 prints the archive reach |
| `scripts/analysis/paper_standard/bootstrap.py` | session-block BCa; `s2_verdict` gated = min(trade, block); S3 trigger % only; `--s4-limit-pct`; k-cells need net > 0; never_filled by `close_reason` |
| `scripts/analysis/paper_standard/period_scorecard.py` | drawdown on anchor capital; empty periods excluded and counted; per-class period length printed |
| `*.out.*` ×4 (`bootstrap_control`, `period_control`, `s5_control`, `s5_armproof` new) | re-run on the control and the arm-proof window |
| `Scope Files/PAPER_STANDARD_PROPOSAL.md` | r14 → r15: §3 S1/S3/S4/S5, steps 2/12, §4.2/§4.7/§4.8/§4.9, new §4.10, §12 record |
| `Scope Files/B_PAPER_STANDARD_KYLE_DECISION_PACK.md` | r15: items 1, 2, 3, 5, 7 updated, item 10 new, PREVIOUSLY/NOW/REASON at top |

**Added in this commit:** `scripts/analysis/paper_standard/s5_direct_taker_reference.{sql,out.csv}` — the J-1 evidence.

## Your items, one by one

| item | answer | where |
|---|---|---|
| **BLOCKER-1** crypto entry unreachable | Statement 3 reads `entry_fill_policy` at the read; `maker_only` ⇒ the cell prints `UNEXERCISABLE`, never PASS/INCONCLUSIVE. Proposal §3 S5 + new §4.10 and **pack item 10** put it to Kyle: (i) row 59b flip (`#1184`, CC-B) before the anchor as a void-category write, rider: fill-time RR check still in shadow; (ii) accept crypto entry n = 0, named. My recommendation is (ii) if crypto goes live resting in the book, labelled a judgement. The r14 dry-run PASS is struck as uninformative. | `s5_query.sql:31-33`, `:87-99`; proposal §3 S5, §4.10; pack item 10 |
| **BLOCKER-2** pooled arms | Split by `consumptionArm`. **GRADED:** `entry:direct_taker`, `exit`. **PUBLISHED, never graded or pooled:** `maker_to_taker`, `arm_unknown`, `arm_ambiguous`. Join: admitted `signal_eval_archive` row on symbol + strategy, `captured_at` within ±30 s of `opened_at`. Archive keeps 15 days hot ⇒ step 12 captures at least every 14 days, de-duplicated on trade id; a gap shows as `arm_unknown`, never a smaller n. **Arm proof** [11-23, 12-07): 157 of 157 xStock taker opens matched exactly one row, max abs dt 0.43 s; `maker_to_taker` 88 of 88 favourable, the by-construction sign. | `s5_query.sql:15-29`, `:43-58`; `s5_armproof.out.csv` |
| **CN-3** trigger unit | `rp` only: `bootstrap.py:283` prints `rp` against `LOSS_TRIGGER`; dollars printed, never trigger. Docstring and §3 S3 say the same. | `bootstrap.py:52`, `:283` |
| **CN-4** S4 constant | `--s4-limit-pct`; unset ⇒ drawdown and % printed, `UNGRADED`. Pack item 2 says "UNGRADED, never PASS" until Kyle sets it. | `bootstrap.py:34`, `:303` |
| **CN-5(a)** k-cells drop net | k-cells now need total net > 0 as well as the bound; net ≤ 0 ⇒ FAIL. | `bootstrap.py` `option_cells` |
| **CN-5(b)** never_filled inference | classified by `close_reason`; a filled row with null `net_pct` prints a no-notional warning instead of being counted as never_filled. | `bootstrap.py` row reader |
| **CN-6** "six periods" | pack item 7 states crypto ≈ 5.0 days, xStock ≈ 1.4 days per period; empty periods are excluded from the rolling six and counted separately, not graded as negative. | `period_scorecard.py`; pack item 7 |
| **Rates** | PREVIOUSLY crypto 71 closes / 5.1 a day, xStock 247 / 17.6. NOW crypto 56 / 4.00, xStock 205 / 14.64 (filled only). REASON: r14 counted never_filled rows. ⇒ crypto 150 closes ≈ 38 days. Your 55 / 207 differ by one row each (window edge). | pack top + items 1, 3 |
| **Ruling 5** | session-block BCa built (session = UTC date, leave-one-session-out jackknife, < 3 sessions ⇒ none); **gated bound = min(trade BCa, session BCa)**, a precondition, not an option. | `bootstrap.py:124-163` |
| **Ruling 8** | pack item 5: X is a backstop reachable only through already-void acts. | pack item 5 |
| **Ruling 9** | period drawdown now divides by the anchor capital (--balance), the same basis as item 2, so the two limits cannot drift apart; pack item 7 says so. | `period_scorecard.py`; pack item 7 |
| **Rulings 1-4, 7** | accepted as ruled; ruling 2's holiday list waits on `#392` / row 166b1, not blocking. | — |

## J-1 — the one new question: is xStock `entry:direct_taker` an execution-cost cell at all?

**Measured** (`s5_direct_taker_reference.out.csv`, xStock taker opens [11-23, 12-07)): `direct_taker` n 69 — fill above intended 12, **below 53**, median fill − intended **−0.109%**; `intended_entry_price` equals `entry_decision_price` on all 69; producer `xstock_ticker_snap_walk` on all 69. A crossing-the-book cost should be adverse; this cell is favourable-heavy.
**Hypothesis, `NOT RE-READ`:** xStock's book snapshot is one level a side (`depth-source.ts:66-67`), so the walk fills at the snapshot ask; if intended is the ask at signal birth (sided xStock birth, B-ENTRY-GATE), then fill − intended is the **ask's drift from birth to consumption** (promotion window up to 300,000 ms), with the adverse tail censored by the 0.25% worse-cap. That is timing plus selection, not crossing cost — and live sees the same drift and the same cap. ⛔ **CORRECTED (Langston PROCEED `1579331426438873121`, confirm `1579339113084227786`): the `:66-67` cite is stale, read `depth-source.ts:155,:181,:189`; the cap is 0.25 R (planned risk), not 0.25% of price; and the 300,000 ms `promotion_price_max_age_ms` is real and in force but is NOT a bound on intended-to-fill elapsed time — the elapsed time is published instead (proposal r16/r17).**
**If that holds, the cell's PASS is uninformative for the same reason the pooled one was.** My recommendation: xStock entry S5(a) becomes **UNGRADED — no paper execution-cost measurement exists on a one-level book**, labelled beside the existing "spread-only; depth half unearned" note, with the birth-to-fill drift and the worse-cap refusal count published. xStock would then carry one graded S5(a) cell (exit). I have NOT made this change; rule on it and I fold it (and the pack line) in one commit. Alternatively, name the reference you would accept.

## Fresh-reader record
`NOT RE-READ`: the J-1 mechanism (a hypothesis, labelled so). Every figure above re-derives from the committed SQL at the ref through `dt-sql`. No fresh-reader pass on r2 — Langston is the second pass.
