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
- Measured durations, AMENDED 2026-12-11 (Langston, `1580758645967421602`). Population: every `DONE` line in
  `/var/log/dawntrader/b75-retention.log.1` + `b75-retention.log`, runs started 2026-06-02 to 2026-12-10, **192 runs**, each
  paired with its own `started at` line (192 of 192). Distribution: min 1 s, p50 284 s, p90 926 s, **max 11,059 s (3.07 h)**.
  It is bimodal: the four longest are all month boundaries, 07-31 11,059 s, 08-31 10,824 s, 10-01 9,573 s,
  12-01 6,662 s. From the 02:15 start the worst run ends about **05:19 UTC**; an ordinary day's p90 ends about 02:31.
  The earlier figure (54 runs, 337-6,661 s) was the last 54 `DONE` lines only (re-derived: the last 54 give exactly
  min 337.8 s, max 6,661.9 s), not every run as it said, and its maximum was its most recent member.
- Lock-duration risk carried into (c) is **A2, not A**: A's DDL is catalogue-only; A2 runs `VALIDATE CONSTRAINT` over
  about 336 MB and rewrites about 251k rows (~266 MB), rehearsed on 6 synthetic rows. At Step 7, quote A2's two
  `UPDATE n` counts against the shadow count re-read immediately before the deploy.
- Window chosen, AMENDED 2026-12-11 (Langston, `1580760607462785045`): an avoid-band on START times does not price A2's
  own duration, which is unmeasured at scale (6 synthetic rows rehearsed against ~251k rows / ~266 MB), and
  `pgrep` sees only a sweep already running, never one that starts mid-migration. So the rule is anchored to the
  sweep's own completion, not to a duration estimate: **start the deploy only after that day's sweep has logged its
  `DONE` line in `b75-retention.log` (read at the deploy turn, naming the line), and no later than 01:00 UTC the next
  day** (Langston's 01:00-04:30 no-start band, with its upper edge replaced by the logged DONE line); AND
  `pgrep -af b75-retention-sweep` empty at the deploy turn. The 01:00 edge leaves A2 at least 75 minutes before the next
  02:15 sweep; that A2 fits in 75 minutes at ~266 MB is NOT measured (stated, not assumed away). This holds on any date, including a month boundary,
  without leaning on the measured band. On 12-31 / 01-01 specifically the band above is not established (only 12-01 is
  post-daily-partition, and that sweep drops ~31 daily partitions per table across six tables), so the DONE-line anchor
  is the only guard used there. A2's failure mode if they still meet is fail-closed (serialization error, whole-file
  rollback, no restart): a lost deploy, not corruption.
- Gate tightenings, 2026-12-11 (Langston, `1580762674382250208`), both applied at the deploy turn:
  **R1:** the `DONE` line carries no date and no run_id (`[B75 sweep] DONE — examined=… duration_ms=… held=…`), so
  yesterday's DONE would satisfy "a DONE line is present" while today's 02:15 sweep is still running. The gate
  therefore names the DONE line AND its own preceding `[B75 sweep] started at <ISO> run_id=…` line bearing that day's
  date, both with line numbers (the same pairing the 192-run measurement above used).
  **R2:** `b75-retention.log` has no `/etc/logrotate.d` entry and one rotation in the corpus (`.log.1` 06-02→11-30,
  `.log` from 12-01), so its cadence is unestablished. The named DONE/started pair may be read from `.log` **or its
  rotation, if the file rotated inside the window**; neither found fails the gate closed.
  The flock-skip line (`skipping this invocation`) has 0 occurrences across both files / 192 runs, so its silence is
  not cited for anything.

## 5. Carried to Steps 7-11 (from the Step-4 rounds)

N-1 quote the `[db-migrate] deploy_sha=<40 hex>` line · ledger positive control: first boot logs
`calibration-epoch ledger reconciles to live: N cells, M ledger rows` with N = live `calibration_epoch` row count via
`dt-sql` (silence is not the control) · record notes (i) wildcard-only refusal, (ii) boot-only ledger check, (iii) exact
writer count · change-list header fix · straddler rate to PM.
