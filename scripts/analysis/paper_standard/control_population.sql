-- B-PAPER-STANDARD-REGISTRATION (row 8) P10 — the population every paper-standard read stands on, by asset class.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/paper_standard/control_population.sql
-- Window: edit the w(s,e) literals in each statement (dt-sql refuses any backslash, so no psql variables). The values below are the r12 §2 VOID PLANNING WINDOW, the dry-run positive control.
-- POSITIVE CONTROL (proposal r12 §2, re-derived 2026-12-07): crypto_spot n 103, filled 99, net -5.743308, never_filled 4;
--   xstock_spot n 41, filled 40, net -28.426460, never_filled 1. A read that does not reproduce these is reading another object.
-- Population: paper mode, closed (rows are written AT OPEN, so closed_at IS NOT NULL is required), ORGANIC admission only
--   (exploration is the governed learning lane and is never pooled with organic — S6). "filled" = every close except never_filled.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic')
select asset_class, count(*) n,
  count(*) filter (where close_reason is distinct from 'never_filled') filled,
  round(sum(net_pnl)::numeric,6) net,
  count(*) filter (where close_reason='never_filled') never_filled,
  count(*) filter (where chosen_entry_mode='taker') taker_entries,
  count(*) filter (where exit_fee_mode='taker') taker_exits,
  min(closed_at) first_close, max(closed_at) last_close
from t group by rollup(1) order by 1 nulls last;
-- S6: the exploration lane over the same window, shown SEPARATELY, never pooled.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and coalesce(metadata->>'admissionBasis','<absent>') <> 'organic')
select coalesce(metadata->>'admissionBasis','<absent>') admission_basis, asset_class, count(*) n,
  round(sum(net_pnl)::numeric,6) net
from t group by 1,2 order by 1,2;
