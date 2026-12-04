-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-04-b-rtb-promotion-retry-storm.sql (B-RTB-PROMOTION-RETRY-STORM, #1136).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code reads and writes rtb_signals.promotion_attempts
-- and promotion_parked_until (getRankedSignals filters on the park; the promotion finalize charges the counter), and it
-- lists rtb_promotion on the B72 boot prefetch, which REFUSES BOOT when that module has zero rows. Running this before
-- the previous sha serves would break the ranker and make the next restart fail.
--
-- The previous code does not read missed_refreshes either (no reader or writer since A3.R8), but the column is
-- restored so the table matches what the previous sha's schema declares. Its old values are not recoverable; every row
-- gets the column default 0, which is what any row written in the last months already held.
-- Dropping promotion_attempts / promotion_parked_until discards any live park: parked rows become rankable at once,
-- which is the behaviour of the previous sha.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE rtb_signals
  DROP COLUMN promotion_parked_until,
  DROP COLUMN promotion_attempts,
  ADD COLUMN missed_refreshes integer DEFAULT 0;

-- The DELETE below filters on the wildcard exchange/strategy/regime; the CHECK at the end does not. A hand-added
-- non-wildcard rtb_promotion row would survive the DELETE and make the CHECK refuse the rollback: fail-closed, by design
-- (Langston gate D note).
DELETE FROM module_constants
 WHERE module_name = 'rtb_promotion' AND exchange = '*' AND strategy = '*' AND regime = '*'
   AND constant_name IN ('max_promotion_attempts', 'park_ms');

DELETE FROM _migrations WHERE name = '2026-12-04-b-rtb-promotion-retry-storm.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'rtb_signals'
     AND column_name IN ('promotion_parked_until', 'promotion_attempts');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM rollback: % promotion column(s) remain on rtb_signals', n;
  END IF;
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'rtb_signals' AND column_name = 'missed_refreshes';
  IF n <> 1 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM rollback: rtb_signals.missed_refreshes was not restored';
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'rtb_promotion' AND constant_name IN ('max_promotion_attempts', 'park_ms');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM rollback: % rtb_promotion row(s) remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-04-b-rtb-promotion-retry-storm.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
