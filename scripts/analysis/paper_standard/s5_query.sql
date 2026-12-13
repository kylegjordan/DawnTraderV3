-- B-PAPER-STANDARD-REGISTRATION (row 8) P10, r2 (Langston send-back 1579316955628970017, BLOCKER-1/BLOCKER-2) —
-- S5(a): booked slippage against the modelled 0.05 % a leg, per class x leg x ARM.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/paper_standard/s5_query.sql
-- Window: edit the w(s,e) literals in EVERY statement (dt-sql refuses any backslash, so no psql variables).
--   (r5, Langston nit 8) Statements 1, 2, 3, 5, 6 and 8 print window_start/window_end, so a partial edit shows in the output.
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
-- LIMITATION: leg-notional basis. xStock is spread-only; its depth half is unearned.
-- (b), (b2), (c) and the committed-opens denominator: statement 8 (B-OPEN-REFUSAL-DURABLE-ROW, #1083), from the durable
--   per-promotion row. It reads only windows that start at or after the #1083 deploy (statement 9); an earlier window is
--   NOT computed, never reported as zero.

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

-- 8. (B-OPEN-REFUSAL-DURABLE-ROW P9, #1083) THE S5 (b) / (b2) / (c) BUCKETS, from the one durable row per committed promotion
--    (execution_attempt_audit, written at the promotion choke point, active-execution-engine.ts recordPromotionAttemptRow).
--    Partition = PAPER_STANDARD_PROPOSAL.md S5 (r16); every outcome ruled in B_OPEN_REFUSAL_DURABLE_ROW_PRE_AUDIT.md §11.
--    ⛔ ROWS EXIST ONLY FROM THE #1083 DEPLOY: an earlier row has NULL promotion_verdict, rtb_row_id and open_fail_stage.
--      The window must START at or after statement 9's first_durable_row; a window that starts earlier undercounts every
--      bucket and its COVERAGE lines below are non-zero. Never read a pre-deploy window's zero as a measured zero.
--    ⛔ REACH: execution_attempt_audit keeps 45 days hot (module_constants 'execution_attempt_audit.hot_retention_days',
--      data_lifecycle; b75-retention-sweep.ts archives older rows). ⇒ during a window this query is RUN AT LEAST EVERY
--      14 DAYS and each output committed (proposal r15 §3 step 12); the window's S5(b)/(b2)/(c) cell is the UNION of those
--      captures, de-duplicated on rtb_row_id (#1074). A capture gap shows as a smaller denominator — so name the captures.
--    UNIT = the OPPORTUNITY, not the row: one promoted RTB row (rtb_row_id) can be retried and write several rows (the
--      RETRIED line). Every gated count is count(distinct rtb_row_id). A row with no rtb_row_id cannot be de-duplicated and
--      is counted on its own COVERAGE line, never folded into a bucket total.
--    DENOMINATOR = promoted opportunities that passed every guardrail and the EV gate = distinct rtb_row_id with at least one
--      row outside OUT. OUT is PRE-DENOMINATOR (the gate deciding, not a lost open): DRY_RUN, INVALID_TARGET, EV_REJECT,
--      GUARDRAIL_BLOCK (decision BLOCKED) and the four pre-attempt OTHER reasons (attempted = false; the three engine-wide
--      reasons of promotion-outcome-class.ts:90 and the AMR execution-entry block).
--    LOST = a (b)/(b2)/(c) opportunity whose rtb_row_id was never OPENED in the window (n_rtb_lost); a retried row that later
--      opened is still counted in n_rtb (the fault happened) and shown apart in n_rtb_lost.
--    BUCKETS (pre-audit §11). Matching is on the typed columns first (open_fail_stage, stage_kind); block_detail is read
--      only where one stage carries two rulings, and only against the producer's exact literal:
--      FILL_ECONOMICS  'entry_gate_settings_unresolved…' (aee:8082, promotion-outcome-class.ts:99) → (b); 'fill_economics' → (b2).
--      ENTRY_WINDOW    'entry_window' → (b2). The settings arm moved to FILL_ECONOMICS (Step-4 C-2); a settings_unresolved
--                      string here is still ruled (b) so a regression is caught, and any OTHER string is UNRULED.
--      LEVEL_REBASE_INVALID  the PLAN (row) reasons of promotion-outcome-class.ts:96 → (b); the two fill reasons → (b2).
--      VALIDATE_REJECTED  VPG below venue minimum (aee:8017) and venue validate (aee:8036) → (b2) (venue arm: C5 fail-to-(b2)).
--      OTHER with attempted true, or attempted NULL (promoted_signal_exception after processSignal was entered) → (b).
--      OPEN_THREW (the open threw with no outcome; attempted NULL) → (b), and its own COVERAGE line.
--      OPENED whose trade closed 'never_filled' (closed_trades, joined on trade_id) → (b2) maker deadline drop;
--        an open still resting at the read is OPENED, so re-run after the window's last maker deadline.
--      CONSUMPTION_FRESHNESS → (b), RE-RULED at Step 4 (pre-audit §18.5): it carries NO mode condition — the call
--        (aee assessConsumptionFreshness(_gate.snapshot, _gate.warmthMaxAgeMs)) and depth-source.ts assessConsumptionFreshness
--        take no mode, and the site has no mode branch — so it is not a paper-side execution model and is NOT (b2). Both its
--        kinds decide on OUR state: stale_at_consumption = our gate-time snapshot aged past the warmth limit across our own
--        elapsed time; consumption_clock_invalid = our clock/snapshot read invalid. Neither is the market, so not (c).
--        Same class as DEPTH_GATE stale_book, ruled (b) (fail-closed: zero or each root-caused).
--      (c) cites its line in pre-audit §9 and is mode-agnostic: flat_last; hollow_book:absent_bid / absent_ask; crypto
--        insufficient_depth and thin_book. xStock insufficient_depth / thin_book are NOT ruled (c): they read UNRULED.
--      stale_book and no_book stay (b) UNTIL #1085 (row 8b) settles which part is market and which is ours.
--      Published, not gated: DUP_POSITION, ENGINE_STOPPING. POST_OPEN_THROW is OPENED (decision OPENED, error_text set) and
--        gets its own diagnostic line.
--    ⛔ THE ELSE BELOW IS NOT A BUCKET. It names an unruled stage/kind on its own UNRULED:<stage>/<kind> line, outside every
--      gated count. Any UNRULED row BLOCKS the verdict until the value is ruled in pre-audit §11 and added here.
--    OUTPUT (long format, one statement so the bucket rule exists exactly once): row_kind GATE = the per-class lines, every
--      line present for both classes even at zero (a missing line is never a pass); row_kind DETAIL = every
--      (bucket, decision, stage, kind) observed.
with w as (select timestamptz '2026-09-14T21:46:59Z' s, timestamptz '2026-09-28T21:46:59Z' e),
 a as (select coalesce(x.asset_class,'(no class)') asset_class, x.decision, x.open_fail_stage, x.stage_kind, x.attempted,
     x.rtb_row_id, x.block_detail, x.error_text, x.promotion_verdict, (ct.close_reason = 'never_filled') never_filled
   from execution_attempt_audit x cross join w
   left join closed_trades ct on x.decision = 'OPENED' and ct.id = x.trade_id
   where x.mode = 'paper' and x.created_at >= w.s and x.created_at < w.e),
 k as (select a.*,
   case
     when decision = 'OPENED' and never_filled then 'b2'
     when decision = 'OPENED' then 'OPENED'
     when decision = 'BLOCKED' or open_fail_stage in ('GUARDRAIL_BLOCK','DRY_RUN','INVALID_TARGET','EV_REJECT') then 'OUT'
     when open_fail_stage = 'OTHER' and attempted is false
       and (block_detail in ('engine not running','no system context / user','kill switch tripped')
            or block_detail like 'AMR execution-entry gate block:%') then 'OUT'
     when open_fail_stage = 'OTHER' and attempted is distinct from false then 'b'
     when open_fail_stage in ('OPEN_THREW','SETTINGS_STALE','STAMP_MISSING','POLICY_SNAPSHOT_MISSING','FEE_UNPRICED',
       'SIZING_INVALID','TRADE_INSERT_ERROR','LEVEL_GEOMETRY_NOT_SIDED') then 'b'
     when open_fail_stage = 'FILL_ECONOMICS' and block_detail like 'entry_gate_settings_unresolved%' then 'b'
     when open_fail_stage = 'FILL_ECONOMICS' and block_detail = 'fill_economics' then 'b2'
     when open_fail_stage = 'ENTRY_WINDOW' and block_detail like '%settings_unresolved%' then 'b'
     when open_fail_stage = 'ENTRY_WINDOW' and block_detail = 'entry_window' then 'b2'
     when open_fail_stage = 'LEVEL_REBASE_INVALID'
       and block_detail in ('level_rebase_plan_not_long','level_rebase_invalid_inputs') then 'b'
     when open_fail_stage = 'LEVEL_REBASE_INVALID'
       and block_detail in ('level_rebase_non_finite_rebase','level_rebase_rebased_not_long') then 'b2'
     when open_fail_stage = 'VALIDATE_REJECTED'
       and (block_detail = 'VPG: rounded size below venue minimum' or block_detail like 'venue validate rejected:%') then 'b2'
     when open_fail_stage = 'CONSUMPTION_FRESHNESS' then 'b'
     when open_fail_stage in ('FILL_REJECTED','MAKER_MARKETABLE_DROPPED','ENTRY_GEOMETRY','STOP_DISTANCE_AT_FILL') then 'b2'
     when open_fail_stage in ('DUP_POSITION','ENGINE_STOPPING') then 'published'
     when open_fail_stage = 'DEPTH_GATE'
       and (stage_kind in ('depth_gate_config_missing','stale_book','no_book') or stage_kind like 'one_sided_book:%') then 'b'
     when open_fail_stage = 'DEPTH_GATE' and stage_kind in ('hollow_book:absent_bid','hollow_book:absent_ask') then 'c'
     when open_fail_stage = 'DEPTH_GATE' and asset_class = 'crypto_spot' and stage_kind in ('insufficient_depth','thin_book') then 'c'
     when open_fail_stage = 'LIVENESS_GATE' and stage_kind in ('no_data','sparse_snapshots','liveness_config_missing',
       'liveness_timeout','liveness_query_error','liveness_error') then 'b'
     when open_fail_stage = 'LIVENESS_GATE' and stage_kind = 'flat_last' then 'c'
     else 'UNRULED:' || coalesce(open_fail_stage,'?') || '/' || coalesce(stage_kind,'-')
   end bucket,
   case when rtb_row_id is null then null
        else bool_or(decision = 'OPENED' and not coalesce(never_filled,false)) over (partition by rtb_row_id) end ever_opened,
   case when rtb_row_id is null then null else count(*) over (partition by rtb_row_id) end rows_for_rtb
   from a),
 cls as (select v.asset_class from (values ('crypto_spot'),('xstock_spot')) v(asset_class)
   union select distinct asset_class from k),
 g as (select c.asset_class,
   count(distinct k.rtb_row_id) filter (where k.bucket <> 'OUT') denom,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'OPENED') opened_rtb,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'b') b_rtb,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'b' and not k.ever_opened) b_lost,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'b2') b2_rtb,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'b2' and not k.ever_opened) b2_lost,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'c') c_rtb,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'published') pub_rtb,
   count(k.*) filter (where k.bucket like 'UNRULED:%') unruled_rows,
   count(distinct k.rtb_row_id) filter (where k.bucket = 'OUT') out_rtb,
   count(k.*) filter (where k.open_fail_stage = 'OPEN_THREW') open_threw_rows,
   count(k.*) filter (where k.attempted is null and k.decision <> 'OPENED') attempted_null_rows,
   count(k.*) filter (where k.decision = 'OPENED' and k.error_text is not null) post_open_throw_rows,
   count(k.*) filter (where k.bucket = 'b2' and k.decision = 'OPENED') maker_deadline_drops,
   count(distinct k.rtb_row_id) filter (where k.rows_for_rtb > 1) retried_rtb,
   count(k.*) filter (where k.rtb_row_id is null) null_rtb_rows,
   count(k.*) filter (where k.promotion_verdict is null) pre_deploy_rows,
   count(k.*) total_rows
   from cls c left join k on k.asset_class = c.asset_class group by 1),
 lines as (
   select asset_class, 10 o, 'DENOMINATOR: promoted opportunities past every guardrail and the EV gate (distinct rtb_row_id not OUT)' line,
     denom n, null::bigint n_lost, null::numeric pct, null verdict from g
   union all select asset_class, 11, 'OPENED (incl. POST_OPEN_THROW)', opened_rtb, null, null, null from g
   union all select asset_class, 12, 'OUT, PRE-DENOMINATOR (guardrail / EV / dry-run / invalid target / pre-attempt OTHER)', out_rtb, null, null, null from g
   union all select asset_class, 20, '(b) INTERNAL FAULTS, gated at 0', b_rtb, b_lost, round(100.0 * b_rtb / nullif(denom,0), 3),
     case when unruled_rows > 0 then 'NO VERDICT: UNRULED ROWS' when denom = 0 then 'NO POPULATION'
          when b_rtb = 0 then 'PASS' else 'FAIL' end from g
   union all select asset_class, 21, '(b2) PAPER EXECUTION MODELS, gated at <= 5 %', b2_rtb, b2_lost, round(100.0 * b2_rtb / nullif(denom,0), 3),
     case when unruled_rows > 0 then 'NO VERDICT: UNRULED ROWS' when denom = 0 then 'NO POPULATION'
          when 100.0 * b2_rtb / denom <= 5 then 'PASS' else 'FAIL' end from g
   union all select asset_class, 22, '(c) SHARED, FAITHFUL TO LIVE: published, not gated', c_rtb, null, round(100.0 * c_rtb / nullif(denom,0), 3), null from g
   union all select asset_class, 23, 'PUBLISHED, NOT GATED (DUP_POSITION, ENGINE_STOPPING)', pub_rtb, null, round(100.0 * pub_rtb / nullif(denom,0), 3), null from g
   union all select asset_class, 24, 'UNRULED ROWS (must be 0 before any verdict)', unruled_rows, null, null,
     case when unruled_rows > 0 then 'BLOCKS VERDICT' else 'none' end from g
   union all select asset_class, 30, 'of (b2): maker deadline drops (OPENED, closed never_filled), rows', maker_deadline_drops, null, null, null from g
   union all select asset_class, 31, 'of (b): OPEN_THREW rows (open threw with no outcome)', open_threw_rows, null, null, null from g
   union all select asset_class, 32, 'attempted IS NULL rows (attempt unknowable: OPEN_THREW, promoted exception)', attempted_null_rows, null, null, null from g
   union all select asset_class, 33, 'POST_OPEN_THROW rows (OPENED, error_text set) - diagnostic only', post_open_throw_rows, null, null, null from g
   union all select asset_class, 34, 'RETRIED: rtb_row_id with more than one row', retried_rtb, null, null, null from g
   union all select asset_class, 40, 'COVERAGE: rows with no rtb_row_id (outside every bucket total)', null_rtb_rows, null, null,
     case when null_rtb_rows > 0 then 'CHECK' else 'ok' end from g
   union all select asset_class, 41, 'COVERAGE: pre-deploy rows (promotion_verdict NULL) - window starts too early', pre_deploy_rows, null, null,
     case when pre_deploy_rows > 0 then 'WINDOW BEFORE DEPLOY' else 'ok' end from g
   union all select asset_class, 42, 'all rows read', total_rows, null, null, null from g)
