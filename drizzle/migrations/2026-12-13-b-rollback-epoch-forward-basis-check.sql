-- B-ROLLBACK-EPOCH-FORWARD (row 121, #1262) commit 2, P7 / C-3: the epoch ledger admits the 'operator-run' basis.
-- Scope:     Claude Comms and Packages/Scope Files/B_ROLLBACK_EPOCH_FORWARD_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_ROLLBACK_EPOCH_FORWARD_PRE_AUDIT.md (A7, C-3, §5 P7)
--
-- WHY: a calibration epoch only moves forward (ADJUSTMENT_FRAMEWORK, CALIBRATION EPOCHS rule 9), so reverting a
-- migration that bumped one is itself a bump, and every bump carries a row in calibration_epoch_boundaries. A rollback
-- is run by hand: it has no runner, no deploy sha and no _migrations.applied_at of its own, so none of the four bases
-- fence-a's CHECK admits fits its row. This file adds a fifth, 'operator-run'.
--
-- WHAT AN 'operator-run' ROW LOOKS LIKE (written by the nine epoch-moving rollbacks, never by code):
--   kind 'bump', from_epoch = the cell's epoch before, to_epoch = from + 1, deploy_sha NULL (calibration_epoch_
--   boundaries_sha_check already demands NULL for every basis but 'runner'), deployed_at = now() inside the rollback,
--   deployed_window = [now(), now()], migration_file = the rollback file, and a citation naming the forward row its
--   verdict was copied from.
-- ONLY the basis CHECK is re-created; every other constraint on the table is unchanged.
--
-- No epoch moves here and no ledger row is written. lock_timeout 5 s, so a wedged ALTER fails the deploy (dt-deploy
-- then does not restart) instead of stalling.
-- Rollback: 2026-12-13-b-rollback-epoch-forward-basis-check-rollback.sql (it refuses while any 'operator-run' row exists).

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  def text;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD refused: calibration_epoch_boundaries does not exist (2026-12-07-b-epoch-parity-fence-a.sql first)';
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
     AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD refused: calibration_epoch_boundaries_basis_check does not exist';
  END IF;
  IF position('operator-run' IN def) > 0 THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD refused: the basis CHECK already admits operator-run (%)', def;
  END IF;
END $guard$;

ALTER TABLE calibration_epoch_boundaries DROP CONSTRAINT calibration_epoch_boundaries_basis_check;
ALTER TABLE calibration_epoch_boundaries ADD CONSTRAINT calibration_epoch_boundaries_basis_check CHECK (deployed_at_basis IN
  ('runner', 'runner-unstamped', '_migrations.applied_at', 'provenance-unknown-pre-ledger', 'operator-run'));

DO $check$
DECLARE
  def text;
BEGIN
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
     AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL OR position('operator-run' IN def) = 0 OR position('provenance-unknown-pre-ledger' IN def) = 0
     OR position('runner-unstamped' IN def) = 0 OR position('_migrations.applied_at' IN def) = 0 THEN
    RAISE EXCEPTION 'B-ROLLBACK-EPOCH-FORWARD: the re-created basis CHECK is not the expected five values (%)', def;
  END IF;
END $check$;

COMMIT;
