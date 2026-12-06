-- B-ACCUMULATION-GATE (row 125) P-2: the ACTIVE-lane by-id register, mirroring ADJUSTMENT_FRAMEWORK rule 8 (the VTS lane's register).
-- 19 ids. The predicate close_reason in ('manual_stop','reset') only NOMINATES; membership is this list, by id.
-- 17 nominated by active_reg17.sql (8 xStock manual_stop, 2 xStock + 7 crypto reset);
-- 2 named false stops, BATCH_CATALOG.md:1075 "FALSE STOPS — NAMED, NOT DELETED (#596)": MDB #1065, ANET #1066.
-- Prints each id with its row as it stands today, so a missing or re-classed id shows as a NULL row, not a silent drop.
set statement_timeout='120s';
with reg(id, mech, cite) as (values
 ('b58416d3-80b8-4a54-a142-a3755337792d','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('12ac70f2-c4e1-48a1-b4e1-0e2fe4413769','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('08ee5b8b-f0f8-40b6-9c90-c8c1f848cfc9','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('b88b6b96-10ce-4b04-a401-aef1321171ae','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('fab72c37-4d22-409d-8783-d2d469bc72b7','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('ecebb860-4567-4e5a-a02a-c1baee42be53','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('c10258a5-ec0a-49fe-a491-597453101e6b','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('b7b4fe04-85fa-4dd9-a31e-1896a05717a6','manual_stop','engine-stop flatten, operator not strategy: routes.ts:11335 -> active-portfolio-manager.ts:473 (default manual_stop)'),
 ('1a7648e6-a36e-4bc1-8574-91158e22a945','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('8c2f70e2-b6af-4fd6-ad02-cfb6e20509f6','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('30eb6c86-c4d1-4422-bc4b-c4e03ea2ab7b','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('17f51891-f3a3-4586-bc97-c0f3726da73e','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('7c0b9901-0f61-4d17-aa67-078f3156deb8','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('4a3b2b72-a59d-432d-88c7-7e78f2856d58','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('66bf664b-4c8c-4a02-980b-d2ce9f203d06','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('e55d9587-243c-4470-bc8d-d73ad587dcc4','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('12be1268-9e62-49ed-8205-c90c379b282a','reset','paper reset run 2026-10-06 15:45Z: paper-reset-3000.ts:228 stop {reason:reset} -> routes.ts:11335'),
 ('8ec14a38-47f9-4c39-a0e9-9f6e29ef2292','false_stop','MDB #1065, BATCH_CATALOG.md:1075'),
 ('b2a1dcd3-3696-4e66-9123-6ad3f2544166','false_stop','ANET #1066, BATCH_CATALOG.md:1075'))
select r.id, r.mech, r.cite, t.symbol, t.asset_class cls, t.mode, t.strategy_name strat, t.close_reason,
       t.opened_at, t.closed_at, t.net_pnl, case when t.net_pnl > 0 then 'win' when t.net_pnl < 0 then 'loss' when t.net_pnl = 0 then 'flat' end direction
  from reg r left join closed_trades t on t.id = r.id
 order by r.mech, t.asset_class, t.opened_at;
