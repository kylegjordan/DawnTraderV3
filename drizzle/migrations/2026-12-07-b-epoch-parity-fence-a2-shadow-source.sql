-- B-EPOCH-PARITY-FENCE (row 99, #900/#901/#910) Step 3, deploy A, second file: the true calibration_source on the shadow
-- rows that existed before deploy A.
-- Scope:     Claude Comms and Packages/Scope Files/B_EPOCH_PARITY_FENCE_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_EPOCH_PARITY_FENCE_PRE_AUDIT.md (top delta block; P6.4, Langston
--            Step-2 shadow ruling (a))
--
-- WHY: 2026-12-07-b-epoch-parity-fence-a.sql adds vts_open_trades.calibration_source NOT NULL DEFAULT 'vts', so every
-- existing row reads 'vts'. That is wrong for the shadow rows (context->>'shadow' = 'true'): a shadow row is a paper_sim
-- or live observation the VTS runner carries (vts-runner.ts shadow open, context.mode = the trading mode). Measured on
-- staging 2026-12-07 with dt-sql: 291,299 rows, 251,107 of them shadow, every one with context->>'mode' = 'paper' (31
-- open, 251,076 closed); 0 shadow rows with any other mode; 0 rows whose shadow key is present but not 'true'.
-- Their epoch stays 0 (unstamped): only the SOURCE label is corrected, so a reader that groups by source does not
-- count 251,107 paper observations as VTS trades.
--
-- WHY A SEPARATE FILE: file A's ALTERs hold ACCESS EXCLUSIVE locks on closed_trades, active_open_positions and
-- vts_open_trades until its COMMIT. Rewriting 251,107 rows (~266 MB heap) inside that transaction would stall the old
-- code's paper trading and VTS for the whole rewrite. Here the UPDATE takes row locks only.
--
-- CONCURRENCY (census at origin/migration/aws-supabase, 2026-12-07): the only writers that UPDATE vts_open_trades are
-- in vts-trade-persistence.ts (markPendingMakerFilled, markOpenTradeClosed, the two weekend bulk flips) and every one
-- is predicated closed = false. The only DELETE is the b75-retention-sweep cron, which removes closed rows past the
-- retention window. So:
--   - the closed rows are updated first (no running-code updater; the sweep is the one contender);
--   - the 31-or-so open shadow rows are updated last, immediately before COMMIT, so the old code's close write on one
--     of them waits milliseconds, not the length of the bulk rewrite.
-- REPEATABLE READ makes the post-check read the same snapshot the UPDATEs used. If a running writer changes or deletes
-- a targeted row first, the UPDATE fails with a serialization error, the file rolls back whole, dt-deploy does not
-- restart, and the deploy is re-run. Do not deploy while the retention sweep is running (check its crontab at Step 6).
--
-- WHAT THIS DOES NOT COVER, stated: shadow rows the OLD code inserts after this file commits and before the restart
-- (the old shadow open does not write calibration_source, so they take the DEFAULT 'vts'). File B mops those up with
-- the same mapping and then asserts, permanently, that no shadow row carries 'vts'.
--
-- VALIDATE (Langston Step-4 R-4): file A adds vts_open_trades_calibration_source_check NOT VALID so its ACCESS EXCLUSIVE
-- transaction does not scan 336 MB. It is validated here, FIRST, before either UPDATE takes a row lock: VALIDATE
-- CONSTRAINT takes SHARE UPDATE EXCLUSIVE, which blocks neither reads nor the old code's writes, and running it before
-- the UPDATEs means no row lock is held across the scan. Every value A2 writes (paper_sim, live) is in the CHECK.
--
-- lock_timeout 5 s: a wedged row lock fails the deploy rather than stalling it.
-- Rollback: 2026-12-07-b-epoch-parity-fence-a2-shadow-source-rollback.sql — run it BEFORE file A's rollback.

BEGIN;

SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  bad text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM _migrations WHERE name = '2026-12-07-b-epoch-parity-fence-a.sql') THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2 refused: 2026-12-07-b-epoch-parity-fence-a.sql is not applied';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'vts_open_trades' AND column_name = 'calibration_source'
  ) THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2 refused: vts_open_trades.calibration_source does not exist';
  END IF;
  -- Refuse, rather than guess, any shadow row whose mode does not map to a learning source.
  SELECT string_agg(DISTINCT coalesce(context->>'mode', '<absent>'), ', ') INTO bad
    FROM vts_open_trades
   WHERE context->>'shadow' = 'true'
     AND (context->>'mode' IS NULL OR context->>'mode' NOT IN ('paper', 'live'));
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2 refused: shadow rows with an unmapped mode: %', bad;
  END IF;
END
$guard$;

ALTER TABLE vts_open_trades VALIDATE CONSTRAINT vts_open_trades_calibration_source_check;

-- Closed shadow rows first (no running-code updater).
UPDATE vts_open_trades
   SET calibration_source = CASE context->>'mode' WHEN 'paper' THEN 'paper_sim' WHEN 'live' THEN 'live' END
 WHERE context->>'shadow' = 'true'
   AND calibration_source = 'vts'
   AND closed = true;

-- Open shadow rows last, so any row lock the old code would wait on is held only until the COMMIT below.
UPDATE vts_open_trades
   SET calibration_source = CASE context->>'mode' WHEN 'paper' THEN 'paper_sim' WHEN 'live' THEN 'live' END
 WHERE context->>'shadow' = 'true'
   AND calibration_source = 'vts'
   AND closed = false;

DO $check$
DECLARE
  n int;
BEGIN
  -- Same snapshot as the UPDATEs: every shadow row they could see now carries its true source.
  SELECT count(*) INTO n FROM vts_open_trades
   WHERE context->>'shadow' = 'true' AND calibration_source = 'vts';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2: % shadow rows still carry calibration_source vts', n;
  END IF;
  -- And the mapping held: no shadow row's source disagrees with its mode.
  SELECT count(*) INTO n FROM vts_open_trades
   WHERE context->>'shadow' = 'true'
     AND calibration_source <> CASE context->>'mode' WHEN 'paper' THEN 'paper_sim' WHEN 'live' THEN 'live' END;
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2: % shadow rows carry a source that does not match their mode', n;
  END IF;
  -- And the source CHECK is validated, not merely enforced on new writes.
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname = 'vts_open_trades_calibration_source_check'
       AND conrelid = 'public.vts_open_trades'::regclass
       AND convalidated
  ) THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2: vts_open_trades_calibration_source_check is not validated';
  END IF;
  -- And no non-shadow row was touched.
  SELECT count(*) INTO n FROM vts_open_trades
   WHERE context->>'shadow' IS DISTINCT FROM 'true' AND calibration_source <> 'vts';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE A2: % non-shadow rows carry a source other than vts', n;
  END IF;
  RAISE NOTICE 'B-EPOCH-PARITY-FENCE A2: shadow rows by source: paper_sim %, live %',
    (SELECT count(*) FROM vts_open_trades WHERE context->>'shadow' = 'true' AND calibration_source = 'paper_sim'),
    (SELECT count(*) FROM vts_open_trades WHERE context->>'shadow' = 'true' AND calibration_source = 'live');
END
$check$;

COMMIT;
