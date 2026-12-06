-- xStock rows booked at crypto fee rates: when do they end? (epoch boundary for the cost cell)
select asset_class, entry_fee_rate::text, min(opened_at) first_open, max(opened_at) last_open, count(*)
from closed_trades where closed_at < '2026-12-06 11:00:00+00' group by 1,2 order by 1,2;
