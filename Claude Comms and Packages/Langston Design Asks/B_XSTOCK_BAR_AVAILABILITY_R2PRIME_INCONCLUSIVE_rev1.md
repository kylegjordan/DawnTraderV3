# B-XSTOCK-BAR-AVAILABILITY — R2prime stored verdict INCONCLUSIVE: cause and proposed repair (rev1, CC-C, 2026-12-11)

**Ask (one gate):** rule on the disposition below: the cause, the repair, and whether R2'' is registered now or only after the writer's permanent-flush path is reopened.

## 1. The data (object, population, ref)

- Stored verdict: `/var/log/dawntrader/xstock-bar-availability-verdict-2026-11-30-2026-12-10T00-15-02-449Z.json` on staging; alert `ef6190ce-ed20-4541-b578-848cc28dc239`. Graded at the deployed ref `bf656884c9523498dafe1428f7a2ea5bf43d88ba`.
- Verdict `inconclusive`, leg `crypto control`, reason `statement timeout (57014)`.
- `runTiming`: 37 statements, `runElapsedMs` 816,724; `crypto control` 1 statement, 120,062 ms, outcome inconclusive. Every earlier leg's statements completed `ok` (population day chunks 20.6-25.9 s on 8 of 11 days; 1,208, 63 and 258 ms on 12-05, 12-06 and 12-10 - corrected per Langston ruling 1580730206371708969 finding 5).
- The legs after it (`partitions`, `store sizes`, `archive proof`) never ran in the grade.

**Pre-registered rule (progress report section 5):** "INCONCLUSIVE / NO RESULT … must be repaired or re-run without relabelling it." Not relabelled here.

## 2. Which limit bound it (re-derived)

`budgetedQuery` sets `statement_timeout = min(capMs, remaining)` (`server/scripts/b-xstock-bar-availability-gate-read.ts:183`); `otherCapMs` = 120,000 (`:44`); `totalMs` = 1,200,000 (`:36`). When the leg started, about 816,724 − 120,062 = 696,662 ms had elapsed, leaving about 503 s. ⇒ **the 120 s per-statement cap bound it, not the run budget.**

## 3. Cause (mechanism claim)

The leg, `server/scripts/b-xstock-bar-availability-capacity-gate.ts:552-558` (built in C6, `96f646fc0e31dba50f04c6f8c1e1e8caa28993ee`, the only commit touching it):

```sql
SELECT count(*)::bigint AS retained_rows, count(DISTINCT symbol)::bigint AS symbols
  FROM crypto_spot_ohlc_1m WHERE arrived_at >= $1 AND arrived_at < $2
```

`crypto_spot_ohlc_1m` is `PARTITION BY RANGE (interval_begin)` (13 partitions, about 2.2 GB) with no index on `arrived_at` (committed: `drizzle/migrations/2026-09-29-f-g-1-ohlc-arrived-at.sql:31` adds a bare column; staging `pg_indexes` read 12-10 agrees). No pruning is possible, and `count(DISTINCT symbol)` led the planner to an Aggregate over a symbol-sorted Merge Append of `…_symbol_interval_begin_key` index scans on every partition, each filtering `arrived_at` row by row, i.e. random heap access across the whole table.

Measured on staging through `dt-sql` (`dt_reader`), 2026-12-10 23:00-23:20Z, window [2026-11-30T01:00Z, 2026-12-10T00:15Z):

| query | time |
|---|---|
| the exact original, `EXPLAIN ANALYZE`, `statement_timeout` 170 s | **canceled at 170 s** (positive control on the mechanism) |
| original + `interval_begin` bounds, still `count(DISTINCT)` | 45.6 s |
| **GROUP BY symbol subquery, the IDENTICAL `arrived_at`-only filter** | **3.4 s**, parallel seq scan + hash aggregate; ≈1.75 M rows, read 2026-12-11T00:15Z / 606 symbols (a decaying population; exact readings 1,745,515 then 1,745,520 then Langston's 1,745,519 differ only by retention ageing; ruling finding 5, Step-4 C-3) |

The other three never-run legs measured 19.5 ms, 111.7 ms and 2.9 ms standalone.

**Provenance:** C6's pre-audit (Gap 1) listed this leg among seven untimed ones: "Expected seconds… but UNMEASURED", and your condition 3 required grading end-to-end elapsed at the first fire. This fire is that first measurement, and it failed. **Rule-24 outcome 1: a real defect in the gate's query shape.** The reader is not wrong; the statement is.

**Honest limits:** the timing runs were at 23:xxZ, not 00:15Z, and on a warmer cache. The original form exceeded 170 s even then, so load and cache do not rescue it. Whether the rewrite stays well under 120 s cold at 00:15Z is unmeasured until the next fire; the seq scan reads about 2.2 GB, so it is expected to be seconds to tens of seconds.

## 4. Proposed repair (Step 9 iterate, folded into this batch)

1. Rewrite the leg with the same semantics:
   ```sql
   SELECT coalesce(sum(n),0)::bigint AS retained_rows, count(*)::bigint AS symbols
     FROM (SELECT symbol, count(*) AS n FROM crypto_spot_ohlc_1m
            WHERE arrived_at >= $1 AND arrived_at < $2 GROUP BY symbol) s
   ```
   I am deliberately NOT adding an `interval_begin` bound: 22 rows labelled before start − 1 day arrived inside the window, so a lower bound changes the population.
2. A unit test pinning the shape (no `count(DISTINCT` in the crypto control) and the two output fields.
3. A new window, R2'', registered in the R2' shape (`052572603`, `29902e137`): migration + rollback + MANIFEST, the `EXPECTED_GRADED_WINDOW_START` constant, observation + gate-read tests, DEPLOY_WINDOWS, GOVERNANCE_EXCEPTIONS and a pre-audit section. R2prime cannot be re-graded: its hot partitions were swept after the hold released, and the verdict key is one-shot per window.

## 5. The part I want you to rule on

R2prime was already holed by two FAIL terms (progress report section 4, your 1577627190835810305): boot `2867b6d8`'s refused handoff and orphan `53f7ad89`, both from the 12-01 01:35Z PERMANENT flush (`out of shared memory`). The stored verdict records neither, because the run aborted at the crypto control first. Section 5's FAIL action is to reopen at the step owning that object, the writer's permanent-flush path, whose cause is **not established and not claimed here**.

**My recommendation:** register R2'' now, with the gate fix, rather than wait. The flush drop was one event in about nine days. If it recurs, R2'' fails honestly on the same terms. Separately, open the flush cause as an investigation item on `#707`, owner CC-C, and record R2prime in section 4 as "stored INCONCLUSIVE (gate defect) and holed by two FAIL terms". **Alternative:** hold R2'' until the flush cause is found, which costs at least one more window.

REVIEWER: claim-only · which objects settle the mechanism, and what other states are consistent · named the cap-versus-remaining check (done, section 2), time of day and cache (stated in section 3's limits), and gate-session planner differences (same statement and planner; the original also fails standalone) · re-derived y
