# B-MEASUREMENT-BUILD-STAMP — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture

- **Owner:** NEW Claude (CC-B). **Reviewer:** Langston.
- **Step:** 2 of 11. The scope is r1 at `dc15cbe83`, which folds Langston's Step-1 review (`1587141201176297536`: CHANGES-NEEDED, then PROCEED).
- **Refs read:** `origin/migration/aws-supabase` at `2ad3a8289`, Dec 28 about 17:00Z. The audit aids ran at `e4ba3362f` (census) and `2ad3a8289` (code search and history). Neither ref changed any file this batch touches (the `git diff --stat e4ba3362f 2ad3a8289` over those files prints nothing).
- **Posture:** offline. No staging read, deploy or database read was made for this document. Each read it needs is a numbered item in §9, and runs when PM's sequence allows.
- **Placement:** MASTER_PLAN §2 item 5i. It releases after the #707 bar fix and stays clear of increment D's window. Nothing deploys before Jan 6 21:17Z (KD-273). The Jan 7 03:20-08:00Z #707 read holds the deploy freeze until it is reported done (PM `1587149771607511172`).

---

## 0. PREVIOUSLY STATED vs NOW

1. **The shutdown flush's position (OBJ-3).**
   PREVIOUSLY STATED (scope r1): the flush joins the synchronous step `synchronousStopsAndTrailingStates` (`server/index.ts:1787-1798`).
   NOW: its own synchronous call immediately before `process.exit(0)` (`:1813`) and immediately before `process.exit(1)` in the catch (`:1828`).
   REASON: after that step the handler still awaits the ring flush (`:1803-1804`, bounded at 5 s), so counts recorded during those 5 s would be lost. The catch path skips the step entirely (A-3.2).
2. **What each record carries (OBJ-2).**
   PREVIOUSLY STATED (scope r1): each record gains `writer_build_sha` and `writer_boot_id`.
   NOW (proposed; Langston rules): each record gains one column, `writer_boot_id uuid`. A new table, `process_boots`, holds one row per process: boot id, build sha, pid, process start, kind, and for a script whether its checkout was clean.
   REASON: the build is a property of the process, not of the row. Storing it on every row costs about 41 more bytes per row written, about 41 MB more per million rows written (A-2.3), and it makes a second copy of a value that could disagree with the first.
3. **Out-of-process scripts need their own identity (OBJ-1).**
   PREVIOUSLY STATED (scope r1): the module's `buildSha` comes from the build-time define, and the exact-archive reader "moves onto OBJ-1, refuse at the call kept."
   NOW: the define exists only inside the built server bundle (`build-server.mjs:12-13` bundles `server/index.ts` only). Every writer of exact-archive evidence runs as a `tsx` script from cron (A-1.3), where the define is undefined and the code that runs is the checkout itself. So the module gets a script entry that reads `git rev-parse HEAD` in the app folder once, at script start (Langston, Step 2 item 9).
   REASON: moved as scoped, the exact-archive writer would refuse on every run; and for interpreted code the checkout, not `dist/BUILD_SHA`, is what runs.
5. **What a "missing identity" means for the stamp (P-6, Step 3 amendment; Langston rules at Step 4).**
   PREVIOUSLY STATED (A-2.6, P-6): on the trade, VTS and archive lanes a missing identity writes `writer_boot_id` NULL and raises a self-clearing alert.
   NOW: the stamp is always the process boot id, which every process has from import (`process-identity.ts:43`), so no app writer writes NULL. What can be missing is the BUILD behind the boot: the boot's `process_boots` row then has `build_sha` NULL, and the server raises one warning, `process-boot-build-unknown:server`, which the next server boot that has a build resolves (`process-boot-record.ts`, P-6a at `05dd39c95`).
   REASON: a NULL stamp would also drop the pid and process start the boot row carries, and would make an unknown build indistinguishable from a missed writer in the P-9 read. The never-refuse posture is unchanged.
6. **`xstock_spot_ohlc_1m` is not stamped in this batch (P-6; Langston rules at Step 4).**
   PREVIOUSLY STATED (P-6): the bar flush function gains a parameter if it can, else that table is named as unstamped.
   NOW: named as unstamped. Its only writer is #707's database function (A-2.8), and writing the column means redefining that function, which KD-284 keeps out of #707's release. The column stays NULL from that writer, and P-9 excludes the table by name. The function change joins P-2's xStock half, after #707 serves.
   REASON: KD-284. The row is still traceable meanwhile: it names its winning revision, whose event row carries the bar writer's boot id (A-2.8).
7. **P-7 is a lookup function, not a view (Step 3 amendment; Langston rules at Step 4).**
   PREVIOUSLY STATED (A-2.3, P-7): a view joining each population table's `writer_boot_id` to `process_boots`.
   NOW: one function, `writer_boot(uuid) RETURNS process_boots` (STABLE, in the build-stamp migration; its rollback drops it before the table). A study writes `(writer_boot(writer_boot_id)).build_sha`, and tests `.boot_id IS NULL` for "no boot row", which keeps that apart from a boot that carried no build (`build_sha` NULL). Checked by a post-condition in the migration and by the integration test on real PostgreSQL.
   REASON: a view over a population table records that table's column list at creation and makes every later `DROP COLUMN` or `ALTER COLUMN TYPE` on it fail until the view is dropped, on 27 tables, several partitioned. A function depends only on `process_boots`.
8. **The pre-P-8 checkpoint file is folded where it lies, not moved (Step 3 amendment; Langston rules at Step 4).**
   PREVIOUSLY STATED (§9.5(a-ii) census, P-8): *"The old file is moved into a `pre-stamp` segment on the first boot of the new code, never discarded."*
   NOW: the old file stays at its path and is folded as frozen input on every load (same schema: counts and its `startedAt`; different schema: quarantined like any segment). Nothing writes it again. The timer's re-fold watches it as it watches the segment folder.
   REASON: during a deploy overlap the OLD-code process is still running and still rewrites that file every 60 s and at its own exit. Had the new boot moved it aside, the old process would recreate it holding its whole cumulative, which already includes the moved counts, and both would be folded: every pre-release count twice. Folding it in place counts it once, picks up the old process's last write, and loses nothing. Test: `b-measurement-build-stamp-segments.test.ts`, *"the pre-P-8 file of the same schema is folded and NEVER written"* and *"a late write to the pre-P-8 file by an overlapping OLD-code process"*.
9. **A guard-eval normalizer sample can now stamp a boot's segment start (Step 3, P-8; Langston rules at Step 4).**
   PREVIOUSLY: the window start (`_startedAt`) was set only by `recordGuardEval`; `recordNormalizerAtr` created a bucket without stamping it.
   NOW: both writers take the record through the store, which stamps this boot's `segmentStartedAt` on the boot's first count of either kind. The reported start is still the earliest across the folded set.
   REASON: a segment that holds counts must carry the time they began, or a restart with only normalizer samples would fold counts with no start. The change can move the reported start earlier only on a fresh install whose first count is a normalizer sample, by at most the gap to the first guard eval.
10. **No number moved.** The scope's census counts (nine build readers, seven boot-id minting styles) were re-read at `2ad3a8289` and stand. One correction to the count of boot ids is in A-1.4.

---

## 0a. SYSTEM IMPACT MAP AND THE SOURCES, PER COMPONENT

Read at `770c1ab18` (`git show origin/migration/aws-supabase:1-system-manual/SYSTEM_IMPACT_MAP.md`). One row per component this batch changes. A row whose map entry is silent is a governance gap, and P-10 writes it at Step 10.

