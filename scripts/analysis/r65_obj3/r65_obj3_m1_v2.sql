-- Row 65 OBJ-3, M1 v2 (pre-audit §G amendment A1 item 1, frozen at Step 2; PM step check A2 v3):
-- M1 v2 = sum(ticker_bbo:rest_*) / sum(ticker_bbo:*) accepted walks. The 1% threshold sits on THIS.
-- v1 (rest over ALL accepted walks) is context only: book_top is rung 1, so v1 measures book coverage.
-- Two cuts: as frozen (closed after the 69c9d8d1b deploy) and the clean-regime cut (closed after the
-- last legacy-labelled walk, 2026-10-02T18:47:55Z). Organic lane only (exploration = 0 trades). dt-sql.
set statement_timeout = '240s';
with t as (
  select id, symbol, closed_at, opened_at, metadata->'ladderShadow' ls
  from closed_trades
  where asset_class = 'crypto_spot' and closed_at is not null
    and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
    and coalesce(metadata->>'admissionBasis','<none>') = 'organic'
), s as (
  select t.id, t.symbol, t.closed_at, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource', '{}'::jsonb)) kv
), per as (
  select id, symbol, closed_at,
         coalesce(sum(n),0) acc,
         coalesce(sum(n) filter (where src like 'ticker!_bbo:%' escape '!'),0) tick,
         coalesce(sum(n) filter (where src like 'ticker!_bbo:rest!_%' escape '!'),0) rest,
         coalesce(sum(n) filter (where src in ('ticker_bbo:kraken_rest','ticker_bbo:kraken_ws')),0) legacy
  from s group by 1,2,3
), cuts as (
  select 'as_frozen' cut, * from per
  union all select 'clean_regime', * from per where closed_at > '2026-10-02T18:47:56Z'
)
select cut, count(*) trades, count(distinct symbol) symbols, sum(tick) ticker_walks, sum(rest) rest_walks,
       sum(tick) - sum(rest) - sum(legacy) pushed_ticker_walks, sum(legacy) legacy_walks,
       round(100.0*sum(rest)/nullif(sum(tick),0),3) m1_v2_pooled_pct,
       round((100.0*percentile_cont(0.5) within group (order by rest/nullif(tick,0)))::numeric,3) m1_v2_trade_median_pct,
       count(*) filter (where tick = 0) trades_no_ticker_walk,
       round(100.0*sum(rest)/nullif(sum(acc),0),3) m1_v1_context_pct
from cuts group by 1 order by 1;
-- legacy-label bound: last open and last close carrying a legacy key, and walks closing after it
with t as (
  select id, opened_at, closed_at, metadata->'ladderShadow' ls from closed_trades
  where asset_class='crypto_spot' and closed_at is not null and closed_at > '2026-09-26T22:34:42Z' and metadata ? 'ladderShadow'
), s as (select t.id, t.opened_at, t.closed_at, kv.key src, (kv.value)::numeric n
  from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource','{}'::jsonb)) kv)
select count(distinct id) filter (where src='ticker_bbo:kraken_rest') kr_trades,
       count(distinct id) filter (where src='ticker_bbo:kraken_rest' and opened_at > '2026-09-26T22:34:42Z') kr_trades_opened_after,
       max(opened_at) filter (where src like 'ticker!_bbo:kraken!_%' escape '!') last_legacy_open,
       max(closed_at) filter (where src like 'ticker!_bbo:kraken!_%' escape '!') last_legacy_close,
       sum(n) filter (where closed_at > '2026-10-02T18:47:56Z') walks_after_bound,
       coalesce(sum(n) filter (where closed_at > '2026-10-02T18:47:56Z' and src like 'ticker!_bbo:kraken!_%' escape '!'),0) legacy_walks_after_bound, -- coalesce: Langston 1586719406451597384 note 1
       coalesce(sum(n) filter (where src = 'ticker_bbo:unknown'),0) unknown_walks
from s;
-- the closes without a record: partition by close reason and hold time
select metadata ? 'ladderShadow' has_record, close_reason, count(*) n,
       round(min(extract(epoch from closed_at-opened_at))::numeric,2) min_hold_s, round(max(extract(epoch from closed_at-opened_at))::numeric,2) max_hold_s
from closed_trades where asset_class='crypto_spot' and closed_at is not null and closed_at > '2026-09-26T22:34:42Z'
  and coalesce(metadata->>'admissionBasis','<none>')='organic' group by 1,2 order by 1,2;
-- symbol concentration of REST walks (clean-regime cut)
with t as (select id, symbol, metadata->'ladderShadow' ls from closed_trades
  where asset_class='crypto_spot' and closed_at is not null and closed_at > '2026-10-02T18:47:56Z' and metadata ? 'ladderShadow'
    and coalesce(metadata->>'admissionBasis','<none>')='organic'),
r as (select t.symbol, sum((kv.value)::numeric) n from t cross join lateral jsonb_each_text(coalesce(t.ls->'byAcceptedSource','{}'::jsonb)) kv
  where kv.key like 'ticker!_bbo:rest!_%' escape '!' group by 1),
k as (select symbol, n, row_number() over (order by n desc) rk, sum(n) over () tot from r)
select count(*) symbols_with_rest, round(100.0*sum(n) filter (where rk<=3)/max(tot),2) top3_pct, round(100.0*sum(n) filter (where rk<=10)/max(tot),2) top10_pct from k;
-- options-paper cost read: refusal share now vs if REST-carried walks were refused (clean-regime cut)
with t as (select id, symbol, close_reason, metadata->'ladderShadow' ls from closed_trades
  where asset_class='crypto_spot' and closed_at is not null and closed_at > '2026-10-02T18:47:56Z' and metadata ? 'ladderShadow'
    and coalesce(metadata->>'admissionBasis','<none>')='organic'),
p as (select id, close_reason, (ls->>'walks')::numeric w, (ls->>'refused')::numeric r, (ls->>'accepted')::numeric a,
  (select coalesce(sum((kv.value)::numeric),0) from jsonb_each_text(coalesce(ls->'byAcceptedSource','{}'::jsonb)) kv where kv.key like 'ticker!_bbo:rest!_%' escape '!') rest
  from t)
select count(*) trades, sum(w) walks, sum(r) refused, sum(a) accepted, sum(rest) rest_carried,
  round(100.0*sum(r)/sum(w),3) refused_pct_now, round(100.0*(sum(r)+sum(rest))/sum(w),3) refused_pct_if_refused,
  count(*) filter (where rest>0) trades_with_rest, round((percentile_cont(0.5) within group (order by rest/nullif(w,0)))::numeric*100,3) median_rest_share_of_walks,
  count(*) filter (where rest/nullif(w,0) > 0.5) trades_rest_over_half
from p;
