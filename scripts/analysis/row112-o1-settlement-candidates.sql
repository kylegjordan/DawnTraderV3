-- 112-O1-R1. Restricted candidate output. Render the three UTC placeholders
-- from the reviewed freeze; the unrendered file fails on the timestamp casts.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '5s';
SET LOCAL lock_timeout = '500ms';
SET LOCAL TIME ZONE 'UTC';

WITH bounds AS (
  SELECT TIMESTAMPTZ '__START_UTC__' AS start_utc,
         TIMESTAMPTZ '__END_UTC__' AS end_utc,
         TIMESTAMPTZ '__CUTOFF_UTC__' AS cutoff_utc
), run AS MATERIALIZED (
  SELECT *,
         CASE WHEN isfinite(start_utc) AND isfinite(end_utc) AND isfinite(cutoff_utc)
           THEN end_utc - start_utc = INTERVAL '1 hour'
             AND end_utc <= cutoff_utc AND cutoff_utc <= statement_timestamp()
           ELSE false
         END AS valid
  FROM bounds
), candidates AS MATERIALIZED (
  SELECT trade.id AS trade_id, trade.closed_at, trade.asset_class, trade.mode,
         trade.trade_mode, trade.close_reason, trade.exit_fee_mode, trade.exit_rest_outcome,
         trade.exit_price::text AS booked_price, trade.exit_decision_price::text AS decision_price,
         trade.exit_price_producer, trade.exit_observed_at_ms,
         trade.exit_ticker_captured_at, trade.exit_ticker_age_basis
  FROM run
  CROSS JOIN LATERAL (
    SELECT t.id, t.closed_at, t.asset_class, t.mode, t.trade_mode, t.close_reason,
           t.exit_fee_mode, t.exit_rest_outcome, t.exit_price, t.exit_decision_price,
           t.exit_price_producer, t.exit_observed_at_ms, t.exit_ticker_captured_at,
           t.exit_ticker_age_basis
    FROM public.closed_trades AS t
    WHERE run.valid
      AND t.closed_at >= run.start_utc
      AND t.closed_at < run.end_utc
      AND t.asset_class IN ('crypto_spot', 'xstock_spot')
      AND t.mode IN ('paper', 'live')
    ORDER BY t.closed_at
    LIMIT 501
  ) AS trade
), census AS (
  SELECT count(*)::int AS candidate_count FROM candidates
)
SELECT jsonb_build_object(
  'status', CASE
    WHEN NOT run.valid THEN 'invalid_window'
    WHEN census.candidate_count = 501 THEN 'overflow'
    ELSE 'candidate_extract'
  END,
  'start_utc', run.start_utc, 'end_utc', run.end_utc, 'cutoff_utc', run.cutoff_utc,
  'read_at_utc', transaction_timestamp(),
  'candidate_count', CASE WHEN run.valid AND census.candidate_count <= 500 THEN census.candidate_count END,
  'candidates', CASE WHEN run.valid AND census.candidate_count <= 500
    THEN COALESCE((
      SELECT jsonb_agg(to_jsonb(c) ORDER BY c.closed_at, c.trade_id)
      FROM candidates AS c
    ), '[]'::jsonb)
    ELSE '[]'::jsonb
  END
) AS restricted_extract
FROM run CROSS JOIN census;

COMMIT;
