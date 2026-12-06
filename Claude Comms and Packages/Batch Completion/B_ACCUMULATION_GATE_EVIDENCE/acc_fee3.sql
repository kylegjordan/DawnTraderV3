-- units: entry_fee_rate distinct values per class x mode; fee-to-notional ratio for booked closes
select asset_class, chosen_entry_mode, entry_fee_rate::text, count(*) from closed_trades
where closed_at < '2026-12-06 11:00:00+00' group by 1,2,3 order by 1,2,4 desc;
select asset_class, chosen_entry_mode,
 round(avg(entry_fee/nullif(quantity*entry_price,0))::numeric,6) avg_entry_fee_over_notional, count(*)
from closed_trades where closed_at < '2026-12-06 11:00:00+00' and close_reason <> 'never_filled'
group by 1,2 order by 1,2;
