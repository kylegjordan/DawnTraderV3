# P19-B-FEEVIABILITY #686: shared-branch placement, Step 4 change list

**READY AT:** `4ead9919a4e4b2c4cbdb6c9dd21f81b2f6099c49` on `origin/migration/aws-supabase`.
**Asked by:** Langston's release-plan r2 ruling, Q1 (`1586836022719680687`), relayed by PM in r3 of `1-system-manual/pm/reviews/2026-12-27_RELEASE_PLAN_DRAFT.md`: #686 goes on the shared branch before any release cut, inside the open #686 work. No new slot.

## Dispatch header (workflow-04)

| # | field | value |
|---|---|---|
| i | declared change-class | `architecture` (P19-B-FEEVIABILITY scope header, `Scope Files/P19_B_FEEVIABILITY_SCOPE.md:4`) |
| ii | doc set for the class | scope: present (`P19_B_FEEVIABILITY_SCOPE.md`) · pre-audit: present (`P19_B_FEEVIABILITY_PRE_AUDIT.md`), plus #686's offline Step 2 recorded in `RUNNING_ISSUES` #686 and in `204bdc84d`'s message · completion report: absent, the batch is open · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP, PHASE_19_PLAN (a `P19-*` batch): owed at the batch's Step 10, not changed by this placement, which adds no behaviour beyond what staging already runs |
| iii | Step-2 reference | #686's code had its Step 2 and Step 4 (r1-r4, through `93133015c`) on 2026-12-18. This piece adds no new code: it ports the reviewed, serving code. |

## What changed (one commit, `4ead9919a`)

Staging runs `cb572666b`. The Dec 21 join `ee39896e2` kept its first parent's tree, so the shared branch never received #686, and `git merge cb572666b` is a no-op because git already counts it as merged.

| file | how | check at `4ead9919a` |
|---|---|---|
| `server/core/archival/predictive-weights-state.ts` | added | blob = `cb572666b` |
| `server/tests/unit/predictive-weights-state.test.ts` | added | blob = `cb572666b` |
| `server/tests/unit/predictive-weights-routes.test.ts` | added | blob = `cb572666b` |
| `server/tests/unit/predictive-weights-scheduler.test.ts` | added | blob = `cb572666b` |
| `server/core/archival/regime-archiver.ts` | wholesale (head blob = `bf656884c` blob) | blob = `cb572666b` |
| `server/routes/calibration.ts` | wholesale (same) | blob = `cb572666b` |
| `server/scripts/archive-regime-metrics.ts` | wholesale (same) | blob = `cb572666b` |
| `server/scripts/recalibrate-predictive-weights.ts` | wholesale (same) | blob = `cb572666b` |
| `server/services/scheduler-registry.ts` | wholesale (same) | blob = `cb572666b` |
| `server/services/autonomy-scheduler.ts` | per hunk: the `bf656884c..cb572666b` diff, `git apply -3`, clean | no #686 line differs from `cb572666b` |
| `server/routes.ts` | per hunk: the same diff, two hunks, clean | no #686 line differs from `cb572666b` |

The two surgical hunks, verbatim from the applied patch:

```diff
# server/routes.ts — scheduler task list
-          status: task.status
+          status: task.status,
+          lastOutcome: task.lastOutcome,
# server/routes.ts — manual task run
-      await schedulerRegistry.executeTask(taskName);
+      const result = await schedulerRegistry.executeTask(taskName);
+      if (result) {
+        const status = result.ok ? 200 : result.outcome === 'held' || result.outcome === 'busy' ? 409 : 503;
+        return res.status(status).json(result);
+      }
```

```diff
# server/services/autonomy-scheduler.ts — the 11.7D weights task
-import { recalibratePredictiveWeights, getRecalibrationStatus } from '../scripts/recalibrate-predictive-weights'; // 11.7D
+import { recalibratePredictiveWeights, reportRecalibrationResult } from '../scripts/recalibrate-predictive-weights'; // 11.7D
+  reportsOutcome: true,
   run: async () => {
-    (the 19-line try/catch that called recalibratePredictiveWeights() synchronously and logged getRecalibrationStatus())
+    const report = reportRecalibrationResult(await recalibratePredictiveWeights());
+    const { ok, outcome, message, eventLogFailures, writerLockReleased } = report;
+    console.log(`[11.7D][SCHEDULER] ${message}`);
+    if (!("sha256" in report)) return { ok, outcome, message, eventLogFailures, writerLockReleased };
+    const { version, sha256, historyPending } = report;
+    return { ok, outcome, message, version, sha256, historyPending, eventLogFailures, writerLockReleased };
```

