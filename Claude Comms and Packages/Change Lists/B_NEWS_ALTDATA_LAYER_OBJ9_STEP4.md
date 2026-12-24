# B-NEWS-ALTDATA-LAYER (row 124c) objective 9 — Step 4 change list: retire B67.1's macro confidence multiplier

**(i) DECLARED CHANGE-CLASS:** `architecture` (scope header, `B_NEWS_ALTDATA_LAYER_SCOPE.md`).
**(ii) DOC SET for `architecture`:** SCOPE present (`Scope Files/B_NEWS_ALTDATA_LAYER_SCOPE.md`) · PRE_AUDIT present (`Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md`, objective 9 = increment 2) · COMPLETION_REPORT absent (Step 11) · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_MANUAL, SYSTEM_IMPACT_MAP absent (Step 10; SIM B67.1 section + SysManual §B67 lines listed in pre-audit plan Step 10 row) · DELETED_COMPONENTS_LOG present (entry in this commit) · MEMORY files at Step 10.
**(iii) STEP-2 REFERENCE:** `Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md`, increment 2, PROCEED folded at `d4c35acac`, P9-8 owner correction `e639440e7`; Langston 1585714067157553263 (Finding A withdrawn, the `aee:9322` comment carry, "live callers" wording).

**Release status:** written and reviewed only. PM wait-fill (17:39Z): no deploy, no database write, and not released until Kyle has seen the design (sent to him 17:42Z, 1585713938631364731).

## What this commit does (P9-1 to P9-6)

| plan item | change | where |
|---|---|---|
| P9-1 | `calculatePairRegime` loses `macroModifier`; multiply + 0.45 floor → `Math.min(confidence, 1.0)` | `market-regime.ts` |
| P9-2 | MCE macro refresh, per-class map, getters, cold-start refusal, `macro` context field, pair-scan `modulators.macro_modifier_value` removed | `market-context-engine.ts`, `types/market-context.ts` |
| P9-3 | trade-record `macroModifierValue` writes removed (history column kept, reads null for new rows) | `active-execution-engine.ts`, `xstock_spot/eval-cycle.ts`, `vts-runner.ts`, `vts-service.ts` |
| P9-4 | `macro-modifier.ts` deleted (types moved to `crypto-macro-types.ts`); `b67_1` ablation case + both emit hooks; settings migration + rollback (in git) + MANIFEST | `factor-ablation-builders.ts`, `signal-orchestrator.ts`, `vts-runner.ts`, `drizzle/migrations/2026-12-24-b-news-altdata-macro-multiplier-retire*.sql` |
| P9-5 | `isHighConfidenceRegime` (no caller) deleted; tests updated, two retired | `market-regime.ts`, tests |
| P9-6 | missing regime config REFUSES the confidence chain instead of the hard-coded `?? 0.4` | `signal-orchestrator.ts`, `vts-runner.ts` |

Not in this commit: P9-9 (`macro_feed_archive.modifier_value`), P9-10 (`expectancy.ts` helpers, after a type-aware census), and the `aee:9326` `computeGlobalStability` constant inputs (Finding A withdrawn; comment corrected).

## Load-bearing hunks

**P9-1 `market-regime.ts`**
```diff
-  confidence = confidence * macroModifier;
-  confidence = Math.min(Math.max(confidence, regimeConfig.b67_5PostCompositionFloor), 1.0);
+  // Upper bound 1.0 kept (IE has no ceiling: vol 0.05, ADX 90, |DBS| 0.8 → 1.03).
+  // Lower bound REMOVED (rule 18): the multiply was the only way below 0.50;
+  // the classifier's own minimum is min(0.50, regimeConfig.tfsDesatMin).
+  confidence = Math.min(confidence, 1.0);
```

**P9-6 `signal-orchestrator.ts` (VTS runner identical shape, `source=vts-runner`)**
```diff
+      if (fullRegimeConfig === null) {
+        chainRefused = 'regime_config_missing';
+        console.warn(`[B67.5][CHAIN_REFUSED] symbol=${rawSignal.symbol} reason=${chainRefused} source=signal-orchestrator`);
+      } else {
+        modulatedConfChain = Math.max(fullRegimeConfig.b67_5PostCompositionFloor, Math.min(1.0, modulatedConfChain));
+      }
-    const chainFinalConfidence = modulatedConfChain;
+    const chainFinalConfidence: number | null = chainRefused === null ? modulatedConfChain : null;
+    if (chainFinalConfidence !== null) { /* buildAllAlternates + emitAblationRecord */ }
...
-        confidenceModulated: chainFinalConfidence,
+        confidenceModulated: chainFinalConfidence ?? undefined,
+          chain_modulated_confidence: chainFinalConfidence,
+          ...(chainRefused !== null ? { chain_refused: chainRefused } : {}),
```
The chain value is telemetry and ablation only: nothing gates on it (orchestrator `:2150-2223`, VTS `:3119-3257`), so a refusal removes a number, not a trade.

