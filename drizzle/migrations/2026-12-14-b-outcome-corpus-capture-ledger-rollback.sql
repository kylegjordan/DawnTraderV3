-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-14-b-outcome-corpus-capture-ledger.sql (B-OUTCOME-CORPUS-CAPTURE, row 103, P4e).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes into the object this file removes: the
-- capture ledger inserts into outcome_corpus_capture_ledger every minute, and the B75 retention sweep has the ledger
-- registered in its plain lane and reads outcome_corpus_capture_ledger.hot_retention_days. A missing retention constant
-- ABORTS THE WHOLE NIGHT'S SWEEP for every table, so the code that registers the ledger must be gone before this
-- deletes the constant.
--
-- What is lost: the ledger rows only. The exit records and the closed-trade metadata the ledger counted stay. Export
-- the ledger first if it is wanted.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE outcome_corpus_capture_ledger;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'outcome_corpus_capture_ledger.hot_retention_days';

DELETE FROM _migrations WHERE name = '2026-12-14-b-outcome-corpus-capture-ledger.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.outcome_corpus_capture_ledger') IS NOT NULL THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE rollback: outcome_corpus_capture_ledger still exists';
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'outcome_corpus_capture_ledger.hot_retention_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE rollback: % data_lifecycle row(s) for outcome_corpus_capture_ledger.hot_retention_days remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-14-b-outcome-corpus-capture-ledger.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
