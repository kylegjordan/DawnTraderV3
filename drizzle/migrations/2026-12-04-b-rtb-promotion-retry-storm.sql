-- B-RTB-PROMOTION-RETRY-STORM (#1136, sprint row 9j) Step 3 — the promotion park, its attempt counter, the two
-- rtb_promotion settings, and the drop of the writer-less missed_refreshes column.
-- Scope:     Claude Comms and Packages/Scope Files/B_RTB_PROMOTION_RETRY_STORM_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_RTB_PROMOTION_RETRY_STORM_PRE_AUDIT.md (§8.3 PARK design, §8 values,
--            §9 Langston r2 PROCEED with C-3/C-4/C-5; A-9 / P4 for the column drop)
--
-- WHAT:
--   * rtb_signals.promotion_parked_until timestamptz NULL — while it is in the future the ranker skips the row
--     (getRankedSignals). The row stays in the pool; nothing deletes it for being parked.
--   * rtb_signals.promotion_attempts integer NOT NULL DEFAULT 0 — charged failed opens since the last park expiry
--     (cheap failures weigh 1, costly ones 4). upsertRtbSignal leaves both columns out of its conflict SET, so a
--     re-admission of the same signal does not reset them.
--   * module_constants rtb_promotion.max_promotion_attempts = 20 and rtb_promotion.park_ms = 1800000 (30 minutes),
--     one row per ACTIVE asset class (crypto_spot, crypto_perp, xstock_spot, xstock_perp — the classes the registry
--     in shared/asset-classes.ts marks active). The reader asks for the exact class; a missing, unreadable or
--     non-positive value reads as 0 = OFF, which degrades to today's behaviour, logged once per setting and class.
--     The module is also on the B72 boot prefetch list, so a database with ZERO rtb_promotion rows refuses boot
--     (the B72 no-silent-fallback rule) — this file is what seeds them.
--   * DROP rtb_signals.missed_refreshes — no writer since the per-signal refresh retired (A3.R8: any failed
--     reconfirmation expires the row, so there is nothing to count). Recorded in DELETED_COMPONENTS_LOG.
-- WHY: #1136 — a signal whose open keeps failing was retried on every promotion cycle without limit. The cap and the
--     park bound that; the counter must survive re-admission or the cap never binds.
--
-- ON CONFLICT DO NOTHING keeps a hand-set value; the check below then refuses unless what is stored for each active
-- class is a positive jsonb number.
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-04-b-rtb-promotion-retry-storm-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.rtb_signals') IS NULL THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM refused: rtb_signals does not exist';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM refused: module_constants does not exist';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'rtb_signals'
                AND column_name IN ('promotion_parked_until', 'promotion_attempts')) THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM refused: rtb_signals already has promotion_parked_until or promotion_attempts';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public' AND table_name = 'rtb_signals' AND column_name = 'missed_refreshes') THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM refused: rtb_signals.missed_refreshes is already gone';
  END IF;
END $guard$;

ALTER TABLE rtb_signals
  ADD COLUMN promotion_parked_until timestamptz,
  ADD COLUMN promotion_attempts integer NOT NULL DEFAULT 0,
  DROP COLUMN missed_refreshes;

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES
  ('rtb_promotion', '*', 'crypto_spot', '*', '*', 'max_promotion_attempts', '20'::jsonb,      'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'crypto_spot', '*', '*', 'park_ms',                '1800000'::jsonb, 'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'crypto_perp', '*', '*', 'max_promotion_attempts', '20'::jsonb,      'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'crypto_perp', '*', '*', 'park_ms',                '1800000'::jsonb, 'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'xstock_spot', '*', '*', 'max_promotion_attempts', '20'::jsonb,      'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'xstock_spot', '*', '*', 'park_ms',                '1800000'::jsonb, 'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'xstock_perp', '*', '*', 'max_promotion_attempts', '20'::jsonb,      'b-rtb-promotion-retry-storm'),
  ('rtb_promotion', '*', 'xstock_perp', '*', '*', 'park_ms',                '1800000'::jsonb, 'b-rtb-promotion-retry-storm')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'rtb_signals'
     AND ((column_name = 'promotion_parked_until' AND data_type = 'timestamp with time zone' AND is_nullable = 'YES')
       OR (column_name = 'promotion_attempts' AND data_type = 'integer' AND is_nullable = 'NO'));
  IF n <> 2 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM check: expected the 2 new rtb_signals columns with their types, found %', n;
  END IF;
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND table_name = 'rtb_signals' AND column_name = 'missed_refreshes';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM check: rtb_signals.missed_refreshes still exists';
  END IF;
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'rtb_promotion' AND exchange = '*' AND strategy = '*' AND regime = '*'
     AND asset_class IN ('crypto_spot', 'crypto_perp', 'xstock_spot', 'xstock_perp')
     AND constant_name IN ('max_promotion_attempts', 'park_ms')
     AND jsonb_typeof(value) = 'number' AND (value #>> '{}')::numeric > 0;
  IF n <> 8 THEN
    RAISE EXCEPTION 'B-RTB-PROMOTION-RETRY-STORM check: expected 8 positive numeric rtb_promotion rows (2 settings x 4 active classes), found %', n;
  END IF;
END $check$;

COMMIT;
