# T-W20C-SCALAR-LEG — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**change-class: architecture** (unchanged from scope r3)

**Row** `SPRINT_TO_LIVE_PLAN.md` 107 · **issue** `#206` · **roadmap** 25-12 · **owner** CC-B · **reviewer** Langston · **scope** r3 `3d501df62`, ruled **PROCEED to Step 2** with three conditions (`1585379010458947635`).
**Audit ref:** `7b7413e81642da062c2cbfe1cf670f59765d6ca2`; every `path:line` is read there with `git show` / `git grep`. **Offline: no staging read was taken** (PM `1585371261494886542`); every live number below is named as owed at Step 7.

---

## 0. PREVIOUSLY STATED → NOW

| # | previously stated | now | reason |
|---|---|---|---|
| Δ1 | scope r3: amend the `DELETED_COMPONENTS_LOG.md:1783` row | **`:1783` is the `tsconfig.w20c-census.json` row. The harness is covered by the 33-helper row at `:1781`; its own quotation is disposition-ledger row 45** (`scripts/db-helper-retire/disposition-ledger.json:405-410`, path `:406`, reason *"R: completed replay; retire sole-input tsconfig"*, archived client `:121`) | Langston condition 1 |
| Δ2 | scope r3 R-a: a `dt-sql` lock `busy` is "a lock refusal, distinct from the era refusal" | **seven exits, each mapped** (§2); the dangerous one is **exit 1**, which can leave a partial file | Langston condition 2 |
| Δ3 | scope r3 R-a: the runner reads the horizons once | **horizons at BOTH `dt-sql` calls; the run refuses if they moved** — as the retired harness already did (archived `:131` and `:393`) | Langston condition 3 |
| Δ4 | scope r3: "replay offline, opens no database client" | the detect path **touches the database at import and on every config read** (§3). "Opens no client" becomes a test: the database module is replaced by one that **throws on any call**, so an unsurveyed read fails the run loudly | census §3 |
| Δ5 | scope r3 R-b: replay "imports today's detect path" | today's detect path needs **≈ 70 settings warm before it can run**, a clock it reads directly, and in-memory stores that differ from live (§3, §4). R-b gains a settings snapshot in the extract and a per-row fake clock | census §3-§4 |
| Δ6 | scope §6: the warm decision is owed | **decided: hot-only, no warm extract in this batch** (§5) | §5 |
| Δ7 | the 2026-09 replay-surface census (`Langston Design Asks/T_W20C_SCALAR_LEG_REPLAY_SURFACE_CENSUS_r1.md`) | **superseded** by §3-§4 at today's ref (scope Δ6 named it stale) | — |

---

## 1. WHAT THE RETIRED HARNESS DID — THE OBJECT BEING REBUILT

Read from the archive `1-system-manual/_archive/deleted-code/b-db-helper-retire/2026-11-24/scripts__b5-w20c-provenance-replay.ts.removed` (cited `H:`):
- **One strategy, one class:** `vwap_pullback` on `xstock_spot`.
- **Database:** its own `pg` client (`H:121-125`); horizons read at start (`H:131`) and re-read at end with a "POPULATION MAY BE TRUNCATED" refusal (`H:390-396`); `warmModuleConstantsForSyncCallers()` (`H:143`); MCE `refreshAllConfigs()` (`H:147`); DBS settings by `getConstant` (`H:82-85`); coverage join over `signal_eval_archive` ⋈ `signal_eval_provenance` (`H:152`); fired / no-fire samples (`H:178`, `H:193`); bars from `xstock_spot_ohlc_15m_snapshot` (`H:213`).
- **Per row:** bars up to `settled_bucket_ts`, the last `settled_bar_count` (max 240) plus the forming bar, rows under 30 bars dropped (`H:251-267`); price, 24 h volume (96 bars), disposition `tag`/`enforce` by capture time (`H:49`, `H:268-271`); DBS rebuilt locally (`H:65-117`); MCE cache cleared per row (`H:282`); `computeContext` (`H:285`), then `detectVWAPPullback` with a fixed settings literal (`H:298`).
- **What it did not control:** the regime-phase clock, the macro feed, the outcome-feedback store, and the constants at decision time (it tallied by `constants_hash` only).

