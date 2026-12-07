-- B-PAPER-STANDARD-REGISTRATION r2 STEP4_R2 judgement call 1: xStock taker entries by arm, fill vs intended vs decision price.
-- Window [2026-11-23, 2026-12-07), inside the 15-day archive reach. Run: ssh root@188.245.193.8 "dt-sql --csv" < this file.
with t as (select * from closed_trades where mode='paper' and closed_at >= timestamptz '2026-11-23T00:00:00Z' and closed_at < timestamptz '2026-12-07T00:00:00Z'
  and metadata->>'admissionBasis'='organic' and close_reason is distinct from 'never_filled' and asset_class='xstock_spot' and chosen_entry_mode='taker'),
 a as (select t.*, (select min(x.gate_decision->>'consumptionArm') from signal_eval_archive x where x.source='active-execution-engine' and x.reject_stage='admitted'
   and x.symbol=t.symbol and x.strategy=t.strategy_name::text and x.captured_at between t.opened_at - interval '30 seconds' and t.opened_at + interval '30 seconds') arm from t)
select arm, entry_price_source, entry_price_producer, count(*) n,
  count(*) filter (where entry_price > intended_entry_price) fill_above_intended,
  count(*) filter (where entry_price < intended_entry_price) fill_below_intended,
  count(*) filter (where entry_decision_price > intended_entry_price) decision_above_intended,
  count(*) filter (where entry_decision_price < intended_entry_price) decision_below_intended,
  count(*) filter (where entry_price > entry_decision_price) fill_above_decision,
  count(*) filter (where entry_price < entry_decision_price) fill_below_decision,
  round(percentile_cont(0.5) within group (order by 100.0*(entry_price-intended_entry_price)/intended_entry_price)::numeric,4) med_fill_vs_intended_pct,
  round(percentile_cont(0.5) within group (order by 100.0*(entry_price-entry_decision_price)/nullif(entry_decision_price,0))::numeric,4) med_fill_vs_decision_pct
from a group by 1,2,3 order by 1,2,3;
