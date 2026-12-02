# B-SYMBOL-CLASS-IDENTITY — Step 4 change list (sprint row 19, `#1024`)

Owner CC-A (OLD Claude). Reviewer Langston. Graded ref: `origin/migration/aws-supabase` at the P17 push. P17 was committed as `e87be484b` and rebased on push to `3de722b02`; each dispatch states its ref.

## THE THREE HEADER FIELDS

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope line 3, verbatim).

**(ii) THE `architecture` DOC SET, ROW BY ROW** (the `workflow-10-governance` class matrix):

| document | state at this ref |
|---|---|
| batch `SCOPE` | **present**: `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` (r2) |
| batch `PRE_AUDIT` | **present**: `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` (your PROCEED + six conditions, Discord `1577448966398943294`) |
| `COMPLETION_REPORT` | **absent**: Step 11 |
| `BATCH_CATALOG.md` | **absent**: Step 10 (0 lines name the batch; the same grep finds it in 4 other docs, so the zero is a reading) |
| `PHASE_HISTORY.md` | **absent**: Step 10 |
| `SYSTEM_MANUAL.md` | **absent**: Step 10, REQUIRED. Pre-audit §3 names `:12330-12336` and `:12657` |
| `SYSTEM_IMPACT_MAP.md` | **partial**: 1 line (the pre-audit pointer). Content update owed at Step 10, REQUIRED |
| `CHANGES_AND_FIXES.md` | judged at Step 10 |
| `RUNNING_ISSUES.md` | **touched**: `#1024` (the batch), `#1268` (P9 finding, with Kyle via PM) |
| `DELETED_COMPONENTS_LOG.md` | **present**: 8 lines (P6b, P7, P8, P9, P10 deletions); the P4 fence-allowance deletion is not a component |
| `POST_AUDIT_ROADMAP.md` | judged N/A: no roadmap item moves |
| `ADJUSTMENT_FRAMEWORK.md` | judged N/A: no dial, threshold or calibration surface changes |
| `PHASE_19_PLAN.md` | N/A: no row there (not a `P19-*` batch) |
| `SPRINT_TO_LIVE_PLAN.md` row 19 | **present**: 6 lines incl. the P12 follow-up placement; close-out line at Step 10 |
| shared + own MEMORY, Langston's MEMORY | Step 10 |
| own task list | Step 10 |

**(iii) STEP-2 REFERENCE:** `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` at `8af83cccd`.

## THE COMMITS (21, all on the review branch, every subject starts with the batch id)

Each commit message is the per-piece record: what changed, the declared behaviour changes, the tests, the mutation proof. This list does not restate them; it groups them into five review gates of one question each (your 900 s ceiling) and names the judgement calls to attack.

| gate | pieces | commits | the one question |
|---|---|---|---|
| **G1** | P15, P15b, P15c, P15d, P17 | `e9a6dadf9` `c5492cb73` `e8d4d2c60` `d376abf5d` `3de722b02` | Is the open-position key (OBJ-5/OBJ-6) correct and safe to migrate, and do the gate and holder agree with it? |
| **G2** | P1, P3, P3 fix, P2(a), P4 | `b2ac966df` `0d00dd4b9` `b0fc59ff5` `ae765a1ce` `72b2a9fef` | Is the active path stamp-only, with no ticker-derived class left, and is the fee leaf right? (OBJ-2, OBJ-2b) |
| **G3** | P6a, P6b, P7, P8 | `b6c93ab44` `d3935c422` `2811e64ef` `c5140ed6a` | Are the price caches, the MCE context and the regime-phase / micro-execution stores keyed per instrument, and are the deletions safe? (OBJ-3) |
| **G4** | P9, P10 | `2e01fd0e7` `99c1c5fe7` | Are the volume, FX5, cost-cache and feed-health reads per instrument, and are the crypto-only refusals right? (OBJ-3) |
| **G5** | P11, P12, P13, P2(b), P16 | `c2ce25dfc` `41fd2d1d6` `cf147be17` `204bd5d0c` `e24076a42` | Are the alert keys, the cutover read, the feed intent (OBJ-4) and the hand-key fence right, and is the Step-7 plan sufficient? |

Your Step-2 conditions, and where each is met:
1. **P5 needs no work, cite #300(b):** no P5 commit. P14 (the close-side record lookup) also needed no code: `storage.ts:4176` already filters on `assetClass` (stated in `e9a6dadf9`).
2. **P4 converted last and keeps its throw:** `72b2a9fef` is the last code piece before P17 (P17 is a gate fold-in, not a resolver). `feePercentFor` validates with `asValidAssetClass` and throws on an invalid stamp.
3. **P12 is a cutover read plus a both-shape reader:** `41fd2d1d6` (read-only script) + `c2ce25dfc` (`matchPriceSkipKey` reads classed and legacy). Dropping the legacy arm is placed in plan row 19 and `#1024`.
4. **P11: all four readers in one commit, `|` escaped:** `c2ce25dfc`, with the negative control in the test.
5. **Micro-execution after P6, per-symbol guard; regime-phase hydrate:** `c5140ed6a` (after `d3935c422`).
6. **One deploy, after row 18 closes and P10 is released; OBJ-6 never ahead of OBJ-3:** nothing deployed. The Step-7 plan (`e24076a42`) carries the five deploy gates.

