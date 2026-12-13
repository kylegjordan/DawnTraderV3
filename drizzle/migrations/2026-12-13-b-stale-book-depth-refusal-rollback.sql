-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-13-b-stale-book-depth-refusal.sql (B-STALE-BOOK-DEPTH-REFUSAL, row 8b, #1085, increment 1).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes every column this file removes.
-- What is lost: the 14 column values on every row (the rows themselves stay). Export them first if they are wanted —
-- they are the OBJ-2 recorded population increment 2 trains on.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE execution_attempt_audit
  DROP COLUMN book_age_ms,
  DROP COLUMN book_row_age_ms,
  DROP COLUMN book_tick_age_ms,
  DROP COLUMN book_gap_expected_ms,
  DROP COLUMN book_gap_samples,
  DROP COLUMN book_gap_excluded,
  DROP COLUMN feed_live_symbols_short,
  DROP COLUMN feed_live_window_short_ms,
  DROP COLUMN feed_live_symbols_long,
  DROP COLUMN feed_live_window_long_ms,
  DROP COLUMN feed_tracked_trusted_books,
  DROP COLUMN feed_symbols_seen,
  DROP COLUMN book_trust_state,
  DROP COLUMN xstock_venue_session;

DELETE FROM _migrations WHERE name = '2026-12-13-b-stale-book-depth-refusal.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM pg_attribute
   WHERE attrelid = 'public.execution_attempt_audit'::regclass AND NOT attisdropped
     AND attname IN ('book_age_ms', 'book_row_age_ms', 'book_tick_age_ms', 'book_gap_expected_ms', 'book_gap_samples',
                     'book_gap_excluded', 'feed_live_symbols_short', 'feed_live_window_short_ms',
                     'feed_live_symbols_long', 'feed_live_window_long_ms', 'feed_tracked_trusted_books',
                     'feed_symbols_seen', 'book_trust_state', 'xstock_venue_session');
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-STALE-BOOK-DEPTH-REFUSAL rollback: % new column(s) remain on execution_attempt_audit', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-stale-book-depth-refusal.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-STALE-BOOK-DEPTH-REFUSAL rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
