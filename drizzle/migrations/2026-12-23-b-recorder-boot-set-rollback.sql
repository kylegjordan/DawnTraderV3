-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-23-b-recorder-boot-set.sql (B-RECORDER-BOOT-SET, row 118, #1072, P1).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes one row into crypto_recorder_boots at
-- every boot; with the table gone that write fails, and the writer's fail-open path then raises one warning alert per
-- boot. Removing the code first avoids that.
--
-- What is lost: the boot rows, and with them the ability to rebuild the recorder's population across restarts since the
-- deploy. Export the table first if it is wanted. The recorder itself, its data and the refresh rows are untouched.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE crypto_recorder_boots;

DELETE FROM _migrations WHERE name = '2026-12-23-b-recorder-boot-set.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.crypto_recorder_boots') IS NOT NULL THEN
    RAISE EXCEPTION 'B-RECORDER-BOOT-SET rollback: crypto_recorder_boots still exists';
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-23-b-recorder-boot-set.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-RECORDER-BOOT-SET rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