**Intent (1.b):** its introducing work named this row as its defined exit; B-DB-HELPER-RETIRE retired it under KD-100 because of its direct client, correctly (scope Δ1). Disposition **(3) disconnected, reconnect** — on the governed read path.

---

## 2. THE READ PATH — `dt-sql` (Langston condition 2) AND THE HORIZONS (condition 3)

**`dt-sql` exit table** (`comms-infra/staging/dt-sql:22-32`, implementation `:259-503`). **Any non-zero exit means NO RESULT — never zero rows.** The runner maps each:

| exit | meaning (verbatim gist) | runner behaviour |
|---|---|---|
| 0 | the query ran | proceed to the controls below |
| **1** | *"logged in, but the SQL failed (syntax, a read-only refusal from the server, a timeout)"* | **STOP, discard the output file.** A timeout can leave a partial CSV that parses. ★ **The control is a database-side count at the same bounds** (a `count(*)` per cell issued as its own `dt-sql` call, compared to the parsed rows) — **never a count of the file**, which is the object that might be truncated |
| 2 | refused before any login attempt | STOP; print dt-sql's reason; nothing is locked |
| 3 | "Connection refused": possibly banned | **STOP, do not retry**; tell the operator |
| **4** | LOCKED | **STOP and page.** This takes away the only read path for every session until someone unlocks it by hand (`dt-sql --status`, then `--unlock` only after the cause is found) |
| 5 | BUSY, another call running | benign: back off and retry, bounded (e.g. 5 × 30 s), then STOP |
| 6 | TRANSPORT, TLS check failed | STOP; dt-sql has raised a critical alert itself |

**Horizons (condition 3).** `decideEra` computes `horizonStartMs = nowMs − horizonDays × DAY_MS` (`server/services/data-archive/hot-horizon.ts`, the `decideEra` body) — a moving boundary, and the B75 retention sweep drops daily partitions at `15 2 * * *` UTC. ⇒ the runner reads `HOT_HORIZON_SQL` (imported, never copied — scope D2) **before the extract and again after it**, records both readings and both `nowMs` values in the manifest, and **refuses if the horizon values differ or the requested window fell out of the later reading**. Same rule the retired harness carried (`H:390-396`). The extract is also scheduled away from 02:15 UTC and refuses if a sweep `started at` line falls inside the run.

---

## 3. THE DETECT PATH'S DATABASE SURFACE TODAY (census, feeds P3-P5)

Census of the two calls the harness made, `computeContext` (`market-context-engine.ts`, cited `MCE:`) and `detectVWAPPullback` (`strategy-engine.ts`, `SE:`), followed by hand at the ref:

**At import:** `module-constants-service.ts:47` imports `../db.js`, which throws if `DATABASE_URL` is unset; `SE:4` imports `storage` → `db` (`server/storage.ts:185`); `external-macro-feed.ts:246-253` throws without `COINGECKO_API_TIER`. `vitest.config.ts` supplies dummies for both.

**Async config reads** (`refreshAllConfigs`, `MCE:357-420`, through `getConstant` → `loadModule`, a drizzle select on `module_constants`, `module-constants-service.ts:116-134`): `macro_modifier` (8 keys, `MCE:492-499`), `regime_phase` (`:587-589`), `regime_classifier` (`:649-655`, `:692-693`), `outcome_feedback` (`:729-734`), `regime_age` (`:766-769`), `pair_correlation` (`:807-816`), `multi_tf_agreement` (`:892-899`), `volume_regime` (`:941-948`), `path_b_sustainability` (`:992-1004`), `dbs_calculation` (`:428-443`, caught). A first-refresh failure is swallowed (`MCE:389-395`) and `computeContext` then throws on the null fields.

