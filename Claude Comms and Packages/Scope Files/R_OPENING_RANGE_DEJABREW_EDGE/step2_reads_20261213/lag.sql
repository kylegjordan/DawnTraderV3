set statement_timeout='110s';
with e as (select symbol,interval_begin,payload_hash,min(visible_by) as first_vis
  from xstock_bar_revision_event where arrived_at >= '2026-12-07 00:00Z' and arrived_at < '2026-12-09 00:00Z'
  and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and interval_begin >= '2026-12-07 14:30Z' and interval_begin < '2026-12-07 16:00Z'
  group by 1,2,3),
w as (select b.symbol,b.interval_begin,r.payload_hash from xstock_spot_ohlc_1m b
  join xstock_bar_revision_event r on r.revision_id=b.winning_revision_id and r.arrived_at >= '2026-12-07 00:00Z' and r.arrived_at < '2026-12-09 00:00Z'
  where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-07 14:30Z' and b.interval_begin < '2026-12-07 16:00Z'),
f as (select w.symbol,w.interval_begin,e.first_vis from w left join e using (symbol,interval_begin,payload_hash))
select '2026-12-07' as day, symbol, count(*) as bars,
 count(*) filter (where first_vis is null) as final_never_certified,
 count(*) filter (where first_vis <= interval_begin + interval '2 minutes') as vis_le_2m,
 count(*) filter (where first_vis > interval_begin + interval '2 minutes' and first_vis <= interval_begin + interval '15 minutes') as vis_2_15m,
 count(*) filter (where first_vis > interval_begin + interval '15 minutes') as vis_gt_15m,
 round(extract(epoch from percentile_disc(0.5) within group (order by first_vis - interval_begin))::numeric,1) as p50_lag_s,
 round(extract(epoch from max(first_vis - interval_begin))::numeric,1) as max_lag_s
from f group by symbol order by symbol;
with e as (select symbol,interval_begin,payload_hash,min(visible_by) as first_vis
  from xstock_bar_revision_event where arrived_at >= '2026-12-08 00:00Z' and arrived_at < '2026-12-10 00:00Z'
  and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and interval_begin >= '2026-12-08 14:30Z' and interval_begin < '2026-12-08 16:00Z'
  group by 1,2,3),
w as (select b.symbol,b.interval_begin,r.payload_hash from xstock_spot_ohlc_1m b
  join xstock_bar_revision_event r on r.revision_id=b.winning_revision_id and r.arrived_at >= '2026-12-08 00:00Z' and r.arrived_at < '2026-12-10 00:00Z'
  where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-08 14:30Z' and b.interval_begin < '2026-12-08 16:00Z'),
f as (select w.symbol,w.interval_begin,e.first_vis from w left join e using (symbol,interval_begin,payload_hash))
select '2026-12-08' as day, symbol, count(*) as bars,
 count(*) filter (where first_vis is null) as final_never_certified,
 count(*) filter (where first_vis <= interval_begin + interval '2 minutes') as vis_le_2m,
 count(*) filter (where first_vis > interval_begin + interval '2 minutes' and first_vis <= interval_begin + interval '15 minutes') as vis_2_15m,
 count(*) filter (where first_vis > interval_begin + interval '15 minutes') as vis_gt_15m,
 round(extract(epoch from percentile_disc(0.5) within group (order by first_vis - interval_begin))::numeric,1) as p50_lag_s,
 round(extract(epoch from max(first_vis - interval_begin))::numeric,1) as max_lag_s
from f group by symbol order by symbol;
with e as (select symbol,interval_begin,payload_hash,min(visible_by) as first_vis
  from xstock_bar_revision_event where arrived_at >= '2026-12-09 00:00Z' and arrived_at < '2026-12-11 00:00Z'
  and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and interval_begin >= '2026-12-09 14:30Z' and interval_begin < '2026-12-09 16:00Z'
  group by 1,2,3),
w as (select b.symbol,b.interval_begin,r.payload_hash from xstock_spot_ohlc_1m b
  join xstock_bar_revision_event r on r.revision_id=b.winning_revision_id and r.arrived_at >= '2026-12-09 00:00Z' and r.arrived_at < '2026-12-11 00:00Z'
  where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-09 14:30Z' and b.interval_begin < '2026-12-09 16:00Z'),
f as (select w.symbol,w.interval_begin,e.first_vis from w left join e using (symbol,interval_begin,payload_hash))
select '2026-12-09' as day, symbol, count(*) as bars,
 count(*) filter (where first_vis is null) as final_never_certified,
 count(*) filter (where first_vis <= interval_begin + interval '2 minutes') as vis_le_2m,
 count(*) filter (where first_vis > interval_begin + interval '2 minutes' and first_vis <= interval_begin + interval '15 minutes') as vis_2_15m,
 count(*) filter (where first_vis > interval_begin + interval '15 minutes') as vis_gt_15m,
 round(extract(epoch from percentile_disc(0.5) within group (order by first_vis - interval_begin))::numeric,1) as p50_lag_s,
 round(extract(epoch from max(first_vis - interval_begin))::numeric,1) as max_lag_s
from f group by symbol order by symbol;
with e as (select symbol,interval_begin,payload_hash,min(visible_by) as first_vis
  from xstock_bar_revision_event where arrived_at >= '2026-12-10 00:00Z' and arrived_at < '2026-12-12 00:00Z'
  and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and interval_begin >= '2026-12-10 14:30Z' and interval_begin < '2026-12-10 16:00Z'
  group by 1,2,3),
w as (select b.symbol,b.interval_begin,r.payload_hash from xstock_spot_ohlc_1m b
  join xstock_bar_revision_event r on r.revision_id=b.winning_revision_id and r.arrived_at >= '2026-12-10 00:00Z' and r.arrived_at < '2026-12-12 00:00Z'
  where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-10 14:30Z' and b.interval_begin < '2026-12-10 16:00Z'),
f as (select w.symbol,w.interval_begin,e.first_vis from w left join e using (symbol,interval_begin,payload_hash))
select '2026-12-10' as day, symbol, count(*) as bars,
 count(*) filter (where first_vis is null) as final_never_certified,
 count(*) filter (where first_vis <= interval_begin + interval '2 minutes') as vis_le_2m,
 count(*) filter (where first_vis > interval_begin + interval '2 minutes' and first_vis <= interval_begin + interval '15 minutes') as vis_2_15m,
 count(*) filter (where first_vis > interval_begin + interval '15 minutes') as vis_gt_15m,
 round(extract(epoch from percentile_disc(0.5) within group (order by first_vis - interval_begin))::numeric,1) as p50_lag_s,
 round(extract(epoch from max(first_vis - interval_begin))::numeric,1) as max_lag_s
from f group by symbol order by symbol;
with e as (select symbol,interval_begin,payload_hash,min(visible_by) as first_vis
  from xstock_bar_revision_event where arrived_at >= '2026-12-11 00:00Z' and arrived_at < '2026-12-13 00:00Z'
  and symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and interval_begin >= '2026-12-11 14:30Z' and interval_begin < '2026-12-11 16:00Z'
  group by 1,2,3),
w as (select b.symbol,b.interval_begin,r.payload_hash from xstock_spot_ohlc_1m b
  join xstock_bar_revision_event r on r.revision_id=b.winning_revision_id and r.arrived_at >= '2026-12-11 00:00Z' and r.arrived_at < '2026-12-13 00:00Z'
  where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-11 14:30Z' and b.interval_begin < '2026-12-11 16:00Z'),
f as (select w.symbol,w.interval_begin,e.first_vis from w left join e using (symbol,interval_begin,payload_hash))
select '2026-12-11' as day, symbol, count(*) as bars,
 count(*) filter (where first_vis is null) as final_never_certified,
 count(*) filter (where first_vis <= interval_begin + interval '2 minutes') as vis_le_2m,
 count(*) filter (where first_vis > interval_begin + interval '2 minutes' and first_vis <= interval_begin + interval '15 minutes') as vis_2_15m,
 count(*) filter (where first_vis > interval_begin + interval '15 minutes') as vis_gt_15m,
 round(extract(epoch from percentile_disc(0.5) within group (order by first_vis - interval_begin))::numeric,1) as p50_lag_s,
 round(extract(epoch from max(first_vis - interval_begin))::numeric,1) as max_lag_s
from f group by symbol order by symbol;
