# B-TRADE-RECORD-JOINABILITY — CHANGE LIST (row 114)

**change-class: architecture** · owner CC-B · reviewer Langston · scope `B_TRADE_RECORD_JOINABILITY_SCOPE.md` r2 · pre-audit `B_TRADE_RECORD_JOINABILITY_PRE_AUDIT.md` (Step 2 PROCEED `1585400963236364460`, addendum `1585402580492877936`).

Step 3 lands in two commits. **Part 1 (this list, `5648af22e`) is OBJ-2.** Part 2 is OBJ-1 (P1 migration, P2 writer, P3 the ten comment citations, P5(a)). **Correction (2026-12-24):** this line said part 2 "waits for row 104 to be live". The pre-audit's Δ7, approved at Step 2, binds only MANIFEST order (OBJ-1's entry after row 104's) and deploy order (row 104 deploys first); no shared table is altered. So part 2 is written now and deploys after row 104.

---

## PART 1 — OBJ-2: ONE KEY FOR ONE SCAN PASS (`5648af22e`)

| plan item | file | change |
|---|---|---|
| **P4(a)** | `server/services/data-archive/signal-eval-archiver.ts` | `capturePreFilterReject` takes a **required** `scanPassId: string \| null`, written at `gate_decision.scanPassId` **after** the `gateDetail` spread, so a detail key cannot overwrite it (test proves a `scanPassId: 'spoof'` detail loses). Required, so no call site can drop it silently. |
| **P4(a)** | `server/services/fx5-scanner.ts` | The pass id **reuses the existing `scanCycleId`** (REB 2.8.4). It is now minted at the top of `scanMode`'s try, instead of beside the Stage-3 cache, so every capture of the pass sees it. It goes to `collectAdaptiveBatch`, the `pattern_imf` capture, the three family captures, `addSurvivors(…, false, scanCycleId)` and `addPatternPoolSurvivors(…, scanCycleId)`. The archive key stays `scanPassId`. |
| **P4(a)** | `server/services/market-scanner.ts` | `collectAdaptiveBatch` options gain `scanPassId?`; all seven captures carry it. Passed by argument, never a module global: two modes scan concurrently. |
| **C-8** | `signal-eval-archiver.ts` | The comment now says the ROW's score columns stay null, not that the pair was never scored. |
| **P4(b)** | `server/services/active-filter-pool.ts` | `ActiveFilteredPair.scanPassId?`. `addSurvivors(…, skipPassiveCheck=false, scanPassId=null)` and `addPatternPoolSurvivors(mode, survivors, scanPassId=null)` stamp it on a **new entry or an expiry re-add only**. The REB 2.2 skip branch is untouched, so a re-seen entry keeps the pass that admitted it. An expired entry is re-added by **two** paths, and both stamp the new id: the new-entry branch after `removeExpiredEntries` (`active-filter-pool.ts:325`) and the inner `now >= existing.expiresAt` branch (`:342`). *(Corrected at Step 4: this sentence named only the first; Langston `1585528182436659261`.)* `getFX5DataForSymbol` returns `scanPassId ?? null`. |
| **P4(b)** | `server/services/unified-filter-gateway.ts` | Cold hydration is not a scan pass: it passes `null` explicitly. |
| **P4(c)** | `server/services/signal-orchestrator.ts` | The SQE refusal `gateDetail` and the `admitted` `gateDecision` carry `fx5Data?.scanPassId ?? null`, read from the one pool lookup the orchestrator already makes. |
| **P4(d) crypto** | `server/services/vts-runner.ts` | The crypto `admitted` row in `generatePhase10Signal` carries `signalId: tradeId`. `tradeId` is persisted as `vts_open_trades.id` before this write and a failed persist aborts the open, so the key never dangles. |
| **P5(b)–(d)** | `server/tests/unit/b-trade-record-joinability.test.ts` (new, 7 tests) | (b) a pair with DBS 0.2 fails family A, reaches family B and passes; the family-A reject row's `scanPassId` equals the pool entry's, equals `getFX5DataForSymbol`'s. C-10 control: a pair at 0.35 is routed away from both ordinary families. An inactive engine writes no row and still admits. (c) quant pool and pattern pool: a skip inside the time-to-live keeps the old id, the expiry re-add takes the new id; a gateway entry reads null. (d) a source check that the admitted block keys on `tradeId`. |
| **P5** | `server/tests/unit/p19-b5a-reject-capture.test.ts` | Every call carries `scanPassId`; the first asserts the stamp beats a `gateDetail` key. |

