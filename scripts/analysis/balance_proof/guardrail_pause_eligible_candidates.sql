-- B-BALANCE-CORRECTNESS-PROOF (row 87a) OBJ-7 / P9 — the pause query: prove a balance-guardrail pause from the
-- candidates ELIGIBLE TO REACH the guardrail, never from the whole interval in which nothing opened.
-- Run: ssh root@188.245.193.8 "dt-sql --csv" < scripts/analysis/balance_proof/guardrail_pause_eligible_candidates.sql
-- Window: edit the w(s,e) literals in EVERY statement (dt-sql refuses any backslash, including in a comment, so no psql
--   variables and no regex escapes here). Each statement prints window_start/window_end, so a partial edit shows.
--   The values below are the B-BALANCE-SESSION-PAIRING window, the control: restart of e0e68dfdb at 2026-11-07T13:20:49Z
--   to the database snapshot 2026-11-10T17:19:14.217935Z (Change Lists/B_BALANCE_SESSION_PAIRING_CHANGE_LIST.md:100,138).
--
-- THE METHOD (System Manual, Key Functions, "Proving a balance-guardrail pause"):
--   1. The ELIGIBLE population is the durable execution_attempt_audit rows of the mode in the window for candidates
--      that REACHED the pre-execution guardrails. A pause is the share of that population blocked by the guardrail under
--      test, with every other block reason listed beside it. What the table holds depends on the code that wrote it:
--      - ERA 1, before row 8a B-OPEN-REFUSAL-DURABLE-ROW deploys (the control window; the release cb572666b): only two
--        writers, the guardrail BLOCKED row and the OPENED row (logExecutionAttempt, active-execution-engine.ts:6052 and
--        :7349 at cb572666b). Every row is eligible. A candidate that passed the guardrail and then failed a later stage
--        wrote NOTHING, so OPENED undercounts the candidates that passed; a block count is unaffected.
--      - ERA 2, after row 8a deploys (writePromotionAttemptRow, one row per committed promotion): decision REFUSED is
--        added for every other open failure, with `attempted` = did checkGuardrailRisk count an attempt
--        (shared/schema.ts, column comment). Eligible = BLOCKED, OPENED, and REFUSED with attempted = true.
--        REFUSED with attempted = false never reached the guardrail: an UPSTREAM block, reported beside the full book.
--        attempted NULL is unknowable (the open threw): reported separately, counted neither way.
--      THIS FILE reads only columns both eras have (decision, block_reason, symbol, created_at), so it runs on either.
--      A REFUSED row (era 2 only) is labelled 'REFUSED - classify' and NOT counted eligible here; the era-2 columns
--      (attempted, open_fail_stage, asset_class) do not exist before row 8a's migration, so their split is the
--      companion file guardrail_pause_eligible_candidates_era2.sql, run only once that migration is on the database.
--   2. The full-book gate NEVER writes an audit row in either era, so it is NOT in that population and cannot be counted as
--      guardrail decisions. The one measured here is the full book: the promotion loop skips promotion while
--      open slots <= 0 and writes only a log line (active-execution-engine.ts, nextBookFullLog in
--      active-position-sizing.ts; console.log, so out.log, not error.log). Those intervals are read from the log
--      (input B below) and reported SEPARATELY as time with no eligible candidate, never as guardrail time.
--   3. A "sole reason" claim holds only if (a) every eligible row in the pause names the guardrail, AND (b) no part of
--      the claimed interval is an upstream-blocked stretch with zero eligible rows. B-BALANCE-SESSION-PAIRING's sole-reason
--      clause closed PARTIAL on (b) because the full book also blocked upstream (its completion report, section 4a row);
--      its first eligible block is 2026-11-07T16:08:53Z, 2 h 48 min after the restart. Input B shows how much of that
--      gap the full-book log covers; it is not assumed here.
--
-- INPUT B (log, not database) — the full-book intervals, read from out.log and its archives over the same window:
--   ssh root@188.245.193.8 "zgrep -hF '[698][paper] BOOK_' /var/log/dawntrader/out.log /var/log/dawntrader/out__*.log*"
--   Read the stream's reach first (ls the archives; an archive holds the day BEFORE its filename; .gz needs zgrep).
--   An interval runs from a "BOOK_FULL n/m open" line to the next "BOOK_SLOT_FREE" line; "still full" lines are
--   10-minute reminders inside it. Entry is sampled every 30 s, so a fill-and-free inside one tick never logs: the
--   intervals UNDERCOUNT full-book time; they never invent it. A missing BOOK_SLOT_FREE (restart inside the interval)
--   ends the interval at the restart, stated as such.
--
-- ⛔ REACH (measured at the code, 2026-12-27): execution_attempt_audit becomes subject to the B75 retention sweep
--   (45 hot days, archive lane) when row 8a B-OPEN-REFUSAL-DURABLE-ROW deploys (60a4db0d4; not in the first staging
--   release cb572666b). After that deploy, rows older than 45 days are in the archive, not the table: a window that old
--   must be read from the archive or this query returns a SMALLER population that looks like a smaller pause.
--   Statement 4 prints the table's oldest row so a truncated population is visible.
--
-- EXPECTED on the control window (the registered result, re-derived by Coltrane at 368b60401):
--   statement 1: paper BLOCKED MAX_TOTAL_EXPOSURE 2,413 + OPENED 17 = 2,430, no other group.
--   statement 2: first BLOCKED 2026-11-07T16:08:53.287076Z, last 2026-11-10T17:16:32.922449Z;
--                first OPENED 2026-11-09T15:06:16.597438Z.