| component | map entry | upstream | downstream | shared state | background | blast radius |
|---|---|---|---|---|---|---|
| the build-identity module and the define (`calibration.ts:26-31`, `obj5-reconnect-host.ts:15-20`) | **none — gap** | the build script's define | every reader P-4 moves | none (a compile-time constant) | none | every reader at once if the define is wrong; P-1 refuses an absent or malformed value at boot |
| the liveness route and `dt-deploy`'s check | `dt-deploy` entry (`:4133-4136`): the route is *"the assertion surface"*, blast LOW | `dist/BUILD_SHA` today; the define after P-4 | `dt-deploy` `:554-573`; nothing else reads the field (A-1.2) | the deploy lock (outside the repo) | none | LOW; the check becomes able to fail on a stale process (A-1.2), so a deploy that passes today can refuse |
| level-basis funnel writer | S27 (`:182`), the level-basis funnel | the funnel map, the build file per write | its snapshot rows | the funnel map (S27) | 5-minute timer (`:77`) | telemetry only |
| Kraken price-source diagnostics | named at `:182,:186` as a diagnostic | the build file at load (`:340-344`) | the diagnostics route | the module-level `lifetime` | none | diagnostic only |
| xStock bar availability | `:563` and the B-XSTOCK-BAR-AVAILABILITY section (`:4348`) | the shared OHLC writer | the revision events, the capacity verdict runner | the boot id it mints (A-1.4) | none of its own | **#707's capture**: P-2 changes only how its boot id is minted, not its identity rule; it stays out of #707's release (KD-284) |
| cost-environment writer | `:526-539`; `dist/BUILD_SHA` is a named upstream (`:536`) | the Cost Cache read-only, the build at start | `cost_environment_snapshots` | none it owns | 5-minute timer (`:294`) | telemetry only; the read moves to P-1 |
| exact-archive evidence | `:2744-2745`; `producing_build_sha` is first-write-wins | the build file, per call, in a cron script | the manifest trigger (`:2747`) and the rehydrate choice | `data_archive_exact_evidence` | the cron scripts (A-1.3) | the archive lane's proof; a wrong sha is logged, not refused, so the error is silent today — P-3 fixes the read, not the rule |
| crypto recorder boot record | **none — gap** | the build, once at boot (`:118-121`) | its boot row | its boot row | runs once at boot | telemetry only |
| active-funnel tracker | S22 (`:176`): checkpoint every 60 s, atomic, telemetry-only | the active path's record calls | the Filter Diagnostics funnel route | `_stats`, `_startedAt`, the checkpoint file | 60-second timer (`:371`) | telemetry only; the map says *"a missed or double count can never affect an order"*, which §6 re-checks by search |
| guard-eval tracker | `:98`, `:297-298`: the durable singleton, checkpoint `logs/guard-eval-checkpoint.json` | the strategies' guard calls | `GET /api/diagnostics/guard-eval-stats`; #373's window | its counter map, the checkpoint file | 60-second timer (`:169`) | telemetry only; #373 needs the cumulative view unchanged (§7) |
| the shutdown handler (`server/index.ts:1725-1828`) | `:2013`: *"synchronously flushes trailing-state persistence file"* — **out of date**: the handler also stops the clock and awaits the ring flush (A-3.2) | PM2's signal | the trailing-state file, the ring store, after P-8a the checkpoints | the files it writes | the signal handler | a slow or failed write at shutdown; P-8a writes synchronously and logs a failure |
| the record writers P-6 changes (`storage.ts`, `vts-trade-persistence.ts`, `rtb-shadow-store.ts`, `archive-batch-writer.ts`, the ledger and capture writers) | `vts-trade-persistence` `:100,:138`; `rtb_shadow_pairings` `:100-115`; archive batch writer `:2422` (5 s flush, bounded queue, drop-oldest) | the trading path, the VTS, the scanners | the population tables | `process_boots` (new) | the archive writer's 5-second flush (`:506`); the rest are called by others | the trade lane: a write never refuses on identity (A-2.6); the archive writer's drop-oldest queue is not changed |
| `process_boots` (new table) | **none — gap** | P-1 at boot, P-3 at script start | the per-row reference | one row per process | none | additive; nothing reads it until R-4 |
| two processes during a deploy | `:559`: *"A deploy overlaps TWO processes … with no shared lock"* | — | A-2.4, A-3.4 | — | — | unsettled (R-2); the plan holds either way |

**Gaps the map has (P-10 writes them at Step 10):** no entry for the build identity, the crypto recorder boot record or `process_boots`; the shutdown line at `:2013` describes only the trailing-state step.

**The six sources, named:**
1. **Code:** read at the ref, cited throughout.
2. **Logs and the database:** not read at this step; R-1 to R-5 (§9) are the reads, on PM's sequence.
3. **System Impact Map:** the table above.
4. **System Manual:** read for the build identity and the counters; it is silent on both, which is the same gap, and P-10 adds a line.
5. **The batch reports and the ledger:** `RUNNING_ISSUES` — the entries in §7 and the history table in §10. **`BATCH_CATALOG`** — searched at the ref for `build sha`, `boot id` and `checkpoint`: `:389` (reorg-B2.2, the tracker persistence this batch extends) and `:929` (`B-DEPLOY-DRIFT-LINE`: every deploy check compared the deployment against itself) bear on this batch; `:33`, `:35`, `:1873`, `:1883` do not, by their text. **Completion reports** — searched at the ref for `BUILD_SHA`, `DAWNTRADER_BUILD_SHA` and `boot_id`: `B_DEPLOY_DRIFT_LINE_COMPLETION_REPORT.md` `:16` (the same family as A-1.2: a check that compares the deployment with itself), `B_COST_ENV_CAPTURE_PROGRESS_REPORT.md` `:55-67` (it reads `build_sha` per row to tie rows to a deploy — the use this batch makes reliable), `B_CANONICAL_BRIDGE_CHURN_COMPLETION_REPORT.md` `:19-21,:148`, `B_BALANCE_TRUTH_COMPLETION_REPORT.md` `:50` and `B_DB_SIZE_RELIEF_PROGRESS_REPORT.md` `:115` (each reads `dist/BUILD_SHA` as the serving build — an artifact read, which A-1.2 shows can disagree with the running process). The other hits are evidence files of the mechanics audit and do not concern the build field.
6. **`bridge/canonical/`:** not consulted; every component postdates the 2026-01/02 governance change (§7).

## 1. OBJ-1 — one process identity

### A-1.1 The nine build readers, by when they read

At `2ad3a8289` there are nine readers of a build identity in `server/` that label a record, a route or a diagnostic (the artifact checks are listed after the table). When a reader reads decides whether it can mislabel old code as the new build.

| reader | source | when it reads | can it mislabel? |
|---|---|---|---|
| `routes/calibration.ts:26-31` | define | at load | no; the define is baked into the bundle the process runs |
| `exchanges/kraken/obj5-reconnect-host.ts:15-20` | define | at load | no |
| `routes/health.ts:46-49` | file `dist/BUILD_SHA` | **on every request** | **yes** (A-1.2) |
| `services/level-basis-funnel-writer.ts:27-29` | file | **on every write** (`writeOnce`, `:61`) | **yes**, the same way |
| `services/market-data/kraken-price-source-diagnostics.ts:72-75` | file | once, at load (`lifetime` is a module-level constant, `:340-344`; imported statically by `price-cache.ts:32`, `touch-price.ts:39`, `routes.ts:1`) | no in steady state |
| `services/passive-archive/xstock-bar-availability.ts:86-97` | file | once, at load (an immediately run function) | no in steady state; it reads before the next build |
| `services/cost-environment-writer.ts:217-226` | file | once, at writer start (`:279`) | no in steady state |
| `services/passive-archive/crypto-recorder-boot-record.ts:118-121` | file, through `readBuildSha` (dynamic import, `:119`) | once per boot | no in steady state |
| `services/data-archive/exact-archive-evidence.ts:70-75` | file | **per call, in a cron script** (A-1.3) | **yes**, if the script runs across a deploy |

Code search at `2ad3a8289` (§10) found the callers: `readBuildSha` at `cost-environment-writer.ts:279` and `crypto-recorder-boot-record.ts:119`; `readExactArchiveBuildSha` at `exact-archive-evidence.ts:92` only.

**The artifact checks are not in this table, and they stay (scope OBJ-1 PROOF).** They read `dist/BUILD_SHA` to ask what was built, not what is running: `scripts/dt-deploy.sh`; `server/scripts/b-cron-missed-catchup-harness.ts:49`; `server/scripts/b-xstock-bar-availability-capacity-gate.ts:435`; `server/scripts/b-xstock-bar-availability-verdict-runner.ts:457,620`. A fresh reader also found, outside `server/`: `scripts/db-migrate.ts:248` (it reads the file during `db:migrate`, after the build, to record the deploy sha in the epoch ledger, which is the right identity there), `scripts/db-migrate-session.ts` and `scripts/b-db-regime-enum-align-proof.ts:96`. These are artifact reads too, and stay.

### A-1.2 The liveness check cannot catch the failure it was built to catch

The deploy tool (`scripts/dt-deploy.sh`) runs in this order: `git reset --hard` (`:512`), build (`:521`; the build writes `dist/BUILD_SHA` and the tool checks it at `:526-527`), `db:migrate` (`:530`), optional pre-restart, `pm2 restart` (`:542`), then a liveness loop that compares the reported `buildSha` with the sha it deployed (the loop `:554-573`; the value is extracted at `:563` and compared at `:566`).

The liveness route reads `dist/BUILD_SHA` on every request (`health.ts:46-49`). Its own comment (`:38-41`) says the field exists so the tool can assert that the process serving the response is the code just deployed, because *"a stale process serves a bare 200 perfectly well."*

**But a stale process reads the same file.** The file was rewritten by the build before the restart. So a process that the restart failed to replace reports the new sha, and the check passes. The case is narrower than "any failed restart": if `pm2 restart` exits non-zero, `set -e` stops the tool before the loop. The false pass needs a restart that exits zero while an old process still answers on port 5000. One known shape: an orphan holding the port, since the new process exits on `EADDRINUSE` (`server/index.ts:986-989`). Whether that has happened is not read. The check still tests the engine flags, but its build half cannot fail on the case it names. This is a code reading (the three line ranges above), not an observation.

**Two more cases have the same shape:**
- **A deploy that aborts after the build** (migrate or pre-restart fails, and `set -euo pipefail` at `:61` exits the tool). Neither that exit, `fail()` (`:131`) nor the EXIT trap (`:265`, which removes the lock) restores the checkout. The old process keeps running while `dist/BUILD_SHA` and `HEAD` both name the new sha. Until the next deploy, every per-call file reader labels old code with the new build. The next deploy also reads `DEPLOYED_SHA` from `git rev-parse HEAD` (`:511`), not from the process.
- **The normal window between build end and restart.** Per-call readers mislabel during the migrate step. Its length is not recorded anywhere durable: the `say` lines (`:134`) go only to the invoking session's screen, and the record's `check_failure_window_s` starts at `:541`, just before `pm2 restart`, so it times restart-to-liveness, not build-to-restart.

