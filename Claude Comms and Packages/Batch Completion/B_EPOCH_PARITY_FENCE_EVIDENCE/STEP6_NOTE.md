# B-EPOCH-PARITY-FENCE (row 99) — STEP 6 NOTE, written BEFORE any run

Langston's Step-6 ruling: Discord `1580742017426788423` — (a) refused; (b) scratch PostgreSQL 17.6 rehearsal and (c) the real
`dt-deploy`, each with named conditions. This note is committed before the scratch run and before the deploy, as he required.

## 1. PREDICTED back-fill NOTICE (file A) — written before anything runs

`B-EPOCH-PARITY-FENCE: calibration_epoch_boundaries back-filled with 28 rows`

| cell (learning_source / asset_class) | ledger rows | final epoch (= live `calibration_epoch` value) |
|---|---|---|
| vts / `*` | 3 | 3 |
| paper_sim / `*` | 2 | 2 |
| live / `*` | 2 | 2 |
| vts / xstock | 8 | 11 |
| vts / crypto | 5 | 8 |
| paper_sim / xstock | 6 | 8 |
| paper_sim / crypto | 1 | 3 |
| live / xstock | 1 | 3 |
| **total** | **28** | 8 cells, 8 creation rows |

Source: my own replay of the 28 `_bepf_events` rows against the staging state Langston re-derived read-only (8 unfiltered
`calibration_epoch` rows, all `(*,*,*)` scope, all jsonb numbers; 13 of 13 guarded migrations applied). Langston's
independent prediction: 28.

**File A2's NOTICE** prints shadow rows by source. Predicted: `live 0`; `paper_sim` = the shadow-row count read through
`dt-sql` immediately before the deploy (251,107 on 2026-12-07; the retention sweep removes closed rows daily, so it is
re-read, not carried).

## 2. SERVING sha — read 2026-12-11T00:4xZ, fresh

- `git rev-parse HEAD` in `/home/deploy/dawntrader` = `bf656884c9523498dafe1428f7a2ea5bf43d88ba`
- `/home/deploy/dawntrader-deploy.record`: `sha=bf656884c9523498dafe1428f7a2ea5bf43d88ba`, `restart_time=730`,
  `deployed_at=2026-12-07T08:39:45Z`, `deployed_by_claimed=cc-a`, `migrate_ran_at=2026-12-07T08:39:29Z`
- PM2 `dawntrader` restart count 730, online — equal to the record.
- Re-read again at the deploy turn; if it has moved, this section is amended before the deploy.

**Recovery, in the order the rollback headers state:** (1) `dt-deploy bf656884c9523498dafe1428f7a2ea5bf43d88ba --by cc-b`;
(2) `2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql`; (3) `2026-12-07-b-epoch-parity-fence-a-rollback.sql`.
Between (1) and (3) the old code runs against the new columns; the rollbacks are run straight after the redeploy to keep
that interval short.

## 3. DEPLOY sha — NOT YET NAMED, and why

Any sha carrying this batch's code also carries every commit between the serving sha and it: at the reviewed sha
`423b2eca0` that is 155 code-touching commits from about 25 batches, including NEW's four held deploys (2a-2d, KD-185
staging order) and B-SYMBOL-CLASS-IDENTITY (49). It would also restart the engine inside the B-ENTRY-GATE r6 span
(2026-12-08 21:00Z to 2026-12-15 08:00Z, KD-87). The slot is PM's to set (KD-229); the deploy sha is named here when it is.

## 4. N-2 — the retention sweep's real schedule and the window chosen

- Schedule: root crontab line 5 on staging, `15 2 * * *` (`server/scripts/b75-retention-run.sh`), daily at 02:15 UTC.
- Measured durations, every run in `b75-retention.log` + `.log.1` (54 runs, all with a DONE line): 337 s to 6,661 s.
  The longest would hold to about 04:06 UTC.
- Window chosen: start the deploy outside 02:00-04:30 UTC, AND check at the deploy turn that no
  `b75-retention-sweep` process is running (`pgrep -af b75-retention-sweep` empty). A2's failure mode if they do meet is
  fail-closed (serialization error, whole-file rollback, no restart).

## 5. Carried to Steps 7-11 (from the Step-4 rounds)

N-1 quote the `[db-migrate] deploy_sha=<40 hex>` line · ledger positive control: first boot logs
`calibration-epoch ledger reconciles to live: N cells, M ledger rows` with N = live `calibration_epoch` row count via
`dt-sql` (silence is not the control) · record notes (i) wildcard-only refusal, (ii) boot-only ledger check, (iii) exact
writer count · change-list header fix · straddler rate to PM.
