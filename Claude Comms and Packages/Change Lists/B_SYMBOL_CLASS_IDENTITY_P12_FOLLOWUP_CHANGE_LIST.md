# B-SYMBOL-CLASS-IDENTITY (#1024) — P12 follow-up change list (drop the legacy bare price-skip key arm)

**Author:** CC-A (OLD Claude) · **Date:** 2026-12-03 · **Base:** `9964fa748` (Step 10) · **Ref:** the commit carrying this file on `origin/migration/aws-supabase`.

## Dispatch header (workflow-04)
| field | value |
|---|---|
| (i) declared change-class | `architecture` (scope header, `B_SYMBOL_CLASS_IDENTITY_SCOPE.md`) |
| (iii) Step-2 reference | `Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` §9 row P12 — your Step-2 PROCEED set the removal condition: drop the one-cycle legacy reader once no bare-key row is left |

**(ii) Doc set for `architecture`, row by row, for this follow-up:**
| document | state |
|---|---|
| SCOPE | present, unchanged (follow-up 1 is inside P12) |
| PRE_AUDIT | present, unchanged (§9 row P12 is the plan item) |
| COMPLETION_REPORT | absent — Step 11, after follow-up 2 |
| BATCH_CATALOG / PHASE_HISTORY | landed at Step 10 (`9964fa748`); follow-up recorded at Step 11 |
| SYSTEM_MANUAL | present; the "One instrument key" subsection names the one-cycle arm? judged at Step 11 — if it mentions the arm, the line is struck there |
| SYSTEM_IMPACT_MAP | present; same judgement at Step 11 |
| CHANGES_AND_FIXES | FIX-2026-12-03-B landed; follow-up line at Step 11 |
| DELETED_COMPONENTS_LOG | **this commit** — 2026-12-03 entry |
| RUNNING_ISSUES #1024 | stays open to Step 11 |
| everything else in the ledger | as Step 10 |

## What and why
Your Step-2 PROCEED on P12 kept a one-deploy-cycle reader for the pre-cutover bare key `price-skip-<mode>-<SYMBOL>` so rows minted before the classed key shipped could still resolve, matched to an open position by ticker alone. **Removal condition, measured 2026-12-03T09:29Z** on the staging alert queue that `active-execution-engine.ts:1117` wires into the sweep (`readAllAlerts` / `resolveAlertsByDedupeKey`, i.e. `/var/log/dawntrader/system-alerts.jsonl`, host `dawntrader-staging`): whole file, 4,877 lines = 4,877 ids, merged by id; bare-shape keys (`^price-skip-(paper|live)-[A-Z0-9.]+/[A-Z0-9]+$`) = **728, all `resolved`, 0 in any other state**. The bare regex returning 728 is the positive control that the instrument can see the shape. Classed price-skip rows in the same file: 0 (none minted since the 07:39Z deploy — stated, not load-bearing here). Script: `ssh root@188.245.193.8 'python3 -' < bare_ps.py` (inlined in the dispatch).

After this change a bare key is unmatched like any foreign shape: counted and logged by the existing `KEY_UNMATCHED` tripwire, never resolved by the sweep.

