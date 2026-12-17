-- #1273 / KD-240: a new crypto VTS cohort starts when the kernel receives the FX5 DI.
-- Fence A must already have created and backfilled the epoch ledger.
BEGIN;

SET LOCAL lock_timeout = '5s';

DO $epoch$
DECLARE
  live_epoch numeric;
  ledger_epoch integer;
  updated_rows integer;
  updated_epoch numeric;
  build_sha text := NULLIF(current_setting('dawntrader.deploy_sha', true), '');
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY requires the Fence A epoch ledger';
  END IF;

  SELECT value::text::numeric INTO STRICT live_epoch
  FROM module_constants
  WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
    AND asset_class = 'crypto_spot' AND constant_name = 'vts'
  FOR UPDATE;

  SELECT to_epoch INTO ledger_epoch
  FROM calibration_epoch_boundaries
  WHERE source = 'vts' AND asset_class = 'crypto_spot'
  ORDER BY to_epoch DESC
  LIMIT 1;

  IF live_epoch IS DISTINCT FROM 8 OR ledger_epoch IS DISTINCT FROM 8 THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY requires live and ledger crypto VTS epoch 8, found % and %', live_epoch, ledger_epoch;
  END IF;

  UPDATE module_constants
  SET value = to_jsonb(value::text::numeric + 1), updated_by = 'b-vts-crypto-di-carry', updated_at = now()
  WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
    AND asset_class = 'crypto_spot' AND constant_name = 'vts'
  RETURNING value::text::numeric INTO updated_epoch;
  GET DIAGNOSTICS updated_rows = ROW_COUNT;
  IF updated_rows <> 1 OR updated_epoch IS DISTINCT FROM live_epoch + 1 THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY expected one crypto VTS epoch bump, found % rows and epoch %', updated_rows, updated_epoch;
  END IF;

  INSERT INTO calibration_epoch_boundaries
    (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
     deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
  VALUES
    ('vts', 'crypto_spot', 8, 9, NULL, 'bump', 'class-local',
     '2026-12-14-b-vts-crypto-di-carry-epoch.sql', 'B-VTS-CRYPTO-DI-CARRY',
     build_sha, now(), tstzrange(now(), now(), '[]'),
     CASE WHEN build_sha IS NULL THEN 'runner-unstamped' ELSE 'runner' END,
     'KD-240 / #1273, B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md P5');
END $epoch$;

COMMIT;
