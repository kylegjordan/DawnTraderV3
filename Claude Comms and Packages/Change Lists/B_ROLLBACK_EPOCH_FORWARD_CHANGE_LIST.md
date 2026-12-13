# B-ROLLBACK-EPOCH-FORWARD — CHANGE LIST, commit 1 (P1–P5) — Step 4

**READY AT:** `origin/migration/aws-supabase` — commit `ab111661d3227df35ed527c3b522d20406efc37c`, contained in branch head `149214b9a` (two merges of other sessions' work on top; neither touches these 10 files).
**ONE GATE:** the code review of commit 1. Commit 2 (P6–P9: the ledger basis-check migration, dt-deploy backward-deploy refusal, the seven ledger inserts) is NOT in this dispatch; it waits on fence-a serving.

## HEADER (workflow-04 three fields)

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header, `Scope Files/B_ROLLBACK_EPOCH_FORWARD_SCOPE.md:3`).

**(ii) THAT CLASS'S DOC SET**
| document | state at this ref |
|---|---|
| SCOPE | **present** — `Scope Files/B_ROLLBACK_EPOCH_FORWARD_SCOPE.md` (PROCEED `1579431907341508760`) |
| PRE_AUDIT | **present** — `Scope Files/B_ROLLBACK_EPOCH_FORWARD_PRE_AUDIT.md` (PROCEED commit 1 `1581611148019765260`) |
| SYSTEM_MANUAL | **present** — Migration Management + Migration Concerns rewritten in this commit (P5) |
| SYSTEM_IMPACT_MAP | **present** — the "no rollback file (§7.1 keeps them out of git)" line corrected in this commit (P5) |
| BATCH_CATALOG | **absent** — Step 10 |
| PHASE_HISTORY | **absent** — Step 10 |
| COMPLETION_REPORT | **absent** — Step 11 |
| PHASE_19_PLAN · shared + own MEMORY · Langston's MEMORY | **absent** — Step 10 |

**(iii) STEP-2 REFERENCE:** `Scope Files/B_ROLLBACK_EPOCH_FORWARD_PRE_AUDIT.md`, as amended `91cdc2577` (P6 fold) and in this commit (C-5 FINDING-1 fold, `:161`).

## NUMBERS THAT MOVED SINCE STEP 2

**PREVIOUSLY STATED:** arm (e) population 35 files / 37 statements (pre-audit row 5, §3.4 `:81`, C-2 `:158`).
**NOW:** 34 files / 35 statements — 5 carry a count check, 29 LISTED.
**REASON (corrected at Step 4 — Langston, `1581639040887816335`):** the two EPOCH statements left the keyed set — feed-sanity's `calibration_epoch` DELETE and p4c-inc3's epoch UPDATE were both `updated_by`-keyed before P2 and are not after it (37 → 35 statements). Feed-sanity's rollback had no other keyed statement, so the whole file left the population (35 → 34 files); its `book_state` DELETE IS on `module_constants` (`2026-09-03-b-xstock-feed-sanity-rollback.sql:100`) but was never `updated_by`-keyed. The confidence-chain file carries two keyed statements. ~~The earlier REASON here said the `book_state` DELETE was "not `module_constants` at all" — false.~~ Pre-audit text is left as written at Step 2; the delta goes into the Step-10 record.

## WHAT CHANGED (10 files, +641 / −47)

| P | file | change |
|---|---|---|
| P1 | `1-system-manual/ADJUSTMENT_FRAMEWORK.md` | `:62` "roll back via inverse UPDATE" now carves out `calibration_epoch`; new CALIBRATION EPOCHS **rule 9** with six sub-rules |
| P1 | `drizzle/migrations/2026-06-10-item4-step2-calibration-epoch.sql` | comment only: the old `-- Rollback: DELETE FROM module_constants WHERE module_name = 'calibration_epoch'` now says "none, and never a delete", pointing at rule 9. The runner never writes or compares `_migrations.checksum` (`scripts/db-migrate.ts`, column declared at `:69`, no write or read), so editing an applied file's comment does not re-run or refuse it |
| P2 | `drizzle/migrations/2026-09-03-b-xstock-feed-sanity-rollback.sql` | the epoch-row DELETE becomes ledger-guarded +1 with a ledger row |
| P2 | `drizzle/migrations/2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql` | the −1 UPDATE on two cells becomes ledger-guarded +1 per cell with ledger rows |
| P3 | `server/tests/helpers/epoch-migration-classify.ts` (new) | shared classifier: file walk, comment and string stripping, `WRITES_EPOCH` (now also matches DELETE), `WRITES_LEDGER` |
| P3 | `server/tests/unit/b-rollback-epoch-forward-fence.test.ts` (new) | the static fence, six arms (a)–(f), populations asserted by name |
| P3 | `server/tests/unit/b-epoch-parity-fence-migrations.test.ts` | the row-99 fence now imports the shared helper; its forward walk excludes both rollback naming forms |
| P4 | (fence header) | the four epoch-moving forward files with no rollback file are named |
| P5 | `SYSTEM_MANUAL.md`, `SYSTEM_IMPACT_MAP.md` | see doc-set table |
| — | `PRE_AUDIT.md` `:161` | FINDING-1 (C-5): exit 8 = the read produced no result (instrument), exit 7 = an unmatched migration found |

## THE LOAD-BEARING HUNKS

### P2 — feed-sanity rollback (same shape in p4c-inc3, two cells)

