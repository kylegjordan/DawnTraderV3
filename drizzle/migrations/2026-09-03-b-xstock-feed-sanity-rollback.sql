-- ROLLBACK for 2026-09-03-b-xstock-feed-sanity.sql (operator-only; NOT in MANIFEST).
-- ⛔ RUN IT EXACTLY LIKE THIS, as deploy with the env sourced:   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f <this file>
--    One transaction: any refusal below rolls back every statement in it, book_state included.
-- ⚠️ After the B-XSTOCK-FEED-SANITY code ships, b72-warmup asserts the twelve book_state rows at
-- boot — running this rollback WITHOUT reverting the code makes the server refuse to boot (by
-- design: fail-closed, no silent default). Revert the code first, then run this.
-- The three label columns are LEFT IN PLACE: dropping them destroys the historical re-cut, and a
-- nullable label column with no reader is inert. Drop them by hand only if a full revert is wanted.
--
-- ★ EPOCH — IT MOVES FORWARD, NEVER BACK (B-ROLLBACK-EPOCH-FORWARD, #1045; ADJUSTMENT_FRAMEWORK CALIBRATION EPOCHS rule 9).
--   The forward file CREATED the paper_sim/xstock_spot epoch row. Undoing the batch changes the meaning of xStock paper
--   closes again, so that row is KEPT and stepped FORWARD by one. Deleting it (what this file did before) would send every
--   xStock paper_sim read to the wildcard paper_sim epoch and re-join outcomes from before and after the batch.
--   One ledger row records the step: kind 'bump', verdict copied from the forward creation row, basis 'operator-run'.
-- ★ IT REFUSES unless the epoch ledger proves the latest step on that cell is this batch's own (its creation row) or a
--   later rollback's bump. Any other latest step is a later batch's boundary, which this rollback would bury.
-- ★ IT NEEDS the epoch ledger (2026-12-07-b-epoch-parity-fence-a.sql) and its 'operator-run' basis (the
--   B-ROLLBACK-EPOCH-FORWARD basis-check migration). Without either it refuses: with no ledger it cannot prove whose
--   step is latest, so it does not guess.
-- ★ IT DELETES THE FORWARD MIGRATION'S `_migrations` ROW (column `name`, scripts/db-migrate.ts), so a later redeploy runs
--   the forward file again instead of skipping it. A second run of this file therefore refuses (the forward file is no
--   longer recorded as applied).
-- ⚠️ A REDEPLOY OF THE FORWARD FILE AFTER THIS ROLLBACK DOES NOT STEP THE EPOCH: its epoch INSERT is ON CONFLICT DO
--   NOTHING, and the row this rollback keeps already exists. Re-landing the batch needs its own epoch step.

BEGIN;

DROP TABLE IF EXISTS pg_temp._xfsrb_epoch_before;
CREATE TEMP TABLE _xfsrb_epoch_before ON COMMIT DROP AS
SELECT asset_class, constant_name, (value)::text::numeric AS v
FROM module_constants
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*';

-- GUARD: the ledger exists, accepts the operator-run basis, and proves the latest step on the cell is this batch's own.
DO $$
DECLARE
  def    text;
  n      int;
  live_v numeric;
  latest record;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the epoch ledger calibration_epoch_boundaries is absent; without it this file cannot prove the latest step on paper_sim/xstock_spot is its own (apply 2026-12-07-b-epoch-parity-fence-a.sql first), refusing';
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
  FROM pg_constraint c
  WHERE c.conrelid = 'public.calibration_epoch_boundaries'::regclass
    AND c.conname = 'calibration_epoch_boundaries_basis_check';
  IF def IS NULL OR position('operator-run' IN def) = 0 THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the epoch ledger does not accept the operator-run basis yet (apply the B-ROLLBACK-EPOCH-FORWARD basis-check migration first), refusing';
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-03-b-xstock-feed-sanity.sql';
  IF n <> 1 THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the forward migration is not recorded as applied (% _migrations rows): already rolled back, or never applied, refusing', n;
  END IF;
  SELECT count(*), max(v) INTO n, live_v FROM _xfsrb_epoch_before WHERE asset_class = 'xstock_spot' AND constant_name = 'paper_sim';
  IF n <> 1 THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] expected the xstock_spot paper_sim epoch row, found %', n;
  END IF;
  SELECT l.kind, l.migration_file, l.to_epoch INTO latest
  FROM calibration_epoch_boundaries l
  WHERE l.source = 'paper_sim' AND l.asset_class = 'xstock_spot'
  ORDER BY l.to_epoch DESC
  LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the ledger holds no step for paper_sim/xstock_spot, refusing';
  END IF;
  IF latest.migration_file IS NULL THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the latest step on paper_sim/xstock_spot (to_epoch %) has unknown provenance, refusing', latest.to_epoch;
  END IF;
  IF NOT ((latest.migration_file = '2026-09-03-b-xstock-feed-sanity.sql' AND latest.kind IN ('creation', 'bump'))
          OR (latest.migration_file LIKE '%rollback.sql' AND latest.kind = 'bump')) THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the latest step on paper_sim/xstock_spot (to_epoch %, kind %) belongs to %, not to this batch or a later rollback; rolling back would bury that boundary, refusing', latest.to_epoch, latest.kind, latest.migration_file;
  END IF;
  IF live_v IS DISTINCT FROM latest.to_epoch THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the live paper_sim/xstock_spot epoch % disagrees with the ledger''s latest step %, refusing', live_v, latest.to_epoch;
  END IF;
  SELECT count(*) INTO n FROM calibration_epoch_boundaries
  WHERE source = 'paper_sim' AND asset_class = 'xstock_spot' AND migration_file = '2026-09-03-b-xstock-feed-sanity.sql';
  IF n = 0 THEN
    RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the ledger holds no row of the forward file for paper_sim/xstock_spot to copy the verdict from, refusing';
  END IF;
