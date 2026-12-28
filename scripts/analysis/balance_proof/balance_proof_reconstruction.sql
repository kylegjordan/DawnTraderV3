-- B-BALANCE-CORRECTNESS-PROOF (row 87a, #614) OBJ-1 — the balance-correctness proof, paper mode, read-only.
-- Grew from B-PAPER-STANDARD-REGISTRATION pre-audit C2 (c2_v6_reconstruction.sql, moved here by git mv in P1); statement 3
-- is that reconstruction. Scope OBJ-1, pre-audit A-1 and P2.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/balance_proof/balance_proof_reconstruction.sql
-- Companion: money_held_log_check.mjs turns the logged money-held lines and the re-anchor alerts into a second query
-- (I3 and the within-epoch half of I4). No backslash anywhere in this file (dt-sql refuses one, comments included).
--
-- Statements 1, 2 and 4b print one row per clause: invariant, clause, verdict, checked, failures, detail.
-- verdict: PASS | FAIL | PARTIAL (the clause cannot be decided on every row, the reason is in detail) | NO DATA (nothing
-- to check, never read as a pass).
--
-- THE THREE SPELLINGS ARE THE APP'S, NOT RE-SPELT (pre-audit A-1 [C1]); a unit fence ties each to its source:
--   exclusion   close_reason not in ('hard_reset', 'never_filled')  = NON_OUTCOME_CLOSE_REASONS (trade-close-reason.ts),
--               the list notNonOutcomeReason binds (storage.ts), NULL kept.
--   straddlers  opened_at < t and (closed_at is null or closed_at > t)  = getStraddleEntryCostAt (storage.ts).
--   realized    sum(coalesce(reconstructed_net_pnl, pnl)), closed_at >= t  = HONEST_PNL in getRealizedPnlSince (storage.ts).
--
-- POPULATIONS, REPORTED SEPARATELY AND NEVER FOLDED: I2 reads every closed paper row the table still holds (hot retention;
-- the B75 sweep deletes older ones). Money held reads only closes since its anchor. Different denominators.
--
-- WHAT EACH INVARIANT CAN AND CANNOT DETECT (scope OBJ-1):
--   I1 executeReanchor reads, writes and bumps the version in one transaction, so on real data I1 fails only on an
--      out-of-band balance write or a deleted ledger row. Clause d re-checks the live fence's own condition (newest ledger
--      row equals portfolio_state; guardrail-settings.ts computeMoneyHeld) so an out-of-band state write has a detector here.
--   I2 compares each close to the arithmetic of computeRealizedPnl (core/math/trade-pnl.ts): (exit - entry) x qty - (entry
--      fee + exit fee), on actual fills, within what column rounding allows. A row missing a fill column is counted, not
--      guessed. A row with reconstructed_net_pnl set is counted, not compared (its basis is a reconstructed exit).
--   I4 boundary: a measurement_override is attributed by its note (executeReanchor refuses one under 20 characters); a mirror
--      re-anchor by its stored mirror_snapshot (P3; NULL before 2026-12-27, read through to_jsonb so this file runs on a
--      database without the column). Without a snapshot it is PARTIAL here; the alert copy check is in the companion.
--      (ii) an auto_divergence row must breach one arm at the CURRENT thresholds: the row stores no asset class and the
--      thresholds may have changed since, so a pass is consistency, not proof. With the class unknown, each arm is read at
--      its LARGEST value across the per-class rows, so a pass means the row breaches under every candidate threshold; a
--      row that breaches only under a smaller class's value reads PARTIAL (thresholds differ by scope), never a pass; a
--      row that breaches no class's value (within the SMALLEST on both arms) still reads FAIL.

