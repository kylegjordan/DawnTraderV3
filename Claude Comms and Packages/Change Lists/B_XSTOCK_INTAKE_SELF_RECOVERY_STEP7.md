# B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183) — Step 7 first-pass verification, for Step 8

Owner: ANALYST Claude (CC-C) · change-class: non_architecture (scope header) · pre-audit: `Claude Comms and Packages/Scope Files/B_XSTOCK_INTAKE_SELF_RECOVERY_PRE_AUDIT.md`

## 0. Identity — what is serving
- Deployed sha `b80e5d7e79f2029fd065a41e98cea70ae30565ce` (route-(b) re-cut on serving `354129d17`; CI 47270428377 4/4; Langston Step-4 PROCEED; placed on the review branch by the `-s ours` ancestry merge `f1cfd4189`).
- `dt-deploy` record: deployed_at `2026-12-04T05:18:37Z`, restart count 725 (05:18:23Z), `dist/BUILD_SHA` equals the deployed sha, app process 3502202 online. Rollback = deploy `354129d17`.
- Re-derive: `ssh root@188.245.193.8 "cat /home/deploy/dawntrader-deploy.record; cat /home/deploy/dawntrader/dist/BUILD_SHA"`.
- Staging dist carries the new actor and all three tags (`dist/index.js` is the only bundle; each string found in 1 file): `cd /home/deploy/dawntrader && for t in xstock-intake-writer 'INTAKE-SELF-RECOVERY\]\[REFUSING' EPISODE-CLOSED INTAKE-TALLY; do echo "$t $(grep -l -e "$t" dist/*.js | wc -l)"; done`.

## 1. What can be proven on staging now, and what cannot
The batch changes what happens AFTER the xStock retry buffer fills (refuse → re-open on its own, no restart). Nothing filled it since boot, so the healthy path is what staging can show today. **The forced fail-stop proof (objectives 1–3 on staging) is the C-10 real-lock drill, after 2026-12-10T00:45Z, at the production 50,000 bound.** Objectives 1–6 as mechanisms are covered by the unit suite `b-xstock-intake-self-recovery.test.ts` in CI 47270428377.

## 2. Evidence (object · population · command)

### 2a. Intake is running (objective 5 shape, healthy path)
- error.log + out.log, population = lines since the boot anchor `^2026-12-04 05:18:[2-5]` (error.log line 197481 onward).
- equity-spot connected and subscribed 474 symbols at 05:18:37; out.log shows xstock_spot upsert lines continuing.

### 2b. No refusal, no fail-stop since boot (absence, with control)
- Object: `/var/log/dawntrader/error.log` from line 197481 (05:18:2x) to 05:29:17 (5,073 lines).
- `INTAKE-SELF-RECOVERY` = 0 lines · `FAIL-STOP` = 0 lines.
- Positive controls on the same object/window: `EQUITY_MARK` = 744 lines (stream live, warn/error lines are landing).
- Positive control for the matcher: the Dec 3 archive (`error__2026-12-04_00-01-06.log*`, content = Dec 3) holds 1 `FAIL-STOP` line at 21:14:47 — the instrument finds the line when it exists.
- Command: `L=/var/log/dawntrader/error.log; S=$(grep -n "^2026-12-04 05:18:[2-5]" $L | head -1 | cut -d: -f1); tail -n +$S $L | grep -c INTAKE-SELF-RECOVERY; tail -n +$S $L | grep -c FAIL-STOP; tail -n +$S $L | grep -c EQUITY_MARK`.
- Note: timestamps in these logs use a space (`2026-12-04 05:18:37 +00:00`), not `T`; an anchor with `T` matches nothing.

