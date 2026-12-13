-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-07-b-open-refusal-durable-row.sql (B-OPEN-REFUSAL-DURABLE-ROW, row 8a, #1083, migration 2).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes every column this file removes (the
-- promotion choke-point writer), and the B75 retention sweep has execution_attempt_audit registered in its plain lane
-- and reads execution_attempt_audit.hot_retention_days. A missing retention constant ABORTS THE WHOLE NIGHT'S SWEEP for
-- every table, so the code that registers the table must be gone before this deletes the constant.
--
-- What is lost: the 13 column values on every row (the rows themselves stay, including REFUSED rows — the enum rollback
-- removes those). Export the columns first if they are wanted. Rows the sweep already moved to warm stay in warm.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- Run this BEFORE 2026-12-07-b-open-refusal-enum-rollback.sql.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE execution_attempt_audit
  DROP COLUMN open_fail_stage,
  DROP COLUMN stage_kind,
  DROP COLUMN attempted,
  DROP COLUMN rtb_row_id,
  DROP COLUMN promotion_verdict,
  DROP COLUMN finalize_result,
  DROP COLUMN asset_class,
  DROP COLUMN error_text,
  DROP COLUMN frame_age_ms,
  DROP COLUMN update_age_ms,
  DROP COLUMN cohort_t,
  DROP COLUMN cohort_warm,
  DROP COLUMN feed_read_enabled;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'execution_attempt_audit.hot_retention_days';

DELETE FROM _migrations WHERE name = '2026-12-07-b-open-refusal-durable-row.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM pg_attribute
   WHERE attrelid = 'public.execution_attempt_audit'::regclass AND NOT attisdropped
     AND attname IN ('open_fail_stage', 'stage_kind', 'attempted', 'rtb_row_id', 'promotion_verdict', 'finalize_result',
                     'asset_class', 'error_text', 'frame_age_ms', 'update_age_ms', 'cohort_t', 'cohort_warm',
                     'feed_read_enabled');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW rollback: % new column(s) remain on execution_attempt_audit', n;
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'execution_attempt_audit.hot_retention_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW rollback: % data_lifecycle row(s) for execution_attempt_audit remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-07-b-open-refusal-durable-row.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
