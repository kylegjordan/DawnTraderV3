-- B-BALANCE-CORRECTNESS-PROOF (#614, sprint row 87a) P8 / OBJ-6 — seed the money-held refusal-page threshold.
-- Scope:     Claude Comms and Packages/Scope Files/B_BALANCE_CORRECTNESS_PROOF_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_BALANCE_CORRECTNESS_PROOF_PRE_AUDIT.md §D.8 r3
--            (Langston gate D.8 PROCEED, N = 10, Discord 1586734669116735622)
--
-- WHAT: module_constants money_held.refusal_alert_streak = 10, the one global row (exchange, asset_class, strategy,
--   regime all '*'; the reader asks GLOBAL_KEY, module-constants-service.ts:106-111, and a scoped row would read as
--   absent). The value is a jsonb NUMBER, never the string "10": getCachedNumberRequired throws on a non-number
--   (module-constants-service.ts:502), which would page on the first refusal forever.
-- WHY N = 10 (measured, §D.8 r3): getMoneyHeld runs in bursts of about 2 calls on the engine's 30 s scan cycle (worst
--   seen 4; structural ceiling 7), so 10 consecutive refusals means the fault persisted across at least 5 independent
--   reads, about 120 s. The unit is calls.
-- The same commit adds money_held to the B72 boot prefetch (server/startup/b72-warmup.ts), which refuses boot if this
--   module has zero rows; this file is what seeds it.
-- ON CONFLICT DO NOTHING keeps a hand-set value; the check then refuses unless the stored global row is a jsonb
--   INTEGER >= 1, the exact complement of the reader (money-held-refusal-alert.ts:79, Number.isInteger(t) && t >= 1).
--   A hand-set 0.5 or 10.5 would otherwise pass here and turn the N path into the first-refusal path (Langston C-2).
-- Rollback: 2026-12-27-b-balance-correctness-proof-money-held-streak-seed-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-BALANCE-CORRECTNESS-PROOF seed refused: module_constants does not exist';
  END IF;
END $guard$;

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('money_held', '*', '*', '*', '*', 'refusal_alert_streak', '10'::jsonb, 'b-balance-correctness-proof')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'money_held' AND constant_name = 'refusal_alert_streak'
     AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND jsonb_typeof(value) = 'number'
     AND (value #>> '{}')::numeric = trunc((value #>> '{}')::numeric)
     AND (value #>> '{}')::numeric >= 1;
  IF n <> 1 THEN
    RAISE EXCEPTION 'B-BALANCE-CORRECTNESS-PROOF seed check: expected 1 global money_held.refusal_alert_streak row holding an integer >= 1, found %', n;
  END IF;
END $check$;

COMMIT;
