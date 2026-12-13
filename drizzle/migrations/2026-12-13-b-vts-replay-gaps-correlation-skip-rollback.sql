-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-13-b-vts-replay-gaps-correlation-skip.sql (B-VTS-REPLAY-GAPS, P-4.2).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes into what this file removes: the
-- correlation-skip recorder upserts into correlation_skip_daily at every skip, and the B75 retention sweep has the
-- table registered in its plain lane and reads correlation_skip_daily.hot_retention_days. A missing retention constant
-- ABORTS THE WHOLE NIGHT'S SWEEP for every table, so the code that registers the table must be gone before this
-- deletes the constant. (With the table gone and the recorder still running, every write fails and raises the
-- recorder's once-per-process sink alert; trading is unaffected, the write is fire-and-forget.)
--
-- What is lost: the skip counts still hot. Days already archived by the sweep stay in warm storage. Export the table
-- first if the hot days are wanted.
-- Removing the _migrations row is part of the rollback, so a later re-apply runs.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE correlation_skip_daily;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'correlation_skip_daily.hot_retention_days';

DELETE FROM _migrations WHERE name = '2026-12-13-b-vts-replay-gaps-correlation-skip.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.correlation_skip_daily') IS NOT NULL THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS rollback: correlation_skip_daily still exists';
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'correlation_skip_daily.hot_retention_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS rollback: % data_lifecycle row(s) for correlation_skip_daily.hot_retention_days remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-vts-replay-gaps-correlation-skip.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
