-- B-EPOCH-PARITY-FENCE Step 6 scratch seed, generated from dt-sql exports of staging 2026-12-11
\set ON_ERROR_STOP on
BEGIN;
CREATE TYPE pattern_type AS ENUM ('PINBAR', 'ENGULFING', 'INSIDE_BAR', 'MORNING_STAR', 'THREE_SOLDIERS', 'ABCD');
CREATE TYPE signal_type AS ENUM ('QUANT', 'PATTERN', 'HYBRID');
CREATE TYPE strategy_type AS ENUM ('vwap_pullback', 'abcd_long', 'sma_trend_ride', 'breakout', 'mean_reversion', 'range_trading', 'vwap_bounce', 'liquidity_trap', 'dhma', 'range_trade', 'momentum_breakout', 'volatility_squeeze', 'trend_following', 'range_bound', 'breakout_pullback', 'divergence', 'accumulation_distribution', 'order_flow', 'morning_star', 'inside_bar_reversal', 'support_bounce', 'pivot_shift', 'reverse_impulse', 'defensive_hedge', 'adaptive_flow', 'volatility_edge', 'strong_bull_trend', 'orb');
CREATE TYPE trading_mode AS ENUM ('live', 'paper', 'passive', 'learning');
CREATE TABLE _migrations (
  name text NOT NULL,
  applied_at timestamp with time zone DEFAULT now() NOT NULL,
  checksum text
);
CREATE TABLE active_open_positions (
  id character varying DEFAULT gen_random_uuid() NOT NULL,
  symbol varchar(20) NOT NULL,
  strategy_name strategy_type NOT NULL,
  side varchar(10) NOT NULL,
  quantity numeric NOT NULL,
  avg_price numeric NOT NULL,
  current_price numeric,
  stop_loss numeric,
  take_profit numeric,
  unrealized_pnl numeric,
  unrealized_pnl_percent numeric,
  opened_at timestamp with time zone DEFAULT now(),
  last_updated timestamp with time zone DEFAULT now(),
  confidence numeric,
  metadata jsonb,
  volume_24h numeric,
  volume_bucket varchar(20),
  entry_fee numeric,
  intended_entry_price numeric,
  entry_slippage numeric,
  trade_mode varchar(20) DEFAULT 'TARGET'::character varying,
  signal_type signal_type DEFAULT 'QUANT'::signal_type NOT NULL,
  pattern_type pattern_type,
  pattern_strength numeric,
  source_pool varchar(20),
  filter_tier text,
  exchange text DEFAULT 'kraken'::text NOT NULL,
  asset_class text NOT NULL,
  calibration_state text DEFAULT 'pre_calibration_xstock_2026_05'::text NOT NULL,
  chosen_entry_mode varchar(8),
  entry_fee_rate numeric,
  state varchar(16) DEFAULT 'open'::character varying,
  maker_limit_price numeric,
  maker_deadline timestamp without time zone,
  balance_ratio_at_open numeric,
  anchor_balance_at_open numeric,
  anchor_version_at_open integer,
  exit_limit_price numeric,
  exit_rest_placed_at timestamp with time zone,
  exit_deadline timestamp with time zone,
  entry_fill_policy varchar(20),
  maker_placed_at timestamp with time zone,
  target_exit_fill_policy varchar(20),
  mode trading_mode NOT NULL
);
CREATE TABLE closed_trades (
  id character varying DEFAULT gen_random_uuid() NOT NULL,
  symbol varchar(20) NOT NULL,
  strategy_name strategy_type NOT NULL,
  side varchar(10) NOT NULL,
  quantity numeric NOT NULL,
  entry_price numeric NOT NULL,
  exit_price numeric,
  stop_loss numeric,
  take_profit numeric,
  pnl numeric,
  pnl_percent numeric,
  fees numeric,
  slippage numeric,
  opened_at timestamp with time zone NOT NULL,
  closed_at timestamp with time zone,
  close_reason varchar(50),
  confidence numeric,
  metadata jsonb,
  entry_fee numeric,
  exit_fee numeric,
  total_fee numeric,
  intended_entry_price numeric,
  actual_entry_price numeric,
  entry_slippage numeric,
  target_exit_price numeric,
  actual_exit_price numeric,
  exit_slippage numeric,
  total_cost numeric,
  gross_pnl numeric,
  net_pnl numeric,
  net_pnl_percent numeric,
  signal_type signal_type DEFAULT 'QUANT'::signal_type NOT NULL,
  pattern_type pattern_type,
  pattern_strength numeric,
  source_pool text,
  filter_tier text,
  exchange text DEFAULT 'kraken'::text NOT NULL,
  asset_class text NOT NULL,
  base_currency varchar(10) NOT NULL,
  trade_mode varchar(20) DEFAULT 'TARGET'::character varying NOT NULL,
  ladder_rungs_hit integer DEFAULT 0 NOT NULL,
  original_stop_price numeric,
  latch_trigger_price numeric,
  rung_target_history jsonb,
  pair_id_hash smallint,
  regime_confidence_raw real,
  macro_modifier_value real,
  phase text,
  phase_age_seconds integer,
  strategy_phase_weight real,
  regime_confidence_modulated real,
  calibration_state text DEFAULT 'pre_calibration_xstock_2026_05'::text NOT NULL,
  chosen_entry_mode varchar(8),
  entry_fee_rate numeric,
  balance_ratio_at_open numeric,
  anchor_balance_at_open numeric,
  anchor_version_at_open integer,
  exit_fee_mode varchar(8),
  exit_rest_outcome varchar(8),
  exit_rested_at_price numeric,
  exit_rest_duration_ms integer,
  mode trading_mode NOT NULL,
  phantom_fill_suspect boolean DEFAULT false NOT NULL,
  reconstructed_exit_price numeric,
  reconstructed_net_pnl numeric,
  reconstructed_pnl_percent numeric,
  reconstruction_basis varchar(64),
  exit_decision_price numeric,
  exit_price_producer varchar(40),
  exit_price_source varchar(40),
  exit_observed_at_ms double precision,
  exit_tick_cadence_ms double precision,
  exit_book_mid numeric,
  exit_book_age_ms double precision,
  exit_ticker_bid numeric,
  exit_ticker_ask numeric,
  entry_price_producer varchar(40),
  entry_price_source varchar(40),
  entry_decision_price numeric,
  entry_book_age_ms double precision,
  entry_observed_at_ms double precision,
  exit_fill_depth_age_ms double precision,
  exit_book_state varchar(24),
  exit_book_state_at_fill varchar(24),
  exit_book_state_basis varchar(32),
  exit_fill_book_warmth text,
  exit_fill_arm text,
  entry_book_consumption_age_ms double precision,
  entry_fill_policy varchar(20),
  target_exit_fill_policy varchar(20),
  exit_ticker_captured_at timestamp with time zone,
  exit_ticker_age_basis text,
  record_restored_from_position boolean DEFAULT false NOT NULL,
  restored_at timestamp with time zone,
  restored_by_claimed text
);
CREATE TABLE module_constants (
  module_name text NOT NULL,
  exchange text DEFAULT '*'::text NOT NULL,
  asset_class text DEFAULT '*'::text NOT NULL,
  strategy text DEFAULT '*'::text NOT NULL,
  regime text DEFAULT '*'::text NOT NULL,
  constant_name text NOT NULL,
  value jsonb NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by text
);
CREATE TABLE vts_open_trades (
  id text NOT NULL,
  symbol text NOT NULL,
  asset_class text NOT NULL,
  entry_price numeric NOT NULL,
  stop_loss numeric NOT NULL,
  take_profit numeric NOT NULL,
  position_size numeric NOT NULL,
  dollar_value numeric NOT NULL,
  quantity numeric NOT NULL,
  regime text NOT NULL,
  signal_type text NOT NULL,
  strategy text NOT NULL,
  pool text NOT NULL,
  opened_at timestamp with time zone NOT NULL,
  context jsonb DEFAULT '{}'::jsonb NOT NULL,
  inserted_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  closed boolean DEFAULT false NOT NULL,
  closed_at timestamp with time zone,
  state varchar(32) DEFAULT 'open'::character varying NOT NULL,
  calibration_state text DEFAULT 'pre_calibration_xstock_2026_05'::text NOT NULL,
  chosen_entry_mode varchar(8),
  entry_fee_rate numeric,
  maker_limit_price numeric,
  maker_deadline timestamp without time zone,
  entry_fill_policy varchar(20),
  maker_placed_at timestamp with time zone
);
ALTER TABLE active_open_positions ADD CONSTRAINT paper_sim_open_positions_pkey PRIMARY KEY (id);
ALTER TABLE active_open_positions ADD CONSTRAINT unique_symbol_class_mode UNIQUE (symbol, asset_class, mode);
ALTER TABLE closed_trades ADD CONSTRAINT paper_sim_trades_phase_check CHECK (((phase IS NULL) OR (phase = ANY (ARRAY['EARLY'::text, 'PRIME'::text, 'LATE'::text]))));
ALTER TABLE closed_trades ADD CONSTRAINT paper_sim_trades_pkey PRIMARY KEY (id);
ALTER TABLE closed_trades ADD CONSTRAINT paper_sim_trades_trade_mode_chk CHECK (((trade_mode)::text = ANY ((ARRAY['TARGET'::character varying, 'TRAILING_TAKE'::character varying])::text[])));
ALTER TABLE module_constants ADD CONSTRAINT module_constants_pkey PRIMARY KEY (module_name, exchange, asset_class, strategy, regime, constant_name);
ALTER TABLE _migrations ADD CONSTRAINT _migrations_pkey PRIMARY KEY (name);
ALTER TABLE vts_open_trades ADD CONSTRAINT vts_open_trades_pkey PRIMARY KEY (id);
ALTER TABLE vts_open_trades ADD CONSTRAINT vts_open_trades_state_consistency CHECK (((((closed = false) AND ((state)::text = ANY ((ARRAY['open'::character varying, 'weekend_suspended'::character varying, 'pending'::character varying])::text[]))) OR ((closed = true) AND ((state)::text = 'closed'::text))) AND (((state)::text <> 'weekend_suspended'::text) OR (asset_class = 'xstock_spot'::text))));
INSERT INTO module_constants VALUES ('calibration_epoch', '*', '*', '*', '*', 'live', '2'::jsonb, '2026-06-09 22:30:02.969554+00'::timestamptz, 'b45-fee-epoch-bump');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', '*', '*', '*', 'paper_sim', '2'::jsonb, '2026-06-09 22:30:02.969554+00'::timestamptz, 'b45-fee-epoch-bump');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', '*', '*', '*', 'vts', '3'::jsonb, '2026-06-09 22:30:02.969554+00'::timestamptz, 'b47-chunkA-regime-epoch-bump');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', 'crypto_spot', '*', '*', 'paper_sim', '3'::jsonb, '2026-09-15 11:59:22.061987+00'::timestamptz, 'b-price-side-8a-p3');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', 'crypto_spot', '*', '*', 'vts', '8'::jsonb, '2026-11-07 15:14:58.681889+00'::timestamptz, 'b-price-side-kd19');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', 'xstock_spot', '*', '*', 'live', '3'::jsonb, '2026-09-11 20:09:37.088338+00'::timestamptz, 'b-xstock-fee-contract');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', 'xstock_spot', '*', '*', 'paper_sim', '8'::jsonb, '2026-11-07 19:06:15.245337+00'::timestamptz, 'b-price-side-1250');
INSERT INTO module_constants VALUES ('calibration_epoch', '*', 'xstock_spot', '*', '*', 'vts', '11'::jsonb, '2026-11-07 19:06:15.245337+00'::timestamptz, 'b-price-side-1250');
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-22-initial-schema.sql', '2026-04-22T00:00:00.000000Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-22b-initial-seed-data.sql', '2026-04-22T00:00:01.000000Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-23-b65-add-base-currency-to-trades.sql', '2026-04-23T13:26:16.270762Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-23-b65-add-exchange-asset-class.sql', '2026-04-23T13:26:16.270762Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-23-b65-create-module-constants.sql', '2026-04-23T13:26:16.270762Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-0G-schema-hardening.sql', '2026-04-23T13:37:13.372740Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-0H-add-pool-to-telemetry.sql', '2026-04-23T13:37:13.453176Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-0J-telemetry-sizes.sql', '2026-04-23T13:37:13.518537Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-1A-persistent-intelligence.sql', '2026-04-23T13:37:13.577679Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-1B-adaptive-learning.sql', '2026-04-23T13:37:13.640391Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-23-b65-2-trailing-exit-seeds-and-trade-mode.sql', '2026-04-23T18:25:53.961095Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-25-b65-4-add-ladder-rungs.sql', '2026-04-25T16:47:56.664194Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-26-b65-4-1-rung-floor-buffer-seed.sql', '2026-04-26T15:09:56.407369Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-28-b65-4-2-ladder-observability-columns.sql', '2026-04-28T09:32:19.447792Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-28-b67-0-regime-factor-alternates.sql', '2026-04-28T16:36:01.713001Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-28-b67-3-per-underlying-cap-pair-hash.sql', '2026-04-28T19:22:53.653430Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-28-b67-1-macro-modifier.sql', '2026-04-28T21:54:03.251830Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-1-remove-shadow-flag.sql', '2026-04-28T22:37:16.104630Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-1-restore-shadow-flag.sql', '2026-04-28T22:37:16.176651Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-2-phase-dimension.sql', '2026-04-28T22:47:10.169476Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-1-funding-oi-weights.sql', '2026-04-29T10:11:41.550372Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-2-1-trade-record-confidence-columns.sql', '2026-04-29T10:23:26.560527Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-29-b67-3-5-tfs-desat.sql', '2026-05-01T11:36:36.125549Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-30-b67-b73-ablation-fixes.sql', '2026-05-01T11:36:36.244695Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-04-30-b73-exit-strategy-alternates.sql', '2026-05-01T11:36:36.313117Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-01-b67-4-cheap-tier.sql', '2026-05-01T11:36:36.378821Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-01-b74-passive-archive-tables.sql', '2026-05-01T11:36:36.575079Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-02-b68-2-volume-regime.sql', '2026-05-01T21:30:48.577128Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-02-b68-3-pair-correlation.sql', '2026-05-01T22:05:19.239345Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-03-b67-5-prep-floor.sql', '2026-05-02T22:56:56.064442Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-03-b68-1-multi-tf-agreement.sql', '2026-05-03T18:43:08.222265Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b70-data-archive-tables.sql', '2026-05-04T22:26:36.623726Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b70-3-path-b-momentum-gate.sql', '2026-05-05T12:54:27.421255Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b72-1-strategy-modes-naming-reseed.sql', '2026-05-18T20:52:31.170595Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b72-cleanup-duplicate-regime.sql', '2026-05-18T20:52:31.224882Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b72-dbs-routing-guards.sql', '2026-05-18T20:52:31.277157Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-05-b72-lever-sweep.sql', '2026-05-18T20:52:31.366171Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-06-b72-2-quant-lever-sweep.sql', '2026-05-18T20:52:31.420795Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-06-b75-data-lifecycle.sql', '2026-05-18T20:52:31.507483Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-07-b79-screener-filters-asset-class.sql', '2026-05-18T20:52:31.577875Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-07-b79-xstock-module-constants.sql', '2026-05-18T20:52:31.631032Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-08-b79-0a-data-freshness-window.sql', '2026-05-18T20:52:31.686168Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-08-b79-0a-sqe-wildcard-promotion.sql', '2026-05-18T20:52:31.741815Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-18-b-new-34b-xstock-60m-snapshot.sql', '2026-05-18T21:06:18.277030Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-19-b-new-35-phase1-dedup-crypto-spot.sql', '2026-05-20T01:51:15.550626Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-19-b-new-35-phase1-dedup-xstock-perp.sql', '2026-05-20T01:51:15.550626Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-19-b-new-35-phase1-dedup-xstock-spot.sql', '2026-05-20T01:51:15.550626Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-19-b-new-35-phase2-add-unique-constraints.sql', '2026-05-20T01:51:15.550626Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-08-b79-tec-per-class-be-rows.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-10-b79-0e-rename-equity-to-xstock.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-10-b79-0g-tx-data-lifecycle-seed.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-10-b79-0g-tx-vts-open-trades-soft-delete.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-10-b79-0g-vts-open-trades.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-a-screener-filters-asset-class-index.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-a-xstock-family-imf-seeds.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-a-xstock-regime-classifier-seeds.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-a-xstock-strategy-gates-seeds.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-b-xstock-active-quant-row.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-b-xstock-tec-enable.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-11-b79-0m-b2-xstock-pattern-rows.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-12-b-new-1-xstock-global-tighten.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-17-b-new-42b-price-discontinuity-detector-constants.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-17-b-phase-a2-dbs-backfill-table.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-17-b-phase-a2-dbs-xstock-constants.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-19-b-new-35-phase1-dedup-xstock-spot-rev6.sql', '2026-05-20T09:55:15.333635Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-20-b-new-36-scheduled-tasks-audit.sql', '2026-05-20T12:08:25.360796Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-20-b-new-36-vts-open-trades-state.sql', '2026-05-20T12:08:25.493223Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-21-b79-0n-universe-discovery.sql', '2026-05-21T11:37:34.258036Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-21-b79-0n-storage-xstock-screener-filters-seed.sql', '2026-05-21T14:59:02.397935Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-22-b79-0n-mce-dbs-per-class.sql', '2026-05-22T12:09:40.106442Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-24a-b79-0n-strategy-enum-orb.sql', '2026-05-24T00:55:33.288995Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-24-b79-0n-strategy-per-class.sql', '2026-05-24T00:55:33.410376Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-24b-b79-0n-pattern-detect-naming-converge.sql', '2026-05-24T21:32:34.106262Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-25-b79-0n-confidence-chain-per-class-seed.sql', '2026-05-25T17:56:21.823020Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-26-b79-0n-tec-perclass-seed.sql', '2026-05-26T02:46:06.933655Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-26-b79-0n-tec-wildcard-retire.sql', '2026-05-26T02:46:06.989957Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-26-b79-0n-scoring-perclass-seed.sql', '2026-05-26T02:46:07.044580Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-27-b79-0n-rtb-phase1.sql', '2026-05-27T11:09:21.885634Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-27-b79-0n-rtb-phase3.sql', '2026-05-27T11:09:21.991728Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-05-30-b-1-5-xstock-depth-liquidity.sql', '2026-05-29T22:56:57.310606Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-01-b-new-47-slice-threshold.sql', '2026-06-01T01:23:19.264800Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-01-f-now-calibration-state.sql', '2026-06-01T13:17:01.809992Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-02-b-calscore-ledger.sql', '2026-06-01T22:57:35.313640Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-02b-calscore-comprehensive.sql', '2026-06-02T08:47:31.053619Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-02c-b2-lq-planned.sql', '2026-06-02T11:41:14.677940Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-03-b3-1b-xstock-volume-confirmation-disable.sql', '2026-06-03T01:19:12.625505Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-03b-b4-foundation-15m-schema.sql', '2026-06-04T08:19:01.805154Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-03c-b4-foundation-per-class-lookbacks.sql', '2026-06-04T08:19:01.862171Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-04-b4-foundation-vndi-15m-recalib.sql', '2026-06-04T08:19:01.931565Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-06-b5-w21-max-holding-ms.sql', '2026-06-05T23:40:19.563297Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-07-b-new-53-decision-provenance.sql', '2026-06-07T16:55:13.626283Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-07b-b-new-53-crypto-provenance-enable.sql', '2026-06-07T17:40:51.007207Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-10-item4-step2-calibration-epoch.sql', '2026-06-10T21:02:58.988697Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-10-item4-step3-live-engine-gate.sql', '2026-06-10T21:02:59.042258Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-10b-b2-lq-apply.sql', '2026-06-10T21:02:59.106202Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-11-b45-fee-model-tier1.sql', '2026-06-10T21:50:44.244073Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-11b-b45-sysctx-fee-residue.sql', '2026-06-10T21:58:55.661742Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-11c-b5-amr-body.sql', '2026-06-11T22:16:04.449353Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-12a-b5-evgap-units-epoch.sql', '2026-06-11T22:16:04.508579Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-14-p19-b4a-c3-xstock-fill-safety-seed.sql', '2026-06-15T00:42:41.218338Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-14-p19-b4a-c6-paper-sim-calibration-state.sql', '2026-06-15T00:42:41.328206Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-14-p19-b4a-c8-xstock-pattern-cap-correction.sql', '2026-06-15T00:42:41.382111Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-15-b-names-asset-names.sql', '2026-06-15T12:46:56.869163Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-15-b-names-1-xstock-name-nullable.sql', '2026-06-15T15:16:34.901959Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-16-p19-b4b1-fill-depth-gate-seed.sql', '2026-06-16T00:54:03.145680Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-16-p19-b5c-qd-probe-history.sql', '2026-06-16T14:08:08.742103Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-16-p19-b6-daily-loss-warning-tiers.sql', '2026-06-17T09:08:15.906898Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-17-p19-b6-5a-per-class-active-gate.sql', '2026-06-17T11:46:02.653624Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-17-p19-b6-5c-drop-rtb-cwqi.sql', '2026-06-17T21:15:26.724571Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-20-reorg-b2-per-class-roi-target.sql', '2026-06-20T20:40:15.313429Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-24-p19-reorg-b3-rtb-ev-inputs.sql', '2026-06-23T23:20:35.894611Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-25-p19-reorg-b4-shadow-pairings.sql', '2026-06-25T21:33:40.739474Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-26-p19-reorg-b4-1-shadow-pool-members.sql', '2026-06-25T22:37:11.945485Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-26-p19-b6-6-price-liveness-seed.sql', '2026-06-26T00:04:02.568295Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-26-p19-b6-7-feed-health-seed.sql', '2026-06-26T21:26:15.889115Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-27-p19-reorg-b2-3-per-strategy-minrr.sql', '2026-06-27T08:30:35.105088Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-30-p19-b7-1-ranker-config.sql', '2026-06-30T22:07:02.803982Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-06-30-p19-b7-1-shadow-r-multiple.sql', '2026-06-30T22:07:02.977519Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-01-p19-b7-2-maker-taker.sql', '2026-07-01T01:08:18.756853Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-01-p19-b7-2b-fee-mode-columns.sql', '2026-07-01T15:06:02.482398Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-01-p19-b7-2c-pending-maker.sql', '2026-07-02T18:34:38.118260Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w1-drop-walter-tables.sql', '2026-07-02T23:42:49.079929Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w2-module-keys.sql', '2026-07-03T00:15:19.643546Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w3-b4-trade-logs.sql', '2026-07-03T01:19:15.874336Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w3-b3-sessions.sql', '2026-07-03T01:19:15.934764Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w3-b2-open-positions.sql', '2026-07-03T01:19:15.989563Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-03-p19-b-rename-w3-b1-closed-trades.sql', '2026-07-03T01:22:33.780296Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-05-p19-b8-2-balance-policy.sql', '2026-07-07T23:57:33.862306Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-08-b-storage-harden-wave-c-b70-retention.sql', '2026-07-07T23:57:33.940712Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-08-b-storage-harden-wave-d-xstock-ticker-daily-cutover.sql', '2026-07-08T12:18:09.611625Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-13-p19-b8-5a-scoring-base.sql', '2026-07-14T12:25:52.073957Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-13-p19-b8-5b-provenance-scalars.sql', '2026-07-14T12:25:52.136339Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-14-b-evidence-sink.sql', '2026-07-14T12:25:52.385452Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-14-p19-b8-5-strategy-gates-crypto-seed.sql', '2026-07-22T21:09:55.079014Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-exploration-lane.sql', '2026-07-22T21:09:55.133814Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-portfolio-state-anchor-correction.sql', '2026-07-22T21:09:55.188740Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-exit-integrity-knobs.sql', '2026-07-22T21:09:55.245032Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-phantom-exit-annotation.sql', '2026-07-22T21:09:55.302607Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-exploration-budget-50.sql', '2026-07-22T21:09:55.356872Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-venue-only-pricing.sql', '2026-07-22T21:09:55.411579Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-measurement-override-sizing.sql', '2026-07-22T21:09:55.488152Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-6-maker-target-exits.sql', '2026-07-22T21:09:55.545485Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-15-p19-b8-5-sizing-tune-2.sql', '2026-07-22T21:09:55.599330Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-16-p19-b8-5-equity-tick-age.sql', '2026-07-22T21:09:55.653259Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-21-p19-b8-5e-mark-staleness-knobs.sql', '2026-07-22T21:09:55.706375Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-22-b-ranking-component-capture-drop-dead-columns.sql', '2026-07-22T21:09:55.759436Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-22-b-crew-coord-registry.sql', '2026-07-22T21:09:55.848138Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-23-p19-b8-5i-trailing-enabled-flags.sql', '2026-07-23T00:52:56.092083Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-24-p19-b8-5j-max-hold-switch.sql', '2026-07-24T22:35:53.245848Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-25-b-retired-score-removal-final-score-nullable.sql', '2026-07-27T18:39:10.226006Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-07-30-b-trade-record-retention-leg1-extend-gc-window.sql', '2026-07-29T23:58:42.789524Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-06-b-trade-tier-register.sql', '2026-08-06T22:35:26.471062Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-17-p19-b-feeviability-obj4-crypto-target-rows.sql', '2026-08-16T23:38:42.297384Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-17-p19-b-perpfeed-tables-and-retention.sql', '2026-08-18T23:52:31.072667Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-20-perpfeed-closeout-drop-feature-snapshots.sql', '2026-08-20T12:17:29.501979Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-20-perpfeed-crypto-perp-unique-constraint.sql', '2026-08-20T12:27:53.450967Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-21-b-balance-truth-closed-trades-mode.sql', '2026-08-22T22:00:53.638109Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-23-b-phantom-fill-reconstruct.sql', '2026-08-24T10:21:04.682065Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-26-b-exit-provenance.sql', '2026-08-26T18:09:18.498996Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-08-30-b-exit-book-age-stamp.sql', '2026-08-30T12:04:58.562675Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-02-fg2-obj5c-vts-epoch-bump.sql', '2026-09-02T08:49:37.076285Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-03-b-xstock-feed-sanity.sql', '2026-09-03T18:17:59.964697Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-11-b-ohlc-frame-guard.sql', '2026-09-11T11:19:26.970413Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-11-b-xstock-fee-contract.sql', '2026-09-11T20:09:37.150984Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-13-b-geometry-reach-baseline-per-strategy-reach.sql', '2026-09-13T05:33:17.330123Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql', '2026-09-15T11:59:22.127165Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql', '2026-09-19T00:02:32.734194Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-19-b-feed-mismatch-fix-close-fill-contract.sql', '2026-09-19T00:02:32.796839Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql', '2026-09-19T00:54:05.835843Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-21-b-reach-baseline-adjust-geometry-baseline.sql', '2026-09-20T21:19:29.242782Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-24-b-book-state-restart-durable.sql', '2026-10-02T20:37:49.197640Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-29-f-g-1-ohlc-arrived-at.sql', '2026-10-02T20:37:49.336816Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-29-b-sizing-p5-guardrail-pct-range.sql', '2026-10-06T15:44:53.365033Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-29-b-sizing-inc2a-retire-max-open-positions.sql', '2026-10-06T15:44:53.467375Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-29-b-sizing-inc2c-retire-portfolio-risk.sql', '2026-10-06T15:44:53.524139Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap.sql', '2026-10-06T15:44:53.578945Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-09-30-b-price-side-8a-p4c-inc3.sql', '2026-10-06T15:44:53.634622Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-02-b-vts-no-decision-valve-shadow-arm.sql', '2026-10-06T15:44:53.689232Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-02-b-pattern-enum-drift-abcd.sql', '2026-10-06T15:44:53.743819Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-06-b-atr-bad-print-retire-daily-range-frac.sql', '2026-10-07T15:55:49.787779Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-06-b-engine-stop-drop-time-limit-columns.sql', '2026-10-07T15:55:49.860994Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-06-b-engine-heartbeat-cluster-bus-retention.sql', '2026-10-07T15:55:49.916939Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-07-b-expectancy-tuning-rows-retire.sql', '2026-10-07T15:55:49.972569Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-07-b-cluster-bus-persist-remove.sql', '2026-10-10T11:59:18.506793Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-07-b-venue-quiet-alerting.sql', '2026-10-10T11:59:18.562602Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-10-b-xstock-bid-trigger-reland-inca.sql', '2026-10-10T17:05:11.034354Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-11-b-price-staleness-bound.sql', '2026-10-12T00:42:02.999363Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-14-b-xstock-bar-availability-capture.sql', '2026-10-15T03:34:20.007485Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-14-b-xstock-bar-availability-aggregate.sql', '2026-10-15T03:34:20.274292Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-15-b-xstock-bar-availability-observation.sql', '2026-10-15T05:32:00.642193Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-15-c-xstock-bar-availability-handoff.sql', '2026-10-15T07:46:13.902652Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-15-b-entry-consumption-freshness.sql', '2026-10-15T11:31:55.383297Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-15-b-class-leg-fill-mode.sql', '2026-10-15T16:29:07.186719Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-16-b-xstock-bid-trigger-reland-obj6.sql', '2026-10-16T15:10:43.839781Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql', '2026-10-17T07:55:59.777682Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-17-b-b75-export-completeness.sql', '2026-10-17T11:44:40.439161Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-17-b-rtb-queued-status-sweep.sql', '2026-10-17T13:03:31.344125Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-10-17-b-rtb-queued-status-sweep-part2.sql', '2026-10-17T14:12:30.426782Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-04-b-crypto-feed-watchdog.sql', '2026-11-04T15:46:58.127365Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-04-b-disk-file-tiering.sql', '2026-11-04T19:35:52.603291Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-xstock-bar-availability-guard-wait.sql', '2026-11-05T04:35:17.663154Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-xstock-dbs-to-strategies.sql', '2026-11-05T05:36:12.339017Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-xstock-correlation-collect.sql', '2026-11-05T14:39:50.495221Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-entry-gate.sql', '2026-11-07T13:20:44.970384Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-balance-session-pairing-block-reasons.sql', '2026-11-07T13:20:45.456986Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-close-writer-costs-open-positions-mode.sql', '2026-11-07T13:20:47.014157Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-06-b-xstock-bar-availability-window-rerun.sql', '2026-11-07T13:20:47.117399Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-07-b-price-side-kd19-vts-epoch.sql', '2026-11-07T15:14:58.748650Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-close-writer-costs-restore-columns.sql', '2026-11-07T16:23:29.027207Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-08-b-price-side-1250-xstock-epoch.sql', '2026-11-07T19:06:15.310713Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-08-b-price-side-8c-level-build-knobs.sql', '2026-11-08T01:31:28.692874Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-08-b-db-size-relief-retention.sql', '2026-11-10T07:47:51.248016Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-08-b-db-size-relief-daily-cutover.sql', '2026-11-10T07:47:52.293574Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-10-b-entry-gate-friction-coverage.sql', '2026-11-10T07:47:52.352840Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-11-b-xstock-snapshot-retention.sql', '2026-11-11T17:29:45.653691Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-12-b-cron-missed-catchup.sql', '2026-11-12T07:22:04.855838Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-13-b-close-writer-costs-drop-defaults.sql', '2026-11-13T21:03:42.734746Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-05-b-entry-gate-inc-b.sql', '2026-11-13T21:03:42.803778Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-13-b-disk-file-tiering-cold-attestation.sql', '2026-11-14T06:18:26.638702Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-14-b-disk-file-tiering-cold-retry.sql', '2026-11-14T09:00:44.509559Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-14-b-disk-file-tiering-cold-audit.sql', '2026-11-14T21:15:14.221545Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-14-b-disk-file-tiering-cold-key-step1.sql', '2026-11-15T03:09:39.700147Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-20-b-entry-gate-xstock-price-age.sql', '2026-11-20T23:25:52.538275Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-20-b-entry-gate-inc-c.sql', '2026-11-20T23:25:52.593824Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-22-b-xstock-bar-availability-window-r2prime.sql', '2026-11-24T00:02:54.804277Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-22-b-db-regime-enum-align.sql', '2026-11-24T00:02:54.865320Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-24-b-db-regime-enum-align-telemetry-columns.sql', '2026-11-24T01:57:46.262549Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-22-b-alert-orphan-rows.sql', '2026-11-26T02:32:03.327920Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-22-b-universe-refresh-acts.sql', '2026-11-26T02:32:03.408843Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-11-25-b-price-side-8c-off-removal.sql', '2026-12-02T11:44:56.834087Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-12-02-b-symbol-class-identity-open-positions-key.sql', '2026-12-03T07:39:14.666323Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-12-03-b-cost-env-capture.sql', '2026-12-04T06:25:48.851349Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-12-06-b-netev-refusal-instrument.sql', '2026-12-07T05:46:48.727489Z'::timestamptz, NULL);
INSERT INTO _migrations (name, applied_at, checksum) VALUES ('2026-12-06-b-netev-refusal-outcome.sql', '2026-12-07T05:46:48.805104Z'::timestamptz, NULL);
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('s1', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{"shadow": "true", "mode": "paper"}'::jsonb, true, now(), 'closed');
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('s2', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{"shadow": "true", "mode": "paper"}'::jsonb, true, now(), 'closed');
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('s3', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{"shadow": "true", "mode": "paper"}'::jsonb, true, now(), 'closed');
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('s4', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{"shadow": "true", "mode": "paper"}'::jsonb, false, NULL, 'open');
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('n1', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{}'::jsonb, true, now(), 'closed');
INSERT INTO vts_open_trades (id, symbol, asset_class, entry_price, stop_loss, take_profit, position_size, dollar_value, quantity, regime, signal_type, strategy, pool, opened_at, context, closed, closed_at, state) VALUES ('n2', 'BTC/USD', 'crypto_spot', 1, 0.9, 1.1, 1, 1, 1, 'ranging', 'buy', 'x', 'p', now(), '{}'::jsonb, false, NULL, 'open');
COMMIT;
SELECT 'seed rows' AS what, (SELECT count(*) FROM module_constants) AS module_constants, (SELECT count(*) FROM _migrations) AS migrations, (SELECT count(*) FROM vts_open_trades) AS vts_rows, version();