### 2c. Bars keep landing across the restart (objectives 3/5 healthy path) — CORRECTED after Langston's Step-8 pass (C-1, C-2, C-3)
- **The right object is `captured_at` (when our writer stored the row), not `interval_begin` (which minute of the market the bar describes).** Kraken delivers an xStock 1-minute bar at least ~15 min after its interval (minimum ~903 s, p50 958 s), so a restart at 05:18:23Z is invisible in interval minutes 04:55–05:29: those bars were all delivered and written AFTER the restart. Interval-minute counts therefore cannot show restart continuity. The original §2c/§2c-ii used them and said "no minute lost across the restart"; that conclusion is withdrawn as stated.
- **Object:** `xstock_spot_ohlc_1m`. **Population:** rows grouped by `captured_at` minute, 2026-12-04 05:00–05:49Z (read 05:50Z). Command: `ssh root@188.245.193.8 "dt-sql" < kd183_c1.sql` (SQL in §4).
- **Result:** every minute 05:00–05:17 holds 32–114 rows (05:17 = 44 rows / 42 symbols); **05:18 = 476 rows / 464 symbols** (the reconnect delivering the latest bar per subscribed symbol); then **every minute 05:19–05:49 holds 43–119 rows**, none empty. The writer kept storing bars minute by minute on both sides of the restart.
- The 05:18 burst is not double-writing: duplicate `(symbol, interval_begin)` keys stay 0 (§2d).
- **Withdrawn wording (C-2):** the interval-minute table does NOT show "every minute at or above the Dec 2/3 counts" — 04:57 (55 vs Dec 2 78), 05:04 (56 vs Dec 3 65) and 05:11 (48 vs Dec 3 53 / Dec 2 59) are below. **Withdrawn comparator (C-3):** the Dec 2 / Dec 3 / Dec 4 counts come from unequal symbol populations, so the prior-day columns are context only and carry no weight.

### 2c-scope. What Langston's Step-8 pass confirmed (2026-12-04, Discord 1578287012996456539)
- A **scoped healthy-path confirm** of objectives 4, 5 and the healthy-path leg of 3. It is **not** the Step-8 pass: objectives 1, 2 and the refusal leg of 3 are unexercised on staging until the C-10 drill (§5).

### 2d. Nothing double-written (objective 4)
- Object: `xstock_spot_ohlc_1m`, keys (symbol, interval_begin) with interval_begin ≥ 04:55Z Dec 4: duplicate keys = 0.
- Rows captured since the restart (captured_at ≥ 05:18:23Z): 1,092 at 05:28:54 → 2,103 at 05:41:19; null `winning_revision_id` = 0 both reads. Duplicate keys = 0 both reads.

### 2e. Alert state
- The previous fail-stop pages (`783de0b3`, `51e2f701`) are both resolved, so nothing blocks a fresh page on the `xstock-bar-availability-buffer-fail-stop` key.
- `ba8b42e2` (the capacity-verdict key) is active/unacked and is NOT touched by the episode settle path — by design (pre-audit §10).

### 2f. UI (§9.3)
- Claude-in-Chrome, `/analytics` → Drift Dashboard tab → "Passive Archive Capture" panel. Header: `PID started: 2026-12-04T05:18:27Z`.
- xStocks (spot) row: configured 474 · OHLC scanned since PID 4,891 (24h view) → 5,026 (Since-latest view, ~30 s later) · skipped since PID 0 · ticker scanned 48,433 → 49,661.
- Stored-in-window shows `COUNT UNKNOWN · timeout` on the 21.5 GB xStock spot store; the panel's own legend defines this as the stored-count query exceeding its 4-second limit, shown as unknown and never 0. The database read in §2c/§2d carries the stored count instead.

## 3. Objectives
| # | objective | status at Step 7 |
|---|---|---|
| 1 | self-reopen with no restart | unit-tested (CI); staging proof = C-10 drill after 12-10 00:45Z |
| 2 | self-escalation, alerted once, no loop | unit-tested; staging proof = C-10 drill |
| 3 | nothing lost | healthy path shown by `captured_at` (§2c) — Langston scoped confirm; refusal-path accounting = C-10 drill |
| 4 | nothing double-written | 0 duplicate keys since 04:55Z (§2d) — Langston scoped confirm |
| 5 | ticker lane stays live | ticker scanned rising, 0 skipped (§2f) — Langston scoped confirm |
| 6 | a real gap stays visible to the continuity check | unit-tested; no gap occurred to observe |
| 7 | SIM + System Manual state the recovery contract | Step 10 |

