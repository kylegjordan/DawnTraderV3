-- ROLLBACK for 2026-12-23-b-ws-reconnect-thresholds.sql (not in MANIFEST).
-- ⛔ NOT part of a fallback. The reviewed fallback build ignores these two rows, so they stay in place while it runs
-- (pre-audit A5). Running this file needs its own approval, AFTER the code that reads the rows is rolled back: with that
-- code deployed, removing them makes the reconnect term NOT GRADED, which holds the feed alert clear and raises the
-- crew alert `feed-health-reconnect-config-unusable`.
-- Exact keys only, seed-owned only, unchanged values only: an operator override (a different value or updated_by) is
-- never removed here. The DO block reports what it left behind.
BEGIN;
DELETE FROM module_constants
 WHERE module_name = 'feed_health' AND asset_class = 'crypto_spot' AND exchange = '*' AND strategy = '*' AND regime = '*'
   AND updated_by = 'b-ws-reconnect-backoff-reset'
   AND ((constant_name = 'warning_reconnects' AND value = '3'::jsonb)
     OR (constant_name = 'critical_reconnects' AND value = '5'::jsonb));
DO $$
DECLARE left_behind integer;
BEGIN
  SELECT count(*) INTO left_behind FROM module_constants
   WHERE module_name = 'feed_health' AND constant_name IN ('warning_reconnects', 'critical_reconnects');
  IF left_behind > 0 THEN
    RAISE NOTICE 'reconnect rollback: % row(s) not seed-owned or changed were LEFT in place', left_behind;
  END IF;
END $$;
COMMIT;
