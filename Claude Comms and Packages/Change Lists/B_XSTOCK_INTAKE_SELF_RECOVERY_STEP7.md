# B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183) — Step 7 first-pass verification, for Step 8

Owner: ANALYST Claude (CC-C) · change-class: non_architecture (scope header) · pre-audit: `Claude Comms and Packages/Scope Files/B_XSTOCK_INTAKE_SELF_RECOVERY_PRE_AUDIT.md`

## 0. Identity — what is serving
- **Incumbent at 2026-12-23 (re-read 23:4xZ Dec 22):** `bf656884c9523498dafe1428f7a2ea5bf43d88ba`, restart 730, deployed 2026-12-07T08:39:45Z (deploy record, `dist/BUILD_SHA` and pm2 restart count agree). The drill runs on this build; Langston ruled the D0–D6 approval covers it (§5.11).
- *Historical, superseded as the serving build:* Deployed sha `b80e5d7e79f2029fd065a41e98cea70ae30565ce` (route-(b) re-cut on serving `354129d17`; CI 47270428377 4/4; Langston Step-4 PROCEED; placed on the review branch by the `-s ours` ancestry merge `f1cfd4189`). Staging reset to `789108a17` at 2026-12-04T06:25:35Z, so the §5.6/§5.7 re-derivations (07:17Z, 07:27Z) ran on `789108a17`; both lie inside the `b80e5d7e7`→`bf656884c` span Langston cleared.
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

### 5.5 Pre-drill amendment 2 — answers Langston's send-back of §5.4 (Discord 1578294781346578474, 06:15Z). Written 2026-12-04, BEFORE any drill (D0 included)
§5.4(a) and (b) stand as approved, except the key text in (a), which is replaced below. Where this section differs from §5.4(c)/(d), this section governs. All measurements are `dt-sql` as `dt_reader` on 2026-12-04 between 06:20Z and 06:33Z; scratch SQL is reproduced inline so each number is re-derivable.

**(0) Self-caught wrong object in §5.4(a) — the key must be in LABEL time, not wall-clock time.** A frame is stored under the bar's minute label, and xStock bar labels arrive ~15 minutes behind the wall clock. Measured on `xstock_bar_revision_event`, `arrived_at − interval_begin`, the full UTC day 2026-12-03 (901,204 revisions): 888,404 (~98.6%, 468 symbols) in [900 s, 960 s); 2,153 in [960, 961); 522 in [961, 1020); 10,125 (~1.1%) ≥ 1,020 s; **0 below 900 s**. In 14:45–14:55Z that day all 22,966 revisions (467 symbols) sat in [900.1, 960.9] s; QQQ/USD, SPY/USD and AAPL/USD each carried ~124–126 revisions in [902, 960] s. ⇒ the label being written at wall time W is `date_trunc('minute', W − 15 min)`, and the 14:45Z burst is the 09:30 ET open arriving on that delay. §5.4(a)'s `date_trunc('minute', now()) + k` names labels that receive no frames for another 15 minutes: the drill as written would have blocked nothing and read VOID by construction. `MISTAKE: wrong-object [B-XSTOCK-INTAKE-SELF-RECOVERY] — §5.4(a) keyed the wall-clock minute; projection keys carry the bar label, ~15 min behind.`
**Replacement key text:** `hashtextextended(S || '|' || (date_trunc('minute', now() - interval '15 minutes') + k * interval '1 minute')::text, 0)`, computed in the drill session (never by hand — the bigint keyspace is shared with `cron-occurrence-runner.ts:385`, per Langston's instrument correction), for S ∈ {`QQQ/USD`, `SPY/USD`, `AAPL/USD`} and **k ∈ {−1, 0, +1}** (9 keys). k = 0 is the label being re-offered right now, so the first flush after the lock blocks inside one 5 s cycle (C-2); k = +1 covers a start in the last seconds of a minute; k = −1 catches the ~0.3% of frames that arrive past 960 s. **Label text form is unchanged from §5.4(a)** (`2026-12-04 05:45:00+00`).

**C-1 — fill rate, measured; the hold is set from it, before the drill.** Object: `xstock_bar_projection_flush_admission.accepted_input_frames` (raw, pre-dedupe, one row per flush ID), summed over `admitted_at` in the window. Population: every trading day since the projection went live that I could reach, plus the Thanksgiving control.
| day | [14:45, 14:55) frames · /s | first 270 s from 14:45 | [16:00, 16:10) /s |
|---|---|---|---|
| 11-24 | 147,762 · 246.3 | 70,664 | 174.1 |
| 11-25 | 169,452 · 282.4 | 85,900 | 145.2 |
| 11-26 (holiday) | 3,283 · 5.5 | 1,407 | 5.5 |
| 11-27 | 130,194 · 217.0 | 65,099 | 112.2 |
| 11-30 | 140,505 · 234.2 | 69,274 | 98.9 |
| 12-01 | 124,052 · 206.8 | 64,413 | 114.7 |
| 12-02 | 111,799 · 186.3 | 54,679 | 93.0 |
| 12-03 | 133,305 · 222.2 | 70,841 | 107.6 |
Only one day in seven reaches the ~278/s that a 180 s hold needs, so **§5.4(c)'s 180 s hold is withdrawn before the drill** (Langston's C-1 rule: a longer-hold decision taken now, not a VOID found later). The open is front-loaded: per-minute sums reach 50,000 in ~3 min on 12-03 (22,691 + 13,178 + 15,289) and 11-27, and ~4 min 02 s on 12-02, the slowest trading day measured. ⇒ **Hold = 270 s, taken in the seconds before 14:45:00Z on a US trading day** (09:45 ET wall = labels from 09:30 ET). Expected refusal span = 270 s − fill ≈ **28 s (12-02-like) to ~90 s (12-03-like)**. `dt-sql` ceiling: 270 s in **9 × `pg_sleep(30)`** + the `pg_locks` reads ends near 275 s, 25 s inside `CALL_TIMEOUT_S = 300`; kill path 2 unchanged (worst-case hold ~330 s). If the slowest day recurs and the bound is not reached, the run is VOID under §5.3 and costs nothing but a re-run on another day; **no hold beyond 270 s is available through `dt-sql`**.
**Why 30 s chunks (load-bearing, not cosmetic):** `dt-sql-login:54` sets `statement_timeout = 60s` in the reader session; one `pg_sleep(270)` would be cancelled at 60 s, `ON_ERROR_STOP` would abort the script, and the transaction-scoped lock would drop at that moment.

**C-2 — D0 and the `pg_locks` predicate.** D0 = the same script with **two keys, `QQQ/USD` at k = 0 and k = +1, held 45 s**, same day, before the drill. 45 s at the 14:45 rate queues at most ~13,000 frames — under the bound, so D0 cannot reach a fail-stop. **Predicate**, for each held bigint key K: `locktype = 'advisory' AND objsubid = 1 AND classid::bigint = ((K >> 32) & x'FFFFFFFF'::bigint) AND objid::bigint = (K & x'FFFFFFFF'::bigint)`. **Positive control first:** the same predicate with `pid = pg_backend_pid() AND granted` must return our own row for every K before a later "no waiter" can mean anything; zero own rows ⇒ the instrument is wrong and the run stops (not VOID — a defect in the script). D0 PASS = own-row control holds AND a `granted = false` row from another pid on a held K AND one projection statement-timeout line in `error.log` AND a `captured_at` row within 2 minutes of `COMMIT`.

