# B-EPOCH-PARITY-FENCE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture
Batch: B-EPOCH-PARITY-FENCE · plan row 99 (KD-207 r4; MASTER_PLAN §2 CC-B item 6) · owner CC-B (NEW Claude)
Scope: `B_EPOCH_PARITY_FENCE_SCOPE.md` r3 (`178413886`), Langston PROCEED `1579320406131740763` with six amendments, all folded below.
Read ref: **`5b15035aa`**. Code-identical to the current head **`bfa074ccb`** for every path this audit reads: `git diff --stat 5b15035aa bfa074ccb -- server shared drizzle scripts/db-migrate.ts scripts/dt-deploy.sh scripts/build-server.mjs scripts/codex-export scripts/analysis` lists only nine files under `scripts/analysis/paper_standard/`, none of which names `calibration_epoch` (the one analysis reader, `b_xstock_fee_contract_deploy_baselines.sql:150`, is identical at both refs). Every `path:line` below resolves at either ref.
Database reads: staging through `dt-sql` (`dt_reader`), 2026-12-07.

---

## 0. PREVIOUSLY STATED / NOW / REASON

| # | PREVIOUSLY STATED (scope r3 or Step-1 dispatch) | NOW | REASON |
|---|---|---|---|
| 0.1 | scope objective 6: writers `storage.ts:3368`/`:3372`, `:4183`, `:4411`, `vts-trade-persistence.ts:141` | **the same five insert lines, confirmed the only ones** — but `:141` is reached from **five** callers, one of them a boot path the scope did not name (`vts-trade-persistence.ts:427`, a CARRY path) | A6.1, A6.2 |
| 0.2 | scope objective 6: "the full list of `closed_trades` updaters is a Step-2 census item" | **12 drizzle update sites across the two paper tables plus 5 raw-SQL ones; three take an open-ended patch and could overwrite the stamp** (r1 draft said two; `closePaperXstockTrade` `:3629` was mislabelled a fixed list); **two more (`:3436`, `:3583`) spread a wide-typed local whose values are fixed today — narrowed by type** (r2 called them fixed lists) | A6.8 |
| 0.3 | scope §1 header: refs read at `275873d40` | `5b15035aa` (= `b263e0aeb` for code) | origin moved during Step 1 |
| 0.4 | scope objective 6: a column with **no default**, one deploy | **two-deploy bridge** (deploy A adds `NOT NULL DEFAULT 0`, deploy B drops the default) | `dt-deploy` migrates while the OLD code still serves (A6.5) |
| 0.5 | scope objective 6: "Historical rows stay NULL" | **history filled with reserved `0`** (option (i)) | Langston amendment 1 |
| 0.6 | scope objective 7: "Four more files mention the epoch and are not bumps" | **three** (16 forward files = seed + 12 epoch writers + 3 non-writers) | Langston amendment 5; literal grep over `drizzle/migrations`, forward files only (A7.1) |
| 0.7 | scope objective 7: the `*` writers b45/b47 may be back-filled as `writer-unrecovered` | **hand bumps through the canonical write path, cited to their completion reports**; zero `writer-unrecovered` rows | located: `B_4_5_COMPLETION_REPORT.md:11/:13/:19`, `B_4_7_COMPLETION_REPORT.md:4/:39` (A7.2 shape 4) |
| 0.8 | scope objective 9: the dead `calibration_state` columns are paper-table only | **the same NOT NULL default column is also on `vts_open_trades` (kept, objective 10), and a nullable one on `exit_strategy_alternates`** | dt-sql `information_schema`, A9 |

---

## 1. SOURCES READ — ALL SIX

| # | source | read | what it gave |
|---|---|---|---|
| 1 | **Code** at the ref | storage.ts `:197-219`, `:251`, `:690-758` (interface), `:3353-3372`, `:3376-3383`, `:3592-3634`, `:3980-4030`, `:4183`, `:4220`, `:4399-4411`; `shared/schema.ts:2984-2988`; `dashboard-metrics.ts:117-169`; `calibration-epoch.ts:60-70`; `run-mode-controller.ts:34-36`; `module-constants-service.ts:51`, `:297-307`, `:316-322`, `:449-462`, `:545-566`, `:567-612`; `b72-warmup.ts:100`, `:221-241`; `active-execution-engine.ts:6310`, `:6410-6466`, `:8300-8335`, `:8440-8475`, `:8562-8578`; `active-engine-service.ts:570-575`; `vts-service.ts:1127-1136`; `data-archive/refusal-capture.ts:259-266`, `:318`, `:378`; `data-archive/archive-batch-writer.ts:171-254` and its six `registerArchiveTable` callers; `trade-record-restore.ts:62`, `:85-115`; `vts-trade-persistence.ts:106-141`, `:194-283`, `:340-345`, `:396-427`; `vts-runner.ts:1035`, `:1175`, `:1242-1290`, `:2689`, `:5308`, `:5458`; `scripts/db-migrate.ts:64-65`, `:152-155`, `:171-193`, `:227-243`; `scripts/dt-deploy.sh:337-357`, `:408+`; `scripts/build-server.mjs`; all 16 forward migrations and 10 rollback files mentioning `calibration_epoch`; `2026-11-13-b-close-writer-costs-drop-defaults.sql:10-34` | everything in §2 |
| 2 | **Database + runtime** | `module_constants` epoch rows (8 cells, values + `updated_by`); `_migrations.applied_at` for the 14 deployed epoch files; `information_schema.columns` for `calibration_state` / `calibration_epoch`; `closed_trades` row count (2391, paper only); #901 SQL-vs-TS count (534 vs 530) | A1, A6, A7, A9 |
| 3 | **System Impact Map** | `:3940-3941` (calibration epoch entry); searched for observation-epoch functions | stale entry + a silence (§5) |
| 4 | **System Manual** | `:3838` (observation epoch), `:5923` (epoch boundaries) | one contradiction with objective 1 (§5) |
| 5 | **Ledger + reports** | `RUNNING_ISSUES` #900, #901, #902, #910, #1045; `B_4_5_COMPLETION_REPORT.md`; `B_4_7_COMPLETION_REPORT.md`; the 11-13 precedent migration; `B_EPOCH_KEYING_PARITY_PRE_AUDIT.md`; `B_OBSERVATION_EPOCH_PRE_AUDIT.md` | §9.5(b-ii): no finding below re-files a decided item; #902 stays PM bundle item 10 (`1579314939653390368`) |
| 6 | **`bridge/canonical/`** | N/A — every component touched was built between 2026-06-10 (epoch seed) and 2026-11-13; all post-date the 2026-01/02 governance change | stated, not skipped |

