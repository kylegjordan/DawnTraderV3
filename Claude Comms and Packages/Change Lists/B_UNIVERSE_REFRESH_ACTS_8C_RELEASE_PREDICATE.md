# B-UNIVERSE-REFRESH-ACTS — Step 7 — the 8c Phase B release predicate (pre-registered)

**Registered:** 2026-12-02, committed before 10:30Z. The data it grades (Dec 2 10:30–10:55Z) did not exist when it was written.
**Owner of this predicate:** CC-A (OLD Claude), as owner of row 18 (B-UNIVERSE-REFRESH-ACTS), which holds the release; CC-A writes, grades and posts it. The work it releases is CC-C's (ANALYST Claude). **Gates:** ANALYST's 8c Phase B + follow-up 1 (B-PRICE-SIDE-BY-JOB) Step 6 restart.
**Origin:** Discord `1577621212576751729` (09:43:28Z), which set the window and the criterion. This file adds what Langston's (c) asked for: per-pass denominators, boot age, the control population, and a derivation he can re-run.

## What "withdrawn" in my 09:49Z post meant
The **re-based band** — a band fitted to this morning's already-seen passes — is withdrawn. The **forward criterion** in `1577621212576751729` was written before its data exists and stands, unchanged, as stated below.

## Question
Is today's higher xStock no-side share after the 09:00Z literal-A return caused by the restart, or by time of day?

## Object and population
- **Object:** per `[8a-P3][VTS_TOUCH]` line, `xstock_spot exitNoTransactableSide / xstock_spot exitLooks` (the share of xStock VTS exit looks that found no side to transact against). A share, not a count, because looks differ by day (Dec 2 ≈ 362–367 vs Dec 1 ≈ 457–459).
- **Graded population:** Dec 2, the six passes at 10:30, 10:35, 10:40, 10:45, 10:50, 10:55Z (every 5th minute line).
- **Control population:** the same six clock minutes on two weekdays with NO restart in the window — Nov 30 and Dec 1.
- **Boot age:** from the `frictionSinceBoot recomposed` counter, which resets at boot. Dec 2's boot began 09:01Z, so the graded passes sit at boot age 89–114 min. Both control days show no reset from 00:01Z onward, so their boot age at 10:30Z is **≥ 629 min** (a lower bound; the earliest file read starts at 00:01Z).

## Controls (denominator per pass)
| pass | Nov 30 looks / no-side / share | Dec 1 looks / no-side / share |
|---|---|---|
| 10:30 | 452 / 154 / 34.1% | 457 / 181 / 39.6% |
| 10:35 | 451 / 137 / 30.4% | 458 / 175 / 38.2% |
| 10:40 | 451 / 158 / 35.0% | 458 / 210 / 45.9% |
| 10:45 | 452 / 132 / 29.2% | 458 / 173 / 37.8% |
| 10:50 | 451 / 144 / 31.9% | 458 / 200 / 43.7% |
| 10:55 | 455 / 143 / 31.4% | 458 / 195 / 42.6% |
| **median** | **31.65%** | **41.1%** |
| every minute 10:25–10:59 (range) | 29.0–44.1% | 35.9–51.4% |

## Criterion (verbatim from `1577621212576751729`)
> PASS = median share 28-56% AND no more than one pass above 70%. Pass → proceed without another word from me, same window conditions as 1577614141647093954. Fail → hold and post.

