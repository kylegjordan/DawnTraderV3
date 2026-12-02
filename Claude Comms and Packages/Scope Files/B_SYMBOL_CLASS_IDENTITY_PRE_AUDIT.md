# B-SYMBOL-CLASS-IDENTITY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** B-SYMBOL-CLASS-IDENTITY · sprint row 19 · `#1024` · KD-25/KD-26 · owner CC-A (OLD Claude)
**change-class:** architecture (unchanged from the scope header)
**Scope:** `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` r2 (this commit)
**Code ref read:** `4617f42dffda4c260c290ce25f2f81f0d7a3cf76`. At writing, `origin/migration/aws-supabase` resolves to that same commit (`git rev-parse`, 2026-12-01), so every `path:line` below resolves at origin.
**Step-1 ruling carried:** Langston, Discord `1577423681276219497` — PROCEED to Step 2 conditional on r2 carrying four amendments, landed in this commit; the `DEPLOY_WINDOWS` open row lands in this commit too (KD-56).

---

## 0. NUMBERS THAT CHANGED — PREVIOUSLY STATED / NOW / REASON

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope r1 §2: `market-context-engine.ts:188` is a bare-ticker store | `:188` is the map's TYPE. Every live access keys `${symbol}:${assetClass}` (`:1042`, `:1241`, `:1469`, `:1926`). The defects are the bare accessors `:1689`, `:1734` (no callers) and the hand inverse `:1847-1856` | A declaration's type does not say what key a writer composes; the access sites do |
| 2 | Scope r1 §4: no System Manual entry states the identity rule | It exists in part: `SYSTEM_MANUAL.md:12330-12336`, `:12657` item 3, `:12660-12661`, `:12773` | Read at the ref; OBJ-8 extends that section rather than opening one |
| 3 | Scope r1: the RTB writes the crypto feed reason at `ready_to_buy_service.ts:2568` | `:2567` | Off by one; re-read at the ref |
| 4 | `#1024`: "four closes" on a shared ticker | **5 `closed_trades` rows** on `DASH/USD` (3 crypto, 2 xStock) | `dt-sql` 2026-12-01; the only ticker closed in both classes among 198 crypto and 371 xStock symbols |
| 5 | Scope r1: three ticker-derived class guesses (engine `:2708`, `:5608`, `:7085`) | **41** non-test call sites of `safeResolveAssetClass` / `resolveAssetClass` in `server/` and `shared/` | The Step-2 census read every call, not the three `#1068` named |
| 6 | Interim Step-2 count: 42 sites, 29 in Group A | **41 sites, 30 in Group A** | Re-counted line by line at `4617f42df` with each line's text printed (§5); the §5 table is the count of record |
| 7 | Scope r2 first draft: "five" ticker-composing dedupe keys, including `live-pricing-adapter.ts:1198` | **16 alert keys in 7 files**, plus **3 readers** that parse them and **1 VTS in-memory map** | `live-pricing-adapter.ts:1198` is a price-cache read, not a dedupe key; the §6 census reads every `dedupeKey` composition |

---

## 1. THE SIX SOURCES — READ OR NOT

| # | source | read? | what it gave |
|---|---|---|---|
| 1 | Code at `4617f42df` | **READ** | §4-§6 |
| 2 | Logs and `dt-sql` | **READ** | 154,838 `COLLISION_RESOLVE` lines in the staging error stream 00:00-21:40Z 2026-12-01; `closed_trades` shares `DASH/USD` (5 rows); `rtb_signals` and `active_open_positions` share 0 tickers across classes; `vts_open_trades` shares 8 tickers (7,818 of 286,026 rows) |
| 3 | System Impact Map | **READ** | §2 below; one gap: the regime-phase store has no entry |
| 4 | System Manual | **READ** | §3 below |
| 5 | Ledger and batch records | **READ** (`RUNNING_ISSUES` `#1024`, `#1006`, `#1068`, `#1175`, `#593`; `pm/DECISIONS.md` KD-24/25/26; the introducing commits in scope §3). **Completion reports of B-CLOSE-WRITER-COSTS and B-PRICE-FEED-COVERAGE: NOT read this step** — their commits were read instead | provenance (scope §3) |
| 6 | `bridge/canonical/` | **READ** (search) | `asset_class` appears only in `mapping-regime-strategy.json`, which does not address identity |