**Sync cache reads (need warm-up):** `mce_config.macro_modifier` (non-crypto, caught → 1.0, `MCE:1350-1361`); `strategy.vwap_pullback` levers (`SE:176`, `SE:1273`; cold module throws); `expectancy_gates.min_rr` / `reach_atr_max` (`server/core/calculations/expectancy.ts:235-273`; throws).

**Hidden write:** `computeContext` enqueues a `pair_scan_archive` row under `setImmediate` (`MCE:1554-1600`; `pairScanEnabled` defaults true, `archive-config.ts:36`); the batch writer's flush timer starts only in `startArchiveBatchWriter` (`archive-batch-writer.ts:504`). The throwing database module (P3) catches it if it ever flushes.

**Seeding without a database — what exists** (use it before building anything): `_seedModuleCacheForTests(module, rows)` (`module-constants-service.ts:316-323`) — exported, refuses unless `NODE_ENV=test` or `VITEST`, never expires. `regimePhaseStore.clear()` / `_hydrateForTests` (`server/core/metrics/regime-phase.ts:295`, `:488`). **No production file-to-cache loader exists** (searched `server`, `scripts`). ⇒ **the replay runs under vitest's runner**, invoked explicitly with its own config, so the existing test seed is the loader and no production path bypassing the database is added.

**Other detectors:** only `computeContext` and `detectVWAPPullback` were followed by hand. The rebuild replays every strategy the recorded rows carry; **their settings reads are covered by the throwing database module and the warm-from-snapshot step (any key not in the snapshot throws), not by reading** — stated, so it is not read as a census.

---

## 4. WHAT MAKES A REPLAY DIFFER FROM THE LIVE DECISION (feeds P5-P7)

| source | effect | handling |
|---|---|---|
| MCE 60 s context cache keyed (class, symbol) (`MCE:1260-1272`, `:1495-1498`) | a row inherits an earlier row's context | clear per row (as `H:282`) |
| `regimePhaseStore.tick(…, now)` (`MCE:1432-1442`; `regime-phase.ts:330-368`) and its first-sight backfill (`:394-461`) | phase and age read the wall clock and earlier rows; with old bars every window sees the full series, so age caps (inferred, `:394-461`) | **per-row fake clock set to the row's capture time** (vitest `setSystemTime`) and a per-row store clear; disk persistence (`:128-129`, `:153-225`) is pointed at the run's temp folder |
| macro snapshot and baseline (`external-macro-feed.ts:574-606`; `MCE:483-540`) | a replay with no poll is cold, so crypto confidence can differ | **compared, not seeded** — see P6 |
| outcome-feedback store (`outcome-feedback-store.ts:105-106`, `:172`) | disk-loaded state on the wall clock | same as macro |
| today's constants vs the constants at decision time | the replay runs today's settings | the extract carries a `module_constants` snapshot; rows are split by whether the row's recorded `constants_hash` equals the snapshot's |
| per-lane detect settings: VTS passes a fixed literal (`vts-runner.ts:346` `STRATEGY_CALL_SETTINGS`); the orchestrator passes `settings` (`signal-orchestrator.ts:3199`) and `settings.smaLength \|\| 20` to MCE (`:2921`) | a replay with the wrong lane's settings diverges | **Step 3 traces which `settings` object reaches `:3199`** and the replay uses each lane's own; the paper lane cannot be replayed until it is traced |

**Modulator inputs are archived:** the System Manual says `pair_scan_archive` captures *"all 7 modulator inputs"* (`SYSTEM_MANUAL.md:12361`; its horizon is 30 d per `:12535`, read live by the runner). That makes P6 possible without seeding three in-memory stores.

---

## 5. THE WARM DECISION (scope §6, Langston C-5): HOT-ONLY

