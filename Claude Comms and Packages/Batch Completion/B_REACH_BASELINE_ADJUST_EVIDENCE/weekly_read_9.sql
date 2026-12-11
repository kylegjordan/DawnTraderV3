-- B-REACH-BASELINE-ADJUST weekly read 9 (2026-12-11), alert 65f51e35. weekly_read_8.sql with the control and census moved to read 8's snapshot, plus part E. One repeatable-read snapshot. Read-only transaction: the shared definitions are repeated as CTEs per statement.
-- Opens = terminal closed_trades rows (closed_at not null) + current paper positions; history rows
-- without a close timestamp are excluded (their position is counted). Returns/winners from filled
-- terminal rows only. Part C reproduces read 8 at its own snapshot as a control. Part E re-reads the six governed settings.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '600s';
SELECT now() AS snapshot_at;
-- A. per cell x interval (live now)
WITH rb_iv AS (SELECT * FROM (VALUES
 ('a_before_reset', timestamptz '2026-09-20 21:19:40+00', timestamptz '2026-10-06 15:52:57+00', 'both'),
 ('b_reset_to_8c',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2026-11-16 09:45:01+00', 'crypto_spot'),
 ('c_since_8c',     timestamptz '2026-11-16 09:45:01+00', timestamptz '2100-01-01 00:00:00+00', 'crypto_spot'),
 ('b_since_reset',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2100-01-01 00:00:00+00', 'xstock_spot')
) v(iv, a, b, cls)),
rb_cells AS (SELECT * FROM (VALUES
 ('strong_bull_trend','crypto_spot'),('vwap_bounce','crypto_spot'),('vwap_pullback','crypto_spot'),
 ('strong_bull_trend','xstock_spot'),('vwap_pullback','xstock_spot')) c(s, ac)),
rb_term AS (SELECT c.strategy_name::text s, c.asset_class::text ac, c.opened_at, c.closed_at,
  c.actual_entry_price, c.net_pnl_percent, c.net_pnl FROM closed_trades c
  WHERE c.mode::text = 'paper' AND c.closed_at IS NOT NULL AND c.opened_at >= timestamptz '2026-09-20 21:19:40+00'),
rb_pos AS (SELECT o.strategy_name::text s, o.asset_class::text ac, o.opened_at, o.state
  FROM active_open_positions o WHERE o.mode::text = 'paper' AND o.opened_at >= timestamptz '2026-09-20 21:19:40+00')
SELECT x.s, x.ac, i.iv,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b)
 + (SELECT count(*) FROM rb_pos p WHERE p.s=x.s AND p.ac=x.ac AND p.opened_at>=i.a AND p.opened_at<i.b) AS opened,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.actual_entry_price IS NOT NULL) AS filled,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.actual_entry_price IS NOT NULL AND t.net_pnl_percent>0) AS winners,
 (SELECT round(avg(t.net_pnl_percent)::numeric,4) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.actual_entry_price IS NOT NULL) AS mean_pct,
 (SELECT round(sum(t.net_pnl)::numeric,2) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.actual_entry_price IS NOT NULL) AS net_usd,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.actual_entry_price IS NOT NULL AND t.net_pnl_percent IS NULL) AS filled_null_ret,
 (SELECT count(*) FROM rb_pos p WHERE p.s=x.s AND p.ac=x.ac AND p.opened_at>=i.a AND p.opened_at<i.b) AS still_open,
 (SELECT count(*) FROM rb_pos p WHERE p.s=x.s AND p.ac=x.ac AND p.opened_at>=i.a AND p.opened_at<i.b AND p.state IS DISTINCT FROM 'open') AS open_not_state_open
