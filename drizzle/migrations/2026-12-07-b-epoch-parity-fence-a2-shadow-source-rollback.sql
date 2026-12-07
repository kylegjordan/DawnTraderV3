-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql (B-EPOCH-PARITY-FENCE, row 99, deploy A).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST. Run this BEFORE 2026-12-07-b-epoch-parity-fence-a-rollback.sql (that file
-- drops the column this one writes). If file B has been applied, run ITS rollback first.
--
-- What it does: returns every shadow row with epoch 0 (the rows A2 relabelled, plus any the old code wrote after it)
-- to calibration_source 'vts', the value file A's DEFAULT gave them, and removes A2's ledger row so a re-apply runs.
-- Shadow rows the NEW code wrote carry a non-zero epoch resolved against their true source; they are left as they are,
-- because relabelling a stamped row would make its stamp lie about which source it was resolved against. If file A is
-- rolled back next, the column goes with them.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

UPDATE vts_open_trades
   SET calibration_source = 'vts'
 WHERE context->>'shadow' = 'true'
   AND calibration_epoch = 0
   AND calibration_source <> 'vts';

DELETE FROM _migrations WHERE name = '2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM vts_open_trades
   WHERE context->>'shadow' = 'true' AND calibration_epoch = 0 AND calibration_source <> 'vts';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2 rollback: % unstamped shadow rows still relabelled', n;
  END IF;
END
$check$;

COMMIT;
