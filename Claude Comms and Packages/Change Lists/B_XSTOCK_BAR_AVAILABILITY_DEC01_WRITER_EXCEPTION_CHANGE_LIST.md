# B-XSTOCK-BAR-AVAILABILITY — Dec 1 writer exception closure review

This evidence-only package updates #705 in `RUNNING_ISSUES.md` and the R2prime section of the Bar Availability Progress Report. Coltrane's 02:51:44 UTC ruling assigned the exact critical alert to CC-C and kept it active pending resumed-writing evidence and a durable disposition of the orphan. OLD coordinates and owns the separate pool warning. [OLD's request and initial evidence](https://discord.com/channels/1517593423589282044/1517593423589282044/1577154682449567755)

## Independent reproduction

Run the bounded SQL through staging `dt-sql` on stdin. The two half-open UTC windows cover the incident and a later same-writer recovery sample. The exact flush is selected by its primary key even if a time bound is entered incorrectly. A same-ID completion that differs in writer, contract, counts, digest or link count is a mismatch. The query compares link cardinality. A certification or full-coverage claim would require its own read.

```sql
WITH admitted AS (
  SELECT 'incident' AS population, a.*
  FROM xstock_bar_projection_flush_admission a
  WHERE a.admitted_at >= '2026-12-01T01:34:30Z'
    AND a.admitted_at < '2026-12-01T01:35:15Z'
  UNION ALL
  SELECT 'resumed', a.*
  FROM xstock_bar_projection_flush_admission a
  WHERE a.admitted_at >= '2026-12-01T03:35:00Z'
    AND a.admitted_at < '2026-12-01T03:45:00Z'
  UNION ALL
  SELECT 'exact flush', a.*
  FROM xstock_bar_projection_flush_admission a
  WHERE a.flush_id = '53f7ad89-ef93-4b65-891f-955328811080'
), compared AS (
  SELECT a.*, c.completed_at, cardinality(c.revision_ids) AS revision_links,
    CASE
      WHEN c.flush_id IS NULL THEN 'missing'
      WHEN ROW(c.writer_boot_id, c.writer_build_sha, c.contract_version,
               c.accepted_input_frames, c.buffer_superseded, c.projection_attempts,
               c.population_hash, cardinality(c.revision_ids)) IS DISTINCT FROM
           ROW(a.writer_boot_id, a.writer_build_sha, a.contract_version,
               a.accepted_input_frames, a.buffer_superseded, a.expected_projection_attempts,
               a.population_hash, a.expected_projection_attempts) THEN 'mismatch'
      ELSE 'matched'
    END AS completion_state
  FROM admitted a
  LEFT JOIN xstock_bar_projection_flush_completion c USING (flush_id)
)
SELECT population, clock_timestamp() AS checked_at,
  count(*) AS admissions,
  count(*) FILTER (WHERE completion_state = 'matched') AS matched_completions,
  count(*) FILTER (WHERE completion_state = 'missing') AS missing_completions,
  count(*) FILTER (WHERE completion_state = 'mismatch') AS mismatched_completions,
  coalesce(sum(revision_links) FILTER (WHERE completion_state = 'matched'), 0) AS matched_links,
  array_agg(DISTINCT writer_boot_id) AS boots,
  array_agg(DISTINCT writer_build_sha) AS builds,
  min(admitted_at) AS first_admitted_at, max(completed_at) AS last_completed_at,
  jsonb_agg(jsonb_build_object('id', flush_id, 'frames', accepted_input_frames,
    'superseded', buffer_superseded, 'attempts', expected_projection_attempts,
    'hash', population_hash, 'state', completion_state))
    FILTER (WHERE population = 'exact flush') AS exact_admission
FROM compared
GROUP BY population
ORDER BY population;
```

| Dec 1 UTC population | Admissions | Matched | Missing | Mismatches | Matched revision links |
|---|---:|---:|---:|---:|---:|
| 01:34:30–01:35:15 | 7 | 6 | 1 | 0 | 10,527 |
| 03:35:00–03:45:00 | 118 | 118 | 0 | 0 | 1,744 |

The exact flush was admitted at 01:34:53.823742 UTC and had no completion at the 03:49:51.137384 UTC read. Its admission stores 26,810 input frames, 3 buffer supersessions and 26,807 projection attempts, with hash `1037bd94983cb72f439ba107bcc405c24b58d3ad67e30776961c389740a9292d`. The same boot `2867b6d8-80a4-42b4-93e8-ca0569c6b9fb` and build `8f97c294ed705fab920245762183632eec7bad71` wrote all 118 matched admissions in the recovery sample. The first sampled admission was at 03:35:04.411556 UTC and the last completion at 03:44:55.658267 UTC. The literal query above reproduced the counts and exact flush state at 03:53:36 UTC.

## Requested disposition

Confirm whether the exact critical alert can close with bounded writing recovery and the original orphan explicitly carried in both #707/R2prime and writer-handoff evidence. Preserve the active unacknowledged alert while review is pending. The zero-orphan requirement, R7b and registered Dec 10 grade still apply. The original ordered payload has yet to be verified against the admission hash. The failure count measures attempts and cannot establish how many distinct bars were affected. Q-D's failure and the pool warning have separate evidence and the common-cause claim remains unproven.

At R3, the permanent-error branch reopens intake and drops the pending in-memory snapshot (`ohlc-batch-writer.ts:831–857`). The admission stores the digest and matching apply checks it before atomically inserting completion (`2026-10-15-b-xstock-bar-availability-observation.sql:143–274`). A newer arrival can change the disposition of a late replay (`2026-10-14-b-xstock-bar-availability-capture.sql:326–363`). The official grade checks durable flush parity (`b-xstock-bar-availability-capacity-gate.ts:290–302,496–535`), and the original boot's handoff checks parity and certification (`xstock-bar-availability.ts:250–310`).
