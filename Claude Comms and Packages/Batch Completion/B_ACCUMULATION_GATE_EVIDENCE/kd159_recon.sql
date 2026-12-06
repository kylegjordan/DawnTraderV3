-- reconcile KD-159 receipt window (90 days to 2026-12-03) against step-0 predicates
with c as (select timestamptz '2026-12-03 00:00:00+00' as cut)
select asset_class::text cls,
       case when close_reason='never_filled' then 'never_filled'
            when close_reason in ('manual_stop','reset') then 'manual_or_reset'
            when exit_price>0 and coalesce(close_reason,'')<>'' then 'booked_outcome'
            else 'other:'||coalesce(close_reason,'NULL') end bucket,
       count(*) n
  from closed_trades, c
 where mode::text='paper' and closed_at is not null and closed_at < c.cut and closed_at >= c.cut - interval '90 days'
 group by 1,2 order by 1,2;
