-- B-RECORDER-BOOT-SET (row 118, #1072) P5 / OBJ-5: the crypto recorder's population at one instant.
--
-- RUN (replace the instant; any timestamptz literal):
--   sed 's/__T__/2026-12-24T01:00:00Z/' scripts/crypto-recorder-population.sql | ssh root@188.245.193.8 "dt-sql --csv"
-- One row out. Read-only: two small tables (a few rows a day each).
--
-- THE RULE (pre-audit P5, S6; Langston Step-2 PROCEED 1585109157839896607):
--   1. Take the latest boot record at or before t (crypto_recorder_boots). Its list is the population at that boot:
--      the coins for `started`, none for `empty` and `not_started` (the first refresh then starts the recorder).
--   2. Walk that boot's refresh runs (crypto_universe_refresh_runs) up to t, in start order:
--      population = (population - dropped) + added; then, once that run's finished_at + the 15 s subscribe reply window
--      has passed t-side, subtract the adds the NEXT run reports as rejected or unconfirmed (they were withdrawn inside
--      the window but are written one run late; pre-audit §3.6). A refused run has empty dropped/added, so it changes
--      nothing.
--   3. chain_ok per run: the run's own count_before equals the rebuilt count just before it. It is a COUNT check and
--      cannot see an add and a drop that cancel; the set checks are the Step-7 witnesses (W2/W3).
--
-- THE VERDICT (Langston Step-4 F1: it never says OK over a disagreement this query itself computed):
--   OK          the list is the population at t.
--   PROVISIONAL the list is the population at t EXCEPT that the last walked run's adds may still be withdrawn: its
--               reply window has passed and no later run has reported them yet. The list is shown; reason names the run.
--   UNKNOWN     no list is shown; reason says why (below, or the first run whose chain_ok is false).
-- Zero walked runs means there is no chain to check (chain_all_ok is NULL, never read as a pass): the boot list stands.
--
-- UNKNOWN, never a guess, when:
--   - there is no boot record at or before t (before this batch deployed);
--   - a LATER process started between that boot and t and left no boot record. Each refresh row carries
--     running_set_age_hours = (now - max(last clean run's finish, process start)), so started_at - that age is the
--     process start whenever it falls after the last clean run's finish (crypto-universe-refresh.ts, the
--     runningSetAgeHours line). A process start more than 120 s after the chosen boot's own process start, and at or
--     before t, is a process this boot does not describe;
--   - any walked run's chain_ok is false (or cannot be computed): the rebuilt count disagrees with the system's own.
-- Residuals (stated, not hidden):
--   - a boot whose record write FAILED: until that process's first refresh, this reads the PREVIOUS boot's list as OK.
--     The refresh cron runs once a day (03:00 UTC), so that window is up to ~24 hours, not a moment: the UTC day from
--     the deploy to the next 03:00. That boot raised a `crypto-recorder-boot-record-failed:<boot_id>` alert carrying
--     its own list (metadata.symbols) — check the alert queue for that day before trusting an OK across a deploy;
--   - the later-process check above is not guaranteed to fire even after that first refresh: a run's implied start
--     reads EARLY by the run's own fetch-and-read time (its age is stamped well after started_at), so a restart within
--     roughly 120 s plus that time of the previous boot's process start (a crash loop) escapes it and reads OK against
--     the previous boot's list; the chain check is then the only signal, which is why a broken chain reads UNKNOWN;
--   - the refresh applies its change to the recorder and THEN writes its run row, with no transaction spanning the two
--     (crypto-universe-refresh.ts, the apply and the insert): an apply whose row insert throws changes the population
--     with no record anywhere, permanently; the next run's chain_ok is its only tell (it reads UNKNOWN from there);
--   - a process that started and ended without running a refresh leaves no witness at all.

WITH RECURSIVE
params AS (
  SELECT '__T__'::timestamptz   AS t,
         interval '15 seconds'  AS reply,  -- recorder_subscribe_reply_timeout_ms (pre-audit §3.6)
         interval '120 seconds' AS tol     -- a run's implied process start trails the true one by its own read time
),
boot AS (
  SELECT b.*
    FROM crypto_recorder_boots b, params p
   WHERE b.booted_at <= p.t
   ORDER BY b.booted_at DESC
   LIMIT 1
),
runs AS (
  SELECT r.id, r.started_at, r.finished_at, r.count_before, r.added, r.dropped,
         r.started_at - make_interval(secs => r.running_set_age_hours * 3600) AS implied_start,
         (SELECT max(c.finished_at)
            FROM crypto_universe_refresh_runs c
           WHERE c.started_at < r.started_at
             AND c.outcome IN ('applied', 'applied_confirmed', 'noop')) AS prev_clean_finished
    FROM crypto_universe_refresh_runs r
),
later_process AS (
  SELECT min(ra.implied_start) AS at
    FROM runs ra, boot b, params p
   WHERE (ra.prev_clean_finished IS NULL OR ra.implied_start > ra.prev_clean_finished)
     AND ra.implied_start > b.process_started_at + p.tol
     AND ra.implied_start <= p.t
),
win AS (
  SELECT r.*, row_number() OVER (ORDER BY r.started_at) AS rn
    FROM runs r, boot b, params p
   WHERE r.started_at >= b.booted_at
     AND r.started_at <= p.t
),
nxt AS (
  SELECT w.rn, n.id AS next_id,
         ARRAY(SELECT jsonb_array_elements_text(n.rejected_adds)
               UNION
               SELECT jsonb_array_elements_text(n.unconfirmed_adds)) AS withdrawn
    FROM win w
    LEFT JOIN LATERAL (
      SELECT c.id, c.rejected_adds, c.unconfirmed_adds
        FROM crypto_universe_refresh_runs c
       WHERE c.started_at > w.started_at
       ORDER BY c.started_at
       LIMIT 1
    ) n ON true
),
walk (rn, pop, run_id, run_started_at, count_before, rebuilt_before, withdrawals_known) AS (
  SELECT 0::bigint,
         ARRAY(SELECT jsonb_array_elements_text(b.symbols)),
         NULL::uuid, NULL::timestamptz, NULL::integer, NULL::integer, true
    FROM boot b
  UNION ALL
  SELECT w.rn,
         ARRAY(
           (SELECT unnest(k.pop) EXCEPT SELECT jsonb_array_elements_text(w.dropped))
           UNION
           SELECT jsonb_array_elements_text(w.added)
           EXCEPT
           SELECT unnest(CASE WHEN w.finished_at + p.reply <= p.t THEN x.withdrawn ELSE '{}'::text[] END)
         ),
         w.id, w.started_at, w.count_before, cardinality(k.pop),
         -- withdrawals for this run's adds are known once the window has passed only if the next run has reported them;
         -- a run that added nothing has nothing to withdraw
         k.withdrawals_known AND (w.finished_at + p.reply > p.t OR x.next_id IS NOT NULL
                                  OR jsonb_array_length(w.added) = 0)
    FROM walk k
    JOIN win w ON w.rn = k.rn + 1
    JOIN nxt x ON x.rn = w.rn
    CROSS JOIN params p
),
last_step AS (
  SELECT * FROM walk ORDER BY rn DESC LIMIT 1
),
chain AS (
  SELECT count(*) AS runs_walked,
         bool_and(count_before = rebuilt_before) AS chain_all_ok,
         jsonb_agg(jsonb_build_object(
           'run_id', run_id, 'started_at', run_started_at, 'count_before', count_before,
           'rebuilt_before', rebuilt_before, 'chain_ok', count_before = rebuilt_before) ORDER BY rn) AS chain
    FROM walk
   WHERE rn > 0
),
first_break AS (
  SELECT run_id, run_started_at, count_before, rebuilt_before
    FROM walk
   WHERE rn > 0 AND (count_before = rebuilt_before) IS NOT TRUE
   ORDER BY rn
   LIMIT 1
),
verdict AS (
  SELECT CASE WHEN b.boot_id IS NULL THEN 'UNKNOWN'
              WHEN lp.at IS NOT NULL THEN 'UNKNOWN'
              WHEN fb.run_id IS NOT NULL THEN 'UNKNOWN'
              WHEN l.withdrawals_known IS NOT TRUE THEN 'PROVISIONAL'
              ELSE 'OK' END AS verdict,
         CASE WHEN b.boot_id IS NULL
                THEN 'no boot record at or before t (before this batch deployed, or a boot whose write failed)'
              WHEN lp.at IS NOT NULL
                THEN 'a process started at ' || to_char(lp.at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
                     || ' after this boot and left no boot record'
              WHEN fb.run_id IS NOT NULL
                THEN 'run ' || fb.run_id || ' (started '
                     || to_char(fb.run_started_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
                     || ') reported count_before ' || coalesce(fb.count_before::text, 'NULL')
                     || ' where the rebuild had ' || coalesce(fb.rebuilt_before::text, 'NULL')
                     || ': the rebuild disagrees with the system''s own count from that run on'
              WHEN l.withdrawals_known IS NOT TRUE
                THEN 'run ' || l.run_id || ' (started '
                     || to_char(l.run_started_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
                     || ') added coins whose withdrawals no later run has reported yet; they may still leave the list'
         END AS reason
    FROM params p
    LEFT JOIN boot b ON true
    CROSS JOIN later_process lp
    LEFT JOIN first_break fb ON true
    LEFT JOIN last_step l ON true
)
SELECT v.verdict,
       v.reason,
       p.t,
       b.boot_id,
       b.outcome            AS boot_outcome,
       b.not_started_reason AS boot_not_started_reason,
       b.booted_at,
       b.build_sha,
       c.runs_walked,
       CASE WHEN v.verdict <> 'UNKNOWN' THEN cardinality(l.pop) END AS symbol_count,
       CASE WHEN v.verdict <> 'UNKNOWN'
            THEN coalesce((SELECT jsonb_agg(s ORDER BY s) FROM unnest(l.pop) AS s), '[]'::jsonb) END AS symbols,
       CASE WHEN v.verdict <> 'UNKNOWN' THEN NOT l.withdrawals_known END AS withdrawals_pending,
       c.chain_all_ok,
       c.chain
  FROM params p
  CROSS JOIN verdict v
  LEFT JOIN boot b ON true
  LEFT JOIN last_step l ON true
  CROSS JOIN chain c;
