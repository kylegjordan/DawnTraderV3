-- ROLLBACK for 2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql — RUN BY HAND, before deploying a pre-batch sha.
--
-- ⛔ AN EPOCH ONLY MOVES FORWARD. Rolling the code back changes the meaning of the crypto rows AGAIN (VTS fills return to
-- the midpoint and exits to the mark; paper's resting fills return to the mark), so this bumps vts/crypto_spot AND
-- paper_sim/crypto_spot by +1 once more rather than decrementing — a decrement would re-join post-rollback rows to a
-- pre-batch epoch they no longer match in time. The paper_sim/crypto_spot row created by the forward file is KEPT.
--    ⛔ RUN IT EXACTLY LIKE THIS, as deploy with the env sourced:   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f <this file>
--    One transaction: any refusal below rolls back every statement in it.
-- ★ One ledger row per cell records the step (B-ROLLBACK-EPOCH-FORWARD, #1045; ADJUSTMENT_FRAMEWORK CALIBRATION EPOCHS
--   rule 9): kind 'bump', verdict copied from the forward file's own row for that cell, basis 'operator-run'.
-- ★ IT REFUSES unless the epoch ledger proves the latest step on EVERY cell it moves is the forward file's own row (its
--   bump, or the creation row it made) or a later rollback's bump. One cell owned and another not refuses the whole file:
--   a later batch's boundary on any cell would be buried.
-- ★ IT NEEDS the epoch ledger (2026-12-07-b-epoch-parity-fence-a.sql) and its 'operator-run' basis
--   (2026-12-13-b-rollback-epoch-forward-basis-check.sql). Without either it refuses: with no ledger it cannot prove whose
--   step is latest, so it does not guess.
-- ★ IT DELETES THE FORWARD MIGRATION'S `_migrations` ROW (column `name`, scripts/db-migrate.ts), so a later redeploy of
--   the batch runs the forward file again and bumps again. A second run of this file therefore refuses.

BEGIN;

DROP TABLE IF EXISTS pg_temp._p3rb_epoch_before;
CREATE TEMP TABLE _p3rb_epoch_before ON COMMIT DROP AS
SELECT asset_class, constant_name, (value)::text::numeric AS v
FROM module_constants
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*';

