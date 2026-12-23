# OBJ-4 CONTRACT + CLEARED throws, chunk T8, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_T8_READER_A.md`) and B blind from the site list (`OBJ4_T8_READER_B.md`, its diff against A appended after its own table), both on brief r4 (`OBJ4_ABSORB_BRIEF.md`, frozen at r3 + r4) with the settled conventions 1-7 (as in `OBJ4_T7_SETTLED.md`). T8 is the last chunk: 13 rows, not 19. Paths are written in full from the repo root.

**T4 ruling as worded by Langston (2026-12-23 13:39Z):** a catch absorbs only if the process survives AND the refusal does not surface as a non-zero exit status (`process.exitCode = 1` lets the run continue but reports failure, so it does not absorb). The readers were told the earlier phrase; no verdict here moves: no row in this chunk has an exitCode-only leg (table rows of this file containing `exitCode`: 0; control, the same count on `OBJ4_T4_SETTLED.md`: 3, U143-U145).

**No disagreement.** The readers agree on kind, verdict, absorber or exit leg and path for all 13 rows; B's diff names one presentation difference only (B writes the absorber column `none (boot exit)` where A writes `boot exit`). For the one UNREACHED-ASSERTED row, both readers have `no-catch` and neither names a latent-absorber site (Langston's 13:16Z condition 3 field). A's rows stand as written.

**Two readers agreeing is not a control**, so OLD re-read at the pin the hops every row rests on before settling:
- **Chain W (K38-K48):** `server/index.ts:310` loads the module by `await import`, `:312` `await withBootRetry('settings warm-up (B72)', () => warmModuleConstantsForSyncCallers(), bootWaitDeps)`, and the catch `:314-317` logs and rethrows (`:316`), so a non-connection-class throw reaches the boot exit. A missing row still throws: the comment at `:311` says so (`#1260`).
- **K50:** `server/scripts/paper-reset-3000.ts:294` `await storage.setScoreboardEpoch(stopReturnedAt, RUN_ID)` in `main()`, which runs only under the direct-execution test at `:354`; `main().catch` `:355-359` ends in `process.exit(1)`. Script exit.
- **K49:** the reach commands below, run by OLD.

**Counts:** ABSORBED 0 · PARTIAL 0 · NOT ABSORBED 12 (K38-K48 boot exit; K50 script exit) · UNREACHED-ASSERTED 1 (K49, no-catch).

## Chain legend (reader A)

**W** (every b72-warmup throw). `warmModuleConstantsForSyncCallers` (server/startup/b72-warmup.ts:222; returns early if `started`, :223) has one non-test caller: server/index.ts:312, `await withBootRetry('settings warm-up (B72)', () => warmModuleConstantsForSyncCallers(), bootWaitDeps)` (the arrow returns the promise; the module is loaded by `await import` at :310).
-> `withBootRetry` server/startup/db-boot-wait.ts:112 `return await fn()`; its catch :113-123 rethrows anything that is not connection-class (:114; predicate server/db-outage.ts:58-65, classifier server/db-pool-alerts.ts:257-282)
-> server/index.ts:314-317 catch logs and rethrows (:316)
-> the boot function (server/index.ts:293) ends in `.catch(handleBootFailure)` (server/index.ts:1792)
-> server/unhandled-rejection-backstop.ts:154-163 -> `reportBootFailureAndExit` :131-151 logs, tries to raise a critical alert (5 s bound), then `finally { deps.exit(1) }` (:148-149), which is `process.exit` (:161). Terminus: boot exit.

The only other reference to the warm function outside index.ts is a `.removed` archive copy under 1-system-manual/_archive and a comment at .github/workflows/ci.yml:72. `git grep "b72-warmup"` over package.json, ecosystem*, Dockerfile, .github, comms-infra and scripts returned nothing.

## Table