END $$;

-- The cell this file steps, its epoch before, and the verdict and epoch of the forward file's own ledger row.
DROP TABLE IF EXISTS pg_temp._xfsrb_cells;
CREATE TEMP TABLE _xfsrb_cells ON COMMIT DROP AS
SELECT b.constant_name AS source, b.asset_class, b.v AS from_epoch, f.kd207_verdict AS verdict, f.to_epoch AS forward_to
FROM _xfsrb_epoch_before b
CROSS JOIN LATERAL (
  SELECT l.kd207_verdict, l.to_epoch
  FROM calibration_epoch_boundaries l
  WHERE l.source = b.constant_name AND l.asset_class = b.asset_class
    AND l.migration_file = '2026-09-03-b-xstock-feed-sanity.sql'
  ORDER BY l.to_epoch DESC
  LIMIT 1
) f
WHERE b.asset_class = 'xstock_spot' AND b.constant_name = 'paper_sim';

DELETE FROM module_constants
WHERE module_name = 'book_state' AND asset_class IN ('xstock_spot')
  AND constant_name IN ('enabled','single_side_departure_k_rel','single_side_departure_floor_pct','other_side_hold_pct',
                        'last_hold_pct','trailing_spread_window_snaps','feed_read_enabled','feed_stub_fraction_f',
                        'feed_stub_window_ms','feed_cohort_floor','hollow_skip_cap','own_mark_deviation_d_pct');

UPDATE module_constants
SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-xstock-feed-sanity-rollback', updated_at = now()
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND asset_class = 'xstock_spot' AND constant_name = 'paper_sim';

INSERT INTO calibration_epoch_boundaries
  (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
   deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
SELECT c.source, c.asset_class, c.from_epoch, c.from_epoch + 1, NULL, 'bump', c.verdict,
       '2026-09-03-b-xstock-feed-sanity-rollback.sql', 'B-XSTOCK-FEED-SANITY (rollback)',
       NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run',
       'operator-run rollback of 2026-09-03-b-xstock-feed-sanity.sql; verdict copied from the forward creation row ('
         || c.source || ', ' || c.asset_class || ', to_epoch = ' || c.forward_to
         || ') - inference, not a fresh KD-207 ruling'
FROM _xfsrb_cells c;

DELETE FROM _migrations WHERE name = '2026-09-03-b-xstock-feed-sanity.sql';

-- POST-CHECK: the one cell moved by exactly +1, nothing else moved, one ledger row records it, the forward row is gone.
DO $$
DECLARE
  n   int;
  bad int;
BEGIN
  SELECT count(*) INTO n FROM _xfsrb_cells;
  IF n <> 1 THEN RAISE EXCEPTION '[b-xstock-feed-sanity rollback] expected one epoch cell to step, found %', n; END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-03-b-xstock-feed-sanity.sql';
  IF n <> 0 THEN RAISE EXCEPTION '[b-xstock-feed-sanity rollback] the forward migration is still recorded in _migrations'; END IF;
  SELECT count(*) INTO bad
  FROM _xfsrb_epoch_before b
  LEFT JOIN module_constants m
    ON m.module_name = 'calibration_epoch' AND m.exchange = '*' AND m.strategy = '*' AND m.regime = '*'
   AND m.asset_class = b.asset_class AND m.constant_name = b.constant_name
  WHERE m.value IS NULL
     OR (m.value)::text::numeric IS DISTINCT FROM
        b.v + CASE WHEN b.asset_class = 'xstock_spot' AND b.constant_name = 'paper_sim' THEN 1 ELSE 0 END;
  IF bad <> 0 THEN RAISE EXCEPTION '[b-xstock-feed-sanity rollback] % epoch row(s) moved wrongly or vanished', bad; END IF;
  SELECT count(*) INTO n
  FROM _xfsrb_cells c
  JOIN calibration_epoch_boundaries l
    ON l.source = c.source AND l.asset_class = c.asset_class AND l.to_epoch = c.from_epoch + 1
   AND l.from_epoch = c.from_epoch AND l.kind = 'bump' AND l.deployed_at_basis = 'operator-run'
   AND l.migration_file = '2026-09-03-b-xstock-feed-sanity-rollback.sql';
  IF n <> 1 THEN RAISE EXCEPTION '[b-xstock-feed-sanity rollback] expected one ledger row recording the step, found %', n; END IF;
END $$;

COMMIT;
