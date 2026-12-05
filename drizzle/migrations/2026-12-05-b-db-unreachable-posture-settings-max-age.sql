-- B-DB-UNREACHABLE-POSTURE (#1260, list item 2d) Step 3, PL-1 — the settings-age ceiling for new opens.
-- Scope:     Claude Comms and Packages/Scope Files/B_DB_UNREACHABLE_POSTURE_SCOPE.md (objective 1)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_DB_UNREACHABLE_POSTURE_PRE_AUDIT.md (PL-1; Langston Step-2 PROCEED)
--
-- WHAT:
--   * module_constants active_execution.settings_max_age_ms = 360000 (6 minutes), global row ('*' everywhere).
--     server/services/settings-staleness-gate.ts compares it with the age of the oldest cached settings module
--     (module-constants-service getOldestSettingsAgeMs: the time since that module's last SUCCESSFUL refresh). Older
--     than the ceiling ⇒ no new position is opened (stage SETTINGS_STALE, RESTORE_GLOBAL) and the promotion loop pauses.
--     Held positions keep being managed; only opens are refused.
--   * 360000 = the 5-minute TEC refresh plus 1 minute of grace. The module-constants refresher runs every 60 s, so a
--     healthy engine sits far below it.
-- WHY: #1260 — when the database stopped answering, the cache kept serving its last values with nothing saying how old
--     they were, and new positions could open on hours-old settings.
--
-- NO CODE DEFAULT (CLAUDE.md rule 15): a missing or non-numeric row refuses every open, so this file must land with the
-- code. ON CONFLICT DO NOTHING keeps a hand-set value; the check below then refuses unless the stored value is a
-- positive jsonb number.
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-05-b-db-unreachable-posture-settings-max-age-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-DB-UNREACHABLE-POSTURE refused: module_constants does not exist';
  END IF;
END $guard$;

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('active_execution', '*', '*', '*', '*', 'settings_max_age_ms', '360000'::jsonb, 'b-db-unreachable-posture')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'active_execution' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'settings_max_age_ms'
     AND jsonb_typeof(value) = 'number' AND (value #>> '{}')::numeric > 0;
  IF n <> 1 THEN
    RAISE EXCEPTION 'B-DB-UNREACHABLE-POSTURE check: expected 1 positive numeric active_execution.settings_max_age_ms row, found %', n;
  END IF;
END $check$;

COMMIT;