BEFORE (deleted the class epoch row, so xStock paper reads fell back to the wildcard `paper_sim` epoch):
```sql
DELETE FROM module_constants
WHERE module_name = 'calibration_epoch' AND asset_class = 'xstock_spot' AND constant_name = 'paper_sim'
  AND updated_by = 'b-xstock-feed-sanity';
```
p4c-inc3 BEFORE (decrement):
```sql
UPDATE module_constants mc
SET value = to_jsonb((mc.value)::text::numeric - 1), updated_at = NOW()
WHERE mc.module_name = 'calibration_epoch' AND mc.constant_name = 'vts' ...
  AND mc.asset_class IN ('crypto_spot', 'xstock_spot') AND mc.updated_by = 'b-price-side-8a-p4c-inc3';
```

AFTER — the guard (feed-sanity `:42-82` at the ref):
```sql
IF to_regclass('public.calibration_epoch_boundaries') IS NULL THEN RAISE EXCEPTION '... ledger absent ...';
-- basis CHECK must contain 'operator-run'  (it does not until commit 2 => BOTH FILES REFUSE TODAY, by design)
SELECT count(*) INTO n FROM _migrations WHERE name = '2026-09-03-b-xstock-feed-sanity.sql';  IF n <> 1 THEN RAISE ...
SELECT l.kind, l.migration_file, l.to_epoch INTO latest
  FROM calibration_epoch_boundaries l
  WHERE l.source = 'paper_sim' AND l.asset_class = 'xstock_spot'
  ORDER BY l.to_epoch DESC LIMIT 1;
IF latest.migration_file IS NULL THEN RAISE ... unknown provenance
IF NOT ((latest.migration_file = '2026-09-03-b-xstock-feed-sanity.sql' AND latest.kind IN ('creation','bump'))
        OR (latest.migration_file LIKE '%rollback.sql' AND latest.kind = 'bump')) THEN RAISE ... would bury that boundary
IF live_v IS DISTINCT FROM latest.to_epoch THEN RAISE ... live epoch disagrees with ledger
```
AFTER — the write (`:106-122`):
```sql
UPDATE module_constants
SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-xstock-feed-sanity-rollback', updated_at = now()
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND asset_class = 'xstock_spot' AND constant_name = 'paper_sim';
INSERT INTO calibration_epoch_boundaries (... kind, kd207_verdict, migration_file, ..., deployed_at_basis, citation)
SELECT ..., 'bump', c.verdict, '2026-09-03-b-xstock-feed-sanity-rollback.sql', ..., 'operator-run',
       'operator-run rollback of ...; verdict copied from the forward creation row (...) - inference, not a fresh KD-207 ruling'
FROM _xfsrb_cells c;
DELETE FROM _migrations WHERE name = '2026-09-03-b-xstock-feed-sanity.sql';
```
Then a post-check: exactly one cell moved by +1, every other epoch row unchanged (before-image join), one ledger row recording the step, forward `_migrations` row gone. All in one `BEGIN … COMMIT`, run with `ON_ERROR_STOP=1`.

### P3 — the fence (arms)
```ts
// (a) an epoch write is an UPDATE adding 1, no subtraction once string literals are blanked; an INSERT also fires (a)
// (b) no DELETE of a calibration_epoch row
// (c) RAISE EXCEPTION present            (d) a ledger INSERT present, unless in PENDING_LEDGER_INSERT (7, commit 2 empties it)
// (e) an updated_by-keyed module_constants DELETE/UPDATE has count + RAISE, or is LISTED (29)
// (f) DELETE FROM _migrations WHERE name = '<forward file>' — both naming forms map to <stem>.sql
```
Populations asserted by name, derived from the walk: 163 rollbacks (159 `-rollback.sql` + 4 `.rollback.sql`), 12 that mention the epoch, 9 that move it.

## PROOF

- vitest, both fence files: **37 / 37 pass**.
- **Mutation 1** — the HEAD versions of both rewritten rollbacks restored: **5 failed / 32 passed**, every failure on exactly those two files (feed-sanity b, c, d, f; p4c-inc3 a, c, d). Row-99 suite green throughout.
- **Mutation 2** — feed-sanity `+ 1` changed to `- 1`: **1 failed**, arm (a) only. Restored: 37 / 37.
- tsc baseline: 314 = 314.
- ⚠️ **NOT EXECUTED: the P2 SQL has not been run against any database.** No local Postgres, and before commit 2 a run can only show the basis refusal. The scratch-copy run (refusal before P7, success + post-check after) rides with commit 2.

## JUDGEMENT CALLS — PLEASE ATTACK THESE