| id | path:line | function | throw (quoted) + guard | kind | paths (call chain -> terminus, and what the terminus does) | verdict | absorber kinds | readers | losing reading |
|---|---|---|---|---|---|---|---|---|---|
| K38 | server/startup/b72-warmup.ts:213 | `assertCalibrationEpochRows` (:209) | `throw new Error(`[ITEM4][warmup] calibration_epoch row for source='${source}' missing or invalid — … Apply migration before starting server.`)`; guard `!Number.isFinite(v) \|\| !Number.isInteger(v) \|\| v < 1` (:212), per source vts / paper_sim / live (:210) | CONTRACT: database row absent or out of range | (1) server/startup/b72-warmup.ts:250, bare synchronous call inside the async warm function, no enclosing try (:245-252) -> `warmModuleConstantsForSyncCallers` server/startup/b72-warmup.ts:222 -> chain W. Test only, not walked: server/tests/unit/b-epoch-parity-fence-resolver.test.ts:95,103 (import :20) | NOT ABSORBED | boot exit | A, B agree |  |
| K39 | server/startup/b72-warmup.ts:231 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[B72][warmup] module '${moduleName}' has zero rows — … has not been applied to this database. …`)`; guard `rowCount === 0` (:228), in the PREFETCH_MODULES loop (:224) | CONTRACT: required database rows absent | (1) chain W (not inside a try in this function) | NOT ABSORBED | boot exit | A, B agree |  |
| K40 | server/startup/b72-warmup.ts:277 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[B45][warmup] fee_model.${constant} for asset_class='${assetClass}' missing or non-numeric — … (${(err as Error).message})`)`; inside `catch (err)` (:276-282) of `getCachedNumberRequired('fee_model', …)` (:273) | CONTRACT: required database value absent; re-words a cache-read refusal | (1) the throw is in the arm of the catch at :276-282, which absorbs nothing; no outer try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K41 | server/startup/b72-warmup.ts:348 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[B-5][warmup] spy_trend_lookback_bars=${spyLookback} outside [2, 600] … refusing to start.`)`; guard `!(spyLookback >= 2 && spyLookback <= 600)` (:347) | CONTRACT: value out of range | (1) not inside a try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K42 | server/startup/b72-warmup.ts:374 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[P19-B8.5e][warmup] mark_staleness.${c} for asset_class='xstock_spot' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:373-379) of `getCachedNumberRequired('mark_staleness', c, k)` (:372) | CONTRACT: required database value absent; re-words a cache-read refusal | (1) the throw is in the arm of the catch at :373-379, which absorbs nothing; no outer try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K43 | server/startup/b72-warmup.ts:386 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[P19-B8.5e][warmup] mark_staleness cap_ms=${capMs} must exceed floor_ms=${floorMs} — refusing to start.`)`; guard `!(capMs > floorMs)` (:385) | CONTRACT: invariant between two database values | (1) not inside a try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K44 | server/startup/b72-warmup.ts:392 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[B-PRICE-STALENESS-BOUND][warmup] mark_staleness cold_mark_max_ms=${coldMs} outside (0, cap_ms=${capMs}] — refusing to start.`)`; guard `!(coldMs > 0 && coldMs <= capMs)` (:391) | CONTRACT: value out of range | (1) not inside a try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K45 | server/startup/b72-warmup.ts:396 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[P19-B8.5e][warmup] mark_staleness budget_k=${budgetK} outside (0,1) — … Refusing to start.`)`; guard `!(budgetK > 0 && budgetK < 1)` (:395) | CONTRACT: value out of range | (1) not inside a try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K46 | server/startup/b72-warmup.ts:401 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[P19-B8.5e][warmup] mark_staleness sigma_max_age_ms=${maxAgeMs} must exceed sigma_refresh_after_ms=${refreshMs}, … Refusing to start.`)`; guard `!(maxAgeMs > refreshMs)` (:400) | CONTRACT: invariant between two database values | (1) not inside a try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K47 | server/startup/b72-warmup.ts:452 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[reorg-B2][warmup] expectancy_gates.${c} for asset_class='${assetClass}' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:451-457) of `getCachedNumberRequired('expectancy_gates', c, k)` (:450) | CONTRACT: required database value absent; re-words a cache-read refusal | (1) the throw is in the arm of the catch at :451-457, which absorbs nothing; no outer try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K48 | server/startup/b72-warmup.ts:463 | `warmModuleConstantsForSyncCallers` (F:222) | `throw new Error(`[reorg-B2][warmup] roi_gating.min_roi for asset_class='${assetClass}' regime='${regime}' missing — … (${(err as Error).message})`)`; inside `catch (err)` (:462-467) of `getCachedNumberRequired('roi_gating', 'min_roi', …)` (:461) | CONTRACT: required database value absent; re-words a cache-read refusal | (1) the throw is in the arm of the catch at :462-467, which absorbs nothing; no outer try -> chain W | NOT ABSORBED | boot exit | A, B agree |  |
| K49 | server/storage.ts:1199 | `updatePresetLearningStatus` (server/storage.ts:1184) | `throw new Error(`Preset ${params.presetName} not found for mode ${params.mode}`)`; guard `!result` (:1198), the update returned no row | CONTRACT: target row absent | No caller. Search: `git grep -n "updatePresetLearningStatus"` over the whole tree (excluding *.md, *.patch, *.jsonl, *.json) returns only the interface line server/storage.ts:405 and the definition :1184; `git grep -n "updatePreset"` over server, scripts, shared, client returns the same two; `git grep -nE "storage\[[^0-9]"` over server, scripts, shared returns nothing (computed-name access). Former names: `git log --follow` shows no rename of server/storage.ts; P19_B_RENAME_INVENTORY_MERGED.md has 0 hits for `updatePreset` (same file: `closed_trades` 3 hits). Positive control: the same grep finds the definition and interface, and the same search form for `setScoreboardEpoch` finds the call at server/scripts/paper-reset-3000.ts:294. History (`git log -S`): a call existed in server/services/goals-learning-engine.ts, a file deleted in commit 11032bf90 (2026-02-03). The function has no try/catch of its own | UNREACHED-ASSERTED / no-catch | none (no path) | A, B agree |  |
| K50 | server/storage.ts:4230 | `setScoreboardEpoch` (server/storage.ts:4228) | `if (!updatedBy \|\| !updatedBy.trim()) throw new Error('[setScoreboardEpoch] updatedBy is required (it is the audit trail)');` (guard is the `if` on the same line) | CONTRACT: required input absent | (1) server/scripts/paper-reset-3000.ts:294 `await storage.setScoreboardEpoch(stopReturnedAt, RUN_ID)` in `main()` (:163), no enclosing try -> `main().catch(...)` :355-359: logs CRASHED and the state line, then `process.exit(1)` (:358). `main()` runs only under the direct-execution test at :354; the file is entered by name (header :19, `npx tsx server/scripts/paper-reset-3000.ts`); `git grep "paper-reset"` over package.json, ecosystem*, Dockerfile, .github, comms-infra, scripts found no wiring of this script (the one hit is a different test file name). The argument passed is `RUN_ID` (:80), a template with a fixed prefix. Tests only, not walked: server/tests/integration/b-sizing-inc3-db.test.ts:61,75,85,86 | NOT ABSORBED | script exit | A, B agree |  |