## Diff — `server/services/venue-quiet-alerting.ts` (33 lines)
DELETED (pre-removal `:174-194` at `9964fa748`):
```ts
export function legacyPriceSkipKeyPattern(mode: string): RegExp {
  return new RegExp(`^${escapeRegExpLiteral(`price-skip-${mode}-`)}([A-Z0-9.]+/[A-Z0-9]{${QUOTE_LEN_MIN},${QUOTE_LEN_MAX}})$`);
}
export interface PriceSkipKeyMatch {
  /** null only for a legacy bare-ticker key (P12, one deploy cycle). */
  assetClass: AssetClass | null;
  ...
  const legacy = legacyPriceSkipKeyPattern(mode).exec(key);
  return legacy ? { assetClass: null, symbol: legacy[1] } : null;
}
const legacyPriceSkipKey = (mode: string, symbol: string) => `price-skip-${mode}-${symbol}`;
```
AFTER:
```ts
export interface PriceSkipKeyMatch {
  assetClass: AssetClass;
  symbol: string;
}
export function matchPriceSkipKey(mode: string, key: string): PriceSkipKeyMatch | null {
  const parsed = parseInstrumentAlertKey('price-skip', mode, key);
  return parsed ? { assetClass: parsed.assetClass, symbol: parsed.symbol } : null;
}
```
Row loop, BEFORE (`:321-324`) → AFTER:
```ts
-      const positions = m.assetClass === null
-        ? (bySymbol.get(m.symbol.toUpperCase()) ?? []) // legacy bare key (P12, one deploy cycle): by ticker, as before
-        : (byInstrument.get(assetSymbolKey(m.assetClass, m.symbol)) ?? []);
+      const positions = byInstrument.get(assetSymbolKey(m.assetClass, m.symbol)) ?? [];
```
Duration page held filter, BEFORE (`:407-409`) → AFTER:
```ts
-          const legacyKey = legacyPriceSkipKey(mode, s.symbol);
-          const held = rows.filter((a) => a.dedupe_key === pageKey || a.dedupe_key === legacyKey);
+          const held = rows.filter((a) => a.dedupe_key === pageKey);
```
Imports: `QUOTE_LEN_MIN`, `QUOTE_LEN_MAX`, `escapeRegExpLiteral` dropped from this module (each still has other readers: `shared/asset-classes.ts`, `server/utils/symbol-normalize.ts`, `instrument-alert-keys.ts:89`). `bySymbol` stays — it still feeds the standing-member lookup.

## Diff — `server/tests/unit/b-symbol-class-identity-hand-key-fence.test.ts` (11 lines)
```ts
-const ALLOWED_FAMILY: Record<string, string[]> = {
-  'server/services/venue-quiet-alerting.ts': [ <the two legacy lines> ],
-};
+const ALLOWED_FAMILY: Record<string, string[]> = {};   // P12 follow-up: the two legacy bare-key lines are deleted
```
So the family fence (i) now allows no hand-built instrument alert key anywhere in `server/` or `shared/`.

## Diff — `server/tests/unit/b-venue-quiet-alerting.test.ts` (63+/81-)
- The resolve block now mints **classed** keys (`price-skip-paper-xstock_spot|CAG/USD` etc.) with classed open positions.
- "the legacy selector is an exact shape" → **regression test**: `matchPriceSkipKey('paper','price-skip-paper-CAG/USD')` is `null`; a bare row is returned in `r.unmatched`, the `[VENUE_QUIET][KEY_UNMATCHED] key=price-skip-paper-CAG/USD` line is logged, and `resolveByKey` is never called.
- BLOCKER-1 (every recognised quote) now on the classed shape, resolving `price-skip-paper-crypto_spot|ETH/EUR` as `POSITION-CLOSED position=pos-eur`.
- P12 dual-shape test → "bare row left to the tripwire while the classed row on the same position resolves".
- Matcher test no longer expects a null class; `'price-skip-paper-CAG/USD'` joins the rejected keys.
- **The three r6b tests now mint their stale row at `now - 1_200_000` (09:40 ET, in session).** Reason: once the stale row is classed (`xstock_spot`), the r7 session hand-back (`:321-343`) correctly fires on an off-session-minted row before the duration page — the null-class bare row never reached r7. The r6b tests exercise the SUPERSEDED-then-mint ordering, so their row is now minted in session; r7 keeps its own tests.

## Evidence
- `npx vitest run` on the two touched test files: 69/69 pass.
- `node scripts/check-tsc-baseline.mjs`: 314 = baseline 314, no sync.
- `git grep -n "legacyPriceSkipKey\|legacyPriceSkipKeyPattern" -- . ':!*.md'`: 0 hits; control `matchPriceSkipKey` → 2 in the module, 8 in its test.
- State written: none (read-only selectors; classed resolve calls unchanged).

