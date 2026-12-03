# B-SYMBOL-CLASS-IDENTITY (row 19, #1024) — RE-CUT REVIEW (route b)

**Owner:** CC-A (OLD Claude) · **Ask:** ONE gate — is the re-cut a faithful copy of row 19, carrying all of row 19 and nothing held by another owner?

| field | value |
|---|---|
| **(i) declared change-class** | `architecture` (scope header, line 3) |
| **(ii) doc set for that class** | SCOPE — present, `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md` · PRE_AUDIT — present, `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` · original Step-4 change list — present, `Claude Comms and Packages/Change Lists/B_SYMBOL_CLASS_IDENTITY_CHANGE_LIST.md` (G5c PROCEED `1577783140842475755`) · COMPLETION_REPORT — absent, Step 11 · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP — absent, owed at Step 10 (SM `:5934`, `:12330-12336`, `:12657`; SIM `:359`) · CHANGES_AND_FIXES, RUNNING_ISSUES, DELETED_COMPONENTS_LOG, ADJUSTMENT_FRAMEWORK, POST_AUDIT_ROADMAP — judged at Step 10 · PHASE_19_PLAN — N/A, not a `P19-*` batch and no row there · SPRINT_TO_LIVE_PLAN — row 19, closed at Step 10/11 |
| **(iii) Step-2 reference** | `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` at `origin/migration/aws-supabase` |

## The object

