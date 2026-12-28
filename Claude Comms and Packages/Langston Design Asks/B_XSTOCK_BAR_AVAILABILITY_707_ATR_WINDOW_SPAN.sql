-- B-XSTOCK-BAR-AVAILABILITY (#707) — how much clock time the ATR-14 window covers at each xStock open
-- Asked by Langston 1587072945212104767 (span of the stored buckets, strong_bull_trend + vwap_pullback only).
-- Run read-only on staging: ssh root@188.245.193.8 "dt-sql --csv" < this file. First run 2026-12-28 ~12:05Z.
-- Re-run with the literal window 2026-12-28 22:36Z: 263 opens (202 strong_bull_trend, 61 vwap_pullback), all matched, all 14-bar;
--   the first run (now()-based) read 262 and Langston's re-derivation 263. Spans may still move: see Limit.
--
-- Object: the 15 bars computeAtr(bars, 14) reads = the forming bar + the 14 stored 15m buckets ending at the
--   decision's recorded settled_bucket_ts (signal_eval_provenance). Span = forming bar end - oldest of the 14.
--   Contiguous 15 bars = 3 h 45. (A control at 10:39Z Dec 28 showed ind_atr equals this window's ATR-14.)
-- Population: closed_trades, asset_class xstock_spot, mode paper, opened in (2026-12-07 12:05Z, 2026-12-28 12:05Z], the 21 days
--   before the first run, written as literals so a re-run reads the same window (was now() - 21 days; PM/Langston), strategy
--   strong_bull_trend or vwap_pullback; each open matched to its own decision row by symbol + strategy,
--   captured_at in [queuedAt - 10 min, queuedAt + 5 s], latest wins.
-- Limit: the bucket SET is read from the store as it is now. The store is rewritten (captured_at is the last
--   write), so a bucket added or dropped after the decision would change a span. Not proven equal to the set
--   the decision saw, except where ind_atr was re-checked.
with o as (
  select t.symbol, t.strategy_name::text strat, (t.metadata->>'queuedAt')::timestamptz q
  from closed_trades t where t.asset_class='xstock_spot' and t.mode='paper' and t.opened_at > timestamptz '2026-12-07 12:05:00+00' and t.opened_at <= timestamptz '2026-12-28 12:05:00+00'
    and t.strategy_name::text in ('strong_bull_trend','vwap_pullback')),
p as (
  select o.*, pv.settled_bucket_ts sb, to_timestamp(pv.forming_bar_ts/1000.0) fb
  from o left join lateral (select settled_bucket_ts, forming_bar_ts, captured_at from signal_eval_provenance x
     where x.symbol=o.symbol and x.strategy::text=o.strat and x.captured_at between o.q - interval '10 minutes' and o.q + interval '5 seconds'
     order by x.captured_at desc limit 1) pv on true),
w as (
  select p.*, b.n, b.oldest, fb + interval '15 minutes' - b.oldest span from p left join lateral (
     select count(*) n, min(bucket_ts) oldest from (select bucket_ts from xstock_spot_ohlc_15m_snapshot s
       where s.symbol=p.symbol and s.bucket_ts<=p.sb order by bucket_ts desc limit 14) z) b on p.sb is not null)
select strat, count(*) opens, count(sb) matched, count(*) filter (where n=14) full14,
  round(percentile_cont(0.5) within group (order by extract(epoch from span)/3600)::numeric,2) p50_h,
  round(percentile_cont(0.9) within group (order by extract(epoch from span)/3600)::numeric,2) p90_h,
  round(max(extract(epoch from span)/3600)::numeric,2) max_h,
  count(*) filter (where span <= interval '3 hours 45 minutes') contiguous,
  count(*) filter (where span > interval '3 hours 45 minutes' and span <= interval '6 hours 15 minutes') s_3h45_6h15,
  count(*) filter (where span > interval '6 hours 15 minutes' and span <= interval '24 hours') s_6h15_24h,
  count(*) filter (where span > interval '6 hours 15 minutes' and span <= interval '24 hours' and extract(hour from q) between 14 and 20) s_6h15_24h_opened_14_21z,
  count(*) filter (where span > interval '24 hours' and (extract(isodow from oldest) in (5,6,7) or oldest::date in ('2026-12-24','2026-12-25'))) s_over24_weekend_or_xmas,
  count(*) filter (where span > interval '24 hours' and not (extract(isodow from oldest) in (5,6,7) or oldest::date in ('2026-12-24','2026-12-25'))) s_over24_other
from w group by rollup(strat) order by 1;
