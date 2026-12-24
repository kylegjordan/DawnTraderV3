# B-CHECKER-REPACK-KILL — SCOPE

change-class: non_architecture

Row 1j2 of `1-system-manual/SPRINT_TO_LIVE_PLAN.md`, issue `#1278`. Owner CC-INFRA. Ordered by Kyle (KD-264, Dec 24,
about 10:43Z, relayed by PM `1585609543025561623`): "diagnose the problem. Let's fix that, and then we can figure out
what to do with these leftover files." The 15 leftover files stay untouched under this batch; what happens to them is
Kyle's call after the fix is proven.

**r2, Dec 24.** Folds Langston's CHANGES NEEDED `1585617459447337042` (F1-F9): the alert fires only on new files (F1);
a non-empty `gc.log` is a failure and the proof is the pack count collapsing, not an exit code (F2); the fix's own gc
will prune the 15 held files once they are two weeks old, which Step 2 settles and PM takes to Kyle (F3); the Helsinki
jobs leave this batch for their own row (F4); the census covers every fetch and clone site, tools included (F5); the
lock question starts from `dt-backup-sync.sh:45-46` (F6); the ceiling is generous with a re-measure rule (F7); one
measured tick-life figure, and `#1278` amended to match (F8); Step 2 owes a window row, `#1278`'s HOME and the SIM /
System Manual call (F9).

## 1. What is wrong (read on staging Dec 24, 10:50-11:10Z; reproduction owed in Step 2)

`NOT RE-READ`: the mechanism below was not routed to a fresh reader; objective 1's reproduction is its test.

The governance checker on staging runs every 30 minutes as a one-shot service. Before each tick a box-only drop-in
(`/etc/systemd/system/governance-checker.service.d/20-auto-redeploy.conf`) runs `git fetch` and `git merge --ff-only`
in the checker's own clone (`/opt/governance-checker/DawnTraderV3`). Git 2.43 ends a fetch by starting its automatic
maintenance, and with default settings that maintenance runs `git gc --auto`, which moves itself into the background
(`gc.autoDetach` defaults to true) and returns. When the clone holds more than 50 packs (`gc.autoPackLimit` default),
that background gc rewrites the whole repository into one pack. The tick itself then finishes 12.6-19.2 s later,
and systemd stops everything left in the service's process group when a one-shot service finishes
(`KillMode=control-group`, the default). The rewrite dies part-way and leaves its temporary pack behind. The packs are
not merged, so the next tick starts the same rewrite again.

Evidence, each read at the object:
- Journal, `governance-checker.service`, Nov 25 to Dec 24: 54 "left-over process … in control group" lines, three per
  tick, on 18 ticks: once each on Dec 4 00:28, Dec 7 21:28, Dec 21 11:36, and every tick from Dec 23 16:39 to 23:39
  (15 ticks).
- **Tick life, the one figure both records now use (F8).** Over the 15 Dec 23 ticks, start to `Deactivated` is
  15.2-22.0 s (median 18.3 s), and the "Auto packing the repository in background" line precedes `Deactivated` by
  12.6-19.2 s (median 15.6 s). `#1278`'s "about 13 s" and r1's "about 20 seconds" were each one end of that range.
- **Which step started the killed gc.** Both steps run git's automatic maintenance. At Dec 23 21:09:20Z the three
  left-over processes (PIDs 1573651, 1573652, 1573654) precede the merge (PID 1573655), so they came from the fetch,
  which runs `--quiet` and prints nothing. The "Auto packing" line printed in the same second comes from PID 1573678,
  higher than the merge's, so the merge started a second gc. `NOT RE-READ`: that the merge's gc found the fetch's
  `gc.pid` lock and exited, which is why only three processes are left over, and that the three are gc, repack and
  pack-objects. Step 2's reproduction settles both. The fix covers both steps either way.
- Pack directory now: 16 packs. One is 553,989,325 bytes, written Dec 23 23:39. The other 15 are 0.3-3.7 MB each, one
  per fetch since. So the 23:39 rewrite finished inside the window, and the 15 Dec 23 attempts before it did not. The
  dead temporary files are 14 `tmp_pack_*` (57 MB to 553 MB, mtimes 16:39 to 23:09, one per tick) and one
  `tmp_idx_4thvYR`, 4.15 GiB in all (`git count-objects -v`: garbage 15, size-garbage 4.15 GiB). A finished rewrite is
  about 554 MB, so the killed ones stopped at different points.
