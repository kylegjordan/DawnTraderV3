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
4. `server/scripts/w20c/real-deps.ts` readiness check on the macro context (row 107's tool — NEW Claude told); `w20c/replay.ts:296` will report `modulators.macro_modifier_value` as a diff on rows recorded before this change (not edited).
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
