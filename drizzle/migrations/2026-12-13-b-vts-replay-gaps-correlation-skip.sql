-- B-VTS-REPLAY-GAPS (#1265/#1266, MASTER_PLAN OLD item 5) Step 3: P-4.2, the correlation-skip counter.
-- Scope:     Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_SCOPE.md (OBJ-4)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_VTS_REPLAY_GAPS_PRE_AUDIT.md (§3.6 the site census; §5 P-4)
--
-- WHAT: correlation_skip_daily, one row per UTC day per (site, asset class, symbol, reason), counting every time the
-- pair-correlation factor (B68.3) was skipped at one of the census points. Written by
-- server/services/correlation-skip-recorder.ts as an upsert-increment
-- (ON CONFLICT (day_start, site, asset_class, symbol, reason) DO UPDATE SET count = count + 1), fire-and-forget, so a
-- failed write never blocks a trading decision. The id column exists for the B75 plain retention lane, which deletes
-- by id in timestamp order; day_start leads the unique key, so the lane's range scan on day_start has an index.
-- The (site, reason) check holds exactly the census points the recorder names: a pair outside it is refused, so a new
-- skip point cannot be counted without a migration that names it.
--
-- Seeds data_lifecycle 'correlation_skip_daily.hot_retention_days' = 90 (a jsonb NUMBER, scope '*'), which the B75
-- retention sweep reads for the plain-lane registration this batch adds (archive: true — export to warm, then delete).
-- The plan named the key 'correlation_skip.retention_days'; it is named here by the sweep's own convention,
-- '<table>.hot_retention_days', which every other plain-lane table uses. 90 days, above the 30-day default: the counts
-- are the only record of how often each point skipped (the log lines rotate away within days), and a Phase-25 read of
-- the factor's coverage spans more than a month.
-- A missing constant aborts the WHOLE night's sweep, so this seed must land before the registration code
-- (dt-deploy runs db:migrate before the restart). ON CONFLICT DO NOTHING keeps a hand-set value; the check below then
-- refuses unless what is stored is a positive jsonb number.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-13-b-vts-replay-gaps-correlation-skip-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run it.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.correlation_skip_daily') IS NOT NULL THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS refused: correlation_skip_daily already exists';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS refused: module_constants does not exist';
  END IF;
END $guard$;

CREATE TABLE correlation_skip_daily (
  id                     bigserial   PRIMARY KEY,
  day_start              timestamptz NOT NULL,
  site                   text        NOT NULL,
  asset_class            text        NOT NULL,
  symbol                 text        NOT NULL,
  reason                 text        NOT NULL,
  count                  integer     NOT NULL,
  last_interval_minutes  integer,
  first_seen_at          timestamptz NOT NULL,
  last_seen_at           timestamptz NOT NULL,
  CONSTRAINT correlation_skip_point_chk CHECK (
    (site = 'xstock_eval_cycle'   AND reason IN ('interval_unsupported', 'config_null', 'compute_disabled')) OR
    (site = 'vts_runner'          AND reason IN ('config_null', 'series_short', 'interval_unsupported')) OR
    (site = 'signal_orchestrator' AND reason IN ('series_short', 'interval_unsupported', 'config_null', 'symbol_ctx_null'))
  ),
  CONSTRAINT correlation_skip_count_chk CHECK (count >= 1),
  CONSTRAINT correlation_skip_text_chk  CHECK (asset_class <> '' AND symbol <> ''),
  -- day_start is the UTC midnight the recorder computes; anything else would split one day across two rows.
  CONSTRAINT correlation_skip_day_chk   CHECK (day_start = date_trunc('day', day_start AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'),
  CONSTRAINT correlation_skip_daily_uniq UNIQUE (day_start, site, asset_class, symbol, reason)
);

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'correlation_skip_daily.hot_retention_days', '90'::jsonb,
        'b-vts-replay-gaps')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cons int;
  v      jsonb;
  n_seed int;
BEGIN
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.correlation_skip_daily'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 5 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS: expected 5 check/unique constraints on correlation_skip_daily, found %', n_cons;
  END IF;
  SELECT count(*) INTO n_seed
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'correlation_skip_daily.hot_retention_days';
  IF n_seed <> 1 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS: expected exactly one data_lifecycle row for correlation_skip_daily.hot_retention_days, found % (a narrow-scope row would mint the sweep''s narrow-scope alert)', n_seed;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'correlation_skip_daily.hot_retention_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS: correlation_skip_daily.hot_retention_days must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
