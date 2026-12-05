-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-05-b-db-unreachable-posture-settings-max-age.sql (B-DB-UNREACHABLE-POSTURE PL-1, #1260).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code reads active_execution.settings_max_age_ms on
-- every promotion pass and every open, with NO code default: running this while that code serves refuses every new
-- open (SETTINGS_STALE, "the settings-age ceiling could not be read") until the row is back.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DELETE FROM module_constants
 WHERE module_name = 'active_execution' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'settings_max_age_ms';

DELETE FROM _migrations WHERE name = '2026-12-05-b-db-unreachable-posture-settings-max-age.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'active_execution' AND constant_name = 'settings_max_age_ms';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-DB-UNREACHABLE-POSTURE rollback: % settings_max_age_ms row(s) remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-05-b-db-unreachable-posture-settings-max-age.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-DB-UNREACHABLE-POSTURE rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
