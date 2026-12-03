# B-KRAKEN-PRIMARY-KEY-RESOLUTION — re-cut review (row 14a alone on the serving sha)

**Ask (ONE gate): does `282dbcdeb` carry the reviewed commit `2dbc2b568` faithfully onto the serving sha `a885776ab`, and is the one adaptation (price cache keyed by asset class) correct?** Nothing else is asked here.

## Dispatch header
| field | value |
|---|---|
| i. declared change-class | `non_architecture` (scope header, verbatim) |
| ii. doc set | SCOPE present — `Claude Comms and Packages/Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_SCOPE.md` · PRE_AUDIT present — `…/Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_PRE_AUDIT.md` · COMPLETION_REPORT absent (Step 11) · BATCH_CATALOG / PHASE_HISTORY absent (Step 10) · SYSTEM_MANUAL / SIM judged at Step 10 |
| iii. Step-2 reference | `Claude Comms and Packages/Scope Files/B_KRAKEN_PRIMARY_KEY_RESOLUTION_PRE_AUDIT.md` |

## The objects
- **Re-cut:** `282dbcdeb1cf7902d2c8f9460760694a0c32acfd` on `migration/b-kraken-primary-key-resolution-recut`; parent `a885776ab70e071a0a35eaae00fe4f5d01f1190e` = what staging serves (deploy record `sha=a885776ab…`, restart 722, 2026-12-03T22:05:56Z).
- **Reviewed original:** `2dbc2b568` — Coltrane Step 4 PROCEED at `fa48f737b`, Nov 25 23:37:40Z.
- **Why a re-cut (route (b), the row-19 precedent `a885776ab` / placement merge `b5ac12100`):** the shared branch head carries other owners' held work; deploying it would ship theirs. After review the re-cut is placed on the shared branch with an `-s ours` merge (tree unchanged) so `dt-deploy` accepts it.

## What is identical, and how it was measured
For each of the 13 code/test paths, the `+`/`-` lines of `git diff --cached` in the re-cut were hashed against the same lines of `git show 2dbc2b568`. **11 of 13 match exactly:** touch-price, kraken-asset-pairs-service, routes, active-execution-engine, live-pricing-adapter, kraken-price-source-diagnostics (new, 360 lines), signal-orchestrator, vts-runner, and the three adapted existing tests. The 3 governance files are the batch's own scope, pre-audit and change list.

## The two that differ — both from one cause
The serving sha keys the price cache by `(asset class, symbol)` (B-SYMBOL-CLASS-IDENTITY P6b); `2dbc2b568` was cut against the bare-symbol cache.

**price-cache.ts — original (2dbc2b568) vs re-cut:**
```diff
-    krakenPriceSourceDiagnostics.bindCache(() => this.cache.entries());
+    // P6b: the diagnostics resolve a key against the venue's CRYPTO pair list, so they see crypto rows only, under the bare symbol.
+    krakenPriceSourceDiagnostics.bindCache(() => this.cryptoEntries());
...
+  private *cryptoEntries(): Iterable<readonly [string, CachedPrice]> {
+    for (const [key, row] of this.cache) {
+      const parsed = parseAssetSymbolKey(key);
+      if (parsed.assetClass === 'crypto_spot') yield [parsed.symbol, row];
+    }
+  }
...  (inside storeRow)
-    if (assignment !== 'none') krakenPriceSourceDiagnostics.startIfReady();
+    const parsed = parseAssetSymbolKey(key);
+    const diagnosed = parsed.assetClass === 'crypto_spot';
+    if (assignment !== 'none' && diagnosed) krakenPriceSourceDiagnostics.startIfReady();
     this.cache.set(key, row);
     if (assignment === 'none') return;
-    krakenPriceSourceDiagnostics.recordAssignment(key, row, assignment === 'stated', canonicalHint, restResponseKey);
+    if (diagnosed) krakenPriceSourceDiagnostics.recordAssignment(parsed.symbol, row, assignment === 'stated', canonicalHint, restResponseKey);
```
**b-kraken-price-source-diagnostics.test.ts:** every cache call carries `'crypto_spot'`; `getBatch('openTrade', [{ symbol, assetClass: 'crypto_spot' }])` replaces the bare-list form with `restEligible`, and its result is read by `assetSymbolKey('crypto_spot', listed)`.

## Judgement calls to attack
1. **`parseAssetSymbolKey` now runs on the price-write hot path, BEFORE `this.cache.set`.** It throws on a non-canonical key, which would drop the write. Claim: it cannot throw here, because `this.cache.set` has exactly one caller (`storeRow`, price-cache.ts:1038 at the re-cut), and all three `storeRow` callers (:492, :935, :1002) pass `assetSymbolKey(...)` output, which `parseAssetSymbolKey` round-trips by construction (asset-symbol-key.ts:89). **NOT RE-READ by a fresh reader.** Alternative if you prefer belt-and-braces: parse after the set, or catch `AssetSymbolKeyRefusal` and skip only the diagnostics.
2. **Declared population change:** xStock rows are outside the diagnostics. They resolve against the venue's crypto pair list, where a shared ticker (e.g. `DASH/USD`) would be attributed to the coin. Is crypto-only the right population for row 14a's objectives?

## Gates run on the re-cut tree
- `node scripts/check-tsc-baseline.mjs`: `Current: 314 errors. Baseline: 314 errors. OK`.
- `npx vitest run` on the 4 touched test files: 52 passed.
- CI on `282dbcdeb`: run `47229200750` (result to follow in the thread).
