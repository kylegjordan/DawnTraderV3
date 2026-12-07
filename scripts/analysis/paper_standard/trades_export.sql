-- B-PAPER-STANDARD-REGISTRATION (row 8) P10 — per-trade export feeding bootstrap.py (S2, S3, S4) and period_scorecard.py.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/paper_standard/trades_export.sql > trades.csv
-- Window: edit the w(s,e) literals in each statement (dt-sql refuses any backslash, so no psql variables) (the values below are the r12 §2 void planning window, the positive control).
-- Population: same as control_population.sql — paper, closed, ORGANIC; never_filled rows ARE exported (S6 shows them
--   separately; the Python tools drop them from every gated statistic and count them beside it).
-- trade_size = quantity x entry_price (the FILL notional; the size the bars in proposal r12 §4.1 are stated against).
-- net_pct = 100 x net_pnl / trade_size — the per-trade statistic S2 bounds (null on a never_filled row).
-- regime: the decision-time regime as the row recorded it; absent ⇒ '<absent>', never guessed.
-- LIMITATION: realized only. Open inventory is NOT marked here; r4's session return needs marked equity, which no
--   store read by this export holds — period_scorecard.py states that limit on every row it prints.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e)
select id, asset_class, symbol, strategy_name,
  coalesce(metadata->>'regime', metadata->>'regimeAtEntry', '<absent>') regime,
  opened_at, closed_at, close_reason, chosen_entry_mode, exit_fee_mode,
  net_pnl, quantity, entry_price, (quantity*entry_price) trade_size,
  case when close_reason is distinct from 'never_filled' and quantity*entry_price > 0
       then 100.0*net_pnl/(quantity*entry_price) end net_pct
from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic'
order by closed_at, id;
