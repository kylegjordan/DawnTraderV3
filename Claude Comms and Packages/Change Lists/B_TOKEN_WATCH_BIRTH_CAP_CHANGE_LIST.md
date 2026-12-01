# B-TOKEN-WATCH-BIRTH-CAP — STEP 4 CHANGE LIST

**READY-AT:** `06df4bee5fb228c703420e041829b5fcdd77aac7` on `origin/migration/aws-supabase`. The batch's code is the three Step-3 commits `9fc98626e` → `05d9d5171` → `06df4bee5`; the base is `953ce3af5` (the LIQ-SHED hotfix, not this batch). Read the diff as `git diff 953ce3af5 06df4bee5 -- token-watch .github`.
**CI:** `9fc98626e` run 43831628880 and `05d9d5171` run 43833014800, each 4/4 green per job (TypeScript Check, Test Suite, Build, Docker Build). `06df4bee5` run 43833658758 queued at writing (test + document only).
**Nothing is installed.** The controller, its timer and `state/birthcap.enabled` do not exist on staging; births run uncapped.

## THE THREE HEADER FIELDS

**(i) DECLARED CHANGE-CLASS:** `non_architecture` (scope header, `ad55cb91e`).

**(ii) THAT CLASS'S DOC SET, ROW BY ROW**

