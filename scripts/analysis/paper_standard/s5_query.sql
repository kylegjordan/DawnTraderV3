-- B-PAPER-STANDARD-REGISTRATION (row 8) P10, r2 (Langston send-back 1579316955628970017, BLOCKER-1/BLOCKER-2) —
-- S5(a): booked slippage against the modelled 0.05 % a leg, per class x leg x ARM.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/paper_standard/s5_query.sql
-- Window: edit the w(s,e) literals in EVERY statement (dt-sql refuses any backslash, so no psql variables).
--   (r5, Langston nit 8) Statements 1, 2, 3, 5 and 6 print window_start/window_end, so a partial edit shows in the output.
--   Values = r12 §2 void window, the control.
-- Population: as control_population.sql (paper, closed, ORGANIC), TAKER legs only — a maker leg books 0 by construction.
-- Booked slippage, adverse positive, in dollars: entry_slippage = (fill - intended) x qty
--   (server/services/execution/order-placer.ts:79, intendedPrice = signal.entryPrice at active-execution-engine.ts:7964);
--   exit_slippage = (requested - fill) x qty (trade-pnl.ts:176), requested = target_exit_price.
-- booked_pct = 100 x slippage / (qty x leg reference): entry ref intended_entry_price, exit ref target_exit_price.
-- Modelled: 0.0005 a leg = 0.05 % (cost-model.ts:128-139; crypto exchange-defaults.ts:21 via friction.ts:29;
--   xStock friction.ts:40; perPairOverrides {} in both). delta_pct = booked_pct - 0.05.
-- GATE (r15 S5(a)): median delta_pct <= +0.02 in every GRADED cell with n >= 50; a graded cell with n < 50 reads INCONCLUSIVE.
--
-- ENTRY ARM (r2). A taker entry is one of two arms (active-execution-engine.ts:7942; SYSTEM_MANUAL.md:724):
--   direct_taker   — crossed the book on purpose. GRADED.
--   maker_to_taker — a maker already marketable at placement, opened as a taker; its fill starts AT OR BELOW intended,
--                    so its booked slippage is <= 0 BY CONSTRUCTION. PUBLISHED, NEVER GRADED, NEVER POOLED.
--   arm_unknown    — no admitted archive row matched (below), or the open predates the consumptionArm deploy
--                    (2026-10-17). PUBLISHED, NEVER GRADED, never read as direct_taker (SYSTEM_MANUAL.md:724).
--   arm_ambiguous  — more than one admitted row matched. PUBLISHED, NEVER GRADED.
-- The arm is NOT on closed_trades. It lives only in signal_eval_archive.gate_decision->>'consumptionArm' of the
--   admitted row (source 'active-execution-engine', reject_stage 'admitted'), which carries no trade id. Join key:
--   symbol + strategy = strategy_name::text + captured_at within +-30 s of opened_at. Measured 2026-12-07 on xStock
--   taker opens since the archive horizon: 157 of 157 matched exactly one row, max |dt| 0.43 s.
-- ⛔ REACH: signal_eval_archive keeps 15 days hot (module_constants 'signal_eval_archive.hot_retention_days').
--   An open older than that reads arm_unknown however it was made. ⇒ during a window this query is RUN AT LEAST
--   EVERY 14 DAYS and each output committed (proposal r15 §3 step 12); the window's S5(a) entry cell is the union of
--   those captures, de-duplicated on trade id. A capture gap shows as arm_unknown rows, never as a smaller n.
--
-- CRYPTO ENTRY (r2): crypto_spot entry_fill_policy has been 'maker_only' since 2026-10-15 (module_constants
--   maker_taker, statement 3 reads it live) ⇒ ZERO crypto taker entries are possible. That cell reads
--   UNEXERCISABLE, not PASS and not INCONCLUSIVE; the r14 dry-run PASS (n 69, Sep window) is uninformative for today.
-- J-1 (r3, Langston Step-4 r2 PROCEED 1579331426438873121): the verdict keys on (asset_class, leg). xStock
--   entry:direct_taker is UNGRADED on construction: the xStock book is ONE level a side (depth-source.ts:155,:181,:189)
--   and openFill returns the VWAP over filled levels, a shortfall becoming 'partial', never a worse price
--   (order-placer.ts:69-91) - so the paper entry fill IS the snapshot ask and the cell holds no crossing cost.
--   LIMITATION, verbatim: paper xStock entry pays no depth cost by construction; magnitude unmeasurable from paper rows.
--   (r4, nit 7) The CSV verdict cell carries ONLY the first clause; the full sentence is the line above and the proposal §3 S5.
--   xStock carries ONE graded S5(a) cell, exit (closeFill applies beyondDepthPenaltyBps). Crypto entry:direct_taker
--   stays gradeable (UNEXERCISABLE today under maker_only, statement 3). Statements 5-6 publish what replaces it.
-- NO PLAN-AGE LIMIT IS IN FORCE: plan-age-limit.ts:8 "SHIPPED WITH NO VALUE"; entry_gate.rtb_plan_max_age_ms is
--   unseeded and ready_to_buy_service.ts:1902 logs PLAN_AGE_LIMIT_OFF. Intended->fill elapsed is bounded by NO gate;
--   statement 5 publishes it. The worse-side cap is in R, not price %: adverseR = (fill - intended)/(intended - stop)
--   (entry-booking.ts:60), refused when adverseR > worseSideFrac (entry-window.ts:21-26).
-- LIMITATION: leg-notional basis. xStock is spread-only; its depth half is unearned. Committed-opens denominator and the
--   (b), (b2), (c) buckets DEPEND ON #1083 — not computed here, never reported as zero.

