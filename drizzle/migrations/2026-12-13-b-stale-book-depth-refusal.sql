-- B-STALE-BOOK-DEPTH-REFUSAL (row 8b, #1085) increment 1, Step 3 P-2: the recorded depth-refusal readings.
-- Scope:     Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_STALE_BOOK_DEPTH_REFUSAL_PRE_AUDIT.md (§6, §14 P-2; r2 b5a5e7925)
--
-- WHAT: execution_attempt_audit gains 14 columns. ALL NULLABLE, NO DEFAULT, NO BACKFILL: a row written before this deploy
-- reads NULL in each, never a fabricated value, and a nullable column with no default is a catalogue change only (no
-- table rewrite). RECORD-ONLY: no gate reads any of them. Written by the promotion choke-point writer on depth refusals
-- (stale_book / no_book / thin_book), the consumption-freshness audit and the OPENED row (the control population).
--   book_age_ms                double precision  the age the depth gate judged (xStock: the merged row/tick age it already uses)
--   book_row_age_ms            double precision  xStock only: now − the depth row's own stamp
--     (both carry fractional ms on xStock — the row age is a DB epoch read — so they are doubles, as entry_book_age_ms;
--      a fractional value into bigint is refused by Postgres and would drop the whole audit row)
--   book_tick_age_ms           bigint   xStock only: now − the symbol's last ticker update receipt
--   book_gap_expected_ms       bigint   p95 of the symbol's last 64 in-epoch inter-arrival gaps; NULL under 8 samples
--   book_gap_samples           integer  gaps in that ring
--   book_gap_excluded          integer  gaps dropped since start because they straddled an epoch change
--   feed_live_symbols_short    integer  distinct symbols stamped inside the short window (crypto: trusted books only)
--   feed_live_window_short_ms  integer  that window's length (crypto 10000, xStock 15000), written so no reader assumes it
--   feed_live_symbols_long     integer  distinct symbols stamped inside the long window
--   feed_live_window_long_ms   integer  that window's length (60000 on both classes)
--   feed_tracked_trusted_books integer  crypto only: trusted books held at the refusal instant (the denominator)
--   feed_symbols_seen          integer  xStock only: symbols seen at least once since process start (monotone)
--   book_trust_state           text     crypto only: the adapter's trust state for the symbol
--   xstock_venue_session       text     xStock only: regular | extended | overnight | transition_pause | weekend_closed
-- The two denominators are different quantities and are never compared or pooled; each is NULL on the other class.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-13-b-stale-book-depth-refusal-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE execution_attempt_audit
  ADD COLUMN book_age_ms                double precision,
  ADD COLUMN book_row_age_ms            double precision,
  ADD COLUMN book_tick_age_ms           bigint,
  ADD COLUMN book_gap_expected_ms       bigint,
  ADD COLUMN book_gap_samples           integer,
  ADD COLUMN book_gap_excluded          integer,
  ADD COLUMN feed_live_symbols_short    integer,
  ADD COLUMN feed_live_window_short_ms  integer,
  ADD COLUMN feed_live_symbols_long     integer,
  ADD COLUMN feed_live_window_long_ms   integer,
  ADD COLUMN feed_tracked_trusted_books integer,
  ADD COLUMN feed_symbols_seen          integer,
  ADD COLUMN book_trust_state           text,
  ADD COLUMN xstock_venue_session       text;

DO $check$
DECLARE
  n_cols int;
BEGIN
  SELECT count(*) INTO n_cols
    FROM pg_attribute
   WHERE attrelid = 'public.execution_attempt_audit'::regclass AND NOT attisdropped
     AND attname IN ('book_age_ms', 'book_row_age_ms', 'book_tick_age_ms', 'book_gap_expected_ms', 'book_gap_samples',
                     'book_gap_excluded', 'feed_live_symbols_short', 'feed_live_window_short_ms',
                     'feed_live_symbols_long', 'feed_live_window_long_ms', 'feed_tracked_trusted_books',
                     'feed_symbols_seen', 'book_trust_state', 'xstock_venue_session');
  IF n_cols <> 14 THEN
    RAISE EXCEPTION 'B-STALE-BOOK-DEPTH-REFUSAL: expected 14 new columns on execution_attempt_audit, found %', n_cols;
  END IF;
END $check$;

COMMIT;
