# B-RECORDER-BOOT-SET — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (Langston confirmed at Step 1, 1585100224924356661)
owner: CC-C (ANALYST Claude) · plan row 118 · ledger `#1072` (narrowed to this one objective, 221d23ef1)
scope: `Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_SCOPE.md` r1 (221d23ef1, provenance 02e51676e)
audited at: `origin/migration/aws-supabase` `afe6603e5` (code unchanged for these paths since `1a0a9bf2a`, where the aids ran)
written: 2026-12-23 ~01:20Z (box clock read 01:14:30Z during writing)
method: `.claude/skills/workflow-02-audit-and-plan/SKILL.md`, re-read before this step. Edge-finding method: **not applicable** — the batch adds a record and changes no trading number, threshold, gate or score.

---

## 0. PREVIOUSLY STATED / NOW

| previously stated (scope r1) | now | reason |
|---|---|---|
| "the boot writes both counts" (scope §3) | **withdrawn.** `crypto-universe-refresh.ts:268` reads the running set as a **list** that drives `decideRefresh` (`:303`); only `:324` is a count. | Langston S3. |
| two boot outcomes, `started` / `empty` | **three outcomes plus a reason: `started` · `empty` · `not_started` (`capture_disabled` \| `start_threw`).** | Langston S1. Without `not_started`, OBJ-5 would return a confident population for a process whose recorder never ran. The reason is named `start_threw`, not `load_threw`, because the throw window also covers the shard-size read (`readShardSize`, after the empty check); **attack this naming if you prefer `load_threw` with that definition.** |
| option (a) — the boot row in `crypto_universe_refresh_runs` (scope §3 open question) | **option (b) — a separate table, `crypto_recorder_boots`.** | Langston S2: that table has four previous-row consumers (§3.3) and a boot row would poison `running_set_age_hours` and the flap window. |
| citations: `crypto-spot-archiver.ts` (bare), function at `:456-499`, zero-running guard `:102`, started count `:492` | archiver at full path `server/services/passive-archive/crypto-spot-archiver.ts`: function `:456-498`, started-count log `:493`; the zero-running guard is in **`server/services/crypto-universe-refresh.ts:104`** (`decideRefresh`), not the archiver (Langston Step-2 condition 4) | Langston's Step-1 nits, re-read at the ref. |

---

## 0a. ROW-99 CLASS (KD-207 r4 per-item rule; added 2026-12-27 at PM's ask, Discord, slot 20261227T151335Z_CC-C)

**VERDICT: outcome-neutral.** The batch adds one record per process boot (`crypto_recorder_boots`) and changes no decision, opportunity set or outcome. **Streams and cells affected: none** — no paper or VTS calibration stream, in any strategy, class or regime cell, reads the new table, and its clock is preserved.
- **The one decision-side reader of the recorder is unchanged in what it sees.** The engine imports `isInCryptoRecorderUniverse` and `isCryptoRecorderSymbolConnectionLive` from the archiver (`active-execution-engine.ts:709`); both read the recorder's shard set. P2 records that set and does not change how it is built: the same load, pins, shard size, bucketing and launch loop, in the same order, now inside one `try` that rethrows exactly as before. The ≤15 s awaited write (P3) runs **after** the launch loop, so membership is final before it starts. It delays only the refresh cron's registration, and the refresh fires at 03:00Z, not at boot.
- **The check that would detect a changed decision or opportunity set:** at Step 4, a census of readers of `crypto_recorder_boots` and of the new module (expected: the reconstruction read only, none in the engine, SQE, RTB, sizing or exits). At Step 7, the first refresh run's `count_before` must equal the boot record's `symbol_count` for the same `boot_id` (the §6 witnesses). A mismatch means the record and the running set disagree, and the verdict is reopened.
- No `calibration_epoch_boundaries` row: a neutral change writes none (`workflow-02-audit-and-plan`, KD-207 r4 paragraph). The observation window is already filed (§7).

## 1. WHAT THIS BATCH IS FOR (one paragraph)

