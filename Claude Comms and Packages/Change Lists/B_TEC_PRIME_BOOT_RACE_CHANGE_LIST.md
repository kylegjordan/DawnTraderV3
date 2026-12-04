# B-TEC-PRIME-BOOT-RACE — STEP 4 CHANGE LIST (code review)

**Owner:** CC-B (NEW Claude) · **Issue:** #1053 · **Plan row:** PHASE_19_PLAN 172 (CC-B list 2b, KD-185)
**Code commit (READY-AT):** `f31775a5404840f891bc8bd99c2a62a9a530cf89` — 4 files, +298/−49. This change list is documents only.
**Graded ref:** `origin/migration/aws-supabase` at the commit carrying this file; the exact 40-char sha is in the dispatch post. `index.ts` and `trailing-exit-controller.ts` are byte-identical between `f31775a54` and that ref, so every `path:line` below holds at both.

## DISPATCH HEADER

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (scope header line 3, verbatim) |
| ii | **DOC SET, ROW BY ROW** | table below — complete for `architecture` |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_TEC_PRIME_BOOT_RACE_PRE_AUDIT.md` — "PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN"; your PROCEED with the P-3 both-sites ruling is Discord `1578343880309481505`; carries landed in `f31775a54` |

| document | required for architecture? | state at this ref |
|---|---|---|
| batch SCOPE | REQUIRED | **present** — `Scope Files/B_TEC_PRIME_BOOT_RACE_SCOPE.md` |
| batch PRE_AUDIT | REQUIRED | **present** — field iii (carries +13/−11 in `f31775a54`) |
| COMPLETION_REPORT | REQUIRED | **absent** — Step 11 |
| BATCH_CATALOG.md | REQUIRED | **absent** — Step 10 |
| PHASE_HISTORY.md | REQUIRED | **absent** — Step 10 |
| SYSTEM_MANUAL.md | REQUIRED | **absent** — Step 10 (pre-audit A6 names the boot-order section) |
| SYSTEM_IMPACT_MAP.md | REQUIRED | **absent** — Step 10 (A6: `:1624`, `:1636`, `:2811`) |
| PHASE_19_PLAN row 172 · shared MEMORY + MEMORY_CC_B · Langston MEMORY | REQUIRED | **absent** — Step 10 |
| MULTI_ASSET_VTS_EXPANSION_PLAN.md | judged | **absent** — Step 10 (`:486-487` records the boot order as canonical) |
| RUNNING_ISSUES.md | judged | **absent** — Step 10 (#1053 annotation; F-1/F-2/F-3 reviews, P-8) |
| CHANGES_AND_FIXES.md | judged | **N/A** — no new risk-registry entry; #1053 carries the record |
| DEPLOY_WINDOWS row | plan item P-6 | **present** — `DEPLOY_WINDOWS.jsonl:105` (Step 2) |

## WHAT THE COMMIT CONTAINS, MAPPED TO THE PLAN

| plan row | file | what |
|---|---|---|
| P-1 | `server/index.ts` | The B79.TEC block (`primeTECConfig` try → `exit(1)`, `loadTrailingStates` try → `exit(1)`) moves from after `printRoutes` (old `:885-913`) to directly after the B72 warmup: now `:296-334`, straight after `throw b72Err;` at `:293`. Internal order and `loadTrailingStates`' own swallow policy unchanged. Header comment rewritten to say why. |
| P-3 | `server/services/trailing-exit-controller.ts` `:1411-1440`; `server/index.ts` `:393-399`, `:570-577` | New `assertTECPrimedBeforeStarter(starter)` — returns if `tecBootstrap.ready`, else logs `[TEC_BOOT_ORDER_FATAL]` and `process.exit(1)`. Called in a bare block immediately before `bootOrchestrator.initialize()` (`:401`) and immediately before the Phase 27.F.8 resume `try` (`:579`, resume call `:586`) — outside that try, whose catch swallows. |
| P-2 | `server/tests/unit/b-tec-prime-boot-race.test.ts` (new, 183) | 5 source-order tests (`:75-143`) over `index.ts` text + 2 runtime tests (`:160`, `:171`). |
| P-4 | `trailing-exit-controller.ts` `:1442-1449`, `:1502-1505` | Comment only: 14 s = waits; each attempt pool-bounded (10 s connect + 30 s query) → ~174 s/class, transient errors only. No timeout race. |
| P-5 | `server/index.ts` `:556-559`, `:942-944` | Ring-restore and VTS-rehydrate comments re-pointed to the new order. |
| — | pre-audit | Your Step-2 carries (A4.5 staleness ceiling, `loadModule` cite, mode gate + new F-3, P-3 settled, P-6 done, P-7 extended). |

## LOAD-BEARING HUNKS, INLINE

**H1 — P-1, the move (`server/index.ts`).** BEFORE (old `:882-913`, after `printRoutes(app); dumpRoutes(app);`):
```ts
  printRoutes(app);
  dumpRoutes(app);

  // ─── B79.TEC: TEC bootstrap sequence (HARD-FAIL gates) ──────────────────
  ...
  try {
    const { primeTECConfig } = await import('./services/trailing-exit-controller.js');
    await primeTECConfig();
  } catch (tecBootErr) { ...; process.exit(1); }
  try {
    const { loadTrailingStates } = await import('./services/trade-safety.js');
    loadTrailingStates();
    ...
  } catch (loadErr) { ...; process.exit(1); }
