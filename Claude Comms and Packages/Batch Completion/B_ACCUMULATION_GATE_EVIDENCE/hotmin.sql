set statement_timeout = '60s';
select 'signal_eval_archive' as tbl, min(captured_at) as min_ts, max(captured_at) as max_ts from signal_eval_archive
union all
select 'signal_eval_provenance', min(captured_at), max(captured_at) from signal_eval_provenance;
