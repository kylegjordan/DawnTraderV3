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

1. **Fence form.** Each fence is a bare block with its own dynamic `import('./services/trailing-exit-controller.js')` — the same specifier as the prime's import at `:316`, so the fence reads the same module instance and the same `tecBootstrap` the prime set. I kept the file's dynamic-import style rather than hoisting one import above both sites. The build is one esbuild bundle (`scripts/build-server.mjs:13-14`: `bundle: true`, single entry `server/index.ts`, no `splitting`), so identical specifiers resolve to one module closure. *(Step 4, Langston, measured: every importer of that module under `server/` uses a relative `.js` specifier — 5 forms, 29 sites, zero `require(`, zero alias, zero `.ts` form — so there is one resolved identity under Node ESM too. And the argument is not load-bearing: a split instance starts `ready=false` (`tec:1376`), so the fence would `exit(1)` on a correct boot — fail-closed and visible on the first staging restart, never a silent hole. This replaces the earlier "`dist/` not inspected" narrowing.)*
2. **The fence cannot fire on the shipped build** — `ready` is set only by a successful prime, a failed prime exits first, nothing outside tests resets it (every `tecBootstrap` write is inside `trailing-exit-controller.ts`, `:1508-1579`; `primeTECConfig`'s only runtime caller is `index.ts:317`; searched `server/`, `scripts/`, `package.json` at the ref). So at Step 7 its silence is NOT evidence of order (#661 leg 3); the evidence is the log ordering (P-7a). Agree that is how Step 7 should read it?
3. **Reach.** The fences and the source test cover the two traced starters only. A starter launched as a module-load side effect of one of `index.ts`'s imports is outside both — pre-audit A1 `:46` records that those side effects were not enumerated (NOT RE-READ). `[TEC_CACHE_MISS_FATAL]` stays the universal instrument and is not made fatal.
4. **Work that used to run before the TEC block now runs after it** (everything between old `:296` and `:885`). The block's own inputs are the DB and the static asset-class registry only (A3), so nothing it needs moved below it. Check that against `primeOneAssetClass` / `loadModule` (`module-constants-service.ts:116-134`) if you doubt it. *(Step 4, Langston, measured, bounded at one level: P-1 moves the FIRST LOAD of two module graphs ~590 lines earlier; across `trailing-exit-controller.ts`, `trade-safety.ts`, its 12 direct service deps and `kraken.ts` there are zero timers, zero I/O and zero DB/fetch in any module-scope initialiser — only three `console.log`s (`active-engine-service.ts:32-34`) and `new KrakenService()` (`risk-concentration.ts:27`), a pure env read (`kraken.ts:87-93`).)*
5. **The P-7(b) marker.** `evaluateTECExit` logs nothing itself, so the prime→first-exit-pass interval will be read off the first paper-engine monitoring-cycle line after the resume; I name the exact line at Step 7. If you want a different marker, say so now.
6. **No timeout race (P-4).** Kept as you cleared at Step 2: the pool's 40 s per-attempt bound is tighter than the B-NEW-40 45 s race, so a race could never fire first.

## NOT IN THIS COMMIT (by plan)
F-1, F-2, F-3 (F-3: the `boot_orchestrator.ts:119-126` catch-fallback starts the VTS regardless of mode) are UNAUDITED in this batch and go to Step-10 review (P-8). The `3n.c` items (ANALYST `1578327939819380767`) are written by CC-C at my close ref.

REVIEWER: claim-only · "what states are consistent" with (a) fence-cannot-fire on the shipped build, (b) fences read the prime's module instance · no contradicting line found; narrowed: (a) writer grep covered `server`/`scripts`/`package.json` only, `process.exit` override not checked; (b) bundle single-instance inferred from esbuild config, `dist/` not inspected — both narrowings now stated in judgement calls 1-2 · re-derived n (no hit to re-derive)

## STEP 4 OUTCOME — Langston PROCEED (msg `1578351714723962971`), conditional on two comment folds, folded
- **A (folded, `server/index.ts`):** the header and the load-leg catch overstated the code. `loadTrailingStates` catches every read/parse error itself (`trade-safety.ts` `loadTrailingStates`) and returns normally, so a corrupt or unreadable file logs `[9.2][PERSIST] Failed to load trailing states` and boot continues with an EMPTY map. The header now says the ORDER is guaranteed for both legs and the HARD-FAIL for the config leg only; the catch's message now says it is reachable only if the module import fails. Making that leg genuinely hard-fail is a scope decision (rule 24 outcome 2), not done here.
- **B (folded, `server/index.ts`):** the "losing latched flags" harm is now cited — the B80 Option C+ seed (`active-execution-engine.ts` `tecSeedPE`) carries only `tradeMode`, `ladderRung`, `originalStopPrice`; and the old order could let `schedulePersistence` (5 s debounce) overwrite the good file with flag-less states before it was read. Mechanism established in code; occurrence NOT measured.
- **Step-7 read (judgement calls 2 and 5, sharpened):** the named triple `[TEC_PRIME] bootstrap complete` → `[9.2][PERSIST] Loaded N trailing states from file` → `[BOOT_ORCHESTRATOR][INIT_OK]`, then the first `[8.8.3-I6][EXIT_EVAL]` (`active-execution-engine.ts:4245`, ungated, directly above `evaluateTECExit`). **N is the discriminator:** `Loaded 0` or `No trailing states file found` proves ordering only, not rehydration. `[8.8.3-I6][EXIT_EVAL]` does not fire with zero open paper positions, so the read states the open-position count at the restart; stdout retention is ~2 days, so read it inside the window.
- **Judgement call 3, corrected symmetry:** `[TEC_CACHE_MISS_FATAL]` is the universal instrument for the CONFIG leg only. The trailing-state leg has none — `updatePosition` on a missing state silently re-initialises (`tec:1071-1077`) — and is fenced by source order alone (the source test covers a load-only move; untested because P-1 moved both). The resume test's nearest-`try {` check would also pass an outer-try wrap.
- **§9.4 finding (Langston), narrowed by Langston's re-read at `e939087a3` (msg `1578354057079300207`):** the TEC trailing-state store is `/tmp/trailing-states.json` (`trade-safety.ts:1022` `TRAILING_STATE_FILE`) — not durable across a host reboot. Measured on staging 12-04 10:14:01Z: `-rw-rw-r-- deploy:deploy`, 1,114,799 bytes, `/tmp` sticky (`drwxrwxrwt`). So it is **group-`deploy`-writable and world-readable, with a pre-creation window** — NOT writable by every account: (1) anything running as `deploy` or in group `deploy` (every crew session holding the staging key) can rewrite it, unauthenticated; (2) while the file is absent (after a reboot sweep, or after `clearPersistedStates` unlinks it, `:1058-1063`) any account can create it — `importStates` (`trailing-exit-controller.ts:1686`: `clear()`, then every row with a `tradeId`, shape migration only, no reconciliation against open positions, no price check) then installs it wholesale, AND `deploy`'s own write (`:1030`) fails EACCES into a bare `console.error` (`:1032`), so persistence stops silently with no alert; (3) 1.09 MB of live trade state is world-readable. Rule 24 outcome 2 (working as designed, unaddressed) — a scope decision for 3n.c, not a fix in flight. DISPOSITION: added to `B-TRAILING-STATE-DURABILITY` (`PHASE_19_PLAN` row 3n.c, owner CC-C), which already owns the `/tmp` non-durability; the three legs above are recorded on 3n.c at this batch's close ref alongside P-8 (cross-ref `#979`, the shared-`/tmp` class). The new-batch proposal `B-TRAILING-STATE-STORE-DURABLE` is WITHDRAWN as a duplicate of 3n.c (found by the ledger grep after the first push of this list). **Citation drift, folded into this batch's Step 10 (disposition 1):** `PHASE_19_PLAN:92`, `RUNNING_ISSUES:2934,:3517` and `SYSTEM_IMPACT_MAP:2019` still cite `trade-safety.ts:891` for the constant; it is `:1022` at `e939087a3`.
- **Step 5 gates on a fresh four-job run at the re-pushed head.**

## Step 7 and the #707 bar fix (2026-12-28, NEW; MASTER_PLAN NEW item 5h)

No effect. This batch's Step 7 reads boot ordering (TEC prime before the first exit pass) and does not count xStock signals, so the #707 bar fix does not move its BEFORE or AFTER window.