-- 1. Graded and published cells, with the sign split (adverse = booked > 0, favourable = booked < 0, zero = booked = 0).
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic'
  and close_reason is distinct from 'never_filled'),
 te as (select t.id, t.asset_class, t.entry_slippage, t.quantity, t.intended_entry_price,
   (select count(*) from signal_eval_archive a where a.source='active-execution-engine' and a.reject_stage='admitted'
     and a.symbol=t.symbol and a.strategy=t.strategy_name::text
     and a.captured_at between t.opened_at - interval '30 seconds' and t.opened_at + interval '30 seconds') nmatch,
   (select min(a.gate_decision->>'consumptionArm') from signal_eval_archive a where a.source='active-execution-engine' and a.reject_stage='admitted'
     and a.symbol=t.symbol and a.strategy=t.strategy_name::text
     and a.captured_at between t.opened_at - interval '30 seconds' and t.opened_at + interval '30 seconds') arm1
  from t where t.chosen_entry_mode='taker' and t.intended_entry_price > 0 and t.quantity > 0 and t.entry_slippage is not null),
 legs as (
  select asset_class,
    'entry:' || case when nmatch = 0 or arm1 is null then 'arm_unknown' when nmatch > 1 then 'arm_ambiguous' else arm1 end leg,
    100.0*entry_slippage/(quantity*intended_entry_price) booked_pct
    from te
  union all
  select asset_class, 'exit' leg, 100.0*exit_slippage/(quantity*target_exit_price) booked_pct
    from t where exit_fee_mode='taker' and target_exit_price > 0 and quantity > 0 and exit_slippage is not null),
 d as (select asset_class, leg, booked_pct, booked_pct - 0.05 delta_pct from legs)
select asset_class, leg, (select s from w) window_start, (select e from w) window_end, count(*) n,
  count(*) filter (where booked_pct > 0) adverse, count(*) filter (where booked_pct < 0) favourable,
  count(*) filter (where booked_pct = 0) zero,
  round(percentile_cont(0.5) within group (order by delta_pct)::numeric,6) median_delta_pct,
  round(avg(delta_pct)::numeric,6) mean_delta_pct,
  round(percentile_cont(0.9) within group (order by delta_pct)::numeric,6) p90_delta_pct,
  case when asset_class='xstock_spot' and leg='entry:direct_taker'
         then 'UNGRADED - paper xStock entry pays no depth cost by construction (J-1)'
       when leg not in ('exit','entry:direct_taker') then 'PUBLISHED, NOT GRADED'
       when count(*) < 50 then 'INCONCLUSIVE (n<50)'
       when percentile_cont(0.5) within group (order by delta_pct) <= 0.02 then 'PASS' else 'FAIL' end verdict
from d group by 1,2 order by 1,2;

-- 2. Coverage: taker legs that could NOT be graded (null slippage or null/zero reference), and maker legs that booked
--    a nonzero slippage, shown so a drop is never silent.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 t as (select * from closed_trades, w where mode='paper' and closed_at is not null
  and closed_at >= w.s and closed_at < w.e
  and metadata->>'admissionBasis'='organic'
  and close_reason is distinct from 'never_filled')