**Mutation proof:** removing the pool's new-entry stamp fails 2 tests; removing the archiver's stamp fails 2 tests. Both restored.
**Checks:** tsc 313 = 313; db-helper validate OK; mutation-anchor 0 findings. Full suite: the 15 known environment failures plus 8 files that hit the 5-second timeout under load; all 8 re-run alone, 7 pass, and `b79-0n-storage-sqe-asset-class-routing` passes 2/2 alone and failed the same way before these edits were in the tree.

### DECLARED FOR STEP 4 — three things Langston rules on

1. **`scanCycleId` reuse.** The plan said "mint one id at the pass start". An id for that pass already existed; I moved its mint to the top and reused it rather than adding a second id for the same pass. Its other readers (the Stage-3 cache key) see the same value, minted a few lines earlier in the same call.
2. **`runFamilyImf` lift — a structural deviation.** The family IMF loop was inline in `scanMode`, so P5(b) could not run one real pass through it without the whole scanner. I lifted it unchanged into an exported `runFamilyImf<T>()` (`git diff -w` shows the body unchanged apart from types and the id). The alternative was a test of a copy, which proves nothing about the shipped loop.
3. **The audit-aid limit (PM `1585475799690248195`, Langston `1585474454727819356`).** `code-refs.mjs` and `census.mjs` list only the import line for a function loaded inside another function (`const { fn } = await import(…)`) and do not say so. For this batch's changed functions I checked by hand at `origin/migration/aws-supabase` (`git grep -nE "import\(['\"][./]*.*(signal-eval-archiver|active-filter-pool|fx5-scanner|market-scanner)" -- server shared`, tests excluded, 32 hits, every one read): no dynamic import takes `capturePreFilterReject`, `collectAdaptiveBatch`, `addSurvivors` or `addPatternPoolSurvivors`. The archiver hits all take `archiveSignalEval` / `buildBarProvenance` / `getProvenanceDropStats`; the six pool hits call `initialize`, `getActivePool`, `getPoolSize`, `enforcePassiveModeIfStopped`, `clearPool`, or nothing (`routes.ts:11828` imports the pool and never uses it); the scanner hits take `fx5Scanner` or the benchmark list. To be re-run at the Step-4 ref.

---

## OPEN — THE xSTOCK LEG OF P4(d): A DESIGN READ, NOT PICKED BLIND

Langston's Step-2 ruling put xStock out of Step 3 until a read names (a) or (b) and the reader rule for an unmatched id.

**The object, at the ref:** `server/asset_classes/xstock_spot/eval-cycle.ts` writes the `admitted` row (`archiveSignalEval`, `rejectStage: 'admitted'`) and only afterwards calls `const tradeId = await registerOpenVtsTrade(xOpenTrade)`. `xOpenTrade` carries no `id`, so the registrar mints one (`vts-runner.ts:5250`, ``input.id ?? `vts_${input.assetClass}_${Date.now()}_…` ``). The registrar returns null on three refusals and throws on none: a venue transition pause, a duplicate id, and a persist failure. It does not change its input.

**Crypto, for parity:** its `admitted` row is written only after the open persisted. A refused crypto open writes no `admitted` row.

| option | what changes | cost |
|---|---|---|
| **(a)** write the `admitted` row after `registerOpenVtsTrade`, only when it returns an id, with `signalId = tradeId` | xStock matches crypto: an `admitted` row always means an opened trade, and its key always resolves | xStock `admitted` rows stop counting net-EV passes whose open was refused (mostly venue transition pauses around the weekend boundary). Any count of xStock `admitted` rows drops by that number from the deploy, so it is a telemetry break to date by deploy. The refusal itself is already logged by the registrar. |
| **(b)** mint the id in `eval-cycle` through a helper exported from `vts-runner` (one template), pass it as `input.id`, and write it on the `admitted` row | every net-EV pass keeps its `admitted` row | a refused open leaves an `admitted` row whose `signalId` matches no `vts_open_trades` row. Readers must treat "no match" as "open refused", and that reading is not unique: a parent later swept by the 365-day cleanup also stops matching. |

**My recommendation: (a).** It gives one meaning to `admitted` across both VTS classes, and its key cannot dangle, so no reader rule is needed. The count change is a one-time, deploy-dated break in a telemetry stream, not a change to any trading decision; the step is **outcome-neutral** for trading (no decision, opportunity set or outcome changes) and moves only the meaning of the xStock `admitted` count.
**Not measured:** how many xStock net-EV passes are refused at open per day. That needs a staging read, which needs PM's clearance; I will ask for it with the Step-4 dispatch if Langston wants the number before ruling.
**Cost:** about 10 lines plus one test. If Langston rules (a) or (b) at Step 4, it folds into part 2; otherwise it is carried as a named open item in the completion report.

---

## PART 2 — OBJ-1: THE ALTERNATES ROW NAMES ITS PARENT (2026-12-24)

| item | file | what changed |
|---|---|---|
| **P1** | `drizzle/migrations/2026-12-24-b-trade-record-joinability.sql` + `-rollback.sql` (both in git, `git add -f`); `MANIFEST.txt` entry directly after `2026-12-23-b-excursion-record.sql` | `ALTER TABLE exit_strategy_alternates ADD COLUMN IF NOT EXISTS parent_open_trade_id TEXT` with a column comment (the open trade id; NULL for paper and for every row before this column; never back-filled; an unmatched id older than the parent's retention is a swept parent, the pre-audit addendum's retention bound). No index (Δ6). **Added beyond the plan text:** `SET LOCAL lock_timeout = '5s'`, the house form of every recent migration, so a wedged ALTER fails the deploy instead of stalling. Rollback: `DROP COLUMN IF EXISTS` plus its `_migrations` row, after the previous sha is deployed (§2.5). |
| **P2** | `server/services/exit-strategy-replay-service.ts` `persistExits` | each row gains `parent_open_trade_id: ctx.vtsOpenTradeId ?? null`; the INSERT column list and VALUES name it. `ReplayContext.vtsOpenTradeId`'s comment says it is now also stored. **`persistExits` is now exported** (one line), so P5(a) drives the shipped function rather than a copy; its one production caller (`replayAndPersist`) is unchanged. |
| **P3** | same file, `server/services/vts-service.ts` | the ten citations of pre-audit §2.3, each re-derived at the edited tree: INSERT `(:308)`, OHLC fetch `(:144)` (both twice), closed-id rebuild `(:953)` / `vts-service.ts:953` (three), the sole caller `vts-service.ts:1168`, `utils/export-csv.ts:216`, `vts-runner.ts:4570` (the pre-audit's `:4563` has since moved; `originalSignalId: trade.id` is at `:4570` now). `vts-service.ts` keeps its line count, so its own citations hold. |
| **P5(a)** | `server/tests/unit/b-trade-record-joinability-obj1.test.ts` | three tests on the rendered SQL and its bound parameters: a VTS close writes the open id on every row; a paper replay writes NULL and runs no lookup; `trade_id` stays the rebuilt close id. **Mutation-proved:** with the column removed from the INSERT, the first two fail. |

Checks: tsc baseline OK (313); mutation-anchor 0 findings; db-helper validator OK; P5(a) + the F-NOW test 13/13; migration-fence and VTS-service tests 68/68.

## STEP 4 — PARTS 1 AND 2 PROCEED; THE xSTOCK LEG RULED (b) (Langston `1585528182436659261`, at `305aa1481`)
Parts 1 (`5648af22e`) and 2 (`b6a723b76`) PROCEED, with all three declared items approved. CI 51511120566 4/4 at `6b38d852` contains both.
**On the xStock leg he overruled my (a) and ruled (b)**, for five measured reasons: crypto's `admitted` write is itself inside a try after the persist, so `admitted` is not a trade census in either class (`vts_open_trades` is); (a) would delete the only per-signal record of a refused open while `B-OPEN-REFUSAL-DURABLE-ROW` (row 8a, `#1083`) is parked; the loss clusters at the venue-transition/weekend boundary, a wrong-population bias for any later xStock admit-rate read; (b)'s cost (an unmatched id) is already answered by the migration's own age rule; and (b) is reversible where (a) is not. No refusal-rate read wanted first.

