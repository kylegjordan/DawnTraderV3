-- B-VTS-REPLAY-GAPS (#1265, #1266; MASTER_PLAN OLD item 5) Step 3, pre-audit §5 P-1.4.
-- Scope:     Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md (§5 P-1.3, P-1.4)
--
-- WHAT: seeds ablation_framework '*' 'b67_0_open_trade_wait_days' = 10 (a jsonb NUMBER of days).
-- The nightly replay (server/scripts/replay-ablation.ts) now scores a VTS learning record only from its own trade.
-- A record whose trade is still open stays pending; once it has waited longer than this many days it is still
-- held, and one alert names it (dedupe key vts-replay-open-past-bound). The replay reads this setting with no
-- default: a missing row skips the VTS scoring for that night and raises the breakage alert
-- ablation-open-trade-wait-constant-missing. So this seed must land before the code (dt-deploy runs db:migrate
-- before the restart).
-- ON CONFLICT DO NOTHING keeps a hand-set value; the check below then refuses unless what is stored at scope '*'
-- is a positive jsonb number, and unless it is the only row of that name (a narrow-scope row would be read for
-- some records and not others).
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-13-b-vts-replay-gaps-open-trade-wait-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run it.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS refused: module_constants does not exist';
  END IF;
END $guard$;

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('ablation_framework', '*', '*', '*', '*', 'b67_0_open_trade_wait_days', '10'::jsonb, 'b-vts-replay-gaps')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  v      jsonb;
  n_rows int;
BEGIN
  SELECT count(*) INTO n_rows
    FROM module_constants
   WHERE module_name = 'ablation_framework' AND constant_name = 'b67_0_open_trade_wait_days';
  IF n_rows <> 1 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS: expected exactly one ablation_framework row for b67_0_open_trade_wait_days, found %', n_rows;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'ablation_framework' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'b67_0_open_trade_wait_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS: b67_0_open_trade_wait_days at scope * must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
