set statement_timeout='110s';
select symbol, interval_begin, arrived_at - interval_begin as arr_lag, visible_by - interval_begin as vis_lag, payload_repeated_from_winner as rep, projection_applied as app, left(payload_hash,8) as ph, volume, close, source_metadata::text as meta
from xstock_bar_revision_event
where arrived_at >= '2026-12-10 00:00Z' and arrived_at < '2026-12-12 00:00Z'
 and symbol='SPY/USD' and interval_begin in ('2026-12-10 14:45Z','2026-12-10 14:46Z')
order by interval_begin, arrived_at;
select percentile_disc(array[0,0.01,0.5,0.99]) within group (order by first_arr - interval_begin) as first_arrival_lag_quantiles, count(*) as bars
from (select symbol, interval_begin, min(arrived_at) as first_arr from xstock_bar_revision_event
 where arrived_at >= '2026-12-10 00:00Z' and arrived_at < '2026-12-11 00:00Z'
 and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD')
 and interval_begin >= '2026-12-10 14:30Z' and interval_begin < '2026-12-10 16:00Z' group by 1,2) x;
