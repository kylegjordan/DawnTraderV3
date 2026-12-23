# B-MECHANICS-AUDIT OBJ-4: compiler caller re-walk of the LOUD rows (run 1, 2026-12-23)

**Object:** the 25 rethrow rows in `OBJ4_L1_SETTLED.md` and `OBJ4_L2_SETTLED.md` whose upward walk was done by reader search alone (23 rows), plus L39 and L40 (handled-arm rows, walked anyway), plus one positive control.
**Tool:** `../obj4_callwalk.mjs` (TypeScript 5.6.3 language service, `findReferences` on the enclosing function's name node, global memo). Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`, checkout `pin101m`. Site list `walk_run1.txt`. Raw output `walk_run1.json`; side-by-side `walk_run1_side.md`, built by `obj4_blindfmt.py`. That formatter prints each reader's class and evidence beside the walk tree, so a disagreement shows as a mismatch between columns.
**Method change since the controls were first run:** the walk now stops at the first enclosing `try` that has a `catch` and labels it `INSIDE TRY WITH CATCH`; that handler decides and the reader reads it. Before this change the walk expanded through every handled call and had not finished after 45 minutes of CPU. After it, the four controls (`ctl5.json`) give the same direct callers as before (CTL1 19, CTL2 41, CTL3 0, CTL4 10; compared ref-by-ref against `ctl4.json`), and the run takes 30 s.

## Measured file set
**Program: 1,469 files.** server/tests 553 · server/services 380 · client/src 185 · server/core 91 · server/asset_classes 53 · server/scripts 53 · server/utils 23 · server/config 20 · server top-level files 18 · server/routes 14 · server/startup 14 · shared 13 · server/strategies 13 · server/exchanges 6 · server/markets 6 · server/agent 4 · server/types 4 · server/diagnostics 3 · server/jobs 3 · server/__tests__ 3 · server/db 2 · server/middleware 2 · one each api, audit, bootstrap, lib, optimization, legacy.
**Excluded: 178 files.** scripts 106 · .claude 21 · docs 17 · repo root 11 · Claude Comms and Packages 3 · comms-infra 3 · server/services 3 (`.mjs`) · audit 2 · e2e 2 · logs 2 · server/scripts 2 (`.mjs`) · one each 1-system-manual, attached_assets, chaplet, diagnostics, tests, types.
⚠️ A caller in an excluded file is invisible to the walk. The in-program text sweep (`text_only` in the JSON) catches name matches inside the program only.

## Stop counts (all 26 sites)
INSIDE TRY WITH CATCH 82 · TEST FILE 123 (test refs counted, not walked) · SEEN 6 (the path was already expanded under another parent) · ANONYMOUS 8 · TOP LEVEL 4 · NO REFERENCES in the program 4 · INTERFACE MEMBER DECLARATION 3. **FINDREFS-ERROR 0** (the run reports `errors 0`; every site resolved to a file in the program).
The 4 NO REFERENCES functions (`dispatchExternalSignal`, `getOpenOrders`, `getClosedOrders`, `reloadRules`) each carry the automatic text sweep of the 178 excluded files: all 4 are "absent from all 178 excluded files (textual)". `dispatchExternalSignal` has one in-program text match, `asset_classes/xstock_spot/active-dispatch.ts:296`. All 4 are on branches past a handler the readers already named, so none decides a row.

## Controls
| control | site | expected | result |
|---|---|---|---|
| CTL1 | services/trade-record-restore.ts:80 | callers include `routes.ts:12481` and the script `server/scripts/restore-trade-record.ts:38` | PASS: 19 refs (17 test). `routes.ts:12481` (inside try `:12479`) and `server/scripts/restore-trade-record.ts:38` → `main` → TOP LEVEL `:51` |
| CTL2 | services/rtb-metrics-service.ts:245 | many callers | PASS: 41 |
| CTL3 | services/health-monitor.ts:1094 | no references (a known zero) | PASS: NO REFERENCES; the text sweep names `telemetry-service:97/98` (any-receiver call) |
| CTL4 | services/execution/order-placer.ts:65 | interface declaration labelled, not counted as a call | PASS: 10, with the interface member labelled |

## Row-by-row, blind against readers A and B
**Confirmed to a handler or the top level, no difference (17 of the 23):** L02, L03 (after D1), L04, L05, L06 (module-load TOP LEVEL), L07 (callers :177, :204, :296 `_hydrateForTests`, tests only), L08 (with W1), L10 (after D2), L11, L12 (after D3), L13, L26 (with W2), L27, L28 (`reloadRules` has no references, as both readers say), L29 (the same five callers both readers name; the class split between them is the RULED row, and the walk cannot decide a class), L36, L41. L39 and L40, walked anyway, agree too.
**Confirmed up to an anonymous callback; the last hop is reader-only (3):** L09 (to the `withBootRetry` callback at `index.ts:312`), L19 (to the callback at `index.ts:627`), L21 (to the placer callback at AEE:1836). The named hops match the readers. The hop from the callback to its handler is the readers' alone.
**Not walked at all (3):** L14, L15, L17. The rethrow's own enclosing function is the anonymous `run`/`enqueue` callback in active-engine-service, so the tool has no name to search. These rows stand on reader search alone, and that is stated beside them.

**Disagreements, enumerated (3), each settled by reading the code at the pin:**
- **D1 (L02, L03): the walk lists a reference to `claimAndRestoreRings` at `book-state-ring-store.ts:396`, outside any try. Both readers name only `:398`.** `:396` is `let restored: Awaited<ReturnType<typeof claimAndRestoreRings>>;`, a type position, not a call. The readers are right. Walk limitation W5: type-position references count as callers.
- **D2 (L10): the walk finds three `closeTrade` callers neither reader names: `command-router.ts:240`, `routes.ts:4646` and `trading-engine.ts:703`.** `routes.ts:4646` is caught at `:4650` (console.error, HTTP 500). `trading-engine.ts:703` is caught by the `:689` try (console.error). `command-router.ts:240` sits in `handleAction`, which `executeCommand` returns un-awaited inside its try at `:125`. So that catch does not see the rejection, and it escapes to `executeCommand`'s callers. But the only instance, `routes.ts:117` `new CommandRouter(...)`, has no method call anywhere in server, client, shared or scripts (the search finds `class CommandRouter` in the file as its positive control). The repo already records it as dead code, `#136`. None of the three is stronger than COUNTED, so **the L10 class stands.** The readers' caller lists were incomplete on a path that changes nothing.
- **D3 (L11, L12): the walk lists 21 direct callers of the Kraken `getOHLCData`. The readers restrict to the two callers that turn pagination on.** The rethrows at `kraken.ts:395/407` sit in the paginated branch, which runs only when `paginationEnabled` is true (default false at `:285`, branch `:333`). Every non-test line that sets it: `exit-strategy-replay-service.ts:189` (true) and `historic-signal-generator.ts:138` (`this.PAGINATION_ENABLED`). `ohlc-cache.ts:90` only passes the option through. The default at `:285` showing up in the same search is the control. **The readers are right.** Walk limitation W3: it does not see argument values.

## Walk limitations this run exposed (for the method record)
- **W1: a promise `.catch(...)` is not recognised as a handler.** L08 walks on past `signal-orchestrator.ts:1793`, whose `.catch` handles the rejection, as both readers say. The extra tree above `:1793` is over-walk, not callers of the rethrow.
- **W2: an outer handler in the same function is not checked.** The site line is the `catch` line, so `own_try` names the inner try and the walk goes straight to the function's callers. L26's rethrow at `:288-290` is inside the outer try at `:163`, whose catch at `:309` logs and returns, as both readers say. L39 and L40 (handled arms) are the same shape.
- **W3: argument values are invisible** (D3).
- **W4: an anonymous function stops the walk** (8 stops across 7 rows: the 6 above, plus L11's replay branch at `vts-service.ts:1147` and L26's second caller at `routes.ts:11277`, both past a handler the readers already named).
- **W5: type-position references are listed as callers** (D1).
Every one of these limitations makes the walk list more callers than really reach the rethrow, never fewer. So the walk can contradict a reader's "only caller" claim, and that is exactly what D1, D2 and D3 tested. It cannot by itself supply a class.

**Result: of the 23 rows that owed a re-walk, 17 are confirmed all the way, 3 up to an anonymous callback, and 3 are not walkable by this tool. The walk found 3 disagreements; reading the code at the pin settled all 3 for the readers, and no class changes.**
