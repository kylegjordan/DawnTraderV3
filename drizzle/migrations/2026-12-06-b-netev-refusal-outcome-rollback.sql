-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-06-b-netev-refusal-outcome.sql (B-NETEV-REFUSAL-INSTRUMENT, row 152, commit 2).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes into every object this file removes:
-- site C1 inserts entry_price, stop_price and target_price into switch_on_shadow_evidence, the outcome resolver
-- inserts into refusal_outcome and reads refusal_outcome.entry_quote_max_receipt_age_ms, and the B75 retention sweep
-- has refusal_outcome registered in its plain lane and reads refusal_outcome.hot_retention_days. A missing retention
-- constant ABORTS THE WHOLE NIGHT'S SWEEP for every table, so the code that registers the table must be gone before
-- this deletes the constant.
--
-- What is lost: every frozen outcome, and the three level values on C1's evidence rows (the rest of each evidence row
-- stays). The source refusal rows are untouched. Export refusal_outcome first if it is wanted: its source rows leave
-- the live database at 15 days, so an outcome older than that cannot be re-derived.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- This rolls back commit 2 only; commit 1's rollback (2026-12-06-b-netev-refusal-instrument-rollback.sql) runs after
-- this one if both are wanted, because this file's guard needs commit 1's columns present to re-apply.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE refusal_outcome;

ALTER TABLE switch_on_shadow_evidence
  DROP COLUMN entry_price,
  DROP COLUMN stop_price,
  DROP COLUMN target_price;

DELETE FROM module_constants
 WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name IN ('refusal_outcome.entry_quote_max_receipt_age_ms', 'refusal_outcome.hot_retention_days');

DELETE FROM _migrations WHERE name = '2026-12-06-b-netev-refusal-outcome.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.refusal_outcome') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: refusal_outcome still exists';
  END IF;
  SELECT count(*) INTO n FROM pg_attribute
   WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
     AND attname IN ('entry_price', 'stop_price', 'target_price') AND NOT attisdropped;
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: % level column(s) remain on switch_on_shadow_evidence', n;
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'data_lifecycle'
     AND constant_name IN ('refusal_outcome.entry_quote_max_receipt_age_ms', 'refusal_outcome.hot_retention_days');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: % data_lifecycle row(s) for refusal_outcome remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-06-b-netev-refusal-outcome.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