## 4. SQL used (§2c/§2d)
`kd183_c1.sql` (§2c, the load-bearing read):
```sql
select to_char(date_trunc('minute', captured_at),'HH24:MI') as cap_min,
       count(*) as rows, count(distinct symbol) as symbols
from xstock_spot_ohlc_1m
where captured_at >= timestamptz '2026-12-04 05:00Z' and captured_at < timestamptz '2026-12-04 05:50Z'
group by 1 order by 1;
```
`kd183_s7.sql` (the withdrawn interval-minute table, kept so the correction is checkable, plus §2d):
```sql
-- per-minute bars, deploy window today vs same UTC minutes on the two prior days
select to_char(m,'HH24:MI') as minute,
  count(*) filter (where interval_begin::date = date '2026-12-04') as dec04,
  count(*) filter (where interval_begin::date = date '2026-12-03') as dec03,
  count(*) filter (where interval_begin::date = date '2026-12-02') as dec02
from (select interval_begin, date_trunc('minute', interval_begin)::time as mt,
             ('2000-01-01'::date + date_trunc('minute', interval_begin)::time) as m
      from xstock_spot_ohlc_1m
      where interval_begin::date in (date '2026-12-02', date '2026-12-03', date '2026-12-04')
        and interval_begin::time >= time '04:55' and interval_begin::time < time '05:30') s
group by m order by m;
-- duplicates per (symbol, interval_begin) across the window today
select count(*) as dup_keys from (select symbol, interval_begin from xstock_spot_ohlc_1m
  where interval_begin >= timestamptz '2026-12-04 04:55Z' group by 1,2 having count(*)>1) d;
-- missing winning revision since boot
select count(*) filter (where winning_revision_id is null) as null_winner, count(*) as rows_since_boot,
  max(captured_at) as last_captured
from xstock_spot_ohlc_1m where captured_at >= timestamptz '2026-12-04 05:18:23Z';
```

## 5. C-10 drill — PRE-REGISTERED before it runs (Langston Step-8 ruling, 2026-12-04, Discord 1578287012996456539)
Written 2026-12-04, before any drill. **Do not edit §5.1–§5.3 after the drill starts**; a result is recorded in a new §6 against this text as written.

