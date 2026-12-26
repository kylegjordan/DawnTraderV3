# B-EXIT-TICKER-LEG-ADAPTER-SIDES (row 65, #952) — STEP 4 CHANGE LIST (OBJ-1 + OBJ-2)

## Dispatch header
- **(i) Declared change-class:** `non_architecture` (scope header).
- **(ii) Doc set for that class:**
  | document | state |
  |---|---|
  | SCOPE | present — `Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_SCOPE.md` |
  | PRE_AUDIT | present — `Scope Files/B_EXIT_TICKER_LEG_ADAPTER_SIDES_PRE_AUDIT.md` (§G Langston ruling + PM step check folded) |
  | COMPLETION_REPORT | absent — Step 11 (OBJ-3 can outlast; GOV_EXCEPTIONS open row filed at Step 2) |
  | BATCH_CATALOG / PHASE_HISTORY | absent — Step 10 |
  | SYSTEM_MANUAL | judged applicable — updated in this commit (hop 7 status, hop 8, `:707`, `:5044`, `:5047`) |
  | SYSTEM_IMPACT_MAP | judged applicable — updated in this commit (`:76`, `:227`, `:485`) |
  | DELETED_COMPONENTS_LOG | updated in this commit + archive `_archive/deleted-code/live-pricing-adapter.CachedPrice-side-fields.2026-12-26.ts.removed` |
  | RUNNING_ISSUES | Step 10 (`#952` close on P1+P3+P4, `#941` last leg) |
- **(iii) Step 2:** the pre-audit above, approved by Langston `1586481083472678985`.

## What changed
**P1 — six comments** reworded to the `aee:5852` form (both `kraken_ws` producers emit a midpoint; they differ by which book): `live-pricing-adapter.ts:54`, `kraken-websocket-adapter.ts:126-128` and `:1509-1511`, `active-execution-engine.ts:2660` and `:3447`, `shared/schema.ts:1917`. No code.
**P2 — cut:** the adapter's `CachedPrice` loses `bid`, `ask`, `sidesCapturedAtMs`, `venueObservedAtMs`; the three row literals stop writing them; the stale docblock and the two stale comments go. **Kept, unchanged:** `updateCache`'s side parameters and its forward to the shared cache (`updateFromRest` for `kraken_rest`, else `updateFromWebSocket`). Two fixtures trimmed (`b-price-side-p7i-last-trade.test.ts:116-119`, `b-price-staleness-bound-display.test.ts:24-27`).
**C-1 control — `server/tests/unit/b-exit-ticker-leg-adapter-sides.test.ts` (new, 5 tests):** stated sides, an advancing `sidesCapturedAtMs`, `sidesWriter` and `sideSizes` reach the shared row on the WS branch (tests 1-2) and the `kraken_rest` branch (3-4); test 5 checks the adapter row holds none of the four keys.
- Mutation proof (run): WS forward → `null, null, null, null` ⇒ tests 1-2 fail, 3-5 pass. REST `sides` → `null` ⇒ tests 3-4 fail, 1-2 and 5 pass. Parent adapter file swapped in ⇒ test 5 fails. Restored ⇒ 5/5.
- A fresh symbol per test: the shared cache has no per-key delete, so no test inherits another's row.
**P3/P4 docs** — as listed above. The System Manual now states the exit trigger is class-dispatched with an `other` arm on the mark (the silence A5 found).

## Checks
- `node scripts/check-tsc-baseline.mjs`: 313 = 313.
- Related suites (p7i, staleness display, this test, price-source diagnostics, rest-sides inc2): 5 files pass.
- **C-b sweep** (`git grep -niE "clean ticker print|ticker print|clean print|last-trade print|clean feed's badge" -- server shared client 1-system-manual ':!1-system-manual/_archive'`): **18 lines, exactly the expected surviving set** — `aee:5853` (the exemplar, moved one line by the `:2660` reword), SIM:411, ACTIVE_PATH_FLOW:324, RUNNING_ISSUES ×9, PHASE_19_PLAN:47, EXIT_PATH audit ×4, OPEN_BATCH_REGISTER:92 (Langston re-measured; :91 in my first list).

## Judgement calls to attack
1. A short comment at the old field site saying the row carries no sides and pointing at the removal record. Rule 18 forbids lingering code, not an explanation of an absence; I kept it because the next reader of `getPriceWithFallback` will otherwise look for sides here.
2. Hop 7 is stated PARTLY VERIFIED: the crypto signal still starts from the smoothed shared-cache mark; whether sided birth (KD-91) re-bases the final levels was not checked (row 65 does not touch entry), pointing at §18.0.1.