### 1.1 What the audit aids could not see (quoted from the census run, `census.mjs --symbol getCalibrationEpoch`)
Run at `7ed72e8e8` (code-identical to the read ref): 4 type-aware uses in 4 files, 0 entry points touching the target. Its own "cannot see" lines:
- raw SQL strings (table and column names in sql`...` or text queries)
- string-keyed access (obj[name], route strings, config keys, JSON)
- dynamic import() with a computed path, require() of a computed path
- JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files
- TypeScript outside both tsconfig includes: `scripts/` is the largest
- routes reached by HTTP string
- systemd units and cron on a host; PM2 runs `dist/` by assumption
- entry points not using .start / setInterval / cron (setTimeout chains, listeners, queue consumers)

**Not stated by the census and written here by hand: `scripts/` is outside both TypeScript programs.** This batch touches `scripts/db-migrate.ts`, `scripts/dt-deploy.sh` (read only), `scripts/build-server.mjs` (read only), `scripts/codex-export/export-data.sql` and `scripts/analysis` SQL — each was read by hand at the ref.

### 1.2 The eight blind-spot lines
1. **Two value lists agreeing** — TOUCHED. `LearningSource` (`'paper_sim' | 'live' | 'vts'`) vs the `module_constants` keys vs the new ledger's `source` CHECK. Compared by hand: the 8 live rows use exactly those three sources; the ledger CHECK is written from the same three and the fence asserts equality with the type (P7.6).
2. **Literal copies of a list** — TOUCHED. The 16-file epoch-migration list appears in the scope, this document and (new) the static fence's frozen pre-ledger list. Compared by hand against `git grep -l calibration_epoch -- drizzle/migrations` at the ref (A7.1).
3. **Properties and fields** — TOUCHED. The new `calibrationEpoch` field on three insert types and on the in-memory VTS trade object. The writer census was taken by `git grep` on `insert(<table>)` plus the raw-SQL `INSERT INTO` grep, and the updater census the same way on `update(<table>)` plus raw `UPDATE`, not by the symbol census (A6.1, A6.8).
4. **Sibling producers of one label** — TOUCHED. The observation-epoch start date: producer storage `:4027-4029`; sibling reader `paper-reset-3000.ts:292` reads the explicit row directly (A3).
5. **What a site MEANS** — TOUCHED. The SQL `q` CTE filters BOOKED / `exit_price > 0` / mode BEFORE the epoch; the TS predicate returns before checking `closedAt` (A2, Langston amendment 4).
6. **Error paths** — TOUCHED. Cold-cache throw inside each writer; caller handling at `active-execution-engine.ts:8326`/`:8455`, `trade-record-restore.ts:101`, the five `insertOpenTrade` call sites (A6.4).
7. **A library's own behaviour** — TOUCHED. PostgreSQL `ADD COLUMN ... NOT NULL DEFAULT <constant>` fills existing rows without a table rewrite (PG 11+); drizzle `integer().notNull()` with no `.default()` makes the field required on the insert type. **Both are library claims, NOT RE-READ; Step 3 proves the drizzle one with `tsc` (an omitted field must fail to compile) and the Postgres one on the CI database.**
8. **Files outside the TypeScript programs** — TOUCHED. See 1.1.

---

## 2. AUDIT FINDINGS

### A1 — Two start-date resolutions (#901) — objective 1
- **A1.1** SQL legs: `closed_at >= COALESCE((SELECT ts FROM epoch), '-infinity')` (storage `:3994`) and `((SELECT ts FROM epoch) IS NULL OR opened_at >= (SELECT ts FROM epoch))` (`:4008`). With no explicit row, the SQL applies no floor.
- **A1.2** The return falls back: `first_trade = (SELECT min(closed_at) FROM q)` (`:4012`); `epochStartedAt: explicit ?? first_trade` and `epochIsExplicit: !!explicit` (`:4027-4029`). routes.ts feeds that value to `clampWindowToEpoch` (`:12318→:12320`, `:12719→:12725`). **`first_trade` is circular as a floor** — the min of the population it then filters (Langston PROCEED ruling).
- **A1.3** Live: SQL count 534 vs TS count 530 (dt-sql, 12-07, paper `closed_trades`, n=2391).
- **A1.4** The System Manual `:3838` states "absent a marker it is the first trade" — it documents the fallback objective 1 removes (§5).

### A2 — Row-level parity (#900) — objective 2
- **A2.1** TS: `isInObservationEpoch` (`dashboard-metrics.ts:117`, body `:118-122`) returns `true` when there is no epoch **before** it looks at `closedAt`; `countedTrades` (`:147`) applies its own filters.
- **A2.2** SQL `q`: `closed_at IS NOT NULL` (`:3988`), BOOKED (`:3991`), `exit_price > 0` (`:3992`), `mode = ${mode}` (`:3993`).
- **A2.3** So the parity object is `countedTrades` + `isInObservationEpoch` together, not the predicate alone (amendment 4). Missing case: **no epoch + null `closedAt`** — the SQL excludes it at `:3988`; the TS predicate admits it and relies on `countedTrades` to drop it. That case and its mutation are not tested today (Langston C-1 note at storage `:3876-3878`).
- **A2.4** Test model: `b-phantom-fill-reconstruct-fence.test.ts` (row fixtures through both sides, mutation-proved).

### A3 — Consumer census — objective 3
Readers of the observation epoch at the ref: the six routes.ts sites with their two clamp calls (`:12318→:12320`, `:12719→:12725`), `clampWindowToEpoch` (`dashboard-metrics.ts:165`), `computeRollingEarnings` (`:169`), and `paper-reset-3000.ts:292` (reads the explicit row directly, not through storage). The existing `b-epoch-reader-census-fence.test.ts` is the place to pin the list.

