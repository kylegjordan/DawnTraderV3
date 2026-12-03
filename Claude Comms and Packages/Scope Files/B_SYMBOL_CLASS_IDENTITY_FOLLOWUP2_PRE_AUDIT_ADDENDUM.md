# B-SYMBOL-CLASS-IDENTITY (#1024) — FOLLOW-UP 2 — STEP-2 ADDENDUM

change-class: architecture (inherits row 19's declared class; this is an addendum to `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md`, not a new batch)
owner: CC-A · placed: `SPRINT_TO_LIVE_PLAN.md` row 19, after follow-up 1, before row 19's Step 11 (`RUNNING_ISSUES` #1024, 2026-12-02 entries)
ref read: `origin/migration/aws-supabase` at `c7d68158a` (every `path:line` below resolves there)

## 1. WHAT THIS FOLLOW-UP IS FOR

The telemetry aggregator keeps one pair-telemetry store, and one z-score history beside it, keyed by the bare ticker (`telemetry-aggregator.ts:128`, `:137`). The main body of row 19 moved every other colliding store onto the instrument key (`assetSymbolKey`, `server/markets/asset-symbol-key.ts:53`); this store was missed by the pre-audit's §6.1 census and found by CC-C (pre-audit §6.1, last row). A coin and an xStock that share a ticker (measured at staging: CVX/USD, DASH/USD) share one record list and one composite score, and that score ranks the FX5 scanner's ideal pool.

**Provenance (read before choosing the fix):** one store for both classes is deliberate. `B-4.7` (#162/#163, `BATCH_CATALOG.md:358`) replaced the per-class-instance plan with a single store whose records carry an at-write class stamp (`vts-runner.ts:4432-4436`, `:6161-6165`; header note `telemetry-aggregator.ts:31`). The stamp fixed the per-class regime vote (`getDominantRegimeForClass`, `:1233`). It never reached the per-ticker readers. **So the fix keeps B-4.7's single store and changes only its KEY** — the class stamp stays, the store stays shared, and the per-ticker readers stop merging two instruments.

## 2. READER AND WRITER CENSUS — EVERY ACCESS TO THE TWO MAPS

Instrument: `grep -n` over the file at the ref for every `pairTelemetry.` / `pairZScoreHistory.` access and every `for … of this.pairTelemetry` loop (23 sites), then a per-method production-caller `git grep` across `server/`, `client/`, `shared/`, `scripts/` with `server/tests/` reported separately. Positive control on the caller grep: `getTopPairs` returns its known callers in `adaptive-scan-manager.ts` (`:208`, `:285`).

### 2a. Writers (VTS only — the guard at `:206` refuses any other caller)
| site | what | change |
|---|---|---|
| `:216`, `:271` | `recordPairTelemetry` get/set by bare `symbol` | key by `assetSymbolKey(assetClass, symbol)`; the caller already passes `assetClass` (B-4.7) — **refuse when it is absent**, never default |
| `:230`, `:237` | z-history get/set by bare `symbol` | same key |
| `:802`, `:820` | SQL rehydrate get/set | **deleted with its method** (§3) |

VTS callers: open write `vts-runner.ts:6161-6181`, close write `:4435-4450`. Both already pass the class.

### 2b. Live readers
| method | line | production caller | uses the key? | change |
|---|---|---|---|---|
| `getTopPairs` → `getTopPairsWithPool` | `:916`, `:926` (loop `:932`) | `adaptive-scan-manager.ts:208`, `:285` | yes — returns tickers to the crypto scanner | **filter to `crypto_spot` keys, return the ticker** |
| `getAvailableIdealPoolCount` | `:966` (loop `:972`) | `adaptive-scan-manager.ts:201` | yes | **same filter** |
| `getRotationalPairs` → `getRotationalPairsWithPool` | `:992`, `:1009` (lookup `:1016`) | `adaptive-scan-manager.ts:218` | looks up each Kraken-map ticker | **look up `assetSymbolKey('crypto_spot', ticker)`** |
| `getCompositeScore` | `:893` (lookup `:894`) | internal only (`:926`, `:966`, `:1009` paths) | yes | takes the key, not a ticker |
| `getRankedPairs` | `:1300` (loop `:1319`) | `routes.ts` | emits the map key | return ticker **and** class from the key |
| `computeMappingDrift` | `:436` (loop `:480`) | `routes.ts` | values only | none |
| `getDominantRegimeForClass` | `:1233` (loop `:1239`) | `routes.ts`, `market-indicators.ts` | values + stamp | none |
| `getTelemetrySummaryWithCoefficients` | `:1498` (`.size` `:1570`) | `routes.ts` | size only | none |
| pair count | `:171` | `asset-class-instances.ts` path | size only | none |
| `flushStaleTelemetry` | `:617` | init, `:1678` | clears | none |

### 2c. No production caller (rule-18 candidates — deleted in this follow-up)
| method | line | only callers outside the file |
|---|---|---|
| `computeRegimeEntropy` (+ private `persistEntropyAudit` `:395`) | `:332` (loop `:345`) | none |
| `writeTelemetrySnapshot` | `:635` (loop `:658`) | none |
| `rehydrateTelemetryState` (class method — live-mode SQL rehydrate, bare keys) | `:788` | none; a doc comment in `server/tests/integration/telemetry_provenance_patch.test.ts:10` |
| `getPairsBySource` | `:1094` (loop `:1098`) | only `getSourceMetrics` |
| `getSourceMetrics` | `:1120` (lookup `:1130`) | none |
| `getTimeframeEfficiencyReport` | `:1169` | `server/tests/unit/telemetry-aggregator.test.ts:173`, `:194` |
| `getAllPairStats` | `:1278` (loop `:1281`) | `server/tests/unit/telemetry-aggregator.test.ts:28`, `:40`, `:209`; `adaptive-scan-manager.test.ts:140` |
| `clear()` (**A11**) | `:1441` | `server/tests/unit/telemetry-aggregator.test.ts:207` → re-pointed to `_clearPairTelemetryForTests` (`:1219`) |

⚠️ **Not to be confused:** the module-level function `rehydrateTelemetryState(instance)` (`:1656`, called `:1680`) is LIVE — it restores only `cascadeHistory`. Only the class method of the same name at `:788` is dead.
The tests that call `getAllPairStats` / `getTimeframeEfficiencyReport` are rewritten against live readers or removed with the method; each removal is listed in the change list.

### 2d. The persistence repository (`telemetry-repository.ts`)
| export | line | production callers |
|---|---|---|
| `loadRecentTelemetry` | `:132` | 1 — the dead `:788` method (`telemetry-aggregator.ts:799`) ⇒ **dead with it** |
| `loadTelemetryBySymbol` | `:161` | 0 |
| `saveTelemetryBatch` | `:249` | 0 |
| `getTelemetryStatsByRegime` | `:299` | 0 |
| `verifyTelemetryChecksum` | `:92` | 0 |
| `computeTelemetryChecksum` | `:77` | internal to `saveTelemetryRecord` (`:204`) and `saveTelemetryBatch` (`:271`) — kept |
| `saveTelemetryRecord` | `:195` | `telemetry-aggregator.ts:309` — kept pending §5 |
| `shouldPersist`, `getTrueMode` | `:110`, `:124` | live — kept |

⇒ **The persisted pair telemetry is WRITE-ONLY** once `:788` goes: rows are written and no production code reads them back. (The same table also carries the COST_METRICS rows that `cost-telemetry.ts` reads; that path is untouched.)

## 3. THE PLAN

1. Re-key `pairTelemetry` and `pairZScoreHistory` with `assetSymbolKey`; `recordPairTelemetry` refuses a write with no class (counted, logged, never defaulted).
2. The three scanner readers return `crypto_spot` instruments only, as tickers; `getRotationalPairsWithPool` looks up the classed key. `getRankedPairs` returns ticker + class.
3. Delete §2c and the dead repository readers in §2d (rule 18): `DELETED_COMPONENTS_LOG.md` entry, `.removed` archive copy, blast radius by `git grep` with a positive control, tsc baseline equal.
4. **A10** — remove `successRate` from the pair record (§4).
5. Persisted rows keep writing the bare `symbol` and the existing `asset_class` column — the table is not re-keyed (nothing reads it; §5).
6. Fence: extend the hand-key fence so a new bare-ticker `.get(symbol)` on these two maps fails the test.

Restart effect: the store is in-memory and flushed at init (`:617`, `:1678`), so the deploy starts it empty on the new key. No migration, no cutover read. The ideal pool refills as VTS trades write (already true after every deploy).

## 4. CC-C's A10 / A11 / A12

- **A10 — the VTS open write books `success=false`.** Confirmed at the ref: `profit: undefined` at open (`vts-runner.ts:2781`ff, "Directive 11.6: P&L calculated at exit") and `success: (tradeRecord.profit ?? 0) > 0` at the open write. Provenance (pickaxe on `recordPairTelemetry` in `vts-runner.ts`): the open write arrived in `dc83c1bbc` (2026-01-10), and its `success` input took today's `(profit ?? 0) > 0` form in `2bc1b5d1d` the same day; Directive 11.6 (`5c0e11452`, 2026-01-18) moved P&L to exit, so every open since has fed `success=false`. **Reach:** `successRate` is read only by itself (`:254`, the next record's value), the persistence column (`:297`), the dead rehydrate (`:813`) and the dead `getTimeframeEfficiencyReport` (`:1186`). `getCompositeScore` (`:893`) does not use it. ⇒ **it changes no decision today.** `#1024`'s 2026-12-02 entry filed A10 as an intent question; the provenance read answers it as **legacy, not intent** (outcome 3): the open write predates the directive that moved P&L to exit, so `success=false` at open was never chosen, and the field it feeds is written but never read by any decision. **Disposition: fold (rule 23) — remove `successRate` and the `success` input; the open and close writes stop passing it; the persisted column receives null for pair rows.**
- **A11 — `clear()` has no production caller.** Confirmed (§2c). **Disposition: fold — deleted, test re-pointed.**
- **A12 — an xStock VTS open writes no telemetry while a crypto open does.** Confirmed at the ref: the only open write is inside the crypto eval loop (`vts-runner.ts:6164`); the xStock cycle opens through `registerOpenVtsTrade` with no telemetry call; the close write (`:4435`) serves both classes. Provenance: the crypto open write arrived in `dc83c1bbc` (2026-01-10), four months before the xStock VTS cycle (`914a25e05`, B79.0m.b, 2026-05-11 — first appearance of `registerOpenVtsTrade`); the xStock cycle was built without one. I found no scope, directive or catalog line choosing that — **no record of intent either way** (a search miss, not proof of absence). Reach after this follow-up: an xStock record no longer reaches the scanner (§3 step 2), so the asymmetry touches only the per-class regime vote (`:1233`), `getRankedPairs` and `computeMappingDrift` — an open xStock trade adds no vote sample until it closes. **Disposition: decision required — no code change in this follow-up; put to Langston at this gate (withdraw, or a decision item for Kyle).**

## 5. NEW FINDING — PERSISTED PAIR TELEMETRY IS WRITE-ONLY

After §3 step 3 the `saveTelemetryRecord` path writes rows nobody reads. Two honest options: (a) keep the writer as a record a Phase-25 calibration might want, or (b) remove it as written-but-never-read, which also trims the table that `B-DB-SIZE-RELIEF` is watching. **My recommendation: (a) keep it for now, record it as written-but-never-read in the System Impact Map, and put the keep/remove call to Kyle as a proposal for his list** — removing a data record is not this follow-up's scope, and a new batch needs his agreed list.
DISPOSITION: decision required — no work in this follow-up; proposal to Kyle via PM, on `#1024`.

## 6. OPEN QUESTIONS — LABELLED

- **HYPOTHESIS — NOT RE-READ:** xStock-keyed entries written by VTS can occupy ideal-pool slots that the crypto scan then cannot use. At the ref, `getNextScanBatch` puts `idealPairs` straight into the batch with no filter against the Kraken map (`adaptive-scan-manager.ts:208`, `:241`); where an xStock ticker is then dropped downstream has not been traced. Staging showed `Ideal=37` with no refill line. The fix in §3 step 2 removes the mechanism either way; Step 7 will compare the ideal-pool count before and after the deploy.
- **UNVERIFIED — BTC/XBT:** VTS writes the canonical ticker (BTC/USD) while the scanner's Kraken map may carry XBT/USD; if so, the rotational lookup (`:1016`) would never find bitcoin's telemetry. Traced in Step 3 before the re-key lands; if real, the lookup goes through the existing canonicalizer, folded into this follow-up (disposition 1).

## 7. NOT RE-READ — AND THE REVIEWER RECORD

No fresh reader was spawned for this addendum. The census in §2 is a mechanical grep with a positive control; the two load-bearing claims that are not mechanical (the §6 hypothesis and the BTC/XBT question) are labelled above and are not used to justify any change — §3 stands on §1 and §2 alone.