- Loose objects are not the trigger: 642 loose objects, 2 in `objects/17` (the gc threshold there is 27). The pack
  count is.
- Settings: no `gc.*`, `maintenance.*`, `fetch.*` or `pack.*` key is set in the clone (Langston re-derived this in all
  three scopes with a positive control; git 2.43.0).
- **No `gc.log` exists in the clone** (nor in either Helsinki repo): the kills land before gc writes one (F2).

**Why it will come back, and roughly when.** Each fetch that brings more than 100 objects adds a pack: 15 in about
10.5 hours since Dec 24 00:09. At that rate the clone passes 50 packs in about a day, near Dec 25 midday, and fewer
holiday pushes would push that later. From then on every tick starts a rewrite of a 554 MB repository with about 15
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
the foreground, logging a failure. This batch reuses that pattern rather than inventing one. Its comment also answers the lock question (F6):
*"git's automatic gc is OFF for the fetches (it could delete packs under a running clone); `gc --auto` runs HERE instead,
synchronously, inside the lock."* Step 2 starts from that.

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
   - **(d) the held files under the fixed gc (F3):** on a fourth copy holding two small planted `tmp_pack_*` files (git
     prunes these by modification time, not content), one dated 15 days back and one 1 day back, run the fixed gc; expect the old one pruned and the new one kept.
     This settles at the source whether the fix's own gc deletes the 15 held files once they pass git's two-week
     expiry (about Jan 6 for the newest). The result goes to PM for Kyle, with the date, because it decides whether
     "no file deleted under this batch" stays true and what Kyle must rule before then.
   *Verified by* the four receipts (pack listing before and after, `count-objects -v`, `gc.log` presence, the journal
   lines) committed to the Change List.
2. **The cleanup never starts inside the tick, and it always finishes somewhere else.** The tick's fetch and merge
   run with `-c gc.auto=0 -c maintenance.auto=false`. A new one-shot unit, `governance-checker-gc.service`, runs
   `git -c gc.autoDetach=false gc --auto --quiet` in the foreground on its own timer. It runs at idle CPU and disk
   priority, outside the 02:00-03:15Z and 08:00-10:30Z staging windows. It takes the same lock as the tick (`flock` on
   a file outside the repo), so a tick never fetches while the gc rewrites, as `dt-backup-sync.sh` does (F6).
   **The ceiling (F7)** is generous, not tight: a ceiling measured on today's 554 MB repository is too small on a
   bigger one, and what it kills is the repack, which rebuilds the defect on a longer fuse. The opposite failure is
   the Helsinki git units' `TimeoutStartUSec=infinity`, a hang whose timer never re-arms. So: a ceiling of at least
   ten times Step 2's measured cold-cache run, objective 3's detector behind it, and a stated re-measure rule (re-time
   the gc when the main pack has grown 50% past the size the ceiling was set on, and at every repository move).
   *Verified by* objective 1(c) and objective 5.
3. **A failed or stuck cleanup is seen by someone.** The gc unit raises a staging system alert routed to CC-INFRA
   when, after its run, any of these holds: it exited non-zero; the clone holds a `tmp_*` file **created after the
   unit started** (F1: the 15 held files must never trip it, since the only way to quiet a standing alert is an ack,
   and an ack on a dedupe-keyed row silences the class); `gc.log` is non-empty (F2: git's own doc, *"If the file
   gc.log exists, then git gc --auto will print its content and exit with status zero instead of running"*, so an
   exit code cannot see a suppressed run, and a SIGTERM at the ceiling is what writes one); or the clone holds more
   than 50 packs. It uses the
   `system-alerts add` path the checker already uses (README `:82`), with a dedupe key per condition, never a log line
   alone. *Verified by* one forced control per condition in Step 2 (a killed run, a planted new `tmp_*`, a
   planted `gc.log`, 51 packs) and a negative control (a run with only the 15 old files present raises nothing), each
   writing to a scratch alert file, not the live queue.
