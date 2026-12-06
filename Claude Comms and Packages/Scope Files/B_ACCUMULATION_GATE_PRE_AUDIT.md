# B-ACCUMULATION-GATE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Row 125 · study S-ACCUM-125 · change-class: non_architecture · owner CC-B (NEW Claude) · STEP 2 of 11**
**Scope:** `Claude Comms and Packages/Scope Files/B_ACCUMULATION_GATE_SCOPE.md` r3 (Langston Step-1 PROCEED `1579092341719830645`, F-1…F-9 folded as disposition 1).
**Code read at:** `cc4fd4de2` and the cited files re-checked as unchanged up to `0f1812b35` (between `cc4fd4de2` and `e9b591b13` only `.claude/memory/MEMORY_CC_C.md` changed; from `e9b591b13` to `5f5be18d1` no file under `server/`, `shared/` or `drizzle/` changed, only `scripts/crew-tooling/mutation-anchor-check.mjs`, and the cited lines of the System Impact Map (:393, :2356, :2393) and `BATCH_CATALOG.md:1075` read the same; from `5f5be18d1` to `0f1812b35` only a PM decision file and `.claude/memory/MEMORY_CC_C.md` changed). The §3.4 provenance census was re-read at `11cb25465`. **Step-2 corrections (Langston C-1…C-6, msg `1579204835285270589`) re-read at `151b2c706`:** from `0f1812b35` to `151b2c706` no file under `server/`, `shared/` or `drizzle/` changed, nor `SYSTEM_IMPACT_MAP.md` or `STORAGE_POLICY.md`; `BATCH_CATALOG.md` changed and `:1075` reads the same. Every `path:line` below resolves at each of these refs. The audit aids were run at `e9be6fbf3`. They are leads only, and every census line below was re-read in the code at `cc4fd4de2`.
**Database read:** `dt-sql` only (`dt_reader`, read-only), on 2026-12-06 between about 15:00Z and 17:10Z. Each table names its own cutoff.

> ⛔ **PRE-RESTART · NOT DECISION-GRADE.** Every count here is a dry run on today's corpus. It shows that the instrument works and what shape its output takes. No floor, verdict or consumer decision may be read from these numbers (scope objective 3, the verification column).

---

