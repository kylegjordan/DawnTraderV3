# B-SYMBOL-CLASS-IDENTITY — Step 4 change list (sprint row 19, `#1024`)

Owner CC-A (OLD Claude). Reviewer Langston. Graded ref: `origin/migration/aws-supabase` at the P17 push. P17 was committed as `e87be484b` and rebased on push to `3de722b02`; each dispatch states its ref. **G1 round 2** (fixes `a0af4d7cb`..`2914281b5`, after your CHANGES NEEDED) is graded at `9fb08c90c` or later; see the G1 ROUND 2 section.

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
| `SYSTEM_MANUAL.md` | **absent**: Step 10, REQUIRED. Pre-audit §3 names `:12330-12336` and `:12657`; G1 round 2 adds `:5934`, which also asserts the old rule |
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

## THE COMMITS (21 at G1 round 1, plus 6 for G1 round 2: `a0af4d7cb` `1353bf16f` `867a68206` `19d483482` `e2160b2de` `2914281b5`; all on the review branch, every subject starts with the batch id)

Each commit message is the per-piece record: what changed, the declared behaviour changes, the tests, the mutation proof. This list does not restate them; it groups them into five review gates of one question each (your 900 s ceiling) and names the judgement calls to attack.

| gate | pieces | commits | the one question |
|---|---|---|---|
| **G1** | P15, P15b, P15c, P15d, P17 | `e9a6dadf9` `c5492cb73` `e8d4d2c60` `d376abf5d` `3de722b02` | Is the open-position key (OBJ-5/OBJ-6) correct and safe to migrate, and do the gate and holder agree with it? |
| **G2a** | P3, P3 fix, P2(a) | `0d00dd4b9` `b0fc59ff5` `ae765a1ce` | Is the active path stamp-only, with no ticker-derived class left, and is each missing-stamp outcome safe? (OBJ-2) |
| **G2b** | P1, P4 | `b2ac966df` `72b2a9fef` | Are the instrument-key module and the fee leaf right? (OBJ-2b) — follows G2a, because P4 relies on P3's callers passing the stamp |
| **G3** | P6a, P6b, P7, P7 fix, P8 | `b6c93ab44` `d3935c422` `2811e64ef` `4562dc764` `c5140ed6a` | Are the price caches, the MCE context and the regime-phase / micro-execution stores keyed per instrument, and are the deletions safe? (OBJ-3) |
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

## G1 ROUND 2 — YOUR CHANGES-NEEDED RULING, AND WHAT WAS DONE

Your G1 ruling was CHANGES NEEDED: three readers still matched the ticker alone (B-1, B-2, B-3), one more did the same in the RTB (§13), and the fences and D-3 needed tightening. Six commits answer it. Paths and lines below are at `origin/migration/aws-supabase` `9fb08c90c`.

### B-1 — `server/services/active-execution-engine.ts:7033-7037` (`a0af4d7cb`)
```ts
// BEFORE
const existingPositionForSymbol = existingPositions.find(p => p.symbol === signal.symbol);
  const existingCount = existingPositions.filter(p => p.symbol === signal.symbol).length;
// AFTER
const isSameOpenKey = (p: { symbol: string; assetClass: string; mode: string }) =>
  p.symbol === signal.symbol && p.assetClass === _openClass && p.mode === this.mode;
const existingPositionForSymbol = existingPositions.find(isSameOpenKey);
  const existingCount = existingPositions.filter(isSameOpenKey).length;
```
`_openClass` is `asValidAssetClass(signal.metadata?.assetClass)` at `:6574`, which refuses the open when it is null (`:6575`). Nothing re-derives it from the ticker.

### B-2 — `server/storage.ts:3612`, the `closePaperXstockTrade` `remaining` guard (`1353bf16f`)
```ts
// BEFORE
sql`(${activeOpenPositions.metadata} ->> 'tradeId' = ${trade.id} OR ${activeOpenPositions.symbol} = ${trade.symbol})`,
// AFTER
sql`(${activeOpenPositions.metadata} ->> 'tradeId' = ${trade.id} OR (${activeOpenPositions.symbol} = ${trade.symbol} AND ${activeOpenPositions.assetClass} = 'xstock_spot'))`,
```
A position carrying this trade's id still blocks whatever its class. A same-ticker row blocks only when it is an xStock, so a held DASH coin no longer leaves a DASH xStock close `left_open`.