### A4 — #910 unscoped sites — objective 4
Deliberately session-anchored, not epoch-scoped: `daily-loss-budget.ts:151`, `guardrail-settings.ts:92`, `:213`, routes `:12203`, `:12481` (#618). `getDailyRealizedPnlSince`'s one caller is routes `:4505` (live-only main Dashboard earnings chart, #902 class — recorded, not scoped; main Dashboard off-limits, Kyle 2026-10-19).

### A5 — The runtime resolver — objective 5
- `getCalibrationEpoch(source, assetClass?)` (`calibration-epoch.ts:60`): most-specific key wins, throws on a non-finite value or a value `< 1` (`:64`). Census: 4 type-aware uses in 4 files — the declaration, `active-execution-engine.ts:6433/:6445` (Welford store at close), `vts-service.ts:1127` (VTS close), `data-archive/refusal-capture.ts` (refusal `gate_decision` JSON).
- Other readers: `b72-warmup.ts:229` reads the cache directly for the boot assertion (`:221-241`, its own `< 1` check at `:233`); `scripts/analysis/b_xstock_fee_contract_deploy_baselines.sql:150`; the migrations. `data-archive/refusal-outcome-resolver.ts:314/:352` reads an epoch **already stored** in a refusal's `gate_decision` JSON through `intOrNull` (`:234-237`, integers only) — it reads a recorded value, not the setting, so it is not a resolver.
- **No runtime writer of `calibration_epoch` rows exists** — every write is a migration or a hand bump. The service's one write function is `setConstant` (`module-constants-service.ts:575`, docblock `:567-574`: insert … on conflict update, then `prefetchModule` at `:612`); its only callers at the ref are `passive-archive/universe-loader.ts:655/:656/:679/:680`, all on the perp-universe module, never `calibration_epoch`.
- **A5.1 cache behaviour:** prefetched at boot (`b72-warmup.ts:100`), refreshed in the background every `CACHE_TTL_MS` = 60 s (`module-constants-service.ts:51`, interval `:552`), swap-on-success so a failed refresh keeps serving the old value (`:545-566`); the sync reader warns on stale serve but still returns the value (`:459-462`). `invalidateModuleCache` (`:297-300`) only marks the entry expired — the sync reader does not check expiry, so it keeps serving. Only `clearModuleConstantsCache` (`:305-307`, `cache.clear()`) makes the module cold, and a cold read throws (`:454-458`, "is not warm"). **Neither function has a non-test caller at the ref** (`git grep`, tests excluded); `_seedModuleCacheForTests` (`:316-322`) is test-only.
- **A5.2 the cold-cache refusal arm has never been exercised live** — the boot assertion keeps the cache warm and nothing at the ref invalidates `calibration_epoch` at runtime. Labelled so; the batch's tests exercise it, staging cannot.
- **A5.3 The resolver does not check for a whole number.** `:64` refuses a non-finite value or one below 1, so a setting of `1.5` would be returned as an epoch. Every live setting is a whole number today (the A7 chain reconciles all eight), so this is a guard against a bad hand bump, not a live defect. For a stamp written into an `integer` column it matters: the writer must refuse, not store a rounded or rejected value.

### A6 — The stamp — objective 6
- **A6.1 Writer census.** `git grep insert(closedTradesTable|activeOpenPositions)` at the ref, server + scripts + shared (positive control: the known `:3368` site returned), and the raw-SQL `INSERT INTO` grep for the three tables (tests excluded):

| site | function | table | callers |
|---|---|---|---|
| storage `:3368` (in tx) / `:3372` | `createClosedTrade` | `closed_trades` | `active-execution-engine.ts:8326` (sole) |
| storage `:4183` | `restoreOpenTradeRecordForPosition` | `closed_trades` | `trade-record-restore.ts:101` (sole) |
| storage `:4411` | `createActiveOpenPosition` | `active_open_positions` | `active-execution-engine.ts:8455` (sole) |
| `vts-trade-persistence.ts:141` (raw SQL) | `insertOpenTrade` (`:138`) | `vts_open_trades` | `vts-runner.ts:1175` (shadow), `:2689`, `:5308`, `:5458`, **`vts-trade-persistence.ts:427`** |

  **Inserts whose table name is a variable** (a literal grep for the three table names cannot see them, so each was resolved to its table at the ref): `data-archive/archive-batch-writer.ts:248-250` (`INSERT INTO "${tableName}"`) serves only the tables registered with it — `exit_decision_archive` (`exit-decision-archiver.ts:48`), `macro_feed_archive` (`macro-feed-archiver.ts:28`), `pair_scan_archive` (`pair-scan-archiver.ts:55`), `signal_eval_archive` and `signal_eval_provenance` (`signal-eval-archiver.ts:106-107`), `switch_on_shadow_evidence` (`switch-on-evidence-sink.ts:42`); `xstock-ohlc-cache.ts` writes `SNAPSHOT_TABLE_15M/60M` (`:137-138`) = `xstock_spot_ohlc_15m_snapshot` / `_60m_snapshot` (`xstock-snapshot-policy.ts:39/:46`); `scripts/b-new-34b-prewarm-snapshot.ts:178/:201` writes those snapshot substrates (header `:77`); `server/scripts/perpfeed-gate-test.ts:77` writes its `PARENT` table (`:47`), `xstock_perp_ohlc_1m`; `data-archive/refusal-capture.ts:466` writes `LEDGER_TABLE` = `refusal_capture_ledger` (`:59`). **None is one of the three stamped tables.**

  Test-only inserts (fixtures to amend): `b-killswitch-window` `:150/:155/:171/:179`, `b-loss-window-operator-closes-db` `:93/:115`, `b-symbol-class-identity-open-key-db:99`, `b-vts-rest-deadline-paper-maker-db:46`, `b-xstock-paper-trade-transition-db` `:35/:40`, `b-balance-truth-mode-partition-fence:119`, `b-sizing-inc2b-cooldown-db` `:37/:64`; unit mocks `b79-0g-vts-trade-persistence.test.ts` `:92/:150/:162/:176/:188/:206`, `reorg-b4-shadow-table-isolation.test.ts:135`.
- **A6.2 The missed writer.** `bootstrapOpenTradesFromMemory` (`vts-trade-persistence.ts:396`) inserts `{...trade, assetClass: reResolved}` through `insertOpenTrade` at `:427`. Its sole caller is `rehydrateOpenVtsTrades` (`vts-runner.ts:1247`, call `:1278`), which runs at boot and takes this branch only when the table returns no open rows and the in-memory map is non-empty (comment: "first deploy of B79.0g"). It re-inserts an already-open trade, so it is a **carry** path like `:4183`: it must keep the trade's stamp, never re-resolve. Tested at `b79-0g-vts-trade-persistence.test.ts:131-198`.
- **A6.3 Where the mode lives.** storage `:4405-4406` (the P-6 mode-authority comment): the writer, not the caller, owns the mode stamp. `tradingModeToRunMode`: paper → `'paper_sim'`, else `'live'`. VTS rows use `'vts'`. Asset class is on every write already (`assetClass: _tradeClass`, `active-execution-engine.ts:8329-8334`).
- **A6.4 Error paths.** Open path order: `createClosedTrade` (`:8326`) → awaits (volume cache, `:8440-8452`) → `createActiveOpenPosition` (`:8455`). A throw from `createClosedTrade` happens before any position exists; in paper mode the fill is internal, so a refusal there leaves no exposure. The existing dedup branch already deletes an orphaned record when the position write loses a race (block `:8568-8578`, comment `:8562-8567`). Restore returns typed refusals (`trade-record-restore.ts:85-115`) and rebuilds the record **from the locked position** (`makeRestoredRecord(mode, lockedPosition, ...)`), so its carry source is the position row's stamp.
- **A6.5 The migrate window.** `dt-deploy.sh` builds, asserts `dist/BUILD_SHA` equals the sha (`:352-353`), then runs `npm run db:migrate` **before** the restart (`:355-357`, "F1: the SYSTEM_MANUAL:12734 invariant"). The old code serves during and after the migration until the restart. Precedent: the 11-13 migration (`:10-11`: "dt-deploy runs db:migrate BEFORE pm2 restart"; rollback order reversed `:30-34`). A `NOT NULL` column with no default would make every old-code insert fail in that window. **The installed deployer was read too, because a deploy does not install it (#1004):** `/usr/local/bin/dt-deploy` on staging (SHA-256 `a3b7dd01…`, read 2026-12-07) runs `npm run db:migrate` at `:357` and `pm2 restart dawntrader` at `:368` — the same order as the repo copy.
- **A6.6 Cross-row agreement.** One paper trade writes two rows, separated by awaits. The cache refreshes every 60 s and a bump migration can land while the engine runs (A6.5). So the record and the position of one trade can carry different epochs if a bump lands between the two writes. Rare (a bump is a deploy event), but possible, and today nothing would show it.
- **A6.7 No table carries an epoch column today** (dt-sql `information_schema`, positive control: the same query returned the four `calibration_state` columns).
- **A6.9 No database trigger writes these tables.** dt-sql over `pg_trigger` joined to `pg_class`, 2026-12-07: zero triggers, internal ones included, on `closed_trades`, `active_open_positions`, `vts_open_trades` and `paper_trades`; positive control in the same read: 388 triggers database-wide. So the A6.1 insert census and the A6.8 updater census are not bypassed by a trigger. No migration defines a function or trigger on them either (text grep of `drizzle/migrations/*.sql` — weak, the database read is the evidence).
- **A6.8 Updater census — who can change a stamped row after insert.** `git grep` for `update(closedTradesTable|activeOpenPositions)` at `bfa074ccb` (server + shared + scripts, tests excluded; no server or shared file changed since `5b15035aa`), plus the raw-SQL `UPDATE` grep for the three tables. Twelve drizzle update sites, all in `storage.ts`:
  - `closed_trades` (8): `:899` (`closeOpenTradesForHardReset`, fixed column list), **`:3382` (`updateClosedTrade`, `.set(updates)` — an open-ended patch typed `ClosedTradeWrite<Partial<ClosedTrade>>`, `:3376`)**, `:3464`, `:3499` (fixed column lists), **`:3436` and `:3583` (the two pending-maker position transitions — `.set({ ...update, metadata… })` where `update` is declared `ClosedTradeWrite<Partial<ClosedTrade>>`, `:3429` / `:3573`; today the value is `change.stamp` (`Pick` of five entry-stamp columns, `:251`) or a literal object, so nothing reaches the epoch, but the declared type would admit it once the column exists)**, **`:3629` (`closePaperXstockTrade`, impl `:3592`, interface `:705` — `const { metadata, ...close } = updates` then `.set({ ...close, …metadata merge })`, `:3628-3634`; an open-ended patch typed `PaperXstockCloseWrite` = `ClosedTradeWrite<Partial<Omit<ClosedTrade, 'id'|'mode'|'assetClass'|'symbol'|'quantity'>>> & { closedAt; closeReason }`, `:219`)**, `:3664` (`mergeClosedTradeMetadata`, the `metadata` column only).
  - `active_open_positions` (4): `:3410`, `:3558`, `:4186` (fixed column lists), **`:4447` (`updateActiveOpenPosition`, `.set({...updates, lastUpdated})` — open-ended, typed `Partial<ActiveOpenPosition>`, `:4446`)**.
  - Raw SQL: `vts-trade-persistence.ts:194/:205/:240/:283` (`UPDATE vts_open_trades`, each a fixed column list) and `scripts/xstock-hollow-recut.ts:141` (`closed_trades.exit_book_state` only).
  - **So seven fixed-list or single-column sites cannot touch the stamp; two pending-maker transitions spread a wide-typed local whose values are fixed today (above); and three open-ended paper updaters can:** once the column is in the drizzle type, `Partial<…>` admits `calibrationEpoch`, and any caller could overwrite it. None does today, because the field does not exist yet. Call lines at `bfa074ccb`, tests excluded, each read at its line (not a `git grep -c` line count):
    - `updateClosedTrade` (4): `active-engine-service.ts:575`; `active-execution-engine.ts:2539`, `:2888`, `:6320`.
    - `updateActiveOpenPosition` (12): `active-execution-engine.ts:1403`, `:1436` (both pass `as any`), `:2522`, `:4122`, `:4250`, `:4292`, `:4351`, `:5016`, `:5130`; `trade-record-restore.ts:62` (`as any`); `trailing-exit-controller.ts:678`, `:686`.
    - `closePaperXstockTrade` (2): `active-engine-service.ts:570`; `active-execution-engine.ts:6310`.
  - *(r1 draft listed `:3629` as a fixed list and counted two open-ended updaters; the r2 reader caught it and it was re-read at the ref.)*

### A7 — The boundary ledger — objective 7
- **A7.1 Census (instrument reach stated: a literal `git grep -l calibration_epoch` over `drizzle/migrations` forward files — a grep of migration text, not a census of writers).** 16 files: the seed `2026-06-10-item4-step2-calibration-epoch`; 12 epoch writers `06-11c`, `06-12a`, `09-02`, `09-03`, `09-11`, `09-15`, `09-18`, `09-19`, `09-30`, `10-17`, `11-07`, `11-08`; 3 non-writers `09-21` (geometry baseline), `12-06-b-netev-refusal-instrument`, `12-06-b-netev-refusal-outcome` (both not deployed).
- **A7.2 Four shapes:**
  1. +1 UPDATE — guarded by `updated_by` (`06-12a:27-30`, `09-02:23-29`, `09-30:24-30`), by a fee change (`09-11:84-88`), or by a pre-image fence with `RAISE` (`8a-p3:31`, `p4b:31-34`, `p4b-c1:29`, `incb:30`, `kd19:26`, `1250:25`). `06-12a`, `09-02`, `8a-P3`, `8a-P4b` do not set `updated_at` — so `updated_at` cannot date a bump (ADJUSTMENT_FRAMEWORK epoch rule 7 already says date by deploy).
  2. Absolute INSERT — the seed `'1'` ×3; `09-03:57-59` paper_sim xStock `'3'`.
  3. Derived INSERT at wildcard+1, `ON CONFLICT DO NOTHING` — `06-11c:247/:249`, `06-12a:32-35`, `09-11:91-97`, `8a-p3:37-43`.
  4. **Hand bump through the canonical write path** — B-4.5: vts / paper_sim / live 1→2 after R1 `86cff45c4` (`B_4_5_COMPLETION_REPORT.md:11/:13/:19`), time bounded between 06-10 21:02:58Z and 06-11 ~00:14Z; B-4.7 chunk A: vts 2→3 at deploy `b8ab812de` ~00:14Z 06-11 (`B_4_7_COMPLETION_REPORT.md:4/:39`). Live `updated_by` = `b45-fee-epoch-bump` / `b47-chunkA-regime-epoch-bump` matches.
- **A7.3 Per-cell chains — every cell reconciles to live, no breaks:**

| cell (source, class) | chain | live (dt-sql 12-07) | live `updated_by` |
|---|---|---|---|
| live, * | seed 1 → B-4.5 2 | 2 | b45-fee-epoch-bump |
| paper_sim, * | seed 1 → B-4.5 2 | 2 | b45-fee-epoch-bump |
| vts, * | seed 1 → B-4.5 2 → B-4.7 3 | 3 | b47-chunkA-regime-epoch-bump |
| vts, xstock | 06-11c create 4 → 06-12a 5 → 09-02 6 → 09-11 7 → 09-18 8 → 09-30 9 → 11-07 10 → 11-08 11 | 11 | b-price-side-1250 |
| vts, crypto | 06-12a create 4 → 09-02 5 → 09-15 6 → 09-30 7 → 11-07 8 | 8 | b-price-side-kd19 |
| paper_sim, xstock | 09-03 create 3 → 09-11 4 → 09-18 5 → 09-19 6 → 10-17 7 → 11-08 8 | 8 | b-price-side-1250 |
| paper_sim, crypto | 09-15 create 3 | 3 | 8a-p3 |
| live, xstock | 09-11 create 3 | 3 | fee-contract |

  **Arithmetic, argued (amendment 3):** Σ(live − 1) = 1+1+2+10+7+7+2+2 = **32** = **16** migration UPDATE increments + **4** hand bumps (B-4.5 ×3, B-4.7 ×1) + **12** carried in at derived creation (vts,xstock 3 · vts,crypto 3 · paper_sim,xstock 2 · paper_sim,crypto 2 · live,xstock 2). Ledger rows to back-fill: **8 creations + 20 bumps = 28**.
- **A7.4 Deploy dates** (`_migrations.applied_at`, UTC): item4 06-10 21:02:58 · 06-11c 06-11 22:16:04.449 · 06-12a 06-11 22:16:04.508 · 09-02 09-02 08:49:37 · 09-03 09-03 18:17:59 · 09-11 09-11 20:09:37 · 09-15 09-15 11:59:22 · 09-18 09-19 00:02:32 · 09-19 09-19 00:54:05 · 09-21 09-20 21:19:29 · 09-30 10-06 15:44:53 · 10-17 10-17 07:55:59 · 11-07 11-07 15:14:58 · 11-08 11-07 19:06:15. **The file date is not the deploy date** (09-30 deployed 10-06, eight minutes before the scoreboard epoch 10-06T15:52:57.213Z).
- **A7.5 No deploy sha is recorded anywhere for a migration.** `db-migrate.ts` writes only `_migrations(name, applied_at)` (`:64-65`, `:192-193`). `dt-deploy` knows the sha (`:337`) and overwrites its RECORD each deploy (`:408+`). `dist/BUILD_SHA` is written by `scripts/build-server.mjs` and is present at migrate time (`:352-353` runs before `:355-357`).
- **A7.6** Table name `calibration_ledger` is taken (`09-11:69` updates it) — the new table needs another name.

### A8 — The workflow line — objective 8
`workflow-02-audit-and-plan` has no pointer to the per-item outcome-neutral / epoch-resetting rule. One line closes it.

### A9 — The dead `calibration_state` columns — objective 9
- Live columns (dt-sql): `active_open_positions` and `closed_trades` — NOT NULL, default `'pre_calibration_xstock_2026_05'`; `vts_open_trades` — same; `exit_strategy_alternates` — nullable, no default.
- `shared/schema.ts` declares none of them and no insert names them (11-13 `:17-21`): the default is the only filler, which is why 11-13 called it "load-bearing". Dropping the column removes that reason.
- Readers at the ref (`git grep -i calibration_state`, tests excluded): `exit-strategy-replay-service.ts:250/:256/:259/:298/:308/:314` (reads `vts_open_trades`, writes `exit_strategy_alternates`), ablation aggregator `:93` (reads `exit_strategy_alternates`), `scripts/codex-export/export-data.sql:28` (reads `closed_trades` — **the only reader of a column this batch drops**), comments at `vts-runner.ts:3465`, `vts-service.ts:1168`, and `scripts/inventory/items_v3.json:9283` (a text item, not code).
- **Window-safe:** old code never names the column, so dropping it during the migrate window breaks no old-code insert.

### A10 — `vts_open_trades.calibration_state` stays — objective 10
Read by `resolveCalibrationState` (`exit-strategy-replay-service.ts:256/:259`) and stamped onto `exit_strategy_alternates`. Confirmed by Langston.

---

## 3. TIER-1 OPEN-PATH TABLE (amendment 6) — history, intent, disposition

| site | history (introducing batch) | intent | disposition |
|---|---|---|---|
| storage `:3368` / `:3372` `createClosedTrade` | B-BALANCE-TRUTH Step F (#618) mode stamp (`:3358`); B-CLOSE-WRITER-COSTS dropped the defaults | the trade record is born at the open and the writer states every column | (2) update — stamp resolved in-writer |
| storage `:4183` restore | B-CLOSE-WRITER-COSTS Part B (record restore, `trade-record-restore.ts`) | rebuild a missing open record from the position; never invent a value ("copy the entry costs or refuse") | (2) update — carry the position's stamp as-is; `0` is a value (unstamped) and is carried like any other |
| storage `:4411` `createActiveOpenPosition` | P-6 mode authority (`:4405-4406`); #508 dedup-return | the writer owns the mode stamp | (2) update — stamp resolved in-writer |
| `vts-trade-persistence.ts:141` `insertOpenTrade` | B79.0g (VTS open-trade persistence) | mirror every in-memory VTS open trade to the table | (2) update — resolve `'vts'` + class, except the carry caller |
| `vts-trade-persistence.ts:427` bootstrap | B79.0g first deploy | one-time seed of the table from memory | (1) still relevant as a boot safety net — **carry path**, keep the trade's stamp, `0` if it has none |

---

## 4. IMPLEMENTATION PLAN — every item points at its finding

### Objective 1 — one filter, explicit-only (← A1)
- **P1.1** storage `:4027-4029`: the filter value `epochStartedAt` = the explicit row or `null`. `first_trade` moves to a separate, labelled `firstTradeAt` display field that no filter reads (← A1.2).
- **P1.2** routes `:12318→:12320`, `:12719→:12725` keep feeding `epochStartedAt`; with no explicit row they now clamp nothing — the same as the SQL (← A1.1, A1.3).
- **P1.3** No trades → `null` and no filter on both sides (← A1.1).

### Objective 2 — the parity fence (← A2)
- **P2.1** New `b-epoch-parity-fence.test.ts` on the `b-phantom-fill-reconstruct-fence` model: one fixture set run through the SQL `q` + epoch legs (CI database) and through `countedTrades` + `isInObservationEpoch`; asserts the same row ids.
- **P2.2** Fixture classes: explicit epoch / none; `opened_at` before / after / null; `closed_at` null; not BOOKED; `exit_price = 0`; other mode. **Includes no-epoch + null `closedAt`** (← A2.3).
- **P2.3** Mutation proof: each of `:3988`, `:3991`, `:3992`, `:3993`, `:3994`, `:4008` and the TS predicate, flipped one at a time, must fail the fence.

### Objective 3 — the consumer census (← A3)
- **P3.1** Extend `b-epoch-reader-census-fence.test.ts` to pin the A3 list by source text, including `paper-reset-3000.ts:292`.

### Objective 4 — the deliberate unscoped sites (← A4)
- **P4.1** Name the five sites in the fence header as deliberate, citing #910 and #618.

### Objective 5 — the one resolver (← A5)
- **P5.1** Fence: `getCalibrationEpoch` is the only runtime reader of the `calibration_epoch` cache outside `b72-warmup.ts`; source-text check across `server/`.
- **P5.2 Whole numbers only (← A5.3).** `getCalibrationEpoch` also throws when the value is not an integer (`Number.isInteger`), with the same no-fallback message. One rule in the one resolver, rather than a check in each writer. Its three other callers would see the throw, and each already swallows a throw from it: the engine outcome block (`active-execution-engine.ts:6445` inside the try at `:6410`, warn-and-skip catch `:6462-6466`) and `vts-service.ts:1127` (catch `:1131-1136`) skip that EMA update; `refusal-capture.ts` `epochFor` (`:259-266`, used `:318`, `:378`) counts `epochUnavailable` and records `null`. So a fractional setting would turn into skipped learning updates and null refusal epochs, not a crash; no live setting is fractional (A7), so nothing changes in practice. The boot assertion gets the same rule: `b72-warmup.ts:233` checks only `!Number.isFinite(v) || v < 1`, so `Number.isInteger` is added there too and boot refuses a fractional row. Unit tests: a cached `1.5` throws from the resolver and fails the boot assertion.

### Objective 6 — the stamp (← A6)
- **P6.1 Column**, all three tables: `calibration_epoch integer NOT NULL`, no default at the end state; drizzle `integer('calibration_epoch').notNull()` with no `.default()` on `closedTrades` and `activeOpenPositions` (← A6.1, A6.7). VTS has no drizzle table, so its guard is a source-text fence (P6.7).
- **P6.2 Two-deploy bridge (← A6.5):**
  - Deploy A migration: `ADD COLUMN calibration_epoch integer NOT NULL DEFAULT 0` on the three tables. Existing rows become `0` = unstamped. Old code inserting in the migrate window also gets `0`. The new code writes every value explicitly.
  - Deploy B migration (the next deploy of this batch): `ALTER COLUMN calibration_epoch DROP DEFAULT` on all three. From then on an insert that omits it fails.
  - **File B must not be on the branch until deploy A's code is serving.** `db-migrate.ts` applies every pending file in one run (`listPendingMigrationFiles` `:152-155`, apply loop `:227-243`), so if A and B ship in one deploy the default is dropped while the old code is still serving the migrate window — the exact failure the bridge exists to prevent. Same rule the 11-13 precedent states in its own header (`2026-11-13-b-close-writer-costs-drop-defaults.sql:10-11`: "could not reach the branch until that code was deployed"). So file B is written and committed only after deploy A is verified live, as its own commit, reviewed at Step 4 like the rest. A guard is added too: file B begins with a `DO` block that `RAISE`s unless every one of the three columns already exists (proving A applied in an earlier run is not possible from SQL alone, so the commit-order rule above is the real gate and the `RAISE` only stops B running against a database A never reached).
  - Rollback order: B's rollback restores the default **before** any code rollback; A's rollback drops the column only **after** the code is rolled back (same order as the 11-13 precedent `:30-34`). Both rollback files tracked in git; MANIFEST entries forward-only.
- **P6.3 Reserved `0` (← amendment 1, option (i)).** `0` can never be a real epoch because `getCalibrationEpoch` throws below 1 (`calibration-epoch.ts:64`). Every reader that filters on the stamp treats `0` as "unstamped". No NULLs exist on the column at any point.
- **P6.4 Resolve inside each writer (← A6.3, amendment 2):**
  - **Callers cannot supply it.** The caller-facing parameter types drop the field, so the only value that reaches the insert is the writer's own: `createClosedTrade` takes `ClosedTradeWrite<Omit<InsertClosedTrade, 'mode' | 'calibrationEpoch'>>` (interface `:690`, impl); `createActiveOpenPosition` takes `Omit<InsertActiveOpenPosition, 'calibrationEpoch'>` (interface `:757`, impl); `RestoredRecordWrite` becomes `Omit<InsertClosedTrade, 'mode' | 'closeReason' | 'calibrationEpoch'>` (`:198`).
  - `createClosedTrade`: `getCalibrationEpoch(tradingModeToRunMode(mode), trade.assetClass)` (`run-mode-controller.ts:34-36`), added **after** the spread in `normalizedTrade` (`:3364`) and **before** the paper-crypto branch (`:3365`), so the in-transaction insert (`:3368`) and the plain insert (`:3372`) both carry it — written last so nothing spread in can override it.
  - `createActiveOpenPosition`: same, from its own `mode` + `assetClass`, added after the spread in `normalizedPosition` (`:4407`), before the insert (`:4411`).
  - `insertOpenTrade`: `getCalibrationEpoch('vts', trade.assetClass)` for normal rows. **Shadow rows (`vts-runner.ts:1175`): recommend `tradingModeToRunMode(mode)`, because a shadow row mirrors an active-pipeline decision; alternative `'vts'`. Asking Langston to rule.** ⚠️ If (a) is ruled: `mode` there is typed `string` (`vts-runner.ts:1035`) while `tradingModeToRunMode` maps anything other than `'paper'` to `'live'` (`:34-36`), so a stray value would silently stamp a live epoch. The shadow writer must narrow `mode` to `'paper' | 'live'` and refuse anything else before resolving.
  - **Stale value (A5.1):** the resolver serves the cached value, refreshed every 60 s, and serves a stale one with a warning when a refresh fails (`module-constants-service.ts:459-462`). So in the minute after a bump migration a writer can stamp the previous epoch. That is the same window A6.6 already names; the P6.7 check counts it, and the ledger's deploy time bounds which rows could be affected.
- **P6.5 Carry paths (← A6.2, A6.4):**
  - Restore `:4183`: the storage writer sets `calibrationEpoch: current.calibrationEpoch` from the position row it has just locked (`current`, read `FOR UPDATE` before `buildRecord(current)`), alongside the `mode` and `assetClass` it already sets on that insert — so the carry is owned by the writer, like the mode, and `makeRestoredRecord` (`trade-record-restore.ts:129`) cannot supply a different one (P6.4 drops the field from `RestoredRecordWrite`). May be `0`; never resolves.
  - Bootstrap `:427`: `insertOpenTrade` takes a required epoch policy — `{ resolve: true }` or `{ carry: number }` — so no call site can omit it; bootstrap passes `{ carry: trade.calibrationEpoch ?? 0 }`. The in-memory trade object gains `calibrationEpoch`, and three things make it real rather than undefined:
    - `insertOpenTrade` (`:138`, today `Promise<void>`) returns the epoch it wrote, and the three VTS open callers (`vts-runner.ts:2689`, `:5308`, `:5458`) set it on the in-memory trade;
    - `splitTradeForPersist` (`:106-130`) destructures `calibrationEpoch` out by name, so it never falls into the `...context` JSON blob (today every non-named field goes there);
    - the rehydrate read (`:340-345`) selects the new column and sets it on the rebuilt trade, so a trade restored after a restart keeps its stamp for any later carry.
- **P6.6 Cold cache refuses the open (← A5.1, A5.2).** The throw from `getCalibrationEpoch` propagates out of `createClosedTrade`, before any position exists (A6.4), and is recorded through the existing open-failure path. **This arm is never exercised live; only the unit test proves it.**
- **P6.7 Cross-row agreement (← A6.6) — asking Langston.** Recommend **(a) detect**: the boot drift check (P7.5) also counts open trades whose record and position stamps differ; expected zero, non-zero only when a bump lands mid-open. Alternative **(b) carry**: `createActiveOpenPosition` reads its linked record's stamp inside the writer. (b) adds a read to every open to cover an event that only happens at a deploy, so I recommend (a).
- **P6.8 Fences:** the drizzle insert types require the field, so the writers' own `.values(…)` calls fail to compile without it (`tsc` proves it — a deliberate omission inside a writer must fail to compile, run once at Step 3 and recorded), while the caller-facing types omit it (P6.4); source-text fence for `vts-trade-persistence.ts:141` naming the column and for every `insertOpenTrade` caller passing a policy; fixtures in A6.1 amended. **Tests that drive the real writers** — eight files at the ref call `storage.createClosedTrade` / `storage.createActiveOpenPosition` (`b-symbol-class-identity-open-key-db`, `b-vts-rest-deadline-paper-maker-db`, `b-close-writer-costs-open-mode`, `-p14`, `-stop-cleanup`, `b-entry-distance-guard`, `b-promotion-race-fix`, `b-symbol-class-identity-p15-open-key`); none references the epoch cache (grep for the cache/resolver names, positive control 5 hits in `calibration-epoch.ts`). Under P6.4 the writer resolves the epoch, and the sync reader throws on a cold cache (`module-constants-service.ts:454-458`), so each one that reaches the real writer needs the cache seeded. **Plan: one shared test helper seeds the `calibration_epoch` rows; Step 3 classifies the eight (real writer vs mocked storage — one, `-stop-cleanup`, mocks a storage module) and seeds the ones that need it; a red CI on a cold-cache throw is the census miss showing, not a new defect.**
- **P6.9 The stamp is written once (← A6.8).** The three open-ended updaters' parameter types drop the field: `updateClosedTrade` takes `ClosedTradeWrite<Omit<Partial<ClosedTrade>, 'calibrationEpoch'>>`, `updateActiveOpenPosition` takes `Omit<Partial<ActiveOpenPosition>, 'calibrationEpoch'>`, and `PaperXstockCloseWrite` (`:219`) adds `'calibrationEpoch'` to its `Omit` list — on both the interface (`:693`, `:705`, `:758`) and the implementation (`:3376`, `:3592`, `:4446`). A compile check proves it: a deliberate `updateClosedTrade(…, { calibrationEpoch: 2 })` with an object literal must fail `tsc`, run once at Step 3 and recorded. The seven fixed-list sites need nothing. **The two pending-maker transitions (`:3436`, `:3583`) spread a local declared `ClosedTradeWrite<Partial<ClosedTrade>>` (A6.8); that declaration narrows to the same `Omit`, so their compile-time admission closes with the other three.**
  - **What the type fence does NOT catch, stated:** (1) a variable rather than an object literal — TypeScript's excess-property check fires only on literals, so an object built elsewhere that happens to carry `calibrationEpoch` passes, and the spreads inside the writers (`...close` at `:3629`, `.set(updates)` at `:3382`, `...updates` at `:4447`) would forward it; (2) the three callers that pass `as any` (`active-execution-engine.ts:1403`, `:1436`, `trade-record-restore.ts:62`), which switch the check off.
  - **So the writers also strip it at runtime:** each of the three destructures `calibrationEpoch` out of its patch and discards it before `.set(…)` (under `strict` (`tsconfig.json:11`) a destructure of a key the `Omit`ted parameter type does not carry is a compile error, so the strip reads it from the patch widened to the un-`Omit`ted type in one named local — the one place the wide type is spoken, commented as the runtime half of the fence), so a stamp cannot change whatever the caller passes. A unit test per updater passes `{ calibrationEpoch: 99 } as any` and asserts the `.set` payload does not carry it (mutation: remove the strip, the test fails).
  - A source-text fence asserts that no `.set(` in `storage.ts` or `vts-trade-persistence.ts` names `calibrationEpoch` or `calibration_epoch` (mutation: add one, the fence fails).

### Objective 7 — the boundary ledger (← A7)
- **P7.1 Table `calibration_epoch_boundaries`** (← A7.6): `source`, `asset_class` (`'*'` for wildcard), `from_epoch` (null = creation), `to_epoch`, `parent_epoch` (the wildcard value read at a derived creation), `kind` (`creation | bump | writer-unrecovered`), `kd207_verdict`, `migration_file`, `batch_id`, `deploy_sha` (nullable), `deployed_at` (nullable), `deployed_window tstzrange NOT NULL`, `deployed_at_basis` (`runner | runner-unstamped | _migrations.applied_at | completion-report | bounded-interval`), `citation`, `recorded_at`. Unique `(source, asset_class, to_epoch)`; checks `kind='creation' ⇔ from_epoch IS NULL`, `kind='bump' ⇒ to_epoch = from_epoch + 1`.
- **P7.2 Deploy sha at migrate time (← A7.5).** `db-migrate.ts` reads `dist/BUILD_SHA` if present and runs `SELECT set_config('dawntrader.deploy_sha', $1, false)` once per session. A bump migration inserts its ledger row with `deploy_sha = NULLIF(current_setting('dawntrader.deploy_sha', true), '')`, `deployed_at = now()`, basis `runner` when the sha is set, `runner-unstamped` when not. No by-hand install needed — `db-migrate.ts` ships with the deploy (unlike `dt-deploy`, #1004).
- **P7.3 Back-fill (← A7.3, A7.4):** 28 rows in one migration. Migration rows: `deploy_sha` NULL, basis `_migrations.applied_at`, window = that instant. B-4.7: `b8ab812de`, basis `completion-report`. B-4.5: `86cff45c4`, basis `bounded-interval`, window 06-10 21:02:58Z → 06-11 ~00:14Z. Each row cites its file and line or report line.
- **P7.4 Linkage check (← amendment 3).** Per cell: first row is a creation; each `from_epoch` equals the prior `to_epoch`; the last `to_epoch` equals live. Runs in the back-fill migration (a `RAISE` aborts it) and in the boot check. A break becomes a `writer-unrecovered` row citing the live row.
- **P7.5 Drift alert.** Beside the ITEM4 assertion in `b72-warmup.ts` (`:221-241`): compare each cell's last `to_epoch` with the live value; a mismatch raises a warning through `AlertsService.createAlert` (`alerts-service.ts:58`; precedent `daily-loss-budget.ts:280`). It does **not** refuse boot. Channel confirmed at Step 3.
- **P7.6 Static fence.** Every forward migration that writes `calibration_epoch` must also insert into `calibration_epoch_boundaries`; the 16 pre-ledger files are a frozen list in the fence (← A7.1). The ledger `source` CHECK equals `LearningSource` (blind-spot line 1).

### Objective 8 (← A8)
- **P8.1** One line in `workflow-02-audit-and-plan` pointing at the per-item outcome-neutral / epoch-resetting rule.

### Objective 9 (← A9)
- **P9.1** Drop `calibration_state` from `closed_trades` and `active_open_positions` in deploy A (window-safe). Tracked rollback re-adds it with its default.
- **P9.2** Edit `scripts/codex-export/export-data.sql:28` to drop the column.
- **P9.3** Dispose `items_v3.json:9283` (the "zero-NULL forward-path guard" text item) as overtaken: the paper columns are gone and the VTS column is fenced by objective 10.
- **P9.4** `DELETED_COMPONENTS_LOG` entry (rule 18).

### Objective 10 (← A10)
- **P10.1** No change; the objective 9 fence asserts `vts_open_trades.calibration_state` and its reader survive.

### UNAUDITED
None. Every plan item above points at a finding.

---

## 5. STEP-10 ITEMS FOUND NOW
- **System Manual `:3838`** says "absent a marker it is the first trade" — contradicts objective 1; rewrite.
- **System Manual `:5923`** (epoch boundaries) — point it at the ledger as the dated record.
- **System Impact Map `:3940-3941`** — stale: shows `getCalibrationEpoch(source)` and a three-row assertion; real is `(source, assetClass?)`, most-specific-wins, throws below 1.
- **System Impact Map** has no entry for the observation-epoch functions — a silence; add one.
- **ADJUSTMENT_FRAMEWORK** epoch rule 7 — add the ledger as the place to read deploy dates.
- `RUNNING_ISSUES` #900, #901, #910 closed on cited closure; #1045 HOME corrected to row 121 (`SPRINT_TO_LIVE_PLAN:442`, CC-B).
- Architecture class: System Manual and System Impact Map rows are REQUIRED.

## 6. DEPLOY WINDOWS
No `DEPLOY_WINDOWS.jsonl` row. Verification reads stamps written at insert and the ledger written at migrate; neither depends on an observation window, and a restart cannot disturb them. Deploy A and deploy B each need a slot under the current holds (no deploy or restart Dec 7 ~01:00-02:30Z or Mon 12-07 15:00-16:00Z; KD-87/185/207 release order).

## 7. RISKS
- Two deploys instead of one; between them the default `0` still masks an omitting writer. Mitigated by the drizzle type and the VTS source fence, which bind from deploy A.
- A bump landing mid-open (A6.6) — detected, not prevented (P6.7, pending ruling).
- Shipping migration file B in the same deploy as A would drop the default under the old code (P6.2) — prevented by commit order (B is not written until A serves), not by the tooling; the `RAISE` guard in B is a backstop only.
- The stamp's write-once guard is a type check plus a runtime strip in three updaters (P6.9); a future open-ended updater would need the same treatment, which the source-text fence only partly covers (it sees `.set(` naming the field, not a spread that forwards it). Two spread-from-a-wide-local sites already exist (`:3436`, `:3583`) and are narrowed by type, not stripped — their values today are fixed objects.
- The ledger back-fill is only as good as the 16-file text census; P7.4 linkage proves it reconciles to live, not that no other writer ever existed. Reach stated in A7.1.

## 8. FRESH-READER ROUNDS
- `REVIEWER r1: claim-only · four claims (insert census; updater census; dt-deploy migrates before restart; getCalibrationEpoch is the only resolver and refuses below 1) · all four held at bfa074ccb, five leads · re-derived y` — changed: installed deployer read on staging (A6.5); triggers read with a control (A6.9); refusal-outcome-resolver named as a reader of stored values (A5); the whole-number gap added (A5.3 → P5.2); the read-ref line now names `bfa074ccb`. Leads not acted on: deletes from `active_open_positions` (`:3410`, `:3558`) do not change a stamp; the updater callers were already enumerated in A6.8.
- `REVIEWER r2: object (the r1 document + the code at bfa074ccb) · six hits and one lead · re-derived y` — changed: A5 names the real write function `setConstant` (`:575`, `:612`) and its only callers; A5.1 cache lines corrected (`invalidateModuleCache` only marks expired, `clearModuleConstantsCache` empties, cold throw `:454-458`, neither has a non-test caller); A6.4 dedup cite `:8568-8578`; **A6.8: `:3629` `closePaperXstockTrade` is open-ended — three updaters, not two, with call lines read one by one**; P6.2 adds the file-B commit-order gate (db-migrate applies all pending files in one run); P6.4/P6.5/P6.9 add caller-side `Omit`, resolve-after-spread, the shadow `mode: string` narrowing, the VTS in-memory plumbing, and the runtime strip for what the type fence cannot see; P5.2 states that callers swallow the throw and adds the integer check to the boot assertion. A6.1 adds the variable-table-name inserts, resolved to their tables (none stamped).
- `REVIEWER r3: object (the r2 document + the code at bfa074ccb) · four hits, census otherwise held · re-derived y at 6050d2545` — changed: A6.8 `:3436`/`:3583` relabelled from fixed lists to spreads of a wide-typed local (values fixed today; type narrowed in P6.9, R line corrected); P6.8 adds the eight real-writer test files and a shared cache-seed helper (cold-cache throw); A6.1 adds `refusal-capture.ts:466` and corrects `perpfeed-gate-test` to `:77`; P6.9 states how the runtime strip compiles under `strict`. Final round (object) — the loop closes here at the cap; it decides when iterating stops, not whether the audit is right.

---

## 9. PLAIN-LANGUAGE SUMMARY
**What the audit found.** The two halves of the observation-epoch count disagree because one side falls back to "the first trade" when no start date was set and the other applies no start at all — 534 versus 530 trades today. Trade rows carry no record of which calibration epoch they were opened under, and there is no dated record of when each epoch changed: every change since June can be traced and all eight epoch settings add up to today's values, but two of the early changes were made by hand and are known only from their batch reports. The scope also missed one place that writes VTS trades at startup, and the deploy tool updates the database while the old code is still running, so the new required field has to arrive in two deploys.

**The plan.** Make both halves use only an explicitly set start date and prove they agree row by row; stamp every new paper and VTS trade with its epoch, with old trades marked 0 for "unknown", and make sure nothing can change a trade's stamp after it is written; add a dated ledger of every epoch change, filled back to June and written by every future change, with a startup check that warns if it ever drifts; and remove the two dead paper-table columns. Two design points go to Langston: which epoch a shadow VTS row takes, and whether to detect or prevent the rare case where an epoch change lands in the middle of opening a trade.
