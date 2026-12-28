# B-MEASUREMENT-BUILD-STAMP — SCOPE (Step 1)

change-class: architecture

- **Owner:** NEW Claude (CC-B). **Reviewer:** Langston.
- **Decision:** KD-284 item (2), Kyle Dec 28, about 10:52Z: *"records carry their build, counts survive a restart."* Langston's two-batch ruling `1587058268054880347`. Slot check `1-system-manual/pm/slot-checks/20261228T104326Z_CC-B_new-batch-stamp-every-measured-record-wi.md`.
- **Placement:** MASTER_PLAN §2 NEW item 5i, right after item 5h (the #707 bar fix), ahead of rows 2a0i, 2a1 and 51c. Sprint plan stage-0 row 5h4.
- **Posture:** offline until a release carries it. It stays out of the #707 release and clear of increment D's window. Nothing deploys before Jan 6 21:17Z (KD-273).
- **Ref read:** `origin/migration/aws-supabase` at `88dec28ba`, Dec 28 about 16:10Z.
- **Board card:** `PVTI_lAHODmulEM4BfQP4zhV3p_0` (Scope).
- **r1 (this text) folds Langston's Step-1 review `1587141201176297536`** (CHANGES-NEEDED, three items, then PROCEED to Step 2): (1) OBJ-1's failure posture is per reader, not "refuse" for all nine; (2) OBJ-1's census PROOF carves out artifact checks by name; (3) every OBJ-1 reader has a §4 row. Also OBJ-2's population is anchored to the record's role, and OBJ-3 names the shutdown step its flush joins. r0 was `e4d923647`.

## 1. What this batch is for

Today an app restart does one of three things to a measurement:
- it **loses** it (counters held only in memory);
- it **pools** it across two builds without saying so (the two checkpoint files carry no build); or
- it **leaves a record that cannot say which build wrote it** (no build column on the trade, VTS or signal-archive tables).

After this batch:
- every measured record names the build and the process that wrote it;
- every counter an observation reads is saved per build, so a restart **splits** a sample into two labelled parts instead of losing or mixing it;
- the instruments a restart genuinely ends are declared as such, and nothing pretends to rescue them.

**It is NOT a licence to restart into any window.** Langston's ruling (`1587058268054880347`) holds: build-stamping turns a restart from "void" into "split" **only for per-event quantities**. A read that needs two snapshots in one process lifetime (EXIT-TICKER: same pid and `startedAtMs`, 1,000 samples each) cannot be reconstructed by any stamp. Nor can a tally that the clean shutdown itself writes (XSTOCK-INTAKE's D3). The deploy tool's refusal for those windows belongs to Infra's `B-DEPLOY-WINDOW-DEPENDENCIES` (KD-284 item 3). This batch supplies the per-instrument class that its rows cite.

## 2. Numbered objectives

Each objective carries a PROOF line written now, before any data: the instrument, where it runs, PASS and FAIL.

