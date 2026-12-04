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

### 2c. Bars land, at normal counts, across the restart (objectives 3/5 healthy path)
- Object: `xstock_spot_ohlc_1m`, population = rows per UTC minute 04:55–05:29 on Dec 4 vs the same minutes on Dec 3 and Dec 2.
- Kraken delivers an xStock 1-minute bar ~16 min after its interval (measured p50 958 s), so a minute reads 0 until its delivery lag has passed — a zero inside the lag is not a gap.
- Read at 05:29Z: every minute 04:55–05:13 is at or above the Dec 2/3 count (05:10–05:13 = 48/48/62/67 vs Dec 3 47/53/38/54); 05:14 onward still inside the lag.
- **§2c-ii, re-read at 05:41:29Z:** every minute 04:55–05:25 is filled, at or above the Dec 2/3 counts — including the restart minutes 05:17/05:18/05:19 = 59/71/59 (Dec 3: 48/57/53 · Dec 2: 45/49/56). 05:26 = 31 and 05:27+ = 0 are inside the delivery lag at read time. **No minute lost across the restart.**
- Command: `ssh root@188.245.193.8 dt-sql < kd183_s7.sql` (the SQL is inlined in §4).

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
| 3 | nothing lost | healthy path shown (§2c); refusal-path accounting = C-10 drill |
| 4 | nothing double-written | 0 duplicate keys since 04:55Z (§2d) |
| 5 | ticker lane stays live | ticker scanned rising, 0 skipped (§2f) |
| 6 | a real gap stays visible to the continuity check | unit-tested; no gap occurred to observe |
| 7 | SIM + System Manual state the recovery contract | Step 10 |

## 4. SQL used (§2c/§2d)
See `kd183_s7.sql` text inlined below.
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