### 5.1 What runs, and what is still owed before it can run
- **When:** after 2026-12-10T00:45Z (C4/C-10), outside the 11-30 R2prime partition, during the US regular session so the buffer fills in minutes rather than hours. Fill-time basis: 50,000 frames at the measured off-hours floor 3.91 frames/s ≈ 3.6 h; at the derived in-session rate ≈425 frames/s ≈ 2 min (the in-session rate is RULED ON REPORTED FACT in the pre-audit, so the time-box below is set from the drill audit, not from it).
- **Cause induced (C-10):** a conflicting lock on the projection target held from a separate staging database session → the xStock projection hits its own statement timeout (`PROJECTION TIMEOUT`, retained under the same flush ID per R5d) → the buffer fills at the real arrival rate → genuine refusal at the production 50,000 bound → lock released → flush succeeds → intake re-opens with no restart.
- ⛔ **OWED BEFORE THE DRILL — a drill audit, to Langston as its own gate:** (a) the exact lock target and mode (candidate: a write-blocking lock on `xstock_spot_ohlc_1m`, which blocks the projection's writes but not readers); (b) which database role can take it — `dt-sql`'s `dt_reader` is read-only and, per PostgreSQL's lock privileges, cannot take a write-conflicting lock (NOT RE-READ — settle in the audit), so the drill needs a governed write-capable path that this batch does not yet have; (c) the hard time-box and the kill path (terminate the lock session); (d) blast radius on paper xStock decisions while bars stop landing for the drill's length.

### 5.2 Predictions — each one separates the new code from the old latch
The old code latched: once refusing, intake stayed shut until a process restart. Every PASS below is something the old code cannot produce.
| # | objective | PASS (all must hold) | FAIL |
|---|---|---|---|
| D1 | 1 self-reopen | ≥1 `[REFUSING]` line in `error.log` during the lock; after release an `[EPISODE-CLOSED]` line from the **same PID**, pm2 restart count unchanged from its pre-drill value; a row with `captured_at` after the release lands within 5 minutes of release | intake reopens only after a restart, or no `captured_at` row within 5 minutes of release |
| D2 | 2 alerted once | exactly ONE `xstock-bar-availability-buffer-fail-stop` row minted for the episode; it reaches `resolved` with `resolved_by_claimed` = `xstock-intake-writer` and `resolution_evidence` naming refused count, first and last `(symbol, interval_begin)`, start and end; no second row for the same episode | zero rows, two or more rows, or the row left unresolved after `[EPISODE-CLOSED]` |
| D3 | 3 nothing lost unaccounted | the refused count in `[EPISODE-CLOSED]` equals the count in `resolution_evidence`; at the next clean shutdown the `[INTAKE-TALLY]` line reads `reconciled` with `openEpisode:false` | any mismatch, a `MISMATCH` tally, or `openEpisode:true` |
| D4 | 4 nothing double-written | 0 duplicate `(symbol, interval_begin)` keys from 30 min before the lock to 30 min after release; 0 null `winning_revision_id` on rows captured in that span | any duplicate key or null winner |
| D5 | 6 gap stays visible | the refused interval is reported by the continuity check as stated in the P7 System Manual text (Step 10) | the refused interval reads as continuous |

### 5.3 When the drill is VOID (neither pass nor fail — re-run)
- The lock is released or killed before the first `[REFUSING]` line (the bound was never reached).
- Any restart or deploy between the lock and the D3 tally read other than the one clean shutdown that produces the tally (the counters are process-lifetime and are logged only at a clean shutdown, `ohlc-batch-writer.ts` handoff).
- The drill window overlaps the R2prime partition.

### 5.4 Drill audit — settles §5.1's owed items (a)–(d). Written 2026-12-04, BEFORE any drill; this is a pre-drill amendment, recorded as one
§5.1 is left as written. Where this section differs from §5.1(a)/(b), this section governs, because §5.1 marked both as owed to this audit.

**(a) Lock target — NOT a table lock; the projection's own per-bar advisory key.** `apply_xstock_bar_revision_events` takes, per bar, `pg_advisory_xact_lock(hashtextextended((item->>'symbol') || '|' || in_interval_begin::text, 0))` before it touches `xstock_spot_ohlc_1m` (`drizzle/migrations/2026-10-14-b-xstock-bar-availability-capture.sql:279`). That key is taken by the projection and nothing else (grep at the ref for `pg_advisory` — the other advisory locks use different keys). Holding it for one `(symbol, minute)` makes the projection wait at that bar, inside its `SET LOCAL statement_timeout` of 20 s (`xstock-bar-availability.ts:46`), so the flush fails with the statement timeout that R5d retains under the same flush ID. ★ **One stuck key stops the whole xStock intake, not one symbol:** a flush is one call and one transaction, and the writer runs one xStock flush at a time — a pending flush is re-sent with the same rows and flush ID while new arrivals queue behind it (`ohlc-batch-writer.ts:979-995`, the per-class in-flight guard `:886-896`). Readers are not blocked (no table lock is taken). The clock-guard singleton was rejected as a target: the read path locks it too (`observe_xstock_bar_read`).
**Keys held:** every `(S, M+k)` for S ∈ {`QQQ/USD`, `SPY/USD`, `AAPL/USD`} and k = 0..5, M = the current minute, computed in the drill session as `hashtextextended(S || '|' || (date_trunc('minute', now()) + k * interval '1 minute')::text, 0)` — the first flush carrying any of them blocks. Text-form match: the app sets no session timezone (`server/db.ts`), the `postgres` role carries only `search_path`, and the database default reads `UTC`; a stored key reads `2026-12-04 05:45:00+00` (probe 2026-12-04 ~06:01Z). A mismatch would show only as no waiter, which is VOID, not harm.

**(b) Role — `dt_reader` through `dt-sql`; no write-capable path is needed.** Measured 2026-12-04 ~06:01Z as `dt_reader`: `UPDATE` on `xstock_spot_ohlc_1m` = false (so the table-lock route of §5.1(a) is closed), `pg_advisory_lock(bigint)` EXECUTE = true, and `pg_try_advisory_xact_lock(...)` returned true inside its read-only transaction. **The lock is transaction-scoped (`pg_try_advisory_xact_lock` inside one `BEGIN … COMMIT`)**, so it ends at `COMMIT` or when the backend ends, whatever the pooling mode of the connection, and it cannot leak onto a reused connection. The `try` form never waits on the app.

**(c) Time-box and kill path — fixed in the script, inside `dt-sql`'s own ceiling.** `dt-sql` kills any call at `CALL_TIMEOUT_S = 300` (`comms-infra/staging/dt-sql:79`) and a call that reaches it **always locks `dt-sql` `ambiguous` and pages CC-INFRA**. So the script is one `dt-sql` call that ends itself well inside it: `BEGIN` → take the keys → `pg_sleep(30)` → **positive control**, read in the same session: `pg_locks` rows with `locktype='advisory'`, `granted=false`, on one of our objids (the app's projection waiting on us) → five more `pg_sleep(30)` with a `pg_locks` read after each → `COMMIT`. **Hold: 180 s; the call ends near 185 s, 115 s inside the ceiling.** Kill path 1 = the scripted `COMMIT`. Kill path 2 = `dt-sql`'s 300 s kill (cost: the `ambiguous` lock + CC-INFRA page, declared now); after a kill the backend can hold the lock until its current `pg_sleep(30)` returns, so the worst-case hold is ~330 s. No `pg_terminate_backend` is available to `dt_reader`, and none is needed.
⚠️ **Whether 180 s fills the 50,000 buffer rests on the in-session rate (~425 frames/s ≈ 2 min), which is RULED ON REPORTED FACT.** If no `[REFUSING]` line appears before `COMMIT`, the run is VOID under §5.3's first bullet. **A hold longer than ~4 min cannot be run through `dt-sql`; it would need a governed longer-hold path, which is a new decision, not a re-run.**
**D0 — dry run first, same day, before the drill:** the same script with ONE key (`QQQ/USD`, M+1) and a 45 s hold. PASS = a waiter in `pg_locks` on that objid AND one projection statement-timeout line in `error.log` AND a `captured_at` row within 2 minutes of `COMMIT`. It proves the target, the role, the key text and the release before the full hold. At ~425 frames/s a 45 s hold queues ~19,000 frames — under the bound, so D0 cannot reach a fail-stop. D0 failing ⇒ no drill.