**Reach cannot be measured from what the tool keeps (Langston, Step 2 item 1, re-read at the ref).** The deploy record is written with `cat > "$RECORD"` (`:582`) — one deploy, overwritten — and only after every assertion passes (`:578`). `fail()` (`:131`) writes to the screen only; unlike the window refusal (`:294`) it sends no `logger` line. So a deploy that aborts after the build leaves no durable trace, and there is no record to count. The only append-only trail is the in-window notice (`:505`), which covers in-window deploys only. OBJ-1's change fixes the liveness half with no edit to the deploy tool: once liveness reads the define, a stale process reports its own sha and the check can fail.

**Disposition of the deploy-tool half:** the finding is the code reading above, which needs no read to stand. The missing carrier (a record that appends, and `fail()` sent to syslog) is outside this batch: proposed to PM for Kyle's list as a rider on `#1004` (deploy provenance), owner CC-A — proposed, not placed (Langston, Step 2 §13). `DEPLOYED_SHA` from `HEAD` (`:511`) is not a defect: its only consumer is the lockfile diff (`:513-514`), which stays correct after an abort. This batch does not edit `dt-deploy.sh`.

### A-1.3 Out-of-process writers

Every writer of `data_archive_exact_evidence` runs out of the app process, as a cron `tsx` script (a fresh reader found these and I re-derived each at the ref):

| writer | launched by |
|---|---|
| `server/scripts/b75-retention-sweep.ts:883,1166` | root cron 02:15 through `b75-retention-run.sh:33` (`npx tsx`) |
| `server/scripts/context-bridge-log-ttl.ts:406` | cron 02:30 (`npx tsx`) |
| `server/scripts/b-disk-file-tiering.ts:202` | cron 02:45 (`npx tsx`) |
| `server/scripts/b75-cold-rotator.ts:303` | monthly cron; a raw INSERT that **copies** the warm row's `producing_build_sha` |

- The cron lines are header comments in those files. Whether they are installed as written is R-3.
- Under `tsx` the define is undefined, so these scripts cannot use it.
- The cold rotator copying the warm row's sha is correct: the evidence names the build that produced the data, not the build that moved it. **But it copies through an explicit 19-column list (`b75-cold-rotator.ts:303-314`) and proves warm equals cold through a second hand-kept list (`:329-343`).** `data_archive_exact_evidence` is in the population (A-2.2), so P-6 adds the boot reference to both lists, the proof comparing it with `IS NOT DISTINCT FROM` (pre-release rows are NULL). Missing either, the cold copy would be NULL while the warm row carries it, and the proof would silently stop covering the field (Langston, Step 2 item 2; the B-B75-EXPORT-COMPLETENESS ruling: a cold copy inherits the warm proof by code).
- Today a script that starts before a deploy and calls the reader after the build reads the new file while running old code; and a script that starts between the reset (`:512`) and the end of the build (`:522`) runs new source and reads the old file. P-3 reads `git rev-parse HEAD` once at script start, which names the checkout the script loaded, so both cases go away. What remains: a script whose later dynamic import loads a file changed by a deploy mid-run (§8).

### A-1.4 Process identity today

Boot or process identity is minted these ways at `2ad3a8289`:
- `CRYPTO_RECORDER_BOOT_ID = randomUUID()` (`crypto-recorder-boot-record.ts:26`);
- `XSTOCK_BAR_WRITER_BOOT_ID = randomUUID()` (`xstock-bar-availability.ts:85`);
- the xStock book-ring boot (`book-state-ring-boot.ts:46`), which also carries a generation and sequence;
- `level-basis-funnel-writer`'s lifetime block (pid, process start, build);
- the alert file lock's OS boot id plus start ticks (`system-alert-file-lock.mjs:36,58`);
- the deploy tool's `{pid, startedAt}` and `pid:timeOrigin` forms, cited in the scope.

**Correction to the scope's census:** the alert file lock's identity names the **host's** boot and a process's start ticks, for lock ownership. It is a different object from "which build wrote this record" and stays as is. The book-ring boot is a write-authority generation, also a different object, and stays as is. The other two random boot ids become the module's single id (P-2).

---

## 2. OBJ-2 — every measured record names its process

### A-2.1 The census and its limits

- **As of:** the database map catalog extracted 2026-11-24T08:23Z as `dt_reader` (224 public tables), plus migrations added to the branch since, at `2ad3a8289`.
- **Corpora:** the catalog's columns; `server`, `shared`, `scripts` and `drizzle` at the ref; `DEPLOY_WINDOWS.jsonl` folded last-wins (19 open windows at `e4ba3362f`, `scripts/obs-windows.py census`).
- **Positive control (passed):** the search found tables that do carry a build or version column: `crypto_recorder_boots.build_sha`, `cost_environment_snapshots.build_sha`, `calibration_epoch_boundaries.deploy_sha`, `data_archive_exact_evidence.producing_build_sha`, the bar-availability `writer_build_sha` columns, `trade_excursion_record.code_version`. A second control: `xstock-snapshot-upsert.ts` writes through `INSERT INTO ${tableName}` (`:60`, `:82`) with an allow-list (`:29-30`). The literal-name search alone missed it, and the allow-list read found it.
- **What this census cannot see:** tables written under an alias or a computed name not in an allow-list; code outside `server`, `shared` and `scripts`; writers that are database functions (the bar flush writes `xstock_spot_ohlc_1m` through `apply_xstock_bar_revision_flush`, from `ohlc-batch-writer.ts:1195` via `xstock-bar-availability.ts:844`); and whether a found writer is reachable.
- **So the census is not the safety net.** The net is mechanical (P-5, P-9): a migration post-condition that refuses unless every table on the list has the column, and a Step-7 read that counts NULLs among rows written after the release, per table. A writer the census missed leaves NULLs, and the read fails.

### A-2.2 The population, by role

The population is every record from which a measurement can be derived (scope OBJ-2, Langston `1587141201176297536`). A window reading a table is evidence that it qualifies, not the boundary.

| class | tables (catalog rows, 2026-11-24) | stamp today |
|---|---|---|
| **trade lane** | `closed_trades` (2,187), `active_open_positions` (20), `active_trade_logs` (113,976), `execution_attempt_audit` (448,126), `exit_decision_archive` (partitioned, 12,690 known), `exit_strategy_alternates` (340,692), `regime_factor_alternates` (56,436), `decision_quality_audit` (7,363) | none |
| **VTS** | `vts_open_trades` (238,869), `rtb_shadow_pairings` (240,335) | none |
| **signal archive** | `signal_eval_archive` (33.1 M known), `signal_eval_provenance` (32.5 M), `switch_on_shadow_evidence` (3.36 M), `pair_scan_archive` (10.8 M), `macro_feed_archive` (74,426) | none |
| **decision ledgers** | `amr_decision_ledger` (519,583), `filter_diagnostics` (83,753) | none |
| **market captures** | `crypto_spot_ticker_snap` (17.6 M), `crypto_perp_ticker_snap` (33.0 M), `xstock_spot_ticker_snap` (61.6 M), `xstock_perp_ticker_snap` (9.79 M), `crypto_spot_ohlc_1m` (7.58 M), `crypto_perp_ohlc_1m` (7.87 M), `xstock_spot_ohlc_1m` (7.85 M), `xstock_perp_ohlc_1m` (769,010) | none, except the bar-availability side tables |
| **already stamped** | `crypto_recorder_boots`, `cost_environment_snapshots`, the bar-availability observation and handoff tables, `data_archive_exact_evidence`, `calibration_epoch_boundaries`, `trade_excursion_record` (`code_version`) | yes; each keeps its column and gains the boot reference where it is written by the app (P-6) |

- Row counts are the catalog's estimates at 2026-11-24 (a snapshot). For partitioned tables, 11 to 16 children per parent had no estimate, so those counts are lower bounds.
- **Excluded, with the reason:** configuration and reference tables (`module_constants`, the strategy and regime tables, universe tables), session and auth tables, and the alert and job tables. Their rows are settings or state, not measurements. `scheduled_job_occurrences` already carries its own identity keys (B-CRON-MISSED-CATCHUP).
- **Market captures are in.** Their meaning depends on the capture code (row 99's side rules and #707's bar identity both changed what a captured row means). They are also most of the cost (A-2.3).
- **The writer census for the market captures is incomplete** at this ref (many files touch those names). Step 3 starts by completing it per table, with the A-2.1 limits stated, and the P-9 read is the net.

### A-2.3 Why one boot reference and not two text columns

- **Per million rows written:** two text-plus-uuid columns cost about 57 MB (41 B for a 40-character text under a 1-byte header, plus 16 B); one uuid costs about 16 MB. Whether the column adds padding is read, not assumed: R-6 reads `pg_type.typalign` for `uuid` (Langston, r2 minor 2). The rows already stored pay neither: a nullable column with no default is a catalog-only change (A-2.7), and pre-release rows stay NULL (§8). So the catalog's 228 M rows (a lower bound) do not carry the cost; only rows written after the release do. The comparison of interest is the added gigabytes per month against B-DISK-HEADROOM's measured floor growth of 1.72–2.26 GiB a month (its completion report §2.2, one 24-day interval). That needs the population's write rate, which no document holds; R-6 reads it. The population is mostly windowed partitioned tables, so the added bytes there level off at window times rate, and the hot-to-warm copy carries the column too.
- A boot reference needs no database round trip before the first write: the process mints its uuid locally, writes its `process_boots` row at start with retry, and can stamp rows before that row lands.
- A 4-byte integer reference would be smaller still, but it needs the boots row's id before any write, which makes every writer depend on a database insert at boot. I recommend the uuid.
- Readers join `process_boots` to get the build. P-7 adds a view so a study query does not hand-write the join.

