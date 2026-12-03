-- B-COST-ENV-CAPTURE (KD-142) Step 3 P1 + P2 — a durable record of the cost environment, one row per asset class
-- every 5 minutes.
-- Scope:     Claude Comms and Packages/Scope Files/B_COST_ENV_CAPTURE_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_COST_ENV_CAPTURE_PRE_AUDIT.md (§7 P1, P2; findings F-b, F-e, F-f, F-g)
--
-- WHAT: table cost_environment_snapshots. Each row records, for one asset class at one moment, the fee schedule in
-- force (taker + maker, signed — an xStock maker fee is a rebate), the spread the system was seeing (p50/p95 + sample
-- count), the modeled slippage, which engine was running (paper | live, or NULL with the reason) and whether this class
-- was active in it, and the build that wrote the row. Each component carries a provenance label so a reader can tell a
-- configured fee from a measured spread from a modeled default; a value that could not be read is NULL with a reason,
-- never a zero.
-- WHY: module_constants keeps one value per key and an update overwrites it, so the fee schedule in force on a past day
-- is otherwise unrecoverable (F-b); amr_decision_ledger keeps only a blended score with no mode (F-c).
--
-- The CHECKs make the honesty rules structural:
--   * trading_mode is paper|live, or NULL only WITH a mode_reason; class_active is NULL whenever the mode is unknown;
--   * every fee/spread/slippage numeric refuses NaN and +/-Infinity (Postgres 17 numeric holds all three, and
--     'NaN' = 'NaN' is TRUE, so `col = col` would not reject it — pre-audit §9 Q4); NULL still passes;
--   * a NULL fee, spread or slippage value carries its reason (fee_reason / spread_reason / slippage_reason);
--   * build_sha is a full 40-hex commit — the writer refuses to start rather than write a guessed one.
--
-- P2: seeds data_lifecycle 'cost_environment_snapshots.hot_retention_days' = 30 (a jsonb NUMBER, scope '*'), which
-- the B75 retention sweep reads for the plain-lane registration this batch adds. A missing constant aborts the WHOLE
-- night's sweep, so this seed must land before the code that registers the table (dt-deploy runs db:migrate before the
-- restart). ON CONFLICT DO NOTHING keeps a hand-set value, and the check below then refuses unless what is stored is a
-- positive jsonb number.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-03-b-cost-env-capture-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.cost_environment_snapshots') IS NOT NULL THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE P1 refused: cost_environment_snapshots already exists';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE P2 refused: module_constants does not exist';
  END IF;
END $guard$;

CREATE TABLE cost_environment_snapshots (
  id                   bigserial PRIMARY KEY,
  captured_at          timestamptz NOT NULL,
  asset_class          text        NOT NULL,
  trading_mode         text,
  mode_reason          text,
  class_active         boolean,
  fee_taker_frac       numeric,
  fee_maker_frac       numeric,
  fee_provenance       text        NOT NULL,
  fee_reason           text,
  spread_p50_frac      numeric,
  spread_p95_frac      numeric,
  spread_sample_count  integer,
  spread_provenance    text        NOT NULL,
  spread_reason        text,
  slippage_frac        numeric,
  slippage_provenance  text        NOT NULL,
  slippage_reason      text,
  build_sha            text        NOT NULL,
  CONSTRAINT cost_env_asset_class_chk       CHECK (asset_class IN ('crypto_spot', 'xstock_spot')),
  -- The IS NOT NULL arm is load-bearing: with trading_mode NULL, `trading_mode IN (...)` is NULL, the OR is then
  -- NULL when mode_reason is also NULL, and a CHECK that evaluates to NULL PASSES. Without it a row with neither a
  -- mode nor a reason is accepted. The integration test's {trading_mode NULL, mode_reason NULL} case is the mutation
  -- proof: against the arm-less form it inserts, so the test fails.
  CONSTRAINT cost_env_mode_chk              CHECK ((trading_mode IS NOT NULL AND trading_mode IN ('paper', 'live'))
                                                   OR (trading_mode IS NULL AND mode_reason IS NOT NULL)),
  CONSTRAINT cost_env_class_active_chk      CHECK (trading_mode IS NOT NULL OR class_active IS NULL),
  CONSTRAINT cost_env_fee_provenance_chk    CHECK (fee_provenance = 'configured'),
  CONSTRAINT cost_env_spread_provenance_chk CHECK (spread_provenance IN ('measured', 'cache_unmarked')),
  CONSTRAINT cost_env_slip_provenance_chk   CHECK (slippage_provenance = 'modeled_default'),
  CONSTRAINT cost_env_fee_taker_finite_chk  CHECK (fee_taker_frac  NOT IN ('NaN', 'Infinity', '-Infinity')),
  CONSTRAINT cost_env_fee_maker_finite_chk  CHECK (fee_maker_frac  NOT IN ('NaN', 'Infinity', '-Infinity')),
  CONSTRAINT cost_env_spread_p50_finite_chk CHECK (spread_p50_frac NOT IN ('NaN', 'Infinity', '-Infinity')),
  CONSTRAINT cost_env_spread_p95_finite_chk CHECK (spread_p95_frac NOT IN ('NaN', 'Infinity', '-Infinity')),
  CONSTRAINT cost_env_slippage_finite_chk   CHECK (slippage_frac   NOT IN ('NaN', 'Infinity', '-Infinity')),
  CONSTRAINT cost_env_fee_reason_chk        CHECK ((fee_taker_frac IS NOT NULL AND fee_maker_frac IS NOT NULL)
                                                   OR fee_reason IS NOT NULL),
  CONSTRAINT cost_env_spread_reason_chk     CHECK ((spread_p50_frac IS NOT NULL AND spread_p95_frac IS NOT NULL)
                                                   OR spread_reason IS NOT NULL),
  CONSTRAINT cost_env_slippage_reason_chk   CHECK (slippage_frac IS NOT NULL OR slippage_reason IS NOT NULL),
  CONSTRAINT cost_env_sample_count_chk      CHECK (spread_sample_count IS NULL OR spread_sample_count >= 0),
  CONSTRAINT cost_env_build_sha_chk         CHECK (build_sha ~ '^[0-9a-f]{40}$'),
  CONSTRAINT cost_env_class_captured_uniq   UNIQUE (asset_class, captured_at)
);

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'cost_environment_snapshots.hot_retention_days', '30'::jsonb,
        'b-cost-env-capture')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cons int;
  v      jsonb;
  n_seed int;
BEGIN
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.cost_environment_snapshots'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 17 THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE P1: expected 17 check/unique constraints on cost_environment_snapshots, found %', n_cons;
  END IF;
  SELECT count(*) INTO n_seed
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'cost_environment_snapshots.hot_retention_days';
  IF n_seed <> 1 THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE P2: expected exactly one data_lifecycle row for cost_environment_snapshots.hot_retention_days, found % (a narrow-scope row would mint the sweep''s narrow-scope alert)', n_seed;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'cost_environment_snapshots.hot_retention_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-COST-ENV-CAPTURE P2: cost_environment_snapshots.hot_retention_days at scope * must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
