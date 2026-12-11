-- B-XSTOCK-BAR-AVAILABILITY Step 9, R2'': re-register the graded window after the R2' INCONCLUSIVE
-- (the stored 2026-12-10T00:15Z verdict stopped at the crypto read-instrument control, 120,062 ms on an
-- unindexed arrived_at scan, and discarded two FAIL terms it had already measured). Langston ruling
-- 2026-12-10 (Discord 1580730206371708969): cause confirmed, inconclusive accepted, register R2'' in the
-- same increment as the partial-verdict fix (a measured FAIL now publishes; the crypto control runs second).
-- Start Monday 2026-12-14T01:00:00Z = Sunday 20:00 ET, the venue's week open, the same shape as R2'.
-- Read by the R7 runner at start + 9 days + 10 minutes = 2026-12-23T01:10Z, so the first due cron fire is
-- 2026-12-24T00:15Z, and the read holds SEVEN complete-able venue sessions (ET dates 12-13, 12-14, 12-15,
-- 12-16, 12-17, 12-20, 12-21) for the five required; no US market holiday falls inside (12-25 is after the
-- read). Pre-registered cost, as R2': the 12-23 02:15Z sweep runs before any verdict and R7b holds the
-- 12-14 revision partition for one night (an expected sweep-hold warning that clears at the next sweep).
-- The gate reads the GOVERNING value from this row and requires it to equal the code constant
-- EXPECTED_GRADED_WINDOW_START (server/scripts/b-xstock-bar-availability-capacity-gate.ts) by
-- toISOString(); both move together in this commit. Exactly one row must change, or this aborts.
DO $$
DECLARE
  n integer;
BEGIN
  UPDATE module_constants
     SET value = to_jsonb('2026-12-14T01:00:00Z'::text),
         updated_by = 'b-xstock-bar-availability-r2doubleprime',
         updated_at = now()
   WHERE module_name = 'xstock_bar_availability'
     AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'graded_window_start';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 1 THEN
    RAISE EXCEPTION 'graded_window_start: expected exactly 1 row, updated %', n;
  END IF;
END
$$;