**OBJ-1 — One process identity, read once, bound to the running code.**
- **What:** a single module exports `buildSha`, `bootId`, `pid` and `processStartedAt`:
  - `buildSha` comes from the build-time define `__DAWNTRADER_BUILD_SHA__` (`scripts/build-server.mjs:14`), validated as 40 lowercase hex. **The module never refuses at import.** An absent define (under `tsx` and vitest it is undefined), `'unknown'` (the build's default by design, `build-server.mjs:5,10`: *"A source-only build can serve normally, with the exact-build recorder disabled"*) or a malformed value makes `buildSha` **null**. A module that refused at import would take down the server and every test that transitively imports a reader, and would kill the liveness route `dt-deploy` asserts against.
  - **The posture is per reader, and each keeps the one it was built with** (the table below, from each site's own words at the ref). Writers of constraint-bearing evidence columns (NOT NULL or a 40-hex CHECK) call `requireBuildSha(<writer>)`, which refuses that writer and raises its self-clearing alert, the pattern `cost-environment-writer.ts:31` already uses. Liveness, diagnostics and the reconnect host read the nullable value and report null, honestly.
  - `bootId` is one id per process.

  | reader (at `88dec28ba`) | what it does today on a missing or bad build | column it feeds | posture after |
  |---|---|---|---|
  | `server/routes/calibration.ts:26-31` | null fallback (define absent or malformed) | none (response field) | honest null |
  | `server/exchanges/kraken/obj5-reconnect-host.ts:15-20` | bare `return` (no identity) | none (reconnect host record) | honest null |
  | `server/routes/health.ts:42-49` | null: *"absent file → null, honest"* | none (liveness `buildSha`) | honest null; never refuses |
  | `server/services/level-basis-funnel-writer.ts:27-29` | null | `level-basis-funnel.jsonl` `lifetime.buildSha` (file) | honest null |
  | `server/services/market-data/kraken-price-source-diagnostics.ts:72-75` | null | none (diagnostics) | honest null |
  | `server/services/passive-archive/crypto-recorder-boot-record.ts:96,118` | null: *"never invented"* (via `cost-environment-writer.readBuildSha`) | `crypto_recorder_boots.build_sha`, nullable (`2026-12-23-b-recorder-boot-set.sql:37`) | honest null |
  | `server/services/passive-archive/xstock-bar-availability.ts:86-97` | throws at import in production; `'non-production'` otherwise | `writer_build_sha` NOT NULL `<> ''` (observation) and 40-hex CHECK (handoff) (`2026-10-15-b-…-observation.sql:13,28`, `2026-10-15-c-…-handoff.sql:10`) | refuse; the `'non-production'` placeholder is a Step-2 disposition, and this file changes only after #707 serves |
  | `server/services/data-archive/exact-archive-evidence.ts:71` | throws on call | `producing_build_sha` 40-hex CHECK (`…-observation.sql:79`) | refuse at the call |
  | `server/services/cost-environment-writer.ts:217-226` | the writer refuses to start and raises an alert | `cost_environment_snapshots.build_sha` NOT NULL 40-hex (`2026-12-03-b-cost-env-capture.sql:64,87`) | refuse at writer start |
- **Census today:** there is no shared helper. Nine readers each read the build sha their own way:
  - two from the define (`calibration.ts:28-34`, `obj5-reconnect-host.ts:15-20`);
  - seven from the file `dist/BUILD_SHA`: `health.ts:46-49` per request, `level-basis-funnel-writer.ts:27-29`, `kraken-price-source-diagnostics.ts:72-75`, `xstock-bar-availability.ts:86-88`, `cost-environment-writer.ts:217-226`, `exact-archive-evidence.ts:71`, `crypto-recorder-boot-record.ts:118`.
  - Process identity is minted at least seven separate ways (two boot-id constants, a book-ring boot id, `pid:timeOrigin`, `{pid,startedAt}`, pid plus process start, OS boot id plus start ticks).
- **The change:** each reader moves onto the module. Existing columns keep their names and meaning; only their source changes. Step 2 dispositions each reader.
- **Why the define and not the file:** the file is written by the build, and the build runs before the restart (`dt-deploy.sh` "build begin" before "pm2 restart"). A per-request file read therefore reports the build on disk, not the build the process runs. The liveness route's own stated intent (B-DEPLOY-LOCK `354ace0ca`, comment at `health.ts:38-41`) is *"the RUNNING build's identity, so a deploy's post-condition can assert the process serving this response is the code I just deployed."*
  - **Hypothesis, reach not yet tested:** whether any real interval exists in which the old process answers the liveness route after the new build is on disk. `pm2 restart` returns after the restart, which may close it. Step 2 measures the interval from the deploy log before this is called a defect.
- **PROOF:**
  - A unit test runs the module with a define that differs from a planted `dist/BUILD_SHA`. PASS: it reports the define. FAIL: it reports the file.
  - A census at the Step-4 ref shows zero direct `dist/BUILD_SHA` reads in `server/` outside the module, **except the artifact checks, named:** `scripts/dt-deploy.sh`, `server/scripts/b-cron-missed-catchup-harness.ts:49`, `server/scripts/b-xstock-bar-availability-capacity-gate.ts:435` and `server/scripts/b-xstock-bar-availability-verdict-runner.ts:457,620`. They interrogate the built artifact, not the running process, so they stay (the last two are #707-owned code this batch does not touch).
  - A malformed-define test per posture. PASS: an honest-null reader reports null and keeps serving; a refusing writer refuses and raises its alert. FAIL: a honest-null reader refuses, or a refusing writer starts.
  - An import test with the define absent (the `tsx` and vitest case). PASS: the module and every honest-null reader import cleanly. FAIL: an import throws.

**OBJ-2 — Every measured record names its build and its process.**
- **Population, anchored to the record's role (Langston `1587141201176297536`):** every record from which a measurement can be derived — the trade, VTS, signal-archive and archive-evidence lanes, and any other table or file of that kind the census finds. An open `DEPLOY_WINDOWS` row, a calibration study or the row-100 learning record reading a table is **evidence that it qualifies, never the boundary**: the migration is the expensive part to repeat, and a table no window reads today may be read by one in March.
- **The Step-2 census states:** its as-of time and ref, the corpora searched, the `DEPLOY_WINDOWS` fold it used (last-wins, amends included) and a positive control. Its load-bearing leg is an absence (a measurement record with no build column), so the control must show the search finding a table that does carry one.
- **Known now, with a stamp already:** `crypto_recorder_boots`, `cost_environment_snapshots`, the xStock bar-availability tables (`writer_build_sha`), `data_archive_exact_evidence` (`producing_build_sha`), `calibration_epoch_boundaries` (`deploy_sha`), and `level-basis-funnel.jsonl` (`lifetime.buildSha`).
- **Known now, with no build column:** the trade, VTS and signal-archive tables. A search of `server`, `shared`, `drizzle` and `scripts` for every build-sha spelling found none.
- **The change:** each record in the population gains `writer_build_sha` and `writer_boot_id`, written from OBJ-1's module and NOT NULL on new rows. Old rows stay NULL and read as **unstamped**. No backfill guesses a build.
- **PROOF:**
  - A per-table writer test. PASS: a new row carries the module's values. FAIL: NULL or a different source.
  - A Step-7 read of the first rows after the release. PASS: every new row is stamped with the deployed sha. FAIL: any NULL on a post-release row.
  - Positive control: a pre-release row reads NULL, which shows the reader can see the difference.

**OBJ-3 — The two checkpointed counter sets split per build, keep the continuing window, and stop losing the last minute.**
- **What exists:** S22 (`active-funnel-tracker.ts`, `logs/active-funnel-checkpoint.json`) and the guard-eval tracker (`logs/guard-eval-checkpoint.json`) write every 60 s and reload at boot.
- **Gaps today, from the code:**
  - The file holds no build or process field (`active-funnel-tracker.ts:367`), so counts from two builds are summed silently.
  - **There is no flush at shutdown.** `_writeCheckpoint` has one caller each, the 60 s timer (`:371`; `guard-eval-tracker.ts:169`), and `SIGTERM` (`server/index.ts:1832`) does not reach it. So every restart drops up to 60 s of counts.
  - A schema change **discards** the whole file (`:329`, "DISCARDING; fresh window").
- **The change:**
  - Each file gains per-build segments `{buildSha, bootId, segmentStartedAt, savedAt, counts}`. A boot under a new boot id freezes the old segment and opens a new one.
  - The cumulative view the endpoints return today is kept, so no current reader changes meaning. Segments are added beside it.
  - A flush runs at graceful shutdown. **It joins the synchronous step `synchronousStopsAndTrailingStates`** (`server/index.ts:1787-1798` at `88dec28ba`, beside `persistTrailingStates()` at `:1793`), which runs after `rtbRefreshService.stop()`, the aggregator flush, `centralClock.stop()`, `priceCache.shutdown()` and `systemHealth.stop()`. It takes no row in `SHUTDOWN_STEP_BUDGET_MS` (that table is in #707's file, which this batch does not touch). The flush is synchronous, like its neighbour.
  - **What the flush does not save, stated:** (a) a count recorded after the flush and before `process.exit`, by a cycle already in flight when the clock stopped; whether any such cycle can be in flight there is measured at Step 2; (b) the last 60 s on any exit that is not graceful (a crash, an OOM kill, a failed earlier shutdown step, whose catch path skips this step), as today.
  - The format change carries the existing counts into a labelled `pre-stamp` segment. **It must not take the discard path**, because rows 99b and 99c read these funnels.
- **Kyle's original intent is kept (see §4):** *"a restart should PAUSE+RESUME the suppression window, not reset it."*
- **PROOF:**
  - Reload test from an old-format file. PASS: the counts arrive in `pre-stamp` and the totals are unchanged. FAIL: discarded or altered.
  - Two-boot test. PASS: segment A frozen, segment B open, cumulative = A + B. FAIL: pooled without segments, or reset.
  - Shutdown test. PASS: counts recorded before the shutdown step runs survive a graceful `SIGTERM`. FAIL: lost. **The PASS is narrower than "the last 60 s survive":** it excludes (a) and (b) above, and the report says so.
  - The incompatible-payload test (Langston's KD-283 condition): the expected output is written in the test **before** it runs.

**OBJ-4 — Counters an open window reads that are held only in memory are saved per build, or declared single-process.**
- **Known now:**
  - `provenanceDrops` (`signal-eval-archiver.ts:317-327`, row 106, my code, not yet deployed; its window asks for a snapshot before planned restarts);
  - `_refusals` (`ohlc-bars.ts:54,93-117`, row 99c, my code, not yet deployed);
  - the RTB promotion line counts (stdout only, row 9j);
  - `restRtt` (`rest-rtt-telemetry.ts:97-98`, EXIT-TICKER).
- **Step 2:** the full list comes from `DEPLOY_WINDOWS.jsonl` folded last-wins and the System Impact Map shared-state registry (S1-S32).
- **The change:** each counter is snapshotted per build into one durable store, or declared single-process with the reason. **Every counter saved is traced to a named reader** (the route and the window that read it). A counter with no reader is not saved; that is BLOCKER-10 in Langston's terms.
- **Order:** rows 106 and 99c serve first. This batch changes their counters after they ship, so their reviewed Step-4 diffs are not reopened.
- **PROOF:** a table in the pre-audit with one row per counter: reader, class and disposition. Then a two-boot test per saved counter (PASS: two segments, nothing lost).

**OBJ-5 — Every instrument an open window reads is classed, and the class is written down where the deploy tool's owner can cite it.**
- **The classes:** `per-event` · `accumulating-with-snapshot` · `single-process` (Langston `1587058268054880347`).
- **Where:** a table in the System Manual (the restart semantics of measurements), with one row per instrument named in an open window.
- **Single-process instruments are listed as NOT rescued.** EXIT-TICKER's run-continuity read and XSTOCK-INTAKE's shutdown tally are the known two.
- **Ownership:** the window-kind field on `DEPLOY_WINDOWS` rows and the deploy tool's check are Infra's (`B-DEPLOY-WINDOW-DEPENDENCIES`). This batch edits no row but its own windows' rows and does not touch `scripts/obs-windows.py`.
- **PROOF:** the table exists at the close ref, and every open window's instruments appear in it. A window instrument missing from it fails the objective.

**OBJ-6 — The release posture is declared and kept.**
- Step 2 declares the change `outcome-neutral` or `epoch-resetting`, naming streams and cells (KD-207 r4, the rows 99 and 121 rule). The expectation, to be proven at Step 2, is outcome-neutral: identity columns and segmented counters change no decision the SQE, the RTB pool, sizing or exits make.
- The migration adds nullable columns only. It is additive, with a rollback sibling tracked in git and a MANIFEST entry.
- **PROOF:** the declaration in the pre-audit, and the migration's own post-condition checks. Step 6 names every open window (D-3 practice).

## 3. Out of scope

- The window dependency list, the window kind on `DEPLOY_WINDOWS` rows, and the deploy tool's intersection check: Infra's `B-DEPLOY-WINDOW-DEPENDENCIES` (KD-284 item 3).
- Twice-weekly release times (KD-284 item 4).
- Any backfill of old rows.
- Any calibration value, threshold, gate, score or index. `edge-finding-method` was checked against this scope: **not applicable**, because no trading number changes (OBJ-6). This is not a study, so `STUDY_FRAMEWORK` does not apply either.

## 4. Provenance read (Step 1.b)

**Corpora searched:** `history.mjs` per file at the ref; `git log -S` on the symbols named below; `RUNNING_ISSUES.md` by file name (via `history.mjs`); the System Manual and the System Impact Map by symbol. At Step 1, `BATCH_CATALOG.md` and the completion reports were reached only through `history.mjs`'s per-batch document list, not searched directly; the direct search by file and symbol name was done at Step 2 and is recorded in the pre-audit §0a (source 5). I did not search `bridge/canonical/`: every component here postdates the governance change (the earliest is 2026-06-21).

| component | tier | introducing commit (verbatim subject, ref) | intent | disposition |
|---|---|---|---|---|
| `guard-eval-tracker.ts` checkpoint | 1 | `a2a870da9` 2026-06-21 *"reorg-B2.2 OBJ-A: guard-eval-tracker PERSISTENCE (checkpoint+reload) — survives restarts"*. Body: *"Kyle 2026-06-21: a restart should PAUSE+RESUME the suppression window, not reset it; Langston: crash/OOM/reboot-proof."* | restarts must not reset the window | **(2) relevant, needs updating:** keep pause-and-resume, add per-build segments and the shutdown flush |
| `active-funnel-tracker.ts` S22 checkpoint | 1 | `08508d517` 2026-07-07 *"P19-B8.4 Part-2a: S21 active-funnel accumulator + funnel endpoint + shared envelope + client dormant-row wiring"*. Body: *"durable (mode,assetClass)-keyed accumulator mirroring guard-eval-tracker (atomic tmp+rename checkpoint, keySchema discard-loud-log, _startedAt restore, 60s unref timer)"* | the same durability for the active funnel | **(2)**, as above; the discard-on-schema path must not fire on this batch's own format change |
| liveness `buildSha` (`health.ts`) | 1 | `354ace0ca` 2026-08-05 *"B-DEPLOY-LOCK Step-3: dt-deploy + build-identity liveness + OBJ-8 deletion (#649, #140)"*. The comment says *"the RUNNING build's identity"* | prove the serving process is the deployed code | **(2):** the source moves to the process-bound define; the reach is to be tested at Step 2 (OBJ-1) |
| `provenanceDrops` | 1 | `789a67043` 2026-12-23 *"B-PAPER-LANE-PROVENANCE Step 3: paper decision provenance, join key and drop counters (P1-P6)"* | count paper provenance drops since boot | **(2)**, after row 106 serves |
| `ohlc-bars.ts` `_refusals` | 1 | `0919b7be8` 2026-12-23 *"B-ORCH-BAR-TIME Step 3: one crypto bar converter, at the fetch, for all eight readers"* | count bar-time contract refusals | **(2)**, after row 99c serves |
| `server/routes/calibration.ts` build read | 1 (source changes; response field) | `4ead9919a` 2026-12-27 *"P19-B-FEEVIABILITY #686: place the serving learned-weights code on the shared branch (release-plan r3)"* (the first `BUILD_SHA` commit on this path at the ref, `git log -S`) | report the serving build with the learned weights, null when unknown | **(1)**, moves onto OBJ-1, honest null kept |
| `obj5-reconnect-host.ts` identity | 1 (source changes) | `cdb410191` 2026-11-29 *"B-PRICE-FEED-COVERAGE: prepare unattended OBJ-5 retention and placement"* | a process-bound host identity for the reconnect record; no identity on a bad define | **(1)**, moves onto OBJ-1, bare return kept as honest null |
| `kraken-price-source-diagnostics.ts` build read | 1 (source changes; diagnostics) | `2dbc2b568` 2026-11-26 *"B-KRAKEN-PRIMARY-KEY-RESOLUTION integrate reviewed pricing diagnostics"* | tag diagnostics with the build, null when absent | **(1)**, moves onto OBJ-1, honest null kept |
| `xstock-bar-availability.ts` `XSTOCK_BAR_WRITER_BUILD_SHA` | 1 (source changes; DB-visible: NOT NULL and 40-hex CHECK columns) | `4be3426e9` 2026-10-15 *"B-XSTOCK-BAR-AVAILABILITY Step-9: instrument graded observation"* | the graded observation's writer names its build; production refuses without one | **(2)**: moves onto OBJ-1 with the refusing posture, only after #707 serves; the `'non-production'` placeholder is dispositioned at Step 2 |
| `exact-archive-evidence.ts` `readExactArchiveBuildSha` | 1 (source changes; DB-visible: 40-hex CHECK) | `6dadbb614` 2026-10-15 *"B-XSTOCK-BAR-AVAILABILITY Step-9: close observation proof gaps"* | exact archive evidence names the producing build or refuses | **(1)**, moves onto OBJ-1, refuse at the call kept |
| `crypto-recorder-boot-record.ts` build read | 1 (source changes; DB-visible: nullable `build_sha`) | `82398cdfd` 2026-12-23 *"B-RECORDER-BOOT-SET Step 3: every crypto recorder boot writes its coin list (row 118, #1072)"* | each recorder boot records its build, null and never invented | **(1)**, moves onto OBJ-1, honest null kept |
| `level-basis-funnel-writer.ts` | 2 (the model) | `1e83a320b` 2026-11-07 *"B-PRICE-SIDE-BY-JOB 8c Step-3 …"*. Body: *"P7: /var/log/dawntrader/level-basis-funnel.jsonl, one snapshot per 15 min with the lifetime anchor"* | the existing per-snapshot lifetime anchor (pid, start, build): the closest model for OBJ-3/4 | (1); it moves onto OBJ-1's module |
| `cost-environment-writer.ts` build read | 1 (source changes; DB-visible: NOT NULL 40-hex) | `fb3ec4554` 2026-12-03 *"B-COST-ENV-CAPTURE Step 3: cost_environment_snapshots table, 5-min writer, B75 registration (KD-142)"* (System Manual `:933`; `2026-12-03-b-cost-env-capture.sql:20` *"the writer refuses to start rather than write a guessed one"*) | refuse on a bad build identity | **(1)**, moves onto OBJ-1, refuse at writer start kept |
| `server/index.ts` graceful shutdown (`synchronousStopsAndTrailingStates`, the two `process.exit` calls) | 1 (behaviour changes: a counter flush is added before each exit) | `6da0296ed` 2026-12-23 *"B-ARCHIVE-WRITER-LIFECYCLE Step 3 increment A: refuse at the bound, remove by identity, shutdown deadlines, awaited pages, aggregator final flush"* | a bounded, ordered shutdown that drains the archive writers before the process exits | **(1)**; the flush is added beside it, immediately before each exit, not into the step (pre-audit §0 item 1, A-3.2) |
| `rest-rtt-telemetry.ts` (`restRtt`) | 2 (read; classified in OBJ-4) | `59c9620e4` 2026-12-27 *"B-EXIT-TICKER-LEG-ADAPTER-SIDES OBJ-3 Step 3: REST round-trip counter and accepted ticker-age histogram (P7-P9)"*. Header: *"the frozen keep-or-fix rule … needs R, the round trip of a crypto REST ticker request"* | measure R for that rule, in memory since boot | **(1)**; listed in OBJ-4's table as in-memory since boot |
| RTB promotion line counts (`[PROMOTION_SUMMARY]`, row 9j) | 2 (read; stdout only) | the line predates the 2026-07-03 rename (the first commit on its path is `11381597e` *"P19-B-RENAME Wave-2: paper→active code-identifier renames (files/symbols/routes/events/module keys)"*); its tag `8.8.4-C.14.B` matches no commit subject, so its origin is `INFERRED-FROM-CODE`. Row 9j's counts arrive in `e940b9585` 2026-12-04 *"B-RTB-PROMOTION-RETRY-STORM Step 3: hold, classify, charge or park a refused promotion (#1136, row 9j)"*, not yet serving | one promotion summary per tick on stdout | **(1)**; OBJ-4 counts it after row 9j serves |
| `__DAWNTRADER_BUILD_SHA__` define | 2 | `cdb410191` 2026-11-29 *"B-PRICE-FEED-COVERAGE: prepare unattended OBJ-5 retention and placement"* | a process-bound build identity | (1); becomes the one source |

**Ledger check (§9.5(b-ii)):** no `RUNNING_ISSUES` entry, decision row or deletion-log row records a deliberate choice to pool checkpoints across builds or to omit a shutdown flush. `history.mjs` listed four `RUNNING_ISSUES` entries citing `active-funnel-tracker.ts` (#682, #921, #1178, #1283) and one citing `guard-eval-tracker.ts` (#373). By title, none of them is about restart or build semantics. I have seen only the titles (in `history.mjs` output); each is re-read in full at Step 2.

## 5. Architectural read (Step 1.a)

- **System Impact Map:**
  - the shared-state registry (S1-S32), where S22 is the funnel and S27, S29, S31 and S32 hold process-lifetime counters;
  - the cost-capture writer block (`:536-542`);
  - the deploy-identity block (`:4129`, `:4230-4236`).
- **System Manual:**
  - §16.5 limits (`:5878`): *"Process-lifetime … compare two readings only when the `lifetime` block (build sha, pid, process start) is identical. A deploy ends the window."* That is the per-instrument class OBJ-5 makes general.
  - The cost-capture writer (`:933`).
- **Gap flagged:** neither document holds one statement of how a restart affects a measurement. The rule lives per instrument, in §16.5 and in single window rows. OBJ-5 is that statement.
- **Shared files with other sessions:**
  - `DEPLOY_WINDOWS.jsonl` and `scripts/obs-windows.py` (Infra, KD-284 item 3);
  - `xstock-bar-availability.ts` (#707, ANALYST's batch with my code: OBJ-1 changes only where it reads the build sha, and only after #707 serves);
  - `signal-eval-archiver.ts` and `ohlc-bars.ts` (my rows 106 and 99c, after they serve).
  - I will call each in the channel before editing it.

## 6. Risks

- **The schema-change discard path (OBJ-3)** would silently wipe the funnel windows that rows 99b and 99c read. It is guarded by the reload test.
- **Trade-table columns** touch the busiest writers. They are additive and nullable for old rows. Step 2 counts every writer of each table (the close writer contract, `B-CLOSE-WRITER-COSTS`: every writer states its columns).
- **Over-advertising.** "A restart no longer voids a sample" is false for single-process instruments. OBJ-5 states this, and the completion report will repeat it.

## 7. Next

Step 2, the pre-audit and plan: the measured-record census (OBJ-2), the counter census (OBJ-4), the reach measurement for the liveness hypothesis (OBJ-1), the outcome-neutral declaration (OBJ-6) and the audit-aids run.