## Langston Step-4 ruling (msg 1577983475573723229) and the fold-in
PROCEED with one required addition (§13 disposition 1, folded in): **one r6b case with `now` off-session (weeknight, `thin`)**, asserting the held classed row is superseded and the page mints with r7 never consulted. Added as `r6b BLOCKER-2 off-session` in `b-venue-quiet-alerting.test.ts`: member listed 17:00 ET, held classed row minted 17:40 ET, sweeps at 18:00 and 18:30 ET (2026-10-07, both off-session), verdict `thin`. Asserts `clearLatch` never called, `SUPERSEDED-BY-DURATION-PAGE position=pos-m` resolved before the single mint on `price-skip-paper-xstock_spot|ORCL/USD`, `escalated = ['ORCL/USD']`. The key is asserted, not the body (THIN wording differs).
**Mutation-proved:** with r7's `getXstockSession(nowMs) === 'regular'` clause removed (r7 then fires on any off-session-minted row), this test fails; restored, 70/70 pass across the two files. tsc baseline unchanged.
Recorded for Step 11 from the same ruling: the classed price-skip shape has never appeared in production (0 classed rows at 09:29Z); `KEY_UNMATCHED` is log-only with no reader (no work — `stuckKey` is the escalation path); the pre-existing snapshot double-resolve is benign.
**Doc-set correction (Langston):** `MEMORY.md` (shared + `MEMORY_CC_A.md` + Langston's) and `SPRINT_TO_LIVE_PLAN.md` row 19 are REQUIRED rows for this class, both landed at Step 11; `PHASE_19_PLAN.md` is `N/A — no row there`.

## CI fold-in (test-only, after the Step-4 PROCEED)
CI Test Suite on `241816d81` (run 47077130225) failed 6 tests in `server/tests/unit/b-venue-quiet-alerting-r7.test.ts`: its B.3 block still minted the bare key (`price-skip-paper-INVH/USD`, and `price-skip-paper-BTC/USD` for the crypto exclusion), which only the deleted legacy arm matched. Fix: those two keys are now classed (`price-skip-paper-xstock_spot|INVH/USD`, `price-skip-paper-crypto_spot|BTC/USD`). No production change. Two "left alone" tests in that block and the crypto exclusion test had been passing vacuously on the bare key; classed, they test the r7 xStock-only, regular-session hand-back again.
Evidence: the r7 file plus the four related files (`b-venue-quiet-alerting`, `-store`, the hand-key fence, `instrument-alert-keys`) 101/101 pass. Full local `npx vitest run`: the 15 local failures are all files outside this change (DB-backed integration tests, CRLF and environment-dependent unit tests), none importing `venue-quiet-alerting`; CI is the grade.

## Judgement calls to attack
1. **Is the removal condition met?** 728 bare rows, all resolved, at 09:29Z, on the store the engine reads. A bare row minted after the cutover would mean a writer still mints the old shape — the Step 3/4 writers are all classed, and the fence (i) now allows zero hand-built keys.
2. **The r6b timing change.** I moved the stale rows in session rather than changing r7. Is that the right call, or does it hide an interaction you want tested (an off-session classed row held on the page key when the duration page fires)?
3. **Unmatched, not resolved.** A stray bare row now sits until someone resolves it by hand, surfaced by `KEY_UNMATCHED`. I judged that right over a silent resolve.

## Langston on the CI fold-in (msg 1577994818116911165) and the second fold-in
- Re-derived the three vacuous cases at the ref: the three negative assertions in the r7 B.3 block (in-session left alone, pre-market left alone, crypto never handed back). His general rule, kept: on any key-shape change, census the negative cases in every touched block — red CI is a floor on coverage loss, not its measure.
- Magnitude narrowed: what was uncovered was the classed key reaching the r7 hand-back, not the hand-back logic; the classed selector is fenced separately in `b-venue-quiet-alerting.test.ts` (P11/P12 block). No production exposure.
- **Fold-in (comment only):** the module header of `server/services/venue-quiet-alerting.ts` still said the bare key "is still read for one deploy cycle, P12", contradicting the removal note above `PriceSkipKeyMatch`. Header now says the bare shape is no longer read. MISTAKE: fix-follows-pointer [B-SYMBOL-CLASS-IDENTITY] — removed the arm and wrote the removal note beside it, left the module header describing the arm.
- **Left intentionally:** `server/tests/unit/b-venue-quiet-alerting-store.test.ts` keeps bare `price-skip-paper-<SYMBOL>` keys on purpose — the alert store treats `dedupe_key` as opaque and never parses the class, so a bare literal there tests the store, not the key shape.
- The class of the miss (test literals outside the hand-key fence): no work, withdrawn — the fence excludes `server/tests/` by design, because the suite's negative fixtures need bare-key literals.
