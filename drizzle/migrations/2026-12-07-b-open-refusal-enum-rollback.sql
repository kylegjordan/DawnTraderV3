-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-07-b-open-refusal-enum.sql (B-OPEN-REFUSAL-DURABLE-ROW, row 8a, #1083, migration 1).
--
-- ORDER: on the PREVIOUS SHA, AFTER 2026-12-07-b-open-refusal-durable-row-rollback.sql. The batch's writer inserts
-- REFUSED; older code writes only OPENED and BLOCKED, so once the previous sha runs nothing new needs the value.
--
-- PostgreSQL cannot drop a value from an enum, so this REBUILDS the type (rename → create → cast → drop), per the
-- pre-audit §13. Leaving the value would also be safe on every earlier sha (precedent: 2026-11-05-b-balance-session-
-- pairing-block-reasons-rollback.sql clears only the ledger row); the rebuild is chosen so a rollback leaves the type
-- exactly as it was. ⚠️ COSTS, stated:
--   - every REFUSED row is DELETED first (it cannot be cast to the old type). Export them first if they are wanted.
--   - ALTER COLUMN … TYPE REWRITES execution_attempt_audit and its indexes under an ACCESS EXCLUSIVE lock; the previous
--     sha's audit inserts wait for it. Run it when the table is small (after a retention sweep) or accept the wait.
--     lock_timeout bounds only the wait to TAKE the lock, not the rewrite.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DELETE FROM execution_attempt_audit WHERE decision = 'REFUSED';

ALTER TYPE execution_decision RENAME TO execution_decision_pre_refused;
CREATE TYPE execution_decision AS ENUM ('OPENED', 'BLOCKED');
ALTER TABLE execution_attempt_audit
  ALTER COLUMN decision TYPE execution_decision USING decision::text::execution_decision;
DROP TYPE execution_decision_pre_refused;

DELETE FROM _migrations WHERE name = '2026-12-07-b-open-refusal-enum.sql';

DO $check$
DECLARE
  labels text[];
  n      int;
BEGIN
  SELECT array_agg(e.enumlabel ORDER BY e.enumsortorder) INTO labels
    FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
   WHERE t.typname = 'execution_decision';
  IF labels IS DISTINCT FROM ARRAY['OPENED', 'BLOCKED']::text[] THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW enum rollback: execution_decision is %, expected {OPENED,BLOCKED}', labels;
  END IF;
  IF to_regtype('execution_decision_pre_refused') IS NOT NULL THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW enum rollback: the renamed old type still exists';
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-07-b-open-refusal-enum.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW enum rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
