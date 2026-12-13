-- Rollback for 2026-09-30-b-price-side-8a-p4c-inc3.sql (B-PRICE-SIDE-BY-JOB 8a-P4c increment 3). Operator-only; NOT in MANIFEST.
-- ⛔ RUN IT EXACTLY LIKE THIS, as deploy with the env sourced:   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f <this file>
--    One transaction: any refusal below rolls back every statement in it, the spread ceiling included.
-- Removes the VTS xStock exit spread ceiling and steps the two VTS class epochs FORWARD.
--
-- ★ EPOCH — IT MOVES FORWARD, NEVER BACK (B-ROLLBACK-EPOCH-FORWARD, #1045; ADJUSTMENT_FRAMEWORK CALIBRATION EPOCHS rule 9).
--   Undoing increment 3 changes what VTS records in both classes again, so each vts class row steps +1 once more. Stepping
--   it back (what this file did before) would re-join closes from before and after the change under one epoch number.
--   One ledger row per cell records the step: kind 'bump', verdict copied from the forward bump row, basis 'operator-run'.
-- ★ IT REFUSES unless the epoch ledger proves the latest step on BOTH vts/crypto_spot and vts/xstock_spot is this
--   increment's own bump or a later rollback's bump. One cell owned and the other not refuses the whole file: a later
--   batch's boundary on either cell would be buried. (It no longer keys on updated_by: later bumps overwrite that stamp.)
-- ★ IT NEEDS the epoch ledger (2026-12-07-b-epoch-parity-fence-a.sql) and its 'operator-run' basis (the
--   B-ROLLBACK-EPOCH-FORWARD basis-check migration). Without either it refuses: with no ledger it cannot prove whose
--   step is latest, so it does not guess.
-- ★ IT DELETES THE FORWARD MIGRATION'S `_migrations` ROW, so a later redeploy runs the forward file again (which steps
--   both cells once more, its updated_by guard no longer matching). A second run of this file therefore refuses.

BEGIN;

DROP TABLE IF EXISTS pg_temp._inc3rb_epoch_before;
CREATE TEMP TABLE _inc3rb_epoch_before ON COMMIT DROP AS
SELECT asset_class, constant_name, (value)::text::numeric AS v
FROM module_constants
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*';

-- GUARD: the ledger exists, accepts the operator-run basis, and proves the latest step on both cells is this increment's own.
DO $$
DECLARE
  def    text;
  n      int;
  cell   record;
  latest record;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION '[8a-P4c inc3 rollback] the epoch ledger calibration_epoch_boundaries is absent; without it this file cannot prove the latest vts steps are its own (apply 2026-12-07-b-epoch-parity-fence-a.sql first), refusing';
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
  FROM pg_constraint c
  WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
    AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL OR position('operator-run' IN def) = 0 THEN
    RAISE EXCEPTION '[8a-P4c inc3 rollback] the epoch ledger does not accept the operator-run basis yet (apply the B-ROLLBACK-EPOCH-FORWARD basis-check migration first), refusing';
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-30-b-price-side-8a-p4c-inc3.sql';
  IF n <> 1 THEN
    RAISE EXCEPTION '[8a-P4c inc3 rollback] the forward migration is not recorded as applied (% _migrations rows): already rolled back, or never applied, refusing', n;
  END IF;
  SELECT count(*) INTO n FROM _inc3rb_epoch_before WHERE constant_name = 'vts' AND asset_class IN ('crypto_spot', 'xstock_spot');
  IF n <> 2 THEN
    RAISE EXCEPTION '[8a-P4c inc3 rollback] expected the crypto_spot and xstock_spot vts epoch rows, found %', n;
  END IF;
  FOR cell IN
    SELECT asset_class, v FROM _inc3rb_epoch_before
    WHERE constant_name = 'vts' AND asset_class IN ('crypto_spot', 'xstock_spot')
    ORDER BY asset_class
  LOOP
    SELECT l.kind, l.migration_file, l.to_epoch INTO latest
    FROM calibration_epoch_boundaries l
    WHERE l.source = 'vts' AND l.asset_class = cell.asset_class
    ORDER BY l.to_epoch DESC
    LIMIT 1;
    IF NOT FOUND THEN
      RAISE EXCEPTION '[8a-P4c inc3 rollback] the ledger holds no step for vts/%, refusing', cell.asset_class;
    END IF;
    IF latest.migration_file IS NULL THEN
      RAISE EXCEPTION '[8a-P4c inc3 rollback] the latest step on vts/% (to_epoch %) has unknown provenance, refusing', cell.asset_class, latest.to_epoch;
    END IF;
    IF NOT ((latest.migration_file = '2026-09-30-b-price-side-8a-p4c-inc3.sql' AND latest.kind = 'bump')
            OR (latest.migration_file LIKE '%rollback.sql' AND latest.kind = 'bump')) THEN
      RAISE EXCEPTION '[8a-P4c inc3 rollback] the latest step on vts/% (to_epoch %, kind %) belongs to %, not to this increment or a later rollback; rolling back would bury that boundary, refusing the whole file', cell.asset_class, latest.to_epoch, latest.kind, latest.migration_file;
    END IF;
    IF cell.v IS DISTINCT FROM latest.to_epoch THEN
      RAISE EXCEPTION '[8a-P4c inc3 rollback] the live vts/% epoch % disagrees with the ledger''s latest step %, refusing', cell.asset_class, cell.v, latest.to_epoch;
    END IF;
    SELECT count(*) INTO n FROM calibration_epoch_boundaries
    WHERE source = 'vts' AND asset_class = cell.asset_class AND migration_file = '2026-09-30-b-price-side-8a-p4c-inc3.sql';
    IF n = 0 THEN
      RAISE EXCEPTION '[8a-P4c inc3 rollback] the ledger holds no row of the forward file for vts/% to copy the verdict from, refusing', cell.asset_class;
    END IF;
  END LOOP;