4. **The fix lives in the repo, so a reinstall keeps it.** Add the drop-in to the repo
   (`scripts/governance-checker/governance-checker.service.d/20-auto-redeploy.conf`) with the two flags, plus the new
   gc service and timer, and a README section on how they install and how the live box is compared with them. Close
   Merge (row 0/4, PM) activates by merging checker code that this same fetch-and-merge pulls in, so its activation
   keeps the fix. If Close Merge's Step 6 also reinstalls the unit from `scripts/governance-checker/`, the repo copy
   now carries the fix. Before install I confirm with PM that Close Merge's Step 6 touches no line this batch changes.
   *Verified by* a byte comparison of each installed file against its blob at the reviewed sha.
5. **A real cleanup finishes under the installed fix.** After install, and only when the live clone next passes the
   pack limit or at the first gc timer run that has work, **the pack count collapses** to one large pack (F2: exit 0
   alone is satisfied by a run that did nothing), with no new `tmp_*` file and no `gc.log`. The checker ticks around it show no left-over process
   lines. *Verified by* the journal lines and pack listing, committed. If the clone has not reached the limit by the
   observation's end, the proof is a gc run forced on the live clone in the PM-approved slot: the same command the
   timer runs, with the pack limit lowered for that one run. **That forced run is the planned route (F9a):** an open
   observation row in `1-system-manual/DEPLOY_WINDOWS.jsonl` refuses every staging deploy for its life, so a short
   PM slot costs far less than an open-ended wait on the pack limit. The row is filed in the Step-2 commit, opened at
   the slot and closed after it.
6. **Every git fetch, clone or remote-update site on staging is checked for the same shape (F5).** The population is
   every such site, services and on-demand tools alike, not only loaded services and cron lines, since a
   loaded-units census cannot see an on-demand fetcher. Step 2 lists every `fetch`, `clone`, `pull` and
   `remote update` in `/usr/local/bin`, the `/opt/*/` scripts and the unit files, and for each says whether it runs
   automatic maintenance and under what kill behaviour. The r1 `NOT RE-READ` on `dt-install-drift` and
   `dt-db-map-weekly` becomes that one read. *Verified by* the listing, committed. A second site with the defect is
   folded into this batch (same defect, same fix, same box).

## 3. Out of scope

- **The Helsinki git jobs (F4)** — `coltrane-repo-refresh` and `agent-work-sync`. They come out of this batch: a
  fold needs their provenance read, and Langston measured no urgency there (`/srv/coltrane-repo.git`: 39 packs over
  Nov 24-Dec 24, about 1.28 a day, so 51 around Jan 2, against staging's 1.4 an hour). His measured finding goes with
  them and should open that row's scope: that repo holds 28,560 loose objects with 129 in `objects/17`, so git's
  loose-object trigger (about 27) is already tripped, yet it shows 0 garbage and 39 unmerged packs. His hypothesis:
  its auto-gc starts every tick and dies sub-second, before it can write a `tmp_pack`. **Disposition: own batch,
  proposed to Kyle's list via PM, owner CC-INFRA, not placed** (no new row without Kyle's agreement).
- **`#1278` legs 1 and 2** (the app-log window against the storage policy, and the journal cap). This batch closes
  leg 3 only; legs 1 and 2 stay with the proposal to Kyle (F9b).
- Deleting the 15 dead files (Kyle's call after objective 5; PM asks him).
- `go-live.conf`, the other box-only drop-in (`#1004`). It is unchanged, and the README comparison names it.
- Any change to what the checker grades.

## 4. Order and gates

Step 2 holds the reproduction and the measured gc run time. It needs no slot beyond keeping off staging during row 107
run 2 and the release windows: no database is touched, the copy is scratch, and the CPU is niced. Langston reviews the
diff (Step 4) before anything is installed. PM gives the install slot: not during row 107 run 2 and not in a release
window. This batch writes nothing into the live clone's settings; the fix is in the unit files.

**Owed in the Step-2 commit (F9):** (a) the `DEPLOY_WINDOWS.jsonl` row for objective 5's forced run; (b) `#1278`
amended: HOME names row 1j2, and leg 3's tick figure and step attribution match §1 (F8); (c) the SIM / System Manual
call, stated as judgment: this adds a unit, a timer and an alert key on staging, which is System Impact Map scope
(the staging services layer) and, unless Step 2 finds a trading-path effect, not System Manual scope.

Card: Delivery board, Scope, Blocked on Langston.
