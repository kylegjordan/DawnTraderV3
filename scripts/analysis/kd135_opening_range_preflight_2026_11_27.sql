-- R-KRAKEN-OPENING-RANGE KD-135. Four exact B74 coverage controls.
-- Read-only aggregate. UTC bounds are fixed; no incoming parameters.
-- 91 bars and 1201 quotes are overflow sentinels, not coverage.
with bounds as (
  select timestamptz '2026-11-27 14:30:00+00' as start_at
),
xstock_spot as (
  select 'xstock_spot' as market, 'kraken-equities' as source, 'SPY/USD' as symbol, bars.*, quotes.*
  from bounds w
  cross join lateral (
    select count(*) as bar_rows, count(distinct interval_begin) as bar_minutes,
           count(*) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_rows,
           count(distinct interval_begin) filter (where interval_begin < w.start_at + interval '15 minutes'
             and interval_begin = date_bin(interval '1 minute', interval_begin, w.start_at)) as opening_minutes,
           count(*) filter (where interval_begin <> date_bin(interval '1 minute', interval_begin, w.start_at)) as off_grid,
           count(*) filter (where arrived_at is null) as bar_arrival_unknown,
           count(*) filter (where arrived_at < interval_begin + interval '1 minute') as bar_arrival_pre_close,
           count(trade_count) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_print_count_bars,
           count(vwap) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_vwap_bars,
           min(interval_begin) as first_bar, max(interval_begin) as last_bar, max(captured_at) as latest_bar_write
    from (
      select interval_begin, captured_at, arrived_at, trade_count, vwap
      from public.xstock_spot_ohlc_1m
      where symbol = 'SPY/USD' and asset_class = 'xstock_spot' and exchange = 'kraken-equities'
        and interval_begin >= w.start_at and interval_begin < w.start_at + interval '90 minutes'
      order by interval_begin
      limit 91
    ) selected
  ) bars
  cross join lateral (
    select count(*) as quote_rows, min(captured_at) as first_quote, max(captured_at) as last_quote,
           count(distinct date_bin(interval '1 minute', captured_at, w.start_at)) as opening_quote_minutes,
           count(*) filter (where ask >= bid and bid > 0 and ask_qty > 0 and bid_qty > 0) as two_sided_quotes,
           count(funding_rate) as funding_samples
    from (
      select captured_at, bid, ask, bid_qty, ask_qty, funding_rate
      from public.xstock_spot_ticker_snap
      where symbol = 'SPY/USD' and asset_class = 'xstock_spot' and exchange = 'kraken-equities'
        and captured_at >= w.start_at and captured_at < w.start_at + interval '15 minutes'
      order by captured_at
      limit 1201
    ) selected
  ) quotes
),
xstock_perp as (
  select 'xstock_perp' as market, 'kraken-futures' as source, 'PF_SPYXUSD' as symbol, bars.*, quotes.*
  from bounds w
  cross join lateral (
    select count(*) as bar_rows, count(distinct interval_begin) as bar_minutes,
           count(*) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_rows,
           count(distinct interval_begin) filter (where interval_begin < w.start_at + interval '15 minutes'
             and interval_begin = date_bin(interval '1 minute', interval_begin, w.start_at)) as opening_minutes,
           count(*) filter (where interval_begin <> date_bin(interval '1 minute', interval_begin, w.start_at)) as off_grid,
           count(*) filter (where arrived_at is null) as bar_arrival_unknown,
           count(*) filter (where arrived_at < interval_begin + interval '1 minute') as bar_arrival_pre_close,
           count(trade_count) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_print_count_bars,
           count(vwap) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_vwap_bars,
           min(interval_begin) as first_bar, max(interval_begin) as last_bar, max(captured_at) as latest_bar_write
    from (
      select interval_begin, captured_at, arrived_at, trade_count, vwap
      from public.xstock_perp_ohlc_1m
      where symbol = 'PF_SPYXUSD' and asset_class = 'xstock_perp' and exchange = 'kraken-futures'
        and interval_begin >= w.start_at and interval_begin < w.start_at + interval '90 minutes'
      order by interval_begin
      limit 91
    ) selected
  ) bars
  cross join lateral (
    select count(*) as quote_rows, min(captured_at) as first_quote, max(captured_at) as last_quote,
           count(distinct date_bin(interval '1 minute', captured_at, w.start_at)) as opening_quote_minutes,
           count(*) filter (where ask >= bid and bid > 0 and ask_qty > 0 and bid_qty > 0) as two_sided_quotes,
           count(funding_rate) as funding_samples
    from (
      select captured_at, bid, ask, bid_qty, ask_qty, funding_rate
      from public.xstock_perp_ticker_snap
      where symbol = 'PF_SPYXUSD' and asset_class = 'xstock_perp' and exchange = 'kraken-futures'
        and captured_at >= w.start_at and captured_at < w.start_at + interval '15 minutes'
      order by captured_at
      limit 1201
    ) selected
  ) quotes
),
crypto_spot as (
  select 'crypto_spot' as market, 'kraken' as source, 'BTC/USD' as symbol, bars.*, quotes.*
  from bounds w
  cross join lateral (
    select count(*) as bar_rows, count(distinct interval_begin) as bar_minutes,
           count(*) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_rows,
           count(distinct interval_begin) filter (where interval_begin < w.start_at + interval '15 minutes'
             and interval_begin = date_bin(interval '1 minute', interval_begin, w.start_at)) as opening_minutes,
           count(*) filter (where interval_begin <> date_bin(interval '1 minute', interval_begin, w.start_at)) as off_grid,
           count(*) filter (where arrived_at is null) as bar_arrival_unknown,
           count(*) filter (where arrived_at < interval_begin + interval '1 minute') as bar_arrival_pre_close,
           count(trade_count) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_print_count_bars,
           count(vwap) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_vwap_bars,
           min(interval_begin) as first_bar, max(interval_begin) as last_bar, max(captured_at) as latest_bar_write
    from (
      select interval_begin, captured_at, arrived_at, trade_count, vwap
      from public.crypto_spot_ohlc_1m
      where symbol = 'BTC/USD' and asset_class = 'crypto_spot' and exchange = 'kraken'
        and interval_begin >= w.start_at and interval_begin < w.start_at + interval '90 minutes'
      order by interval_begin
      limit 91
    ) selected
  ) bars
  cross join lateral (
    select count(*) as quote_rows, min(captured_at) as first_quote, max(captured_at) as last_quote,
           count(distinct date_bin(interval '1 minute', captured_at, w.start_at)) as opening_quote_minutes,
           count(*) filter (where ask >= bid and bid > 0 and ask_qty > 0 and bid_qty > 0) as two_sided_quotes,
           count(funding_rate) as funding_samples
    from (
      select captured_at, bid, ask, bid_qty, ask_qty, funding_rate
      from public.crypto_spot_ticker_snap
      where symbol = 'BTC/USD' and asset_class = 'crypto_spot' and exchange = 'kraken'
        and captured_at >= w.start_at and captured_at < w.start_at + interval '15 minutes'
      order by captured_at
      limit 1201
    ) selected
  ) quotes
),
crypto_perp as (
  select 'crypto_perp' as market, 'kraken-futures' as source, 'PF_XBTUSD' as symbol, bars.*, quotes.*
  from bounds w
  cross join lateral (
    select count(*) as bar_rows, count(distinct interval_begin) as bar_minutes,
           count(*) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_rows,
           count(distinct interval_begin) filter (where interval_begin < w.start_at + interval '15 minutes'
             and interval_begin = date_bin(interval '1 minute', interval_begin, w.start_at)) as opening_minutes,
           count(*) filter (where interval_begin <> date_bin(interval '1 minute', interval_begin, w.start_at)) as off_grid,
           count(*) filter (where arrived_at is null) as bar_arrival_unknown,
           count(*) filter (where arrived_at < interval_begin + interval '1 minute') as bar_arrival_pre_close,
           count(trade_count) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_print_count_bars,
           count(vwap) filter (where interval_begin < w.start_at + interval '15 minutes') as opening_vwap_bars,
           min(interval_begin) as first_bar, max(interval_begin) as last_bar, max(captured_at) as latest_bar_write
    from (
      select interval_begin, captured_at, arrived_at, trade_count, vwap
      from public.crypto_perp_ohlc_1m
      where symbol = 'PF_XBTUSD' and asset_class = 'crypto_perp' and exchange = 'kraken-futures'
        and interval_begin >= w.start_at and interval_begin < w.start_at + interval '90 minutes'
      order by interval_begin
      limit 91
    ) selected
  ) bars
  cross join lateral (
    select count(*) as quote_rows, min(captured_at) as first_quote, max(captured_at) as last_quote,
           count(distinct date_bin(interval '1 minute', captured_at, w.start_at)) as opening_quote_minutes,
           count(*) filter (where ask >= bid and bid > 0 and ask_qty > 0 and bid_qty > 0) as two_sided_quotes,
           count(funding_rate) as funding_samples
    from (
      select captured_at, bid, ask, bid_qty, ask_qty, funding_rate
      from public.crypto_perp_ticker_snap
      where symbol = 'PF_XBTUSD' and asset_class = 'crypto_perp' and exchange = 'kraken-futures'
        and captured_at >= w.start_at and captured_at < w.start_at + interval '15 minutes'
      order by captured_at
      limit 1201
    ) selected
  ) quotes
)
select * from xstock_spot
union all select * from xstock_perp
union all select * from crypto_spot
union all select * from crypto_perp
order by market;
