-- B-ACCUMULATION-GATE (row 125) objective 3 dry run, ACTIVE population, per (class x canonical strategy). NOT decision-grade.
-- P-1 / C-2 / C-6 / Langston fold (2). Long format: every count is printed beside the predicate that produced it.
-- POPULATION: closed_trades, mode='paper', opened and closed before the cut, close_reason in the BOOKED vocabulary
--   (trade-close-reason.ts:17; never_filled is not booked and is out by construction).
-- REGISTER: excluded BY ID (ADJUSTMENT_FRAMEWORK rule 8 pattern), the 19 ids of active_register.sql; the predicate
--   close_reason in ('manual_stop','reset') only nominates. register_candidates.sql reports any drift between the two.
-- EPOCH: dated by DEPLOY, not by the module_constants stamp (ADJUSTMENT_FRAMEWORK rule 7, SYSTEM_MANUAL 18.0.1).
--   crypto_spot/paper_sim = 3: 8a-P3 deploy 1 7e3d64c84, 2026-09-15 11:59:22Z (BATCH_CATALOG.md:1068); its UPDATE left
--     updated_at untouched (AF rule 7, :605), the INSERTed paper_sim row carries 11:59:22 (accum_epoch.csv).
--   xstock_spot/paper_sim = 8: #1250 deploy 1d4be9cf7, process up 2026-11-07 19:06:27Z (b1250_step7_five_session.sql:1);
--     migration stamp 19:06:15.245Z (accum_epoch.csv:8). The 12 s between them is printed as a control row.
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
select b.asset_class::text cls, b.strat, m.metric, m.predicate, count(*) filter (where m.hit) n,
       case when m.metric='first_in_epoch' then min(b.opened_at) filter (where m.hit)::text end first_opened
  from b cross join lateral (values
   ('n_booked_all',    'paper, opened+closed < cut, booked close_reason',                       true),
   ('n_register',      'id in register (19)',                                                    b.in_reg),
   ('n_total',         'not in register',                                                        not b.in_reg),
   ('n_total_in_epoch','not in register, opened_at >= deploy boundary',                          not b.in_reg and b.in_ep),
   ('w_entry_fee_rate','not in register, in epoch, entry_fee_rate is not null',                  not b.in_reg and b.in_ep and b.entry_fee_rate is not null),
   ('w_total_fee',     'not in register, in epoch, total_fee is not null',                       not b.in_reg and b.in_ep and b.total_fee is not null),
   ('w_exit_price',    'not in register, in epoch, exit_price is not null',                      not b.in_reg and b.in_ep and b.exit_price is not null),
   ('w_net_pnl',       'not in register, in epoch, net_pnl is not null',                         not b.in_reg and b.in_ep and b.net_pnl is not null),
   ('first_in_epoch',  'not in register, in epoch: min(opened_at)',                              not b.in_reg and b.in_ep),
   ('ctl_stamp_gap',   'opened between epoch stamp and deploy boundary (control, expect 0)',     b.in_gap)
  ) m(metric, predicate, hit)
 group by 1,2,3,4 order by 1,2,
  array_position(array['n_booked_all','n_register','n_total','n_total_in_epoch','w_entry_fee_rate','w_total_fee','w_exit_price','w_net_pnl','first_in_epoch','ctl_stamp_gap'], m.metric);
