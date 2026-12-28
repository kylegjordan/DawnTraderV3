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
   NOW (proposed; Langston rules): each record gains one column, `writer_boot_id uuid`. A new table, `process_boots`, holds one row per process: boot id, build sha, pid, process start and kind.
   REASON: the build is a property of the process, not of the row. Storing it on every row costs about 41 more bytes per row, about 9.4 GB more at the catalog's row counts (A-2.3), and it makes a second copy of a value that could disagree with the first.
3. **Out-of-process scripts need their own identity (OBJ-1).**
   PREVIOUSLY STATED (scope r1): the module's `buildSha` comes from the build-time define, and the exact-archive reader "moves onto OBJ-1, refuse at the call kept."
   NOW: the define exists only inside the built server bundle. Every writer of exact-archive evidence runs as a `tsx` script from cron (A-1.3), where the define is undefined. So the module gets a second, explicit entry for scripts (P-3), and the exact-archive reader moves to that entry, not to the define.
   REASON: moved as scoped, the exact-archive writer would refuse on every run.
4. **No number moved.** The scope's census counts (nine build readers, seven boot-id minting styles) were re-read at `2ad3a8289` and stand. One correction to the count of boot ids is in A-1.4.

---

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
- **The normal window between build end and restart.** Per-call readers mislabel during the migrate step. The deploy log stamps `build end`, `db:migrate end (Nms)` and `pm2 restart`, so this window can be measured (R-1).

**Reach, not yet measured:** how many aborted-after-build deploys exist in the record, and how long the normal window is (R-1). OBJ-1's change fixes the liveness half with no edit to the deploy tool: once liveness reads the define, a stale process reports its own sha and the check can fail.

**Disposition of the deploy-tool half (`DEPLOYED_SHA` from `HEAD` after an abort):** a scheduled review at R-1 (disposition 4). If R-1 finds any aborted-after-build deploy, it goes to PM as a proposal for Kyle's list, naming the deploy tool's owner. This batch does not edit `dt-deploy.sh`.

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
- The cold rotator copying the warm row's sha is correct: the evidence names the build that produced the data, not the build that moved it. It stays as is (disposition 1).
- A script that starts before a deploy and calls the reader after the build reads the new file while running old code. The plan reads the identity **once, at script start** (P-3). That still mislabels a script started between the reset and the end of the build; this is stated as a residual (§8).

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

- Across the population's catalogued rows (about 228 M, a lower bound), two text-plus-uuid columns cost about 57 bytes per row, **about 13.0 GB**. One uuid costs 16 bytes per row, **about 3.6 GB**. The catalog's known total is 113.6 GB.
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
- **No trade write may fail because of identity.** On the trade, VTS and archive lanes a missing identity writes NULL and raises a self-clearing alert. It never refuses the write. The refusing posture stays only where it already exists (cost capture, exact evidence, bar availability), on columns that already demand a valid build.
- **No database constraint enforces the stamp on new rows.** A `CHECK ... NOT VALID` would also refuse any UPDATE of an old, unstamped row, and the trade tables are updated in place (`active_open_positions` every tick). The stamp is written on INSERT only. The P-9 read and a per-writer test are the enforcement.

### A-2.7 Adding the column to large partitioned tables

- Adding a nullable column with no default is a catalog-only change in PostgreSQL 17 (no table rewrite). It still takes a brief exclusive lock on the parent and every partition, which waits behind live writers.
- The migration sets `lock_timeout` and refuses loudly on timeout, rather than queueing live writes behind it (P-5).
- **UNAUDITED — the B75 exact-archive lane checksums whole rows.** A new column changes the row shape of partitions not yet archived. Whether the exporter's column list and checksum are by name or by position is not read yet. P-5a reads it before the migration is written, and its result folds into this document before Step 3.

---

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

**The plan uses one file per boot** (P-8): each process writes only its own segment file. The cumulative view is the current in-memory segment plus the frozen segment files, re-read on request. A late flush from an old process lands in its own file and is picked up by the next read. This is safe whether or not the processes overlap.

### A-3.5 Old format and the discard path

- Both reloads discard the file on a schema mismatch (active funnel `:329`, "DISCARDING; fresh window").
- Rows 99b and 99c read these funnels. The new reader must move an old-format file into a `pre-stamp` segment, never discard it (P-8, and the reload test written before it runs).

