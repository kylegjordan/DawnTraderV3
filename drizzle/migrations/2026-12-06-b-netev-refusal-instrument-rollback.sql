-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-06-b-netev-refusal-instrument.sql (B-NETEV-REFUSAL-INSTRUMENT, row 152, commit 1).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes into every object this file removes:
-- site C1 inserts signal_id and calibration_epoch into switch_on_shadow_evidence, the capture ledger inserts into
-- refusal_capture_ledger every minute, and the B75 retention sweep has the ledger registered in its plain lane and
-- reads refusal_capture_ledger.hot_retention_days. A missing retention constant ABORTS THE WHOLE NIGHT'S SWEEP for
-- every table, so the code that registers the ledger must be gone before this deletes the constant.
--
-- What is lost: the ledger rows, and the signal_id / calibration_epoch values on C1's evidence rows (the rest of each
-- evidence row stays). The archive rows written by sites A0, A1 and B1 stay: their signalId lives inside gate_decision,
-- which this file does not touch; only the lookup index on it goes. Export the ledger first if it is wanted.
--
-- The index: dropping the parent index drops every partition index ATTACHED to it. A partition index the attach
-- script built but had not yet attached (the script was interrupted) is not attached, so the loop below drops those by
-- their name pattern, <partition>_signal_id_idx.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP INDEX IF EXISTS signal_eval_archive_signal_id;

DO $leaves$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT ci.relname AS idx
      FROM pg_inherits inh
      JOIN pg_index i     ON i.indrelid = inh.inhrelid
      JOIN pg_class ci    ON ci.oid = i.indexrelid
     WHERE inh.inhparent = 'public.signal_eval_archive'::regclass
       AND ci.relname LIKE 'signal\_eval\_archive\_%\_signal\_id\_idx'
  LOOP
    EXECUTE format('DROP INDEX IF EXISTS public.%I', r.idx);
  END LOOP;
END $leaves$;

DROP TABLE refusal_capture_ledger;

ALTER TABLE switch_on_shadow_evidence
  DROP COLUMN signal_id,
  DROP COLUMN calibration_epoch;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'refusal_capture_ledger.hot_retention_days';

DELETE FROM _migrations WHERE name = '2026-12-06-b-netev-refusal-instrument.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.refusal_capture_ledger') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: refusal_capture_ledger still exists';
  END IF;
  IF to_regclass('public.signal_eval_archive_signal_id') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: index signal_eval_archive_signal_id still exists';
  END IF;
  SELECT count(*) INTO n
    FROM pg_inherits inh
    JOIN pg_index i  ON i.indrelid = inh.inhrelid
    JOIN pg_class ci ON ci.oid = i.indexrelid
   WHERE inh.inhparent = 'public.signal_eval_archive'::regclass
     AND ci.relname LIKE 'signal\_eval\_archive\_%\_signal\_id\_idx';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: % partition signal_id index(es) remain', n;
  END IF;
  SELECT count(*) INTO n FROM pg_attribute
   WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
     AND attname IN ('signal_id', 'calibration_epoch') AND NOT attisdropped;
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: % added column(s) remain on switch_on_shadow_evidence', n;
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'refusal_capture_ledger.hot_retention_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: % data_lifecycle row(s) for refusal_capture_ledger.hot_retention_days remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-06-b-netev-refusal-instrument.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