-- GUARD: the ledger exists, accepts the operator-run basis, and proves the latest step on every cell is the forward file's own.
DO $$
DECLARE
  def    text;
  n      int;
  cell   record;
  latest record;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION '[8a-P3 epoch rollback] the epoch ledger calibration_epoch_boundaries is absent; without it this file cannot prove the latest steps are its own (apply 2026-12-07-b-epoch-parity-fence-a.sql first), refusing';
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
  FROM pg_constraint c
  WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
    AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL OR position('operator-run' IN def) = 0 THEN
    RAISE EXCEPTION '[8a-P3 epoch rollback] the epoch ledger does not accept the operator-run basis yet (apply 2026-12-13-b-rollback-epoch-forward-basis-check.sql first), refusing';
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql';
  IF n <> 1 THEN
    RAISE EXCEPTION '[8a-P3 epoch rollback] the forward migration is not recorded as applied (% _migrations rows): already rolled back, or never applied, refusing', n;
  END IF;
  SELECT count(*) INTO n FROM _p3rb_epoch_before WHERE asset_class = 'crypto_spot' AND constant_name IN ('vts', 'paper_sim');
  IF n <> 2 THEN
    RAISE EXCEPTION '[8a-P3 epoch rollback] expected the crypto_spot vts and paper_sim epoch rows, found %', n;
  END IF;
  FOR cell IN
    SELECT constant_name, asset_class, v FROM _p3rb_epoch_before
    WHERE asset_class = 'crypto_spot' AND constant_name IN ('vts', 'paper_sim')
    ORDER BY constant_name, asset_class
  LOOP
    SELECT l.kind, l.migration_file, l.to_epoch INTO latest
    FROM calibration_epoch_boundaries l
    WHERE l.source = cell.constant_name AND l.asset_class = cell.asset_class
    ORDER BY l.to_epoch DESC
    LIMIT 1;
    IF NOT FOUND THEN
      RAISE EXCEPTION '[8a-P3 epoch rollback] the ledger holds no step for %/%, refusing', cell.constant_name, cell.asset_class;
    END IF;
    IF latest.migration_file IS NULL THEN
      RAISE EXCEPTION '[8a-P3 epoch rollback] the latest step on %/% (to_epoch %) has unknown provenance, refusing', cell.constant_name, cell.asset_class, latest.to_epoch;
    END IF;
    IF NOT ((latest.migration_file = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql' AND latest.kind IN ('creation', 'bump'))
            OR (latest.migration_file LIKE '%rollback.sql' AND latest.kind = 'bump')) THEN
      RAISE EXCEPTION '[8a-P3 epoch rollback] the latest step on %/% (to_epoch %, kind %) belongs to %, not to the forward file or a later rollback; rolling back would bury that boundary, refusing the whole file', cell.constant_name, cell.asset_class, latest.to_epoch, latest.kind, latest.migration_file;
    END IF;
    IF cell.v IS DISTINCT FROM latest.to_epoch THEN
      RAISE EXCEPTION '[8a-P3 epoch rollback] the live %/% epoch % disagrees with the ledger''s latest step %, refusing', cell.constant_name, cell.asset_class, cell.v, latest.to_epoch;
    END IF;
    SELECT count(*) INTO n FROM calibration_epoch_boundaries
    WHERE source = cell.constant_name AND asset_class = cell.asset_class AND migration_file = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql';
    IF n = 0 THEN
      RAISE EXCEPTION '[8a-P3 epoch rollback] the ledger holds no row of the forward file for %/% to copy the verdict from, refusing', cell.constant_name, cell.asset_class;
    END IF;
  END LOOP;
END $$;

-- The cells this file steps, their epoch before, and the verdict and epoch of the forward file's own ledger row.
DROP TABLE IF EXISTS pg_temp._p3rb_cells;
CREATE TEMP TABLE _p3rb_cells ON COMMIT DROP AS
SELECT b.constant_name AS source, b.asset_class, b.v AS from_epoch, f.kd207_verdict AS verdict, f.to_epoch AS forward_to
FROM _p3rb_epoch_before b
CROSS JOIN LATERAL (
  SELECT l.kd207_verdict, l.to_epoch
  FROM calibration_epoch_boundaries l
  WHERE l.source = b.constant_name AND l.asset_class = b.asset_class
    AND l.migration_file = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql'
  ORDER BY l.to_epoch DESC
  LIMIT 1
) f
WHERE b.asset_class = 'crypto_spot' AND b.constant_name IN ('vts', 'paper_sim');

UPDATE module_constants
SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-price-side-8a-p3-rollback'
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND asset_class = 'crypto_spot' AND constant_name IN ('vts', 'paper_sim');

INSERT INTO calibration_epoch_boundaries
  (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
   deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
SELECT c.source, c.asset_class, c.from_epoch, c.from_epoch + 1, NULL, 'bump', c.verdict,
       '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql', '8a-P3 (rollback)',
       NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run',
       'operator-run rollback of 2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql; verdict copied from the forward file''s row ('
         || c.source || ', ' || c.asset_class || ', to_epoch = ' || c.forward_to
         || ') - inference, not a fresh KD-207 ruling'
FROM _p3rb_cells c;

DELETE FROM _migrations WHERE name = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql';

-- POST-CHECK: every cell moved by exactly +1, nothing else moved, one ledger row per cell, the forward row is gone.
DO $$
DECLARE
  n   int;
  bad int;
BEGIN
  SELECT count(*) INTO n FROM _p3rb_cells;
  IF n <> 2 THEN RAISE EXCEPTION '[8a-P3 epoch rollback] expected 2 epoch cell(s) to step, found %', n; END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql';
  IF n <> 0 THEN RAISE EXCEPTION '[8a-P3 epoch rollback] the forward migration is still recorded in _migrations'; END IF;
  SELECT count(*) INTO bad
  FROM _p3rb_epoch_before b
  LEFT JOIN module_constants m
    ON m.module_name = 'calibration_epoch' AND m.exchange = '*' AND m.strategy = '*' AND m.regime = '*'
   AND m.asset_class = b.asset_class AND m.constant_name = b.constant_name
  WHERE m.value IS NULL
     OR (m.value)::text::numeric IS DISTINCT FROM
        b.v + CASE WHEN b.asset_class = 'crypto_spot' AND b.constant_name IN ('vts', 'paper_sim') THEN 1 ELSE 0 END;
  IF bad <> 0 THEN RAISE EXCEPTION '[8a-P3 epoch rollback] % epoch row(s) moved wrongly or vanished', bad; END IF;
  SELECT count(*) INTO n
  FROM _p3rb_cells c
  JOIN calibration_epoch_boundaries l
    ON l.source = c.source AND l.asset_class = c.asset_class AND l.to_epoch = c.from_epoch + 1
   AND l.from_epoch = c.from_epoch AND l.kind = 'bump' AND l.deployed_at_basis = 'operator-run'
   AND l.migration_file = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql';
  IF n <> 2 THEN RAISE EXCEPTION '[8a-P3 epoch rollback] expected 2 ledger row(s) recording the steps, found %', n; END IF;
END $$;

COMMIT;