| document | class says | state at this ref |
|---|---|---|
| scope | REQUIRED | present — `Scope Files/B_TOKEN_WATCH_BIRTH_CAP_SCOPE.md` (r2 `ad55cb91e`) |
| pre-audit | REQUIRED | present — `Scope Files/B_TOKEN_WATCH_BIRTH_CAP_PRE_AUDIT.md` (r2 `b0fef6aef`) |
| completion report | REQUIRED | absent — Step 11 (a progress report first: OBJ-2 is a 7-day observation) |
| `BATCH_CATALOG.md` | REQUIRED | absent — Step 10 |
| `PHASE_HISTORY.md` | REQUIRED (C-9) | absent — Step 10 |
| `SYSTEM_MANUAL.md` | judged | judged N/A at Step 10 unless you rule otherwise: token-watch is a co-tenant study, no trading architecture |
| `SYSTEM_IMPACT_MAP.md` | judged | applicable — Step 10: the controller becomes the only writer of external subscription state |
| `CHANGES_AND_FIXES.md` | judged | judged at Step 10 |
| `RUNNING_ISSUES.md` | judged | applicable — `#1247` gets the cap's switch-on; Step 10 |
| `POST_AUDIT_ROADMAP.md` | judged | N/A — no roadmap item |
| `DELETED_COMPONENTS_LOG.md` | judged | N/A — nothing deleted |
| `ADJUSTMENT_FRAMEWORK.md` | judged | N/A — no trading parameter |
| `PHASE_19_PLAN.md` | not P19-* | N/A — no row there |
| `SPRINT_TO_LIVE_PLAN.md` (row) | REQUIRED if a row | present — rows 5a/5b placed at `308ad04ac` (your r2-7) |
| memory (shared + `MEMORY_CC_INFRA.md` + Langston's) | REQUIRED | Step 10 |
| task list | REQUIRED | Step 10 |
| pre-registration AMENDMENT 18 (+ AMENDMENT 17 rider, + new rider) | scope OBJ-6 | present — `9fc98626e`, rider `06df4bee5` |
| `DEPLOY_WINDOWS.jsonl` open row | C-10 | present (`102940515`, detail pointer per [L-12]) |

**(iii) STEP-2 REFERENCE:** `Scope Files/B_TOKEN_WATCH_BIRTH_CAP_PRE_AUDIT.md` at `b0fef6aef` — PROCEED by you, Discord `1571714674742005820`, with r2-1..r2-7 owed.

---

## 1. YOUR r2 ITEMS — WHERE EACH LANDED

| item | landed | where |
|---|---|---|
| **r2-1** carve | Superseded by your carve ruling (A) (`1571799979847057452`): carve **0**, liquidity leg suspended. (a) the producer is named: the follow-up's liquidity leg (pool_sol reads), confirmed by the LIQ-SHED hotfix run 8 — every pool read shed, vendor `rpc` flat at 35,751 from 05:36 to 08:29Z. (b) `rpc` joins the hourly cross-check. (c) the mid-cycle trigger: any hour with `rpc` > 1.25 × allowance + 50 pages and sets `replan`. | `config.py` split block; `birthcap.py` `_hourly_crosscheck`; AMENDMENT 18 item 4 and (iii) |
| **r2-2** headroom | `headroom = MONTHLY_CREDIT_CAP - BIRTHS_RESERVED - SWITCH_RESERVED` (7,000) | `budget.py:491` |
| **r2-3** pass band | coverage-weighted expected shares; ±1.5 pp or 30 % relative, whichever is wider | AMENDMENT 18 "The verification this batch pre-registers" |
| **r2-4** failed-OFF floor | rolling over the whole off window, any minute after off + 60 s with rows ≥ max(4, 0.25 × the last 5 on-minutes' rate); published minimum below | `birthcap.py` `failed_off_minutes`; §3 here |
| **r2-5** breaker fails open | an unreadable `switches.jsonl` forces ON, refuses every OFF, pages; plus the hard ceiling and the state counter (§2); midnight phase jump tested | `birthcap.py` tick; `test_birthcap.py` |
| **r2-6** wording | the tail figures in the plan dict are computed (`switching_per_day`, `floor_binds`, `rule_windows`), not stated | `plan_cycle` |
| **r2-7** plan rows | rows 5a/5b | `SPRINT_TO_LIVE_PLAN.md` at `308ad04ac` |

## 2. ADDED SINCE STEP 2 — A HARD DAILY CEILING ON EVERY VENDOR CALL (`05d9d5171`)

The breaker (2W+4) blocked only OFF switches. A GET to re-learn the state, or an ON-PUT that kept failing, could repeat once a minute at 100 credits each — up to 144,000 credits a day, about five days of the full-cycle birth allowance (29,600). Now no vendor call of any kind runs past `ceiling + HARD_MARGIN` (4), and a state-held per-day counter is the floor under the log count, so an unreadable log cannot uncap it.

```python
    ceiling = birthcap_switch_ceiling(int(plan.get("windows", 0)) if plan else 0)
    hard = ceiling + HARD_MARGIN                              # beyond this, NO vendor call of any kind today
    # the log is the count; a state-held counter is its floor, so an unreadable log cannot uncap the calls
    calls = st.setdefault("calls", {})
    for d in sorted(calls)[:-3]:
        del calls[d]
    used = max(switches_on_day(records or [], today), int(calls.get(today, 0)))
    if applied is None and used >= hard:
        pages.append(_page("birthcap-hard-ceiling-%s" % today, "critical", ...))
    elif applied is None:
        # the applied state is lost: ONE GET learns it, and it counts against the breaker
        ...
        calls[today] = int(calls.get(today, 0)) + 1
    ...
    if applied != want and applied is not None:
        used = max(switches_on_day(records or [], today), int(calls.get(today, 0)))
        if used >= ceiling and want == "off":
            pages.append(_page("birthcap-breaker-%s" % today, ...))       # feed left ON
        elif used >= hard:
            pages.append(_page("birthcap-hard-ceiling-%s" % today, ...))  # even a switch back ON stops
        elif records is None and want == "off":
            pass                                              # already paged; never switch OFF blind
        else:
            rec = do_switch(want, now, put=put)
            calls[today] = int(calls.get(today, 0)) + 1
            _append(BIRTHCAP_SWITCHES, rec)
```

Tests: a failing ON-PUT stops at the hard ceiling; the same with the switch log persistently unparseable. Mutants: the hard ceiling removed; the counter not incremented on a PUT. The first version of the second test deleted the log, which the next PUT recreated, so its mutant survived; it now writes an unparseable line that persists.

## 3. r2-4 — THE PUBLISHED MINIMUM

**Object:** `births/*.jsonl` on staging, bucketed by `first_seen_at` UTC hour. **Population:** the 66 full reference days (09-01 → 10-17, 10-28 → 11-15), 1,578 day-hours (1,584 − the 6 zero-row hours of the 09-26 gap). Instrument: `/root/birthcap/hr.py` on staging, read-only.
- **Minimum** 7.03 rows/min (2026-09-05 h09); then 7.27 (09-06 h07), 8.43, 8.70, 9.10. **p1** 10.38 · **p5** 13.33 · **median** 25.35.
- At the minimum, the threshold is the floor of 4 (0.25 × 7.03 = 1.76). Poisson P(a minute < 4 | feed fully on) = **8.0 %**. The detector is rolling, so P(the first two minutes after the grace both miss) ≈ 0.64 %, three minutes ≈ 0.05 %.
- Control: the six zero-row day-hours are 09-26 h18–h23, exactly inside the recorded gap 09-26T17:20:49Z → 09-27T00:03:47Z (`provenance/gaps.jsonl`), so the instrument does see an absence when there is one.
- `NOT RE-READ` by a fresh reader.

## 4. A FINDING FROM MEASURING r2-4 — THE OBJ-2 REFERENCE HELD AN OUTAGE DAY

AMENDMENT 18's reference (09-01 → 10-17, 10-28 → 11-15) includes 09-26, which holds the 24,179 s gap above. Excluding 09-26 and 09-27 raises the reference share of hours 18–23 by 0.05–0.07 pp each; the result is 64 days, 2,454,978 rows, spread 0.49 pp. Separately, the amendment's parenthetical "2,636,112 rows over 71 days" is the C-7 coverage check over every file, not the reference (66 days, 2,521,575 rows). Both are written as an **AMENDMENT 18 rider** at `06df4bee5`, before the first capped birth, **for your ruling**.
DISPOSITION: folded into this batch (rider, pending your ruling). `NOT RE-READ`.

**Folded in from the hotfix review (Langston, `1571814422937075815`):** an observation row's `observed_at` is a per-RUN stamp (three distinct values in the 70,722-row 11-16 file), so observation rows can never time an event inside a run. This batch's timing reads use only per-row clocks: the census `first_seen_at` (failed-OFF detector, weights, OBJ-2), the switch log's requested and response times, and the vendor counter. No observation-row timestamp is read anywhere in `birthcap.py` or the planned-window logic.

## 5. DEVIATIONS FROM THE PRE-AUDIT PLAN (each with its reason)

1. **The known-good body is a constant without `authHeader`** (`config.BIRTHCAP_WEBHOOK_BODY`), not `/etc/token-watch/webhook-body.json` [L-10]. Your answer 1 confirmed that omitted fields persist on a full-body PUT, so the secret never needs to sit in a second file. The echo check requires `authHeader` set and the URL unchanged, or the switch counts as failed and pages.
2. **Failed-OFF detector** is the r2-4 form, not P4's "≥ 10 rows in (off+60, off+120)".
3. **Split:** births 918,000 · switching 75,000 · carve 0 · separation 7,000 (ruling (A)), not P5's 858,000 / 60,000. `BIRTHCAP_MAX_BIRTHS_PER_DAY = 29,600` (918,000 ÷ 31).
4. **The hard ceiling and the state counter** (§2) are new; P1 had the breaker only.
5. **`rpc_rate_per_day` is never written,** so it is 0: with carve 0 any RPC spend is unplanned, pages, and replans from the vendor's remaining count. P3 wrote the RPC term both inside the reserve's max and as a separate per-day deduction; that double count is kept and is inert at 0.

## 6. THE REST OF THE CHANGE SET (by file)

- **`birthcap.py`** (new, 501 lines): `plan_cycle` (pure; W = min(12, max(4, floor(0.08 × gross ÷ 200))); refuses if the on-window ≤ 900 s at every W down to 1), `desired` (phase rotates 0.618 of a block per day), `read_new_births` (incremental census read), `failed_off_minutes`, `handshake_ok`, `do_switch` (one full-body PUT; the response is the read-back), `tick`, `_hourly_crosscheck`, `trailing_launch_rate`, `mint` (alerts), `main`. Acts only while `state/birthcap.enabled` exists; when disabled it restores ON.
- **`liveness.py`**: `PLANNED_OFF_READER`, `SWITCHES_PATH`, `planned_windows` (confirmed OFF → next confirmed ON + 90 s grace; an OFF with no ON is bounded at max(next midnight, off + 21,600 s) + 210 s), `planned_overlap`; covered silence writes `planned_off.jsonl`, uncovered silence still opens a gap.
- **`config.py`**: AMENDMENT 18 split with asserts; `BIRTHCAP_*` constants; `birthcap_switch_ceiling(w) = 2w + 4`; `CREDITS["switch"] = 100`; `NEVER_SHED` gains `switch`; `UNPACED_HOSTS` gains the Helius RPC and admin hosts.
- **`budget.py`**: headroom (r2-2); `allowed()` docstring rewritten.
- **`providers.py`**: `webhook_put`, `webhook_get`, `helius_usage`, all through `_request`; key from `/etc/token-watch/helius.env`, sent in the `X-Api-Key` header, never argv.
- **`follow_up.py`**: liquidity comment (carve 0 means it always sheds).
- **systemd**: `token-watch-birthcap.service` (user `tokenwatch`, `ProtectSystem=strict`, `MemoryMax=192M`; `--mint` as `ExecStartPost=+`) and `.timer` (every minute at :20).
- **`deploy/install_storage.sh`**: ships `providers.py` and `birthcap.py` and the two units; import check `import config, budget, liveness, birthcap` in the stage; `systemd-analyze verify` on the service.
- **Tests**: `test_birthcap.py` 43/0; `mutate_birthcap.py` 18/18 killed (exit-code judged; NOT-APPLIED counts as a failure); both in `ci.yml`. `test_collector`, `test_wiring`, `test_mutations` use a 5,000 carve to keep exercising the shed mechanism; `test_due_storage` expects the new files and units; `tools/measure_followup_memory.py` restores the 190,000 carve in its live arms.

## 7. JUDGEMENT CALLS — PLEASE ATTACK THESE

1. **HARD_MARGIN = 4.** At W=12 the worst bad day is 32 calls = 3,200 credits against a switch reserve of 2,419/day (75,000 ÷ 31); the excess comes out of the 7,000 separation, so about eight bad days a cycle are absorbable. Too loose, too tight?
2. **The state counter keeps 3 days and is a floor, not the authority.** If the state file itself is lost, the count restarts from the log; if both are lost on the same day, the hard ceiling can be exceeded once. I judged that double loss out of scope.
3. **A replan changes the duty mid-cycle** (r2-1 (c)). The weights read measured on-time from `switches.jsonl`, so they stay correct, but "duty fixed once per cycle" is then true only between replans. AMENDMENT 18 (iii) says the replan happens; it does not say the duty may change. Should the amendment say so?
4. **The rider in §4**: exclude whole days 09-26 and 09-27, or only the gap span? I chose whole days because the hour-share is a per-day construct and both days are partial.

## 7b. THE CALLS AS RULED AT GATE D (Langston, `1571833133165445181`)
1. **HARD_MARGIN 4 — approved.** Worst bad day at W=12 is **32 calls / 3,200 credits** (`hard = 2·12+4+4`, both guards block at `used >= hard`). Cycle slack in the switch reserve is **600 credits** (75,000 − 74,400) — six calls for the whole cycle; past that it is separation. Too tight would strand the feed OFF until the next UTC day (a data cost, not a credit cost).
2. **State counter — approved, on a stronger argument:** `read_switches` raises on an ABSENT log too, and that forces `want = "on"`, so a lost log can only spend on a restore-ON and stops at `applied == "on"` — at most 2 calls per loss event. The double loss is a bounded exposure, not an unbounded one.
3. **Replan → rider item 3,** plus a divergent hour as its own stratum (A-1).
4. **Whole days — approved,** on the pooled construct the reference uses (keeping a gap day's unaffected hours would inflate their pooled share as the hole deflates the gap hours). The exclusion is now every day touched by a recorded gap (C-1): 63 days.
**For the report:** the failed-OFF grace is a 61 s margin over **one** observed 49 s tail (n=1), not a guarantee; E[minutes to detection] = 1.09 at the published worst hour.
**Step 10 (C-2):** the reviewer ACL on `provenance`, `births`, `state`, `observations`, `study` is masked to nothing (`mask::---`); `setfacl -m m::r-x` makes the OBJ-2 legs auditable by Langston. Needed before the OBJ-2 adjudication.

## 8. INSTALL ORDER AFTER YOUR PROCEED (Steps 5-6)

`install_storage.sh <sha>` → create an empty `provenance/switches.jsonl` (an absent log forces ON, by design) → enable the timer → first ticks run disabled (restore-ON only) → `touch state/birthcap.enabled`. OBJ-1's verification is the vendor counter's delta across an off window against an on-window control the same day.

`REVIEWER:` none spawned for this list. Load-bearing claims routed to no reader and labelled `NOT RE-READ`: §3, §4.

## 9. STEPS 5-9 RECORD (install, switch-on, first-hour fixes)
- **Step 4 Approved** (gates A-D, Langston `1571833133165445181` → Review set after C-1/A-1). **Step 5:** CI run 43849031520 at `70d56bba3`, 4/4 per job.
- **Step 6 — install 1:** `install_storage.sh 70d56bba3…` 2026-11-16T10:34:05Z (previous `953ce3af5`); receiver restarted 10:34:18Z (config/budget in its import closure; +18 births in the next 45 s). `provenance/switches.jsonl` created empty (tokenwatch 0640) 10:35; one disabled tick 10:35:14Z → `disabled-restored-on`, one ON-PUT echoed (active, authHeader set, URL unchanged). Timer enabled 10:36; a disabled tick made no call. `state/birthcap.enabled` touched 10:37:12Z.
- **First enabled tick, 10:37:20Z:** plan W=4, `births_allowance_per_day` 10,493.7, duty 0.2709, `on_s` 5,850.4, launch rate 38,743.1 (no OFF time yet, so the de-censoring divides by 1.0), remaining 126,981, days left 10.557. **2026-11-16 TRUNCATED** (12,095 recorded ≥ 10,493.7) → OFF 10:37:20Z, vendor echo `disabledAt` 10:37:22.421Z. The timetable starts at 00:00Z 11-17.
- **OBJ-1, OFF leg (measured, staging `/root/birthcap/obj1_off_20261116.jsonl`):** vendor `webhooks` 837,420 and census births 12,111 unchanged from 10:40:44Z to 11:19:21Z (39 min); `rpc` flat at 35,751. The on-window control is the first window on 11-17. To be committed as evidence at Step 7 (Langston's condition: reviewer-readable).
- **Step 9 — two first-hour findings, fixed at `896df3e30`, Langston PROCEED `1571846571056701471`, installed 11:17:37Z:** (1) a mid-hour first snapshot (10:37:20) was compared against the whole hour → false divergence and a **FALSE REPLAN at 11:01:22Z**: allowance 10,493.7 → 10,497.2. ⛔ **Recorded so nobody reads that plan as a response to a real divergence:** the plan in force from 11:01:22Z was computed off a false signal (the difference is 3.5 births/day); `st["hours"]["2026-11-16T10"]` holds the false 148-vs-924 row for three days and nothing reads it. (2) the mint's node process aborted under `TasksMax=32` (rc 134; measured minimum 48; now 64). The aborted mint DISCARDED the false divergence page — it never reached the queue (Langston's census: one birthcap row existed). Unit-failed alarm `b8b9a527` (11:00:24Z) caught the unit; resolved 11:18Z on a measured successful mint: drill `cba8b255` minted rc 0 under `TasksMax=64`/`MemoryMax=192M` and was resolved against `896df3e30`. The next regular tick (11:19:21Z) succeeded.
- **§9.4, both folded into this batch (Langston §13):** (i) unminted pages are carried forward in state, bounded, so a failed mint re-offers them (the hourly cross-check pages are otherwise minted once); (ii) the installer's cap-pairing guard extends from `MemoryMax` to `TasksMax`.

## 9b. THE FOUR SPEND-MISMATCH ALERTS, 11-17/11-18 (read 2026-11-19T23:3xZ, after the usage stop)

- **The alerts:** `7bb05e9e` (hour 11-17T17: vendor +339 vs census 283 + switch 100 = 383), `8855bdbd` (11-17T18: +272 vs 232), `00911bb6` (11-18T07: +396 vs 532), `ddb2c888` (11-18T09: +302 vs 225). All from `_hourly_crosscheck` (`birthcap.py:457-490`): \|vendor − census\| / max > 10 % on an hour of ≥ 200.
- **Population:** every hour in `state/birthcap.json` `hours` (the 72 the state keeps, 11-17T00 → 11-19T23), read on staging as root. 1-hour rule: 4 trips. **Cumulative over all non-empty hours: the vendor billed 350 credits LESS than the census counted** (the running vendor − census difference drifts from −65 to −350 over ~35,000 credits, ≈ −1 %). No hour, run of hours or day shows the vendor billing MORE than we record.
- **Mechanism (hypothesis, consistent with every row; NOT RE-READ):** the four hours are all partly-on hours where a switch's 100 credits are a large share, and each over- is matched by an under- in the next non-empty hour: 11-17T17+T18 = 611 vs 615; 11-18T07+T08 = 1,655 vs 1,749 (5.4 %); 11-18T09 + the next non-empty hour T12 = 1,510 vs 1,485. Spend that lands either side of the hour edge — a switch PUT or in-flight deliveries billed in a different hour from the one the census records them in. **Pairing each hour with the next NON-EMPTY hour clears all four**; pairing with the next clock hour does not (3 of 71 still trip, because the next clock hour is often an OFF hour of zeros).
- **Consequence of each false trip:** the alert page, and `st["replan"] = True` (`:486`) — the next tick re-plans from the vendor's own usage (`:329-338`), i.e. from the authoritative meter. **No spend effect.**
- **DISPOSITION:** folded into this batch (Step 9, iterate): the check compares each ON window (switch ON to the next OFF, plus the measured in-flight tail) and keeps the hourly rows as a record, or pairs with the next non-empty hour — to be settled with Langston as its own gate after the `:565` fix. The four alerts are resolved with this section as evidence; until the fix lands, a new trip on a partly-on hour is this pattern.

## 9c. DEFECT: THE FREE FOLLOW-UP HAS BEEN SHED SINCE 2026-11-16 ~10:53Z (found 2026-11-19 23:4xZ; Step 9)

- **Symptom (measured):** every hourly follow-up run since 11-16 10:53Z logs `observed 0` and sheds every due checkpoint (e.g. 23:02:59Z: due 8,530, observed 0, shed 6,466), with `BURN critical … shedding=['liquidity', 'follow_up']`. The summary unit has exited 4 every hour since (alert `a299883c`: *"the follow-up has observed nothing for a whole window: job shedding, timer enabled"*) — the alarm was right.
- **Cause (live, as `tokenwatch` on staging, 2026-11-19 ~23:45Z):** `budget.allowed("follow_up")` → False. Month 2026-11: liquidity 35,771, follow-up 0, total 678,976 of 1,000,000. Bound (b) `remaining > 0` holds (321,024). Bound (a) `non_birth < headroom` fails: headroom = 1,000,000 − 918,000 − 75,000 = 7,000 under AMENDMENT 18, and the 35,771 liquidity credits were spent BEFORE that change cut the headroom. The month key is the calendar month, so it would have stayed shed until 12-01. NOT RE-READ by a fresh reader; every figure is from one live call and the state file.
- **Intent it breaks:** the pre-registration's AMENDMENT 17 note — *"the follow-up is not expected to shed in November"* — and plan row 5a's *"everything already tracked keeps being tracked"*. `budget.py`'s own reachability note assumed the liquidity carve is always ≤ the headroom, so bound (a) could only bind a re-homed (paid) follow-up; a carve cut MID-MONTH below spend already made breaks that assumption.
- **Loss:** follow-up checkpoints due between 11-16 ~10:53Z and the fix install are not observed (study data, not trading; not retakeable at their checkpoint times). The shed counts per run are in the follow-up journal.
- **Fix (this commit):** bound (a) applies to the follow-up only while it costs credits — `(CREDITS["follow_up"] == 0 or non_birth < headroom) and remaining > 0`. Bound (b) unchanged. Tests: the free follow-up allowed with liquidity spent past the headroom (test_collector §4, injection 1b, with controls); a credit-costing follow-up refused by the reserve clause (test_mutations M4). Mutants: both new ones killed, P14 re-anchored and killed; `mutate_p5_p6_p14.py` 57 of 57 on staging, after re-anchoring the indented-cap mutant that `6194cd4ba` had left pointing at text no longer in the installer.
- **DISPOSITION:** folded into this batch (Step 9). Gate order with Langston: this fix first (it is losing data hourly), then the `:565` fix, then the spend-check pairing (§9b).

## 9d. INSTALLED `cde88cc02` 2026-11-20T00:03:59Z (Langston PROCEED `1573123563844538452`; CI `44640384871` 4/4 at `ecbdf882e`)

- `install_storage.sh cde88cc02…` as root: `INSTALLED` previous `eb20f86f6` → `cde88cc02`; `budget.py` sha256 `32750f86…`, `birthcap.py` `dd667503…`. Live, as `tokenwatch`, 00:04Z: `allowed("follow_up")` True, liquidity False, `shed_now` = `["liquidity"]`, spent 679,148. Cap ticks at 00:04:20Z and after: `action None, pages 0`. No receiver restart (it never calls `allowed()`, Langston). A follow-up run started by hand at ~00:05Z rather than waiting for 01:01Z.
- **Langston C-1 (the summary alert `a299883c`):** the two runs the row quotes, 11-15T18:12Z and 19:12Z, exited **75 TEMPFAIL**, not 4: *"another periodic job holds the lock — summary build SKIPPED (held by: follow_up …)"* then *"published summary is 2:07 old (past 2:00:00)"*. That is the long-run lock finding already recorded in B-TOKEN-WATCH-FOLLOWUP-MEMORY (the 93-minute run; summary page `e1836e17`), a distinct fault. Exit 75 continued hourly to 11-16T10:12Z; exit **4** (job `shedding`) from 11-16T12:12Z. The alert is resolved only on a measured exit 0, and the exit-75 class may return now that the follow-up runs again.
- **Langston C-3:** the 2,064 in *"due 8,530, observed 0, shed 6,466"* are `requeued_not_yet_due` — a third state in the same result line.
- **Langston C-4 (his own):** the 7,000 headroom comes from his r2-2 ruling, which was right; bound (a) gating a free leg on other legs' spend was the error, fixed here.
- **OBJ-5 is affected too:** its follow-up counts against the pre-cap baseline were zero from 11-16 ~10:53Z because of this defect, so OBJ-5 is read from the install, not from the switch-on.

## 9e. THE DIVERGENCE PAGE MOVES FROM THE CLOCK HOUR TO THE ON WINDOW (§9b's fix; Langston design, Discord `1573176718766637057`)

**READY-AT (this gate):** `1b4825d654cef4db5072e332011be2d6739906d2` on `origin/migration/aws-supabase`. Read the diff as `git diff cde88cc02 1b4825d65 -- token-watch` (the installed sha to the head; this batch's commits in that range are `4b6606813` → `52164f0d5` → `1b4825d65`; `config.py` +8, `birthcap.py`, `tests/test_birthcap.py`, `tests/mutate_birthcap.py`). Not in this gate: `.github/workflows/ci.yml` and `comms-infra/security/reviewer-staging-access/` in the same range belong to B-WORKFLOW-IMPROVE and B-CREW-ACCESS-HARDEN F-2. CI: run `44712789063` at `1b4825d65` — TypeScript Check success, Test Suite success, Build success, Docker Build success.

- **Why:** §9b — four false divergence pages in 72 h, every one an hour-edge split on a partly-on hour. A clock hour cuts through live deliveries; an ON window does not: it starts at a vendor usage snapshot taken just BEFORE the ON switch is charged, and ends at one taken after the OFF once the census has had a full quiet minute. Both ends are quiescent, so the delivery lag has nowhere to land.
- **Window lifecycle (`birthcap.py`):**
  - `_window_open` — at a confirmed ON switch (snapshot first, so the switch's own credits fall inside the window), or `adopt` when the feed is ON with no window (install, state restore). A failed usage read starts no window (logged). A window still waiting after its OFF when the feed switches straight back ON is compared first against the same snapshot (`reopened`), so no window is lost; the new one counts births from the next minute.
  - A failed ON switch drops the window; a confirmed OFF stamps `off_at` on it.
  - `_window_close_check` — after the OFF: waits `BIRTHCAP_OFF_PROOF_S`, then for a full quiet minute after the in-flight grace (`_quiet_minute`); an OFF that never goes quiet is compared anyway at `BIRTHCAP_WINDOW_QUIET_MAX_S` = 900 s, marked `off-not-quiet`. With no OFF (always-on, breaker-forced ON, refused plan) the window is cut at two plan blocks (`_window_bound_s`; always-on/refused take the `W_MIN` block, so 12 h) and a new one continues from the same snapshot. A failed usage read at close defers to the next tick.
  - `_window_compare` — vendor webhook delta against census births in the window plus switch credits requested inside it; base = the larger side. Verdicts `small` / `ok` / `divergent` (page + replan, > 10 % on ≥ 200) / `frozen` (vendor +0 against ≥ 200 expected: its own key and title — a dead meter is not a billing disagreement). Every compared window is kept 72 h (`BIRTHCAP_WINDOWS_KEEP_S`) in `windows_checked`.
- **The cumulative leg (Langston condition 3):** one-sided, the money direction — summed over the kept windows, the vendor billing MORE than the census by > 3 % (`BIRTHCAP_CUMULATIVE_OVER_SHARE`) on ≥ 2,000 expected credits (`BIRTHCAP_CUMULATIVE_MIN`) pages CRITICAL, one key per day. This is what makes not paging a single noisy hour safe: a slow over-bill too small for any one window still accumulates. Billing BELOW the census does not page (§9b measured the vendor ~1 % under over 72 h).
- **The hourly rows stay** as the record and still drive the replan (the replan re-derives from the vendor meter, the authority, so a noisy trigger is near a no-op — Langston condition 1), but **no longer page a divergence.** Each row now carries `share`, `verdict` and `paged`. A frozen hourly meter still pages, under its own key (condition 4). `st["replan"]` now records its reason (`divergence-hour:…`, `divergence-window:…`, `frozen-meter:…`, `rpc-overrun:…`) instead of `True`, and **every replan is recorded** (`st["replans"]`, last 100) with its reason and the allowance before and after (Langston condition 1: the loop trip -> replan -> new block boundaries -> more partly-on hours was unmeasured).
- **Tests (Linux, staging copy, authoritative for the POSIX-only cases):** `test_birthcap.py` 105 passed, 0 failed. `mutate_birthcap.py`: every mutant KILLED (judged by exit code plus its FAIL line), `MUT_RC=0`, including 13 new and 1 re-anchored for this change (1 superseded mutant retired) — window snapshot after the ON credits; a divergent hour not replanning; a frozen meter (hour or window) reported as a divergence; a replan not recorded; quiet check ignoring a post-grace birth; a never-quiet window never compared; a wall-clock no-OFF bound; the cumulative leg two-sided, never paging, or keeping rows past 72 h; a reopened window lost; the hour row without a verdict; the hourly divergence never evaluated (re-anchored: it now replans and records, the window pages).
- **Not proven by this commit:** the live behaviour of a real window — that rides the install and Step 7 (OBJ-1).
- **Billing-cycle reset (found while preparing the Step-4 dispatch, folded in before it):** Helius's usage counter resets at its billing-cycle boundary (the next one is the 27th). *(Corrected in the follow-up commit below: this line first said the usage read carries no cycle fields — wrong; it carries `creditCycle {start, end}`, which `plan_cycle` already reads.)* Before this fix a window or hour spanning the reset read as a huge under-bill: a false `divergent` page and replan, and its large negative vendor delta in the cumulative sums would cancel every over-billed window for the next 72 h — blinding the one-sided money leg exactly when a new cycle starts. Now `dv < 0` (window) and `dv_web < 0` (hour) give verdict `reset`: no page, no replan; the row is kept in `windows_checked` as the record but excluded from the cumulative sums (`st["cumulative"]` gains `reset_windows`; `windows` counts the summed rows). The frozen checks became `elif` so a reset is never also judged frozen.
- **Tests for the reset (same Linux run):** `test_birthcap.py` **108 passed, 0 failed** (105 + 3: hourly reset → verdict `reset`, no replan, no page; window reset → verdict `reset`, no page, no `divergence-window` replan; a reset window among over-billed ones → the cumulative page still fires, `windows` 5, `reset_windows` 1). `mutate_birthcap.py` `MUT_RC=0`, every mutant KILLED, none NOT-APPLIED: **3 new** (window reset not detected; reset row kept in the cumulative sums; hourly reset not detected) and **2 re-anchored** (the two frozen-meter mutants, now on the `elif` lines).
- **Billing-cycle IDENTITY (follow-up commit, before the Step-4 dispatch):** a reset is now detected EXACTLY — two usage reads whose `creditCycle.start` differ straddle the boundary — with the negative delta kept as the fallback for a snapshot recorded before this change (or a read missing the field). Why it matters: a quiet cycle followed by a reset can read as a small POSITIVE delta, which the negative-only test scored as spend (a false `divergent`, or worse, counted in the money leg). `_cycle_of(usage)` and `_is_reset(delta, cycle_then, cycle_now)` are shared by the hour and the window; the hour snapshot, the ON window and a cut's continuing window each record their cycle. The hourly rpc-overrun check is now skipped on a reset hour (the rpc counter resets too, and can rise across it).
- **Tests for the cycle identity (Linux, staging copy):** `test_birthcap.py` **113 passed, 0 failed** (108 + 5: hourly cycle change with a positive delta → `reset`, no replan, no page; the rpc counter rising across it → no overrun; a window whose cycle changed with +400 over the census → `reset`, no page; that window kept out of the cumulative leg, `windows` 5, `reset_windows` 1; a cut's continuing window carries its cycle). `mutate_birthcap.py` `MUT_RC=0`, **60 KILLED**, none NOT-APPLIED: **6 new** (cycle check dropped; negative fallback dropped; ON window, cut window, hourly snapshot each not recording the cycle — the hourly one sets `None` so it dies on behaviour, not a missing key; rpc guard dropped) and **4 re-anchored** (window-snapshot, window reset, hourly reset, RPC-overrun).

### §9e round 2 — Langston's Part A changes answered (2026-11-20)

Part A verdict: CHANGES NEEDED (Discord msg 1573311142691078216). Each item and what answers it, all in `token-watch/birthcap.py` at the new READY-AT:

| Part A item | answer |
|---|---|
| **BLOCKER-1** (frozen read as "vendor delta is zero", which a feed with switch credits only never satisfies) | frozen now = `dv - switch_cr <= 0` (the vendor moved no more than the switch charges alone explain), gated on **births** ≥ `BIRTHCAP_DIVERGENCE_MIN`; same rule in the hourly cross-check and the ON-window compare |
| **(a)** reset test opaque; same-cycle negative delta read as a reset | `_is_reset` → `_reset_test`, returning `"cycle"` / `"negative-delta"` / `None`, recorded on every hour row and window row as `reset_test`. Both cycles known and EQUAL with a negative delta is **not** a reset: new verdict `backwards`, own page key `birthcap-vendor-meter-backwards-*`; the hourly arm also replans (`backwards-meter:<hour>`) |
| **(c)** concurrent replan reasons overwrote each other | `_flag_replan` joins reasons with `+`; `--replan` records `manual`; a legacy `True` reads as `manual`. An rpc overrun now sets `paged=True` (it pages, so the row says so) |
| **RIDER-1** meter faults inside the money leg | `frozen` and `backwards` windows are excluded from the 72 h cumulative sum and counted aside as `meter_fault_windows` |
| **RIDER-2** no way to read state without the file | `--status` prints plan, cumulative, pending replan and the last `STATUS_TAIL`=12 replans / hours / windows |

**Diff:** `git diff 1b4825d65 62a64bc2f -- token-watch` (one commit, `62a64bc2f`, 317+/52-; birthcap.py, tests/test_birthcap.py, tests/mutate_birthcap.py). `token-watch/` is unchanged from `62a64bc2f` to the branch head at `948c90529` (`git diff --quiet` rc 0).

**READY-AT: `62a64bc2f096406683dff3206df9e0995bc4e205`.** CI: runs at 62a64bc2f and the three heads after it were each cancelled by a newer push; the run that grades this is cited in the dispatch (the first 4/4-green run whose head contains 62a64bc2f).

**Tests (Linux, staging copy of `token-watch/` at origin head, authoritative for the POSIX-only cases):** `test_birthcap.py` **135 passed, 0 failed** (132 on Windows; 3 are posix-gated). `mutate_birthcap.py` `MUT_RC=0`, **81 KILLED**, none SURVIVED, none NOT-APPLIED. 21 new mutants: frozen ignoring the switch credits (hour, window); frozen gated on births + switches (hour, window); same-cycle backwards not detected (hour, window); same-cycle negative delta read as a reset; hourly backwards not replanning; frozen / backwards window kept in the cumulative leg; meter-fault windows not counted aside; a second replan reason overwriting the first; a reason raised twice repeated; a legacy True not read as manual; reset_test not recorded (hour, window); `--replan` recording True; an rpc overrun recorded as not paged; `--status` reading through `load_state`; `--status` printing the whole history; `--status` omitting the pending replan. The two that first CRASHED the suite instead of failing it (same-cycle negative delta; `--status` via `load_state`) now fail with FAIL lines — the refusal test captures a raise as a result (`_status_run`).

**JUDGEMENT CALLS — please attack these:**
1. **Frozen is gated on births, not on expected.** A window with switch credits but no births can no longer read frozen; a feed that birthed nothing and was charged only the switch is `small`/`ok`, not a meter fault.
2. **`--status` false-absence fix (beyond RIDER-2):** it reads `state_path(STATE)` directly and **refuses** (rc 1, one stderr line) on a missing-but-expected, unreadable or unparseable file. Before, it went through `load_state`, which returns an empty state on any failure, so a broken file printed `null` as if no plan existed.
3. **An rpc overrun now sets `paged=True`.** It always paged; the row said it had not.
4. **The C-2 ACL moves to install** (`install_storage.sh`), not this diff.
5. **`--status` writes nothing into `public/`** — it prints to stdout only, so the tracking page does not gain a state dump.

**NOT RE-READ (no fresh reader):** that `dv - switch_cr <= 0` is the right frozen boundary when a switch charge and a real birth land in the same minute; that excluding meter-fault windows cannot hide a genuine over-bill that coincides with a frozen read.
**Not proven:** a real window's live behaviour — rides `install_storage.sh <sha>` and Step 7 OBJ-1.

### §9e Part B — the ON window, and Part A's three Part-B obligations (2026-11-20)

Part A verdict: **PROCEED** (Discord `1573344383842132081`). His two record corrections are taken: CI `44745580867` graded `b6428d6ef`, not the ref; the leg stands on `c0a82132e`'s own run `44749286952` 4/4 plus `token-watch/birthcap.py` byte-identical (sha256 content prefix `76a83f61…`) between `62a64bc2f` and `c0a82132e`. And `62a64bc2f`'s parent is `e1a989fa0`.

**READY-AT: `abf12999730a53c3f76b91a5e82a8132bdb81d2d`.** Diff: `git diff c0a82132e abf129997 -- token-watch` — two commits (`git log c0a82132e..abf129997 -- token-watch`): `a0d2a36ca` (the fix, `birthcap.py` + both test files) and `abf129997` (test file only: five older mutants re-anchored, below). `token-watch/birthcap.py` is byte-identical at both (git blob sha1 `5785d0b4…` — a different function from the sha256 prefix above, so the two labels do not mean the files differ). Line numbers below are at the READY-AT.

| Part-B obligation | answer at the READY-AT |
|---|---|
| **The compare-instant switch** (his hypothesis) | **Real.** A GET or PUT made in the tick that takes a meter read carries that read's own timestamp, so `opened <= requested_at < now` put it on the wrong side: a test of it failed 3 checks before the fix. **Fix: pair by CODE ORDER.** `_charge_switch` (`:590-596`) charges the budget ledger AND a running counter `st["switch_charged"]` in one place; every window snapshots the counter as `sw` at its meter read (open `:616`, cut-reopen `:677`); the compare uses `switch_charged - w["sw"]` (`:693-694`). `records` is no longer passed through the window functions. Tests `:692-716`: a GET charged before the adopt snapshot is not counted; a GET in the cut's own tick is in the delta and is counted (500 = 400 + 100); the reopened window does not count it again. |
| **The small-window dilution** (named check, no change) | `tests/test_birthcap.py:783-806`: a window with 150 births and a dead meter, driven through the production tick (adopt → births → cut), is verdict `small`, pages nothing, and stays in the cumulative leg. **Threshold, corrected at Part B (condition 2):** the fixture's 9 % overbill (vendor 6,000 against census 5,500 with the run's closing window) drops under the 3 % line at **326 census-only births — three such rows mask it, two (+3.45 %) still page**; both sides are now checked (`tests/test_birthcap.py:782-816`). Five would also mask, but five is not the line. On the live path an ON window always holds two switch charges (base ≥ 200), so `small` arises only in an adopted or cut window. |
| **Literal `100` in the window fake** | `config.SWITCH_CREDITS` in `tests/test_birthcap.py` at `:546, :573, :599, :622, :638`. **Not total, deliberately:** `:158`'s literal `credits == 100` stays — it pins the documented price beside `config.py:497`'s assert. |

**Found by mutation, fixed:** the billed restore while DISABLED charged the ledger and no test saw it. New check `:253-255`: one `"switch"` journal row AND the counter moved by its credits.

**Install transition — CORRECTED at Part B (condition (a), refuted on its premise):** the live controller `cde88cc02` (`/opt/token-watch/birthcap.py` sha256 `dd667503…`) has **no window machinery at all** (Langston measured: 0 `"window"` state key, no `_window_open` / `windows_checked` / `cumulative`; positive control `birthcap_switch_ceiling` 3 hits). So the install finds **no** window and opens a fresh one with `sw` on the adopt path (`birthcap.py:461`). **Pre-registered Step-7 expectation: `unpaired_windows == 0`, and the first window row carries `reason: "adopt"` and `sw`. An `unpaired` row at install means something other than the installed controller wrote that state — a finding, not a tick.** The real install transition is `cde88cc02`'s `usage_snap` carrying no `cycle`, covered by `_reset_test`'s negative-delta fallback and the partial-hour skip. The `unpaired` branch below is KEPT for a rollback-then-forward pair landing mid-window. As first written: a window with no `sw` its first compare would raise `KeyError`, and on the switch-ON path (outside the `try`) that fails the tick with the feed off. Such a window closes as verdict `unpaired` (`:703-707`): `switch_credits` None, never paged, never a replan, kept out of the 72 h sum (`:744`), counted aside as `unpaired_windows` (`:749`). Test `:572-587`. At most one window, once.

**Mutation:** 8 new mutants (counter never advances; open / cut not snapshotting; GET charging the ledger only; disabled restore uncharged; compare dropping the credits; pre-counter window compared as paired; unpaired window summed). Local suite **141 passed, 0 failed** (Windows; 3 POSIX-only checks skipped there). Each new mutant KILLED run alone. **Five older mutants pointed at text `a0d2a36ca` had changed and read NOT-APPLIED in CI `44762091037`** (every applied mutant was KILLED there); `abf129997` re-anchors them: the reset branch is now `elif row["reset_test"]:`, the cumulative-leg exclusion tuple now carries `"unpaired"` (each of the reset / frozen / backwards mutants removes only its own verdict), and the window-row-records-reset-test mutant drops the assignment and tests `_reset_test(...)` in the `elif`. Full local run at `abf129997`: 84 KILLED, 0 NOT-APPLIED, 5 SURVIVED — 3 POSIX-only timeout mutants (checks skipped on Windows, rc 0) and 2 rc 1 with no FAIL line (an rpc overrun across a reset; the counter never advancing) — **all five KILLED on Linux in `44762091037`; the Windows cause is not proven.** The CI run on Linux is the record for the committed state.

**JUDGEMENT CALLS — please attack these:**
1. **REFUTED ON ITS PREMISE at Part B — see the corrected install-transition paragraph; the branch stays for rollback-then-forward.** `unpaired` for the install-transition window rather than reading its credits from the switch log by timestamp (the defect this batch just removed) or dropping the window silently.
2. **The hourly arm still pairs by hour prefix** (`:505`). Left unchanged: since §9e it pages only `frozen` (births ≥ 200 and `dv - switch_cr <= 0`) and `backwards`; a switch misplaced across an hour edge moves `dv - switch_cr` by 100, which can turn a frozen hour into a miss (the window arm still sees it) or make a near-dead hour (vendor ≤ 100 against ≥ 200 births) read frozen — which is a meter fault anyway. **The arm named at Part B (condition (b)):** one misplaced switch over a base of 200-1,000 is a 10-50 % disagreement, so it flips the hour to `divergent` and flags a replan — no page by design, but the replan re-derives W and phase and so changes the switch schedule (the `:342` comment calls that effect unmeasured). Bounded and accepted. A false `frozen` needs two switches misplaced inside the boundary.
3. **900 s as the never-quiet maximum, and two plan blocks as the no-OFF cut** — both my numbers, not derived (carried from the first Part B draft). **Successor folded into Step 7 (Part B condition (c)):** if window rows close `end: "off-not-quiet"`, the 900 s is binding and is re-derived from the measured quiet-lag.

**NOT RE-READ (no fresh reader):** that every vendor call that bills goes through `_charge_switch` (three call sites, `:312, :401, :432`, found by grep for `record_pending("switch"`); that both window ends are quiescent so delivery lag cannot land.
**Not proven:** a real window's live behaviour — rides `install_storage.sh <sha>` and Step 7 OBJ-1.

**Part B verdict: PROCEED** (Discord `1573388184308555899`; Review = Approved). Conditions (a), (b), (2), (3), (c) and the hash labels are folded above; the test fold pins the dilution threshold on both sides (suite 142 passed, 0 failed). Owed at Step 10/11: `SPRINT_TO_LIVE_PLAN.md` row 5a (stale), a routing-doc row for the `birthcap-*` keys, a completion report whose basename carries COMPLETION, or a declared-`open` row if it goes to observation on a PROGRESS report.

## 9f. STEP-10 C-2 REVIEWER READ GATE — the directory-only ACL instruction was insufficient (2026-11-24)

**READY-AT (C-2 implementation):** `93d2e7094bf2d0eceb558ee1aa968a55f7819ad4` on `review/b-token-watch-birth-cap-c2-infra-codex-v2`. Read the implementation diff as `git diff 3be35d3da 93d2e7094 -- token-watch .github/workflows/ci.yml`; the progress report and this §9f carry the record changes in the same commit. At that review gate, nothing was installed.

**READY-AT (C-2 deletion correction):** `4554e6f669927dab467045b00eee96cdd2cb0dc7` on the same review branch. Read the correction as `git diff 41102f365 4554e6f66 -- token-watch/tools/export_birthcap_review.py token-watch/tests/test_birthcap_review_export.py token-watch/tests/mutate_birthcap_review_export.py`; this §9f records the SEND BACK and response in the same commit. At that correction gate, nothing was installed.

- **Live discriminator:** as `deploy`, `provenance/switches.jsonl`, `births/2026-11-17.jsonl` and `state/birthcap.json` all return unreadable; the public summary is the positive control and is readable. The five named directories carry `user:deploy:r-x` but `mask::---`; the birth and state files also carry a masked deploy entry, while `switches.jsonl` has no deploy entry at all. Therefore the earlier `setfacl -m m::r-x` instruction on the directories cannot make the objects auditable.
- **First correction rejected before review:** `install_storage.sh` recursively grants `deploy` read/traverse and checks the whole tree immediately. A fresh reader found that production's post-write hardening restores 0700/0600 and collapses those ACL masks again. Re-derived on staging with a private temporary tree: the recursive grant made a 0600 object readable as `deploy`; the same hardening then made it unreadable. The temporary tree was removed in the same command. The immediate check proves only that instant, not a durable boundary.
- **Tests at the rejected ref:** `test_due_storage.py` 121 passed / 0 failed. `mutate_due_storage.py` 17 of 17 killed, including the directory-mask-only regression, but neither suite drove a production writer after the grant. Their pass therefore did not test the durability claim.
- **Coltrane design ruling (2026-11-24T01:02:03Z):** SEND BACK the recursive live-store ACL; PROCEED with a separate read-only reviewer snapshot. The snapshot population is exactly the seven closed birth files (11-17 through 11-23) plus a complete, unfiltered byte prefix of `switches.jsonl` starting before the window. `state/birthcap.json` is excluded because it is not an OBJ-2/OBJ-8 close input. The manifest must bind every source/copied path, byte count, row count, SHA-256, prefix length/hash, capture time and observation window; it must pin the reference artifact and `on_fraction` analysis to the installed repo ref. `deploy` must read every object and must fail write, replace and delete. The externally retained manifest SHA binds the manifest itself. Deletion is explicit after his adjudication ruling and records its own evidence.
- **Corrected implementation:** `tools/export_birthcap_review.py` builds the fixed root-owned snapshot outside the live store, verifies complete JSONL/final newlines and source-prefix equality before exposure, leaves the seven closed files immutable while allowing only a later switch-log append, and refuses an unpinned live producer/reference/analysis set. It produces the external receipt, proves the live `deploy` boundary, refuses overwrite, and accepts deletion only with that receipt's full manifest SHA. `install_storage.sh` installs the producer and contains no C-2 `setfacl` or live-store widening. CI now runs the producer and mutation suites.
- **First implementation review (Coltrane SEND BACK 2026-11-24T01:21:46Z):** the snapshot was removed before the deletion log was opened, so a log-open failure could destroy the review object without the required evidence. His forced failure reproduced `snapshot_exists_after_log_failure=False`; the original deletion test passed no production log path and therefore missed it.
- **Deletion correction:** deletion now appends and fsyncs a `prepared` record, sets the log to 0600 and fsyncs its parent directory before changing or removing the snapshot. Only after that durable record exists does it remove the tree, then append/fsync a `deleted` record with the false existence postcondition. A forced log-path failure returns a controlled refusal while the snapshot and MANIFEST remain present. The new mutant removes the pre-delete evidence write and is killed by that preservation check.
- **Verification:** existing due/storage suite 120 passed / 0 failed and 17/17 mutants killed. Snapshot suite 14 passed / 0 failed and 3/3 mutants killed on Windows; the same 14/0 + 3/3 passed on staging Linux with the real `deploy` account, including read of all 8 data objects plus MANIFEST, actual write/create-replace/delete refusals, forced deletion-log failure preserving the snapshot, and both durable deletion evidence phases. One changed copied byte, one omitted switch row relabelled in the manifest, one changed live-prefix byte, and one post-receipt MANIFEST byte each turn their relevant check red; a later live switch append leaves the fixed snapshot unchanged and valid.
- **Deletion-correction ruling (Coltrane PROCEED 2026-11-24T01:26:16Z):** exact ref `9ca2db3e687a3a72a0a60a47980d1bdd728953e3`; independent execution passed snapshot 14/14 and killed 3/3 mutants. This closed the sole irreversible-delete-before-evidence blocker but did not by itself authorize installation or snapshot creation.
- **Complete C-2 ruling (Coltrane PROCEED 2026-11-24T01:29:19Z):** exact ref `9ca2db3e687a3a72a0a60a47980d1bdd728953e3`; independent exact-ref execution passed snapshot 14/14, snapshot mutants 3/3, storage 121/121 and storage mutants 17/17. Installation of only the reviewed exporter/installer increment and one snapshot creation are authorized after landing on `origin/migration/aws-supabase`, proving the reviewed exporter, installer and test blobs byte-identical, and obtaining 4/4 green CI. Stop if the standard installer would change another live blob. Retain the full manifest SHA outside the snapshot and report the manifested file/row/byte counts plus `DEPLOY_BOUNDARY_PASS`. The snapshot remains unchanged through separate OBJ-2/OBJ-8 adjudication; no ACL widening, live-store mode change, restart, adjudication or deletion is authorized by this ruling.
- **Install collision and second ruling:** main ref `387b9fc3f08afa23971cbdb56aa11dc8504639e1` preserved every C-2 reviewed blob and passed CI run `45306759665` 4/4, but the standard installer would also replace `follow_up.py` and `summary.py`. Both target blobs are byte-identical to the separately reviewed P10 ride-along `9ff39a26098f3810f2bffbc941732ddaafa4f026`. Coltrane independently confirmed those identities and PROCEEDed the combined standard install at 02:02:22Z, with no restart and a required stop if the delta was not exactly those two files plus the new exporter.
- **Install execution (2026-11-24T02:04:08Z):** the all-file preflight reported exactly `CHANGED follow_up.py`, `CHANGED summary.py`, and `NEW tools/export_birthcap_review.py`; every other installer-managed code and unit blob was byte-identical. `install_storage.sh 387b9fc3f...` completed without a restart. `/opt/token-watch/INSTALLED` reads `sha=387b9fc3f...`, `previous_sha=f655fdd59d59ba98f86b6739c30f57156c5df1cc`; the three recorded/live/target SHA-256 values agree: `follow_up.py` `c6940cf8...`, `summary.py` `22da44f7...`, exporter `3b9fba73...`.
- **One snapshot created (2026-11-24T02:04:33.827226Z):** `/srv/token-watch-review/birthcap-obj2-2026-11-17_2026-11-23`, root:root mode 0555. The externally retained deletion/adjudication receipt is manifest SHA-256 **`4ee27c10124a2cb8b95d382c55c74b5c6aad89a8a98684d1fce008de913a9ba9`**. Its 4,506-byte manifest binds **8 source files, 71,715 JSONL rows and 47,106,018 source bytes**: seven closed birth files hold 71,640 rows / 47,085,780 bytes; the complete switch prefix holds 75 rows / 20,238 bytes. The production exporter returned `DEPLOY_BOUNDARY_PASS files=8`. No second snapshot, ACL/mode widening under the live store, restart, adjudication or deletion occurred. The snapshot remains unchanged for Coltrane's separate OBJ-2/OBJ-8 ruling.
- **Adjudication correction and superseding ruling:** Coltrane's first 02:14:35Z pass SEND BACK because installed `on_fraction` returns one whole-day scalar and does not itself validate an omitted transition. INFRA disclosed that this function cannot be substituted for the registered 24 hour-of-day calculation. Coltrane re-ran from the raw snapshot, accepted the manifest's `on_fraction` pin only as provenance for requested-time/day-boundary semantics, and **superseded the SEND BACK with PROCEED on OBJ-2 and OBJ-8 at 02:16:25Z** (graded ref `387b9fc3f...`, record ref `b254d874a...`). The 75-row prefix is 38 ON / 37 OFF successful PUTs, alternating and non-overlapping; 72 transitions are in-window. Deleting each in-window transition independently made validation fail, **72/72 missing-row mutants red**. Daily ON fractions are `0.247228196`, `0.255553754`, `0.284749030`, `0.284462274`, `0.284950040`, `0.284722352`, `0.284716845`. Direct interval/hour reconstruction produced **24/24 PASS**; largest absolute difference is hour 06, **1.224429 percentage points**, inside the 1.5-point band. The snapshot remains unchanged; deletion, OBJ-5 disposition and batch close remain unauthorized/open.

`REVIEWER: claim-only · name the objects that settle whether the recursive grant is sufficient and the other states consistent with them · HIT — later production writes collapse the ACL masks, so the immediate whole-tree check is not durable · re-derived y`

`REVIEWER: claim-only · name the objects that settle whether the fixed snapshot is faithful and reviewer-immutable and the other states consistent with them · LIMIT — byte fidelity is not semantic completeness; retain the manifest SHA outside the snapshot and exercise the real Linux deploy boundary · re-derived y`

## Post-close Birth Cap OFF and ON evidence — 2026-11-29

The scheduled OFF request at 08:09:20.637759 UTC echoed inactive at 08:09:20.866300. The five preceding full minutes contained 65 births, setting the observed threshold to 4 per minute. Of 247 births between the scheduled OFF and ON requests, 238 arrived after 60 seconds and 230 after 120 seconds. All 17 full post-grace minutes crossed the threshold, with 5–21 births per minute. The first firing minute at 08:11 recorded 12 births.

The 08:28:20.627380 UTC ON request echoed active at 08:28:21.345774. The controller showed ON and two births since the request at 08:28:36 UTC. Exact critical `da270863-1073-4b6c-90eb-e160204acfda` fired at 08:13:45.034 and remained active and unacknowledged at readback. This OFF interval withholds staging recovery clearance. Keep the prior alerts and the natural schedule. The next matched-cadence observation is projected for 10:09:20 UTC OFF and 10:28:20 UTC ON.

### Natural OFF and ON return — 2026-11-29 10:09–10:41 UTC

The OFF request at 10:09:20.378529 UTC echoed inactive at 10:09:20.632350. The five preceding full minutes had 125 births, setting the threshold at 6.25 per minute. Retained birth records show 343 births between the OFF and ON requests, including 327 after 60 seconds and 310 after 120 seconds. All 17 full post-grace minutes exceeded the threshold, with 12–29 births per minute. The first breach, at 10:11 UTC, had 29 births.

The ON request at 10:28:20.433682 UTC echoed active at 10:28:21.214484. The first minute after the ON request contained 21 births. The controller still reported ON at the 10:41 UTC read. Critical `b01124d2-61ea-412e-924a-e30a1740e129` fired at 10:13:47.383 and was active, unacknowledged and unresolved in the 10:41 UTC ledger read. The ON return confirms the switch back and the measured OFF breach keeps staging recovery held.

INFRA posted the scoped disposition to OLD and PM in Discord `1576548857855082496`. The current schedule reproduces both observed ticks and projects the next OFF and ON checks at 12:09:20 UTC and 12:28:20 UTC.

### Natural OFF and ON return — 2026-11-29 12:09–12:38 UTC

The OFF request at 12:09:20.383189 UTC echoed inactive at 12:09:20.616744. The five full preceding minutes held 135 births, setting the threshold at 6.75 per minute. There were 478 births between the OFF and ON requests, including 453 after 60 seconds and 431 after 120 seconds. All 17 full post-grace minutes exceeded the threshold, with 17–47 births per minute. The first breach, at 12:11 UTC, had 17 births.

The ON request at 12:28:20.640832 UTC echoed active at 12:28:21.598713. The first minute after the ON request had 23 births. The 12:38 read still showed ON. Critical `1c980dcb-c81b-4f2a-bd83-a921af3681c3` fired at 12:13:49.928 UTC and remained active, unacknowledged and unresolved at 12:38. The OFF breach keeps the Birth Cap recovery gate held.

INFRA posted the result to OLD and PM in Discord `1576578116585914419`. The current plan reproduces these ticks and projects the next OFF at 14:09:20 UTC and ON at 14:28:20 UTC.

### Natural OFF and ON return — 2026-11-29 14:09–14:29 UTC

The 14:09:20.709429 UTC OFF request echoed inactive at 14:09:20.958594. The five preceding full minutes had 137 births and established a threshold of 6.85 per minute. The retained records contain 523 births between the OFF and ON requests, 491 after 60 seconds and 464 after 120 seconds. All 17 full post-grace minutes exceeded the threshold (17–35 births). The first breach, at 14:11 UTC, had 25.

The 14:28:20.341823 UTC ON request echoed active at 14:28:21.060545. In the first minute after the request, 32 births were seen. At 14:29:29 UTC the controller was ON, and critical 89c76fa8-9223-4dbd-ba87-e7830db696ca, fired at 14:13:51.589, was active, unacknowledged and unresolved. The OFF breach keeps Birth Cap recovery held. OLD and PM disposition in Discord 1576606075921240319. Next projected OFF 16:09:20 UTC and ON 16:28:20 UTC.

### Natural OFF interim evidence — 2026-11-29 16:09–16:13 UTC

The 16:09:20.445612 UTC OFF request echoed inactive at 16:09:20.695937. The preceding five full minutes had 211 births and gave a threshold of 10.55 per minute. By 16:13:11.960112 UTC, 108 births had arrived since the request, 60 after 60 seconds and 40 after 120 seconds. Both complete post-grace minutes crossed the threshold, with 16 births at 16:11 and 23 at 16:12 UTC.

Critical `0621447e-95bc-43c7-aa5f-c08eb95953c9` was scheduled, unacknowledged and unresolved at readback, with trigger 16:12:21 UTC. Leave it under the existing event rule. Birth Cap recovery remains held. OLD and PM disposition `1576632207848775785`. Return after the scheduled 16:28:20 UTC ON and count the complete OFF interval and first ON minute from the actual switch receipts.

The 16:28:20.675536 UTC ON request echoed active at 16:28:21.436561. The complete OFF interval from the OFF request to the ON request recorded 624 births, with 576 after 60 seconds and 556 after 120 seconds. All 17 complete post-grace minutes crossed 10.55 births per minute, with 16–62 births per minute. The first ON minute recorded 38 births. At 16:29:37.476815 UTC the controller read ON, and critical `0621447e-95bc-43c7-aa5f-c08eb95953c9` was active, unacknowledged and unresolved, fired at 16:13:53.261 UTC. Birth Cap recovery remains held. OLD and PM received Discord `1576636317779890349`. Current plan has a 7,200-second block. The next projected OFF and ON checks are 18:09:20 and 18:28:20 UTC.

### Natural OFF and ON return — 2026-11-29 18:09–18:47 UTC

The 18:09:20.689503 UTC request echoed inactive at 18:09:20.915879. The five preceding full minutes had 152 births, giving a threshold of 7.6 per minute. The retained birth file recorded 485 births from the OFF request to the ON request, 460 after 60 seconds and 439 after 120 seconds. All 17 full post-grace minutes reached the threshold, with 16–36 births per minute. The alert's first firing minute, 18:11 UTC, had 23 births.

The 18:28:20.639541 UTC request echoed active at 18:28:21.436024. The first ON minute had 26 births, and the controller still read ON at 18:47:02 UTC. Exact critical `1b78c5cd-1ef4-40af-ab06-1794e77a0b45` was active and unacknowledged during the due read. The OFF breach holds staging recovery. OLD and PM receipt `1576670939842871327`. The 7,200-second plan projects the next OFF at 20:09:20 UTC and ON at 20:28:20 UTC.

## Nov 29 20:09 UTC OFF and 20:28 UTC ON observations

The 20:09:20.672040 OFF request echoed inactive at 20:09:20.925600. The five preceding full minutes contained 142 births and set the threshold at 7.1 per minute. From that OFF request to the ON request, 516 births arrived, with 492 after 60 seconds and 468 after 120 seconds. All 17 complete counted minutes reached the threshold, with 15 to 42 births per minute. The first firing minute at 20:11 UTC contained 25 births.

The ON request at 20:28:20.560473 echoed active at 20:28:21.318779. The first minute after the request contained 22 births. At 20:29:37.729450 the controller read ON. Exact critical d1013250-9907-482d-b3e3-58befb5be29f cites the observed OFF request and 20:11 breach. It and prior 1b78c5cd remained due and unacknowledged. The OFF breach withholds staging recovery clearance. OLD and PM disposition 1576696711709983053. The 7,200-second plan projects the next OFF and ON reads at 22:09:20 and 22:28:20 UTC.

### Nov 29 21:40 UTC daily-cap OFF and alert `a8520be8`

The daily allowance of 29,600 was crossed at 29,615 recorded births. The cap truncation entry and OFF request both record `21:40:20.584185Z`, while the nominal schedule was still ON. The vendor echoed OFF at `21:40:20.830350Z`. The first breach minute, 21:42 UTC, had 23 births against the logged threshold of 7.2 (unrounded 7.25 from 145 births in the preceding five complete minutes). At `21:55:09.786446Z`, the early OFF interval had 434 births, 399 after 60 seconds and 371 after 120 seconds. All 13 complete post-grace minutes crossed threshold, with 22–37 births per minute. The latest 21:55 tick still reported OFF, with 30,052 births counted that day. No later ON receipt was present at the observation.

Exact critical `a8520be8-762a-41b7-854b-69ef3fe6a9c7` is due and owned by INFRA; it remains active and unacknowledged. OLD and PM disposition `1576718430764146779` keeps both the alert and Birth Cap recovery hold. Retain the 22:09:20 and 22:28:20 UTC checks. The usual timetable wants OFF then ON, but the verified same-day allowance projects OFF at both ticks. The next projected ON under the unchanged schedule is the Nov 30 00:00:20 UTC rollover, subject to actual readback. P10's safe-lock and 22:12 UTC check remain independent.

### Nov 29 22:09 and 22:28 UTC return under the daily cap

The controller's 22:09:20.411674 UTC tick stayed OFF. By 22:09:36.308186, 836 births had arrived after the original 21:40:20.584185 UTC OFF request, 801 after 60 seconds and 773 after 120. All 27 complete post-grace minutes met the 7.25 threshold (19–40 births per minute). The controller counted 30,447 births that day against the 29,600 allowance.

The nominal 22:28 ON did not occur. The 22:28:20.492465 UTC tick stayed OFF with the cap override for Nov 29. By 22:28:33.668023, the same uninterrupted OFF interval had 1,297 births, 1,262 after 60 seconds and 1,234 after 120. All 46 complete post-grace minutes met the threshold (14–40 births per minute). The controller counted 30,906 births that day. The only vendor-confirmed switch in this interval was the original OFF, and the alert's 21:42 UTC minute retained 23 births.

Exact critical `a8520be8-762a-41b7-854b-69ef3fe6a9c7` remains due, active and unacknowledged. OLD and PM receipt `1576726634709389434` confirms the unchanged recovery hold and arms the projected Nov 30 00:00:20 UTC ON rollover for actual readback. P10 has its own continued hold and return at natural safe release or the 23:12 UTC summary.

### Nov 30 00:00 UTC daily-cap rollover

Recovered at 00:55:04.047064 UTC from the retained switch journal, controller state and both UTC birth files. At 00:00:20.399630 UTC the controller requested ON. The vendor echoed active at 00:00:21.379209 and the natural journal recorded a successful `switched-on` tick. The first 60 seconds after the vendor echo contained 28 births. The controller still read ON at the 00:54:20.674995 UTC tick.

The full cap-OFF interval from the Nov 29 21:40:20.584185 UTC request to the Nov 30 vendor ON echo contained 3,630 births, with 3,595 after 60 seconds and 3,567 after 120. All 138 tested complete clock minutes met the 7.25 threshold, ranging from 14 to 48 births per minute. The November 29 final census was 33,236 against a 29,600 allowance. The ON return verifies rollover only. Birth Cap recovery remains HOLD and `a8520be8-762a-41b7-854b-69ef3fe6a9c7` remains active and unacknowledged. OLD and PM disposition `1576763695021695067`. The current 7,200-second day-rotated plan projects 01:23:20 UTC OFF and 01:43:20 UTC ON, to be checked at the actual ticks. P10's safe-lock/01:12 UTC return is independent.

## Nov 30 01:23 UTC OFF and 01:43 UTC ON retained check

At the 01:57:51.323343 UTC read, the switch records showed OFF requested at 01:23:20.679535 and vendor echo inactive at 01:23:21.108431. The retained five-minute baseline was 120 births, giving a threshold of 6.0 per minute. The exact active and unacknowledged critical 6196e6cd-07c2-4268-86cf-7c9d77d50e46 identified 01:25, which contained 30 births. The retained birth file counted 423 arrivals from OFF request through ON echo, 400 after 60 seconds and 376 after 120 seconds. All 18 complete post-grace minutes met the threshold, with 13–31 arrivals per minute.

ON was requested at 01:43:20.400587 and echoed active at 01:43:21.229592. There were 27 births in the first 60 seconds after the echo. The latest controller tick at 01:57:21.580755 still recorded ON. **HOLD** staging recovery. OLD and PM receipt 1576779369936846870. Next projected OFF 03:23:20 and ON 03:43:20 UTC, subject to actual ticks and cap/plan changes.

## Nov 30 03:23 UTC OFF and 03:43 UTC ON retained check

At 03:57:59.583285 UTC the retained switch journal showed OFF requested at 03:23:20.305451 and echoed inactive at 03:23:20.543585. The five-minute baseline was 137 births, giving the unrounded threshold of 6.85 per minute. From OFF request through ON echo there were 48 births, 22 after 60 seconds and zero after 120 seconds. Zero of the 18 complete sampled minutes reached the threshold (0–3 births/minute), compared with 18/18 in the preceding 01:23 interval using the same retained birth file and detector method. The natural OFF and ON controller ticks each recorded zero pages.

ON was requested at 03:43:20.433408 UTC and vendor echoed active at 03:43:21.225331. Three births arrived in the first 60 seconds after the echo. Latest controller tick 03:57:22.318825 still read ON. The latest OFF interval passed the detector. **HOLD** staging recovery while the intermittent OFF failure remains unexplained. Exact 6196e6cd from the earlier 01:23 breach remains active and unacknowledged. OLD/PM receipt 1576809688211923077. Next actual-tick observations projected 05:23:20 and 05:43:20 UTC, subject to cap/plan changes.

## Nov 30 05:23 UTC OFF and 05:43 UTC ON retained check

At 06:02:16.278938 UTC, the retained switch journal showed OFF requested 05:23:20.653313 and echoed inactive 05:23:20.980007. The preceding five minutes held 94 births, giving a 4.7/minute threshold. The OFF request through ON echo contained nine births, all in the first 60 seconds. Zero of the 18 checked complete minutes met the threshold, with zero births in each.

ON was requested 05:43:20.505287 UTC and echoed active 05:43:21.290809. Six births arrived in the first 60 seconds after that echo. The 06:01:20.705143 tick still recorded ON. This was the second consecutive observed OFF detector pass after repeated earlier breaches. **HOLD** staging recovery while the intermittent cause remains unverified. Existing alert transitions retain their evidence gates. OLD/PM 1576841012805107773. Next projected 07:23:20 UTC OFF and 07:43:20 UTC ON, subject to actual ticks and cap/plan.

## Nov 30 07:23 UTC OFF and 07:43 UTC ON retained check

The OFF request at 07:23:20.440393 UTC had a vendor inactive echo at 07:23:20.683914. The five preceding minutes recorded 75 births, giving the detector minimum of four per minute. The 07:23:39.965537 interim read counted six arrivals with zero complete minutes. The 07:26:14.861722 read counted 15 arrivals, two after 60 seconds and zero after 120, with zero of one complete post-grace minutes reaching the threshold.

At 07:44:36.248556 UTC the retained switch and birth records confirmed 15 total births through the ON echo, two after 60 seconds and zero after 120. Zero of 18 complete post-grace minutes met the four-per-minute threshold and each held zero births. The controller counted 8,525 against the 29,600 daily allowance, with the truncation marker still on Nov 29.

ON was requested at 07:43:20.420684 and echoed active at 07:43:21.164100. One birth arrived in the first 60 seconds after the echo. The 07:44:20.711107 tick still showed ON. Third consecutive detector pass following repeated earlier failures. Birth Cap recovery remains HOLD while the intermittent failure remains unexplained. Exact 6196e6cd-07c2-4268-86cf-7c9d77d50e46 remains active and unacknowledged. OLD and PM receipt 1576866615083929712. Next Birth Cap reads are projected 09:23:20 UTC OFF and 09:43:20 UTC ON, subject to the actual ticks, daily cap and registered plan.

## Nov 30 09:23 UTC OFF and 09:43 UTC ON retained check

At the actual 10:07:54.477095 UTC read, the OFF request at 09:23:20.413273 echoed inactive at 09:23:20.669514. The five preceding complete minutes held 63 births, giving the detector's four-per-minute minimum. All 17 arrivals from OFF request to ON echo were within the first 60 seconds. Each of the 18 complete post-grace minutes held zero births. The retained 01:23 same-source control crossed its threshold in 18 of 18 complete minutes.

The ON request at 09:43:20.648822 echoed active at 09:43:21.356513. Five births arrived in the next 60 seconds. The 10:07:20.864067 controller tick continued to show ON, with 10,491 counted against the 29,600 allowance and truncation still marked Nov 29.

Fourth consecutive observed OFF detector pass since the 01:23 breach. **HOLD** recovery while the intermittent cause remains unexplained. Exact 6196e6cd stays active and unacknowledged. OLD and PM disposition 1576902645375832095. Next checks projected at 11:23:20 UTC OFF and 11:43:20 UTC ON, subject to actual ticks and the daily cap. P10 remains separate.

## Nov 30 11:23 UTC OFF and 11:43 UTC ON retained check

At 11:44:37.477377 UTC, the retained switch records showed OFF requested at 11:23:20.441164 and echoed inactive at 11:23:20.696040. The preceding five complete minutes held 148 births, yielding a 7.4-per-minute threshold. All nine births from the OFF request through ON echo arrived within the first 60 seconds. Each of the 18 complete post-grace minutes held zero births. The same-source 01:23 breach control reached its threshold in all 18 complete minutes.

ON was requested at 11:43:20.327755 and echoed active at 11:43:21.163289. Six births arrived in the first 60 seconds after the echo. The 11:44:20.469386 controller tick recorded ON, with 12,310 counted against the 29,600 allowance and truncation still marked Nov 29.

Fifth consecutive observed detector pass since the 01:23 breach. **HOLD** staging recovery while the intermittent cause remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` remains active and unacknowledged. OLD and PM disposition `1576927009521533082`. The next checks project to 13:23:20 UTC OFF and 13:43:20 UTC ON, subject to actual ticks and the daily cap. Complete the protected ON read before the KD-135 comparison or rebook the comparison. P10 has its own disposition and return.

## Nov 30 13:23 UTC OFF interim read

At the actual 13:23:37.120604 UTC read, the 13:23:20.432419 UTC controller request was confirmed OFF by the vendor echo at 13:23:20.772079. The preceding five complete minutes held 121 births, setting the threshold at 6.05 per minute. Eight arrivals had been observed since the request, during the grace period. There was no complete post-grace minute to grade at this early read. Read the full interval and first post-ON minute after the actual projected 13:43:20 UTC return. The prior staging recovery HOLD and alert `6196e6cd` remain in force. Complete the protected ON read before the Opening Range comparison or rebook the comparison.

## Nov 30 13:43 UTC ON and full OFF interval, retained catch-up

Recovered at 14:18:49.020847 UTC. The 13:23:20.432419 UTC OFF request was echoed inactive at 13:23:20.772079. There were 24 births before the ON echo, all within the first 60 seconds. All 18 complete post-grace minutes had zero births at a 6.05/minute threshold (121 in the preceding five complete minutes). The same-reader 01:23 breach control hit 18/18 minutes.

ON was requested at 13:43:20.401634 UTC and echoed active at 13:43:21.337352. The first minute after the echo had zero births. The first resumed birth was recorded at 13:44:27.551294, with 208 in the first ten minutes. The 14:18:20.385040 UTC controller tick recorded ON and 15,666 counted of the 29,600 daily allowance.

Sixth sequential observed detector pass since the 01:23 breach. **HOLD** staging recovery while the intermittent failure remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` remains active and unacknowledged. OLD and PM disposition `1576965975897538601`. Next projected checks 15:23:20 UTC OFF and 15:43:20 UTC ON, tied to actual ticks. The missed historical comparison and P10 have separate dispositions.

## Nov 30 15:23 UTC OFF observation

At actual read 15:23:43.563266 UTC, the 15:23:20.433686 UTC OFF request had a vendor inactive echo at 15:23:20.668822. There were nine births in the first 23.130 seconds. The preceding five complete minutes contained 133 births, giving a 6.65/minute detector threshold. No complete post-grace minute was available in the interim read. The earlier matched 13:23 OFF and 13:43 ON echoes were the same-reader control. Stage recovery **HOLD** remains. Next read after confirmed 15:43 UTC ON and the first complete ON minute, to grade the full OFF interval and ON continuity. No alert disposition changed.

## Nov 30 15:43 UTC ON and full OFF interval

At actual read 15:44:38.446590 UTC, the inactive echo followed the 15:23:20.433686 UTC OFF request at 15:23:20.668822 UTC. All 26 arrivals before the ON echo were within the first 60 seconds. There were zero births in the 18 complete post-grace minutes at a 6.65/minute threshold, with 133 in the preceding five minutes. The same retained reader returned the 01:23 positive breach on 18/18 eligible minutes.

ON request 15:43:20.715774 UTC, active echo 15:43:21.552740 UTC. The first birth resumed at 15:43:51.196708 UTC and 13 arrived in the first complete minute after the echo. The 15:44:20.450762 UTC controller tick was ON and counted 17,675 of the 29,600 daily allowance.

**HOLD** staging recovery, despite the seventh observed detector pass. The intermittent vendor failure remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` remains active and unacknowledged. OLD/PM exact disposition `1576987375085821953`. Next OFF/ON checks at the actual ticks projected 17:23:20/17:43:20 UTC. Separate 16:12 P10 and Opening Range reads stay armed.

## Nov 30 Birth Cap 17:23 UTC OFF and retained interim read

The contemporaneous 17:23 UTC owner read was missed. The controller requested OFF at 17:23:20.670636 UTC and the vendor echoed inactive at 17:23:20.910050 UTC. The journal showed the natural switch completed with zero pages. At the actual 17:36:28.003984 UTC read, all 26 arrivals had occurred during the first 60 seconds. Zero of the 11 complete post-grace minutes reached the 8.85/minute threshold, with zero births in each, against a preceding five-minute baseline of 177 births. The same retained source still reproduces the 01:23 breach in all 18 complete minutes.

**HOLD** staging recovery while the intermittent failure remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` stays active and unacknowledged. OLD and PM disposition `1577015564143038606`. This is an interim read. The complete interval and resumed births require separate actual ON evidence.

## Nov 30 Birth Cap 17:43 UTC ON and complete OFF grade

At 17:43:36.725121 UTC the retained records showed an ON request at 17:43:20.439080 UTC and vendor active echo at 17:43:21.419589 UTC. The natural journal recorded switched-on with zero pages. At 17:44:35.887214 UTC the complete OFF interval still counted 26 arrivals, all within 60 seconds, and zero in each of the 18 complete post-grace minutes at 8.85/minute. The same-source 01:23 control hit all 18 minutes.

The first resumed birth was at 17:44:19.684745 UTC, the only birth in the first full minute after the vendor echo. The 17:44:20.659555 UTC controller tick still showed ON with 21,135 counted of the 29,600 daily allowance.

**HOLD** staging recovery. This was the eighth consecutive observed detector pass. The earlier intermittent OFF failure remains unexplained, so exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` stays active and unacknowledged. OLD and PM disposition `1577017577119416382`. Next reads at the actual projected 19:23:20 UTC OFF and 19:43:20 UTC ON ticks, subject to cap or replan. P10 remains independently held.

## Nov 30 Birth Cap 19:23 UTC OFF and retained interim read

The contemporaneous 19:23 UTC owner read was missed. The controller requested OFF at 19:23:20.709451 UTC and the vendor echoed inactive at 19:23:20.956105 UTC. The natural journal recorded a successful switch with zero pages. At the actual 19:31:18.329889 UTC read, 17 births were within the initial 60 seconds and two more were before 120 seconds. There were zero in each of the six complete post-grace minutes against 6.65/minute, derived from 133 births in the prior five minutes. The same source reproduced the 01:23 breach in 18/18 complete post-grace minutes.

**HOLD** staging recovery and keep exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` active and unacknowledged. OLD/PM interim disposition `1577045034182778883`. The actual ON echo and the complete OFF interval are separate from this interim read.

## Nov 30 Birth Cap 19:43 UTC ON and complete OFF grade

The 19:43:46.399433 UTC read confirmed the actual ON request at 19:43:20.457543 and vendor active echo at 19:43:21.388516 UTC. The 19:44:30.442687 UTC read found 19 arrivals in the full OFF interval, 17 in the first 60 seconds and two before 120 seconds. All 18 complete post-grace minutes had zero arrivals against 6.65/minute. The same retained source reproduced the 01:23 breach in 18/18 minutes. First resumed birth was 19:43:56.410077 UTC, and ten arrived in the first minute after echo. The controller stayed ON at 19:44:20.660889 UTC with 24,436 counted of 29,600.

**HOLD** staging recovery after the ninth consecutive observed detector pass. The intermittent failure remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` stays active and unacknowledged. OLD/PM receipt `1577047746484109525`. Next OFF/ON actual ticks projected 21:23:20/21:43:20 UTC, subject to cap or replan. P10 remains independent.

## Nov 30 21:23 UTC OFF and 21:43 UTC ON check

The natural OFF request was 21:23:20.683172 UTC, with the vendor echo inactive at 21:23:21.211267. The 21:23:37.590851 read confirmed the OFF event. At the 21:26:13.768553 interim check, all 33 eventual OFF-window arrivals were already retained. Twenty-nine occurred in the first 60 seconds, four in the following partial minute, and zero in the first complete post-grace minute. The interim disposition was sent in `1577073337341972582`.

The controller requested ON at 21:43:20.775249 UTC and received the active echo at 21:43:21.598883. Actual read at 21:43:38.280070 verified the returned ON state. The follow-through read at 21:44:31.945487 measured zero arrivals in all 18 complete OFF minutes after grace, against threshold 8.8/min from 176 births in five baseline minutes. The same source reproduced the earlier 01:23 breach in 18/18 minutes. The first new arrival after ON echo was 21:43:51.723917 UTC, with eight in the first minute after echo.

**HOLD** staging recovery after the tenth consecutive observed pass. The intermittent cause remains unverified. Keep exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` active and unacknowledged. Final OLD/PM receipt `1577077952993165486`. The current schedule projects 23:23:20 UTC OFF, 23:43:20 UTC ON and Dec 1 00:00:20 UTC rollover, subject to daily cap/replan and actual tick. The P10 recovery hold remains independent.

## Nov 30 daily backstop and 23:23 / 23:43 UTC checks

The daily truncation receipt records 29,604 births against an allowance of 29,600 at 22:33:20.403526 UTC. The controller requested OFF at that tick and the vendor echoed inactive at 22:33:20.671650 UTC. The 23:23 tick ran with zero pages, recovered at 23:41:10.327283 UTC. At the 23:43:24.916591 UTC read, the actual 23:43:20.673457 UTC tick had kept the controller OFF. There was no new switch request at either projected boundary.

In the retained births from the actual 22:33 OFF request through the 23:43 read, 33 arrived in the first 60 seconds and zero in 68 complete post-grace minutes against 8.95/minute, derived from 179 births in the five baseline minutes. The same reader reproduced the Nov 30 01:23 breach in 18/18 complete post-grace minutes. This grades the daily backstop interval. The cause of the earlier OFF/ON failures remains unverified.

**HOLD** staging recovery. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` stays active and unacknowledged. OLD/PM receipt `1577107855784411269`. Take the Dec 1 rollover on its actual tick around 00:00:20 UTC and verify the first minute after any new active echo. P10 remains independent.

## Dec 1 UTC rollover and first minute readback

The controller requested ON at 00:00:20.766915 UTC and the vendor echoed active at 00:00:21.549302 UTC. The actual 00:00:33.245639 UTC read confirmed the transition. The retained Dec 1 file was still missing at that first read, 11.696337 seconds after the echo. At 00:01:29.852470 UTC the file showed nine arrivals in the full first minute after echo, with the first at 00:00:50.294461 UTC. The service remained ON at the 00:01:20.389869 UTC tick.

The completed Nov 30 daily-capped OFF interval had 33 arrivals, all in the first 60 seconds. There were zero in 85 complete post-grace minutes through UTC midnight at 8.95/minute. The earlier failed cyclic switch and the intermittent cause remain unresolved. **HOLD** staging recovery with exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` active and unacknowledged. OLD/PM receipt `1577112457091096597`. The resumed plan projects the next OFF/ON around 00:38:20/00:57:20 UTC, subject to cap, replan and actual tick. P10 remains independent.

## Dec 1 00:38 UTC OFF and 00:57 UTC ON check

The controller requested OFF at 00:38:20.636790 UTC and the vendor echoed inactive at 00:38:20.888008 UTC. The actual 00:39:13.113213 UTC read confirmed the transition. At 00:44:22.676911 UTC the retained file showed 50 births since OFF, 49 within the first 60 seconds and one in the partial minute. All four complete post-grace minutes then had zero births.

The controller requested ON at 00:57:20.466322 UTC and the vendor echoed active at 00:57:21.251206 UTC. The actual 00:57:29.944175 UTC read confirmed ON. The completed 00:58:27.865676 UTC read had zero arrivals in all 17 complete post-grace minutes, against 7.5/minute from 150 births over the prior five minutes. The first minute after ON echo recorded 17 births, first at 00:57:52.125700 UTC. The Nov 30 01:23 same-reader 18/18 breach remains the positive control documented above.

**HOLD** staging recovery. This interval passed, and the earlier failure condition remains unresolved. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` stays active and unacknowledged. OLD/PM receipt `1577126754018005135`. The current plan projects OFF around 02:38:20 UTC and ON around 02:57:20 UTC, subject to cap, replan and actual tick. P10 remains independent.

## Dec 1 02:38 UTC OFF and 02:57 UTC ON check

The natural OFF request was 02:38:20.497713 UTC and the vendor echoed inactive at 02:38:20.752295 UTC. At the actual 02:48:09.805814 UTC interim read, ten births were retained, all in the first 60 seconds. Eight full post-grace minutes had no births. OLD/PM receipt 1577154451548938312.

The natural ON request was 02:57:20.808580 UTC with an active echo at 02:57:21.748796 UTC. At 02:57:29.798056 UTC the ON transition was verified. The 02:58:32.406464 UTC follow-through counted ten OFF-window births, all in grace, and zero births in all 17 complete post-grace minutes. The threshold was 8.25/min against 165 births across the five preceding minute buckets. The first minute after ON echo recorded eight births, beginning at 02:57:52.744009 UTC. The prior Nov 30 01:23 same-reader 18/18 breach remains the positive failure control.

**HOLD** staging recovery with the earlier breach and its intermittent cause unverified. Keep exact 6196e6cd-07c2-4268-86cf-7c9d77d50e46 active and unacknowledged. Final OLD/PM receipt 1577156981658222664. The next projected OFF and ON are 04:38:20 and 04:57:20 UTC, subject to daily cap, replan and actual switch. P10 remains independent, at natural safe release or 03:12 UTC.

## Dec 1 04:38 UTC OFF and 04:57 UTC ON check

The natural OFF request was 04:38:20.414829 UTC and the vendor echoed inactive at 04:38:20.674374 UTC. The retained interim read at 04:51:06.219008 UTC found 13 births, all in the first 60 seconds. Ten complete post-grace detector minutes had zero births against 4.4 births per minute, derived from 88 births in the five complete baseline minutes. OLD/PM receipt `1577185282766409807`.

The natural ON request was 04:57:20.644044 UTC and the vendor echoed active at 04:57:21.432080 UTC. Verified ON at 04:57:40.927287 UTC. The completed 04:58:32.641644 UTC read verified the same 13 OFF births in grace and zero births in all 17 complete post-grace minutes. Five births arrived in the first complete minute after the vendor's active echo, with the first at 04:57:57.972313 UTC. The prior Nov 30 01:23 same-reader 18/18 breach remains the positive failure control.

**HOLD** staging recovery with the earlier intermittent OFF failure unresolved. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` remains active and unacknowledged. Final OLD/PM receipt `1577187162753990879`. The current 7,200-second plan projects OFF and ON at 06:38:20 and 06:57:20 UTC, subject to the daily cap, replan and actual switch. P10 remains independent at safe natural release or the 05:12 UTC summary. Keep conditional Guard 05:23:04 UTC.

## Dec 1 06:38 UTC OFF and 06:57 UTC ON check

The scheduled OFF request was 06:38:20.440345 UTC with vendor inactive echo at 06:38:20.688453 UTC. The actual interim read at 06:50:52.593157 UTC recovered those timestamps and measured 15 births since OFF, 13 in the first 60 seconds and two before 120 seconds. All ten complete detector minutes had zero arrivals. The controller was OFF at its 06:50:20.464288 UTC tick.

The scheduled ON request was 06:57:20.655435 UTC with vendor active echo at 06:57:21.457598 UTC, verified at 06:57:34.483658 UTC. The completed 06:58:28.726989 UTC read found the same 15 OFF arrivals in the initial tail and zero births in all 17 complete detector minutes, against 5.35 births per minute from 107 births over the preceding five full minutes. The same reader reproduced the Nov 30 01:23 positive control with all 18 complete minutes in breach at 6.0/minute. Four births arrived in the first minute after ON echo, first at 06:58:02.717084 UTC. The controller still showed ON at the 06:58:20.714874 UTC tick with 8,270 births counted against the 29,600 daily allowance.

**HOLD** staging recovery. This OFF interval passed and ON resumed. The earlier intermittent failure remains unexplained. Exact `6196e6cd-07c2-4268-86cf-7c9d77d50e46` remains active and unacknowledged. The next projected natural transitions are 08:38:20 UTC OFF and 08:57:20 UTC ON, subject to daily cap, replan and actual ticks. OLD/PM receipt `1577217350162456587`. P10 holds and the conditional Guard proof remain independent.