- **A13 is fixed in the selection code, not only the comment:** `isDownloadable` excludes warm rows in `migrated`/`migrating` (`server/services/data-archive/archive-completeness.ts:194-196`); `chooseObjectsByLabel` prefers warm then cold among downloadable rows and lists every tier (`:204-217`); tested in `server/tests/unit/b-b75-export-completeness.test.ts`; `b75-rehydrate.ts:394-415` warns on multi-tier labels and skips cold without `--restore-cold`. So warm is technically available.
- **It does not buy this batch a PASS:** (a) the **paper** stratum exists only after row 106 is live and after row 100 — every warm day predates both, so warm adds nothing to the lane that must clear the gate; (b) for the **VTS** lane, warm days copied 2026-05-06 → 10-16 carry `unverified-legacy` basis (568 objects) and may not carry a parity figure as though proven; (c) a warm run needs an **operator** under the governed-direct surface (ledger row 72, `disposition-ledger.json` entry 72, `server/scripts/b75-rehydrate.ts:622`) — a crew session may not open the login.
- **⇒ DECISION: hot-only.** The Step-7 run is placed **after row 106 has been live long enough for the hot window to be entirely post-106** (the shorter of the two archive horizons, read live by the runner — the `hot-horizon.ts` header names 15 d / 30 d after B-DB-SIZE-RELIEF, not re-read live here). Before that, the paper stratum is reported **"not measurable — no provenance rows"**, never zero (scope §4).
- **What hot-only can conclude:** a per-lane figure for each lane with enough rows; a VTS-only figure never clears the gate for paper mode (scope OBJ-3). **What it cannot:** any figure for a lane whose cell is under the floor (P8).

---

## 6. ARCHITECTURAL READ (§9 rule 1)

- **System Impact Map component 6** (`:2404`) still names the deleted W2.0b harness as provenance's consumer — content update at Step 10 (scope C-1).
- **System Manual `:12362`** says the VTS path captures `admitted + sqe + tcl + strategy_internal` and is **silent on the paper lane** — Step 10 states the lane coverage the harness measured.
- **Silences flagged:** neither map records that the detect path cannot run without warm settings, nor that the regime-phase store reads the wall clock — both are why a replay differs from live, and Step 10 adds them to component 6.
- **Ledger:** `#206` owns the thread; nothing here is a new issue. Decision provenance gap stated at `SYSTEM_MANUAL.md:12362` (*"DECISION-PROVENANCE GAP (RUNNING_ISSUES #206, 2026-06-06)"*).

---

## 7. KD-207 r4, EDGE-FINDING METHOD, OBSERVATION WINDOW, STEP 6

- **KD-207 r4: OUTCOME-NEUTRAL.** The harness writes no table; no stream, no cell. It reads `signal_eval_archive`, `signal_eval_provenance`, the bar snapshots, `pair_scan_archive`, `module_constants`.
- **Edge-finding method: not loaded** — the 99 % gate is existing and unchanged; the method binds 25-12, which this unblocks.
- **No `DEPLOY_WINDOWS.jsonl` row — outcome kept, REASON CORRECTED (Step-2 ruling `1585393449220177941`).** ~~a deploy inside the window is absorbed by the existing per-(arm × era) axis~~ — that was wrong: "era" is the archive tier (`hot-horizon.ts`) and P7 splits `constants_hash` (settings); neither is a code version, so neither absorbs a deploy. The row is still not filed because the batch does not ask staging to hold still — it **records** the code instead: the window is bounded to a single deploy interval read from the staging checkout's reflog, and the manifest names that build (P1a). A divergence is then attributable to "the code that wrote the row differs from the replay's code" vs "the record cannot be replayed" — the distinction row 107 exists to make.
- **Step 6 proposed N/A:** the harness runs from the clone against `dt-sql`; no app code changes. If Langston rules a deploy is owed (the runner lives in `scripts/`), it rides the next `dt-deploy` as an inert file.

---

## 8. IMPLEMENTATION PLAN — every item points at its finding