**(d) Blast radius while bars stop landing (hold + drain, a few minutes).**
- **All xStock 1-minute bars stop landing**, not just the three symbols' — see (a). Paper xStock and xStock VTS signal evaluation read bars through the xStock bar cache (`scanner.ts:595`, 15-minute bars), so the newest bar is stale for the hold. Each scan's last price comes from the scanner's live snapshot, not the bar table. The exit path is not among the bar table's readers (grep at the ref for `xstock_spot_ohlc_1m`).
- **Refused frames are a real bar gap.** That is the bound working; D3 requires every refused frame counted and reported, and D5 requires the gap visible. ⚠️ Kyle's done-test reads *"nothing is lost or double-written in the process"*; this drill proves *"nothing lost unaccounted"* (D3) plus *"nothing retained is dropped"* (D1/D4). If that reading is wrong, the drill cannot satisfy it and it goes to Kyle.
- **Pool:** the blocked flush holds one of the app's 10 connections ~20 s per retry.
- **Alerts expected:** exactly one `xstock-bar-availability-buffer-fail-stop` (D2). The stuck-flush alert fires at 12 failed attempts (`XSTOCK_STUCK_FLUSH_ALERT_AT`), ~5 min at 20 s + 5 s per attempt, so a 180 s hold should not reach it; it firing is neither a PASS nor a FAIL. Statement-timeout snapshots (one a minute) are expected.
- **No deploy or migration in the window:** census `DEPLOY_WINDOWS` first; a migration's table lock would queue behind the blocked flush and then block readers.
- **Not before 2026-12-10T00:45Z** (R2prime grade and event) — D0 included, because a projection timeout inside that observation window would touch its grade.