---

## 4. OBJ-4 — counters held only in memory

The open windows at `e4ba3362f` (19, folded last-wins) and the System Impact Map's shared-state registry (S1-S32, `SYSTEM_IMPACT_MAP.md:159-187`) give this list. Each counter is traced to the reader that reads it.

| counter | where | read by | class | disposition |
|---|---|---|---|---|
| `provenanceDrops` | `services/data-archive/signal-eval-archiver.ts:317-327` (row 106: on the branch, Step 6 held, not deployed) | row 106's window (a snapshot before planned restarts) | accumulating-with-snapshot | save per boot, after row 106 serves |
| `_refusals` | `services/ohlc-bars.ts:54,93-117` (row 99c: on the branch, Step 6 held, not deployed) | row 99c's window (7 days on one build) | accumulating-with-snapshot | save per boot, after row 99c serves |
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

- A script that starts between a deploy's reset and the end of its build reads the new identity while running old code (A-1.3).
- Counts on a non-graceful exit are lost, as today (A-3.3).
- Rows written before the release stay NULL and read as unstamped. No backfill guesses a build.
- A database function that writes a population table (the bar flush) is stamped through the caller's parameter only if P-6 passes it. If it cannot, that table is named in the completion report as unstamped.

---

## 9. Staging reads (numbered; each runs when PM's sequence allows, with the pool state recorded at start and end)

- **R-1** The deploy log: the interval from `build end` to the end of `pm2 restart`, per deploy over the record; and every deploy that logged `build end` but no `pm2 restart` (an abort after the build). Population: every `dt-deploy` run in the log. Positive control: a known completed deploy (`cb572666b`, Dec 27 09:12Z) shows all three lines.
- **R-2** The PM2 log around three restarts: the old pid's last line (`Graceful shutdown complete` or the failed-step line) against the new pid's first boot line. An overlap is any new-pid line before the old pid's last line.
- **R-3** The installed root and `deploy` crontabs, compared line by line with the four scripts' header comments (A-1.3).
- **R-4** After the release: for each population table, rows written after the release with `writer_boot_id IS NULL`, and the count with it set. PASS: zero NULLs. Positive control: a row written before the release reads NULL.
- **R-5** After the release and one planned restart: the segment files of both trackers. PASS: two segment files with different boot ids, and the route's cumulative equals their sum.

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

`REVIEWER r2: object (this document, code at 36ed31a34, which differs from 2ad3a8289 by one unrelated analysis script) · seven claims checked against the code · hits: (a) the liveness compare is at dt-deploy.sh:566, not :563, and the false pass needs a zero-exit restart with an old process still on the port; (b) the Kraken diagnostics reader reads at load, not at first use; (c) three server/scripts artifact reads and three scripts/ reads of dist/BUILD_SHA were not named; (d) the backfill script named in A-2.5 no longer exists, and the scripts named only update or delete; (e) two more process.exit sites and swallowed write errors bear on the flush · re-derived y (dt-deploy.sh:563-566, index.ts:986-989, db-migrate.ts:240-256 read at the ref) · what I changed: A-1.1 table and its artifact-check note, A-1.2, A-2.5 rewritten, A-3.3, P-8a, §4 locations, §6.`

---

## 11. THE PLAN

Each item points at the finding it comes from.

