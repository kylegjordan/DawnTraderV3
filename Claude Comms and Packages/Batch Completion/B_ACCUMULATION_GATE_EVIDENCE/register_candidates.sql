-- B-ACCUMULATION-GATE (row 125) P-1: drift between the ACTIVE register (by id, active_register.sql) and the nominating predicate.
-- Reads ALL paper closed_trades with NO cut, so a manual/reset close booked after the dry-run cut shows here first.
-- side A: predicate-true, not in register -> a REGISTER CANDIDATE (decide: add by id, or record why not).
-- side B: in register, predicate-false     -> expected for the two named false stops (MDB #1065, ANET #1066, BATCH_CATALOG.md:1075); anything else is drift.
-- side C: in register, no paper row        -> the id no longer resolves (expected 0).
-- Predicate = the booked manual/reset labels plus hard_reset (the hard-reset close, closeOpenTradesForHardReset; 0 rows today, P-5 control).
set statement_timeout='120s';
with reg(id) as (values ('b58416d3-80b8-4a54-a142-a3755337792d'),('12ac70f2-c4e1-48a1-b4e1-0e2fe4413769'),('08ee5b8b-f0f8-40b6-9c90-c8c1f848cfc9'),
 ('b88b6b96-10ce-4b04-a401-aef1321171ae'),('fab72c37-4d22-409d-8783-d2d469bc72b7'),('ecebb860-4567-4e5a-a02a-c1baee42be53'),
 ('c10258a5-ec0a-49fe-a491-597453101e6b'),('b7b4fe04-85fa-4dd9-a31e-1896a05717a6'),('1a7648e6-a36e-4bc1-8574-91158e22a945'),
 ('8c2f70e2-b6af-4fd6-ad02-cfb6e20509f6'),('30eb6c86-c4d1-4422-bc4b-c4e03ea2ab7b'),('17f51891-f3a3-4586-bc97-c0f3726da73e'),
 ('7c0b9901-0f61-4d17-aa67-078f3156deb8'),('4a3b2b72-a59d-432d-88c7-7e78f2856d58'),('66bf664b-4c8c-4a02-980b-d2ce9f203d06'),
 ('e55d9587-243c-4470-bc8d-d73ad587dcc4'),('12be1268-9e62-49ed-8205-c90c379b282a'),
 ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292'),('b2a1dcd3-3696-4e66-9123-6ad3f2544166')),
p as (select t.id, t.symbol, t.asset_class::text cls, t.close_reason, t.opened_at, t.closed_at,
             t.close_reason in ('manual_stop','reset','hard_reset') pred
        from closed_trades t where t.mode='paper')
select 'A_candidate' side, p.id, p.symbol, p.cls, p.close_reason, p.opened_at, p.closed_at from p where p.pred and p.id not in (select id from reg)
union all
select 'B_reg_not_pred', p.id, p.symbol, p.cls, p.close_reason, p.opened_at, p.closed_at from p where not p.pred and p.id in (select id from reg)
union all
select 'C_reg_unresolved', r.id, null, null, null, null, null from reg r where r.id not in (select id from p)
union all
select 'summary', null, null, null,
       'pred_rows=' || (select count(*) from p where pred) || ' reg_ids=' || (select count(*) from reg)
       || ' reg_resolved=' || (select count(*) from p where id in (select id from reg)), null, null
order by 1, 6;