- **Re-cut commit:** `a885776ab70e071a0a35eaae00fe4f5d01f1190e` on branch `migration/b-symbol-class-identity-recut`, single parent **`0c090c5cf1e37e98d81fab43c0875f77bebdc6d7`** (the sha staging serves).
- **Why:** shared head carries commits other owners HOLD (NEW: B-ENTRY-GATE inc D, B-ALERT-QUEUE-INTEGRITY; ANALYST: #961, the retained ring). Route (b) replays row 19's runtime commits alone onto the serving sha so the deploy ships row 19 and nothing else (Discord `1577928089176903791`).
- **Size:** 113 files, +5343 / −1700 against `0c090c5cf`.
- **Governance paths reset to the serving side** — the shared branch carries row 19's documents; the deploy tree does not need them.
- **Placement after approval:** a merge onto `migration/aws-supabase` resolved wholly to the shared side (`-s ours`), so `dt-deploy` finds the sha on the branch and the shared tree is unchanged.

## How to read it

```
git diff 0c090c5cf a885776ab                       # everything this deploy ships
git diff 0c090c5cf a885776ab -- server/services/active-execution-engine.ts server/services/price-cache.ts \
  server/services/active-portfolio-manager.ts server/storage.ts server/services/active-engine-service.ts \
  drizzle/migrations/MANIFEST.txt                  # the six conflicted files (511 + / 274 −)
```

## The eleven conflict resolutions

Rule applied every time: **where a conflict hunk belongs to code the serving sha does not have, keep the serving side and apply only row 19's own edit.**

| # | row-19 commit | file | resolution |
|---|---|---|---|
| 2 | `0d00dd4b9` | active-execution-engine | Serving close-archive block kept (no `emitCloseLearningAndArchive` closure — another batch); P3 archive edits applied at serving indentation (inner asset-classes import dropped; stamp-only class). |
| 4 | `b0fc59ff5` | active-execution-engine | Serving at all 4 hunks (no `guardedClose` / `paperXstockExitQuote` / `rawExitFill` — #961, ANALYST HOLD). Up-front stamp refusal added; null branches on contract config, depth snapshot and `closeOrder` class dropped. |
| 6 | `d3935c422` | price-cache | Serving kept (no Kraken price-source diagnostics — `2dbc2b568`, not serving). P6b keying only: REST loop files under `assetSymbolKey('crypto_spot', …)` with a `filed` dedupe; WS and REST writers set by instrument key. `cryptoEntries` and the `parseAssetSymbolKey` import dropped (diagnostics-only). `b-kraken-price-source-diagnostics.test.ts` stays absent. |
| 11 | `c2ce25dfc` | active-portfolio-manager | Serving imports kept (no B-FEED-MISMATCH-FIX types); only the `instrumentAlertKey` import added; the flatten-left-open dedupe-key change auto-applied to serving's writer. |
| 13 | `cf147be17` | engine-service, exec-engine, a test | 3 conflicts, all serving: the xStock orphan block (RELAND), the pending-maker transitions + `_reportUnmatched` (not serving), NEW's OBJ-5 slow-handshake replay test (not serving). Every serving intent call carries the class. |
| 14 | `e9a6dadf9` | MANIFEST | Serving 11-25 line kept + the P15 line only (11-24 regime-enum telemetry and 11-28 retained ring excluded). Forward + rollback SQL both in the commit. |
| 22 | `1353bf16f` | storage.ts | Serving kept whole: the edited function `closePaperXstockTrade` is RELAND and not on serving, so the change has no target. Positive check: every same-symbol open-position read in the re-cut `storage.ts` is class-keyed (`:1614-1615`, `:3936-3937` at `a885776ab`). |
| 30 | `f4afe9b02` | rtb-metrics | Open-fail list = serving's minus `UNCLASSIFIABLE` (row 19 deletes it and its writers); `ENGINE_STOPPING` not added (another batch). |
| 32 | `4e6224271` | exec-engine, rtb-metrics | G2b r2 try/catch around the one `closeOrder` call with serving's `bookBids` (no `rawExitFill`); open-fail list gains `FEE_UNPRICED` only. |
| 34 | `c9ce38951` | price-cache | Import = `assetSymbolKey` + `AssetSymbolKeyRefusal` (no `parseAssetSymbolKey`; its only reader is not serving). |
| 39 | `4a4f974b7` | portfolio-manager, engine-service | `details` carry `assetClass` at all 4 serving push sites; serving's status union / outcome fields / catch kept (`already_closed`, `committed`, `closeReason`, the paper-xStock catch arm are not serving). Engine-service `closeStaleRecordAtReference` +1 is a row-19 comment (`:608`). |

### Load-bearing hunk — #32, the close leg (`a885776ab`, active-execution-engine ~`:4741`)

BEFORE (serving):
```ts
      const _closeFill = await this.orderPlacer.closeOrder({
        symbol: position.symbol, side: 'sell', quantity, requestedPrice: exitPrice, mode: this.mode, positionId,
        assetClass: _closeClass ?? undefined,
        bookBids: _closeSnap?.bids,
```
AFTER (re-cut):
```ts
      let _closeFill: Awaited<ReturnType<OrderPlacer['closeOrder']>>;
      try {
        _closeFill = await this.orderPlacer.closeOrder({
          symbol: position.symbol, side: 'sell', quantity, requestedPrice: exitPrice, mode: this.mode, positionId,
          assetClass: _closeClass,
          bookBids: _closeSnap?.bids,
          ...
        });
      } catch (feeErr) {
        if (!(feeErr instanceof FeeUnpricedError)) throw feeErr;
        console.error(`[B-SYMBOL-CLASS-IDENTITY][CLOSE][FEE_UNPRICED] ${position.symbol} pos=${positionId} taker leg: ${feeErr.message} — position left OPEN`);
        await this._countCloseRefusal(position, _closeContract, CLOSE_REFUSAL_FEE_UNPRICED, false, _isFlatten);
        return;
      }
```
and the witness read loses its null guard: `const _witness = await getTickerWitness(position.symbol, _closeClass);`

### Load-bearing hunk — #6, REST filing (`a885776ab`, price-cache ~`:433`)

BEFORE (serving): `for (const key of keys) { … this.cache.set(key, row) … } writes.push({ responseKey: pair, writtenKeys: keys });`
AFTER (re-cut):
```ts
      const filed = new Set<string>();
      const written: string[] = [];
      for (const spelling of keys) {
        let key: string;
        try {
          key = assetSymbolKey('crypto_spot', spelling);
        } catch (err) {
          if (!(err instanceof AssetSymbolKeyRefusal)) throw err;
          console.warn(`[PriceCache][fileRestResponse][KEY_REFUSED] writer=${writer} pair=${pair} symbol=${JSON.stringify(spelling)} — not filed: ${err.message}`);
          continue;
        }
        written.push(spelling);
        if (filed.has(key)) continue;
        filed.add(key);
        const row = this.restTickerRow(key, internal, ticker, writer, now);
        this.cache.set(key, row);
        onRow?.(key, row);
      }
      writes.push({ responseKey: pair, writtenKeys: written });
```

## Three row-19 tests adapted to the serving tree

Each carries a `RE-CUT` comment in place; the shared branch keeps the full fence.

1. **`b-symbol-class-identity-g1-readers.test.ts` R-2.** R-2 is checked only when `closePaperXstockTrade` is present. The positive control now asserts it is ABSENT (`count(...) === 0`). The mutation control injects a copy with the any-class same-symbol arm and no trade-id arm, and expects `['R-2 class', 'R-2 trade id']` — so R-2 still fires on the shape it fences.
2. **`b-close-writer-costs-stop-cleanup.test.ts` I-2 / I-3.** Serving books an xStock stop-time close through `updateClosedTrade`, so I-2 expects that writer once and I-3 drops the paper-xStock closer assertion.
3. **`b-symbol-class-identity-p13-feed-intent.test.ts` T5.** Engine release sites `toBe(4)` → `toBe(2)`; orphan sweep `toBe(2)` → `toBe(1)`. Each count is ALSO pinned to the file's total `releaseIntentReason(` occurrences, so a release the regex cannot see fails the test. Sites in the re-cut: exec-engine `:2336`, `:5439` (both `position.assetClass`), engine-service `:1233` (`orphan.assetClass`); serving had the same three at `:2291`, `:5337`, `:1193`. Head's extra sites are the maker-cancel branches and the pending-orphan arm from other batches.

## Evidence (on the re-cut tree)

- **tsc:** 314 errors = baseline 314, no regressions.
- **vitest unit + services:** every file passes except 5 — `b-disk-file-tiering-amendment1`, `b-staging-liveness-watch`, `b-tsc-baseline-fix`, `b63-item12-geometry-override`, `b63-item16-dbs-store` — which fail identically in the main clone at shared head (no local Postgres; shell-script tests), so they are this laptop, not the re-cut. Three timeouts under the full run (`b-engine-stop-duration-column`, `b-formula-health-audit-freshness`, `b79-0n-storage-sqe`) pass alone. CI is the authority.
- **Leak grep** (22 tokens from held batches, counted at `0c090c5cf` vs the re-cut): only `closePaperXstockTrade` rises, in the g1 test (the absence fence + the injected copy), and `closeStaleRecordAtReference` +1, the row-19 comment at engine-service `:608`. Tokens: `rawExitFill`, `closePaperXstockTrade`, `getPaperXstockTrade`, `B-XSTOCK-BID-TRIGGER-RELAND`, `'already_closed'`, `outcome.committed`, `outcome.closeReason`, the two pending-maker transitions, `removeClosedPaperXstockPosition`, `closeStaleRecordAtReference`, `_reportUnmatchedPaperXstockPendingMaker`, `PaperMakerRefusalEvidence`, the `ENGINE_STOPPING` stage, `regime-enum-align-telemetry`, `retained-ring`, `krakenPriceSourceDiagnostics`, `cryptoEntries`, `restReceiptOrdering`, `B-ENTRY-GATE`, `B-ALERT-QUEUE-INTEGRITY`, `B-FEED-MISMATCH-FIX`.
- **CI on `a885776ab`:** see the dispatch.

## Judgement calls to attack

1. **#4 — dropping the null branches.** The up-front stamp refusal makes `_closeClass` a valid class on every path past it, so `?? undefined` and the witness null guard are dead. Is there any path into the close leg that skips the refusal?
2. **#13 / T5 — the lower counts.** The claim is that serving has no maker-cancel release and no pending-orphan release, so `2` and `1` are the whole population. The total-occurrence pin is what makes that falsifiable.
3. **#22 — G1 B-2 has no target on serving.** The re-cut keeps serving's xStock close path (`updateClosedTrade`); the class-keyed readers above are my evidence that no same-symbol reader on serving needs the arm. `NOT RE-READ` by a second reader.
4. **#6 — `cryptoEntries` dropped.** Its only reader is the diagnostics block from `2dbc2b568`, which is not on serving.
5. **The leak list itself** — a token I did not think to list would pass silently. The token list is above; the complete object is `git diff 0c090c5cf a885776ab`.
