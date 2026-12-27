-- B-BALANCE-CORRECTNESS-PROOF (row 87a) OBJ-7 / P9 — companion to guardrail_pause_eligible_candidates.sql, for ERA 2:
-- run ONLY once row 8a B-OPEN-REFUSAL-DURABLE-ROW's migration (2026-12-07-b-open-refusal-durable-row.sql) is on the
-- database. Before it, the columns read here (attempted, open_fail_stage, asset_class) do not exist and this file errors.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/balance_proof/guardrail_pause_eligible_candidates_era2.sql
-- Window: edit the w(s,e) literals in EVERY statement; use the same window as the main file. No backslashes anywhere.
--   The default window below is an EMPTY PLACEHOLDER (start = end, 1970): an unedited run returns NO ROWS, never a
--   complete-looking result for a window nobody chose. The hours run to just before w.e, so an empty window has none.
--
-- Classification (writePromotionAttemptRow / buildPromotionAttemptRow, active-execution-engine.ts, era-2 code):
--   eligible                                   BLOCKED or OPENED (BLOCKED = the GUARDRAIL_BLOCK stage)
--   eligible (passed guardrail, refused later) REFUSED with attempted = true
--   upstream (never reached guardrail)         REFUSED with attempted = false — reported beside the full book
--   unknowable (attempted null)                REFUSED with attempted NULL (the open threw) — counted neither way
-- attempted = "did checkGuardrailRisk count an attempt" (shared/schema.ts column comment). A pause's eligible
-- denominator is the first two lines; the guardrail's share is BLOCKED with the reason under test over that denominator.

-- 1. The population, classified, by decision x reason x stage x class.
with w(s, e) as (values (timestamptz '1970-01-01 00:00:00+00', timestamptz '1970-01-01 00:00:00+00'))
select w.s as window_start, w.e as window_end,
       case when a.decision in ('BLOCKED', 'OPENED') then 'eligible'
            when a.attempted is true then 'eligible (passed guardrail, refused later)'
            when a.attempted is false then 'upstream (never reached guardrail)'
            else 'unknowable (attempted null)' end as population,
       a.decision, coalesce(a.block_reason::text, '-') as block_reason, coalesce(a.open_fail_stage, '-') as open_fail_stage,
       coalesce(a.asset_class, 'unstamped') as asset_class, count(*) as n, count(distinct a.symbol) as symbols
from execution_attempt_audit a, w
where a.mode = 'paper' and a.created_at >= w.s and a.created_at < w.e
group by 1, 2, 3, 4, 5, 6, 7
order by n desc;

-- 2. Hour-by-hour with the era-2 split. upstream_refused hours are not guardrail hours.
with w(s, e) as (values (timestamptz '1970-01-01 00:00:00+00', timestamptz '1970-01-01 00:00:00+00')),
hours as (select generate_series(date_trunc('hour', w.s), w.e - interval '1 microsecond', interval '1 hour') as h from w)
select w.s as window_start, w.e as window_end, hours.h as hour_utc,
       count(a.id) filter (where a.decision in ('BLOCKED', 'OPENED') or (a.decision = 'REFUSED' and a.attempted is true)) as eligible,
       count(a.id) filter (where a.decision = 'BLOCKED' and a.block_reason = 'MAX_TOTAL_EXPOSURE') as blocked_by_guardrail,
       count(a.id) filter (where a.decision = 'BLOCKED' and a.block_reason is distinct from 'MAX_TOTAL_EXPOSURE') as blocked_other,
       count(a.id) filter (where a.decision = 'OPENED') as opened,
       count(a.id) filter (where a.decision = 'REFUSED' and a.attempted is true) as passed_then_refused,
       count(a.id) filter (where a.decision = 'REFUSED' and a.attempted is false) as upstream_refused,
       count(a.id) filter (where a.decision = 'REFUSED' and a.attempted is null) as unknowable
from w cross join hours
left join execution_attempt_audit a
  on a.mode = 'paper' and a.created_at >= greatest(hours.h, w.s) and a.created_at < least(hours.h + interval '1 hour', w.e)
group by w.s, w.e, hours.h
order by hours.h;
