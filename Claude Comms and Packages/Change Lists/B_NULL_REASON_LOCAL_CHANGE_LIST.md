# B-NULL-REASON-LOCAL (row 52a, #1178) — Step 4 change list

**READY AT:** code commit `42212ad98a4ee0d7f81927527bffb78e44030d68` on `origin/migration/aws-supabase` (parent `051212c59`). This change list is a separate, later commit.

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `non_architecture` (scope header, `Scope Files/B_NULL_REASON_LOCAL_SCOPE.md`) |
| ii | **THAT CLASS'S DOC SET** | SCOPE — present, `Scope Files/B_NULL_REASON_LOCAL_SCOPE.md` (r0.3 + OBJ-3 amendment pointer `ed07efd69`) · PRE_AUDIT — present, `Scope Files/B_NULL_REASON_LOCAL_PRE_AUDIT.md` r0.4 · COMPLETION_REPORT — absent (Step 11) · BATCH_CATALOG — absent (Step 10) · PHASE_HISTORY — absent (Step 10) · PHASE_19_PLAN, shared + own MEMORY, Langston MEMORY — absent (Step 10) · SYSTEM_MANUAL / SYSTEM_IMPACT_MAP — judged at Step 10 (A9 names three stale lines to fix) · CHANGES_AND_FIXES — judged at Step 10 |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_NULL_REASON_LOCAL_PRE_AUDIT.md` r0.4 at `ed07efd69`, cleared by Langston `1586398360938614879` |