FROM rb_cells x JOIN rb_iv i ON i.cls IN ('both', x.ac) ORDER BY x.ac, x.s, i.iv;
-- B. class opens since reset (share denominators), crypto split at 8c
WITH rb_iv AS (SELECT * FROM (VALUES
 ('a_before_reset', timestamptz '2026-09-20 21:19:40+00', timestamptz '2026-10-06 15:52:57+00', 'both'),
 ('b_reset_to_8c',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2026-11-16 09:45:01+00', 'crypto_spot'),
 ('c_since_8c',     timestamptz '2026-11-16 09:45:01+00', timestamptz '2100-01-01 00:00:00+00', 'crypto_spot'),
 ('b_since_reset',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2100-01-01 00:00:00+00', 'xstock_spot')
) v(iv, a, b, cls)),
rb_cells AS (SELECT * FROM (VALUES
 ('strong_bull_trend','crypto_spot'),('vwap_bounce','crypto_spot'),('vwap_pullback','crypto_spot'),
 ('strong_bull_trend','xstock_spot'),('vwap_pullback','xstock_spot')) c(s, ac)),
rb_term AS (SELECT c.strategy_name::text s, c.asset_class::text ac, c.opened_at, c.closed_at,
  c.actual_entry_price, c.net_pnl_percent, c.net_pnl FROM closed_trades c
  WHERE c.mode::text = 'paper' AND c.closed_at IS NOT NULL AND c.opened_at >= timestamptz '2026-09-20 21:19:40+00'),
rb_pos AS (SELECT o.strategy_name::text s, o.asset_class::text ac, o.opened_at, o.state
  FROM active_open_positions o WHERE o.mode::text = 'paper' AND o.opened_at >= timestamptz '2026-09-20 21:19:40+00')
SELECT ac, CASE WHEN ac='crypto_spot' AND opened_at >= timestamptz '2026-11-16 09:45:01+00' THEN 'since_8c' ELSE 'pre_8c_or_xstock' END AS part,
 count(*) AS all_opens, count(*) FILTER (WHERE s='strong_bull_trend') AS sbt, count(*) FILTER (WHERE s='vwap_pullback') AS vwp
FROM (SELECT s, ac, opened_at FROM rb_term UNION ALL SELECT s, ac, opened_at FROM rb_pos) u
WHERE opened_at >= timestamptz '2026-10-06 15:52:57+00' GROUP BY 1,2 ORDER BY 1,2;
-- C. CONTROL: read 8 at its own snapshot (opens = opened before snap8; outcomes = closed by snap8)
WITH rb_iv AS (SELECT * FROM (VALUES
 ('a_before_reset', timestamptz '2026-09-20 21:19:40+00', timestamptz '2026-10-06 15:52:57+00', 'both'),
 ('b_reset_to_8c',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2026-11-16 09:45:01+00', 'crypto_spot'),
 ('c_since_8c',     timestamptz '2026-11-16 09:45:01+00', timestamptz '2100-01-01 00:00:00+00', 'crypto_spot'),
 ('b_since_reset',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2100-01-01 00:00:00+00', 'xstock_spot')
) v(iv, a, b, cls)),
rb_cells AS (SELECT * FROM (VALUES
 ('strong_bull_trend','crypto_spot'),('vwap_bounce','crypto_spot'),('vwap_pullback','crypto_spot'),
 ('strong_bull_trend','xstock_spot'),('vwap_pullback','xstock_spot')) c(s, ac)),
rb_term AS (SELECT c.strategy_name::text s, c.asset_class::text ac, c.opened_at, c.closed_at,
  c.actual_entry_price, c.net_pnl_percent, c.net_pnl FROM closed_trades c
  WHERE c.mode::text = 'paper' AND c.closed_at IS NOT NULL AND c.opened_at >= timestamptz '2026-09-20 21:19:40+00'),
rb_pos AS (SELECT o.strategy_name::text s, o.asset_class::text ac, o.opened_at, o.state
  FROM active_open_positions o WHERE o.mode::text = 'paper' AND o.opened_at >= timestamptz '2026-09-20 21:19:40+00')
SELECT x.s, x.ac, i.iv,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<least(i.b, timestamptz '2026-12-02 12:08:37.10846+00'))
 + (SELECT count(*) FROM rb_pos p WHERE p.s=x.s AND p.ac=x.ac AND p.opened_at>=i.a AND p.opened_at<least(i.b, timestamptz '2026-12-02 12:08:37.10846+00')) AS opened8,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.closed_at <= timestamptz '2026-12-02 12:08:37.10846+00' AND t.actual_entry_price IS NOT NULL) AS filled8,
 (SELECT count(*) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.closed_at <= timestamptz '2026-12-02 12:08:37.10846+00' AND t.actual_entry_price IS NOT NULL AND t.net_pnl_percent>0) AS winners8,
 (SELECT round(sum(t.net_pnl)::numeric,2) FROM rb_term t WHERE t.s=x.s AND t.ac=x.ac AND t.opened_at>=i.a AND t.opened_at<i.b AND t.closed_at <= timestamptz '2026-12-02 12:08:37.10846+00' AND t.actual_entry_price IS NOT NULL) AS net8
FROM rb_cells x JOIN rb_iv i ON i.cls IN ('both', x.ac) ORDER BY x.ac, x.s, i.iv;
-- D. archive census since read 8, non-VTS, no LIMIT, numbers collapsed
WITH rb_iv AS (SELECT * FROM (VALUES
 ('a_before_reset', timestamptz '2026-09-20 21:19:40+00', timestamptz '2026-10-06 15:52:57+00', 'both'),
 ('b_reset_to_8c',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2026-11-16 09:45:01+00', 'crypto_spot'),
 ('c_since_8c',     timestamptz '2026-11-16 09:45:01+00', timestamptz '2100-01-01 00:00:00+00', 'crypto_spot'),
 ('b_since_reset',  timestamptz '2026-10-06 15:52:57+00', timestamptz '2100-01-01 00:00:00+00', 'xstock_spot')
) v(iv, a, b, cls)),
rb_cells AS (SELECT * FROM (VALUES
 ('strong_bull_trend','crypto_spot'),('vwap_bounce','crypto_spot'),('vwap_pullback','crypto_spot'),
 ('strong_bull_trend','xstock_spot'),('vwap_pullback','xstock_spot')) c(s, ac)),
rb_term AS (SELECT c.strategy_name::text s, c.asset_class::text ac, c.opened_at, c.closed_at,
  c.actual_entry_price, c.net_pnl_percent, c.net_pnl FROM closed_trades c
  WHERE c.mode::text = 'paper' AND c.closed_at IS NOT NULL AND c.opened_at >= timestamptz '2026-09-20 21:19:40+00'),
rb_pos AS (SELECT o.strategy_name::text s, o.asset_class::text ac, o.opened_at, o.state
  FROM active_open_positions o WHERE o.mode::text = 'paper' AND o.opened_at >= timestamptz '2026-09-20 21:19:40+00')
SELECT mode::text, asset_class::text, strategy::text, reject_stage, coalesce(gate_decision->>'gate','?') AS gate,
 left(regexp_replace(coalesce(gate_decision->>'reason','?'), '[0-9]+([.][0-9]+)?', '#', 'g'), 60) AS reason, count(*)
FROM signal_eval_archive
WHERE captured_at >= timestamptz '2026-12-02 12:08:37.10846+00' AND mode::text <> 'vts'
 AND (strategy::text, asset_class::text) IN (SELECT s, ac FROM rb_cells)
GROUP BY 1,2,3,4,5,6 ORDER BY 2,3,7 DESC;
-- E. the six governed settings (and any other expectancy_gates reach/min_rr row for the five cells)
SELECT module_name, constant_name, asset_class, exchange, strategy, regime, value::text, updated_at, updated_by
FROM module_constants
WHERE module_name = 'expectancy_gates' AND constant_name IN ('reach_atr_max','min_rr')
  AND strategy IN ('strong_bull_trend','vwap_bounce','vwap_pullback','*')
ORDER BY constant_name, asset_class, strategy, exchange, regime;
ROLLBACK;
