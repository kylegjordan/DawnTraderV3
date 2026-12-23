-- B-EXCURSION-RECORD (row 104) Step 3, P1 + P11: the excursion record and a durable VTS fill time.
-- Scope:     Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_EXCURSION_RECORD_PRE_AUDIT.md (P1, P4, P5, P11; Langston's Step-2
--            clearance 1585129186190950401)
--
-- WHAT:
--   trade_excursion_record  one row per closed trade per lane (vts | paper): how far price went for and against the trade
--                           while it was open, and from the fill until it first touched its stop (up to 168 h). An
--                           ESTIMATE from 1-minute last-trade bars (basis = 'last_trade_bar_estimate'); the *_sided
--                           columns are the System Manual §18.0.1 recorded figure, the raw columns are the print.
--                           Written ONLY by server/services/excursion/excursion-job.ts. No decision code reads it.
--   (the per-run row, pre-audit §8: the job's statement time, trades read and rows written ride the node-cron occurrence
--    row's metadata, which the cron registry writes for every run — no table of its own.)
--   vts_open_trades.filled_at  P11: set by markPendingMakerFilled when a resting VTS maker entry fills. Write-only.
--
-- NO COLUMN DEFAULT on any label (B-CLOSE-WRITER-COSTS rule): the job states every one.
-- refusal_reason's CHECK list is pinned equal to EXCURSION_REFUSALS by server/tests/unit/b-excursion-record-compute.test.ts (T13).
--
-- trade_excursion_record is NOT in the B75 retention sweep: one row per trade, kept (STORAGE_POLICY, Step 10).
--
-- lock_timeout 5 s, so a wedged migration fails the deploy instead of stalling. The ALTER on vts_open_trades adds a
-- nullable column with no default: a catalog-only change, no rewrite.
-- Rollback: 2026-12-23-b-excursion-record-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.trade_excursion_record') IS NOT NULL THEN
    RAISE EXCEPTION 'B-EXCURSION-RECORD refused: trade_excursion_record already exists';
  END IF;
  IF to_regclass('public.vts_open_trades') IS NULL THEN
    RAISE EXCEPTION 'B-EXCURSION-RECORD refused: vts_open_trades does not exist';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public' AND table_name = 'vts_open_trades' AND column_name = 'filled_at') THEN
    RAISE EXCEPTION 'B-EXCURSION-RECORD refused: vts_open_trades.filled_at already exists';
  END IF;
END $guard$;

ALTER TABLE vts_open_trades ADD COLUMN filled_at timestamptz;

CREATE TABLE trade_excursion_record (
  id                          bigserial   PRIMARY KEY,
  lane                        text        NOT NULL,
  trade_id                    text        NOT NULL,
  status                      text        NOT NULL,
  refusal_reason              text,
  -- population labels (pre-audit §6)
  asset_class                 text        NOT NULL,
  symbol                      text        NOT NULL,
  strategy                    text,
  regime                      text,
  mode                        text        NOT NULL,
  opened_at                   timestamptz NOT NULL,
  closed_at                   timestamptz NOT NULL,
  close_reason                text,
  enum_population             text        NOT NULL,
  calibration_epoch           integer     NOT NULL,
  -- window
  fill_at                     timestamptz,
  fill_time_basis             text,
  -- entry-time inputs
  entry_price                 numeric,
  exit_price                  numeric,
  stop_price                  numeric,
  stop_source                 text        NOT NULL,
  risk_per_unit               numeric,
  atr_at_open                 numeric,
  atr_source                  text        NOT NULL,
  -- coverage
  bars_in_life                integer,
  minutes_in_life             integer,
  coverage_ratio              double precision,
  regular_session_bars        integer,
  regular_session_minutes     integer,
  edge_minutes_unobserved     double precision,
  bar_tier                    text        NOT NULL,
  -- within life
  life_max_high               numeric,
  life_max_high_at            timestamptz,
  life_min_low                numeric,
  life_min_low_at             timestamptz,
  mfe_price                   numeric,
  mfe_r                       double precision,
  mfe_atr                     double precision,
  mae_price                   numeric,
  mae_r                       double precision,
  mae_atr                     double precision,
  mfe_sided_price             numeric,
  mfe_sided_r                 double precision,
  mfe_sided_atr               double precision,
  mfe_sided_refusal           text,
  mae_sided_price             numeric,
  mae_sided_r                 double precision,
  mae_sided_atr               double precision,
  atr_refusal                 text,
  -- spread and the snap-bid bound (condition 1)
  spread_refusal              text,
  snap_count                  integer,
  spread_p50_frac             double precision,
  spread_p90_frac             double precision,
  spread_p90_price            numeric,
  spread_p90_r                double precision,
  spread_p90_atr              double precision,
  snap_bid_min                numeric,
  snap_bid_min_at             timestamptz,
  snap_bid_crossed_stop_at    timestamptz,
  stop_touch_disagreement     boolean,
  snap_cadence                text        NOT NULL,
  stop_untouched_low_coverage boolean,
  low_coverage_cut            double precision,
  -- first passage (null while pending_horizon)
  horizon_hours               integer     NOT NULL,
  r_grid_version              text        NOT NULL,
  first_passage_through       timestamptz,
  censored_at_horizon         boolean,
  stop_touch_at               timestamptz,
  stop_touch_sided_at         timestamptz,
  mfe_before_stop_price       numeric,
  mfe_before_stop_r           double precision,
  mfe_before_stop_atr         double precision,
  mfe_before_stop_sided_price numeric,
  mfe_before_stop_sided_r     double precision,
  mfe_before_stop_sided_atr   double precision,
  mfe_before_stop_sided_refusal text,
  mfe_if_favourable_first_price numeric,
  mfe_if_favourable_first_r   double precision,
  mfe_if_favourable_first_atr double precision,
  mfe_if_favourable_first_sided_price numeric,
  mfe_if_favourable_first_sided_r double precision,
  mfe_if_favourable_first_sided_atr double precision,
  mfe_if_favourable_first_sided_refusal text,
  first_reach_at              jsonb,
  first_reach_at_sided        jsonb,
  decided_in_ambiguous_bar    jsonb,
  ambiguous_bar_count         integer,
  -- provenance
  basis                       text        NOT NULL,
  xstock_bar_certification    text        NOT NULL,
  projection_generation_min   bigint,
  projection_generation_max   bigint,
  revision_digest             text,
  -- the bars the first-passage verdict read (written at completion; differs from the above when a bar was revised)
  passage_projection_generation_min bigint,
  passage_projection_generation_max bigint,
  passage_revision_digest     text,
  settle_delay_ms             bigint      NOT NULL,
  provenance                  text        NOT NULL,
  code_version                text        NOT NULL,
  computed_at                 timestamptz NOT NULL,
  completed_at                timestamptz,
  -- when the job last re-read a pending row's bars for a stop touch (P4); null until the first re-check
  passage_checked_at          timestamptz,
  CONSTRAINT trade_excursion_record_lane_trade_uniq UNIQUE (lane, trade_id),
  CONSTRAINT trade_excursion_record_lane_chk CHECK (lane IN ('vts', 'paper')),
  CONSTRAINT trade_excursion_record_status_chk CHECK (status IN ('pending_horizon', 'complete', 'refused')),
  CONSTRAINT trade_excursion_record_refusal_chk CHECK (refusal_reason IN ('never_filled', 'no_exit_price', 'not_a_vts_trade', 'outcome_record_absent', 'restored_record', 'side_not_long', 'shorter_than_one_bar', 'no_bars_in_window', 'window_not_hot', 'fill_time_unrecoverable', 'stop_not_below_entry', 'compute_error', 'atr_at_open_absent', 'bound_exceeds_signal', 'no_snaps_for_symbol', 'snaps_not_retained')),
  -- a refused row names its reason, and nothing else names a row-level reason
  CONSTRAINT trade_excursion_record_refused_has_reason_chk CHECK ((status = 'refused') = (refusal_reason IS NOT NULL)),
  CONSTRAINT trade_excursion_record_fill_basis_chk CHECK (fill_time_basis IS NULL OR fill_time_basis IN ('recorded_fill', 'taker_open', 'bar_through_limit')),
  CONSTRAINT trade_excursion_record_atr_source_chk CHECK (atr_source IN ('trade_row', 'not_captured_pre_row103', 'absent')),
  CONSTRAINT trade_excursion_record_enum_pop_chk CHECK (enum_population IN ('pre_enum', 'post_enum')),
  CONSTRAINT trade_excursion_record_basis_chk CHECK (basis = 'last_trade_bar_estimate'),
  CONSTRAINT trade_excursion_record_cert_chk CHECK (xstock_bar_certification IN ('uncertified', 'not_applicable')),
  -- xStock snaps are written on change, crypto snaps on a poll (pre-audit §5 item 1)
  CONSTRAINT trade_excursion_record_snap_cadence_chk CHECK (snap_cadence IN ('change_driven', 'polled')),
  CONSTRAINT trade_excursion_record_provenance_chk CHECK (provenance IN ('at_close', 'backfill')),
  -- a complete row carries its first-passage verdict; a pending one does not yet
  CONSTRAINT trade_excursion_record_complete_chk CHECK (status <> 'complete' OR censored_at_horizon IS NOT NULL),
  CONSTRAINT trade_excursion_record_pending_chk CHECK (status <> 'pending_horizon' OR censored_at_horizon IS NULL)
);

-- The job's second-pass selection: pending rows by when their horizon falls due.
CREATE INDEX trade_excursion_record_pending_idx ON trade_excursion_record (fill_at) WHERE status = 'pending_horizon';

COMMIT;