## STEP 3 PART 3 — THE xSTOCK LEG, OPTION (b), PLUS C-11 AND C-12 (for Step 4 re-review)
| item | file | change |
|---|---|---|
| **P4(d) xStock** | `server/services/vts-runner.ts` | New exported `mintVtsTradeId(assetClass)`: the ONE id template. The registrar now reads `input.id ?? mintVtsTradeId(input.assetClass)`, byte-identical output to the inline form it replaces, so every caller that passes no id is untouched (crypto does not use the registrar at all; it mints at `:2407`). |
| **P4(d) xStock** | `server/asset_classes/xstock_spot/eval-cycle.ts` | New exported `archiveAdmittedThenOpen(xOpenTrade, counters, archive, buildAdmitted)`: mint the id, write it on the `admitted` row at `gate_decision.signalId` (the crypto and paper key), then `registerOpenVtsTrade({ ...xOpenTrade, id })`. The call site hands it the existing admitted block unchanged, as a thunk, so building the row stays inside the try (a throw while building it still counts an archive failure and the open still runs, exactly as before). **Archive-before-register is kept and its reason is written in the helper's comment** (B-NEW-53.2 `#208`: admitted-archival stays decoupled from open success; the call-site comment `:1162-1168` is untouched). **Reader rule, in the migration's words, in the code:** an unmatched `signalId` is a refused open when the row's `captured_at` is younger than `vts_open_trades` retention (a trade is swept only after it closes, so no younger parent can be gone), refused-or-swept when older. Langston's message says the archive row carries `created_at`; the column is `captured_at` (`2026-04-22-initial-schema.sql`, the table has no `created_at`), so the rule names that. |
| **C-11** | `server/services/data-archive/signal-eval-archiver.ts` | `capturePreFilterReject` writes `label` after the `gateDetail` spread too, so neither named key can be overwritten. No caller passes a `label` in a detail today, so no stored row changes. |
| **C-12** | `server/services/vts-runner.ts` | The crypto admitted comment now cites each line with its text: `id: tradeId` (`:2565`), `insertOpenTrade` (`:2727`), `return null` (`:2736`). |
| **test** | `server/tests/unit/b-trade-record-joinability-xstock.test.ts` (new, 4) | Runs the shipped helper with only the registrar replaced: (1) a refused open (registrar → null) still leaves an `admitted` row whose `signalId` is the id handed to the registrar, in the registrar's template, with the gate fields intact, archive before register; (2) an opened trade's admitted row joins on the returned id; (3) a throw while building the row counts a failure and still opens; (4) static: the eval cycle calls the registrar only inside the helper, the registrar uses the template, one copy of the format. |
| **test** | `server/tests/unit/p19-b5a-reject-capture.test.ts` | The spoof detail also carries `label: 'spoof'`; the row's label must stay the named one. |
| **test** | `server/tests/unit/b-xstock-dbs-to-strategies.test.ts` | The eight-sites `detectDbsScore` fence counted only `archiveSignalEval({`, so the admitted row's new thunk shape read as a missing site (7 ≠ 8, caught by the full suite). It now counts both shapes, pins the thunk shape to exactly one, and ends each block at `});` or `}));`. |
**Mutation proofs:** no `id` to the registrar fails 2; no `signalId` on the row fails 2; register before archive fails 1; `label` back before the spread fails 1 (p19-b5a); the admitted row losing `detectDbsScore` fails 1 (DBS fence).
**Checks:** tsc 313 = 313; db-helper validator clean; mutation-anchor 0 findings; full suite 550 files pass, the 16 failing files are the 15 local-environment files plus the DBS fence, fixed and re-run 16/16.

## CARRIED TO LATER STEPS
- **C-7:** correct the §2.4 `#173` line (three causes for set-parent/null-state) before Step 10 writes it.
- **C-9:** the Step-7 read is pre-registered in the pre-audit §8a.
- **STORAGE_POLICY gap:** `exit_strategy_alternates` has no retention row. Step 10 returns a retention row **or** an explicit reasoned no-retention judgement, not the word "judged" (Langston).
- **C-13 (Step 11):** name the follow-on for an index on `parent_open_trade_id`: the concurrent form already exists on this table (`server/migrations/manual/B82_asset_class_indexes.sql`), so a future reader joining on the column at volume knows the mechanism and the precedent.
