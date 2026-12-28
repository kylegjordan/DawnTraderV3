# B-CHECKER-REPACK-KILL — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (as declared in the scope, `45abe5861`)
Row 1j2 · KD-264 · #1278 · owner CC-INFRA · status: **r12 (12-26) — Langston CONFIRMED r11; his two Step-3 conditions and three notes written in (unreadable-store residual, key
count by parsed field, fold body, one_shot, ack on the fold row). r11: key bound restated (3 + 1 per distinct result + 1 per resolve), fold key carries the result,
counter counted from the whole store; templated OnFailure with a new handler; no ExecStopPost. r10 (12-26) — Langston's r9 items folded: F1 figure corrected (3 of 9, not 5), F2 per-occurrence cap, F3 condition-failure
page distinction. r9 (12-26) — Langston's r8 CHANGES-NEEDED folded: summary leg re-measured from a fully classified journal (copy deploy-readable),
r8's "peak not logged" corrected, a gc-side `ExecCondition` makes the exclusion structural on the start path; gc page per-occurrence and exercised;
resolve-only rule in P7 and in the `gov-staleopen` alert body (P4c); comment span cite fixed. r8: Langston's r7 CHANGES-NEEDED folded: the summary exclusion re-sourced to the HEALTHY period (Dec 2–15 journal);
P4b states checker rows become resolve-only; his `7051cf96` disposition recorded; A7's forward sentence cut; sequencing → PM. r7: Langston's r6 CHANGES-NEEDED folded: P7's acknowledged-row sentence withdrawn (wrong on both legs); P4 gains
a coverage gap and P4b (the 24 open checker conditions carry no column key); A2/A7 bodies corrected; P6(b)'s bar sources the summary exclusion.
r6: his three r5 items folded (P7 carries the acknowledged-row mutes; A7's release-hour projection refuted; P6(b)'s pass bar named before the arm). r5: Langston's rulings on r4 folded: P4 FOLDS here with four conditions; P6 takes option (b) with five;
P1 and P5 amended. The DEPLOY_WINDOWS row is still owed (below), so the PROCEED cannot land until it does (his agreement, not a send-back).** `#1278`'s HOME now points at this row (item 3).

**DEPLOY_WINDOWS row: OWED, and r13 moves WHERE it lands, not whether (Langston `1586419496355106870`).** The Step-2 PROCEED stands
now. The rule: the `open` row is on the branch before the edge that installs the thing it observes. For checker code that edge is the
merge onto `migration/aws-supabase` (the clone pulls it within 30 minutes, P4b r13), and `dt-deploy` reads the register from that branch
(`scripts/obs-windows.py`), so a row on this topic branch is not filed. ⇒ **the row is in, or before, the commit that carries the checker
code onto the review branch.** That merge waits for PM's release-done anyway (new `open` rows frozen since 1585641629174202401), so the two
gates are one. Its shape, drafted for that commit and not filed yet:
- `type` open · `batch` B-CHECKER-REPACK-KILL · `owner` CC-INFRA · `opened_at` the merge time · `review_by` the merge + 7 days;
- **`until_event`, not `end`:** *"the first foreground cleanup in the checker clone completes under the new unit, and the clone is back to
  1-2 packs"* — an event measured from the clone, never a date; `expected_by` is the latest time that event should have happened, after
  which the window reads stale and the owner is woken;
- `disturbs`: what a deploy inside it costs — it does not touch the checker clone, so it disturbs nothing directly; it is filed so the
  window is visible, with an owner, on a 2-CPU / 4 GB box against the measured gc peak (A10);
- **its limit, stated:** pack growth follows pushes and nothing gates pushes, so the row covers `dt-deploy` and visibility only, not the
  thing that moves the pack count (Langston).
Step 4 is reviewed at this topic's sha, re-hashed, with OFF-BRANCH provenance stated in his ruling: for this component the graded ref is
the install, so §4's order cannot be met as written, and holding the merge is the lever.

## 0. Previously stated vs now

- **PREVIOUSLY STATED (scope §2):** the tick's fetch and merge run with `-c gc.auto=0 -c maintenance.auto=false`, so the cleanup
  "never starts inside the tick". **NOW:** a tick runs THREE git commands that can start the cleanup, not two. The third is the
  checker program's own fetch (A3). **REASON:** the census of fetch sites (A3, A5) found it. Plan item P1 carries the setting by
  environment instead, so all three commands inherit it.
- **PREVIOUSLY STATED (r2, A4 and P4):** three alert sites can leave an untracked copy if a tick is killed. **NOW:** eight.
  **REASON:** a full census of the poller's adds at `9d4b1cc3a` (A4, r3).
- **PREVIOUSLY STATED (A7):** "from 1 pack at 23:39Z Dec 23, 50 packs falls around 09:40Z Dec 25 — inside the release hour". **NOW:** refuted —
  the clone held 29 packs then and 31 at 11:28:31Z Dec 26, 19 short of the limit. **REASON:** packs follow pushes, not the clock;
  Langston, r5 reply 2026-12-26 (staging read 11:28:31Z): 2 packs on Dec 23, 27 on Dec 24 (to 20:40:25Z), **0 on Dec 25**, 2 on Dec 26 (09:42:12Z, 11:12:14Z) — 37.0 h and ~74 ticks with
  no new pack. The Dec 25 slot did not run, so its quiet hour is **not** evidence the pause plan works. A7's mechanism stands.
- **PREVIOUSLY STATED (r4, A10):** worst-case headroom 746 MiB. **NOW:** 758 MiB. **REASON:** r4 double-converted the gc peak;
  arm D's 962,748 KB is 940.2 MiB (Langston). Still under the 1 GiB line; P6's ruling is unchanged.
- **PREVIOUSLY STATED (r12, P4b):** install is one moment. **NOW:** two. The checker code installs itself on the next tick after
  the merge; the units and P4b's backfill are hand-run, and P4b runs only after a check that the checker clone holds the P4/P4c commit.
  **REASON:** Langston `1586419496355106870`, from the clone's auto-redeploy drop-in, read live.
- **PREVIOUSLY STATED (scope §2, item 6, F5):** a second site with the defect, if found, folds into this batch. **NOW:** one was
  found, the weekly database-map job (A5). **REASON:** census.

## 1. Audit

Every staging read below was read-only, as root, on Dec 24 between 13:05Z and 13:35Z unless dated otherwise. Code is quoted at
`origin/migration/aws-supabase` (head `d84c5176da1279f76714532175f198d46efa1e7d` when read).