select 'GATE' row_kind, asset_class, (select s from w) window_start, (select e from w) window_end, o ord, line,
  null decision, null open_fail_stage, null stage_kind, n, n_lost, pct, verdict
from lines
union all
select 'DETAIL', asset_class, (select s from w), (select e from w), 100, bucket,
  decision, open_fail_stage, stage_kind, count(distinct rtb_row_id),
  case when bucket in ('b','b2','c') then count(distinct rtb_row_id) filter (where not ever_opened) end,
  null, count(*)::text || ' rows'
from k group by asset_class, bucket, decision, open_fail_stage, stage_kind
order by 2, 1 desc, 5, 6, 8, 9;

-- 9. (#1083) The durable-row boundary: the first row carrying the #1083 columns (promotion_verdict is written on every
--    durable row; a pre-deploy row has it NULL). Statement 8's window must start at or after first_durable_row.
select (select min(created_at) from execution_attempt_audit where promotion_verdict is not null) first_durable_row,
  (select max(created_at) from execution_attempt_audit where promotion_verdict is null) last_pre_deploy_row,
  (select value from module_constants where module_name = 'data_lifecycle'
     and constant_name = 'execution_attempt_audit.hot_retention_days') hot_retention_days,
  (select min(created_at) from execution_attempt_audit) oldest_row_held;