-- 1. The eligible population: decision x block reason.
with w(s, e) as (values (timestamptz '2026-11-07 13:20:49+00', timestamptz '2026-11-10 17:19:14.217935+00'))
select w.s as window_start, w.e as window_end,
       case when a.decision in ('BLOCKED', 'OPENED') then 'eligible' else 'REFUSED - classify (era-2 file)' end as population,
       a.decision, coalesce(a.block_reason::text, '-') as block_reason, count(*) as n, count(distinct a.symbol) as symbols
from execution_attempt_audit a, w
where a.mode = 'paper' and a.created_at >= w.s and a.created_at < w.e
group by 1, 2, 3, 4, 5
order by n desc;

-- 2. Edges of each eligible group: where the pause starts and ends in ELIGIBLE decisions.
with w(s, e) as (values (timestamptz '2026-11-07 13:20:49+00', timestamptz '2026-11-10 17:19:14.217935+00'))
select w.s as window_start, w.e as window_end, a.decision, coalesce(a.block_reason::text, '-') as block_reason,
       min(a.created_at) as first_at, max(a.created_at) as last_at, count(*) as n
from execution_attempt_audit a, w
where a.mode = 'paper' and a.created_at >= w.s and a.created_at < w.e
group by w.s, w.e, a.decision, a.block_reason
order by first_at;

-- 3. Hour-by-hour: eligible rows per hour, and how many of them the guardrail under test blocked. An hour with no
--    eligible row is NOT a guardrail hour; set it against input B (full book) or another upstream block before naming it.
--    (Era 2: an hour whose only rows are REFUSED may still hold eligible candidates; the era-2 file splits them.)
with w(s, e) as (values (timestamptz '2026-11-07 13:20:49+00', timestamptz '2026-11-10 17:19:14.217935+00')),
hours as (select generate_series(date_trunc('hour', w.s), w.e, interval '1 hour') as h from w)
select w.s as window_start, w.e as window_end, hours.h as hour_utc,
       count(a.id) filter (where a.decision in ('BLOCKED', 'OPENED')) as eligible_blocked_or_opened,
       count(a.id) filter (where a.decision = 'BLOCKED' and a.block_reason = 'MAX_TOTAL_EXPOSURE') as blocked_by_guardrail,
       count(a.id) filter (where a.decision = 'BLOCKED' and a.block_reason is distinct from 'MAX_TOTAL_EXPOSURE') as blocked_other,
       count(a.id) filter (where a.decision = 'OPENED') as opened,
       -- decision::text, not the enum literal: REFUSED joins execution_decision only with row 8a's migration, and an
       -- enum literal the type does not hold is a parse error that kills this statement before era 2 exists.
       count(a.id) filter (where a.decision::text = 'REFUSED') as refused_classify_era2
from w cross join hours
left join execution_attempt_audit a
  on a.mode = 'paper' and a.created_at >= greatest(hours.h, w.s) and a.created_at < least(hours.h + interval '1 hour', w.e)
group by w.s, w.e, hours.h
order by hours.h;

-- 4. Reach: the table's oldest paper row. If it is later than window_start, the population is truncated (see REACH).
with w(s, e) as (values (timestamptz '2026-11-07 13:20:49+00', timestamptz '2026-11-10 17:19:14.217935+00'))
select w.s as window_start, w.e as window_end, min(a.created_at) as oldest_paper_row,
       (min(a.created_at) <= w.s) as window_fully_in_table
from execution_attempt_audit a, w
where a.mode = 'paper'
group by w.s, w.e;