-- 1. I1 — single writer, no out-of-band write.
with e as (
  select anchor_version v, old_balance o, new_balance n, occurred_at t,
         lag(anchor_version) over (order by anchor_version) v_prev,
         lag(new_balance) over (order by anchor_version) n_prev
  from portfolio_anchor_events where mode = 'paper'
), s as (
  select balance, anchor_version from portfolio_state where mode = 'paper' and global_context_id = 'default'
), newest as (
  select v, n from e order by v desc limit 1
), c as (
  -- executeReanchor (portfolio-anchor-service.ts) writes old_balance = the existing portfolio_state balance whenever a state
  -- row exists, and version = (its anchor_version ?? 0) + 1. So a version-1 row carries a non-NULL old_balance whenever a
  -- state row stood at version 0 before the ledger began: the discriminator is that version-0 row, not the event's age.
  -- The ledger cannot see that row, so a non-NULL v1 old_balance is PARTIAL with its figure named, never PASS or FAIL.
  -- (B-BALANCE-CORRECTNESS-PROOF §D, Langston gate 1 ruling 1586706786205966448.)
  select 'a. the first version is 1; its old_balance is NULL, or a version-0 state balance the ledger cannot check' clause,
         count(*) checked,
         count(*) filter (where v <> 1) failures,
         string_agg(case when v <> 1 or o is not null then 'v' || v || ' old=' || coalesce(o::text, 'null') end, ' ') detail,
         count(*) filter (where v = 1 and o is not null) partials
  from e where v_prev is null
  union all
  select 'b. versions are contiguous', count(*), count(*) filter (where v <> v_prev + 1),
         string_agg(case when v <> v_prev + 1 then 'v' || v_prev || ' then v' || v end, ' '), 0
  from e where v_prev is not null
  union all
  select 'c. old_balance(v) = new_balance(v-1)', count(*), count(*) filter (where o is distinct from n_prev),
         string_agg(case when o is distinct from n_prev then 'v' || v || ' old=' || coalesce(o::text, 'null') || ' prior new=' || n_prev end, ' '), 0
  from e where v_prev is not null
  union all
  select 'd. portfolio_state equals the newest ledger row', (select count(*) from s),
         case when (select count(*) from s) <> 1 then 1
              when (select count(*) from newest) = 0 then 1
              when (select balance from s) is distinct from (select n from newest)
                or (select anchor_version from s) is distinct from (select v from newest) then 1
              else 0 end,
         'state ' || coalesce((select balance::text || ' at v' || anchor_version from s limit 1), 'none')
           || ', newest ledger ' || coalesce((select n::text || ' at v' || v from newest), 'none')
           || ', state rows ' || (select count(*) from s),
         0
)
select 'I1' invariant, clause,
       case when failures > 0 then 'FAIL' when checked = 0 then 'NO DATA' when partials > 0 then 'PARTIAL' else 'PASS' end verdict,
       checked, failures,
       coalesce(detail, '') || ' | population: ' || (select count(*) from e) || ' versions, '
         || coalesce((select min(t)::text || ' to ' || max(t)::text from e), 'none') detail
from c;