### A-2.4 What happens to a row written while two processes overlap

The System Impact Map says *"A deploy overlaps TWO processes (the old one draining, the new one flushing) with no shared lock"* (`SYSTEM_IMPACT_MAP.md:559`). PM2 runs one instance in fork mode (`ecosystem.config.cjs:21-22`) and the tool calls `pm2 restart`. Whether the two processes actually overlap is not settled by the repo (R-2). A per-row boot reference is correct either way: a row the draining process writes names the old boot. A write-time inference (rows after a timestamp belong to the new build) would not be.

### A-2.5 Writers outside the app

The stamp is written on INSERT only (A-2.6), so a script that only updates or deletes rows needs no stamp. At the ref:
- `scripts/xstock-hollow-recut.ts:141` only UPDATEs `closed_trades`. It is the sole `OWNER_HOLD` (B-XSTOCK-FEED-SANITY P6).
- The replay scripts only update or delete `regime_factor_alternates`: `server/scripts/replay-ablation.ts:260,346`, `factor-replay-core.ts:561`, `server/scripts/replay-rescore.ts:285`. The only INSERT found is in the app (`factor-ablation-emitter.ts:308`).
- `b75-retention-sweep.ts` deletes `closed_trades` rows (its archive lane).
- `scripts/b-crypto-feed-watchdog-witness-backfill.ts` no longer exists at the ref (it is archived under `_archive/deleted-code/b-db-helper-retire/`). An earlier draft of this section named it; the write-site file I used was older than the ref.