The crypto recorder (the passive archive's crypto spot capture) is restarted with every deploy. At each start it subscribes to a list built from that moment's Kraken fetch plus held coins. **That list is printed as a count and never stored**, so between two daily refreshes after a restart nobody can say which coins were being recorded. Measured on staging (§3.5), the refresh rows' own counts chain exactly between restarts and break at every restart. The batch stores the boot list, so the population at any instant can be reconstructed from boot record + run rows.

---

## 2. AUDIT AIDS RUN (all at `1a0a9bf2a`, working tree clean except untracked `.claude/launch.json`)

Commands run, output in the session scratchpad (`aids.txt`, 624 lines, first line the HEAD sha). **The exact command, verbatim** (added at PM step check 2026-12-23, recovered from the session transcript):
```
cd /c/DawnTraderV3-analyst; S=<scratchpad>; git rev-parse HEAD > $S/aids.txt
for s in startCryptoSpotArchiver getCryptoRecorderRunningSymbols applyCryptoUniverseChange runCryptoUniverseRefresh readBuildSha; do
  echo "=== code-refs $s" >> $S/aids.txt; node scripts/crew-tooling/code-refs.mjs $s >> $S/aids.txt 2>&1; done
for s in startCryptoSpotArchiver runCryptoUniverseRefresh; do
  echo "=== census $s" >> $S/aids.txt; node scripts/crew-tooling/census.mjs --symbol $s >> $S/aids.txt 2>&1; done
echo "=== census table" >> $S/aids.txt; node scripts/crew-tooling/census.mjs --table crypto_universe_refresh_runs >> $S/aids.txt 2>&1
for f in server/services/passive-archive/crypto-spot-archiver.ts server/startup/passive-archive-bootstrap.ts server/services/crypto-universe-refresh.ts shared/schema.ts; do
  echo "=== history $f" >> $S/aids.txt; node scripts/crew-tooling/history.mjs $f --ref origin/migration/aws-supabase 2>&1 | head -40 >> $S/aids.txt; done
```
⚠️ The history output was cut at 40 lines per file; for `shared/schema.ts` (301 commits) the cut kept only the first batches, which is why that file's history is not used as provenance here.

**Printed headers (first line or two of each block, verbatim):**
- `code-refs.mjs` (all five): a JSON object opening `{ "tool": "code-refs.mjs", …`
- `CENSUS startCryptoSpotArchiver at 1a0a9bf2a (working tree)` / `declared server/services/passive-archive/crypto-spot-archiver.ts:456; 4 type-aware uses in 3 files`
- `CENSUS runCryptoUniverseRefresh at 1a0a9bf2a (working tree)` / `declared server/services/crypto-universe-refresh.ts:211; 2 type-aware uses in 3 files`
- `CENSUS cryptoUniverseRefreshRuns / crypto_universe_refresh_runs at 1a0a9bf2a (working tree)` / `declared shared/schema.ts:115; 17 type-aware uses in 2 files`
- `HISTORY server/services/passive-archive/crypto-spot-archiver.ts at origin/migration/aws-supabase (1a0a9bf2acc4; no fetch performed): 14 commits, 14 attributed to 6 batches, 0 unattributed`
- `HISTORY server/startup/passive-archive-bootstrap.ts at origin/migration/aws-supabase (1a0a9bf2acc4; no fetch performed): 13 commits, 11 attributed to 7 batches, 2 unattributed`
- `HISTORY server/services/crypto-universe-refresh.ts at origin/migration/aws-supabase (1a0a9bf2acc4; no fetch performed): 9 commits, 9 attributed to 1 batches, 0 unattributed`
- `HISTORY shared/schema.ts at origin/migration/aws-supabase (1a0a9bf2acc4; no fetch performed): 301 commits, 90 attributed to 66 batches, 211 unattributed`

| hit | followed / disposition |
|---|---|
| `startCryptoSpotArchiver`: 4 uses in 3 files; non-test uses `passive-archive-bootstrap.ts:31` (import) and `:284` (call) | **followed: the ONLY production caller** (§3.1). Test uses in `b-universe-refresh-acts-recorder.test.ts:66,98` — the harness this batch extends. |
| `getCryptoRecorderRunningSymbols`: production uses `crypto-universe-refresh.ts:268` (list) and `:324` (count) | followed → S3 correction in §0. |
| `applyCryptoUniverseChange`: one production use `crypto-universe-refresh.ts:319` | followed → §3.2: it is the second way shards open (overflow), and its symbols land in the run row's `added`, so the reconstruction sees them. |
| `runCryptoUniverseRefresh`: one production use `crypto-universe-refresh-cron.ts:54` | followed; the cron is the only runner. |
| `readBuildSha`: **ambiguous — three declarations** (`kraken-price-source-diagnostics.ts:72`, `level-basis-funnel-writer.ts:27`, `cost-environment-writer.ts:217`) | followed: the plan imports the exported one from `cost-environment-writer.ts:217` (with `BUILD_SHA_RE`), the xStock writer's precedent; the other two are module-private copies, **not relevant** to this batch (consolidating them is not this batch's job and changes no behaviour here). |
| census `startCryptoSpotArchiver`: reached from `server/index.ts:1256` (dynamic import) → bootstrap `:31`; one entry point touching the target, the 60 s shard log `setInterval` at `crypto-spot-archiver.ts:440` | followed: the interval is a log line only and reads `state.shards`; not a population writer. **Not relevant.** |
| census `runCryptoUniverseRefresh`: 0 entry points touching it (the cron is a `cronRegistry` registration made inside a `.then()`) | consistent with §3.1; the census pattern list does not include a registration inside a promise chain — stated, not read as absence. |
| census `--table crypto_universe_refresh_runs`: 17 type-aware uses in 2 files (`shared/schema.ts`, `crypto-universe-refresh.ts`); 7 raw-SQL text lines, all in `crypto-universe-refresh.ts` comments and alert bodies | followed: no other reader or writer of the table in the server program. The consumers are §3.3. |
| history: archiver 14 commits / 6 batches (B74, B74.1, B69, B-OHLC-FRAME-GUARD, B-CRYPTO-FEED-WATCHDOG, B-UNIVERSE-REFRESH-ACTS); bootstrap 13 / 7 batches + 2 unattributed (`dbeaa5049` F-G-1, `35be745ac` P19-B-PERPFEED); refresh 9 commits, all B-UNIVERSE-REFRESH-ACTS | provenance in scope §5; the two unattributed bootstrap commits touch other archivers' wiring, **not relevant**. |
| ledger cites: `RUNNING_ISSUES` 9 entries cite the archiver (#594, #741, #937, #1028, #1029, #1033, #1054, #1072, #1232); 1 cites the bootstrap (#1123); 1 cites the refresh (#1072) | read titles: only **#1072** is this subject; #1232 is the recorder's liveness arm (different question: is it ticking, not which coins); #1123 is module-constant read order. `DELETED_COMPONENTS_LOG` cites `stopCryptoSpotArchiver` (deleted 2026-11-22) and the B74 refresh script — both already removed, nothing to revive. |

**Cannot see (quoted from the tools):** raw SQL strings; string-keyed access; dynamic `import()` / `require()` of a computed path; JavaScript, shell, Python and systemd files; TypeScript outside both tsconfig includes (`scripts/` the largest); routes reached by HTTP string; host-only systemd/cron; entry points not using `.start`/`setInterval`/`cron.schedule`/`cron.createTask`/`cronRegistry.register`.
**`scripts/` exclusion:** the tools do not read `scripts/`. A text search of `scripts/` for `crypto_universe_refresh_runs` and `startCryptoSpotArchiver` is in §3.4.

---

## 3. THE AUDIT

### 3.1 Entry-point enumeration — who creates the recorder's population

| # | entry point | what it writes into the running set | recorded today? |
|---|---|---|---|
| E1 | `startCryptoSpotArchiver` (`server/services/passive-archive/crypto-spot-archiver.ts:456-498`), called only from `server/startup/passive-archive-bootstrap.ts:284` inside `if (cryptoEnabled)` | the boot list = loaded symbols above the floor ∪ held coins (`:475-477`), sharded and launched (`:483-497`) | **NO — count in a log line only (`:461-465`, `:493`)** |
| E2 | `applyCryptoUniverseChange` (`:516-589`), called only from the refresh (`crypto-universe-refresh.ts:319`) | drops, incremental adds, overflow shards (`:577-586`) — this is also how an empty-boot recorder first starts | yes: `added`, `dropped`, `untracked_overflow_adds` on the run row |
| E3 | `onShardAddResult` (`:369-386`) | withdraws a rejected/unconfirmed incremental add (`forgetSymbol`, `:360`) into `addFailures`; stops a shard emptied by withdrawal (`:377-383`) | yes, **one run late**: the next run's `rejected_adds` / `unconfirmed_adds` via `takeCryptoAddFailures` (`:591-598`) |

Boot symbols are never withdrawn: only incremental adds produce add results (open-time replies carry no `req_id`). **E1 is the only unrecorded writer, and it has exactly one production caller.**

The bootstrap's other branch: `cryptoEnabled` false (`b74_crypto_capture_enabled`, read `?? true`) logs DISABLED and starts nothing; a throw inside E1 is swallowed by the `.catch` at `:285-287` and the refresh cron still registers in the `.then()` after it. So four boot outcomes exist and must be recorded (S1): started, empty (`:478-480`), not started because capture is disabled, not started because the start threw.

### 3.2 E2 cannot start a population the record would miss
When the recorder is not running (empty boot, or a start that threw), `applyCryptoUniverseChange` finds no shard with room and opens overflow shards (`:577-586`); every such symbol is pushed to `out.added` **and** `out.untrackedOverflowAdds`. So the first **non-refused** refresh after an empty or failed boot carries the whole population on its run row (an `incomplete_fetch` refusal, `crypto-universe-refresh.ts:278-281`, leaves `decision` null and `added`/`dropped` empty, so the reconstruction keeps P = ∅ until the first run that acts; Langston Step-2 narrowing). **No second door bypasses the record.**

### 3.3 The four consumers of a previous run row (S2 — why option (b))
In `server/services/crypto-universe-refresh.ts`:
1. `consecutiveRefusals` from the newest row (`:244-250`);
2. the add-failure flap window over the two newest rows by `started_at`;
3. `baselineFrom(lastConfirmable)` — the newest `confirmable=true` row (the drop-share episode baseline);
4. `lastClean` (outcome in `applied`/`applied_confirmed`/`noop`) feeding `runningSetAgeHours = now − max(lastClean.finishedAt, processStart)` (`:256-262`).
A boot row in that table would be the newest row for (1) and (2), and either a candidate for (4) or a special case in every reader. **A separate table touches none of them.** Test T5 (§5) pins this.

### 3.4 `scripts/` and outside-program readers
Text search at the ref: `git grep -n "crypto_universe_refresh_runs\|startCryptoSpotArchiver\|crypto_recorder_boots" origin/migration/aws-supabase -- scripts docs comms-infra` → 12 lines, **all in the generated database map** (`docs/database-map/structural.json`, `unresolved.json`: the migration's `ALTER TABLE` and relation entries); **none in `scripts/` or `comms-infra/`**. The hits are the instrument's own positive control (it can see the existing table). No reader or writer of either name outside the server program; the new table has no consumer anywhere. The database map regenerates weekly and will pick it up (KD-100 / `B-DB-MAP`).

### 3.5 The measurement — the count chain closes between restarts and breaks at every restart (the positive control)
Object: `crypto_universe_refresh_runs`, all 27 rows on staging (2026-11-26 → 2026-12-22), read with `dt-sql --csv`, ordered by `started_at`. Residual = `count_before − (previous count_after − rejected − unconfirmed)`.
- **Runs with no restart between them (`running_set_age_hours` = 24.00): residual 0 in 20 of 20.**
- **Runs after a restart, with a predecessor: residual non-zero in 6 of 6** — 11-28 +21, 12-03 −7, 12-04 +80, 12-05 −6, 12-06 +1, 12-08 +2.
- 0 rejected, 0 unconfirmed, 0 overflow adds in all 27 rows.
⇒ the run rows reconstruct the population exactly **except across a boot**, which is exactly the missing record. This doubles as the instrument's positive control: the same chain must close across a restart once the boot record exists (S4, §6).
Second read, same object: **held coins outside that day's computed list: 0 in all 27 runs** (pins 1–9 per run).

### 3.6 S6 — where the record is honest and where it is late
- **Withdrawals land one run late.** A rejected or unconfirmed add is withdrawn within the reply window (`recorder_subscribe_reply_timeout_ms`, 15 000 ms) but reported on the **next** run's row. The reconstruction therefore subtracts it at `previous run finished_at + reply timeout`, not at the next run — the withdrawn symbol is always in the previous run's `added` (adds and their results belong to one process). Residual: the true withdrawal may come earlier than the 15 s bound. **Untested live: 0 rejected and 0 unconfirmed in 27 rows; tests only.**
- **Hole 1 — a shard emptied by withdrawal** (`:377-383`) is stopped; its symbols are still in `addFailures`, so the population is right after the subtraction above. No record gap; stated.
- **Hole 2 — untracked overflow adds** (`:503-504`, `:577-586`): their open-time replies carry no `req_id`, so a venue rejection of one is not withdrawn and the symbol stays in the running set while recording nothing. The reconstruction counts what the recorder **holds**, which is the scope's question; whether each held coin actually ticks is the recorder liveness arm (`#1232`), not this batch. Stated residual.
- **Withdrawals lost at restart:** `addFailures` is in memory; a restart inside the reply window after an add loses them. The next boot record replaces the population anyway, so the reconstruction is right from that boot on; the lost failure is invisible. Residual.
- **An apply that throws part-way leaves no run row** (System Manual, universe refresh §5). The next run's `count_before` will disagree with the chain; the reconstruction query flags it (`chain_ok = false`) rather than guessing.

### 3.7 SIM and System Manual read
- **System Impact Map, Layer 9 rows 13 / 13a / 13b** (crypto universe refresh, pins, run table). Row 13b says *"The table is the whole record"* — true of the refresh, and the gap this batch closes is the boot, which no row describes as recorded. Row 13 lists the boot neither upstream nor downstream. **Governance gap, stated:** the boot list is a population writer with no SIM row. ⇒ new row **13c `crypto_recorder_boots`**, and row 13's downstream/consumer line names it.
- **System Manual, "The crypto universe refresh" §4 Boot** (`SYSTEM_MANUAL.md:8107`): *"The boot universe is the loaded list UNION the pins, placed by hash. An empty boot universe leaves the recorder unstarted."* Accurate and silent on any record. ⇒ §4 gains the boot record, its three outcomes, the fail-open rule and its alert; §5 "Record and alerts" names the reconstruction; "What is proven" gains this batch's line.
- No contradiction between scope and System Manual found.

### 3.8 Ledger search (§9.5(b-ii))
`#1072` is the only open issue on this subject; legs other than this one discharged with citations at 221d23ef1. No Kyle-approved decision says the boot list is deliberately unrecorded: the B-UNIVERSE-REFRESH-ACTS pre-audit §2.2 line 169 keeps the boot **ungated** ("nothing to shrink from") and logs per-batch records — it rules on gating, not recording.

### 3.8a The three Step-1 searches the scope did not record (PM step check, Discord 1585104562816155689; recorded here as asked)
All at `origin/migration/aws-supabase` after `471a873c0`.
1. **`BATCH_CATALOG.md` — already decided or built?** Search for boot list / boot universe / boot set / recorder boot / archiver boot / crypto universe: the only on-subject entry is **B-UNIVERSE-REFRESH-ACTS** (`:1825`, closed 2026-12-03), whose WHAT IT BUILT records the refresh's run rows and says nothing about recording the boot list; `:747` (`#937`, fiat pairs in the crypto universe) is a different question. **Not already decided or built.**
2. **File and former-name search.** `git grep -i` over `server shared scripts drizzle` for `recorder_boot`, `archiver_boot`, `boot_universe`, `universe_snapshot`, `crypto_universe_boot`, `recorderBoot`, `bootUniverse`: **0 hits**. Positive control for the instrument: the same `git grep` form returned 12 hits for `crypto_universe_refresh_runs` in §3.4. The component's former home was the B74 refresh script (`server/scripts/b74-refresh-universe.ts`, deleted 2026-11-22, `DELETED_COMPONENTS_LOG.md:1754`), which logged only and wrote a filter cache, not a boot record.
3. **An existing capability that already does this?** Boot-shaped tables in `shared/schema.ts`: `xstock_bar_writer_boot_start` (`xstock-bar-availability.ts:190-202`) records the **xStock bar writer's** boot id, predecessor and build for its handoff chain, holds **no symbol list**, and its chain semantics (advisory lock, predecessor handoff that fails a gate when missing) belong to that writer. `active_engine_sessions` (`schema.ts:2239`) is the trading engine's session and balance, not the recorder. **Nothing records the crypto recorder's boot list.** The plan reuses that writer's PATTERN (per-process `randomUUID` boot id at module load, `readBuildSha`) but not its table; reusing the table would force a symbol column and a crypto branch into an xStock handoff chain.

### 3.8b Runtime logs and `bridge/canonical/` (PM step check, 2026-12-23; read ~02:25Z, box clock)

**Runtime logs — the recorder's start.** The running process started **2026-12-07T08:39:34Z** (`pm2 jlist`: `dawntrader` restart count 730, `pm_uptime`; deploy record `bf656884c`, 08:39:45Z). PM2 splits the streams (`console.log` → `out.log`, `console.warn`/`console.error` → `error.log`):
- **`out.log` stream — out of reach.** The start's own lines (`boot universe fetch: …`, `starting N shard(s) (… symbols total …)`) are `console.log`. The oldest out archive is `out__2026-12-16_00-00-26.log.gz` (42 files), i.e. content from 2026-12-15, so the Dec 7 start is not on disk. Searched all 42 plus `out.log` for those two lines and `universe is empty`: **0 matches, which is the reach, not an absence.** Positive control: the same files hold the 60 s shard lines (`out.log`: 296 `crypto-spot` lines today, e.g. `[shard0] connected=true symbols=206`).
- **`error.log` stream — in reach, and silent on the three start warnings.** The oldest error archive is `error__2026-11-24_00-01-14.log.gz` (content from 2026-11-23, 30 files), so it covers Dec 7. Searched every file for `universe is empty`, `crypto-spot archiver failed to start` and `pins read failed at boot`: **0 matches.** Positive control: `error__2026-12-08_00-00-04.log.gz` holds **2,896 lines** stamped 2026-12-07 08:38–08:42 (other components), so the stream was writing during the start. ⇒ that start loaded a non-empty universe, read the pins and did not throw, i.e. it would have written `started`. Its coin list is not recoverable from any log, which is the gap this batch closes.

**`bridge/canonical/` (the pre-governance corpus, 14 files, read-only).** Searched for `recorder`, `boot list`, `universe refresh`, `crypto.spot.archiver`, `subscribe list`, `symbol universe`, `crypto_recorder`, `recorder boot`, `population`: **no coverage — a valid finding.** The corpus predates the B74 passive archive; its only WebSocket mentions are Phase-8 subscription reliability for the live price feed (`Phase_8_Implementation_History.md:324,328,390`; `DawnTrader_Complete_Project_History.md:326`), not the recorder. Positive control: `kraken`/`archive` hit 10 of the 14 files, so the search reads the corpus. Original intent for this path is therefore taken from the B74 and B-UNIVERSE-REFRESH-ACTS batch records (scope §5).

### 3.9 Lead checked before naming it: held coins below the floor that are not running
`decideRefresh`'s add set is computed − running, so a held coin below the floor that is not already running is never added by a refresh; the pins protect from drop only. Intent read: the B-UNIVERSE-REFRESH-ACTS pre-audit §2.6 J2 — *"A pinned symbol stays subscribed"* — is a drop protection, and the add path for held coins is the boot union (`:475-477`). The only way to reach the case is a boot whose pins read failed (the boot continues without the union, `:468-473`) for a coin already below the floor. Measured: 0 of 27 runs had any held coin outside the computed list (§3.5). This batch's record carries `pins_read_ok`, which makes that one path visible.
**DISPOSITION: no work — withdrawn, citing B_UNIVERSE_REFRESH_ACTS_PRE_AUDIT.md §2.6 (drop protection by design; boot union is the add path) and the 0/27 measurement.**

---

## 4. CONDITIONS CARRIED FROM LANGSTON'S STEP-1 RULING

| # | condition | where it lands |
|---|---|---|
| S1 | four outcomes | §0, P1 `outcome` + `not_started_reason`; T2–T4 |
| S2 | separate table | P1; T5 |
| S3 | `:268` is a list | §0 |
| S4 | external witness at the next 03:00Z run | §6 W1–W3 |
| S5 | `DEPLOY_WINDOWS.jsonl` open row in this commit | §7 |
| S6 | withdrawal timing + two holes | §3.6; P5 reconstruction rule |
| OBJ-3 (a) | per-boot-unique dedupe key | P4: `crypto-recorder-boot-record-failed:<boot_id>` |
| OBJ-3 (b) | error line + alert body carry the list | P4: count + sha256 always, symbols when the body fits, full list in metadata |

---

## 5. THE PLAN (each item points back at a finding)

**P1 — table `crypto_recorder_boots` (§3.1 E1, S2).** Migration `drizzle/migrations/2026-12-23-b-recorder-boot-set.sql` + `…-rollback.sql`, **both in git (`git add -f`)**, forward file registered in `drizzle/migrations/MANIFEST.txt`; drizzle definition in `shared/schema.ts` beside `cryptoUniverseRefreshRuns`. Columns:
- `id uuid pk default gen_random_uuid()`, `boot_id uuid not null unique` (one per process), `booted_at timestamptz(6) not null` (captured **before** the first `launchShard`), `process_started_at timestamptz(6) not null`, `build_sha text` (via `readBuildSha`; null when absent, never invented);
- `outcome text not null` check in (`started`,`empty`,`not_started`); `not_started_reason text` check in (`capture_disabled`,`start_threw`) and required iff `outcome='not_started'`; `error text`;
- `symbols jsonb not null` (sorted; `[]` for empty/not_started), `symbol_count int not null`, `symbols_sha256 text not null` (of the sorted, newline-joined list), `pinned_extra jsonb not null` (held coins below the floor), `pins_read_ok boolean`;
- `batches jsonb`, `floor_usd double precision` (from `result.floorUsd`, `universe-loader.ts:214`), `shard_size int`, `shard_count int`.
No index beyond the pk and the unique `boot_id`: a handful of rows a day.

**P2 — the write sites (§3.1).**
- New module `server/services/passive-archive/crypto-recorder-boot-record.ts`: `CRYPTO_RECORDER_BOOT_ID = randomUUID()` at module load (precedent: `xstock-bar-availability.ts:85`), `PROCESS_STARTED_AT`, `recordCryptoRecorderBoot(rec)`.
- `startCryptoSpotArchiver`: the load, pins, shard-size read, bucketing **and the launch loop** run inside one `try` (Langston Step-2 condition 3). A throw **before** `state.shards` is assigned writes `not_started`/`start_threw` with the error; a throw **after** it (a `launchShard` throw part-way, `:433-437`) writes `started` with the full assigned list and the launch error in `error`, because `state.shards` already holds that set and it is what the next refresh reads as running (`count_before`). Either way it then **rethrows** (the bootstrap's existing `.catch` still logs it). The empty exit (`:478-480`) writes `empty` with floor and batches. After the launch loop, `started` with the full list and `error` null.
- `passive-archive-bootstrap.ts` else-branch (capture disabled) writes `not_started`/`capture_disabled`.

**P3 — awaited, bounded, before the cron (§3.1 ordering).** The record write is awaited inside `startCryptoSpotArchiver`, so the bootstrap's `.then(registerCryptoUniverseRefreshCron)` follows it and no refresh row can precede its boot's record. A ceiling of **15 s** (`Promise.race`, named constant `BOOT_RECORD_WRITE_CEILING_MS`) keeps a slow database from stalling capture: on timeout the write is abandoned and P4 fires. **The raced write promise carries its own `.catch`** (Langston Step-2 condition 1): a write that rejects after the ceiling would otherwise reach `unhandled-rejection-backstop.ts:103` and mint a critical `breakage` page on every such boot; its `.catch` logs one line instead, and the P4 alert already raised for that boot stands. ⚠️ **A ceiling, not a cancel**: a write that lands after the ceiling still lands and the alert says "unknown — check the table" rather than "failed". Attack the 15 s figure if a governed knob is preferred; it is a process timeout, not a behavioural knob, so I propose a named constant.

**P4 — fail-open, visible (OBJ-3, conditions (a) and (b)).** *Back-reference: no §3 finding — **UNAUDITED in §3** beyond the alert-category read (`system-alerts.ts:68-76`) and the backstop read (`unhandled-rejection-backstop.ts:103`, P3). It rests on scope OBJ-3 and Langston's Step-1 conditions (§4). Added at PM step check 2026-12-23.* On write failure or timeout: one `console.error` line `[B-RECORDER-BOOT-SET] boot record NOT written: boot_id=… outcome=… count=N sha256=… symbols=<list, truncated at 2 000 chars with the count of the rest>`, and `addAlert` (`server/services/system-alerts.ts`, file-backed at `ALERTS_FILE`, independent of the database) with `dedupe_key: crypto-recorder-boot-record-failed:<boot_id>`, **category `health_check`** (one of the seven creatable `ALERT_CATEGORIES`, `system-alerts.ts:68-76`; the same category as the refresh's own alerts, `crypto-universe-refresh.ts:364`, `:389`; Langston Step-2 condition 2, #448), severity warning, body carrying count + sha256 + the symbols when they fit, `metadata.symbols` holding the full sorted list. Capture continues either way. If `addAlert` itself throws, the error line is the last record — stated residual. Actor for any later resolve: a session, by hand, with evidence (no machine resolver; one alert per failed boot).

**P5 — OBJ-5, the reconstruction (§3.5, S6).** A committed, documented read, `scripts/crypto-recorder-population.sql` (force-added: `*.sql` is ignored), run through `dt-sql -f`, taking an instant `:t`:
1. the latest boot with `booted_at ≤ :t`; `not_started` ⇒ population empty until the first run after it; a gap (process start with no boot row, i.e. a P4 failure) ⇒ **UNKNOWN**, never a guess;
2. walk that boot's runs in `started_at` order up to `:t`: `P = (P − dropped) ∪ added`, then at `finished_at + 15 s` subtract the **next** run's `rejected_adds ∪ unconfirmed_adds` (S6);
3. per run, `chain_ok = (count_before = |P| just before the run)` — the built-in check that turns every run into a witness.
Output: the symbol list, its count, the boot id it rests on, and the `chain_ok` column.

**P6 — tests** — *back-reference: each test points at a plan item, not at a new finding — T1/T2/T3 → P2 (§3.1); T4 → P2's bootstrap branch (§3.1); T5 → §3.3; T6 → P4 (UNAUDITED above); T7 → P3 (§3.1 ordering); T8 → P5 (§3.5, §3.6). Added at PM step check 2026-12-23.* (extend `server/tests/unit/b-universe-refresh-acts-recorder.test.ts`'s real-shard harness; new `b-recorder-boot-set.test.ts`):
- T1 started: the row holds the sorted list = loaded ∪ held, count, sha256, floor, batches, shard size/count, `booted_at` ≤ first launch;
- T2 empty: `empty`, `[]`, floor and batches present, no shard launched;
- T3 start threw (loader throws; separately `readShardSize` throws): `not_started`/`start_threw`, error text, the throw still reaches the bootstrap's catch;
- T4 capture disabled: bootstrap writes `not_started`/`capture_disabled`;
- T5 **a boot record between two runs leaves the refresh untouched**: `consecutiveRefusals`, the flap window, the episode baseline and `running_set_age_hours` identical with and without it;
- T6 fail-open: insert rejects → capture starts, one error line with count + sha256, one alert whose dedupe key carries this boot id; a second boot id gives a second alert (per-boot unique); timeout path the same;
- T7 ordering: the cron registration runs after the record write resolves;
- T8 the reconstruction SQL on a fixture: boot → add → withdrawal at the next run → drop, with `chain_ok` true; a missing boot row returns UNKNOWN; a real-Postgres fixture if the harness provides one, else stated as a Step-7 check.
Mutation proof: removing the write (T1), swapping the dedupe key to a constant (T6), and moving the boot row into the run table (T5) must each fail a test.

**P7 — documents (§3.7, §6 of the scope).** System Impact Map row 13c + row 13 line; System Manual universe refresh §4/§5/"what is proven"; `CHANGES_AND_FIXES`; plan row 118 and `RUNNING_ISSUES` #1072 at close.

---

## 6. STEP 7 WITNESSES (S4 — the external check, at the first 03:00Z refresh after the deploy)
- **W1** that run's `count_before` = the deploy boot's `symbol_count`.
- **W2** that run's `dropped` ⊆ the boot's `symbols`.
- **W3** that run's `added` ∩ the boot's `symbols` = ∅.
- **W4** the reconstruction for an instant between boot and run returns the boot list exactly (checked as a SET against the boot row, with W2/W3 — `chain_ok` is a count comparison and cannot see compensating add/drop errors, Langston Step-2 note), and its `chain_ok` is true for that run — **the same chain that broke 6 of 6 times across a restart (§3.5) now closes across one.**
- **W5** the boot row's `build_sha` equals the deployed sha.
A further restart before the 03:00Z run does not void this: each boot writes its own row and the witness moves to the last boot before the run.

## 7. THE OBSERVATION WINDOW (S5)
Open row appended to `1-system-manual/DEPLOY_WINDOWS.jsonl` in this commit: from this batch's own deploy boot to the first 03:00Z crypto universe refresh after it; `expected_by` and `review_by` set to the next weekly recheck because no deploy date exists yet, amended at the deploy to deploy + ≤27 h / + 48 h.

## 8. RESIDUALS STATED (none hidden behind a test)
Withdrawal timing bound (15 s, earlier possible); untracked overflow adds held but possibly silent (`#1232`'s question); withdrawals lost across a restart; an apply that throws part-way leaves no run row (flagged by `chain_ok`, not reconstructed); a failed boot write whose alert write also fails leaves only the error line; a start that throws (before or during the launch loop) writes its row but pages nothing beyond the bootstrap's existing log line — unchanged behaviour; a 15 s boot-record stall delays the B70 data-archive bootstrap by up to 15 s, because `passiveArchiveBootstrap()` is awaited (`index.ts:1257`) and B70 runs after it in the same 1500 ms timeout (`:1265-1271`) — bounded and accepted (Langston Step-2 condition 5); history before this deploy stays unreconstructable — the ~11% Kyle is weighing (68.4 h of 624 h since 3a85372e5) is that pre-batch era and stays lost.

## 9. EVIDENCE FILES
The two reads in §3.5 are committed so they can be re-run: `Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_EVIDENCE/chain.sql` (chain residual) and `pins.sql` (held coins outside the computed list), each run as `ssh root@188.245.193.8 "dt-sql --csv" < <file>`.

## 11. LANGSTON'S STEP-2 RULING (Discord `1585109157839896607`, at `8d26b18e4`)
**PROCEED to Step 3**, class unchanged. He re-derived §3.5 (chain 20/20 and 6/6; pins 0 in 27) and §3.2's mechanism on his own instrument, and confirmed §3.9's withdrawal and the `start_threw` name. Five conditions, all folded above:
1. P3 — the raced write promise gets its own `.catch` (no critical backstop page on a late rejection).
2. P4 — alert category named: `health_check`.
3. P2 — the launch loop is inside the try; a launch throw after `state.shards` is assigned writes `started` + `error`.
4. §0 row 19 — the zero-running guard is `crypto-universe-refresh.ts:104`, not the archiver.
5. §8 — the B70 bootstrap coupling (≤15 s delay) is stated.
Noted, not blocking, also folded: §3.2 "first non-refused refresh"; W4 rests on the set checks, not on `chain_ok` alone. The DEPLOY_WINDOWS row's `expected_by`/`review_by` are amended at the deploy.

## 10. NOT RE-READ
Load-bearing claims not routed to a fresh reader, so Langston can see them: §3.2 (no second door), §3.5 (the 20/20 and 6/6 chain), §3.9 (lead disposition). Each carries its line citations or its query object above.