| # | item | from |
|---|---|---|
| **P1** | **The extract runner** `scripts/w20c/extract.mjs` (or `.ts` under vitest's config, chosen at Step 3). **Invocation CORRECTED (C-1):** `ssh deploy@<staging> "dt-sql --csv" < <query>.sql` — SQL on stdin with **no `-f`** (`-f` opens a FILE, `dt-sql:374`, so `-f -` reads a file named `-`; and `-f` plus piped stdin is refused at `:364`, exit 2); **not `root@`** (`RUN_AS="deploy"` `:87`, `main` re-execs via `runuser` `:350-351`, and root muddies `caller()` `:122-123`, the identity written to INTENT/LOCKED). Each generated query is checked for a backslash before sending (exit 2 at the login step, `:26`). **Not CAUSING a lock (C-2):** `dt-sql --status` precheck before the first call and between calls — anything but clean ⇒ stop, report, never `--unlock`; each call runs to completion under one invocation with no client-side timeout shorter than `CALL_TIMEOUT_S=300` (`:88`) and no signal (a call killed mid-attempt leaves INTENT ⇒ `ambiguous` LOCKED for every crew session and the psql wrapper, `:55-59`); exit 5 BUSY ⇒ wait and retry, never parallel; **bound: ≤ 7 `dt-sql` calls per run** (2 horizon reads, 1 settings snapshot, ≤ 3 window extracts split by lane, 1 per-cell count) **and ≤ 5,000 rows per extract call** (the over-draw of P8(c) sized to fit; a larger draw is split into further calls, each counted against the 7). Calls, in order: (1) `HOT_HORIZON_SQL` imported; (2) the call to `decideEraWithWarmup` (`hot-horizon.ts:106`) on the parsed horizons, stopping on `{ok:false}` with its message; (3) the window extract with absolute ISO bounds as parameters; (4) per-cell `count(*)` at the same bounds; (5) `HOT_HORIZON_SQL` again. Every `dt-sql` exit handled per §2's table. Manifest: both horizon readings and `nowMs`, bounds, per-(arm × era × lane) counts, inner-join loss against the left-join denominator, sha256 per file, the snapshot's settings hash, **and the clone's `git rev-parse HEAD` that ran the replay** (Step-6 rider: the harness that runs at Step 7 is a different object from the graded ref unless named). | §2, scope R-a, conditions 2-3, C-1, C-2 |
| **P1a** | **Build at capture (Step-6 rider 2) — the window is BOUNDED TO ONE DEPLOY INTERVAL.** Source: the staging checkout's reflog, `ssh deploy@<staging> "git -C /home/deploy/dawntrader reflog --date=iso"` — every `dt-deploy` is a `reset: moving to <sha>` entry with its time (not a `dt-sql` call; no database). ⚠️ `/home/deploy/dawntrader-deploy.record` is NOT a history: `dt-deploy.sh:582` overwrites it (`cat > "$RECORD"`), so it holds only the latest deploy. **Measured 2026-12-23 ~20:30Z:** the newest entry is `bf656884c` at 2026-12-07 08:39:17Z, so a hot window starting after that time plus the restart gap sits wholly inside one build. The runner reads the reflog at extract time; the window's lower bound is max(hot-horizon start, last reset + restart gap), its upper bound min(now, any later reset); the manifest names `build_sha` and both reflog lines. If the bounded window cannot reach P8's over-draw, the report says so — the window is never stretched across a build. | ruling, §7 |
| **P2** | **The settings snapshot**: one `dt-sql` read of `module_constants` in the extract, sha256'd; the replay warms every module from it through `_seedModuleCacheForTests`; a key the replay asks for that the snapshot lacks throws. **Manifest line (C-4):** `_seedModuleCacheForTests` sets `lastRefreshedAt` to `Number.MAX_SAFE_INTEGER` (`module-constants-service.ts:322`), so the seeded replay is fresh-forever; harmless here only because the settings-age gate sits on the OPEN path (`settings-staleness-gate.ts`, `active-execution-engine.ts:7789`), not in detect — **a replay extended past detect would inherit a silent staleness bypass.** | §3, C-4 |
| **P3** | **No database, proven:** the replay's vitest config replaces `server/db.js` (and `storage`'s use of it) with a module whose every call throws `W20C: database touched at <stack>`. Positive control: a planted `getConstant` for an un-snapshotted module makes the run fail. | Δ4, §3 |
| **P4** | **The replay** `vitest run --config vitest.w20c.config.ts`, reading only the extract folder (path from an env var; absent ⇒ the suite skips, so CI never runs it): per row clear the MCE cache, clear the regime-phase store, **`resetNullReason()` (C-3: the tracker is process-global; `signal-orchestrator.ts:3195-3197` — without a reset the read "inherits the LAST value set by ANY strategy, symbol, or even a VTS cycle"; precedent `silent-strategy-adaptive-flow-pattern-replay.mjs:113`; the compared set includes the decline reason, `SYSTEM_MANUAL.md:12362` `strategy_internal`, so this is a parity confound, not hygiene). `active-funnel-tracker` module state IS touched by the detect path; the replay is strictly serial (one row at a time, no `Promise.all`), which is the condition both `active-funnel-tracker.ts:20-21` and `:414-418` state, and its counters are never read by the comparison,** set the fake clock to the row's capture time, point persistence at a temp folder, `computeContext`, then the row's strategy detector with that lane's settings. | §3, §4 |
| **P5** | **Lane settings trace** at Step 3: which `settings` object reaches `signal-orchestrator.ts:3199`; the replay uses it for paper rows and `vts-runner.ts:346` for VTS rows. Until traced, paper rows are not replayed. | §4 |
| **P6** | **Modulator agreement split:** the extract joins each row's `pair_scan_archive` row at capture; the replay compares its seven computed modulator inputs to the archived ones. A row whose inputs disagree is reported **input-divergent**, not detect-divergent — the same discipline as the hash leg. Step 3 confirms the seven fields are on the archived row before relying on it. | §4 |
| **P7** | **Settings-era split:** parity reported split by `constants_hash` equal / not equal to the snapshot's. | §4 |
| **P8** | **Reporting floor — RULED (Langston `1585393449220177941`), PRE-REGISTERED HERE BEFORE ANY ROW IS SAMPLED.** (a) **The quantity compared to 99 % is the one-sided 95 % Clopper-Pearson LOWER BOUND on parity**, never the point estimate; below 99 % reads INCONCLUSIVE, never tuned on. (b) **The k → n schedule that follows**, k = divergences in the deciding cell: **k=0 → n ≥ 300 · k=1 → 475 · k=2 → 630 · k=3 → 776** (Langston's figures; re-derived exact minima are 299 / 473 / 628 / 773, so each published floor is ≥ exact and the stricter one binds); n = 300 is the smallest n at which a PERFECT sample can clear 99 % at all — it tolerates no miss. (c) **The floor binds the CELL that produces the reported figure** (after P6 input-divergent removal and the P7 hash split, inside P1a's single build), not the lane's raw draw. OBJ-0 over-draws by a factor stated as a prediction in the manifest before sampling (derived at Step 3 from the extract's per-cell counts); the report shows the funnel drawn → under-30-bars dropped (`H:251-267`) → input-divergent → hash-unequal → n (P1a bounds the draw to one build, so there is no build split), with k beside it. ~~"At n = 300 one divergence moves the figure 0.33 pp"~~ — a point-estimate argument, withdrawn. | §5, scope OBJ-3, ruling |
| **P9** | Scope objectives as written: OBJ-0 sampler (stride neutered → histogram toward densest days), OBJ-1 hash leg (corrupted-bar control), OBJ-2 fed scalars with the `ind_atr` perturbation control, OBJ-3 per lane, OBJ-4 tripwire. Unchanged by this audit. | scope §5 |
| **P10** | **Step 10:** `DELETED_COMPONENTS_LOG` amendment **on the `:1781` row** with ledger row 45 quoted (Δ1); System Impact Map component 6 (consumer, warm-settings and clock dependencies); System Manual `:12362` lane coverage; `#206` cross-reference; `SPRINT_TO_LIVE_PLAN` row 107. | Δ1, §6 |

