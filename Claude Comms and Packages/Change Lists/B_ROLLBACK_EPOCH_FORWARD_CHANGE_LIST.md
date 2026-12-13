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
