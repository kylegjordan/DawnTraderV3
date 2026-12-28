# B-MECHANICS-AUDIT OBJ-4 — walker r5: every FINDREFS-ERROR, and the cross-file alias control

Answers Langston `1585399406155407371` item 3. Pin `8c8b46bf6ca88ab29d0cc719d508b5a646192ded`. Walker `obj4_callwalk.mjs` r5; census `obj4_aliasescape.mjs` (new). Both run over the same program (root tsconfig, `server/tsconfig.json`, the test globs; 1,469 files).

## 3(i) Every FINDREFS-ERROR the old walker wrote, across all tiers

**Instrument.** For every walk output, the count of the string `FINDREFS-ERROR` and the list of tree nodes whose stop begins with it. Outputs read: committed `walk_run1.json` (the LOUD leg), `walks/walk_T5.json`, `walk_T6.json`, `walk_T8.json`; and, for the tiers whose walk was never committed, the run outputs in my scratch folder: T1, T2, T3, T4 (r3), T7 (r4), and the per-site T4 and T7 splits. **Control:** the instrument returns 6 nodes and 7 strings on the r3 T4 output, the case already known.

| tier | walker | nodes with FINDREFS-ERROR |
|---|---|---|
| T1, T3, T5, T6, T8, LOUD (run 1) | r3 | 0 |
| T2 | r3 | 1: U35 `getCalibrationEpoch` (`core/metrics/calibration-epoch.ts:60`), stack overflow |
| T4 | r3 | 6: U124 `buildSettingsFromGuardrails` (`guardrail-settings.ts:251`), U127 `getMarketContextEngine` (`market-context-engine.ts:1917`), U143 `addAlert` (`system-alerts.ts:498`), U144 `assertAlertActor` (`system-alerts.ts:354`), U145 `resolveAlert` (`system-alerts.ts:618`), U150 `getTelemetryAggregator` (`telemetry-aggregator.ts:1292`) |
| T7 | r4 | 0 (the whole-chunk r3 run was stopped after 3 h 26 min with no output; see `OBJ4_T7_SETTLED.md`) |

Total: 7 nodes on 7 sites, in two tiers. **PREVIOUSLY STATED: 5 T4 sites carried FINDREFS-ERROR (U124, U127, U143, U144, U150). NOW: 6. REASON: U145's own walk also errored, at `resolveAlert`; I had counted from the error strings, not the sites.** The walker comment and the T4 walk section are corrected.

**All seven are re-walked under r5 with 0 errors:** T4 (19 sites, `walks/walk_T4.json`), and T2's U35 alone (`walks/walk_U35.json`, 39 s, `walks/walkdiff_U35.txt`). The U35 result is in `OBJ4_T2_SETTLED.md`; its verdict stands.

## 3(ii) Cross-file aliases: a known positive, run

**The fixture** (`walks/aliasfix/`, two files; the walker needs a `node_modules/typescript` beside them to run). In `server/a.ts` one function `fire` is reached two ways: a shorthand exported destructure, `export const { fire } = deps;` (line 6), and a renamed destructure re-exported by specifier, `const { fire: fire2 } = deps;` then `export { fire2 };` (lines 7-8). `server/b.ts` imports both and calls each (lines 3 and 4). The site is the guard at `a.ts:3`.

**Result, r3 (the committed walker, `de3e5c096`) and r5 identical** (`walk_fx_r3.json`, `walk_fx_r5.json`): references returned `a.ts:8`, `a.ts:10`, `b.ts:3`.
- The shorthand form crosses the file: `b.ts:3` is returned. The compiler links a shorthand binding to the property, so `findReferences` from the function reaches the importer.
- The renamed, re-exported form does not: **`b.ts:4` is not returned.** The export line `a.ts:8` is returned instead, as a TOP LEVEL stop. So the chain is shown leaving the file; it is not reported as an absence.

So r5 can return a cross-file alias when the compiler links it, and cannot when the alias is renamed and then exported. Its zeros are not affected by that form, because the export line itself is a reference the walk returns.

**Census of the form at the pin** (`obj4_aliasescape.mjs`, `walks/escape_pin.json`): every export of every module whose declaration, after resolving export aliases, is a destructured binding. **0**, among 6,966 destructured bindings and 5,730 module exports in 1,466 modules. Control: the same tool on the fixture returns 2 of 2 (`escape_fx.json`: `fire` as a declaration, `fire2` as an export specifier, renamed). Neither form occurs in the program at the pin.

**Why a walker zero cannot hide an alias.** An alias is always made at a reference to the function: the `=`, the destructure, the property value, the argument. `findReferences` returns that reference. This is measured, not asserted: in both fixture outputs the aliasing references are in the returned set, stamped `via: alias at server/a.ts:6` and `via: alias at server/a.ts:7` (twice each in `walk_fx_r5.json` and in `walk_fx_r3.json`), which the three-reference summary above does not show (Langston `1585406942367588556`). So a function the walk reports as NO REFERENCES has no alias in the program either. What the walk can miss is a later call made through an alias held in a value. There it returns the aliasing reference and either stops (TOP LEVEL, for a module-level holder: T7 K23, `universe-loader.ts:89`, whose one use is the property value `loadUniverse: loadEquityPerpUniverse` at `equity-perp-archiver.ts:26`) or walks the function that holds it. Readers carry those chains; the walk does not.

**The eight NO REFERENCES stops in T4 and T7**, each with the walk's own two textual sweeps (members used as `.name` / `['name` anywhere in the program; the name anywhere in the 178 files outside the program):

| row | function | textual member uses | outside the program |
|---|---|---|---|
| U124 | `runHistoricReplay` (`stage-b-validator.ts:48`) | 0 | absent |
| U127 | `computeContextBonusShadow` (`amr-context-bonus-shadow.ts:165`) | 0 | absent |
| U127, U143 | `dispatchExternalSignal` (`signal-orchestrator.ts:601`) | 1: `asset_classes/xstock_spot/active-dispatch.ts:296`, inside the try whose catch counts and returns; reader B carries it (`OBJ4_T4_READER_B.md`) | absent |
| U143 | `computeDriftDashboard` (`drift-dashboard-aggregator.ts:407`) | 0 | absent |
| U144 | `resolveReceivedWatchdogAlert` (`system-alerts.ts:660`) | 0 | `scripts/system-alerts.ts:50` (the record's script leg) |
| U150 | `getTelemetry` (`adaptive-scan-manager.ts:338`) | 0 | `docs/current_state/screeners_export/backend/routes.ts:16396`, an exported copy, not code that runs |
| K20 | `reloadRules` (`guardrail-policy.ts:197`) | 0 | absent |

(`dispatchExternalSignal` is reached on two rows; seven functions, eight stops.)

## What the T4 and T7 verdicts now say on their face

Both walk sections carry one line: **the walk's references are every direct reference plus same-file destructured aliases; a cross-file alias that the compiler does not link, and a call made later through a function held in a value, show as a TOP LEVEL stop or as the holder's chain, never as an absence. The verdicts are the two readers', reached before the walk was shown to anyone, so no verdict rests on a walk zero alone.**

## Not yet shown by a control (unchanged from the walker header)

Structural satisfaction with no `implements`; re-export barrels beyond what TypeScript aliases; `.call`/`.apply`/`bind`; string-keyed dispatch; registrars and DI (one reference, not the dispatch); callbacks held in arrays or maps; dynamic `import()` with a computed path; JavaScript files and TypeScript outside the program (most of `scripts/`), which the textual sweep covers by name only.