## K49: the per-function basis, exact commands and raw output

| row | function | basis at the pin (tests excluded) |
|---|---|---|
| K49 | `updatePresetLearningStatus` (`server/storage.ts:1184`, a `DatabaseStorage` method; interface line `:405`), throw `:1199` | no reference outside its declaration and interface line, by name or by a computed name on `storage`; its one former caller was in `server/services/goals-learning-engine.ts`, deleted in `11032bf90` (2026-02-03, "Remove legacy trading systems ...") and absent at the pin. No catch of its own, so `no-catch`, and no latent-absorber site to name |

Run by OLD on 2026-12-23 in the checkout pinned at 8c8b46bf6 (Langston 12:04Z condition (b), 12:23Z per-function rule). Rename check: no rename in the history of `server/storage.ts`; the rename inventory holds no `updatePreset` (0 lines, against 3 for `closed_trades` in the same file). Positive controls: the member-call form finds `storage.setScoreboardEpoch(` at its one script call, and the computed-name form finds `map[tf]` at `server/services/strategy-features.ts:357`. A call through a handle typed `any` would not show by name; the W6 census (`OBJ4_REWALK_RUN1.md`) lists every member call on an `any` receiver, and none is named `updatePresetLearningStatus` (`anycalls.json`).

```
$ git -C pin101m rev-parse HEAD
8c8b46bf6ca88ab29d0cc719d508b5a646192ded
$ git grep -n -E 'updatePresetLearningStatus|updatePresetLearning|PresetLearningStatus' -- . ':!*.md' ':!*.json' ':!*.txt' ':!*.jsonl' ':!*.patch'
server/storage.ts:405:  updatePresetLearningStatus(params: { mode: 'live' | 'paper'; presetName: string; lastAdjustedAt: Date; learningActive: boolean }): Promi
server/storage.ts:1184:  async updatePresetLearningStatus(params: { mode: 'live' | 'paper'; presetName: string; lastAdjustedAt: Date; learningActive: boolean })
$ git grep -n -E 'storage\[[^0-9]' -- server scripts shared ':!server/tests'   # computed-name access
(exit 1)
$ git grep -n -F 'storage.setScoreboardEpoch(' -- server scripts shared ':!server/tests'   # positive control, same member-call form
server/scripts/paper-reset-3000.ts:294:  const epoch = await storage.setScoreboardEpoch(stopReturnedAt, RUN_ID);
$ git log --follow --diff-filter=R --format='%h %s' -- server/storage.ts | head -3   # rename check
(end)
$ grep -c 'updatePreset' 'Scope Files/P19_B_RENAME_INVENTORY_MERGED.md'
0
$ grep -c 'closed_trades' 'Scope Files/P19_B_RENAME_INVENTORY_MERGED.md'   # control on the same file
3
$ git log -S updatePresetLearningStatus --format='%h %ad %s' --date=short -- server | cat
11032bf90 2026-02-03 Remove legacy trading systems and streamline to predictive learning
8a6bb00cc 2025-10-28 Improve system health by resetting critical metrics and adding adaptive learning
60894b300 2025-10-28 Update system metrics and add new learning metrics for trading strategies
$ git cat-file -e HEAD:server/services/goals-learning-engine.ts
fatal: path 'server/services/goals-learning-engine.ts' does not exist in 'HEAD'
(exit 128)
$ git grep -n -E 'map\[[^0-9]' -- server/services/strategy-features.ts   # positive control for the computed-name form
server/services/strategy-features.ts:357:  return map[tf] || 60;
```

