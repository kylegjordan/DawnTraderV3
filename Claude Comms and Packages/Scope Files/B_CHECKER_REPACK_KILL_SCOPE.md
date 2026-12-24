# B-CHECKER-REPACK-KILL — SCOPE

change-class: non_architecture

Row 1j2 of `1-system-manual/SPRINT_TO_LIVE_PLAN.md`, issue `#1278`. Owner CC-INFRA. Ordered by Kyle (KD-264, Dec 24,
about 10:43Z, relayed by PM `1585609543025561623`): "diagnose the problem. Let's fix that, and then we can figure out
what to do with these leftover files." The 15 leftover files stay untouched under this batch; what happens to them is
Kyle's call after the fix is proven.

## 1. What is wrong (read on staging Dec 24, 10:50-11:10Z; reproduction owed in Step 2)

`NOT RE-READ`: the mechanism below was not routed to a fresh reader; objective 1's reproduction is its test.

The governance checker on staging runs every 30 minutes as a one-shot service. Before each tick a box-only drop-in
(`/etc/systemd/system/governance-checker.service.d/20-auto-redeploy.conf`) runs `git fetch` and `git merge --ff-only`
in the checker's own clone (`/opt/governance-checker/DawnTraderV3`). Git 2.43 ends a fetch by starting its automatic
maintenance, and with default settings that maintenance runs `git gc --auto`, which moves itself into the background
(`gc.autoDetach` defaults to true) and returns. When the clone holds more than 50 packs (`gc.autoPackLimit` default),
that background gc rewrites the whole repository into one pack. The tick itself then finishes about 20 seconds later,
and systemd stops everything left in the service's process group when a one-shot service finishes
(`KillMode=control-group`, the default). The rewrite dies part-way and leaves its temporary pack behind. The packs are
not merged, so the next tick starts the same rewrite again.

Evidence, each read at the object:
- Journal, `governance-checker.service`, Nov 25 to Dec 24: 54 "left-over process … in control group" lines, three per
  tick, on 18 ticks: once each on Dec 4 00:28, Dec 7 21:28, Dec 21 11:36, and every tick from Dec 23 16:39 to 23:39
  (15 ticks). At Dec 23 21:09:20Z the three left-over processes (PIDs 1573651, 1573652, 1573654) precede the merge
  (PID 1573655), so they came from the fetch step. Three is the shape of gc, repack and pack-objects. `NOT RE-READ`:
  that the three are gc, repack and pack-objects is inferred from the count and order; Step 2's reproduction settles it.
- Pack directory now: 16 packs. One is 553,989,325 bytes, written Dec 23 23:39. The other 15 are 0.3-3.7 MB each, one
  per fetch since. So the 23:39 rewrite finished inside the window, and the 15 Dec 23 attempts before it did not. The
  dead temporary files are 14 `tmp_pack_*` (57 MB to 553 MB, mtimes 16:39 to 23:09, one per tick) and one
  `tmp_idx_4thvYR`, 4.15 GiB in all (`git count-objects -v`: garbage 15, size-garbage 4.15 GiB). A finished rewrite is
  about 554 MB, so the killed ones stopped at different points.
- Loose objects are not the trigger: 642 loose objects, 2 in `objects/17` (the gc threshold there is 27). The pack
  count is.
- Settings: no `gc.*`, `maintenance.*`, `fetch.*` or `pack.*` key is set in the clone.

**Why it will come back, and roughly when.** Each fetch that brings more than 100 objects adds a pack: 15 in about
10.5 hours since Dec 24 00:09. At that rate the clone passes 50 packs in about a day, near Dec 25 midday, and fewer
holiday pushes would push that later. From then on every tick starts a rewrite of a 554 MB repository with about 20
seconds to finish it. On Dec 23 the 15th attempt won. As the repository grows a win gets less likely, and each failed
attempt leaves up to about 0.55 GB on the disk that also holds the live app. Staging has 31 GB free now. If no attempt
won, that disk would fill in roughly 1.5 days. `NOT RE-READ`: the pack rate and the next-storm estimate.

**Provenance.** The drop-in was added 2026-07-11 by `B-GOV-INTEGRITY-0` OBJ-0 ("self-heal the checker's OWN code
before each tick: NON-FATAL fetch + ff-only merge", its own header on the box). It exists only on the box;
`scripts/governance-checker/README.md:35` records that. The unit's `TimeoutStartSec=120` is the B-GOV-2 "wedged git can
never hang the tick" ceiling. Neither was designed with git's background cleanup in mind. This is a real defect (rule
24 outcome 1): the unit kills work that git started on its behalf.

**A fix already exists in the repo for the same problem.** `comms-infra/helsinki/dt-backup-sync.sh:45-46,137,231`
runs its fetch with `-c gc.auto=0 -c maintenance.auto=false` and then runs `git -c gc.autoDetach=false gc --auto` in
the foreground, logging a failure. This batch reuses that pattern rather than inventing one.

## 2. Objectives