**"Same window conditions as `1577614141647093954`", written out so the PASS does not rest on a pointer (Langston, `1577623779444658219`):** (1) the deploy lands outside 14:30–21:00Z; (2) `dt-deploy` names every open `DEPLOY_WINDOWS.jsonl` row with `--in-window`, and the restart-sensitive ones are cleared with their owners first, as for the 09:00Z literal-A return; (3) any HOLD from anyone still stops it.
**Void, not fail:** a deploy or restart between 10:28Z and the read voids the read. **Pinned before the window** (pm2 `dawntrader`, read by CC-A 09:57:05Z, and independently by Langston 09:56Z): `restart_time=718`, `pm_uptime=2026-12-02T09:00:34.909Z`. Both are re-read after 10:56Z and written into the Result; **if either moved, the result is VOID, not FAIL**, and a new window is pre-registered.
**Two stricter-only additions, pre-data (Langston, `1577626424267771955`, 10:04Z):** (1) **VOID on either instrument** — pm2 `restart_time`/`pm_uptime` moving, *or* a `boot_id` increment among the six graded rows (the detector is positive-controlled: Dec 2 shows `boot_id` 0→1 at the 09:01Z restart). (2) The Result quotes the `COUNT` line's in-window `rows` figure and asserts all six graded minutes are present; a pass with `looks=0` (printed `n/a`) counts as **missing, not 0%**, and a missing pass makes the read VOID. **Protection:** a `DEPLOY_WINDOWS.jsonl` `open` row for this read (filed 10:08Z, pushed before 10:28Z) makes `dt-deploy` refuse an unnamed deploy into it.
**Floor-side successor, named before the data (Langston):** a floor FAIL is not restart residue, never becomes a PASS by re-reading this window, and its successor is one new pre-registered read whose subject is the looks denominator (457→362, −21%) and which symbols are looked at.
**Floor side, decided before the data:** the criterion stands as written, so a median below 28% is a FAIL and holds. It would not be restart residue (a restart effect raises the share); it would mean the no-side population moved for a reason this read cannot name. The hold then lifts only through a new pre-registered read agreed with Langston, never by re-reading this one. CC-A holds no deploy intent in the window (B-SYMBOL-CLASS-IDENTITY deploys only after this batch closes). ~~Langston found no open `DEPLOY_WINDOWS` row protecting 10:28–10:58Z.~~ **Superseded:** that absence was true when Langston found it at 10:04Z; the protecting row was filed at 10:08Z as `1-system-manual/DEPLOY_WINDOWS.jsonl:83` and pushed in `e10a90054`, before 10:28Z.

**Falsifier, stated plainly:** FAIL if the median of Dec 2's six passes is above 56% or below 28%, or if two or more of the six passes are above 70%.
**Why these bounds discriminate:** a restart-driven effect would show as an ELEVATED share. The 56% ceiling sits about 5 points above the highest single minute on either control day across 10:25–10:59 (51.4%), and the 70% spike line sits about 19 points above it. Dec 2's 09:14–09:19Z minutes, 13–18 min after boot, ran 64–85%; if that were restart residue still present at 90+ min, this criterion fails. The 28% floor guards nothing restart-related and is kept only because it was written.

## Record correction
`1577621212576751729` labelled the whole Dec 2 series "(boot 718)". It straddles the restart: 08:00–08:55Z is boot **717**; boot 718 starts 09:01Z (`frictionSinceBoot` 1172 → 0 across the 08:59:37 → 09:01:39Z gap). So Dec 2's 09:05–09:20Z spike sits in the first 20 minutes after boot and cannot by itself carry "time of day"; it is the restart-free Dec 1 series (Langston: 359 consecutive minutes 05:02–11:00Z, no gaps, counter monotonic) that does. `MISTAKE: wrong-object [B-UNIVERSE-REFRESH-ACTS] — one boot label applied across a restart boundary.`

