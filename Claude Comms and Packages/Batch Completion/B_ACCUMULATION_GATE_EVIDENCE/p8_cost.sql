-- B-ACCUMULATION-GATE (row 125) Step 3 P-8: ACTIVE cost cells for rows 126/127/128 (CC-A). Dry run, NOT decision-grade.
-- POPULATION: the SAME base as cell_active.sql (CTEs c, e, reg, b copied verbatim): closed_trades, mode='paper', opened and
--   closed before the cut, BOOKED close_reason only (never_filled is not booked, so it is out by construction), register
--   excluded BY ID. This is the "mode = 'paper' and never-filled excluded" population P-8 owes (pre-audit §4.8 :566).
-- OBJECT: per class x chosen_entry_mode x entry_fee_rate (SIGN KEPT; an xStock maker fee is a rebate):
--   n_total (all epochs), n_in_epoch (opened_at >= the deploy boundary in CTE e), first/last opened_at in the cell,
--   avg(entry_fee / (quantity x entry_price)) over the cell, fee over notional, a fraction.
-- xSTOCK FEE EPOCH: row 107a (B-FEE-BASIS-STAMP, #1097) is QUEUED (SPRINT_TO_LIVE_PLAN.md:456) and stamps nothing yet, so
--   no fee-schedule epoch is read or inferred here. Each row is labelled by the rate it carries; the first/last opened
--   columns show where the rates sit in time. The 0.004/0.008 xStock rows are crypto-schedule rates.
set statement_timeout='120s';
with c as (select timestamptz '2026-12-06 11:00:00+00' cut),
e(cls, ep, stamp) as (values ('crypto_spot', timestamptz '2026-09-15 11:59:22+00', timestamptz '2026-09-15 11:59:22+00'),
                             ('xstock_spot', timestamptz '2026-11-07 19:06:27+00', timestamptz '2026-11-07 19:06:15.245+00')),
reg(id) as (values ('b58416d3-80b8-4a54-a142-a3755337792d'),('12ac70f2-c4e1-48a1-b4e1-0e2fe4413769'),('08ee5b8b-f0f8-40b6-9c90-c8c1f848cfc9'),
 ('b88b6b96-10ce-4b04-a401-aef1321171ae'),('fab72c37-4d22-409d-8783-d2d469bc72b7'),('ecebb860-4567-4e5a-a02a-c1baee42be53'),
 ('c10258a5-ec0a-49fe-a491-597453101e6b'),('b7b4fe04-85fa-4dd9-a31e-1896a05717a6'),('1a7648e6-a36e-4bc1-8574-91158e22a945'),
 ('8c2f70e2-b6af-4fd6-ad02-cfb6e20509f6'),('30eb6c86-c4d1-4422-bc4b-c4e03ea2ab7b'),('17f51891-f3a3-4586-bc97-c0f3726da73e'),
 ('7c0b9901-0f61-4d17-aa67-078f3156deb8'),('4a3b2b72-a59d-432d-88c7-7e78f2856d58'),('66bf664b-4c8c-4a02-980b-d2ce9f203d06'),
 ('e55d9587-243c-4470-bc8d-d73ad587dcc4'),('12be1268-9e62-49ed-8205-c90c379b282a'),
 ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292'),('b2a1dcd3-3696-4e66-9123-6ad3f2544166')),
b as (
 select t.*, case when t.strategy_name::text='range_trading' then 'range_trade' else t.strategy_name::text end strat,
        (t.id in (select id from reg)) in_reg, (t.opened_at >= e.ep) in_ep, (t.opened_at >= e.stamp and t.opened_at < e.ep) in_gap
   from closed_trades t join e on e.cls = t.asset_class::text, c
  where t.mode='paper' and t.opened_at < c.cut and t.closed_at < c.cut
    and t.close_reason in ('target_hit','stop_hit','trailing_stop_hit','max_holding_period','guardrail','engine_stop_cleanup','manual_stop','reset')
)
select b.asset_class::text cls, coalesce(b.chosen_entry_mode::text,'(null)') leg, b.entry_fee_rate::text rate,
       count(*) n_total, count(*) filter (where b.in_ep) n_in_epoch,
       min(b.opened_at)::text first_opened, max(b.opened_at)::text last_opened,
       round(avg(b.entry_fee/nullif(b.quantity*b.entry_price,0))::numeric,6) fee_over_notional,
       count(*) filter (where b.entry_fee is null or b.quantity*b.entry_price = 0) n_no_ratio
  from b where not b.in_reg
 group by 1,2,3 order by 1,2,3;
