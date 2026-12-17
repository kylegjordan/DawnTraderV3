-- #1273 / KD-240: a new crypto VTS cohort starts when the kernel receives the FX5 DI.
-- Fence A must already have created and backfilled the epoch ledger.
BEGIN;

SET LOCAL lock_timeout = '5s';

DO $epoch$
DECLARE
  live_epoch numeric;
  ledger_epoch integer;
  ledger_rows integer;
  matching_rows integer;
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

  -- Fence A includes two pre-ledger wildcard hand bumps on staging. Bootstrap never had those
  -- bumps. Match the creation and each of the four adjacent bumps at epochs 2–6 or 4–8.
  SELECT max(boundary.to_epoch), count(*), count(expected.migration_file)
  INTO ledger_epoch, ledger_rows, matching_rows
  FROM calibration_epoch_boundaries AS boundary
  LEFT JOIN (VALUES
    (0, '2026-06-12a-b5-evgap-units-epoch.sql'),
    (1, '2026-09-02-fg2-obj5c-vts-epoch-bump.sql'),
    (2, '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql'),
    (3, '2026-09-30-b-price-side-8a-p4c-inc3.sql'),
    (4, '2026-11-07-b-price-side-kd19-vts-epoch.sql')
  ) AS expected(step, migration_file)
    ON boundary.migration_file = expected.migration_file
   AND boundary.to_epoch = live_epoch - 4 + expected.step
   AND boundary.kind = CASE WHEN expected.step = 0 THEN 'creation' ELSE 'bump' END
   AND boundary.from_epoch IS NOT DISTINCT FROM CASE WHEN expected.step > 0 THEN boundary.to_epoch - 1 END
   AND boundary.parent_epoch IS NOT DISTINCT FROM CASE WHEN expected.step = 0 THEN boundary.to_epoch - 1 END
   AND boundary.kd207_verdict = 'class-local'
  WHERE boundary.source = 'vts' AND boundary.asset_class = 'crypto_spot';

  IF live_epoch NOT IN (6, 8) OR ledger_epoch IS DISTINCT FROM live_epoch
     OR ledger_rows <> 5 OR matching_rows <> 5 THEN
    RAISE EXCEPTION 'B-VTS-CRYPTO-DI-CARRY requires the bootstrap or staging crypto VTS lineage, found live % and ledger %',
      live_epoch, ledger_epoch;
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
    ('vts', 'crypto_spot', live_epoch, updated_epoch, NULL, 'bump', 'class-local',
     '2026-12-14-b-vts-crypto-di-carry-epoch.sql', 'B-VTS-CRYPTO-DI-CARRY',
     build_sha, now(), tstzrange(now(), now(), '[]'),
     CASE WHEN build_sha IS NULL THEN 'runner-unstamped' ELSE 'runner' END,
     'KD-240 / #1273, B_VTS_CRYPTO_DI_CARRY_PRE_AUDIT.md P5');

  -- Record this file before COMMIT so a runner stop after SQL success cannot strand the new
  -- epoch. The runner's usual subsequent INSERT uses ON CONFLICT DO NOTHING.
  INSERT INTO _migrations (name) VALUES ('2026-12-14-b-vts-crypto-di-carry-epoch.sql');
END $epoch$;

COMMIT;