END $$;

-- The cells this file steps, their epoch before, and the verdict and epoch of the forward file's own ledger row.
DROP TABLE IF EXISTS pg_temp._inc3rb_cells;
CREATE TEMP TABLE _inc3rb_cells ON COMMIT DROP AS
SELECT b.constant_name AS source, b.asset_class, b.v AS from_epoch, f.kd207_verdict AS verdict, f.to_epoch AS forward_to
FROM _inc3rb_epoch_before b
CROSS JOIN LATERAL (
  SELECT l.kd207_verdict, l.to_epoch
  FROM calibration_epoch_boundaries l
  WHERE l.source = b.constant_name AND l.asset_class = b.asset_class
    AND l.migration_file = '2026-09-30-b-price-side-8a-p4c-inc3.sql'
  ORDER BY l.to_epoch DESC
  LIMIT 1
) f
WHERE b.constant_name = 'vts' AND b.asset_class IN ('crypto_spot', 'xstock_spot');

DELETE FROM module_constants
WHERE module_name = 'vts_xstock_touch' AND constant_name = 'exit_max_spread_fraction'
  AND asset_class = 'xstock_spot' AND updated_by = 'b-price-side-8a-p4c-inc3';

UPDATE module_constants
SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-price-side-8a-p4c-inc3-rollback', updated_at = now()
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND constant_name = 'vts' AND asset_class IN ('crypto_spot', 'xstock_spot');

INSERT INTO calibration_epoch_boundaries
  (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
   deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
SELECT c.source, c.asset_class, c.from_epoch, c.from_epoch + 1, NULL, 'bump', c.verdict,
       '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql', '8a-P4c inc3 (rollback)',
       NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run',
       'operator-run rollback of 2026-09-30-b-price-side-8a-p4c-inc3.sql; verdict copied from the forward bump row ('
         || c.source || ', ' || c.asset_class || ', to_epoch = ' || c.forward_to
         || ') - inference, not a fresh KD-207 ruling'
FROM _inc3rb_cells c;

DELETE FROM _migrations WHERE name = '2026-09-30-b-price-side-8a-p4c-inc3.sql';

-- POST-CHECK: both cells moved by exactly +1, nothing else moved, one ledger row per cell, the forward row is gone.
DO $$
DECLARE
  n   int;
  bad int;
BEGIN
  SELECT count(*) INTO n FROM _inc3rb_cells;
  IF n <> 2 THEN RAISE EXCEPTION '[8a-P4c inc3 rollback] expected two epoch cells to step, found %', n; END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-30-b-price-side-8a-p4c-inc3.sql';
  IF n <> 0 THEN RAISE EXCEPTION '[8a-P4c inc3 rollback] the forward migration is still recorded in _migrations'; END IF;
  SELECT count(*) INTO bad
  FROM _inc3rb_epoch_before b
  LEFT JOIN module_constants m
    ON m.module_name = 'calibration_epoch' AND m.exchange = '*' AND m.strategy = '*' AND m.regime = '*'
   AND m.asset_class = b.asset_class AND m.constant_name = b.constant_name
  WHERE m.value IS NULL
     OR (m.value)::text::numeric IS DISTINCT FROM
        b.v + CASE WHEN b.constant_name = 'vts' AND b.asset_class IN ('crypto_spot', 'xstock_spot') THEN 1 ELSE 0 END;
  IF bad <> 0 THEN RAISE EXCEPTION '[8a-P4c inc3 rollback] % epoch row(s) moved wrongly or vanished', bad; END IF;
  SELECT count(*) INTO n
  FROM _inc3rb_cells c
  JOIN calibration_epoch_boundaries l
    ON l.source = c.source AND l.asset_class = c.asset_class AND l.to_epoch = c.from_epoch + 1
   AND l.from_epoch = c.from_epoch AND l.kind = 'bump' AND l.deployed_at_basis = 'operator-run'
   AND l.migration_file = '2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql';
  IF n <> 2 THEN RAISE EXCEPTION '[8a-P4c inc3 rollback] expected two ledger rows recording the steps, found %', n; END IF;
  -- The spread-ceiling row is gone, keyed on its identity, not its stamp: a later write that re-stamped updated_by
  -- would make the keyed DELETE above match nothing, and this refuses instead of committing (Langston Step 4 C-1).
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'vts_xstock_touch' AND constant_name = 'exit_max_spread_fraction' AND asset_class = 'xstock_spot';
  IF n <> 0 THEN RAISE EXCEPTION '[8a-P4c inc3 rollback] % xStock spread-ceiling row(s) remain after the DELETE', n; END IF;
END $$;

COMMIT;
