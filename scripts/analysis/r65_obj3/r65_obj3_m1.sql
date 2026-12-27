-- Row 65 B-EXIT-TICKER-LEG-ADAPTER-SIDES, OBJ-3, study R65-OBJ3 (pre-audit §A4, frozen; amendment A2 v3).
-- Population: crypto closed trades carrying metadata.ladderShadow, closed after the 69c9d8d1b deploy
-- (2026-09-26T22:34:42Z), lanes (admissionBasis) reported separately, never pooled. dt-sql only.
-- M1 (decision-bearing): pooled over walks within each lane = sum(ticker_bbo:rest_*) / sum(accepted).
-- Reach control: WebSocket acceptances (ticker_bbo:ws_* or book_top:*) must be present, else UNREADABLE.
-- Query control: xStock rows with ladderShadow must be zero (aee crypto gate).
set statement_timeout = '240s';
with t as (
  select id, symbol, mode, coalesce(metadata->>'admissionBasis', '<none>') lane, closed_at,
         metadata->'ladderShadow' ls
  from closed_trades
  where asset_class = 'crypto_spot' and closed_at is not null
    and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
), s as (
  select t.id, t.symbol, t.lane, t.mode, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource', '{}'::jsonb)) kv
), per as (
  select id, symbol, lane, mode,
         sum(n) accepted_src,
         sum(n) filter (where src like 'ticker_bbo:rest!_%' escape '!') rest_n,
         sum(n) filter (where src like 'ticker_bbo:ws!_%' escape '!' or src like 'book_top:%') ws_n
  from s group by 1,2,3,4
)
select lane, count(*) trades, count(distinct symbol) symbols,
       sum(accepted_src) accepted, sum(rest_n) rest_receipt, sum(ws_n) ws_venue,
       round(100.0 * sum(rest_n) / nullif(sum(accepted_src), 0), 3) m1_pooled_pct,
       round((100.0 * percentile_cont(0.5) within group (order by coalesce(rest_n,0) / nullif(accepted_src,0)))::numeric, 3) m1_per_trade_median_pct,
       count(*) filter (where coalesce(ws_n,0) = 0) trades_no_ws,
       min((select closed_at from t where t.id = per.id)) first_close, max((select closed_at from t where t.id = per.id)) last_close
from per group by 1 order by 1;
-- mode split inside each lane (context)
with t as (
  select id, symbol, mode, coalesce(metadata->>'admissionBasis', '<none>') lane, closed_at,
         metadata->'ladderShadow' ls
  from closed_trades
  where asset_class = 'crypto_spot' and closed_at is not null
    and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
), s as (
  select t.id, t.symbol, t.lane, t.mode, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource', '{}'::jsonb)) kv
), per as (
  select id, symbol, lane, mode,
         sum(n) accepted_src,
         sum(n) filter (where src like 'ticker_bbo:rest!_%' escape '!') rest_n,
         sum(n) filter (where src like 'ticker_bbo:ws!_%' escape '!' or src like 'book_top:%') ws_n
  from s group by 1,2,3,4
)
select lane, mode, count(*) trades from (select distinct id, lane, mode from s) x group by 1,2 order by 1,2;
-- source keys (label control): every key seen, with totals
with t as (
  select id, symbol, mode, coalesce(metadata->>'admissionBasis', '<none>') lane, closed_at,
         metadata->'ladderShadow' ls
  from closed_trades
  where asset_class = 'crypto_spot' and closed_at is not null
    and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
), s as (
  select t.id, t.symbol, t.lane, t.mode, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource', '{}'::jsonb)) kv
), per as (
  select id, symbol, lane, mode,
         sum(n) accepted_src,
         sum(n) filter (where src like 'ticker_bbo:rest!_%' escape '!') rest_n,
         sum(n) filter (where src like 'ticker_bbo:ws!_%' escape '!' or src like 'book_top:%') ws_n
  from s group by 1,2,3,4
)
select src, count(distinct id) trades, sum(n) walks from s group by 1 order by 3 desc;
-- alternative (b): by day
with t as (
  select id, symbol, mode, coalesce(metadata->>'admissionBasis', '<none>') lane, closed_at,
         metadata->'ladderShadow' ls
  from closed_trades
  where asset_class = 'crypto_spot' and closed_at is not null
    and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
), s as (
  select t.id, t.symbol, t.lane, t.mode, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource', '{}'::jsonb)) kv
), per as (
  select id, symbol, lane, mode,
         sum(n) accepted_src,
         sum(n) filter (where src like 'ticker_bbo:rest!_%' escape '!') rest_n,
         sum(n) filter (where src like 'ticker_bbo:ws!_%' escape '!' or src like 'book_top:%') ws_n
  from s group by 1,2,3,4
)
select date_trunc('day', t.closed_at)::date d, count(*) trades,
       round(100.0 * coalesce(sum(p.rest_n),0) / nullif(sum(p.accepted_src),0), 2) m1_v1_pct  -- coalesce: a measured zero, not blank (Langston r2)
from per p join t on t.id = p.id group by 1 order by 1;
-- lane census of ALL crypto closes in the window (does every lane carry ladderShadow?)
select coalesce(metadata->>'admissionBasis','<none>') lane, count(*) closes, count(*) filter (where metadata ? 'ladderShadow') with_ladder
from closed_trades where asset_class='crypto_spot' and closed_at is not null and closed_at > '2026-09-26T22:34:42Z' group by 1 order by 1;
-- query control
select count(*) xstock_with_ladder from closed_trades where asset_class = 'xstock_spot' and metadata ? 'ladderShadow'
  and closed_at > '2026-09-26T22:34:42Z';