-- 2. I2 — each close's persisted P&L is the arithmetic of its own fills.
with t as (
  -- actual_entry_price here (computeRealizedPnl's own basis, trade-pnl.ts) and entry_price in statement 3 (the straddler
  -- cost's basis, storage.ts getStraddleEntryCostAt) are DIFFERENT ON PURPOSE: each matches its own source. Do not unify.
  select id, close_reason, closed_at, quantity q, actual_entry_price pe, actual_exit_price px, entry_fee fe, exit_fee fx,
         pnl, reconstructed_net_pnl rn, coalesce(reconstructed_net_pnl, pnl) honest
  from closed_trades
  where mode = 'paper' and closed_at is not null and (close_reason is null or close_reason not in ('hard_reset', 'never_filled'))
), k as (
  select t.*,
         (q is not null and pe is not null and px is not null and fe is not null and fx is not null and pnl is not null) has_fills,
         (px - pe) * q - (fe + fx) expected,
         -- tol is the numeric(20,8) rounding budget, derived, not a fudge: the exit-minus-entry difference carries up to
         -- 1e-8 of rounding through qty (abs(q) x 1e-8); qty's own half-unit rounding carries through the price difference
         -- (abs(px - pe) x 5e-9); the two fees and pnl itself round by up to 5e-9 each (1.5e-8, budgeted as 2e-8).
         abs(q) * 0.00000001 + abs(px - pe) * 0.000000005 + 0.00000002 tol
  from t
), c as (
  select 'a. pnl (as HONEST_PNL reads it) = (exit - entry) x qty - fees' clause,
         count(*) checked,
         count(*) filter (where abs(honest - expected) > tol) failures,
         string_agg(case when abs(honest - expected) > tol
           then id || ' ' || coalesce(close_reason, 'null') || ' pnl=' || honest || ' fills=' || round(expected, 8) end, ' ') detail
  from k where has_fills and rn is null
  union all
  select 'b. rows with reconstructed_net_pnl set (counted, not compared)', count(*), 0,
         string_agg(id, ' ')
  from k where rn is not null
  union all
  select 'c. rows missing a fill column (counted, not guessed)', count(*), 0,
         string_agg(id || ' ' || coalesce(close_reason, 'null'), ' ')
  from k where not has_fills and rn is null
)
select 'I2' invariant, clause,
       case when clause like 'a.%' then case when checked = 0 then 'NO DATA' when failures = 0 then 'PASS' else 'FAIL' end
            when checked = 0 then 'PASS' else 'PARTIAL' end verdict,
       checked, failures,
       coalesce(detail, '') || ' | population: ' || (select count(*) from t) || ' closed paper rows, '
         || coalesce((select min(closed_at)::text || ' to ' || max(closed_at)::text from t), 'none') detail
from c;

-- 3. The money-held before/after reconstruction at every paper anchor event (the C2 query; guardrail-settings.ts terms).
-- before = prior balance + entry cost of positions open across the prior anchor + realized P&L between the anchors;
-- after = new balance + entry cost of positions open across the new anchor. delta - rebase is what the boundary leaves
-- unexplained by the anchor itself; I4 attributes rebase to the anchor's source (statement 4).
with ev as (
  select anchor_version v, new_balance b, occurred_at t,
         lag(new_balance) over (order by anchor_version) b_prev,
         lag(occurred_at) over (order by anchor_version) t_prev
  from portfolio_anchor_events where mode='paper'
), x as (
  select ev.*,
   (select coalesce(sum(quantity*entry_price),0) from closed_trades c where c.mode='paper' and c.opened_at < ev.t_prev
      and (c.closed_at is null or c.closed_at > ev.t_prev) and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) s_prev,
   (select count(*) from closed_trades c where c.mode='paper' and c.opened_at < ev.t_prev
      and (c.closed_at is null or c.closed_at > ev.t_prev) and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) n_prev,
   (select coalesce(sum(coalesce(reconstructed_net_pnl,pnl)),0) from closed_trades c where c.mode='paper' and c.closed_at is not null
      and c.closed_at >= ev.t_prev and c.closed_at < ev.t and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) r_prev,
   (select count(*) from closed_trades c where c.mode='paper' and c.closed_at is not null
      and c.closed_at >= ev.t_prev and c.closed_at < ev.t and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) rn_prev,
   (select coalesce(sum(quantity*entry_price),0) from closed_trades c where c.mode='paper' and c.opened_at < ev.t
      and (c.closed_at is null or c.closed_at > ev.t) and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) s_new,
   (select count(*) from closed_trades c where c.mode='paper' and c.opened_at < ev.t
      and (c.closed_at is null or c.closed_at > ev.t) and (c.close_reason is null or c.close_reason not in ('hard_reset', 'never_filled'))) n_new
  from ev where t_prev is not null
)
select v, t, b_prev, round(s_prev::numeric,2) s_prev, n_prev, round(r_prev::numeric,2) r_prev, rn_prev,
  round((b_prev+s_prev+r_prev)::numeric,2) mh_before, b, round(s_new::numeric,2) s_new, n_new,
  round((b+s_new)::numeric,2) mh_after,
  round((b+s_new - (b_prev+s_prev+r_prev))::numeric,2) delta,
  round((b-b_prev)::numeric,2) rebase
from x order by v;

-- 4a. I4 — each anchor's source, per version (detail for 4b).
with e as (
  select anchor_version v, reason, old_balance o, new_balance n, note, divergence_bps d, min_notional_delta m, occurred_at t,
         to_jsonb(a) -> 'mirror_snapshot' ->> 'mirrorBalanceUsd' snap
  from portfolio_anchor_events a where mode = 'paper'
), th as (
  select max((value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') max_bps,
         max((value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') max_delta,
         min((value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') min_bps,
         min((value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') min_delta,
         count(distinct (value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') n_bps,
         count(distinct (value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') n_delta
  from module_constants where module_name = 'friction_divergence'
)
select v, t, reason, o old_balance, n new_balance, n - o rebase, snap mirror_snapshot_figure,
  case
    when reason = 'measurement_override' then
      case when length(trim(coalesce(note, ''))) >= 20 then 'ATTRIBUTED note' else 'FAIL note missing' end
    when snap is not null then
      case when round(snap::numeric, 2) = n then 'ATTRIBUTED snapshot' else 'FAIL snapshot is not new_balance' end
    else 'PARTIAL no snapshot'
  end source_check,
  case when reason <> 'auto_divergence' then 'n/a'
       when d is null and m is null then 'FAIL no trigger recorded'
       when (select max_bps from th) is null or (select max_delta from th) is null then 'PARTIAL thresholds unreadable'
       when abs(d) > (select max_bps from th) or m > (select max_delta from th) then 'consistent'
       when coalesce(abs(d) <= (select min_bps from th), true) and coalesce(m <= (select min_delta from th), true) then 'FAIL no arm breached at current thresholds'
       when (select n_bps from th) > 1 or (select n_delta from th) > 1 then 'PARTIAL thresholds differ by scope'
       else 'FAIL no arm breached at current thresholds'
  end trigger_check
from e order by v;

-- 4b. I4 — the boundary half, summarised. The within-epoch half and the alert copy check are in the companion query.
with e as (
  select anchor_version v, reason, new_balance n, note, divergence_bps d, min_notional_delta m,
         to_jsonb(a) -> 'mirror_snapshot' ->> 'mirrorBalanceUsd' snap
  from portfolio_anchor_events a where mode = 'paper'
), th as (
  select max((value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') max_bps,
         max((value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') max_delta,
         min((value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') min_bps,
         min((value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') min_delta,
         count(distinct (value #>> '{}')::numeric) filter (where constant_name = 'max_divergence_bps') n_bps,
         count(distinct (value #>> '{}')::numeric) filter (where constant_name = 'min_notional_delta_max') n_delta
  from module_constants where module_name = 'friction_divergence'
), r as (
  select v,
    case
      when reason = 'measurement_override' then case when length(trim(coalesce(note, ''))) >= 20 then 'PASS' else 'FAIL' end
      when snap is not null then case when round(snap::numeric, 2) = n then 'PASS' else 'FAIL' end
      else 'PARTIAL'
    end src,
    case when reason <> 'auto_divergence' then null
         when d is null and m is null then 'FAIL'
         when (select max_bps from th) is null or (select max_delta from th) is null then 'PARTIAL'
         when abs(d) > (select max_bps from th) or m > (select max_delta from th) then 'PASS'
         when coalesce(abs(d) <= (select min_bps from th), true) and coalesce(m <= (select min_delta from th), true) then 'FAIL'
         when (select n_bps from th) > 1 or (select n_delta from th) > 1 then 'PARTIAL'
         else 'FAIL'
    end trg
  from e
), c as (
  select 'b. each anchor is attributed to its own source (note or mirror snapshot)' clause, count(*) checked,
         count(*) filter (where src = 'FAIL') failures, count(*) filter (where src = 'PARTIAL') partials,
         string_agg(case when src <> 'PASS' then 'v' || v || ' ' || src end, ' ') detail
  from r
  union all
  select 'c. each auto_divergence row breaches one arm at current thresholds (ii)', count(trg),
         count(*) filter (where trg = 'FAIL'), count(*) filter (where trg = 'PARTIAL'),
         string_agg(case when trg <> 'PASS' then 'v' || v || ' ' || trg end, ' ')
  from r where trg is not null
)
select 'I4' invariant, clause,
       case when checked = 0 then 'NO DATA' when failures > 0 then 'FAIL' when partials > 0 then 'PARTIAL' else 'PASS' end verdict,
       checked, failures, coalesce(detail, '') detail
from c;