1. **The guard's "own or later rollback" clause.** It accepts a latest step that is ANY `%rollback.sql` bump, not only this file's. Intent: a second rollback of the same cell (forward re-landed, then rolled back again) must still pass. Risk: another batch's rollback bump on the same cell would also pass, and this file would step past it. Is the ledger's single-row-per-step plus the `live_v = latest.to_epoch` check enough, or should it match `migration_file = '<this rollback>'` only?
2. **Verdict copied, not ruled.** The ledger row copies `kd207_verdict` from the forward row and says so in `citation` ("inference, not a fresh KD-207 ruling"). Acceptable, or does a rollback need its own verdict field value?
3. **Arm (e) reach.** It proves a count and a RAISE are present in the FILE, not that the count is on the same key as the write. The 29 LISTED files were read by hand at Step 2; the 5 admitted by the check were too.
4. **The redeploy after rollback does not step the epoch** (forward INSERT is `ON CONFLICT DO NOTHING`; stated in each file's header). Rule 9.4 says a redeploy "bumps again". That is true only for forward files written as +1 UPDATEs; for a creation-row file it is not. Is the header warning enough, or does rule 9.4 need narrowing in this commit?

## STEP-4 FOLD (Step 9) — Langston CHANGES NEEDED `1581639040887816335`, folded in the commit after this list

| item | what changed | where |
|---|---|---|
| **C-1** — p4c-inc3's keyed spread-ceiling DELETE was unverified (a re-stamped `updated_by` ⇒ zero rows, file still COMMITs) | post-check counts the row by IDENTITY (`vts_xstock_touch` / `exit_max_spread_fraction` / `xstock_spot`), not stamp, and RAISEs if any remain — so the re-stamped case refuses instead of committing | `2026-09-30-b-price-side-8a-p4c-inc3-rollback.sql`, post-check DO block |
| **C-2** — arm (e)'s `hasCountCheck` was file-scoped (f2 passed on its epoch guard) | the count must be over `module_constants` and name EVERY `module_name` literal of EVERY keyed write, in one statement; a write naming no literal is never admitted. Five names re-asserted (unchanged); REACH rewritten to say what it still does not prove | `b-rollback-epoch-forward-fence.test.ts` `moduleNamesOf`, `hasCountCheck`, REACH block |
| attack 2 ask | System Manual states `deployed_at_basis = 'operator-run'` is the machine-readable marker of a COPIED verdict | `SYSTEM_MANUAL.md`, Migration Management, rollback-epoch bullet |
| attack 4 | rule 9.4 narrowed: a redeploy bumps again only where the forward file is a +1 UPDATE; a creation-row forward file (`ON CONFLICT DO NOTHING` — the 06-10 seed, feed-sanity) moves nothing | `ADJUSTMENT_FRAMEWORK.md` CALIBRATION EPOCHS rule 9.4 |
| nit | every `DROP TABLE IF EXISTS` of a temp table qualified `pg_temp.` (4 sites) | both rewritten rollbacks |
| attacks 1, 3 | 1 — ownership clause kept, no narrowing (ruled). 3 — became C-2 | — |

**FOLD PROOF**
- vitest, both fence files: **39 / 39 pass** (37 + two new C-2 known-text controls; the existing (e) control now counts on `module_name = 'm'`).
- **Mutation 3** — C-1 post-check removed from p4c-inc3: **2 failed / 27 passed** in `b-rollback-epoch-forward-fence.test.ts` (29 is that file's test count; the 39 total adds the parity fence's 10), both arm (e), and the received set differs by exactly that file (it moves from admitted to unchecked). Restored.
- C-2 known-text controls: a count on another module (the epoch-guard shape), a count on another table, and a count with no RAISE each return NOT checked; a two-module write with a count naming one returns NOT checked, naming both returns checked; a keyed write naming no module returns NOT checked.
- tsc baseline: see the dispatch.
- ⚠️ **STILL NOT EXECUTED against a database.** Langston's observation for commit 2's proof plan: once fence-a and its backfill land, the latest ledger steps are paper_sim/xstock_spot 8 (b-price-side-1250), vts/crypto_spot 8 (b-price-side-kd19), vts/xstock_spot 11 (b-price-side-1250), so the ownership guard refuses BOTH rewritten files on real state. The scratch-copy run therefore needs a SYNTHESIZED ledger and epoch state; on real state only the refusal half is exercised, and **the write half stays UNEXERCISED — no one may later cite that run's silence as proof of the write (#661 leg 3).** Both forward `_migrations` rows are present on staging (09-03 18:17:59Z, 10-06 15:44:53Z).

## STEP-4 RE-REVIEW (Langston `1581647890181259429`): PROCEED, conditional on CI `49108062953` per job
- Two wording items folded in the same commit as this line: the System Manual marker sentence now says "from commit 2"; the mutation-3 line names the file whose count 29 is.
- New finding, folded into commit 2 of this batch (no new slot): the fence walks `drizzle/migrations` non-recursively, so `held/2026-11-08-b-db-size-relief-cutover-reversal.sql` is outside its walk, and the odd-name regex does not match `revers*`. Exposure today zero (that file names neither `module_constants` nor `calibration_epoch`). Commit 2 names the walk and the `held/` exclusion in REACH and widens the odd-name regex.

---

# COMMIT 2 (P7 + the owed write-half proof) — Step 4, at `c79b15692` (merged as `63850bb7c`)

## HEADER
- **Batch:** B-ROLLBACK-EPOCH-FORWARD (row 121, #1045), change-class architecture. Commit 2 of 2.
- **Graded ref:** `origin/migration/aws-supabase` at `63850bb7c` (contains `c79b15692`).
- **What it owes, from your PROCEED `1581647890181259429`:** the write half was UNEXERCISED on real state; commit 2 carries a real-database run of it (#661 leg 3). The held/ reach + `revers*` regex and the two wording items already landed (`f5eb92190`, `67b8aee08`).

## WHAT CHANGED (12 files, +1170 / −77)
| file | change |
|---|---|
| `2026-12-13-b-epoch-ledger-basis-check.sql` (NEW, in MANIFEST) | widens `calibration_epoch_boundaries_basis_check` from four values to five (adds `'operator-run'`). Refuses if the ledger or the CHECK is absent, or if it already admits operator-run; re-reads the re-created CHECK and refuses unless all five values are in it |
| its `-rollback.sql` (NEW, tracked, not in MANIFEST) | narrows back to four; refuses while any `operator-run` row exists |
| six generated rollbacks — 8a-p3, p4b, p4b-c1, incb, kd19, 1250 | same shape as commit 1's feed-sanity/inc3: guard (ledger present + admits operator-run + forward `_migrations` row = 1 + per-cell latest step owned + live = ledger + forward row exists) → `_cells` temp table carrying the forward row's verdict → +1 UPDATE → one ledger INSERT per cell → DELETE `_migrations` → post-check (cell count, every epoch +1 exactly and nothing else moved or vanished, one ledger row per cell) |
| `2026-09-11-b-xstock-fee-contract-rollback.sql` (hand-edited) | ledger-present and operator-run checks run on EVERY run (the statements name the ledger either way). If the fee pair is already 0.008/0.004 it RETURNs before the ownership proof and moves nothing. When it will move: exactly 3 xStock epoch cells (vts, paper_sim, live), each owned by the forward file or a later rollback's bump, live = ledger. Post-check: `3 * d` cells and 3 ledger rows only when it moved |
| `b-rollback-epoch-forward-fence.test.ts` | 13 epoch-mention rollbacks (adds the basis-check rollback, which moves nothing); `PENDING_LEDGER_INSERT = []` and asserted empty; new test: all nine epoch-moving rollbacks write the ledger, state `'operator-run'` and copy `kd207_verdict` |
| `server/tests/integration/b-rollback-epoch-forward-db.test.ts` (NEW) | the real-database proof, below |

## THE LOAD-BEARING HUNK (8a-p3; the other five generated files differ only in names and cells)
```sql
-- guard, per cell, inside the DO block
IF NOT ((latest.migration_file = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql' AND latest.kind IN ('creation', 'bump'))
        OR (latest.migration_file LIKE '%rollback.sql' AND latest.kind = 'bump')) THEN
  RAISE EXCEPTION '... belongs to %, not to the forward file or a later rollback; rolling back would bury that boundary, refusing the whole file', ...;
END IF;
IF cell.v IS DISTINCT FROM latest.to_epoch THEN RAISE EXCEPTION '... live %/% epoch % disagrees with the ledger''s latest step %, refusing', ...; END IF;

-- the write
UPDATE module_constants SET value = to_jsonb((value)::text::numeric + 1), updated_by = 'b-price-side-8a-p3-rollback'
WHERE module_name = 'calibration_epoch' AND exchange = '*' AND strategy = '*' AND regime = '*'
  AND asset_class = 'crypto_spot' AND constant_name IN ('vts', 'paper_sim');
INSERT INTO calibration_epoch_boundaries (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict,
   migration_file, batch_id, deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
SELECT c.source, c.asset_class, c.from_epoch, c.from_epoch + 1, NULL, 'bump', c.verdict,
       '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql', '8a-P3 (rollback)',
       NULL, now(), tstzrange(now(), now(), '[]'), 'operator-run', 'operator-run rollback of ...; verdict copied ... - inference, not a fresh KD-207 ruling'
FROM _p3rb_cells c;
DELETE FROM _migrations WHERE name = '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql';
```
The post-check's epoch comparison is now a LEFT JOIN with `m.value IS NULL` counted as bad, so a vanished epoch row refuses (the old INNER JOIN let it pass silently).

## THE DATABASE PROOF (the new integration test)
For each of the nine rollbacks, inside `BEGIN … ROLLBACK` on the CI Postgres (which has run every MANIFEST migration, fence-a and its backfill included), it first SYNTHESIZES the state just after that rollback's forward file: deletes later ledger rows on its cells, sets each epoch to the forward row's `to_epoch`, re-inserts the forward `_migrations` row; fee-contract additionally empties `cost_model` and sets the fee pair to 0.0010 / −0.0002. Then five cases:
1. **write half** — owned epochs +1, every other epoch row unchanged, exactly one new ledger row per cell (`bump`, `operator-run`, NULL `deploy_sha`, verdict equal to the forward row's), the `_migrations` row gone;
2. **second run** — fee-contract moves nothing and adds no row; each of the other eight refuses (`/refusing/`);
3. **later batch** — a synthetic `2099-01-01-test-later-batch.sql` bump on a cell makes it refuse, naming that file;
4. **old CHECK** — with the four-value basis CHECK restored, it refuses with "operator-run basis";
5. **no ledger** — with the ledger table renamed away, it refuses with "calibration_epoch_boundaries is absent".
It skips locally (no Postgres) and throws in CI if the database cannot be reached, so a CI pass cannot be a silent skip.

## PROOF
- Local: fence + parity **40 / 40**; the DB file skips (no local Postgres); tsc baseline **313 = 313**.
- ⚠️ **CI is the FIRST execution of the DB test.** Result to follow in the dispatch thread, cited per job.

## JUDGEMENT CALLS — PLEASE ATTACK THESE
1. The fee-contract no-op re-run skips the ownership proof. Rationale: nothing moves, so nothing can be buried. The ledger-present and operator-run checks still run.
2. The synthesis deletes later ledger rows on the cells inside the test transaction. That is the only way to put a 09-15 file "latest" on a database whose backfill already holds the later batches' steps — the same observation you made for commit 1.
3. `deployed_window = tstzrange(now(), now(), '[]')` for an operator-run row: a point window at the moment of the run.

---

# COMMIT 2b (P9 — the ledger-drop guard) — Step 4

## HEADER
- **Batch:** B-ROLLBACK-EPOCH-FORWARD (row 121, #1045), change-class architecture. P9 of the plan (pre-audit §5, ← A7).
- **Graded ref:** `origin/migration/aws-supabase` at the sha in the dispatch.

## WHAT CHANGED (3 files)
| file | change |
|---|---|
| `2026-12-07-b-epoch-parity-fence-a-rollback.sql` | a `DO $guard$` block BEFORE the `DROP TABLE`: (1) refuses while any `deployed_at_basis = 'operator-run'` row exists (the plan's P9); (2) refuses while `2026-12-13-b-epoch-ledger-basis-check.sql` is still in `_migrations`. Header names both and the export command |
| `2026-12-13-b-epoch-ledger-basis-check-rollback.sql` | one header line: run it BEFORE fence-a's rollback |
| `b-rollback-epoch-forward-db.test.ts` | three new cases on the real database, below |

## THE HUNK
```sql
DO $guard$
DECLARE n int;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NOT NULL THEN
    SELECT count(*) INTO n FROM calibration_epoch_boundaries WHERE deployed_at_basis = 'operator-run';
    IF n <> 0 THEN RAISE EXCEPTION '... % operator-run ledger row(s) exist; export them first ...', n; END IF;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-epoch-ledger-basis-check.sql';
  IF n <> 0 THEN RAISE EXCEPTION '... basis-check.sql is still applied; run ...basis-check-rollback.sql first'; END IF;
END $guard$;
DROP TABLE calibration_epoch_boundaries;
```

## TESTS (CI Postgres, each inside BEGIN … ROLLBACK)
1. **operator-run row present** — feed-sanity's shipped rollback writes one; fence-a's rollback refuses with the operator-run message; under a savepoint the ledger table still exists.
2. **basis-check still applied** — on the migrated database (asserted: 0 operator-run rows, basis-check row present) it refuses naming the basis-check rollback.
3. **positive control** — A2's rollback, then basis-check's, then fence-a's (the documented order): it runs, the ledger table is gone, fence-a's `_migrations` row is gone. ★ First execution of fence-a's rollback in CI (row 99 Step 6 ran it on a scratch copy).

## JUDGEMENT CALL — PLEASE ATTACK
- **Guard (2) is beyond the plan's P9 text** (folded, disposition 1). Without it, dropping the ledger takes basis-check's widened CHECK with it while basis-check's `_migrations` row stays, so a re-apply of fence-a recreates the four-value CHECK and skips basis-check; every one of the nine rollbacks then refuses ("operator-run basis"). Fail-closed, not silent, but a broken re-apply. The guard makes the right order the only one that runs.
- The positive control takes ACCESS EXCLUSIVE locks on `closed_trades`, `active_open_positions` and `vts_open_trades` for the length of one transaction while other DB test files run in parallel; the file's own `lock_timeout = '5s'` bounds the wait.
  - **CORRECTED (Langston C-4, Step 4 r1 of P9+P8):** the bound above was backwards. `SET LOCAL lock_timeout = '5s'` bounds only THIS test's own waits; it does nothing for another session queued behind this test's ACCESS EXCLUSIVE locks, and vitest runs the ~22 DB suites in parallel against the one test database (no `fileParallelism: false`). The hold is one short transaction, so the exposure is a brief stall in a neighbouring suite, not a deadlock. **Tripwire:** if a neighbouring DB suite flakes on a lock wait or timeout, serialise this file (its own vitest project, or `fileParallelism: false` for the integration set).

---

## COMMIT 2c — Langston's commit-2 CHANGES NEEDED (msg `1581691505070841887`) — folded

| item | file | change |
|---|---|---|
| **C-1** | `server/tests/integration/b-rollback-epoch-forward-db.test.ts` | the local-test-database regex the sibling writing suites carry (`b-killswitch-window.test.ts:57-59`, `b-alert-insert-contract-db.test.ts:30`), checked BEFORE the reachability probe: a non-test or unset `DATABASE_URL` logs a refusal and the suite skips; under `CI` it throws instead, naming which arm failed (not the test database / unreachable) |
| **C-2** | `drizzle/migrations/2026-09-11-b-xstock-fee-contract-rollback.sql` | the three remaining `DROP TABLE IF EXISTS` (`:35`, `:55`, `:63`) are `pg_temp.`-qualified, matching `:128` and the other eight files |
| **note** | `2026-09-15-b-price-side-8a-p3-vts-crypto-epoch-rollback.sql:101`, `2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch-rollback.sql:100` | the epoch UPDATE also sets `updated_at = now()`, as the other seven do (generator drift; not a provenance claim — `deployed_window` dates a cell, fence-a `:183`) |

Attack 1's record line, as Langston asked: **a re-run of the fee-contract rollback after a no-op first run validates nothing — it writes no epoch and no ledger row, so it is not a live-vs-ledger check.**

---

# COMMIT 2d (P8 — the boot ledger check after a deliberate fence-a rollback) — Step 4, at `53bf8782e` + CI fix `b7d811598`

## HEADER
- **Batch:** B-ROLLBACK-EPOCH-FORWARD (row 121, #1045), change-class architecture. P8 of the plan (pre-audit §5, ← A6 / C-4). Step-2 reference: `Claude Comms and Packages/Scope Files/B_ROLLBACK_EPOCH_FORWARD_PRE_AUDIT.md`.
- **Class doc set at this commit:** SCOPE ✅ (exists) · PRE_AUDIT ✅ (exists) · SYSTEM_IMPACT_MAP — content lands with P6 below (#649 entry) and the boot-check line at Step 10 · SYSTEM_MANUAL — Step 10 · BATCH_CATALOG / PHASE_HISTORY / COMPLETION_REPORT — Step 10/11.

## WHAT CHANGED (3 files)
| file | change |
|---|---|
| `server/startup/calibration-epoch-ledger-check.ts` | reads moved into `ledgerReadsFor(executor)`; reads run `allSettled`; a connection-class failure on either is rethrown first (R-2 unchanged); ONLY when the LEDGER read fails with SQLSTATE 42P01 and the live read succeeded, ask `_migrations` for `2026-12-07-b-epoch-parity-fence-a.sql`: absent ⇒ log only, new outcome `ledger-rolled-back`, no alert; present or the read fails ⇒ blind as before with the reason appended |
| `server/tests/unit/b-rollback-epoch-forward-boot-check.test.ts` (new) | 9 cases, below |
| `server/tests/integration/b-rollback-epoch-forward-db.test.ts` | the SQLSTATE proof on a real dropped table, and the check run end to end over the shipped query text |
| `scripts/db-helper-retire/surface-baseline.json` (CI fix `b7d811598`) | the DB test's third `DATABASE_URL` mention registered (the C-1 guard added it) |

## THE HUNK (the decision)
```ts
const [ledgerRes, liveRes] = await Promise.allSettled([deps.readLedger(), deps.readLive()]);
for (const r of [ledgerRes, liveRes]) {
  if (r.status === 'rejected' && (await isRetryable(r.reason))) throw r.reason;   // R-2 first
}
if (ledgerRes.status === 'rejected' || liveRes.status === 'rejected') {
  ...
  if (ledgerRes.status === 'rejected' && liveRes.status === 'fulfilled' && sqlStateOf(ledgerRes.reason) === '42P01') {
    let applied: boolean | null = null;
    try { applied = await (deps.readFenceAApplied ?? defaultReadFenceAApplied)(); }
    catch (fenceErr) { if (await isRetryable(fenceErr)) throw fenceErr; error += `; and the _migrations read ... failed: ...`; }
    if (applied === false) { console.log('... fence-a was rolled back on purpose ...'); return { status: 'ledger-rolled-back' }; }
    if (applied === true) error += `; ... is still recorded in _migrations, so the table was not removed by its rollback`;
  }
  // blind path unchanged: warn + raiseAlert(LEDGER_BLIND_DEDUPE_KEY)
}
```
`sqlStateOf` reads the thrown error's own `code` (five chars `[0-9A-Z]`). drizzle-orm 0.39.1's node-postgres session passes the pg rejection through unwrapped; `db-pool-instrument` rethrows it as is — **proved, not assumed: the DB test drives drizzle over the open transaction's client against a dropped table and asserts `code === '42P01'`.**

## TESTS
**Unit (9):** fence-a not recorded ⇒ rolled-back, no alert · still recorded ⇒ blind, body says so · `_migrations` read fails ⇒ blind with both errors · connection-class on that read ⇒ rethrown · 42P01 on the LIVE read ⇒ blind, `_migrations` not asked · 42P01 on ledger while live ALSO fails ⇒ blind · other SQLSTATE ⇒ blind, not asked · connection-class on either read rethrown before any 42P01 reading · `sqlStateOf` shape.
**DB (CI Postgres, BEGIN … ROLLBACK):** documented rollback order ⇒ `ledger-rolled-back`; table dropped by hand with fence-a still recorded ⇒ `blind`; intact database ⇒ `reconciled` (positive control).

## JUDGEMENT CALLS — PLEASE ATTACK
- **The rolled-back outcome raises NO alert, only a log line.** The rollback is a deliberate operator act already journalled by the rollback file; the boot check says plainly it is "not a clean result" and that there is nothing to compare until fence-a is re-applied. A stale blind alert would be the wrong record of a deliberate act.
- **Only the ledger read's 42P01 is interpreted** — that query names one relation, so the code cannot mean anything else; the live read names `module_constants`, whose absence stays blind.

---

# COMMIT 2e (P6 — dt-deploy refuses a deploy that would leave an applied migration behind) — Step 4, at `eec6f0845` (merged `06bc3c5e5`)

## HEADER
- **Batch:** B-ROLLBACK-EPOCH-FORWARD (row 121, #1045), change-class architecture. P6 of the plan (pre-audit §5, folded per Step-2 ruling `1581611148019765260`). Step-2 reference: the pre-audit path above.
- **Class doc set at this commit:** SYSTEM_IMPACT_MAP ✅ (#649 dt-deploy entry gains the migration-check paragraph) · the rest as above.
- **NOT INSTALLED.** dt-deploy does not install itself (#1004); hand install with a sha256 match to this blob only when the R2'' deploy hold allows. Sandbox blob sha256 `9d59257d068bfc9ef19b1409ea5de2a0fc9a274758302b932298726579cfdfba`.

## WHAT CHANGED (6 files, +314 / −7)
| file | change |
|---|---|
| `scripts/dt-deploy.sh` (+163) | the migration check, placed after the dirty-tree refusal (exit 3) and before the in-window NOTICE and the reset |
| `scripts/dt-deploy-allowed-orphans.txt` (new) | the two applied migrations deliberately in no manifest: `2026-04-29-b67-1-restore-shadow-flag.sql`, `2026-05-19-b-new-35-phase1-dedup-xstock-spot-rev6.sql`; read at the BRANCH head (fixable by a commit, no deploy) |
| `scripts/test-dt-deploy-windows.py` (+130) | MANIFEST/orphan fixtures, a fake dt-sql (stdin; BUSY / rc / applied / epoch knobs), the MIG cases; line endings normalized to LF |
| `scripts/db-helper-retire/surface-baseline.json`, `typed-exclusions.json` | dt-deploy.sh registered `governed_dt_sql_consumer`, dt_sql 13; harness dt_sql 2 → 12 (the fake's own mentions) |
| `1-system-manual/SYSTEM_IMPACT_MAP.md` (+1) | the migration-check paragraph |

## THE LOAD-BEARING HUNKS
**Exit 7 vs exit 8 — finding vs instrument:**
```bash
TARGET_MANIFEST=$(git show "$SHA:drizzle/migrations/MANIFEST.txt") \
  || mig_refuse 8 "drizzle/migrations/MANIFEST.txt cannot be read at the target $SHA ..."
ORPHAN_TEXT=$(git show "$BRANCH:$ORPHAN_LIST_PATH") || mig_refuse 8 "the orphan list ... cannot be read at $BRANCH ..."
```
**dt-sql: BUSY only is retried (3 attempts); every other exit is single-attempt and named:**
```bash
if [ "$rc" -eq 5 ] && [ "$attempt" -lt 3 ]; then attempt=$((attempt + 1)); sleep "$DT_SQL_BUSY_WAIT_S"; continue; fi
...
case "$rc" in 5) ... BUSY on all 3 attempts ;; 4) ... LOCKED ... EVERY deploy refuses until it is unlocked ;;
  3) ... address may be banned. Do NOT retry ;; 6) ... TLS check ;; 1) ... query failed ;; 2) ... refused before any login ;; *) ... ;; esac
```
**One read, good-shape guard (one `L` line, ≥1 `M` line, nothing else):**
```bash
APPLIED_OUT=$(dtsql_read "select 'L ' || coalesce(to_regclass('public.calibration_epoch_boundaries')::text, '-') union all select 'M ' || name from _migrations") || exit $?
grep -qvE "^(L [A-Za-z0-9_.-]+|M $MIG_NAME_RE)\$" <<< "$APPLIED_OUT" && mig_refuse 8 "... a line of an unexpected shape ..."
[ "$(printf '%s\n' "$APPLIED_OUT" | grep -cE '^L ' || true)" = 1 ] || mig_refuse 8 "... did not report the epoch ledger exactly once ..."
[ -n "$APPLIED_NAMES" ] || mig_refuse 8 "the database reports no applied migration at all ..."
UNMATCHED=$(LC_ALL=C comm -23 <(applied | sort -u) <(target + orphans | sort -u))
```
**The override — every unmatched named, every name unmatched, refused without the ledger, refused for an epoch mover:**
```bash
[ ${#ALLOW_UNMATCHED[@]} -gt 0 ] || mig_refuse 7 "... Run each one's rollback file first, or name each with --allow-unmatched <name> plus --reason ..."
for A in ...; do grep -qxF -- "$A" <<< "$UNMATCHED" || mig_refuse 7 "an --allow-unmatched name ... is not one of the unmatched ..."; done
while read -r U; do ... [ -n "$_COVERED" ] || mig_refuse 7 "unmatched migration $U is not named by --allow-unmatched ..."; done
[ "$LEDGER" != "-" ] || mig_refuse 7 "the calibration epoch ledger does not exist ... Run their rollback files instead of overriding."
EPOCH_OUT=$(dtsql_read "select 'C' union all select distinct 'E ' || migration_file from calibration_epoch_boundaries where migration_file is not null") || exit $?
# marker 'C' exactly once, shape-checked; any 'E <name>' match on an allowed name => mig_refuse 7 "... moved a calibration epoch ... cannot be overridden"
```
Recorded: `migration_check=pass|overridden`, `allowed_unmatched=`, `allowed_unmatched_reason=`; an override is journalled at `user.notice`; each unmatched name is printed with its rollback file at the branch head (`-rollback.sql` or `.rollback.sql`, else "none").

## PROOF
- Linux harness on the exact staged blobs (Helsinki sandbox, removed after): **87 passed, 0 failed**. Mutation: every `mig_refuse 7` → `true` gives **79 passed, 8 failed**, so the exit-7 cases discriminate.
- `node scripts/db-helper-retire/validate.mjs` rc 0; `validator.test.mjs` 30/30; `dt-deploy-actor-parity.test.ts` 12/12.
- CI: cited in the dispatch (run whose head contains `eec6f0845`, per job).

## JUDGEMENT CALLS — PLEASE ATTACK
1. **The insertion point.** After exit 3 (dirty tree), before the in-window NOTICE and the reset: a refusal touches nothing and wakes nobody (the C-13 rule). The target manifest is read at `$SHA` after the fetch, not from the worktree (which holds the code being LEFT).
2. **BUSY-only retry.** dt-sql runs one call at a time and never queues; LOCKED (4) and banned (3) must never be retried — a retry on 3 risks the Supabase ban (#1259).
3. **Override refused when the ledger table is absent.** Without the ledger the set of epoch-moving migrations cannot be known, so the override is refused rather than guessed. Cost: after a fence-a rollback, every unmatched migration must be rolled back, never overridden.
4. **The orphan list is read at the branch head, not the target** — so a newly found orphan is fixed by a commit, without needing to deploy that commit first.

## COMMIT 2f — Langston's P9+P8 CHANGES NEEDED (msg `1581715201005453433`) — folded

- **C-1 (P9 guard 1 widened):** `2026-12-07-b-epoch-parity-fence-a-rollback.sql` now refuses on ANY row with `deployed_at_basis IN ('runner', 'runner-unstamped', 'operator-run')` — the three bases fence-a's frozen back-fill (fence-a :319-339, which writes only `provenance-unknown-pre-ledger` and `_migrations.applied_at`) can never reproduce. `runner`/`runner-unstamped` are what a later epoch-moving migration stamps (`scripts/db-migrate-session.ts:9-10,:52`). Census at the ref: the only forward migration that inserts ledger rows is fence-a's own back-fill (two INSERTs); the nine that write `operator-run` are rollbacks. So the migrated CI database holds back-filled rows only and the positive control is undisturbed. New DB cases: one per runner basis (a synthesized `bump` on an existing cell, sha present for `runner`, absent for `runner-unstamped`), each asserting the refusal and that the table survives.
- **C-2 (third guard, my call: code, not a sentence):** refuses while `2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql` is still in `_migrations`, naming A2's rollback. The header's prose order is now enforced. New DB case: basis-check rollback run first (so guard 2 passes), A2 still recorded ⇒ refusal, table survives.
- **C-3 (discharge stated):** both headers (fence-a rollback item 1; basis-check rollback) and both RAISE messages now say the full sequence: export the rows (the `dt-sql --csv` line), keep the export, **delete the exported rows by hand** (the `delete` line given), re-run. The fence-a header also says a re-apply will not bring them back. The basis-check header says the boot ledger check will raise its blind alert per cell that loses its row.
- **C-4:** corrected under the judgement call above (text only).
- **N-1 (folded into code now, optional):** the `ledger-rolled-back` log line in `server/startup/calibration-epoch-ledger-check.ts` now reads "table absent and fence-a not recorded: rolled back, or never applied on this database, e.g. a dump restored from before it", and keeps "Not a clean result". The doc comment names both readings. No unit test asserted the old string (`git grep` of the tests: no hit).
- **N-2:** carried to Step 10 (the System Impact Map / System Manual line: "fence-proven, never run live").
- **Local proof:** boot-check unit tests 9/9; tsc baseline 313 = 313. The DB suite skips locally (no database) and runs in CI.

## COMMIT 2g — Langston's Step-4 r2 CHANGES NEEDED (msg `1581726057088946270`) — folded at `44ed2b41f`

- **C-5 (basis-check rollback header):** the C-3 text named the boot check's BLIND alert, which this file cannot raise (it swaps one CHECK, never drops the table, so the `42P01` branch is unreachable). Now names the DRIFT alert ("Calibration-epoch ledger does not reconcile to live settings", key `calibration-epoch-ledger-drift`): ONE alert listing every break, not one per cell. Warns that the new row is suppressed while any unresolved row holds that key, and that a hand-moved epoch (the usual reason to be here) raises exactly that key, so a missing alert is not a clean deletion. Recovery points at the route the alert itself names (a writer-unrecovered ledger row through a reviewed migration); lowering the epoch is forbidden (ADJUSTMENT_FRAMEWORK rule 9). Comment only.
- **C-6:** `2026-12-13-b-epoch-ledger-basis-check.sql:1` cited `#1262`; now `#1045`.
- **Folded (basis binding):** new DB case `protects exactly the admitted bases minus the two fence-a's back-fill writes` reads the live CHECK definition (`pg_get_constraintdef`), parses the fence-a rollback guard's `IN (...)` list from the shipped file (one match in the file, the guard at :48), and asserts protected == admitted − {`_migrations.applied_at`, `provenance-unknown-pre-ledger`}. A sixth basis added to the CHECK without widening the guard fails here. Plus the optional pre-insert assert in the two runner cases: zero protected-basis rows before the insert.
- **Migration checksum:** `scripts/db-migrate.ts:69` stores a checksum column and nothing compares it, so the comment edits to applied migrations break no runner.
- **Local proof:** tsc baseline 313 = 313. DB suite skips locally and runs in CI.

## COMMIT 2h — Langston's P6 Step-4 PROCEED with two folds before install (msg `1581748082440405104`) — folded

- **Header line (judgement call 3, cost live now):** `scripts/dt-deploy.sh` MIG block header now says that until fence-a is applied there is no override at all (true on staging 2026-12-13: `L -`, the ledger table does not exist), so every unmatched migration goes through its rollback file first, and the orphan-list epoch check cannot run.
- **F-1 (a), the orphan list as a second door:** the epoch-ledger read (`select 'C' union all select distinct 'E ' || migration_file ...`) moved out of the override branch. It now runs on EVERY deploy where `LEDGER != '-'`, right after the applied read, with the same two shape guards (exit 8). Any orphan-list name that appears as an `E` line refuses with exit 7 ("orphan-list name X moved a calibration epoch ... Remove it from the orphan list by a reviewed commit and run its rollback file"), whether or not that orphan is applied. The override path reuses `EPOCH_OUT` (no second read) and carries a belt: an empty `EPOCH_OUT` there refuses with exit 8, so the override can never pass on a read that did not happen. Cost: one extra dt-sql call per deploy once fence-a lands; zero today.
- **F-1 (b) as well, as a belt:** `scripts/dt-deploy-allowed-orphans.txt` header now says a name may never be added for a migration that moved a calibration epoch, to check `calibration_epoch_boundaries.migration_file` first, and that dt-deploy refuses (exit 7) any listed name the ledger holds.
- **Ledger count unchanged:** the new comments avoid naming the database tool, so `surface-baseline.json` stays at dt_sql 13 (validator test passes locally).
- **F-2:** the basis-binding DB case now binds ALL matches (`matchAll` over the fence-a rollback body) and asserts exactly one basis guard before parsing it, so a second guard added later cannot pass the test vacuously.
- **Harness (`scripts/test-dt-deploy-windows.py`):** 87 → 93. The default pass now asserts TWO reads (ledger present). New: no-ledger pass makes ONE read; orphan in the ledger refuses (exit 7), also when that orphan is applied; a ledger naming a non-orphan does not refuse; a bad-shape epoch read with no override exits 8.
- **Proof:** Linux harness on the exact staged blobs (Helsinki sandbox, removed after): **93 passed, 0 failed**. Mutations: the orphan refusal → `:` gives **91 passed, 2 failed**; the unconditional read → `if false` gives **82 passed, 11 failed**. tsc baseline 313 = 313. DB suite skips locally and runs in CI.
- **New blob sha256 for the eventual hand install (#1004):** `7edd35d4258ff7b6d3bd69653963e3c6d1398aaa407b93c3ee2a2aa10ceb2a89` (the `9d59257d…` you measured is superseded). Install still waits for the deploy hold.
- **Nit (`--reason` under `LC_ALL=C` refuses an em-dash, message does not say ASCII):** left as you ruled, no action.
- **Langston CONFIRMED both folds** (msg `1581758226217701587`): blob `7edd35d4…2a89` re-derived at the ref, 93/0 and both mutations reproduced in his own sandbox, staging `to_regclass('public.calibration_epoch_boundaries')` = ABSENT at 19:47Z 12-13. P6 cleared for the #1004 hand install when the deploy hold lifts.
- **CARRIED residual (his, not blocking):** with no ledger the orphan-list names are unioned into the allowed side unchecked; both listed names (`2026-04-29-b67-1-restore-shadow-flag.sql`, the B-NEW-35 xStock OHLC dedup) pre-date the ledger and are not epoch-movers. **The first deploy after fence-a applies is the first time the orphan list is ever checked against a real ledger: re-check the list at that boundary** (Step 7 item for whichever deploy carries fence-a).
