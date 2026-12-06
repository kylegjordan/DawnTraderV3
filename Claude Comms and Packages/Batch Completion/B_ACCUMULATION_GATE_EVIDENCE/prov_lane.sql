select 'prov' t, asset_class, count(*) n, min(captured_at) mn, max(captured_at) mx from signal_eval_provenance where captured_at > now() - interval '3 days' group by 2
union all
select 'sea', asset_class||'|'||coalesce(source::text,'?')||'|'||coalesce(mode::text,'?'), count(*), min(captured_at), max(captured_at) from signal_eval_archive where captured_at > now() - interval '3 days' group by 2
order by 1,2;