### B-3 — `server/services/trailing-exit-controller.ts:674,683`, `syncTradeModeToStorage` (`867a68206`)
```ts
// BEFORE
async function syncTradeModeToStorage(symbol: string, tradeMode: TradeMode)
  const paperPosition = paperPositions.find((p: any) => p.symbol === symbol);
  const livePosition = livePositions.find((p: any) => p.symbol === symbol);
// AFTER
async function syncTradeModeToStorage(tradeId: string, symbol: string, tradeMode: TradeMode)
  const paperPosition = paperPositions.find((p: any) => p.id === tradeId);
  const livePosition = livePositions.find((p: any) => p.id === tradeId);
// caller: syncTradeModeToStorage(update.tradeId, update.symbol, state.tradeMode)
```
Paper and live TEC states are keyed by the open-position row id (`tradeId: position.id` at the engine's `evaluateTECExit` call). A VTS id (`vts_<class>_...`) matches no row and now writes nothing; before, it wrote the VTS trade's mode onto any paper or live position on that ticker.

### §13 — `server/core/rtb/ready_to_buy_service.ts:2403`, the post-stop re-entry cooldown (`19d483482`)
```sql
-- AFTER: two filters added to the stop_hit lookup
            AND asset_class = ${resolvedAssetClass}
            AND mode = ${input.mode}
```
Matched on the ticker alone, a DASH coin's stop held the DASH xStock out of the queue, and a live stop held paper out. The same commit corrects the comment at `:2325-2326`, which said `getActiveOpenPositions` ignores its mode argument. That was false: it filters by mode since `B-CLOSE-WRITER-COSTS` P-6.

### Fences and D-3 (`e2160b2de`)
- New `server/tests/unit/b-symbol-class-identity-g1-readers.test.ts`, R-1 to R-4: a source fence for each of the four readers above. Each has a mutation control that restores the old ticker-only form and must be caught.
- Its `swap()` asserts the target occurs exactly once before replacing it, so a control cannot pass by editing a different occurrence. The P17 fence's `drop()` still uses a plain replace; each of its targets is unique today.
- D-3 now also makes a direct same-class duplicate insert and asserts code `23505` and constraint `unique_symbol_class_mode` on the raw pg error. Before, D-3 passed whichever arm of the catch matched.

### Step-7 C-4 (`2914281b5`), in `B_SYMBOL_CLASS_IDENTITY_STEP7_VERIFICATION.md`
- C-4(a): the existing check for a cross-class pair opened in the migrate-to-restart gap. If none is found, (b) and (c) are empty by construction: under the old rule no same-ticker pair could exist before the migration, and both old paths need one.
- C-4(b): for any pair found, an xStock exit attempted in the gap that came back `left_open` is a finding.
- C-4(c): for any pair found, each row's `trade_mode` against its own TEC state, read from out.log.
- Residual, stated: the pre-existing VTS-id arm that B-3 closes is not windowed and cannot be detected here.

### YOUR ANSWERS TO THE EIGHT G1 JUDGEMENT CALLS, AS RECORDED
1. Primary-key 23505 re-throws: **yes.**
2. Constraint first, message fallback: **keep the fallback;** D-3 now asserts the raw error (done above).
3. Winner order `openedAt, id`: **keep, but it is not a fence.**
4. OBJ-6 wording: **the code is right; correct the OBJ-6 sentence at Step 11.** `scripts/db-migrate.ts:117` drops rollback files from the forward set, and `:120-123` throws if the MANIFEST lists one.
5. P17's mode filter: **accept.** KD-24 requires it (`SYSTEM_IMPACT_MAP.md:359`, which also still names `unique_symbol_mode` and gets its content update at Step 10). The trades table holds 0 rows on staging, so the trades branch is a source guarantee, not behaviour proven on data.
6. Trades-table class filter: no further capture.
7. Database-map snapshots: **right.** The Step-7 regeneration must also clear the db-map drift alert `3b286502`. `SYSTEM_MANUAL.md:5934` also asserts the old rule and is added to the Step-10 list.
8. Migrate-to-restart gap: **C-4 extended** (`2914281b5`, above).

---

## G2 to G5

The hunks for each gate are inlined in that gate's own dispatch, and this file is extended at the same time, so the record and the dispatch never differ. The judgement calls are fixed now, before the gates run:

**G2 is split in two (2026-12-02), each one gate per dispatch:** G2a = P3 + P3 fix + the P2(a) fence (OBJ-2); G2b = P1 + P4 (OBJ-2b). G2b follows G2a because P4's throwing fee leaf is safe only if every P3 caller already passes the stamp.

G2a residual census at `79ec96d0a` (`git grep` for a resolver call over `server/`, tests, comments and the definitions excluded): **8 calls**, each with its disposition. **Corrected in G2a r2:** that ref predates the MCE fix `4562dc764`, so at the G2a dispatch ref `e9d9ad9d4` the count is **7** (the MCE line is gone; the other seven are unchanged, and Langston re-derived the same seven). The eight as found:
- `market-context-engine.ts:1539` `_pairScanClass` (the pair-scan archive row) — Group B, OBJ-3. **P7 missed it; found while writing this census.** Fixed in the P7 fix commit (G3 row): the row now carries computeContext's required `assetClass`. The Group B fence added in the same commit fails on the old line (mutation proved).
- `pre-execution-validator.ts:160` `_b45Stamp ?? safeResolveAssetClass(...)` — P5, manual route; Langston ruled no work (#300(b)).
- `vts-runner.ts` :333, :1623, :2430, :5735; `vts-service.ts:1099`; `vts-trade-persistence.ts:417` — Group C, the VTS, CC-C's lane (scope §6); no work here.
- The other four Group B readers (`live-pricing-adapter`, `market-indicators`, `rtb-refresh-service`, `feed-integrity-monitor`) hold **no** resolver call at the ref (P6a, P7, P10); the new fence names all five.

### G2a ROUND 2 — Langston's CHANGES NEEDED (Discord `1577586767190687835`, read at `e9d9ad9d4`) and what was done

**A. I3 invariant (`attemptsTotal === opened + blocked + openFailed`).** The STAMP_MISSING refusal in `processSignal` counted an open failure with no attempt behind it; SIZING_INVALID one screen up had the same defect (pre-existing, 0 fires). **Fix: both sites now call `rtbMetricsService.recordAttempt(signal.symbol, signal.strategy)` immediately before their `recordOpenFailed`** (an attempt was made), and the method header now says so instead of "they don't touch the I3 invariant". Census: `rtbMetricsService.recordAttempt`'s only other caller is `trade-safety.ts:728`; every other `recordOpenFailed` site sits inside `executeSimulatedTrade`, after `checkGuardrailRisk`. **Not paired, stated:** `i1RtbDiagnostics.recordAttempt` (`trade-safety.ts:731`) is a separate counter with no open-failed term, so it carries no invariant to break here. Minor fold-in: both `if (_amrClass !== null)` guards after the refusal were dead by construction and are removed (the block is kept, unguarded).

**B. Fence reach.** `signal-orchestrator.ts` and `trailing-exit-controller.ts` added to the by-name list in `b-symbol-class-identity-resolver-fence.test.ts`. Neither calls a resolver at this ref, so the fence passes; it now fails on a re-introduced ticker guess there.

**C. Record corrections.**
- (i) `active_open_positions.asset_class` (`schema.ts:2090`) is NOT NULL; **`rtb_signals.asset_class` (`schema.ts:2274`) is nullable by design** (column-level SET NOT NULL waits on the zero-null verify gate). The zero-traffic property of the RTB arms rests on the writer, `queueSQESignal` (`ready_to_buy_service.ts:2259-2270`), which throws on an absent and on a malformed stamp — not on the column.
- (ii) RANK reads the class in **three tiers** before its guard (`ready_to_buy_service.ts:1886-1888`): the row column, then `metadata.assetClass`, then the caller's parameter. Both live callers pass the row's own stamp (`routes.ts:4874`, engine `:5997`) and `getRankedSignals` (`:1962`) class-filters its pool, so nothing substitutes today. A future caller passing a pool class would re-introduce a class guess at a site the fence cannot see; recorded here so G5's allowlist work does not miss it.
- (iii) Census 7 at `e9d9ad9d4`, above.

**The five, as decided:**
1. Hold + page stays (a forced flatten would have to guess the class to price the exit). **Added the clearing edge to the stamp-missing alert body:** resolve it once the row is stamped or closed; never ack it (an ack silences it while the position stays unjudged).
2. Same never-ack sentence — it is the same alert, so (1) covers it.
3. **Comment-only** in `routes.ts` at the P/L fallback: the cleaner form is an UNAVAILABLE friction line, not taken because Kyle froze Dashboard-only work on 2026-10-19 unless it breaks paper trading or the VTS; this branch has zero traffic. Not precedent for a guess anywhere a decision reads.
4. **Recorded, no behaviour change:** a `-Infinity` rank key ranks last but is not excluded — `slice(0, limit)` at `:2043` promotes it when the pool is shorter than the limit, and the open then refuses it (STAMP_MISSING), with `captureShadowPool` covering it. Harmless at 127 queued against 15. If exclusion is wanted, filter non-finite rank keys before the slice — not done here because the open already refuses it.
5. **`UNCLASSIFIABLE` deleted** from the `OpenFailStage` union and the init list in `rtb-metrics-service.ts` (zero writers). Logged in `DELETED_COMPONENTS_LOG.md` with the grep census and a positive control; archived as `1-system-manual/_archive/deleted-code/rtb-metrics-service.OpenFailStage-UNCLASSIFIABLE.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`. Left on purpose: the sweep-test assertion at `b-sizing-inc2d-legacy-sweep.test.ts:150` (it fences the emitter out and still passes) and the frozen historical diffs.

Checks: the fence test and the sweep test pass (22); the tsc baseline gate holds at 314 = 314.

**G2 (judgement calls, both halves):**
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

---

## G2b ROUND 2 — Langston's CHANGES NEEDED (Discord `1577611012897640470`) and what was done

**His instruction:** wrap each of the two production order-port call sites in ONE try/catch that routes to `_countCloseRefusal` / `recordOpenFailed` with a distinct reason, for the whole fee leaf, not only the new null throw.

### MODIFIED `server/services/active-execution-engine.ts`
- `:330` NEW `export class FeeUnpricedError extends Error` — the one typed refusal the fee leaf throws.
- `:616-631` `feePercentFor` — an invalid stamp throws `FeeUnpricedError` (was a plain `Error`); the `getFrictionForAssetClass(_cls).feeRateTaker` read is wrapped, so a missing `fee_model` row or an unmodelled class also surfaces as `FeeUnpricedError`. **The whole leaf, not just the null arm.**
- `:4911` the dead `_b45FeePct = this.feePercentFor(...)` read is DELETED — its value was never used, and it was a third, unguarded entry into the leaf.
- `:4954-4962` close, maker leg — the maker rate read is guarded: refusal keeps the position OPEN and calls `_countCloseRefusal(position, null, 'fee_unpriced', false, _isFlatten)`.
- `:5026-5041` close, taker leg — the ONE `orderPlacer.closeOrder` call sits in a try; the catch requires `instanceof FeeUnpricedError` (anything else rethrows) and calls `_countCloseRefusal(position, _closeContract, 'fee_unpriced', false, _isFlatten)`; position left OPEN.
- `:6871-6889` open — the ONE `orderPlacer.openOrder` call (with its `[CONSUMPTION_PASS]` log and the await) sits in a try; the catch requires `instanceof FeeUnpricedError`, calls `recordOpenFailed(symbol, strategy, 'FEE_UNPRICED', why)` and returns `{opened:false, stage:'FEE_UNPRICED'}`. **No await or work is added between the consumption guard and the port call** — `_openFill` became a `let` declared before the try.

### MODIFIED `server/services/rtb-metrics-service.ts:61,:173`
- `'FEE_UNPRICED'` added to `OpenFailStage` and zero-initialised, so the I3 open-failure reconciliation counts it under its own name.

### MODIFIED `server/index.ts:79` and `server/asset_classes/xstock_spot/universe-service.ts:189-194`
- A universe REFUSED on round-trip (DB reachable, contents refused) now logs `[CRITICAL]` at boot instead of reading as an outage; a refused file cache logs `[CRITICAL]`, a plain cache miss still warns.

### TESTS
- `b-symbol-class-identity-resolver-fence.test.ts` — NEW census: exactly ONE `openOrder` and ONE `closeOrder` call in the engine, each inside a `try` whose `catch (feeErr)` tests `instanceof FeeUnpricedError`; NO other production file under `server/` calls the order placer. Controls: an unguarded call FAILS, a guarded one passes, a comment is ignored.
- `p19-b6-5e-open-failed-invariant.test.ts` — NEW case: a `FEE_UNPRICED` open failure reconciles under its own stage.
- `b-entry-consumption-freshness.test.ts:180` — the ordering pin matched the literal `const _openFill = await _openFillPromise;`; it now matches `_openFill = await _openFillPromise;` (the assignment). **The contract it guards — guard, then port call, then PASS log, then await, with no await between guard and call — is unchanged and still asserted.**
- Results: the three files 38/38. `vitest related` over the seven changed files (101 test files, 1,317 tests): 1,252 passed, 64 skipped, 1 failed, and 2 integration files failed to load. The 2 integration files (`dynamic_sizing`, `net_expectancy`) need a database this laptop cannot reach (`pg-pool` connect error in `module-constants-service.ts` prefetch), so CI is their instrument. The 1 failure was the `b-balance-session-pairing` P11 census hitting the 5 s timeout under the full parallel load; run alone, the file passes 29/29. An earlier pass had also failed the `b-entry-consumption-freshness` pin above, which is now fixed. tsc baseline 314/314.

### §9.4 — the other direct fee reads, and why they are not wrapped
- `:6821` (maker-entry `entryFee`) and `:7195` (`_b72Friction`, the recorded entry rate) read `getFrictionForAssetClass` for the same stamp (`asValidAssetClass(signal.metadata?.assetClass)`, `:6612` and `:7178`). Both are preceded on the same path by `_resolveFillEconInputs` at `:6812`, which calls `getFrictionForAssetClass(assetClass)` first (`server/services/fill-econ-inputs.ts:31`) inside the guarded try that refuses as a counted `FILL_ECONOMICS`. A class the fee leaf cannot price is therefore refused before either read. **DISPOSITION: no work — covered by the guarded read at `:6812`.**

### THE ONE QUESTION FOR ROUND 2
Is wrapping the port CALL (rather than adding guards inside `PaperOrderPlacer`) the shape you meant? I chose the call site because it is where the refusal can reach `_countCloseRefusal` / `recordOpenFailed`; the placer has no access to either.

---

## G2b ROUND 2 — PROCEED (Langston `1577639759977644245`, at `39f7698b1`) and the follow-ups landed in this push

He ruled the call-site shape correct (the placer is side-effect-free, so a refusal at the `await` leaves nothing mutated) and asked for the items below in the same push, no round 3.

### (a) FIX — the maker leg alerted the wrong cause
**His finding:** the maker leg passed `contract: null`, and `_countCloseRefusal` read `null` as "the contract rows are unseeded", so a fee refusal was titled *"close-fill contract unseeded"* and told the operator to seed the wrong table.
- `server/services/active-execution-engine.ts:334` NEW `export const CLOSE_REFUSAL_FEE_UNPRICED = 'fee_unpriced'` — one name for the reason, used by both legs.
- `:4748-4760` `_countCloseRefusal` branches on the REASON before it looks at the contract: a `fee_unpriced` refusal is titled *"Close refused — no fee model for `<symbol>` (`<class>`)"* (or the FLATTEN variant), fires once per streak, deduped by instrument (`close-refused`). The contract-unseeded branch is reached only for its own cause.
- `:4990` (maker) and `:5070` (taker) both pass the constant.
- **Tests:** `server/tests/unit/b-feed-mismatch-fix.test.ts:384` — three cases: a maker-leg fee refusal is titled with the fee cause and never the seeding instruction; the taker leg keeps its title; one alert per streak. **Mutation-proved:** routing `fee_unpriced` back through the null-contract branch fails them.

### (b) STATED — `installUniverse` refuses the whole set, by choice
**His ask (owed since round 1):** state which was chosen.
**Chosen: refuse the whole set.** `server/asset_classes/xstock_spot/universe-service.ts:112-123` — any symbol that does not round-trip through the normaliser makes the load throw `AssetSymbolKeyRefusal`; the PREVIOUS universe stays installed, and the boot reports `[CRITICAL]` (`index.ts:76-80`; `universe-service.ts:150-153`, `:189-192`).
**Why not drop the offending symbol:** a symbol that fails the round-trip means the source itself writes keys in a shape the system does not expect. Dropping it would install a universe that is silently one name short and keep loading from a source we have just shown to be wrong; the defect would surface later as a missing instrument, not as a refused load. Refusing keeps the last universe known to be clean and makes the defect loud at the moment it appears. Measured 2026-12-01 on staging: 474 of 474 active symbols are already canonical, so this is not expected to fire. **Cost, stated:** one bad row holds back every other change in that refresh until it is fixed.

### (c) NOTE — the fee is priced inside the port, which does not survive the live swap
`server/services/execution/types.ts:170-176`, beside the promise of `LiveOrderPlacer` (`:167-168`): the engine prices the fee inside the placer call, so a live placer that submits before pricing would turn the clean refusal into an open failure on an order already at the venue. **Before live mode: resolve the fee before the port call and pass it on the request.** Recorded here and in the code; no new slot, per his disposition.

### (d) FOLDED — the stop-time cleanup priced its close outside its own ladder
**His finding:** `active-engine-service.ts:510` read the taker fee inline at the booking call, past every rung of the `_cantPrice` ladder; latent (a perp is caught first by the fill-depth rung). His recommendation, (1) fold into row 19, taken.
- `server/services/active-engine-service.ts:484-495` — the taker fee is read as one more rung: a throw from the friction read, or a non-finite rate, leaves the row OPEN with the existing *"Stop-time cleanup left trade … unclosed"* alert (`reconcile-left-open`), reason *"no fee model for its class (<why>)"*.
- `:520` the booking uses the value the ladder already read (`feePercent: _takerFeePercent`) — no second read.
- **Tests:** `server/tests/unit/b-close-writer-costs-stop-cleanup.test.ts:106-118` NEW C-6 — with the friction read throwing, the result is `{reconciled: 0, stillOpen: 1, errors: 0}`, no update, one alert naming the cause. Positive control in the same file: the default friction mock prices the close and C-2 still books it. **Mutation-proved:** removing the rung fails C-6. File 14/14.

### (e) FENCE — census constructions, not call text
**His note (not a gate):** the call census matches the literal `orderPlacer.`, so a consumer naming its field anything else walks past it.
- `server/tests/unit/b-symbol-class-identity-resolver-fence.test.ts:151-170` NEW — every non-comment `new PaperOrderPlacer(` across production `server/` files; exactly one, in the engine (`active-execution-engine.ts:1270`). Finding the engine's own construction is its positive control. **Mutation-proved:** a second construction appended to `order-placer.ts` fails it; restored, file 10/10.

### Results for this push
The four test files above pass; `node scripts/check-tsc-baseline.mjs` 314/314. CI is the instrument for the integration files this laptop cannot reach.

## G3 — split in two (2026-12-02), each one gate per dispatch

**G3a** = P6a `b6c93ab44` (live-pricing-adapter) + P6b `d3935c422` (price-cache + RTB refresh), dispatched at `c754efa3b` (Discord `1577646793708142663`; staged context `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/G3a.md`). **G3b** = P7 `2811e64ef` + the MCE pair-scan fix `4562dc764` + P8 `c5140ed6a`, its own dispatch after G3a rules.

G3a's lead judgement call: `assetSymbolKey` can now refuse, and at `rtb-refresh-service.ts:451` / `:474` that throw lands inside `refreshBucket`'s catch-less `try` (`:256`), so one bad stored member stops the whole bucket's re-price, logged only at `:241`; `price-cache.ts` `getBatch` (`:676`) builds its key outside its own `try`. Proposed: a per-member guard (refusal -> not read, recorded `unknown`, reason logged; in `getBatch` -> `ineligible`). Reachability snapshot (staging `rtb_signals`, 120 rows): 0 empty, 0 containing `|`; the unusable-normalised-form arm is unmeasured. Outcome recorded here when Langston rules.

## G3a ROUND 1 — CHANGES NEEDED (Langston `1577648738460110991`) and what was done

### (A)(1) FIX — a refused key is one member not read, never the whole bucket
- `server/services/rtb-refresh-service.ts:447-466` — the key is built ONCE per member inside a `try`. An `AssetSymbolKeyRefusal` logs `[RTBRefresh][KEY_REFUSED] mode=… bucket=… symbol=… class=… — not read: <reason>` and the member is treated exactly like an unknown class (no key, not read, recorded `unknown`). Any other error still throws. `priceItems` is built only from members that have a key; the loop reads `prices.get(priceKey)`.
- `server/services/price-cache.ts:688-699` — `getBatch` builds the key inside a `try`; a refusal logs `[PriceCache][getBatch][KEY_REFUSED] …` and counts the item as `ineligible`; any other error rethrows.

### (A)(2) FIX — the universe load refuses what the key would refuse
`server/markets/asset-symbol-key.ts` `assertSymbolsRoundTrip` now refuses an empty or blank symbol and a symbol carrying the key separator BEFORE the normaliser round-trip, so no admitted universe symbol can make a later `assetSymbolKey` call refuse.

### (C) STATED — why the REST limiter stays keyed by the ticker
`server/services/live-pricing-adapter.ts:832-835` comment: the limiter guards the venue's per-REST-pair budget, which does not depend on our class. Not "only crypto reaches REST" — that is a property of today's callers, not the reason for the key.

### TESTS (all mutation-proved: replacing each guard's `instanceof` check with a bare rethrow fails exactly the new test; restored, files pass)
- `server/tests/unit/b-price-feed-truth-i2-rtb-class.test.ts` NEW 4 — a `FOO|BAR` member is not read, one `KEY_REFUSED` line names it and the separator reason, BTC is still read, `refreshAndRank` still runs.
- `server/tests/unit/b-rest-sides-to-cache-inc1.test.ts` NEW 11 — `getBatch` with `FOO|BAR`, a real fake ticker and `''`: one row served, two `KEY_REFUSED` lines, health line `requested=1 written=1` and `ineligible=2`.
- `server/tests/unit/asset-symbol-key.test.ts` NEW — separator, empty and blank refused; every symbol `assertSymbolsRoundTrip` admits is one `assetSymbolKey` accepts.
- Results: the five targeted files 87/87; `node scripts/check-tsc-baseline.mjs` 314/314.

### (B) FOLLOW-UPS — recorded, not in this push
- `server/services/active-execution-engine.ts:4265` casts `(position as any).assetClass` and refuses only a falsy value, so a non-empty invalid label passes; it should convert with `asValidAssetClass`.
- `server/services/live-pricing-adapter.ts:604` calls `parseAssetSymbolKey` unguarded inside a `forEach`; one bad key would stop the loop for every other key.
Both are folded into this batch (disposition 1), to land with G3b.

### (D) BINDING ON STEP 10/11 — name the series break
Behaviour changes #3 and #5 change what the side-age liveness counts measure. The completion report and the System Impact Map entry name the series break and its deploy boundary. Its bound is the collision set at `shared/asset-classes.ts:533`. The counts flow into `recordSideAgeAttempt` from the RTB refresh, the signal orchestrator (`:2926`) and the VTS runner (`:1764`).

### (E) BINDING ON STEP 11 — the cache's one write site
The completion report uses the single-site sentence: every cache write goes through `this.cache.set` in `storeRow` (`price-cache.ts:1009` after this push; `:999` at `c754efa3b`), called from `:477`, `:906` and `:973`, plus `clear()` at `:1046`.

## G3a ROUND 2 — PROCEED (Langston `1577653798019534931`, at `c9ce38951`) and the (B) guards, `be5a79b7b`

He re-read (A)(1), (A)(2), (C) and (E) at the ref and accepted (B), (D) and (E) as recorded. His two corrections are to the reasoning, not the code:
- **Correction 1:** (A)(2) screens the universe loads (`universe-service.ts:121`, `:126`, the static map), and those loads do NOT feed `price-cache.ts:472`. That site's spelling comes from the dynamic Kraken autoMap (`kraken-asset-pairs-service.ts:375` `buildInternalSymbol` -> `normalizeAsset` `:189`, a pass-through of Kraken's own strings). So `:472` was not "unreachable defence-in-depth". It is folded in.
- **Correction 2:** a refusal at `:472` did not throw out of the REST answer. Both callers sit inside a catch (`:380` per chunk, `:732` outer), so it dropped that chunk's filing, and at `:732` every later chunk, and showed up as `Error fetching batch`. That is a key refusal disguised as a venue failure. The misattribution is the reason to guard it.
- **(B) additions:** `live-pricing-adapter.ts:604` is unreachable by construction (every `trackedSymbols` key is built by `keyOf`), so deferring it stands. The live exposure is `:1212`, `keyOf` on the WebSocket tick write path, with a venue-supplied symbol. `price-cache.ts:792` is folded too, for uniformity, at low priority.
- **(D) note:** the side-age probe's `unknown` bucket now has two causes, unknown class and refused symbol, which only the log line tells apart. The series-break entry at Step 10/11 names both.

### What `be5a79b7b` changed (all on the review branch; G3b reviews it)
Each guard catches only `AssetSymbolKeyRefusal`; any other error still throws.
- `server/services/price-cache.ts:467-492` `fileRestResponse` — a refused spelling is that one spelling not filed. It logs `[PriceCache][fileRestResponse][KEY_REFUSED]` and is left out of `writtenKeys`, so the write ledger shows it `missing` (no new ledger field, by choice).
- `server/services/price-cache.ts:804-822` `sidesWriterCensus` — a refused symbol counts as `,refused:N`. The suffix appears only when N>0, so the line is unchanged when nothing refuses.
- `server/services/live-pricing-adapter.ts:1215-1233` `updateCache` (the `:1212` site) — a refusal is one write not made. It logs `[LivePricing][updateCache][KEY_REFUSED]` on the 1st, 10th and 100th occurrence per (class, symbol), counted in `keyRefusalCounts` (`:407-415`), and returns. **Stated:** an unknown class also returns-and-logs here now instead of throwing; at every caller it is a type error.
- `server/services/active-execution-engine.ts:4262-4275` `checkExitConditions` — the position's class goes through `asValidAssetClass` instead of a cast. A non-empty string that names no class now raises `TEC_PE_MISSING_ASSET_CLASS` at the row, instead of failing later at the key. This was (B)'s `:4265` item.

### Tests
- `b-rest-sides-to-cache-inc1.test.ts` 12 (filing) and 13 (census).
- `p19-b8-9-venue-only-source.test.ts`, the adapter refusal and throttle test.
- New `b-symbol-class-identity-exit-class-guard.test.ts`: predicate behaviour, plus a source fence on the guard, because `checkExitConditions` is private and the suite has no behavioural driver for it.
- **Mutation-proved:** each of the three catches, replaced by a bare rethrow, fails exactly its own test. Restoring the falsy check in the engine fails fence test 2. Restored byte-identical.
- 15 related files, 124 tests, pass. tsc baseline 314 = 314.
- **CI:** run `46883261448` on `be5a79b7b` had Build, TypeScript and Docker green, but its Test Suite was CANCELLED (superseded). That is not a pass, so the Test Suite instrument for this commit is the first later run on a descendant.

### G3b, as dispatched next
P7 `2811e64ef` + the MCE pair-scan fix `4562dc764` + P8 `c5140ed6a` + `be5a79b7b`, one gate.
- **`be5a79b7b` Test Suite, settled:** run `46886696566` at `70a3cf835`, a descendant (`git merge-base --is-ancestor be5a79b7b 70a3cf835` true), was green on all four jobs by per-job conclusion.

## G3b — SENT BACK (Langston `1577674632914538598`), and the fixes

Calls 2-8 PROCEED. Two blocking findings (F1, F2 = call 9), one correction to a ledger sentence (F3), one carried with no work (F4).

### F1 (blocking) — the MCE vote catch in `getMarketIndicators` was bare
**My G3b containment table was wrong on this row.** It said the MCE vote failure was contained because `routes.ts:735-736` reports it. Those lines read the TELEMETRY aggregator, not the MCE. The catch at `market-indicators.ts:418` (at `60b04e519`) was `catch {}`: a throwing MCE collector was swallowed, the VTS telemetry vote substituted, `voteStatus` still read `LIVE`, and nothing was emitted. A key refusal inside the MCE would have been invisible.

**Fix (`server/services/market-indicators.ts`):**
- `ClassIndicatorState.mceVoteFailures` (`:186-187`), initialised `0` (`:200`).
- `recordMceVoteFailure(assetClass, s, error)` (`:217`; the cap constant `:215`): increments the class count; warns `[MarketIndicators][MCE_VOTE_FAILED] class=<class> … (total failures for class N): <reason>` on the first occurrence of each distinct (class, reason), and at every power of ten of the class total. **The set of seen reasons is capped at 50 across all classes combined** (`MCE_VOTE_FAILURE_REASON_CAP`; one shared set, not one per class), so an error whose text varies on every throw cannot warn on every call or grow the set without bound; past the cap only the power-of-ten lines fire. The count is never capped.
- `getMceVoteFailureCount(assetClass)` exported, the reader for tests. (Round 2, FINDING-2: no status surface reads it today; "and status" is struck. Whether a status reader is wired or the claim stays dropped is carried to Step 10.)
- The catch now binds `error` and calls `recordMceVoteFailure` (`:457`) before the unchanged telemetry fallback.

BEFORE / AFTER at the catch:
```ts
// BEFORE (60b04e519)
  } catch {
    dominantRegime = telemetry.getDominantRegimeForClass(assetClass);
  }
// AFTER
  } catch (error) {
    recordMceVoteFailure(assetClass, s, error);
    dominantRegime = telemetry.getDominantRegimeForClass(assetClass);
  }
```

**The corrected containment row:** MCE vote failure in `getMarketIndicators` — contained by the telemetry fallback (unchanged), and now COUNTED per class and LOGGED under `[MCE_VOTE_FAILED]`. `routes.ts:735-736` is struck from the row: it is the telemetry aggregator's own report and says nothing about the MCE.

### F2 (blocking, call 9) — the regime-phase hydrate
Three defects in `regimePhaseStore.hydrate` (`server/core/metrics/regime-phase.ts`) at `60b04e519`:
1. **A refused key on the NEW path hard-failed boot under the wrong label.** `hydrate` ran inside the JSON-parse try, so a key refusal came out as `load-corrupt` ("unparseable JSON") when the JSON had parsed.
2. **A refusal left a PARTIAL store.** `hydrate` wrote each entry into `this.entries` as it went; a refusal part-way left the earlier entries loaded. On the LEGACY path the catch only warned, so the half-loaded store then ran — and was persisted to the NEW path on the next write, truncated.
3. **The key was parsed BEFORE the staleness check**, so an entry that would be expired anyway could refuse the whole load. And an entry with no regime or no finite `enteredAt` was dropped SILENTLY.

**Fix:** `hydrate` is split into `stageHydrate` (`:244`, validates into a NEW map, touches nothing live) and `commitHydrate` (`:278`, applies and logs). Per entry, in order: no separator ⇒ legacy, dropped + counted · no regime / non-finite `enteredAt` ⇒ MALFORMED, dropped + counted · last seen >24h ⇒ expired, dropped + counted · THEN the key parse, which on failure throws `[regimePhaseStore][KEY_REFUSED] persisted key "<k>" refused (before refusal: N staged, N legacy, N malformed, N expired; nothing committed): <inner>`.
- **NEW path:** JSON parse failure ⇒ `[load-corrupt]` (unchanged). Stage failure ⇒ a separate `[load-key-refused]` hard fail (`:180`) carrying the `[KEY_REFUSED]` text. Commit only after the whole file passes.
- **LEGACY path:** stage, then commit. On failure: `Failed to load LEGACY persisted state (nothing loaded, cold start)` (`:215`) — nothing was committed, so the store really is empty and nothing truncated is persisted.
- `commitHydrate` emits `[KEY_MIGRATION]` (unchanged) and a new `[MALFORMED] dropped N persisted entries …`.
- `HydrateCounts` gains `malformed`; `_hydrateForTests` stages and commits exactly as a load does.

BEFORE / AFTER, the per-entry order:
```ts
// BEFORE (60b04e519)
      parseAssetSymbolKey(key); // throws
      if (entry && entry.regime && Number.isFinite(entry.enteredAt)) {
        if (entry.lastSeenAt && now - entry.lastSeenAt > STALE_HARD_EXPIRY_MS) { expired++; continue; }
        this.entries.set(key, entry);   // live store, mid-loop
        loaded++;
      }
// AFTER
      if (!entry || !entry.regime || !Number.isFinite(entry.enteredAt)) { malformed++; continue; }
      if (entry.lastSeenAt && now - entry.lastSeenAt > STALE_HARD_EXPIRY_MS) { expired++; continue; }
      try { parseAssetSymbolKey(key); } catch (err) { throw new Error(`[regimePhaseStore][KEY_REFUSED] … nothing committed): …`); }
      staged.set(key, entry);           // staged map; committed only after the loop
```

