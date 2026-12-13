-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-07-b-epoch-parity-fence-a.sql (B-EPOCH-PARITY-FENCE, row 99, deploy A).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes calibration_epoch on every
-- closed_trades, active_open_positions and vts_open_trades insert, writes vts_open_trades.calibration_source, reads both
-- back on restart, and its boot check reads calibration_epoch_boundaries. Dropping those while that code runs turns
-- every paper open, every VTS open and every restart into an error.
-- If deploy B (2026-12-07-b-epoch-parity-fence-b.sql) has been applied, run ITS rollback first: it restores the
-- DEFAULT 0 this file's guard does not need, but the order keeps each file reversing only what it added.
-- Then run 2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql, which removes A2's _migrations row; this
-- file drops the column A2 wrote, so without that step a re-apply would skip A2 and leave the shadow rows on 'vts'.
--
-- What is lost: every calibration_epoch stamp and calibration_source value written since deploy A, and the boundary
-- ledger (its back-fill is re-derived from _migrations and module_constants on re-apply; any row a later migration
-- inserted is not). calibration_state comes back on closed_trades and active_open_positions with its former default;
-- no writer ever set it (pre-audit A9), so the default is the value every row held.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
--
-- ⛔ IT REFUSES IN TWO CASES (B-ROLLBACK-EPOCH-FORWARD, row 121, P9), BEFORE ANYTHING IS DROPPED:
--  (1) ANY ledger row with deployed_at_basis = 'operator-run' exists. Each is the only record that a hand-run rollback
--      moved a calibration epoch forward, and the back-fill on re-apply re-derives only from _migrations and
--      module_constants, so dropping the table would lose it silently. Export them first
--      (dt-sql --csv -c "select * from calibration_epoch_boundaries where deployed_at_basis = 'operator-run'").
--  (2) 2026-12-13-b-epoch-ledger-basis-check.sql is still recorded in _migrations. Run its rollback FIRST: dropping
--      the table here takes that file's widened CHECK with it, and a re-apply of this batch would then skip it, leaving
--      a ledger the nine epoch-moving rollbacks refuse to write.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NOT NULL THEN
    SELECT count(*) INTO n FROM calibration_epoch_boundaries WHERE deployed_at_basis = 'operator-run';
    IF n <> 0 THEN
      RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE rollback refused: % operator-run ledger row(s) exist; export them first (see this file''s header), this rollback never drops one', n;
    END IF;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-epoch-ledger-basis-check.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE rollback refused: 2026-12-13-b-epoch-ledger-basis-check.sql is still applied; run 2026-12-13-b-epoch-ledger-basis-check-rollback.sql first';
  END IF;
END $guard$;

DROP TABLE calibration_epoch_boundaries;

ALTER TABLE vts_open_trades
  DROP COLUMN calibration_source,
  DROP COLUMN calibration_epoch;
ALTER TABLE closed_trades         DROP COLUMN calibration_epoch;
ALTER TABLE active_open_positions DROP COLUMN calibration_epoch;

ALTER TABLE closed_trades         ADD COLUMN calibration_state text NOT NULL DEFAULT 'pre_calibration_xstock_2026_05';
ALTER TABLE active_open_positions ADD COLUMN calibration_state text NOT NULL DEFAULT 'pre_calibration_xstock_2026_05';

DELETE FROM _migrations WHERE name = '2026-12-07-b-epoch-parity-fence-a.sql';

DO $check$
DECLARE
  n int;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE rollback: calibration_epoch_boundaries still exists';
  END IF;
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name IN ('closed_trades', 'active_open_positions', 'vts_open_trades')
     AND column_name IN ('calibration_epoch', 'calibration_source');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE rollback: % stamp columns remain', n;
  END IF;
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND column_name = 'calibration_state'
     AND table_name IN ('closed_trades', 'active_open_positions', 'vts_open_trades');
  IF n <> 3 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE rollback: expected calibration_state on all three tables, found %', n;
  END IF;
END
$check$;

COMMIT;