**Three files in `5a7f8cb1e` that were not picked, and why (Langston Step-4 fold):** `5a7f8cb1e` touches 14 files; the table above has 11. The other three are #1263's migration pair and its manifest line: `drizzle/migrations/2026-11-24-b-db-regime-enum-align-telemetry-columns.sql` and `…-rollback.sql`, and `drizzle/migrations/MANIFEST.txt`. They were already on the shared branch, so there was nothing to pick. At `4ead9919a` both SQL blobs equal `cb572666b`'s, and `MANIFEST.txt` (293 lines) holds every one of serving's 271 lines, with the telemetry-columns entry at `:266`.

## Checks

- **Callers.** In `server/`, the files that name `recalibrate-predictive-weights`, `predictive-weights-state`, `loadCanonicalWeights` or `getRecalibrationStatus` are the files above plus `server/scripts/sync-canonical-bridge.ts`, which only mentions the script in a comment (`:68`) and is byte-identical to `cb572666b`. Files that reference `predictive-weights-state`: 4 at `4ead9919a`, 4 at `cb572666b`.
- **tsc:** `node scripts/check-tsc-baseline.mjs`, 301 = 301, no regression.
- **Tests (local, Windows):** the three #686 files pass 9 of 9. Six cases are win32-skipped (four `skipIf` sites; `routes.test.ts:461` is `it.skipIf(...).each` with 3 rows). **Step 5 must show all 15 cases executed on Linux.**
- **What this does not settle:** whether R1 (cut plus picks) builds and passes on its own. That is R1's own Step 5, per your r2 condition (a).

## What I would attack

1. Whether the per-hunk diff for `autonomy-scheduler.ts` and `routes.ts` is the whole #686 surface in those two files. I took `bf656884c..cb572666b`, which is the `5a7f8cb1e` + `cb572666b` pair. Your three-way classification used `864127d7c..cb572666b`. The two should agree on these files; I have not run yours.
2. Whether any head-only work since the join touches the 11.7D task or the manual-run route in a way the clean `git apply -3` hides. It applied without conflict, and I read both hunks in place.

## Step 5 record

- **Run** `52167070989`, head `41e54a07d145f6a48190c195c187b48fac339528` (carries `4ead9919a`), 4 of 4 jobs success.
- **The 15 cases, by difference against the previous green run** `52162704345` at `f2673aed8`: test files 597 → 600, tests passed 8371 → 8386, skipped 3 → 3. Between those two heads the only test files that changed are the three #686 files (`git diff --stat f2673aed8 41e54a07d -- '*.test.ts' server/tests`). So three new files, fifteen more passing tests and no new skips: all 15 cases ran, including the six that skip on Windows. All three files also appear by name in the run's test log.
- **Carrier:** these counts come from the run's log, which only a repository admin can open, so for any other reader they are reported fact. The required `Run tests` step's success is what a reader can check.
- The advisory `Enum parity` step fails the same assertion as in `52162704345`, with the same mismatch list; it is not #686's.

- **Per-case evidence on Linux (Langston's Step-5 condition, 2026-12-27 ~21:35Z):** the three files run with `--reporter=verbose` on the staging host, as `deploy`, in a throwaway `git clone --shared` at `cb572666b8526b8cb81b48d6fb9374c825a29246` (the serving build, whose three test files are byte-identical to `4ead9919a`'s), sharing the deployed `node_modules`, deleted afterwards. The running app was not touched. Result: `Test Files 3 passed (3)`, `Tests 15 passed (15)`, no skips: routes 5 (the 2 single cases plus the 3 `.each` rows from `:461`), state 8, scheduler 2. Every one of the six Windows-skipped cases printed a pass line.