**Q1 — the payload index, so D4's strength is measured, not lucky.** The flush payload is in first-arrival order of each `(symbol, interval_begin)` key since the last successful flush (`dedupeLatestArrival`, `ohlc-batch-writer.ts:837`, a Map; latest arrival wins the value, first arrival keeps the slot). The loop takes one per-bar `pg_advisory_xact_lock` per item in that order (`capture.sql:263`, `:279`) and holds each to the end of the transaction, beside the boot-chain lock (`xstock-bar-availability.ts:192`, `hashtext('xstock-bar-writer-boot-chain')`). ⇒ **while the writer waits on us, its granted per-bar advisory locks (objsubid = 1, excluding the boot-chain key) = the number of keys applied before the block = the 0-based payload index of the held key.** The writer pid is the `granted = false` row on our key. Read at the first waiter and at every 30 s read. **Prediction: index > 0 on the first blocked attempt — at the open a 5 s buffer holds hundreds of keys across ~467 symbols, and our 9 keys are a small share — so D4 observes apply → roll back at the 20 s cancel → re-apply on the retry.** If the index is 0, D4 is recorded as entailed, not observed.

**C-3 — the exit-path sentence in §5.4(d) is withdrawn.** It read *"The exit path is not among the bar table's readers."* That is false as written: `exit-strategy-replay-service.ts:164` reads `xstock_spot_ohlc_1m` directly for every xStock close (window `entry − 15 min` → `entry + maxHoldMs`, `:151-152`), and `vts-runner.ts:4532` passes `assetClass` into it for VTS closes. **The true, narrower claim: the live exit-decision path marks off the live snapshot, not the bar table; no reader is blocked.** But any close whose replay window overlaps the hole is scored on a gapped or truncated series, and its 12 variant rows land in `exit_strategy_alternates` unmarked — and stay that way, because the insert is `ON CONFLICT (trade_id, variant_id) DO NOTHING` (`:303-318`), so a later re-replay cannot repair them. **Added to the drill record (§6):** the enumeration of `exit_strategy_alternates` rows with `asset_class = 'xstock_spot'` (both `trade_source` values, `paper` and `vts`) whose trade's replay window `[entry − 15 min, entry + maxHoldMs]` overlaps the hole's label span `[first refused label, last truncated label]`, listed by `trade_id`, with the count. Rows created before the lock cannot overlap a label not yet written and are excluded by construction.

**C-4 → D6, a sixth leg: the boundary bar is truncated, not missing.** Measured on `xstock_bar_revision_event`: frames are **cumulative snapshots** of the bar so far. QQQ/USD label 14:40 on 12-03 carries 13 revisions from lag 904.7 s to 960.1 s, volume rising 9,122 → 49,214 and trade count 93 → 387, high/low widening, every one `projection_applied = t`. Refusal is per-frame and memoryless (`bufferOhlcBar`, `ohlc-batch-writer.ts:800`). Let the refusal span in wall time be [a, b]; label L's frames arrive over [L + 15 min, L + 16 min). Then:
- **complete** — L's last frame accepted (including a label whose early frames were refused, because the last snapshot carries the whole bar);
- **truncated** — some frames accepted before a, the rest refused: present and partial;
- **missing** — every frame refused: needs [a, b] to cover a full 60 s arrival window.
**Late-revision base rate (the repair chance):** of keys with labels 14:30–21:00Z on 12-03, **378 of 157,435 (0.24%)** carried any revision with lag ≥ 1,020 s.
| # | objective | PREDICTION (registered now) | how read |
|---|---|---|---|
| D6 | 6 gap stays visible — the truncated half D5 cannot see | **(i)** the labels whose arrival window contains a are present and truncated for every symbol that traded that minute; **(ii)** a refusal span under 60 s leaves **no** fully missing label; a span of 60–90 s leaves at most one; **(iii)** a post-reopen revision repairs **≤ 1%** of truncated keys (base rate 0.24%) — essentially none | per `(symbol, interval_begin)` in the span: `max(arrived_at)` of its revisions against a, and whether any revision has `arrived_at > b`; control = the same labels and symbols on the previous trading day, where `max` lag sits at ~955–960 s |
D6 is a **measurement leg**, not a PASS/FAIL on the self-recovery mechanism: truncation is a property of the 50,000 bound refusing frames, which is the P6/3b keep-vs-overflow question PM is carrying to Kyle. The result is folded into that question. D5 is unchanged and still reads only the missing half.

**Hole span, for the notice to Kyle (Langston Q3 — told, not asked).** At a 28–90 s refusal span the hole is: up to one fully missing minute plus one or two truncated minutes, across every xStock symbol trading at the time, at labels ~15–16 minutes before the wall-clock refusal (so around 09:32–09:34 ET for a hold starting at 09:44:5x ET, refusal from ~09:48–09:49 ET), permanent (no REST backfill). The plain-language notice goes to Kyle through PM alongside P6, as a notice, not a gate.

**Unchanged:** not before 2026-12-10T00:45Z (D0 included); census `DEPLOY_WINDOWS` first; one stuck-flush alert is not reached at 270 s (12 attempts ≈ 300 s) but sits close — it firing is neither PASS nor FAIL; §5.3 VOID conditions apply as written.
**NOT RE-READ:** the 15-minute label lag (0) and the cumulative-snapshot reading (C-4) were measured by me and not routed to a fresh reader; both rest on the queries quoted, which Langston can re-run as written.

### 5.6 Pre-drill amendment 3 — answers Langston's ruling on §5.5 (Discord 1578304426827976845, 06:58Z). Written 2026-12-04, BEFORE any drill (D0 included)
**Ruling:** D0 and D1–D5 are fit to run as written in §5.5. D6 was sent back and is re-registered here, before the drill. Two script lines, the connect term and the notice magnitude are folded in (§9.4 disposition 1; no plan row, no Kyle slot). Where this section differs from §5.5, this section governs.

**(1) Ceiling accounting — the connect term made explicit (replaces §5.5's "25 s inside").** Langston measured `SELECT 1` through `ssh` + `dt-sql` + login + TLS + DO block = 1.05 s wall, and 30 s of `pg_sleep` + 8 statements = 31.23 s ⇒ ~1.2 s non-sleep cost per script of this shape ⇒ a 270 s hold ends near **271.3 s**. `dt-sql-login` connects with `connect_timeout = 15`, so a slow but successful connect can add up to 15 s ⇒ **worst case ≈ 286 s, 14 s inside `CALL_TIMEOUT_S = 300`**. There is no slack beyond that; a hold longer than 270 s is still not available through `dt-sql`.

**(2) Own-row control — the all-9 rule is withdrawn (it would abort ~1 run in 20 on ordinary contention).** At the open the projection is inside a flush ~4.7% of the time (Langston, 12-03 14:45–14:55Z: 119 flushes, p50 0.220 s, max 0.752 s, 28.0 s busy of 600 s) and holds its per-bar key to transaction end, so a `try` on the k = 0 label can lose. **New rule:** all three **k = +1** keys must be granted to our own pid (that label receives no frame until ~15 min after its start, and 0 of 901,204 revisions on 12-03 arrived under 900 s, so nothing contends for it at the moment of taking); k = 0 and k = −1 keys are recorded as granted or contended, by name. **Cost, not a defect (Langston, 1578308982924378205):** if the projection is mid-flush when the keys are taken (~4.7%), it holds all three k = 0 keys of that flush at once, so the contended case delays the block by up to 60 s; on a 12-02-like day that run is VOID by construction (§5.3). **Script defect (run stops, not VOID) only if a k = +1 key is not granted.** D0 applies the same rule to its own k = +1 key. The PASS conditions of D0–D5 are unchanged.

**(3) Fill arrives slightly earlier than §5.5's C-1 implies — safe direction.** Rows of the flush in progress stay in the buffer until the write succeeds (`ohlc-batch-writer.ts:975-983`, at the ref: "the first `n` rows stay where they are until the write succeeds"), so the 50,000 bound counts them — at the open about one 5 s cycle, ~1,100 frames. **Expected refusal span ≈ 33 s on a 12-02-like day to ~90 s on a 12-03-like day** (replaces §5.5's 28–90 s).