### F3 — the `RUNNING_ISSUES` #979 sentence (the legacy `/tmp` note)
`RUNNING_ISSUES.md:1061` said a malformed key "refuses the load (`[KEY_MIGRATION]`)" — wrong on both counts. Corrected in place with a note citing F3: on the legacy path a bare ticker gives `[KEY_MIGRATION]`, a bad value gives `[MALFORMED]`, a key that does not parse skips the whole legacy load (cold start) carrying `[KEY_REFUSED]`; on the new path the same refusal is `[load-key-refused]`.

### F4 — carried, no work
`priceSnapshots` keeps the raw symbol and the micro_trigger broadcast carries the bare ticker. Both are display-only; no identity decision reads them. Recorded for the completion report.

### Carried to Steps 10 and 11 from this ruling
- **Call 2:** the completion report names the `pair_scan_archive` two-population boundary (rows before and after this deploy), and I flag it to the row-119 owner.
- **Step 10:** the System Manual gets the normaliser-coupling corollary; the ledger names `SPRINT_TO_LIVE_PLAN` row 19; `GOVERNANCE_EXCEPTIONS` is a REQUIRED row, not judged; the System Manual and System Impact Map are checked as content.

### Tests
- **New** `b-symbol-class-identity-mce-vote-failure.test.ts`, 3 tests: a healthy vote counts nothing and warns nothing (negative control); a throwing vote counts for crypto only, leaves xStock at 0, still reads `LIVE`, warns once for one reason over two throws; 120 distinct reasons on xStock count 120 and warn exactly 50 (49 reason slots + the total-100 line).
- `b67-2-phase-dimension.test.ts`: the existing count assertion now expects `{loaded:2, expired:1, legacyDropped:2, malformed:0}`; 4 new tests — malformed (empty regime, NaN `enteredAt`, null value ⇒ `malformed:3`, size 1, one `[MALFORMED] dropped 3` line); negative control (no `[MALFORMED]` line when nothing is malformed); a stale entry with a bad key is expired, not refused; a good key then a bad key ⇒ throws `[KEY_REFUSED]` … `nothing committed` … `1 staged` … `ASSET_SYMBOL_KEY`, store size 0, the good key absent.
- Both files: 32 tests pass. tsc baseline 314 = 314.