1. **The cause is proven by reproduction on a scratch copy, never on the live clone.** On staging, copy the clone's
   `.git` without the dead files into `/root/ic_1j2/`, and lower `gc.autoPackLimit` so gc must start. Run the fetch
   inside a transient one-shot service with the live unit's kill behaviour, and let the service end. Three runs:
   - **(a) as today:** expect a killed rewrite (a new `tmp_pack_*`, the journal's left-over lines, the pack count
     unchanged);
   - **(b) the same commands in a plain shell that waits:** expect a finished rewrite (one pack, no temporary file),
     showing the kill comes from the unit and not from git;
   - **(c) the fixed commands inside the same transient service:** expect a finished rewrite, no left-over process,
     exit 0.
   *Verified by* the three receipts (pack listing before and after, `count-objects -v`, the journal lines) committed
   to the Change List.
2. **The cleanup never starts inside the tick, and it always finishes somewhere else.** The tick's fetch and merge
   run with `-c gc.auto=0 -c maintenance.auto=false`. A new one-shot unit, `governance-checker-gc.service`, runs
   `git -c gc.autoDetach=false gc --auto --quiet` in the foreground on its own timer. It runs at idle CPU and disk
   priority, with a ceiling set from Step 2's measured run time plus margin rather than the tick's 120 s, outside the
   02:00-03:15Z and 08:00-10:30Z staging windows. It takes the same lock as the tick (`flock` on a file outside the
   repo), so a tick never fetches while the gc rewrites. Step 2 decides between that and git's own concurrency safety,
   with the evidence. *Verified by* objective 1(c) and objective 5.
3. **A failed or stuck cleanup is seen by someone.** If the gc unit exits non-zero, or after it the clone holds any
   `tmp_*` file or more than 50 packs, it raises a staging system alert routed to CC-INFRA. It uses the
   `system-alerts add` path the checker already uses (README `:82`), with a dedupe key per condition, never a log line
   alone. *Verified by* a forced-failure control in Step 2 and the alert row it writes in a scratch alert file, not the
   live queue.
4. **The fix lives in the repo, so a reinstall keeps it.** Add the drop-in to the repo
   (`scripts/governance-checker/governance-checker.service.d/20-auto-redeploy.conf`) with the two flags, plus the new
   gc service and timer, and a README section on how they install and how the live box is compared with them. Close
   Merge (row 0/4, PM) activates by merging checker code that this same fetch-and-merge pulls in, so its activation
   keeps the fix. If Close Merge's Step 6 also reinstalls the unit from `scripts/governance-checker/`, the repo copy
   now carries the fix. Before install I confirm with PM that Close Merge's Step 6 touches no line this batch changes.
   *Verified by* a byte comparison of each installed file against its blob at the reviewed sha.
5. **A real cleanup finishes under the installed fix.** After install, and only when the live clone next passes the
   pack limit or at the first gc timer run that has work, the journal shows the gc unit finished with exit 0 and the
   clone is back to one large pack with no new `tmp_*` file. The checker ticks around it show no left-over process
   lines. *Verified by* the journal lines and pack listing, committed. If the clone has not reached the limit by the
   observation's end, the proof is a gc run forced on the live clone in the PM-approved slot: the same command the
   timer runs, with the pack limit lowered for that one run.
6. **The other git jobs on both servers are checked for the same shape.** Census, Dec 24, every loaded service and
   cron line, one level into each service's script:
   - **Staging:** only the checker tick fetches or merges. `dt-install-drift` and `dt-db-map-weekly` run git reads
     only. `NOT RE-READ`: that no git operation behind them triggers automatic maintenance.
   - **Helsinki:** `dt-backup-sync.sh` already has the fix (above), with 3 packs and no leftovers.
     `coltrane-repo-refresh` (every 15 minutes, `Type=oneshot`, default kill) fetches with automatic maintenance on,
     and `/srv/coltrane-repo.git` holds **39 packs** today, so it will reach the same storm at 51.
     `agent-work-sync` (every 15 minutes, same unit shape) fetches twice with maintenance on; its repo's pack count is
     not yet read.
   **Disposition: folded into this batch** (same defect, same fix, both scripts in the repo under `comms-infra/`).
   Each Helsinki job gets the two flags plus a foreground `gc --auto` at the end of its own script, as
   `dt-backup-sync.sh` does. Their Helsinki install needs PM's slot and, if PM says so, Kyle's yes. The staging fix
   does not wait for it.

## 3. Out of scope

- Deleting the 15 dead files (Kyle's call after objective 5; PM asks him).
- `go-live.conf`, the other box-only drop-in (`#1004`). It is unchanged, and the README comparison names it.
- Any change to what the checker grades.

## 4. Order and gates

Step 2 holds the reproduction and the measured gc run time. It needs no slot beyond keeping off staging during row 107
run 2 and the release windows: no database is touched, the copy is scratch, and the CPU is niced. Langston reviews the
diff (Step 4) before anything is installed. PM gives the install slot: not during row 107 run 2 and not in a release
window. This batch writes nothing into the live clone's settings; the fix is in the unit files.

Card: Delivery board, Scope, Blocked on Langston.