**UNAUDITED:** the other strategy detectors' settings reads (§3, covered by P2/P3's throwing controls, not by reading); the seven `pair_scan_archive` modulator fields (P6, confirmed at Step 3).

---

### 8a. STEP-2 RULING FOLD (Langston `1585393449220177941`, re-derived at `4c26ec4d2`)
- **C-1** `dt-sql` invocation → P1 (each cited line read: `:26`, `:87`, `:122-123`, `:350-351`, `:364`, `:374`). **C-2** not causing a lock → P1 (`:55-59`, `:88`). **C-3** `resetNullReason()` + funnel-tracker statement → P4 (`signal-orchestrator.ts:3195-3197` at `server/services/`, `active-funnel-tracker.ts:20-21`, `:414-418`). **C-4** fresh-forever seed → P2 (`module-constants-service.ts:322`).
- **P8 ruling** → P8 (a)(b)(c); the k → n schedule re-derived by exact binomial search (k=0..3 ⇒ 299/473/628/773).
- **Step 6 N/A approved**, two riders → P1 manifest sha, P1a build axis; §7's reason corrected.

## 9. AUDIT AIDS RUN

Recorded at `git rev-parse HEAD` = `7b7413e81642da062c2cbfe1cf670f59765d6ca2`, clean tree except the untracked `.claude/launch.json` (local config, never committed).