### A1. How long a checker run takes (the C-2 budget)
Population: every `governance-checker.service` start in the retained journal, Dec 2 10:57Z to Dec 24 12:40Z, 1,060 runs.
- Whole unit: min 7.6 s, p50 12.1 s, p90 14.7 s, p99 18.7 s, max 22.0 s.
- Startup fetch + merge: p50 1.9 s, max 3.5 s.
- Poller alone: min 6.0 s, p50 10.2 s, p90 12.8 s, p99 16.2 s, max 19.1 s.
- 0 failed, 0 without an end line, 0 skip lines. **This zero has no positive control:** the parser was not shown to catch a
  planted failure line. NOT RE-READ.
- **What it means for C-2:** the scope lets a tick wait up to 90 s for the lock inside `TimeoutStartSec=120`, leaving 30 s. The
  worst run seen took 22.0 s, ~~so the margin is 8 s (27%)~~ (SUPERSEDED at Step 4: see the correction below). Plan item P3.
- **CORRECTED AT STEP 4 (12-28; Langston `1586897834022801409`).** PREVIOUSLY STATED: whole-unit max 22.0 s, margin 8 s
  inside 120 s. NOW: over the later window 12-05 08:58Z to 12-27 23:48Z (1,087 invocations, start to end line, 0
  incomplete) the whole unit's max is 32.5 s (12-27 18:48:53Z, the tick in which the clone's own automatic gc ran;
  next highest 22.0 s, which reproduces this table's max as a positive control), p50 12.3 s, p99 18.3 s (nearest rank; 17.8 s linear-interpolated; this read 17.7 s, no named convention, until
  Step 4). REASON: the
  table above was never re-run on the newer window. Against 120 s the margin would be about -2.5 s; Step 4 C-2 already
  raised the unit's `TimeoutStartSec` to 300 in the batch's drop-in, which leaves 177.5 s after a full 90 s wait.
  The wait and the ceiling ship in the same drop-in file, so the 120 s case is unreachable after install.
  Also on this window, one invocation (12-26 06:41:58Z, `f754f51c`) ran the poller and wrote no tick line: systemd stopped it with TERM
  at 06:42:07Z among the service restarts of that morning's `apt-daily-upgrade` and started a fresh tick 0.04 s later,
  which hit a name-resolution failure and ticked `opened=0` (its fetch-failure alert `6c0155b3` minted and is resolved).
  The unit instrument counts it complete (its end line is `Failed with result 'signal'`), so "0 incomplete" holds and
  "0 failed" does not on this window: 1 failed. The cleanup job's same case pages as `signal` by design
  (`checker_gc.py:67`). A `system.slice` "killed by the OOM killer" notice at 06:42:02Z is not a kill: the kernel log
  holds kill lines (that day 02:04:54Z to 06:04:46Z, all in `token-watch-followup`'s own memory group) and has none
  from 06:40Z to 06:43Z; all four such notices since 11-01 (12-18, 12-23, 12-26, 12-27) sit within two minutes after a
  systemd reload or re-exec, none with a kernel kill line. The check anyone can re-run without root:
  `/sys/fs/cgroup/system.slice/memory.events.local` reads `oom_kill 0` while the slice's hierarchical `memory.events`
  reads `oom_kill 940` (staging up since 03-30, no reboot; Langston, Step 4), so nothing in `system.slice` itself
  was ever killed. No work; the headroom premise is unchanged.

### A2. The killed cleanups, counted
- "Found left-over process (git) in control group while starting unit": **54 lines = 18 starts × 3 processes** — Dec 4 00:28:02,
  Dec 7 21:28:58, Dec 21 11:36:50, and 15 consecutive starts on Dec 23 from 16:39:13 to 23:39:27.
- The 15 held files (14 `tmp_pack_*` + `tmp_idx_4thvYR`) have mtimes 16:39:26 to 23:09:42Z Dec 23, each about 13 s after a tick
  start; sizes 0.26 MB to 553.5 MB. Their total is the clone's `size-garbage`, 4,353,442 KiB (13:06Z read).
- The 23:39 tick's cleanup **finished**: a 553,989,325 B pack appeared at 23:39:44Z. Packs then went 1 → 20 by 13:06Z Dec 24.
  **r7:** that is a busy-day count, not a rate — packs follow pushes (Langston's 12:34Z read: Dec 24 27 packs, every tick; Dec 25 0;
  Dec 26 3 by 11:42Z). No per-hour figure is used anywhere below.
- The clone sets neither `gc.autoPackLimit` nor `gc.auto`; git 2.43.0 defaults are 50 and 6700.

### A3. Which git command starts the cleanup — three per tick, not two
- The drop-in `/etc/systemd/system/governance-checker.service.d/20-auto-redeploy.conf` (sha256
  `41c2a4b556fec011f64ccf214c58a5e11af5280ab46f06b33a8e71a885b24e55`, 526 B, root:root 0644, mtime 2026-07-11) runs two
  non-fatal `ExecStartPre` lines: `git -C … fetch --quiet origin` and `git -C … merge --ff-only origin/migration/aws-supabase`.
- **Both fetch and merge run the automatic cleanup when they finish.** At 23:39:27.493 the merge (pid 1662171) printed
  "Fast-forward"; at 23:39:27.503, 10 ms later and between the merge's own output lines, pid 1662193 printed "Auto packing the
  repository in background". The journal does not log a parent pid, so **"the merge started it" is inferred from the timing and
  the interleaving.** The other 14 Dec 23 starts were not attributed.
- **The third: the poller's own fetch.** `scripts/governance-checker/checker.mjs` `resolveGovRefSha()` runs
  `git fetch --quiet origin` (:101) once per tick; `ensureFetched()` (:69) is a second site that is skipped once the first has run
  (`_fetchedThisRun`). The scope's `tick.sh` (§2) sets `-c gc.auto=0` on its own fetch and merge only, then `exec`s the poller,
  whose fetch would still start a cleanup. → P1.
- Every other git call in the checker package is a read (`log`, `show`, `ls-tree`, `rev-parse`): `census.mjs:853`,
  `checker.mjs:52`, `exceptions-preview.mjs:24`, `heartbeat-differential.mjs:88`, `ledger-rows-preview.mjs:22`,
  `plan-lines-preview.mjs:150`, `poller.mjs:539,688,889,1047`. NOT RE-READ: whether any of these can write.

### A4. What a run killed part-way loses
- The poller writes its state with `writeStateAtomic` (`config.mjs` "THE ATOMIC STATE WRITER": temp file + fsync + rename) at three
  points, each the last act of its path (`poller.mjs` ~:1076 failed fetch, ~:1156 unreadable rulebook, ~:1271 normal end). A kill
  before the save loses that run's state change; the file is never torn.
- `/var/lib/governance-checker/` holds no `*.tmp` file now (listing read 13:3xZ; the directory listing itself is the control). So no
  writer has been killed between its write and its rename in a way that left debris.
- **The sink question, answered (read at `origin/migration/aws-supabase`, head `44f67197a`; the mechanism is NOT RE-READ by a
  fresh reader).** The queue's duplicate guard runs only when the add carries `--dedupe-key` (`system-alerts.ts` `addAlert`, the
  B-NEW-51 block: "Callers that omit `dedupe_key` get the original always-append behavior"). The poller passes that key only on its
  verification alerts (`storeDedupeKey`, `poller.mjs` ~:980/:985); its graded governance alerts (`poller.mjs` :1170, :1208, :1223)
  carry the key in their metadata only, and skip an add only when the key is already in the saved state
  (`if (!state.openAlerts[a.dedupeKey])`). The per-tick reconcile (`liveAlertIds` + `decideStaleOpenAlertDrops`, ~:1093) only
  DROPS saved ids that are no longer live; it never adopts a live alert missing from the state, and the orphan sweep (:1255) walks
  the saved keys only.
  ⇒ **A tick killed after an add and before its state save leaves that alert unknown to the checker** — the next tick mints a second
  copy, and the first is never resolved by the checker. Verification alerts are recovered (the queue returns the existing row).
  - **r3 — the add-site census, re-derived at `9d4b1cc3a` (a fresh reader's lead).** r2 named three sites; there are **eight
    adds with no store key**, each saved only at the tick's end: the graded three (`poller.mjs:1172`, `:1210`, `:1225`), the
    fetch-fail pair (`:1062`, `:1067`), the drift alert (`:1107`), the rulebook-unreadable alert (`:1149`) and the weekly leg's
    failure alert (`:1019`). The weekly leg's own add (`:998`) carries a store key and saves at the add (`:1008`), so it is
    covered. The duplicate is also avoided when the condition has cleared by the next tick, but the first copy is then still
    orphaned. → P4 now covers all eight.
  ⚠️ **Today's defect does not reach this:** at unit end only the LEFT-OVER git processes are killed; the poller has already exited
  and saved (A1: 0 runs without an end line). **The 120 s start limit is what could reach it** — today with a 98 s margin over the
  worst run, and after P3 with 8 s once a tick has waited 90 s for the lock.

### A5. Every git fetch / clone / pull site on staging (scope F5)
Searched: `/usr/local` (recursive, without node_modules and .git), `/etc/systemd/system`, `/lib/systemd/system`, `/etc/cron.*`,
`/var/spool/cron/crontabs`, every `/opt/*/` except the checker clone itself, and the root and deploy crontabs.
**Control:** the same search finds the drop-in. A first pass that left out `/usr/local/lib` missed the database-map runner; the
recursive pass found it.

| site | repo | user, unit shape | starts a cleanup? | killed at unit end? |
|---|---|---|---|---|
| checker drop-in (fetch, merge) | checker clone | deploy, oneshot | yes (A3) | yes — 18 starts |
| checker poller fetch (`checker.mjs:101`) | checker clone | deploy, same unit | yes | yes |
| **`dt-db-map-weekly` → `dt-db-map-runner.mjs:67`** `git fetch --no-tags origin migration/aws-supabase` | **checker clone** (`REPO` default `/opt/governance-checker/DawnTraderV3`, `:8`; no override in the unit) | deploy, oneshot, `UMask=0077`, own lock `/run/lock/dt-db-map.lock`, Sundays ~06:33Z | yes, same mechanism | yes, default kill mode |
| `dt-deploy:277` `git fetch origin` | app repo `/home/deploy/dawntrader` | deploy via ssh, not a unit | yes | not by a unit; NOT RE-READ whether an ssh logout kills it |
| `dt-install-drift` | — | — | no fetch call (the one "fetch" at :388 is a docstring) | — |

- The database-map job's retained journal (21 lines, from Dec 6, three runs) shows no "Auto packing"; the same search over the
  checker's journal since 23:00 Dec 23 finds 2. It has not hit yet, but it shares the defect and the clone, and it does not take the
  checker's lock. → P5.
- The app repo: 35 packs, 0 tmp files, no gc.log or gc.pid, garbage 0 (13:2xZ). Below the 50 default.

### A6. A skipped tick — what is lost and what pages (scope C-2)
- A tick the gc lock skips never starts the poller, so it writes nothing: `lastTick`, `openAlerts` and the fetch-fail streak all
  keep the last real tick's values. Each tick grades from scratch at the fetched ref (`poller.mjs`: `decideAlerts` over the
  enforceable set at `gradedRefSha`), so the next real tick 30 min later raises or resolves whatever the skipped one would have,
  one tick late. **Nothing accumulates that a later tick must catch up.**
  - **r3 corrections (fresh reader, re-derived at `9d4b1cc3a`):** "from scratch" was too strong. A tick reuses `state.json` (open
    alert ids, the fetch-fail streak, the weekly week and ref) and grades a window of recent commits, not the whole history. Two
    real losses from a skipped tick: a condition that arose and cleared inside the skipped 30 minutes is never alerted; and the
    weekly census catches up only within its ISO week, so losing every remaining tick of a week loses that week's run (one skip
    does this only if it was the week's last eligible tick). `Persistent=true` adds nothing here: the timer is monotonic
    (`OnUnitActiveSec=30min`), so no catch-up run follows a skip.
