# B-SYMBOL-CLASS-IDENTITY (#1024) — FOLLOW-UP 2 — STEP-2 ADDENDUM (r2)

change-class: architecture (inherits row 19's declared class; this is an addendum to `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md`, not a new batch)
owner: CC-A · placed: `SPRINT_TO_LIVE_PLAN.md` row 19, after follow-up 1, before row 19's Step 11 (`RUNNING_ISSUES` #1024, 2026-12-02 entries)
ref read: `origin/migration/aws-supabase` at `dc4beb50b`. Every cited source file is byte-identical to r1's ref `c7d68158a` (`git diff --stat c7d68158a dc4beb50b` over `telemetry-aggregator.ts`, `vts-runner.ts`, `adaptive-scan-manager.ts`, `market-indicators.ts`, `asset-class-instances.ts`, `telemetry-repository.ts`, `kd121-telemetry-replay.test.ts` is empty), so r1's line numbers still resolve.
revision: r2 answers Langston's CHANGES NEEDED on r1 (Discord `1578198582677344330`): B-1 → §3 step 2 + §3a · B-2 → §3 step 5 + §5 · B-3 → §2e + §3 step 7 · B-4 → §6. A12 is withdrawn (§4). Everything else in r1 stands unless marked **r2**.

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
| `getTopPairs` → `getTopPairsWithPool` | `:916`, `:926` (loop `:932`) | `adaptive-scan-manager.ts:208`, `:285` | yes — returns tickers to the scanner | **r2: filter to keys of `this.scanClass`** (§3a), return the ticker |
| `getAvailableIdealPoolCount` | `:966` (loop `:972`) | `adaptive-scan-manager.ts:201` | yes | **r2: same filter** |
| `getRotationalPairs` → `getRotationalPairsWithPool` | `:992`, `:1009` (lookup `:1016`) | `adaptive-scan-manager.ts:218` | looks up each Kraken-map ticker | **r2: look up `assetSymbolKey(this.scanClass, ticker)`** |
| `getCompositeScore` | `:893` (lookup `:894`) | internal only (`:926`, `:966`, `:1009` paths) | yes | takes the key, not a ticker |
| `getRankedPairs` | `:1300` (loop `:1319`) | `routes.ts:703`, `:1885` | emits the map key | return ticker **and** class from the key (**r2:** `symbol` stays the ticker; the `:708-710` Set at the first caller collapses a colliding pair to one ticker, which is what that caller wants — recorded in the change list) |
| `computeMappingDrift` | `:436` (loop `:480`) | `routes.ts` | values only | none |
| `getDominantRegimeForClass` | `:1233` (loop `:1239`) | `routes.ts`, `market-indicators.ts` | values + stamp | none |
| `getTelemetrySummaryWithCoefficients` | `:1498` (`.size` `:1570`, **r2:** `.values()` loop `:1531`) | `routes.ts` | values + size | none — but `.size` now counts instruments, not tickers (§3 step 8) |
| pair count | `:171` | `asset-class-instances.ts:319`, `:337` | size only | none — counts instruments (§3 step 8) |
| `flushStaleTelemetry` | `:617` | init, `:1678` | clears | none (**r2:** its stale comment at `:620` is corrected) |

### 2c. No production caller (rule-18 candidates — deleted in this follow-up)
| method | line | only callers outside the file |
|---|---|---|
| `computeRegimeEntropy` (+ private `persistEntropyAudit` `:395`) | `:332` (loop `:345`) | none (**r2:** `/api/system/entropy` reads a different source; it sits on an off-limits page and is not touched) |
| `writeTelemetrySnapshot` | `:635` (loop `:658`) | none |
| `rehydrateTelemetryState` (class method — live-mode SQL rehydrate, bare keys) | `:788` | none; a doc comment in `server/tests/integration/telemetry_provenance_patch.test.ts:10` |
| `getPairsBySource` | `:1094` (loop `:1098`) | only `getSourceMetrics` |
| `getSourceMetrics` | `:1120` (lookup `:1130`) | none |
| `getTimeframeEfficiencyReport` | `:1169` | `server/tests/unit/telemetry-aggregator.test.ts:173`, `:194` |
| `getAllPairStats` | `:1278` (loop `:1281`) | `server/tests/unit/telemetry-aggregator.test.ts:28`, `:40`, `:209`; `adaptive-scan-manager.test.ts:140` |
| `clear()` (**A11**) | `:1441` | `server/tests/unit/telemetry-aggregator.test.ts:207` → re-pointed to `_clearPairTelemetryForTests` (`:1219`) |

⚠️ **Not to be confused:** the module-level function `rehydrateTelemetryState(instance)` (`:1656`, called `:1680`) is LIVE — it restores only `cascadeHistory`. Only the class method of the same name at `:788` is dead.
The tests that call `getAllPairStats` / `getTimeframeEfficiencyReport` are rewritten against live readers or removed with the method; each removal is listed in the change list. **r2:** two more test touches the deletions force — the `telemetry_persistence_sql.test.ts:17` import of a deleted repository export, and the `b-db-regime-enum-align-writer.test.ts:22` mock that stubs one.

### 2d. The persistence repository (`telemetry-repository.ts`)
| export | line | production callers |
|---|---|---|
| `loadRecentTelemetry` | `:132` | 1 — the dead `:788` method (`telemetry-aggregator.ts:799`) ⇒ **dead with it** |
| `loadTelemetryBySymbol` | `:161` | 0 |
| `saveTelemetryBatch` | `:249` | 0 |
| `getTelemetryStatsByRegime` | `:299` | 0 |
| `verifyTelemetryChecksum` | `:92` | 0 — deleted |
| `computeTelemetryChecksum` | `:77` | internal to `saveTelemetryRecord` (`:204`) and `saveTelemetryBatch` (`:271`) — kept; **r2:** after the deletion it is written with no verifier, recorded beside §5 |
| `saveTelemetryRecord` | `:195` | `telemetry-aggregator.ts:309` — kept pending §5 |
| `shouldPersist`, `getTrueMode` | `:110`, `:124` | live — kept |

⇒ **The persisted pair telemetry is WRITE-ONLY** once `:788` goes: rows are written and no production code reads them back. (The same table also carries the COST_METRICS rows that `cost-telemetry.ts` reads; that path is untouched.)

### 2e. **r2 (B-3) — the KD-121 replay suite reads the bare-ticker key, and r1's census missed it**
`server/tests/unit/kd121-telemetry-replay.test.ts` (from `B-VTS-RESTART-REPLAY-PROOF`) constructs the service (`:62`), replays the committed event chain through `recordPairTelemetry`, and asserts against committed snapshots. Every assertion keyed by ticker moves with this follow-up:
| what it reads | form today | after |
|---|---|---|
| ranked set and order | `ranked.map(p => p.symbol)` | instrument key from the ticker + class `getRankedPairs` returns |
| ranked lookup | `new Map(ranked.map(p => [p.symbol, p]))` | keyed by instrument |
| latest event per ticker | `latestEv.set(e.symbol, e)` | keyed by `assetSymbolKey(e.data.assetClass, e.symbol)` |
| private store read | `(svc as any).pairTelemetry` with `map.get(sym)` | `map.get(key)` |
| per-symbol expectation | `expected.perSymbol[sym]` including `successRate` | keyed by instrument; `successRate` dropped (A10) |
| counts | `getPairCount()`, `getDominantRegimeForClass(cls)?.pairCount` | unchanged values (see below) |

The fixtures were built by `scripts/analysis/kd121_build_fixtures.py`, whose expectations come from a Python re-implementation of the aggregator's arithmetic (`telemetry-aggregator.ts:253-255`, with the 24 h prune) over CC-C's raw captures. **Measured at the ref:** `server/tests/fixtures/kd121/events.json` holds 181 events over 141 distinct tickers, and **0 of the 141 carry more than one class** (event classes: 171 `xstock_spot` closes, 6 `crypto_spot` opens, 4 `crypto_spot` closes; every event carries `data.assetClass`). So the re-key changes no count, no score and no order in these fixtures — only the keys the test reads by. ⚠️ **NOT RE-READ:** that claim rests on the 0-collision measurement and on the arithmetic being key-independent; the rebuild in §3 step 7 is what proves it.

## 3. THE PLAN

1. Re-key `pairTelemetry` and `pairZScoreHistory` with `assetSymbolKey`; `recordPairTelemetry` refuses a write with no class (counted, logged, never defaulted).
2. **r2 (B-1):** the three scanner readers filter on the instance's own class (§3a), never a hardcoded `crypto_spot`; `getRotationalPairsWithPool` looks up `assetSymbolKey(this.scanClass, ticker)`. `getRankedPairs` returns ticker + class.
3. Delete §2c and the dead repository readers in §2d (rule 18): `DELETED_COMPONENTS_LOG.md` entry, `.removed` archive copy, blast radius by `git grep` with a positive control, tsc baseline equal (synced in the same commit).
4. **A10** — remove `successRate` from the pair record (§4).
5. **r2 (B-2), corrected:** r1 said the persisted rows keep "the existing `asset_class` column". **That was false — `telemetry_history` has no class column** (`shared/schema.ts:1103-1129`), and the row writes the bare ticker. This follow-up leaves the persistence writer exactly as it is; the choice between removing it and adding the column is §5's, and it is Kyle's.
6. Fence: extend the hand-key fence so a new bare-ticker `.get(symbol)` on these two maps fails the test.
7. **r2 (B-3):** rebuild the KD-121 fixtures from the builder, re-pointed at the implementation sha, over CC-C's raw captures (`snap1-3.raw`, `sum3.json`, `ev_crypto.json`, `ev_preboot.json` — held by CC-C, not committed; requested from ANALYST). The builder emits instrument keys and no `successRate`; its `hdr["ref"]` assertion moves to the implementation sha; a mutation that targets `successRate` (if `M1`-`M4` hold one) is dropped with it. **No hand edits to a fixture.** The change list carries a byte diff of old vs new fixtures and, per snapshot, which expectation moved and why — expected: keys only.
8. **r2 — pair-count semantics:** `getPairCount()` and the summary `.size` count instruments, not tickers. Its readers (`asset-class-instances.ts:319`, `:337`) are diagnostic stats; the change is recorded in the change list and the System Impact Map.

Restart effect: the store is in-memory and flushed at init (`:617`, `:1678`), so the deploy starts it empty on the new key. No migration, no cutover read. The ideal pool refills as VTS trades write (already true after every deploy).

### 3a. **r2 (B-1) — how each instance knows its class**
`TelemetryAggregatorService` gains a **required** constructor argument `scanClass: AssetClass`, with **no default**. Langston proposed a `crypto_spot` default; I am proposing stricter, for one reason: a default silently gives any future construction site the crypto filter — the exact wrong-class read this follow-up removes — while a required argument makes the compiler list every site. An invalid class throws at construction.

| site (ref `dc4beb50b`) | passes |
|---|---|
| the singleton, `telemetry-aggregator.ts:1675` (reached via `getTelemetryAggregator()`, used by the crypto scan manager `adaptive-scan-manager.ts:369` and by FX5 through `fx5-scanner.ts:53`) | `crypto_spot` |
| `asset-class-instances.ts:146`, `:169`, `:185` — the three in-memory per-class instances (B79.0n.TELEMETRY) | that bootstrap's own class |
| `scripts/b-db-regime-enum-align-proof.ts:106` | the class its proof exercises |
| tests: `adaptive-scan-manager.test.ts:102`, `:181` · `b-db-regime-enum-align-writer.test.ts:35` · `b79-0a-arm-injection.test.ts:49`, `:50` · `directive-11.4B.2-R1.test.ts:23`, `:114`, `:215` · `directive-11.4C-R2.test.ts:31`, `:75`, `:208`, `:226` · `kd121-telemetry-replay.test.ts:62` · `telemetry-aggregator.test.ts:15` | the class each test means |

Census instrument: `git grep -n "new TelemetryAggregatorService("` at the ref — 19 code sites, listed above; the remaining hits are prose in governance docs and change lists. tsc is the backstop: any site the grep missed fails to compile.
Note, not changed: `AdaptiveScanManager`'s constructor falls back to the singleton when given no telemetry (`adaptive-scan-manager.ts:166-167`); that fallback lands on the `crypto_spot` instance, which is correct for every production caller (`:369` crypto; the three per-class bootstraps pass their own instance).

## 4. CC-C's A10 / A11 / A12

- **A10 — the VTS open write books `success=false`.** Unchanged from r1: legacy, not intent (outcome 3) — the open write (`dc83c1bbc`, 2026-01-10) predates Directive 11.6 (`5c0e11452`, 2026-01-18), which moved P&L to exit; `successRate` feeds no decision (`getCompositeScore` `:893` does not read it). **Disposition: fold (rule 23) — remove `successRate` and the `success` input; the persisted column receives null for pair rows.**
- **A11 — `clear()` has no production caller.** **Disposition: fold — deleted, test re-pointed.**
- **A12 — r2: WITHDRAWN (disposition 5).** r1 put it to this gate as a possible decision item: an xStock VTS open writes no telemetry, so an open xStock trade adds no regime-vote sample until it closes. Measured whether that ever starves the vote: VTS trade files on staging, every closed trade 2026-11-11 → 2026-12-03 (`$SP/a12.py`, run on staging; class from the trade's `assetClass`, falling back to the signal id), sampled hourly over the last 14 days (337 samples). The xStock vote needs 5 distinct tickers (`MIN_CLASS_VOTE_PAIRS`, `telemetry-aggregator.ts:1234`) inside the 24 h window (`HISTORY_WINDOW_MS`). **≥5 distinct xStock tickers closed in the trailing 24 h on 278 of 337 samples (82.5%); all 59 low samples fall in the two weekend closures (runs of 33 and 26), when the class is idle by design.** Close-only writes therefore keep the vote fed whenever xStocks trade. Restart warm-up proxy (distinct xStock tickers closing in the trailing 1 h, ≥5): Mon 37/48, Tue 42/48, Wed 41/48, Thu 24/49 (Thanksgiving), Fri 26/48, Sat 0/48, Sun 0/48. Limits: trade files are a proxy for telemetry writes; and telemetry is the vote's **fallback** — `market-indicators.ts:453-460` asks the MCE first and uses telemetry only when the MCE returns null; how often the MCE returns null is unmeasured. Neither limit can turn a fed vote into a starved one. Withdrawn, citing this measurement; recorded on `#1024`.

## 5. FINDING — PERSISTED PAIR TELEMETRY IS WRITE-ONLY (**r2**, restated)

After §3 step 3 the `saveTelemetryRecord` path writes rows nobody reads, and they carry the bare ticker with no class (§3 step 5). **r2 correction to the premise of B-2:** paper mode persists nothing. `shouldPersist()` (`telemetry-repository.ts:109-116`) is false unless `MODE=live` or `FORCE_PERSIST=true`; measured on staging by `dt-sql` today, `telemetry_history` holds **2 rows** (both 2026-11-24 01:59:07Z, proof rows), against a positive control of 1,088 rows in `module_constants` through the same instrument. So the class-blind rows Langston warned about do not accumulate today, and the deferred column's own trigger (`B79.0n.TELEMETRY.b`, Q4: *"opens when the first non-crypto_spot active class actually persists across restarts"*, `PHASE_HISTORY.md:43`) is **not met**. It would be met the day live mode starts writing xStock rows.
Two options for Kyle's list: **(a)** remove the writer (and `computeTelemetryChecksum` with it) as written-but-never-read; **(b)** keep it and do `B79.0n.TELEMETRY.b` — add `asset_class` to `telemetry_history` and write it — before live mode. **My recommendation: (a)** — nothing reads the rows, the system already re-learns this store from VTS after every restart, and a record kept "in case" has no reader to keep it honest; if Phase-25 calibration wants it, it should be designed then, with its reader.
DISPOSITION: decision required — no work in this follow-up; proposal to Kyle via PM, on `#1024`, naming `B79.0n.TELEMETRY.b` as the existing home of option (b). The checksum point goes with it.

## 6. **r2 (B-4) — HOW STEP 7 WILL SHOW IT WORKED, WITHOUT READING ACROSS THE DEPLOY**

r1 said Step 7 would compare the ideal-pool count before and after the deploy. Langston is right that a restart empties the store, so that comparison measures the warm-up, not the fix. Replaced by three reads, none of which spans a restart:
1. **Offline replay — the code-version comparison.** Run one captured event stream (the KD-121 chain plus a CVX/DASH collision pair drawn from real staging events) through the old code and the new code at the same simulated age. Old: one merged record per colliding ticker, and a crypto scanner reading xStock-built scores. New: two records, and the crypto readers see only crypto keys. Same input, same clock — the only variable is the code.
2. **Pre-fix live level read**, taken before the deploy at a stated store age: classify the ideal-set tickers from `/api/pairs/ranked` by the class VTS trade files record for them (as `a12.py` does), and count xStock-only and colliding tickers holding ideal slots. Positive control: reproduce the scanner log's `Available=` figure from the same ranked list.
3. **Post-fix live level read**, once warm: distinct instrument keys vs distinct tickers in the ranked list (which now carries the class); the non-crypto keys in the reconstructed ideal set (expected: none reach the crypto readers); and the log's `Available=` equal to the crypto-only count.

Each live read is a single-lifetime level read: a restart delays it and voids nothing. **So no `DEPLOY_WINDOWS` row is owed for this follow-up**, and none is opened.

**Still open — UNVERIFIED, BTC/XBT:** VTS writes the canonical ticker (BTC/USD) while the scanner's Kraken map may carry XBT/USD; if so, the rotational lookup (`:1016`) never finds bitcoin's telemetry. Traced at Step 3 with a positive control before the re-key lands; the result is recorded either way. If real, the lookup goes through the existing canonicalizer (disposition 1).
r1's hypothesis about xStock entries occupying ideal slots is no longer needed to justify anything: §3 step 2 removes the mechanism, and read 2 above measures whether it was happening.

## 7. NOT RE-READ — AND THE REVIEWER RECORD

No fresh reader was spawned for r2. Mechanical and measured: §2 census (grep with a positive control), §2e collision count, §3a site list (grep + tsc backstop), §4 A12 figures (script on staging, method stated), §5 row counts (control stated). **NOT RE-READ, load-bearing:** (i) §2e's claim that the fixture rebuild moves keys only — proved or refuted by §3 step 7's byte diff, which Langston will see at Step 4; (ii) §6's claim that the offline replay isolates the code change — it holds only if both runs use the same clock and the same input, which the change list will show. The BTC/XBT item stays labelled UNVERIFIED and justifies no change.
