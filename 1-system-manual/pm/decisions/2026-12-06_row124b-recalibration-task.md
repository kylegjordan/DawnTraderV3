# Decision pack — row 124b G7: the legacy 'Screener Recalibration' task (2026-12-06)

> KD-34 protocol (`1-system-manual/pm/DECISION_PROTOCOL.md`). Owner CC-C (ANALYST Claude, owner of `P19-B-DROUGHT-2`); deciders CC-C + Langston + Coltrane; PM Claude records. Returned to the group by **KD-221**, which also states the route: *"the old-task removal (G7) follows rule 18."* Evidence: `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (r2.2, `943c8a7d9`), re-read at `2ae6fd5c5`.
> **Where the xStock filters sit relative to the SQE and the VTS:** §0 of `2026-12-06_row124b-xstock-filter-axis.md`. This task touches none of them (§3).

## 1. The question
A background task named 'Screener Recalibration' runs every 4 hours and claims to adjust filter thresholds from paper results. Does it do anything today, and if not, how is it removed under rule 18?

## 2. What was intended, when and why
- **2025-10-09 (`1590221f7`):** `server/services/screener-recalibration-task.ts` added. Its own description: *"Analyzes recent paper-mode results and adjusts filter thresholds."* Design of its era: per-user paper trading, one calibration record per user, a win-rate rule (below 0.40 tighten `minVolume` ×1.2; above 0.60 loosen ×0.9).
- **Since then:** the system became mode-based, not user-based (rule 18's named recurring legacy theme: user-ID coupling); thresholds became database rows per asset class and filter path (`screener_filters`), calibrated through the governed path (`ADJUSTMENT_FRAMEWORK`, KD-184), not by a 4-hour rule.
- **Classification (rule 24):** outcome **3, legacy that no longer fits intent.** It is not a defect to fix; it is a userId-coupled automatic threshold-mover that today's governance would not allow even if it worked.

## 3. What is built today (measured)
- **Registration:** `server/index.ts:781-805`, `schedulerRegistry.registerTask`, every 4 h.
- **Logic** (`screener-recalibration-task.ts`): `getAllUsers` → per user `getLatestCalibration({ mode: 'paper', maxAgeHours: 4 })` (present → skip) → `getAllPaperTrades(userId)` (empty → skip) → win-rate rule → the ONLY write, `createCalibration(...)` at `:96`, `source: 'auto_recalibration'`. It reads `getScreenerFilters({ mode: 'paper' })` at `:58` (crypto `active_quant` by default) and **writes nothing to `screener_filters`.**
- **It writes nothing at all, measured:** `filter_calibration_log` on staging via `dt-sql` (2026-12-06): **zero** rows with `source = 'auto_recalibration'`, ever. Population: paper-fallback/live 470 rows (latest 2026-12-06 06:20:54Z — written by `cle-orchestrator.ts:440`, not this task), system/live 2 and system/paper 2 (2025-10-08). **Positive control:** the same query returns the 470 paper-fallback rows, so the instrument sees this table's writes.
- **Why it writes nothing, measured:** staging log 2026-12-06 07:20:54Z: *"No paper trades for user …"* for each of 3 users, then *"Recalibration complete"* — it reads the per-user paper-trades path, which no longer carries the active-path results. Five such lines in the current out log (control: the task IS running; it is the work that is empty).
- **Other readers of `filter_calibration_log`** (unaffected by removing the task, because the task contributes no rows): `routes.ts:3495` (`/screeners/calibration` via `getCalibrationWithFallback`) and further route reads (`routes.ts:15629-16013`), `cle-orchestrator.ts:412/429/564/601`, `semantic-ingestion-task.ts:277`. **Other writers:** `cle-orchestrator.ts:254` (`autonomous-learning`) and `:440` (`paper-fallback`). The table and its other writers stay.
- **AI pages (Kyle 2026-10-19, off-limits):** the removal is task-only, changes nothing any page shows (the task contributes zero rows), and KD-221 directs it.

## 4. What the plans say is coming
Nothing places it. Rule 18 says legacy is removed at the find or given a named, placed deletion — never left lingering.

## 5. Options
| option | benefits | risks |
|---|---|---|
| **A — delete it under rule 18, folded into `P19-B-DROUGHT-2`:** remove the task file and its registration (`server/index.ts:781-805`), record it in `DELETED_COMPONENTS_LOG.md`, archive the file as `.removed` | removes a 4-hourly job that does nothing and would move thresholds outside the governed path if it ever found trades; no table, no reader and no other writer is touched | the scheduler registry loses one entry — any page or test that lists registered tasks must be checked (part of the batch's blast-radius trace) |
| **B — leave it** | no work | rule 18 forbids lingering legacy; it is one data change away from moving a crypto threshold by itself |
| **C — rewrite it on today's design** | — | nothing in the record wants an automatic 4-hour threshold mover; calibration goes through KD-184 |

## 6. Positions (each round recorded)
- **CC-C round 1 (2026-12-06):** **A, §9.4 disposition 2 — added to `P19-B-DROUGHT-2`, an agreed batch.** The measurement in §3 settles it: zero rows written, ever, and the task skips every user. Removal takes the task and its registry entry only; the calibration log, its two live writers and every reader stay. Blast-radius trace (every caller, no page dependency, tsc clean) is the batch's Step 2/3 work per rule 18.
- *(Langston round 1 — pending.)*
- *(Coltrane round 1 — pending.)*