---

## G1 — THE OPEN-POSITION KEY (OBJ-5, OBJ-6)

### NEW `drizzle/migrations/2026-12-02-b-symbol-class-identity-open-positions-key.sql` (forward, in MANIFEST)
```sql
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $guard$  -- refuses unless the non-primary unique set is EXACTLY {unique_symbol_mode} = UNIQUE (symbol, mode)
            -- AND asset_class is NOT NULL (a nullable column in a UNIQUE rule lets NULLs duplicate)
  ... SELECT array_agg(ic.relname ORDER BY ic.relname) INTO uniq FROM pg_index i JOIN pg_class ic ...
      WHERE i.indrelid = 'public.active_open_positions'::regclass AND i.indisunique AND NOT i.indisprimary;
  IF uniq IS DISTINCT FROM ARRAY['unique_symbol_mode'] THEN RAISE EXCEPTION ...
  ... pg_get_constraintdef(...) IS DISTINCT FROM 'UNIQUE (symbol, mode)' -> RAISE
  ... attnotnull of asset_class IS DISTINCT FROM true -> RAISE   (variable `class_not_null`, P15c)
END $guard$;
ALTER TABLE active_open_positions DROP CONSTRAINT unique_symbol_mode;
ALTER TABLE active_open_positions ADD CONSTRAINT unique_symbol_class_mode UNIQUE (symbol, asset_class, mode);
DO $check$  -- post-check: the set is exactly {unique_symbol_class_mode} = UNIQUE (symbol, asset_class, mode)
COMMIT;
```
No data change: the new rule is strictly weaker, so every row that satisfied `(symbol, mode)` satisfies the new one. Staging measured by `dt-sql` 2026-12-02: pkey + `unique_symbol_mode` only. **P15c:** the guard first declared a variable named `notnull`, a Postgres keyword. CI run 46809090518 failed at "Apply database migrations" on it. Renamed to `class_not_null`. Proof on staging by `dt-sql` (the read-only `$guard$` block only): the old block reproduces CI's exact syntax error; the fixed block returns `DO`, rc=0, and staging's catalog passes the guard.

### NEW rollback `...-open-positions-key-rollback.sql` (tracked, NOT in MANIFEST)
Run code first. It refuses while any `(symbol, mode)` pair holds two classes, never deletes a position, and removes its `_migrations` row.

### MODIFIED `server/storage.ts` — `createActiveOpenPosition` catch (P15)
```ts
// BEFORE
if (error?.code === '23505' || error?.message?.includes('unique_symbol_mode') || error?.message?.includes('duplicate key')) {
  const existing = await db.select().from(activeOpenPositions)
    .where(and(eq(activeOpenPositions.symbol, canonicalSymbol), eq(activeOpenPositions.mode, mode)));
// AFTER
const onOpenKey = error?.constraint === 'unique_symbol_class_mode'
  || (typeof error?.message === 'string' && error.message.includes('unique_symbol_class_mode'));
if (error?.code === '23505' && onOpenKey) {
  const existing = await db.select().from(activeOpenPositions)
    .where(and(
      eq(activeOpenPositions.symbol, canonicalSymbol),
      eq(activeOpenPositions.assetClass, normalizedPosition.assetClass),
      eq(activeOpenPositions.mode, mode),
    ))
    .orderBy(asc(activeOpenPositions.openedAt), asc(activeOpenPositions.id));
```

### MODIFIED `server/storage.ts` — `hasActivePair` (P17)
```ts
// BEFORE
async hasActivePair(symbol: string, mode: 'live' | 'paper'): Promise<boolean> {
  ... .from(activeOpenPositions).where(eq(activeOpenPositions.symbol, normalizedSymbol)).limit(1);
  ... .from(trades).where(and(eq(trades.symbol, normalizedSymbol), eq(trades.status, "open"), eq(trades.mode, mode)))
// AFTER
async hasActivePair(symbol: string, assetClass: AssetClass, mode: 'live' | 'paper'): Promise<boolean> {
  ... .from(activeOpenPositions).where(and(
        eq(activeOpenPositions.symbol, normalizedSymbol),
        eq(activeOpenPositions.assetClass, assetClass),
        eq(activeOpenPositions.mode, mode),
      )).limit(1);
  ... .from(trades).where(and(eq(trades.symbol, normalizedSymbol), eq(trades.assetClass, assetClass),
                              eq(trades.status, "open"), eq(trades.mode, mode)))
```

### MODIFIED `server/core/rtb/ready_to_buy_service.ts` ~2295 (P17)
```ts
// BEFORE
const hasActivePosition = await storage.hasActivePair(normalizedSymbol, input.mode);
_holdingStrategy = _open.find(p => p.symbol === normalizedSymbol)?.strategyName ?? null;
// AFTER
const hasActivePosition = await storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode);
_holdingStrategy = _open.find(p => p.symbol === normalizedSymbol && p.assetClass === resolvedAssetClass && p.mode === input.mode)?.strategyName ?? null;
```
`resolvedAssetClass` is the validated stamp from P3, a few lines above. Nothing re-derives it from the ticker.

