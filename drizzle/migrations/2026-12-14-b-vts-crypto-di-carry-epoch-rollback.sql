-- Operator-run rollback for row 99a. Run with psql -v ON_ERROR_STOP=1 before reverting the app.
-- The old behavior starts a distinct cohort at epoch 10. A later reintroduction needs a reviewed
-- successor migration since the original file only accepts epoch 8.
BEGIN;

SET LOCAL lock_timeout = '5s';

DO $epoch$
DECLARE
  live_epoch numeric;
  latest calibration_epoch_boundaries%ROWTYPE;
  updated_rows integer;
  updated_epoch numeric;
BEGIN
  SELECT value::text::numeric INTO STRICT live_epoch
  FROM module_constants
  WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
    AND asset_class = 'crypto_spot' AND constant_name = 'vts'
  FOR UPDATE;

  SELECT * INTO STRICT latest
  FROM calibration_epoch_boundaries
  WHERE source = 'vts' AND asset_class = 'crypto_spot'
  ORDER BY to_epoch DESC
  LIMIT 1;

  IF live_epoch IS DISTINCT FROM 9 OR latest.to_epoch IS DISTINCT FROM 9
     OR latest.from_epoch IS DISTINCT FROM 8 OR latest.kind IS DISTINCT FROM 'bump'
     OR latest.migration_file IS DISTINCT FROM '2026-12-14-b-vts-crypto-di-carry-epoch.sql' THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY rollback requires the row 99a boundary at live epoch 9, found epoch % and %', live_epoch, latest.migration_file;
  END IF;

  UPDATE module_constants
  SET value = to_jsonb(value::text::numeric + 1), updated_by = 'b-vts-crypto-di-carry-rollback', updated_at = now()
  WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
    AND asset_class = 'crypto_spot' AND constant_name = 'vts'
  RETURNING value::text::numeric INTO updated_epoch;
  GET DIAGNOSTICS updated_rows = ROW_COUNT;
  IF updated_rows <> 1 OR updated_epoch IS DISTINCT FROM live_epoch + 1 THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY rollback expected one crypto VTS epoch bump, found % rows and epoch %', updated_rows, updated_epoch;
  END IF;

  INSERT INTO calibration_epoch_boundaries
    (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
     deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
  VALUES
    ('vts', 'crypto_spot', 9, 10, NULL, 'bump', latest.kd207_verdict,
     '2026-12-14-b-vts-crypto-di-carry-epoch-rollback.sql', 'B-VTS-CRYPTO-DI-CARRY (rollback)',
     NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run',
     'Operator-run rollback of row 99a, verdict copied from its forward boundary');

  DELETE FROM _migrations WHERE name = '2026-12-14-b-vts-crypto-di-carry-epoch.sql';
  GET DIAGNOSTICS updated_rows = ROW_COUNT;
  IF updated_rows <> 1 THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY rollback expected one applied forward migration record, found %', updated_rows;
  END IF;
END $epoch$;

COMMIT;