**VTS archive no longer falls back to predictive confidence**
```diff
-  const chainModulatedConfidence =
-    persistedTrade?.regimeConfidenceModulated ?? predictiveConfidence ?? undefined;
+  const chainModulatedConfidence: number | null =
+      _chainRefused === null ? (persistedTrade?.regimeConfidenceModulated ?? null) : null;
```

**Boot prefetch (`b72-warmup.ts`)** — `'mce_config'` removed from PREFETCH_MODULES. Its only row was the xStock macro stand-in; a prefetched module with zero rows refuses boot, so this ships WITH the migration (forward order is safe: build → migrate → restart; rollback order is backwards, stated in the migration header).

## Census additions beyond the pre-audit (each found by tsc or grep during the edit)
1. `regime-phase.ts:455` caller of `calculatePairRegime`.
2. Two one-shot scripts: `server/scripts/b70-b62-relabel-runner.ts`, `server/scripts/diagnostic-11.4G.ts` (outside the server tsconfig; fixed by hand).
3. The MCE pair-scan archive write `modulators.macro_modifier_value`.
4. `server/scripts/w20c/real-deps.ts` readiness check on the macro context (row 107's tool — NEW Claude told). On replay of pair-scan rows recorded before this change, `w20c/replay.ts:294` will report a different `regime_confidence` on essentially every crypto row — the larger diff (Langston, staging `pair_scan_archive`, last 2 days: 252,699 crypto rows all carry `macro_modifier_value`, range 0.85–1.05, mean 0.92008, exactly 1.0 on 131; xStock 289,220/289,220 at 1.0) — and `:296` reports `modulators.macro_modifier_value`. Both sit in `reportedDiffs`, not `diverged`, so neither excludes or grades a row (NEW Claude, 1585725295225217218); tonight's pilot runs from `a7b40afb1`, before this change.
5. The `b72-warmup` `mce_config` prefetch (above).
6. The orchestrator phase-preference branch was gated `else if (macro !== null)`.
7. `factor-ablation-builders.ts`'s array-return path existed only for b67_1's three alternates; `buildAllAlternates` is now `inputs.map(...)`.

## Judgement calls to attack
1. **Phase-preference branch `else if (macro !== null)` → `else {`.** Past warm-up the macro context was always present (the MCE throws on an empty one), so the gate was true in every case that reached it. Removing it changes nothing on a warm process; on a cold one the phase preference now applies where it was skipped. Is that the right reading, or should the branch carry its own readiness test?
2. **Migration row count unread** (KD-268 database freeze tonight). Forward deletes by name; the rollback restores seed-history values (21 macro rows + 1 mce_config). Carry: before release, read the live rows and correct the rollback values.
3. **Straddling VTS trades** lose `macroModifierValue` on their close row (the field is gone from the in-memory type); paper trades keep theirs (written at open). Accept as a stated limit?
4. **Refused chain emits no ablation record.** No chain-final value to divide alternates by; the warn line counts it. Alternative: emit with a null reference.
5. **P9-6 scope** — the old `?? 0.4` sat in both chains; both now refuse. `b67_5_post_composition_floor` stays for those clamps.

## Verification
- tsc baseline: see the dispatch line (`node scripts/check-tsc-baseline.mjs` against 313).
- vitest: 14 directly edited/affected files 175/175 pass; every unit test file importing an edited module (175 files, 3 chunks): all pass except three unrelated to this change — `b-orch-bar-time-replay` (needs a local Postgres, ECONNREFUSED at its own `prefetchModule` of strategy modules), `b-tsc-baseline-fix` (file does not parse under local Windows vitest; untouched), `b-xstock-feed-sanity-book-state` (passes alone; failed only under load).
- Retired-name census after edit: `getCurrentMacroContext|macroCachedContext|computeMacroModifier|buildB67_1Alternates|MacroModifierResult|MacroModifierConfig|isHighConfidenceRegime` → only a comment in a test header.

## Round 2 — Langston's Step-4 verdict (1585724639697698828 queue; CHANGES-NEEDED, C-1 + C-2)

**C-1 (refusal branch untested) — DONE.** The refusal decision moved into ONE helper both chains call, `finalizeChainConfidence` + `chainRefusalModulators` (`factor-ablation-builders.ts`), so the branch is testable without running either chain. New `server/tests/unit/b-news-altdata-chain-refusal.test.ts`, 7 cases: behavioural (null config ⇒ confidence null, reason, exactly one warn naming the source; never 0.4 or any number; CONTROL clamp to [floor, 1.0] with no warn; modulator fragment) and structural (each chain calls the helper with its own source; the one alternates build and the one emit in each file sit after the refusal gate; VTS persists `_chainFinal.confidence`; VTS archive null on refusal; no `?? 0.4`, no private clamp). The structural half proves wiring, not a run. **Mutation proof:** helper returning 0.4 on refusal, and VTS persisting the raw chain, each turned the suite red (3 failures); restored, 7/7.
**C-2 (wrong replay field named first) — DONE** in census item 4 above and the deletion log's blast-radius line.
**Nits:** `_b67_1_alternates` → `_chainAlternates` (rule 18); `b76-chain-final-emit` dispatcher inputs typed (`assetClass` added, `as any` removed).

**Carried to the completion report (Langston's numbers, his measurement):**
- Straddlers: 592 open VTS trades and 20 open paper positions at 18:36Z Dec 24. The 20 paper keep their value; the 592 VTS closes carry null while their open rows carry a value — a record-shape note (every reader is null-tolerant), stated with the deploy stamp.
- The multiply and the 0.45 floor are NOT separable: the floor binds today (crypto `min(regime_confidence)` = 0.450000 over 252,699 rows) and cannot bind once the multiply is gone (live branch minima ≥ 0.50; `b67_3_5_tfs_desat_min` 0.50 on all three rows). Crypto published classifier confidence rises ~8.7% on average, up to ~17.6%; no decision reads it (B3, re-read by Langston).
- Between `db:migrate` and `pm2 restart` the old process may log `[B67.1][asset_class=…] missing module_constants` once; per-group fault tolerance keeps the prior cache. Cosmetic — named so the deploy's error line is not read as a failure.
- Rollback values: Langston read the live rows — 21 rows, all values match the rollback, `b67_1_enabled` has 0 live rows, no non-`*` exchange/strategy/regime. Carry discharged.

**Folded into P9-9 (display-only, no new slot):** on the active path `regimeConfidenceRaw` and `regimeConfidenceModulated` are now identical by construction, so a modulation-effect read there is permanently 1.0 — disposition with the column; the VTS tables' tooltip (`vts-closed-trades-table.tsx:253`, `vts-open-trades-table.tsx:259`) shows `raw × modifier × phase_w`, a formula no longer computed.

## Round 3 — Langston PROCEED to Step 5 (queue 1585730128950861875)

C-1 and C-2 discharged on the code. **Condition:** the 7/7 run is owed from CI at a sha carrying `dae8d2b60` (run id + `b-news-altdata-chain-refusal.test.ts` green). **Forward-binding limit:** part 2 proves wiring from source text; nobody may later cite live silence as proof either chain refuses correctly (#661 leg 3).
Nit 1 done: the stale `// end else-branch (_pairAssetClass !== null)` comment (orchestrator ~:2140) now names the bare block it closes.
Nit 2 (recorded, no code): the test's two `?? 0.4` / private-clamp fences are text-exact; `?? 0.40`, a named constant or a third chain elsewhere pass them vacuously. They are not a general no-stand-in fence; the single helper is what buys that.
Nit 3 (recorded, no code): the orchestrator's archive-null-on-refusal is not asserted the way VTS's is; the code is correct, the coverage is asymmetric.
The `pair_scan_archive` counts in census item 4 were not re-derived by Langston this turn (staging pool in acquire-timeout); not load-bearing on C-2 — re-measure before any use that makes them load-bearing.

## DELTA 2026-12-24 — P9-10 (`5d9f6f396`)

DELETED from `server/core/calculations/expectancy.ts` (83 lines): `export interface ExpectancyParams`, `export function isMathematicallyProfitable(`, `export function calculateNetExpectancy(params: ExpectancyParams): number`, `export function getExpectancyBreakdown(params: ExpectancyParams)`. Nothing added; the rest of the file is unchanged (`git diff 1aecbd6ce 5d9f6f396 -- server/core/calculations/expectancy.ts` is deletions only).

- Census: `code-refs.mjs` → declarations only; `git grep -n "isMathematicallyProfitable\|calculateNetExpectancy\|getExpectancyBreakdown\|ExpectancyParams" origin/migration/aws-supabase -- server shared client scripts` → empty.
- State-write census: pure functions, no state written, so no surviving reader to check.
- tsc baseline 313/313. The 11 vitest files that import `calculations/expectancy`: 9 pass, 2 need a local database (`b63-item12-geometry-override`, `b-orch-bar-time-replay`, 8 skipped tests) and pass in CI.
- Rule 18 record: `DELETED_COMPONENTS_LOG.md` entry + archive `…expectancy.isMathematicallyProfitable-…20261224-B-NEWS-ALTDATA-LAYER.ts.removed`.

Step 5 evidence Langston could not open (log endpoint 403): `Batch Completion/B_NEWS_ALTDATA_LAYER_EVIDENCE/OBJ9_STEP5_CI_51648562352_TESTSUITE_EXCERPT.txt` — per-file 7/13/4/6/62 passed, suite 577 files, 8,062 passed, 3 skipped.

P9-9 stays open: its staging dry-run is a database read and waits for Kyle's design read.