### `shared/schema.ts`
The declared rule is `unique_symbol_class_mode` on `(symbol, assetClass, mode)`.

### TESTS
- Unit `b-symbol-class-identity-p15-open-key.test.ts`, K-1 to K-8.
- Open-mode tests M-4 and M-5 move to the new key. M-6 is unchanged: it pins the 2026-11-05 migration, which is immutable.
- Unit `b-symbol-class-identity-duplicate-gate.test.ts`, F-1 to F-3:
  - an extractor positive control;
  - five mutation controls, each removed filter caught by name.
- Integration `b-symbol-class-identity-open-key-db.test.ts`, which runs on the CI Postgres built from MANIFEST by `db:migrate`:
  - D-1: exactly one unique rule.
  - D-2: a coin and an xStock on one ticker both open.
  - D-3: a second open of each class is refused and handed its own class's winner, using the real pg error object.
  - D-4: one slot per mode.
  - D-5: `hasActivePair` answers by class and by mode.
- **P15d:** the integration test is registered with the connection-marker register (`surface-baseline.json`, `typed-exclusions.json`). Without that, the validator failed CI.

### G1 JUDGEMENT CALLS TO ATTACK
1. **Primary-key 23505 now re-throws.** The old bare `duplicate key` arm treated any unique violation as a lost race. Is re-throwing right on the open path? It surfaces as an open failure rather than a silent `created=false`.
2. **`error.constraint` first, message as fallback.** D-3 proves the real pg error, through drizzle-orm ^0.39.1 and pg ^8.13.1, reaches the duplicate path. **It does NOT show which arm matched**: either arm alone would pass D-3. Should the fallback go, with D-3 tightened to assert on `error.constraint`, or stay?
3. **Winner order `openedAt, id`.** The unique rule makes two rows impossible, so the order only matters on a malformed database. Keep it or drop it?
4. **OBJ-6 wording.** The scope says the migration and rollback are "both committed and in the MANIFEST". Both are committed, but only the forward file is in MANIFEST, because `MANIFEST.txt:17` forbids rollback entries. Unit K-6 pins this.
5. **P17 is folded in (disposition 1, OBJ-5), including the added MODE filter on the paper branch.** That branch used to read every mode's rows, so a paper check could be refused by a live row. Adding the mode filter is a behaviour change beyond the class. It matches the database key, and nothing in scope asked for it. Accept, or split it out?
6. **The trades-table branch now filters on class.** The `trades.asset_class` column default is unchanged; `B-CLOSE-WRITER-COSTS` dropped it, and every writer states the class.
7. **Database-map snapshots** still name `unique_symbol_mode`. They are generated from the live catalog at a named ref, so they are regenerated after deploy (Step 7 plan), not edited by hand.
8. **The migrate-to-restart gap.** For about a second, old code runs on the new, weaker rule. The Step-7 plan check C-4 looks for a cross-class pair opened in that window rather than assuming none was.

---

## G2 to G5

The hunks for each gate are inlined in that gate's own dispatch, and this file is extended at the same time, so the record and the dispatch never differ. The judgement calls are fixed now, before the gates run:

**G2:**
- The key module lives at `server/markets/asset-symbol-key.ts`, not `shared/`, which departs from the plan.
- `isValidAssetClass` is now an own-property test (folded in).
- The `routes.ts` P/L display treats rows as crypto_spot for display only.
- P4: the class is required on both order requests, and the leaf keeps its throw.
- The P3 close path refuses through `_refuseUnresolvedRecord` before the fill.

**G3:**
- `restRateLimiter` stays keyed by ticker, by choice.
- `restEligible` is deleted.
- P6b declares 7 behaviour changes.
- Deleted: the MCE bare accessors and the hand inverse.
- The regime-phase hydrate drops bare keys and logs `KEY_MIGRATION`.
- Micro-execution `KEY_REFUSED` is counted.
- The `watchlist_pairs` table gets a single-class verdict.

**G4:**
- The volume refusal answers `0` / `'Very Low'`.
- The MTF block is crypto-only.
- The cost cache is crypto_spot-only, with a refusal counter.
- Feed-health grading uses `ClassedSymbolFreshness`.

**G5:**
- The alert-key builder never throws and falls back to a loud, counted, unclassed key.
- POSITION-CLOSED resolution: a classed row whose instrument is gone resolves.
- The P12 legacy arm lasts for one deploy cycle.
- OBJ-4 is met by refusal on a single-class feed, not by a per-class map.
- P13 refuses rather than throws.
- The P2(b) allowlist.
- Four files outside the census already carry the class and are not fenced: `factor-replay-core :85`, `ohlc-frame-skip-tracker :196/:222/:242`, `ticker-batch-writer :114`.
- Is the P16 Step-7 plan sufficient?