- **What pages:** the heartbeat raises `governance-checker-silent` when `lastTick` is older than `TICK_MINUTES × HEARTBEAT_MISS_LIMIT`
  = 30 × 2 = **60 min** (`config.mjs:235-236`, `heartbeat-check.mjs:54-59`, strictly greater). One skip leaves the gap at ~60 min
  plus the tick's drift, so a single skip can page at the boundary and two in a row always do. ⇒ the plan treats one skip as
  normal and a page as the signal; no new alert condition.
- **How often a skip can happen:** only if a gc is still running when a tick has waited its 90 s. The measured gc is 9–10 s (A9),
  so a skip needs a gc nine times slower than measured. That is the limit stated, not a prediction.

### A7. Why it started on Dec 23 — INFERRED, not measured
- Before Dec 23 the journal shows three single kills (Dec 4, 7, 21; A2), each followed by a tick whose cleanup finished. On Dec 23
  every tick from 16:39 to 23:09Z started a cleanup and lost it (15 in a row), and the 23:39Z one finished.
- Read: the cleanup starts when git's own count crosses its line (`gc.autoPackLimit` 50 packs, or 6,700 loose objects; A2), and
  once over the line **every** tick starts one until one finishes. **r7: the onset date is NOT derived** — the earlier "~34 h later" came
  from projecting a busy-day count as a clock rate, which is as unsupported backward as it was forward (§0). Which line it crossed, and
  when, is not in any log I can read. Not load-bearing on P1/P2, which act on the mechanism, not the date.
