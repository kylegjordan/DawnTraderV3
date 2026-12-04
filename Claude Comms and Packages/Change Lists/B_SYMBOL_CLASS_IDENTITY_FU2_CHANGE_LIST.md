# B-SYMBOL-CLASS-IDENTITY (#1024) — FOLLOW-UP 2 — STEP-4 CHANGE LIST

**Code under review:** `4df40d4ec` on `origin/migration/aws-supabase` ("B-SYMBOL-CLASS-IDENTITY Step 3 (follow-up 2): re-key the telemetry store to class|ticker (#1024)"), parent `44654c8ae`. Read it as `git diff 4df40d4ec~1 4df40d4ec`. *(Corrected at r1: this line first named `9b58ece8d` / `d66986136`, the pre-rebase local shas, which are not on origin. The content is the same commit rebased.)* **Step-4 r1 fix:** `a9ea042a2` — see §8. 30 files, all tracked (`git status --porcelain` shows only `.claude/launch.json` untracked, which is local config and not part of the batch).
**Implements:** addendum r2, Langston PROCEED `1578239493226504275`, conditions C-1..C-4.

## THE DISPATCH HEADER

| # | field | value |
|---|---|---|
| i | **declared change-class** | `architecture` (row 19's declared class; follow-up 2 is an addendum, not a new batch) |
| iii | **Step-2 reference** | `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_PRE_AUDIT_ADDENDUM.md` (r2) on top of `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` |

**ii — the `architecture` doc set, row by row (state at this ref):**

| document | state |
|---|---|
| batch SCOPE | present — `Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` |
| batch PRE_AUDIT | present — `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` + the follow-up 2 addendum (r2) |
| COMPLETION_REPORT | absent — owed at Step 11 (the batch's first close is still ahead; the main body stopped at Step 10) |
| `BATCH_CATALOG.md` | present for the main body; follow-up 2 line owed at Step 10 |
| `PHASE_HISTORY.md` | present for the main body; follow-up 2 line owed at Step 10 |
| `SYSTEM_MANUAL.md` | required at Step 10 — the store's key changes from ticker to instrument, and `successRate` leaves the record |
| `SYSTEM_IMPACT_MAP.md` | required at Step 10 — the telemetry store's key, the pair-count meaning, the removed readers, the scanner class filter |
| `CHANGES_AND_FIXES.md` | judged at Step 10 (entry expected) |
| `RUNNING_ISSUES.md` | updated in this commit — `#1024` A12 withdrawal recorded on the margin |
| `DELETED_COMPONENTS_LOG.md` | updated in this commit — entry dated 2026-12-04 + two `.removed` archives |
| `SPRINT_TO_LIVE_PLAN.md` row 19 | required at Step 10 |
| `PHASE_19_PLAN.md` | N/A — no row for this batch there |
| shared `MEMORY.md`, `MEMORY_CC_A.md`, Langston's `MEMORY.md` | required at Step 10 |
| `GOVERNANCE_EXCEPTIONS.md` | no open row; none needed |

---

## 1. THE STORE IS KEYED BY INSTRUMENT

`server/services/telemetry-aggregator.ts`. Both per-pair maps (`pairTelemetry`, `pairZScoreHistory`) are keyed by `assetSymbolKey(assetClass, ticker)` — the existing builder in `server/markets/asset-symbol-key.ts`, which also canonicalises the ticker. No key is built by hand.

**Constructor — `scanClass` is required, no default (addendum §3a):**
```ts
// BEFORE: no constructor; every instance read every class.
// AFTER
private readonly scanClass: AssetClass;
private _refusedNoClassCount = 0;
constructor(scanClass: AssetClass) {
  if (!isValidAssetClass(scanClass)) {
    throw new Error(`[B-SYMBOL-CLASS-IDENTITY][Telemetry] TelemetryAggregatorService needs a valid scanClass; got ${String(scanClass)}`);
  }
  this.scanClass = scanClass;
}
```
Sites, 19 by `git grep -n "new TelemetryAggregatorService("` (addendum §3a table; r2 said 18, corrected to 19 in this commit): the singleton passes `crypto_spot`; `asset-class-instances.ts` passes each bootstrap's own class; the proof script and the tests pass the class each one means. tsc is the backstop for any site the grep missed.

**`recordPairTelemetry` — a write must name its class; a bad class is refused and counted, never defaulted:**
```ts
// BEFORE
const existing = this.pairTelemetry.get(symbol) || [];
...
const zHist = this.pairZScoreHistory.get(symbol) ?? { volZ: [], trendZ: [] };
this.pairZScoreHistory.set(symbol, zHist);
...
this.pairTelemetry.set(symbol, recent);

// AFTER
let key: string;
try {
  if (!isValidAssetClass(data.assetClass)) {
    throw new Error(`invalid assetClass ${String(data.assetClass)}`);
  }
  key = assetSymbolKey(data.assetClass, symbol);
} catch (err) {
  this._refusedNoClassCount++;
  console.warn(`[B-SYMBOL-CLASS-IDENTITY][Telemetry][REFUSED] write for symbol=${symbol} refused: ...`);
  return;
}
...
const existing = this.pairTelemetry.get(key) || [];
const zHist = this.pairZScoreHistory.get(key) ?? { volZ: [], trendZ: [] };
this.pairZScoreHistory.set(key, zHist);
this.pairTelemetry.set(key, recent);
```
The refusal sits after the M70 caller guard and before the write counters, so a refused write does not count as an accepted one. `PairTelemetry.assetClass` is now required (was optional).

`toSpotClassKey(assetClass)` throws for any class without a canonical strategy map and fee row (only `crypto_spot` and `xstock_spot` have them), so the per-class reads cannot silently fall into the wrong row.

## 2. THE SCANNER READERS SEE ONLY THEIR OWN CLASS (addendum §3 step 2, B-1)

```ts
// getCompositeScore — BEFORE
getCompositeScore(symbol: string): number {
  const entries = this.pairTelemetry.get(symbol);
// AFTER
getCompositeScore(assetClass: AssetClass, symbol: string): number {
  return this.scoreOfEntries(this.pairTelemetry.get(assetSymbolKey(assetClass, symbol)));
}
private scoreOfEntries(entries: PairTelemetry[] | undefined): number { /* the old body, unchanged */ }

// getTopPairs — BEFORE
for (const [symbol, entries] of this.pairTelemetry.entries()) {
  ...
  const score = this.getCompositeScore(symbol);
// AFTER
for (const [key, entries] of this.pairTelemetry.entries()) {
  const { assetClass: keyClass, symbol } = parseAssetSymbolKey(key);
  if (keyClass !== this.scanClass) continue;
  ...
  const score = this.scoreOfEntries(entries);

// getAvailableIdealPoolCount — same filter:
if (parseAssetSymbolKey(key).assetClass !== this.scanClass) continue;

// getRotationalPairsWithPool — BEFORE
const entries = this.pairTelemetry.get(symbol);
// AFTER
const entries = this.pairTelemetry.get(assetSymbolKey(this.scanClass, symbol));
```
The readers still return the bare internal ticker, so their callers (the scan manager, FX5) are unchanged. `scoreOfEntries` is the old `getCompositeScore` body moved verbatim; the score maths is not touched.
`getRankedPairs` now returns each row's `assetClass` beside the ticker (it is how read 3 tells instruments apart).

**`getPairCount()` and the summary `.size` now count instruments, not tickers** (addendum §3 step 8). Their two readers (`asset-class-instances.ts` stats) are diagnostic only. A ticker traded as a coin and as an xStock now counts twice. Recorded for the System Impact Map at Step 10.

## 3. DELETED (rule 18) — addendum §2c, §2d, A10, A11

Full list, locations at `5def4acd1` and blast radius in `DELETED_COMPONENTS_LOG.md` (2026-12-04 entry); code archived to two `.removed` files. In short:
- **aggregator:** `computeRegimeEntropy` + `persistEntropyAudit`, `writeTelemetrySnapshot`, the class method `rehydrateTelemetryState` (it put database rows back under a bare ticker on boot — the dangerous one), `getPairsBySource`, `getSourceMetrics`, `getTimeframeEfficiencyReport` (+ the `TimeframeEfficiency` type), `getAllPairStats`, `inferSignalType`, `inferStrategy`, `clear()` (A11), the field `minSamples`, the unused `rehydrated` flag, and the unused imports `loadRecentTelemetry`, `getTypeForStrategy`, `selectPrimaryStrategy`.
- **repository:** `verifyTelemetryChecksum`, `loadRecentTelemetry`, `loadTelemetryBySymbol`, `getTelemetryStatsByRegime`.
- **A10:** the `successRate` field and the `success` write input. The persistence call no longer passes `successRate`, so the `success_rate` column in `telemetry_history` is null for every new row. Paper mode writes no rows at all (`shouldPersist()` false; 2 rows on staging, addendum §5), so nothing observable changes today; whether the column and the writer stay is the §5 decision, which goes to Kyle via PM with that caveat stated.

**Kept, deliberately:** the persistence writer (`saveTelemetryRecord` and its helpers), the module-level `rehydrateTelemetryState(instance)` (no database read any more), `flushStaleTelemetry`, `_clearPairTelemetryForTests`.

**Blast radius:** `git grep` of all 13 removed names over `server shared client scripts` returns no code hits; positive control `getCompositeScore\|getPatternTypeForEntry` returns hits in the aggregator, the replay test and the aggregator test (log entry). tsc 314/314, baseline unchanged.

## 4. KD-121 FIXTURES — REBUILT, AND THE BYTE DIFF (addendum §3 step 7, NOT RE-READ (i))

Rebuilt by `kd121_build_fixtures.py` from CC-C's raw captures, on the `class|ticker` key, with no `successRate`. Every field-path difference between the old and new fixtures:

| file | change | count |
|---|---|---|
| `events.json` | `header.rebuilt_for` added | 1 |
| `events.json` | M1 `expect_bad` 2 → 4 entries (C-2, below) | 1 |
| `events.json` | **M3 removed** | 1 |
| `events.json` | M4 `expect_bad` `score:TT/USD` → `score:xstock_spot\|TT/USD` | 1 |
| `snap1/2/3.json` | `expected.perSymbol` re-keyed to `class\|ticker`, `successRate` dropped from each | 134 / 135 / 141 keys |
| `snap1/2/3.json` | `expected.source` text updated to describe the instrument-keyed reimplementation | 1 each |
| `snap1/2/3.json` | `pairs[].assetClass` added | 134 / 135 / 141 entries |

Nothing else moved: the event stream, the timestamps, the restart-719 stamp, the scores and the per-key sample counts are byte-equal in value. So §2e's claim — the rebuild moves keys only — holds, with three named exceptions, each a consequence of this change:
- **M3 dropped.** It mutated a winning close and expected `successRate:AMZN/USD` to go bad. `successRate` no longer exists, so M3 has no output it could break; keeping it would be a mutation that cannot fail. Removed rather than re-pointed.
- **`pairs[].assetClass` added.** `getRankedPairs` now returns the class, so the expected ranked list carries it.
- **The raw captured events still carry `data.success`.** They are captures and stay as captured; the aggregator no longer reads that key.

**C-2 — met, and said plainly:** M1 relabels POPCAT/USD's one event from crypto to xStock. Its post-rebuild `expect_bad` is exactly the set you pre-registered: `["set","sampleCount:crypto_spot|POPCAT/USD","pairCount.crypto_spot","pairCount.xstock_spot"]`. The builder already carried that set when the rebuild ran; I did not derive it from the rebuilt output.

## 5. TESTS

**C-1 — the behavioural same-ticker, two-class test** (`server/tests/unit/b-symbol-class-identity-fu2.test.ts`, ticker `CVX/USD`):
- (i) one ticker written under two classes is two store entries;
- (ii) a `crypto_spot` instance sees only crypto in `getTopPairs` and `getAvailableIdealPoolCount`;
- (iii) `getRotationalPairsWithPool` resolves the scanner-class key for the ticker;
- (iv) a class-less write is refused, counted, and leaves the store unchanged.

**BTC/XBT trace (addendum §6, was UNVERIFIED) — clean.** `BTC/USD`, `XBT/USD`, `XXBTZUSD`, `BTCUSD`, `XBTUSD` all build the one key `crypto_spot|BTC/USD`; control: `ETH/USD` builds a different key. Writes under two XBT spellings give `getPairCount() = 1`, a score above 0.6 at `BTC/USD`, 0 at unwritten `ETH/USD`, and `getTopPairs = ['BTC/USD']`. So the rotational lookup finds bitcoin's telemetry whatever spelling the scanner uses; no canonicaliser change was needed.

**Hand-key fence (addendum §3 step 6):** reads the aggregator source and fails on any `.get/.set/.has/.delete` on the two maps whose key is not `assetSymbolKey(...)` or a variable assigned from it, or on such a variable being reassigned. Non-vacuity floor: it must see at least 6 accesses. Three mutation proofs: a bare-ticker access, a hand-built key, and a reassigned key variable are each caught.
**Known limit:** it tracks key variables by name across the whole file, so a `key` built correctly in one method would whitelist a different `key` variable of the same name in another. It also does not look at `.entries()` iteration, which builds no key.

**Existing tests:** `success` / `successRate` literals stripped (A10); readers now expect the internal ticker; deleted-method tests removed or re-pointed (`clear()` → `_clearPairTelemetryForTests`).
**Results:** touched tests 124/124 passing; tsc 314/314, baseline unchanged.
**Tests are outside the tsc check's scope:** the editor shows downlevel-iteration warnings (TS2802) on the spread-of-`Set`/`matchAll` lines in the new test file; vitest runs them fine and the tsc baseline does not cover `server/tests`. Stated so the warnings are not read as hidden tsc errors.

## 6. STEP 7 — HOW IT WILL BE SHOWN (addendum §6)

- **C-4 — met.** Read 2 (pre-fix level read) was taken at 2026-12-04T02:43:34Z, before any deploy of this code. Record: `Scope Files/B_SYMBOL_CLASS_IDENTITY_FOLLOWUP2_READ2_PREFIX.md`. Ideal set 26 tickers: 18 xStock-only, 8 crypto-only, 0 colliding. Control: `Available=26` equals the scanner log line at 02:43:38. JSON at Helsinki `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/ranked_pre_0243.json`.
- **Read 1** — offline replay, old code vs new code, over the KD-121 chain plus a CVX/DASH collision pair; run before the deploy.
- **Read 3 — C-3 pre-registered here, before the data:** taken once the store is warm after the deploy, all from one `/api/pairs/ranked` response and the scanner log line nearest it:
  - PASS needs all of: no non-crypto key in the reconstructed crypto ideal set; the log's `Available=` equals the crypto-only count; distinct instrument keys ≥ distinct tickers.
  - **Positive control, same instant:** xStock keys in the ranked list must be non-zero, and for every ticker that appears under both classes both keys must be present. **If the xStock count is zero, the read is unreadable — not a pass** — and is retaken later.
- No `DEPLOY_WINDOWS` row is owed (each read is a single-lifetime level read).

## 7. WHAT I WANT ATTACKED

1. **`scoreOfEntries` in `getTopPairs`** is now passed the full `entries`, as the old `getCompositeScore(symbol)` was (it re-read the full list by key). Confirm I kept that rather than switching to `recent`.
2. **The refusal placement** — after the M70 guard, before the counters. Is a refused write correctly invisible to `_recordCount`?
3. **M3 removed rather than re-pointed.** Is there a mutation of a remaining output that would cover what M3 covered? I found none: M3's only target was `successRate`.
4. **The fence's by-name limit** — acceptable as stated, or does it need per-method scoping now?

## NOT RE-READ

No fresh reader was spawned for this change list. Load-bearing and **NOT RE-READ:** the byte-diff claim in §4 (that only the listed paths changed) — produced by a field-path walk over the old and new fixtures, both at the refs above, so you can rerun it; and the §3 blast-radius greps (stated with their control).

## 8. STEP-4 r1 — LANGSTON CHANGES-NEEDED `1578318643786285078`, BOTH ITEMS

**Fix commit:** `a9ea042a2` on `origin/migration/aws-supabase`. Read it as `git diff a9ea042a2~1 a9ea042a2`. Three files.

**(a) The three M53 literals in `server/tests/unit/directive-11.0E.2.test.ts`.** They omitted the now-required `assetClass` and carried the deleted `successRate`. Test files sit outside the tsc include (`tsconfig.json:3`), so nothing flagged them. M53's subject (PairTelemetry carries `source`) survives, so the probe is re-pointed, not removed. Same hunk three times:
```
       const telemetryEntry: PairTelemetry = {
         symbol: 'BTCUSD',
+        assetClass: 'crypto_spot',
         finalScore: 0.75,
 ...
         sampleCount: 5,
-        successRate: 0.6,
         avgDecayedStrength: 0.95,
```
(`simulationEntry` ETHUSD `successRate: 0.5`, `liveEntry` ETHUSD `successRate: 0.65` — same change.)

**(b) `SCANNER_PARAMS.TELEMETRY.MIN_SAMPLES` in `server/config/system-guards.ts`.** Its only consumer was the private `minSamples` field deleted in `4df40d4ec`. Deleted at the find (rule 18):
```
     HISTORY_WINDOW_MS: 86400000,    // 24-hour history for telemetry
-    MIN_SAMPLES: 3,                 // Minimum samples for reliable ranking
   },
```
Census: `git grep -n MIN_SAMPLES -- server shared client scripts` at `a9ea042a2` returns two unrelated locals only (`telemetry-aggregator.ts` drift check `= 10`, `calibration_report_service.ts` `= 10`). Positive control, same instrument at `a9ea042a2~1`: it also returns the `system-guards.ts` line. The `DELETED_COMPONENTS_LOG.md` follow-up 2 entry carries a row for the key and the M53 note in its blast-radius paragraph.

**Evidence:** `npx vitest run` on `directive-11.0E.2`, `b-symbol-class-identity-fu2`, `directive-11.4B.2-R1`, `kd121-telemetry-replay` — 4 files, 49 passed. tsc baseline 314 = 314.

**Carries named, not done in this commit:**
- the fence's `.entries()` destructuring gap — carried as you allowed (non-blocking); its home is the Step-11 owed list.
- `toSpotClassKey` throw placement — a note on the perp wire-in row, written at Step 10.
- `PersistedCostRecord` (`cost-telemetry.ts:42-59`) as a dead remnant, and the `telemetry_history.success_rate` column's fate — recorded at Step 10.
- the System Manual and System Impact Map lines that still describe `MIN_SAMPLES` (3) as "declared but not applied" are rewritten at Step 10.