**Mutation-proved, each restored byte-identical (`cmp`):**
| # | mutation | caught by |
|---|---|---|
| M1 | the catch's `recordMceVoteFailure` call replaced by `void error` | F1 test 2 (`expected +0 to be 2`) |
| M2 | key parse moved ahead of the staleness check | the stale-bad-key test, and the no-partial-commit test (`1 staged`) |
| M3 | `this.entries.set` inside the staging loop | the no-partial-commit test (`expected 1 to be +0`) |
| M4 | `malformed++` removed | the malformed-counts test |
| M5 | the reason cap removed | F1 test 3 (`length of 50 but got 120`) |

## G3b ROUND 2 — PROCEED (Langston, Discord `1577682356951842938`)
F1 and F2 pass; the F3 sentence stands. Folded in before G4:

### FINDING-1 — the MCE try covered the telemetry fallback
At `ca99d78f2` the telemetry vote sat inside the same `try` as the MCE vote, so a throw from the TELEMETRY aggregator was counted and logged as an MCE failure, then the fallback ran again from the catch. **Fix (`server/services/market-indicators.ts`):** only the MCE call is inside the `try`; the fallback runs outside it, and a telemetry throw propagates as itself.
```ts
// BEFORE (ca99d78f2)
  try {
    const mceRegime = getMarketContextEngine().getDominantRegimeForClass(assetClass);
    if (mceRegime) { dominantRegime = { ... }; }
    else { dominantRegime = telemetry.getDominantRegimeForClass(assetClass); }
  } catch (error) {
    recordMceVoteFailure(assetClass, s, error);
    dominantRegime = telemetry.getDominantRegimeForClass(assetClass);
  }
// AFTER
  let mceRegime: ReturnType<...['getDominantRegimeForClass']> = null;
  try {
    mceRegime = getMarketContextEngine().getDominantRegimeForClass(assetClass);
  } catch (error) {
    recordMceVoteFailure(assetClass, s, error);
  }
  if (mceRegime) { dominantRegime = { ... }; }
  else { dominantRegime = telemetry.getDominantRegimeForClass(assetClass); }
```
**Test 4** (`b-symbol-class-identity-mce-vote-failure.test.ts`): MCE returns null and the telemetry vote throws ⇒ `getMarketIndicators` throws the telemetry error, the MCE count is unchanged, zero `[MCE_VOTE_FAILED]` lines. **M6** — the telemetry call moved back inside the `try` — fails test 4 only; the file was restored byte-identical. 33 tests pass across the two files; type baseline 314 = 314.