| aid | command | result and disposition |
|---|---|---|
| code search | not run — the components this batch reads are imported, not changed; the census in §3 was a hand trace of `computeContext` and `detectVWAPPullback` at the ref | — |
| census | not run — the batch adds a script under `scripts/`, which is outside both TypeScript programs, so census and code search cannot see it; the detect-path surface is §3's hand trace | — |
| history | not run — no existing file changes; the provenance of the retired harness is the archive and `35c2c350c` (scope Δ1) | — |

**"cannot see" lines:** none quoted because no aid ran; **`scripts/` is outside both TypeScript programs and the census does not say so** — the new runner is invisible to every aid.

**The eight blind-spot lines:**
1. Two value lists agreeing — **touched:** the snapshot's settings against the keys the detect path asks for; P2 throws on a missing key rather than comparing lists.
2. Literal copies of a list — **touched:** `HOT_HORIZON_SQL` is imported, never copied (scope D2; the hot-horizon unit fence counts copies).
3. Properties and fields — **touched:** the MCE cache and the regime-phase store are object properties; handled by explicit clears (P4).
4. Sibling producers of one label — N/A, the harness produces no label another component reads.
5. What a site MEANS — **touched:** an empty or short result from `dt-sql` versus a failed read (§2, exit 1 and the count control).
6. Error paths — **touched:** every `dt-sql` exit (§2); a swallowed first refresh (`MCE:389-395`) is prevented by warming from the snapshot.
7. A library's own behaviour — **touched:** vitest's fake clock; P4's per-row determinism control (replaying the same extract twice, byte-identical) covers it.
8. Files outside the TypeScript programs (`scripts/`) — **touched:** the runner lives there.

---

## 10. REVIEWER RECORD
- REVIEWER r1: object handed (the archived harness and the detect-path entry points at `7b7413e81`) · *"follow the call graph and list every database touch, every no-database seeding route, and every clock or process-state dependency"* · hits folded into §3-§4; the census claims §3-§4 rest on were re-derived: `H:128-133`, `H:390-396`, `module-constants-service.ts:314-324`, `regime-phase.ts:126-130` and `:330-336`, `vts-runner.ts:346`, `signal-orchestrator.ts:2921`, `:3199`, disposition-ledger row 45 `:405-406` · re-derived y.

---

## 11. PLAIN-LANGUAGE SUMMARY

The batch rebuilds the replay tool that checks whether today's code makes the same decisions our records say it made, which the Phase 25 calibration needs before it can trust those records. The audit found the trading code cannot run without its settings loaded and reads the clock directly. So the plan takes a copy of the settings with the records, runs the replay in a sealed setting where any attempt to reach the database fails loudly, and sets the clock to each record's own time. It runs on recent data only, once the paper records exist, because older archived data cannot help the paper lane pass.