- **P-1 (A-1.1, A-1.2) — the identity module.** `server/core/process-identity.ts`, exporting `buildSha` (from the define, validated as 40 lowercase hex, else null), `bootId` (one `randomUUID()` per process), `pid`, `processStartedAt`, and `requireBuildSha(writer)`. It never throws at import.
- **P-2 (A-1.4) — one boot id.** `CRYPTO_RECORDER_BOOT_ID` becomes the module's `bootId`, so `crypto_recorder_boots.boot_id` joins `process_boots`. `XSTOCK_BAR_WRITER_BOOT_ID` does the same **after #707 serves**. The book-ring boot and the alert file lock keep their own identities.
- **P-3 (A-1.3) — the script entry.** `scriptIdentity(name)`: the build is read **once at script start** from `dist/BUILD_SHA` (the artifact the cron runs beside); it writes a `process_boots` row of kind `script:<name>`. `readExactArchiveBuildSha` moves onto it and keeps refusing on a bad value. The cold rotator's copy stays.
- **P-4 (A-1.1) — readers move.** Each of the nine readers moves onto P-1 or P-3, keeping its own posture (the scope's §2 table). The liveness route and the level-basis writer stop reading the file on every call. The artifact checks named in the scope stay.
- **P-5 (A-2.1, A-2.3, A-2.7) — the migration.** Additive: `process_boots` (boot id primary key; build sha nullable with a 40-hex check; pid; process start; kind; recorded at) and `writer_boot_id uuid` (nullable, no default) on every population table. `lock_timeout` set, refusing on timeout. Post-conditions RAISE unless every listed table has the column. The rollback sibling is tracked in git (`git add -f`) and listed in the MANIFEST.
- **P-5a (A-2.7, UNAUDITED until read)** — read the B75 exporter's column handling and checksum before P-5 is written; fold the result here.
- **P-6 (A-2.2, A-2.6) — writers stamp.** Every insert into a population table states `writer_boot_id`. On the trade, VTS and archive lanes a missing identity writes NULL and raises a self-clearing alert; it never refuses. The archive batch writer stamps at row build, not at flush (#1078 read first). The bar flush function gains a parameter if it can, else that table is named as unstamped.
- **P-7 (A-2.3)** — a view joining each population table's `writer_boot_id` to `process_boots`, for study queries.
- **P-8 (A-3.1, A-3.4, A-3.5) — counters per boot.** One segment file per boot (`{buildSha, bootId, segmentStartedAt, savedAt, counts}`). The cumulative view is the in-memory segment plus the frozen files, re-read on request. `_startedAt` is kept, so the pause-and-resume window and #373's reads are unchanged. An old-format file moves into a `pre-stamp` segment and is never discarded. Frozen files of one build are merged once their `savedAt` is older than `kill_timeout` plus a margin, so the folder stays bounded.
- **P-8a (A-3.2, A-3.3) — the flush.** One synchronous `flushCounterCheckpoints()` immediately before `process.exit(0)` and before `process.exit(1)` in the catch. Neither tracker is imported by `index.ts` today (the active funnel loads through the dynamic import of `rtb-refresh-service` at `:1770`, guard-eval through `routes.ts`), and a dynamic import at shutdown would add an `await`. So each tracker registers its synchronous flush, at its own load, in a small registry module that `index.ts` imports statically; the shutdown calls the registry. Load order does not change, and a tracker that never loaded has nothing to flush. A failed write is logged loudly, not swallowed. It does not touch `SHUTDOWN_STEP_BUDGET_MS` (#707's table).
- **P-9 (A-2.1, R-4)** — the Step-7 NULL read per table, with the positive control.
- **P-10 (§4, §5)** — the System Manual class table, plus the two counters saved per boot (after rows 106 and 99c serve). The System Impact Map gets `process_boots` and the identity module as components, and S22's row is updated.
- **P-11 (§6)** — the decision-path grep for the new names at the Step-4 ref.
- **P-12 (A-1.1, A-2.1, A-3.5) — tests, each written before it runs:**
  - the define-versus-file test;
  - an import test with the define absent;
  - a malformed-define test per posture;
  - a per-writer stamp test;
  - the population-list agreement test;
  - the old-format reload test;
  - a two-boot segment test;
  - a late-flush test (an old boot's file updated after the new boot reads);
  - a shutdown test that records a count after the ring flush starts and finds it saved.

**Order:** P-1 to P-4 and P-8 can be built now, offline. P-5 to P-7 wait for P-5a. The two OBJ-4 counters wait for rows 106 and 99c to serve, and P-2's xStock half waits for #707 to serve.

**Window row:** filed in this commit in `DEPLOY_WINDOWS.jsonl` (`B-MEASUREMENT-BUILD-STAMP`): open until this batch's own release, then the first post-release rows (R-4) and one planned restart (R-5). Restarts are welcome during it.

---

## 12. In plain terms

The audit found that the check the deploy tool uses to confirm the new code is running cannot fail when the old code is still running. Both read the same file on disk. Reading the build from the running program, which this batch was already going to do, fixes that with no change to the deploy tool.

It also found two places the scope was wrong. The final save of the counters has to happen at the very last moment before the program exits, because work keeps arriving until then. And the archive jobs that run from the nightly schedule need their own way to name their build. The plan stores the build once per program run instead of on every row, which saves roughly 9 GB and leaves one place where the build is recorded.