- **Why a release window needs cover:** once the clone is over its line, any tick can start a cleanup, and no clock projection says when
  the line is crossed (packs follow pushes; §0). The pause plan (`e0b551d86`) covers whichever release hour that lands in.

### A8. System Impact Map and System Manual — read at `origin/migration/aws-supabase`
- The System Impact Map covers the checker as an alert writer (B-GOV, ~:1111), its state contract with the heartbeat (`#637`,
  ~:4088) and its Monday gate (~:1322). **It says nothing about the clone's own git upkeep:** `repack`, `git gc`, `gc --auto` and
  `autoPackLimit` return 0 lines of 4,336, with the same search returning `/opt/governance-checker` (~:1326) as its positive
  control. ⇒ **a governance gap**: the clone is a component with a background writer (git's own cleanup), shared state (the
  pack files the tick and the gc both touch) and a blast radius (the staging disk and memory, A10). Plan item P7 adds it.
- The System Manual's scope (§9 rule 4) is trading architecture and maths; a crew-tooling clone is System Impact Map scope only.
  Judged N/A for the System Manual, stated so it can be challenged.

- `REVIEWER: claim-only · three mechanism claims (A3 writers, A4 orphaned add, A6 skipped tick) — what other states fit · HITS: 8 add sites not 3; a mid-tick save on the weekly leg; "from scratch" overstated; weekly ISO-week loss; partial-clone lazy fetch (hypothesis) · re-derived y (first four at `9d4b1cc3a`; the fifth goes to the A10 read)`