So the only out-of-process writers that need an identity are the exact-evidence scripts (A-1.3). Searched: `server`, `scripts`, `shared` and `drizzle`, single-line SQL and Drizzle forms; aliased or computed table names would be missed (A-2.1's net applies).

### A-2.6 Busy writers and the close-writer contract

- The trade tables carry no default on cost, class or mode; every writer states them (B-CLOSE-WRITER-COSTS). `writer_boot_id` follows the same rule: **no column default**, every writer states it.
- **No trade write may fail because of identity.** It never refuses the write. *(Amended at Step 3, §0 item 5: the stamp is always the process boot id; a missing build shows on the boot row as `build_sha` NULL plus one self-clearing alert, not as a NULL stamp.)* The refusing posture stays only where it already exists (cost capture, exact evidence, bar availability), on columns that already demand a valid build.
- **No database constraint enforces the stamp on new rows.** A `CHECK ... NOT VALID` would also refuse any UPDATE of an old, unstamped row, and the trade tables are updated in place (`active_open_positions` every tick). The stamp is written on INSERT only. The P-9 read and a per-writer test are the enforcement.

### A-2.7 Adding the column to large partitioned tables

- Adding a nullable column with no default is a catalog-only change in PostgreSQL 17 (no table rewrite). It still takes a brief exclusive lock on the parent and every partition, which waits behind live writers.
- The migration sets `lock_timeout` and refuses loudly on timeout, rather than queueing live writes behind it (P-5).
- **The B75 exporter is by name and whole-row (read by Langston at the ref, Step 2 item 3; re-read by me at `770c1ab18`).** Both paths take every column by name: `to_jsonb(src)::text AS __json` (`partition-exporter.ts:298,310`) and `SELECT *` written with `JSON.stringify(row)` (`:321,330,354,373`). No column list exists. So the archived JSON gains the key with no exporter edit. No stored checksum is invalidated: verification is a readback of the stored object (`b75-retention-sweep.ts:824,1072`), and re-proving a proven copy is refused (`:36-38`). Only partitions exported after the migration change bytes, each pre-release row gaining `"writer_boot_id":null`. The exposure in that lane is the cold rotator's two lists (A-1.3), not the checksum.

---

### A-2.8 The per-table writer list (Langston's Step-2 condition; feeds P-6)

**Method.**
- **Census:** `node scripts/crew-tooling/census.mjs --table <name> --json`, one run per table on the list (28 runs). Every run records `525bee966 + uncommitted changes (working tree)` (`.population.ref`). The uncommitted changes were the P-6a files in progress (`server/core/process-boot-record.ts`, then untracked, plus `script-identity.ts`, `server/index.ts`, `system-alerts.ts`) and a hook-refreshed `RUNNING_ISSUES.md`. None is a write site of a population table.
- **Lines hold at `05dd39c95`:** `git diff --stat 525bee966 05dd39c95` over every write-site file below (and the whole `data-archive/` and `passive-archive/` folders) is empty.
- **Confirmed at the write site:** each site below was opened and read as an insert into the named table. A census hit counted only after that.
- **Hand legs for what the census cannot see** (A-2.1):
  - run-time table names: the ticker and bar batch writers pick their table from an asset-class map, and the archive batch writer from its registered name. The census shows these tables with no insert at all, which is why the leg exists;
  - database functions: `git grep` over `drizzle/` and `scripts/` for `INSERT INTO` or `COPY` of all 28 names. One hit: the bar-events function (`2026-10-14-b-xstock-bar-availability-capture.sql:296`);
  - `scripts/`, which the census does not read: no other hit. `server/scripts/perpfeed-gate-test.ts:77` inserts into `xstock_perp_ohlc_1m` by a constant (`:47`), but only into a synthetic 2025-01-15 partition it creates for the B75 tier test (`:50`, `:74`). It is a hand-run test harness, not a measured writer, and is not stamped;
  - aliased Drizzle inserts: every `.insert(` in `server` outside tests. The only ones whose argument is not a named table constant are the two batch writers (`table as any`).

**The list.** "Conflict" is the insert's ON CONFLICT arm. The stamp rule: the stamp names the process that wrote the row's measured content. A `DO NOTHING` arm keeps the first writer's stamp. A `DO UPDATE` arm that replaces the content takes the new writer's stamp (`EXCLUDED.writer_boot_id`).

| table | insert site(s) at `05dd39c95` | conflict | P-6 |
|---|---|---|---|
| `closed_trades` | `server/storage.ts:3384` (inside the open-record lock), `:3388` (the branch without it), `:4204` (a restored record) | none | stamp |
| `active_open_positions` | `storage.ts:4443` | none (a unique violation is caught) | stamp |
| `active_trade_logs` | `storage.ts:4538` | none | stamp |
| `execution_attempt_audit` | `storage.ts:4728` | none | stamp |
| `exit_decision_archive` | the archive batch writer's one INSERT (`archive-batch-writer.ts:341`); row built at `exit-decision-archiver.ts:110` | none | stamp at the queue call |
| `exit_strategy_alternates` | `exit-strategy-replay-service.ts:568` (raw) | `DO NOTHING` | stamp |
| `regime_factor_alternates` | `factor-ablation-emitter.ts:308` | none | stamp |
| `decision_quality_audit` | `reflective-intelligence.ts:174` | none | stamp |
| `trade_excursion_record` | `excursion/excursion-job.ts:371` (raw) | `DO NOTHING` | stamp |
| `vts_open_trades` | `vts-trade-persistence.ts:191` (raw) | `DO NOTHING` | stamp |
| `rtb_shadow_pairings` | `rtb-shadow-store.ts:117` (raw) | `DO NOTHING` | stamp |
| `signal_eval_archive` | archive batch writer `:341`; row built at `signal-eval-archiver.ts:541` | none | stamp at the queue call |
| `signal_eval_provenance` | archive batch writer `:341`; row built at `signal-eval-archiver.ts:609` | none | stamp at the queue call |
| `switch_on_shadow_evidence` | archive batch writer `:341`; rows built at `switch-on-evidence-sink.ts:95`, `:115`, `:141` | none | stamp at the queue call |
| `pair_scan_archive` | archive batch writer `:341`; row built at `pair-scan-archiver.ts:88` | none | stamp at the queue call |
| `macro_feed_archive` | archive batch writer `:341`; row built at `macro-feed-archiver.ts:61` | none | stamp at the queue call |
| `amr_decision_ledger` | `amr-weather-report.ts:497` | none | stamp |
| `filter_diagnostics` | `storage.ts:1335` | none | stamp |
| `crypto_spot_ticker_snap`, `crypto_perp_ticker_snap`, `xstock_spot_ticker_snap`, `xstock_perp_ticker_snap` | `passive-archive/ticker-batch-writer.ts:193`, table from `tickerTableForAssetClass` (`:44-49`) | none | stamp |
| `crypto_spot_ohlc_1m`, `crypto_perp_ohlc_1m`, `xstock_perp_ohlc_1m` | `passive-archive/ohlc-batch-writer.ts:1222`, table from `tableForAssetClass` (`:51`) | `DO UPDATE` replacing the bar's values (`:1223-1233`) | stamp; the update arm takes `EXCLUDED.writer_boot_id` |
| `xstock_spot_ohlc_1m` | only the database function `apply_xstock_bar_revision_events` (`2026-10-14-…-capture.sql:296` insert, plus its projection update), called by `apply_xstock_bar_revision_flush` (redefined `2026-10-15-…-observation.sql:193`) from `xstock-bar-availability.ts:844` | `DO NOTHING`, then a locked projection update | **not stamped in this batch** (§0 item 6). The row names its revision (`winning_revision_id`), whose event row carries `writer_boot_id` = `XSTOCK_BAR_WRITER_BOOT_ID`; that resolves through `process_boots` only after P-2's xStock half |
| `cost_environment_snapshots` | `cost-environment-writer.ts:253` | none | stamp (this writer already refuses on a missing build, B-COST-ENV-CAPTURE) |
| `data_archive_exact_evidence` | `data-archive/exact-archive-evidence.ts:120` and `server/scripts/b75-cold-rotator.ts:303`, both in script processes | `DO NOTHING` | `:120` stamps the script's boot id and the script writes its `script:<name>` boot row first; the cold rotator copies the warm row's stamp, and its proof list gains the column (`:329-343`) |
| carried: the three `xstock_bar_*` tables | the bar functions above | — | already `writer_boot_id NOT NULL` from `XSTOCK_BAR_WRITER_BOOT_ID`; unchanged here (P-2's xStock half) |

**What the stamp does not record (a residual, stated now).** The stamp names the inserting process, plus the replacing process on a content-replacing upsert. A later plain `UPDATE` by another boot is not recorded: an `active_open_positions` row opened under one build and updated every tick under the next keeps the opening boot. The close is recorded where it is written: `closed_trades` is inserted at the close, by the closing process. A study that needs the build behind an in-place update cannot get it from this column.

## 3. OBJ-3 — the two checkpointed counter sets

### A-3.1 The trackers (code search at `2ad3a8289`)

| | active funnel (S22) | guard-eval |
|---|---|---|
| file | `server/core/observability/active-funnel-tracker.ts` | `server/strategies/guard-eval-tracker.ts` |
| checkpoint path, schema | `:315`, `:318` | `:114`, `:123` |
| reload at load | `:325-360`, run at `:361` | `:125-152` |
| write (sync: `writeFileSync` then `renameSync`) | `:363-369` | `:156-167` |
| timer (60 s, unref) | `:371` | `:169` |
| `started at` readers | `getActiveFunnelStartedAt` (`:376`), read by `routes.ts:13425` only | `getGuardEvalStartedAt` (`:175`), read by `routes.ts:7827`, `:8798` and `routes/vts.ts:1517` |
| reset | `resetActiveFunnelStats` (`:604`), test callers only | `resetGuardEvalStats` (`:277`), test callers only |

- Each `_writeCheckpoint` has one caller, its own timer. No signal handler, exit hook or `beforeExit` reaches either (`index.ts:1832-1833` and `boot_orchestrator.ts:51-52` are the other signal listeners; the only `beforeExit` is `telemetry-compression.ts:215`).
- Both writes are synchronous, so the timer and a final flush cannot interleave inside one process.

### A-3.2 What still records after the clock stops

`centralClock.stop()` (`index.ts:1780`) clears only its own interval (`central-clock.ts:81-92`). These keep running or finishing during shutdown:
- the signal orchestrator's own evaluation interval (`signal-orchestrator.ts:506`), whose `stop()` the shutdown handler does not call;
- the active execution engine's promotion and monitoring intervals (`active-execution-engine.ts:1991`, `:2249`);
- cycles already running when their interval was cleared, including the VTS loop's (stopped by the boot orchestrator's listener, `boot_orchestrator.ts:45`);
- HTTP requests: there is no `server.close` in `index.ts`, and two routes run strategy detection (`routes.ts:14720`, `:10763`), which can reach `recordGuardEval`.

So counts can arrive at any time until exit. **That is why the flush goes immediately before each exit:** a synchronous write with no `await` between it and `process.exit` saves every count recorded up to the exit.

The catch path: a failure early in the handler (for example the archive drain) jumps to the catch at `:1814`, skipping the clock stop and `synchronousStopsAndTrailingStates`. The flush before `exit(1)` covers it.

The handler has no re-entrancy guard, so a second signal runs it again. Two flushes write the same data twice, which is harmless.

### A-3.3 What the flush cannot save

- SIGKILL after PM2's `kill_timeout: 10000` (`ecosystem.config.cjs:36`);
- the other `process.exit` calls (`index.ts:45` to `:1066`, all at boot; `unhandled-rejection-backstop.ts:161`; `trailing-exit-controller.ts:1439`, a boot-order guard; `vite.ts:36`);
- a failed write: both writers swallow errors today (`active-funnel-tracker.ts:369`, `guard-eval-tracker.ts:166`). The shutdown flush logs a failure loudly instead (P-8a);
- a crash or an out-of-memory kill.

On those paths up to 60 s of counts is lost, as today.

### A-3.4 Two processes and one file

If the old and new processes overlap (A-2.4, R-2), one shared checkpoint file is unsafe: the new process reloads it at boot, then the old process's final flush overwrites it, then the new process's next 60 s write overwrites that with a view that never saw the old process's last counts.

**The plan uses one file per boot** (P-8): each process writes only its own segment file. Frozen segments do not change once their process has exited, so they are folded once — at module load, normalised (A-3.5) — into an in-memory base, and the cumulative view is that base plus the live segment. The four route readers (`routes.ts:7827,8798,13425`, `routes/vts.ts:1517`) stay memory-only; no request reads disk. A late flush from an old process (during an overlap) is picked up by the checkpoint timer, which re-folds when the segment folder's newest modification time moves — at most once a minute, never on a request. This is safe whether or not the processes overlap.

### A-3.5 Old format and the discard path — two guards and a normaliser, not one

- **The schema discard is a correctness guard, not a format nicety.** Both reloads discard the whole file on a key-schema mismatch (`active-funnel-tracker.ts:328-331`; `guard-eval-tracker.ts:131-134`, `if (!d || d.keySchema !== _KEY_SCHEMA) {` inside the reload at `:125-152`), because old buckets have the wrong cardinality and would corrupt the #372 aggregate. It stays.
- **The active funnel has a second guard and a normaliser:** a per-bucket orphan-key discard (`:336-339`), a merge over a fresh blank so an older same-schema file is filled out (`:340-343`), and `migrateLegacyPassthroughKey` (`:347`), which moves a legacy key between `preSqeRejects` and `gridPassthroughs`. A raw sum over segment files would skip all three.
- **So P-8 separates two cases.** An old-format file with the **same** key schema is folded, through the same three steps, at fold time, per segment. A file with a **different** key schema is quarantined — renamed aside, logged loudly, kept on disk — and contributes **neither counts nor its start time**. Both trackers refuse that today, and guard-eval says why: *"a stale-cardinality checkpoint can't seed an honest window start"* (`guard-eval-tracker.ts:129-130`). A quarantined start inside the minimum would make the stamp older than the counts it labels, so a wipe would read as a continuous window (Langston, Step 2 r2 C-1). Rows 99b and 99c read these funnels, which is why nothing is deleted. This is bug-taxonomy outcome (2) on the discard (a decision on how to handle it), not a defect (Langston, Step 2 item 4).
- **`_startedAt` is what per-boot segments threaten (item 5).** Today it is restored from the checkpoint and is the original window start (`guard-eval-tracker.ts:112-113,172-175`, in #373's own words; the two lines that WRITE it, both of which change under one file per boot, are `:135` `if (d && typeof d.startedAt === 'string') _startedAt = d.startedAt;` and `:180` `if (_startedAt === null) _startedAt = new Date().toISOString();` — Langston, Step 3 note); the funnel's UI stamps "since HH:MM" from it so a post-deploy zero is not misread (`active-funnel-tracker.ts:374-376`). Under one file per boot it must be the earliest `segmentStartedAt` across the folded set — quarantined segments excluded — (including a same-schema legacy file's `startedAt`), carried forward by every fold. If it became this boot's start, every restart would read as a fresh window — the failure #373 exists to detect.

---

## 4. OBJ-4 — counters held only in memory

The open windows at `e4ba3362f` (19, folded last-wins) and the System Impact Map's shared-state registry (S1-S32, `SYSTEM_IMPACT_MAP.md:159-187`) give this list. Each counter is traced to the reader that reads it.

| counter | where | read by | class | disposition |
|---|---|---|---|---|
| `provenanceDrops` | `services/data-archive/signal-eval-archiver.ts:317-327` (row 106: on the branch, Step 6 held, not deployed) | row 106's window (a snapshot before planned restarts) | accumulating-with-snapshot | save per boot, after row 106 serves |
| `_refusals` | `services/ohlc-bars.ts:54,93-117` (row 99c: on the branch, Step 6 held, not deployed) | none since KD-285 r2 (Langston 1587202932523139144): row 99c reads whether a refusal fired from the stored alert, so no window rests on this count | accumulating-with-snapshot | save per boot, after row 99c serves |
| promotion line counts | `active-execution-engine.ts:7266,7306` (`[PROMOTION_SUMMARY]`) | row 9j's window, from the log | per-event (each line is one pass) | **not saved**: the log is the durable record, and each line already carries its own counts |
| refresh price tally | `ready_to_buy_service.ts:1558` (`[B-RTB-REFRESH-LIVE-PRICE][PASS]`) | increment E's window, from the log | per-event | not saved, same reason |
| `restRtt` | `rest-rtt-telemetry.ts:97-98` | EXIT-TICKER's window: two snapshots in one process lifetime | **single-process** | **not rescued**; declared in OBJ-5's table |
| level-basis funnel (S27) | `core/calculations/level-basis.ts` | System Manual §16.5 readers, through `level-basis-funnel.jsonl` with its lifetime block | single-process by its own rule ("a deploy ends the window") | already declared; its writer moves onto the module (P-4) |
| RTB metrics (S16) | `rtb-metrics-service.ts` | its route | in-memory, no open window reads it | **not saved** (no reader in a window; saving it is BLOCKER-10's case) |
| feed-integrity state (S21), book trust counters (S29), REST ordering and price-source diagnostics (S31) | as cited in the System Impact Map | their routes and alerts | in-memory; no open window reads them as a cross-restart sample | not saved |
| XSTOCK-INTAKE shutdown tally (D3) | written by the clean shutdown itself | XSTOCK-INTAKE's drill | single-process | not rescued; declared in OBJ-5's table |

- A counter is saved only when an open window reads it across a restart. Today that is two counters, both in batches of mine that have not served.
- Every other window in the fold reads database rows or log lines, which already survive a restart. Their class is listed in OBJ-5's table (P-10).

---

## 5. OBJ-5 — the class table

P-10 writes one System Manual table: one row per instrument an open window reads, with its class (`per-event`, `accumulating-with-snapshot`, `single-process`) and the reason. The draft rows come from §4 and the window fold. Two are **single-process and not rescued**: EXIT-TICKER's `restRtt` continuity read and XSTOCK-INTAKE's shutdown tally. The window kind field and the deploy tool's check stay Infra's (`B-DEPLOY-WINDOW-DEPENDENCIES`).

---

## 6. OBJ-6 — release posture

**Declaration: `outcome-neutral`.** Streams and cells: no SQE gate, RTB ranking or promotion, sizing, stop or exit reads `writer_boot_id`, `process_boots` or a checkpoint segment. The changes are an identity column written beside existing values, a new table nothing in the decision path reads, a different source for the liveness and diagnostics build fields, and a changed file layout for two counter sets whose cumulative values stay the same. No `calibration_epoch_boundaries` row is written.

A fresh reader searched the ref for any read of the trackers' getters outside the routes and found none (the getters are called only at `routes.ts:7827`, `:8798`, `:13425` and `routes/vts.ts:1517`). A program that reads those routes over HTTP and acts on them would not show in that search; the routes' cumulative values do not change (P-8), so such a reader would see no difference.

**The check that would falsify it:** P-11 greps the decision-path modules (signal orchestrator, SQE, RTB, execution engines, sizing, exits) at the Step-4 ref for any read of the new names. Any hit means the declaration is wrong and the batch re-declares.

`edge-finding-method` was checked against this batch at Step 1 and does not apply: no trading number changes.

---

## 7. Provenance

The scope's §4 holds the tier-1 provenance for every component this batch changes. Two components were added at this step:

| component | introducing commit (verbatim subject) | intent | disposition |
|---|---|---|---|
| the shutdown handler's synchronous step (`index.ts:1787-1798`) | B65.2, 2026-04-23. Its comment: *"Synchronously persist trailing-exit states so an in-flight break-even lock or moonbag trailing stop survives a restart. Prior behavior relied solely on the 5s debounced writer, which could miss the final state mutation if PM2 killed the process first."* | flush state that a restart would otherwise lose | (1) unchanged; the new flush follows the same reasoning, placed later |
| the ring flush (`index.ts:1800-1808`) | 3n.q8 (#1066). Comment: *"Bounded inside (5 s) and never throws, so it cannot hold the exit."* | the graceful path of the durable ring store | (1) unchanged; it is why the counters flush cannot sit before it |

`bridge/canonical/` was not consulted: every component here postdates the 2026-01/02 governance change.

**Ledger re-read in full (§9.5(b-ii)):** #682 (xStock per-strategy decline taxonomy), #921 (the pre-SQE reject stage is not rendered on the paper Filter Diagnostics tab), #1178 (the null-reason global at the crypto VTS read), #1283 (Helsinki root home folder permissions) and #373 (the normalizer-retirement gate, which reads the guard-eval tracker over a 48 h window and asks that it be checked non-zero first). None records a decision to pool checkpoints across builds or to omit a shutdown flush. #373 is a reader this batch must keep working: its cumulative view must not change (P-8).

---

## 8. Residuals, stated before the work

- A script whose later dynamic import loads a file a deploy changed mid-run runs mixed code under the identity it read at start (A-1.3). (The previous line here had the direction reversed: today a script started between the reset and the end of the build runs new source and reads the old file; P-3's read of `HEAD` removes that case.)
- Counts on a non-graceful exit are lost, as today (A-3.3).
- Rows written before the release stay NULL and read as unstamped. No backfill guesses a build.
- A database function that writes a population table (the bar flush) is stamped through the caller's parameter only if P-6 passes it. If it cannot, that table is named in the completion report as unstamped.

---

## 9. Staging reads (numbered; each runs when PM's sequence allows, with the pool state recorded at start and end)

- **R-1** *(withdrawn as a count — no carrier, A-1.2.)* What can still be read: the staging deploy record and the in-window notices, to confirm the record holds one deploy and has no build-end stamp. The positive control the earlier draft named (`cb572666b` showing three log lines) was never measured; the `say` lines are not kept on the server.
- **R-6** The population's write rate: rows inserted per day per population table over the last 7 days, by each table's write-time column, plus whether that column is reliable (set by the writer, not by a later update). Population: the generated population list (P-5). Positive control: a table whose daily count is known from another read (`cost_environment_snapshots`, 2 rows per 5 minutes). It also reads `typalign` from `pg_type` for `uuid`. It gives the GB-per-month figure (A-2.3) and answers P-9's discriminator check in the same read.
- **R-2** The PM2 log around three restarts: the old pid's last line (`Graceful shutdown complete` or the failed-step line) against the new pid's first boot line. An overlap is any new-pid line before the old pid's last line.
- **R-3** The installed root and `deploy` crontabs, compared line by line with the four scripts' header comments (A-1.3).
- **R-4** After the release: for each population table, rows written after the release with `writer_boot_id IS NULL`, and the count with it set. PASS: zero NULLs. Positive control: a row written before the release reads NULL.
- **R-5** After the release and one planned restart: the segment files of both trackers. PASS: two segment files with different boot ids, and the route's cumulative equals their sum. After a merge has run (C-2), the merged file holds one row per `(buildSha, bootId)` and the route's cumulative still equals the sum of those rows; a merge that leaves fewer rows than the boots it absorbed is a FAIL.

---

## 10. AUDIT AIDS RUN

**Code search** — `node scripts/crew-tooling/code-refs.mjs <symbol>` at `git rev-parse HEAD` = `2ad3a8289` (tree clean except the untracked `.claude/launch.json`, which is not code).

| symbol | hits outside tests | followed into |
|---|---|---|
| `getActiveFunnelStartedAt` | `routes.ts:13425` | A-3.1 |
| `reloadCheckpointFromDisk` | `active-funnel-tracker.ts:361` | A-3.1 |
| `getGuardEvalStartedAt` | `routes.ts:7827`, `routes.ts:8798`, `routes/vts.ts:1517` | A-3.1 |
| `resetGuardEvalStats` | none (tests only) | A-3.1, not relevant to the runtime |
| `resetActiveFunnelStats` | none (tests only) | A-3.1, not relevant to the runtime |
| `readBuildSha` | `cost-environment-writer.ts:279`, `crypto-recorder-boot-record.ts:119` | A-1.1 |
| `readExactArchiveBuildSha` | `exact-archive-evidence.ts:92` | A-1.1, A-1.3 |

**Census** — `node scripts/crew-tooling/census.mjs --path <file>`:
- `CENSUS active-funnel-tracker at e4ba3362f (working tree)`: reached from `server/index.ts:1770` (dynamic import) through `rtb-refresh-service.ts:33`. One entry point: `[setInterval] active-funnel-tracker.ts:371`. Followed into A-3.1.
- `CENSUS guard-eval-tracker at e4ba3362f (working tree)`: reached from `server/index.ts:8` through `routes.ts:7827` (dynamic import). One entry point: `[setInterval] guard-eval-tracker.ts:169`. Followed into A-3.1.
- `CENSUS health at e4ba3362f (working tree)`: reached from `server/index.ts:12`. No entry points (it is a route). Followed into A-1.2.
- Each run's "cannot see" lines, quoted:
  - "type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)"
  - "string-keyed access (obj[name], route strings, config keys, JSON)"
  - "shell, Python and systemd files are read for entry-point lines only, never as importers"
  - "import() with a computed path, and require() of a computed path (no edge in the reach graph)"
- Second run, for the other files the plan changes (PM step check `1587157333824381040`), `node scripts/crew-tooling/census.mjs --path <file>`, each header `at 770c1ab18 (working tree)`:
  - `CENSUS calibration`: **NOT REACHED** from any start file. Followed by `git grep`: `routes.ts:21227` loads it with `await import('./routes/calibration.js')` inside a route registration, which the reach graph did not follow. Not relevant beyond P-1: the file is touched only for the define.
  - `CENSUS obj5-reconnect-host`: reached; one entry point `[setInterval] obj5-reconnect-host.ts:117` (its poll). Not relevant: the define is read in `startupIdentity()`, not on the poll.
  - `CENSUS level-basis-funnel-writer`: reached; one entry point `[setInterval] :77` calling `writeOnce`, which reads the build per write. Followed into A-1.1.
  - `CENSUS kraken-price-source-diagnostics`: reached through `server/index.ts:8` → `routes.ts:1`; no entry points. Followed into A-1.1 (reads at load).
  - `CENSUS xstock-bar-availability`: reached through `server/index.ts:1823` (dynamic import); no entry points. Followed into A-1.4 (its boot id).
  - `CENSUS cost-environment-writer`: reached; one entry point `[setInterval] :294`, passing `build.sha` read once at start. Followed into A-1.1.
  - `CENSUS exact-archive-evidence`: **NOT REACHED** from any start file. Correct: its callers are the cron `tsx` scripts (A-1.3), which are outside the TypeScript programs.
  - `CENSUS crypto-recorder-boot-record`: reached through `server/index.ts:1274` → `passive-archive-bootstrap.ts:32`; no entry points. Followed into A-1.1 (reads once at boot).
  - `CENSUS passive-archive-bootstrap at 3b0165b81 (working tree)`: reached through `server/index.ts:1274` (dynamic import); no entry points. It imports `XSTOCK_BAR_WRITER_BOOT_ID` (`:39`) and passes it to the timing reporter (`:252`). **P-2 leaves this file unchanged:** the export keeps its name and its type (a uuid string); only where its value comes from changes. A two-boot test asserts the reporter receives the module's boot id (P-12).
  - `CENSUS archive-batch-writer`: reached; one entry point `[setInterval] :506` (the 5-second flush). Followed into A-2.6 and P-6 (#1078).
  - `CENSUS storage`, `CENSUS vts-trade-persistence`, `CENSUS rtb-shadow-store`: reached; no entry points (called by the engine, the VTS and the shadow lane). Followed into A-2.2 and A-2.6.
  - `server/index.ts` — **not run as a `--path` census:** it is the start file itself, so the reach leg is empty by construction. Its entry points for this batch are the shutdown handler (`:1725`) and the two exits (`:1813`, `:1828`), read directly (A-3.2).
  - The other insert sites P-6 changes (the decision-ledger and market-capture writers) — **not run at this step:** P-6 names each insert site at Step 3 and runs `census.mjs --table <name>` per population table there, confirming each from its write site.
- **Not stated by the tool, written here:** the census does not read `scripts/` as part of the TypeScript programs. The out-of-process writers in A-1.3 and A-2.5 were found by `git grep` at the ref, not by the census.

**History** — `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase`, at `2ad3a8289`:

| file | commits / batches | ledger rows citing it |
|---|---|---|
| `server/core/observability/active-funnel-tracker.ts` | 14 / 10 | 4 (#682, #921, #1178, #1283) — re-read, §7 |
| `server/strategies/guard-eval-tracker.ts` | 9 / 0 attributed | 1 (#373) — re-read, §7 |
| `server/index.ts` | 199 / 49 | 34 — the shutdown section's two components are in §7; the other entries concern boot and unrelated subsystems, by title |
| `server/routes/health.ts` | 21 / 3 | 4 (#593, #1036, #1147, #1228) — by title none concerns the build field |
| `server/services/cost-environment-writer.ts` | 4 / 1 | 0 |
| `server/services/data-archive/exact-archive-evidence.ts` | 4 / 3 | 0 |
| `server/services/level-basis-funnel-writer.ts` | 1 / 1 | 0 |
| `server/services/market-data/kraken-price-source-diagnostics.ts` | 2 / 1 | 0 |
| `server/services/passive-archive/crypto-recorder-boot-record.ts` | 3 / 1 | 0 |
| `server/routes/calibration.ts` | 7 / 2 | 10 — by title they concern learned weights, not the build field |
| `server/exchanges/kraken/obj5-reconnect-host.ts` | 2 / 1 | 0 |
| `server/services/data-archive/archive-batch-writer.ts` | 9 / 5 | 3 (#1034, #1037, #1078) — #1078 (the writer drains its buffer before it has a slot) bears on P-6's stamping point and is read before Step 3 |
| `server/services/passive-archive/xstock-bar-availability.ts` (at `770c1ab18`) | 22 / 3 | 2: #707 (the bar-availability batch, in flight — P-2 changes how this file mints its boot id, so the change waits for #707's release and stays out of it, KD-284) and #1037 (the signal-evaluation archive writer dropped rows; not this file's boot id) |
| `server/startup/passive-archive-bootstrap.ts` (at `3b0165b81`) | 14 / 8 (2 unattributed: `dbeaa5049` F-G-1, `35be745ac` P19-B-PERPFEED) | 1: #1123 (three `module_constants` modules read synchronously at boot) — not the boot id. Unchanged by P-2 (census line above) |
| `server/storage.ts` (at `770c1ab18`) | 216 / 40 | 40, and 17 in `DELETED_COMPONENTS_LOG`. By title, the ones on trade-record writers: #505 (historical `closed_trades` rows), #508 (the promotion race), #1174 (the hard reset deletes open positions). None concerns a new column. B-CLOSE-WRITER-COSTS' rule that every writer states cost, class and mode is kept; the boot reference is not given a default either (A-2.6) |
| `server/services/vts-trade-persistence.ts` (at `770c1ab18`) | 14 / 11 | 7: #599, #406 (`closed_trades` has no VTS writer), #388 (shadow rehydration must never default), #390, #623, #1075, #1265. #388 bears on P-6: rehydration reads these rows, and a new nullable column is not read by it |
| `server/services/rtb-shadow-store.ts` (at `770c1ab18`) | 5 / 2 | 4: #591, #574, #555, #1124. By title none concerns how a row is written |

**The eight blind-spot lines:**
1. **Two value lists agreeing:** applies. The population list in the migration's post-condition and the list the P-9 read uses must be one list. P-5 generates both from one constant; P-12 tests that they match.
2. **Literal copies of a list:** applies. The `ALERT_ACTORS`-style rule: the population list lives once, in the identity module's companion file, never retyped.
3. **Properties and fields:** applies. `lifetime.buildSha` in the level-basis file and the `buildSha` liveness field are fields, not top-level declarations; both were found by reading the files, not by the symbol search.
4. **Sibling producers of one label or panel:** applies. Two producers of a build field (define and file) were compared by hand in A-1.1.
5. **What a site means (before or after a filter; empty versus failed read):** applies. A NULL `writer_boot_id` means "written before the release" or "a missed writer"; R-4 separates them by write time.
6. **Error paths:** applies. Both checkpoint writers swallow errors (`catch {}`), and the shutdown catch path skips the synchronous step; both are in A-3.2.
7. **A library's own behaviour:** applies. Whether `pm2 restart` in fork mode overlaps the two processes is PM2's behaviour and is not settled by the repo (R-2). Whether adding a column to a partitioned table rewrites it is PostgreSQL's behaviour, stated from its documentation, and P-5's migration test runs it on a scratch database.
8. **Files outside the TypeScript programs (`scripts/`):** applies; covered by `git grep` at the ref (A-1.3, A-2.5) and by the shell reads of `dt-deploy.sh`.

**Fresh reader** — `REVIEWER r1: claim-only · four claims (checkpoint writers reached only by their timers; a synchronous call before each exit has no yield; every exact-evidence writer is a tsx script; one app process writes at a time) · hits: (a) the orchestrator, execution-engine intervals and HTTP routes keep recording after the clock stops; (b) SYSTEM_IMPACT_MAP.md:559 says a deploy overlaps two processes; (c) the cold rotator copies the warm row's sha; (d) a cron script running across a deploy can read the new file · re-derived y, each at 2ad3a8289 (A-3.2, A-2.4, A-1.3) · what I changed: the flush moved to before each exit; one segment file per boot; read-once at script start; R-2 added.`

`LANGSTON Step 2 r2 (`at 420b4cc71`): PROCEED to Step 3, Review = Approved, with C-1 (a quarantined segment gives neither counts nor its start), C-2 (the merge keeps one row per (buildSha, bootId)), C-3 (guard-eval discard cite is :131-134) folded into A-3.5, P-8, R-5 and P-12; minor 1 (P-3 records a dirty checkout) and minor 2 (padding read from pg_type in R-6) folded.`

`LANGSTON Step 2 r1 (`1587158962841854137`): CHANGES-NEEDED, nine items — 1 (R-1 has no carrier), 2 (cold rotator lists), 4 (two guards and a normaliser), 5 (`_startedAt`), 7 (flush never throws) folded; 3 (P-5a) folded with his citations re-read at `770c1ab18`; 6 (no disk read per request), 8 (bytes per million rows written; GB/month is R-6), 9 (script identity from `HEAD`; residual direction corrected) folded; P-10 names `:559`; P-6 carries the per-table writer list before Step 4.`

`REVIEWER r2: object (this document, code at 36ed31a34, which differs from 2ad3a8289 by one unrelated analysis script) · seven claims checked against the code · hits: (a) the liveness compare is at dt-deploy.sh:566, not :563, and the false pass needs a zero-exit restart with an old process still on the port; (b) the Kraken diagnostics reader reads at load, not at first use; (c) three server/scripts artifact reads and three scripts/ reads of dist/BUILD_SHA were not named; (d) the backfill script named in A-2.5 no longer exists, and the scripts named only update or delete; (e) two more process.exit sites and swallowed write errors bear on the flush · re-derived y (dt-deploy.sh:563-566, index.ts:986-989, db-migrate.ts:240-256 read at the ref) · what I changed: A-1.1 table and its artifact-check note, A-1.2, A-2.5 rewritten, A-3.3, P-8a, §4 locations, §6.`

---

**Deletion-time state-write census (P-4, P-8):**
- **P-4 removes the per-file build readers** (`readBuildSha` in `level-basis-funnel-writer.ts:27`, `kraken-price-source-diagnostics.ts:72` and `cost-environment-writer.ts:217`; `readExactArchiveBuildSha` at `exact-archive-evidence.ts:70`). They write no state. Their only callers are the sites in A-1.1, plus `crypto-recorder-boot-record.ts:119`, which imports the cost-environment reader and moves with it (`git grep` for both names at the ref, tests excluded). The fields they fill keep their names and meaning.
- **P-8 replaces the single checkpoint file with one segment file per boot.** The state written is `logs/active-funnel-checkpoint.json` (`active-funnel-tracker.ts:315`) and `logs/guard-eval-checkpoint.json` (`guard-eval-tracker.ts:114`). Readers at the ref (`git grep` over the whole tree): only the two trackers' own reload; the other hits are the System Impact Map (`:176`, `:298`), `BATCH_CATALOG` `:389` and `RUNNING_ISSUES` #373/#374, which describe the file. A reader outside git (a staging script or a hand check) would not show; R-5 lists `logs/` on staging before the release. The old file is folded where it lies on every boot of the new code and never written or deleted (A-3.5; amended at Step 3, §0 item 8: moving it would let an overlapping old process recreate it and fold its counts twice), so no count is lost.

## 11. THE PLAN

Each item points at the finding it comes from.

- **P-1 (A-1.1, A-1.2) — the identity module.** `server/core/process-identity.ts`, exporting `buildSha` (from the define, validated as 40 lowercase hex, else null), `bootId` (one `randomUUID()` per process), `pid`, `processStartedAt`, and `requireBuildSha(writer)`. It never throws at import.
- **P-2 (A-1.4) — one boot id.** `CRYPTO_RECORDER_BOOT_ID` becomes the module's `bootId`, so `crypto_recorder_boots.boot_id` joins `process_boots`. `XSTOCK_BAR_WRITER_BOOT_ID` does the same **after #707 serves**, keeping its exported name and type, so its uses — fourteen lines in `xstock-bar-availability.ts` naming it, the declaration at `:85` among them, plus `passive-archive-bootstrap.ts:39,252` — do not change. The book-ring boot and the alert file lock keep their own identities.
- **P-3 (A-1.3) — the script entry.** `scriptIdentity(name)`: reads `git rev-parse HEAD` in the app folder **once at script start** (a subprocess; cheap for a nightly job) and refuses on a malformed value. It also runs `git status --porcelain` and records `dirty` on its `process_boots` row when the tree is not clean; `readExactArchiveBuildSha` refuses on a dirty checkout, as on a bad value. (`dt-deploy`'s dirty refusal runs at deploy start, before the reset at `:512`, so it makes `HEAD` name the code on disk at a deploy's end and never re-checks; this check measures it at script start — Langston, r2 minor 1.) It writes a `process_boots` row of kind `script:<name>`. `readExactArchiveBuildSha` moves onto it and keeps refusing on a bad value. The cold rotator keeps copying the warm row's values, now including the boot reference (P-6).
- **P-4 (A-1.1) — readers move.** Each of the nine readers moves onto P-1 or P-3, keeping its own posture (the scope's §2 table). The liveness route and the level-basis writer stop reading the file on every call. The artifact checks named in the scope stay.
- **P-5 (A-2.1, A-2.3, A-2.7) — the migration.** Additive: `process_boots` (boot id primary key; build sha nullable with a 40-hex check; pid; process start; kind; recorded at) and `writer_boot_id uuid` (nullable, no default) on every population table. `lock_timeout` set, refusing on timeout. Post-conditions RAISE unless every listed table has the column. The rollback sibling is tracked in git (`git add -f`) and listed in the MANIFEST.
- **P-5a (A-2.7) — DONE at Step 2:** the exporter is by name and whole-row; no exporter edit, no stored checksum invalidated (A-2.7). P-5 to P-7 no longer wait on it.
- **P-6 (A-1.3, A-2.2, A-2.6) — writers stamp.** Every insert into a population table states `writer_boot_id`. The stamp is always the process boot id; a missing build shows on the boot row, and the trade, VTS and archive lanes never refuse (§0 item 5). The archive batch writer stamps at row build, not at flush (#1078 read first). `xstock_spot_ohlc_1m` is named unstamped: its writer is #707's database function (§0 item 6). The cold rotator's copy list and its warm-equals-cold proof both gain the column (`b75-cold-rotator.ts:303-314,329-343`). **The per-table writer list is A-2.8** (Langston's condition; added at Step 3, before the Step-4 dispatch). The `process_boots` writer itself is P-6a (`05dd39c95`): it had no writer at all until then.
- **P-7 (A-2.3)** — the study lookup: `writer_boot(uuid)`, a function rather than per-table views (§0 item 7).
- **P-8 (A-3.1, A-3.4, A-3.5) — counters per boot.** One segment file per boot (`{keySchema, buildSha, bootId, segmentStartedAt, savedAt, counts}`). Frozen segments are folded once at load into an in-memory base, normalised per segment (orphan-key discard, blank merge, legacy-key move); the cumulative view is base plus live segment, memory-only on every request, re-folded by the timer when the folder changes. A same-schema old file folds; a different-schema file is quarantined and kept, and contributes **neither counts nor `segmentStartedAt`** (C-1). `_startedAt` is the earliest `segmentStartedAt` across the folded, non-quarantined set, carried forward by every fold. Frozen files of one build are merged once their `savedAt` is older than `kill_timeout` plus a margin, so the folder stays bounded; **the merge is keyed by `(buildSha, bootId)` and keeps one row per key inside the merged file — it never sums across boots**, so which build produced which counts survives the merge (C-2; R-5 reads it).
- **P-8a (A-3.2, A-3.3) — the flush.** One synchronous `flushCounterCheckpoints()` immediately before `process.exit(0)` and before `process.exit(1)` in the catch. Neither tracker is imported by `index.ts` today (the active funnel loads through the dynamic import of `rtb-refresh-service` at `:1770`, guard-eval through `routes.ts`), and a dynamic import at shutdown would add an `await`. So each tracker registers its synchronous flush, at its own load, in a small registry module that `index.ts` imports statically; the shutdown calls the registry. Load order does not change, and a tracker that never loaded has nothing to flush. **The call never throws:** each flush is caught, logged with its error, and never rethrown, so a failed write cannot stop `process.exit(0)` and leave the process hanging to SIGKILL. It does not touch `SHUTDOWN_STEP_BUDGET_MS` (#707's table).
- **P-9 (A-2.1, R-4, R-6)** — the Step-7 NULL read per table, with the positive control. Each table's write-time column is confirmed reliable first (R-6), since it is the read's own discriminator.
- **P-10 (§4, §5, §0a)** — the three System Impact Map gaps and the corrected shutdown line (§0a); `SYSTEM_IMPACT_MAP.md:559` corrected to whatever R-2 finds (either that line or the reading of PM2's fork behaviour is wrong); the System Manual class table, plus the two counters saved per boot (after rows 106 and 99c serve). The System Impact Map gets `process_boots` and the identity module as components, and S22's row is updated.
- **P-11 (§6)** — the decision-path grep for the new names at the Step-4 ref.
- **P-12 (A-1.1, A-2.1, A-3.5) — tests, each written before it runs:**
  - the define-versus-file test;
  - an import test with the define absent;
  - a malformed-define test per posture;
  - a per-writer stamp test;
  - the population-list agreement test;
  - the old-format reload test;
  - a two-boot segment test that also asserts `_startedAt` is the first boot's start;
  - a fold test: a same-schema old file folds through the orphan-key, blank-merge and legacy-key steps; a different-schema file is quarantined, not summed, and its older start time does not move `_startedAt`;
  - a merge test: after a merge, one row per `(buildSha, bootId)` remains and the cumulative is unchanged;
  - a script-identity test: a dirty checkout is recorded and the exact-archive reader refuses;
  - a route test showing no disk read on a request;
  - a shutdown test where the flush throws and the process still exits;
  - a cold-rotator test that the boot reference is copied and that the proof fails when it differs;
  - a late-flush test (an old boot's file updated after the new boot reads);
  - a shutdown test that records a count after the ring flush starts and finds it saved.

**Order:** P-1 to P-8 can be built offline, P-5a being done. The two OBJ-4 counters wait for rows 106 and 99c to serve, and P-2's xStock half waits for #707 to serve.

**Window row:** filed in this commit in `DEPLOY_WINDOWS.jsonl` (`B-MEASUREMENT-BUILD-STAMP`): open until this batch's own release, then the first post-release rows (R-4) and one planned restart (R-5). Restarts are welcome during it.

---

## 12. In plain terms

The audit found that the check the deploy tool uses to confirm the new code is running cannot fail when the old code is still running. Both read the same file on disk. Reading the build from the running program, which this batch was already going to do, fixes that with no change to the deploy tool.

It also found two places the scope was wrong. The final save of the counters has to happen at the very last moment before the program exits, because work keeps arriving until then. And the archive jobs that run from the nightly schedule need their own way to name their build. The plan stores the build once per program run and gives each saved row only a short reference to it, so new rows grow by a few bytes instead of about forty, and there is one place where the build is recorded. Langston's review added that the monthly archive copy has to carry the new reference too, and that the counters' "since" time must keep its original start across restarts.