## Table population (Langston 13:00Z, `1585280836285235201`)

This file holds 2 table blocks. Block 1, the settled table: 13 data rows, 10 cells each under the escape-aware split (`(?<!\\)\|`); escaped pipes 6, four on the K38 row (two `\|\|` in the quoted guard) and two on the K50 row (one `\|\|`), which a naive split reads as 14 and 12 cells. Block 2, the K49 basis table: 1 data row, 3 cells, 0 escaped pipes. Controls both ways: 0 rows below their block's modal width and 0 even backslash runs before a pipe.

## Compiler walk

`obj4_callwalk.mjs` at the pin (`head 8c8b46bf6ca88ab29d0cc719d508b5a646192ded program 1469 excluded 178`), diffed by `walkdiff.py` (committed beside the other tools, `OBJ4_CHUNKS/walkdiff.py`; its inputs are `OBJ4_CHUNKS/walks/walk_T8.json`, the walk's output (whose site list, `walks/ck_T8.txt`, is `obj4_callwalk.mjs`'s input, not `walkdiff.py`'s), plus the chunk's `OBJ4_T8_READER_A.md`, `OBJ4_T8_READER_B.md` and `OBJ4_T8_SETTLED.md` in the directory given; reproduce with `python walkdiff.py walks/walk_T8.json . T8` from `OBJ4_CHUNKS`, output `walks/walkdiff_T8.txt`; it counts a walk reference as cited when the same id's row in reader A, reader B or this file names the line with the file's basename, and it expands the short forms these files define: AEE, AES, CRON, SA, SO, TEC, TE, UL, VTS, XOC). Before the short forms were expanded the T5 diff counted `active-execution-engine.ts:8811` (U171) as uncited although both readers cite it as `AEE:8811`; the expansion moved that one reference and no other, in T5, T6 or T8 (the T4 walk is still to be re-run, so it is not counted here). Read after both readers and after the settling.

Run: sites 13, errors 0; stops: SEEN 10, TEST FILE 6 (listed, not walked), INTERFACE MEMBER DECLARATION 2, ANONYMOUS 1, TOP LEVEL 1. Diffed both ways:
- walk -> readers: 6 distinct non-test caller references, 5 cited by line. The one uncited is `storage.ts:749`, the `setScoreboardEpoch` member of `export interface IStorage` (opened at `storage.ts:374`), a declaration and not a call (K50). It changes nothing.
- readers -> walk: K38's chain (`b72-warmup.ts:250` in `warmModuleConstantsForSyncCallers` <- `index.ts:312`) stops at the anonymous function passed to `withBootRetry` (W4); the readers carried it through the catch at `index.ts:314-317`, the rethrow at `:316` and the boot `.catch(handleBootFailure)` at `:1792`. K39-K48 stop at SEEN on that same function, so their boot-exit reading rests on K38's chain. K49: the walk finds one reference to `updatePresetLearningStatus`, the interface member declaration at `storage.ts:405`, no call through the interface and no text-only member use (`count: 0`), which matches the readers' UNREACHED-ASSERTED and the name grep above (`:405` and `:1184` only). K50: the walk reaches `server/scripts/paper-reset-3000.ts:294` in `main`, then the top-level `main().catch` at `:355`, matching the readers' script exit.
