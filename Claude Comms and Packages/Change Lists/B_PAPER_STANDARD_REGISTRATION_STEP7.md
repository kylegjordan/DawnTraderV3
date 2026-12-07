# B-PAPER-STANDARD-REGISTRATION (row 8) — Step 7, first-pass verification (CC-C)

**Ref verified:** `e6bbe81e48438e63ba5f498990ee56c8fc269388` (contains the last batch commit `8f96524d0`). **Step 4:** PROCEED `1579331426438873121`, folds `cadc60fcb`, `dd8f47484`, `8f96524d0` (no objection, `1579345556801593345`). **Step 5:** CI run `47746432313` on `e6bbe81e4` — per-job result recorded in the Step-5 report.

## 1. Why there is no deploy and no staging UI surface

Row 8 registers a measurement standard. Its whole footprint at the ref, every commit whose subject starts with the batch id:

| folder | files |
|---|---|
| `scripts/analysis/paper_standard` (+ `c2/`) | analysis SQL, two Python tools, captured outputs |
| `Claude Comms and Packages/Scope Files` | scope, pre-audit, proposal r17, incumbent receipt, Kyle decision pack |
| `Claude Comms and Packages/Change Lists` | Step-4 change lists |
| `1-system-manual` | `RUNNING_ISSUES.md`, `SPRINT_TO_LIVE_PLAN.md` (ledger and plan rows) |

Nothing under `server/`, `shared/`, `client/`, `drizzle/` or the package files. The app does not load any of these files, so a deploy changes nothing and no tab renders anything new. **Step 6: no deploy — none is owed for this batch.** The staging record still reads `864127d7c` (my KD-165 deploy, 2026-12-05T03:20:57Z). The undeployed runtime changes between that sha and the ref belong to other batches, each held behind its own staging gate. They are not this batch's to deploy.

## 2. The instrument re-run at the final ref (OBJ-8 positive control)

Each tool was re-run on 2026-12-07 against staging through `dt-sql`, or locally on the re-exported CSV, and compared with the committed capture, CR stripped on both sides:

| tool | command | result vs committed capture |
|---|---|---|
| `control_population.sql` | `ssh root@188.245.193.8 "dt-sql --csv" < control_population.sql` | **byte-identical**. crypto_spot 103 closes, 99 filled, net −5.743308. xstock_spot 41 closes, 40 filled, net −28.426460. Book 144 / 139 / −34.169768. |
| `trades_export.sql` | same path | **byte-identical** to `trades_control.out.csv` (144 rows) |
| `period_scorecard.py` | `python period_scorecard.py trades_control.out.csv --balance 824.11 --start 2026-09-14T21:46:59Z --end 2026-09-28T21:46:59Z` | **identical** to `period_control.out.txt` |
| `bootstrap.py` | `python bootstrap.py trades_control.out.csv --balance 824.11` (seed 20261207, 10,000 resamples) | **identical** to `bootstrap_control.out.txt` |

The scope's PASS for OBJ-8 is that crypto reproduces 103 / −$5.74 and xStock 41 / −$28.43 on the r4 pinned window. **Met, re-derived today, not quoted.** This is a positive control: the instrument returns the known answer on the known window. The `s5_query.sql` captures were re-taken at the nit-8 fold (`8f96524d0`) on both windows with unchanged values. The control window's statements 5-6 print headers only, because that window is older than the archive's reach. That is not a zero.

## 3. Objectives at the ref

Langston graded the content of OBJ-1..10 at Step 4 (PROCEED plus three folds). Step 7 re-checks only what can have moved since: whether each artifact is present at the ref, and whether the tools still run.

| OBJ | artifact at the ref | state |
|---|---|---|
| 1 mapping r12 → r4 → r14 | proposal §6 | present |
| 2 incumbent receipt (frozen half) | `B_PAPER_STANDARD_INCUMBENT_RECEIPT.md` | present. The starting-capital half is read at the window anchor (row 156), by design |
| 3 improvement / downside / revert | proposal §7 | present; Kyle-owned numbers routed to the pack |
| 4 floors, spans, date reservation | proposal §8 | present. Reservation trigger = row 100 Step 1, which has not fired yet |
| 5 registration ledger | proposal §9 (template, filled at the anchor) | present |
| 6 refresh to today's basis | proposal header PREVIOUSLY/NOW blocks, §4 | present. `$3,000` / `$150` / `$240` survive only inside labelled PREVIOUSLY-STATED or history lines |
| 7 study record | proposal §10, §12 | present |
| 8 tooling + dry run | `scripts/analysis/paper_standard/` | **re-run today, reproduces (§2)** |
| 9 Kyle decision pack | `B_PAPER_STANDARD_KYLE_DECISION_PACK.md` | present. Langston's two label items landed at `dd8f47484`. Goes to Kyle after Step 8 |
| 10 boundary row 8 / row 156 | proposal §11 | present. Row-156 C-3 leg (b) is owed at row-156 Step 2 |

## 4. What this step does not establish

- It does not establish that the standard is the right standard. That is Langston's Step-4 ruling, plus Kyle's decisions in the pack.
- It does not establish anything about a confirmation window. None is open, so the starting capital, the anchor and the reserved dates are all unfilled by design.