### A9. The reproduction — RAN Dec 24 14:41:02–14:43:44Z, rc 0 (receipts: start 1585667586631274506, finish 1585670027196239878; PM accepted it as a report, 1585670149627846667)
Five scratch copies of the live clone under `/root/ic_1j2/` (HEAD `3d8ca6835`, 21 packs, 0 tmp each), each run as a transient unit
with the live unit's stop settings; `gc.autoPackLimit=5` on the command line only, so a copy of 21 packs is over the line. Logs kept
at `/root/ic_1j2.log`, `_a2.log`, `_a3.log` (removed at close) and copied to the session scratch (sha256 `9081a816…`, `486a7389…`,
`c92e2f37…`).
| arm | what it ran | result |
|---|---|---|
| A | today's tick shape (fetch; merge; a 10 s stand-in for the poller) | the merge printed "Auto packing the repository in background" 6 ms after "Fast-forward"; the cleanup **finished** inside the 10 s: 21 packs → 2 |
| A2 / A3 | the same with a 1 s and a 7 s stand-in | the unit ended first and the cleanup **never completed**: packs stayed 21 — **the kill is reproduced** |
| B | fetch + merge outside any unit | the detached cleanup was gone after 9.7 s |
| C | the fix (P1's variables on fetch and merge), cold cache (1,885 files dropped) | **no cleanup started** in the tick; the separate `gc --auto` then took **9.07 s wall, maxrss 951,152 KB**; 0 left-over git processes |
| D | `gc --auto` with planted temp files dated 15 days and 1 day old | 15-day files **pruned**, 1-day files **kept** (git's two-week default); 9.73 s, **maxrss 962,748 KB** |
| E | warm-cache `gc --auto` | 9.8 s |
| L1 / L2 | the lock, both ways | gc holds it, a tick starts: "gc running, tick skipped" at 90.0 s · a tick holds it, the gc starts: "tick running, skipped" at 0.0 s |
- ⛔ **NOT reproduced: the half-written temp files.** In A2/A3 the cleanup was killed before it reached the stage that writes
  `tmp_pack_*`, so no debris was left. The 15 live files are explained by a kill DURING the write stage (their mtimes sit ~13 s after
  each tick start, A2), which the arms did not hit. The mechanism is the same kill; the debris is inferred, not reproduced.
- The live clone was unchanged throughout (21 packs, 15 tmp before and after every arm); free space stayed above 32.7 GB and each
  arm's scratch was removed with the free-space difference under 100 MB.

### A10. The memory a cleanup takes, and what else is on the box when it runs (PM 1585670149627846667)
- **The cleanup's own peak: 951,152 KB cold and 962,748 KB with temp files to prune (arms C, D) — about 0.93 GiB, for about 10 s.**
  Staging has 4 GiB of RAM. The checker unit runs with `MemoryMax=infinity`, so today nothing caps it, and the planned gc unit (P2)
  inherits nothing either unless P6 sets it.
- **What runs at the same time — from the unit files at the ref, NOT from a staging read** (PM: no more staging today; the live
  timer list and the memory each process actually holds are owed at the next allowed read, outside 02:00–03:15Z, 08:00–10:30Z and
  the 17:30–19:15Z freeze reading):
  | always or near-always | cap at the ref |
  |---|---|
  | the DawnTrader app (PM2) | none known — the one process whose loss costs trading; its resident size is OWED |
  | `token-watch-followup` (hourly; runs 95–105 min when it completes, so it can run into its own next hour) | `MemoryMax=512M` |
  | `token-watch-birthcap` (every minute at :20 s) | `MemoryMax=192M` |
  | `governance-checker` tick (every 30 min, drifting) + heartbeat (15 min) | `infinity` |
  | `dawntrader-watchdog` (5 min), `dt-pfc-obj5-expire` (:00), `dawntrader-logrotate` (hourly) | small, NOT RE-READ |
  | scheduled hours to avoid | |
  | `token-watch-summary` at :12 | `MemoryMax=384M` |
  | 04:30Z tier, 05:15Z install drift, 05:30Z cold-offbox, 06:00Z store watch, 06:30Z Sunday database map, 07:15Z map stale | various |
- **Arithmetic, worst case named:** follow-up 512 MiB + summary 384 MiB + cleanup ~0.93 GiB ≈ 1.8 GiB before the app and the
  kernel. That fits in 4 GiB **only if the app's resident size is under about 2 GiB** — the number that is OWED. ⚠️ If memory runs
  out, the kernel chooses what to kill; nothing today makes that the cleanup rather than the app.
- **THE LIVE READ, 2026-12-26 10:31:13Z (root, read-only; script `ic_1j2_a10.sh`, output kept in my scratch; snapshot, single-moment, not decision-grade on its own):**
  - RAM 3,814 MiB total, 1,604 used, 1,883 cache, **2,210 MiB available**, no swap.
  - **The app (PM2 `dist/index.js`, PID 1798845, up 19 days): 961,448 KB resident (~939 MiB)** — the OWED number. Next largest: the PM2 daemon 75,588 KB; everything else under 62 MB.
  - At this moment the follow-up was NOT running: since 12-15 14:42Z every start is killed about 18 s in (alert `1ab8d08e`, 260 kills; Token Watch's own batch).
    So this reading does NOT contain a follow-up at its cap. When that unit is healthy it runs 95–105 min an hour, i.e. almost always.
  - Unit caps confirmed live: follow-up 536,870,912 B (512 MiB), summary 402,653,184 B (384 MiB), birth cap 201,326,592 B (192 MiB); checker, watchdog and the database-map job `infinity`. (Current and peak read `[not set]`: the units were inactive at the read.)
  - **Timers near :40 (live list):** `sysstat-collect` :40 (every 10 min, tiny); `governance-checker` next 10:42:11Z (monotonic 30 min, so it drifts — the gc's `flock -n` makes a collision a skip, not a race); `token-watch-feed-watch` :44; `system-alerts-dispatcher` every 15 min (:44 now). Fixed-hour jobs as tabled above, plus `apt-daily-upgrade` (randomised, 06:41Z today) and `dt-db-map-weekly` Sunday 06:36Z.
  - Checker clone: 30 packs, 15 `tmp_` files (Kyle's, untouched), no git process running. Disk: 33,959,227,392 B available on `/` (56% used), above PM's 25 GB line.
  - **Reader hit 5 (a partial clone would let a lazy fetch become a fourth writer) — not found:** `git config --list --show-origin` in the clone, run as deploy, matched none of `promisor|partialclone|filter|gc.|maintenance`. The command's stderr went into the same output and holds no error, so the empty match is git answering, not git failing.
- **Arithmetic with the measured app:** available 2,210 MiB − gc 940 MiB (arm D, 962,748 KB) = **1,270 MiB** with the follow-up dead as now; with a healthy follow-up at its 512 MiB cap = **758 MiB** (r5; r4 said 1,258 / 746 from a double conversion). **The second figure is under the 1 GiB line P6 pre-registered** ("if the app's resident size leaves under 1 GiB of headroom at :40, the plan comes back before Step 3"). It does. See P6.

## 2. Plan (each item points at its finding)


- **P1 ← A3.** `tick.sh` exports `GIT_CONFIG_COUNT=2`, `GIT_CONFIG_KEY_0=gc.auto` `GIT_CONFIG_VALUE_0=0`,
  `GIT_CONFIG_KEY_1=maintenance.auto` `GIT_CONFIG_VALUE_1=false` before its fetch, so the fetch, the merge **and the poller's own
  fetch** inherit it. Nothing is written to the clone's config. Git 2.31 and later read these variables; staging runs 2.43.0. Laptop
  check (git 2.53, 12 packs, limit 5): fetch and merge with the variables started no cleanup; the same copy without them did, and
  then `gc --auto` with them removed went from 12 packs to 1. Staging proof is arm (c) of A9.
  **r5 fence (Langston):** `GIT_CONFIG_COUNT` replaces the list wholesale, so the run asserts the keys in effect (`git config --get gc.auto`
  and `maintenance.auto` under the tick's environment) rather than trusting the count. He confirmed no `env:` override on any git spawn in
  `checker.mjs`/`poller.mjs`, so the variables reach the poller's own fetch.
- **P2 ← A2.** The gc unit as scoped; its `gc --auto` runs with the variables removed.
- **P3 ← A1.** Keep the 90 s wait (8 s margin over the worst run seen), and say in the unit comment what happens when it is passed:
  the tick is killed at 120 s and loses only that run's state (A4).
- **P4 ← A4.** Make every add idempotent at the queue: pass `storeDedupeKey` equal to the add's own key at **all eight sites
  (r3 census: `:1019`, `:1062`, `:1067`, `:1107`, `:1149`, `:1172`, `:1210`, `:1225` at `9d4b1cc3a`)**, so a re-run after a kill gets the existing row's id back and saves it. The orphaned copy can
  then not arise. ⚠️ **This touches the checker's alert path, which is wider than the scope's tick and gc units** — it needs
  Langston's ruling on whether it folds here (disposition 1, the batch's new 90 s wait is what brings the kill within reach) or
  goes to its own item; and a check that no current key is shared by two rows that should stay separate. Not built until ruled.
  **r5 — RULED: FOLDS HERE (disposition 1), Langston, reply to `1586331959104245784` (2026-12-26 ~11:00Z).** He enumerated nine `.add(` sites, only `:998` keyed (`:980`/`:985`); `buildAddCommand:619/:623`
  emits `--dedupe-key` only when `storeDedupeKey` is set, and `addAlert` (`server/services/system-alerts.ts:522`, guard `:527-534` at
  `8479efd1b`) matches the column only — so the eight adds bypass the guard. Its own item would need a new plan row (Kyle's list, frozen).
  Conditions: **(1)** collision check RUN by Langston on the staging store ~10:55Z (6,588 rows, 456 non-terminal): 0 keys with more than
  one non-terminal row; 0 metadata-only keys that also exist as a column key; checker governance rows 21 active + 3 acknowledged, column
  null on all 24; positive control 26 `gov-` rows with a column key (all resolved); 30 of 482 `gov-` keys ever took more than one row, none
  in the Dec 23 16:39–23:39Z kill window. **Re-run at Step 4** (the store is mutable). **(2)** `:1066-1067` (fetch-fail escalation: resolve
  the info row, re-add at warning under the same key) is the one site where P4 changes behaviour: if the resolve does not land, the add
  returns the old row and the escalation is lost while `state.fetchFailSev` says warning (the sink at `:640-647` only warns). **Needs an
  exercised fence**, not inspection. **(3)** ~~the three acknowledged rows become mutes that survive a state-file loss~~ — **WITHDRAWN r7 (Langston, re-derived at
  `312f884d6`):** the guard compares the column only (`system-alerts.ts:531-533`) and all 24 open checker rows have it null, so it cannot
  see them; `liveAlertIds` (**`scripts/governance-checker/poller.mjs:656-670`**, a different file from the guard; its comment at `:649-655` at `d950b62fb`, ending "a store-read hiccup must never blind-prune a genuinely-open alert") reconciles by alert id and never adopts a missing live alert (A4). After P4 a state-file loss
  re-adds and mints a NEW column-keyed row beside an acknowledged one — the ack stops muting. See P4's coverage gap and P4b. **(4)** Queue-side idempotency **instead of** copying `:998`'s mid-tick save to the eight: the queue
  fix also adopts an already-orphaned row **that carries a column key**, which a mid-tick save cannot (r7: narrowed — today no open checker
  row does).
  **r7 — COVERAGE GAP (Langston r6 item 1(c)):** P4 covers only conditions whose first post-P4 add mints a column key. **The orphan-duplicate
  failure stays unfixed for every one of the 24 checker conditions open today** (21 active + 3 acknowledged, column null 24/24 at 12:30Z;
  positive control 26 column-keyed `gov-` rows, all resolved).
- **P4b ← P4 coverage gap. A one-time column backfill of the 21 ACTIVE open checker rows**, setting each row's column to the key already in
  its metadata, run once at install, re-running P4(1)'s collision check first (0 shared keys required). **The 3 ACKNOWLEDGED rows are excluded**
  and go to their batch owners for disposition before install (`B-BOOK-TRUNCATE-HOTFIX` Langston; `B-TOKEN-ECONOMY` and `B-VTS-REPLAY-GAPS`
  per their owners at the ref) — an infra batch does not turn an ack into a durable mute. Any acked row still open at install stays
  uncovered, stated, and a state-file loss mints a fresh active row beside it, which is visible.
  **r8 — owner disposition received:** `7051cf96-0bdf-4b12-89c0-f6ad00fd37f1` (`gov-staleopen:B-BOOK-TRUNCATE-HOTFIX`, Langston's, acked
  2026-08-25) **stays acknowledged, stays excluded, declared uncovered** — the batch is genuinely open (`GOVERNANCE_EXCEPTIONS.md:147`, re-justified
  `:148`); not resolved either, since that frees the key and the next tick re-mints while it is declared open. Other two owners still owed.
  ⛔ **r8 — P4b INVERTS THE ACK HAZARD, IT DOES NOT REMOVE IT (Langston r7 item 2):** after the backfill the 21 active rows carry a column key and
  the guard matches any non-resolved state (`system-alerts.ts:531-533` → `:534-537` returns the existing row), so **an ack on any of them becomes
  a durable mute** — and a `gov-staleopen` body invites one ("Confirm it is still legitimately open or close it"). Today they are ack-safe only
  because the guard is blind to them. ⇒ **After install, checker governance rows are RESOLVE-ONLY.** Stated here, in P7's SIM entry, and in the
  completion report. **UNAUDITED: the write path** — how the
  store takes a column update on an existing row (an append merged by id, or a CLI) is read before Step 3 as A11; if no reviewed write
  path exists, P4b falls back to the stated alternative: the 24 live conditions are declared uncovered in P7 and the completion report.
  **A11 (read r7, at `1447827460936188075cae997b8ade3030b29300`):** the store is one JSONL file rewritten whole under its lock (`readAllAlerts` `server/services/system-alerts.ts:413`,
  `mergeAlertMetadata` `:910` = `withLock` → mutate the found row → `writeAllAlertsAtomic`/`writeDurably`). There is no column-update path today, but
  there is a one-time-backfill precedent of exactly this shape: `__backfillResolveProvenance__` (`:682`, no-clobber, inside the lock). So P4b is a
  new reviewed one-time function of that shape (no-clobber: only rows whose column is null, metadata key present, state `active`, checker
  producer), reached through the `system-alerts` CLI. ⚠️ **Coupling named:** that CLI runs the app checkout on staging, so P4b's code reaches
  staging only with an app deploy (`dt-deploy`) — it rides one, or the fallback (declare uncovered) applies. Which, is decided at Step 3 with PM.
  **r13 — INSTALL IS TWO MOMENTS, AND P4b RUNS LAST, ON AN ASSERTION, NEVER ON THE CLOCK (Langston `1586419496355106870`, Step-3 condition):**
  - **The code half installs itself.** P4 (the eight add sites in `poller.mjs`) and P4c (the `gov-staleopen` body) are checker code; the
    checker clone fetches and fast-forwards `origin/migration/aws-supabase` in `ExecStartPre` on every 30-minute tick
    (`20-auto-redeploy.conf`, Langston's live read 16:19:45Z Dec 26), so **the merge onto the review branch IS their install**, with no
    `dt-deploy` and no human step. The merge waits for PM's release-done; the observation-window row lands on the review branch in or before
    the commit carrying the checker code (the DEPLOY_WINDOWS note at the top).
  - **The unit half is hand-run** in PM's slot: P1 (`tick.sh` environment), P2/P3/P6 (the gc unit, its timer, its memory and OOM settings) and
    P5's runner (held under #1277 until PM answers). None of these reads the new poller code, so their order against the merge is free (my
    reading; Langston to confirm at Step 4). P4b is not in this half's free order: it is last.
  - **P4b's preconditions, each checked, in this order, any failure stops P4b with nothing written:**
    (1) **the checker clone contains the P4/P4c commit** — `git -C /opt/governance-checker merge-base --is-ancestor <P4 sha> HEAD` exits 0.
    Exit 1 means no tick has merged it yet: wait for the next tick and re-run the check, never assume the 30 minutes. Any other exit
    (a `safe.directory` refusal, an unreadable clone) is an instrument failure and stops P4b; it is never read as "not merged yet";
    (2) **the app checkout carries the backfill function** — the deploy record's sha contains P4b's commit (`merge-base --is-ancestor`
    against `/home/deploy/dawntrader-deploy.record`'s sha), or P4b's fallback (declared uncovered) applies;
    (3) P4(1)'s collision check re-run at that moment, 0 shared keys;
    (4) the acknowledged rows re-listed and excluded by id, as above.
  - **Why the order matters:** the backfill is what makes an ack on those rows permanent (`system-alerts.ts:531-533` at `86bdee197`,
    Langston's re-read), and P4c's body is what tells the person triaging not to ack. A backfill before P4c is live leaves rows that
    mute forever on one ack, with the old body inviting it.
- **P5 ← A5.** Fold the database-map job into this batch: its runner gets the same variables on its fetch, and it takes the
  checker's lock with `flock -n` (skip on a tick, as the gc does). **r5 (Langston): NOT `-n` — a bounded wait `flock -w` (the gc is
  9–10 s): a skipped tick retries in 30 min, a skipped weekly map loses the week.** The P5 order to PM also carries the database-map
  drift alert `3b286502` (open since 11-29, never acked, never hand-resolved). ⚠️ **The database-map job sits under the #1277 hold** (PM: hold the
  five folds, topic included). Changing its runner is an install on a held component, so the order goes to PM before Step 3.
- **P6 ← A9, A10.** The gc unit (P2) gets `MemoryMax=1536M` (1.6× the measured 0.93 GiB peak, so it never caps a normal
  cleanup) and `OOMScoreAdjust=500`, so that if the box does run short the kernel takes the cleanup, which loses less (it re-runs
  at its next timer, and arm D shows its temp files are pruned after two weeks), and not the app. `Nice=19`, `IOSchedulingClass=idle`
  as scoped. Its timer starts at **:40** past an hour — clear of the follow-up's :00 start, the summary's :12, the minute-:20
  birth cap's heaviest second, and every fixed-hour job above — and only in hours outside 02:00–03:15Z and 08:00–10:30Z. The
  timer choice is checked against the live timer list at the read A10 owes; if the app's resident size leaves under 1 GiB of
  headroom at :40, the plan comes back before Step 3.
  **r4 — IT CAME BACK (A10 live read):** the timer slot holds (nothing heavy near :40; a checker tick there is a skip by the shared
  lock). The headroom does not: 746 MiB worst case with a healthy follow-up, against the 1 GiB line. Two ways forward, for
  Langston's ruling: **(a)** accept 746 MiB, relying on `OOMScoreAdjust=500` to make the gc the kernel's choice and on its
  `MemoryMax=1536M`; or **(b, recommended)** also pass `pack.threads=1` to the gc through the same variables (the repack's delta
  search holds one window per thread, and staging has two CPUs), and measure that peak with arm D of the A9 repro at the next
  allowed read before Step 3. If the measured peak leaves ≥ 1 GiB worst case, P6 stands with (b); if not, it comes back again.
  NOT RE-READ: that `pack.threads=1` lowers the peak is a hypothesis until the arm runs.
  **r5 — RULED: option (b) (Langston, reply to `1586331959104245784` (2026-12-26 ~11:00Z)). (a) would override a fired pre-registration with no successor test.** Conditions:
  **(1)** positive-control the setting: report wall time beside peak (arms C/E/D ran 9.07 / 9.8 / 9.73 s on two CPUs); a one-thread run
  indistinguishable from those is evidence the setting did not take. Pass it as `-c pack.threads=1` on the gc command line (more legible
  in a unit file than the variables). **(2)** measure on a copy made at Step 3, not a 21-pack copy (the live clone is at 30 packs and refills
  with pushes, not the clock — r6: Langston retracted his "~1.46/h"; the count at Step 3 cannot be forecast, so the copy is made at the
  arm, in the same hour; peak tracks object count). **(3)** "loses nothing" was overstated: a killed gc is what produced the 15 held files and 4.35 GiB
  of `size-garbage`, and the two-week prune will not reach the Dec 23 files until ~Jan 6. Recoverable and better than losing the app, not
  free ⇒ **an OOM or MemoryMax kill of the gc unit must page** (its `OnFailure` path, specified at Step 3). **r9 (Langston r8 item 2):** the
  Token Watch pager keys per unit, so a second failure while the first row is open mints nothing — the 9 summary exit-75 failures in the journal window
  minted 3 rows (`522b7e22`, `e5e37576`, `e355618a`); the other 6 minted nothing while `e355618a` stayed open (Langston's measure, control 79
  rows on other keys those days), and the summary and follow-up keys have sat open since 12-15 (`b1fc5853`, `1ab8d08e`, both mine in the Token Watch batch). The gc's page
  is new in this batch, so its key is **per occurrence** (unit + systemd invocation id): every kill pages. And it is **exercised before close**:
  one gc run killed under its cap on purpose, the row shown, then resolved. Inspection cannot prove a page (#661 leg 3).
  **r11 — THE gc PAGE, AS NOW SPECIFIED (r10 text replaced; Langston r10 F2/F3).** Keys, with `<date>` the UTC date of the kill:
  the first 3 kills of a day page per occurrence, `<unit>:<date>:occ:<invocation id>`; from the 4th the key is `<unit>:<date>:<result>`, so
  repeats with the same systemd result fold into one open row, and a kill with a *different* result (`signal` where it was `oom-kill`)
  still pages — a suppressed add returns the existing row unchanged (`server/services/system-alerts.ts:531-537`), so folding on unit+date
  alone would freeze the body and hide it. **Bound, stated honestly: 3 + 1 per distinct result + 1 per resolve** — resolving a folded row
  (the required handling, P4c/P7) frees its key, so the next kill that day mints again. That is accepted: each extra row follows a human
  resolve. **The day's count** comes from the alert store itself — every row, any state, whose key starts `<unit>:<date>:occ:` — so a
  resolve or a reboot cannot reset it. **The count is an enumeration:** each row is parsed and its `dedupe_key` field compared — never a
  text match on raw lines, since this handler's own bodies and metadata quote these keys and a substring count would tip it into fold mode
  early. **Store failure, stated precisely (r12):** a row that will not *parse* is skipped and the handler pages per occurrence; but the count
  and the page are the same file, so a store that cannot be *reached* (missing, permissions, a wedged lock) fails the page too — toward
  silence. What covers that residual is weaker: the gc unit is left `failed` and its journal holds the kill. **`one_shot`:** the handler adds
  through the `system-alerts` CLI, which cannot set it, so a resolved key really is free (the "+1 per resolve" term depends on it; if it ever
  calls `createAlert` directly, it states `one_shot` false). **A folded row says it is a fold** — "Nth kill today with result X; earlier
  kills: …" — so one body is not read as one kill. **The handler:** a templated `OnFailure=checker-gc-failed@%n.service` — per `systemd.exec(5)` on the box (Langston read it), the
  `$MONITOR_SERVICE_RESULT`/`EXIT_CODE`/`EXIT_STATUS`/`INVOCATION_ID` variables are not passed to a handler shared by several units, so a
  plain handler would carry nothing, silently. It is **new code in this batch**, not the Token Watch pager: that one (`unit_failed.py %i`)
  takes the unit name alone and its body is a tail of the unit's recent error lines, not the failing run's, and nothing here has yet consumed
  `MONITOR_*`. So Step 3 proves, on this handler's own body, a signalled condition and a cap kill reading differently before close.
  **The condition:** `ExecCondition=sh -c '! systemctl is-active --quiet token-watch-summary.service'`, exits only 0 or 1, and per
  `systemd.service(5)` on the box an exit of 1–254 skips the run without marking the unit failed; 255, a timeout or a signal does mark it
  failed and pages, by the result above. **No `ExecStopPost=` on the gc unit** — a skipped run still runs ExecStopPost while stopping, so
  any free-space logging there would emit a spurious pair; the free-space read belongs in the gc's own `ExecStart` wrapper. **(4)** named coupling: the 512
  MiB leg is `token-watch-followup`'s cap, the subject of a live batch (KD-271, alert `1ab8d08e`); if that batch moves the cap, re-derive
  P6's headroom before close. **(5)** take the app's resident size twice at the arm-D read, so one sample is not read as a level when it may
  be a ramp. `MemoryMax=1536M` is 1.63× the corrected 940 MiB peak and stands.
  **r6 — THE PASS BAR, NAMED BEFORE THE ARM RUNS (pre-registered):** from the 2,210 MiB available sample, ≥ 1 GiB worst case with a
  healthy follow-up needs a one-thread peak **≤ 674 MiB** (2,210 − 512 − 1,024), a 28% cut on 940. **r9 — THE SUMMARY LEG, RE-MEASURED (Langston r8 item 1; r7/r8 text replaced, not stacked).** PREVIOUSLY STATED (r8): its memory peak
  is not logged; 2 builds; a 12-11 start at 01:37:44Z. NOW: the summary logs its own peak; 1 completed build; that run started 01:37:32Z. REASON: r8
  read CPU lines and one log class, not every run. Source: staging journal as root; **the whole journal starts 2026-12-03 14:12Z**, so the window
  is 12-03 15:12Z → 12-15 14:12Z, **288 timer hours** (this, not 327, is why r8's three classes looked short — the 12-02 hours are not in any journal).
  Deploy-readable copy for re-derivation: `/home/deploy/ic1j2_sum/` (journal sha256 `dfe287e4…`, classifier `ic_sumclass.py` `b01478c4…`).
  **287 starts, every one classified, none without an end line:** 285 timer + 2 off-timer. Outcomes: 276 lock-skip exit 0, 9 lock-skip exit 75
  (stale > 2 h), 1 build exit 0, 1 build exit 3. **3 timer hours have no start:** 12-11 00:12 and 01:12 (the P10 install; its hand start at
  01:37:32Z stands in), and 12-07 10:12, where an off-timer start at **10:40:01Z** stands in (a 0.18 s lock-skip; who started it is NOT ESTABLISHED).
  **Wall clock, systemd's own Starting/exit pair:** the one completed build 12-04 10:12:01.27→10:12:11.23Z = 10.0 s (9.9 s CPU); the 12-11 run
  01:37:32.36→01:37:44.25Z = 11.9 s and **exit 3 is a failure by construction** — the summary's own memory page, 3 when its peak passes
  `MEM_WARN_SHARE = 0.7` of its cap (`token-watch/summary.py:766`, `:789-794`), and it paged (`0c9976a6`). Skips: median 0.06 s wall.
  **Peaks the summary logged:** 243.5 MiB (12-04) and 279.3 MiB (12-11), cap 384 MiB (`MemoryMax=402653184`). n=2, stated.
  **PREVENTED, NOT MERELY UNLIKELY — on the start path:** the record holds a hand start at :40, the gc's own minute, so a schedule argument
  alone does not hold. Step 3 gives the gc unit an `ExecCondition=` that skips the run — exit 1-254 on ExecCondition is a skip, not a
  failure, so no page — while `token-watch-summary.service` is active. **Residual, stated:** a summary that starts *while the gc runs* — a
  timer start needs a gc longer than 32 min (:40 → :12), so arm D's wall time is recorded and a run over 25 min sends P6 back; a hand
  start can come at any minute, and for it the KD-271 procedure checks the gc unit is inactive first (a procedure step — weaker, said so).
  In that residual the gc's `OOMScoreAdjust=500` makes it the kernel's first choice, so the app is not the one killed and the kill pages
  (P6(3)). On that footing the summary stays out of the bar; counting it at its cap would make the denominator 290 MiB, at its measured
  279 MiB, 395 MiB. **Rider on P6(4):** re-read the summary's peak and timing after KD-271's first three runs; a peak past 384 MiB × 0.7 is
  itself a page from the summary. A peak above 674 MiB **fails (b) on its
  own test and the plan comes back** — it is not re-read as close enough. `MemAvailable` is read twice beside the app's resident size at
  the arm, since available memory is the denominator; if it has moved, the bar is re-derived from the new reading **before** the peak is
  looked at.
- **P7 ← A8.** System Impact Map: a "checker clone upkeep" entry beside the B-GOV block — the two units, the shared lock, what
  each writes, the gc's memory and timer, and the alert that sees a failure. **r7:** the r6 acknowledged-row sentence is withdrawn (P4(3));
  instead P7 records that the guard keys on the column only, which open conditions P4/P4b cover, and any left uncovered. **r9:** and it
  states the rule itself — **after install, checker governance rows are resolve-only; an ack silences that condition for good.** And for
  the gc's folded page (not a governance row): an ack mutes it until the UTC date turns, at most ~24 h — resolve it instead.
- **P4c ← Langston r8 item 4 (folded into this batch).** The person triaging reads the alert, not the System Impact Map. The `gov-staleopen`
  body (`poller.mjs:332` at `d950b62fb`) ends "Confirm it is still legitimately open or close it." — after P4b that invites the permanent
  mute. Step 3 rewrites the line: still open ⇒ leave it active and record it in `GOVERNANCE_EXCEPTIONS`; closed ⇒ resolve it; **do not
  acknowledge — an ack silences this condition permanently.** Ships with P4 (checker code). Same check for every other checker body P4 keys.
- **UNAUDITED:** the scope's objective-3 alert controls; the `dt-deploy` ssh-logout question (A5) — read, not folded.
