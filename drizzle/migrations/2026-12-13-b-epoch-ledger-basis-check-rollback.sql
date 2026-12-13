-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-13-b-epoch-ledger-basis-check.sql (B-ROLLBACK-EPOCH-FORWARD, row 121, P7 / C-3).
--
-- Puts calibration_epoch_boundaries_basis_check back to fence-a's four values, without 'operator-run'.
--
-- ⛔ IT REFUSES WHILE ANY 'operator-run' ROW EXISTS. Each such row is the only record that a hand-run rollback moved a
-- calibration epoch forward; the narrower CHECK cannot hold it, and deleting it would leave that bump with no ledger
-- row (the boot ledger check then reports the cell's live epoch as having no boundary). This file never deletes one.
-- TO PROCEED: export them
--   (dt-sql --csv -c "select * from calibration_epoch_boundaries where deployed_at_basis = 'operator-run'"),
-- keep the export with the rollback record, then DELETE THE EXPORTED ROWS BY HAND
--   (delete from calibration_epoch_boundaries where deployed_at_basis = 'operator-run'),
-- and re-run this file. The export is then the only record of those bumps. This file narrows a CHECK and never drops
-- the table, so the boot ledger check still reads the ledger: a deleted top-of-chain row leaves the live epoch above
-- the ledger's end, which it reports as DRIFT - ONE alert titled "Calibration-epoch ledger does not reconcile to live
-- settings" (key calibration-epoch-ledger-drift) listing every broken cell. ⚠ DO NOT treat a missing alert as a clean
-- deletion: while any unresolved row already holds that key, the new one is suppressed - and a hand-moved epoch, the
-- usual reason to be here, is exactly what raises that key. Recover by the route that alert names: a writer-unrecovered
-- ledger row citing the live row, through a reviewed migration. NEVER lower the epoch to match (ADJUSTMENT_FRAMEWORK
-- rule 9).
--
-- No code writes 'operator-run' rows (only the nine epoch-moving rollback files do), so no deploy order applies.
-- Run it BEFORE 2026-12-07-b-epoch-parity-fence-a-rollback.sql, which refuses while this file's _migrations row exists.
-- Removing the _migrations row is part of the rollback, so a later re-apply runs.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD rollback: calibration_epoch_boundaries does not exist, nothing to narrow';
  END IF;
  SELECT count(*) INTO n FROM calibration_epoch_boundaries WHERE deployed_at_basis = 'operator-run';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD rollback refused: % operator-run ledger row(s) exist; export them, delete the exported rows by hand, then re-run (this file''s header)', n;
  END IF;
END $guard$;

ALTER TABLE calibration_epoch_boundaries DROP CONSTRAINT calibration_epoch_boundaries_basis_check;
ALTER TABLE calibration_epoch_boundaries ADD CONSTRAINT calibration_epoch_boundaries_basis_check CHECK (deployed_at_basis IN
  ('runner', 'runner-unstamped', '_migrations.applied_at', 'provenance-unknown-pre-ledger'));

DELETE FROM _migrations WHERE name = '2026-12-13-b-epoch-ledger-basis-check.sql';

DO $check$
DECLARE
  def text;
  n int;
BEGIN
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
     AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL OR position('operator-run' IN def) > 0 THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD rollback: the basis CHECK is not back to the four values (%)', def;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-epoch-ledger-basis-check.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
