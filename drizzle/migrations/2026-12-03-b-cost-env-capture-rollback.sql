-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-03-b-cost-env-capture.sql (B-COST-ENV-CAPTURE KD-142, P1 + P2).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code does two things this file undoes the ground
-- under: the cost-environment writer inserts into cost_environment_snapshots every 5 minutes, and the B75 retention
-- sweep has the table registered in its plain lane and reads cost_environment_snapshots.hot_retention_days. A
-- missing retention constant ABORTS THE WHOLE NIGHT'S SWEEP for every table, so the code that registers the table
-- must be gone before this deletes the constant.
--
-- This drops the table and every row in it. The rows are a record of the past cost environment that nothing else
-- holds (that is why the table exists), so export them first if they are wanted.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE cost_environment_snapshots;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'cost_environment_snapshots.hot_retention_days';

DELETE FROM _migrations WHERE name = '2026-12-03-b-cost-env-capture.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.cost_environment_snapshots') IS NOT NULL THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE rollback: cost_environment_snapshots still exists';
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'cost_environment_snapshots.hot_retention_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE rollback: % data_lifecycle row(s) for cost_environment_snapshots.hot_retention_days remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-03-b-cost-env-capture.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
