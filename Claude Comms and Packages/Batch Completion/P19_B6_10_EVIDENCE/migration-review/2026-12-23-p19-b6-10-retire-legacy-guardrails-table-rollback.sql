-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-23-p19-b6-10-retire-legacy-guardrails-table.sql
-- P19-B6.10 (row 185), migration D. NOT listed in MANIFEST.txt (rollbacks never are).
-- ═══════════════════════════════════════════════════════════════════════════
--
-- Recreates public.guardrails with its columns, defaults, primary key and mode-unique constraint, and re-inserts the
-- two rows exactly as staging held them on 2026-12-23 (read through dt-sql). The table had no grants beyond its
-- owner's (relacl empty), no row-level security, no trigger and no index beyond the two constraints.
-- ⛔ RUN THIS BEFORE THE ROLLBACKS OF THE SIZING INCREMENTS (2e, then 2c, then 2a). The 2a rollback rebuilds
-- v_guardrails_transitional with a JOIN on this table, so it fails if this table is missing.
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

CREATE TABLE public.guardrails (
  id varchar NOT NULL DEFAULT gen_random_uuid(),
  mode trading_mode NOT NULL,
  max_daily_loss numeric(10,2) DEFAULT 1000.00,
  max_drawdown numeric(5,2) DEFAULT 10.00,
  max_position_size numeric(10,2) DEFAULT 5000.00,
  max_open_positions integer DEFAULT 5,
  risk_per_trade numeric(5,2) DEFAULT 1.5,
  ai_can_adjust boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  max_required_capital numeric(12,2) DEFAULT 100000.00,
  max_risk_per_trade_limit numeric(10,2) DEFAULT 1000.00,
  last_updated_by varchar,
  cooldown_minutes integer DEFAULT 15,
  micro_loop_interval integer DEFAULT 8,
  price_delta_trigger numeric(5,2) DEFAULT 0.30,
  CONSTRAINT guardrails_pkey PRIMARY KEY (id),
  CONSTRAINT guardrails_mode_unique UNIQUE (mode)
);

INSERT INTO public.guardrails (id, mode, max_daily_loss, max_drawdown, max_position_size, max_open_positions,
  risk_per_trade, ai_can_adjust, created_at, updated_at, max_required_capital, max_risk_per_trade_limit,
  last_updated_by, cooldown_minutes, micro_loop_interval, price_delta_trigger)
VALUES
  ('962d6cc2-8030-4c63-8860-4878e8a16682', 'live', 1000.00, 10.00, 1158.09, 5, 0.53, false,
   '2025-10-23 17:54:00.148937+00', '2025-10-25 19:07:08.888+00', 100000.00, 1000.00,
   '6c591801-3072-431d-b192-30aaf426f15e', 15, 8, 0.30),
  ('969a74fe-3dbc-4022-9406-a7c8956c9479', 'paper', 150.00, 10.00, 10.00, 5, 0.53, false,
   '2025-10-25 13:21:56.803837+00', '2025-12-04 16:03:48.8+00', 100000.00, 1000.00,
   NULL, 7, 8, 0.30);

-- The forward file's `_migrations` row goes with it, so a later redeploy applies the forward file again.
DELETE FROM _migrations WHERE name = '2026-12-23-p19-b6-10-retire-legacy-guardrails-table.sql';

COMMIT;