### Corrections to my own wording
- **The reason cap is 50 across all classes combined** — one shared set keyed `class:reason`, not 50 per class. My round-2 dispatch said "per class"; the F1 bullet above and the code docstring now say "across all classes combined".
- **FINDING-2:** `getMceVoteFailureCount` has no status reader today; "and status" is struck from the F1 bullet and the docstring. Wire a status reader or keep the claim dropped — decided at Step 10.

### Limits stated, not fixed
- **Unfenced labels (Langston, #661 leg 3):** no test file names `load-key-refused` or `load-corrupt`; neither `loadFromDisk` catch has a test, and swapping `:180`'s label back to `load-corrupt` leaves every test passing. The labels are right at the ref because they were re-read, not because anything holds them. No silence may be cited for them. No new work.
- **The normaliser-coupling corollary, weak form only (for the System Manual at Step 10):** boot refusal catches normaliser drift only for persisted entries whose `lastSeenAt` is inside the 24 h expiry; an older entry expires before its key is parsed. It is never stated as "boot catches all drift".
- **Legacy residual:** a refused legacy `/tmp` file is not moved aside and the immediate save is skipped, so it is re-read and re-refused on the next boot. Langston's clause said "every boot until someone removes it"; at the code it repeats until the first *successful* new-path write (`tick`, the `saveToDisk` after `this.entries.set`), after which the new path wins. A failed write does not end it: `saveToDisk` catches and only warns (`Failed to persist state`), so on a data-directory permission fault or a full disk the legacy file is re-read and re-refused on every boot. The file stays on disk either way. Moot on staging today: the `/tmp` file is absent and the new path exists. Recorded on `RUNNING_ISSUES` #979 in this form.
- **The new path has no self-healing boot (forward-binding, for the System Manual at Step 10).** The store is a module-level singleton built at import (`regime-phase.ts:494`), and its constructor throws on a corrupt file (`:165`, `[load-corrupt]`) or a refused key (`:179`, `[load-key-refused]`). A refused key in the new-path file is therefore a boot failure that repeats on every restart until the file is fixed by hand. Today's only exposure is a later tightening of `parseAssetSymbolKey` or a hand edit of the file; any batch that tightens the key parser must migrate or check this file first.
- **The P8 cold start, measured before deploy (Langston, Discord `1577688946131869751`):** the staging new-path file `/home/deploy/dawntrader/data/regime-phase-store.json` (68,898 B, mtime 2026-12-02 14:08Z) holds 703 keys, none containing the `|` separator (`asset-symbol-key.ts:39`). So the first boot on P8 code will drop 703 of 703 as `legacyDropped` and load zero: the declared one-time cold start, as a number rather than an estimate. Regime-phase age will read from zero after the deploy until it re-warms; Step 7 states that window rather than measuring through it.

### The telemetry throw surface — per-hop read at `0caa0890d` (Langston's round-2 ask)
**Not a new surface.** Before this batch (`99c1c5fe7`) the MCE catch called `telemetry.getDominantRegimeForClass` unguarded, so a telemetry throw that repeats already left `getMarketIndicators`. What `0caa0890d` drops is only the second try for a telemetry call that throws once and then succeeds. **Live callers: 7, not 9** — the two `asset_classes/xstock_spot/eval-cycle.ts` matches (`:45`, `:1279`) are comments, not calls.

| caller | what a throw meets |
|---|---|
| `routes.ts:4853` | inside `try {…} catch {}` |
| `routes.ts:8891`, `:8892` | inside the `/market-indicators` handler's `try` |
| `utils/market-events.ts:347` (`initializeMarketState`) | contained but partial: one `try` (`:340`) wraps the whole class loop, so a throw on `crypto_spot` skips `xstock_spot`'s initialisation for that call; the catch logs `[11.4H.5][Init] Error initializing market state:` |
| `utils/market-events.ts:383` (`checkMarketTransitionsInternal`) | contained but partial: one `try` (`:378`) wraps the whole class loop, so a throw on `crypto_spot` skips `xstock_spot`'s transition check for that pass; the catch logs `[11.4H.5][Scheduler] Error checking transitions:` |
| `amr-weather-report.ts:350` (`computeClassReport`) | its caller `runAmrWeatherCycle` (`:578`) catches and warns `[B-5][AMR] cycle failed for <class> (other classes continue)` |
| `amr-context-bonus-shadow.ts:171` | no production importer; already `RUNNING_ISSUES` #593 limb A |

No caller is fail-open to an uncaught throw. The two `market-events` rows are per-pass, not per-class, containment; that is pre-existing for any throw and not introduced here (Langston, G3b r2 confirm `1577695065155960988`, note 3).

**The gate ref, stated exactly (Langston note 1):** `0caa0890d..9d0459d7e` is three commits: `6c5f985eb` (B-DEPLOY-WINDOW-GUARD Step 9, `comms-infra/staging/dt-install-drift` and its test), `a5e917c61` (PM rows), then `9d0459d7e` (this follow-through). No `server/`, `client/`, `shared/` or `drizzle/` file changes in the range. The G3b PROCEED rests on `0caa0890d`'s CI (run 46898923729, 4/4) plus app-code identity; `9d0459d7e`'s own run is 46903353191.

### Ruled on reported fact (Langston, scoped)
The 32-test pass, the five mutation runs, `314 = 314`, and CI. Everything else he re-derived. Round 2 adds the 33-test pass and M6, also on my report; the per-job CI result goes to him when it lands.

## G4 — PROCEED (Langston, Discord `1577696231503827108`, at `9d0459d7e`)

**Gate: OBJ-3, P9 `2e01fd0e7` + P10 `99c1c5fe7`.** Packet `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/G4.md` (12,395 B, sha256 matched). He re-read the four reads at the ref (`findEntry` keyed on `entry.assetClass`; the live `getVolume` caller, the orchestrator and routes callers all pass a stamp, each with a refusal above it; `hasSymbol` has zero callers; all three `getAllCachedEntries` readers converted, none dropped; the seven §15 deletions logged). He verified the CI transfer himself: run 46898923729 at `0caa0890d` 4/4, and `0caa0890d...9d0459d7e` changes no file under `server/`, `shared/` or `client/`.

**Discharged:** (4) by a stronger argument than mine. `getI8EWsHealth()` iterates `subscribedSymbols`, whose only two writers (`kraken-websocket-adapter.ts:961`, `:1030`) add on Kraken's own subscribe ACK, so every row is a crypto pair by construction. (5) census re-derived: the three `.set` sites that `findEntry` reads (`:362`, `:397`, `:497`) all stamp `'crypto_spot'`.
**Accepted:** (1) the volume bucket reaches a display, a record write and a nullable column, never a gate, sizing or EV, so `null` vs `0` is record truth, not correctness. (2), (3), (9) agreed.

### Obligations carried forward
- **(6) — STEP 7 PRE-REGISTERS, IN A COMMIT BEFORE THE DEPLOY.** Every cost-cache writer passes `'crypto_spot'`, so the new class filter drops nothing and the crypto sample becomes the whole cache. The admitted delta is the entries the old resolver predicate could not classify, which skew toward spellings seeded with `DEFAULT_SPREAD` by `getOrSetCostMetrics` (`cost-model.ts:233`, `telemetry-aggregator.ts:1373`). Pre-register: n and share of sampled entries that fail the old predicate; sample size before and after; the crypto AMR friction score before and after; **predicted direction: toward the default.** `dt-api GET /api/diagnostics/tec/costs` is refused (a job-trigger GET), so Step 7 names a different instrument in that commit. A restatement after the restart is not a pre-registration.
- **(7) — two halves, not one.** The diagnostics readers' `'default'` arm is effectively unreachable (they prune immediately before `getCostMetrics`). The live seeder is `getCachedCostMetrics`'s crypto branch, which stamps defaults on every miss; that is pre-existing and is the mechanism behind (6).
- **(8) — stays on the carried-at-close list.** It is the last bare-ticker crypto cache read on the telemetry path; the completion report names it open.

### Out-of-scope notes (a), (b), (c)
- **(a) xStock opens record `volume_24h` 0 / `volume_bucket` 'Very Low' as if measured; the two bucket tables disagree** (pool High > $50M at `active-filter-pool.ts:723`, volume cache High ≥ $5M at `market-volume-cache.ts:52`). **Pre-existing, not introduced by P9:** staging runs a build without P9, and 17 of 17 open xStock positions already carry 0 / 'Very Low' (control: 2 of 2 open crypto positions carry positive volume) — `dt-sql` on `active_open_positions`, 2026-12-02. Before P9, `getVolume(symbol)` sent xStocks to Kraken and the error path wrote 0. P9 makes the same output deterministic and counts it as a refusal.
  **DISPOSITION: decision required — no work, on Langston `1577696231503827108` (a); a proposal for Kyle's list via PM.**
- **(b) `server/core/metrics/imf-metrics.ts.patch`** — a tracked patch-instructions text file beside live source, from a March 2026 archive extraction; no importer, no build reference.
  **DISPOSITION: folded into this batch** — deleted under rule 18 in the G4 record commit; logged in `DELETED_COMPONENTS_LOG.md` (2026-12-02 entry), archived as `1-system-manual/_archive/deleted-code/imf-metrics.ts.patch.20261202-B-SYMBOL-CLASS-IDENTITY.removed`. Goes to G5 as an added item. The same commit corrects the P9 deletion-log text that said `addFamilyPoolSurvivors` stamps the class: it keys by bare ticker.
- **(c) the family pools' bare-ticker key** (`addFamilyPoolSurvivors`, `active-filter-pool.ts:546`, `.set` at `:575`, zero callers). G5 does not cover the pool.
  **DISPOSITION: added to `#1052` (B-FAMILY-POOL-REACHABILITY)** — a revived writer must key by `assetSymbolKey(class, symbol)` and carry the class (`RUNNING_ISSUES` #1052, 2026-12-02 addition).

**Board:** Langston holds the Review field until G5 closes Step 4. **Next: G5, split in three (one gate per dispatch, the 900 s ceiling):**

| gate | pieces | commits | the one question |
|---|---|---|---|
| **G5a** | P11, P12 | `c2ce25dfc` `41fd2d1d6` | Are the eight per-instrument alert families keyed by instrument, and is the cutover from bare-ticker keys safe? (OBJ-3) |
| **G5b** | P13, P2(b), the `imf-metrics.ts.patch` deletion | `cf147be17` `204bd5d0c` `e4143445b` | Is the Kraken feed intent right (OBJ-4), and does the hand-key fence catch a hand-composed key? |
| **G5c** | P16, amended first | `e24076a42` + the amendment | Is the Step-7 plan sufficient? Amended before dispatch with G4 obligation (6) (an instrument other than the refused cost read), the P8 cold start (703 of 703), the db-map alert `3b286502` regen, and the unread refusal counter. |

G5a packet: `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/G5a.md`.

## G5a — PROCEED (Langston, Discord `1577702168947982458`, at `55a2fcfde`)

Yes on the one question: the eight per-instrument alert families are keyed by instrument, and the cutover from bare-ticker keys is safe today. He re-read or re-derived everything at the ref; nothing was ruled on reported fact.

### CI — recorded in his words, as his condition requires
No green Test Suite exists at the ready-at ref `55a2fcfde`. Run `46908074551` there is completed/cancelled: Build, TypeScript Check and Docker Build `success`, **Test Suite `cancelled`** (superseded by `46908645005` at `1dc0079e9`). The `9d0459d7e`→`55a2fcfde` delta is four non-compiled commits (`ca2ab4ddc` merge, `7cb966471` memory, `307236082` change list, `e4143445b` G4 record + the `.patch` deletion), so run `46903353191` (4/4 success at `9d0459d7e`) covers the code ruled on. ⛔ **Never "CI green at the ready-at ref" for this gate.** The same rule binds G5b and G5c.

### The completeness read — his enumeration, which answers the question
Grepping the eight family names can only find the eight; it cannot show eight is the census. Langston enumerated all **195 non-test `dedupe_key` sites** repo-wide. Beyond the 11 writers and the duration page, five carry a symbol, each safe for cause:
| key | why it is safe |
|---|---|
| `book-ticker-disagree-${internalSymbol}` | crypto-only adapter (header `:36`; `:1205` hard-codes `'crypto_spot'`), and disarmed (`BOOK_TICKER_ALERT_ARMED = false`, `book-ticker-disagreement.ts:35`) |
| `book_untrusted:${symbol}:${episode}` | same crypto-only adapter |
| `classify-fallthrough-active:${symbol}@${exchange}` | has no class to key on, by definition |
| `paperRailKey` (`paper-no-trigger-clear.ts:33`) | carries a position/trade id |
| `railKey` (`vts-rail.ts:32`) | carries a position/trade id |
**Eight is complete.** Also verified by him: `parseAssetSymbolKey` refuses `unclassed` (`asset-symbol-key.ts:86`) and the legacy pattern cannot match a lowercase class, so `unclassed|…` reaches the tripwire; `resolveAlertsByDedupeKey` filters `state !== 'resolved'` (`system-alerts.ts:864`), so the duration page cannot double-resolve; `dedupe_key` has no database column (JSONL only, no width limit); judgement call 5 holds by construction (`active-execution-engine.ts:997` gates membership on `'xstock_spot'` before `venue-quiet-alerting.ts:403`).

### P12 — re-derived on his own snapshot (14:55Z)
4,829 ids / **803** resolved family rows / **0** non-resolved (mine: 4,798 / 802 / 0). All 803 legacy-shaped, three families (price-skip 728, book-state-hollow 74, close-refused 1), spanning 2026-05-18 → Dec 2 (all history). None of the 53 non-resolved rows is in any family, including the 6 acknowledged. **The deploy-instant P12 read is mine at Step 7.**

### The refusal branch — fence-proven only
Both sources are `is_nullable = NO` and hold only valid classes (open positions 2 crypto / 17 xStock; `closed_trades` 846 / 1,436, 0 outside the eight). So the `unclassed` key, the REFUSED warn and KEY_UNMATCHED are **fence-proven only** (#661 leg 3) — no silence on them is evidence.

### The refusal counter — decided with G4's FINDING-2 at Step 10
No reader now: its population is structurally empty today, so a reader would trace to no writer. **Constraint carried into that decision:** `refusalCount` is per-process module state; any reader must say it counts one process since boot, never a fleet figure.

### Record items (a) and (b) — FOLDED INTO THIS BATCH at `1a8ba048e` (disposition 1)
- **(a)** `closeStaleRecordAtReference` read `(trade as any).assetClass` beside an uncast read in the same function. The cast is removed.
- **(b)** `reconcileIncompleteTrades` decided "has a matching open position" from a Set of **bare symbols**, so a crypto record read as matched while only the same-ticker xStock position was open (and the reverse). No existing P covered it (P15/P17 touch the orphan step, not this match); it is the batch's own defect, so it is folded in. Now every open position and every deliberately-open position is keyed by `assetSymbolKey(class, symbol)`, and a record matches only its own instrument. Fail-safe both ways: a position with no valid class protects every record on its ticker (logged `STOP_FLOW`); a record with no valid class matches nothing and reaches the closer, which cannot price it (P6a) and leaves it open with the `reconcile-left-open` alert. The stop flow's deliberately-open carrier now holds `{symbol, assetClass}` (`forceCloseAllOpenPositionsOnStop` details carry `assetClass` at all five push sites); `flattenReport.leftOpen` stays a symbol list.
- **Tests:** I-1..I-6 in `b-close-writer-costs-stop-cleanup.test.ts` (file 20/20). **Positive control:** with the two match lines reverted to the bare symbol, I-1, I-2 and I-4 fail; I-3 (same-instrument control), I-5 and I-6 (fail-safes) pass under either key, as they should. File restored byte-identical. tsc 314 = baseline.
- **Reviewed at G5b**, which now carries these hunks.

### Alert owners
Langston ran `langston_precedent`: `3c3a5ee4` already resolves to CC-A and `8dc19443` to CC-INFRA. **No re-affirm; do not ask again** — a re-affirm is the churn that poisons these keys.

### P16 amended before G5c (2026-12-02)
The Step-7 plan, `B_SYMBOL_CLASS_IDENTITY_STEP7_VERIFICATION.md`, is amended at Step 4, before any deploy:
- **D-6 pre-registered** (G4 obligation (6)): instrument `scripts/symbol-class-friction-sample-read.ts` applies the OLD sample predicate to the live audit-dump sample with the live xStock universe loaded. Proven on the pre-deploy dump: crypto 0 of 500 rejected (positive control, by construction), xStock 347 of 359 rejected as `xstock_spot`, empty universe refused (exit 3). Three premise corrections: the sample is capped at 500 either side; what the old predicate rejects is xStock tickers, not unclassifiable spellings (`CLASSIFY_FALLTHROUGH` 0, control `COLLISION_RESOLVE` 114,657 in the same stream); the restart confounds a raw score comparison, so the measure is `n`. Prediction n = 0; n > 0 is a finding with the score moving toward 32. NOT MEASURED: xStock tickers in today's cache (the full-cache reader is refused).
- **B-7** baseline row (score 53, sample 500, cache 1,424/1,432). **B-2 / C-6**: every key bare, so 703 of 703 cold-start. **T-3**: refusal counters are per-process since boot; refusal branch fence-proven only. **§8**: the deploy-instant B-1 read is mine, scale from Langston's 14:55Z figures. **§9**: regeneration must clear `3b286502`.
- `scripts/` is outside the tsc include set; the script runs under `npx tsx`.

## G5b — PROCEED, conditional (Langston, Discord `1577719338712961208`, at `27e0fae1f` = `572fafec8` byte-identical for the files read)

Yes on both questions. The release half of the Kraken feed intent is class-safe, and the hand-key fence catches a hand-composed key. Three conditions: (a) a 4/4 CI at the ready-at ref, posted per job; (b) FINDING-1 folded in; (c) OBJ-4 is worded as "the feed **intent API** is class-safe", never "the feed is class-safe".

### Condition (c) — OBJ-4 wording, binding from here
OBJ-4 claims the intent API (`addIntentReason` / `releaseIntentReason` / the coverage doors below) refuses another class's ticker. It does **not** claim the Kraken feed as a whole is class-aware: the wire, `symbolStats` and `firstTickReceived` are keyed by the bare Kraken pair, and a crypto subscription on a shared ticker is still one entry. Step 10 (System Manual `:5934`, `:12330-12336`, `:12657`; SIM `:359`) and Step 11 use this wording.

### Condition (b) — FINDING-1, FOLDED INTO THIS BATCH (disposition 1)
**His finding:** the coverage doors took bare symbols. `ensureCoverageForOpenPositions` (called at trading start, `routes.ts:3756`) and the auto-subscribe diagnostic POST built `[...new Set(symbols)]` from open positions, so an xStock open position on one of the 16 `XSTOCK_SPOT_KRAKEN_COLLISIONS` tickers (`asset-classes.ts:533`) came back `missing` from the coverage audit and was wire-subscribed as the coin. Cost: a wire subscription no intent holds. Not a price bleed — P6a keys the price read by class. His open question: does any reader treat the adapter's per-symbol coverage, `firstTickReceived` or `symbolStats` as an xStock's feed health?

**What changed:**
- `kraken-websocket-adapter.ts` — new `ClassedSymbol { symbol, assetClass: unknown }`. `autoSubscribeMissingSymbols(positions: ReadonlyArray<ClassedSymbol>)` first calls the new public `splitByCarriedClass(op, positions)`, which runs every entry through `carriesClass` (so each refusal is counted and warned like any intent refusal), keeps order, drops duplicates, and returns `{carried, refused}`. Only `carried` reaches the audit or the wire; the result gains `refused`. `ensureCoverageForOpenPositions` hands over `{symbol, assetClass}` from the paper and live rows and logs `positions` / `refused`.
- `routes.ts` — four diagnostic routes, each now through the class-carrying door:
  - auto-subscribe POST: `autoSubscribeMissingSymbols(activePositions)`;
  - force-audit POST: `splitByCarriedClass('force_audit', …)`, response adds `symbols_refused_other_class`;
  - I8C subscription health GET: `splitByCarriedClass('health_read', …)`, response adds `symbols_not_on_this_feed`;
  - I7 subscription map GET: `splitByCarriedClass('subscription_map', …)`, response adds `symbols_not_on_this_feed`.
- `b-price-feed-coverage-obj5-passive-trigger.test.ts:705` (NEW Claude's file, called out in the channel) — the one call site passes `[{ symbol: 'DOT/USD', assetClass: 'crypto_spot' }]`.

**His open question, answered by census.** Readers of per-symbol feed state outside the adapter: the I8C health GET and the I7 subscription-map GET read it **per open position** — both would have reported an xStock as subscribed and ticking off the coin's feed, so both are folded in above. The I7 map's `allFirstTickSymbols` / `allSubscribedSymbols` are the feed's own global lists, not a per-position health claim, and stay as they are. `active-session-reset.ts` reads counts only. Instrument: `grep -n "getFirstTickReceivedSymbols\|getI7SubscriptionMap\|getI8CSubscriptionHealth\|getSubscribedSymbols\|symbolStats" server/**/*.ts` at the ref. **NOT RE-READ** by a second reader.

**Caveat, stated:** the live half of these routes reads the old `trades` table, whose `asset_class` carries a DB default `crypto_spot` (`shared/schema.ts:794`, table `trades` from `:785`). A live row written without a class would read as crypto here. Live mode is Phase 21; carried to Step 10 with the trade-table default work.

**Tests** — `b-symbol-class-identity-p13-feed-intent.test.ts` F1–F5 (file 17/17):
- F1 an xStock position on a coin's ticker is never audited, never on the wire, and comes back `refused` (mutation: the split puts every entry in `carried`);
- F2 POSITIVE CONTROL — a crypto position on the same ticker is audited and subscribed; mixed input keeps only crypto;
- F3 a missing / null / unknown class is refused, never read as crypto; duplicates collapse; every refusal counted;
- F4 `ensureCoverageForOpenPositions` passes each stored row's class through, paper and live;
- F5 source fence on `routes.ts` — the four routes call the door with the carried list; no `const allSymbols = [...new Set([` and no bare `positionSymbols` map remain; with a NEGATIVE CONTROL showing the fence readers see a planted bare list.

### Condition (a) — CI
Recorded per job when the run at the re-land completes. Until then: **no green Test Suite exists at the ready-at ref.**

### P2(b) — the fence vocabulary widened (his item 3)
`SYMISH` was `/sym/i`; it is now `/sym|pair|ticker|instrument/i`, because a shared ticker is the same key whatever the variable is called. New controls: `${assetClass}|${pair}`, `${ticker}:${cls}`, `${p.assetClass}|${p.instrument}`, each caught. Census unchanged: no new offender, every allowance still seen exactly once.

### The P13 release callers — corrected (his item 6)
The G5b packet cited `:1221` / `:1287`; both are wrong at the ref. The two orphan-sweep release sites in `server/services/active-engine-service.ts` are:
| line | text |
|---|---|
| `:1244` | `krakenWebSocketAdapter.releaseIntentReason(orphan.assetClass, orphan.symbol, 'open'); // P13: refused for an xStock` |
| `:1310` | `krakenWebSocketAdapter.releaseIntentReason(orphan.assetClass, orphan.symbol, 'open');` |

### Confirmed without change
The `imf-metrics.ts.patch` deletion (his item 5) and the `reconcileIncompleteTrades` fold-in (b) from the G5a record (his item 4).

### Judgement calls, carried
- `ClassedSymbol.assetClass` stays `unknown`: the refusal must reach the runtime check, and a tighter type would let tsc hide the very input the door refuses. The tighter type is homed with the P12 follow-up that retires the legacy price-skip reader. ⛔ **SUPERSEDED at Step 11 (Langston, Discord 1579342217196077077): no work — the type stays `unknown`; this homing has no home and needs none (completion report, left-open item 6).**
- The refusal counters (G4 FINDING-2, the G5a counter, and now `splitByCarriedClass`'s refusals, which share `carriesClass`'s count) are decided at **Step 10 as reader-or-delete — not deferred again.** Any reader says it counts one process since boot.

## G5b condition (b) — FAIL, re-folded (Langston, Discord `1577759120868507731`)
His ruling: the fold-in split four routes, but six more sites built a per-position list from tickers alone, and a source fence looking for a literal is not the instrument. **Either split at those sites, or have the doors take a type so tsc finds every caller.** Both are done here.

### The doors take a brand, so the compiler finds every caller
`kraken-websocket-adapter.ts` adds `export type FeedCarriedSymbol = string & { readonly __carriedByKrakenWsFeed: true }`. Its only producer is `splitByCarriedClass`, which mints it **after** `carriesClass` accepted that entry's stored class:
```ts
// BEFORE
splitByCarriedClass(op, positions): { carried: string[]; refused: string[] } {
  if (this.carriesClass(op, p.assetClass, p.symbol)) { if (!carried.includes(p.symbol)) carried.push(p.symbol); }
// AFTER
splitByCarriedClass(op, positions): { carried: FeedCarriedSymbol[]; refused: string[] } {
  if (this.carriesClass(op, p.assetClass, p.symbol)) {
    // the brand's ONE minting site: reached only after carriesClass accepted this entry's stored class
    if (!carried.includes(p.symbol as FeedCarriedSymbol)) carried.push(p.symbol as FeedCarriedSymbol);
```
Seven doors now take `ReadonlyArray<FeedCarriedSymbol>` instead of `string[]`:
| door | file |
|---|---|
| `getI7SubscriptionMap` | `kraken-websocket-adapter.ts` |
| `auditWebSocketCoverage` | `kraken-websocket-adapter.ts` |
| `validateSymbolMapIntegrity` | `kraken-websocket-adapter.ts` |
| `getI7CoverageMap` | `kraken-websocket-adapter.ts` |
| `getI8CSubscriptionHealth` (optional param) | `kraken-websocket-adapter.ts` |
| `listUnmappableSymbols` | `kraken-symbol-resolver.ts` — ⚠️ **LOCKED-MODULE header (`#1076`); the change is the parameter type and one type-only import, no runtime edge** |
| `auditSymbols` | `kraken-asset-pairs-service.ts` (type-only import) |

`getI8CSubscriptionHealth`'s provider branch keeps a plain `ReadonlyArray<string>`: the provider is already filtered by stored class at `active-execution-engine.ts` (the `setI8COpenPositionsProvider` body, `B-WS-SUBSCRIBE-CLASS-FILTER` OBJ-2 + this batch's stamp-only rule).

**Why a brand rather than `ClassedSymbol` at the doors (judgement call, his to attack):** `ClassedSymbol.assetClass` is `unknown` on purpose (the refusal must reach the runtime check), so a door typed on `ClassedSymbol` would still accept a hand-built `{symbol, assetClass: 'crypto_spot'}` literal and would have to re-run the split inside every door. The brand moves the proof to the one place it is made: a door can only be fed what the split accepted.

### The split at every caller
`routes.ts` — nine per-position sites, each `splitByCarriedClass('<op>', [...paperPositions, ...liveTrades].map(t => ({ symbol: t.symbol, assetClass: t.assetClass })))`, each response adding `symbols_not_on_this_feed`:
`linkage`, `subscription_map`, `coverage_map`, `coverage_audit`, `validate_map`, `health_read`, `force_audit`, `mapping_status`, `pairs_audit`.
`index.ts` — two startup checks: `startup_pairs_audit` (feeds `auditSymbols`; this list was built with `(t: any)`, which **would** pass the brand — found by the census, not tsc) and `startup_unmappable` (feeds `listUnmappableSymbols`).

**Linkage has no typed door**, so it is split per position:
```ts
// BEFORE
const isSubscribed = wsSubscribed.includes(pos.symbol);
... linkageStatus: isSubscribed ? 'LINKED' : 'ORPHANED'
// AFTER
const onThisFeed = krakenWebSocketAdapter.splitByCarriedClass('linkage',
  [{ symbol: pos.symbol, assetClass: pos.assetClass }]).carried.length === 1;
const isSubscribed = onThisFeed && wsSubscribed.includes(pos.symbol);
... assetClass: pos.assetClass, linkageStatus: !onThisFeed ? 'NOT_ON_THIS_FEED' : isSubscribed ? 'LINKED' : 'ORPHANED'
```
Before: an xStock on a coin's ticker read `LINKED` off the coin, and every other xStock read `ORPHANED` and turned health `degraded`. After: both are `NOT_ON_THIS_FEED` and counted in `notOnThisFeedCount`, outside linked/orphaned.

### The other readers of the feed's subscribed list — census, no change
Instrument: `grep -rn "getSubscribedSymbols()\|getFirstTickReceivedSymbols()" server --include=*.ts`, tests excluded. Positive control: it returns the two `routes.ts` sites this fold-in changed.
| site | disposition |
|---|---|
| `core/rtb/ready_to_buy_service.ts` (RTB book-warm) | gated `resolvedAssetClass === 'crypto_spot'` before the read — class-safe |
| `services/live-pricing-adapter.ts` (`wsSubscriptionChecker`, registered in `index.ts`) | returns early unless `assetClass === 'crypto_spot'` — class-safe |
| `services/monitoring/mini-book-integrity-monitor.ts` `runAudit` | audits the feed's own global list, not a position's — no class question |
| `services/verification-test-protocol.ts` | count only |
| `routes.ts` subscription map `allSubscribedSymbols` / `allFirstTickSymbols` | the feed's own global lists (as recorded at G5b) |
**NOT RE-READ** by a second reader.

### Tests
- **NEW `b-symbol-class-identity-feed-carried-brand.test.ts`** — runs the TypeScript compiler API on an in-memory snippet that calls the seven doors, because test files are excluded from tsc and vitest does not type-check (so a `@ts-expect-error` in a test is never graded — see the 🟨 finding below). B1 a bare `string[]` is error 2345 at every door; B2 POSITIVE CONTROL `FeedCarriedSymbol[]` is clean at every door and nothing else in the snippet errors; B3 the escape hatches, stated: a cast and an `any[]` both compile. **Mutation-proved:** widening `getI7CoverageMap` back to `string[]` makes B1 fail.
- **`b-symbol-class-identity-hand-key-fence.test.ts` (iii)** — the brand is minted by a cast at exactly one site (the `splitByCarriedClass` line above), anywhere in `server/` or `shared/`; scanner controls show it catches `as FeedCarriedSymbol`, `<FeedCarriedSymbol>x` and a double cast, and ignores `ReadonlyArray<FeedCarriedSymbol>` in a signature and the type import.
- **`b-symbol-class-identity-p13-feed-intent.test.ts` F5, rewritten as an op census** — names every split site by its op label (nine in `routes.ts`, two in `index.ts`), pins each door's argument, forbids a bare `new Set([` symbol list and the `(t: any)` map, and pins the linkage lines; NEGATIVE CONTROL with a planted bare list and an unlisted op. **This fence does not prove the doors safe — the compiler test does; it makes an added, removed or renamed site visible.**
- **Mutation run, both fences:** a cast at a door (`getI7CoverageMap(paperPositions.map(t => t.symbol) as FeedCarriedSymbol[])`) plus a renamed op → F5 routes and (iii) both FAIL; restored → pass.
- 3 files, 29/29. tsc 314 (baseline unchanged).

### Honest limits
- **A cast compiles** — fenced to one site by (iii).
- **An `any[]` argument compiles** — not fenceable by type; the census found the one site (`index.ts` startup audit) and it is now split. A future `any` caller would not be caught by anything here.
- **The `trades` default.** The live half of these sites reads the old `trades` table, whose `asset_class` has DB default `'crypto_spot'` (`shared/schema.ts:794`). A live row written without a class would read as crypto and pass the split. No live row exists — live mode is Phase 21 — so this relies on that, stated rather than assumed; carried to Step 10 with the trade-table default work.