## §0 PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Row 125 at `SPRINT_TO_LIVE_PLAN.md:480` | `:482` | The plan grew by two lines above it. Row 125's grade names in that cell are corrected by OLD in row 152's Step 10 (C-4), and this document does not re-copy them. |
| 2 | Never-filled API filter at `server/routes.ts:11775–11817` | `:11826` | Re-read at the ref. |
| 3 | Never-filled storage filter at `server/storage.ts:4302–4320` | `:4296` / `:4317` / `:4324` | Re-read at the ref. |
| 4 | SIM retention for the eval archive: "90d" | Hot 15 days (`signal_eval_archive`), 30 days (`signal_eval_provenance`, `exit_decision_archive`) | `STORAGE_POLICY.md:46/:47`. The SIM text at `SYSTEM_IMPACT_MAP.md:2394` (*"(partitioned, 90d retention co-aligned)"*) is stale and is a Step-10 fix (§8). |
| 5 | `completeness_basis` values: 2 | 3 (`unverified-legacy`, `source-count-matched`, **`gate-deployed-unrecorded`**) | The manifest read (`manifest_all`) shows one `gate-deployed-unrecorded` object (09-16 → 09-17). |
| 6 | b75 sweep at `:267/:272` | `server/scripts/b75-retention-sweep.ts:271/:276` | Re-read at the ref. The path is under `server/scripts/`. |
| 7 | REJECTED refusal sites: 3 (A1/B1/C1) | 4 (**A0** added) | The never-filled/maker-deadline refusal at `signal-orchestrator.ts:1256-1263` is a fourth site. |
| 8 | `vts_open_trades` insert callers: 4 | 5 | `vts-runner.ts:1175, :2689, :5308, :5458` plus the persistence bootstrap at `vts-trade-persistence.ts:427` (called from `vts-runner.ts:1278`). |
| 9 | `closed_trades` mutators: none | 8 storage methods + 1 script | Census in §3.1. The earlier statement came from a class-method search that cannot see methods (blind-spot line 3). |
| 10 | `closed_trades` deleters: 3 | 3 sites, of which **2 can remove a closed row** | `deleteClosedTrade` (declared `storage.ts:4497`) is restricted to `closedAt IS NULL` by its where clause at `:4498-4499`. |
| 11 | SIM citation for the eval-archive retention: `:2453–2456` | `:2394` | Re-read at the ref. `:2393` is the pair-scan archiver line; `:2394` is the signal-eval archiver line that carries *"90d"* (corrected at Step 2, Langston C-4). |
| 12 | Kept column defaults: 16 (`SYSTEM_IMPACT_MAP.md:393`) | 16 on the two paper tables, **unchanged**; plus 6 on `vts_open_trades` | SIM:393's 16 is correct for what it covers (`closed_trades` 8 + `active_open_positions` 8). This batch also reads `vts_open_trades`, which carries 6 (`f2_defaults`; a catalog count, unchanged on a 21:55Z re-read). The earlier "22, replacing 16" was withdrawn at Step 2 (Langston C-3). |
| 13 | VTS closes after the maker deadline: 3 | 7 | The first read caught only the weekend-swept three; the full read (`cov_7`) adds four that closed 10–22 minutes late. |
| 14 | `phantom_fill_suspect`: "present-by-default, no writer sets true" | **not assessed** on all 2,389 rows | It is the three-state field of B-PHANTOM-FILL-RECONSTRUCT (#741): `reconstruction_basis` NULL means not assessed, and `false` alone does not mean clean (`phantom`). |

---

## §1 THE SIX SOURCES — WHICH WERE READ

| # | source | read? | what it gave |
|---|---|---|---|
| 1 | **Code** at the ref | YES | The write, mutate and delete census (§3), the field write sites (§3.3), the provenance producer census (§3.4), the hot-horizon module (§4.4). |
| 2 | **Database** (`dt-sql`) | YES | Every table in §4 and the evidence index (§9). **Runtime logs: NOT READ.** No claim here rests on runtime behaviour that only a log shows. Every behaviour claim cites a write site and a database row. |
| 3 | **`SYSTEM_IMPACT_MAP.md`** | YES | `:393` (the defaults kept on `closed_trades`/`active_open_positions`), `:2356` (`vts_open_trades.calibration_state` back-stamp), `:2394` (signal-eval archive retention, *"(partitioned, 90d retention co-aligned)"*, stale). **Silent on the accumulation gate itself and on the REJECTED population**, which is a governance gap (§8). |
| 4 | **`SYSTEM_MANUAL.md`** | YES | **Silent on the gate and on REJECTED as a counted population.** No contradiction with the scope was found. The silence is the finding (§8). |
| 5 | **Ledger** (`RUNNING_ISSUES`, `BATCH_CATALOG`, completion reports, `POST_AUDIT_ROADMAP`, `SPRINT_TO_LIVE_PLAN`) | YES | `BATCH_CATALOG.md:1075` (#596: MDB and ANET named "FALSE STOPS — NAMED, NOT DELETED"); #1065, #1066; #1059 B-PAPER-LANE-PROVENANCE at `RUNNING_ISSUES.md:10604`; #1195 (completeness_basis); #644 (row 154); #220; `POST_AUDIT_ROADMAP.md:694` (21-3d B-MODE-DELETE-SCOPE); `SPRINT_TO_LIVE_PLAN.md:440` (row 99 says *"closed_trades.calibration_state is a dead column today"*). Every finding in §6 was searched against these first (§9.5(b-ii)). |
| 6 | **`bridge/canonical/`** | YES | **No coverage.** The pre-governance corpus does not describe an accumulation gate, an evidence floor or the trade tables' outcome predicates. Recorded as a finding of absence (§9.5(b)). |

**Provenance read (history aid + `git log -S`):** `storage.ts` has 207 commits, 68 attributed to 34 batches. The batches that shaped today's predicates are B-CLOSE-WRITER-COSTS (one record per close, no defaults on cost/class/mode), B-VTS-REST-DEADLINE (maker deadline) and B-XSTOCK-BID-TRIGGER-RELAND (xStock pending-maker transitions). Each predicate in §3.2 cites its write site rather than that history.

---

## §2 THE AUDIT AIDS — WHAT WAS RUN, AND WHAT THEY CANNOT SEE

**Run at `e9be6fbf3`:**
- `census.mjs --table` for `closed_trades`, `vts_open_trades` and `active_open_positions`.
- `code-refs.mjs` for `createClosedTrade`, `createActiveOpenPosition`, `insertOpenTrade`, `resolveCalibrationState`, `archiveSignalEval`, `closeOutcomeClass` and `getClosedTradesPaginated`.
- `history.mjs` for `storage.ts`, `signal-eval-archiver.ts`, `trade-close-reason.ts` and `vts-trade-persistence.ts`.

Outputs are in `aids/` in the evidence folder. They were leads. Every census entry in §3 was re-read in the code.

**The census tool's own "cannot see" lines, quoted:**
> raw SQL strings (table and column names in sql`...` or text queries) · string-keyed access (obj[name], route strings, config keys, JSON) · dynamic import() with a computed path, require() of a computed path · JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files · TypeScript outside both tsconfig includes (client/src, shared, server): scripts/ is the largest … · routes reached by HTTP string · systemd units and cron on a host but not in this repo … · entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register

**`scripts/` exclusion (stated by hand, because the census output does not state it):** two `scripts/`-side writers were found by `git grep` at the ref. `scripts/xstock-hollow-recut.ts:141` updates `closed_trades`; it is the sole `OWNER_HOLD` under KD-100. The b75 sweep lives at `server/scripts/b75-retention-sweep.ts`, inside the server program.

**The eight blind-spot lines:**
1. **Two value lists agreeing:** the `closeOutcomeClass` buckets were compared by hand against the stored `close_reason` values (the step-0 predicates in §3.2). Every stored value maps to exactly one bucket. The `hard_reset` bucket is empty today and needs a positive control (P-5).
2. **Literal copies of a list:** the per-class epoch scopes in `module_constants` were compared by hand against the scope's populations (`accum_epoch`, §4.1). There is no literal copy in the code under study.
3. **Properties and fields:** the `closed_trades` mutators are class methods, so the symbol mode missed them. They were enumerated by reading `storage.ts` (§3.1). This is PREVIOUSLY/NOW row 9.
4. **Sibling producers of one label:** `signal_eval_provenance` producers were enumerated by reading every caller that supplies `provenance` (§3.4). The census's table mode is not evidence here.
5. **What a site means:** each step-0 predicate (closed / booked / never-filled / manual-reset / still-open) is cited to the line that writes the state it reads (§3.2). Counts are stated as before-filter `n_total` with the filtered `n_with_field`.
6. **Error paths:** N/A. The batch reads stored rows and does not change a code path. A failed write leaves no row, which the extract reports as the source-absent state (objective 6).
7. **A library's own behaviour:** N/A. The only library behaviour relied on is Postgres column DEFAULTs, and those were read from the catalog (`f2_defaults`), not assumed.
8. **Files outside the TypeScript programs:** stated above (`scripts/xstock-hollow-recut.ts`, found by `git grep`).

---

## §3 CENSUS — WHO WRITES, MUTATES AND DELETES EACH SOURCE

### 3.1 The trade tables

**`closed_trades` — INSERT (2 sites):**
- `createClosedTrade` `storage.ts:3352` (insert `:3368/:3372`). **Exactly one caller:** `active-execution-engine.ts:8326`.
- `restoreOpenTradeRecordForPosition` `storage.ts:4148/:4183` (the restore path; `record_restored_from_position` is true only here).

**`closed_trades` — UPDATE (8 methods + 1 script):**

| method | line (def/update) |
|---|---|
| `closeOpenTradesForHardReset` | `:897/:899` |
| `updateClosedTrade` | `:3376/:3382`. **Row reach is bounded:** its where clause at `:3384` filters on `id`, `mode` and `closedAt IS NULL`, so it can touch only OPEN rows. **Field reach, established at P-3 (ref `bbc91fab7`):** it takes a partial row, so its reach is its callers' payloads. There are exactly four non-test calls (`p3_update_reach.py` asserts the count). Every instrument column any of them writes is written only by the close that books an open row; no caller writes an identity, epoch or fee-rate column. Table below. |
| `transitionPaperXstockPendingMaker` | `:3389/:3436` (writes `never_filled` at `:3432`) |
| `recordPaperMakerPlacement` | `:3445/:3464` |
| `recordPaperMakerRefusal` | `:3478/:3499` |
| `transitionPaperCryptoPendingMaker` | `:3521/:3583` (writes `never_filled` at `:3579`) |
| `closePaperXstockTrade` | `:3592/:3629` |
| `mergeClosedTradeMetadata` | `:3661/:3664`. Its where clause at `:3666` filters on `id` and `mode` only, so it CAN touch a closed row, but only its `metadata`. |
| `scripts/xstock-hollow-recut.ts:141` | script, `OWNER_HOLD` (KD-100) |

**P-3 result — `updateClosedTrade` field reach (ref `bbc91fab7`; `p3_update_reach.py`, outputs `p3_update_reach.csv`, 91 key rows, and `p3_instrument_reach.csv`):**
- **Population.** `git grep -n "updateClosedTrade(" bbc91fab7`, tests, markdown and `.removed` excluded, run from the repo top level: four non-comment calls. The script fails if that count changes, so a fifth caller cannot be silently unread. The four payloads: the engine-stop cleanup close in `active-engine-service.ts` (literal `:542-568`, 24 keys); the maker-fill entry stamp in `active-execution-engine.ts` (`:2477-2483`, 5 keys); the never-filled close (`:2888-2906`, 14 keys); the position close (`:6149-6306`, 47 keys plus one conditional `metadata` spread). Each key list was checked against a hand read of the literal.
- **Rows.** The where clause bounds every one of these writes to an OPEN row (`id`, `mode`, `closedAt IS NULL`), so a write is the booking of the record, never an edit of a booked one.
- **Fields the instrument reads.** `closed_at`, `close_reason`, `entry_fee`, `total_fee` and `net_pnl` are written by the three closing callers, and `exit_price` by two of them. No caller writes `id`, `mode`, `asset_class`, `strategy_name`, `opened_at`, `entry_price`, `entry_fee_rate` or `record_restored_from_position`. The entry stamp writes no instrument column. `calibration_state` is not a property of the drizzle table definition (`shared/schema.ts:1790-2114`), so no payload can name it.
- **`metadata`.** `mergeClosedTradeMetadata` can touch a booked row, but only its `metadata`, and no instrument query reads `metadata` (a word search over the six query files finds none; the same search for `net_pnl` finds two in `cell_active.sql`, the control).
- **Cannot see.** The script reads object literals; a payload built another way (a variable assembled across statements, a spread of a non-literal) would fail its asserts rather than pass silently, and the one spread at the ref is read and asserted by shape. It reads only `updateClosedTrade`; the other UPDATE methods above are cited by line, not enumerated by payload.

| column | property | read_by | written_by_updateClosedTrade_callers | note |
|---|---|---|---|---|
| id | id | cell_active.sql; p8_cost.sql; p5_controls.sql; active_register.sql; register_candidates.sql | none | no caller writes it |
| mode | mode | cell_active.sql; p8_cost.sql; p5_controls.sql; f2_defaults.sql; active_register.sql; register_candidates.sql | none | no caller writes it |
| asset_class | assetClass | cell_active.sql; p8_cost.sql; p5_controls.sql; f2_defaults.sql; active_register.sql; register_candidates.sql | none | no caller writes it |
| strategy_name | strategyName | cell_active.sql; p8_cost.sql; active_register.sql | none | no caller writes it |
| opened_at | openedAt | cell_active.sql; p8_cost.sql; p5_controls.sql; active_register.sql; register_candidates.sql | none | no caller writes it |
| closed_at | closedAt | cell_active.sql; p8_cost.sql; p5_controls.sql; active_register.sql; register_candidates.sql | close_position; engine_stop_cleanup; never_filled | written only by the close that books the record |
| close_reason | closeReason | cell_active.sql; p8_cost.sql; p5_controls.sql; active_register.sql; register_candidates.sql | close_position; engine_stop_cleanup; never_filled | written only by the close that books the record |
| entry_price | entryPrice | p8_cost.sql | none | no caller writes it |
| entry_fee | entryFee | p8_cost.sql | close_position; engine_stop_cleanup; never_filled | written only by the close that books the record |
| entry_fee_rate | entryFeeRate | cell_active.sql; p8_cost.sql | none | no caller writes it |
| total_fee | totalFee | cell_active.sql | close_position; engine_stop_cleanup; never_filled | written only by the close that books the record |
| exit_price | exitPrice | cell_active.sql | close_position; engine_stop_cleanup | written only by the close that books the record |
| net_pnl | netPnl | cell_active.sql; active_register.sql | close_position; engine_stop_cleanup; never_filled | written only by the close that books the record |
| record_restored_from_position | recordRestoredFromPosition | p5_controls.sql | none | no caller writes it |
| calibration_state |  | f2_defaults.sql | none | not a property of closedTradesTable at the ref (shared/schema.ts:1790-2114): no payload can name it |

*Source: `p3_instrument_reach.csv` — 15 rows, printed whole.*

**`closed_trades` — DELETE (3 sites; only 2 can remove a closed row):**
- `deleteAllClosedTrades` `storage.ts:4484/:4485`. **It ignores mode.** Callers: `routes.ts:11470`, `:11740`, `c14-validation-service.ts:162`. Already homed as B-MODE-DELETE-SCOPE (`POST_AUDIT_ROADMAP.md:694`, 21-3d). Cross-reference only.
- `deleteClosedTrade`, declared `storage.ts:4497`, delete at `:4498`, where clause `:4499` (`and(eq(id), isNull(closedAt))`). Restricted to `closedAt IS NULL`, so it **cannot** remove a closed row. Caller `active-execution-engine.ts:8571`.
- b75 sweep `server/scripts/b75-retention-sweep.ts:266/:271/:276/:369`, DELETE at `:2003`.

**`vts_open_trades`:**
- INSERT via `insertOpenTrade` `vts-trade-persistence.ts:138/:141`. 5 callers: `vts-runner.ts:1175, :2689, :5308, :5458`, and `vts-trade-persistence.ts:427` (the bootstrap, called from `vts-runner.ts:1278`).
- UPDATE: `markPendingMakerFilled :192`, `markOpenTradeClosed :203`, `markAllXstockWeekendSuspended :235`, `unmarkAllXstockWeekendSuspended :278`.
- **DELETE: exactly one, the b75 sweep.**

**Never-filled:**
- Written at `storage.ts:3432` and `:3579`.
- Read by the API filter at `storage.ts:4317/:4324` and `routes.ts:11826`.
- The maker deadline that produces it in the VTS is at `vts-runner.ts:2555`.
- REJECTED site A0: `signal-orchestrator.ts:1256-1263`.

### 3.2 Step-0 predicates (objective 1), each cited to its write site

| bucket | predicate | written at |
|---|---|---|
| closed and booked | `closed_at IS NOT NULL`, not never-filled, not manual/reset | `createClosedTrade` `:3352`, `closePaperXstockTrade :3592` |
| never-filled | the never-filled close reason | `:3432` (xStock), `:3579` (crypto) |
| manual/reset | manual-stop close reason, or the hard-reset close | `closeOpenTradesForHardReset :897` |
| still-open (ACTIVE) | row in `active_open_positions` | `createActiveOpenPosition` |
| still-open (VTS) | `closed = false`, or `state = 'weekend_suspended'` | `insertOpenTrade`, `markAllXstockWeekendSuspended :235` |

| cls | bucket | n | first_ts | last_ts |
|---|---|---|---|---|
| crypto_spot | booked_outcome | 716 | 2026-07-15 06:18:24.493+00 | 2026-12-06 04:10:07.72+00 |
| crypto_spot | manual_or_reset(booked) | 7 | 2026-10-06 15:45:45.848+00 | 2026-10-06 15:45:48.593+00 |
| crypto_spot | never_filled | 140 | 2026-07-15 07:27:46.763+00 | 2026-12-06 00:34:57.451+00 |
| crypto_spot | still_open_at_cut | 4 | 2026-12-05 01:01:31.653+00 | 2026-12-06 15:40:12.9+00 |
| xstock_spot | booked_outcome | 1338 | 2026-07-16 20:20:26.478+00 | 2026-12-05 00:25:00.65+00 |
| xstock_spot | manual_or_reset(booked) | 10 | 2026-09-20 03:19:06.182+00 | 2026-11-13 23:52:37.396+00 |
| xstock_spot | never_filled | 157 | 2026-07-16 16:26:08.449+00 | 2026-12-04 16:47:00.356+00 |
| xstock_spot | still_open_at_cut | 16 | 2026-11-24 15:53:06.857+00 | 2026-12-04 22:48:40.915+00 |

*Source: `step0_active.csv` — 8 rows, printed whole.*

**Reconciliation:** crypto 716 booked + 7 manual/reset = 723 closed non-never-filled. xStock 1338 + 10 = 1348. The `hard_reset` bucket returns **0** today. A zero is not evidence until a positive control shows the extract can return a hard-reset row (P-5).

| cls | st | lifecycle | shadow | twin | n | first_open | last_close |
|---|---|---|---|---|---|---|---|
| crypto_spot | closed | closed | f | f | 11537 | 2026-05-10 13:33:01.895+00 | 2026-12-06 10:46:53.342684+00 |
| crypto_spot | closed | closed | f | t | 2091 | 2026-07-02 19:56:37.589+00 | 2026-10-22 00:08:13.211904+00 |
| crypto_spot | closed | closed | t | f | 190506 | 2026-07-14 18:44:53.295+00 | 2026-12-06 06:20:53.642922+00 |
| crypto_spot | closed | open_at_cut | f | f | 5 | 2026-12-05 07:35:52.408+00 | 2026-12-06 16:10:53.700085+00 |
| crypto_spot | closed | open_at_cut | t | f | 2 | 2026-12-05 21:50:07.488+00 | 2026-12-06 15:51:54.214056+00 |
| crypto_spot | open | open_at_cut | f | f | 16 | 2026-12-03 10:22:23.144+00 |  |
| crypto_spot | open | open_at_cut | t | f | 8 | 2026-12-04 23:46:01.098+00 |  |
| xstock_spot | closed | closed | f | f | 22762 | 2026-05-12 15:08:45.667+00 | 2026-12-05 00:44:58.004148+00 |
| xstock_spot | closed | closed | f | t | 3385 | 2026-07-03 06:14:37.684+00 | 2026-12-05 00:36:58.147424+00 |
| xstock_spot | closed | closed | t | f | 60452 | 2026-07-16 13:09:34.989+00 | 2026-12-05 00:59:58.615867+00 |
| xstock_spot | weekend_suspended | open_at_cut | f | f | 202 | 2026-11-30 16:33:34.893+00 |  |
| xstock_spot | weekend_suspended | open_at_cut | f | t | 87 | 2026-11-30 20:13:44.162+00 |  |
| xstock_spot | weekend_suspended | open_at_cut | t | f | 107 | 2026-12-03 12:21:27.938+00 |  |

*Source: `step0_vts.csv` — 13 rows, printed whole.*

Shadow and twin rows are kept as separate lines, never pooled. The `open_at_cut` lifecycle rows were open at the read instant. 396 xStock rows are `weekend_suspended` (202 plain / 87 twin / 107 shadow).

### 3.3 Field states (objective 3, F-2): written, present-by-default, absent

The catalog holds 16 column DEFAULTs on the two paper tables, which is SIM:393's count and stays correct, and 6 more on `vts_open_trades` (`f2_defaults`). These are catalog DEFAULT rows and reproduced unchanged on a 2026-12-06 21:55Z re-read; only that file's `CALIB` counts are live (§9):
- `active_open_positions` (8): `calibration_state 'pre_calibration_xstock_2026_05'`, `exchange 'kraken'`, `id`, `last_updated`, `opened_at`, `signal_type 'QUANT'`, `state 'open'`, `trade_mode 'TARGET'`.
- `closed_trades` (8): `calibration_state`, `exchange 'kraken'`, `id`, `ladder_rungs_hit 0`, `phantom_fill_suspect false`, `record_restored_from_position false`, `signal_type 'QUANT'`, `trade_mode 'TARGET'`.
- `vts_open_trades` (6): `calibration_state`, `closed false`, `context '{}'`, `inserted_at`, `state 'open'`, `updated_at`.

| field | state | discriminator (from the write site) |
|---|---|---|
| `calibration_state` (all three tables) | **present-by-default** | **No writer sets it on any of the three tables.** Its only writer is `exit-strategy-replay-service.ts:298/:308/:314`, into `exit_strategy_alternates`. `resolveCalibrationState :250/:256` *reads* the parent's value. Every row carries the default: `active_open_positions` crypto 4 / xStock 16; `closed_trades` crypto/paper 868, xStock/paper 1521; `vts_open_trades` crypto 204,197 / xStock 86,995. ⇒ It is never counted as `n_with_field`, and it cannot serve as an epoch marker. |
| `phantom_fill_suspect` | **present-by-default, NOT ASSESSED** | A three-state field with `reconstruction_basis` (B-PHANTOM-FILL-RECONSTRUCT, #741, migration `drizzle/migrations/2026-08-23-b-phantom-fill-reconstruct.sql`): (false, NULL) = not assessed, (false, basis) = clean, (true, basis) = contaminated. All 2,389 rows read (false, NULL): crypto 868, xStock 1,521 (`phantom`). **`false` is never read as clean.** The assessment pass (F-E) has not run. |
| `record_restored_from_position` | written (restore-only) | Set true only by `restoreOpenTradeRecordForPosition`. **0 true** today. |
| `ladder_rungs_hit` | written | Set on the close path. |
| `exchange` | present-by-default | `'kraken'` on every row, **xStock included** (§6 F-8). |
| `trade_mode` | written, with a fallback | `TARGET` comes from the DEFAULT, or from the engine fallback at `active-execution-engine.ts:6139`. Written and fallback cannot be told apart from the row. |
| `signal_type` | written | Split by type, from the table below. |

| asset_class | exchange | trade_mode | signal_type | record_restored_from_position | n |
|---|---|---|---|---|---|
| crypto_spot | kraken | TARGET | QUANT | f | 241 |
| crypto_spot | kraken | TARGET | PATTERN | f | 465 |
| crypto_spot | kraken | TARGET | HYBRID | f | 162 |
| xstock_spot | kraken | TARGET | QUANT | f | 1184 |
| xstock_spot | kraken | TARGET | PATTERN | f | 190 |
| xstock_spot | kraken | TARGET | HYBRID | f | 147 |

*Source: `f2_defaults_ct.csv` — 6 rows, printed whole. Live counts, read 2026-12-06 before 18:27:21Z (Step 2 commit `c6a345da3`); unchanged on the 21:55Z re-read, but not fixed.*

### 3.4 Provenance producer census (`signal_eval_provenance`)

- **Exactly one writer:** `signal-eval-archiver.ts` (`PROVENANCE_TABLE :66`, register `:107`, enqueue `:429`). The write is gated at `:366-367`: `input.provenance !== undefined && provenanceCaptureEnabled(input.assetClass)` (`archive-config.ts:135`). It also needs an archive id: `:368` takes one only when that gate is true, and the row is written only if `wantProvenance && archiveId !== undefined` (`:416`). So coverage can fall short of 100% even with the gate true.
- **Callers that supply `provenance`:** `vts-runner.ts:3154`, `:6051`, `:6145`, and `xstock_spot/eval-cycle.ts`, which builds `_provBase` at `:627` and passes it at `:665`, `:803`, `:921`, `:975`, `:1023`, `:1078`, `:1114` and `:1381`. Every eval-cycle row is stamped mode `'vts'`, source `'vts-runner'` (`:654`, `:658`).
- **The paper-side and scanner archive calls supply none.** Thirteen call paths were read at the ref: eleven direct `archiveSignalEval` calls in `ready_to_buy_service.ts` (`:1561`, `:2260`, `:2834`), `active-execution-engine.ts` (`:2628`, `:2664`, `:2682`, `:8095`, `:8116`, `:8192`, `:8622`) and `signal-orchestrator.ts:2166`; the refusal capture at `data-archive/refusal-capture.ts:294`; and the `capturePreFilterReject` helper at `signal-eval-archiver.ts:323`, called from `fx5-scanner.ts:1273`, `:1342-1344` and `market-scanner.ts:867`, `:874`, `:881`, `:1022`, `:1030`, `:1038`, `:1046`. None has a top-level `provenance` key. The direct calls' spreads sit inside `gateDecision`. This is a code census at the ref, not a database absence.
- ⚠️ **xStock is the exception that matters for linking.** The xStock paper signal is born inside the same eval-cycle loop that writes the VTS-stamped provenance rows. `dispatchXstockActiveSignal` is called at `eval-cycle.ts:1428`, and the comment at `:738-746` says so (it cites a stale `:1165` for the call). The dispatch carries no provenance and no key back to the archive row. So for xStock a paper trade's bar provenance exists only as a VTS-stamped row for the same symbol, strategy and cycle. Joining the two is an inference on symbol, strategy and time, not a key join. Crypto paper signals come from the signal orchestrator, whose archive call carries no provenance.
- **Database corroboration, over a 3-DAY WINDOW ONLY** (`prov_lane`, `now() - interval '3 days'`; the minimum it shows, 12-03 16:55Z, is that window's edge and not the table's start): provenance row counts equal the vts-runner archive counts exactly (crypto 436,653, xStock 943,597). Read 2026-12-06 between 16:54:31Z (the file's newest row) and 18:27:21Z (Step 2 commit `c6a345da3`). **These counts move with the window, down as well as up** (Langston's ~21:35Z re-run read xStock 756,535), so they cannot be re-derived later; the finding is the equality at one read, not the totals.
- **What this does not show:** it says nothing about older rows. The whole-table claim rests on the code census, not on the window.

---

## §4 OBJECTIVES 1–9 — WHAT THE AUDIT FOUND

### 4.1 Objective 1 — Step-0 per population, epochs and registers

**Epochs.** These values come from `module_constants`, and their `updated_at` is a LEAD only. AF rule 7 (`ADJUSTMENT_FRAMEWORK.md:605`) dates an epoch by deploy, so P-1 pins each boundary to its deploy record.

| module_name | asset_class | constant_name | value | updated_at | updated_by |
|---|---|---|---|---|---|
| calibration_epoch | * | live | 2 | 2026-06-09 22:30:02.969554+00 | b45-fee-epoch-bump |
| calibration_epoch | * | paper_sim | 2 | 2026-06-09 22:30:02.969554+00 | b45-fee-epoch-bump |
| calibration_epoch | * | vts | 3 | 2026-06-09 22:30:02.969554+00 | b47-chunkA-regime-epoch-bump |
| calibration_epoch | crypto_spot | paper_sim | 3 | 2026-09-15 11:59:22.061987+00 | b-price-side-8a-p3 |
| calibration_epoch | crypto_spot | vts | 8 | 2026-11-07 15:14:58.681889+00 | b-price-side-kd19 |
| calibration_epoch | xstock_spot | live | 3 | 2026-09-11 20:09:37.088338+00 | b-xstock-fee-contract |
| calibration_epoch | xstock_spot | paper_sim | 8 | 2026-11-07 19:06:15.245337+00 | b-price-side-1250 |
| calibration_epoch | xstock_spot | vts | 11 | 2026-11-07 19:06:15.245337+00 | b-price-side-1250 |

*Source: `accum_epoch.csv` — 8 rows, printed whole.*

**Per-field start** = the latest of epoch start, policy deploy and first verified capture. In-epoch counts in §4.3 use the `updated_at` lead and are provisional until P-1.

**Registers.**
- **VTS:** the rule-8 by-id register (AF rule 8). It is VTS-only.
- **ACTIVE (F-1):** no register exists today. P-2 creates one, adds an AF row (`scripts/governance-checker/config.mjs:144` names AF in the class doc-set) and a Step-10 row. Today's candidate membership is **19 rows**:
  - 17 manual/reset closes (`active_reg17`): 8 xStock manual stops 09-20 → 11-13, and 9 resets at 10-06 15:45.
  - MDB `8ec14a38-47f9-4c39-a0e9-9f6e29ef2292` (#1065) and ANET `b2a1dcd3-3696-4e66-9123-6ad3f2544166` (#1066). Both are already named "FALSE STOPS — NAMED, NOT DELETED (#596)" at `BATCH_CATALOG.md:1075`.
  - LOW `08ea37e7` is **not** a member.
  - Excluded n and direction are published per cell (`n_register`, §4.3).

| id | symbol | cls | close_reason | opened_at | closed_at |
|---|---|---|---|---|---|
| b58416d3-80b8-4a54-a142-a3755337792d | AMC/USD | xstock_spot | manual_stop | 2026-09-16 16:26:12.355+00 | 2026-09-20 03:19:06.182+00 |
| 12ac70f2-c4e1-48a1-b4e1-0e2fe4413769 | UL/USD | xstock_spot | manual_stop | 2026-10-30 11:17:56.528+00 | 2026-11-13 23:02:13.747+00 |
| 08ee5b8b-f0f8-40b6-9c90-c8c1f848cfc9 | ABBV/USD | xstock_spot | manual_stop | 2026-10-30 12:30:28.057+00 | 2026-11-13 23:51:10.958+00 |
| b88b6b96-10ce-4b04-a401-aef1321171ae | WM/USD | xstock_spot | manual_stop | 2026-10-30 13:55:26.815+00 | 2026-11-13 23:51:28.714+00 |
| fab72c37-4d22-409d-8783-d2d469bc72b7 | BDX/USD | xstock_spot | manual_stop | 2026-11-05 14:49:24.173+00 | 2026-11-13 23:51:44.37+00 |
| ecebb860-4567-4e5a-a02a-c1baee42be53 | EPAM/USD | xstock_spot | manual_stop | 2026-11-05 14:55:07.118+00 | 2026-11-13 23:52:00.741+00 |
| c10258a5-ec0a-49fe-a491-597453101e6b | KKR/USD | xstock_spot | manual_stop | 2026-11-05 16:26:45.37+00 | 2026-11-13 23:52:16.371+00 |
| b7b4fe04-85fa-4dd9-a31e-1896a05717a6 | AMZN/USD | xstock_spot | manual_stop | 2026-11-05 21:38:01.964+00 | 2026-11-13 23:52:37.396+00 |
| 1a7648e6-a36e-4bc1-8574-91158e22a945 | EBAY/USD | xstock_spot | reset | 2026-10-06 15:44:39.475+00 | 2026-10-06 15:45:45.303+00 |
| 8c2f70e2-b6af-4fd6-ad02-cfb6e20509f6 | 0G/USD | crypto_spot | reset | 2026-10-06 15:43:40.406+00 | 2026-10-06 15:45:45.848+00 |
| 30eb6c86-c4d1-4422-bc4b-c4e03ea2ab7b | ADBE/USD | xstock_spot | reset | 2026-10-06 15:43:39.511+00 | 2026-10-06 15:45:46.289+00 |
| 17f51891-f3a3-4586-bc97-c0f3726da73e | RENDER/USD | crypto_spot | reset | 2026-10-06 09:57:38.158+00 | 2026-10-06 15:45:46.654+00 |
| 7c0b9901-0f61-4d17-aa67-078f3156deb8 | PHA/USD | crypto_spot | reset | 2026-09-30 20:42:45.202+00 | 2026-10-06 15:45:47.029+00 |
| 4a3b2b72-a59d-432d-88c7-7e78f2856d58 | LIGHTER/USD | crypto_spot | reset | 2026-09-30 06:14:58.489+00 | 2026-10-06 15:45:47.442+00 |
| 66bf664b-4c8c-4a02-980b-d2ce9f203d06 | GRASS/USD | crypto_spot | reset | 2026-09-29 04:54:53.092+00 | 2026-10-06 15:45:47.85+00 |
| e55d9587-243c-4470-bc8d-d73ad587dcc4 | XDC/USD | crypto_spot | reset | 2026-09-27 22:47:57.804+00 | 2026-10-06 15:45:48.233+00 |
| 12be1268-9e62-49ed-8205-c90c379b282a | GBP/USD | crypto_spot | reset | 2026-09-23 21:12:31.675+00 | 2026-10-06 15:45:48.593+00 |

*Source: `active_reg17.csv` — 17 rows, printed whole.*

### 4.2 Objective 2 — Source inventory

| source | access path | first usable | retention | known gaps / interventions |
|---|---|---|---|---|
| `closed_trades` (ACTIVE) | `dt-sql` | 2026-07-15 06:18Z (min; n 2,368, read 2026-12-06 after 04:10:07Z, the newest close in that count (§4.5), and before 18:27:21Z (Step 2 commit `c6a345da3`); 2,369 on a 21:55Z re-read) | hot 365 days (`ret`, set 08-06 22:35). **Plain archive lane:** export to warm, then age-DELETE at 365 days (`STORAGE_POLICY.md:50`). Registered, not yet exercised; the first row becomes eligible 2027-07-15. | 19 register rows; `deleteAllClosedTrades` ignores mode (cross-ref 21-3d) |
| `active_open_positions` | `dt-sql` | live rows only | not retained after close | 20 open at the read (crypto 4 / xStock 16; `f2_defaults` `CALIB`, read 2026-12-06 before 18:27:21Z (Step 2 commit `c6a345da3`), a live count) |
| `vts_open_trades` (VTS) | `dt-sql` | 2026-05-11 00:06Z (min; n 290,738, read 2026-12-06 before 18:27:21Z (Step 2 commit `c6a345da3`); 290,754 on a 21:55Z re-read) | closed-GC 365 days (`ret`, set 07-29 23:58). **Archive-before-delete lane** (`b75-retention-sweep.ts:271`, `archive: true`, `closed = true`); the nightly sweep is the only deleter, and the old 90-day hard delete is superseded (`STORAGE_POLICY.md:216`). **Registered, not exercised** (`:200`, `:228`; manifest 0 rows). First eligible 2027-05-11 | weekend suspension; maker-deadline expiries |
| `exit_decision_archive` | `dt-sql` hot; b75-rehydrate warm | hot from 2026-11-01 00:05Z (vts lane, 8,300) | hot 30 days | warm manifest below |
| `signal_eval_archive` | `dt-sql` hot; b75-rehydrate warm | hot from 2026-11-21 00:00Z | hot 15 days (`STORAGE_POLICY.md:46`) | 199 warm objects across 3 bases |
| `signal_eval_provenance` | `dt-sql` hot; b75-rehydrate warm | hot from 2026-11-01 00:00Z | hot 30 days (`:47`) | every row VTS-stamped; xStock paper signals share the loop but carry no key to it (§3.4) |
| REJECTED (A0/A1/B1/C1) | **none today** | — | — | unavailable source until row 152's record exists |

| tbl | min_ts | max_ts |
|---|---|---|
| signal_eval_archive | 2026-11-21 00:00:00.279+00 | 2026-12-06 16:59:30.841+00 |
| signal_eval_provenance | 2026-11-01 00:00:33.157+00 | 2026-12-06 16:58:54.732+00 |

*Source: `hotmin.csv` — 2 rows, printed whole. Read 2026-12-06 between 16:59:30Z (newest row) and 18:27:21Z (Step 2 commit `c6a345da3`). The minima are the finding and reproduced unchanged at 21:55Z; the maxima are the read instant and move.*

**O-1 receipts.** The O-4 comparator is in §4.5. The writer census is §3. The "exactly one" statements are: the `createClosedTrade` caller, the `vts_open_trades` deleter and the provenance writer.

**Late arrivals and operator interventions:**
- the 17 manual/reset rows (above);
- `weekend_suspended` VTS rows;
- 7 VTS closes after the maker deadline (`cov_7`). 3 of them crossed the weekend (CDNS / OKLO / HUT, closed 11-30 01:35:32Z, 2,860–2,910 minutes after the deadline). 4 closed 10–22 minutes after it.

| id | symbol | opened_at | maker_deadline | closed_at | min_after_dl |
|---|---|---|---|---|---|
| vts_xstock_spot_1795824325050_wziez6s | CDNS/USD | 2026-11-28 00:05:25.05+00 | 2026-11-28 01:05:25.05 | 2026-11-30 01:35:32.206235+00 | 2910 |
| vts_xstock_spot_1795825196609_8bp80dv | OKLO/USD | 2026-11-28 00:19:56.609+00 | 2026-11-28 01:19:56.609 | 2026-11-30 01:35:32.24139+00 | 2896 |
| vts_xstock_spot_1795827331973_c79ktdk | HUT/USD | 2026-11-28 00:55:31.973+00 | 2026-11-28 01:55:31.973 | 2026-11-30 01:35:32.27096+00 | 2860 |
| vts_xstock_spot_1796084460808_103srjf | URI/USD | 2026-12-01 00:21:00.808+00 | 2026-12-01 01:21:00.808 | 2026-12-01 01:35:34.326065+00 | 15 |
| vts_xstock_spot_1796156045684_cb6husx | FOX/USD | 2026-12-01 20:14:05.684+00 | 2026-12-01 21:14:05.684 | 2026-12-01 21:35:36.624643+00 | 22 |
| vts_xstock_spot_1796171157278_8ki8ai4 | ASTS/USD | 2026-12-02 00:25:57.278+00 | 2026-12-02 01:25:57.278 | 2026-12-02 01:35:36.869105+00 | 10 |
| vts_xstock_spot_1796343792367_gvc0lty | ROOT/USD | 2026-12-04 00:23:12.367+00 | 2026-12-04 01:23:12.367 | 2026-12-04 01:35:22.404436+00 | 12 |

*Source: `cov_7.csv` — 7 rows, printed whole.*

### 4.3 Objective 3 — Per-source publication (dry run, pre-restart)

The cell schema and the denominator are **frozen at this Step-2 sign-off** (Langston point 1). A cell is (class × strategy). It carries:
- `n_booked_all`;
- `n_register`, the excluded n;
- `n_total = n_booked_all − n_register`;
- `n_total_in_epoch`;
- `w_<field>`, the in-epoch rows where that field is **written**.

The publication closes on `n_with_field = min(w_<required fields>)`. Present-by-default and absent fields never count.

| cls | strat | metric | predicate | n | first_opened |
|---|---|---|---|---|---|
| crypto_spot | defensive_hedge | n_booked_all | paper, opened+closed < cut, booked close_reason | 10 |  |
| crypto_spot | defensive_hedge | n_register | id in register (19) | 1 |  |
| crypto_spot | defensive_hedge | n_total | not in register | 9 |  |
| crypto_spot | defensive_hedge | n_total_in_epoch | not in register, opened_at >= deploy boundary | 1 |  |
| crypto_spot | defensive_hedge | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 1 |  |
| crypto_spot | defensive_hedge | w_total_fee | not in register, in epoch, total_fee is not null | 1 |  |
| crypto_spot | defensive_hedge | w_exit_price | not in register, in epoch, exit_price is not null | 1 |  |
| crypto_spot | defensive_hedge | w_net_pnl | not in register, in epoch, net_pnl is not null | 1 |  |
| crypto_spot | defensive_hedge | first_in_epoch | not in register, in epoch: min(opened_at) | 1 | 2026-09-18 16:49:51.539+00 |
| crypto_spot | defensive_hedge | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | inside_bar_reversal | n_booked_all | paper, opened+closed < cut, booked close_reason | 70 |  |
| crypto_spot | inside_bar_reversal | n_register | id in register (19) | 1 |  |
| crypto_spot | inside_bar_reversal | n_total | not in register | 69 |  |
| crypto_spot | inside_bar_reversal | n_total_in_epoch | not in register, opened_at >= deploy boundary | 8 |  |
| crypto_spot | inside_bar_reversal | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 8 |  |
| crypto_spot | inside_bar_reversal | w_total_fee | not in register, in epoch, total_fee is not null | 8 |  |
| crypto_spot | inside_bar_reversal | w_exit_price | not in register, in epoch, exit_price is not null | 8 |  |
| crypto_spot | inside_bar_reversal | w_net_pnl | not in register, in epoch, net_pnl is not null | 8 |  |
| crypto_spot | inside_bar_reversal | first_in_epoch | not in register, in epoch: min(opened_at) | 8 | 2026-09-16 07:01:12.262+00 |
| crypto_spot | inside_bar_reversal | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | mean_reversion | n_booked_all | paper, opened+closed < cut, booked close_reason | 10 |  |
| crypto_spot | mean_reversion | n_register | id in register (19) | 0 |  |
| crypto_spot | mean_reversion | n_total | not in register | 10 |  |
| crypto_spot | mean_reversion | n_total_in_epoch | not in register, opened_at >= deploy boundary | 8 |  |
| crypto_spot | mean_reversion | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 8 |  |
| crypto_spot | mean_reversion | w_total_fee | not in register, in epoch, total_fee is not null | 8 |  |
| crypto_spot | mean_reversion | w_exit_price | not in register, in epoch, exit_price is not null | 8 |  |
| crypto_spot | mean_reversion | w_net_pnl | not in register, in epoch, net_pnl is not null | 8 |  |
| crypto_spot | mean_reversion | first_in_epoch | not in register, in epoch: min(opened_at) | 8 | 2026-09-18 08:30:55.25+00 |
| crypto_spot | mean_reversion | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | morning_star | n_booked_all | paper, opened+closed < cut, booked close_reason | 219 |  |
| crypto_spot | morning_star | n_register | id in register (19) | 1 |  |
| crypto_spot | morning_star | n_total | not in register | 218 |  |
| crypto_spot | morning_star | n_total_in_epoch | not in register, opened_at >= deploy boundary | 86 |  |
| crypto_spot | morning_star | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 86 |  |
| crypto_spot | morning_star | w_total_fee | not in register, in epoch, total_fee is not null | 86 |  |
| crypto_spot | morning_star | w_exit_price | not in register, in epoch, exit_price is not null | 86 |  |
| crypto_spot | morning_star | w_net_pnl | not in register, in epoch, net_pnl is not null | 86 |  |
| crypto_spot | morning_star | first_in_epoch | not in register, in epoch: min(opened_at) | 86 | 2026-09-17 02:03:13.91+00 |
| crypto_spot | morning_star | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | pivot_shift | n_booked_all | paper, opened+closed < cut, booked close_reason | 60 |  |
| crypto_spot | pivot_shift | n_register | id in register (19) | 0 |  |
| crypto_spot | pivot_shift | n_total | not in register | 60 |  |
| crypto_spot | pivot_shift | n_total_in_epoch | not in register, opened_at >= deploy boundary | 8 |  |
| crypto_spot | pivot_shift | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 8 |  |
| crypto_spot | pivot_shift | w_total_fee | not in register, in epoch, total_fee is not null | 8 |  |
| crypto_spot | pivot_shift | w_exit_price | not in register, in epoch, exit_price is not null | 8 |  |
| crypto_spot | pivot_shift | w_net_pnl | not in register, in epoch, net_pnl is not null | 8 |  |
| crypto_spot | pivot_shift | first_in_epoch | not in register, in epoch: min(opened_at) | 8 | 2026-09-16 02:35:12.385+00 |
| crypto_spot | pivot_shift | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | reverse_impulse | n_booked_all | paper, opened+closed < cut, booked close_reason | 65 |  |
| crypto_spot | reverse_impulse | n_register | id in register (19) | 0 |  |
| crypto_spot | reverse_impulse | n_total | not in register | 65 |  |
| crypto_spot | reverse_impulse | n_total_in_epoch | not in register, opened_at >= deploy boundary | 16 |  |
| crypto_spot | reverse_impulse | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 16 |  |
| crypto_spot | reverse_impulse | w_total_fee | not in register, in epoch, total_fee is not null | 16 |  |
| crypto_spot | reverse_impulse | w_exit_price | not in register, in epoch, exit_price is not null | 16 |  |
| crypto_spot | reverse_impulse | w_net_pnl | not in register, in epoch, net_pnl is not null | 16 |  |
| crypto_spot | reverse_impulse | first_in_epoch | not in register, in epoch: min(opened_at) | 16 | 2026-09-20 00:13:44.821+00 |
| crypto_spot | reverse_impulse | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | sma_trend_ride | n_booked_all | paper, opened+closed < cut, booked close_reason | 63 |  |
| crypto_spot | sma_trend_ride | n_register | id in register (19) | 0 |  |
| crypto_spot | sma_trend_ride | n_total | not in register | 63 |  |
| crypto_spot | sma_trend_ride | n_total_in_epoch | not in register, opened_at >= deploy boundary | 21 |  |
| crypto_spot | sma_trend_ride | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 21 |  |
| crypto_spot | sma_trend_ride | w_total_fee | not in register, in epoch, total_fee is not null | 21 |  |
| crypto_spot | sma_trend_ride | w_exit_price | not in register, in epoch, exit_price is not null | 21 |  |
| crypto_spot | sma_trend_ride | w_net_pnl | not in register, in epoch, net_pnl is not null | 21 |  |
| crypto_spot | sma_trend_ride | first_in_epoch | not in register, in epoch: min(opened_at) | 21 | 2026-09-19 00:35:39.75+00 |
| crypto_spot | sma_trend_ride | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | strong_bull_trend | n_booked_all | paper, opened+closed < cut, booked close_reason | 156 |  |
| crypto_spot | strong_bull_trend | n_register | id in register (19) | 4 |  |
| crypto_spot | strong_bull_trend | n_total | not in register | 152 |  |
| crypto_spot | strong_bull_trend | n_total_in_epoch | not in register, opened_at >= deploy boundary | 152 |  |
| crypto_spot | strong_bull_trend | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 152 |  |
| crypto_spot | strong_bull_trend | w_total_fee | not in register, in epoch, total_fee is not null | 152 |  |
| crypto_spot | strong_bull_trend | w_exit_price | not in register, in epoch, exit_price is not null | 152 |  |
| crypto_spot | strong_bull_trend | w_net_pnl | not in register, in epoch, net_pnl is not null | 152 |  |
| crypto_spot | strong_bull_trend | first_in_epoch | not in register, in epoch: min(opened_at) | 152 | 2026-09-20 21:43:35.189+00 |
| crypto_spot | strong_bull_trend | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | support_bounce | n_booked_all | paper, opened+closed < cut, booked close_reason | 36 |  |
| crypto_spot | support_bounce | n_register | id in register (19) | 0 |  |
| crypto_spot | support_bounce | n_total | not in register | 36 |  |
| crypto_spot | support_bounce | n_total_in_epoch | not in register, opened_at >= deploy boundary | 3 |  |
| crypto_spot | support_bounce | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 3 |  |
| crypto_spot | support_bounce | w_total_fee | not in register, in epoch, total_fee is not null | 3 |  |
| crypto_spot | support_bounce | w_exit_price | not in register, in epoch, exit_price is not null | 3 |  |
| crypto_spot | support_bounce | w_net_pnl | not in register, in epoch, net_pnl is not null | 3 |  |
| crypto_spot | support_bounce | first_in_epoch | not in register, in epoch: min(opened_at) | 3 | 2026-11-12 21:26:02.469+00 |
| crypto_spot | support_bounce | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | volatility_edge | n_booked_all | paper, opened+closed < cut, booked close_reason | 15 |  |
| crypto_spot | volatility_edge | n_register | id in register (19) | 0 |  |
| crypto_spot | volatility_edge | n_total | not in register | 15 |  |
| crypto_spot | volatility_edge | n_total_in_epoch | not in register, opened_at >= deploy boundary | 5 |  |
| crypto_spot | volatility_edge | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 5 |  |
| crypto_spot | volatility_edge | w_total_fee | not in register, in epoch, total_fee is not null | 5 |  |
| crypto_spot | volatility_edge | w_exit_price | not in register, in epoch, exit_price is not null | 5 |  |
| crypto_spot | volatility_edge | w_net_pnl | not in register, in epoch, net_pnl is not null | 5 |  |
| crypto_spot | volatility_edge | first_in_epoch | not in register, in epoch: min(opened_at) | 5 | 2026-10-12 11:47:28.665+00 |
| crypto_spot | volatility_edge | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | vwap_bounce | n_booked_all | paper, opened+closed < cut, booked close_reason | 8 |  |
| crypto_spot | vwap_bounce | n_register | id in register (19) | 0 |  |
| crypto_spot | vwap_bounce | n_total | not in register | 8 |  |
| crypto_spot | vwap_bounce | n_total_in_epoch | not in register, opened_at >= deploy boundary | 2 |  |
| crypto_spot | vwap_bounce | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 2 |  |
| crypto_spot | vwap_bounce | w_total_fee | not in register, in epoch, total_fee is not null | 2 |  |
| crypto_spot | vwap_bounce | w_exit_price | not in register, in epoch, exit_price is not null | 2 |  |
| crypto_spot | vwap_bounce | w_net_pnl | not in register, in epoch, net_pnl is not null | 2 |  |
| crypto_spot | vwap_bounce | first_in_epoch | not in register, in epoch: min(opened_at) | 2 | 2026-11-22 11:37:44.201+00 |
| crypto_spot | vwap_bounce | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| crypto_spot | vwap_pullback | n_booked_all | paper, opened+closed < cut, booked close_reason | 11 |  |
| crypto_spot | vwap_pullback | n_register | id in register (19) | 0 |  |
| crypto_spot | vwap_pullback | n_total | not in register | 11 |  |
| crypto_spot | vwap_pullback | n_total_in_epoch | not in register, opened_at >= deploy boundary | 6 |  |
| crypto_spot | vwap_pullback | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 6 |  |
| crypto_spot | vwap_pullback | w_total_fee | not in register, in epoch, total_fee is not null | 6 |  |
| crypto_spot | vwap_pullback | w_exit_price | not in register, in epoch, exit_price is not null | 6 |  |
| crypto_spot | vwap_pullback | w_net_pnl | not in register, in epoch, net_pnl is not null | 6 |  |
| crypto_spot | vwap_pullback | first_in_epoch | not in register, in epoch: min(opened_at) | 6 | 2026-09-20 00:59:16.194+00 |
| crypto_spot | vwap_pullback | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | mean_reversion | n_booked_all | paper, opened+closed < cut, booked close_reason | 4 |  |
| xstock_spot | mean_reversion | n_register | id in register (19) | 0 |  |
| xstock_spot | mean_reversion | n_total | not in register | 4 |  |
| xstock_spot | mean_reversion | n_total_in_epoch | not in register, opened_at >= deploy boundary | 2 |  |
| xstock_spot | mean_reversion | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 2 |  |
| xstock_spot | mean_reversion | w_total_fee | not in register, in epoch, total_fee is not null | 2 |  |
| xstock_spot | mean_reversion | w_exit_price | not in register, in epoch, exit_price is not null | 2 |  |
| xstock_spot | mean_reversion | w_net_pnl | not in register, in epoch, net_pnl is not null | 2 |  |
| xstock_spot | mean_reversion | first_in_epoch | not in register, in epoch: min(opened_at) | 2 | 2026-11-17 16:57:55.066+00 |
| xstock_spot | mean_reversion | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | morning_star | n_booked_all | paper, opened+closed < cut, booked close_reason | 169 |  |
| xstock_spot | morning_star | n_register | id in register (19) | 2 |  |
| xstock_spot | morning_star | n_total | not in register | 167 |  |
| xstock_spot | morning_star | n_total_in_epoch | not in register, opened_at >= deploy boundary | 78 |  |
| xstock_spot | morning_star | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 78 |  |
| xstock_spot | morning_star | w_total_fee | not in register, in epoch, total_fee is not null | 78 |  |
| xstock_spot | morning_star | w_exit_price | not in register, in epoch, exit_price is not null | 78 |  |
| xstock_spot | morning_star | w_net_pnl | not in register, in epoch, net_pnl is not null | 78 |  |
| xstock_spot | morning_star | first_in_epoch | not in register, in epoch: min(opened_at) | 78 | 2026-11-10 15:05:52.594+00 |
| xstock_spot | morning_star | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | pivot_shift | n_booked_all | paper, opened+closed < cut, booked close_reason | 130 |  |
| xstock_spot | pivot_shift | n_register | id in register (19) | 1 |  |
| xstock_spot | pivot_shift | n_total | not in register | 129 |  |
| xstock_spot | pivot_shift | n_total_in_epoch | not in register, opened_at >= deploy boundary | 60 |  |
| xstock_spot | pivot_shift | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 60 |  |
| xstock_spot | pivot_shift | w_total_fee | not in register, in epoch, total_fee is not null | 60 |  |
| xstock_spot | pivot_shift | w_exit_price | not in register, in epoch, exit_price is not null | 60 |  |
| xstock_spot | pivot_shift | w_net_pnl | not in register, in epoch, net_pnl is not null | 60 |  |
| xstock_spot | pivot_shift | first_in_epoch | not in register, in epoch: min(opened_at) | 60 | 2026-11-10 15:10:02.346+00 |
| xstock_spot | pivot_shift | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | range_trade | n_booked_all | paper, opened+closed < cut, booked close_reason | 23 |  |
| xstock_spot | range_trade | n_register | id in register (19) | 0 |  |
| xstock_spot | range_trade | n_total | not in register | 23 |  |
| xstock_spot | range_trade | n_total_in_epoch | not in register, opened_at >= deploy boundary | 4 |  |
| xstock_spot | range_trade | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 4 |  |
| xstock_spot | range_trade | w_total_fee | not in register, in epoch, total_fee is not null | 4 |  |
| xstock_spot | range_trade | w_exit_price | not in register, in epoch, exit_price is not null | 4 |  |
| xstock_spot | range_trade | w_net_pnl | not in register, in epoch, net_pnl is not null | 4 |  |
| xstock_spot | range_trade | first_in_epoch | not in register, in epoch: min(opened_at) | 4 | 2026-11-12 20:15:02.856+00 |
| xstock_spot | range_trade | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | sma_trend_ride | n_booked_all | paper, opened+closed < cut, booked close_reason | 224 |  |
| xstock_spot | sma_trend_ride | n_register | id in register (19) | 0 |  |
| xstock_spot | sma_trend_ride | n_total | not in register | 224 |  |
| xstock_spot | sma_trend_ride | n_total_in_epoch | not in register, opened_at >= deploy boundary | 22 |  |
| xstock_spot | sma_trend_ride | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 22 |  |
| xstock_spot | sma_trend_ride | w_total_fee | not in register, in epoch, total_fee is not null | 22 |  |
| xstock_spot | sma_trend_ride | w_exit_price | not in register, in epoch, exit_price is not null | 22 |  |
| xstock_spot | sma_trend_ride | w_net_pnl | not in register, in epoch, net_pnl is not null | 22 |  |
| xstock_spot | sma_trend_ride | first_in_epoch | not in register, in epoch: min(opened_at) | 22 | 2026-11-11 13:18:13.253+00 |
| xstock_spot | sma_trend_ride | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | strong_bull_trend | n_booked_all | paper, opened+closed < cut, booked close_reason | 216 |  |
| xstock_spot | strong_bull_trend | n_register | id in register (19) | 2 |  |
| xstock_spot | strong_bull_trend | n_total | not in register | 214 |  |
| xstock_spot | strong_bull_trend | n_total_in_epoch | not in register, opened_at >= deploy boundary | 197 |  |
| xstock_spot | strong_bull_trend | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 197 |  |
| xstock_spot | strong_bull_trend | w_total_fee | not in register, in epoch, total_fee is not null | 197 |  |
| xstock_spot | strong_bull_trend | w_exit_price | not in register, in epoch, exit_price is not null | 197 |  |
| xstock_spot | strong_bull_trend | w_net_pnl | not in register, in epoch, net_pnl is not null | 197 |  |
| xstock_spot | strong_bull_trend | first_in_epoch | not in register, in epoch: min(opened_at) | 197 | 2026-11-09 15:06:16.183+00 |
| xstock_spot | strong_bull_trend | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | vwap_bounce | n_booked_all | paper, opened+closed < cut, booked close_reason | 49 |  |
| xstock_spot | vwap_bounce | n_register | id in register (19) | 0 |  |
| xstock_spot | vwap_bounce | n_total | not in register | 49 |  |
| xstock_spot | vwap_bounce | n_total_in_epoch | not in register, opened_at >= deploy boundary | 42 |  |
| xstock_spot | vwap_bounce | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 42 |  |
| xstock_spot | vwap_bounce | w_total_fee | not in register, in epoch, total_fee is not null | 42 |  |
| xstock_spot | vwap_bounce | w_exit_price | not in register, in epoch, exit_price is not null | 42 |  |
| xstock_spot | vwap_bounce | w_net_pnl | not in register, in epoch, net_pnl is not null | 42 |  |
| xstock_spot | vwap_bounce | first_in_epoch | not in register, in epoch: min(opened_at) | 42 | 2026-11-12 21:53:32.607+00 |
| xstock_spot | vwap_bounce | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |
| xstock_spot | vwap_pullback | n_booked_all | paper, opened+closed < cut, booked close_reason | 533 |  |
| xstock_spot | vwap_pullback | n_register | id in register (19) | 7 |  |
| xstock_spot | vwap_pullback | n_total | not in register | 526 |  |
| xstock_spot | vwap_pullback | n_total_in_epoch | not in register, opened_at >= deploy boundary | 91 |  |
| xstock_spot | vwap_pullback | w_entry_fee_rate | not in register, in epoch, entry_fee_rate is not null | 91 |  |
| xstock_spot | vwap_pullback | w_total_fee | not in register, in epoch, total_fee is not null | 91 |  |
| xstock_spot | vwap_pullback | w_exit_price | not in register, in epoch, exit_price is not null | 91 |  |
| xstock_spot | vwap_pullback | w_net_pnl | not in register, in epoch, net_pnl is not null | 91 |  |
| xstock_spot | vwap_pullback | first_in_epoch | not in register, in epoch: min(opened_at) | 91 | 2026-11-10 13:38:02.935+00 |
| xstock_spot | vwap_pullback | ctl_stamp_gap | opened between epoch stamp and deploy boundary (control, expect 0) | 0 |  |

*Source: `cell_active.csv` — 200 rows, printed whole.*

| cls | strat | n_total | n_total_in_epoch | w_entry_fee_rate | w_entry_mode | first_in_epoch |
|---|---|---|---|---|---|---|
| crypto_spot | defensive_hedge | 16 | 1 | 1 | 1 | 2026-12-02 23:40:20.146+00 |
| crypto_spot | dhma | 2 | 0 | 0 | 0 |  |
| crypto_spot | inside_bar_reversal | 1 | 0 | 0 | 0 |  |
| crypto_spot | mean_reversion | 74 | 16 | 16 | 16 | 2026-11-15 02:53:23.667+00 |
| crypto_spot | morning_star | 1152 | 151 | 151 | 151 | 2026-11-07 17:55:25.82+00 |
| crypto_spot | pivot_shift | 62 | 4 | 4 | 4 | 2026-11-13 07:30:30.578+00 |
| crypto_spot | range_trade | 845 | 70 | 70 | 70 | 2026-11-09 07:31:41.911+00 |
| crypto_spot | reverse_impulse | 728 | 47 | 47 | 47 | 2026-11-07 16:44:34.82+00 |
| crypto_spot | sma_trend_ride | 18 | 1 | 1 | 1 | 2026-12-01 08:37:36.385+00 |
| crypto_spot | strong_bull_trend | 7239 | 622 | 622 | 622 | 2026-11-07 16:29:34.793+00 |
| crypto_spot | support_bounce | 108 | 0 | 0 | 0 |  |
| crypto_spot | volatility_edge | 25 | 0 | 0 | 0 |  |
| crypto_spot | vwap_bounce | 13 | 0 | 0 | 0 |  |
| crypto_spot | vwap_pullback | 1254 | 57 | 57 | 57 | 2026-11-07 18:13:25.834+00 |
| xstock_spot | inside_bar_reversal | 3 | 0 | 0 | 0 |  |
| xstock_spot | mean_reversion | 25 | 5 | 5 | 5 | 2026-11-17 16:57:37.474+00 |
| xstock_spot | morning_star | 5593 | 1043 | 1043 | 1043 | 2026-11-09 03:03:31.547+00 |
| xstock_spot | pivot_shift | 2121 | 580 | 580 | 580 | 2026-11-09 08:35:55.197+00 |
| xstock_spot | range_trade | 212 | 15 | 15 | 15 | 2026-11-09 14:28:56.176+00 |
| xstock_spot | reverse_impulse | 20 | 0 | 0 | 0 |  |
| xstock_spot | sma_trend_ride | 4701 | 1123 | 1123 | 1123 | 2026-11-09 01:35:52.21+00 |
| xstock_spot | strong_bull_trend | 2490 | 1902 | 1902 | 1902 | 2026-11-09 01:58:25.069+00 |
| xstock_spot | vwap_bounce | 1000 | 465 | 465 | 465 | 2026-11-09 01:58:54.706+00 |
| xstock_spot | vwap_pullback | 6597 | 1153 | 1153 | 1153 | 2026-11-09 02:03:56.484+00 |

*Source: `cell_vts.csv` — 24 rows, printed whole.*

- **Register sum:** 19, which matches §4.1. ⚠️ **This dry run excluded by PREDICATE** (the Step-2 `cell_active.sql` at `1d812b4c5`, lines 15-21: `close_reason in ('manual_stop','reset')` plus the two ids; the file at the Step-3 ref no longer carries that predicate), while the register is BY ID. Today the two coincide: the predicate rows are exactly the 17 in `active_reg17` (whose predicate also admits `hard_reset` and `engine_stop_cleanup`, 0 each at the cut). They will not stay equal, so P-1 excludes on the register id list (Langston C-2). **Done at Step 3 (`2f3f61b73`):** the table above is the re-run by id, one row per metric with its predicate printed beside it, `first_in_epoch` now also excludes the register, and a control row `ctl_stamp_gap` counts rows opened between the epoch stamp and the deploy boundary. Compared cell by cell with the Step-2 predicate run: 20 cells in both, 0 differing values, and the control is 0 in all 20.
- **ACTIVE cells:** every in-epoch row carries all four fields written.
- **Empty cells:** the 18 (class × strategy) cells absent from the ACTIVE table are absent because no strategy booked there inside the KD-159 frame. They are reported as **zero eligible opportunities**, a separate state, never as zero-with-field.
- **KD-159 reproduction:**

| cls | bucket | n |
|---|---|---|
| crypto_spot | booked_outcome | 350 |
| crypto_spot | manual_or_reset | 7 |
| crypto_spot | never_filled | 52 |
| xstock_spot | booked_outcome | 1031 |
| xstock_spot | manual_or_reset | 10 |
| xstock_spot | never_filled | 137 |

*Source: `kd159_recon.csv` — 6 rows, printed whole.*

- **REJECTED:** the output schema carries `site ∈ {A0, A1, B1, C1}` × `grade ∈ {Fill-bounded, Price-only, Unobservable}`. Every cell reports **unavailable source** until row 152's record exists. Deferred to row 152 (P-10).

### 4.4 Objective 4 — Retention against the horizon, and the warm read

- **Hot horizons** (`STORAGE_POLICY.md:46` 15 days, `:47` 30 days, `:50` 365 days).
  - **F-3 seam:** `signal_eval_archive` keeps 15 days hot and `signal_eval_provenance` keeps 30. So an inner join across them is complete for only 15 days.
  - **This seam already has code:** `server/services/data-archive/hot-horizon.ts` (B-DB-SIZE-RELIEF OBJ-3 P6/F8). It exports `DATA_LIFECYCLE_SCOPE_SQL`, `parseLifecycleNumber` (a finite, positive jsonb number, else null) and `HOT_HORIZON_SQL`, and it **refuses on a missing key**. The b75 sweep's config load and the readers already share it. **P-4 reuses it and builds nothing new.**
  - `SYSTEM_IMPACT_MAP.md:2394` still says *"(partitioned, 90d retention co-aligned)"* (§8).
- **Warm basis (F-4).** The `dt-archive` manifest (`manifest_all`, 42 rows) has three `completeness_basis` values:

| source_table | tier | state | basis | n | mn | mx |
|---|---|---|---|---|---|---|
| context_bridge_log | cold | active | unverified-legacy | 3 | 2025-12-01 | 2026-03-01 |
| context_bridge_log | warm | active | unverified-legacy | 1 | 2026-03-01 | 2026-04-01 |
| context_bridge_log | warm | migrated | unverified-legacy | 2 | 2026-01-01 | 2026-03-01 |
| crypto_perp_ohlc_1m | warm | active | gate-deployed-unrecorded | 1 | 2026-09-16 | 2026-09-17 |
| crypto_perp_ohlc_1m | warm | active | source-count-matched | 50 | 2026-09-17 | 2026-11-06 |
| crypto_perp_ohlc_1m | warm | active | unverified-legacy | 29 | 2026-08-18 | 2026-09-16 |
| crypto_perp_ticker_snap | warm | active | gate-deployed-unrecorded | 1 | 2026-09-16 | 2026-09-17 |
| crypto_perp_ticker_snap | warm | active | source-count-matched | 50 | 2026-09-17 | 2026-11-06 |
| crypto_perp_ticker_snap | warm | active | unverified-legacy | 29 | 2026-08-18 | 2026-09-16 |
| crypto_spot_ohlc_1m | warm | active | source-count-matched | 7 | 2026-04-01 | 2026-11-01 |
| crypto_spot_ticker_snap | warm | active | source-count-matched | 31 | 2026-09-01 | 2026-11-01 |
| crypto_spot_ticker_snap | warm | active | unverified-legacy | 5 | 2026-04-01 | 2026-09-01 |
| disk_file.data_aggregates | warm | active | source-count-matched | 215 | 2026-03-30 | 2026-11-01 |
| disk_file.data_aggregates.hourly | warm | active | source-count-matched | 5138 | 2026-03-30 | 2026-11-01 |
| disk_file.diagnostic_reports | warm | active | source-count-matched | 1 | 2026-03-30 | 2026-11-04 |
| disk_file.phase15b_dbs_telemetry | warm | active | source-count-matched | 199 | 2026-04-15 | 2026-11-01 |
| disk_file.phase15b_dbs_telemetry.consumer_sites | warm | active | source-count-matched | 199 | 2026-04-15 | 2026-11-01 |
| disk_file.vts_eval_history | warm | active | source-count-matched | 214 | 2026-03-30 | 2026-11-01 |
| exit_decision_archive | cold | active | unverified-legacy | 1 | 2026-05-01 | 2026-06-01 |
| exit_decision_archive | warm | active | source-count-matched | 2 | 2026-09-01 | 2026-11-01 |
| exit_decision_archive | warm | active | unverified-legacy | 3 | 2026-06-01 | 2026-09-01 |
| exit_decision_archive | warm | migrated | unverified-legacy | 1 | 2026-05-01 | 2026-06-01 |
| macro_feed_archive | warm | active | source-count-matched | 2 | 2026-09-01 | 2026-11-01 |
| macro_feed_archive | warm | active | unverified-legacy | 4 | 2026-05-01 | 2026-09-01 |
| pair_scan_archive | warm | active | source-count-matched | 61 | 2026-09-01 | 2026-11-01 |
| pair_scan_archive | warm | active | unverified-legacy | 93 | 2026-05-01 | 2026-09-01 |
| signal_eval_archive | warm | active | gate-deployed-unrecorded | 1 | 2026-09-16 | 2026-09-17 |
| signal_eval_archive | warm | active | source-count-matched | 65 | 2026-09-17 | 2026-11-21 |
| signal_eval_archive | warm | active | unverified-legacy | 133 | 2026-05-05 | 2026-09-16 |
| signal_eval_provenance | warm | active | source-count-matched | 61 | 2026-09-01 | 2026-11-01 |
| signal_eval_provenance | warm | active | unverified-legacy | 63 | 2026-06-01 | 2026-09-01 |
| switch_on_shadow_evidence | warm | active | source-count-matched | 2 | 2026-07-01 | 2026-09-01 |
| xstock_bar_revision_event | warm | active | source-count-matched | 44 | 2026-10-15 | 2026-11-28 |
| xstock_perp_ohlc_1m | warm | active | source-count-matched | 7 | 2026-04-01 | 2026-11-01 |
| xstock_perp_ohlc_1m | warm | active | unverified-legacy | 1 | 2025-01-15 | 2025-01-16 |
| xstock_perp_ticker_snap | warm | active | source-count-matched | 2 | 2026-09-01 | 2026-11-01 |
| xstock_perp_ticker_snap | warm | active | unverified-legacy | 63 | 2026-04-01 | 2026-09-01 |
| xstock_spot_ohlc_15m_snapshot | warm | active | source-count-matched | 124 | 2026-05-21 | 2026-11-06 |
| xstock_spot_ohlc_1m | warm | active | source-count-matched | 26 | 2026-04-01 | 2026-11-01 |
| xstock_spot_ohlc_60m_snapshot | warm | active | source-count-matched | 137 | 2026-05-06 | 2026-11-06 |
| xstock_spot_ticker_snap | warm | active | gate-deployed-unrecorded | 1 | 2026-09-16 | 2026-09-17 |
| xstock_spot_ticker_snap | warm | active | source-count-matched | 50 | 2026-09-17 | 2026-11-06 |
| xstock_spot_ticker_snap | warm | active | unverified-legacy | 137 | 2026-04-01 | 2026-09-16 |

*Source: `manifest_all.csv` — 43 rows, printed whole.*

  - **No trade-table rows are in the manifest.** That means the window has not opened yet, not that the tables are never archived: `closed_trades` is registered on the plain archive lane (`STORAGE_POLICY.md:50`), and registered is not exercised (`:200`, `:228`). Its first row reaches 365 days on 2027-07-15. `vts_open_trades` is on the same archive-before-delete lane (`b75-retention-sweep.ts:271`, `closed = true`; the old hard delete is superseded, `STORAGE_POLICY.md:216`), also registered and not exercised; its first row is eligible 2027-05-11.
  - VTS `exit_decision_archive` objects (`vts_out`):
    - unverified-legacy warm migrated 05-01..06-01 ×1;
    - source-count-matched warm active 09-01..11-01 ×2;
    - unverified-legacy warm active 06-01..09-01 ×3;
    - unverified-legacy cold active 05-01..06-01 ×1.
- **The trade-table cells are hot-only (C-1).** P-4 adds a fail-closed completeness check (`p4_hot_check.sql` → `p4_hot_check.py`): for each source a cell reads, hot start = the later of (read time − the `data_lifecycle` key, read under `DATA_LIFECYCLE_SCOPE_SQL`) and the earliest row on the column the sweep ages by (`b75-retention-sweep.ts:225`, `:271`, `:276`). A missing or non-positive key **refuses** (as `parseLifecycleNumber`). If hot start is later than the cell's epoch start, the cell is published as **expired hot, warm read owed**, never as a count. Both trade tables are on the archive-before-delete lane but neither has been exercised, so no warm copy of a trade row has been proven to exist; this batch builds no warm read path for trade tables.
  - Two different dates, kept apart: a table's **first row becomes eligible for deletion** on 2027-07-15 (`closed_trades`) and 2027-05-11 (`vts_open_trades`); a **cell becomes incomplete** only when its own epoch start leaves hot (the `hot_until` column below).
  - Read 2026-12-06 19:37:43Z (`p4_hot_check.csv`). All six sources are complete from hot today:

| population | cls | tbl | aging | epoch_start | key_name | key_days | key_edge | data_edge | hot_start | state | hot_until | hot_until_basis | ctl_state_1s_before_hot_until | ctl_state_at_hot_until |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ACTIVE | crypto_spot | closed_trades | rows, day-floored cutoff | 2026-09-15 11:59:22+00 | closed_trades.hot_retention_days | 365 | 2025-12-06T00:00:00+00:00 | 2026-07-15T06:18:24.493000+00:00 | 2026-07-15T06:18:24.493000+00:00 | hot_complete | 2027-09-16T00:00:00+00:00 | rows closed at or after the epoch start leave once floor_day(now - 365d) passes it | hot_complete | expired_hot_warm_read_owed |
| ACTIVE | xstock_spot | closed_trades | rows, day-floored cutoff | 2026-11-07 19:06:27+00 | closed_trades.hot_retention_days | 365 | 2025-12-06T00:00:00+00:00 | 2026-07-15T06:18:24.493000+00:00 | 2026-07-15T06:18:24.493000+00:00 | hot_complete | 2027-11-08T00:00:00+00:00 | rows closed at or after the epoch start leave once floor_day(now - 365d) passes it | hot_complete | expired_hot_warm_read_owed |
| VTS | crypto_spot | vts_open_trades | rows, day-floored cutoff | 2026-11-07 15:15:11+00 | vts_open_trades.closed_gc_retention_days | 365 | 2025-12-06T00:00:00+00:00 | 2026-05-11T00:06:25.984383+00:00 | 2026-05-11T00:06:25.984383+00:00 | hot_complete | 2027-11-08T00:00:00+00:00 | rows closed at or after the epoch start leave once floor_day(now - 365d) passes it | hot_complete | expired_hot_warm_read_owed |
| VTS | crypto_spot | exit_decision_archive | whole children by name | 2026-11-07 15:15:11+00 | exit_decision_archive.hot_retention_days | 30 | 2026-11-01T00:00:00+00:00 | 2026-11-01T00:05:32.395000+00:00 | 2026-11-01T00:05:32.395000+00:00 | hot_complete | 2026-12-31T00:00:00+00:00 | exit_decision_archive_2026_11 (monthly, 2026-11-01 to 2026-12-01) holds the epoch start and is the first child holding in-epoch rows to become eligible | hot_complete | expired_hot_warm_read_owed |
| VTS | xstock_spot | vts_open_trades | rows, day-floored cutoff | 2026-11-07 19:06:27+00 | vts_open_trades.closed_gc_retention_days | 365 | 2025-12-06T00:00:00+00:00 | 2026-05-11T00:06:25.984383+00:00 | 2026-05-11T00:06:25.984383+00:00 | hot_complete | 2027-11-08T00:00:00+00:00 | rows closed at or after the epoch start leave once floor_day(now - 365d) passes it | hot_complete | expired_hot_warm_read_owed |
| VTS | xstock_spot | exit_decision_archive | whole children by name | 2026-11-07 19:06:27+00 | exit_decision_archive.hot_retention_days | 30 | 2026-11-01T00:00:00+00:00 | 2026-11-01T00:05:32.395000+00:00 | 2026-11-01T00:05:32.395000+00:00 | hot_complete | 2026-12-31T00:00:00+00:00 | exit_decision_archive_2026_11 (monthly, 2026-11-01 to 2026-12-01) holds the epoch start and is the first child holding in-epoch rows to become eligible | hot_complete | expired_hot_warm_read_owed |

*Source: `p4_hot_states.csv` — 6 rows, printed whole.*

  - ⚠️ **Finding, folded into this batch (P-4):** `exit_decision_archive` keeps **30 days** hot and carries the VTS outcome link (`n_with_field`, §4.6). It is a **partitioned** table, and the sweep drops it one whole child at a time (`isPartitionEligible`, `sweep-slicing.ts:146-152`; `cutoffMonth`, `b75-retention-sweep.ts:2300`), so its hot start is the oldest surviving child, not row age. Both VTS epoch starts sit in the **monthly** child `exit_decision_archive_2026_11` (Nov 1 to Dec 1, `p4_partitions.csv`). That child becomes droppable from **2026-12-31 00:00Z**; until then every in-epoch link is hot. `p4_hot_check.py` decides this from the catalog bounds, and its positive control flips the state at exactly that moment on all six rows. From 2026-12-31 a hot-only run must publish the VTS outcome cells as *expired hot, warm read owed*. The `p6_vts.sql` header claim that an in-epoch row *"cannot lose its link to expiry here"* held only at the read and is corrected. **Consequence for the gate:** the VTS outcome count reads complete from hot until 2026-12-31; after that it needs the warm read (KD-163 lane), or the gate reads the VTS outcome from a source with a longer horizon. Which of those the gate takes is a Step-4 question for Langston. DISPOSITION: folded into this batch (P-4).
- **The warm read is OWED, not done.**
  - Warm objects (Supabase Storage `dt-archive`, JSONL.gz) are readable only through `b75-rehydrate.ts`. That tool opens its own direct database connection (`:622`) and storage client (`:644`), which a crew session does not run (KD-96/KD-100).
  - P-4 performs it through the KD-163 authorized lane (`Langston Design Asks/KD-163_coltrane-consolidated-proposal_r1.md:29`; KD-164 `DECISIONS.md:188`) on two objects: one `signal_eval_archive` `source-count-matched` object and one `unverified-legacy` object. Each count is printed beside its `completeness_basis`.

### 4.5 Objective 5 — Detection proof (F-7, O-4)

- **Registered comparator (F-8, O-4):** the API's closed-trade list against `closed_trades` by id.
  - api 2,368 = db 2,368, with max `closedAt` 2026-12-06T04:10:07.720Z.
  - 20 cells, **0 diffs** (`o4_compare.out`, `o4b/compare.py`).
- **Misclassification control, in a COPY:** one row (`d1adea47-cb3b-4cf3-9e01-748138eaad4b`) was copied, its class changed in the copy, and the copy fed through the unchanged comparator. **It reported 1 misclassified.** ✅
- **Removal control, by predicate:** one row was excluded. **It reported 1 missing.** ✅
- **Read-instant drift, stated:** the row count moved 2,368 → 2,388 → 2,389 across separate reads that afternoon as trades closed. Every table names its own cutoff, and the comparator pinned both sides to one `closedAt` bound.
- **P-5, positive controls for the two zeros (done, `p5_controls.sql`).** One real paper row (the O-4 seed, present: 1) was copied inside the statement with only the tested field changed, and fed through the bucket predicate copied unchanged from `step0_active.sql`. Nothing was written.
  - real: `hard_reset` 0, `record_restored_from_position = true` 0, rows read 2,388.
  - real + a copy with `close_reason = 'hard_reset'`: the bucket returns **1**. ✅
  - real + a copy with `record_restored_from_position = true`: returns **1**. ✅
  - Reach, all modes, no cut: 2,389 rows, and 2,389 carry a non-null `record_restored_from_position` (the column is NOT NULL default false, `schema.ts:1838`), so the 0 is a read of a populated field, not of an absent one.
  - Both zeros now stand on an instrument shown able to return 1. REJECTED stays unavailable by design (row 152).

| arm | metric | n |
|---|---|---|
| reach: all modes, no cut | close_reason=hard_reset | 0 |
| reach: all modes, no cut | record_restored_from_position is not null | 2389 |
| reach: all modes, no cut | record_restored_from_position=true | 0 |
| reach: all modes, no cut | rows | 2389 |
| real | bucket=hard_reset | 0 |
| real | record_restored_from_position=true | 0 |
| real | rows read | 2388 |
| real+hard_reset_copy | bucket=hard_reset | 1 |
| real+hard_reset_copy | record_restored_from_position=true | 0 |
| real+hard_reset_copy | rows read | 2389 |
| real+restored_copy | bucket=hard_reset | 0 |
| real+restored_copy | record_restored_from_position=true | 1 |
| real+restored_copy | rows read | 2389 |
| seed | seed row present | 1 |

*Source: `p5_controls.csv` — 14 rows, printed whole.*

### 4.6 Objective 6 — Four states plus two warm states

| state | real or constructed instance today |
|---|---|
| unavailable source | REJECTED, every cell (real) |
| missing field | `calibration_state` on every row (present-by-default ⇒ not written; real) |
| zero eligible opportunities | the 18 empty ACTIVE (class × strategy) cells (real) |
| insufficient observed outcomes | e.g. `crypto_spot/defensive_hedge` ACTIVE, 1 in-epoch row (real) |
| expired hot, read complete from warm | owed: the `source-count-matched` object at P-4; the VTS outcome link enters this state on 2026-12-31 00:00Z, when the November monthly child becomes droppable (§4.4) |
| warm copy of known-incomplete basis | owed: the `unverified-legacy` object at P-4, `completeness_basis` printed |

**Linked VTS outcomes.**
- 7-day closes with an `exit_decision_archive` row: crypto 197 linked / 36 not; xStock 1,762 / 317 (`cov_cls`, `cov_drop`).
- Every unlinked row has **no archive row at all** (`cov_why`: `any_arch = f`). So these are not late arrivals.
- Of the unlinked rows, 36 crypto and 310 xStock closed exactly at the maker deadline, i.e. maker-deadline expiries. The other 7 are `cov_7`.

| cls | linked | em | has_dl | closed_at_dl | count |
|---|---|---|---|---|---|
| crypto_spot | f | maker | t | t | 36 |
| crypto_spot | t | maker | t | f | 196 |
| crypto_spot | t | maker | t | t | 1 |
| xstock_spot | f | maker | t | f | 7 |
| xstock_spot | f | maker | t | t | 310 |
| xstock_spot | t | maker | t | f | 767 |
| xstock_spot | t | maker | t | t | 6 |
| xstock_spot | t | taker | f | f | 989 |

*Source: `cov_drop.csv` — 8 rows, printed whole.*

- **P-6 applies the VTS outcome link (done, `p6_vts.sql`, `p6_states.py`).** A VTS row counts toward `n_with_field` only if its trade id has an `exit_decision_archive` row. Unlinked in-epoch rows are classified: maker-deadline expiry, weekend, late, other. The `other` column is 0 in every cell; its positive control (`p6_other_ctl.sql`) copies one real maker-deadline row and moves its deadline: real → `md_expiry`, no deadline → `other`, deadline after the close → `other`. ✅
- **The 38-cell universe** is the 19 canonical strategies × 2 classes, the same 38 the KD-159 receipt used. A cell with no source row is zero eligible, never zero-with-field. Counts on today's corpus, pre-restart, **not decision-grade**:
  - ACTIVE: 20 observed (13 of them under the illustrative 30), 18 zero eligible.
  - VTS: 16 observed (5 under 30), 21 zero eligible, **1 missing field**: `crypto_spot/sma_trend_ride`, 1 in-epoch row, unlinked as a maker-deadline expiry.
  - The 30 is the KD-159 illustration only (scope §4). It is not a registered floor and decides nothing; P-7 applies each consumer row's registered floor.
- **Source rows follow the cells:** REJECTED per site and grade (unavailable, row 152), `calibration_state` (missing field, present-by-default), the six P-4 hot-start verdicts (all `hot_complete` at the read), and the KD-163 warm read (owed).
- ⛔ **After 2026-12-31 00:00Z the VTS outcome link is no longer hot-complete** (§4.4). A run from then on publishes `n_linked` as "expired hot, warm read owed" until the KD-163 read is in.

| population | cls | strat | n_eligible | with_field_basis | n_with_field | state | illustrative_floor_30 | note |
|---|---|---|---|---|---|---|---|---|
| ACTIVE | crypto_spot | vwap_pullback | 6 | net_pnl is not null | 6 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | abcd_long | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | sma_trend_ride | 21 | net_pnl is not null | 21 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | breakout | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | mean_reversion | 8 | net_pnl is not null | 8 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | range_trade | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | vwap_bounce | 2 | net_pnl is not null | 2 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | liquidity_trap | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | dhma | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | morning_star | 86 | net_pnl is not null | 86 | observed | >= 30 |  |
| ACTIVE | crypto_spot | inside_bar_reversal | 8 | net_pnl is not null | 8 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | support_bounce | 3 | net_pnl is not null | 3 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | pivot_shift | 8 | net_pnl is not null | 8 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | reverse_impulse | 16 | net_pnl is not null | 16 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | defensive_hedge | 1 | net_pnl is not null | 1 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | adaptive_flow | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | volatility_edge | 5 | net_pnl is not null | 5 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | crypto_spot | strong_bull_trend | 152 | net_pnl is not null | 152 | observed | >= 30 |  |
| ACTIVE | crypto_spot | orb | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut; orb is xstock_spot only (strategy-sync.ts, B79.0d) |
| ACTIVE | xstock_spot | vwap_pullback | 91 | net_pnl is not null | 91 | observed | >= 30 |  |
| ACTIVE | xstock_spot | abcd_long | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | sma_trend_ride | 22 | net_pnl is not null | 22 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | xstock_spot | breakout | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | mean_reversion | 2 | net_pnl is not null | 2 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | xstock_spot | range_trade | 4 | net_pnl is not null | 4 | observed | < 30: insufficient observed outcomes at the illustration |  |
| ACTIVE | xstock_spot | vwap_bounce | 42 | net_pnl is not null | 42 | observed | >= 30 |  |
| ACTIVE | xstock_spot | liquidity_trap | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | dhma | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | morning_star | 78 | net_pnl is not null | 78 | observed | >= 30 |  |
| ACTIVE | xstock_spot | inside_bar_reversal | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | support_bounce | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | pivot_shift | 60 | net_pnl is not null | 60 | observed | >= 30 |  |
| ACTIVE | xstock_spot | reverse_impulse | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | defensive_hedge | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | adaptive_flow | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | volatility_edge | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | strong_bull_trend | 197 | net_pnl is not null | 197 | observed | >= 30 |  |
| ACTIVE | xstock_spot | orb | 0 | net_pnl is not null | 0 | zero_eligible |  | no booked paper close in the extract before the cut |
| VTS | crypto_spot | vwap_pullback | 57 | exit_decision_archive row exists | 43 | observed | >= 30 | unlinked: md_expiry 14, weekend 0, late 0, other 0 |
| VTS | crypto_spot | abcd_long | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | crypto_spot | sma_trend_ride | 1 | exit_decision_archive row exists | 0 | missing_field |  | unlinked: md_expiry 1, weekend 0, late 0, other 0 |
| VTS | crypto_spot | breakout | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | crypto_spot | mean_reversion | 16 | exit_decision_archive row exists | 16 | observed | < 30: insufficient observed outcomes at the illustration |  |
| VTS | crypto_spot | range_trade | 70 | exit_decision_archive row exists | 55 | observed | >= 30 | unlinked: md_expiry 15, weekend 0, late 0, other 0 |
| VTS | crypto_spot | vwap_bounce | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 13 closed rows, all before the epoch boundary |
| VTS | crypto_spot | liquidity_trap | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | crypto_spot | dhma | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 2 closed rows, all before the epoch boundary |
| VTS | crypto_spot | morning_star | 151 | exit_decision_archive row exists | 129 | observed | >= 30 | unlinked: md_expiry 22, weekend 0, late 0, other 0 |
| VTS | crypto_spot | inside_bar_reversal | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 1 closed rows, all before the epoch boundary |
| VTS | crypto_spot | support_bounce | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 108 closed rows, all before the epoch boundary |
| VTS | crypto_spot | pivot_shift | 4 | exit_decision_archive row exists | 4 | observed | < 30: insufficient observed outcomes at the illustration |  |
| VTS | crypto_spot | reverse_impulse | 47 | exit_decision_archive row exists | 35 | observed | >= 30 | unlinked: md_expiry 12, weekend 0, late 0, other 0 |
| VTS | crypto_spot | defensive_hedge | 1 | exit_decision_archive row exists | 1 | observed | < 30: insufficient observed outcomes at the illustration |  |
| VTS | crypto_spot | adaptive_flow | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | crypto_spot | volatility_edge | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 25 closed rows, all before the epoch boundary |
| VTS | crypto_spot | strong_bull_trend | 622 | exit_decision_archive row exists | 537 | observed | >= 30 | unlinked: md_expiry 85, weekend 0, late 0, other 0 |
| VTS | crypto_spot | orb | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut; orb is xstock_spot only (strategy-sync.ts, B79.0d) |
| VTS | xstock_spot | vwap_pullback | 1153 | exit_decision_archive row exists | 961 | observed | >= 30 | unlinked: md_expiry 184, weekend 0, late 8, other 0 |
| VTS | xstock_spot | abcd_long | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | sma_trend_ride | 1123 | exit_decision_archive row exists | 905 | observed | >= 30 | unlinked: md_expiry 205, weekend 3, late 10, other 0 |
| VTS | xstock_spot | breakout | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | mean_reversion | 5 | exit_decision_archive row exists | 5 | observed | < 30: insufficient observed outcomes at the illustration |  |
| VTS | xstock_spot | range_trade | 15 | exit_decision_archive row exists | 13 | observed | < 30: insufficient observed outcomes at the illustration | unlinked: md_expiry 2, weekend 0, late 0, other 0 |
| VTS | xstock_spot | vwap_bounce | 465 | exit_decision_archive row exists | 408 | observed | >= 30 | unlinked: md_expiry 57, weekend 0, late 0, other 0 |
| VTS | xstock_spot | liquidity_trap | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | dhma | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | morning_star | 1043 | exit_decision_archive row exists | 995 | observed | >= 30 | unlinked: md_expiry 48, weekend 0, late 0, other 0 |
| VTS | xstock_spot | inside_bar_reversal | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 3 closed rows, all before the epoch boundary |
| VTS | xstock_spot | support_bounce | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | pivot_shift | 580 | exit_decision_archive row exists | 559 | observed | >= 30 | unlinked: md_expiry 21, weekend 0, late 0, other 0 |
| VTS | xstock_spot | reverse_impulse | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | 20 closed rows, all before the epoch boundary |
| VTS | xstock_spot | defensive_hedge | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | adaptive_flow | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | volatility_edge | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| VTS | xstock_spot | strong_bull_trend | 1902 | exit_decision_archive row exists | 1499 | observed | >= 30 | unlinked: md_expiry 398, weekend 0, late 5, other 0 |
| VTS | xstock_spot | orb | 0 | exit_decision_archive row exists | 0 | zero_eligible |  | no closed VTS row before the cut |
| REJECTED | crypto_spot | A1 SQE birth / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | A1 SQE birth / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | A1 SQE birth / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | B1 RTB refresh / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | B1 RTB refresh / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | B1 RTB refresh / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | C1 open gate / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | C1 open gate / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | crypto_spot | C1 open gate / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | A1 SQE birth / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | A1 SQE birth / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | A1 SQE birth / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | B1 RTB refresh / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | B1 RTB refresh / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | B1 RTB refresh / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | C1 open gate / Fill-bounded |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | C1 open gate / Price-only |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| REJECTED | xstock_spot | C1 open gate / Unobservable |  |  |  | unavailable_source |  | row 152 (B-NETEV-REFUSAL-INSTRUMENT) owns the record; nothing counts until it exists |
| FIELD calibration_state | crypto_spot/paper | closed_trades | 868 | value = pre_calibration_xstock_2026_05 | 0 | missing_field (present-by-default) |  | every row carries the column DEFAULT; writer census in the pre-audit field table (only writer is exit-strategy-replay-service.ts into exit_strategy_alternates), so it never counts as n_with_field |
| FIELD calibration_state | xstock_spot/paper | closed_trades | 1521 | value = pre_calibration_xstock_2026_05 | 0 | missing_field (present-by-default) |  | every row carries the column DEFAULT; writer census in the pre-audit field table (only writer is exit-strategy-replay-service.ts into exit_strategy_alternates), so it never counts as n_with_field |
| FIELD calibration_state | crypto_spot | vts_open_trades | 204197 | value = pre_calibration_xstock_2026_05 | 0 | missing_field (present-by-default) |  | every row carries the column DEFAULT; writer census in the pre-audit field table (only writer is exit-strategy-replay-service.ts into exit_strategy_alternates), so it never counts as n_with_field |
| FIELD calibration_state | xstock_spot | vts_open_trades | 86995 | value = pre_calibration_xstock_2026_05 | 0 | missing_field (present-by-default) |  | every row carries the column DEFAULT; writer census in the pre-audit field table (only writer is exit-strategy-replay-service.ts into exit_strategy_alternates), so it never counts as n_with_field |
| SOURCE | ACTIVE crypto_spot | closed_trades |  | closed_trades.hot_retention_days = 365 |  | hot_complete |  | epoch 2026-09-15 11:59:22+00; hot start 2026-07-15T06:18:24.493000+00:00; complete from hot until 2027-09-16T00:00:00+00:00 |
| SOURCE | ACTIVE xstock_spot | closed_trades |  | closed_trades.hot_retention_days = 365 |  | hot_complete |  | epoch 2026-11-07 19:06:27+00; hot start 2026-07-15T06:18:24.493000+00:00; complete from hot until 2027-11-08T00:00:00+00:00 |
| SOURCE | VTS crypto_spot | vts_open_trades |  | vts_open_trades.closed_gc_retention_days = 365 |  | hot_complete |  | epoch 2026-11-07 15:15:11+00; hot start 2026-05-11T00:06:25.984383+00:00; complete from hot until 2027-11-08T00:00:00+00:00 |
| SOURCE | VTS crypto_spot | exit_decision_archive |  | exit_decision_archive.hot_retention_days = 30 |  | hot_complete |  | epoch 2026-11-07 15:15:11+00; hot start 2026-11-01T00:05:32.395000+00:00; complete from hot until 2026-12-31T00:00:00+00:00 |
| SOURCE | VTS xstock_spot | vts_open_trades |  | vts_open_trades.closed_gc_retention_days = 365 |  | hot_complete |  | epoch 2026-11-07 19:06:27+00; hot start 2026-05-11T00:06:25.984383+00:00; complete from hot until 2027-11-08T00:00:00+00:00 |
| SOURCE | VTS xstock_spot | exit_decision_archive |  | exit_decision_archive.hot_retention_days = 30 |  | hot_complete |  | epoch 2026-11-07 19:06:27+00; hot start 2026-11-01T00:05:32.395000+00:00; complete from hot until 2026-12-31T00:00:00+00:00 |
| SOURCE | archives | warm copy of known-incomplete basis |  |  |  | owed: KD-163 read |  | KD-163 rehydrate read with completeness_basis printed beside the count |

*Source: `p6_states.csv` — 105 rows, printed whole. Its four FIELD `calibration_state` counts come from `f2_defaults.csv`, a live count read 2026-12-06 before 18:27:21Z (Step 2 commit `c6a345da3`); they grow with every new close and are one read, not a fixed result (§9).*
- **Rows below the outcome floor** (`below2`): 21 xStock rows, 11-30 → 12-03, TP 8 / SL 13. Printed whole:

| trade_id | symbol | exit_reason | captured_at | closed_at | sh | tw |
|---|---|---|---|---|---|---|
| vts_xstock_spot_1795797700307_cyru4ib | WDC/USD | TP_target_hit | 2026-11-30 01:35:32.348+00 | 2026-11-30 01:35:32.360334+00 |  |  |
| vts_xstock_spot_1795797700368_cm5e90w | WDC/USD | TP_target_hit | 2026-11-30 01:35:32.408+00 | 2026-11-30 01:35:32.420654+00 |  |  |
| vts_xstock_spot_1795627536432_d2tnbhm | MRNA/USD | TP_target_hit | 2026-11-30 14:45:45.271+00 | 2026-11-30 14:45:45.319183+00 |  |  |
| vts_xstock_spot_1795628316628_9daw55l | LIN/USD | TP_target_hit | 2026-11-30 14:45:45.381+00 | 2026-11-30 14:45:45.394154+00 |  |  |
| vts_xstock_spot_1795796796287_tchjh66 | HPQ/USD | SL_hit | 2026-11-30 14:45:45.43+00 | 2026-11-30 14:45:45.442573+00 |  |  |
| vts_xstock_spot_1796009999216_dayvy3x | OKLO/USD | SL_hit | 2026-11-30 14:45:45.466+00 | 2026-11-30 14:45:45.480114+00 |  |  |
| vts_xstock_spot_1795540169227_0apw6va | CARR/USD | TP_target_hit | 2026-11-30 14:46:38.375+00 | 2026-11-30 14:46:38.920337+00 |  |  |
| vts_xstock_spot_1795624858976_14fdei9 | WY/USD | SL_hit | 2026-11-30 14:46:38.944+00 | 2026-11-30 14:46:38.957011+00 |  |  |
| vts_xstock_spot_1795630874053_cjwk75c | IR/USD | TP_target_hit | 2026-11-30 14:46:38.981+00 | 2026-11-30 14:46:38.993711+00 |  |  |
| vts_xstock_spot_1795794028252_jupejpu | GM/USD | SL_hit | 2026-11-30 14:46:39.056+00 | 2026-11-30 14:46:39.06842+00 |  |  |
| vts_xstock_spot_1795795442151_ef7maql | JCI/USD | TP_target_hit | 2026-11-30 14:46:39.129+00 | 2026-11-30 14:46:39.141953+00 |  |  |
| vts_xstock_spot_1795795833889_pf593zv | KR/USD | SL_hit | 2026-11-30 14:46:39.164+00 | 2026-11-30 14:46:39.176431+00 |  |  |
| vts_xstock_spot_1795801640665_tzzo7rr | ALB/USD | SL_hit | 2026-11-30 14:46:39.232+00 | 2026-11-30 14:46:39.24472+00 |  |  |
| vts_xstock_spot_1795802601155_ezlu5dc | TRGP/USD | TP_target_hit | 2026-11-30 14:46:39.268+00 | 2026-11-30 14:46:39.279945+00 |  |  |
| vts_xstock_spot_1795802872692_qnpr0ns | CPB/USD | SL_hit | 2026-11-30 14:46:39.303+00 | 2026-11-30 14:46:39.316152+00 |  |  |
| vts_xstock_spot_1795624528531_z62yv0f | DXCM/USD | SL_hit | 2026-11-30 14:50:33.408+00 | 2026-11-30 14:50:33.420509+00 |  |  |
| vts_xstock_spot_1795624528596_i18hbm4 | DXCM/USD | SL_hit | 2026-11-30 14:50:33.484+00 | 2026-11-30 14:50:33.496109+00 |  |  |
| vts_xstock_spot_1796241562257_w32u6t0 | NOW/USD | SL_hit | 2026-12-02 21:36:05.733+00 | 2026-12-02 21:36:05.745135+00 |  |  |
| vts_xstock_spot_1796241562288_2ympmex | NOW/USD | SL_hit | 2026-12-02 21:36:05.839+00 | 2026-12-02 21:36:05.853034+00 |  |  |
| vts_xstock_spot_1796234370227_9wma19y | BILI/USD | SL_hit | 2026-12-03 01:49:19.659+00 | 2026-12-03 01:49:19.764451+00 |  |  |
| vts_xstock_spot_1796234370262_tim427p | BILI/USD | SL_hit | 2026-12-03 01:49:19.784+00 | 2026-12-03 01:49:19.797438+00 |  |  |

*Source: `below2.csv` — 21 rows, printed whole.*

### 4.7 Objective 7 — The permanently-underpowered cell rule

Three verdicts per cell (F-5, scope `:78`):
- **MET:** `n_with_field` reaches the registered floor.
- **UNDERPOWERED:** the cell is observable and below the floor. The projection to the floor is printed.
- **STRUCTURALLY UNOBSERVED:** the cell cannot accumulate under the current configuration (for example a strategy switched OFF in that class). No projection is printed.
- **Not a verdict (Step 4):** `FIELD UNOBSERVED (instrument)` — eligible rows exist and none carries the field, so no rate is claimed; `UNDECIDED` — observed, but no floor is registered yet.

Buying evidence for an underpowered cell (an exploration budget) is row 154 (#644). Anything that binds strategy enablement goes to Kyle as a decision item, not code.

**P-7 result (`p7_verdicts.py` → `p7_verdicts.csv`; dry run on today's corpus, pre-restart, NOT decision-grade).** Composes `p6_states.csv`, the epoch starts in `p4_hot_states.csv`, and each cell's first in-epoch open from `cell_active.csv` (ACTIVE) and `p6_vts.csv` (VTS); no database read of its own.
- **Window:** epoch start (deploy-dated, AF rule 7) to the cut 2026-12-06 11:00Z, the same cut as `cell_active.sql` and `p6_vts.sql`. ACTIVE crypto 81.96 days; ACTIVE xStock 28.66; VTS crypto 28.82; VTS xStock 28.66.
- **Population:** the 38 cells × 2 populations = 76 rows, nothing dropped (the script asserts 76, and asserts the three states below sum to it).

**36 of 76 cells carry no verdict (floor not registered); 1 carries none because the instrument did not observe the field; 39 are STRUCTURALLY UNOBSERVED.**

| population | STRUCTURALLY UNOBSERVED | FIELD UNOBSERVED (instrument) | UNDECIDED (floor not registered) |
|---|---|---|---|
| ACTIVE | 18 (all zero eligible) | 0 | 20 |
| VTS | 21 (all zero eligible) | 1 | 16 |

- **Folded at Step 4 (Langston PROCEED with conditions, `1579235123444977835`):**
  - **C-1, the missing-field cell is its own state.** VTS crypto `sma_trend_ride` has 1 eligible row and 0 carrying the outcome link (the one unlinked row is an `md_expiry`). Scope rule 5's STRUCTURALLY UNOBSERVED means *no eligible outcome in its window*; this cell has one, so the verdict is `FIELD UNOBSERVED (instrument)` with no rate claim and no projection. It is an instrument gap, not a statement about the strategy. *(Step-3 text gave it STRUCTURALLY UNOBSERVED. PREVIOUSLY STATED: VTS 22 STRUCTURALLY UNOBSERVED. NOW: 21, plus 1 FIELD UNOBSERVED. REASON: C-1.)*
  - **C-2, two rates per observed cell.** `rate_per_30d_from_epoch_start` uses the whole window; `rate_per_30d_from_first_open` uses the days from the cell's own first in-epoch open to the cut. The epoch-start rate understates a cell that started trading mid-epoch; the first-open rate leans high, because its window opens on the very event it counts. The true admissibility rate lies between them, and it needs the row 52 switch-on record, which Part A did not read. **So a projection made from these rates is a bracket, never a date.** Langston's three cases reproduce exactly: ACTIVE `vwap_bounce` 0.73 → 4.29, ACTIVE `support_bounce` 1.10 → 3.82, VTS `defensive_hedge` 1.04 → 8.64. Two further cells differ by 1.53×: ACTIVE xStock `mean_reversion` 2.09 → 3.20 and VTS xStock `mean_reversion` 5.23 → 8.00 (both first opened 2026-11-17 ~16:58Z).
  - **Step 10 riders (Langston, `1579246151335542988`).** (a) **The bracket is one-sided under a mid-window switch-off.** The lower edge (`rate_per_30d_from_epoch_start`) holds unconditionally; the upper edge assumes the cell stayed admissible from its first in-epoch open to the cut. If a strategy was switched **off** inside the window, its admissible time is shorter than either denominator and the true rate can exceed `rate_per_30d_from_first_open`. Part A did not read the row 52 switch-on/off record, so no cell is shown to be free of this; the record is what would reveal it. (b) **The 21 VTS STRUCTURALLY UNOBSERVED cells coincide with the plan row's "21 have never traded" only numerically.** They are different populations: this count is VTS strategy-by-class cells with no eligible outcome inside the VTS epoch window to the 2026-12-06 cut, while the plan row (`SPRINT_TO_LIVE_PLAN.md:482`) counts active-lane cells, 21 of 38, as measured on 2026-09-28. The same ACTIVE measure here reads 18 of 38. The match is a coincidence and corroborates neither figure.
  - **Rendering.** An observed cell with no registered floor reads `UNDECIDED - floor not registered (owed: the consuming row, 126-154a)`. It is neither MET nor UNDERPOWERED, and it must not read as a pass. The owing row is stated as the range, because each consumer defines its own cell (scope `:101`, §3 item 3), so no single row can be attributed per cell.
- **No cell is MET or UNDERPOWERED yet, and that is the rule working, not a gap.** Row 125 registers no floor (scope `:101`); each consumer row (126–154a) registers its own at its Step 1/2. Once it does, the projection is a bracket from the two rates: `days_to_floor = (floor − n_with_field) / rate_per_day`, once per rate. No projected date is printed, and none against the KD-159 illustration of 30.
- **STRUCTURALLY UNOBSERVED carries no projection:** its field-present rate is zero, so a date would divide by zero. It is published as *"no organic path at this configuration"*.
- **Part B** re-runs this against the registered floors after row 100 (scope §3 rule 5).

| population | cls | strat | p6_state | n_eligible | n_with_field | window_start | window_days | rate_per_30d_from_epoch_start | first_in_epoch | days_from_first_open | rate_per_30d_from_first_open | verdict | projection | note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ACTIVE | crypto_spot | vwap_pullback | observed | 6 | 6 | 2026-09-15 11:59:22Z | 81.96 | 2.20 | 2026-09-20 00:59:16Z | 77.42 | 2.33 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | abcd_long | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | sma_trend_ride | observed | 21 | 21 | 2026-09-15 11:59:22Z | 81.96 | 7.69 | 2026-09-19 00:35:39Z | 78.43 | 8.03 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | breakout | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | mean_reversion | observed | 8 | 8 | 2026-09-15 11:59:22Z | 81.96 | 2.93 | 2026-09-18 08:30:55Z | 79.10 | 3.03 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | range_trade | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | vwap_bounce | observed | 2 | 2 | 2026-09-15 11:59:22Z | 81.96 | 0.73 | 2026-11-22 11:37:44Z | 13.97 | 4.29 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | liquidity_trap | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | dhma | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | morning_star | observed | 86 | 86 | 2026-09-15 11:59:22Z | 81.96 | 31.48 | 2026-09-17 02:03:13Z | 80.37 | 32.10 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | inside_bar_reversal | observed | 8 | 8 | 2026-09-15 11:59:22Z | 81.96 | 2.93 | 2026-09-16 07:01:12Z | 81.17 | 2.96 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | support_bounce | observed | 3 | 3 | 2026-09-15 11:59:22Z | 81.96 | 1.10 | 2026-11-12 21:26:02Z | 23.57 | 3.82 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | pivot_shift | observed | 8 | 8 | 2026-09-15 11:59:22Z | 81.96 | 2.93 | 2026-09-16 02:35:12Z | 81.35 | 2.95 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | reverse_impulse | observed | 16 | 16 | 2026-09-15 11:59:22Z | 81.96 | 5.86 | 2026-09-20 00:13:44Z | 77.45 | 6.20 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | defensive_hedge | observed | 1 | 1 | 2026-09-15 11:59:22Z | 81.96 | 0.37 | 2026-09-18 16:49:51Z | 78.76 | 0.38 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | adaptive_flow | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | crypto_spot | volatility_edge | observed | 5 | 5 | 2026-09-15 11:59:22Z | 81.96 | 1.83 | 2026-10-12 11:47:28Z | 54.97 | 2.73 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | strong_bull_trend | observed | 152 | 152 | 2026-09-15 11:59:22Z | 81.96 | 55.64 | 2026-09-20 21:43:35Z | 76.55 | 59.57 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | crypto_spot | orb | zero_eligible | 0 | 0 | 2026-09-15 11:59:22Z | 81.96 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut; orb is xstock_spot only (strategy-sync.ts, B79.0d) |
| ACTIVE | xstock_spot | vwap_pullback | observed | 91 | 91 | 2026-11-07 19:06:27Z | 28.66 | 95.25 | 2026-11-10 13:38:02Z | 25.89 | 105.45 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | abcd_long | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | sma_trend_ride | observed | 22 | 22 | 2026-11-07 19:06:27Z | 28.66 | 23.03 | 2026-11-11 13:18:13Z | 24.90 | 26.50 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | breakout | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | mean_reversion | observed | 2 | 2 | 2026-11-07 19:06:27Z | 28.66 | 2.09 | 2026-11-17 16:57:55Z | 18.75 | 3.20 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | range_trade | observed | 4 | 4 | 2026-11-07 19:06:27Z | 28.66 | 4.19 | 2026-11-12 20:15:02Z | 23.61 | 5.08 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | vwap_bounce | observed | 42 | 42 | 2026-11-07 19:06:27Z | 28.66 | 43.96 | 2026-11-12 21:53:32Z | 23.55 | 53.51 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | liquidity_trap | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | dhma | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | morning_star | observed | 78 | 78 | 2026-11-07 19:06:27Z | 28.66 | 81.64 | 2026-11-10 15:05:52Z | 25.83 | 90.59 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | inside_bar_reversal | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | support_bounce | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | pivot_shift | observed | 60 | 60 | 2026-11-07 19:06:27Z | 28.66 | 62.80 | 2026-11-10 15:10:02Z | 25.83 | 69.70 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | reverse_impulse | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | defensive_hedge | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | adaptive_flow | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | volatility_edge | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| ACTIVE | xstock_spot | strong_bull_trend | observed | 197 | 197 | 2026-11-07 19:06:27Z | 28.66 | 206.20 | 2026-11-09 15:06:16Z | 26.83 | 220.28 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| ACTIVE | xstock_spot | orb | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no booked paper close in the extract before the cut |
| VTS | crypto_spot | vwap_pullback | observed | 57 | 43 | 2026-11-07 15:15:11Z | 28.82 | 44.76 | 2026-11-07 18:13:25Z | 28.70 | 44.95 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 14, weekend 0, late 0, other 0 |
| VTS | crypto_spot | abcd_long | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | crypto_spot | sma_trend_ride | missing_field | 1 | 0 | 2026-11-07 15:15:11Z | 28.82 |  | 2026-12-01 08:37:36Z | 5.10 |  | FIELD UNOBSERVED (instrument) | none (eligible rows exist, none carries the field; no rate claim) | unlinked: md_expiry 1, weekend 0, late 0, other 0 |
| VTS | crypto_spot | breakout | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | crypto_spot | mean_reversion | observed | 16 | 16 | 2026-11-07 15:15:11Z | 28.82 | 16.65 | 2026-11-15 02:53:23Z | 21.34 | 22.50 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| VTS | crypto_spot | range_trade | observed | 70 | 55 | 2026-11-07 15:15:11Z | 28.82 | 57.25 | 2026-11-09 07:31:41Z | 27.14 | 60.79 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 15, weekend 0, late 0, other 0 |
| VTS | crypto_spot | vwap_bounce | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 13 closed rows, all before the epoch boundary |
| VTS | crypto_spot | liquidity_trap | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | crypto_spot | dhma | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 2 closed rows, all before the epoch boundary |
| VTS | crypto_spot | morning_star | observed | 151 | 129 | 2026-11-07 15:15:11Z | 28.82 | 134.27 | 2026-11-07 17:55:25Z | 28.71 | 134.79 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 22, weekend 0, late 0, other 0 |
| VTS | crypto_spot | inside_bar_reversal | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 1 closed rows, all before the epoch boundary |
| VTS | crypto_spot | support_bounce | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 108 closed rows, all before the epoch boundary |
| VTS | crypto_spot | pivot_shift | observed | 4 | 4 | 2026-11-07 15:15:11Z | 28.82 | 4.16 | 2026-11-13 07:30:30Z | 23.15 | 5.18 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| VTS | crypto_spot | reverse_impulse | observed | 47 | 35 | 2026-11-07 15:15:11Z | 28.82 | 36.43 | 2026-11-07 16:44:34Z | 28.76 | 36.51 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 12, weekend 0, late 0, other 0 |
| VTS | crypto_spot | defensive_hedge | observed | 1 | 1 | 2026-11-07 15:15:11Z | 28.82 | 1.04 | 2026-12-02 23:40:20Z | 3.47 | 8.64 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| VTS | crypto_spot | adaptive_flow | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | crypto_spot | volatility_edge | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 25 closed rows, all before the epoch boundary |
| VTS | crypto_spot | strong_bull_trend | observed | 622 | 537 | 2026-11-07 15:15:11Z | 28.82 | 558.93 | 2026-11-07 16:29:34Z | 28.77 | 559.94 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 85, weekend 0, late 0, other 0 |
| VTS | crypto_spot | orb | zero_eligible | 0 | 0 | 2026-11-07 15:15:11Z | 28.82 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut; orb is xstock_spot only (strategy-sync.ts, B79.0d) |
| VTS | xstock_spot | vwap_pullback | observed | 1153 | 961 | 2026-11-07 19:06:27Z | 28.66 | 1005.85 | 2026-11-09 02:03:56Z | 27.37 | 1053.26 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 184, weekend 0, late 8, other 0 |
| VTS | xstock_spot | abcd_long | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | sma_trend_ride | observed | 1123 | 905 | 2026-11-07 19:06:27Z | 28.66 | 947.24 | 2026-11-09 01:35:52Z | 27.39 | 991.17 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 205, weekend 3, late 10, other 0 |
| VTS | xstock_spot | breakout | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | mean_reversion | observed | 5 | 5 | 2026-11-07 19:06:27Z | 28.66 | 5.23 | 2026-11-17 16:57:37Z | 18.75 | 8.00 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date |  |
| VTS | xstock_spot | range_trade | observed | 15 | 13 | 2026-11-07 19:06:27Z | 28.66 | 13.61 | 2026-11-09 14:28:56Z | 26.85 | 14.52 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 2, weekend 0, late 0, other 0 |
| VTS | xstock_spot | vwap_bounce | observed | 465 | 408 | 2026-11-07 19:06:27Z | 28.66 | 427.04 | 2026-11-09 01:58:54Z | 27.38 | 447.11 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 57, weekend 0, late 0, other 0 |
| VTS | xstock_spot | liquidity_trap | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | dhma | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | morning_star | observed | 1043 | 995 | 2026-11-07 19:06:27Z | 28.66 | 1041.44 | 2026-11-09 03:03:31Z | 27.33 | 1092.17 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 48, weekend 0, late 0, other 0 |
| VTS | xstock_spot | inside_bar_reversal | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 3 closed rows, all before the epoch boundary |
| VTS | xstock_spot | support_bounce | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | pivot_shift | observed | 580 | 559 | 2026-11-07 19:06:27Z | 28.66 | 585.09 | 2026-11-09 08:35:55Z | 27.10 | 618.82 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 21, weekend 0, late 0, other 0 |
| VTS | xstock_spot | reverse_impulse | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | 20 closed rows, all before the epoch boundary |
| VTS | xstock_spot | defensive_hedge | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | adaptive_flow | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | volatility_edge | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |
| VTS | xstock_spot | strong_bull_trend | observed | 1902 | 1499 | 2026-11-07 19:06:27Z | 28.66 | 1568.97 | 2026-11-09 01:58:25Z | 27.38 | 1642.67 | UNDECIDED - floor not registered (owed: the consuming row, 126-154a) | owed: (registered floor - n_with_field) / rate, once the consuming row registers its floor; bracket, not a date | unlinked: md_expiry 398, weekend 0, late 5, other 0 |
| VTS | xstock_spot | orb | zero_eligible | 0 | 0 | 2026-11-07 19:06:27Z | 28.66 |  |  |  |  | STRUCTURALLY UNOBSERVED | none (no eligible outcome in the window) | no closed VTS row before the cut |

*Source: `p7_verdicts.csv` — 76 rows, printed whole.*

### 4.8 Objective 8 — Cost cells for rows 126/127/128 (F-6)

Three tables, three different populations. Each one states its own object, population and window.

**Basis for all three:** sign kept (an xStock maker fee is a rebate).

**Table 1 — `acc_fee4`: entry fee rate by class.**
- **Object:** `closed_trades.entry_fee_rate`, a fraction of notional.
- **Population:** every `closed_trades` row with `closed_at` before 2026-12-06 11:00Z. No mode filter, never-filled rows included: crypto 863, xStock 1,505.
- **Mode:** every row in this population is `paper` (`acc_mode`: paper crypto 723 + 140 never-filled; paper xStock 1,348 + 157 never-filled; no other mode). So the missing mode filter changes no count here.

| asset_class | entry_fee_rate | first_open | last_open | count |
|---|---|---|---|---|
| crypto_spot | 0.004000 | 2026-07-15 05:58:04.916+00 | 2026-12-06 00:36:57.171+00 | 626 |
| crypto_spot | 0.008000 | 2026-07-17 07:03:47.931+00 | 2026-10-15 08:49:20.095+00 | 237 |
| xstock_spot | -0.000200 | 2026-09-15 07:19:25.713+00 | 2026-12-04 17:10:30.607+00 | 420 |
| xstock_spot | 0.001000 | 2026-09-14 01:50:05.65+00 | 2026-12-04 20:36:23.056+00 | 811 |
| xstock_spot | 0.004000 | 2026-07-16 14:57:32.979+00 | 2026-09-09 13:44:17.655+00 | 38 |
| xstock_spot | 0.008000 | 2026-07-16 15:58:21.601+00 | 2026-09-11 13:59:02.927+00 | 236 |

*Source: `acc_fee4.csv` — 6 rows, printed whole.*

**Table 2 — `acc_fee3`: fee rate by class and leg, and fee over notional.**
- **Object (q1):** `entry_fee_rate` by `chosen_entry_mode`. **Population:** the same as table 1.
- **Object (q2):** `avg(entry_fee / (quantity × entry_price))`, a fraction of notional. **Population:** table 1's population minus never-filled rows (crypto 723, xStock 1,348).

| class | leg | rate × count (q1) |
|---|---|---|
| crypto | maker | 0.004 ×626 |
| crypto | taker | 0.008 ×237 |
| xStock | maker | −0.0002 ×420; 0.004 ×38 |
| xStock | taker | 0.001 ×811; 0.008 ×236 |

**Table 2b — `p8_cost`: the ACTIVE hand-off cells (P-8, done).** The q2 blend that stood here (xStock maker 0.000233 ×301, taker 0.002578 ×1,047) averaged across two fee schedules and is withdrawn; this table replaces it.
- **Object:** per class × `chosen_entry_mode` × `entry_fee_rate`, sign kept; count, in-epoch count, first and last open, and `avg(entry_fee / (quantity × entry_price))` with the rows lacking that ratio counted (0 in every cell).
- **Population:** the SAME base as `cell_active.sql` (CTEs copied verbatim): `closed_trades`, `mode = 'paper'`, opened and closed before 2026-12-06 11:00Z, booked close reasons only (never-filled is not booked, so it is out by construction), register excluded by id.
- **Result:** every cell's fee over notional equals its stamped rate exactly. The xStock rows at crypto rates (0.004 maker ×31, 0.008 taker ×235) were all opened 07-16 → 09-11, before the xStock epoch, and have **0** in-epoch rows; every in-epoch xStock row is at −0.0002 maker (149) or 0.001 taker (347).

| cls | leg | rate | n_total | n_in_epoch | first_opened | last_opened | fee_over_notional | n_no_ratio |
|---|---|---|---|---|---|---|---|---|
| crypto_spot | maker | 0.004000 | 485 | 193 | 2026-07-15 05:58:04.916+00 | 2026-12-06 00:36:57.171+00 | 0.004000 | 0 |
| crypto_spot | taker | 0.008000 | 231 | 123 | 2026-07-17 07:03:47.931+00 | 2026-10-15 08:49:20.095+00 | 0.008000 | 0 |
| xstock_spot | maker | -0.000200 | 266 | 149 | 2026-09-15 07:19:25.713+00 | 2026-12-04 17:10:30.607+00 | -0.000200 | 0 |
| xstock_spot | maker | 0.004000 | 31 | 0 | 2026-07-16 20:21:04.795+00 | 2026-09-09 13:44:17.655+00 | 0.004000 | 0 |
| xstock_spot | taker | 0.001000 | 804 | 347 | 2026-09-14 01:50:05.65+00 | 2026-12-04 20:36:23.056+00 | 0.001000 | 0 |
| xstock_spot | taker | 0.008000 | 235 | 0 | 2026-07-16 15:58:21.601+00 | 2026-09-11 13:59:02.927+00 | 0.008000 | 0 |

*Source: `p8_cost.csv` — 6 rows, printed whole.*

- The date where each xStock schedule starts is **not inferred here**. It comes from row 107a (B-FEE-BASIS-STAMP), which is QUEUED in the sprint plan, after row 100. Until it lands, the hand-off states the rate per cell and the open-date span, not a schedule epoch.

**Table 3 — `acc_eda5`: VTS round-trip friction.**
- **Object:** `state_snapshot.grossPnl − state_snapshot.netPnl` on `exit_decision_archive`.
- **Population:** `source = 'vts-runner'`, `captured_at` from 2026-11-29 11:00Z to 2026-12-06 11:00Z, priced rows only (`jsonb_typeof(netPnl) = 'number'`).
- **Unit, established at the write site:** round-trip friction as a **fraction of entry price**. `archiveVtsExit` (`vts-runner.ts:3330`) stores the caller's `grossPnl` and `netPnl` at `:3418-3419`. The priced close passes them at `:4566-4567`, computed at `:4332` as `(exitPrice − entryPrice) / entryPrice` and at `:4338` as `grossPnl − friction`. The unpriced close passes nulls (`:3629-3630`), which the population excludes.
- **Basis is mixed per row.** `friction` comes from `recomposeVtsCloseFriction` (`vts-friction.ts:141-171`): recomposed from the fee, slippage and spread legs when all are present, otherwise the open-time stamped `frictionCost`. **This table cannot split the two from this source:** the close computes `_closeFr` at `vts-runner.ts:4336` and passes its `basis` to `noteVtsCloseFriction` at `:4337`, and the `stateSnapshot` written to `exit_decision_archive` (`:3401` onward; `grossPnl`/`netPnl` at `:3418-3419`) carries no basis field. The basis is counted per close in `vts-friction-ledger.ts` (a `stamped` close logs `VTS_FRICTION_REFUSED` and raises an alert; by design that count stays 0) and rides the closed-record payloads as `frictionBasis` (`vts-runner.ts:4406`, `:4512`). Whether the store behind those payloads keeps it is **NOT READ** here.
- **The maker cells are constants, not a distribution.** xStock maker is 768 rows with avg = min = max = 0.001300 exactly; crypto maker spans 0.0125-0.0130. They are published as **constants from stamped or recomposed settings inputs, not an observed distribution** (Langston 18:57Z). Only xStock taker (0.0025-0.0030) varies at all.

| asset_class | cem | count | avg_friction_fraction | mn | mx |
|---|---|---|---|---|---|
| crypto_spot | maker | 197 | 0.012675 | 0.012500 | 0.013000 |
| xstock_spot | maker | 768 | 0.001300 | 0.001300 | 0.001300 |
| xstock_spot | taker | 989 | 0.002501 | 0.002500 | 0.003000 |

*Source: `acc_eda5.csv` — 3 rows, printed whole.*

The cells hand to CC-A (rows 126/127/128) with each table's object, population and window as stated. **The ACTIVE cells hand off from Table 2b, which carries the `mode = 'paper'` filter and excludes never-filled rows (P-8, done).** Tables 1 and 2 stay as the whole-population context.

### 4.9 Objective 9 — KD-159 gap-1 header and the #220 disclosure

- **KD-159 reproduction:** crypto 350 / 7 / 52, xStock 1,031 / 10 / 137 (`kd159_recon`, §4.3).
- Every published table carries the KD-159 gap-1 header below. Part A fills it for the dry run; Part B re-fills it at the decision-grade read, and any field that moved is printed as PREVIOUSLY / NOW / REASON.

**The header, per consumer table (P-9):**

| header field | ACTIVE: `cell_active`, `p8_cost` | VTS: `p6_vts` | `acc_eda5` (VTS friction) | `p6_states`, `p7_verdicts` |
|---|---|---|---|---|
| query | `cell_active.sql`, `p8_cost.sql` (same base) | `p6_vts.sql` | `acc_eda5.sql` | `p6_states.py`, `p7_verdicts.py`; compose committed CSVs, no database read of their own |
| epoch, dated by deploy (AF rule 7) | crypto 2026-09-15 11:59:22Z (8a-P3, `7e3d64c84`); xStock 2026-11-07 19:06:27Z (#1250, `1d4be9cf7`) | crypto 2026-11-07 15:15:11Z (KD-19, `6c39f14cb`); xStock 2026-11-07 19:06:27Z (`1d4be9cf7`) | capture window 2026-11-29 11:00Z to the cut; inside both VTS epochs | inherited from the source rows |
| settings | `calibration_epoch` live = 2, paper_sim = 2, plus the per-class rows (`accum_epoch`) | same | same | inherited |
| cut | 2026-12-06 11:00Z | same | same | same |
| eligible denominator | `closed_trades`, `mode='paper'`, opened at or after the epoch and closed before the cut, booked `close_reason` vocabulary only, id not in the register | `vts_open_trades` closed before the cut, non-shadow, non-twin, opened at or after the epoch | `exit_decision_archive`, `source='vts-runner'`, captured in the window, numeric `netPnl` | as the source |
| source and join coverage | `closed_trades` hot and complete (`p4_hot_states`): hot until 2027-09-16 crypto, 2027-11-08 xStock | outcome link = an `exit_decision_archive` row exists. **The November child of that archive becomes droppable 2026-12-31 00:00Z; a read after that publishes the cell as expired, warm read owed (KD-163), never as a count** | same archive, same 2026-12-31 edge | carries the P-4 SOURCE rows |
| resets | the 19-id register excluded by id; `register_candidates.sql` reports drift; real-data `hard_reset` 0 and restored 0 (`p5_controls`) | none applies to this table | none applies | inherited |
| late arrivals | not applicable: a row counts only once booked | unlinked rows classified md_expiry / weekend / late / other on the 120 s rule (`cov_drop`) | not applicable | carried in each cell's note |
| exclusions, each with its reason | `never_filled` (not booked vocabulary, trade-close-reason.ts:17); the 19 register ids (reset residue); non-paper (other mode); pre-epoch (other cost basis) | shadow and twin (not an independent outcome); pre-epoch (other cost basis) | non-numeric `netPnl` (no outcome to read) | none of their own |
| known-eligible and misclassified controls | P-5: each copy-in control returns 1; reach 2,389 rows, all `record_restored_from_position` non-null | the `other` positive control in the unlinked classification (P-6) | the basis cannot be split from this source (vts-runner.ts:4336-4337); published as mixed | not applicable |
| counts | `n_total_in_epoch` and `n_with_field` per field (`is not null`), with `first_in_epoch` | `n_total_in_epoch`, `n_linked` and the four unlinked buckets | rows per class and entry mode (`chosenEntryMode`) | per cell, 76 rows (38 cells × 2 populations) |
| serving build and restarts | **at the read: staging serves `864127d7c` (committed 2026-12-05 00:58Z), PM2 restart counter 728. The deploys and restarts INSIDE each window were NOT READ in Part A.** Part B reads them from the `dt-deploy` record and the counter and prints them in this row | same | same | inherited |

**#220's reach (narrowed after a claim-only reader, see the REVIEWER line):** #220 is the VTS `setNullReason is not defined` error (`RUNNING_ISSUES.md:2984`). While it fired, the crypto VTS detect call threw, so that pair wrote **no VTS signal that cycle** (`RUNNING_ISSUES.md:3157`, #395). Its reach on this study is therefore on the **count of VTS rows**, never on a field of a row that was written.
- **The original window ended before every epoch.** The last timestamped occurrence is **2026-04-03 11:37:46Z**, and the count was frozen under the 2026-05-20 bundle (`RUNNING_ISSUES.md:968`, #121). A boot-time smoke test has been in place since deploy `6050165cf` (`server/index.ts:24-49` at that close). The 2026-06-11 flush is a log clean-up, not the end date; the earlier draft of this paragraph used it as one.
- **A recurrence INSIDE the windows is measured for one week only.** #395's close re-measured the daily error files for 2026-10-02 to 10-08: 0 `setNullReason is not defined` and 0 `ReferenceError` in 4,016,987 lines, with a control of 6,557 `Error` lines on 10-08 (`RUNNING_ISSUES.md:3159`). That week lies inside ACTIVE crypto's window and before the three 2026-11-07 epochs. **For the rest of every window it is NOT READ.** The smoke test only fences the boot-time import, not a throw at a later call site.
- **Owed at Part B, on the same header row as restarts:** the daily error files over each window, counting `setNullReason is not defined` and `ReferenceError`, with an `Error` control per file, and a statement of any days the files do not cover. A non-zero count inside a VTS window makes that window's VTS counts a lower bound and is printed beside them.
- **Separate and not #220:** `#1178` (the null-reason value is read after an `await` at `vts-runner.ts:5668-5682`) can mislabel a decline reason. It touches the REJECTED population only, which is unavailable here (row 152).
REVIEWER: claim-only · "what other states of the world are consistent with the objects that would settle #220's reach?" · hit: the flush date was the wrong end-date and in-window recurrence was unmeasured outside 10-02..10-08 · re-derived y (`RUNNING_ISSUES.md:968`, `:2984`, `:3157`, `:3159` at the ref)
- **Hypothesis, not a finding:** any VTS rows written during that window cannot be told apart by `calibration_state`, because every row carries the column default (`p6_states` FIELD rows). That would matter only for a read that reaches back before 2026-06-11, and none here does.

---

## §5 IMPLEMENTATION PLAN — each item back-references its audit finding

| # | item | falls out of |
|---|---|---|
| **P-1** | Commit the extract queries (the `.sql` files in the evidence folder) as the registered instrument. Pin each epoch boundary to its deploy record, not to `updated_at`. **Exclude on the register id list, not a predicate (C-2),** and report any row that matches the manual/reset predicate but is missing from the register as a **register-candidate**. Every `w_<field>` uses `is not null`, `w_exit_price` included (it read `> 0` in the dry run, C-6), and each count prints its predicate beside it. | §4.1 epochs; §4.3 |
| **P-2** | Create the **ACTIVE register** (19 candidate rows, by id) with an `ADJUSTMENT_FRAMEWORK` row and a Step-10 row. The register is the exclusion's only source; the predicate only nominates candidates (C-2). | §4.1 F-1; §4.3 |
| **P-3** | Finish the census: establish `updateClosedTrade`'s field reach from every caller's payload. | §3.1 |
| **P-4** | Retention seam: read horizons through `hot-horizon.ts` (reuse; nothing new). Perform the **warm read** of one `source-count-matched` and one `unverified-legacy` object through the KD-163 authorized rehydrate lane, `completeness_basis` printed beside each count. **Trade-table cells are hot-only (C-1):** a fail-closed check publishes a cell as *expired hot, warm read owed* when the hot table's earliest `closed_at` is later than the cell's epoch start. First rows eligible for deletion: `closed_trades` 2027-07-15 (plain archive lane, `STORAGE_POLICY.md:50`); `vts_open_trades` 2027-05-11 (same lane, `b75-retention-sweep.ts:271`). Both registered, not exercised (`STORAGE_POLICY.md:200`, `:228`). A trade-table warm path is not built in this batch. **Done (`d1f46a687`):** all six sources complete from hot at the 2026-12-06 read; the VTS outcome link (`exit_decision_archive`, 30 days, partitioned) stays complete in hot until 2026-12-31 00:00Z, when the November monthly child holding both VTS epoch starts becomes droppable; the check reads partition bounds from the catalog (`p4_partitions.sql`) and carries a positive control (§4.4). | §4.2; §4.4 F-3, F-4 |
| **P-5** | Detection proof: keep the O-4 comparator and both controls. Add **positive controls for every zero** (`hard_reset`, `record_restored_from_position`). | §4.5 F-7, F-8 |
| **P-6** | State table: emit the six states per cell. Apply the VTS outcome link (`exit_decision_archive`) with the maker-deadline and weekend rows classified. | §4.6 |
| **P-7** | Verdicts: MET / UNDERPOWERED / STRUCTURALLY UNOBSERVED per cell, plus FIELD UNOBSERVED (instrument) and UNDECIDED (floor not registered) as non-verdict states (Step-4 C-1, rendering). Two rates per observed cell (C-2). Anything binding enablement goes to Kyle. | §4.7 F-5 |
| **P-8** | Cost cells to CC-A, sign kept, each with its object, population and window (C-5). Add `mode = 'paper'` and exclude never-filled where the ACTIVE population is meant. xStock fee epoch from row 107a. | §4.8 F-6 |
| **P-9** | KD-159 gap-1 header and #220 reach on every table: done for the dry run (the header table); the serving-build and in-window restart row, and the in-window #220 error-file count, are read at Part B. | §4.9 |
| **P-10** | REJECTED: schema carries site × grade. Report unavailable source. **Deferred to row 152** (B-NETEV-REFUSAL-INSTRUMENT), which owns the record. | §4.3, §4.6 |
| **P-11** | **F-9:** a `GOVERNANCE_EXCEPTIONS` row declared `open` between Part A and Part B, filed at the Part-A close. | scope §8 F-9; this §8 item 6 |

No plan item is `UNAUDITED`.

---

## §6 FINDINGS — each with its disposition

> Every finding was searched against the ledger first (§9.5(b-ii)).

| # | finding | DISPOSITION | REVIEWER |
|---|---|---|---|
| F-A | `phantom_fill_suspect` is unassessed on every row: `reconstruction_basis` is NULL on all 2,389 (#741 three-state; its F-E pass has not run) | **folded into this batch** (field state, §3.3: counted as not assessed, never as clean; cross-reference B-PHANTOM-FILL-RECONSTRUCT #741, no new issue) | see §6.1 |
| F-B | 7 VTS closes after the maker deadline, 3 across a weekend (`cov_7`) | **folded into this batch** (classified at P-6) | see §6.1 |
| F-C | SIM:2394 says *"(partitioned, 90d retention co-aligned)"*; true hot horizons are 15 and 30 days | **folded into this batch**, Step-10 SIM content fix | see §6.1 |
| F-D | A third `completeness_basis` value, `gate-deployed-unrecorded` | **folded into this batch** (P-4 prints it); recorded on #1195 at Step 10 | see §6.1 |
| F-E | `deleteAllClosedTrades` ignores mode | **no work — cross-reference**, already homed at `POST_AUDIT_ROADMAP.md:694` (21-3d B-MODE-DELETE-SCOPE) | see §6.1 |
| F-F | No ACTIVE outcome register exists | **folded into this batch** (P-2, F-1) | see §6.1 |
| F-G | b75 sweep is the sole `vts_open_trades` deleter and a `closed_trades` deleter | **no work — cross-reference** to the b75 C-6 ruling; recorded on the existing entry | see §6.1 |
| F-H | `exchange = 'kraken'` on every xStock row (present-by-default) | **decision required — proposal for Kyle's list**, not slotted; no work in this batch beyond counting it as present-by-default | see §6.1 |
| F-I | No paper-stamped or paper-keyed `signal_eval_provenance` row (code census §3.4); xStock paper signals are born in the VTS eval loop that writes VTS-stamped rows, with no join key | **no work — cross-reference** to #1059 B-PAPER-LANE-PROVENANCE (`RUNNING_ISSUES.md:10604`, under row 106/107a); the census added to that entry at Step 10 | see §6.1 |
| F-J | `calibration_state` is never written on the three tables | **no work — cross-reference** to row 99 B-EPOCH-PARITY-FENCE (`SPRINT_TO_LIVE_PLAN.md:440`: *"closed_trades.calibration_state is a dead column today"*) | see §6.1 |
| F-K | Row 125's grade names at `SPRINT_TO_LIVE_PLAN.md:482` are wrong against KD-184 r4 | **no work here** — OLD corrects them in row 152's Step 10 (C-4) | — |
| F-L | The warm read needs an authorized rehydrate operator | **folded into this batch** via the KD-163 lane (P-4); the operator is a proposal to Langston, not a new row | see §6.1 |

### 6.1 Fresh-reader record

- `REVIEWER r1: claim-only · census of closed_trades writers, calibration_state writers, signal_eval_provenance producers, phantom_fill_suspect · one hit (the xStock paper signal is born in the VTS eval loop, eval-cycle.ts:1428) · §3.4, its table row and F-I rewritten · re-derived y`
- `REVIEWER r2: object · four leads: paper-side count said 13 but listed 11; deleteClosedTrade predicate cited at the declaration; archiveId condition missing; updateClosedTrade row bound missing · all four fixed (§3.1, §3.4, summary row 10) · re-derived y`
- `REVIEWER r3: object at 0f1812b35 · the r2 corrections, the provenance writer gate, every archiveSignalEval and capturePreFilterReject call site enumerated (24 and 11) · no hit; it noted deleteClosedTrade ignores its mode argument, which this document makes no claim about · no change · re-derived n/a`

- `LANGSTON Step 2 (msg 1579204835285270589): PROCEED with corrections. C-1 closed_trades is on the plain archive lane (STORAGE_POLICY.md:50), registered not exercised; C-2 exclude by register id, not predicate; C-3 SIM:393's 16 is correct, drop the 22; C-5 one population per table and an established unit; C-4 line fixes and the stale :1165 cites; C-6 the w_exit_price predicate. All six re-read at 151b2c706 and folded here; C-4 line fixes applied now, the :1165 sweep at Step 10.`

The loop closed on an object round (round 3 of the cap of 3). It decides only when iteration stopped. The census rests on the cited lines, not on these rounds. Not routed through a reader: the §3.4 database corroboration counts (they are the `prov_lane` CSV, printed whole in the evidence folder).

---

## §7 OBSERVATION WINDOW

**No `DEPLOY_WINDOWS.jsonl` row.** Part A reads stored rows through `dt-sql`. It needs no deploy, no slot, no restart and no staging observation window. The batch's later accumulation reads are registered at Part B.

---

## §8 GOVERNANCE GAPS

1. **`SYSTEM_IMPACT_MAP.md` and `SYSTEM_MANUAL.md` are silent on the accumulation gate and on REJECTED as a counted population.** Step 10 adds a SIM component entry (sources, writers, consumers rows 131/150/152/153) and a System Manual section on the evidence-floor rule and the three verdicts.
2. **`SYSTEM_IMPACT_MAP.md:2394` (*"(partitioned, 90d retention co-aligned)"*) is stale.** Step 10 fixes the content to 15 and 30 days and points to `hot-horizon.ts`.
3. **SIM:393's 16 stays.** Step 10 adds a third-table line beside it: `vts_open_trades` keeps 6 defaults.
4. **`ADJUSTMENT_FRAMEWORK`** gains the ACTIVE register row (F-1, P-2).
5. **Three stale `:1165` cites for the `dispatchXstockActiveSignal` call** (now `eval-cycle.ts:1428`): `server/asset_classes/xstock_spot/eval-cycle.ts:743`, `server/services/vts-runner.ts:1928` and `server/tests/unit/f-g-1-venue-price-grid-fence.test.ts:182` (the third found by Langston 18:57Z). Step 10 sweeps all three (C-4).
6. **The gap between Part A and Part B (F-9, P-11).** Part B waits on row 100, and the checker's `non_architecture` doc-set needs a completion report (`config.mjs:141`, filename rule `:116`), so the open batch would mint `gov-staleopen` at 48 h and `gov-openmaxage` at 7 days. **At the Part-A close** (its Step 10/11 commit) a `GOVERNANCE_EXCEPTIONS` row is filed with input-type `open`, in the form its sibling rows use (e.g. `B-DB-UNREACHABLE-POSTURE`, `GOVERNANCE_EXCEPTIONS.md:28`): open since the first Part-A commit, owner CC-B, the reason *waits on row 100, not on work*, the close condition (the Part-B decision-grade read and its verdicts), and *retire this row in place at the Part-B Step 11*. **At the Part-B close** the row flips to `open-retired`, the commit is pushed, and only then is any nag resolved against that commit, in that order, or the key frees and re-mints. Not filed now: Part A is still at Step 3.

---

## §9 EVIDENCE INDEX

**Folder:** `Claude Comms and Packages/Batch Completion/B_ACCUMULATION_GATE_EVIDENCE/`. Every `.csv` sits beside the `.sql` that produced it.

**Live-count files (Step 8 rider).** Seven files read live counts or rolling windows, so their committed values are one read, not a fixed result: the six Langston's Step 8 re-run found moving (`ret`, `f2_defaults`, `pa_r2`, `hotmin`, `prov_lane`, `p4_hot_check`, the last read 19:37:43Z and stated at §4.4), plus `f2_defaults_ct`, whose counts are live although they did not move between reads. Apart from `p4_hot_check`, none carries a read timestamp. Each of those six was read on 2026-12-06 before 18:27:21Z (Step 2 commit `c6a345da3`); the lower bound is the file's newest row where it has one (`pa_r2` 14:02:54Z, `prov_lane` 16:54:31Z, `hotmin` 16:59:30Z; `ret`'s closed-trade count after 04:10:07Z). A re-read of `ret`, `f2_defaults`, `f2_defaults_ct`, `pa_r2` and `hotmin` at 21:55:20Z returned identical catalog, setting and epoch rows; only the counts and the maximum timestamps moved. Every figure this document takes from them carries its read time where it is cited.

| file | what it is |
|---|---|
| `step0_active` / `step0_vts` | Step-0 buckets per population |
| `cell_active` / `cell_vts` | the frozen cell schema, dry run |
| `active_reg`, `active_reg17` | ACTIVE register candidates |
| `kd159_recon` | KD-159 reproduction |
| `accum_epoch` | epoch constants (`updated_at` = lead) |
| `f2_defaults`, `f2_defaults_ct` | catalog DEFAULTs; class × default-field split |
| `ct_cols`, `vts_cols` | column catalogs |
| `ret`, `hotmin`, `vts_out`, `manifest_all` | retention, hot minima, warm manifest |
| `prov_lane` | provenance vs archive, **3-day window** |
| `cov_cls`, `cov_drop`, `cov_7`, `cov_why` | VTS outcome-link coverage. `cov_why`'s second block is a context-key census kept as an aid, not cited. |
| `below`, `below2` | rows below the outcome floor |
| `acc_fee3`, `acc_fee4`, `acc_eda5`, `acc_mode` | cost cells; `acc_mode` is the mode × never-filled split of the fee population |
| `pa_r2` | VTS `calibration_state` by class |
| `phantom` | `phantom_fill_suspect` × assessed (`reconstruction_basis` not null), per class |
| `o4/db_ids.sql`, `o4/db_ids.csv`, `o4/api_ids.json`, `o4b/compare.py`, `o4_compare.out` | the registered comparator and both controls |
| `aids/` | audit-aid outputs (leads) |

---

## §10 PLAIN-LANGUAGE SUMMARY

**What the audit found.** We can count today, cleanly and per strategy, how many finished paper trades and VTS trades carry the information a later decision needs. The counting holds up against the trading screen exactly, and it catches a deliberately mislabelled or missing trade. Three things are not usable as they look:
- one "which era" label on every trade is a stamped default nobody sets;
- the rejected-signal side has no record yet;
- older evidence sits in the archive, which needs one authorised read.

**The plan.** Freeze the way we count now, so later floors are measured against a fixed yardstick. Add a short list of paper trades to set aside, matching the one the VTS already has. Prove each "zero" can be non-zero. Do the one archive read through the approved route. Hand the cost figures to the session that needs them. All of this is reading and counting; nothing on the live system changes.