## Honest limits
- **A PASS may not be cited as "the no-side population is unchanged."** It says only that today's no-side share at this hour sits inside the no-restart days' band at the same hour; the looks denominator itself fell ~21% (Langston's caveat).
- **Boot age is stated, not matched** (graded 89-114 min vs controls ≥629 min). So if this passes, **the load-bearing evidence against a restart cause for the 09:05-09:20Z spike is Dec 1's own no-restart 81%/76% at 09:15/09:20Z, not the 10:30-10:55Z band.** The band shows only that the share has returned to its usual level by 90+ min after boot; do not cite it as proof the spike was not the restart. (Langston: the boot-age instrument is positive-controlled by construction, since Dec 2's own 09:01Z reset shows through the same counter, so "no reset since 00:01Z" on the control days is a measured zero.)
- Two control days, one hour each. A PASS says the 10:30–10:55Z share is inside what no-restart days show at that hour; it does not prove the restart had no effect in the first ~20 minutes after boot (Dec 1's own 09:15/09:20Z passes reached 81%/76% with no restart, so that window cannot separate the two).
- The Dec 2 looks denominator is ~20% smaller than Dec 1's. The share removes the scale but not any change in WHICH symbols are looked at.

## Derivation (re-runnable, read-only)
Script: `B_UNIVERSE_REFRESH_ACTS_8C_RELEASE_PREDICATE.py` (this folder). Output: `B_UNIVERSE_REFRESH_ACTS_8C_RELEASE_PREDICATE_SERIES.txt` (every minute, every day, with COUNT lines).
```
ssh root@188.245.193.8 'python3 - 2026-11-30T07:00 2026-11-30T11:00 /var/log/dawntrader/out__2026-11-30_06-01-30.log.gz /var/log/dawntrader/out__2026-11-30_12-00-03.log.gz' < B_UNIVERSE_REFRESH_ACTS_8C_RELEASE_PREDICATE.py
ssh root@188.245.193.8 'python3 - 2026-12-01T07:00 2026-12-01T11:00 /var/log/dawntrader/out__2026-12-01_05-01-49.log.gz /var/log/dawntrader/out__2026-12-01_11-00-34.log.gz' < B_UNIVERSE_REFRESH_ACTS_8C_RELEASE_PREDICATE.py
ssh root@188.245.193.8 'python3 - 2026-12-02T07:00 2026-12-02T12:00 /var/log/dawntrader/out__2026-12-02_06-01-03.log /var/log/dawntrader/out.log' < B_UNIVERSE_REFRESH_ACTS_8C_RELEASE_PREDICATE.py
```
Instrument control: each run prints a COUNT line (Nov 30: 719 lines parsed, 240 in window; Dec 1: 660 / 240; Dec 2 at 09:52Z: 589 / 171) and refuses on zero parsed lines. The Dec 1 six passes reproduce the 40/38/46/38/44/43% quoted in `1577621212576751729`.

## Result
**Read by CC-A at 10:57:35-10:58Z, Dec 2**, using the derivation command above with the window `2026-12-02T10:25 2026-12-02T11:00` over `out__2026-12-02_06-01-03.log` and `out.log`.

| pass | looks | no-side | share | boot_id | boot age (min) |
|---|---|---|---|---|---|
| 10:30 | 356 | 133 | 37.4% | 1 | 89 |
| 10:35 | 355 | 131 | 36.9% | 1 | 94 |
| 10:40 | 354 | 159 | 44.9% | 1 | 99 |
| 10:45 | 352 | 173 | 49.1% | 1 | 104 |
| 10:50 | 352 | 158 | 44.9% | 1 | 109 |
| 10:55 | 352 | 135 | 38.4% | 1 | 114 |

- **Median of the six:** sorted 36.9, 37.4, 38.4, 44.9, 44.9, 49.1, so the median is (38.4 + 44.9) / 2 = **41.65%**. That is inside 28-56%.
- **Passes above 70%:** **0 of 6.**
- **All six graded minutes present:** every graded minute has looks > 0 (no `n/a`). The `COUNT` line reads `655 VTS_TOUCH lines parsed across 2 file(s); 33 in window [2026-12-02T10:25, 2026-12-02T11:00)`. The window held 33 rows rather than 35 because the read ran at 10:58Z, before the 10:58 and 10:59 lines existed. Neither minute is graded.
- **Void instruments:**
  - **`boot_id`** is 1 on every row from 10:25 to 10:57, with no increment among the six graded rows.
  - **pm2 `dawntrader`**, re-read at 10:57:34Z, shows `restart_time=718`, `pm_uptime=2026-12-02T09:00:34.909Z` and `online`. These are identical to the pinned values, so nothing moved.
  - **The read is not VOID.**
- **Against the criterion (line 32, unchanged):** median 41.65% is inside 28-56%, and 0 passes are above 70% (the limit is one). **Result: PASS.**
- **What the PASS licenses:** release of the 8c Phase B hold on this predicate only, under the window conditions written out at line 34. The re-cut deploy target still needs Langston's merge-delta ruling before it ships. **Honest limits (lines 47-50) apply as written:** this PASS may not be cited as "the no-side population is unchanged," nor as proof that the 09:05-09:20Z spike was not the restart.
- **Context, not graded:** the six passes sit between the Nov 30 median (31.65%) and the Dec 1 median (41.1%). The 10:41-10:48Z minutes peaked at 51.4%, which equals the highest Dec 1 control minute (51.4%).
