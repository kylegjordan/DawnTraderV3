set statement_timeout='110s';
select '2026-12-02' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-02 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-02 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-02 14:30Z' and b.interval_begin < '2026-12-02 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-03' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-03 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-03 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-03 14:30Z' and b.interval_begin < '2026-12-03 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-04' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-04 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-04 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-04 14:30Z' and b.interval_begin < '2026-12-04 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-07' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-07 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-07 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-07 14:30Z' and b.interval_begin < '2026-12-07 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-08' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-08 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-08 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-08 14:30Z' and b.interval_begin < '2026-12-08 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-09' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-09 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-09 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-09 14:30Z' and b.interval_begin < '2026-12-09 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-10' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-10 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-10 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-10 14:30Z' and b.interval_begin < '2026-12-10 16:00Z'
group by b.symbol order by b.symbol;
select '2026-12-11' as day, b.symbol, count(*) as bars,
 count(*) filter (where b.winning_revision_id is null) as legacy_null,
 count(*) filter (where w.revision_id is null and b.winning_revision_id is not null) as winner_missing,
 count(*) filter (where w.visible_by is null and w.revision_id is not null) as winner_uncert,
 count(*) filter (where w.visible_by is not null) as winner_cert,
 sum(coalesce(r.nrev,0)) as applied_revs, count(*) filter (where r.nrev>1) as bars_revised,
 max(r.last_arr) as last_rev_arrived
from xstock_spot_ohlc_1m b
left join xstock_bar_revision_event w on w.revision_id=b.winning_revision_id and w.arrived_at >= '2026-12-11 00:00Z'
left join lateral (select count(*) as nrev, max(e.arrived_at) as last_arr from xstock_bar_revision_event e
   where e.symbol=b.symbol and e.interval_begin=b.interval_begin and e.projection_applied and e.arrived_at >= '2026-12-11 00:00Z') r on true
where b.symbol in ('SPY/USD','QQQ/USD','NVDA/USD','AAPL/USD','TSLA/USD','GOOGL/USD','ANT/USD','SPCX/USD') and b.interval_begin >= '2026-12-11 14:30Z' and b.interval_begin < '2026-12-11 16:00Z'
group by b.symbol order by b.symbol;
