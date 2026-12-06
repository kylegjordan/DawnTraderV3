-- B-ACCUMULATION-GATE step-0, ACTIVE population: closed_trades, mode=paper, fixed cutoff.
-- r2 (pre-audit self-review): a row open at the cutoff and closed AFTER it is 'still_open' AT the cutoff
-- (r1 dropped it via "closed_at < cut"). Bucket predicates cite write sites in the pre-audit section 4.
with c as (select timestamptz '2026-12-06 11:00:00+00' as cut)
select asset_class::text cls,
       case when closed_at is null or closed_at >= c.cut then 'still_open_at_cut'
            when close_reason='never_filled' then 'never_filled'
            when close_reason='hard_reset' then 'hard_reset'
            when close_reason in ('manual_stop','reset') then 'manual_or_reset(booked)'
            when close_reason in ('target_hit','stop_hit','trailing_stop_hit','max_holding_period','guardrail','engine_stop_cleanup') then 'booked_outcome'
            else 'unknown:'||coalesce(close_reason,'NULL') end bucket,
       count(*) n, min(coalesce(closed_at,opened_at)) first_ts, max(coalesce(closed_at,opened_at)) last_ts
  from closed_trades, c
 where mode='paper' and opened_at < c.cut
 group by 1,2 order by 1,2;