Authority for code now: PM `1586399268762157097` (no deploy, no staging read; Step 6 and the `DEPLOY_WINDOWS` open row stay behind PM's release-done post and KD-185).

## Files (six; one new)
| file | what | plan item |
|---|---|---|
| `server/utils/null-reason-tracker.ts` | header rewritten; context + provenance read + pure counter helpers | P1, P2 |
| `server/services/vts-runner.ts` | read inside one context; await mark; counters in initializer + roll-up; row 114 comment cites by name | P1, P3 |
| `server/types/virtual-trade.interface.ts` | one optional field `nullReasonProvenance` | P3 |
| `server/services/signal-orchestrator.ts` | `:31` import comment | P1 |
| `server/core/observability/active-funnel-tracker.ts` | `:415-421` comment | P1 |
| `server/tests/unit/b-null-reason-local-crossed.test.ts` | NEW, 16 cases | P5 |

`git status` at commit: no other untracked file in the change (`.claude/launch.json` is local config, never committed).

## Load-bearing hunks

### 1. The tracker (`null-reason-tracker.ts:31-111`, NEW body; the three original exports keep their signatures)
```ts
const _context = new AsyncLocalStorage<NullReasonContext>();   // { token, lastOwnReason, reachedAwait }
let _currentNullReason: string = 'unknown';
let _lastWriterToken: symbol | undefined;

function writeSlot(reason: string): void {
  _currentNullReason = reason;
  const ctx = _context.getStore();
  _lastWriterToken = ctx?.token;
  if (ctx) ctx.lastOwnReason = reason;
}
export function setNullReason(reason: string): void { writeSlot(reason); }
export function getNullReason(): string { return _currentNullReason; }
export function resetNullReason(): void { writeSlot('unknown'); }
...
export function readNullReasonWithProvenance(): NullReasonProvenanceRead {
  const reason = _currentNullReason;
  const ctx = _context.getStore();
  if (!ctx) return { reason, crossed: false, misattributed: false, exposed: false, inContext: false, ownReason: reason };
  return { reason, crossed: _lastWriterToken !== ctx.token, misattributed: reason !== ctx.lastOwnReason,
           exposed: ctx.reachedAwait, inContext: true, ownReason: ctx.lastOwnReason };
}
```
`countNullReasonRead` (`:130`) and `addNullReasonProvenanceCounters` (`:143`, missing record or field = 0) are pure, so the roll-up is unit-tested without importing `vts-runner.ts`.

### 2. The crypto VTS read (`vts-runner.ts:6118-6146`)
BEFORE (`051212c59:6107-6122`):
```ts
        resetNullReason();
        const result = await generatePhase10Signal(pair.symbol, … pairPropagatedDbs, pair.di);
        …
          const detailReason = getNullReason();
```
AFTER:
```ts
        const { result, nullReasonRead } = await runWithNullReasonContext(async () => {
          resetNullReason();
          const phase10Result = await generatePhase10Signal(pair.symbol, … pairPropagatedDbs, pair.di);
          return { result: phase10Result, nullReasonRead: readNullReasonWithProvenance() };
        });
        …
          const detailReason = nullReasonRead.reason;
          countNullReasonRead(vtsEvalCounters.nullReasonProvenance ??= emptyNullReasonProvenanceCounters(), nullReasonRead);
          if (nullReasonRead.misattributed) {
            console.warn(`[B-NULL-REASON-LOCAL][MISATTRIBUTED] ${pair.symbol} ${stratKey} read=… own=… exposed=…`);
          }
```
The `generatePhase10Signal(pair.symbol, … pair.di)` call is still one line (DI-carry fence). The read is taken unconditionally inside the context (cheap) and counted only on the null branch, as before.

### 3. The await mark (`vts-runner.ts:2307`, immediately before `const portfolioValue = await getPortfolioValue();`)

### 4. Counters (`vts-runner.ts:499` roll-up initial, `:504` summing, `:5729` per-cycle initializer; `virtual-trade.interface.ts:142`)
One optional record, not six top-level fields: the roll-up is a fixed list (the trap the F-G-1 comment at the `gridTags` merge names), and one record keeps the six numbers together on disk and in the payload.

## Attack these (judgement calls)
1. **The read is now ~2 promise hops EARLIER than before.** The old read ran after the outer `await` resumed; the new one runs inside the wrapper before it resolves. Same synchronous position relative to the evaluation, one fewer interleave opportunity. So `reason` is "what `getNullReason()` returns at the end of the evaluated call", which equals the old value unless a write lands in those hops — in which case the new value is the evaluation's own. I judge that acceptable (it can only remove crossings, never add one, and the measurement counts the window that matters); the exact-equality claim in the pre-audit P3 ("exactly what `getNullReason()` returns today") is therefore true up to those hops, not bit-for-bit. Rule on it.
2. **PREVIOUSLY STATED (pre-audit P3): "two optional counter fields". NOW: one optional record with six numbers. REASON:** the plan's own field list (reads, readsExposed, crossed and misattributed each split exposed/unexposed) is six numbers; one record carries them through the fixed-list roll-up.
3. **`crossed` vs `misattributed` outside a context** both read `false` (with `inContext: false`). Only the VTS call site enters a context, so every other reader keeps calling `getNullReason()` and never sees the flags.
4. **A7 inheritance** — fire-and-forget work and lazily started intervals begun inside the context hold the store object for their lifetime (a three-field object, no slot writes found on those paths at Step 2). Bound stated in the tracker header and carried to the completion report.

5. **First runtime use of AsyncLocalStorage — process-wide cost (fresh reader lead, re-derived in part).** A5 found no server-runtime use today; CI and the Dockerfile pin Node 20 (`.github/workflows/ci.yml:55`, `Dockerfile:13`). On Node 20, AsyncLocalStorage is built on async hooks, so once a store is entered, promise lifecycle hooks run for every promise in the process, not just the VTS's. That overhead is **unmeasured here**, and the Node version that staging's PM2 actually runs is an owed read (it is not the Docker image). Proposal: Step 7 compares the crypto VTS cycle duration and the signal orchestrator tick duration over the 24 h before and after the deploy, from their existing log lines; a material slowdown becomes a Step 9 item (options: move the token to an explicit argument threaded through `callStrategyDetect`, which is the shape `B-NULL-REASON-RETURN-VALUE` takes anyway). Rule on whether that is enough, or whether you want it measured before Step 6.
6. **Also changed, beyond the two additions listed in the scope (fresh reader):** every `setNullReason`/`resetNullReason` call in the process (orchestrator, xStock, routes) now does one store lookup and one token write; the record is persisted in the per-cycle day files and appears in the VTS diagnostics payload (`routes/vts.ts:1571`, `vtsEvaluation`) — intended (P4, P6); in the 24 h roll-up the record is always present (zeros when no snapshot carried it), so it is optional only on the per-cycle snapshot. The warn line fires on `misattributed`, not on a same-value `crossed`.

REVIEWER r1 (claim-only, three claims: value equality, no await before the mark, no behaviour change) — value: no counter-state; timing: the wrapper's extra promise hops (attack 1); no await before `:2307` (first is `:2308`), queued microtasks after return can write (counted as unexposed, by design); behaviour: items 5-6 above. Re-derived: Node 20 pin (y); staging runtime version not read (owed).

## Local evidence (not CI)
- `server/tests/unit/b-null-reason-local-crossed.test.ts` 16/16, plus the audit's fences: orchestrator wiring (18/18 unchanged), import hygiene, DI-carry, joinability, price-side entries, ORB mock, xStock DBS — 8 files, 94 tests passed (the 16 new included).
- 59 test files touching the edited modules: 57 passed; 2 failed locally and are environmental — `b-orch-bar-time-replay` needs a local Postgres (ECONNREFUSED 5432), `b-tsc-baseline-fix` fails to parse its own source on this laptop. Neither file is touched. CI is the gate.
- `node scripts/check-tsc-baseline.mjs`: 313 = 313.

## Not done here (by plan)
- `DEPLOY_WINDOWS.jsonl` open row (P7) — after PM's release-done post; gates Step 6.
- O-1..O-5 staging reads — after release-done, with PM clearance.
- SIM `:1928`, SIM `:4125-4126`, System Manual `:13957-13967` (A9) — Step 10.

## LANGSTON STEP 4 — PROCEED (`1586407970005061662`), folded in the follow-up commit
- **C-1 (required before Step 6), DONE:** the `[MISATTRIBUTED]` warn is capped at `MISATTRIBUTED_WARN_LINES_PER_CYCLE` = 3 lines per VTS cycle (`shouldLogMisattributedRead`, tracker); each line says "example n of at most 3 this cycle". The counters carry the full count. Test: 3 lines logged out of 8 misattributed reads; the tagged warn appears once in the source.
- **C-2, DONE:** the `:2304` comment now says a pre-mark decline had no I/O wait inside the call but its read still follows the microtask hop at the call's resolution — what `crossedUnexposed` counts.
- **C-3, DONE:** `addNullReasonProvenanceCounters` sums over `Object.keys(emptyNullReasonProvenanceCounters())`; test proves every key is summed.
- **Attack (1) ruled:** `reason` is "the value `getNullReason()` would return at the end of the call", not bit-for-bit; the counts are exact for what ships and a LOWER BOUND on what the old (later) read suffered. Carried to the completion report and System Manual wording.
- **Attack (3) forward rule:** `inContext` is read by nobody today; any second call site either runs inside a context or branches on `inContext`. Carried to Step 10 (System Manual).
- **Attack (5) ruled — staging Node major is a PRE-STEP-6 read** (on Node 24+ the cost is ~nil; on 20/22 default, ~94 ns per awaited promise, process-wide, persisting after the context exits — Langston's synthetic measure on Node 22, not staging). Needs PM clearance (staging read). Step 7 conditions, pre-registered before deploy: (a) BEFORE numbers captured before the deploy (stdout retention ~2 days); (b) object = signal orchestrator tick + at least one deadline-bearing rail, not only the VTS cycle; (c) statistic and threshold written before the deploy — p50 and p95, matched on pair count. Fallback at Step 9: token argument threaded through `callStrategyDetect`.
## OWED READS O-1..O-6 — RESULTS (2026-12-27, PM slot 6, after release-done; staging serves `cb572666b`)
- **O-1** (one dt-sql call, 11:55Z): `signal_eval_archive`, mode `vts`, source `vts-runner`, class `crypto_spot`, captured Dec 26 00:00-24:00Z: 89,238 rows; `gate_decision.isPostSignalRejection` false 89,032, true 181, absent 25 (3 reject stages). Order-of-magnitude sanity only; the floor stays the P-rule.
- **O-2** (nginx access logs, every kept file, Dec 13 → Dec 27, 15 files, niced): routes d (`/api/reb-2-12F/strategy-health`), e (`/api/strategies/test`), g (`/api/strategies/validate-stageb`), h (`/api/strategies/validate`), i (`/api/backfill/signals`) 0 calls each; f (`/api/active-engine/diagnostics/scan`) 10 (Dec 13: 2, Dec 14: 1, Dec 20: 3, Dec 21: 2, Dec 22: 2). Positive control: the same files hold 1 to 29,370 `/api/` lines a day, so the instrument sees API paths. Population limit: 15 days of retention, quiet holiday days included (Dec 24-26: 1-7 API lines a day).
- **O-3:** staging serves `cb572666b` (release KD-273). 52a is not in it; it rides the first deploy after the Jan 6 21:17Z no-deploy bound, and the window's `until_event` formula is unaffected.
- **O-4** (11:57Z): `data_lifecycle.disk_file_hot_days` = 35, the one global row (`*` scope). `logs/vts_eval_history/` holds 36 day files, 2026-11-22 → 2026-12-27.
- **O-5** (PM's F-B item, not a 52a objective; `[37.A][SIGNAL]` tick and completion lines, archived out logs, niced): **Dec 24 freeze** (file 16:02-20:01Z): 475 ticks, 475 completions, no tick started before the previous completed. Longest 18.1 s (18:35:01) on the 30 s timer; ticks skipped, not doubled (gaps 92 s at 18:27:00, 61 s at 18:31:01). **Dec 25 14:57Z:** the 14:56:11 tick logged no completion; the error log has `Market evaluation error: Error: Query read timeout` at 14:57:25. The app log fell from ~650-7,800 lines per 10 s to 2-27 between 14:56:20 and 14:57:20, and no tick started at 14:56:41 or 14:57:11 (a free event loop would have logged one; that the loop was blocked is inference). The next tick started at 14:57:25, the same second as the error; second-resolution logs cannot order them. **Result: overlap not observed in either freeze; one same-second coincidence undecided.** Per the pre-audit's O-5 row this is "unobserved", with that limit stated.
- **O-6:** `node -v` as the app user = v20.20.0; the PM2 `dawntrader` process reports node_version 20.20.0 (pid 153873). The Node 20/22 cost conditions of the Step-4 attack (5) ruling apply at Step 7.