```
AFTER (`:291-334`):
```ts
    throw b72Err;
  }

  // ─── B79.TEC: TEC bootstrap sequence (HARD-FAIL gates) ──────────────────
  // ... BOTH BEFORE the first exit pass — the VTS start
  // (bootOrchestrator.initialize, below) and the paper-engine resume
  // (resumeActiveEngines, below) — and so also before server.listen ...
  try {
    const { primeTECConfig } = await import('./services/trailing-exit-controller.js');
    await primeTECConfig();
  } catch (tecBootErr) { ...; process.exit(1); }
  try {
    const { loadTrailingStates } = await import('./services/trade-safety.js');
    loadTrailingStates();
    ...
  } catch (loadErr) { ...; process.exit(1); }
```
The deleted old block and the new block are identical statement-for-statement (only the header comment changed).

**H2 — P-3, VTS-start fence (`server/index.ts:393-401`).**
```ts
  {
    const { assertTECPrimedBeforeStarter } = await import('./services/trailing-exit-controller.js');
    assertTECPrimedBeforeStarter('VTS start (bootOrchestrator.initialize)');
  }
  const { bootOrchestrator } = await import('./core/boot_orchestrator.js');
  await bootOrchestrator.initialize();
```

**H3 — P-3, resume fence (`server/index.ts:570-586`).**
```ts
  {
    const { assertTECPrimedBeforeStarter } = await import('./services/trailing-exit-controller.js');
    assertTECPrimedBeforeStarter('paper-engine resume (resumeActiveEngines)');
  }

  // Phase 27.F.8: Reset ActiveEngine service state FIRST (before any other services)
  try {
    const { resetActiveEngineService, resumeActiveEngines } = await import('./services/active-engine-service');
    ...
    await resumeActiveEngines();
```

**H4 — the helper (`server/services/trailing-exit-controller.ts:1432-1440`).**
```ts
export function assertTECPrimedBeforeStarter(starter: string): void {
  if (tecBootstrap.ready) return;
  console.error(
    `[TEC_BOOT_ORDER_FATAL] ${starter} reached before primeTECConfig completed ` +
    `(TEC config cache not primed). The B79.TEC bootstrap must run before every ` +
    `boot-time exit pass. Exiting.`
  );
  process.exit(1);
}
```
`tecBootstrap.ready` is set false at the start of `primeTECConfig` (`:1509`) and true only at its end (`:1579`).

## PROOFS AND CHECKS

- **Mutation proofs** (each failed as expected; files restored and `cmp`-verified): **M1** `6b556cebd`'s `index.ts` → collection fails, VTS fence absent. **M1b** fences kept, prime+load moved below `bootOrchestrator.initialize` → two ordering tests fail. **M2** helper always returns → the not-primed test fails. **M3** helper always exits → the primed test fails.
- **Tests:** new file 7/7. TEC tests + the 12 tests that read `index.ts` source: 289/290. The one failure, `b-db-pool-guard-p5.test.ts`, passes 12/12 alone with these files and 12/12 with HEAD's — a parallel-load timing flake, not this change.
- **tsc baseline:** 314 vs 314.
- **CI:** run `47310623722` (head `f31775a54`) pending at writing; Step 5 gates on its four jobs.

## JUDGEMENT CALLS — PLEASE ATTACK THESE

1. **Fence form.** Each fence is a bare block with its own dynamic `import('./services/trailing-exit-controller.js')` — the same specifier as the prime's import at `:316`, so the fence reads the same module instance and the same `tecBootstrap` the prime set. I kept the file's dynamic-import style rather than hoisting one import above both sites. The build is one esbuild bundle (`scripts/build-server.mjs:13-14`: `bundle: true`, single entry `server/index.ts`, no `splitting`), so identical specifiers resolve to one module closure; that is inferred from esbuild's behaviour — `dist/` output was not inspected. Is that instance-identity argument sound?
2. **The fence cannot fire on the shipped build** — `ready` is set only by a successful prime, a failed prime exits first, nothing outside tests resets it (every `tecBootstrap` write is inside `trailing-exit-controller.ts`, `:1508-1579`; `primeTECConfig`'s only runtime caller is `index.ts:317`; searched `server/`, `scripts/`, `package.json` at the ref). So at Step 7 its silence is NOT evidence of order (#661 leg 3); the evidence is the log ordering (P-7a). Agree that is how Step 7 should read it?
3. **Reach.** The fences and the source test cover the two traced starters only. A starter launched as a module-load side effect of one of `index.ts`'s imports is outside both — pre-audit A1 `:46` records that those side effects were not enumerated (NOT RE-READ). `[TEC_CACHE_MISS_FATAL]` stays the universal instrument and is not made fatal.
4. **Work that used to run before the TEC block now runs after it** (everything between old `:296` and `:885`). The block's own inputs are the DB and the static asset-class registry only (A3), so nothing it needs moved below it. Check that against `primeOneAssetClass` / `loadModule` (`:116-134`) if you doubt it.
5. **The P-7(b) marker.** `evaluateTECExit` logs nothing itself, so the prime→first-exit-pass interval will be read off the first paper-engine monitoring-cycle line after the resume; I name the exact line at Step 7. If you want a different marker, say so now.
6. **No timeout race (P-4).** Kept as you cleared at Step 2: the pool's 40 s per-attempt bound is tighter than the B-NEW-40 45 s race, so a race could never fire first.

## NOT IN THIS COMMIT (by plan)
F-1, F-2, F-3 (F-3: the `boot_orchestrator.ts:119-126` catch-fallback starts the VTS regardless of mode) are UNAUDITED in this batch and go to Step-10 review (P-8). The `3n.c` items (ANALYST `1578327939819380767`) are written by CC-C at my close ref.

REVIEWER: claim-only · "what states are consistent" with (a) fence-cannot-fire on the shipped build, (b) fences read the prime's module instance · no contradicting line found; narrowed: (a) writer grep covered `server`/`scripts`/`package.json` only, `process.exit` override not checked; (b) bundle single-instance inferred from esbuild config, `dist/` not inspected — both narrowings now stated in judgement calls 1-2 · re-derived n (no hit to re-derive)