---

## 2. SYSTEM IMPACT MAP — WHAT IT SAYS, WHAT IT MISSES

- **Line 88, the P19-B6.5d carry-the-stamp invariant** — *the class is stamped once at pipe entry (crypto: the signal orchestrator's `SizingContext.assetClass`; xStock: `active-dispatch` at the dispatch seam) and carried; never re-derive it from the symbol at a downstream active-path site.* This batch **enforces** that invariant: Group A (§5) is its surviving violations, 26 of 35 having been converted to *prefer* the stamp in P19-B6.5d while keeping the guess as a fallback. ★ The same line records the `classify-fallthrough-active:${symbol}@${exchange}` dedupe key (`server/index.ts:333`) — the one ticker key §6 keeps BY DESIGN.
- **Shared-state table** — S5/S14 `UnifiedPriceCache` (*"symbol/endpoint … PER-MODE-SAFE, both modes mark off identical prices"*): correct about modes, **silent about classes**; this batch adds the class axis. S7/S9-S12 (`MicroExecutionService.symbolCooldowns`, `:165`): keyed by mode instance, symbol within. S19 (`openShadowTrades` + `shadowOpenBySignal`, `vts-runner.ts`): the VTS map in §6. S26 (`filterRegistry`, `utils/adaptive-kalman.ts:175`, the crypto QUANT lane's per-symbol level basis): **a per-symbol store not in the census — NOT RE-READ (§10).**
- **Component rows:** price-cache `:399`, `:408`, `:435`; MCE §5.2.5 `:719-720`; micro-execution `:813`; ohlc-cache `:486`, `:495`, with the separate `xstock-ohlc-cache` at `:1611`/`:1625` (an asset-class-scoped singleton, which suggests xStocks do not write the generic ohlc-cache — suggests, not proves; §6 verdict UNCERTAIN); recognition quote-set `:90`, S17 `:167`.
- ⛔ **GOVERNANCE GAP:** the regime-phase store (`server/core/metrics/regime-phase.ts:121`) has **no SIM entry**. It is ticked from the MCE (`market-context-engine.ts:1405`) and read by the signal orchestrator and the VTS through `peekAgeMs` (`:375-378`). **DISPOSITION: folded into this batch** — OBJ-8 adds its SIM row.

## 3. SYSTEM MANUAL — WHAT IT SAYS

- `:12330-12336` — the MCE cache key is `${symbol}:${assetClass}`; `:12336`'s "no overlap today" is stale against the 32-entry collision set (`:12660-12661`, 16 USD + 16 EUR). OBJ-8 corrects it.
- `:12657` item 3 — consumers read the persisted `asset_class`, never re-resolve it. ⇒ the key module has **no** resolver fallback (scope §4).
- `:12773` — the class is stamped at source.
- B-4.7 `:2595` — regime is per asset class. ⇒ a regime-phase entry keyed by ticker alone mixes two regimes on a shared ticker.
- `:5981` — recognition by quote leg. `:5997` — the position-record SSOT cleanup (`safeResolveAssetClass` → `position.assetClass`), the same direction as OBJ-2b. `:5979` — the 4-phase asset-class column migration pattern. `:6060` — the caller threads `assetClass`; it is required.
- **No contradiction found between scope and Manual.** The Manual is silent on a shared key shape for per-instrument stores; OBJ-8 fills that.

---

## 4. ENTRY POINTS — HOW AN INSTRUMENT ENTERS THE SYSTEM (enumerated before the per-hop census)

| # | entry | where the class comes from | cite |
|---|---|---|---|
| E1 | Crypto signal birth | stamped: the signal orchestrator's `SizingContext.assetClass` | SIM `:88` |
| E2 | xStock signal birth | stamped: `active-dispatch` at the dispatch seam | SIM `:88` |
| E3 | RTB queue rows | `rtb_signals.asset_class` — **nullable** (`shared/schema.ts:2271`; CHECK in its migration `:54`; whether that CHECK is live is NOT RE-READ) | |
| E4 | Manual trade route | **no stamp**: `routes.ts:4101` / `:4116` → `pre-execution-validator.ts:160` | §5 |
| E5 | Crypto price ticks | Kraken WebSocket `priceTick` → live-pricing-adapter (`:1585-1597`); raw v1 path writes `priceCache` directly (`kraken-websocket-adapter.ts:1629`) | §6 |
| E6 | xStock price ticks | the engine writes the shared adapter row (`active-execution-engine.ts:3205`, producer `kraken_equities_ws`) | §6 |
| E7 | REST and seeded prices | `fetchPrice` (`live-pricing-adapter.ts:632`), `seedLastKnownGoodPrice` (`:1312`) — **no class parameter** | §6 |
| E8 | Restart hydrate of open positions | `active_open_positions.asset_class` (column exists; `paper_trades` has **no** class column; `closed_trades.asset_class` is notNull, `schema.ts:1774`) | |
| E9 | VTS passes | resolve-once at entry BY DESIGN (SIM `:88`, §9.13) — CC-C's lane; the `vts-runner.ts:1268` hydrate is NOT RE-READ | scope §6 |

## 5. PER-HOP CENSUS — THE 41 RESOLVER CALL SITES

**Population:** every non-test call of `safeResolveAssetClass` / `resolveAssetClass` in `server/` and `shared/` at `4617f42df` (60 grep hits; the other 19 are comments, documentation and the two definitions). Each line's text below is printed from the ref.
**Verdict meanings:** **PROVEN** = the upstream writer stamps the class on this path, traced; **UNPROVEN** = a stamp is expected but not traced; **NO-STAMP** = the caller holds no class, so the guess is unconditional.
⚠️ The stamp-source traces were done by a helper; I re-derived four of them at the ref (`:611`'s callers, `:160`'s caller, `:1536`'s parameter, the `:7797-7814` refusal). The other 37 verdicts are the helper's tables — see §10.

### Group A — active pipeline, fallback after an absent stamp (30) → OBJ-2b

| hop | site | line text (trimmed) | verdict |
|---|---|---|---|
| signal → SQE | `signal_quality_evaluator.ts:414` | `asValidAssetClass(input.assetClass) ?? safeResolveAssetClass(input.symbol,'kraken')` | PROVEN |
| SQE → EV | `core/calculations/expectancy.ts:576` | `assetClass ?? safeResolveAssetClass(symbol,'kraken')` | PROVEN |
| RTB | `ready_to_buy_service.ts:666`, `:707`, `:1022`, `:1790`, `:2310` | `asValidAssetClass(signal.assetClass) ?? safeResolveAssetClass(...)` (×5) | PROVEN |
| RTB refresh | `rtb-refresh-service.ts:355` | `if (!assetClass) { assetClass = safeResolveAssetClass(signal.symbol,'kraken')` | PROVEN |
| RTB refresh | `rtb-refresh-service.ts:387` | `.filter(s => (asValidAssetClass(s.assetClass) ?? safeResolveAssetClass(...)) === 'crypto_spot')` | PROVEN |
| pre-execution | `pre-execution-validator.ts:160` | `_b45Stamp ?? safeResolveAssetClass(request.signal.symbol,'kraken')` | **NO-STAMP** on the manual route (E4) |
| promotion | engine `:5926`, `:5933`, `:6017`, `:7838` | promotion class and same-class counts | PROVEN |
| open | engine `:6300`, `:6443` (`?? 'unknown'` tail), `:6536`, `:7006`, `:7066`, `:7085` | `asValidAssetClass(signal.metadata?.assetClass) ?? safeResolveAssetClass(...)` | PROVEN |
| held position | engine `:611` | `assetClass ?? safeResolveAssetClass(symbol,'kraken')` | **UNPROVEN** |
| held position | engine `:903` (`?? 'crypto_spot'` tail), `:1411`, `:2598`, `:2708`, `:4858`, `:5236` (passes `exchange`), `:5608` | `asValidAssetClass(position.assetClass) ?? safeResolveAssetClass(...)` | PROVEN |
| portfolio | `active-portfolio-manager.ts:309` | same shape | PROVEN |
| P/L route | `routes.ts:11918` | same shape | PROVEN |

Counts: 28 PROVEN, 1 UNPROVEN (`:611`), 1 NO-STAMP (`:160`). The existing refusal at engine `:7797-7814` already refuses with `STAMP_MISSING` on the promotion path, which is the shape OBJ-2b extends.

### Group B — unconditional guess forced by a bare-ticker key (5) → OBJ-3

| site | line text | verdict |
|---|---|---|
| `market-context-engine.ts:1536` | `const _pairScanClass = safeResolveAssetClass(symbol,'kraken')` | PROVEN (the class is in scope through `:1232`) |
| `live-pricing-adapter.ts:682` | `if (safeResolveAssetClass(symbol,'kraken') === 'xstock_spot')` | NO-STAMP |
| `market-indicators.ts:271` | `.filter(symbol => safeResolveAssetClass(symbol,'kraken') === assetClass)` | NO-STAMP |
| `rtb-refresh-service.ts:489` | `safeResolveAssetClass(symbol,'kraken') ?? 'unknown'` | NO-STAMP (class dropped upstream at `:452`) |
| `feed-integrity-monitor.ts:355` | `classify: (sym) => resolveAssetClass(sym,'kraken')` | NO-STAMP (the map builder is NOT RE-READ) |

### Group C — the VTS (6), CC-C's lane → scope §6, decision required, no work here
`vts-runner.ts:332` (callers `:3140`, `:3383`, `:5187`, `:6023`, `:6114`), `:1626`, `:2433`, `:5735` — NO-STAMP; `vts-service.ts:1099`, `vts-trade-persistence.ts:417` — UNPROVEN.

**Totals: 29 PROVEN · 3 UNPROVEN · 9 NO-STAMP = 41.**

### Notes carried with this section
- **AMR shadow arm** — `amr-context-bonus-shadow.ts:99` calls `getCachedContext('BTC/USD')` with no class. The arm has no callers (`#593`), so no runtime effect; once the MCE re-keys, its rewire must pass `crypto_spot`. Recorded on `RUNNING_ISSUES` `#593` in this commit; home `B-AMR-CONTEXT-BONUS-REWIRE`.
- **Signal orchestrator dead import** — `signal-orchestrator.ts:42` imports `safeResolveAssetClass` and never calls it (a `git grep` for a call returns rc=1; its four hits are the import and comments). **DISPOSITION: folded into this batch** — deleted under OBJ-2b's fence.

---

## 6. STORE AND KEY CENSUS — WITH VERDICTS (OBJ-1)

### 6.1 In-memory stores holding per-instrument state

| store | key today | writers / readers read | verdict |
|---|---|---|---|
| `UnifiedPriceCache` (`price-cache.ts:253`) | bare internal ticker | writers: `live-pricing-adapter.ts:1246` (`updateFromRest`), `:1251` (`updateFromWebSocket`), `kraken-websocket-adapter.ts:1629`; the adapter row is written by both the crypto tick and the xStock engine (`active-execution-engine.ts:3205`) | **COLLIDES** |
| live-pricing-adapter `priceCache` | bare ticker (normalised `:1190`, set `:1204`) | `fetchPrice :632`, `updateCache :1152`, `seedLastKnownGoodPrice :1312` | **COLLIDES** |
| MCE context cache | `${symbol}:${assetClass}` | `:1042`, `:1241`, `:1469`, `:1926` | **ALREADY CLASS-KEYED** — adopts the module's shape; bare accessors `:1689`, `:1734` and hand inverse `:1847-1856` go |
| regime-phase `entries` (`regime-phase.ts:121`) | bare ticker | ticked from MCE `:1405` (which runs per class); read `peekAgeMs :375-378` | **COLLIDES** (regime is per class, Manual `:2595`) |
| micro-execution `priceSnapshots` (`:151`), `symbolCooldowns` (`:194`), `lastPrices` (`:204`) | bare ticker | | **UNCERTAIN** — whether an xStock reaches the service is NOT RE-READ; re-keyed under OBJ-3 regardless (scope r2), because the module makes it free and a later xStock path would collide silently |
| `ohlc-cache.ts:53` (`getCacheKey(symbol, interval)` `:94`) | ticker + interval | | **UNCERTAIN** — the class-scoped `xstock-ohlc-cache` exists; reach NOT RE-READ |
| `market-volume-cache.ts:24-25` (`cache`, `pendingFetches`) | bare ticker | | **UNCERTAIN** — reach NOT RE-READ |
| `market-data.ts:94` | bare ticker | | **UNCERTAIN** — reach NOT RE-READ |
| adaptive-kalman `filterRegistry` (SIM S26) | per symbol | | **NOT IN CENSUS — NOT RE-READ** |
| Kraken adapter `subscriptionIntent` / `releaseIntentReason` | internal ticker | scope §2 (six release sites, `:3545`, `:7466`) | **COLLIDES** → OBJ-4 |
| `active_open_positions` `unique_symbol_mode` | (symbol, mode) | `storage.ts:4392`, `:4396-4398` | **COLLIDES BY RULING** → OBJ-6 |
| close lookup `findOpenTradeRecord` | (symbol, class, mode) | `storage.ts:4170-4180` | **ALREADY CLASS-KEYED** → OBJ-5 |
| telemetry aggregator `pairTelemetry` + `pairZScoreHistory` (`telemetry-aggregator.ts:128`, `:137`) — **ADDED 2026-12-02 after approval; MISSED by this census, found by CC-C (`#1024` amendment)** | bare ticker (records carry a `B-4.7` class stamp the per-ticker readers do not use) | writers: VTS only (`vts-runner.ts:4435`, `:6164`); readers: `getCompositeScore` (`:893`), FX5 ideal pool `getTopPairsWithPool` (`:926`), `getAvailableIdealPoolCount` (`:966`) — no class | **COLLIDES** → follow-up 2 |

### 6.2 Alert dedupe keys that compose a ticker (16 in 7 files)

| verdict | sites | why |
|---|---|---|
| **COLLIDES — re-key with class (11)** | `active-engine-service.ts:451`, `:497` (`reconcile-left-open-${mode}-${trade.symbol}`), `:1257` (`close-record-unresolved-paper-${orphan.symbol}`); engine `:971` (`price-skip-${this.mode}-${position.symbol}`), `:2367`, `:2396`, `:2420`, `:2927`, `:4725`; `active-portfolio-manager.ts:445`; `venue-quiet-alerting.ts:367` (`price-skip-${mode}-${s.symbol}`, the SAME key family as engine `:971`) | position-keyed by ticker and mode; both classes can hold a position in one mode once OBJ-6 lands |
| **CANNOT collide (2)** | engine `:4516` (`paperRailKey` = `no-trigger-${mode}-${symbol}-${positionId}`, `paper-no-trigger-clear.ts:33`); `vts-rail-reporting.ts:168` (`railKey` = `no-trigger-vts-${symbol}-${tradeId}`, `vts-rail.ts:29`/`:32`) | the position id / trade id makes each unique |
| **Ticker-keyed BY DESIGN (1)** | `server/index.ts:333` `classify-fallthrough-active:${symbol}@${exchange}` | fires precisely when no class exists (comment `:330-332`; SIM `:88`) |
| **UNCERTAIN (2)** | `kraken-websocket-adapter.ts:1198` (`book-ticker-disagree-${internalSymbol}`), `:4355` (`book_untrusted:${symbol}:${rec.episodeStartIso}`) | whether an xStock reaches the crypto adapter is NOT RE-READ |

**Readers that parse or prefix-match these keys (3):** `venue-quiet-alerting.ts:169` (`priceSkipKeyPattern`, regex `^price-skip-${mode}-([A-Z0-9.]+/[A-Z0-9]{min,max})$`) and `:269`; `paper-no-trigger-clear.ts:32`; `vts-rail-reporting.ts:103` / `:268`. ⚠️ **The price-skip parser must change in the same commit as its two writers** — its exactness today rests on `price-skip-config-<mode>-<class>` (`configKey :176`) containing no `/`. The other two readers parse CANNOT-collide keys and stay.

**VTS in-memory map (1):** `shadowOpenBySignal` (`vts-runner.ts:1000`; accessed `:1093`, `:1218`, `:1262`, `:4679`) keyed by `shadowDedupeKey(mode, signalId, symbol, strategy)` = `${mode ?? 'paper'}:${signalId ?? `${symbol}:${strategy}`}`. Collides only when `signalId` is null. VTS lane → scope §6, no work here.

**Checked and found not to compose a ticker:** `index.ts:322` (exchange only); engine `:4061` (position id), `:4093` (`xstock-quote-size-unknown-${mode}`); `crypto-universe-refresh` rung keys (`:173-176`); `daily-loss-budget` (session generation `:352`; callers NOT RE-READ); `moved-day-check` `movedDayKey(window)`; `reserve-row-tripwire` (row id); cron, archive and watchdog keys.

### 6.3 How the census was taken, and what it cannot see
- **Dedupe census instrument:** `git grep` at the ref for `dedupe_?[kK]ey\s*[:=]` across `server` and `shared`, tests excluded, then a second pass for shorthand properties. **Positive control:** `kraken-websocket-adapter.ts:1198` is hit. ⚠️ That control is **inside** the matched set: it proves the instrument speaks, not that it reaches everything.
- **OBJ-1's outside control — PARTIAL, stated as such.** The regime-phase store is a known per-instrument store that no declaration list in scope r1 selected; it was reached only by following the MCE's writer at `:1405`. That shows the access-following method reaches past declarations. It does **not** prove the dedupe regex is complete: a key assembled in a helper and passed under another name, or built in `scripts/` JavaScript, is outside it (blind spots 3 and 8, §8).
- **Census aid (the symbol-usage tool):** declaration `shared/asset-classes.ts:842`, 87 uses in 21 files (16 reached / 5 tests). Its stated limits, summarised: raw SQL; string-keyed property access; computed `import`/`require`; JavaScript outside the TypeScript programs, including `scripts/`; TypeScript outside the tsconfig includes; routes named by HTTP string; systemd / cron / PM2 entry points into `dist`; any non-standard entry point.
- **History aid:** `price-cache.ts` — 25 commits, 18 attributed to 6 batches; 13 `RUNNING_ISSUES` entries including `#976`. Not covered: commits with no batch id in the subject, and entries naming the component without its path.

---

## 7. DELETION-TIME STATE-WRITE CENSUS

| removed | what it writes | readers that would lose a writer | verdict |
|---|---|---|---|
| MCE `getCurrentContext` (`:1674`) | nothing (read) | none — no callers in the repo | delete |
| MCE `getRegime` (`:1699-1701`) | nothing (read) | none — no callers | delete |
| MCE `clearCache` (`:1732`) | **clears the context map** — a writer | no callers, so nothing relies on the clear today; the map's live writers (`:1042`, `:1241`, `:1469`, `:1926`) are unchanged | delete; no surviving reader depends on it |
| MCE hand inverse (`:1847-1856`) | nothing; parses the composite key | its one consumer moves to `parseAssetSymbolKey` | replace |
| `signal-orchestrator.ts:42` import | nothing | none | delete |

All five go into `DELETED_COMPONENTS_LOG.md` with the blast-radius line and archive path (rule 18). The no-caller claim is re-run with `git grep` at the Step-3 ref, with a control: the same grep on a called sibling (`getCachedContext`) must return its callers.

---

## 8. BLIND SPOTS — WHAT THIS AUDIT'S METHOD CANNOT CATCH

1. **Two value lists agreeing** — two censuses returning the same count is not a control; each can miss a different site.
2. **Literal copies of a list** — a hard-coded ticker or key list elsewhere would not show as an access site.
3. **Properties and fields** — a key stored on an object and read back by property name, not by a `Map` call.
4. **Sibling producers** — a second writer of the same key family in another file (`venue-quiet-alerting.ts:367` duplicates engine `:971`; it was missed by the interim count).
5. **What a site means** — a line can match the shape and mean something else (`live-pricing-adapter.ts:1198` was a read, not a key).
6. **Error paths** — keys composed only in a catch block or on a refusal path.
7. **Library behaviour** — what a library does with a key internally.
8. **Files outside the TypeScript programs** — `scripts/` JavaScript and anything not in the tsconfig includes.

---

## 9. IMPLEMENTATION PLAN — EACH ITEM BACK-REFERENCED

Order is the commit order at Step 3. **One deploy carries everything** (OBJ-6 never ahead of OBJ-3). No deploy until row 18 closes and P10 releases; window rules apply (no deploy 14:30-21:00Z; avoid 05:25-05:45Z); window row in `DEPLOY_WINDOWS.jsonl` (this commit).

| # | step | objective | back-reference |
|---|---|---|---|
| P1 | Key module `shared/asset-symbol-key.ts` (name provisional): `assetSymbolKey(assetClass, symbol)` = `${assetClass}|${normalizeToInternalSymbol(symbol)}`; `parseAssetSymbolKey` splits on the first `|`; unknown or empty class refuses; no resolver fallback. Load-time check: every registered xStock round-trips through the normaliser or the module refuses to load | OBJ-2 | scope §2 line 47; Manual `:12657` |
| P2 | Fence tests: (a) no new resolver call under `server/services/active-*`, `server/core/rtb/`, `server/core/filters/`, `server/core/calculations/`; (b) no hand-built key at the census sites. Both mutation-proved | OBJ-2b, OBJ-3 | §5, §6 |
| P3 | Convert the 28 PROVEN Group A sites: drop the fallback, refuse with a named reason when the stamp is absent; drop the `:903` `?? 'crypto_spot'` and `:6443` `?? 'unknown'` tails. Delete the orchestrator dead import | OBJ-2b | §5 Group A |
| P4 | Engine `:611` (UNPROVEN): trace its callers at the Step-3 ref **before** converting; if a caller cannot be shown to stamp, the site stays and the gap is reported at Step 4 — not converted blind | OBJ-2b | §5 |
| P5 | `pre-execution-validator.ts:160` (NO-STAMP, manual route `routes.ts:4101`/`:4116`): **proposal — refuse** a manual request with no class, named reason. ⛔ This changes what the manual route accepts; Langston rules at Step 2 | OBJ-2b | §5, E4 |
| P6 | Price cache: re-key `UnifiedPriceCache` and the adapter `priceCache` through the module, writers and readers in one commit; thread the class into `updateCache`, `fetchPrice`, `seedLastKnownGoodPrice`, the WS raw path `:1629` and engine `:3205`. `live-pricing-adapter.ts:682` takes the class from its caller. **UNAUDITED:** the full caller count of `fetchPrice` and of the price-cache read methods — enumerated at Step 3 and listed in the change list | OBJ-3 | §6.1 |
| P7 | MCE adopts the module's shape; delete the three bare accessors and the hand inverse; log them | OBJ-3 | §6.1, §7 |
| P8 | Regime-phase and micro-execution maps re-keyed; their callers pass the class | OBJ-3 | §6.1 |
| P9 | ohlc-cache, market-volume-cache, market-data: read reach first; re-key if an xStock writes, otherwise record the line that makes the store single-class. **UNAUDITED** until read | OBJ-3 | §6.1 UNCERTAIN |
| P10 | Group B: `rtb-refresh-service.ts:489` carries the class dropped at `:452` (and loses `?? 'unknown'`); `market-indicators.ts:271` filters a class-carrying list; `feed-integrity-monitor.ts:355` classifies from the key — **its map builder is UNAUDITED** | OBJ-3 | §5 Group B |
| P11 | The 11 COLLIDES dedupe keys re-keyed with the class; `price-skip` writers (engine `:971`, `venue-quiet-alerting.ts:367`) and its parser (`:169`/`:269`) move together through one shared builder and `parseAssetSymbolKey` | OBJ-3 | §6.2 |
| P12 | **In-flight alert rows under old keys — RE-SCOPED by Langston's PROCEED (condition P12; Discord `1577448966398943294`), NOT a rewriter.** The rows carry no class (the dedupe key named only the ticker), so a rewriter has nothing to rewrite from. Instead: (a) **a cutover-moment read**, `scripts/symbol-class-cutover-read.py` (read-only, whole file, last row per id; counts every non-resolved row in the 8 families by shape classed / unclassed / legacy / other, lists each non-classed row by full id, ends with a COUNT line naming the host), run just before the deploy and again after the first post-deploy sweep; its family and class lists are pinned to `INSTRUMENT_ALERT_FAMILIES` and `ASSET_CLASSES` by `server/tests/unit/symbol-class-cutover-read.test.ts`. (b) **the price-skip reader accepts both shapes for one deploy cycle** (`matchPriceSkipKey` + `legacyPriceSkipKeyPattern`, P11 `c2ce25dfc`); the legacy arm is dropped in the named follow-up `B-SYMBOL-CLASS-IDENTITY follow-up 1` (plan row 19). (c) **Step-7 instrument:** the venue-quiet sweep's `[VENUE_QUIET][KEY_UNMATCHED]` tripwire, which counts and logs an unclassed fallback row instead of resolving it. **MEASURED 2026-12-02 on staging:** `COUNT | host=dawntrader-staging ids=4798 family_rows_resolved=802 family_rows_open=0 flagged=0` — no row in any of the 8 families is open now; the deploy-instant figure is the read's job, not this pre-audit's. (The "11" in the original row was the 11 COLLIDES writer sites of the census table, not 11 families; P11 `c2ce25dfc` keys all 11 through one builder, and they fall into these 8 families.) | OBJ-3 | §6.2 |
| P13 | Feed intent per instrument: six release sites pass the class; `:3545` no longer authorises an unsubscribe with no intent; `:7466` xStock open stops subscribing the crypto feed | OBJ-4 | scope §2 |
| P14 | OBJ-5: no code; `storage.ts:4176` cited | OBJ-5 | §6.1 |
| P15 | Migration + rollback (both tracked, `git add -f`) + MANIFEST: `unique_symbol_mode` → (symbol, asset_class, mode); refuses unless the current set is exactly `unique_symbol_mode`; post-check asserts the new set. `storage.ts:4392` constraint literal moves, the bare `'duplicate key'` arm is narrowed, the winner read `:4396-4398` adds class and an order. Update `b-close-writer-costs-open-mode.test.ts:65`, `:118`, `:128` | OBJ-6 | §6.1 |
| P16 | Step 7: Open Trades in Claude-in-Chrome; `dt-sql` constraint readback; warm-up window stated, not measured through | OBJ-7 | scope §5 |
| P17 | Step 10: System Manual identity section; SIM rows for each re-keyed store, the key module, and the regime-phase gap (§2) | OBJ-8 | §2, §3 |

**Out of scope, homes unchanged from scope §6:** `#1006` → row 20 consumes the module; `#1068` backfill → row 3n.v2; `#1175` split and the 6 VTS guesses → put to CC-C once; AMR arm → `B-AMR-CONTEXT-BONUS-REWIRE`.

---

## 10. NOT RE-READ — AND THE REVIEWER RECORD

**Load-bearing claims not routed to a fresh reader:**
- The 37 stamp-source verdicts in §5 not re-derived by me (four were).
- The order-placer request builder (whether it carries the class to the venue call).
- Promotion-path ordering relative to the `:7799` refusal.
- Whether the `rtb_signals` asset-class CHECK is live on staging.
- The `vts-runner.ts:1268` hydrate.
- Whether an xStock reaches micro-execution, market-data, market-volume-cache or ohlc-cache.
- What each `COLLISION_RESOLVE` warning was about (how many guesses were wrong).
- `price-discontinuity-detector.ts:269`.
- How often a crypto and an xStock subscription coexist on one collision ticker.
- The `feed-integrity-monitor` map builder.
- Whether an xStock reaches the Kraken adapter's two UNCERTAIN keys.
- `daily-loss-budget` callers.
- The adaptive-kalman `filterRegistry` (SIM S26) key shape.
- Which xStock readers consume the shared live-pricing row.

**REVIEWER:** object handed · trace the stamp source for 41 sites · 29 proven / 3 unproven / 9 no-stamp (its summary miscounted 6/6; its tables are the record) · re-derived y (AEE `:611` callers, PEV `:160` caller, MCE `:1536` param, AEE `:7797` refusal)

---

## 11. IN PLAIN WORDS

A coin and an xStock can share a ticker, and much of the system still files their prices, feed subscriptions and alerts under the ticker alone, then guesses which one it meant. This audit counted every place that happens: 41 guesses (30 in the active pipeline, almost all of which already have the right answer stamped upstream), seven in-memory stores, 11 alert keys that would collide, and the one database rule that stops both from being open at once. The plan is one shared key that always says both the class and the ticker, removal of the guesses, and the database rule change last, all shipped in one deploy. The items still unread are listed in §10 and will be read before the code that depends on them is written.
