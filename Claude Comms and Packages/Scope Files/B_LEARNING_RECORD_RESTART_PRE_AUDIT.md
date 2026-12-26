# B-LEARNING-RECORD-RESTART — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** B-LEARNING-RECORD-RESTART · SPRINT_TO_LIVE_PLAN row 100 · owner CC-B · change-class: architecture (scope header)
**Scope:** `B_LEARNING_RECORD_RESTART_SCOPE.md` r1.7 `b0325035f` (Langston Step 1 PROCEED `1586350609140031539`; Q-1..Q-3 ruled, C-1..C-3 folded)
**Revision:** r0 (2026-12-26) · **PARTIAL, OFFLINE (KD-215, PM `1586352321707647029`)** — no code, no staging reads. **HELD FROM LANGSTON** until row 101m's findings are in and the prerequisite census has been re-read (PM). Every item that needs staging state or another batch's result is marked **OWED** with what it waits for (§9).
**Audit ref:** code read at `cdf63666174b` (clean tree, only the untracked `.claude/launch.json`); the branch then moved to `13def3429` with three commits that touch none of the audited paths (`git diff --name-only cdf636661 13def3429` over `server/ shared/ drizzle/ scripts/dt-deploy* SYSTEM_* ADJUSTMENT*` = empty). Every `path:line` below resolves at either.

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | **8 bump rows, 0 creation rows** (3 wildcard all-cell + 5 class-local; Langston's Q-1 live read) | **one bump row per live on-scope epoch row at deploy time, counted by the migration itself; 0 creation rows by design** (A6). 8 is the count on the day of Langston's read; it holds only if no held bump CREATES a class cell first. | the held bumps (row 99a and any other epoch-resetting batch landing before row 100) can change values and, through rule 6, add class cells; the migration is written to be lineage-agnostic, so the number is an output, not an input. The live count is **OWED** (§9 O-4). |
| 2 | **three stamp tables** (closed_trades, active_open_positions, vts_open_trades) | **seven stamp surfaces** across three time bases (A3): those three, plus `trade_excursion_record`, `signal_eval_archive.gate_decision ->> 'calibration_epoch'`, `switch_on_shadow_evidence.calibration_epoch` and `refusal_outcome.calibration_epoch` | the census (A2/A3) followed every `calibrationEpoch` / `calibration_epoch` site, not only the fence-a columns |
| 3 | **six call sites** of the resolver | **six resolve sites, unchanged — plus three CARRY paths and two COPY paths** that move a stamp without resolving it (A2) | the six are correct for `getCalibrationEpoch`; the carries and copies are the other half of "who writes a stamp" |
| 4 | objective 5: **three bands** (unstamped 0, pre-restart, post-restart) | **three bands for ACTIVE and VTS; FOUR for the REJECTED surfaces** — those columns are nullable and a cold cache writes NULL (`refusal-capture.ts:281-288`) | a NULL is neither 0 nor a value; a predicate that treats it as either is wrong in a way three bands cannot show |

---

## 1. Sources read (the six, named)

| # | source | read |
|---|---|---|
| 1 | **Code** at the ref | `server/core/metrics/calibration-epoch.ts` (whole), `server/startup/calibration-epoch-ledger-check.ts` (header, `findLedgerBreaks` :79, the scope SQL :194-206, `checkCalibrationEpochLedger` :266), `outcome-feedback-store.ts:345-370,:450-462`, `storage.ts:197-237,:3357-3375,:4199,:4232-4250,:4416-4433`, `active-execution-engine.ts:8660-8700,:8905-8930`, `vts-trade-persistence.ts:60-80,:141-209,:222-260,:397-460,:500-520`, `refusal-capture.ts:275-345`, `refusal-outcome-resolver.ts:355-402,:721-730`, `excursion-job.ts:158,:371-373,:554`, `excursion-cron.ts:60`, `b72-warmup.ts:204-250`, `module-constants-service.ts:567-600`, `b75-retention-sweep.ts:269-271,:1994-2004`, `guardrail-settings.ts:161-166`; migrations `2026-12-07-b-epoch-parity-fence-a.sql` (:111-113 columns, :142-176 ledger), `2026-12-14-b-vts-crypto-di-carry-epoch.sql` (template), `2026-12-06-b-netev-refusal-instrument.sql:55-66`, `2026-12-23-b-excursion-record.sql:60`; `scripts/dt-deploy.sh:10-24,:340-440`; the fences `server/tests/helpers/epoch-migration-classify.ts` and `b-rollback-epoch-forward-fence.test.ts:1-60` |
| 2 | **Runtime logs + database** | **OWED — no staging reads in this pass (PM).** §9 O-1..O-6 |
| 3 | **System Impact Map** | `:3964` outcome-feedback-store, `:3969` calibration-epoch, `:916` VTS OBJ-5c epoch, `:2607` B67.4 band, `:4111` migration check. **Two gaps, A9.** |
| 4 | **System Manual** | r1.5 §2a reads (:6475, :507, :5945, :11568, :638/:3861/:5103/:6040, :350-351), re-used; no new contradiction found in this pass |
| 5 | **Batch reports + ledger** | `ADJUSTMENT_FRAMEWORK` CALIBRATION EPOCHS rules 1-9 (:584-640); `RUNNING_ISSUES` `#1045` (:9452, the `updated_by` single-slot class) and `#604` (cited by history.mjs for the feedback store, not epoch-related); the history aid's batch documents for the three epoch files (B-EPOCH-PARITY-FENCE, B-ROLLBACK-EPOCH-FORWARD, B67.4, B79.0n) |
| 6 | **`bridge/canonical/`** | r1.5 §2a: 14 files, 0 epoch hits — **consulted, no coverage**; the epoch post-dates the governance change (born 2026-06-10, `becf000dc`) |

---

## 2. AUDIT

### A1. The resolver — one reader of the setting, most-specific-wins
`getCalibrationEpoch(source, assetClass?)` (`calibration-epoch.ts:60`) resolves module `calibration_epoch`, constant = the source (`vts` | `paper_sim` | `live`), most-specific-wins over the class dimension (B-5 AMR, :43-51; `WILDCARD_KEY` all `'*'`). It **throws** unless the value is a whole number ≥ 1 (:64-73); `0` is reserved for "unstamped". Born ITEM-4 Phase B step 2 (`becf000dc`, 2026-06-10); header :1-37 already carries BUMP-SCOPE, ENFORCEMENT, MECHANICS and the EMA limitation (C-1 was documented at birth).
⇒ **A class with no row of its own resolves the wildcard.** That is why the restart needs no creation rows (A6).

### A2. Census — who writes, reads, mutates, deletes, schedules
**Writers of the epoch VALUE (the `calibration_epoch` module rows): no APPLICATION code writes them; reviewed SQL files do** — forward migrations through the runner, and rollback files run by hand (the runner refuses rollbacks, `scripts/db-migrate.ts:118-124`; the ledger books them as basis `operator-run`). Files carrying `-- db-migrate:skip` (`db-migrate.ts:168-172`) are recorded by the runner and applied by hand. **A direct database edit is not prevented, only DETECTED** — by the boot ledger check, which warns and never refuses (A5). Every runtime writer of `module_constants` was enumerated by `git grep` over `server/` at the ref, tests excluded, and **none names module `calibration_epoch`**:
| writer | module it writes |
|---|---|
| `module-constants-service.ts:575` `setConstant` (callers `passive-archive/universe-loader.ts:655,:656,:679,:680` only) | perp universe |
| `storage.ts:4240` `setScoreboardEpoch` (caller `server/scripts/paper-reset-3000.ts:294`) | `scoreboard` / `epoch_started_at` — **a different "epoch", the paper scoreboard's start time; not a calibration epoch** |
| `server/scripts/perpfeed-daily-probe.ts:81,:88` | perp feed probe |
| `server/scripts/b75-retention-sweep.ts:2000` | `exploration_lane` |
| `guardrail-settings.ts:161-166` | reads `data_lifecycle` only |
⚠️ **Limits of this absence (fresh reader r1, §8):** a module name built at run time would not match; `setConstant` is a generic upsert (any module) whose only callers today pass the perp module — a future caller is not prevented; `dt-deploy --pre-restart <npm script>` (`scripts/dt-deploy.sh:535-537`) runs a package script not audited here; no trigger or grant guards the rows. The boot check (A5) is the runtime net for all of these.
**Deleters:** none at runtime; rule 9 forbids a migration delete (fence arm (b)).
**Readers / stamp writers — six RESOLVE sites** (code-refs, 16 uses in 8 files, 7 with uses; one test file):
1. `active-execution-engine.ts` ~:6764 — `outcomeFeedbackStore.updateEma(..., getCalibrationEpoch(tradingModeToRunMode(mode), class))` (the learning store key, A8)
2. `data-archive/refusal-capture.ts:283` — `epochFor`; cold cache ⇒ **NULL + `epochUnavailable` counter**
3. `excursion/excursion-cron.ts:60` — `lane==='vts' ? 'vts' : 'paper_sim'`
4. `vts-service.ts` ~:1131 — `updateEma('vts', ...)`
5. `vts-trade-persistence.ts:71` — `resolveVtsEpochStamp` resolve policy
6. `storage.ts:3373` — `createClosedTrade` stamps `paper_sim`/`live` after the spread (P6.4) and **throws on a cold cache** (P6.6)
**Three CARRY paths** (move a stamp, never resolve): `active-execution-engine.ts:8926` (position carries its record's stamp, P6.7) · `storage.ts:4199` (restore path carries `current.calibrationEpoch`) · `vts-trade-persistence.ts:514` (bootstrap carries the in-memory record's stamp, else honest 0) — plus the carry policy at `:80`.
**Two COPY paths:** `refusal-outcome-resolver.ts:355,:402` copy the source row's epoch into `refusal_outcome` (:730); `switch-on-evidence-sink.ts:82` writes the caller's `ctx.calibrationEpoch ?? null`.
**Write-once guard:** `storage.ts:210-212` drops any update that tries to set `calibrationEpoch` (P6.9).
**Schedulers touching the epoch:** none. The boot check (A5) and the b72 warm-up assertion (`b72-warmup.ts:204-250`, all three source rows present and valid) run once at boot. Single entry each; no mutual-exclusion question arises.

### A3. The stamp surfaces — seven, on three time bases
| surface | column | time basis | written by | nullable |
|---|---|---|---|---|
| `closed_trades` | `calibration_epoch integer NOT NULL DEFAULT 0` (fence-a :111) | **OPEN time** — the record is created at open (`active-execution-engine.ts:8686`) and the stamp resolved there (`storage.ts:3373`) | resolve 6, carry `:4199` | no (0 = unstamped) |
| `active_open_positions` | same (:112) | open time (carries the record's stamp) | carry `:8926` | no |
| `vts_open_trades` | same (:113) + `calibration_source` | open time | resolve 5, carry `:514` | no |
| `trade_excursion_record` | `calibration_epoch integer NOT NULL` (`2026-12-23-b-excursion-record.sql:60`) | **WRITE time** of the excursion row (`excursion-job.ts:554`; "at write (pre-audit §6)" :158) | resolve 3 | no; throws when unwarmed |
| `signal_eval_archive` | `gate_decision ->> 'calibration_epoch'` (JSON key, `refusal-capture.ts:341`) | **DECISION time** of the refusal | resolve 2 | **yes (cold cache)** |
| `switch_on_shadow_evidence` | `calibration_epoch INTEGER` (`2026-12-06-...:65`) | decision time | copy (sink) | **yes** |
| `refusal_outcome` | `calibration_epoch` | copied from its source row | copy (resolver) | **yes** |
⚠️ **Retention moves closed rows out of the hot tables.** `vts_open_trades` closed rows are archived-then-removed after `vts_open_trades.closed_gc_retention_days` (`b75-retention-sweep.ts:269-271`); `closed_trades` has `data_lifecycle / closed_trades.hot_retention_days` (`guardrail-settings.ts:166`). **A stream reader that reads only the hot table loses its early post-restart rows once they age out.** The live retention values are **OWED** (§9 O-5); the reader rule names the archive (P6).
⇒ **The time basis is not uniform, and that is by design, not a defect** — an excursion is measured after the close and records the epoch it was measured under (row 104 pre-audit §6, its Step 4 PROCEED). **For the restart it means the stream boundary keys on the TRADE's stamp (open time), never the excursion row's own stamp** (P6, reader rule R-3).

### A4. The ledger and its constraints (fence-a :142-176)
Columns: source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id, deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation, recorded_at. CHECKs that bind the restart:
- UNIQUE (source, asset_class, to_epoch) — a cell can be bumped to a value once;
- kind `bump` ⇒ `to = from + 1`;
- **`(asset_class = '*') = (kd207_verdict = 'all-cell')`** (:169) — so the restart's wildcard rows are `all-cell` and its class rows are **forced** to `class-local`, whatever the batch means. **This is the reason the restart cannot be recovered from `kd207_verdict` alone** (Q-1 condition) and needs the batch_id + instant query (P6);
- `deploy_sha NOT NULL` ⇔ basis `runner`; sha shape check; migration_file NOT NULL unless provenance-unknown.

### A5. The boot ledger check — the restart must leave it clean
`calibration-epoch-ledger-check.ts` (B-EPOCH-PARITY-FENCE `ecd3f720c`/`3f6c7a67f`, B-ROLLBACK-EPOCH-FORWARD `53bf8782e`/`8d50cd002`): three checks — cells equal both ways, each chain starts at a creation row, each chain ends at the live value — plus the off-scope rule computed in SQL (:205-206: a live row off `('*','*','*')` is a break; two on-scope rows for one cell is a break, :99-106). **Warn-only**: one alert (`calibration-epoch-ledger-drift` / `-blind`), never refuses boot, never writes the ledger.
⇒ The restart's post-state must pass all three. The migration asserts the same properties **before** it moves anything (P2 step 3) so it refuses on a broken chain instead of extending one.

### A6. The bump — one migration, every cell, one instant
**Rule fit.** ADJUSTMENT_FRAMEWORK rule 1 (BUMP-SCOPE): an all-cell change bumps all sources. Rule 6: class rows supersede the wildcard, so "all cells" = **every live on-scope row**, wildcard and class alike — bumping only the wildcard would leave every class row's lineage unbroken. Rule 7: set `updated_at` as well as `updated_by`. Rule 9: forward-only, a rollback is a bump with ledger rows. Q-1: one all-cell bump, no ledger amendment.
**Why no creation rows.** A class with no row resolves the wildcard (A1); the restart moves the wildcard, so that class's stamps move with it. A creation row is needed only to separate a class from the wildcard, which an all-cell change never needs.
**Why lineage-agnostic.** The 99a template (`2026-12-14-b-vts-crypto-di-carry-epoch.sql`) hard-codes the expected ledger lineage (live 6 or 8) and refuses otherwise. That is right for a one-cell bump written against a known state; it is wrong here, because which held bumps land before row 100 is not known today. The restart instead asserts the **property** the boot check enforces (chain end = live, cells equal both ways) for every cell it reads.
**One instant by construction.** Postgres `now()` is the transaction's start time, so every ledger row the migration inserts in one transaction carries the same `deployed_at` — the "one deploy instant" of Q-1's recovering query does not depend on a careful author. *(A library-behaviour claim: proved by the Step 3 DB test, P7 T-4, not asserted.)*
**Re-run and #1045.** The re-run guard must not key on `updated_by` (a later write overwrites it — `#1045`). It keys on the ledger: refuse if, for any cell, the highest-`to_epoch` row is already this migration's own bump (applied and not since rolled back). After a rollback the highest row is the rollback's, so a redeploy is allowed and bumps again, as rule 9.4 says it should.

### A7. The rollback — required, because the deploy wall is real
`dt-deploy.sh:10-24`: a deploy refuses on any applied migration missing from the TARGET's manifest (the test is the manifest, not ancestry), and **a migration named in `calibration_epoch_boundaries.migration_file` can never be let through by `--allow-unmatched`.** It stops being unmatched only when its `_migrations` row is gone — which its rollback file does, and which a hand-typed delete would also do, unseen by the rollback fence (`b-rollback-epoch-forward-fence.test.ts:24`). The restart's forward file will be in the ledger. **With no rollback file there is no governed way back past the restart: the only route left is an unreviewed hand delete.** ⚠️ **The wall already stands further back:** three of the four forward bumps with no rollback (06-11c, 06-12a, 09-02; fence header P4) are named in the fence-a back-fill (`2026-12-07-b-epoch-parity-fence-a.sql:90-92,:215-224`), so no governed deploy can go back past 2026-09-02 today; the 06-10 seed's back-fill rows carry no file name (:201-205). A restart with no rollback would move the newest wall up from 09-02 to the restart, closing off every governed backward deploy into the three-plus months between.
⇒ **A rollback file is needed**, on the rule 9 template (`2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql` plus the ledger read and insert): per cell, the highest-`to_epoch` ledger row must be this restart's own bump (matched on `migration_file`, never `updated_by`), else RAISE; before-image; `+1` (never −1, never a delete); one ledger row per cell, `kind='bump'`, verdict copied, `deployed_at_basis='operator-run'`, `deploy_sha` NULL, citation saying the verdict is copied; delete the forward file's `_migrations` row; assert the post-state with RAISE; one transaction. Graded by the rollback fence's six arms.
⚠️ **What a rollback of a restart MEANS** (rule 9.1): it draws another line, it does not erase one. Outcomes booked between the restart and its rollback become their own band. The reader rule says so (R-5).

### A8. The learning store — the one input the restart does not reach (C-1, re-derived)
`outcome-feedback-store.ts:357-367`: on an epoch mismatch the Welford triplet resets **lazily, on that key's next update**; `ema_pnl_pct` and `sample_count` carry across (:351; log line "Welford reset (EMA continues — documented limitation)"). `computeOutcomeFeedbackFactor` reads only those two (:456-460; callers `signal-orchestrator.ts:1938`, `vts-runner.ts:2936`). The store persists to disk with a 168 h expiry. ADJUSTMENT_FRAMEWORK rule 4: do not "fix" this. Scope §5 item 6 records it; the reader rule states it (R-6).

### A9. Governance gaps found (System Impact Map)
- **SIM :3969 (calibration-epoch) is stale:** it names `getCalibrationEpoch(source)` with no class, and lists no call sites, no stamp columns, no ledger and no boot check.
- **No SIM entry** for `calibration-epoch-ledger-check.ts` or `calibration_epoch_boundaries` (grep at the ref: only :4111, the dt-deploy migration check, "NOT ON STAGING YET").
**DISPOSITION: added to an existing batch — row 99 B-EPOCH-PARITY-FENCE's Step 10 (mine; it built the ledger, the stamps and the boot check, and its Step 10 is still owed), with the boot check's rollback half on row 121's Step 10 (mine).** Row 100's own Step 10 then adds the restart, the recovering query and the reader rule on top. Not folded into row 100: the entries describe row 99's components and belong to its close.
- **ADJUSTMENT_FRAMEWORK rule 3 wording** ("bumps go through the canonical module_constants write path (the B72 family) — never a direct DB poke") predates the ledger: every bump since fence-a is a reviewed migration that also writes ledger rows. Not a contradiction (a reviewed migration is not a poke), but the text no longer says what the path is. **DISPOSITION: folded into this batch** — objective 6 already edits this section.

### A10. KD-207 per-item declaration
**epoch-resetting · ALL CELLS** — every live on-scope `calibration_epoch` row (sources `vts`, `paper_sim`, `live`; wildcard and every class row), one ledger bump row per cell. Streams: ACTIVE (`paper_sim`), VTS (`vts`), REJECTED (stamped from the producing source at decision time), and the `live` cell (no live trades yet; it moves so live opens on the same line).

### A11. Edge-finding method
**Does not apply directly.** The batch fits, sets or changes no threshold, gate, score, index or ranking weight (scope §1 "It is not"); it draws the boundary that later calibrations (rows 126-154a) count from. Those rows run the method; this one supplies their eligible-case start (method step 2) as a record.

### A12. Straddlers fall out of the predicate
The ACTIVE and VTS stamps are open-time (A3), so a trade opened before the restart and closed after it carries a pre-restart stamp and is excluded by `epoch ≥ restart` automatically. **The quarantine (Q-4) is therefore a count, not a filter:** pre-band rows with `closed_at` after the restart instant. That count is printed, never pooled.

---

## 3. AUDIT AIDS RUN

| aid | command | printed header / ref | result, every hit accounted |
|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs getCalibrationEpoch --file server/core/metrics/calibration-epoch.ts` | ts 5.6.3, 1513 program files; `git rev-parse HEAD` = `cdf63666174b` on a clean tree (untracked `.claude/launch.json` only) | 17 references: 1 definition, 16 uses, 8 files (7 with uses). Six live sites → A2 items 1-6; the test file `b-epoch-parity-fence-resolver.test.ts` (:19,:65,:70,:80,:81,:86,:91) — not relevant to the plan (fixture of the resolver itself) |
| code search | `node scripts/crew-tooling/code-refs.mjs createClosedTrade` | same | **refused: "no top-level declaration"** — a method; covered by hand, `git grep "createClosedTrade("`: one caller, `active-execution-engine.ts:8686` |
| census | `node scripts/crew-tooling/census.mjs --symbol getCalibrationEpoch --file server/core/metrics/calibration-epoch.ts` | `CENSUS getCalibrationEpoch at cdf636661 (working tree)` | 16 uses, 7 files reached from `server/index.ts` (each path printed), the test file not reached; **entry points touching the target: 0** — consistent with A2 (no scheduler resolves the epoch; it is resolved on trade and refusal paths) |
| census | `node scripts/crew-tooling/census.mjs --table calibration_epoch_boundaries` | same | no pgTable (raw SQL only); 3 `[sql]` lines — `calibration-epoch-ledger-check.ts:194`, `scripts/dt-deploy.sh:399,:414` — all read in A4/A5/A7; the rest comments and `scripts/test-dt-deploy-windows.py` fakes. **It printed NONE of the migrations that INSERT into the ledger** — its raw-SQL leg does not scan `drizzle/migrations/`; covered by hand (`git grep calibration_epoch` over the migrations, about 37 files from 06-10 to 12-23) |
| census | `node scripts/crew-tooling/census.mjs --table module_constants` | same | 27 type-aware uses in 5 files; 397 raw-SQL lines. Writers enumerated by hand in A2's table; none writes the epoch module |
| history | `node scripts/crew-tooling/history.mjs <file> --ref origin/migration/aws-supabase` for `calibration-epoch.ts`, `calibration-epoch-ledger-check.ts`, `outcome-feedback-store.ts` | `at origin/migration/aws-supabase (cdf63666174b; no fetch performed)` | B-EPOCH-PARITY-FENCE, B-ROLLBACK-EPOCH-FORWARD, B67.4, B79.0n.CONFIDENCE, unattributed `becf000dc` (ITEM-4) and `ed9be95cd` (B-5); RUNNING_ISSUES `#1045` (A6 re-run guard), `#604`/`#610`/`#678`/`#1145` (feedback store, not epoch — not relevant) |

**Quoted "cannot see" lines** (census, verbatim): raw SQL strings · string-keyed access · dynamic import()/require() with a computed path · "JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files: none is in either TypeScript program" · TypeScript outside both tsconfig includes (scripts/ about 40 files, docs/, e2e/, tests/, types/, chaplet/, diagnostics/, root configs; server/legacy and build output) · routes reached by HTTP string · systemd units and cron on a host but not in this repo · entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register. **And not printed, stated here: the census does not cover `scripts/`, and its raw-SQL leg does not cover `drizzle/migrations/`.**

**The eight blind-spot lines:**
1. **Two value lists agreeing** — the ledger's `source` CHECK (`vts`/`paper_sim`/`live`) against the sources the six resolve sites pass: storage `paper_sim`/`live`, vts-service `vts`, excursion `vts`/`paper_sim`, the engine `tradingModeToRunMode`, refusal capture `RunMode` — compared by hand, they agree. The verdict CHECK against the restart's two verdicts: agrees (A4).
2. **Literal copies of a list** — the on-scope predicate `('*','*','*')` exists in the resolver's `WILDCARD_KEY`, the boot check SQL :205-206 and every bump migration; the restart adds one more copy and uses the boot check's predicate text, named in P2.
3. **Properties and fields** — `createClosedTrade` (a method, code-refs refused) and `OpenVirtualTrade.calibrationEpoch` (`vts-runner.ts:1211,:2724,:5401,:5555`) found by `git grep`.
4. **Sibling producers of one label** — resolve vs carry vs copy producers of a stamp, enumerated in A2.
5. **What a site MEANS** — open vs write vs decision time, and throw vs NULL vs 0 on a cold cache, recorded per surface in A3.
6. **Error paths** — storage throws on a cold cache (the open does not proceed unstamped), refusal capture writes NULL and counts, excursion throws; each is a band question (A3, P5).
7. **A library's own behaviour** — Postgres `now()` = transaction start; relied on for the one-instant property; proved by a DB test (P7 T-4), not by citation.
8. **Files outside the TypeScript programs** — `scripts/dt-deploy.sh` (A7), `scripts/db-migrate-session.ts:9` (the deploy_sha stamp the ledger row reads), `scripts/test-dt-deploy-windows.py`, and the SQL migrations — all read by hand via `git grep` at the ref.

---

## 4. IMPLEMENTATION PLAN (each item → its finding)

**P1 — Preconditions, checked at Step 3 start, not assumed** → §9. Rows 99, 99b, 99c live; 101m passed; the prerequisite census re-read (objectives 1-2). No code is written until P1 is PASS.

**P2 — Forward migration `drizzle/migrations/<date>-b-learning-record-restart-epoch.sql`** → A4, A5, A6, A10. One transaction, `SET LOCAL lock_timeout = '5s'`, one DO block:
1. refuse if `calibration_epoch_boundaries` is absent (fence-a not applied);
2. refuse if any `calibration_epoch` row sits off the `('*','*','*')` scope or duplicates a cell on it (the boot check's scope rule, same predicate text);
3. `SELECT … FOR UPDATE` every on-scope row; for each, assert the ledger's highest-`to_epoch` row for that (source, asset_class) equals the live value, and that the ledger holds no cell without a live row; else RAISE (chain end = live, cells equal both ways);
4. re-run guard (A6): refuse if any cell's highest ledger row is already this file's bump;
5. `UPDATE … SET value = to_jsonb(value + 1), updated_by = 'b-learning-record-restart', updated_at = now()` over exactly the rows read; assert row count = rows read;
6. insert one ledger row per cell: `kind 'bump'`, from = before, to = before + 1, `kd207_verdict` = `all-cell` for `'*'` else `class-local` (the :169 CHECK), `migration_file` = this file, `batch_id 'B-LEARNING-RECORD-RESTART'`, `deploy_sha` from `current_setting('dawntrader.deploy_sha', true)`, `deployed_at now()`, window `[now(),now()]`, basis `runner` / `runner-unstamped` as the template, citation naming KD-207 r4 line 124 and Langston's Q-1 ruling `1586350609140031539`;
7. post-state: every cell live = before + 1 and ledger chain end = live, else RAISE;
8. its own `_migrations` row before COMMIT. `git add -f` and a bare-filename MANIFEST entry.

**P3 — Rollback file `…-rollback.sql`, in git** → A7. Rule 9 template plus the ledger read and insert, ownership matched on `migration_file`, `+1` only, `_migrations` delete, RAISE on post-state. Graded by the rollback fence's six arms; the forward fence (P7.6) grades P2.

**P4 — The restart record** (objective 3) → scope §5. Build sha, settings snapshot (each with `updated_at`, `updated_by` and the basis of its date — C-3), every cell's epoch with its ledger row id, the reserved confirmation dates, the per-stream starts. **Its live content is OWED** (§9 O-3, O-4, O-6); the file's shape is drafted at Step 3.

**P5 — The band check** (objective 5, C-2) → A3, A12, PREVIOUSLY/NOW #4.
- **Offline proof (Step 3 test):** a fixture per stamp surface with one row in each band — 0, pre-restart, post-restart, and NULL on the three REJECTED surfaces — run through the reader predicate of P6; PASS = only the post row selected and the NULL row counted, not selected. **A mutation check:** the same fixture against `epoch > 0` (the filter that merely drops zeros) must FAIL the pre-restart row — that is what makes three bands discriminate where two cannot.
- **Staging proof (Step 7, read-only `dt-sql`, slot from PM):** per stream table and cell, the count in each band and one example id per band, then the predicate applied to those ids. Needs post-restart rows to exist, so it reads after the observation window (P8).

**P6 — Objective 6: the reader's rule and the writer's rule** in `ADJUSTMENT_FRAMEWORK` (CALIBRATION EPOCHS, a new rule 10, plus the rule 3 wording, A9) and `SYSTEM_MANUAL` (§18.0.1 neighbourhood), cross-referenced from row 99's per-item rule → A3, A4, A6, A7, A8, A12.
- **Writer's rule** — the changing batch's Step 2 declares one of: (W-1) outcome-neutral: nothing moves; (W-2) one class: bump that class's cell for each affected source, creating the class row at wildcard + 1 if absent (rule 6), dated by deploy; (W-3) all cells: one migration bumping every live on-scope row in one transaction under one batch_id — **that IS a new restart**; (W-4) one strategy: not expressible until Kyle rules on the Q-2 proposal — until then declare it W-2 over the classes it touches with the cost stated, or rule 2's third form (impact named, not bumped).
- **Reader's rule** — (R-1) the restart is recovered by query, never by `kd207_verdict`: the newest set of forward (non-rollback) bump rows sharing one `batch_id` and one `deployed_at` that covers every cell the ledger held at that instant; draft below, proved by a fixture test at Step 3. (R-2) a row is post-restart iff its stamp ≥ the restart's `to_epoch` for the cell its writer resolved (class row if one existed at write time, else the wildcard). (R-3) the stream keys on the TRADE's open-time stamp; an excursion row's own stamp is its measurement epoch and is never the stream key. (R-4) stamp 0 = unstamped legacy, NULL = epoch unavailable at decision; both excluded and counted, never coerced. (R-5) a rollback draws a further line: rows between the restart and its rollback are their own band. (R-6) **the restart does not reach the B67.4 outcome-feedback factor** — its average and count carry across (A8, rule 4). (R-7) read the archive as well as the hot table once rows age out (A3 retention).
- **Recovering query (draft, R-1):**
```sql
WITH sets AS (
  SELECT batch_id, deployed_at
    FROM calibration_epoch_boundaries
   WHERE kind = 'bump' AND migration_file NOT LIKE '%rollback.sql' AND deployed_at IS NOT NULL
   GROUP BY batch_id, deployed_at),
cells_then AS (
  SELECT s.batch_id, s.deployed_at, c.source, c.asset_class
    FROM sets s
    JOIN calibration_epoch_boundaries c
      ON c.kind = 'creation' AND (c.deployed_at IS NULL OR c.deployed_at < s.deployed_at))
SELECT s.batch_id, s.deployed_at
  FROM sets s
 WHERE NOT EXISTS (
   SELECT 1 FROM cells_then t
    WHERE t.batch_id = s.batch_id AND t.deployed_at = s.deployed_at
      AND NOT EXISTS (SELECT 1 FROM calibration_epoch_boundaries b
                       WHERE b.batch_id = s.batch_id AND b.deployed_at = s.deployed_at
                         AND b.source = t.source AND b.asset_class = t.asset_class))
 ORDER BY s.deployed_at DESC
 LIMIT 1;
```
  ⚠️ **UNPROVED.** It assumes every cell's chain starts with a `creation` row (the boot check's second property) and that back-filled creation rows carry NULL or an earlier `deployed_at`. Both are checked by the Step 3 fixture test and against the live ledger at Step 7 (§9 O-4).

**P7 — Tests (Step 3)** → A4-A7, P5, P6. T-1 forward migration against a DB fixture: N cells in → N bumps, N ledger rows, verdicts per the :169 CHECK, post-state clean. T-2 refusals: absent ledger, off-scope row, broken chain, re-run. T-3 rollback: ownership refusal, `+1`, ledger rows, `_migrations` deleted, then a redeploy bumps again. **T-4 one instant: every ledger row of one run carries the same `deployed_at`.** T-5 the band fixture and its `> 0` mutation (P5). T-6 the recovering query over a ledger holding a class-local bump, an all-cell restart, a rollback and a redeploy: it returns the redeploy. T-7 the boot check over the post-state: no break. The static fences (forward P7.6, rollback six arms) run unchanged and must pass.

**P8 — Observation window** → P5 staging proof. Its `open` row in `1-system-manual/DEPLOY_WINDOWS.jsonl` belongs in this step's commit, **but PM has frozen new open rows until the Dec 27 "release done" post** (KD-273). **OWED: filed after that post and before this document goes to Langston.** Shape: a set QUANTITY per stream (first post-restart close per cell present in the band read) with a `review_by`; the numbers come from the live close rates (§9 O-5).

**P9 — Governance (Step 10)** → A9. Row 100's own: SIM (the restart, the recovering query, the seven stamp surfaces as the reader sees them), System Manual (reader/writer rules), ADJUSTMENT_FRAMEWORK (rule 10, rule 3 wording), the record, RUNNING_ISSUES, retire the GOV_EXC open row `346eb9b99`. The stale :3969 entry and the missing ledger/boot-check entries are row 99's and row 121's Step 10 items (A9 disposition).

**UNAUDITED items:** none in this pass. P4's live content, P8's numbers and P1's results are OWED, not unaudited — each names what it waits for in §9.

---

## 5. Risks and blast radius
- **Every learning aggregate splits at once.** By design (Q-1). The Welford triplets reset lazily per key on next close; the B67.4 factor does not reset (A8).
- **A held bump landing after the restart** is a W-2 on top of it — the reader rule's `≥` handles it (R-2); it is not a second restart.
- **The deploy wall** (A7) is real for every ledger-named migration; the rollback file is what keeps a backward deploy possible.
- **Boot:** the b72 warm-up hard-fails on a missing or invalid source row; the restart only increments existing rows, so it cannot trip that assertion. The boot ledger check is warn-only and is read at Step 7.
- **No runtime code changes** are planned; the blast radius is the migration, its rollback, tests and documents.

## 6. Out of scope (unchanged from scope §9)
Fixing any prerequisite · choosing any floor · the paper balance reset · any database write outside the restart's own migration · main Dashboard and AI pages · re-labelling history (rows 21/22).

## 7. Q for Langston (to be dispatched with this document, after the hold lifts)
- **Q-A:** the rollback is required because of the deploy wall (A7) — confirm, or rule that a restart is never rolled back and the wall is accepted.
- **Q-B:** the re-run guard keyed on the highest ledger row's `migration_file` (A6), not on any prior row of the batch, so a legitimate redeploy after a rollback bumps again — confirm.
- **Q-C:** the REJECTED surfaces' fourth band (NULL) — confirm it is excluded and counted, never coerced to 0.

## 8. Fresh-reader record
`REVIEWER r1: claim-only · what other states are consistent with the deploy-wall claim · hits: the test is the target manifest; the wall clears on any _migrations delete including a hand one; three no-rollback files ARE ledger-named (wall already at 09-02) · re-derived y (fence-a :89-92, :215-224) — A7 corrected.` `REVIEWER r1: claim-only · what other states are consistent with the A2 writer-absence claim · hits: hand-run rollbacks and db-migrate:skip files write the rows outside the runner; ad hoc DB edits are detected not prevented; setConstant is generic; --pre-restart unaudited · re-derived y (db-migrate.ts:118-124, :168-172) — A2 narrowed to 'no application writer'.` Still **NOT RE-READ**: the A12 straddler fall-out. A second round on the corrected A7 is owed before dispatch.

## 9. OWED — waits on the prerequisites, 101m, or staging
| # | item | waits for |
|---|---|---|
| O-1 | each prerequisite's state (§3 of the scope), including **whether fence-a and the ledger are live on staging** (`dt-deploy.sh:350` recorded the ledger absent on 2026-12-13) | rows 99/99b/99c deploys; the prerequisite census re-read (PM) |
| O-2 | row 101m's findings and which captures are usable (scope §4 column 4c) | row 101m |
| O-3 | each stream's start instant (latest of epoch start, policy deploy, first verified capture) | O-1, O-2, the deploy itself |
| O-4 | the live epoch cells and the ledger's live chains (the true bump count; R-1's creation-row assumption) | a PM-cleared `dt-sql` read after the prerequisites land |
| O-5 | the retention values (`vts_open_trades.closed_gc_retention_days`, `closed_trades.hot_retention_days`) and per-cell close rates (P8 window size) | a PM-cleared `dt-sql` read |
| O-6 | the build and settings snapshot for the record (P4) | the restart deploy |
| O-7 | the observation window's open row (P8) | PM's Dec 27 release-done post |

---

## Plain-language summary
**What the audit found:** the setting that marks each "learning era" is only ever changed by reviewed database changes, never by the running app. Seven places in the system stamp that era onto what they record, and they stamp it at different moments: trades at the moment they open, the after-trade measurements when they are measured, and rejected signals when they are rejected. Because trades are stamped at open, any trade open across the line falls on the old side by itself and only needs counting. Two gaps showed up. The System Impact Map's entry for this setting is out of date, and nothing at all in the System Impact Map covers the record of past era changes. Those entries belong to the batch that built them (row 99), which is also mine.

**The plan:** one database change moves every era setting forward by one at a single moment and writes one record line per setting, all tied together so a reader can find "the restart" later. It also gets an undo file; without one, no deploy could ever go back to an older version. Tests prove a reader keeps exactly the after-restart rows and that the moment is the same for every line. The written rules tell future batches how to move the line and tell readers how to apply it. That includes the one input the restart does not reset: the outcome-feedback factor keeps its average and count. Anything that needs live data or another batch's result is marked owed, and the document stays with me until row 101m reports.