select asset_class, (select s from w) window_start, (select e from w) window_end,
  count(*) filter (where chosen_entry_mode='taker') taker_entries,
  count(*) filter (where chosen_entry_mode='taker' and (entry_slippage is null or coalesce(intended_entry_price,0) <= 0)) entry_ungraded,
  count(*) filter (where exit_fee_mode='taker') taker_exits,
  count(*) filter (where exit_fee_mode='taker' and (exit_slippage is null or coalesce(target_exit_price,0) <= 0)) exit_ungraded,
  count(*) filter (where chosen_entry_mode='maker' and coalesce(entry_slippage,0) <> 0) maker_entry_nonzero,
  count(*) filter (where exit_fee_mode='maker' and coalesce(exit_slippage,0) <> 0) maker_exit_nonzero
from t group by 1 order by 1;

-- 3. Entry policy in force AT THE READ, per class, beside the window's taker-entry count. A class whose policy is
--    'maker_only' with zero taker entries reads UNEXERCISABLE. The policy is read NOW, not at the window: a window
--    spanning a policy change is split at the change's DEPLOY (ADJUSTMENT_FRAMEWORK epoch rule 7), never pooled.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 p as (select asset_class, value #>> '{}' policy, updated_at from module_constants
   where module_name='maker_taker' and constant_name='entry_fill_policy'),
 n as (select asset_class, count(*) filter (where chosen_entry_mode='taker') taker_entries
   from closed_trades, w where mode='paper' and closed_at is not null and closed_at >= w.s and closed_at < w.e
   and metadata->>'admissionBasis'='organic' and close_reason is distinct from 'never_filled' group by 1)
select p.asset_class, p.policy, (select s from w) window_start, (select e from w) window_end, p.updated_at policy_updated_at, coalesce(n.taker_entries,0) window_taker_entries,
  case when p.policy='maker_only' then 'UNEXERCISABLE under the CURRENT policy (no taker entry possible)'
       else 'exercisable' end entry_cell
from p left join n using (asset_class) order by 1;

-- 4. Arm reach: the oldest and newest admitted archive row still held, so a reader can see which opens could be armed.
select min(captured_at) oldest_admitted_row, max(captured_at) newest_admitted_row, count(*) admitted_rows
from signal_eval_archive where source='active-execution-engine' and reject_stage='admitted'
  and captured_at >= now() - interval '40 days';

-- 5. (r3, J-1 replacement publication) Taker-entry drift IN R and intended->fill elapsed, per class x arm, from the
--    admitted archive row (source 'active-execution-engine', reject_stage 'admitted'). adverseR is the row's own
--    gate_decision->>'adverseR' (entry-booking.ts:60); elapsed = captured_at - gate_decision->>'planQueuedAt'
--    (signal.metadata.queuedAt, active-execution-engine.ts:8070-8084). Denominator: n admitted rows of the arm;
--    each figure states how many of them carried the field. Archive-bounded: 15 days hot (statement 4).
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 a as (select asset_class, gate_decision->>'consumptionArm' arm,
     (gate_decision->>'adverseR')::numeric adverse_r,
     extract(epoch from (captured_at - (gate_decision->>'planQueuedAt')::timestamptz))/3600.0 elapsed_h
   from signal_eval_archive, w where source='active-execution-engine' and reject_stage='admitted'
   and captured_at >= w.s and captured_at < w.e
   and gate_decision->>'consumptionArm' in ('direct_taker','maker_to_taker'))
select asset_class, arm, (select s from w) window_start, (select e from w) window_end, count(*) n,
  count(adverse_r) n_adverse_r,
  round(percentile_cont(0.1) within group (order by adverse_r)::numeric,4) adverse_r_p10,
  round(percentile_cont(0.5) within group (order by adverse_r)::numeric,4) adverse_r_p50,
  round(percentile_cont(0.9) within group (order by adverse_r)::numeric,4) adverse_r_p90,
  round(max(adverse_r),4) adverse_r_max,
  count(elapsed_h) n_elapsed,
  round(percentile_cont(0.5) within group (order by elapsed_h)::numeric,2) elapsed_h_p50,
  round(percentile_cont(0.9) within group (order by elapsed_h)::numeric,2) elapsed_h_p90,
  round(max(elapsed_h)::numeric,2) elapsed_h_max
from a group by 1,2 order by 1,2;