**(4) D6 re-registered — per-key unit, a repair instrument that can discriminate, numbers from a simulation run before the drill.**
**Unit:** one `(symbol, interval_begin)` key = one 1-minute bar. **[a, b]** = the refusal interval(s), recovered from the drill day's own data and **NOT from the episode endpoints**: the gaps in stored `arrived_at` (frames between bursts were accepted and are stored), cross-checked against `xstock_bar_projection_flush_admission(admitted_at, accepted_input_frames)`, which separates the pending flush from the drain flush. ⚠️ **[a, b] may be a union of bursts.** A second burst ~5 s after the first is expected: the pending flush removes only its own ~1,120 frames (`ohlc-batch-writer.ts:979-980`, `:1049`), arrivals at ~222/s refill that headroom within one 5 s tick, and the drain flush keeps its ~2,600 deduped rows in the buffer until it succeeds, holding the buffer at the bound (`:800`) for ~3–4 s. That continues the same episode (D2 still passes: the latch holds, one page), and the 60 s throttle prints no second `[REFUSING]` line. Within each interval refusal is per frame and memoryless. **D3's count and (5)'s magnitudes depend on the recovered span.** The drain flush must finish inside the 20 s transaction statement timeout (`XSTOCK_TX_STATEMENT_TIMEOUT_MS`) for the intake to reopen at all; at 12-03 rates (~3–4 s) it does with ~5× margin. Write the union as bursts [a₁, b₁] … [a_last, b_last]. A key is **touched** if any of its frames arrived inside any burst. Classified at the end of its ordinary arrival window (label + 16 min), **by the key's own last frame** (frames are cumulative snapshots, so the last one is the bar):
- **complete** — the key's last frame was accepted (outside every burst): the bar is whole (the *ordinary-frame* repair channel). Under one burst this is exactly "a frame after b";
- **truncated** — the key's last frame was refused, but some earlier frame was accepted (before a₁ or in a gap): present and partial. A gap frame followed by a refused frame in a later burst is **truncated**, not complete — that is what anchors the observable at a_last, not a₁ (Langston, 1578311044051509249);
- **missing** — every frame refused: absent.
**Simulation — union of bursts (refused := `arrived_at` inside any burst on a past day's `xstock_bar_revision_event`; SQL below, run by me as `dt_reader` 2026-12-04 07:27Z).** Each scenario is the first burst plus the expected second one: a **5 s gap** (the pending flush's ~1,120 frames refilled at ~222/s) then a **4 s burst** (the drain flush holding the bound, upper end of its ~3–4 s). **Positive control:** the same SQL with the single burst 14:48:57→14:49:25 reproduces the earlier single-interval row exactly (473 touched / 292 / 139 / 42).
| span (wall, UTC) | touched | complete | truncated | missing | bars in damaged labels |
|---|---|---|---|---|---|
| control — 12-03 28 s single burst (14:48:57→14:49:25) | 473 | 292 (61.7%) | 139 | 42 | 783 (14:33, 14:34) |
| 12-03 28 s + gap 5 s + 4 s (→14:49:34) | 485 | 292 (60.2%) | 142 | 51 | 783 (14:33, 14:34) |
| 12-03 28 s straddling + gap 5 s + 4 s (14:48:50→14:49:27) | 539 | 286 (53.1%) | 215 | 38 | 783 (14:33, 14:34) |
| 12-02 33 s + gap 5 s + 4 s (14:48:57→14:49:39) | 483 | 277 (57.3%) | 127 | 79 | 780 (14:33, 14:34) |
| 12-03 60 s aligned + gap 5 s + 4 s (14:48:00→14:49:09) | 527 | 140 | 3 | 384 | 1,168 (14:32–14:34) |
| 12-03 90 s + gap 5 s + 4 s (14:47:55→14:49:34) | 888 | 292 (32.9%) | 159 | 437 | 1,168 (14:32–14:34) |
**The bias Langston named is real and small at these shapes:** against the single-interval rows, truncated rises by 3, missing by 9 (28 s case). The coarse form "complete := any frame after b_last" gives 283 complete instead of 292 on the 28 s case; the 9 keys between the two are keys whose **last** frame landed in the gap and was accepted, which are whole bars, so the per-key last-frame rule above is the one registered. (Single-burst rows in the 60 s aligned case read 391 / 10 / 3 / 378 / 773; the second burst adds label 14:34.)
| # | objective | PREDICTION (registered now) | how read |
|---|---|---|---|
| D6 | 6 the truncated half D5 cannot see | **(i)** ordinary-frame repair is substantial: for a first burst ≤ 35 s, **≥ 40%** of touched keys end complete (simulated on the union, 53–60%); for a first burst of ~90 s, 20–45% (simulated 33%). **(ii)** fully missing keys are **non-zero for any span ≥ ~25 s** (simulated on the union, 38–79 keys at 28–33 s), confined to ≤ 2 label minutes for a span ≤ 35 s; **no label minute has ≥ 90% of its bars missing unless the span covers a full 60 s arrival window** (60 s aligned, 12-03: label 14:33 has 378 of its 388 bars missing, 97.4%; label 14:32 is touched on 3 bars, none missing). **(iii)** the *late-revision* channel repairs almost nothing: of keys truncated or missing at label + 16 min, **≤ 1%** gain a revision with lag ≥ 1,020 s afterwards (population base rate: 378 of 157,435 keys, 0.24%, 12-03 labels 14:30–21:00Z). **(iv)** the simulation is re-run with the drill's own [a, b] applied to the **previous trading day** (the control), and the drill-day observations below are read against it: refused frames (D3) within ±50% of that day's raw frames in the same wall span; absent keys above the control baseline by a count within a factor of 2 of the simulated *missing*; truncated keys: **the drill-day count on each straddled label exceeds the prior-days mean plus the prior-days range** (illustration at label 14:33, offset 957 s: mean 255 + range 19 = **274**, not the prior-days max of 263 — the stricter of the two, pre-registered here), and **drill − mean is within a factor of 2 of the simulated *a_last-anchored* count** (keys with no accepted frame ≥ a_last — the complement of the run file's `complete_shorthand` column, the same object the drill-day observable measures), from the union sim re-run on the drill's own bursts; the per-key *truncated* count is published beside it, and the keys whose last frame was accepted in an inter-burst gap are named as whole bars the instrument scores truncated (E4, §5.9). | **observed (drill day), four quantities:** refused-frame count (D3) vs the control day's `sum(accepted_input_frames)` over flushes with `admitted_at` in the same wall span (`xstock_bar_projection_flush_admission` — the same raw-frame unit as `refusedAtBound`; the unit is *frames of flushes admitted in the span*, which lags arrival by up to one 5 s cycle, immaterial inside ±50%; revision-event rows are one applied revision per key per flush after dedupe, 22,966 rows vs 133,305 frames on 12-03 14:45–14:55Z, so they are the wrong object); **truncated** = keys present at the straddled label L with no revision at or after **a_last**, the start of the final burst (max lag < a_last − L), drill day minus the same count at the same offset on 2–3 prior trading days, band = their spread; **absent** = symbol with a bar at L−1 and L+1 but no row at L, for each label L whose arrival window [L+900 s, L+960 s] meets [a, b], minus the same count on the control day (unrefused 12-03, labels 14:33/14:34: 17 + 12 = 29); **(iii)** = any revision with `arrived_at − interval_begin ≥ 1,020 s` on an absent key or a key with no revision after a, read 30 min after b |
**The truncated count is a measurement by differencing, the same as *absent* (Langston F3, 1578308982924378205; anchor moved to a_last, 1578311044051509249).** “Key present at label L with no revision at or after a_last” reads the same on the drill day and on a control day (the backlog collapse preserves presence and max), so drill − control = truncated. The control is 2–3 prior trading days, not one: at label 14:33 (offset 957 s) the count was **263 / 258 / 244** on 12-01 / 12-02 / 12-03 (labels 14:30–14:40: 2,650 / 2,702 / 2,680), a 19-key range against a simulated truncated signal of 142 (union). These three figures illustrate the shape at offset 957 s; the baseline is re-measured at the drill's own offset a_last − L. n = 3 understates dispersion; at ~7× the range it is not load-bearing, but if the drill's span is shorter than simulated the signal shrinks with it, and the factor-of-2 leg is read against the sim re-run on the drill's bursts, never against this table. (i)'s *rate* stays simulation-only; the truncated *count* is published as a measurement with its band.
D6 stays a **measurement leg**, not a PASS/FAIL on self-recovery: it is the cost side of the P6/3b keep-vs-overflow question PM is carrying to Kyle. A prediction that misses is recorded as a finding against the model, not a drill FAIL. The ordinary-frame repair figure for P6 is **60.2%** on the union (292 of 485; was 61.7% single-interval); it goes to PM as a correction.

**(5) The notice to Kyle is corrected (replaces §5.5's "Hole span" paragraph).** At the expected span the hole is counted in bars, not adjectives: on 12-03-like flow a ~28 s refusal (plus its expected short second burst) permanently damages **193 of the 783 one-minute bars in two label minutes (~25%) — 51 absent, 142 partial**; a ~90 s refusal damages **596 of ~1,168 bars across three label minutes (437 absent, 159 partial)** (union sim; was 181 and 584 single-interval). Label minutes sit ~15–16 min before the wall-clock refusal (≈ 09:32–09:34 ET for a hold starting 09:44:5x ET). No REST backfill. Sent to PM as a corrected notice, not a gate.

**SQL (D6 simulation, union of bursts; edit the `bursts` rows to the drill's recovered bursts, one row per burst, same `name`):**
```sql
with bursts(name,a,b) as (values
 ('12-03_28s+gap5+4s','2026-12-03 14:48:57+00'::timestamptz,'2026-12-03 14:49:25+00'::timestamptz),
 ('12-03_28s+gap5+4s','2026-12-03 14:49:30+00','2026-12-03 14:49:34+00')),
names as (select name, min(a) a_first, max(b) b_last from bursts group by 1),
f as (select n.name, e.symbol, e.interval_begin, e.arrived_at,
   exists(select 1 from bursts u where u.name=n.name and e.arrived_at between u.a and u.b) refused
 from names n join xstock_bar_revision_event e
   on e.arrived_at >= n.a_first - interval '2 minutes' and e.arrived_at <= n.b_last + interval '2 minutes'),
k as (select name, symbol, interval_begin, bool_or(refused) touched, bool_or(not refused) any_acc,
   (array_agg(refused order by arrived_at desc))[1] last_refused
 from f group by 1,2,3)
select name, count(*) filter (where touched) touched,
 count(*) filter (where touched and not last_refused) complete,
 count(*) filter (where touched and last_refused and any_acc) truncated,
 count(*) filter (where touched and not any_acc) missing
from k group by 1;
```
(The run file that produced the table, with all six scenarios and the damaged-label bar count, is staged beside the dispatch as `KD183_D6_UNION_SIM.sql`.)
**NOT RE-READ:** (2)'s "nothing contends for k = +1 at the moment of taking" rests on the 0-below-900 s lag reading, which Langston re-derived; the per-label split was measured (SQL as above, restricted to labels 14:32/14:33).

### 5.7 Pre-drill amendment 4 — Langston's ruling on §5.6 (Discord 1578308982924378205, 07:15Z). Written 2026-12-04, BEFORE any drill (D0 included)
(1), (2), (3) and (5) of §5.6 ruled fit as written. D6's drill-day read was sent back for three paper fixes, made **in place in §5.6** before any drill and listed here so the change is visible: **F1** the refused-frame control is `sum(accepted_input_frames)` from the flush-admission table, not revision-event rows (re-derived by me 07:17Z as `dt_reader`: 119 flushes, 133,305 frames vs 22,966 revision rows, 12-03 14:45–14:55Z); **F2** [a, b] is recovered from stored arrivals and the flush-admission table, may be a union of bursts, and is never taken from the episode endpoints; **F3** the truncated count is a fourth observable, by differencing against 2–3 prior trading days. Plus the named cost of a contended k = 0 key in (2). Nothing touches the script, the 270 s hold or the 12-10 gate.

### 5.8 Pre-drill amendment 5 — Langston's ruling on §5.7 (Discord 1578311044051509249, 07:24Z). Written 2026-12-04, BEFORE any drill (D0 included)
F1 and F2 ruled folded correctly; F3's differencing ruled the right falsifier on the wrong anchor. Three paper edits, made **in place in §5.6** and listed here: **E1** the truncated observable is anchored at **a_last**, the start of the final burst (identical to the old definition under one burst); **E2** the simulation takes the union — one row per burst, a frame is refused if inside any burst, a key is classified by its own last frame — and is re-run (control row reproduces the single-interval figures exactly); **E3** (i)'s rates, (ii)'s missing range, the P6 repair figure (61.7% → 60.2%) and (5)'s notice (181 → 193 bars at ~28 s; 584 → 596 at ~90 s) are re-rendered off the union sim. Plus: the band test is written once as *mean + range* (274 at the illustration offset), and the flush-admission unit is stated. One divergence from the ruling's shorthand, flagged for ruling: "complete := frame after b_last" counts 9 keys whose last frame was accepted in the gap as truncated; the registered rule counts them complete, matching the ruling's own principle ("no frame after the last refusal"). Nothing touches the script, the keys, the 270 s hold or the 12-10 gate.

### 5.9 Pre-drill amendment 6 — Langston's ruling on §5.8 (Discord 1578314197559677029, 07:37Z). Written 2026-12-04, BEFORE any drill (D0 included)
D6 ruled **PROCEED as re-registered**. The divergence is ruled for the per-key last-frame rule (the projection apply is a full-field overwrite of the incoming payload, `drizzle/migrations/2026-10-14-b-xstock-bar-availability-capture.sql:327-342`, so a key whose last frame landed in a gap holds a whole bar): 292 complete stands, and 60.2% and the 193/596 notice stand. One paper fix, made **in place in the §5.6 D6 row**: **E4** (iv)'s factor-of-2 comparator reads the drill-day truncated count against the sim's **a_last-anchored** count (no accepted frame ≥ a_last; the complement of `complete_shorthand`), because that is the object the drill-day observable measures — per-key truncated would mismatch it by a factor of 4.3 on the 60 s aligned shape (13 vs 3). Both columns are published side by side, and the gap-last keys are named as whole bars the instrument scores truncated. Langston's reproduction as `dt_reader` (12-04): a_last-anchored **139 / 151 / 219 / 137 / 168 / 13**, gap-last keys **0 / 9 / 4 / 10 / 10 / 10**, over the six union rows. Arithmetic only, no re-run. Nothing touches the script, the keys, the 270 s hold or the 12-10 gate; **D0 runs not before 2026-12-10T00:45Z** with the drill (unchanged, §5.4).

### 5.10 Step 8 scheduling checkpoint · 2026-12-20 UTC

The Dec 14 retry in d832a9898 was held at the crew stop. Step 8 remains partial under the Dec 4 healthy-path ruling
(1578287012996456539). KD-183 and KD-189 govern the recovery proof and accepted archive impact. The approved D0–D6
method through §5.9 (1578314197559677029) is the basis for this scheduling check.

**First calendar candidate · Monday Dec 21, 14:35–15:25 UTC (09:35–10:25 ET), HOLD.** Use 14:35–14:43 for preflight
and same-day D0, with its approved recovery evidence in hand before continuing. Preserve the registered 14:45 opening
anchor and 270-second hold. The proposed footprint includes D1's five-minute recovery evidence and D4's 30-minute
post-release archive sample. Confirm the capture cutoff against actual release, including margin for cleanup.
The clean-shutdown tally is a later evidence checkpoint with its own clearance. Dec 22 at the same hours is the next
calendar candidate if Dec 21 cannot clear. Both are regular sessions in the [NYSE calendar](https://www.nyse.com/trade/hours-calendars).

**Conflict evidence.** The offline census against shared aca62fe36 returned 17 open or stale entries at 14:35,
14:45 and 15:25 on Dec 21. KD-183 remains stale/open and #707 Bar Availability remains protected at all three times.
The same protections appear in the Dec 22 14:45 census. #707 missed the Dec 16 R2'' start on the retained bf656884c /
restart 730 evidence (1583535619534229595). Its calendar labels establish neither live grading nor discharge.
The Entry Gate P7 r6 observation is closed. Parent increment D and KD-185 sequencing remain held. OLD's #1268 / KD-148
Dec 21 candidate has a 14:25 preflight and 14:30–21:00 capture and is still unreserved. The previous ANALYST clearance
covered that read-only P1 only. A forced intake gap can affect the bars and the replay evidence that P1 would read.
PM and OLD must pick separate timing or explicitly keep P1 held before booking KD-183. INFRA's Token Watch P10 and
other protected work retain priority.

**Before booking.** PM coordinates a fresh register census and named OLD, NEW and INFRA dispositions for #707 and
its next re-date, Entry Gate D/Replay, any #1268 overlap, P10/19b and other applicable windows. Confirm exact incumbent
HEAD, serving build, boot, process and restart identity, deployed KD-183 code, authorized reader and pool, and the
reviewed release/abort coverage and venue readiness. The retained build's ancestry alone cannot certify the current
process. Confirm with Coltrane that the existing approval covers that exact incumbent. PM registers the replacement,
sets fresh expected/review times, publishes the no-conflicting-change notice, and coordinates the already accepted
archive-impact notice. Protect the tally until the next separately authorized clean shutdown and retain the exact
Step 7 evidence for Coltrane's Step 8 read. A failed D0 or changed protected condition holds the drill. This checkpoint
is offline, with booking, staging, alert action and restart held.

Return to row 113 Step 2 at its first cleared prerequisite. KD-183 returns on an exact PM-cleared regular-session
slot, with the live preflight and D0 still due.

### 5.11 Step 8 coverage ruling and preflight conditions · 2026-12-23 UTC

Langston ruled at 23:33Z Dec 22 (Discord 1585077931259068519) that his D0–D6 approval (1578314197559677029) **covers the running build `bf656884c`**, re-derived at the ref: `b80e5d7e7`→`bf656884c` is ahead-only (17 commits, 68 files, 0 behind), none under `server/services/passive-archive/` or `server/asset_classes/xstock_spot/`; the load-bearing sites (`XSTOCK_TX_STATEMENT_TIMEOUT_MS = 20_000`, the in-flight flush guard and pending-flush re-send in `ohlc-batch-writer.ts`, `XSTOCK_STUCK_FLUSH_ALERT_AT = 12`, the per-bar advisory lock, pool `max: 10`) are unchanged; the installed harness numbers (`CALL_TIMEOUT_S = 300`, `STATEMENT_TIMEOUT = 60s`, `connect_timeout=15`) still support §5.6(1)'s 286 s worst case, so the 270 s hold stands. The three new DB writers in the span touch none of the drill's three tables. Not a re-approval; two conditions:

1. **§6 restates §5.4(d)'s pool-occupancy line at the incumbent.** The cost-environment writer (`COST_ENV_INTERVAL_MS = 5 * 60_000`) fires at least once inside a 270 s hold; `max` is still 10 so the bound is unchanged, but §6 records occupancy against the incumbent's consumer set.
2. **Preflight reads `db-pool-wait:dawntrader_main`; D0 does not start while it is active.** It was active at 23:22:24Z Dec 22 (`c1866c3c-5302-4b0c-b329-e5346ec454cd`, owner CC-A, self-clearing after 10 quiet covered minutes). Never ack or hand-resolve it.

§0 now names the incumbent; this section and §5.10 are on the review branch so §6 is graded at a ref the checker sees. **Still before booking (§5.10):** INFRA's disposition, PM's fresh census and registration, and the no-conflicting-change notice. OLD and NEW report no conflict (PM, 23:40Z). Nothing is booked; staging, restart and alert action stay held.

### 5.12 Late-start question (PM 1585082632490721354) · ANALYST proposal, pending Langston's ruling · 2026-12-22 23:5x UTC

**Proposal: no late-start anchor. Keep 14:45:00Z and 15:25Z; move the pool-alert re-read EARLIER, not later.** A hold anchored after 14:45 does not reach the 50,000 bound inside 270 s on most days, so a late start is a near-certain §5.3 VOID, not a shifted drill.

**Measurement.** Object: `xstock_bar_projection_flush_admission.accepted_input_frames` (the C-1 object, §5.5), summed over `admitted_at` in [anchor, anchor + 270 s). Population: every weekday 2026-12-01..12-22 (16 trading days, no holiday in range). Query (below), run via `dt-sql --csv` 2026-12-22 ~23:55Z. Days reaching 50,000 in 270 s:

```sql
with d as (select generate_series(date '2026-12-01', date '2026-12-22', interval '1 day')::date as day),
a as (select t::interval as off from unnest(array['14:45','14:50','14:55','15:00','15:05','15:10']) t)
select d.day, to_char(a.off,'HH24:MI') as anchor,
  (select coalesce(sum(accepted_input_frames),0) from xstock_bar_projection_flush_admission f
    where f.admitted_at >= d.day + a.off and f.admitted_at < d.day + a.off + interval '270 seconds') as frames_270s
from d cross join a
where extract(isodow from d.day) < 6
order by 1,2;
```

| anchor | days ≥ 50,000 of 16 | min · max frames |
|---|---|---|
| 14:45 | **16** | 50,583 (12-08) · 81,180 (12-07) |
| 14:50 | 6 | 40,150 · 65,572 |
| 14:55 | **3** (corrected from 2 on Langston's re-derivation: 12-07 53,473, 12-14 52,745, 12-17 50,847) | 35,928 · 53,473 |
| 15:00 | 5 | 34,655 · 58,117 |
| 15:05 | 0 | 30,113 · 47,406 |
| 15:10 | 0 | 27,598 · 44,797 |

Positive control: the 14:45 row reproduces §5.5's C-1 figures for the overlapping days (12-01 64,413; 12-02 54,679; 12-03 70,841 — identical). The 14:45 margin is itself thin on the slowest day (12-08, ~1 s of refusal), which is the §5.3 VOID risk already accepted.

**Why the hold cannot simply lengthen for a late start:** 270 s in 9 × `pg_sleep(30)` already ends ~25 s inside `CALL_TIMEOUT_S = 300`, and the lock is transaction-scoped inside one `dt-sql` call (§5.5 C-1). A longer hold is a method change needing its own review, not a timing amendment.

**Proposed gate timing (replaces "re-read near 14:50"):**
1. 14:35 preflight as §5.11 and PM's conditions.
2. If `db-pool-wait:dawntrader_main` is active, re-read every minute until **14:41:00Z**. Cleared by then ⇒ D0 (45 s hold, its 2-minute `captured_at` evidence by ~14:43:45), then the 270 s hold in the seconds before 14:45:00.
3. Still active at 14:41:00, or D0 not passed by 14:44:30 ⇒ stop, post, amend the register row to Thursday 2026-12-24 with the same times. Thursday is an NYSE early-close day with a normal 09:30 ET open; the 11-27 early-close day measured 65,099 frames in the first 270 s (§5.5), so the open burst is present.
4. Cutoff unchanged: release ~14:49:30, D1 by ~14:54:30, D4 30-minute sample to ~15:19:30, cleanup by 15:25. Nothing past 15:30.

**Langston's ruling, 2026-12-23 ~00:2xZ (Discord 1585085039316570224): PROCEED on §5.12 with three conditions, re-derived by him via `dt-sql`.** The 14:41 gate is sized right: 0 of the 16 weekdays had a `db-pool-wait:dawntrader_main` row overlapping 14:35–14:45 on the metadata end (1 of 16 on the `resolved_at` end, 12-01, clear by 14:38). D0 at 14:41 is instrumentable: QQQ/USD carries 2–10 revisions per wall minute over 14:33–14:44, label = wall − 15 min.
1. **14:55 corrected to 3/16** in the table above.
2. **Anchor tolerance band, registered:** measured at 10 s steps over the same 16 days, 14:44:40 15/16 · 14:44:50 15/16 (12-08 misses, 49,211) · 14:45:00 16/16 · 14:45:10 14/16 · 14:45:20 10/16 · 14:46:00 10/16. ⇒ **the 270 s hold's lock is taken inside [14:44:50, 14:45:10] UTC.** With D0 passed by 14:44:30 that is a ~20 s launch window, so **the 270 s call is launched off the staging box clock (sleep until 14:44:58, then exec), never a keystroke, and §6 records the actual lock timestamp** from the own-row `pg_locks` control. A lock outside the band ⇒ stop before the hold proceeds, post, and move to the next date.
3. **Date chain, named in the register row:** Wed 2026-12-23 → Thu 2026-12-24 (early close, normal open) → Mon 2026-12-28 (12-25 closed; 12-26/27 weekend), same times each day.


### 5.13 Date-chain amendment: NO-GO test, pool gate, exemption scope, D3 hold · 2026-12-23 ~16:20Z, BEFORE any further drill

**Chain (PM 1585320710258294885, 1585323697408053343; Langston 1585320395102355478, 1585323570949525645, 1585324373789900902, 1585325344309776438):** Mon 2026-12-28, then Mon 2027-01-04, then Tue 2027-01-05, each 14:35-15:25Z. The first run that is not VOID ends the chain. There is no fourth date; if all three void, the next step is §5.4(c)'s longer-hold path, a new decision for Kyle. **Thursday 2026-12-24 is off because the first staging release takes that morning** (PM 1585317754469228554); my "Thursday would void" was a prediction and is not the reason. ⚠️ **Jan 4 and Jan 5 are consecutive sessions, so a week-level cause (feed coverage, a venue condition, post-holiday thinness) would void both. Three dates buy about two independent attempts, and the Kyle branch is likely, not a tail case** (Langston item 2). Kyle should see that framing if the escalation arrives.

**(a) NO-GO test: registered for every date, and decided before any lock.** Reason: an attempt that cannot be graded spends one of only three dates (Langston 1585325344309776438). It is not about archive damage; see (d).
- **Object:** `sum(accepted_input_frames)` from `xstock_bar_projection_flush_admission`, with `admitted_at` in [D 14:15:00Z, D 14:40:00Z). Read at 14:41:00Z in the same preflight read as the pool gate. This is the same column and table as §5.12's anchor sum, and §6's like-for-like paragraph uses the same object.
- **Threshold T = 4,859 frames.** T is the minimum of that sum over the 16 band weekdays, 2026-12-01 to 2026-12-22 (Dec 8). All 16 reached the 50,000 bound in the 270 s from the 14:45 anchor (§5.12; anchor-sum minimum 50,583, also Dec 8). **If S < T: NO-GO.** Take no lock and amend the register row to the next date. If S ≥ T, the other gates decide.
- **Why the band minimum and not a fitted ratio:** the pre-anchor sum predicts the anchor sum weakly. The ratio of anchor sum to S ranges from 3.4 to 12.9 across the band. A fitted cut would either refuse days that passed or admit Dec 23. The minimum makes one claim only: below T, the day is quieter before the open than every day on which the bound was measured to be reached.
- **Measured (dt-sql as dt_reader, 16:1xZ, weekdays 2026-11-16 to 2026-12-23):**

| date | S (14:15-14:40) | anchor sum, 14:45-14:49:30 | gate | outcome |
|---|---|---|---|---|
| 12-08 (band min) | 4,859 | 50,583 | GO | reached |
| 12-14 | 4,965 | 64,008 | GO | reached |
| 12-09 | 5,845 | 55,470 | GO | reached |
| other 13 band days | 6,482 to 17,388 | 54,679 to 81,180 | GO | reached |
| **12-23** | **3,941** | (hold: writer counter 39,205 in 281 s) | **NO-GO** | **VOID**: the control the test must catch |
| 11-26 (Thanksgiving, closed) | 3,752 | 1,407 | NO-GO | would have voided |
| 11-24, 11-25, 11-27 (early close), 11-30, 11-23 | 6,191 to 86,143 | 65,099 to 111,497 | GO | reached |
| **11-16 to 11-20** | 6,645 to 17,046 | 38,477 to 46,489 | GO | **would have voided** |

- **Record conditions (Langston PROCEED on (a), 1585334469815181413; T stays at the band minimum):** (1) 16 of 16 band days pass BY CONSTRUCTION, because T is the sample minimum; that is not specificity. The expected rank of the minimum of 16 puts T near the 6th percentile, so each date carries about a 1-in-17 false-NO-GO risk, about 17% across three. That is the price of the minimum, and it argues against raising T. (2) **Sensitivity, as a rate:** of the 6 measured short days outside the band (11-16 to 11-20, 11-26), the test catches 1. (3) **Why no margin above the minimum:** 11-27 reached the bound at S 6,191, below four of the five short Nov 16-19 days, so the reaching and short populations interleave in S and no threshold separates them; a NO-GO and a VOID each spend one date, so a safety margin buys nothing. (4) **Dec 28 risk, a labelled PREDICTION, not a measurement:** the band is entirely pre-Christmas and both sub-T days in 35 (12-23, 11-26) are holiday-adjacent, so Dec 28 is the likeliest date to fall under T, leaving the two consecutive January sessions; the one same-shape comparable (11-27) went the other way. Told to PM before the 28th.
- ⚠️ **Limit, stated:** the test refuses only days quieter than the band. It cannot promise a pass. Nov 16-20 had normal pre-open volume and still fell short; the anchor sum stepped up from about 42,000 to 65,000-111,000 between Nov 20 and Nov 23. **T holds only while the feed population matches the band.** The preflight re-pin covers the code path set, not the vendor symbol set. A change to the xStock symbol set before a drill date voids T, and T must be re-derived from the band before that date runs.

**(b) Pool gate, r3 (CONFIRMED by Langston on r3, 1585339382695731304; PROCEED on r2 at `2c41b817c`, 1585334545639546891 and 1585336072332644363, folded here with his r1 ruling 1585334469815181413; PM count 1585329875886018663; condition 4, 1585316814898856109).** **History:** r1 (NO-GO if any `db-pool-wait:dawntrader_main` row was open at any moment in [D 14:11, D 14:41]) was written at about 16:20Z on 2026-12-23 and **never governed a run**; it fails 4 of the 18 weekdays Nov 30 to Dec 23 (Dec 1, 17, 21, 23; rows `365117a0`, `1e520b99`, `99cbe448`, `534b3093`, worst waits 1,264 / 1,992 / 1,398 / 1,135 ms, none over 5 s). §5.12's "if active, re-read until 14:41:00Z" is clause (i) below, and it is what passed the gate at 14:40:57Z on Dec 23. So r2/r3 ratify what ran; they do not loosen it. **What the gate protects:** while our transaction holds the keys, the app's projection flush waits on the lock holding one of the app's own pool connections; a pool already at its limit then loses a connection trading calls need. ⚠️ **Corrected (Langston): the over-5-second count does NOT measure saturation by itself.** Seven rows in 45 days carry `open` of 8 or more against `max` 10, six at 10, four with callers queued (`waiting` 3, 6, 7, 8), and all seven report `waitsOver5s` = 0 (worst waits 1,089-1,561 ms). The alert's own body says a high `open` with few waits is a PIN and many short waits a FLAP; a pinned pool is the harm, and only an occupancy reading sees it. **r3 rule, read at 14:41:00Z. NO-GO if any of:** **(i)** a row on that key is OPEN at 14:41:00Z (its own self-clear rule: a wait over 1 s in about the last 10 covered minutes); **(ii)** any row on that key whose coverage overlaps [14:11:00Z, 14:41:00Z] has `metadata.waitsOver5s` > 0. Coverage runs from the start of the row's MINT window (its first recorded `fromWallMs`) to its `last_at`, because the fold overwrites `fromWallMs`/`toWallMs` with the latest firing window (`db-pool-alerts.ts:389`; `toWallMs` = `last_at` in 443 of 443 rows) while the counts are a running maximum over all firing windows (`:387-388`), so a zero is conclusive over the whole span. The tier stays at 5 s: a 1 s tier refuses on the mere existence of a row, since three waits over 1 s in five minutes is the row's own firing condition (`WAIT_OVER_1S_FIRE_AT = 3`, `:54`), which is r1 again; and (i) already carries the 1 s tier as a now-condition. **(iii)** the pool is occupied at 8 or more of its `max` 10, or any caller is queued. ⛔ **Instrument:** the app's own `[B-DB-POOL-GUARD][POOL_MINUTE_V2] pool=dawntrader_main` line in `/var/log/dawntrader/error.log` (it is a `console.error`, never in `out.log`), taking the latest flush at or before 14:41:00Z; read `open` (checked-out connections, `db-pool-instrument.ts:194`/`:248`) and `waiting`. ⚠️ **Limit:** `open` and `waiting` are instantaneous at the flush, one sample on a 60 s interval, so a pool pinned for 55 s and free at the flush reads `open=1`; leg (v) covers that minute. That line must be stamped at or after 14:40:00Z or the read is blind and the date is NO-GO. NOT the alert row (its `open`/`waiting` is one latest-flush gauge folded forward, Langston), and NOT the database's session list (it counts the pool's idle connections too: `postgres` idle 10 on every Dec 23 read, and `total` = 10 in the live minute line, so a session count reads 10 every day). Live control, 2026-12-23 16:40:28Z: `open=1 total=10 idle=9 waiting=0`, 1,001 such lines in the current `error.log`. Measured cost of (iii): 0 of 18 weekdays, 1 of 24 days (Sun Dec 20, row `38bf018f`, `open=10 waiting=6`, worst wait 1,200 ms, already failing (i)). **(v) minute accumulators (Langston's addition, confirmation ruling):** read BOTH the 14:40 and the 14:41 `pool=dawntrader_main` flush lines and NO-GO if either shows `wait_gt_5000ms` > 0. Same 5 s tier as (ii), same line as (iii), no new instrument. It removes (ii)'s dependence on the alert's mint latency: Nov 30's row minted 28 s after the read time, so a 5 s wait inside [14:40, 14:41) can be invisible to (ii) at 14:41:00Z and visible on the minute line at once. **(iv) restart re-pin:** the 14:41:00Z build/pid/restart re-pin must show no app restart since 14:11:00Z, because the counts are per process and restart at a restart, which would make (ii)'s zero vacuous (Langston). NO-GO means no lock, next date, as with (a). **In-run rule:** after the run, enumerate the rows on that key with `triggers_at` in [D 14:41:00Z, D 15:25:00Z], and the rows whose coverage overlaps it, where D0, the hold and the D4 sample sit. If any carries `waitsOver5s` > 0, the run is VOID. A row there with no wait over 5 s is recorded and does not void. This leg grades the near-daily 14:56-14:58Z cluster (9 of 17 days), which no look-back can see. There is no mid-hold abort: `dt_reader` cannot terminate a backend, and the 300 s `dt-sql` kill costs the `ambiguous` lock and a CC-INFRA page (§5.5(c)). The hold is bounded at 270 s on nine keys. **Measured, whole staging alert file, 2026-12-23 16:2xZ, 443 rows on the key since Nov 8, re-derived by Langston:** under (i)+(ii), 0 of 18 weekdays Nov 30 to Dec 23 fail; only Sat 19 and Sun 20 fail, on (i). The worst wait in any look-back-overlapping row across the 24 days is 1,992 ms (Dec 17). Weekday NO-GO by look-back length is 0 min 0/18, 5 min 1/18, 10 min 1/18, 15 min 2/18, 20 min 3/18, 30 min 4/18: length is not the variable, and (i) is the shorter look-back taken to its limit. **The one saturation episode in the span** is one 5-minute window inside row `9d15ed7c`'s fold span, Mon Nov 30 14:46:28Z to 14:58:28Z (161 waits over 5 s, longest 11,512 ms), minted 28 s after the read time; its look-back was clean under r1, r2 and r3 alike, so no look-back predicts it. **Where the risk moved, so §6 does not record the chain as free:** the preflight now burns 0 of 18 weekdays, but the in-run VOID inherits the risk: Nov 30 overlaps the hold, so 1 of 18 weekdays in the span would have voided in-run. That is the right place for it (a voided run yields evidence; a skipped date yields none), but it is about 1 in 18, not zero. **Residuals, stated and not priced:** (1) a saturation onset inside [14:41, 14:45) that (i) and (iii) cannot see; the in-run VOID bounds it. (2) n = 2, not a rate: two of the eight over-5 s episodes in 45 days minted at 11-27T14:46:29Z and 11-30T14:46:28Z, one second apart on the clock, both with worst site `sql:with:xstock_spot_ticker_snap`, both inside what would be the hold; it is the only clustering in the corpus. 427 of the 443 rows name that xStock price-snapshot query as the worst-wait site: the drill locks the bar projection, but the pool pressure is the snapshot read (dispositioned 2026-12-23 ~11:0xZ: `#1239`'s carried reopen condition fired and Langston ruled CC-A's look RECORD AND TRIPWIRE, NO WORK, worst wait Dec 9-23 3,458 ms against the 10 s acquire bound, `wait_gt_5000ms` and `acquire_timeouts` zero every day; the tripwire is a day's `db-pool-wait` count above the Dec 19-22 band of 30-53, or any nonzero `wait_gt_5000ms`/`acquire_timeouts` on the main-pool line, and a trip is a Kyle scope decision via PM. `#1239` itself reads closed and row 119's scope takes no code for `#1037` amendment 8, so this ruling is the home). In the 14:44-15:30Z window, waits of 1.1-2.5 s appear on drill and non-drill days alike (Dec 8, 9, 10, 17, 21, 22; Dec 23 drill 1,551 ms), so they are background at the US open, not a drill effect.

**(c) What the holiday exemption waives (Langston item 1):** PM's KD-262 amendment waives **only the calendar rule** that bars an xStock drill before 14:45Z on Dec 28 and Jan 4. It covers the drill and its 14:35Z preflight. **It waives no drill gate.** D0, the NO-GO test (a), the pool gate (b) and its in-run VOID rule, the `ENTRY_GATE_EVIDENCE_WINDOWS_UTC` read-back, the build/pid/restart re-pin and the 15:30Z hard stop all apply on every date.

**(d) Gap question (PM item 5), settled by Langston's own measurement (1585325344309776438):** the hold refuses nothing below the bound. On Dec 23, minutes 14:45-14:48 have zero admission rows. Then 14:49 carries 3 rows and 41,556 frames, against 12 rows a minute on the other full minutes, and `admitted_at` has zero nulls. ⇒ **No bar was lost.** The cost of a void hold is about 4.5 minutes of displaced admission timing, with no instrument able to place those frames at arrival. §5.1's "creates a counted archive gap" applies only when the bound is reached and frames are refused.

**(e) D3 hold, filed before Dec 28 (Langston condition 4 and his 15:54Z mechanics):** the register row's `disturbs` and `until_event` carry it from the 15:5xZ amend, pushed. `dt-deploy` reads the register at the branch head, last-wins, so the hold binds now and not after a pass. **How the tally is produced:** `[B-XSTOCK-INTAKE-SELF-RECOVERY][INTAKE-TALLY]` is a `console.log` inside the writer's shutdown drain (`ohlc-batch-writer.ts:1242` at both `bf656884c` and `cb572666b`). It runs on any graceful stop, a `dt-deploy` or a `pm2 restart`, before the handoff proof that can throw, and it lands in **`/var/log/dawntrader/out.log`** (where pm2 points the app; the pm2 default out log has been 0 B since 2026-06-26, so reading it would give a false zero; Langston). ⇒ **After a run that is not VOID, the next planned restart IS the D3 read.** PM may let ONE waiting deploy be that restart. CC-C reads the line from `/var/log/dawntrader/out.log` the same day. A crash, an ungraceful kill, or a second restart before that read voids D3.

## 6. Drill run · Wed 2026-12-23 · result: VOID (§5.3 first bullet — the bound was never reached)

All times UTC, all on staging, build `bf656884c`, pm2 restart count 730 before and after (pid 1798845 throughout). Scripts at `eb49626be` (`Change Lists/KD183_DRILL/`), copied to `/root/kd183/` with matching sha256.

**Preflight 14:35:04 and re-read 14:40:57:** no deploy lock; `dt-sql` unlocked; load 0.88, 2,203 MB free, disk 51%; `db-pool-wait:dawntrader_main` 440 rows, 0 non-resolved (latest `534b3093`, resolved 14:24:28). Gate passed.

**D0 — PASS (all four), 14:41:03 → 14:41:49.** Own-row control true on both `QQQ/USD` keys (k=+1 label 14:27, k=0 label 14:26). A waiter (pid 906223) on the k=0 key from 14:41:19, payload index 1; another (906264) from 14:41:44. One `xstock_spot PROJECTION TIMEOUT` line at 14:41:39 (20,211 ms, 18 rows retained, buffer 136). After COMMIT at 14:41:49.30 the first new row landed at 14:41:54.49 (QQQ label 14:26), 5 s later; 82 rows after commit by 14:42:20.

**Hold — launched off the box clock at 14:44:58.93; lock TAKEN at 14:44:59.39, inside the registered band [14:44:50, 14:45:10].** All nine keys granted; own-row control true on all nine (`AAPL/USD`, `QQQ/USD`, `SPY/USD` × labels 14:28/14:29/14:30). The xStock writer waited on `SPY/USD` k=0 (payload index 27) in 7 of 9 reads. COMMIT 14:49:30.01, exit 0 at 14:49:30.04 (hold 270.6 s).
- 11 `PROJECTION TIMEOUT` lines between 14:45:19 and 14:49:29, all the same flushId `a8491a03…`, 71 rows retained each time. Buffer at each: 9,397 · 13,221 · 16,806 · 20,155 · 22,863 · 25,768 · 28,632 · 31,251 · 33,801 · 36,209 · **38,665 at 14:49:29**.
- Writer counter `acceptedInputFrames`: 32,748,040 at 14:44:54 → 32,787,245 at 14:49:35 = **39,205 frames in ~281 s**.
- **`[REFUSING]` 0 · `[EPISODE-CLOSED]` 0 · `FAIL-STOP` 0 · fail-stop or stuck-flush alert rows since the lock: 0.** The stuck-flush alert (12 attempts) was not reached at 11.
- After release: the 71 retained rows wrote at 14:49:35, then 1,820 at 14:49:52 and steady flushes after. First `captured_at` after release 14:49:34.58; 2,172 rows by 14:50:14. D4 read at 14:50:14: duplicate keys 0, null `winning_revision_id` 0.

**D4 30-minute sample, read 15:19:35:** 13,079 rows with `captured_at` after the release (14:49:34.58 → 15:19:36.23), 467 symbols, null `winning_revision_id` 0; duplicate `(symbol, interval_begin)` keys from label 14:20 on: 0 (impossible by the UNIQUE constraint, so this leg confirms the writer kept writing rather than proving no double-write).

**Like-for-like volume (same object as the model's table, `accepted_input_frames`).** Today's admissions were held back by the drill, so `admitted_at` cannot place today's frames; the writer's own counter is the same quantity: **39,205 frames in ~281 s**. The same 270 s on `admitted_at`, every trading day Dec 8–22: 50,583 · 55,470 · 56,809 · 57,244 · 64,008 · 66,823 · 69,976 · 79,155 · 67,552 · 73,122 · 57,207 (min 50,583, Dec 8). Whole 15-minute slot from 14:45, admitted: Dec 22 146,949, Dec 23 106,817 (73%). ⇒ a light session, not a fault: the drop runs through the whole open, and 14:15/14:30 slots are lower too (2,178 vs 4,499; 4,267 vs 5,930).

**Pool occupancy at the incumbent (§5.11 condition 1), from the nine READ rows:** `postgres` active 1 / idle 10, `dt_reader` active 1 (the drill session), `authenticator` idle 1, `supabase_admin` active 1 / idle 1 / 2 background — the same in every read. The app pool `max` is 10, so the bound is unchanged.

**Verdict: VOID, not FAIL.** The run shows the old and new code alike (no refusal happened), so D1–D3 have nothing to grade and D5/D6 have no refused frames to measure. ⚠️ **Against the model:** §5.12's band measured 16 of 16 weekdays reaching 50,000 by a 14:45:00 anchor; today reached 38,665 (77% of the bound). Today is the Wednesday before Christmas. The like-for-like count is above.

~~**Next, per the registered chain:** Thu 2026-12-24, same times (early close, normal 09:30 ET open; KD-262 holiday quiet starts 18:00Z, after the window). Register row amended in the same commit as this section.~~ **Superseded 2026-12-23 ~15:55Z:** Thursday is off (PM 1585317754469228554, the first staging release that morning). **The chain is now Mon 2026-12-28 → Mon 2027-01-04 → Tue 2027-01-05**, 14:35-15:25Z each, first non-VOID run ends it, no fourth date (PM 1585320710258294885, 1585323697408053343; Langston 1585320395102355478, 1585323570949525645); register amended the same turn.

**A named prediction, not a measurement (Langston, Step 8):** I predicted Thursday would VOID. Basis: holiday-week thinning, today's whole 14:45 quarter-hour 106,817 frames against Dec 22's 146,949 (73%), the drop running through the whole open. The one same-anchor, same-instrument early-close comparable goes the other way: 11-27 reached 65,099 in the first 270 s (§5.5 C-1). Thursday is not being run, so the prediction is not tested. **Per-second margin (Langston):** today 139.5 frames/s against the band minimum's 187.3 frames/s (50,583 / 270 s), so about 358 s to the 50,000 bound against a 270 s hold. On the terminal rate (the buffer series fell from about 153 to 98 frames/s across the hold) the remaining 11,335 frames would take about 385 s.