-- 6. (r3, r4) Window refusals beside the cap in force, per class, at the three archived sites:
--    open site  = source 'active-execution-engine', reject_stage 'entry_fill', reason 'entry_window';
--    SQE birth  = source 'signal-orchestrator', reject_stage 'sqe', reason text containing 'EntryWindow'
--                 (server/core/filters/signal_quality_evaluator.ts:371/:385 failure strings; signal-orchestrator.ts:1454 archives it);
--    SQE refresh = source 'rtb-refresh', reject_stage 'rtb_revalidate', same reason text (ready_to_buy_service.ts:1291 evaluates
--                 with no entryWindowShadow, so refresh is ENFORCED in both classes; :1323 archives it).
--    (r4, Langston confirm 1579339113084227786 item 1) SQE BIRTH IS ENFORCED ONLY WHERE entry_gate.entry_window_birth_live is
--      true for the class (resolveBirthEntryWindowMode, signal_quality_evaluator.ts:316-336; signal-orchestrator.ts:1385).
--      crypto_spot = false (set 2026-11-20T23:25:52Z by b-entry-gate-inc-c), so crypto birth is shadow_off: it logs
--      ENTRY_WINDOW_SHADOW and pushes NO failure string (:375-377). A crypto birth count of 0 is STRUCTURALLY UNEXERCISABLE,
--      never a measured zero. xstock_spot = true (live). Statement 7 reads the flag in the same capture.
--    (r4, item 2) the live arm pushes TWO different EntryWindow strings: the worse-side refusal (:385) and
--      'EntryWindow: settings_unresolved - refused, never assumed' (:371), an INTERNAL FAULT that belongs to S5(b), gated at
--      zero. They are counted apart: *_worse_side and *_settings_unresolved; never pooled.
--    The SQE sites' ENTRY_WINDOW_REFUSE console lines go to out.log only; the archive row is the durable count.
--    cap_values = distinct entryWindowFrac on the admitted rows of the window (the value the open site applied).
--      (r4, nit 5, as measured) A BLANK cap_values means NO ADMITTED ROW IN THE WINDOW CARRIES entryWindowFrac, never "no cap".
--      Only taker entries carry it (xStock [11-23,12-07): 259 admitted, 172 carry it = 75 direct_taker + 97 maker_to_taker);
--      crypto under maker_only had 66 admitted rows and 0 carrying it. admitted_rows / admitted_with_cap show which.
--    (r4, nit 6) statement 5's adverseR is RIGHT-CENSORED at the cap (a refused open never fills), so these refusal counts are
--      published beside the statement-5 quantiles in EVERY capture, never alone.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 r as (select asset_class, source, reject_stage, gate_decision->>'reason' reason, gate_decision->>'entryWindowFrac' ewf
   from signal_eval_archive, w where captured_at >= w.s and captured_at < w.e
   and asset_class in ('crypto_spot','xstock_spot')
   and ((source='active-execution-engine' and reject_stage in ('entry_fill','admitted'))
     or (source='signal-orchestrator' and reject_stage='sqe')
     or (source='rtb-refresh' and reject_stage='rtb_revalidate')))
select asset_class, (select s from w) window_start, (select e from w) window_end,
  count(*) filter (where source='active-execution-engine' and reject_stage='entry_fill' and reason='entry_window') open_site_refusals,
  count(*) filter (where source='signal-orchestrator' and reason like '%EntryWindow%' and reason not like '%settings_unresolved%') sqe_birth_worse_side,
  count(*) filter (where source='signal-orchestrator' and reason like '%EntryWindow: settings_unresolved%') sqe_birth_settings_unresolved,
  count(*) filter (where source='signal-orchestrator') sqe_birth_rows,
  count(*) filter (where source='rtb-refresh' and reason like '%EntryWindow%' and reason not like '%settings_unresolved%') sqe_refresh_worse_side,
  count(*) filter (where source='rtb-refresh' and reason like '%EntryWindow: settings_unresolved%') sqe_refresh_settings_unresolved,
  count(*) filter (where source='rtb-refresh') sqe_refresh_rows,
  count(*) filter (where reject_stage='admitted') admitted_rows,
  count(ewf) filter (where reject_stage='admitted') admitted_with_cap,
  string_agg(distinct ewf, ',') filter (where reject_stage='admitted') cap_values
from r group by 1 order by 1;

-- 7. (r4) The birth-enforcement flag per class, read in the same capture as statement 6 (item 1): a class whose value is not
--    true has an UNEXERCISABLE SQE-birth refusal site for statement 6, whatever its row count.
select asset_class, value entry_window_birth_live, updated_at, updated_by
from module_constants where module_name='entry_gate' and constant_name='entry_window_birth_live' order by 1;
